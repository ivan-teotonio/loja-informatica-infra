# Design: Loja de Informática — CRUD em camadas

**Status:** aguardando aprovação do time. Nenhum código de aplicação deve ser escrito antes disso.
**Repositório:** `ivan-teotonio/loja-informatica-infra`
**Data:** 2026-11-28

## 1. Intenção

O projeto é uma disciplina de Servidores Avançado cuja nota vem da **infraestrutura**, não da funcionalidade. O CRUD é o veículo concreto para demonstrar camadas separadas, ambientes reproduzíveis, pipeline com testes, publicação com HTTPS e monitoramento. O tema escolhido é uma **loja interna de produtos de informática**, com produtos e categorias separadas.

O que o time quer, em poucas palavras: um sistema onde cadastrar/editar/excluir/listar e pesquisar produtos seja simples o bastante para não desviar a atenção do Docker, do Compose, do GitHub Actions e do deploy.

## 2. Objetivos

- Aplicação em camadas com `front`, `back`, `db` e `nginx` em containers separados.
- Qualquer pessoa subir o dev lendo o README.
- Um PR só entra na `main` depois que a pipeline passa; o merge é automático.
- Deploy automático nas plataformas após o merge, com teste pós-deploy na URL HTTPS.
- Nenhum segredo versionado; segredos só em GitHub Secrets / variáveis de ambiente.
- Buscar os 10 pontos do critério da seção 10 do PRD.
- Trabalho em trio, com commits dos três e no mínimo 5 PRs mergeados.

## 3. Não-objetivos e anti-objetivos

- **Não** há login nem permissões (fora do escopo do PRD).
- **Não** há alta disponibilidade, balanceamento ou múltiplos servidores.
- **Não** há funcionalidade avançada de loja (carrinho, pedido, estoque automático).
- **Anti-objetivo:** perder tempo com regras de negócio sofisticadas ou excesso de testes. O foco é a esteira de entrega.
- **Anti-objetivo:** publicar versão nova sem ter passado pela esteira.

## 4. Restrições

- PRD `docs/prd.md` é a fonte da verdade dos requisitos.
- Imagens base com versão fixa, nunca `latest`.
- Aplicação roda como usuário comum; `.dockerignore` presente; `HEALTHCHECK` definido.
- Só o Nginx expõe porta no Compose.
- `main` protegida: PR obrigatório, status checks obrigatórios, **sem aprovação humana** (liberação do professor), auto-merge ligado.
- Deploy só sai da `main`.
- Execução por tasks: uma task por vez, branch por task, commit semântico, **push feito pelo usuário**.
- Tag `v1.0` é criada apenas quando o agente avisar expressamente.
- **Revisão cruzada (R8):** o professor liberou a aprovação como gate. Os PRs continuam existindo e os colegas podem comentar/revisar, mas o merge é automático assim que os checks passam. Se o professor exigir `Approve` registrado, reativamos `Require approvals` — decisão do time, registrada aqui.

## 5. Abordagens consideradas

### 5.1 Deploy

1. **PaaS: front na Vercel, API na Render (escolhida).** As plataformas dão HTTPS e redirecionamento automáticos, e publicam no push da `main`. O Nginx continua existindo no Compose local e no teste de integração; o edge da Vercel exerce o mesmo papel de proxy em produção (`/` → front, `/api` → Render). Custo operacional baixo e R5 com nota cheia.
2. **VM com Docker Compose + Nginx + Certbot (plano B).** Atende R1 e R5 literalmente, com Nginx e Let's Encrypt no ar, mas exige servidor, firewall 22/80/443, chave SSH e renovação de certificado. O `compose.prod.yml` já serves como preparação.
3. **Simulado no runner.** Descartada: só 70% do R5.

### 5.2 Acesso a dados

1. **Prisma (escolhido pelo time).** Schema tipado, migrações e seed organizados. Adiciona uma etapa de `prisma generate` no build da imagem.
2. SQL direto com `pg` + migrações `.sql`. Mais leve, mas o time preferiu Prisma.

### 5.3 Front

1. **Next.js com App Router (escolhido).** Components em `src/components`, Tailwind compilado no build — o que já cumpre a etapa de build/lint do front no R4.
2. HTML/JavaScript estático. Descartado: o time quer Next.js.

## 6. Decisões fechadas

### 6.1 Stack

- Back: **Node.js + TypeScript + Express + Prisma**, em `backend/`.
- Front: **Next.js (App Router) + TypeScript + Tailwind CSS**, em `frontend/`, components em `src/components` (plural).
- Banco local: **PostgreSQL** em container.
- Gerenciador de pacotes: **npm** nos dois projetos.
- Testes: **Vitest** no back. Tipos: **`type`**, nunca `interface`, nos dois lados. Tipos duplicados em cada projeto (não há pacote compartilhado).

### 6.2 Modelo de dados

```prisma
model Category {
  id       Int      @id @default(autoincrement())
  name     String   @unique
  products Product[]
}

model Product {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  price       Decimal  @db.Decimal(10, 2)
  quantity    Int      @default(0)
  imageUrl    String?
  categoryId  Int
  category    Category @relation(fields: [categoryId], references: [id])
}
```

