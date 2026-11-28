# Frontend modais (criar, editar, detalhes e excluir) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to execute this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completar o CRUD do front localmente: criar e editar produto em popup, ver detalhes em popup somente leitura, excluir produto com confirmação e criar categoria **dentro do popup de produto**, sem tela separada.

**Architecture:** A página existente (`ProductCatalog`) passa a controlar um estado de modal discriminado (`create | edit | detail | delete | null`). Cada modal é um componente em `frontend/src/components`. O cliente de API ganha `POST/PUT/DELETE /api/produtos` e `POST /api/categorias`. Após cada mutação, um contador `revision` entra na chave da consulta, forçando o recarregamento da lista sem `setState` síncrono em `useEffect`.

**Tech Stack:** igual ao front base — Next `16.4.6`, React `19.0.0`, Tailwind `3.4.17`, TypeScript `5.8.2`, ESLint `9.39.5`, Node `20.18.1-alpine3.20`.

**Spec:** `docs/superpowers/specs/2026-11-28-loja-informatica-design.md` (seção 6.3)  
**Plano anterior:** `docs/superpowers/plans/2026-11-28-front-base.md` (Task 7)

## Global Constraints

- Usar **`type`**, nunca `interface`. Nenhum pacote compartilhado de tipos.
- Nenhuma imagem `latest`. Nenhum segredo versionado.
- **Imagem por URL apenas**: campo `imageUrl` é string opcional. Sem base64, sem upload de arquivo e sem persistência de arquivo no banco.
- Mantemos os 4 testes Vitest da API como os únicos testes do projeto. Esta task não adiciona testes.
- Foco em **funcionamento local**: API em `localhost:3001`, front em `localhost:3000`. Sem deploy, sem Supabase e sem HTTPS aqui.
- Uma task por vez, branch própria, commit semântico, push feito pelo usuário, parada para verificação.
- Tag `v1.0` nunca é criada sem aviso explícito do agente.

## Contrato da API (conferido no código)

- `POST /api/produtos` → `201`, corpo `Product`
- `PUT /api/produtos/:id` → `200`, corpo `Product`
- `DELETE /api/produtos/:id` → `204`
- `POST /api/categorias` → `201`, corpo `{ id, name }`
- Corpo de erro: `{ "message": string }`
- `DELETE /api/categorias/:id` com produtos → `409` (já coberto pelos testes da API; não é reimplementado no front)

Campos do produto no front: `name`, `description`, `price`, `quantity`, `imageUrl`, `categoryId`. O filtro de lista continua usando `categoria` como **nome**, não id.

## Review Focus

1. Criar/editar/excluir produto e criar categoria funcionam pelo popup, contra a API local — ver Step 5, Step 7 e Step 8.
2. O popup de detalhes é somente leitura e mostra placeholder quando não há imagem — ver Step 4 e Step 7.
3. Exclusão de produto exige confirmação; erro da API (por exemplo 409) aparece dentro do diálogo sem fechá-lo — ver Step 4 e Step 7.
4. A lista recarrega depois de cada mutação sem duplicar requisições — ver Step 5.
5. `npm run lint` e `npm run build` continuam limpos e nenhum `interface`/segredo entra no código — ver Step 9.

---

### Task 8: Modais de CRUD do front

**Files:**
- Modify: `frontend/src/lib/api.ts`, `frontend/src/types/product.ts`, `frontend/src/components/product-card.tsx`, `frontend/src/components/product-list.tsx`
- Create: `frontend/src/components/modal.tsx`, `frontend/src/components/product-form-modal.tsx`, `frontend/src/components/product-detail-modal.tsx`, `frontend/src/components/confirm-dialog.tsx`

**Interfaces:**
- Consumes: endpoints de produtos e categorias da API local.
- Produces: botões `Ver`, `Editar`, `Excluir` em cada card e `Novo produto` no topo da página.

- [ ] **Step 1: Criar a branch de execução a partir de `main`**

```bash
git checkout -b feat/front-modals origin/main
```

A `main` local já deve estar em `795e03a` (ou mais recente). O plano em si está em `docs/front-modals-plan`.

