import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@/src/generated/prisma/client';
import { prisma } from '@/src/lib/db/client';
import {
  findMissingEssentialFields,
  looksLikeXmlBuffer,
  parseXmlBufferToObject,
} from '@/src/lib/validation/xmlEssentialFields';

const ROUTE = 'POST /api/enrich';
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/**
 * UUID textual canônico (8-4-4-4-12 hex), compatível com colunas `@db.Uuid` do Prisma.
 */
const DOCUMENT_ID_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Recebe `multipart/form-data` com `documentId` e arquivo XML, valida campos fictícios obrigatórios,
 * persiste o objeto parseado em `xml_data`, define `xml_imported_at` e status `COMPLETED`.
 * @param request - Requisição Next.js com `documentId` (string) e `file` (XML)
 * @returns JSON com `documentId` e `status`, ou erro `400`/`404`/`413`/`500`
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const contentType = request.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_invalid_content_type',
          contentType,
        })
      );
      return NextResponse.json(
        { error: 'Content-Type deve ser multipart/form-data' },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const documentIdRaw = formData.get('documentId');
    const file = formData.get('file');

    if (
      typeof documentIdRaw !== 'string' ||
      documentIdRaw.trim().length === 0 ||
      !file ||
      !(file instanceof File)
    ) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_missing_fields',
          hasDocumentId: typeof documentIdRaw === 'string' && documentIdRaw.trim().length > 0,
          hasFile: file instanceof File,
        })
      );
      return NextResponse.json(
        { error: 'Campos obrigatórios: documentId (texto) e file (XML)' },
        { status: 400 }
      );
    }

    const documentId = documentIdRaw.trim();
    if (!DOCUMENT_ID_UUID_REGEX.test(documentId)) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_invalid_document_id',
        })
      );
      return NextResponse.json({ error: 'documentId deve ser um UUID válido' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_file_too_large',
          documentId,
          sizeBytes: file.size,
          maxBytes: MAX_FILE_SIZE_BYTES,
        })
      );
      return NextResponse.json(
        { error: 'Arquivo excede o limite de 25 MB' },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Rejeição antecipada: evita parser em binários óbvios (o magic bytes cobre o caso comum).
    if (!looksLikeXmlBuffer(buffer)) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_payload_not_xml_like',
          documentId,
          filename: file.name,
        })
      );
      return NextResponse.json(
        { error: 'Conteúdo não parece XML (esperado início com <)' },
        { status: 400 }
      );
    }

    let parsedObject: Record<string, unknown>;
    try {
      parsedObject = parseXmlBufferToObject(buffer);
    } catch (parseError: unknown) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_xml_parse_failed',
          documentId,
          message: parseError instanceof Error ? parseError.message : 'Unknown error',
        })
      );
      return NextResponse.json(
        { error: 'XML inválido ou ilegível', details: parseError instanceof Error ? parseError.message : undefined },
        { status: 400 }
      );
    }

    const missingFields = findMissingEssentialFields(parsedObject);
    if (missingFields.length > 0) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_missing_essential_xml_fields',
          documentId,
          missingFields,
        })
      );
      return NextResponse.json(
        {
          error: 'XML sem campos essenciais obrigatórios ou com valores vazios',
          missingFields,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.document.findUnique({ where: { id: documentId } });
    if (!existing) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'enrich_document_not_found',
          documentId,
        })
      );
      return NextResponse.json({ error: 'Documento não encontrado' }, { status: 404 });
    }

    await prisma.document.update({
      where: { id: documentId },
      data: {
        xmlData: parsedObject as Prisma.InputJsonValue,
        xmlImportedAt: new Date(),
        status: 'COMPLETED',
      },
    });

    console.log(
      JSON.stringify({
        level: 'info',
        route: ROUTE,
        event: 'enrich_completed',
        documentId,
        filename: file.name,
        sizeBytes: file.size,
      })
    );

    return NextResponse.json({ documentId, status: 'COMPLETED' }, { status: 200 });
  } catch (error: unknown) {
    console.error(
      JSON.stringify({
        level: 'error',
        route: ROUTE,
        event: 'enrich_handler_failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      })
    );

    return NextResponse.json(
      { error: 'Falha interna ao processar enriquecimento XML' },
      { status: 500 }
    );
  }
}
