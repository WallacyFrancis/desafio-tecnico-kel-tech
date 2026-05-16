import { GET } from '@/app/api/documents/route';
import { buildGetRequest, parseJsonResponse } from '../support/apiRequest';
import { createDocumentQueueRow } from '../support/fixtures';
import { getRepositoryMocks, resetRepositoryMocks } from '../support/mocks/repository';

jest.mock('@/src/lib/db/documentsRepository', () => {
  const actual = jest.requireActual<typeof import('@/src/lib/db/documentsRepository')>(
    '@/src/lib/db/documentsRepository',
  );
  return {
    listDocuments: jest.fn(),
    getDashboardData: jest.fn(),
    parseDocumentStatusFilter: actual.parseDocumentStatusFilter,
  };
});

const DOCUMENTS_URL = 'http://localhost/api/documents';

describe('GET /api/documents', () => {
  beforeEach(() => {
    resetRepositoryMocks();
    getRepositoryMocks().listDocuments.mockResolvedValue([createDocumentQueueRow()]);
  });

  it('lista documentos com paginação padrão', async () => {
    const response = await GET(buildGetRequest(DOCUMENTS_URL));

    expect(response.status).toBe(200);
    const body = await parseJsonResponse<unknown[]>(response);
    expect(body).toHaveLength(1);
    expect(getRepositoryMocks().listDocuments).toHaveBeenCalledWith({
      page: 1,
      limit: 50,
      status: undefined,
      q: undefined,
    });
  });

  it('repassa page, limit, status e q corretamente', async () => {
    await GET(
      buildGetRequest(DOCUMENTS_URL, {
        page: '2',
        limit: '200',
        status: 'COMPLETED',
        q: 'fatura',
      }),
    );

    expect(getRepositoryMocks().listDocuments).toHaveBeenCalledWith({
      page: 2,
      limit: 100,
      status: 'COMPLETED',
      q: 'fatura',
    });
  });

  it('retorna 500 quando listDocuments lança erro', async () => {
    getRepositoryMocks().listDocuments.mockRejectedValue(new Error('db down'));

    const response = await GET(buildGetRequest(DOCUMENTS_URL));

    expect(response.status).toBe(500);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/falha ao listar/i);
  });
});
