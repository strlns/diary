#!/bin/sh
set -eu

# The private tree is overlaid on upgrades. Retire the same files there
# as in the temporary production install so the release digest still matches.
case "$1" in
  --build) vendor=vendor ;;
  --upgrade)
    test ! -L diary-app-data
    vendor=diary-app-data/vendor ;;
  *) exit 1 ;;
esac
test -d "$vendor" && test ! -L "$vendor" && test -f "$vendor/autoload.php" &&
  test -f "$vendor/composer/installed.php" || exit 1
link=$(find "$vendor" -type l -print -quit)
test -z "$link" || { echo "Symlink im Composer-Verzeichnis: $link" >&2; exit 1; }

# Unix Apache uses neither Windows console input nor Symfony's development tools.
for file in \
  bin/patch-type-declarations \
  bin/var-dump-server \
  symfony/error-handler/Resources/bin/patch-type-declarations \
  symfony/error-handler/Resources/bin/extract-tentative-return-types.php \
  symfony/var-dumper/Resources/bin/var-dump-server \
  symfony/console/Resources/bin/hiddeninput.exe \
  psr/container/.gitignore \
  psr/event-dispatcher/.gitignore \
  psr/event-dispatcher/.editorconfig
do
  if test -f "$vendor/$file"; then
    rm -- "$vendor/$file"
  fi
done
