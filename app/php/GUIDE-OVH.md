# Mettre Rushly en ligne sur l'hébergement OVHcloud « Perso »

Résultat : **https://app.rushly.ch**, sur votre hébergement actuel (cluster130). Pas de VPS, pas de SSH, pas de Node.
Comptez **30 à 45 minutes**, plus l'attente du certificat SSL (souvent quelques minutes, au pire quelques heures).

Vous n'avez **rien à commander ni à payer** : tout se fait avec ce que comprend l'offre Perso.

## Comment ça marche, en bref

```
GitHub (main)  ──►  GitHub Actions teste, puis prépare la branche « ovh-deploy »  ──►  OVH la récupère dans ~/rushly
                                                                                     site : https://app.rushly.ch
~/rushly-data  (hors du dossier web, jamais sur GitHub) : config.php, clés, fichiers chiffrés, journaux, sauvegardes
```

Sur votre espace FTP, vous aurez donc, à côté de `www` (votre site actuel, qui ne bouge pas) :

```
~/www            votre site actuel, inchangé
~/rushly         l'application (mise à jour automatiquement depuis GitHub)
~/rushly-data    vos réglages et vos données (créé par vous, étape 4)
```

---

## Étape 0 : la branche `ovh-deploy` (déjà faite)

La branche **`ovh-deploy`** existe déjà dans `paul-ld/rushly` : c'est elle qu'OVH va récupérer.
Elle est refaite automatiquement (onglet **Actions**, travail « OVH (PHP) ») à chaque modification de `main`,
seulement si tous les tests passent. Elle ne contient que le code, aucun secret : le dépôt peut rester public.

## Étape 1 : créer la base MySQL

1. [Espace client OVHcloud](https://www.ovh.com/manager/) → **Web Cloud** → **Hébergements** → `rushlys.cluster130.hosting.ovh.net`.
2. Onglet **Bases de données** → **Créer une base de données**.
3. Choisissez **MySQL**, la version la plus récente proposée (8.0), et le type **Base de données incluse**.
4. Utilisateur : par exemple `rushly` (OVH ajoute un préfixe). Mot de passe : un mot de passe long, **notez-le**.
5. Validez. La création prend quelques minutes.
6. Une fois créée, notez les 4 informations affichées dans la liste :
   - **Serveur** (de la forme `rushlysxxx.mysql.db`)
   - **Nom de la base**
   - **Utilisateur**
   - le **mot de passe** choisi

Rushly crée lui-même ses tables au premier passage : il n'y a rien à importer.

## Étape 2 : ajouter `app.rushly.ch` au multisite

1. Toujours dans l'hébergement → onglet **Multisite** → **Ajouter un domaine ou un sous-domaine**.
2. **Ajouter un domaine enregistré chez OVHcloud** → choisissez `rushly.ch` → **Suivant**.
3. Remplissez :
   - **Sous-domaine** : `app`
   - **Dossier racine** : `rushly` (exactement, sans `www/` devant)
   - **SSL** : coché ✅
   - **Configurer automatiquement la zone DNS** : coché ✅ (le DNS de rushly.ch est chez OVH)
   - Ne cochez pas « Créer aussi le sous-domaine www.app.rushly.ch ».
   - Firewall et CDN : laissez par défaut.
4. **Suivant** → **Valider**. La ligne `app.rushly.ch` apparaît, statut « En cours » puis « Activé ».

> Si un enregistrement `app` existait déjà dans la zone DNS (essais précédents), OVH le remplace.
> Sinon : **Noms de domaine → rushly.ch → Zone DNS**, supprimez l'ancien enregistrement `app` puis refaites l'étape.

## Étape 3 : relier le dossier à GitHub

1. Onglet **Multisite**, sur la ligne `app.rushly.ch`, cliquez sur **⋯** → **Configurer Git**
   (ou **Ajouter un dépôt Git**, selon l'affichage).
2. Remplissez :
   - **Dépôt** : `https://github.com/paul-ld/rushly.git`
   - **Branche** : `ovh-deploy`
3. Validez. OVH télécharge la branche dans `~/rushly` (une à deux minutes).
4. **Mise à jour automatique** : OVH affiche une **adresse de webhook**. Copiez-la, puis sur GitHub :
   **Settings → Webhooks → Add webhook** → collez-la dans **Payload URL**, **Content type** : `application/json`,
   événement **Just the push event** → **Add webhook**.
   Ensuite, chaque mise à jour de `main` est en ligne quelques minutes après.

> OVH demande un dossier vide : si l'étape échoue, supprimez le dossier `rushly` créé à l'étape 2
> (par FTP, voir étape 4) puis recommencez.
>
> **Plan B sans Git** : sur GitHub → **Actions** → dernier travail « OVH (PHP) » → en bas, **Artifacts** → `rushly-ovh` :
> c'est le contenu du site. Décompressez-le et envoyez-le par SFTP dans `~/rushly` (fichiers cachés compris :
> `.htaccess`, `.user.ini`, `.ovhconfig`).

## Étape 4 : le dossier de données et la configuration

Il faut un logiciel FTP, par exemple **FileZilla** (gratuit).

1. Hébergement → onglet **FTP - SSH** : notez le **serveur** (`ftp.cluster130.hosting.ovh.net`), le **login**,
   et changez le mot de passe si vous ne l'avez plus.
2. FileZilla → Hôte `sftp://ftp.cluster130.hosting.ovh.net`, port `22`, votre login et mot de passe → **Connexion rapide**.
3. À la racine (là où vous voyez `www` et `rushly`), **créez le dossier `rushly-data`**.
4. Sur votre ordinateur, ouvrez le modèle [`config.example.php`](config.example.php) (aussi présent sur le serveur dans
   `rushly/src/config.example.php`), remplissez au minimum :
   ```php
   'DB_HOST' => 'rushlysxxx.mysql.db',  // « Serveur » de l'étape 1
   'DB_NAME' => '…',                    // nom de la base
   'DB_USER' => '…',                    // utilisateur
   'DB_PASS' => '…',                    // mot de passe
   'APP_URL' => 'https://app.rushly.ch',
   ```
5. Enregistrez-le sous le nom **`config.php`** et envoyez-le dans **`rushly-data`**.

C'est tout : au premier passage, Rushly crée dans `rushly-data` le fichier `secret.json` (clés de chiffrement des
photos et documents, clés des notifications), puis les dossiers `files`, `logs` et `sauvegardes`.

