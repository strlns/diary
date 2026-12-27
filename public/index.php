<?php

declare(strict_types=1);
ini_set('display_errors', '0');
$shared = basename(__DIR__) === 'diary' && basename(dirname(__DIR__)) === 'httpdocs';
$private = $shared ? dirname(__DIR__, 2) . '/diary-app-data' : dirname(__DIR__);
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
                        if ($stat['size'] >= 1048576) {
                            ftruncate($fp, 0);
                        }
                        $line = gmdate('c') . ' ' . $message . PHP_EOL;
                        if (@fwrite($fp, $line) === strlen($line)) {
                            return;
                        }
                    }
                }
            } finally {
                fclose($fp);
            }
        }
    }
    error_log($message);
}

$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
$code = 100;
$loadIssue = '';
try {
    if ($prefix && str_starts_with($path, $prefix . '/')) {
        $path = substr($path, strlen($prefix));
    } elseif ($prefix) {
        throw new RuntimeException();
    }
    if ($shared && is_link($private)) {
        $code = 104;
        throw new RuntimeException();
    }
    $code = 110;
    set_error_handler(static function (int $severity, string $message) use (&$loadIssue): bool {
        if (str_contains($message, 'open_basedir')) {
            $loadIssue = 'open_basedir blockiert den privaten PHP-Code.';
        } elseif (!$loadIssue && str_contains($message, 'Permission denied')) {
            $loadIssue = 'Leserechte für den privaten PHP-Code fehlen.';
        } elseif (!$loadIssue && str_contains($message, 'No such file')) {
            $loadIssue = 'Private PHP-Datei fehlt. Upload und Ordnernamen prüfen.';
        }
        return false;
    }, E_WARNING);
    try {
        require $private . '/src/bootstrap.php';
    } finally {
        restore_error_handler();
    }
    $code = 200;
    diary_check_root(__DIR__);
    $checkedStorage = diary_storage();
} catch (Throwable $error) {
    $known = $error instanceof DiaryStartupError;
    if ($known) {
        $code = $error->getCode();
    }
    $reason = $known ? $error->getMessage() : match ($code) {
        100 => 'URL-Pfad der Installation prüfen.',
        104 => 'Symbolischer Link für den App-Ordner ist nicht erlaubt.',
        110 => $loadIssue ?: (version_compare(PHP_VERSION, '8.2.0', '<') ? 'Web-PHP auf mindestens 8.2 umstellen.' :
            'Privaten PHP-Code nicht geladen. Upload und PHP-Fehlerprotokoll prüfen.'),
        default => 'Lokale Konfiguration und PHP-Fehlerprotokoll prüfen.',
    };
    $location = basename($error->getFile()) . ' L' . $error->getLine();
    diary_log("[diary] Start verweigert D$code. $reason " . $error::class . " in $location, PHP " . PHP_VERSION);
    $hint = htmlspecialchars($reason, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    http_response_code(503);
    header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (str_starts_with($path, '/api/')) {
        header('Content-Type: application/json; charset=utf-8');
        exit(json_encode(['error' => "Start verweigert (D$code). $reason"], JSON_THROW_ON_ERROR));
    }
    header('Content-Type: text/html; charset=utf-8');
    exit('<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>diary · Konfiguration prüfen</title><main><h1>Start aus Sicherheitsgründen verweigert</h1><p><strong>D' . $code . '</strong> · ' . $hint . '</p></main></html>');
}
// Fix the script name to the validated mount point, including Apache internal rewrites.
$_SERVER['SCRIPT_NAME'] = $prefix . '/index.php';
$_SERVER['SCRIPT_FILENAME'] = __FILE__;
$request = Symfony\Component\HttpFoundation\Request::createFromGlobals();
(new Diary\Kernel($private, $prefix))->handle($request)->send();
