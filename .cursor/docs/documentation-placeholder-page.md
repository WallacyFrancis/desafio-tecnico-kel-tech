# PlaceholderPage

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Componente temporário para rotas ainda sem implementação completa, com título, subtítulo opcional e animação de entrada.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/components/PlaceholderPage/PlaceholderPage.tsx` |
| Rotas que usam | — (anteriormente `/documents`) |
| Documentação | `.cursor/docs/documentation-placeholder-page.md` |

## Responsabilidade

Exibir mensagem "em breve" até a feature real substituir a rota.

## API e contratos

### Props

| Nome | Tipo | Obrigatório | Descrição |
|------|------|-------------|-----------|
| `title` | `string` | sim | Título da página |
| `subtitle` | `string` | não | Descrição secundária |

## Estados e comportamento

- `framer-motion`: `opacity` 0→1, `y` 10→0, duração ~0,35s.
- Cores via `designTokens.textNeutralLight` no subtítulo.

## Integração futura

`/documents` passou a usar `DocumentsPage`. Este componente permanece disponível para futuras rotas stub.

## Referências

- [documentation-shell-routes.md](./documentation-shell-routes.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
