<?php
declare(strict_types=1);

namespace Diary;

use FilesystemIterator;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use RuntimeException;

final class Release
{
    // Stable across copies of a release. No timestamps, logs, user data or secrets.
    public static function id(): string
    {
        $root = dirname(__DIR__);
        $web = is_dir($root . '/public') ? $root . '/public' : dirname($root) . '/diary';
        $files = [];
        foreach ([
            $root => ['src/*.php','templates/*'],
            $web => ['index.php','.htaccess','favicon.svg','assets/*'],
        ] as $base => $patterns) {
            foreach ($patterns as $pattern) {
                $matches = glob("$base/$pattern", GLOB_NOSORT);
                if (!$matches) throw new RuntimeException('Release-Dateien fehlen.');
                foreach ($matches as $file) {
                    $name = ($base === $web ? 'public' : '') . substr($file, strlen($base));
                    $files[$name] = $file;
                }
            }
        }
        $vendor = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($root . '/php-vendor', FilesystemIterator::SKIP_DOTS)
        );
        foreach ($vendor as $entry) {
            if (!$entry->isFile() || $entry->getFilename() === '.DS_Store' || preg_match('~(?:^|/)\.git/~',$entry->getPathname())) continue;
            $file = $entry->getPathname();
            $name = substr($file,strlen($root)+1);
            // Use the same Markdown policy as the deployment package.
            if (preg_match('/\.(md|markdown)$/i',$name) &&
                !preg_match('/^(licen[cs]e|copying|notice)([._-]|$)/i',$entry->getFilename())) continue;
            $files[$name] = $file;
        }
        ksort($files, SORT_STRING);
        $digest = hash_init('sha256');
        foreach ($files as $name => $file) {
            $hash = hash_file('sha256', $file);
            if (!$hash) throw new RuntimeException('Release-Datei nicht lesbar.');
            hash_update($digest, $name . "\0" . $hash);
        }
        return hash_final($digest);
    }

    public static function integrity(string $file): string
    {
        return 'sha384-' . base64_encode(hash_file('sha384', $file, true));
    }
}
