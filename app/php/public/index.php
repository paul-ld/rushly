<?php
// Rushly : toutes les requêtes passent ici (voir .htaccess). Le code est dans src/, interdit au web.
require (is_file(__DIR__ . '/src/app.php') ? __DIR__ : dirname(__DIR__)) . '/src/app.php';
handle_request();
