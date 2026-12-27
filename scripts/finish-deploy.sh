#!/bin/sh
set -eu
web=httpdocs/diary
test -d httpdocs && test ! -L httpdocs && test -d "$web" && test ! -L "$web"
newline='
'
keep=$newline
for name do
  case "$name" in
    ''|*[!a-zA-Z0-9._/-]*|/*|*/|*//*)
      echo 'Ungültiger Pfad in der Dateiliste.' >&2; exit 1 ;;
  esac
  path=$web/$name
  test -f "$path" || { echo "Datei fehlt nach Upload: $path" >&2; exit 1; }
  while test "$path" != "$web"; do
    case "${path##*/}" in
      .|..) echo 'Ungültiger Pfad in der Dateiliste.' >&2; exit 1 ;;
    esac
    test ! -L "$path" || { echo "Unerwarteter Symlink: $path" >&2; exit 1; }
    keep=$keep$path$newline
    path=${path%/*}
  done
done
case "$keep" in *"$newline$web/index.php$newline"*) ;; *) exit 1 ;; esac
case "$keep" in *"$newline$web/.htaccess$newline"*) ;; *) exit 1 ;; esac

find "$web" -depth ! -path "$web" -exec sh -c '
  set -eu
  keep=$1
  shift
  newline="
"
  for path do
    case "$keep" in *"$newline$path$newline"*) continue ;; esac
    if test -d "$path" && test ! -L "$path"; then
      rmdir "$path"
    else
      rm -- "$path"
    fi
    printf "Aus dem Webroot entfernt: %s\n" "$path"
  done
' sh "$keep" {} +

# A release can be upgrading from the former Composer directory name.
legacy=diary-app-data/php-vendor
if test -e "$legacy" || test -L "$legacy"; then
  test ! -L diary-app-data && test -d "$legacy" && test ! -L "$legacy" &&
    test -f "$legacy/autoload.php" && test -f "$legacy/composer/installed.php" &&
    test -f diary-app-data/vendor/autoload.php ||
    { echo 'Altes Composer-Verzeichnis konnte nicht sicher erkannt werden.' >&2; exit 1; }
  rm -rf -- "$legacy"
  printf '%s\n' 'Altes Composer-Verzeichnis entfernt.'
fi
