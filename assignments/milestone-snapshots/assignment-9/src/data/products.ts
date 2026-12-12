export type Product = {
  id: string;
  categoryId: string; // refers to Category.id
  name: string;
  price: number; // rupees, numeric — the ₹ symbol is added in the UI
  quantity: string; // pack size / description
  image: string;
};

// A9 INTERMEDIATE CHECKPOINT — still local; categoryId values are aligned with the
// seeded database IDs. Replaced by live Supabase products (and deleted) in A10.
// Temporary raster placeholders (placehold.co) until real product photos are available.
const img = (bg: string, fg: string, text: string) =>
  `https://placehold.co/300x300/${bg}/${fg}/png?text=${encodeURIComponent(text)}`;

export const products: Product[] = [
  // Stationery (DB category 5)
  { id: 'p1', categoryId: '5', name: 'Gel Pen Set (Blue & Black)', price: 120, quantity: 'Pack of 10 pens', image: img('F4B63F', '1F2A44', 'Gel Pens') },
  { id: 'p2', categoryId: '5', name: 'A4 Ruled Lab Notebook', price: 85, quantity: '1 notebook · 172 pages', image: img('F4B63F', '1F2A44', 'Notebook') },
  { id: 'p3', categoryId: '5', name: 'Neon Highlighters', price: 99, quantity: 'Pack of 4', image: img('F4B63F', '1F2A44', 'Highlighters') },
  { id: 'p4', categoryId: '5', name: 'Geometry Box with Compass', price: 150, quantity: '1 box · 9 tools', image: img('F4B63F', '1F2A44', 'Geometry Box') },

  // Snacks & Drinks (DB category 6)
  { id: 'p5', categoryId: '6', name: 'Masala Instant Noodles', price: 56, quantity: 'Pack of 4 · 280 g', image: img('E76F51', 'FFFFFF', 'Noodles') },
  { id: 'p6', categoryId: '6', name: 'Roasted Peanut Chikki', price: 30, quantity: '100 g bar', image: img('E76F51', 'FFFFFF', 'Chikki') },
  { id: 'p7', categoryId: '6', name: 'Cold Coffee Can', price: 45, quantity: '200 ml can', image: img('E76F51', 'FFFFFF', 'Cold Coffee') },

  // Study Gear (DB category 7)
  { id: 'p8', categoryId: '7', name: 'Scientific Calculator (417 functions)', price: 1150, quantity: '1 unit · battery incl.', image: img('2F8F83', 'FFFFFF', 'Calculator') },
  { id: 'p9', categoryId: '7', name: 'Cotton Lab Apron (White)', price: 240, quantity: 'Size M', image: img('2F8F83', 'FFFFFF', 'Lab Apron') },
  { id: 'p10', categoryId: '7', name: 'Clipboard with Exam Pad', price: 130, quantity: '1 board + 50 sheets', image: img('2F8F83', 'FFFFFF', 'Clipboard') },

  // Bottles & Flasks (DB category 8)
  { id: 'p11', categoryId: '8', name: 'Steel Water Bottle', price: 349, quantity: '750 ml', image: img('3A86FF', 'FFFFFF', 'Steel Bottle') },
  { id: 'p12', categoryId: '8', name: 'Insulated Coffee Flask', price: 499, quantity: '500 ml', image: img('3A86FF', 'FFFFFF', 'Flask') },

  // Room Essentials (DB category 9)
  { id: 'p13', categoryId: '9', name: 'Rechargeable LED Desk Lamp', price: 649, quantity: '1 lamp · USB-C', image: img('8E7DBE', 'FFFFFF', 'Desk Lamp') },
  { id: 'p14', categoryId: '9', name: 'Extension Board (4 sockets)', price: 399, quantity: '1.5 m cable', image: img('8E7DBE', 'FFFFFF', 'Extension') },
  { id: 'p15', categoryId: '9', name: 'Cotton Bath Towel', price: 249, quantity: '1 towel · 70×140 cm', image: img('8E7DBE', 'FFFFFF', 'Towel') },
];
