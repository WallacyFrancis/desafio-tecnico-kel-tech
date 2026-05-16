#!/usr/bin/env bash
# Instala Docker Engine e Compose V2 no Ubuntu (requer sudo).
set -euo pipefail

echo "==> Atualizando índice de pacotes..."
sudo apt update

echo "==> Instalando docker.io e docker-compose-v2..."
sudo apt install -y docker.io docker-compose-v2

echo "==> Habilitando e iniciando o serviço Docker..."
sudo systemctl enable --now docker

echo "==> Adicionando usuário atual ao grupo docker..."
sudo usermod -aG docker "$USER"

echo ""
echo "Instalação concluída."
echo "Execute 'newgrp docker' ou faça logout/login antes de rodar 'docker compose' sem sudo."
