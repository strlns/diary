---
name: diary-release
description: Erstellt im diary-Repository einen Commit mit deutscher Nachricht aus dem Diff und übernimmt auf Auftrag Push und Deployment oder einzelne dieser Schritte.
---

# diary veröffentlichen

Führe nur die beauftragten Schritte aus. Die automatische Auswahl des Skills erteilt keine Freigabe. Beachte AGENTS.md, README.md, VALIDATION.md und DEPLOYMENT.md im Projektstamm.

1. Prüfe Branch, Upstream, ausstehende Commits, Index und Arbeitsbaum. Trenne fremde Änderungen vom Auftrag. Erhalte lokale Arbeit und lass Daten, Zugangsdaten, Sitzungen und lokale Konfiguration außen vor.
2. Baue bei Frontend-Änderungen die Assets vor dem Commit mit `COMPOSER_DISABLE_NETWORK=1 composer build`. Prüfe betroffene Abläufe mit isolierten Daten. Berücksichtige bereits bestandene Tests desselben Stands.
3. Gruppiere unabhängige Änderungen nach Thema in getrennten Commits, soweit jeder Stand für sich funktioniert. Bei ausdrücklich gewünschtem Sammelcommit beschreibe die Themen einzeln im Nachrichtentext. Nimm gezielt die zugehörigen Quellen, Tests, Dokumentation und erzeugten Dateien unter `public/assets/` auf. Lies je Commit `git diff --cached` und formuliere daraus eine kurze deutsche Commit-Nachricht im Stil von `git log -5 --oneline`. Führe vor jedem Commit den Datenschutzcheck unten aus. Lass den Pre-Commit-Hook laufen und prüfe das Ergebnis.
4. Prüfe vor dem Push Ziel, Umfang und alle ausgehenden Commits mit dem Datenschutzcheck. Pushe regulär zum vereinbarten Upstream und vergleiche dessen Commit mit dem lokalen Stand. Bei abgelehntem Push anhalten.
5. Prüfe den Third-Party-Lizenzen-Link in `frontend/common.tsx`. `composer deploy` baut aus dem Arbeitsbaum einschließlich uncommittierter Änderungen. Stelle sicher, dass der ausgelieferte Quellstand zum veröffentlichten Commit passt. Nutze für Updates das konfigurierte Ziel und den normalen Update-Befehl ohne `--initialize`. Die Zielprüfung ist darin enthalten.
6. Prüfe die Abschlussmeldung und den Arbeitsbaum. Vergleiche bei zugänglicher App den Header `X-Diary-Release` per HTTPS-HEAD auf `/diary/` mit `release` aus `dist/apache/diary-app-data/release.json`. Gib keine Cookies aus. Berichte Commit-ID, Push, Deployment und Testgrenzen getrennt. Bei fehlenden Credentials oder unerwarteten Fehlern anhalten. Einen unklaren Upload nicht blind wiederholen.

## Datenschutzcheck

Im Projektstamm ausführen. Ohne Argument prüft das Skript den Index. Mit Basisrevision prüft es jeden ausgehenden Commit samt Nachricht, auch zwischenzeitlich entfernte Inhalte. Bei einem anderen Push-Ziel die passende Basis einsetzen.

```sh
node .agents/skills/diary-release/scripts/privacy.mjs
node .agents/skills/diary-release/scripts/privacy.mjs '@{upstream}'
```

Der Check liest den Hostnamen von DEPLOYMENT_URL aus der lokalen .env. Er sucht nach der Domain, der eigenen Git-E-Mail außerhalb der Autorenmetadaten, lokalen Benutzerpfaden, privaten Schlüsseln und verdächtigen Dateinamen. Prüfe zusätzlich Nachrichtenentwurf, persönliche Angaben, echte Notizinhalte, Zugangsdaten, Bilder und Archive manuell. Der Textfilter erkennt diese nur teilweise.

Bei Treffern vor der Veröffentlichung anhalten. Prüfe die gemeldete Stelle lokal, ohne private Werte in Chat, Commit oder Testdaten zu kopieren. Verwende relative Pfade und Beispieldomains. Dokumentiere begründete Fehlalarme. Bei fehlender .env oder unvollständiger Prüfung die Lücke benennen. Eine Umschreibung veröffentlichter Historie erfordert einen eigenen Auftrag.
