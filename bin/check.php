#!/usr/bin/env php
<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit(1);
$home = dirname(__DIR__);
$web = is_dir($home . '/public') ? $home . '/public' : dirname($home) . '/diary';
$ok = true;
function checkItem(string $label, bool $pass): void
{
    global $ok;
    if (!$pass) $ok = false;
    echo $pass ? "[OK] " : "[FEHLER] ", $label, PHP_EOL;
}
echo 'SSH-PHP ', PHP_VERSION, '. Web-PHP kann andere Einstellungen haben.', PHP_EOL;
checkItem('PHP ab 8.2', PHP_VERSION_ID >= 80200);
foreach (['pdo_sqlite','session'] as $extension) checkItem($extension, extension_loaded($extension));
foreach (['bootstrap','Api','Storage','Vault','Release'] as $src) {
    checkItem("src/$src.php lesbar", is_readable("$home/src/$src.php"));
}
checkItem('Öffentlicher Einstieg lesbar', is_readable("$web/index.php"));
checkItem('Composer-Autoloader lesbar', is_readable("$home/php-vendor/autoload.php"));
echo 'open_basedir (CLI): ', ini_get('open_basedir') ?: 'nicht eingeschränkt', PHP_EOL;
if ($ok) {
    try {
        require $home . '/src/bootstrap.php';
        diary_webroot();
        checkItem('PHP-Code und Verzeichnisschutz geladen', true);
        $var = diary_storage();
        checkItem('Datenordner beschreibbar', is_writable($var));
        if (!is_link($var) && !is_link("$var/diary.log") && is_file("$var/diary.log") && filesize("$var/diary.log") < 1100000) {
            $lines = file("$var/diary.log", FILE_IGNORE_NEW_LINES) ?: [];
            foreach (array_reverse($lines) as $line) {
                if (preg_match('/Start verweigert D[0-9]{3}/', $line)) {
                    echo 'Letzter protokollierter Startfehler: ', $line, PHP_EOL;
                    break;
                }
            }
        } else echo "Kein privates Log vorhanden. Bei D110 das PHP-Fehlerprotokoll der Domain prüfen.\n";
    } catch (Throwable $e) {
        checkItem('PHP-Code laden (' . $e::class . ' in ' . basename($e->getFile()) . ' Zeile ' . $e->getLine() . ')', false);
    }
}
exit($ok ? 0 : 1);
