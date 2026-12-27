<?php

declare(strict_types=1);

namespace Diary;

use Diary\Controller\ApiController;
use Diary\Controller\PageController;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Controller\ArgumentResolver;
use Symfony\Component\HttpKernel\Controller\ControllerResolver;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\EventListener\RouterListener;
use Symfony\Component\HttpKernel\HttpKernel;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\Routing\Matcher\UrlMatcher;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;

final class Kernel
{
    public function __construct(private string $root, private string $prefix)
    {
    }

    public function handle(Request $request): Response
    {
        $request->headers->remove('X-HTTP-Method-Override');
        $routes = new RouteCollection();
        $api = function (Request $request, string $action, string $id = ''): Response {
            $controller = new ApiController(\diary_timeout('DIARY_LOGIN_IDLE_SECONDS', 7200), $this->prefix . '/');
            return $controller($request, $action, $id);
        };
        foreach ([
            'session' => ['GET'], 'login' => ['POST'], 'logout' => ['POST'], 'password' => ['POST'],
            'image-changes' => ['POST'], 'upload-limit' => ['POST'], 'profile' => ['GET', 'PUT'],
            'vault' => ['HEAD', 'GET', 'PUT', 'PATCH'],
        ] as $action => $methods) {
            $routes->add($action, new Route('/api/' . $action, ['_controller' => $api, 'action' => $action], methods: $methods));
        }
        $routes->add('attachment', new Route(
            '/api/attachments/{id}',
            ['_controller' => $api, 'action' => 'attachment'],
            ['id' => Attachments::ID],
            methods: ['GET', 'PUT']
        ));

        $nonce = base64_encode(random_bytes(18));
        $page = new PageController($this->root, $nonce);
        $routes->add('app', new Route('/', ['_controller' => $page->app(...)], methods: ['GET', 'HEAD']));
        $routes->add('index', new Route('/index.php', ['_controller' => $page->app(...)], methods: ['GET', 'HEAD']));
        foreach (PageController::PUBLIC_FILES as $path => $file) {
            $routes->add($path, new Route(
                '/' . $path,
                ['_controller' => $page->file(...), 'name' => $path],
                methods: ['GET', 'HEAD']
            ));
        }

        $stack = new RequestStack();
        $events = new EventDispatcher();
        $events->addSubscriber(new RouterListener(new UrlMatcher($routes, new RequestContext()), $stack));
        $events->addListener(KernelEvents::EXCEPTION, static function (ExceptionEvent $event): void {
            $error = $event->getThrowable();
            $status = $error instanceof HttpExceptionInterface ? $error->getStatusCode() : 500;
            if ($status >= 500) {
                \diary_log('[diary] ' . $error::class . ' in ' . basename($error->getFile()) . ' line ' . $error->getLine());
            }
            $event->setResponse(new JsonResponse([
                'error' => $status >= 500 ? 'Serverfehler. PHP-Log und Schreibrechte des Datenverzeichnisses prüfen.' : 'Endpunkt nicht gefunden.',
            ], $status, $error instanceof HttpExceptionInterface ? $error->getHeaders() : []));
        });
        $kernel = new HttpKernel($events, new ControllerResolver(), $stack, new ArgumentResolver(), true);
        $secureTransport = $request->isSecure() || getenv('DIARY_SECURE_COOKIE') === '1';
        $response = $this->prefix !== '' && !$secureTransport
            ? new Response('HTTPS erforderlich.', 403, ['Content-Type' => 'text/plain; charset=utf-8'])
            : $kernel->handle($request);
        $response->headers->add([
            'Content-Security-Policy' => "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'nonce-$nonce'; img-src 'self' blob:; connect-src 'self'; font-src 'self'; manifest-src 'self'; worker-src 'self'; frame-src 'none'; media-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'no-referrer',
            'Cross-Origin-Resource-Policy' => 'same-origin',
            'Permissions-Policy' => 'camera=(), microphone=(), geolocation=()',
            'Cache-Control' => 'no-store',
            'X-Frame-Options' => 'DENY',
        ]);
        return $response->prepare($request);
    }
}
