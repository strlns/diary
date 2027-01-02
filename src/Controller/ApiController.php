<?php

declare(strict_types=1);

namespace Diary\Controller;

use Diary\Attachments;
use Diary\ImageCleanup;
use Diary\Storage;
use Diary\Vault;
use Symfony\Component\HttpFoundation\Cookie;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\Handler\NativeFileSessionHandler;
use Symfony\Component\HttpFoundation\Session\Storage\NativeSessionStorage;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use PDO;

final class ApiController
{
    private Session $session;
    private Storage $storage;

    public function __construct(private int $idleSeconds, private string $mountPath)
    {
    }

    public function __invoke(Request $request, string $action, string $id = ''): Response
    {
        $secure = $request->isSecure() || getenv('DIARY_SECURE_COOKIE') === '1';
        $baseName = $this->mountPath === '/' ? 'diary_session' : 'diary_sub_session';
        $name = $secure ? '__Host-' . $baseName : $baseName;
        $directory = \diary_storage() . '/sessions';
        $sid = $request->cookies->all()[$name] ?? null;
        if (!is_string($sid) || !preg_match('/^[a-zA-Z0-9,-]{1,256}$/D', $sid) ||
            !is_file("$directory/sess_$sid")) {
            $challengeName = $secure ? '__Host-diary_login' : 'diary_login';
            $challenge = $request->cookies->all()[$challengeName] ?? null;
            $validChallenge = is_string($challenge) && preg_match('/^[a-f0-9]{64}$/D', $challenge);
            if ($action === 'session') {
                if ($validChallenge) {
                    return $this->json(['user' => null, 'csrf' => $challenge]);
                }
                $challenge = bin2hex(random_bytes(32));
                $response = $this->json(['user' => null, 'csrf' => $challenge]);
                $response->headers->setCookie(Cookie::create($challengeName, $challenge, 0, '/', null, $secure, true, false, 'strict'));
                return $response;
            }
            if (!$validChallenge || !hash_equals($challenge, $request->headers->get('X-CSRF-Token') ?? '')) {
                return $this->sessionChanged();
            }
            if ($action !== 'login') {
                return $this->json(['error' => 'Bitte erneut anmelden.'], 401);
            }
            return $this->login($request, $secure, $name, $directory);
        }

        $this->startSession($request, $secure, $name, $directory);
        try {
            return $this->respond($request, $action, $id, $secure);
        } finally {
            $this->session->save();
        }
    }

    private function startSession(Request $request, bool $secure, string $name, string $directory, bool $fresh = false): void
    {
        $this->session = new Session(new NativeSessionStorage([
            'name' => $name,
            'use_strict_mode' => true,
            'use_cookies' => true,
            'gc_maxlifetime' => $this->idleSeconds,
            'cookie_lifetime' => 0,
            // __Host- requires the root path even when the app is mounted at /diary/.
            'cookie_path' => '/',
            'cookie_domain' => '',
            'cookie_secure' => $secure,
            'cookie_httponly' => true,
            'cookie_samesite' => 'Strict',
            'cache_limiter' => '',
        ], new NativeFileSessionHandler($directory)));
        $cookie = session_get_cookie_params();
        if (session_save_path() !== $directory || session_name() !== $name ||
            $cookie['path'] !== '/' || $cookie['domain'] !== '' || $cookie['lifetime'] !== 0 ||
            !$cookie['httponly'] || ($secure && !$cookie['secure']) ||
            strcasecmp($cookie['samesite'], 'Strict') !== 0 ||
            !filter_var(ini_get('session.use_cookies'), FILTER_VALIDATE_BOOL) ||
            !filter_var(ini_get('session.use_only_cookies'), FILTER_VALIDATE_BOOL) ||
            !filter_var(ini_get('session.use_strict_mode'), FILTER_VALIDATE_BOOL) ||
            filter_var(ini_get('session.use_trans_sid'), FILTER_VALIDATE_BOOL)) {
            throw new \RuntimeException('Unsichere PHP-Sitzungskonfiguration.');
        }
        if ($fresh) {
            $sid = session_create_id();
            if ($sid === false) {
                throw new \RuntimeException();
            }
            $this->session->setId($sid);
        }
        $request->setSession($this->session);
        $this->session->start();
    }

