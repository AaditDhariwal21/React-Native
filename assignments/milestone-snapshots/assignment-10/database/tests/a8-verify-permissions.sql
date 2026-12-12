-- =====================================================================
-- CampusStore — Assignment 8: verify ACTUAL privileges and policies
-- =====================================================================

-- 1. Existing policies (inspect before/after — no duplicates)
select tablename, policyname, cmd, roles, qual
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 2. RLS is still enabled on both tables
select relname as table_name, relrowsecurity as rls_enabled
from pg_class
where relnamespace = 'public'::regnamespace and relname in ('category', 'products')
order by relname;

-- 3. Table privileges actually held by the client roles (expect only SELECT)
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
group by grantee, table_name
order by grantee, table_name;

-- 4. Same check, operation by operation (has_table_privilege)
select r.role, t.tbl,
       has_table_privilege(r.role, t.tbl, 'SELECT') as can_select,
       has_table_privilege(r.role, t.tbl, 'INSERT') as can_insert,
       has_table_privilege(r.role, t.tbl, 'UPDATE') as can_update,
       has_table_privilege(r.role, t.tbl, 'DELETE') as can_delete
from (values ('anon'), ('authenticated')) as r(role)
cross join (values ('public.category'), ('public.products')) as t(tbl)
order by r.role, t.tbl;
