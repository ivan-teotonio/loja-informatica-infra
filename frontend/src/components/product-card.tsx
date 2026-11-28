'use client';

import type { Product } from '../types/product';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

type ProductCardProps = {
  product: Product;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function ProductCard({ product, onView, onEdit, onDelete }: ProductCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-md bg-slate-100">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- URLs externas fornecidas pelo usuário
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-40 w-full object-cover"
          />
        ) : (
          <span className="text-sm text-slate-400">Sem imagem</span>
        )}
      </div>

      <h2 className="text-lg font-semibold text-slate-900">{product.name}</h2>
      <p className="mt-1 text-xs uppercase tracking-wide text-slate-500">
        {product.categoryName}
      </p>
      <p className="mt-2 flex-1 text-sm text-slate-600">
        {product.description || 'Sem descrição'}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-base font-bold text-slate-900">
          {currency.format(product.price)}
        </span>
        <span className="text-sm text-slate-600">{product.quantity} un.</span>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onView}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          Ver
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          Editar
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700"
        >
          Excluir
        </button>
      </div>
    </article>
  );
}
