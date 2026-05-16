# ProcessingVolumeChart

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Gráfico de área (Recharts) para volumetria de processamento no dashboard.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/ui/ProcessingVolumeChart/ProcessingVolumeChart.tsx` |
| Tipos | `VolumeDataPoint` em `src/types/dashboard.ts` |
| Documentação | `.cursor/docs/documentation-processing-volume-chart.md` |

## Responsabilidade

Componente **apresentacional**: renderiza série temporal recebida por props.

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Default | Descrição |
|------|------|-------------|---------|-----------|
| `title` | `string` | não | `Volumetria de Processamento` | Título do card |
| `data` | `VolumeDataPoint[]` | sim | — | Série `{ label, value }` |
| `legendLabel` | `string` | sim | — | Texto da legenda (meta diária) |

## Estados e comportamento

- Gradiente roxo sob a linha (`#4f46e5`).
- Eixo Y em múltiplos de 550 com base no máximo da série.
- Tooltip formatado em `pt-BR`.
- `ResponsiveContainer` com altura fixa (280px) para evitar warning de dimensões no build/SSR.

## Dados e integrações

Mapear resposta de `GET /api/dashboard` para `VolumeDataPoint[]` no hook `useDashboardData` — este componente não altera.

## Referências

- [documentation-dashboard-page.md](./documentation-dashboard-page.md)
- [documentation-use-dashboard-data.md](./documentation-use-dashboard-data.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Centralização em `.cursor/docs/` |
