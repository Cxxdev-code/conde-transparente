#!/usr/bin/env bash
# Publica a versão atual (branch main) na VPS. Roda no SEU computador (Git Bash).
# Uso:  ./deploy/publicar.sh IP_DA_VPS
#
# O que faz:
#   1. compila o site (React) aqui no computador
#   2. empacota api/, coletor/, deploy/ e site/dist e envia para a VPS
#   3. na VPS, atualiza o site e só reconstrói a API se o código dela mudou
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
# Identificador do código da API neste commit: se não mudou, a API não é reiniciada
# (reiniciar deixa o site sem dados por uns 15 segundos).
VERSAO_API=$(git rev-parse HEAD:api)
$SSH "VERSAO_API=$VERSAO_API bash -s" <<'REMOTO'
set -euo pipefail
cd /opt/conde
# Troca o código, mas preserva o .env (senha do banco) e a versão da API já publicada.
find . -mindepth 1 -maxdepth 1 ! -name deploy -exec rm -rf {} +
find deploy -mindepth 1 ! -name .env ! -name .versao-api -exec rm -rf {} + 2>/dev/null || true
tar -xzf /tmp/conde.tar.gz -C /opt/conde
rm /tmp/conde.tar.gz
cd deploy

if [ "$(cat .versao-api 2>/dev/null)" = "$VERSAO_API" ]; then
  echo "    API sem mudanças: continua rodando, sem reiniciar"
  docker compose up -d banco api
else
  echo "    API mudou: reconstruindo"
  docker compose up -d --build banco api
  echo "$VERSAO_API" > .versao-api
fi
docker compose build -q coletor

# O site é uma pasta trocada a cada publicação: recria o Caddy para ele enxergar a pasta nova.
docker compose up -d --force-recreate site
docker image prune -f > /dev/null
docker compose ps
REMOTO

DOMINIO=$($SSH "grep ^DOMINIO= /opt/conde/deploy/.env | cut -d= -f2")
echo "==> Publicado: https://$DOMINIO"
