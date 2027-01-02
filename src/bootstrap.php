<?php

declare(strict_types=1);

umask(0077);
final class DiaryStartupError extends RuntimeException
{
}

function diary_php_supported(int $version): bool
{
    return $version >= 80200 && $version < 90000;
}

if (!diary_php_supported(PHP_VERSION_ID) || !extension_loaded('pdo_sqlite') || !extension_loaded('session')) {
    throw new DiaryStartupError('PHP 8.2 oder neuer sowie PDO SQLite und Sessions sind erforderlich.', 110);
}
require_once dirname(__DIR__) . '/vendor/autoload.php';

function diary_timeout(string $variable): int
{
    static $defaults;
    $defaults ??= require __DIR__ . '/timeouts.php';
    // Older installations can still shorten the idle limit separately.
    $default = $variable === 'DIARY_LOGIN_IDLE_SECONDS'
        ? diary_timeout('DIARY_LOGIN_MAX_SECONDS')
        : $defaults[$variable];
    $seconds = filter_var(getenv($variable), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 2592000],
    ]);
    return $seconds === false ? $default : $seconds;
}

function diary_entry_root(string $private): string
{
    if (is_dir($private . '/public')) {
        return $private . '/public';
    }
    if (basename($private) !== 'diary-app-data') {
        throw new DiaryStartupError('Unerwarteter App-Ordner.', 104);
    }
    $parent = dirname($private);
    if (basename($parent) === 'httpdocs') {
        throw new DiaryStartupError('Privater App-Ordner liegt im Webroot.', 104);
    }
    return $parent . '/httpdocs/diary';
}

function diary_webroot(): string
{
    $private = dirname(__DIR__);
    $root = diary_entry_root($private);
    if ($root !== $private . '/public') {
        $root = dirname($root);
    }
    $directory = realpath($root);
    if (!is_dir($root) || is_link($root) || $directory === false) {
        throw new DiaryStartupError('Webroot nicht auflösbar oder symbolischer Link.', 101);
    }
    return $directory;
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
    if ($shared && dirname(__DIR__) !== dirname($entry, 2) . '/diary-app-data') {
        throw new DiaryStartupError('Unerwarteter App-Ordner.', 104);
    }
}

function diary_storage(): string
{
    static $checked;
    if (isset($checked)) {
        return $checked;
    }
    $public = diary_webroot();
    $private = dirname(__DIR__);
    $config = $private . '/config.php';
    $default = $private . '/var';
    $path = getenv('DIARY_DATA_DIR') ?: (is_file($config) ? require $config : $default);
    if (!is_string($path) || !str_starts_with($path, '/')) {
        throw new DiaryStartupError('DIARY_DATA_DIR muss ein absoluter Pfad sein.', 201);
    }
    $path = rtrim($path, '/');
    if (!is_dir($path)) {
        $parent = realpath(dirname($path));
        if (!$parent || str_starts_with($parent . '/', $public . '/')
            || is_link($path) || (!mkdir($path, 0700) && !is_dir($path))) {
            throw new DiaryStartupError('Datenverzeichnis konnte nicht sicher erstellt werden.', 202);
        }
    }
    $dir = realpath($path);
    if (!$dir || is_link($path) ||
        str_starts_with($dir . '/', $public . '/') ||
        str_starts_with($public . '/', $dir . '/')) {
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
        if (is_link($item)) {
            throw new DiaryStartupError("$name darf kein Symlink sein.", $code);
        }
        if (!file_exists($item)) {
            continue;
        }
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
