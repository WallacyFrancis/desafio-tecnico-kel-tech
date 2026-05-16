import { mkdtemp, rm, writeFile } from 'fs/promises';
import os from 'os';
import path from 'path';
import { PDFParse } from 'pdf-parse';
import { recognize } from 'node-tesseract-ocr';

/**
 * Tipos MIME aceitos por este serviço (alinhados às magic bytes definidas nas regras de backend).
 */
const SUPPORTED_IMAGE_MIMES = ['image/png', 'image/jpeg'] as const;

/** MIME de documento PDF tratado via pdf-parse (texto embutido no PDF). */
const PDF_MIME = 'application/pdf';

/**
 * Opções passadas ao CLI do Tesseract por node-tesseract-ocr.
 * `lang: por` exige pacote de idioma português instalado no SO (ex.: tesseract-ocr-data-por).
 * `oem: 1` — engine LSTM apenas; bom equilíbrio entre precisão e custo para documentos digitados/impressos.
 * `psm: 3` — segmentação automática da página inteira quando o layout é predominantemente texto.
 */
const TESSERACT_CONFIG = {
  lang: 'por' as const,
  oem: 1,
  psm: 3,
};

/**
 * Remove parâmetros após `;` (charset, boundary etc.) e aplica lowercase para comparar MIME de forma estável.
 * @param mimeType - Valor declarado pelo cliente ou inferido pela rota após magic bytes.
 * @returns Tipo MIME base em minúsculas ou string vazia se ausente.
 */
function normalizeMimeType(mimeType: string): string {
  return mimeType.split(';')[0]?.trim().toLowerCase() ?? '';
}

/**
 * Garante que o tipo MIME será aceito antes de despachar para pdf-parse ou Tesseract.
 * @param mimeType - Tipo MIME bruto ou já normalizado.
 * @throws {Error} Quando o valor está vazio ou não é PDF/PNG/JPEG.
 */
function assertSupportedMimeType(mimeType: string): void {
  const normalized = normalizeMimeType(mimeType);
  const isPdf = normalized === PDF_MIME;
  const isImage = (SUPPORTED_IMAGE_MIMES as readonly string[]).includes(normalized);

  if (!normalized || (!isPdf && !isImage)) {
    throw new Error(
      `MIME type não suportado para extração de texto: ${mimeType || '(vazio)'}. Use application/pdf, image/png ou image/jpeg.`
    );
  }
}

/**
 * Extrai texto de um PDF em buffer usando pdf-parse (API baseada em PDF.js).
 * @param buffer - Conteúdo binário válido já verificado pelos magic bytes `%PDF`.
 * @returns Texto concatenado das páginas, sem espaços extremos redundantes nas bordas.
 * @throws {Error} Falha de parse, PDF ilegível ou dependências nativas (@napi-rs/canvas) indisponíveis.
 */
async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  // PDFParse faz coerção de Buffer para Uint8Array internamente.
  const parser = new PDFParse({ data: buffer });

  try {
    const textResult = await parser.getText();
    // trim() remove ruído comum de cabeçalhos/rodapés vazios no começo/fim do documento.
    return textResult.text.trim();
  } finally {
    // Libera workers e referências do documento para evitar vazamento em jobs longos.
    await parser.destroy();
  }
}

/**
 * Resolve extensão de arquivo coerente com o MIME — o Tesseract usa a extensão como dica de formato.
 * @param normalizedMime - `image/png` ou `image/jpeg` (já validado).
 * @returns Sufixo do arquivo temporário.
 */
function imageExtensionForMime(normalizedMime: string): string {
  if (normalizedMime === 'image/png') {
    return '.png';
  }
  // JPEG: image/jpeg
  return '.jpg';
}

/**
 * Executa OCR em imagem (PNG ou JPEG) gravando buffer em arquivo temporário.
 * A lib aceita Buffer via stdin, mas gravar em disco isola problemas de pipe e facilita depuração local.
 * @param buffer - Pixels comprimidos (PNG/JPEG) já validados por magic bytes.
 * @param normalizedMime - `image/png` ou `image/jpeg`.
 * @returns Texto reconhecido pelo Tesseract.
 * @throws {Error} Falha do binário `tesseract`, idioma ausente ou I/O em disco.
 */
async function extractTextFromImage(
  buffer: Buffer,
  normalizedMime: string
): Promise<string> {
  // mkdtemp cria diretório exclusivo por requisição evitando colisão entre uploads concorrentes.
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'ocr-service-'));
  const ext = imageExtensionForMime(normalizedMime);
  const imagePath = path.join(tempDir, `input${ext}`);

  try {
    await writeFile(imagePath, buffer);
    const raw = await recognize(imagePath, TESSERACT_CONFIG);
    return raw.trim();
  } finally {
    // Garante limpeza mesmo se recognize lançar — não acumular arquivos órfãos em /tmp.
    await rm(tempDir, { recursive: true, force: true });
  }
}

/**
 * Extrai texto bruto de um arquivo (PDF com texto digital ou imagem com OCR).
 * PDF usa pdf-parse; PNG e JPEG usam Tesseract com modelo em português.
 * @param fileBuffer - Conteúdo binário do arquivo (já validado por tamanho e magic bytes na camada de API).
 * @param mimeType - Tipo MIME correspondente ao buffer (ex.: `application/pdf`, `image/png`).
 * @returns String de texto extraída; pode ser vazia se o PDF não tiver camada de texto ou a imagem for ilegível.
 * @throws {Error} MIME não suportado, falha de parse do PDF ou erro do executável Tesseract.
 */
export async function extractText(
  fileBuffer: Buffer,
  mimeType: string
): Promise<string> {
  assertSupportedMimeType(mimeType);
  const normalized = normalizeMimeType(mimeType);

  if (normalized === PDF_MIME) {
    return extractTextFromPdf(fileBuffer);
  }

  // Restante: PNG ou JPEG — fluxo de OCR raster.
  return extractTextFromImage(fileBuffer, normalized);
}
