'use client';

import { useState } from 'react';
import type { Category } from '../types/category';
import type { Product, ProductInput } from '../types/product';
import { createCategory, createProduct, updateProduct } from '../lib/api';
import { Modal } from './modal';

type ProductFormModalProps = {
  product: Product | null;
  categorias: Category[];
  onCategoryCreated: (category: Category) => void;
  onSaved: () => void;
  onClose: () => void;
};

export function ProductFormModal({
  product,
  categorias,
  onCategoryCreated,
  onSaved,
  onClose,
}: ProductFormModalProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [quantity, setQuantity] = useState(product ? String(product.quantity) : '');
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '');
  const [categoryId, setCategoryId] = useState(product ? String(product.categoryId) : '');
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const dirty =
    name !== (product?.name ?? '') ||
    description !== (product?.description ?? '') ||
    price !== (product ? String(product.price) : '') ||
    quantity !== (product ? String(product.quantity) : '') ||
    imageUrl !== (product?.imageUrl ?? '') ||
    categoryId !== (product ? String(product.categoryId) : '') ||
    newCategory !== '';

  function requestClose() {
    if (saving || categorySaving) return;
    if (discarding) {
      setDiscarding(false);
      return;
    }
    if (dirty) {
      setDiscarding(true);
      return;
    }
    onClose();
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    const parsedQuantity = Number(quantity);
    const parsedCategoryId = Number(categoryId);

    if (name.trim() === '') {
      setError('Informe o nome do produto');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Preço deve ser um número maior ou igual a zero');
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      setError('Quantidade deve ser um inteiro maior ou igual a zero');
      return;
    }
    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      setError('Selecione uma categoria');
      return;
    }

    const payload: ProductInput = {
      name: name.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      quantity: parsedQuantity,
      imageUrl: imageUrl.trim() || null,
      categoryId: parsedCategoryId,
    };

    setSaving(true);
    try {
      if (product) await updateProduct(product.id, payload);
      else await createProduct(payload);
      onSaved();
      onClose();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Erro ao salvar produto');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddCategory() {
    setCategoryError(null);
    const trimmed = newCategory.trim();
    if (trimmed === '') {
      setCategoryError('Informe o nome da categoria');
      return;
    }

    setCategorySaving(true);
    try {
      const category = await createCategory(trimmed);
      onCategoryCreated(category);
      setCategoryId(String(category.id));
      setNewCategory('');
    } catch (cause: unknown) {
      setCategoryError(cause instanceof Error ? cause.message : 'Erro ao criar categoria');
    } finally {
      setCategorySaving(false);
    }
  }

  return (
    <Modal
      title={discarding ? 'Descartar alterações?' : product ? 'Editar produto' : 'Novo produto'}
      onClose={requestClose}
    >
      {discarding ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            As alterações não salvas serão perdidas.
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              autoFocus
              data-autofocus
              onClick={requestClose}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm"
            >
              Continuar editando
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
            >
              Descartar alterações
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Nome</span>
            <input
              data-autofocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Descrição</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">Preço</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">Quantidade</span>
              <input
                type="number"
                step="1"
                min="0"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">URL da imagem</span>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://exemplo.com/imagem.jpg"
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Categoria</span>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="rounded-md border border-slate-300 px-3 py-2"
            >
              <option value="">Selecione uma categoria</option>
              {categorias.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-md border border-slate-200 p-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">Nova categoria</span>
              <input
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                placeholder="Ex.: Monitores"
                className="rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <button
              type="button"
              onClick={handleAddCategory}
              disabled={categorySaving || newCategory.trim() === ''}
              className="mt-2 rounded-md bg-slate-800 px-3 py-2 text-sm text-white disabled:opacity-40"
            >
              Adicionar categoria
            </button>
            {categoryError && <p className="mt-2 text-sm text-red-600">{categoryError}</p>}
            <p className="mt-1 text-xs text-slate-500">
              A categoria é criada aqui mesmo e já fica selecionada no produto.
            </p>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-40"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
