# Desafio Técnico Kel Tech

## Visão geral

Plataforma de gestão e processamento de documentos com OCR e enriquecimento de dados. O fluxo previsto é: **upload** → **processamento assíncrono (OCR/enriquecimento)** → **acompanhamento de status** → **conclusão ou falha**.

## Stack

| Tecnologia | Uso |
|------------|-----|
| Next.js 16 (App Router) | Frontend e API Routes |
| TypeScript | Tipagem strict |
| PostgreSQL 16 | Persistência única (JSONB, FTS nativo) |
| Docker Compose | Orquestração local (`db` + `web`) |
| Material UI | Interface (conforme `.cursorrules`) |

## Pré-requisitos

- **Node.js** 20 ou superior
- **Docker Engine** + **Compose V2** (plugin `docker compose`)
- **npm** (ou pnpm/yarn, conforme preferência)

## Instalação do Docker (Ubuntu 24.04)

O Docker **não** vem instalado por padrão. Na raiz do projeto:

```bash
./scripts/install-docker-ubuntu.sh
```

Ou manualmente:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
```

Depois, ative o grupo `docker` na sessão atual:

```bash
newgrp docker
```

Verifique a instalação:

```bash
docker --version
docker compose version
docker info | head -20
```

## Estrutura do projeto

```
.
├── app/                    # App Router (páginas e layout)
├── public/                 # Assets estáticos
├── docker-compose.yml      # Serviços db (PostgreSQL) e web (Next.js)
├── Dockerfile              # Imagem de desenvolvimento da aplicação
├── .env.example            # Template de variáveis de ambiente
└── scripts/
    └── install-docker-ubuntu.sh
```

## Configuração

1. Copie o template de ambiente:

```bash
cp .env.example .env
```

2. Ajuste credenciais ou portas se necessário (ex.: `POSTGRES_PORT=5433` se `5432` estiver ocupada).

| Variável | Descrição | Default |
|----------|-----------|---------|
| `POSTGRES_USER` | Usuário do banco | `app` |
| `POSTGRES_PASSWORD` | Senha do banco | `app_dev_secret` |
| `POSTGRES_DB` | Nome do database | `keltech` |
| `POSTGRES_PORT` | Porta exposta no host | `5432` |
| `DATABASE_URL` | URL para o serviço `web` no Compose | `postgresql://app:...@db:5432/keltech` |

## Como executar

### Com Docker (recomendado)

Sobe PostgreSQL e Next.js em modo desenvolvimento:

```bash
docker compose up -d --build
```

- **App:** http://localhost:3000  
- **PostgreSQL:** `localhost:5432` (usuário/senha/db conforme `.env`)

### Sem Docker (apenas Next.js)

Com o banco já acessível em `localhost`:

```bash
npm install
npm run dev
```

Use no `.env` a URL para o host:

```env
DATABASE_URL=postgresql://app:app_dev_secret@localhost:5432/keltech
```

## Verificação do ambiente

Após instalar o Docker, você pode validar tudo de uma vez:

```bash
./scripts/verify-docker-env.sh
```

Ou manualmente:

```bash
# Status dos containers
docker compose ps

# Logs do PostgreSQL
docker compose logs db --tail 20

# Healthcheck manual do banco
docker compose exec db pg_isready -U app -d keltech
```

Resultado esperado de `pg_isready`: `accepting connections`.

Parar os serviços:

```bash
docker compose down
```

## API e fluxos principais

Em implementação futura (`src/app/api/`):

| Rota | Método | Descrição |
|------|--------|-----------|
| `/api/upload` | POST | Upload assíncrono → `202 Accepted` |
| Documentos | GET | Listagem e status |

## Status de implementação

| Funcionalidade | Status | Notas |
|----------------|--------|-------|
| Scaffold Next.js | Concluído | Página inicial padrão |
| Docker + PostgreSQL | Concluído | `docker-compose.yml`, healthcheck, volume nomeado |
| Schema `documents` / OCR | Pendente | Ver regras em `.cursor/rules/backend-database-rules.mdc` |
| UI MUI / upload | Pendente | Ver `.cursorrules` |

## Scripts disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Servidor de desenvolvimento Next.js |
| `npm run build` | Build de produção |
| `npm run start` | Servidor de produção |
| `npm run lint` | ESLint |
| `docker compose up -d --build` | Sobe `db` + `web` em background |
| `docker compose down` | Para e remove containers (mantém volume `postgres_data`) |
