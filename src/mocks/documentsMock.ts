import type { DocumentQueueRow } from '@/src/types/document';

/**
 * Dados mock da fila de processamento — espelham o design de referência.
 */
export const MOCK_DOCUMENTS_QUEUE: DocumentQueueRow[] = [
  {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    displayId: 'DOC-001',
    filename: 'fatura_servicos_abril.pdf',
    status: 'COMPLETED',
    rawText: 'VALOR TOTAL: R$ 1.250,50 | VENCIMENTO: 15/04/2026 | CPF: 123.456.789-00',
    extractedPatterns: {
      dates: ['15/04/2026'],
      amounts: ['R$ 1.250,50'],
      cpfs: ['123.456.789-00'],
    },
    xmlImportedAt: '2026-05-10T14:30:00.000Z',
  },
  {
    id: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    displayId: 'DOC-002',
    filename: 'nota_fiscal_scan.png',
    status: 'PROCESSING',
    rawText: 'Processando OCR... aguarde conclusão da extração de campos.',
    extractedPatterns: {},
    xmlImportedAt: null,
  },
  {
    id: 'c3d4e5f6-a7b8-9012-cdef-123456789012',
    displayId: 'DOC-003',
    filename: 'contrato_locacao.pdf',
    status: 'PENDING',
    rawText: null,
    extractedPatterns: {},
    xmlImportedAt: null,
  },
  {
    id: 'd4e5f6a7-b8c9-0123-def0-234567890123',
    displayId: 'DOC-004',
    filename: 'recibo_pagamento_corrompido.pdf',
    status: 'FAILED',
    rawText: '--- ERRO NA LEITURA ---',
    extractedPatterns: {},
    xmlImportedAt: null,
  },
  {
    id: 'e5f6a7b8-c9d0-1234-ef01-345678901234',
    displayId: 'DOC-005',
    filename: 'extrato_bancario_marco.png',
    status: 'COMPLETED',
    rawText: 'SALDO: R$ 8.432,10 | DATA: 28/03/2026',
    extractedPatterns: {
      dates: ['28/03/2026'],
      amounts: ['R$ 8.432,10'],
    },
    xmlImportedAt: null,
  },
  {
    id: 'f6a7b8c9-d0e1-2345-f012-456789012345',
    displayId: 'DOC-006',
    filename: 'remessa_enriquecimento.xml',
    status: 'COMPLETED',
    rawText: '<?xml version="1.0" encoding="UTF-8"?><remessa><imovel id="IM-42"/></remessa>',
    extractedPatterns: {
      properties: ['IMOVEL'],
    },
    xmlImportedAt: '2026-05-12T09:15:00.000Z',
  },
];
