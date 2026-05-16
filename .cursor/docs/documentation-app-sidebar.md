# AppSidebar

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Navegação lateral reutilizável nas três páginas principais. Exibe logo, itens de menu e perfil do usuário.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/ui/AppSidebar/AppSidebar.tsx` |
| Config de itens | `src/config/navigation.ts` |
| Documentação | `.cursor/docs/documentation-app-sidebar.md` |

## Responsabilidade

Renderizar menu lateral com highlight da rota ativa e modos expandido/colapsado.

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Default | Descrição |
|------|------|-------------|---------|-----------|
| `isCollapsed` | `boolean` | sim | — | Modo ícones apenas |
| `onToggleCollapsed` | `() => void` | sim | — | Callback do botão chevron |
| `showToggle` | `boolean` | não | `true` | Exibe botão expandir/recolher |

## Dependências

- `NAV_ITEMS` de `src/config/navigation.ts`
- `usePathname()` (Next.js) para item ativo

## Estados e comportamento

- **Expandido:** labels + logo + perfil com texto.
- **Colapsado:** ícones com `Tooltip`.
- **Mobile:** renderizado dentro do `Drawer` do `AppShell` (sempre expandido).

## Referências

- [documentation-navigation-config.md](./documentation-navigation-config.md)
- [documentation-app-shell.md](./documentation-app-shell.md)

## Integração futura

- Substituir dados fixos do perfil por sessão/autenticação.
- Badges de contagem na fila (`/documents`) via props opcionais por item.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Centralização em `.cursor/docs/` |
