# Sicherheitsprüfung für öffentlichen Betrieb

Die Nachprüfung vom 27.12.2026 umfasst `9f99b18` mit der anschließenden
Umstellung des Sitzungscookies und ergänzten Tests. Lokaler Release-Wert
`09ea13262cb6b2a9f9853edd5d658821981c385cbba17db0b01a3114bf5a6605`.
Die Erstprüfung begann bei `c4718e8`. Geprüft wurde die Apache-Installation unter
`/diary/` mit PHP-FPM und einem privaten App- und Datenordner außerhalb des
Document Root. Der Schwerpunkt liegt auf Anfragen unbekannter Nutzer und
Bots ohne gültige Zugangsdaten. Die Prüfung umfasst Quellcode, lokale Paket- und Browsertests
sowie die fixierten npm- und Composer-Abhängigkeiten. Die Abnahme am
tatsächlichen Hostingziel ist ein eigener Schritt.
Die Zuordnung unten umfasst ausgewählte ASVS-Anforderungen. Eine vollständige
ASVS-Prüfung oder Einstufung in ein Sicherheitslevel steht aus.

## Befunde und Maßnahmen

| Priorität                | Befund                                                                                                                                                                                      | Status                                                                                                                                                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hoch                     | Das Produktionspaket konnte bei fehlender HTTPS-Umleitung eine Sitzung über HTTP öffnen.                                                                                                    | Das Paket verlangt HTTPS vor dem Sitzungsstart. Bei TLS-Terminierung vor PHP ist `DIARY_SECURE_COOKIE=1` für einen vertrauenswürdigen Proxy vorgesehen. HTTP-Umleitung und HSTS bleiben Aufgaben des öffentlichen Endpunkts.                                                                              |
| Mittel                   | Dem Sitzungscookie fehlte das Sicherheitspräfix.                                                                                                                                            | Behoben. Über HTTPS und bei `DIARY_SECURE_COOKIE=1` verwendet die App `__Host-` mit `Path=/`, Secure und ohne Domain. Der lokale HTTP-Entwicklungsserver verwendet weiterhin `diary_session`.                                                                                                             |
| Mittel                   | Beim Login-Passwortwechsel blieb die aktuelle Sitzungs-ID erhalten. PHP-FPM kann zudem Cookie- und Sitzungsoptionen administrativ festschreiben.                                            | Der Passwortwechsel erneuert die ID und behält die aktuelle CSRF-Bindung. Andere Sitzungen verlieren beim nächsten API-Aufruf mit dem alten Passwort-Hash ihre Berechtigung. Der Controller prüft die wirksamen Optionen vor dem Sitzungsstart und lehnt unsichere Vorgaben ab.                           |
| Mittel                   | Die SSH-Vorabprüfung deckte die obersten Zielverzeichnisse ab. Vorhandene Symlinks tiefer im Upload-Ziel wurden erst nach dem Kopieren geprüft.                                             | Der Vorabcheck lehnt Symlinks im ausgelieferten Webroot sowie in den verwalteten privaten Code- und Paketverzeichnissen vor dem Upload ab.                                                                                                                                                                |
| Hoch für Verfügbarkeit   | Der öffentliche Sitzungseinstieg und weitere API-Routen legten vor erfolgreicher Authentifizierung PHP-Sitzungsdateien an.                                                                  | Ohne bestehende Sitzungsdatei liefert der anonyme Einstieg ein Browser-Sitzungscookie zur CSRF-Bindung ohne serverseitigen Sitzungszustand. In diesem Pfad startet PHP die Sitzung erst nach erfolgreicher Passwortprüfung. Abgelaufene bestehende Sitzungen durchlaufen die serverseitige Invalidierung. |
| Mittel für Verfügbarkeit | Öffentliche GET- und HEAD-Anfragen an die Startseite hashten beim Versionscheck sämtliche ausgelieferten Dateien.                                                                           | Beim Build entsteht eine kleine private Metadatendatei mit Release- und Integritätswerten. HTTP liest diese Datei. `system:release` berechnet den Ist-Wert der Installation separat.                                                                                                                      |
| Betrieb                  | Die Login-Drosselung begrenzt Passwortprüfungen. Direkte Anfragen belegen weiterhin Apache-/PHP-Kapazität, und verteilte Last lässt sich anhand einer einzelnen Quelladresse kaum bewerten. | Den HTTP-Einstieg beim Hoster begrenzen und Plattenplatz, PHP-Worker sowie 429- und 5xx-Raten überwachen. Die eingebaute Pflege über `system:maintain` regelmäßig ausführen.                                                                                                                              |
| Betrieb                  | Die App und ihre privaten Daten unterliegen der Unix-Benutzergrenze des Hosters. Derzeit werden Updates über mehrere Dateiübertragungen eingespielt.                                        | Eigenen Web-Ursprung verwenden. Schreibrechte für den PHP-Worker auf den Datenordner begrenzen, soweit das Hosting das zulässt. Nach unterbrochener Übertragung den vollständigen Release erneut einspielen und vor Nutzung prüfen.                                                                       |

