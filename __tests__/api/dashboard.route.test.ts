import { GET } from '@/app/api/dashboard/route';
import { buildGetRequest, parseJsonResponse } from '../support/apiRequest';
import { FIXTURE_DASHBOARD_DATA } from '../support/fixtures';
import { getRepositoryMocks, resetRepositoryMocks } from '../support/mocks/repository';

jest.mock('@/src/lib/db/documentsRepository', () => ({
  listDocuments: jest.fn(),
  getDashboardData: jest.fn(),
  parseDocumentStatusFilter: jest.fn(),
}));

const DASHBOARD_URL = 'http://localhost/api/dashboard';

describe('GET /api/dashboard', () => {
  beforeEach(() => {
    resetRepositoryMocks();
    getRepositoryMocks().getDashboardData.mockResolvedValue(FIXTURE_DASHBOARD_DATA);
  });

  it('usa range 7d por padrão', async () => {
    const response = await GET(buildGetRequest(DASHBOARD_URL));

    expect(response.status).toBe(200);
    expect(getRepositoryMocks().getDashboardData).toHaveBeenCalledWith('7d');
    const body = await parseJsonResponse<typeof FIXTURE_DASHBOARD_DATA>(response);
    expect(body.metrics.totalDocuments).toBe(42);
  });

  it('repassa range 30d e 90d', async () => {
    await GET(buildGetRequest(DASHBOARD_URL, { range: '30d' }));
    expect(getRepositoryMocks().getDashboardData).toHaveBeenLastCalledWith('30d');

    await GET(buildGetRequest(DASHBOARD_URL, { range: '90d' }));
    expect(getRepositoryMocks().getDashboardData).toHaveBeenLastCalledWith('90d');
  });

  it('faz fallback para 7d quando range é inválido', async () => {
    await GET(buildGetRequest(DASHBOARD_URL, { range: 'invalid' }));

    expect(getRepositoryMocks().getDashboardData).toHaveBeenCalledWith('7d');
  });

  it('retorna 500 quando getDashboardData lança erro', async () => {
    getRepositoryMocks().getDashboardData.mockRejectedValue(new Error('db down'));

    const response = await GET(buildGetRequest(DASHBOARD_URL));

    expect(response.status).toBe(500);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/falha ao carregar dashboard/i);
  });
});
