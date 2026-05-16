# AppShell

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Layout shell compartilhado pelas rotas autenticadas (`/`, `/operations`, `/documents`). Orquestra sidebar fixa (desktop), drawer temporário (mobile) e área de conteúdo principal.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/components/AppShell/AppShell.tsx` |
| Hooks / contexto | `useSidebarState.ts`, `SidebarContext.tsx` |
| Documentação | `.cursor/docs/documentation-app-shell.md` |
| Layout que o usa | `app/(shell)/layout.tsx` |

## Responsabilidade

- Envolver páginas do grupo `(shell)` com navegação lateral e área `main`.
- Gerenciar colapso da sidebar (desktop) e drawer (mobile).
- **Não** define itens de menu (delegado a `AppSidebar` + `navigation.ts`).

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Descrição |
|------|------|-------------|-----------|
| `children` | `React.ReactNode` | sim | Conteúdo da rota atual |

## Dependências

- `AppSidebar` (`src/ui/AppSidebar/`)
- `useSidebarState`, `SidebarProvider` (mesma pasta)
- Tokens de largura: `SIDEBAR_WIDTH_*` em `src/theme/theme.ts`

## Estados e comportamento

| Contexto | Comportamento |
|----------|---------------|
| Desktop (`md+`) | Sidebar fixa; toggle expande (256px) ou recolhe (72px) |
| Mobile | Sidebar em `Drawer`; botão menu no topo do conteúdo |
| Persistência | Chave `docprocessor-sidebar-collapsed` no `localStorage` |
| Hidratação | Inicia expandido até ler `localStorage` (evita mismatch SSR) |

## Referências

- [documentation-app-sidebar.md](./documentation-app-sidebar.md)
- [documentation-shell-routes.md](./documentation-shell-routes.md)

## Integração futura

- Autenticação pode injetar dados do usuário no rodapé da sidebar via props/context.
- Breadcrumbs ou header global podem ser adicionados na área `main` sem alterar rotas.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Centralização em `.cursor/docs/` |
