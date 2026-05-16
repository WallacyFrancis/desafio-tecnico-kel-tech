#!/usr/bin/env bash
# Valida instalação do Docker e o ambiente do compose (db + web).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "==> Verificando Docker..."
command -v docker >/dev/null || {
  echo "ERRO: docker não encontrado. Execute: ./scripts/install-docker-ubuntu.sh"
  exit 1
}

docker --version
docker compose version

echo "==> Verificando daemon..."
docker info >/dev/null || {
  echo "ERRO: daemon Docker inacessível. Inicie com: sudo systemctl start docker"
  exit 1
}

if [[ ! -f .env ]]; then
  echo "==> Criando .env a partir de .env.example..."
  cp .env.example .env
fi

echo "==> Subindo serviços..."
docker compose up -d --build

echo "==> Aguardando healthcheck do PostgreSQL..."
for i in $(seq 1 30); do
  if docker compose exec -T db pg_isready -U "${POSTGRES_USER:-app}" -d "${POSTGRES_DB:-keltech}" 2>/dev/null | grep -q "accepting connections"; then
    echo "PostgreSQL: accepting connections"
    break
  fi
  if [[ "$i" -eq 30 ]]; then
    echo "ERRO: PostgreSQL não ficou healthy a tempo."
    docker compose logs db --tail 30
    exit 1
  fi
  sleep 2
done

echo "==> Status dos containers:"
docker compose ps

echo ""
echo "Ambiente OK."
echo "  App:  http://localhost:3000"
echo "  DB:   localhost:${POSTGRES_PORT:-5432}"
