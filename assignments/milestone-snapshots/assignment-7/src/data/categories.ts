export type Category = {
  id: string;
  name: string;
  image: string;
};

// Temporary raster placeholders (placehold.co) until real product photos are available.
export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: 'https://placehold.co/400x300/F4B63F/1F2A44/png?text=Stationery',
  },
  {
    id: '2',
    name: 'Snacks & Drinks',
    image: 'https://placehold.co/400x300/E76F51/FFFFFF/png?text=Snacks',
  },
  {
    id: '3',
    name: 'Study Gear',
    image: 'https://placehold.co/400x300/2F8F83/FFFFFF/png?text=Study+Gear',
  },
  {
    id: '4',
    name: 'Bottles & Flasks',
    image: 'https://placehold.co/400x300/3A86FF/FFFFFF/png?text=Bottles',
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: 'https://placehold.co/400x300/8E7DBE/FFFFFF/png?text=Room+Essentials',
  },
];
