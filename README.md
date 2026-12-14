# Loja de Informática

Aplicação web para administrar um catálogo de produtos de informática, resolvendo a necessidade de cadastrar, consultar, atualizar e remover produtos e categorias em um único lugar. O CRUD oferece busca, filtro, paginação, validação de dados e persistência em PostgreSQL.

O projeto foi desenvolvido em grupo no curso de **TSI**, na disciplina de **Administração Avançada de Sistemas Operacionais**, como caso prático de containerização, integração entre serviços, testes e automação. O foco é a infraestrutura da aplicação, não a construção de um comércio eletrônico: carrinho, pedidos, pagamentos, autenticação e upload de imagens estão fora do escopo.

**Repositório:** [ivan-teotonio/loja-informatica-infra](https://github.com/ivan-teotonio/loja-informatica-infra.git)

## 2. Equipe

- [Ivan Teotônio](https://github.com/ivan-teotonio/)
- [Gabriel Henrique](https://github.com/crocodileBigger)
- [Maviael Melo](https://github.com/MaviMelo)

## 3. Endereço da aplicação e do monitoramento

A aplicação está em **produção no Render** (PaaS), publicada como Web Services Docker (front, back, Prometheus e Grafana) com banco PostgreSQL gerenciado no Render.

| Recurso | Endereço | Situação |
| --- | --- | --- |
| Aplicação em produção (frontend) | https://front-latest-sfaq.onrender.com | Disponível (HTTPS, Render) |
| API em produção (backend) | https://back-latest-gqen.onrender.com | Disponível (HTTPS, Render) |
| Healthcheck da API (produção) | https://back-latest-gqen.onrender.com/api/health | Disponível |
| Métricas da API (Prometheus format) | https://back-latest-gqen.onrender.com/api/metrics | Disponível |
| Prometheus (produção) | https://loja-informatica-infra.onrender.com | Disponível (Web Service público; sem autenticação nativa) |
| Grafana (produção) | https://loja-informatica-infra-1.onrender.com | Disponível (login/senha) |

> O Render fornece HTTPS para os serviços públicos. Os serviços no plano gratuito podem levar alguns instantes para "acordar" no primeiro acesso. No plano free, o Prometheus foi publicado como Web Service público (Private Service é pago), portanto sua URL fica acessível sem autenticação nativa.

## 4. Arquitetura

```mermaid
flowchart LR
  U[Usuário / Navegador] -->|HTTP :8080| N[Nginx]
  N -->|/| F[Frontend\nNext.js]
  N -->|/api| B[Backend\nExpress + Prisma]
  B --> D[(PostgreSQL)]
  P[Prometheus] -->|scrape /api/metrics| B
  G[Grafana] -->|consulta| P
  N -->|/grafana| G
```

Em **desenvolvimento/local (Compose)**, o navegador acessa apenas o Nginx. O Nginx encaminha `/` ao frontend, `/api/` ao backend e `/grafana/` ao Grafana. O backend é o único serviço que acessa o PostgreSQL. O Prometheus coleta métricas do backend (`/api/metrics`) na rede interna.

Em **produção no Render**, não há Nginx: front, back, Prometheus e Grafana são Web Services separados, cada um com sua URL HTTPS própria. O frontend consome a API por meio do rewrite `/api` configurado no build (`API_PROXY_TARGET` apontando para a URL pública do back). O Prometheus faz scrape do endpoint público `/api/metrics` do back, e o Grafana consulta o Prometheus via `PROMETHEUS_URL`. O banco é um PostgreSQL gerenciado no Render (não container).

| Serviço | Imagem base | Função | Porta interna | Exposição |
| --- | --- | --- | --- | --- |
| `nginx` | `nginx:1.27.5-alpine` | Proxy reverso; única entrada pública local; roteia `/`, `/api` e `/grafana` | 80 | `127.0.0.1:8080` (dev) / `80` (prod Compose) |
| `front` | `node:20.18.1-alpine` | Interface web Next.js para o CRUD de produtos | 3000 | Interna no Compose; pública no Render |
| `back` | `node:20.18.1-alpine` | API REST, validação, regras de negócio e acesso ao banco | 3001 | Interna no Compose; pública no Render |
| `db` | `postgres:16.4-alpine` | Persistência dos dados com volume nomeado | 5432 | Não publicada |
| `prometheus` | `prom/prometheus:v2.54.1` | Coleta métricas do backend | 9090 | Interna (rede Docker) / pública no Render |
| `grafana` | `grafana/grafana:11.2.2` | Dashboard de monitoramento | 3000 (local) / 10000 (Render) | Via Nginx local; pública no Render |

## 5. Tecnologias e versões

| Componente | Tecnologia | Versão |
| --- | --- | --- |
| Linguagem | TypeScript | 5.8.2 |
| Runtime | Node.js | 20.18.1 (imagem `node:20.18.1-alpine`) |
| Backend | Express | 4.21.2 |
| ORM | Prisma Client / Prisma CLI | 6.5.0 |
| Frontend | Next.js / React / React DOM | 16.4.6 / 19.0.0 / 19.0.0 |
| Estilos | Tailwind CSS | 3.4.17 |
| Banco de dados | PostgreSQL | 16.4 (`postgres:16.4-alpine`) |
| Proxy reverso | Nginx | 1.27.5-alpine |
| Monitoramento | Prometheus / Grafana | v2.54.1 / 11.2.2 |
| Testes | Vitest / Supertest | 3.0.8 / 7.0.0 |
| Containers | Docker Engine / Docker Compose | 29.3.1 / v5.1.1 (ambiente validado) |
| CI/CD | GitHub Actions | runners `ubuntu-24.04` |

## 6. Pré-requisitos

- WSL2, para quem estiver no Windows
- Git
- Docker Engine com o plugin Docker Compose (`docker compose`)
- Node.js 20.18.1 e npm 10.8.2, apenas para executar backend/frontend fora dos containers

## 7. Como executar em desenvolvimento

1. Clone o repositório e entre na pasta:

```bash
git clone https://github.com/ivan-teotonio/loja-informatica-infra.git
cd loja-informatica-infra
```

2. Suba o ambiente de desenvolvimento:

```bash
docker compose up --build
```

Na primeira execução, o Docker baixa as imagens base, instala dependências, gera o Prisma Client, aplica migrations e inicia os serviços. O frontend aguarda o backend saudável e o backend aguarda o PostgreSQL saudável.

3. Confira o resultado esperado:

- `docker compose ps` deve mostrar `db`, `back`, `front`, `nginx`, `prometheus` e `grafana` em execução; os serviços com healthcheck devem ficar `healthy`.
- `http://127.0.0.1:8080/` abre a interface do CRUD.
- `http://127.0.0.1:8080/api/health` responde `{"status":"ok"}`.
- `http://127.0.0.1:8080/api/produtos` responde JSON com a lista paginada (pode estar vazia em banco novo).
- `http://127.0.0.1:3000/` abre o Grafana local (login padrão local: `admin` / `admin123`, conforme `compose.yaml`).
- `http://127.0.0.1:9090/` abre o Prometheus local.

4. (Opcional) Carregue dados de exemplo no banco em execução:

```bash
docker compose exec back npx prisma db seed
```

O seed é idempotente: usa `upsert` para categorias e só cria produtos quando a tabela está vazia.

5. Para parar o ambiente:

```bash
docker compose down
```

Para remover também o volume do PostgreSQL:

```bash
# Operação destrutiva: apaga o volume pgdata e todos os registros locais.
docker compose down -v
```

### Modo de desenvolvimento com `.env`

O comando acima usa `compose.yaml`, que já traz valores locais seguros para facilitar a subida inicial. Quando for necessário trocar portas ou credenciais locais, use os overlays com `.env`:

```bash
cp .env.example .env
docker compose --env-file .env -f compose.base.yml -f compose.dev.yml up --build
```

Nesse modo, as variáveis são obrigatórias e os serviços de aplicação são montados a partir do código-fonte local. O Nginx permanece como ponto único de entrada em `http://127.0.0.1:${NGINX_HTTP_PORT}`.

## 8. Variáveis de ambiente

Os exemplos estão em `.env.example` (raiz), `backend/.env.example` e `frontend/.env.example`. Para criar a configuração usada pelos overlays:

```bash
cp .env.example .env
```

| Variável | Uso | Valor local de exemplo |
| --- | --- | --- |
| `POSTGRES_USER` | Usuário do PostgreSQL | `loja` |
| `POSTGRES_DB` | Nome do banco | `loja` |
| `POSTGRES_PASSWORD` | Senha do banco | `PLACEHOLDER_LOCAL`; obrigatória nos overlays |
| `DATABASE_URL` | Conexão do Prisma com o serviço `db` | URL local apontando para `db:5432` |
| `NGINX_HTTP_PORT` | Porta HTTP publicada no desenvolvimento | `8080` |
| `BACK_IMAGE_TAG` | Tag da imagem do backend em produção (Compose) | `sha-local` é apenas placeholder |
| `FRONT_IMAGE_TAG` | Tag da imagem do frontend em produção (Compose) | `sha-local` é apenas placeholder |

`BACK_IMAGE` e `FRONT_IMAGE` também podem substituir os nomes das imagens usados no Compose. No overlay de produção (`compose.prod.yml`), os nomes completos do GHCR estão definidos no arquivo.

### Backend

Arquivo de referência: `backend/.env.example`.

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL usada pelo Prisma |
| `DATABASE_URL_TEST` | Conexão preferencial da suíte de testes |
| `PORT` | Porta HTTP da API; padrão `3001` |

### Frontend

Arquivo de referência: `frontend/.env.example`.

| Variável | Uso |
| --- | --- |
| `API_PROXY_TARGET` | Destino do rewrite `/api` no Next.js; padrão `http://localhost:3001` |

No Compose, o destino configurado é `http://back:3001`. Quando o frontend é acessado diretamente (ou publicado como imagem standalone), esse valor é embutido no **build** do Next.js: alterar somente variável de runtime não corrige um build feito com destino errado. Na stack local com Nginx, as chamadas `/api/` são encaminhadas pelo Nginx antes de chegar ao Next.

Nunca versione `.env`, senhas reais, tokens ou chaves. O `.gitignore` já exclui os arquivos de ambiente, exceto os exemplos.

## 9. Como executar em produção

### Produção atual (Render)

A aplicação está em produção no **Render**:

- **Frontend (Web Service Docker/GHCR):** https://front-latest-sfaq.onrender.com
- **Backend (Web Service Docker/GHCR):** https://back-latest-gqen.onrender.com
- **Prometheus (Web Service Docker, build pelo Render):** https://loja-informatica-infra.onrender.com
- **Grafana (Web Service Docker, build pelo Render):** https://loja-informatica-infra-1.onrender.com
- **Banco:** PostgreSQL gerenciado no Render (serviço de banco do Render, não container no Compose).

Características dessa implantação:

- HTTPS fornecido pelo Render (certificado gerenciado pela plataforma).
- O backend aplica migrations no start (`prisma migrate deploy` no comando de inicialização da imagem).
- O frontend é uma imagem Next.js standalone; o `API_PROXY_TARGET` é definido no build da imagem (via variável do GitHub Actions) para apontar para a URL pública do backend.
- O Nginx do repositório **não** é usado no Render (cada Web Service expõe sua própria porta HTTP; o Render faz o TLS/roteamento externo).
- Prometheus e Grafana estão publicados como Web Services no Render. No plano free, o Prometheus ficou público (sem autenticação nativa) e o Grafana ficou protegido por login/senha.
- O Grafana consulta o Prometheus pela variável `PROMETHEUS_URL`.

### Produção local com Compose (overlay)

O overlay `compose.prod.yml` também permite executar a stack em modo produção localmente/VPS, usando imagens do GHCR:

| Aspecto | Desenvolvimento | Produção (Compose) |
| --- | --- | --- |
| Imagens | Construídas localmente com o target `dev` | Baixadas do GHCR com tags explícitas |
| Código-fonte | Montado no container | Incorporado à imagem; sem bind mount |
| Reinicialização | Não forçada pelo Compose | `restart: unless-stopped` |
| Entrada HTTP | `127.0.0.1:8080`, configurável | Porta `80` do host (Nginx) |
| Configuração | `.env`/defaults locais | `.env` obrigatório, sem segredos no Git |

Pré-requisitos desse modo:

1. As imagens `back` e `front` precisam existir no GHCR com as tags informadas.
2. `POSTGRES_PASSWORD` e `DATABASE_URL` devem ter valores reais coerentes e fora do Git.
3. Se as imagens forem privadas, o host precisa estar autenticado no GHCR.

Com `.env` preparado:

```bash
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml pull
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml up -d --wait
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml ps
curl --fail http://127.0.0.1/api/health
```

> O overlay `compose.prod.yml` não configura HTTPS, domínio, certificado Let's Encrypt, redirecionamento HTTP→HTTPS nem firewall. Ele é uma base de execução. A publicação pública com HTTPS desta entrega foi feita no Render.

## 10. Pipeline de CI/CD

Há dois workflows no GitHub Actions:

### `.github/workflows/api-ci.yml` (validação)

Executado em:

- todo `pull_request`;
- todo `push` na branch `main`.

| Job | O que faz |
| --- | --- |
| `test` | Sobe PostgreSQL 16.4, instala dependências do backend, gera Prisma Client, aplica migrations e executa os testes |
| `build` | Instala dependências e compila o TypeScript do backend |
| `docker` | Constrói a imagem Docker do backend |
| `web` | Instala dependências do frontend, executa ESLint e gera o build Next.js |

### `.github/workflows/publish-ghcr.yml` (publicação e deploy)

Executado em:

- `push` na branch `main`;
- `workflow_dispatch` (manual).

| Job | O que faz |
| --- | --- |
| `publish-back` | Faz login no GHCR, builda e publica a imagem do backend (`sha-*` e `latest`) |
| `publish-front` | Faz login no GHCR, builda e publica a imagem do frontend (`sha-*` e `latest`), usando `vars.API_PROXY_TARGET` no build |

Comportamento de deploy:

- Em **push na `main`**, após publicar a imagem com sucesso, o workflow dispara o Deploy Hook do Render (back/front). O Render faz pull da imagem `latest` e redeploya o serviço.
- Em **`workflow_dispatch`**, as imagens são publicadas, mas o deploy automático **não** é disparado (condição do workflow).
- O deploy depende de secrets configurados no GitHub: `RENDER_BACK_DEPLOY_HOOK_URL` e `RENDER_FRONT_DEPLOY_HOOK_URL` (valores não versionados).
- O `GITHUB_TOKEN` é usado para autenticar no GHCR (`packages: write`).
- Prometheus e Grafana não são publicados no GHCR por esse workflow; no Render, esses serviços são buildados pelo próprio Render a partir dos diretórios `prometheus/` e `grafana/`.

Limitações conhecidas do pipeline atual (em relação ao PRD):

- Não há job de teste de integração subindo a stack completa com Compose no runner e validando `/api/health` + gravação/leitura via API.
- Não há teste pós-deploy automático na URL pública após o deploy.
- O deploy automático por hook cobre back/front; Prometheus/Grafana dependem do auto-deploy/manual deploy do Render.

## 11. Testes

### Cobertura funcional existente

Há quatro casos de teste de integração do backend, usando Supertest e PostgreSQL real:

| Arquivo | O que verifica |
| --- | --- |
| `backend/tests/health.test.ts` | Resposta `200` de `/api/health` |
| `backend/tests/product-flow.test.ts` | Fluxo de criar, ler, atualizar, validar e excluir produto |
| `backend/tests/product-query.test.ts` | Busca, filtro, paginação e listas vazias |
| `backend/tests/category-delete.test.ts` | Bloqueio da exclusão de categoria com produtos |

Não há percentual de cobertura configurado nem testes automatizados de frontend.

### Executar os testes localmente

> **Perigo de perda de dados:** os testes apagam todos os produtos e categorias do banco configurado. Use exclusivamente um PostgreSQL descartável e nunca aponte `DATABASE_URL_TEST` para desenvolvimento compartilhado ou produção.

O exemplo abaixo cria um banco temporário na porta local `55432`:

```bash
docker run -d --rm --name loja-informatica-test-db \
  -e POSTGRES_USER=loja \
  -e POSTGRES_PASSWORD=test_only \
  -e POSTGRES_DB=loja_test \
  -p 127.0.0.1:55432:5432 \
  postgres:16.4-alpine

until docker exec loja-informatica-test-db pg_isready -U loja -d loja_test; do
  sleep 1
done
```

Com Node.js 20.18.1 disponível, execute:

```bash
cd backend
npm ci
export DATABASE_URL='postgresql://loja:test_only@127.0.0.1:55432/loja_test?schema=public'
export DATABASE_URL_TEST="$DATABASE_URL"
npm run prisma:generate
npx prisma migrate deploy
npm test
```

Ao terminar, remova o banco descartável:

```bash
docker stop loja-informatica-test-db
```

A opção `--rm` usada na criação remove o container depois da parada.

### Outras verificações

```bash
cd backend
npm run build

cd ../frontend
npm run lint
npm run build
```

## 12. Deploy

### Onde está implantado

A aplicação está implantada no **Render** (PaaS), em produção:

- Frontend: https://front-latest-sfaq.onrender.com
- Backend: https://back-latest-gqen.onrender.com
- Prometheus: https://loja-informatica-infra.onrender.com
- Grafana: https://loja-informatica-infra-1.onrender.com
- Banco: PostgreSQL gerenciado no Render

### Como o deploy funciona

1. Um commit/merge na `main` dispara o workflow `Publish images (GHCR)`.
2. O workflow builda e publica as imagens no GHCR:
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/back` (`sha-*` e `latest`)
   - `ghcr.io/ivan-teotonio/loja-informatica-infra/front` (`sha-*` e `latest`)
3. Após o publish bem-sucedido (apenas em `push` na `main`), o workflow chama os Deploy Hooks do Render para back e front.
4. O Render puxa a imagem `latest` correspondente e faz o redeploy do Web Service.
5. Prometheus e Grafana são serviços separados no Render, buildados pelo Render a partir de `prometheus/Dockerfile` e `grafana/Dockerfile` (deploy conforme configuração de auto-deploy/manual deploy do Render).

Também é possível disparar publish manualmente via `workflow_dispatch` (sem disparar deploy automático pelo workflow).

### HTTPS, certificado e redirecionamento

- O HTTPS é fornecido pelo **Render** para os serviços públicos (certificado gerenciado pela plataforma).
- O redirecionamento HTTP→HTTPS é tratado pela plataforma do Render.
- Não há configuração manual de Let's Encrypt no repositório; a terminação TLS é responsabilidade do Render.

### Firewall / rede

- No Render (PaaS), a exposição de rede é gerenciada pela plataforma. Não há firewall de VM configurado manualmente neste repositório.
- No modo Compose local/VM (`compose.prod.yml`), apenas o Nginx publica porta (`80`) e o banco não é exposto.
- No plano free do Render, o Prometheus foi publicado como Web Service público (sem autenticação nativa). O Grafana é público, porém protegido por login/senha.

### Secrets e variáveis (sem valores)

Configurar no GitHub (Settings > Secrets and variables > Actions):

| Nome | Tipo | Uso |
| --- | --- | --- |
| `RENDER_BACK_DEPLOY_HOOK_URL` | Secret | Hook de deploy do serviço backend no Render |
| `RENDER_FRONT_DEPLOY_HOOK_URL` | Secret | Hook de deploy do serviço frontend no Render |
| `API_PROXY_TARGET` | Variable | URL pública do backend usada no build do frontend (ex.: URL do back no Render) |

Configurar no Render (variáveis dos serviços, sem valores no repositório):

| Serviço | Variável | Uso |
| --- | --- | --- |
| Backend | `DATABASE_URL` | Conexão com o PostgreSQL gerenciado do Render |
| Grafana | `GF_SECURITY_ADMIN_USER` | Usuário admin do Grafana |
| Grafana | `GF_SECURITY_ADMIN_PASSWORD` | Senha forte do Grafana |
| Grafana | `GF_USERS_ALLOW_SIGN_UP` | Desabilitar cadastro público (`false`) |
| Grafana | `GF_AUTH_ANONYMOUS_ENABLED` | Desabilitar acesso anônimo (`false`) |
| Grafana | `GF_SERVER_HTTP_PORT` | Porta HTTP do Grafana no Render (`10000`) |
| Grafana | `GF_SERVER_ROOT_URL` | URL pública do Grafana |
| Grafana | `PROMETHEUS_URL` | URL do Prometheus que o Grafana consulta |

Observações:

- Os valores dos hooks/secrets **não** devem ser commitados.
- Se `API_PROXY_TARGET` mudar, é necessário novo build/publish da imagem do front (o valor é embutido no build).
- O Render também precisa ter as variáveis de ambiente do serviço configuradas na plataforma.

### Teste pós-deploy

- Não há teste pós-deploy automatizado no workflow.
- Validação manual após deploy: abrir a URL do front, consultar `GET /api/health` no back, validar o CRUD e confirmar Prometheus/Grafana acessíveis.

## 13. Monitoramento

### Em produção (Render)

Monitoramento publicado no Render:

- **Prometheus:** https://loja-informatica-infra.onrender.com
- **Grafana:** https://loja-informatica-infra-1.onrender.com
- **Métricas da API (backend):** https://back-latest-gqen.onrender.com/api/metrics
- **Healthcheck da API:** https://back-latest-gqen.onrender.com/api/health

Como funciona:

- O backend expõe `GET /api/metrics` (formato Prometheus).
- O Prometheus no Render faz scrape de `https://back-latest-gqen.onrender.com/api/metrics` (`prometheus/prometheus.render.yml`).
- O Grafana consulta o Prometheus via `PROMETHEUS_URL` e usa provisioning/dashboards versionados (`grafana/provisioning`, `grafana/dashboards`).

Limitações:

- No plano free, o Prometheus foi publicado como Web Service público (sem autenticação nativa).
- Não há alertas configurados.
- Não há monitoramento externo contínuo (uptime) nem teste pós-deploy automático.

### Em ambiente local (Docker Compose)

O monitoramento local está configurado no Compose:

- `prometheus` coleta métricas do backend em `back:3001/api/metrics` (`prometheus/prometheus.yml`).
- `grafana` sobe com provisioning local e fica disponível em `http://127.0.0.1:3000/`.
- `GET /api/health` responde `{"status":"ok"}`.
- `GET /health` no Nginx responde `ok`.
- Os serviços possuem healthchecks no Compose.

## 14. Decisões técnicas

- **Quatro serviços separados na aplicação local:** facilitam a demonstração de rede, dependências, isolamento e responsabilidades entre containers.
- **Nginx como única entrada local:** concentra o roteamento de `/`, `/api/` e `/grafana/` no ambiente Compose.
- **Render em produção (PaaS):** simplifica a publicação com HTTPS gerenciado e permite deploy por imagem Docker (GHCR) via Deploy Hook.
- **Back/front/Prometheus/Grafana como serviços separados no Render:** no Render, um serviço corresponde a uma imagem; por isso o Nginx não foi usado como proxy único em produção.
- **Prometheus público no plano free:** Private Service é pago no Render; para manter custo zero, o Prometheus foi exposto como Web Service público (com a limitação de não ter auth nativa).
- **URLs relativas `/api`:** mantêm o frontend na mesma origem no uso normal e simplificam a integração; no build do front para produção, o destino do rewrite é configurado por `API_PROXY_TARGET`.
- **Prisma e migrations:** tornam o schema reproduzível. O backend aplica `prisma migrate deploy` na inicialização.
- **Next.js standalone:** reduz o conteúdo da imagem final. O `API_PROXY_TARGET` precisa estar correto no build quando o front acessa o back por rewrite interno.
- **Imagens base versionadas:** evitam `latest` nas imagens base dos Dockerfiles.
- **Usuários não root:** os runtimes de produção do frontend e backend não executam como administrador.
- **Healthchecks com IPv4 explícito no frontend e Nginx:** evitam problemas de resolução de `localhost` em Alpine.
- **Testes com PostgreSQL real:** validam SQL, migrations e relações com comportamento próximo do real.

Em uma próxima iteração, as prioridades naturais seriam: teste de integração da stack no CI, teste pós-deploy automático, proteger o Prometheus (auth/proxy/rede privada em plano pago) e validação de schema compartilhada.

## 15. Problemas encontrados

Três problemas reais registrados durante o desenvolvimento/implantação:

1. **Healthchecks falhavam pela resolução de `localhost` em Alpine.** Em alguns ambientes, o nome podia resolver para IPv6 enquanto o serviço escutava em IPv4. Os checks do frontend e do Nginx passaram a usar `127.0.0.1` explicitamente.
2. **Remover o Prisma CLI da imagem de produção impedia as migrations.** A tentativa de reduzir dependências também removia a ferramenta necessária para `prisma migrate deploy`. A correção foi manter `prisma` nas dependências de runtime.
3. **O proxy do frontend apontava para o destino incorporado no build.** Em container, `localhost` não identifica o backend e o rewrite do Next standalone depende do valor definido no build. `API_PROXY_TARGET` passou a ser argumento de build; no Render, foi necessário rebuildar a imagem do front com a URL pública correta do back.

### Limitações conhecidas do código atual

- “Desfazer” uma exclusão recria o produto e pode gerar outro ID; não é uma lixeira transacional.
- Uma categoria criada no formulário é persistida imediatamente, mesmo que o produto seja descartado depois.
- Imagens dependem de URLs externas e não possuem fallback para falha de carregamento.
- A conversão numérica com `Number(...)` pode transformar valores vazios ou `null` em zero.
- A API não valida o formato de `imageUrl` nem limita o tamanho dos textos.
- A listagem é ordenada somente por `id` crescente e não oferece ordenação configurável.
- Não há autenticação ou autorização; a stack não deve ser exposta publicamente sem uma revisão de segurança.

## 16. Custos e limpeza

- **Render:** uso de serviços Web + PostgreSQL gerenciado. O custo depende do plano escolhido na conta (plano gratuito tem limitações/hibernação; planos pagos geram cobrança). Verificar o painel do Render antes da apresentação/avaliação.
- **GitHub Actions/GHCR:** sujeitos às cotas e condições da conta.
- **Execução local:** consome recursos da máquina, sem cobrança de provedor por si só.

Para encerrar o ambiente local preservando os dados:

```bash
docker compose down
```

Para apagar também o banco local:

```bash
# Operação destrutiva: remove pgdata e todos os registros locais.
docker compose down -v
```

Se houver recursos pagos no Render ou outra nuvem, remover/suspender os serviços e o banco após a avaliação para evitar cobranças residuais.

## 17. Contribuição de cada integrante

| Integrante | Contribuição individual declarada |
| --- | --- |
| Ivan Teotônio | Backend, Docker e deploy |
| Gabriel Henrique | Frontend e documentação (README.md) |
| Maviael Melo | Implementação de monitoramento com Prometheus e/ou Grafana |

---

### Estrutura do repositório

```text
.
├── .github/workflows/
│   ├── api-ci.yml                # CI (test, build, docker, web)
│   └── publish-ghcr.yml          # Build/push GHCR e deploy hook Render
├── backend/
│   ├── prisma/                   # Schema, migrations e seed
│   ├── src/                      # API Express em camadas
│   ├── tests/                    # Integração com Supertest e PostgreSQL
│   └── Dockerfile
├── frontend/
│   ├── src/app/                  # App Router e estilos globais
│   ├── src/components/           # Catálogo, formulários e modais
│   ├── src/lib/                  # Cliente HTTP
│   ├── src/types/                # Contratos TypeScript locais
│   └── Dockerfile
├── grafana/                      # Dockerfile, provisioning e dashboards
├── nginx/nginx.conf              # Proxy reverso (Compose local/prod)
├── prometheus/                   # Configs local/render e Dockerfile
├── compose.yaml                  # Desenvolvimento local (com monitoramento)
├── compose.base.yml              # Configuração compartilhada
├── compose.dev.yml               # Overlay de desenvolvimento
├── compose.prod.yml              # Overlay para imagens publicadas
└── docs/                         # PRD e materiais de apoio
```
