================================================================================
MUSLIM PRAYERS v3.7.5 — THE AUDIT-FIX DEPLOY PACKAGE (29 December 2026)
================================================================================

WHAT CHANGED vs THE LIVE SITE (the full audit-fix pass)
--------------------------------------------------------------------------------
P0  Privacy claims rewritten to match reality ("No data collected" is GONE —
    the mosque search now CONSENTS first and says exactly what is sent).
P0  No location permission prompt on page load any more — the welcome flow
    explains, THEN asks (or you pick a city). Silent refresh only if the
    permission was already granted.
P0  Platform-honest alarms: a banner in Settings → Prayer Alarms says
    exactly what happens on THIS device (browser tab / installed PWA /
    iPhone / Android app). Widgets page says clearly: launcher widgets are
    Android-app-only; the web gets the Glance display.
P0  Standalone legal pages with version, date and change history:
    privacy.html · terms.html · credits.html (all in the sitemap, linked
    from the footer and Settings).
P0  Meta CSP allow-listing ONLY the real hosts + referrer policy + no-cors
    responses never cached + mosque website links URL-validated + external
    links open with noopener.
P1  Asr reads "Majority/Hanafi (shadow factor)", the active high-latitude
    rule is NAMED (not "AUTOMATIC —"), method angles shown in the picker,
    a one-time local-convention suggestion by region, rounding disclosed.
P1  Loading/empty states; a real bug FOUND AND FIXED by the audit tests:
    next-day Fajr printed "6:02 PM" instead of AM.
P1  Zakat: nisab basis picker (silver/gold), amounts NOT stored by default,
    full "not a fatwa, not financial advice" wording.
P1  Backup export/import + a reset that lists exactly what it deletes.
P1  Content honesty: 99 Names weak-list note, Quran & Science reframed as
    history of interpretation, Inventions "earliest surviving" precision,
    events labelled "calculated estimate (est.)".
P2  OSM usage policy respected (rounded coordinates, no live Nominatim
    autocomplete, 429 back-off, ODbL attribution), lang/dir on Arabic,
    Juzu→Juz + Sahoor→Suhoor spelling, real robots.txt/sitemap/README/
    workflow fix (branches: [main]), security.txt, golden-time test suite
    (7 cities vs AlAdhan — all rule-independent times within 3 minutes).

VERSION MARKER: Settings → About must say "v3.7.5 (build 11506)".
If it says anything older, the upload never landed. (This build also carries the v3.7.4 Rakat Guide rebuild — More → Rakat Guide shows 17/12/3 in one banner and every prayer opens its own page.)

DEPLOY — TWO WAYS
--------------------------------------------------------------------------------
A) IF THE SITE ALREADY HAS THE ASSET FOLDERS (adhan/, assets/, fonts/,
   fqdata/, icons/ — it does, verified on the live site):
   Drag the contents of the UPDATE zip (root files, ~58 incl. the
   site-hosted APK) in ONE drag onto
   https://github.com/workplaceaetherom/muslimprayers → Commit. Done.

B) FULL UPLOAD (fresh repo or git): use the FULL zip — 123 files.
   The GitHub WEB uploader refuses more than 100 files per drag, so either
   drag it in TWO batches (the five asset folders first, then everything
   else) or use git:
     git clone https://github.com/workplaceaetherom/muslimprayers
     copy the zip's files over, then: git add -A && git commit -m v3.7.2
     && git push

AFTER DEPLOYING — VERIFY (2 minutes)
--------------------------------------------------------------------------------
 1. Open the site; Settings → About shows "v3.7.5 (build 11506)".
 2. Clear the browser's site data → reload: the FIRST thing you see is the
    welcome screen, NOT a location permission.
 3. Mosques tab: a consent card appears before any search; after agreeing,
    mosques load and the request URL contains 3-decimal coordinates.
 4. Settings → Prayer Alarms: the honesty banner describes your device.
 5. /privacy.html, /terms.html, /credits.html open with 29 Dec 2026 dates.
 6. The Download APK button works from the site itself (muslim-prayers-v3.8.apk
    is part of this upload — 23 MB, under the web-upload limit).
 6. Phone in airplane mode (installed PWA): times, Quran text and duas
    still work.

THE APK is unchanged and stays in GitHub Releases (tag v3.7.1) — no action.
================================================================================
