import type { DashboardData } from '@/src/types/dashboard';
import type { DocumentQueueRow } from '@/src/types/document';

/** UUID fixo para testes determinísticos. */
export const FIXTURE_DOCUMENT_ID = '550e8400-e29b-41d4-a716-446655440000';

/** Buffer mínimo com assinatura PDF válida. */
export const PDF_BUFFER = Buffer.from('%PDF-1.4\n');

/** Buffer mínimo com assinatura PNG válida. */
export const PNG_BUFFER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

/** XML de enriquecimento com todos os campos essenciais. */
export const VALID_XML_STRING = `<?xml version="1.0" encoding="UTF-8"?>
<enriquecimento>
  <cliente_id>cliente-001</cliente_id>
  <categoria>fatura</categoria>
  <valor_total>1500.00</valor_total>
</enriquecimento>`;

/** XML válido sintaticamente, porém sem campos obrigatórios. */
export const INCOMPLETE_XML_STRING = `<?xml version="1.0"?><root><foo>bar</foo></root>`;

/**
 * Cria um File a partir de buffer para simular upload multipart.
 * @param buffer - Conteúdo binário do arquivo
 * @param filename - Nome do arquivo
 * @param mimeType - Tipo MIME declarado
 */
export function createFileFromBuffer(
  buffer: Buffer,
  filename: string,
  mimeType: string,
): File {
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  return new File([blob], filename, { type: mimeType });
}

/**
 * Linha da fila de documentos para testes de UI e API.
 * @param overrides - Campos parciais para sobrescrever defaults
 */
export function createDocumentQueueRow(
  overrides: Partial<DocumentQueueRow> = {},
): DocumentQueueRow {
  return {
    id: FIXTURE_DOCUMENT_ID,
    displayId: FIXTURE_DOCUMENT_ID.slice(0, 8).toUpperCase(),
    filename: 'nota-fiscal.pdf',
    status: 'PENDING',
    rawText: null,
    extractedPatterns: {},
    xmlImportedAt: null,
    ...overrides,
  };
}

/** Payload padrão do dashboard para MSW e asserts. */
export const FIXTURE_DASHBOARD_DATA: DashboardData = {
  metrics: {
    totalDocuments: 42,
    ocrSuccess: 30,
    queueProcessing: 8,
    failures: 4,
    totalDocumentsTrend: '+12%',
  },
  volumeSeries: [
    { label: '00h', value: 2 },
    { label: '04h', value: 5 },
    { label: '08h', value: 12 },
    { label: '12h', value: 8 },
    { label: '16h', value: 6 },
    { label: '20h', value: 4 },
    { label: '24h', value: 5 },
  ],
  volumeMetaLabel: 'Docs / Horas (últimos 7 dias)',
};