- [ ] **Step 2: Estender os tipos e o cliente de API**

Em `frontend/src/types/product.ts`, acrescentar:

```ts
export type ProductInput = {
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
  categoryId: number;
};

export type ProductUpdate = Partial<ProductInput>;
```

Em `frontend/src/lib/api.ts`, acrescentar um `request` genérico com tratamento de `{ message }` e as funções de mutação:

```ts
import type {
  Product,
  ProductInput,
  ProductPage,
  ProductUpdate,
} from '../types/product';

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
```

Nota: manter `listProducts` e `listCategories` como já estão. Refatorar `getJson` para usar `request` é opcional; se feito, o comportamento de erro deve continuar idêntico.

- [ ] **Step 3: Criar o shell de modal reutilizável**

`frontend/src/components/modal.tsx`:

```tsx
'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

type ModalProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, onClose, children }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    panel.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl outline-none"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded p-1 text-slate-500 hover:bg-slate-100"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Criar o popup de detalhes e o diálogo de confirmação**

`frontend/src/components/product-detail-modal.tsx` — `'use client'`, props `{ product: Product; onClose: () => void }`. Usar `Modal` com título `Detalhes do produto`. Conteúdo somente leitura:

```tsx
<div className="space-y-3">
  <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-md bg-slate-100">
    {product.imageUrl ? (
      // eslint-disable-next-line @next/next/no-img-element -- URL externa fornecida pelo usuário
      <img src={product.imageUrl} alt={product.name} className="h-48 w-full object-cover" />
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
```

`currency` é o mesmo `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` do card.

`frontend/src/components/confirm-dialog.tsx` — `'use client'`, props:

```ts
type ConfirmDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
};
```

Estado local `error: string | null`, setado apenas dentro do `catch` do handler (nunca no corpo de um `useEffect`). Ao confirmar: chamar `onConfirm()`, fechar com `onClose()` no sucesso; em caso de erro, mostrar a mensagem e **manter o diálogo aberto**.

- [ ] **Step 5: Criar o popup de formulário (produto + categoria inline)**

`frontend/src/components/product-form-modal.tsx` — `'use client'`, props:

```ts
type ProductFormModalProps = {
  product: Product | null;
  categorias: Category[];
  onCategoryCreated: (category: Category) => void;
  onSaved: () => void;
  onClose: () => void;
};
```

`product === null` significa criação. Inicialize todo o formulário com `useState` a partir de `product` (o componente é remontado via `key` no pai, então não é necessário sincronizar efeitos):

```ts
const [name, setName] = useState(product?.name ?? '');
const [description, setDescription] = useState(product?.description ?? '');
const [price, setPrice] = useState(product ? String(product.price) : '');
const [quantity, setQuantity] = useState(product ? String(product.quantity) : '');
const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '');
const [categoryId, setCategoryId] = useState(product ? String(product.categoryId) : '');
const [newCategory, setNewCategory] = useState('');
const [saving, setSaving] = useState(false);
const [error, setError] = useState<string | null>(null);
```

Validação local antes de chamar a API: `name` não vazio, `price` finito e `>= 0`, `quantity` inteiro e `>= 0`, `categoryId` inteiro `> 0`. Em caso de falha, preencher `error` e não enviar.

Payload enviado:

```ts
const payload: ProductInput = {
  name: name.trim(),
  description: description.trim() || null,
  price: Number(price),
  quantity: Number(quantity),
  imageUrl: imageUrl.trim() || null,
  categoryId: Number(categoryId),
};
```

Chamar `updateProduct(product.id, payload)` quando `product` existir, senão `createProduct(payload)`. No sucesso: `onSaved()` e `onClose()`. No `catch`: mostrar `cause instanceof Error ? cause.message : 'Erro ao salvar produto'`.

Bloco de categoria dentro do mesmo popup, abaixo do `<select>` de categorias:

```tsx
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
    disabled={saving || newCategory.trim() === ''}
    className="mt-2 rounded-md bg-slate-800 px-3 py-2 text-sm text-white disabled:opacity-40"
  >
    Adicionar categoria
  </button>
  <p className="mt-1 text-xs text-slate-500">
    A categoria é criada aqui mesmo e já fica selecionada no produto.
  </p>
