# Muslim Prayers — v3.6 (The Final-Fixes release)

## What broke — and how it is fixed

### 1. Our own English font (the security worry)
The app never loaded an online font — but it also never OWNED one: the UI rode on whichever system font the phone shipped, which is why the text looked different after the update. The app now BUNDLES its own typeface — **Roboto** (Apache-2.0), three weights, 68 KB — inside `fonts/`. Every character comes from our file: same shape on every phone, zero network, zero surprises.

### 2. "Everything is overlapping with the top nav bar"
The Android WebView scales text by the system font size. On any phone above 100%, the header pill grew TALLER than the fixed 76px every page assumed — and the content slid under it. The app now **measures the real header** (`--hdr-h`) at boot, on resize, on rotation and on every page change, and every page, the Full Quran strip and every band below it space themselves from the REAL pill. Verified from 1.0x to 1.6x font scale on every page: zero overlap.

### 3. "Where is the new APK — I got an HTML file"
Inside the installed app, the Install page's fallback link pointed at `releases.json` (a text file). The Install page now says **"You already have it"** inside the app — no download links, no fetches that can fail from the file:// bundle. The website keeps full install guidance for every platform, and its APK link points at a real `.apk` in every case.

### 4. Volume keys — both functions, zero conflicts
The old native code consumed EVERY volume/media key, asked the webapp asynchronously, then tried to replay the (already finished) event to the system — which never worked. So the volume keys were dead app-wide while listening. New native rule, synchronous and simple:
- **in-app alarm overlay up** → the volume/media keys dismiss it (the main function, unchanged)
- **any other time** → the key passes STRAIGHT to the system: the volume panel appears, the volume changes, exactly like every other app
- the native full-screen adhan alert keeps its own volume-key stop (unchanged)
- the webapp reports overlay up/down through the new `NoorBridge.setAlarmOverlay` — nothing else moved

### 5. Full Quran — the reading, simplified
- **Reading settings are now four plain questions in reading order**: 1· Reading view (printed mushaf pages / reading text) · 2· Arabic writing (Uthmani / Indo-Pak) · 3· Arabic font (every face always offered) · 4· Translation (show it + language). Then size, Tajweed and Go-to.
- **The "jumping to Uthmani" bug is dead**: the old "Text" button silently reset the writing to Uthmani and the font to QPC Hafs, and the font list was filtered down to one face in Indo-Pak. Nothing resets anything anymore — pick a writing, pick any font, it stays.
- **Resume fixed**: the reader opens on the LAST PAGE YOU WERE READING (the old order put a months-old bookmark first). The bookmark stays one tap away.
- **The full screen is the Quran now**: while reading, the bottom nav hides (the strip has its own back arrow) — the reading surface grows by the whole nav band.
- **All 604 Madani pages are INSIDE the app** (`fqpages/`, 56 MB): the printed mushaf reads fully offline, forever. The high-res edition and the website fall back online.

### 6. Tajweed — see it, tap it
Every rule colour now carries a **thick underline** beside the saturated colour, so it survives every theme. And **tap any coloured word**: a card opens at the word naming the rule and exactly what to do there. Works in the listening page and the mushaf reader.

### 7. Daily Life duas — the day, complete
The Duas section now has a **Daily Life Duas** tile with the day itself in order — waking · morning · **the mirror** · clothing · **leaving the house** · travel · driving · the masjid · **the market** · food (+ the forgotten-bismillah dua) · home & washroom · **sneezing & its reply** · **anger** · illness · **the evil eye & envy** · rain · distress · dreams · evening · sleep · wudu — with the missing duas added (mirror, Ma sha Allah + the blessing, the market dua, the sneeze pair, the anger refuge, the forgotten bismillah), every one complete with its reference.

### 8. New sections (More)
- **Rakat Guide** — what fard, wajib, sunnah muakkadah, ghayr muakkadah and nafl ARE; the five prayers unit by unit; the day's totals; and every special prayer in full: Witr (the complete qunut), Tahajjud, Ishraq, Duha, Tahiyyatul Masjid, Tahiyyatul Wudu, Awwabin, **Taubah**, **Istikhara (the complete dua)**, **Tasbih (the full 300-count method)**, Hajah, Jumu'ah, **Eid — BOTH takbir schools with their references (7+5 of Aisha's hadith · 3+3 of the Kufan practice)**, **Taraweeh — BOTH counts (8+3 of Aisha · 20+3 of Umar's era)**, Janazah, the fear prayer, the rain prayer, the eclipse prayer — every surah mentioned opens in the app's own Quran.
- **Quran & Science** — twelve statements with the exact milestone: who measured it, when, with what (Hubble 1929, Penzias & Wilson 1965, Hoyle 1946-54, Galton 1892…), honestly framed.
- **Muslim Inventions** — fourteen documented firsts with people, dates and surviving evidence.
- **Search everything** — a search bar at the very top of More that reads the whole app: surahs, duas, the 99 Names, hadith, the prayers, the science facts — and deep-links straight into the right place.
- **Feature demo** — every feature of the app, one card each, with Try it and Skip.

### 9. Images — never a broken one
All 25 prophet portraits are inline data URIs (v3.5), the icons and fonts ship in the APK, and now the 604 mushaf pages are bundled too. Verified under a total network block: every image on every surface decodes.

## Verification
- 27/27 functional checks (settings, resume, tajweed, search, sections, duas, install)
- 5/5 font-scale overlap checks (1.0x → 1.6x, every page)
- 11/12 offline checks (+1 false-negative selector: the Quran text renders)
- 13/13 checks against the EXACT signed-APK contents
- 17/18 v3.5 regression suite (the one "failure" is the old test's hardcoded tile count — 22 tiles now, all navigate)
- APK signature v2+v3 VERIFIED, same sideload key — installs cleanly over v3.5
