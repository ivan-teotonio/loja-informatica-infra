# Loja de Informática

Aplicação web para administrar um catálogo de produtos de informática, resolvendo a necessidade de cadastrar, consultar, atualizar e remover produtos e categorias em um único lugar. O CRUD oferece busca, filtro, paginação, validação de dados e persistência em PostgreSQL.

O projeto foi desenvolvido em grupo no curso de **TSI**, na disciplina de **Administração Avançada de Sistemas Operacionais**, como caso prático de containerização, integração entre serviços, testes e automação. O foco é a infraestrutura da aplicação, não a construção de um comércio eletrônico: carrinho, pedidos, pagamentos, autenticação e upload de imagens estão fora do escopo.

**Repositório:** [ivan-teotonio/loja-informatica-infra](https://github.com/ivan-teotonio/loja-informatica-infra.git)

## 2. Equipe

- [Ivan Teotônio](https://github.com/ivan-teotonio/)
- [Gabriel Henrique](https://github.com/crocodileBigger)
- [Maviael Melo](https://github.com/MaviMelo)


## 3. Endereço da aplicação e do monitoramento

| Recurso | Endereço | Situação |
| --- | --- | --- |
| Aplicação em desenvolvimento | <http://127.0.0.1:8080> | Disponível após iniciar os containers; usa HTTP local. |
| Healthcheck da API via Nginx | <http://127.0.0.1:8080/api/health> | Verifica a resposta HTTP da API, sem testar o banco. |
| Healthcheck do Nginx | <http://127.0.0.1:8080/health> | Verifica o proxy reverso. |
| Aplicação pública | A definir | Deploy e HTTPS ainda não configurados. |
| Painel de monitoramento | Não disponível | Prometheus e/ou Grafana ainda não implementados. |


## 4. Arquitetura

```mermaid
flowchart LR
    U[Navegador] -->|HTTP| N[Nginx]
    N -->|Frontend| F[Next.js]
    N -->|API| B[Express]
    B -->|Prisma| D[(PostgreSQL)]
    F -. Rewrite da API em execução direta .-> B
    N -. Rota do Grafana planejada .-> G[Grafana]
    G -. Consulta .-> P[Prometheus]
    P -. Coleta de métricas planejada .-> B
```

Os quatro containers atuais são `nginx`, `front`, `back` e `db`. As ligações tracejadas para Prometheus e Grafana representam a expansão de observabilidade prevista, não serviços já disponíveis.

| Serviço Compose | Tecnologia | Função | Porta |
| --- | --- | --- | --- |
| `nginx` | Nginx 1.27.2 Alpine | Entrada HTTP, proxy do frontend e da API e healthcheck próprio | `8080 → 80` no host, apenas em `127.0.0.1` no desenvolvimento |
| `front` | Next.js 16.4.6 | Interface administrativa e rewrite `/api` quando executado sem o Nginx | `3000`, somente na rede interna do Compose |
| `back` | Node.js 20.18.1 e Express | API REST, regras de negócio e acesso ao banco via Prisma | `3001`, somente na rede interna do Compose |
| `db` | PostgreSQL 16.4 Alpine | Persistência de produtos e categorias | `5432`, somente na rede interna do Compose |
| `prometheus` | A definir | Coleta e armazenamento de métricas | Planejado; ainda não presente no Compose |
| `grafana` | A definir | Visualização das métricas, com acesso protegido por senha | Planejado para `/grafana`; ainda não presente no Compose |

Somente o Nginx publica uma porta no host. Frontend, backend e banco se comunicam pela rede interna `loja`; suas portas não ficam expostas diretamente. O volume nomeado `pgdata` preserva os dados do PostgreSQL entre reinicializações dos containers.

### Containers e boas práticas adotadas

- O backend usa build multi-stage, executa como o usuário sem privilégios `appuser` e possui `HEALTHCHECK` no Dockerfile.
- O frontend usa build multi-stage e o modo `standalone` do Next.js, executando como o usuário `node`; seu healthcheck está definido no Compose.
- PostgreSQL, Nginx, frontend e backend possuem healthchecks no Compose.
- Os arquivos `backend/.dockerignore` e `frontend/.dockerignore` mantêm dependências locais, builds, logs e arquivos `.env` fora do contexto de build.
- As imagens base usam versões explícitas, sem a tag flutuante `latest`.
- No backend, uma requisição segue o fluxo `route → controller → service → model/Prisma → PostgreSQL`: as rotas definem os caminhos, os controllers interpretam as requisições, os services aplicam as regras de negócio e os models realizam as consultas pelo Prisma.

### Modelo de dados

| Entidade | Campos e relações |
| --- | --- |
| `Category` | `id`, `name` único e relação com seus produtos |
| `Product` | `id`, `name`, `description` opcional, `price Decimal(10,2)`, `quantity`, `imageUrl` opcional e `categoryId` |

Cada produto pertence a uma categoria. O banco impede a exclusão de uma categoria em uso, e o service verifica essa regra para devolver uma mensagem orientando a reatribuição dos produtos. Não há campos de criação ou atualização de data.

### Endpoints da API

| Método e caminho | Função |
| --- | --- |
| `GET /api/health` | Healthcheck HTTP |
| `GET /api/produtos` | Listar, buscar, filtrar e paginar produtos |
| `GET /api/produtos/:id` | Obter um produto |
| `POST /api/produtos` | Criar produto |
| `PUT /api/produtos/:id` | Atualizar os campos enviados de um produto |
| `DELETE /api/produtos/:id` | Excluir produto |
| `GET /api/categorias` | Listar categorias |
| `POST /api/categorias` | Criar categoria |
| `DELETE /api/categorias/:id` | Excluir categoria sem produtos |

A listagem de produtos aceita `q` para busca parcial no nome, `categoria` para correspondência exata do nome da categoria, `page` com padrão `1` e `limit` com padrão `10` e máximo `100`. Busca e filtro não diferenciam maiúsculas de minúsculas. A ordenação é fixa por `id` crescente.

Os produtos retornam `categoryName` em vez de um objeto de categoria aninhado. Erros de domínio usam JSON no formato `{"message":"..."}`. Apesar do método `PUT`, a atualização aceita campos parciais; o formulário do frontend envia o objeto completo.

## 5. Tecnologias e versões

| Camada | Tecnologia | Versão/configuração |
| --- | --- | --- |
| Frontend | Next.js, App Router e build `standalone` | 16.4.6 |
| UI | React e React DOM | 19.0.0 |
| Estilos | Tailwind CSS | 3.4.17 |
| CSS | PostCSS e Autoprefixer | 8.5.23 e 10.4.20 |
| Backend | Node.js e Express | 20.18.1 e 4.21.2 |
| Linguagem | TypeScript | 5.8.2 |
| ORM | Prisma e Prisma Client | 6.4.1 |
| Banco | PostgreSQL Alpine | 16.4 |
| Proxy | Nginx Alpine | 1.27.2 |
| Imagens base de aplicação | Node.js Alpine | `node:20.18.1-alpine3.20` |
| Imagem base do banco | PostgreSQL Alpine | `postgres:16.4-alpine` |
| Imagem base do proxy | Nginx Alpine | `nginx:1.27.2-alpine` |
| Containers | Docker com Docker Compose v2 | Build multi-stage para frontend e backend |
| Testes | Vitest e Supertest | 3.0.8 e 7.1.0 |
| Qualidade do frontend | ESLint e `eslint-config-next` | 9.39.5 e 16.4.6 |
| CI | GitHub Actions | Ubuntu 24.04 e Node 20.18.1 |


## 6. Pré-requisitos

Para o caminho recomendado de desenvolvimento:

- [Git](https://git-scm.com/);
- Docker Engine ou Docker Desktop;
- Docker Compose v2, disponível pelo comando `docker compose`;
- porta local `8080` livre;
- acesso à internet para baixar as imagens e carregar as fotos externas do catálogo.

No Windows, recomenda-se usar **WSL2** com o Docker Desktop configurado para essa integração.

Verifique as ferramentas:

```bash
git --version
docker --version
docker compose version
```

Node.js não precisa ser instalado no host para usar o Compose. Para execução direta dos pacotes, utilize Node.js **20.18.1**, versão adotada nos containers e no CI.

## 7. Como executar em desenvolvimento

### Caminho recomendado: Compose completo

O arquivo `compose.yaml` já contém valores locais de conveniência e funciona sem criar `.env`. `PLACEHOLDER_LOCAL` é somente um placeholder para desenvolvimento, não uma credencial real.

Clone e suba a stack:

```bash
git clone https://github.com/ivan-teotonio/loja-informatica-infra.git
cd loja-informatica-infra
docker compose up -d --build --wait
```

Na inicialização, o backend aguarda o PostgreSQL ficar saudável e aplica as migrations. A opção `--wait` faz o Compose aguardar os healthchecks antes de continuar. **O seed não é automático.** Para preencher o banco recém-criado com o catálogo de exemplo:

```bash
docker compose exec back npm run prisma:seed
```

Em um banco novo, o catálogo fornecido contém 5 categorias e 50 produtos. O seed não limpa o banco e insere apenas os produtos ausentes do catálogo. Ele preserva preços, descrições e quantidades já cadastrados, mas pode atualizar imagens nulas ou que ainda usem o prefixo de placeholder.

Verifique os serviços e a API:

```bash
docker compose ps
curl --fail http://127.0.0.1:8080/api/health
```

A resposta esperada do último comando é:

```json
{"status":"ok"}
```

Abra <http://127.0.0.1:8080> no navegador. Com o seed concluído, a página deve exibir os cartões dos produtos e permitir buscar, filtrar, criar, editar e excluir registros.

Para usar outra porta:

```bash
NGINX_HTTP_PORT=8081 docker compose up -d --build --wait
```

Nesse caso, a aplicação ficará em <http://127.0.0.1:8081>.

### Comandos úteis

```bash
# Acompanhar todos os logs
docker compose logs -f

# Acompanhar somente a API
docker compose logs -f back

# Parar e remover os containers, preservando o banco no volume pgdata
docker compose down
```

> **Atenção:** `docker compose down -v` também apaga o volume `pgdata` e todos os dados locais do PostgreSQL. Use somente quando quiser reinicializar completamente o banco.

### Alternativa: arquivos Compose sobrepostos

O repositório também separa a configuração em base, desenvolvimento e produção. Nesse modo, as variáveis são obrigatórias:

```bash
cp .env.example .env
# Revise os valores locais em .env antes de continuar.
docker compose --env-file .env -f compose.base.yml -f compose.dev.yml up -d --build --wait
docker compose --env-file .env -f compose.base.yml -f compose.dev.yml exec back npm run prisma:seed
```

Esse caminho é equivalente em serviços ao `compose.yaml`; a diferença principal é a organização dos arquivos e a exigência explícita de configuração.

### Execução direta, sem containers de aplicação

Esse modo exige um PostgreSQL acessível pelo host. Configure `backend/.env` com a URL desse banco antes de executar os comandos. Como os scripts `tsx` não carregam esse arquivo automaticamente, exporte os valores no shell Bash/WSL antes do seed e do servidor.

No terminal do backend:

```bash
cd backend
cp .env.example .env
# Edite DATABASE_URL em .env para o seu PostgreSQL local.
set -a
source .env
set +a
npm ci
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Em outro terminal, no frontend:

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

O frontend ficará em <http://localhost:3000> e encaminhará `/api` para `http://localhost:3001`, conforme `frontend/.env.example`.

## 8. Variáveis de ambiente

### Compose

Os exemplos estão em `.env.example`. Para criar a configuração usada pelos overlays:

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
| `BACK_IMAGE_TAG` | Tag da imagem do backend em produção | `sha-local` é apenas placeholder |
| `FRONT_IMAGE_TAG` | Tag da imagem do frontend em produção | `sha-local` é apenas placeholder |

`BACK_IMAGE` e `FRONT_IMAGE` também podem substituir os nomes das imagens usados no Compose. Em produção, porém, os nomes completos do GHCR estão definidos em `compose.prod.yml`.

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
| `API_PROXY_TARGET` | Destino do rewrite `/api`; padrão `http://localhost:3001` |

No Compose, o destino configurado é `http://back:3001`. Quando o frontend é acessado diretamente, esse valor participa do **build** do Next.js: alterar somente a variável de runtime não corrige uma imagem standalone construída com o destino errado. Na stack com Nginx, as chamadas `/api/` são encaminhadas pelo Nginx antes de chegar ao Next, portanto o rewrite interno não é decisivo para o caminho principal.

Nunca versione `.env`, senhas reais, tokens ou chaves. O `.gitignore` já exclui os arquivos de ambiente, exceto os exemplos.

## 9. Como executar em produção

O overlay `compose.prod.yml` consome imagens já construídas, aplica `restart: unless-stopped` e publica somente o Nginx na porta `80`. O backend aplica as migrations durante a inicialização.

| Aspecto | Desenvolvimento | Produção |
| --- | --- | --- |
| Imagens | Construídas localmente com o target `dev` | Baixadas do GHCR com tags explícitas |
| Código-fonte | Montado no container para acompanhar alterações | Incorporado à imagem; sem bind mount do código |
| Reinicialização | Não forçada pelo Compose | `restart: unless-stopped` |
| Entrada HTTP | `127.0.0.1:8080`, configurável | Porta `80` do host |
| Configuração | Placeholders locais ou `.env` | `.env` obrigatório, sem segredos no Git |

Pré-requisitos desse modo:

1. As imagens `back` e `front` precisam existir nos caminhos do GHCR referenciados pelo Compose e possuir as tags informadas.
2. `POSTGRES_PASSWORD` e `DATABASE_URL` devem ser substituídos por valores reais coerentes e mantidos fora do Git.
3. Se as imagens forem privadas, o host precisa estar autenticado no GHCR.

Nessa stack, o Nginx encaminha `/api/` diretamente ao serviço `back`. Definir `API_PROXY_TARGET=http://back:3001` no build só é necessário para o acesso direto ao frontend, sem passar pelo proxy do Nginx.

Com imagens publicadas e o `.env` preparado:

```bash
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml pull
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml up -d --wait
docker compose --env-file .env -f compose.base.yml -f compose.prod.yml ps
curl --fail http://127.0.0.1/api/health
```

As tags `sha-local` do `.env.example` não comprovam a existência de imagens públicas. O workflow atual também não publica essas imagens; elas precisam ser construídas e enviadas por outro processo antes do `pull`.

> O overlay de produção não configura HTTPS, domínio, certificado, redirecionamento de HTTP para HTTPS, backup ou firewall. Portanto, ele é uma base de execução, não uma implantação pública completa.

## 10. Pipeline de CI/CD

O workflow `.github/workflows/api-ci.yml` é executado em:

- todo `pull_request`;
- todo `push` na branch `main`.

| Job | O que faz |
| --- | --- |
| `test` | Sobe PostgreSQL 16.4, instala dependências do backend, gera o Prisma Client, aplica migrations e executa os testes |
| `build` | Instala dependências e compila o TypeScript do backend |
| `docker` | Constrói a imagem Docker do backend |
| `web` | Instala dependências do frontend, executa ESLint e gera o build Next.js |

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

### Estado atual


| Item | Situação no repositório |
| --- | --- |
| Compose de produção | Presente |
| Referências a imagens no GHCR | Presentes; publicação não automatizada |
| Firewall de servidor | Não configurado |
| HTTPS e certificado | Não configurados |
| Redirecionamento HTTP → HTTPS | Não configurado |
| Deploy automatizado | Ausente |
| Teste pós-deploy | Ausente |

O Nginx atual escuta somente HTTP na porta `80`. Em uma implantação real, ainda seria necessário configurar o provedor, as regras de firewall, o domínio e um certificado TLS, além de restringir o acesso ao banco.


## 13. Monitoramento

Recursos disponíveis:

- Healthchecks do PostgreSQL, backend, frontend e Nginx no Compose.
- `GET /api/health`, com resposta `{"status":"ok"}`.
- `GET /health` no Nginx, com resposta textual `ok`.
- Logs acessíveis por `docker compose logs`.

Limitações:

- `/api/health` não consulta o banco e, sozinho, não comprova que o CRUD está funcional.
- Não há Prometheus, Grafana, exportadores de métricas, dashboards, alertas ou endpoint público de monitoramento.
- Não há teste externo contínuo da aplicação nem monitoramento pós-deploy.

## 14. Decisões técnicas

- **Quatro serviços separados:** facilitam a demonstração de rede, dependências, isolamento e responsabilidades entre containers.
- **Nginx como única entrada:** concentra o roteamento de `/` e `/api/`, evitando publicar frontend, API e banco no host.
- **URLs relativas `/api`:** mantêm o frontend na mesma origem e simplificam a comunicação sem configurar CORS no navegador.
- **Prisma e migrations:** tornam o schema e sua evolução reproduzíveis. O pacote `prisma` permanece nas dependências de produção porque o runtime executa `migrate deploy`.
- **Next.js standalone:** reduz o conteúdo copiado para a imagem final. Quando o frontend é acessado sem o Nginx, exige atenção ao `API_PROXY_TARGET` durante o build.
- **Imagens base versionadas:** evitam `latest` e tornam os builds mais previsíveis.
- **Usuários não root:** os runtimes de produção do frontend e backend não executam como administrador.
- **Healthchecks com IPv4 explícito no frontend e Nginx:** evitam problemas de resolução de `localhost` em Alpine.
- **Testes com PostgreSQL real:** verificam também SQL, migrations e relações, em vez de isolar completamente o banco com mocks.

Em uma próxima iteração, as prioridades naturais seriam concluir publicação e deploy no CI, adicionar HTTPS e observabilidade, ampliar os testes de frontend e adotar validação de schema compartilhada entre API e cliente.

## 15. Problemas encontrados

Três problemas reais ficaram registrados nos documentos de implementação:

1. **Healthchecks falhavam pela resolução de `localhost` em Alpine.** Em alguns ambientes, o nome podia resolver para IPv6 enquanto o serviço escutava em IPv4. Os checks do frontend e do Nginx passaram a usar `127.0.0.1` explicitamente.
2. **Remover o Prisma CLI da imagem de produção impedia as migrations.** A tentativa de reduzir dependências também removia a ferramenta necessária para `prisma migrate deploy`. A correção foi manter `prisma` nas dependências de runtime, separando-a das ferramentas exclusivamente de desenvolvimento.
3. **O proxy do frontend apontava para o destino incorporado no build.** Em container, `localhost` não identifica o backend e o rewrite do build standalone não depende apenas do ambiente de execução. `API_PROXY_TARGET` passou a ser argumento de build e é configurado como `http://back:3001` no Compose. Na stack com Nginx, porém, `/api/` é interceptado pelo proxy antes do Next, e o rewrite interno só é necessário no acesso direto ao frontend.

### Limitações conhecidas do código atual

- “Desfazer” uma exclusão recria o produto e pode gerar outro ID; não é uma lixeira transacional.
- Uma categoria criada no formulário é persistida imediatamente, mesmo que o produto seja descartado depois.
- Imagens dependem de URLs externas e não possuem fallback para falha de carregamento.
- A conversão numérica com `Number(...)` pode transformar valores vazios ou `null` em zero.
- A API não valida o formato de `imageUrl` nem limita o tamanho dos textos.
- A listagem é ordenada somente por `id` crescente e não oferece ordenação configurável.
- Não há autenticação ou autorização; a stack não deve ser exposta publicamente sem uma revisão de segurança e da configuração de rede.

## 16. Custos e limpeza

Não há infraestrutura de nuvem ou custo recorrente documentado no repositório. Executar localmente consome apenas os recursos da máquina e a conexão de internet, sem criar, por si só, cobranças de provedor.

GitHub Actions, GHCR e qualquer serviço de nuvem utilizado futuramente estão sujeitos às cotas e condições vigentes da conta.

Para encerrar o ambiente local preservando os dados:

```bash
docker compose down
```

Para apagar também o banco local:

```bash
# Operação destrutiva: remove pgdata e todos os registros locais.
docker compose down -v
```

Se uma nuvem for utilizada, além de parar os containers será necessário remover os recursos do provedor — como VM, disco, IP público e regras de rede — para evitar cobranças residuais.

## 17. Contribuição de cada integrante

| Integrante | Contribuição individual declarada |
| --- | --- |
| Ivan Teotônio | backend, Docker e deploy |
| Gabriel Henrique | Frontend e documentações (README.md) |
| Maviael Melo | Implementação de monitoramento com Prometheus e/ou Grafana |

---
---

### Estrutura do repositório

```text
.
├── .github/workflows/api-ci.yml  # CI de backend e frontend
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
├── nginx/nginx.conf              # Proxy reverso e healthcheck
├── compose.yaml                  # Desenvolvimento simples, sem .env obrigatório
├── compose.base.yml              # Configuração compartilhada
├── compose.dev.yml               # Overlay de desenvolvimento
├── compose.prod.yml              # Overlay para imagens publicadas
└── docs/                         # Enunciado, design e planos de implementação
```

