'use client';

import type { Product } from '../types/product';
import { Modal } from './modal';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

type ProductDetailModalProps = {
  product: Product;
  onClose: () => void;
};

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  return (
    <Modal title="Detalhes do produto" onClose={onClose}>
      <div className="space-y-3">
        <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-md bg-slate-100">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- URL externa fornecida pelo usuário
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-48 w-full object-cover"
            />
          ) : (
            <span className="text-sm text-slate-400">Sem imagem</span>
          )}
        </div>

        <p><strong>Nome:</strong> {product.name}</p>
        <p><strong>Categoria:</strong> {product.categoryName}</p>
        <p><strong>Descrição:</strong> {product.description || 'Sem descrição'}</p>
        <p><strong>Preço:</strong> {currency.format(product.price)}</p>
        <p><strong>Quantidade:</strong> {product.quantity} un.</p>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm"
        >
          Fechar
        </button>
      </div>
    </Modal>
  );
}
