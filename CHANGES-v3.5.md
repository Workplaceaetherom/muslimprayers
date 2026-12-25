# Muslim Prayers v3.5 — THE EVERYTHING-INSIDE RELEASE

Every report from this round was reproduced first, then fixed, then
re-verified: 18/18 (v3.5 suite) + 19/19 (v3.4 regression) + 33/34
(v3.3 deep regression — the one "fail" is this sandbox blocking the
external mosque-map API, which the app handles and the native bridge
owns on the phone) + 10/10 (APK-simulation with the live NoorBridge
mock) — plus a boot of the whole webapp from `file://` exactly as the
APK WebView loads it. Zero JavaScript errors.

## 1. The Duas of the Prophets portraits — now INSIDE the app, forever
THE bug: "if i downloaded the apk the duas of prophets the images of
icons are not showing in apk". The portraits were 25 webp files under
`assets/prophets/` — files the site serves fine, but the APK build
never shipped, so every portrait was a broken image after installing.

THE fix is the strongest possible one: **the 25 portraits are baked
into duas.js itself as data URIs** (base64, ~1.1 MB). No file to
fetch, no path to resolve, no network, no service worker — they are
literally part of the code, so they render in the APK, offline, in a
plane, on the site, in every view: the prophets grid, the list view
with the gold-ringed circles, every prophet's page head, AND the
Prophets timeline (which shares the same data). Verified with every
remote request blocked: 25/25 portraits still render.

And "everything should be already in apk so it will never fail to
load": the app icons referenced by the pages and every Arabic font the
text uses (Amiri, QPC Hafs, Scheherazade New, Indo-Pak Nastaleeq, the
lot) are verified present inside the APK — every build re-checks them
and refuses to build if one is missing.

## 2. Settings — the unused "Arabic voices · Explanation voices" thing is GONE
"if we are not using arabic voices explaination voices thing remove
that thing" — removed. The row, its button, its handler, its summary
code and the whole picker function behind it. The app never used a
picked Arabic TTS explanation voice: its voices are the REAL Quran
reciters and the real translation voices (Settings → Reciter and
Translation voice, unchanged). The one picker that stays is
**Learn-to-read voice** — that one is real (it chooses the reciter who
teaches the Learn-to-read page, with previews), retitled plainly and
still shared with the Learn page.

## 3. The More hub — properly divided, organised sections
"in more section things are not organized organize it properly give
proper divided sections and organized way" — the hub is now **seven
labelled section cards**: Guides · Seasons & special days · Learn ·
The library · Quran tools · Prayer tools · The app. Each group is its
own bordered card with a header (an icon chip, the section's name, and
a one-line "what this group is for") and its tiles inside — nothing
floats loose on the page. Hajj & Umrah moved into Guides where it
belongs; Full Quran leads the Quran tools; all 18 tiles were tapped
one by one and every one opens its page.

(A find along the way: the first attempt used a `<header>` tag for
the section headers — the app's global top-bar `header {}` CSS rule
hijacked it into a fixed white-on-gradient bar flying over the page.
Now a plain div; geometry re-measured.)

## 4. The ﷺ honorific — true calligraphy, everywhere
Bold Latin text has no real Arabic bold face, so every platform
*synthesises* bold over the ﷺ ligature and smears it into a blob
(the "garbled glyph" on the Seerah tile). Every place the ligature
appears in bold UI — the More tiles, the page headers, the duas
honorifics and labels, the timeline era chips — now renders it through
one `.saw` span: Scheherazade New (bundled in the APK and on the site,
works offline) at its natural weight 400 and 1.3em. A/B-verified
against Amiri at three sizes; stroke-by-stroke legible. The body font
stack also gained Amiri as its Arabic fallback, so any stray Arabic
character in body text gets real calligraphy instead of a dice-roll.

## Verified
- Prophet portraits: 25/25 inline + decoded in grid, list, detail page
  and timeline — online AND with every external request blocked.
- Settings: the explanation-voices row is gone (button, sub, text);
  Reciter, Translation voice and the Learn-to-read picker all work.
- More hub: 7 section cards, 7 headers with icon+name+purpose, 18
  tiles, 18/18 navigate, offline render too.
- Ligature: ScheherazadeNew 400 confirmed in computed styles on every
  surface; visual pass clean.
- Full regressions: tasbih search + tile navigation, khutbah list,
  preview stop on sheet close, volume-key honesty, back stack, quiz,
  tajweed colours, share card, tafsir language, seasons' dual dates,
  rail geometry — all still green. Zero JS errors.
- The APK: v2+v3 signatures verified with the SAME sideload key as
  every build before it (it installs over your current app as an
  update, nothing lost); resources.arsc stored and 4-byte aligned;
  contents re-inspected after signing (duas.js carries the 25 data
  URIs, icons and fonts all present, version string 3.5 build 11300).

## How to install the new APK
`muslim-prayers-v3.5.apk` — open it on your phone and install; it
updates your current app in place (same signature). No uninstall,
nothing lost.

## How to upload the site
**Easiest — the update zip (small):** drag-drop the extracted files
into the GitHub "Add file → Upload files" page. Then hard-refresh
(Ctrl+Shift+R).

**Or the complete zip:** the whole site including .github/workflows
and the APK.

## Verify it landed
Settings → About shows **3.5 (build 11300)**. Duas → Prophets: all 25
portraits show (also in airplane mode). Settings → Prayer alarms: no
"Explanation voices" row anywhere. More: seven titled section cards.
The Seerah tile's ﷺ reads as clean calligraphy.
