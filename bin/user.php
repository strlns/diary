#!/usr/bin/env php
<?php
declare(strict_types=1);
require dirname(__DIR__) . '/src/bootstrap.php';
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$action = $argv[1] ?? '';
$username = trim($argv[2] ?? '');
if (!in_array($action, ['add', 'password'], true) || !preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $username)) {
    fwrite(STDERR, "Nutzung: php bin/user.php add|password BENUTZERNAME\nBenutzername: 3–64 Zeichen (a-z, A-Z, 0-9, Punkt, Unterstrich, Bindestrich).\n"); exit(1);
}
function readSecret(string $label): string {
    fwrite(STDERR, $label);
    $line = fgets(STDIN);
    if ($line === false) throw new RuntimeException('Eingabe abgebrochen.');
    return rtrim($line, "\r\n");
}

function sttyMode(string $args): string {
    if (!function_exists('exec')) throw new RuntimeException('PHP kann stty nicht ausführen.');
    exec('stty ' . $args . ' 2>/dev/null', $lines, $status);
    if ($status !== 0) throw new RuntimeException('Terminalmodus konnte nicht geändert werden.');
    return trim(implode("\n", $lines));
}

function passwords(bool $fromPipe): array {
    $tty = stream_isatty(STDIN);
    if (!$tty && $fromPipe) return [readSecret(''), readSecret('')];
    if (!$tty) throw new RuntimeException('Interaktives Terminal erforderlich. Für SSH die Option -t verwenden.');
    $mode = sttyMode('-g');
    if ($mode === '') throw new RuntimeException('Terminalmodus unbekannt.');
    $restore = static function () use (&$mode): void {
        if ($mode === '') return;
        sttyMode(escapeshellarg($mode));
        $mode = '';
    };
    register_shutdown_function($restore);
    if (function_exists('pcntl_async_signals') && function_exists('pcntl_signal')) {
        pcntl_async_signals(true);
        foreach ([SIGINT, SIGTERM, SIGHUP] as $signal) pcntl_signal($signal, static function () { exit(130); });
    }
    try {
        sttyMode('-echo');
        if (!preg_match('/(?:^|[\s;])-echo(?:[\s;]|$)/', sttyMode('-a'))) {
            throw new RuntimeException('Verdeckte Eingabe nicht bestätigt.');
        }
        return [readSecret('Login-Passwort (12–72 Bytes): '), readSecret("\nWiederholen: ")];
    } finally {
        $restore();
        fwrite(STDERR, "\n");
    }
}
try {
    [$password, $confirm] = passwords(($argv[3] ?? '') === '--stdin');
} catch (Throwable $e) {
    fwrite(STDERR, "Abbruch. " . $e->getMessage() . " Kein Passwort gespeichert.\n");
    exit(1);
}
if (str_contains($password, "\0") || !preg_match("//u", $password) || strlen($password) < 12 || strlen($password) > 72 || $password !== $confirm) {
    fwrite(STDERR, "Passwörter müssen übereinstimmen und 12–72 Bytes lang sein.\n"); exit(1);
}
$storage = new Diary\Storage();
$exists = $storage->query('SELECT id FROM users WHERE username = ?', [$username])->fetch();
if ($action === 'add' && $exists) { fwrite(STDERR, "Benutzer existiert bereits.\n"); exit(1); }
if ($action === 'password' && !$exists) { fwrite(STDERR, "Benutzer nicht gefunden.\n"); exit(1); }
$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
if ($action === 'add') $storage->query('INSERT INTO users(username,password_hash) VALUES (?,?)', [$username, $hash]);
else $storage->query('UPDATE users SET password_hash=? WHERE username=?', [$hash, $username]);
fwrite(STDOUT, "Login eingerichtet. Das separate Tresor-Passwort wird nur im Browser verwendet.\n");
