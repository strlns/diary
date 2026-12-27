#!/bin/sh
set -eu
umask 077

private=diary-app-data
readonly_check=no
initialize=no
for arg in "$@"; do
  case "$arg" in
    --check-only) readonly_check=yes ;;
    --initialize) initialize=yes ;;
    *) echo 'Unbekannter Prüfmodus.' >&2; exit 1 ;;
  esac
done
data=$private/var
marker=.diary-database-initialized

fail() { printf '%s\n' "$*" >&2; exit 1; }
mode_is() { test -n "$(find "$1" -prune -perm "$2" -print)"; }

test -d httpdocs && test -x httpdocs || fail 'httpdocs fehlt oder ist nicht zugänglich. DEPLOYMENT_PATH muss auf den Ordner darüber zeigen.'
if test ! -d "$private"; then
  test -w . || fail 'SSH-Benutzer hat keine Schreibrechte im Domain-Verzeichnis für den privaten App-Ordner.'
fi
legacy_vendor=$private/php-vendor
if test -e "$legacy_vendor" || test -L "$legacy_vendor"; then
  test -d "$legacy_vendor" && test ! -L "$legacy_vendor" && test -f "$legacy_vendor/autoload.php" &&
    test -f "$legacy_vendor/composer/installed.php" ||
    fail 'Altes Composer-Verzeichnis konnte nicht sicher erkannt werden.'
fi
for path in httpdocs httpdocs/diary httpdocs/diary/assets "$private" "$private/src" "$private/templates" \
  "$private/bin" "$private/vendor" "$private/vendor/composer" "$data"; do
  test ! -L "$path" || fail "Symlink abgelehnt: $path"
  if test -e "$path"; then
    test -d "$path" && test -x "$path" && test -w "$path" || fail "Verzeichnis fehlt oder ist nicht beschreibbar: $path"
  fi
done
for path in httpdocs/diary/.htaccess "$private/release.json" "$data/server.sqlite" "$marker"; do
  test ! -L "$path" || fail "Symlink abgelehnt: $path"
done
for path in httpdocs/diary "$private/src" "$private/templates" "$private/bin" "$private/vendor"; do
  if test -d "$path"; then
    link=$(find "$path" -type l -print -quit) || fail "Verzeichnis konnte nicht vollständig geprüft werden: $path"
    test -z "$link" || fail "Symlink im Upload-Ziel abgelehnt: $link"
  fi
done

check_database() {
  test -f "$1" && test -s "$1" && mode_is "$1" 0600 || fail "SQLite-Datei prüfen: $1"
}

if test -e "$data"; then
  test -d "$data" && mode_is "$data" 0700 || fail 'Datenordner benötigt Modus 0700.'
fi
# Refuse to shadow a legacy installation. Moving or removing data is manual.
if test -e httpdocs/diary-app-data || test -L httpdocs/diary-app-data; then
  fail 'Alter App-Ordner im Webroot vorhanden. Vor dem Deployment außerhalb des Webroots sichern und aus dem Webroot entfernen.'
fi
if test "$initialize" = yes; then
  test ! -e "$data/server.sqlite" || fail 'Ersteinrichtung abgelehnt. Zieldatenbank ist bereits vorhanden.'
  test ! -e "$private/config.php" || fail 'Ersteinrichtung abgelehnt. Lokale Datenpfad-Konfiguration vorhanden.'
  if test -d "$data" && test -n "$(find "$data" ! -path "$data" -print -quit)"; then
    fail 'Ersteinrichtung abgelehnt. Datenordner ist nicht leer.'
  fi
  if test "$readonly_check" = no; then
    mkdir -p "$data"
    if test -f "$marker"; then rm -- "$marker"; fi
  fi
  printf '%s\n' 'Ausdrückliche Ersteinrichtung ohne bestehende Zieldatenbank.'
elif test -e "$data/server.sqlite"; then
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
