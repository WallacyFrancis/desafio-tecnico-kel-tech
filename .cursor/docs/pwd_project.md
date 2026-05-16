# PWD do projeto — desafio-tecnico-kel-tech

> Gerado em: 2026-05-16  
> Raiz: `/home/wallacy/Documentos/Projetos/desafio-tecnico-kel-tech`

## Resumo

Aplicação Next.js 16 (App Router) com TypeScript, Material UI, PostgreSQL (Docker) e Prisma. O repositório concentra rotas em `app/`, UI e domínio em `src/`, serviços de OCR e extração de padrões em `src/services/`, schema e migrations em `prisma/`, e documentação/regras do Cursor em `.cursor/`.

## Árvore de diretórios

```
desafio-tecnico-kel-tech/
├── .cursor/
│   ├── docs/
│   │   ├── documentation-app-shell.md
│   │   ├── documentation-api-enrich.md
│   │   ├── documentation-api-upload.md
│   │   ├── documentation-app-sidebar.md
│   │   ├── documentation-dashboard-page.md
│   │   ├── documentation-database-schema.md
│   │   ├── documentation-docker-infrastructure.md
│   │   ├── documentation-documents-page.md
│   │   ├── documentation-file-drop-zone.md
│   │   ├── documentation-index.md
│   │   ├── documentation-kpi-card.md
│   │   ├── documentation-navigation-config.md
│   │   ├── documentation-operations-page.md
│   │   ├── documentation-pattern-tag.md
│   │   ├── documentation-placeholder-page.md
│   │   ├── documentation-processing-volume-chart.md
│   │   ├── documentation-project-overview.md
│   │   ├── documentation-shell-routes.md
│   │   ├── documentation-status-chip.md
│   │   ├── documentation-theme.md
│   │   ├── documentation-use-dashboard-data.md
│   │   ├── documentation-use-documents-queue.md
│   │   └── pwd_project.md
│   └── rules/
│       ├── backend-database-rules.mdc
│       ├── cursor-rules.mdc
│       ├── docker-infrastructure-rules.mdc
│       ├── frontend-architecture-rules.mdc
│       ├── project-pwd-generation-rule.mdc
│       ├── readme-maintenance-rule.mdc
│       └── technical-documentation-rules.mdc
├── app/
│   ├── api/
│   │   ├── enrich/
│   │   │   └── route.ts
│   │   └── upload/
│   │       └── route.ts
│   ├── (shell)/
│   │   ├── documents/page.tsx
│   │   ├── operations/page.tsx
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.tsx
├── prisma/
│   ├── migrations/
│   │   ├── 20260516141536_init_documents/migration.sql
│   │   ├── 20260516141544_add_documents_raw_text_fts/migration.sql
│   │   └── migration_lock.toml
│   └── schema.prisma
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── scripts/
│   ├── install-docker-ubuntu.sh
│   └── verify-docker-env.sh
├── src/
│   ├── components/
│   │   ├── AppShell/
│   │   │   ├── AppShell.tsx
│   │   │   ├── SidebarContext.tsx
│   │   │   └── useSidebarState.ts
│   │   ├── DashboardPage/
│   │   │   ├── DashboardPage.tsx
│   │   │   └── DashboardPageHeader.tsx
│   │   ├── DocumentsPage/
│   │   │   ├── DocumentFileCell.tsx
│   │   │   ├── DocumentsPage.tsx
│   │   │   ├── DocumentsPageHeader.tsx
│   │   │   ├── DocumentsTable.tsx
│   │   │   ├── DocumentsTableActionsCell.tsx
│   │   │   ├── ExtractedPreviewCell.tsx
│   │   │   └── XmlLinkCell.tsx
│   │   ├── OperationsPage/
│   │   │   ├── OperationsPage.tsx
│   │   │   └── OperationsPageHeader.tsx
│   │   └── PlaceholderPage/
│   │       └── PlaceholderPage.tsx
│   ├── config/
│   │   └── navigation.ts
│   ├── hooks/
│   │   ├── useDashboardData.ts
│   │   └── useDocumentsQueue.ts
│   ├── lib/
│   │   ├── db/client.ts
│   │   ├── validation/fileMagicBytes.ts
│   │   ├── validation/xmlEssentialFields.ts
│   │   └── sum.test.ts
│   ├── mocks/
│   │   ├── dashboardMock.ts
│   │   └── documentsMock.ts
│   ├── services/
│   │   ├── ocr/
│   │   │   └── processDocumentOcr.ts
│   │   ├── ocrService.ts
│   │   └── patternMatcher.ts
│   ├── theme/
│   │   ├── MuiProviders.tsx
│   │   └── theme.ts
│   ├── types/
│   │   ├── dashboard.ts
│   │   └── document.ts
│   └── ui/
│       ├── AppSidebar/AppSidebar.tsx
│       ├── FileDropZone/FileDropZone.tsx
│       ├── KpiCard/KpiCard.tsx
│       ├── PatternTag/PatternTag.tsx
│       ├── ProcessingVolumeChart/ProcessingVolumeChart.tsx
│       └── StatusChip/StatusChip.tsx
├── AGENTS.md
├── CLAUDE.md
├── Dockerfile
├── README.md
├── docker-compose.yml
├── .cursorrules
├── .dockerignore
├── .env
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── next-env.d.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── prisma.config.ts
└── tsconfig.json
```

