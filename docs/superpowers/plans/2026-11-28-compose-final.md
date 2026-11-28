# Compose final com 4 containers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to execute this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Subir a stack completa da loja com **exatamente quatro containers** — `nginx`, `front`, `back`, `db` — através de overlays Compose (`base`, `dev`, `prod`). O Nginx é o único ponto de entrada HTTP; o banco não publica porta; as migrations são aplicadas pelo próprio `back` na subida, sem serviço `migrate` extra.

**Architecture:** `compose.base.yml` define rede, volume, imagens, variáveis, dependências e healthchecks. `compose.dev.yml` adiciona `build` com alvos `dev`, monta o código-fonte e expõe o Nginx em `127.0.0.1:8080`. `compose.prod.yml` troca as imagens por tags do GHCR, adiciona `restart: unless-stopped` e expõe apenas a porta 80 do Nginx (TLS/Certbot fica para a task de deploy, plano B). O front continua chamando `/api/...` relativo: o Nginx intercepta `/api` e encaminha para `back:3001`, enquanto `/` vai para `front:3000`.

**Tech Stack:** Compose v2, `postgres:16.4-alpine`, `nginx:1.27.2-alpine`, `node:20.18.1-alpine3.20`, Prisma `6.4.1`, Next `16.4.6`.

**Spec:** `docs/superpowers/specs/2026-11-28-loja-informatica-design.md` (seções 4, 6.5 e 7)  
**Planos anteriores:** `docs/superpowers/plans/2026-11-28-front-modals.md` (Task 8)  
**Plano antigo substituído:** `docs/superpowers/plans/2026-11-28-compose-local.md` (branch `docs/compose-plan`, nunca mergeada) — criado antes do front existir, com 5 containers e placeholder em `/`. **Não será apagado nem reutilizado.**

## Global Constraints

- Usar **`type`**, nunca `interface`. Nenhum código TypeScript novo nesta task, exceto onde o build do Prisma exigir.
- Nenhuma imagem `latest`: Postgres `16.4-alpine`, Nginx `1.27.2-alpine`, Node `20.18.1-alpine3.20`. Imagens do GHCR são referenciadas por tag `sha-*`, nunca `latest`.
- **Nenhum segredo versionado.** `.env.example` contém apenas placeholders óbvios (`PLACEHOLDER_LOCAL`). O `.env` real continua ignorado pelo `.gitignore` da raiz.
- **Só o Nginx expõe porta.** `back` e `front` ficam apenas na rede interna `loja`; `db` não publica 5432 (o container `loja-postgres-test` já ocupa essa porta no host).
- Mantemos os 4 testes Vitest da API como os únicos testes do projeto. Esta task não adiciona testes.
- Foco em **funcionamento local**: validar `compose.dev.yml` de ponta a ponta. Deploy, Vercel/Render, Supabase e HTTPS ficam para as tasks seguintes.
- Uma task por vez, branch própria, commit semântico, push feito pelo usuário, parada para verificação.
- Tag `v1.0` nunca é criada sem aviso explícito do agente.

## Decisões de desenho

1. **Quatro containers, sem `migrate`.** A imagem atual do back roda `npm prune --omit=dev`, removendo o Prisma CLI. Para não criar um quinto container, `prisma` passa a ser dependência de produção e o `CMD` do back executa `prisma migrate deploy` antes de `node dist/server.js`. Custo: runtime da API um pouco maior.
2. **Overlays, não um único arquivo.** `base` não contém `build:` nem `ports:`, para que `dev` e `prod` possam sobrescrever sem precisar remover chaves do Compose. `build` existe só no dev; `image` do GHCR existe só no prod.
3. **`DATABASE_URL` usa o host `db`.** Dentro da rede do Compose o Postgres não é `localhost`. O mesmo valor do `.env.example` é usado pelo serviço `back`.
4. **Migração antes do healthcheck.** `back` espera `db` ficar `healthy`; `front` e `nginx` esperam `back` e `front` ficarem `healthy`. Assim o primeiro `/api/health` já encontra o schema aplicado.
5. **Alvos `dev` nos Dockerfiles.** `backend/Dockerfile` e `frontend/Dockerfile` ganham um estágio `dev` antes do runtime, com as dependências de desenvolvimento presentes, para os volumes de código funcionarem com `tsx watch` e `next dev`.
6. **Nginx com config montada.** Nenhuma imagem customizada: a imagem oficial `nginx:1.27.2-alpine` lê `./nginx/nginx.conf` somente leitura. Isso serve para dev e para o plano B em VM.
7. **TLS fora do escopo.** O overlay prod publica `80:80`; o redirecionamento HTTPS é feito pelo edge da Vercel/Render ou, no plano B, por Certbot na task de deploy.

