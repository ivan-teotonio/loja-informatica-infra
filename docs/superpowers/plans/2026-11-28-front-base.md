# Frontend base (listagem, busca, filtro e paginação) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to execute this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fazer o frontend funcionar **localmente** contra a API já aprovada: listar produtos, buscar por nome, filtrar por categoria e paginar. Sem login, sem modais, sem deploy e sem Supabase nesta task.

**Architecture:** Next.js App Router com uma única página cliente em `/`, componentes em `frontend/src/components`, funções de API em `frontend/src/lib` e tipos duplicados em `frontend/src/types`. O front **sempre chama `/api/...` relativo**; em `next dev`, um `rewrite` encaminha para `http://localhost:3001` (configurável por `API_PROXY_TARGET`). No Compose futuro, o Nginx faz esse mesmo proxy; na Vercel, o rewrite aponta para a URL da API. Isso evita CORS e credenciais no navegador.

**Tech Stack (versões fixadas):** Next `16.4.6`, React `19.0.0`, React DOM `19.0.0`, Tailwind CSS `3.4.17`, TypeScript `5.8.2`, ESLint `9.39.5`, `eslint-config-next` `16.4.6`, PostCSS `8.5.23`, Autoprefixer `10.4.20`, Node `20.18.1-alpine3.20`. As versões foram subidas em relação ao rascunho após `npm audit` apontar advisories críticos no Next `15.1.6`; o Next 16 usa ESLint flat config, então o script de lint passou a ser `eslint .`.

**Spec:** `docs/superpowers/specs/2026-11-28-loja-informatica-design.md` (seções 6.1, 6.3, 6.4, 6.5)  
**API:** `docs/superpowers/plans/2026-11-28-api-crud.md` (Tasks 1–4) e `docs/superpowers/plans/2026-11-28-api-ci.md` (Task 5)

## Global Constraints

- Usar **`type`**, nunca `interface`, em todo TypeScript. Nenhum pacote compartilhado de tipos: os tipos são duplicados no front.
- Nenhuma imagem com `latest`: Node `20.18.1-alpine3.20`. Versões de npm fixadas acima e conferidas com `npm view`.
- Nenhum segredo versionado. `API_PROXY_TARGET` é só URL de dev/proxy, não credencial. Não criar `.env` real.
- Não adicionar testes de frontend: os 4 testes Vitest da API continuam sendo os únicos. O CI desta task cobre **lint + build**.
- Sem login, sem gatilho de deploy e sem configuração de Supabase nesta task.
- Uma task por vez, branch própria, commit semântico, push feito pelo usuário, parada para verificação.
- Tag `v1.0` nunca é criada sem aviso explícito do agente.

## Contrato real da API (conferido no código)

- `GET /api/health` → `{ "status": "ok" }`
- `GET /api/categorias` → `[{ "id": number, "name": string }]`
- `GET /api/produtos?q=&categoria=&page=&limit=` → `{ "items": Product[], "total": number, "page": number, "limit": number }`
- `Product` → `{ id, name, description: string | null, price: number, quantity: number, imageUrl: string | null, categoryId, categoryName }`
- **Atenção:** o parâmetro `categoria` da API é o **nome** da categoria (case-insensitive), não o `id`. O `<select>` do front deve enviar `name`.

## Review Focus

1. O front chama apenas `/api/...` e o rewrite local aponta para a API na 3001 — ver Step 3 e Step 8.
2. Busca, filtro e paginação refletem a URL (`?q=`, `?categoria=`, `?page=`) e voltam ao estado inicial corretamente — ver Step 5.
3. Lista vazia, carregando e erro têm estado visível, sem tela em branco — ver Step 5.
4. Imagem sem URL mostra placeholder em caixa de tamanho fixo — ver Step 4.
5. `npm run lint` e `npm run build` passam sem `interface` e sem segredos — ver Step 9.
6. Funciona localmente em `http://localhost:3000` com a API em `http://localhost:3001` — ver Step 7.

---

### Task 7: Frontend base

**Files:**
- Create: `frontend/package.json`, `frontend/package-lock.json`, `frontend/tsconfig.json`, `frontend/next.config.ts`, `frontend/postcss.config.mjs`, `frontend/tailwind.config.ts`, `frontend/eslint.config.mjs`, `frontend/.env.example`, `frontend/.dockerignore`, `frontend/Dockerfile`
- Create: `frontend/src/app/layout.tsx`, `frontend/src/app/page.tsx`, `frontend/src/app/globals.css`
- Create: `frontend/src/types/category.ts`, `frontend/src/types/product.ts`, `frontend/src/lib/api.ts`
- Create: `frontend/src/components/product-filters.tsx`, `frontend/src/components/product-list.tsx`, `frontend/src/components/product-card.tsx`, `frontend/src/components/pagination.tsx`
- Create: `frontend/public/.gitkeep`
- Modify: `.github/workflows/api-ci.yml` (novo job `web` para lint + build)

