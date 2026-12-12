// A category as the app uses it. Database IDs are numbers (bigint identity);
// they are normalized to strings so they can be used directly as route params.
export type Category = {
  id: string;
  name: string;
  image: string;
};
