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

/* Menstruation mode — visible ONLY for the Personal (gender) setting set to
   a woman; pauses tasbih/quiz/tahajjud streaks without breaking them. */
function haydPaused() {
  try { return Store.get('personal.gender', '') === 'female' && !!Store.get('hayd.on', false); }
  catch (e) { return false; }
}
function streakDayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
/* a generic "streak" record that pauses under hayd (used by quiz/tahajjud) */
function streakNote(name) {
  const ok = () => haydPaused();
  const rec = { paused: ok };
  return rec;
}

/* ============================== THE MORE HUB ============================== */
function moreInit() {
  const wrap = xhtml('more-body');
  if (!wrap) return;
  const tiles = (arr) => arr.map(t =>
    '<button type="button" class="more-tile" data-xgo="' + t.page + '">' +
      '<span class="mt-ic">' + (ICONS[t.icon] || ICONS.hub) + '</span>' +
      '<span class="mt-t">' + t.t + '</span>' +
      (t.s ? '<span class="mt-s">' + t.s + '</span>' : '') +
      (t.badge ? '<span class="mt-badge">' + t.badge + '</span>' : '') +
    '</button>').join('');
  const H = (h) => '<div class="more-h">' + h + '</div>';
  wrap.innerHTML =
    '<div class="x-hero"><h3>Everything, organised</h3>' +
      '<p>Quran tools, learning, prayer tools and settings — one tile each, nothing clustered. The bottom bar stays five buttons: this hub carries the rest.</p></div>' +
    H('Learn') +
    '<div class="more-grid">' + tiles([
      { page: 'names', icon: 'names', t: '99 Names of Allah', s: 'Every name · meaning · listen' },
      { page: 'hadith', icon: 'hadith', t: 'Hadith Collection', s: 'Searchable · graded · with sources' },
      { page: 'seerah', icon: 'seerah', t: 'Seerah — the Prophet\'s ﷺ Life', s: '12 chapters, 3-6 min each' },
      { page: 'quiz', icon: 'quiz', t: 'Islamic Quiz & Daily Challenge', s: 'Learn by playing · XP · streaks' },
      { page: 'lessons', icon: 'lessons', t: 'Short Lessons', s: 'Wudu, salah, fasting — 3-5 min each' },
      { page: 'learn', icon: 'book', t: 'Learn to Read Arabic', s: 'Letters to the Quran, step by step' }
    ]) + '</div>' +
    H('Quran tools') +
    '<div class="more-grid">' + tiles([
      { page: 'hifz', icon: 'hifz', t: 'Hifz Tracker', s: 'Memorise with spaced repetition' },
      { page: 'fullquran', icon: 'book', t: 'Full Quran — the Mushaf', s: '604 pages · all writings' }
    ]) + '</div>' +
    H('Prayer tools') +
    '<div class="more-grid">' + tiles([
      { page: 'iqamah', icon: 'clock', t: 'Iqamah & Sahoor', s: 'Jamaat times · sahoor alarm with off-switch' },
      { page: 'qada', icon: 'qada', t: 'Qada — Missed Prayers', s: 'Make up tracker, gently' },
      { page: 'tahajjud', icon: 'moonstar', t: 'Tahajjud Tracker', s: 'Last-third times · night log · streaks' },
      { page: 'mosque', icon: 'mosquehome', t: 'My Mosque', s: 'Your own jamaat times on Home' }
    ]) + '</div>' +
    H('The app') +
    '<div class="more-grid">' + tiles([
      { page: 'install', icon: 'download', t: 'Install App', s: 'Features · Android · iPhone · desktop' },
      { page: 'settings', icon: 'gear', t: 'Settings', s: 'Alarms · times · appearance · data' }
    ]) + '</div>';
  wrap.querySelectorAll('[data-xgo]').forEach(b => {
    b.onclick = () => xgo(b.dataset.xgo);
  });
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

  const feat = (ic, t, s) =>
    '<div class="ob-feat" style="margin:0"><span data-icon="' + ic + '"></span><span>' + t + '</span></div>';

  let apkHref = null, apkSize = null, apkBuild = null;
  try {
    const raw = Store.get('install.apkfeed', null);
    if (raw) { apkHref = raw.url || null; apkSize = raw.size || null; apkBuild = raw.build || null; }
  } catch (e) {}
  fetch('releases.json').then(r => r.json()).then(f => {
    const rel = f && f.releases && f.releases[0];
    if (!rel) return;
    apkHref = rel.apkUrl; apkBuild = rel.build || apkBuild;
    if (rel.sizeMb) apkSize = rel.sizeMb;
    try { Store.set('install.apkfeed', { url: rel.apkUrl, build: rel.build, size: rel.sizeMb }); } catch (e) {}
    const a = xhtml('x-apk-link');
    if (a) { a.href = rel.apkUrl; a.setAttribute('download', rel.apkUrl.split('/').pop()); }
    const b = xhtml('x-apk-build'); if (b && rel.build) b.textContent = rel.build;
    const s = xhtml('x-apk-size'); if (s && rel.sizeMb) s.textContent = ' · ' + rel.sizeMb + ' MB';
  }).catch(() => {});

  wrap.innerHTML =
    '<div class="x-hero"><h3>The whole app, on your phone</h3>' +
      '<p>The website you are reading is the app — free, no ads, no accounts, works offline once installed. Choose your phone below.</p></div>' +

    '<div class="x-card"><h4>What you get</h4>' +
      '<div class="ob-feats" style="margin-bottom:2px">' +
        feat('clock', 'Exact prayer times &amp; adhan') +
        feat('book', 'Full Quran · 3 writings · recitation') +
        feat('hands', '104 duas with references') +
        feat('beads', '46 dhikr presets · streaks') +
        feat('hadith', 'Hadith · Seerah · 99 Names · quiz') +
        feat('hifz', 'Hifz · qada · tahajjud trackers') +
        feat('compass', 'Qibla &amp; mosques nearby') +
        feat('shield', 'Offline · no data collected') +
      '</div></div>' +

    /* ---- ANDROID ---- */
    '<div class="x-card" id="x-inst-android"><h4>Android</h4>' +
      '<p><b>1 · Install as an app (PWA)</b> — the site becomes a real app icon, works offline, full screen:</p>' +
      '<p class="x-note">Chrome menu (⋮) → <b>Install app</b> / <b>Add to Home screen</b> — or the button below when your browser offers it.</p>' +
      '<button type="button" class="ob-btn" id="x-pwa-btn" style="width:auto;padding:12px 18px;margin:8px 0 14px">Install the app now</button>' +
      '<p><b>2 · Or the Android APK</b> — the same app with native, always-on alarms (adhan that rings even days later, screen off):</p>' +
      '<p style="margin-top:10px"><a id="x-apk-link" class="ob-link" href="releases.json" download>Download the APK<span id="x-apk-size"></span></a> <span class="x-note" id="x-apk-build"></span></p>' +
      '<p class="x-note">Android may warn about unknown files — the APK is your own app (signed v2.43); allow "Install unknown apps" for your browser once, or use the PWA.</p>' +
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
  wrap.innerHTML =
    '<div class="x-hero"><h3>How to read the tajweed colours</h3>' +
      '<p>' + xEsc(g.intro) + '</p></div>' +
    g.rules.map(r =>
      '<div class="tj-rule">' +
        '<h4><span class="tj-color" style="background:' + r.color + '"></span>' + xEsc(r.name) + '<span class="tj-count">' + xEsc(r.count) + '</span></h4>' +
        '<div class="tj-ex" dir="rtl">' + xEsc(r.ex) + '</div>' +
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
function namesInit() {
  const wrap = xhtml('names-body');
  if (!wrap || typeof NAMES_99 === 'undefined') return;
  const q = namesQ.trim().toLowerCase();
  const list = NAMES_99.map((n, i) => ({ n: n, i: i + 1 }))
    .filter(x => !q || (x.n.t + ' ' + x.n.m + ' ' + x.n.ar).toLowerCase().includes(q));
  wrap.innerHTML =
    '<div class="x-hero"><h3>The 99 Beautiful Names</h3>' +
      '<p>"Allah has ninety-nine names; whoever enumerates them enters Paradise" — Sahih al-Bukhari 2736. Tap a name to read it aloud (Arabic, then the meaning); hold the whole list in your day.</p></div>' +
    '<div class="x-searchbox"><span class="qsi" data-icon="search"></span>' +
      '<input type="search" id="names-search" placeholder="Search a name or meaning…" autocomplete="off" aria-label="Search the names"></div>' +
    '<div class="names-grid">' +
      (list.length ? list.map(x =>
        '<div class="name-tile" data-name="' + x.i + '">' +
          '<div class="nm-ar">' + x.n.ar + '</div>' +
          '<div class="nm-n">#' + x.i + '</div>' +
          '<div class="nm-t">' + xEsc(x.n.t) + '</div>' +
          '<div class="nm-m">' + xEsc(x.n.m) + '</div>' +
          '<button type="button" class="tas-mini-listen" data-name-play="' + x.i + '" aria-label="Listen">' + ICONS.volume + '</button>' +
        '</div>').join('')
        : '<div class="hint" style="padding:16px;text-align:center">No name matches — try another word.</div>') +
    '</div>' +
    '<div class="x-card" style="margin-top:12px"><h4>The virtue</h4>' +
      '<p class="x-note">To "enumerate" (ahsa) them is explained as knowing them, understanding their meanings, living by them and calling upon Allah by them — Quran 7:180: "To Allah belong the most beautiful names, so call upon Him by them." The du\'a of the Prophet ﷺ: "O Allah, I ask You by every name that is Yours…" (Musnad Ahmad 3712, sahih).</p></div>';
  const sb = xhtml('names-search');
  if (sb && !sb.__xb) { sb.__xb = 1; sb.oninput = () => { namesQ = sb.value; namesInit(); const nb = xhtml('names-search'); if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} } }; }
  wrap.querySelectorAll('[data-name-play]').forEach(b => {
    b.onclick = ev => {
      ev.stopPropagation();
      const i = +b.dataset.namePlay;
      const n = NAMES_99[i - 1];
      if (!n) return;
      const kind = 'name' + i;
      if (typeof TtsCard !== 'undefined' && TtsCard.playing === kind) { TtsCard.stop(); return; }
      try { stopAllAudio('tts'); } catch (e) {}
      if (typeof TtsCard !== 'undefined') {
        TtsCard.start(kind, b, () => {
          speakChain([
            { text: n.t, lang: 'en' },
            { text: n.ar, lang: 'ar' },
            { text: n.m, lang: 'en' }
          ]);
        });
      }
    };
  });
  try { applyIcons(); } catch (e) {}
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
  const colls = ['all'].concat(HD.colls || []);
  const q = hadithQ.trim().toLowerCase();
  const items = HD.items.filter(h =>
    (hadithColl === 'all' || h.coll === hadithColl) &&
    (!q || (h.en + ' ' + h.ar + ' ' + h.num + ' ' + (h.grade || '')).toLowerCase().includes(q)));
  wrap.innerHTML =
    '<div class="x-hero"><h3>The Hadith Collection</h3>' +
      '<p>' + HD.items.length + ' authentic narrations — the complete Forty of Imam an-Nawawi plus curated selections from the Sahihain and the Sunan. Every text carries its collection, number and grading. ' + xEsc(HD.credit || '') + '</p></div>' +
    '<div class="x-searchbox"><span class="qsi" data-icon="search"></span>' +
      '<input type="search" id="hadith-search" placeholder="Search the words of the Prophet ﷺ…" autocomplete="off" aria-label="Search hadith"></div>' +
    '<div class="x-chips">' + colls.map(c =>
      '<button type="button" class="x-chip' + (hadithColl === c ? ' on' : '') + '" data-hc="' + xEsc(c) + '">' +
      (c === 'all' ? 'All ' + HD.items.length : xEsc(HD.labels ? (HD.labels[c] || c) : c)) + '</button>').join('') + '</div>' +
    (items.length
      ? items.slice(0, 40).map(h =>
        '<div class="x-card">' +
          '<h4>' + xEsc(h.who || 'The Prophet ﷺ') +
            '<span class="x-grade ' + xEsc(h.grade || 'sahih') + '">' + xEsc(h.grade || 'sahih') + '</span></h4>' +
          '<div class="x-ar">' + xEsc(h.ar) + '</div>' +
          '<p style="margin-top:8px">' + xEsc(h.en) + '</p>' +
          '<div class="x-src">' + (ICONS.doc || '') + '<span>' + xEsc(h.ref) + '</span></div>' +
          '<button type="button" class="tas-mini-listen" data-h-play="' + xEsc(h.id) + '" aria-label="Listen">' + ICONS.volume + '</button>' +
        '</div>').join('') +
        (items.length > 40 ? '<div class="hint" style="padding:10px;text-align:center">' + (items.length - 40) + ' more — keep typing to narrow the search.</div>' : '')
      : '<div class="hint" style="padding:16px;text-align:center">No hadith matches — try another word.</div>');
  const sb = xhtml('hadith-search');
  if (sb && !sb.__xb) { sb.__xb = 1; sb.oninput = () => { hadithQ = sb.value; hadithInit(); const nb = xhtml('hadith-search'); if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} } }; }
  wrap.querySelectorAll('[data-hc]').forEach(c => {
    c.onclick = () => { hadithColl = c.dataset.hc; hadithInit(); };
  });
  wrap.querySelectorAll('[data-h-play]').forEach(b => {
    b.onclick = ev => {
      ev.stopPropagation();
      const h = HD.items.find(x => String(x.id) === b.dataset.hPlay);
      if (!h) return;
      const kind = 'hadith' + h.id;
      if (typeof TtsCard !== 'undefined' && TtsCard.playing === kind) { TtsCard.stop(); return; }
      try { stopAllAudio('tts'); } catch (e) {}
      if (typeof TtsCard !== 'undefined') TtsCard.start(kind, b, () => speakChain([{ text: h.en, lang: 'en' }]));
    };
  });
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
      '<button type="button" class="tas-listen" id="seerah-listen" style="margin-top:12px">' + ICONS.volume + '<span>Listen to this chapter</span></button>' +
      ch.p.map((p, i) => '<div class="x-card"><p>' + xEsc(p) + '</p></div>').join('');
    const bk = xhtml('seerah-back');
    if (bk) bk.onclick = () => { seerahOpen = null; seerahInit(); };
    const lp = xhtml('seerah-listen');
    if (lp) lp.onclick = () => {
      const kind = 'seerah' + ch.id;
      if (typeof TtsCard !== 'undefined' && TtsCard.playing === kind) { TtsCard.stop(); return; }
      try { stopAllAudio('tts'); } catch (e) {}
      if (typeof TtsCard !== 'undefined') TtsCard.start(kind, lp, () => speakChain(ch.p.map(x => ({ text: x, lang: 'en' }))));
    };
    try { applyIcons(); } catch (e) {}
    return;
  }
  wrap.innerHTML =
    '<div class="x-hero"><h3>Seerah — the life of the Prophet ﷺ</h3>' +
      '<p>Twelve chapters, from the Year of the Elephant to the Farewell Pilgrimage — written from the classical sources with every reference. Each is a 3-6 minute read (or listen).</p></div>' +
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
      '<button type="button" class="tas-listen" id="lesson-listen" style="margin-top:12px">' + ICONS.volume + '<span>Listen</span></button>' +
      l.p.map((p, i) => '<div class="x-card"><p><b>' + (i + 1) + '.</b> ' + xEsc(p) + '</p></div>').join('');
    const bk = xhtml('lesson-back');
    if (bk) bk.onclick = () => { lessonOpen = null; lessonsInit(); };
    const lp = xhtml('lesson-listen');
    if (lp) lp.onclick = () => {
      const kind = 'lesson' + l.id;
      if (typeof TtsCard !== 'undefined' && TtsCard.playing === kind) { TtsCard.stop(); return; }
      try { stopAllAudio('tts'); } catch (e) {}
      if (typeof TtsCard !== 'undefined') TtsCard.start(kind, lp, () => speakChain(l.p.map(x => ({ text: x, lang: 'en' }))));
    };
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
   (user request: "Islamic quiz / daily challenge (gamified)") — XP, levels
   and a streak that (like every streak) PAUSES under menstruation mode
   instead of breaking. */
