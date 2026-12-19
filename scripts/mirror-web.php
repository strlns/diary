<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);

$web = 'httpdocs/diary';
$manifest = base64_decode(getenv('DIARY_WEB_MANIFEST') ?: '', true);
if ($manifest === false) throw new RuntimeException('Ungültige Dateiliste.');
$files = json_decode($manifest, true, flags: JSON_THROW_ON_ERROR);
if (!is_array($files) || !in_array('index.php', $files, true) || !in_array('.htaccess', $files, true)) {
    throw new RuntimeException('Unvollständige Dateiliste für den Webroot.');
}
foreach (['httpdocs', $web] as $dir) {
    if (!is_dir($dir) || is_link($dir)) throw new RuntimeException('Webroot prüfen.');
}
$keep = [];
foreach ($files as $name) {
    if (!is_string($name) || !preg_match('~^(?:[\w.-]+/)*[\w.-]+$~D', $name)) {
        throw new RuntimeException('Ungültiger Pfad in der Dateiliste.');
    }
    $path = $web;
    foreach (explode('/', $name) as $part) {
        $path .= '/' . $part;
        if ($part === '.' || $part === '..' || is_link($path)) {
            throw new RuntimeException('Unerwarteter Pfad: ' . $path);
        }
        $keep[$path] = true;
    }
    if (!is_file($path)) throw new RuntimeException('Datei fehlt nach Upload: ' . $path);
}

$entries = new RecursiveIteratorIterator(
    new RecursiveDirectoryIterator($web, FilesystemIterator::SKIP_DOTS),
    RecursiveIteratorIterator::CHILD_FIRST
);
foreach ($entries as $entry) {
    $path = $entry->getPathname();
    if (isset($keep[$path])) continue;
    $removed = !$entry->isLink() && $entry->isDir() ? rmdir($path) : unlink($path);
    if (!$removed) throw new RuntimeException('Veralteter Webroot-Eintrag konnte nicht entfernt werden: ' . $path);
    echo 'Aus dem Webroot entfernt: ', $path, PHP_EOL;
}
