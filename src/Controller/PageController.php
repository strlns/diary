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

    public function __construct(private string $root, private string $nonce)
    {
    }

    public function app(Request $request): Response
    {
        $metadata = $this->metadata();
        $release = $metadata['release'];
        $template = $request->isMethod('HEAD') ? '' : strtr(
            (string) file_get_contents($this->root . '/templates/app.html'),
            [
                '{{styleNonce}}' => $this->nonce,
                '{{vaultIdle}}' => (string) \diary_timeout('DIARY_VAULT_IDLE_SECONDS', 600),
                '{{release}}' => $release,
                '{{boot}}' => $metadata['boot'],
                '{{css}}' => $metadata['css'],
                '{{app}}' => $metadata['app'],
            ],
        );
        return new Response($template, 200, ['Content-Type' => 'text/html; charset=utf-8', 'X-Diary-Release' => $release]);
    }

    /** @return array{release:string,boot:string,css:string,app:string} */
    private function metadata(): array
    {
        if (is_dir($this->root . '/public')) {
            return Release::metadata();
        }
        $raw = file_get_contents($this->root . '/release.json', false, null, 0, 1024);
        if ($raw === false) {
            throw new \RuntimeException('Release-Datei fehlt.');
        }
        $data = json_decode($raw, true, 3, JSON_THROW_ON_ERROR);
        $release = $data['release'] ?? null;
        $boot = $data['boot'] ?? null;
        $css = $data['css'] ?? null;
        $app = $data['app'] ?? null;
        if (!is_string($release) || !preg_match('/^[a-f0-9]{64}$/D', $release) ||
            !is_string($boot) || !preg_match('~^sha384-[a-zA-Z0-9+/]{64}$~D', $boot) ||
            !is_string($css) || !preg_match('~^sha384-[a-zA-Z0-9+/]{64}$~D', $css) ||
            !is_string($app) || !preg_match('~^sha384-[a-zA-Z0-9+/]{64}$~D', $app)) {
            throw new \RuntimeException('Release-Datei ungültig.');
        }
        return ['release' => $release, 'boot' => $boot, 'css' => $css, 'app' => $app];
    }

    public function file(string $name): Response
    {
        [$relative, $type] = self::PUBLIC_FILES[$name];
        $file = $this->root . '/' . $relative;
        if (!is_file($file) || realpath($file) !== $file) {
            throw new NotFoundHttpException();
        }
        $data = file_get_contents($file);
        if ($data === false) {
            throw new \RuntimeException('Öffentliche Datei nicht lesbar.');
        }
        return new Response($data, 200, ['Content-Type' => $type]);
    }
}
