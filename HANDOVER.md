# Nächste Aufgaben

Abgeschlossene Arbeiten stehen in der [Übergabe vom 02.01.2027](concepts-archive/HANDOVER-2027-01-02.md), der [Übergabe vom 29.12.2026](concepts-archive/HANDOVER-2026-12-29.md) und der [Übergabe zu Editor und Redesign](concepts-archive/HANDOVER-editor-und-redesign.md).

## Zur Klärung

- [ ] **Rezepte mobil übernehmen.** Kurzbefehle und den Ablauf über die Zwischenablage auf Geräten prüfen. [Aktives Konzept](concepts-archive/IMPORT-KONZEPT.md#rezepte-mobil-übernehmen)
- [ ] **PDF und OCR.** Lokale Übernahme von PDFs mit Textschicht weiter klären. Für gescannte PDFs bleibt OCR ein eigener Schritt. [PDF-Konzept](concepts-archive/IMPORT-KONZEPT.md#separater-vorschlag--pdf-mit-textschicht)

## Editor und Geräteabnahme

- [ ] **Sporadische Einfügefehler auf Mobilgeräten.** Bei erneutem Auftreten den Ablauf festhalten, der zum nicht editierbaren Block oder zum nicht löschbaren Absatz führt. Der reproduzierte Strichlisten-Fall ist bereits behoben. [Prüfstand](VALIDATION.md#eingefügte-strichlisten-im-visuellen-editor)
- [ ] **Geräteprüfung für Schreibzeilen.** Sichtbarkeit mit nativer Bildschirmtastatur, Zoom und großen Überschriften prüfen. Bei zu wenig Platz für drei Zeilen muss der Cursor sichtbar bleiben. [Prüfstand](VALIDATION.md#blättermodus-und-schreibzeilen)

### Vor Abschluss (nur nach Rückfrage)

- [ ] **Geräteabnahme der mobilen Datumsvorschläge.** Auf dem iPhone war „Mit Tagebuch verlinken“ weit oberhalb des sichtbaren Ausschnitts über anderen Bedienelementen praktisch unauffindbar. Die neue gemeinsame Positionierung mit eigener Randleiste für Touch-Markierungen in Safari und auf Android während des Scrollens und der Tastaturbewegung prüfen. Insbesondere das Zusammenspiel mit dem nativen Kopiermenü testen. [Konzept, Fehlernachweis und Geräteabnahme](concepts-archive/MOBILE-VORSCHLAEGE.md)
- [ ] **Vor öffentlicher Freigabe** den Linux-Webspace gemäß [Audit-Checkliste](concepts-archive/SECURITY-AUDIT.md#abnahme-vor-öffentlicher-freigabe) abnehmen. Insbesondere SSH- und Web-PHP-Pfade in der Chroot, HTTPS und HSTS, das `__Host-`-Sitzungscookie, FPM-Einstellungen, Limits, Dateirechte, Release-Wert und Wiederherstellung aus einer Sicherung prüfen.
- [ ] **Offene Befunde aus der Hostingprüfung.** HSTS hostweit und bei Fehlerantworten vereinheitlichen. Origin und Proxy-Grenzen, Web-PHP-Rechte, Limits, Sitzungswartung und einen isolierten Restore einschließlich Anhängen prüfen. [Befunde vom 31.12.2026](concepts-archive/SECURITY-AUDIT-PHASE1.md#offene-punkte-für-den-dauerbetrieb)
- **Zurückgestellt:** Argon2id und weitere Messungen zu Speicherbedarf und Übertragung auf Mobilgeräten bleiben zur Neubewertung dokumentiert. [Tresorkonzept](concepts-archive/KRYPTO-KONZEPT.md#passwortableitung-bleibt-bei-pbkdf2)
- [ ] **Mobiler Editor** auf echten iOS- und Android-Geräten mit Bildschirmtastatur, Textauswahl, Datumsvorschlägen, nativen Linkaktionen, Tabellen, verschachtelten Aufgaben, Strichlisten aus der Zwischenablage, sichtbaren Schreibzeilen, Fotos und Undo prüfen. In Safari nach längerem Wechsel zwischen Tagebuch und Notizen besonders auf selbstständiges Weiterscrollen nach Fokuswechsel und die leere iOS-Leiste mit Haken achten. [Prüfablauf](VALIDATION.md#visueller-reiter)
