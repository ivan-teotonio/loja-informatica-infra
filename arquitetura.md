# Arquitetura e funcionamento em produção (Render)

Este documento explica como o projeto **Loja de Informática** funciona em produção no **Render**, quais serviços Docker existem, por que o Nginx não é necessário no Render e como o CI/CD atualiza o GitHub/GHCR e a aplicação.

## 1. Visão geral (produção)

Em produção, a aplicação roda no **Render (PaaS)** com **5 componentes**:

1. **Frontend (Web Service Docker)** — Next.js (standalone)
2. **Backend (Web Service Docker)** — Node.js + Express + Prisma
3. **Banco de dados** — **PostgreSQL gerenciado do Render** (não é container do projeto)
4. **Prometheus (Web Service Docker)** — coleta métricas do backend (`/api/metrics`)
5. **Grafana (Web Service Docker)** — dashboard de monitoramento (consulta o Prometheus)

URLs de produção:

- Frontend: https://front-latest-sfaq.onrender.com
- Backend: https://back-latest-gqen.onrender.com
- Health da API: https://back-latest-gqen.onrender.com/api/health
- Métricas da API: https://back-latest-gqen.onrender.com/api/metrics
- Prometheus: https://loja-informatica-infra.onrender.com
- Grafana: https://loja-informatica-infra-1.onrender.com

O usuário acessa o frontend pelo navegador (HTTPS). O frontend faz chamadas para `/api/...` e o Next.js encaminha (rewrite) essas chamadas para a URL pública do backend. O Prometheus faz scrape das métricas do backend, e o Grafana usa o Prometheus como fonte de dados.

> **Nota (plano free do Render):** no plano gratuito não foi usado Private Service (pago). Por isso Prometheus e Grafana foram publicados como Web Services públicos. O Grafana fica protegido por login/senha. O Prometheus não possui autenticação nativa, então sua URL pública fica acessível (limitação aceita para o projeto/apresentação).

## 2. Arquitetura em produção (Render)

```mermaid
flowchart LR
  U[Usuário / Navegador] -->|HTTPS| RF[Render Web Service\nfront\nNext.js]
  RF -->|Rewrite /api/*\n(API_PROXY_TARGET no build)| RB[Render Web Service\nback\nExpress + Prisma]
  RB -->|DATABASE_URL| DB[(Render PostgreSQL\nGerenciado)]
  P[Render Web Service\nPrometheus] -->|HTTPS scrape /api/metrics| RB
  G[Render Web Service\nGrafana] -->|PROMETHEUS_URL| P
  A[Aluno/Professor] -->|HTTPS + login| G
```

### Como a comunicação acontece

- O navegador fala com o **frontend** por HTTPS (domínio do Render).
- O frontend (Next.js) tem uma regra de rewrite em `frontend/next.config.ts`:
  - entrada: `/api/:path*`
  - destino: `${API_PROXY_TARGET}/api/:path*`
- Em produção, `API_PROXY_TARGET` é definido no **build da imagem do front** para apontar para a URL pública do backend no Render.
- O backend expõe as rotas em `/api/...` (ex.: `/api/health`, `/api/produtos`, `/api/categorias`, `/api/metrics`).
- O backend conecta no PostgreSQL gerenciado usando `DATABASE_URL` configurada no serviço do Render.
- O Prometheus (config `prometheus/prometheus.render.yml`) faz scrape de `https://back-latest-gqen.onrender.com/api/metrics`.
- O Grafana usa `PROMETHEUS_URL` (variável de ambiente) para consultar o Prometheus. O datasource é provisionado por `grafana/provisioning/datasources/prometheus.yml`.

### HTTPS

