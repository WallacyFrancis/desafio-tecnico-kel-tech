import type { DocumentStatus as PrismaDocumentStatus } from '@/src/generated/prisma/enums';
import type { DateRange } from '@/src/types/dashboard';
import type { DocumentStatus } from '@/src/types/document';

/** Linha bruta do banco antes do mapeamento para a UI. */
export interface DocumentRow {
  id: string;
  filename: string;
  status: PrismaDocumentStatus;
  rawText: string | null;
  extractedPatterns: unknown;
  xmlImportedAt: Date | null;
  createdAt: Date;
}

/** Parâmetros de listagem da fila de documentos. */
export interface ListDocumentsParams {
  page: number;
  limit: number;
  status?: DocumentStatus;
  q?: string;
}

/** Intervalo em dias derivado do filtro do dashboard. */
export interface DateRangeBounds {
  range: DateRange;
  startAt: Date;
  previousStartAt: Date;
  previousEndAt: Date;
}
