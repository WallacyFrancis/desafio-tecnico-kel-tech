# Desafio Técnico Kel Tech

## Visão geral

Plataforma de **gestão e processamento de documentos** com OCR e enriquecimento de dados. O sistema permite enviar arquivos, acompanhar o processamento de forma assíncrona e visualizar resultados extraídos (texto, padrões e metadados XML).

**Problema que resolve:** centralizar upload, pipeline de OCR, status de cada documento e métricas operacionais em uma única interface.

**Fluxo de negócio (previsto):**

```
upload → OCR / enriquecimento (background) → acompanhamento de status → conclusão ou falha
```

Hoje o ambiente de desenvolvimento (Docker, PostgreSQL, Prisma) e o shell da interface (dashboard, navegação) estão prontos; as rotas de API e o upload real ainda estão em implementação.

## Stack

| Tecnologia | Uso |
|------------|-----|
| Next.js 16 (App Router) | Rotas em `app/`, API Routes (futuro em `app/api/`) |
| TypeScript | Modo strict |
| PostgreSQL 16 | Persistência única (JSONB, FTS nativo) |
| Prisma 7 | Schema, migrations e client (`src/generated/prisma`) |
| Docker Compose | Orquestração local (`db` + `web`) |
| Material UI v9 | Interface (`sx`, tema customizado) |
| framer-motion | Transições de painéis |
| Recharts | Gráficos do dashboard |
| Inter + JetBrains Mono | Tipografia (`@fontsource/*`) |

## Pré-requisitos

- **Node.js** 20 ou superior
- **npm** (ou pnpm/yarn)
- **Docker Engine** + **Compose V2** (`docker compose`)

### Instalação do Docker (Ubuntu)

Se o comando `docker` não existir no sistema:

```bash
./scripts/install-docker-ubuntu.sh
```

Ou manualmente:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
newgrp docker   # ou logout/login
```

Verificação:

```bash
docker --version
docker compose version
```

## Estrutura do projeto

```
.
├── app/                          # App Router — rotas finas
│   ├── layout.tsx                # Layout raiz + MuiProviders
│   ├── globals.css
│   └── (shell)/                  # Layout com sidebar
│       ├── layout.tsx
│       ├── page.tsx              # / — Dashboard
│       ├── operations/page.tsx   # /operations — Upload (placeholder)
│       └── documents/page.tsx    # /documents — Fila (placeholder)
├── src/
│   ├── components/               # Páginas e features (DashboardPage, AppShell, …)
│   ├── ui/                       # Peças reutilizáveis (KpiCard, AppSidebar, …)
│   ├── hooks/                    # Hooks de dados (ex.: useDashboardData)
│   ├── lib/db/                   # Cliente Prisma singleton
│   ├── theme/                    # Tema MUI e providers
│   ├── config/                   # Navegação e configurações
│   ├── types/                    # Tipos compartilhados
│   └── mocks/                    # Dados mock do dashboard
├── prisma/
│   ├── schema.prisma             # Modelo Document + enum DocumentStatus
│   └── migrations/               # Migrations versionadas
├── docker-compose.yml            # Serviços db + web
├── Dockerfile                    # Imagem de desenvolvimento
├── prisma.config.ts              # URL do banco para CLI Prisma
├── .env.example                  # Template de variáveis
└── scripts/
    ├── install-docker-ubuntu.sh
    └── verify-docker-env.sh      # Valida Docker + sobe compose + pg_isready
