<?php
declare(strict_types=1);

namespace Diary\Controller;

use Diary\Release;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final class PageController
{
    public const PUBLIC_FILES = [
        'license' => ['LICENSE', 'text/plain; charset=utf-8'],
        'notices' => ['THIRD_PARTY_NOTICES.md', 'text/plain; charset=utf-8'],
        'manifest.webmanifest' => ['templates/manifest.webmanifest', 'application/manifest+json'],
        'boot.js' => ['templates/boot.js', 'text/javascript'],
        'icon-192.png' => ['templates/icon-192.png', 'image/png'],
        'icon-512.png' => ['templates/icon-512.png', 'image/png'],
    ];

    public function __construct(private string $root, private string $web, private string $nonce) {}

    public function app(Request $request): Response
    {
        $release = Release::id();
        $template = $request->isMethod('HEAD') ? '' : strtr(
            (string) file_get_contents($this->root . '/templates/app.html'),
            [
                '{{styleNonce}}' => $this->nonce,
                '{{vaultIdle}}' => (string) \diary_timeout('DIARY_VAULT_IDLE_SECONDS', 600),
                '{{release}}' => $release,
                '{{boot}}' => Release::integrity($this->root . '/templates/boot.js'),
                '{{css}}' => Release::integrity($this->web . '/assets/app.css'),
                '{{app}}' => Release::integrity($this->web . '/assets/app.js'),
            ],
        );
        return new Response($template, 200, ['Content-Type' => 'text/html; charset=utf-8', 'X-Diary-Release' => $release]);
    }

    public function file(string $name): Response
    {
        [$relative, $type] = self::PUBLIC_FILES[$name];
        $file = $this->root . '/' . $relative;
        if (!is_file($file) || realpath($file) !== $file) throw new NotFoundHttpException();
        $data = file_get_contents($file);
        if ($data === false) throw new \RuntimeException('Öffentliche Datei nicht lesbar.');
        return new Response($data, 200, ['Content-Type' => $type]);
    }
}
