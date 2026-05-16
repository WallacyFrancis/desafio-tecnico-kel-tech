import { Prisma } from '@/src/generated/prisma/client';
import { DocumentStatus as PrismaDocumentStatus } from '@/src/generated/prisma/enums';
import { prisma } from '@/src/lib/db/client';
import {
  documentRowToQueueRow,
  toDocumentQueueRow,
} from '@/src/lib/db/documentMapper';
import type { DateRangeBounds, ListDocumentsParams } from '@/src/lib/db/types';
import type { DocumentRow } from '@/src/lib/db/types';
import type {
  DashboardData,
  DashboardMetrics,
  DateRange,
  VolumeDataPoint,
} from '@/src/types/dashboard';
import type { DocumentQueueRow, DocumentStatus } from '@/src/types/document';

const VOLUME_BUCKET_LABELS = ['00h', '04h', '08h', '12h', '16h', '20h', '24h'] as const;
const RANGE_DAYS: Record<DateRange, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

const VALID_STATUSES = new Set<string>([
  PrismaDocumentStatus.PENDING,
  PrismaDocumentStatus.PROCESSING,
  PrismaDocumentStatus.COMPLETED,
  PrismaDocumentStatus.FAILED,
]);

/**
 * Calcula limites de data para o filtro do dashboard e tendência.
 * @param range - Intervalo solicitado (7d, 30d, 90d)
 */
export function resolveDateRangeBounds(range: DateRange): DateRangeBounds {
  const days = RANGE_DAYS[range];
  const now = new Date();
  const startAt = new Date(now);
  startAt.setDate(startAt.getDate() - days);

  const previousEndAt = new Date(startAt);
  const previousStartAt = new Date(startAt);
  previousStartAt.setDate(previousStartAt.getDate() - days);

  return { range, startAt, previousStartAt, previousEndAt };
}

/**
 * Rótulo do gráfico de volumetria conforme o intervalo selecionado.
 * @param range - Intervalo do dashboard
 */
export function buildVolumeMetaLabel(range: DateRange): string {
  const labels: Record<DateRange, string> = {
    '7d': 'Docs / Horas (últimos 7 dias)',
    '30d': 'Docs / Horas (últimos 30 dias)',
    '90d': 'Docs / Horas (últimos 90 dias)',
  };
  return labels[range];
}

/**
 * Formata variação percentual entre dois totais para o badge de tendência.
 * @param current - Total do período atual
 * @param previous - Total do período anterior
 */
function formatTrendPercent(current: number, previous: number): string | undefined {
  if (previous === 0) {
    return current > 0 ? '+100%' : undefined;
  }

  const delta = ((current - previous) / previous) * 100;
  const rounded = Math.round(delta);
  if (rounded === 0) {
    return '0%';
  }

  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

/**
 * Lista documentos com paginação, filtro de status e busca textual (FTS + filename/id).
 * @param params - page, limit, status opcional, q opcional
 */
export async function listDocuments(params: ListDocumentsParams): Promise<DocumentQueueRow[]> {
  const { page, limit, status, q } = params;
  const skip = (page - 1) * limit;
  const trimmedQuery = q?.trim();

  if (trimmedQuery) {
    const likePattern = `%${trimmedQuery}%`;
    const statusFilter = status
      ? Prisma.sql`AND d.status = ${status}::"DocumentStatus"`
      : Prisma.empty;

    const rows = await prisma.$queryRaw<DocumentRow[]>`
      SELECT
        d.id,
        d.filename,
        d.status,
        d.raw_text AS "rawText",
        d.extracted_patterns AS "extractedPatterns",
        d.xml_imported_at AS "xmlImportedAt",
        d.created_at AS "createdAt"
      FROM documents d
      WHERE (
        to_tsvector('portuguese', COALESCE(d.raw_text, ''))
          @@ plainto_tsquery('portuguese', ${trimmedQuery})
        OR d.filename ILIKE ${likePattern}
        OR d.id::text ILIKE ${likePattern}
        OR REPLACE(d.id::text, '-', '') ILIKE ${likePattern}
      )
      ${statusFilter}
      ORDER BY d.created_at DESC
      LIMIT ${limit}
      OFFSET ${skip}
    `;

    return rows.map(documentRowToQueueRow);
  }

  const where: Prisma.DocumentWhereInput = {};
  if (status) {
    where.status = status;
  }

  const documents = await prisma.document.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip,
    take: limit,
  });

  return documents.map(toDocumentQueueRow);
}