let quizState = null;   /* the live round */
function quizDayKey() { return streakDayKey(); }
function quizStats() {
  const s = Object.assign({ xp: 0, streak: 0, lastDay: '', best: 0, played: [] }, Store.get('quiz.stats', {}));
  if (s.lastDay !== quizDayKey()) {
    if (!haydPaused()) s.streak = 0;      /* a missed day breaks it — unless paused */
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
    (haydPaused() ? '<div class="hint" style="padding:8px 12px;margin:0 0 10px">Menstruation mode is on — your quiz streak is paused and protected.</div>' : '') +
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

/* ============================== MY MOSQUE ==============================
   (user request: "Local mosque matching (times that match your actual
   mosque, not just a calculation method) if possible") — the honest,
   offline version: type YOUR mosque's jamaat times once; Home carries
   today's times + the next jamaat countdown. */
function mosqueData() {
  return Object.assign({ name: '', times: { fajr: '', dhuhr: '', asr: '', maghrib: '', isha: '', jumuah: '' } }, Store.get('mosque', {}));
}
function mosqueNextJamaat(m) {
  const t = (typeof todayTimes === 'function') ? todayTimes() : null;
  if (!t) return null;
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const v = m.times[p];
    if (!v) continue;
    const [h, mn] = v.split(':').map(Number);
    if (h == null) continue;
    if (nowH < h + mn / 60) return { p: p, at: h + mn / 60, name: p === 'dhuhr' ? (now.getDay() === 5 ? 'Jumu\'ah' : 'Jamaah') : 'Iqamah' };
  }
  return null;
}
function mosqueInit() {
  const wrap = xhtml('mosque-body');
  if (!wrap) return;
  const m = mosqueData();
  const row = (p, label, hint) =>
    '<label style="display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)">' +
      '<span style="flex:1;font-size:13px;font-weight:700">' + label + '</span>' +
      '<input type="time" id="mosq-' + p + '" value="' + xEsc(m.times[p] || '') + '" style="padding:8px;border:1px solid var(--line);border-radius:9px;font-family:inherit">' +
      (hint ? '<span class="x-note" style="width:86px">' + hint + '</span>' : '<span class="x-note" style="width:86px">adhan +' + defaultIqamah(p) + 'm</span>') +
    '</label>';
  wrap.innerHTML =
    '<div class="x-hero"><h3>My Mosque — the times you actually pray</h3>' +
      '<p>Calculation methods can be off from your mosque by minutes. Type your mosque\'s jamaat times once; Home shows today\'s jamaat with a countdown, and the app reminds you before it (from the Iqamah page). Everything stays on your device.</p></div>' +
    '<div class="x-card"><h4>The mosque</h4>' +
      '<input type="text" id="mosq-name" placeholder="Mosque name (e.g. Jamia Masjid)" value="' + xEsc(m.name || '') + '" style="width:100%;padding:11px;border:1px solid var(--line);border-radius:11px;font-family:inherit;font-size:14px"></div>' +
    '<div class="x-card"><h4>Jamaat times</h4>' +
      row('fajr', 'Fajr') + row('dhuhr', 'Zuhr / Jumu\'ah') + row('asr', 'Asr') + row('maghrib', 'Maghrib') + row('isha', 'Isha') +
      '<p class="x-note" style="margin-top:8px">Leave a prayer blank to ignore it. The small hints are the usual gap after the adhan — set your own exact times.</p></div>' +
    '<button type="button" class="ob-btn" id="mosq-save" style="width:auto;padding:12px 20px">Save</button>';
  const sv = xhtml('mosq-save');
  if (sv) sv.onclick = () => {
    const md = mosqueData();
    md.name = (xhtml('mosq-name').value || '').trim();
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(p => {
      const el = xhtml('mosq-' + p);
      if (el) md.times[p] = el.value || '';
    });
    Store.set('mosque', md);
    try { toast('Your mosque saved — Home shows the next jamaat'); } catch (e) {}
    try { myMosqueCard(); } catch (e) {}
  };
}
function defaultIqamah(p) {
  try { return (typeof widgetIqamahOffsets === 'function' && widgetIqamahOffsets()[p]) || 15; } catch (e) { return 15; }
}
/* the Home card */
function myMosqueCard() {
  const host = document.querySelector('#page-home .quick-row');
  if (!host) return;
  let card = xhtml('my-mosque-card');
  const m = mosqueData();
  const has = m.name || Object.values(m.times).some(Boolean);
  if (!has) { if (card) card.remove(); return; }
  const next = mosqueNextJamaat(m);
  if (!card) {
    card = document.createElement('div');
    card.id = 'my-mosque-card';
    host.insertAdjacentElement('afterend', card);
  }
  card.onclick = () => xgo('mosque');
  card.innerHTML =
    '<span class="mm-ic">' + ICONS.mosquehome + '</span>' +
    '<span style="flex:1;min-width:0">' +
      '<b>' + (xEsc(m.name) || 'My mosque') + '</b>' +
      '<small>' + (next
        ? 'Next jamaat: ' + (next.p === 'dhuhr' ? 'Zuhr' : next.p.charAt(0).toUpperCase() + next.p.slice(1)) + ' at ' + m.times[next.p] + ' — in ' + fmtCountdown(next.at)
        : 'Jamaat times set — see all') + '</small>' +
    '</span>' +
    '<span data-icon="chevR" style="color:var(--muted)"></span>';
  try { applyIcons(); } catch (e) {}
}
function fmtCountdown(atH) {
  const now = new Date();
  const nowS = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const tgtS = Math.round(atH * 3600);
  const d = Math.max(0, tgtS - nowS);
  const h = Math.floor(d / 3600), m = Math.floor((d % 3600) / 60);
  return h ? (h + 'h ' + m + 'm') : (m + 'm');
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
      '<p>Set how many minutes after each adhan your mosque stands for prayer (or enter exact times on the My Mosque page). A reminder fires that many minutes before — while the site is open or the app is running.</p></div>' +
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
    '<div class="x-card"><h4>Sahoor alarm — Ramadan</h4>' +
      '<p class="x-note">Wakes you ' + s.sahoorBefore + ' minutes before Fajr, adjusting itself to each day\'s Fajr time. OFF means absolutely nothing fires.</p>' +
      '<div style="display:flex;align-items:center;gap:10px;margin-top:10px">' +
        '<button type="button" class="x-chip' + (s.sahoorOn ? ' on' : '') + '" id="sahoor-toggle">' + (s.sahoorOn ? 'Sahoor alarm ON' : 'Sahoor alarm OFF') + '</button>' +
        '<label style="font-size:12px;color:var(--muted)">minutes before Fajr <input type="number" min="15" max="240" value="' + s.sahoorBefore + '" id="sahoor-min" style="width:62px;padding:8px;border:1px solid var(--line);border-radius:9px"></label>' +
      '</div>' +
      '<p class="x-note" style="margin-top:8px">Tonight: ' + (s.sahoorOn && t && t.fajr != null ? fmt(t.fajr - s.sahoorBefore / 60) + ' — for a Fajr at ' + fmt(t.fajr) : 'off') + '</p></div>';
  const sv = xhtml('iq-save');
  if (sv) sv.onclick = () => {
    const st = iqamahState();
    wrap.querySelectorAll('[data-iq]').forEach(inp => { st.offsets[inp.dataset.iq] = Math.max(0, +inp.value || 0); });
    const rm = xhtml('iq-remind-min'); if (rm) st.remindBefore = Math.min(30, Math.max(1, +rm.value || 10));
    const sm = xhtml('sahoor-min'); if (sm) st.sahoorBefore = Math.min(240, Math.max(15, +sm.value || 90));
    Store.set('iqamah', st);
    try { toast('Iqamah saved'); } catch (e) {}
    iqamahInit();
  };
  const rt = xhtml('iq-remind-toggle');
  if (rt) rt.onclick = () => { const st = iqamahState(); st.remind = !st.remind; Store.set('iqamah', st); iqamahInit(); };
  const st2 = xhtml('sahoor-toggle');
  if (st2) st2.onclick = () => {
    const st = iqamahState();
    st.sahoorOn = !st.sahoorOn;
    const sm = xhtml('sahoor-min'); if (sm) st.sahoorBefore = Math.min(240, Math.max(15, +sm.value || 90));
    Store.set('iqamah', st);
    try { toast(st.sahoorOn ? 'Sahoor alarm on — adjusts with Fajr each day' : 'Sahoor alarm off — nothing will fire'); } catch (e) {}
    iqamahInit();
  };
}
/* the scheduler: every 30 s while open, checks iqamah reminders + sahoor */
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
        if (nowH >= swAt && nowH < swAt + 0.02) hit('sahoor', 'Sahoor time — Fajr is at ' + fmtShort(t.fajr), 'Sahoor');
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
      '<p class="x-note" style="margin-top:8px">Add a day at a time or a period at once (e.g. 30 Asr). Menstruation days are NOT debt — sisters: add nothing for them.</p></div>' +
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
      '<p>"The best prayer after the fard is the prayer of the night" (Muslim 1163). "Our Lord descends every night to the lowest heaven in the last third of the night" (Bukhari 1145). Log your nights; the streak pauses (never breaks) under menstruation mode.</p></div>' +
    (w ? '<div class="x-card"><h4>Tonight\'s window</h4>' +
      '<p>Last third of the night: <b>' + fmtShort(w.start) + ' – ' + fmtShort(w.end) + '</b> (before Fajr at ' + fmtShort(w.fajr) + ') — computed from your own prayer times.</p></div>' : '') +
    '<div class="x-stats">' +
      '<div class="x-stat"><b>' + (d.streak || 0) + '</b><span>Night streak</span></div>' +
      '<div class="x-stat"><b>' + Object.keys(d.days || {}).length + '</b><span>Total nights</span></div>' +
      '<div class="x-stat"><b>' + (doneToday ? '✓' : '—') + '</b><span>Last night</span></div>' +
    '</div>' +
    (haydPaused() ? '<div class="hint" style="padding:8px 12px;margin:0 0 10px">Menstruation mode is on — your streak is paused and protected.</div>' : '') +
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
      /* streak counts consecutive nights (pauses under hayd) */
      if (dd.lastDay && dd.lastDay !== t2) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
        dd.streak = (dd.days[yk] || haydPaused()) ? (dd.streak || 0) + 1 : 1;
      } else if (!dd.lastDay) dd.streak = 1;
      dd.lastDay = t2;
      try { toast('Tahajjud logged — taqabbal Allah'); } catch (e) {}
    }
    Store.set('tahajjud', dd);
    tahajjudInit();
  };
}

