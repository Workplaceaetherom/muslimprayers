/* extras.js — v2.48. THE MORE HUB + every extra section + the first-run gate.
   The user's brief, verbatim: "see what we can add but remeber our goal
   organised divided in sections and properly arrnaged no clusters and with
   mordern svg icons and should not look overly done should always look
   simple but has everythingg". Every page below is one focused section,
   rendered on entry; the nav bar never grows past five buttons. */
'use strict';

/* ============================== helpers ============================== */
function xgo(page) { try { showPage(page); } catch (e) {} }
function xhtml(id) { return document.getElementById(id); }
function xEsc(s) { try { return esc(s); } catch (e) { return String(s == null ? '' : s); } }
/* v3.7.4: content text may carry the ﷺ honorific — the app's own .saw
   class renders it as proper calligraphy instead of a cramped glyph */
function xSaw(s) { try { return sawify(xEsc(s)); } catch (e) { return xEsc(s); } }

/* v3.0: the Personal / menstruation-streak-pause feature was removed
   (user request: "remove this … get rid of this") — streaks stay simple
   and identical for everyone. */
function streakDayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/* ============================== THE MORE HUB ============================== */
function moreInit() {
  const wrap = xhtml('more-body');
  if (!wrap) return;
  const tiles = (arr) => arr.map(t =>
    '<button type="button" class="more-tile" data-xgo="' + t.page + '">' +
      '<span class="mt-ic">' + (ICONS[t.icon] || ICONS.hub) + '</span>' +
      '<span class="mt-t">' + (typeof sawify === 'function' ? sawify(t.t) : t.t) + '</span>' +
      (t.s ? '<span class="mt-s">' + t.s + '</span>' : '') +
      (t.badge ? '<span class="mt-badge">' + t.badge + '</span>' : '') +
    '</button>').join('');
  const H = (h) => '<div class="more-h">' + h + '</div>';
  /* V36 (user request: "in more give search option as well so i can
     search from above only it will be for the best and this search will
     search everything in tha app basically that will be like search
     anything they will get everyting here"): the GLOBAL SEARCH bar sits
     at the very top of the hub — it reads the whole app (surahs, duas,
     the 99 Names, hadith, the rakat guide, the science facts, every
     page) and its results deep-link straight into the right place. */
  const SEARCH =
    '<div class="x-searchbox" style="margin:0 0 12px"><span class="qsi" data-icon="search"></span>' +
      '<input type="search" id="gs-input" placeholder="Search everything — duas, surahs, names, hadith, prayers…" autocomplete="off" aria-label="Search the whole app"></div>' +
    '<div id="gs-results"></div>';
  const SEARCH_HIDDEN = '<div id="gs-results"></div>';
  /* v3.5 (user report: "in more section things are not organized organize
     it properly give proper divided sections and organized way"): every
     group is now its own CARD — a bordered section box with a header (an
     icon chip + the group name + a one-line what-this-group-is-for) and
     the tiles inside. Seven clear sections, each about ONE thing:
     worship guides · seasons · learning · the library · the Quran ·
     prayer times · the app itself. Nothing floats loose on the page. */
  const SEC = (ic, title, sub, arr) =>
    '<section class="more-sec">' +
      '<div class="more-sec-h">' +
        '<span class="ms-ic">' + (ICONS[ic] || ICONS.hub) + '</span>' +
        '<span class="ms-txt"><span class="ms-t">' + title + '</span>' +
        '<span class="ms-s">' + sub + '</span></span>' +
      '</div>' +
      '<div class="more-grid' + (arr.length === 1 ? ' single' : '') + '">' + tiles(arr) + '</div>' +
    '</section>';
  /* V32 (user report: "in more idiott why this my mosque section there do
     daily we have to edit this shit seriously come up with different
     logic otherwise remove it"): the manual My Mosque editor is GONE.
     The Iqamah & Suhoor page already derives every jamaat time on its
     own (adhan + your gap — computed fresh daily, nothing to edit), and
     the mosque FINDER (Home → Mosques) shows real mosques near you with
     their jamat links. No daily typing anywhere. */
  wrap.innerHTML =
    SEARCH +
    SEC('kaaba', 'Prayers & worship', 'Every unit of every prayer, and the step-by-step worship guides', [
      { page: 'rakat', icon: 'clock', t: 'Rakat Guide', s: 'Sunnah · fard · wajib · nafl — every prayer unit by unit, with references and Quran links', badge: 'NEW' },
      { page: 'guides', icon: 'kaaba', t: 'Guides', s: 'Wudu · ghusl · tawaf · Hajj · Umrah — step by step' }
    ]) +
    SEC('moonstar', 'Seasons & special days', 'What is special right now in the Islamic year', [
      { page: 'seasons', icon: 'moonstar', t: 'Ramadan & Eid Mode', s: 'Ramadan countdown & fasts · iftar & sahur timers · tarawih tracker' }
    ]) +
    SEC('lessons', 'Learn', 'Study and test your knowledge, day by day', [
      { page: 'names', icon: 'names', t: '99 Names of Allah', s: 'Every name · meaning · the virtue of enumerating them' },
      { page: 'hadith', icon: 'hadith', t: 'Hadith Collection', s: 'Searchable · graded · with sources' },
      { page: 'seerah', icon: 'seerah', t: 'Seerah — the Prophet\'s ﷺ Life', s: '12 chapters, 3-6 min each' },
      { page: 'quiz', icon: 'quiz', t: 'Islamic Quiz & Daily Challenge', s: 'Learn by playing · XP · streaks' },
      { page: 'lessons', icon: 'lessons', t: 'Short Lessons', s: 'Wudu, salah, fasting — 3-5 min each' },
      { page: 'learn', icon: 'book', t: 'Learn to Read Arabic', s: 'Letters to the Quran, step by step' }
    ]) +
    SEC('doc', 'The library & history', 'Read deep — reference pages for every topic', [
      { page: 'library', icon: 'doc', t: 'The Islamic Library', s: 'Glossary · adab · Signs of Qiyamah · virtues · finance · halal food · the heart · the home' },
      { page: 'timelines', icon: 'scroll', t: 'Prophets & History Timelines', s: 'All 25 prophets · the ummah from Adam to today' },
      { page: 'science', icon: 'book', t: 'Quran & Science', s: 'What the Book said · how readers saw it · what science later measured', badge: 'NEW' },
      { page: 'inventions', icon: 'names', t: 'Muslim Inventions', s: 'Fourteen documented firsts — people, dates, evidence', badge: 'NEW' }
    ]) +
    SEC('book', 'Quran tools', 'Read, browse and memorise the Book', [
      { page: 'fullquran', icon: 'book', t: 'Full Quran — the Mushaf', s: '604 pages · all writings' },
      { page: 'hifz', icon: 'hifz', t: 'Hifz Tracker', s: 'Memorise with spaced repetition' }
    ]) +
    SEC('clock', 'Prayer tools', 'Jamaat times, make-ups and the night prayer', [
      { page: 'iqamah', icon: 'clock', t: 'Iqamah & Jamaat Times', s: 'Computed from the adhan daily · suhoor alarm with off-switch' },
      { page: 'qada', icon: 'qada', t: 'Qada — Missed Prayers', s: 'Make up tracker, gently' },
      { page: 'tahajjud', icon: 'moonstar', t: 'Tahajjud Tracker', s: 'Last-third times · night log · streaks' }
    ]) +
    SEC('gear', 'The app', 'Install, update and configure Muslim Prayers', [
      { page: 'install', icon: 'download', t: 'Install App', s: 'Features · Android · iPhone · desktop' },
      { page: 'settings', icon: 'gear', t: 'Settings', s: 'Alarms · times · appearance · data' }
    ]);
  /* V31 (user report: "this adhkar and stuff will in tasbih so why in
     more also remove it if we have in tasbih that will be enough"): the
     Daily Adhkar tile is GONE from the More hub — the morning and evening
     adhkar live in the Tasbih section, which is enough. (The adhkar page
     itself stays for anyone arriving from an old link.) */
  wrap.querySelectorAll('[data-xgo]').forEach(b => {
    b.onclick = () => xgo(b.dataset.xgo);
  });
  /* the global search — typing narrows the hub to the results; clearing
     the box brings the sections straight back */
  const gsi = xhtml('gs-input');
  const gsr = xhtml('gs-results');
  if (gsi && gsr) {
    gsi.oninput = () => {
      const q = gsi.value;
      if (!q || q.trim().length < 2) { gsr.innerHTML = ''; return; }
      const res = gsSearchAll(q);
      gsr.innerHTML = res
        ? '<div class="gs-wrap">' + gsRenderResults(res, q) + '</div>'
        : '<div class="hint" style="padding:16px;text-align:center">Nothing found for \u201c' + xEsc(q) + '\u201d — try another word.</div>';
      gsBind(gsr);
    };
  }
  try { applyIcons(); } catch (e) {}
}

/* ============================== INSTALL PAGE ==============================
   (user request: "in side bar you are giving two options install app and
   android apk but instead just give install app when i clcik open the
   different age within itsled where i can see the features of the app and
   install from there … and also for ios also give pwa option or show them
   how to do that so they can also use this app with ease like native app
   and when the side abr is collapsing you are showing downlaod icon when
   clcik open this same downlaod page"). ONE entry everywhere — this page. */
