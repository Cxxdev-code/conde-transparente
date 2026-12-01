#!/usr/bin/env bash
# Publica a versão atual (branch main) na VPS. Roda no SEU computador (Git Bash).
# Uso:  ./deploy/publicar.sh IP_DA_VPS
#
# O que faz:
#   1. compila o site (React) aqui no computador
#   2. empacota api/, coletor/, deploy/ e site/dist e envia para a VPS
#   3. na VPS, reconstrói e reinicia os containers (banco, API e site)
set -euo pipefail

IP="${1:?Informe o IP da VPS: ./deploy/publicar.sh 1.2.3.4}"
CHAVE="$HOME/.ssh/conde_vps"
SSH="ssh -i $CHAVE -o StrictHostKeyChecking=accept-new root@$IP"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
PACOTE="$(mktemp -d)/conde.tar.gz"

echo "==> Compilando o site"
(cd "$RAIZ/site" && npm ci --silent && npm run build --silent)

echo "==> Empacotando (só arquivos versionados + o site compilado)"
cd "$RAIZ"
git archive --format=tar HEAD api coletor deploy > "${PACOTE%.gz}"
tar -rf "${PACOTE%.gz}" site/dist
gzip -f "${PACOTE%.gz}"

echo "==> Enviando para a VPS"
scp -i "$CHAVE" -o StrictHostKeyChecking=accept-new "$PACOTE" "root@$IP:/tmp/conde.tar.gz"

echo "==> Atualizando os containers"
$SSH bash -s <<'EOF'
set -euo pipefail
cd /opt/conde
# Troca o código, mas preserva o .env (senha do banco) que já está no servidor.
find . -mindepth 1 -maxdepth 1 ! -name deploy -exec rm -rf {} +
find deploy -mindepth 1 ! -name .env -exec rm -rf {} + 2>/dev/null || true
tar -xzf /tmp/conde.tar.gz -C /opt/conde
rm /tmp/conde.tar.gz
cd deploy
docker compose up -d --build
docker image prune -f > /dev/null
docker compose ps
EOF

DOMINIO=$($SSH "grep ^DOMINIO= /opt/conde/deploy/.env | cut -d= -f2")
echo "==> Publicado: https://$DOMINIO"
