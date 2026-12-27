<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}
$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
if (preg_match('~^/(?:favicon\.svg|assets/[\w.-]+\.(?:js|css|wasm|woff2|webp))$~D', $path)
    && is_file(__DIR__ . $path) && !is_link(__DIR__ . $path)) {
    return false;
}
require __DIR__ . '/index.php';
