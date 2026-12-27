<?php

declare(strict_types=1);

namespace Diary;

use PDO;

final class Storage
{
    public readonly PDO $db;

    public function __construct()
    {
        $this->db = new PDO('sqlite:' . \diary_storage() . '/server.sqlite', null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $this->db->exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
        $this->db->exec('CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL
        ); CREATE TABLE IF NOT EXISTS vaults (
            user_id INTEGER PRIMARY KEY REFERENCES users(id), revision INTEGER NOT NULL,
            data BLOB NOT NULL, updated_at TEXT NOT NULL
        ); CREATE TABLE IF NOT EXISTS image_candidates (
            user_id INTEGER NOT NULL REFERENCES users(id), image_id TEXT NOT NULL,
            digest TEXT NOT NULL, unused_since INTEGER NOT NULL, revision INTEGER NOT NULL,
            PRIMARY KEY(user_id,image_id)
        ); CREATE TABLE IF NOT EXISTS profiles (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            revision INTEGER NOT NULL, settings TEXT NOT NULL
        ); CREATE TABLE IF NOT EXISTS login_attempts (
            bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, window_start INTEGER NOT NULL
        );');
        @chmod(\diary_storage() . '/server.sqlite', 0600);
    }

    /** @param array<int,string|int|null> $params */
    public function query(string $sql, array $params = []): \PDOStatement
    {
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }
}
