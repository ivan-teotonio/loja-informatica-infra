export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
};
