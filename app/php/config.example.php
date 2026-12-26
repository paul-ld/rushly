<?php
// Rushly : configuration du serveur. NE PAS mettre ce fichier sur GitHub une fois rempli.
// Copiez-le dans le dossier rushly-data (à côté du dossier du site, hors du dossier web) sous le nom config.php.
return [
  // Base MySQL (espace client OVH > Hébergements > Bases de données)
  'DB_HOST' => 'xxxxxx.mysql.db',   // « Serveur » de la base
  'DB_NAME' => 'rushly',            // nom de la base
  'DB_USER' => 'rushly',            // utilisateur
  'DB_PASS' => '',                  // mot de passe choisi à la création

  'APP_URL' => 'https://app.rushly.ch',
  'TIMEZONE' => 'Europe/Zurich',
  'CONTACT_EMAIL' => '',            // affiché dans l'application (facultatif)

  // Codes de connexion par e-mail, envoyés par l'hébergement OVH (gratuit). Vide : noreply@votre-domaine
  'MAIL_FROM' => '',

  // Bouton « Continuer avec Google », gratuit : console.cloud.google.com > Google Auth Platform > Clients (application Web)
  // URI de redirection à déclarer chez Google : https://app.rushly.ch/api/auth/google/callback
  'GOOGLE_CLIENT_ID' => '',         // ….apps.googleusercontent.com
  'GOOGLE_CLIENT_SECRET' => '',

  // Qui peut voir et exporter les adresses e-mail recueillies (Profil > E-mails recueillis)
  'ADMIN_EMAILS' => [],

  // Codes par SMS (Twilio), facultatif et payant. Une fois rempli, l'application demande le numéro au lieu de l'e-mail
  'TWILIO_SID' => '',
  'TWILIO_TOKEN' => '',
  'TWILIO_FROM' => '',              // numéro ou nom d'expéditeur

  // Paiement (Whop) : tableau de bord Whop > Developer
  'WHOP_API_KEY' => '',             // clé API de l'entreprise
  'WHOP_WEBHOOK_SECRET' => '',      // ws_… ; webhook vers https://app.rushly.ch/api/whop/webhook
  'WHOP_COMPANY_ID' => '',          // biz_…
  'WHOP_PROMO_MULTI' => '',         // code promo de -20 % appliqué dès le 2e établissement
  'WHOP_PLANS' => [                 // identifiants plan_… des 8 tarifs
    'CH_ESSENTIEL_MOIS' => '',      // 49 CHF
    'CH_ESSENTIEL_AN' => '',        // 490 CHF
    'CH_SERVICE_MOIS' => '',        // 69 CHF
    'CH_SERVICE_AN' => '',          // 690 CHF
    'FR_ESSENTIEL_MOIS' => '',      // 39 €
    'FR_ESSENTIEL_AN' => '',        // 390 €
    'FR_SERVICE_MOIS' => '',        // 59 €
    'FR_SERVICE_AN' => '',          // 590 €
  ],

  // Comptes gratuits à vie : 'adresse e-mail' => 'empreinte du mot de passe' (password_hash, jamais le mot de passe lui-même)
  'FREE_ACCOUNTS' => [],

  // Notifications push : adresse de contact donnée aux services de notification
  'VAPID_SUBJECT' => 'mailto:contact@rushly.ch',

  // Pages légales (/mentions-legales, /conditions, /confidentialite, /sous-traitance). Tant que PERSON, ADDRESS, PHONE et DATE
  // ne sont pas remplis, les conditions ne sont pas publiées et la case « J'accepte » n'apparaît pas à l'inscription.
  'LEGAL' => [
    'COMPANY' => "Rushly, entreprise en cours d'immatriculation",
    'PERSON' => '',                 // prénom et nom de la personne qui représente l'entreprise
    'ADDRESS' => '',                // rue, code postal, ville, pays
    'PHONE' => '',
    'NUMBER' => "en cours d'immatriculation", // SIREN et RCS, ou IDE
    'VAT' => "en cours d'immatriculation",    // numéro de TVA
    'REGISTERED' => false,          // true une fois l'entreprise immatriculée
    'DATE' => '',                   // date de publication, AAAA-MM-JJ ; à changer à chaque nouvelle version
  ],
  'EST_RETENTION_MONTHS' => 12,     // données d'un établissement effacées tant de mois après la fin de l'abonnement ; 0 : jamais

  'DOC_RETENTION_MONTHS' => 24,     // durée de conservation des documents des extras
  'DEV' => false,                   // ne jamais mettre true en ligne
];
