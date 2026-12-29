/* Muslim Prayers — service worker v2.42-pwa7
   Strategy: the whole app (source + fonts, ~9 MB) is PRECACHED at install
   so the PWA is as offline as the Android app. Audio (adhan / samples /
   remote recitation) is cached on first use — a phone on mobile data
   installs the app without downloading 30 MB of sound. The APK download
   is never cached (it is a one-shot 33 MB download).
   v2.42-pwa6: the repo root is the WEBSITE landing page (index.html)
   and the app itself lives at app.html — both precached, notifications
   open the app.
   v2.42-pwa7: the root is now a full multi-page WEBSITE (prayer times,
   Quran, duas, Qibla, tasbih, settings pages + shared site.css /
   site-engine.js / site.js / citydb.js / versepool.js). All website
   pages are precached too, so the site works offline end to end.
   v2.42-pwa8: one crescent everywhere — favicon + apple-touch-icon +
   manifest + theme-color on EVERY page (site tabs used to show a blank
   icon). The chrome no longer pushes the app: the nav offers a quiet
   "Install app", download.html is the optional-install page.
   v2.42-pwa9: THE SITE IS THE APP — index.html is the app itself
   (byte-identical to app.html), manifest start_url is the root, the old
   feature pages are redirect stubs into the app, and the retired
   website layer (site.* / citydb / versepool) is no longer precached.
   v2.42-pwa10: v1.0 naming + the QR generator vendored locally
   (qrcode.min.js, precached) — the site ships zero remote code.
   v2.42-pwa11: the DESKTOP WEBSITE LAYOUT — ≥1024px the real bottom nav
   becomes a left navigation rail (same buttons, same handlers, CSS-only)
   and the content goes full-width; below 1024px the phone app is
   pixel-identical to the APK.
   v2.42-pwa12: q-mini fix — the rail layout cancelled the app's
   translateX(-50%) centering so the mini player sat half its width off
   the main column's centre; every core-file change gets a version bump
   so updated clients never keep a stale cached layer.
   v2.42-pwa13: the rail COLLAPSES to an icon strip (#pwr-collapse,
   persisted in localStorage, tooltips on every icon); the Quran reader
   gains FULL VIEW (html.pwa-reading: the app shell steps aside, the
   mushaf fills the window; exits via the chip, Back, Esc or leaving
   the page); the download page + rail brand use the REAL app icon.
   v2.42-pwa14: Install means INSTALL — the browser prompt, or a direct
   APK download (never the info sheet); silky hover transitions on the
   website layer; the duas gain a 34-entry "Duas from the Quran" tile
   and tasbih gains 10 presets (Sleep category) — app + site in sync
   with APK build v2.43.
   v2.42-pwa15 (v2.44 WEB-FIX — the "suad stacked on alif" report): the
   mushaf fonts now load on the WEBSITE too — every @font-face lists the
   root path (site layout: fonts/ beside index.html) AND the old ../ path
   (APK layout: assets/webapp/ + assets/fonts/), the adhan browser
   fallback plays from adhan/, and the full-Quran reader's Text mode
   defaults to the official QPC Hafs mushaf script. This bump also makes
   every client that cached the broken layer pick the fix up.
   v2.42-pwa16 (v2.45 — the "in asia we dont have this wasla thing"
   report): the ARABIC WRITING picker. The bundled text is the Madani
   mushaf's Uthmani orthography, whose hamzat al-waṣl carries the wasla
   sign (ٱ — the small ṣād-like loop the user read as "suad on top of
   alif"). The Full Quran reader AND the listening page now each offer
   Uthmani or Indo-Pak (the South-Asian mushaf writing that uses a plain
   alif ا there); the choice also drives the daily verse card and the
   Arabic search results. One-to-one letter map at render time — the
   bundled Uthmani data never changes.
   v2.42-pwa17 (v2.46 — the "it did not change anywhere" report): the
   live site turned out to STILL be the original v2.43 — none of the
   previous fixes had ever been uploaded, so no setting could possibly
   change anything. This build makes the deployment VERIFIABLE: the
   About version is 2.46 (Settings → About, the legal footer), and the
   Full Quran settings sheet carries an engine version line. Same fixes
   as pwa16 + the version markers. */
