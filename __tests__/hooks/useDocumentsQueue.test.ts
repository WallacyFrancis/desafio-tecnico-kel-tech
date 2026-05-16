import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useDocumentsQueue } from '@/src/hooks/useDocumentsQueue';
import { createDocumentQueueRow } from '../support/fixtures';
import { server } from '../support/msw/server';

describe('useDocumentsQueue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('carrega linhas da fila na montagem', async () => {
    const { result } = renderHook(() => useDocumentsQueue());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.rows).toHaveLength(1);
    expect(result.current.rows[0].filename).toBe('nota-fiscal.pdf');
    expect(result.current.error).toBeNull();
  });

  it('aplica debounce de 300ms na busca textual', async () => {
    const requestedUrls: string[] = [];

    server.use(
      http.get('/api/documents', ({ request }) => {
        requestedUrls.push(request.url);
        return HttpResponse.json([createDocumentQueueRow()]);
      }),
    );

    const { result } = renderHook(() => useDocumentsQueue());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const initialRequestCount = requestedUrls.length;

    act(() => {
      result.current.setSearchQuery('fatura');
    });

    act(() => {
      jest.advanceTimersByTime(299);
    });

    expect(requestedUrls.length).toBe(initialRequestCount);

    act(() => {
      jest.advanceTimersByTime(1);
    });

    await waitFor(() => {
      expect(requestedUrls.some((url) => url.includes('q=fatura'))).toBe(true);
    });
  });

  it('faz polling a cada 3s enquanto houver documentos PENDING ou PROCESSING', async () => {
    let callCount = 0;

    server.use(
      http.get('/api/documents', () => {
        callCount += 1;
        if (callCount <= 2) {
          return HttpResponse.json([
            createDocumentQueueRow({ status: 'PENDING' }),
          ]);
        }
        return HttpResponse.json([
          createDocumentQueueRow({ status: 'COMPLETED' }),
        ]);
      }),
    );

    const { result } = renderHook(() => useDocumentsQueue());

    await waitFor(() => {
      expect(result.current.rows[0]?.status).toBe('PENDING');
    });

    const countBeforePoll = callCount;

    await act(async () => {
      jest.advanceTimersByTime(3000);
    });

    await waitFor(() => {
      expect(callCount).toBeGreaterThan(countBeforePoll);
    });
  });

  it('ignora resposta obsoleta quando uma busca mais recente já foi disparada', async () => {
    let resolveFirst: (() => void) | undefined;
    const firstFetchGate = new Promise<void>((resolve) => {
      resolveFirst = resolve;
    });
    let callCount = 0;

    server.use(
      http.get('/api/documents', async ({ request }) => {
        callCount += 1;
        const url = new URL(request.url);

        if (url.searchParams.get('q') === 'lenta') {
          await firstFetchGate;
          return HttpResponse.json([createDocumentQueueRow({ filename: 'antiga.pdf' })]);
        }

        return HttpResponse.json([createDocumentQueueRow({ filename: 'nova.pdf' })]);
      }),
    );

    const { result } = renderHook(() => useDocumentsQueue());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.setSearchQuery('lenta');
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    act(() => {
      result.current.setSearchQuery('rapida');
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    await waitFor(() => {
      expect(result.current.rows[0]?.filename).toBe('nova.pdf');
    });

    resolveFirst?.();

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.rows[0]?.filename).toBe('nova.pdf');
  });
});