- O HTTPS é fornecido pelo próprio **Render** para os Web Services públicos.
- O certificado TLS e o redirecionamento HTTP→HTTPS são gerenciados pela plataforma (não há configuração manual de Let's Encrypt no repositório para o Render).

## 3. Quais serviços Docker existem no projeto

O projeto tem **Dockerfiles** para os serviços da aplicação/monitoramento e **Compose** para ambiente local.

### Imagens/serviços da aplicação e monitoramento (Docker)

| Serviço | Dockerfile / imagem | Base da imagem | Função |
| --- | --- | --- | --- |
| `back` | `backend/Dockerfile` | `node:20.18.1-alpine3.20` | API Express + Prisma; aplica migrations no start; expõe `/api` |
| `front` | `frontend/Dockerfile` | `node:20.18.1-alpine3.20` | App Next.js (standalone); serve a interface web |
| `prometheus` | `prometheus/Dockerfile` | `prom/prometheus:v2.54.1` | Coleta métricas do backend (scrape `/api/metrics`) |
| `grafana` | `grafana/Dockerfile` | `grafana/grafana:11.2.2` | Dashboard/visualização de métricas |

### Serviços do ambiente local (Docker Compose)

No `compose.yaml` (ambiente local), sobem também serviços de apoio:

| Serviço | Imagem | Função no local |
| --- | --- | --- |
| `nginx` | `nginx:1.27.2-alpine` | Proxy reverso único (entrada em `127.0.0.1:8080`), roteia `/`, `/api` e `/grafana` |
| `db` | `postgres:16.4-alpine` | Banco PostgreSQL local com volume |
| `prometheus` | `prom/prometheus:v2.54.1` | Coleta métricas do backend (`back:3001` na rede Docker) |
| `grafana` | `grafana/grafana:11.2.2` | Dashboard local, acessível via Nginx em `/grafana/` |

> Em **produção no Render** usamos as imagens de **back, front, prometheus e grafana** como Web Services separados + o **Postgres gerenciado** do Render. O `nginx` e o `db` do Compose ficam apenas no ambiente local/infra de apoio.

## 4. Por que não preciso de Nginx no Render

No ambiente local (Compose), o **Nginx** é útil porque:

- concentra tudo em uma única entrada (`http://127.0.0.1:8080`);
- roteia `/` para o front e `/api/` para o back na rede interna do Docker;
- também publica o Grafana em `/grafana/`.

No **Render**, o Nginx não é necessário porque a plataforma já faz o papel de borda (edge/reverse proxy gerenciado):

- **1 Web Service = 1 imagem/container publicado** com uma URL própria.
- O Render recebe o tráfego público em HTTPS e encaminha para a porta do serviço.
- Front, back, Prometheus e Grafana são serviços separados, cada um com sua URL.
- O frontend chama o backend usando o rewrite do Next.js com `API_PROXY_TARGET` (URL pública do back), então não precisamos de um Nginx interno para juntar os dois.
- O Grafana consulta o Prometheus pela URL configurada em `PROMETHEUS_URL`.

Resumo da diferença:

| Item | Local (Compose) | Produção (Render) |
| --- | --- | --- |
| Entrada pública | Nginx (`127.0.0.1:8080`) | Render (HTTPS) em cada Web Service |
| Roteamento `/` e `/api` | Nginx faz proxy | Front chama `/api` -> rewrite Next para URL do back |
| Banco | Container `postgres` | PostgreSQL gerenciado no Render |
| Monitoramento | Prometheus + Grafana no Compose | Prometheus + Grafana como Web Services no Render |
| Acesso ao Prometheus | Rede interna Docker | URL pública (limitação do plano free) |
| Acesso ao Grafana | `http://127.0.0.1:8080/grafana/` | `https://loja-informatica-infra-1.onrender.com` (login/senha) |

## 5. Como o backend e o frontend funcionam nos containers

### Backend (`backend/Dockerfile`)

- Build instala dependências, gera Prisma Client e compila TypeScript.
- No runtime (produção):
  - executa como usuário não-root (`appuser`);
  - sobe com `prisma migrate deploy && node dist/server.js`;
  - expõe healthcheck em `/api/health`.
- Isso garante que, ao subir uma nova versão no Render, as migrations pendentes sejam aplicadas automaticamente.

### Frontend (`frontend/Dockerfile`)

- Build gera o Next.js em modo `standalone`.
- Recebe `API_PROXY_TARGET` como **ARG de build** e grava no ambiente do build.
- No runtime:
  - executa como usuário não-root (`node`);
  - roda `node server.js` (saída standalone do Next).
- Como o rewrite é resolvido com base no build/configuração, mudar a URL do backend exige **novo build da imagem do front**.

### Prometheus (`prometheus/Dockerfile`)

- Usa `prom/prometheus:v2.54.1`.
- Copia `prometheus/prometheus.render.yml` para `/etc/prometheus/prometheus.yml`.
- A config de produção faz scrape do backend público no Render (`https://back-latest-gqen.onrender.com/api/metrics`).

### Grafana (`grafana/Dockerfile`)

- Usa `grafana/grafana:11.2.2`.
- Copia provisioning e dashboards para dentro da imagem (`grafana/provisioning`, `grafana/dashboards`).
- O datasource Prometheus é parametrizado por `PROMETHEUS_URL` (env var), permitindo usar URL local no Compose e URL do Render em produção.

## 6. CI/CD: como atualiza GitHub, GHCR e Render

Existem dois workflows principais:

### 6.1 `api-ci.yml` (validação / CI)

Arquivo: `.github/workflows/api-ci.yml`

Dispara em:
- `pull_request`
- `push` na `main`

Jobs:
- `test`: sobe Postgres no runner, aplica migrations e roda testes do backend
- `build`: compila o backend (TypeScript)
- `docker`: build da imagem Docker do backend
- `web`: lint + build do frontend

Função: garantir qualidade antes/depois do merge.

### 6.2 `publish-ghcr.yml` (build/publish + deploy no Render)

Arquivo: `.github/workflows/publish-ghcr.yml`

Dispara em:
- `push` na `main`
- `workflow_dispatch` (manual)

O que faz:

1. **Login no GHCR** (`ghcr.io`) usando `GITHUB_TOKEN`.
2. **Build e push da imagem do backend** para:
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/back:sha-...`
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/back:latest`
3. **Build e push da imagem do frontend** para:
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/front:sha-...`
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/front:latest`
   - no build do front passa `API_PROXY_TARGET=${{ vars.API_PROXY_TARGET }}`
4. **Dispara deploy no Render (somente em push na `main`)**:
   - chama o Deploy Hook do back (`RENDER_BACK_DEPLOY_HOOK_URL`)
   - chama o Deploy Hook do front (`RENDER_FRONT_DEPLOY_HOOK_URL`)
   - envia `imgURL=<imagem latest no GHCR>` (URL-encoded)

> Observação: o workflow publica/deploya automaticamente **back e front**. Prometheus e Grafana no Render são buildados pelo próprio Render a partir do repo (Root Directory/Dockerfile), sem job dedicado nesse workflow.

### Fluxo ponta a ponta (resumo)

```mermaid
flowchart TD
  A[Dev faz commit/merge na main] --> B[GitHub Actions: api-ci.yml]
  A --> C[GitHub Actions: publish-ghcr.yml]
  C --> D[Build images Docker\nback e front]
  D --> E[Push no GHCR\nsha-* e latest]
  E --> F{Evento é push na main?}
  F -- Sim --> G[Chama Deploy Hook do Render\nback e front]
  F -- Não (workflow_dispatch) --> H[Não dispara deploy automático]
  G --> I[Render faz pull da imagem latest]
  I --> J[Render redeploya os Web Services]
  J --> K[Back aplica migrations no start]
  K --> L[Aplicação atualizada em produção]
  M[Prometheus no Render] -->|scrape /api/metrics| L
  N[Grafana no Render] -->|consulta Prometheus| M
```

## 7. Variáveis/secrets envolvidos no deploy (sem valores)

No GitHub Actions (Settings > Secrets and variables > Actions):

- Secret `RENDER_BACK_DEPLOY_HOOK_URL`: hook de deploy do serviço back no Render
- Secret `RENDER_FRONT_DEPLOY_HOOK_URL`: hook de deploy do serviço front no Render
- Variable `API_PROXY_TARGET`: URL pública do backend usada no build do front

No Render (configuração dos serviços/plataforma):

- **Back**: `DATABASE_URL` (Postgres gerenciado), `PORT`/configurações do serviço conforme necessário
- **Front**: variáveis necessárias ao runtime do serviço (o `API_PROXY_TARGET` do frontend em produção é embutido no build da imagem)
- **Grafana**: `GF_SECURITY_ADMIN_USER`, `GF_SECURITY_ADMIN_PASSWORD` (senha forte), `GF_USERS_ALLOW_SIGN_UP=false`, `GF_AUTH_ANONYMOUS_ENABLED=false`, `GF_SERVER_HTTP_PORT=10000`, `GF_SERVER_ROOT_URL=https://loja-informatica-infra-1.onrender.com`, `PROMETHEUS_URL=https://loja-informatica-infra.onrender.com`
- **Prometheus**: sem variáveis obrigatórias (config vem do arquivo no repo)

## 8. O que falar na apresentação (roteiro curto)

1. **Arquitetura de produção no Render**: front, back, Prometheus e Grafana são Web Services Docker separados; banco é PostgreSQL gerenciado.
2. **Por que sem Nginx no Render**: o Render já expõe cada serviço com HTTPS; o front usa rewrite `/api` para o back; o Grafana acessa o Prometheus por URL configurada.
3. **Docker**: temos Dockerfiles de `front`, `back`, `prometheus` e `grafana`; Compose local inclui também `nginx` e `db` para ambiente completo.
4. **CI/CD**: `api-ci` valida; `publish-ghcr` builda e publica imagens do front/back no GHCR.
5. **Deploy automático**: em push na `main`, o workflow chama os Deploy Hooks do Render; o Render puxa a imagem `latest` e redeploya back/front.
6. **Migrations**: o backend executa `prisma migrate deploy` no start, atualizando o schema com segurança a cada deploy.
7. **Monitoramento**: Prometheus coleta `/api/metrics` do back; Grafana exibe dashboards. No plano free, Prometheus ficou público (limitação) e Grafana protegido por senha.

## 9. Limitações atuais (bom mencionar)

- Não há teste pós-deploy automático na URL pública.
- Não há etapa de integração da stack completa no CI (Compose no runner).
- O Prometheus está público no Render por limitação do plano free (sem autenticação nativa).
- O workflow automático de publish/deploy cobre back/front; Prometheus/Grafana dependem do deploy/build configurado no Render.
- A aplicação não possui autenticação/autorização (escopo de infraestrutura/CRUD).