```

Documentação técnica detalhada por módulo: [`.cursor/docs/documentation-index.md`](.cursor/docs/documentation-index.md).

## Configuração

1. Copie o template de ambiente:

```bash
cp .env.example .env
```

2. Variáveis principais:

| Variável | Descrição | Default |
|----------|-----------|---------|
| `POSTGRES_USER` | Usuário do banco | `app` |
| `POSTGRES_PASSWORD` | Senha do banco | `app_dev_secret` |
| `POSTGRES_DB` | Nome do database | `keltech` |
| `POSTGRES_PORT` | Porta no host | `5432` |
| `DATABASE_URL` | URL JDBC/Prisma | Ver `.env.example` |
| `OPENAI_API_KEY` | Chave da OpenAI para extração inteligente de CPFs, datas e valores no OCR; se ausente ou inválida, o sistema usa fallback por regex | — |

**URLs do banco:**

- Dentro do Docker (serviço `web`): host `db` — já definido no `docker-compose.yml`.
- No host (Prisma CLI, `npm run dev` local): use `localhost` na `DATABASE_URL`.

```env
# Exemplo para comandos Prisma no host
DATABASE_URL=postgresql://app:app_dev_secret@localhost:5432/keltech
```

### Schema do banco (`documents`)

Tabela canônica conforme [backend-database-rules](.cursor/rules/backend-database-rules.mdc):

| Coluna | Tipo | Observação |
|--------|------|------------|
| `id` | UUID | Chave primária |
| `filename` | VARCHAR(512) | Nome do arquivo |
| `status` | `DocumentStatus` | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` |
| `raw_text` | TEXT | Texto OCR |
| `extracted_patterns` | JSONB | CPFs, datas, valores |
| `xml_data` | JSONB | Enriquecimento XML |
| `xml_imported_at` | TIMESTAMPTZ | Data da importação XML |
| `created_at` | TIMESTAMPTZ | Criação do registro |

Índices: `status`, `created_at` (DESC), GIN em `extracted_patterns` e FTS em `raw_text` (português).

## Como executar

Ordem recomendada: **banco (Docker)** → **migrations** → **aplicação**.

### 1. Subir Docker (PostgreSQL + Next.js)

```bash
npm install
docker compose up -d --build
# ou: npm run docker:up
```

- **App:** http://localhost:3000  
- **PostgreSQL:** `localhost:5432`

Validação rápida:

```bash
./scripts/verify-docker-env.sh
# ou: npm run docker:ps && docker compose exec db pg_isready -U app -d keltech
```

Parar:

```bash
docker compose down
# ou: npm run docker:down
```

### 2. Migrations (primeira vez ou após alterar schema)

Com o container `db` rodando:

```bash
DATABASE_URL="postgresql://app:app_dev_secret@localhost:5432/keltech" npm run db:migrate
npm run db:generate
```

### 3. Desenvolvimento local (sem container `web`)

Banco via Docker; Next.js no host:

```bash
docker compose up -d db
cp .env.example .env
# Ajuste DATABASE_URL para localhost no .env
npm run dev
```

### 4. Build e produção

```bash
npm run build
npm run start
```

## Rotas da aplicação (UI)

| Rota | Página | Estado |
|------|--------|--------|
| `/` | Dashboard e métricas (KPIs, gráfico) | Concluído (dados mock) |
| `/operations` | Upload e operações | Placeholder |
| `/documents` | Fila de documentos | Placeholder |

## API e fluxos principais

Rotas de API ainda **não implementadas** (`app/api/`). Contrato previsto:

| Rota | Método | Descrição | Status HTTP |
|------|--------|-----------|-------------|
| `/api/upload` | POST | Upload assíncrono; dispara OCR em background | `202 Accepted` |
| `/api/documents` | GET | Listagem / busca de documentos | `200` |

Processamento OCR: fire-and-forget após persistir documento com `status = PENDING` (ver regras de backend).

## Status de implementação

| Funcionalidade | Status | Notas |
|----------------|--------|-------|
| Docker + PostgreSQL 16 | Concluído | Healthcheck, volume `postgres_data` |
| Schema Prisma + migrations | Concluído | Tabela `documents`, índices GIN/FTS |
| Cliente DB (`src/lib/db/client.ts`) | Concluído | Singleton Prisma |
| Shell UI (sidebar, layout) | Concluído | `AppShell`, rotas `(shell)` |
| Dashboard (KPIs, gráfico) | Concluído | Dados em `src/mocks/` |
| Página Operações (upload) | Pendente | Placeholder em `/operations` |
| Página Fila de documentos | Pendente | Placeholder em `/documents` |
| API upload + OCR assíncrono | Pendente | `POST /api/upload` → `202` |
| Integração dashboard ↔ banco | Pendente | Substituir mocks por Prisma |

## Scripts disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento Next.js |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run docker:up` | `docker compose up -d --build` |
| `npm run docker:down` | `docker compose down` |
| `npm run docker:logs` | Logs dos containers (`-f`) |
| `npm run docker:ps` | Status dos serviços |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:generate` | Gera Prisma Client em `src/generated/prisma` |
| `npm run db:studio` | Prisma Studio (UI do banco) |
