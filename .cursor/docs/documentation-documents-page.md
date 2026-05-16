# DocumentsPage

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Página da fila de processamento em `/documents` — tabela com status, preview OCR, padrões extraídos e vínculo XML, alimentada por mock estático.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/components/DocumentsPage/DocumentsPage.tsx` |
| Cabeçalho | `src/components/DocumentsPage/DocumentsPageHeader.tsx` |
| Tabela | `src/components/DocumentsPage/DocumentsTable.tsx` |
| Células | `DocumentFileCell`, `ExtractedPreviewCell`, `XmlLinkCell`, `DocumentsTableActionsCell` |
| Rota | `app/(shell)/documents/page.tsx` |
| Hook | `src/hooks/useDocumentsQueue.ts` |
| Mock | `src/mocks/documentsMock.ts` |
| Tipos | `src/types/document.ts` |
| Documentação | `.cursor/docs/documentation-documents-page.md` |

## Responsabilidade

Compor a UI da fila conforme o mock DocProcessor AI. Busca client-side por `displayId` e `filename`. Não chama API — preparada para `GET /api/documents` e polling futuro.

## API e contratos

### Colunas da tabela

| Coluna | Componente |
|--------|------------|
| ID / Arquivo | `DocumentFileCell` |
| Status | `StatusChip` |
| Extraído (Preview) | `ExtractedPreviewCell` |
| Padrões Identificados | `PatternTag` (lista derivada de `extractedPatterns`) |
| Vínculo XML | `XmlLinkCell` |
| Ações | `DocumentsTableActionsCell` |

### `DocumentQueueRow`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `string` | UUID do documento |
| `displayId` | `string` | ID curto exibido (ex.: DOC-001) |
| `filename` | `string` | Nome do arquivo |
| `status` | `DocumentStatus` | PENDING, PROCESSING, COMPLETED, FAILED |
| `rawText` | `string \| null` | Preview do texto extraído |
| `extractedPatterns` | `ExtractedPatterns` | cpfs, dates, amounts, properties |
| `xmlImportedAt` | `string \| null` | ISO date se XML vinculado |

## Dependências

- `useDocumentsQueue` — dados e filtro
- `StatusChip`, `PatternTag` — `src/ui/`
- `framer-motion` — entrada da página
- `AppShell` — via layout `(shell)`

## Estados e comportamento

- Busca em tempo real filtra linhas mock
- Estado vazio quando nenhuma linha corresponde à busca
- Botões filtro, injetar XML e abrir detalhe são stubs (TODO)

## Integração futura

- `GET /api/documents` no hook com polling de status
- Modal de injeção XML e rota de detalhe `/documents/[id]`
- Filtro por status no painel do botão funil

## Referências

- [documentation-status-chip.md](./documentation-status-chip.md)
- [documentation-shell-routes.md](./documentation-shell-routes.md)
- [documentation-database-schema.md](./documentation-database-schema.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Implementação inicial (mock) |
