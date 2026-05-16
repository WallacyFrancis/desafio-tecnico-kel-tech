import { http, HttpResponse } from 'msw';
import {
  createDocumentQueueRow,
  FIXTURE_DASHBOARD_DATA,
  FIXTURE_DOCUMENT_ID,
} from '../fixtures';

/**
 * Handlers MSW padrão espelhando contratos das rotas da aplicação.
 */
export const defaultHandlers = [
  http.get('/api/dashboard', ({ request }) => {
    const url = new URL(request.url);
    const range = url.searchParams.get('range') ?? '7d';
    return HttpResponse.json({
      ...FIXTURE_DASHBOARD_DATA,
      volumeMetaLabel: `Docs / Horas (últimos ${range})`,
    });
  }),

  http.get('/api/documents', ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q');

    if (q === 'error') {
      return HttpResponse.json({ error: 'Falha ao listar documentos' }, { status: 500 });
    }

    return HttpResponse.json([
      createDocumentQueueRow({
        filename: q ? `search-${q}.pdf` : 'nota-fiscal.pdf',
      }),
    ]);
  }),

  http.post('/api/upload', async () => {
    return HttpResponse.json({ documentId: FIXTURE_DOCUMENT_ID }, { status: 202 });
  }),

  http.post('/api/enrich', async () => {
    return HttpResponse.json({ documentId: FIXTURE_DOCUMENT_ID, status: 'COMPLETED' });
  }),
];
