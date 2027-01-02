# Tresorformat, Größenlimits und kleinere Uploads

**Ausgangspunkt `19d14c3` · Größenlimits und Schreibpfad umgesetzt, Argon2id zurückgestellt**

## Beschlossene Änderungen

- `DIARY001` bleibt lesbar. Alle neuen Verschlüsselungen verwenden `DIARY002`.
- Die SQLite-Datei darf bis zu 32 MiB belegen. Für den verschlüsselten
  Container gilt eine eigene Obergrenze von 33 MiB.
- Die letzte gültige Fassung muss bei Platzmangel erhalten bleiben.
  Die SQL-Optimierung und weitere Sicherheitsmaßnahmen sind getrennte Vorhaben.

## Zwei unabhängige Größenlimits

| Ebene                                      |           Grenze | Bedeutung                                                                    |
| ------------------------------------------ | ---------------: | ---------------------------------------------------------------------------- |
| SQLite-Datei                               | 33.554.432 Bytes | 8.192 Seiten zu 4.096 Bytes einschließlich Schema, Indizes und freier Seiten |
| Größter gültiger `DIARY002`-Tresor         | 33.783.860 Bytes | 52 Byte Header plus 8.192 × 4.124 Byte                                       |
| Container und HTTP-Body für PUT oder PATCH | 34.603.008 Bytes | 33 MiB als äußere Obergrenze                                                 |

Die 33 MiB lassen genügend Platz für Nonces und Tags. Die verbleibende
Reserve erlaubt keine zusätzlichen SQLite-Seiten. Beim Einlesen die Länge,
das Format und die Seitenzahl vor großen Speicherzuweisungen prüfen. Beim
PATCH gelten die Grenzen sowohl für die Anfrage als auch für das Ergebnis.

Im Ausgangsstand begrenzte [database.ts](../frontend/database.ts) SQLite auf 8.191 Seiten.
Für exakt 32 MiB steigt `max_page_count` um eine Seite auf 8.192. Diese
Grenze beim Öffnen, nach dem Export und beim Import durchsetzen. Bisher
wechselte [sync.ts](../frontend/sync.ts) ab 8.137 Seiten zur Ganzdateiverschlüsselung.
Dieser Zweig entfällt. Auch bei voller Datenbank bleibt PATCH möglich.

### Umstellung ohne vorsorgliches Überschreiben

1. **Lesen.** Alte Serverstände, lokale Entwürfe und Backups mit `DIARY001`
   weiterhin authentifizieren, entschlüsseln und als SQLite-Datei prüfen.
   Die bisherige Größenprüfung für Altdateien beibehalten. Das Öffnen allein
   löst keine Konvertierung auf dem Server aus.
2. **Schreiben.** Bei der nächsten regulären Speicherung lokal einen
   `DIARY002`-Stand mit frischen Nonces erstellen. Auch die lokale Prüfung
   beim Passwortwechsel und neue Backups in [sync.ts](../frontend/sync.ts)
   verwenden künftig `sealPages()`. Danach kann der alte Verschlüsseler
   entfallen. Der Leser bleibt erhalten.
3. **Sichern.** Bei Bildern bleibt [DIARY003](../frontend/backup.ts) die äußere
   Backup-Hülle. Darin steckt künftig ein `DIARY002`-Tresor. Das separate
   Bildkontingent bleibt unverändert. Im gesperrten Zustand muss eine
   vorhandene Rettungskopie weiterhin bytegetreu exportierbar sein, auch
   wenn sie noch `DIARY001` enthält. Dabei erfolgt keine Neuverschlüsselung.
4. **Synchronisieren.** Für den ersten Wechsel von `DIARY001` auf
   `DIARY002` ist ein vollständiger PUT mit Revisionsprüfung nötig.
   Danach PATCH gegen den zuletzt bestätigten Stand verwenden, sofern
   kleiner. Erstübertragung und Schlüsselwechsel benötigen ebenfalls PUT.
   PHP darf bestehende Altstände ausliefern und muss neue PUTs mit
   `DIARY001` ablehnen. Alte Tabs müssen ihre Arbeit lokal retten können.
