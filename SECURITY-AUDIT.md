# Sicherheitsprüfung für öffentlichen Betrieb

Geprüft wurde der Checkout ab `c4718e8` für die Apache-Installation unter
`/diary/` mit PHP-FPM und einem privaten App- und Datenordner außerhalb des
Document Root. Der Schwerpunkt liegt auf Anfragen unbekannter Nutzer und
Bots ohne gültige Zugangsdaten. Die Prüfung umfasst Quellcode, lokale Paket- und Browsertests
sowie die fixierten npm- und Composer-Abhängigkeiten. Die Abnahme am
tatsächlichen Hostingziel ist ein eigener Schritt.
[OWASP ASVS 5.0](https://asvs.owasp.org/)

## Befunde und Maßnahmen

| Priorität                | Befund                                                                                                                                                                                      | Status                                                                                                                                                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hoch                     | Das Produktionspaket konnte bei fehlender HTTPS-Umleitung eine Sitzung über HTTP öffnen.                                                                                                    | Das Paket verlangt HTTPS vor dem Sitzungsstart. Bei TLS-Terminierung vor PHP ist `DIARY_SECURE_COOKIE=1` für einen vertrauenswürdigen Proxy vorgesehen. HTTP-Umleitung und HSTS bleiben Aufgaben des öffentlichen Endpunkts.                           |
| Mittel                   | Beim Login-Passwortwechsel blieb die aktuelle Sitzungs-ID erhalten. PHP-FPM kann zudem Cookie- und Sitzungsoptionen administrativ festschreiben.                                            | Der Passwortwechsel erneuert die ID und behält die aktuelle CSRF-Bindung. Andere Sitzungen verlieren mit dem alten Passwort-Hash ihre Berechtigung. Der Controller prüft die wirksamen Optionen vor dem Sitzungsstart und lehnt unsichere Vorgaben ab. |
| Mittel                   | Die SSH-Vorabprüfung deckte die obersten Zielverzeichnisse ab. Vorhandene Symlinks tiefer im Upload-Ziel wurden erst nach dem Kopieren geprüft.                                             | Der Vorabcheck lehnt Symlinks im ausgelieferten Webroot sowie in den verwalteten privaten Code- und Paketverzeichnissen vor dem Upload ab.                                                                                                             |
| Hoch für Verfügbarkeit   | Der öffentliche Sitzungseinstieg und weitere API-Routen legten vor erfolgreicher Authentifizierung PHP-Sitzungsdateien an.                                                                  | Der anonyme Einstieg liefert ein Browser-Sitzungscookie zur CSRF-Bindung ohne serverseitigen Sitzungszustand. Die Anwendung startet eine neue PHP-Sitzung erst nach erfolgreicher Passwortprüfung.                                                     |
| Mittel für Verfügbarkeit | Öffentliche GET- und HEAD-Anfragen an die Startseite hashten beim Versionscheck sämtliche ausgelieferten Dateien.                                                                           | Beim Build entsteht eine kleine private Metadatendatei mit Release- und Integritätswerten. HTTP liest diese Datei. `system:release` berechnet den Ist-Wert der Installation separat.                                                                   |
| Betrieb                  | Die Login-Drosselung begrenzt Passwortprüfungen. Direkte Anfragen belegen weiterhin Apache-/PHP-Kapazität, und verteilte Last lässt sich anhand einer einzelnen Quelladresse kaum bewerten. | Den HTTP-Einstieg beim Hoster begrenzen und Plattenplatz, PHP-Worker sowie 429- und 5xx-Raten überwachen. Die eingebaute Pflege über `system:maintain` regelmäßig ausführen.                                                                           |
| Betrieb                  | Die App und ihre privaten Daten unterliegen der Unix-Benutzergrenze des Hosters. Derzeit werden Updates über mehrere Dateiübertragungen eingespielt.                                        | Eigenen Web-Ursprung verwenden. Schreibrechte für den PHP-Worker auf den Datenordner begrenzen, soweit das Hosting das zulässt. Nach unterbrochener Übertragung den vollständigen Release erneut einspielen und vor Nutzung prüfen.                    |

## Von außen vor dem Login

| Bereich                                   | Öffentlich mögliche Wirkung                                                                                                                                                                         |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Startseite, Assets, Manifest und Lizenzen | App, Versionswert, Oberfläche und ausgelieferter Clientcode sind abrufbar. Die HTML-Seite liest im Apache-Paket die vorbereiteten Release-Metadaten.                                                |
| Sitzungseinstieg                          | Liefert für unbekannte Besucher den CSRF-Startwert im JSON und als Cookie. Der Pfad legt dabei weder eine PHP-Sitzungsdatei noch eine SQLite-Datenbank an.                                          |
| Login                                     | Syntaktisch gültige Anmeldungen werden gegen das IP- und Kontolimit geprüft. Die Auswertung kann PHP und SQLite beanspruchen. Das Antwortenformat hält Passwortfehler und unbekannte Konten gleich. |
| Profil, Tresor, Anhänge und Änderungen    | Erfordern eine berechtigte Sitzung und deren CSRF-Token. Die Kontoauswahl erfolgt aus der Sitzung. Bis dahin schreibt der Server keine Profile, Tresore oder Anhänge.                               |
| Direktzugriff auf private Dateipfade      | Die Datenbank, Sitzungsdateien, Backups, Release-Metadaten und PHP-Bibliotheken bleiben außerhalb des Webroots. Das lokale Apache-Paket wurde auf diesen Ausschluss geprüft.                        |
| Allgemeiner Request-Verkehr               | Auch abgelehnte Anfragen erreichen den HTTP-Server. Verbindungslimits, Request-Zeitlimits und Schutz vor Last aus vielen Quellen gehören vor den PHP-Worker.                                        |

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
  Advisories. Die Pakettests prüfen lokale Archive und ihre Integrität.
  Das ausgelieferte Paket enthält die PHP-Produktionsabhängigkeiten und
  keine lokalen Konfigurationsdateien oder Tresordaten. SSH nutzt die
  Hostschlüssel-Prüfung seiner Konfiguration.

Der lokale HTTPS-Smoke-Test unter Apache 2.4 und PHP-FPM mit
`open_basedir` prüft die Sperre von HTTP, den zustandslosen anonymen Einstieg,
die Cookie-Attribute nach dem Login, die Antwort-Header und den Ausschluss der
SQLite-Datei aus dem Webroot. Eine im FPM-Pool erzwungene fremde Cookie-Domain
führt zur Ablehnung des Logins. Acht gezielte Browser- und API-Tests decken
zusätzlich Sitzungsrotation, CSRF, Nutzertrennung, Limits, Restore und lokale
Wiederherstellung ab.

## Abnahme vor öffentlicher Freigabe

Am Hostingziel HTTPS und HSTS von außen prüfen, einschließlich
Weiterleitung von HTTP und gegebenenfalls Begrenzung auf den TLS-Proxy.
Den tatsächlich gelieferten Secure-/HttpOnly-/SameSite-Cookie ohne
Domain-Attribut, die CSP und den Ausschluss privater Dateien aus dem
Webroot prüfen. Dort außerdem Dateirechte, Request- und Upload-Limits,
Session-Pflege und eine Wiederherstellung aus einer Sicherung verifizieren.
Über SSH und HTTP den Release-Wert vergleichen. Die Bedingungen für das
Zielsystem stehen in der [Deployment-Anleitung](DEPLOYMENT.md).

Der Browser vertraut der ausgelieferten Anwendung und dem eigenen
Endgerät. Konto- und Verkehrsmetadaten bleiben für den Server sichtbar.
Das Profilbild ist gemäß Produktfunktion Teil des unverschlüsselten
Kontoprofils. Die Prüfung der Kryptografie beschränkt sich auf
Bibliotheksnutzung, Datenflüsse und vorhandene Funktionstests.