function installInit() {
  const wrap = xhtml('install-body');
  if (!wrap) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(navigator.userAgent);
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  /* V36 (user report: "in install apk thing you added some shitty html
     file where is new apk"): inside the INSTALLED app the old page kept
     a "Download the APK" link whose fallback target was releases.json —
     tapping it saved a JSON text file instead of an APK. The whole
     Android-download card is now REPLACED inside the app: you already
     have it, the card says so, and no releases.json fetch is attempted
     from the file:// bundle (it can only fail there). The website keeps
     the full install guidance for every platform. */
  const inApp = (typeof HAS_BRIDGE !== 'undefined') && HAS_BRIDGE;

  const feat = (ic, t, s) =>
    '<div class="ob-feat" style="margin:0"><span data-icon="' + ic + '"></span><span>' + t + '</span></div>';

  let apkHref = null, apkSize = null, apkBuild = null;
  try {
    const raw = Store.get('install.apkfeed', null);
    if (raw) { apkHref = raw.url || null; apkSize = raw.size || null; apkBuild = raw.build || null; }
  } catch (e) {}
  if (!inApp) {
    fetch('releases.json').then(r => r.json()).then(f => {
      const rel = f && f.releases && f.releases[0];
      if (!rel) return;
      apkHref = rel.apkUrl; apkBuild = rel.build || apkBuild;
      if (rel.sizeMb) apkSize = rel.sizeMb;
      try { Store.set('install.apkfeed', { url: rel.apkUrl, build: rel.build, size: rel.sizeMb }); } catch (e) {}
      const a = xhtml('x-apk-link');
      if (a && rel.apkUrl) { a.href = rel.apkUrl; a.setAttribute('download', rel.apkUrl.split('/').pop()); }
      const b = xhtml('x-apk-build'); if (b && rel.build) b.textContent = rel.build;
      const s = xhtml('x-apk-size'); if (s && rel.sizeMb) s.textContent = ' · ' + rel.sizeMb + ' MB';
    }).catch(() => {});
  }

  wrap.innerHTML =
    '<div class="x-hero"><h3>The whole app, on your phone</h3>' +
      '<p>The website you are reading is the app — free, no ads, no accounts, works offline once installed. Choose your phone below.</p></div>' +

    '<div class="x-card"><h4>What you get</h4>' +
      '<div class="ob-feats" style="margin-bottom:2px">' +
        feat('clock', 'Prayer times &amp; adhan reminders') +
        feat('book', 'Full Quran · 3 writings · recitation') +
        feat('hands', '104 duas with references') +
        feat('beads', '46 dhikr presets · streaks') +
        feat('hadith', 'Hadith · Seerah · 99 Names · quiz') +
        feat('hifz', 'Hifz · qada · tahajjud trackers') +
        feat('compass', 'Qibla &amp; mosques nearby') +
        feat('shield', 'Offline core · no accounts, no analytics') +
      '</div></div>' +

    /* ---- ANDROID ---- */
    (inApp
      ? '<div class="x-card"><h4>Android</h4>' +
          '<p><b>You already have it ✓</b> — this IS the Android app: native always-on adhan alarms, everything offline, your data on your device only. New versions arrive the same way you installed this one.</p></div>'
      : '<div class="x-card" id="x-inst-android"><h4>Android</h4>' +
          '<p><b>1 · Install as an app (PWA)</b> — the site becomes a real app icon, works offline, full screen:</p>' +
          '<p class="x-note">Chrome menu (⋮) → <b>Install app</b> / <b>Add to Home screen</b> — or the button below when your browser offers it.</p>' +
          '<button type="button" class="ob-btn" id="x-pwa-btn" style="width:auto;padding:12px 18px;margin:8px 0 14px">Install the app now</button>' +
          '<p><b>2 · Or the Android APK</b> — the same app with native, always-on alarms (adhan that rings even days later, screen off):</p>' +
          '<p style="margin-top:10px"><a id="x-apk-link" class="ob-link" href="https://workplaceaetherom.github.io/muslimprayers/muslim-prayers-v3.8.apk" download>Download the APK<span id="x-apk-size"></span></a> <span class="x-note" id="x-apk-build"></span></p>' +
          '<p class="x-note" style="margin-top:2px">The file downloads straight from this website — one small file (about 20 MB) with every alarm and feature inside. If the button says 404, the APK file has not been uploaded to the site yet (see README-DEPLOY — one drag with the other files).</p>' +
          '<p class="x-note">Android may warn about unknown files — the APK is your own app (self-signed); allow "Install unknown apps" for your browser once, or use the PWA.</p>' +
        '</div>') +

    '<div class="x-card" id="x-offline-pack"><h4>Make it fully offline</h4>' +
      '<p>The whole app already runs offline — prayer times, duas, tasbih, hadith, the trackers and the full Quran <b>text</b>. Only the <b>printed mushaf pages</b> (604 images, about 72 MB) stream from this website the first time a part opens.</p>' +
      '<p class="x-note" id="x-fq-status">Checking what is already on this phone…</p>' +
      '<div id="x-fq-bar" style="display:none;height:8px;border-radius:99px;background:rgba(127,127,127,.25);overflow:hidden;margin:10px 0 8px"><div id="x-fq-fill" style="height:100%;width:0%;background:#10b981;border-radius:99px;transition:width .25s"></div></div>' +
      '<button type="button" class="ob-btn" id="x-fq-btn" style="width:auto;padding:12px 18px;margin:2px 0 6px">Download all 604 pages</button>' +
      '<p class="x-note">Wi-Fi recommended. Every downloaded part stays on this phone — the printed mushaf then reads fully offline, forever. The text mode needs no download at all.</p>' +
    '</div>' +

    /* ---- iPHONE ---- */
    '<div class="x-card" id="x-inst-ios"><h4>iPhone / iPad (Safari)</h4>' +
      '<p>Apple installs it in four taps — the full app, offline, its own icon:</p>' +
      '<p class="x-note">1 · Open this site in <b>Safari</b> (not Chrome) · 2 · Tap the <b>Share</b> button (the square with the arrow) · 3 · Scroll and tap <b>Add to Home Screen</b> · 4 · Tap <b>Add</b> — done.</p>' +
      '<p class="x-note">The icon sits with your other apps; it opens full-screen (no address bar) and works offline exactly like the website.</p>' +
      '<p class="x-note">On Chrome for iOS: Share menu → Add to Home Screen also works on current iOS versions.</p>' +
    '</div>' +

    /* ---- DESKTOP ---- */
    '<div class="x-card" id="x-inst-desktop"><h4>Desktop (Windows / Mac / Linux)</h4>' +
      '<p class="x-note">Chrome / Edge: the address bar\'s install icon (or ⋮ → Install Muslim Prayers) puts it on your desktop and start menu.</p>' +
      '<p class="x-note">Any browser: just keep this site — everything works in the tab, offline included after the first load.</p>' +
    '</div>' +

    '<div class="x-card"><h4>An honest note on alarms</h4>' +
      '<p class="x-note">Website reminders ring while the site is open or the installed app is running in the background. Only the Android APK carries native exact alarms that always fire on time. Everything else — times, Quran, duas, tasbih, all trackers — is identical.</p></div>';

  if (!inApp) {
    if (standalone) {
      const pwaBtn = xhtml('x-pwa-btn');
      if (pwaBtn) { pwaBtn.textContent = 'Already installed ✓'; pwaBtn.disabled = true; }
    }
    const pwaBtn = xhtml('x-pwa-btn');
    if (pwaBtn && !standalone) {
      pwaBtn.onclick = () => {
        const P = window.__PWA;
        if (P && P.deferred) {
          const d = P.deferred; P.deferred = null;
          try { const r = d.prompt(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
          return;
        }
        try { toast('Your browser has not offered the install prompt yet — use the browser menu: Install app / Add to Home screen'); } catch (e) {}
      };
    }
  }
  /* V38-SLIM: the Make-it-fully-offline engine — pulls the 16 mushaf
     bundles onto this phone (IndexedDB in the APK, service-worker cache
     on the website) with honest progress; a retry continues where it
     stopped. Full builds already carry every page inside, so they see
     the ✓ state and no button. */
  (async () => {
    try {
      const btn = xhtml('x-fq-btn'), st = xhtml('x-fq-status'),
            bar = xhtml('x-fq-bar'), fill = xhtml('x-fq-fill');
      if (!btn || !st || typeof fqStoredBundles !== 'function') return;
      const allDone = (n) => {
        st.innerHTML = '<b>All 604 mushaf pages are on this phone ✓</b> — the printed mushaf reads fully offline.';
        btn.style.display = 'none'; if (bar) bar.style.display = 'none';
      };
      const paint = (n) => {
        if (n >= 16) { allDone(n); return; }
        if (n > 0) {
          st.innerHTML = '<b>' + n + ' of 16 parts</b> already on this phone.';
          btn.textContent = 'Download the remaining ' + (16 - n) + ' parts';
        } else {
          st.textContent = 'No mushaf pages on this phone yet.';
        }
      };
      paint(await fqStoredBundles());
      if (btn.style.display === 'none') return;
      let busy = false;
      btn.onclick = async () => {
        if (busy) return;
        busy = true; btn.disabled = true; btn.textContent = 'Downloading…';
        if (bar) bar.style.display = 'block';
        const res = await fqDownloadPack((done, total, ok) => {
          if (fill) fill.style.width = Math.round(100 * done / total) + '%';
          st.innerHTML = 'Downloading part <b>' + done + ' of ' + total + '</b> — ' + ok + ' saved so far…';
        });
        busy = false; btn.disabled = false;
        const okN = res.filter(x => x).length;
        if (okN >= 16) {
          allDone(16);
          try { toast('All 604 mushaf pages are on this phone ✓'); } catch (e) {}
        } else {
          st.innerHTML = '<b>' + okN + ' of 16 parts saved.</b> Check the connection and tap again — it continues where it stopped.';
          btn.textContent = 'Continue downloading (' + (16 - okN) + ' parts left)';
        }
      };
    } catch (e) {}
  })();

  /* the platform-specific cards are shown in order, but all stay visible —
     the user may open the page from any device to READ what to do. */
  try { applyIcons(); } catch (e) {}
}

/* ============================== TAJWEED GUIDE ==============================
   (user request: "in full quran you gave tajweed toogle but what about
   ruling of tajweed on this color do this on this color do that and stuff
   please add that thing also under tajweed toggle like ruling or guidance
   whatever suits write that and give there and when clicked open as new
   page show everytthing clearlyyyy with clear concept pleasee with
   authentix sources") */
function tajweedPageInit() {
  const wrap = xhtml('tajweed-body');
  if (!wrap || typeof TAJ_GUIDE === 'undefined') return;
  const g = TAJ_GUIDE;
  /* V33 (user report: "in tajweed guide there are no colors when you are
     explaining something where you will give colors on words … like
     مِنْ يَقُولُ and قُلْ هُوَ اللَّهُ أَحَدٌ"): the guide's example words now
     go through the app's REAL tajweed engine — the same tajweedWordSpans
     that paints the mushaf and the reader — so every example word shows
     its actual colours (the ghunnah on مِن, the qalqalah on قُلْ, the
     madd on ٱللَّهُ…), not plain black text. Latin parentheses and dots
     pass through untouched. */
  const tajEx = txt => {
    try {
      if (typeof tajweedWordSpans === 'function') {
        return String(txt).split(/(\s+)/).map(seg =>
          /^\s+$/.test(seg) ? ' ' : tajweedWordSpans(seg)).join('');
      }
    } catch (e) {}
    return xEsc(txt);
  };
  wrap.innerHTML =
    '<div class="x-hero"><h3>How to read the tajweed colours</h3>' +
      '<p>' + xEsc(g.intro) + '</p></div>' +
    g.rules.map(r =>
      '<div class="tj-rule">' +
        '<h4><span class="tj-color" style="background:' + r.color + '"></span>' + xEsc(r.name) + '<span class="tj-count">' + xEsc(r.count) + '</span></h4>' +
        '<div class="tj-ex" dir="rtl">' + tajEx(r.ex) + '</div>' +
        '<p><b>What it is.</b> ' + xEsc(r.what) + '</p>' +
        '<p><b>How to apply it.</b> ' + xEsc(r.how) + '</p>' +
      '</div>').join('') +
    '<div class="x-card"><h4>The stop marks (wuquf)</h4>' +
      '<p class="x-note">A quick card of every mark the mushaf prints at the ayah ends:</p>' +
      g.stops.map(s =>
        '<p style="margin:7px 0 0;display:flex;align-items:center;gap:10px">' +
        '<span style="font-family:var(--quran-font);font-size:20px;line-height:1;min-width:34px;text-align:center;color:var(--accent)">' + s.s + '</span>' +
        '<span class="x-note" style="margin:0">' + xEsc(s.m) + '</span></p>').join('') +
    '</div>' +
    '<div class="x-card"><h4>Sources & honesty</h4><p class="x-note">' + xEsc(g.sources) + '</p></div>' +
    '<div class="x-card"><h4>Where the colours live</h4>' +
      '<p class="x-note">Turn the tajweed switch on in the Quran page\'s Reading settings, or in the Full Quran reader\'s settings — the words of the mushaf text are painted with these six colours everywhere the writing is shown. The Tajweed legend beside the reading controls is the quick card; this page is the full guide.</p>' +
      '<button type="button" class="ob-link" id="x-taj-open-quran" style="margin-top:8px">Open the Quran reader</button></div>';
  const b = xhtml('x-taj-open-quran');
  if (b) b.onclick = () => xgo('quran');
}

/* ============================== 99 NAMES ============================== */
let namesQ = '';
/* V32 (user reports: "in names of allaha the search bar is not working
   properly" / "in more section almost in everyone search is not even
   working i cant even type anything there"): the old pattern re-rendered
   the WHOLE page on every keystroke — the search box itself was rebuilt
   from scratch each time, so the typed text vanished (and on phones the
   keyboard flickered shut). The fix used here and in the hadith and
   library pages: the shell (hero + search box) is rendered ONCE; typing
   re-renders only the results container. The input element never dies,
   so typing is smooth and the text stays. */
function namesInit() {
  const wrap = xhtml('names-body');
  if (!wrap || typeof NAMES_99 === 'undefined') return;
  if (!xhtml('names-search')) {
    wrap.innerHTML =
      '<div class="x-hero"><h3>The 99 Beautiful Names</h3>' +
        '<p>"Allah has ninety-nine names; whoever enumerates them enters Paradise" — Sahih al-Bukhari 2736. Read each name, its meaning and its number — hold the whole list in your day.</p></div>' +
      '<div class="x-searchbox"><span class="qsi" data-icon="search"></span>' +
        '<input type="search" id="names-search" placeholder="Search a name or meaning…" autocomplete="off" aria-label="Search the names"></div>' +
      '<div id="names-grid"></div>' +
      '<div class="x-card" style="margin-top:12px"><h4>The virtue</h4>' +
        '<p class="x-note">To "enumerate" (ahsa) them is explained as knowing them, understanding their meanings, living by them and calling upon Allah by them — Quran 7:180: "To Allah belong the most beautiful names, so call upon Him by them." The du\'a of the Prophet ﷺ: "O Allah, I ask You by every name that is Yours…" (Musnad Ahmad 3712, sahih).</p></div>' +
      '<div class="x-card" style="margin-top:8px"><h4>About this list — an honest note</h4>' +
        '<p class="x-note">The established hadith (Sahih al-Bukhari 2736) says Allah has ninety-nine names and whoever enumerates them enters Paradise. <b>The specific list of exactly ninety-nine names</b>, attributed to a narration in Jami\' at-Tirmidhi, <b>is graded weak by hadith scholars</b> — the collections of the Names differ slightly between transmissions. The list shown here is the well-known traditional list, presented as a learning aid; the certain virtue is in knowing and living the Names, not in one particular list. Follow the understanding of your local imam if in doubt.</p></div>';
    const sb = xhtml('names-search');
    if (sb) sb.oninput = () => { namesQ = sb.value; namesRenderGrid(); };
    try { applyIcons(); } catch (e) {}
  }
  const sb2 = xhtml('names-search');
  if (sb2) sb2.value = namesQ;
  namesRenderGrid();
}
function namesRenderGrid() {
  const grid = xhtml('names-grid');
  if (!grid) return;
  const q = namesQ.trim().toLowerCase();
  const list = NAMES_99.map((n, i) => ({ n: n, i: i + 1 }))
    .filter(x => !q || (x.n.t + ' ' + x.n.m + ' ' + x.n.ar).toLowerCase().includes(q));
  grid.innerHTML =
    '<div class="names-grid">' +
      (list.length ? list.map(x =>
        '<div class="name-tile" data-name="' + x.i + '">' +
          '<div class="nm-ar">' + x.n.ar + '</div>' +
          '<div class="nm-n">#' + x.i + '</div>' +
          '<div class="nm-t">' + xEsc(x.n.t) + '</div>' +
          '<div class="nm-m">' + xEsc(x.n.m) + '</div>' +
        '</div>').join('')
        : '<div class="hint" style="padding:16px;text-align:center">No name matches — try another word.</div>') +
    '</div>';
  /* V31 (user report: "in names of allaha and many places you gave listen
     button but with no authentic voice no listen should be strict norm"):
     the name tiles carry NO Listen button — there is no reciter's clip
     of a name alone, so each name is read with its meaning, exactly as
     it is written on the tile. */
}

/* ============================== HADITH COLLECTION ==============================
   Data lives in hadith.js (window.HADITH). Searchable, filtered by
   collection, every entry with its grading + source. */
let hadithQ = '', hadithColl = 'all';
function hadithInit() {
  const wrap = xhtml('hadith-body');
  if (!wrap) return;
  const HD = window.HADITH;
  if (!HD || !HD.items || !HD.items.length) {
    wrap.innerHTML = '<div class="hint" style="padding:20px;text-align:center">The hadith collection is loading…</div>';
    return;
  }
  /* V32 (the search-box fix, as in the 99 Names): the shell renders once,
     typing re-renders only the results — the input never dies mid-type. */
  if (!xhtml('hadith-search')) {
    wrap.innerHTML =
      '<div class="x-hero"><h3>The Hadith Collection</h3>' +
        '<p>' + HD.items.length + ' authentic narrations — the complete Forty of Imam an-Nawawi plus curated selections from the Sahihain and the Sunan. Every text carries its collection, number and grading. ' + xEsc(HD.credit || '') + '</p></div>' +
      '<div class="x-searchbox"><span class="qsi" data-icon="search"></span>' +
        '<input type="search" id="hadith-search" placeholder="Search the words of the Prophet ﷺ…" autocomplete="off" aria-label="Search hadith"></div>' +
      '<div class="x-chips" id="hadith-chips"></div>' +
      '<div id="hadith-list"></div>';
    const sb = xhtml('hadith-search');
    if (sb) sb.oninput = () => { hadithQ = sb.value; hadithRenderChips(HD); hadithRenderList(HD); };
  }
  const sb2 = xhtml('hadith-search');
  if (sb2) sb2.value = hadithQ;
  hadithRenderChips(HD);
  hadithRenderList(HD);
}
function hadithRenderChips(HD) {
  const host = xhtml('hadith-chips');
  if (!host) return;
  const colls = ['all'].concat(HD.colls || []);
  host.innerHTML = colls.map(c =>
    '<button type="button" class="x-chip' + (hadithColl === c ? ' on' : '') + '" data-hc="' + xEsc(c) + '">' +
    (c === 'all' ? 'All ' + HD.items.length : xEsc(HD.labels ? (HD.labels[c] || c) : c)) + '</button>').join('');
  host.querySelectorAll('[data-hc]').forEach(c => {
    c.onclick = () => { hadithColl = c.dataset.hc; hadithRenderChips(HD); hadithRenderList(HD); };
  });
}
function hadithRenderList(HD) {
  const list = xhtml('hadith-list');
  if (!list) return;
  const q = hadithQ.trim().toLowerCase();
  const items = HD.items.filter(h =>
    (hadithColl === 'all' || h.coll === hadithColl) &&
    (!q || (h.en + ' ' + h.ar + ' ' + h.num + ' ' + (h.grade || '')).toLowerCase().includes(q)));
  list.innerHTML =
    (items.length
      ? items.slice(0, 40).map(h =>
        '<div class="x-card">' +
          '<h4>' + (typeof sawify === 'function' ? sawify(xEsc(h.who || 'The Prophet ﷺ')) : xEsc(h.who || 'The Prophet ﷺ')) +
            '<span class="x-grade ' + xEsc(h.grade || 'sahih') + '">' + xEsc(h.grade || 'sahih') + '</span></h4>' +
          '<div class="x-ar">' + xEsc(h.ar) + '</div>' +
          '<p style="margin-top:8px">' + xEsc(h.en) + '</p>' +
          '<div class="x-src">' + (ICONS.doc || '') + '<span>' + xEsc(h.ref) + '</span></div>' +
        '</div>').join('') +
        (items.length > 40 ? '<div class="hint" style="padding:10px;text-align:center">' + (items.length - 40) + ' more — keep typing to narrow the search.</div>' : '')
      : '<div class="hint" style="padding:16px;text-align:center">No hadith matches — try another word.</div>');
  /* V31: no Listen button on hadith texts — no reciter's clip exists for
     a narration's wording; the Arabic, the meaning and the grading are
     all here to read (the strict site-wide voice rule). */
  try { applyIcons(); } catch (e) {}
}

/* ============================== SEERAH ============================== */
let seerahOpen = null;
function seerahInit() {
  const wrap = xhtml('seerah-body');
  if (!wrap || typeof SEERAH === 'undefined') return;
  if (seerahOpen) {
    const ch = SEERAH.find(c => c.id === seerahOpen);
    if (!ch) { seerahOpen = null; return seerahInit(); }
    wrap.innerHTML =
      '<button type="button" class="dua-back" id="seerah-back"><span data-icon="chevL"></span><b>All chapters</b></button>' +
      '<div class="x-hero" style="margin-top:10px"><h3>' + xEsc(ch.t) + '</h3><p>' + xEsc(ch.m) + ' · ' + xEsc(ch.src) + '</p></div>' +
      ch.p.map((p, i) => '<div class="x-card"><p>' + xEsc(p) + '</p></div>').join('');
    const bk = xhtml('seerah-back');
    if (bk) bk.onclick = () => { seerahOpen = null; seerahInit(); };
    /* V31: no Listen — the chapter is a read (the strict voice rule). */
    try { applyIcons(); } catch (e) {}
    return;
  }
  wrap.innerHTML =
    '<div class="x-hero"><h3>Seerah — the life of the ' + (typeof sawify === 'function' ? sawify('Prophet ﷺ') : 'Prophet ﷺ') + '</h3>' +
      '<p>Twelve chapters, from the Year of the Elephant to the Farewell Pilgrimage — written from the classical sources with every reference. Each is a 3-6 minute read.</p></div>' +
    '<div class="x-grid">' + SEERAH.map((c, i) =>
      '<button type="button" class="x-tile" data-seerah="' + c.id + '">' +
        '<span class="xt-ic">' + (ICONS.seerah || '') + '</span>' +
        '<span class="xt-t">' + (i + 1) + '. ' + xEsc(c.t) + '</span>' +
        '<span class="xt-s">' + xEsc(c.m) + '</span>' +
      '</button>').join('') + '</div>';
  wrap.querySelectorAll('[data-seerah]').forEach(b => {
    b.onclick = () => { seerahOpen = b.dataset.seerah; seerahInit(); try { wrap.scrollIntoView({ block: 'start' }); } catch (e) {} };
  });
  try { applyIcons(); } catch (e) {}
}

/* ============================== SHORT LESSONS ============================== */
let lessonOpen = null;
function lessonsInit() {
  const wrap = xhtml('lessons-body');
  if (!wrap || typeof LESSONS === 'undefined') return;
  if (lessonOpen) {
    const l = LESSONS.find(x => x.id === lessonOpen);
    if (!l) { lessonOpen = null; return lessonsInit(); }
    wrap.innerHTML =
      '<button type="button" class="dua-back" id="lesson-back"><span data-icon="chevL"></span><b>All lessons</b></button>' +
      '<div class="x-hero" style="margin-top:10px"><h3>' + xEsc(l.t) + '</h3><p>' + xEsc(l.m) + ' · ' + xEsc(l.src) + '</p></div>' +
      l.p.map((p, i) => '<div class="x-card"><p><b>' + (i + 1) + '.</b> ' + xEsc(p) + '</p></div>').join('');
    const bk = xhtml('lesson-back');
    if (bk) bk.onclick = () => { lessonOpen = null; lessonsInit(); };
    /* V31: no Listen — the lesson is a read (the strict voice rule). */
    try { applyIcons(); } catch (e) {}
    return;
  }
  wrap.innerHTML =
    '<div class="x-hero"><h3>Short lessons</h3><p>Three-to-five-minute lessons on the essentials — wudu, salah, fasting, zakat and more. Every step from the Quran and the authentic hadith, sources on every lesson.</p></div>' +
    '<div class="x-grid">' + LESSONS.map(l =>
      '<button type="button" class="x-tile" data-lesson="' + l.id + '">' +
        '<span class="xt-ic">' + (ICONS[l.ic] || ICONS.lessons) + '</span>' +
        '<span class="xt-t">' + xEsc(l.t) + '</span>' +
        '<span class="xt-s">' + xEsc(l.m) + '</span>' +
      '</button>').join('') + '</div>';
  wrap.querySelectorAll('[data-lesson]').forEach(b => {
    b.onclick = () => { lessonOpen = b.dataset.lesson; lessonsInit(); try { wrap.scrollIntoView({ block: 'start' }); } catch (e) {} };
  });
  try { applyIcons(); } catch (e) {}
}

/* ============================== QUIZ & DAILY CHALLENGE ==============================
   (user request: "Islamic quiz / daily challenge (gamified)") — XP,
   levels and a daily streak. */
let quizState = null;   /* the live round */
function quizDayKey() { return streakDayKey(); }
function quizStats() {
  const s = Object.assign({ xp: 0, streak: 0, lastDay: '', best: 0, played: [] }, Store.get('quiz.stats', {}));
  if (s.lastDay !== quizDayKey()) {
    s.streak = 0;      /* a missed day breaks it — play daily to keep it */
    s.lastDay = quizDayKey();
  }
  return s;
}
function quizSaveStats(s) { Store.set('quiz.stats', s); }
function quizLevel(xp) { return Math.floor(Math.sqrt(xp / 25)) + 1; }
function quizDailySet() {
  /* a date-seeded pick of 10 — the same set for everyone all day */
  const key = quizDayKey();
  let seed = 0;
  for (const c of key) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const idx = [];
  let s2 = seed || 1;
  while (idx.length < Math.min(10, QUIZ_BANK.length)) {
    s2 = (s2 * 1103515245 + 12345) >>> 0;
    const i = s2 % QUIZ_BANK.length;
    if (idx.indexOf(i) < 0) idx.push(i);
  }
  return idx.map(i => QUIZ_BANK[i]);
}
function quizInit() {
  const wrap = xhtml('quiz-body');
  if (!wrap || typeof QUIZ_BANK === 'undefined') return;
  if (quizState) return quizRenderRound(wrap);
  const st = quizStats();
  const didDaily = (st.played || []).indexOf(quizDayKey()) >= 0;
  const lvl = quizLevel(st.xp);
  wrap.innerHTML =
    '<div class="x-hero"><h3>Islamic Quiz</h3><p>Learn by playing — every answer carries its source. ' + QUIZ_BANK.length + ' verified questions across the Quran, the prophets, the Companions, fiqh, seerah and the hadith.</p></div>' +
    '<div class="x-stats">' +
      '<div class="x-stat"><b>' + lvl + '</b><span>Level</span></div>' +
      '<div class="x-stat"><b>' + st.xp + '</b><span>XP</span></div>' +
      '<div class="x-stat"><b>' + (st.streak || 0) + '</b><span>Day streak</span></div>' +
      '<div class="x-stat"><b>' + (st.best || 0) + '</b><span>Best score</span></div>' +
    '</div>' +
    '<div class="x-card"><h4>Daily challenge</h4>' +
      '<p class="x-note">10 fresh questions every day — the same set for everyone. ' + (didDaily ? 'You have played today\'s challenge ✓ — play again for practice (XP still counts).' : 'Play today\'s set and keep your streak alive.') + '</p>' +
      '<button type="button" class="ob-btn" id="quiz-daily" style="width:auto;padding:12px 18px;margin-top:8px">' + (didDaily ? 'Play again (practice)' : 'Start today\'s challenge') + '</button></div>' +
    '<div class="x-card"><h4>Practice by category</h4>' +
      '<div class="x-grid">' +
        ['Quran', 'Prophets', 'Sahaba', 'Seerah', 'Fiqh', 'Hadith', 'Names'].map(c =>
          '<button type="button" class="x-tile" data-qcat="' + c + '"><span class="xt-ic">' + ICONS.quiz + '</span><span class="xt-t">' + c + '</span><span class="xt-s">' + QUIZ_BANK.filter(q => q.cat === c).length + ' questions</span></button>').join('') +
      '</div></div>';
  const d = xhtml('quiz-daily');
  if (d) d.onclick = () => { quizState = { set: quizDailySet(), i: 0, score: 0, daily: true }; quizInit(); };
  wrap.querySelectorAll('[data-qcat]').forEach(b => {
    b.onclick = () => {
      const cat = b.dataset.qcat;
      const set = QUIZ_BANK.filter(q => q.cat === cat).sort(() => Math.random() - 0.5).slice(0, 10);
      quizState = { set: set, i: 0, score: 0, daily: false };
      quizInit();
    };
  });
  try { applyIcons(); } catch (e) {}
}
function quizRenderRound(wrap) {
  const st = quizState;
  /* V32 (user report: "after 1st question 2nd one is getting frozen"):
     the answer lock lives on the quiz-body element itself and survived
     the re-render of question 2 — every tap on an option hit the stale
     lock and died. The lock is cleared for EVERY new question here. */
  try { wrap.removeAttribute('data-locked'); } catch (e) {}
  if (st.i >= st.set.length) return quizFinish(wrap);
  const q = st.set[st.i];
  wrap.innerHTML =
    '<div class="x-hero"><h3>Question ' + (st.i + 1) + ' of ' + st.set.length + '</h3><p>Category: ' + xEsc(q.cat) + ' · Score: ' + st.score + '</p></div>' +
    '<div class="x-card"><h4 style="line-height:1.5">' + xEsc(q.q) + '</h4>' +
      '<div style="display:grid;gap:9px;margin-top:10px">' +
        q.o.map((o, i) =>
          '<button type="button" class="x-chip" data-qa="' + i + '" style="text-align:left;padding:12px 14px;border-radius:13px">' + xEsc(o) + '</button>').join('') +
      '</div>' +
      '<div class="x-src" id="quiz-why" style="display:none"><span data-icon="doc"></span><span id="quiz-why-t"></span></div>' +
      '<div id="quiz-next" style="display:none;margin-top:12px"><button type="button" class="ob-btn" id="quiz-next-btn" style="width:auto;padding:11px 18px">Next</button></div>' +
    '</div>';
  wrap.querySelectorAll('[data-qa]').forEach(b => {
    b.onclick = () => {
      if (wrap.dataset.locked === '1') return;
      wrap.dataset.locked = '1';
      const pick = +b.dataset.qa;
      const ok = pick === q.a;
      if (ok) { st.score++; b.classList.add('on'); }
      else { b.style.borderColor = 'var(--danger)'; b.style.color = 'var(--danger)'; }
      const right = wrap.querySelector('[data-qa="' + q.a + '"]');
      if (right) { right.classList.add('on'); }
      const why = xhtml('quiz-why'), wt = xhtml('quiz-why-t');
      if (why) why.style.display = 'flex';
      if (wt) wt.textContent = q.c;
      const nx = xhtml('quiz-next');
      if (nx) nx.style.display = 'block';
      const nb2 = xhtml('quiz-next-btn');
      if (nb2) nb2.onclick = () => { quizState.i++; quizInit(); };
      try { if (ok) { navigator.vibrate && navigator.vibrate(15); } else { navigator.vibrate && navigator.vibrate([40, 60, 40]); } } catch (e) {}
    };
  });
  try { applyIcons(); } catch (e) {}
}
function quizFinish(wrap) {
  const st = quizState;
  const pct = Math.round(st.score / st.set.length * 100);
  const gained = st.score * 10 + (pct === 100 ? 50 : 0);
  const stats = quizStats();
  stats.xp += gained;
  if (st.daily) {
    if ((stats.played || []).indexOf(quizDayKey()) < 0) {
      stats.played = (stats.played || []).concat(quizDayKey()).slice(-60);
      stats.streak = (stats.streak || 0) + 1;
      stats.lastDay = quizDayKey();
    }
  }
  if (st.score > (stats.best || 0)) stats.best = st.score;
  quizSaveStats(stats);
  wrap.innerHTML =
    '<div class="x-hero"><h3>' + (pct === 100 ? 'Perfect, Alhamdulillah!' : pct >= 70 ? 'Well done!' : pct >= 40 ? 'Good — keep going' : 'Every try is learning') + '</h3>' +
      '<p>' + st.score + ' / ' + st.set.length + ' correct · ' + pct + '% · +' + gained + ' XP · Level ' + quizLevel(stats.xp) + '</p></div>' +
    '<div class="x-card"><h4>Review the sources</h4>' +
      st.set.map((q, i) =>
        '<p style="margin:8px 0 0"><b>Q' + (i + 1) + '.</b> ' + xEsc(q.q) + '<br><span class="x-note">→ ' + xEsc(q.o[q.a]) + ' — ' + xEsc(q.c) + '</span></p>').join('') +
    '</div>' +
    '<div style="display:flex;gap:10px;margin-top:12px">' +
      '<button type="button" class="ob-btn" id="quiz-again" style="flex:1">Play again</button>' +
      '<button type="button" class="ob-btn ghost" id="quiz-home" style="flex:1">Back to the hub</button>' +
    '</div>';
  quizState = null;
  const a = xhtml('quiz-again'), h = xhtml('quiz-home');
  if (a) a.onclick = () => { quizState = { set: QUIZ_BANK.slice().sort(() => Math.random() - 0.5).slice(0, 10), i: 0, score: 0, daily: false }; quizInit(); };
  if (h) h.onclick = () => xgo('more');
}

/* ============================== HIFZ TRACKER ==============================
   (user request: "Hifz (memorization) tracker with spaced repetition") —
   ranges + a Leitner ladder: each range climbs boxes 0→5 with review
   intervals [1, 2, 4, 7, 14, 30] days; a good review climbs a box, a
   missed review returns to box 0. */
const HIFZ_BOXES = [1, 2, 4, 7, 14, 30];
function hifzData() {
  return Object.assign({ ranges: [] }, Store.get('hifz', {}));
}
function hifzSave(d) { Store.set('hifz', d); }
function hifzDue(d) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return (d.ranges || []).filter(r => {
    const next = r.next ? new Date(r.next) : new Date(0);
    next.setHours(0, 0, 0, 0);
    return next <= today;
  });
}
function hifzInit() {
  const wrap = xhtml('hifz-body');
  if (!wrap) return;
  const d = hifzData();
  const due = hifzDue(d);
  const totalVerses = (d.ranges || []).reduce((a, r) => a + (r.to - r.from + 1), 0);
  const pct = Math.min(100, Math.round(totalVerses / 6236 * 1000) / 10);
  const surahOpts = (window.QURAN || []).map(s => '<option value="' + s.n + '">' + s.n + '. ' + xEsc(s.name) + '</option>').join('');
  wrap.innerHTML =
    '<div class="x-hero"><h3>Hifz — the memorisation tracker</h3>' +
      '<p>Add what you have memorised, range by range. Every range climbs a review ladder (1 → 2 → 4 → 7 → 14 → 30 days); a missed review goes back to the start — gently, without losing the range.</p></div>' +
    '<div class="x-stats">' +
      '<div class="x-stat"><b>' + (d.ranges || []).length + '</b><span>Ranges</span></div>' +
      '<div class="x-stat"><b>' + totalVerses + '</b><span>Ayahs</span></div>' +
      '<div class="x-stat"><b>' + pct + '%</b><span>of the Quran</span></div>' +
      '<div class="x-stat"><b>' + due.length + '</b><span>Due today</span></div>' +
    '</div>' +
    (due.length ? '<div class="x-card"><h4>Review today (' + due.length + ')</h4>' + due.map(r =>
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)">' +
        '<span style="flex:1;font-size:13px;font-weight:700">' + xEsc(hifzLabel(r)) + '</span>' +
        '<button type="button" class="x-chip on" data-hifz-ok="' + r.id + '">I remembered it</button>' +
        '<button type="button" class="x-chip" data-hifz-miss="' + r.id + '">Missed</button>' +
      '</div>').join('') + '</div>' : '') +
    '<div class="x-card"><h4>Add a memorised range</h4>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px">' +
        '<select id="hifz-surah" class="set-mode-select" style="flex:1;min-width:150px">' + surahOpts + '</select>' +
        '<label style="font-size:11px;color:var(--muted)">from ayah <input type="number" id="hifz-from" min="1" value="1" style="width:58px;padding:8px;border:1px solid var(--line);border-radius:9px"></label>' +
        '<label style="font-size:11px;color:var(--muted)">to <input type="number" id="hifz-to" min="1" value="3" style="width:58px;padding:8px;border:1px solid var(--line);border-radius:9px"></label>' +
        '<button type="button" class="x-chip on" id="hifz-add">Add</button>' +
      '</div></div>' +
    ((d.ranges || []).length ? '<div class="x-card"><h4>Your memorised ranges</h4>' + d.ranges.slice().reverse().map(r =>
      '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)">' +
        '<span style="flex:1;font-size:13px;font-weight:700">' + xEsc(hifzLabel(r)) + '</span>' +
        '<span class="x-note">box ' + (r.box || 0) + ' · next ' + (r.next || 'today') + '</span>' +
        '<button type="button" class="x-chip" data-hifz-del="' + r.id + '" aria-label="Remove">✕</button>' +
      '</div>').join('') + '</div>' : '') +
    '<div class="x-card"><h4>Advice from the sunnah</h4><p class="x-note">"The one who is skilled in the Quran is with the noble, righteous scribes; and the one who recites it stammering, finding it difficult, has two rewards" (Bukhari 4937, Muslim 798). Consistency beats volume: the Prophet\'s ﷺ counsel was that the most beloved deeds to Allah are the most constant, even if small (Bukhari 6464).</p></div>';

  const addBtn = xhtml('hifz-add');
  if (addBtn) addBtn.onclick = () => {
    const n = +xhtml('hifz-surah').value;
    const from = Math.max(1, +xhtml('hifz-from').value || 1);
    const to = Math.max(from, +xhtml('hifz-to').value || from);
    const sur = (window.QURAN || []).find(s => s.n === n);
    if (!sur) return;
    const clampedTo = Math.min(to, sur.ayahs || to);
    const dd = hifzData();
    dd.ranges = dd.ranges || [];
    dd.ranges.push({ id: Date.now(), n: n, name: sur.name, from: from, to: clampedTo, box: 0, next: streakDayKey() });
    hifzSave(dd);
    try { toast('Range added — review scheduled for tomorrow'); } catch (e) {}
    hifzInit();
  };
  wrap.querySelectorAll('[data-hifz-ok]').forEach(b => {
    b.onclick = () => {
      const dd = hifzData();
      const r = dd.ranges.find(x => String(x.id) === b.dataset.hifzOk);
      if (!r) return;
      r.box = Math.min(HIFZ_BOXES.length - 1, (r.box || 0) + 1);
      r.next = hifzNextDate(r.box);
      r.count = (r.count || 0) + 1;
      hifzSave(dd);
      try { toast('Reviewed — next in ' + HIFZ_BOXES[r.box] + ' days, insha\'Allah'); } catch (e) {}
      hifzInit();
    };
  });
  wrap.querySelectorAll('[data-hifz-miss]').forEach(b => {
    b.onclick = () => {
      const dd = hifzData();
      const r = dd.ranges.find(x => String(x.id) === b.dataset.hifzMiss);
      if (!r) return;
      r.box = 0; r.next = hifzNextDate(0);
      hifzSave(dd);
      try { toast('Back to box 1 — no loss, keep going'); } catch (e) {}
      hifzInit();
    };
  });
  wrap.querySelectorAll('[data-hifz-del]').forEach(b => {
    b.onclick = () => {
      const dd = hifzData();
      dd.ranges = (dd.ranges || []).filter(x => String(x.id) !== b.dataset.hifzDel);
      hifzSave(dd);
      hifzInit();
    };
  });
}
function hifzLabel(r) { return (r.name || ('Surah ' + r.n)) + ' ' + r.from + '–' + r.to; }
function hifzNextDate(box) {
  const d2 = new Date(); d2.setDate(d2.getDate() + HIFZ_BOXES[Math.max(0, box)]);
  return d2.getFullYear() + '-' + String(d2.getMonth() + 1).padStart(2, '0') + '-' + String(d2.getDate()).padStart(2, '0');
}

