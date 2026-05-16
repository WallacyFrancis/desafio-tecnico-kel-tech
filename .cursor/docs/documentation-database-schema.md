# Database schema (Prisma)

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Modelo canônico de documentos processados no PostgreSQL, com status enum, JSONB para padrões extraídos e índice GIN; full-text em `raw_text` via migration SQL.

## Localização

| Item | Caminho |
|------|---------|
| Schema | `prisma/schema.prisma` |
| Migrations | `prisma/migrations/` |
| Cliente gerado | `src/generated/prisma` (não versionado) |
| Acesso | `src/lib/db/client.ts` |
| Regra detalhada | `.cursor/rules/backend-database-rules.mdc` |
| Documentação | `.cursor/docs/documentation-database-schema.md` |

## Responsabilidade

Persistir metadados e resultados de OCR/enriquecimento por documento.

## API e contratos

### Enum `DocumentStatus`

| Valor | Uso |
|-------|-----|
| `PENDING` | Aguardando processamento |
| `PROCESSING` | Em OCR/enriquecimento |
| `COMPLETED` | Sucesso |
| `FAILED` | Erro irrecuperável |

### Model `Document`

| Campo | Tipo DB | Descrição |
|-------|---------|-----------|
| `id` | UUID | PK |
| `filename` | VARCHAR(512) | Nome original |
| `status` | enum | Default `PENDING` |
| `rawText` | text | Texto OCR (`raw_text`) |
| `extractedPatterns` | JSONB | Padrões regex (GIN) |
| `xmlData` | JSONB opcional | Dados XML importados |
| `xmlImportedAt` | timestamptz opcional | Data importação XML |
| `createdAt` | timestamptz | Criação |

### Índices

- `idx_documents_status` — filtro por status
- `idx_documents_created_at` — ordenação DESC
- `idx_documents_extracted_patterns` — GIN em JSONB
- FTS em `raw_text` — migration `add_documents_raw_text_fts`

## Fluxo

1. `npm run db:migrate` com `DATABASE_URL` apontando para o Postgres.
2. `npm run db:generate` regenera client em `src/generated/prisma`.

## Integração futura

- Rotas `app/api/documents/**` para CRUD, upload e polling de status.
- Workers/jobs assíncronos atualizando `status` e `rawText`.

## Referências

- [documentation-docker-infrastructure.md](./documentation-docker-infrastructure.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
