'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  createProduct,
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

type Toast = {
  message: string;
  undo?: () => Promise<void>;
};

export function ProductCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1);
  const [revision, setRevision] = useState(0);
  const [categoryRevision, setCategoryRevision] = useState(0);
  const key = `${q}|${categoria}|${page}|${revision}`;

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [result, setResult] = useState<ProductResult | null>(null);
  const [displayData, setDisplayData] = useState<ProductPage | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const current = result?.key === key ? result : null;
  const loading = current === null;
  const productsError = loading ? null : current.error;
  const data = displayData;

  useEffect(() => {
    let active = true;
    listCategories()
      .then((value) => {
        if (active) {
          setCategorias(value);
          setCategoryError(null);
        }
      })
      .catch(() => {
        if (active) setCategoryError('Erro ao carregar categorias');
      });
    return () => {
      active = false;
    };
  }, [categoryRevision]);

  useEffect(() => {
    let active = true;
    listProducts({ q, categoria, page, limit: LIMIT })
      .then((value) => {
        if (active) {
          setResult({ key, data: value, error: null });
          setDisplayData(value);
        }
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

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 10000);
    return () => window.clearTimeout(timer);
  }, [toast]);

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

  const handleRetryCategories = useCallback(() => {
    setCategoryError(null);
    setCategoryRevision((value) => value + 1);
  }, []);

  const handleCategoryCreated = useCallback((category: Category) => {
    setCategorias((items) =>
      items.some((item) => item.id === category.id) ? items : [...items, category],
    );
  }, []);

  const handleDelete = useCallback(
    async (product: Product) => {
      await deleteProduct(product.id);
      handleChanged();
      setToast({
        message: `Produto "${product.name}" excluído.`,
        undo: async () => {
          await createProduct({
            name: product.name,
            description: product.description,
            price: product.price,
            quantity: product.quantity,
            imageUrl: product.imageUrl,
            categoryId: product.categoryId,
          });
          handleChanged();
          setToast({ message: `Produto "${product.name}" restaurado.` });
        },
      });
    },
    [handleChanged],
  );

  async function handleUndo() {
    if (!toast?.undo) return;
    try {
      await toast.undo();
    } catch {
      setToast({ message: 'Não foi possível desfazer a exclusão.' });
    }
  }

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
        categoryError={categoryError}
        onRetryCategories={handleRetryCategories}
        onQueryChange={handleQueryChange}
        onCategoryChange={handleCategoryChange}
      />

      <section aria-busy={loading} aria-label="Lista de produtos">
        {loading && <p className="mb-4 text-sm text-slate-500">Atualizando produtos...</p>}

        {productsError && (
          <div role="alert" className="mb-4 text-sm text-red-600">
            <span>{productsError}</span>{' '}
            <button type="button" onClick={handleChanged} className="underline">
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !productsError && data?.items.length === 0 && (
          <p className="text-slate-500">Nenhum produto encontrado.</p>
        )}

        {!productsError && data && data.items.length > 0 && (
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
      </section>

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
          message={`Excluir "${modal.product.name}"? Esta ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          pendingLabel="Excluindo..."
          onConfirm={() => handleDelete(modal.product)}
          onClose={() => setModal(null)}
        />
      )}

      <div className="fixed bottom-4 right-4 z-[60]" role="status" aria-live="polite">
        {toast && (
          <div className="max-w-sm rounded-md border border-slate-200 bg-white p-4 shadow-lg">
            <p className="text-sm text-slate-800">{toast.message}</p>
            {toast.undo && (
              <button
                type="button"
                onClick={handleUndo}
                className="mt-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm"
              >
                Desfazer
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