**Interfaces:**
- Consumes: `GET /api/health`, `GET /api/categorias`, `GET /api/produtos` da API local.
- Produces: página em `http://localhost:3000` e check de CI chamado `web`.

- [ ] **Step 1: Criar a branch de execução a partir de `main`**

```bash
git checkout -b feat/front-base origin/main
```

A `main` local já deve estar em `2e8776a` (ou mais recente). O plano em si está em `docs/front-plan` (`docs/superpowers/plans/2026-11-28-front-base.md`).

- [ ] **Step 2: Criar configuração do projeto**

`frontend/package.json`:

```json
{
  "name": "loja-informatica-front",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint ."
  },
  "dependencies": {
    "next": "16.4.6",
    "react": "19.0.0",
    "react-dom": "19.0.0"
  },
  "devDependencies": {
    "@types/node": "22.13.10",
    "@types/react": "19.0.10",
    "@types/react-dom": "19.0.4",
    "autoprefixer": "10.4.20",
    "eslint": "9.39.1",
    "eslint-config-next": "16.4.6",
    "postcss": "8.5.23",
    "tailwindcss": "3.4.17",
    "typescript": "5.8.2"
  }
}
```

`frontend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts", ".next/dev/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`frontend/postcss.config.mjs`:

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

`frontend/tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/app/**/*.{ts,tsx}', './src/components/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};

export default config;
```

`frontend/eslint.config.mjs` (Next 16 usa flat config):

```js
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);
```

`frontend/.env.example`:

```dotenv
API_PROXY_TARGET=http://localhost:3001
```

`frontend/.dockerignore`:

```text
node_modules
.next
.env
.env.*
*.log
.git
```

- [ ] **Step 3: Configurar o rewrite da API em `frontend/next.config.ts`**

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  agentRules: false,
  async rewrites() {
    const target = process.env.API_PROXY_TARGET ?? 'http://localhost:3001';
    return [
      {
        source: '/api/:path*',
        destination: `${target}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
```

Isso faz `curl http://localhost:3000/api/health` chegar na API da 3001 durante o dev. Em Compose, o Nginx lidará com `/api` antes do Next; em produção, `API_PROXY_TARGET` pode apontar para a URL da API. `agentRules: false` evita que o Next 16 gere um `AGENTS.md` automático no repositório.

- [ ] **Step 4: Criar tipos e cliente de API**

`frontend/src/types/category.ts`:

```ts
export type Category = {
  id: number;
  name: string;
};
```

`frontend/src/types/product.ts`:

```ts
export type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
};

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
};
```

`frontend/src/lib/api.ts`:

```ts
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
```

- [ ] **Step 5: Criar a página e os componentes**

`frontend/src/app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Loja de Informática',
  description: 'CRUD interno de produtos de informática',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
```

`frontend/src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`frontend/src/app/page.tsx` — deve usar `Suspense` porque `useSearchParams` exige limite de suspensão no build:

```tsx
import { Suspense } from 'react';
import { ProductCatalog } from '../components/product-list';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Produtos</h1>
      <Suspense fallback={<p className="text-slate-500">Carregando...</p>}>
        <ProductCatalog />
      </Suspense>
    </main>
  );
}
```

`frontend/src/components/product-filters.tsx` — `'use client'`, recebe `q`, `categoria`, `categorias` e callbacks; input com debounce de 300 ms e `<select>` com opção `Todas` (value `''`). O valor enviado ao filtro é o **nome** da categoria.

`frontend/src/components/pagination.tsx` — `'use client'`, recebe `page`, `total`, `limit` e callback; botões `Anterior`/`Próxima` desabilitados nos limites e texto `Página X de Y`.

`frontend/src/components/product-card.tsx` — recebe um `Product`; mostra imagem em caixa fixa `h-40 w-full rounded-md bg-slate-100 object-cover`, ou um placeholder centralizado com `Sem imagem` quando `imageUrl` for `null`; mostra nome, categoria, descrição, preço em `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` e quantidade.

`frontend/src/components/product-list.tsx` — `'use client'`, orquestra tudo:

```tsx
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

