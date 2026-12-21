# Mettre Rushly en ligne sur un VPS OVHcloud (Node + Docker)

> **Hébergement OVH « Perso » (mutualisé, PHP + MySQL, sans VPS) : suivez plutôt [php/GUIDE-OVH.md](php/GUIDE-OVH.md).**

Rushly est une application Node (Express + SQLite). Le plus simple : un **VPS OVHcloud** avec Docker.
Le site de présentation et la démo (`index.html`, `demo/`) restent sur GitHub Pages.

## 1. Commander le serveur (OVHcloud)

1. OVHcloud → **Bare Metal Cloud → VPS** → offre « VPS-1 » (2 Go de RAM suffisent).
2. Image : **Ubuntu 24.04**. Ajoutez votre clé SSH si vous en avez une.
3. Notez l'adresse IP reçue par e-mail.

## 2. Le nom de domaine

Dans **Web Cloud → Noms de domaine → votre domaine → Zone DNS**, ajoutez :

| Type | Sous-domaine | Cible |
|------|--------------|-------|
| A    | app          | IP du VPS |

(Ici : `app` pour obtenir `app.rushly.ch`. Comptez quelques minutes à quelques heures.)

Si `rushly.ch` n'est pas géré chez OVHcloud, ajoutez cette ligne A chez le registraire du domaine (Infomaniak, Hostpoint…).

## 3. Installer Rushly sur le VPS

```bash
ssh ubuntu@IP_DU_VPS
```

```bash
curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker $USER && newgrp docker
```

```bash
git clone https://github.com/paul-ld/rushly.git && cd rushly/app
```

```bash
cp .env.example .env && nano .env
```

Dans `.env`, gardez `DOMAIN=app.rushly.ch` et `APP_URL=https://app.rushly.ch`. Puis :

```bash
cd deploy && docker compose --env-file ../.env up -d --build
```

Caddy obtient le certificat HTTPS tout seul. Ouvrez `https://app.rushly.ch` : la page de connexion s'affiche.

## 4. Premier compte

Entrez votre numéro. Sans Twilio, le code s'affiche dans les journaux :

```bash
docker compose logs rushly | grep SMS
```

Créez ensuite l'établissement : vous en êtes le propriétaire, et vous invitez l'équipe depuis **Équipe**.
Pour de vrais SMS, ouvrez un compte Twilio et remplissez `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` dans `.env`, puis relancez :

```bash
docker compose --env-file ../.env up -d
```

## 5. Sauvegardes (important)

Toutes les données sont dans le volume `rushly-data` (base SQLite + fichiers chiffrés + clé de chiffrement `secret.json`).
Sauvegarde chaque nuit à 3 h :

```bash
(crontab -l 2>/dev/null; echo "0 3 * * * $HOME/rushly/app/deploy/sauvegarde.sh") | crontab -
```

Gardez aussi une copie hors du VPS (OVHcloud propose les « snapshots » de VPS).

## 6. Mettre à jour

```bash
cd ~/rushly && git pull && cd app/deploy && docker compose --env-file ../.env up -d --build
```

## Sans Docker

Node 22.13 ou plus récent :

```bash
cd app && npm ci && npm run build && npm start
```

L'application écoute sur le port 3000 (variable `PORT`). Mettez-la derrière un proxy HTTPS (Caddy, Nginx) :
le cookie de session n'est envoyé qu'en HTTPS en production.
