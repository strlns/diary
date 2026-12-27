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
        $web = \diary_entry_root($root);
        $files = [];
        foreach ([
            $root => ['templates/*'],
            $web => ['index.php','.htaccess','favicon.svg','assets/*'],
        ] as $base => $patterns) {
            foreach ($patterns as $pattern) {
                $matches = glob("$base/$pattern", GLOB_NOSORT);
                if (!$matches) {
                    throw new RuntimeException('Release-Dateien fehlen.');
                }
                foreach ($matches as $file) {
                    $name = ($base === $web ? 'public' : '') . substr($file, strlen($base));
                    $files[$name] = $file;
                }
            }
        }
        $source = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($root . '/src', FilesystemIterator::SKIP_DOTS)
        );
        foreach ($source as $entry) {
            if ($entry->isFile() && $entry->getExtension() === 'php') {
                $file = $entry->getPathname();
                $files[substr($file, strlen($root))] = $file;
            }
        }
        $vendor = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($root . '/vendor', FilesystemIterator::SKIP_DOTS)
        );
        foreach ($vendor as $entry) {
            if (!$entry->isFile() || $entry->getFilename() === '.DS_Store' || preg_match('~(?:^|/)\.git/~', $entry->getPathname())) {
                continue;
            }
            $file = $entry->getPathname();
            $name = substr($file, strlen($root) + 1);
            // Use the same Markdown policy as the deployment package.
            if (preg_match('/\.(md|markdown)$/i', $name) &&
                !preg_match('/^(licen[cs]e|copying|notice)([._-]|$)/i', $entry->getFilename())) {
                continue;
            }
            $files[$name] = $file;
        }
        ksort($files, SORT_STRING);
        $digest = hash_init('sha256');
        foreach ($files as $name => $file) {
            $hash = hash_file('sha256', $file);
            if (!$hash) {
                throw new RuntimeException('Release-Datei nicht lesbar.');
            }
            hash_update($digest, $name . "\0" . $hash);
        }
        return hash_final($digest);
    }

    public static function integrity(string $file): string
    {
        $hash = hash_file('sha384', $file, true);
        if ($hash === false) {
            throw new RuntimeException('Release-Datei nicht lesbar.');
        }
        return 'sha384-' . base64_encode($hash);
    }

    /** @return array{release:string,boot:string,css:string,app:string} */
    public static function metadata(): array
    {
        $root = dirname(__DIR__);
        $web = \diary_entry_root($root);
        return [
            'release' => self::id(),
            'boot' => self::integrity($root . '/templates/boot.js'),
            'css' => self::integrity($web . '/assets/app.css'),
            'app' => self::integrity($web . '/assets/app.js'),
        ];
    }
}
