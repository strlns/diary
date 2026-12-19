<?php
declare(strict_types=1);

umask(0077);
require_once __DIR__ . '/Storage.php';
require_once __DIR__ . '/Vault.php';
require_once __DIR__ . '/Api.php';

final class DiaryStartupError extends RuntimeException {}

function diary_webroot(): string
{
    $private = dirname(__DIR__);
    $root = is_dir($private . '/public') ? $private . '/public' : dirname($private);
    if (!is_dir($root) || is_link($root) || !realpath($root)) throw new DiaryStartupError('Webroot nicht auflösbar oder symbolischer Link.', 101);
    if ($root === dirname($private)) {
        $deny = $private . '/.htaccess';
        $outer = $root . '/.htaccess';
        if (basename($root) !== 'httpdocs' || basename($private) !== 'diary-app-data'
            || is_link($deny) || trim((string)@file_get_contents($deny)) !== 'Require all denied'
            || is_link($outer) || !str_contains((string)@file_get_contents($outer),
                "RewriteCond %{REQUEST_URI} ^/diary-app-data(?:/|$) [NC]\nRewriteRule ^ - [F]")) {
            throw new DiaryStartupError('Apache-Sperren für diary-app-data prüfen.', 104);
        }
    }
    return realpath($root);
}

function diary_check_root(string $entry): void
{
    $root = diary_webroot();
    $shared = !is_dir(dirname(__DIR__) . '/public');
    if (empty($_SERVER['DOCUMENT_ROOT']) || realpath($_SERVER['DOCUMENT_ROOT']) !== $root) {
        throw new DiaryStartupError('DOCUMENT_ROOT stimmt nicht mit dem Webroot überein.', 102);
    }
    if ($entry !== $root . ($shared ? '/diary' : '')) {
        throw new DiaryStartupError('Installationspfad stimmt nicht mit dem Webroot überein.', 103);
    }
    if ($shared && dirname(__DIR__) !== $root . '/diary-app-data') {
        throw new DiaryStartupError('Unerwarteter App-Ordner.', 104);
    }
}

function diary_storage(): string
{
    static $checked;
    if (isset($checked)) return $checked;
    $public = diary_webroot();
    $protected = dirname(__DIR__) === $public . '/diary-app-data';
    $config = dirname(__DIR__) . '/config.php';
    $path = getenv('DIARY_DATA_DIR') ?: (is_file($config) ? require $config : dirname(__DIR__) . '/var');
    if (!is_string($path) || !str_starts_with($path, '/')) {
        throw new DiaryStartupError('DIARY_DATA_DIR muss ein absoluter Pfad sein.', 201);
    }
    $path = rtrim($path, '/');
    $default = $protected && $path === dirname(__DIR__) . '/var' && !is_link($path);
    if (!is_dir($path)) {
        $parent = realpath(dirname($path));
        if (!$parent || (!$default && str_starts_with($parent . '/', $public . '/'))
            || is_link($path) || (!mkdir($path, 0700) && !is_dir($path))) {
            throw new DiaryStartupError('Datenverzeichnis konnte nicht sicher erstellt werden.', 202);
        }
    }
    $dir = realpath($path);
    if (!$dir || ((!$default || $dir !== $path) && str_starts_with($dir . '/', $public . '/')) || str_starts_with($public . '/', $dir . '/')) {
        throw new DiaryStartupError('Datenverzeichnis und Webroot nicht sicher getrennt.', 203);
    }
    if (!is_writable($dir) || !is_executable($dir)) {
        throw new DiaryStartupError('PHP kann das Datenverzeichnis nicht betreten oder beschreiben.', 204);
    }
    $mode = fileperms($dir);
    if ($mode === false || ($mode & 0077) !== 0) {
        throw new DiaryStartupError('Datenverzeichnis benötigt Modus 0700.', 205);
    }
    foreach (['sessions' => 210, 'server.sqlite' => 220] as $name => $code) {
        $item = $dir . '/' . $name;
        $folder = $name === 'sessions';
        if (is_link($item)) throw new DiaryStartupError("$name darf kein Symlink sein.", $code);
        if (!file_exists($item)) continue;
        if ($folder ? !is_dir($item) : !is_file($item)) {
            throw new DiaryStartupError("Unerwarteter Dateityp für $name.", $code + 1);
        }
        if (!is_writable($item) || !is_readable($item) || ($folder && !is_executable($item))) {
            throw new DiaryStartupError("PHP hat keinen ausreichenden Zugriff auf $name.", $code + 2);
        }
        $mode = fileperms($item);
        if ($mode === false || ($mode & 0077) !== 0) {
            throw new DiaryStartupError($name . ' benötigt Modus ' . ($folder ? '0700.' : '0600.'), $code + 3);
        }
    }
    return $checked = $dir;
}
