# Muslim Prayers — prayer times, Quran, Qibla

A non-commercial community app: prayer times with adhan, the full Quran
with translations and recitation, a Qibla compass, duas, tasbih, and a
zakat calculator. No ads, no accounts, no analytics.

The website IS the app: open the site root and you are in the app
(index.html ≡ app.html), installable as a PWA on any platform. The
Android APK adds native, always-on adhan alarms.

- Live site: https://workplaceaetherom.github.io/muslimprayers/
- Privacy: privacy.html · Terms: terms.html · Credits: credits.html
- Release feed: releases.json

## Deploy

Push to the `main` branch (or use the GitHub web uploader — under 100
files per drag, under 25 MB per file). The workflow in
`.github/workflows/pages.yml` publishes the site to GitHub Pages
automatically. `.nojekyll` must stay in the repo root.

## Version marker

Settings → About shows the running version. This build: **v3.7.5
(build 11506)**, 29 December 2026 — if the site shows an older number,
the upload never landed.