/* ============================== PERSONAL (settings) ==============================
   (user request: "Menstruation mode — pauses streaks without breaking them
   only if selected as women mode or girls mode in setting") */
function personalInit() {
  const wrap = xhtml('personal-body');
  if (!wrap) return;
  const gender = Store.get('personal.gender', '');
  const haydOn = !!Store.get('hayd.on', false);
  wrap.innerHTML =
    '<div class="x-hero"><h3>Personal</h3>' +
      '<p>Two honest settings. The gender choice only reveals the women\'s Menstruation mode — nothing is sent anywhere, ever (the setting never leaves your device).</p></div>' +
    '<div class="x-card"><h4>For whom the app tailors itself</h4>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
        ['', 'male', 'female'].map(g =>
          '<button type="button" class="x-chip' + (gender === g ? ' on' : '') + '" data-g="' + g + '">' +
          (g === '' ? 'Prefer not to say' : g === 'male' ? 'Male' : 'Female') + '</button>').join('') +
      '</div></div>' +
    (gender === 'female' ?
      '<div class="x-card"><h4>Menstruation mode</h4>' +
        '<p class="x-note">While it is on: prayer times are still shown (for reference), but your tasbih streak, quiz streak and tahajjud streak PAUSE instead of breaking, and the Qada page reminds you that these days are not debt. The mode is yours alone — no data, no accounts, no uploads.</p>' +
        '<button type="button" class="x-chip' + (haydOn ? ' on' : '') + '" id="hayd-toggle" style="margin-top:10px">' + (haydOn ? 'Menstruation mode ON — streaks paused' : 'Menstruation mode off') + '</button>' +
        (haydOn ? '<p class="x-note" style="margin-top:10px">May Allah grant you ease — your streaks are safe, and these days are written for you as worship (Bukhari 1050: "she does not pray and does not make it up").</p>' : '') +
      '</div>' : '');
  wrap.querySelectorAll('[data-g]').forEach(b => {
    b.onclick = () => { Store.set('personal.gender', b.dataset.g); personalInit(); };
  });
  const ht = xhtml('hayd-toggle');
  if (ht) ht.onclick = () => {
    Store.set('hayd.on', !haydOn);
    try { toast(haydOn ? 'Menstruation mode off — streaks resume' : 'Streaks paused — nothing will break'); } catch (e) {}
    personalInit();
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
    try { myMosqueCard(); } catch (e) {}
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