## Étape 5 : PHP 8.4

Le site contient un fichier `.ovhconfig` qui demande **PHP 8.4** pour `app.rushly.ch`.
Vérifiez à l'étape 7 que la page de contrôle affiche bien 8.4. Sinon : hébergement → onglet **Informations générales**
→ **Version PHP globale** → **Modifier** → **8.4**, environnement **production**.

## Étape 6 : le certificat SSL (https)

1. Hébergement → **Informations générales** → **Certificat SSL** : il doit indiquer **Let's Encrypt**.
2. Si `app.rushly.ch` n'est pas encore couvert : **⋯** → **Régénérer le certificat SSL**.
   (Le multisite doit avoir la colonne SSL « Activé ».) Comptez de quelques minutes à quelques heures.
3. Rushly redirige tout seul `http://` vers `https://`.

## Étape 7 : vérifier

Ouvrez **https://app.rushly.ch/verif.php**. Chaque ligne doit être verte ✓, sauf « Sauvegarde quotidienne »
tant que l'étape 8 n'a pas tourné. La page n'affiche aucun mot de passe ni clé.

| Ligne rouge | Quoi faire |
|---|---|
| Connexion à la base MySQL | Vérifiez les 4 valeurs de `config.php` (étape 1). Le serveur se termine par `.mysql.db`. |
| Dossier de données trouvé / config.php | Le dossier doit s'appeler `rushly-data` et être **à côté** de `rushly`, pas dedans. |
| PHP 8.2 ou plus | Étape 5. |
| post_max_size | Le fichier `.user.ini` du site est pris en compte au bout de 5 minutes environ. |
| HTTPS actif | Étape 6, patientez. |

## Étape 8 : la tâche planifiée (CRON, une fois par heure)

Les rappels (oubli de dépointage, documents qui expirent, classement du mois…) se lancent tout seuls quand quelqu'un
utilise l'application. La tâche planifiée est le filet de sécurité de la nuit, et elle fait la sauvegarde du jour.

