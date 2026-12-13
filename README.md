# ExLibris – Dein digitales Bücherregal (Android & iOS/Web PWA)

**ExLibris** ist eine moderne, komplett kostenlose Bücherregal-App im **Material 3 Expressive**-Design (mit Wellenlinien, organischen Formen und abgerundeten Icons), zweisprachig auf **Deutsch & Englisch**.

## Features
- **ISBN-Scanner:** Live-Kamera-Scan (EAN-13 / ISBN-13 / ISBN-10) inkl. **Stapel-Scan-Modus**, manueller ISBN-/Titelsuche sowie eigenem Buch-Formular.
- **Kostenlose Buch- & Autor-APIs:** Kaskadierter Abruf über die **Deutsche Nationalbibliothek (DNB SRU – CC0 1.0)**, **Google Books**, **Open Library** und **Wikipedia REST API** (Kurzbiografie zum Autor).
- **Prozedurale Buchrücken-Engine:** Realistische Buchrücken berechnet aus Seitenzahl (Dicke), Format (Höhe), Cover-Farbpalette, Einband-Texturen (Matt, Leinen, Leder mit Goldbünden, Glanz, Vintage) und eigenem **Buchrücken-Studio**.
- **3 Regal-Typen:**
  - *Wandregal* (1–40 Bücher)
  - *Bücherschrank* (40–200 Bücher)
  - *Bibliothekswand* (200–1.000+ Bücher, virtualisiert für butterweiches Scrollen – inkl. 500-Bücher-Stresstest-Button)
- **Regal-Werkstatt:** 7 Regal-Materialien, 6 Wandstile, Lichterkette, Buchstützen, 12 platzierbare Dekorationen (Pflanzen, Katze, Kerze, Lampe, Kaffeetasse, Globus, Sanduhr u. v. m.) und 5 Material-3-Farbthemes.
- **Freunde per User-Code:** Eigener User-Code (z. B. `EXL-7K9M`), Demo-Freunde (`EXL-LUNA`, `EXL-MILO`, `EXL-NORA`) sofort offline testbar + optionaler **Firebase Spark (0 €)** Cloud-Sync.

---

## Lokal starten
```bash
npm install
npm run dev
```

## Kostenlos als Web-App (für iPhone / iPad / Desktop) hosten
1. Repo auf GitHub pushen.
2. Kostenlos mit **Cloudflare Pages** oder **Vercel** verbinden (Build-Command: `npm run build`, Output-Ordner: `dist`).
3. Auf dem iPhone in Safari öffnen → **Teilen → Zum Home-Bildschirm** (installierbare PWA mit Kamera-ISBN-Scanner über HTTPS).

## Kostenlos als Android-App (`.apk`) bauen
- **Ohne Android Studio (automatisch & kostenlos):** Nach dem Push auf GitHub baut der mitgelieferte Workflow `.github/workflows/android-apk.yml` automatisch eine fertige `app-debug.apk`, die du unter *GitHub → Actions → Artifacts* herunterladen und direkt auf Android installieren kannst.
- **Lokal (mit Android Studio / JDK 17):**
  ```bash
  npm run build
  npx cap add android
  npx cap sync android
  npx cap open android
  ```

## Kostenlosen Firebase Spark Cloud-Sync aktivieren (optional, keine Kreditkarte)
1. In der [Firebase Console](https://console.firebase.google.com/) ein kostenloses Projekt (Spark Plan) erstellen.
2. **Authentication → Sign-in method → Anonymous** aktivieren.
3. **Firestore Database** erstellen und die Regeln aus `firestore.rules` übernehmen.
4. Eine **Web-App** im Projekt hinzufügen, `.env.example` nach `.env` kopieren und die 6 `VITE_FIREBASE_*`-Werte eintragen.