/* ============================== IQAMAH & SAHOOR ============================== */
function iqamahState() {
  return Object.assign({
    mode: 'offset',                     /* 'offset' (after adhan) or 'exact' (own times = mosque) */
    offsets: { fajr: 20, dhuhr: 15, asr: 15, maghrib: 5, isha: 10 },
    remind: true, remindBefore: 10,     /* reminder X minutes before iqamah */
    sahoorOn: false, sahoorBefore: 90  /* (user request: "with toogle if they keep it off then no alarm") */
  }, Store.get('iqamah', {}));
}
function iqamahInit() {
  const wrap = xhtml('iqamah-body');
  if (!wrap) return;
  const s = iqamahState();
  const t = (typeof todayTimes === 'function') ? todayTimes() : null;
  const fmt = (h) => { if (h == null) return '--:--'; const H = Math.floor(h), M = Math.round((h - H) * 60); return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); };
  const iq = {};
  ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(p => {
    if (t && t[p] != null) iq[p] = t[p] + (s.offsets[p] || 0) / 60;
  });
  wrap.innerHTML =
    '<div class="x-hero"><h3>Iqamah — the jamaat, separate from the adhan</h3>' +
      '<p>Set how many minutes after each adhan your mosque stands for prayer — the jamaat times compute themselves for every day from your adhan times (nothing to edit again). A reminder fires that many minutes before — while the site is open or the app is running.</p></div>' +
    '<div class="x-card"><h4>Iqamah offsets (minutes after the adhan)</h4>' +
      ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(p =>
        '<label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)">' +
          '<span style="flex:1;font-size:13px;font-weight:700">' + p.charAt(0).toUpperCase() + p.slice(1) + '</span>' +
          '<span class="x-note" style="width:110px">adhan ' + fmt(t ? t[p] : null) + ' → iqamah ' + fmt(iq[p] || null) + '</span>' +
          '<input type="number" min="0" max="120" value="' + (s.offsets[p] != null ? s.offsets[p] : 15) + '" data-iq="' + p + '" style="width:62px;padding:8px;border:1px solid var(--line);border-radius:9px"> min' +
        '</label>').join('') +
      '<button type="button" class="x-chip on" id="iq-save" style="margin-top:12px">Save iqamah</button></div>' +
    '<div class="x-card"><h4>Iqamah reminder</h4>' +
      '<div class="set-row" style="border:none;padding:4px 0">' +
        '<div class="s-ic">' + ICONS.bell + '</div>' +
        '<div class="s-info"><div class="s-title">Remind before iqamah</div><div class="s-sub">A banner + notification ' + s.remindBefore + ' minutes before the jamaah</div></div>' +
        '<button type="button" class="btn-small" id="iq-remind-toggle" style="background:' + (s.remind ? 'var(--accent);color:#fff' : 'var(--card2);color:var(--muted)') + '">' + (s.remind ? 'On' : 'Off') + '</button>' +
      '</div>' +
      '<label style="display:flex;align-items:center;gap:10px;padding:6px 0">Minutes before <input type="number" min="1" max="30" value="' + s.remindBefore + '" id="iq-remind-min" style="width:62px;padding:8px;border:1px solid var(--line);border-radius:9px"></label>' +
      '<p class="x-note">Honest limits: web reminders work while the site is open or the installed app is alive in the background; the Android APK carries native alarms.</p></div>' +
    '<div class="x-card"><h4>Suhoor alarm — Ramadan</h4>' +
      '<p class="x-note">Wakes you ' + s.sahoorBefore + ' minutes before Fajr, adjusting itself to each day\'s Fajr time. OFF means absolutely nothing fires.</p>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:10px">' +
        '<button type="button" class="x-chip' + (s.sahoorOn ? ' on' : '') + '" id="suhoor-toggle">' + (s.sahoorOn ? 'Suhoor alarm ON' : 'Suhoor alarm OFF') + '</button>' +
        '<label style="font-size:12px;color:var(--muted)">minutes before Fajr <input type="number" min="15" max="240" value="' + s.sahoorBefore + '" id="suhoor-min" style="width:62px;padding:8px;border:1px solid var(--line);border-radius:9px"></label>' +
      '</div>' +
      '<p class="x-note" style="margin-top:8px">Tonight: ' + (s.sahoorOn && t && t.fajr != null ? fmt(t.fajr - s.sahoorBefore / 60) + ' — for a Fajr at ' + fmt(t.fajr) : 'off') + '</p></div>';
  const sv = xhtml('iq-save');
  if (sv) sv.onclick = () => {
    const st = iqamahState();
    wrap.querySelectorAll('[data-iq]').forEach(inp => { st.offsets[inp.dataset.iq] = Math.max(0, +inp.value || 0); });
    const rm = xhtml('iq-remind-min'); if (rm) st.remindBefore = Math.min(30, Math.max(1, +rm.value || 10));
    const sm = xhtml('suhoor-min'); if (sm) st.sahoorBefore = Math.min(240, Math.max(15, +sm.value || 90));
    Store.set('iqamah', st);
    try { toast('Iqamah saved'); } catch (e) {}
    iqamahInit();
  };
  const rt = xhtml('iq-remind-toggle');
  if (rt) rt.onclick = () => { const st = iqamahState(); st.remind = !st.remind; Store.set('iqamah', st); iqamahInit(); };
  const st2 = xhtml('suhoor-toggle');
  if (st2) st2.onclick = () => {
    const st = iqamahState();
    st.sahoorOn = !st.sahoorOn;
    const sm = xhtml('suhoor-min'); if (sm) st.sahoorBefore = Math.min(240, Math.max(15, +sm.value || 90));
    Store.set('iqamah', st);
    try { toast(st.sahoorOn ? 'Suhoor alarm on — adjusts with Fajr each day' : 'Suhoor alarm off — nothing will fire'); } catch (e) {}
    iqamahInit();
  };
}
/* the scheduler: every 30 s while open, checks iqamah reminders + suhoor */
(function iqamahWatch() {
  setInterval(() => {
    try {
      const s = Store.get('iqamah', null);
      if (!s) return;
      const t = (typeof todayTimes === 'function') ? todayTimes() : null;
      if (!t) return;
      const now = new Date();
      const nowH = now.getHours() + now.getMinutes() / 60;
      const key = 'iq-fired-' + streakDayKey();
      const fired = Store.get(key, {});
      const hit = (k, msg, title) => {
        if (fired[k]) return;
        fired[k] = 1; Store.set(key, fired);
        try { toast(title + ' — ' + msg, 5000); } catch (e) {}
        try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Muslim Prayers', { body: title + ' — ' + msg, icon: 'icons/icon-192.png' }); } catch (e) {}
      };
      if (s.remind) {
        for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
          if (t[p] == null || s.offsets[p] == null) continue;
          const iqAt = t[p] + s.offsets[p] / 60;
          const remAt = iqAt - (s.remindBefore || 10) / 60;
          if (nowH >= remAt && nowH < iqAt) hit('r-' + p, 'iqamah in about ' + (s.remindBefore || 10) + ' minutes (' + Math.round(s.offsets[p]) + ' min after the adhan)', 'Iqamah — ' + p.charAt(0).toUpperCase() + p.slice(1));
        }
      }
      if (s.sahoorOn && t.fajr != null) {
        const swAt = t.fajr - (s.sahoorBefore || 90) / 60;
        if (nowH >= swAt && nowH < swAt + 0.02) hit('suhoor', 'Suhoor time — Fajr is at ' + fmtShort(t.fajr), 'Suhoor');
      }
    } catch (e) {}
  }, 30000);
})();
function fmtShort(h) {
  if (h == null) return '--:--';
  const H = Math.floor(h), M = Math.round((h - H) * 60);
  return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0');
}

