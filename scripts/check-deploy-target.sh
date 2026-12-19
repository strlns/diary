#!/bin/sh
set -eu
umask 077

private=httpdocs/diary-app-data
data=$private/var
marker=.diary-database-initialized

fail() { printf '%s\n' "$*" >&2; exit 1; }
mode_is() { test -n "$(find "$1" -prune -perm "$2" -print)"; }

test -d httpdocs && test ! -L httpdocs || fail 'Webroot prüfen.'
for path in "$private" "$data" "$data/server.sqlite" "$marker"; do
  test ! -L "$path" || fail "Symlink abgelehnt: $path"
done

check_database() {
  test -f "$1" && test -s "$1" && mode_is "$1" 0600 || fail "SQLite-Datei prüfen: $1"
}

if test -e "$data"; then
  test -d "$data" && mode_is "$data" 0700 || fail 'Datenordner benötigt Modus 0700.'
fi
if test -e "$data/server.sqlite"; then
  check_database "$data/server.sqlite"
  if test ! -f "$marker"; then
    (set -C; : > "$marker")
  fi
  printf '%s\n' 'Bestehende Zieldatenbank bleibt erhalten.'
elif test -e "$marker" || { test -f httpdocs/diary/index.php && test ! -d "$data"; }; then
  fail 'Zieldatenbank fehlt. Datenpfad und Sicherung prüfen.'
else
  mkdir -p "$data"
  printf '%s\n' 'Datenordner für Ersteinrichtung vorbereitet.'
fi
