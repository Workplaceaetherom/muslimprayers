================================================================================
MUSLIM PRAYERS v3.8.0 — THE DEEPEST-AUDIT DEPLOY PACKAGE (29 December 2026)
================================================================================

WHAT CHANGED vs v3.7.5 (the deepest pass: UI/UX, functional correctness,
privacy, PWA behaviour, accessibility, failure states)
--------------------------------------------------------------------------------
P0  ACCESSIBILITY LAYER: one h1 (the header title), an sr-only h2 per page,
    h3 cards, h4 groups — no skipped heading levels. A "Skip to prayer
    times" link as the first focusable element. Tabular-numeral clocks and
    countdowns (no layout jitter). The countdown is LABELLED ("until
    adhan"); the adhan time is labelled too. Now/Next text flags beside
    the prayer rows — never colour alone. 44x44px minimum on the small
    icon buttons. Visible :focus-visible outline everywhere. Reduced-
    motion support for the compass. Taller line-height for Arabic and
    Nastaliq (no clipped diacritics). A visible close button on the
    glance display. Emoji in functional UI hidden from screen readers.
P0  SETTINGS RE-GROUPED (information-architecture bugs): the voices moved
    OUT of Prayer alarms into their own "Voices & playback" page; the
    background-play toggle moved OUT of Data & storage into the same page;
    Zakat sits under a labelled "Tools" group; Battery is now "Usage &
    reliability". The hub rows carry LIVE values (chosen reciter, method,
    Asr, location, alarms count, last-backup date) instead of dashes.
P0  METHOD PREVIEW (U33): changing the calculation method shows TODAY'S
    Fajr and Isha under the new method BEFORE anything is applied — with
    "Keep [current]" / "Switch to [new]" buttons. A fasting user can see
    what ISNA costs before committing.
P0  HIGH-LATITUDE BADGE TELLS THE TRUTH (F17): "In use today" when the
    rule actually moved Fajr/Isha, "Not needed today" when the sun reaches
    the angle (winter) — no more misleading "ACTIVE".
P0  PRAYER-ENGINE CORRECTNESS (audited and regression-tested):
    - Tehran & Jafari: Maghrib computed at 4.5 deg below the horizon (an
      angle after sunset), not the 0.833 deg setting sun.
    - Umm al-Qura: Isha = Maghrib + 90 min, +120 min during Ramadan (by
      the calculated Hijri calendar; the basis is documented in Settings).
    - Polar day / polar night (Tromso test): no more fabricated 05:00 —
      the uncalculatable times render as a dash with a "follow your local
      mosque" note; alarms are never armed for a time that does not exist.
P0  FACTORY RESET NEEDS TYPED CONFIRMATION (U43): type RESET to enable
    the button — one tap plus confirm was too weak for years of Hifz and
    Qada history.
P0  BACKUP IMPORT IS SCHEMA-VALIDATED (S12/S13): hostile or edited backup
    files can no longer inject weird keys, non-string values, or floods;
    invalid entries are skipped and reported.
P1  LAST-BACKUP LINE + STORAGE PERSISTENCE (U42/P5): the Data page shows
    the real last-export date, size and contents; exporting also requests
    persistent storage (survives browser eviction).
P1  WEB NOTIFICATION STATE VISIBLE (F26): a denied browser notification
    permission shows as "browser notifications blocked" in the hub and
    "notifications off" in the alarms summary — with fix instructions.
P1  iOS COMPASS PERMISSION (F39): a "Start compass" button requests the
    device-orientation permission from a tap (iOS 13+ requirement);
    the denied state points at the still-working true bearing + distance.
P1  MOSQUE DISTANCES km / mi (U67): a unit toggle on the Mosques page,
    remembered; the provider note says exactly what is sent, to whom,
    and when (location rounded to ~100 m, 3 km radius, OSM Overpass).
P1  MANUAL-CITY TIME-ZONE LABELS (F4/U1): the home header shows the
    weekday, full date, city and the zone the times follow — and when a
    manually picked city sits in a different zone it says "Tokyo · times
    in Europe/London"; the Location settings page explains the same.
P1  BATTERY LEVEL READOUT REMOVED FROM WEB (K10): the Battery Status API
    is a fingerprinting surface (Firefox removed it, Safari never shipped
    it); the Usage page keeps the honest usage facts + "what to change".
P1  ADHAN PICKER SIZES (U28): every adhan shows its file size ("full
    adhan · 2.9 MB, stored offline") — no anonymous "Makkah" label.
P2  ABOUT-TODAY moved behind a collapsible card (no documentation
    interrupting the home flow); events show weekday + "in N days" +
    "(est. +/- 1 day)"; the events disclaimer names the tabular calendar;
    "About today's content" now also explains HOW verse/hadith of the
    day are chosen; legal links read "Privacy Policy / Terms of Use /
    Credits & Data Sources" with rel="noopener noreferrer"; the Qibla
    copy explains calibration and the denied/no-sensor state; widget
    instructions split Android vs iPhone.

REGRESSION TESTS: the golden suite (7 cities vs AlAdhan, 3-min tolerance)
plus new audit tests (Tehran angle, Umm al-Qura Ramadan interval, Tromso
polar nulls, London sanity) — 14/14 PASS (node scripts/test-prayer-engine.js).

VERSION MARKER: Settings → About must say "v3.8.0 (build 11507)".
If it says anything older, the upload never landed.

DEPLOY — TWO WAYS
--------------------------------------------------------------------------------
A) IF THE SITE ALREADY HAS THE v3.7.5 ROOT FILES: drag the contents of
   the UPDATE zip (root files, ~59 incl. the site-hosted APK) in ONE drag
   onto https://github.com/workplaceaetherom/muslimprayers → Commit. Done.

B) FULL UPLOAD (fresh repo or git): use the FULL zip — 123 files.
   The GitHub WEB uploader refuses more than 100 files per drag, so either
   drag it in TWO batches (the five asset folders first, then everything
   else) or use git:
     git clone https://github.com/workplaceaetherom/muslimprayers
     copy the zip's files over, then: git add -A && git commit -m v3.8.0
     && git push

AFTER DEPLOYING — VERIFY (2 minutes)
--------------------------------------------------------------------------------
 1. Open the site; Settings → About shows "v3.8.0 (build 11507)".
 2. Home: the date line reads the weekday + full date; the countdown is
    labelled "until adhan"; the prayer rows carry Next/Now text flags.
 3. Settings: four group labels (Prayer / Quran & audio / App / Tools);
    a "Voices & playback" row opens its own page with the reciter,
    spoken translation and background-play controls.
 4. Settings → Prayer times: change the method — a PREVIEW card appears
    (Fajr/Isha old → new) and nothing changes until "Switch".
 5. Settings → Data & storage: the last-backup line; Reset asks you to
    TYPE RESET before the destructive button enables.
 6. Mosques: a km/mi toggle beside the search; the provider note names
    OpenStreetMap Overpass and the ~100 m rounding.
 7. TalkBack/VoiceOver spot check: headings are announced in order and
    the skip link is the first focusable element.
 8. Phone in airplane mode (installed PWA): times, Quran text and duas
    still work.

THE APK is unchanged in this release (muslim-prayers-v3.8.apk, 23 MB,
site-hosted) — the Android WebView keeps its current content; the audit
fixes here ship to the site/PWA first, exactly like the v3.7.5 release.
================================================================================
