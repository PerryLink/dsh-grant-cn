# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Vorabprüfung vor der Einreichung chinesischer Förderanträge: konfigurierbare 26-Punkte-Startcheckliste, Budgetarithmetik, rekursiver Material-Scan, dateiübergreifende Abgleiche und versiegelte REP-v1-Berichte.**

![dsh-grant-cn Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

### Zuerst ausprobieren

> Führe `grant_check` auf `./proposal.md` aus und liste alle fehlenden Checklistenpunkte sowie Platzhalter-Warnungen auf.

## Überblick

`dsh-grant-cn` bietet eine strukturierte Selbstprüfung vor der Einreichung chinesischer Förderanträge (z. B. im NSFC-Format) in DeepSeek Harness. Das Plugin führt eine konfigurierbare 26-Punkte-Startcheckliste mit Zeichen-Lokalisierung aus, prüft Budgetarithmetik und Texttabellen, scannt Materialordner rekursiv mit optionalem SHA-256-Hashing, gleicht Zahlen und Projektmetadaten dateiübergreifend ab und erzeugt einen versiegelten REP-v1-Gesamtbericht.

## Schnellstart

Installiere `dsh-research-core` und `dsh-grant-cn` in deinem DeepSeek-Harness-Profil:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

Führe `grant_check` auf dem Antragstext (`.md`/`.txt`, oder `.doc`/`.docx` bei montiertem optionalem DSH-Office-Kit) aus, prüfe Budgetzahlen mit `grant_budget`, scanne Anhänge mit `grant_pack` oder kombiniere alles mit `grant_report` (bzw. `/grant report <path>`).

> **Formathinweis**: `.md` und `.txt` funktionieren direkt; `.doc`/`.docx` erfordern das optionale DSH-Office-Kit, und `.pdf`-Dateien müssen zuerst in Text oder Markdown konvertiert werden.

## Kernfunktionen

- **26-Punkte-Startcheckliste (`grant_check`)**: Prüft 16 Kernpunkte (Titel, Abstract, Wissenschaftsattribut A/B/C/D, Begründung, Ziele, Inhalt, Plan, technischer Weg, Innovation, Machbarkeit, Grundlagen, Budget, Budgetbegründung, zentrale wissenschaftliche Frage, Jahresplan, erwartete Ergebnisse) sowie 10 Zusatzpunkte, markiert Platzhalter, doppelte Überschriften sowie zu kurze/zu lange Abschnitte und versiegelt einen REP-v1-Datensatz.
- **Budgetarithmetik & Parsing (`grant_budget`)**: Validiert Kostenarten (standardmäßig `设备费`, `业务费`, `劳务费`, `间接费用`), nicht-negative Beträge, Duplikate, Direkt-/Indirekt-/Gesamtsummen, Einzelbegründungen, Pauschalmodus und vom Aufrufer übergebene datierte Quotenregeln.
- **Rekursiver Material-Scan (`grant_pack`)**: Klassifiziert Antragstext, Budgettabelle, Ethikvotum, Erklärungen, Lebensläufe, Kooperationsvereinbarungen und repräsentative Ergebnisse mit konfigurierbaren Tiefen-/Eintragslimits und optionalem SHA-256-Hashing.
- **Dateiübergreifende Prüfungen & Gesamtbericht (`grant_crosscheck`, `grant_report`)**: Gleicht Budgetzahlen, Projektmetadaten und Jahresplan-Jahre über Dateien hinweg ab und exportiert Markdown, JSON, SARIF 2.1.0 sowie einen versiegelten REP-v1-Datensatz.
- **Faktenfragebogen zur Förderfähigkeit (`grant_eligibility`) & optionale Oberflächen**: Listet zu bestätigende Fakten (Alter, Titel, laufende Projekte, Partnerinstitutionen) ohne Förderfähigkeitsurteil auf; bindet optional den `grant-cn`-Skill, den `/grant`-Befehl und Web-Toolkarten ein.

## Funktionsweise

![dsh-grant-cn Vorabprüfungs-Pipeline](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` zerlegt den Antrag in Abschnitte, wertet das integrierte Paket `nsfc-starter@grant-cn/v0.2.0` (oder ein eigenes JSON-Paket) aus, hängt Zeichen-/Zitatanker an und versiegelt einen REP-v1-Datensatz.
2. `grant_budget` und `grant_pack` prüfen Budgettabellen und Anhangsverzeichnisse unabhängig voneinander.
3. `grant_crosscheck` und `grant_report` gleichen Zahlen und Metadaten über Artefakte hinweg ab und exportieren Markdown, JSON und SARIF unter `<root>/exports/grant-report-<id>/`.

## Befehle, Tools & UI

| Oberfläche | Name | Zweck |
| --- | --- | --- |
| Tool | `grant_check` | Führt die 26-Punkte-Checkliste mit Lokatoren aus und versiegelt REP v1 |
| Tool | `grant_budget` | Prüft Budgetkategorien, Direkt-/Indirekt-/Gesamtarithmetik und datierte Quotenregeln |
| Tool | `grant_pack` | Scannt ein Materialverzeichnis rekursiv mit optionalem SHA-256-Hashing |
| Tool | `grant_crosscheck` | Gleicht Budgetzahlen, Projektmetadaten und Jahresplan-Jahre dateiübergreifend ab |
| Tool | `grant_report` | Fasst Checkliste, Budget, Materialien und Abgleich in Markdown, JSON, SARIF und REP zusammen |
| Tool | `grant_eligibility` | Erstellt einen strukturierten Bestätigungsfragebogen aus gelieferten Fakten/Regeln |
| Befehl | `/grant` | Führt `check`, `budget`, `pack`, `report` oder `help` direkt aus, wenn `ctx.commands` aktiv ist |

## Konfiguration

Checklistenpakete, datierte Regel-Schemas, `/grant`-Unterbefehle und Fehlercodes sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Rein lokale Ausführung**: Liest nur lokale Workspace-Dateien, lehnt Sitzungen mit entferntem Ausführungshost ab (`REMOTE_HOST_UNSUPPORTED`) und lädt niemals Antragsinhalte hoch.
- **Nur Schlüsselwort- & Strukturcheckliste**: Gibt keine Förderprognosen, Gutachterurteile oder verbindlichen Förderfähigkeitsbescheide ab und bündelt keine offiziellen Gemeinkostensätze oder Quoten.
- **PDF- & Office-Formate**: PDFs sollten zuerst über `dsh-doc-anchor` extrahiert werden; `.doc`/`.docx`-Konvertierung erfordert das optionale lokale DSH-Office-Kit oder eine vorherige Umwandlung in `.md`/`.txt`.

## Kompatibilität

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · Lizenz: Apache-2.0

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Checklistenpakete**: Übergib ein eigenes JSON-Paket, um Punktregeln, `schemes`-Filter, `abstractMaxChars` und `minSectionChars` anzupassen.
- **Offline-Siegelprüfung**: Führe `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` aus, um versiegelte Berichte offline zu verifizieren.

## FAQ

**Warum erscheinen die `grant_*`-Tools im Chat-Modus von DeepSeek Harness nicht?**
Der Chat-Modus ab DeepSeek Harness `0.3.0-rc.3+` beschränkt Modell-Tools auf Websuche und Abruf; wechsle in den Standard- oder PTC-Modus oder nutze `/grant`.

**Entscheidet `grant_eligibility`, ob Alters- oder Kontingentgrenzen der NSFC erfüllt sind?**
Nein. Es strukturiert lediglich die Fakten, die gegen den offiziellen Leitfaden des laufenden Jahres zu prüfen sind.

## Ökosystem & Interoperabilität

`dsh-grant-cn` arbeitet mit `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check` und `dsh-academic-workbench` zusammen. Die gesamte Plugin-Familie findest du in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter der [Apache-2.0-Lizenz](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
