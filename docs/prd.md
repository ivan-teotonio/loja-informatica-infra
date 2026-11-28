# PRD: Projeto Final, ambiente em camadas do código à nuvem

> Salve como docs/prd.md.
> Fonte: enunciado do professor (cadeira de Servidores Avançado). Este documento diz o que o projeto deve fazer, não como será programado.

## 1. Resumo
Uma aplicação web CRUD, separada em camadas (front, back e banco), que roda igual em desenvolvimento e em produção, é entregue por um pipeline com testes e fica publicada na nuvem com HTTPS e monitoramento. O foco da avaliação é a infraestrutura, não a funcionalidade da aplicação.

## 2. Problema
Uma aplicação que funciona só na máquina de quem a escreveu é frágil: o ambiente muda de pessoa para pessoa, a publicação é manual e erros chegam à produção sem aviso. O projeto resolve isso com ambientes reproduzíveis (containers), entrega automática com testes e acesso seguro por HTTPS.

## 3. Objetivo
Dá para dizer que deu certo quando:
- Qualquer pessoa sobe o ambiente de desenvolvimento só lendo o README.
- Um commit na `main` dispara o pipeline (testes, imagens, deploy e teste pós-deploy) e a URL pública já aparece atualizada.
- A aplicação responde por HTTPS e o HTTP redireciona sozinho.
- O pipeline falha de verdade quando algo está errado.
- Nenhuma senha, token ou chave aparece no repositório.
- Todos os critérios de avaliação (seção 10) são atendidos, para buscar os 10 pontos.

## 4. Quem usa
| Usuário | O que ele precisa fazer |
| --- | --- |
| Usuário final | Usar o CRUD pela URL pública em HTTPS |
| Desenvolvedor (a equipe) | Subir o ambiente de desenvolvimento, ver alterações na hora e publicar por commit |
| Operador | Acompanhar a saúde da stack no monitoramento e desligar os recursos da nuvem |
| Avaliador (professor) | Ler o README, rodar o projeto, ver o pipeline e fazer perguntas na apresentação |

## 5. O que o produto deve fazer

### 5.1 Aplicação em camadas (R1)
- Front, back e banco rodam em containers separados, conversando pela rede do Compose.
- O Nginx é o proxy reverso e a única porta pública (80 redireciona para 443).
- Rotas: `/` vai para o front, `/api` vai para o back.
- O back tem o endpoint `/api/health`, também usado pelo HEALTHCHECK.
- O banco é PostgreSQL, com volume para não perder dados.
- No mínimo 4 containers: nginx, front, back e db.

### 5.2 Imagens Docker com boas práticas (R2)
- Imagem base enxuta, com versão fixada (nada de `latest`).
- A aplicação roda como usuário comum (`USER`).
- `.dockerignore` presente e coerente.
- `HEALTHCHECK` definido.
- O front pode ser estático ou ter o build gerado no pipeline.

### 5.3 Dois ambientes com Compose (R3)
- **Desenvolvimento:** código montado em volume (a alteração aparece sem reconstruir a imagem), portas de depuração abertas só no localhost e banco com dados de exemplo.
- **Produção:** os serviços usam as imagens publicadas no GHCR (sem build), só o Nginx expõe porta e `restart: unless-stopped`.
- Arquivos do Compose: base, desenvolvimento e produção.
- Senhas e configurações em `.env`, fora do Git, com um `.env.example` sem valores reais.
- `depends_on` com `condition: service_healthy` onde fizer sentido.

### 5.4 Pipeline de CI/CD com GitHub Actions (R4)
- Dispara em push na `main` e em pull requests.
- Etapas: testes do back, lint ou build do front, build das imagens e push para o GHCR (tags `sha` e `latest`).
- Teste de integração: sobe a stack com Compose no runner e roda um teste simples (`/api/health` e uma gravação e leitura no banco pela API).
- Deploy somente a partir da `main`, seguido de teste pós-deploy na URL pública.
- O pipeline falha de verdade quando algo está errado.
- Segredos somente em GitHub Secrets.