## Review Focus

1. `docker compose config` com os três overlays resolve sem erro e **somente `nginx`** tem `ports:` — ver Step 5.
2. `docker compose up -d --build` sobe exatamente quatro containers, com `db`, `back` e `front` `healthy` — ver Step 6.
3. `/api/health`, `/api/categorias`, `/api/produtos` e `/` respondem pela porta 8080 do Nginx, sem publicar 3000, 3001 ou 5432 — ver Step 7 e Step 8.
4. Criar categoria e produto pelo Nginx funciona e a listagem devolve o nome da categoria — ver Step 8.
5. Nenhum `latest`, segredo ou `.env` entra no Git — ver Step 10.

---

### Task 9: Compose + Nginx (4 containers)

**Files:**
- Create: `compose.base.yml`, `compose.dev.yml`, `compose.prod.yml`, `.env.example`, `nginx/nginx.conf`
- Modify: `backend/package.json`, `backend/package-lock.json`, `backend/Dockerfile`, `frontend/Dockerfile`

**Interfaces:**
- Consumes: `backend/Dockerfile`, `backend/prisma/migrations/`, `frontend/Dockerfile`, `frontend/next.config.ts`, `.gitignore`.
- Produces: stack local em `http://127.0.0.1:8080` e configuração prod pronta para a task de CI/CD.

- [ ] **Step 1: Criar a branch de execução a partir de `main`**

```bash
git checkout -b feat/compose-final origin/main
```

A `main` local já deve estar em `a435778` (ou mais recente). O plano em si está em `docs/compose-final-plan`.

- [ ] **Step 2: Tornar o Prisma CLI disponível no runtime da API**

Em `backend/package.json`, mover `"prisma": "6.4.1"` de `devDependencies` para `dependencies`. Em seguida regenerar o lockfile:

```bash
cd backend
npm install
```

Em `backend/Dockerfile`, trocar o `CMD` final por:

```dockerfile
CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && node dist/server.js"]
```

Não adicionar `prisma generate` no runtime: o client já é gerado no estágio `build` e copiado junto com `node_modules`. `prisma migrate deploy` apenas lê `prisma/migrations/` e usa `DATABASE_URL`.

- [ ] **Step 3: Adicionar alvos `dev` aos Dockerfiles**

Em `backend/Dockerfile`, inserir **antes** do estágio `runtime`:

```dockerfile
FROM build AS dev

EXPOSE 3001

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && npm run dev"]
```

O `RUN npm prune --omit=dev` **não** pode ficar no estágio `build`, senão o alvo `dev` perde o `tsx`. Na implementação final ele foi movido para um estágio `production-deps` (`FROM build AS production-deps`), e o `runtime` copia `dist`, `node_modules`, `prisma` e `package.json` de `production-deps`. O `docker build` sem `--target` continua gerando o runtime de produção.

Em `frontend/Dockerfile`, inserir **antes** do estágio `runtime`:

```dockerfile
FROM build AS dev

ENV NODE_ENV=development

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]
```

Notas: os estágios `build` mantêm as dependências de dev (`tsx`, TypeScript etc.). O `docker build` normal (sem `--target`) continua gerando o runtime de produção, então os jobs `docker` e `web` do CI não mudam. Na implementação final, o alvo `dev` do back também roda `prisma migrate deploy` antes do `tsx watch`, porque um volume novo do Postgres começa sem schema.

- [ ] **Step 4: Escrever `compose.base.yml`**

```yaml
name: loja-informatica

services:
  db:
    image: postgres:16.4-alpine
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-loja}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?defina POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB:-loja}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \"$$POSTGRES_USER\" -d \"$$POSTGRES_DB\""]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
    networks:
      - loja

  back:
    image: ${BACK_IMAGE:-loja-back:local}
    environment:
      DATABASE_URL: ${DATABASE_URL:?defina DATABASE_URL}
      PORT: 3001
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://localhost:3001/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
    depends_on:
      db:
        condition: service_healthy
    networks:
      - loja

  front:
    image: ${FRONT_IMAGE:-loja-front:local}
    environment:
      API_PROXY_TARGET: http://back:3001
    depends_on:
      back:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/"]
      interval: 15s
      timeout: 5s
      retries: 5
      start_period: 15s
    networks:
      - loja

  nginx:
    image: nginx:1.27.2-alpine
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      back:
        condition: service_healthy
      front:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1/health"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 5s
    networks:
      - loja

networks:
  loja:
    driver: bridge

volumes:
  pgdata:
```

