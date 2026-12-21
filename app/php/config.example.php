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

  // SMS de connexion (Twilio). Vide : les codes sont écrits dans rushly-data/logs/sms.log
  'TWILIO_SID' => '',
  'TWILIO_TOKEN' => '',
  'TWILIO_FROM' => '',              // numéro ou nom d'expéditeur

  // Paiement (Stripe), facultatif
  'STRIPE_SECRET_KEY' => '',
  'STRIPE_WEBHOOK_SECRET' => '',    // webhook vers https://app.rushly.ch/api/stripe/webhook
  'STRIPE_PRICE_ESSENTIEL' => '',
  'STRIPE_PRICE_PRO' => '',
  'STRIPE_PRICE_ESSENTIEL_YEAR' => '',
  'STRIPE_PRICE_PRO_YEAR' => '',

  // Notifications push : adresse de contact donnée aux services de notification
  'VAPID_SUBJECT' => 'mailto:contact@rushly.ch',

  'DOC_RETENTION_MONTHS' => 24,     // durée de conservation des documents des extras
  'DEV' => false,                   // ne jamais mettre true en ligne
];
