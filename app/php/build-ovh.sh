#!/usr/bin/env bash
# Prépare le dossier à mettre en ligne sur l'hébergement OVH (PHP + MySQL), sans aucun secret.
#   bash php/build-ovh.sh [dossier]   (depuis app/, après npm ci)
# Résultat : index.php, .htaccess, l'application (app.js, style.css…), src/, vendor/, cron/.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT="${1:-dist-ovh}"
node build.mjs
rm -rf "$OUT" && mkdir -p "$OUT"
cp public/index.html public/app.js public/style.css public/sw.js public/manifest.webmanifest public/icon.svg public/icon-192.png public/icon-512.png public/robots.txt public/sitemap.xml "$OUT/"
# Nouvelle adresse à chaque version : le navigateur ne garde pas l'ancienne application en mémoire
for f in app.js style.css; do sed -i "s#\"/$f\"#\"/$f?v=$(sha1sum "$OUT/$f" | cut -c1-10)\"#" "$OUT/index.html"; done
cp php/public/index.php php/public/verif.php php/public/.htaccess php/public/.user.ini php/public/.ovhconfig "$OUT/"
cp -r php/src php/vendor php/cron "$OUT/"
cp server/pages.json "$OUT/src/pages.json"
cp -r server/legal "$OUT/src/legal"
cp php/config.example.php "$OUT/src/config.example.php"
cat > "$OUT/LISEZMOI.txt" <<'TXT'
Rushly, version pour hébergement mutualisé (PHP 8.2+ et MySQL).
Ce dossier ne contient aucun secret. La configuration (config.php) et les données
vont dans le dossier rushly-data, à côté de ce dossier et hors du dossier web.
Guide pas à pas : app/php/GUIDE-OVH.md sur GitHub.
TXT
# Aucun secret ne doit partir : contrôle
if grep -rlE "sk_live|sk_test_[A-Za-z0-9]{10}|whsec_[A-Za-z0-9]{10}" "$OUT" | grep -v config.example.php; then echo "Secret trouvé, arrêt" >&2; exit 1; fi
find "$OUT" -name '*.php' -exec php -l {} \; | grep -v '^No syntax errors' || true
echo "Prêt dans $OUT"
