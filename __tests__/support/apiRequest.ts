import { NextRequest, NextResponse } from 'next/server';

/**
 * Monta requisição GET com query params opcionais.
 * @param pathname - Caminho absoluto (ex.: http://localhost/api/documents)
 * @param searchParams - Parâmetros de query
 */
export function buildGetRequest(
  pathname: string,
  searchParams?: Record<string, string>,
): NextRequest {
  const url = new URL(pathname, 'http://localhost');
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      url.searchParams.set(key, value);
    }
  }
  return new NextRequest(url);
}

/**
 * Monta requisição POST multipart/form-data para handlers de upload/enrich.
 * @param pathname - URL do endpoint
 * @param fields - Campos do formulário (string ou File)
 */
export function buildMultipartRequest(
  pathname: string,
  fields: Record<string, string | File>,
): NextRequest {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }

  return new NextRequest(new URL(pathname, 'http://localhost'), {
    method: 'POST',
    body: formData,
  });
}

/**
 * Monta requisição POST com Content-Type inválido (para testes de validação).
 * @param pathname - URL do endpoint
 * @param body - Corpo textual
 */
export function buildJsonPostRequest(pathname: string, body: string): NextRequest {
  return new NextRequest(new URL(pathname, 'http://localhost'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  });
}

/**
 * Extrai JSON tipado de uma NextResponse nos testes de rota.
 * @param response - Resposta do handler
 */
export async function parseJsonResponse<T>(response: NextResponse): Promise<T> {
  return (await response.json()) as T;
}
