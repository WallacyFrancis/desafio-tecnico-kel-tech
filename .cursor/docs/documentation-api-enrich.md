# API Enrich (`POST /api/enrich`)

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Endpoint que aceita enriquecimento síncrono via `multipart/form-data`: um `documentId` (UUID do registro em `documents`) e um arquivo XML. O XML é convertido para objeto JavaScript com `fast-xml-parser`; campos fictícios obrigatórios (`cliente_id`, `categoria`, `valor_total`) são validados recursivamente na árvore parseada. Em sucesso, persiste o objeto em `xml_data` (JSONB), define `xml_imported_at` com o instante atual e altera `status` para `COMPLETED`.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `app/api/enrich/route.ts` |
| Validação XML | `src/lib/validation/xmlEssentialFields.ts` |
| Cliente Prisma | `src/lib/db/client.ts` |
| Documentação | `.cursor/docs/documentation-api-enrich.md` |

## Responsabilidade

Receber XML de enriquecimento, rejeitar payloads inválidos (tipo de request, UUID, corpo não-XML, sintaxe XML, campos obrigatórios ausentes ou vazios), garantir que o documento existe e atualizar apenas os campos de enriquecimento e status conforme contrato acima.

## API e contratos

### Requisição

| Item | Valor |
|------|--------|
| Método | `POST` |
| URL | `/api/enrich` |
| `Content-Type` | `multipart/form-data` (obrigatório) |
| Campo texto | `documentId` — UUID do documento |
| Campo arquivo | `file` — arquivo `.xml` (conteúdo deve iniciar com `<` após trim) |

### Campos obrigatórios no XML (fictícios)

| Campo | Observação |
|-------|------------|
| `cliente_id` | Identificador de cliente no cenário de demonstração |
| `categoria` | Classificação do conteúdo |
| `valor_total` | Valor agregado (aceito como texto não vazio ou número finito após parse) |

A presença é verificada em qualquer profundidade do objeto parseado (elemento raiz variável).

### Respostas

| Status | Corpo | Quando |
|--------|--------|--------|
| `200` | `{ "documentId": "<uuid>", "status": "COMPLETED" }` | Persistência concluída |
| `400` | `{ "error": "...", "missingFields"?: [...], "details"?: "..." }` | Content-Type, campos multipart, UUID inválido, buffer não parece XML, parse XML falhou ou campos essenciais ausentes/vazios |
| `404` | `{ "error": "Documento não encontrado" }` | `documentId` inexistente |
| `413` | `{ "error": "..." }` | Arquivo maior que 25 MB |
| `500` | `{ "error": "..." }` | Erro interno (ex.: Prisma) |

## Dependências

- `fast-xml-parser` — conversão XML → objeto
- Prisma — `document.update` com `xmlData`, `xmlImportedAt`, `status`

## Fluxo

1. Valida `Content-Type` e extrai `documentId` + `File` no campo `file`.
2. Valida formato UUID canônico do `documentId`.
3. Rejeita se `size > 25 * 1024 * 1024` → `413`.
4. Verifica heurística `looksLikeXmlBuffer` → `400` se falhar.
5. `parseXmlBufferToObject` → `400` se sintaxe XML inválida.
6. `findMissingEssentialFields` → `400` se lista não vazia (corpo inclui `missingFields`).
7. `findUnique` por id → `404` se não existir.
8. `update`: `xmlData` = objeto parseado, `xmlImportedAt` = `new Date()`, `status` = `COMPLETED`.
9. Resposta `200` com `documentId` e `status`.

## Configuração relacionada

- Mesmo limite prático de corpo que upload: `next.config.ts` com `experimental.proxyClientMaxBodySize: "30mb"`.

## Exemplo (`curl`)

```bash
curl -s -X POST \
  -F "documentId=<uuid-retornado-do-upload>" \
  -F "file=@./exemplo-enriquecimento.xml" \
  http://localhost:3000/api/enrich
```

## Referências

- [documentation-database-schema.md](./documentation-database-schema.md)
- [documentation-api-upload.md](./documentation-api-upload.md)
- [pwd_project.md](./pwd_project.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Criação inicial |
