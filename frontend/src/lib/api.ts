import type { Category } from '../types/category';
import type {
  Product,
  ProductInput,
  ProductPage,
  ProductUpdate,
} from '../types/product';

export type ProductQuery = {
  q?: string;
  categoria?: string;
  page: number;
  limit: number;
};

type ApiErrorBody = {
  message?: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
    throw new Error(body.message ?? `Erro ${response.status} ao consultar a API`);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function listProducts(query: ProductQuery): Promise<ProductPage> {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
  });
  if (query.q) params.set('q', query.q);
  if (query.categoria) params.set('categoria', query.categoria);
  return request<ProductPage>(`/api/produtos?${params.toString()}`);
}

export function listCategories(): Promise<Category[]> {
  return request<Category[]>('/api/categorias');
}

export function createProduct(input: ProductInput): Promise<Product> {
  return request<Product>('/api/produtos', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateProduct(id: number, input: ProductUpdate): Promise<Product> {
  return request<Product>(`/api/produtos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteProduct(id: number): Promise<void> {
  return request<void>(`/api/produtos/${id}`, { method: 'DELETE' });
}

export function createCategory(name: string): Promise<Category> {
  return request<Category>('/api/categorias', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}
