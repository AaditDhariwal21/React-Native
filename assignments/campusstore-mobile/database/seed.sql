-- =====================================================================
-- CampusStore — Assignment 7: seed the campus catalogue (batch SQL)
--  * Idempotent: ON CONFLICT DO NOTHING means running it twice never
--    duplicates rows (category.name and products(category_id, name) are unique).
--  * Category IDs are resolved from category NAMES with a join — the script
--    never assumes that IDs are 1, 2, 3 …
--  * Images: real photos from Wikimedia Commons (free licences — see
--    docs/IMAGE_CREDITS.md), served over HTTPS as 500 px thumbnails.
--  * "Cotton Bath Towel" (Room Essentials) is intentionally NOT here: it is
--    added manually through the Supabase Table Editor (see README, A7).
-- =====================================================================

insert into public.category (name, image) values
  ('Stationery',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/GelPen_stub.jpg/500px-GelPen_stub.jpg'),
  ('Snacks & Drinks',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/073_Potato_chips%2C_Sanok.JPG/500px-073_Potato_chips%2C_Sanok.JPG'),
  ('Study Gear',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sharp_Scientific_Calculator.jpg/500px-Sharp_Scientific_Calculator.jpg'),
  ('Bottles & Flasks',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Metal_Water_Bottles.jpeg/500px-Metal_Water_Bottles.jpeg'),
  ('Room Essentials',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/ZS_%E4%B8%AD%E5%B1%B1%E5%B8%82_Zhongshan_%E5%8F%A4%E9%8E%AE_Guzhen_%E7%87%88%E9%83%BD%E6%99%82%E4%BB%A3%E9%85%92%E5%BA%97_Light_Era_Hotel_%E7%9D%A1%E6%88%BF_bedroom_desktop_electric_lamp_morning_May_2023_Px3_01.jpg/500px-ZS_%E4%B8%AD%E5%B1%B1%E5%B8%82_Zhongshan_%E5%8F%A4%E9%8E%AE_Guzhen_%E7%87%88%E9%83%BD%E6%99%82%E4%BB%A3%E9%85%92%E5%BA%97_Light_Era_Hotel_%E7%9D%A1%E6%88%BF_bedroom_desktop_electric_lamp_morning_May_2023_Px3_01.jpg'),
  -- deliberately has no products yet: used for the "count incl. empty categories" query
  -- and for the app's valid-empty-category state
  ('Exam Kits',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Pencil_eraser.jpg/500px-Pencil_eraser.jpg')
on conflict (name) do nothing;

insert into public.products (name, quantity, price, stock, image, category_id)
select v.name, v.quantity, v.price, v.stock, v.image, c.id
from (values
  -- Stationery (4)
  ('Gel Pen Set (Blue & Black)', 'Pack of 10 pens', 120.00, 60,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Macro_Biro_writing2.jpg/500px-Macro_Biro_writing2.jpg', 'Stationery'),
  ('A4 Ruled Lab Notebook', '1 notebook · 172 pages', 85.00, 90,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Newone_-_Grand_spiral_notebook_A7.jpg/500px-Newone_-_Grand_spiral_notebook_A7.jpg', 'Stationery'),
  ('Neon Highlighters', 'Pack of 4', 99.00, 45,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Highlighters_%286429562915%29.jpg/500px-Highlighters_%286429562915%29.jpg', 'Stationery'),
  ('Geometry Box with Compass', '1 box · 9 tools', 150.00, 25,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Rumold_1052_geometry_set_square_225_mm_clear.jpg/500px-Rumold_1052_geometry_set_square_225_mm_clear.jpg', 'Stationery'),
  -- Snacks & Drinks (3 — odd count, used to test the odd-count grid)
  ('Masala Instant Noodles', 'Pack of 4 · 280 g', 56.00, 120,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Instant_Noodles.jpg/500px-Instant_Noodles.jpg', 'Snacks & Drinks'),
  ('Roasted Peanut Chikki', '100 g bar', 30.00, 80,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Peanut_Chikki.JPG/500px-Peanut_Chikki.JPG', 'Snacks & Drinks'),
  ('Cold Coffee Can', '200 ml can', 45.00, 48,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/The_Coffee_life_%28Unsplash%29.jpg/500px-The_Coffee_life_%28Unsplash%29.jpg', 'Snacks & Drinks'),
  -- Study Gear (3)
  ('Scientific Calculator (417 functions)', '1 unit · battery incl.', 1150.00, 12,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Poundland_%C2%A31_scientific_calculator_%28front%29.jpg/500px-Poundland_%C2%A31_scientific_calculator_%28front%29.jpg', 'Study Gear'),
  ('Cotton Lab Apron (White)', 'Size M', 240.00, 30,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Lab_coat_and_scrubs.jpg/500px-Lab_coat_and_scrubs.jpg', 'Study Gear'),
  ('Clipboard with Exam Pad', '1 board + 50 sheets', 130.00, 40,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Wood-clipboard.jpg/500px-Wood-clipboard.jpg', 'Study Gear'),
  -- Bottles & Flasks (2)
  ('Steel Water Bottle', '750 ml', 349.00, 35,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Stainless_steel_800_ml_H2O_Zone_bottle.JPG/500px-Stainless_steel_800_ml_H2O_Zone_bottle.JPG', 'Bottles & Flasks'),
  ('Insulated Coffee Flask', '500 ml', 499.00, 20,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Thermos_flask_with_hot_water.jpg/500px-Thermos_flask_with_hot_water.jpg', 'Bottles & Flasks'),
  -- Room Essentials (2 here + 1 added in the Table Editor = 3)
  ('Rechargeable LED Desk Lamp', '1 lamp · USB-C', 649.00, 15,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Led_desk_lmap_1.png/500px-Led_desk_lmap_1.png', 'Room Essentials'),
  ('Extension Board (4 sockets)', '1.5 m cable', 399.00, 22,
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/%2820241007%29_APC_power_strip.jpg/500px-%2820241007%29_APC_power_strip.jpg', 'Room Essentials')
) as v(name, quantity, price, stock, image, category_name)
join public.category c on c.name = v.category_name
on conflict (category_id, name) do nothing;
