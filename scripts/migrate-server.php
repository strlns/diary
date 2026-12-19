<?php
// Run via SSH from the domain directory before the new web entry point is installed.
if (PHP_SAPI !== 'cli') exit(1);
umask(0077);
$old = 'diary-app-data/var/server.sqlite';
$folder = 'httpdocs/diary-app-data/var';
$new = "$folder/server.sqlite";
$marker = '.diary-database-initialized';
function markInitialized($marker) {
    if (is_file($marker)) return;
    $fp = fopen($marker,'x');
    if (!$fp) throw new RuntimeException('Statusdatei fehlt.');
    fclose($fp);
}
foreach ([$marker, 'diary-app-data', 'diary-app-data/var', $old, 'httpdocs', 'httpdocs/diary-app-data', $folder, $new] as $path) {
    if (is_link($path)) throw new RuntimeException("Symlink abgelehnt: $path");
}
if (!is_dir($folder) || (fileperms($folder) & 0777) !== 0700) throw new RuntimeException('Zielordner braucht Modus 0700.');
if (file_exists($new)) {
    if (!is_file($new) || filesize($new) === 0) throw new RuntimeException('Zieldatenbank prüfen.');
    markInitialized($marker);
    echo "Bestehende Zieldatenbank bleibt erhalten.\n";
    exit;
}
if (file_exists($marker)) {
    throw new RuntimeException('Zieldatenbank fehlt nach früherer Einrichtung. Sicherung prüfen. Kein automatischer Rückgriff auf den Altbestand.');
}
if (is_file('diary-app-data/config.php') || is_file('httpdocs/diary-app-data/config.php') || getenv('DIARY_DATA_DIR')) {
    throw new RuntimeException('Individueller Datenpfad. Vor der ersten Übernahme manuell prüfen.');
}
if (!is_file($old)) {
    echo "Keine bisherige Standarddatenbank gefunden.\n";
    exit;
}
if (!is_readable($old) || !filesize($old)) throw new RuntimeException('Alte Datenbank nicht lesbar.');
$tmp = $folder . '/migration-' . bin2hex(random_bytes(12)) . '.sqlite';
try {
    $source = new PDO('sqlite:' . $old);
    $source->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $source->exec('PRAGMA busy_timeout=5000');
    $source->exec('VACUUM INTO ' . $source->quote($tmp));
    $copy = new PDO('sqlite:' . $tmp);
    $copy->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    if ($copy->query('PRAGMA integrity_check')->fetchColumn() !== 'ok') throw new RuntimeException('SQLite-Prüfung fehlgeschlagen.');
    $copy->query('SELECT id, username, password_hash FROM users LIMIT 0');
    $copy->query('SELECT user_id, revision, data FROM vaults LIMIT 0');
    $copy = null;
    if (!chmod($tmp,0600) || !link($tmp,$new)) throw new RuntimeException('Übernahme abgebrochen, Ziel prüfen.');
    markInitialized($marker);
    echo "SQLite-Datenbank übernommen. Original bleibt erhalten.\n";
} finally {
    if (file_exists($tmp)) unlink($tmp);
}
