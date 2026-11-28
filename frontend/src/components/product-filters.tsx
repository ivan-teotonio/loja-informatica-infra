'use client';

import { useEffect, useState } from 'react';
import type { Category } from '../types/category';

type ProductFiltersProps = {
  q: string;
  categoria: string;
  categorias: Category[];
  categoryError: string | null;
  onRetryCategories: () => void;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
};

export function ProductFilters({
  q,
  categoria,
  categorias,
  categoryError,
  onRetryCategories,
  onQueryChange,
  onCategoryChange,
}: ProductFiltersProps) {
  const [draft, setDraft] = useState(q);
  const [syncedQuery, setSyncedQuery] = useState(q);

  if (syncedQuery !== q) {
    setSyncedQuery(q);
    setDraft(q);
  }

  useEffect(() => {
    if (draft === q) return;
    const timer = setTimeout(() => onQueryChange(draft), 300);
    return () => clearTimeout(timer);
  }, [draft, q, onQueryChange]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <label className="flex flex-1 flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Buscar por nome</span>
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ex.: SSD"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 outline-none focus:border-slate-500"
        />
      </label>

      <div className="flex flex-col gap-1 text-sm sm:w-64">
        <label htmlFor="filtro-categoria" className="font-medium text-slate-700">
          Categoria
        </label>
        <select
          id="filtro-categoria"
          value={categoria}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 outline-none focus:border-slate-500"
        >
          <option value="">Todas</option>
          {categorias.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        {categoryError && (
          <div role="alert" className="text-sm text-red-600">
            <span>{categoryError}</span>{' '}
            <button type="button" onClick={onRetryCategories} className="underline">
              Tentar novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
