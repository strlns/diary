#!/bin/sh
set -eu

if ! test -f vendor/bin/php-cs-fixer; then
  echo 'PHP-CS-Fixer fehlt. Bitte composer install mit Entwicklungsabhängigkeiten ausführen.' >&2
  exit 1
fi

# Prefer a supported CLI when the system PHP has already moved on to 8.6.
php_cli=php
for candidate in php8.5 /opt/homebrew/opt/php@8.5/bin/php /usr/local/opt/php@8.5/bin/php; do
  if command -v "$candidate" >/dev/null 2>&1; then
    php_cli=$candidate
    break
  fi
done

action=$1
shift
exec "$php_cli" vendor/bin/php-cs-fixer "$action" --config=.php-cs-fixer.dist.php --sequential "$@"
