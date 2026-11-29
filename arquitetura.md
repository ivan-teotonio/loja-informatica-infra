# Arquitetura e estado atual do projeto — Loja de Informática

Documento de onboarding para quem chegar agora. Ele resume **o que já existe**, **por que está organizado assim** e **o que ainda falta**. O objetivo do projeto (critérios de avaliação) está em `docs/prd.md`; os planos de implementação estão em `docs/superpowers/plans/`.

> Estado retratado: `main` em `0186363` (merge da PR #12), atualizada em 28/11/2026.

---

## 1. Visão geral

É um CRUD de produtos de informática separado em camadas. Tudo roda em containers e o Nginx é a única porta publicada.

```mermaid
flowchart LR
    U[Usuário] -->|127.0.0.1:8080| N[Nginx]
    N -->|/| F[Front Next.js :3000]
    N -->|/api/| B[API Express :3001]
    B -->|Prisma ORM| D[(PostgreSQL :5432)]
```

Fluxo de uma requisição de produto:

```
browser → Nginx → /api/produtos → route → controller → service → model (Prisma) → PostgreSQL
```

A mesma separação vale para categorias. O front **nunca** acessa o banco direto: ele chama apenas `/api`.

---

## 2. Tecnologias e versões

| Camada | Tecnologia | Versão |
| --- | --- | --- |
| API | Node.js + TypeScript + Express | Node `20.18.1`, Express `4.21.2`, TS `5.8.2` |
| ORM / banco | Prisma + PostgreSQL | Prisma `6.4.1`, Postgres `16.4-alpine` |
| Testes da API | Vitest + Supertest | Vitest `3.0.8`, Supertest `7.1.0` |
| Front | Next.js App Router + React + Tailwind | Next `16.4.6`, React `19`, Tailwind `3.4.17` |
| Proxy | Nginx | `1.27.2-alpine` |
| Orquestração | Docker Compose | 4 serviços |
| CI | GitHub Actions | `ubuntu-24.04`, Node `20.18.1` |

Todas as imagens base têm versão fixada — **nunca use `latest`**.

---

## 3. Estrutura de pastas

```
.
├── arquitetura.md              ← este documento
├── compose.yaml                ← stack padrão: `docker compose up` sem .env
├── compose.base.yml            ← base dos overlays (variáveis obrigatórias)
├── compose.dev.yml             ← overlay de dev (build local + volumes)
├── compose.prod.yml            ← overlay de prod (imagens GHCR por tag sha-*)
├── nginx/nginx.conf            ← proxy reverso: /health, /api/, /
├── .env.example                ← somente placeholders, sem segredos
├── .github/workflows/api-ci.yml← status checks: test, build, docker, web
├── backend/
│   ├── Dockerfile              ← alvos build, dev e runtime (USER appuser)
│   ├── prisma/
│   │   ├── schema.prisma       ← modelos Category e Product
│   │   ├── migrations/         ← migração inicial
│   │   └── seed.ts             ← 5 categorias × 10 produtos com fotos reais
│   ├── src/
│   │   ├── app.ts              ← registro dos middlewares e rotas
│   │   ├── server.ts           ← listen na PORT (padrão 3001)
│   │   ├── config/env.ts
│   │   ├── database/prisma.ts
│   │   ├── routes/             ← só mapeia URL → controller
│   │   ├── controllers/        ← lê request, chama service, formata response
│   │   ├── services/           ← validações e regras de negócio
│   │   ├── models/             ← acesso ao Prisma e conversão Decimal → number
│   │   └── middlewares/        ← errorHandler + DomainError
│   └── tests/                  ← 4 testes Vitest
└── frontend/
    ├── Dockerfile              ← alvos build, dev e runtime (standalone)
    ├── next.config.ts          ← rewrites de /api para o back
    └── src/
        ├── app/                ← página única (App Router)
        ├── components/         ← lista, filtros, paginação, cards e modais
        ├── lib/api.ts          ← client fetch de todas as rotas da API
        └── types/              ← Category, Product, ProductInput, ProductUpdate
```

Convenção importante: use **`type`**, nunca `interface`.

---

## 4. Backend em camadas

### Responsabilidades

| Camada | Pasta | O que faz | O que não faz |
| --- | --- | --- | --- |
| Route | `src/routes` | Define métodos e caminhos | Não valida nem acessa dados |
| Controller | `src/controllers` | Converte query/body em tipos, chama o service, repassa erros com `next(error)` | Não contém regra de negócio |
| Service | `src/services` | Valida nome, preço, quantidade, categoria e existência; lança `DomainError` | Não sabe HTTP nem Prisma diretamente |
| Model | `src/models` | Consultas Prisma, transações e conversão de `Decimal` para `number` | Não valida regra de negócio |
| Prisma | `prisma/schema.prisma` | Definição do banco e migrações | — |

### Endpoints

Base: `/api`

| Método | Rota | Resultado |
| --- | --- | --- |
| `GET` | `/health` | `{ "status": "ok" }` — usado também pelo healthcheck |
| `GET` | `/categorias` | lista de categorias |
| `POST` | `/categorias` | cria categoria (`{ name }`) |
| `DELETE` | `/categorias/:id` | exclui categoria **somente se não houver produtos** |
| `GET` | `/produtos` | `{ items, total, page, limit }` |
| `GET` | `/produtos/:id` | um produto com `categoryName` |
| `POST` | `/produtos` | cria produto (201) |
| `PUT` | `/produtos/:id` | atualização parcial |
| `DELETE` | `/produtos/:id` | remove produto (204) |

Parâmetros de `GET /produtos`:

- `q` — busca por nome (case-insensitive);
- `categoria` — filtro pelo nome da categoria (case-insensitive);
- `page` — padrão `1`;
- `limit` — padrão `10`, máximo `100`.

### Regras e erros

- Produto válido: nome obrigatório, preço finito e `>= 0`, quantidade inteira `>= 0`, `categoryId` existente.
- Categoria com produtos retorna **409** com mensagem orientando a reatribuir os produtos. **Não há cascata** — a FK foi criada com `ON DELETE RESTRICT`.
- `DomainError` vira a status informada; erros Prisma conhecidos viram `404`/`409`; qualquer outro vira `500` com log no console.
- Campo de imagem é apenas uma URL (`imageUrl`). Não existe upload, base64 nem arquivo no banco.

---

## 5. Banco de dados e seed

Modelos (`backend/prisma/schema.prisma`):

| Modelo | Campos |
| --- | --- |
| `Category` | `id`, `name` (único), `products[]` |
| `Product` | `id`, `name`, `description?`, `price Decimal(10,2)`, `quantity`, `imageUrl?`, `categoryId` |

A migração inicial está em `backend/prisma/migrations/20261128120000_init/migration.sql`. O container do back roda `prisma migrate deploy` no `CMD`, então **não existe serviço `migrate` separado** no Compose.

`backend/prisma/seed.ts` popula:

- 5 categorias: Periféricos, Hardware, Armazenamento, Redes, Monitores;
- 10 produtos por categoria (50 no total);
- fotos reais de produtos hospedadas no Wikimedia Commons (substituíram os antigos placeholders azuis do `placehold.co`).

O seed é **idempotente**:

- cria apenas produtos que faltam;
- troca `imageUrl` nulo ou que começa com `https://placehold.co/600x400/1e40af/ffffff/png?text=`;
- **preserva URLs alteradas manualmente**;
- rodar de novo reporta `0 produtos criados, 0 imagens atualizadas`.

Comando:

```powershell
docker compose exec back npm run prisma:seed
```

---

## 6. Frontend

Página única em `/`, montada por `frontend/src/app/page.tsx` e pelo componente cliente `ProductCatalog` (`product-list.tsx`).

Funcionalidades:

- listagem em cards com foto, nome, categoria, preço e quantidade;
- busca por nome e filtro por categoria — ambos refletidos na URL (`?q=&categoria=&page=`), então o estado sobrevive ao refresh;
- paginação de 10 em 10;
- modais de **visualizar**, **criar/editar**, **excluir** e **criar categoria**;
- exclusão com aviso de irreversibilidade e toast com “Desfazer” (o desfazer recria o produto com os mesmos dados, mas com novo `id`);
- formulário com aviso “Descartar alterações?” quando há edição não salva;
- erro de carregamento das categorias separado do erro dos produtos, com botão “Tentar novamente”;
- lista anterior mantida com `aria-busy` durante recarregamento;
- modais com portal, focus trap, `inert`/`aria-hidden` no fundo e restauração de foco.

O client HTTP está em `frontend/src/lib/api.ts`. Em desenvolvimento o Next usa `rewrites` (`next.config.ts`) para mandar `/api/*` ao back via `API_PROXY_TARGET=http://back:3001`. Em produção o Nginx faz esse mesmo papel.

---

## 7. Docker, Compose e Nginx

### `compose.yaml` (padrão)

Serve para desenvolvimento local: `docker compose up` funciona literalmente, **sem `.env` e sem flags**. Os valores `PLACEHOLDER_LOCAL` são apenas defaults locais, não segredos.

| Serviço | Imagem | Porta | Observação |
| --- | --- | --- | --- |
| `db` | `postgres:16.4-alpine` | interna 5432 | volume `pgdata` |
| `back` | build alvo `dev` | interna 3001 | `src/` e `prisma/` montados; roda migrate + dev |
| `front` | build alvo `dev` | interna 3000 | `src/` e configs montados |
| `nginx` | `nginx:1.27.2-alpine` | **`127.0.0.1:8080`** | única porta publicada |

Todos os serviços têm healthcheck e `depends_on` com `condition: service_healthy`.

### Overlays

- `compose.base.yml`: serviços e variáveis obrigatórias (`POSTGRES_PASSWORD`, `DATABASE_URL`), sem `build:` nem `ports:`.
- `compose.dev.yml`: adiciona build local, volumes de código e Nginx em `127.0.0.1:8080`.
- `compose.prod.yml`: troca por imagens `ghcr.io/ivan-teotonio/loja-informatica-infra/{back,front}:${TAG}`, `restart: unless-stopped` e Nginx em `80:80`.

Exemplos:

```powershell
# dev com overlays
docker compose -f compose.base.yml -f compose.dev.yml up --build

# prod (tags sha-* geradas pelo pipeline)
$env:BACK_IMAGE_TAG='sha-xxxxxxxx'
$env:FRONT_IMAGE_TAG='sha-xxxxxxxx'
$env:POSTGRES_PASSWORD='senha-real-fora-do-git'
$env:DATABASE_URL='postgresql://...@db:5432/loja?schema=public'
docker compose -f compose.base.yml -f compose.prod.yml up -d
```

### Nginx

`nginx/nginx.conf`:

- `= /health` responde `ok` sem log;
- `/api/` faz proxy para `back:3001`;
- `/` faz proxy para `front:3000` (com suporte a WebSocket).

Hoje o Nginx escuta apenas HTTP na porta 80. HTTPS está previsto para acontecer no edge (Vercel/Render + Postgres gerenciado/Supabase); o plano B é configurar HTTPS no próprio Nginx.

---

## 8. CI e fluxo de trabalho

`.github/workflows/api-ci.yml` roda em pull requests e em push na `main`, com quatro jobs que viram status checks:

| Job | O que faz |
| --- | --- |
| `test` | Postgres de serviço, `prisma generate`, `migrate deploy`, `npm test` |
| `build` | `prisma generate` + `npm run build` do back |
| `docker` | `docker build` da imagem da API |
| `web` | `npm ci`, `npm run lint` e `npm run build` do front |

Os 4 testes Vitest são: `health`, `category-delete` (409), `product-flow` (CRUD) e `product-query` (busca/filtro/paginação/lista vazia). Eles dependem de `DATABASE_URL`; por isso, ao rodar fora do CI, é preciso apontar para um banco de testes — e tomar cuidado porque `resetDb()` apaga produtos e categorias.

Regras de trabalho do time:

- `main` protegida, mudança por PR, sem aprovação humana obrigatória, com auto-merge após os checks;
- deploy somente a partir da `main`;
- uma task por vez: branch própria → commit **sem push** → usuário verifica → usuário faz push/merge;
- nunca versionar `.env`, senhas, tokens ou chaves;
- nenhuma tag `v1.0` criada até agora (só com aviso explícito).

> Proteção de branch e auto-merge são configurações do GitHub, não arquivos versionados. Confira no painel do repositório se alguma regra mudou.

---

## 9. Histórico do que já foi entregue

| PR | Branch | Entrega |
| --- | --- | --- |
| #1 | `feat/api-foundation` | API Express + Prisma + `/api/health` |
| #2 | `feat/category-crud` | CRUD de categorias com guarda de exclusão |
| #3 | `feat/product-crud` | CRUD de produtos, busca e paginação |
| #4 | `feat/api-docker` | Dockerfile de produção da API |
| #5 | `ci/api-checks` | CI básico da API |
| #6 | `feat/front-base` | listagem de produtos no front |
| #7 | `feat/front-modals` | modais de CRUD |
| #8 | `feat/compose-final` | stack com 4 containers |
| #9 | `feat/compose-default` | `docker compose up` com defaults locais |
| #10 | `feat/seed-catalog` | 5 categorias e 50 produtos no seed |
| #11 | `fix/front-p1` | 3 melhorias de UX/acessibilidade nos modais e na lista |
| #12 | `feat/real-product-images` | fotos reais de produtos no seed |

---

## 10. Como subir do zero

```powershell
# 1. subir a stack (sem .env necessário)
docker compose up --build

# 2. abrir no navegador
# http://127.0.0.1:8080

# 3. popular o banco (se estiver vazio ou com placeholders)
docker compose exec back npm run prisma:seed

# 4. conferir saúde
# http://127.0.0.1:8080/health
```

Se apagar o volume (`docker compose down -v`), os dados são perdidos — rode o seed novamente para repovoar.

Comandos úteis por pasta:

```powershell
# backend
cd backend; npm ci; npx prisma generate; npm run build; npm test

# frontend
cd frontend; npm ci; npm run lint; npm run build
```

---

## 11. Onde mexer para cada mudança comum

| Objetivo | Arquivo(s) |
| --- | --- |
| Novo campo no produto | `backend/prisma/schema.prisma` + migration + `models/product.model.ts` + `services/product.service.ts` + `frontend/src/types/product.ts` + `product-form-modal.tsx` / `product-card.tsx` |
| Nova regra de validação | `backend/src/services/` |
| Novo endpoint | `routes/` → `controllers/` → `services/` → `models/` (+ `frontend/src/lib/api.ts`) |
| Novo produto no catálogo inicial | `backend/prisma/seed.ts` |
| Ajuste visual | `frontend/src/components/` e `frontend/src/app/globals.css` |
| Mudança de proxy/porta | `nginx/nginx.conf` e arquivos `compose*.yml` |
| Novo status check | `.github/workflows/api-ci.yml` |

---

## 12. O que ainda falta

Itens do PRD que **não estão prontos no repositório**:

1. **CI/CD final**: publicação das imagens no GHCR com tags `sha-*`, job de integração com Compose, auto-merge na `main` e teste pós-deploy.
2. **Deploy público com HTTPS**: Vercel (front), Render (API) e Postgres gerenciado/Supabase; HTTP redirecionando para HTTPS. Alternativa: HTTPS no Nginx.
3. **`README.md` na raiz** com equipe, endereço público, diagrama, pré-requisitos, variáveis, passos de dev/prod e comandos úteis.
4. **Monitoramento** (Prometheus/Grafana), item desejável do critério R6.
5. **Revisão de dependências**: `npm audit` do back aponta advisories em `vitest`/`tinypool`, `express`/`body-parser`/`path-to-regexp`, `@vitest/mocker` e `qs`; a atualização de versões foi postergada para não misturar com as tasks funcionais.

---

## 13. Leitura recomendada

1. `docs/prd.md` — o que o professor pede.
2. `docs/superpowers/specs/2026-11-28-loja-informatica-design.md` — desenho da solução.
3. `docs/superpowers/plans/` — plano de cada task já executada.
4. Este arquivo — estado atual e convenções.
