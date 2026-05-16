import { POST } from '@/app/api/upload/route';
import { processDocumentOcr } from '@/src/services/ocr/processDocumentOcr';
import {
  buildJsonPostRequest,
  buildMultipartRequest,
  parseJsonResponse,
} from '../support/apiRequest';
import {
  createFileFromBuffer,
  FIXTURE_DOCUMENT_ID,
  PDF_BUFFER,
  PNG_BUFFER,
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

jest.mock('@/src/services/ocr/processDocumentOcr', () => ({
  processDocumentOcr: jest.fn().mockResolvedValue(undefined),
}));

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const UPLOAD_URL = 'http://localhost/api/upload';

describe('POST /api/upload', () => {
  beforeEach(() => {
    resetPrismaMocks();
    jest.mocked(processDocumentOcr).mockClear();
    getPrismaDocumentMocks().create.mockResolvedValue({
      id: FIXTURE_DOCUMENT_ID,
      filename: 'nota.pdf',
      status: 'PENDING',
    });
  });

  it('retorna 400 quando Content-Type não é multipart', async () => {
    const response = await POST(buildJsonPostRequest(UPLOAD_URL, '{}'));

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/multipart/i);
  });

  it('retorna 400 quando campo file está ausente', async () => {
    const formData = new FormData();
    const request = buildMultipartRequest(UPLOAD_URL, Object.fromEntries(formData.entries()));

    const response = await POST(request);

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/obrigatório/i);
  });

  it('retorna 413 quando arquivo excede 25 MB', async () => {
    const largeBuffer = Buffer.alloc(MAX_FILE_SIZE_BYTES + 1, 0x25);
    largeBuffer.write('%PDF', 0);
    const file = createFileFromBuffer(largeBuffer, 'grande.pdf', 'application/pdf');

    const response = await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(response.status).toBe(413);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/25 MB/i);
  });

  it('retorna 400 quando magic bytes são inválidos', async () => {
    const file = createFileFromBuffer(Buffer.from('conteudo-invalido'), 'fake.pdf', 'application/pdf');

    const response = await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(response.status).toBe(400);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/não suportado|corrompido/i);
  });

  it('retorna 202 e documentId para PDF válido', async () => {
    const file = createFileFromBuffer(PDF_BUFFER, 'nota.pdf', 'application/pdf');

    const response = await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(response.status).toBe(202);
    const body = await parseJsonResponse<{ documentId: string }>(response);
    expect(body.documentId).toBe(FIXTURE_DOCUMENT_ID);
    expect(getPrismaDocumentMocks().create).toHaveBeenCalledWith({
      data: { filename: 'nota.pdf', status: 'PENDING' },
    });
  });

  it('retorna 202 e documentId para PNG válido', async () => {
    const file = createFileFromBuffer(PNG_BUFFER, 'scan.png', 'image/png');

    const response = await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(response.status).toBe(202);
    const body = await parseJsonResponse<{ documentId: string }>(response);
    expect(body.documentId).toBe(FIXTURE_DOCUMENT_ID);
  });

  it('dispara processDocumentOcr em background sem bloquear a resposta', async () => {
    const file = createFileFromBuffer(PDF_BUFFER, 'nota.pdf', 'application/pdf');

    await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(processDocumentOcr).toHaveBeenCalledWith(
      FIXTURE_DOCUMENT_ID,
      expect.any(Buffer),
      'application/pdf',
    );
  });

  it('retorna 500 quando prisma.document.create falha', async () => {
    getPrismaDocumentMocks().create.mockRejectedValue(new Error('db down'));
    const file = createFileFromBuffer(PDF_BUFFER, 'nota.pdf', 'application/pdf');

    const response = await POST(buildMultipartRequest(UPLOAD_URL, { file }));

    expect(response.status).toBe(500);
    const body = await parseJsonResponse<{ error: string }>(response);
    expect(body.error).toMatch(/falha interna/i);
  });
});