### 5.5 Deploy e acesso por HTTPS (R5)
- Acesso por HTTPS, com redirecionamento automático de HTTP para HTTPS.
- Certificado válido (Let's Encrypt, exige domínio ou subdomínio) é o ideal; certificado autoassinado é aceito, com nota menor.
- Onde implantar, e o que cada opção vale no critério:

| Opção | Descrição | Nota máxima do critério |
| --- | --- | --- |
| Nuvem com VM (AWS, Azure ou GCP) | Servidor Linux com Docker; o workflow entra por SSH e roda `docker compose pull` e `up -d` | 100% |
| Nuvem com PaaS (Render, Railway ou similar) | Deploy automatizado da imagem ou do repositório | 100% |
| Simulado | Job que sobe a stack no runner e valida com `curl` | 70% |

- Na VM: usuário com sudo, login por chave SSH, `PermitRootLogin no` e firewall liberando só as portas 22, 80 e 443.

### 5.6 Monitoramento com Prometheus e/ou Grafana (R6, desejável)
- Prometheus coletando métricas da stack (do back, do Nginx ou dos containers) e/ou Grafana com pelo menos um painel útil.
- O Grafana nunca fica aberto sem senha: a senha vem de variável de ambiente (fora do Git).
- Acesso pelo Nginx com HTTPS (`/grafana`) ou por túnel SSH.
- Quem não fizer fica com no máximo 9,0.

### 5.7 README.md completo (R7)
O `README.md` na raiz explica o projeto por completo, nesta ordem:
1. Título e descrição
2. Equipe (nomes e dono de cada camada)
3. Endereço da aplicação em HTTPS e do monitoramento
4. Arquitetura: diagrama (imagem ou Mermaid) e tabela com a função de cada serviço
5. Tecnologias e versões
6. Pré-requisitos (WSL2, Docker, Compose, Git)
7. Como rodar em desenvolvimento, do zero, com comandos e o que esperar ver
8. Variáveis de ambiente (tabela, sem valores reais, e como criar o `.env`)
9. Como rodar em produção
10. Pipeline de CI/CD (o que cada etapa faz e quando dispara)
11. Testes (como executar e o que cobrem)
12. Deploy (onde está, firewall, HTTPS, certificado e nomes dos secrets)
13. Monitoramento
14. Decisões técnicas (por quê e o que faria diferente)
15. Problemas encontrados (pelo menos 3 erros reais e como foram resolvidos)
16. Custos e limpeza
17. Contribuição de cada integrante

Qualidade do README:
- Alguém de fora consegue rodar o desenvolvimento só lendo.
- Nenhuma senha, token, chave ou IP privado no texto.
- Comandos copiáveis e que funcionam.
- Atualizado com a versão da tag `v1.0`.

### 5.8 Processo (R8)
- Os 3 integrantes com commits no repositório.
- Pull requests com revisão cruzada: cada PR aprovado por outra pessoa do trio.
- No mínimo 5 PRs mergeados.

### 5.9 Entrega e apresentação
- Entrega pelo GitHub: repositório público (ou privado com o professor convidado) com código, Dockerfiles, arquivos do Compose, workflows, README e a tag `v1.0`.
- O link do repositório é enviado ao professor antes da apresentação.
- Na apresentação, demonstração ao vivo:
  - ambiente de desenvolvimento com uma alteração instantânea;
  - um commit e o pipeline rodando (testes, imagens, deploy e teste pós-deploy);
  - a URL pública em HTTPS já atualizada;
  - o painel de monitoramento, se houver.
- O professor pede a cada integrante que explique uma parte do projeto.

## 6. Regras de negócio
Regras que valem para o projeto todo.
- Nenhuma chave, token, senha ou `.env` real vai para o Git.
- Nada de `latest` nas imagens base.
- Só o Nginx expõe porta pública.
- Segredos de pipeline ficam só em GitHub Secrets.
- Deploy só sai da `main`.
- A nota individual é ajustada pelos commits, pelas revisões feitas e pelas respostas na apresentação.

## 7. Fora do escopo
- Funcionalidades avançadas do CRUD (o foco é infraestrutura).
- Login e permissões da aplicação (não exigidos).
- Alta disponibilidade, balanceamento e múltiplos servidores.
- Banco gerenciado pela nuvem (o banco é um container PostgreSQL).

## 8. Restrições
- Linguagem da aplicação à escolha, sem exigir uma específica.
- Conferir as condições gratuitas e os créditos vigentes de cada provedor antes de começar.
- Configurar alerta de gasto na nuvem.
- Destruir os recursos depois da avaliação.
- Nunca versionar chaves, tokens ou o `.env`.
- Prazos: acompanhamento em 04/12; apresentação final em dezembro (data a confirmar, ver seção 9).

## 9. Dúvidas em aberto
Deixe aqui de propósito: é o que o agente deve perguntar antes de planejar.
- **Data da apresentação:** a tabela do enunciado diz 15/12, a seção "Apresentação" diz 13/12, e a anotação anterior do projeto diz 11/12. Qual vale?
- **Trio ou individual:** o enunciado prevê trio. Se o projeto for feito sozinho, como fica o R8 (3 pessoas com commits e revisão cruzada nos PRs)? Perguntar ao professor.
- Qual linguagem e framework para front e back?
- Onde implantar: VM (qual provedor), PaaS ou simulado? Já existe domínio ou subdomínio para o certificado Let's Encrypt?
- O monitoramento será Prometheus, Grafana ou os dois?
- O que é o CRUD: tarefas, livros, alunos ou outro tema?

## 10. Entregas (ordem sugerida)
1. Aplicação CRUD com `/api/health` e testes do back
2. Dockerfiles de cada serviço (R2)
3. Compose base, desenvolvimento e produção, com `.env.example` (R3)
4. Nginx como proxy reverso (R1)
5. Pipeline: testes, build, push para o GHCR e teste de integração (R4)
6. Deploy com HTTPS e teste pós-deploy (R5)
7. Monitoramento (R6)
8. README completo e tag `v1.0` (R7)
9. Ensaio da apresentação

### Como será avaliado (10 pontos)
| Critério | Pontos |
| --- | --- |
| Aplicação em camadas e Dockerfiles (R1 e R2) | 1,5 |
| Compose em dois ambientes e segurança da configuração (R3) | 1,5 |
| Pipeline de CI/CD com testes (R4) | 2,0 |
| Deploy na nuvem, HTTPS e teste pós-deploy (R5) | 1,5 |
| Monitoramento com Prometheus e/ou Grafana (R6, desejável) | 1,0 |
| README e documentação (R7) | 1,0 |
| Processo, revisão cruzada e entrega pelo GitHub (R8) | 0,5 |
| Apresentação e domínio técnico | 1,0 |
| **Total** | **10,0** |

### Fontes para consultar
- [Docker Compose](https://docs.docker.com/compose/)
- [GitHub Actions](https://docs.github.com/actions)
- [Prometheus](https://prometheus.io/docs/)
- [Grafana](https://grafana.com/docs/)
- [Let's Encrypt](https://letsencrypt.org/docs/)
