# Theme (MUI)

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Tema Material UI centralizado com tokens do design system (`.cursorrules`) e provider global da aplicação.

## Localização

| Item | Caminho |
|------|---------|
| Tema e tokens | `src/theme/theme.ts` |
| Provider | `src/theme/MuiProviders.tsx` |
| Uso no root | `app/layout.tsx` |
| Documentação | `.cursor/docs/documentation-theme.md` |

## Responsabilidade

- Exportar `appTheme`, `designTokens` e constantes de layout da sidebar.
- Envolver a árvore React com `ThemeProvider` + `CssBaseline`.

## Tokens principais (`designTokens`)

| Token | Valor | Uso |
|-------|-------|-----|
| `primary` | `#4f46e5` | Ações, gráficos |
| `backgroundBase` | `#f8fafc` | Fundo da app |
| `surface` | `#ffffff` | Cards |
| `textNeutralDark` | `#0f172a` | Títulos |
| `textNeutralLight` | `#64748b` | Corpo |
| `statusCompleted` | `#10b981` | Chip concluído |
| `statusFailed` | `#f43f5e` | Chip falha |
| `statusPending` | `#f59e0b` | Chip pendente |
| `statusEnrichment` | `#7c3aed` | Chip enriquecimento |
| `borderSubtle` | `#e2e8f0` | Bordas de cards |
| `sidebarBg` | `#0f172a` | Fundo sidebar |

## Constantes de layout

| Nome | Valor |
|------|-------|
| `SIDEBAR_WIDTH_EXPANDED` | 256px |
| `SIDEBAR_WIDTH_COLLAPSED` | 72px |

## Estilo e UI

- Tipografia: Inter (títulos e corpo); JetBrains Mono para badges/dados via overrides no tema.
- **Proibido Tailwind** — consumir tokens via `sx` ou `theme`.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
