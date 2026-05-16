# API Upload (`POST /api/upload`)

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Endpoint que aceita upload de documento em `multipart/form-data`, valida tamanho (até 25 MB) e assinatura binária (PDF ou PNG), persiste o registro com status `PENDING` e dispara OCR + extração de padrões em background, respondendo imediatamente com `202 Accepted` e o UUID do documento.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `app/api/upload/route.ts` |
| Validação de assinatura | `src/lib/validation/fileMagicBytes.ts` |
| Job assíncrono | `src/services/ocr/processDocumentOcr.ts` |
| Documentação | `.cursor/docs/documentation-api-upload.md` |

## Responsabilidade

Receber o arquivo, rejeitar conteúdo inválido sem confiar apenas no MIME declarado pelo cliente, criar linha em `documents` e enfileirar processamento pesado sem bloquear a resposta HTTP.

## API e contratos

### Requisição

| Item | Valor |
|------|--------|
| Método | `POST` |
| URL | `/api/upload` |
| `Content-Type` | `multipart/form-data` (obrigatório) |
| Campo do arquivo | `file` (único arquivo) |

### Respostas

| Status | Corpo | Quando |
|--------|--------|--------|
| `202` | `{ "documentId": "<uuid>" }` | Upload aceito; OCR agendado |
| `400` | `{ "error": "..." }` | Content-Type inválido, `file` ausente, magic bytes inválidos etc. |
| `413` | `{ "error": "..." }` | Arquivo maior que 25 MB |
| `500` | `{ "error": "..." }` | Erro interno (ex.: Prisma) |

## Dependências

- Prisma: `src/lib/db/client.ts`
- OCR: `extractText` em `src/services/ocrService.ts`
- Padrões: `findPatterns` (async) em `src/services/patternMatcher.ts` — OpenAI `gpt-4o-mini` com Structured Outputs; fallback regex se a API falhar ou `OPENAI_API_KEY` estiver ausente

## Fluxo

1. Valida `Content-Type` e extrai `File` do campo `file`.
2. Rejeita se `size > 25 * 1024 * 1024` → `413`.
3. Lê buffer e infere MIME por magic bytes (`%PDF` ou assinatura PNG de 8 bytes); se inválido → `400`.
4. `prisma.document.create` com `status: PENDING`.
5. `void processDocumentOcr(id, buffer, mimeType).catch(...)` — sem `await` no handler.
6. Resposta `202` com `documentId`.

### Job em background (`processDocumentOcr`)

1. Atualiza para `PROCESSING`.
2. `extractText` + `await findPatterns` (OpenAI primário; regex como fallback).
3. Atualiza para `COMPLETED` com `rawText` e `extractedPatterns` (JSONB).
4. Em falha: `FAILED` + `console.error` JSON estruturado.

## Configuração relacionada

- `next.config.ts`: `experimental.proxyClientMaxBodySize: "30mb"` — cobre buffering do body quando proxy/middleware clona a requisição (limite padrão ~10 MB no Next 16).

## Referências

- [documentation-database-schema.md](./documentation-database-schema.md)
- [backend-database-rules.mdc](../rules/backend-database-rules.mdc)
- [pwd_project.md](./pwd_project.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Criação inicial |
