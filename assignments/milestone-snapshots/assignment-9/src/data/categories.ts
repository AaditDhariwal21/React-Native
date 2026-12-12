import { Category } from '@/types/category';

// A9 INTERMEDIATE CHECKPOINT — Home no longer uses this array (it fetches live
// categories from Supabase). Only the category detail screen still reads it, so its
// IDs are aligned with the IDs the seeded database actually generated (5–10).
// This file is removed in A10.
export const categories: Category[] = [
  { id: '5', name: 'Stationery', image: 'https://placehold.co/400x300/F4B63F/1F2A44/png?text=Stationery' },
  { id: '6', name: 'Snacks & Drinks', image: 'https://placehold.co/400x300/E76F51/FFFFFF/png?text=Snacks' },
  { id: '7', name: 'Study Gear', image: 'https://placehold.co/400x300/2F8F83/FFFFFF/png?text=Study+Gear' },
  { id: '8', name: 'Bottles & Flasks', image: 'https://placehold.co/400x300/3A86FF/FFFFFF/png?text=Bottles' },
  { id: '9', name: 'Room Essentials', image: 'https://placehold.co/400x300/8E7DBE/FFFFFF/png?text=Room+Essentials' },
  { id: '10', name: 'Exam Kits', image: 'https://placehold.co/400x300/9CA3AF/FFFFFF/png?text=Exam+Kits' },
];