/**
 * Agrega métricas KPI do dashboard no intervalo informado.
 * @param range - Intervalo 7d, 30d ou 90d
 */
export async function getDashboardMetrics(range: DateRange): Promise<DashboardMetrics> {
  const { startAt, previousStartAt, previousEndAt } = resolveDateRangeBounds(range);

  const [totalDocuments, ocrSuccess, queueProcessing, failures, previousTotal] =
    await Promise.all([
      prisma.document.count({ where: { createdAt: { gte: startAt } } }),
      prisma.document.count({
        where: { createdAt: { gte: startAt }, status: PrismaDocumentStatus.COMPLETED },
      }),
      prisma.document.count({
        where: {
          createdAt: { gte: startAt },
          status: {
            in: [PrismaDocumentStatus.PENDING, PrismaDocumentStatus.PROCESSING],
          },
        },
      }),
      prisma.document.count({
        where: { createdAt: { gte: startAt }, status: PrismaDocumentStatus.FAILED },
      }),
      prisma.document.count({
        where: {
          createdAt: { gte: previousStartAt, lt: previousEndAt },
        },
      }),
    ]);

  const totalDocumentsTrend = formatTrendPercent(totalDocuments, previousTotal);

  return {
    totalDocuments,
    ocrSuccess,
    queueProcessing,
    failures,
    ...(totalDocumentsTrend !== undefined ? { totalDocumentsTrend } : {}),
  };
}

/**
 * Agrupa documentos criados por hora do dia para o gráfico de volumetria.
 * @param range - Intervalo do dashboard
 */
export async function getVolumeSeriesByHour(range: DateRange): Promise<VolumeDataPoint[]> {
  const { startAt } = resolveDateRangeBounds(range);

  const rows = await prisma.$queryRaw<{ hour: number; count: bigint }[]>`
    SELECT
      EXTRACT(HOUR FROM created_at)::int AS hour,
      COUNT(*)::bigint AS count
    FROM documents
    WHERE created_at >= ${startAt}
    GROUP BY EXTRACT(HOUR FROM created_at)
    ORDER BY hour ASC
  `;

  const countsByHour = new Map<number, number>();
  for (const row of rows) {
    countsByHour.set(row.hour, Number(row.count));
  }

  // Buckets de 4h alinhados ao mock (00h, 04h, …, 24h)
  return VOLUME_BUCKET_LABELS.map((label, index) => {
    const bucketStart = index * 4;
    let value = 0;

    for (let hour = bucketStart; hour < bucketStart + 4; hour += 1) {
      value += countsByHour.get(hour) ?? 0;
    }

    return { label, value };
  });
}

/**
 * Monta payload completo do dashboard (métricas + série temporal).
 * @param range - Intervalo 7d, 30d ou 90d
 */
export async function getDashboardData(range: DateRange): Promise<DashboardData> {
  const [metrics, volumeSeries] = await Promise.all([
    getDashboardMetrics(range),
    getVolumeSeriesByHour(range),
  ]);

  return {
    metrics,
    volumeSeries,
    volumeMetaLabel: buildVolumeMetaLabel(range),
  };
}

/**
 * Valida se o status informado na query string é um enum permitido.
 * @param value - Valor bruto do query param
 */
export function parseDocumentStatusFilter(value: string | null): DocumentStatus | undefined {
  if (!value || !VALID_STATUSES.has(value)) {
    return undefined;
  }

  return value as DocumentStatus;
}
