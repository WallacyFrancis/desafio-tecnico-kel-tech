import OpenAI from 'openai';

const SERVICE = 'patternMatcher';

/** Modelo econômico para extração estruturada de padrões em texto OCR. */
const OPENAI_MODEL = 'gpt-4o-mini';

/** Timeout da chamada OpenAI (ms) — evita travar o job de OCR em background. */
const OPENAI_TIMEOUT_MS = 30_000;

/**
 * Limite de caracteres enviados ao modelo (~12k) para reduzir custo e risco de estouro de contexto
 * em documentos OCR muito longos; o início do texto costuma concentrar cabeçalhos e totais.
 */
const MAX_OPENAI_INPUT_CHARS = 12_000;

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
 * Resposta estrita do Structured Output da OpenAI (chave `monetaryValues` no schema da API).
 */
interface OpenAiPatternExtraction {
  cpfs: string[];
  dates: string[];
  monetaryValues: string[];
}

/**
 * Schema JSON para Structured Outputs (`response_format.json_schema`).
 * A chave `monetaryValues` é exigida pela API; `findPatterns` normaliza para `amounts` no retorno público.
 */
const OPENAI_EXTRACTION_JSON_SCHEMA = {
  type: 'object' as const,
  properties: {
    cpfs: { type: 'array' as const, items: { type: 'string' as const } },
    dates: { type: 'array' as const, items: { type: 'string' as const } },
    monetaryValues: { type: 'array' as const, items: { type: 'string' as const } },
  },
  required: ['cpfs', 'dates', 'monetaryValues'] as const,
  additionalProperties: false,
};

/**
 * Instruções do system prompt para o extrator OpenAI.
 *
 * Estrutura do prompt:
 * - Papel: extrator preciso de documentos brasileiros (texto OCR, possivelmente ruidoso).
 * - CPFs: mascarados (XXX.XXX.XXX-XX) ou 11 dígitos contíguos; não inventar; deduplicar.
 * - Datas: emissão e vencimento em DD/MM/AAAA.
 * - Valores: monetários BRL (ex.: R$ 1.250,50); não inferir totais ausentes no texto.
 * - Saída: apenas o JSON do schema, sem texto adicional.
 */
const OPENAI_SYSTEM_PROMPT = `You are a highly precise data extractor for Brazilian financial and administrative documents.
Analyze the user-provided OCR text and extract ONLY data that clearly appears in the text.

Rules:
- cpfs: Brazilian CPF numbers. Return as strings, masked (XXX.XXX.XXX-XX) or 11 contiguous digits. Do not invent CPFs. Deduplicate.
- dates: Issue or due dates in DD/MM/YYYY format only. Do not invent dates. Deduplicate.
- monetaryValues: Brazilian Real amounts (e.g. R$ 1.250,50 or readable numeric currency strings). Do not invent amounts. Deduplicate.
- If a category has no matches, return an empty array for that key.
- Never add fields outside the schema.`;

let openAiClient: OpenAI | null = null;

/**
 * Retorna cliente OpenAI singleton ou lança se `OPENAI_API_KEY` estiver ausente.
 * @returns Instância configurada com timeout.
 * @throws Erro quando a chave não está definida (aciona fallback regex no chamador).
 */
function getOpenAiClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  if (!openAiClient) {
    openAiClient = new OpenAI({
      apiKey,
      timeout: OPENAI_TIMEOUT_MS,
    });
  }

  return openAiClient;
}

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
 * Monta objeto canônico `cpfs` / `dates` / `amounts` a partir das funções regex.
 * @param text - Texto já trimado.
 * @returns Padrões extraídos para persistência em JSONB.
 */
