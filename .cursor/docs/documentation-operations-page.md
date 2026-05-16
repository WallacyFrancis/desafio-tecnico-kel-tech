# OperationsPage

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Página de upload em `/operations` com duas zonas lado a lado: documento core (PDF/PNG) e enriquecimento XML opcional.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/components/OperationsPage/OperationsPage.tsx` |
| Cabeçalho | `src/components/OperationsPage/OperationsPageHeader.tsx` |
| Rota | `app/(shell)/operations/page.tsx` |
| Documentação | `.cursor/docs/documentation-operations-page.md` |

## Responsabilidade

Compor a UI de upload conforme o mock DocProcessor AI. Não realiza chamadas à API — apenas seleção local de arquivos via `FileDropZone`.

## Dependências

- `OperationsPageHeader` — título e subtítulo
- `FileDropZone` (duas instâncias)
- `framer-motion` — entrada com fade + slide (padrão do dashboard)
- `AppShell` / `AppSidebar` — via layout `(shell)` (sem import direto)

## Configuração das zonas

| Zona | `zoneLabel` | Limite | `accept` |
|------|-------------|--------|----------|
| Core | Documento Core (PDF/PNG) | 25 MB | `.pdf,.png,image/png,application/pdf` |
| XML | Enriquecimento (Remessa XML) | — | `.xml,application/xml,text/xml` |

## Estilo e UI

- `Grid` responsivo: empilhado em `xs`, duas colunas em `md+`
- Ícones: `CloudUploadOutlined` (core), `CodeOutlined` (XML)
- Tokens e tipografia alinhados a `.cursorrules`

## Integração futura

- Hook `useOperationsUpload` com `POST /api/upload` → `202 Accepted`
- Botão de envio e feedback de progresso
- Validação XSD do XML no servidor

## Referências

- [documentation-file-drop-zone.md](./documentation-file-drop-zone.md)
- [documentation-shell-routes.md](./documentation-shell-routes.md)
- [documentation-app-shell.md](./documentation-app-shell.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Implementação inicial (UI only) |
