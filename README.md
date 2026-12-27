# Muslim Prayers

Prayer times with adhan alarms, the full Quran (Uthmani + Indo-Pak script,
translations, recitation), a Qibla compass, duas and a tasbih counter —
in one offline app. No ads, no accounts, no tracking.

- **Website (PWA):** https://workplaceaetherom.github.io/muslimprayers/
- **Android app:** downloadable from the site's Download page
- **Current release:** v3.7.1 (web build v3.7.1-pwa29)

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` / `app.html` | the whole app (the website IS the app) |
| `app.js`, `data.js`, `duas.js`, … | app code and bundled content |
| `fqdata/` (16 files) | the complete Quran mushaf pages, offline |
| `fonts/` | Roboto (UI) + Arabic/Quran typefaces |
| `adhan/` | adhan recitations + verse-of-the-day audio |
| `assets/prophets/` | 25 prophet story tiles |
| `icons/` | PWA icons (192 / 512 / maskable) |
| `sw.js` | service worker — enables full offline use |
| `manifest.json` | makes the site installable as an app |

## Run it locally

Any static server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Deploy changes

Upload the contents of this folder to the `main` branch of the
`muslimprayers` repository — GitHub Pages serves it automatically.
See `README-DEPLOY.txt` for step-by-step instructions.

## License / credits

Arabic typefaces and audio carry their own licenses (`fonts/*-LICENSE.txt`).
Prayer-time computation happens entirely on-device.
