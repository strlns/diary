<?php
declare(strict_types=1);
ini_set('display_errors', '0');
$shared = basename(__DIR__) === 'diary' && basename(dirname(__DIR__)) === 'httpdocs';
// The build fixes this path. Never fall back to another installation.
const DIARY_PRIVATE_DEPTH = 2;
$private = $shared ? dirname(__DIR__, DIARY_PRIVATE_DEPTH) . '/diary-app-data' : dirname(__DIR__);
$prefix = $shared ? '/diary' : '';

// Available even if loading the private PHP files fails. Only log fixed messages.
function diary_log(string $message): void
{
    global $checkedStorage;
    // Before the data directory is validated, PHP's configured error log is used.
    $dir = $checkedStorage ?? null;
    $file = $dir . '/diary.log';
    if ($dir && @realpath($dir) === $dir
        && (@fileperms($dir) & 0777) === 0700 && !@is_link($file)
        && (!@file_exists($file) || (@is_file($file) && (@fileperms($file) & 0777) === 0600))) {
        $old = umask(0077);
        $fp = @fopen($file, 'ab');
        umask($old);
        if ($fp) {
            try {
                if (flock($fp, LOCK_EX)) {
                    $stat = fstat($fp);
                    if ($stat && $stat['nlink'] === 1 && ($stat['mode'] & 0077) === 0) {
                        if ($stat['size'] >= 1048576) ftruncate($fp, 0);
                        $line = gmdate('c') . ' ' . $message . PHP_EOL;
                        if (@fwrite($fp, $line) === strlen($line)) return;
                    }
                }
            } finally { fclose($fp); }
        }
    }
    error_log($message);
}

$styleNonce = base64_encode(random_bytes(18));
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'nonce-$styleNonce'; img-src 'self' blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');

$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
$code = 100;
try {
    if ($prefix && str_starts_with($path, $prefix . '/')) $path = substr($path, strlen($prefix));
    elseif ($prefix) throw new RuntimeException();
    if ($shared && is_link($private)) {
        $code = 104;
        throw new RuntimeException();
    }
    $code = 110;
    $loadIssue = '';
    set_error_handler(static function (int $severity, string $message) use (&$loadIssue): bool {
        if (str_contains($message, 'open_basedir')) $loadIssue = 'open_basedir blockiert den privaten PHP-Code.';
        elseif (!$loadIssue && str_contains($message, 'Permission denied')) $loadIssue = 'Leserechte für den privaten PHP-Code fehlen.';
        elseif (!$loadIssue && str_contains($message, 'No such file')) $loadIssue = 'Private PHP-Datei fehlt. Upload und Ordnernamen prüfen.';
        return false;
    }, E_WARNING);
    try {
        require $private . '/src/bootstrap.php';
    } finally { restore_error_handler(); }
    $code = 200;
    diary_check_root(__DIR__);
    $checkedStorage = diary_storage();
} catch (Throwable $error) {
    $known = $error instanceof DiaryStartupError;
    if ($known) $code = $error->getCode();
    $reason = $known ? $error->getMessage() : match ($code) {
        100 => 'URL-Pfad der Installation prüfen.',
        104 => 'Symbolischer Link für den App-Ordner ist nicht erlaubt.',
        110 => $loadIssue ?: (PHP_VERSION_ID < 80200 ? 'Web-PHP auf mindestens 8.2 umstellen.' :
            'Privaten PHP-Code nicht geladen. Upload und PHP-Fehlerprotokoll prüfen.'),
        default => 'Lokale Konfiguration und PHP-Fehlerprotokoll prüfen.',
    };
    $location = basename($error->getFile()) . ' L' . $error->getLine();
    diary_log("[diary] Start verweigert D$code. $reason " . $error::class . " in $location, PHP " . PHP_VERSION);
    $hint = htmlspecialchars($reason, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    http_response_code(503);
    if (str_starts_with($path, '/api/')) {
        header('Content-Type: application/json; charset=utf-8');
        exit(json_encode(['error' => "Start verweigert (D$code). $reason"], JSON_THROW_ON_ERROR));
    }
    header('Content-Type: text/html; charset=utf-8');
    exit('<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>diary · Konfiguration prüfen</title><main><h1>Start aus Sicherheitsgründen verweigert</h1><p><strong>D' . $code . '</strong> · ' . $hint . '</p></main></html>');
}
try {
    if (str_starts_with($path, '/api/')) {
        $sessions = diary_storage() . '/sessions';
        if (!is_dir($sessions) && !mkdir($sessions, 0700) && !is_dir($sessions)) {
            throw new RuntimeException();
        }
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.gc_maxlifetime', '1800');
        session_save_path($sessions);
        session_name($shared ? 'diary_sub_session' : 'diary_session');
        session_set_cookie_params(['lifetime' => 0, 'path' => $prefix . '/', 'secure' =>
            (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || getenv('DIARY_SECURE_COOKIE') === '1',
            'httponly' => true, 'samesite' => 'Strict']);
        session_cache_limiter('');
        if (!session_start()) throw new RuntimeException();
        $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
        (new Diary\Api(new Diary\Storage()))->handle($path, $_SERVER['REQUEST_METHOD']);
    }
    // Public, fixed build artifacts only. Never resolve a request path against the private directory.
    $documents = [
        '/license' => 'LICENSE',
        '/notices' => 'THIRD_PARTY_NOTICES.md',
        '/source.zip' => $shared ? 'diary-source.zip' : 'dist/diary-source.zip',
    ];
    if (isset($documents[$path])) {
        $file = $private . '/' . $documents[$path];
        if (!is_file($file) || realpath($file) !== $file) { http_response_code(404); exit; }
        if ($path === '/source.zip') {
            header('Content-Type: application/zip');
            header('Content-Disposition: attachment; filename="diary-source.zip"');
        } else {
            header('Content-Type: text/plain; charset=utf-8');
        }
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'HEAD') readfile($file);
        exit;
    }
    $templates = $private . '/templates';
    $static = ['/manifest.webmanifest' => 'application/manifest+json', '/boot.js' => 'text/javascript',
        '/icon-192.png' => 'image/png', '/icon-512.png' => 'image/png'];
    if (isset($static[$path])) {
        header('Content-Type: ' . $static[$path]);
        readfile($templates . $path);
        exit;
    }
    if ($path !== '/' && $path !== '/index.php') { http_response_code(404); exit('Nicht gefunden.'); }
    header('Content-Type: text/html; charset=utf-8');
    $release = Diary\Release::id();
    header('X-Diary-Release: ' . $release);
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'HEAD') exit;
    echo strtr(file_get_contents($templates . '/app.html'), [
        '{{styleNonce}}' => $styleNonce,
        '{{release}}' => $release,
        '{{boot}}' => Diary\Release::integrity($templates . '/boot.js'),
        '{{css}}' => Diary\Release::integrity(__DIR__ . '/assets/app.css'),
        '{{app}}' => Diary\Release::integrity(__DIR__ . '/assets/app.js'),
    ]);
} catch (Throwable $error) {
    diary_log('[diary] ' . $error::class . ' in ' . basename($error->getFile()) . ' line ' . $error->getLine());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"error":"Serverfehler. PHP-Log und Schreibrechte des Datenverzeichnisses prüfen."}';
}
