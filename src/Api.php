<?php
declare(strict_types=1);
namespace Diary;

use PDO;

final class Api
{
    public function __construct(private Storage $storage) {}

    public function handle(string $path, string $method): never
    {
        if (isset($_SESSION['user'])) {
            $hash = $this->storage->query('SELECT password_hash FROM users WHERE id = ?', [$_SESSION['user']['id']])->fetchColumn();
            if (!$hash || time() - ($_SESSION['last_seen'] ?? 0) >= 1800
                || time() - ($_SESSION['started'] ?? 0) >= 28800
                || !hash_equals(hash('sha256', $hash), $_SESSION['auth'] ?? '')) {
                if (!session_regenerate_id(true)) throw new \RuntimeException();
                $_SESSION = ['csrf' => bin2hex(random_bytes(32))];
            }
        }
        if ($path === '/api/session' && $method === 'GET') {
            $this->json(['user' => $_SESSION['user'] ?? null, 'csrf' => $_SESSION['csrf']]);
        }
        // Bind reads to the same login too, even if another tab changed accounts.
        $this->csrf();
        if ($path === '/api/login' && $method === 'POST') $this->login();
        if (!isset($_SESSION['user'])) $this->json(['error' => 'Bitte erneut anmelden.'], 401);
        if ($path === '/api/upload-limit' && $method === 'POST') {
            // Fixed, unverified client signal. No request values go into the log.
            if (time() - ($_SESSION['limit_report'] ?? 0) >= 300) {
                $_SESSION['limit_report'] = time();
                \diary_log('[diary] Browser meldet HTTP 413 beim Upload. Proxy und Webserver-Limits prüfen.');
            }
            http_response_code(204);
            exit;
        }
        if (preg_match('~^/api/attachments/(' . Attachments::ID . ')$~D', $path, $match)
            && in_array($method, ['GET','PUT'], true)) {
            $_SESSION['last_seen'] = time();
            $this->attachment($match[1], $method);
        }
        if ($path === '/api/vault' && in_array($method, ['HEAD','GET','PUT','PATCH'], true)) {
            $_SESSION['last_seen'] = time();
        }
        if ($path === '/api/logout' && $method === 'POST') {
            $_SESSION = [];
            $cookie = session_get_cookie_params();
            setcookie(session_name(), '', time() - 3600, $cookie['path'], '', $cookie['secure'], true);
            session_destroy();
            $this->json(['ok' => true]);
        }
        if ($path === '/api/vault' && in_array($method, ['HEAD', 'GET'], true)) $this->download($method === 'HEAD');
        if ($path === '/api/vault' && in_array($method, ['PUT','PATCH'], true)) $this->upload($method === 'PATCH');
        $this->json(['error' => 'Endpunkt nicht gefunden.'], 404);
    }

    private function attachment(string $id, string $method): never
    {
        $store = new Attachments($_SESSION['user']['id']);
        if ($method === 'GET') {
            $bytes = $store->read($id);
            if ($bytes === null) $this->json(['error' => 'Bild fehlt.'], 404);
            header('Content-Type: application/octet-stream');
            header('Content-Length: ' . strlen($bytes));
            echo $bytes;
            exit;
        }
        $bytes = file_get_contents('php://input', false, null, 0, Attachments::MAX_BYTES + 1);
        if ($bytes === false || strlen($bytes) > Attachments::MAX_BYTES) $this->json(['error' => 'Bild zu groß.'], 413);
        if (strlen($bytes) <= 36 || !str_starts_with($bytes, 'DIMG0001') ||
            (isset($_SERVER['CONTENT_LENGTH']) && strlen($bytes) !== (int)$_SERVER['CONTENT_LENGTH'])) {
            $this->json(['error' => 'Ungültiger oder unvollständiger Bildanhang.'], 400);
        }
        $status = $store->put($id, $bytes);
        if ($status === 409) $this->json(['error' => 'Bild-ID bereits vergeben.'], 409);
        if ($status === 507) $this->json(['error' => 'Bildspeicher voll (128 MiB oder 1024 Bilder). Backup exportieren.'], 507);
        http_response_code(204);
        exit;
    }

