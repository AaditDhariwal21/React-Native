// A product as the app uses it. IDs are normalized to strings, price to a number.
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // refers to Category.id (public.products.category_id → public.category.id)
  quantity: string; // pack size, e.g. "Pack of 4 · 280 g"
  price: number; // rupees — the ₹ symbol is added in the UI
};
