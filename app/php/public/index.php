<?php
// Rushly : toutes les requêtes passent ici (voir .htaccess). Le code est dans ../src, hors du dossier web.
require dirname(__DIR__) . '/src/app.php';
handle_request();
