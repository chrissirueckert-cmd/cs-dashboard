# CS Turnier-Live – Dashboard

Eine HTML-Datei (`index.html`) ohne Build-Schritt. Optional gibt es einen Proxy (`worker.js`).

## Funktionen
- Laufende CS2-Matches (Filter: Tier S+A = Majors und große Turniere), Serienstand, Karten
- Killfeed: über den PandaScore-Live-WebSocket (nur mit Live-Abo), sonst ein Hinweis; im Demo-Modus simuliert
- Button **Turnierbaum**: K.-o.-Baum des Turniers (`/tournaments/{id}/brackets`), getrennt nach Upper und Lower Bracket
- Streams: aus, einzeln (mit Sprachauswahl) oder nebeneinander (bis 6, stumm gestartet); eigene Twitch-, YouTube- oder Kick-Links hinzufügbar
- Anstehende Matches, automatische Aktualisierung (15/30/60 s)
- Ohne Token: Demo-Modus mit fiktiven Teams

## 1. API-Token holen
Konto anlegen auf https://pandascore.co → Dashboard → API-Token kopieren (kostenloser Plan reicht für Matches und Brackets).

## 2. Online stellen (damit es auch auf dem Handy läuft)
**Variante A: Netlify Drop (am schnellsten)**
1. https://app.netlify.com/drop öffnen
2. Den Ordner `cs-dashboard` hineinziehen → du bekommst eine URL `https://….netlify.app`
3. Auf dem Handy öffnen → Einstellungen → Token eintragen → „Speichern und laden“
4. Optional: im Browser „Zum Startbildschirm hinzufügen“

**Variante B: GitHub Pages**
Repository anlegen, `index.html` hochladen, Settings → Pages → Branch `main` → URL `https://<name>.github.io/<repo>/`.

## 3. Wenn „Live-Abruf fehlgeschlagen“ erscheint (CORS oder Token-Schutz)
Den Proxy `worker.js` nutzen:
1. https://dash.cloudflare.com → Workers & Pages → Worker erstellen → Code aus `worker.js` einfügen → Deploy
2. Settings → Variables and Secrets → Secret `PANDASCORE_TOKEN` = dein Token
3. Im Dashboard unter Einstellungen: API-Adresse = Worker-URL, Token-Feld leer lassen

Vorteil: Das Token steht dann nirgends im Browser. Wer nur selbst die Seite nutzt, kann auch ohne Proxy arbeiten; das Token liegt dann im localStorage des eigenen Browsers.

## Grenzen
- Twitch-Streams lassen sich nur einbetten, wenn die Seite über eine Webadresse läuft (Netlify, GitHub Pages), nicht als lokal geöffnete Datei. Twitch verlangt den Domainnamen im Parameter `parent`. Ohne Adresse zeigt die Seite einen Link zum externen Öffnen.
- Der Killfeed braucht ein kostenpflichtiges PandaScore-Live-Abo. Die Nachrichtenstruktur wird defensiv ausgewertet (`type: "kill"`); sie konnte von hier aus nicht gegen einen echten Feed getestet werden.
- Rundenstände pro Karte liefert der kostenlose Plan nicht. Angezeigt werden dann Serienstand und Kartensieger.
- Schweizer-System-Phasen (Major Stage 1–3) haben keinen K.-o.-Baum. Der Turnierbaum zeigt sie als „kein K.-o.-Baum“.
- Rate-Limit im kostenlosen Plan beachten. Mit 30 s Intervall fallen etwa 240 Anfragen pro Stunde an.
