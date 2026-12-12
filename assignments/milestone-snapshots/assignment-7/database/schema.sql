-- =====================================================================
-- CampusStore — Assignment 6: relational schema
-- Run once in the Supabase SQL Editor (or psql). "if not exists" makes a
-- re-run harmless instead of creating duplicate tables.
-- =====================================================================

-- One category ──< many products
create table if not exists public.category (
  id          bigint generated always as identity primary key,
  name        text        not null unique,
  image       text        not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id            bigint generated always as identity primary key,
  name          text          not null,
  image         text          not null,
  quantity      text          not null,                       -- pack size, e.g. "Pack of 4 · 280 g"
  price         numeric(10,2) not null check (price >= 0),    -- rupees; negative prices rejected
  category_id   bigint        not null
                references public.category (id) on delete restrict, -- no orphaned products
  stock         integer       not null default 0 check (stock >= 0),  -- optional
  is_available  boolean       not null default true,                  -- optional
  created_at    timestamptz   not null default now(),
  -- the same product name may not be listed twice inside one category
  constraint products_category_name_key unique (category_id, name)
);

-- products are always looked up by category
create index if not exists products_category_id_idx on public.products (category_id);

-- Row Level Security ON for both tables. No policies yet = no rows for API clients.
alter table public.category enable row level security;
alter table public.products enable row level security;

-- Client access is NOT needed at this milestone: make sure the Data API roles
-- hold no privileges on the new tables (read access is granted in A8).
revoke all on public.category from anon, authenticated;
revoke all on public.products from anon, authenticated;
