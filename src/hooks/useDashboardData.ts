'use client';

import { useState } from 'react';
import { MOCK_DASHBOARD_DATA } from '@/src/mocks/dashboardMock';
import type { DashboardData, DateRange } from '@/src/types/dashboard';

export interface UseDashboardDataResult {
  data: DashboardData;
  isLoading: boolean;
  error: string | null;
}

/**
 * Fornece dados do dashboard. Fase atual: mock estático.
 * Fase futura: fetch GET /api/dashboard?range={range}
 *
 * @param range - Intervalo de filtro (default: 7d)
 * @returns Dados, estado de carregamento e erro
 */
export function useDashboardData(range: DateRange = '7d'): UseDashboardDataResult {
  const [data] = useState<DashboardData>(MOCK_DASHBOARD_DATA);
  const [isLoading] = useState(false);
  const [error] = useState<string | null>(null);

  // TODO: useEffect com fetch(`/api/dashboard?range=${range}`) quando o backend estiver pronto
  void range;

  return { data, isLoading, error };
}
