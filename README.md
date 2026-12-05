# CS Turnier-Live – Dashboard

Live-Übersicht für Counter-Strike-Turniere. Eine HTML-Datei (`index.html`) ohne Build-Schritt, dazu ein kleiner Proxy (`worker.js`) bei Cloudflare.

- **Seite:** https://chrissirueckert-cmd.github.io/cs-dashboard/
- **Handy, kompakt:** https://chrissirueckert-cmd.github.io/cs-dashboard/?ansicht=kompakt
- **Demo mit Fantasie-Daten:** https://chrissirueckert-cmd.github.io/cs-dashboard/?demo=1 (wird nicht gespeichert)

## Funktionen
- **Übersicht:** laufende Matches (Filter: große Turniere), Serien- und Kartenstand, Teamlogos
- **Kompakt:** ein Match pro Zeile, für das Handy
- **Wer spielt wann:** Spielplan nach Tagen, mit Uhrzeit und Countdown
- **Turnierbaum:** Swiss-Stages als Runden-Spalten mit Bilanz-Tabelle, Playoffs als Baum (Viertelfinale bis Finale, Spiel um Platz 3). Phase oben auswählbar.
- **Spielerstatistik:** K/D/A und +/− pro Spieler, lebende Spieler, Rundenzeit, Bombe, Killfeed – nur mit PandaScore-Live-Abo, sonst Aufstellung der Teams
- **Stream:** offizieller Stream des Matches (Sprache wählbar), alle Matches nebeneinander oder eigener Twitch-/YouTube-/Kick-Kanal

## Datenquelle und Proxy
Die PandaScore-API erlaubt keine direkten Abrufe aus dem Browser (CORS). Deshalb läuft alles über den Cloudflare Worker `cs-proxy`:
- Adresse: `https://cs-proxy.chrissi-rueckert.workers.dev` (in `index.html` als Standard eingebaut)
- Das API-Token liegt dort als Secret `PANDASCORE_TOKEN`, nie im Browser
- Der Worker lässt nur lesende Abfragen durch und reicht den Live-WebSocket (`/ws/matches/{id}`) weiter

Token wechseln: Cloudflare → Workers & Pages → `cs-proxy` → Settings → Variables and Secrets → `PANDASCORE_TOKEN` bearbeiten.

## Was der kostenlose Plan liefert
| Daten | Gratis („Fixtures Only“) | Live-Abo |
|---|---|---|
| Laufende und kommende Matches, Serienstand, Streams | ja | ja |
| Turnierbaum, Phasen, Team-Kader | ja | ja |
| Kartenname, Rundenstand pro Karte | nein | ja |
| Kills pro Spieler, lebende Spieler, Rundenzeit, Killfeed | nein (`4003 Unsufficient permission`) | ja |

Mit Live-Abo schaltet sich die Spielerstatistik automatisch ein. Das Format der Live-Daten wird vorsichtig ausgewertet; es konnte ohne Abo nicht gegen echte Daten getestet werden.

## Grenzen
- Twitch bettet nur auf einer Webadresse ein, nicht in einer lokal geöffneten Datei.
- Rate-Limit Gratis-Plan: 1000 Anfragen pro Stunde. Bei 30 s Intervall fallen etwa 240 pro Stunde an, der Proxy cacht 15 s.