## Diretórios principais

| Caminho | Propósito (uma linha) |
|---------|------------------------|
| `app/` | Rotas Next.js App Router, layout raiz e grupo `(shell)` com páginas do produto |
| `app/api/` | Handlers HTTP (`POST /api/upload` com OCR assíncrono; `POST /api/enrich` para XML → JSONB) |
| `app/(shell)/` | Layout com sidebar; dashboard em `/`, upload em `/operations`, fila em `/documents` |
| `src/components/` | Componentes compostos por página ou feature (`AppShell`, `DashboardPage`, `DocumentsPage`, etc.) |
| `src/ui/` | Peças de interface reutilizáveis e agnósticas de rota (`StatusChip`, `PatternTag`, `FileDropZone`, etc.) |
| `src/hooks/` | Hooks React compartilhados (`useDashboardData`, `useDocumentsQueue`) |
| `src/lib/` | Infraestrutura e utilitários (`db/client`, validação de arquivos, testes auxiliares) |
| `src/lib/db/` | Cliente Prisma singleton para acesso ao PostgreSQL |
| `src/lib/validation/` | Magic bytes (PDF/PNG) para upload e validação de XML de enriquecimento (`fast-xml-parser`) |
| `src/services/` | Lógica de servidor: OCR (`extractText`), padrões (`findPatterns`) e job `processDocumentOcr` |
| `src/services/ocr/` | Orquestração assíncrona do pipeline OCR + persistência de status |
| `src/config/` | Configuração declarativa (itens de navegação) |
| `src/mocks/` | Dados mock para desenvolvimento (dashboard, fila de documentos) |
| `src/theme/` | Tema Material UI e `MuiProviders` |
| `src/types/` | Tipos TypeScript de domínio/UI |
| `prisma/` | Schema Prisma e migrations PostgreSQL (documents, FTS) |
| `prisma/migrations/` | Histórico SQL versionado (`init_documents`, `add_documents_raw_text_fts`) |
| `public/` | SVGs e assets servidos estaticamente |
| `scripts/` | Scripts de instalação e verificação do ambiente Docker |
| `.cursor/docs/` | Documentação técnica (`documentation-*.md`) e este PWD |
| `.cursor/rules/` | Regras do Cursor para IA (frontend, backend, Docker, docs, PWD) |

## Arquivos na raiz (selecionados)

| Arquivo | Propósito (uma linha) |
|---------|------------------------|
| `package.json` | Dependências, scripts npm (`dev`, `build`, Docker, Prisma); inclui `pdf-parse`, `node-tesseract-ocr` e `fast-xml-parser` |
| `package-lock.json` | Lockfile das versões exatas das dependências npm |
| `docker-compose.yml` | Serviços `db` (PostgreSQL) e `web` (Next.js) para desenvolvimento |
| `Dockerfile` | Imagem da aplicação web com Tesseract OCR e dados em português (`tesseract-ocr-data-por`) |
| `prisma.config.ts` | Configuração do Prisma (datasource, paths) |
| `next.config.ts` | Configuração do Next.js (inclui `experimental.proxyClientMaxBodySize` para uploads maiores) |
| `tsconfig.json` | TypeScript strict e aliases de path |
| `eslint.config.mjs` | Regras ESLint do projeto |
| `postcss.config.mjs` | Pipeline PostCSS (Tailwind presente apenas como dependência de build) |
| `.cursorrules` | Tokens de design, stack e convenções para a IA |
| `.env` / `.env.example` | Variáveis de ambiente locais (`.env` no `.gitignore`; não versionar segredos) |
| `.gitignore` | Arquivos e pastas ignorados pelo Git |
| `.dockerignore` | Arquivos excluídos do contexto de build Docker |
| `README.md` | Setup, comandos e visão geral para humanos |
| `AGENTS.md` / `CLAUDE.md` | Ponteiros para regras do agente Next.js |

## Exclusões desta árvore

Conteúdo interno **não listado** na árvore acima:

- `node_modules/` — dependências npm
- `.git/` — controle de versão
- `.next/` — build e cache padrão do Next.js
- `.next-local/` — diretório de build alternativo (ex.: Docker via `NEXT_DIST_DIR`)
- `dist/`, `build/`, `coverage/` — artefatos de build e cobertura
- `src/generated/` — cliente e tipos gerados pelo `prisma generate`
- `tsconfig.tsbuildinfo` — cache incremental do TypeScript

## Documentação relacionada

- Índice técnico: [documentation-index.md](./documentation-index.md)
- Visão geral: [documentation-project-overview.md](./documentation-project-overview.md)
- Fila de documentos: [documentation-documents-page.md](./documentation-documents-page.md)
- Regra que gera este arquivo: [project-pwd-generation-rule.mdc](../rules/project-pwd-generation-rule.mdc)