Categorias iniciais: Periféricos, Hardware, Armazenamento, Redes, Monitores.

Regras:
- Excluir categoria com produtos vinculados retorna **409** com mensagem orientando a reatribuir; nunca cascata.
- `imageUrl` é opcional. O upload vai para um volume `uploads`, o back devolve a URL e o banco guarda só o texto. Nada de base64 no banco.
- Busca por nome e filtro por categoria, com paginação (`page`, `limit`) no back.

### 6.3 Telas

Uma tela interna de loja:
- lista de produtos com paginação, busca por nome e filtro por categoria;
- popup de cadastro e edição (nome, descrição, preço, quantidade, categoria, imagem opcional);
- popup de detalhes em modo leitura, com imagem em caixa fixa via Tailwind (`object-cover`) e placeholder quando não houver imagem;
- exclusão com confirmação;
- criação de categoria dentro do popup de produto, sem tela separada.

### 6.4 Estrutura de código

```text
backend/
  src/{models,controllers,services,routes,middlewares,database,config}/
  src/app.ts, src/server.ts
  tests/
  Dockerfile, vitest.config.ts
frontend/
  src/app/
  src/components/
  src/lib/
  src/types/
  Dockerfile
```

Fluxo no back: `route → controller (fino) → service (regras) → model (Prisma)`. SOLID apenas onde ajuda: Single Responsibility nas camadas e injeção do repositório no service por construtor. Sem abstrações decorativas.

Testes Vitest necessários (4):
1. `GET /api/health` → 200.
2. cria categoria → cria produto → lê produto com o nome da categoria.
3. `GET /api/produtos?q=&categoria=&page=` filtra e pagina.
4. `DELETE /api/categorias/:id` com produtos → 409.

Front: build + lint no CI; no máximo um teste de função pura, se fizer falta.

### 6.5 Compose e CI/CD

Quatro containers obrigatórios no Compose: `nginx`, `front`, `back`, `db`. Arquivos base, dev e prod; dev com volume de código e portas só no localhost; prod com imagens do GHCR, sem build e `restart: unless-stopped`.

Pipeline:

```text
push da branch → PR
   → testes do back (Vitest)
   → build/lint do front
   → build das imagens + push GHCR (sha e latest)
   → sobe a stack com Compose e valida /api/health + grava/leitura
   → auto-merge na main
   → Vercel/Render publicam sozinhas
   → job pós-deploy com curl --retry na URL HTTPS
```

A tag `v1.0` é o carimbo da versão final; o deploy não depende dela neste desenho. O agente avisa explicitamente quando criar a tag.

## 7. Execução por tasks

O time pediu uma task por vez, com branch e commit semântico, push feito pelo usuário e parada para verificação. Sequência planejada:

1. **Task 0 — desenho:** este documento, branch `docs/design-loja-informatica`. *(em andamento)*
2. **Task 1 — API CRUD:** estrutura do back, Prisma, endpoints de produtos e categorias, health e os 4 testes.
3. **Task 2 — front com Docker:** Next.js, tela de produtos, popup, busca, paginação e Dockerfile.
4. **Task 3 — Compose + Nginx:** base/dev/prod, `.env.example`, proxy e healthchecks.
5. **Task 4 — CI/CD:** workflow de testes, imagens, integração, auto-merge e teste pós-deploy.
6. **Task 5 — deploy:** Vercel + Render + HTTPS; documentar o plano B de VM.
7. **Task 6 — monitoramento:** Prometheus/Grafana com senha via env.
8. **Task 7 — README e tag `v1.0`** (somente após aviso do agente).

Escopo do "primeiro momento" do time: **Tasks 1 e 2** (API + front com Docker). As demais entram depois da verificação de cada etapa.

## 8. O que fica para o builder

Versões exatas de Node, Next.js, Express, Prisma e Tailwind (fixadas, sem `latest`), nomes dos jobs do workflow (precisam existir antes de virarem status checks obrigatórios), detalhes de `next.config.js` para o rewrite de `/api`, e a redação do `.env.example`.

## 9. Em aberto — precisam do time

- **Banco em produção:** Postgres em container ou Supabase? O PRD coloca banco gerenciado fora do escopo, então Supabase pode custar pontos.
- **Data da apresentação:** 11, 13 ou 15/12.
- **Artefatos:** esta interpretação usa `docs/` (inclusive este documento em `docs/superpowers/specs/`). Se o time quiser OpenSpec (`openspec/proposal.md`, `specs/`, `tasks.md`), é só dizer.
- **Entrada do CI/CD:** confirmar que a Task 4 vem depois da Task 2, como planejado.
- **Imagens em produção:** no primeiro momento o volume local é suficiente. Em PaaS, o disco efêmero da Render some no redeploy; decidir entre disco persistente pago, object store/CDN ou aceitar que `imagem_url` aponte para URL externa. Isso muda o endpoint de upload e os secrets.
- **Monitoramento em produção:** decisão do builder por enquanto — Prometheus/Grafana rodam no Compose local e no plano B (VM), com `/grafana` atrás do Nginx. Em PaaS puro, o painel fica local/túnel até o time decidir expor de outra forma. Senha sempre via variável de ambiente.
