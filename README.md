# Solar-Zentrale

Eine Lovelace-Karte für Home Assistant, die **beliebig viele Solaranlagen, Batteriespeicher und Verbraucher** in einem animierten Energiefluss zeigt – auf Wunsch auch von **anderen Home-Assistant-Servern**. Eingerichtet wird alles per Klick im Karten-Editor, YAML ist nicht nötig.

*English summary below.*

![Solar-Zentrale](bilder/karte.png)

## Was sie kann

- **Animierter Energiefluss**: Lichtpunkte fließen von jeder Anlage ins Haus, in den Speicher, ins Netz und zu großen Verbrauchern. Je mehr Leistung, desto schneller.
- **Mehrere Anlagen und Speicher**, jede mit eigener Farbe, Tagesertrag, Auslastung gegenüber der Spitzenleistung (kWp) und bei Speichern einer Restzeit („voll in 1:20 h“).
- **Andere Home-Assistant-Server**: Adresse und Token einmal eintragen, danach bei jeder Anlage nur „Von welchem Server?“ wählen. Eine Plakette zeigt die Herkunft und den Verbindungsstatus.
- **Kennzahlen**: Erzeugung, Ertrag heute, Autarkie, Eigenverbrauch, Ladestand aller Speicher.
- **Mehrere Häuser zusammenführen**: Jedes Haus bekommt eigene Anlagen, Speicher, Netz und Verbraucher – auch von verschiedenen Servern. Oben wählst du per Antippen „Σ Alle Häuser“ (Gesamtsumme, je Haus ein Knoten und eine Kachel) oder ein einzelnes Haus.
- **Hausring**: Der Ring um das Haus zeigt, woher der Strom gerade kommt (Sonne, Speicher, Netz).
- **Automatisch suchen**: Der Editor findet passende Sensoren selbst.
- Dunkler Nachthimmel, helles Design oder wie das HA-Design. Läuft auf Handy, Tablet und PC.

## Installation über HACS

1. HACS öffnen → oben rechts **⋮ → Benutzerdefinierte Repositories**.
2. Repository `https://github.com/Stocki2026/ha-solar-zentrale`, Typ **Dashboard** → Hinzufügen.
3. **Solar-Zentrale** suchen → Herunterladen. HACS trägt die Ressource selbst ein.
4. Browser bzw. App neu laden.

## Einrichten

Dashboard bearbeiten → **Karte hinzufügen** → **Solar-Zentrale**. Ohne passende Sensoren startet die Karte mit Demo-Daten.

![Editor](bilder/editor.png)

Im Editor gibt es aufklappbare Bereiche:

| Bereich | Inhalt |
|---|---|
| ☀️ Solaranlagen | Name, Farbe, Leistung, Ertrag heute, Spitzenleistung |
| 🔋 Speicher | Ladestand, Leistung (ein Sensor mit Vorzeichen oder zwei getrennte), Kapazität |
| ⚡ Stromnetz | Netzleistung (ein Sensor mit Vorzeichen oder Bezug und Einspeisung getrennt) |
| 🔌 Große Verbraucher | z. B. Wallbox, Wärmepumpe |
| 🏠 Hausverbrauch | optional, sonst wird er berechnet |
| 🌐 Andere Server | Name, Adresse, Token, „Verbindung testen“ |

### Mehrere Häuser

Unter „Allgemein“ steht der Knopf **🏘️ + Weiteres Haus**. Beim ersten Klick wird alles Bisherige zu „Haus 1“, und ein zweites Haus kommt dazu. Über die farbigen Haus-Knöpfe wechselst du, welches Haus du bearbeitest. Pro Haus legst du Name, Farbe und einen **Standard-Server** fest – alle Anlagen dieses Hauses nehmen dann automatisch diesen Server.

In der Karte erscheinen oben Reiter: **Σ Alle Häuser** zeigt die Summe (Erzeugung, Verbrauch, Netz, Speicher) und je Haus eine Kachel; ein Tipp auf ein Haus öffnet seinen eigenen Energiefluss.

![Mehrere Häuser](bilder/haeuser.png)

### Andere Home-Assistant-Server

