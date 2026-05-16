# Shell routes (app/(shell))

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Grupo de rotas Next.js que compartilham o layout com sidebar (`AppShell`). Abriga dashboard, operações (upload) e fila de documentos.

## Localização

| Item | Caminho |
|------|---------|
| Layout | `app/(shell)/layout.tsx` |
| Dashboard | `app/(shell)/page.tsx` → `/` |
| Operações | `app/(shell)/operations/page.tsx` → `/operations` |
| Documentos | `app/(shell)/documents/page.tsx` → `/documents` |
| Documentação | `.cursor/docs/documentation-shell-routes.md` |

## Responsabilidade

- `layout.tsx`: apenas envolve `children` com `<AppShell>`.
- Cada `page.tsx` deve ser **fino** — importar componente de `src/components/`.

## Rotas

| URL | page.tsx | Componente principal | Status |
|-----|----------|----------------------|--------|
| `/` | `page.tsx` | `DashboardPage` | Implementado (mock) |
| `/operations` | `operations/page.tsx` | `OperationsPage` | Implementado (UI only) |
| `/documents` | `documents/page.tsx` | `DocumentsPage` | Implementado (mock) |

## Dependências

- [documentation-app-shell.md](./documentation-app-shell.md)
- [documentation-navigation-config.md](./documentation-navigation-config.md)

## Integração futura

- `/operations`: integrar `POST /api/upload` e hook de envio (UI drag-and-drop já implementada).
- `/documents`: integrar `GET /api/documents`, polling de status e detalhe do documento.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
