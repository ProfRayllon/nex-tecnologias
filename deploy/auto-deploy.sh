#!/bin/sh
# Atualização automática da produção: a cada minuto (cron), confere se o GitHub tem commit novo
# na branch main de cada sistema da VPS; se tiver, baixa e reconstrói com Docker Compose.
#
# Instalação na VPS (uma vez):
#   install -m 755 /opt/nex/deploy/auto-deploy.sh /usr/local/bin/auto-deploy
#   echo '* * * * * root /usr/local/bin/auto-deploy >> /var/log/auto-deploy.log 2>&1' > /etc/cron.d/auto-deploy
# Acompanhar: tail -f /var/log/auto-deploy.log

set -u
PASTAS="/opt/nex /opt/jornada-sava"

# Só uma execução por vez (um build pode passar de um minuto).
exec 9>/var/lock/auto-deploy.lock
flock -n 9 || exit 0

for pasta in $PASTAS; do
  cd "$pasta" 2>/dev/null || continue
  git fetch -q origin main 2>/dev/null || { echo "$(date '+%F %T') $pasta: falha ao consultar o GitHub"; continue; }
  atual=$(git rev-parse HEAD)
  novo=$(git rev-parse origin/main)
  [ "$atual" = "$novo" ] && continue

  echo "$(date '+%F %T') $pasta: atualizando ${atual%"${atual#???????}"} -> $(git log --oneline -1 origin/main)"
  if git merge -q --ff-only origin/main && docker compose up -d --build >/tmp/auto-deploy-build.log 2>&1; then
    echo "$(date '+%F %T') $pasta: no ar"
  else
    echo "$(date '+%F %T') $pasta: ERRO na atualização"
    tail -20 /tmp/auto-deploy-build.log
  fi
done