</div>
```

`handleAddCategory` chama `createCategory(newCategory.trim())`, avisa o pai com `onCategoryCreated(category)`, limpa o input, seleciona `String(category.id)` e mostra erro (por exemplo `Registro duplicado`) dentro do modal sem fechá-lo.

- [ ] **Step 6: Ligar os modais na página**

Em `frontend/src/components/product-card.tsx`, adicionar `'use client'` e props:

```ts
type ProductCardProps = {
  product: Product;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
};
```

Acrescentar três botões no fim do card: `Ver`, `Editar`, `Excluir`, com `type="button"`.

Em `frontend/src/components/product-list.tsx`:

```ts
type ModalState =
  | { type: 'create' }
  | { type: 'edit'; product: Product }
  | { type: 'detail'; product: Product }
  | { type: 'delete'; product: Product }
  | null;

const [modal, setModal] = useState<ModalState>(null);
const [revision, setRevision] = useState(0);
const key = `${q}|${categoria}|${page}|${revision}`;
```

Incluir `revision` no `useEffect` da listagem e na dependência do `key`. Criar `handleSaved` e `handleDeleted` que chamam `setRevision((value) => value + 1)` e fecham o modal. `handleCategoryCreated` faz:

```ts
setCategorias((current) =>
  current.some((item) => item.id === category.id) ? current : [...current, category],
);
```

Botão `Novo produto` no topo: `onClick={() => setModal({ type: 'create' })}`.

Renderizar os modais condicionalmente com `key` estável para forçar remount:

```tsx
{modal?.type === 'create' && (
  <ProductFormModal
    key="create"
    product={null}
    categorias={categorias}
    onCategoryCreated={handleCategoryCreated}
    onSaved={handleSaved}
    onClose={() => setModal(null)}
  />
)}
```

Repetir para `edit` (`key={`edit-${modal.product.id}`}`), `detail` e `delete`. No `delete`, `onConfirm={() => deleteProduct(modal.product.id)}`.

- [ ] **Step 7: Validar lint/build e o fluxo local**

Com a API rodando na 3001 e o front na 3000:

```powershell
cd frontend
npm run lint
npm run build
```

Na página `http://localhost:3000`, conferir manualmente:

1. `Novo produto` → preencher e salvar → produto aparece na lista.
2. Dentro do popup, criar categoria nova → ela aparece selecionada no `<select>` e o produto é salvo com ela.
3. Criar categoria com nome repetido → mensagem `Registro duplicado` aparece dentro do popup, que permanece aberto.
4. `Editar` em um produto → alterar preço/quantidade → lista reflete o novo valor.
5. `Ver` → popup somente leitura; produto sem imagem mostra `Sem imagem`.
6. `Excluir` → diálogo de confirmação; cancelar não remove, confirmar remove.

- [ ] **Step 8: Validar a imagem Docker do front**

```powershell
docker build --build-arg API_PROXY_TARGET=http://host.docker.internal:3001 -t loja-front:test frontend
docker run --rm -p 3003:3000 loja-front:test
curl.exe http://localhost:3003/api/health
```

Expected: `{"status":"ok"}` e home com 200.

- [ ] **Step 9: Conferir segredos, `type` e diff**

```powershell
git diff --check
$files = Get-ChildItem frontend/src -Recurse -File -Include *.ts,*.tsx
Select-String -Path $files.FullName -Pattern "\binterface\b|latest|token|secret|password"
```

Expected: `git diff --check` limpo e nenhuma correspondência. `imageUrl` continua sendo apenas URL; nenhum base64 ou campo novo no banco.

- [ ] **Step 10: Commit**

```bash
git add frontend/src
git commit -m "feat: add product CRUD modals"
```

---

## Depois desta task

O próximo plano cobre o Compose final com 4 containers (`nginx`, `front`, `back`, `db`), arquivos base/dev/prod e `.env.example`. Deploy, Supabase e HTTPS continuam guardados para a task de deploy.
