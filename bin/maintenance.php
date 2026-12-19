#!/usr/bin/env php
<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
require dirname(__DIR__) . '/src/bootstrap.php';
$dir = diary_storage();
if (is_dir("$dir/sessions")) {
    session_save_path("$dir/sessions");
    ini_set('session.gc_maxlifetime', '1800');
    ini_set('session.save_handler', 'files');
    if (!session_start() || session_gc() === false) exit(1);
    session_destroy();
}
if (is_file("$dir/server.sqlite")) {
    $db = new Diary\Storage();
    $db->query('DELETE FROM login_attempts WHERE window_start < ?', [time() - 86400]);
}
if (disk_free_space($dir) < 1024 * 1024 * 1024) {
    fwrite(STDERR, "Weniger als 1 GiB freier Speicher im Datenverzeichnis.\n");
    exit(1);
}
