# FileDropZone

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Zona reutilizável de arrastar e soltar (ou clique) para seleção de arquivos, com feedback visual, badges de formato e validação opcional de tamanho.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/ui/FileDropZone/FileDropZone.tsx` |
| Documentação | `.cursor/docs/documentation-file-drop-zone.md` |

## Responsabilidade

Captura de arquivo via drag-and-drop ou input nativo. Não envia dados ao servidor — delega ao pai via `onFileSelect` quando necessário.

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Descrição |
|------|------|-------------|-----------|
| `zoneLabel` | `string` | sim | Rótulo acima da área tracejada |
| `icon` | `React.ReactNode` | sim | Ícone central |
| `title` | `string` | sim | Texto principal |
| `subtitle` | `string` | sim | Texto secundário |
| `formatBadges` | `string[]` | não | Badges no rodapé (ex.: `.PDF`, `.PNG`) |
| `accept` | `string` | não | Atributo `accept` do input |
| `multiple` | `boolean` | não | Múltiplos arquivos (default `false`) |
| `maxSizeMb` | `number` | não | Limite em MB; exibe erro se exceder |
| `onFileSelect` | `(file: File \| null) => void` | não | Callback após seleção válida |

## Estados e comportamento

- `isDragging`: destaca borda e fundo com `primary` durante drag-over
- `selectedFileName`: exibe `Chip` com nome do arquivo após seleção válida
- `errorMessage`: mensagem quando arquivo excede `maxSizeMb`
- Acessibilidade: `role="button"`, `tabIndex={0}`, ativação por Enter/Espaço

## Estilo e UI

- Borda `2px dashed`, `borderRadius: 24px`, `bgcolor: surface`
- Ícone em quadrado `#f1f5f9`, `borderRadius: 12px`
- Badges com `variant="caption"` (JetBrains Mono via tema)
- Tokens em `designTokens` — sem Tailwind

## Integração futura

- Validação de magic bytes antes do upload
- Estado `disabled` durante envio assíncrono
- Integração com `POST /api/upload` via hook na página de operações

## Referências

- [documentation-operations-page.md](./documentation-operations-page.md)
- [documentation-theme.md](./documentation-theme.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Criação inicial |