1. Hébergement → onglet **Tâches planifiées - Cron** → **Ajouter une planification**.
2. **Commande à exécuter** : `rushly/cron/cron.php`
3. **Langage** : PHP 8.4
4. **Activation** : activée. **Rapport par e-mail** : à vous de voir (utile au début).
5. **Fréquence** (mode simple) : **chaque jour**, **toutes les heures**.
6. Validez. Une heure plus tard, la page `verif.php` doit montrer une « Sauvegarde quotidienne » récente.

## Étape 9 : premier compte

1. Ouvrez **https://app.rushly.ch/inscription**, choisissez **Gérant**, votre offre et votre établissement, puis tapez votre
   adresse e-mail et **Recevoir un code par e-mail**.
2. Le code arrive par e-mail, envoyé par votre hébergement OVH, sans abonnement. Regardez aussi dans les courriers indésirables.
   Il n'est jamais affiché dans l'application ni renvoyé par le serveur.
3. Tapez le code : l'établissement est créé et vous en êtes le gérant. Il s'ouvre après le paiement de l'offre (étape 10).

> **Compte offert, sans paiement** : dans `config.php`, `'FREE_ACCOUNTS' => ['adresse e-mail' => 'empreinte du mot de passe']`.
> Le compte est créé tout seul dans la minute, avec un e-mail de confirmation, et ses établissements ont l'offre Service.
> Mettez l'empreinte (`password_hash`), jamais le mot de passe. Le mot de passe se change dans **Mon profil**.

> **L'e-mail n'arrive pas ?** Espace client OVH > Hébergements > votre hébergement > **Plus > Scripts e-mails** : l'envoi doit être
> actif, et les erreurs y sont affichées. L'expéditeur est `noreply@rushly.ch` ; vous pouvez le changer avec `MAIL_FROM` dans `config.php`.
> Pour limiter les indésirables, la zone DNS de rushly.ch doit avoir un enregistrement SPF qui contient `include:mx.ovh.com`.

