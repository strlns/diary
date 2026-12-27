<?php

declare(strict_types=1);

namespace Diary\Command;

use Diary\Attachments;
use Diary\ImageCleanup;
use Diary\Release;
use Diary\Storage;
use FilesystemIterator;
use PDO;
use RuntimeException;
use Symfony\Component\Console\Application;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Throwable;

final class Operations
{
    public static function register(Application $app): void
    {
        $app->addCommand((new Command('system:check'))
            ->setDescription('PHP und privates Datenverzeichnis prüfen')->setCode(self::check(...)));
        $app->addCommand((new Command('system:release'))
            ->setDescription('Versionswert der ausgelieferten Dateien berechnen')
            ->addArgument('expected', InputArgument::OPTIONAL)->setCode(self::release(...)));
        $app->addCommand((new Command('system:maintain'))
            ->setDescription('Sitzungen, Anmeldeversuche und Speicher pflegen')->setCode(self::maintain(...)));
        $app->addCommand((new Command('backup:create'))
            ->setDescription('Serverdatenbank und Anhänge sichern')
            ->addArgument('directory', InputArgument::REQUIRED)->setCode(self::backup(...)));
        $app->addCommand((new Command('images:cleanup'))
            ->setDescription('Bestätigte Löschkandidaten abarbeiten')
            ->addOption('dry-run', null, InputOption::VALUE_NONE)
            ->addOption('user', null, InputOption::VALUE_REQUIRED | InputOption::VALUE_IS_ARRAY)->setCode(self::cleanup(...)));
    }

    private static function check(InputInterface $input, OutputInterface $output): int
    {
        $output->writeln('SSH-PHP ' . PHP_VERSION . '. Web-PHP kann andere Einstellungen haben.');
        $output->writeln('open_basedir (CLI): ' . (ini_get('open_basedir') ?: 'nicht eingeschränkt'), OutputInterface::OUTPUT_RAW);
        $root = dirname(__DIR__, 2);
        if (!is_readable(\diary_entry_root($root) . '/index.php')) {
            throw new RuntimeException('Öffentlicher Einstieg fehlt.');
        }
        \diary_storage();
        $output->writeln('[OK] PHP-Code, Webroot und beschreibbarer Datenordner geprüft.');
        return Command::SUCCESS;
    }

    private static function release(InputInterface $input, OutputInterface $output): int
    {
        $id = Release::id();
        $output->writeln($id);
        $expected = $input->getArgument('expected');
        if ($expected !== null && !hash_equals($expected, $id)) {
            throw new RuntimeException('Abweichender Versionswert!');
        }
        return Command::SUCCESS;
    }

    private static function maintain(InputInterface $input, OutputInterface $output): int
    {
        $dir = diary_storage();
        if (is_dir("$dir/sessions")) {
            session_save_path("$dir/sessions");
            ini_set('session.gc_maxlifetime', (string) \diary_timeout('DIARY_LOGIN_IDLE_SECONDS', 7200));
            ini_set('session.save_handler', 'files');
            if (!session_start() || session_gc() === false) {
                return Command::FAILURE;
            }
            session_destroy();
        }
        if (is_file("$dir/server.sqlite")) {
            $db = new Storage();
            $db->query('DELETE FROM login_attempts WHERE window_start < ?', [time() - 86400]);
        }
        if (disk_free_space($dir) < 1024 * 1024 * 1024) {
            $output->writeln('Weniger als 1 GiB freier Speicher im Datenverzeichnis.');
            return Command::FAILURE;
        }
        return Command::SUCCESS;
    }