function buildPatternResult(text: string): Record<PatternKey, string[]> {
  const keys: PatternKey[] = ['cpfs', 'dates', 'amounts'];
  const result: Record<PatternKey, string[]> = {
    cpfs: extractCpfs(text),
    dates: extractDates(text),
    amounts: extractAmounts(text),
  };

  return keys.reduce<Record<PatternKey, string[]>>((acc, key) => {
    acc[key] = result[key];
    return acc;
  }, {} as Record<PatternKey, string[]>);
}

/**
 * Fallback por regex quando a OpenAI não está disponível ou falha.
 * @param text - Texto OCR trimado.
 * @returns Objeto com chaves `cpfs`, `dates` e `amounts`.
 */
function findPatternsWithRegex(text: string): Record<string, string[]> {
  return buildPatternResult(text);
}

/**
 * Garante que o valor parseado da API é um array de strings.
 * @param value - Campo retornado pelo JSON da OpenAI.
 * @returns Array de strings ou vazio se inválido.
 */
function coerceStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}

/**
 * Normaliza a resposta da OpenAI (`monetaryValues`) para o contrato JSONB (`amounts`).
 * @param parsed - Objeto validado do Structured Output.
 * @returns Formato canônico para `extracted_patterns`.
 */
function normalizeOpenAiExtraction(parsed: OpenAiPatternExtraction): Record<string, string[]> {
  return {
    cpfs: coerceStringArray(parsed.cpfs),
    dates: coerceStringArray(parsed.dates),
    amounts: coerceStringArray(parsed.monetaryValues),
  };
}

/**
 * Extrai padrões via OpenAI `gpt-4o-mini` com Structured Outputs (json_schema strict).
 * @param text - Texto OCR trimado.
 * @returns Padrões normalizados para o schema JSONB.
 * @throws Erro de rede, timeout, quota ou resposta inválida (tratado pelo fallback em `findPatterns`).
 */
async function findPatternsWithOpenAi(text: string): Promise<Record<string, string[]>> {
  const client = getOpenAiClient();
  const inputText =
    text.length > MAX_OPENAI_INPUT_CHARS ? text.slice(0, MAX_OPENAI_INPUT_CHARS) : text;

  const completion = await client.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: 'system', content: OPENAI_SYSTEM_PROMPT },
      { role: 'user', content: inputText },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'document_pattern_extraction',
        strict: true,
        schema: OPENAI_EXTRACTION_JSON_SCHEMA,
      },
    },
  });

  const content = completion.choices[0]?.message?.content;

  if (!content) {
    throw new Error('OpenAI returned empty completion content');
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(content) as unknown;
  } catch {
    throw new Error('OpenAI returned non-JSON content');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('OpenAI returned invalid JSON shape');
  }

  const record = parsed as Record<string, unknown>;

  return normalizeOpenAiExtraction({
    cpfs: coerceStringArray(record.cpfs),
    dates: coerceStringArray(record.dates),
    monetaryValues: coerceStringArray(record.monetaryValues),
  });
}

/**
 * Identifica CPFs, datas (DD/MM/AAAA) e valores em real no texto OCR.
 * Caminho primário: OpenAI `gpt-4o-mini` com Structured Outputs.
 * Fallback: regex local (`findPatternsWithRegex`) se a API falhar (timeout, quota, chave inválida/ausente
 * ou JSON malformado) — a fila de OCR continua e persiste padrões sem interromper o pipeline.
 * @param text - Saída de `extractText` ou texto colado pela operação manual.
 * @returns Promise com chaves fixas `cpfs`, `dates` e `amounts`.
 */
export async function findPatterns(text: string): Promise<Record<string, string[]>> {
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      cpfs: [],
      dates: [],
      amounts: [],
    };
  }

  try {
    return await findPatternsWithOpenAi(trimmed);
  } catch (error: unknown) {
    // Estratégia de resiliência: log estruturado + extração regex legada para não quebrar o job em background.
    console.error(
      JSON.stringify({
        level: 'warn',
        service: SERVICE,
        event: 'openai_extraction_failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      }),
    );

    return findPatternsWithRegex(trimmed);
  }
}