1. Im **anderen** Home Assistant am besten einen eigenen Benutzer ohne Adminrechte anlegen.
2. Als dieser Benutzer: **Profil → Sicherheit → Langlebige Zugriffstoken → Token erstellen**.
3. In der Karte unter „Andere Home-Assistant-Server“ Adresse und Token eintragen, „Verbindung testen“ drücken.
4. Bei einer Anlage oder einem Speicher „Von welchem Server?“ wählen – die Sensoren dieses Servers erscheinen dann in der Auswahl.

Hinweise:

- Die Verbindung läuft direkt aus dem Browser über die WebSocket-API. Der Server muss vom Gerät aus erreichbar sein, auf dem das Dashboard läuft (z. B. per VPN wie Tailscale oder über eine öffentliche Adresse).
- Wird dein Home Assistant über **https** aufgerufen, muss auch der andere Server **https** haben, sonst blockiert der Browser die Verbindung.
- Der Token steht in der Dashboard-Konfiguration. Jeder, der das Dashboard bearbeiten darf, kann ihn sehen – deshalb der eigene Benutzer ohne Adminrechte.
- Alternative ohne Token im Dashboard: die Integration [Remote Home-Assistant](https://github.com/custom-components/remote_homeassistant) holt die Sensoren als lokale Entitäten herüber; dann einfach „Dieses Home Assistant“ wählen.

## YAML (optional)

Ein Haus (alles direkt in der Karte) oder mehrere Häuser mit `houses:` – siehe weiter unten.

```yaml
type: custom:solar-zentrale-card
title: Energie
theme: dark            # dark | light | auto
servers:
  - id: zweit
    name: Zweithaus
    url: https://zweithaus.example.org:8123
    token: "eyJhbGciOi..."   # langlebiger Zugriffstoken
plants:
  - name: Dach Süd
    power: sensor.pv_dach_leistung
    energy_today: sensor.pv_dach_ertrag_heute
    peak: 9.8
    color: "#FFB300"
  - name: Halle
    server: zweit
    power: sensor.halle_pv_leistung
batteries:
  - name: Keller
    soc: sensor.speicher_ladestand
    power: sensor.speicher_leistung   # positiv = Entladen
    charge_positive: false            # true, wenn positiv = Laden
    capacity: 10
  - name: Garage
    soc: sensor.akku2_soc
    power_charge: sensor.akku2_laden
    power_discharge: sensor.akku2_entladen
grid:
  power: sensor.netz_leistung        # positiv = Bezug
  export_positive: false             # true, wenn positiv = Einspeisung
  # oder: power_import / power_export
home:
  power: sensor.hausverbrauch        # optional
consumers:
  - name: Wallbox
    power: sensor.wallbox_leistung
show_lists: true
```

Mehrere Häuser:

```yaml
type: custom:solar-zentrale-card
servers:
  - id: zweit
    name: Zweiter Server
    url: https://zweit.example.org:8123
    token: "eyJhbGciOi..."
houses:
  - name: Wohnhaus
    color: "#4FC3FF"
    plants: [{ name: Dach, power: sensor.pv_dach_leistung }]
    batteries: [{ name: Keller, soc: sensor.speicher_ladestand, power: sensor.speicher_leistung }]
    grid: { power: sensor.netz_leistung }
  - name: Werkstatt
    server: zweit          # Standard-Server für alles in diesem Haus
    plants: [{ name: Halle, power: sensor.halle_pv_leistung }]
    grid: { power: sensor.halle_netz }
start_view: 0            # optional: mit Haus 1 statt „Alle Häuser“ starten
```

Leistungen dürfen in W, kW oder MW kommen, Energie in Wh, kWh oder MWh – die Karte rechnet selbst um.

---

## English summary

**Solar-Zentrale** is a Lovelace card showing any number of solar plants, batteries and consumers in an animated power flow, groups them into **several homes** with a combined total view, optionally pulling sensors from **other Home Assistant instances** via the WebSocket API and a long-lived access token. Everything is configured in the visual card editor (add plants with one click, pick entities, choose colours, auto-detect sensors). Install via HACS as a custom repository of type *Dashboard*, then add the card “Solar-Zentrale”. The UI is available in German and English.

## Lizenz

MIT
