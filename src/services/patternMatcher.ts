/**
 * CPF com máscara brasileira (XXX.XXX.XXX-XX) — alinhado aos exemplos da UI e do JSONB canônico.
 * Não valida dígitos verificadores; apenas formato legível em documentos.
 */
const FORMATTED_CPF_REGEX = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g;

/**
 * Sequência de 11 dígitos contígua (CPF sem máscara). Pode colidir com outros IDs numéricos no texto;
 * por isso aplicamos filtro mínimo contra sequências triviais (todos os dígitos iguais).
 */
const RAW_ELEVEN_DIGITS_CPF_REGEX = /\b\d{11}\b/g;

/**
 * Datas no formato DD/MM/AAAA com validação leve de dia (01–31) e mês (01–12).
 * Não verifica calendário real (ex.: 31/02 ainda casa); suficiente para extração de cabeçalhos de fatura.
 */
const BRAZILIAN_DATE_REGEX =
  /\b(?:0[1-9]|[12][0-9]|3[01])\/(?:0[1-9]|1[0-2])\/\d{4}\b/g;

/**
 * Valores monetários em real: prefixo R$, separador de milhar com ponto e decimais com vírgula.
 * Ex.: R$ 1.250,50 — combina com mocks e coluna `amounts` no JSONB.
 */
const BRL_AMOUNT_REGEX = /R\$\s*\d{1,3}(?:\.\d{3})*,\d{2}/g;

/**
 * Chaves canônicas do objeto de padrões (inglês, schema `extracted_patterns`).
 */
type PatternKey = 'cpfs' | 'dates' | 'amounts';

/**
 * Executa uma única varredura com `matchAll`, deduplica mantendo a ordem da primeira ocorrência.
 * Evita recompilar regex global a cada chamada — as constantes acima já trazem a flag `g`.
 * @param text - Texto bruto (ex.: saída do OCR).
 * @param regex - Expressão global; se não for global, `matchAll` lança em runtime.
 * @returns Ocorrências únicas na ordem de aparição.
 */
function matchAllUnique(text: string, regex: RegExp): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const match of text.matchAll(regex)) {
    const value = match[0];
    if (!seen.has(value)) {
      seen.add(value);
      ordered.push(value);
    }
  }

  return ordered;
}

/**
 * Rejeita sequências óbvias de 11 dígitos iguais (não são CPFs plausíveis).
 * @param digits - Onze caracteres numéricos.
 * @returns `true` se vale a pena tratar como possível CPF sem máscara.
 */
function isNonTrivialElevenDigitSequence(digits: string): boolean {
  if (digits.length !== 11) {
    return false;
  }
  // Ex.: 11111111111 — comum em placeholders; descartamos para reduzir ruído.
  return !/^(\d)\1{10}$/.test(digits);
}

/**
 * Formata 11 dígitos contíguos na máscara XXX.XXX.XXX-XX para consistência com CPFs já mascarados.
 * @param digits - Onze dígitos.
 * @returns CPF formatado.
 */
function formatCpfDigits(digits: string): string {
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

/**
 * Extrai CPFs mascarados e, em seguida, candidatos de 11 dígitos com filtro leve de trivialidade.
 * @param text - Texto onde buscar (OCR pode conter espaços estranhos; regex com `\b` mitiga alguns falsos positivos).
 * @returns Lista única na ordem: primeiro mascarados, depois não mascarados formatados sem duplicar.
 */
function extractCpfs(text: string): string[] {
  const masked = matchAllUnique(text, FORMATTED_CPF_REGEX);
  const seen = new Set(masked);
  const result = [...masked];

  for (const raw of matchAllUnique(text, RAW_ELEVEN_DIGITS_CPF_REGEX)) {
    if (!isNonTrivialElevenDigitSequence(raw)) {
      continue;
    }

    const formatted = formatCpfDigits(raw);

    // Se já existe a versão mascarada equivalente, não duplica.
    if (!seen.has(formatted)) {
      seen.add(formatted);
      result.push(formatted);
    }
  }

  return result;
}

/**
 * Extrai datas DD/MM/AAAA.
 * @param text - Fonte textual.
 */
function extractDates(text: string): string[] {
  return matchAllUnique(text, BRAZILIAN_DATE_REGEX);
}

/**
 * Extrai valores monetários no padrão BRL textual comum em documentos brasileiros.
 * @param text - Fonte textual.
 */
function extractAmounts(text: string): string[] {
  return matchAllUnique(text, BRL_AMOUNT_REGEX);
}

/**
 * Identifica CPFs, datas (DD/MM/AAAA) e valores em real no texto usando regex compiladas uma vez por módulo.
 * Ideal para texto de OCR já consolidado na coluna `raw_text` antes de persistir em `extracted_patterns` (JSONB).
 * @param text - Saída de `extractText` ou texto colado pela operação manual.
 * @returns Objeto com chaves fixas `cpfs`, `dates` e `amounts` — arrays vazios quando não houver correspondência.
 */
export function findPatterns(text: string): Record<string, string[]> {
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      cpfs: [],
      dates: [],
      amounts: [],
    };
  }

  const keys: PatternKey[] = ['cpfs', 'dates', 'amounts'];
  const result: Record<PatternKey, string[]> = {
    cpfs: extractCpfs(trimmed),
    dates: extractDates(trimmed),
    amounts: extractAmounts(trimmed),
  };

  // Garante que o retorno expõe exatamente as chaves esperadas pelo contrato JSONB, mesmo se o tipo amplo Record evoluir.
  return keys.reduce<Record<string, string[]>>((acc, key) => {
    acc[key] = result[key];
    return acc;
  }, {});
}
