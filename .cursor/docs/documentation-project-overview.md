# Visão geral do projeto

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Plataforma de gestão e processamento de documentos com OCR e enriquecimento de dados. Fluxo previsto: **upload** → **processamento assíncrono** → **acompanhamento de status** → **conclusão ou falha**.

## Localização

| Item | Caminho |
|------|---------|
| README (setup) | `README.md` |
| Regras de produto/UI | `.cursorrules` |
| Documentação | `.cursor/docs/documentation-project-overview.md` |

## Stack

| Tecnologia | Uso |
|------------|-----|
| Next.js 16 (App Router) | Frontend e API Routes |
| TypeScript (strict) | Tipagem |
| PostgreSQL 16 | Persistência (JSONB, FTS) |
| Prisma | ORM e migrations |
| Docker Compose | Ambiente local (`db` + `web`) |
| Material UI | Interface (sem Tailwind) |
| framer-motion | Transições de painéis |
| Recharts | Gráficos do dashboard |

## Estrutura de pastas (resumo)

```
app/                 # Rotas App Router + layouts
src/components/    # Componentes por página/feature
src/ui/              # Peças reutilizáveis agnósticas de rota
src/hooks/           # Hooks compartilhados
src/lib/             # Cliente DB, utilitários
src/config/          # Navegação e configs estáticas
src/theme/           # Tema MUI e tokens
prisma/              # Schema e migrations
```

## Status de implementação (macro)

| Área | Status | Notas |
|------|--------|-------|
| Shell + sidebar + rotas placeholder | Concluído | Dashboard com mock |
| Schema `documents` + FTS | Concluído | Ver doc de banco |
| Upload / OCR / API | Pendente | — |
| Fila `/documents` com dados reais | Pendente | — |

## Referências

- [documentation-index.md](./documentation-index.md)
- Regras: `frontend-architecture-rules.mdc`, `backend-database-rules.mdc`, `docker-infrastructure-rules.mdc`

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
