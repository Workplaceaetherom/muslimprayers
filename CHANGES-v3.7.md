# Muslim Prayers — v3.7 (the Deploy-Fix release)

**Date:** 26 December 2026 · **APK:** `releases/muslim-prayers-v3.7.apk` · **versionCode 10544**

## Why this release exists

The previous package could never finish deploying, and nobody could tell why.
This release fixes the three real causes, and nothing else changed — every
v3.6 feature is exactly as it was.

## What was actually wrong

1. **The site package had too many files to upload.** GitHub's browser upload
   refuses more than 100 files per batch. The v3.6 package asked you to drag
   715 files — including 604 separate Quran page PNGs — so the upload could
   never complete. The live site stayed on v3.5 no matter what you did.
   **Fix:** the 604 Madani pages now ship as **16 bundled data files**
   (`fqdata/fqd-0.js` … `fqd-15.js`, ~4.5 MB each). The app loads exactly the
   one bundle that contains the page you open, the service worker caches it,
   and the pages read offline afterwards — the same images, no 604 uploads.
   The whole v3.7 update is **41 files — ONE drag-and-drop**.

2. **The download page linked to a file that was never in the package.**
   `releases.json` pointed at `releases/muslim-prayers-3.6.apk`, but no such
   file existed in any zip — a guaranteed 404 after every deploy.
   **Fix:** `releases/muslim-prayers-v3.7.apk` (85 MB, sha256 below) is in
   the package itself, and `download.html` + `releases.json` both point at it.

3. **The upload guide was stale.** `UPLOAD-STEPS.txt` still talked about
   "v2.46" zips that don't exist. **Fix:** rewritten for v3.7 with the exact
   file list and the honest GitHub limits.

## The APK itself — rebuilt and fully verified

- **Signed with all three schemes** — v1 (JAR), v2 and v3 — with the same
  personal sideload key as every build since v1.0
  (SHA-256 fingerprint `B9:16:AF:03:F5:E7:93:20:DC:47:44:E1:21:A2:FE:BF:F3:9D:75:A6:2C:22:A9:B5:8F:6C:A8:73:E3:8A:2F:C7`),
  so it installs as a normal update over any version you already have —
  favourites, dhikr counts and reading positions carry over.
- **Independently verified**, not just built: every signature verified
  against the reference implementation (apksigtool/apksigcopier — the same
  tooling that passes real Play-Store APKs), all 1,669 zip entries
  CRC-checked, every stored file byte-aligned exactly as Android requires,
  the dex checksummed, and the whole app booted headlessly from a `file://`
  tree exactly as the native shell loads it — onboarding, all five tabs,
  the Full Quran pages, and all eight Arabic/Latin typefaces load.
- **versionCode 10544, versionName 3.7** — a clean, honest upgrade.
- **The first-run screen finally shows its logo:** the onboarding screen's
  logo and the app icons now ship inside the APK itself (they were
  referenced but never bundled — the last of the broken-image reports).

## What did NOT change

Everything from v3.6: the local fonts (zero online fonts), the overlap fix,
the volume-key behaviour, the Quran reader (resume, four-step settings, full
screen), the Tajweed colours with tap-to-explain, the daily-life duas, the
Rakat guide, Quran & Science, the Muslim inventions, the history sections,
the global search, the feature demo, the khutbahs, the tasbih library — all
byte-identical to v3.6 unless listed above.

## File facts

| Item | Value |
|---|---|
| APK file | `releases/muslim-prayers-v3.7.apk` |
| APK size | 88,604,861 bytes (85 MB) |
| APK sha256 | `9830ce4c04c948beed7f8dd3bf122f291e7162a7432d17624c4d9e33aa231b9e` |
| Package | `com.noor.app` · versionCode 10544 · versionName 3.7 |
| Min / target Android | 7.0 (API 24) / 16 (API 36) |
| Web update to upload | 41 files (one batch) |