5. **Grenzen abstimmen.** Die Prüfungen in [crypto.ts](../frontend/crypto.ts),
   [pages.ts](../frontend/pages.ts), Backup-Import, [Vault.php](../src/Vault.php)
   und [ApiController.php](../src/Controller/ApiController.php) zusammen anpassen.
   [Apache](../public/.htaccess), vorgeschaltete Proxys und PHP müssen 33 MiB
   durchlassen. Vor Freigabe den kompletten Uploadpfad prüfen und
   Fehlermeldungen, Betriebsanleitung und Tests aktualisieren.

### Wenn der Platz ausgeht

- Ab 90 % belegter SQLite-Seiten dezent warnen. Freie Seiten innerhalb
  der Datei berücksichtigen. Aus der Dateigröße allein lässt sich der
  verbleibende Platz für Text nicht zuverlässig ablesen.
- Bei einer zu großen Änderung den gesamten betroffenen Schreibvorgang
  zurückrollen. Vorherige gültige Änderungen bleiben sicherbar. Die
  abgewiesene Eingabe zum Kopieren erhalten und klar anzeigen, dass sie
  im Rettungsexport fehlt. Keinen fehlerhaften Zwischenstand hochladen.
- Bei HTTP 413 ist der lokale Stand möglicherweise vollständig gültig.
  Ihn verschlüsselt erhalten, Rettungsexport und erneuten Upload anbieten.
  Kein Rückfall auf `DIARY001`. Bei unklarer Antwort oder HTTP 409 nur
  einen bytegleichen Serverstand als Bestätigung akzeptieren. Sperren und
  Logout dürfen ungesicherte Arbeit nicht verwerfen.

## Bewertung der weiteren Vorschläge

| Priorität           | Vorschlag                                                                    | Begründung                                                                                                            |
| ------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Beibehalten         | AES-256-GCM, 4-KiB-Seiten, authentifiziertes Manifest                        | Die Seiten passen zu SQLite und erlauben kleine PATCHes.                                                              |
| Als Nächstes messen | Identische Schreibvorgänge vermeiden, gezielte Updates testen                | Der Vorteil hängt von der Art der Texteingabe ab.                                                                     |
| Vor Freigabe prüfen | Manipulierte Container, Wiederherstellung und Nonce-Verwendung               | Betrifft direkt die Integrität und die Sicherheit der gespeicherten Daten.                                            |
| Separat untersuchen | Argon2id                                                                     | Relevant bei einer kopierten Tresordatei. Aufwand und Speicherbedarf auf Mobilgeräten sind offen.                     |
| Zurückstellen       | Geänderte Uploadzeiten                                                       | Die bestehende Bündelung begrenzt die Zahl der Uploads bereits. Längere Wartezeiten erhöhen den Rückstand zum Server. |
| Verwerfen           | Regelmäßige Volluploads, bloßes HTTP-Padding und Verschlüsselung pro Zeichen | Zu hohe Kosten oder kein wirksamer Schutz der Seitenindizes vor dem Hoster.                                           |

Stufe 2 bleibt die Obergrenze. Schutz gegen einen aktiv manipulierten
Client oder ein unabhängiger geräteübergreifender Rollback-Nachweis
(Stufe 3) sind außerhalb des Vorhabens.

## Inkrementelle Synchronisation beibehalten

`DIARY002` bleibt mit 4-KiB-Seiten und PATCH der reguläre Schreibpfad.
Bei einer geänderten Seite umfasst der PATCH 4.184 Bytes, unabhängig von
der Tresorgröße. Ein vollständiger Upload eines 8-MiB-Tresors alle zehn
Sekunden ergäbe dagegen rund 48 MiB pro Minute. Einen wählbaren Modus
mit fortlaufenden Volluploads schließen wir deshalb aus.