## Von außen vor dem Login

| Bereich                                   | Öffentlich mögliche Wirkung                                                                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startseite, Assets, Manifest und Lizenzen | App, Versionswert, Oberfläche und ausgelieferter Clientcode sind abrufbar. Die HTML-Seite liest im Apache-Paket die vorbereiteten Release-Metadaten.                                              |
| Sitzungseinstieg                          | Liefert ohne bestehende Sitzungsdatei den CSRF-Startwert im JSON und als Cookie. Der Pfad legt dabei weder eine PHP-Sitzungsdatei noch eine SQLite-Datenbank an.                                  |
| Login                                     | Syntaktisch gültige Anmeldungen werden gegen das IP- und Kontolimit geprüft. Die Auswertung kann PHP und SQLite beanspruchen. Das Antwortformat hält Passwortfehler und unbekannte Konten gleich. |
| Profil, Tresor, Anhänge und Änderungen    | Erfordern eine berechtigte Sitzung und deren CSRF-Token. Die Kontoauswahl erfolgt aus der Sitzung. Bis dahin schreibt der Server keine Profile, Tresore oder Anhänge.                             |
| Direktzugriff auf private Dateipfade      | Die Datenbank, Sitzungsdateien, Backups, Release-Metadaten und PHP-Bibliotheken bleiben außerhalb des Webroots. Das lokale Apache-Paket wurde auf diesen Ausschluss geprüft.                      |
| Allgemeiner Request-Verkehr               | Auch abgelehnte Anfragen erreichen den HTTP-Server. Verbindungslimits, Request-Zeitlimits und Schutz vor Last aus vielen Quellen gehören vor den PHP-Worker.                                      |

## Geprüfte Bereiche

