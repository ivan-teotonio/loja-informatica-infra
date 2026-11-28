'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  deleteProduct,
  listCategories,
  listProducts,
} from '../lib/api';
import type { Category } from '../types/category';
import type { Product, ProductPage } from '../types/product';
import { ConfirmDialog } from './confirm-dialog';
import { Pagination } from './pagination';
import { ProductCard } from './product-card';
import { ProductDetailModal } from './product-detail-modal';
import { ProductFilters } from './product-filters';
import { ProductFormModal } from './product-form-modal';

const LIMIT = 10;

type ProductResult = {
  key: string;
  data: ProductPage | null;
  error: string | null;
};

type ModalState =
  | { type: 'create' }
  | { type: 'edit'; product: Product }
  | { type: 'detail'; product: Product }
  | { type: 'delete'; product: Product }
  | null;

export function ProductCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1);
  const [revision, setRevision] = useState(0);
  const key = `${q}|${categoria}|${page}|${revision}`;

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [result, setResult] = useState<ProductResult | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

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

  const handleChanged = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  const handleCategoryCreated = useCallback((category: Category) => {
    setCategorias((items) =>
      items.some((item) => item.id === category.id) ? items : [...items, category],
    );
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setModal({ type: 'create' })}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
        >
          Novo produto
        </button>
      </div>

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
                <ProductCard
                  product={product}
                  onView={() => setModal({ type: 'detail', product })}
                  onEdit={() => setModal({ type: 'edit', product })}
                  onDelete={() => setModal({ type: 'delete', product })}
                />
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

      {modal?.type === 'create' && (
        <ProductFormModal
          key="create"
          product={null}
          categorias={categorias}
          onCategoryCreated={handleCategoryCreated}
          onSaved={handleChanged}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'edit' && (
        <ProductFormModal
          key={`edit-${modal.product.id}`}
          product={modal.product}
          categorias={categorias}
          onCategoryCreated={handleCategoryCreated}
          onSaved={handleChanged}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'detail' && (
        <ProductDetailModal
          key={`detail-${modal.product.id}`}
          product={modal.product}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'delete' && (
        <ConfirmDialog
          key={`delete-${modal.product.id}`}
          title="Excluir produto"
          message={`Tem certeza que deseja excluir "${modal.product.name}"?`}
          confirmLabel="Excluir"
          onConfirm={async () => {
            await deleteProduct(modal.product.id);
            handleChanged();
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
