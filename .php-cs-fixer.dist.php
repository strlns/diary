<?php

declare(strict_types=1);

use PhpCsFixer\Config;
use PhpCsFixer\Finder;

$files = Finder::create()
    ->in([__DIR__ . '/bin', __DIR__ . '/examples', __DIR__ . '/public', __DIR__ . '/src', __DIR__ . '/tests'])
    ->exclude(['assets', 'evidence'])
    ->append([__FILE__, __DIR__ . '/bin/console']);

return (new Config())
    ->setRules(['@PSR12' => true])
    // The local PHP 8.6 CLI runs the same PSR-12 rules on our PHP 8.2 code.
    ->setUnsupportedPhpVersionAllowed(PHP_VERSION_ID >= 80600 && PHP_VERSION_ID < 80700)
    ->setUsingCache(false)
    ->setFinder($files);
