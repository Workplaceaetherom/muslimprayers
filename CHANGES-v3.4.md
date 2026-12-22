# Muslim Prayers v3.4 — THE VOLUME & HONESTY RELEASE (the APK is rebuilt)

Every report from this round was reproduced first, then fixed, then
re-tested: 34/34 (v3.3 regression suite) + 19/19 (v3.4 suite) + 10/10
(APK-simulation suite, the full app booted with a live NoorBridge mock)
pass, zero JavaScript errors — AND the Android shell itself was
decompiled, patched, rebuilt and re-signed with the same sideload key.

## 1. Your volume buttons work again — while listening to ANYTHING
THE root cause was in the Android shell, not the web app:
MainActivity.dispatchKeyEvent ate EVERY volume/media key press in the
whole app (it returned "handled" unconditionally), so the media volume
never moved — while listening to the Quran, a khutbah, a dhikr, a
preview, anywhere. The patched shell now asks the app first and only
consumes the key when the app really handled it; otherwise the SAME key
is handed to the system and the volume changes exactly like every other
app on your phone. (Verified by decompiling the patched dex back out.)

## 2. The alarm closes on the volume button
Same patch, other half: __alarmVolumeKey now answers honestly — when
the alarm banner is up, a volume press dismisses it (stop the adhan,
close the banner) and the key is consumed; when nothing is ringing the
answer is "not mine" and the volume flows. The full-screen native alarm
already stopped on volume keys and still does.

## 3. The previews stop when you close the popup — X, veil tap, back
- Website/PWA path (the real bug): closing a sheet stopped the native
  bridge and the TTS, but NEVER Preview's own <audio> element — the
  adhan/lecture preview you just played kept sounding forever after the
  sheet closed. closeSheet now stops Preview too (both worlds, native
  bridge AND its own element).
- The Android shell's preview-stop was hardened as well (the prepared
  listener is cleared and the player is ALWAYS released, whatever state
  it was in when the stop landed).

## 4. The Friday khutbahs are visible — always, even offline
sermons.islamic.network (the UAE Awqaf khutbah archive) sends NO CORS
header — a browser fetch() from ANY site (and from the APK's file://
webview) could NEVER read the list, so the picker answered "needs
internet" forever, online or not. Three layers now:
1. Android: the list is read through the NATIVE http bridge (plain
   Java, no CORS) — always the live, fresh list;
2. the site: the web fetch still tries (works the day the API adds
   CORS);
3. BOTH: khutbahs.js ships a bundled snapshot of the 48 latest khutbahs
   INSIDE the app — the list is there on a plane, with data off, day
   one. The mp3s stream exactly as before.

## 5. The Tasbih Dhikr Library — the search works, and it's HONEST
- THE SEARCH: it died after the first tap because tasbihRender rebuilds
  the whole library (search box included) on every count/tap, while the
  input's handler was bound only once, to the first input element —
  every rebuilt input had no handler at all. The binding now lives
  inside the render itself, and the query survives re-renders.
- SEARCH RESULTS REPLACE THE TILES: with results on screen you see the
  RESULTS (with their section names), never the tiles stacked above.
  The back button clears the search and returns to the tiles.
- The search runs across EVERY section (it was limited to the section
  you were browsing).
- TAPPING A TILE opens that section ALONE — the tiles grid is removed,
  not stacked above; a single "All sections" back button returns to
  the tiles. The SAME for every tile (verified on After Salah,
  Forgiveness, Sleep and Quranic). Picking a dhikr keeps the section
  view. List view stays the one page it always was.

## 6. The APK and the website are now ONE build
The APK's bundled webapp was still the v2.43-era core (no More hub, no
guides, no tiles — the site had moved on). The new APK carries the FULL
v3.4 webapp (all pages, all fixes above, byte-identical to the site),
and the PWA web-reminder scheduler stands down when the native bridge
is present (no double alarm: the native alarms own prayer time).

## Verified in the browser and the APK simulation
Phone + desktop widths: every v3.3 check still green (rail geometry,
window morph, dua emblem, gold ink, circles, tajweed colours, share
card, complete guide duas, back stack, seasons' both dates, quiz, the
searches) + the 19 new v3.4 checks + the 10 APK-simulation checks (a
mock NoorBridge injected before app.js: native preview start/stop, the
khutbah list through the native fetch, the volume-key hook honesty, the
scheduler standing down, the alarms page complete, every page opening) —
zero JS errors. The rebuilt APK: v1+v2+v3 signatures verified, the
SAME sideload certificate as every QR build (it installs over your
current app as an update), resources.arsc stored and 4-byte aligned.

## How to install the new APK
 muslim-prayers-v3.4.apk (in this zip / the download folder) —
simply open it on your phone and install; it updates your current app
in place (same signature). No uninstall, nothing lost.

## How to upload the site
**Easiest — the update zip (17 files, ~1 MB):** drag-drop the extracted
files into the GitHub "Add file → Upload files" page (they only
add/overwrite). Then hard-refresh (Ctrl+Shift+R).

**Or the complete zip (~62 MB):** the whole site including
.github/workflows and the APK. (The APK is above the 25 MB web-upload
limit — upload it via git if you keep it in the repo, or leave the
repo's old APK and share the new one directly.)

## Verify it landed
Settings → About shows **3.4 (build 11200)**. On your phone: play any
Quran recitation and press a VOLUME key — the volume changes. Settings →
Prayer alarms → Friday khutbah → Choose: the list shows (even in
airplane mode). Play an adhan preview and close the sheet — silence.
Tasbih → search "forgive" — results only, from every section.
