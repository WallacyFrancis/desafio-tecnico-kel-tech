# Navigation config

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Configuração estática dos itens da sidebar principal, compartilhada entre todas as rotas do shell.

## Localização

| Item | Caminho |
|------|---------|
| Código-fonte | `src/config/navigation.ts` |
| Consumidor | `src/ui/AppSidebar/AppSidebar.tsx` |
| Documentação | `.cursor/docs/documentation-navigation-config.md` |

## API e contratos

### `NavIconId`

```ts
'dashboard' | 'upload' | 'queue'
```

### `NavItem`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `label` | `string` | Texto do menu |
| `href` | `string` | Rota App Router |
| `icon` | `NavIconId` | Ícone mapeado no sidebar |

### `NAV_ITEMS`

| label | href | icon |
|-------|------|------|
| Dashboard & Métricas | `/` | `dashboard` |
| Operações (Upload) | `/operations` | `upload` |
| Fila de Documentos | `/documents` | `queue` |

## Integração futura

- Itens condicionais por permissão de usuário.
- Badge de contagem em `queue` quando a fila tiver pendências.

## Referências

- [documentation-app-sidebar.md](./documentation-app-sidebar.md)

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
