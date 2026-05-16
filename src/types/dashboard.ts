/** Intervalo de filtro de data do dashboard (futuro: query param da API). */
export type DateRange = '7d' | '30d' | '90d';

/** Métricas agregadas exibidas nos cards KPI. */
export interface DashboardMetrics {
  totalDocuments: number;
  ocrSuccess: number;
  queueProcessing: number;
  failures: number;
  totalDocumentsTrend?: string;
}

/** Ponto da série temporal do gráfico de volumetria. */
export interface VolumeDataPoint {
  label: string;
  value: number;
}

/** Payload completo do dashboard (contrato futuro: GET /api/dashboard). */
export interface DashboardData {
  metrics: DashboardMetrics;
  volumeSeries: VolumeDataPoint[];
  volumeMetaLabel: string;
}
