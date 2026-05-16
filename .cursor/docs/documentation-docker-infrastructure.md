# Docker infrastructure

> Última revisão alinhada ao código: 2026-05-16

## Visão geral

Orquestração local com dois serviços: PostgreSQL 16 (`db`) e Next.js em dev (`web`), rede isolada e volume nomeado para persistência.

## Localização

| Item | Caminho |
|------|---------|
| Compose | `docker-compose.yml` |
| Imagem app | `Dockerfile` |
| Script Ubuntu | `scripts/install-docker-ubuntu.sh` |
| Template env | `.env.example` |
| Regra | `.cursor/rules/docker-infrastructure-rules.mdc` |
| Documentação | `.cursor/docs/documentation-docker-infrastructure.md` |

## Responsabilidade

Subir banco saudável antes da aplicação e expor app em `http://localhost:3000`.

## Serviços

| Serviço | Imagem / build | Porta | Notas |
|---------|----------------|-------|-------|
| `db` | `postgres:16-alpine` | `${POSTGRES_PORT:-5432}:5432` | Healthcheck `pg_isready` |
| `web` | `build: .` | `3000:3000` | `depends_on` db healthy |

## Variáveis de ambiente

| Variável | Descrição | Default dev |
|----------|-----------|-------------|
| `POSTGRES_USER` | Usuário DB | `app` |
| `POSTGRES_PASSWORD` | Senha DB | `app_dev_secret` |
| `POSTGRES_DB` | Database | `keltech` |
| `POSTGRES_PORT` | Porta no host | `5432` |
| `DATABASE_URL` | URL no container `web` | `postgresql://...@db:5432/keltech` |

## Fluxo

```bash
cp .env.example .env
docker compose up -d
# App: http://localhost:3000
# Migrations no host:
DATABASE_URL="postgresql://app:app_dev_secret@localhost:5432/keltech" npm run db:migrate
```

## Restrições (regra de infra)

- **Proibido:** MongoDB, MySQL, Elasticsearch no compose.
- Volume **nomeado** `postgres_data` — não usar filesystem efêmero do container.
- Não remover `healthcheck` do `db`.

## Histórico

| Data | Alteração |
|------|-----------|
| 2026-05-16 | Documentação inicial |
