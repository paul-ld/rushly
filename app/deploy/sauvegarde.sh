#!/bin/sh
# Copie la base et les fichiers chiffrés dans ~/sauvegardes (à lancer chaque nuit avec cron).
set -e
cd "$(dirname "$0")"
mkdir -p ~/sauvegardes
docker compose exec -T rushly node -e "new (require('node:sqlite').DatabaseSync)('/data/rush.db').exec(\"VACUUM INTO '/data/sauvegarde.db'\")"
docker compose cp rushly:/data - | gzip > ~/sauvegardes/rushly-$(date +%F).tar.gz
docker compose exec -T rushly rm -f /data/sauvegarde.db
find ~/sauvegardes -name 'rushly-*.tar.gz' -mtime +30 -delete
