import { XMLParser } from 'fast-xml-parser';

/**
 * Identificadores fictícios obrigatórios no XML de enriquecimento (demonstração do desafio).
 * `cliente_id`: vínculo ao cliente; `categoria`: classificação do conteúdo; `valor_total`: montante agregado.
 */
export const REQUIRED_XML_FIELDS = ['cliente_id', 'categoria', 'valor_total'] as const;

export type RequiredXmlField = (typeof REQUIRED_XML_FIELDS)[number];

const xmlParser = new XMLParser({
  trimValues: true,
  ignoreAttributes: false,
  // Evita converter números nativamente para manter o payload próximo ao XML original no JSONB
  parseTagValue: false,
});

/**
 * Verifica se o valor parseado representa um campo preenchido (não vazio).
 * Arrays cobrem tags repetidas no XML; objetos aninhados são tratados na travessia recursiva.
 * @param value - Valor retornado pelo parser em um nó folha ou intermédio
 * @returns `true` quando o valor é considerado presente para validação de enriquecimento
 */
function isPresentFieldValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value);
  }
  if (typeof value === 'boolean') {
    return true;
  }
  if (Array.isArray(value)) {
    return value.some((item) => isPresentFieldValue(item));
  }
  if (typeof value === 'object') {
    return Object.keys(value as object).length > 0;
  }
  return false;
}

/**
 * Converte buffer UTF-8 em objeto JavaScript via fast-xml-parser.
 * @param buffer - Bytes do arquivo XML enviado no multipart
 * @returns Objeto representando a árvore XML
 * @throws Erro quando o XML é sintaticamente inválido ou o buffer está vazio
 */
export function parseXmlBufferToObject(buffer: Buffer): Record<string, unknown> {
  if (!buffer.length) {
    throw new Error('XML vazio');
  }
  const xmlString = buffer.toString('utf8');
  try {
    const parsed = xmlParser.parse(xmlString) as unknown;
    if (parsed === null || parsed === undefined || typeof parsed !== 'object') {
      throw new Error('XML parseado não produziu um objeto raiz');
    }
    return parsed as Record<string, unknown>;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Falha ao interpretar XML';
    throw new Error(message);
  }
}

/**
 * Percorre recursivamente o objeto parseado procurando chaves dos campos obrigatórios.
 * Comentário: o XML costuma ter elemento raiz (`enriquecimento`, etc.), então os campos não ficam no topo do JSON — a busca em profundidade evita acoplar o handler a um nome de raiz fixo.
 * @param root - Objeto retornado por `parseXmlBufferToObject`
 * @returns Lista dos identificadores obrigatórios ainda ausentes ou com valor vazio
 */
export function findMissingEssentialFields(root: Record<string, unknown>): RequiredXmlField[] {
  const found = new Set<RequiredXmlField>();

  const visit = (node: unknown): void => {
    if (node === null || node === undefined) {
      return;
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        visit(item);
      }
      return;
    }
    if (typeof node !== 'object') {
      return;
    }

    const record = node as Record<string, unknown>;
    for (const [key, value] of Object.entries(record)) {
      if (
        (REQUIRED_XML_FIELDS as readonly string[]).includes(key) &&
        isPresentFieldValue(value)
      ) {
        found.add(key as RequiredXmlField);
      }
      visit(value);
    }
  };

  visit(root);

  return REQUIRED_XML_FIELDS.filter((field) => !found.has(field));
}

/**
 * Indica se todos os campos essenciais fictícios estão presentes e preenchidos no XML parseado.
 * @param root - Objeto retornado por `parseXmlBufferToObject`
 * @returns `true` quando não há campos obrigatórios faltando
 */
export function hasEssentialXmlFields(root: Record<string, unknown>): boolean {
  return findMissingEssentialFields(root).length === 0;
}

/**
 * Heurística leve para rejeitar buffers que claramente não são XML antes do parser.
 * @param buffer - Conteúdo do upload
 * @returns `false` quando o buffer não parece iniciar um documento XML
 */
export function looksLikeXmlBuffer(buffer: Buffer): boolean {
  if (!buffer.length) {
    return false;
  }
  const head = buffer.subarray(0, Math.min(buffer.length, 256)).toString('utf8').trimStart();
  return head.startsWith('<');
}
