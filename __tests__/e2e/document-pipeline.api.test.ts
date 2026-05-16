import { GET as getDashboard } from '@/app/api/dashboard/route';
import { GET as getDocuments } from '@/app/api/documents/route';
import { POST as postEnrich } from '@/app/api/enrich/route';
import { POST as postUpload } from '@/app/api/upload/route';
import { processDocumentOcr } from '@/src/services/ocr/processDocumentOcr';
import {
  buildGetRequest,
  buildMultipartRequest,
  parseJsonResponse,
} from '../support/apiRequest';
import {
  createDocumentQueueRow,
  createFileFromBuffer,
  FIXTURE_DASHBOARD_DATA,
  FIXTURE_DOCUMENT_ID,
  PDF_BUFFER,
  VALID_XML_STRING,
} from '../support/fixtures';
import { getPrismaDocumentMocks, resetPrismaMocks } from '../support/mocks/prisma';
import { getRepositoryMocks, resetRepositoryMocks } from '../support/mocks/repository';

jest.mock('@/src/lib/db/client', () => ({
  prisma: {
    document: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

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

jest.mock('@/src/services/ocr/processDocumentOcr', () => ({
  processDocumentOcr: jest.fn().mockResolvedValue(undefined),
}));

/**
 * Jornada integrada: upload → listagem → enrich → listagem pós-enriquecimento.
 */
describe('document pipeline (API)', () => {
  beforeEach(() => {
    resetPrismaMocks();
    resetRepositoryMocks();
    jest.mocked(processDocumentOcr).mockClear();
  });

  it('propaga documentId e status ao longo das quatro rotas', async () => {
    getPrismaDocumentMocks().create.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      filename: 'pipeline.pdf',
      status: 'PENDING',
    });

    const uploadFile = createFileFromBuffer(PDF_BUFFER, 'pipeline.pdf', 'application/pdf');
    const uploadResponse = await postUpload(
      buildMultipartRequest('http://localhost/api/upload', { file: uploadFile }),
    );

    expect(uploadResponse.status).toBe(202);
    const uploadBody = await parseJsonResponse<{ documentId: string }>(uploadResponse);
    expect(uploadBody.documentId).toBe(FIXTURE_DOCUMENT_ID);

    getRepositoryMocks().listDocuments.mockResolvedValueOnce([
      createDocumentQueueRow({
        id: FIXTURE_DOCUMENT_ID,
        filename: 'pipeline.pdf',
        status: 'PENDING',
      }),
    ]);

    const listPendingResponse = await getDocuments(buildGetRequest('http://localhost/api/documents'));
    const pendingRows = await parseJsonResponse<ReturnType<typeof createDocumentQueueRow>[]>(
      listPendingResponse,
    );
    expect(pendingRows[0].status).toBe('PENDING');
    expect(pendingRows[0].xmlImportedAt).toBeNull();

    getPrismaDocumentMocks().findUnique.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      filename: 'pipeline.pdf',
      status: 'PENDING',
    });
    getPrismaDocumentMocks().update.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      status: 'COMPLETED',
    });

    const xmlFile = createFileFromBuffer(
      Buffer.from(VALID_XML_STRING),
      'enriquecimento.xml',
      'application/xml',
    );
    const enrichResponse = await postEnrich(
      buildMultipartRequest('http://localhost/api/enrich', {
        documentId: FIXTURE_DOCUMENT_ID,
        file: xmlFile,
      }),
    );

    expect(enrichResponse.status).toBe(200);
    const enrichBody = await parseJsonResponse<{ status: string }>(enrichResponse);
    expect(enrichBody.status).toBe('COMPLETED');

    getRepositoryMocks().listDocuments.mockResolvedValueOnce([
      createDocumentQueueRow({
        id: FIXTURE_DOCUMENT_ID,
        filename: 'pipeline.pdf',
        status: 'COMPLETED',
        xmlImportedAt: '2026-05-16T12:00:00.000Z',
      }),
    ]);

    const listCompletedResponse = await getDocuments(
      buildGetRequest('http://localhost/api/documents'),
    );
    const completedRows = await parseJsonResponse<ReturnType<typeof createDocumentQueueRow>[]>(
      listCompletedResponse,
    );
    expect(completedRows[0].status).toBe('COMPLETED');
    expect(completedRows[0].xmlImportedAt).not.toBeNull();

    getRepositoryMocks().getDashboardData.mockResolvedValue(FIXTURE_DASHBOARD_DATA);
    const dashboardResponse = await getDashboard(buildGetRequest('http://localhost/api/dashboard'));
    expect(dashboardResponse.status).toBe(200);
    const dashboardBody = await parseJsonResponse<typeof FIXTURE_DASHBOARD_DATA>(dashboardResponse);
    expect(dashboardBody.metrics.totalDocuments).toBeGreaterThan(0);

    expect(processDocumentOcr).toHaveBeenCalledTimes(1);
  });
});
