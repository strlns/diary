#!/usr/bin/env php
<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__).'/src/bootstrap.php';

function usage(): never
{
    fwrite(STDERR,"Nutzung: php bin/cleanup-images.php [--dry-run] [--user NAME]\n");
    exit(2);
}

$dry = false;
$name = null;
for ($i=1; $i<$argc; $i++) {
    if ($argv[$i] === '--dry-run' && !$dry) $dry = true;
    elseif ($argv[$i] === '--user' && $name === null) {
        $name = $argv[++$i] ?? '';
        if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/D',$name) || str_starts_with($name,'--')) usage();
    } else usage();
}
try {
    if (!is_file(diary_storage().'/server.sqlite')) throw new RuntimeException();
    $db = new Diary\Storage();
    $users = $name === null ? $db->query('SELECT id FROM users ORDER BY id')->fetchAll(PDO::FETCH_COLUMN)
        : $db->query('SELECT id FROM users WHERE username=?',[$name])->fetchAll(PDO::FETCH_COLUMN);
    if ($name !== null && count($users)!==1) {
        fwrite(STDERR,"Unbekanntes Konto. Abbruch.\n");
        exit(2);
    }
    $service = new Diary\ImageCleanup($db);
    $count = 0;
    foreach ($users as $user) $count += $service->collect((int)$user,$dry,1024);
    echo ($dry ? 'Probelauf. Zur Löschung fällig' : 'Gelöschte Bilder').": $count\n";
} catch (Throwable) {
    fwrite(STDERR,"Bildbereinigung abgebrochen. Datenverzeichnis, Sperren und Löschkandidaten prüfen.\n");
    exit(1);
}
