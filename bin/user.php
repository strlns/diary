#!/usr/bin/env php
<?php
declare(strict_types=1);
require dirname(__DIR__) . '/src/bootstrap.php';
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
$action = $argv[1] ?? '';
$username = trim($argv[2] ?? '');
if (!in_array($action, ['add', 'password', 'delete'], true) || !preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $username)) {
    fwrite(STDERR, "Nutzung: php bin/user.php add|password|delete BENUTZERNAME\nBenutzername: 3–64 Zeichen (a-z, A-Z, 0-9, Punkt, Unterstrich, Bindestrich).\n");
    exit(1);
}

function readPrompt(string $label): string
{
    if ($label !== '') {
        fwrite(STDERR, $label);
    }
    $line = fgets(STDIN);
    if ($line === false) {
        throw new RuntimeException('Eingabe abgebrochen.');
    }
    return rtrim($line, "\r\n");
}

function passwords(bool $fromPipe): array
{
    if ($fromPipe) {
        return [readPrompt(''), readPrompt('')];
    }
    return [
        readPrompt('Login-Passwort (12–72 Bytes): '),
        readPrompt('Wiederholen: '),
    ];
}

if ($action === 'delete') {
    $storage = new Diary\Storage();
    $id = $storage->query('SELECT id FROM users WHERE username=?', [$username])->fetchColumn();
    if (!$id) {
        fwrite(STDERR, "Benutzer nicht gefunden.\n");
        exit(1);
    }
    try {
        $answer = readPrompt("Konto, Profil, Tresor und Bilder endgültig löschen? Zur Bestätigung $username eingeben: ");
        if ($answer !== $username) throw new RuntimeException('Bestätigung fehlt.');
        $storage->db->exec('BEGIN IMMEDIATE');
        // Never reuse an ID associated with an old session, draft or attachment directory.
        $storage->db->exec('CREATE TABLE IF NOT EXISTS retired_users(id INTEGER PRIMARY KEY)');
        $storage->query('INSERT INTO retired_users VALUES (?)', [$id]);
        $storage->query('DELETE FROM image_candidates WHERE user_id=?', [$id]);
        $storage->query('DELETE FROM vaults WHERE user_id=?', [$id]);
        if (!$storage->query('DELETE FROM users WHERE id=? AND username=?', [$id,$username])->rowCount()) {
            throw new RuntimeException('Konto wurde inzwischen geändert.');
        }
        $storage->db->exec('COMMIT');
    } catch (Throwable $e) {
        fwrite(STDERR, "Abbruch. " . $e->getMessage() . "\n");
        exit(1);
    }
    try {
        $directory = diary_storage() . "/attachments/$id";
        if (is_dir($directory) || is_link($directory)) {
            if (realpath($directory) !== $directory) throw new RuntimeException();
            foreach (new FilesystemIterator($directory) as $entry) {
                if ($entry->isLink() || !$entry->isFile() ||
                    !preg_match('~^(?:\.lock|' . Diary\Attachments::ID . '\.bin)$~D', $entry->getFilename()) ||
                    !unlink($entry->getPathname())) throw new RuntimeException();
            }
            if (!rmdir($directory)) throw new RuntimeException();
        }
    } catch (Throwable) {
        fwrite(STDERR, "Konto gelöscht. Bildordner attachments/$id manuell prüfen.\n");
        exit(1);
    }
    fwrite(STDOUT, "Konto gelöscht. Bestehende Sicherungen und lokale Entwürfe bleiben erhalten.\n");
    exit;
}

try {
    [$password, $confirm] = passwords(($argv[3] ?? '') === '--stdin');
} catch (Throwable $e) {
    fwrite(STDERR, "Abbruch. " . $e->getMessage() . " Kein Passwort gespeichert.\n");
    exit(1);
}

if (str_contains($password, "\0") || !preg_match('//u', $password) || strlen($password) < 12 || strlen($password) > 72 || $password !== $confirm) {
    fwrite(STDERR, "Passwörter müssen übereinstimmen und 12–72 Bytes lang sein.\n");
    exit(1);
}

$storage = new Diary\Storage();
$exists = $storage->query('SELECT id FROM users WHERE username = ?', [$username])->fetch();
if ($action === 'add' && $exists) {
    fwrite(STDERR, "Benutzer existiert bereits.\n");
    exit(1);
}
if ($action === 'password' && !$exists) {
    fwrite(STDERR, "Benutzer nicht gefunden.\n");
    exit(1);
}
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
if ($action === 'add') {
    $storage->db->exec('CREATE TABLE IF NOT EXISTS retired_users(id INTEGER PRIMARY KEY)');
    $storage->query('INSERT INTO users(id,username,password_hash)
        SELECT coalesce(max(id),0)+1,?,? FROM (SELECT id FROM users UNION ALL SELECT id FROM retired_users)', [$username, $hash]);
} else
    $storage->query('UPDATE users SET password_hash=? WHERE username=?', [$hash, $username]);
fwrite(STDOUT, "Login eingerichtet. Das separate Tresor-Passwort wird nur im Browser verwendet.\n");
