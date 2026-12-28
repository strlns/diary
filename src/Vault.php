<?php

declare(strict_types=1);

namespace Diary;

/** The server handles opaque bytes only. Authentication takes place in the browser. */
final class Vault
{
    public const MAX_BYTES = 34603008;
    private const MAX_PAGES = 8192;
    private const HEADER = 52;
    private const RECORD = 4124;
    private const PATCH_HEADER = 56;
    private const PATCH_RECORD = 4128;

    public static function valid(string $data): bool
    {
        $size = strlen($data) - self::HEADER;
        return $size > 0 && strlen($data) <= self::MAX_BYTES
            && str_starts_with($data, 'DIARY002')
            && $size <= self::MAX_PAGES * self::RECORD && $size % self::RECORD === 0;
    }

    /** Apply a sorted set of complete records while holding the revision write lock. */
    public static function apply(string $base, string $patch): ?string
    {
        if (strlen($patch) > self::MAX_BYTES || strlen($patch) < self::PATCH_HEADER || (strlen($patch) - self::PATCH_HEADER) % self::PATCH_RECORD
            || !self::valid($base)
            || substr($base, 0, 24) !== substr($patch, 0, 24)) {
            return null;
        }

        $count = unpack('N', $patch, self::HEADER)[1] ?? 0;
        $end = self::HEADER + $count * self::RECORD;
        if (!$count || $count > self::MAX_PAGES || $end > self::MAX_BYTES) {
            return null;
        }
        $output = substr($patch, 0, self::HEADER);
        $cursor = self::HEADER;
        for ($pos = self::PATCH_HEADER; $pos < strlen($patch); $pos += self::PATCH_RECORD) {
            $index = unpack('N', $patch, $pos)[1] ?? $count;
            $start = self::HEADER + $index * self::RECORD;
            if ($start < $cursor || $index >= $count) {
                return null;
            }
            if ($start > $cursor) {
                if ($start > strlen($base)) {
                    return null;
                }
                $output .= substr($base, $cursor, $start - $cursor);
            }
            $output .= substr($patch, $pos + 4, self::RECORD);
            $cursor = $start + self::RECORD;
        }
        if ($cursor < $end) {
            if ($end > strlen($base)) {
                return null;
            }
            $output .= substr($base, $cursor, $end - $cursor);
        }
        return $output;
    }
}
