# StatusChip

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Badge reutilizável de status de documento para listagens — mapeia enum `DocumentStatus` para cor, ícone e label do design system.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/ui/StatusChip/StatusChip.tsx` |
| Documentação | `.cursor/docs/documentation-status-chip.md` |
| Tipos | `src/types/document.ts` |

## Responsabilidade

Renderizar chip pill com fundo 10% opacidade e borda na cor do status. Não conhece rotas nem hooks de página.

## API e contratos

| Prop | Tipo | Obrigatório | Descrição |
|------|------|-------------|-----------|
| `status` | `DocumentStatus` | sim | PENDING, PROCESSING, COMPLETED ou FAILED |

### Mapeamento visual

| Status | Cor | Ícone | Animação |
|--------|-----|-------|----------|
| COMPLETED | `statusCompleted` | CheckCircleOutlined | — |
| PROCESSING | `statusProcessing` | AutorenewOutlined | `spinSlow` no ícone + `pulseSubtle` no chip |
| PENDING | `statusPending` | AccessTimeOutlined | — |
| FAILED | `statusFailed` | CancelOutlined | — |

## Dependências

- `@mui/material/Chip`
- `designTokens` em `src/theme/theme.ts`

## Referências

- [documentation-documents-page.md](./documentation-documents-page.md)
- [documentation-theme.md](./documentation-theme.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Criação inicial |
