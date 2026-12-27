<?php

declare(strict_types=1);

namespace Diary\Command;

use Diary\Attachments;
use Diary\Storage;
use FilesystemIterator;
use RuntimeException;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\ConsoleOutputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Question\Question;
use Symfony\Component\Console\Terminal;
use Symfony\Component\Console\Helper\QuestionHelper;
use Throwable;

final class UserCommand extends Command
{
    /** @param 'add'|'password'|'delete' $action */
    public function __construct(private string $action)
    {
        parent::__construct('user:' . $action);
    }

    protected function configure(): void
    {
        $this->setDescription(match ($this->action) {
            'add' => 'Benutzerkonto anlegen',
            'password' => 'Login-Passwort ändern',
            'delete' => 'Benutzerkonto und Serverdaten löschen',
        })->addArgument('username', InputArgument::REQUIRED);
        if ($this->action !== 'delete') {
            $this->addOption('stdin', null, InputOption::VALUE_NONE, 'Passwort und Wiederholung von stdin lesen');
        }
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $error = $output instanceof ConsoleOutputInterface ? $output->getErrorOutput() : $output;
        $username = trim($input->getArgument('username'));
        if (!preg_match('/^[a-zA-Z0-9._-]{3,64}$/D', $username)) {
            $error->writeln('Benutzername: 3–64 Zeichen (a-z, A-Z, 0-9, Punkt, Unterstrich, Bindestrich).');
            return self::INVALID;
        }

        try {
            if ($this->action === 'delete') {
                $storage = new Storage();
                $id = $storage->query('SELECT id FROM users WHERE username=?', [$username])->fetchColumn();
                if (!$id) {
                    throw new RuntimeException('Benutzer nicht gefunden.');
                }
                $question = new Question("Konto, Profil, Tresor und Bilder endgültig löschen? Zur Bestätigung $username eingeben: ");
                if ((new QuestionHelper())->ask($input, $error, $question) !== $username) {
                    throw new RuntimeException('Bestätigung fehlt.');
                }
                $this->delete($storage, (int) $id, $username);
                $output->writeln('Konto gelöscht. Bestehende Sicherungen und lokale Entwürfe bleiben erhalten.');
                return self::SUCCESS;
            }

            $password = $this->password($input, $error, 'Login-Passwort (12–72 Bytes): ');
            $confirm = $this->password($input, $error, 'Wiederholen: ');
            if (str_contains($password, "\0") || !preg_match('//u', $password) ||
                strlen($password) < 12 || strlen($password) > 72 || $password !== $confirm) {
                throw new RuntimeException('Passwörter müssen übereinstimmen und 12–72 Bytes lang sein.');
            }
            $storage = new Storage();
            $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
            if ($this->action === 'add') {
                $storage->db->exec('CREATE TABLE IF NOT EXISTS retired_users(id INTEGER PRIMARY KEY)');
                $added = $storage->query('INSERT INTO users(id,username,password_hash)
                    SELECT coalesce(max(id),0)+1,?,? FROM (SELECT id FROM users UNION ALL SELECT id FROM retired_users) WHERE true
                    ON CONFLICT(username) DO NOTHING', [$username, $hash]);
                if (!$added->rowCount()) {
                    throw new RuntimeException('Benutzer existiert bereits.');
                }
            } elseif (!$storage->query('UPDATE users SET password_hash=? WHERE username=?', [$hash, $username])->rowCount()) {
                throw new RuntimeException('Benutzer nicht gefunden.');
            }
            $output->writeln('Login eingerichtet. Das separate Tresor-Passwort wird nur im Browser verwendet.');
            return self::SUCCESS;
        } catch (RuntimeException $exception) {
            $error->writeln('Abbruch. ' . $exception->getMessage(), OutputInterface::OUTPUT_RAW);
            return self::FAILURE;
        }
    }

    private function password(InputInterface $input, OutputInterface $error, string $label): string
    {
        if ($input->getOption('stdin')) {
            $value = fgets(STDIN);
            if ($value === false) {
                throw new RuntimeException('Eingabe abgebrochen.');
            }
            return rtrim($value, "\r\n");
        }
        if ($input->isInteractive() && DIRECTORY_SEPARATOR === '/' && stream_isatty(STDIN)
            && !Terminal::hasSttyAvailable()) {
            return $this->passwordWithBash($error, $label);
        }
        $question = (new Question($label))->setHidden(true)->setHiddenFallback(false)->setTrimmable(false);
        $value = (new QuestionHelper())->ask($input, $error, $question);
        if (!is_string($value)) {
            throw new RuntimeException('Eingabe abgebrochen.');
        }
        return $value;
    }

    private function passwordWithBash(OutputInterface $error, string $label): string
    {
        $bash = is_executable('/usr/bin/bash') ? '/usr/bin/bash' : '/bin/bash';
        if (!is_executable($bash) || !function_exists('proc_open')) {
            throw new RuntimeException('Verdeckte Eingabe nicht verfügbar. Verwende --stdin mit einer verdeckten Eingabe in deiner Shell.');
        }
        $error->write($label);
        // read -s controls terminal echo directly and works without stty.
        // Keep the password in the child process and its output pipe.
        $process = proc_open(
            [$bash, '-c', 'IFS= read -rs password || exit 1; printf "%s\n" "$password"'],
            [0 => STDIN, 1 => ['pipe', 'w'], 2 => STDERR],
            $pipes,
            env_vars: [],
        );
        if (!is_resource($process)) {
            throw new RuntimeException('Verdeckte Eingabe konnte nicht gestartet werden.');
        }
        try {
            $value = stream_get_contents($pipes[1], 74);
        } finally {
            fclose($pipes[1]);
            $status = proc_close($process);
            $error->writeln('');
        }
        if ($status !== 0 || $value === false || !str_ends_with($value, "\n")) {
            throw new RuntimeException('Eingabe abgebrochen oder Passwort zu lang.');
        }
        return substr($value, 0, -1);
    }

    private function delete(Storage $storage, int $id, string $username): void
    {
        $storage->db->exec('BEGIN IMMEDIATE');
        try {
            $storage->db->exec('CREATE TABLE IF NOT EXISTS retired_users(id INTEGER PRIMARY KEY)');
            $storage->query('INSERT INTO retired_users VALUES (?)', [$id]);
            $storage->query('DELETE FROM image_candidates WHERE user_id=?', [$id]);
            $storage->query('DELETE FROM vaults WHERE user_id=?', [$id]);
            if (!$storage->query('DELETE FROM users WHERE id=? AND username=?', [$id,$username])->rowCount()) {
                throw new RuntimeException('Konto wurde inzwischen geändert.');
            }
            $storage->db->exec('COMMIT');
        } catch (Throwable $exception) {
            $storage->db->exec('ROLLBACK');
            throw $exception;
        }

        try {
            $directory = \diary_storage() . "/attachments/$id";
            if (!is_dir($directory) && !is_link($directory)) {
                return;
            }
            if (realpath($directory) !== $directory) {
                throw new RuntimeException();
            }
            foreach (new FilesystemIterator($directory) as $entry) {
                if (!$entry instanceof \SplFileInfo) {
                    throw new RuntimeException();
                }
                if ($entry->isLink() || !$entry->isFile() ||
                    !preg_match('~^(?:\.lock|' . Attachments::ID . '\.bin)$~D', $entry->getFilename()) || !unlink($entry->getPathname())) {
                    throw new RuntimeException();
                }
            }
            if (!rmdir($directory)) {
                throw new RuntimeException();
            }
        } catch (Throwable) {
            throw new RuntimeException("Konto gelöscht. Bildordner attachments/$id manuell prüfen.");
        }
    }
}
