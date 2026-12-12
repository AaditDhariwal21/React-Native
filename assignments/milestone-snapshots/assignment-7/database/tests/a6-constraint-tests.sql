-- =====================================================================
-- CampusStore — Assignment 6: controlled constraint tests
-- Every "expect ERROR" statement must fail. Nothing here is left behind
-- in the tables (the one successful insert is rolled back).
-- =====================================================================

-- 1. Both tables exist with the exact names, RLS enabled
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace and relname in ('category', 'products')
order by relname;

-- 2. Columns, types, nullability and defaults
select table_name, column_name, data_type, is_nullable, column_default, is_identity
from information_schema.columns
where table_schema = 'public' and table_name in ('category', 'products')
order by table_name, ordinal_position;

-- 3. Constraints (PK, FK, UNIQUE, CHECK)
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid in ('public.category'::regclass, 'public.products'::regclass)
order by table_name, conname;

-- 4. A new record receives a generated ID (inside a transaction, then rolled back)
begin;
insert into public.category (name, image)
values ('ID test category', 'https://placehold.co/400x300/png?text=Test')
returning id, name, created_at;
rollback;

-- 5. expect ERROR: required field cannot be null
insert into public.category (name, image) values (null, 'https://placehold.co/400x300/png');

-- 6. expect ERROR: an explicit id cannot be forced into an "always" identity column
insert into public.category (id, name, image) values (42, 'Forced id', 'https://placehold.co/400x300/png');

-- 7. expect ERROR: invalid category reference (no category 999999)
insert into public.products (name, image, quantity, price, category_id)
values ('Orphan pen', 'https://placehold.co/300x300/png', '1 pen', 10, 999999);

-- 8. expect ERROR: negative price is rejected by the CHECK constraint
begin;
insert into public.category (name, image)
values ('Price test category', 'https://placehold.co/400x300/png?text=Test');
insert into public.products (name, image, quantity, price, category_id)
values ('Negative pen', 'https://placehold.co/300x300/png', '1 pen', -5,
        (select id from public.category where name = 'Price test category'));
rollback;

-- 9. expect ERROR: a category that still has products cannot be deleted
begin;
insert into public.category (name, image)
values ('FK test category', 'https://placehold.co/400x300/png?text=Test');
insert into public.products (name, image, quantity, price, category_id)
values ('FK test pen', 'https://placehold.co/300x300/png', '1 pen', 10,
        (select id from public.category where name = 'FK test category'));
delete from public.category where name = 'FK test category';
rollback;

-- 10. Tables are still empty after the tests
select (select count(*) from public.category) as categories,
       (select count(*) from public.products) as products;
