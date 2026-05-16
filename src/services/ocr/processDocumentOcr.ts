import { prisma } from '@/src/lib/db/client';
import { findPatterns } from '@/src/services/patternMatcher';
import { extractText } from '@/src/services/ocrService';

const SERVICE = 'processDocumentOcr';

/**
 * Atualiza status para FAILED quando o pipeline de OCR falha; falhas aqui são logadas separadamente.
 * @param documentId - UUID do documento em processamento
 * @param cause - Erro original do pipeline (opcional, só para contexto de log)
 */
async function markDocumentFailed(documentId: string, cause: unknown): Promise<void> {
  try {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'FAILED' },
    });
  } catch (updateError: unknown) {
    console.error(
      JSON.stringify({
        level: 'error',
        service: SERVICE,
        event: 'failed_status_persist_error',
        documentId,
        message: updateError instanceof Error ? updateError.message : 'Unknown error',
        stack: updateError instanceof Error ? updateError.stack : undefined,
        causeMessage: cause instanceof Error ? cause.message : undefined,
      })
    );
  }
}

/**
 * Executa OCR e extração de padrões em background: PROCESSING → COMPLETED ou FAILED.
 * Não propaga erros ao chamador; trata falhas com atualização de status e logs JSON estruturados.
 * @param documentId - UUID do documento (já persistido como PENDING)
 * @param fileBuffer - Bytes do arquivo validados por magic bytes
 * @param mimeType - MIME inferido das magic bytes (`application/pdf` ou `image/png`)
 * @returns Promise que resolve quando o pipeline termina (sucesso ou falha tratada)
 */
export async function processDocumentOcr(
  documentId: string,
  fileBuffer: Buffer,
  mimeType: 'application/pdf' | 'image/png'
): Promise<void> {
  try {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'PROCESSING' },
    });
  } catch (error: unknown) {
    console.error(
      JSON.stringify({
        level: 'error',
        service: SERVICE,
        event: 'processing_status_update_failed',
        documentId,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      })
    );
    return;
  }

  try {
    const rawText = await extractText(fileBuffer, mimeType);
    const extractedPatterns = await findPatterns(rawText);

    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'COMPLETED',
        rawText,
        extractedPatterns,
      },
    });

    console.log(
      JSON.stringify({
        level: 'info',
        service: SERVICE,
        event: 'ocr_pipeline_completed',
        documentId,
        rawTextLength: rawText.length,
      })
    );
  } catch (error: unknown) {
    await markDocumentFailed(documentId, error);

    console.error(
      JSON.stringify({
        level: 'error',
        service: SERVICE,
        event: 'ocr_pipeline_failed',
        documentId,
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      })
    );
  }
}
