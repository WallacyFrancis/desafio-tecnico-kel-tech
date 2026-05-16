'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DashboardData, DateRange } from '@/src/types/dashboard';

const EMPTY_DASHBOARD_DATA: DashboardData = {
  metrics: {
    totalDocuments: 0,
    ocrSuccess: 0,
    queueProcessing: 0,
    failures: 0,
  },
  volumeSeries: [
    { label: '00h', value: 0 },
    { label: '04h', value: 0 },
    { label: '08h', value: 0 },
    { label: '12h', value: 0 },
    { label: '16h', value: 0 },
    { label: '20h', value: 0 },
    { label: '24h', value: 0 },
  ],
  volumeMetaLabel: 'Docs / Horas',
};

export interface UseDashboardDataResult {
  data: DashboardData;
  isLoading: boolean;
  error: string | null;
}

/**
 * Carrega métricas e volumetria do dashboard via GET /api/dashboard.
 *
 * @param range - Intervalo de filtro (default: 7d)
 * @returns Dados agregados, estado de carregamento e erro
 */
export function useDashboardData(range: DateRange = '7d'): UseDashboardDataResult {
  const [data, setData] = useState<DashboardData>(EMPTY_DASHBOARD_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/dashboard?range=${range}`);

      // Respostas 4xx/5xx: extrair mensagem do corpo quando disponível
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `Erro ao carregar dashboard (${response.status})`);
      }

      const payload = (await response.json()) as DashboardData;
      setData(payload);
      setError(null);
    } catch (fetchError: unknown) {
      const message =
        fetchError instanceof Error ? fetchError.message : 'Falha ao carregar dashboard';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return { data, isLoading, error };
}
