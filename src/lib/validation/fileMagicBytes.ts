/**
 * Assinatura PNG canônica (8 primeiros bytes).
 */
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * Prefixo ASCII de PDF válido (`%PDF`).
 */
const PDF_SIGNATURE = Buffer.from([0x25, 0x50, 0x44, 0x46]);

/**
 * Verifica se os primeiros bytes do buffer casam com PNG conhecido.
 */
function startsWithPng(buffer: Buffer): boolean {
  return buffer.length >= PNG_SIGNATURE.length && buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE);
}

/**
 * Verifica se o início do buffer declara cabeçalho PDF (`%PDF`).
 */
function startsWithPdf(buffer: Buffer): boolean {
  return buffer.length >= PDF_SIGNATURE.length && buffer.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE);
}

/**
 * Infere o tipo MIME a partir das magic bytes do arquivo (não usa header HTTP nem extensão).
 * @param buffer - Conteúdo binário já lido do upload
 * @returns `application/pdf`, `image/png` ou `null` se a assinatura for desconhecida ou o buffer vazio
 */
export function inferMimeTypeFromMagicBytes(
  buffer: Buffer
): 'application/pdf' | 'image/png' | null {
  if (!buffer || buffer.length === 0) {
    return null;
  }
  if (startsWithPdf(buffer)) {
    return 'application/pdf';
  }
  if (startsWithPng(buffer)) {
    return 'image/png';
  }
  return null;
}

/**
 * Valida se o buffer representa PDF ou PNG legítimo segundo magic bytes.
 * @param buffer - Conteúdo binário do arquivo enviado
 * @returns `true` quando a assinatura é PDF ou PNG; caso contrário `false`
 */
export function validateFileMagicBytes(buffer: Buffer): boolean {
  return inferMimeTypeFromMagicBytes(buffer) !== null;
}
