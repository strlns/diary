<?php
declare(strict_types=1);

namespace Diary;

// Stable across copies of a release. No timestamps, logs, user data or secrets.
function releaseId(): string
{
    $root = dirname(__DIR__);
    $digest = hash_init('sha256');
    foreach (['src/*.php','templates/*','public/*.php','public/.htaccess','public/favicon.svg','public/assets/*'] as $pattern) {
        $shared = str_starts_with($pattern,'public/') && !is_dir($root . '/public');
        $base = $shared ? dirname($root) . '/diary' : $root;
        $relative = $shared ? substr($pattern,7) : $pattern;
        $files = glob("$base/$relative", GLOB_NOSORT);
        if (!$files) throw new \RuntimeException();
        sort($files, SORT_STRING);
        foreach ($files as $file) {
            $hash = hash_file('sha256', $file);
            if (!$hash) throw new \RuntimeException();
            hash_update($digest, ($shared ? '/public' : '') . substr($file, strlen($base)) . "\0" . $hash);
        }
    }
    return hash_final($digest);
}

function integrity(string $file): string
{
    return 'sha384-' . base64_encode(hash_file('sha384', $file, true));
}
