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
$backupLock = Diary\ImageCleanup::backupLock(true);
$db->exec('VACUUM INTO ' . $db->quote($file));
$copy = new PDO('sqlite:' . $file);
if ($copy->query('PRAGMA integrity_check')->fetchColumn() !== 'ok') {
    throw new RuntimeException('Sicherung fehlerhaft.');
}
// Images are immutable and always published before their vault revision.
// Copy after VACUUM so the snapshot cannot reference a later upload.
$root = diary_storage() . '/attachments';
if (is_link($root)) throw new RuntimeException('Ungültiger Bildordner.');
if (is_dir($root)) {
    $targetDir = $file . '.attachments';
    if (!mkdir($targetDir, 0700)) throw new RuntimeException('Bildsicherung fehlgeschlagen.');
    foreach ($copy->query('SELECT id FROM users')->fetchAll(PDO::FETCH_COLUMN) as $user) {
        $dir = "$root/$user";
        if (is_link($dir)) throw new RuntimeException('Ungültiger Bildordner.');
        if (!is_dir($dir)) continue;
        $store = new Diary\Attachments((int)$user);
        if (!mkdir("$targetDir/$user", 0700)) throw new RuntimeException('Bildsicherung fehlgeschlagen.');
        foreach (new FilesystemIterator($dir) as $entry) {
            $name = $entry->getFilename();
            if (!preg_match('~^(' . Diary\Attachments::ID . ')\.bin$~D', $name, $match)) continue;
            $bytes = $store->read($match[1]);
            $dest = "$targetDir/$user/$name";
            if ($bytes === null || file_put_contents($dest, $bytes) !== strlen($bytes)
                || file_get_contents($dest) !== $bytes) throw new RuntimeException('Bildsicherung fehlgeschlagen.');
        }
    }
}
echo $file, PHP_EOL;
