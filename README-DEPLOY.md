# Muslim Prayers v3.8.1 — THE ADHAN-ALARMS RELEASE

## What was wrong with your adhan alarms (the real causes, all found and fixed)

1. **The media folders were never uploaded to the site.** `adhan/`, `fonts/`,
   `icons/`, `assets/` and `fqdata/` were all missing from the live GitHub Pages
   deploy — every adhan mp3 was a 404. The web alarm tried to play
   `adhan/nafees.mp3`, the file did not exist on the server, and the alarm
   rang with **no sound**.
2. **One 404 killed the whole service worker.** The old `sw.js` used
   `cache.addAll()` for ~77 files — when ONE file 404s, the entire install
   aborts. Your service worker never installed, so there were no
   notifications, no offline shell, and no audio cache. Fixed: the install now
   caches every file on its own and can never fail completely.
3. **The web scheduler could skip a prayer minute.** `prevPrayer()` measured
   time to the minute while the fire window is 60 seconds — a prayer starting
   seconds into a minute could be missed entirely. Fixed (both now use
   seconds precision).
4. **The Test button was silent on the web.** It showed the banner but never
   called the web adhan player, so testing looked broken even when the real
   alarm would have rung. The Test button and the snooze re-ring now play the
   real adhan file.
5. **No safety net.** If the adhan file cannot play (missing, offline-first
   load, autoplay block), a gentle three-tone chime now always sounds, with a
   toast explaining why.

## Also fixed while aggressively testing

- **Fake 12:00 Fajr/Isha in the polar day** (Tromsø June): a null-arithmetic
  leak in the high-latitude rule placed prayers at solar noon. Nulls stay
  nulls now — 1,496 engine tests pass, including 1,074 reference comparisons
  against the Batoul `adhan` library across 10 cities, 4 methods, both Asr
  schools and 3 seasons.
- **NEXT ALARMS vanished** after changing any alarm toggle in the sheet.
- **Double-fire guard**: reloading the page inside a prayer minute no longer
  rings the same prayer twice.
- **The printed mushaf pages** (`fqdata/`, 16 bundles, 604 Madani pages) are
  now included, so page mode reads offline after first view.
- **Missing fonts restored** (Scheherazade New for the Indo-Pak text, Roboto
  for the UI) and all 25 prophet calligraphy tiles.
- Install page: the APK button now targets `muslim-prayers-v3.8.1.apk`
  (upload your APK with that exact name, see below).

## How to deploy (drag and drop, ~10 minutes)

1. Go to **github.com/workplaceaetherom/muslimprayers** (make sure you are
   signed in).
2. Open the repository file list. For each file and folder in THIS zip that
   does not exist in the repo yet, upload it. The folders matter:
   - `adhan/` (12 mp3) · `fonts/` (10 files) · `icons/` (3 png)
   - `assets/prophets/` (25 webp) · `fqdata/` (16 js bundles, ~95 MB —
     GitHub's browser upload accepts files up to 25 MB each, every bundle is
     about 6 MB so all of them are fine)
   - `.github/workflows/` (optional, only if you deploy via Actions)
3. **Commit** every changed file with the message `v3.8.1 — adhan alarms fix`.
   GitHub Pages deploys within 1–2 minutes.
4. Verify the fix landed (do this before telling anyone):
   - Open the site → Settings → About → it must say **3.8.1 (build 11508)**.
   - Settings → Prayer alarms → **Test** → you must HEAR the adhan.
   - The adhan files must return 200:
     `https://workplaceaetherom.github.io/muslimprayers/adhan/nafees.mp3`
     (open that URL directly — it should play, not 404).
5. Every returning visitor's browser sees the new service worker version,
   updates itself and reloads once — nobody needs to clear anything manually.

### The Android APK (optional but recommended)

If you build APKs: name the new one `muslim-prayers-v3.8.1.apk` and upload it
beside `index.html` in the same commit — the Install page's button points at
that exact name. The APK's own alarms are native and were not broken by the
web gap, but its bundled web layer is old until you ship a new one.

## What is in this zip (every file the site needs — nothing missing)

- The app itself: `index.html`, `app.html`, all 24 JS files, `pwa.css`,
  `sw.js`, `manifest.json`
- Legal: `privacy.html`, `terms.html`, `credits.html`
- Redirect stubs: `prayer.html`, `quran.html`, `duas.html`, `qibla.html`,
  `tasbih.html`, `settings.html`
- `download.html`, `llms.txt`, `robots.txt`, `sitemap.xml`, `releases.json`,
  `qrcode.min.js`
- Media: `adhan/` · `fonts/` · `icons/` · `assets/` · `fqdata/`
- `.github/workflows/` (optional CI) · `.gitignore`

App version: **3.8.1 (build 11508)** · 30 December 2026.