> **Plus tard, par SMS (payant)** : créez un compte [Twilio](https://www.twilio.com/), puis remplissez
> `TWILIO_SID`, `TWILIO_TOKEN` et `TWILIO_FROM` dans `config.php` (pas besoin de redéployer). L'application demande alors le numéro
> de téléphone ; ceux qui ont un compte par e-mail continuent avec leur adresse (« Utiliser mon adresse e-mail »).
> `TWILIO_FROM` : un nom d'expéditeur (`Rushly`), un numéro Twilio (`+41…`) ou un service de messagerie (`MG…`).
> Dans Twilio, n'autorisez l'envoi que vers vos pays (**Messaging → Settings → Geo permissions**) : cela évite les abus.
> **Compte créé avant avec un numéro** : ouvrez `https://app.rushly.ch/connexion?tel=1`. Sans Twilio, le code est écrit dans
> `rushly-data/logs/sms.log` (ouvrez-le avec FileZilla).

## Étape 10 : paiement (Whop)

1. Sur Whop, créez l'entreprise, les produits **Rushly Essentiel** et **Rushly Service**, et leurs 8 tarifs sans essai gratuit.
2. **Developer** : une clé API (droits `checkout_configuration:create`, `checkout_configuration:basic:read`, `plan:create`,
   `access_pass:create`, `access_pass:update`) et un webhook vers `https://app.rushly.ch/api/whop/webhook` avec les événements
   `membership.activated` et `membership.deactivated`.
3. Dans `config.php`, remplissez `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`, `WHOP_COMPANY_ID`, `WHOP_PROMO_MULTI` et les 8 lignes de
   `WHOP_PLANS` (modèle dans `src/config.example.php`). `verif.php` doit afficher « configuré, 8 tarifs sur 8, webhook configuré ».

## Sauvegardes

| Quoi | Où | Durée |
|---|---|---|
| Base (export SQL compressé) + photos et documents (chiffrés) | `rushly-data/sauvegardes`, chaque jour par la tâche planifiée | 30 jours |
| Instantanés de l'hébergement | OVH, automatique (onglet **FTP - SSH** → **Restaurer une sauvegarde**) | 14 jours |
| Base MySQL | OVH, automatique (onglet **Bases de données** → **⋯** → **Restaurer une sauvegarde**) | plusieurs jours |

À faire vous-même, une fois par mois : téléchargez le dossier `rushly-data/sauvegardes` sur votre ordinateur.
**Gardez à part une copie de `rushly-data/secret.json`** (et de `config.php`) : sans `secret.json`,
les photos et documents sauvegardés ne peuvent plus être lus.

Restaurer la base : onglet **Bases de données** → **⋯** → **Importer un fichier** → choisissez un `base-….sql.gz`.
Restaurer les fichiers : décompressez `fichiers-….tar.gz` dans `rushly-data/files`.

## Mettre à jour Rushly

Une modification fusionnée dans `main` est testée par GitHub Actions, puis publiée dans `ovh-deploy`. Pour la mettre en ligne :
**Multisite → `app.rushly.ch` → ⋯ → Déployer Git** (automatique si le webhook de l'étape 3 est en place). Si l'un des tests échoue, rien n'est mis en ligne.

## Bon à savoir

- **Site de présentation** : `https://rushly.ch`. Une seule fois : **Multisite → `rushly.ch` → Modifier**, dossier racine `rushly-site`
  (nouveau dossier, `www` reste intact), puis **Configurer Git** avec ce dépôt et la branche `main`. Pareil pour `www.rushly.ch`.
  Ensuite, après une fusion qui touche `index.html` : **Déployer Git** sur cette ligne. C'est cette adresse que Google référence (`robots.txt`, `sitemap.xml` à la racine).

## Connexion Google (facultatif, gratuit)

1. [console.cloud.google.com](https://console.cloud.google.com) → **Google Auth Platform** : application « Rushly », audience **Externe**, puis **Publier l'application**.
2. **Clients → Créer un client → Application Web**. URI de redirection autorisé, à l'identique : `https://app.rushly.ch/api/auth/google/callback`.
3. Dans `rushly-data/config.php`, remplissez `GOOGLE_CLIENT_ID` et `GOOGLE_CLIENT_SECRET`. Le bouton « Continuer avec Google » apparaît aussitôt.

## Pages légales et case « J'accepte »

Les textes sont dans `app/server/legal`, sans nom ni adresse. L'identité vient du bloc `'LEGAL'` de `rushly-data/config.php`
(modèle dans `config.example.php`). Tant que `PERSON`, `ADDRESS`, `PHONE` et `DATE` ne sont pas remplis, les conditions ne sont pas
publiées et la case n'apparaît pas. Changez `DATE` à chaque nouvelle version ; mettez `REGISTERED` à `true` une fois l'entreprise immatriculée.
Chaque acceptation est datée, et le texte exact est gardé dans `rushly-data/conditions`.

**Effacement après résiliation** : 12 mois après la fin de l'abonnement (`EST_RETENTION_MONTHS`, `0` pour ne jamais effacer), les données
de l'établissement sont effacées définitivement. Le gérant est prévenu par e-mail au moins 30 jours avant. Trace dans `logs/effacements.log`.

## Adresses e-mail recueillies

Chaque adresse saisie est gardée, même si l'inscription n'est pas terminée. Ajoutez la vôtre dans `config.php` :
`'ADMIN_EMAILS' => ['vous@exemple.ch']`, puis ouvrez **Mon profil → E-mails recueillis** (liste, export Excel, effacement).
- **Ce qui est moins précis que sur un serveur Node** : sans visite pendant la nuit, le rappel « Pensez à pointer
  votre départ » (30 min après le service), l'alerte au manager (60 min) et l'envoi d'une demande d'extras à tout
  le vivier après le délai des favoris peuvent partir jusqu'à **1 heure** plus tard. En journée, dès que quelqu'un
  utilise l'application, ils partent à la minute près.
- **Ce qui est impossible sur cette offre** : des tâches à la minute garanties, Node, SSH, un programme qui tourne en continu.
- **Codes PIN** : ils sont protégés par bcrypt (au lieu de scrypt dans la version Node). Sans incidence : la base
  en ligne démarre vide.
- **Fichier `DEPLOIEMENT.md`** : il décrit l'ancienne solution VPS + Docker. Il ne sert pas pour cette offre.
