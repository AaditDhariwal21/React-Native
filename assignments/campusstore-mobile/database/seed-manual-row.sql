-- =====================================================================
-- CampusStore — Assignment 7: the row that was inserted MANUALLY in the
-- Supabase Table Editor (screenshots: docs/screenshots/a7/04-06).
-- Only run this when rebuilding a fresh database WITHOUT using the
-- Table Editor. ON CONFLICT makes it safe if the row already exists.
-- =====================================================================
insert into public.products (name, quantity, price, stock, image, category_id)
select 'Cotton Bath Towel', '1 towel · 70×140 cm', 249.00, 18,
       'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Stacks-of-gym-towels-on-wood-bench.jpg/500px-Stacks-of-gym-towels-on-wood-bench.jpg', c.id
from public.category c
where c.name = 'Room Essentials'
on conflict (category_id, name) do nothing;
