-- =====================================================================
-- CampusStore — Assignment 7: seed the campus catalogue (batch SQL)
--  * Idempotent: ON CONFLICT DO NOTHING means running it twice never
--    duplicates rows (category.name and products(category_id, name) are unique).
--  * Category IDs are resolved from category NAMES with a join — the script
--    never assumes that IDs are 1, 2, 3 …
--  * Images are TEMPORARY raster placeholders from placehold.co (HTTPS PNG).
--  * "Cotton Bath Towel" (Room Essentials) is intentionally NOT here: it was
--    added manually through the Supabase Table Editor (see README, A7).
-- =====================================================================

insert into public.category (name, image) values
  ('Stationery',       'https://placehold.co/400x300/F4B63F/1F2A44/png?text=Stationery'),
  ('Snacks & Drinks',  'https://placehold.co/400x300/E76F51/FFFFFF/png?text=Snacks'),
  ('Study Gear',       'https://placehold.co/400x300/2F8F83/FFFFFF/png?text=Study+Gear'),
  ('Bottles & Flasks', 'https://placehold.co/400x300/3A86FF/FFFFFF/png?text=Bottles'),
  ('Room Essentials',  'https://placehold.co/400x300/8E7DBE/FFFFFF/png?text=Room+Essentials'),
  -- deliberately has no products yet: used for the "count incl. empty categories" query
  -- and for the app's valid-empty-category state
  ('Exam Kits',        'https://placehold.co/400x300/9CA3AF/FFFFFF/png?text=Exam+Kits')
on conflict (name) do nothing;

insert into public.products (name, quantity, price, stock, image, category_id)
select v.name, v.quantity, v.price, v.stock, v.image, c.id
from (values
  -- Stationery (4)
  ('Gel Pen Set (Blue & Black)',            'Pack of 10 pens',          120.00, 60, 'https://placehold.co/300x300/F4B63F/1F2A44/png?text=Gel+Pens',     'Stationery'),
  ('A4 Ruled Lab Notebook',                 '1 notebook · 172 pages',    85.00, 90, 'https://placehold.co/300x300/F4B63F/1F2A44/png?text=Notebook',     'Stationery'),
  ('Neon Highlighters',                     'Pack of 4',                 99.00, 45, 'https://placehold.co/300x300/F4B63F/1F2A44/png?text=Highlighters', 'Stationery'),
  ('Geometry Box with Compass',             '1 box · 9 tools',          150.00, 25, 'https://placehold.co/300x300/F4B63F/1F2A44/png?text=Geometry+Box', 'Stationery'),
  -- Snacks & Drinks (3 — odd count, used to test the odd-count grid)
  ('Masala Instant Noodles',                'Pack of 4 · 280 g',         56.00, 120, 'https://placehold.co/300x300/E76F51/FFFFFF/png?text=Noodles',     'Snacks & Drinks'),
  ('Roasted Peanut Chikki',                 '100 g bar',                 30.00, 80, 'https://placehold.co/300x300/E76F51/FFFFFF/png?text=Chikki',       'Snacks & Drinks'),
  ('Cold Coffee Can',                       '200 ml can',                45.00, 48, 'https://placehold.co/300x300/E76F51/FFFFFF/png?text=Cold+Coffee',  'Snacks & Drinks'),
  -- Study Gear (3)
  ('Scientific Calculator (417 functions)', '1 unit · battery incl.',  1150.00, 12, 'https://placehold.co/300x300/2F8F83/FFFFFF/png?text=Calculator',   'Study Gear'),
  ('Cotton Lab Apron (White)',              'Size M',                   240.00, 30, 'https://placehold.co/300x300/2F8F83/FFFFFF/png?text=Lab+Apron',    'Study Gear'),
  ('Clipboard with Exam Pad',               '1 board + 50 sheets',      130.00, 40, 'https://placehold.co/300x300/2F8F83/FFFFFF/png?text=Clipboard',    'Study Gear'),
  -- Bottles & Flasks (2)
  ('Steel Water Bottle',                    '750 ml',                   349.00, 35, 'https://placehold.co/300x300/3A86FF/FFFFFF/png?text=Steel+Bottle', 'Bottles & Flasks'),
  ('Insulated Coffee Flask',                '500 ml',                   499.00, 20, 'https://placehold.co/300x300/3A86FF/FFFFFF/png?text=Flask',        'Bottles & Flasks'),
  -- Room Essentials (2 here + 1 added in the Table Editor = 3)
  ('Rechargeable LED Desk Lamp',            '1 lamp · USB-C',           649.00, 15, 'https://placehold.co/300x300/8E7DBE/FFFFFF/png?text=Desk+Lamp',    'Room Essentials'),
  ('Extension Board (4 sockets)',           '1.5 m cable',              399.00, 22, 'https://placehold.co/300x300/8E7DBE/FFFFFF/png?text=Extension',    'Room Essentials')
) as v(name, quantity, price, stock, image, category_name)
join public.category c on c.name = v.category_name
on conflict (category_id, name) do nothing;