/* ============================== QADA TRACKER ==============================
   (user request: "Qada prayer tracker (missed prayers to make up)") — a
   gentle ledger of prayers owed and prayers made up, never a scolding. */
function qadaData() {
  return Object.assign({ owed: [], madeUp: 0 }, Store.get('qada', {}));
}
function qadaInit() {
  const wrap = xhtml('qada-body');
  if (!wrap) return;
  const d = qadaData();
  const byPrayer = {};
  (d.owed || []).forEach(o => { byPrayer[o.p] = (byPrayer[o.p] || 0) + o.count; });
  const totalOwed = (d.owed || []).reduce((a, o) => a + o.count, 0);
  wrap.innerHTML =
    '<div class="x-hero"><h3>Qada — making up missed prayers</h3>' +
      '<p>A ledger between you and your Lord: add what you owe (from any time in your life), then tick it off prayer by prayer. No scolding — the Prophet\'s ﷺ way was mercy and making it easy: "Allah says: I am as My servant thinks of Me" (Bukhari 7405).</p></div>' +
    '<div class="x-stats">' +
      '<div class="x-stat"><b>' + totalOwed + '</b><span>Owed</span></div>' +
      '<div class="x-stat"><b>' + (d.madeUp || 0) + '</b><span>Made up</span></div>' +
      '<div class="x-stat"><b>' + (totalOwed + (d.madeUp || 0) ? Math.round((d.madeUp || 0) / (totalOwed + (d.madeUp || 0)) * 100) : 0) + '%</b><span>Progress</span></div>' +
    '</div>' +
    '<div class="x-card"><h4>Add missed prayers</h4>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px">' +
        '<select id="qada-prayer" class="set-mode-select" style="flex:1;min-width:120px">' +
          ['Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha', 'Witr'].map(p => '<option>' + p + '</option>').join('') + '</select>' +
        '<input type="number" id="qada-count" min="1" value="1" style="width:64px;padding:8px;border:1px solid var(--line);border-radius:9px">' +
        '<button type="button" class="x-chip on" id="qada-add">Add</button>' +
      '</div>' +
      '<p class="x-note" style="margin-top:8px">Add a day at a time or a period at once (e.g. 30 Asr).</p></div>' +
    (totalOwed ? '<div class="x-card"><h4>What is owed</h4>' +
      (d.owed || []).map((o, i) =>
        '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)">' +
          '<span style="flex:1;font-size:13px;font-weight:700">' + xEsc(o.p) + (o.note ? ' <span class="x-note">(' + xEsc(o.note) + ')</span>' : '') + '</span>' +
          '<span class="x-note">' + o.count + ' left</span>' +
          '<button type="button" class="x-chip on" data-qada-one="' + i + '">Prayed one</button>' +
          '<button type="button" class="x-chip" data-qada-del="' + i + '" aria-label="Remove">✕</button>' +
        '</div>').join('') +
      '<p class="x-note" style="margin-top:8px">Order of making up: the scholars of the four schools agree missed prayers are made up in order (the oldest first) where one can — and hurry is from taqwa.</p></div>'
      : '<div class="x-card"><h4>Clear, Alhamdulillah</h4><p class="x-note">Nothing owed. May Allah keep it so.</p></div>');
  const add = xhtml('qada-add');
  if (add) add.onclick = () => {
    const dd = qadaData();
    const p = xhtml('qada-prayer').value;
    const c = Math.max(1, +xhtml('qada-count').value || 1);
    dd.owed = dd.owed || [];
    const ex = dd.owed.find(o => o.p === p && !o.note);
    if (ex) ex.count += c; else dd.owed.push({ p: p, count: c });
    Store.set('qada', dd);
    try { toast(c + ' ' + p + ' added to the ledger'); } catch (e) {}
    qadaInit();
  };
  wrap.querySelectorAll('[data-qada-one]').forEach(b => {
    b.onclick = () => {
      const dd = qadaData();
      const o = dd.owed[+b.dataset.qadaOne];
      if (!o) return;
      o.count--; dd.madeUp = (dd.madeUp || 0) + 1;
      if (o.count <= 0) dd.owed.splice(dd.owed.indexOf(o), 1);
      Store.set('qada', dd);
      try { toast('One made up — may Allah accept it'); } catch (e) {}
      qadaInit();
    };
  });
  wrap.querySelectorAll('[data-qada-del]').forEach(b => {
    b.onclick = () => {
      const dd = qadaData();
      dd.owed.splice(+b.dataset.qadaDel, 1);
      Store.set('qada', dd);
      qadaInit();
    };
  });
}

/* ============================== TAHAJJUD TRACKER ============================== */
function tahajjudData() {
  return Object.assign({ days: {}, streak: 0, lastDay: '' }, Store.get('tahajjud', {}));
}
function tahajjudWindow() {
  /* last third of the night: from (Fajr - (Fajr - prev Maghrib)/3) to Fajr */
  const t = (typeof todayTimes === 'function') ? todayTimes() : null;
  if (!t || t.fajr == null || t.maghrib == null) return null;
  let magh = t.maghrib;
  if (magh > t.fajr) magh = t.fajr - 6;   /* rough: previous evening's maghrib */
  const night = t.fajr - magh;
  return { start: t.fajr - night / 3, end: t.fajr, fajr: t.fajr };
}
function tahajjudInit() {
  const wrap = xhtml('tahajjud-body');
  if (!wrap) return;
  const d = tahajjudData();
  const w = tahajjudWindow();
  const today = streakDayKey();
  const doneToday = !!(d.days && d.days[today]);
  /* last 30 nights mini calendar */
  const cells = [];
  for (let i = 29; i >= 0; i--) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const k = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
    const on = d.days && d.days[k];
    cells.push('<i style="width:9px;height:9px;border-radius:3px;background:' + (on ? 'var(--accent)' : 'var(--line)') + '" title="' + k + '"></i>');
  }
  wrap.innerHTML =
    '<div class="x-hero"><h3>Tahajjud — the night prayer</h3>' +
      '<p>"The best prayer after the fard is the prayer of the night" (Muslim 1163). "Our Lord descends every night to the lowest heaven in the last third of the night" (Bukhari 1145). Log your nights and build the streak.</p></div>' +
    (w ? '<div class="x-card"><h4>Tonight\'s window</h4>' +
      '<p>Last third of the night: <b>' + fmtShort(w.start) + ' – ' + fmtShort(w.end) + '</b> (before Fajr at ' + fmtShort(w.fajr) + ') — computed from your own prayer times.</p></div>' : '') +
    '<div class="x-stats">' +
      '<div class="x-stat"><b>' + (d.streak || 0) + '</b><span>Night streak</span></div>' +
      '<div class="x-stat"><b>' + Object.keys(d.days || {}).length + '</b><span>Total nights</span></div>' +
      '<div class="x-stat"><b>' + (doneToday ? '✓' : '—') + '</b><span>Last night</span></div>' +
    '</div>' +
    '<button type="button" class="ob-btn" id="taj-log" style="width:auto;padding:12px 20px;margin-bottom:12px">' + (doneToday ? 'Logged ✓ — tap to undo' : 'I prayed Tahajjud last night') + '</button>' +
    '<div class="x-card"><h4>Your last 30 nights</h4>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">' + cells.join('') + '</div></div>' +
    '<div class="x-card"><h4>How to begin</h4>' +
      '<p class="x-note">Two rak\'ahs are a beginning — "whoever wakes at night and wakes his wife and they pray two rak\'ahs, they are recorded among the men and women who remember Allah much" (Abu Dawud 1450, sahih). Witr closes the night. End with the du\'a — "our Lord descends… Is there anyone asking, that I may give?" (Bukhari 1145).</p></div>';
  const lg = xhtml('taj-log');
  if (lg) lg.onclick = () => {
    const dd = tahajjudData();
    const t2 = streakDayKey();
    if (dd.days && dd.days[t2]) { delete dd.days[t2]; dd.streak = Math.max(0, (dd.streak || 0) - 1); }
    else {
      dd.days = dd.days || {};
      dd.days[t2] = 1;
      /* streak counts consecutive nights */
      if (dd.lastDay && dd.lastDay !== t2) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
        dd.streak = dd.days[yk] ? (dd.streak || 0) + 1 : 1;
      } else if (!dd.lastDay) dd.streak = 1;
      dd.lastDay = t2;
      try { toast('Tahajjud logged — taqabbal Allah'); } catch (e) {}
    }
    Store.set('tahajjud', dd);
    tahajjudInit();
  };
}

/* ============================== THE FIRST-RUN GATE ==============================
   (the full brief is quoted in app.html above the markup). It runs BEFORE
   the location sheet: accept the terms → then location → then the app.
   Returning users never see it again. */
function onboardInit() {
  const ob = xhtml('onboard');
  if (!ob) return;
  let accepted = false;
  try { accepted = !!Store.get('onboard.ok', false); } catch (e) { accepted = true; }
  if (accepted) { ob.classList.remove('show'); ob.setAttribute('aria-hidden', 'true'); return; }
  /* first visit: hold the veil until the terms are accepted. The app's own
     first-run location flow waits behind this gate. */
  ob.classList.add('show');
  ob.setAttribute('aria-hidden', 'false');
  try {
    const boot = document.getElementById('loading-veil');
    if (boot) boot.style.display = 'none';
    /* keep the app's location sheet from opening underneath the gate:
       fastLocateIP opens it on boot for a fresh visitor; we re-open it
       ourselves at step 3 instead. */
  } catch (e) {}
  let step = 0;
  const showStep = (n) => {
    step = n;
    for (const i of [0, 1, 2]) {
      const el = xhtml('ob-step-' + i);
      if (el) el.hidden = i !== n;
      const dot = xhtml('ob-dot-' + i);
      if (dot) dot.classList.toggle('on', i <= n);
    }
  };
  showStep(0);
  const n0 = xhtml('ob-next-0'); if (n0) n0.onclick = () => showStep(1);
  const b1 = xhtml('ob-back-1'); if (b1) b1.onclick = () => showStep(0);
  const chk = xhtml('ob-accept');
  const n1 = xhtml('ob-next-1');
  if (chk) chk.onchange = () => { if (n1) n1.disabled = !chk.checked; };
  if (n1) n1.onclick = () => {
    Store.set('onboard.ok', true);
    Store.set('onboard.at', Date.now());
    showStep(2);
  };
  const closeGate = () => {
    ob.classList.remove('show');
    ob.setAttribute('aria-hidden', 'true');
  };
  const gps = xhtml('ob-gps');
  if (gps) gps.onclick = () => {
    closeGate();
    try { if (typeof raceForLocation === 'function') { raceForLocation(); } } catch (e) {}
    try { if (typeof openLocatingSheet === 'function') openLocatingSheet(); } catch (e) {}
  };
  const city = xhtml('ob-city');
  if (city) city.onclick = () => {
    closeGate();
    try { if (typeof openCitySheet === 'function') openCitySheet(); } catch (e) {}
  };
  const later = xhtml('ob-later');
  if (later) later.onclick = () => {
    closeGate();
    try { toast('Set your city anytime — Home → the location banner'); } catch (e) {}
  };
  const done = xhtml('ob-done');
  if (done) done.onclick = closeGate;
  ob.querySelectorAll('[data-ob-legal]').forEach(b => {
    b.onclick = () => {
      try { openLegalPage(b.dataset.obLegal); } catch (e) {}
    };
  });
}

/* ============================== WIRING ============================== */
/* the sub-page Back buttons (data-back) of the new pages */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-back]').forEach(b => {
    if (b.__xb) return; b.__xb = 1;
    b.onclick = () => {
      const dest = b.dataset.back || 'more';
      try { showPage(dest); } catch (e) {}
    };
  });
  /* the gate runs on every fresh load until accepted */
  setTimeout(onboardInit, 60);
});
/* the gate also on direct script-load (the event may already have passed) */
if (document.readyState !== 'loading') {
  setTimeout(onboardInit, 60);
}


/* ============================== V36 · THE RAKAT GUIDE ==============================
   (user request: "how many prayers and in each prayer how many jamat like
   sunnat farz wajib nafil ishraqh … what are these when click show the
   meaning of all these … do proper researcha and how to read and stuff
   and give the surah link so when i click it should open in quran") */
function quranGotoSurah(n, ayah) {
  n = +n; if (!n || n < 1 || n > 114) return;
  try {
    const selEl = document.getElementById('q-surah');
    if (selEl) {
      selEl.value = n;
      /* v3.7.4 FIX (user report: "it is taking me to quran but on display
         the surah is not changing"): the surah picker is a custom button
         (upgradeSelect hides the native select and paints .cs-btn). A raw
         .value set fires NO change event, so the visible button kept the
         OLD surah name while the body rendered the new one. Sync the
         button label explicitly, exactly like goSurah does. */
      try { if (typeof csSyncBtn === 'function') csSyncBtn(selEl); } catch (e0) {}
    }
    Store.set('quran.surah', n);
    currentAyah = 0;
    showPage('quran');
    renderSurah();
    const pages = document.getElementById('pages');
    if (pages) pages.scrollTop = 0;
    /* v3.7.4: an ayah reference (e.g. "Open Quran 4:103") lands ON the
       verse, not just the surah. The reader can re-render async (an
       online translation fetch), so the seek retries a few beats. */
    const target = +ayah;
    if (target > 0) {
      let tries = 0, done = false;
      const seek = () => {
        if (done || currentPage !== 'quran') return;
        const el = document.querySelector('#quran-body [data-a="' + target + '"]');
        if (el) {
          done = true;
          try {
            el.scrollIntoView({ behavior:'smooth', block:'center' });
            el.classList.add('rk-ayah-flash');
            setTimeout(() => el.classList.remove('rk-ayah-flash'), 2800);
          } catch (e1) {}
        } else if (++tries < 10) setTimeout(seek, 220);
      };
      setTimeout(seek, 200);
    }
  } catch (e) { try { showPage('quran'); } catch (e2) {} }
}
function rakSurahChips(list) {
  if (!list || !list.length) return '';
  return '<div class="rk-surahs">' + list.map(s =>
    '<button type="button" class="rk-slink" data-rk-surah="' + s[0] + '">' +
    '<span data-icon="book"></span>' + xEsc(s[1]) + '</button>').join('') + '</div>';
}
function rakBindSurahs(wrap) {
  wrap.querySelectorAll('[data-rk-surah]').forEach(b => {
    b.onclick = () => quranGotoSurah(b.dataset.rkSurah, b.dataset.rkAyah || 0);
  });
  try { applyIcons(); } catch (e) {}
}
/* the solid kind colors — shared by the legend, the bars, the count
   squares; kept fixed so the legend never drifts from the rows */
const RAK_KIND_SOLID = {
  fard:'#b04343', wajib:'#b06a1e', sunnahM:'#0d7a57', sunnahG:'#4a5fa8', nafl:'#7d8590'
};
function rakQBtn(q) {
  /* v3.7.4: the button carries BOTH the surah and the ayah — "Open
     Quran 4:103" now lands on the verse itself, not just the surah. */
  if (!q) return '';
  return '<button type="button" class="rk-slink" data-rk-surah="' + q[0] + '" data-rk-ayah="' + q[1] + '"><span data-icon="book"></span>Open Quran ' + q[0] + ':' + q[1] + '</button>';
}
/* ============================== V37 · THE RAKAT GUIDE (rebuilt) ==============================
   (user request, verbatim: "i have pasted the rakat guide page new ui/ux
   blend it in our app and site and make use of it … use the ui/ux but
   theme will be ours"). The pasted reference's UX on our theme tokens
   and our verified data: a summary banner (17 · 12 · 3) · the kinds as
   REAL tappable rows (the old chips did not look like buttons) · the
   five daily prayers as list rows with proportional unit bars and an
   optional-units switch · a detail view with FOUR tabs (Rakats · Why ·
   Dua · How, the how as a numbered timeline) · the special prayers ·
   the day's totals · why we pray · the color legend. */
/* ============================== V37 · THE RAKAT GUIDE (rebuilt) ==============================
   (user request, verbatim: "i have pasted the rakat guide page new ui/ux
   blend it in our app and site and make use of it … use the ui/ux but
   theme will be ours"). Round 2 (user: "when im clicking something how
   the hell will i know something opened under … it should open
   different page"): every section now SWAPS to a full detail view with
   a Back button — the kinds, the five daily prayers AND the special
   prayers (the specials also got the modern rows). The day's totals
   live inside the top banner now (one place, readable), not as a
   duplicate card below. */
