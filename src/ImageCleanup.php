<?php

declare(strict_types=1);

namespace Diary;

use RuntimeException;

// All changes to the registry and files are serialized with vault writes by BEGIN IMMEDIATE.
final class ImageCleanup
{
    private const GRACE = 30 * 86400;

    public function __construct(private Storage $storage)
    {
    }

    public const MAX_CHANGES = 245760;

    public static function validChanges(string $raw): bool
    {
        if (strlen($raw) > self::MAX_CHANGES) {
            return false;
        }
        $changes = json_decode($raw, true, 4);
        if (!is_array($changes) || !$changes || !array_is_list($changes) || count($changes) > 2048) {
            return false;
        }
        $seen = [];
        foreach ($changes as $change) {
            if (!is_array($change) || array_keys($change) !== [0,1,2]) {
                return false;
            }
            [$action,$id,$hash] = $change;
            if (!in_array($action, ['add','remove'], true) ||
                !is_string($id) || !preg_match('~^'.Attachments::ID.'$~D', $id) || isset($seen[$id]) ||
                !is_string($hash) || !preg_match('/^[a-f0-9]{64}$/D', $hash)) {
                return false;
            }
            $seen[$id] = true;
        }
        return $raw === json_encode($changes);
    }

    private function mark(int $user, string $id, string $hash, int $revision): void
    {
        $this->storage->query('INSERT OR REPLACE INTO image_candidates
            (user_id,image_id,digest,unused_since,revision) VALUES (?,?,?,?,?)', [$user,$id,$hash,time(),$revision]);
    }

    // Only *new* files are provisional. A repeated PUT of a live file must never
    // authorize deletion if the subsequent restore is cancelled or conflicts.
    public function put(int $user, string $id, string $data): int
    {
        $db = $this->storage->db;
        $db->exec('BEGIN IMMEDIATE');
        try {
            $store = new Attachments($user);
            $new = $store->read($id) === null;
            $status = $store->put($id, $data);
            if ($status === 204) {
                if ($new) {
                    $revision = $this->storage->query('SELECT revision FROM vaults WHERE user_id=?', [$user])->fetchColumn();
                    $this->mark($user, $id, hash('sha256', $data), (int)$revision);
                } else {
                    $this->storage->query(
                        'UPDATE image_candidates SET unused_since=? WHERE user_id=? AND image_id=?',
                        [time(),$user,$id]
                    );
                }
            }
            $db->exec('COMMIT');
            return $status;
        } catch (\Throwable $e) {
            $db->exec('ROLLBACK');
            throw $e;
        }
    }

    // Called inside the vault's If-Match transaction. No persistent live-image list.
    public function commit(int $user, int $revision, string $digest, string $staged): bool
    {
        if ($digest !== 'unchanged' && (!self::validChanges($staged) ||
            !hash_equals(hash('sha256', $staged), $digest))) {
            return false;
        }
        $this->storage->query(
            'UPDATE image_candidates SET revision=? WHERE user_id=? AND revision=?',
            [$revision,$user,$revision - 1]
        );
        if ($digest === 'unchanged') {
            return true;
        }
        $store = new Attachments($user);
        foreach (json_decode($staged, true) as [$action,$id,$hash]) {
            $data = $store->read($id);
            if ($action === 'remove' && $data === null) {
                continue;
            }
            if ($data === null || !str_starts_with($data, 'DIMG0001') || !hash_equals($hash, hash('sha256', $data))) {
                return false;
            }
            if ($action === 'remove') {
                $this->mark($user, $id, $hash, $revision);
            } else {
                $this->storage->query('DELETE FROM image_candidates WHERE user_id=? AND image_id=?', [$user,$id]);
            }
        }
        return true;
    }

    // A server backup must retain every file from the SQLite snapshot until copying ends.
    /** @return resource */
    public static function backupLock(bool $backup)
    {
        $path = \diary_storage().'/.image-backup.lock';
        if (is_link($path) || (file_exists($path) && (!is_file($path) || (lstat($path)['nlink'] ?? null) !== 1))) {
            throw new RuntimeException();
        }
        $lock = fopen($path, 'c');
        if (!$lock || !flock($lock, $backup ? LOCK_EX : LOCK_SH | LOCK_NB)) {
            throw new RuntimeException();
        }
        return $lock;
    }

    public function collect(int $user, bool $dry, int $limit = 5): int
    {
        if ($user < 1 || $limit < 1 || $limit > 1024) {
            throw new RuntimeException();
        }
        $cutoff = time() - self::GRACE;
        if (!$this->storage->query('SELECT 1 FROM image_candidates
            WHERE user_id=? AND unused_since BETWEEN 1 AND ? LIMIT 1', [$user,$cutoff])->fetchColumn()) {
            return 0;
        }
        $lock = self::backupLock(false);
        $db = $this->storage->db;
        $db->exec('BEGIN IMMEDIATE');
        try {
            $revision = $this->storage->query('SELECT revision FROM vaults WHERE user_id=?', [$user])->fetchColumn();
            if ($revision === false) {
                throw new RuntimeException();
            }
            $files = $this->storage->query('SELECT * FROM image_candidates WHERE user_id=? AND unused_since BETWEEN 1 AND ?
                ORDER BY unused_since,image_id LIMIT 1025', [$user,$cutoff])->fetchAll();
            if (count($files) > 1024) {
                throw new RuntimeException();
            }
            $candidates = [];
            foreach ($files as $file) {
                if ($file['revision'] !== $revision) {
                    throw new RuntimeException();
                }
                $candidates[$file['image_id']] = $file['digest'];
            }
            $batch = array_slice($candidates, 0, $limit, true);
            if ($batch) {
                $store = new Attachments($user, false);
            }
            // Validate the entire batch before unlinking the first file.
            if (!$dry) {
                foreach ($batch as $id => $hash) {
                    $store->removeRegistered($id, $hash, true);
                }
            }
            $count = 0;
            foreach ($batch as $id => $hash) {
                $found = $store->removeRegistered($id, $hash, $dry);
                if ($found) {
                    $count++;
                }
                if (!$dry) {
                    $this->storage->query('DELETE FROM image_candidates WHERE user_id=? AND image_id=?', [$user,$id]);
                }
            }
            $db->exec('COMMIT');
            return $count;
        } catch (\Throwable $e) {
            $db->exec('ROLLBACK');
            throw $e;
        } finally {
            fclose($lock);
        }
    }
}
