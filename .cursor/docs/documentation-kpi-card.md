# KpiCard

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Card KPI reutilizável para exibir uma métrica com ícone, valor e indicadores opcionais.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/ui/KpiCard/KpiCard.tsx` |
| Documentação | `.cursor/docs/documentation-kpi-card.md` |

## Responsabilidade

Apresentação de uma métrica isolada. Não busca dados — recebe tudo via props do componente pai.

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Descrição |
|------|------|-------------|-----------|
| `label` | `string` | sim | Rótulo da métrica |
| `value` | `string \| number` | sim | Valor (números formatados com `pt-BR`) |
| `icon` | `React.ReactNode` | sim | Ícone MUI |
| `iconBgColor` | `string` | sim | Fundo do quadrado do ícone |
| `trendBadge` | `string` | não | Badge de tendência (ex.: `+12%`) |
| `showSpinner` | `boolean` | não | Spinner lento (`spinSlow` ~3s) |

## Estilo e UI

- `Paper` `variant="outlined"`, `borderRadius: 16px`
- Hover com borda e sombra sutis (`#e2e8f0`) conforme `.cursorrules`
- Sem Tailwind — apenas `sx` e tema MUI

## Integração futura

Reutilizável em `/documents` para resumos de fila sem acoplar a hooks específicos.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Centralização em `.cursor/docs/` |
