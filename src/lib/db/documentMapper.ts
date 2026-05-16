import type { Document } from '@/src/generated/prisma/client';
import type { DocumentQueueRow, ExtractedPatterns } from '@/src/types/document';
import type { DocumentRow } from '@/src/lib/db/types';

/**
 * Gera identificador curto exibido na UI (substitui DOC-001 do mock).
 * @param id - UUID do documento
 */
export function buildDisplayId(id: string): string {
  return `DOC-${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
}

/**
 * Converte JSONB de padrões extraídos para o tipo da camada de apresentação.
 * @param value - Valor JSONB vindo do Prisma
 */
export function parseExtractedPatterns(value: unknown): ExtractedPatterns {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const record = value as Record<string, unknown>;
  const result: ExtractedPatterns = {};

  if (Array.isArray(record.cpfs)) {
    result.cpfs = record.cpfs.filter((item): item is string => typeof item === 'string');
  }
  if (Array.isArray(record.dates)) {
    result.dates = record.dates.filter((item): item is string => typeof item === 'string');
  }
  if (Array.isArray(record.amounts)) {
    result.amounts = record.amounts.filter((item): item is string => typeof item === 'string');
  }
  if (Array.isArray(record.properties)) {
    result.properties = record.properties.filter(
      (item): item is string => typeof item === 'string',
    );
  }

  return result;
}

/**
 * Mapeia registro Prisma para linha da fila na UI.
 * @param document - Documento retornado pelo Prisma
 */
export function toDocumentQueueRow(document: Document): DocumentQueueRow {
  return {
    id: document.id,
    displayId: buildDisplayId(document.id),
    filename: document.filename,
    status: document.status,
    rawText: document.rawText,
    extractedPatterns: parseExtractedPatterns(document.extractedPatterns),
    xmlImportedAt: document.xmlImportedAt?.toISOString() ?? null,
  };
}

/**
 * Mapeia linha SQL bruta (query FTS) para linha da fila na UI.
 * @param row - Linha retornada por $queryRaw
 */
export function documentRowToQueueRow(row: DocumentRow): DocumentQueueRow {
  return {
    id: row.id,
    displayId: buildDisplayId(row.id),
    filename: row.filename,
    status: row.status,
    rawText: row.rawText,
    extractedPatterns: parseExtractedPatterns(row.extractedPatterns),
    xmlImportedAt: row.xmlImportedAt?.toISOString() ?? null,
  };
}