    private function csrf(): void
    {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!is_string($token) || !hash_equals($_SESSION['csrf'], $token)) {
            $this->json(['error' => 'Sitzung abgelaufen oder gewechselt. Bitte erneut anmelden.'], 403);
        }
    }

    private function login(): never
    {
        if (isset($_SESSION['user'])) $this->json(['error' => 'Bereits angemeldet.'], 409);
        $raw = file_get_contents('php://input', false, null, 0, 4097);
        $input = $raw && strlen($raw) <= 4096 ? json_decode($raw, true) : null;
        $username = is_array($input) && is_string($input['username'] ?? null) ? trim($input['username']) : '';
        $password = is_array($input) && is_string($input['password'] ?? null) ? $input['password'] : '';
        if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $username) || strlen($password) > 72 || str_contains($password, "\0") || $password === '') {
            $this->json(['error' => 'Benutzername und Passwort eingeben.'], 400);
        }
        // Fixed-window limits for account and source address; no proxy headers are trusted.
        $buckets = [hash('sha256', 'ip:' . ($_SERVER['REMOTE_ADDR'] ?? 'local')), hash('sha256', 'user:' . $username)];
        foreach ($buckets as $bucket) {
            $this->storage->query('INSERT INTO login_attempts VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET
                attempts = CASE WHEN window_start < ? THEN 1 ELSE attempts + 1 END,
                window_start = CASE WHEN window_start < ? THEN excluded.window_start ELSE window_start END',
                [$bucket, time(), time() - 900, time() - 900]);
            $row = $this->storage->query('SELECT attempts FROM login_attempts WHERE bucket = ?', [$bucket])->fetch();
            if ($row['attempts'] > 15) {
                \diary_log('[diary] Login-Limit erreicht.');
                header('Retry-After: 900');
                $this->json(['error' => 'Zu viele Anmeldungen. In 15 Minuten erneut versuchen.'], 429);
            }
        }
        $this->storage->query('DELETE FROM login_attempts WHERE window_start < ?', [time() - 86400]);
        $user = $this->storage->query('SELECT * FROM users WHERE username = ?', [$username])->fetch();
        $dummy = '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
        $valid = password_verify($password, $user ? $user['password_hash'] : $dummy);
        if (!$user || !$valid) {
            \diary_log('[diary] Anmeldung fehlgeschlagen.');
            $this->json(['error' => 'Benutzername oder Passwort stimmt nicht.'], 401);
        }
        if (password_needs_rehash($user['password_hash'], PASSWORD_BCRYPT, ['cost' => 12])) {
            $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
            $stmt = $this->storage->query('UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?',
                [$hash, $user['id'], $user['password_hash']]);
            if (!$stmt->rowCount()) $this->json(['error' => 'Bitte erneut anmelden.'], 401);
            $user['password_hash'] = $hash;
        }
        $this->storage->query('DELETE FROM login_attempts WHERE bucket = ?', [$buckets[1]]);
        $this->storage->query('UPDATE login_attempts SET attempts = max(0, attempts - 1) WHERE bucket = ?', [$buckets[0]]);
        if (!session_regenerate_id(true)) throw new \RuntimeException();
        \diary_log('[diary] Anmeldung erfolgreich.');
        $_SESSION = ['user' => ['id' => (int)$user['id'], 'username' => $user['username']],
            'csrf' => bin2hex(random_bytes(32)), 'last_seen' => time(), 'started' => time(),
            'auth' => hash('sha256', $user['password_hash'])];
        $this->json(['user' => $_SESSION['user'], 'csrf' => $_SESSION['csrf']]);
    }

    private function download(bool $metadataOnly): never
    {
        $columns = $metadataOnly ? 'revision' : 'revision, data';
        $row = $this->storage->query("SELECT $columns FROM vaults WHERE user_id = ?", [$_SESSION['user']['id']])->fetch();
        header('Content-Type: application/octet-stream');
        header('X-Vault-Revision: ' . ($row ? $row['revision'] : 0));
        if (!$row) { http_response_code(204); exit; }
        if ($metadataOnly) exit;
        header('Content-Length: ' . strlen($row['data']));
        echo $row['data'];
        exit;
    }

    private function rejectSize(): never
    {
        \diary_log('[diary] Upload in PHP abgewiesen (HTTP 413, maximal 32 MiB).');
        header('X-Diary-Upload-Error: size');
        $this->json(['error' => 'Tresor zu groß (maximal 32 MiB).'], 413);
    }

    private function upload(bool $patch): never
    {
        $expected = $_SERVER['HTTP_IF_MATCH'] ?? '';
        if (!preg_match('/^\d{1,12}$/D', $expected)) $this->json(['error' => 'Versionsnummer fehlt.'], 428);
        if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > Vault::MAX_BYTES) $this->rejectSize();
        $bytes = file_get_contents('php://input', false, null, 0, Vault::MAX_BYTES + 1);
        if ($bytes !== false && strlen($bytes) > Vault::MAX_BYTES) $this->rejectSize();
        if ($bytes === false || (isset($_SERVER['CONTENT_LENGTH']) && strlen($bytes) !== (int)$_SERVER['CONTENT_LENGTH'])) {
            \diary_log('[diary] Upload unvollständig. Proxy, PHP-Limits und Verbindung prüfen.');
            $this->json(['error' => 'Upload unvollständig. Backup exportieren und erneut versuchen.'], 400);
        }
        if (!$patch && !Vault::valid($bytes)) {
            $this->json(['error' => 'Ungültige Tresordatei.'], 400);
        }
        $db = $this->storage->db;
        $db->exec('BEGIN IMMEDIATE');
        try {
            $userId = $_SESSION['user']['id'];
            $row = $this->storage->query('SELECT revision FROM vaults WHERE user_id = ?', [$userId])->fetch();
            $revision = $row ? (int)$row['revision'] : 0;
            if ($revision !== (int)$expected) {
                $db->exec('ROLLBACK');
                $this->json(['error' => 'Der Tresor wurde auf einem anderen Gerät geändert. Lokale Sicherung exportieren und den Serverstand laden.', 'revision' => $revision], 409);
            }
            if ($patch) {
                $base = $this->storage->query('SELECT data FROM vaults WHERE user_id = ?', [$userId])->fetchColumn();
                $bytes = $base ? Vault::apply($base, $bytes) : null;
                unset($base);
                if ($bytes === null) {
                    $db->exec('ROLLBACK');
                    $this->json(['error' => 'Ungültiges Seitenupdate.'], 400);
                }
            }
            $stmt = $db->prepare('INSERT INTO vaults(user_id, revision, data, updated_at) VALUES (?, ?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET revision=excluded.revision, data=excluded.data, updated_at=excluded.updated_at');
            $stmt->bindValue(1, $userId, PDO::PARAM_INT);
            $stmt->bindValue(2, $revision + 1, PDO::PARAM_INT);
            $stmt->bindValue(3, $bytes, PDO::PARAM_LOB);
            $stmt->bindValue(4, gmdate('c'));
            $stmt->execute();
            $db->exec('COMMIT');
            $this->json(['revision' => $revision + 1]);
        } catch (\Throwable $error) {
            $db->exec('ROLLBACK');
            throw $error;
        }
    }

    private function json(array $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        exit;
    }
}
