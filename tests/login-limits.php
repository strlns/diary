<?php

declare(strict_types=1);

use Diary\Controller\ApiController;
use Symfony\Component\HttpFoundation\Request;

require __DIR__ . '/../src/bootstrap.php';

function diary_log(string $message): void
{
}

function checkLogin(string $address, string $username, int $expected): void
{
    $token = str_repeat('a', 64);
    $request = Request::create('/api/login', 'POST', [], ['diary_login' => $token], [], [
        'REMOTE_ADDR' => $address, 'HTTP_X_CSRF_TOKEN' => $token,
    ], json_encode(['username' => $username, 'password' => 'dummy-test-only'], JSON_THROW_ON_ERROR));
    $response = (new ApiController(7200, '/'))($request, 'login');
    if ($response->getStatusCode() !== $expected ||
        ($expected === 429 && $response->headers->get('Retry-After') !== '900')) {
        throw new RuntimeException("Expected $expected for $address and $username");
    }
}

$dir = sys_get_temp_dir() . '/diary-limits-' . bin2hex(random_bytes(12));
if (!mkdir($dir, 0700) || !putenv("DIARY_DATA_DIR=$dir")) {
    throw new RuntimeException();
}
try {
    for ($i = 0; $i < 15; ++$i) {
        checkLogin('192.0.2.1', 'first', 401);
    }
    checkLogin('192.0.2.1', 'second', 429);
    checkLogin('192.0.2.2', 'first', 429);
    checkLogin('192.0.2.2', 'second', 401);
    (new Diary\Storage())->query('UPDATE login_attempts SET window_start = ?', [time() - 901]);
    checkLogin('192.0.2.1', 'first', 401);
    if (is_dir("$dir/sessions")) {
        throw new RuntimeException('Unexpected session storage');
    }
    echo "Independent address and account limits, retry header and expiry OK\n";
} finally {
    if (is_file("$dir/server.sqlite")) {
        unlink("$dir/server.sqlite");
    }
    rmdir($dir);
}
