#!/usr/bin/env php
<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require dirname(__DIR__) . '/src/bootstrap.php';
$source = diary_storage() . '/server.sqlite';
$target = isset($argv[1]) ? realpath($argv[1]) : false;
$public = diary_webroot();
if (!$target || !$public || str_starts_with($target . '/', $public . '/') ||
    !is_dir($target) || (fileperms($target) & 0077) !== 0 || !is_file($source)) {
    fwrite(STDERR, "Bestehende Datenbank und privates Zielverzeichnis außerhalb des Webroots erforderlich.\n");
    exit(1);
}
$file = $target . '/diary-' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.sqlite';
$db = new PDO('sqlite:' . $source, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$db->exec('VACUUM INTO ' . $db->quote($file));
$copy = new PDO('sqlite:' . $file);
if ($copy->query('PRAGMA integrity_check')->fetchColumn() !== 'ok') {
    throw new RuntimeException('Sicherung fehlerhaft.');
}
echo $file, PHP_EOL;
