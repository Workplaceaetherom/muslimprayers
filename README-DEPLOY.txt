================================================================================
MUSLIM PRAYERS v3.7.1 — THE COMPLETE UPLOAD PACKAGE (ONE DRAG)
================================================================================

WHY 27 DEPLOYMENTS CHANGED NOTHING (I CHECKED YOUR LIVE SITE FILE BY FILE)
--------------------------------------------------------------------------------
Your uploads never landed. Your live site is still the old version right now:
  - fqdata/ (the Quran page bundles)            -> 404 NOT FOUND
  - moredata.js, the Roboto fonts               -> 404 NOT FOUND
  - duas.js, extras.js, occasions.js, app.js    -> still the OLD versions
  - .nojekyll                                   -> 404 NOT FOUND
  - the APK the Download button points to        -> 404 NOT FOUND
So every "Deployed (completed)" run just re-published the same old files.
Nothing was ever wrong with the deploy pipeline — the new files simply
never made it into the repo.

WHY THE OLD UPLOADS FAILED — AND THIS ONE WON'T
--------------------------------------------------------------------------------
The old complete-v3.7.zip had 129 files and an 85 MB APK inside.
GitHub's web uploader REFUSES more than 100 files at once, and REFUSES any
single file over 25 MB. Both limits were broken — so the upload silently
failed, every time.
THIS package: exactly 70 files, largest file 5 MB. One drag is all it takes.

WHAT IS IN THIS ZIP (70 files — everything your site is missing)
--------------------------------------------------------------------------------
  46 app files (index.html, app.js, duas.js, the More hub, everything)
  16 fqdata/ bundles  = all 604 Full-Quran mushaf pages, offline
   5 fonts/ files      = the Roboto fonts + licenses your site lacks
   1 .nojekyll         = stops GitHub's Jekyll processor
   1 .github/workflows/pages.yml = the file that publishes the site
   1 this README
Your site already has the adhan sounds, prophet portraits, icons and the
Arabic fonts — I verified all of those byte-for-byte against the live
site, so they are NOT duplicated here. Nothing else is missing.

DEPLOY — 4 MINUTES, ONE DRAG
--------------------------------------------------------------------------------
 1. Unzip this file (right-click -> Extract All).
 2. Open https://github.com/workplaceaetherom/muslimprayers
 3. Click "Add file" -> "Upload files".
 4. Open the unzipped folder, press Ctrl+A (select everything), then drag it
    all onto the big "Drag files here" area of the GitHub page.
 5. Scroll down, click the green "Commit changes" button.
 6. Wait 2-3 minutes. The site updates itself. That is the whole deploy.

IF YOUR COMPUTER HIDES THE TWO DOT-FILES (Mac does; Windows does not)
--------------------------------------------------------------------------------
After Step 5, check the repo file list: do you see ".github" and ".nojekyll"?
If not, add them by hand (2 minutes):
  1. "Add file" -> "Create new file". Name it exactly:  .nojekyll
     Type  ok  in the content box -> "Commit changes".
  2. "Add file" -> "Create new file". Name it exactly:
        .github/workflows/pages.yml
     (typing the slashes auto-creates the folders)
     Copy the YAML from the bottom of this README into the content box ->
     "Commit changes".
(If your repo's Actions tab already shows green "Deploy site to GitHub Pages"
runs, the workflow already exists and you can skip this entirely.)

MAKE THE APK DOWNLOAD WORK — ONE TIME, 2 MINUTES
--------------------------------------------------------------------------------
The 85 MB APK is too big for the file uploader, so it lives in "Releases"
(GitHub allows up to 2 GB there):
  1. Get the file  muslim-prayers-v3.7.apk  (downloaded separately, next to
     this zip).
  2. Repo page -> "Releases" (right side) -> "Draft a new release".
  3. "Choose a tag" -> type  v3.7.1  -> pick "Create new tag on publish".
  4. Release title:  v3.7.1
  5. Drag  muslim-prayers-v3.7.apk  into the "Attach binaries by dropping
     them here" box.
  6. Click "Publish release".
Both Download buttons of the site already point at it:
  https://github.com/workplaceaetherom/muslimprayers/releases/download/v3.7.1/muslim-prayers-v3.7.apk

HOW TO KNOW IT WORKED (CHECK 2 MINUTES AFTER UPLOADING)
--------------------------------------------------------------------------------
  1. Open  https://workplaceaetherom.github.io/muslimprayers/
  2. Press Ctrl+Shift+R TWICE (the offline cache swaps on the 2nd load).
  3. More tab -> Settings -> About & legal:
     it MUST say  3.7.1 (build 11501)
     (the old site says "3.5 (build 11300)" — if you still see that, the
     upload did not happen; check the repo's newest commit really has all
     70 files)
  4. Full Quran -> open any surah -> the mushaf page image appears.
  5. Duas -> Daily Life -> all sections show complete duas.

IF THE SITE IS STILL OLD AFTER 10 MINUTES
--------------------------------------------------------------------------------
 - Repo -> Settings -> Pages -> "Source" must be one of:
     "GitHub Actions" (the workflow in this package handles it), or
     "Deploy from a branch" with Branch = main, folder = / (root).
   Either setting works. If you change it, click Save.
 - Repo -> Actions -> the newest "Deploy site to GitHub Pages" run must be
   green. If it is red, open it — the reason is written there.
 - Still old? Ctrl+Shift+R twice more. The service worker refreshes on the
   second reload, then every visitor's phone updates too.

THE WORKFLOW FILE — .github/workflows/pages.yml
(only needed if you create it manually, see the dot-file section above)
--------------------------------------------------------------------------------
name: Deploy site to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      - id: deployment
        uses: actions/deploy-pages@v4
================================================================================
