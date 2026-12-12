-- =====================================================================
-- CampusStore — Assignment 7: SQL query exercises
-- Results of running this file are saved in database/evidence/a7-queries.txt
-- =====================================================================

-- Q1a. List all categories
select id, name, image, created_at
from public.category
order by id;

-- Q1b. List all products
select id, name, quantity, price, stock, is_available, category_id
from public.products
order by id;

-- Q2. Products belonging to one selected category (resolved by name, not a hard-coded id)
select p.id, p.name, p.quantity, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Stationery')
order by p.name;

-- Q3. Case-insensitive partial name search ("COFFEE" matches "Cold Coffee Can" …)
select id, name, price
from public.products
where name ilike '%COFFEE%'
order by name;

-- Q4a. Products priced below ₹100
select id, name, price
from public.products
where price < 100
order by price asc;

-- Q4b. All products sorted by ascending price
select id, name, price
from public.products
order by price asc, name asc;

-- Q5. Join products to their category names
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q6. Count products per category, INCLUDING categories without products (LEFT JOIN)
select c.id, c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- Q7. Targeted image update: change ONE product's image, then verify
--     (before) → update with a WHERE that matches exactly one row → (after)
select id, name, image
from public.products
where name = 'Steel Water Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks');

update public.products
set image = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Stainless_Steel_Water_Bottle.jpg/500px-Stainless_Steel_Water_Bottle.jpg'
where name = 'Steel Water Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks')
returning id, name, image;

select id, name, image
from public.products
where name = 'Steel Water Bottle'
  and category_id = (select id from public.category where name = 'Bottles & Flasks');

-- Q7 check: exactly ONE product now uses the new image
select count(*) as products_with_new_image
from public.products
where image = 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/Stainless_Steel_Water_Bottle.jpg/500px-Stainless_Steel_Water_Bottle.jpg';

-- Integrity check: no product references a missing category
select count(*) as orphan_products
from public.products p
left join public.category c on c.id = p.category_id
where c.id is null;
