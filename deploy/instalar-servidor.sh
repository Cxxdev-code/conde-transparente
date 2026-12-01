#!/usr/bin/env bash
# Prepara uma VPS Ubuntu nova para o Conde Transparente. Roda UMA vez, como root.
#   - instala Docker
#   - liga o firewall (só SSH, HTTP e HTTPS)
#   - cria 2 GB de swap (o build da API com Maven precisa de folga de memória)
#   - desliga login por senha no SSH (só chave)
#   - gera /opt/conde/deploy/.env com uma senha aleatória para o banco
#   - agenda o coletor toda segunda-feira às 6h
set -euo pipefail

PASTA=/opt/conde

echo "==> Atualizando o sistema"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -y -q

echo "==> Instalando Docker"
apt-get install -y -q docker.io docker-compose-v2 ufw
systemctl enable --now docker

echo "==> Firewall: libera só SSH (22), HTTP (80) e HTTPS (443)"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> Memória de troca (swap) de 2 GB"
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> SSH só por chave (sem senha)"
mkdir -p /etc/ssh/sshd_config.d
cat > /etc/ssh/sshd_config.d/99-conde.conf <<'EOF'
PasswordAuthentication no
PermitRootLogin prohibit-password
EOF
systemctl reload ssh || systemctl reload sshd || true

echo "==> Pasta do projeto e senha do banco"
mkdir -p "$PASTA/deploy"
if [ ! -f "$PASTA/deploy/.env" ]; then
  SENHA=$(openssl rand -hex 24)
  # Domínio grátis provisório: o sslip.io transforma o IP em nome (1.2.3.4 -> 1-2-3-4.sslip.io)
  IP=$(hostname -I | awk '{print $1}')
  cat > "$PASTA/deploy/.env" <<EOF
DB_NAME=conde_transparente
DB_USER=conde
DB_PASSWORD=$SENHA
DOMINIO=${IP//./-}.sslip.io
EOF
  chmod 600 "$PASTA/deploy/.env"
  echo "    .env criado com senha aleatória (fica só no servidor)"
fi

echo "==> Coletor agendado: toda segunda às 6h"
cat > /etc/cron.d/conde-coletor <<EOF
0 6 * * 1 root cd $PASTA/deploy && docker compose --profile coleta run --rm coletor >> /var/log/conde-coletor.log 2>&1
EOF

echo "==> Pronto. Agora rode o publicar.sh a partir do seu computador."