Notas: não há `ports:` neste arquivo. O healthcheck do `back` foi explicitado no Compose porque o alvo `dev` não herda o `HEALTHCHECK` do estágio `runtime` do Dockerfile. O `$$` no healthcheck do `db` é escapamento do Compose para usar as variáveis **dentro** do container. Os healthchecks com `wget` usam `127.0.0.1` em vez de `localhost`: no BusyBox das imagens Alpine, `localhost` resolve para `::1` primeiro e os serviços escutam em IPv4, o que gerava `Connection refused`.

- [ ] **Step 5: Escrever `compose.dev.yml` e `compose.prod.yml`**

`compose.dev.yml`:

```yaml
services:
  back:
    build:
      context: ./backend
      target: dev
    volumes:
      - ./backend/src:/app/src:ro
      - ./backend/prisma:/app/prisma:ro

  front:
    build:
      context: ./frontend
      target: dev
      args:
        API_PROXY_TARGET: http://back:3001
    volumes:
      - ./frontend/src:/app/src:ro
      - ./frontend/next.config.ts:/app/next.config.ts:ro
      - ./frontend/postcss.config.mjs:/app/postcss.config.mjs:ro
      - ./frontend/tailwind.config.ts:/app/tailwind.config.ts:ro
      - ./frontend/public:/app/public:ro

  nginx:
    ports:
      - "127.0.0.1:${NGINX_HTTP_PORT:-8080}:80"
```

`compose.prod.yml`:

```yaml
services:
  db:
    restart: unless-stopped

  back:
    image: ghcr.io/ivan-teotonio/loja-informatica-infra/back:${BACK_IMAGE_TAG:?defina BACK_IMAGE_TAG}
    restart: unless-stopped

  front:
    image: ghcr.io/ivan-teotonio/loja-informatica-infra/front:${FRONT_IMAGE_TAG:?defina FRONT_IMAGE_TAG}
    restart: unless-stopped
    environment:
      API_PROXY_TARGET: http://back:3001

  nginx:
    restart: unless-stopped
    ports:
      - "80:80"
```

Notas: nenhum `build:` no prod — as imagens vêm do GHCR. O `API_PROXY_TARGET` da imagem do front é gravado no build; por isso a task de CI/CD deverá builds com `--build-arg API_PROXY_TARGET=http://back:3001`. A variável no overlay prod é documentacional e não substitui o valor compilado. O Nginx intercepta `/api` antes do Next, então o rewrite interno não é decisivo para o funcionamento via Compose.

- [ ] **Step 6: Escrever `.env.example` e `nginx/nginx.conf`**

`.env.example` (raiz):

```dotenv
POSTGRES_USER=loja
POSTGRES_DB=loja
POSTGRES_PASSWORD=PLACEHOLDER_LOCAL
DATABASE_URL=postgresql://loja:PLACEHOLDER_LOCAL@db:5432/loja?schema=public

NGINX_HTTP_PORT=8080

BACK_IMAGE_TAG=sha-local
FRONT_IMAGE_TAG=sha-local
```

`nginx/nginx.conf`:

```nginx
server {
    listen 80;
    server_name _;
    client_max_body_size 2m;

    location = /health {
        access_log off;
        default_type text/plain;
        return 200 "ok\n";
    }

    location /api/ {
        proxy_pass http://back:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }

    location / {
        proxy_pass http://front:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

`proxy_pass` sem URI trailing preserva `/api/...` intacto. O `.env.example` usa apenas placeholders; o `.env` real continua fora do Git.

- [ ] **Step 7: Validar a configuração dos overlays**

```powershell
docker compose --env-file .env.example -f compose.base.yml -f compose.dev.yml config
docker compose --env-file .env.example -f compose.base.yml -f compose.prod.yml config
git diff --check
```

Expected: os dois comandos imprimem o Compose resolvido sem erro. Conferir manualmente que:
- no overlay **dev**, `build.target` é `dev` para `back` e `front`;
- no overlay **prod**, não existe chave `build:` e `restart` é `unless-stopped`;
- em **ambos**, somente `nginx` possui `ports:`.

- [ ] **Step 8: Subir a stack dev e conferir os quatro containers**

```powershell
docker compose --env-file .env.example -f compose.base.yml -f compose.dev.yml up -d --build
docker compose --env-file .env.example -f compose.base.yml -f compose.dev.yml ps
```

Expected: exatamente `loja-informatica-db-1`, `loja-informatica-back-1`, `loja-informatica-front-1` e `loja-informatica-nginx-1`. `db`, `back`, `front` e `nginx` devem ficar `healthy`.

Se algo falhar:

```powershell
docker compose --env-file .env.example -f compose.base.yml -f compose.dev.yml logs --tail=100
```

- [ ] **Step 9: Validar proxy, health e CRUD pelo Nginx**

```powershell
$base = 'http://127.0.0.1:8080'

