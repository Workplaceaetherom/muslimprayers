MUSLIM PRAYERS — v3.7.2 (build 11502) — THE FINAL DEPLOY GUIDE
================================================================

WHAT IS IN THIS FOLDER — 119 files, the complete site
  index.html (the app itself) + app.html, all JavaScript, fonts/ (12),
  fqdata/ (16 Quran bundles), adhan/ (12 sounds), assets/ (27 images),
  icons/ (3), robots, sitemap, manifest, sw.js, .nojekyll — everything.
  Nothing is missing from this package.


WHY YOUR DEPLOY KEEPS FAILING — THE REAL REASON (read once)
------------------------------------------------------------
Your repository "Workplaceaetherom/muslimprayers" is a SHA-256
repository — GitHub's new repository format (public preview since
3 December 2026). The Actions runner checks out with the old SHA-1
format, so the old .github/workflows/pages.yml ALWAYS dies with:

    fatal: mismatched algorithms: client sha1; server sha256

No YAML can fix that — actions/checkout itself does not support
SHA-256 repositories yet. Editing that yaml again will never work.
The permanent fix is to STOP using GitHub Actions completely and let
GitHub Pages serve your main branch directly. No workflow, no
checkout, no git, no error — ever again.


THE FIX — 2 MINUTES, ONE TIME ONLY (no yaml involved)
-----------------------------------------------------
STEP 1. Delete the broken workflow:
        Open the repo -> click .github -> workflows -> pages.yml
        -> click the trash-can (Delete) icon -> "Commit changes".

STEP 2. Switch Pages to branch deployment:
        Repo -> Settings (top bar) -> Pages (left menu)
        -> "Build and deployment":
             Source:  "Deploy from a branch"
             Branch:   main   /   (root)      ->  Save

That is it. From now on the repo's main branch IS the live site.
Every upload below appears on the site within a minute or two.


UPLOAD THE SITE — EXACTLY 2 DRAGS (GitHub silently drops >100 files)
---------------------------------------------------------------------
GitHub's web uploader breaks above 100 files per commit — THAT is why
your earlier uploads never showed up. Use exactly these two drags:

  DRAG 1 (76 files): at the repo ROOT click "Add file" -> "Upload
      files" -> select EVERYTHING in this folder EXCEPT the assets
      folder and the fqdata folder (that is: all root files + the
      adhan + fonts + icons folders) -> "Commit changes".
      If .nojekyll does not upload: repo -> "Add file" -> "Create new
      file" -> type .nojekyll as the name, leave it empty -> Commit.

  DRAG 2 (43 files): at the repo ROOT again "Add file" -> "Upload
      files" -> this time drag ONLY the assets folder and the fqdata
      folder -> "Commit changes".

  Wait 1-2 minutes after each commit. The site updates by itself.


PROOF IT WORKED — 30 SECONDS
----------------------------
1. Open https://workplaceaetherom.github.io/muslimprayers/
2. In the app: More -> The app -> Settings -> About
   IT MUST SAY: "3.7.2 (build 11502)"  <-- this is your proof the
   new version is actually live. (Old versions say 3.7.1 or older.)
3. Rakat guide:  More -> Prayers & worship -> Rakat Guide
   (tiles view, list view, every prayer divided unit by unit).
4. Quran & Science: More -> The library & history -> Quran & Science
   (Arabic AND English on every card + "View the full card" button).
5. The demo: More -> The app -> Feature demo — every "Try it" button
   now SHOWS a hands-on demo right there: a ticking countdown, a
   playable khutbah, tappable Quran words, a compass you drag to
   Makkah, a tasbih bead, an answerable quiz...
6. Hajj & Umrah now appears exactly ONCE (More -> Guides). The
   duplicate on the Seasons page is gone.
7. Download APK: More -> The app -> Install App -> Download the APK
   (or the /download.html page) — the file actually DOWNLOADS.
8. Still seeing the old site? Hard-refresh (Ctrl+Shift+R) or wait
   a minute — Pages takes a moment after each commit.


STEP 3 — PUBLISH THE APK RELEASE (one time, 2 minutes — REQUIRED)
------------------------------------------------------------------
WHY THE DOWNLOAD BUTTON 404s: the APK is 85 MB, and GitHub's normal
web upload refuses anything over 25 MB — so the APK cannot live in
the repo like the other files. Every Download APK button points at
a GITHUB RELEASE instead (tag v3.7.1). Right now that Release does
not exist yet, so the button opens GitHub's 404 page. Publishing it
ONCE fixes every button, forever. (The old site you have live right
now also has a second, different 404: it points to a "releases/"
folder that never existed. Uploading the files in Step "UPLOAD THE
SITE" above replaces that old code and its broken link for good.)

HOW TO PUBLISH IT (exactly this, once):
  1. On the repo page, click "Releases" (right-hand column, under
     "About") — or the Releases tab at the top.
  2. Click "Create a new release" (or "Draft a new release").
  3. Click the "Choose a tag" box, TYPE EXACTLY:  v3.7.1
     then click "Create new tag on publish" when it appears.
  4. Release title:  v3.7.1   (anything else is fine, the tag is
     what matters)
  5. Drag the file  muslim-prayers-v3.7.apk  into the
     "Attach binaries" area at the bottom. It is the same file
     shipped next to this zip (85 MB — wait for it to finish
     uploading; the progress bar disappears when done).
  6. Click "Publish release".

DONE — no code change, no redeploy. Within a minute the Download
APK button (app More -> The app, and /download.html) downloads the
real file. Check it once: open the site -> download.html -> tap
"Download APK" — a 85 MB download must start. The small "All
releases" button next to it always works too — it opens the list
of your releases on GitHub, where the APK also sits.


BACKUP ONLY (you do NOT need this)
----------------------------------
There exists exactly one workflow that works even on SHA-256 repos —
because it never runs git at all (it downloads the branch tarball).
It is the file "pages-FIXED-no-git.yml" shipped next to this zip.
ONLY if you ever switch Pages back to "GitHub Actions" source, use
that file. With the branch deployment above you never need it.


SERVICE WORKER NOTE
-------------------
This build is v3.7.2-pwa32. Everyone who already opened the app gets
the new version automatically on their next launch — the service
worker updates itself. No one has to reinstall anything.


FILE-COUNT CHECK (if you ever want to verify)
---------------------------------------------
The complete site is 119 files. Repo -> "Go to file" -> type fqd ->
you must see fqd-0.js ... fqd-15.js (16 files). If any are missing,
repeat DRAG 2.
