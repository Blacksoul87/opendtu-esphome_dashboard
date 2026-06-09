# OpenDTU Dashboard

Ein wunderschönes, modernes und responsives Dashboard für deine OpenDTU und ESPHome Geräte.
Inklusive voll konfigurierbarem Drag & Drop Interface, interaktiver Energiefluss-Animation (wie in Home Assistant) und virtuellen Sensoren (Helfern).

![Dashboard Preview](./public/preview.png) *(Beispielbild)*

## Features

- **Modernes Design:** Glassmorphismus, flüssige Animationen und ein responsives Grid.
- **Drag & Drop:** Ordne deine Kacheln und Kategorien völlig frei an. Das System merkt sich deine Präferenzen!
- **Energiefluss-Ansicht:** Sehe in Echtzeit, wohin dein Strom fließt (Solar, Batterie, Haus, Netz).
- **Virtuelle Sensoren (Helfer):** Verrechne bestehende Werte miteinander (z.B. Wechselrichterleistung + Netzbezug = Hausverbrauch).
- **Power Limiter Control:** Steuere das DPL (Dynamic Power Limiting) deiner OpenDTU-on-Battery direkt aus dem Dashboard.
- **Datenpunkte-Explorer:** Finde, filtere und benenne all deine Sensoren ganz bequem um.

## Installation via Docker (Empfohlen)

Das Dashboard wird am besten als Docker Container betrieben. Die Konfiguration speichert sich dabei dauerhaft in einem lokalen Verzeichnis (`./data`).

### Variante 1: Direkter Start via `docker-compose.yml` (Selbst bauen)

1. Lade dir dieses Repository herunter.
2. Führe folgenden Befehl im Ordner aus:
```bash
docker-compose up -d --build
```
3. Das Dashboard ist nun unter `http://localhost:5054` erreichbar.

### Variante 2: Vorgebautes Image von GitHub nutzen (GHCR)

Wenn das Repository auf GitHub liegt, baut GitHub Actions automatisch ein Docker Image. Du brauchst dann den Code nicht mehr selbst kompilieren, sondern nutzt diese vorgefertigte `docker-compose.yml`:

```yaml
version: '3.8'

services:
  webui:
    image: ghcr.io/DEIN_GITHUB_NAME/opendtu-dashboard:latest
    container_name: opendtu-dashboard
    restart: unless-stopped
    ports:
      - "5054:5054"
    volumes:
      - ./data:/app/data
```

Ersetze `DEIN_GITHUB_NAME` durch deinen GitHub-Benutzernamen, speichere die Datei und starte sie mit:
```bash
docker-compose up -d
```

## Konfiguration

Sobald das Dashboard läuft, klicke unten links auf **"Einstellungen"**:
- Trage die URL/IP deiner OpenDTU (und optional ESPHome) ein.
- Gib ggf. Benutzername und Passwort an.
- Stelle die Aktualisierungsrate ein (Standard: 5 Sekunden).

Alle Einstellungen, angelegte Helfer und dein individuelles Dashboard-Layout werden automatisch im Ordner `./data` auf deinem Server gesichert.

---
*Viel Spaß mit dem Dashboard!*