function rakatInit() {
  const wrap = xhtml('rakat-body');
  if (!wrap) return;

  /* ---------- shared helpers ---------- */
  const allUnits = p => [].concat(p.rows || [], [{ n: p.fard, kind: 'fard', label: p.fard + ' Fard' }], p.rowsAfter || []);
  const isOpt = u => u.kind === 'sunnahG' || u.kind === 'nafl';
  const totalOf = (p, opt) => allUnits(p).filter(u => opt || !isOpt(u)).reduce((a, u) => a + (u.n || 0), 0);
  const unitName = u => u.kind === 'fard' ? 'Fard' : String(u.label || '').replace(/^\d+\s*/, '').split(' (')[0].trim();
  const ordFor = i => i === 0 ? 'Pray first' : 'Then the ' + (i + 1) + (i === 1 ? 'nd' : i === 2 ? 'rd' : 'th');
  const kindSolid = k => RAK_KIND_SOLID[k] || RAK_KIND_SOLID.nafl;
  const optCls = u => isOpt(u) ? ' rk2-opt' : '';
  /* one row of the day's totals, inside the banner */
  const sumRow = (t, k) =>
    '<div class="rk2-sn-row"><i style="background:' + kindSolid(k) + '"></i><b>' + xEsc(t.n) + ' ' +
      xEsc(t.label.replace(/\s*\(.*?\)\s*/g, '')) + '</b><span>— ' + xEsc(t.note) + '</span></div>';
  /* which kind a special prayer is (colors its row + count square) */
  const SP_KIND = {
    witr:'wajib', tahajjud:'nafl', ishraq:'nafl', duha:'nafl', tahiyya:'nafl', taubah:'nafl',
    tasbih:'nafl', istikhara:'nafl', hajah:'nafl', jumuah:'fard', eid:'wajib', taraweeh:'sunnahM',
    awwabin:'nafl', wudu:'nafl', janazah:'fard', khawf:'fard', istisqa:'sunnahG', kusuf:'sunnahG'
  };
  const spNum = sp => { const m = String(sp.rakat).match(/\d+/); return m ? m[0] : null; };
  /* the row pill shows the FIRST form only ("3 (Hanafi)", "8 + witr"),
     cut cleanly at a natural separator — the full list of forms is one
     tap away in the prayer's own page */
  const spShort = sp => {
    let t = String(sp.rakat).split('·')[0].trim();
    for (const sep of [' (', '; ', ' — ']) {
      const i = t.indexOf(sep);
      if (t.length > 24 && i >= 1) { t = t.slice(0, i).trim(); break; }
    }
    if (t.length > 24) {
      const cut = t.slice(0, 22);
      const sp2 = cut.lastIndexOf(' ');
      t = (sp2 > 6 ? cut.slice(0, sp2) : cut).trim() + '…';
    }
    return t;
  };

  /* the proportional unit bar — one rounded bar per unit group */
  const unitBar = (p, opt) => '<span class="rk2-bars" aria-hidden="true">' +
    allUnits(p).filter(u => opt || !isOpt(u)).map(u =>
      '<span class="rk2-bar' + (isOpt(u) ? ' rk2-opt' : '') + '" style="width:' + Math.max(8, (u.n || 0) * 5) + 'px;background:' + kindSolid(u.kind) + '"></span>').join('') + '</span>';

  /* the Dua card — the pasted reference's Pc card, our fonts/colors */
  const duaCard = d =>
    '<article class="rk2-dua">' +
      '<p class="rk2-dua-when">' + xSaw(d.when) + '</p>' +
      '<p class="rk2-dua-ar" dir="rtl">' + xSaw(d.ar) + '</p>' +
      '<p class="rk2-dua-tr"><i>' + xSaw(d.tr) + '</i></p>' +
      '<p class="rk2-dua-en">' + xSaw(d.en) + '</p>' +
      '<p class="rk2-dua-src">' + xSaw(d.src || d.ref) + '</p>' +
    '</article>';

  /* the How steps — numbered timeline from the units (daily) or the how[] text (specials) */
  const howSteps = (p, opt) => {
    const us = allUnits(p).filter(u => opt || !isOpt(u));
    const steps = [{ title:'Intention & opening takbir', line:'Face the qibla, intend this prayer, say Allahu Akbar.' }];
    us.forEach((u, i) => {
      steps.push({
        title: (i + 1) + '. ' + u.n + ' rak\'ah' + (u.n > 1 ? 's' : '') + ' — ' + unitName(u) + (isOpt(u) ? ' (optional)' : ''),
        line: u.note || (u.kind === 'fard' && u.n > 2 ? 'Fatiha + surah in the 1st & 2nd rak\'ah; Fatiha only after that.' : 'Fatiha + surah in every rak\'ah.')
      });
      if (u.n >= 3) steps.push({ title:'Sit for tashahhud', line:'After the 2nd rak\'ah, and again at the end of this unit.' });
    });
    steps.push({ title:'Salam', line:'End with salam to the right, then the left.' });
    return steps;
  };
  const timeline = steps =>
    '<div class="rk2-timeline">' + steps.map((s, i) =>
      '<div class="rk2-step"><span class="rk2-stepn">' + (i + 1) + '</span>' +
        '<div class="rk2-stepcard"><p class="rk2-stept">' + xSaw(s.title) + '</p><p class="rk2-stepl">' + xSaw(s.line) + '</p></div>' +
      '</div>').join('') + '</div>';

  /* ---------- the optional-units switch ---------- */
  let showOpt = true;
  try { showOpt = localStorage.getItem('rk.opt') !== '0'; } catch (e) {}
  const applyOpt = () => {
    wrap.classList.toggle('rk2-noopt', !showOpt);
    const sw = wrap.querySelector('#rk2-optsw');
    if (sw) { sw.setAttribute('aria-checked', showOpt ? 'true' : 'false'); sw.classList.toggle('on', showOpt); }
    wrap.querySelectorAll('[data-rk-count]').forEach(el => {
      const p = RAKAT_DAILY.find(x => x.key === el.dataset.rkCount);
      if (p) el.innerHTML = '<b>' + totalOf(p, showOpt) + '</b> rak\'ahs';
    });
    const heroN = wrap.querySelector('#rk2-hero-n');
    if (heroN && heroN.dataset.key) {
      const p = RAKAT_DAILY.find(x => x.key === heroN.dataset.key);
      if (p) heroN.innerHTML = '<b>' + totalOf(p, showOpt) + '</b><span>' + (totalOf(p, showOpt) > 1 ? 'rak\'ahs' : 'rak\'ah') + '</span>';
    }
    if (openedDaily && dailyDetail) {
      const p = RAKAT_DAILY.find(x => x.key === openedDaily);
      if (p) {
        const hb = dailyDetail.querySelector('.rk2-hero-bar');
        if (hb) hb.innerHTML = unitBar(p, showOpt);
        renderDailyTab(p, curTab, true);
      }
    }
  };

  /* ---------- the static layout ---------- */
  wrap.innerHTML =
    '<div class="x-hero"><h3>How many units — and what they all are</h3>' +
      '<p>Every prayer of the day and every special prayer, unit by unit: what each KIND means, what to recite, why we pray it — every claim with its reference, and every surah opens in this app\'s own Quran.</p></div>' +

    /* the banner + the day's totals, merged into ONE place (no duplicate card below) */
    '<div class="rk2-sumcard" role="group" aria-label="The day at a glance">' +
      '<div class="rk2-sum">' +
        '<div><b>17</b><span>Fard<br>daily</span></div>' +
        '<div><b>12</b><span>Sunnah<br>Muakkadah</span></div>' +
        '<div><b>3</b><span>Witr<br>(Hanafi)</span></div>' +
      '</div>' +
      '<div class="rk2-sn">' + sumRow(RAKAT_TOTALS[0], 'fard') + sumRow(RAKAT_TOTALS[1], 'sunnahM') +
        sumRow(RAKAT_TOTALS[2], 'wajib') + sumRow(RAKAT_TOTALS[3], 'sunnahG') + sumRow(RAKAT_TOTALS[4], 'nafl') + '</div>' +
    '</div>' +

    /* ---------- KINDS: one card, the rows swap to the kind's own view ---------- */
    '<div class="x-card" id="rk2-kinds-sec">' +
      '<h4>What the kinds mean</h4>' +
      '<p class="x-note" style="margin-bottom:10px">Every unit in this guide is one of these kinds. Tap a kind — its own page opens with exactly what it means, and its proof.</p>' +
      '<div id="rk2-kinds-list" class="rk2-kinds">' + RAKAT_KINDS.map(k =>
        '<button type="button" class="rk2-kind" data-rk-kind="' + k.k + '">' +
          '<span class="rk2-kind-dot" style="background:' + kindSolid(k.k === 'rawatib' ? 'sunnahM' : k.k) + '"></span>' +
          '<span class="rk2-kind-txt"><b dir="rtl">' + k.ar + '</b><i>' + xEsc(k.name.split('—')[0]) + '</i></span>' +
          '<span class="rk2-kind-chev" data-icon="chevR"></span>' +
        '</button>').join('') + '</div>' +
      '<div id="rk2-kinds-view" hidden></div>' +
    '</div>' +

    /* ---------- DAILY: one card with the switch ALWAYS in its header ---------- */
    '<div class="x-card" id="rk2-daily-sec">' +
      '<div class="rk2-dailyh"><h4 style="margin:0">The five daily prayers</h4>' +
        '<span class="rk2-optrow"><span class="rk2-optlbl"><b>Optional units</b><small>the lighter sunnah &amp; nafl</small></span>' +
        '<button type="button" class="rk2-optsw" id="rk2-optsw" role="switch" aria-checked="true" aria-label="Show optional units"><span></span></button></span></div>' +
      '<p class="x-note" style="margin:6px 0 10px">The unit bar shows every part to scale — color by kind, dimmed means optional. Tap a prayer — its own page opens with every unit, the why, the duas and how to pray it.</p>' +
      '<div id="rk2-daily-list" class="rk2-list">' + RAKAT_DAILY.map((p, i) =>
        '<button type="button" class="rk2-row" data-rk-open="' + p.key + '" style="animation-delay:' + (i * 55) + 'ms">' +
          '<span class="rk2-ic" data-icon="' + (p.icon || 'clock') + '"></span>' +
          '<span class="rk2-mid">' +
            '<span class="rk2-name">' + xEsc(p.name.split('—')[0]) + ' <i dir="rtl">' + p.ar + '</i></span>' +
            unitBar(p, true) +
          '</span>' +
          '<span class="rk2-total" data-rk-count="' + p.key + '"><b>' + totalOf(p, true) + '</b> rak\'ahs</span>' +
          '<span class="rk2-chev" data-icon="chevR"></span>' +
        '</button>').join('') + '</div>' +
      '<div id="rk2-daily-view" hidden></div>' +
    '</div>' +

    /* ---------- SPECIALS: one card, modern rows, own views ---------- */
    '<div class="x-card" id="rk2-spec-sec">' +
      '<h4>The special prayers — at least once in a life</h4>' +
      '<p class="x-note" style="margin-bottom:10px">The Witr of every night · Taubah after every fall · Istikhara at every crossroads · Tasbih at least once · Ishraq, Duha, Tahajjud, the Eid prayers with BOTH takbir schools, Taraweeh with BOTH counts, and the rare ones — the fear prayer, the rain prayer, the eclipse. Tap any prayer — its own page opens.</p>' +
      '<div id="rk2-spec-list" class="rk2-splist">' + RAKAT_SPECIAL.map((sp, i) => {
        const num = spNum(sp);
        return '<button type="button" class="rk2-sprow" data-rk-sp="' + sp.key + '" style="animation-delay:' + (i * 40) + 'ms">' +
          (num ? '<span class="rk2-spcount" style="background:' + kindSolid(SP_KIND[sp.key] || 'nafl') + '">' + num + '</span>'
               : '<span class="rk2-spcount" style="background:' + kindSolid(SP_KIND[sp.key] || 'nafl') + '"><span data-icon="mosque"></span></span>') +
          '<span class="rk2-spmid">' +
            '<span class="rk2-spname">' + xEsc(sp.name.split('—')[0]) + ' <i dir="rtl">' + sp.ar + '</i></span>' +
            '<span class="rk2-sponce">' + xSaw(sp.once) + '</span>' +
          '</span>' +
          (spShort(sp) !== String(num) ? '<span class="rk2-sprak">' + xEsc(spShort(sp)) + '</span>' : '') +
          '<span class="rk2-chev" data-icon="chevR"></span>' +
        '</button>';
      }).join('') + '</div>' +
      '<div id="rk2-spec-view" hidden></div>' +
    '</div>' +

    /* why we pray */
    '<div class="x-card"><h4>Why we pray</h4><div class="rk2-why">' + WHY_WE_PRAY.map((w, i) =>
      '<article class="rk2-whycard" style="animation-delay:' + (i * 60) + 'ms">' +
        '<h3>' + xEsc(w.title) + '</h3>' +
        '<p>' + xSaw(w.text) + '</p>' +
        '<p class="rk2-ref">' + xSaw(w.ref) + '</p>' +
      '</article>').join('') + '</div></div>' +

    /* the legend */
    '<div class="rk2-legend" aria-label="What the colors mean">' +
      ['fard','wajib','sunnahM','sunnahG','nafl'].map(k =>
        '<span><i style="background:' + kindSolid(k) + '"></i>' +
        (k === 'sunnahM' ? 'Sunnah Muakkadah' : k === 'sunnahG' ? 'Sunnah Ghayr Muakkadah' : k === 'nafl' ? 'Nafl' : k === 'wajib' ? 'Wajib (Witr)' : 'Fard') + '</span>').join('') +
    '</div>';

  /* ---------- section swap helper: show ONE of the two views ---------- */
  const swapTo = (listEl, detailEl, showDetail) => {
    if (listEl) listEl.hidden = showDetail;
    if (detailEl) detailEl.hidden = !showDetail;
  };

  /* ---------- KINDS: row tap -> the kind's own page ---------- */
  const kindsCard = xhtml('rk2-kinds-list');
  const kindsDetail = xhtml('rk2-kinds-view');
  const openKind = k => {
    const kd = RAKAT_KINDS.find(x => x.k === k);
    if (!kd || !kindsDetail) return;
    wrap.querySelectorAll('.rk2-kind.on').forEach(x => x.classList.remove('on'));
    kindsDetail.innerHTML =
      '<button type="button" class="rk2-back" data-rk-kindback="1"><span data-icon="chevL"></span>All kinds</button>' +
      '<div class="rk2-khero">' +
        '<span class="rk2-khero-dot" style="background:' + kindSolid(kd.k === 'rawatib' ? 'sunnahM' : kd.k) + '"></span>' +
        '<span class="rk2-khero-t">' +
          '<span class="rk2-khero-ar" dir="rtl">' + kd.ar + '</span>' +
          '<span class="rk2-khero-n">' + xEsc(kd.name) + '</span>' +
        '</span>' +
      '</div>' +
      '<p style="font-size:13.5px; line-height:1.9; color:var(--text); margin:12px 0 0"><b>What it means:</b> ' + xSaw(kd.what) + '</p>' +
      '<p class="rk2-ref" style="border-top:none;padding-top:0;line-height:1.9;font-weight:700"><b>Why:</b> ' + xSaw(kd.why) + '</p>' +
      (kd.q ? '<div class="rk2-qrow">' + rakQBtn(kd.q) + '</div>' : '');
    kindsDetail.querySelector('[data-rk-kindback]').onclick = () => swapTo(kindsCard, kindsDetail, false);
    rakBindSurahs(kindsDetail);
    try { applyIcons(); } catch (e) {}
    swapTo(kindsCard, kindsDetail, true);
    try { kindsDetail.scrollIntoView({ behavior:'smooth', block:'start' }); } catch (e) {}
  };
  wrap.querySelectorAll('.rk2-kind').forEach(b => { b.onclick = () => openKind(b.dataset.rkKind); });

  /* ---------- DAILY: row tap -> the prayer's own page ---------- */
  const dailyCard = xhtml('rk2-daily-list');
  const dailyDetail = xhtml('rk2-daily-view');
  let openedDaily = null, curTab = 'rakats';
  const closeDaily = () => {
    openedDaily = null;
    curTab = 'rakats';
    dailyDetail.innerHTML = '';
    swapTo(dailyCard, dailyDetail, false);
  };
  const renderDailyTab = (p, tab, noScroll) => {
    const body = dailyDetail.querySelector('#rk2-tabbody');
    if (!body) return;
    curTab = tab;
    let html = '';
    if (tab === 'rakats') {
      const us = allUnits(p).filter(u => showOpt || !isOpt(u));
      html =
        '<div class="rk2-units">' + us.map((u, i) =>
          '<div class="rk2-unit' + optCls(u) + '">' +
            '<span class="rk2-ucount" style="background:' + kindSolid(u.kind) + ';opacity:' + (isOpt(u) ? .55 : 1) + '">' + u.n + '</span>' +
            '<span class="rk2-utxt"><b>' + u.n + ' rak\'ah' + (u.n > 1 ? 's' : '') + ' · ' + xEsc(unitName(u)) + (isOpt(u) ? ' — optional' : '') + '</b>' +
              '<i>' + ordFor(i) + '</i>' +
              (u.note ? '<small>' + xSaw(u.note) + '</small>' : '') + '</span>' +
          '</div>').join('') + '</div>' +
        '<div class="rk2-totalbar"><span>Total</span><b>' + totalOf(p, showOpt) + ' rak\'ahs</b></div>' +
        (p.q ? '<div class="rk2-qrow">' + rakQBtn(p.q) + '</div>' : '') +
        '<p class="x-note" style="text-align:center;margin-top:10px">Hanafi order shown — the schools differ on some sunnahs; follow your madhab or imam.</p>';
    } else if (tab === 'why') {
      html = (p.why ? '<article class="rk2-whycard"><h3>Why ' + xEsc(p.name.split('—')[0]) + '</h3><p>' + xSaw(p.why) + '</p><p class="rk2-ref">The classic reports above</p></article>' : '') +
        (p.whys || []).map(w =>
          '<article class="rk2-whycard"><h3>' + xEsc(w.title) + '</h3><p>' + xSaw(w.text) + '</p><p class="rk2-ref">' + xSaw(w.ref) + '</p></article>').join('') +
        (p.q ? '<div class="rk2-qrow">' + rakQBtn(p.q) + '</div>' : '');
    } else if (tab === 'dua') {
      const list = [].concat(p.duas || [], [RAK_TASHAHHUD_DUA], RAK_AFTER_FARD);
      html = '<p class="x-note" style="margin:0 0 10px">The duas of the salah itself and the dhikr the Prophet ﷺ made after it.</p>' +
        '<div class="rk2-dualist">' + list.map(duaCard).join('') + '</div>';
    } else if (tab === 'how') {
      html = timeline(howSteps(p, showOpt));
    }
    body.innerHTML = html;
    body.className = 'rk2-tabbody in-' + tab;
    dailyDetail.querySelectorAll('[data-rk-tab]').forEach(b => {
      const on = b.dataset.rkTab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    try { rakBindSurahs(body); } catch (e) {}
    if (!noScroll) try { body.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
  };
  const openDaily = key => {
    const p = RAKAT_DAILY.find(x => x.key === key);
    if (!p || !dailyDetail) return;
    openedDaily = key;
    dailyDetail.innerHTML =
      '<button type="button" class="rk2-back" data-rk-back="1"><span data-icon="chevL"></span>All prayers</button>' +
      '<div class="rk2-hero">' +
        '<div class="rk2-hero-l">' +
          '<div class="rk2-hero-nm">' + xEsc(p.name.split('—')[0]) + '<span dir="rtl">' + p.ar + '</span></div>' +
          '<div class="rk2-hero-t">' + xEsc(p.time) + '</div>' +
          '<div class="rk2-hero-bar">' + unitBar(p, showOpt) + '</div>' +
        '</div>' +
        '<div class="rk2-hero-n" id="rk2-hero-n" data-key="' + p.key + '"><b>' + totalOf(p, showOpt) + '</b><span>' + (totalOf(p, showOpt) > 1 ? 'rak\'ahs' : 'rak\'ah') + '</span></div>' +
      '</div>' +
      '<div class="rk2-tabs" role="tablist" aria-label="' + xEsc(p.name.split('—')[0]) + ' sections">' +
        [['rakats','Rakats'],['why','Why'],['dua','Dua'],['how','How']].map(t =>
          '<button type="button" class="rk2-tab" data-rk-tab="' + t[0] + '" role="tab" aria-selected="false">' + t[1] + '</button>').join('') +
      '</div>' +
      '<div class="rk2-tabbody" id="rk2-tabbody"></div>';
    dailyDetail.querySelector('[data-rk-back]').onclick = closeDaily;
    dailyDetail.querySelectorAll('[data-rk-tab]').forEach(b => { b.onclick = () => renderDailyTab(p, b.dataset.rkTab); });
    renderDailyTab(p, 'rakats', true);
    try { rakBindSurahs(dailyDetail); } catch (e) {}
    try { applyIcons(); } catch (e) {}
    swapTo(dailyCard, dailyDetail, true);
    try { dailyDetail.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  };
  wrap.querySelectorAll('.rk2-row[data-rk-open]').forEach(r => {
    r.onclick = () => openDaily(r.dataset.rkOpen);
  });

  /* ---------- SPECIALS: row tap -> the prayer's own page ---------- */
  const specCard = xhtml('rk2-spec-list');
  const specDetail = xhtml('rk2-spec-view');
  const closeSpec = () => {
    specDetail.innerHTML = '';
    wrap.querySelectorAll('.rk2-sprow.on').forEach(x => x.classList.remove('on'));
    swapTo(specCard, specDetail, false);
  };
  const renderSpecTab = (sp, tab) => {
    const body = specDetail.querySelector('#rk2-sptabbody');
    if (!body) return;
    let html = '';
    if (tab === 'what') {
      html = '<article class="rk2-whycard"><h3>What it is</h3><p style="line-height:1.9">' + xSaw(sp.what) + '</p></article>' +
        (sp.schools && sp.schools.length ? '<div class="rk-schools">' + sp.schools.map(s =>
          '<div class="rk-school"><b>' + xEsc(s.g) + '</b><span>' + xSaw(s.v) + '</span></div>').join('') + '</div>' : '') +
        '<div class="x-src"><span data-icon="doc"></span>' + xSaw(sp.refs) + '</div>';
    } else if (tab === 'why') {
      html = '<article class="rk2-whycard"><h3>Why we pray it</h3><p style="line-height:1.9">' + xSaw(sp.why) + '</p></article>';
    } else if (tab === 'how') {
      html = timeline(sp.how.map((h, i) => ({ title:'Step ' + (i + 1), line:h }))) +
        (sp.surahs && sp.surahs.length ? '<div class="rk2-qrow" style="text-align:left">' + rakSurahChips(sp.surahs) + '</div>' : '');
    } else if (tab === 'dua') {
      html = '<div class="rk2-dualist">' + duaCard({ when: sp.dua.label, ar: sp.dua.ar, tr: sp.dua.tr, en: sp.dua.en, src: sp.dua.ref }) + '</div>';
    }
    body.innerHTML = html;
    body.className = 'rk2-tabbody in-' + tab;
    specDetail.querySelectorAll('[data-rk-sptab]').forEach(b => {
      const on = b.dataset.rkSptab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    try { rakBindSurahs(body); } catch (e) {}
    try { applyIcons(); } catch (e) {}
  };
  const openSpec = key => {
    const sp = RAKAT_SPECIAL.find(x => x.key === key);
    if (!sp || !specDetail) return;
    wrap.querySelectorAll('.rk2-sprow.on').forEach(x => x.classList.remove('on'));
    const row = wrap.querySelector('.rk2-sprow[data-rk-sp="' + key + '"]');
    if (row) row.classList.add('on');
    const num = spNum(sp);
    const tabs = [['what','What'], ['why','Why'], ['how','How']].concat(sp.dua ? [['dua','Dua']] : []);
    specDetail.innerHTML =
      '<button type="button" class="rk2-back" data-rk-spback="1"><span data-icon="chevL"></span>All special prayers</button>' +
      '<div class="rk2-sphero">' +
        '<div class="rk2-sphero-t">' +
          '<div class="rk2-sphero-nm">' + xEsc(sp.name.split('—')[0]) + '<span dir="rtl">' + sp.ar + '</span></div>' +
          '<div class="rk2-sphero-once">' + xSaw(sp.once) + ' · ' + xSaw(sp.rakat) + '</div>' +
        '</div>' +
        '<div class="rk2-sphero-n"><b style="color:' + kindSolid(SP_KIND[sp.key] || 'nafl') + '">' + (num || '—') + '</b><small>' + (num ? 'rak\'ahs' : 'the prayer') + '</small></div>' +
      '</div>' +
      '<div class="rk2-tabs" role="tablist" aria-label="' + xEsc(sp.name.split('—')[0]) + ' sections">' +
        tabs.map(t => '<button type="button" class="rk2-tab" data-rk-sptab="' + t[0] + '" role="tab" aria-selected="false">' + t[1] + '</button>').join('') +
      '</div>' +
      '<div class="rk2-tabbody" id="rk2-sptabbody"></div>';
    specDetail.querySelector('[data-rk-spback]').onclick = closeSpec;
    specDetail.querySelectorAll('[data-rk-sptab]').forEach(b => { b.onclick = () => renderSpecTab(sp, b.dataset.rkSptab); });
    renderSpecTab(sp, 'what');
    try { applyIcons(); } catch (e) {}
    swapTo(specCard, specDetail, true);
    try { specDetail.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  };
  wrap.querySelectorAll('.rk2-sprow').forEach(r => { r.onclick = () => openSpec(r.dataset.rkSp); });
  /* v3.7.4: the global search (and anything else) can open a special's
     own page through this hook */
  try { window.__rkOpenSpecial = openSpec; } catch (e) {}

  /* ---------- the optional switch wiring ---------- */
  const swEl = wrap.querySelector('#rk2-optsw');
  if (swEl) swEl.onclick = () => {
    showOpt = !showOpt;
    try { localStorage.setItem('rk.opt', showOpt ? '1' : '0'); } catch (e) {}
    applyOpt();
  };

  /* the switch's INITIAL state runs last */
  applyOpt();
  rakBindSurahs(wrap);
  try { applyIcons(); } catch (e) {}
}

/* ============================== V36 · QURAN & SCIENCE ==============================
   (user request: "facts in quran which was proven right by science with
   reference and who proved it right and when did they prove everything
   so people will know what was said in qurana when it was said and when
   it was proven right and by who and everything") */
function scienceInit() {
  const wrap = xhtml('science-body');
  if (!wrap) return;
  /* v3.7.2 (user request: "in quran and science show english and arabic
     both first and tap to open button so they know on click they can
     view full"): every card now shows BOTH languages up front — the
     Arabic AND its English translation — plus a clear "View the full
     card" button. Only then does the evidence open: who proved it,
     when, with what, and how it reads today. */
  const splitAyah = a => {
    const parts = String(a).split('—');
    return { ref: parts[0].trim(), en: parts.slice(1).join('—').trim() };
  };
  const shortWho = w => {
    const p = String(w).split(':')[0].split(';')[0].trim();
    return p.length > 96 ? p.slice(0, 94) + '…' : p;
  };
  wrap.innerHTML =
    '<div class="x-hero"><h3>Quran &amp; science — a reading across centuries</h3>' +
      '<p>Twelve ayat, the 7th-century text, and the scientific milestones that later measured the same realities — the person, the year, the instrument. This is history of interpretation, not a scientific proof of the Book: the ayat are signs for reflection (Quran 3:190-191), and the pages of tafsir have read them in many ways across the centuries.</p></div>' +
    '<div class="x-card"><p class="x-note"><b>How to read this page honestly:</b> the "measured by" entries are established science; connecting the ayah to that discovery is an INTERPRETATION — the modern concordist reading, not a claim the ayah was written as a science text. Where a correspondence is looser, the card says so. Nothing here is a proof of faith — faith does not need it — and no scholar was consulted in our summary, so read each card with your local imam if it matters to you.</p></div>' +
    '<p class="sc-count"><b>' + SCI_FACTS.length + ' signs</b> — the Arabic and its English are on every card; open one for the full evidence.</p>' +
    SCI_FACTS.map((f, i) => {
      const a = splitAyah(f.ayah);
      return '<div class="sc-card" data-sc="' + f.key + '">' +
        '<div class="sc-h" role="button" aria-expanded="false" data-sc-toggle="1">' +
          '<span class="sc-n">' + (i + 1) + '</span>' +
          '<span class="sc-ay" dir="rtl">' + f.ar + '</span>' +
          '<span class="sc-chev" data-icon="chevL"></span>' +
        '</div>' +
        '<div class="sc-preview">' +
          '<p class="sc-pen">' + xEsc(a.en) + '</p>' +
          '<p class="sc-pref">' + xEsc(a.ref) + '</p>' +
          '<p class="sc-pwho">' + xEsc(shortWho(f.who)) + '</p>' +
        '</div>' +
        '<button type="button" class="sc-open-btn" data-sc-open="1"><span data-icon="doc"></span>View the full card — the evidence</button>' +
        '<div class="sc-body"><div class="sc-inner">' +
          '<div class="sc-row"><b>The ayah says (7th century)</b><p>' + xEsc(f.said) + '</p></div>' +
          '<div class="sc-row sc-who"><b>Science later measured</b><p>' + xEsc(f.who) + '</p></div>' +
          '<div class="sc-row sc-note"><b>How readers connect them today</b><p>' + xEsc(f.note) + '</p></div>' +
        '</div></div>' +
      '</div>';
    }).join('');
  const toggle = c => {
    const open = c.classList.contains('open');
    wrap.querySelectorAll('.sc-card.open').forEach(x => { x.classList.remove('open'); const h = x.querySelector('.sc-h'); if (h) h.setAttribute('aria-expanded', 'false'); });
    if (!open) { c.classList.add('open'); const h = c.querySelector('.sc-h'); if (h) h.setAttribute('aria-expanded', 'true'); }
  };
  wrap.querySelectorAll('[data-sc-toggle]').forEach(h => { h.onclick = () => toggle(h.closest('.sc-card')); });
  wrap.querySelectorAll('[data-sc-open]').forEach(b => { b.onclick = () => toggle(b.closest('.sc-card')); });
  try { applyIcons(); } catch (e) {}
}

/* ============================== V36 · MUSLIM INVENTIONS ============================== */
function inventionsInit() {
  const wrap = xhtml('inventions-body');
  if (!wrap) return;
  wrap.innerHTML =
    '<div class="x-hero"><h3>What the Muslim world built</h3>' +
      '<p>Fourteen documented contributions — the person, the year, the surviving evidence, and what it grew into. No legends: every card names its evidence, and where credit is shared (the numerals came from India), the card says so plainly.</p></div>' +
    '<div class="x-card"><p class="x-note"><b>A word on "first":</b> for most entries the honest claim is <b>earliest surviving documented description</b> — earlier work elsewhere may simply be lost. Independent invention also happened elsewhere (printing in China, paper before Baghdad). Read each card as "the oldest evidence we still have", not "nobody else ever".</p></div>' +
    INVENTIONS.map((v, i) =>
      '<div class="inv-card">' +
        '<div class="inv-h"><span class="inv-n">' + (i + 1) + '</span>' +
          '<div><b>' + xEsc(v.who) + '</b><small>' + xEsc(v.when) + '</small></div></div>' +
        '<p class="inv-what"><b>' + xEsc(v.what.split('—')[0]) + '</b> — ' + xEsc(v.what.split('—').slice(1).join('—').trim()) + '</p>' +
        '<div class="x-src"><span data-icon="doc"></span>' + xEsc(v.proof) + '</div>' +
      '</div>').join('');
  try { applyIcons(); } catch (e) {}
}

/* ============================== V36 · THE FEATURE DEMO ==============================
   (user request: "keep demo section and show everything every feature in
   demo section so they will know what features we have in this app or
   site and also they can skip it pleasee") */
const DEMO_STEPS = [
  { ic:'clock', t:'Prayer times & adhan', s:'Exact times for your location, computed on your device. Adhan alarms that ring even with the screen off, per-prayer on/off, snooze, after-salah reminders.', go:'home', hint:'Home — your prayer times, the countdown and the verse of the day live here.' },
  { ic:'mosque', t:'Jumu\'ah + khutbahs', s:'The Friday banner with the week\'s khutbah player, jamaat times and the sunnahs of the day.', go:'home', hint:'The Friday banner appears at the top of Home every Jumu\'ah.' },
  { ic:'book', t:'Quran — read & listen', s:'All 114 surahs, three translations, 550+ reciters, Tajweed colouring with tap-a-word guidance, and the verse-by-verse learning mode.', go:'quran', hint:'The Quran reader — pick a surah, then press Play Surah to listen.' },
  { ic:'book', t:'Full Quran — the mushaf', s:'All 604 pages: the authentic Madani page images or clean text in Uthmani and Indo-Pak writing, seven Arabic fonts, bookmark, resume where you stopped, and a page that uses the whole screen.', go:'fullquran', hint:'The 604-page mushaf — turn pages with the arrows or a swipe.' },
  { ic:'compass', t:'Qibla compass', s:'A real compass pointing to the Kaaba from wherever you are, with the sun test to verify it.', go:'qibla', hint:'The Qibla compass — allow location once and the needle finds Makkah.' },
  { ic:'beads', t:'Tasbih', s:'46 dhikr presets, the daily adhkar, streaks, and a counter that never loses your count.', go:'tasbih', hint:'Tasbih — tap the big bead; your count is saved even if you close the app.' },
  { ic:'hands', t:'Duas — every voice', s:'The duas of all 25 prophets, the Sahaba, every need, and Daily Life duas from waking to sleeping — each with its full text, meaning and reference.', go:'duas', hint:'Every dua with Arabic, meaning and reference — search from the top.' },
  { ic:'names', t:'The 99 Names', s:'Every name with its meaning and the virtue of enumerating them.', go:'names', hint:'The 99 Names — tap any name for its meaning.' },
  { ic:'hadith', t:'Hadith, Seerah & lessons', s:'A searchable authentic collection, the Prophet\'s ﷺ life in 12 chapters, and short lessons on the fundamentals.', go:'hadith', hint:'The hadith collection — search it or browse by topic.' },
  { ic:'quiz', t:'Quiz & daily challenge', s:'Learn by playing, keep your streak, climb the levels.', go:'quiz', hint:'The quiz — answer today\'s question and keep your streak alive.' },
  { ic:'hifz', t:'Trackers', s:'Hifz memorisation, qada make-ups, tahajjud nights, and the jamaat times of your mosque.', go:'hifz', hint:'Your trackers — hifz, qada and tahajjud all live here.' },
  { ic:'kaaba', t:'Guides', s:'Wudu, ghusl, salah, tawaf, Hajj and Umrah — step by step, every dua complete.', go:'guides', hint:'The step-by-step guides — Wudu, Hajj, Umrah and more, every dua complete.' },
  { ic:'moonstar', t:'Seasons', s:'Ramadan mode with fasting days and iftar timers, Eid, and the special days of the Islamic year.', go:'seasons', hint:'Seasons — the Ramadan countdown, iftar timer and the special days.' },
  { ic:'doc', t:'The library & timelines', s:'Glossary, adab, signs of the Last Day, Islamic finance, halal food — and the full timeline from Adam to today.', go:'library', hint:'The library — glossary, adab, finance, and the full history timeline.' },
  { ic:'gear', t:'Everything yours', s:'Six themes, translation languages, fonts, data export — and nothing, ever, leaves your phone.', go:'settings', hint:'Settings — themes, alarms, fonts and your data.' }
];
/* v3.7.2 (user request: "in demo you are saying try it but not showing
   anything just taking me to that page then how will you show demo"):
   the demo now SHOWS. Every card carries a live mini-demo right inside
   it — the real Arabic + English of the features, a tasbih you can
   actually tap, a quiz question you can actually answer — and Try it
   still jumps to the real page, with a guiding line that tells you
   what you are looking at when you arrive. */
function demoToast(msg) {
  let t = document.getElementById('demo-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'demo-toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(demoToast._tm);
  demoToast._tm = setTimeout(() => t.classList.remove('show'), 4600);
}
const DEMO_PREVIEWS = [
  /* 1 · prayer times */
  '<div class="dmv"><span class="dmv-t">Fajr</span><span class="dmv-t">Dhuhr</span><span class="dmv-t">Asr</span><span class="dmv-t">Maghrib</span><span class="dmv-t">Isha</span></div>' +
  '<p class="dmv-n">Your city\'s exact times, the countdown to the next prayer, and per-prayer adhan alarms.</p>',
  /* 2 · jumuah */
  '<div class="dmv dmv-banner"><b>Jumu\'ah Mubarak</b><span>Khutbah player · jamaat times · the sunnahs of the day</span></div>' +
  '<p class="dmv-n">Appears on Home every Friday, with this week\'s khutbah ready to play.</p>',
  /* 3 · quran reader — REAL first ayah, Arabic + English */
  '<div class="dmv-ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' +
  '<div class="dmv-en">"In the name of Allah, the Entirely Merciful, the Especially Merciful."</div>' +
  '<p class="dmv-n">Quran 1:1 — every ayah of all 114 surahs opens like this, with translation and audio.</p>',
  /* 4 · full quran mushaf */
  '<div class="dmv"><span class="dmv-t on">Page 1</span><span class="dmv-t">2</span><span class="dmv-t">3</span><span class="dmv-t">…</span><span class="dmv-t">604</span></div>' +
  '<p class="dmv-n">The whole mushaf — Uthmani or Indo-Pak writing, seven fonts, resume where you stopped.</p>',
  /* 5 · qibla */
  '<div class="dmv-compass"><div class="dmv-needle"></div><span class="dmv-k">🕋</span></div>' +
  '<p class="dmv-n">A real compass — it points to the Kaaba from wherever you are standing.</p>',
  /* 6 · tasbih — a WORKING counter inside the demo card */
  '<div class="dmv-tas"><button type="button" class="dmv-bead" data-dm-tap="1"><b data-dm-count="0">0</b><small>tap me — right here</small></button></div>' +
  '<p class="dmv-n">This one actually works — and in the app your count never resets.</p>',
  /* 7 · duas — REAL dua, Arabic + English + reference */
  '<div class="dmv-ar" dir="rtl">رَبِّ زِدْنِي عِلْمًا</div>' +
  '<div class="dmv-en">"My Lord, increase me in knowledge."</div>' +
  '<p class="dmv-n">Quran 20:114 — one of over a thousand duas, every one with Arabic, meaning and reference.</p>',
  /* 8 · 99 names */
  '<div class="dmv-names"><span><b dir="rtl">الرَّحْمَٰنُ</b>Ar-Rahman · The Most Merciful</span><span><b dir="rtl">الرَّحِيمُ</b>Ar-Raheem · The Bestower of Mercy</span><span><b dir="rtl">الْمَلِكُ</b>Al-Malik · The King</span></div>' +
  '<p class="dmv-n">All 99, each tappable for its meaning and virtue.</p>',
  /* 9 · hadith — REAL short hadith */
  '<div class="dmv-ar" dir="rtl">لَا تَغْضَبْ</div>' +
  '<div class="dmv-en">"Do not be angry." — said three times.</div>' +
  '<p class="dmv-n">Bukhari 6116 — the authentic collection, searchable and graded.</p>',
  /* 10 · quiz — a WORKING question inside the demo card */
  '<div class="dmv-quiz"><b>How many rak\'ahs is the Fajr fard prayer?</b>' +
    '<span><button type="button" data-dm-q="ok">2</button><button type="button" data-dm-q="no">4</button></span>' +
    '<i data-dm-qa="">Tap an answer — this works too.</i></div>' +
  '<p class="dmv-n">In the app: levels, streaks and a new challenge every day.</p>',
  /* 11 · trackers */
  '<div class="dmv"><span class="dmv-t on">Hifz</span><span class="dmv-t">Qada</span><span class="dmv-t">Tahajjud</span><span class="dmv-t">Iqamah</span></div>' +
  '<p class="dmv-n">Memorisation, make-ups, night prayers, jamaat times — all kept on your phone.</p>',
  /* 12 · guides */
  '<div class="dmv"><span class="dmv-t">Wudu · 11 steps</span><span class="dmv-t">Ghusl</span><span class="dmv-t">Tawaf</span><span class="dmv-t on">Hajj</span><span class="dmv-t">Umrah</span></div>' +
  '<p class="dmv-n">Every guide step by step, every dua written complete inside it.</p>',
  /* 13 · seasons */
  '<div class="dmv dmv-banner"><b>Ramadan mode</b><span>countdown · iftar timer · tarawih tracker</span></div>' +
  '<p class="dmv-n">The app changes with the Islamic year — fasting days, Eid, the special days.</p>',
  /* 14 · library */
  '<div class="dmv"><span class="dmv-t">Glossary</span><span class="dmv-t">Adab</span><span class="dmv-t">Signs of Qiyamah</span><span class="dmv-t">Finance</span><span class="dmv-t">Halal</span><span class="dmv-t on">Timelines</span></div>' +
  '<p class="dmv-n">Reference pages for every topic, and history from Adam to today.</p>',
  /* 15 · settings */
  '<div class="dmv-themes"><i style="background:#0b3d2e"></i><i style="background:#1a1a2e"></i><i style="background:#3d1b0b"></i><i style="background:#0b2d3d"></i><i style="background:#2e0b3d"></i><i style="background:#eef4f0;border:1px solid #ccc"></i></div>' +
  '<p class="dmv-n">Six themes, fonts, languages, alarms — and nothing ever leaves your phone.</p>'
];
function demoInit() {
  const wrap = xhtml('demo-body');
  if (!wrap) return;
  wrap.innerHTML =
    '<div class="x-hero"><h3>See everything this app does — right here</h3>' +
      '<p>Every card below carries a <b>live mini-demo</b> of that feature — the real Arabic and English it shows, a counter you can tap, a question you can answer. When one interests you, <b>Try it</b> opens the real thing. Prefer to wander on your own? Skip the demo.</p></div>' +
    '<button type="button" class="sheet-btn" id="demo-skip" style="width:100%;margin:0 0 14px">Skip the demo — open Home</button>' +
    '<div class="demo-grid">' + DEMO_STEPS.map((d, i) =>
      '<div class="demo-card" style="animation-delay:' + (i * 45) + 'ms">' +
        '<div class="dm-head"><span class="dm-ic" data-icon="' + d.ic + '"></span>' +
          '<b>' + (i + 1) + ' · ' + xEsc(d.t) + '</b>' +
          '<button type="button" class="dm-try" data-demo-idx="' + i + '">Try it →</button></div>' +
        '<p class="dm-s">' + xEsc(d.s) + '</p>' +
        '<div class="dm-prev">' + DEMO_PREVIEWS[i] + '</div>' +
      '</div>').join('') + '</div>';
  /* v3.7.3: Try it now SHOWS the demo — a hands-on overlay opens right
     here (see demoOpen below); only its "Open the real thing" button
     navigates, so nothing jumps away before the user has tried it. */
  wrap.querySelectorAll('[data-demo-idx]').forEach(b => {
    b.onclick = () => demoOpen(parseInt(b.dataset.demoIdx, 10));
  });
  /* the working tasbih bead */
  wrap.querySelectorAll('[data-dm-tap]').forEach(btn => {
    btn.onclick = () => {
      const c = btn.querySelector('[data-dm-count]');
      if (c) c.textContent = String((parseInt(c.textContent, 10) || 0) + 1);
    };
  });
  /* the working quiz answer */
  wrap.querySelectorAll('[data-dm-q]').forEach(qb => {
    qb.onclick = () => {
      const card = qb.closest('.dmv-quiz');
      const a = card.querySelector('[data-dm-qa]');
      if (qb.dataset.dmQ === 'ok') { a.textContent = 'Correct — Fajr is 2 rak\'ahs. ✓'; a.className = 'ok'; qb.classList.add('on'); card.querySelector('[data-dm-q="no"]')?.classList.remove('bad'); }
      else { a.textContent = 'Not quite — try the other one.'; a.className = 'no'; qb.classList.add('bad'); }
    };
  });
  const sk = xhtml('demo-skip');
  if (sk) sk.onclick = () => xgo('home');
  try { applyIcons(); } catch (e) {}
}

/* ============================== V37 · THE TRY-IT OVERLAY ==============================
   (user request: "in demo you are saying try it but not showing anything
   just taking me to that page then how will you show demo") — Try it now
   SHOWS, right where you are: a hands-on demo opens over the page — a
   countdown you can watch tick, a khutbah you can play, a Quran word you
   can tap for its meaning, a compass you can turn to Makkah, a bead you
   can press — and the ONLY thing that navigates is the clear "Open the
   real thing" button at the bottom. Every demo is bilingual where the
   real feature is (Arabic + English). */
let dovTimer = null;
function demoClose() {
  if (dovTimer) { clearInterval(dovTimer); dovTimer = null; }
  if (demoOpen._esc) { document.removeEventListener('keydown', demoOpen._esc); demoOpen._esc = null; }
  const ov = document.getElementById('demo-ov');
  if (!ov) return;
  ov.classList.remove('show');
  document.body.style.overflow = '';
  setTimeout(() => { const o = document.getElementById('demo-ov'); if (o && !o.classList.contains('show')) o.remove(); }, 380);
}
function demoOpen(i) {
  const d = DEMO_STEPS[i];
  if (!d) return;
  demoClose();
  const ov = document.createElement('div');
  ov.id = 'demo-ov';
  ov.innerHTML =
    '<div class="dov" role="dialog" aria-modal="true" aria-label="Live demo: ' + xEsc(d.t) + '">' +
      '<div class="dov-head"><span class="dm-ic" data-icon="' + d.ic + '"></span><b>' + (i + 1) + ' · ' + xEsc(d.t) + '</b>' +
        '<button type="button" class="dov-x" data-dov-x aria-label="Close the demo"><span data-icon="x"></span></button></div>' +
      '<span class="dov-pill">LIVE DEMO — try it right here</span>' +
      '<div class="dov-demo">' + demoBig(i) + '</div>' +
      '<p class="dov-note">' + xEsc(d.hint) + '</p>' +
      '<div class="dov-foot">' +
        '<button type="button" class="dov-go" data-dov-go="' + d.go + '">Open the real thing<span data-icon="chevR"></span></button>' +
        '<button type="button" class="dov-close" data-dov-x>Close</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('show')));
  ov.addEventListener('click', e => { if (e.target === ov) demoClose(); });
  if (!demoOpen._esc) {
    demoOpen._esc = e => { if (e.key === 'Escape') demoClose(); };
    document.addEventListener('keydown', demoOpen._esc);
  }
  ov.querySelectorAll('[data-dov-x]').forEach(x => { x.onclick = demoClose; });
  const go = ov.querySelector('[data-dov-go]');
  if (go) go.onclick = () => {
    const hint = d.hint, pg = go.dataset.dovGo;
    demoClose();
    setTimeout(() => {
      try { xgo(pg); } catch (e) {}
      if (hint) setTimeout(() => demoToast(hint), 420);
    }, 230);
  };
  demoBind(i, ov);
  try { applyIcons(); } catch (e) {}
}
/* the big hands-on content of each overlay */
function demoBig(i) {
  switch (i) {
    case 0: return '<div class="dgv-times">' +
        '<span class="dgv-t">Fajr · 05:12</span><span class="dgv-t">Dhuhr · 12:03</span><span class="dgv-t on">Asr · 15:14</span>' +
        '<span class="dgv-t">Maghrib · 17:41</span><span class="dgv-t">Isha · 19:02</span></div>' +
      '<div class="dgv-cd"><small>Counting down to Asr — live, ticking every second</small><b data-dov-cd>02:14:36</b></div>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-bell="on"><span data-icon="bell"></span>Asr adhan alarm — ON</button></div>';
    case 1: return '<div class="dgv-banner"><b>Jumu\'ah Mubarak</b><span>This week\'s khutbah — "The two hands of the believer" · 14:30</span></div>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-play="off"><span data-icon="play"></span>Play the khutbah</button></div>' +
      '<div class="dgv-bar"><i data-dov-bar></i></div>' +
      '<small class="dgv-s" data-dov-pt>00:00 / 14:30</small>';
    case 2: return '<div class="dgv-ar" dir="rtl">' +
        '<button type="button" class="on" data-dov-we="In the name">بِسْمِ</button>' +
        '<button type="button" data-dov-we="of Allah">ٱللَّهِ</button>' +
        '<button type="button" data-dov-we="the Most Gracious">ٱلرَّحْمَٰنِ</button>' +
        '<button type="button" data-dov-we="the Most Merciful">ٱلرَّحِيمِ</button></div>' +
      '<div class="dgv-wm"><span data-icon="book"></span><b dir="rtl" data-dov-word>بِسْمِ</b><span data-dov-meaning>"In the name" — tap any word above</span></div>';
    case 3: return '<div class="dgv-page">' +
        '<button type="button" class="dgv-nav" data-dov-pgb="-1" aria-label="Previous page">‹</button>' +
        '<div class="dgv-pagec"><b>Page <span data-dov-pg>1</span> of 604</b><small data-dov-pgn>Al-Fatihah — the Opening</small></div>' +
        '<button type="button" class="dgv-nav" data-dov-pgb="1" aria-label="Next page">›</button></div>' +
      '<small class="dgv-s" style="display:block;margin-top:11px">The whole mushaf turns like this — arrows or a swipe, and it remembers your page.</small>';
    case 4: return '<div class="dgv-compass" data-dov-cmp>' +
        '<i class="dgv-target"></i><div class="dgv-needle" data-dov-n></div><span class="dgv-k">🕋</span></div>' +
      '<small class="dgv-s dgv-compass-hint" data-dov-ch>Drag the dial — the gold dot is Makkah</small>';
    case 5: return '<div class="dgv-tas"><svg viewBox="0 0 120 120" class="dgv-ring" aria-hidden="true">' +
        '<circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" data-dov-ring/></svg>' +
        '<button type="button" class="dgv-bead" data-dov-tap><b data-dov-cnt>0</b><small>tap me — target 33</small></button></div>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-reset><span data-icon="refresh"></span>Reset</button></div>';
    case 6: return '<div class="dmv-ar" dir="rtl">رَبِّ زِدْنِي عِلْمًا</div>' +
      '<div class="dmv-en">"My Lord, increase me in knowledge."</div>' +
      '<small class="dgv-s" style="display:block;margin-top:6px">Quran 20:114 — one of a thousand duas, each with Arabic, meaning and reference.</small>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-copy="رَبِّ زِدْنِي عِلْمًا — My Lord, increase me in knowledge. (Quran 20:114)"><span data-icon="doc"></span>Copy the dua</button></div>';
    case 7: return '<div class="dgv-names">' +
        '<button type="button" class="dgv-flip" data-dov-flip><span class="dgv-fi"><span class="dgv-fa" dir="rtl">الرَّحْمَٰنُ</span><span class="dgv-fb">Ar-Rahman<br>The Most Merciful</span></span></button>' +
        '<button type="button" class="dgv-flip" data-dov-flip><span class="dgv-fi"><span class="dgv-fa" dir="rtl">الرَّحِيمُ</span><span class="dgv-fb">Ar-Raheem<br>The Bestower of Mercy</span></span></button>' +
        '<button type="button" class="dgv-flip" data-dov-flip><span class="dgv-fi"><span class="dgv-fa" dir="rtl">الْمَلِكُ</span><span class="dgv-fb">Al-Malik<br>The King</span></span></button></div>' +
      '<small class="dgv-s" style="display:block;margin-top:11px">Tap a card — it flips. All 99 Names work like this.</small>';
    case 8: return '<div class="dmv-ar" dir="rtl">لَا تَغْضَبْ</div>' +
      '<div class="dmv-en">"Do not be angry." — said three times.</div>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-grade><span data-icon="hadith"></span>Reveal the grade</button></div>' +
      '<div class="dgv-badge" data-dov-badge hidden>SAHIH · Sahih al-Bukhari 6116</div>';
    case 9: return '<div class="dgv-quiz"><b>How many rak\'ahs is the Fajr fard prayer?</b>' +
      '<div class="dgv-qopts"><button type="button" data-dov-q="ok">2</button><button type="button" data-dov-q="no">4</button></div>' +
      '<i data-dov-qa>Tap an answer — this really works.</i></div>';
    case 10: return '<div class="dgv-track"><b data-dov-streak>4</b><span>night streak</span></div>' +
      '<div class="dgv-dots">' + '<i class="dgv-dot on"></i>'.repeat(4) + '<i class="dgv-dot"></i>'.repeat(3) + '</div>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-night><span data-icon="moonstar"></span>I prayed Tahajjud tonight</button></div>';
    case 11: return '<div class="dgv-step"><small data-dov-stepn>Step 1 of 5</small><b data-dov-stept></b><p data-dov-stepd></p></div>' +
      '<div class="dgv-bar"><i data-dov-sbar></i></div>' +
      '<div class="dgv-row"><button type="button" class="dov-close" data-dov-sprev>‹ Back</button>' +
      '<button type="button" class="dgv-btn" data-dov-snext>Next step ›</button></div>';
    case 12: return '<div class="dgv-banner"><b>Ramadan 1449 AH</b><span>The app switches itself on at the Hijri date — countdown, fasts, iftar timer</span></div>' +
      '<div class="dgv-cd"><small>Counting down — live</small><b data-dov-cd2>84d 03:12:44</b></div>';
    case 13: return '<button type="button" class="dgv-flip" data-dov-flip data-dov-libcard style="width:100%">' +
        '<span class="dgv-fi" style="height:110px"><span class="dgv-fa" dir="rtl">تَوَكُّل</span>' +
        '<span class="dgv-fb">Tawakkul — trust, after tying your camel (Tirmidhi 2517)</span></span></button>' +
      '<div class="dgv-row"><button type="button" class="dgv-btn" data-dov-nextterm><span data-icon="refresh"></span>Another term</button></div>';
    case 14: return '<div class="dgv-thmbox" data-dov-thm><b>Preview a theme</b><span>tap a colour — this card changes with it</span></div>' +
      '<div class="dgv-themes">' + ['#0b3d2e', '#1a1a2e', '#3d1b0b', '#0b2d3d', '#2e0b3d', '#eef4f0'].map(c =>
        '<button type="button" data-dov-theme="' + c + '" style="background:' + c + '" aria-label="Preview this theme"></button>').join('') + '</div>';
  }
  return DEMO_PREVIEWS[i] || '';
}
/* the hands-on behaviour of each overlay */
function demoBind(i, ov) {
  const $ = s => ov.querySelector(s);
  const $$ = s => ov.querySelectorAll(s);
  switch (i) {
    case 0: { /* prayer times: a live countdown + the adhan toggle */
      const cd = $('[data-dov-cd]');
      let s = 2 * 3600 + 14 * 60 + 36;
      const paint = () => {
        const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
        cd.textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
      };
      dovTimer = setInterval(() => { s = s > 0 ? s - 1 : 0; paint(); }, 1000);
      const bell = $('[data-dov-bell]');
      if (bell) bell.onclick = () => {
        const on = bell.dataset.dovBell !== 'off';
        bell.dataset.dovBell = on ? 'off' : 'on';
        bell.classList.toggle('off', on);
        bell.innerHTML = '<span data-icon="bell"></span>Asr adhan alarm — ' + (on ? 'OFF' : 'ON');
        try { applyIcons(); } catch (e) {}
      };
      break;
    }
    case 1: { /* jumu'ah: a khutbah you can really play */
      const play = $('[data-dov-play]'), bar = $('[data-dov-bar]'), pt = $('[data-dov-pt]');
      let sec = 0, playing = false;
      const TOTAL = 14 * 60 + 30;
      const fmt = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
      const paint = () => { bar.style.width = Math.min(100, sec / TOTAL * 100) + '%'; pt.textContent = fmt(sec) + ' / 14:30'; };
      const setBtn = () => {
        play.innerHTML = '<span data-icon="' + (playing ? 'pause' : 'play') + '"></span>' + (playing ? 'Pause' : 'Play the khutbah');
        try { applyIcons(); } catch (e) {}
      };
      play.onclick = () => {
        playing = !playing; setBtn();
        if (playing) {
          dovTimer = setInterval(() => {
            sec = Math.min(TOTAL, sec + 20); paint();
            if (sec >= TOTAL) { clearInterval(dovTimer); dovTimer = null; playing = false; setBtn(); }
          }, 500);
        } else if (dovTimer) { clearInterval(dovTimer); dovTimer = null; }
      };
      break;
    }
    case 2: { /* the Quran reader: tap-a-word for its meaning */
      $$('[data-dov-we]').forEach(w => {
        w.onclick = () => {
          $$('[data-dov-we]').forEach(x => x.classList.remove('on'));
          w.classList.add('on');
          $('[data-dov-word]').textContent = w.textContent;
          $('[data-dov-meaning]').textContent = '"' + w.dataset.dovWe + '"';
        };
      });
      break;
    }
    case 3: { /* the mushaf: turn the 604 pages */
      const num = $('[data-dov-pg]'), name = $('[data-dov-pgn]');
      const prev = $('[data-dov-pgb="-1"]'), next = $('[data-dov-pgb="1"]');
      const names = ['Al-Fatihah — the Opening', 'Al-Baqarah begins', 'The first juz continues', 'Ayat al-Kursi is on this page', 'Surah Ya-Sin', 'Surah al-Mulk'];
      let pg = 1;
      const paint = () => {
        num.textContent = pg;
        name.textContent = pg <= names.length ? names[pg - 1] : 'Page ' + pg + ' — keep turning…';
        if (prev) prev.disabled = pg <= 1;
        if (next) next.disabled = pg >= 604;
      };
      if (prev) prev.onclick = () => { if (pg > 1) { pg--; paint(); } };
      if (next) next.onclick = () => { if (pg < 604) { pg++; paint(); } };
      paint();
      break;
    }
    case 4: { /* the qibla: drag the dial to Makkah */
      const cmp = $('[data-dov-cmp]'), needle = $('[data-dov-n]'), hint = $('[data-dov-ch]');
      const TARGET = 43;
      let ang = 0, down = false;
      const setA = a => {
        ang = a;
        needle.style.transform = 'translate(-50%, -50%) rotate(' + a + 'deg)';
        let dd = Math.abs(a - TARGET); if (dd > 180) dd = 360 - dd;
        if (dd <= 12) { cmp.classList.add('found'); hint.textContent = 'Found it — 43° north-east. The real compass finds this from your GPS.'; }
        else { cmp.classList.remove('found'); hint.textContent = 'Drag the dial — the gold dot is Makkah… now ' + Math.round(a) + '°'; }
      };
      const from = e => {
        const r = cmp.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        let a = Math.atan2(x, -y) * 180 / Math.PI; if (a < 0) a += 360;
        setA(a);
      };
      cmp.addEventListener('pointerdown', e => { down = true; try { cmp.setPointerCapture(e.pointerId); } catch (er) {} from(e); });
      cmp.addEventListener('pointermove', e => { if (down) from(e); });
      cmp.addEventListener('pointerup', () => { down = false; });
      cmp.addEventListener('pointercancel', () => { down = false; });
      break;
    }
    case 5: { /* tasbih: a real bead + the progress ring */
      const bead = $('[data-dov-tap]'), cnt = $('[data-dov-cnt]'), ring = $('[data-dov-ring]');
      const C = 2 * Math.PI * 52;
      let n = 0;
      const small = () => bead.querySelector('small');
      bead.onclick = () => {
        n = n >= 33 ? 0 : n + 1;
        cnt.textContent = n;
        ring.style.strokeDashoffset = C * (1 - n / 33);
        small().textContent = n >= 33 ? 'complete — tap to restart' : 'tap me — target 33';
      };
      const rst = $('[data-dov-reset]');
      if (rst) rst.onclick = () => {
        n = 0; cnt.textContent = '0'; ring.style.strokeDashoffset = C;
        small().textContent = 'tap me — target 33';
      };
      break;
    }
    case 6: { /* duas: copy the real dua — instant feedback, copy in background */
      const cp = $('[data-dov-copy]');
      cp.onclick = () => {
        const txt = cp.dataset.dovCopy;
        cp.innerHTML = '<span data-icon="check"></span>Copied ✓';
        try { applyIcons(); } catch (e) {}
        (async () => {
          try { await navigator.clipboard.writeText(txt); }
          catch (e) {
            try {
              const t = document.createElement('textarea');
              t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
              document.body.appendChild(t); t.select();
              document.execCommand('copy'); t.remove();
            } catch (er) {}
          }
        })();
        setTimeout(() => {
          cp.innerHTML = '<span data-icon="doc"></span>Copy the dua';
          try { applyIcons(); } catch (e) {}
        }, 2200);
      };
      break;
    }
    case 7: case 13: { /* flip cards: the 99 Names + the library terms */
      $$('[data-dov-flip]').forEach(f => { f.onclick = () => f.classList.toggle('on'); });
      const nx = $('[data-dov-nextterm]');
      if (nx) {
        const terms = [
          { ar: 'تَوَكُّل', en: 'Tawakkul — trust, after tying your camel (Tirmidhi 2517)' },
          { ar: 'صَبْر', en: 'Sabr — patience that stays beautiful' },
          { ar: 'شُكْر', en: 'Shukr — gratitude that gives back' },
          { ar: 'إِحْسَان', en: 'Ihsan — to worship as if you see Him' },
          { ar: 'رِزْق', en: 'Rizq — provision, written and guaranteed' }
        ];
        let ti = 0;
        nx.onclick = () => {
          ti = (ti + 1) % terms.length;
          const card = $('[data-dov-libcard]');
          card.classList.remove('on');
          card.querySelector('.dgv-fa').textContent = terms[ti].ar;
          card.querySelector('.dgv-fb').textContent = terms[ti].en;
        };
      }
      break;
    }
    case 8: { /* hadith: reveal the grade */
      const g = $('[data-dov-grade]'), badge = $('[data-dov-badge]');
      g.onclick = () => { g.hidden = true; badge.hidden = false; };
      break;
    }
    case 9: { /* the quiz — answerable */
      $$('[data-dov-q]').forEach(qb => {
        qb.onclick = () => {
          const a = $('[data-dov-qa]');
          if (qb.dataset.dovQ === 'ok') {
            a.textContent = 'Correct — Fajr is 2 rak\'ahs. ✓'; a.className = 'ok'; qb.classList.add('on');
            const bad = $('[data-dov-q="no"]'); if (bad) bad.classList.remove('bad');
          } else {
            a.textContent = 'Not quite — try the other one.'; a.className = 'no'; qb.classList.add('bad');
          }
        };
      });
      break;
    }
    case 10: { /* the trackers: log tonight */
      const btn = $('[data-dov-night]'), streak = $('[data-dov-streak]');
      let logged = false;
      btn.onclick = () => {
        logged = !logged;
        streak.textContent = String(logged ? 5 : 4);
        btn.innerHTML = '<span data-icon="' + (logged ? 'check' : 'moonstar') + '"></span>' + (logged ? 'Logged ✓ — tap to undo' : 'I prayed Tahajjud tonight');
        ov.querySelectorAll('.dgv-dot').forEach((d, k) => d.classList.toggle('on', k < (logged ? 5 : 4)));
        try { applyIcons(); } catch (e) {}
      };
      break;
    }
    case 11: { /* the guides: step through wudu */
      const steps = [
        { t: 'Make the intention', d: 'The niyyah is in the heart — no words needed. Wudu begins with wanting to purify yourself.' },
        { t: 'Wash the hands ×3', d: 'Between the fingers, right hand first — "Bismillah" as you begin.' },
        { t: 'Rinse the mouth & nose ×3', d: 'Water into both, three times each — the madhhab you follow sets the exact way.' },
        { t: 'Wash the face ×3', d: 'From the hairline to the chin, ear to ear — the whole face, every time.' },
        { t: 'Arms, head, ears, feet', d: 'Right arm to the elbow ×3, then the left — wipe the head and ears, wash the feet, then the dua after wudu.' }
      ];
      const n = $('[data-dov-stepn]'), tt = $('[data-dov-stept]'), dd = $('[data-dov-stepd]'), bar = $('[data-dov-sbar]');
      let s = 0;
      const paint = () => {
        n.textContent = 'Step ' + (s + 1) + ' of ' + steps.length;
        tt.textContent = steps[s].t; dd.textContent = steps[s].d;
        bar.style.width = ((s + 1) / steps.length * 100) + '%';
      };
      const pv = $('[data-dov-sprev]'), nx = $('[data-dov-snext]');
      if (pv) pv.onclick = () => { if (s > 0) { s--; paint(); } };
      if (nx) nx.onclick = () => { if (s < steps.length - 1) { s++; paint(); } };
      paint();
      break;
    }
    case 12: { /* seasons: the Ramadan countdown, ticking */
      const cd = $('[data-dov-cd2]');
      let s = 84 * 86400 + 3 * 3600 + 12 * 60 + 44;
      const paint = () => {
        const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
        cd.textContent = d + 'd ' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0');
      };
      dovTimer = setInterval(() => { if (s > 0) s--; paint(); }, 1000);
      break;
    }
    case 14: { /* settings: try the six themes live */
      const box = $('[data-dov-thm]');
      $$('[data-dov-theme]').forEach(b => {
        b.onclick = () => {
          $$('[data-dov-theme]').forEach(x => x.classList.remove('on'));
          b.classList.add('on');
          const c = b.dataset.dovTheme;
          box.style.background = c;
          box.style.color = (c === '#eef4f0') ? '#1c2b25' : '#fff';
        };
      });
      break;
    }
  }
}

/* ============================== V36 · THE GLOBAL SEARCH ==============================
   (user request: "in more give search option as well so i can search
   from above only it will be for the best and this search will search
   everything in tha app basically that will be like search anything they
   will get everyting here") */
const GS_PAGES = [
  { p:'home', t:'Home — prayer times & adhan', s:'next prayer, countdown, jumuah banner' },
  { p:'quran', t:'Quran — read & listen', s:'114 surahs · translations · reciters · tajweed' },
  { p:'fullquran', t:'Full Quran — the 604-page mushaf', s:'madani pages · uthmani & indo-pak · bookmark' },
  { p:'qibla', t:'Qibla compass', s:'direction to makkah · sun test' },
  { p:'tasbih', t:'Tasbih counter', s:'46 dhikr presets · streaks · adhkar' },
  { p:'duas', t:'Duas', s:'prophets · sahaba · needs · daily life · occasions' },
  { p:'guides', t:'Guides', s:'wudu · salah · hajj · umrah · tawaf' },
  { p:'names', t:'99 Names of Allah', s:'every name · meanings · virtue' },
  { p:'hadith', t:'Hadith collection', s:'searchable · graded · sourced' },
  { p:'seerah', t:'Seerah — the Prophet\'s ﷺ life', s:'12 chapters' },
  { p:'quiz', t:'Islamic quiz', s:'xp · streaks · daily challenge' },
  { p:'lessons', t:'Short lessons', s:'wudu · salah · fasting' },
  { p:'learn', t:'Learn to read Arabic', s:'letters to the quran, step by step' },
  { p:'hifz', t:'Hifz tracker', s:'memorise with spaced repetition' },
  { p:'iqamah', t:'Iqamah & suhoor', s:'jamaat times · suhoor alarm' },
  { p:'qada', t:'Qada — missed prayers', s:'make-up tracker' },
  { p:'tahajjud', t:'Tahajjud tracker', s:'night prayer log · streaks' },
  { p:'library', t:'The Islamic library', s:'glossary · adab · signs of qiyamah · finance · halal · heart' },
  { p:'timelines', t:'Prophets & history timelines', s:'all 25 prophets · adam to today' },
  { p:'seasons', t:'Seasons & special days', s:'ramadan · eid · sacred months' },
  { p:'rakat', t:'Rakat guide — every prayer & unit', s:'sunnah · fard · wajib · nafl · special prayers' },
  { p:'science', t:'Quran & science', s:'what was said · who proved it · when' },
  { p:'inventions', t:'Muslim inventions', s:'fourteen documented firsts' },
  { p:'settings', t:'Settings', s:'alarms · appearance · data · about' },
  { p:'install', t:'Install app', s:'android · iphone · desktop' }
];
function gsSearchAll(q) {
  if (!q || q.trim().length < 2) return null;
  const nq = q.trim().toLowerCase();
  const res = { pages:[], duas:[], names:[], hadith:[], surahs:[], science:[], rakat:[] };
  GS_PAGES.forEach(p => {
    if ((p.t + ' ' + p.s).toLowerCase().indexOf(nq) >= 0) res.pages.push(p);
  });
  /* duas — the whole pool (top-level const declarations live in the
     shared script scope, NOT on window — read them directly) */
  try {
    const POOL = (typeof DUA_POOL !== 'undefined') ? DUA_POOL : [];
    POOL.forEach(d => {
      if (res.duas.length > 12) return;
      const hay = (d.who + ' ' + d.en + ' ' + (d.tr || '') + ' ' + d.ref + ' ' + (d.note || '') + ' ' + (d.tags || []).join(' ')).toLowerCase();
      if (hay.indexOf(nq) >= 0) res.duas.push({ who:d.who, en:d.en, ref:d.ref });
    });
  } catch (e) {}
  /* 99 names */
  try {
    const NAMES = (typeof NAMES_99 !== 'undefined') ? NAMES_99 : [];
    NAMES.forEach((n, i) => {
      if (res.names.length > 9) return;
      if ((n.t + ' ' + n.m).toLowerCase().indexOf(nq) >= 0) res.names.push({ n:i + 1, t:n.t, m:n.m });
    });
  } catch (e) {}
  /* hadith */
  try {
    const HD = (typeof HADITH !== 'undefined' && HADITH && HADITH.items) ? HADITH.items : [];
    HD.forEach(h => {
      if (res.hadith.length > 7) return;
      if (String(h.en || h.t || '').toLowerCase().indexOf(nq) >= 0) res.hadith.push({ t:String(h.en || h.t || '').slice(0, 140), ref:h.ref || h.src || '' });
    });
  } catch (e) {}
  /* surahs */
  try {
    const QS = (typeof QURAN !== 'undefined') ? QURAN : [];
    QS.forEach(s => {
      if (res.surahs.length > 8) return;
      if ((s.n + '. ' + s.name + ' ' + s.mean).toLowerCase().indexOf(nq) >= 0) res.surahs.push({ n:s.n, name:s.name, mean:s.mean });
    });
  } catch (e) {}
  /* science + rakat */
  try { const SF = (typeof SCI_FACTS !== 'undefined') ? SCI_FACTS : []; SF.forEach(f => { if (res.science.length > 5) return; if ((f.ayah + ' ' + f.said + ' ' + f.who).toLowerCase().indexOf(nq) >= 0) res.science.push({ key:f.key, t:f.ayah.split('—')[0] }); }); } catch (e) {}
  try { const RS = (typeof RAKAT_SPECIAL !== 'undefined') ? RAKAT_SPECIAL : []; RS.forEach(sp => { if (res.rakat.length > 6) return; if ((sp.name + ' ' + sp.what + ' ' + sp.why).toLowerCase().indexOf(nq) >= 0) res.rakat.push({ key:sp.key, t:sp.name }); }); } catch (e) {}
  const total = res.pages.length + res.duas.length + res.names.length + res.hadith.length + res.surahs.length + res.science.length + res.rakat.length;
  return total ? res : null;
}
function gsRenderResults(res, q) {
  const R = [];
  if (res.surahs.length) R.push('<div class="gs-sec"><b>Surahs</b>' + res.surahs.map(s =>
    '<button type="button" class="gs-hit" data-gs-surah="' + s.n + '"><span class="gs-t">' + s.n + '. ' + xEsc(s.name) + '</span><span class="gs-s">' + xEsc(s.mean) + '</span></button>').join('') + '</div>');
  if (res.duas.length) R.push('<div class="gs-sec"><b>Duas</b>' + res.duas.map((d, i) =>
    '<button type="button" class="gs-hit" data-gs-dua="' + xEsc(q) + '"><span class="gs-t">' + xEsc(String(d.who).slice(0, 44)) + '</span><span class="gs-s">' + xEsc(String(d.en).slice(0, 90)) + '…</span></button>').join('') + '</div>');
  if (res.names.length) R.push('<div class="gs-sec"><b>The 99 Names</b>' + res.names.map(n =>
    '<button type="button" class="gs-hit" data-gs-name="' + xEsc(n.t) + '"><span class="gs-t">' + n.n + ' · ' + xEsc(n.t) + '</span><span class="gs-s">' + xEsc(n.m) + '</span></button>').join('') + '</div>');
  if (res.hadith.length) R.push('<div class="gs-sec"><b>Hadith</b>' + res.hadith.map(h =>
    '<button type="button" class="gs-hit" data-gs-hadith="' + xEsc(q) + '"><span class="gs-t">' + xEsc(h.t) + '…</span><span class="gs-s">' + xEsc(h.ref) + '</span></button>').join('') + '</div>');
  if (res.rakat.length) R.push('<div class="gs-sec"><b>Prayers (the Rakat guide)</b>' + res.rakat.map(r =>
    '<button type="button" class="gs-hit" data-gs-rakat="' + r.key + '"><span class="gs-t">' + xEsc(r.t) + '</span></button>').join('') + '</div>');
  if (res.science.length) R.push('<div class="gs-sec"><b>Quran & science</b>' + res.science.map(s =>
    '<button type="button" class="gs-hit" data-gs-science><span class="gs-t">' + xEsc(s.t) + '</span></button>').join('') + '</div>');
  if (res.pages.length) R.push('<div class="gs-sec"><b>Go to</b>' + res.pages.map(p =>
    '<button type="button" class="gs-hit" data-gs-page="' + p.p + '"><span class="gs-t">' + sawify(p.t) + '</span><span class="gs-s">' + xEsc(p.s) + '</span></button>').join('') + '</div>');
  return R.join('');
}
function gsBind(wrap) {
  wrap.querySelectorAll('[data-gs-surah]').forEach(b => { b.onclick = () => quranGotoSurah(b.dataset.gsSurah); });
  wrap.querySelectorAll('[data-gs-dua]').forEach(b => {
    b.onclick = () => {
      try {
        window.__duaSearchStr = b.dataset.gsDua || '';
        duaStack = []; duaView = { view:'search' };
        showPage('duas');
        duaRender(true);
      } catch (e) { xgo('duas'); }
    };
  });
  wrap.querySelectorAll('[data-gs-name]').forEach(b => {
    b.onclick = () => {
      try { namesQ = b.dataset.gsName || ''; } catch (e) {}
      xgo('names');
      try { const i = xhtml('names-search'); if (i) { i.value = namesQ; i.dispatchEvent(new Event('input')); } } catch (e) {}
    };
  });
  wrap.querySelectorAll('[data-gs-hadith]').forEach(b => {
    b.onclick = () => {
      try { hadithQ = b.dataset.gsHadith || ''; } catch (e) {}
      xgo('hadith');
      try { const i = xhtml('hadith-search'); if (i) { i.value = hadithQ; i.dispatchEvent(new Event('input')); } } catch (e) {}
    };
  });
  wrap.querySelectorAll('[data-gs-rakat]').forEach(b => {
    b.onclick = () => {
      /* v3.7.4: the specials open their OWN PAGE in the guide now (the
         accordion is gone) — rakatInit exposes the opener as a hook the
         moment the page renders, and the page rebuilds its DOM on entry,
         so the call waits one beat. */
      xgo('rakat');
      setTimeout(() => {
        try { if (window.__rkOpenSpecial) window.__rkOpenSpecial(b.dataset.gsRakat); } catch (e) {}
      }, 380);
    };
  });
  wrap.querySelectorAll('[data-gs-science]').forEach(b => { b.onclick = () => xgo('science'); });
  wrap.querySelectorAll('[data-gs-page]').forEach(b => { b.onclick = () => xgo(b.dataset.gsPage); });
}
