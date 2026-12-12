-- =====================================================================
-- CampusStore — Assignment 8: read-only public catalogue
--
-- Three separate layers decide whether an API request succeeds:
--   1. Table exposure  – the schema/table is reachable through the Data API
--   2. Privileges      – GRANTs decide WHICH OPERATIONS a role may run
--   3. RLS policies    – decide WHICH ROWS an allowed operation can see/touch
-- =====================================================================

-- 1 + 2. Exposure & privileges: the public schema is reachable, and the two
--        client roles may only SELECT from the two catalogue tables.
grant usage on schema public to anon, authenticated;

grant select on public.category to anon, authenticated;
grant select on public.products to anon, authenticated;

revoke insert, update, delete, truncate, references, trigger
  on public.category from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger
  on public.products from anon, authenticated;

-- 3. RLS stays ON (idempotent) …
alter table public.category enable row level security;
alter table public.products enable row level security;

-- … and SELECT-only policies are created ONLY if they do not exist yet
--    (inspect pg_policies first instead of adding duplicates).
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'category'
      and policyname = 'Public can read categories'
  ) then
    create policy "Public can read categories"
      on public.category
      for select
      to anon, authenticated
      using (true);                 -- every category is intentionally public
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'products'
      and policyname = 'Public can read available products'
  ) then
    create policy "Public can read available products"
      on public.products
      for select
      to anon, authenticated
      using (is_available = true);  -- hidden/unavailable products never leave the DB
  end if;
end
$$;

-- No INSERT / UPDATE / DELETE policies exist on purpose: even if a write
-- privilege were granted by mistake, RLS would still match zero rows.
