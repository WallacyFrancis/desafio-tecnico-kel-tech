# useDocumentsQueue

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Hook client-side que fornece linhas da fila de documentos, busca e estados de carregamento. Fase atual: mock estático com filtro local.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/hooks/useDocumentsQueue.ts` |
| Mock | `src/mocks/documentsMock.ts` |
| Documentação | `.cursor/docs/documentation-use-documents-queue.md` |

## Responsabilidade

Expor dados da fila para `DocumentsPage`. Não renderiza UI.

## API e contratos

### Retorno

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `rows` | `DocumentQueueRow[]` | Linhas filtradas |
| `searchQuery` | `string` | Termo de busca atual |
| `setSearchQuery` | `(query: string) => void` | Atualiza busca |
| `isLoading` | `boolean` | Sempre `false` no mock |
| `error` | `string \| null` | Sempre `null` no mock |

## Integração futura

- `useEffect` com `fetch('/api/documents')`
- Polling interval para status PROCESSING/PENDING
- Parâmetros de paginação e filtro por status na query string

## Referências

- [documentation-documents-page.md](./documentation-documents-page.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Criação inicial (mock) |
