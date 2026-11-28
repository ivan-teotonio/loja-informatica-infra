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

export type ProductInput = {
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
  categoryId: number;
};

export type ProductUpdate = Partial<ProductInput>;
