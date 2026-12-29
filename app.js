/* Muslim Prayers v3.3.9 — app.js
   Prayer times (Meeus), Hijri, Qibla (3D-vector bearing + rotating rose +
   sun verification + calibration honesty), Quran (Uthmani/Tanzil + 3
   translations + Islamic Network recitation), mosques (Overpass by tag,
   parallel mirrors + saved results), alarms via the native bridge (service
   owns all audio). Every bridge call is wrapped: bridge errors degrade
   gracefully, never crash. (v3.3.9 native: notifications rebuilt on the
   platform Notification API — the missing-androidx crash is gone.) */
'use strict';

/* V234-FIX (B36 — "I should never be able to zoom in and zoom out in the
   whole app… it's an APK"): pinch-zoom belt-and-braces. The viewport meta
   (user-scalable=no, maximum-scale=1) and CSS touch-action already deny
   it; this third layer catches the WebView builds that ignore the meta:
   any touchmove with 2+ fingers is cancelled outright. One-finger
   scrolling, taps and long-presses are untouched. */
document.addEventListener('touchmove', ev => {
  if (ev.touches && ev.touches.length > 1) ev.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', ev => ev.preventDefault());
document.addEventListener('gesturechange', ev => ev.preventDefault());

/* ============ tiny helpers ============ */
const $ = id => document.getElementById(id);
const HAS_BRIDGE = typeof NoorBridge !== 'undefined' && NoorBridge !== null;

/* V242-D5 → V33 REBUILD (user request: "the back should take me where i
   came from if im exiting that back should take me to home page and two
   times of exit back to exit the app or the site simple but the 1st
   back if im reading something and went somewhere after clicking
   something then back should take me to that where i was so no
   confusion will be there"):
   · a back press now unwinds ONE step at a time, like a real app:
     1. the adhan overlay is up → the back is absorbed (its own buttons
        dismiss it);
     2. a sheet is open → the back closes THAT sheet;
     3. the page has an on-screen Back button (a duas sub-view, a guide,
        a library shelf, a season, the mushaf reader…) → the back does
        exactly what that button does — you return to where you were;
     4. else the back returns to the page you came FROM (the navigation
        history showPage keeps), module state intact;
     5. at Home (history empty) → "Press back again to exit", and the
        back within ~2.5s EXITS the app (NoorBridge) / the site.
   The one synthetic "guard" history entry stays armed at all times so
   the webview never rewinds past the app on the first back. */
(function backGuard() {
  let lastExitHint = 0;
  function arm() { try { history.pushState({ noor: 'guard' }, '', location.href); } catch (e) {} }
  arm();
  /* step 3: the ACTIVE page's own on-screen Back button — the hardware
     back mirrors it exactly (same behaviour as tapping the button) */
  function moduleBack() {
    try {
      const act = document.querySelector('.page.active');
      if (!act) return false;
      /* the mushaf reader's Back-to-Quran chip */
      const fq = act.querySelector('#fq-back');
      if (fq && fq.offsetParent !== null) { fq.click(); return true; }
      /* every section's full-page Back button */
      const bk = act.querySelector('.dua-back');
      if (bk && bk.offsetParent !== null) { bk.click(); return true; }
    } catch (e) {}
    return false;
  }
  window.addEventListener('popstate', () => {
    try {
      /* the adhan overlay is up: back does nothing (its own buttons
         dismiss it) — re-arm so this back is not mistaken for an exit */
      const al = document.getElementById('alarm-overlay');
      if (al && al.classList.contains('show')) { arm(); return; }
      /* a sheet is open: this back closes it — one layer per back */
      const sheetEl = document.getElementById('sheet');
      if (sheetEl && sheetEl.classList.contains('show')) { try { closeSheet(); } catch (e) {} arm(); return; }
      /* the page's own back button (duas sub-views, guides, shelves…) */
      if (moduleBack()) { arm(); return; }
      /* return to the page you came FROM — reading position intact */
      if (currentPage !== 'home' && pageHistory.length) {
        showPage(pageHistory.pop(), true);
        arm();
        return;
      }
      /* at Home (or nowhere to return to): two backs exit — the first
         warns, the second (within 2.5s) goes */
      const now = Date.now();
      if (now - lastExitHint < 2500) {
        lastExitHint = 0;
        try { if (HAS_BRIDGE && NoorBridge.exitApp) NoorBridge.exitApp(); } catch (e) {}
        /* on the site: the guard is what stands between the tab and
           the previous page — let this back leave for real */
        return;
      }
      lastExitHint = now;
      try { toast('Press back again to exit'); } catch (e) {}
      arm();
    } catch (e) { arm(); }
  });
})();

/* V242-D2 (user report: "even though I don't have buttons it's leaving
   space at the bottom — if buttons, leave space; if no buttons, use the
   space"): v241's blanket 48px lift was correct for 3-button phones but
   wasted space on gesture phones. New rules, measured at boot and on
   every resize:
   1. If env(safe-area-inset-bottom) reports ANY height, the webview
      speaks insets — TRUST it alone (button bar ~48dp and gesture bar
      ~24dp are both reported by webviews that opt in). No extra lift.
   2. If it reports 0 and the webview is full-bleed, Android gives a web
      page no way to tell buttons from gestures — so we start from a
      small 24px lift (clears the gesture zone, tight on button phones)
      and drop it to 10px permanently the first time a REAL touch lands
      in the bottom 20px of the screen: 3-button bars eat those touches
      before the app ever sees them, so a touch that arrives is proof of
      gesture navigation. The proof is persisted.
   3. Webview already inset by the system (not full-bleed) -> no lift.
   The TOP side gets the same treatment (--top-fb): no reported inset +
   full-bleed means the status-bar column overlays the page, so a 28px
   fallback band moves the header and the scrim below it exactly. */
(function navLiftDetect() {
  function probeEnv(side) {
    try {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:-99px;top:-99px;width:0;height:0;padding-' + side + ':env(safe-area-inset-' + side + ', 0px)';
      document.documentElement.appendChild(d);
      const prop = 'padding' + (side === 'top' ? 'Top' : 'Bottom');
      const v = parseFloat(getComputedStyle(d)[prop]) || 0;
      d.remove();
      return v;
    } catch (e) { return 0; }
  }
  function apply() {
    try {
      const scr = window.screen || {};
      const scrH = +scr.height || 0, innerH = window.innerHeight || 0;
      const fullBleed = scrH > 300 && innerH > 300 && innerH >= scrH * 0.985;
      window.__navFullBleed = fullBleed;
      const envTop = probeEnv('top'), envBottom = probeEnv('bottom');
      const topFb = (!envTop && fullBleed) ? '28px' : '0px';
      document.documentElement.style.setProperty('--top-fb', topFb);
      let lift = 0;
      if (fullBleed && !envBottom) lift = Store.get('nav.bottomProof', 0) ? 10 : 24;
      window.__navLiftState = { fullBleed: fullBleed, envTop: envTop, envBottom: envBottom, lift: lift };
      const liftPx = lift + 'px';
      if (document.documentElement.style.getPropertyValue('--nav-lift') !== liftPx)
        document.documentElement.style.setProperty('--nav-lift', liftPx);
    } catch (e) {}
  }
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 250));
  /* gesture proof — a touch in the bottom 20px that REACHED the page */
  document.addEventListener('pointerdown', e => {
    try {
      if (e && typeof e.clientY === 'number' && e.clientY > window.innerHeight - 20 && !Store.get('nav.bottomProof', 0)) {
        Store.set('nav.bottomProof', 1);
        apply();
      }
    } catch (err) {}
  }, true);
})();
/* V36 (user report: "everything is overlapping with top nav bar"): the
   header pill's height is NOT fixed — the Android WebView scales text
   by the system font size, so a phone set to "Large" grew the pill past
   the 76 px every page assumed and the content slid under it. This
   measures the REAL pill and publishes it as --hdr-h; the pages, the
   Full Quran strip and every other band below the header read that
   variable instead of a hardcoded number. Measured at boot, on resize,
   on rotation — and once more after the webfonts load (swap changes
   the pill's line height a little). */
(function headerHeightDetect() {
  function measure() {
    try {
      const h = document.querySelector('#app > header');
      if (!h) return;
      const r = h.getBoundingClientRect();
      const px = Math.max(48, Math.round(r.height));
      const cur = document.documentElement.style.getPropertyValue('--hdr-h');
      if (cur !== (px + 'px')) document.documentElement.style.setProperty('--hdr-h', px + 'px');
    } catch (e) {}
  }
  /* public: showPage re-measures after the title swaps — long titles
     wrap to a second line on big system fonts and the pill grows */
  window.__measureHdr = measure;
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', () => setTimeout(measure, 300));
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(() => setTimeout(measure, 60));
  setTimeout(measure, 350); setTimeout(measure, 1200);
})();
function toast(msg, ms) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms || 2600);
}
const Store = {
  get(k, d) { try { const v = localStorage.getItem('noor.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('noor.' + k, JSON.stringify(v)); } catch (e) {} },
  /* v3.7.2: delete (the zakat "do not remember" toggle + the reset use it) */
  del(k) { try { localStorage.removeItem('noor.' + k); } catch (e) {} }
};
/* v1.1: HTML-escape. Every string that reaches innerHTML from the network or
   from storage (city names, mosque names, khutbah titles, time-zone names)
   goes through this first — the page hosts the native bridge, so a hostile
   name in the data must never be able to run as markup here. */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* v3.5: the ﷺ ligature (U+FDFA) is the densest glyph in Arabic type.
   Bold Latin contexts have no real Arabic bold face, so every platform
   SYNTHESISES bold for it — smearing the calligraphy into a blob. (The
   same applies to any Arabic text forced bold.) sawify() wraps the
   ligature in a span that draws it in the bundled Amiri at its TRUE
   weight 400: clean calligraphy on every device, site and APK, offline.
   Apply ONLY to strings bound for innerHTML — never attributes. */
function sawify(s) {
  return String(s == null ? '' : s).replace(/\uFDFA/g, '<span class="saw">\uFDFA</span>');
}
/* v1.1: null-safe event binder (a missing element must never abort boot) */
function on(id, fn) { const el = $(id); if (el) el.onclick = fn; return el; }
/* v1.1: how old the saved position is ("fixed 3 days ago") — shown on the
   Qibla page so the user can judge whether the direction is still current */
function locFixAgeText() {
  const at = +Store.get('loc.at', 0);
  if (!at) return '';
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return 'fixed just now';
  if (m < 60) return 'fixed ' + m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 48) return 'fixed ' + h + ' h ago';
  return 'fixed ' + Math.round(h / 24) + ' days ago';
}
function appVersion() {
  /* V232: the WEB build is the source of truth — the native bridge still
     reports its compiled '1.0' forever (only the web assets change from
     release to release), which is exactly why the user could never tell
     whether a fix actually landed on their phone. Settings → About and
     the legal footer now always show the real build. */
  try {
    const wv = (typeof LEGAL !== 'undefined' && LEGAL.version) ? String(LEGAL.version) : '';
    if (wv) return wv;
    const bv = HAS_BRIDGE ? NoorBridge.version() : '';
    if (bv && /^\d/.test(String(bv))) return String(bv);
  } catch (e) {}
  return '2.32';
}

/* ============ SVG icons (modern outline set) ============ */
const ICONS = {
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>',
  mosque: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16M5 21v-8h14v8M8 21v-5a4 4 0 0 1 8 0v5M12 8a3 3 0 0 0-3 3h6a3 3 0 0 0-3-3z"/><path d="M12 8V5m0-2c1.5 1.5 1.5 3.5 0 5-1.5-1.5-1.5-3.5 0-5z"/><path d="M6 13V9m12 4V9"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.1 5.4-5.4 2.1 2.1-5.4z" fill="currentColor" stroke="none"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.8-5-2-8-1.5v14c3-.5 6-.3 8 1.5 2-1.8 5-2 8-1.5v-14c-3-.5-6-.3-8 1.5z"/><path d="M12 6v14"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6A7 7 0 0 0 19 12z"/></svg>',
  alarm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M5 3 3 5M19 3l2 2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></svg>',
  /* V235 (B43): the reader's bookmark marker — a real ribbon (the old
     marker reused the LOCATION pin, which read as "wrong icon"). */
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>',
  bookmarkOn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2c-.55 0-1 .45-1 1v18c0 .4.24.77.6.92.37.16.8.07 1.08-.2L12 17.3l5.32 4.42c.28.27.7.36 1.07.2.37-.15.61-.52.61-.92V3c0-.55-.45-1-1-1z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4 6 2 5-2v16l-5 2-6-2-5 2V6z"/><path d="M9 4v16M15 6v16"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  ban: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="17" height="8" rx="2"/><path d="M22 11v2"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2V4z"/><path d="M6 4a2 2 0 0 0-2 2v4h2M10 9h6M10 13h6"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-8.5-4.8-8.5-10A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 3.5c0 5.2-8.5 10-8.5 10z"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/></svg>',
  scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M8 21h8M6 7l6-2 6 2M6 7l-2.5 6a3.5 3.5 0 0 0 5 0L6 7zM18 7l-2.5 6a3.5 3.5 0 0 0 5 0L18 7z"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17 17 3l4 4L7 21z"/><path d="m8 12 2 2M11 9l2 2M14 6l2 2"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/><path d="M10 11v6M14 11v6"/></svg>',
  city: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18V9l-5-3v3h-4V5L7 8v3H3z"/><path d="M7 21v-4M12 21v-4M17 21v-4"/></svg>',
  fajr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v3M5 8 7 9.5M19 8l-2 1.5M3 13h2M19 13h2M12 20a7 7 0 0 0 7-7H5a7 7 0 0 0 7 7z" transform="translate(0 1) scale(1 .9)"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  dhuhr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="11" r="4"/><path d="M12 3v2M12 17v2M4 11h2M18 11h2M6.3 5.3l1.4 1.4M16.3 14.9l1.4 1.4M17.7 5.3l-1.4 1.4M7.7 14.9l-1.4 1.4"/><path d="M4 21h16"/></svg>',
  asr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18a7 7 0 0 1 15 0H4z"/><path d="M15 6.5a3 3 0 1 1 4 4M15 6.5 13 8.5"/></svg>',
  maghrib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 16a7 7 0 0 1 14 0H5z"/><path d="M12 4v3M6 8l1.5 1.5M18 8l-1.5 1.5M2 20h20M9 4.5 8 3"/></svg>',
  isha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 1 1 10 6a7 7 0 0 0 10.5 8.5z"/><circle cx="17.5" cy="6" r="1" fill="currentColor"/></svg>',
  /* v1.1: icons for the new UI (search, legal documents, widgets, storage) */
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
  widget: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><path d="M16.5 13v7M13 16.5h7"/></svg>',
  storage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6"/></svg>',
  /* v2.20: the tasbih (prayer beads) + duas (raised hands) nav icons */
  beads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.2" r="1.7"/><circle cx="17.4" cy="6.6" r="1.7"/><circle cx="19.4" cy="12" r="1.7"/><circle cx="17.4" cy="17.4" r="1.7"/><circle cx="12" cy="19.4" r="1.7"/><circle cx="6.6" cy="17.4" r="1.7"/><circle cx="4.6" cy="12" r="1.7"/><circle cx="6.6" cy="6.6" r="1.7"/><path d="M12 8.2v3.6"/></svg>',
  /* V242-D3 (user report: "for dua keep the svg icon attached and use the
     same in the page"): the mihrab-and-hands mark was drawn at stroke 1.3
     with two sub-pixel sparkle dots — at nav size (21px) the dots read as
     detached debris and the thin hands fell apart. The strokes are bolder
     now (1.7, the nav weight) and the sparkles are gone — ONE attached
     emblem used by the nav bar and the Dua page logo alike. */
  hands: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    /* the mihrab arch: sides rise, curl slightly at the base, close in a
       pointed dome — from the user's uploaded dua logo */
    '<path d="M5 21c0-7 .2-10.8 2.2-13.4C9 5.2 11 4.4 12 3c1 1.4 3 2.2 4.8 4.6C18.8 10.2 19 14 19 21"/>' +
    /* left hand: fingers up-and-right, thumb inner */
    '<path d="M8.6 20.5c-.5-2.3-.4-4.6.3-6.3.4-1 .5-2 .3-2.9l.8-2.3c.15-.4.55-.5.8-.2.3.35.4.9.35 1.5l-.2 1.6 1.4-3.1c.2-.45.7-.5.95-.15.28.4.32 1 .17 1.6l-.6 1.9 1.5-2.6c.25-.4.7-.4.95-.05.27.4.25 1 0 1.6l-.8 2 1.1-1.6c.25-.35.65-.3.85.1.2.4.1 1-.15 1.5l-1.2 2.2c-.6 1.1-1.3 2-2.2 2.6-1.2.9-2.1 2-2.6 3.5"/>' +
    /* right hand: mirror */
    '<path d="M15.4 20.5c.5-2.3.4-4.6-.3-6.3-.4-1-.5-2-.3-2.9l-.8-2.3c-.15-.4-.55-.5-.8-.2-.3.35-.4.9-.35 1.5l.2 1.6-1.4-3.1c-.2-.45-.7-.5-.95-.15-.28.4-.32 1-.17 1.6l.6 1.9-1.5-2.6c-.25-.4-.7-.4-.95-.05-.27.4-.25 1 0 1.6l.8 2-1.1-1.6c-.25-.35-.65-.3-.85.1-.2.4-.1 1 .15 1.5l1.2 2.2c.6 1.1 1.3 2 2.2 2.6 1.2.9 2.1 2 2.6 3.5"/>' +

    '<path d="M12 9.8c.2 0 .35.15.35.35s-.15.35-.35.35-.35-.15-.35-.35.15-.35.35-.35z" fill="currentColor" stroke="none"/>' +
    '<path d="M8.3 6.9c.18 0 .3.13.3.3s-.12.3-.3.3-.3-.13-.3-.3.12-.3.3-.3z" fill="currentColor" stroke="none"/>' +
  '</svg>',
  /* ---- v2.48: the shared Tiles/List view preference + the More hub icons ---- */
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="2.6"/></svg>',
  /* V31 (user report: "more icon should be different you are using share
     icon for more"): the old hub glyph was three linked circles — visually
     the network/share mark. The More tab is now a FOUR-SQUARE app grid —
     the universal 'more sections' mark, impossible to confuse with share. */
  hub: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2"/><rect x="13" y="13" width="7.5" height="7.5" rx="2.2"/></svg>',
  names: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 2.5 5.3 5.8.7-4.3 4 1.2 5.7L12 16.3l-5.2 2.9 1.2-5.7-4.3-4 5.8-.7z"/></svg>',
  hadith: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M5 17a3 3 0 0 1 3-3h10"/><path d="M12 4v13M8.5 7.5H10M14 7.5h1.5"/></svg>',
  seerah: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5C6 6 8 6 10.5 8.5s4.5 2.5 7 0"/><path d="M3.5 15.5c2.5-2.5 4.5-2.5 7 0s4.5 2.5 7 0"/><path d="M20.5 5v14"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.2a2.7 2.7 0 1 1 3.9 2.6c-.8.4-1.3 1-1.3 1.9v.3"/><path d="M12 17h.01" stroke-width="2.4"/></svg>',
  lessons: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5 12 4l9.5 4.5L12 13z"/><path d="M6 11v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3V11M21.5 8.5v5"/></svg>',
  hifz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3.5v3M16 3.5v3M4 10h16"/><path d="m9 14 2 2 4-4"/></svg>',
  moonstar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 1 1 10 5a6.5 6.5 0 0 0 9.5 9.5z"/><path d="m17 3 .6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4L15 5l1.4-.6z" fill="currentColor" stroke="none"/></svg>',
  utensils: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M10 3v18M17 3c-1.5 1-2.5 3-2.5 5.5V11H17v10"/></svg>',
  qada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 14.5h6M9 17.5h4"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.3 10.8 7.4-3.6M8.3 13.2l7.4 3.6"/></svg>',
  /* V31: the SHARE action glyph (an arrow leaving a tray) — used by the
     dua share button, where 'doc' before said nothing about sharing. */
  shareup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="m8 7.5 4-4 4 4"/><path d="M5 11v7a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-7"/></svg>',
  speed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 17.5a9 9 0 1 1 15 0"/><path d="M12 13.5 15.5 9"/><circle cx="12" cy="13.5" r="1.6" fill="currentColor" stroke="none"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 20 6v6c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V6z"/><path d="m9 12 2 2 4-4.5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></svg>',
  female: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="5"/><path d="M12 13.5V21M8.5 18h7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  gradeflag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 5h13l-2.5 3.5L18 12H5"/><path d="M5 4.5v.5"/></svg>',
  tafsir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2.5z"/><path d="M4 19.5A2 2 0 0 0 6 21.5h13v-4.5"/><path d="M9 8.5h6M9 11.5h6"/></svg>',
  mosquehome: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 3 10h18z"/><path d="M5 10v10h14V10"/><path d="M10 20v-5a2 2 0 0 1 4 0v5"/><path d="M12 3.5V2"/></svg>',
  fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5S7 7 7 12a5 5 0 0 0 10 0c0-2-1-3.8-2.2-5.2C13.5 8.3 12 9.5 12 9.5s1-2.3 0-7z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 5 0c0-1.4-1.2-2.6-2.5-4-1.3 1.4-2.5 2.6-2.5 4z"/></svg>',
  /* v3.0: the new sections' icons */
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5S6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 3.5 12 3.5z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
  shower: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-5a5 5 0 0 1 5-5h11"/><path d="M20 11V4"/><circle cx="20" cy="3" r="1.2"/><path d="M8 21v-2M12 21v-2.5M16 21v-2"/></svg>',
  kaaba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3.5 6.5v11L12 21l8.5-3.5v-11z"/><path d="M3.5 10.5 12 14l8.5-3.5"/><path d="M12 14v7"/><path d="M8 4.7 16 8" stroke-dasharray="2 2"/></svg>',
  glance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7 3v2M17 3v2M3.5 9.5h17"/><path d="M8.5 13h2M13.5 13h2"/></svg>'
};
/* V234-FIX (B41 — "learn to read icon placeholder is empty… in duas page
   also icon placeholder, do not leave empty space"): every module
   template guarded its icon with `window.ICONS ? ICONS.x : ''` — but a
   top-level const is NOT a window property, so the guard was always
   FALSE and the learn teacher tile, the duas hero logo, the Listen
   buttons and the reader bookmark all rendered as EMPTY BOXES. Exporting
   the map to window fixes every one of them at once. */
window.ICONS = ICONS;
function applyIcons() {

  document.querySelectorAll('[data-icon]').forEach(el => {
    const k = el.dataset.icon;
    if (ICONS[k]) el.innerHTML = ICONS[k];
  });
}

/* ============ location (PERSISTED — survives app restarts & kills) ============ */
/* v3.2.2 fix: Loc is loaded from Store at boot and written back on every
   change, so reopening the app never re-asks, and alarms scheduled while
   the app was closed always use the location you set — never a Makkah
   fallback. Native reads the same persisted values via the schedule. */
const Loc = (() => {
  const saved = Store.get('loc', null);
  if (saved && typeof saved.lat === 'number' && typeof saved.lon === 'number') {
    return { lat: saved.lat, lon: saved.lon, city: saved.city || '', tz: saved.tz || null, source: saved.source || 'saved' };
  }
  return { lat: null, lon: null, city: '', tz: null, source: null };
})();
function saveLoc() { Store.set('loc', { lat: Loc.lat, lon: Loc.lon, city: Loc.city, tz: Loc.tz || null, source: Loc.source }); }
function locIsSet() { return typeof Loc.lat === 'number' && typeof Loc.lon === 'number'; }

/* ============ v3.3.5: phone-clock vs location timezone check ============
   Prayer times are calculated from the PHONE's clock. If the phone is still
   on another region's time zone (travelling, manual city pick, wrong
   settings), every shown time shifts by the difference. This check warns
   the user and offers a jump into Android's Date & time settings.
   Method: a compact bounding-box table of the Muslim world + common travel
   regions gives each area's standard offset and DST rule. FAIL-SAFE: a
   location outside the table NEVER warns (a false warning is worse than
   none). A phone offset matching either the winter OR the summer offset of
   the region counts as OK — that kills every false alarm around DST
   transition weeks. */
const TZ_ZONES = [
  // [latMin, latMax, lonMin, lonMax, winterOffset, dst]  dst: 0 none · 1 Europe · 2 US · 3 southern-hemisphere
  // ORDER MATTERS (first match wins): small/specific zones before broad neighbours.
  [6.0, 31.0, 68.0, 97.5, 5.5, 0],        // India (main)
  [31.0, 35.6, 74.6, 80.6, 5.5, 0],       // India Kashmir/Jammu (IST)
  [5.4, 10.0, 79.3, 82.1, 5.5, 0],        // Sri Lanka
  [26.0, 30.6, 79.9, 88.3, 5.75, 0],      // Nepal
  [20.3, 26.8, 88.0, 92.8, 6, 0],         // Bangladesh
  [23.5, 37.2, 60.5, 77.0, 5, 0],         // Pakistan
  [29.0, 38.6, 60.0, 75.2, 4.5, 0],       // Afghanistan
  [22.4, 26.6, 51.0, 56.6, 4, 0],         // UAE (before Iran/Saudi)
  [24.4, 26.7, 50.4, 52.7, 3, 0],         // Qatar
  [25.6, 26.6, 50.3, 50.9, 3, 0],         // Bahrain
  [28.4, 30.6, 46.4, 48.9, 3, 0],         // Kuwait
  [16.4, 26.7, 52.0, 60.1, 4, 0],         // Oman
  [12.4, 19.2, 42.4, 54.6, 3, 0],         // Yemen
  [16.0, 32.3, 34.5, 56.1, 3, 0],         // Saudi Arabia
  [29.0, 37.6, 38.6, 49.2, 3, 0],         // Iraq
  [29.1, 33.6, 34.8, 39.6, 3, 0],         // Jordan
  [33.0, 34.8, 34.9, 36.7, 3, 0],         // Lebanon
  [32.0, 37.6, 35.6, 42.6, 3, 0],         // Syria
  [29.4, 33.6, 34.2, 36.0, 3, 0],         // Palestine/Israel
  [40.5, 44.2, 40.5, 46.8, 4, 0],         // Georgia
  [38.6, 41.8, 43.5, 46.8, 4, 0],         // Armenia
  [38.4, 42.2, 44.4, 51.2, 4, 0],         // Azerbaijan (before Iran)
  [35.4, 42.6, 25.5, 45.0, 3, 0],         // Türkiye
  [25.0, 40.2, 44.0, 63.6, 3.5, 0],       // Iran (after the Gulf states)
  [21.8, 31.8, 24.6, 37.2, 2, 1],         // Egypt
  [19.4, 33.6, 9.4, 25.6, 2, 0],          // Libya
  [29.8, 38.0, 7.4, 11.9, 1, 1],          // Tunisia
  [18.6, 37.6, -9.0, 12.2, 1, 0],         // Algeria
  [27.4, 36.2, -13.6, -0.6, 1, 0],        // Morocco
  [8.4, 22.6, 21.4, 39.0, 2, 0],          // Sudan
  [2.9, 15.2, 32.9, 48.2, 3, 0],          // Ethiopia
  [-12.0, 6.2, 29.0, 43.6, 3, 0],         // East Africa (KE/UG/TZ/SO/RW/BI/DJ)
  [3.4, 14.2, 2.4, 15.2, 1, 0],           // Nigeria
  [3.4, 21.2, -18.2, 16.2, 1, 0],         // West Africa (SN/ML/GN/CI/GH/TG/BJ/BF/NE…)
  [-35.4, -21.8, 13.8, 34.2, 2, 0],       // Southern Africa (ZA/ZW/ZM/BW/MZ…)
  [-11.4, -7.8, 108.0, 119.4, 8, 0],      // Indonesia Central (WITA: Bali/Lombok/Sulawesi-S)
  [-2.6, 1.6, 118.0, 125.4, 8, 0],        // Indonesia N-Sulawesi (WITA)
  [-4.6, 1.0, 128.0, 141.2, 9, 0],        // Indonesia East (WIT: Papua)
  [-11.4, 6.2, 94.8, 119.6, 7, 0],        // Indonesia West (WIB) — last of the four
  [-0.6, 7.6, 99.4, 119.4, 8, 0],         // Malaysia W + Singapore (peninsula)
  [-5.2, 7.0, 109.6, 119.6, 8, 0],        // Malaysia E (Sabah/Sarawak) + Brunei
  [5.4, 20.6, 97.2, 106.0, 7, 0],         // Thailand
  [8.4, 23.6, 102.0, 110.2, 7, 0],        // Vietnam
  [4.4, 21.2, 115.8, 126.8, 8, 0],        // Philippines
  [40.4, 55.6, 46.4, 87.6, 5, 0],         // Kazakhstan (+5 unified, before China)
  [36.8, 55.6, 55.4, 73.6, 5, 0],         // Uzbekistan
  [34.8, 42.8, 52.0, 67.2, 5, 0],         // Turkmenistan
  [36.4, 43.6, 66.8, 80.4, 5, 0],         // Kyrgyzstan + Tajikistan
  [18.0, 54.2, 73.0, 135.2, 8, 0],        // China
  [30.4, 46.0, 128.0, 146.2, 9, 0],       // Japan
  [33.0, 38.8, 124.4, 132.2, 9, 0],       // Korea
  [49.6, 61.2, -11.2, 2.2, 0, 1],         // UK + Ireland
  [35.6, 62.2, -10.6, 29.8, 1, 1],        // Central Europe (CET)
  [40.4, 62.4, 19.8, 40.2, 2, 1],         // Eastern Europe (EET: GR/RO/BG/FI/Baltics/UA)
  [49.6, 70.2, 28.2, 60.2, 3, 0],         // Moscow region
  [24.4, 49.6, -87.4, -66.6, -5, 2],      // US Eastern
  [24.4, 49.6, -104.2, -87.4, -6, 2],     // US Central
  [30.8, 49.6, -116.2, -104.0, -7, 2],    // US Mountain
  [30.2, 49.6, -125.4, -116.0, -8, 2],    // US Pacific
  [41.8, 70.2, -80.2, -63.2, -5, 2],      // Canada Eastern
  [47.8, 60.2, -140.4, -113.2, -8, 2],    // Canada Pacific
  [-38.6, -27.6, 141.0, 154.2, 10, 3],    // Australia East (Sydney/Melbourne)
  [-36.2, -13.6, 112.6, 130.0, 8, 0],     // Australia West (Perth)
  [-34.2, 0.2, -60.2, -34.2, -3, 0],      // Brazil (Brasília time)
  [-56.2, -20.2, -74.2, -53.2, -3, 0],    // Argentina/Uruguay
  [14.2, 32.8, -118.2, -86.2, -6, 0]      // Mexico
];
function tzDstActive(rule, d) {
  const m = d.getMonth() + 1;
  if (rule === 1) return (m > 3 && m < 10) || (m === 3 && d.getDate() >= 25) || (m === 10 && d.getDate() < 25);
  if (rule === 2) return (m > 3 && m < 11) || (m === 3 && d.getDate() >= 8) || (m === 11 && d.getDate() < 1);
  if (rule === 3) return (m > 10 || m < 4) || (m === 10 && d.getDate() >= 5) || (m === 4 && d.getDate() < 5);
  return false;
}
/** offset the region is on right now; null when outside the table (fail-safe) */
function expectedTzOffset(lat, lon, when) {
  for (const z of TZ_ZONES) {
    if (lat >= z[0] && lat <= z[1] && lon >= z[2] && lon <= z[3]) {
      return z[4] + (tzDstActive(z[5], when || new Date()) ? 1 : 0);
    }
  }
  return null;
}
function phoneTzOffset() { return -new Date().getTimezoneOffset() / 60; }
function fmtOff(h) {
  const s = h < 0 ? '−' : '+';
  const a = Math.abs(h);
  return 'UTC' + s + (a % 1 ? a.toFixed(2).replace(/0$/, '') : a);
}
function tzCheck() {
  try {
    /* v3.3.8: NO dismiss. The card is a live status, not a nag: it shows
       exactly while the phone's clock differs from the location's time zone
       and hides the moment they match (fix the clock or re-pick the city).
       Unknown regions never show it (a false warning is worse than none). */
    const card = $('tz-warn');
    if (!card) return;
    if (!locIsSet()) { card.style.display = 'none'; return; }
    const phone = phoneTzOffset();
    const now = new Date();
    const winter = expectedTzOffset(Loc.lat, Loc.lon, new Date(now.getFullYear(), 0, 15));
    const summer = expectedTzOffset(Loc.lat, Loc.lon, new Date(now.getFullYear(), 6, 15));
    if (winter == null) { card.style.display = 'none'; return; }   // unknown region: never nag
    const ok = Math.abs(phone - winter) < 0.01 || Math.abs(phone - summer) < 0.01;
    if (ok) { card.style.display = 'none'; return; }
    const place = esc(Loc.city || 'this location');
    const phoneTzName = (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) || '';
    $('tzw-body').innerHTML =
      'Prayer times follow your <b>phone\'s clock</b>. Your phone is on <b>' + fmtOff(phone) + '</b>' +
      (phoneTzName ? ' (' + esc(phoneTzName) + ')' : '') +
      ', but <b>' + place + '</b> is normally <b>' + fmtOff(winter) + (summer !== winter ? '–' + fmtOff(summer) : '') + '</b> — the shown times can be shifted by ' +
      Math.round(Math.abs(phone - winter) * 60) + ' minutes. If you are there: open Date &amp; time settings and turn on <b>Automatic time zone</b> (check the date too). If your phone is right, re-pick your city.';
    card.style.display = '';
  } catch (e) {}
}
function tzInit() {
  try {
    const o = $('tzw-open');
    if (o && !o.onclick) o.onclick = () => { if (!Bridge.openDateSettings()) toast('Open your phone\'s Date & time settings'); };
    tzCheck();
  } catch (e) {}
}

/* ============ astronomy: prayer times (Meeus) ============ */
const DEG = Math.PI / 180;
const jdNow = () => (Date.now() / 86400000) + 2440587.5;
function sunDeclination(jd) {
  const t = (jd - 2451545) / 36525;
  const L = (280.46646 + 36000.76983 * t) % 360;
  const g = ((357.52911 + 35999.05029 * t) % 360) * DEG;
  const lam = (L + 1.914602 * Math.sin(g) + 0.019993 * Math.sin(2 * g)) * DEG;
  const eps = (23.439291 - 0.0130042 * t) * DEG;
  return Math.asin(Math.sin(eps) * Math.sin(lam)) / DEG;
}
function equationOfTime(jd) { // minutes — Meeus 28.2/28.3 (full series, ±0.1 s)
  const t = (jd - 2451545) / 36525;
  const L = ((280.46646 + 36000.76983 * t) % 360) * DEG;   // mean longitude, radians
  const g = ((357.52911 + 35999.05029 * t) % 360) * DEG;   // mean anomaly
  const e = 0.016708634 - 0.000042037 * t;
  const eps0 = (23.439291 - 0.0130042 * t) * DEG;
  const y = Math.tan(eps0 / 2) ** 2;
  // E (radians) = y sin2L − 2e sin g + 4e y sin g cos2L − 0.5y² sin4L − 1.25 e² sin2g
  const E = y * Math.sin(2 * L)
    - 2 * e * Math.sin(g)
    + 4 * e * y * Math.sin(g) * Math.cos(2 * L)
    - 0.5 * y * y * Math.sin(4 * L)
    - 1.25 * e * e * Math.sin(2 * g);
  return E / DEG * 4; // radians → degrees → minutes
}
function solarNoon(jd, lon) { return 12 - lon / 15 - equationOfTime(jd) / 60; }
function hourAngle(jd, lat, angle, above) {
  // angle = depression below horizon (default) OR altitude above horizon (above=true)
  const d = sunDeclination(jd) * DEG, l = lat * DEG, a = angle * DEG;
  const sinA = above ? Math.sin(a) : -Math.sin(a);
  const c = (sinA - Math.sin(l) * Math.sin(d)) / (Math.cos(l) * Math.cos(d));
  if (c > 1) return null; if (c < -1) return -0.001;
  return Math.acos(c) / DEG;
}
const METHODS = {
  MWL:    { name: 'Muslim World League', fajr: 18, isha: 17 },
  ISNA:   { name: 'Islamic Society of North America', fajr: 15, isha: 15 },
  Egypt:  { name: 'Egyptian General Authority', fajr: 19.5, isha: 17.5 },
  Makkah: { name: 'Umm al-Qura, Makkah', fajr: 18.5, isha: 0, isha90: true },
  Karachi:{ name: 'Univ. of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
  Tehran: { name: 'Institute of Geophysics, Tehran', fajr: 17.7, isha: 14, maghribAngle: 4.5 },
  Jafari: { name: 'Shia Ithna Ashari (Jafari)', fajr: 16, isha: 14, maghribAngle: 4.5 },
  Moonsighting: { name: 'Moonsighting Committee Worldwide', fajr: 18, isha: 18 }
};
function prayerTimesForDate(date, lat, lon, method, asr, hl, info) {
  /* v3.2.3: NO silent Makkah default — the user's rule: without a real
     location we render no times and no qibla rather than wrong ones. */
  if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return null;
  method = METHODS[method] ? method : 'MWL';
  const M = METHODS[method];
  const jd = jdNow() + (date.getTime() - Date.now()) / 86400000;
  const noon = solarNoon(jd, lon);
  const t = {};
  const fH = hourAngle(jd, lat, M.fajr);
  t.fajr = fH == null || fH <= 0 ? null : noon - fH / 15;
  /* v3.8.0 (F15): hourAngle's -0.001 sentinel means the sun never reaches
     the angle at all — the honest answer for sunrise/sunset is "no time
     today", not a fake solar-noon value. */
  let sH = hourAngle(jd, lat, 0.833);
  if (sH != null && sH <= 0) sH = null;
  t.sunrise = sH == null ? null : noon - sH / 15;
  t.dhuhr = noon + 0.0333;
  const asrAng = hourAngleShadow(jd, lat, asr === 'hanafi' ? 2 : 1);
  t.asr = noon + asrAng / 15;
  t.maghrib = sH == null ? null : noon + sH / 15;
  /* v3.8.0 AUDIT FIX (F9): Tehran and Jafari define Maghrib as an ANGLE
     below the horizon after sunset (4.5°), not the 0.833° setting sun.
     A generic sunset-only engine was wrong for these methods. */
  if (M.maghribAngle) {
    const mH = hourAngle(jd, lat, M.maghribAngle);
    t.maghrib = (mH == null || mH <= 0) ? t.maghrib : noon + mH / 15;
  }
  /* v3.8.0 AUDIT FIX (F10): Umm al-Qura Isha is 90 minutes after Maghrib,
     120 minutes during Ramadan. The Ramadan check uses the same tabular
     Hijri calendar the events use — the announced Umm al-Qura dates can
     differ by a day around the month boundary (documented in Settings). */
  let iH = M.isha90 ? sH : hourAngle(jd, lat, M.isha);
  if (M.isha90) {
    let ishaOffset = 1.5;
    try {
      const g = jdToGreg(jd);
      const hm = jdToHijri(gregToJd(g.getFullYear(), g.getMonth() + 1, g.getDate()))[1];
      if (hm === 9) ishaOffset = 2.0;
    } catch (e) {}
    t.isha = iH == null ? null : noon + iH / 15 + ishaOffset;
  }
  /* v1.1 FIX (found by the test run, 60 degrees N on 21 June): hourAngle() returns 0
     when the sun never reaches the angle - Fajr was guarded, Isha was not, so
     Isha came out as solar noon (before Zuhr). No solution: the rule places it. */
  else t.isha = (iH == null || iH <= 0) ? null : noon + iH / 15;
  // high-latitude adjustment (v1.1: the math is unchanged — `info` only
  // records which prayers this block placed, so the UI can say "in use today")
  if (hl !== 'none') {
    const nightLen = (t.fajr == null || t.isha == null) ? null : 24 - (t.isha - t.fajr);
    if (nightLen != null && nightLen < 6) {
      const nn = hl === 'seventh' ? nightLen / 7 : nightLen / 2;
      if (t.fajr != null) { t.fajr = t.sunrise - nn; if (info) info.fajr = true; }
      if (t.isha != null) { t.isha = t.maghrib + nn; if (info) info.isha = true; }
    } else if (hl === 'twilight') {
      /* v3.8.1 (real polar-day fix — the Tromsø June test): the anchors
         must EXIST. sunrise/maghrib are null on a polar day, and
         null - 1.5 is -1.5 (a NUMBER), which wrapped into a fake
         22:30 Fajr. No anchor → no placement → the honest null stays. */
      if (t.sunrise != null && t.fajr == null) { t.fajr = t.sunrise - 1.5; if (info) info.fajr = true; }
      if (t.maghrib != null && t.isha == null) { t.isha = t.maghrib + 1.5; if (info) info.isha = true; }
    } else { // middle / seventh applied when sun never reaches angle
      /* v3.8.1 (same polar-day fix): on the polar day BOTH anchors are null
         — null - null is 0 in JS, so the old code placed Fajr and Isha at
         a fake solar-noon 12:00. Anchors missing → the time stays null. */
      if ((t.fajr == null || t.isha == null) && t.sunrise != null && t.maghrib != null) {
        const nn = hl === 'seventh' ? (24 - (t.maghrib - t.sunrise)) / 7 : (24 - (t.maghrib - t.sunrise)) / 2;
        if (t.fajr == null) { t.fajr = t.sunrise - nn; if (info) info.fajr = true; }
        if (t.isha == null) { t.isha = t.maghrib + nn; if (info) info.isha = true; }
      }
    }
  }
  /* v3.8.0 AUDIT FIX (F15 — polar day / polar night, Tromsø test): the old
     safety net turned every unsolvable time into a FAKE 05:00. Inside the
     polar circles the sun genuinely never sets (or never rises) on some
     days — the honest answer is "no time today, follow your local mosque",
     never a made-up number. null now survives to the UI, every consumer
     skips nulls, and the list shows the polar note. */
  let polar = false;
  for (const k in t) if (t[k] == null || isNaN(t[k])) { t[k] = null; }
  if (t.sunrise == null || t.maghrib == null) {
    polar = true;
    /* anchor SOMETHING navigable so the list stays ordered: solar noon still
       exists even in the polar night — Dhuhr always does */
    if (t.sunrise == null && t.maghrib == null) { t.sunrise = null; }
  }
  // solar times above are in UTC — shift to the device's local timezone
  const tzH = -new Date(date.getTime() + 60000).getTimezoneOffset() / 60;
  for (const k in t) if (t[k] != null) t[k] = (t[k] + tzH + 24) % 24;
  /* v2.11 (polar-angle find): after the 24 h wrap, an extreme-latitude
     Fajr can land at a time > Sunrise (it belongs to the PREVIOUS night)
     and Isha can land < Maghrib — the list then shows Fajr after Isha and
     nextPrayer() mis-sequences the day. Keep the day monotonic: Fajr is
     never after (sunrise − 75 min) and Isha never before (maghrib + 75 min)
     — the recognized high-latitude practice when a rule produces an
     out-of-window time. */
  if (t.fajr != null && t.sunrise != null && t.fajr > t.sunrise) t.fajr = (t.sunrise - 1.25 + 24) % 24;
  if (t.isha != null && t.maghrib != null && t.isha < t.maghrib) t.isha = (t.maghrib + 1.25) % 24;
  t.polar = polar;
  return t;
}
function hourAngleShadow(jd, lat, factor) {
  // PrayTimes: Asr altitude = arctan(1 / (factor + tan(|lat - decl|)))
  const decl = sunDeclination(jd);
  const alt = Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * DEG))) / DEG;
  return hourAngle(jd, lat, alt, true);
}
const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const ALARM_PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const P_META = {
  fajr:    { name: 'Fajr', sub: 'Dawn prayer', ic: 'fajr' },
  sunrise: { name: 'Sunrise', sub: 'Not a prayer — end of Fajr window', ic: 'sun' },
  dhuhr:   { name: 'Dhuhr', sub: 'Midday prayer', ic: 'dhuhr' },
  asr:     { name: 'Asr', sub: 'Afternoon prayer', ic: 'asr' },
  maghrib: { name: 'Maghrib', sub: 'Sunset prayer', ic: 'maghrib' },
  isha:    { name: 'Isha', sub: 'Night prayer', ic: 'isha' }
};
function todayTimes() {
  return prayerTimesForDate(new Date(), Loc.lat, Loc.lon,
    Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
}
/* ============ v1.1: the high-latitude rule is AUTOMATIC ============
   In high-latitude cities (roughly beyond 48° — Leeds, Edmonton, Helsinki…)
   the summer sun never gets 18° below the horizon, so "Fajr at 18°
   depression" has no solution and a rule is needed to place Fajr and Isha.
   The app now picks the rule itself, exactly the one the standard
   prayer-time libraries recommend: Seventh of the Night beyond 48°, Middle of
   the Night everywhere else (identical to what this app always did by
   default). The Settings page only EXPLAINS it and says whether it is in use
   at the user's location today — nothing to configure. */
const HL_RULE_NAMES = { middle: 'Middle of the Night', seventh: 'Seventh of the Night' };
function hlEffective() {
  if (!locIsSet()) return 'middle';
  return Math.abs(Loc.lat) > 48 ? 'seventh' : 'middle';
}
/* v1.1: the explanation (Settings → Prayer times) and the one-line note on
   the home page. The note appears only on days when the automatic rule
   actually moved Fajr or Isha at the user's location. */
function hlInfoToday() {
  if (!locIsSet()) return null;
  /* the last argument is the record of the prayers the rule placed today */
  const info = {};
  prayerTimesForDate(new Date(), Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective(), info);
  return info;
}
function hlInUseText(info) {
  const parts = [];
  if (info && info.fajr) parts.push('Fajr');
  if (info && info.isha) parts.push('Isha');
  return parts.join(' and ');
}
function renderHlCard() {
  try {
    const rule = hlEffective();
    const name = $('hl-rule-name'), note = $('hl-note'), home = $('hl-home-note');
    /* v3.8.0 AUDIT FIX (F17): the badge must say whether the rule is
       ACTIVE today, not just selected — "Selected" lied in winter, when
       the sun reaches the twilight angle and no rule is applied at all. */
    const badge = $('hl-badge');
    if (badge) {
      if (!locIsSet()) { badge.textContent = 'Selected'; badge.title = 'Set your location to see whether this rule applies today'; }
      else {
        const usedNow = hlInUseText(hlInfoToday());
        if (usedNow) { badge.textContent = 'In use today'; badge.title = 'Applied today to ' + usedNow + ' at your location'; }
        else { badge.textContent = 'Not needed today'; badge.title = 'The sun reaches the usual twilight angle at your location today, so every time comes from the normal calculation'; }
      }
    }
    if (name) name.textContent = HL_RULE_NAMES[rule];
    if (note) {
      if (!locIsSet()) {
        note.textContent = 'Set your location and this card tells you whether the rule is in use there today.';
      } else {
        const used = hlInUseText(hlInfoToday());
        const high = Math.abs(Loc.lat) > 48;
        note.textContent = 'Your location: ' + Loc.lat.toFixed(1) + '° latitude. ' +
          (high
            ? 'Summer nights there stay too bright for the sun to reach the usual twilight angle, so Fajr and Isha are placed inside the night by the “' + HL_RULE_NAMES[rule] + '” rule. '
            : 'The sun reaches the usual twilight angle there, so the rule is normally not needed. ') +
          'Today it ' + (used ? 'is in use for ' + used + '.' : 'is not needed — every time comes from the normal calculation.');
        note.classList.add('show');
      }
    }
    if (home) {
      const used = hlInUseText(hlInfoToday());
      home.textContent = used ? ('High-latitude rule (' + HL_RULE_NAMES[rule] + ') applied today to ' + used + ' — explained in Settings → Prayer times.') : '';
      home.classList.toggle('show', !!used);
    }
  } catch (e) {}
}
function fmtTime(h) {
  if (h == null || isNaN(h)) return '--:--';
  let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (mm === 60) { mm = 0; hh++; }
  /* v3.7.2 AUDIT FIX (found by the "Fajr tomorrow after Isha" test):
     nextPrayer() carries tomorrow's Fajr as 24 + hours (30.04 ≈ 6:02 AM);
     the formatter used to print "6:02 PM" for it because 30 >= 12.
     Wrap into the 24 h day BEFORE choosing the meridiem. */
  hh = ((hh % 24) + 24) % 24;
  const ap = hh >= 12 ? 'PM' : 'AM'; let h12 = hh % 12; if (h12 === 0) h12 = 12;
  return h12 + ':' + String(mm).padStart(2, '0') + ' ' + ap;
}
function timeToDate(base, h) {
  /* v2.11 (DST-angle find): prayer hours are WALL-CLOCK hours. Building the
     instant by setMinutes from midnight adds ABSOLUTE duration — on a
     daylight-saving jump day that lands 1h off the wall time. Construct
     the wall clock directly (H/M into the calendar day) so 05:30 is
     always 05:30 local, whatever the offset does that day. */
  const d = new Date(base); d.setHours(0, 0, 0, 0);
  const mins = Math.round(h * 60);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d;
}
function nextPrayer() {
  const tt = todayTimes();
  if (!tt) return { name: '—', at: null, noLoc: true };   // v3.2.3: no location → no fake next prayer
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  /* v3.8.0 (F15): a null time is skipped, never treated as 0:00 */
  for (const p of PRAYERS) if (tt[p] != null && nowH < tt[p]) return { name: p, at: tt[p] };
  if (tt.fajr != null) return { name: 'fajr', at: tt.fajr + 24, tomorrow: true };
  return { name: '—', at: null, noTimes: true, polar: !!tt.polar };   // polar day/night: nothing left today
}

/* ============ Hijri (tabular Islamic calendar) ============ */
/* v3.2.2 fix: the old jdToHijri had corrupted arithmetic (returned year
   53325 → "in 998877d" on the events card). This tabular Islamic calendar
   is validated against announced Umm al-Qura dates:
   1 Ramadan 1447 = 18 Feb 2026 · 1 Shawwal 1447 (Eid al-Fitr) = 20 Mar 2026
   · Eid al-Adha 1447 = 27 May 2026. Leap days are counted over FULL 30-year
   cycles (the earlier local-count version drifted by ~519 days). */
const GMONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const HMONTHS = ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhira','Rajab','Sha\'ban','Ramadan','Shawwal','Dhu al-Qa\'da','Dhu al-Hijja'];
const HIJRI_EPOCH = 1948440;
const H_LEAP = [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29];
const H_M_LENS = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
function gregToJd(y, m, d) {
  const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
  return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
}
function jdToGreg(jd) {   // → JS Date (local midnight; used only for labels)
  const z2 = Math.floor(jd + 0.5);
  const alpha = Math.floor((z2 - 1867216.25) / 36524.25);
  const a2 = z2 + 1 + alpha - Math.floor(alpha / 4);
  const b = a2 + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d2 = Math.floor(365.25 * c);
  const e = Math.floor((b - d2) / 30.6001);
  const day = b - d2 - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return new Date(year, month - 1, day);
}
function hExtraDays(y) {   // leap days before hijri year index y (full 30-year cycles)
  return Math.floor(y / 30) * 11 + H_LEAP.filter(L => L < (y % 30)).length;
}
function hijriToJd(hy, hm, hd) {
  const y = hy - 1;
  let doy = hd - 1;
  for (let i = 0; i < hm - 1; i++) doy += H_M_LENS[i];
  return HIJRI_EPOCH + 354 * y + hExtraDays(y) + doy;
}
function jdToHijri(jd) {
  const d = Math.floor(jd) - HIJRI_EPOCH;
  const cyc = Math.floor(d / 10631);
  let dd = d - cyc * 10631;
  let y = Math.floor(dd / 354);
  while (354 * (y + 1) + hExtraDays(y + 1) <= dd) y++;
  while (y > 0 && 354 * y + hExtraDays(y) > dd) y--;
  const doy = dd - (354 * y + hExtraDays(y));
  let acc = 0, mi = 0;
  for (; mi < 12; mi++) {
    const ml = H_M_LENS[mi] + (mi === 11 && H_LEAP.includes(y % 30) ? 1 : 0);
    if (acc + ml > doy) break;
    acc += ml;
  }
  return [cyc * 30 + y + 1, mi + 1, doy - acc + 1];
}

/* ============ qibla ============ */
const KAABA = { lat: 21.4225, lon: 39.8262 };
/* v3.3.2 — NEW ALGORITHM: the 3D-unit-vector method (the formulation used by
   qibla-determination literature and academic references), replacing the
   spherical-trigonometry formula as the PRIMARY computation. Instead of
   trig identities on the sphere, both points become 3D unit vectors; the
   direction of the great circle AT YOUR POSITION is the tangent vector
   T = normalize(Kaaba − (Kaaba·P)P); projecting T onto the local east and
   north axes gives the bearing directly. The old formula is kept ONLY as
   an independent runtime cross-check: if the two ever disagree by more
   than 0.05° (mathematically impossible unless a bug exists) we fall back
   and report — a self-verifying bearing. */
function qiblaBearingVector(lat, lon) {
  const phi = lat * DEG, lam = lon * DEG;
  const phk = KAABA.lat * DEG, lmk = KAABA.lon * DEG;
  // unit vectors (ECEF: x through 0°N 0°E, y through 90°E, z north pole)
  const P = [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
  const K = [Math.cos(phk) * Math.cos(lmk), Math.cos(phk) * Math.sin(lmk), Math.sin(phk)];
  // tangent at P pointing along the great circle toward the Kaaba
  const dp = K[0] * P[0] + K[1] * P[1] + K[2] * P[2];
  const T = [K[0] - dp * P[0], K[1] - dp * P[1], K[2] - dp * P[2]];
  const nT = Math.sqrt(T[0] * T[0] + T[1] * T[1] + T[2] * T[2]);
  if (nT < 1e-12) return 0;                    // at the Kaaba itself
  // local east / north axes at P
  const E = [-Math.sin(lam), Math.cos(lam), 0];
  const N = [-Math.sin(phi) * Math.cos(lam), -Math.sin(phi) * Math.sin(lam), Math.cos(phi)];
  const east = (T[0] * E[0] + T[1] * E[1] + T[2] * E[2]) / nT;
  const north = (T[0] * N[0] + T[1] * N[1] + T[2] * N[2]) / nT;
  return (Math.atan2(east, north) / DEG + 360) % 360;
}
function qiblaBearingCalc(lat, lon) {
  const v = qiblaBearingVector(lat, lon);
  // independent spherical-trig reference — the two must agree everywhere
  const l1 = lat * DEG, l2 = KAABA.lat * DEG, dl = (KAABA.lon - lon) * DEG;
  const s = (Math.atan2(Math.sin(dl), Math.cos(l1) * Math.tan(l2) - Math.sin(l1) * Math.cos(dl)) / DEG + 360) % 360;
  let diff = Math.abs(v - s); if (diff > 180) diff = 360 - diff;
  if (diff > 0.05) {                              // never expected: belt & braces
    try { console.warn('qibla cross-check mismatch', v, s); } catch (e) {}
    return s;
  }
  return v;
}
/* v3.3.2 — solar azimuth + altitude (NOAA formulation), the sensor-free
   Qibla verifier: the app draws the sun on the compass rose at its TRUE
   astronomical bearing; if that marker does not match the real sun, the
   phone's magnetometer — not the app — is off (calibrate / move away from
   metal). Reuses the app's own Meeus solar engine (declination + EoT).
   Returns { az, alt } (degrees, az clockwise from true north) or null. */
function sunAzimuth(lat, lon, date) {
  try {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const d = sunDeclination(jd) * DEG;
    const utc = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    const solar = utc + lon / 15 + equationOfTime(jd) / 60;   // true solar time (h)
    const H = (solar - 12) * 15 * DEG;                        // hour angle (rad, <0 morning)
    const phi = lat * DEG;
    const sinAlt = Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H);
    const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosA = (Math.sin(d) - sinAlt * Math.sin(phi)) / (Math.cos(alt) * Math.cos(phi));
    const A = Math.acos(Math.max(-1, Math.min(1, cosA))) / DEG;  // 0..180 from north
    const az = H > 0 ? 360 - A : A;                              // afternoon → west side
    return { az: az % 360, alt: alt / DEG };
  } catch (e) { return null; }
}
function kaabaDistance(lat, lon) {
  const R = 6371, l1 = lat * DEG, l2 = KAABA.lat * DEG, dl = (KAABA.lon - lon) * DEG;
  const a = Math.sin((l2 - l1) / 2) ** 2 + Math.cos(l1) * Math.cos(l2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function haversineKm(la1, lo1, la2, lo2) {   // generic distance (mosque list)
  const R = 6371, l1 = la1 * DEG, l2 = la2 * DEG, dl = (lo2 - lo1) * DEG;
  const a = Math.sin((l2 - l1) / 2) ** 2 + Math.cos(l1) * Math.cos(l2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ============ native bridge (all defensive) ============ */
const Bridge = {
  requestLocation() {
    if (HAS_BRIDGE && NoorBridge.requestLocation) { try { NoorBridge.requestLocation(); return true; } catch (e) {} }
    return false;
  },
  // v3.2.2 final: in-app permission asks (never throw, all optional)
  askNotif() {
    if (HAS_BRIDGE && NoorBridge.askNotifPermission) { try { NoorBridge.askNotifPermission(); } catch (e) {} }
  },
  canExact() {
    if (HAS_BRIDGE && NoorBridge.canExactAlarms) { try { return NoorBridge.canExactAlarms() !== 'no'; } catch (e) {} }
    return true;   // web / older Android: assume yes, never nag
  },
  openExact() {
    if (HAS_BRIDGE && NoorBridge.openExactAlarmSettings) { try { NoorBridge.openExactAlarmSettings(); return true; } catch (e) {} }
    return false;
  },
  quickLocation() {
    if (HAS_BRIDGE && NoorBridge.quickLocation) { try { NoorBridge.quickLocation(); return true; } catch (e) {} }
    return false;
  },
  openMaps(name, lat, lon) {
    if (HAS_BRIDGE && NoorBridge.openMaps) { try { NoorBridge.openMaps(String(name), lat, lon); return true; } catch (e) {} }
    return false;
  },
  setChrome(top, bot) {
    if (HAS_BRIDGE && NoorBridge.setChrome) { try { NoorBridge.setChrome(top, bot); } catch (e) {} }
  },
  /* v2.15: push the chosen theme id to the native side — the alert
     screen and the adhan notification follow the app theme. */
  saveTheme(id) {
    if (HAS_BRIDGE && NoorBridge.saveTheme) { try { NoorBridge.saveTheme(id); } catch (e) {} }
  },
  /* v2.0: the explanation-voice picker */
  ttsVoices() {
    if (HAS_BRIDGE && NoorBridge.ttsVoices) { try { return NoorBridge.ttsVoices(); } catch (e) {} }
    return '';
  },
  ttsGetVoice() {
    if (HAS_BRIDGE && NoorBridge.ttsGetVoice) { try { return NoorBridge.ttsGetVoice(); } catch (e) {} }
    return '';
  },
  ttsSetVoice(n) {
    if (HAS_BRIDGE && NoorBridge.ttsSetVoice) { try { NoorBridge.ttsSetVoice(String(n)); return true; } catch (e) {} }
    return false;
  },
  /* v2.12: the engine's best default voice of a language (for boot pin) */
  ttsDefaultVoice(lg) {
    if (HAS_BRIDGE && NoorBridge.ttsDefaultVoice) { try { return String(NoorBridge.ttsDefaultVoice(String(lg)) || ''); } catch (e) {} }
    return '';
  },
  startCompass() {
    if (HAS_BRIDGE && NoorBridge.startCompass) { try { NoorBridge.startCompass(); return true; } catch (e) {} }
    return false;
  },
  stopCompass() {
    if (HAS_BRIDGE && NoorBridge.stopCompass) { try { NoorBridge.stopCompass(); } catch (e) {} }
  },
  /* v3.2.3: native audio preview — plays the exact bundled asset the alarm
     will use. WebView <audio> from file:// cannot reach ../adhan/*.mp3, so
     this bridge is the ONLY reliable way to hear a sound before selecting. */
  previewStart(key) {
    if (HAS_BRIDGE && NoorBridge.previewStart) { try { NoorBridge.previewStart(String(key)); return true; } catch (e) {} }
    return false;
  },
  previewStop() {
    if (HAS_BRIDGE && NoorBridge.previewStop) { try { NoorBridge.previewStop(); } catch (e) {} }
  },
  /* ---- v3.3.4: native mosque search (bypasses WebView networking entirely)
     and the notification-bar Quran player ---- */
  overpassNative(query) {
    if (HAS_BRIDGE && NoorBridge.overpassNative) {
      try {
        NoorBridge.overpassNative(String(query), 'window.__nativeOverpass');
        return true;
      } catch (e) {}
    }
    return false;
  },
  /* v3.4.0: hand playback to the NATIVE service — the WebView's audio dies
     ~2s after minimize (web.onPause() freezes its JS). The service owns
     MediaPlayer + notification + seek from that point. */
  quranStart(ed, br, surah, ayah, name) {
    if (HAS_BRIDGE && NoorBridge.quranStart) {
      try { NoorBridge.quranStart(String(ed), +br, +surah, +ayah, String(name || '')); window.__lastStreamStartAt = Date.now(); return true; } catch (e) {}
    }
    return false;
  },
  quranStop() {
    if (HAS_BRIDGE && NoorBridge.quranStop) { try { NoorBridge.quranStop(); } catch (e) {} }
  },
  /* v1.0: pause/resume NATIVE playback in place — the same ACT_TOGGLE the
     notification's Pause button uses. The old page toggle could only STOP. */
  quranToggle() {
    if (HAS_BRIDGE && NoorBridge.quranToggle) { try { NoorBridge.quranToggle(); return true; } catch (e) {} }
    return false;
  },
  /* v1.1: recitation with a translation voice — the native service plays
     each ayah in Arabic and then in the translation voice (the alternation
     is native, so it keeps working while the app is in the background). */
  quranPlay(ed, br, surah, ayah, name, trEd, trBr, text) {
    if (HAS_BRIDGE && NoorBridge.quranPlay) {
      /* v2.21 (found by the A3 stress battery): the wrapper returned true
         whenever the call didn't THROW — even when the service explicitly
         said false ("can't play this edition"). playAyah then skipped the
         quranStart fallback and the recitation died in silence (the
         fs->everyayah switch). The service's OWN boolean now decides. */
      /* V230-FIX (B2 — "translation voices not working, it just recites
         quran"): the native quranPlay is a VOID @JavascriptInterface
         method — the bridge call returns undefined, so the old
         `... === true` check made `handed` ALWAYS false and the app
         silently fell back to quranStart, which passes NO translation
         edition: Arabic-only, exactly the reported bug. The v2.21
         comment below describes a native build that answered with a
         boolean; the shipped one cannot, so a call that returns without
         throwing IS the successful hand-off (undefined/null/true). */
      try {
        const r = NoorBridge.quranPlay(String(ed), +br, +surah, +ayah, String(name || ''), String(trEd || ''), +trBr || 0, String(text || ''));
        return (r === undefined || r === null || r === true);
      } catch (e) {}
    }
    return false;
  },
  /* v1.1: khutbah stream in the native foreground player — play / pause /
     stop from the Friday banner, the notification and the mini pill. */
  streamStart(url, title, sub) {
    if (HAS_BRIDGE && NoorBridge.streamStart) { try { NoorBridge.streamStart(String(url), String(title || ''), String(sub || '')); window.__lastStreamStartAt = Date.now(); return true; } catch (e) {} }
    return false;
  },
  streamToggle() {
    if (HAS_BRIDGE && NoorBridge.streamToggle) { try { NoorBridge.streamToggle(); return true; } catch (e) {} }
    return false;
  },
  streamStop() {
    if (HAS_BRIDGE && NoorBridge.streamStop) { try { NoorBridge.streamStop(); window.__lastStreamStopSentAt = Date.now(); } catch (e) {} }
  },
  /* v1.1: three home-screen widgets (next prayer · today's times · Quran
     player), each gated on its own; kind = 'next' | 'times' | 'quran'.
     ON enables that widget's receiver (it appears in the launcher's picker)
     + arms the single exact transition alarm; OFF disables + disarms it. */
  widgetSetKind(kind, on) {
    /* V230-FIX (B13): the native two-argument method is named
       widgetSetKind(String, boolean); the only widgetSet the bridge
       exposes takes ONE boolean. Calling NoorBridge.widgetSet(kind, on)
       always threw (no matching overload) and the catch swallowed it —
       the home-screen widgets never armed from the app. */
    if (HAS_BRIDGE && NoorBridge.widgetSetKind) { try { NoorBridge.widgetSetKind(String(kind), !!on); return true; } catch (e) {} }
    if (HAS_BRIDGE && NoorBridge.widgetSet) { try { NoorBridge.widgetSet(!!on); return true; } catch (e) {} }
    return false;
  },
  /* v2.3 FIX C: fetch a mosque's own website HTML through the native layer
     (the WebView itself is not allowed to navigate to arbitrary sites).
     Resolves {ok, html} or {ok:false, err}. In the harness (no bridge)
     it falls back to the mock's canned pages so the parser is testable. */
  fetchSite(url, id) {
    if (HAS_BRIDGE && NoorBridge.fetchSite) {
      return new Promise(resolve => {
        try {
          const cb = '__site' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
          window[cb] = res => { try { delete window[cb]; } catch (e) {} resolve(res || { ok: false, err: 'no-reply' }); };
          NoorBridge.fetchSite(String(url), String(id), cb);
          setTimeout(() => { try { if (window[cb]) { delete window[cb]; resolve({ ok: false, err: 'timeout' }); } } catch (e) {} }, 30000);
        } catch (e) { resolve({ ok: false, err: 'bridge-error' }); }
      });
    }
    return Promise.resolve({ ok: false, err: 'no-bridge' });
  },
  /* v1.1: write a text file into the phone's Downloads folder (the Ramadan
     timetable CSV). A Blob download silently does nothing inside a WebView,
     which is why the button "did nothing" in v1.0. */
  saveFile(name, mime, text) {
    if (HAS_BRIDGE && NoorBridge.saveFile) {
      try { NoorBridge.saveFile(String(name), String(mime), Bridge.utf8b64(text)); return true; } catch (e) {}
    }
    return false;
  },
  utf8b64(text) {
    try {
      const bytes = new TextEncoder().encode(String(text == null ? '' : text));
      let bin = '';
      const CH = 0x8000;
      for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
      return btoa(bin);
    } catch (e) { return ''; }
  },
  widgetPayload(json) {
    if (HAS_BRIDGE && NoorBridge.widgetPayload) { try { NoorBridge.widgetPayload(String(json)); return true; } catch (e) {} }
    return false;
  },
  locationStatus() {
    if (HAS_BRIDGE && NoorBridge.locationStatus) { try { return NoorBridge.locationStatus(); } catch (e) {} }
    return 'unknown';
  },
  /* ---- v3.3.0: azan control + reliability + location-settings ---- */
  stopAdhan() {
    if (HAS_BRIDGE && NoorBridge.stopAdhan) { try { NoorBridge.stopAdhan(); } catch (e) {} }
  },
  /* v2.0: is an adhan ringing right now, and which prayer/sound — the
     ringing poll uses this to raise the banner whenever the user opens
     the app mid-adhan. */
  adhanActive() {
    if (HAS_BRIDGE && NoorBridge.adhanActive) { try { return NoorBridge.adhanActive() === true; } catch (e) {} }
    return false;
  },
  adhanInfo() {
    if (HAS_BRIDGE && NoorBridge.adhanInfo) { try { return NoorBridge.adhanInfo(); } catch (e) {} }
    return {};
  },
  /** v3.3.1: play the real alarm path NOW (Settings → Test adhan alarm) */
  testAdhan(sound) {
    if (HAS_BRIDGE && NoorBridge.testAdhan) { try { NoorBridge.testAdhan(String(sound || adhanKey())); return true; } catch (e) {} }
    return false;
  },
  snoozeAdhan(pr, s, min) {
    if (HAS_BRIDGE && NoorBridge.snoozeAdhan) { try { NoorBridge.snoozeAdhan(String(pr), String(s || adhanKey()), +min || 10); return true; } catch (e) {} }
    return false;
  },
  muteToday(pr) {
    if (HAS_BRIDGE && NoorBridge.muteToday) { try { NoorBridge.muteToday(String(pr)); } catch (e) {} }
  },
  batteryExempted() {
    if (HAS_BRIDGE && NoorBridge.batteryExempted) { try { return NoorBridge.batteryExempted() !== false; } catch (e) {} }
    return true;   // web / unknown: never nag
  },
  requestBatteryExemption() {
    if (HAS_BRIDGE && NoorBridge.requestBatteryExemption) { try { NoorBridge.requestBatteryExemption(); return true; } catch (e) {} }
    return false;
  },
  openLocationSettings() {
    if (HAS_BRIDGE && NoorBridge.openLocationSettings) { try { NoorBridge.openLocationSettings(); return true; } catch (e) {} }
    return false;
  },
  /* v3.3.5: the timezone-mismatch warning's action button — Android's
     Date & time settings screen (falls back to the main settings screen). */
  openDateSettings() {
    if (HAS_BRIDGE && NoorBridge.openDateSettings) { try { NoorBridge.openDateSettings(); return true; } catch (e) {} }
    return false;
  },
  exitApp() { if (HAS_BRIDGE && NoorBridge.exitApp) { try { NoorBridge.exitApp(); } catch (e) {} } },
  version() { try { return HAS_BRIDGE ? NoorBridge.version() : 'web'; } catch (e) { return 'web'; } }
};
/* v2.10 (user report: "when I click listen on one thing and then another,
   the first one is not stopping"): ONE universal stop. Every playback
   start path in the app calls this first — starting ANY sound stops
   EVERY other sound the webapp owns:
     · the adhan/reminder/file previews (Preview / native previewPlayer)
     · the network previews (NetPreview — verse cards, khutbah rows)
     · the TTS chains (hadith/verse cards, duas, meaning readings)
     · the after-salah reminder audio (bayan)
     · the khutbah player (native stream or browser Audio)
     · the Quran recitation (native QuranService or browser Audio)
   `except` names the source that is ABOUT to start, so its own teardown
   (button labels, state flags) is not clobbered right before it begins.
   The native side stops its own players through the bridge calls each
   branch already makes (previewStop / quranStop / streamStop / ttsStop). */
function stopAllAudio(except) {
  try { if (except !== 'preview') Preview.stop(true); } catch (e) {}
  try { if (except !== 'net') NetPreview.stop(true); } catch (e) {}
  try { if (except !== 'tts') { TtsCard.stop(); ttsStop(); } } catch (e) {}
  try { if (except !== 'bayan') stopBayan(); } catch (e) {}
  try { if (except !== 'khutbah') { if (typeof khState === 'object' && khState.on) stopKhutbahAudio(); } } catch (e) {}
  try { if (except !== 'quran') stopQuranAudio(); } catch (e) {}
  /* v2.13: a full-surah tier recitation is stopped too — one player
     everywhere, whichever surface started it. */
  try { if (except !== 'quran' && tierState) tierStop(); } catch (e) {}
  /* v2.20 (user report: "if I'm listening to one and if I click other the
     previous should stop… we should not have this problem anywhere"):
     the module pages' Listen buttons (tasbih / duas / learn) are repainted
     too, so no button anywhere is left claiming "Stop" after its sound
     was taken away — or stuck on "Listen" while it still sounds. */
  /* V230-FIX (B5/B6 — "in tasbih / dua the Listen never stops"):
     these markers were cleared on EVERY stopAllAudio call — including
     stopAllAudio('net'), which deliberately does NOT stop NetPreview
     (the caller is the net system itself, about to swap the clip).
     NetPreview.start() calls stopAllAudio('net') INTERNALLY right after
     a module page set its marker, so tasbihTtsOn / duaTtsId /
     learnTtsId were null again while the audio kept sounding: the
     SAME-item stop guard (marker === id) could never match again and
     every further tap RESTARTED the audio instead of stopping it —
     exactly the reported "cannot stop" on the tasbih and dua pages.
     The markers are now cleared ONLY when NetPreview was really
     stopped (except !== 'net'); the module pages repaint themselves
     at their own swap/stop moments. */
  try {
    if (except !== 'tts' && except !== 'net') {
      if (typeof tasbihTtsOn !== 'undefined') { tasbihTtsOn = null; }
      if (typeof duaTtsId !== 'undefined') { duaTtsId = null; }
      if (typeof learnTtsId !== 'undefined') { learnTtsId = null; }
      if (typeof tasbihPaintListen === 'function') tasbihPaintListen();
      if (typeof duaPaintListen === 'function') duaPaintListen();
      if (typeof learnPaintListen === 'function') learnPaintListen();
    }
  } catch (e) {}
  /* v2.20: the khutbah ROWS repainted on every stop as well — the live
     row must lose its Pause/Resume the instant its stream is stopped. */
  try { khRowsSync(); } catch (e) {}
}

/* v3.2.3: unified preview controller shared by the adhan + bayan sheets.
   - native bridge first (works in the APK);
   - WebView <audio> only as a browser fallback (works on real http(s) pages);
   - neither available → buttons still render, they just show a hint.
   window.previewState (native callback) updates the button labels live. */
const Preview = {
  key: null, audio: null, btn: null,
  start(key, btn) {
    try {
      /* v2.10: a preview stops EVERY other source first (the user's
         one-Listen-stops-the-other report) */
      stopAllAudio('preview');
      this.stop(true);
      this.key = key; this.btn = btn || null;
      if (btn) { btn.textContent = 'Loading…'; }
      if (Bridge.previewStart(key)) return;          // native path
      // browser fallback only (file:// pages will fail silently → hint)
      try {
        /* v2.44 WEB-FIX: root-relative — the website serves adhan/ beside
           this page; the APK plays previews through the native bridge
           above, so the fallback path only ever runs on the web. */
        this.audio = new Audio('adhan/' + key + '.mp3');
        this.audio.onended = () => this.stop();
        this.audio.onerror = () => { this.stop(true); toast('Preview could not load the audio — update the app or check your connection'); };
        const p = this.audio.play();
        if (p && p.then) p.then(() => { if (btn) btn.textContent = 'Stop preview'; }).catch(() => { this.stop(true); toast('Preview could not load the audio — update the app or check your connection'); });
        return;
      } catch (e) {}
      toast('Preview could not load the audio — update the app or check your connection');
    } catch (e) {}
  },
  stop(silent) {
    try {
      Bridge.previewStop();
      if (this.audio) { try { this.audio.pause(); } catch (e) {} this.audio = null; }
      if (this.btn) { this.btn.textContent = 'Listen first'; }
      const wasBtn = this.btn; this.btn = null; this.key = null;
      if (!silent && wasBtn) { /* button label already reset */ }
    } catch (e) {}
  }
};
window.previewState = function (key, state) {
  try {
    if (state === 'playing') {
      toast('Playing preview…');
      if (Preview.btn) Preview.btn.textContent = 'Stop preview';
    } else if (state === 'done') {
      if (Preview.btn) Preview.btn.textContent = 'Listen first';
      Preview.key = null; Preview.btn = null;
      /* v2.10 (aggressive-hunt find): the bayan sheet's Listen sets
         __BAYAN_PLAYING__; when the preview ENDED by itself the flag
         stayed true, so the NEXT Listen tap took the "stop" branch and
         played nothing — one dead tap after every completed preview. */
      window.__BAYAN_PLAYING__ = false;
    } else if (state === 'error') {
      toast('Could not play that audio — it still plays at prayer time');
      if (Preview.btn) Preview.btn.textContent = 'Listen first';
      Preview.key = null; Preview.btn = null;
      window.__BAYAN_PLAYING__ = false;
    }
  } catch (e) {}
};
// callbacks from native (all exist so evaluateJavascript never ReferenceErrors)
/* v3.7.2 AUDIT FIX — method-by-country suggestion. A single MWL default
   silently applied worldwide is wrong: the correct convention varies by
   country and community. On the FIRST location fix we look up the common
   convention for the device's region and suggest it (the user can ignore;
   the method only changes when THEY pick it). */
const METHOD_BY_TZ = {
  'Asia/Riyadh': 'Makkah', 'Asia/Qatar': 'Makkah', 'Asia/Bahrain': 'Makkah', 'Asia/Kuwait': 'Makkah',
  'Asia/Dubai': 'Makkah', 'Asia/Muscat': 'Makkah', 'Asia/Baghdad': 'Makkah', 'Asia/Amman': 'Makkah',
  'Asia/Karachi': 'Karachi', 'Asia/Kolkata': 'Karachi', 'Asia/Calcutta': 'Karachi', 'Asia/Dhaka': 'Karachi',
  'Asia/Kabul': 'Karachi', 'Asia/Colombo': 'Karachi',
  'America/New_York': 'ISNA', 'America/Chicago': 'ISNA', 'America/Denver': 'ISNA', 'America/Los_Angeles': 'ISNA',
  'America/Detroit': 'ISNA', 'America/Toronto': 'ISNA', 'America/Vancouver': 'ISNA', 'America/Edmonton': 'ISNA',
  'America/Winnipeg': 'ISNA', 'America/Halifax': 'ISNA', 'America/St_Johns': 'ISNA',
  'Africa/Cairo': 'Egypt', 'Africa/Khartoum': 'Egypt', 'Africa/Tripoli': 'Egypt',
  'Asia/Tehran': 'Tehran',
  'Europe/Istanbul': 'MWL',
  'Europe/London': 'MWL', 'Europe/Dublin': 'MWL', 'Europe/Paris': 'MWL', 'Europe/Berlin': 'MWL',
  'Europe/Amsterdam': 'MWL', 'Europe/Brussels': 'MWL', 'Europe/Madrid': 'MWL', 'Europe/Rome': 'MWL',
  'Europe/Stockholm': 'MWL', 'Europe/Oslo': 'MWL', 'Europe/Copenhagen': 'MWL', 'Europe/Helsinki': 'MWL',
  'Europe/Warsaw': 'MWL', 'Europe/Vienna': 'MWL', 'Europe/Zurich': 'MWL', 'Europe/Lisbon': 'MWL',
  'Europe/Athens': 'MWL', 'Europe/Bucharest': 'MWL', 'Europe/Moscow': 'MWL', 'Europe/Kyiv': 'MWL',
  'Australia/Sydney': 'MWL', 'Australia/Melbourne': 'MWL', 'Australia/Brisbane': 'MWL', 'Australia/Perth': 'MWL',
  'Africa/Lagos': 'MWL', 'Africa/Nairobi': 'MWL', 'Africa/Johannesburg': 'MWL',
  'Africa/Casablanca': 'MWL', 'Africa/Tunis': 'MWL', 'Africa/Algiers': 'MWL',
  'Asia/Jakarta': 'Karachi', 'Asia/Makassar': 'Karachi', 'Asia/Jayapura': 'Karachi', 'Asia/Pontianak': 'Karachi',
  'Asia/Kuala_Lumpur': 'MWL'
};
function suggestMethodByRegion() {
  try {
    if (Store.get('method.touched', 0)) return;           /* the user already chose */
    if (Store.get('method.suggested', 0)) return;        /* suggested once, enough */
    let tz = '';
    /* a manually picked city carries its own tz — prefer it over the
       device's (a traveller picking Karachi from London gets Karachi's
       convention, not London's) */
    try { tz = (Loc.tz && Loc.source === 'manual') ? Loc.tz : ((Intl.DateTimeFormat().resolvedOptions().timeZone) || (Loc.tz || '')); } catch (e) { tz = Loc.tz || ''; }
    const m = METHOD_BY_TZ[tz];
    if (!m) return;
    Store.set('method.suggested', 1);
    if (m === Store.get('method', 'MWL')) {
      toast('Using the ' + METHODS[m].name + ' convention — the usual method for your region. Change it in Settings → Prayer times.', 5200);
    } else {
      toast('Your region usually follows ' + METHODS[m].name + ' (' + tz.split('/').pop().replace(/_/g, ' ') + '). Tap Settings → Prayer times → Calculation method to switch.', 6500);
    }
  } catch (e) {}
}
window.nativeLoc = function (lat, lon, src) {
  const moved = !locIsSet() || Math.abs(Loc.lat - lat) > 0.01 || Math.abs(Loc.lon - lon) > 0.01;
  Loc.lat = lat; Loc.lon = lon; Loc.source = src || 'device';
  /* v3.2 R2: learning the location re-evaluates the voice defaults once */
  try { applyLocationDefaultListenMode(); } catch (e) {}
  saveLoc();                          // v3.2.2: persist every fix — no re-ask on reopen
  Store.set('loc.at', Date.now());   // v1.1: how old is this fix (shown on the Qibla page)
  const wasStale = src === 'stale';  // v1.1: native fell back to the last known position
  if (moved) mosqueCache = { ts: 0, list: [] };   // location changed: mosque results are stale
  clearTimeout(locWaitTimer);
  /* only close the LOCATING sheet (its status line identifies it) — never
     an unrelated sheet the user opened meanwhile */
  try { if ($('sheet') && $('sheet').classList.contains('show') && $('loc-status')) closeSheet(); } catch (e) {}
  reverseGeocode(lat, lon);
  renderAll(); scheduleAllAlarms();
  if (currentPage === 'mosques') loadMosques();
  /* v3.2.4 BUG FIX: if the user set their location FROM the Qibla page's
     prompt, the compass sensors were never started (initCompass had bailed
     when no location existed) — the dial stayed dead until leaving and
     returning. Start them now. */
  if (currentPage === 'qibla') { qiblaBearing = qiblaBearingCalc(Loc.lat, Loc.lon); initCompass(); redrawCompass(); updateQiblaUI(null); }
  try { quickTileSync(); } catch (e) {}   /* V241-D3: the Home tile's bearing follows the new location */
  tzCheck();   // v3.3.5: new fix → phone clock must match this region
  suggestMethodByRegion();   // v3.7.2: one-time local-convention hint
  /* v1.1: no fresh GPS fix arrived in time and native delivered the last
     known position — say so instead of pretending it is current. */
  if (wasStale) toast('No fresh GPS fix yet — showing the last known position. Go outdoors or near a window and retry.', 4200);
};
window.nativeLocErr = function (why) {
  /* v3.2.3: the old message was the bug — it claimed "not available" even
     while the fix was still being sought, and gave no way out. Now every
     failure path has an exact reason and an action. */
  clearTimeout(locWaitTimer);
  const reasons = {
    /* v3.3.0: native now AUTO-OPENS the system Location settings screen for
       this case (Android forbids apps switching GPS on themselves) and the
       app continues automatically when you return. */
    'services-off': 'Location is switched off — opening the Location settings now. Turn it ON and come back: the app continues by itself.',
    'no-permission': 'Location permission is denied — allow it in app settings, or pick your city',
    'no-service': 'This device has no location service — pick your city',
    'timeout': 'GPS timed out (works best outdoors) — retry or pick your city',
    'no-fix': 'No GPS fix yet — retry, or pick your city'
  };
  const msg = reasons[why] || 'Location unavailable right now';
  /* v1.1 FIX: this early return swallowed every failure whenever a location
     was already saved — the locating sheet spun forever with no reason and
     no way out. (The reasons map above already turns the native code into
     a sentence; locFailed shows it with Retry / Choose city and never
     touches the saved location.) */
  locFailed(msg);
};
window.locPermResult = function (granted) {
  if (!granted) toast('Location permission denied — set your city manually');
};
window.permError = function () { toast('Could not ask for permission — set city manually'); };
/* v3.2.2 final: notification-permission ask result. Denial is NOT an error:
   the adhan still rings (full-screen playback), only the heads-up notice is
   silenced by the OS. One hint, then remembered — never nagged again. */
window.notifPermResult = function (granted) {
  try {
    if (granted) { Store.set('notif.ok', 1); }
    else if (!Store.get('notif.hinted', 0)) {
      Store.set('notif.hinted', 1);
      toast('Notifications are off for this app — adhan alarms still ring');
    } else { Store.set('notif.ok', 0); }
  } catch (e) {}
};

/* ============ location strategies ============ */
async function fastLocateIP() {
  // v3.2.2: no silent Makkah fallback. If nothing is saved we show the
  // location sheet so the user picks once; their choice is then persisted.
  // v2.48: the FIRST-RUN GATE owns the first location ask (welcome → terms
  // → location); while it stands, the boot flow stays quiet behind it.
  if (!locIsSet()) {
    const gate = document.getElementById('onboard');
    if (gate && !Store.get('onboard.ok', false)) return;
    const boot = document.getElementById('loading-veil');
    if (boot) boot.style.display = 'none';
    openLocationSheet();
  }
}
async function reverseGeocode(lat, lon) {
  /* v3.7.2: rounded here too — zoom 10 is city-level, full precision is
     unnecessary for a label */
  const rLat = (Math.round(lat * 1000) / 1000).toFixed(3);
  const rLon = (Math.round(lon * 1000) / 1000).toFixed(3);
  const doFetch = () => fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=' + rLat + '&lon=' + rLon + '&zoom=10');
  let j = null;
  for (let attempt = 0; attempt < 2 && !j; attempt++) {
    try {
      const r = await doFetch();
      if (r.ok) j = await r.json();
    } catch (e) { /* offline or rate-limited: retry once */ }
    if (!j && attempt === 0) await new Promise(res => setTimeout(res, 2500));
  }
  /* v1.1: the reply may arrive AFTER the user moved on (a newer GPS fix or a
     manual city pick) — a label for an old position must never overwrite the
     current one. */
  if (j && j.address && Math.abs(Loc.lat - lat) < 1e-6 && Math.abs(Loc.lon - lon) < 1e-6) {
    Loc.city = j.address.city || j.address.town || j.address.village || j.address.county || Loc.city || 'your area';
    Loc.tz = null;   // device tz already correct; reverse geocode used only for the label
  } else if (!Loc.city) {
    Loc.city = 'your area';   // offline: keep last-known city if we have one
  }
  saveLoc();
  const ls = $('loc-sub'), hd = $('hd-loc');
  if (ls) ls.textContent = Loc.city + ' (' + (Loc.lat.toFixed(2)) + ', ' + (Loc.lon.toFixed(2)) + ')';
  if (hd) hd.textContent = Loc.city;
  renderLocBanner();
}

/* V230-FIX (B1 — "finding your location is taking much longer…"):
   the old flow used ONLY the native bridge, whose pushLocation(true)
   waits up to 40 s for a fresh GPS/network fix and will not return a
   cached position older than 20 minutes — indoors that meant a spinner
   for 40 seconds and then a dead end. But the native WebView GRANTS
   navigator.geolocation to this page (onGeolocationPermissionsShowPrompt
   allows the file:// origin), and that API uses Android's fused location
   stack: with services ON it answers in seconds, often from a recent
   coarse fix. So we now race BOTH and take whichever lands first:
     · FAST lane — navigator.geolocation, low accuracy OK, up to 9 s,
       accepts a fix up to 45 s old (the sheet closes the moment it lands)
     · SURE lane — the native bridge (Bridge.requestLocation()), which
       also re-serves a < 20 min last-known position instantly and keeps
       hunting for a true GPS fix for up to 40 s otherwise.
   Both converge on window.nativeLoc, which is idempotent (a later,
   better fix simply refreshes). If BOTH fail, nativeLocErr/locFailed
   still shows the reason with Retry / Choose-city — never a dead end. */
let locRaceToken = 0;
function raceForLocation() {
  const tok = ++locRaceToken;
  let landed = false;
  const accept = (lat, lon, src) => {
    if (tok !== locRaceToken || landed) return;   /* a newer attempt superseded us */
    landed = true;
    window.nativeLoc(lat, lon, src);
  };
  try {
    if (navigator.geolocation && navigator.geolocation.getCurrentPosition) {
      navigator.geolocation.getCurrentPosition(
        p => accept(p.coords.latitude, p.coords.longitude, 'device'),
        () => { /* fast lane failed — the native lane is still running */ },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 45000 });
    }
  } catch (e) { /* geolocation unavailable — native lane only */ }
  try { Bridge.requestLocation(); } catch (e) {}
}

/* ============ LOCATION POPUP (your request) ============ */
function openLocationSheet() {
  openSheet('Location', 'Choose how the app finds your prayer times');
  const b = $('sheet-body');
  b.innerHTML = `
    <div class="li-main" style="display:flex;align-items:center;gap:12px;cursor:pointer" id="loc-gps">
      <div class="s-ic" data-icon="pin"></div>
      <div class="s-info"><div class="li-title">Use current location (GPS)</div>
      <div class="li-sub">Most accurate — needs location permission</div></div>
    </div>
    <div class="li-main" style="display:flex;align-items:center;gap:12px;cursor:pointer" id="loc-city">
      <div class="s-ic" data-icon="city"></div>
      <div class="s-info"><div class="li-title">Choose city manually</div>
      <div class="li-sub">Type any city name — no permission needed</div></div>
    </div>`;
  applyIcons();
  $('loc-gps').onclick = () => {
    closeSheet();
    openLocatingSheet();          // v3.2.3: live status sheet — never a dead end
    raceForLocation();
  };
  $('loc-city').onclick = () => { closeSheet(); openCitySheet(); };
}
/* v3.2.3: "Finding your location…" sheet with a spinner, a live status line,
   a Retry button and an Always-available manual-city escape. Replaces the
   old one-shot toast that said "not available" with nothing to do. */
let locWaitTimer = null;
function openLocatingSheet(initialMsg) {
  openSheet('Finding your location', 'Getting your position…');
  const b = $('sheet-body');
  b.innerHTML =
    '<div style="text-align:center;padding:6px 0 2px">' +
    '<div class="loc-spinner"></div>' +
    '<div class="li-title" id="loc-status" style="margin-top:10px">' + (initialMsg || 'Searching for GPS…') + '</div>' +
    '<div class="li-sub" id="loc-sub-live" style="margin-top:4px">This can take up to 40 seconds outdoors</div>' +
    '</div>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
    '<button class="sheet-btn ghost" id="loc-retry" style="flex:1">Retry</button>' +
    '<button class="sheet-btn" id="loc-manual" style="flex:1">Choose city instead</button></div>' +
    '<div class="hint" style="padding:10px 0 0;text-align:center">Tip: enable location services (GPS) in quick settings if this fails</div>';
  const retry = $('loc-retry');
  if (retry) retry.onclick = () => {
    const st = $('loc-status'); if (st) st.textContent = 'Searching for GPS…';
    raceForLocation();
  };
  const man = $('loc-manual');
  if (man) man.onclick = () => { closeSheet(); openCitySheet(); };
  clearTimeout(locWaitTimer);
  locWaitTimer = setTimeout(() => {
    // safety net (native usually reports earlier): no callback after 45s
    const st = $('loc-status');
    if (st && (st.textContent === 'Searching for GPS…' || st.textContent.indexOf('Getting') === 0)) locFailed('No GPS response');
  }, 45000);
}
function locFailed(why) {
  const sheet = $('sheet');
  const st = $('loc-status');
  if (st && sheet && sheet.classList.contains('show')) {
    // sheet is open: show the reason + actions there (never a dead end)
    if (st) st.textContent = why || 'Location unavailable right now';
    const spin = sheet.querySelector('.loc-spinner');
    if (spin) spin.classList.add('fail');
    const sub = $('loc-sub-live');
    if (sub) sub.textContent = 'You can retry, or pick your city — prayer times will be correct.';
  } else if (locIsSet()) {
    toast('Location unavailable — keeping saved location');
  } else {
    openLocatingSheet(why || 'Location unavailable');
  }
}
/* native: "we are now waiting on a real GPS fix" — updates the sheet status */
window.nativeLocWait = function () {
  const st = $('loc-status');
  if (st) st.textContent = 'Getting a fresh GPS fix…';
};
function openCitySheet() {
  openSheet('Manual city', 'Search any city worldwide');
  const b = $('sheet-body');
  b.innerHTML = `
    <input type="text" id="city-input" placeholder="e.g. Lahore, Karachi, London…" autocomplete="off" style="margin-bottom:8px">
    <div id="city-results"></div>`;
  const inp = $('city-input'); inp.focus();
  /* V232 FIX (B30 — "when searching for location it should be within a
     second"): the old sheet ran EVERY search through nominatim (a slow,
     often rate-limited public API — seconds, sometimes a dead spinner).
     The bundled CITY_DB (5183 cities, offline) now answers AS YOU TYPE —
     results paint in the same frame — and the network is only asked for
     names the local list does not carry. */
  const paintLocal = q => {
    const ql = q.toLowerCase();
    const db = window.CITY_DB || [];
    const starts = [], contains = [];
    for (let i = 0; i < db.length && starts.length < 12; i++) {
      const n = db[i][0];
      const nl = n.toLowerCase();
      if (nl.startsWith(ql)) starts.push(db[i]);
    }
    if (starts.length < 8) {
      for (let i = 0; i < db.length && contains.length < 12; i++) {
        const n = db[i][0];
        if (!n.toLowerCase().startsWith(ql) && n.toLowerCase().indexOf(ql) > -1) contains.push(db[i]);
      }
    }
    return starts.concat(contains).slice(0, 12);
  };
  const pick = (name, lat, lon, tz) => {
    Loc.lat = lat; Loc.lon = lon; Loc.city = name; Loc.source = 'manual';
    if (tz) Loc.tz = tz;
    Store.set('loc.at', Date.now());   // v1.1: a manual pick counts as a fresh position
    saveLoc();                       // v3.2.2: manual choice persisted too
    mosqueCache = { ts: 0, list: [] };
    closeSheet(); renderAll(); scheduleAllAlarms();
    tzCheck();
    try { suggestMethodByRegion(); } catch (e) {}   // v3.7.2: one-time local-convention hint
    if (currentPage === 'qibla') { qiblaBearing = qiblaBearingCalc(Loc.lat, Loc.lon); initCompass(); redrawCompass(); }
    if (currentPage === 'mosques') loadMosques();
    toast('Location set: ' + name);
  };
  const rowHtml = (name, sub) =>
    '<div class="li-title">' + esc(name) + '</div><div class="li-sub">' + esc(sub) + '</div>';
  const COUNTRY = { PK: 'Pakistan', SA: 'Saudi Arabia', AE: 'UAE', IN: 'India', GB: 'United Kingdom', US: 'United States', EG: 'Egypt', TR: 'Turkey', ID: 'Indonesia', MY: 'Malaysia', BD: 'Bangladesh', AF: 'Afghanistan', IR: 'Iran', IQ: 'Iraq', MA: 'Morocco', DZ: 'Algeria', TN: 'Tunisia', LY: 'Libya', SD: 'Sudan', SO: 'Somalia', NG: 'Nigeria', DE: 'Germany', FR: 'France', NL: 'Netherlands', CA: 'Canada', AU: 'Australia', ZA: 'South Africa', RU: 'Russia', CN: 'China', PH: 'Philippines', LK: 'Sri Lanka', UZ: 'Uzbekistan', KZ: 'Kazakhstan', QA: 'Qatar', KW: 'Kuwait', BH: 'Bahrain', OM: 'Oman', JO: 'Jordan', LB: 'Lebanon', SY: 'Syria', YE: 'Yemen', TZ: 'Tanzania', KE: 'Kenya', ET: 'Ethiopia', GH: 'Ghana' };
  const paintLocalRows = q => {
    const hits = paintLocal(q);
    const box = $('city-results');
    if (!box) return;
    box.innerHTML = '';
    hits.forEach(c => {
      const div = document.createElement('div');
      div.className = 'li-main'; div.style.cursor = 'pointer';
      div.innerHTML = rowHtml(c[0], (COUNTRY[c[3]] || c[3]) + ' · ' + c[4].replace(/_/g, ' '));
      div.onclick = () => pick(c[0], +c[1], +c[2], c[4]);
      box.appendChild(div);
    });
    return hits.length;
  };
  let netTimer = null;
  const searchNet = async q => {
    const box = $('city-results');
    if (!box) return;
    const marker = document.createElement('div');
    marker.className = 'li-sub'; marker.style.padding = '8px 0';
    marker.textContent = 'Searching worldwide for "' + q + '"…';
    box.appendChild(marker);
    try {
      const r = await fetch('https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(q) + '&format=json&limit=6&addressdetails=1');
      const j = await r.json();
      if ($('city-input') && $('city-input').value.trim().toLowerCase() !== q.toLowerCase()) return;  /* a newer keystroke owns the sheet */
      try { marker.remove(); } catch (e) {}
      if (!j.length) {
        if (!(window.CITY_DB || []).some(c => c[0].toLowerCase().indexOf(q.toLowerCase()) > -1)) {
          const none = document.createElement('div');
          none.className = 'li-sub';
          none.textContent = 'No city found — check spelling';
          box.appendChild(none);
        }
        return;
      }
      j.forEach(item => {
        const div = document.createElement('div');
        div.className = 'li-main'; div.style.cursor = 'pointer';
        const city = (item.address && (item.address.city || item.address.town || item.address.village || item.address.county)) || item.display_name.split(',')[0];
        const lat = +item.lat, lon = +item.lon;
        /* skip network rows the local list already showed (same spot) */
        if ((window.CITY_DB || []).some(c => c[0] === city && Math.abs(c[1] - lat) < 0.3 && Math.abs(c[2] - lon) < 0.3)) return;
        div.innerHTML = rowHtml(city, item.display_name.split(',').slice(0, 3).join(','));
        div.onclick = () => pick(city, lat, lon, null);
        box.appendChild(div);
      });
    } catch (e) {
      try { marker.remove(); } catch (e2) {}
      const err = document.createElement('div');
      err.className = 'li-sub';
      err.textContent = 'Worldwide search needs internet — the built-in list above still works offline';
      box.appendChild(err);
    }
  };
  inp.oninput = () => {
    /* v3.7.2 AUDIT FIX: NO live autocomplete against the public Nominatim
       service — its usage policy forbids it, and every keystroke was a
       request. The built-in city database answers instantly while typing;
       the worldwide Nominatim search runs ONLY when you press Enter. */
    const q = inp.value.trim();
    if (netTimer) clearTimeout(netTimer);
    if (q.length < 2) { const box = $('city-results'); if (box) box.innerHTML = ''; return; }
    const n = paintLocalRows(q);            /* instant, same frame, offline */
    const box = $('city-results');
    if (n < 6 && box) {
      const hint = document.createElement('div');
      hint.className = 'li-sub';
      hint.textContent = 'Press Enter to search worldwide (online)';
      box.appendChild(hint);
    }
  };
  inp.onkeydown = e => { if (e.key === 'Enter') { const q = inp.value.trim(); if (q.length >= 2 && paintLocalRows(q) < 6) searchNet(q); } };
}

/* ============ home renders ============ */
function renderPrayerList() {
  const tt = todayTimes();
  const list = $('prayer-list'); if (!list) return;
  list.innerHTML = '';
  /* v3.2.3: without a real location we say so — never fake times, never
     a silent Makkah default (the user's qibla/times rule). */
  if (!tt || !locIsSet()) {
    const row = document.createElement('div');
    row.className = 'pray-row';
    row.innerHTML = '<div class="p-ic">' + ICONS.pin + '</div>' +
      '<div class="p-name">Set your location<small>Prayer times need your city or GPS — tap the pin above</small></div>' +
      '<div class="p-time">--:--</div>';
    list.appendChild(row);
    return;
  }
  const np = nextPrayer().name;
  const isFriday = new Date().getDay() === 5;
  /* v3.8.0 (U6/U93): the current and next prayer carry a TEXT flag, not
     only the highlight colour — and the row before the next one is the
     prayer we are in NOW. Sunrise gets the "end of Fajr" styling. */
  const npIdx = PRAYERS.indexOf(np);
  for (const p of PRAYERS) {
    const meta = P_META[p];
    const name = (p === 'dhuhr' && isFriday) ? "Jumu'ah" : meta.name;
    const sub = (p === 'dhuhr' && isFriday) ? 'Friday congregational prayer (replaces Dhuhr)' : meta.sub;
    const row = document.createElement('div');
    let flag = '';
    if (p === np) flag = '<span class="p-flag next">Next</span>';
    else if (npIdx > 0 && p === PRAYERS[npIdx - 1] && !tt.polar) flag = '<span class="p-flag now">Now</span>';
    row.className = 'pray-row' + (p === np ? ' next' : '') + (p === 'sunrise' ? ' sunrise' : '');
    row.innerHTML =
      '<div class="p-ic">' + ICONS[meta.ic] + '</div>' +
      '<div class="p-name">' + name + flag + '<small>' + sub + '</small></div>' +
      '<div class="p-time">' + (tt[p] == null ? '—' : fmtTime(tt[p])) + '</div>';
    list.appendChild(row);
  }
  /* v3.8.0 (F15): polar day / polar night — say it honestly instead of
     showing fabricated times */
  if (tt.polar) {
    const note = document.createElement('div');
    note.className = 'hint mt8';
    note.innerHTML = 'At this latitude the sun does not reach the usual angles today, so some times cannot be calculated — <b>follow your local mosque</b> for Fajr, Maghrib and Isha near the polar circle.';
    list.appendChild(note);
  }
  renderProhibited(tt);
}
function prohibitedWindows(tt) {
  return [
    { key: 'sunrise', s: tt.sunrise, e: tt.sunrise + 25 / 60, why: 'While the sun is still rising — wait until it is fully risen', ref: 'Sahih Muslim 831; Abu Dawud 417' },
    { key: 'zawal', s: tt.dhuhr - 10 / 60, e: tt.dhuhr + 15 / 60, why: 'At midday (zawal) while the sun is at its zenith — wait until it declines', ref: 'Sahih Muslim 831; Abu Dawud 417' },
    { key: 'sunset', s: tt.maghrib - 20 / 60, e: tt.maghrib, why: 'When the sun turns pale before setting — wait until after sunset', ref: 'Sahih Muslim 831; Abu Dawud 417' }
  ];
}
function renderProhibited(tt) {
  const card = $('prohibited-card');
  if (card && (!tt || !locIsSet())) { card.classList.remove('show'); return; }   // v3.2.3: no location → no prohibited windows either
  if (card && (tt.sunrise == null || tt.dhuhr == null || tt.maghrib == null)) { card.classList.remove('show'); return; }   // v3.8.0 (F15): no solvable windows today
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const windows = prohibitedWindows(tt);
  const active = windows.find(w => nowH >= w.s && nowH < w.e);
  if (card) {
    if (active) {
      card.classList.add('show');
      const chips = $('pt-times');
      if (chips) { chips.innerHTML = ''; const c = document.createElement('span'); c.className = 'pt-chip'; c.textContent = fmtTime(active.s) + ' – ' + fmtTime(active.e); chips.appendChild(c); }
      const why = $('pt-why'); if (why) why.textContent = active.why + ' (' + active.ref + ')';
      const mins = Math.max(1, Math.round((active.e - nowH) * 60));
      const sum = $('prohibited-summary');
      if (sum) sum.innerHTML = '<span class="badge red">ACTIVE</span> Voluntary prayers are discouraged for <b>' + mins + ' more min</b>. Missed fard / make-up prayers are the exception — consult your local imam when unsure.';
    } else card.classList.remove('show');
  }
}
function renderJumuah() {
  const banner = $('jumuah-banner'); if (!banner) return;
  const now = new Date(), dow = now.getDay();
  /* v1.4 (user report): the banner appeared on EVERY day once a khutbah
     was chosen. It now shows ONLY on Friday, or while a khutbah is
     actually playing. On other days the khutbah is simply "ready" in the
     khutbah page — the banner stays away. */
  if (dow === 5) {
    banner.classList.add('show');
    const j = $('jumuah-sub');
    if (j) j.textContent = khState.on ? "Khutbah playing — control it here"
        : "Today is Friday — Dhuhr is replaced by Jumu'ah prayer";
  } else if (khState.on) {
    banner.classList.add('show');
    const j = $('jumuah-sub');
    if (j) j.textContent = 'Khutbah playing — control it here';
  } else {
    banner.classList.remove('show');
  }
  khutbahBarUpdate();          // the banner's player strip
  quranMiniSync();
}
function renderDates() {
  const now = new Date();
  const g = $('hd-greg'), h = $('hd-hijri');
  const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  /* v3.8.0 (U1/U11): unambiguous — weekday, full month name, year, and the
     time zone the times follow, so a stale manual city is always visible */
  if (g) g.textContent = WD[now.getDay()] + ', ' + now.getDate() + ' ' + GMONTHS[now.getMonth()] + ' ' + now.getFullYear();
  const [hy, hm, hd] = jdToHijri(gregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate()));
  if (h) h.textContent = hd + ' ' + HMONTHS[hm - 1] + ' ' + hy + ' AH';
  const he = $('hd-hijri-event'); if (he) he.textContent = '';
  const loc = $('hd-loc');
  if (loc) {
    try {
      let tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      let locName = (typeof Loc !== 'undefined' && Loc && Loc.city) ? Loc.city : 'set your location';
      /* v3.8.0 (F4): a manual city in another time zone is labelled —
         "Tokyo · times in Europe/London" — instead of silently showing
         Tokyo clock numbers for a London user. */
      let mismatch = false;
      try { mismatch = locIsSet() && Loc.tz && tz && Loc.tz !== tz; } catch (e) {}
      if (!locIsSet()) loc.textContent = locName;
      else if (mismatch) loc.textContent = locName + ' · times in ' + tz;
      else loc.textContent = locName + (tz ? ' · ' + tz : '');
    } catch (e) {}
  }
  renderEvents();
}
function renderEvents() {
  const el = $('events-list'); if (!el) return;
  const now = new Date();
  const nowJd = gregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const [hy] = jdToHijri(nowJd);
  /* v3.2.2 fix: convert each upcoming Hijri date to its exact Gregorian day
     and show the TRUE number of days from today — no fake 30*k arithmetic. */
  const list = [];
  for (let k = 0; k < 2; k++) {
    const y = hy + k;
    (window.EVENTS || []).forEach(e => {
      const jd = hijriToJd(y, e.m, e.d);
      const g = jdToGreg(jd);
      const days = Math.round((jd - nowJd));
      if (days >= 0) list.push({ ...e, hy: y, g, days });
    });
  }
  list.sort((a, b) => a.days - b.days);
  el.innerHTML = '';
  list.slice(0, 5).forEach(e => {
    const d = document.createElement('div');
    d.className = 'next-alarm-row';
    const WD2 = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const gLabel = WD2[e.g.getDay()] + ' ' + e.g.getDate() + ' ' + GMONTHS[e.g.getMonth()].slice(0, 3) + ' ' + e.g.getFullYear();
    /* v3.8.0 (U10/U86): weekday shown, plural-safe relative day */
    const rel = e.days === 0 ? 'today' : e.days === 1 ? 'tomorrow' : 'in ' + e.days + ' days';
    d.innerHTML = '<span class="na-day">' + HMONTHS[e.m - 1].split(' ')[0] + ' ' + e.d + '</span><span class="na-name">' + e.name + '</span><span class="na-time">' + rel + ' · ' + gLabel + ' <i style="font-weight:400;opacity:.7">(est. ±1 day)</i></span>';
    /* v3.4.0: tapping an event opens the WHY/WHAT/RECITE popup — the user
       asked "why, what is the reason, with reference". */
    d.style.cursor = 'pointer';
    d.onclick = () => openEventSheet(e);
    el.appendChild(d);
  });
  /* v3.4.0: the Ramadan timetable row under the events list */
  const rt = $('btn-ramadan-table');
  if (rt) rt.onclick = () => openRamadanPage();
  /* v1.6: the zakat calendar opens from the Ramadan card too (many pay in
     Ramadan — the user's request) */
  const zk = $('btn-zakat-calendar');
  if (zk) zk.onclick = () => showPage('settings-zakat');
}
/* v3.0 (user request): every "Surah Name N:M" mention in the What-to-
   recite / References text becomes a TAPPABLE chip — one tap opens the
   app's own Quran page exactly at that surah & ayah, so the user never
   has to search. The ayah range "N:M-K" keeps its start. */
function eventQuranLinks(text) {
  if (!text) return '';
  /* capture the LONGEST name-ish run before N:M (parens included — the
     data says "Bani Israil (Al-Isra) 17:1"), then resolve it against the
     app's surah list by trying progressively shorter segments: the whole
     run, then the tail after a '(', then the last words. */
  const FIX = { 'bani israil': 17, 'al-isra': 17, 'banu israil': 17, 'bani israil (al-isra)': 17, 'al-qadr': 97, 'surah al-qadr': 97, 'al-qamar': 54, 'al-kahf': 18, 'taha': 20 };
  const resolveSurah = rawName => {
    const cleaned = String(rawName || '').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!cleaned) return 0;
    if (FIX[cleaned]) return FIX[cleaned];
    const list = window.QURAN || [];
    const tryName = n => list.find(s => s.name.toLowerCase() === n) ||
                         list.find(s => s.name.toLowerCase().startsWith(n) || n.startsWith(s.name.toLowerCase()));
    /* the full run, then the alias inside the parens, then the tail words */
    const cands = [cleaned];
    const inner = String(rawName).match(/\(([^)]+)\)/);
    if (inner) cands.push(inner[1].trim().toLowerCase());
    const words = cleaned.split(' ');
    for (let take = 2; take <= words.length; take++) cands.push(words.slice(-take).join(' '));
    cands.push(words[words.length - 1]);
    for (const c of cands) {
      if (!c || c.length < 3) continue;
      if (FIX[c]) return FIX[c];
      const hit = tryName(c);
      if (hit) return hit.n;
    }
    return 0;
  };
  const rx = /(?:Surah\s+)?([A-Za-z][A-Za-z'’()\- ]{1,40}?)\s+(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?/g;
  /* the bare "Surah Name (97)" form — the whole surah, ayah 1 */
  const rxBare = /\bSurah\s+([A-Za-z][A-Za-z'’\- ]{1,30})\s*\((\d{1,3})\)/;
  const parts = [];
  let last = 0;
  let m;
  const seen = [];
  while ((m = rx.exec(text)) !== null) {
    const surah = resolveSurah(m[1]);
    if (!surah || +m[2] > 114 || +m[3] > 286) continue;   /* not a real place — plain text */
    const chip = '<button type="button" class="ev-quran" data-surah="' + surah + '" data-ayah="' + m[3] + '">' +
      esc(m[0].replace(/\s+/g, ' ').trim()) + ' <span aria-hidden="true">›</span></button>';
    parts.push(esc(text.slice(last, m.index)), chip);
    last = m.index + m[0].length;
    seen.push(surah + ':' + m[3]);
  }
  const mb = text.match(rxBare);
  if (mb && !seen.length) {
    const surah = resolveSurah(mb[1]);
    if (surah && +mb[2] >= 1 && +mb[2] <= 114) {
      parts.push(esc(text.slice(last, mb.index)),
        '<button type="button" class="ev-quran" data-surah="' + surah + '" data-ayah="1">' +
        esc(mb[0].replace(/\s+/g, ' ').trim()) + ' <span aria-hidden="true">›</span></button>');
      last = mb.index + mb[0].length;
    }
  }
  /* v3.2 R3 FIX: the hadith pass below owns exactly the text after the
     last Quran chip (when parts is empty that is the WHOLE text, last=0).
     (The old line pushed the full text here AND re-chipped it below —
     duplicated output and broken regex offsets.) */
  /* v3.2 (user reports 10+11): hadith references in event text are
     TAPPABLE too — the same reference popup as the daily hadith's source
     line (Arabic + translation + Listen). */
  /* v3.2 R2 (user report: "in the events references there are hadith
     references also — why is there no link for those"): EVERY hadith
     reference (Collection + number) becomes a tappable chip. In our
     verified database → the full popup (Arabic + translation + Listen).
     Not in the database → an honest REFERENCE CARD popup: the exact
     source, the collection's full name, and where to read it — never a
     made-up text. No dead text anywhere. */
  let rest = text.slice(last);
  /* also catch "Sahih al-Bukhari 3887" / "Sunan Abu Dawud 3118" forms */
  const hadithRx = /\b(?:Sahih\s+)?(Bukhari|Muslim|Tirmidhi|Abu Dawud|Ibn Majah|Nasa'i|Nasai)\s*[:#]?\s*(\d{1,5})(?:\s*[-–]\s*\d{1,5})?\b/g;
  let hm, hlast = 0;
  const hparts = [];
  while ((hm = hadithRx.exec(rest)) !== null) {
    const key = refLookup(hm[0]);
    hparts.push(esc(rest.slice(hlast, hm.index)),
      '<button type="button" class="ref-chip" data-ref="' + esc(key ? key.src : hm[0]) + '">' +
      esc(hm[0]) + ' <span aria-hidden="true">\u203a</span></button>');
    hlast = hm.index + hm[0].length;
  }
  hparts.push(esc(rest.slice(hlast)));
  parts.push(hparts.join(''));
  return parts.join('');
}
/* v3.0: wire the chips — one tap → the Quran page at that ayah */
function bindEventQuranLinks(host) {
  const root = host || document;
  /* v3.2: reference chips open the hadith popup */
  root.querySelectorAll('.ref-chip[data-ref]').forEach(btn => {
    btn.onclick = ev => { ev.stopPropagation(); openRefPopup(btn.dataset.ref); };
  });
  root.querySelectorAll('.ev-quran:not(.ref-chip)').forEach(btn => {
    btn.onclick = ev => {
      ev.stopPropagation();
      const s = +btn.dataset.surah, a = +btn.dataset.ayah;
      closeSheet();
      showPage('quran');
      const sel = $('q-surah');
      if (sel) {
        /* v3.2 FIX (user report: "opens the same surah, the name does not
           change — it shows what I played last"): setting sel.value alone
           NEVER fires a change event, so (1) the themed dropdown BUTTON
           still showed the old surah's name, and (2) every listener bound
           to change (Store sync, re-render) missed the switch. Assign the
           value AND dispatch a real change event — the same path the
           sheet picker uses — so the label, the Store and the render all
           follow the tapped link. */
        sel.value = String(s);
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        Store.set('quran.surah', s);
      }
      try { renderSurah(); } catch (e) {}
      currentAyah = a;   /* so the widget payload & playing marks follow */
      try { markPlayingAyah(); } catch (e) {}
      try { if (HAS_BRIDGE && NoorBridge.widgetSurah) NoorBridge.widgetSurah(s); } catch (e) {}
      const el = document.querySelector('.ayah[data-a="' + a + '"]');
      if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('playing'); }
      toast('Opened ' + (window.QURAN && window.QURAN[s - 1] ? window.QURAN[s - 1].name : 'Surah ' + s) + ' ' + s + ':' + a);
    };
  });
}
/* v3.4.0: the event detail popup — why it matters, what to do, what to
   recite, references, exact Gregorian date. Content from data.js EVENTS. */
function openEventSheet(e) {
  openSheet(e.name, HMONTHS[e.m - 1] + ' ' + e.d + ' ' + e.hy + ' AH (calculated) · ' +
    e.g.getDate() + ' ' + GMONTHS[e.g.getMonth()] + ' ' + e.g.getFullYear() + ' · ' +
    (e.days > 0 ? 'in ' + e.days + ' days' : 'today'));
  const tt = todayTimes();
  const b = $('sheet-body');
  b.innerHTML =
    '<div class="legal-doc">' +
      '<h4>Why this day matters</h4><p>' + (e.why || '—') + '</p>' +
      '<h4>What to do</h4><p>' + (e.do || '—') + '</p>' +
      '<h4>What to recite</h4><p>' + eventQuranLinks(e.recite) + '</p>' +
      '<h4>References</h4><p>' + eventQuranLinks(e.ref) + '</p>' +
      (tt ? '<h4>Your local prayer anchor (today)</h4><p>Fajr ' + fmtTime(tt.fajr) + ' · Maghrib ' + fmtTime(tt.maghrib) + ' — on the day itself, its own times apply.</p>' : '') +
      '<p class="hint">The Gregorian date is a <b>calculated estimate</b> (tabular Hijri calendar): the Islamic months begin with the local sighting of the new moon, so Ramadan and both Eids may fall a day earlier or later in your country — follow your local mosque. Schools differ on some observances (e.g. Mawlid). Follow your school or consult your local imam. Tapping a verse opens it in the Quran; tapping a hadith reference opens the full hadith — its Arabic, the translation, and a Listen button.</p>' +
    '</div>' +
    '<button class="sheet-btn" id="ev-close" style="margin-top:12px">Close</button>';
  bindEventQuranLinks(b);
  const c = $('ev-close'); if (c) c.onclick = closeSheet;
  b.scrollTop = 0;
}
function renderLocBanner() {
  const b = $('loc-banner'); if (!b) return;
  const where = Loc.city || 'your location';
  const txt = $('lb-text'), sub = $('lb-sub');
  if (Loc.source === 'device' || Loc.source === 'gps') b.classList.remove('show');
  else if (Loc.source === 'ip') { b.classList.add('show'); if (txt) txt.textContent = 'Approximate location (city-level)'; if (sub) sub.textContent = where + ' — tap the pin icon for exact GPS'; }
  else if (Loc.source === 'manual') { b.classList.add('show'); if (txt) txt.textContent = 'Using manually set city'; if (sub) sub.textContent = where + ' — tap the pin icon to use GPS'; }
  else if (Loc.source === 'default') { b.classList.add('show'); if (txt) txt.textContent = 'Location not set'; if (sub) sub.textContent = 'Tap the pin icon to choose your location'; }
  else b.classList.remove('show');
  const hd = $('hd-loc'); if (hd) hd.textContent = where;
}

/* ============ hero / clock ============ */
/* ============ v1.5: the hiding header ============
   Scrolling DOWN slides the floating header away; scrolling UP brings it
   right back (the user's request). It never hides while a sheet/alarm
   overlay is open (nothing scrolls behind those anyway), and it always
   returns when you reach the very top. */
function initHidingHeader() {
  const pages = $('pages'), hdr = document.querySelector('#app > header');
  if (!pages || !hdr || hdr.__hideBound) return;
  hdr.__hideBound = true;
  let lastY = pages.scrollTop;
  pages.addEventListener('scroll', () => {
    const y = pages.scrollTop;
    const delta = y - lastY;
    /* tiny jitters (<6px) and overscroll are ignored */
    if (Math.abs(delta) >= 6) {
      if (delta > 0 && y > 40) hdr.classList.add('hide');
      else if (delta < 0) hdr.classList.remove('hide');
      lastY = y;
    } else {
      lastY = y;
    }
    /* at the very top the header is always visible */
    if (y <= 4) hdr.classList.remove('hide');
  }, { passive: true });
  /* coming back from the background reveals it (scroll state is stale) */
  const reveal = () => hdr.classList.remove('hide');
  document.addEventListener('visibilitychange', reveal);
  window.addEventListener('pageshow', reveal);
  /* NOTE (v1.5 hotfix): no MutationObserver here — observing body class
     changes makes every toast/playing-marker toggle fire the observer,
     which removes .hide, which the next scroll re-adds: a feedback storm
     that froze the page. The scroll handler + pageshow + showPage cover
     every real case. */
}

/* ============ v1.6: THE ZAKAT CALCULATOR ============
   (user request: "add zakat calendar in ramadan calendar and in settings
   along with hadith or verse whatever is suitable"). A hawl-anniversary
   calendar + a full nisab calculator, with the verse At-Taubah 9:103 and
   the hadiths (Bukhari 1395, Abu Dawud 1613) — every number computed on
   device, nothing sent anywhere. */
function zakatNisab() {
  /* the standard figures: 87.48g gold / 612.36g silver (Hanafi-safe) */
  const goldPrice = Math.max(0, +Store.get('zakat.goldPrice', 0) || 0);   /* per gram, user-entered */
  const silverPrice = Math.max(0, +Store.get('zakat.silverPrice', 0) || 0);
  return {
    gold: { grams: 87.48, pricePerG: goldPrice, value: goldPrice * 87.48 },
    silver: { grams: 612.36, pricePerG: silverPrice, value: silverPrice * 612.36 }
  };
}
function zakatNums() {
  /* v3.7.2 AUDIT FIX: wealth amounts are NOT written to localStorage by
     default anymore — they stay in a page-lifetime memory object unless
     the user explicitly ticks "Remember these amounts on this device"
     (religious + financial data on a shared phone is a real risk).
     Prices and the hawl date are not wealth figures — they keep their
     old storage. */
  const g = k => {
    if (ZAKAT_REMEMBER) return Math.max(0, +Store.get('zakat.' + k, 0) || 0);
    const v = ZAKAT_MEMORY[k];
    return Math.max(0, +((v === undefined || v === '') ? 0 : v) || 0);
  };
  return {
    gold: g('gold'), silver: g('silver'), cash: g('cash'), business: g('business'),
    receivable: g('receivable'), payable: g('payable')
  };
}
/* v3.7.2: the two nisab bases differ hugely at today's prices — the
   calculator now SAYS which basis it is using and lets the user pick. */
let ZAKAT_MEMORY = {};
let ZAKAT_REMEMBER = false;
function zakatBasis() { return Store.get('zakat.basis', 'silver'); }
function zakatTotals() {
  const n = zakatNums(), ns = zakatNisab();
  const basis = zakatBasis();
  /* silver = the lower (safer) threshold, the common Hanafi position;
     gold = the higher threshold used by several other scholars. */
  const standard = (basis === 'gold' ? ns.gold.value : ns.silver.value) ||
                  (basis === 'gold' ? ns.silver.value : ns.gold.value);
  const wealth = n.gold * (ns.gold.pricePerG || 0) + n.silver * (ns.silver.pricePerG || 0) +
                 n.cash + n.business + n.receivable - n.payable;
  const qualifies = wealth >= standard && standard > 0;
  return { wealth: wealth, nisab: standard, basis: basis, qualifies: qualifies, due: qualifies ? wealth * 0.025 : 0 };
}
/* v2.1: update ONLY the computed zakat boxes — the inputs the user is
   typing in stay untouched (the fix for "typing breaks the calculator"). */
function updateZakatTotals() {
  const t = zakatTotals(), ns = zakatNisab();
  const w = $('zk-wealth'), due = $('zk-due');
  if (w) w.textContent = t.wealth ? t.wealth.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—';
  if (due) due.textContent = t.due ? t.due.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—';
  const nl = $('zk-nisab-line');
  if (nl) {
    const bn = t.basis === 'gold' ? ns.gold : ns.silver;
    nl.textContent = 'Nisab — ' + (t.basis === 'gold' ? 'gold 87.48 g' : 'silver 612.36 g') +
      (bn.value ? ' = ' + bn.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '') + ' · basis: ' +
      (t.basis === 'gold' ? 'gold (higher threshold)' : 'silver (lower threshold — common Hanafi view)') + ' — ' +
      (t.qualifies ? 'you are above it' : 'enter prices to check');
  }
  const ql = $('zk-qual-line');
  if (ql) ql.textContent = t.qualifies ? 'Pay when your hawl completes.' : 'Below nisab — no zakat due.';
}
function renderZakatPage() {
  const b = $('zakat-body');
  if (!b) return;
  const rw = ramadanWindow();
  const savedHawl = Store.get('zakat.hawl', '');
  const n = zakatNums(), ns = zakatNisab(), t = zakatTotals();
  /* v3.7.2: with remembering OFF, the inputs prefill from the page memory
     (blank on a fresh open — no wealth figures persist on the device). */
  const val = k => (ZAKAT_REMEMBER ? (n[k] || '') : ((ZAKAT_MEMORY[k] !== undefined && ZAKAT_MEMORY[k] !== '') ? ZAKAT_MEMORY[k] : ''));
  /* the hawl anniversary: the user saves the Gregorian date their wealth
     first reached nisab; the lunar year (354 days) is counted from it. */
  const hawlMs = savedHawl ? Date.parse(savedHawl) : NaN;
  let hawlHtml = '';
  if (!isNaN(hawlMs)) {
    const due = new Date(hawlMs + 354 * 86400000);
    const days = Math.ceil((due - Date.now()) / 86400000);
    const [hy, hm, hd] = jdToHijri(gregToJd(due.getFullYear(), due.getMonth() + 1, due.getDate()));
    hawlHtml = '<div class="zk-total" id="zk-hawl-box">' +
      '<div class="zk-note" style="margin-bottom:4px">YOUR ZAKAT YEAR (HAWL)</div>' +
      '<div>Your zakat is due on <b>' + due.toDateString() + '</b></div>' +
      '<div class="zk-hijri"><span class="chip">' + HMONTHS[hm - 1] + ' ' + hd + ', ' + hy + ' AH</span>' +
      (days > 0 ? '<span class="chip">' + days + ' day' + (days === 1 ? '' : 's') + ' left</span>' :
                  '<span class="chip">due now / overdue</span>') + '</div>' +
      (rw && rw.inProgress ? '<div class="zk-note" style="margin-top:6px">You are in Ramadan — many people pay in these last nights.</div>' : '') +
      '</div>';
  }
  /* the verse + hadith chips (the user asked: "along with hadith or verse
     whatever is suitable") — At-Taubah 9:103 from the app's own verified
     Quran data, and the two hadith chips through the v1.5 events database */
  const sur9 = (window.QURAN || []).find(s => s.n === 9);
  const v = sur9 && sur9.ar ? sur9.ar[102] : '';
  const ve = sur9 && sur9.en ? sur9.en[102] : '';
  b.innerHTML =
    '<div class="set-group"><h4>Your zakat year</h4>' +
      '<div class="card" style="margin:0">' +
        '<p class="hint" style="margin-top:0">Zakat is due one <b>lunar year (hawl)</b> after your wealth first reached the nisab. Save that date once — the calendar keeps the countdown and the due date for you.</p>' +
        '<div class="zk-field" style="margin:8px 0"><label>The date your wealth first reached nisab</label>' +
          '<input type="date" id="zk-hawl" value="' + esc(savedHawl) + '"></div>' +
        hawlHtml +
      '</div></div>' +
    '<div class="set-group"><h4>Nisab basis</h4>' +
      '<div class="card" style="margin:0">' +
        '<p class="hint" style="margin-top:0">Zakat becomes due when your wealth has been above the <b>nisab</b> for a lunar year. At current prices the silver basis (≈ 612.36 g) is a <b>much lower</b> threshold than the gold basis (≈ 87.48 g) — many scholars follow silver (the common Hanafi view), others gold. Pick the basis you follow; this is not a fatwa.</p>' +
        '<div class="zk-field" style="margin:8px 0"><label>Nisab basis</label>' +
          '<select id="zk-basis" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--card2)">' +
            '<option value="silver">Silver — 612.36 g (lower threshold · common Hanafi view)</option>' +
            '<option value="gold">Gold — 87.48 g (higher threshold)</option>' +
          '</select></div>' +
        '<label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);margin-top:6px"><input type="checkbox" id="zk-remember"> <span>Remember these amounts on this device (off by default — they otherwise stay only while this page is open)</span></label>' +
      '</div></div>' +
    '<div class="set-group"><h4>What you own (zakat day)</h4>' +
      '<div class="card" style="margin:0">' +
        '<div class="zk-grid">' +
          '<div class="zk-field"><label>Gold (grams)</label><input type="text" inputmode="decimal" id="zk-gold" value="' + val('gold') + '"></div>' +
          '<div class="zk-field"><label>Silver (grams)</label><input type="text" inputmode="decimal" id="zk-silver" value="' + val('silver') + '"></div>' +
          '<div class="zk-field"><label>Cash + bank (any currency)</label><input type="text" inputmode="decimal" id="zk-cash" value="' + val('cash') + '"></div>' +
          '<div class="zk-field"><label>Business goods (value)</label><input type="text" inputmode="decimal" id="zk-business" value="' + val('business') + '"></div>' +
          '<div class="zk-field"><label>Owed to you (likely repaid)</label><input type="text" inputmode="decimal" id="zk-receivable" value="' + val('receivable') + '"></div>' +
          '<div class="zk-field"><label>Debts you owe (deducted)</label><input type="text" inputmode="decimal" id="zk-payable" value="' + val('payable') + '"></div>' +
        '</div>' +
        '<p class="hint" style="margin:10px 0 4px">Live metal prices (per gram, your currency) — check your local jeweller or gold rate:</p>' +
        '<div class="zk-grid">' +
          '<div class="zk-field"><label>Gold price / gram</label><input type="text" inputmode="decimal" id="zk-goldp" value="' + (ns.gold.pricePerG || '') + '"></div>' +
          '<div class="zk-field"><label>Silver price / gram</label><input type="text" inputmode="decimal" id="zk-silverp" value="' + (ns.silver.pricePerG || '') + '"></div>' +
        '</div>' +
      '</div></div>' +
    '<div class="set-group"><h4>Your zakat</h4>' +
      '<div class="card" style="margin:0">' +
        '<div class="zk-total">' +
          '<div class="zk-note" style="margin-bottom:4px">TOTAL QUALIFYING WEALTH</div>' +
          '<b id="zk-wealth">' + (t.wealth ? t.wealth.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—') + '</b>' +
          '<div class="zk-note" id="zk-nisab-line">Nisab — ' + (t.basis === 'gold' ? 'gold 87.48 g' : 'silver 612.36 g') + ((t.basis === 'gold' ? ns.gold.value : ns.silver.value) ? ' = ' + (t.basis === 'gold' ? ns.gold.value : ns.silver.value).toLocaleString(undefined, { maximumFractionDigits: 2 }) : '') + ' · basis: ' + (t.basis === 'gold' ? 'gold (higher threshold)' : 'silver (lower threshold — common Hanafi view)') + ' — ' +
            (t.qualifies ? 'you are above it' : 'enter prices to check') + '</div>' +
        '</div>' +
        '<div class="zk-total" style="background:linear-gradient(135deg, var(--accent2), var(--accent))">' +
          '<div class="zk-note" style="margin-bottom:4px;color:#fff;opacity:.85">ZAKAT DUE — 2.5%</div>' +
          '<b id="zk-due" style="color:#fff">' + (t.due ? t.due.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—') + '</b>' +
          '<div class="zk-note" style="color:#fff;opacity:.85" id="zk-qual-line">' + (t.qualifies ? 'Pay when your hawl completes.' : 'Below nisab — no zakat due.') + '</div>' +
        '</div>' +
        '<p class="zk-note">This is a calculation aid, not a fatwa and not financial advice: the nisab basis (gold vs silver), jewellery, pensions, shares, crypto and business valuations differ by school and case, and zakat is due on money, gold, silver and trade goods at 2.5% after a lunar year above nisab. <b>Confirm with your local imam or a qualified scholar.</b></p>' +
      '</div></div>' +
    '<div class="set-group"><h4>The evidence</h4>' +
      '<div class="card" style="margin:0">' +
        '<p class="ar-block" lang="ar" dir="rtl" style="font-family:var(--quran-font);font-size:18px;line-height:1.9;margin:4px 0">' + esc(v) + '</p>' +
        '<p class="hint">Surah At-Taubah 9:103 — "Take from their wealth a charity by which you purify them and cause them increase..."</p>' +
        '<button class="btn-small" id="zk-verse-play" style="margin:6px 0">' + ICONS.play + ' <b>Listen to the verse</b></button>' +
        '<p class="hint" style="margin-top:10px">' + eventQuranLinks('The obligation: Sahih al-Bukhari 1395. Zakat al-Fitr (due every Eid al-Fitr): Sunan Abu Dawud 1613.') + '</p>' +
      '</div></div>';
  /* bind the inputs. v2.1 FIX (user report: "zakat calculator if im
     typing any number its breaking"): the old code re-rendered the WHOLE
     page on every oninput — the focused input was destroyed and rebuilt
     mid-keystroke (focus lost, caret reset, IME value fights). Now:
     • typing (input) only SAVES + updates the computed totals IN PLACE —
       the inputs keep their DOM identity, typing is never interrupted;
     • the date picker (change) and re-entry still fully re-render, so the
       hawl countdown / Hijri date boxes appear and disappear correctly. */
  const bind = (id, storeKey, isDate) => {
    const el = $(id);
    if (!el) return;
    if (isDate) {
      el.onchange = () => {
        Store.set('zakat.' + storeKey, el.value);
        renderZakatPage();          // the hawl box + countdown appear/update
      };
      el.oninput = null;
      return;
    }
    el.oninput = () => {
      /* v2.1 R2 (found by aggressive testing): number inputs NORMALIZE
         incomplete decimals — typing "1." the browser stores "1", so the
         next digit became "15" instead of "1.5" (the exact "typing any
         number breaks it" report). The value is only COMMITTED to the
         store when it parses; the raw text lives in data-raw so the
         store never fights what the user sees. */
      const raw = el.value;
      el.dataset.raw = raw;
      /* v3.7.2 AUDIT FIX: wealth amounts go to the page-lifetime memory
         first — localStorage only when "Remember" is ticked. Prices
         (goldPrice/silverPrice) are not personal wealth and stay stored. */
      if (storeKey === 'goldPrice' || storeKey === 'silverPrice') Store.set('zakat.' + storeKey, raw);
      else {
        ZAKAT_MEMORY[storeKey] = raw;
        if (ZAKAT_REMEMBER) Store.set('zakat.' + storeKey, raw);
      }
      updateZakatTotals();          // in-place: inputs never re-created
    };
    el.onchange = el.oninput;
  };
  bind('zk-hawl', 'hawl', true);
  bind('zk-gold', 'gold'); bind('zk-silver', 'silver'); bind('zk-cash', 'cash');
  bind('zk-business', 'business'); bind('zk-receivable', 'receivable'); bind('zk-payable', 'payable');
  bind('zk-goldp', 'goldPrice'); bind('zk-silverp', 'silverPrice');
  /* v3.7.2: the nisab basis picker + the remember-amounts toggle */
  const zb = $('zk-basis');
  if (zb) {
    zb.value = zakatBasis();
    zb.onchange = () => { Store.set('zakat.basis', zb.value); renderZakatPage(); };
  }
  const zr = $('zk-remember');
  if (zr) {
    zr.checked = ZAKAT_REMEMBER;
    zr.onchange = () => {
      ZAKAT_REMEMBER = !!zr.checked;
      if (ZAKAT_REMEMBER) {
        Object.keys(ZAKAT_MEMORY).forEach(k => Store.set('zakat.' + k, ZAKAT_MEMORY[k]));
        toast('Amounts will be kept on this device');
      } else {
        ['gold','silver','cash','business','receivable','payable'].forEach(k => { try { Store.del('zakat.' + k); } catch (e) {} });
        toast('Amounts removed from this device — kept only while this page is open');
      }
    };
  }
  bindEventQuranLinks(b);
  /* the verse Listen — the same chain the reference popups use */
  const vp = $('zk-verse-play');
  if (vp) vp.onclick = () => {
    if (REF_POPUP.playing && REF_POPUP.btn === vp) { refStop(); return; }
    refStop();
    refPlay({ ar: v, en: ve + ' — Surah At-Taubah 9:103', src: 'Surah At-Taubah 9:103' }, vp);
  };
}
function startClock() {
  const tick = () => {
    const now = new Date();
    const c = $('hp-clock');
    if (c) c.textContent = now.toLocaleTimeString([], { hour12: true });
    const np = nextPrayer();
    const hn = $('hp-name'), ht = $('hp-time'), hc = $('hp-countdown'), pr = $('hero-progress');
    /* v3.2.3: no location → the hero asks for one instead of showing
       Makkah-clock numbers. The countdown/progress stay blank, never wrong.
       v3.8.0 (F15): polar day/night → same honest treatment. */
    if (np.noLoc || np.noTimes) {
      if (hn) hn.textContent = np.noLoc ? 'Set your location' : 'Polar day / polar night';
      if (ht) ht.textContent = '--:--';
      if (hc) hc.textContent = np.noLoc ? 'tap the pin to set your city' : 'times cannot be calculated today';
      if (pr) pr.style.width = '0%';
      return;
    }
    /* v3.3.10: on Fridays the next midday prayer is JUMU'AH, not Dhuhr —
       the hero, the list and the alarm overlay all say Jumu'ah. */
    const heroName = (np.name === 'dhuhr' && new Date().getDay() === 5) ? "Jumu'ah" : P_META[np.name].name;
    if (hn) hn.textContent = heroName + (np.tomorrow ? ' (tomorrow)' : '');
    if (ht) ht.textContent = fmtTime(np.at);
    if (hc) {
      const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
      let diff = np.at - nowH; if (diff < 0) diff += 24;
      const h = Math.floor(diff), m = Math.floor((diff - h) * 60), s = Math.floor(((diff - h) * 60 - m) * 60);
      hc.textContent = 'in ' + h + 'h ' + String(m).padStart(2, '0') + 'm ' + String(s).padStart(2, '0') + 's';
    }
    if (pr) {
      const tt = todayTimes();
      if (!tt) { pr.style.width = '0%'; return; }
      const idx = PRAYERS.indexOf(np.name);
      const prev = idx > 0 ? tt[PRAYERS[idx - 1]] : tt.isha - 24;
      const nowH = now.getHours() + now.getMinutes() / 60;
      let a = prev, b = np.at; if (b < a) b += 24;
      const pct = Math.max(0, Math.min(100, ((nowH - a) / (b - a)) * 100));
      pr.style.width = pct + '%';
    }
  };
  /* V241-D10 (user request: "the hadith of the day should keep changing
     every day or every prayer time"): each time the NEXT PRAYER itself
     changes (five natural moments a day), the verse + hadith cards get a
     fresh pair — once per prayer, never mid-read, and never on Friday
     (the Jumu'ah card keeps the day). The key is persisted so an app
     re-open inside the same prayer window does not rotate again. */
  const prayerDailyTick = () => {
    try {
      const np2 = nextPrayer();
      if (np2.noLoc || np2.noTimes || !np2.name) return;
      const heroName2 = (np2.name === 'dhuhr' && new Date().getDay() === 5) ? 'jumuah' : np2.name;
      const key = new Date().toDateString() + '|' + heroName2 + (np2.tomorrow ? '|t' : '');
      if (key === window.__dailyPrayerKey) return;
      const fresh = !window.__dailyPrayerKey && Store.get('daily.lastPrayerKey') === key;
      window.__dailyPrayerKey = key;
      if (!fresh) { Store.set('daily.lastPrayerKey', key); rotateDailyCards(false); }
    } catch (e) {}
  };
  const tickWrapped = () => { tick(); prayerDailyTick(); };
  tickWrapped();
  /* v2.17 (sweep): startClock runs at boot AND on theme change — each run
     left a 1-second ticker running forever (two orphan timers querying the
     DOM every second). One ticker, stored and replaced. */
  if (window.__clockTick) clearInterval(window.__clockTick);
  window.__clockTick = setInterval(tickWrapped, 1000);
  /* v3.7.2 AUDIT FIX: background tabs THROTTLE that 1 s timer, so a tab
     left open can show a stale countdown. The tick always recomputes from
     the current clock (it never drifts) — it just needs to RUN when the
     user comes back. An immediate tick on visibility change refreshes
     the countdown, the next-prayer highlight and the day rollover the
     instant the page is shown again. */
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { try { tickWrapped(); } catch (e) {} } });
}

/* V241-D3: the Home Qibla quick tile shows the REAL bearing (pure math —
   the same qiblaBearingCalc the Qibla page uses, no compass needed). */
function quickTileSync() {
  try {
    const el = $('qt-qibla-sub'); if (!el) return;
    if (typeof locIsSet === 'function' && locIsSet()) {
      const b = qiblaBearingCalc(Loc.lat, Loc.lon);
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const d = dirs[Math.round(((b % 360) + 360) % 360 / 45) % 8];
      el.textContent = Math.round(b) + '\u00B0 ' + d + ' from North';
    } else {
      el.textContent = 'Set your location';
    }
  } catch (e) {}
}

/* ============ daily content ============ */
/* v3.1 (user request): a DIFFERENT verse & hadith every time the app is
   opened, and an automatic change every 5 minutes — but never while the
   user is LISTENING to the current one (that read is left alone until it
   finishes or is stopped). Friday keeps its dedicated Jumu'ah card. */
let dailyRotateTimer = null;
let lastShown = { verse: -1, hadith: -1 };
const DAILY_ROTATE_MS = 5 * 60 * 1000;
function dailyAudioBusy() {
  try {
    if (ttsNativeChain) return true;                       /* the engine owns a chain */
    if (TtsCard.playing) return true;                      /* a card read is live */
    if (NetPreview.audio && !NetPreview.audio.paused && !NetPreview.audio.ended) return true;
    if (khState.on) return true;                           /* a khutbah is playing */
    if (quranNativeActive || (quranAudio && !quranAudio.paused)) return true;
  } catch (e) {}
  return false;
}
function pickDailyIndex(len, kind) {
  if (!len || len < 1) return -1;
  if (len === 1) return 0;
  /* random, avoiding an immediate repeat of what is on screen */
  let idx = Math.floor(Math.random() * len);
  if (idx === lastShown[kind]) idx = (idx + 1 + Math.floor(Math.random() * (len - 1))) % len;
  return idx;
}
/* V241-D9 (user report: "check the verse and hadith — not just very few;
   ALL the verses should be there, different ones every time"): the verse
   pool is no longer 30 hand-picked ayahs — it is the ENTIRE offline Quran
   (all 114 surahs × every ayah, ar + en), filtered only by length so the
   card stays a card and never a wall. Over 5,600 candidates: a different
   verse every day for 15+ years before the cycle repeats, and the random
   rotation / "Another" button draws from the same ocean. */
function dailyVersePool() {
  if (!window.__ALLVERSES) {
    const all = [];
    try {
      (window.QURAN || []).forEach(su => {
        const ars = su.ar || [], ens = su.en || [];
        const cnt = Math.max(ars.length, ens.length);
        for (let i = 0; i < cnt; i++) {
          const ar = String(ars[i] || ''), en = String(ens[i] || '');
          if (!ar || !en) continue;
          if (ar.length > 420 || en.length > 480) continue;   /* giant ayahs stay out of the card rotation */
          all.push({ n: su.n, a: i + 1, ar, en, ur: (su.ur || [])[i] || '' });
        }
      });
    } catch (e) {}
    window.__ALLVERSES = all;
  }
  return window.__ALLVERSES.length ? window.__ALLVERSES : (window.VERSE_POOL || []);
}
function rotateDailyCards(force) {
  /* Friday keeps its Jumu'ah card — rotation returns the following day */
  if (new Date().getDay() === 5 && window.FRIDAY_POOL && !force) return;
  if (dailyAudioBusy() && !force) return;   /* listening: leave the cards alone */
  const vp = dailyVersePool(), hp = window.HADITH_POOL || [];
  const vi = pickDailyIndex(vp.length, 'verse');
  if (vi >= 0) { lastShown.verse = vi; setVerse(vp[vi]); }
  const hi = pickDailyIndex(hp.length, 'hadith');
  if (hi >= 0) { lastShown.hadith = hi; setHadith(hp[hi]); }
}
function startDailyRotation() {
  /* a fresh random pair at every open (renderDaily already ran with the
     day-index — replace it now) */
  rotateDailyCards(true);
  if (dailyRotateTimer) { clearInterval(dailyRotateTimer); }
  dailyRotateTimer = setInterval(() => {
    try { rotateDailyCards(false); } catch (e) {}
  }, DAILY_ROTATE_MS);
  /* when a read finishes, the NEXT tick may rotate again — nothing else
     needed; the check is live at every tick. */
}
function renderDaily() {
  /* v2.1: a fresh render clears GHOST state only — an ACTIVE read (the
     engine still holds the chain, or audio is live) is never touched. */
  try {
    if (ttsNativeChain || (NetPreview.audio && !NetPreview.audio.paused && !NetPreview.audio.ended)) {
      /* active: leave it alone */
    } else if (TtsCard.playing && TtsCard.gotDone === false && !TtsCard.watchdog) {
      /* nothing active and no watchdog: stale marker */
      TtsCard.stop();
    } else if (TtsCard.playing && !ttsNativeChain) {
      const ghost2 = !(NetPreview.audio) && TtsCard.gotDone;
      if (ghost2) TtsCard.stop();
    }
    const ghost = (NetPreview.audio && (NetPreview.audio.paused || NetPreview.audio.ended)) || (!NetPreview.audio && NetPreview.tag);
    if (ghost && !ttsNativeChain) stopDailyAudio();
  } catch (e) {}
  const isFriday = new Date().getDay() === 5;
  if (isFriday && window.FRIDAY_POOL) { renderFridayCard(); return; }
  const vp = dailyVersePool();
  const vi = Math.floor(Date.now() / 86400000) % (vp.length || 1);
  setVerse(vp.length ? vp[vi] : null);
  const hi = Math.floor(Date.now() / 86400000) % (window.HADITH_POOL ? window.HADITH_POOL.length : 1);
  setHadith(window.HADITH_POOL ? window.HADITH_POOL[hi] : null);
}
/* v3.2.2 final: on Fridays the daily cards become a Jumu'ah card — a
   rotating verse or hadith specifically about Friday, all with exact
   references, all bundled offline (same content weekly). */
function renderFridayCard() {
  const P = window.FRIDAY_POOL;
  if (!P) return;
  /* v2.22 (user report: "in either one of them I see the same thing the
     most — are they limited?"): Friday showed ONE card and hid the other,
     and the weekly pick repeated for a whole day. BOTH cards now show on
     Friday — a Friday VERSE and a Friday HADITH, each rotating weekly. */
  const fridayIndex = Math.floor(Date.now() / (7 * 86400000));
  const vc = $('verse-card'), hc = $('hadith-card');
  const fv = P.verses[fridayIndex % P.verses.length];
  const fh = P.hadiths[fridayIndex % P.hadiths.length];
  if (vc) {
    vc.style.display = '';
    const t = vc.querySelector && vc.querySelector('.d-type');
    if (t) t.innerHTML = '<span data-icon="mosque"></span> Friday Verse';
    setFridayVerse(fv);
  }
  if (hc) {
    hc.style.display = '';
    const t = hc.querySelector && hc.querySelector('.d-type');
    if (t) t.innerHTML = '<span data-icon="mosque"></span> Friday Hadith';
    setHadith(fh);
  }
  try { applyIcons(); } catch (e) {}
}
function setFridayVerse(v) {
  const ar = $('verse-ar'), en = $('verse-en'), src = $('verse-src');
  if (ar) ar.textContent = (v.n && v.a) ? quranAyahAr(v.n, v.a, null, quranScriptOn()) : stripAyahMark(v.ar);   /* V247 writing + v3.2.3 */
  if (en) en.textContent = stripFootnotes(v.en);   // v3.2: no footnote markers on the card
  if (src) src.textContent = 'Quran ' + v.n + ':' + v.a + ' — Saheeh International';
}
window.__verseItem = null;
function setVerse(v) {
  window.__verseItem = v || null;
  if (!v) return;
  const ar = $('verse-ar'), en = $('verse-en'), src = $('verse-src');
  /* V247: the verse text comes from the TEXT ENGINE — the genuine Indo-Pak
     edition when that writing is on, the bundled Uthmani otherwise. */
  if (ar) ar.textContent = (v.n && v.a) ? quranAyahAr(v.n, v.a, null, quranScriptOn()) : quranScriptAr(stripAyahMark(v.ar), quranScriptOn());
  if (en) en.textContent = stripFootnotes(v.en);   // v3.2: no footnote markers on the card
  if (src) src.textContent = 'Quran ' + v.n + ':' + v.a + ' — Saheeh International';
}
/* v1.2 (user request): play the daily hadith / verse — the Arabic is
   read first, then the explanation in the chosen language. Uses the
   device TTS through the native bridge when available, else the
   WebView's speechSynthesis. */
/* v3.2: does the device have an ARABIC TTS voice? Shared by the daily
   cards, the Ramadan duas and the reference popups. */
function hasArabicVoice() {
  try {
    if (HAS_BRIDGE && NoorBridge.ttsVoices) {
      const vs = JSON.parse(NoorBridge.ttsVoices() || '[]');
      /* v2.7: voicesJson() now lists ONLY the three explanation languages,
         all offline-capable — an Arabic entry means the Arabic part is
         really readable in Arabic. */
      return vs.some(v => v && (v.lang === 'ar' || String(v.l || '').indexOf('ar') === 0));
    }
  } catch (e) {}
  try {
    if (window.speechSynthesis && speechSynthesis.getVoices) {
      return speechSynthesis.getVoices().some(v => String(v.lang || '').toLowerCase().indexOf('ar') === 0);
    }
  } catch (e) {}
  return false;
}
/* v3.2 (user reports 3+4+5): ONE source of truth for every voice in the
   app — the QURAN LISTEN MODE the user picked (Arabic reciter + which
   translation voice follows it). The old separate "explanation language"
   and "explanation voice" pickers are GONE; whoever the user listens to
   the Quran in is who reads the hadith meaning, the verse meaning, the
   duas and the reference popups. No second knob fighting the first. */
function listenLang() {
  const m = listenMode();
  if (m && m.tr) {
    const ed = String(m.tr);
    if (ed.indexOf('ur.') === 0) return 'ur';
    if (ed.indexOf('fr.') === 0) return 'fr';
    if (ed.indexOf('tr.') === 0) return 'tr';
    if (ed.indexOf('uz.') === 0) return 'uz';   /* v2.13: the new verified voices */
    if (ed.indexOf('zh.') === 0) return 'zh';
    return 'en';
  }
  /* Arabic-only mode: the reading follows the TRANSLATION picked on the
     Quran page (or English when it is off). */
  const tk = Store.get('quran.trans', 'en');
  if (tk && TRANSLATIONS[tk] && tk !== 'off') return tk;
  return 'en';
}
function ttsSpeak(text, lang, rate, onend) {
  try {
    if (HAS_BRIDGE && NoorBridge.ttsSpeak) { NoorBridge.ttsSpeak(String(text), String(lang), +rate || 1); return true; }
  } catch (e) {}
  try {
    if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = lang === 'ur' ? 'ur-PK' : lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar-SA' : 'en-US';
      u.rate = rate || 0.95;
      if (onend) u.onend = onend;
      window.speechSynthesis.speak(u);
      return true;
    }
  } catch (e) {}
  return false;
}
let ttsChain = [];
let ttsNativeChain = false;   /* true while the native engine owns the queue */
function speakChain(parts) {
  /* parts: [{text, lang}] played in order; stoppable */
  ttsStop();
  ttsChain = parts.slice();
  const p0 = ttsChain[0];
  if (!p0) return;
  /* NATIVE path (v2.1): ONE bridge call — ttsQueue — stops whatever is
     playing AND queues the whole chain atomically. The old two-call
     flow (ttsStop + one ttsSpeak per part) raced on the device: the
     stop sometimes executed after the speak, and the read died in
     silence while the button said Stop. The engine reports each part's
     completion through window.ttsDone('done', id). */
  if (HAS_BRIDGE && NoorBridge.ttsQueue) {
    try {
      const SEP = '\u0001';
      const texts = ttsChain.map(x => String(x.text)).join(SEP);
      const langs = ttsChain.map(x => String(x.lang)).join(SEP);
      if (NoorBridge.ttsQueue(texts, langs)) { ttsNativeChain = true; ttsChain = []; return; }
    } catch (e) {}
  }
  /* older-app / harness fallback: one utterance at a time */
  if (HAS_BRIDGE && NoorBridge.ttsSpeak) {
    try {
      let ok = true;
      for (const part of ttsChain) {
        ok = NoorBridge.ttsSpeak(String(part.text), String(part.lang), 0.95) && ok;
      }
      if (ok) { ttsNativeChain = true; ttsChain = []; return; }
    } catch (e) {}
  }
  /* browser fallback (harness / PWA): one utterance at a time */
  ttsNativeChain = false;
  const next = () => {
    if (!ttsChain.length) return;
    const p = ttsChain.shift();
    const ok = ttsSpeak(p.text, p.lang, 0.95, () => setTimeout(next, 350));
    if (!ok) { toast('Voice is not available on this device'); ttsChain = []; }
  };
  next();
}
/* v1.3: the native TTS engine reports progress/errors here */
window.ttsDone = function (kind, what) {
  try {
    if (kind === 'error') {
      ttsNativeChain = false;
      toast(what === 'no-engine' ? 'No text-to-speech engine on this device'
        : /no-lang/.test(what) ? 'That language voice is not installed — Settings → Text-to-speech'
        : 'Could not read it aloud');
      /* v2.1: an error must NEVER leave the card's button at Stop — the
         old code only reset it on a successful 'done'. */
      if (typeof TtsCard !== 'undefined' && TtsCard.playing) TtsCard.stop();
    }
    /* v2.1: 'done' per utterance. The FIRST report proves the engine
       is alive → the watchdog stands down. The card finishes when the
       last utterance of the chain reports done. */
    if (kind === 'done') {
      ttsNativeChain = false;
      if (typeof TtsCard !== 'undefined' && TtsCard.playing) {
        TtsCard.gotDone = true;
        try { clearTimeout(TtsCard.watchdog); } catch (e) {}
        const stillQueued = (typeof ttsChain !== 'undefined' && ttsChain && ttsChain.length > 0);
        if (!stillQueued) TtsCard.stop();
      }
    }
  } catch (e) {}
};
function ttsStop() {
  ttsChain = [];
  ttsNativeChain = false;
  try { if (HAS_BRIDGE && NoorBridge.ttsStop) NoorBridge.ttsStop(); } catch (e) {}
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}
function playDailyCard(kind) {
  /* V31 — THE STRICT VOICE RULE (user request: "no authentic voice, no
     Listen — anywhere"): only the VERSE of the day keeps its Listen, and
     it plays ONLY real human recordings — the chosen reciter's clip of
     the Arabic, followed (when the listen mode has one) by the HUMAN
     translation voice from the same CDN. No TTS robot voice anywhere:
     the hadith card's Listen button is gone (a hadith has no reciter's
     clip — it is read on the page), and the verse's meaning is never
     spoken by a machine any more. */
  if (kind !== 'verse') return;
  const myBtn = $('verse-play');
  if (!myBtn) return;

  /* tap-again = a real toggle (stop), a dead ghost element = restart */
  const npAlive = NetPreview.tag === 'verse' && NetPreview.audio && !NetPreview.audio.ended;
  const ttsAlive = TtsCard.playing === 'verse';
  if (npAlive || ttsAlive) { stopDailyAudio(); return; }
  if (NetPreview.tag === 'verse' || TtsCard.playing === 'verse') stopDailyAudio();

  stopAllAudio('daily');
  const enEl = $('verse-en');
  if (!enEl) return;
  const mode = listenMode();
  const recKey = Store.get('quran.reciter', 'alafasy');
  const rec = RECITERS[recKey] && !RECITERS[recKey].translation ? RECITERS[recKey] : RECITERS.alafasy;
  const trEd = mode.tr || '';   /* a HUMAN translation voice edition, '' = Arabic only */

  const item = currentVerseItem();
  if (item && item.n && item.a && window.QURAN) {
    const q = window.QURAN.find(x => x.n === +item.n);
    const g = q && q.start != null ? (+q.start + +item.a) : 0;
    if (g > 0) {
      const url = 'https://cdn.islamic.network/quran/audio/' + voiceBitrate(rec.id) + '/' + rec.id + '/' + g + '.mp3';
      const btn = $('verse-play');
      const trUrl = trEd ? ('https://cdn.islamic.network/quran/audio/' + voiceBitrate(trEd) + '/' + trEd + '/' + g + '.mp3') : '';
      NetPreview.start(url, btn, () => {
        if (trEd && trUrl) {
          /* the translation VOICE follows the reciter — a human voice from
             the same CDN, never a robot */
          NetPreview.start(trUrl, btn, () => {}, 'verse');
        }
        /* no translation voice chosen → the reciter's Arabic alone. The
           meaning is right there on the card to READ. */
      }, 'verse');
      toast('Playing the verse — ' + rec.name.replace(/^(Murattal|Qira'at) — /, '') + (trEd ? ', then ' + (TR_VOICES[trEd] ? TR_VOICES[trEd].lang : 'the translation') : ''));
      return;
    }
  }
  /* no verse data (offline first run): say so honestly — never a robot */
  toast('The verse plays once its audio is reachable — the meaning is on the card to read');
}

/* v2.0: TTS half of a daily card — remembers WHICH card is speaking so
   the toggle works during the explanation too, and restores the button
   when the speech ends. */
const TtsCard = {
  playing: null, btn: null, orig: null, watchdog: null, gotDone: false,
  start(kind, btn, speakFn) {
    this.stop();
    this.playing = kind; this.btn = btn || null;
    this.orig = btn ? btn.innerHTML : null;
    this.gotDone = false;    /* v2.1: did the engine report ANYTHING? */
    if (btn) btn.innerHTML = '■ Stop';
    /* v2.1 watchdog: ONLY for a dead engine — if the engine reported
       even one done/error for this card, the chain is alive however
       long it takes (a hadith read can exceed 12 s on a device) and
       the watchdog stands down permanently for this card. */
    try {
      clearTimeout(this.watchdog);
      this.watchdog = setTimeout(() => {
        if (this.playing === kind && !this.gotDone) this.stop();
      }, 12000);
    } catch (e) {}
    if (speakFn) { try { speakFn(); } catch (e) {} }
  },
  stop() {
    try { clearTimeout(this.watchdog); } catch (e) {}
    try { if (typeof ttsStop === 'function') ttsStop(); } catch (e) {}   /* also stops the native engine */
    if (this.btn && this.orig) this.btn.innerHTML = this.orig;
    this.playing = null; this.btn = null; this.orig = null;
  }
};

/* stop everything a daily card started (audio + TTS), restore buttons */
function stopDailyAudio() {
  NetPreview.stop(true);
  TtsCard.stop();
}
function currentVerseItem() { return window.__verseItem || null; }
/* v2.0: the Arabic text of the CURRENTLY PLAYING ayah (for the widget) */
function currentAyahText() {
  try {
    const n = +Store.get('quran.surah', 1), a = Math.max(1, currentAyah || 1);
    const q = (window.QURAN || []).find(x => x.n === n);
    if (q && q.ar && q.ar[a - 1]) return String(q.ar[a - 1]).trim();
  } catch (e) {}
  return '';
}
function setHadith(h) {
  if (!h) return;
  window.__hadithItem = h;                      /* v3.2: the Listen button + ref popup need it */
  const ar = $('hadith-ar'), en = $('hadith-en'), src = $('hadith-src');
  if (en) en.textContent = h.en;
  /* V238-B2: the real explanation under the translation — the card used
     to show a full Arabic text against a single English line. */
  const ex = $('hadith-exp');
  if (ex) {
    if (h.exp) { ex.innerHTML = '<b>What it means</b>' + esc(h.exp); ex.style.display = ''; }
    else ex.style.display = 'none';
  }
  /* v3.2: the Arabic of the hadith, from HADITH_TEXTS (same source key) */
  const ht = (window.HADITH_TEXTS || {})[h.src];
  if (ar) {
    if (ht && ht.ar) { ar.textContent = ht.ar; ar.style.display = ''; }
    else ar.style.display = 'none';
  }
  /* v3.2 (user report 11): the source line is a TAPPABLE REFERENCE —
     opens the hadith popup (Arabic + translation + Listen) */
  if (src) {
    src.innerHTML = '';
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'ref-chip';
    chip.innerHTML = esc(h.src) + ' <span aria-hidden="true">\u203a</span>';
    chip.onclick = ev => { ev.stopPropagation(); openRefPopup(h.src); };
    src.appendChild(chip);
  }
}

/* ============ battery ============ */
let sessCount = Store.get('sess', 0) + 1; Store.set('sess', sessCount);
function renderBattery() {
  /* v3.8.0 AUDIT FIX (K10): the battery LEVEL readout is gone — the Battery
     Status API is a fingerprinting surface Firefox removed and Safari
     never shipped, and a level number never helped a prayer. What stays:
     honest usage facts (alarms planned/scheduled, app opens, modelled use).
     Every write is guarded: this build's Usage page may lack any row. */
  const put = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  put('batt-wake', ALARM_PRAYERS.filter(p => Store.get('alarm.' + p, true)).length + 1);
  put('batt-alarms', countScheduled());
  put('batt-sess', sessCount);
  /* v3.3.9: honest number, not marketing. Modeled worst case = 5 adhan
     alarms/day x ~2 min screen+audio ≈ 1.8% of a 4500 mAh battery; the
     idle drain is ~0 (exact alarms only, no background service/polling). */
  put('batt-est', '<2%');
}

/* ============ alarms ============ */
const ADHAN_SOUNDS = [
  /* v3.8.0 (U28): mb = the file the app ships — shown in the picker so
     "Makkah" is no longer an anonymous label. */
  { key: 'makkah', name: 'Makkah — Haram (full)', mb: 2.9 },
  { key: 'alafasy', name: 'Mishary Alafasy (full)', mb: 1.8 },
  { key: 'beautiful', name: 'Beautiful Adhan (full)', mb: 5.1 },
  { key: 'fajr', name: 'Fajr Adhan (full)', mb: 3.0 },
  { key: 'sobhi', name: 'Islam Sobhi (full)', mb: 3.6 },
  { key: 'nafees', name: 'Ahmad Al-Nafees (full)', mb: 3.4 }
];
function adhanName(key) { const s = ADHAN_SOUNDS.find(x => x.key === key); return s ? s.name : key; }
function adhanKey() { return Store.get('adhan', 'nafees'); }   /* v3.2: Ahmad Al-Nafees is the default (user request) */
/* v3.8.2: the site's APK download bundles 3 of the 6 adhan voices (Nafees,
   Makkah, Fajr) plus every after-prayer reminder, so the file stays at 22 MB —
   under GitHub's 25 MB web-upload limit, which is what keeps the site's
   Download button always working (the 36 MB build could not be hosted next
   to the website and the button pointed at a file that did not exist). The
   native alarm falls back to the default voice when a file is absent, so an
   alarm always rings — the picker says which voices are in the file. The
   APK build injects the list; on the website all six are bundled. */
const APK_ADHAN_BUNDLED = (typeof window !== 'undefined' && Array.isArray(window.APK_ADHAN_BUNDLED)) ? window.APK_ADHAN_BUNDLED : null;
function adhanOfflineLabel(s) {
  if (!APK_ADHAN_BUNDLED || APK_ADHAN_BUNDLED.indexOf(s.key) >= 0)
    return 'Full-length adhan · ' + s.mb + ' MB, stored offline in the app';
  return 'Full-length adhan · rings with the default voice (Nafees) in this download — all six voices play on the website';
}

/* ============ v2.0: the explanation VOICE picker ============ */
/* v3.1 (user request): clear, human voice names. The engine reports
   codes like "en-us-x-iom-local"; the picker shows "UK English",
   "اردو (Urdu)", "العربية (Arabic)"… plus the voice's own quality tag
   (the part after x-) when it is readable. */
const LANG_HUMAN = {
  en: 'English', ar: 'العربية (Arabic)', ur: 'اردو (Urdu)', bn: 'বাংলা (Bengali)',
  hi: 'हिन्दी (Hindi)', fr: 'Français', es: 'Español', de: 'Deutsch',
  it: 'Italiano', pt: 'Português', ru: 'Русский', tr: 'Türkçe', fa: 'فارسی (Persian)',
  id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', nl: 'Nederlands', sv: 'Svenska',
  zh: '中文 (Chinese)', ja: '日本語 (Japanese)', ko: '한국어 (Korean)',
  th: 'ไทย (Thai)', tl: 'Filipino', sw: 'Kiswahili', ta: 'தமிழ் (Tamil)',
  te: 'తెలుగు (Telugu)', ml: 'മലയാളം (Malayalam)', gu: 'ગુજરાતી (Gujarati)',
  pa: 'ਪੰਜਾਬੀ (Punjabi)', pl: 'Polski', ro: 'Română', el: 'Ελληνικά',
  hu: 'Magyar', cs: 'Čeština', da: 'Dansk', fi: 'Suomi', nb: 'Norsk', no: 'Norsk'
};
const CC_HUMAN = {
  GB: 'UK', US: 'USA', IN: 'India', PK: 'Pakistan', SA: 'Saudi Arabia', AE: 'UAE',
  AU: 'Australia', CA: 'Canada', EG: 'Egypt', NG: 'Nigeria', ZA: 'South Africa',
  BD: 'Bangladesh', TR: 'Turkey', ID: 'Indonesia', MY: 'Malaysia', DE: 'Germany',
  FR: 'France', ES: 'Spain', IT: 'Italy', NL: 'Netherlands', PH: 'Philippines',
  KE: 'Kenya', CN: 'China', JP: 'Japan', KR: 'Korea', TH: 'Thailand', VN: 'Vietnam'
};
function voiceHumanName(v) {
  try {
    const lang = (v && v.lang) || (v && v.l ? String(v.l).split('_')[0] : '') || '';
    const cc = (v && v.cc) || (v && v.l ? String(v.l).split('_')[1] : '') || '';
    const base = LANG_HUMAN[lang] || String(v.l || v.n || 'Voice');
    const place = CC_HUMAN[cc] || cc;
    if (!place) return base;
    /* English variants read naturally as "UK English" / "USA English";
       every other language shows its own script first, then " — Place". */
    return (lang === 'en')
      ? place + ' ' + base
      : base + ' — ' + place;
  } catch (e) { return String((v && v.n) || 'Voice'); }
}
/* v3.1 (user request): the DEFAULT explanation voice follows the user's
   LOCATION — UK → UK English, Hyderabad/India → Urdu, USA → USA English,
   Saudi → Arabic, and so on. Runs ONCE (when no voice was ever pinned);
   the user's own choice after that always wins. */
function defaultVoiceLangForLocation() {
  try {
    const c = (Loc && Loc.city ? Loc.city : '').toLowerCase();
    /* city-level first: the big South-Asian cities → Urdu, the Gulf's
       Arabic hubs → Arabic (many location fixes arrive with a city name
       but no country code — IP-based fixes especially) */
    if (/hyderabad|karachi|lahore|islamabad|delhi|new delhi|mumbai|bombay|hyderābād/.test(c)) return 'ur';
    if (/dubai|abu dhabi|riyadh|jeddah|doha|kuwait|sharjah|mecca|makkah|madinah|medina/.test(c)) return 'ar';
    const saved = Store.get('loc', null);
    let cc = '';
    try { cc = ((saved && saved.ccode) || (window.__deviceCC) || '').toUpperCase(); } catch (e) {}
    /* fall back to the phone locale's country when we have no fix yet */
    if (!cc) {
      try {
        const locales = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en-US'];
        for (const l of locales) { const m = String(l).match(/-([A-Z]{2})$/); if (m) { cc = m[1]; break; } }
      } catch (e) {}
    }
    const BY_CC = { GB: 'en', US: 'en', AU: 'en', CA: 'en', IE: 'en', NZ: 'en',
      IN: 'ur', PK: 'ur', BD: 'bn', SA: 'ar', AE: 'ar', EG: 'ar',
      ID: 'id', MY: 'ms', TR: 'tr', FR: 'fr', DE: 'de', ES: 'es', IT: 'it',
      NL: 'nl', PH: 'tl', NG: 'en', ZA: 'en', KE: 'sw', CN: 'zh', JP: 'ja', KR: 'ko', TH: 'th', VN: 'vi' };
    if (cc && BY_CC[cc]) return BY_CC[cc];
    return 'en';
  } catch (e) { return 'en'; }
}
/* v3.2 R2 (user report: "by default it should use the translation voice of
   the quran in ENGLISH according to location… urdu for India"): the LISTEN
   MODE itself now defaults by location — Western countries get Arabic +
   English (en.walk), India/Pakistan get Arabic + Urdu (ur.khan). Applied
   ONCE, on first location fix, and only when the user never chose a mode
   themselves; a saved choice always wins. */
function applyLocationDefaultListenMode() {
  /* v1.4 (user report: "by default it should be arabic in quran —
     translation only when selected"): NO location-based override anymore.
     The listen mode is Arabic-only until the user picks a translation
     voice themselves. A user choice always wins; a stored choice from an
     older version is kept. */
  try {
    if (Store.get('quran.modeChosen', 0)) return;      /* the user decided — never touch it */
    const cur = Store.get('quran.mode', '');
    if (cur && LISTEN_MODES[cur]) return;              /* an older saved choice is kept */
    /* v2.21 (user request: "by default use one of our explanation voices"):
       the fresh-install default is Arabic recitation THEN the English
       explanation voice — one of the app's own verified explanation
       voices, not the bare Arabic-only mode. A user choice always wins. */
    Store.set('quran.mode', 'ar_en');
    const ms = $('q-mode'); if (ms) { ms.value = 'ar_en'; try { csSyncBtn(ms); } catch (e) {} }
    const sm = $('set-mode-select'); if (sm) { sm.value = 'ar_en'; }
    try { quranUiSync(); } catch (e) {}
  } catch (e) {}
}

/* v3.1: the ONE-TIME location-based default — applied only if the user
   never pinned anything. */
function applyLocationDefaultVoice() {
  /* v2.7: with the three-voice memory there is nothing to auto-pin —
     the native engine picks a MALE voice of each part's own language
     automatically (chosen voice > male > any of that language). This
     used to pin ONE engine-wide voice by location, which is exactly
     what made the wrong-language voice read the Arabic text. */
  try {
    const wantLang = defaultVoiceLangForLocation();
    Store.set('tts.voiceAutoLang', wantLang);
  } catch (e) {}
}
/* v3.1: remember the user's own choice as FINAL (blocks the auto default) */
function markVoiceChosen() { Store.set('tts.voiceChosen', 1); }
/* v2.12 (user request: "make one of the explanation voices DEFAULT —
   people can change it later"): at boot, hand the native engine the
   voices to use.
   1. If the user ever picked a voice for a language, that choice is
      re-pinned (it used to vanish on every restart — the native map is
      in-memory only).
   2. If they never picked one, we pin the engine's own best DEFAULT —
      the same one it would have picked silently anyway (a male voice of
      the language, offline first). Pinning it explicitly means the
      choice is VISIBLE in the voice sheet (marked DEFAULT), stable
      across restarts, and one tap away from being changed. The user's
      later choice always wins. */
function rePinVoicesAtBoot() {
  /* V230-FIX (B4 — "the explanation voice: use the man one as default
     and permanent"): the old one-shot pass asked ttsDefaultVoice at app
     boot — but the native TTS engine initializes ASYNCHRONOUSLY and is
     almost never ready that early, so bestDefaultVoice returned "" and
     NOTHING was pinned. The explanation voice then fell back to the
     engine's per-part pick (offline-any — not necessarily the male
     default, and not stable across restarts). Now the default is asked
     again until the engine is warm (same poll pattern the voice sheet
     uses), and the first name it returns is pinned for good: the male
     default becomes the DEFAULT, permanently, exactly as requested. */
  const pinDefaults = () => {
    let pinnedAny = false;
    try {
      for (const lg of ['ar', 'en', 'ur']) {
        if (Store.get('tts.voice.' + lg, '')) continue;   /* a user choice is final */
        if (HAS_BRIDGE && NoorBridge.ttsDefaultVoice) {
          try {
            const d = String(NoorBridge.ttsDefaultVoice(lg) || '');
            if (d) { Store.set('tts.voice.' + lg, d); pinnedAny = true; try { Bridge.ttsSetVoice(lg + '|' + d); } catch (e) {} }
          } catch (e) {}
        }
      }
    } catch (e) {}
    return pinnedAny;
  };
  try {
    for (const lg of ['ar', 'en', 'ur']) {
      const saved = Store.get('tts.voice.' + lg, '');
      /* the user's own choice survives every restart now */
      if (saved) { try { Bridge.ttsSetVoice(lg + '|' + saved); } catch (e) {} }
    }
  } catch (e) {}
  if (!pinDefaults()) {
    let tries = 0;
    const poll = () => {
      tries++;
      if (pinDefaults() || tries >= 6) return;
      setTimeout(poll, 1600);
    };
    setTimeout(poll, 1500);
  }
}
/* v3.2 R2 (user report: "the hadith should use the translation voice of
   the quran"): pin the TTS engine's voice to the LANGUAGE of the Quran
   translation voice — an Urdu engine voice when the user listens to the
   Quran in Urdu, an English one for English. This is the closest real
   thing to "the same voice" for text no human recording exists for
   (hadith meanings, duas): the LANGUAGE and the accent follow the
   user's Quran choice everywhere. Never overrides a user-pinned voice. */
function ttsVoiceFollows(lang) {
  /* v2.7: a no-op kept for compatibility — the native engine now picks
     the voice PER PART in its OWN language (the three-voice memory on
     the native side: the user's chosen voice for that language, else a
     male voice of that language, else any voice of it). Pinning one
     engine-wide voice here would fight that — the exact bug that made
     the English voice misread the Arabic hadith text. */
  try {
    const want = lang === 'ur' ? 'ur' : lang === 'ar' ? 'ar' : 'en';
    const have = Store.get('tts.voiceAutoLang', '');
    if (have !== want) Store.set('tts.voiceAutoLang', want);
  } catch (e) {}
}
/* v3.5: openVoiceSheet (the Arabic explanation-voices picker) is REMOVED —
   the app does not use a picked Arabic TTS explanation voice. The native
   engine still auto-picks its own per-language voice for any TTS it
   plays; the user-facing voices are the real Quran reciters above. */

/* v3.2.3: every sound is previewable BEFORE selecting (the user's bug #4).
   The Listen button plays the exact asset the alarm will use via the
   native preview bridge — tapping the row itself selects the sound. */
function openAdhanSheet() {
  openSheet('Adhan Sound', 'Full-length adhan — plays completely offline');
  const b = $('sheet-body'); b.innerHTML = '';
  ADHAN_SOUNDS.forEach(s => {
    const row = document.createElement('div');
    row.className = 'li-main'; row.style.cursor = 'pointer';
    row.innerHTML =
      '<div class="li-title" data-title="' + s.key + '">' + s.name + (s.key === adhanKey() ? ' <span class="badge">SELECTED</span>' : '') + '</div>' +
      '<div class="li-sub">' + adhanOfflineLabel(s) + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px">' +
      '<button class="sheet-btn ghost" data-prev="' + s.key + '" style="flex:1;margin:0;padding:9px">Listen first</button>' +
      '<button class="sheet-btn" data-sel="' + s.key + '" style="flex:1;margin:0;padding:9px">' + (s.key === adhanKey() ? 'Selected' : 'Use this') + '</button></div>';
    row.onclick = () => selectAdhan(s);
    b.appendChild(row);
  });
  const note = document.createElement('div');
  note.className = 'hint'; note.style.padding = '10px 0 0';
  note.textContent = 'All recordings verified to be actual adhan audio. Listen first, then tap Use this.';
  b.appendChild(note);
  b.querySelectorAll('[data-prev]').forEach(btn => {
    btn.onclick = ev => {
      ev.stopPropagation();
      const k = btn.dataset.prev;
      if (Preview.key === k) { Preview.stop(); return; }
      Preview.start(k, btn);
    };
  });
  /* v3.2.4 BUG FIX: "Use this" previously only changed its own label and
     saved NOTHING (row-click did the work, the button did not). Now the
     button performs the real selection — same action as tapping the row. */
  b.querySelectorAll('[data-sel]').forEach(btn => {
    btn.onclick = ev => {
      ev.stopPropagation();
      const s = ADHAN_SOUNDS.find(x => x.key === btn.dataset.sel);
      if (s) selectAdhan(s);
    };
  });
}
function selectAdhan(s) {
  Preview.stop();                       // selecting stops any running preview
  Store.set('adhan', s.key);
  const sub = $('adhan-sub'); if (sub) sub.textContent = s.name;
  scheduleAllAlarms();                  // re-arm alarms with the new sound
  closeSheet();
  toast('Adhan sound: ' + s.name);
}
/* alarms management sheet (opened from Settings) */
function openAlarmsSheet() {
  openSheet('Prayer Alarms', 'Alarms ring even on silent / DND');
  const b = $('sheet-body');
  renderAlarmPrayers(true);
  const n = document.createElement('div');
  n.innerHTML = '<h4 style="margin:14px 0 6px;font-size:12px;letter-spacing:1.2px;color:var(--muted)">NEXT ALARMS</h4><div id="next-alarms-list"></div>';
  b.appendChild(n);
  renderNextAlarms();
}
function renderAlarmPrayers(sheetMode) {
  const host = $('sheet-body'); // alarms live in the Settings sheet
  if (!host) return;
  const tt = todayTimes();
  let listEl = sheetMode ? $('alarm-list-embedded') : host;
  if (sheetMode) {
    /* v3.8.1 (found by the alarm-toggle test): this used to be
       `host.innerHTML = '<div id="alarm-list-embedded"></div>'` on EVERY
       re-render — which wiped the whole sheet body, destroying the
       NEXT ALARMS section openAlarmsSheet appends after this list. After
       one toggle the preview list was gone for the rest of the visit.
       Only create the container when it does not exist yet. */
    if (!$('alarm-list-embedded')) host.innerHTML = '<div id="alarm-list-embedded"></div>';
    listEl = $('alarm-list-embedded');
  }
  listEl.innerHTML = '';
  /* v3.2.3: no location → the alarm list says so instead of showing fake
     Makkah times the alarms would then actually fire for. */
  if (!tt || !locIsSet()) {
    const row = document.createElement('div');
    row.className = 'pray-row';
    row.innerHTML = '<div class="p-ic">' + ICONS.pin + '</div>' +
      '<div class="p-name">Set your location first<small>Alarms are computed for your position — set the city or use GPS</small></div>' +
      '<div class="p-time">--:--</div>';
    listEl.appendChild(row);
    return;
  }
  for (const p of ALARM_PRAYERS) {
    const meta = P_META[p];
    /* v3.0 (user report: "turning it off for today should show the toggle
       OFF, and come back ON after the time passes"): the toggle now shows
       the REAL next-occurrence state — OFF while a today-mute covers the
       next occurrence, and the daily alarm underneath stays on. It flips
       back by itself: the flag is stored per calendar day and the page
       re-renders on visibility/tick. */
    const mutedNext = mutedNextOccurrence(p);
    const dailyOn = Store.get('alarm.' + p, true);
    const row = document.createElement('div');
    row.className = 'pray-row';
    row.innerHTML =
      '<div class="p-ic">' + ICONS[meta.ic] + '</div>' +
      '<div class="p-name">' + meta.name + (mutedNext && dailyOn ? '<small style="color:var(--accent)">Off for ' + (mutedNext === 'tomorrow' ? 'tomorrow' : 'today') + ' — turns back on automatically</small>' : '<small>' + meta.sub + ' — ' + fmtTime(tt[p]) + '</small>') + '</div>' +
      '<label class="bigswitch"><input type="checkbox" data-prayer="' + p + '" ' + ((dailyOn && !mutedNext) ? 'checked' : '') + '><span class="track"></span></label>';
    listEl.appendChild(row);
  }
    listEl.querySelectorAll('input[data-prayer]').forEach(inp => {
    inp.onchange = e => {
      const p = e.target.dataset.prayer;
      /* v1.2 (user request): switching an alarm OFF asks Today only or
         Always — Today only re-arms it for every following day. */
      if (!e.target.checked) {
        e.target.checked = true;             // stay ON until the user answers
        askAlarmOff(p, () => {
          e.target.checked = false;
          Store.set('alarm.' + p, false);
          scheduleAllAlarms();
          if (sheetMode) { renderNextAlarms(); renderAlarmPrayers(true); }
          updateAlarmsOnSub();
          toast(P_META[p].name + ' alarm off — always');
        }, () => {
          /* v2.0 (user report: 11pm fajr): if today's slot ALREADY PASSED
             (e.g. turning Fajr off at 11pm), muting "today" is useless —
             the next Fajr is tomorrow. Mute the NEXT occurrence instead
             and say so plainly. v3.0: the key is CANONICAL (unpadded,
             exactly dateKeyOf) — a padded twin elsewhere made the GC in
             mutedNextOccurrence delete the fresh mute. */
          let key = todayKey(), note = P_META[p].name + " — muted for today, back on automatically";
          if (slotPassedToday(p)) {
            key = dateKeyOf(new Date(Date.now() + 86400000));
            note = P_META[p].name + " — tomorrow muted, daily alarm stays ON";
          }
          Store.set('alarm.offToday.' + p + '.' + key, 1);
          /* v3.0 (user report: "the toggle should turn off, then come
             back on after the time passes"): the toggle now reflects the
             REAL state — OFF while the mute covers the next occurrence,
             back ON by itself once that prayer's time has passed. The
             daily alarm itself never changes. */
          const row = inp.closest('.pray-row') || inp.parentNode;
          const track = row ? row.querySelector('.bigswitch') : null;
          if (track) track.classList.add('off-today');
          inp.dataset.offToday = '1';
          scheduleAllAlarms();
          if (sheetMode) { renderNextAlarms(); renderAlarmPrayers(true); }
          updateAlarmsOnSub();
          toast(note, 3600);
        });
        return;
      }
      /* re-enabling after a today-mute: clear the mute flags so the alarm
         really rings again from now on */
      try {
        localStorage.removeItem('noor.alarm.offToday.' + p + '.' + todayKey());
        localStorage.removeItem('noor.alarm.offToday.' + p + '.' + dateKeyOf(new Date(Date.now() + 86400000)));
        /* clear any legacy padded twins from older builds */
        const pad = n => String(n).padStart(2, '0');
        const tm = new Date(Date.now() + 86400000);
        localStorage.removeItem('noor.alarm.offToday.' + p + '.' + (tm.getFullYear() + '-' + pad(tm.getMonth() + 1) + '-' + pad(tm.getDate())));
      } catch (e) {}
      if (inp.dataset.offToday) {
        delete inp.dataset.offToday;
        const row = inp.closest('.pray-row') || inp.parentNode;
        const track = row ? row.querySelector('.bigswitch') : null;
        if (track) track.classList.remove('off-today');
      }
      Store.set('alarm.' + p, e.target.checked);
      scheduleAllAlarms();
      /* v3.3.10: enabling an alarm asks for notification permission once
         (Android 13+) — the Dhuhr alarm "not ringing" report traced to
         notifications being denied: the adhan plays but the alarm banner
         and heads-up are suppressed, which looks exactly like "no alarm". */
      if (e.target.checked) { try { Bridge.askNotif(); } catch (e2) {} }
      if (sheetMode) { renderNextAlarms(); renderAlarmPrayers(true); }
      updateAlarmsOnSub();
      toast((e.target.checked ? 'Alarm on — ' : 'Alarm off — ') + (p === 'dhuhr' && new Date().getDay() === 5 ? "Jumu'ah" : P_META[p].name));
    };
  });
}
/* v2.0: has today's slot for prayer P already passed? (the 11pm-fajr
   case — muting "today" is pointless once the time is gone) */
function slotPassedToday(p) {
  try {
    const t = todayTimes();
    if (!t || !t[p] || isNaN(t[p])) return false;
    const nowH = new Date().getHours() + new Date().getMinutes() / 60;
    return t[p] <= nowH;   /* times are decimal HOURS */
  } catch (e) { return false; }
}
function todayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
/* v3.0: is the NEXT occurrence of prayer P muted (a today/tomorrow mute)?
   Returns 'today' | 'tomorrow' | null. Once the muted day is over the flag
   is simply never read again — the toggle comes back ON by itself. */
function mutedNextOccurrence(p) {
  try {
    const now = new Date();
    const t = todayTimes();
    const passed = !!(t && t[p] != null && !isNaN(t[p]) && t[p] <= now.getHours() + now.getMinutes() / 60);
    const tKey = todayKey();
    const tmKey = dateKeyOf(new Date(now.getTime() + 86400000));
    /* the NEXT occurrence: tomorrow's when today's slot passed, else today's.
       A flag on the NEXT day's key mutes it; a flag on TODAY's key when the
       slot passed ALSO mutes tomorrow (the "11pm fajr" store-target — the
       writer may have stored either form). */
    if (passed) {
      if (+Store.get('alarm.offToday.' + p + '.' + tmKey, 0)) return 'tomorrow';
      if (+Store.get('alarm.offToday.' + p + '.' + tKey, 0)) return 'tomorrow';
    } else {
      if (+Store.get('alarm.offToday.' + p + '.' + tKey, 0)) return 'today';
      if (+Store.get('alarm.offToday.' + p + '.' + tmKey, 0)) return 'today';
    }
    /* only PRE-DAY keys are stale garbage — never a today/tomorrow twin */
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf('noor.alarm.offToday.' + p + '.') === 0) {
        const day = k.slice(('noor.alarm.offToday.' + p + '.').length);
        if (day !== tKey && day !== tmKey) {
          try { localStorage.removeItem(k); } catch (e) {}
        }
      }
    }
  } catch (e) {}
  return null;
}
function dateKeyOf(d) {
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
/* v1.2: themed 2-choice modal for turning an alarm off */
function askAlarmOff(prayer, onAlways, onToday) {
  let veil = $('alarmoff-veil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'alarmoff-veil';
    veil.className = 'rv-veil';
    veil.innerHTML =
      '<div class="rv-card">' +
        '<div class="rv-title">Turn off the ' + '<span id="aof-name"></span>' + ' alarm?</div>' +
        '<div class="hint" id="aof-sub" style="margin:6px 0 14px"></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
          '<button class="sheet-btn" id="aof-today">Mute next ' + '<span id="aof-when"></span>' + ' only</button>' +
          '<button class="sheet-btn ghost" id="aof-always" style="background:var(--card2);color:var(--danger)">Turn off always</button>' +
          '<button class="sheet-btn ghost" id="aof-cancel" style="background:transparent;border:1px solid var(--line);color:var(--muted)">Keep it on</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(veil);
  }
  const name = P_META[prayer] ? P_META[prayer].name : prayer;
  veil.querySelector('#aof-name').textContent = name;
  /* v2.0: short and simple — the user asked for no paragraphs. If
     today's time already passed, "today" actually mutes the NEXT one. */
  const passed = slotPassedToday(prayer);
  const whenEl = veil.querySelector('#aof-when');
  if (whenEl) whenEl.textContent = passed ? 'one (tomorrow)' : '(today)';
  veil.querySelector('#aof-sub').textContent = passed
    ? 'Today\'s ' + name + ' already passed — mute the next one? Daily alarm stays on.'
    : 'One time only. Your daily alarm stays on.';
  veil.classList.add('show');
  const close = () => veil.classList.remove('show');
  veil.querySelector('#aof-today').onclick = () => { close(); onToday(); };
  veil.querySelector('#aof-always').onclick = () => { close(); onAlways(); };
  veil.querySelector('#aof-cancel').onclick = close;
  veil.onclick = ev => { if (ev.target === veil) close(); };
}
function updateAlarmsOnSub() {
  const n = ALARM_PRAYERS.filter(p => Store.get('alarm.' + p, true)).length;
  const el = $('alarms-on-sub'); if (el) el.textContent = n + ' of 5 on';
  checkExactAlarmBanner();
  checkBatteryRow();
  /* v3.3.10: the same sub line now carries the live permission/alarm state
     (exact alarms, notifications, battery optimization) so a silently
     broken adhan is VISIBLE in settings. */
  checkPermStatusRows();
}
/* v3.2.2 final: exact-alarm capability banner — only when the system toggle
   is OFF. Alarms still fire inexact (never lost), this is an accuracy hint. */
function checkExactAlarmBanner() {
  try {
    const row = $('exact-alarm-row'); if (!row) return;
    if (!Bridge.canExact()) {
      row.style.display = 'flex';
      const btn = $('btn-exact-alarm');
      if (btn) btn.onclick = () => { if (!Bridge.openExact()) toast('Open Settings → Alarms & notifications → Muslim Prayers → Allow exact alarms'); };
    } else row.style.display = 'none';
  } catch (e) {}
}
/* v3.3.0: aggressive OEMs (Xiaomi, Oppo, Vivo, Huawei…) kill background
   broadcasts unless the app is battery-optimization-exempt. One row, one
   tap, one system dialog — adhan then survives even force-stops. */
function checkBatteryRow() {
  try {
    const row = $('batt-optim-row'); if (!row) return;
    if (HAS_BRIDGE && NoorBridge.batteryExempted && !NoorBridge.batteryExempted()) {
      row.style.display = 'flex';
      const btn = $('btn-batt-optim');
      if (btn) btn.onclick = () => {
        try { NoorBridge.requestBatteryExemption(); } catch (e) {}
        toast('Allow "Don\'t optimize" in the dialog — alarms stay reliable');
      };
    } else row.style.display = 'none';
  } catch (e) {}
}
function renderNextAlarms() {
  const el = $('next-alarms-list'); if (!el) return;
  el.innerHTML = '';
  const now = new Date(); const rows = [];
  for (let slot = 0; slot < 2 && rows.length < 8; slot++) {
    const day = new Date(); day.setDate(day.getDate() + slot);
    const times = prayerTimesForDate(day, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
    ALARM_PRAYERS.forEach(p => {
      if (!Store.get('alarm.' + p, true)) return;
      /* v3.0: a today/tomorrow mute hides that one occurrence from the
         NEXT ALARMS preview too — it shows what will really ring. */
      if (mutedNextOccurrence(p) && ((mutedNextOccurrence(p) === 'today') === (day.toDateString() === now.toDateString()))) return;
      const dt = timeToDate(day, times[p]);
      if (dt.getTime() > now.getTime()) rows.push({ dt, name: p });
    });
  }
  rows.sort((a, b) => a.dt - b.dt);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  rows.slice(0, 8).forEach(r => {
    const d = document.createElement('div');
    d.className = 'next-alarm-row';
    const isToday = r.dt.toDateString() === now.toDateString();
    d.innerHTML = '<span class="na-day">' + (isToday ? 'Today' : days[r.dt.getDay()]) + '</span>' +
      '<span class="na-name">' + P_META[r.name].name + '</span>' +
      '<span class="na-time">' + String(r.dt.getHours()).padStart(2, '0') + ':' + String(r.dt.getMinutes()).padStart(2, '0') + '</span>';
    el.appendChild(d);
  });
  if (!rows.length) el.innerHTML = '<div class="hint" style="padding:8px 0">All alarms off</div>';
}
/* v3.2.2: the plan is written to native SharedPreferences through
   NoorBridge.saveSchedule (new in 3.2.2) so the native BootReceiver /
   AlarmScheduler can reschedule after reboot or app kill — previously this
   call silently did nothing because the bridge method didn't exist, which
   meant alarms could be lost when the app process died. */
/* v3.7.2 AUDIT FIX — the alarm honesty banner (Settings → Prayer Alarms).
   A web page cannot promise native alarms, and iOS limits web push to
   installed Home Screen web apps. This says exactly what happens on the
   CURRENT device instead of implying a closed tab can ring. */
function renderAlarmHonesty() {
  const el = $('alarm-honesty-text');
  if (!el) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let txt;
  if (HAS_BRIDGE) {
    txt = 'Android app: alarms are native exact alarms — they ring on time with the app closed, and survive reboots. Vendor battery savers (MIUI, EMUI…) can still delay them; the "Make alarms more reliable" row appears when that applies. Never rely on one alarm alone for Fajr.';
  } else if (ios && standalone) {
    txt = 'Installed on iPhone: iOS allows notifications for Home Screen web apps (iOS 16.4+), but background sound is limited and notifications may be delayed. For adhan that must always ring, keep a real alarm clock as backup.';
  } else if (ios) {
    txt = 'Safari tab on iPhone: the adhan sounds and the reminder banner appears while this page is open — iOS does not allow a browser tab to alarm in the background. Install it to your Home Screen (Share → Add to Home Screen) for notifications, and keep a real alarm clock for Fajr.';
  } else if (standalone) {
    txt = 'Installed web app: notifications work while the device is on and connected; sound follows the device\u2019s notification settings. A web app cannot make the same promise as a native alarm — keep a backup alarm for Fajr.';
  } else {
    txt = 'Browser tab: the adhan sounds and the banner appears only while this page stays open — a closed tab cannot ring. Keep the tab open, install the app (More → Install App) or use the Android APK for alarms that always ring.';
  }
  el.textContent = 'How alarms behave here: ' + txt;
}
function scheduleAllAlarms() {
  if (!locIsSet()) return;          // alarms only from a real (saved) location
  const plan = { d: {} };
  const now = Date.now();
  const day0 = new Date(); day0.setHours(0, 0, 0, 0);
  let count = 0;
  const reminder = +Store.get('remind', 0);
  const bayanDelay = +Store.get('bayan', 0);
  const bayanSel = Store.get('bayanAudio', 'bayan1');   // v3.2.2: which of the 2 bayans
  for (let k = 0; k < 7; k++) {
    const day = new Date(day0); day.setDate(day.getDate() + k);
    const times = prayerTimesForDate(day, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
    const dayPlan = {};
    ALARM_PRAYERS.forEach((p, i) => {
      /* v3.8.0 (F15): a polar day/night has no time for some prayers — no
         alarm can exist for a time that does not. Skip it, keep the plan
         honest, never arm a fake midnight alarm. */
      if (times[p] == null) { dayPlan['p' + i] = { on: false }; return; }
      const on = Store.get('alarm.' + p, true);
      /* v1.2: "mute for today" — a prayer muted today is skipped for
         TODAY'S slot only; tomorrow it rings again (the flag is stored
         per calendar day and never read again after that day ends).
         v3.0: the mute is checked for THE DAY being planned (k), not
         just today — an 11pm "mute tomorrow's Fajr" now really silences
         tomorrow's slot. */
      const dayKey = dateKeyOf(day);
      const mutedToday = !!Store.get('alarm.offToday.' + p + '.' + dayKey, 0);
      const dt = timeToDate(day, times[p]);
      if (on && !mutedToday && dt.getTime() > now) {
        dayPlan['p' + i] = { on: true, at: dt.getTime(), pr: p, s: adhanKey(), k: 0 };
        count++;
        /* v2.11 (reminder-timing find): a reminder X minutes BEFORE the
           prayer, re-armed when less than X minutes remain, landed in the
           PAST — an exact alarm set in the past fires IMMEDIATELY, so a
           settings change at 04:50 with reminder=30 rang the "prepare"
           chime at once for a 05:10 Fajr. A reminder whose moment already
           passed is simply not armed (the NEXT prayer gets its full
           window). Same guard for the after-salah reminder on the far
           side (k==1 bayan can only be in the future by construction,
           but the guard is free). */
        const remAt = dt.getTime() - reminder * 60000;
        if (reminder && remAt > now) dayPlan['r' + i] = { on: true, at: remAt, pr: p, s: 'remind', k: 1 };
        const bayAt = dt.getTime() + bayanDelay * 60000;
        if (bayanDelay && bayAt > now) dayPlan['b' + i] = { on: true, at: bayAt, pr: p + '-bayan', s: bayanSel, k: 1 };
      } else if (!on) dayPlan['p' + i] = { on: false };
    });
    plan.d['d' + k] = dayPlan;
  }
  /* v2.23: the DHIKR reminder plan — {on,min,d:{dayIndex:[fireAt,...]}}.
     Fire time = prayer time + delay minutes; only future slots arm. The
     native BootReceiver turns each into a k=6 notification alarm (its own
     6000+ codes) — a notification only, so it can never touch the player. */
  try {
    const dhOn = +Store.get('dhikr.remind', 0);
    const dhMin = Math.max(0, +Store.get('dhikr.minutes', 15));
    const dhPlan = { on: dhOn ? 1 : 0, min: dhMin, d: {} };
    if (dhOn) {
      for (let k = 0; k < 7; k++) {
        const day = new Date(day0); day.setDate(day.getDate() + k);
        const times = prayerTimesForDate(day, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
        const slots = [];
        ALARM_PRAYERS.forEach((p, i) => {
          const dt = timeToDate(day, times[p]);
          const at = dt.getTime() + dhMin * 60000;
          if (at > now) slots.push(at);      /* slot index i = prayer index */
          else slots.push(0);
        });
        dhPlan.d[String(k)] = slots;
      }
    }
    plan.dh = dhPlan;
  } catch (e) {}
  Store.set('schedule', plan);
  try { localStorage.setItem('noor.schedule.v', String(now)); } catch (e) {}
  // push to native (bridge method exists in v3.2.2 native layer)
  if (HAS_BRIDGE && NoorBridge.saveSchedule) { try { NoorBridge.saveSchedule(JSON.stringify(plan)); } catch (e) {} }
  /* v3.3.0: NO in-page timers anymore. The native exact alarms fire whether
     the app is open or closed; when the app is open, AlarmReceiver shows
     this overlay through window.azanFired. The old setTimeout layer fired a
     SECOND overlay + a second (broken) audio at the same moment. */
  const be = $('batt-alarms'); if (be) be.textContent = count;
  /* v3.5.0: the home-screen widget payload — the SAME times this planner
     already computed, pushed ONLY when the user turned the widget on in
     Settings (otherwise the receiver is disabled and no alarm exists). The
     widget re-renders from it and arms ONE exact alarm at the next prayer
     transition (updatePeriodMillis=0 — no periodic work, ever). */
  try { pushWidgetPayload(); } catch (e) {}
}

/* ============ v3.5.0: the home-screen widget payload ============ */
/* Builds {next:{name,at}, cols:[{n,s,i,a} x6], notice} from today's times
   + the iqamah offsets + the active-prayer clock, and pushes it through
   the bridge. Called from scheduleAllAlarms (every re-plan) — the single
   funnel where times change. */
function widgetIqamahOffsets() {
  /* iqamah = start + offset (minutes). Defaults match common practice:
   Fajr 20, Zuhr 15, Asr 15, Maghrib 5, Isha 10. Sunrise has no iqamah. */
  try {
    const raw = Store.get('iqamah', '');
    if (raw) {
      const o = {};
      raw.split(',').forEach(kv => {
        const [k, v] = kv.split('=');
        if (k && v !== undefined && !isNaN(+v)) o[k.trim()] = Math.max(0, Math.min(90, +v));
      });
      return o;
    }
  } catch (e) {}
  return { fajr: 20, zuhr: 15, asr: 15, maghrib: 5, isha: 10 };
}
function pushWidgetPayload() {
  if (!widgetAnyOn()) return;   // the Settings gate: every widget off → nothing
  const tt = todayTimes();
  if (!tt) return;
  const offs = widgetIqamahOffsets();
  /* the offset key 'zuhr' is accepted for compatibility; the times are keyed 'dhuhr' */
  const offsFor = p => (p === 'dhuhr' ? (offs.dhuhr !== undefined ? offs.dhuhr : offs.zuhr) : offs[p]);
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  const nowMin = nowH * 60;
  /* v1.1 FIX: the column list used the key 'zuhr' while the times are keyed
     'dhuhr' — tt['zuhr'] is undefined, so the widget's Zuhr column always
     showed '—' with no iqamah time. */
  const ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const NICE = { fajr: 'Fajr', sunrise: 'Shurooq', dhuhr: 'Zuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  let nextName = 'Fajr (tomorrow)', nextAt = null;
  const cols = [];
  ORDER.forEach(p => {
    if (tt[p] == null) { cols.push({ n: NICE[p], s: '—', i: null, a: false, m: null }); return; }
    cols.push({
      n: NICE[p],
      s: fmtTime(tt[p]),
      i: (p !== 'sunrise' && offsFor(p) !== undefined) ? fmtTime(tt[p] + offsFor(p) / 60) : null,
      a: false,
      m: Math.round(tt[p] * 60)          // minutes after midnight — the widget re-highlights on its own clock
    });
    if (p !== 'sunrise' && tt[p] > nowH && nextAt == null) { nextName = NICE[p]; nextAt = timeToDate(new Date(), tt[p]).getTime(); }
  });
  /* the active prayer = the last PRAYER whose time has come (sunrise is not one) */
  for (let k = ORDER.length - 1; k >= 0; k--) {
    if (ORDER[k] === 'sunrise') continue;
    if (cols[k].m != null && nowMin >= cols[k].m) { cols[k].a = true; break; }
  }
  if (nextAt == null) {   // past Isha → tomorrow's Fajr
    const tm = new Date(); tm.setDate(tm.getDate() + 1);
    const t2 = prayerTimesForDate(tm, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
    if (t2 && t2.fajr != null) { nextName = 'Fajr (tomorrow)'; nextAt = timeToDate(tm, t2.fajr).getTime(); }
  }
  const notice = (Store.get('notice', '') || '').slice(0, 90) || null;
  /* v1.1: what the Quran widget needs to start the recitation natively
     v2.13.1: fs:/everyayah: values are not widget-startable editions —
     the widget falls back to the default voice for its own Play. */
  const rsel = $('q-reciter');
  const rec = (rsel && RECITERS[rsel.value] && !RECITERS[rsel.value].translation) ? RECITERS[rsel.value] : RECITERS.alafasy;
  const mode = listenMode();
  const sur = (window.QURAN || []).find(s => s.n === +($('q-surah') ? $('q-surah').value : 1)) || { n: 1, name: 'Al-Fatihah' };
  const quran = {
    ed: rec.id, br: rec.br || 128, surah: sur.n, name: rec.name,
    mode: Store.get('quran.mode', 'ar'), tr: mode.tr || '', trBr: mode.tr ? ((TR_VOICES[mode.tr] || {}).br || 128) : 0,
    /* v3.0 FIX (user report: "widget play/pause not changing"): the
       payload's playing flag only tracked the PAGE's players. When the
       native service plays (widget Play, notification, screen-off), the
       page never knew — the widget kept ▶ while audio ran. Native state
       (quranNativeState pushes it live) is now part of the truth. */
    playing: !!(khState && khState.on)
      ? false
      : !!(quranNativeActive ? quranPlaying : (quranAudio && !quranAudio.paused)),
    /* v1.3: what is sounding, for the widget's sub line ("Surah X · playing").
       A khutbah is NOT the Quran — say khutbah, never a surah name. */
    playingWhat: (khState && khState.on)
      ? (khState.title + ' · khutbah')
      : ((quranNativeActive || (quranAudio && !quranAudio.paused)) ? ('Surah ' + (sur.name || '') + ' · playing') : ''),
    /* v1.4: the CURRENT ayah, for the widget's live "playing ayah N" line */
    ayah: (khState && khState.on) ? 0 : (currentAyah || 0),
    /* v2.0: the verse TEXT — the widget shows what is being played */
    text: (khState && khState.on) ? '' : currentAyahText()
  };
  /* v1.3: mark the next-up column so the widget highlights it (the
     user: the times widget shows all five but not which is next). */
  /* v2.1 FIX (found by the suite crossing into the Dhuhr window): the
     old matcher walked P_META by the keys ['fajr','shurooq','ZUHR',…]
     but P_META has DHUHR — P_META.zuhr was undefined, and for
     nextName='Zuhr' NO key matched, so NO column was ever marked
     whenever Dhuhr was the next prayer (most of every morning). Match
     the COLUMN names directly — they are what the widget displays. */
  let nextIdx = -1;
  if (nextAt) {
    const want = (nextName || '').toLowerCase().replace(/\s*\(tomorrow\)\s*$/, '');
    const names = cols.map(c => (c.n || '').toLowerCase());
    nextIdx = names.indexOf(want);
    if (nextIdx < 0 && want === 'fajr') nextIdx = 0;   /* tomorrow's Fajr → the Fajr column */
  }
  cols.forEach((c, i) => { c.x = i === nextIdx; });
  Bridge.widgetPayload(JSON.stringify({
    next: { name: nextName, at: nextAt || 0 }, cols, notice,
    city: Loc.city || '', method: METHODS[Store.get('method', 'MWL')].name,
    quran
  }));
}
function countScheduled() {
  try {
    const plan = Store.get('schedule', { d: {} });
    let n = 0;
    for (const dk in plan.d) { const day = plan.d[dk]; for (const k in day) if (day[k].on) n++; }
    return n;
  } catch (e) { return 0; }
}

/* ============ full-screen alarm overlay ============ */
/* v3.3.0: the overlay is PURELY VISUAL. All adhan audio is owned by the
   native layer (AdhanService / AzanAlertActivity) — the WebView <audio>
   path was unreliable on file:// pages and caused the silent-adhan bug.
   Snooze is a real native exact alarm now (works with the app closed);
   the old in-page setTimeout is gone. */
let alarmPrayer = null, alarmSound = 'makkah', alarmIsTest = false;
/* v3.2: per-prayer reminder lines with their references — the sleeping
   line belongs to Fajr only. Mirrors AzanAlertActivity.prayerMessage. */
const ALARM_MESSAGES = {
  'Fajr':      ['Prayer is better than sleep — rise and head to the mosque', 'Quran 17:78 · the recitation of dawn is witnessed'],
  'Zuhr':      ['The midday prayer — a pause in your work to remember Allah', 'Quran 13:28 · in the remembrance of Allah do hearts find rest'],
  "Jumu'ah":   ['Leave off trade when the call is made — hurry to the remembrance of Allah', 'Quran 62:9–62:10'],
  'Asr':       ['Guard the middle prayer — leave what you are doing and stand for Asr', 'Quran 2:238 · guard the prayers, especially the middle prayer'],
  'Maghrib':   ['The day is done — break your fast if fasting, then pray Maghrib', 'Quran 50:39 · glorify your Lord at sunset'],
  'Isha':      ['The night prayer — the last chance of the day to stand before Allah', 'Muslim 657 · the most virtuous prayer after the obligatory is the night prayer']
};
function alarmMessage(name) {
  const m = ALARM_MESSAGES[name];
  return m ? m[0] : 'It is time for ' + name + ' — head to the mosque';
}
function alarmReference(name) {
  const m = ALARM_MESSAGES[name];
  return m ? m[1] : 'Follow your local mosque\'s jamat times';
}
function showAlarm(name, timeStr, sound, isReminder, isTest, testLabel) {
  /* v2.0: a TEST now renders EXACTLY the real next-prayer alarm — same
     name, message, reference — with a small TEST tag above (user
     request). Snooze / Turn-off stay hidden in test mode so a preview
     can never schedule or disable anything. */
  alarmIsTest = !!isTest;
  /* v2.1 FIX (found by aggressive testing): this was a DANGLING ELSE —
     the `else` bound to the inner `if (P_META[p].name === name)`, not to
     `if (!alarmIsTest)`. Parsed as written, a TEST preview NEVER set
     alarmPrayer (the whole statement was skipped), so the banner's
     Snooze / Turn-off fell back to defaults instead of the previewed
     prayer. Both modes now resolve the prayer key the same way. */
  alarmPrayer = null;
  for (const p of ALARM_PRAYERS) if (P_META[p].name === name) alarmPrayer = p;
  alarmSound = sound || adhanKey();
  const ov = $('alarm-overlay');
  const tag = $('al-test');
  if (tag) {
    if (alarmIsTest) {
      tag.textContent = testLabel || 'TEST';
      tag.style.display = 'inline-block';
    } else {
      tag.style.display = 'none';
    }
  }
  /* v2.9: kind==1 is the AFTER-SALAH reminder (it used to read as a
     "before prayer" nudge): the banner now says what is really playing. */
  $('al-name').textContent = isReminder ? (window.__azanKind === 1 ? 'After-salah reminder' : name + ' soon') : name;
  $('al-time').textContent = timeStr + (isReminder ? (window.__azanKind === 1 ? ' — after ' + name : ' — reminder') : '');
  /* v3.2 (user report): each prayer gets its own reminder with a real
     reference, mirrored from the native alert screen. */
  $('al-msg').textContent = isReminder
    ? (window.__azanKind === 1
        ? 'The reminder is playing — Stop closes it, volume keys stop it too.'
        : 'Prepare for ' + name + ' — the prayer is about to begin.')
    : alarmMessage(name);
  const alRef = $('al-ref');
  if (alRef) alRef.textContent = isReminder ? '' : alarmReference(name);
  const alDisc = $('al-disc');
  if (alDisc) alDisc.textContent = alarmIsTest
    ? 'This is exactly how the real ' + name + ' alarm will look and sound. It rings automatically at prayer time.'
    : 'Follow your local mosque\'s jamat times — when in doubt, consult your imam.';
  $('al-off-name').textContent = alarmPrayer ? P_META[alarmPrayer].name : 'this prayer';
  /* v2.1: a TEST preview shows the SAME buttons as the real alarm (the
     user tests to see exactly what appears when time comes). The native
     test alarm handles its own snooze/mute natively; this banner's test
     path is only the browser fallback, where snooze/mute run through the
     webapp's own logic below. */
  const sn = $('al-snooze'), off = $('al-off');
  if (sn) sn.style.display = '';
  if (off) off.style.display = '';
  ov.classList.add('show');
  /* V36 (volume keys): tell the NATIVE layer the in-app alarm overlay is
     up — MainActivity then consumes volume presses for dismissal (the
     main function) and passes them to the system the rest of the time,
     so the volume keys always control the volume while you listen. */
  try { if (typeof NoorBridge !== 'undefined' && NoorBridge.setAlarmOverlay) NoorBridge.setAlarmOverlay(true); } catch (e) {}
}
window.azanFired = function (pr, s, kind, isTest, testLabel) {
  window.__azanKind = kind;   /* v2.9: 1 = after-salah reminder banner wording */
  const meta = P_META[pr] || { name: 'Prayer' };
  const d = new Date();
  const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  /* v3.3.10: Friday midday = Jumu'ah on the ringing overlay too.
     v2.1: the test flag + label travel from the native side (a TEST
     snooze re-ring with the app open shows the banner WITH its tag). */
  const name = (pr === 'dhuhr' && d.getDay() === 5) ? "Jumu'ah" : meta.name;
  showAlarm(name, t, s, kind === 1, !!isTest, testLabel);
};
/* v2.0: the adhan ENDED (finished by itself, stopped from the native
   screen, notification, or volume keys) — the in-app banner closes
   itself. No stale "ringing" UI when nothing is playing. */
window.adhanEnded = function () {
  const ov = $('alarm-overlay');
  if (ov && ov.classList.contains('show')) ov.classList.remove('show');
  /* V36: the overlay is down — the native layer goes back to passing
     volume keys to the system (normal volume control). */
  try { if (typeof NoorBridge !== 'undefined' && NoorBridge.setAlarmOverlay) NoorBridge.setAlarmOverlay(false); } catch (e) {}
};
/* v2.8 (user report: "when the adhan is playing everything should stop,
   especially within the app"): the native adhan service calls this the
   moment it starts — every sound the WEBAPP owns stops at once (the
   Quran fallback Audio element, khutbah/bayan audio, network previews,
   TTS chains). The native QuranService is stopped natively in the same
   breath; this clears everything that lives on the page side. */
window.noorAdhanStarted = function () {
  /* v2.10: the same universal stop every player start uses */
  stopAllAudio();
};
function hideAlarm() {
  Bridge.stopAdhan();
  $('alarm-overlay').classList.remove('show');
  /* V36: overlay down → the native layer passes volume keys back to the
     system (normal volume control). */
  try { if (typeof NoorBridge !== 'undefined' && NoorBridge.setAlarmOverlay) NoorBridge.setAlarmOverlay(false); } catch (e) {}
}
/* v2.0 — THE "opened the app and cannot see how to stop it" FIX: poll
   the native side every 2s while the app is visible. If an adhan is
   ringing (the service is alive) and our banner is NOT up, show it. So
   however the alarm started — screen off, lock screen, notification,
   before the app was opened — opening the app ALWAYS shows the stop /
   snooze controls within 2 seconds. */
let adhanPollTimer = null;
function adhanActivePoll() {
  if (adhanPollTimer) return;
  adhanPollTimer = setInterval(() => {
    try {
      if (document.hidden) return;
      const ov = $('alarm-overlay');
      if (ov && ov.classList.contains('show')) return;
      if (typeof Bridge !== 'undefined' && Bridge.adhanActive && Bridge.adhanActive()) {
        /* v2.1 FIX (found by the new alarm tests): adhanInfo() returns a
           JSON STRING (the bridge passes it through raw) — the poll read
           .pr off it directly, so the banner always said "Prayer". Parse
           it; a test ring (info.test) is skipped below. */
        let info = (Bridge.adhanInfo && Bridge.adhanInfo()) || {};
        if (typeof info === 'string') { try { info = JSON.parse(info) || {}; } catch (e) { info = {}; } }
        /* v2.1: a TEST rings on the NATIVE full-screen alarm only — the
           poll must not raise the in-app banner behind it (that was the
           double-popup bug returning through the back door). */
        if (info.test) return;
        const meta = P_META[info.pr] || { name: 'Prayer' };
        const d = new Date();
        const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
        const name = (info.pr === 'dhuhr' && d.getDay() === 5) ? "Jumu'ah" : meta.name;
        showAlarm(name, t, info.s || adhanKey(), info.kind === 1);
      }
    } catch (e) {}
  }, 2000);
}
/* v3.0 (user report: "volume buttons do not stop the alarm"): while the
   alarm overlay is up, ANY volume key (or the mute/play-pause media keys)
   stops the adhan and dismisses it — the same behaviour as the native
   full-screen alert. The keys are consumed so the ring volume does not
   jump. Installed once, active only while the overlay is shown. */
let alarmKeysBound = false;
function bindAlarmVolumeKeys() {
  if (alarmKeysBound) return;
  alarmKeysBound = true;
  const HIDE = () => { if ($('alarm-overlay') && $('alarm-overlay').classList.contains('show')) hideAlarm(); };
  document.addEventListener('keydown', ev => {
    const ov = $('alarm-overlay');
    if (!ov || !ov.classList.contains('show')) return;
    /* volume up/down/mute + media pause/stop/play-pause */
    if (ev.key === 'VolumeUp' || ev.key === 'VolumeDown' || ev.key === 'AudioVolumeDown' || ev.key === 'AudioVolumeUp' ||
        ev.key === 'MediaPause' || ev.key === 'MediaStop' || ev.key === 'MediaPlayPause' || ev.code === 'VolumeUp' || ev.code === 'VolumeDown' || ev.code === 'MediaPause' || ev.code === 'KeyM') {
      ev.preventDefault();
      ev.stopPropagation();
      HIDE();
    }
  }, true);
  /* the hardware volume keys on Android WebViews surface as keyevent
     callbacks — the native MainActivity.dispatchKeyEvent evaluates THIS
     function on every volume/media key press. V34: it returns TRUE only
     when it really dismissed the alarm — the native layer then lets the
     key through to the system, so the volume buttons CHANGE THE VOLUME
     while listening (the old always-true answer ate every volume press
     app-wide: no volume change anywhere, ever). */
  window.__alarmVolumeKey = function () {
    const ov = $('alarm-overlay');
    if (ov && ov.classList.contains('show')) { HIDE(); return true; }
    return false;   /* not ours → the system adjusts the volume */
  };
}
function initAlarmOverlay() {
  $('al-stop').onclick = hideAlarm;
  bindAlarmVolumeKeys();   /* v3.0: volume keys dismiss the alarm overlay */
  adhanActivePoll();       /* v2.0: the banner appears whenever an adhan is ringing */
  $('al-snooze').onclick = () => {
    /* v2.1: a test preview SNOOZES FOR REAL (10 min) — exactly what the
       real alarm does — so the user sees the whole flow. The re-ring
       carries the TEST label so it stays recognizable as a preview. */
    const p = alarmPrayer, s = alarmSound;
    /* v2.5: call the native snooze FIRST — it stops the sound AND arms the
       re-ring in one atomic step. hideAlarm() used to run first, and its
       stopAdhan → AZAN_DISMISS path now cancels pending snoozes (the
       Snooze-then-Stop fix), which raced this newly-armed one away. */
    if (HAS_BRIDGE && NoorBridge.snoozeAdhan) {
      /* v2.9: a REMINDER banner snoozes as the reminder (kind 1), an adhan
         banner as the adhan — the re-ring 10 minutes later is exactly what
         the user silenced, never a wrong-sound surprise. */
      const kk = window.__azanKind === 1 ? 1 : 0;
      try { (kk === 1 && NoorBridge.snoozeKind) ? NoorBridge.snoozeKind(p || 'fajr', s || adhanKey(), 10, 1) : NoorBridge.snoozeAdhan(p || 'fajr', s || adhanKey(), 10); } catch (e) {}
      $('alarm-overlay').classList.remove('show');
      /* V36: overlay down → volume keys return to the system */
      try { if (NoorBridge.setAlarmOverlay) NoorBridge.setAlarmOverlay(false); } catch (e) {}
      toast('Snoozed — rings again in 10 minutes');
    } else {
      hideAlarm();
      toast('Snoozed 10 minutes');
      setTimeout(() => { const d = new Date();
        const rk = adhanKey();
        showAlarm(p ? P_META[p].name : 'Prayer', String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), rk);
        /* v3.8.1: the web snooze RE-RING now plays the adhan again too —
           it used to come back silent (banner only) on the web build. */
        try { if (window.__playWebAdhan) window.__playWebAdhan(rk); } catch (e) {}
      }, 10 * 60000);
    }
  };
  $('al-off').onclick = () => {
    /* v2.1: a test preview can REALLY turn off today's remaining alarm
       for that prayer — same action as the real alarm. */
    const p = alarmPrayer;
    if (!p) { hideAlarm(); return; }
    /* v3.0 (user report): "Turn off today" must NOT kill the daily
       alarm. It mutes the NEXT occurrence of THIS prayer only (today's,
       or tomorrow's when today's already passed — the alarm ringing now
       IS today's, so it is today we mute) and the toggle shows OFF with
       "back on automatically", flipping ON again once the day is over. */
    const key = todayKey();
    Store.set('alarm.offToday.' + p + '.' + key, 1);
    if (HAS_BRIDGE && NoorBridge.muteToday) { try { NoorBridge.muteToday(p); } catch (e) {} }
    hideAlarm();
    scheduleAllAlarms();
    toast(P_META[p].name + ' off for today — back on automatically');
    updateAlarmsOnSub();
  };
}
/* ============ bayan (after-salah reminder) ============ */
/* v3.2.2: TWO bundled bayans the user can pick between, each previewable
   in Settings BEFORE selecting. Selected bayan is used for the automatic
   after-salah playback. Both are English reminders on the importance of
   salah by well-known speakers, bundled offline. */
/* v3.3.4: six after-salah reminders. The two original lectures plus four
   VERIFIED Quran-verse reminders — the exact verse recitations were
   downloaded from the same audio CDN the Quran page streams from
   (each file probed: real mp3, correct duration), so every option plays
   actual audio, including the native alarm-time path. */
const BAYANS = [
  /* ---- bundled audio reminders (offline mp3) ---- */
  /* v2.10 (user request: "in after salah reminder keep like before only
     — search button is perfect, remove other stuff"): the sheet is back
     to the BEFORE state — the six bundled AUDIO reminders only, with the
     search box. The v2.8 spoken tts_* entries are gone from the list. */
  { key: 'bayan1', lang: 'audio', name: 'Lecture — Importance of Salah', sub: 'English lecture — why prayer comes before everything' },
  { key: 'bayan2', lang: 'audio', name: 'Lecture — Leave the Haraam for His Sake', sub: 'English lecture — He replaces it with better' },
  { key: 'verse_2_153', lang: 'audio', name: 'Recitation — Patience & Prayer 2:153', sub: '"Seek help through patience and prayer" (Al-Baqarah 153)' },
  { key: 'verse_2_238', lang: 'audio', name: 'Recitation — Guard the Prayers 2:238', sub: '"Maintain with care the prayers" (Al-Baqarah 238)' },
  { key: 'verse_4_103', lang: 'audio', name: 'Recitation — Prayer at Fixed Times 4:103', sub: '"Prayer has been decreed at specified times" (An-Nisa 103)' },
  { key: 'verse_13_28', lang: 'audio', name: 'Recitation — Hearts Find Rest 13:28', sub: '"In the remembrance of Allah hearts find rest" (Ar-Ra\'d 28)' }
];

/* v2.10: BAYAN_TTS_TEXTS removed — the after-salah sheet is back to
   the BEFORE state (six bundled audio reminders + the search box).
   A reminder selection stored by v2.8/v2.9 as tts_* is migrated in
   bayanKey() below; AdhanService still speaks such a key natively if an
   old stored schedule still carries one, so no old alarm ever goes
   silent. */

let bayanAudio = null;
function bayanKey() {
  const k = Store.get('bayanAudio', 'bayan1');
  /* v2.10: the sheet is audio-only again — a spoken tts_* selection from
     v2.8/v2.9 (no longer offered) falls back to the default lecture and
     the stored choice is rewritten once, so the schedule re-arms with a
     real bundled audio file. */
  if (k && BAYANS.some(x => x.key === k)) return k;
  Store.set('bayanAudio', 'bayan1');
  return 'bayan1';
}
function playBayan(key) {
  try {
    const k = key || bayanKey();
    /* v2.10: audio reminders only (the sheet's BEFORE state). A tts_* key
       can still arrive from a schedule stored by v2.8/v2.9 — it resolves
       through BAYANS' absence to bayanKey()'s migration, and AdhanService
       still SPEAKS such a key natively at alarm time (its own table), so
       nothing goes silent. In-app, every entry plays its bundled mp3. */
    if (k.indexOf('tts_') === 0) { playBayan(bayanKey()); return; }
    stopAllAudio('bayan');
    /* v3.2.3: native bridge first — file:// WebViews cannot open ../adhan
       paths, which was exactly why previews never played. The alarm-time
       playback (AdhanService, native) was always fine; only previews broke. */
    if (Bridge.previewStart(k)) {
      window.__BAYAN_PLAYING__ = true;
      const b = BAYANS.find(x => x.key === k);
      toast((b ? b.name : 'Reminder') + ' — playing');
      return;
    }
    /* v2.44 WEB-FIX: root-relative (the website layout); the APK path is
       the native bridge branch above. */
    bayanAudio = new Audio('adhan/' + k + '.mp3');
    bayanAudio.onended = () => stopBayan();
    bayanAudio.play().catch(() => toast('Could not play reminder audio'));
    const b = BAYANS.find(x => x.key === k);
    toast((b ? b.name : 'Reminder') + ' — playing');
    window.__BAYAN_PLAYING__ = true;
  } catch (e) {}
}
function stopBayan() {
  Bridge.previewStop();
  try { ttsStop(); } catch (e) {}   /* v2.8: a spoken reminder stops here too */
  if (bayanAudio) { try { bayanAudio.pause(); } catch (e) {} bayanAudio = null; }
  window.__BAYAN_PLAYING__ = false;
}
function openBayanSheet() {
  /* v2.10 (user request: "in after salah reminder keep like before only —
     search button is perfect, remove other stuff"): back to the BEFORE
     sheet — the six bundled AUDIO reminders with Listen-first / Use-this,
     the search box (which the user called perfect), and that is all. No
     language badges, no spoken-reminder rows, no category text. */
  openSheet('After-salah reminder', 'Choose which reminder plays after prayer — every one works offline');
  const b = $('sheet-body');
  b.innerHTML = '';
  const search = document.createElement('div');
  search.style.cssText = 'margin:2px 0 10px';
  search.innerHTML = '<input id="bayan-search" type="text" placeholder="Search reminders — try: lecture, kursi, prayer…" ' +
    'style="width:100%;border:1px solid var(--line);border-radius:10px;padding:11px 12px;font-family:inherit;font-size:14px;background:var(--card2);color:var(--text)">';
  b.appendChild(search);
  const listHost = document.createElement('div');
  b.appendChild(listHost);
  const chosen = bayanKey();
  const renderList = (q) => {
    const query = String(q || '').trim().toLowerCase();
    listHost.innerHTML = '';
    const shown = BAYANS.filter(x => {
      if (!query) return true;
      return (x.name + ' ' + x.sub).toLowerCase().indexOf(query) >= 0;
    });
    if (!shown.length) {
      listHost.innerHTML = '<div class="hint" style="padding:12px 0">No reminder matches — clear the search to see all ' + BAYANS.length + '.</div>';
      return;
    }
    shown.forEach(x => {
      const row = document.createElement('div');
      row.className = 'li-main'; row.style.cursor = 'default';
      row.innerHTML = '<div class="li-title">' + esc(x.name) + (x.key === chosen ? ' <span class="badge">SELECTED</span>' : '') + '</div>' +
        '<div class="li-sub">' + esc(x.sub) + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:10px">' +
        '<button class="sheet-btn ghost" data-prev="' + x.key + '" style="flex:1;margin:0;padding:10px">Listen first</button>' +
        '<button class="sheet-btn" data-sel="' + x.key + '" style="flex:1;margin:0;padding:10px">' + (x.key === chosen ? 'Selected' : 'Use this') + '</button></div>';
      listHost.appendChild(row);
    });
    listHost.querySelectorAll('[data-prev]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.prev;
        if (window.__BAYAN_PLAYING__ && (bayanAudio || Preview.key === k)) {
          stopBayan(); Preview.stop(); btn.textContent = 'Listen first'; return;
        }
        Preview.start(k, btn); window.__BAYAN_PLAYING__ = true;
      };
    });
    listHost.querySelectorAll('[data-sel]').forEach(btn => {
      btn.onclick = () => {
        Store.set('bayanAudio', btn.dataset.sel);
        /* v3.3.3: keep the "Reminder lecture" row's sub in sync */
        const bas = $('bayan-audio-sub');
        if (bas) bas.textContent = (BAYANS.find(y => y.key === btn.dataset.sel) || {}).name || '';
        scheduleAllAlarms();
        closeSheet();
        openBayanSheet();   // re-render with new SELECTED badge
        toast('Reminder selected: ' + (BAYANS.find(y => y.key === btn.dataset.sel) || {}).name);
      };
    });
  };
  renderList('');
  const inp = $('bayan-search');
  if (inp) { inp.oninput = () => renderList(inp.value); }
  const note = document.createElement('div');
  note.className = 'hint'; note.style.padding = '12px 0 0';
  note.textContent = 'The reminder plays a few minutes after the adhan. All six are bundled in the app and work offline.';
  b.appendChild(note);
}
// native callback: play/stop bayan from the AlarmReceiver path
window.playBayan = playBayan;
window.stopBayan = stopBayan;

/* ============ prohibited info sheet ============ */
function openProhibitedInfo() {
  openSheet('Prohibited prayer times', locIsSet() ? ('At your location today — ' + (Loc.city || 'your area')) : 'Set your location first');
  const b = $('sheet-body');
  const tt = todayTimes();
  if (!tt || !locIsSet()) {   // v3.2.3: never Makkah-labeled windows
    b.innerHTML = '<div class="hint" style="padding:10px 0">Prayer windows are calculated from your position. Set your city or use GPS first — the page will fill in automatically.</div>';
    return;
  }
  const windows = prohibitedWindows(tt);
  const nowH = new Date().getHours() + new Date().getMinutes() / 60;
  const info = [
    { key: 'sunrise', name: 'While the sun rises', why: 'No voluntary prayers while the disc of the sun is still rising. The window shown is sunrise to ~25 minutes after — the practical approximation used by AlAdhan-style apps.' },
    { key: 'zawal', name: 'At midday (zawal)', why: 'When the sun reaches its zenith before declining — the moment Dhuhr enters. Approximated here as ~10 minutes before to ~15 minutes after calculated Dhuhr.' },
    { key: 'sunset', name: 'As the sun sets', why: 'When the sun turns pale before setting, voluntary prayers are disliked until it has fully set (Maghrib enters). Approximated as ~20 minutes before Maghrib.' }
  ];
  b.innerHTML = '';
  info.forEach(dl => {
    const w = windows.find(x => x.key === dl.key);
    const active = w && nowH >= w.s && nowH < w.e;
    const li = document.createElement('div');
    li.className = 'li-main';
    li.innerHTML = '<div class="li-title">' + dl.name + (active ? ' <span class="badge red">NOW</span>' : '') + '</div>' +
      '<div class="li-sub"><b>' + (w ? fmtTime(w.s) + ' – ' + fmtTime(w.e) : '--:--') + '</b> today at your location</div>' +
      '<div class="li-sub">' + dl.why + '</div>' +
      '<div class="li-sub" style="color:var(--accent)">Sahih Muslim 831; Abu Dawud 417</div>';
    b.appendChild(li);
  });
  const note = document.createElement('div');
  note.className = 'hint'; note.style.padding = '14px 0 4px';
  note.innerHTML = sawify('These three windows come from the Prophet ﷺ: «There are three times at which prayers are forbidden…» (Sahih Muslim 831; Abu Dawud 417). <b>Missed fard and make-up prayers are the exception</b>. The minute boundaries are approximations — your mosque may differ. <b>Please consult your local imam</b> for the practice in your area.');
  b.appendChild(note);
}

/* ============ v3.3.6: legal documents (Settings → About & Legal) ============
   Reader over the sheet system. The Privacy Policy builds itself from the
   global sections + ONE regional annex — the pill row lets the user read any
   jurisdiction's annex, and the phone's time zone picks the default
   (legal.js auto-detection). */
function buildPrivacyDoc(region) {
  const r = (LEGAL.privacyRegions[region]) ? LEGAL.privacyRegions[region] : null;
  const pills = Object.keys(LEGAL.privacyRegions).map(k =>
    '<span class="lg-pill' + (r && k === region ? ' on' : '') + '" data-region="' + k + '">' +
    LEGAL.privacyRegions[k].label + '</span>').join('');
  const autoLabel = (LEGAL.privacyRegions[LEGAL.autoRegion] || {}).label || 'global baseline';
  return LEGAL.privacyIntro + LEGAL.privacyGlobal +
    '<div class="lg-pills-wrap"><div class="lg-pill-row">' + pills + '</div>' +
    '<div class="hint" style="margin:6px 0 2px">Showing: <b>' + (r ? r.label : 'global baseline') +
    '</b> · your region: ' + autoLabel + '</div></div>' +
    (r ? r.html
       : '<p class="hint">Global sections above apply everywhere; tap a region pill above for your region\'s annex.</p>');
}
/* v1.1: the legal entry — every .legal-row[data-legal] (Settings hub AND
   the About page) opens the same full page through ONE delegated handler,
   reachable by keyboard too. v1.0 bound three ids twice (the sheet reader
   ran last and won), so the rows opened a cramped bottom sheet. */
const LEGAL_TITLES = { terms: 'Terms of Use', privacy: 'Privacy Policy', credits: 'Credits & Data Sources' };
let legalFrom = 'settings';
function renderLegalMeta() {
  try {
    if (typeof LEGAL === 'undefined') return;
    document.querySelectorAll('[data-app-version]').forEach(el => { el.textContent = 'v' + appVersion(); });
    document.querySelectorAll('.legal-updated').forEach(el => { el.textContent = LEGAL.updated; });
  } catch (e) {}
}
function initLegal() {
  try {
    if (typeof LEGAL === 'undefined') return;
    const rowOf = ev => {
      const t = ev.target;
      return (t && t.closest) ? t.closest('.legal-row[data-legal]') : null;
    };
    document.addEventListener('click', ev => {
      const r = rowOf(ev);
      if (r) openLegalPage(r.dataset.legal);
    });
    document.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      if (ev.target && ev.target.tagName === 'BUTTON') return;   // a real button fires its own click
      const r = rowOf(ev);
      if (r) { ev.preventDefault(); openLegalPage(r.dataset.legal); }
    });
    renderLegalMeta();
  } catch (e) {}
}
/* the old sheet reader — kept as a name other code may call, now a page */
/* ============ sheet plumbing ============ */
/* v1.1: a token per sheet opening — an async loader (khutbah list) can tell
   whether ITS sheet is still the one on screen before it writes into it. */
let sheetToken = 0;
function openSheet(title, sub) {
  sheetToken++;
  $('sheet-title').childNodes[0].textContent = title;
  const s2 = $('sheet-sub'); if (s2) s2.textContent = sub || '';
  $('sheet-veil').classList.add('show');
  $('sheet').classList.add('show');
}
var closeSheet = function () {
  sheetToken++;
  $('sheet-veil').classList.remove('show');
  $('sheet').classList.remove('show');
  /* v3.0 (user report: "closing the khutbah picker keeps playing"):
     closing a sheet — X, veil tap, back — stops EVERYTHING that sheet
     could have started: adhan/bayan previews, the khutbah row's Listen
     stream, TTS (hadith/verse/voice-preview), AND the kept khutbah
     unless this close is the one that follows "Keep ready". A sheet is
     a preview context: nothing survives it. */
  try {
    /* V34 (user report: "the reminder lecturer and adaan preview is not
       stopping when i press x or tap somewhere to close the popup"):
       Preview.stop() was never called here — on the WEB/PWA path the
       preview runs through Preview's OWN <audio> element (the bridge is
       absent), and nothing else below touches it: Bridge.previewStop()
       is a no-op without a bridge, stopBayan() stops its own bayanAudio
       var, NetPreview is a different player. The preview Audio element
       kept playing forever after the sheet closed. Preview.stop() stops
       BOTH worlds: the native bridge AND its own element. */
    if (typeof Preview !== 'undefined' && Preview.stop) Preview.stop();
    Bridge.previewStop();
    if (typeof stopBayan === 'function') stopBayan();
    if (typeof NetPreview !== 'undefined' && NetPreview.audio) { try { NetPreview.stop(); } catch (e) {} }
    if (typeof ttsStop === 'function') ttsStop();
    /* V231-FIX (B19 — "in the khutbah section it is still triggering the
       mini player / the listen button is not changing to stop"): the v3.0
       'a sheet is a preview context' rule stopped the khutbah when the
       picker closed — but on the phone the khutbah runs in the NATIVE
       service with its own media notification and lock-screen controls;
       killing it on close left the user with no player surface at all,
       and the row button fell back to 'Listen' while the race played on.
       A NATIVE khutbah now survives the sheet close (the Friday banner
       and the picker's live row — now labelled '■ Stop' — control it).
       The browser-fallback preview (khState not native, no notification)
       still stops on close, as do all the real previews. */
    /* V240-C2 (user report: "in settings in khutbah, if I pause or press
       X or click somewhere it should stop playing"): the sheet is a
       PREVIEW context, full stop. A khutbah started from a row (from:'sheet')
       dies with the sheet — X, veil tap, back, all of it — the same rule
       every other preview already follows. Only a khutbah born from the
       FRIDAY BANNER (from:'banner') survives: that one is the day's main
       player, not a preview. */
    if (typeof stopKhutbahAudio === 'function' && khState.on && khState.from !== 'banner') stopKhutbahAudio();
    if (typeof khCloseMenus === 'function') khCloseMenus();
  } catch (e) {}
}

/* ============ v3.2 (user reports 10+11): the REFERENCE POPUP ============ */
/* Every hadith source line ("Muslim 82", "Bukhari 7405"…) and the events
   page's hadith references are TAPPABLE: a modern sheet with the Arabic,
   the translation, and a real play/pause using the SAME voice chain as
   the rest of the app (the device's Arabic voice when installed, else the
   transliteration; then the meaning in the listen language). X / veil tap
   / back closes it AND stops the audio instantly; starting any other
   audio stops this one first — one thing plays at a time. */
const REF_POPUP = { playing: false, btn: null };
function refLookup(src) {
  const db = window.HADITH_TEXTS || {};
  if (!src) return null;
  if (db[src]) return Object.assign({ src }, db[src]);
  const norm = String(src).toLowerCase().replace(/\s+/g, ' ').trim();
  for (const k of Object.keys(db)) {
    if (norm === k.toLowerCase()) return Object.assign({ src: k }, db[k]);
  }
  /* v1.5: match the first collection+number in the string (short "Bukhari
     39" and full "Sahih al-Bukhari 39" styles both), accept RANGES like
     "162-164" (the first number is the citation), and match the key
     ANYWHERE — keys carry the "Sahih al-" prefix so ^-anchoring never hit. */
  const any = norm.match(/(?:sahih |sunan |jami\s*)?(?:al\s*)?(bukhari|muslim|tirmidhi|abu dawud|ibn majah|ahmad|tabarani)[\s:]*(\d+)/);
  if (any) {
    const re = new RegExp('(?:^|\\b)' + any[1] + '[\\s:,]+(?:al\\s*)?' + any[2] + '\\b');
    for (const k of Object.keys(db)) {
      if (re.test(k.toLowerCase())) return Object.assign({ src: k }, db[k]);
    }
    /* v1.5 R2: a RANGE ("1904-31") or a prefixed key still missing → try
       the bare number on its own collection line */
    const re2 = new RegExp(any[1] + '[\\s:,]+\\d*[,-]?\\s*' + any[2] + '\\b');
    for (const k of Object.keys(db)) {
      if (re2.test(k.toLowerCase())) return Object.assign({ src: k }, db[k]);
    }
  }
  return null;
}
function refStop() {
  /* V31: the ref popup has no Listen button any more — this stays only as
     a safety net that kills any leftover TTS when its sheet closes. */
  REF_POPUP.playing = false;
  REF_POPUP.btn = null;
  try { ttsStop(); } catch (e) {}
}
function openRefPopup(src) {
  const entry = refLookup(src);
  if (!entry) {
    /* v3.2 R2: not in our verified database — an honest REFERENCE CARD
       (not a bare toast): the exact reference, the collection's full
       name, what it is, and where to read the full text. */
    const COLL = {
      'bukhari': 'Sahih al-Bukhari', 'muslim': 'Sahih Muslim',
      'tirmidhi': 'Jami\u2019 at-Tirmidhi', 'abu dawud': 'Sunan Abu Dawud',
      'ibn majah': 'Sunan Ibn Majah', "nasa'i": "Sunan an-Nasa'i",
      'nasai': "Sunan an-Nasa'i", 'ahmad': 'Musnad Ahmad', 'tabarani': 'Al-Mu\u2019jam al-Awsat (Tabarani)'
    };
    const low = String(src).toLowerCase();
    let coll = 'This hadith collection';
    for (const k of Object.keys(COLL)) { if (low.indexOf(k) >= 0) { coll = COLL[k]; break; } }
    openSheet(src, 'Hadith reference');
    const b = $('sheet-body');
    b.innerHTML =
      '<div class="ref-popup">' +
        '<div class="rp-src" style="padding-top:6px">' + esc(coll) + '</div>' +
        '<div class="rp-en">' + esc(src) + '</div>' +
        '<div class="rp-en" style="color:var(--muted);font-size:13px">This narration is referenced for the event above. We show the full Arabic and translation only for the references we carry verified texts for — for this one, read it in full in ' + esc(coll) + ' itself, in a printed hadith book, or a hadith app (e.g. any Sahih al-Bukhari / Muslim app), where you can also hear it recited.</div>' +
        '<div class="hint" style="padding:10px 0 0">Follow your school\u2019s assessment of the narration, and consult your local imam when in doubt.</div>' +
      '</div>';
    b.scrollTop = 0;
    return;
  }
  const pool = (window.HADITH_POOL || []).find(h => h.src === entry.src);
  const enText = entry.en || (pool ? pool.en : '');
  /* V238-B2: the explanation rides the popup too, under the translation */
  const expText = entry.exp || (pool ? pool.exp : '');
  const trLang = listenLang();
  const LANG_NAMES = { en: 'English', ur: 'Urdu', fr: 'Français', tr: 'Türkçe' };
  openSheet(entry.src, 'Hadith reference');
  const b = $('sheet-body');
  /* V31: the Listen button is GONE (user rule: no authentic voice → no
     Listen, site-wide). A hadith reference has no reciter's clip — the
     verified text, the meaning and the source are here to READ. */
  b.innerHTML =
    '<div class="ref-popup">' +
      (entry.ar ? '<div class="rp-ar" dir="rtl">' + esc(entry.ar) + '</div>' : '') +
      (entry.tr ? '<div class="rp-tr">Transliteration: ' + esc(entry.tr) + '</div>' : '') +
      (enText ? '<div class="rp-en">' + esc(enText) + '</div>' : '') +
      (expText ? '<div class="d-exp" style="margin:12px 0 2px">' + '<b>What it means</b>' + esc(expText) + '</div>' : '') +
      '<div class="rp-src">' + esc(entry.src) + '</div>' +
      '<div class="hint" style="padding:10px 0 0">Read it at your own pace — ' + esc(collName(entry.src)) + '. Follow your school\'s assessment of the narration, and consult your local imam when in doubt.</div>' +
    '</div>';
  b.scrollTop = 0;
}
/* the collection's plain name for the honest footer line */
function collName(src) {
  const low = String(src).toLowerCase();
  const COLL2 = {
    'bukhari': 'Sahih al-Bukhari', 'muslim': 'Sahih Muslim',
    'tirmidhi': 'Jami\u2019 at-Tirmidhi', 'abu dawud': 'Sunan Abu Dawud',
    'ibn majah': 'Sunan Ibn Majah', "nasa'i": "Sunan an-Nasa'i",
    'nasai': "Sunan an-Nasa'i", 'ahmad': 'Musnad Ahmad', 'tabarani': 'Al-Mu\u2019jam al-Awsat (Tabarani)'
  };
  for (const k of Object.keys(COLL2)) { if (low.indexOf(k) >= 0) return COLL2[k]; }
  return 'the collection it comes from';
}
/* stop the ref audio when its sheet closes (X / veil / back) */
(function () {
  /* v2.17: idempotent wrap — a double-run of this patch would chain refStop
     calls; the guard keeps exactly one wrapper no matter what. */
  if (closeSheet.__refGuard) return;
  const prevClose = closeSheet;
  const wrapped = function () { refStop(); prevClose(); };
  wrapped.__refGuard = true;
  closeSheet = wrapped;
})();

/* ============ v3.3.1: themed custom dropdowns ============ */
/* The native <select> popup is the generic OS list — off-theme, ugly, and
   (in the Quran toolbar) too wide, which caused the horizontal sliding.
   Every select in the app is replaced by a styled button; tapping it opens
   the app's OWN glass bottom sheet with the options as animated rows.
   The hidden native select stays the source of truth: picking a row sets
   its value and fires a real 'change' event, so all existing logic works
   unchanged. */
const CS_CHEV = '<span class="cs-chev"><svg viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M1 1l4 4 4-4"/></svg></span>';
function csCurrentLabel(sel) {
  const opt = Array.from(sel.options).find(o => String(o.value) === String(sel.value));
  return opt ? opt.textContent : (sel.options[0] ? sel.options[0].textContent : '');
}
function csSyncBtn(sel) {
  if (sel.__btn) {
    const v = sel.__btn.querySelector('.cs-val');
    if (v) v.textContent = csCurrentLabel(sel);
  }
}
function upgradeSelect(sel) {
  if (!sel || sel.__csUpgraded) return;
  sel.__csUpgraded = true;
  sel.style.display = 'none';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cs-btn';
  btn.innerHTML = '<span class="cs-val"></span>' + CS_CHEV;
  csSyncBtnLabel();
  function csSyncBtnLabel() { btn.querySelector('.cs-val').textContent = csCurrentLabel(sel); }
  btn.onclick = () => openSelectSheet(sel);
  sel.parentNode.insertBefore(btn, sel);
  sel.__btn = btn;
  sel.addEventListener('change', csSyncBtnLabel);
}
function openSelectSheet(sel) {
  const opts = Array.from(sel.options);
  if (!opts.length) return;
  /* v3.3.2: real field name as the sheet title (data-title on each select) */
  openSheet(sel.getAttribute && sel.getAttribute('data-title') ? sel.getAttribute('data-title') : 'Choose', '');
  const b = $('sheet-body');
  b.innerHTML = '';
  /* v1.1: SEARCH inside long lists — the surah picker (114 rows), the
     reciters and the calculation methods. Typing hides every row that does
     not match, so a surah is two taps away instead of a long scroll. */
  const needSearch = opts.length >= 8;
  let inp = null, noneEl = null;
  const rows = [];
  if (needSearch) {
    inp = document.createElement('input');
    inp.type = 'search'; inp.id = 'cs-search'; inp.placeholder = 'Search…';
    inp.setAttribute('autocomplete', 'off');
    inp.style.cssText = 'width:100%;box-sizing:border-box;margin-bottom:8px;border:1px solid var(--line);border-radius:10px;padding:12px;font-family:inherit;font-size:14px;background:var(--card2);color:var(--text)';
    inp.oninput = () => {
      const q = inp.value.trim().toLowerCase();
      let shown = 0;
      /* v2.16: group headers stay ONLY while at least one row under them
         matches; a header itself matches its language name too. */
      let headerEl = null, headerShown = false;
      rows.forEach(r => {
        const isHeader = r.classList.contains('cs-group');
        if (isHeader) {
          if (headerEl && headerShown) headerEl.style.display = '';
          headerEl = r; headerShown = false;
          r.style.display = 'none';
          return;
        }
        const ok = !q || r.__t.includes(q);
        r.style.display = ok ? '' : 'none';
        if (ok) { shown++; headerShown = true; }
      });
      if (headerEl && headerShown) headerEl.style.display = '';
      if (noneEl) noneEl.style.display = shown ? 'none' : '';
    };
    b.appendChild(inp);
  }
  /* v2.16: OPTGROUP-AWARE rows — the translation list is 618 options in
     148 language groups; flattening them (the old sheet) left a Bosnian
     row lost among hundreds with no group header. An optgroup renders as
     a non-tappable group label; the search still matches row text and
     keeps the header of the matching group visible. */
  let lastGroup = null;
  const headerFor = o => {
    const p = o.parentElement;
    return (p && p.tagName === 'OPTGROUP' && p.label) ? p.label : null;
  };
  opts.forEach(o => {
    const g = headerFor(o);
    if (g && g !== lastGroup) {
      const gh = document.createElement('div');
      gh.className = 'cs-group';
      gh.textContent = g;
      gh.__t = g.toLowerCase();
      rows.push(gh);
      b.appendChild(gh);
    }
    lastGroup = g;
    const row = document.createElement('div');
    row.className = 'cs-opt' + (String(o.value) === String(sel.value) ? ' cs-sel' : '');
    row.innerHTML = '<span class="cs-o-label"></span>' + (String(o.value) === String(sel.value) ? '<span class="cs-check">✓</span>' : '');
    row.querySelector('.cs-o-label').textContent = o.textContent;
    row.__t = (o.textContent + ' ¶' + o.value).toLowerCase();
    row.onclick = ev => {
      ev.stopPropagation();
      if (String(sel.value) !== String(o.value)) {
        sel.value = o.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      closeSheet();
    };
    rows.push(row);
    b.appendChild(row);
  });
  if (needSearch) {
    noneEl = document.createElement('div');
    noneEl.className = 'li-sub';
    noneEl.style.cssText = 'display:none;padding:8px 0';
    noneEl.textContent = 'No match — try another spelling';
    b.appendChild(noneEl);
  }
}

function upgradeAllSelects() {
  document.querySelectorAll('select').forEach(upgradeSelect);
  document.querySelectorAll('select').forEach(csSyncBtn);
}
/* dynamically-added selects (sheets etc.) get upgraded automatically */
if (typeof MutationObserver !== 'undefined' && !window.__csObserver) {
  try {
    window.__csObserver = new MutationObserver(() => {
      document.querySelectorAll('select').forEach(upgradeSelect);
    });
    window.__csObserver.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
}

/* ============ qibla compass ============ */
/* v3.2.2: the Qibla direction depends on YOUR coordinates, so the Qibla page
   requires a location: it uses the saved fix silently, and if none exists
   it opens the location sheet (GPS / manual city) before showing the dial.
   Smoothing is gentler (no jitter), with a stale-sample guard. */
let compassHeading = 0, qiblaBearing = null, headingSamples = [], lastDrawnHeading = -999, lastDrawTime = 0, compassNeedsLoc = false;
/* v3.3.4: manual compass calibration. The dial math itself was verified
   exact at multiple headings; when the direction is still wrong on a given
   phone, the cause is the magnetometer (bias, mirror, magnetic case). The
   accurate Qibla apps solve this with a user correction the user can align
   against a trusted reference (the sun mark, the mosque wall, another
   compass). Stored: 'compass.offset' degrees, 'compass.flip'. */
function applyCompassCal(h) {
  try {
    const off = +Store.get('compass.offset', 0) || 0;
    if (Store.get('compass.flip', false)) h = 360 - h;
    h = h + off;
  } catch (e) {}
  return ((h % 360) + 360) % 360;
}
function compassCalState() {
  const off = +Store.get('compass.offset', 0) || 0;
  const flip = Store.get('compass.flip', false);
  return (off || flip) ? ('Correction: ' + (flip ? 'mirrored' : '') + (off ? (flip ? ' ' : '') + (off > 0 ? '+' : '') + off + '°' : '')) : '';
}
function feedHeading(raw) {
  if (raw == null || isNaN(raw)) return;
  if (!locIsSet()) return;      // no location → no qibla direction at all
  raw = ((raw % 360) + 360) % 360;
  raw = applyCompassCal(raw);   // v3.3.4: user calibration applied first
  headingSamples.push(raw);
  if (headingSamples.length > 12) headingSamples.shift();
  // spike rejection: discard samples far from the median
  const sorted = [...headingSamples].sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)];
  if (Math.abs(((raw - med + 540) % 360) - 180) > 150 && headingSamples.length >= 4) { headingSamples.pop(); return; }
  let diff = ((raw - compassHeading + 540) % 360) - 180;
  const speed = Math.abs(diff);
  /* v3.3.2: with a ROTATING rose, filter lag is directly visible — the rose
     must track the hand. Much stronger adaptive response: near-still = very
     steady, turning = follows almost immediately. */
  const alpha = speed > 40 ? 0.60 : speed > 12 ? 0.40 : speed > 3 ? 0.22 : 0.12;
  compassHeading = (compassHeading + diff * alpha + 360) % 360;
  qiblaBearing = qiblaBearingCalc(Loc.lat, Loc.lon);
  updateQiblaUI((qiblaBearing - compassHeading + 360) % 360);
  const now = performance.now();
  if (Math.abs(((compassHeading - lastDrawnHeading + 540) % 360) - 180) > 2 || now - lastDrawTime > 400) {
    lastDrawnHeading = compassHeading; lastDrawTime = now;
    rotateRose();          // v3.3.3: SVG — one transform, no rebuild
  }
}
function initCompass() {
  const card = $('q-loc-card');
  if (!locIsSet()) {
    /* v3.3.0: the Qibla page is NEVER a blocking dead end anymore. Instead of
       force-opening the location sheet, a small card on the page offers GPS /
       manual city / approximate IP location; the dial + hints render under it.
       (When a fix arrives, nativeLoc re-runs initCompass and hides the card.) */
    compassNeedsLoc = true;
    if (card) {
      card.style.display = '';
      const g = $('q-loc-gps'), c = $('q-loc-city'), ip = $('q-loc-ip');
      if (g) g.onclick = () => {
        openLocatingSheet();
        if (!Bridge.requestLocation() && navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            p => { closeSheet(); window.nativeLoc(p.coords.latitude, p.coords.longitude, 'device'); },
            () => locFailed('GPS unavailable in this browser'),
            { enableHighAccuracy: true, timeout: 12000 });
        }
      };
      if (c) c.onclick = () => openCitySheet();
      if (ip) ip.onclick = ipLocate;
    }
    updateQiblaUI(null);
    return;
  }
  if (card) card.style.display = 'none';
  /* v3.3.4: calibration entry (manual offset / mirror / figure-8 guide) */
  const cal = $('btn-compass-cal');
  if (cal && !cal.onclick) cal.onclick = openCompassCalSheet;
  refreshCalState();
  /* v3.2.2: native sensor bridge first (WebView file:// origin often gets no
     deviceorientation events); JS DeviceOrientation is only the browser
     fallback for the same function running in a normal browser. */
  if (Bridge.startCompass()) {
    window.__nativeCompass = true;
    return;
  }
  /* v3.8.0 AUDIT FIX (F39): iOS 13+ only delivers deviceorientation after
     an explicit requestPermission() call FROM A USER GESTURE — silently
     attaching listeners left a dead dial on every iPhone. The page now
     shows a "Start compass" button on iOS; other platforms attach
     directly as before. */
  try {
    const attachOrientation = () => {
      if (typeof DeviceOrientationEvent === 'undefined') return;
      const handler = e => {
        let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.alpha != null ? 360 - e.alpha : null);
        if (h != null) feedHeading(h);
      };
      window.addEventListener('deviceorientationabsolute', handler, true);
      window.addEventListener('deviceorientation', handler, true);
    };
    const DOE = typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : null;
    const needsAsk = DOE && typeof DOE.requestPermission === 'function';
    const pb = $('btn-compass-perm');
    if (needsAsk && pb) {
      pb.style.display = '';
      pb.onclick = () => {
        DOE.requestPermission().then(r => {
          if (r === 'granted') { pb.style.display = 'none'; attachOrientation(); toast('Compass started'); }
          else toast('Compass permission denied — the true bearing and distance below still work');
        }).catch(() => toast('Compass permission denied — the true bearing and distance below still work'));
      };
    } else {
      if (pb) pb.style.display = 'none';
      attachOrientation();
    }
  } catch (e) {}
}
/* v1.1: the Qibla page's "update location" reminder. Visible whenever a
   location is saved; its button opens the SAME Location sheet as the header
   pin (GPS or city), so a new fix re-aims the dial. The native side now
   always asks for a FRESH fix on that path (v1.0 handed back a cached
   position up to 30 days old — the reason travelling never changed the
   direction), and the line below says how old the saved position is. */
function renderQiblaRefreshCard() {
  const card = $('q-refresh-card'); if (!card) return;
  const show = locIsSet() && currentPage === 'qibla';
  card.style.display = show ? '' : 'none';
  if (!show) return;
  const sub = $('q-refresh-sub');
  if (sub) {
    const b = qiblaBearingCalc(Loc.lat, Loc.lon);
    const how = Loc.source === 'manual' ? 'city chosen manually' : (Loc.source === 'stale' ? 'last known GPS position' : 'GPS position');
    const age = locFixAgeText();
    sub.innerHTML = 'Saved: <b>' + esc(Loc.city || 'your location') + '</b> · ' + Loc.lat.toFixed(3) + '°, ' + Loc.lon.toFixed(3) + '° · Qibla ' + Math.round(b) + '° from north · ' + how + (age ? ' · ' + age : '');
  }
  const btn = $('btn-q-loc-refresh');
  if (btn && !btn.onclick) btn.onclick = () => openLocationSheet();
}
/* v3.3.0: approximate city-level fix with ZERO permissions — for the user
   who just wants the Qibla right now. Clearly labeled "approximate"; a real
   GPS fix later replaces it (nativeLoc path). */
async function ipLocate() {
  const st = $('qs-big');
  if (st) { st.textContent = 'Finding your approximate position…'; }
  for (const url of ['https://ipapi.co/json/', 'https://ipwho.is/']) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
      if (!r.ok) continue;
      const j = await r.json();
      const lat = j.latitude != null ? j.latitude : j.lat;
      const lon = j.longitude != null ? j.longitude : j.lon;
      if (lat == null || lon == null) continue;
      window.nativeLoc(+lat, +lon, 'approx');
      toast('Approximate location (city-level) — open Location from Home for exact GPS');
      return;
    } catch (e) { /* try next service */ }
  }
  if (st) { st.textContent = 'Could not get an approximate position — try GPS or pick your city'; }
}
/* native magnetometer callback (true heading, declination-corrected on the
   native side; null = too tilted / no sensor — v3.3.0 tilt guard) */
let compassTilted = false;
window.nativeHeading = function (deg) {
  if (deg == null) {
    if (locIsSet() && !compassTilted) {
      compassTilted = true;
      const big = $('qs-big');
      if (big) { big.textContent = 'Hold your phone a little flatter'; big.style.color = 'var(--text)'; }
    }
    return;
  }
  compassTilted = false;
  feedHeading(deg);
};
/* v3.3.1: compass health line — the dial is honest about its own accuracy.
   nativeCompassState() (native side) reports: ok / calibrate (needs a
   figure-8) / interference (magnetic case, metal nearby) / nocompass. */
let compassState = 'ok';
function setCompassCal(cls, msg) {
  const el = $('qs-cal');
  if (el) { el.className = 'qs-cal ' + (cls || ''); el.textContent = msg || ''; }
}
window.nativeCompassState = function (state) {
  compassState = state || 'ok';
  if (compassState === 'ok') setCompassCal('', 'Compass OK · heading ' + Math.round(compassHeading) + '°');
  else if (compassState === 'calibrate') setCompassCal('warn', 'Compass needs calibration — wave the phone in a figure-8 ∞');
  else if (compassState === 'interference') setCompassCal('bad', 'Magnetic interference — move away from metal & magnets (magnetic case?)');
  else if (compassState === 'nocompass') setCompassCal('bad', 'This phone has no compass sensor — use the bearing below with a separate compass');
};
function updateQiblaUI(rel) {
  const big = $('qs-big');
  if (big) {
    if (!locIsSet()) { big.textContent = 'Set your location for the Qibla'; big.style.color = 'var(--text)'; }
    else if (rel == null) { big.textContent = compassNeedsLoc ? 'Waiting for location…' : (compassTilted ? 'Hold your phone a little flatter' : 'Hold your phone flat & rotate'); big.style.color = 'var(--text)'; }
    else if (rel < 3 || rel > 357) { big.textContent = 'You are facing the Qibla'; big.style.color = 'var(--accent)'; }
    else {
      const turn = rel < 180 ? 'right' : 'left';
      const deg = rel < 180 ? Math.round(rel) : Math.round(360 - rel);
      big.textContent = 'Turn ' + turn + ' ' + deg + '\u00B0';
      big.style.color = 'var(--text)';
    }
  }
  const bear = $('bi-bear'), dist = $('bi-dist'), qs = $('qs-bearing');
  if (bear && qiblaBearing != null) bear.textContent = Math.round(qiblaBearing) + '\u00B0';
  if (dist && locIsSet()) dist.textContent = Math.round(kaabaDistance(Loc.lat, Loc.lon)).toLocaleString() + ' km';
  if (qs && qiblaBearing != null) qs.textContent = Math.round(qiblaBearing) + '\u00B0';
  if (compassState === 'ok' && locIsSet() && compassHeading != null) {
    setCompassCal('', 'Compass OK · heading ' + Math.round(compassHeading) + '°');
  }
}
/* ============ v3.3.3: the Qibla dial as PURE SVG ============
   The canvas dial is retired. Everything is built ONCE as vector nodes:
   the rose (ticks, cardinal letters, degree labels) rotates as a single
   <g> via one transform attribute; the gold Qibla needle + Kaaba marker
   and the sun verifier sit ON the rose at their true bearings; the top
   chevron (your phone's heading) and center hub stay fixed. Rotate the
   phone until the gold needle is under the chevron.
   Why: canvas redraws every frame (slow, blurry on some WebViews, and the
   user saw a broken dial). SVG is vector-crisp at any density and one
   transform rotation is composited by every Android WebView. */
const SVGNS = 'http://www.w3.org/2000/svg';
function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
/* bearing a° → point on circle radius r around (150,150): north top, east right */
function svgAt(a, r) {
  const rad = a * DEG;
  return [150 + r * Math.sin(rad), 150 - r * Math.cos(rad)];
}
let sunTimer = null;
function buildQiblaSVG() {
  const svg = $('qibla-svg'); if (!svg) return;
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue('--accent').trim() || '#0d7a57';
  const gold = css.getPropertyValue('--gold').trim() || '#c9a53c';
  const textc = css.getPropertyValue('--text').trim() || '#1c2b24';
  const linec = css.getPropertyValue('--line').trim() || '#e3eae2';
  const cardc = css.getPropertyValue('--card').trim() || '#ffffff';
  while (svg.firstChild) svg.removeChild(svg.firstChild);
  /* depth: subtle ring gradients (literal colors — gradient stops cannot
     resolve var() on old WebViews) */
  const defs = svgEl('defs', {}, svg);
  const rg = svgEl('radialGradient', { id: 'qg-ring', cx: '50%', cy: '44%', r: '62%' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }, rg);
  svgEl('stop', { offset: '74%', 'stop-color': cardc }, rg);
  svgEl('stop', { offset: '100%', 'stop-color': '#eef4ef' }, rg);
  const ng = svgEl('linearGradient', { id: 'qg-needle', x1: '0', y1: '1', x2: '0', y2: '0' }, defs);
  svgEl('stop', { offset: '0%', 'stop-color': '#a8842e' }, ng);
  svgEl('stop', { offset: '100%', 'stop-color': gold }, ng);
  /* dial disc + inner ring */
  svgEl('circle', { cx: 150, cy: 150, r: 141, fill: 'url(#qg-ring)', stroke: linec, 'stroke-width': 2 }, svg);
  svgEl('circle', { cx: 150, cy: 150, r: 126, fill: 'none', stroke: linec, 'stroke-width': 1, opacity: .55 }, svg);
  /* ---------- the ROTATING rose ---------- */
  const rose = svgEl('g', { id: 'q-rose' }, svg);
  for (let a = 0; a < 360; a += 15) {
    const major = a % 90 === 0, mid = a % 45 === 0;
    const len = major ? 17 : mid ? 11 : 6;
    const p0 = svgAt(a, 124 - len), p1 = svgAt(a, 124);
    svgEl('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1],
      stroke: a === 0 ? '#c0392b' : textc, 'stroke-width': major ? 3 : 1.6,
      'stroke-linecap': 'round', opacity: mid || major ? 1 : .7 }, rose);
    if (major) {
      const pt = svgAt(a, 97);
      const t = svgEl('text', { x: pt[0], y: pt[1], 'text-anchor': 'middle', 'dominant-baseline': 'central',
        fill: a === 0 ? '#c0392b' : textc, 'font-size': 26, 'font-weight': 800,
        'font-family': 'inherit', transform: 'rotate(' + a + ' ' + pt[0] + ' ' + pt[1] + ')' }, rose);
      t.textContent = ['N', 'E', 'S', 'W'][a / 90];
    } else if (mid) {
      const pt = svgAt(a, 104);
      const t = svgEl('text', { x: pt[0], y: pt[1], 'text-anchor': 'middle', 'dominant-baseline': 'central',
        fill: textc, 'font-size': 11.5, 'font-weight': 600, 'font-family': 'inherit',
        transform: 'rotate(' + a + ' ' + pt[0] + ' ' + pt[1] + ')' }, rose);
      t.textContent = String(a);
    }
  }
  /* gold Qibla needle + Kaaba marker — locked to the true bearing ON the rose */
  if (qiblaBearing != null) {
    const q = qiblaBearing, rad = q * DEG;
    const dx = Math.sin(rad), dy = -Math.cos(rad), px = Math.cos(rad), py = Math.sin(rad);
    /* tapered needle: wide at hub, sharp at tip */
    svgEl('path', { d: 'M ' + (150 + px * 8) + ' ' + (150 + py * 8) +
        ' L ' + (150 + dx * 116) + ' ' + (150 + dy * 116) +
        ' L ' + (150 - px * 8) + ' ' + (150 - py * 8) + ' Z',
      fill: 'url(#qg-needle)', stroke: gold, 'stroke-width': 1 }, rose);
    /* the Kaaba: dark cube with the gold kiswa band, at the needle tip */
    const kx = 150 + dx * 120, ky = 150 + dy * 120;
    svgEl('rect', { x: kx - 12, y: ky - 12, width: 24, height: 24, rx: 3,
      fill: '#221d12', stroke: gold, 'stroke-width': 2.5,
      transform: 'rotate(' + q + ' ' + kx + ' ' + ky + ')' }, rose);
    svgEl('line', { x1: kx - 12, y1: ky + 3.5, x2: kx + 12, y2: ky + 3.5,
      stroke: gold, 'stroke-width': 3,
      transform: 'rotate(' + q + ' ' + kx + ' ' + ky + ')' }, rose);
  }
  /* sun verifier: the ☀ drawn at its TRUE astronomical bearing — if it is
     not where the real sun is, the phone's magnetometer is off */
  let sunHint = '';
  if (locIsSet()) {
    const sun = sunAzimuth(Loc.lat, Loc.lon, new Date());
    if (sun && sun.alt > 0) {
      sunHint = "☀ on the dial = the real sun's position. If it does not match where the sun actually is, your phone's compass is off — wave it in a figure-8.";
      const sp = svgAt(sun.az, 88);
      const sg = svgEl('g', { id: 'q-sun' }, rose);
      svgEl('circle', { cx: sp[0], cy: sp[1], r: 10.5, fill: 'rgba(233,164,26,.16)',
        stroke: '#e9a41a', 'stroke-width': 2.5 }, sg);
      for (let k = 0; k < 8; k++) {
        const ra = k * Math.PI / 4;
        svgEl('line', { x1: sp[0] + Math.cos(ra) * 13.5, y1: sp[1] + Math.sin(ra) * 13.5,
          x2: sp[0] + Math.cos(ra) * 17.5, y2: sp[1] + Math.sin(ra) * 17.5,
          stroke: '#e9a41a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, sg);
      }
    }
  }
  const el = $('qs-sun'); if (el) el.textContent = sunHint;
  /* ---------- fixed: hub + top chevron (your phone's heading) ---------- */
  svgEl('circle', { cx: 150, cy: 150, r: 13, fill: accent, stroke: cardc, 'stroke-width': 3 }, svg);
  svgEl('circle', { cx: 150, cy: 150, r: 5, fill: cardc }, svg);
  svgEl('path', { d: 'M 150 15 L 161 3 L 139 3 Z', fill: accent }, svg);   // fixed chevron at top
  rotateRose();
}
/* one transform = the whole rose turns; called on every heading update */
function rotateRose() {
  const rose = document.getElementById('q-rose');
  if (rose) rose.setAttribute('transform', 'rotate(' + (-compassHeading).toFixed(2) + ' 150 150)');
}
/* rebuild at most every 60 s (sun moves slowly); rotation stays live */
function startSunTimer() {
  stopSunTimer();
  try { sunTimer = setInterval(buildQiblaSVG, 60000); } catch (e) {}
}
function stopSunTimer() { if (sunTimer) { clearInterval(sunTimer); sunTimer = null; } }
function redrawCompass() { buildQiblaSVG(); }
/* ---------- v3.3.4: calibration sheet ---------- */
function refreshCalState() {
  const el = $('qs-cal-state');
  if (el) el.textContent = compassCalState();
}
function openCompassCalSheet() {
  openSheet('Calibrate compass', 'Align the dial with a direction you trust');
  const b = $('sheet-body');
  b.innerHTML = '';
  const intro = document.createElement('div');
  intro.className = 'hint';
  intro.style.cssText = 'margin:2px 0 6px';
  intro.innerHTML = 'The ☀ mark on the dial shows where the <b>real sun</b> is right now — face it and check they match. Or point the phone at a direction you know (your mosque\'s prayer direction, a trusted compass). If the dial is off, nudge it below until it matches. Mirrored or biased sensors are fixed here too.';
  b.appendChild(intro);
  const mk = (label, cb, ghost) => {
    const btn = document.createElement('button');
    btn.className = 'sheet-btn' + (ghost ? ' ghost' : '');
    btn.style.cssText = 'flex:1;margin:0;padding:10px';
    btn.textContent = label;
    btn.onclick = cb;
    return btn;
  };
  const row1 = document.createElement('div');
  row1.style.cssText = 'display:flex;gap:8px;margin-top:10px';
  const offVal = () => +Store.get('compass.offset', 0) || 0;
  const bump = d => { Store.set('compass.offset', Math.max(-90, Math.min(90, offVal() + d))); renderOff(); };
  const offLabel = document.createElement('div');
  offLabel.style.cssText = 'flex:0 0 118px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;background:var(--glass);border-radius:12px';
  const renderOff = () => {
    offLabel.textContent = (offVal() > 0 ? '+' : '') + offVal() + '°';
    refreshCalState();
    try { compassHeading = applyCompassCal(compassHeading); rotateRose(); } catch (e) {}
  };
  renderOff();
  row1.appendChild(mk('−5°', () => bump(-5), true));
  row1.appendChild(mk('−1°', () => bump(-1), true));
  row1.appendChild(offLabel);
  row1.appendChild(mk('+1°', () => bump(1), true));
  row1.appendChild(mk('+5°', () => bump(5), true));
  b.appendChild(row1);
  const row2 = document.createElement('div');
  row2.style.cssText = 'display:flex;gap:8px;margin-top:10px';
  row2.appendChild(mk(Store.get('compass.flip', false) ? 'Mirror: ON (tap to fix mirrored dial)' : 'Mirror: OFF (for reversed dials)', () => {
    Store.set('compass.flip', !Store.get('compass.flip', false));
    openCompassCalSheet();
  }));
  b.appendChild(row2);
  const row3 = document.createElement('div');
  row3.style.cssText = 'display:flex;gap:8px;margin-top:10px';
  row3.appendChild(mk('Reset correction', () => { Store.set('compass.offset', 0); Store.set('compass.flip', false); openCompassCalSheet(); }, true));
  b.appendChild(row3);
  const fig = document.createElement('div');
  fig.className = 'hint';
  fig.style.cssText = 'margin-top:12px';
  fig.innerHTML = '<b>Also do this once:</b> hold the phone flat and move it in a slow figure-8 several times — that re-zeroes the phone\'s own magnetometer (away from metal, magnets and magnetic phone cases).';
  b.appendChild(fig);
  const st = document.createElement('div');
  st.className = 'hint';
  st.style.cssText = 'margin-top:10px';
  st.textContent = compassCalState() || 'No correction applied — dial is at factory sensor values.';
  b.appendChild(st);
}

/* ============ Quran ============ */
/* v3.3.0: recitation via the Islamic Network CDN (as requested) —
   https://cdn.islamic.network/quran/audio/128/{edition}/{globalAyah}.mp3
   The global ayah number (1..6236) is computed from each surah's start
   offset in data.js. Data + text editions: alquran.cloud. */
/* v3.3.4: every voice is labeled with its LANGUAGE first (the user asked
   to see clearly what language each voice speaks — Arabic by default).
   The translation voices are verse-by-verse AUDIO translations from the
   same audio CDN as the Arabic reciters (edition ids verified against
   the alquran.cloud edition list). */
/* v3.3.7: the audio library REMOVED voices — cdn.islamic.network started
   returning 403 for ar.abdulbasitmurattal, ar.abdurrahmaansudais, en.walk
   and ur.khan@128 (every English/Urdu voice, and 2 of our 8 Arabic ones). All
   190 listed editions were re-probed; the 11 below are VERIFIED to stream.
   Saved-but-removed selections are remapped to Alafasy at boot, and if a
   voice ever dies again, playAyah falls back to Alafasy automatically.
   v3.3.10: PER-VOICE BITRATE — the library serves some editions only at
   64 kbps (ur.khan returned 403 at 128 but streams at 64). Every voice
   below carries the bitrate it was PROBED live at; Urdu (Fateh M. Khan)
   is back as a translation voice, and Diyanet Vakfı (Turkish) joined. */
/* v3.4.0: the QIRA'AT section the user asked for. All 20 Arabic voices
   were re-probed LIVE at their listed bitrate (64-bitrate voices serve
   only at /audio/64/): 10 murattal + 10 qira'at/mujawwad-tillawah styles
   (Husary Mujawwad, Abdulsamad, Ayman Suwaid — famous for teaching
   qira'at, Sudais, Shuraym, Rifai, Basfar) + the 3 translation voices. */
const RECITERS = {
  /* ---- Murattal (everyday recitation) ---- */
  /* v2.8 (user request: "in reciters do proper research and add more best
     of the best reciters without removing the existing ones"): four more
     of the most beloved reciters, every URL probed live across the whole
     Quran range (ayah 1, 3000, 3638, 6236 — all 200 OK, real mp3 with
     correct duration) before being added. Abdul Basit Murattal streams
     at 192 kbps, Minshawi Mujawwad at 64. */
  basitmt:     { name: 'Murattal — Abdul Basit Abdus-Samad', id: 'ar.abdulbasitmurattal', br: 192 },
  basitmt2:    { name: 'Murattal — Abdul Basit Abdus-Samad (second set)', id: 'ar.abdulbasitmurattal-2', br: 192 },
  minshawimj:  { name: "Qira'at — Muhammad Siddiq Al-Minshawi (Mujawwad)", id: 'ar.minshawimujawwad', br: 64 },
  minshawimj2: { name: "Qira'at — Muhammad Siddiq Al-Minshawi (Mujawwad, second set)", id: 'ar.minshawimujawwad-2', br: 64 },
  /* v2.9: every remaining whole-Quran set the CDN serves, each probed
     live (first / middle / last ayahs, 200 OK, real mp3 durations) —
     the complete verified list, nothing else on the CDN works today. */
  husary2:     { name: 'Murattal — Mahmoud Al-Husary (second set)', id: 'ar.husary-2', br: 64 },
  hudhaify2:   { name: 'Murattal — Ali Al-Hudhaify (second set)', id: 'ar.hudhaify-2', br: 64 },
  husarymj2:   { name: "Qira'at — Mahmoud Al-Husary Mujawwad (second set)", id: 'ar.husarymujawwad-2', br: 64 },
  minshawi2:   { name: 'Murattal — Muhammad Siddiq Al-Minshawi (second set)', id: 'ar.minshawi-2', br: 128 },
  alafasy:     { name: 'Murattal — Mishary Rashid Alafasy', id: 'ar.alafasy', br: 128 },
  husary:      { name: 'Murattal — Mahmoud Al-Husary', id: 'ar.husary', br: 128 },
  minshawi:    { name: 'Murattal — Muhammad Siddiq Al-Minshawi', id: 'ar.minshawi', br: 128 },
  ajamy:       { name: 'Murattal — Ahmed ibn Ali al-Ajamy', id: 'ar.ahmedajamy', br: 128 },
  ayyoub:      { name: 'Murattal — Muhammad Ayyoub', id: 'ar.muhammadayyoub', br: 128 },
  jibreel:     { name: 'Murattal — Muhammad Jibreel', id: 'ar.muhammadjibreel', br: 128 },
  shaatree:    { name: 'Murattal — Abu Bakr Ash-Shaatree', id: 'ar.shaatree', br: 128 },
  muaiqly:     { name: 'Murattal — Maher Al Muaiqly', id: 'ar.mahermuaiqly', br: 128 },
  hudhaify:    { name: 'Murattal — Ali Al-Hudhaify', id: 'ar.hudhaify', br: 128 },
  basfar:      { name: 'Murattal — Abdullah Basfar', id: 'ar.abdullahbasfar', br: 64 },
  /* ---- Qira'at / Mujawwad (tafsil, teaching & tajweed styles) ---- */
  husarymj:    { name: "Qira'at — Mahmoud Al-Husary Mujawwad (tafsil)", id: 'ar.husarymujawwad', br: 128 },
  abdulsamad: { name: "Qira'at — Abdul Basit Abdul Samad (Mujawwad)", id: 'ar.abdulsamad', br: 64 },
  swoaid:      { name: "Qira'at — Ayman Suwaid (qira'at teacher)", id: 'ar.aymanswoaid', br: 64 },
  sudais:      { name: "Qira'at — Abdurrahman As-Sudais", id: 'ar.abdurrahmaansudais', br: 64 },
  shuraym:     { name: "Qira'at — Saood Ash-Shuraym", id: 'ar.saoodshuraym', br: 64 },
  rifai:       { name: "Qira'at — Hani Ar-Rifai", id: 'ar.hanirifai', br: 64 },
  alafasy2:    { name: "Qira'at — Mishary Alafasy (second riwayah)", id: 'ar.alafasy-2', br: 128 },
  muaiqly2:    { name: "Qira'at — Maher Al Muaiqly (second set)", id: 'ar.mahermuaiqly-2', br: 128 },
  ayyoub2:     { name: "Qira'at — Muhammad Ayyoub (second set)", id: 'ar.muhammadayyoub-2', br: 128 },
  jibreel2:    { name: "Qira'at — Muhammad Jibreel (second set)", id: 'ar.muhammadjibreel-2', br: 128 },
  /* ---- Translation voices (listen-with-translation) ----
     v1.1: marked `translation` — they are NOT reciters, so they no longer
     appear in the Reciter list; they are chosen through the Listen mode.
     en.walk (Ibrahim Walk reading Saheeh International) streams at 192 kbps
     — the old note that "English audio is 403 everywhere" was only true
     for the 128 kbps path, so English now has a VOICE. */
  urkhan:      { name: 'Urdu voice — Fateh M. Khan (translation)', id: 'ur.khan', br: 64, translation: true },
  leclerc:     { name: 'Français voice — Youssouf Leclerc (translation)', id: 'fr.leclerc', br: 128, translation: true },
  trvakfi:     { name: 'Türkçe voice — Diyanet Vakfı (translation)', id: 'tr.vakfi-audio', br: 128, translation: true },
  walk:        { name: 'English voice — Ibrahim Walk, Saheeh International (translation)', id: 'en.walk', br: 192, translation: true }
};
/* v3.3.4: the "listen with translation" modes — each ayah plays in Arabic
   (the selected reciter) and then its translation voice, then the next ayah.
   v1.1: English is back (en.walk, 192 kbps) and the alternation runs inside
   the NATIVE service, so it keeps working with the app in the background. */
const LISTEN_MODES = {
  ar:       { name: 'Arabic only', tr: null },
  ar_en:    { name: 'Arabic, then English translation', tr: 'en.walk' },
  ar_ur:    { name: 'Arabic, then Urdu translation', tr: 'ur.khan' },
  ar_fr:    { name: 'Arabic, then Français translation', tr: 'fr.leclerc' },
  ar_tr:    { name: 'Arabic, then Türkçe translation', tr: 'tr.vakfi-audio' },
  /* v2.13: two more languages, both live-verified across the whole
     Quran at 13 points (uz 128 kbps, zh 128 kbps) before being added. */
  ar_uz:    { name: 'Arabic, then Oʻzbekcha translation', tr: 'uz.sodik-audio' },
  ar_zh:    { name: 'Arabic, then 中文 translation', tr: 'zh.chinese' },
  /* V230-FIX (B2): added after live CDN verification — the translation
     audio universe on cdn.islamic.network narrowed to a strict
     (bitrate, edition) whitelist. Verified live today with ranged GETs:
     192/en.walk · 64/ur.khan · 128/fr.leclerc · 128/tr.vakfi-audio ·
     128/uz.sodik-audio · 128/zh.chinese · 128/ru.kuliev-audio (NEW).
     The native trBitrate() table maps ru.kuliev-audio to the 128
     default — the URL the CDN actually serves. */
  ar_ru:    { name: 'Arabic, then Русский translation', tr: 'ru.kuliev-audio' }
};
/* v1.1: the translation voices and the ONE bitrate the CDN serves each of
   them at (probed live — every other bitrate returns 403). */
/* v2.9: language names for the honest 'not yet translated' notice
   v2.13: + the two new verified voices (Uzbek, Chinese). */
const LANG_LABEL = { en: 'English', ur: 'Urdu', fr: 'French', tr: 'Turkish', uz: 'Uzbek', zh: 'Chinese', ru: 'Russian' };
const TR_VOICES = {
  'en.walk':        { br: 192, lang: 'English' },
  'ur.khan':        { br: 64,  lang: 'Urdu' },
  'fr.leclerc':     { br: 128, lang: 'Français' },
  'tr.vakfi-audio': { br: 128, lang: 'Türkçe' },
  /* v2.13: live-verified (13/13 points). */
  'uz.sodik-audio': { br: 128, lang: 'Oʻzbekcha' },
  'zh.chinese':     { br: 128, lang: '中文' },
  'ru.kuliev-audio':{ br: 128, lang: 'Русский' }
};
const TRANSLATIONS = {
  en: { field: 'en', name: 'Saheeh International', rtl: false },
  ur: { field: 'ur', name: 'Fateh Muhammad Jalandhry', rtl: true },
  hk: { field: 'hk', name: 'Hilali & Khan', rtl: false },
  /* v2.15: the FULL catalog from trcat.js is merged in at boot (see
     installCatalogTranslations) — 610 live editions (alquran.cloud 118 +
     fawazahmed0 492, the two links the user gave), grouped by language in
     the pickers. The keys below stay: they are the offline/bundled set and
     the verified listen pairings. */
  /* v2.13.1: the remaining listen-voice languages, IN the existing list.
     fetch = the live source (fetched once per surah, then kept offline):
     cloud = api.alquran.cloud, fawaz = fawazahmed0/quran-api (jsDelivr).
     Each endpoint was live-verified (7/7 verses, real text) first. */
  fr: { fetch: 'cloud:fr.hamidullah',  name: 'Français — Muhammad Hamidullah', rtl: false },
  tr: { fetch: 'cloud:tr.diyanet',     name: 'Türkçe — Diyanet İşleri', rtl: false },
  zh: { fetch: 'cloud:zh.jian',        name: '中文 — Ma Jian', rtl: false },
  /* v2.14: jsDelivr (the fawaz CDN) is unreachable in the user's region —
     the same Uzbek edition (Muhammad Sodik) exists on alquran.cloud
     (verified live: 200, CORS *), so uz now fetches from there. */
  /* v2.14: cloud's uzb-muhammadsodikmu serves the ARABIC text (verified
     live — a cloud quirk); uz.sodik serves the real Uzbek (verified live).
     Same id as the uz VOICE (uz.sodik-audio) — text and voice by the same
     translator, Muhammad Sodik. */
  uz: { fetch: 'cloud:uz.sodik', name: 'Oʻzbekcha — Muhammad Sodik', rtl: false },
  off: null
};
/* ============ v2.13: the VERIFIED reciter tiers + online translations ============
   Every entry below was live-probed across the WHOLE Quran (13 points,
   ranged GET, real-MP3 signature check) before being included. Sources:
   mp3quran.net (244 reciters, 296 moshaf servers), quranicaudio.com (157
   qaris), everyayah.com (65 per-ayah folders) — tiers.js holds the data.
   Full-surah tiers play through the NATIVE stream player (the same path
   as the khutbah): media notification, Play/Pause/Stop in the shade,
   lock-screen controls, works with the screen off. everyayah folders are
   per-AYAH, so they run on the SAME per-ayah engine as the main RECITERS
   (highlight follows the verse; the widget shows the verse text). */
function tierList(kind) {
  const T = (typeof window.TIERS === 'object' && window.TIERS) ? window.TIERS : {};
  return Array.isArray(T[kind]) ? T[kind] : [];
}
function tierFind(kind, id) {
  return tierList(kind).find(t => t.id === id) || null;
}
/* ============ v2.13.1: ALL reciters IN the existing list ============
   One list for both selects (the Quran page's and Settings'), built once:
     · per-verse (built in)  — 32, verse highlight + translation phases
     · per-verse (everyayah)  — 65, the same engine, everyayah.com files
     · full surah (mp3quran + quranicaudio) — 453, the value IS the server
       URL: 'fs:url|Name' — plays through the NATIVE STREAM player (the
       khutbah path: shade controls, lock screen, screen-off).
   Every entry was live-verified across the whole Quran (13 points) before
   being listed. */
function fsValue(entry) {
  return 'fs:' + entry.url + '|' + entry.name + ' (' + entry.style + ')';
}
function fsParse(v) {
  if (String(v).indexOf('fs:') !== 0) return null;
  const rest = String(v).slice(3);
  const cut = rest.indexOf('|');
  if (cut < 0) return null;
  return { url: rest.slice(0, cut), name: rest.slice(cut + 1) };
}
/* v2.28 (user report: "when I'm listening to quran the translation voices
   are not coming — it's just reciting quran without any translation, I
   checked every language"): 453 of the 546 reciters are FULL-SURAH (fs:)
   archives — one MP3 per surah, so a translation voice can NEVER be
   interleaved between ayahs. The user had one of those picked while
   switching translation voices: every language "did nothing".
   THE FIX: when a translation mode is on and the picked reciter is fs:,
   playAyah now resolves the SAME reciter's per-verse (everyayah) folder
   when one exists — same voice, real translation phases — and otherwise
   falls back to the built-in per-verse default, saying so clearly. */
function fsPerVerseEquivalent(fsValue) {
  const f = fsParse(fsValue);
  if (!f) return null;
  try {
    /* the fs: label carries a style suffix ("Yasser ad-Dussary
       (Murattal)") while everyayah lists the bare name — strip it, and
       also normalize the case/spacing variants ("ad-/Ad-") */
    const want = String(f.name || '').replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()
                   .replace(/\s*ad-/g, ' ').replace(/\s+/g, ' ');
    const ea = tierList('everyayah');
    const hit = ea.find(t => String(t.name || '').trim().toLowerCase()
                   .replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*ad-/g, ' ').replace(/\s+/g, ' ') === want);
    if (hit) return 'everyayah:' + hit.folder;
  } catch (e) {}
  return null;
}
function fsUrlAt(server, n) {
  return String(server).replace(/\/$/, '') + '/' + String(n).padStart(3, '0') + '.mp3';
}
let __RECITER_OPTIONS = null;
function allReciterOptions() {
  if (__RECITER_OPTIONS) return __RECITER_OPTIONS;
  const out = [];
  /* per-verse: the 32 built-in (value = the existing RECITERS key).
     v2.18 (user report: "make it clear that Mishary Rashid Alafasy is the
     default reciter"): the default reciter is labeled DEFAULT right in the
     picker — and the same note rides the summary line. */
  Object.entries(RECITERS).forEach(([k, r]) => {
    if (r.translation) return;
    out.push({ group: 'Per-verse — built in · verse highlight · pairs with translation',
      value: k,
      label: (k === 'alafasy' ? 'DEFAULT — ' : '') + r.name });
  });
  /* per-verse: everyayah (value = everyayah:Folder) */
  tierList('everyayah').forEach(t => {
    out.push({ group: 'Per-verse — everyayah.com', value: 'everyayah:' + t.folder, label: t.name + ' — ' + t.style + ' · verse-by-verse · pairs with translation' });
  });
  /* v2.15 (user request): divided sections with CLEAR capability notes —
     per-verse reciters highlight each verse and pair with a translation
     voice; full-surah reciters are one file per surah (no verse
     highlighting, no paired translation voice — that is how those
     archives are built). Said plainly in every label + the group name. */
  tierList('mp3quran').forEach(t => out.push({ group: 'Full surah — one file per surah · mp3quran.net', value: fsValue(t), label: t.name + ' — ' + t.style + ' · full surah · no paired translation' }));
  tierList('quranicaudio').forEach(t => out.push({ group: 'Full surah — one file per surah · quranicaudio.com', value: fsValue(t), label: t.name + ' — ' + t.style + ' · full surah · no paired translation' }));
  __RECITER_OPTIONS = out;
  return out;
}
/* validity for ANY value the list can hold (used by the migration + play) */
function reciterValueValid(v) {
  const s = String(v || '');
  if (RECITERS[s] && !RECITERS[s].translation) return true;
  if (s.indexOf('everyayah:') === 0) return true;
  if (fsParse(s)) return true;
  return false;
}
/* what the label is for any value (settings sub + summaries) */
function reciterValueName(v) {
  const s = String(v || '');
  if (RECITERS[s] && !RECITERS[s].translation) return RECITERS[s].name;
  if (s.indexOf('everyayah:') === 0) {
    const folder = s.slice(10);
    const t = tierList('everyayah').find(x => x.folder === folder);
    return t ? (t.name + ' — ' + t.style + ' · everyayah') : ('everyayah · ' + folder);
  }
  const f = fsParse(s);
  if (f) return f.name;
  return '';
}
/* migrate a v2.13 saved tier/choice to the new value form (once) */
function migrateOldReciterValue() {
  const cur = String(Store.get('quran.reciter', 'alafasy') || 'alafasy');
  if (reciterValueValid(cur)) return cur;      /* already fine */
  /* a v2.13 'quran.tier' {kind,id} becomes an fs:/everyayah: value */
  const tc = tierChoice();
  if (tc && tierFind(tc.kind, tc.id)) {
    const e = tierFind(tc.kind, tc.id);
    let nv = null;
    if (e.url) nv = fsValue(e);
    else if (e.folder) nv = 'everyayah:' + e.folder;
    if (nv) { Store.set('quran.reciter', nv); return nv; }
  }
  Store.set('quran.reciter', 'alafasy');
  return 'alafasy';
}
/* the current full-surah tier choice {kind, id} — persisted */
function tierChoice() {
  try { return JSON.parse(Store.get('quran.tier', '') || 'null'); } catch (e) { return null; }
}
/* does a tier entry exist (for the reciter picker's "Full surah" row)? */
/* build the playable URL for a tier entry at surah n */
function tierUrl(entry, n) {
  if (!entry) return '';
  const pad = String(n).padStart(3, '0');
  if (entry.url) return entry.url.replace(/\/$/, '') + '/' + pad + '.mp3';           /* mp3quran / quranicaudio */
  if (entry.folder) {                                                               /* everyayah: SSSAAA per ayah */
    return 'https://everyayah.com/data/' + entry.folder + '/' + pad + '001.mp3';
  }
  return '';
}
/* v2.13: play a full-surah tier recitation through the native stream
   player. Falls back to the browser Audio element (in-tab) when there
   is no bridge — same rule as the khutbah. */
/* ============ v2.18: the stream ADVANCE/SEEK helper ============
   (user reports: "the arrows are not working when they are starting the next
   surah, the quran page is not changing, the controller still shows surah 1")
   ROOT CAUSE (device): every advance used tierStop() first, which fires a
   streamStop intent at the service; the end-of-stream path had ALREADY stopped
   the service, so the stale stop intent raced the fresh streamStart — when the
   stop landed after the start it KILLED the new stream, and the page/pill
   froze on the old surah. Also the restart rebuilt the URL from the DROPDOWN
   value, not from the stream that is actually playing.
   FIX: tierAdvanceTo(n) advances the RUNNING stream WITHOUT any stop intent
   (ACT_STREAM replaces the stream in place on the service), rebuilding the
   next URL from tierState's OWN identity — and syncing the page, the pill,
   the surah select and the widget in every path. */
function tierAdvanceTo(n) {
  if (!tierState) return false;
  if (!(n >= 1 && n <= 114)) return false;
  const keep = tierState;
  /* rebuild the next URL from the STREAM's own identity — never from the
     dropdown (they can differ; the dropdown is a picker, the stream is
     what is actually sounding) */
  let url = '';
  if (keep.kind === 'fs' || String(keep.url || '').indexOf('.mp3') > -1) {
    const server = String(keep.url || '').replace(/\/\d{3}\.mp3$/, '');
    url = server.replace(/\/$/, '') + '/' + String(n).padStart(3, '0') + '.mp3';
  } else {
    const entry = tierFind(keep.kind, keep.id);
    url = tierUrl(entry, n);
  }
  if (!url) { tierStop(); toast('That reciter is unavailable right now'); return true; }
  /* NO tierStop here — no stop intent: the service's ACT_STREAM replaces
     the stream in place. This kills the stop/start race at its root. */
  tierState = { on: true, playing: true, kind: keep.kind, id: keep.id, surah: n, url: url, native: false, suppressStopUntil: Date.now() + 2500 };
  /* the page follows: surah select + custom label + render + scroll top */
  const selEl = $('q-surah');
  if (selEl) { selEl.value = n; try { csSyncBtn(selEl); } catch (e) {} }
  Store.set('quran.surah', n);
  currentAyah = 0; quranPhase = 'ar';
  try { renderSurah(); } catch (e) {}
  try { const pages = $('pages'); if (pages) pages.scrollTop = 0; } catch (e) {}
  quranMiniSync();
  try { pushWidgetPayload(); } catch (e) {}
  const nm = reciterValueName(keep.id) || (keep.kind === 'fs' ? String(keep.id).replace(/^.*\|/, '') : '') || 'Recitation';
  if (Bridge.streamStart(url, nm, nm + ' · Surah ' + n)) { tierState.native = true; return true; }
  const a = new Audio(url);
  tierState.audio = a;
  a.onplay = () => { if (tierState.on) { tierState.playing = true; quranMiniSync(); } };
  a.onpause = () => { if (tierState.on) { tierState.playing = false; quranMiniSync(); } };
  a.onended = () => window.tierDone();
  a.onerror = () => { tierStop(); toast('Could not stream this recitation — check your connection'); };
  try { a.play().catch(() => {}); } catch (e) {}
  return true;
}

function tierStop() {
  if (tierState && tierState.native) { try { Bridge.streamStop(); } catch (e) {} }
  if (tierState && tierState.audio) {
    const dead = tierState.audio;
    /* v2.17 (sweep): detach the old stream's handlers BEFORE pausing — a
       paused-but-loading Audio can still fire onerror/onended a beat later,
       and those would call tierDone/tierStop on the NEW stream. */
    try { dead.onended = null; dead.onerror = null; dead.onplay = null; dead.onpause = null; } catch (e) {}
    try { dead.pause(); } catch (e) {}
  }
  tierState = null;
  quranMiniSync();
}
function tierToggle() {
  if (!tierState) return false;
  if (tierState.native) {
    /* v2.13.1: flip the local flag optimistically (khToggle does the
       same) — the service's next state push confirms it; without this
       the pill button showed the stale icon until the push landed. */
    if (Bridge.streamToggle()) { tierState.playing = !tierState.playing; quranMiniSync(); return true; }
    return false;
  }
  try {
    if (tierState.playing) tierState.audio.pause();
    else tierState.audio.play();
    return true;
  } catch (e) { return false; }
}
let tierState = null;
/* the native stream player pushes this when a tier stream ends. v2.13:
   the Java service pushes STREAM events to the KHUTBAH handlers (one
   family per service) — the tier piggybacks on those pushes, so these
   wrappers exist for the browser test only; on the app, khutbahState/
   khutbahDone also drive the tier (see the tier piggyback below). */
window.tierDone = function () {
  try {
    /* v2.15: a full-surah stream that finishes ADVANCES to the next surah
       with the same reciter — like every music app.
       v2.18 (user report: "when they are reciting a different surah the
       quran page is not changing, the arrows are not working, the
       controller still shows surah 1"): the old path called tierStop()
       first — on the device that fired a stale stop intent which raced
       the new start and killed the fresh stream (the page then froze on
       the old surah). tierAdvanceTo(n) starts the next surah with NO stop
       (the service replaces the stream in place) and syncs page + pill
       + widget from the STREAM's own identity. */
    if (tierState && !(typeof khState === 'object' && khState.on)) {
      const n = +tierState.surah;
      if (n > 0 && n < 114) { tierAdvanceTo(n + 1); return; }
      tierStop();
    }
  } catch (e) { try { tierStop(); } catch (e2) {} }
};
window.tierState = function (st) {
  try {
    if (!tierState || !st) return;
    /* v2.16: a 'stopped' push right after an auto-advance is the OLD
       stream's death rattle (the service clears itself after khutbahDone)
       — ignore it when a NEW stream of the same reciter already runs. */
    if (st.stopped) {
      if (tierState.suppressStopUntil && Date.now() < tierState.suppressStopUntil) return;
      tierStop();
      return;
    }
    tierState.playing = !!st.playing;
    quranMiniSync();
  } catch (e) {}
};
/* v2.13: the tier piggyback is installed at the REAL khutbah handlers
   (see window.khutbahState near the khutbah engine) — this block only
   keeps the browser-side tier handlers; the routing lives there. */
/* the mini pill + the Play button follow the tier while it sounds */
function tierMiniSync() {
  if (!tierState) return false;
  /* V231-FIX (B19 hardening): while a khutbah sounds, the global mini
     pill belongs to NOBODY — the khutbah is controlled from the Friday
     banner, its picker row and the notification. No tier path may show
     the pill over it. (Direct hide — calling quranMiniSync here would
     re-enter tierMiniSync and loop.) */
  /* V231-FIX (B19 hardening) → V234 (B37): while a khutbah sounds, the
     global mini pill belongs to NOBODY — the khutbah is controlled from
     the Friday banner, its picker row, its sheet and the notification.
     No tier path may show the pill over it. (Direct hide — calling
     quranMiniSync here would re-enter tierMiniSync and loop.) */
  if (typeof khState === 'object' && khState.on) { const m = $('q-mini'); if (m) { m.dataset.kh = ''; m.classList.remove('show'); } return false; }
  const mini = $('q-mini');
  if (mini) {
    /* v2.14 (user report: "weird name 'recitation surah 1' — our player
       used to show the surah name always"): fs: values find nothing in
       TIERS (tierFind('fs', ...)), so the label fell back to
       'Recitation · · Surah 1'. The pill now names the RECITER (the value
       the user picked in the list — fs: carries it after '|') and the
       SURAH, like the player always did. */
    let nm = '', sty = '';
    /* v2.18: the pill names the reciter of the STREAM THAT IS SOUNDING —
       resolved from tierState's own id first (v2.17 read the dropdown, so
       after a Settings change the pill named the wrong reciter). */
    if (tierState.kind === 'fs' || String(tierState.id).indexOf('fs:') > -1) {
      const f = fsParse(String(tierState.id)) || fsParse($('q-reciter') ? $('q-reciter').value : '');
      nm = f ? f.name : '';
      sty = 'Full surah';
    } else {
      const e = tierFind(tierState.kind, tierState.id) || { name: '', style: '' };
      nm = e.name; sty = e.style;
    }
    if (!nm) nm = reciterValueName(String(tierState.id || ($('q-reciter') ? $('q-reciter').value : ''))) || 'Recitation';
    const sur = (window.QURAN || []).find(s => s.n === +tierState.surah);
    /* v2.14 FIX (caught live by a MutationObserver): never write
       qm-info.textContent — that REPLACES the <b id=qm-title> and
       <span id=qm-sub> children, and every later lookup of qm-title
       returned null. Write the child nodes only. */
    const qt0 = $('qm-title'), qs0 = $('qm-sub');
    if (qt0) qt0.textContent = nm.replace(/ — .*/, '');
    if (qs0) qs0.textContent = (sty ? sty + ' · ' : '') + 'Surah ' + (sur ? sur.name : tierState.surah);
    const tg = $('qm-toggle');
    if (tg) tg.innerHTML = (tierState.playing ? ICONS.pause : ICONS.play) + ' <b>' + (tierState.playing ? 'Pause' : 'Play') + '</b>';
    /* v2.14: the pill's TITLE row names the surah (the user's old player
       always showed it); qm-info carries the reciter. */
    /* the sub row: the style + surah (title above carries the reciter) */
    const qt = $('qm-title'), qs2 = $('qm-sub');
    if (qt) qt.textContent = nm.replace(/ — .*/, '');
    if (qs2) qs2.textContent = (sty ? sty + ' · ' : '') + 'Surah ' + (sur ? sur.name : tierState.surah) + ' · tap to open';
    mini.dataset.kh = '';
    /* v2.15 (user report: "when listening to quran the player is staying
       in the quran page only — we already have play and pause buttons
       right there, why an extra player"): the pill NEVER shows on the
       Quran page. The Quran page has its own Pause/Play + the verse
       highlight; a second controller there was a pure bug. The regular
       quranMiniSync already had this guard — the tier path didn't. */
    mini.classList.toggle('show', currentPage !== 'quran');
  }
  return true;
}
let quranAudio = null, quranPlaying = false, currentAyah = 0, quranFellBack = false;
/* v3.4.0: on the app, playback lives in the NATIVE QuranService — this
   flag marks that state (set by playAyah's hand-off and by the service's
   window.quranNativeState pushes). */
let quranNativeActive = false;
/* v1.4 FIX: voiceBitrate was REFERENCED but never defined — every
   non-native path that built a reciter URL threw a ReferenceError. Some
   editions only serve at 64 kbps; the rest use 128. */
const VOICE_BITRATE = { 'ur.khan': 64, 'en.walk': 192, 'fr.leclerc': 128, 'tr.vakfi-audio': 128, 'uz.sodik-audio': 128, 'zh.chinese': 128, 'ru.kuliev-audio': 128 };
function voiceBitrate(ed) {
  try { return VOICE_BITRATE[ed] || 128; } catch (e) { return 128; }
}
/* ============ v2.28: the Quran font size (A+ / A−) ============
   (user report: "increasing and decreasing the font is not in the quran
   — fix this") ONE shared scale for BOTH Quran surfaces — the main Quran
   page's verse cards and the full mushaf reader — stored once, applied
   as a CSS variable so every Arabic text follows it live. Range 0.8×–
   1.5× in 0.1 steps; the buttons live in the reader's settings sheet
   and in the main Quran page's Read section. */
function quranScale() {
  let v = parseFloat(Store.get('quran.scale', 1));
  if (!(v >= 0.8) || v > 1.5) v = 1;
  return v;
}
function quranScaleApply() {
  try {
    document.documentElement.style.setProperty('--q-scale', String(quranScale()));
    document.querySelectorAll('[data-qscale-label]').forEach(el => {
      el.textContent = Math.round(quranScale() * 100) + '%';
    });
    document.querySelectorAll('.qsize-btn.plus').forEach(el => {
      el.disabled = quranScale() >= 1.5;
      el.style.opacity = el.disabled ? '.45' : '';
    });
    document.querySelectorAll('.qsize-btn.minus').forEach(el => {
      el.disabled = quranScale() <= 0.8;
      el.style.opacity = el.disabled ? '.45' : '';
    });
  } catch (e) {}
}
function quranScaleStep(delta) {
  let v = Math.round((quranScale() + delta) * 10) / 10;
  v = Math.max(0.8, Math.min(1.5, v));
  Store.set('quran.scale', String(v));
  quranScaleApply();
  toast('Quran text size: ' + Math.round(v * 100) + '%');
  try { renderSurah(); } catch (e) {}   /* re-flow the reading cards */
  try { fqRender(null); } catch (e) {}   /* re-render the mushaf page */
}
/* bind a size control (the same control is used in two places) */
function quranScaleBind(root) {
  const host = root || document;
  host.querySelectorAll('.qsize-btn.plus').forEach(b => { b.onclick = () => quranScaleStep(+0.1); });
  host.querySelectorAll('.qsize-btn.minus').forEach(b => { b.onclick = () => quranScaleStep(-0.1); });
}
function ayahAudioUrl(n, a, edition) {
  const sur = (window.QURAN || []).find(s => s.n === n);
  const g = (sur ? sur.start : 0) + a;
  const ed = edition || ((RECITERS[$('q-reciter').value] || RECITERS.alafasy).id);
  /* v2.13: everyayah:Folder plays per-ayah files from everyayah.com */
  if (String(ed).indexOf('everyayah:') === 0) {
    return 'https://everyayah.com/data/' + String(ed).substring(10) + '/' + String(n).padStart(3, '0') + String(a).padStart(3, '0') + '.mp3';
  }
  /* v3.3.10: per-voice bitrate — some editions stream only at 64 kbps
     (ur.khan is 403 at 128 but serves at 64). voiceBitrate is probed-live
     data; falling back to 128 keeps every other voice identical. */
  return 'https://cdn.islamic.network/quran/audio/' + voiceBitrate(ed) + '/' + ed + '/' + g + '.mp3';
}
/* v3.3.4: the active listen mode + which half of an ayah is playing.
   'ar' phase = the recitation, 'tr' phase = the translation voice that
   follows it when a translation mode is selected. */
function listenMode() { return LISTEN_MODES[Store.get('quran.mode', 'ar')] || LISTEN_MODES.ar; }
let quranPhase = 'ar';
/* ============ v1.1: Quran SEARCH ============
   Three scopes, all offline (data.js): Surah (number, name, meaning, Arabic
   name) · Translation (the text of the selected translation) · Arabic
   (Uthmani text, matched without diacritics so a plain keyboard finds it).
   Tapping a result opens the surah AT that verse (and recites from it while
   a recitation is running). v1.0 only had the 114-row dropdown. */
let qScope = Store.get('quran.search.scope', 'surah');
if (qScope !== 'surah' && qScope !== 'tr' && qScope !== 'ar') qScope = 'surah';
let qTimer = null;
const AR_NORM = {};
function normAr(s) {
  /* strip every diacritic / Quranic annotation mark, unify letter variants */
  return String(s == null ? '' : s)
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08E1\u08E3-\u08FF\u200C-\u200F]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ـ/g, '')
    .replace(/\s+/g, ' ').trim();
}
function skeleton(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function quranSearchPlaceholder() {
  return qScope === 'tr' ? 'Search the translation…' : (qScope === 'ar' ? 'ابحث في القرآن…' : 'Search surahs — name, number or topic…');
}
function quranSearchRun() {
  const box = $('q-search-results'); if (!box) return;
  const inp = $('q-search');
  const q = (inp && inp.value || '').trim();
  if (!q) { box.innerHTML = ''; return; }
  const MAX = 40, out = [];
  let total = 0;
  const Q = window.QURAN || [];
  if (qScope === 'surah') {
    const qs = skeleton(q), ql = q.toLowerCase(), qa = normAr(q);
    Q.forEach(s => {
      /* v1.1 FIX (found by the test run): an Arabic query has an EMPTY latin
         skeleton, and "'' includes ''" is true — every surah matched. Each
         clause now runs only when that query form is non-empty. */
      if (String(s.n) === q || (qs && skeleton(s.name).includes(qs)) || (ql && /^[a-z0-9]/i.test(q) && String(s.mean || '').toLowerCase().includes(ql)) || (qa && normAr(s.arabic).includes(qa))) out.push({ kind: 'surah', n: s.n });
    });
  } else if (qScope === 'tr') {
    let tk = $('q-trans') ? $('q-trans').value : 'en';
    /* v2.16: 'off' means no translation text to search — the results label
     says so instead of silently searching the bundled English. */
    /* v2.16: 'off' means no translation text to search — the loop below
       runs over NOTHING and the results label says so; the old code fell
       through to the bundled English. */
    const offTr = tk === 'off';
    if (!offTr && !Object.prototype.hasOwnProperty.call(TRANSLATIONS, tk)) tk = 'en';
    const ft = !offTr && TRANSLATIONS[tk] && TRANSLATIONS[tk].fetch ? trFetchEd(TRANSLATIONS[tk]) : null;
    const field = !offTr && TRANSLATIONS[tk] && TRANSLATIONS[tk].field ? TRANSLATIONS[tk].field : 'en';
    const ql = q.toLowerCase();
    if (offTr) {
      /* v2.16: paint the honest message through the SAME flow (empty out
         + the scope-specific no-match line would mislead; say the truth) */
      box.innerHTML = '';
      const none = document.createElement('div');
      none.className = 'qsr-more';
      none.textContent = 'Translation is off — pick a translation above to search it';
      box.appendChild(none);
      return;
    }
    Q.forEach(s => {
      let arr = s[field] || [];
      if (ft) {
        const cached = trCacheGet(ft.id, s.n);
        arr = cached || s.en || [];
      }
      for (let i = 0; i < arr.length; i++) {
        const txt = stripFootnotes(arr[i] == null ? '' : arr[i]);   /* v3.2: no footnote markers in results */
        const idx = txt.toLowerCase().indexOf(ql);
        if (idx >= 0) { total++; if (out.length < MAX) out.push({ kind: 'ayah', n: s.n, a: i + 1, txt, idx, len: ql.length }); }
      }
    });
  } else {
    const qa = normAr(q);
    Q.forEach(s => {
      if (!AR_NORM[s.n]) AR_NORM[s.n] = (s.ar || []).map(normAr);
      AR_NORM[s.n].forEach((t, i) => {
        if (t.includes(qa)) { total++; if (out.length < MAX) out.push({ kind: 'ayah', n: s.n, a: i + 1, ar: true }); }
      });
    });
  }
  box.innerHTML = '';
  if (!out.length) {
    const none = document.createElement('div');
    none.className = 'qsr-more';
    none.textContent = qScope === 'surah' ? 'No surah matches — try the name, a number or a topic' : 'No verse matches — try fewer or other words';
    box.appendChild(none);
    return;
  }
  out.forEach(r => {
    const s = Q.find(x => x.n === r.n) || { name: '', mean: '' };
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'qsr';
    if (r.kind === 'surah') {
      b.innerHTML = '<span class="qsr-h">Surah ' + r.n + ' · ' + (s.ayahs || '') + ' ayahs</span><span class="qsr-t">' + esc(s.name) + ' — ' + esc(s.mean) + '</span>';
    } else if (r.ar) {
      b.innerHTML = '<span class="qsr-h">' + esc(s.name) + ' : ' + r.a + '</span><span class="qsr-t ar">' + esc(quranAyahAr(s.n, r.a, null, quranScriptOn())) + '</span>';   /* V245 → V247 engine text */
    } else {
      const pre = Math.max(0, r.idx - 40), post = Math.min(r.txt.length, r.idx + r.len + 90);
      b.innerHTML = '<span class="qsr-h">' + esc(s.name) + ' : ' + r.a + '</span><span class="qsr-t">' +
        (pre > 0 ? '…' : '') + esc(r.txt.slice(pre, r.idx)) + '<mark>' + esc(r.txt.slice(r.idx, r.idx + r.len)) + '</mark>' +
        esc(r.txt.slice(r.idx + r.len, post)) + (post < r.txt.length ? '…' : '') + '</span>';
    }
    b.onclick = () => openSurahAt(r.n, r.a || 1);
    box.appendChild(b);
  });
  if (total > MAX) {
    const more = document.createElement('div');
    more.className = 'qsr-more';
    more.textContent = (total - MAX) + ' more matches — type more to narrow';
    box.appendChild(more);
  }
}
function clearQuranSearch() {
  clearTimeout(qTimer);
  const box = $('q-search-results'); if (box) box.innerHTML = '';
  const inp = $('q-search'); if (inp && inp.value) inp.value = '';
}
function initQuranSearch() {
  /* v2.17: enterkeyhint moved from static HTML (old validator schemas reject it)
     to here — same keyboard 'Search' key on device, schema-clean markup. */
  try { const qsi = document.getElementById('q-search'); if (qsi) qsi.enterKeyHint = qsi.dataset.enterkey || 'search'; } catch (e) {}
  const inp = $('q-search'), scopes = $('q-scopes');
  if (!inp || !scopes) return;
  inp.placeholder = quranSearchPlaceholder();
  const paint = () => scopes.querySelectorAll('.q-scope').forEach(x => x.classList.toggle('on', x.dataset.scope === qScope));
  scopes.querySelectorAll('.q-scope').forEach(b => {
    b.onclick = () => {
      qScope = b.dataset.scope; Store.set('quran.search.scope', qScope);
      inp.placeholder = quranSearchPlaceholder();
      paint();
      quranSearchRun();
    };
  });
  inp.oninput = () => { clearTimeout(qTimer); qTimer = setTimeout(quranSearchRun, 150); };
  inp.onkeydown = e => { if (e.key === 'Enter') { clearTimeout(qTimer); quranSearchRun(); } };
}
/* opens a surah at a verse: scrolls there and flashes it; while a recitation
   is running it also re-starts the sound from that verse */
function openSurahAt(n, a) {
  const sel = $('q-surah'); if (!sel) return;
  clearQuranSearch();
  const running = quranNativeActive || !!(quranAudio && !quranAudio.paused && !quranAudio.ended);
  sel.value = n; csSyncBtn(sel);
  Store.set('quran.surah', n);
  currentAyah = a; quranPhase = 'ar';
  if (running) { renderSurah(); playAyah(a, 'ar'); }
  else { stopQuranAudio(); renderSurah(); }
  if (currentPage !== 'quran') showPage('quran');
  try {
    const el = document.querySelector('#quran-body [data-a="' + a + '"]');
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.classList.remove('seek'); void el.offsetWidth; el.classList.add('seek');
      setTimeout(() => el.classList.remove('seek'), 1700);
    }
  } catch (e) {}
}
/* v1.1: the two option groups (Listen / Read) fold; the summary shows the
   current choices, so the five dropdown lines no longer fill the page. */
function initQuranSections() {
  [['q-sec-listen', 'listen'], ['q-sec-read', 'read']].forEach(([id, key]) => {
    const sec = $(id), head = $(id + '-head'); if (!sec || !head) return;
    const open = +Store.get('quran.ui.' + key, 0) ? true : false;
    sec.classList.toggle('open', open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    head.onclick = () => {
      const o = sec.classList.toggle('open');
      Store.set('quran.ui.' + key, o ? 1 : 0);
      head.setAttribute('aria-expanded', o ? 'true' : 'false');
    };
  });
  /* V32 (user report: "in main quran page the listen and read when im
     expanding then im clicking somewhere it has to close by itself why
     it is just kep open"): a tap ANYWHERE outside the two sections folds
     them — except inside the sections themselves and the bottom sheet
     (choosing from a select's sheet must not snap the section shut). */
  if (!document.__qsecOutsideBound) {
    document.__qsecOutsideBound = true;
    document.addEventListener('click', ev => {
      try {
        if (currentPage !== 'quran') return;
        const t = ev.target && ev.target.closest ? ev.target : null;
        if (!t) return;
        if (t.closest('.q-sec') || t.closest('#sheet') || t.closest('.cs-btn') || t.closest('#q-mini')) return;
        if (!(document.getElementById('q-sec-listen') || {}).classList.contains('open') &&
            !(document.getElementById('q-sec-read') || {}).classList.contains('open')) return;
        collapseQuranSections();
      } catch (e) {}
    });
  }
}
function collapseQuranSections() {
  [['q-sec-listen', 'listen'], ['q-sec-read', 'read']].forEach(([id, key]) => {
    const sec = $(id), head = $(id + '-head'); if (!sec || !head) return;
    sec.classList.remove('open'); Store.set('quran.ui.' + key, 0);
    head.setAttribute('aria-expanded', 'false');
  });
}
/* v1.2: open a given surah (widget Read button deep-link) and keep the
   widget's own surah chooser in sync with whatever the page selects. */
window.__openSurah = function (n) {
  try {
    const sel = $('q-surah');
    if (!sel || !window.QURAN) return false;
    if (n >= 1 && n <= 114) {
      sel.value = String(n);
      renderSurah();
      if (HAS_BRIDGE && NoorBridge.widgetSurah) { try { NoorBridge.widgetSurah(+n); } catch (e) {} }
      return true;
    }
  } catch (e) {}
  return false;
};
function quranUiSync() {
  const rsel = $('q-reciter');
  const mode = listenMode();
  const sl = $('q-sum-listen');
  if (sl) {
    /* v2.18 (user report: "when I select someone else the Listen line still
       says Mishary Rashid Alafasy"): the old line resolved only built-in
       per-verse keys and fell back to the default for EVERY full-surah or
       everyayah reciter. reciterValueName() resolves all three families —
       the summary now names the reciter the user actually picked. */
    const rawName = reciterValueName(rsel ? rsel.value : '') || RECITERS.alafasy.name;
    const isDefault = !rsel || !rsel.value || rsel.value === 'alafasy';
    sl.textContent = (isDefault ? 'Default: ' : '') + rawName.replace(/^(Murattal|Qira'at) — /, '') + ' · ' + mode.name.replace('Arabic, then ', 'Arabic + ');
  }
  const sr = $('q-sum-read'), tsel = $('q-trans'), vsel = $('q-view');
  /* v1.2: the Read summary now always names the active translation — the
     user saw "nothing" there because the summary only updated on change. */
  if (sr) {
    const tk = tsel ? tsel.value : 'en';
    const tn = TRANSLATIONS[tk] ? (TRANSLATIONS[tk].name || 'No translation') : 'No translation';
    /* v2.16 (wire-up of the v2.15 note): 610 reading translations WORK on
       the page, but the LISTEN pairing exists only where a translation
       VOICE was live-verified across the whole Quran (en/ur/fr/tr/uz/zh).
       Any other language: the page shows its translation, the voice phase
       stays Arabic-only — said plainly in the Read summary, no silence. */
    const voiceLangs = { en: 1, ur: 1, fr: 1, tr: 1, uz: 1, zh: 1 };
    const hasVoice = tk === 'off' || !!(TRANSLATIONS[tk] && (TRANSLATIONS[tk].field || voiceLangs[String(tk).split('.')[0]]));
    const noVoiceNote = (hasVoice || tk === 'off') ? '' : ' · reading only — no verified translation voice (listen stays Arabic)';
    const vn = (vsel && vsel.selectedOptions[0]) ? vsel.selectedOptions[0].textContent : '';
    sr.textContent = vn + (TRANSLATIONS[tk] && vn.indexOf('Arabic only') < 0 ? ' · ' + tn : '') + (quranScriptOn() === 'indopak' ? ' · Indo-Pak mushaf text' : '') + noVoiceNote;
  }
}
/* v1.1: previous / next surah — the arrows around the picker AND the footer
   under every surah. While a recitation is running they skip to the
   neighbour and KEEP reciting (like the notification's Prev / Next). */
function goSurah(delta) {
  const sel = $('q-surah'); if (!sel) return;
  const n = +sel.value + delta;
  if (!(n >= 1 && n <= 114)) return;
  /* v2.15: the arrows always worked for the per-ayah engine; for a tier
     stream they now move the STREAM to the new surah on the same reciter.
     v2.18: via tierAdvanceTo — no stop/start race (the old path's stale
     stop intent could kill the fresh stream on device), URL rebuilt from
     the stream's own identity, page + pill + widget all sync. */
  if (tierState) { tierAdvanceTo(n); return; }
  const running = quranNativeActive || !!(quranAudio && !quranAudio.paused && !quranAudio.ended);
  sel.value = n; csSyncBtn(sel);
  Store.set('quran.surah', n);
  currentAyah = 0; quranPhase = 'ar';
  if (running) { renderSurah(); playAyah(1, 'ar'); }
  else { stopQuranAudio(); renderSurah(); }
  try { const pages = $('pages'); if (pages) pages.scrollTop = 0; } catch (e) {}
}
function appendSurahNav(body, n) {
  const Q = window.QURAN || [];
  const nameOf = k => esc(((Q.find(s => s.n === k) || {}).name) || '');
  const prev = n > 1, next = n < 114;
  const nav = document.createElement('div');
  nav.className = 'q-surah-nav';
  nav.innerHTML =
    '<button type="button" class="qnav-b"' + (prev ? ' data-go="-1"' : ' disabled aria-disabled="true"') + '>' +
      '<span class="qnav-arrow">' + ICONS.chevL + '</span><div><span>Previous surah</span><small>' + (prev ? nameOf(n - 1) : 'Beginning of the Mushaf') + '</small></div></button>' +
    '<button type="button" class="qnav-b next"' + (next ? ' data-go="1"' : ' disabled aria-disabled="true"') + '>' +
      '<div><span>Next surah</span><small>' + (next ? nameOf(n + 1) : 'End of the Mushaf') + '</small></div><span class="qnav-arrow flip">' + ICONS.chevL + '</span></button>';
  nav.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => goSurah(+b.dataset.go); });
  body.appendChild(nav);
  const p = $('q-prev'), x = $('q-next');
  if (p) p.disabled = !prev;
  if (x) x.disabled = !next;
}
function initQuran() {
  /* v2.28: the stored Arabic text size (A+ / A−) + its buttons */
  try { quranScaleApply(); quranScaleBind(document); } catch (er) {}
  /* v2.15: the full catalog lands in BOTH selects before anything reads
     them; a saved dead key is migrated to its live row. */
  try {
    installCatalogTranslations();
    const qt = $('q-trans');
    if (qt) {
      let saved = migrateTranslationKey(Store.get('quran.trans', 'en'));
      /* v2.23: first open / a never-chosen 'en' becomes ARABIC (the new
         default); an explicit user pick (transChosen) is never touched. */
      if (!Store.get('quran.transChosen', 0) && saved === 'en') saved = 'ar';
      fillTranslationSelect(qt);
      qt.value = Object.prototype.hasOwnProperty.call(TRANSLATIONS, saved) ? saved : 'ar';
      Store.set('quran.trans', qt.value);
      csSyncBtn(qt);   /* v2.16: the rebuilt list + raw .value set left the button label stale */
    }
  } catch (e) {}
  const sel = $('q-surah');
  (window.QURAN || []).forEach(s => {
    const o = document.createElement('option');
    o.value = s.n; o.textContent = s.n + '. ' + s.name + ' — ' + s.mean;
    sel.appendChild(o);
  });
  sel.value = Store.get('quran.surah', 1);
  sel.onchange = () => {
  Store.set('quran.surah', +sel.value);
  currentAyah = 0;
  /* v2.15: a running full-surah stream follows the new surah (same
     reciter) instead of leaving the old audio sounding. */
  if (tierState) { goSurah(0); return; }
  stopQuranAudio(); renderSurah();
};
  on('q-prev', () => goSurah(-1));
  on('q-next', () => goSurah(1));
  const rsel = $('q-reciter');
  /* v2.13.1: ALL reciters IN the existing select — 550 entries in three
     optgroups, no separate section, no extra button. */
  (() => {
    const groups = {};
    allReciterOptions().forEach(o => { (groups[o.group] = groups[o.group] || []).push(o); });
    Object.keys(groups).forEach(g => {
      const og = document.createElement('optgroup');
      og.label = g;
      groups[g].forEach(o => {
        const el = document.createElement('option');
        el.value = o.value; el.textContent = o.label;
        og.appendChild(el);
      });
      rsel.appendChild(og);
    });
  })();
  /* v3.3.7: a saved voice or mode whose edition was removed from the audio
     library is remapped to the default instead of failing on every play.
     v1.1: a saved TRANSLATION voice (v1.0 listed them as reciters) becomes
     the matching listen mode + the default reciter. */
  let savedRec = migrateOldReciterValue();
  if (RECITERS[savedRec] && RECITERS[savedRec].translation) {
    const mk = Object.keys(LISTEN_MODES).find(k => LISTEN_MODES[k].tr === RECITERS[savedRec].id);
    if (mk) Store.set('quran.mode', mk);
    savedRec = 'alafasy';
  }
  rsel.value = savedRec;
  rsel.onchange = () => {
  Store.set('quran.reciter', rsel.value);
  currentAyah = 0; quranPhase = 'ar'; quranFellBack = false;
  /* v2.28 (the translation-voice fix, picker side): picking a FULL-SURAH
     voice while a translation voice is chosen tells the user plainly what
     will happen — the same voice verse-by-verse if it exists, else the
     built-in default — BEFORE they wonder why the language changed. */
  try {
    const m = listenMode();
    if (m && m.tr && String(rsel.value).indexOf('fs:') === 0) {
      const eq = fsPerVerseEquivalent(rsel.value);
      toast(eq
        ? 'This voice plays verse-by-verse so your translation plays after every ayah'
        : 'Full-surah voices cannot pause for a translation — a translation voice switches to verse-by-verse playback');
    }
  } catch (e) {}
  /* v2.15 (user report: "when selecting a certain reciter after playing
     one surah they are just stopping"): switching reciter WHILE a
     full-surah stream sounds now restarts the stream on the NEW reciter
     at the same surah. The old code only called stopQuranAudio (which
     ignores the tier) so the old reciter kept sounding / everything
     died. */
  const wasTier = !!tierState;
  const n = +($('q-surah') ? $('q-surah').value : 1);
  if (wasTier) {
    /* v2.18: switching reciter while a stream sounds moves the LIVE stream
       to the new reciter at the same surah. The old code tierStop()'d first
       (stale stop intent raced the start on device — dead stream); now the
       old stream is simply replaced in place. The dropdown value IS the new
       reciter (the user just picked it), so build the URL from it. */
    try { tierState = null; quranMiniSync(); } catch (e) {}   /* no stop intent: ACT_STREAM replaces */
    const f = fsParse(rsel.value);
    if (f && f.url) {
      const url = fsUrlAt(f.url, n);
      tierState = { on: true, playing: true, kind: 'fs', id: rsel.value, surah: n, url: url, native: false, suppressStopUntil: Date.now() + 2500 };
      quranMiniSync();
      try { renderSurah(); } catch (e) {}
      if (Bridge.streamStart(url, f.name, f.name + ' · Surah ' + n)) { tierState.native = true; }
      else {
        const a = new Audio(url);
        tierState.audio = a;
        a.onplay = () => { if (tierState.on) { tierState.playing = true; quranMiniSync(); } };
        a.onpause = () => { if (tierState.on) { tierState.playing = false; quranMiniSync(); } };
        a.onended = () => window.tierDone();
        a.onerror = () => { tierStop(); toast('Could not stream this recitation — check your connection'); };
        try { a.play().catch(() => {}); } catch (e) {}
      }
      try { quranUiSync(); pushWidgetPayload(); } catch (e) {}
      return;
    }
    /* switched to a per-verse or everyayah reciter: the per-ayah engine
       takes over from ayah 1 — a REAL stop here (the engine changes), then
       the native per-ayah path plays the new reciter. */
    try { tierStop(); } catch (e) {}
    stopQuranAudio();
    currentAyah = 0; quranPhase = 'ar';
    try { playAyah(1, 'ar'); } catch (e) {}
    try { quranUiSync(); pushWidgetPayload(); } catch (e) {}
    return;
  }
  stopQuranAudio();
  quranUiSync();
  try { pushWidgetPayload(); } catch (e) {}
};
  /* v3.3.4: listen-with-translation mode (Arabic voice first, then the
     translation voice of the same ayah). Default: Arabic only. */
  const msel = $('q-mode');
  if (msel) {
    /* v3.3.7: a saved mode that no longer exists falls back to Arabic-only
       instead of failing to play. */
    let savedMode = Store.get('quran.mode', 'ar');
    if (!LISTEN_MODES[savedMode]) { savedMode = 'ar'; Store.set('quran.mode', 'ar'); }
    msel.value = savedMode;
    msel.onchange = () => { Store.set('quran.mode', msel.value); Store.set('quran.modeChosen', 1);
      quranPhase = 'ar'; quranFellBack = false;
      /* v2.27 (user report: "voice translations are not working now"):
         switching the translation voice while a FULL-SURAH stream plays
         only stopped the per-ayah engine — the fs: stream kept sounding
         the OLD choice, and the translation never seemed to change. The
         stream belongs to the OLD voice: stop it; the next Play uses the
         new mode. A per-ayah recitation stops the same way. */
      try { if (tierState) tierStop(); } catch (e) {}
      stopQuranAudio();
      quranUiSync(); try { pushWidgetPayload(); } catch (e) {} };
  }
  /* v3.3.0: translation picker — Saheeh International / Jalandhry / Hilali&Khan */
  const tsel = $('q-trans');
  if (tsel) {
    let savedT = Store.get('quran.trans', 'en');
    savedT = migrateTranslationKey(savedT);
    if (!Store.get('quran.transChosen', 0) && savedT === 'en') savedT = 'ar';   /* v2.23 default */
    if (!Object.prototype.hasOwnProperty.call(TRANSLATIONS, savedT)) { savedT = 'ar'; Store.set('quran.trans', 'ar'); }
    tsel.value = savedT;
    tsel.onchange = () => { Store.set('quran.trans', tsel.value); Store.set('quran.transChosen', 1); renderSurah(); quranUiSync(); if (qScope === 'tr') quranSearchRun(); };
  }
  const vsel = $('q-view');
  vsel.value = Store.get('quran.view', 'ar');
  vsel.onchange = () => { Store.set('quran.view', vsel.value); renderSurah(); quranUiSync(); };
  /* v3.2 R2: the ARABIC SCRIPT picker — six bundled fonts, one CSS
     variable, every Arabic surface follows. The choice persists and
     applies at boot too. */
  /* v2.22: hoisted to TOP LEVEL — the Full Quran reader (fullquran.js)
     builds its script picker from this table; a function-scoped const
     was invisible to it (fqOpenSettings threw and the popup died). */
  QURAN_FONTS = {
    amiri:              { css: "'AmiriQuran','Amiri',serif",            name: 'Amiri Quran' },
    qpchafs:            { css: "'QPCHafs','AmiriQuran',serif",          name: 'QPC Hafs (Madani)' },
    digitalkhatt:       { css: "'DigitalKhatt','AmiriQuran',serif",     name: 'Digital Khatt (Old Madina)' },
    kfgqpcnastaleeq:    { css: "'KFGQPCNastaleeq','AmiriQuran',serif",  name: 'KFGQPC Nastaleeq' },
    indopaknastaleeq:   { css: "'IndoPakNastaleeq','AmiriQuran',serif", name: 'IndoPak Nastaleeq' },
    amiri_plain:        { css: "'Amiri','AmiriQuran',serif",            name: 'Amiri (simple)' },
    /* V247: the only bundled font that carries EVERY mark of the genuine
       Indo-Pak text (noon ghunna, the waqf words قف/سجدة, the quarter-hizb
       letters) — the honest companion of the Indo-Pak writing. */
    scheherazade:       { css: "'ScheherazadeNew','AmiriQuran',serif",    name: 'Scheherazade New (every Indo-Pak mark)' }
  };
  window.__QURAN_FONTS = QURAN_FONTS;
  const fsel = $('q-font');
  if (fsel) {
    let savedFont = Store.get('quran.font', 'amiri');
    if (!QURAN_FONTS[savedFont]) savedFont = 'amiri';
    syncFontOptionsForScript();
    /* V247: with the Indo-Pak writing on, only the font that carries every
       mark of that text stays selectable — honesty over choice with tofu. */
    if (quranScriptOn() === 'indopak' && savedFont !== 'scheherazade') {
      savedFont = 'scheherazade'; Store.set('quran.font', savedFont);
    }
    if (fsel.value !== savedFont) fsel.value = savedFont;
    applyQuranFont(savedFont);
    fsel.onchange = () => {
      Store.set('quran.font', fsel.value);
      applyQuranFont(fsel.value);
      toast('Arabic font: ' + (QURAN_FONTS[fsel.value] || {}).name);
      try { pushWidgetPayload(); } catch (e) {}
    };
  }  /* V245 (user report: "in asia we dont have this wasla thing it will
     confuse the readers"): the WRITING picker — Uthmani (the Madani
     mushaf's hamzat al-waṣl ٱ) or Indo-Pak (the South-Asian plain alif
     ا). The listening page keeps its OWN choice; the Full Quran reader
     has its own. Applies to the mushaf, the bismillah line, the daily
     verse card and the Arabic search results at once. */
  const sscr = $('q-script');
  if (sscr) {
    sscr.value = quranScriptOn();
    sscr.onchange = () => {
      Store.set('quran.script', sscr.value);
      /* V247: Indo-Pak is now the GENUINE South-Asian mushaf text — pair it
         with the only bundled font that carries every one of its marks
         (the others lack the noon ghunna / waqf words and would show
         boxes — no smoke screens). */
      if (sscr.value === 'indopak') {
        const fsel2 = $('q-font');
        if (fsel2 && fsel2.value !== 'scheherazade') {
          fsel2.value = 'scheherazade';
          Store.set('quran.font', 'scheherazade');
          applyQuranFont('scheherazade');
          toast('Font: Scheherazade New — the only bundled font with every Indo-Pak mark', 3600);
        }
      }
      syncFontOptionsForScript();
      renderSurah();
      try { quranSearchRun(); } catch (e) {}
      try { renderDaily(); } catch (e) {}
      try { duaRender(true); } catch (e) {}
      toast(sscr.value === 'indopak'
        ? 'Arabic writing: Indo-Pak — the genuine South-Asian mushaf text'
        : 'Arabic writing: Uthmani — Madani mushaf (standard)');
    };
  }
  /* v3.2.2: exactly ONE play button drives playback. Selecting a surah,
     reciter or translation simply updates what Play will use.
     v1.4: it is a SPLIT button — the ▾ part is the with/without-translation
     menu (the same choice as the Listen mode select + Settings). */
  on('q-play', toggleQuranPlay);
  /* v1.1: tapping any verse recites from THAT verse (while playing it jumps
     there; the verse sounding right now is not restarted). */
  const qb = $('quran-body');
  if (qb) qb.onclick = ev => {
    const el = (ev.target && ev.target.closest) ? ev.target.closest('.ayah, .mw-a') : null;
    if (!el || !el.dataset.a) return;
    const a = +el.dataset.a;
    if (!(a >= 1)) return;
    if (quranNativeActive && quranPlaying && currentAyah === a) return;
    collapseQuranSections();
    playAyah(a, 'ar');
  };
  /* v3.3.3: mini player pill — pause/resume + open the Quran page.
     v3.3.10: the X button stops the recitation and hides the pill (the
     user could never dismiss it before).
     v1.1: a running KHUTBAH uses the same pill (the two never sound
     together), so the pill's three buttons dispatch to whichever is active. */
  const qmT = $('qm-toggle');
  if (qmT) qmT.onclick = () => {
    if (khState.on) { khToggle(); return; }
    /* v2.13: a tier recitation (full surah) toggles like the others */
    if (tierState) { tierToggle(); return; }
    quranPauseResume();
  };
  const qmI = $('qm-info');
  if (qmI) qmI.onclick = () => showPage(khState.on ? 'home' : 'quran');
  const qmX = $('qm-close');
  if (qmX) qmX.onclick = () => {
    /* v1.5 (user report: "when I remove this it should be REMOVED, not
       paused"): the X STOPS the recitation completely — the native service
       is told to stop, the session flags clear, and the pill never comes
       back on any page until a NEW play starts. */
    if (khState.on) { stopKhutbahAudio(); toast('Khutbah stopped'); return; }
    if (tierState) { tierStop(); toast('Recitation stopped'); return; }
    stopQuranAudio(); toast('Recitation stopped');
  };
  /* v3.2 R2 (user report: "when it is not playing I should be able to
     SWIPE it away — only while it is not playing"): a horizontal swipe on
     the mini pill DISMISSES it (it comes back with the next play or page
     sync) — but ONLY while nothing is sounding: a swipe during playback
     is ignored so nobody loses their recitation by accident. */
  const miniEl = $('q-mini');
  if (miniEl && !miniEl.__swipeBound) {
    miniEl.__swipeBound = true;
    let sx = 0, sy = 0, down = false, gone = false;
    /* v1.5 (user report: "when I remove this it should be REMOVED not
       paused... I removed it from one page, it appears again on another"):
       a completed swipe now STOPS the recitation completely (native
       service included) — the pill is gone from every page until the next
       play. The Quran page keeps its place: the surah select and the
       playing marker survive, so tapping Play resumes from that ayah. */
    miniEl.addEventListener('touchstart', ev => {
      if (!ev.touches || !ev.touches.length) return;
      down = true; gone = false;
      sx = ev.touches[0].clientX; sy = ev.touches[0].clientY;
      miniEl.style.transition = 'none';
    }, { passive: true });
    miniEl.addEventListener('touchmove', ev => {
      if (!down || !ev.touches || !ev.touches.length) return;
      const dx = ev.touches[0].clientX - sx;
      const dy = ev.touches[0].clientY - sy;
      /* horizontal-dominant swipe only */
      if (Math.abs(dx) > Math.abs(dy)) {
        miniEl.style.transform = 'translateX(calc(-50% + ' + Math.max(-160, Math.min(160, dx)) + 'px))';
        if (Math.abs(dx) > 90) gone = true;
      }
    }, { passive: true });
    const endSwipe = () => {
      if (!down) return;
      down = false;
      miniEl.style.transition = 'transform .25s ease';
      miniEl.style.transform = 'translateX(-50%)';
      if (gone) {
        /* REMOVED, not paused: stop the whole session everywhere.
           v2.14 (user report: "sliding the pill off stops the Quran but
           the player is still visible with a pause button and a weird
           name"): this branch only knew the KHUTBAH and the per-verse
           Quran — a full-surah recitation (fs:/everyayah:) kept the
           NATIVE stream sounding, the pill resurrected with a stale
           Pause button, and tapping it crashed the app (the dead-service
           recreate). The tier session now stops HERE, completely. */
        if (typeof khState === 'object' && khState.on) { try { stopKhutbahAudio(); } catch (e) {} toast('Khutbah stopped'); return; }
        if (tierState) { try { tierStop(); } catch (e) {} toast('Recitation stopped'); return; }
        try { stopQuranAudio(); } catch (e) {}
        toast('Player removed');
      }
    };
    miniEl.addEventListener('touchend', endSwipe, { passive: true });
    miniEl.addEventListener('touchcancel', endSwipe, { passive: true });
    /* mouse drag for the browser/desktop case */
    let mdown = false;
    miniEl.addEventListener('mousedown', ev => { mdown = true; gone = false; sx = ev.clientX; sy = ev.clientY; miniEl.style.transition = 'none'; });
    window.addEventListener('mousemove', ev => {
      if (!mdown) return;
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (Math.abs(dx) > Math.abs(dy)) {
        miniEl.style.transform = 'translateX(calc(-50% + ' + Math.max(-160, Math.min(160, dx)) + 'px))';
        if (Math.abs(dx) > 90) gone = true;
      }
    });
    window.addEventListener('mouseup', () => { if (mdown) { mdown = false; endSwipe(); } });
  }
  /* v3.3.3: coming back from the background re-syncs the UI with whatever
     the audio element is actually doing (kept playing / got paused by the OS) */
  try {
    document.addEventListener('visibilitychange', quranMiniSync);
    window.addEventListener('focus', quranMiniSync);
    window.addEventListener('pageshow', quranMiniSync);
  } catch (e) {}
  initQuranSearch();
  initQuranSections();
  quranUiSync();
  updatePlayButton();
  renderSurah();
  /* v2.22 (user request: "remove that tajweed thing from quran page,
     keep it inside the full quran page only"): the Quran page no longer
     has the toggle — Tajweed Mode lives in the Full Quran reader's
     settings popup. The old store key stays shared, so a choice made in
     the reader keeps working everywhere applyTajweed runs. */
  const taj = $('q-tajweed');
  if (taj) {
    taj.checked = !!Store.get('quran.tajweed', false);
    taj.onchange = () => { Store.set('quran.tajweed', taj.checked); tajweedToggleRender(); };
  }
  /* v2.20: the Learn-to-read entry (Quran page button → its own page) */
  const lrn = $('btn-learn-quran');
  if (lrn) lrn.onclick = () => showPage('learn');
  try { tajweedToggleRender(); } catch (e) {}
}
function updatePlayButton() {
  const btn = $('q-play'); if (!btn) return;
  /* v1.0 FIX (the "button never turns into Pause while playing" bug): on
     the APP the native service owns the sound and quranAudio is NULL — the
     old check `quranAudio && !quranAudio.paused` was always false, so the
     button stayed "Play Surah" forever while audio poured out. The label
     must read the NATIVE playing state (kept fresh by quranNativeState),
     or the DOM audio's paused flag in a browser. */
  const sounding = quranNativeActive
    ? !!quranPlaying
    : !!(quranAudio && !quranAudio.paused && !quranAudio.ended);
  btn.innerHTML = sounding
    ? ICONS.pause + ' <b>Pause</b>'
    : ICONS.play + ' <b>Play Surah</b>';
}
function renderSurah() {
  const body = $('quran-body'); if (!body) return;
  const n = +$('q-surah').value;
  const sur = (window.QURAN || []).find(s => s.n === n) || window.QURAN[0];
  let view = $('q-view').value;
  if (view === 'en') view = 'tr';            // v3.3.0: old stored value → new name
  const tkey = $('q-trans') ? $('q-trans').value : 'en';
  /* NOTE: 'off' maps to null — must use a key check, not `||` (null is
     falsy and would silently fall back to English).
     v2.16 FIX (found in the follow-up sweep): 'off' fell through the same
     check into TRANSLATIONS.en — so "No translation" still rendered the
     English text in the translation view. It now maps to real null. */
  const tr = tkey === 'off'
    ? null
    : (Object.prototype.hasOwnProperty.call(TRANSLATIONS, tkey) ? TRANSLATIONS[tkey] : TRANSLATIONS.en);
  /* V245: this page's own writing — Uthmani (wasla ٱ) or Indo-Pak (plain ا) */
  const scr = quranScriptOn();
  const head = document.createElement('div');
  head.className = 'q-head';
  head.innerHTML = '<div class="qn">Surah ' + sur.n + ' of 114 · ' + sur.ayahs + ' ayahs</div><div class="qname">' + sur.arabic + ' — ' + sur.name + '</div><div class="qmean">' + sur.mean + '</div>';
  body.innerHTML = ''; body.appendChild(head);
  /* v1.1: every view ends with the same footer — Previous / Next surah —
     and the arrows around the picker mirror the position. */
  const finish = () => { appendSurahNav(body, n); markPlayingAyah(); };

  /* v3.3.0: the alquran.cloud Uthmani text prefixes the basmalah onto
     ayah 1 of every surah except Al-Fatihah (where it IS ayah 1) and
     At-Tawbah (none). A printed mushaf shows it as a separate centered
     line — split it off and render it exactly that way. NOTE: surahs 95
     and 97 carry the variant بِّسْمِ diacritization — both are handled. */
  const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  const BISM_V = 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيم';   // At-Tin, Al-Qadr variant
  const a0 = String(sur.ar[0]).replace(/\ufeff/g, '');
  const bismVar = a0.startsWith(BISM_V) ? BISM_V : BISM;
  /* V247: the GENUINE Indo-Pak text carries NO prefixed basmalah (its
     ayah 1 is the ayah itself) — so the split never runs there; the
     mushaf simply SHOWS the basmalah line in that writing. */
  const ipMode = scr === 'indopak';
  const hasBism = sur.n > 1 && sur.n !== 9 && (ipMode || a0.startsWith(BISM) || a0.startsWith(BISM_V));
  const firstAyah = !ipMode && hasBism ? a0.slice(bismVar.length).trim() : a0;
  /* V247: every ayah's text now comes from the TEXT ENGINE — the bundled
     Uthmani or the genuine Indo-Pak edition, verbatim either way. */
  const ayahText = i => quranAyahAr(sur.n, i + 1, null, scr);
  const bismEl = () => {
    const b = document.createElement('div');
    b.className = 'q-bism';
    b.dir = 'rtl';
    b.textContent = quranBism(scr);   /* V247 — genuine Indo-Pak basmalah */
    return b;
  };

  /* v2.13: fire the online-translation fetch for THIS surah whenever one
     is selected but not cached yet — BEFORE any view branch returns (the
     'ar' branch returns early, so a trigger placed after it never runs). */
  try {
    const __on = currentOnlineTr();
    if (__on && !trCacheGet(__on.id, n)) {
      fetchOnlineTr(__on, n)
        .then(() => { try { renderSurah(); } catch (e) {} })
        .catch(() => { toast('Could not load that translation — check your connection'); onlineTrSave(null); try { renderSurah(); } catch (e) {} });
    }
  } catch (e) {}
  /* the per-verse tools (v2.48): Tafsir (al-Muyassar) + the shareable
     verse CARD — tiny icon buttons riding on the verse header line */
  const verseTools = (i) =>
    '<span class="a-tools">' +
      '<button type="button" class="a-tool" data-taf="' + (i + 1) + '" aria-label="Tafsir of this verse" title="Tafsir">' + ICONS.tafsir + '</button>' +
      '<button type="button" class="a-tool" data-card="' + (i + 1) + '" aria-label="Share this verse as a card" title="Share card">' + ICONS.share + '</button>' +
    '</span>';

  if (view === 'ar') {
    if (hasBism) body.appendChild(bismEl());
    const m = document.createElement('div');
    m.className = 'mushaf';
    m.dir = 'rtl';
    /* v1.1: one span per ayah (same text as before) so a verse can be
       tapped to recite from it and highlighted while it sounds. */
    sur.ar.forEach((a, i) => {
      const t = ayahText(i);   /* V247 engine text */
      const sp = document.createElement('span');
      sp.className = 'mw-a'; sp.dataset.a = i + 1;
      sp.textContent = t + ' \u06DD' + toArabicDigits(i + 1) + ' ';   /* V247 */
      m.appendChild(sp);
    });
    body.appendChild(m);
    /* v2.48: in the mushaf view the tools live on a slim per-verse strip
       after the Arabic block */
    const strip = document.createElement('div');
    strip.className = 'a-tools-strip';
    strip.dir = 'ltr';
    strip.innerHTML = '<span class="hint">Verse tools — tap a verse number:</span> ' +
      '<select id="a-tool-sel" class="set-mode-select" style="max-width:130px">' +
        sur.ar.map((_, i) => '<option value="' + (i + 1) + '">' + esc(sur.name) + ' : ' + (i + 1) + '</option>').join('') + '</select>' +
      '<button type="button" class="a-tool-btn" id="a-tool-taf">' + ICONS.tafsir + ' Tafsir</button>' +
      '<button type="button" class="a-tool-btn" id="a-tool-card">' + ICONS.share + ' Card</button>';
    body.appendChild(strip);
    const sel = strip.querySelector('#a-tool-sel');
    const bt = strip.querySelector('#a-tool-taf'), bc = strip.querySelector('#a-tool-card');
    if (bt) bt.onclick = () => { if (sel) tafsirSheet(n, +sel.value); };
    if (bc) bc.onclick = () => { if (sel) verseCardShare(n, +sel.value); };
    finish();
    return;
  }

  const transl = i => {
    /* v2.13.1: an ONLINE translation (the new fr/tr/zh/uz entries) renders
       from the fetched cache for this surah. */
    if (onTr && onArr) return stripFootnotes(onArr[i] || '');
    return (tr && tr.field ? stripFootnotes(tr.field === 'ur' ? sur.ur[i] : tr.field === 'hk' ? sur.hk[i] : sur.en[i] || '') : '');
  };
  const onTr = currentOnlineTr();
  const onArr = onTr ? trCacheGet(onTr.id, n) : null;
  const showTr = (tr && tr.field) || (onTr && onArr);

  if (view === 'tr') {
    /* v2.13: an online translation also counts here (it may be loading) */
    if (!showTr) {
      if (onTr) {
        /* fetching in progress — show the loading line */
        body.appendChild(Object.assign(document.createElement('div'), { className: 'hint', textContent: 'Loading ' + onTr.name + ' …' }));
        finish();
        return;
      }
      body.appendChild(Object.assign(document.createElement('div'), { className: 'hint', textContent: 'Pick a translation above (translation is set to "off").' })); finish(); return;
    }
    const rtlNow = onTr ? !!onTr.rtl : !!tr.rtl;
    sur.ar.forEach((a, i) => {
      const d = document.createElement('div');
      d.className = 'ayah' + (rtlNow ? ' urdu' : ''); d.dataset.a = i + 1;
      /* v2.17 (external sweep): FETCHED translation text must never inject markup —
         esc() it like every other rendered string. The bundled data was trusted,
         the network is not. */
      d.innerHTML = '<div class="a-num">' + esc(sur.name) + ' : ' + (i + 1) + '</div><div class="a-en"' + (rtlNow ? ' dir="rtl"' : '') + '>' + esc(transl(i)) + '</div>';
      body.appendChild(d);
    });
    finish();
    return;
  }

  /* both: Arabic + selected translation */
  const rtlBoth = showTr ? (onTr ? !!onTr.rtl : !!tr.rtl) : false;
  sur.ar.forEach((a, i) => {
    const d = document.createElement('div');
    d.className = 'ayah' + (rtlBoth ? ' urdu' : ''); d.dataset.a = i + 1;
    const ar = ayahText(i) + ' \u06DD' + toArabicDigits(i + 1);   /* V247 engine text */
    /* v2.17: the fetched translation text goes through esc() here too — the
       'translation' view got the fix first; the both-view is the same network
       data and must not be the open door. */
    d.innerHTML = '<div class="a-num">' + esc(sur.name) + ' : ' + (i + 1) + '</div>' +
      verseTools(i) +
      (i === 0 && hasBism ? '<div class="a-bism" dir="rtl">' + quranBism(scr) + '</div>' : '') +   /* V247 */
      '<div class="a-ar">' + ar + '</div>' +
      (showTr ? '<div class="a-en"' + (rtlBoth ? ' dir="rtl"' : '') + '>' + esc(transl(i)) + '</div>' : '');
    body.appendChild(d);
  });
  finish();
}

/* ================== v2.48: the VERSE TOOLS ==================
   (user requests: "Tafsir (verse-by-verse explanation)" and "Shareable
   verse cards (beautiful calligraphy images you can post on social
   media)") — available on every verse of the reading views.
   V32 (user report: "in this main quran listen page what is this tafsir
   and its in arabic — when i choose translation show according to that
   otherwise just show quran verse only please, by default english, if
   chosen anything else in reading translation then show that"): the
   tafsir now follows the READ > TRANSLATION choice — English by
   default, Urdu when the translation is Urdu — never an Arabic-only
   card. Sources (quran.com, kept offline once loaded):
   · English — Tafsir Ibn Kathir (Abridged) · en-tafisr-ibn-kathir
   · Urdu — Tafsir Ibn Kathir (Urdu) · tafseer-ibn-e-kaseer-urdu */
const TAFSIR_EDITIONS = {
  en: { id: 169, name: 'Tafsir Ibn Kathir (Abridged)', lang: 'en', dir: 'ltr', label: 'English' },
  ur: { id: 160, name: 'Tafsir Ibn Kathir (Urdu)', lang: 'ur', dir: 'rtl', label: 'اردو' }
};
function tafsirEditionFor() {
  /* which translation does the reader use? that language gets the tafsir.
     The reader's default view is Arabic-only ('ar') until a translation
     is chosen — in that case the tafsir is English, exactly as the user
     asked ("by default english"). */
  const tk = Store.get('quran.trans', 'en');
  if (TAFSIR_EDITIONS[tk]) return { ed: TAFSIR_EDITIONS[tk], exact: true };
  const want = tk, noTafsir = (tk === 'fr' || tk === 'tr' || tk === 'zh' || tk === 'uz');
  return { ed: TAFSIR_EDITIONS.en, exact: false, want: want, noTafsir: noTafsir };
}
function tafsirStripHtml(html) {
  /* the quran.com tafsir is HTML — paragraphs become line breaks, the
     tags themselves go; the text is rendered through esc() after */
  return String(html || '')
    .replace(/<\s*(h[1-6]|p|br|li|div)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n').replace(/[ \t]+/g, ' ')
    .trim();
}
function tafsirSheet(n, a) {
  const pick = tafsirEditionFor();
  const ed = pick.ed;
  const transLabel = { en: 'English (Saheeh International)', ur: 'Urdu (Fateh M. Jalandhry)', hk: 'English (Hilali & Khan)', fr: 'Français', tr: 'Türkçe', zh: '中文', uz: 'Oʻzbekcha', ar: 'Arabic only' }[pick.want || Store.get('quran.trans', 'en')] || 'English';
  const followNote = pick.exact
    ? 'the tafsir follows your translation (' + transLabel + ')'
    : (pick.noTafsir
        ? 'your translation (' + transLabel + ') has no published tafsir yet — English is shown'
        : 'English by default — pick a translation in Read and the tafsir follows its language');
  try { openSheet('Tafsir — ' + surNameOf(n) + ' : ' + a, ed.name + (pick.exact ? ' · follows your translation' : '')); } catch (e) {}
  const b = $('sheet-body');
  if (!b) return;
  const cacheKey = 'tafsir.' + ed.lang + '.' + n + '.' + a;
  const render = (txt) => {
    b.innerHTML = '<div class="x-ar" style="margin:4px 0 10px">' + esc(quranAyahAr(n, a, a, quranScriptOn())) + '</div>' +
      '<p style="font-size:14px;line-height:1.8;margin:0 0 12px" dir="' + ed.dir + '"' + (ed.dir === 'rtl' ? ' class="x-ar"' : '') + '>' + esc(txt) + '</p>' +
      '<div class="x-src">' + (ICONS.doc || '') + '<span>' + esc(ed.name) + ' — ' + esc(followNote) + '. Via quran.com; kept offline once loaded.</span></div>';
  };
  const cached = Store.get(cacheKey, null);
  if (cached) { render(cached); return; }
  b.innerHTML = '<div class="hint" style="padding:14px;text-align:center">Loading the tafsir in ' + esc(ed.label) + '…</div>';
  fetch('https://api.quran.com/api/v4/tafsirs/' + ed.id + '/by_ayah/' + n + ':' + a)
    .then(r => r.json())
    .then(j => {
      const raw = j && j.tafsir && j.tafsir.text;
      if (!raw) throw new Error('no text');
      const txt = tafsirStripHtml(raw);
      if (!txt) throw new Error('empty');
      try { Store.set(cacheKey, txt); } catch (e) {}
      render(txt);
    })
    .catch(() => {
      /* offline / blocked: the verse + its own translation (the meaning)
         — never a bare "failed" wall */
      let tr = '';
      try {
        const sur = (window.QURAN || []).find(s => s.n === n);
        if (sur) tr = (Store.get('quran.trans', 'en') === 'ur' && sur.ur && sur.ur[a - 1]) ? sur.ur[a - 1] : (sur.en ? sur.en[a - 1] : '');
      } catch (e) {}
      b.innerHTML = '<div class="x-ar" style="margin:4px 0 10px">' + esc(quranAyahAr(n, a, a, quranScriptOn())) + '</div>' +
        (tr ? '<p style="font-size:14px;line-height:1.8;margin:0 0 12px">“' + esc(stripFootnotes(tr)) + '”</p>' : '') +
        '<div class="x-src">' + (ICONS.doc || '') + '<span>The tafsir (' + esc(ed.name) + ', via quran.com) could not load — you may be offline. It is kept for offline reading once it loads once. The verse and its translation above are always offline.</span></div>';
    });
}
function surNameOf(n) {
  try { const s = (window.QURAN || []).find(x => x.n === n); return s ? s.name : ('Surah ' + n); } catch (e) { return 'Surah ' + n; }
}
/* V33 (user reports: "next to tafsir the card thing is not giving full
   tafsir inside it is just stopping mid sentence … if not from the
   card remove tafsir as it is too long just keep the word and the
   meaning of it and in roman english then meaning in english or if ive
   choosed different language" + "no mid sentences anywhere either give
   full or not"): the tafsir excerpt is GONE from the card — a tafsir
   cut mid-sentence carries OTHER meanings, so the card carries none of
   it (the FULL tafsir lives one tap away, in the Tafsir sheet, in the
   reading translation's language). The card now shows the verse, its
   ROMAN ENGLISH (the quran.com transliteration — fetched once, then
   kept offline for every later card), and the MEANING in your chosen
   reading translation — COMPLETE, never sliced: the card simply grows
   as tall as the verse needs. */
function translitVerseIdx(n, a) {
  try {
    const qs = window.QURAN || [];
    let before = 0;
    for (let k = 0; k < qs.length; k++) {
      if (qs[k].n === n) break;
      before += (qs[k].ar || []).length;
    }
    return before + a;   /* the flat 1-based quran.com verse order */
  } catch (e) { return 0; }
}
function quranTranslit(n, a, cb) {
  let arr = null;
  try { arr = JSON.parse(localStorage.getItem('noor.translit.v1') || 'null'); } catch (e) {}
  if (arr && arr.length > 6000) {
    const i = translitVerseIdx(n, a) - 1;
    cb((i >= 0 && arr[i]) ? arr[i] : '');
    return;
  }
  fetch('https://api.quran.com/api/v4/quran/translations/57?resource_type=2')
    .then(r => r.json())
    .then(j => {
      const t = j && j.translations;
      if (!t || !t.length) { cb(''); return; }
      try { localStorage.setItem('noor.translit.v1', JSON.stringify(t.map(x => x.text))); } catch (e) {}
      const i = translitVerseIdx(n, a) - 1;
      cb((i >= 0 && t[i]) ? t[i] : '');
    })
    .catch(() => cb(''));
}
function verseCardShare(n, a) {
  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load('700 64px AmiriQuran', 'بِسْم').catch(() => {});
    }
  } catch (e) {}
  const drawCard = (translit) => {
  const W = 1080;
  const cv = document.createElement('canvas');
  const g = cv.getContext('2d');
  if (!g) return;
  /* the meaning: the READER's chosen translation, exactly as it reads */
  const tk = Store.get('quran.trans', 'en');
  const sur = (window.QURAN || []).find(s => s.n === n) || {};
  let meaning = '', meaningRtl = false, meaningSrc = '';
  try {
    if (tk === 'ur' && sur.ur && sur.ur[a - 1]) { meaning = stripFootnotes(sur.ur[a - 1]); meaningRtl = true; meaningSrc = 'Fateh M. Jalandhry'; }
    else if (tk === 'hk' && sur.hk && sur.hk[a - 1]) { meaning = stripFootnotes(sur.hk[a - 1]); meaningSrc = 'Hilali & Khan'; }
    else if ((tk === 'fr' || tk === 'tr' || tk === 'zh' || tk === 'uz') && typeof currentOnlineTr === 'function' && currentOnlineTr()) {
      const on = currentOnlineTr();
      const arr = trCacheGet(on.id, n);
      if (arr && arr[a - 1]) { meaning = stripFootnotes(arr[a - 1]); meaningRtl = !!on.rtl; meaningSrc = on.name || ''; }
      else meaningSrc = on.name || '';
    }
    if (!meaning && sur.en && sur.en[a - 1]) { meaning = stripFootnotes(sur.en[a - 1]); meaningSrc = meaningSrc || 'Saheeh International'; }
  } catch (e) {}
  /* ---- measure everything first, then size the canvas to FIT: no
     slice(), no caps, no mid-sentence cuts — ever ---- */
  const verseAr = String(quranAyahAr(n, a, a, quranScriptOn()) || '').trim();
  const words = verseAr.split(/\s+/);
  const wrapText = (txt, font, maxW) => {
    g.font = font;
    const out = [];
    let line = '';
    String(txt).split(/\s+/).forEach(w => {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) { out.push(line); line = w; }
      else line = test;
    });
    if (line) out.push(line);
    return out;
  };
  let fs = 44, mFs = 27, trFs = 24;
  const tFont = f => 'italic ' + f + 'px "Segoe UI", Arial, sans-serif';
  const mFontOf = f => (meaningRtl ? '400 ' + f + 'px Amiri, serif' : '400 ' + f + 'px "Segoe UI", Arial, sans-serif');
  let lines = [], tLines = [], mLines = [], H = 1080;
  const measure = () => {
    g.font = '600 ' + fs + 'px AmiriQuran, Amiri, serif';
    lines = [];
    let cur = [];
    for (const w of words) {
      const test = cur.concat([w]);
      if (g.measureText(test.join(' ')).width > W - 220 && cur.length) { lines.push(cur); cur = [w]; }
      else cur = test;
    }
    if (cur.length) lines.push(cur);
    tLines = translit ? wrapText(translit, tFont(trFs), W - 260) : [];
    mLines = meaning ? wrapText(meaning, mFontOf(mFs), W - 260) : [];
    const gap = 32;
    H = Math.max(1080, Math.round(
      170 +
      lines.length * fs * 1.75 +
      (tLines.length ? gap + tLines.length * trFs * 1.5 : 0) +
      (mLines.length ? gap + mLines.length * mFs * 1.5 : 0) +
      160));
  };
  measure();
  /* an extreme verse: shrink the type gently first… */
  let guard = 0;
  while (H > 4200 && guard++ < 8 && (fs > 30 || mFs > 21 || trFs > 19)) {
    if (fs > 30) fs -= 2;
    if (mFs > 21) mFs -= 1;
    if (trFs > 19) trFs -= 1;
    measure();
  }
  /* …then the roman english gives way (never the verse, never the
     meaning — those are the card's whole point) */
  if (H > 4200 && tLines.length) { translit = ''; measure(); }
  cv.width = W; cv.height = H;
  /* the deep green field, the double gold frame, the corner marks */
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, '#0e2c21');
  grd.addColorStop(0.55, '#0d2340');
  grd.addColorStop(1, '#0a1f17');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(201,165,60,.9)'; g.lineWidth = 3;
  g.strokeRect(56, 56, W - 112, H - 112);
  g.strokeStyle = 'rgba(201,165,60,.45)'; g.lineWidth = 1.5;
  g.strokeRect(76, 76, W - 152, H - 152);
  g.strokeStyle = 'rgba(201,165,60,.8)'; g.lineWidth = 2.5;
  [[56, 56], [W - 56, 56], [56, H - 56], [W - 56, H - 56]].forEach(([x, y]) => {
    g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.stroke();
  });
  /* ---- the verse, complete ---- */
  let y = 170;
  g.textAlign = 'center';
  g.font = '600 ' + fs + 'px AmiriQuran, Amiri, serif';
  g.fillStyle = '#f5efdc';
  g.direction = 'rtl';
  lines.forEach(ln => {
    g.fillText(ln.join(' '), W / 2, y);
    y += fs * 1.75;
  });
  /* ---- the roman english (transliteration), complete ---- */
  const divider = () => {
    y += 10;
    g.strokeStyle = 'rgba(201,165,60,.55)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(W * 0.3, y - 14); g.lineTo(W * 0.7, y - 14); g.stroke();
  };
  if (tLines.length) {
    divider();
    g.direction = 'ltr';
    g.font = tFont(trFs);
    g.fillStyle = 'rgba(245,239,220,.78)';
    tLines.forEach(ln => { g.fillText(ln, W / 2, y); y += trFs * 1.5; });
  }
  /* ---- the meaning, in YOUR reading translation, complete ---- */
  if (mLines.length) {
    divider();
    g.direction = meaningRtl ? 'rtl' : 'ltr';
    g.font = mFontOf(mFs);
    g.fillStyle = 'rgba(245,239,220,.95)';
    mLines.forEach(ln => { g.fillText(ln, W / 2, y); y += mFs * 1.5; });
  }
  /* ---- the reference + the app mark ---- */
  g.direction = 'ltr';
  g.font = '700 30px "Segoe UI", Arial, sans-serif';
  g.fillStyle = '#c9a53c';
  g.fillText(surNameOf(n) + ' : ' + a, W / 2, H - 110);
  g.font = '400 24px "Segoe UI", Arial, sans-serif';
  g.fillStyle = 'rgba(245,239,220,.65)';
  g.fillText((meaningSrc ? meaningSrc + ' · ' : '') + 'Muslim Prayers', W / 2, H - 70);
  /* share or download */
  const done = (blob) => {
    if (!blob) { try { toast('The card could not be made'); } catch (e) {} return; }
    const file = new File([blob], 'quran-' + n + '-' + a + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: surNameOf(n) + ' : ' + a }).catch(() => {});
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = file.name; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      try { toast('Card saved — check your downloads'); } catch (e) {}
    }
  };
  try { cv.toBlob(done, 'image/png'); } catch (e) { done(null); }
  };
  quranTranslit(n, a, drawCard);
}
/* the per-verse buttons + the learner's speed/repeat chips */
function initVerseTools() {
  const body = $('quran-body');
  if (body && !body.__vtBound) {
    body.__vtBound = 1;
    body.addEventListener('click', ev => {
      const taf = ev.target.closest && ev.target.closest('[data-taf]');
      if (taf) { ev.stopPropagation(); tafsirSheet(+$('q-surah').value, +taf.dataset.taf); return; }
      const card = ev.target.closest && ev.target.closest('[data-card]');
      if (card) { ev.stopPropagation(); verseCardShare(+$('q-surah').value, +card.dataset.card); return; }
    });
  }
  const lr = $('q-learnrow');
  if (lr && !lr.__lrBound) {
    lr.__lrBound = 1;
    lr.querySelectorAll('[data-qrate]').forEach(b => {
      b.onclick = () => {
        Store.set('quran.rate', +b.dataset.qrate);
        lr.querySelectorAll('[data-qrate]').forEach(x => x.classList.toggle('on', x === b));
        try { if (quranAudio) quranAudio.playbackRate = +b.dataset.qrate; } catch (e) {}
        try { toast('Recitation speed ' + b.dataset.qrate + '×'); } catch (e) {}
      };
    });
    lr.querySelectorAll('[data-qrep]').forEach(b => {
      b.onclick = () => {
        Store.set('quran.repeat', +b.dataset.qrep);
        lr.querySelectorAll('[data-qrep]').forEach(x => x.classList.toggle('on', x === b));
        try { toast(+b.dataset.qrep === 1 ? 'Each verse once' : 'Each verse ' + b.dataset.qrep + '×'); } catch (e) {}
      };
    });
    /* paint the saved state */
    const rate = Store.get('quran.rate', 1);
    const rep = Store.get('quran.repeat', 1);
    lr.querySelectorAll('[data-qrate]').forEach(x => x.classList.toggle('on', Math.abs(+x.dataset.qrate - rate) < 0.01));
    lr.querySelectorAll('[data-qrep]').forEach(x => x.classList.toggle('on', +x.dataset.qrep === rep));
  }
}
let quranRepeatLeft = 1;
/* v3.2 R2: apply the chosen Quran font to every Arabic surface (one CSS
   variable — set once, everything follows: mushaf, ayah rows, bismillah,
   the daily verse/hadith cards, the duas, the reference popups, search) */
function applyQuranFont(key) {
  const f = (window.__QURAN_FONTS || {})[key] || { css: "'AmiriQuran','Amiri',serif" };
  document.documentElement.style.setProperty('--quran-font', f.css);
  /* the mushaf line-height needs a little more room for the Nastaleeq
     scripts (their vertical extent is larger than Naskh) */
  const tall = /nastaleeq/i.test(key);
  document.documentElement.style.setProperty('--quran-font-lh', tall ? '2.35' : '2.1');
}
/* v3.3.0: Arabic-Indic digits for the mushaf ayah signs */
function toArabicDigits(n) {
  return String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);
}
/* V245-SCRIPT (user report: "in asia we dont have this wasla thing it
   will confuse the readers"): the bundled Arabic is the UTHMANI
   orthography of the Madani mushaf — its hamzat al-waṣl carries the
   wasla sign (ٱ U+0671; in QPC Hafs it draws as a small ṣād-like loop
   on top of the alif, which South-Asian readers often read as "a suad
   sitting on the alif"). The Indo-Pak mushafs of South Asia write that
   SAME letter as a plain alif (ا U+0627) — the Quran never changes,
   only the writing convention does (see madrasatelquran.com's
   Indo-Pak vs Uthmani comparison: hamzat al-wasl «plain alif with no
   mark» in Indo-Pak). quranScriptAr applies the one-to-one letter map
   at RENDER time; the bundled Uthmani data is never modified, so the
   choice is instant and lossless both ways. */
function quranScriptAr(t, script) {
  t = String(t == null ? '' : t);
  if (script !== 'indopak') return t;
  return t.replace(/\u0671/g, '\u0627');   /* ٱ hamzat al-waṣl → ا plain alif (ad-hoc strings only — verse text comes from quranAyahAr below) */
}
/* V247 — THE GENUINE INDO-PAK TEXT. indopak.js ships the real South-Asian
   mushaf text (6,236 verses, build-verified) in window.INDOPAK. The old
   toggle was a one-character swap on the Uthmani copy — a smoke screen;
   this returns the actual edition. Every Quran-text surface routes here. */
function quranAyahAr(n, a, aEnd, script) {
  script = script || quranScriptOn();
  var end = aEnd || a, i, out = [];
  if (script === 'indopak' && window.INDOPAK && window.INDOPAK[n - 1]) {
    for (i = a; i <= end; i++) out.push(window.INDOPAK[n - 1][i - 1] || '');
    return out.join(' ');
  }
  var sur = null;
  for (i = 0; i < (window.QURAN || []).length; i++) if (window.QURAN[i].n === n) { sur = window.QURAN[i]; break; }
  if (sur && sur.ar) {
    for (i = a; i <= end; i++) out.push(String(sur.ar[i - 1] == null ? '' : sur.ar[i - 1]).replace(/\ufeff/g, ''));
    return out.join(' ');
  }
  return '';
}
/* V247: the basmalah in the WRITING THE USER CHOSE — the genuine Indo-Pak
   basmalah when that mushaf text is on. */
function quranBism(script) {
  script = script || quranScriptOn();
  if (script === 'indopak' && window.INDOPAK_BISM) return window.INDOPAK_BISM;
  return '\u0628\u0650\u0633\u0652\u0645\u0650 \u0671\u0644\u0651\u064E\u0647\u0650 \u0671\u0631\u0651\u064E\u062D\u0652\u0645\u064E\u0670\u0646\u0650 \u0671\u0631\u0651\u064E\u062D\u0650\u064A\u0645\u0650';
}
/* V247: the font options follow the writing — with the genuine Indo-Pak
   text on, only Scheherazade carries every mark; the others are hidden
   rather than shown with tofu boxes. */
function syncFontOptionsForScript() {
  const fsel = $('q-font');
  if (!fsel) return;
  const ip = quranScriptOn() === 'indopak';
  Array.prototype.forEach.call(fsel.options, o => {
    if (o.value === 'scheherazade') { o.hidden = false; return; }
    o.hidden = ip;
  });
  if (ip && fsel.value !== 'scheherazade') {
    fsel.value = 'scheherazade';
    try { Store.set('quran.font', 'scheherazade'); applyQuranFont('scheherazade'); } catch (e) {}
  }
}
/* the LISTENING page's OWN writing choice — the Full Quran reader keeps
   its own, separately saved (the B33 rule: this page's settings never
   move the reader's, and vice versa) */
function quranScriptOn() {
  try { return Store.get('quran.script', 'uthmani') === 'indopak' ? 'indopak' : 'uthmani'; }
  catch (e) { return 'uthmani'; }
}
/* daily-verse pool cleanup: never a stray leading ۝ glyph on the card */
function stripAyahMark(a) {
  return String(a == null ? '' : a).replace(/^[\u06dd\u200f\u200e\s]+/, '').replace(/\ufeff/g, '');
}
/* v3.2 (user report: "<sup>foot_note=197651</sup> shows in most of the
   translations"): alquran.cloud ships Saheeh International with inline
   footnote markers as literal HTML-ish tags. They are NOT content — strip
   them everywhere a translation string is shown or spoken. */
function stripFootnotes(t) {
  return String(t == null ? '' : t)
    .replace(/<sup[^>]*>.*?<\/sup>/gi, '')      /* <sup foot_note=…>1</sup> */
    .replace(/<\/?sup[^>]*>/gi, '')              /* any unclosed leftovers */
    .replace(/\s{2,}/g, ' ')
    .trim();
}
/* v1.1: highlight the verse that is sounding in BOTH layouts (card list and
   the mushaf line) */
function markPlayingAyah() {
  const active = quranNativeActive || !!(quranAudio && !quranAudio.ended);
  document.querySelectorAll('.ayah, .mw-a').forEach(el => el.classList.toggle('playing', active && +el.dataset.a === currentAyah));
}
function playAyah(a, phase, fallbackEdition) {
  const n = +$('q-surah').value;
  phase = phase || 'ar';
  quranPhase = phase;
  /* v3.4.0 — THE BACKGROUND FIX: on the APP, playback is handed to the
     NATIVE QuranService (its own MediaPlayer + ayah engine + wake locks).
     The WebView's Audio element dies ~2s after minimize/screen-off because
     onPause() freezes ALL WebView JS — the user's exact report. The native
     service pushes state back through window.quranNativeState, which
     drives the pill, the big button and (with the mode.tag) shows the
     translation phase. In a plain BROWSER (no bridge) the old Audio path
     still runs, unchanged. */
  const mode = listenMode();
  /* v1.1: tapping the verse that is already sounding (Arabic phase) does not
     restart it; any other verse — or the same one during its translation
     phase — starts the recitation from that verse */
  if (phase === 'ar' && !fallbackEdition && quranNativeActive && quranPlaying && quranPhase === 'ar' && currentAyah === a) return;
  /* v2.28 (THE translation-voice fix — see fsPerVerseEquivalent): with a
     translation voice chosen, a FULL-SURAH stream can never interleave the
     translation, so the fs: branch below is SKIPPED and the per-ayah
     engine plays instead — the same reciter's per-verse folder when it
     exists, else the built-in default. Only Arabic-only mode keeps the
     full-surah stream (that is the honest pairing: stream = no phases,
     per-verse = Arabic + translation). */
  if (mode && mode.tr) {
    if (String($('q-reciter').value || '').indexOf('fs:') === 0) {
      const eq = fsPerVerseEquivalent($('q-reciter').value);
      if (eq) {
        toast(reciterValueName(eq).replace(/ · everyayah.*/, '') + ' verse-by-verse — so your translation voice plays after every ayah');
        try { $('q-reciter').value = eq; Store.set('quran.reciter', eq); try { csSyncBtn($('q-reciter')); } catch (e2) {} } catch (e) {}
      } else {
        const f = fsParse($('q-reciter').value);
        toast('Full-surah voices cannot pause between ayahs — playing verse-by-verse with translation (Mishary Rashid Alafasy)' + (f ? ' · ' + f.name : ''));
        try { $('q-reciter').value = 'alafasy'; Store.set('quran.reciter', 'alafasy'); try { csSyncBtn($('q-reciter')); } catch (e2) {} } catch (e) {}
      }
    }
  }
  /* (the v2.15 catalog block moved to top level — see fillTranslationSelect) */
  /* v2.13.1: a FULL-SURAH value (fs:...) plays through the NATIVE STREAM
     player — the exact path as the khutbah: shade Play/Pause/Stop, lock
     screen, screen-off. The existing pill (khToggle) and the row buttons
     reuse the same transport. */
  if (String($('q-reciter').value || '').indexOf('fs:') === 0 && !fallbackEdition) {
    const f = fsParse($('q-reciter').value);
    if (f) {
      /* v2.19: NO tierStop here. The old path stopped the old stream
         first — on the device the stale stop intent raced the fresh start
         and killed it (the tap then did nothing). Like v2.18's
         tierAdvanceTo, the service's ACT_STREAM REPLACES the stream in
         place; the browser path's Audio is simply detached + dropped. */
      if (tierState && tierState.audio) {
        const dead = tierState.audio;
        try { dead.onended = null; dead.onerror = null; dead.onplay = null; dead.onpause = null; } catch (e) {}
        try { dead.pause(); } catch (e) {}
      }
      if (typeof khState === 'object' && khState.on) { try { stopKhutbahAudio(); } catch (e) {} }
      stopAllAudio('quran');
      stopQuranAudio();
      const n = +$('q-surah').value;
      const url = fsUrlAt(f.url, n);
      /* v2.18: id carries the FULL picker value (fs:url|Name) so later
         advances resolve the reciter's name from the STREAM itself — the
         pill and the restarts no longer depend on the dropdown. */
      tierState = { on: true, playing: true, kind: 'fs', id: $('q-reciter').value, surah: n, url: url, native: false };
      tierState.suppressStopUntil = Date.now() + 2500;   /* v2.19: survive the old stream's stop push — TIME-boxed, not order-boxed */
      quranMiniSync();
      try { renderSurah(); } catch (e) {}
      if (Bridge.streamStart(url, f.name, f.name + ' · Surah ' + n)) {
        tierState.native = true;
      } else {
        /* browser fallback: in-tab Audio */
        const a = new Audio(url);
        tierState.audio = a;
        a.onplay = () => { if (tierState.on) { tierState.playing = true; quranMiniSync(); } };
        a.onpause = () => { if (tierState.on) { tierState.playing = false; quranMiniSync(); } };
        a.onended = () => window.tierDone();   /* v2.15: advance, not stop */
        a.onerror = () => { tierStop(); toast('Could not stream this recitation — check your connection'); };
        try { a.play().catch(() => { tierState.playing = false; quranMiniSync(); }); } catch (e) {}
      }
      return;
    }
  }
  if (HAS_BRIDGE && NoorBridge.quranStart) {
    const selVal = String($('q-reciter').value || '');
    const selRec = RECITERS[selVal];
    /* v2.13: an "everyayah:Folder" value plays on the per-ayah native
       engine with everyayah.com URLs. */
    const isEveryAyah = selVal.indexOf('everyayah:') === 0;
    const rec = (isEveryAyah || (selRec && !selRec.translation)) ? (selRec || { id: selVal, name: reciterValueName(selVal) || selVal, br: 128 }) : RECITERS.alafasy;
    const edition = fallbackEdition || rec.id;
    currentAyah = a;
    quranNativeActive = true;
    /* v2.10: a recitation stops EVERY other source — previews, bayan,
     duas, readings, khutbah — not only the khutbah. */
    stopAllAudio('quran');
    try {
      /* v1.1: with a translation mode the native service plays each ayah in
         Arabic and then in the translation voice (the alternation is native,
         so it keeps working while the app is in the background). */
      const tv = mode.tr ? TR_VOICES[mode.tr] : null;
      let handed = false;
      /* v3.0: the verse TEXT rides along, so the home-screen Quran
         widget can show WHAT is playing (not just the surah name). */
      const aText = currentAyahText() || '';
      if (phase === 'ar' && tv && NoorBridge.quranPlay) {
        handed = Bridge.quranPlay(edition, rec.br || 128, n, a, rec.name || '', mode.tr, tv.br, aText);
      }
      if (!handed && NoorBridge.quranStart) NoorBridge.quranStart(edition, rec.br || 128, n, a, rec.name || '');
    } catch (e) {}
    /* ayah highlight + pill (state details arrive via quranNativeState) */
    markPlayingAyah();
    quranMiniSync();
    return;
  }
  /* ---- browser fallback: the classic Audio path ---- */
  /* v2.10: the native path stops everything via stopAllAudio above; the
     BROWSER path only stopped the previous quran audio — a preview or a
     bayan kept sounding over it in the harness/browser. Same rule here. */
  stopAllAudio('quran');
  stopQuranAudio();
  const edition = fallbackEdition || (phase === 'tr' ? mode.tr : null);
  quranAudio = new Audio(ayahAudioUrl(n, a, edition));
  /* v2.48 (user request: "Slow-down / repeat recitation for learning"):
     the learner's speed applies to the browser player; the repeat counter
     re-arms for every NEW verse and replays the same clip before moving on. */
  try { quranAudio.playbackRate = +Store.get('quran.rate', 1) || 1; } catch (e) {}
  if (a !== currentAyah) quranRepeatLeft = Math.max(1, +Store.get('quran.repeat', 1) || 1);
  quranAudio.onended = () => {
    quranFellBack = false;
    if (quranRepeatLeft > 1) { quranRepeatLeft--; playAyah(a, phase, fallbackEdition); return; }
    if (phase === 'ar' && mode.tr) playAyah(a, 'tr');
    else nextAyah();
  };
  const onPlayState = () => { quranFellBack = false; quranMiniSync(); };
  quranAudio.onplay = onPlayState;
  quranAudio.onpause = quranMiniSync;
  quranAudio.onerror = () => {
    /* v1.1: a translation clip that will not load must not kill the
       recitation — skip the translation and go on with the next ayah. */
    if (phase === 'tr') {
      toast('Translation voice unavailable — continuing in Arabic');
      nextAyah();
      return;
    }
    if (!quranFellBack && edition !== 'ar.alafasy') {
      quranFellBack = true;
      toast('This voice is unavailable — playing Alafasy instead');
      playAyah(a, phase, 'ar.alafasy');
      return;
    }
    toast('Could not stream this recitation — check your connection (text works offline)');
    stopQuranAudio();
  };
  const startPlay = () => { try { quranAudio.play().catch(() => {
    setTimeout(() => { try { quranAudio.play().then(() => quranMiniSync()).catch(() => quranMiniSync()); } catch (e) {} }, 800);
  }); } catch (e) {} };
  startPlay();
  quranPlaying = true; currentAyah = a;
  markPlayingAyah();
  quranMiniSync();
}
/* v3.4.0: the native player's state pushes — the service calls this after
   every transport change and once per second while playing. It drives the
   pill + big button exactly like the old Audio events did. */
window.quranNativeState = function (st) {
  try {
    if (st && st.stopped) {
      /* v2.19 (device bug found by the tick-sim): a 'stopped' push can
         arrive for a FULL-SURAH STREAM too — QuranService.stopAll()
         (the adhan taking the phone, the widget's Stop, any
         quranStop()) pushes {stopped:true} regardless of stream mode.
         The old code only cleared the per-ayah flags, so tierState
         lived on as a ghost: the pill stayed up with a Pause button
         that RESTARTED the dead stream, and the page believed a
         recitation was still running. Clear the tier with it. */
      /* V230-FIX (B7 — the khutbah button died while the khutbah kept
         playing): when a khutbah/tier/recitation STARTS while something
         else sounds, stopAllAudio sends a stop for the OLD stream FIRST
         and the new streamStart goes out a beat later — but on the
         device the old stream's 'stopped' push can arrive AFTER the new
         start (async evaluateJavascript + service latency). The V229
         reset then wiped the FRESH state: the khutbah kept playing with
         khState.on=false — the row button stuck on "Listen", X/close
         stopped nothing (stopKhutbahAudio skips when khState is off),
         and every tap restarted the audio over itself. A stopped push
         is STALE when WE sent a fresh START (>= our newest stop, both
         within the last 1.5 s — the stop/start pair of a switch, which
         can land in the same millisecond); a real stop — the
         notification's Stop, the adhan preempting, an error — has no
         fresh stop/start pair of ours and resets as before. */
      const rattleImmune = !!(typeof khState === 'object' && khState.on && khState.__rattleImmuneOnce);
      if (rattleImmune) {
        /* ONE-SHOT: this push is the old stream's death rattle (we just
           replaced it). Consume the flag — the NEXT stopped push (a real
           stop the user retries, the adhan, an error) resets normally. */
        khState.__rattleImmuneOnce = false;
      } else {
      if (tierState && !(typeof khState === 'object' && khState.on) &&
          !(tierState.suppressStopUntil && Date.now() < tierState.suppressStopUntil)) {
        try { tierStop(); } catch (e) {}
      }
      /* V229-FIX (audit find F3, regression from the parallel v2.28 line):
         the stopped push means ALL native playback is dead — but this
         handler never cleared khState, so after stopping a khutbah (the
         mini pill's X, the banner's Stop, the notification) khState stayed
         {on:true} and tapping the SAME khutbah row took the toggle branch
         against a service that had already stopped itself: nothing played
         (the v2.22 user-reported bug, back in this fork). The khutbah state
         machine resets HERE, exactly like the tier branch above. */
      /* V231-FIX (B20, refined): a stopped push can also arrive through
         quranNativeState (the service pushes {stopped:true} in stream
         mode too — the v2.19 find). The ONE-SHOT rattle immunity governs
         here exactly as in v2.30: a stale teardown right after a fresh
         start is consumed once; a real stop (the notification's Stop,
         the adhan preempting, an error) still resets immediately — a
         time window would swallow genuine stops inside it, which the
         V230-9 regression proved must not happen. The B20 fix is the
         STAMP: stopKhutbahAudio now marks __lastStreamStopSentAt, so
         the next playKhutbah ARMS the immunity for this channel too. */
      if (typeof khState === 'object' && khState.on && khState.native) {
        /* V238-B3 (user report: "khutbah bug is not fixed — the listen
           button and mini player are getting triggered"): DEVICE-PROVEN
           root cause. stopAllAudio('khutbah') stops a playing QURAN
           recitation with quranStop() FIRST, then playKhutbah() starts
           the khutbah stream — and the service pushes {stopped:true} for
           the quran teardown ~150 ms AFTER the khutbah start. This
           branch had only the khutbah→khutbah one-shot rattle flag
           (armed by OUR streamStop), never a guard for the quran stop —
           so the stale teardown push WIPED the fresh khutbah state:
           the row fell back to 'Listen' (every tap RESTARTED the
           khutbah), khState went cold, and the service's per-second
           stale-surah pushes then took the pill with the QURAN's name
           while the khutbah kept streaming. The khutbahState branch
           below has honored this window since v2.20; this branch now
           honors the exact same one: a stop inside the 2.5 s fresh-start
           window is the replaced session's death rattle — swallow it. A
           real stop (the notification, the adhan, an error) arrives
           later and resets as before. */
        if (khState.suppressStopUntil && Date.now() < khState.suppressStopUntil) return;
        khState = { on: false, playing: false, title: '', lang: '', url: '', native: false, pos: 0, dur: 0 };
        window.__khStartStamp = 0;
        try { renderJumuah(); } catch (e2) {}
        try { khutbahUiSync(); } catch (e2) {}
      }
      }   /* end !rattleImmune (V230-FIX B7) */
      quranNativeActive = false; quranPlaying = false;
      document.querySelectorAll('.ayah, .mw-a').forEach(el => el.classList.remove('playing'));
      quranMiniSync();
      return;
    }
    /* V236-F8 ("mini player is showing quran name while this khutbah is
       playing"): the service is ONE native service — while a KHUTBAH
       streams, it keeps pushing this quran-shaped handler every second
       with STALE surah fields from the last recitation. If khState ever
       went cold for a moment (a late teardown push swallowed by the
       rattle immunity, a WebView rebuild), those pushes set
       quranNativeActive=true and the pill came back over the live
       khutbah, naming the last Quran surah. While a khutbah sounds the
       khutbah owns every surface: the quran fields of these pushes are
       ignored outright (B37 keeps the pill hidden; a real Quran session
       can only begin after the khutbah is stopped, which resets this
       guard). */
    if ((typeof khState === 'object' && khState.on) ||
        (window.__khStartStamp && (Date.now() - window.__khStartStamp) < 2500)) {
      /* V238-B3: the window above (same 2.5 s every khutbah start arms)
         covers the gap after a wipe that slipped past fix 1 — the
         khutbah's first pushes can never be claimed as a quran session
         and put the pill up with a surah name. */
      quranNativeActive = false;
      quranPlaying = false;
      quranMiniSync();
      return;
    }
    /* v2.19 (user report: "reciters from no paired translation — the
       surah arrows are not working, and touching an ayah to play it is
       not working"): while a FULL-SURAH STREAM sounds, the service still
       pushes this handler every second WITH its stale per-ayah fields
       (surah stays whatever the last per-ayah recitation used — usually
       1). The old code obeyed them: it snapped the surah select back,
       re-rendered the page, and silently REVERTED every arrow tap and
       every ayah tap a second later — on the device the Quran page
       simply refused to move. A stream's position is NOT per-ayah truth:
       only the play flag (for the big Pause button) is taken here; the
       page + pill follow tierState (khutbahState pushes drive it). */
    if (tierState && !(typeof khState === 'object' && khState.on)) {
      quranNativeActive = false;
      quranPlaying = !!st.playing;
      quranMiniSync();
      return;
    }
    quranNativeActive = true;
    quranPlaying = !!st.playing;
    if (st.phase) quranPhase = st.phase;
    if (st.surah) { currentAyah = st.ayah || 1; Store.set('quran.surah', st.surah); }
    const sel = $('q-surah');
    if (sel && st.surah && +sel.value !== st.surah) {
      sel.value = st.surah; csSyncBtn(sel);
      if (currentPage === 'quran') renderSurah();
    }
    markPlayingAyah();
    quranMiniSync();
  } catch (e) {}
};
window.quranNativeError = function (msg) {
  try { toast(msg || 'Could not stream this recitation'); } catch (e) {}
  quranNativeActive = false;
  quranMiniSync();
};
function nextAyah() {
  const n = +$('q-surah').value;
  const sur = window.QURAN.find(s => s.n === n);
  quranPhase = 'ar';
  if (currentAyah < sur.ayahs) { currentAyah++; playAyah(currentAyah, 'ar'); }
  else stopQuranAudio();
}
function stopQuranAudio() {
  /* v1.5: REMEMBER where we were — the Quran page follows where the user
     left when they come back (the resume point for the next Play). */
  if (currentAyah > 0) { try { Store.set('quran.resumeAyah', currentAyah); } catch (e) {} }
  if (quranAudio) {
    /* v2.17 (sweep): same handler-leak fix as tierStop — a paused, still-loading
       clip can fire onerror later, and its onended would call nextAyah() on a
       recitation the user already stopped. Detach, then pause, then drop. */
    const dead = quranAudio;
    try { dead.onended = null; dead.onerror = null; dead.onplay = null; dead.onpause = null; } catch (e) {}
    try { dead.pause(); } catch (e) {}
    quranAudio = null;
  }
  quranNativeActive = false;
  quranPlaying = false;
  /* v2.19 (tick-sim catch): a FULL-SURAH STREAM is NOT stopped by the
     per-ayah quranStop intent — the shared service would tear down the
     live stream (playAyah's fs branch and every fs restart call this
     while building the next session, and the stray ACT_STOP raced the
     fresh ACT_STREAM on the device). The stream has its own transport
     (tierStop); only when NO tier session exists is the per-ayah stop
     handed to the service. */
  /* v2.22 (user report: the settings khutbah brick): the v2.19 guard
     protected the TIER stream but not the KHUTBAH. Bridge.quranStop →
     QuranService.stopAll → stopService() destroys the WHOLE service —
     a live khutbah stream included. While a khutbah sounds, the per-ayah
     stop intent is simply NOT sent: nothing of the Quran is playing
     anyway, and the khutbah's own transport handles pause/resume. */
  if (!(tierState && !(typeof khState === 'object' && khState.on))) { /* tier live → skip */
    if (!(typeof khState === 'object' && khState.on)) {               /* khutbah live → skip */
      try { Bridge.quranStop(); } catch (e) {}
    }
  }
  quranMiniSync();
  document.querySelectorAll('.ayah, .mw-a').forEach(el => el.classList.remove('playing'));
}
/* v3.3.3: THE mini player. While a recitation is active (playing or
   paused) a floating pill sits above the nav on EVERY page.
   v3.4.0: on the app the state comes from the NATIVE player
   (quranNativeActive/quranPlaying); in a browser from the Audio element.
   v1.1: a running khutbah borrows the same pill (see khutbahMiniSync). */
function quranMiniSync() {
  /* v2.13: a full-surah tier recitation borrows the pill while it sounds
     (the khutbah rule below still comes first). */
  if (tierState && !(typeof khState === 'object' && khState.on)) {
    tierMiniSync();
    updatePlayButton();
    khLiveRecSync();
    return;
  }
  /* V234-FIX (B37 — "khutbah is still triggering the mini player"):
     while a KHUTBAH sounds, the floating pill is HIDDEN — the khutbah's
     players are the Friday banner (home), its picker row, its sheet and
     the NOTIFICATION while backgrounded (v2.33's attempt to also borrow
     the Quran pill for it read as "the khutbah is triggering the mini
     player" — the user wants those surfaces strictly separate). The
     pill's button handlers stay khutbah-aware (a stale tap can never
     restart audio over a live stream). */
  if (typeof khState === 'object' && khState.on) {
    const mini = $('q-mini');
    if (mini) {
      mini.dataset.kh = '';
      mini.classList.remove('show');
      const t = $('qm-title'); if (t) t.textContent = '';
      const sb = $('qm-sub'); if (sb) sb.textContent = '';
    }
    updatePlayButton();
    khLiveRecSync();
    return;
  }
  const active = quranNativeActive || !!(quranAudio && !quranAudio.ended);
  quranPlaying = quranNativeActive ? quranPlaying : !!(quranAudio && !quranAudio.paused);
  const sounding = quranPlaying;
  const mini = $('q-mini');
  const sur = (window.QURAN || []).find(s => s.n === +($('q-surah') ? $('q-surah').value : 0)) || { name: '' };
  const mode = listenMode();
  const phaseTag = (mode.tr && quranPhase === 'tr') ? ' (' + mode.tr.split('.')[0].toUpperCase() + ')' : '';
  if (mini) {
    mini.dataset.kh = '';
    /* v1.5: no more "swiped but alive" state — the pill shows only while a
       session is truly active (it can only be removed by stopping). */
    mini.classList.toggle('show', active && currentPage !== 'quran');
    if (active) {
      const t = $('qm-title'), s = $('qm-sub'), tb = $('qm-toggle');
      if (t) t.textContent = 'Surah ' + sur.name + ' · ayah ' + currentAyah + phaseTag;
      if (s) s.textContent = ((RECITERS[$('q-reciter') ? $('q-reciter').value : ''] || {}).name || '') + ' · tap to open';
      if (tb) tb.innerHTML = sounding ? ICONS.pause + ' <b>Pause</b>' : ICONS.play + ' <b>Play</b>';
    }
  }
  updatePlayButton();
  khLiveRecSync();
}
/* V233 (B32): the live-session record — whatever is sounding RIGHT NOW,
   persisted so a rebuilt WebView (the app reopened while the service
   kept streaming in the background) can restore the player: the title,
   the language, the url. Called from EVERY branch of quranMiniSync
   (khutbah / tier / per-ayah) — the early returns used to skip the old
   tail-only write, so a khutbah never left a record and a cold rebuild
   came back nameless. Written only when it CHANGES; cleared to null
   whenever nothing is active, so a stale record never resurrects a
   player after a real stop. */
function khLiveRecSync() {
  try {
    let rec = null;
    if (typeof khState === 'object' && khState.on) {
      rec = { t: 'kh', title: khState.title || '', lang: khState.lang || 'ar', url: khState.url || '' };
    } else if (tierState && tierState.on) {
      rec = { t: 'tier', kind: tierState.kind, id: tierState.id, surah: tierState.surah, url: tierState.url || '' };
    }
    const ser = JSON.stringify(rec);
    if (ser !== khLiveRecSync.__live) {
      khLiveRecSync.__live = ser;
      Store.set('noor.live', rec);
    }
  } catch (e) {}
}
/* v3.4.0: on the app the notification's buttons are handled NATIVELY by the
   service (no JS round trip — the JS is frozen in background anyway);
   this entry point now only serves the browser fallback + foreground taps
   that route through the page. */
window.quranRemote = function (action) {
  try {
    /* v2.19: the notification's transport must know the FULL-SURAH
       stream too — 'pause/play' routes through quranPauseResume (already
       tier-aware) and 'stop' must actually kill a live stream (the
       per-ayah stop alone does not touch it anymore). */
    if (action === 'pause' || action === 'play') { quranPauseResume(); return; }
    if (action === 'stop') {
      if (tierState && !(typeof khState === 'object' && khState.on)) { try { tierStop(); } catch (e) {} }
      stopQuranAudio();
      return;
    }
    if (action === 'next' || action === 'prev') {
      const sel = $('q-surah');
      const n = +sel.value + (action === 'next' ? 1 : -1);
      if (n >= 1 && n <= 114) {
        sel.value = n; csSyncBtn(sel); Store.set('quran.surah', n);
        currentAyah = 0; quranPhase = 'ar';
        stopQuranAudio(); renderSurah(); playAyah(1, 'ar');
      }
      return;
    }
  } catch (e) {}
};
function quranPauseResume() {
  /* v2.19: a full-surah stream pauses through its own transport — the
     per-ayah branch below must never see a stream session (it would
     quranStart-restart on top of it). */
  if (tierState && !(typeof khState === 'object' && khState.on)) {
    try { tierToggle(); } catch (e) {}
    return;
  }
  /* on the app: the service owns the audio, so toggling means handing it a
     fresh start command on the CURRENT ayah (its ACT_TOGGLE path is used by
     the notification; foreground taps come here). Paused → resume same ayah;
     playing → the service-side pause is driven by re-starting paused? No:
     the service has no query channel while JS is frozen, so the page-side
     toggle uses quranStart with the current state to force the intended
     one — simplest reliable path: quranStart(current) always yields PLAYING
     state; to PAUSE from the page we stop-start nothing: we call stop and
     remember. To keep the UX honest, the page toggle = restart-current-ayah
     when paused, and Stop when playing (the pill's X and notification's
     Pause handle real pause). */
  if (quranNativeActive) {
    /* v1.0 FIX: the page's toggle now performs a REAL pause/resume through
       the service's ACT_TOGGLE (same as the notification's Pause). The old
       behavior STOPPED the recitation and made the user replay the ayah —
       "clicking pause kills the recitation". */
    if (Bridge.quranToggle()) {
      quranPlaying = !quranPlaying;   /* optimistic; service state confirms via quranNativeState */
      quranMiniSync();
      return;
    }
    /* bridge-less fallback: the old stop/restart semantics */
    if (quranPlaying) { stopQuranAudio(); toast('Paused — tap Play to resume'); return; }
    playAyah(currentAyah || 1, 'ar');
    return;
  }
  if (!quranAudio) return;
  try {
    if (quranAudio.paused) { quranAudio.play().catch(() => {}); }
    else quranAudio.pause();
  } catch (e) {}
  quranMiniSync();
  setTimeout(quranMiniSync, 80);
}
function toggleQuranPlay() {
  /* v2.19 (device tick-sim catch): a FULL-SURAH STREAM also answers the
     big button — the old check only knew quranNativeActive/quranAudio,
     so during an fs: stream 'Play Surah' RESTARTED the surah from 0
     instead of pausing. The stream toggles like the pill does. */
  if (tierState && !(typeof khState === 'object' && khState.on)) {
    try { tierToggle(); } catch (e) {}
    return;
  }
  /* v1.5: a fresh Play resumes from where the user left off (the ayah
     saved when the recitation was stopped/removed), not always ayah 1. */
  /* v3.3.10: ask notification permission once before the FIRST play ever */
  if (!Store.get('quran.notifAsked', 0)) {
    Store.set('quran.notifAsked', 1);
    try { Bridge.askNotif(); } catch (e) {}
  }
  if (quranNativeActive || (quranAudio && !quranAudio.ended)) {
    /* v2.10: resuming the recitation reclaims the audio — anything that
       started while it was PAUSED is stopped first */
    stopAllAudio('quran');
    quranPauseResume();
    return;
  }
  /* v1.1: starting playback folds the option groups so the text is visible */
  collapseQuranSections();
  /* v1.5 (user report: "the quran page will follow where I left"): a fresh
     Play resumes from the ayah saved when the recitation was stopped or the
     player removed — never back to ayah 1 while a resume point exists. */
  const resume = Math.max(1, +Store.get('quran.resumeAyah', 0) || 0);
  const sur = (window.QURAN || []).find(s => s.n === +$('q-surah').value);
  const cap = sur ? sur.ayahs : 1;
  playAyah(Math.min(Math.max(resume, 1), cap) || (currentAyah || 1), 'ar');
}

/* ============ mosques ============ */
let mosqueCache = { ts: 0, lat: 0, lon: 0, list: [] };
/* v3.3.0 — the real "no mosques showing" fix. The old code used Nominatim's
   q=mosque TEXT search in a tiny fixed box: it missed mosques whose OSM name
   is not the word "mosque" (Arabic/Urdu names, Masjid*, building=mosque
   without amenity), and a single failed request left a blank list.
   Now: a proper Overpass QL query for ALL muslim worship places by TAG
   (amenity=mosque / building=mosque / musallah / place_of_worship+religion=
   muslim), an adaptive radius that grows until results appear, three mirror
   servers, a retry, real error messages, and a distance-sorted list. */
/* v3.3.8: mosque search came back empty because the mirror list went stale:
   several mirrors became unreachable and osm.ch turned out to serve only
   Switzerland. Added the GLOBAL mirrors that are verified live today -
   maps.mail.ru answered the exact app query (60 mosques, ~9 s) - and kept
   every older mirror as later fallback. Mirrors race in parallel, so adding
   slow-but-alive mirrors cannot slow the result down. */
/* v3.2 R2 (user report: "when I changed the location the mosque list
   struggles, only after retries it gives a good result"): the mirror
   reality, probed live from this sandbox —
   • maps.mail.ru DELIVERS the best data (real nearby mosques for Indian
     cities) but needs patience: it 504s its gateway in ~1.3 s when busy
     and answers in 7-12 s when healthy.
   • kumi / private.coffee answer in <1 s but are often degraded
     (internal errors, empty answers).
   • overpass-api.de / .ru / .jp / geofabrik / archinoiz: unreachable
     from many networks.
   STRATEGY: WAVE 1 = a 9-second parallel race over the fast mirrors +
   mail.ru; if nobody delivered usable data, WAVE 2 = mail.ru ALONE with
   a 30-second cap (its proven-good path, one connection, no competition
     hammering it). A result with ZERO mosques is treated as a failure
   (a degraded mirror's empty answer is NOT "no mosques here"). */
const OVERPASS_MIRRORS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];
const OVERPASS_PATIENT_MIRROR = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter';
function overpassQuery(lat, lon, radius) {
  /* v3.7.2 AUDIT FIX: coordinates are ROUNDED to 3 decimals (~100 m)
     before they leave the device — the search does not need street-level
     precision, and the privacy promise in the consent card says exactly
     this. Prayer-time/Qibla math keeps the full-precision values. */
  const rLat = (Math.round(lat * 1000) / 1000).toFixed(3);
  const rLon = (Math.round(lon * 1000) / 1000).toFixed(3);
  return '[out:json][timeout:25];(' +
    'node["amenity"="mosque"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'way["amenity"="mosque"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'node["building"="mosque"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'way["building"="mosque"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'node["amenity"="musallah"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'node["amenity"="place_of_worship"]["religion"="muslim"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    'way["amenity"="place_of_worship"]["religion"="muslim"](around:' + radius + ',' + rLat + ',' + rLon + ');' +
    ');out center 250;';
}
/* v3.3.8: the per-request cap is 20 s - a live global mirror can take
   ~9 s for a big radius; the old 9 s cap aborted exactly those answers. */
/* v3.3.3 — the mosque REGRESSION fix. v3.3.2 switched Overpass to GET
   (?data=...) — but the user's phone (carrier proxy / WebView / long-URL
   handling) stopped getting ANY results, while the older POST build worked
   "slow but working". So each mirror is now asked POST-FIRST (the method
   that demonstrably worked on this device), and only if a mirror's POST
   fails does that mirror retry over GET. Mirrors still race in parallel
   with a 9 s per-request cap — first healthy answer wins. */
/* v3.7.2 AUDIT FIX — 429 backoff. The public Overpass mirrors rate-limit
   heavy users. When ANY mirror answers 429 (Too Many Requests) the app
   stops asking for 60 s and the UI says why, instead of hammering the
   service with parallel retries (the OSM usage policy explicitly asks
   apps to back off). */
let overpassBackoffUntil = 0;
async function overpassOne(mirror, q, capMs) {
  const CAP = capMs || 20000;
  if (Date.now() < overpassBackoffUntil) throw new Error('backoff');
  const body = 'data=' + encodeURIComponent(q);
  const tries = [
    () => ({ url: mirror, init: { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body } }),
    () => ({ url: mirror + '?data=' + encodeURIComponent(q), init: { method: 'GET' } })
  ];
  let lastErr = null;
  for (const t of tries) {
    const ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, CAP) : null;
    try {
      const req = t();
      if (ctrl) req.init.signal = ctrl.signal;
      const r = await fetch(req.url, req.init);
      if (r.status === 429) {           /* rate-limited: back off NOW */
        overpassBackoffUntil = Date.now() + 60000;
        throw new Error('rate-limited (429) — pausing mosque search for 1 minute');
      }
      if (!r.ok) throw new Error('http ' + r.status);   // 429/504 → next method/mirror
      const j = await r.json();
      if (!j || !Array.isArray(j.elements)) throw new Error('bad payload');
      return j.elements;
    } catch (e) { lastErr = e; }
    finally { if (timer) clearTimeout(timer); }
  }
  throw lastErr || new Error('mirror failed');
}
async function overpassFetch(lat, lon, radius) {
  const q = overpassQuery(lat, lon, radius);
  /* v3.3.4: NATIVE-FIRST inside the app. The WebView's own fetch kept
     failing on the user's phone even with POST (file:// origin + CORS +
     carrier proxies can each kill it silently); Java's HttpURLConnection
     is none of those things — pure socket networking, no CORS, no Origin
     header. The native layer races the mirrors itself and calls back into
     window.__nativeOverpass with the raw JSON. In a plain browser there
     is no bridge and we go straight to the JS fetch race. */
  if (Bridge.overpassNative(q)) {
    const native = await new Promise(resolve => {
      window.__nativeOverpass = d => { resolve(d); };
      /* v2.10: 52 s hard cap — 16 s race + 30 s patient + connect slack.
         Since the native race now REJECTS empty answers (a degraded
         mirror can no longer "win"), the callback arrives fast when the
         mirrors are healthy and the web race below starts immediately
         when they are not. */
      setTimeout(() => resolve(null), 52000);
    });
    if (native && Array.isArray(native.elements) && native.elements.length) return native.elements;
    /* native came back empty/failed → still try the web race */
  }
  /* v3.2 R2: WAVE 1 — the fast mirrors race with a TIGHT 9 s cap (a slow
     mirror must never hold the list hostage); a zero-element answer is
     rejected (degraded mirrors return 200 + empty). */
  const usable = els => (Array.isArray(els) && els.length ? els : null);
  const jobs = OVERPASS_MIRRORS.map(m => overpassOne(m, q, 9000).then(usable).then(v => { if (!v) throw new Error('empty'); return v; }));
  try {
    if (typeof Promise.any === 'function') {
      const v = await Promise.any(jobs).catch(() => null);
      if (v) return v;
    } else {
      for (const j of jobs) { try { const v = await j; if (v) return v; } catch (e) {} }
    }
  } catch (e) {}
  /* WAVE 2 — the PATIENT mirror alone: mail.ru 504-blips clear in seconds
     and its healthy answers take 7-12 s; one connection, 30 s cap. */
  const slow = await overpassOne(OVERPASS_PATIENT_MIRROR, q, 30000).then(usable).catch(() => null);
  return slow || null;
}
/* v3.3.2: the last successful list is PERSISTED (localStorage) — if the
   network is down on a later open, the saved mosques still show instead
   of an empty page. */
function mosquesSaveCache() {
  try {
    localStorage.setItem('mosques.v1', JSON.stringify({
      lat: Loc.lat, lon: Loc.lon, ts: Date.now(), list: mosqueCache.list
    }));
  } catch (e) {}
}
function mosquesLoadSaved() {
  try {
    const j = JSON.parse(localStorage.getItem('mosques.v1') || 'null');
    if (j && Array.isArray(j.list) && j.list.length &&
        Math.abs(j.lat - Loc.lat) < 0.5 && Math.abs(j.lon - Loc.lon) < 0.5) return j.list;
  } catch (e) {}
  return null;
}
function mosqueFromElement(el) {
  const lat = el.lat != null ? el.lat : (el.center ? el.center.lat : null);
  const lon = el.lon != null ? el.lon : (el.center ? el.center.lon : null);
  if (lat == null || lon == null) return null;
  const t = el.tags || {};
  /* v3.2: for India the local name often IS the mosque's real name —
     prefer name:hi / name:ur over the generic name when they exist,
     with the English name as fallback. */
  const name = t.name || t['name:en'] || t['name:hi'] || t['name:ur'] || t['name:ar'] || 'Mosque';
  const addr = [t['addr:street'], t['addr:suburb'], t['addr:city']].filter(Boolean).join(', ');
  /* v3.2 (user report 9): the mosque's own website / MasjidBox page, when
     the OSM data carries one — shown under the name so people can check
     that mosque's own jamat times. */
  let site = '';
  try {
    const cands = [t['contact:website'], t.website, t['url'], t['contact:masjidbox'], t['masjidbox']];
    for (const c of cands) {
      if (c && /^https?:\/\//i.test(String(c))) { site = String(c); break; }
      if (c && String(c).indexOf('.') > 0 && !String(c).startsWith('http')) { site = 'https://' + String(c); break; }
    }
  } catch (e) {}
  /* OSM opening_hours etc. are NOT reliable jamat data — never shown as
     jamat; the site link is the honest path to the mosque's own times. */
  return { name, addr, lat: +lat, lon: +lon, site };
}
/* v2.8: silent background pre-fetch at app open — fills the cache and
   the saved store; the Mosques section then renders instantly. Never
   touches the UI (it can run while the user is on any page); a failure
   is silent (the section's own loader reports errors with full UI). */
async function prefetchMosques() {
  try {
    /* v2.9: the boot hook can fire before the location resolves (a slow
       GPS / the first-open choice sheet still open). Retry quietly for
       up to ~2 minutes instead of giving up — the user's report was
       exactly this: 5 minutes with the app open, still not loaded. */
    if (!locIsSet()) {
      let waits = 0;
      await new Promise(res => {
        const iv = setInterval(() => {
          waits++;
          if (locIsSet() || waits >= 24) { clearInterval(iv); res(); }
        }, 5000);
      });
      if (!locIsSet()) return;
    }
    /* fresh enough already? nothing to do */
    if (Date.now() - mosqueCache.ts < 10 * 60000 && mosqueCache.list.length &&
        Math.abs(mosqueCache.lat - Loc.lat) < 0.01 && Math.abs(mosqueCache.lon - Loc.lon) < 0.01) return;
    /* v2.10: never a second concurrent pipeline — if the section's own
       load (or a previous prefetch) is already fetching, it will fill the
       cache; a parallel prefetch only doubled the mirror load. */
    if (mosqueLoading) return;
    const saved = mosquesLoadSaved();
    if (saved && saved.length) return;   /* a saved list for this area is already instant */
    await fetchMosquesSilent();
  } catch (e) {}
}
async function fetchMosquesSilent() {
  try {
    for (const radius of [10000, 30000]) {
      let elements = null;
      try { elements = await overpassFetch(Loc.lat, Loc.lon, radius); } catch (e) { elements = null; }
      if (elements && elements.length) {
        const list = elements.map(mosqueFromElement).filter(Boolean);
        if (list.length) {
          list.forEach(m => { m.km = m.d = haversineKm(Loc.lat, Loc.lon, m.lat, m.lon); });
          list.sort((a, b) => (a.d || 0) - (b.d || 0));
          mosqueCache = { ts: Date.now(), lat: Loc.lat, lon: Loc.lon, list: list.slice(0, 120) };
          try { mosquesSaveCache(); } catch (e) {}
          /* v2.10: a silent prefetch landing while the MAP view is open
             draws it right away (the "2-3 taps" bug) */
          try { mosqueViewSync(); } catch (e) {}
          return true;
        }
      }
    }
    return false;
  } catch (e) { return false; }
}
/* v2.10: the in-flight guard — a load is already running (every tab
   re-click and every renderAll used to start ANOTHER full pipeline:
   native fetch + two mirror races + the patient retry, all competing).
   The running load updates the UI when IT finishes; a re-entry just
   returns (the Retry button clears the flag first when the user truly
   wants a new round). */
let mosqueLoading = false;
let mosqueViewMode = 'list';   /* v2.10: 'list' | 'map' — the map re-renders with the data */
/* v3.7.2 AUDIT FIX — the mosque consent gate. Coordinates leaving the
   device for mosque search is a separate, explicit permission from
   location for prayer times: the first open of the Mosques page explains
   WHAT is sent (location rounded to ~3 decimals ≈ 100 m), TO WHOM (the
   public OpenStreetMap Overpass service), and asks. Saved users skip
   this. Prayer times & Qibla never need it. */
function mosqueConsentGiven() { return !!Store.get('mosque.consent', 0); }
function mosqueConsentCard(st) {
  const listEl = $('mosque-list');
  if (st) {
    st.textContent = '';
    st.innerHTML = '';
  }
  if (!listEl) return;
  listEl.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'card';
  card.style.margin = '0';
  card.innerHTML =
    '<h3>Find mosques near you</h3>' +
    '<p class="hint" style="margin-top:0">This search runs on the public <b>OpenStreetMap</b> service. It sends <b>your location, rounded to about 100 m</b> (3 decimals), together with your IP address, over HTTPS to OpenStreetMap\'s Overpass servers — and nothing else. In map view the map images themselves load from OpenStreetMap too (they show which area you are viewing). Your location for prayer times and Qibla never leaves this device; only this feature transmits it.</p>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="sheet-btn" id="mosque-consent-yes" style="flex:1">Search mosques near me</button>' +
    '<button class="sheet-btn ghost" id="mosque-consent-no" style="flex:1">Not now</button></div>';
  listEl.appendChild(card);
  $('mosque-consent-yes').onclick = () => {
    Store.set('mosque.consent', 1);
    listEl.innerHTML = '';
    mosqueCache.ts = 0;
    loadMosques();
  };
  $('mosque-consent-no').onclick = () => {
    if (st) st.textContent = 'Mosque search is off — your location stays on this device. Prayer times and Qibla work as normal.';
  };
}
async function loadMosques() {
  const st = $('mosque-status'), listEl = $('mosque-list');
  if (!locIsSet()) {
    if (st) st.textContent = 'Set your location first — tap the pin icon on the Home page.';
    return;
  }
  /* v3.7.2: first mosque search needs the explicit consent card above */
  if (!mosqueConsentGiven()) { mosqueConsentCard(st); return; }
  if (mosqueLoading) return;           /* one pipeline, ever */
  mosqueLoading = true;
  try { await loadMosquesInner(st, listEl); }
  finally { mosqueLoading = false; }
}
async function loadMosquesInner(st, listEl) {
  if (Date.now() - mosqueCache.ts < 10 * 60000 && mosqueCache.list.length &&
      Math.abs(mosqueCache.lat - Loc.lat) < 0.01 && Math.abs(mosqueCache.lon - Loc.lon) < 0.01) {
    renderMosques(); mosqueViewSync(); return;
  }
  /* v3.2 R2: STALE-WHILE-REVALIDATE — the moment the location changes,
     the SAVED list for this area (if any) renders instantly and the fresh
     fetch refreshes it in place. A location change used to blank the list
     and leave the user staring at "Searching…" through slow retries. */
  const saved = mosquesLoadSaved();
  if (saved && saved.length &&
      Math.abs((mosqueCache.lat || 0) - Loc.lat) < 0.01 && Math.abs((mosqueCache.lon || 0) - Loc.lon) < 0.01 &&
      mosqueCache.list && mosqueCache.list.length) {
    /* same area, cache already visible — normal refresh below */
  } else if (saved && saved.length) {
    mosqueCache = { ts: 0, lat: Loc.lat, lon: Loc.lon, list: saved };
    renderMosques(); mosqueViewSync();
    if (st) st.textContent = 'Updating the mosque list for ' + (Loc.city || 'your new location') + '…';
  } else {
    if (st) st.textContent = 'Searching mosques near you…';
  }
  const prevList = mosqueCache.list || [];
  mosqueCache = { ts: 0, lat: Loc.lat, lon: Loc.lon, list: prevList };
  /* v3.3.2: two steps only (10 km, then 30 km if the area is sparse) —
     the parallel mirror race keeps each step under ~9 s. */
  for (const radius of [10000, 30000]) {
    const els = await overpassFetch(Loc.lat, Loc.lon, radius);
    if (els === null) {   // every mirror failed
      mosqueCache.ts = 0;
      const saved = mosquesLoadSaved();
      if (saved && saved.length) {
        mosqueCache = { ts: Date.now(), lat: Loc.lat, lon: Loc.lon, list: saved };
        renderMosques(); mosqueViewSync();
        if (st) st.textContent = 'Showing mosques saved from your last search (OpenStreetMap unreachable now) — tap Retry to refresh.';
        mosqueRetryButton();
      } else {
        renderMosques(); mosqueViewSync();
        const mins = Math.max(1, Math.ceil((overpassBackoffUntil - Date.now()) / 60000));
        if (st) st.textContent = (Date.now() < overpassBackoffUntil
            ? 'OpenStreetMap is rate-limiting us (too many requests) — paused for about ' + mins + ' min, then tap Retry. Prayer times & Qibla stay offline.'
            : 'Mosque search needs internet — OpenStreetMap is unreachable right now. Prayer times & Qibla stay offline.');
        mosqueRetryButton();
      }
      return;
    }
    /* v3.2 (user report 8: "in India it shows FAR mosques even though a
       mosque is on the map"): three causes fixed together —
       (a) the Overpass cap was 60 results: in dense Indian cities that
           filled up with whatever the server returned FIRST (not the
           nearest), so the visible 40 could be far ones while near ones
           were cut off. The cap is now 250 and the app sorts by real
           distance and shows the nearest 80.
       (b) the LOCAL name preference below picks name:hi/ur when present,
           so the mosque reads recognizably instead of a fallback 'Mosque'.
       (c) the radius steps stay (10 km → 30 km) but every step now uses
           the bigger cap, so step 1 already returns the true nearest set. */
    const list = els.map(mosqueFromElement).filter(Boolean)
      .map(m => ({ ...m, km: haversineKm(Loc.lat, Loc.lon, m.lat, m.lon) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 80);
    if (list.length) {
      mosqueCache = { ts: Date.now(), lat: Loc.lat, lon: Loc.lon, list };
      mosquesSaveCache();
      renderMosques(); mosqueViewSync();
      fetchMosqueSitesFor(list);   /* v2.3 FIX C: pull each mosque's own times */
      return;
    }
    if (st) st.textContent = radius < 30000 ? 'No mosques within 10 km — widening to 30 km…' : 'No mosques found within 30 km';
  }
  /* v3.2 R2: no fresh data anywhere — KEEP whatever the stale cache is
     already showing (marked as saved data) instead of blanking it; only a
     genuinely empty area clears the list */
  if (prevList && prevList.length) {
    mosqueCache = { ts: Date.now(), lat: Loc.lat, lon: Loc.lon, list: prevList };
    renderMosques(); mosqueViewSync();
    if (st) st.textContent = 'Showing mosques saved from your last search (network slow right now) — tap Retry to refresh.';
    mosqueRetryButton();
    return;
  }
  mosqueCache = { ts: Date.now(), lat: Loc.lat, lon: Loc.lon, list: [] };
  renderMosques(); mosqueViewSync();
  mosqueRetryButton();
}

/* v2.10: keep the MAP view in step with the list — every place the list
   re-renders (fresh data, saved data, empty result) also re-renders the
   map when the map is the active view, and a map with NO data quietly
   starts the search itself instead of showing a dead end. */
function mosqueViewSync() {
  try {
    if (mosqueViewMode !== 'map') return;
    const mapEl = $('mosque-map');
    if (mapEl && mapEl.style.display === 'none') return;
    if (!mosqueCache.list.length && !mosqueLoading) {
      mosqueCache.ts = 0;
      loadMosques();            /* the map was opened on empty data — load */
      return;                   /* mosqueMapView's searching state renders */
    }
    mosqueMapView();
  } catch (e) {}
}
/* v3.3.2: a REAL retry button in the list area — "showing nothing" was a
   dead end; now recovery is one tap away. */
function mosqueRetryButton() {
  const listEl = $('mosque-list');
  if (!listEl || listEl.querySelector('.mosque-retry')) return;
  const b = document.createElement('button');
  b.className = 'btn-small mosque-retry';
  b.style.margin = '10px auto';
  b.style.display = 'block';
  b.textContent = 'Retry mosque search';
  b.onclick = () => { mosqueCache.ts = 0; mosqueLoading = false; loadMosques(); };
  listEl.appendChild(b);
}
/* v1.1: a filter box above the mosque list — a long list was scroll-only */
let mosqueFilter = '';

/* ============ v2.3 FIX C: the mosque's OWN jamat times ============ */
/* The user checked a mosque's website and our shown time was different —
   because what we showed under each mosque was OUR COMPUTED prayer time
   for the user's location, which says nothing about when THAT mosque
   actually prays. Now, for every mosque with a website in the OSM data:
     1. the site is fetched (through the native bridge, off the UI thread);
     2. the page's real jamat/iqamah table is parsed out of the HTML;
     3. the mosque row shows the mosque's OWN times, labeled with the
        source ("from their website");
     4. if parsing finds nothing, the row says so honestly and links the
        site — never a silently wrong number.
   Our computed line is kept but explicitly labeled "app estimate", so a
   computed time can never again read as the mosque's real time. */
const MOSQUE_TIME_KEYS = [
  ['fajr',  ['fajr', 'fajr jamat', 'subah', 'subh', 'dawn']],
  ['zuhr',  ['zuhr', 'dhuhr', 'zohar', 'jumu\'ah', 'jumua', 'friday prayer', 'midday']],
  ['asr',   ['asr', 'asar', 'assr', 'afternoon']],
  ['maghrib', ['maghrib', 'magrib', 'sunset', 'iftar']],
  ['isha',  ['isha', 'esha', 'ishaa', 'night', 'isha\'i']]
];
/* mosqueSiteTimes: cache of parsed per-mosque times, keyed by site URL.
   { url: { state: 'loading'|'done'|'none', times: {fajr:'5:30', ...},
            gotAt: ts, label: 'their website' } } */
const mosqueSiteTimes = {};
function mosqueTimesEntry(url) {
  if (!mosqueSiteTimes[url]) mosqueSiteTimes[url] = { state: 'loading', times: null, gotAt: 0 };
  return mosqueSiteTimes[url];
}
/* parseMosqueSiteTimes: pull a jamat/iqamah table out of arbitrary mosque
   website HTML. Strategy: strip scripts/styles, look for the five prayer
   labels; for each label take the FIRST plausible clock time in the same
   line-ish window (label ... time within ~80 chars, or a table row).
   Returns null when fewer than 3 prayers are found (a coincidence of two
   is not a timetable — better to show "check their site" than a wrong
   number). */
function parseMosqueSiteTimes(html) {
  try {
    if (!html) return null;
    let txt = String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ');
    /* table rows become lines so a label and its time stay together */
    txt = txt.replace(/<\/(tr|li|p|div|h[1-6]|td)>/gi, '\n')
             .replace(/<br\s*\/?>/gi, '\n')
             .replace(/<[^>]+>/g, ' ')
             .replace(/&nbsp;/gi, ' ')
             .replace(/&amp;/gi, '&')
             .replace(/[ \t]+/g, ' ');
    const lines = txt.split('\n').map(l => l.trim()).filter(Boolean);
    /* the two-clock pattern: 5:30, 5.30, 05:30 pm, 6:45 AM — also 17:15 */
    const TIME_RE = /\b([0-9]{1,2})[.:h]([0-9]{2})\s*(am|pm)?\b/i;
    const found = {};
    for (const [key, labels] of MOSQUE_TIME_KEYS) {
      let hit = null;
      for (const raw of labels) {
        const lab = raw.replace('\'', '');
        const labRe = new RegExp('\\b' + lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          if (!labRe.test(line)) continue;
          /* v2.3 R2: table cells put the label and its time on SEPARATE
             lines (<td>Fajr</td><td>5:15</td>) — so check this line AND
             the one right after it */
          let candidates = [line, lines[li + 1] || ''];
          /* v2.3 R4 — the header-row pattern: a line like "Fajr Dhuhr"
             over cell lines "5:40" "13:10". The label's slot among the
             headers picks the Nth time from the cell lines below. */
          if (!TIME_RE.test(line)) {
            const others = [];
            for (const [k2, labs2] of MOSQUE_TIME_KEYS) {
              if (k2 === key) continue;
              for (const l2raw of labs2) {
                const l2 = l2raw.replace('\'', '');
                if (line.toLowerCase().indexOf(l2.toLowerCase()) >= 0) { others.push(l2); break; }
              }
            }
            if (others.length >= 1) {
              const cells = [];
              for (let k = li + 1; k < lines.length && k <= li + 8; k++) {
                if (TIME_RE.test(lines[k])) cells.push(lines[k]); else break;
              }
              if (cells.length) {
                /* slot = the label's WORD position among the header words,
                   ignoring noise words (Times/Prayer/Begin…) — a Sunrise
                   column between Fajr and Dhuhr shifts Dhuhr's slot just
                   like the real table. */
                const NOISE = /^(the|times|time|prayer|salah|jamat|jamaat|iqamah|begin|start|ends?|azan|adhan|azan\/jamat)$/i;
                const words = line.split(/\s+/).filter(Boolean);
                let slot = 0;
                for (let wi = 0; wi < words.length; wi++) {
                  if (words[wi].toLowerCase().indexOf(lab.toLowerCase()) === 0) break;
                  if (!NOISE.test(words[wi])) slot++;
                }
                const joined = cells.join(' ');
                const rexH = new RegExp(TIME_RE.source, 'ig');
                let mh, taken = 0;
                while ((mh = rexH.exec(joined)) !== null) {
                  if (taken++ === slot) { candidates = [line, mh[0]]; break; }
                }
              }
            }
          }
          for (let ci = 0; ci < candidates.length; ci++) {
            const cand = candidates[ci];
            /* v2.3 R3: the time must sit AT/AFTER the label — a line with
               several "label time" pairs gives each prayer its OWN time,
               not the line's first clock. From the NEXT line (a table's
               data row under a header row) the label's column position
               picks the matching cell. */
            let m = null;
            const labAt = line.toLowerCase().indexOf(lab.toLowerCase());
            const at = cand === line ? Math.max(0, labAt + lab.length)
                          : Math.max(0, Math.floor(labAt / Math.max(8, line.length) * Math.max(8, cand.length)));
            const rex = new RegExp(TIME_RE.source, 'ig');
            let mm2;
            const seg = cand.slice(at);
            while ((mm2 = rex.exec(seg)) !== null) { m = mm2; break; }
            /* next line has nothing at the hinted column → the line's
               first time is still the best guess (a label row over a
               one-cell row) */
            if (!m && ci === 1) { const fb = cand.match(new RegExp(TIME_RE.source, 'i')); if (fb) m = fb; }
            if (!m) continue;
            /* prefer a candidate that also says jamat/iqamah */
            const isJamat = /jamat|jamaat|iqamah|iqaamah|congregation/i.test(cand);
            let hh = +m[1], mm = +m[2], ap = (m[3] || '').toLowerCase();
            if (ap === 'pm' && hh < 12) hh += 12;
            if (ap === 'am' && hh === 12) hh = 0;
            if (hh > 23 || mm > 59) continue;
            /* v2.3 R3: 24h clocks keep their face ('13:15'); am/pm clocks
               get the marker. Forcing 13:15 through the 12h formatter
               printed '1:15 am' — wrong by half a day. */
            const clock = ap
              ? String(hh % 12 === 0 ? 12 : hh % 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' am' : ' pm')
              : String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
            if (hit === null || isJamat) hit = clock;
            if (isJamat) break;
          }
          if (hit) break;
        }
        if (hit) break;
      }
      if (hit) found[key] = hit;
    }
    if (Object.keys(found).length >= 3) return found;
    return null;
  } catch (e) { return null; }
}
/* fetchMosqueSiteTimes: fetch one mosque's site, parse it, cache it, and
   re-render the list. Several mosques can be in flight; each re-render is
   cheap and idempotent. Results are cached for the session. */
async function fetchMosqueSiteTimes(m) {
  if (!m || !m.site) return;
  /* v2.3 R5: the in-flight guard must only skip an EXISTING loading/done
     entry. mosqueTimesEntry() used to PRE-CREATE the entry as 'loading',
     so the guard fired on the entry it had just made — every FIRST fetch
     returned instantly and the mosque's times never loaded. */
  const ent = mosqueSiteTimes[m.site];
  if (ent && (ent.state === 'done' || ent.state === 'loading')) return;
  const e2 = mosqueTimesEntry(m.site);
  e2.state = 'loading';
  const res = await Bridge.fetchSite(m.site, m.km != null ? String(Math.round(m.km)) : '0');
  if (res && res.ok && res.html) {
    const t = parseMosqueSiteTimes(res.html);
    if (t) { e2.state = 'done'; e2.times = t; e2.gotAt = Date.now(); e2.label = 'their website'; }
    else { e2.state = 'none'; e2.gotAt = Date.now(); }
  } else {
    e2.state = 'none'; e2.gotAt = Date.now();
  }
  try { if (currentPage === 'mosques') renderMosques(); } catch (e) {}
}
/* kick off fetches for the visible mosques with sites (max 6 in flight —
   the list shows the nearest 80 but only the first screens matter) */
function fetchMosqueSitesFor(list) {
  try {
    (list || []).filter(m => m && m.site).slice(0, 6).forEach(m => { fetchMosqueSiteTimes(m); });
  } catch (e) {}
}
function mosqueTimesLine(m) {
  /* returns { line, cls } for the mosque row: the mosque's OWN times when
     we have them, an honest loading/failed note when we don't, and the
     app-estimate line clearly labeled as an estimate */
  if (m.site) {
    const ent = mosqueSiteTimes[m.site];
    if (ent && ent.state === 'done' && ent.times) {
      const order = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'];
      /* 'zuhr' has no P_META entry (the meta key is 'dhuhr') — map it so
         the label reads 'Zuhr', never a bare lowercase 'zuhr' */
      const NAMES = { fajr: 'Fajr', zuhr: 'Zuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
      const parts = order.filter(k => ent.times[k]).map(k => NAMES[k] || (P_META[k] ? P_META[k].name : k));
      const times = order.filter(k => ent.times[k]).map(k => ent.times[k]);
      if (parts.length >= 3) {
        return { line: 'Jamat (from their website): ' + parts.map((p, i) => p + ' ' + times[i]).join(' · '), cls: 'm-real' };
      }
    }
    if (ent && ent.state === 'none') {
      return { line: 'Jamat times not readable from their site — tap the link to check', cls: 'm-unread' };
    }
    if (ent && ent.state === 'loading') {
      return { line: 'Reading this mosque\'s own website for jamat times…', cls: 'm-loading' };
    }
  }
  return null;
}
/* v3.8.0 AUDIT FIX (U67): the distance unit follows the user, not the
   developer — kilometres everywhere except the UK/US-style preference,
   switchable on the Mosques page itself (km ⇄ mi, remembered). */
function mosqueUnit() { return Store.get('mosque.unit', 'km') === 'mi' ? 'mi' : 'km'; }
function fmtMosqueDist(km) {
  if (km == null || !isFinite(km)) return '';
  if (mosqueUnit() === 'mi') {
    const mi = km / 1.609344;
    if (mi < 0.07) return Math.round(km * 3280.84) + ' ft';
    return (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + ' mi';
  }
  if (km < 1) return Math.round(km * 1000) + ' m';
  return (km < 10 ? km.toFixed(1) : Math.round(km)) + ' km';
}
function renderMosques() {
  const st = $('mosque-status'), listEl = $('mosque-list');
  if (!listEl) return;
  const all = mosqueCache.list;
  const shown = mosqueFilter
    ? all.filter(m => String(m.name || '').toLowerCase().includes(mosqueFilter) || String(m.addr || '').toLowerCase().includes(mosqueFilter))
    : all;
  if (st) st.textContent = all.length
    ? (mosqueFilter ? shown.length + ' of ' + all.length + ' mosques matching “' + mosqueFilter + '”' : all.length + ' mosques near ' + (Loc.city || 'you') + ' (' + (mosqueUnit() === 'mi' ? 'miles' : 'kilometres') + ') — tap for directions')
    : 'No mosques found in this area — tap the refresh icon to try again';
  listEl.innerHTML = '';
  if (all.length && !shown.length) {
    const none = document.createElement('div');
    none.className = 'hint'; none.style.padding = '10px 0';
    none.textContent = 'No mosque matches this filter — clear the box to see all ' + all.length + '.';
    listEl.appendChild(none);
    return;
  }
  /* v2.3 FIX C: OUR computed line is now EXPLICITLY an estimate — it was
     shown as if it were the mosque's jamat time, and the user caught it
     being different from the mosque's website (it always will be: it is
     our calculation for the user's location, not that mosque's jamat). */
  const np = (() => { try { return nextPrayer(); } catch (e) { return null; } })();
  const npLine = np && !np.noLoc && !np.noTimes
    ? ('App estimate (not this mosque\'s jamat): next prayer ' + ((np.name === 'dhuhr' && new Date().getDay() === 5) ? "Jumu'ah" : P_META[np.name].name) + ' ' + fmtTime(np.at) + (np.tomorrow ? ' (tomorrow)' : ''))
    : '';
  /* v2.9 (user report: "it's showing 111 mosques but giving the list" —
     the count rendered, then the rows died): the pre-fetch path stored
     mosque entries whose distance lived in .d, but every row read .km —
     m.km.toFixed() threw on the FIRST row and the whole list went blank
     while the header happily said "111 mosques". Distance is now computed
     HERE for every row (whatever the cache carries), and each row renders
     inside its own try/catch: one weird OSM entry can never eat the
     whole list again. */
  shown.forEach(m => {
    /* v2.9: the whole row renders inside ONE try/catch — distance first
       (whatever the cache carries: .km, .d, or recomputed), then the row.
       A pre-fetched entry without .km used to throw on the very first
       m.km.toFixed() and blank the entire list ("111 mosques" header,
       zero rows). Now every row defends itself. */
    try {
    try { if (m.km == null || !isFinite(m.km)) m.km = haversineKm(Loc.lat, Loc.lon, +m.lat || 0, +m.lon || 0); } catch (e) { m.km = 0; }
    const d = document.createElement('div');
    d.className = 'mosque-item';
    let real = null;
    try { real = mosqueTimesLine(m); } catch (e) { real = null; }
    /* v1.1: OSM names come from the network — escaped before innerHTML */
    /* v3.2: + the mosque's own site when known (opens in the browser), and
       v2.3: the mosque's OWN jamat times when its site has them. */
    d.innerHTML = '<div class="m-ic">' + ICONS.mosque + '</div>' +
      '<div class="m-info"><div class="m-name">' + esc(m.name) + '</div>' +
      '<div class="m-sub">' + esc(m.addr || '') + '</div>' +
      (m.site ? '<div class="m-site" data-site="' + esc(m.site) + '">' + ICONS.link + ' ' + esc((m.site || '').replace(/^https?:\/\//, '').replace(/\/$/, '')) + ' — jamat times</div>' : '') +
      (real ? '<div class="m-next ' + real.cls + '">' + esc(real.line) + '</div>' : '') +
      (npLine && !real ? '<div class="m-next m-est">' + esc(npLine) + '</div>' : '') +
      '</div>' +
      '<div class="m-dist">' + fmtMosqueDist(m.km) + '</div>';
    const siteEl = d.querySelector('.m-site');
    if (siteEl) siteEl.onclick = ev => {
      ev.stopPropagation();
      /* external http(s) links are intercepted by the native layer and
         opened in the browser (the bridge WebView never navigates away) */
      /* v3.7.2 AUDIT FIX: OSM tags are community-edited — the site URL is
         re-validated here with the URL parser, and ONLY https/http opens.
         'noopener' so the opened page can never reach back into this one. */
      try {
        const u = new URL(siteEl.dataset.site, location.href);
        if (u.protocol === 'https:' || u.protocol === 'http:') window.open(u.href, '_blank', 'noopener,noreferrer');
        else toast('This mosque\u2019s website link is not valid');
      } catch (e) { toast('This mosque\u2019s website link is not valid'); }
    };
    d.onclick = () => {
      /* v3.3.1 FIX — "clicking a mosque shows a different name": the old
         intent carried the NAME, so Google Maps SEARCHED for it and showed
         whatever its own POI database calls that place. Now we hand the
         exact OSM coordinates: the pin drops precisely where the mosque is
         (Maps may show its own name for the same spot — the location is
         always exact). Our list name is confirmed in a toast. */
      toast('Opening ' + m.name + ' — pin at its exact location');
      const ok = Bridge.openMaps(m.name, m.lat, m.lon);
      if (!ok && !HAS_BRIDGE) window.open('https://www.google.com/maps/search/?api=1&query=' + m.lat + ',' + m.lon, '_blank', 'noopener');
    };
    listEl.appendChild(d);
    } catch (e) { /* one bad mosque never blanks the list */ }
  });
}
/* ============ theme ============ */
const THEMES = [
  /* V234-FIX (B40 — "these themes are making it hard for button text to
     be read… add 4 color actual themes and where everything is
     readable"): FOUR solid themes, each with a deep accent (c2) chosen
     so WHITE BUTTON TEXT passes contrast in every mode (4.4–7.1:1), and
     light pastels (d1/d2) that stay readable as TEXT on dark surfaces.
     The old ten are retired; their ids migrate below. The four KEPT ids
     are the ones the native side already knows (alert screen + adhan
     notification colors) — no native desync. */
  { id: 'emeraldglow', name: 'Emerald',  c1: '#0b3d2e', c2: '#0e8a4f', d1: '#4fe3a1', d2: '#8df0c6' },
  { id: 'oceanblue',   name: 'Ocean',    c1: '#0c2a66', c2: '#2563eb', d1: '#7db4ff', d2: '#b3d4ff' },
  { id: 'royalpurple', name: 'Purple',   c1: '#2a1055', c2: '#6d28d9', d1: '#a78bfa', d2: '#c4b5fd' },
  { id: 'sunsetgold',  name: 'Gold',     c1: '#4a2408', c2: '#b45309', d1: '#fbbf24', d2: '#fde68a' },
  /* V236-F10 ("add more themes — at least 6, good ones which won't make
     things difficult to read"): two more, same recipe — c2 deep enough
     for WHITE button text (Teal #0f766e ≈ 5.9:1, Rose #be123c ≈ 6.3:1)
     and d1/d2 pastels readable as text on dark surfaces. The native side
     only knows the first four ids (alert/adhan tinting) — unknown ids
     fall back to its default tint there; the app itself themes fully. */
  { id: 'deepsteal',   name: 'Teal',     c1: '#134e4a', c2: '#0f766e', d1: '#5eead4', d2: '#99f6e4' },
  { id: 'damaskrose',  name: 'Rose',     c1: '#4c0519', c2: '#be123c', d1: '#fda4af', d2: '#fecdd3' }
];
/* V234 (B40): migration — every retired theme id (the v2.23 ten and the
   older eight) lands on its nearest of the four, so an update never
   points at a missing swatch. */
const THEME_MIGRATE = {
  tealmint:'emeraldglow', forestlime:'emeraldglow', green:'emeraldglow', teal:'emeraldglow',
  skyindigo:'oceanblue', slate:'oceanblue', ocean:'oceanblue', indigo:'oceanblue',
  magentanova:'royalpurple', rosecrimson:'royalpurple', rose:'royalpurple', plum:'royalpurple',
  coralpeach:'sunsetgold', sand:'sunsetgold'
};
/* v1.2 (user report): in dark/AMOLED mode the accents were HARD-CODED to
   green, so only the header changed color — the whole app stayed green no
   matter the theme. Every accent now comes from the SAME chosen theme,
   lightened for dark backgrounds so it passes contrast on both. */
function themeAccents(th, mode) {
  if (mode === 'light') return { a: th.c2, b: th.c1 };
  return { a: th.d1 || lighten(th.c2, .28), b: th.d2 || lighten(th.c1, .22) };
}
function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * amt));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * amt));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * amt));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
function applyTheme() {
  /* v2.23: an OLD stored theme id migrates to its modern counterpart ONCE,
     here — every later lookup can trust the stored value. */
  try {
    const sid = Store.get('theme', 'royalpurple');
    if (THEME_MIGRATE[sid]) Store.set('theme', THEME_MIGRATE[sid]);
  } catch (e) {}
  const __tid = THEME_MIGRATE[Store.get('theme', 'royalpurple')] || Store.get('theme', 'royalpurple');
  const th = THEMES.find(t => t.id === __tid) || THEMES[0];
  let mode = Store.get('mode', 'light');
  /* v2.17 (sweep): a corrupted stored value used to become body.className
     verbatim — any stray string class. Whitelist the three real modes. */
  if (mode !== 'dark' && mode !== 'amoled') mode = 'light';
  document.body.className = mode === 'light' ? '' : mode;
  /* v2.16 (found in the sweep): the pre-paint script sets html.dark /
     html.amoled at boot; applyTheme never cleared them, so switching
     Dark -> Light left the html-scoped dark variables alive — the app
     stayed dark after the switch until a full restart. Mirror both
     places on every apply. */
  try {
    const root = document.documentElement;
    root.classList.remove('dark', 'amoled');
    if (mode === 'dark' || mode === 'amoled') root.classList.add(mode);
  } catch (e) {}
  /* v2.15 (user request): the glass/aurora system. Every theme now
     carries THREE hues — primary (sky1), gradient partner (sky2) and
     highlight (d1) — which drive the aurora mesh (mesh1..3), the glass
     tints and the heading color. data-accent mirrors it on <html> for
     CSS that prefers attribute selectors; the mode classes stay on body.
     Light/dark lives HERE in the theme group (the existing mode select),
     never as a second control. */
  try {
    const hi = th.d1 || lighten(th.c2, .28);
    const partner = th.c2;
    const root = document.documentElement;
    root.setAttribute('data-accent', th.id);
    root.style.setProperty('--mesh1', hexA(th.c1, mode === 'light' ? .26 : .20), 'important');
    root.style.setProperty('--mesh2', hexA(partner, mode === 'light' ? .22 : .18), 'important');
    root.style.setProperty('--mesh3', hexA(th.c1, mode === 'light' ? .18 : .30), 'important');
    root.style.setProperty('--glass-tint', hexA(hi, mode === 'light' ? .10 : .16), 'important');
    root.style.setProperty('--hi', hi, 'important');
  } catch (e) {}
  /* v2.15: mirror the theme id to the native pref every time it is
     applied — the alert screen and the adhan notification follow from
     THIS call (the old gap: nothing ever wrote the pref, so every alarm
     rendered the default green whatever the user picked). */
  try { Bridge.saveTheme(th.id); } catch (e) {}
  const acc = themeAccents(th, mode);   /* v1.2: accents follow the mode */
  /* v1.3: set on documentElement AND body with !important — the old
     body.dark CSS rules re-declared green and won the cascade. JS now
     owns every accent in every mode, everywhere. */
  [document.documentElement, document.body].forEach(el => {
    if (!el) return;
    el.style.setProperty('--sky1', th.c1, 'important');
    el.style.setProperty('--sky2', th.c2, 'important');
    el.style.setProperty('--accent', acc.a, 'important');
    el.style.setProperty('--accent2', acc.b, 'important');
    /* V234 (B40): the BUTTON accent — the theme's deep c2 in EVERY mode.
     Every filled button and gradient reads its background from THIS var
     and keeps white text: contrast 4.4–7.1:1 everywhere (the dark-mode
     pastel --accent stays reserved for TEXT and icons on dark surfaces). */
    el.style.setProperty('--accent-btn', th.c2, 'important');
    el.style.setProperty('--accent-soft', hexA(acc.a, mode === 'light' ? .14 : .18), 'important');
    /* v2.18 (user report: "themes did not change"): the page BACKGROUND and
       the card surfaces were fixed colors for every theme — in light mode a
       theme switch only moved the header, so it looked like nothing changed.
       The surfaces now carry a light wash of the theme's primary hue; dark
       and AMOLED keep their dark bases with a subtle theme tint. */
    if (mode === 'light') {
      el.style.setProperty('--bg', 'rgb(' + wash(th.c1, 244) + ')', 'important');
      el.style.setProperty('--card2', 'rgb(' + wash(th.c1, 248) + ')', 'important');
      el.style.setProperty('--line', 'rgb(' + wash(th.c1, 224) + ')', 'important');
      el.style.removeProperty('--card');   /* the CSS default returns */
    } else if (mode === 'dark') {
      el.style.setProperty('--bg', 'rgb(' + wash(th.c1, 18) + ')', 'important');
      el.style.setProperty('--card', 'rgb(' + wash(th.c1, 30) + ')', 'important');
      el.style.setProperty('--card2', 'rgb(' + wash(th.c1, 36) + ')', 'important');
      el.style.setProperty('--line', 'rgb(' + wash(th.c1, 46) + ')', 'important');
    } else {
      /* amoled: true black stays true black (its point) — only the line
         gets a whisper of the theme so cards stay separable. Every inline
         surface the dark branch may have set is reset here: without this,
         switching Dark -> AMOLED kept the dark washes and AMOLED was never
         black (found by the v2.18 regression suite). */
      el.style.setProperty('--bg', '#000000', 'important');
      el.style.removeProperty('--card');
      el.style.removeProperty('--card2');
      el.style.setProperty('--line', 'rgb(' + wash(th.c1, 46) + ')', 'important');
    }
  });
  /* v1.4 (user report): in dark mode the status bar was a LIGHT color —
     it must match the app. Light mode: the deep header color (sky1). Dark
     mode: the dark page surface. AMOLED: true black. The header gradient
     starts at sky1, so the bar blends into it seamlessly. */
  const topBg = mode === 'light' ? th.c1 : (mode === 'amoled' ? '#000000' : '#0e1512');
  const navBg = mode === 'light' ? '#ffffff' : (mode === 'amoled' ? '#000000' : '#17211c');
  Bridge.setChrome(topBg, navBg);
  window.dispatchEvent(new CustomEvent('noor:theme'));
}
/* v2.18: blend a theme hue into a near-white (light) or near-black (dark)
   surface — the "barely there" wash that makes every theme visibly own the
   page without hurting contrast. */
function wash(hex, target) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const k = target >= 128 ? 0.055 : 0.35;   /* light: subtle; dark: stronger */
  return Math.round(target + (r - target) * k) + ',' +
         Math.round(target + (g - target) * k) + ',' +
         Math.round(target + (b - target) * k);
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function buildThemeGrid() {
  const g = $('theme-grid'); if (!g) return;
  g.innerHTML = '';
  const curId = THEME_MIGRATE[Store.get('theme', 'royalpurple')] || Store.get('theme', 'royalpurple');
  THEMES.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-swatch' + (t.id === curId ? ' sel' : '');
    /* v2.28 (user request: "Multi-Color Swatch / Palette Card"): the card
       is now a real PALETTE — the accent color header (what the eye calls
       "the theme color") with the theme name inside it, and a row of
       color CHIPS below: base · accent · light highlight · soft tint.
       Each theme visibly carries its whole 4-color skin this way. */
    b.className = 'theme-swatch palette' + (t.id === curId ? ' sel' : '');
    b.title = t.name + ' — ' + t.c2 + ' · palette card';
    /* V32 — THE TICK LIVES INSIDE THE SMALL BOX (the user, four times:
     "when im choosing the color there is small box when i tick the arrow
     will be inside the box but because of the bug the tick is above the
     small box which is making it urgly"). The check glyph is now a CHILD
     OF the base-colour square itself (.sw-big, bottom-right of the band)
     — a vector inside the box, so it is physically impossible for it to
     render above the box. The square gets a white ring (it always had
     one) and the white check sits centred inside it. */
    b.innerHTML =
      '<span class="sw-top" style="background:' + t.c2 + '">' +
        '<span class="sw-name">' + esc(t.name) + '</span>' +
        '<span class="sw-big" style="background:' + t.c1 + '">' +
          (t.id === curId ? '<svg class="sw-tick" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6.5"/></svg>' : '') +
        '</span>' +
      '</span>' +
      '<span class="sw-chips">' +
        '<i style="background:' + t.c1 + '" title="base ' + t.c1 + '"></i>' +
        '<i style="background:' + t.c2 + '" title="accent ' + t.c2 + '"></i>' +
        '<i style="background:' + (t.d1 || t.c2) + '" title="highlight ' + (t.d1 || '') + '"></i>' +
        '<i style="background:' + (t.d2 || t.c1) + '" title="tint ' + (t.d2 || '') + '"></i>' +
      '</span>';
    b.onclick = () => {
      Store.set('theme', t.id);
      applyTheme();
      buildThemeGrid();
      toast(t.name + ' theme');
      /* v2.15: the alert screen + notification follow the theme NOW, not
         at the next app restart — push the id to the native side. */
      try { Bridge.saveTheme(t.id); } catch (e) {}
    };
    g.appendChild(b);
  });
  /* v2.15: the feel guide under the swatches (the design spec's table):
     every theme = three hues (primary + gradient partner + highlight). */
  const guide = $('theme-guide');
  if (guide) {
    const __tid = THEME_MIGRATE[Store.get('theme', 'royalpurple')] || Store.get('theme', 'royalpurple');
  const th = THEMES.find(t => t.id === __tid) || THEMES[0];
    guide.textContent = th.name + ' · primary ' + th.c1 + ' + partner ' + th.c2 + ' + highlight ' + (th.d1 || '') + ' — the same three hues drive the buttons, logo gradient, aurora and headings. Light/Dark/AMOLED lives inside the theme.';
  }
}

/* ============ v1.1: home-screen widgets ============ */
/* v3.0: exactly TWO widgets — the combined "Times & Quran" (next-prayer
   countdown + all 5 times + a Quran row with ‹ › and play/pause) and the
   "Quran Player". The old "Next Prayer" widget was REMOVED (user report:
   it was one of the two broken entries — its 6-column payload mapped onto
   5 rows, so Isha never showed and every time above it was shifted).
   The legacy 'next' key/toggle now drives the combined widget. */
const WIDGET_KINDS = [
  /* v3.2 (user request): the NAMAZ widget is back as its own provider —
     next prayer + countdown + all five times. */
  { kind: 'next', sel: 'widget-select',       key: 'widgetOn',      name: 'Namaz' },
  { kind: 'times', sel: 'widget-times-select',   key: 'widgetTimesOn', name: "Times & Quran" },
  { kind: 'quran', sel: 'widget-quran-select',   key: 'widgetQuranOn', name: 'Quran Player' }
];
function widgetOn(kind) {
  const w = WIDGET_KINDS.find(x => x.kind === kind);
  return w ? !!+Store.get(w.key, 0) : false;
}
function widgetAnyOn() { return WIDGET_KINDS.some(w => +Store.get(w.key, 0)); }
function setWidgetOn(w, on) {
  Store.set(w.key, on ? 1 : 0);
  Bridge.widgetSetKind(w.kind, on);
  if (on) {
    scheduleAllAlarms();     // pushes the payload + arms the transition alarm
    toast(w.name + ' widget on — its times update now');
  } else {
    toast(w.name + ' widget off — remove it from your home screen');
  }
  renderSettingsHub();
}
/* ============ settings wiring ============ */
/* v3.2 (user report 6: "in settings keep the voices for quran also —
   reciter and translation selection, and wherever they change it must
   change overall, no fuss"): the SAME Store keys the Quran page uses,
   mirrored here. Changing either place updates the store; the other
   surface re-reads it the moment it is shown (showPage hook), and the
   sub-labels always say the current truth. */
function initSettingsVoices() {
  /* v3.5: the explanation-voice summary is GONE with its row (the app
     never uses a picked Arabic TTS explanation voice). Only the
     learn-to-read teacher's name is mirrored into its row. */
  try {
    try { if (typeof learnPaintVoiceSub === 'function') learnPaintVoiceSub(); } catch (e) {}
  } catch (e) {}
  /* ---- reciter ---- */
  const rs = $('set-reciter-select');
  if (rs) {
    if (!rs.options.length) {
      /* v2.13.1: the SAME full list as the Quran page — three optgroups */
      const groups = {};
      allReciterOptions().forEach(o => { (groups[o.group] = groups[o.group] || []).push(o); });
      Object.keys(groups).forEach(g => {
        const og = document.createElement('optgroup');
        og.label = g;
        groups[g].forEach(o => {
          const el = document.createElement('option');
          el.value = o.value; el.textContent = o.label;
          og.appendChild(el);
        });
        rs.appendChild(og);
      });
    }
    let cur = migrateOldReciterValue();
    rs.value = cur;
    rs.onchange = () => {
      Store.set('quran.reciter', rs.value);
      /* mirror onto the Quran page's select if it exists */
      const q = $('q-reciter'); if (q) { q.value = rs.value; csSyncBtn(q); }
      /* v2.18 (parity fix): changing the reciter HERE while a stream sounds
         now moves the LIVE stream to the new reciter too — exactly like the
         Quran page's picker (before, the labels changed but the old
         reciter kept playing). */
      if (typeof tierState === 'object' && tierState) {
        try { playAyah(1, 'ar'); } catch (e) {}
      }
      try { quranUiSync(); pushWidgetPayload(); } catch (e) {}
      const r = { name: reciterValueName(rs.value) || (RECITERS.alafasy.name) };
      const sub = $('set-reciter-sub');
      if (sub) sub.textContent = (rs.value === 'alafasy' ? 'Default: ' : '') + r.name.replace(/^(Murattal|Qira'at) — /, '') + ' — used for Quran, verse of the day & duas';
    };
    const r0n = reciterValueName(cur) || RECITERS.alafasy.name;
    const subr = $('set-reciter-sub');
    if (subr) subr.textContent = r0n.replace(/^(Murattal|Qira'at) — /, '') + ' — used for Quran, verse of the day & duas';
  }
  /* ---- listen mode (Arabic only / Arabic + translation voice) ---- */
  const ms = $('set-mode-select');
  if (ms) {
    if (!ms.options.length) {
      Object.entries(LISTEN_MODES).forEach(([k, m]) => {
        const o = document.createElement('option');
        o.value = k; o.textContent = m.name;
        ms.appendChild(o);
      });
    }
    let curm = Store.get('quran.mode', 'ar');
    if (!LISTEN_MODES[curm]) curm = 'ar';
    ms.value = curm;
    ms.onchange = () => {
      Store.set('quran.mode', ms.value);
      Store.set('quran.modeChosen', 1);   /* a user choice beats the location default */
      const q = $('q-mode'); if (q) { q.value = ms.value; csSyncBtn(q); }
      /* v2.27: same rule as the Quran page's own picker — switching the
         translation voice stops whatever recitation is running (the fs:
         stream included), so the new voice is what plays next */
      try { if (typeof tierState !== 'undefined' && tierState) tierStop(); } catch (e) {}
      try { stopQuranAudio(); } catch (e) {}
      try { quranUiSync(); pushWidgetPayload(); } catch (e) {}
      const sub = $('set-mode-sub');
      if (sub) sub.textContent = LISTEN_MODES[ms.value].name + (LISTEN_MODES[ms.value].tr ? ' — this voice also reads hadith & duas' : ' — hadith & duas read in the reading translation');
    };
    const subm = $('set-mode-sub');
    if (subm) subm.textContent = LISTEN_MODES[curm].name + (LISTEN_MODES[curm].tr ? ' — this voice also reads hadith & duas' : ' — hadith & duas read in the reading translation');
  }
  /* ---- reading translation ---- */
  const ts = $('set-trans-select');
  if (ts) {
    /* v2.15: the full catalog here too (same groups as the Quran page). */
    try {
      const saved = migrateTranslationKey(Store.get('quran.trans', 'en'));
      fillTranslationSelect(ts);
      ts.value = Object.prototype.hasOwnProperty.call(TRANSLATIONS, saved) ? saved : 'en';
      Store.set('quran.trans', ts.value);
      csSyncBtn(ts);   /* v2.16: same staleness on the settings select */
    } catch (e) {}
    ts.value = Store.get('quran.trans', 'en');
    ts.onchange = () => {
      Store.set('quran.trans', ts.value);
      Store.set('quran.transChosen', 1);   /* v2.11: a real user choice — the migration never touches it */
      const q = $('q-trans'); if (q) { q.value = ts.value; csSyncBtn(q); }
      try { renderSurah(); quranUiSync(); } catch (e) {}
      const name = ts.value === 'off' ? 'No translation — Arabic only' :
        ((TRANSLATIONS[ts.value] || {}).name || 'English') + (ts.value === 'ur' ? ' — duas & hadith read in Urdu' : '');
      const sub = $('set-trans-sub');
      if (sub) sub.textContent = name;
    };
    const tk = Store.get('quran.trans', 'en');
    const subtn = $('set-trans-sub');
    if (subtn) subtn.textContent = tk === 'off' ? 'No translation — Arabic only' :
      ((TRANSLATIONS[tk] || {}).name || 'English') + (tk === 'ur' ? ' — duas & hadith read in Urdu' : '');
  }
}

/* v2.18: re-sync the Settings sub-page pickers from the store — the page can
   be opened at ANY time, long after initSettings() ran at boot. */
function syncSettingsPickers() {
  /* reciter */
  const rs = $('set-reciter-select');
  if (rs) {
    let cur = Store.get('quran.reciter', 'alafasy');
    if (!reciterValueValid(cur)) cur = migrateOldReciterValue();
    if (cur && String(rs.value) !== String(cur)) { rs.value = cur; }
    try { csSyncBtn(rs); } catch (e) {}
    const sub = $('set-reciter-sub');
    if (sub) {
      const nm = reciterValueName(cur || 'alafasy') || RECITERS.alafasy.name;
      sub.textContent = (cur === 'alafasy' ? 'Default: ' : '') + nm.replace(/^(Murattal|Qira'at) — /, '') + ' — used for Quran, verse of the day & duas';
    }
  }
  /* listen mode */
  const ms = $('set-mode-select');
  if (ms) {
    let curm = Store.get('quran.mode', 'ar');
    if (!LISTEN_MODES[curm]) curm = 'ar';
    if (String(ms.value) !== String(curm)) { ms.value = curm; }
    try { csSyncBtn(ms); } catch (e) {}
    const subm = $('set-mode-sub');
    if (subm) subm.textContent = LISTEN_MODES[curm].name + (LISTEN_MODES[curm].tr ? ' — this voice also reads hadith & duas' : ' — Arabic recitation only');
  }
  /* reading translation */
  const ts = $('set-trans-select');
  if (ts) {
    let curT = migrateTranslationKey(Store.get('quran.trans', 'en'));
    if (!Object.prototype.hasOwnProperty.call(TRANSLATIONS, curT)) curT = 'en';
    if (String(ts.value) !== String(curT)) { ts.value = curT; }
    try { csSyncBtn(ts); } catch (e) {}
    const subtn = $('set-trans-sub');
    if (subtn) {
      const name = curT === 'off' ? 'No translation — Arabic only' :
        ((TRANSLATIONS[curT] || {}).name || 'English') + (curT === 'ur' ? ' — duas & hadith read in Urdu' : '');
      subtn.textContent = name;
    }
  }
}

/* ============ v3.8.0 AUDIT (U33): method change PREVIEW ============
   The picker no longer applies the method on scroll — it shows what
   today's Fajr and Isha become under the new method, with Apply / Keep.
   A user fasting on MWL times can see exactly what ISNA costs before
   committing. Nothing is stored until Apply. */
function hideMethodPreview() {
  const box = $('method-preview');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
  const ms2 = $('method-select');
  if (ms2) ms2.value = Store.get('method', 'MWL');
}
function applyMethod(key) {
  const ms2 = $('method-select');
  Store.set('method.touched', 1);            /* v3.7.2: the user owns this choice now */
  Store.set('method', key);
  if (ms2) ms2.value = key;
  const sub = $('method-sub'); if (sub && ms2 && ms2.selectedOptions[0]) sub.textContent = ms2.selectedOptions[0].textContent;
  const mb = $('method-badge'); if (mb) mb.textContent = METHODS[key].name;
  hideMethodPreview();
  renderAll(); scheduleAllAlarms(); renderHlCard(); renderSettingsHub();
  toast('Calculation method: ' + METHODS[key].name);
}
function showMethodPreview(current, chosen) {
  const box = $('method-preview');
  if (!box) { applyMethod(chosen); return; }   /* no box in this build → old behaviour */
  let line = 'Switch from ' + METHODS[current].name + ' to ' + METHODS[chosen].name + '.';
  if (locIsSet()) {
    try {
      const a = prayerTimesForDate(new Date(), Loc.lat, Loc.lon, current, Store.get('asr', 'standard'), hlEffective());
      const b = prayerTimesForDate(new Date(), Loc.lat, Loc.lon, chosen, Store.get('asr', 'standard'), hlEffective());
      if (a && b) line = 'Today under ' + METHODS[chosen].name + ': Fajr ' + fmtTime(a.fajr) + ' → ' + fmtTime(b.fajr) +
        ' · Isha ' + fmtTime(a.isha) + ' → ' + fmtTime(b.isha) + '.';
    } catch (e) {}
  } else {
    line += ' Set your location to see how today\u2019s times would change.';
  }
  box.innerHTML = '<div class="hint" style="margin:0 0 10px">' + esc(line) + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" class="btn-small" id="mp-keep" style="flex:1;margin:0">Keep ' + esc(METHODS[current].name) + '</button>' +
      '<button type="button" class="btn-small" id="mp-apply" style="flex:1;margin:0;background:var(--accent);color:#fff">Switch to ' + esc(METHODS[chosen].name) + '</button>' +
    '</div>';
  box.style.display = '';
  const ap = $('mp-apply'); if (ap) ap.onclick = () => applyMethod(chosen);
  const kp = $('mp-keep'); if (kp) kp.onclick = () => { hideMethodPreview(); };
}

function initSettings() {  const ms = $('method-select');
  Object.entries(METHODS).forEach(([k, M]) => {
    const o = document.createElement('option'); o.value = k;
    /* v3.7.2 AUDIT FIX: angles in plain language right in the picker —
       "MWL" alone says nothing about which twilight angles are used */
    const angles = M.isha90 ? ' (Fajr ' + M.fajr + '°, Isha = Maghrib + 90 min)'
      : ' (Fajr ' + M.fajr + '°, Isha ' + M.isha + '°)';
    o.textContent = M.name + angles;
    ms.appendChild(o);
  });
  ms.value = Store.get('method', 'MWL');
  /* v3.8.0 AUDIT FIX (U33): changing the calculation method PREVIEWS what
     today's Fajr and Isha become BEFORE anything is applied — the old flow
     silently shifted fasting times the moment a picker scrolled. */
  ms.onchange = () => {
    const chosen = ms.value, current = Store.get('method', 'MWL');
    if (chosen === current) { hideMethodPreview(); return; }
    showMethodPreview(current, chosen);
  };
  const as = $('asr-select');
  if (as) {
    as.value = Store.get('asr', 'standard');
    as.onchange = e => {
      Store.set('asr', e.target.value);
      const asub = $('asr-sub'); if (asub) asub.textContent = e.target.selectedOptions[0].textContent;
      renderAll(); scheduleAllAlarms(); renderHlCard(); renderSettingsHub();
    };
    const asub0 = $('asr-sub'); if (asub0 && as.selectedOptions[0]) asub0.textContent = as.selectedOptions[0].textContent;
  }
  /* v1.1: the high-latitude rule is automatic — the old manual hl-select is
     gone; renderHlCard() explains the rule that is in force instead. */
  const md = $('mode-select');
  if (md) { md.value = Store.get('mode', 'light'); md.onchange = e => { Store.set('mode', e.target.value); applyTheme(); renderSettingsHub(); }; }
  const rs = $('remind-select');
  if (rs) {
    rs.value = String(Store.get('remind', 0));
    rs.onchange = e => { Store.set('remind', +e.target.value); $('remind-sub').textContent = e.target.selectedOptions[0].textContent; scheduleAllAlarms(); };
    $('remind-sub').textContent = rs.selectedOptions[0].textContent;
  }
  /* v2.23: the DHIKR reminder select — default OFF; every change re-runs
     scheduleAllAlarms, which writes the dh plan for the native engine. */
  const ds = $('dhikr-select');
  if (ds) {
    ds.value = String(+Store.get('dhikr.remind', 0));
    ds.onchange = e => {
      Store.set('dhikr.remind', +e.target.value);
      $('dhikr-sub').textContent = e.target.selectedOptions[0].textContent;
      scheduleAllAlarms();
    };
    $('dhikr-sub').textContent = ds.selectedOptions[0].textContent;
  }
  const bs = $('bayan-select');
  if (bs) {
    bs.value = String(Store.get('bayan', 0));
    bs.onchange = e => { Store.set('bayan', +e.target.value); $('bayan-sub').textContent = e.target.selectedOptions[0].textContent; scheduleAllAlarms(); };
    /* v3.3.3: split rows — the timing sub shows WHEN, the lecture sub shows WHAT */
    $('bayan-sub').textContent = bs.selectedOptions[0].textContent;
  }
  const bayanAudioSub = $('bayan-audio-sub');
  if (bayanAudioSub) bayanAudioSub.textContent = (BAYANS.find(b => b.key === bayanKey()) || {}).name || 'Importance of Salah';
  $('method-sub').textContent = METHODS[Store.get('method', 'MWL')].name;
  /* v3.8.0 (U3): the badge says the method in PLAIN WORDS — "MWL" meant
     nothing to a new user. It is a button now; it opens Prayer times. */
  const mb0 = $('method-badge'); if (mb0) mb0.textContent = METHODS[Store.get('method', 'MWL')].name;
  $('adhan-sub').textContent = adhanName(adhanKey());
  /* v1.2: Settings hub search box */
  const hs = $('hub-search');
  if (hs) hs.oninput = () => settingsSearchFilter(hs.value);
  /* v3.2 (user reports 4+5+6): the Voices group — the SAME Store keys the
     Quran page uses (quran.reciter / quran.mode / quran.trans), so both
     places stay in sync automatically: change here → the Quran page's
     selects follow on their next sync; change there → these selects
     re-read the store every time the settings page is opened. */
  initSettingsVoices();
  /* v1.2: the daily cards' Listen buttons.
     v1.4: both are SPLIT buttons — the ▾ part picks with/without the
     translation voice (the shared listen mode). */
  on('verse-play', () => playDailyCard('verse'));
  on('sheet-close', closeSheet);
  on('sheet-veil', closeSheet);
  on('btn-adhan', openAdhanSheet);
  /* v3.8.0 AUDIT (U3/U4): "MWL" and "Manage alarms in Settings" were text
     you couldn't act on — both are buttons now and open the exact panel. */
  on('method-badge', () => showPage('settings-times'));
  on('btn-manage-alarms', () => showPage('settings-alarms'));
  /* v3.5 (user request: "if we are not using arabic voices explanation
     voices thing remove that thing"): the explanation-voice picker row
     and its handler are GONE — the Quran voices (real reciters) are the
     only voices the app uses. */
  /* v2.23: the LEARN-TO-READ voices — the SAME picker + store as the Learn
     page (one choice, both places show the same name). */
  on('btn-learnvoice', function () { try { learnVoiceSheet(); } catch (e) { toast('Open the Learn-to-read page to pick the teaching voice'); } });
  on('btn-bayan', openBayanSheet);
  on('btn-open-alarms', openAlarmsSheet);
  on('btn-prohibited-info', openProhibitedInfo);
  on('btn-city', openCitySheet);
  /* v3.3.1 FIX — "testing the alarm plays no sound": the test button used
     to call showAlarm(), which is VISUAL-ONLY since audio moved to the
     native layer, so the test appeared silent. It now fires the REAL
     native alarm path: full adhan on the ALARM stream + the animated
     overlay, exactly what a prayer-time alarm does. Dismiss stops it. */
  /* v3.3.7: test mode — real native adhan + overlay marked TEST, with
     Snooze / Turn-off hidden so the test can never schedule or disable a
     real alarm. (It used to show "It is time for Fajr" at 2 pm, snooze
     booked a real alarm in 10 minutes, and turn-off muted real Fajr.) */
  /* v2.0 (user request): the test alarm IS the next real alarm — if it
     is Asr time now, tapping Test shows exactly how the upcoming Maghrib
     alarm will look and sound, with a small TEST tag above. Native: the
     real full-screen preview launches with the same audio. Browser: the
     in-app banner renders the same content. */
  /* v2.1 (user report: "1st popup is hit… 2nd popup is perfect — why no
     snooze and mute today? I want the REAL alarm in the test"): the Test
     button now launches ONLY the real full-screen alarm. The old code also
     rendered the in-app overlay behind the native screen — the user had to
     dismiss TWO popups. The native side (v2.1) shows the complete real
     alarm — Stop, Snooze 10 min (really re-rings in 10 min), Turn off
     today — with just a small TEST tag, so the test IS the real alarm,
     exactly what appears when the time comes. Browser fallback (no
     bridge): the in-app banner with ALL THREE buttons. */
  on('btn-test-alarm', () => {
    const key = adhanKey();
    const np = nextPrayer();
    const pr = np && !np.noLoc ? np.name : 'maghrib';
    const name = P_META[pr] ? P_META[pr].name : 'Maghrib';
    const label = 'TEST · next prayer: ' + name;
    const d = new Date();
    const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const played = Bridge.testAdhan(key + '|' + pr + '|' + label);
    if (!played) {
      /* v3.8.1 (the "test plays no sound" web bug): the browser fallback
         used to render the banner ONLY — audio on the web belongs to
         pwa.js's player, which the test never called, so the test looked
         silent and users concluded alarms were broken. The test now
         plays the REAL adhan file the real alarm will play. */
      showAlarm(name, t, key, false, true, label);
      try { if (window.__playWebAdhan) window.__playWebAdhan(key); } catch (e) {}
      toast('Test — this is how the real ' + name + ' alarm will look and sound');
    }
  });
  on('btn-loc-refresh', () => { closeSheet(); openLocationSheet(); });
  /* v1.1: the Qibla page's "Update location" — the SAME Location sheet as
     the header pin (GPS or city), never a dead button */
  on('btn-q-loc-refresh', () => openLocationSheet());
  /* v3.3.10: themed reset modal — NO raw confirm() popup (off-theme, and
     the old reset did not clear the native side). The modal wipes
     everything: web storage, native prefs, every alarm, caches. */
  on('btn-reset', openResetModal);
  /* v3.7.2: the backup buttons (Settings → Data & storage) */
  on('btn-export-data', () => { try { exportAllData(); } catch (e) { toast('Could not export'); } });
  const impBtn = $('btn-import-data'), impFile = $('import-file');
  if (impBtn && impFile) {
    impBtn.onclick = () => impFile.click();
    impFile.onchange = () => { if (impFile.files && impFile.files[0]) importAllData(impFile.files[0]); impFile.value = ''; };
  }
  renderAlarmHonesty();
  /* v3.3.10: the mosque list/map toggle */
  const mv = $('btn-mosque-view');
  if (mv) mv.onclick = toggleMosqueView;
  /* v3.8.0 AUDIT (U67): km ⇄ mi on the Mosques page — remembered. */
  const mu = $('mosque-unit-btn');
  if (mu) {
    mu.textContent = mosqueUnit();
    mu.onclick = () => {
      Store.set('mosque.unit', mosqueUnit() === 'km' ? 'mi' : 'km');
      mu.textContent = mosqueUnit();
      renderMosques();
      toast('Distances in ' + (mosqueUnit() === 'km' ? 'kilometres' : 'miles'));
    };
  }
  /* v1.1: filter box above the mosque list (a long list was scroll-only) */
  const mf = $('mosque-filter');
  if (mf) mf.oninput = () => { mosqueFilter = mf.value.trim().toLowerCase(); renderMosques(); };
  /* v3.4.0 → v1.1: the Friday banner — "Khutbah" opens the picker, the ▶ /
     ⏸ button plays or pauses what is kept ready, ■ stops it. */
  on('btn-khutbah', openKhutbahSheetPicker);
  on('kh-toggle', khToggle);
  /* v1.4: kh-stop removed — ONE toggle button (icon flips ▶/⏸). */
  on('btn-khutbah-settings', openKhutbahSheetPicker);
  /* v2.13.1: reciters + translations live IN the existing lists now;
     only the language sheet stays a sheet. */
  on('set-lang-open', openLanguageSheet);
  on('row-lang', openLanguageSheet);
  /* v3.3.10: background playback toggle (Opera-style). Default ON: the
     Quran keeps playing minimized/screen-off. OFF: pause on minimize. */
  const bg = $('q-bg-select');
  if (bg) {
    bg.value = backgroundPlaybackOn() ? '1' : '0';
    bg.onchange = e => {
      Store.set('quran.bg', +e.target.value);
      const sub = $('q-bg-sub'); if (sub) sub.textContent = +e.target.value ? 'Keeps the player playing while minimized & screen off' : 'Pauses when you minimize the app';
      toast(+e.target.value ? 'Background playback on' : 'Background playback off');
      renderSettingsHub();
    };
    const sub = $('q-bg-sub'); if (sub) sub.textContent = backgroundPlaybackOn() ? 'Keeps the player playing while minimized & screen off' : 'Pauses when you minimize the app';
  }
  /* v3.5.0 → v1.1: the home-screen widget gates — default OFF (the native
     receivers stay disabled: nothing in the launcher's picker, zero
     alarms). ON: the bridge enables that widget, the payload is pushed and
     ONE exact alarm arms at the next prayer transition. */
  WIDGET_KINDS.forEach(w => {
    const s = $(w.sel); if (!s) return;
    s.value = +Store.get(w.key, 0) ? '1' : '0';
    s.onchange = e => setWidgetOn(w, +e.target.value === 1);
  });
  checkPermStatusRows();
  khutbahSubUpdate();
  /* v3.8.0 (U42/P5): the Data page opens with the real last-backup line
     and the storage/persistence state, never a blind warning. */
  updateBackupLine();
  updateStorageLine();
  on('btn-locate', openLocationSheet);
  on('btn-sync', () => { toast('Refreshing…'); mosqueCache.ts = 0; scheduleAllAlarms(); renderAll(); if (currentPage === 'mosques') loadMosques(); });
  // v3.2.2 final: on Fridays the "another" buttons rotate inside the Friday pool
  const fridayToday = new Date().getDay() === 5;
  if (fridayToday && window.FRIDAY_POOL) {
    on('verse-next', () => { const v = window.FRIDAY_POOL.verses || []; setFridayVerse(v[Math.floor(Math.random() * v.length)]); });
    on('hadith-next', () => { const h = window.FRIDAY_POOL.hadiths || []; setHadith(h[Math.floor(Math.random() * h.length)]); });
  } else {
    on('verse-next', () => { const v = window.VERSE_POOL || []; setVerse(v[Math.floor(Math.random() * v.length)]); });
    on('hadith-next', () => { const h = window.HADITH_POOL || []; setHadith(h[Math.floor(Math.random() * h.length)]); });
  }
  updateAlarmsOnSub();
  renderHlCard();
  initSettingsHub();
  renderSettingsHub();
  khutbahBarUpdate();
}
/* v1.1: Settings is a HUB — every category row opens its own page, each
   sub-page has a back button, and the hub rows carry a live one-line
   summary of what is inside. */
function initSettingsHub() {
  document.querySelectorAll('.hubrow[data-sub]').forEach(row => {
    const open = () => showPage('settings-' + row.dataset.sub);
    row.onclick = open;
    row.setAttribute('role', 'button'); row.setAttribute('tabindex', '0');
    row.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
  document.querySelectorAll('[data-back="settings"]').forEach(b => { b.onclick = () => showPage('settings'); });
  document.querySelectorAll('[data-back="fullquran"]').forEach(b => { b.onclick = () => showPage('fullquran'); });   /* V241-D8: Learn to Read → the reader */
}
/* v1.2: Settings search — filters the hub rows + a hidden-keyword list */
const SETTINGS_KEYWORDS = {
  'row-alarms': 'alarm adhan azan sound ring mute snooze jumuah friday reminder bayan lecture test volume notification',
  'row-times': 'method calculation mwl makkah karachi isna asr hanafi standard high latitude midnight seventh twilight fajr isha',
  'row-audio': 'voice reciter translation audio sound background play narration listen quran playback teacher',
  'row-location': 'location city gps detect change coordinates latitude longitude qibla',
  'row-appearance': 'theme color dark light amoled emerald ocean rosewood mode font',
  'row-widgets': 'widget home screen next prayer times quran player',
  'row-data': 'data storage download ramadan timetable pdf cache factory reset offline quran background',
  'row-zakat': 'zakat nisab hawl calculator 2.5 gold silver charity fitr ramadan calendar wealth due anniversary',
  'row-battery': 'battery usage optimization alarms scheduled opens reliability',
  'row-about': 'about version terms privacy credits legal contact'
};
function settingsSearchFilter(q) {
  q = (q || '').trim().toLowerCase();
  const rows = document.querySelectorAll('#page-settings .set-row[data-hub-row]');
  let shown = 0;
  rows.forEach(r => {
    const id = r.id;
    const kw = SETTINGS_KEYWORDS[id] || '';
    const title = (r.querySelector('.s-title') || {}).textContent || '';
    const sub = (r.querySelector('.s-sub') || {}).textContent || '';
    const hit = !q || (title + ' ' + sub + ' ' + kw).toLowerCase().includes(q);
    r.style.display = hit ? '' : 'none';
    if (hit) shown++;
  });
  const none = $('hub-search-none');
  if (none) none.style.display = shown ? 'none' : '';
}
function renderSettingsHub() {
  try {
    const put = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };
    /* v3.8.0 (F26): on the WEB, a blocked notification permission is the
       silent alarm-killer — the hub line says so instead of promising
       "5 of 5 on" that can never ring. */
    let webNotifOff = false;
    try { if (!HAS_BRIDGE && typeof Notification !== 'undefined' && Notification.permission === 'denied') webNotifOff = true; } catch (e) {}
    put('hub-alarms-sub', countAlarmPrayers() + ' of 5 alarms on · ' + adhanName(adhanKey()).split(' (')[0] + (webNotifOff ? ' · browser notifications blocked' : ''));
    /* v3.7.2 AUDIT FIX: name the ACTIVE choices in plain language — the old
       line said "Asr standard · high-latitude rule automatic", which reads
       as if Hanafi were non-standard and hid which HL rule is actually in
       force. */
    put('hub-times-sub', METHODS[Store.get('method', 'MWL')].name +
      ' · Asr ' + (Store.get('asr', 'standard') === 'hanafi' ? 'Hanafi (shadow factor 2)' : 'majority (shadow factor 1)') +
      ' · ' + HL_RULE_NAMES[hlEffective()] + ' rule for high latitudes · times rounded to the nearest minute');
    put('hub-location-sub', locIsSet() ? ((Loc.city || 'your area') + ' (' + Loc.lat.toFixed(2) + ', ' + Loc.lon.toFixed(2) + ')') : 'not set — tap to choose');
    /* v3.8.0 AUDIT (F4/U37): a manually picked city in another time zone
       is the classic wrong-times trap — the Location row and the note under
       it say which clock the times follow. */
    const tzn = $('loc-tz-note');
    if (tzn) {
      let devTz = '';
      try { devTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      if (locIsSet() && Loc.tz && devTz && devTz !== Loc.tz) {
        const pretty = z => z.split('/').pop().replace(/_/g, ' ');
        tzn.textContent = Loc.city + ' follows the ' + pretty(Loc.tz) + ' time zone, but times are always shown in YOUR phone\u2019s clock (' + pretty(devTz) + '). To see ' + Loc.city + '\u2019s local times, set your phone\u2019s time zone to ' + pretty(Loc.tz) + '.';
      } else {
        tzn.textContent = 'Times are shown in your phone\u2019s clock and calendar. If you pick a city in a different time zone, the app tells you here.';
      }
    }
    const __tid = THEME_MIGRATE[Store.get('theme', 'royalpurple')] || Store.get('theme', 'royalpurple');
  const th = THEMES.find(t => t.id === __tid) || THEMES[0];
    const md = Store.get('mode', 'light');
    put('hub-appearance-sub', th.name + ' · ' + (md === 'light' ? 'Light' : md === 'dark' ? 'Dark' : 'AMOLED black'));
    const onW = WIDGET_KINDS.filter(w => widgetOn(w.kind)).map(w => w.name);
    put('hub-widgets-sub', onW.length ? onW.join(' · ') : 'none turned on');
    /* v3.8.0 AUDIT (IA): background play moved OUT of Data & storage —
     the data line is backup/reset only, plus the last backup date so the
     warning carries a fact instead of a nag. */
    const lastBk = Store.get('backup.last', null);
    put('hub-data-sub', 'Backup, import & reset' + (lastBk && lastBk.t ? ' · last backup ' + new Date(lastBk.t).toLocaleDateString([], { day: 'numeric', month: 'short' }) : ''));
    /* v3.8.0 (U30): the NEW Voices & playback row — the actual chosen
       reciter, the spoken translation, and the background-play state. */
    try {
      const recN = (reciterValueName(migrateOldReciterValue()) || '').replace(/^(Murattal|Qira'at) — /, '') || 'Alafasy';
      const modeN = (LISTEN_MODES[Store.get('quran.mode', 'ar_en')] || { name: 'Arabic, then English translation' }).name;
      put('hub-audio-sub', recN + ' · ' + modeN + ' · background play ' + (backgroundPlaybackOn() ? 'on' : 'off'));
    } catch (e) { put('hub-audio-sub', 'Reciter, translation voice, background play'); }
    /* v1.6: the zakat hub line — a live countdown when a hawl date is saved */
    const hawlSaved = Store.get('zakat.hawl', '');
    if (hawlSaved) {
      const ms = Date.parse(hawlSaved);
      if (!isNaN(ms)) {
        const days = Math.ceil((ms + 354 * 86400000 - Date.now()) / 86400000);
        put('hub-zakat-sub', days > 0 ? 'Hawl completes in ' + days + ' day' + (days === 1 ? '' : 's') : 'Zakat due — hawl complete');
      }
    } else {
      put('hub-zakat-sub', 'Nisab · hawl date · 2.5% calculator');
    }
    put('hub-battery-sub', 'battery use · alarms scheduled · app opens');
    put('hub-about-sub', 'version ' + appVersion() + ' · Terms · Privacy · Credits');
    /* v2.13: the current app language on the hub + the settings row */
    const ln = APP_LANGS[appLang()] || APP_LANGS.en;
    put('hub-lang-sub', ln.name);
    const ls = $('set-lang-sub');
    if (ls) ls.textContent = ln.name;
  } catch (e) {}
}
/* ============ navigation ============ */
let currentPage = 'home';
/* v1.1: sub-pages (settings-*, legal, ramadan) highlight their parent tab
   and get their own header title. */
function pageTitle(p) {
  const pg = $('page-' + p); if (!pg) return '';
  /* v3.5: sawify keeps the ﷺ honorific crisp in the bold header title */
  if (pg.dataset.title) return sawify(esc(pg.dataset.title));
  const t = pg.querySelector('.sub-title');
  if (t) return sawify(esc(t.textContent)) + ' <span class="h-sub">settings</span>';
  return esc(p.charAt(0).toUpperCase() + p.slice(1));
}
/* v2.11 (UX-angle find): the SYSTEM back button had no page navigation —
   Android Back on Quran/Mosques/Settings KILLED the app instead of
   returning Home. showPage keeps a small history stack (still maintained
   for diagnostics); since V231 the back UX itself lives in
   handleBackPress() below — ANY page → Home, Home → double-press exit. */
let pageHistory = [];
/* V231-FIX (B15 — "when I click back it exits the app wherever I am"):
   decompiled from the shipped APK: MainActivity.dispatchKeyEvent intercepts
   KEYCODE_BACK-DOWN, evaluates (window.noorBack ? window.noorBack() :
   false) and ONLY the result callback $8 keeps the app alive — "false" or
   "null" cascades superDispatchBackPressed (synthetic DOWN+UP pairs that
   re-enter this same path) and ends in finish(). The old noorBack popped
   the page-history and returned false whenever the stack was empty — the
   user's EVERYWHERE-EXIT: from Home (empty stack) one press finished the
   activity, no toast, no second-chance. The double-back-to-exit UX lived
   in onAndroidBack, which the dispatchKeyEvent path NEVER called (only
   Activity.onBackPressed does — and that one is starved because the key
   is consumed). noorBack now RUNS that full UX itself and ALWAYS returns
   true: the native layer is never allowed to finish; the only exit is
   the deliberate double-press below, which calls Bridge.exitApp() ->
   finish() itself. If the WebView's JS is ever dead, evaluateJavascript
   reports null and the native fallback still finishes — the safety net
   stays intact. */
let backTap = 0;          /* the 2.2 s exit window arm */
let __backDownAt = 0;     /* the last REAL hardware press */
function handleBackPress() {
  if ($('alarm-overlay').classList.contains('show')) { hideAlarm(); return; }
  if (document.querySelector('.kh-menu.open')) { khCloseMenus(); return; }   // an open language menu closes first
  if ($('sheet').classList.contains('show')) { closeSheet(); return; }
  /* the back chain of the sub-pages — legal → where it was opened,
     settings-* → Settings, ramadan → Home */
  if (currentPage === 'legal') { showPage(legalFrom); return; }
  if (currentPage.indexOf('settings-') === 0) { showPage('settings'); return; }
  if (currentPage === 'ramadan') { showPage('home'); return; }
  if (currentPage !== 'home') { showPage('home'); return; }
  const now = Date.now();
  if (now - backTap < 2200) { Bridge.exitApp(); return; }
  backTap = now;
  toast('Press back again to exit');
}
window.noorBack = function () {
  /* THE hardware press (KEYCODE_BACK-DOWN via the native interception).
     A 250 ms swallow kills the synthetic-event cascade: one real press
     re-enters here several times within milliseconds and must act ONCE
     (a human double-press is far slower). */
  const t = Date.now();
  if (t - __backDownAt < 250) return true;
  __backDownAt = t;
  try { handleBackPress(); } catch (e) {}
  return true;   /* ALWAYS handled — the native layer never finishes */
};
window.onAndroidBack = function () {
  /* the echo path: Activity.onBackPressed (the KEY-UP the dispatch
     interception lets through) evaluates this — the press was JUST
     handled by noorBack, so a call within 400 ms of it is that echo and
     is ignored (the echo trails its press by ~100 ms; a HUMAN double-
     press is ≥ 400 ms apart and must survive — 900 ms here would have
     eaten fast double-taps, caught by the V230-11 regression). In a
     plain browser (the Escape key) noorBack never ran — handle it. */
  const t = Date.now();
  if (t - __backDownAt < 400) return;
  __backDownAt = t;
  try { handleBackPress(); } catch (e) {}
};
function showPage(p, fromBack) {
  try { document.querySelector('#app > header').classList.remove('hide'); } catch (e) {}
  if (!fromBack && typeof currentPage !== 'undefined' && currentPage !== p) {
    pageHistory.push(currentPage);
    if (pageHistory.length > 12) pageHistory.shift();
  }
  /* v2.2 FIX 2 (user report: "when im leaving the zakat page or pressing
     x why it is still playing"): the zakat verse's Listen button plays
     through the shared TTS chain, but leaving the page never stopped it
     — the verse kept reading aloud over the next page. A page change
     ENDS the reference/daily-card readings: they belong to the page the
     user just left. (The hadith SHEET already stopped on its X; this is
     the page-leave half of the same rule.) */
  if (typeof currentPage !== 'undefined' && currentPage !== p) {
    try { refStop(); } catch (e) {}          // the zakat verse / ref popups
    try { stopDailyAudio(); } catch (e) {}   // the daily verse/hadith cards
  }
  /* v2.26 (user report: "full quran settings are mixed into my settings
     page"): a bottom sheet left open does NOT belong to the page being
     opened — close it on EVERY page change (the reader's Reading settings,
     the khutbah picker, the voice picker — all of them). This is why the
     reader's sheet appeared over other pages. */
  try {
    if (document.querySelector('#sheet.show, #sheet-veil.show')) closeSheet();
  } catch (e) {}
  document.querySelectorAll('.page').forEach(pg => pg.classList.remove('active'));
  const pg = $('page-' + p); if (pg) pg.classList.add('active');
  /* V36: while the mushaf reader is the active page the bottom nav
     hides and the reading surface takes the freed space (the reader
     carries its own back arrow in the strip). Any other page restores
     the nav immediately. */
  document.body.classList.toggle('fq-reading', p === 'fullquran');
  /* v2.48: the nav's fifth button is MORE now (Settings lives inside it),
     so every settings-* page AND every extra page highlights More; the
     reader keeps highlighting Quran. */
  const underMore = ['more','install','names','hadith','seerah','quiz','lessons','hifz','iqamah','qada','tahajjud','guides','adhkar','library','timelines','seasons','rakat','science','inventions','demo'];
  const tab = (p.indexOf('settings') === 0 || underMore.indexOf(p) >= 0) ? 'more'
    : (p === 'ramadan' ? 'home' : (p === 'tajweed' ? 'quran' : (p === 'fullquran' ? 'quran' : (p === 'learn' ? 'quran' : p))));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.page === tab));
  currentPage = p;
  const hdr = $('hdr-title');
  const map = {
    home: 'Muslim Prayers <span class="h-sub">prayer times &amp; Quran</span>',
    qibla: 'Qibla <span class="h-sub">direction to Makkah</span>',
    quran: 'Quran <span class="h-sub">read &amp; listen</span>',
    tasbih: 'Tasbih <span class="h-sub">digital prayer beads</span>',
    duas: 'Duas <span class="h-sub">prophets · companions · meanings</span>',
    learn: 'Learn to Read <span class="h-sub">the Quran, step by step</span>',
    mosques: 'Mosques <span class="h-sub">nearby prayer halls</span>',
    fullquran: 'Full Quran <span class="h-sub">the 604-page mushaf</span>',
    settings: 'Settings <span class="h-sub">make it yours</span>'
  };
  if (hdr) hdr.innerHTML = map[p] || pageTitle(p);
  /* V36: the header pill's height changes with the title (long titles
     wrap on big system fonts) — re-measure so every page's padding
     follows the REAL pill, never an assumption. */
  try { if (window.__measureHdr) { window.__measureHdr(); setTimeout(window.__measureHdr, 120); } } catch (e) {}
  if (p === 'qibla') {
    /* v3.2.3 hard rule: Qibla is rendered ONLY with a real saved location.
       No location → no bearing, no dial needle, no number — the page asks
       for the location instead. Never a Makkah-default direction. */
    if (!locIsSet()) {
      qiblaBearing = null; compassHeading = 0;
      updateQiblaUI(null);
      buildQiblaSVG();          // v3.3.3: dial renders (no needle) + the status asks for location
      openLocationSheet();
    } else {
      if (qiblaBearing == null) qiblaBearing = qiblaBearingCalc(Loc.lat, Loc.lon);
      initCompass(); redrawCompass();
      startSunTimer();          // v3.3.3: refresh the sun verifier once a minute while here
    }
  }
  else { Bridge.stopCompass(); stopSunTimer(); }   // leaving the Qibla page → release the sensor + timer
  if (p === 'mosques') loadMosques();
  if (p === 'quran') { renderSurah(); try { initVerseTools(); } catch (e) {} }
  /* v2.20: the new pages paint their CURRENT state on entry — counts,
     duas and the learn grid — and the tajweed colors re-apply to the
     freshly rendered surah text when the switch is on. */
  if (p === 'tasbih') { try { tasbihInit(); } catch (e) {} }
  if (p === 'duas') { try { duasInit(); } catch (e) {} }
  if (p === 'learn') { try { learnInit(); } catch (e) {} }
  if (p === 'fullquran') { try { fqInit(); } catch (e) {} }   /* v2.22: the mushaf reader */
  /* v2.48: the More hub + the extra sections render their current state on
     entry (extras.js owns them — guarded, so the app still boots whole
     even if the module is somehow absent) */
  if (p === 'more') { try { moreInit(); } catch (e) {} }
  if (p === 'install') { try { installInit(); } catch (e) {} }
  if (p === 'tajweed') { try { tajweedPageInit(); } catch (e) {} }
  if (p === 'names') { try { namesInit(); } catch (e) {} }
  if (p === 'hadith') { try { hadithInit(); } catch (e) {} }
  if (p === 'seerah') { try { seerahInit(); } catch (e) {} }
  if (p === 'quiz') { try { quizInit(); } catch (e) {} }
  if (p === 'lessons') { try { lessonsInit(); } catch (e) {} }
  if (p === 'hifz') { try { hifzInit(); } catch (e) {} }
  if (p === 'iqamah') { try { iqamahInit(); } catch (e) {} }
  if (p === 'qada') { try { qadaInit(); } catch (e) {} }
  /* V36: the new sections — the Rakat guide, Quran & science, the
     inventions and the feature demo */
  if (p === 'rakat') { try { rakatInit(); } catch (e) {} }
  if (p === 'science') { try { scienceInit(); } catch (e) {} }
  if (p === 'inventions') { try { inventionsInit(); } catch (e) {} }
  if (p === 'demo') { try { demoInit(); } catch (e) {} }
  if (p === 'tahajjud') { try { tahajjudInit(); } catch (e) {} }
  /* v3.0: the new sections render their current state on entry (each
     module guards itself — the app still boots whole if one is absent) */
  if (p === 'guides') { try { guidesInit(); } catch (e) {} }
  if (p === 'adhkar') { try { adhkarInit(); } catch (e) {} }
  if (p === 'library') { try { libInit(); } catch (e) {} }
  if (p === 'timelines') { try { timelinesInit(); } catch (e) {} }
  if (p === 'seasons') { try { seasonsInit(); } catch (e) {} }
  /* v3.0: the festival banner (Ramadan / Eid / Arafah) paints on Home */
  if (p === 'home') { try { seasonHomePaint(); } catch (e) {} }
  /* v2.20: tajweed colors re-apply ONLY when the stored toggle is on.
     v2.25: ONE shared flag — the reader (fq.tajweed == quran.tajweed)
     and this listening page can never disagree again; both repaint on
     entry from the same key. */
  if (p === 'quran') { try { if (Store.get('quran.tajweed', false)) applyTajweed($('quran-body')); } catch (e) {} }
  /* v1.1: page-entry hooks — every page shows its CURRENT state the moment
     it opens, stale search results and menus never survive a page change */
  if (p === 'settings') renderSettingsHub();
  if (p === 'settings-times') renderHlCard();
  if (p === 'settings-battery') renderBattery();
  if (p === 'settings-alarms') { try { checkPermStatusRows(); khutbahSubUpdate(); } catch (e) {} }
  /* v2.18 (user report: "changing the translation voice on the Quran page
     still shows the previous name in Settings"): initSettings built these
     selects ONCE at boot — anything changed later (reciter, listen mode,
     reading translation) never reached the Settings labels. syncSettingsPickers()
     re-reads the store and refreshes the buttons + sub-lines EVERY time the
     sub-page opens. */
  if (p === 'settings-alarms') { try { syncSettingsPickers(); } catch (e) {} }
  /* v3.2: the voices group re-reads the store every time the page opens —
     a change made on the QURAN page is reflected here without a restart. */
  if (p === 'settings-alarms') { try { initSettingsVoices(); } catch (e) {} }
  if (p === 'settings-about') renderLegalMeta();
  if (p === 'settings-zakat') renderZakatPage();
  renderQiblaRefreshCard();   // decides itself: shown on the Qibla page only, and never carries over to another page
  if (p !== 'quran') clearQuranSearch();
  khCloseMenus();
  try { quranMiniSync(); } catch (e) {}   // v3.3.3: pill shows/hides on page switch
  const pages = $('pages'); if (pages) pages.scrollTop = 0;
}
function initNav() {
  document.querySelectorAll('nav button').forEach(b => { b.onclick = () => showPage(b.dataset.page); });
  /* v3.0: the glance display — the lock-screen-style next-prayer screen
     (the hero button and the Settings → widgets one open the same thing) */
  const gg = $('btn-glance'); if (gg) gg.onclick = () => { try { glanceOpen(); } catch (e) {} };
  const gg2 = $('btn-glance-2'); if (gg2) gg2.onclick = () => { try { glanceOpen(); } catch (e) {} };
  /* v2.21: the home TILES open tasbih & duas (nav stays the original five);
     the mosques button on the events card keeps its v2.20 home. */
  /* V241-D3/D4: the tasbih/dua tiles moved to the bottom nav bar; the Home
     quick tiles under the Next Prayer widget carry Qibla + Mosques now. */
  const tq = $('tile-qibla-quick'); if (tq) tq.onclick = () => showPage('qibla');
  const tm = $('tile-mosques-quick'); if (tm) tm.onclick = () => showPage('mosques');
  try { quickTileSync(); } catch (e) {}
  /* v2.22: the Full Quran tile on the Quran page + the reader's back.
     v2.23: Learn-to-Read now lives INSIDE the reader (fq-learn). */
  const tf = $('tile-fullquran'); if (tf) tf.onclick = () => showPage('fullquran');
  const fb = $('fq-back'); if (fb) fb.onclick = () => showPage('quran');
  const fl = $('fq-learn'); if (fl) fl.onclick = () => showPage('learn');
  const mh = $('btn-mosques-home');
  if (mh) mh.onclick = () => showPage('mosques');
  /* v1.4 (user report: "when I click the muslim prayers name on home
     page I should be on main home page"): the header title is a HOME
     button — one tap from ANY page returns to the main home page. */
  const hd = $('hdr-title');
  if (hd) {
    hd.style.cursor = 'pointer';
    hd.onclick = () => { if (currentPage !== 'home') showPage('home'); };
  }
}
/* V231-FIX (B15): this whole block moved UP next to window.noorBack —
   one place, one logic, called by the native DOWN path (noorBack) and
   the echo/browser path (onAndroidBack). The old duplicate declarations
   of backTap/onAndroidBack are gone. */
window.onkeydown = function (e) {
  if (e.key === 'Escape' || e.which === 27) { window.onAndroidBack(); return false; }
};

/* ============ v3.3.10 → v1.1: khutbah player (Friday) ============ */
/* sermons.islamic.network (the Islamic Network family, same org as our
   Quran audio CDN) publishes every UAE Awqaf Friday khutbah as mp3 in
   Arabic, English and Urdu on cdn.islamic.network. The JSON API is fetched
   fresh with a saved-list fallback, exactly like the mosque list.
   v1.1: every mp3 language is kept (plus any the API adds later); the
   player is NATIVE (foreground service + notification, so it keeps playing
   in the background) with an HTML5 fallback in a plain browser; one
   khutbah is "kept ready" TOGETHER WITH its language (Arabic by default). */
/* v2.22: the Arabic-script font table (filled by initQuran; the reader
   reads it early — declared here so it is never undefined). */
var QURAN_FONTS = {
  amiri:           { css: "'AmiriQuran','Amiri',serif",           name: 'Amiri Quran' },
  qpchafs:         { css: "'QPCHafs','AmiriQuran',serif",         name: 'QPC Hafs (Madani)' },
  digitalkhatt:    { css: "'DigitalKhatt','AmiriQuran',serif",    name: 'Digital Khatt (Old Madina)' },
  kfgqpcnastaleeq: { css: "'KFGQPCNastaleeq','AmiriQuran',serif", name: 'KFGQPC Nastaleeq' },
  indopaknastaleeq:{ css: "'IndoPakNastaleeq','AmiriQuran',serif", name: 'IndoPak Nastaleeq' },
  amiri_plain:     { css: "'Amiri','AmiriQuran',serif",            name: 'Amiri (simple)' }
};
const KHUTBAH_API = 'https://sermons.islamic.network/api/uae-awqaf/';
const KH_LANGS = {
  ar: { name: 'العربية', en: 'Arabic' },
  en: { name: 'English', en: 'English' },
  ur: { name: 'اردو', en: 'Urdu' },
  fr: { name: 'Français', en: 'French' },
  tr: { name: 'Türkçe', en: 'Turkish' }
};
let khutbahCache = { ts: 0, list: [] };
let khutbahAudio = null;
/* the live player state (native or HTML5) */
let khState = { on: false, playing: false, title: '', lang: '', url: '', native: false, pos: 0, dur: 0 };
/* v1.2: true only for the one closeSheet() that follows 'Keep ready' */
let khKeepOnClose = false;
function khLangName(code) { return (KH_LANGS[code] && KH_LANGS[code].en) || String(code || '').toUpperCase(); }
function khLangLabel(code) { return (KH_LANGS[code] && KH_LANGS[code].name) || String(code || '').toUpperCase(); }
/* which mp3 languages a khutbah has — v1.1 list entries carry {mp3, langs};
   a v1.0 saved choice / saved list only has ar/en/ur fields */
function khLangsOf(k) {
  if (k && k.mp3 && typeof k.mp3 === 'object') return Object.keys(k.mp3).filter(l => k.mp3[l]);
  return ['ar', 'en', 'ur'].filter(l => k && typeof k[l] === 'string' && /^https?:\/\//.test(k[l]));
}
function khUrlOf(k, lang) {
  if (!k || !lang) return null;
  if (k.mp3 && typeof k.mp3[lang] === 'string') return k.mp3[lang];
  if (typeof k[lang] === 'string' && /^https?:\/\//.test(k[lang])) return k[lang];
  return null;
}
function khDefaultLang(k) {
  const langs = khLangsOf(k);
  return langs.includes('ar') ? 'ar' : (langs[0] || null);
}
/* V34 (user report: "i cannot see friday khudbahs"): the khutbah API
   (sermons.islamic.network) sends NO Access-Control-Allow-Origin header —
   a browser fetch() from ANY origin (the github.io site, the APK's
   file:// webview) is CORS-blocked, so the list NEVER loaded and the
   picker showed "needs internet" even online. Three-layer fix:
   1. APK: the native http bridge (Bridge.fetchSite — plain Java HTTP,
      no CORS) reads the live list;
   2. site: the web fetch still tries (works the day the API adds CORS);
   3. BOTH: khutbahs.js ships a bundled snapshot inside the app — the
      Friday khutbahs are ALWAYS visible, even fully offline. The live
      list refreshes the snapshot whenever it CAN be read. */
function khFetchJson(url) {
  return new Promise(resolve => {
    let settled = false;
    const done = v => { if (!settled) { settled = true; resolve(v); } };
    /* 1. the native bridge — the APK path (no CORS in plain Java) */
    if (HAS_BRIDGE && typeof Bridge !== 'undefined' && Bridge.fetchSite) {
      try {
        Bridge.fetchSite(url, 'kh').then(res => {
          if (res && res.ok && res.html) {
            try { done(JSON.parse(res.html)); return; } catch (e) {}
          }
          done(null);
        }).catch(() => done(null));
        setTimeout(() => done(null), 20000);
        return;
      } catch (e) { /* fall through to the web fetch */ }
    }
    /* 2. the web fetch — the site path (CORS-permitting) */
    try {
      fetch(url).then(r => r.ok ? r.json() : null).then(j => done(j)).catch(() => done(null));
      setTimeout(() => done(null), 15000);
    } catch (e) { done(null); }
  });
}
function khNormalize(months, res) {
  /* the API shape → the app's khutbah rows (same mapping as always) */
  if (!Array.isArray(months)) return;
  months.forEach(m => (m.sermons || []).forEach(s => {
    const mp3 = {};
    (s.editions || []).forEach(e => {
      if (e && e.format === 'mp3' && e.language && typeof e.url === 'string' && /^https?:\/\//.test(e.url)) {
        const l = String(e.language).toLowerCase().slice(0, 2);
        if (!mp3[l]) mp3[l] = e.url;
      }
    });
    const langs = Object.keys(mp3);
    if (langs.length) {
      res.push({
        title: String(s.title || 'Khutbah'),
        date: (s.date && s.date.iso8601 || '').slice(0, 10),
        mp3, langs,
        ar: mp3.ar || null, en: mp3.en || null, ur: mp3.ur || null
      });
    }
  }));
}
async function loadKhutbahs() {
  const now = Date.now();
  if (khutbahCache.list.length && now - khutbahCache.ts < 3600000) return khutbahCache.list;
  const res = [];
  let networkOK = false;
  /* read the SAVED list up front: an offline fetch must not overwrite it
     with an empty one before the fallback needs it (found by the harness
     test — this is a real offline-user bug) */
  const savedList = (() => {
    try {
      const j = JSON.parse(localStorage.getItem('noor.khutbahs.v1') || 'null');
      if (j && Array.isArray(j.list) && j.list.length) return j.list;
    } catch (e) {}
    return null;
  })();
  const snapshotList = (() => {
    try {
      const l = window.KHUTBAH_SNAPSHOT;
      if (Array.isArray(l) && l.length) return l;
    } catch (e) {}
    return null;
  })();
  const savedFallback = () => {
    /* V34: the bundled snapshot ranks BEHIND a live-fetched/saved list
       (fresher) but AHEAD of an empty result — khutbahs ALWAYS show */
    if (savedList) {
      khutbahCache = { ts: now, list: savedList };   // ts NOW: don't re-fail every call
      return savedList;
    }
    if (snapshotList) {
      khutbahCache = { ts: now, list: snapshotList };
      return snapshotList;
    }
    return null;
  };
  try {
    const y = new Date().getFullYear();
    /* this year's months so far (and last year as a fallback pool).
       v3.3.10 fix: a failed year-fetch must mark the network as down (the
       old per-year try/catch silently returned an empty list instead of
       falling back to the SAVED list — offline users lost their khutbahs). */
    for (const yy of [y, y - 1]) {
      try {
        const months = await khFetchJson(KHUTBAH_API + yy + '/friday.json');
        if (!months) continue;
        networkOK = true;
        khNormalize(months, res);
      } catch (e) { /* that year failed — keep going */ }
      if (res.length >= 30 && yy === y) break;   /* v1.0: a deeper pool — 30+ from this year */
    }
    /* newest first, keep the 48 most recent */
    res.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    khutbahCache = { ts: now, list: res.slice(0, 48) };
    /* only PERSIST a non-empty fetched list — never clobber the saved
       khutbahs with an empty result */
    if (khutbahCache.list.length) {
      try {
        localStorage.setItem('noor.khutbahs.v1', JSON.stringify(khutbahCache));
      } catch (e) {}
    }
  } catch (e) { /* fall through to the saved list */ }
  if (!networkOK || !khutbahCache.list.length) {
    const saved = savedFallback();
    if (saved) return saved;
  }
  return khutbahCache.list;
}
function stopKhutbahAudio() {
  /* V231-FIX (B20 root cause — the row stuck on 'Listen' while the
     khutbah kept playing): stamp the stop the moment it is sent, so the
     NEXT playKhutbah arms the one-shot rattle immunity (the stale
     'stopped' push of THIS teardown then can no longer wipe the fresh
     state — it used to, because this direct Bridge.streamStop never
     stamped __lastStreamStopSentAt, unlike the stopStream helper).
     V234-FIX (B37 — "the listen button is not doing play or pause
     NOTHINGGGGG but still playing"): the streamStop used to be sent only
     when khState.native was set — but the exact failure the user hit is
     the state having been RESET (a stale 'stopped' push, a cold rebuild)
     while the service stream was still LIVE: khState.native was false,
     the stop was skipped, the audio kept sounding, and every Listen tap
     started a new stream ON TOP of the old one. The stop now goes out
     UNCONDITIONALLY whenever the bridge exists — stopping an idle
     service is a no-op, and a live one ALWAYS dies. */
  if (HAS_BRIDGE) {
    try { Bridge.streamStop(); } catch (e) {}
    try { window.__lastStreamStopSentAt = Date.now(); } catch (e) {}
  }
  if (khutbahAudio) {
    const a = khutbahAudio; khutbahAudio = null;
    try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {}
  }
  khState = { on: false, playing: false, title: '', lang: '', url: '', native: false, pos: 0, dur: 0 };
  /* V239-B4 (aggressive-battery find): the fresh-start shield must not
     outlive the khutbah it protects. Any INTENTIONAL end of the khutbah
     clears the stamp — otherwise a Quran recitation started within
     2.5 s of the khutbah's start had its state pushes swallowed by the
     V238-B3 guard and the pill never came up for it. */
  window.__khStartStamp = 0;
  try { renderJumuah(); } catch (e) {}   /* v1.2: banner follows the player state */
  khutbahUiSync();
}
function fmtDur(sec) {
  sec = Math.max(0, Math.round(+sec || 0));
  const m = Math.floor(sec / 60), s = sec % 60;
  return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}
/* play one khutbah in one language (Arabic unless asked otherwise) */
function playKhutbah(k, lang, from) {
  if (!k) return;
  const l = (lang && khUrlOf(k, lang)) ? lang : khDefaultLang(k);
  const url = khUrlOf(k, l);
  if (!url) { toast('No audio for this khutbah — pick another'); return; }
  /* v2.10: ONE player everywhere — a khutbah stops the recitation AND
     every other source (previews, bayan, duas, readings), not just the
     Quran. */
  stopAllAudio('khutbah');
  khState = { on: true, playing: true, title: k.title || 'Khutbah', lang: l, url, native: false, pos: 0, dur: 0, lastPushAt: Date.now(), from: from || 'sheet' };   /* V239-B5: the clock starts at START so a stream that never pushes once heals too; V240-C1 'from' marks whether THIS khutbah was born as a sheet preview or from the Friday banner */
  /* V230-FIX (B7): if this start REPLACED a live native stream (our
     stopAllAudio just sent a streamStop), the old stream's 'stopped'
     push can still arrive AFTER this start and must not wipe this fresh
     state — arm the ONE-SHOT rattle immunity. A start that replaced
     nothing arms nothing: every real stop resets immediately. */
  if ((window.__lastStreamStopSentAt || 0) > (window.__khStartStamp || 0)) khState.__rattleImmuneOnce = true;
  window.__khStartStamp = Date.now();
  /* v2.20 (user report: "if I'm listening to one and if I click other it
     will play but button won't show play, I have to click twice"): the
     old stream's service teardown pushes ONE final 'stopped' state AFTER
     the new stream starts (the service clears itself on khutbahDone).
     That stale push wiped the NEW khState and the rows fell back to
     "Listen" while the new khutbah kept playing — the exact double-tap
     bug. v2.21: the guard window now covers the WHOLE teardown window
     (2.5 s — the v2.19-proven duration) so BOTH the stale state push and
     the old khutbahDone rattle are ignored; a real stop/end arrives later
     and clears as before. */
  khState.suppressStopUntil = Date.now() + 2500;
  renderJumuah();          /* v1.2: a playing khutbah shows the banner strip on any day */
  if (Bridge.streamStart(url, khState.title, khLangName(l) + ' · UAE Awqaf khutbah')) {
    khState.native = true;
    khutbahUiSync();
    return;
  }
  /* browser fallback: HTML5 audio */
  if (khutbahAudio) { const old = khutbahAudio; khutbahAudio = null; try { old.pause(); } catch (e) {} }
  const a = new Audio(url);
  khutbahAudio = a;
  a.onplay = () => { if (khState.on && khutbahAudio === a) { khState.playing = true; khutbahBarUpdate(); quranMiniSync(); } };
  a.onpause = () => { if (khState.on && khutbahAudio === a) { khState.playing = false; khutbahBarUpdate(); quranMiniSync(); } };
  a.onended = () => { if (khutbahAudio === a) stopKhutbahAudio(); };
  a.ontimeupdate = () => { if (khState.on && khutbahAudio === a) { khState.pos = a.currentTime || 0; khState.dur = a.duration || 0; khutbahBarUpdate(); } };
  a.onerror = () => { if (khState.on && khutbahAudio === a) { stopKhutbahAudio(); toast('Could not stream this khutbah — check your connection'); } };
  try { a.play().catch(() => { if (khState.on && khutbahAudio === a) { khState.playing = false; khutbahBarUpdate(); quranMiniSync(); } }); } catch (e) {}
  khutbahUiSync();
}
/* the native player's state pushes (after every transport change + once a
   second while playing) */
window.khutbahState = function (st) {
  try {
    /* V233-FIX (B32 — "if anything is playing and I closed the app then
       the player should be there so I can pause and will know what is
       playing"): when the WebView is rebuilt while the native service
       still streams (the app reopened with the foreground service alive
       in the background), this push lands with the state COLD — and the
       old guard simply DROPPED it: the khutbah kept sounding with NO
       player anywhere, no pause, no title. The session is now rebuilt
       from the push itself (pos/dur/playing) plus the live-session
       record quranMiniSync persists at every play (title/lang/url).
       The record MUST exist — a play left it behind and nothing cleared
       it — which also makes stray late pushes after a real stop harmless
       (the record is null then, so nothing resurrects). */
    if (!(typeof khState === 'object' && khState.on) && st && !st.stopped && st.playing) {
      let rec = null;
      try { rec = (typeof Store !== 'undefined') ? Store.get('noor.live', null) : null; } catch (e2) {}
      if (rec && rec.t === 'kh') {
        khState = { on: true, playing: true, native: true,
                    title: rec.title || '', lang: rec.lang || 'ar',
                    url: rec.url || '', pos: +st.pos || 0, dur: +st.dur || 0 };
        try { renderJumuah(); } catch (e2) {}
        khutbahUiSync();
        return;
      }
      if (rec && rec.t === 'tier') {
        /* a full-surah recitation was live: rebuild its session so the
           tier routing below owns the ticks and the pill labels right */
        tierState = { on: true, playing: true, kind: rec.kind || 'fs', id: rec.id || '',
                      surah: rec.surah || 1, url: rec.url || '', native: true,
                      suppressStopUntil: Date.now() + 1200 };
      }
    }
    /* v2.13: a TIER recitation rides the same STREAM pushes — when it is
       the live stream (no khutbah is on), route the state to it. */
    if (typeof tierState === 'object' && tierState && !(typeof khState === 'object' && khState.on)) {
      /* v2.16: same stop-race guard as window.tierState — the service's
         stopPlayback() clears itself AFTER khutbahDone; the just-advanced
         stream must survive that push. */
      if (st && st.stopped) {
        if (tierState.suppressStopUntil && Date.now() < tierState.suppressStopUntil) return;
        tierStop();
        return;
      }
      if (st) { tierState.playing = !!st.playing; quranMiniSync(); }
      return;
    }
    if (!khState.on || !st) return;
    if (st.stopped) {
      /* v2.20: a 'stopped' push right after a fresh start is the OLD
         stream's death rattle (the switch race the user reported) —
         ignore it; only a real stop of THIS khutbah clears the state. */
      if (khState.suppressStopUntil && Date.now() < khState.suppressStopUntil) return;
      khState = { on: false, playing: false, title: '', lang: '', url: '', native: false, pos: 0, dur: 0 };
      window.__khStartStamp = 0;   /* V239-B4: intentional end → disarm the shield */
  try { renderJumuah(); } catch (e) {}   /* v1.2: banner follows the player state */
      khutbahUiSync();
      return;
    }
    /* V239-B5 (heartbeat): every live push stamps the clock — a native
       khutbah that claims to be PLAYING but has not pushed for 6 s is a
       dead stream (an externally-killed service, a stop the fresh-start
       window had to swallow) and the watchdog below heals it. */
    if (khState && khState.on) khState.lastPushAt = Date.now();
    /* v2.13.1 (freeze fix): the service pushes state EVERY SECOND. The
       v2.13 code ran the full sync (banner re-render + pill + rows) on
       every tick — that is 60 full re-renders a minute. The heavy sync
       now runs ONLY when the playing flag actually changes; the per-tick
       update is the light bar text alone (position/duration). */
    const wasPlaying = khState.playing;
    khState.playing = !!st.playing;
    khState.pos = +st.pos || 0; khState.dur = +st.dur || 0;
    if (wasPlaying !== khState.playing) khutbahUiSync();
    else khutbahBarUpdate();
  } catch (e) {}
};
/* V239-B5 (the S13 audit find — aggressive battery): a REAL external
   stop (the adhan preempting, the system killing the service) can land
   inside the 2.5 s fresh-start window where the V238-B3 fix must
   swallow stops — the khutbah state then claims 'playing' over a dead
   stream until the next push that never comes. The service pushes
   khutbahState EVERY SECOND while it streams, so PLAYING + native +
   silent for 6 s can only mean the stream is gone. The watchdog heals
   exactly that: reset the state, repaint the rows/banner, disarm the
   shield. A PAUSED khutbah is exempt (a paused service may or may not
   tick) — its dead-resume case is already covered by khToggle's
   re-request guard. */
setInterval(() => {
  try {
    if (typeof khState === 'object' && khState.on && khState.native && khState.playing &&
        khState.lastPushAt && (Date.now() - khState.lastPushAt) > 6000) {
      khState = { on: false, playing: false, title: '', lang: '', url: '', native: false, pos: 0, dur: 0 };
      window.__khStartStamp = 0;
      try { renderJumuah(); } catch (e2) {}
      try { khutbahUiSync(); } catch (e2) {}
    }
  } catch (e) {}
}, 2000);
window.khutbahError = function (msg) {
  try { toast(msg || 'Could not stream this khutbah — check your connection'); } catch (e) {}
  if (khState.on && khState.native) stopKhutbahAudio();
};
/* v2.12: the native player pushes this when a khutbah stream ENDS by
   itself. Without it khState stayed "on" forever — the banner strip and
   the mini pill stayed stuck on a khutbah that had long finished. */
window.khutbahDone = function () {
  try {
    /* v2.16 (user report: "reciters stopping after one surah" — still
       true ON THE PHONE): the service pushes khutbahDone at the natural
       end of a full-surah stream. v2.15 only advanced the BROWSER path
       (window.tierDone); this device path still stopped dead. It now
       advances through the SAME window.tierDone — next surah, same
       reciter, all the way to 114. */
    if (typeof tierState === 'object' && tierState && !(typeof khState === 'object' && khState.on)) {
      window.tierDone();
      return;
    }
    /* v2.21 (user report: "I can't even listen to khutbah, the Listen
       button is not even working"): on a khutbah SWITCH the service first
       tears the OLD stream down — khutbahDone fires AFTER the new khutbah
       is already live and used to STOP the fresh one (the tap played for
       a moment or not at all, and the button looked dead). The same
       TIME-BOXED guard that v2.19 proved for full-surah recitations: a
       khutbahDone landing inside 2.5 s of this khutbah's start is the old
       stream's death rattle — ignore it. A real natural end arrives long
       after the window and still stops cleanly. */
    if (khState.on && khState.suppressStopUntil && Date.now() < khState.suppressStopUntil) return;
    if (khState.on) stopKhutbahAudio();
  } catch (e) {}
};
function khToggle() {
  if (!khState.on) { playChosenKhutbah(); return; }
  /* v2.22 (user report: the settings Listen brick): the old blanket
     stopAllAudio('khutbah') also pushed a native ttsStop + stream teardown
     at the moment the stream was being toggled — on the device the stop
     raced the start and killed the fresh khutbah. Resuming now reclaims
     only the OTHER sources (quran/tier/preview/net/tts-card) WITHOUT
     touching the khutbah's own transport, which Bridge.streamToggle /
     the audio element handle right below. */
  try {
    if (Preview && Preview.key) { Preview.stop(true); }
    if (NetPreview.audio) { NetPreview.stop(true); }
    if (TtsCard.playing) { TtsCard.stop(); try { ttsStop(); } catch (e) {} }
    if (typeof tierState === 'object' && tierState) { try { tierStop(); } catch (e) {} }
    stopQuranAudio();
    stopBayan();
  } catch (e) {}
  if (khState.native) {
    /* V229-FIX (audit find F3b, ported from the v2.22 line): the
       optimistic playing flip assumed the service is alive because
       khState says so — but khState can be stale if a stop push was
       missed (backgrounded WebView, a racing stop). After asking for a
       toggle, if the optimistic flip says "playing" but no state push
       confirms within a beat, re-request a fresh stream — the khutbah
       replays instead of sitting silent. */
    if (Bridge.streamToggle()) {
      khState.playing = !khState.playing;
      khutbahUiSync();
      if (khState.playing && khState.url) {
        clearTimeout(khToggle._guard);
        khToggle._guard = setTimeout(() => {
          if (typeof khState === 'object' && khState.on && khState.native && !khState.pos && !khState.dur) {
            try {
              Bridge.streamStart(khState.url, khState.title, khLangName(khState.lang) + ' · UAE Awqaf khutbah');
              khState.playing = true;
              khutbahUiSync();
            } catch (e) {}
          }
        }, 1400);
      }
    }
    return;
  }
  if (khutbahAudio) {
    try { if (khutbahAudio.paused) khutbahAudio.play().catch(() => {}); else khutbahAudio.pause(); } catch (e) {}
  }
}
/* the Friday banner's player strip */
function khutbahBarUpdate() {
  const bar = $('khutbah-bar'); if (!bar) return;
  const tg = $('kh-toggle'), ttl = $('khutbah-bar-title'), st = $('khutbah-bar-state');
  const chosen = khutbahChoice();
  const live = khState.on;
  const title = live ? khState.title : (chosen ? chosen.title : '');
  const lang = live ? khState.lang : (chosen ? (chosen.lang || khDefaultLang(chosen) || 'ar') : null);
  if (ttl) ttl.textContent = title || 'Khutbah for Jumu\'ah';
  if (tg) {
    /* v1.4 (user report): ONE button, ICON ONLY, flipping ▶/⏸ — the
       old strip had a play/pause button AND a separate stop button. */
    const playing = live && khState.playing;
    tg.innerHTML = playing ? ICONS.pause : ICONS.play;
    tg.setAttribute('aria-label', playing ? 'Pause the khutbah' : (live ? 'Resume the khutbah' : 'Play the khutbah'));
  }
  if (st) {
    if (live) {
      st.textContent = (khState.playing ? 'Playing' : 'Paused') + ' · ' + khLangName(khState.lang) +
        (khState.dur ? ' · ' + fmtDur(khState.pos) + ' / ' + fmtDur(khState.dur) : '');
    } else if (chosen) {
      st.textContent = 'Ready in ' + khLangName(lang) + ' — plays Friday, or tap ▶ to preview';
    } else {
      st.textContent = 'No khutbah kept ready yet — tap Khutbah to choose';
    }
  }
}
function khutbahSubUpdate() {
  const ks = $('khutbah-sub'), kc = khutbahChoice();
  if (ks) ks.textContent = kc ? ('Ready: ' + kc.title + ' · ' + khLangName(kc.lang || 'ar')) : 'Choose the khutbah for Jumu\'ah';
}
function khutbahUiSync() {
  khutbahBarUpdate(); renderJumuah(); quranMiniSync();
  khRowsSync();
}
/* v2.13.1 (CRASH FIX): ONE global row sync, called from khutbahUiSync.
   The v2.13 code added an event listener PER ROW PER SHEET OPEN and never
   removed them — every second while playing, the player push fired ALL of
   them (hundreds after a few opens): the app froze and crashed. This
   walks the rows fresh each time by tag: no listeners, nothing to leak. */
function khRowsSync() {
  try {
    if (typeof khState !== 'object' || !$('kh-list')) return;
    document.querySelectorAll('#kh-list .kh-row').forEach(row => {
      /* v2.22 (user report: "in settings when I'm clicking listen it's
         not even playing neither the button is changing"): the language
         was read back from the LABEL — Arabic script (العربية) — and
         compared to the CODE ('ar') in khState.lang. Never equal, so the
         live row never flipped to Pause and looked like a dead brick.
         The row now carries the code on data-lang. */
      const st = { lang: row.dataset.lang || 'ar' };
      khRowsPaintRow(row, st);
    });
  } catch (e) {}
}
/* what ONE row's button shows, from the LIVE player state */
function khRowsPaintRow(row, st) {
  try {
    const btn = row.querySelector('.kh-prev');
    if (!btn) return;
    /* v2.20: compare the LANG too (not only the title) — two khutbahs can
       share a title across weeks, and a language switch must repaint the
       row instantly as well. */
    /* V237-F-C ("khutbah problem, why can't you fix it — I have been
       telling you"): the v2.36 fix still keyed the row's liveness on the
       language/URL — but playKhutbah() itself falls back to the khutbah's
       DEFAULT language when the row's chosen one has no audio, so on the
       device khState.lang/URL could legitimately differ from the row's
       own for the WHOLE session: the row never recognized its own live
       khutbah, the button stayed 'Listen', and every tap RESTARTED it
       from zero instead of pausing. The row's identity is the KHUTBAH
       (its title) — same khutbah = same row, whatever language sounds.
       A tap while live = toggle, always; a restart only ever happens
       from a DIFFERENT row or an explicit stop. */
    if (typeof khState === 'object' && khState.on && row.dataset.title &&
        khState.title === row.dataset.title) {
      /* V240-C4: ONE label for the live row — STOP — whether the stream
         is sounding or was paused from the shade: either way this tap
         ends it (the user asked for stop, not a pause state in the
         picker). */
      btn.textContent = '■ Stop';
      btn.classList.add('kh-live');
    } else {
      btn.textContent = 'Listen';
      btn.classList.remove('kh-live');
    }
  } catch (e) {}
}
/* v1.1: while a khutbah plays, the floating pill is ITS controller (title,
   play/pause, stop) on every page except the home page, where the banner's
   own strip already is. Returns true when the khutbah owns the pill. */
/* ============ v3.3.10: alarm & permission status card ============ */
/* the Dhuhr alarm that "did not go off" — three system toggles can silently
   disable it: exact alarms off (Android 12+), notifications denied
   (Android 13+), battery optimization. This card shows a live row for each
   with an Allow button, so the user SEES and fixes the state in-app. */
function checkPermStatusRows() {
  try {
    /* v3.8.0 AUDIT FIX (F26): a denied notification permission is a WEB
       alarm-killer too, not just an Android one. The row and the summary
       line now see the browser state (the Android bridge keeps priority). */
    const webNotifDenied = (typeof Notification !== 'undefined' && Notification.permission === 'denied');
    /* notification permission row (Android 13+) */
    const nrow = $('notif-perm-row');
    if (nrow) {
      let notifOk = true;
      if (HAS_BRIDGE && NoorBridge.notifPermGranted) {
        try { notifOk = NoorBridge.notifPermGranted() !== false; } catch (e) {}
      } else {
        notifOk = !webNotifDenied;
      }
      nrow.style.display = (!notifOk && Store.get('alarm.any', 0)) ? 'flex' : 'none';
      const nb = $('btn-notif-perm');
      if (nb) nb.onclick = () => {
        if (HAS_BRIDGE && Bridge.askNotif) { Bridge.askNotif(); toast('Allow notifications in the dialog — the adhan alarm stays reliable'); }
        else toast('Notifications are blocked for this site — allow them in the browser\u2019s site settings (the lock icon in the address bar), then reload');
      };
    }
    /* a single summary line under "Prayer alarms": the state of all three */
    const sub = $('alarms-on-sub');
    if (sub) {
      const ex = Bridge.canExact();
      let notifOk = true;
      if (HAS_BRIDGE && NoorBridge.notifPermGranted) {
        try { notifOk = NoorBridge.notifPermGranted() !== false; } catch (e) {}
      } else {
        notifOk = !webNotifDenied;
      }
      const labels = [];
      if (!ex) labels.push('exact alarms off');
      if (!notifOk) labels.push('notifications off');
      if (HAS_BRIDGE && NoorBridge.batteryExempted && !NoorBridge.batteryExempted()) labels.push('battery optimization on');
      sub.textContent = countAlarmPrayers() + ' of 5 on' + (labels.length ? ' · ' + labels.join(' · ') : '');
    }
  } catch (e) {}
}
function countAlarmPrayers() {
  return ALARM_PRAYERS.filter(p => Store.get('alarm.' + p, true)).length;
}

/* ============ v3.3.10: themed factory reset ============ */
/* the user's complaint: a raw confirm() popup (off-theme), and the reset
   did not clear everything. This is a themed modal that wipes: localStorage
   (web settings), native SharedPreferences (schedule + saved city), every
   AlarmManager alarm, the mosque + khutbah caches — then reloads as if the
   app was just installed. */
function openResetModal() {
  let veil = $('reset-veil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'reset-veil';
    veil.className = 'rv-veil';
    /* v3.7.2 AUDIT FIX: the reset lists EXACTLY what is deleted (browser
       storage, offline caches, the service worker, scheduled
       notifications) and offers the backup export first — "clears
       everything" alone was too vague for something this destructive. */
    /* v3.8.0 AUDIT (U43): one tap + confirm was too weak for years of Hifz
       and Qada history — the reset now asks you to TYPE RESET, so a stray
       tap or a toddler can never wipe it. The backup export stays first. */
    veil.innerHTML =
      '<div class="rv-card">' +
        '<div class="rv-ic"><span data-icon="trash"></span></div>' +
        '<b>Reset the app?</b>' +
        '<p>This permanently deletes, on this device:</p>' +
        '<p style="text-align:left;margin:6px 14px">• saved location, method &amp; Asr choices<br>• alarms, reminders, adhan &amp; voice settings<br>• Hifz, Qada &amp; Tahajjud progress<br>• favourites, bookmarks, tasbih counts<br>• the cached mosque list<br>• the offline copy of the app (cache + service worker)</p>' +
        '<p><b>Hifz and Qada history cannot be recovered</b> — export a backup first if any of it matters to you.</p>' +
        '<input id="rv-type" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="Type RESET to confirm" ' +
          'aria-label="Type RESET to confirm the reset" style="width:70%;box-sizing:border-box;margin:2px 0 4px;padding:11px 12px;border:1.5px solid var(--line);border-radius:10px;font-family:inherit;font-size:14px;background:var(--card2);color:var(--text);text-align:center;letter-spacing:2px;font-weight:700">' +
        '<div class="rv-actions">' +
          '<button class="btn-small" id="rv-cancel">Cancel</button>' +
          '<button class="btn-small" id="rv-export">Export first</button>' +
          '<button class="btn-small rv-danger" id="rv-go" disabled style="opacity:.45">Reset everything</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(veil);
    applyIcons();
  }
  veil.style.display = 'flex';
  const cancel = $('rv-cancel');
  if (cancel) cancel.onclick = () => { veil.style.display = 'none'; };
  const ex = $('rv-export');
  if (ex) ex.onclick = () => { try { exportAllData(); } catch (e) { toast('Could not export — check storage permission'); } };
  const typ = $('rv-type');
  const go = $('rv-go');
  if (typ && go) {
    typ.value = '';
    go.disabled = true; go.style.opacity = '.45';
    typ.oninput = () => {
      const ok = typ.value.trim() === 'RESET';
      go.disabled = !ok; go.style.opacity = ok ? '1' : '.45';
    };
    typ.onkeydown = e => { if (e.key === 'Enter' && typ.value.trim() === 'RESET') { veil.style.display = 'none'; factoryReset(); } };
  }
  if (go) go.onclick = () => { if (go.disabled) return; veil.style.display = 'none'; factoryReset(); };
}
/* v3.7.2 AUDIT FIX — export / import of everything the app stores locally.
   Browser storage can be wiped by the browser itself (eviction, "clear
   site data"), so Hifz/Qada history needs an escape hatch. */
/* v3.8.0 AUDIT (U42/P5): the backup warning carries facts — the last export
   date, size and what it includes — and exporting asks the browser for
   PERSISTENT storage so Hifz and Qada survive eviction. */
function updateBackupLine() {
  const el = $('backup-last-line'); if (!el) return;
  try {
    const b = Store.get('backup.last', null);
    if (b && b.t) {
      const d = new Date(b.t);
      const kb = b.bytes > 1048576 ? (b.bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b.bytes / 1024)) + ' KB';
      el.innerHTML = '<b>Last backup:</b> ' + d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' +
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + kb + ' · ' + (b.items || 0) +
        ' items — settings, favourites, Hifz, Qada and Tasbih history.';
    } else {
      el.innerHTML = '<b>Last backup:</b> never — after you export, this line shows the date, size and what was included.';
    }
  } catch (e) {}
}
function updateStorageLine() {
  const el = $('storage-persist-line'); if (!el) return;
  try {
    if (!navigator.storage || !navigator.storage.estimate) { el.style.display = 'none'; return; }
    navigator.storage.estimate().then(est => {
      if (!est) { el.style.display = 'none'; return; }
      const used = (est.usage / 1048576).toFixed(0), quota = (est.quota / 1048576 / 1024).toFixed(1);
      try {
        if (navigator.storage.persisted) {
          navigator.storage.persisted().then(p => {
            el.innerHTML = 'Offline storage used by this app\u2019s downloads: <b>' + used + ' MB</b> of about ' + quota + ' GB available — ' +
              (p ? 'marked persistent, so the browser keeps it.' : 'best-effort: the browser may clear it under space pressure (export a backup).');
          }).catch(() => { el.innerHTML = 'Offline storage used by this app\u2019s downloads: <b>' + used + ' MB</b>.'; });
          return;
        }
      } catch (e) {}
      el.innerHTML = 'Offline storage used by this app\u2019s downloads: <b>' + used + ' MB</b> of about ' + quota + ' GB available.';
    }).catch(() => { el.style.display = 'none'; });
  } catch (e) { el.style.display = 'none'; }
}
function exportAllData() {
  try {
    const out = { app: 'Muslim Prayers', kind: 'backup', version: appVersion(), exported: new Date().toISOString(), data: {} };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf('noor.') === 0) { try { out.data[k] = localStorage.getItem(k); } catch (e) {} }
    }
    const blob = new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'muslim-prayers-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(() => { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 800);
    /* v3.8.0 (U42): remember the export — the Data page and the hub show
       WHEN the last backup happened, its size and what it carried. */
    try { Store.set('backup.last', { t: out.exported, bytes: blob.size, items: Object.keys(out.data).length }); } catch (e) {}
    updateBackupLine();
    /* v3.8.0 (P5): the user just proved the data matters — ask the browser
       to keep it (persistent storage survives eviction and quota pressure). */
    try {
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().then(() => updateStorageLine()).catch(() => {});
      }
    } catch (e) {}
    renderSettingsHub();
    toast('Backup file downloaded');
  } catch (e) { toast('Could not export the backup'); }
}
function importAllData(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const j = JSON.parse(String(rd.result));
      if (!j || j.kind !== 'backup' || !j.data || typeof j.data !== 'object') throw new Error('not a backup');
      /* v3.8.0 AUDIT FIX (S12/S13): the import is SCHEMA-VALIDATED before
         anything touches localStorage — an edited or hostile backup file
         can no longer inject weird keys (prototype pollution patterns),
         non-string values, or a multi-megabyte flood. */
      const KEYS_OK = /^noor\.[A-Za-z0-9._-]{1,80}$/;
      let n = 0, bytes = 0;
      const skipped = [];
      Object.keys(j.data).forEach(k => {
        const v = j.data[k];
        if (typeof v !== 'string') { skipped.push(k); return; }
        if (!KEYS_OK.test(k) || /__proto__|constructor|prototype|\[\//.test(k)) { skipped.push(k); return; }
        bytes += k.length + v.length;
        if (n > 2000 || bytes > 5 * 1024 * 1024) { skipped.push(k); return; }
        localStorage.setItem(k, v); n++;
      });
      if (!n) throw new Error('empty');
      toast('Backup restored (' + n + ' items' + (skipped.length ? ', ' + skipped.length + ' invalid entries skipped' : '') + ') — reloading…');
      setTimeout(() => { try { location.replace(location.href.split('#')[0]); } catch (e) { location.reload(); } }, 900);
    } catch (e) { toast('That file is not a Muslim Prayers backup'); }
  };
  rd.readAsText(file);
}
function factoryReset() {
  try { localStorage.clear(); } catch (e) {}
  try { sessionStorage.clear(); } catch (e) {}
  /* v3.7.2: the offline caches and the service worker go too — "fresh
     install" must mean the storage AND the cached copy */
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => { try { r.unregister(); } catch (e) {} })).catch(() => {});
    }
  } catch (e) {}
  try {
    if (window.caches && caches.keys) {
      caches.keys().then(ks => ks.forEach(k => { try { caches.delete(k); } catch (e) {} })).catch(() => {});
    }
  } catch (e) {}
  try { if (window.indexedDB && indexedDB.databases) { indexedDB.databases().then(ds => ds.forEach(d => { try { indexedDB.deleteDatabase(d.name); } catch (e) {} })).catch(() => {}); } } catch (e) {}
  /* native side: prefs (schedule + city) + every alarm + caches */
  try { if (HAS_BRIDGE && NoorBridge.factoryReset) NoorBridge.factoryReset(); } catch (e) {}
  try { stopQuranAudio(); } catch (e) {}
  try { stopKhutbahAudio(); } catch (e) {}
  toast('Reset done — restarting fresh');
  setTimeout(() => { try { location.replace(location.href.split('#')[0]); } catch (e) { location.reload(); } }, 400);
}

/* ============ v3.3.10: background playback setting (Opera-style) ============ */
/* Default ON — the Quran keeps playing when the app is minimized or the
   screen turns off (that is what the wake lock + media notification are
   for). The user can turn it OFF in Settings → Quran, exactly like Opera's
   "play audio in background" toggle; when off, playback pauses the moment
   the app is hidden and resumes nothing on return. */
function backgroundPlaybackOn() { return Store.get('quran.bg', 1) !== 0; }
function applyBackgroundPlaybackPolicy() {
  /* V234-FIX (B38 — "if I'm listening to ANYTHING and I go to the mobile
     home page, it should come to me as a player in the notification; it
     should NOT play without the notification player"): the hardcore
     rule. On the device every REAL playback lives in the native
     QuranService, which owns a media notification (play/pause/stop) —
     those sessions keep playing in the background, notification and all.
     In-page <audio> elements (browser fallbacks, the bayan, the adhan
     sample player) have NO notification at all — they are PAUSED the
     moment the app hides, always. Nothing may sound in the background
     without its notification player. */
  if (!backgroundPlaybackOn()) {
    /* v1.3 FIX: the toggle only paused the in-page <audio> — but playback
       on the app lives in the NATIVE QuranService, which kept playing when
       the app was minimized (the user's report). Stop BOTH paths. */
    if (quranNativeActive) { try { Bridge.quranStop(); } catch (e) {} stopQuranAudio(); return; }
    if (khState && khState.on) { stopKhutbahAudio(); return; }
    pauseAllInPageAudio();
    return;
  }
  /* background play is ON: native sessions keep sounding WITH their
     notification; orphaned in-page audio never does. */
  pauseAllInPageAudio();
}
/* V234 (B38): pause EVERY in-page audio element. A native service
   session never depends on them (stopAllAudio already tore them down),
   so this can never cut a notificated stream — it only silences players
   that would otherwise run in the background with no notification.
   V235-FIX (B46 — "when I'm listening verse, hadith or ANYTHING in dua
   tasbih and khutbah or anything, if it's playing and I close the app,
   close it or use it in the notification player"): the sweep now also
   kills the two paths that slipped through v2.34 — NetPreview (the
   in-page preview player behind the duas / tasbih / row Listen buttons:
   WebView audio, no notification) and the native TTS readings (verse
   explanations, hadith, reference texts: they keep speaking natively
   with no shade controls). Both STOP the moment the app hides. The
   notificated sessions (Quran per-ayah, full-surah streams, khutbah
   streams) are untouched — they keep playing WITH their player. */
function pauseAllInPageAudio() {
  const owned = [quranAudio, (typeof khutbahAudio !== 'undefined' ? khutbahAudio : null),
                 (typeof bayanAudio !== 'undefined' ? bayanAudio : null),
                 (window.__adhanPlayer && window.__adhanPlayer.audio) || null,
                 (typeof NetPreview !== 'undefined' && NetPreview.audio) || null];
  let touched = false;
  for (const a of owned) {
    if (a && !a.paused) { try { a.pause(); touched = true; } catch (e) {} }
  }
  /* the preview player's own bookkeeping (button states, chains) */
  try { if (typeof NetPreview !== 'undefined' && NetPreview.audio) NetPreview.stop(); } catch (e) {}
  /* every native TTS reading ends now — it has no notification player */
  try { Bridge.ttsStop(); } catch (e) {}
  try { refStop(); } catch (e) {}
  try { stopDailyAudio(); } catch (e) {}
  if (touched) { try { quranMiniSync(); } catch (e) {} }
}
try {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) applyBackgroundPlaybackPolicy();
  });
} catch (e) {}

/* ============ v3.3.10: mosque MAP view (OSM static tiles) ============ */
/* the list stays; a Map toggle draws a real map of the mosques: OSM raster
   tiles positioned by Web-Mercator math (no external library — the same
   zero-dependency rule as the rest of the app), mosque pins + a YOU pin,
   and tapping a pin shows its name + the distance + opens directions. */
/* v2.10: the mosque section's view state — 'list' | 'map'. The map is a
   VIEW of the same data, so it renders whenever shown AND whenever fresh
   data lands (loadMosquesInner re-renders both views). This kills the
   "tap Map 2-3 times, then it comes" bug: the map used to render ONCE
   with an empty list ('No mosques yet — search first') and never again,
   so it only worked when the data happened to arrive BEFORE the tap. */
function mosqueMapView() {
  const L = mosqueCache.list;
  const map = $('mosque-map');
  if (!map) return;
  /* searching or empty: an honest, ALIVE placeholder — the map re-renders
     itself when data lands (see loadMosquesInner), and Retry works right
     here instead of a dead 'search first' message. */
  if (!L.length) {
    const searching = typeof mosqueLoading !== 'undefined' && mosqueLoading;
    map.innerHTML = '<div class="hint" style="padding:14px 0">' +
      (searching
        ? 'Finding mosques near you… the map draws them the moment they arrive.'
        : 'No mosques loaded yet — tap Retry.') +
      '</div>';
    const rb = document.createElement('button');
    rb.className = 'btn-small mosque-retry';
    rb.style.margin = '8px auto'; rb.style.display = 'block';
    rb.textContent = 'Retry mosque search';
    rb.onclick = () => { mosqueCache.ts = 0; mosqueLoading = false; loadMosques(); };
    map.appendChild(rb);
    return;
  }
  /* v1.0: real zoom — buttons re-render at the new level (12..17). The
     old map was a fixed zoom=14 snapshot you could not change. */
  let zoom = +(Store.get('mosqueMapZoom', 14));
  const render = () => {
    const size = 256;
    const ll2px = (lat, lon) => {
      const x = (lon + 180) / 360 * size * (1 << zoom);
      const s = Math.sin(lat * Math.PI / 180);
      const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size * (1 << zoom);
      return { x, y };
    };
    const c = ll2px(Loc.lat, Loc.lon);
    const W = 480, H = 340;
    let html = '<div style="position:relative;user-select:none">' +
      '<div class="map-frame" style="position:relative;width:100%;height:340px;overflow:hidden;border-radius:14px;background:#dfe8e2">';
    for (let tx = Math.floor((c.x - W / 2) / size); tx <= Math.floor((c.x + W / 2) / size); tx++) {
      for (let ty = Math.floor((c.y - H / 2) / size); ty <= Math.floor((c.y + H / 2) / size); ty++) {
        if (ty < 0 || ty >= (1 << zoom)) continue;
        const px = tx * size - (c.x - W / 2), py = ty * size - (c.y - H / 2);
        html += '<img src="https://tile.openstreetmap.org/' + zoom + '/' + tx + '/' + ty + '.png" ' +
          'style="position:absolute;left:' + px.toFixed(0) + 'px;top:' + py.toFixed(0) + 'px;width:' + size + 'px;height:' + size + 'px" ' +
          'loading="lazy" alt="" draggable="false">';
      }
    }
    const pin = (lat, lon, cls, label, idx) => {
      const p = ll2px(lat, lon);
      const left = (p.x - (c.x - W / 2)).toFixed(0), top = (p.y - (c.y - H / 2)).toFixed(0);
      return '<button class="map-pin ' + cls + '" style="position:absolute;left:' + left + 'px;top:' + top + 'px" data-i="' + idx + '" title="' + esc(label) + '">' + (cls === 'you' ? 'YOU' : ICONS.mosque) + '</button>';
    };
    html += pin(Loc.lat, Loc.lon, 'you', 'You are here', -1);
    L.forEach((m, i) => { html += pin(m.lat, m.lon, 'mk', m.name, i); });
    html += '</div>' +
      '<div style="position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:6px">' +
        '<button class="btn-small" id="mz-in" title="Zoom in" style="width:38px;height:38px;font-size:18px;line-height:1">+</button>' +
        '<button class="btn-small" id="mz-out" title="Zoom out" style="width:38px;height:38px;font-size:18px;line-height:1">−</button>' +
        '<div class="btn-small" style="width:38px;height:38px;font-size:11px;display:flex;align-items:center;justify-content:center" id="mz-lvl">' + zoom + '</div>' +
      '</div></div>' +
      '<div class="hint mt8" id="map-legend">You are at the center. Tap any mosque pin for its name and directions. Zoom in/out with the + and − buttons. © OpenStreetMap tiles.</div>';
    map.innerHTML = html;
    const zi = $('mz-in'), zo = $('mz-out');
    if (zi) zi.onclick = () => { if (zoom < 17) { zoom++; Store.set('mosqueMapZoom', zoom); render(); } };
    if (zo) zo.onclick = () => { if (zoom > 12) { zoom--; Store.set('mosqueMapZoom', zoom); render(); } };
    map.querySelectorAll('.map-pin.mk').forEach(btn => {
      btn.onclick = () => {
        const m = L[+btn.dataset.i];
        if (!m) return;
        toast(m.name + ' · ' + (m.km < 1 ? Math.round(m.km * 1000) + ' m' : m.km.toFixed(1) + ' km') + ' — opening maps');
        const ok = Bridge.openMaps(m.name, m.lat, m.lon);
        if (!ok && !HAS_BRIDGE) window.open('https://www.google.com/maps/search/?api=1&query=' + m.lat + ',' + m.lon, '_blank', 'noopener');
      };
    });
  };
  render();
}
function toggleMosqueView() {
  const listEl = $('mosque-list'), mapEl = $('mosque-map'), btn = $('btn-mosque-view');
  if (!listEl || !mapEl || !btn) return;
  const showingMap = mosqueViewMode === 'map';
  mosqueViewMode = showingMap ? 'list' : 'map';
  listEl.style.display = showingMap ? '' : 'none';
  mapEl.style.display = showingMap ? 'none' : 'block';
  btn.innerHTML = showingMap ? ICONS.pin + ' <b>Map</b>' : ICONS.pin + ' <b>List</b>';
  if (!showingMap) mosqueMapView();
}

/* ============ v3.3.10: legal pages as SEPARATE themed pages ============ */
/* the legal reader was a bottom sheet; the user wants real pages like every
   app has (Terms, Privacy), globally applicable with regional annexes.
   They render into the pages container and are reachable from Settings and
   the Android back button. */
function legalPageHtml(which) {
  /* v3.3.10: keep the legal-doc wrapper even when LEGAL is missing (the
     harness boots app.js alone; a real page always loads legal.js) so the
     reader renders consistently and the fallback text is styled too. */
  if (typeof LEGAL === 'undefined') {
    return '<div class="legal-doc"><h4>Legal text</h4><p>Unavailable in this build — reinstall the app if this persists.</p></div>';
  }
  if (which === 'terms') return '<div class="legal-doc">' + LEGAL.terms + '</div>';
  if (which === 'credits') return '<div class="legal-doc">' + LEGAL.credits + '</div>';
  return '<div class="legal-doc">' + buildPrivacyDoc(LEGAL._region || LEGAL.autoRegion) + '</div>';
}
function openLegalPage(which, title) {
  const host = document.getElementById('pages');
  let pg = document.getElementById('page-legal');
  if (!pg) {
    pg = document.createElement('section');
    pg.className = 'page';
    pg.id = 'page-legal';
    host.appendChild(pg);
  }
  const LG = (typeof LEGAL !== 'undefined') ? LEGAL : { updated: '', version: '' };
  const t = title || LEGAL_TITLES[which] || 'Legal';
  /* v1.1: remember where the reader was opened from — Back returns there */
  if (currentPage !== 'legal') legalFrom = (currentPage === 'home') ? 'home'
    : (currentPage.indexOf('settings') === 0 ? currentPage : 'settings');
  pg.dataset.title = t;
  /* v1.1: the same header as every Settings sub-page (back arrow + title) */
  pg.innerHTML =
    '<div class="sub-head">' +
      '<button type="button" class="hbtn sub-back" id="legal-back" aria-label="Back">' + ICONS.chevL + '</button>' +
      '<div class="sub-title">' + esc(t) + '</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="hint" id="legal-sub" style="padding:0 0 10px">Effective ' + esc(LG.updated) + ' · v' + esc(appVersion()) + '</div>' +
      legalPageHtml(which) +
    '</div>';
  showPage('legal');
  const back = $('legal-back');
  if (back) back.onclick = () => showPage(legalFrom);
  if (which === 'privacy') {
    pg.querySelectorAll('.lg-pill').forEach(p => {
      p.onclick = () => { LEGAL._region = p.dataset.region; openLegalPage('privacy', 'Privacy Policy'); };
    });
  }
  try { document.getElementById('pages').scrollTop = 0; } catch (e) {}
}
/* ============ v3.4.0: RAMADAN TIMETABLE (own page, auto-year) ============ */
/* The user's spec: under Upcoming events, a Ramadan 2027 timetable that (1)
   computes suhoor/iftar times from the USER's location (India, UK, USA,
   Pakistan — anywhere), (2) opens as a separate page, (3) shows the suhoor
   dua + time and iftar dua + time, (4) shows the whole month day by day,
   (5) can be downloaded, (6) carries a "consult your local imam/mosque"
   disclaimer, and (7) ROLLS OVER automatically: when Ramadan YYYY ends it
   shows YYYY+1 — the app never needs an update for this. The tabular
   Hijri calendar drives the rollover exactly like the events card. */
function ramadanWindow() {
  /* the NEXT Ramadan: find the Hijri year whose Ramadan 1 is today or in
     the future; if we are INSIDE Ramadan, that one. Returns {hy, startG,
     days, inProgress}. */
  const now = new Date();
  const nowJd = gregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const [hy] = jdToHijri(nowJd);
  for (let k = 0; k < 3; k++) {
    const y = hy + k;
    const startJd = hijriToJd(y, 9, 1);
    const endJd = hijriToJd(y, 10, 1);          // Shawwal 1 = Eid al-Fitr
    if (nowJd < endJd) {
      return { hy: y, startJd: startJd, endJd: endJd, days: Math.round(endJd - startJd), inProgress: nowJd >= startJd };
    }
  }
  return null;
}
function openRamadanPage() {
  const host = document.getElementById('pages');
  let pg = document.getElementById('page-ramadan');
  if (!pg) {
    pg = document.createElement('section');
    pg.className = 'page';
    pg.id = 'page-ramadan';
    host.appendChild(pg);
  }
  const rw = ramadanWindow();
  if (!rw || !locIsSet()) {
    pg.innerHTML = '<div class="card"><h3>Ramadan Timetable</h3>' +
      '<div class="hint" style="padding:10px 0">Set your location first (Settings → location) — suhoor and iftar times depend on your city. The timetable then computes itself for wherever you are.</div>' +
      '<button class="btn-small" id="rt-back1">Back</button></div>';
    pg.dataset.title = 'Ramadan Timetable';
    showPage('ramadan');
    const b1 = $('rt-back1'); if (b1) b1.onclick = () => showPage('home');
    return;
  }
  const city = Loc.city || 'your area';
  const title = 'Ramadan ' + rw.hy + ' Timetable';
  let head = '<div class="card"><div style="display:flex;align-items:center;gap:10px">' +
    '<button class="btn-small" id="rt-back">' + ICONS.chevL + ' <b>Back</b></button>' +
    '<h3 style="flex:1;margin:0">' + title + '</h3></div>' +
    /* v1.2 (user request): the Download button sits at the TOP, right under
       the title, and saves a PDF (was a CSV at the very bottom). */
    '<div style="display:flex;gap:10px;margin:10px 0 4px">' +
      '<button class="btn-small" id="rt-download" style="flex:1">' + ICONS.download + ' <b>Download as PDF</b></button>' +
    '</div>' +
    '<div class="hint" id="rt-sub" style="padding:4px 0 8px">' + esc(city) + ' · ' +
    (rw.inProgress ? 'Ramadan is in progress — ends (Eid al-Fitr expected) ' : 'starts ') +
    jdToGreg(rw.inProgress ? rw.endJd : rw.startJd).toDateString() + '</div>' +
    '<div class="rt-duas">' +
      '<div class="rt-dua"><b>Suhoor ends at Fajr</b><p class="ar-block" lang="ar" dir="rtl">وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ</p><p class="hint">Intention for the fast: "I intend to keep the fast tomorrow in the month of Ramadan." (Read at suhoor; the intention may also be kept silently in the heart — per school.)</p>' +
      '</div>' +
      '<div class="rt-dua"><b>Iftar dua</b><p class="ar-block" lang="ar" dir="rtl">ذَهَبَ الظَّمَأُ وَابْتَلَّتْ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللهُ</p><p class="hint">"The thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills." — Sunan Abu Dawud 2357 (graded hasan/good).</p>' +
      '</div>' +
    '</div>' +
    '<div class="hint" style="margin:8px 0">Suhoor ends at Fajr · Iftar at (just after) Maghrib — both computed for your location every day. Times shift daily by ~1-2 minutes.</div>';
  /* the day-by-day table: Ramadan 1..29/30 with both times */
  const rows = [];
  for (let d = 1; d <= rw.days; d++) {
    const jd = rw.startJd + (d - 1);
    const g = jdToGreg(jd);
    const times = prayerTimesForDate(g, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
    if (!times) continue;
    const today = (jd === gregToJd(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()));
    rows.push('<tr' + (today ? ' class="rt-today"' : '') + '><td>Ramadan ' + d + '</td><td>' +
      g.getDate() + ' ' + GMONTHS[g.getMonth()].slice(0, 3) + ' ' + String(g.getFullYear()).slice(2) + '</td><td>' +
      fmtTime(times.fajr) + '</td><td>' + fmtTime(times.maghrib) + '</td></tr>');
  }
  const tableHtml = '<div style="overflow-x:auto"><table class="rt-table"><tr><th>Day</th><th>Date</th><th>Suhoor ends (Fajr)</th><th>Iftar (Maghrib)</th></tr>' + rows.join('') + '</table></div>';
  pg.innerHTML = head + tableHtml +
    '<p class="hint" style="margin:0 0 10px;line-height:1.6"><b>Disclaimer:</b> computed times depend on your chosen calculation method (Settings → Prayer times → method). Actual moonsighting may shift the start of Ramadan by a day, and high-latitude cities need special adjustments — <b>always confirm with your local imam or mosque timetable</b>.</p>' +
    '</div>';
  pg.dataset.title = title;   // v1.1: header title of the page
  showPage('ramadan');
  try { document.getElementById('pages').scrollTop = 0; } catch (e) {}
  const back = $('rt-back');
  if (back) back.onclick = () => showPage('home');
  const dl = $('rt-download');
  if (dl) dl.onclick = () => downloadRamadanTable(rw, title, city);
}
/* v1.2: minimal but correct PDF writer (no external library) */
function buildRamadanPdf(rw, title, city) {
  const escp = t => String(t)
    .replace(/[^\x20-\x7E]/g, ' ')                       /* PDF strings stay ASCII (Helvetica) */
    .replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const y0 = 800, perPage = 46;
  const rows = [];
  rows.push('Day            Date            Suhoor ends (Fajr)   Iftar (Maghrib)');
  rows.push('-----------------------------------------------------------------------');
  for (let d = 1; d <= rw.days; d++) {
    const jd = rw.startJd + (d - 1);
    const g = jdToGreg(jd);
    const times = prayerTimesForDate(g, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
    if (!times) continue;
    rows.push('Ramadan ' + String(d).padStart(2) + '      ' +
      (String(g.getDate()).padStart(2) + ' ' + GMONTHS[g.getMonth()].slice(0, 3) + ' ' + g.getFullYear()) + '      ' +
      fmtTime(times.fajr).padEnd(18) + '     ' + fmtTime(times.maghrib));
  }
  rows.push('');
  rows.push('Disclaimer: computed with the ' + METHODS[Store.get('method', 'MWL')].name +
    ' method for ' + city + '. Confirm the start of Ramadan and');
  rows.push('high-latitude adjustments with your local imam or mosque timetable.');
  const pages = [];
  for (let i = 0; i < rows.length; i += perPage) pages.push(rows.slice(i, i + perPage));
  const objs = [];
  const nPages = pages.length;
  const kids = [];
  for (let i = 0; i < nPages; i++) kids.push((4 + i * 2) + ' 0 R');
  objs.push('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj');
  objs.push('2 0 obj<</Type/Pages/Kids[' + kids.join(' ') + ']/Count ' + nPages + '>>endobj');
  objs.push('3 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj');
  pages.forEach((pgRows, pi) => {
    let content = 'BT /F1 11 Tf 12 TL 40 ' + (y0) + ' Td\n';
    if (pi === 0) content += '/F1 16 Tf (' + escp(title) + ') Tj T*\n/F1 11 Tf\n';
    pgRows.forEach(l => { content += '(' + escp(l) + ') Tj T*\n'; });
    content += 'ET';
    objs.push((4 + pi * 2) + ' 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R>>>>/Contents ' + (5 + pi * 2) + ' 0 R>>endobj');
    objs.push((5 + pi * 2) + ' 0 obj<</Length ' + content.length + '>>stream\n' + content + '\nendstream endobj');
  });
  let out = '%PDF-1.4\n';
  const offsets = [0];
  objs.forEach(o => { offsets.push(out.length); out += o + '\n'; });
  const xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  for (let i = 1; i <= objs.length; i++) out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  out += 'trailer<</Size ' + (objs.length + 1) + '/Root 1 0 R>>\nstartxref\n' + xref + '\n%%EOF';
  /* v1.2 fix: return the RAW PDF string — Bridge.saveFile applies its own
     utf8b64() encoding; returning base64 here double-encoded the file
     (found by the harness probe: the saved file started 'SlZCRV', the
     base64 of the base64 of %PDF). */
  return out;
}
function downloadRamadanTable(rw, title, city) {
  try {
    /* v1.1: a real CSV (quoted cells). On the app the file is written into
       the phone's Downloads folder through the native bridge — a Blob
       download silently does nothing inside a WebView, which is exactly why
       the button "did nothing" in v1.0. Browsers keep the Blob path. */
    const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const lines = [q(title + ' — ' + city), 'Suhoor ends at Fajr,Iftar at Maghrib (local computation)',
      'Day, Date, Suhoor (Fajr), Iftar (Maghrib)'];
    for (let d = 1; d <= rw.days; d++) {
      const jd = rw.startJd + (d - 1);
      const g = jdToGreg(jd);
      const times = prayerTimesForDate(g, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
      if (!times) continue;
      lines.push(q('Ramadan ' + d) + ',' + q(g.toDateString()) + ',' + fmtTime(times.fajr) + ',' + fmtTime(times.maghrib));
    }
    lines.push('', 'Disclaimer: confirm start of Ramadan and high-latitude adjustments with your local imam/mosque.');
    const name = 'ramadan-' + rw.hy + '-timetable.pdf';
    const dlBtn = $('rt-download');
    if (dlBtn) dlBtn.textContent = 'Saving…';   /* waits from the TAP */
    /* v3.2 (user report: "no app name, no duas, no theme — just plain
       dates and times"): in the APP the timetable is now drawn NATIVELY
       (RamadanPdf.java) with the app's own look — green header band
       with the app name, the two duas as cards with the Arabic, zebra
       rows, the TODAY row highlighted, a footer on every page. The
       page sends the STRUCTURED data; the same system Save-as sheet
       delivers it. The old hand-rolled bytes stay only as the plain
       browser fallback. */
    if (HAS_BRIDGE && NoorBridge.saveRamadanPdf) {
      try {
        const rows = [];
        const todayJd = gregToJd(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
        let todayD = -1;
        for (let d = 1; d <= rw.days; d++) {
          const jd = rw.startJd + (d - 1);
          const g = jdToGreg(jd);
          const times = prayerTimesForDate(g, Loc.lat, Loc.lon, Store.get('method', 'MWL'), Store.get('asr', 'standard'), hlEffective());
          if (!times) continue;
          if (jd === todayJd) todayD = d;
          rows.push(['Ramadan ' + d, g.getDate() + ' ' + GMONTHS[g.getMonth()].slice(0, 3) + ' ' + String(g.getFullYear()).slice(2),
            fmtTime(times.fajr), fmtTime(times.maghrib)]);
        }
        const spec = JSON.stringify({
          title: title,
          city: city,
          subtitle: esc(city) + ' · ' + (rw.inProgress ? 'ends ' : 'starts ') + jdToGreg(rw.inProgress ? rw.endJd : rw.startJd).toDateString(),
          dua1Ar: 'وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ',
          dua1En: 'Intention for the fast (read at suhoor): "I intend to keep the fast tomorrow in the month of Ramadan." The intention may also be kept silently in the heart — per school.',
          dua1Ref: 'Suhoor · the intention (niyyah)',
          dua2Ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتْ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللهُ',
          dua2En: 'Iftar dua: "The thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills."',
          dua2Ref: 'Sunan Abu Dawud 2357 · graded hasan (good)',
          today: todayD,
          rows: rows
        });
        if (NoorBridge.saveRamadanPdf(spec, name)) {
          toast('Choose a folder in the dialog, then tap Save — the PDF lands there');
          return;
        }
      } catch (e) { /* fall through to the byte writer */ }
    }
    /* browser fallback: the plain line-by-line PDF */
    const pdf = buildRamadanPdf(rw, title, city);
    if (Bridge.saveFile(name, 'application/pdf', pdf)) {
      toast('Choose a folder in the dialog, then tap Save — the PDF lands there');
      return;
    }
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    try { document.body.removeChild(a); URL.revokeObjectURL(a.href); } catch (e) {}
    toast('Timetable downloaded — check your Downloads/files');
  } catch (e) { toast('Download failed — your browser blocked it'); }
}
/* native: the file was written (or not) — restore the button and say so.
   v3.1: the save now goes through the SYSTEM "Save as" sheet, so every
   outcome has its own honest message (no more generic "storage full"). */
window.saveFileResult = function (ok, name) {
  const btn = $('rt-download'); if (btn) btn.textContent = 'Download as PDF';   /* v1.2 label */
  if (ok) { toast('Saved: ' + name + ' — check your Files / Downloads', 3600); return; }
  if (name === 'CANCELLED') {
    toast('Save cancelled — tap Download as PDF, pick a folder and tap Save', 4000);
  } else if (name === 'PERMISSION') {
    toast('Storage permission needed — allow it, then tap Download again', 5200);
  } else if (name === 'WRITE_FAILED') {
    toast('The file could not be written — free a little storage or pick a different folder, then try again', 5200);
  } else {
    toast('Could not save the file — the file may be open elsewhere, or storage is full. Try again.', 4200);
  }
}
/* ============ v3.4.0 → v1.1: KHUTBAH PICKER ============ */
function khutbahChoice() { return Store.get('khutbah.choice', null); }
/* v1.1: ONE "Keep ready" button per khutbah with its language next to it —
   Arabic by default; the small menu lists only the languages that khutbah
   actually has (Urdu, English, …). "Keep ready" saves it for the Friday
   banner and starts playing it right away. (v1.0 had four separate buttons
   per row and no language memory.) */
let khMenuDocBound = false;
function khCloseMenus(exceptRow) {
  document.querySelectorAll('.kh-menu.open').forEach(m => {
    if (exceptRow && exceptRow.contains(m)) return;
    m.classList.remove('open', 'up', 'down');
    const act = m.parentNode;
    const bb = act ? act.querySelector('.kh-lang-btn') : null;
    if (bb) bb.setAttribute('aria-expanded', 'false');
  });
}
function khBindMenuCloser() {
  if (khMenuDocBound) return;
  khMenuDocBound = true;
  document.addEventListener('click', ev => {
    const t = ev.target;
    if (t && t.closest && t.closest('.kh-menu, .kh-lang-btn')) return;
    khCloseMenus();
  });
}
function khKeepObj(k, lang) {
  /* what is SAVED as "kept ready": the title, the date, the language and
     every available language's url — so the banner's menu works offline */
  const out = { title: k.title, date: k.date || '', lang: lang || khDefaultLang(k) };
  khLangsOf(k).forEach(l => { out[l] = khUrlOf(k, l); });
  return out;
}
/* ============ v2.13: the searchable RECITER sheet (verified tiers) ============
   One sheet, three sources + the built-in ayah-level reciters, all with a
   live search box. Choosing an entry plays immediately (through the native
   stream player for full-surah tiers; through the per-ayah engine for
   everyayah). Every listed URL passed a 13-point whole-Quran live probe. */
/* ============ v2.13: the searchable READING-TRANSLATION sheet ============
   The bundled offline set (Saheeh, Jalandhry, Hilali&Khan) plus the two
   live catalogs: AlQuran Cloud (118 editions, 48 languages) and
   fawazahmed0/quran-api (492 editions, 98 languages) fetched on demand
   per surah and cached in localStorage for offline reading. */
const TR_CACHE_KEY = 'quran.trcache.v1';
function trCacheAll() {
  try { return JSON.parse(Store.get(TR_CACHE_KEY, '{}') || '{}'); } catch (e) { return {}; }
}
function trCachePut(ed, surah, arr) {
  try {
    const all = trCacheAll();
    if (!all[ed]) all[ed] = {};
    all[ed][String(surah)] = arr;
    let blob = JSON.stringify(all);
    /* v2.17 (sweep): the whole cache is ONE localStorage string — when the
       ~5MB quota hit, the silent catch dropped EVERYTHING the user cached and
       kept re-writing a doomed blob. Now: evict oldest editions until it fits,
       and if even one edition cannot fit, keep the rest instead of dying. */
    const eds = Object.keys(all);
    while (blob.length > 4200000 && eds.length > 1) {
      const oldest = eds.shift();
      if (oldest === ed && eds.length) { const second = eds.shift(); eds.unshift(oldest); delete all[second]; }
      else delete all[oldest];
      blob = JSON.stringify(all);
    }
    Store.set(TR_CACHE_KEY, blob);
  } catch (e) {}
}
function trCacheGet(ed, surah) {
  try {
    const all = trCacheAll();
    return (all[ed] && all[ed][String(surah)]) || null;
  } catch (e) { return null; }
}
/* the ONLINE translation the user picked: {source:'cloud'|'fawaz', id, name, rtl} */
function onlineTrSave(v) { Store.set('quronlinetr', v ? JSON.stringify(v) : ''); }
/* ============ v2.15: the FULL translation catalog (the "100s") ============
   trcat.js ships 610 editions from the user's two links —
   alquran.cloud (118) + fawazahmed0/quran-api (492). This merges them
   into TRANSLATIONS as runtime keys 'ot:cloud:ID' / 'ot:fawaz:KEY'.
   Every existing lookup (hasOwnProperty) works unchanged; the two
   selects get LANGUAGE optgroups; the fetch + offline cache is the
   existing fetchOnlineTr/trCache pair. Called at boot. */
function catalogTranslations() {
  const T = (typeof window.TRCAT === 'object' && window.TRCAT) ? window.TRCAT : null;
  if (!T) return [];
  const out = [];
  (T.cloud || []).forEach(e => {
    if (!e || !e.id) return;
    out.push({
      key: 'ot:cloud:' + e.id,
      fetch: 'cloud:' + e.id,
      name: (e.langName ? e.langName + ' — ' : '') + e.name,
      lang: e.lang || '',
      langName: e.langName || e.lang || '',
      rtl: !!e.rtl,
      source: 'alquran.cloud'
    });
  });
  (T.fawaz || []).forEach(e => {
    if (!e || !e.key) return;
    out.push({
      key: 'ot:fawaz:' + e.key,
      fetch: 'fawaz:' + e.key,
      name: e.name && e.name.indexOf('-') < 0 ? e.name : (e.lang + ' — ' + e.name),
      lang: e.lang || '',
      langName: e.lang || '',
      rtl: e.dir === 'rtl',
      source: 'fawazahmed0/quran-api'
    });
  });
  return out;
}
let __CATALOG = null;
function installCatalogTranslations() {
  if (__CATALOG) return __CATALOG;
  __CATALOG = catalogTranslations();
  __CATALOG.forEach(t => {
    if (!t.key) return;
    TRANSLATIONS[t.key] = {
      fetch: t.fetch, name: t.name, rtl: t.rtl,
      lang: t.lang, langName: t.langName, source: t.source
    };
  });
  return __CATALOG;
}
/* the two language names for display: native-ish from the catalog */
/* ============ (kept) v2.13.1 docs ============
   The TRANSLATIONS entries can carry fetch='cloud:ed' / 'fawaz:dir'.
   The stored quronlinetr value is no longer used to select (the select's
   value IS the key); this converts a TRANSLATIONS entry to the online-ed
   shape the cache + fetch understand. */
function trFetchEd(t) {
  if (!t || !t.fetch) return null;
  const cut = t.fetch.indexOf(':');
  const source = t.fetch.slice(0, cut);
  const id = t.fetch.slice(cut + 1);
  return {
    source: source,
    id: source + ':' + id,
    cloudId: source === 'cloud' ? id : null,
    dir: source === 'fawaz' ? id : null,
    name: t.name,
    rtl: !!t.rtl
  };
}
  /* ============ v2.15: both translation selects get the FULL catalog ============
   Language optgroups: bundled offline first, then every live language
   (az, es, it, ja, zh, ru, ko, ... — all 610), then the off row. */
function translationSelectGroups() {
  const cat = installCatalogTranslations();
  const groups = {};   // langName -> [{v, label, group}]
  const push = (v, label, langName, offline) => {
    const g = langName || 'Other';
    (groups[g] = groups[g] || []).push({ v: v, label: label, offline: !!offline });
  };
  /* v2.23 (user request: "in translation first and default will be in
     arabic"): ARABIC (the Uthmani text itself) is the FIRST option and
     the reader's default; every other language follows. */
  push('ar', 'العربية — Uthmani text (Arabic)', 'Arabic', true);
  /* bundled offline set */
  push('en', 'English — Saheeh International (offline)', 'English', true);
  push('ur', 'اردو — Fateh M. Jalandhry (offline)', 'Urdu', true);
  push('hk', 'English — Hilali & Khan (offline)', 'English', true);
  /* the verified pairings (offline fetch, live) */
  push('fr', 'Français — Hamidullah', 'French', false);
  push('tr', 'Türkçe — Diyanet İşleri', 'Turkish', false);
  push('zh', '中文 — 马坚 (Ma Jian)', 'Chinese', false);
  push('uz', 'Oʻzbekcha — Muhammad Sodik', 'Uzbek', false);
  /* the full catalog */
  cat.forEach(t => push(t.key, t.langName + ' — ' + t.name.replace(/^[A-Za-z]+\s—\s/, ''), t.langName, false));
  return groups;
}
function fillTranslationSelect(sel) {
  if (!sel) return;
  /* v2.23: first-open default is ARABIC ('ar'); a stored pick wins. */
  let cur = String(sel.value || '');
  if (!cur || cur === 'en') {
    try {
      const saved = Store.get('quran.trans', null);
      cur = (saved === null || saved === undefined) ? 'ar' : String(saved);
    } catch (e) { cur = 'ar'; }
  }
  const groups = translationSelectGroups();
  sel.innerHTML = '';
  /* v2.23 (user: "in translation first and default will be in arabic"):
     ARABIC is pinned FIRST; the rest stay alphabetical. */
  Object.keys(groups).sort((a, b) => (a === 'Arabic' ? -1 : b === 'Arabic' ? 1 : a.localeCompare(b))).forEach(lang => {
    const og = document.createElement('optgroup');
    og.label = lang + ' (' + groups[lang].length + ')';
    groups[lang].forEach(o => {
      const el = document.createElement('option');
      el.value = o.v; el.textContent = o.label;
      og.appendChild(el);
    });
    sel.appendChild(og);
  });
  const off = document.createElement('option');
  off.value = 'off'; off.textContent = 'No translation';
  sel.appendChild(off);
  /* keep the saved choice; migrate dead ids to the live pairings */
  let ok = false;
  Array.from(sel.options).forEach(o => { if (String(o.value) === cur) ok = true; });
  sel.value = ok ? cur : 'ar';      /* v2.23: Arabic is the default */
}
/* v2.15: migration — a saved dead key (zh.jian etc.) maps to its live row */
function migrateTranslationKey(k) {
  const s = String(k || '');
  const map = { 'zh.jian': 'zh', 'cloud:zh.jian': 'zh' };
  return map[s] || s;
}

/* the ONLINE state for the CURRENT select value (null when bundled/off) */
function currentOnlineTr() {
  const tkey = $('q-trans') ? $('q-trans').value : 'en';
  const t = Object.prototype.hasOwnProperty.call(TRANSLATIONS, tkey) ? TRANSLATIONS[tkey] : null;
  return t && t.fetch ? trFetchEd(t) : null;
}
/* a helper the OLD onlineTr-based sites can keep using */
/* fetch one surah's translation text array from the live source */
async function fetchOnlineTr(ed, surah) {
  const cached = trCacheGet(ed.id, surah);
  if (cached) return cached;
  /* v2.13.1 FIX: the URL carries the EDITION id (fr.hamidullah), never the
     cache key (cloud:fr.hamidullah) — the old code asked the API for
     'cloud:fr.hamidullah', got its Arabic fallback, and cached ARABIC text
     under the French key. */
  const cloudEd = ed.cloudId || (String(ed.id).indexOf(':') > -1 ? String(ed.id).split(':').pop() : ed.id);
  /* v2.15 FIX (caught live): fawaz's editions.json uses UNDERSCORE keys
     (bos_besimkorkut) but the CDN dirs are DASHED (bos-besimkorkut) —
     every fawaz translation 404'd. The dir is dashed here. */
  const fawazDirRaw = ed.dir || (String(ed.id).indexOf(':') > -1 ? String(ed.id).split(':').pop() : ed.id);
  const fawazDir = String(fawazDirRaw).replace(/_/g, '-');
  const base = ed.source === 'fawaz'
    ? 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/' + fawazDir + '/' + surah + '.min.json'
    : 'https://api.alquran.cloud/v1/surah/' + surah + '/' + cloudEd;
  /* v2.14: try the primary host, then the alternate — the same edition
     exists on both for every entry we list (uz: uzb-muhammadsodikmu). */
  let j = null;
  for (const u of [base, base.startsWith('https://cdn.jsdelivr.net') ? ('https://api.alquran.cloud/v1/surah/' + surah + '/' + (ed.dir || fawazDir)) : ('https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/' + String(ed.cloudId || cloudEd).replace(/_/g, '-') + '/' + surah + '.min.json')]) {
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      j = await r.json();
      break;
    } catch (e) { j = null; }
  }
  if (!j) throw new Error('both hosts failed');
  let arr = null;
  if (ed.source === 'fawaz') {
    arr = (j.chapter || []).map(v => v.text);
  } else {
    const s = (j.data || {}).ayahs || [];
    arr = s.map(a => a.text);
  }
  if (!arr || !arr.length) throw new Error('empty');
  trCachePut(ed.id, surah, arr);
  return arr;
}

/* ============ v2.13: the APP LANGUAGE system ============
   The whole UI re-renders in the chosen language: settings rows, page
   titles, buttons, toasts for the main flows. The dictionary covers the
   user-facing surfaces; data content (Quran, hadith) stays in its own
   language. RTL languages also flip the layout direction. */
const APP_LANGS = {
  en: { name: 'English', rtl: false },
  ur: { name: 'اردو (Urdu)', rtl: true },
  ar: { name: 'العربية (Arabic)', rtl: true },
  fr: { name: 'Français', rtl: false },
  tr: { name: 'Türkçe', rtl: false },
  id: { name: 'Bahasa Indonesia', rtl: false },
  bn: { name: 'বাংলা (Bengali)', rtl: false }
};
const LANG_STR = {
  en: {
    settings: 'Settings', prayer_alarms: 'Prayer alarms', prayer_times: 'Prayer times', location: 'Location',
    appearance: 'Appearance', widgets: 'Home screen widgets', data: 'Data & storage', zakat: 'Zakat calculator',
    battery: 'Battery & usage', about: 'About & legal', language: 'Select language', reciter: 'Reciter',
    translation_voice: 'Translation voice', reading_translation: 'Reading translation',
    search_reciters: 'Search reciters (name or style)…', search_translations: 'Search (language, translator…)…',
    play: 'Play', use: 'Use', get: 'Get', selected: 'selected', playing: 'playing',
    offline_builtin: 'offline · built in', full_surah: 'full surah', per_verse: 'per-verse',
    listen: 'Listen', pause: 'Pause', resume: 'Resume', home: 'Home', quran: 'Quran', mosques: 'Mosques',
    translation_off: 'No translation', arabic_only: 'Arabic only',
    nav_prayer: 'Prayer', nav_qibla: 'Qibla', nav_mosques: 'Mosques', nav_settings: 'Settings',
    select_language: 'Select language', all_reciters: 'All reciters', reading_translation_title: 'Reading translation',
   
  },
  ur: {
    settings: 'سیٹنگز', prayer_alarms: 'نماز کے الارم', prayer_times: 'نماز کے اوقات', location: 'مقام',
    appearance: 'ظاہری شکل', widgets: 'ہوم اسکرین وجیٹس', data: 'ڈیٹا اور اسٹوریج', zakat: 'زکوٰۃ کیلکولیٹر',
    battery: 'بیٹری اور استعمال', about: 'کے بارے میں', language: 'زبان منتخب کریں', reciter: 'قاری',
    translation_voice: 'ترجمے کی آواز', reading_translation: 'مطالعہ کا ترجمہ',
    search_reciters: 'قاری تلاش کریں (نام یا انداز)…', search_translations: 'تلاش (زبان، مترجم…)…',
    play: 'چلائیں', use: 'استعمال کریں', get: 'حاصل کریں', selected: 'منتخب', playing: 'چل رہا ہے',
    offline_builtin: 'آف لائن · built in', full_surah: 'پوری سورت', per_verse: 'آیت بہ آیت',
    listen: 'سنیں', pause: 'وقفہ', resume: 'جاری رکھیں', home: 'ہوم', quran: 'قرآن', mosques: 'مساجد',
    translation_off: 'کوئی ترجمہ نہیں', arabic_only: 'صرف عربی',
    nav_prayer: 'نماز', nav_qibla: 'قبلہ', nav_mosques: 'مساجد', nav_settings: 'سیٹنگز',
    select_language: 'زبان منتخب کریں', all_reciters: 'تمام قاری', reading_translation_title: 'مطالعہ کا ترجمہ',
   
  },
  ar: {
    settings: 'الإعدادات', prayer_alarms: 'منبهات الصلاة', prayer_times: 'مواقيت الصلاة', location: 'الموقع',
    appearance: 'المظهر', widgets: 'أدوات الشاشة الرئيسية', data: 'البيانات والتخزين', zakat: 'حاسبة الزكاة',
    battery: 'البطارية والاستخدام', about: 'حول التطبيق', language: 'اختر اللغة', reciter: 'القارئ',
    translation_voice: 'صوت الترجمة', reading_translation: 'ترجمة القراءة',
    search_reciters: 'ابحث عن قارئ (الاسم أو الأسلوب)…', search_translations: 'بحث (اللغة، المترجم…)…',
    play: 'تشغيل', use: 'استخدام', get: 'تحميل', selected: 'محدد', playing: 'قيد التشغيل',
    offline_builtin: 'دون اتصال · built in', full_surah: 'سورة كاملة', per_verse: 'آية بآية',
    listen: 'استمع', pause: 'إيقاف مؤقت', resume: 'متابعة', home: 'الرئيسية', quran: 'القرآن', mosques: 'المساجد',
    translation_off: 'لا ترجمة', arabic_only: 'العربية فقط',
    nav_prayer: 'الصلاة', nav_qibla: 'القبلة', nav_mosques: 'المساجد', nav_settings: 'الإعدادات',
    select_language: 'اختر اللغة', all_reciters: 'كل القراء', reading_translation_title: 'ترجمة القراءة',
   
  },
  fr: {
    settings: 'Réglages', prayer_alarms: 'Alarmes de prière', prayer_times: 'Heures de prière', location: 'Position',
    appearance: 'Apparence', widgets: 'Widgets d\u2019écran d\u2019accueil', data: 'Données et stockage', zakat: 'Calculateur de zakat',
    battery: 'Batterie et utilisation', about: 'À propos', language: 'Choisir la langue', reciter: 'Récitateur',
    translation_voice: 'Voix de traduction', reading_translation: 'Traduction de lecture',
    search_reciters: 'Chercher un récitateur (nom ou style)…', search_translations: 'Recherche (langue, traducteur…)…',
    play: 'Écouter', use: 'Utiliser', get: 'Obtenir', selected: 'sélectionné', playing: 'en lecture',
    offline_builtin: 'hors ligne · built in', full_surah: 'sourate entière', per_verse: 'verset par verset',
    listen: 'Écouter', pause: 'Pause', resume: 'Reprendre', home: 'Accueil', quran: 'Coran', mosques: 'Mosquées',
    translation_off: 'Pas de traduction', arabic_only: 'Arabe seul',
    nav_prayer: 'Prière', nav_qibla: 'Qibla', nav_mosques: 'Mosquées', nav_settings: 'Réglages',
    select_language: 'Choisir la langue', all_reciters: 'Tous les récitateurs', reading_translation_title: 'Traduction de lecture',
   
  },
  tr: {
    settings: 'Ayarlar', prayer_alarms: 'Namaz alarmları', prayer_times: 'Namaz vakitleri', location: 'Konum',
    appearance: 'Görünüm', widgets: 'Ana ekran widget\u2019ları', data: 'Veri ve depolama', zakat: 'Zekât hesaplayıcı',
    battery: 'Pil ve kullanım', about: 'Hakkında', language: 'Dil seç', reciter: 'Hâfız',
    translation_voice: 'Çeviri sesi', reading_translation: 'Okuma çevirisi',
    search_reciters: 'Hâfız ara (isim veya üslup)…', search_translations: 'Ara (dil, çevirmen…)…',
    play: 'Oynat', use: 'Kullan', get: 'Al', selected: 'seçili', playing: 'çalıyor',
    offline_builtin: 'çevrimdışı · built in', full_surah: 'tam sûre', per_verse: 'âyet âyet',
    listen: 'Dinle', pause: 'Duraklat', resume: 'Sürdür', home: 'Ana sayfa', quran: 'Kur\u2019ân', mosques: 'Camipler',
    translation_off: 'Çeviri yok', arabic_only: 'Sadece Arapça',
    nav_prayer: 'Namaz', nav_qibla: 'Kıble', nav_mosques: 'Camiler', nav_settings: 'Ayarlar',
    select_language: 'Dil seç', all_reciters: 'Tüm hâfızlar', reading_translation_title: 'Okuma çevirisi',
   
  },
  id: {
    settings: 'Pengaturan', prayer_alarms: 'Alarm salat', prayer_times: 'Jadwal salat', location: 'Lokasi',
    appearance: 'Tampilan', widgets: 'Widget layar utama', data: 'Data & penyimpanan', zakat: 'Kalkulator zakat',
    battery: 'Baterai & pemakaian', about: 'Tentang', language: 'Pilih bahasa', reciter: 'Qari',
    translation_voice: 'Suara terjemahan', reading_translation: 'Terjemahan bacaan',
    search_reciters: 'Cari qari (nama atau gaya)…', search_translations: 'Cari (bahasa, penerjemah…)…',
    play: 'Putar', use: 'Pakai', get: 'Ambil', selected: 'dipilih', playing: 'berjalan',
    offline_builtin: 'offline · built in', full_surah: 'satu surat penuh', per_verse: 'per ayat',
    listen: 'Dengarkan', pause: 'Jeda', resume: 'Lanjut', home: 'Beranda', quran: 'Al-Qur\u2019an', mosques: 'Masjid',
    translation_off: 'Tanpa terjemahan', arabic_only: 'Hanya Arab',
    nav_prayer: 'Salat', nav_qibla: 'Kiblat', nav_mosques: 'Masjid', nav_settings: 'Pengaturan',
    select_language: 'Pilih bahasa', all_reciters: 'Semua qari', reading_translation_title: 'Terjemahan bacaan',
   
  },
  bn: {
    settings: 'সেটিংস', prayer_alarms: 'নামাজের অ্যালার্ম', prayer_times: 'নামাজের সময়সূচি', location: 'অবস্থান',
    appearance: 'চেহারা', widgets: 'হোম স্ক্রিন উইজেট', data: 'ডেটা ও স্টোরেজ', zakat: 'যাকাত ক্যালকুলেটর',
    battery: 'ব্যাটারি ও ব্যবহার', about: 'সম্পর্কে', language: 'ভাষা নির্বাচন করুন', reciter: 'ক্বারী',
    translation_voice: 'অনুবাদের কণ্ঠ', reading_translation: 'পাঠের অনুবাদ',
    search_reciters: 'ক্বারী খুঁজুন (নাম বা ধরন)…', search_translations: 'খুঁজুন (ভাষা, অনুবাদক…)…',
    play: 'চালান', use: 'ব্যবহার', get: 'নিন', selected: 'নির্বাচিত', playing: 'চলছে',
    offline_builtin: 'অফলাইন · built in', full_surah: 'পূর্ণ সূরা', per_verse: 'আয়াত ধরে',
    listen: 'শুনুন', pause: 'বিরতি', resume: 'পুনরায়', home: 'হোম', quran: 'কুরআন', mosques: 'মসজিদ',
    translation_off: 'অনুবাদ নেই', arabic_only: 'শুধু আরবি',
    nav_prayer: 'নামাজ', nav_qibla: 'কিবলা', nav_mosques: 'মসজিদ', nav_settings: 'সেটিংস',
    select_language: 'ভাষা নির্বাচন', all_reciters: 'সব ক্বারী', reading_translation_title: 'পাঠের অনুবাদ',
   
  }
};
function appLang() { return Store.get('app.lang', 'en') || 'en'; }
function L(key) {
  const d = LANG_STR[appLang()] || LANG_STR.en;
  return d[key] || (LANG_STR.en[key] || key);
}
/* re-render the whole UI when the language changes */
function applyAppLang(code) {
  Store.set('app.lang', code || 'en');
  try {
    const rtl = (APP_LANGS[code] || {}).rtl;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  } catch (e) {}
  /* v2.13: the visible chrome follows — nav tabs first. */
  try {
    const navMap = { home: 'nav_prayer', qibla: 'nav_qibla', quran: 'quran', mosques: 'nav_mosques', settings: 'nav_settings' };
    document.querySelectorAll('nav button[data-page]').forEach(b => {
      const key = navMap[b.dataset.page];
      if (!key) return;
      const ic = b.querySelector('.tab-ic');
      b.innerHTML = '<span class="tab-ic">' + (ic ? ic.innerHTML : '') + '</span>' + L(key);
    });
  } catch (e) {}
  try {
    const nm = (APP_LANGS[code] || {}).name || 'English';
    const h = $('hub-lang-sub'); if (h) h.textContent = nm;
    const s = $('set-lang-sub'); if (s) s.textContent = nm;
  } catch (e) {}
  try { renderSettingsHub(); } catch (e) {}
  try { renderJumuah(); } catch (e) {}
  try { quranUiSync(); } catch (e) {}
}
function openLanguageSheet() {
  khBindMenuCloser();
  openSheet('Select language', 'The whole app follows this choice');
  const b = $('sheet-body');
  b.innerHTML = '<div class="hint" style="padding:2px 0 8px">Settings rows, page titles and the main buttons re-render instantly. Quran text and translations stay in their own language.</div><div id="lang-list"></div>';
  const listEl = $('lang-list');
  const cur = appLang();
  Object.entries(APP_LANGS).forEach(([code, info]) => {
    /* v2.15 (user report: "the Use button is not aligned"): the language
       rows reused .kh-act — a THREE-track grid built for khutbah rows
       (Listen / language / Keep ready), so a lone Use button landed in a
       92px first track UNDER the text. .lang-row puts the name on the
       left and ONE full-height Use button on the right, one line. */
    const d = document.createElement('div');
    d.className = 'lang-row';
    d.innerHTML =
      '<div class="lang-name">' + esc(info.name) + (code === cur ? ' <span class="badge">selected</span>' : '') + '</div>' +
      '<div class="lang-dir">' + (info.rtl ? 'RTL' : 'LTR') + '</div>' +
      '<button type="button" class="lang-use">Use</button>';
    const btn = d.querySelector('.lang-use');
    btn.onclick = ev => { ev.stopPropagation(); applyAppLang(code); closeSheet(); toast('Language: ' + info.name); };
    d.onclick = () => { applyAppLang(code); closeSheet(); toast('Language: ' + info.name); };
    listEl.appendChild(d);
  });
}

async function openKhutbahSheetPicker() {
  khBindMenuCloser();
  openSheet("Khutbah for Jumu'ah", 'UAE Awqaf archive · sermons.islamic.network');
  const tok = sheetToken;
  const b = $('sheet-body');
  const chosen = khutbahChoice();
  b.innerHTML = '<div class="hint" style="padding:10px 0">Loading khutbahs…</div>';
  const list = await loadKhutbahs();
  /* the sheet was closed — or replaced by another one — while loading */
  if (tok !== sheetToken || !$('sheet').classList.contains('show')) return;
  if (!list.length) {
    b.innerHTML = '<div class="hint" style="padding:12px 0">The khutbah list needs internet once (it is then saved offline). Try again when online.</div>';
    return;
  }
  b.innerHTML =
    '<div class="hint" style="padding:2px 0 10px">Keep ONE khutbah ready for Friday — the Jumu\'ah banner then plays it. Each row has a single <b>Keep ready</b> button and its language: Arabic by default, tap the language for Urdu, English or any other language that khutbah has.</div>' +
    '<input id="kh-search" type="search" placeholder="Search khutbahs by title or topic…" autocomplete="off" style="width:100%;box-sizing:border-box;margin-bottom:8px;border:1px solid var(--line);border-radius:10px;padding:12px;font-family:inherit;font-size:14px;background:var(--card2);color:var(--text)">' +
    '<div id="kh-list"></div>' +
    '<div class="hint" id="kh-empty" style="display:none;padding:12px 0">No khutbah matches — try another word.</div>';
  const listEl = $('kh-list');
  const rows = [];
  list.forEach((k, i) => {
    const langs = khLangsOf(k);
    const sel = !!(chosen && chosen.date === k.date && chosen.title === k.title);
    const st = { lang: (sel && khUrlOf(k, chosen.lang || 'ar')) ? (chosen.lang || 'ar') : khDefaultLang(k) };
    const row = document.createElement('div');
    row.className = 'kh-row';
    row.dataset.q = (k.title + ' ' + (k.date || '')).toLowerCase();
    /* v2.13.1 (crash fix): the title on the row — ONE global sync
       (khRowsSync) finds the live row by it; no per-row listeners. */
    row.dataset.title = String(k.title || '');
    row.dataset.lang = st.lang || 'ar';        /* v2.22: the code, not the label */
    row.innerHTML =
      '<div class="kh-top">' + (i === 0 ? '<span class="badge">This week</span> ' : '') + esc(k.title) + '</div>' +
      '<div class="kh-date">' + esc(k.date || '') + ' · UAE Awqaf</div>' +
      '<div class="kh-act">' +
        /* v1.4 (user report): a LISTEN preview on every khutbah row —
           the same pattern as the adhan picker. Streams the real mp3. */
        '<button type="button" class="kh-prev sheet-btn ghost" data-u="' + esc(khUrlOf(k, st.lang)) + '">Listen</button>' +
        '<button type="button" class="kh-keep' + (sel ? ' ready' : '') + '"></button>' +
        '<button type="button" class="kh-lang-btn" aria-haspopup="menu" aria-expanded="false"><span></span>' + CS_CHEV + '</button>' +
        '<div class="kh-menu" role="menu"></div>' +
      '</div>';
    const keep = row.querySelector('.kh-keep'), lbtn = row.querySelector('.kh-lang-btn');
    const lbl = lbtn.querySelector('span'), menu = row.querySelector('.kh-menu');
    const paint = () => {
      keep.textContent = sel ? 'Ready ✓' : 'Keep ready';
      row.dataset.lang = st.lang;              /* v2.22: the CODE lives here */
      lbl.textContent = khLangLabel(st.lang);
      /* the URL refreshes with the language so the stop branch never
         compares against a stale data-u */
      prevBtn.dataset.u = khUrlOf(k, st.lang);
      khRowsPaintRow(row, st);
    };
    const closeMenu = () => { menu.classList.remove('open', 'up', 'down'); lbtn.setAttribute('aria-expanded', 'false'); };
    const fill = () => {
      menu.innerHTML = langs.map(l =>
        '<button type="button" role="menuitem" data-l="' + l + '" class="' + (l === st.lang ? 'cs-sel' : '') + '">' +
        esc(khLangLabel(l)) + '<span class="kh-native">' + esc(khLangName(l)) + '</span>' + (l === st.lang ? '<span class="kh-check">✓</span>' : '') + '</button>').join('');
      menu.querySelectorAll('button').forEach(mb => {
        mb.onclick = ev => {
          ev.stopPropagation();
          st.lang = mb.dataset.l;
          closeMenu(); paint();
          /* the kept khutbah changes language for the banner too, and a
             running khutbah switches over to the new language */
          if (sel) {
            Store.set('khutbah.choice', khKeepObj(k, st.lang));
            khutbahBarUpdate(); khutbahSubUpdate();
            if (khState.on && khState.title === k.title) playKhutbah(k, st.lang);
          }
        };
      });
    };
    keep.onclick = () => {
      khCloseMenus();
      Store.set('khutbah.choice', khKeepObj(k, st.lang));
      khutbahBarUpdate(); khutbahSubUpdate(); renderSettingsHub();
      closeSheet();
      /* v2.0 (user report): keeping a khutbah ready must NOT play it now.
         It plays on FRIDAY — or whenever the user taps its Listen. */
      toast("Kept ready — plays on Friday");
    };
    /* v1.4: the row's Listen = network preview of that khutbah.
       v2.12 (user report: "closed my screen, it is STILL playing, no
       play/pause button, nothing — playing OUTSIDE the app"): the row
       Listen used the raw WebView <audio> element (NetPreview), which
       has NO notification, NO shade controls and keeps playing forever
       with the screen off — the only way out was killing the app. Every
       khutbah Listen now goes through the NATIVE stream player (the
       same path as the banner's Play): a real media notification with
       Play/Pause/Stop in the shade, a MediaSession for lock-screen
       controls and headset keys, and the same one-at-a-time rule as
       before. Falls back to the in-page preview only when there is no
       bridge (a plain browser tab). */
    const prevBtn = row.querySelector('.kh-prev');
    if (prevBtn) prevBtn.onclick = ev => {
      ev.stopPropagation();
      const u = khUrlOf(k, st.lang);
      const l = st.lang || khDefaultLang(k) || 'ar';
      /* v2.13 (user report: "the former problem you fixed but created
         this new bug"): the row button is a real TOGGLE on the LIVE
         player. A second tap PAUSES (never restarts), a third resumes,
         and only a different khutbah or an explicit stop ends it. */
      if (khState.on && khState.title === k.title) {
        /* V240-C3 (user report: "if I pause it should stop playing"):
           in the sheet the button is PLAY/STOP, not pause/resume — a tap
           on the LIVE row stops the khutbah outright (the stream, the
           notification, everything). Pause/Resume stays available in the
           FRIDAY banner strip and the phone's own media shade. The
           identity is still the KHUTBAH TITLE (V237-F7/F-C), so a
           language fallback can never make this row re-start its own
           live khutbah. */
        stopKhutbahAudio();
        return;
      }
      if (khState.on) stopKhutbahAudio();          /* another khutbah → switch */
      if (NetPreview.active()) { NetPreview.stop(); }
      if (HAS_BRIDGE && NoorBridge.streamStart) { playKhutbah(k, l); return; }
      /* browser tab fallback: the old in-page preview */
      if (NetPreview.audio && NetPreview.btn === prevBtn) { NetPreview.stop(); return; }
      if (NetPreview.active()) { NetPreview.stop(); return; }
      NetPreview.start(u, prevBtn);
    };
    lbtn.onclick = ev => {
      ev.stopPropagation();
      const opening = !menu.classList.contains('open');
      khCloseMenus(row);
      if (!opening) { closeMenu(); return; }
      fill();
      menu.classList.add('open');
      /* open upwards when the row sits low on the screen */
      const r = lbtn.getBoundingClientRect();
      const up = r.bottom + 230 > window.innerHeight && r.top > 260;
      menu.classList.toggle('up', up);
      menu.classList.toggle('down', !up);
      lbtn.setAttribute('aria-expanded', 'true');
    };
    paint();
    rows.push(row);
    listEl.appendChild(row);
  });
  /* paint the live row right away (before the next player push) */
  khRowsSync();
  const search = $('kh-search');
  if (search) search.oninput = () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    rows.forEach(r => { const ok = !q || r.dataset.q.includes(q); r.style.display = ok ? '' : 'none'; if (ok) shown++; });
    khCloseMenus();
    const emp = $('kh-empty'); if (emp) emp.style.display = shown ? 'none' : '';
  };
}
/* the Friday banner's play button: the KEPT-READY khutbah in its kept
   language; nothing kept → this week's khutbah in Arabic; no list → picker */
async function playChosenKhutbah() {
  const chosen = khutbahChoice();
  const lang = chosen ? (chosen.lang || khDefaultLang(chosen) || 'ar') : 'ar';
  if (chosen && khUrlOf(chosen, lang)) { playKhutbah(chosen, lang, 'banner'); return; }
  const list = await loadKhutbahs();
  const latest = list && list[0];
  if (latest) { playKhutbah(latest, khDefaultLang(latest), 'banner'); return; }
  openKhutbahSheetPicker();
}

/* ============ v1.4: remote-audio preview ============ */
/* ONE shared helper for every "Listen" that plays a NETWORK mp3: the
   khutbah rows (the user: "why not for khutbah like adhan") and the
   daily-verse reciter audio. Mirrors the adhan Preview: one at a time,
   the button flips to a stop state, native playback is paused. */
const NetPreview = {
  audio: null, btn: null, onDone: null, orig: null, tag: null, gen: 0,
  /* v2.0 REWRITE (user report: "explanation is not coming"). The old
     onended handler called this.stop() FIRST — which nulls this.onDone —
     so the follow-up (the verse explanation) NEVER ran. The chain is now
     captured BEFORE any teardown, and stop() only tears down when asked.
     stop() also remembers WHY so a re-tap is a clean restart. */
  start(url, btn, onDone, tag) {
    try {
      this.stop(true);
      const gen = ++this.gen;   /* identifies THIS start call */
      /* v2.27: url may be ONE clip or a LIST of clips (tasbih whole-surah
         dhikr — the card shows every ayah, so Listen plays every ayah).
         The list plays back-to-back through ONE button state: Stop stops
         the whole sequence, and the LAST clip's end finishes it. */
      const urls = Array.isArray(url) ? url.filter(Boolean) : [url];
      this.btn = btn || null; this.onDone = onDone || null; this.tag = tag || null;
      this.orig = btn ? btn.innerHTML : null;   /* icon span preserved */
      this.queue = urls.slice(1);               /* clips after the first */
      if (btn) btn.innerHTML = 'Loading…';
      /* v2.10: was stopQuranAudio + stopKhutbahAudio only — a running
         adhan/reminder preview, bayan or dua kept sounding over the new
         preview. Stop EVERYTHING first (except ourselves). */
      stopAllAudio('net');
      const a = new Audio(urls[0]);
      const gen0 = gen;   /* v2.1: identify THIS element's session */
      this.audio = a;
      /* v2.1 (device bug): a PREVIOUS audio's onended can fire late
         (right after this start) and tear down THIS preview — the user
         taps Listen and nothing plays. Every handler now checks the
         generation: a stale element cannot touch the current preview. */
      const live = () => gen0 === this.gen && this.audio === a;
      a.onplaying = () => { if (live() && btn) btn.innerHTML = '■ Stop'; };
      /* v2.27 (device bug — the frozen Stop button): some Android
         WebViews never fire 'playing' for a cached/second play; the
         button then sat at 'Loading…' (or the old label) forever while
         the sound ran. 'canplay' + 'timeupdate' are the fallbacks: the
         button MUST show Stop once sound is actually moving. */
      a.ontimeupdate = () => { if (live() && btn && btn.innerHTML.indexOf('Stop') < 0) btn.innerHTML = '■ Stop'; };
      a.onended = () => {
        /* v2.27: liveness is the GENERATION, not the element — a queued
           clip's end handler must chain the next clip even though
           this.audio has moved on to a new element. */
        if (gen0 !== this.gen) return;
        /* v2.27: a queued MULTI-CLIP sequence plays the next clip on the
           SAME generation — the button never flickers, Stop still works */
        const nxt = (this.queue && this.queue.length) ? this.queue.shift() : null;
        if (nxt) {
          try {
            const b2 = new Audio(nxt);
            this.audio = b2;
            b2.onplaying = () => { if (gen0 === this.gen && btn) btn.innerHTML = '■ Stop'; };
            b2.ontimeupdate = () => { if (gen0 === this.gen && btn && btn.innerHTML.indexOf('Stop') < 0) btn.innerHTML = '■ Stop'; };
            b2.onended = a.onended;
            b2.onerror = () => {
              if (gen0 !== this.gen) return;
              /* one dead clip in the sequence: keep going with the rest */
              const skip = (this.queue && this.queue.length) ? this.queue.shift() : null;
              if (skip) { try { const c3 = new Audio(skip); this.audio = c3; c3.onended = a.onended; c3.onplaying = b2.onplaying; c3.ontimeupdate = b2.ontimeupdate; c3.onerror = b2.onerror; c3.play().catch(()=>{}); } catch (e) {} return; }
              const done = this.onDone; this.stop(true); if (done) { try { done(); } catch (e) {} }
            };
            b2.play().catch(() => {});
            return;
          } catch (e) { /* fall through to finish */ }
        }
        /* capture the follow-up FIRST, then tear down — this is the fix */
        const done = this.onDone;
        this.stop(true);
        if (done) { try { done(); } catch (e) {} }
      };
      a.onerror = () => {
        if (!live()) return;
        this.stop(true); toast('Could not play that audio — check your connection');
      };
      const pr = a.play();
      if (pr && pr.then) pr.catch(err => {
        /* only act if THIS start call is still current — a stop() or a
           newer start() in between must win (the resurrection race). */
        if (gen !== this.gen) return;
        if (err && /NotAllowed|Abort/i.test(String(err.name))) {
          this.audio = a;   /* autoplay-blocked: keep it, the next tap plays */
          if (btn) btn.innerHTML = this.orig || 'Listen';
          return;
        }
        this.stop(true); toast('Could not play that audio — check your connection');
      });
    } catch (e) { this.stop(true); toast('Could not play that audio'); }
  },
  stop(silent) {
    try {
      this.gen++;   /* invalidate every pending play-callback of ours */
      this.queue = null;   /* v2.27: a stopped multi-clip sequence never resumes */
      if (this.audio) { try { this.audio.pause(); } catch (e) {} this.audio = null; }
      if (this.btn) { if (this.orig) this.btn.innerHTML = this.orig; else this.btn.textContent = 'Listen'; this.btn = null; }
      this.orig = null; this.onDone = null; this.tag = null;
    } catch (e) {}
  },
  active() { return !!(this.audio && !this.audio.paused); }
};

/* ============ boot ============ */
function renderAll() {
  if (!locIsSet()) {
    renderPrayerList(); renderLocBanner();
    /* v3.2.4 BUG FIX: the Settings location row kept the static
       "detecting…" placeholder forever when no location was set — now it
       tells the user to choose. */
    const ls0 = $('loc-sub'); if (ls0) ls0.textContent = 'not set — tap to choose';
    renderHlCard(); renderQiblaRefreshCard(); khutbahBarUpdate(); renderSettingsHub();
    return;
  }   // v3.2.3: no-location state is explicit, never fake
  renderPrayerList();
  renderJumuah();
  renderDates();
  renderProhibited(todayTimes());
  renderLocBanner();
  /* v3.2.4 BUG FIX: the hero city label (hd-loc) was only updated by
     reverseGeocode — a MANUAL city choice left it stale/blank. Set it here
     for every render so both paths stay in sync.
     v3.8.0 AUDIT (U37): the Location row carries the timezone and the age
     of the fix too, and hd-loc is left to renderDates() — it writes the
     richer "city · time zone" version (this line used to overwrite it
     with the bare city name a few lines later). */
  const ls = $('loc-sub'); if (ls && Loc.city) {
    let tzPart = '';
    try { if (Loc.tz) tzPart = ' · ' + Loc.tz.split('/').pop().replace(/_/g, ' '); } catch (e) {}
    const age = locFixAgeText();
    ls.textContent = Loc.city + ' (' + Loc.lat.toFixed(2) + ', ' + Loc.lon.toFixed(2) + ')' + tzPart + (age ? ' · ' + age : '');
  }
  qiblaBearing = qiblaBearingCalc(Loc.lat, Loc.lon);   // recompute for the CURRENT location every render
  updateQiblaUI((qiblaBearing - compassHeading + 360) % 360);
  redrawCompass();
  /* v1.1: everything that depends on the location is refreshed with it —
     the automatic-rule note, the Qibla "update location" card, the khutbah
     strip and the Settings summaries */
  renderHlCard(); renderQiblaRefreshCard(); khutbahBarUpdate(); renderSettingsHub();
}
/* v2.11 (user report: "why the hell is Ramadan using the Urdu
   translation") — THE STALE AUTO-DEFAULT MIGRATION.
   An older version of the app auto-set the Quran listen mode BY LOCATION
   (India/Pakistan → 'ar_ur' — Arabic then URDU) without the user ever
   choosing it. Later versions "keep an older saved choice", so that
   location guess survived every update and every meaning — hadith, verse,
   and the Ramadan dua readings — was read in URDU uninvited.
   THE RULE NOW: a listen mode other than Arabic-only counts as CHOSEN only
   when the user really picked it (the modeChosen flag the pickers set).
   Without that flag, any non-'ar' mode is a leftover auto-default and is
   reset to 'ar' ONCE (this migration writes the flag so it never runs
   again). The Quran translation selector (quran.trans) follows the same
   rule: it only drives meanings in Arabic-only mode and is reset to
   English unless the user really touched it. */
function migrateStaleListenDefaults() {
  try {
    const chosen = +Store.get('quran.modeChosen', 0) || 0;
    const mode = Store.get('quran.mode', 'ar');
    if (!chosen && mode && mode !== 'ar' && LISTEN_MODES[mode]) {
      Store.set('quran.mode', 'ar');
      Store.set('quran.modeChosen', 1);   /* a decision has now been made */
    }
    const transChosen = +Store.get('quran.transChosen', 0) || 0;
    const trans = Store.get('quran.trans', 'en');
    if (!transChosen && trans && trans !== 'en' && TRANSLATIONS[trans] && trans !== 'off') {
      Store.set('quran.trans', 'en');
      Store.set('quran.transChosen', 1);
    }
  } catch (e) {}
}

async function boot() {
  migrateStaleListenDefaults();   /* v2.11: kill the location-guessed Urdu mode before anything reads it */
  applyIcons();
  applyTheme();
  buildThemeGrid();
  initHidingHeader();   /* v1.5: hide on scroll-down, return on scroll-up */
  initSettings();
  initQuran();
  tasbihInit();    /* v2.20: the tasbih page (safe no-op without its DOM) */
  duasInit();     /* v2.20: the duas page */
  learnInit();    /* v2.20: the learn-to-read page */
  try { fqInit(); } catch (e) {}   /* v2.22: the full mushaf reader */
  initAlarmOverlay();
  initNav();
  initLegal();   // v3.3.6: Settings → About & Legal reader
  tzInit();       // v3.3.5: phone-clock vs location warning (buttons + first check)
  /* v3.3.1: replace every native <select> with the themed dropdown component
     (must run AFTER the selects' options are populated by init above) */
  upgradeAllSelects();
  renderDaily();
  renderEvents();
  renderBattery();
  /* v3.7.2 location flow (AUDIT FIX — "location appears to start on load"):
     1. saved location exists → use it immediately, NO permission prompt, NO sheet.
     2. no saved location → NEVER call geolocation from the boot path. The
        FIRST-RUN GATE (welcome → terms → location) owns the first ask, and
        every later ask is a tap on "Use current location". The old boot
        code called getCurrentPosition() directly on first visit — the
        browser's permission prompt fired before any explanation. Now the
        boot path only does a SILENT refresh when the permission is ALREADY
        granted (navigator.permissions), so returning users keep fresh
        times with zero prompts and new users are never surprised. */
  if (locIsSet()) {
    renderAll();
    if (HAS_BRIDGE) { try { Bridge.quickLocation(); } catch (e) {} }
  } else if (HAS_BRIDGE) {
    Bridge.requestLocation();
  } else {
    /* first run in a browser: the onboarding gate (or the location sheet)
       asks with an explanation — never a cold permission prompt on load */
    const gate = document.getElementById('onboard');
    if (gate && !Store.get('onboard.ok', false)) {
      fastLocateIP();          /* v3.2.2 sheet flow, gated behind onboarding */
    } else {
      /* returning user who skipped location: try a SILENT refresh only if
         permission was already granted; otherwise open the choice sheet */
      try {
        if (navigator.permissions && navigator.permissions.query) {
          navigator.permissions.query({ name: 'geolocation' }).then(ps => {
            if (ps && ps.state === 'granted') {
              navigator.geolocation.getCurrentPosition(
                p => window.nativeLoc(p.coords.latitude, p.coords.longitude, 'device'),
                () => fastLocateIP(), { timeout: 8000 });
            } else fastLocateIP();
          }).catch(() => fastLocateIP());
        } else fastLocateIP();
      } catch (e) { fastLocateIP(); }
    }
  }
  renderAll();
  /* v1.0 FIX (the "widget shows nothing" report): push the widget payload
     at EVERY app open when the gate is on. The old flow only pushed inside
     scheduleAllAlarms — which bails silently before its last line (no saved
     location, or the 15-min interval not yet fired). A widget added between
     pushes stayed blank. Also refresh placed instances right now. */
  try { pushWidgetPayload(); } catch (e) {}
  /* v3.1→v3.2: the TTS engine voice still auto-defaults to the listen
     language's voice once (Urdu voice for Urdu listeners…), because the
     same engine reads the hadith/dua meanings. The separate "explanation
     voice" PICKER is gone — the language comes from the Quran settings. */
  try { applyLocationDefaultVoice(); } catch (e) {}
  /* v2.12: re-pin the user's chosen voices to the NATIVE engine at every
     boot. The page saves them in localStorage; the native pinnedVoices
     map is in-memory only, so until now every app restart silently
     dropped the user's choice and fell back to any voice (the "wrong
     voice again after reopening" class of reports). The chosen voice now
     survives restarts — and this is also where the DEFAULT is applied. */
  try { rePinVoicesAtBoot(); } catch (e) {}
  /* v3.2 R2: the listen-mode default follows the location too (English
     voice for Western countries, Urdu for India/Pakistan…) */
  try { applyLocationDefaultListenMode(); } catch (e) {}
  /* v3.7.2 AUDIT FIX: the boot-time mosque pre-fetch is REMOVED. It sent
     the user's coordinates to OpenStreetMap's Overpass service ~4 s after
     every app open, for a feature the user never opened — before any
     explanation. Mosque search now starts ONLY from the Mosques page,
     after a one-time consent note that says coordinates are transmitted.
     (Returning users who already consented see the instant cache exactly
     as before — loadMosques() serves the saved list on the first open.) */
  /* v3.1 (user request): a NEW verse & hadith on every open + auto-rotate
     every 5 minutes — but never while a read is playing. */
  startDailyRotation();
  /* v3.2 R2: the stored QURAN FONT applies at boot too (before any page
     renders its Arabic) */
  try { applyQuranFont(Store.get('quran.font', 'amiri')); } catch (e) {}
  startClock();
  setInterval(renderBattery, 30000);
  /* v2.11 (midnight-angle find): the 60 s refresh re-rendered dates /
     jumuah / prohibited but NOT the prayer list itself — an app left open
     past midnight kept YESTERDAY'S highlight and countdown on the home
     page. The list renders every minute now too (cheap: one re-render). */
  let lastDayKey = dateKeyOf(new Date());
  setInterval(() => {
    renderPrayerList(); renderDates(); renderJumuah(); renderProhibited(todayTimes());
    /* the mosque list re-renders ONLY when the calendar day rolled over —
       a every-minute wipe would kill the user's scroll and filter */
    const dk = dateKeyOf(new Date());
    if (dk !== lastDayKey) { lastDayKey = dk; try { renderMosques(); } catch (e) {} }
  }, 60000);
  setInterval(scheduleAllAlarms, 15 * 60000);
  const veil = $('loading-veil');
  if (veil) veil.style.display = 'none';
  window.__booted = true;   /* v1.2: the widget Read deep-link waits for this */
}
window.showAlarm = showAlarm;
window.hideAlarm = hideAlarm;
window.boot = boot;
document.addEventListener('DOMContentLoaded', boot);
if (document.readyState !== 'loading') boot();