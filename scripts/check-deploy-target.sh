#!/bin/sh
set -eu
umask 077

case "${1-}" in
  outside) private=diary-app-data; other=httpdocs/diary-app-data ;;
  protected) private=httpdocs/diary-app-data; other=diary-app-data ;;
  *) echo 'Unbekanntes Layout.' >&2; exit 1 ;;
esac
case "${2-}" in
  --check-only) readonly_check=yes ;;
  '') readonly_check=no ;;
  *) echo 'Unbekannter Prüfmodus.' >&2; exit 1 ;;
esac
data=$private/var
marker=.diary-database-initialized

fail() { printf '%s\n' "$*" >&2; exit 1; }
mode_is() { test -n "$(find "$1" -prune -perm "$2" -print)"; }

test -d httpdocs && test -x httpdocs || fail 'httpdocs fehlt oder ist nicht zugänglich. DEPLOYMENT_PATH muss auf den Ordner darüber zeigen.'
for path in httpdocs httpdocs/diary httpdocs/diary/assets "$private" "$private/src" "$private/templates" \
  "$private/bin" "$private/php-vendor" "$private/php-vendor/composer" "$data"; do
  test ! -L "$path" || fail "Symlink abgelehnt: $path"
  if test -e "$path"; then
    test -d "$path" && test -x "$path" && test -w "$path" || fail "Verzeichnis fehlt oder ist nicht beschreibbar: $path"
  fi
done
for path in httpdocs/.htaccess httpdocs/diary/.htaccess "$private/.htaccess" "$data/server.sqlite" "$marker"; do
  test ! -L "$path" || fail "Symlink abgelehnt: $path"
done

check_database() {
  test -f "$1" && test -s "$1" && mode_is "$1" 0600 || fail "SQLite-Datei prüfen: $1"
}

if test -e "$data"; then
  test -d "$data" && mode_is "$data" 0700 || fail 'Datenordner benötigt Modus 0700.'
fi
# A leftover directory alone is not a second installation. Only allow this
# exception on updates to an existing database, never to bootstrap a new one.
if test -e "$other" || test -L "$other"; then
  test -f "$data/server.sqlite" || fail "Anderes Layout vorhanden ($other), Zieldatenbank fehlt. DEPLOYMENT_LAYOUT prüfen."
  for dir in "$other" "$other/var"; do
    test ! -L "$dir" || fail "Symlink abgelehnt: $dir"
    if test -e "$dir"; then
      test -d "$dir" && test -x "$dir" || fail "Anderes Layout nicht prüfbar: $dir"
    fi
  done
  for candidate in "$other/config.php" "$other/server.sqlite" "$other/var/server.sqlite"; do
    test ! -e "$candidate" && test ! -L "$candidate" || fail "Zweite Datenbank oder Konfiguration gefunden: $candidate. DEPLOYMENT_LAYOUT prüfen."
  done
  printf 'Zusätzlicher Ordner %s bleibt unverändert.\n' "$other"
fi
if test -e "$data/server.sqlite"; then
  check_database "$data/server.sqlite"
  if test "$readonly_check" = no && test ! -f "$marker"; then
    (set -C; : > "$marker")
  fi
  printf '%s\n' 'Bestehende Zieldatenbank bleibt erhalten.'
elif test -e "$marker" || { test -f httpdocs/diary/index.php && test ! -d "$data"; }; then
  fail 'Zieldatenbank fehlt. Datenpfad und Sicherung prüfen.'
elif test "$readonly_check" = yes; then
  printf '%s\n' 'Ersteinrichtung möglich. Noch keine Zieldatenbank vorhanden.'
else
  mkdir -p "$data"
  printf '%s\n' 'Datenordner für Ersteinrichtung vorbereitet.'
fi