export function ProductCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1);

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listCategories()
      .then((value) => { if (active) setCategorias(value); })
      .catch(() => { if (active) setError('Erro ao carregar categorias'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listProducts({ q, categoria, page, limit: LIMIT })
      .then((value) => { if (active) setData(value); })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Erro ao carregar produtos');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [q, categoria, page]);

  const updateParams = useCallback((changes: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    if (!('page' in changes)) params.delete('page');
    router.push(`/?${params.toString()}`);
  }, [router, searchParams]);

  return (
    <div className="space-y-6">
      <ProductFilters
        q={q}
        categoria={categoria}
        categorias={categorias}
        onQueryChange={(value) => updateParams({ q: value })}
        onCategoryChange={(value) => updateParams({ categoria: value })}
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
            onChange={(next) => updateParams({ page: String(next) })}
          />
        </>
      )}
    </div>
  );
}
```

Notas: não usar `interface`; manter os componentes presentacionais sem estado próprio além do necessário; `updateParams` remove `page` quando busca ou categoria mudam. Na implementação final, `loading` é **derivado** de `result.key !== key` e o `setDraft` do filtro é sincronizado durante a renderização, porque o ESLint do Next 16 (`react-hooks/set-state-in-effect`) proíbe `setState` síncrono no corpo de um `useEffect`.

- [ ] **Step 6: Criar o Dockerfile do front**

`frontend/Dockerfile`:

```dockerfile
FROM node:20.18.1-alpine3.20 AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json next.config.ts postcss.config.mjs tailwind.config.ts ./
COPY src ./src
COPY public ./public

ARG API_PROXY_TARGET=http://localhost:3001
ENV API_PROXY_TARGET=${API_PROXY_TARGET}

RUN npm run build

FROM node:20.18.1-alpine3.20 AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

USER node

EXPOSE 3000

CMD ["node", "server.js"]
```

Crie `frontend/public/.gitkeep` para o `COPY public ./public` não falhar.

- [ ] **Step 7: Gerar o lockfile e validar localmente com a API rodando**

Com a API já rodando na 3001 (use o container `loja-postgres-test` e `$env:DATABASE_URL` como na verificação anterior):

```powershell
cd frontend
npm install
npm run dev
```

Expected: `next dev` sobe em `http://localhost:3000`. Em outro terminal:

```powershell
curl.exe http://localhost:3000/api/health
```

Expected: `{"status":"ok"}` — isso prova que o rewrite chegou na API da 3001.

Abra `http://localhost:3000` no navegador e confirme: lista de produtos vinda da API, busca por nome, filtro por categoria e paginação. Para encerrar, `Ctrl+C`.

- [ ] **Step 8: Validar estados e build/lint**

```powershell
cd frontend
npm run lint
npm run build
```

Expected: lint sem erro e build concluído com `Route (app) /`. Conferir na página: estado de carregamento, mensagem `Nenhum produto encontrado.` para busca sem resultado e placeholder `Sem imagem` em produto sem `imageUrl`.

- [ ] **Step 9: Validar a imagem Docker do front**

```powershell
docker build --build-arg API_PROXY_TARGET=http://host.docker.internal:3001 -t loja-front:test frontend
docker run --rm -p 3003:3000 loja-front:test
curl.exe http://localhost:3003/api/health
```

Expected: `{"status":"ok"}` também pelo container, confirmando que o rewrite funciona fora do `next dev`. `API_PROXY_TARGET` é passado como build arg porque o Next grava os rewrites no bundle de produção; variável de runtime sozinha não altera o destino.

- [ ] **Step 10: Adicionar o job `web` ao CI**

Em `.github/workflows/api-ci.yml`, adicionar:

```yaml
  web:
    name: web
    runs-on: ubuntu-24.04
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20.18.1'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

Atenção: a proteção da `main` deve passar a exigir também o check `web`, além de `test`, `build` e `docker`. Isso é configuração manual no GitHub, feita pelo usuário, sem commit.

- [ ] **Step 11: Conferir segredos, `type` e diff**

```powershell
git diff --check
Select-String -Path frontend -Pattern "interface |latest|token|secret|password" -Recurse
```

Expected: `git diff --check` limpo; nenhum `interface`, `latest`, token ou senha. `API_PROXY_TARGET` é apenas URL local.

- [ ] **Step 12: Commit**

```bash
git add frontend .github/workflows/api-ci.yml
git commit -m "feat: add product listing frontend"
```

---

## Depois desta task

A próxima task cobre os modais de criação/edição/detalhes/exclusão, incluindo criação de categoria dentro do popup de produto e imagem por URL. Nenhuma task seguinte é executada sem aprovação. Supabase e deploy ficam guardados para a task de deploy.
