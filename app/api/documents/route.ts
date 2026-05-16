import { NextRequest, NextResponse } from 'next/server';
import {
  listDocuments,
  parseDocumentStatusFilter,
} from '@/src/lib/db/documentsRepository';

const ROUTE = 'GET /api/documents';
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/**
 * Lista documentos da fila com paginação, filtro por status e busca textual (FTS + filename/id).
 * @param request - Query params: page, limit, status, q
 * @returns Array de linhas da fila ou erro 500
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const pageRaw = Number(searchParams.get('page') ?? String(DEFAULT_PAGE));
    const limitRaw = Number(searchParams.get('limit') ?? String(DEFAULT_LIMIT));
    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : DEFAULT_PAGE;
    const limit =
      Number.isFinite(limitRaw) && limitRaw > 0
        ? Math.min(Math.floor(limitRaw), MAX_LIMIT)
        : DEFAULT_LIMIT;
    const status = parseDocumentStatusFilter(searchParams.get('status'));
    const q = searchParams.get('q') ?? undefined;

    const documents = await listDocuments({ page, limit, status, q });

    console.log(
      JSON.stringify({
        level: 'info',
        route: ROUTE,
        event: 'documents_listed',
        count: documents.length,
        page,
        limit,
        hasStatusFilter: Boolean(status),
        hasSearch: Boolean(q?.trim()),
      }),
    );

    return NextResponse.json(documents);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';

    console.error(
      JSON.stringify({
        level: 'error',
        route: ROUTE,
        event: 'documents_list_failed',
        message,
      }),
    );

    return NextResponse.json({ error: 'Falha ao listar documentos' }, { status: 500 });
  }
}
