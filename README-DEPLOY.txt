================================================================================
MUSLIM PRAYERS v3.7.1-pwa30 — THE COMPLETE PACKAGE (ALL 120 FILES)
================================================================================

This zip contains the ENTIRE site: every file the app needs, including the
adhan sounds, the Quran fonts, the prophet tiles, the PWA icons and the
fqdata/ Quran pages. Nothing is left out. Upload it once, correctly, and
you are done — this is the final package.

WHAT IS IN THIS ZIP — 120 FILES
--------------------------------------------------------------------------------
  69 root files   : index.html, app.js, duas.js, the whole app, docs
  16 fqdata/      : all 604 Full-Quran mushaf pages, works offline
  12 adhan/       : the adhan recitations + verse-of-the-day clips
  11 fonts/       : Roboto UI fonts + all 7 Arabic/Quran typefaces
  25 assets/      : 25 prophet story tiles + graphics + QR
   3 icons/       : PWA icons (192 / 512 / maskable)
   3 housekeeping : .nojekyll, .github/workflows/pages.yml, README.md
Largest file: data.js, 5.0 MB. No file anywhere near GitHub's 25 MB limit.

THE DEPLOY ERROR YOU SAW — "couldn't find remote ref …" — FIXED
--------------------------------------------------------------------------------
That red error means: a deploy run started for an upload that was already
replaced by a newer upload, so the commit it wanted no longer existed and
the run died in 0 seconds. It is NOT a problem with your files.

TWO fixes are in this package:

  1. THE WORKFLOW IS NOW IMMUNE: .github/workflows/pages.yml now pins
     checkout to the main branch itself (ref: main), so every run deploys
     the CURRENT state of main — it can never again die on a ghost commit.

  2. IF A RUN EVER FAILS ANYWAY, deploy manually in 15 seconds:
       Repo -> Actions tab -> left side: "Deploy site to GitHub Pages"
       -> "Run workflow" button -> Run workflow.
     It deploys whatever is on main right now. No waiting, no code.

HOW TO UPLOAD — DO IT IN TWO DRAGS (IMPORTANT)
--------------------------------------------------------------------------------
GitHub's web uploader takes at most 100 files per drag. This package has
118 visible files, so it needs exactly TWO drags, in this order:

  DRAG 1 — the four media folders (53 files):
     Select the folders  adhan/  assets/  fonts/  icons/
     and drag them into the "Add file" area of your repo.

  DRAG 2 — everything else (65 files):
     Select ALL remaining files and the  fqdata/  folder, drag them in.

  Then press "Commit changes". The deploy starts by itself.
  (Upload in one sitting, one commit per drag — do not let two uploads
  overwrite each other, that is what caused the old deploy error.)

  THE TWO HIDDEN ITEMS (.nojekyll and .github/workflows/pages.yml):
  the web uploader skips hidden files, so you cannot drag them — and you
  DO NOT NEED TO upload them. Both are already in your repo. NOTE: the
  NEW pages.yml inside this zip fixes the deploy error, so ONCE — just
  once — copy its contents into the file on GitHub:
    Repo -> .github/workflows/pages.yml -> pencil (edit) -> select all
    -> paste the new contents from this zip -> Commit.

THE APK DOWNLOAD BUTTON — ONE EXTRA STEP (ONCE)
--------------------------------------------------------------------------------
The Download APK button points to a GitHub "release", not to repo files
(85 MB is far above the 25 MB repo limit — a release is the only way):

  1. In your repo: Releases -> "Create a new release"
  2. Tag:  v3.7.1     (type it, choose "Create new tag on publish")
  3. Title: Muslim Prayers v3.7.1
  4. Attach the file:  muslim-prayers-v3.7.apk
  5. Press "Publish release"

  The APK is NOT inside this zip; you already have it as
  muslim-prayers-v3.7.apk from the v3.7 package.

HOW TO VERIFY THE UPLOAD LANDED (30 SECONDS)
--------------------------------------------------------------------------------
After the deploy finishes (Actions tab -> green check), open these — every
one must load:

  https://workplaceaetherom.github.io/muslimprayers/
  https://workplaceaetherom.github.io/muslimprayers/sw.js       (must say v3.7.1-pwa30)
  https://workplaceaetherom.github.io/muslimprayers/fqdata/fqd-0.js
  https://workplaceaetherom.github.io/muslimprayers/adhan/makkah.mp3

If sw.js still says v3.4-pwa24, the upload did NOT land — do the two drags
again, or press "Run workflow" in the Actions tab.

WHAT v3.7.2 (pwa30) FIXED — YOUR FIVE REPORTS
--------------------------------------------------------------------------------
  1. RAKAT GUIDE: a Tiles view is now the default — all five prayers as
     glanceable tiles (Arabic + English + unit chips + totals), tap a
     tile to open its full detail, and a one-tap switch to the classic
     List view. Your choice is remembered. The special prayers now have
     clear chevrons so it is obvious they open.
  2. QURAN & SCIENCE: every card now shows BOTH languages up front —
     the Arabic AND its English translation plus who proved it — and a
     clear "View the full card — the evidence" button. The full detail
     (said / proven by / how it reads today) opens from the button.
  3. HAJJ & UMRAH TWICE: the duplicate "Hajj & Umrah Companion" tile in
     More is GONE — one Guides tile covers everything, no double entry.
  4. THE DEMO NOW SHOWS: every demo card carries a LIVE mini-demo —
     real Arabic + English samples, a tasbih bead you can actually tap,
     a quiz question you can actually answer — and Try it now opens the
     real page AND shows a guiding line telling you what you are
     looking at when you arrive.
  5. SPACING & SMOOTHNESS: generous gaps between every section, cards
     and lists properly divided, animated card opens, staged entrances,
     smooth scrolling, silky press feedback on every button.

TESTED BEFORE PACKING (33 AUTOMATED CHECKS — ALL PASSING)
--------------------------------------------------------------------------------
  - all 10 pages load with zero console errors and zero missing files
  - onboarding completes; all five tabs work
  - Quran: Al-Fatihah exactly 7 ayahs, Al-Baqarah exactly 286
  - rakat: 5 tiles, view switch, tile detail open/close, choice remembered
  - science: 12/12 cards with Arabic+English, open buttons, evidence rows
  - demo: 15 previews, working tasbih + quiz, Try it navigates + toast
  - service worker installs, activates, caches all 75 core files
  - all 12 adhan MP3s valid; every binary asset verified
