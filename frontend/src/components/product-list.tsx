'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { listCategories, listProducts } from '../lib/api';
import type { Category } from '../types/category';
import type { ProductPage } from '../types/product';
import { Pagination } from './pagination';
import { ProductCard } from './product-card';
import { ProductFilters } from './product-filters';

const LIMIT = 10;

type ProductResult = {
  key: string;
  data: ProductPage | null;
  error: string | null;
};

export function ProductCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1);
  const key = `${q}|${categoria}|${page}`;

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [result, setResult] = useState<ProductResult | null>(null);

  const current = result?.key === key ? result : null;
  const data = current?.data ?? null;
  const error = categoryError ?? current?.error ?? null;
  const loading = current === null;

  useEffect(() => {
    let active = true;
    listCategories()
      .then((value) => {
        if (active) setCategorias(value);
      })
      .catch(() => {
        if (active) setCategoryError('Erro ao carregar categorias');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    listProducts({ q, categoria, page, limit: LIMIT })
      .then((value) => {
        if (active) setResult({ key, data: value, error: null });
      })
      .catch((cause: unknown) => {
        if (active) {
          setResult({
            key,
            data: null,
            error: cause instanceof Error ? cause.message : 'Erro ao carregar produtos',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [key, q, categoria, page]);

  const updateParams = useCallback(
    (changes: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(changes).forEach(([field, value]) => {
        if (value) params.set(field, value);
        else params.delete(field);
      });
      if (!('page' in changes)) params.delete('page');
      router.push(`/?${params.toString()}`);
    },
    [router, searchParams],
  );

  const handleQueryChange = useCallback(
    (value: string) => updateParams({ q: value }),
    [updateParams],
  );

  const handleCategoryChange = useCallback(
    (value: string) => updateParams({ categoria: value }),
    [updateParams],
  );

  const handlePageChange = useCallback(
    (next: number) => updateParams({ page: String(next) }),
    [updateParams],
  );

  return (
    <div className="space-y-6">
      <ProductFilters
        q={q}
        categoria={categoria}
        categorias={categorias}
        onQueryChange={handleQueryChange}
        onCategoryChange={handleCategoryChange}
      />

      {loading && <p className="text-slate-500">Carregando produtos...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && data?.items.length === 0 && (
        <p className="text-slate-500">Nenhum produto encontrado.</p>
      )}

      {!loading && !error && data && data.items.length > 0 && (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>

          <Pagination
            page={data.page}
            total={data.total}
            limit={data.limit}
            onChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
