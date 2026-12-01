#!/usr/bin/env bash
# Publica o site (React) na Netlify: https://condetransparente.netlify.app
# Roda no SEU computador (Git Bash). Precisa ter feito "npx netlify-cli login" uma vez.
#
# A API continua na VPS: o arquivo site/public/_redirects faz a Netlify
# repassar tudo que começa com /api para a VPS.
set -euo pipefail

SITE_ID="8d683143-58d4-4766-983b-8c8a4b5664f7"   # projeto "condetransparente" na Netlify
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Compilando o site"
cd "$RAIZ/site"
npm ci --silent
npm run build --silent

echo "==> Enviando para a Netlify"
npx --yes netlify-cli deploy --prod --dir dist --site "$SITE_ID" --message "${1:-Atualização do site}"

echo "==> Publicado: https://condetransparente.netlify.app"