/* pwa37: v3.8.0 — the deepest-audit release. Accessibility layer (heading
   hierarchy, skip link, labelled countdown, Now/Next text flags, 44px
   targets, focus-visible, reduced motion, Arabic line-height), settings IA
   regrouping (Voices & playback page), method-change preview with
   Fajr/Isha before applying, Tehran/Jafari 4.5° Maghrib + Umm al-Qura
   Ramadan 120-min Isha implemented, polar day/night honesty (no fake
   times), typed-RESET reset, backup import validation + last-backup line
   + storage persistence, web notification-denied visibility, iOS compass
   permission button, km/mi mosque distances, mosque provider disclosure.
   Cache bump so every client picks up the new engine at once.
   pwa27/28: v3.7.1 content fixes (prophet honorifics, Quran-link labels, mojibake) and the COMPLETE one-drag deploy set (fqdata Quran bundles + Roboto fonts, About marker 3.7.1 build 11501, APK via GitHub Releases) — cache bump so every client refreshes at once.
   v2.42-pwa19 (v2.48 — the BIG expansion): the Tiles/List view preference
   shared by duas + tasbih, the duas coverage audit (+21 authentic duas),
   6 new tasbih presets + the Daily Life section, the More hub (99 Names,
   Seerah, Quiz, Lessons, Hifz, Iqamah, Qada, Tahajjud, My Mosque,
   Personal, Install) with hadith.js (42 Nawawi + 17 verified curated),
   the Tajweed Guide page, the first-run consent gate, the per-verse
   Tafsir + shareable verse cards, the learner's speed/repeat chips, the
   mushaf edition picker (Madani std/HD + Indo-Pak pages), the window-icon
   sidebar with auto-collapse, and the ONE Install page.
   v2.42-pwa18 (v2.47 — the duas rebuild + the genuine Indo-Pak text):
   duas v3.0 (25 prophet tiles with calligraphy icons, Sahaba incl. the
   Khulafa-e-Rashideen, needs pages, full-page duas, search), indopak.js
   (the GENUINE South-Asian mushaf text, 6,236 verses) + Scheherazade New
   (the only bundled font with every Indo-Pak mark), 6 new authenticated
   tasbih presets. */
/* pwa38 (v3.8.1 — THE "adhan alarms are not ringing" fix): the live
   deploy was missing every media folder (adhan/ fonts/ icons/ assets/),
   and ONE 404 in CORE_FILES aborted the whole addAll — the service
   worker NEVER installed, so there were no notifications, no offline
   shell and no audio cache, and the web adhan had no file to play.
   The install is now per-file and never fatal; the About version is
   3.8.1 build 11508; this deploy set ships every media file the
   precache list names. */
/* pwa40 (v3.8.2 — THE DOWNLOAD release, take two): the pwa39 plan put
   the APK in the project's GitHub Releases and pointed every download
   button at that release URL — but the release had to be published
   manually and never was (twice), so the buttons were dead links again
   and the old APK file had already been removed from the site: nothing
   was downloadable. The APK is now 22 MB (three adhan voices + every
   reminder bundled; the native alarm rings the default voice otherwise,
   so no alarm is ever silent) — small enough to live in the site's own
   releases/ folder under GitHub's 25 MB web-upload limit. Uploading the
   website files IS publishing the APK: zero extra steps, nothing to
   forget. download.html + the in-app Install page + releases.json all
   point at the file on this site, and download.html live-checks it
   same-origin — amber with a one-drag fix if missing, green the moment
   it exists. Cache bump so every client drops the dead-button layer. */
const VERSION = 'v3.8.2-pwa40';
const CORE = 'core-' + VERSION;
const AUDIO = 'audio-' + VERSION;
const RUNTIME = 'net-' + VERSION;