Die lokale Sicherung nach rund 250 ms, die Synchronisation nach zwei Sekunden
Schreibpause und die Frist von zehn Sekunden bei fortlaufender Eingabe bleiben
zunächst erhalten. Zusätzliche Bündelung wäre nur sinnvoll, wenn sie messbar
weniger Zwischenstände offenlegt und die lokale Wiederherstellung intakt bleibt.

Der Hoster sieht weiterhin Seitenindizes, Zeitpunkte, Revisionen, Größe,
Wachstum und separate Bildzugriffe. Füllbytes am Ende eines PATCH würden
die Indizes für PHP sichtbar lassen. Auch bei einem vollständigen PUT
mit wiederverwendeten Seiten kann der Hoster identische Seiten erkennen.

## Ausgangsstand vor der Umstellung

- [crypto.ts](../frontend/crypto.ts) leitet lokal mit PBKDF2-SHA-256 und 600.000
  Iterationen einen AES-256-GCM-Schlüssel ab. `seal()` authentifiziert bei
  `DIARY001` die ersten 36 Headerbytes als Zusatzdaten und verschlüsselt die
  gesamte Datenbank mit einer frischen zufälligen 96-Bit-Nonce und 128-Bit-Tag.
- [pages.ts](../frontend/pages.ts) bindet bei `DIARY002` Format, Salt und Index
  an jede Seite. Das Manifest authentifiziert den Headerpräfix und die
  geordnete Folge aus Nonces und Tags. Identische Seiten am selben Index
  können unter demselben Schlüssel unverändert übernommen werden.
- [sync.ts](../frontend/sync.ts) nutzt oberhalb von 8.136 Seiten bereits
  `seal()`, damit große Bestandsdateien in die 32-MiB-Grenze passen.
  [api.ts](../frontend/api.ts) und [Vault.php](../src/Vault.php) unterstützen
  beide Formate. Ein PATCH setzt zwei kompatible Seitencontainer voraus.

Die Verschlüsselung bleibt vollständig im Browser. Login und Tresor bleiben
getrennt. Nur verschlüsselte Fassungen und die für die Synchronisation
benötigten Metadaten dürfen den Browser verlassen oder dauerhaft gespeichert werden.

## Messung am Schreibpfad für Tagestexte

Der mitgelieferte Versuch nennt beim Ersetzen eines Zeichens in 50.000
Zeichen 4.184 Bytes für die Notiz und 103.256 Bytes für den Tag. Nach
`56 + 4.128 × n` entspricht das einer gegenüber 25 übertragenen Seiten.
Im eigenen Versuch ließ sich der Unterschied qualitativ bestätigen. Die
103.256 Bytes traten dabei nicht exakt auf.

