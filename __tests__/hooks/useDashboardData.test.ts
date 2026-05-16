import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useDashboardData } from '@/src/hooks/useDashboardData';
import { FIXTURE_DASHBOARD_DATA } from '../support/fixtures';
import { server } from '../support/msw/server';

describe('useDashboardData', () => {
  it('carrega métricas com sucesso', async () => {
    const { result } = renderHook(() => useDashboardData('7d'));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.data.metrics.totalDocuments).toBe(
      FIXTURE_DASHBOARD_DATA.metrics.totalDocuments,
    );
  });

  it('expõe erro quando a API retorna 500', async () => {
    server.use(
      http.get('/api/dashboard', () =>
        HttpResponse.json({ error: 'Falha ao carregar dashboard' }, { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useDashboardData('7d'));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toMatch(/falha ao carregar dashboard/i);
  });

  it('refaz fetch ao alterar o range', async () => {
    const requestedRanges: string[] = [];

    server.use(
      http.get('/api/dashboard', ({ request }) => {
        const url = new URL(request.url);
        requestedRanges.push(url.searchParams.get('range') ?? '7d');
        return HttpResponse.json(FIXTURE_DASHBOARD_DATA);
      }),
    );

    const { result, rerender } = renderHook(({ range }) => useDashboardData(range), {
      initialProps: { range: '7d' as const },
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    rerender({ range: '30d' });

    await waitFor(() => {
      expect(requestedRanges).toContain('30d');
    });
  });
});
