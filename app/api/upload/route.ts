import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/client';
import { inferMimeTypeFromMagicBytes } from '@/src/lib/validation/fileMagicBytes';
import { processDocumentOcr } from '@/src/services/ocr/processDocumentOcr';

const ROUTE = 'POST /api/upload';
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/**
 * Recebe upload multipart (`file`), valida tamanho e magic bytes (PDF/PNG), persiste `PENDING`
 * e agenda OCR em background com resposta imediata `202 Accepted`.
 * @param request - Requisição Next.js contendo `multipart/form-data` com campo `file`
 * @returns JSON com `documentId` e status `202`, ou erro semântico `400`/`413`/`500`
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const contentType = request.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'upload_invalid_content_type',
          contentType,
        })
      );
      return NextResponse.json(
        { error: 'Content-Type deve ser multipart/form-data' },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'upload_missing_file',
        })
      );
      return NextResponse.json(
        { error: 'Arquivo obrigatório no campo file' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'upload_file_too_large',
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
    const mimeType = inferMimeTypeFromMagicBytes(buffer);

    if (!mimeType) {
      console.error(
        JSON.stringify({
          level: 'warn',
          route: ROUTE,
          event: 'upload_invalid_magic_bytes',
          filename: file.name,
        })
      );
      return NextResponse.json(
        { error: 'Formato de arquivo não suportado ou arquivo corrompido' },
        { status: 400 }
      );
    }

    const document = await prisma.document.create({
      data: {
        filename: file.name,
        status: 'PENDING',
      },
    });

    void processDocumentOcr(document.id, buffer, mimeType).catch((error: unknown) => {
      console.error(
        JSON.stringify({
          level: 'error',
          route: ROUTE,
          event: 'ocr_background_unhandled',
          documentId: document.id,
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined,
        })
      );
    });

    console.log(
      JSON.stringify({
        level: 'info',
        route: ROUTE,
        event: 'upload_accepted',
        documentId: document.id,
        filename: file.name,
        sizeBytes: file.size,
        mimeType,
      })
    );

    return NextResponse.json({ documentId: document.id }, { status: 202 });
  } catch (error: unknown) {
    console.error(
      JSON.stringify({
        level: 'error',
        route: ROUTE,
        event: 'upload_handler_failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      })
    );

    return NextResponse.json(
      { error: 'Falha interna ao processar upload' },
      { status: 500 }
    );
  }
}