curl.exe "$base/health"
curl.exe "$base/api/health"
curl.exe "$base/api/categorias"
curl.exe "$base/api/produtos?page=1&limit=10"

$page = Invoke-WebRequest -Uri "$base/" -UseBasicParsing -TimeoutSec 30
"home-status=$($page.StatusCode) has-title=$($page.Content -match 'Produtos')"

$name = "Compose$([guid]::NewGuid().ToString('N').Substring(0,8))"
$categoryBody = @{ name = $name } | ConvertTo-Json -Compress
$category = Invoke-WebRequest -Uri "$base/api/categorias" -Method Post -ContentType 'application/json' -Body $categoryBody -UseBasicParsing
$categoryId = ($category.Content | ConvertFrom-Json).id

$body = @{
  name = "Produto Compose"
  description = "Validacao do proxy"
  price = 10.5
  quantity = 2
  imageUrl = $null
  categoryId = $categoryId
} | ConvertTo-Json -Compress
$product = Invoke-WebRequest -Uri "$base/api/produtos" -Method Post -ContentType 'application/json' -Body $body -UseBasicParsing

$list = Invoke-WebRequest -Uri "$base/api/produtos?q=Produto%20Compose&page=1&limit=10" -UseBasicParsing
"list-total=$((($list.Content | ConvertFrom-Json).total))"
```

Expected:
- `/health` → `ok`
- `/api/health` → `{"status":"ok"}`
- `/api/categorias` e `/api/produtos` → `200`
- home → `200` com `Produtos` no HTML
- criar categoria → `201`; criar produto → `201`; listagem filtrada → total `>= 1`

Conferir também que as portas 3000, 3001 e 5432 **não** estão escutando no host por causa do Compose:

```powershell
foreach ($port in 3000,3001,5432) {
  if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) { "port=$port listen" } else { "port=$port free-from-compose" }
}
```

A porta 5432 pode aparecer ocupada pelo container pré-existente `loja-postgres-test`; o Compose não a publica.

- [ ] **Step 10: Derrubar a stack e conferir segredos**

```powershell
docker compose --env-file .env.example -f compose.base.yml -f compose.dev.yml down -v --remove-orphans
git status --short
Select-String -Path compose.base.yml,compose.dev.yml,compose.prod.yml,.env.example,nginx/nginx.conf -Pattern "latest|token|secret|api[_-]?key" -ErrorAction SilentlyContinue
git diff --check
```

Expected: quatro containers removidos, volume `pgdata` removido (`-v`), `git status` mostrando apenas os arquivos desta task, `Select-String` sem correspondência e `git diff --check` limpo. Conferir que nenhum `.env` foi criado na raiz.

- [ ] **Step 11: Commit**

```bash
git add compose.base.yml compose.dev.yml compose.prod.yml .env.example nginx/nginx.conf backend/package.json backend/package-lock.json backend/Dockerfile frontend/Dockerfile
git commit -m "build: add compose stack with four containers"
```

---

## Depois desta task

O próximo plano cobre o **CI/CD completo**: publicação das imagens no GHCR por SHA, job de integração com Compose, auto-merge na `main` e teste pós-deploy. Deploy em Vercel/Render, Supabase e HTTPS continuam guardados para a task final. Nenhuma tag `v1.0` é criada sem aviso explícito.

**Pendência observada, fora do escopo desta task:** `npm audit` no back reporta 7 advisories (2 críticos em `vitest`/`tinypool`, 3 altos em `express`/`body-parser`/`path-to-regexp` e 2 moderados em `@vitest/mocker`/`qs`). Alguns são de desenvolvimento, mas `express` e `body-parser` são runtime. Não houve mudança de versões nesta task para não alterar o comportamento da API sem aprovação; sugere-se uma task de atualização de dependências antes do deploy.