Verglichen wurden [setEntry()](../frontend/database.ts) mit dem bisherigen
`INSERT OR REPLACE`, ein direktes `UPDATE` und folgendes
[SQLite-UPSERT](https://www.sqlite.org/lang_upsert.html) auf identischen
Kopien derselben Ausgangsdatenbank.

```sql
INSERT INTO entries(day, body) VALUES (?, ?)
ON CONFLICT(day) DO UPDATE SET body = excluded.body;
```

### Einzelne Änderungen

PATCH-Body in Bytes, jeweils ausgehend von der ursprünglichen Datei.
Die Notiz dient als Referenz. Die letzten drei Spalten betreffen denselben Tag.

| ASCII-Zeichen | Änderung            |   Notiz | Tag bisher | Tag UPSERT | Tag UPDATE |
| ------------: | ------------------- | ------: | ---------: | ---------: | ---------: |
|           100 | Mitte ersetzen      |   4.184 |      8.312 |      4.184 |      4.184 |
|           100 | Anhängen            |   4.184 |      8.312 |      4.184 |      4.184 |
|         5.000 | Mitte ersetzen      |   4.184 |     12.440 |      4.184 |      4.184 |
|         5.000 | Anhängen            |  16.568 |     12.440 |     16.568 |     16.568 |
|        50.000 | Mitte ersetzen      |   4.184 |     57.848 |      4.184 |      4.184 |
|        50.000 | Anhängen            | 107.384 |     57.848 |    107.384 |    107.384 |
|        50.000 | Vorne einfügen      | 107.384 |     57.848 |    107.384 |    107.384 |
|        50.000 | Identisch schreiben |      56 |     57.848 |         56 |         56 |

Beim Anhängen an 50.000 Zeichen wuchs die Datei mit UPSERT um zwölf
Seiten. SQLite meldete anschließend zwölf freie Seiten. Beim bisherigen
Schreibweg blieb die Dateigröße gleich. Das spricht für eine andere
Seitenbelegung beim Umschreiben des Texts. Der Test misst die Folgen,
ohne die interne Abfolge der SQLite-Operationen nachzuweisen.

### Fortlaufende Bearbeitung

Bei 50.000 Zeichen wurden nacheinander ein Zeichen in der Mitte ersetzt,
drei Zeichen einzeln angehängt und zweimal ein Zeichen in der Mitte ersetzt.
Jeder Export galt für den nächsten Schritt als bestätigt.

| Schreibweise                  | Ersetzen | Anhängen 1 | Anhängen 2 | Anhängen 3 | Ersetzen 2 | Ersetzen 3 |
| ----------------------------- | -------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| Bisher                        |   57.848 |     57.848 |     57.848 |     57.848 |     49.592 |     45.464 |
| Immer UPSERT                  |    4.184 |    107.384 |    107.384 |    107.384 |      4.184 |      4.184 |
| UPSERT nur bei gleicher Länge |    4.184 |     57.848 |     57.848 |     57.848 |      4.184 |      4.184 |

**Versuchsaufbau.** Isoliert im Arbeitsspeicher unter Node 24 mit sql.js
1.17.0 (Node-WASM), den Projektmodulen für Datenbank und Verschlüsselung
und dem echten `patch()`. Pro Größe eine neue Datenbank, zuerst eine Notiz
mit `saveNote()`, dann ein Tageswert für den 28.12.2026 mit `setEntry()`.
Beide Texte bestanden aus ASCII-Zeichen mit Code
`32 + (31*i + i*i) % 95` ab Position null. Die Notiz war bereits als
zuletzt bearbeitet vermerkt. Nach jeder Änderung wurde der vollständige
Container entschlüsselt, erneut geöffnet und der Zieltext verglichen.
Kein HTTP-Versand, keine Browser- oder Zeitmessung. In einer zweiten
Konstellation mit wiederholtem „a“ und umgekehrter Anlagereihenfolge lag
der bisherige PATCH beim Ersetzen bei 20.696 Bytes. Der absolute Wert ist
also kein allgemeines Versprechen.

### Umsetzung und weitere Messungen

[writeEntry()](../frontend/entry.ts) vergleicht die Bytelängen mit SQLite
`octet_length()`. Identische Tageswerte lösen keine Änderung aus. Bei
gleicher Bytelänge aktualisiert ein UPDATE die vorhandene Zeile, sonst bleibt
INSERT OR REPLACE erhalten. Die nachfolgenden Kriterien gelten auch für
weitere Optimierungen.

1. Identische Eingaben möglichst vor dem Schreiben erkennen. Selbst der
   56-Byte-PATCH enthält noch einen neuen Header. Nur ein tatsächlich
   übersprungener Änderungsaufruf vermeidet auch diese Synchronisation.
2. Bestehende Tageswerte bei gleicher UTF-8-Bytelänge gezielt aktualisieren.
   JavaScript `string.length` reicht dafür bei Umlauten und Emoji nicht.
   Den Aufwand für den Vergleich gegen die eingesparten Bytes messen.
3. Für längere Texte mit Größenänderung vorerst den bisherigen Pfad behalten.
   Bei kurzen Texten auch UPSERT für Längenänderungen prüfen. Die wenigen
   Messpunkte begründen noch keinen festen Schwellenwert.
4. Vor einer Entscheidung mehrere gefüllte Datenbanken und realistische
   Tippfolgen mit mehreren Änderungen zwischen zwei Uploads vergleichen.
   Die Summe aller übertragenen Bytes pro Schreibsitzung ist entscheidend.

Ein neuer Tag muss weiterhin eingefügt werden.
Auch ein leerer Text muss das bisherige Verhalten bewahren. Bei wachsendem
Text kann SQLite weiterhin viele Seiten umorganisieren. Weniger geänderte
Seiten sparen Bandbreite, können aber wiederkehrende Schreiborte deutlicher
hervorheben. Daraus folgt kein zusätzlicher Vertraulichkeitsschutz.

## Abnahme vor Freigabe

Nur synthetische Daten und isolierte Konten gemäß [VALIDATION.md](../VALIDATION.md)
verwenden. Keine echten Tagebuchinhalte, Passwörter oder Schlüssel protokollieren.

- **SQL-Vergleich.** Kurze und lange Texte, UTF-8, Ersetzen bei gleicher
  Bytelänge, Anhängen, Einfügen am Anfang, Leeren und Neuanlage prüfen.
  Geänderte Klartextseiten gegenüber dem letzten lokalen Stand und gesendete
  Records gegenüber dem bestätigten Serverstand getrennt zählen. UPSERT nur
  übernehmen, wenn identische Inhalte nach Reload und reproduzierbar kleinere
  Übertragungen ohne wesentliche Regression bei den übrigen Fällen vorliegen.
- **Synchronisation.** PATCH gegen die zuletzt bestätigte Fassung bilden,
  serverseitig anwenden und das Ergebnis bytegenau mit dem lokalen Container
  vergleichen. Nur die bestätigte Generation als synchronisiert markieren.
  Bei unklarem Upload oder ungelöstem HTTP 409 die lokale Fassung erhalten.
- **Kosten.** Auf Desktop und Mobilgerät je 1, 8 und knapp 32 MiB testen.
  Zeit bis zur lokalen Sicherung, Eingabeverzögerung, Spitzenspeicher,
  Uploadvolumen und Rückstand bei langsamem Netz messen.
- **Grenzwerte.** Bei 8.136, 8.137, 8.191 und 8.192 Seiten eine einzelne
  bestehende Seite ändern und PATCH nachweisen. 8.193 Seiten auch unterhalb
  von 33 MiB ablehnen. Anfragen über 33 MiB abweisen. Nach abgelehntem
  Wachstum die letzte gültige Fassung exportieren, öffnen und vergleichen.
- **Formatwechsel.** Altdatei mit 8.191 Seiten öffnen, einmal per PUT
  umstellen und die nächste kleine Änderung als PATCH senden. Neue Backups
  mit und ohne Bilder prüfen. Beschädigte Header, vertauschte, ersetzte
  oder abgeschnittene Seiten müssen beim Öffnen scheitern.
- **Wiederherstellung.** Beide Formate, 8.136 und 8.137 Seiten, Passwortwechsel,
  Bilder, langsamen Upload mit weiterer Eingabe, verlorene Antwort, echten
  Konflikt, HTTP 413 und erschöpften Browserspeicher prüfen. Restore erst
  nach erfolgreicher Prüfung und Bestätigung. Login, CSRF, Nutzertrennung
  und CSP/WASM in die Regressionstests aufnehmen.

## Passwortableitung bleibt bei PBKDF2

Für das Tresorpasswort bleibt es bei PBKDF2-HMAC-SHA-256 mit 600.000
Iterationen über Web Crypto. Das Login ist davon unabhängig.
[Argon2id](https://www.rfc-editor.org/rfc/rfc9106.html#section-4) könnte
durch zusätzlichen Speicherbedarf das Ausprobieren von Passwörtern an einer
kopierten Tresordatei verteuern. Die [Web Cryptography API Level 2](https://www.w3.org/TR/webcrypto/)
spezifiziert dafür bislang keine native Ableitung. Eine Browserbibliothek
würde Teil des Codes, der das Tresorpasswort verarbeitet.

### Prüfung der Browserbibliotheken

- **libsodium-wrappers-sumo** bleibt der erste Kandidat für eine spätere
  Prüfung. Laut [libsodium.js](https://github.com/jedisct1/libsodium.js)
  enthält die Sumo-Variante die benötigte Passwortableitung. Der
  [Auditbericht von 2017, Abschnitt 3.5.8](https://www.privateinternetaccess.com/blog/wp-content/uploads/2017/08/libsodium.pdf#page=16)
  behandelt die Kernbibliothek 1.0.12 und die Änderungen zu 1.0.13
  einschließlich Argon2id. Er belegt keine Prüfung der heutigen
  JavaScript-Anbindung und des ausgelieferten WASM-Moduls.
- **@noble/hashes** verweist auf ein [Cure53-Audit der Version 1.0.0](https://github.com/paulmillr/noble-hashes#security).
  Laut [Änderungshistorie](https://github.com/paulmillr/noble-hashes/blob/main/CHANGELOG.md#120-2023-02-02)
  kam Argon2 erst mit Version 1.2.0 hinzu. Das genannte Audit deckt
  diesen Code daher nicht ab.
- Für [hash-wasm](https://github.com/Daninet/hash-wasm) und
  [@openpgp/argon2id](https://github.com/openpgpjs/argon2id) ließ sich
  kein öffentlicher unabhängiger Prüfbericht finden, der die konkrete
  Argon2id-Implementierung samt Browseranbindung abdeckt.

Die fehlenden Nachweise lassen die Prüffrage offen. Ein Sicherheitsmangel
der Bibliotheken ist damit nicht belegt.

### Voraussetzungen für eine Neubewertung

Den Auditumfang mit der tatsächlich einzubindenden Version einschließlich
Browseranbindung abgleichen. Die lokal ausgelieferte Bibliothek mit
[RFC-Testvektoren](https://www.rfc-editor.org/rfc/rfc9106.html#section-5.3)
und der vorhandenen CSP prüfen. Für den Energiebedarf liegen keine eigenen
Messungen vor. Auf echten Mobilgeräten Laufzeit, Spitzenspeicher und
Energie pro Entsperrung sowie bei wiederholtem Sperren und Entsperren mit
PBKDF2 vergleichen. Die Ableitung gehört weiterhin nur in die
Schlüsselverwaltung und darf beim Autosave nicht erneut laufen.

Ein Wechsel erfordert eine neue Formatversion mit authentifiziertem,
vor der Ableitung strikt begrenztem Parameterprofil, frischem Salt und
vollständiger Neuverschlüsselung. Alte Formate lesbar halten, alte Migrationen
unverändert lassen und erst nach geprüftem Backup, ausdrücklicher Zustimmung
und erfolgreichem Wiederöffnen umstellen. Alte Kopien behalten ihren bisherigen
Passwortschutz. Die SQL-Optimierung benötigt keine neue Formatversion.

Weiterhin gelten die Vorgaben zu Nonces und Schlüsselverwendung aus
[NIST SP 800-38D, Abschnitt 8](https://doi.org/10.6028/NIST.SP.800-38D).
Vor Freigabe die Anzahl der Verschlüsselungen je Schlüssel über lokale
Sicherungen, Seiten, Manifeste und Geräte hinweg berücksichtigen und das
Verfahren unabhängig prüfen lassen.
