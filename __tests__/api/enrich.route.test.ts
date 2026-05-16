import { POST } from '@/app/api/enrich/route';
import {
  buildJsonPostRequest,
  buildMultipartRequest,
  parseJsonResponse,
} from '../support/apiRequest';
import {
  createFileFromBuffer,
  FIXTURE_DOCUMENT_ID,
  INCOMPLETE_XML_STRING,
  VALID_XML_STRING,
} from '../support/fixtures';
import { getPrismaDocumentMocks, resetPrismaMocks } from '../support/mocks/prisma';

jest.mock('@/src/lib/db/client', () => ({
  prisma: {
    document: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const ENRICH_URL = 'http://localhost/api/enrich';

describe('POST /api/enrich', () => {
  beforeEach(() => {
    resetPrismaMocks();
    getPrismaDocumentMocks().findUnique.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      filename: 'nota.pdf',
      status: 'PENDING',
    });
    getPrismaDocumentMocks().update.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      status: 'COMPLETED',
    });
  });

  it('retorna 400 quando Content-Type não é multipart', async () => {
    const response = await POST(buildJsonPostRequest(ENRICH_URL, '{}'));

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/multipart/i);
  });

  it('retorna 400 quando documentId ou file estão ausentes', async () => {
    const response = await POST(buildMultipartRequest(ENRICH_URL, {}));

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/obrigatórios/i);
  });

  it('retorna 400 quando documentId não é UUID válido', async () => {
    const file = createFileFromBuffer(Buffer.from(VALID_XML_STRING), 'data.xml', 'application/xml');

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: 'id-invalido',
        file,
      }),
    );

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/UUID/i);
  });

  it('retorna 400 quando payload não parece XML', async () => {
    const file = createFileFromBuffer(Buffer.from('texto plano'), 'data.txt', 'text/plain');

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: FIXTURE_DOCUMENT_ID,
        file,
      }),
    );

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/XML/i);
  });

  it('retorna 400 com missingFields quando XML não tem campos essenciais', async () => {
    const file = createFileFromBuffer(
      Buffer.from(INCOMPLETE_XML_STRING),
      'incompleto.xml',
      'application/xml',
    );

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: FIXTURE_DOCUMENT_ID,
        file,
      }),
    );

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string; missingFields: string[] }>(response);
    expect(body.missingFields.length).toBeGreaterThan(0);
    expect(body.error).toMatch(/campos essenciais/i);
  });

  it('retorna 404 quando documento não existe', async () => {
    getPrismaDocumentMocks().findUnique.mockResolvedValue(null);
    const file = createFileFromBuffer(Buffer.from(VALID_XML_STRING), 'data.xml', 'application/xml');

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: FIXTURE_DOCUMENT_ID,
        file,
      }),
    );

    expect(response.status).toBe(404);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/não encontrado/i);
  });

  it('retorna 200 COMPLETED quando XML é válido e documento existe', async () => {
    const file = createFileFromBuffer(Buffer.from(VALID_XML_STRING), 'data.xml', 'application/xml');

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: FIXTURE_DOCUMENT_ID,
        file,
      }),
    );

    expect(response.status).toBe(200);
    const body = await parseJsonResponse<{ documentId: string; status: string }>(response);
    expect(body.documentId).toBe(FIXTURE_DOCUMENT_ID);
    expect(body.status).toBe('COMPLETED');
    expect(getPrismaDocumentMocks().update).toHaveBeenCalled();
  });

  it('retorna 500 quando prisma.document.update falha', async () => {
    getPrismaDocumentMocks().update.mockRejectedValue(new Error('db down'));
    const file = createFileFromBuffer(Buffer.from(VALID_XML_STRING), 'data.xml', 'application/xml');

    const response = await POST(
      buildMultipartRequest(ENRICH_URL, {
        documentId: FIXTURE_DOCUMENT_ID,
        file,
      }),
    );

    expect(response.status).toBe(500);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/falha interna/i);
  });
});