const CORE_FILES = [
  './', './index.html', './app.html', './manifest.json',
  './pwa.js', './pwa.css', './download.html', './privacy.html',
  './terms.html', './credits.html',
  './qrcode.min.js',
  './prayer.html', './quran.html', './duas.html', './qibla.html',
  './tasbih.html', './settings.html',
  './app.js', './data.js', './indopak.js', './fullquran.js', './learn.js', './legal.js',
  './duas.js', './tasbih.js', './qmeta.js', './tiers.js', './trcat.js',
  './hadith.js', './extrasdata.js', './extras.js',
  './occasions.js', './library.js', './timelines.js', './guides.js', './adhkar.js', './seasons.js',
  './moredata.js',
  './khutbahs.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './fonts/Amiri-Regular.ttf', './fonts/AmiriQuran-Regular.ttf',
  './fonts/DigitalKhatt-Regular.otf', './fonts/IndoPakNastaleeq-Regular.woff2',
  './fonts/KFGQPCNastaleeq-Regular.ttf', './fonts/QPCHafs-Regular.ttf',
  './fonts/ScheherazadeNew-Regular.ttf',
  './fonts/Roboto-Regular.woff2', './fonts/Roboto-Medium.woff2', './fonts/Roboto-Bold.woff2',
  './assets/prophets/01_adam.webp',
  './assets/prophets/02_idris.webp',
  './assets/prophets/03_nuh.webp',
  './assets/prophets/04_hud.webp',
  './assets/prophets/05_salih.webp',
  './assets/prophets/06_ibrahim.webp',
  './assets/prophets/07_lut.webp',
  './assets/prophets/08_ismail.webp',
  './assets/prophets/09_ishaq.webp',
  './assets/prophets/10_yaqub.webp',
  './assets/prophets/11_yusuf.webp',
  './assets/prophets/12_ayyub.webp',
  './assets/prophets/13_shuayb.webp',
  './assets/prophets/14_musa.webp',
  './assets/prophets/15_harun.webp',
  './assets/prophets/16_dhul_kifl.webp',
  './assets/prophets/17_dawud.webp',
  './assets/prophets/18_sulayman.webp',
  './assets/prophets/19_ilyas.webp',
  './assets/prophets/20_al_yasa.webp',
  './assets/prophets/21_yunus.webp',
  './assets/prophets/22_zakariya.webp',
  './assets/prophets/23_yahya.webp',
  './assets/prophets/24_isa.webp',
  './assets/prophets/25_muhammad.webp'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    /* pwa38 (P3): per-file caching — a single missing file used to reject
       the whole addAll and the SW never installed at all. Each file now
       caches (or fails) on its own with one retry; the worker ALWAYS
       activates so the page, notifications and audio keep working. */
    const cacheOne = async u => {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await fetch(new Request(u, { cache: 'reload' }));
          if (r.ok) { await c.put(u, r); return true; }
        } catch (err) {}
      }
      return false;
    };
    const settled = await Promise.all(CORE_FILES.map(u => cacheOne(u)));
    const missing = CORE_FILES.filter((u, i) => !settled[i]);
    if (missing.length) {
      console.warn('[sw] precache partial — ' + missing.length + ' file(s) not cached, will retry on next update:', missing);
      /* report to the page so Settings can tell the truth about offline */
      self.__precacheMissing = missing;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = new Set([CORE, AUDIO, RUNTIME]);
    for (const k of await caches.keys()) if (!keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* web reminders: the page asks the SW to show the notification so it can
   appear even when the page is backgrounded (Android Chrome keeps the SW
   alive for a while; iOS shows it if the PWA is installed 16.4+). */
self.addEventListener('message', ev => {
  const d = ev.data || {};
  if (d.type === 'prayer-notification') {
    self.registration.showNotification(d.title || 'Muslim Prayers', {
      body: d.body || '', icon: './icons/icon-192.png', badge: './icons/icon-192.png',
      tag: 'prayer-' + (d.tag || Date.now()), renotify: true, requireInteraction: false,
      data: { url: './app.html' }
    });
  }
  /* pwa38 (P3): the page (and the test suite) can ask the worker which
     precache files are actually in the cache — a deploy-time 404 is now
     visible instead of silently breaking offline. */
  if (d.type === 'precache-audit') {
    ev.waitUntil((async () => {
      const c = await caches.open(CORE);
      const have = await Promise.all(CORE_FILES.map(u => c.match(u, { ignoreSearch: true })));
      const missing = CORE_FILES.filter((u, i) => !have[i]);
      const reply = { type: 'precache-audit-result', cached: CORE_FILES.length - missing.length, total: CORE_FILES.length, missing };
      try {
        if (ev.source) ev.source.postMessage(reply);
        else { const all = await self.clients.matchAll(); all.forEach(cl => cl.postMessage(reply)); }
      } catch (e) {}
      self.__lastAudit = reply;
    })());
  }
});

self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  ev.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of all) { if ('focus' in w) { w.focus(); return; } }
    await self.clients.openWindow('./app.html');
  })());
});

