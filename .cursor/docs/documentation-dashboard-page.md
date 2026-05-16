# DashboardPage

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Tela inicial "Visão do Gestor": cabeçalho, grid de KPIs e gráfico de volumetria de processamento.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/components/DashboardPage/DashboardPage.tsx` |
| Subcomponente | `DashboardPageHeader.tsx` |
| Rota | `app/(shell)/page.tsx` |
| Documentação | `.cursor/docs/documentation-dashboard-page.md` |

## Responsabilidade

Compor a página do dashboard consumindo dados via hook e delegando visualização a componentes UI.

## Dependências

| Artefato | Função |
|----------|--------|
| `DashboardPageHeader` | Título, subtítulo, botões de filtro e exportação |
| `KpiCard` | Cards de métricas |
| `ProcessingVolumeChart` | Gráfico de área (Recharts) |
| `useDashboardData` | Fornece `DashboardData` |
| `dashboardMock.ts` | Valores estáticos (fase atual) |
| `dashboard.ts` (types) | Contrato de tipos |

## Dados e integrações

Fase atual: mock estático via `useDashboardData`. Ver [documentation-use-dashboard-data.md](./documentation-use-dashboard-data.md).

### Integração API futura

1. Implementar `GET /api/dashboard?range=7d` retornando `DashboardData`.
2. Em `useDashboardData`, substituir mock por `fetch` com estados `isLoading` / `error`.
3. Conectar `DashboardPageHeader.onDateFilterClick` para alterar `range` e refetch.
4. Conectar `onExportClick` para `GET /api/dashboard/export`.

## Estados e comportamento

Entrada com `framer-motion` (`opacity` + `y: 10`) conforme design system.

## Referências

- [documentation-kpi-card.md](./documentation-kpi-card.md)
- [documentation-processing-volume-chart.md](./documentation-processing-volume-chart.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Centralização em `.cursor/docs/` |
