# Wohnraum – Wohnungsvergabe-Demo

## Starten
Voraussetzung: Python 3.9 oder neuer.

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
python app.py
```

Dann im Browser öffnen: http://127.0.0.1:5000

## Funktionen
- Bewerber und Wohnungen über Formulare erfassen
- Muss-Kriterien: maximale Warmmiete, Mindestzimmerzahl, Barrierefreiheit, Aufzug, stufenloser Zugang
- 1.000 synthetische Bewerber und 1.000 synthetische Wohnungen generieren
- Gale-Shapley-Matching serverseitig berechnen
- CSV-Export des Ergebnisses
- Browserseitige Zwischenspeicherung der Eingaben via localStorage

## Wichtige fachliche Hinweise
- Die Beispieldaten sind künstlich und nicht real.
- Die Präferenzen im Demo-Modell sind vereinfacht: Bewerber bevorzugen günstigere Wohnungen; Wohnungen sortieren nach einem transparenten Demo-Fit-Score.
- Das Ergebnis ist unter genau diesen Präferenzen und den Muss-Kriterien stabil. Andere Präferenzen können zu einem anderen Ergebnis führen.
- Der Score ist ein Testindikator und keine rechtlich geprüfte Auswahl- oder Mietentscheidung.
- Für den produktiven Einsatz sind Datenschutz, Zugriffsschutz, Löschfristen, Rechtsprüfung, nachvollziehbare Kriterien und menschliche Kontrolle erforderlich.
- Es gibt bewusst keine Bewertung nach sensiblen oder geschützten persönlichen Merkmalen.


## Auf Render veröffentlichen

Das Projekt ist für Render als Python-Web-Service vorbereitet.

### Variante A: über render.yaml (empfohlen)
1. ZIP entpacken und den gesamten Projektordner in ein eigenes GitHub-Repository hochladen.
2. Bei Render anmelden und **New + → Blueprint** auswählen.
3. Das GitHub-Repository verbinden.
4. Render erkennt `render.yaml`. Die vorgeschlagenen Einstellungen prüfen und den Service erstellen.
5. Nach dem Build die von Render angezeigte `onrender.com`-Adresse öffnen.

### Variante B: Web Service manuell
- Runtime: Python
- Build Command: `pip install -r requirements.txt`
- Start Command: `gunicorn app:app`
- Health Check Path: `/health`

Render setzt den Port automatisch über `PORT`; Gunicorn bindet an die Render-Umgebung.

### Wichtiger Hinweis zu Daten
Diese Demo speichert Eingaben im Browser (`localStorage`). Das ist keine zentrale Datenbank:
Daten sind nicht zwischen Geräten oder Benutzern synchronisiert und können bei anderem Browserprofil fehlen.
Vor einem echten Mehrbenutzerbetrieb müssen Anmeldung, serverseitige Datenbank (z. B. PostgreSQL),
Rollen-/Rechteverwaltung, Datenschutz- und Löschkonzept ergänzt werden.
