/**
 * Status de processamento de documento — alinhado ao enum Prisma `DocumentStatus`.
 */
export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

/**
 * Padrões extraídos via OCR — chaves JSONB em inglês (schema canônico).
 */
export interface ExtractedPatterns {
  cpfs?: string[];
  dates?: string[];
  amounts?: string[];
  properties?: string[];
}

/**
 * Linha da fila de processamento exibida na UI.
 */
export interface DocumentQueueRow {
  id: string;
  displayId: string;
  filename: string;
  status: DocumentStatus;
  rawText: string | null;
  extractedPatterns: ExtractedPatterns;
  xmlImportedAt: string | null;
}
