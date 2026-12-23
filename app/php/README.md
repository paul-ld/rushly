# Rushly, version PHP + MySQL (hébergement mutualisé)

Même API que `server/` (Node + SQLite) : mêmes URL, mêmes réponses JSON, mêmes droits et règles.
L'application (`client/`, `public/`) est servie telle quelle : elle n'a pas été modifiée.
La démo GitHub Pages (`demo/`) continue d'utiliser le serveur JavaScript.

**Mise en ligne : [GUIDE-OVH.md](GUIDE-OVH.md).**

## Organisation

| Dossier | Rôle |
|---|---|
| `src/core.php` | configuration, base MySQL, routeur, équivalents des petites règles de JavaScript |
| `src/util.php` | services, sessions, PIN, fichiers chiffrés, SMS, notifications, zip, limites de tentatives |
| `src/routes/*.php` | les 93 routes (91 de l’API + 2 pages à imprimer), plus `/healthz`, découpées comme dans `server/` (core, service, extras, features) |
| `src/push.php` | notifications push (VAPID + aes128gcm) écrites avec openssl |
| `src/qr.php`, `vendor/qrcode` | QR codes (bibliothèque MIT de Kazuhiko Arase, livrée telle quelle) |
| `src/backup.php`, `cron/cron.php` | tâche planifiée horaire et sauvegarde quotidienne |
| `public/` | `index.php`, `.htaccess`, `.user.ini`, `.ovhconfig`, `verif.php` |
| `build-ovh.sh` | assemble le dossier à mettre en ligne (application construite + PHP), sans secret |
| `tests/` | comparaison Node/PHP, tests de production, push, navigateur |

Aucune dépendance Composer : tout est livré prêt à l'emploi.

## Ce qui change par rapport à Node

| Node | PHP |
|---|---|
| `setInterval` d'une minute (`tick`) | lancé après une réponse, au plus une fois par minute, verrou MySQL `GET_LOCK` ; `cron/cron.php` chaque heure en secours |
| compteurs de tentatives en mémoire | tables `throttle` et `pin_fails` |
| PIN : scrypt | PIN : bcrypt (`password_hash`) |
| code par e-mail : affiché dans la console et renvoyé en développement (`devCode`) | code par e-mail envoyé avec `mail()` (`MAIL_FROM = 'log'` : écrit dans `logs/mail.log`, pour les tests) |
| sans Twilio : code SMS renvoyé en développement (`devCode`) | sans Twilio : code écrit dans `rushly-data/logs/sms.log`, jamais dans la réponse |
| `data/` à côté du code | `rushly-data/` à côté du dossier du site, hors du web |
| variables d'environnement | `rushly-data/config.php` (modèle : `config.example.php`) |

Pertes de précision (pas de processus permanent) : le rappel d'oubli de dépointage, l'alerte au manager et l'envoi
d'une demande d'extras à tout le vivier peuvent partir jusqu'à une heure plus tard s'il n'y a aucune visite (la nuit).
Les alertes de documents, la purge et le classement mensuel n'en sont pas gênés.

## Tests (depuis `app/`, MariaDB ou MySQL lancé avec un utilisateur `rushly`/`rushly`)

```bash
node php/tests/compare.mjs     # 378 réponses Node et PHP identiques, tâches de fond comprises
node php/tests/php.test.mjs    # production : SMS, cookie, X-Demo-As, fichiers, Stripe, limites, sauvegarde
node php/tests/push.test.mjs   # push déchiffré comme par un navigateur
node php/tests/e2e.mjs         # 57 écrans dans Chromium, sans erreur
```

Serveur local : `RUSHLY_DATA=/chemin/donnees php -S 127.0.0.1:8080 php/dev-router.php`.
