import type { Category } from '../types/category';
import type { ProductPage } from '../types/product';

export type ProductQuery = {
  q?: string;
  categoria?: string;
  page: number;
  limit: number;
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Erro ${response.status} ao consultar a API`);
  }
  return (await response.json()) as T;
}

export function listProducts(query: ProductQuery): Promise<ProductPage> {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.q) params.set('q', query.q);
  if (query.categoria) params.set('categoria', query.categoria);
  return getJson<ProductPage>(`/api/produtos?${params.toString()}`);
}

export function listCategories(): Promise<Category[]> {
  return getJson<Category[]>('/api/categorias');
}