    private function remainingSeconds(): int
    {
        return min(
            $this->session->get('last_seen', 0) + $this->idleSeconds,
            $this->session->get('started', 0) + \diary_timeout('DIARY_LOGIN_MAX_SECONDS'),
        ) - time();
    }

    private function respond(Request $request, string $action, string $id, bool $secure): Response
    {
        $user = $this->session->get('user');
        if ($user !== null) {
            $this->storage = new Storage();
            $hash = $this->storage->query('SELECT password_hash FROM users WHERE id = ?', [$user['id']])->fetchColumn();
            if (!is_string($hash) || $this->remainingSeconds() <= 0
                || !hash_equals(hash('sha256', $hash), $this->session->get('auth', ''))) {
                if (!$this->session->invalidate()) {
                    throw new \RuntimeException();
                }
                $user = null;
            }
        }
        if (!$this->session->has('csrf')) {
            $this->session->set('csrf', bin2hex(random_bytes(32)));
        }
        $csrf = $this->session->get('csrf');
        if ($action === 'session') {
            return $this->json(['user' => $user, 'csrf' => $csrf,
                'remainingSeconds' => $user ? $this->remainingSeconds() : 0]);
        }

        // Bind reads to the same login too, even if another tab changed accounts.
        if (!hash_equals($csrf, $request->headers->get('X-CSRF-Token') ?? '')) {
            return $this->sessionChanged();
        }
        if ($action === 'login') {
            return $this->login($request, $secure, $this->session->getName(), \diary_storage() . '/sessions');
        }
        if ($user === null) {
            return $this->json(['error' => 'Bitte erneut anmelden.'], 401);
        }
        if (in_array($action, ['profile', 'attachment', 'vault'], true)) {
            $this->session->set('last_seen', time());
        }

        return match ($action) {
            'password' => $this->changePassword($request),
            'image-changes' => $this->imageChanges($request),
            'profile' => $this->profile($request),
            'upload-limit' => $this->reportUploadLimit(),
            'attachment' => $this->attachment($request, $id),
            'logout' => $this->logout($secure),
            'vault' => $request->isMethod('GET') || $request->isMethod('HEAD')
                ? $this->download($request->isMethod('HEAD'))
                : $this->upload($request),
            default => throw new NotFoundHttpException(),
        };
    }

    private function imageChanges(Request $request): Response
    {
        $raw = $this->read($request, ImageCleanup::MAX_CHANGES);
        if (!$raw || !ImageCleanup::validChanges($raw)) {
            return $this->json(['error' => 'Ungültige Bildänderungen.'], 400);
        }
        $this->session->set('image_changes', $raw);
        return $this->json(['digest' => hash('sha256', $raw)]);
    }

    private function reportUploadLimit(): Response
    {
        if (time() - $this->session->get('limit_report', 0) >= 300) {
            $this->session->set('limit_report', time());
            \diary_log('[diary] Browser meldet HTTP 413 beim Upload. Proxy und Webserver-Limits prüfen.');
        }
        return new Response('', 204);
    }

    private function logout(bool $secure): Response
    {
        if (!$this->session->invalidate()) {
            throw new \RuntimeException();
        }
        $response = $this->json(['ok' => true]);
        $response->headers->clearCookie($this->session->getName(), '/', null, $secure, true, 'strict');
        return $response;
    }

    private function read(Request $request, int $limit): string|false
    {
        return stream_get_contents($request->getContent(true), $limit + 1);
    }

