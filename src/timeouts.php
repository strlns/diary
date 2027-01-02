<?php

declare(strict_types=1);

// The package build resolves these defaults against the two deployment variables.
return [
    'DIARY_VAULT_IDLE_SECONDS' => 60 * 60,
    'DIARY_LOGIN_MAX_SECONDS' => 7 * 86400,
];
