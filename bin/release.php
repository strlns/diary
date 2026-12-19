#!/usr/bin/env php
<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require dirname(__DIR__) . '/php-vendor/autoload.php';
$id = Diary\Release::id();
echo $id, PHP_EOL;
if (isset($argv[1]) && !hash_equals($argv[1], $id)) {
    fwrite(STDERR, "Abweichender Versionswert!\n");
    exit(1);
}