- **Anmeldung und API.** Konten entstehen über die CLI. Passwortprüfung und
  Hash-Aktualisierung verwenden die PHP-API. Login-Drosselung läuft pro
  Verbindungsadresse und Kontoname. Die Anwendung bindet Lese- und
  Schreibzugriffe nach dem Sitzungseinstieg an den CSRF-Token. Tresor,
  Profil, Anhänge und Bildänderungen verwenden die in der Sitzung gebundene
  Konto-ID. Datenbankparameter werden gebunden.
  [OWASP zu Sitzungen](https://cornucopia.owasp.org/taxonomy/asvs-5.0/07-session-management/02-fundamental-session-management-security)
- **HTTP, Dateien und Restore.** App und Daten werden über Pfad-, Typ- und
  Rechteprüfungen vom Webroot getrennt. Limits gelten im Apache-Paket und
  bei der Anwendungsvalidierung. Anhänge haben eine feste ID-Syntax,
  Größen- und Mengenlimits sowie eine Prüfung auf Wiederholung derselben
  Bytes. Der Tresorwechsel nutzt eine konditionale Revision innerhalb der
  SQLite-Schreibtransaktion. Serverbackups nutzen einen SQLite-Snapshot
  und halten referenzierbare Bilddateien während der Sicherung verfügbar.
  Der Browser prüft Importdateien, das SQLite-Schema und die enthaltenen
  Anhänge vor der Übernahme.
- **Browser und Markdown.** Der Renderer maskiert HTML, sanitisiert die
  Ausgabe mit einer Allowlist und verwirft externe Bildquellen. CSP
  erlaubt Bilder aus demselben Ursprung und aus lokalen Blob-URLs. Externe
  Links verwenden `noreferrer` und `referrerpolicy`. CSS, JavaScript,
  WASM und installierbare App-Assets kommen vom eigenen Ursprung.
- **Tresor und Wiederherstellung.** Der Browser verwendet Web Crypto für
  Schlüsselableitung und authentifiziertes Ver- und Entschlüsseln. Die
  serverseitigen Speicherpfade arbeiten mit den verschlüsselten
  Containern. Die IndexedDB-Entwürfe enthalten verschlüsselte Bytes und
  notwendige Konto-, Versions- und Bildmetadaten. Ein Upload quittiert
  nur die bestätigte Generation. Bei Konflikten bleiben lokale Entwürfe
  für die Wiederherstellung erhalten.
- **Abhängigkeiten und Build.** `composer audit --locked` und `npm audit`
  meldeten für die fixierten Pakete zum Prüfzeitpunkt keine bekannten
  Advisories. Die Pakettests vergleichen lokale Archive mit den Prüfsummen der Lockfiles.
  Das ausgelieferte Paket enthält die PHP-Produktionsabhängigkeiten und
  keine lokalen Konfigurationsdateien oder Tresordaten. SSH nutzt die
  Hostschlüssel-Prüfung seiner Konfiguration.

## Nachweise der Nachprüfung

Die [Testanleitung](../VALIDATION.md#sicherheitsaudit) nennt Befehle und
Voraussetzungen. Die Tests liefen lokal mit temporären Daten auf macOS,
Node 24.22.3, PHP 8.6.1 (CLI und FPM) und Apache 2.4.67.

| Prüfung                                                                                                   | Lokales Ergebnis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Apache und drei FPM-Pools](../tests/apache.py)                                                              | Bestanden. Der HTTP-Aufruf erreicht absichtlich PHP und ergibt 403. HTTPS mit geprüftem Testzertifikat und TLS 1.2 liefert HSTS, CSP mit Framing-Verbot, Referrer-Policy und den erwarteten Release-Wert. Bei aktivem `open_basedir` bleibt der anonyme Einstieg ohne SQLite- und Sitzungsdatei. Nach Anlage eines Testkontos liefern vier private Pfade 404.                                                                                                                                                                                                                |
| Cookie-Konfiguration im selben Test                                                                       | Bestanden. Beide Cookies sind auf die Browsersitzung begrenzt, mit Secure, HttpOnly und SameSite Strict, ohne Domain. `__Host-diary_login` und `__Host-diary_sub_session` gelten für `/`. Die Sitzung behält beim Passwortwechsel Name und Attribute und erhält eine neue ID. Logout löscht das Cookie mit demselben Pfad. Die alte ID, der alte Cookiename und die abgemeldete ID ergeben beim Tresorzugriff jeweils 403. Zwei weitere Pools erzwingen getrennt eine Domain bzw. `Path=/diary/`. Beide verweigern den Login mit 500 ohne Sitzungscookie oder Sitzungsdatei. |
| [API](../tests/zz-api.spec.ts)                                                                               | Bestanden. Vor dem Passwortwechsel können zwei unabhängige Sitzungen desselben Kontos den Tresor lesen. Danach erhalten die vorherige ID und die parallele Sitzung jeweils 403 und anschließend einen anonymen Sitzungsstatus. Die erneuerte Sitzung liest mit dem bisherigen CSRF-Token weiter. Geprüft sind auch Nutzertrennung, Größenlimits, Revisionen und Logout.                                                                                                                                                                                                      |
| [Login-Limits](../tests/login-limits.php)                                                                    | Bestanden. Nach 15 Fehlversuchen liefern dieselbe Adresse mit anderem Namen und derselbe Name mit anderer Adresse jeweils 429 mit `Retry-After: 900`. Ein unabhängiges Paar erhält 401. Nach künstlichem Altern des Fensters um 901 Sekunden wird das ursprüngliche Paar wieder geprüft.                                                                                                                                                                                                                                                                                     |
| [Betrieb](../tests/deployment.mjs), [SSH-Ersatz](../tests/ssh-session.mjs) und [CLI](../tests/password.py)         | Bestanden. Paketlayout, Symlink-Prüfung, Release-Vergleich, SQLite-Sicherung, lokale SSH-Abläufe, Kontolöschung sowie simuliertes Leerlauf- und Gesamtzeitlimit.                                                                                                                                                                                                                                                                                                                                                                                                             |
| [Browser](../tests/ui.spec.ts)                                                                               | Acht gezielte Chrome-Tests bestanden. Sie prüfen unter anderem Passworttrennung, verzögerte und unbestätigte Uploads, Konflikte, Reload, Logout, Wiederherstellung und externe Links.                                                                                                                                                                                                                                                                                                                                                                                        |
| [Paketarchive](../tests/vendor.test.mjs) und [Advisory-Protokoll](../tests/evidence/advisories-2026-12-27.json) | Drei Archiv- und Lizenztests bestanden. npm 11.19.1 und Composer 2.10.3 meldeten am 27.12.2026 um 19:20 UTC keine bekannten Advisories. Der JSON-Nachweis enthält Befehle, Lockfile-Prüfsummen und Ergebnisse. Die Aussage gilt für diesen Abfragestand.                                                                                                                                                                                                                                                                                                                     |

**Grenzen der Drosselung.** Beide Zähler arbeiten mit einem festen Fenster
von 900 Sekunden. Eine erfolgreiche Anmeldung löscht den Kontozähler und
zieht den erfolgreichen Versuch vom Adresszähler ab. Maßgeblich ist
`REMOTE_ADDR`. Sieht PHP nur eine gemeinsame Proxy-Adresse, teilen sich
alle Nutzer deren Limit. Auch ein einzelnes Konto kann vorübergehend für
berechtigte Anmeldungen gesperrt sein. Die Tests simulieren Adressen im
Controller. Die tatsächliche Adresszuordnung muss der Betreiber prüfen.

**Release-Vergleich.** [Release::id()](../src/Release.php) berücksichtigt
`src/**/*.php`, die direkten Dateien in `templates/` und `assets/`,
`index.php`, `.htaccess`, `favicon.svg` und rekursiv die Vendor-Dateien
gemäß den Filtern für Git, Finder und Markdown. Der Pakettest verändert
CSS, PHP-Code, Boot-Skript und Autoloader einzeln. Der CLI-Wert ändert
sich jeweils. Bei geänderter CSS-Datei liefert HTTP weiterhin den Wert
aus `release.json`. Änderungen an `bin/console`, `LICENSE` und
`release.json` lassen den CLI-Wert unverändert. Auch Daten, lokale
Konfiguration und `THIRD_PARTY_NOTICES.md` liegen außerhalb des Vergleichs.
Vor der Freigabe den lokal gebauten Wert mit CLI und HTTP am Ziel abgleichen.
Übereinstimmung belegt weder die Herkunft des Pakets noch die Integrität
aller Dateien oder des ausführenden Servers.

## Zuordnung zu OWASP ASVS 5.0.0

| Anforderung                                                                                                                | Nachweis und Grenze                                                                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [3.3.1–3.3.4 Cookies](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x12-V3-Web-Frontend-Security.md)                   | Präfix und Attribute beider Cookies im lokalen HTTPS-Paket bestätigt. Der Apache-Test prüft auch, dass die Sitzungs-ID im Set-Cookie-Header steht und im Login-JSON fehlt. Der CSRF-Startwert ist absichtlich auch im JSON lesbar. |
| [6.1.1 und 6.3.1 Anmeldeschutz](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x15-V6-Authentication.md)                | Teilweise. Beide Limits und Fensterablauf lokal geprüft. Unbeabsichtigte Kontosperren bleiben möglich. Schutz am HTTP-Einstieg ist offen.                                                                                          |
| [7.2.4 und 7.4.1 Sitzungswechsel und Ende](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md) | API-Test für Login, Wechsel der ID, Ablehnung der alten ID und Logout. Die CLI-Tests prüfen die Zeitgrenzen aus 7.3.1 und 7.3.2 mit synthetischen Sitzungsaltern.                                                                  |
| [7.4.3 Andere Sitzungen](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md)                   | Der getestete Login-Passwortwechsel widerruft andere Sitzungen automatisch. Eine Auswahl zum Beibehalten einzelner Sitzungen gibt es nicht.                                                                                        |

Alle übrigen ASVS-Anforderungen bleiben in dieser Zuordnung unbewertet.

## Abnahme vor öffentlicher Freigabe

Am Hostingziel HTTPS und HSTS von außen prüfen, einschließlich
Weiterleitung von HTTP und gegebenenfalls Begrenzung auf den TLS-Proxy.
Bei Login, Passwortwechsel und Logout das tatsächlich gelieferte
`__Host-diary_sub_session` mit `Path=/`, Secure, HttpOnly, SameSite Strict
und ohne Domain prüfen. Die [Vorgaben für das Präfix](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie#cookie_prefixes)
erfordern den Root-Pfad. Der Browser sendet das Cookie auch an andere
HTTPS-Pfade desselben Hosts. Einen eigenen Hostnamen verwenden und die CSP
sowie den Ausschluss privater Dateien aus dem Webroot prüfen. Dort außerdem Dateirechte, Request- und Upload-Limits,
Session-Pflege und eine Wiederherstellung aus einer Sicherung verifizieren.
Über SSH und HTTP den Release-Wert vergleichen. Die Bedingungen für das
Zielsystem stehen in der [Deployment-Anleitung](../DEPLOYMENT.md).

Der Browser vertraut der ausgelieferten Anwendung und dem eigenen
Endgerät. Konto- und Verkehrsmetadaten bleiben für den Server sichtbar.
Das Profilbild ist gemäß Produktfunktion Teil des unverschlüsselten
Kontoprofils. Die Prüfung der Kryptografie beschränkt sich auf
Bibliotheksnutzung, Datenflüsse und vorhandene Funktionstests.