    private static function backup(InputInterface $input, OutputInterface $output): int
    {
        $source = diary_storage() . '/server.sqlite';
        $target = realpath($input->getArgument('directory'));
        $public = diary_webroot();
        if (!$target || !$public || str_starts_with($target . '/', $public . '/') ||
            !is_dir($target) || (fileperms($target) & 0077) !== 0 || !is_file($source)) {
            throw new RuntimeException('Bestehende Datenbank und privates Zielverzeichnis außerhalb des Webroots erforderlich.');
        }
        $file = $target . '/diary-' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.sqlite';
        $db = new PDO('sqlite:' . $source, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $backupLock = ImageCleanup::backupLock(true);
        $db->exec('VACUUM INTO ' . $db->quote($file));
        $copy = new PDO('sqlite:' . $file, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        $integrity = $copy->query('PRAGMA integrity_check');
        if (!$integrity || $integrity->fetchColumn() !== 'ok') {
            throw new RuntimeException('Sicherung fehlerhaft.');
        }
        // Images are immutable and always published before their vault revision.
        // Copy after VACUUM so the snapshot cannot reference a later upload.
        $root = diary_storage() . '/attachments';
        if (is_link($root)) {
            throw new RuntimeException('Ungültiger Bildordner.');
        }
        if (is_dir($root)) {
            $targetDir = $file . '.attachments';
            if (!mkdir($targetDir, 0700)) {
                throw new RuntimeException('Bildsicherung fehlgeschlagen.');
            }
            $users = $copy->query('SELECT id FROM users');
            if (!$users) {
                throw new RuntimeException('Bildsicherung fehlgeschlagen.');
            }
            foreach ($users->fetchAll(PDO::FETCH_COLUMN) as $user) {
                $dir = "$root/$user";
                if (is_link($dir)) {
                    throw new RuntimeException('Ungültiger Bildordner.');
                }
                if (!is_dir($dir)) {
                    continue;
                }
                $store = new Attachments((int)$user);
                if (!mkdir("$targetDir/$user", 0700)) {
                    throw new RuntimeException('Bildsicherung fehlgeschlagen.');
                }
                foreach (new FilesystemIterator($dir) as $entry) {
                    if (!$entry instanceof \SplFileInfo) {
                        throw new RuntimeException();
                    }
                    $name = $entry->getFilename();
                    if (!preg_match('~^(' . Attachments::ID . ')\.bin$~D', $name, $match)) {
                        continue;
                    }
                    $bytes = $store->read($match[1]);
                    $dest = "$targetDir/$user/$name";
                    if ($bytes === null || file_put_contents($dest, $bytes) !== strlen($bytes)
                        || file_get_contents($dest) !== $bytes) {
                        throw new RuntimeException('Bildsicherung fehlgeschlagen.');
                    }
                }
            }
        }
        $output->writeln($file, OutputInterface::OUTPUT_RAW);
        return Command::SUCCESS;
    }

    private static function cleanup(InputInterface $input, OutputInterface $output): int
    {
        $dry = $input->getOption('dry-run');
        $users = $input->getOption('user');
        $name = $users[0] ?? null;
        if (count($users) > 1 || ($name !== null && (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $name) || str_starts_with($name, '--')))) {
            return Command::INVALID;
        }
        try {
            if (!is_file(diary_storage().'/server.sqlite')) {
                throw new RuntimeException();
            }
            $db = new Storage();
            $users = $name === null ? $db->query('SELECT id FROM users ORDER BY id')->fetchAll(PDO::FETCH_COLUMN)
                : $db->query('SELECT id FROM users WHERE username=?', [$name])->fetchAll(PDO::FETCH_COLUMN);
            if ($name !== null && count($users) !== 1) {
                $output->writeln('Unbekanntes Konto. Abbruch.');
                return Command::INVALID;
            }
            $service = new ImageCleanup($db);
            $count = 0;
            foreach ($users as $user) {
                $count += $service->collect((int)$user, $dry, 1024);
            }
            $output->writeln(($dry ? 'Probelauf. Zur Löschung fällig' : 'Gelöschte Bilder').": $count");
            return Command::SUCCESS;
        } catch (Throwable) {
            $output->writeln('Bildbereinigung abgebrochen. Datenverzeichnis, Sperren und Löschkandidaten prüfen.');
            return Command::FAILURE;
        }
    }
}
