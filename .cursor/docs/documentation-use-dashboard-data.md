# useDashboardData

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Hook client-side que fornece dados do dashboard. Fase atual: mock estático; fase futura: consumo de `GET /api/dashboard`.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/hooks/useDashboardData.ts` |
| Mock | `src/mocks/dashboardMock.ts` |
| Tipos | `src/types/dashboard.ts` |
| Documentação | `.cursor/docs/documentation-use-dashboard-data.md` |

## Responsabilidade

Encapsular origem dos dados do dashboard, estados de carregamento e erro para a `DashboardPage`.

## API e contratos

### Parâmetros

| Nome | Tipo | Obrigatório | Default | Descrição |
|------|------|-------------|---------|-----------|
| `range` | `DateRange` | não | `'7d'` | Intervalo de filtro (reservado para API) |

### Retorno (`UseDashboardDataResult`)

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `data` | `DashboardData` | KPIs + série de volumetria |
| `isLoading` | `boolean` | Carregamento em andamento |
| `error` | `string \| null` | Mensagem de erro |

## Estados e comportamento

- Hoje: `useState` inicializado com `MOCK_DASHBOARD_DATA`; `isLoading` e `error` fixos.
- `range` aceito mas ignorado (`void range`) até o backend existir.
- TODO no código: `useEffect` com `fetch(\`/api/dashboard?range=${range}\`)`.

## Integração futura

1. Criar rota `app/api/dashboard/route.ts`.
2. Implementar fetch com cancelamento/abort em mudança de `range`.
3. Expor refetch para `DashboardPageHeader`.

## Referências

- [documentation-dashboard-page.md](./documentation-dashboard-page.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
