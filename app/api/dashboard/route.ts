import { NextRequest, NextResponse } from 'next/server';
import { getDashboardData } from '@/src/lib/db/documentsRepository';
import type { DateRange } from '@/src/types/dashboard';

const ROUTE = 'GET /api/dashboard';
const VALID_RANGES = new Set<DateRange>(['7d', '30d', '90d']);

/**
 * Retorna métricas KPI e série de volumetria agregadas do PostgreSQL.
 * @param request - Query param range: 7d | 30d | 90d (default 7d)
 * @returns Payload DashboardData ou erro 500
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const rangeParam = searchParams.get('range') ?? '7d';
    const range: DateRange = VALID_RANGES.has(rangeParam as DateRange)
      ? (rangeParam as DateRange)
      : '7d';

    const data = await getDashboardData(range);

    console.log(
      JSON.stringify({
        level: 'info',
        route: ROUTE,
        event: 'dashboard_loaded',
        range,
        totalDocuments: data.metrics.totalDocuments,
      }),
    );

    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';

    console.error(
      JSON.stringify({
        level: 'error',
        route: ROUTE,
        event: 'dashboard_load_failed',
        message,
      }),
    );

    return NextResponse.json({ error: 'Falha ao carregar dashboard' }, { status: 500 });
  }
}
