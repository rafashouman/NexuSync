#!/usr/bin/env bash
# Deploy do NexuSync na VPS. Cópia instalada em /usr/local/bin/deploy-nexusync.
# Alterou este arquivo? Depois do push, instale na VPS, como root:
#   install -m 755 /srv/apps/nexusync/scripts/deploy-nexusync.sh /usr/local/bin/deploy-nexusync
#
# O build roda fora da pasta em produção: se falhar, o site no ar não é tocado.
set -Eeuo pipefail

APP_DIR="/srv/apps/nexusync"
BUILD_DIR="/srv/apps/nexusync-build"
BRANCH="main"
LOCK_FILE="/var/lock/nexusync-deploy.lock"
HEALTH_URL="http://127.0.0.1:3001/"

exec 9>"$LOCK_FILE"

if ! flock -n 9; then
  echo "Outro deploy do NexusSync já está em execução."
  exit 1
fi

cd "$APP_DIR"

echo "Atualizando código..."
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

echo "Preparando pasta de build..."
rm -rf "$BUILD_DIR"
mkdir -m 700 "$BUILD_DIR"
git archive HEAD | tar -x -C "$BUILD_DIR"
for f in "$APP_DIR"/.env*; do
  if [ -f "$f" ]; then cp -a "$f" "$BUILD_DIR/"; fi
done
if [ -d "$APP_DIR/public" ]; then
  mkdir -p "$BUILD_DIR/public"
  cp -a "$APP_DIR/public/." "$BUILD_DIR/public/"
fi

cd "$BUILD_DIR"

echo "Instalando dependências..."
npm ci

echo "Gerando build..."
npm run build

echo "Validando build standalone..."
test -f .next/standalone/server.js
test -d .next/static

echo "Copiando assets estáticos..."
mkdir -p .next/standalone/.next
rm -rf .next/standalone/.next/static
cp -a .next/static .next/standalone/.next/static

if [ -d public ]; then
  rm -rf .next/standalone/public
  cp -a public .next/standalone/public
fi

rm -f .next/standalone/.env.local .next/standalone/.env.production
chown -R deploy:deploy .next

echo "Publicando..."
cd "$APP_DIR"
rm -rf .next-old
if [ -d .next ]; then mv .next .next-old; fi
mv "$BUILD_DIR/.next" .next

echo "Reiniciando NexusSync..."
healthy() {
  systemctl restart nexusync || return 1
  for _ in $(seq 1 30); do
    sleep 2
    if curl -fsS -o /dev/null --max-time 5 "$HEALTH_URL"; then return 0; fi
  done
  return 1
}

if ! healthy; then
  echo "O app não respondeu. Voltando para a versão anterior..."
  if [ -d .next-old ]; then
    rm -rf .next
    mv .next-old .next
    systemctl restart nexusync
  fi
  exit 1
fi

rm -rf "$BUILD_DIR"
echo "Deploy do NexusSync concluído."