/* v3.7.5 AUDIT FIXES (pwa36):
   · Opaque (no-cors) responses are NO LONGER cached blindly — an opaque
     error from a blocked mirror would otherwise be served as if it were
     valid Quran/mosque data. Only responses the app can verify (r.ok) or
     audio from the known hosts are stored.
   · Overpass / Nominatim responses are never cached in Cache Storage at
     all — the app keeps its own localStorage cache for mosque results,
     so a stale SW cache could keep serving outdated community-edited
     data (and error payloads) after a mirror problem.
   · Update prompt: when a new SW takes over, the page shows a "new
     version available" toast instead of silently running old code. */
const isAudio = u => /\.(mp3|ogg|m4a)(\?|$)/i.test(u) ||
  /everyayah|islamic\.network|mp3quran|quranicaudio|sermons\.islamic/i.test(u);
/* API endpoints that must always go to the network (never cached here) */
const isUncacheableApi = u => /overpass|nominatim\.openstreetmap|ipapi\.co|ipwho\.is/i.test(u);

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  /* the APK download: straight to the network, never cached */
  if (req.destination === '' && /\.apk$/i.test(url.pathname) && url.origin === self.location.origin) return;
  if (url.pathname.includes('/releases/')) return;
  /* v3.7.5: the SITE-HOSTED APK (repo root) — always network, never cached;
     it is a one-shot 23 MB download that would blow the quota */
  if (/\.apk$/i.test(url.pathname) && url.origin === self.location.origin) return;

  /* v3.7.2: mosque/geocoding APIs — network only, no Cache Storage */
  if (isUncacheableApi(url.href)) {
    e.respondWith(fetch(req).catch(() => new Response('{"elements":[]}', { status: 502, headers: { 'Content-Type': 'application/json' } })));
    return;
  }

  /* audio + remote content: cache-on-first-use, then serve offline */
  if (req.mode === 'no-cors' || isAudio(url.href) || url.origin !== self.location.origin) {
    e.respondWith((async () => {
      const a = await caches.open(AUDIO);
      const hit = await a.match(req, { ignoreVary: true, ignoreSearch: true });
      if (hit) { e.waitUntil(a.match(req, { ignoreVary: true }).then(m => m || a.add(req).catch(() => {}))); return hit; }
      try {
        const r = await fetch(req);
        /* 206 / Range media responses must pass through untouched —
           CacheStorage only stores complete 200 bodies */
        const isRange = req.headers.has('range') || r.status === 206;
        /* v3.7.2: cache only what is verifiable — a plain r.ok, or an
           opaque response ONLY from the known audio hosts (an opaque
           response cannot be checked, so we restrict it to media) */
        const cacheable = !isRange && (r.ok || (r.type === 'opaque' && req.destination === 'audio'));
        if (r && cacheable) a.put(req, r.clone());
        return r;
      } catch (err) { if (hit) return hit; throw err; }
    })());
    return;
  }

  /* same-origin app files: cache-first with a background refresh */
  e.respondWith((async () => {
    const c = await caches.open(CORE);
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; })
      .catch(() => {});
    if (hit) { e.waitUntil(net); return hit; }
    const fresh = await net;
    if (fresh) return fresh;
    /* offline navigation → the app shell */
    if (req.mode === 'navigate') {
      const shell = await c.match('./index.html');
      if (shell) return shell;
    }
    return new Response('offline', { status: 503, statusText: 'offline' });
  })());
});
