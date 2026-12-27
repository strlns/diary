<?php

declare(strict_types=1);

namespace Diary;

use RuntimeException;

final class Attachments
{
    public const ID = '[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}';
    public const MAX_BYTES = 4194304;
    private const QUOTA = 134217728;
    private const COUNT = 1024;
    private string $dir;

    public function __construct(int $user, bool $create = true)
    {
        if ($user < 1) {
            throw new RuntimeException();
        }
        $root = \diary_storage() . '/attachments';
        $this->dir = "$root/$user";
        foreach ([$root, $this->dir] as $dir) {
            if (!is_dir($dir) && (!$create || (!@mkdir($dir, 0700) && !is_dir($dir)))) {
                throw new RuntimeException();
            }
            if (realpath($dir) !== $dir || (fileperms($dir) & 0077)) {
                throw new RuntimeException();
            }
        }
    }

    private function path(string $id): string
    {
        if (!preg_match('~^' . self::ID . '$~D', $id)) {
            throw new RuntimeException();
        }
        return "$this->dir/$id.bin";
    }

    public function read(string $id): ?string
    {
        $file = $this->path($id);
        if (is_link($file)) {
            throw new RuntimeException();
        }
        if (!file_exists($file)) {
            return null;
        }
        $stat = lstat($file);
        if ($stat === false || !is_file($file) || $stat['nlink'] !== 1
            || ($stat['mode'] & 0077) !== 0 || $stat['size'] > self::MAX_BYTES) {
            throw new RuntimeException();
        }
        $data = file_get_contents($file);
        if ($data === false || strlen($data) !== $stat['size']) {
            throw new RuntimeException();
        }
        return $data;
    }

    // Only called inside the same SQLite write lock as publication and vault writes.
    public function removeRegistered(string $id, string $digest, bool $dry): bool
    {
        clearstatcache(true);
        if (realpath($this->dir) !== $this->dir) {
            throw new RuntimeException();
        }
        $path = $this->path($id);
        $data = $this->read($id);
        if ($data === null) {
            return false;
        }
        if (strlen($data) <= 36 || !str_starts_with($data, 'DIMG0001') ||
            !hash_equals($digest, hash('sha256', $data))) {
            throw new RuntimeException();
        }
        if (!$dry && !unlink($path)) {
            throw new RuntimeException();
        }
        return true;
    }

    // Serialize the quota check and publication across sessions of this account.
    public function put(string $id, string $data): int
    {
        $lockPath = "$this->dir/.lock";
        if (is_link($lockPath) || (file_exists($lockPath) && (!is_file($lockPath) || (lstat($lockPath)['nlink'] ?? null) !== 1))) {
            throw new RuntimeException();
        }
        $lock = fopen($lockPath, 'c');
        if (!$lock || !flock($lock, LOCK_EX)) {
            throw new RuntimeException();
        }
        try {
            clearstatcache();
            $existing = $this->read($id);
            if ($existing !== null) {
                return hash_equals($existing, $data) ? 204 : 409;
            }
            $size = strlen($data);
            $count = 0;
            foreach (new \FilesystemIterator($this->dir) as $entry) {
                if (!$entry instanceof \SplFileInfo) {
                    throw new RuntimeException();
                }
                if ($entry->getFilename() === '.lock') {
                    continue;
                }
                if ($entry->isLink() || !$entry->isFile()) {
                    throw new RuntimeException();
                }
                $size += $entry->getSize();
                if ($size > self::QUOTA || ++$count >= self::COUNT) {
                    return 507;
                }
            }
            $tmp = "$this->dir/." . bin2hex(random_bytes(16));
            $out = fopen($tmp, 'xb');
            if (!$out) {
                throw new RuntimeException();
            }
            try {
                if (fwrite($out, $data) !== strlen($data) || !fflush($out) || !fsync($out)) {
                    throw new RuntimeException();
                }
                if (!rename($tmp, $this->path($id))) {
                    throw new RuntimeException();
                }
            } finally {
                fclose($out);
                if (file_exists($tmp)) {
                    unlink($tmp);
                }
            }
            return 204;
        } finally {
            fclose($lock);
        }
    }
}
