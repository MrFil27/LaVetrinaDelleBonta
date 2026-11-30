<?php
/*
  Router per il server locale di PHP, da usare solo in sviluppo:

      php -S localhost:8080 router.php

  Senza router, il server di PHP risponde a un indirizzo inesistente (es. /test) con la home,
  perché risale le cartelle fino al primo index.html. Qui invece:
  - un file che esiste viene servito così com'è;
  - una cartella con index.html (es. /privacy/) apre quella pagina, e /privacy porta a /privacy/;
  - tutto il resto riceve 404.html con lo stato 404, come farà l'hosting vero.
  Online questo file non serve: GitHub Pages, Netlify e Cloudflare usano 404.html da soli,
  Apache lo fa tramite .htaccess.
*/

$root = realpath(__DIR__);
$path = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
$target = realpath($root . $path);

$inside = $target !== false && strpos($target, $root) === 0;
$isPhp = $inside && strtolower(pathinfo($target, PATHINFO_EXTENSION)) === 'php';

if ($inside && !$isPhp && is_file($target)) {
    return false; // file statico esistente: lo serve PHP
}

if ($inside && is_dir($target) && is_file($target . DIRECTORY_SEPARATOR . 'index.html')) {
    if (substr($path, -1) !== '/') {
        header('Location: ' . $path . '/', true, 301);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    readfile($target . DIRECTORY_SEPARATOR . 'index.html');
    exit;
}

http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
readfile($root . DIRECTORY_SEPARATOR . '404.html');
