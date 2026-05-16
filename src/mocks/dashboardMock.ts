import type { DashboardData } from '@/src/types/dashboard';

/** Dados mock do dashboard — substituir por resposta de GET /api/dashboard. */
export const MOCK_DASHBOARD_DATA: DashboardData = {
  metrics: {
    totalDocuments: 1240,
    ocrSuccess: 1180,
    queueProcessing: 42,
    failures: 18,
    totalDocumentsTrend: '+12%',
  },
  volumeMetaLabel: 'Docs / Horas (Meta: 5.000/dia)',
  volumeSeries: [
    { label: '00h', value: 820 },
    { label: '04h', value: 1100 },
    { label: '08h', value: 1650 },
    { label: '12h', value: 1420 },
    { label: '16h', value: 1980 },
    { label: '20h', value: 1750 },
    { label: '24h', value: 1320 },
  ],
};
