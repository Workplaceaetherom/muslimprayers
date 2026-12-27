MUSLIM PRAYERS — v3.8 (build 10545, webapp 3.7.4 build 11504) — THE FINAL DEPLOY GUIDE
======================================================================================
The 404 is dead. This version removes the last manual step that kept
failing: there is NO GitHub Release to publish anymore. The APK is now a
SMALL FILE (23.8 MB) that uploads to the repo exactly like every other
file — and the Download button points at YOUR WEBSITE itself.

WHY IT USED TO 404 (so you never have to think about it again)
--------------------------------------------------------------
The old APK was 85 MB. GitHub's normal web upload refuses any file over
25 MB, so the old Download buttons pointed at a "GitHub Release" that
had to be published by hand — it never was, so every button opened
GitHub's 404 page. v3.8 fixes this properly:

  - the 604 printed mushaf pages (56 MB) left the APK. They stream from
    your website the first time a Quran page is opened, and the new
    "Make it fully offline" card (More -> The app) downloads all of
    them onto the phone in one tap — after that the printed mushaf
    reads fully offline, forever (stored in the app's own storage).
  - the full Quran TEXT never left the app: text mode is offline in
    every build, always. All alarms, duas, tasbih, hadith, trackers
    are inside the APK exactly as before.
  - four of the six adhan sounds were re-encoded to 96 kbps mono
    (identical lengths, all six alarm sounds still selectable).
  - result: 23.8 MB — under the 25 MB limit — so it is just a file.

  - versionCode 10545, same signing key as every build: it installs as
    a clean update over the old 85 MB v3.7 on any phone (settings,
    favorites and data carry over, and the app gets 60 MB smaller).


UPLOAD EVERYTHING — EXACTLY 2 DRAGS (GitHub drops >100 files per commit)
------------------------------------------------------------------------
The complete package is 120 files. The APK (muslim-prayers-v3.8.apk) is
one of them now — nothing extra to publish, nothing that can 404.

  DRAG 1 (77 files): at the repo ROOT click "Add file" -> "Upload
      files" -> select EVERYTHING in this folder EXCEPT the assets
      folder and the fqdata folder (all root files + the adhan, fonts
      and icons folders + the APK) -> "Commit changes".
      If .nojekyll does not upload: repo -> "Add file" -> "Create new
      file" -> type .nojekyll as the name, leave it empty -> Commit.

  DRAG 2 (43 files): at the repo ROOT again "Add file" -> "Upload
      files" -> this time drag ONLY the assets folder and the fqdata
      folder -> "Commit changes".

  Wait 1-2 minutes after each commit. The site updates by itself.


PROOF IT WORKED — 60 SECONDS
----------------------------
1. Open https://workplaceaetherom.github.io/muslimprayers/
2. More -> The app -> Settings -> About
   IT MUST SAY: "3.7.4 (build 11504)"  (old versions say 3.7.3 or older)
3. THE OLD 404, FIXED: More -> The app -> Install App -> Download the
   APK (or open /download.html) — a 23.8 MB download must start
   straight from your own website. No Release, no GitHub 404 page.
4. THE OFFLINE PACK: More -> The app -> "Make it fully offline" ->
   "Download all 604 pages" — a progress bar fills (about 72 MB, use
   Wi-Fi), then the card says "All 604 mushaf pages are on this
   phone". Afterwards the printed mushaf reads with the internet OFF.
5. The v3.7.4 RAKAT GUIDE FIXES are all there: the "2 before Zuhr"
   count blunder is gone (the optional sunnahs now correctly read
   "4 before Asr · 4 before Isha"), "Open Quran 4:103" opens An-Nisa
   ON verse 103 with a flash (the surah picker used to keep the old
   name), the Rakat Guide page is rebuilt — the kinds are real
   tappable rows, the five prayers are proportional unit-bar rows
   with an optional-units switch, every prayer opens Rakats / Why /
   Dua / How tabs, and the global search's prayer results now open
   the actual prayer card. The v3.7.2 fixes (Quran & Science, Hajj &
   Umrah, the Feature demo) are all still there too.
6. Still seeing the old site? Hard-refresh (Ctrl+Shift+R) or wait a
   minute — Pages takes a moment after each commit.


IF THE APK BUTTON EVER SAYS 404 AGAIN
-------------------------------------
It can only mean one thing: muslim-prayers-v3.8.apk is not in the repo
root (it goes with DRAG 1 above). Check the repo file list — the file
must sit next to index.html. Re-upload just that one file and the
button works within a minute. Nothing else can break it — the button
no longer depends on GitHub Releases at all.


THE OLD 85 MB APK
-----------------
Do not upload it anywhere. v3.8 replaces it completely (same key, so
it updates over it on phones). If you ever want the big all-inside
build for something special, it is the file
OLD-muslim-prayers-v3.7-85MB-replaced-by-v3.8.apk — but the website
and every button now ship the small one.


SERVICE WORKER NOTE
-------------------
This build is v3.7.3-pwa33. Everyone who already opened the app gets
the new version automatically on their next launch — the service
worker updates itself. Nobody has to reinstall anything.


FILE-COUNT CHECK (if you ever want to verify)
---------------------------------------------
The complete site + APK is 120 files. Repo -> "Go to file" -> type
fqd -> you must see fqd-0.js ... fqd-15.js (16 files). If any are
missing, repeat DRAG 2. The APK must appear in the root file list
next to index.html.
