# Daily – Tracker App

Eine kleine Web-App zum täglichen Abhaken deiner Aufgaben mit Monatsübersicht.

## Auf Netlify veröffentlichen (ohne Programmierkenntnisse)

1. Gehe zu [app.netlify.com](https://app.netlify.com) und erstelle ein kostenloses Konto (z.B. mit GitHub, GitLab oder E-Mail).
2. Auf der Startseite ("Sites") siehst du einen Bereich, in den du Dateien per Drag & Drop ziehen kannst ("Deploy manually" / "Drag and drop your site output folder here").
3. **Wichtig:** Du musst NICHT den ganzen Ordner hochladen, sondern erst den Build-Schritt ausführen (siehe unten), und dann nur den entstandenen `dist`-Ordner hochladen.

### Build-Schritt (einmalig nötig)

Da Netlify aus dem Quellcode eine fertige Webseite erstellen muss, gibt es zwei Wege:

**Variante A – Netlify baut automatisch (empfohlen):**
1. Lade dieses Projekt als ZIP herunter und entpacke es.
2. Lade den Ordner zu GitHub hoch (neues Repository erstellen, Dateien hochladen).
3. Auf Netlify: "Add new site" → "Import an existing project" → GitHub-Repository auswählen.
4. Netlify erkennt automatisch die Einstellungen aus `netlify.toml` (Build-Befehl `npm run build`, Ordner `dist`).
5. Klicke auf "Deploy site". Nach 1-2 Minuten ist die App online.

**Variante B – Selbst bauen und hochladen:**
Falls du Node.js auf deinem Computer installiert hast:
```
npm install
npm run build
```
Das erstellt einen Ordner `dist`. Diesen Ordner per Drag & Drop auf Netlify ziehen (Bereich "Deploy manually").

## Auf dem iPhone als App-Symbol speichern

1. Öffne die Netlify-URL (z.B. `https://dein-projekt.netlify.app`) in **Safari** auf dem iPhone.
2. Tippe auf das **Teilen-Symbol** (Quadrat mit Pfeil nach oben).
3. Wähle **"Zum Home-Bildschirm"**.
4. Bestätige mit "Hinzufügen".

Die App öffnet sich danach im Vollbildmodus (ohne Browserleiste) und verhält sich wie eine normale App.

## Daten-Speicherung

Deine Häkchen werden im `localStorage` deines Browsers/Geräts gespeichert. Das heisst:
- Die Daten bleiben erhalten, solange du den Browserverlauf/-daten nicht löschst.
- Die Daten sind **gerätespezifisch** – auf einem anderen Gerät (z.B. iPad) startest du mit einer leeren Liste.

## Eigene Domain (optional)

In den Netlify-Einstellungen unter "Domain settings" kannst du eine eigene Domain verbinden oder den `netlify.app`-Namen anpassen.