    // Account preferences must be readable before the vault is unlocked.
    private function profile(Request $request): Response
    {
        $user = $this->session->get('user')['id'];
        $row = $this->storage->query('SELECT revision, settings FROM profiles WHERE user_id = ?', [$user])->fetch();
        $revision = (int)($row['revision'] ?? 0);
        $current = $row ? json_decode($row['settings'], true, 8, JSON_THROW_ON_ERROR) : [
            'art' => 'lake', 'scheme' => 'auto', 'photo' => null
        ];
        $current += ['tabMode' => 'cursor', 'defaultEditor' => 'visual', 'readOlderEntries' => true, 'autoLists' => true];
        $current += ['serifHeadings' => true, 'serifMarkdownHeadings' => false, 'accentBold' => false];
        $current += [
            'headingFont' => $current['serifHeadings'] ? 'serif' : 'space',
            'textHeadingFont' => $current['serifMarkdownHeadings'] ? 'serif' : 'space',
            'headingGap' => 'medium',
            'markdownFont' => 'plex',
        ];
        unset($current['serifHeadings'], $current['serifMarkdownHeadings']);
        if ($request->isMethod('GET')) {
            return $this->json(['revision' => $revision] + $current);
        }

        $raw = $this->read($request, 1400000);
        if ($raw === false || strlen($raw) > 1400000) {
            return $this->json(['error' => 'Profilbild zu groß.'], 413);
        }
        $input = json_decode($raw, true, 8);
        $art = $input['art'] ?? null;
        $scheme = $input['scheme'] ?? null;
        $color = $input['color'] ?? $current['color'] ?? '#464984';
        $gradient = $input['gradient'] ?? $current['gradient'] ?? false;
        $endColor = $input['endColor'] ?? $current['endColor'] ?? '#e59ba9';
        $headingFont = $input['headingFont'] ?? (isset($input['serifHeadings'])
            ? ($input['serifHeadings'] ? 'serif' : 'space') : $current['headingFont']);
        $textHeadingFont = $input['textHeadingFont'] ?? (isset($input['serifMarkdownHeadings'])
            ? ($input['serifMarkdownHeadings'] ? 'serif' : 'space') : $current['textHeadingFont']);
        $headingGap = $input['headingGap'] ?? $current['headingGap'];
        $fonts = [
            'sans', 'serif', 'mono', 'atkinson', 'nunito', 'lora', 'alegreya', 'caveat', 'garamond', 'bitter', 'literata'
        ];
        $headingFonts = [...$fonts, 'space'];
        $accentBold = $input['accentBold'] ?? $current['accentBold'];
        $font = $input['font'] ?? $current['font'] ?? 'atkinson';
        $markdownFont = $input['markdownFont'] ?? $current['markdownFont'];
        $angle = $input['angle'] ?? $current['angle'] ?? 135;
        $tabMode = $input['tabMode'] ?? $current['tabMode'];
        $pasteMode = $input['pasteMode'] ?? $current['pasteMode'] ?? 'ask';
        $autoLists = $input['autoLists'] ?? $current['autoLists'];
        $defaultEditor = $input['defaultEditor'] ?? $current['defaultEditor'];
        $readOlderEntries = $input['readOlderEntries'] ?? $current['readOlderEntries'];
        if (!is_string($color) || !preg_match('/^#[a-fA-F0-9]{6}$/D', $color) ||
            !is_bool($gradient) || !is_string($endColor) || !preg_match('/^#[a-fA-F0-9]{6}$/D', $endColor) ||
            !is_bool($input['serifHeadings'] ?? true) || !is_bool($input['serifMarkdownHeadings'] ?? false) ||
            !is_bool($accentBold) || !in_array($font, $fonts, true) ||
            !in_array($markdownFont, ['plex', 'unispace', 'nk57', 'nk57condensed', 'dos'], true) ||
            !in_array($headingFont, $headingFonts, true) || !in_array($textHeadingFont, $headingFonts, true) ||
            !in_array($headingGap, ['small', 'medium', 'large'], true) ||
            !is_int($angle) || $angle < 0 || $angle > 360 ||
            !in_array($pasteMode, ['ask', 'plain', 'formatted'], true) ||
            !in_array($tabMode, ['cursor','line'], true) || !is_bool($autoLists) ||
            !in_array($defaultEditor, ['visual','source'], true) || !is_bool($readOlderEntries) ||
            !in_array($art, ['lake','dawn','aurora','coast','desert','forest','peaks','orbit','photo','color'], true) ||
            !in_array($scheme, ['auto','indigo','berry','amber','mint','ocean','lilac','coral','lime','sand','ice'], true)) {
            return $this->json(['error' => 'Ungültige Profilauswahl.'], 400);
        }
        $conflict = ['error' => 'Profil wurde inzwischen geändert. Bitte neu laden.'];
        if (($input['revision'] ?? null) !== $revision) {
            return $this->json($conflict, 409);
        }
        $photo = null;
        if ($art === 'photo') {
            $photo = $input['photo'] ?? $current['photo'];
            $jpeg = is_string($photo) ? base64_decode($photo, true) : false;
            $size = $jpeg ? @getimagesizefromstring($jpeg) : false;
            if (!$size || $size[2] !== IMAGETYPE_JPEG || max($size[0], $size[1]) > 1200 ||
                strlen($jpeg) > 1048576 || !str_ends_with($jpeg, "\xff\xd9")) {
                return $this->json(['error' => 'Ungültiges Profilbild.'], 400);
            }
            $photo = base64_encode($jpeg);
        }
        $settings = json_encode(compact(
            'art',
            'scheme',
            'photo',
            'tabMode',
            'pasteMode',
            'autoLists',
            'color',
            'gradient',
            'endColor',
            'angle',
            'font',
            'markdownFont',
            'headingFont',
            'textHeadingFont',
            'headingGap',
            'accentBold',
            'defaultEditor',
            'readOlderEntries'
        ), JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
        $saved = $revision === 0
            ? $this->storage->query('INSERT INTO profiles VALUES (?,1,?) ON CONFLICT(user_id) DO NOTHING', [$user,$settings])
            : $this->storage->query(
                'UPDATE profiles SET settings = ?, revision = revision + 1 WHERE user_id = ? AND revision = ?',
                [$settings,$user,$revision]
            );
        if (!$saved->rowCount()) {
            return $this->json($conflict, 409);
        }
        return $this->json(['revision' => $revision + 1]);
    }

    private function attachment(Request $request, string $id): Response
    {
        $store = new Attachments($this->session->get('user')['id']);
        if ($request->isMethod('GET')) {
            $bytes = $store->read($id);
            if ($bytes === null) {
                return $this->json(['error' => 'Bild fehlt.'], 404);
            }
            return new Response($bytes, 200, ['Content-Type' => 'application/octet-stream',
                'Content-Length' => (string) strlen($bytes)]);
        }
        $bytes = $this->read($request, Attachments::MAX_BYTES);
        if ($bytes === false || strlen($bytes) > Attachments::MAX_BYTES) {
            return $this->json(['error' => 'Bild zu groß.'], 413);
        }
        if (strlen($bytes) <= 36 || !str_starts_with($bytes, 'DIMG0001') ||
            ($request->headers->has('Content-Length') && strlen($bytes) !== (int)$request->headers->get('Content-Length'))) {
            return $this->json(['error' => 'Ungültiger oder unvollständiger Bildanhang.'], 400);
        }
        if (($request->headers->get('X-Diary-Images', '')) !== 'v2') {
            return $this->json(['error' => 'Bitte App aktualisieren.'], 428);
        }
        $status = (new ImageCleanup($this->storage))->put($this->session->get('user')['id'], $id, $bytes);
        if ($status === 409) {
            return $this->json(['error' => 'Bild-ID bereits vergeben.'], 409);
        }
        if ($status === 507) {
            return $this->json(['error' => 'Bildspeicher voll (128 MiB oder 1024 Bilder). Backup exportieren.'], 507);
        }
        return new Response('', 204);
    }

    /** @return array{string,string}|null */
    private function attempt(Request $request, string $username): ?array
    {
        // Use the peer address, independently of proxy headers.
        $buckets = [hash('sha256', 'ip:' . $request->server->get('REMOTE_ADDR', 'local')), hash('sha256', 'user:' . $username)];
        foreach ($buckets as $bucket) {
            $this->storage->query(
                'INSERT INTO login_attempts VALUES (?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET
                attempts = CASE WHEN window_start < ? THEN 1 ELSE attempts + 1 END,
                window_start = CASE WHEN window_start < ? THEN excluded.window_start ELSE window_start END',
                [$bucket, time(), time() - 900, time() - 900]
            );
            $row = $this->storage->query('SELECT attempts FROM login_attempts WHERE bucket = ?', [$bucket])->fetch();
            if ($row['attempts'] > 15) {
                \diary_log('[diary] Login-Limit erreicht.');
                return null;
            }
        }
        $this->storage->query('DELETE FROM login_attempts WHERE window_start < ?', [time() - 86400]);
        return $buckets;
    }

    /** @param array{string,string} $buckets */
    private function accepted(array $buckets): void
    {
        $this->storage->query('DELETE FROM login_attempts WHERE bucket = ?', [$buckets[1]]);
        $this->storage->query('UPDATE login_attempts SET attempts = max(0, attempts - 1) WHERE bucket = ?', [$buckets[0]]);
    }

    private function changePassword(Request $request): Response
    {
        $raw = $this->read($request, 4096);
        $data = $raw && strlen($raw) <= 4096 ? json_decode($raw, true, 4) : null;
        $old = $data['old'] ?? null;
        $next = $data['next'] ?? null;
        if (!is_string($old) || !is_string($next) || $old === $next || strlen($old) > 72 ||
            strlen($next) < 12 || strlen($next) > 72 || str_contains($old . $next, "\0")) {
            return $this->json(['error' => 'Ein neues Login-Passwort mit 12–72 Bytes eingeben.'], 400);
        }
        $user = $this->session->get('user');
        $buckets = $this->attempt($request, $user['username']);
        if (!$buckets) {
            return $this->rateLimited();
        }
        $hash = $this->storage->query('SELECT password_hash FROM users WHERE id=?', [$user['id']])->fetchColumn();
        if (!is_string($hash) || !hash_equals($this->session->get('auth'), hash('sha256', $hash)) || !password_verify($old, $hash)) {
            return $this->json(['error' => 'Bisheriges Login-Passwort stimmt nicht.'], 400);
        }
        $replacement = password_hash($next, PASSWORD_BCRYPT, ['cost' => 12]);
        $saved = $this->storage->query(
            'UPDATE users SET password_hash=? WHERE id=? AND password_hash=?',
            [$replacement, $user['id'], $hash]
        );
        if (!$saved->rowCount()) {
            return $this->json(['error' => 'Login wurde inzwischen geändert.'], 409);
        }
        if (!$this->session->migrate(true)) {
            $this->session->invalidate();
            return $this->json(['error' => 'Login-Passwort geändert. Bitte erneut anmelden.'], 401);
        }
        $this->session->set('auth', hash('sha256', $replacement));
        $this->accepted($buckets);
        return $this->json(['ok' => true]);
    }

    private function login(Request $request, bool $secure, string $name, string $directory): Response
    {
        if (isset($this->session) && $this->session->has('user')) {
            return $this->json(['error' => 'Bereits angemeldet.'], 409);
        }
        $raw = $this->read($request, 4096);
        $input = $raw && strlen($raw) <= 4096 ? json_decode($raw, true) : null;
        $username = is_array($input) && is_string($input['username'] ?? null) ? trim($input['username']) : '';
        $password = is_array($input) && is_string($input['password'] ?? null) ? $input['password'] : '';
        if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $username) || strlen($password) > 72 || str_contains($password, "\0") || $password === '') {
            return $this->json(['error' => 'Benutzername und Passwort eingeben.'], 400);
        }
        $this->storage = new Storage();
        $buckets = $this->attempt($request, $username);
        if (!$buckets) {
            return $this->rateLimited();
        }
        $user = $this->storage->query('SELECT * FROM users WHERE username = ?', [$username])->fetch();
        $dummy = '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
        $valid = password_verify($password, $user ? $user['password_hash'] : $dummy);
        if (!$user || !$valid) {
            \diary_log('[diary] Anmeldung fehlgeschlagen.');
            return $this->json(['error' => 'Benutzername oder Passwort stimmt nicht.'], 401);
        }
        if (password_needs_rehash($user['password_hash'], PASSWORD_BCRYPT, ['cost' => 12])) {
            $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
            $stmt = $this->storage->query(
                'UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?',
                [$hash, $user['id'], $user['password_hash']]
            );
            if (!$stmt->rowCount()) {
                return $this->json(['error' => 'Bitte erneut anmelden.'], 401);
            }
            $user['password_hash'] = $hash;
        }
        $this->accepted($buckets);
        $startedHere = !isset($this->session);
        if ($startedHere) {
            $this->startSession($request, $secure, $name, $directory, true);
        }
        try {
            return $this->finishLogin((int) $user['id'], $user['username'], $user['password_hash']);
        } finally {
            if ($startedHere) {
                $this->session->save();
            }
        }
    }

    private function finishLogin(int $id, string $username, string $hash): Response
    {
        if (!$this->session->migrate(true)) {
            throw new \RuntimeException();
        }
        \diary_log('[diary] Anmeldung erfolgreich.');
        $this->session->replace(['user' => ['id' => $id, 'username' => $username],
            'csrf' => bin2hex(random_bytes(32)), 'last_seen' => time(), 'started' => time(),
            'auth' => hash('sha256', $hash)]);
        return $this->json(['user' => $this->session->get('user'), 'csrf' => $this->session->get('csrf'),
            'remainingSeconds' => $this->remainingSeconds()]);
    }

    private function download(bool $metadataOnly): Response
    {
        $columns = $metadataOnly ? 'revision' : 'revision, data';
        $row = $this->storage->query("SELECT $columns FROM vaults WHERE user_id = ?", [$this->session->get('user')['id']])->fetch();
        $headers = ['Content-Type' => 'application/octet-stream', 'X-Vault-Revision' => (string) ($row['revision'] ?? 0)];
        if (!$row) {
            return new Response('', 204, $headers);
        }
        if ($metadataOnly) {
            return new Response('', 200, $headers);
        }
        return new Response($row['data'], 200, $headers + ['Content-Length' => (string) strlen($row['data'])]);
    }

    private function rejectSize(): Response
    {
        \diary_log('[diary] Upload in PHP abgewiesen (HTTP 413, maximal 33 MiB).');
        return $this->json(['error' => 'Tresor zu groß (maximal 33 MiB).'], 413, ['X-Diary-Upload-Error' => 'size']);
    }

    private function upload(Request $request): Response
    {
        $patch = $request->isMethod('PATCH');
        $changes = $request->headers->get('X-Diary-Images') ?? '';
        if ($changes !== 'unchanged' && !preg_match('/^[a-f0-9]{64}$/D', $changes)) {
            return $this->json(['error' => 'Bildänderungen fehlen. Bitte die App aktualisieren.'], 428);
        }
        $expected = $request->headers->get('If-Match') ?? '';
        if (!preg_match('/^\d{1,12}$/D', $expected)) {
            return $this->json(['error' => 'Versionsnummer fehlt.'], 428);
        }
        if ((int)($request->headers->get('Content-Length', '0')) > Vault::MAX_BYTES) {
            return $this->rejectSize();
        }
        $bytes = $this->read($request, Vault::MAX_BYTES);
        if ($bytes !== false && strlen($bytes) > Vault::MAX_BYTES) {
            return $this->rejectSize();
        }
        if ($bytes === false || ($request->headers->has('Content-Length') && strlen($bytes) !== (int)$request->headers->get('Content-Length'))) {
            \diary_log('[diary] Upload unvollständig. Proxy, PHP-Limits und Verbindung prüfen.');
            return $this->json(['error' => 'Upload unvollständig. Backup exportieren und erneut versuchen.'], 400);
        }
        if (!$patch && !Vault::valid($bytes)) {
            return $this->json(['error' => 'Ungültige Tresordatei.'], 400);
        }
        $db = $this->storage->db;
        $db->exec('BEGIN IMMEDIATE');
        try {
            $userId = $this->session->get('user')['id'];
            $row = $this->storage->query('SELECT revision FROM vaults WHERE user_id = ?', [$userId])->fetch();
            $revision = $row ? (int)$row['revision'] : 0;
            if ($revision !== (int)$expected) {
                $db->exec('ROLLBACK');
                return $this->json(['error' => 'Der Tresor wurde auf einem anderen Gerät geändert. Lokale Sicherung exportieren und den Serverstand laden.', 'revision' => $revision], 409);
            }
            if ($patch) {
                $base = $this->storage->query('SELECT data FROM vaults WHERE user_id = ?', [$userId])->fetchColumn();
                $bytes = is_string($base) ? Vault::apply($base, $bytes) : null;
                unset($base);
                if ($bytes === null) {
                    $db->exec('ROLLBACK');
                    return $this->json(['error' => 'Ungültiges Seitenupdate.'], 400);
                }
            }
            $cleanup = new ImageCleanup($this->storage);
            if (!$cleanup->commit($userId, $revision + 1, $changes, $this->session->get('image_changes', ''))) {
                $db->exec('ROLLBACK');
                return $this->json(['error' => 'Bildänderungen nicht bestätigt. Bitte erneut synchronisieren.'], 422);
            }
            $stmt = $db->prepare('INSERT INTO vaults(user_id, revision, data, updated_at) VALUES (?, ?, ?, ?)
                ON CONFLICT(user_id) DO UPDATE SET revision=excluded.revision, data=excluded.data, updated_at=excluded.updated_at');
            $stmt->bindValue(1, $userId, PDO::PARAM_INT);
            $stmt->bindValue(2, $revision + 1, PDO::PARAM_INT);
            $stmt->bindValue(3, $bytes, PDO::PARAM_LOB);
            $stmt->bindValue(4, gmdate('c'));
            $stmt->execute();
            $db->exec('COMMIT');
        } catch (\Throwable $error) {
            $db->exec('ROLLBACK');
            throw $error;
        }
        // Maintenance failure must never turn a committed upload into a failed write.
        $this->session->remove('image_changes');
        try {
            $cleanup->collect($userId, false);
        } catch (\Throwable) {
            \diary_log('[diary] Bildbereinigung ausgesetzt.');
        }
        return $this->json(['revision' => $revision + 1]);
    }

    private function rateLimited(): JsonResponse
    {
        return $this->json(['error' => 'Zu viele Anmeldungen. In 15 Minuten erneut versuchen.'], 429, ['Retry-After' => '900']);
    }

    private function sessionChanged(): JsonResponse
    {
        return $this->json(['error' => 'Sitzung abgelaufen oder gewechselt. Bitte erneut anmelden.'], 403);
    }

    /**
     * @param array<string,mixed> $data
     * @param array<string,string> $headers
     */
    private function json(array $data, int $status = 200, array $headers = []): JsonResponse
    {
        return JsonResponse::fromJsonString(json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), $status, $headers);
    }
}
