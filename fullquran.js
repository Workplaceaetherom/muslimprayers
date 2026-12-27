/* fullquran.js — v2.25 REBUILD (the user's spec, verbatim):
   · "i want quran FULL PAGE not in a box — no borders and no box, like a
     proper quran with pages" → a true full-bleed mushaf: the sheet IS the
     screen; a floating strip carries every control above it.
   · "the transition is very bad… like turning a real book page" → a
     DRAG-FOLLOW 3D turn: the finger drags the sheet (rotateY around the
     spine, a fold shadow sweeping the page beneath); release past the
     halfway point and the turn completes, release early and it settles
     back. Arrows/taps run the same animation hands-free.
   · "it is overlapping — it should NEVER overlap" → the stage reserves
     the strip's measured height (fqLayout()); the strip can never cover
     the text on any phone, font scale or theme.
   · "resume my bookmark and stuff keep above" → Bookmark + Resume chips
     live in the strip, above the page.
   · "learn how to read quran also above" → the Learn chip lives in the
     strip too.
   · "it turned off tajweed inside quran but outside in the listening
     section tajweed was still on" → ONE shared switch: fq.tajweed ==
     quran.tajweed, written everywhere at once (tajweedSync()).
   · Pages break at the 604 Madani mushaf boundaries — continuous flow
     inside each page, no mid-ayah break, no box between them. */
'use strict';

/* V232 (B25 — "the quran verse are not aligned… implement new api so we
   can see proper quran"): the reader now renders the AUTHENTIC MADANI
   MUSHAF PAGE IMAGES from android.quran.com — the same King Fahd
   Complex scans the highly-rated Quran apps use (1024×1656 per page).
   A printed page cannot mis-align: what you see IS the mushaf. The
   bundled text (alquran.cloud quran-uthmani, verified byte-identical)
   stays as an offline "Text" reading mode, selectable in the reader's
   settings. */
/* V36 (user request: "everything should be already in apk so it will
   never fail to load"): the reader's default Madani page images are now
   BUNDLED — all 604 pages ship inside the app (fqpages/pageNNN.png), so
   the printed mushaf reads fully OFFLINE, forever. The CDN stays only
   as the fallback for the high-resolution edition. */
const FQ_IMG_CDN = 'fqpages/page';
const FQ_IMG_CDN_HD = 'https://android.quran.com/data/width_1260/page';
/* v2.48 (user request: "in full quran in page images why only one page
   images see hoe we have indian and pakistani version cant we ahve
   multiple pages there where we can select from"): the image editions —
   the Madani print in standard and high resolution (the only authentic
   page-image editions with a stable public source), plus the INDO-PAK
   pages option which renders the genuine Indo-Pak writing as text pages
   in the reader with the Nastaleeq face — the honest offline counterpart
   (the 13/15-line Indo-Pak prints paginate differently and no public
   CDN serves them; our Indo-Pak pages carry the real South-Asian text,
   selectable like any other edition). */
/* V37 (the deploy fix): the WEBSITE ships the 604 Madani pages as sixteen
   bundled data files (fqdata/fqd-N.js — 38 pages each, loaded one file at
   a time exactly when a page in that range is first opened), so the site
   needs NO 604 separate uploads and every page still reads offline after
   its bundle loads once. The APK keeps its own bundled fqpages/ PNG
   folder and never touches the bundles. Chain on the web: bundled data
   page → fqpages PNG (if the folder was ever uploaded) → the online
   Madani archive. Same images everywhere. */
/* V38-SLIM (user request: "make the apk small — keep the data on the site
   and download it when they ask for fully offline"): the app now ships as
   a ~20 MB APK WITHOUT the 56 MB fqpages/ folder. At runtime it PROBES
   once whether the local folder exists: the big builds keep using it,
   the slim build switches to the website chain — bundle from the live
   site, then KEPT ON THE PHONE in IndexedDB (storage works inside the
   WebView even on file://). The "Make it fully offline" button on the
   Install page pulls all 16 bundles the same way. The full Quran TEXT
   never left the app — text mode is offline in every build, always. */
const FQ_LOCAL_BUNDLE = (typeof HAS_BRIDGE !== 'undefined' && HAS_BRIDGE) ||
                        ((typeof location !== 'undefined') && location.protocol === 'file:');
const FQ_SITE = 'https://workplaceaetherom.github.io/muslimprayers/';
const FQD_PAGES_PER_BUNDLE = 38;
const FQD_BUNDLE_COUNT = 16;
const FQD_LOADING = {};
let FQ_PROBE = null;
function fqdBundleOf(p) {
  return Math.max(0, Math.min(FQD_BUNDLE_COUNT - 1, Math.floor((p - 1) / FQD_PAGES_PER_BUNDLE)));
}
/* does THIS build carry the local fqpages folder? (asked once; a missing
   file on file:// fails instantly, so the probe is near-free) */
function fqHasLocalPages() {
  if (!FQ_LOCAL_BUNDLE) return Promise.resolve(false);
  if (!FQ_PROBE) {
    FQ_PROBE = new Promise(res => {
      try {
        const im = new Image();
        const t = setTimeout(() => res(false), 2500);
        im.onload = () => { clearTimeout(t); res(true); };
        im.onerror = () => { clearTimeout(t); res(false); };
        im.src = FQ_IMG_CDN + '001.png';
      } catch (e) { res(false); }
    });
  }
  return FQ_PROBE;
}
/* ---------- bundle storage (IndexedDB) — the slim build's persistence.
   Falls back silently to memory-only wherever IDB is unavailable. ---------- */
function fqdDB() {
  return new Promise(res => {
    try {
      const rq = indexedDB.open('fqd', 1);
      rq.onupgradeneeded = () => { try { rq.result.createObjectStore('b'); } catch (e) {} };
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => res(null);
      setTimeout(() => res(null), 4000);
    } catch (e) { res(null); }
  });
}
function fqdDBPut(c, obj) {
  return fqdDB().then(db => {
    if (!db) return false;
    return new Promise(res => {
      try {
        const tx = db.transaction('b', 'readwrite');
        tx.objectStore('b').put(obj, c);
        tx.oncomplete = () => res(true);
        tx.onerror = () => res(false);
        tx.onabort = () => res(false);
        setTimeout(() => res(false), 15000);
      } catch (e) { res(false); }
    });
  });
}
function fqdDBGet(c) {
  return fqdDB().then(db => {
    if (!db) return null;
    return new Promise(res => {
      try {
        const rq = db.transaction('b', 'readonly').objectStore('b').get(c);
        rq.onsuccess = () => res(rq.result || null);
        rq.onerror = () => res(null);
        setTimeout(() => res(null), 4000);
      } catch (e) { res(null); }
    });
  });
}
function fqdDBCount() {
  return fqdDB().then(db => {
    if (!db) return 0;
    return new Promise(res => {
      try {
        const rq = db.transaction('b', 'readonly').objectStore('b').count();
        rq.onsuccess = () => res(rq.result || 0);
        rq.onerror = () => res(0);
        setTimeout(() => res(0), 4000);
      } catch (e) { res(0); }
    });
  });
}
/* load one bundle (index c). Website: relative file, cached by the
   service worker. Slim build: IndexedDB first, then the live site, and
   a successful site download is SAVED to IndexedDB for offline reuse.
   keep=false (the offline pack) frees the pages from memory after a
   confirmed save — they rehydrate from IDB on demand. */
function fqEnsureBundle(c, keep) {
  if (keep !== false) keep = true;
  if (!FQD_LOADING[c]) {
    FQD_LOADING[c] = (async () => {
      if (FQ_LOCAL_BUNDLE && !(await fqHasLocalPages())) {
        const saved = await fqdDBGet(c);
        if (saved && saved.pages) {
          if (!window.FQD) window.FQD = {};   /* the site script would have created it */
          for (const k in saved.pages) { try { window.FQD[k] = saved.pages[k]; } catch (e) {} }
          return true;
        }
        return await new Promise(resolve => {
          const sc = document.createElement('script');
          sc.src = FQ_SITE + 'fqdata/fqd-' + c + '.js';
          sc.onload = () => {
            const pages = {};
            const lo = c * FQD_PAGES_PER_BUNDLE + 1,
                  hi = Math.min(604, (c + 1) * FQD_PAGES_PER_BUNDLE);
            for (let i = lo; i <= hi; i++) {
              const k = String(i).padStart(3, '0');
              if (window.FQD && window.FQD[k]) pages[k] = window.FQD[k];
            }
            const got = Object.keys(pages).length > 0;
            if (got) fqdDBPut(c, { pages: pages, at: Date.now() }).then(stored => {
              if (stored && !keep) {
                for (const k in pages) { try { delete window.FQD[k]; } catch (e) {} }
              }
            });
            resolve(got);
          };
          sc.onerror = () => { delete FQD_LOADING[c]; resolve(false); };
          (document.head || document.documentElement).appendChild(sc);
        });
      }
      if (FQ_LOCAL_BUNDLE) return false;      /* full build: local fqpages */
      return await new Promise(resolve => {
        const sc = document.createElement('script');
        sc.src = 'fqdata/fqd-' + c + '.js';
        sc.onload = () => resolve(true);
        sc.onerror = () => { delete FQD_LOADING[c]; resolve(false); };
        (document.head || document.documentElement).appendChild(sc);
      });
    })();
  }
  return FQD_LOADING[c];
}
function fqEnsureData(p) {
  const n = String(Math.max(1, Math.min(604, +p || 1))).padStart(3, '0');
  try { if (window.FQD && window.FQD[n]) return Promise.resolve(true); } catch (e) {}
  if (!FQ_LOCAL_BUNDLE) return fqEnsureBundle(fqdBundleOf(p));
  return (async () => {
    if (await fqHasLocalPages()) return false;   /* the local folder wins */
    return await fqEnsureBundle(fqdBundleOf(p));  /* slim build chain */
  })();
}
/* how many bundles are on this phone RIGHT NOW? (full build: all 16 —
   they ship inside; slim: IndexedDB; website/PWA: the SW core cache) */
async function fqStoredBundles() {
  try {
    if (FQ_LOCAL_BUNDLE) {
      if (await fqHasLocalPages()) return FQD_BUNDLE_COUNT;
      return await fqdDBCount();
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      const core = keys.find(k => k.indexOf('core-') === 0);
      if (!core) return 0;
      const c = await caches.open(core);
      let n = 0;
      for (let i = 0; i < FQD_BUNDLE_COUNT; i++) {
        const u = new URL('fqdata/fqd-' + i + '.js', location.href).href;
        if (await c.match(u)) n++;
      }
      return n;
    }
  } catch (e) {}
  return 0;
}
/* pull every bundle onto this phone — the Make-it-fully-offline engine.
   Already-stored parts resolve instantly, so a retry continues where it
   stopped. onProgress(done, total, okSoFar) fires after each part. */
async function fqDownloadPack(onProgress) {
  const okList = [];
  for (let c = 0; c < FQD_BUNDLE_COUNT; c++) {
    let ok = false;
    try { ok = !!(await fqEnsureBundle(c, false)); } catch (e) { ok = false; }
    okList.push(ok);
    if (onProgress) { try { onProgress(c + 1, FQD_BUNDLE_COUNT, okList.filter(x => x).length); } catch (e) {} }
  }
  return okList;
}
function fqImgUrl(p) {
  let hd = false;
  try { hd = (Store.get('fq', {}).edition === 'hd'); } catch (e) {}
  const n = String(Math.max(1, Math.min(604, p))).padStart(3, '0');
  if (hd) return FQ_IMG_CDN_HD + n + '.png';
  try { if (window.FQD && window.FQD[n]) return window.FQD[n]; } catch (e) {}
  return FQ_IMG_CDN + n + '.png';
}
function fqImgMode(s) { return !(s && s.mode === 'text'); }   /* images = default */

/* V231-FIX (B16): the basmalah-split constants — identical to the
   listening page's renderSurah (incl. the At-Tin/Al-Qadr variant). */
const FQ_BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const FQ_BISM_V = 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيم';
function fqStripBism(t) {
  const a0 = String(t == null ? '' : t).replace(/\ufeff/g, '');
  const n0 = a0.normalize('NFC');
  const nb = FQ_BISM_V.normalize('NFC'), nbs = FQ_BISM.normalize('NFC');
  const use = n0.startsWith(nb) ? FQ_BISM_V : (n0.startsWith(nbs) ? FQ_BISM : null);
  if (!use) return a0;
  return a0.slice(use.length).trim() || a0;
}

/* ---------- state (one source of truth for tajweed) ---------- */
function fqState() {
  let tr = 'ar';
  try {
    const shared = Store.get('quran.trans', 'ar');
    const own = Store.get('fq.transChosen', 0);
    tr = own ? shared : ((shared === 'en' && !Store.get('quran.transChosen', 0)) ? 'ar' : shared);
  } catch (e) {}
  const saved = (typeof Store !== 'undefined' ? Store.get('fq', {}) : {});
  /* V233-FIX (B33 — "setting inside the full quran should not effect our
     listen quran main page… for that we have separate setting"): the
     reader now keeps its OWN tajweed flag and its OWN text size, stored
     in the fq record alone — nothing it saves touches the listening
     page's settings anymore (they were ONE shared key pair before: one
     toggle moved both surfaces, which is exactly what the user does not
     want). First run migrates the old shared value once, then they live
     apart. */
  const savedAny = saved || {};
  const tajw = (savedAny.tajw != null) ? !!savedAny.tajw
             : ((savedAny.tajweed != null) ? !!savedAny.tajweed
             : ((typeof Store !== 'undefined') ? !!Store.get('quran.tajweed', false) : false));
  const scale = (savedAny.scale != null) ? +savedAny.scale : 1;
  /* V244-FQ (the "suad stacked on alif" report): the reader's TEXT mode now
     opens in QPC Hafs — the Quran Publishing Complex's official digital
     typeface of the Madani mushaf itself (the very glyph forms of the King
     Fahd Complex print, correct stacked ligatures, the ۝ verse medallions).
     Before, the default was Amiri and, whenever the bundled fonts failed to
     load (the website's ../fonts/ path bug), the phone's generic Arabic
     font stacked the Uthmani marks on the letters (ص above ا) — hard to
     read. With the fixed font paths + this default, Text mode reads like
     the printed mushaf. Users can still pick any script in settings. */
  const st = Object.assign({ page: 1, bookmark: null, mode: 'img',
                             trans: tr, font: 'qpchafs', showTr: true,
                             tajw: tajw, scale: scale, script: 'uthmani' }, saved, { tajw: tajw, scale: scale });
  return st;
}
function fqSave(s) {
  try {
    /* V233 (B33): everything the reader saves lives in the fq record —
       the listening page's 'quran.tajweed' and 'q.scale' are NEVER
       written from here. V245: 'script' is the reader's OWN writing
       choice (Uthmani ٱ vs Indo-Pak ا) — also kept here alone. */
    Store.set('fq', { page: s.page, bookmark: s.bookmark, mode: s.mode, trans: s.trans,
                      font: s.font, showTr: s.showTr, tajw: !!s.tajw, scale: +s.scale || 1,
                      edition: s.edition === 'hd' ? 'hd' : 'std',
                      script: (s.script === 'indopak' ? 'indopak' : 'uthmani') });
  } catch (e) {}
}
/* V233 (B33): tajweedSync remains the LISTENING page's own switch (its
   toggle, its legend) — the fq reader no longer calls it and it no
   longer writes the reader. */
function tajweedSync(on) {
  try { Store.set('quran.tajweed', !!on); } catch (e) {}
  /* the Quran (listening) page follows immediately if it is alive */
  try {
    if (typeof tajweedToggleRender === 'function') {
      if (on) { renderSurah(); applyTajweed($('quran-body')); tajLegendShow(true); }
      else { tajLegendShow(false); renderSurah(); }
    }
  } catch (e) {}
}

/* ---------- page math: global ayah index of (surah, ayah) ---------- */
function fqGA(n, a) {
  const s = (window.QURAN || []).find(x => x.n === n);
  return s ? (s.start + a - 1) : 0;
}
function fqPageOfGA(g) {
  const P = window.QPAGES || [];
  let lo = 0, hi = P.length - 1, best = 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const gm = fqGA(P[mid][0], P[mid][1]);
    if (gm <= g) { best = mid + 1; lo = mid + 1; } else hi = mid - 1;
  }
  return best;
}
function fqRange(p) {
  const P = window.QPAGES || [];
  const start = fqGA(P[p-1][0], P[p-1][1]);
  const end = (p < P.length) ? fqGA(P[p][0], P[p][1]) - 1 : 6235;
  return [start, end];
}

/* ---------- translation text (bundled first, catalog online) ---------- */
async function fqTrFor(n, ayahIdx, tkey) {
  try {
    const sur = (window.QURAN || []).find(x => x.n === n);
    if (!sur) return '';
    if (tkey === 'off' || tkey === 'ar') return '';
    const t = (typeof TRANSLATIONS !== 'undefined') ? TRANSLATIONS[tkey] : null;
    /* V234-FIX (B35 — the reader's translation slots were EMPTY): the
       reader only knew sur.ur/sur.hk and .fetch entries — the bundled
       English ('en', the very first pick a user makes) has NO .fetch, so
       every 'en' page rendered ZERO translation lines and the Translation
       control looked dead. The reader now resolves a key EXACTLY like the
       listening page: bundled field first (en/ur/hk), catalog/live fetch
       second. */
    if (t && t.field) {
      const f = t.field;
      const arr = (f === 'ur' ? sur.ur : f === 'hk' ? sur.hk : sur.en) || [];
      return String(arr[ayahIdx] == null ? '' : arr[ayahIdx]);
    }
    if (t && t.fetch) {
      const ed = trFetchEd(t);
      const arr = await fetchOnlineTr(ed, n);
      if (arr && arr[ayahIdx] != null) return String(arr[ayahIdx]);
    }
  } catch (e) {}
  return '';
}

/* ---------- layout: the strip can NEVER overlap the page ----------
   The stage's top inset = the strip's real bottom edge, recomputed on
   open, on resize, on font-scale change — by construction zero overlap. */
function fqLayout() {
  const strip = $('fq-strip'), stage = $('fq-stage'), page = $('page-fullquran');
  if (!strip || !stage || !page) return;
  /* the strip is ABSOLUTE inside the reader page (v2.26: fixed put it over
     every other page). Convert its bottom edge to the PAGE's coordinate
     space — that is the stage's inset parent — so the number stays right
     regardless of the scroller's position. */
  const pb = page.getBoundingClientRect();
  const sb = strip.getBoundingClientRect();
  const top = (sb.bottom - pb.top) + 6;
  stage.style.top = Math.max(top, 8) + 'px';
  stage.style.bottom = '0px';
  stage.style.left = '0px';
  stage.style.right = '0px';
}

/* ---------- render one sheet (page p) into a detached element ---------- */
async function fqBuildSheet(p) {
  const s = fqState();
  /* V37: on the WEBSITE the bundled data page (fqdata/fqd-N.js) is
     fetched first — one small file per 76-page stretch, cached by the
     browser/service worker after the first view. APK builds skip this
     (their pages ship inside the app) and go straight to the image. */
  try { await fqEnsureData(p); } catch (e) {}
  /* V232 (B25): the DEFAULT sheet is the authentic Madani mushaf PAGE
     IMAGE — the printed page itself, exactly as the King Fahd Complex
     publishes it. Nothing to align, nothing to typeset: it IS the
     Quran. The WebView keeps fetched images in its HTTP cache, so
     viewed pages also work offline afterwards; a first view of a new
     page needs the internet once (the placeholder says so honestly). */
  if (fqImgMode(s)) {
    const sheet = document.createElement('div');
    sheet.className = 'fq-sheet fq-img-sheet';
    sheet.dataset.p = p;
    sheet.tabIndex = 0;
    sheet.setAttribute('role', 'document');
    sheet.setAttribute('aria-label', 'Quran page ' + p);
    sheet.innerHTML =
      '<div class="fq-img-wrap">' +
        '<img class="fq-img" src="' + fqImgUrl(p) + '" alt="Mushaf page ' + p + '" decoding="async" draggable="false">' +
        '<div class="fq-img-load" id="fq-img-load-' + p + '"><span data-icon="book"></span><b>Page ' + p + '</b><span>loading the mushaf page…</span></div>' +
      '</div>';
    const img = sheet.querySelector('.fq-img');
    const load = sheet.querySelector('.fq-img-load');
    if (img && load) {
      img.onload = () => { try { load.remove(); } catch (e) {} };
      img.onerror = () => {
        /* V36: the LOCAL bundled page failed (only possible on a site
           build without the fqpages/ folder) — fall back to the online
           Madani archive once before showing any error. */
        if (img.dataset.fb !== '1') {
          img.dataset.fb = '1';
          img.src = 'https://android.quran.com/data/width_1024/page' + String(p).padStart(3, '0') + '.png';
          return;
        }
        load.className = 'fq-img-load fq-img-err';
        load.innerHTML = '<b>Page ' + p + ' needs the internet once</b>' +
          '<span>The mushaf pages are kept on this phone after they load once. Check your connection and retry — or switch to the Text mode below.</span>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
            '<button type="button" class="sheet-btn" data-fq-retry="' + p + '">Retry page ' + p + '</button>' +
            '<button type="button" class="sheet-btn ghost" data-fq-textmode>Read as text</button>' +
          '</div>';
        load.querySelectorAll('[data-fq-retry]').forEach(btn => {
          btn.onclick = () => { const src = img.src; img.src = ''; img.src = src; };
        });
        const tb = load.querySelector('[data-fq-textmode]');
        if (tb) tb.onclick = () => { const st = fqState(); st.mode = 'text'; fqSave(st); fqRender(null); fqOpenSettings(); };
      };
      /* the image may already be complete from the HTTP cache */
      if (img.complete && img.naturalWidth > 0) { try { load.remove(); } catch (e) {} }
    }
    return sheet;
  }
  const [g0, g1] = fqRange(p);
  const sheet = document.createElement('div');
  sheet.className = 'fq-sheet';
  sheet.dataset.p = p;
  /* a11y (axe serious: scrollable-region-focusable): the scrollable page
     is keyboard-focusable so switch/keyboard users can scroll the mushaf
     with arrow keys — a reader page is a document, not decoration. */
  sheet.tabIndex = 0;
  sheet.setAttribute('role', 'document');
  sheet.setAttribute('aria-label', 'Quran page ' + p);

  /* V235 (B42): the surah heads now render INLINE at the verse where the
     surah actually starts (see the row loop below) — the old pre-collected
     list floated mid-page starts above the whole page. */

  /* V235-FIX (B42 — "still quran is mixed up… use this api
     https://quran.com/devs… how we are using in listen see how the txt
     is clear"): the reader's text mode is REBUILT on the LAYOUT fronts.
     (1) LAYOUT: the LISTENING page's exact recipe — a 24px AmiriQuran
     card with justified flow and accent-colored verse marks when no
     translation is shown; one block per ayah with the translation UNDER
     it when Show-translation is on (the old inline flow spliced
     translations INTO the Arabic stream — that read as "mixed up").
     (2) HEADS: a surah that starts mid-page now gets its header INLINE
     at the exact verse where it begins — they used to float to the top
     of the page, ahead of the previous surah's last verses.
     V236 (F1): the TEXT SOURCE is the listening page's own Uthmani
     text — see the F1 note at the render function below. */
  /* V236-FIX (F1 — "in full quran i cannot read, it's total black out"):
     v2.35 switched the reader's text to quran.com's API text. On the
     DEVICE that text rendered as black boxes: quran.com's encoding
     drops the pause marks and writes the dagger-alif/hamza sequences
     with tatweels (ـٰ) and U+0654 marks the bundled AmiriQuran subset
     has no glyphs for — and the WebView has no Arabic fallback, so
     every missing glyph renders as a solid box. The LISTENING page's
     text (alquran.cloud Uthmani — the composition this font was built
     for) renders perfectly on the device, and the user's own ask was
     "quran txt how we are using in listen … cant we use from that
     source so we will have clear txt" — so the READER now renders
     exactly that source. The quran.com API stays in the story as the
     verified cross-source: its 6236 ayahs were fetched and compared
     (same words, same verse division; only pause marks and mark
     composition differ) and its page map matched ours 604/604. */
  const qcomAr = (n, a) => {
    const qf = (window.QURAN || []).find(x => x.n === n);
    let t = (qf && (qf.ar || [])[a - 1]) || '';
    if (a === 1 && n > 1 && n !== 9) t = fqStripBism(t);
    return String(t).replace(/\ufeff/g, '').trim();
  };

  const rows = [];
  const trs = [];
  let lastN = 0;
  for (let g = g0; g <= g1; g++) {
    const q = (window.QURAN || []).find(x => x.start <= g && (x.start + x.ayahs) > g);
    if (!q) continue;
    const a = g - q.start + 1;
    rows.push({ q, a, ar: quranAyahAr(q.n, a, null, s.script), newSurah: q.n !== lastN && a === 1 });   /* V247: the genuine edition text */
    lastN = q.n;
    trs.push(s.showTr ? fqTrFor(q.n, a - 1, s.trans) : Promise.resolve(''));
  }
  const trTexts = await Promise.all(trs);

  let html = '<div class="fq-inner">';
  let mushafOpen = false;
  rows.forEach((r, i) => {
    if (r.newSurah) {
      if (mushafOpen) { html += '</div>'; mushafOpen = false; }
      html += '<div class="fq-surah-head"><div class="fq-surah-no">' + esc(String(r.q.n)) + '</div>' +
              '<div class="fq-surah-name">' + esc(r.q.name) + ' · ' + esc(r.q.arabic) + '</div>' +
              '<div class="fq-surah-mean">' + esc(r.q.mean || '') + '</div></div>';
      /* the basmalah at every surah start (except Al-Fatiha & the reprieve) —
         V245: written in the reader's chosen script */
      if (r.q.n !== 1 && r.q.n !== 9) html += '<div class="fq-bism">' + quranBism(s.script) + '</div>';   /* V247: the basmalah in the chosen writing */
    }
    const ayahHtml = '<span class="fq-ayah' + (s.tajw ? ' fq-tj' : '') + '" data-n="' + r.q.n + '" data-a="' + r.a + '" dir="rtl">' +
            esc(stripAyahMark(r.ar)) +
            /* V231-FIX (B16, second half): the ayah-end sign uses ARABIC-
               INDIC numerals (۝ ١٢٣) exactly like the listening page. */
            '<span class="fq-num" title="' + r.q.n + ':' + r.a + '">\u06DD' + (typeof toArabicDigits === 'function' ? toArabicDigits(r.a) : r.a) + '</span></span>';
    const t = (trTexts[i] || '').trim();
    if (s.showTr) {
      /* translation view: one block per ayah (the listening page's 'tr'
         recipe) — the Arabic never has a foreign line spliced INTO it */
      html += '<div class="fq-block">' + ayahHtml +
              (t ? '<span class="fq-tr" dir="auto">' + esc(stripFootnotes(t)) + '</span>' : '') + '</div>';
    } else {
      if (!mushafOpen) { html += '<div class="fq-mushaf" dir="rtl">'; mushafOpen = true; }
      html += ayahHtml;
    }
  });
  if (mushafOpen) html += '</div>';
  html += '</div>';
  sheet.innerHTML = html;

  if (s.tajw) fqPaintTajweed(sheet);
  return sheet;
}
function fqPaintTajweed(rootEl) {
  try {
    rootEl.querySelectorAll('.fq-ayah').forEach(el => {
      if (el.dataset.tajDone === '1') return;
      el.dataset.tajDone = '1';
      const words = (el.textContent || '').split(/(\s+)/);
      el.innerHTML = words.map(seg => /^\s+$/.test(seg) ? ' ' : tajweedWordSpans(seg)).join('');
    });
  } catch (e) {}
}

/* ---------- the LIVE page render (no flip) ---------- */
async function fqRender(dir) {
  const wrap = $('fq-pages'); if (!wrap) return;
  const s = fqState();
  /* V236-F2: TEXT mode is the CONTINUOUS flow (see fqRenderFlow); the
     page-sheet + swipe-turn machinery below stays for the printed IMAGE
     mushaf, where one page really is one sheet. */
  if (!fqImgMode(s)) { await fqRenderFlow(); return; }
  const sheet = await fqBuildSheet(s.page);
  /* a quiet swap when no direction is given (open, bookmark, settings) */
  wrap.innerHTML = '';
  wrap.appendChild(sheet);
  /* mark the turning slot free */
  fqTurning = false;
  fqPaintChrome(s);
  fqSave(s);
  /* v2.25 R2 (the live test caught the async drag lag): PRE-BUILD both
     neighbours in the background, so a swipe turn starts SYNCHRONOUSLY in
     either direction — the finger rotates the sheet on the first move. */
  fqPrerender(s.page + 1);
  fqPrerender(s.page - 1);
}

/* ---------- V236-F2: the CONTINUOUS text flow ----------
   "make it continuous": the reader renders the mushaf as ONE long scroll.
   Page chunks (same builder as the sheet content) append as the user
   nears the bottom and prepend as they near the top — reading never
   breaks on a page seam. The page indicator, juzu label and strip title
   follow the topmost visible chunk, so bookmark / resume / go-to-page /
   the strip arrows all keep working exactly as before. */
let fqFlow = null;      /* { el, first, last, busy, page, scrollRaf } */
function fqFlowKill() {
  if (!fqFlow) return;
  try { if (fqFlow.scrollRaf) cancelAnimationFrame(fqFlow.scrollRaf); } catch (e) {}
  try { if (fqFlow.tick) clearInterval(fqFlow.tick); } catch (e) {}
  fqFlow = null;
}
async function fqBuildChunk(p) {
  const sh = await fqBuildSheet(p);
  const inner = sh.querySelector('.fq-inner') || sh;
  const c = document.createElement('div');
  c.className = 'fq-chunk';
  c.dataset.page = p;
  c.appendChild(inner);
  return c;
}
function fqChunkMark(p) {
  const d = document.createElement('div');
  d.className = 'fq-pmark';
  d.innerHTML = '<span>PAGE ' + p + '</span>';
  return d;
}
async function fqRenderFlow() {
  const wrap = $('fq-pages'); if (!wrap) return;
  const s = fqState();
  fqFlowKill();
  wrap.innerHTML = '';
  const flow = document.createElement('div');
  flow.className = 'fq-flow';
  flow.id = 'fq-flow';
  wrap.appendChild(flow);
  const st = { el: flow, first: s.page, last: s.page, busy: false, page: s.page, scrollRaf: 0 };
  fqFlow = st;
  const c = await fqBuildChunk(s.page);
  c.appendChild(fqChunkMark(s.page));
  flow.appendChild(c);
  flow.scrollTop = 0;
  fqPaintChrome(fqState());
  /* warm one page ahead so the scroll never waits on a build */
  fqFlowAppend();
  /* the scroll brain: track the topmost chunk, extend at both ends */
  const check = () => {
      if (!fqFlow || fqFlow.el !== flow || !flow.isConnected) return;
      /* V236-F2 (the live debug catch): when the reader page is hidden
         (display:none) the flow has ZERO layout — clientHeight and
         scrollHeight are both 0, so 'scrollTop + clientHeight >
         scrollHeight - 900' is ALWAYS true and the watcher would append
         every tick until all 604 pages are built (memory death). No
         layout = no reading position = nothing to do. */
      if (flow.clientHeight < 50) return;
      /* topmost visible chunk = the page the user is reading */
      const chunks = [...flow.querySelectorAll('.fq-chunk')];
      const ref = flow.scrollTop + 90;
      let top = null;
      for (const ch of chunks) {
        if (ch.offsetTop <= ref) top = ch; else break;
      }
      if (top) {
        const pg = +top.dataset.page;
        if (pg && pg !== st.page) {
          st.page = pg;
          const cs = fqState();
          if (cs.page !== pg) { cs.page = pg; fqSave(cs); fqPaintChrome(cs); }
        }
      }
      if (flow.scrollTop + flow.clientHeight > flow.scrollHeight - 900) fqFlowAppend();
      if (flow.scrollTop < 900) fqFlowPrepend();
  };
  const onScroll = () => {
    if (st.scrollRaf) return;
    st.scrollRaf = requestAnimationFrame(() => { st.scrollRaf = 0; check(); });
  };
  flow.addEventListener('scroll', onScroll, { passive: true });
  /* V236-F2 hardening: scroll events alone proved flaky (WebView quirks,
     missed rAF windows) — a light 400 ms watcher re-runs the same check
     while the flow lives, so the mushaf ALWAYS extends at both ends and
     the page indicator never sticks. */
  st.tick = setInterval(() => { if (!fqFlow || fqFlow.el !== flow || !flow.isConnected) { try { clearInterval(st.tick); } catch (e) {} return; } check(); }, 400);
  onScroll();
}
async function fqFlowAppend() {
  const st = fqFlow; if (!st || st.busy) return;
  if (st.el.clientHeight < 50) return;   /* hidden page: never extend */
  const next = st.last + 1;
  if (next > 604) return;
  st.busy = true;
  try {
    const c = await fqBuildChunk(next);
    if (!fqFlow || fqFlow.el !== st.el || !st.el.isConnected) return;
    c.appendChild(fqChunkMark(next));
    st.el.appendChild(c);
    st.last = next;
  } catch (e) {} finally { st.busy = false; }
}
async function fqFlowPrepend() {
  const st = fqFlow; if (!st || st.busy) return;
  if (st.el.clientHeight < 50) return;   /* hidden page: never extend */
  const prev = st.first - 1;
  if (prev < 1) return;
  st.busy = true;
  try {
    const c = await fqBuildChunk(prev);
    if (!fqFlow || fqFlow.el !== st.el || !st.el.isConnected) return;
    c.appendChild(fqChunkMark(prev));
    /* V238-B1 ("when I'm selecting any juzu it's going there and
       automatically scrolling back to juzu 1"): a jump lands the flow at
       scrollTop 0, and the old atTop branch skipped the compensation, so
       every prepended page SHIFTED the view up one page — the 400 ms
       watcher kept seeing scrollTop < 900 and prepended again, an
       uninterrupted backward crawl page by page all the way to juzu 1.
       Backward extension now ALWAYS keeps the reading line still: the
       inserted page's height is added to scrollTop, so the view stays
       exactly where the user is. That same compensation self-stops the
       loop — after one headroom page scrollTop is a full page height
       above the top edge, above the 900 px prepend threshold. */
    const h0 = st.el.scrollHeight;
    const base = st.el.scrollTop;
    st.el.insertBefore(c, st.el.firstChild);
    st.el.scrollTop = base + (st.el.scrollHeight - h0);
    st.first = prev;
  } catch (e) {} finally { st.busy = false; }
}
/* jump inside the flow: loaded chunk → INSTANT land; not loaded → the
   flow rebuilds anchored at that page (also instant — one chunk builds).
   V237-F-A ("when I want to goto a certain juzu page or surah it's
   scrolling and taking time, make it instant"): scrollIntoView's smooth
   mode CRAWLED across every loaded page between here and the target. A
   direct scrollTop assignment lands on the target on the same frame;
   far targets were always a lean rebuild, and that rebuild now shows
   the target chunk immediately (the warm append happens after paint). */
function fqFlowGoto(p) {
  const st = fqFlow; if (!st) return false;
  const ch = st.el.querySelector('.fq-chunk[data-page="' + p + '"]');
  if (!ch) return false;
  st.el.scrollTop = Math.max(0, ch.offsetTop - 4);
  st.page = +p;
  return true;
}
/* the prerender cache — one slot PER DIRECTION, warmed on every settle
   so a swipe in either direction starts synchronously */
let fqPreNext = null, fqPrePrev = null;
async function fqPrerender(p) {
  if (p < 1 || p > 604) return;
  if (!fqImgMode(fqState())) return;   /* V236-F2: flow mode needs no cache */
  const slot = (p > (fqState().page || 0)) ? 'next' : 'prev';
  const cur = slot === 'next' ? fqPreNext : fqPrePrev;
  if (cur && cur.page === p && cur.sheet) return;
  try {
    const sh = await fqBuildSheet(p);
    if (slot === 'next') fqPreNext = { page: p, sheet: sh };
    else fqPrePrev = { page: p, sheet: sh };
  } catch (e) { if (slot === 'next') fqPreNext = null; else fqPrePrev = null; }
}
function fqTakePrerender(p) {
  if (fqPreNext && fqPreNext.page === p && fqPreNext.sheet) {
    const sh = fqPreNext.sheet; fqPreNext = null; return sh;
  }
  if (fqPrePrev && fqPrePrev.page === p && fqPrePrev.sheet) {
    const sh = fqPrePrev.sheet; fqPrePrev = null; return sh;
  }
  return null;
}
function fqPaintChrome(s) {
  const pn = $('fq-page-num'), bm = $('fq-bookmark'), jr = $('fq-juzu-label');
  const main = $('fq-strip-main');
  /* V237-F-B ("remove those arrows on right and left, they are doing
     nothing now — keep them only for the images"): the side page arrows
     are a PRINTED-mushaf control. In the continuous text flow there is
     no page to flip — scrolling IS the reading — so they hide; the
     image mushaf keeps its turn arrows. */
  const stage = $('fq-stage');
  if (stage) stage.classList.toggle('no-arrows', !fqImgMode(s));
  if (pn) pn.textContent = s.page + ' / 604';
  if (jr) {
    const J = window.QJUZ || [];
    let jz = 1;
    const g0 = fqRange(s.page)[0];
    for (let i = 0; i < J.length; i++) { if (fqGA(J[i][0], J[i][1]) <= g0) jz = i + 1; }
    jr.textContent = 'Juzu ' + jz + ' · page ' + s.page + ' / 604';
  }
  if (main) {
    /* the strip title names the surah the page STARTS in — like a real
       mushaf header */
    const P = window.QPAGES || [];
    const [g0] = fqRange(s.page);
    const q = (window.QURAN || []).find(x => x.start <= g0 && (x.start + x.ayahs) > g0);
    main.textContent = q ? q.name : 'Full Quran';
  }
  if (bm) {
    const on = s.bookmark === s.page;
    bm.classList.toggle('on', !!on);
    bm.title = on ? 'Bookmarked — you resume here' : 'Mark this page';
    /* V235-FIX (B43 — "in marker you used icon of location"): a real
       BOOKMARK ribbon, never the location pin; outline when unmarked,
       filled when the page is marked. */
    bm.innerHTML = (window.ICONS ? (on ? ICONS.bookmarkOn : ICONS.bookmark) : '🔖');
  }
  const rs = $('fq-resume');
  if (rs) {
    const has = !!s.bookmark && s.bookmark !== s.page;
    rs.style.display = has ? '' : 'none';
    rs.title = 'Resume page ' + (s.bookmark || s.page);
  }
  const prev = $('fq-prev'), next = $('fq-next');
  if (prev) prev.disabled = s.page <= 1;
  if (next) next.disabled = s.page >= 604;
}

/* ---------- the REAL page turn (drag-follow 3D flip) ----------
   In an Arabic book the spine is on the RIGHT: turning forward lifts the
   LEFT edge and the sheet rotates around the RIGHT spine; the NEXT page
   lies flat beneath. Backward is mirrored. The drag maps 1:1 to the
   rotation angle; release decides: past ~38% → complete with ease-out,
   else → settle back onto the same page.
   v2.25 R2 (the live test found the races): ONE state machine owns the
   gesture from begin() to end() — build() is awaited before any angle
   applies, end() is idempotent, a fast second tap while a turn runs is
   QUEUED (so rapid page flipping keeps advancing, never dropped), and
   every node access is guarded so no half-built turn can crash. */
let fqTurning = false;      /* a turn (or queued tap) is in flight */
let fqAnimId = 0;           /* cancels stale rAF chains */
let fqTapQueue = 0;         /* +1 = queued next, -1 = queued prev */
function fqEased(t) { return t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2; }
function fqAnimateTurn(from, to, ms, sheet, shade, onDone) {
  const t0 = performance.now();
  const id = ++fqAnimId;
  const step = now => {
    if (id !== fqAnimId) return;
    if (!sheet || !sheet.isConnected) { if (onDone) onDone(); return; }
    let t = Math.min(1, (now - t0) / ms);
    const e = fqEased(t);
    fqApplyTurn(sheet, shade, from + (to - from) * e);
    if (t < 1) requestAnimationFrame(step);
    else if (onDone) onDone();
  };
  requestAnimationFrame(step);
}
function fqApplyTurn(sheet, shade, ang) {
  if (!sheet || !sheet.isConnected) return;      /* removed mid-swing: stop */
  const a = Math.max(-180, Math.min(0, ang));
  sheet.style.transform = 'rotateY(' + a + 'deg)';
  sheet.style.webkitTransform = 'rotateY(' + a + 'deg)';
  const p = Math.abs(a) / 180;
  /* V230-FIX (B10): the crest sheen peaks as the page passes vertical
     (sin curve over 0→90°, gone by the landing) — the paper edge
     catching the light at the top of the fold. */
  const crest = Math.sin(Math.min(1, p * 2) * Math.PI * 0.5);
  try { sheet.style.setProperty('--fq-crest', String(crest)); } catch (e) {}
  const sheen = sheet.querySelector(':scope > .fq-crest');
  if (sheen) sheen.style.opacity = String(crest * 0.9);
  if (shade && shade.isConnected) {
    shade.style.opacity = String(Math.min(1, p * 1.15));
    shade.style.width = (8 + p * 42) + '%';
  }
}
/* the turn core: from page s.page toward ±1, dir 'next'|'prev'.
   The incoming sheet comes from the PRERENDER cache when present, so
   the turn starts on the same frame the finger moves. */
async function fqTurn(dir, ms) {
  const s = fqState();
  /* V236-F2: turns are a printed-page act; the text flow scrolls. */
  if (!fqImgMode(s)) return false;
  const target = dir === 'next' ? s.page + 1 : s.page - 1;
  if (target < 1 || target > 604) {
    if (!fqTapQueue) toast(dir === 'next' ? 'End of the mushaf' : 'This is the first page');
    return false;
  }
  const wrap = $('fq-pages'); if (!wrap) return false;
  fqTurning = true;
  const dur = ms || 460;
  const reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  const incoming = fqTakePrerender(target) || (await fqBuildSheet(target));
  const cur = wrap.querySelector('.fq-sheet:not(.turning)');
  if (!cur || !incoming) {
    /* something tore the page down mid-build (page switch): settle */
    fqTurning = false;
    if (incoming) { wrap.innerHTML = ''; wrap.appendChild(incoming); fqPaintChrome(fqState()); }
    return false;
  }
  if (reduce) {
    s.page = target; fqSave(s);
    wrap.innerHTML = ''; wrap.appendChild(incoming);
    fqTurning = false; fqPaintChrome(fqState()); fqDrainQueue();
    return true;
  }
  const swinger = cur.cloneNode(true);
  swinger.classList.add('turning');
  if (dir === 'prev') swinger.classList.add('back');
  swinger.style.transform = 'rotateY(0deg)';
  const shade = document.createElement('div');
  /* V232-FIX (B29): the page pivots at its LEFT edge for BOTH turns —
     forward sweeps the page out to the LEFT (a right→left swipe turns
     the page left, as the user specified), back brings the page in
     FROM the left. The fold shadow therefore always anchors LEFT and
     trails to the right. */
  shade.className = 'fq-foldshade' + (dir === 'prev' ? ' back' : '');
  shade.style.left = '0px';
  shade.style.right = 'auto';
  shade.style.opacity = '0';
  if (dir === 'next') {
    wrap.appendChild(incoming);
    wrap.appendChild(shade);
    wrap.appendChild(swinger);
    cur.style.visibility = 'hidden';
  } else {
    /* the PREVIOUS page itself swings back in from the left: the current
       page stays visible beneath while the incoming folds over it. */
    incoming.classList.add('turning', 'back');
    incoming.style.transform = 'rotateY(-180deg)';
    wrap.appendChild(incoming);
    wrap.appendChild(shade);
  }

  const commit = () => {
    s.page = target; fqSave(s);
    fqAnimId++;
    try { swinger.remove(); } catch (e) {}
    try { if (dir === 'prev' && incoming && incoming.classList) { incoming.classList.remove('turning', 'back'); incoming.style.transform = ''; } } catch (e) {}
    try { shade.remove(); } catch (e) {}
    if (dir === 'next') { cur.style.visibility = ''; }
    else { try { cur.remove(); } catch (e) {} }
    fqTurning = false;
    /* pre-warm BOTH neighbours: the next swipe (either direction)
       starts on the same frame */
    fqPrerender(s.page + 1);
    fqPrerender(s.page - 1);
    fqRender(null).then(() => fqDrainQueue());
  };
  if (dir === 'next') fqAnimateTurn(0, -180, dur, swinger, shade, commit);
  else fqAnimateTurn(-180, 0, dur, incoming, shade, commit);
  return true;
}
/* a tap that arrived mid-turn: run it the moment the sheet lands */
function fqDrainQueue() {
  if (!fqTapQueue) return;
  const q = fqTapQueue; fqTapQueue = 0;
  if (q > 0) fqTurn('next');
  else if (q < 0) fqTurn('prev');
}

/* ---------- drag-follow: the finger IS the turn ---------- */
function fqBindDrag() {
  const stage = $('fq-stage'); if (!stage || stage.__fqBound) return;
  stage.__fqBound = true;
  let x0 = 0, y0 = 0, mode = null, live = null, shade = null, cur = null, raf = 0, w = 1, ended = false;
  const START = 26;      /* px before the gesture commits as a turn */
  const begin = (x, y) => {
    if (fqTurning) return false;
    /* V236-F2: swipe page-turns belong to the PRINTED mushaf sheets — in
       Text mode the continuous flow owns every gesture (vertical scroll;
       horizontal swipes do nothing). */
    if (!fqImgMode(fqState())) return false;
    cur = stage.querySelector('.fq-sheet:not(.turning)');
    if (!cur) return false;
    x0 = x; y0 = y; w = stage.clientWidth || 1; mode = null; ended = false;
    return true;
  };
  const build = dir => {
    /* SYNCHRONOUS from the prerender cache — the sheet rotates on the
       very first move event, no await lag. A cache miss (back-swipe before
       the prerender finished) simply waits for the prerender promise. */
    const s = fqState();
    const target = dir === 'next' ? s.page + 1 : s.page - 1;
    if (target < 1 || target > 604) return null;
    const inc = fqTakePrerender(target);
    if (!inc) {
      /* miss: this turn will not be interactive — bail cleanly and let
         the tap/arrow path handle it after the cache warms */
      fqPrerender(target);
      return null;
    }
    fqTurning = true;
    shade = document.createElement('div');
    /* V232-FIX (B29): left-edge pivot for both directions; the shade
       anchors LEFT and trails right. */
    shade.className = 'fq-foldshade' + (dir === 'prev' ? ' back' : '');
    shade.style.left = '0px';
    shade.style.right = 'auto';
    shade.style.opacity = '0';
    const wrap = $('fq-pages');
    if (dir === 'next') {
      live = cur.cloneNode(true);
      live.classList.add('turning');
      wrap.appendChild(inc);
      wrap.appendChild(shade);
      wrap.appendChild(live);
      cur.style.visibility = 'hidden';
    } else {
      /* the PREVIOUS page itself is the live sheet, starting flipped
       out to the left; a rightward drag brings it home. */
      live = inc;
      live.classList.add('turning', 'back');
      live.style.transform = 'rotateY(-180deg)';
      wrap.appendChild(live);
      wrap.appendChild(shade);
    }
    mode = dir;
    return inc;
  };
  let pendAngle = 0;
  const move = (x, y) => {
    if (!cur || ended) return;
    const dx = x - x0, dy = y - y0;
    if (!mode) {
      if (Math.abs(dx) < START || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      /* LEFT swipe (right→left) = the page turns LEFT to the next page,
         RIGHT swipe (left→right) = the page comes back from the left */
      build(dx < 0 ? 'next' : 'prev');
      return;
    }
    const frac = Math.max(0, Math.min(1, Math.abs(dx) / w));
    /* next: 0 → −150 as the finger drags LEFT; prev: −180 → −30 as the
       finger drags RIGHT (the page follows the finger home). */
    pendAngle = mode === 'next' ? -frac * 150 : -180 + frac * 150;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (live && live.isConnected) fqApplyTurn(live, shade, pendAngle);
    });
  };
  const end = () => {
    if (raf) cancelAnimationFrame(raf);
    if (ended) return;
    ended = true;
    if (!mode || !live || !live.isConnected) {
      /* the drag never built a turn (short flick or build still pending):
         everything unwinds by itself. */
      cur = null; mode = null; live = null; shade = null;
      return;
    }
    const s = fqState();
    const target = mode === 'next' ? s.page + 1 : s.page - 1;
    const m = /rotateY\((-?[\d.]+)deg\)/.exec(live.style.transform || '');
    let ang = m ? Math.max(-180, Math.min(0, parseFloat(m[1]))) : pendAngle || 0;
    if (mode === 'prev' && !m) ang = -180;
    const frac = Math.abs(ang) / 150;
    const _live = live, _shade = shade, _cur = cur, _mode = mode;
    const commit = () => {
      s.page = target; fqSave(s);
      fqAnimId++;
      try { if (_mode === 'prev') { _live.classList.remove('turning', 'back'); _live.style.transform = ''; } else { _live.remove(); } } catch (e) {}
      try { _shade.remove(); } catch (e) {}
      if (_mode === 'next') { if (_cur && _cur.isConnected) _cur.style.visibility = ''; }
      else { try { if (_cur && _cur.isConnected) _cur.remove(); } catch (e) {} }
      fqTurning = false;
      fqRender(null).then(() => fqDrainQueue());
    };
    const settleBack = () => {
      fqAnimId++;
      const done = () => {
        try { if (_mode === 'prev') { _live.remove(); } else { _live.remove(); } } catch (e) {}
        try { _shade.remove(); } catch (e) {}
        if (_mode === 'next' && _cur && _cur.isConnected) _cur.style.visibility = '';
        fqTurning = false;
      };
      fqAnimateTurn(ang, _mode === 'prev' ? -180 : 0, 240, _live, _shade, done);
    };
    if (mode === 'prev') {
      /* how far home did the page come? (frac is measured from 0 —
         for prev the finger's progress toward 0 is what commits) */
      const home = Math.abs(ang) < 110;
      if (home) fqAnimateTurn(ang, 0, 300, _live, _shade, commit);
      else settleBack();
    } else {
      if (frac >= .38) fqAnimateTurn(ang, -180, 300, _live, _shade, commit);
      else fqAnimateTurn(ang, 0, 240, _live, _shade, settleBack);
    }
    cur = null; mode = null; live = null; shade = null;
  };
  /* touch */
  stage.addEventListener('touchstart', e => {
    if (e.touches.length === 1) begin(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  stage.addEventListener('touchend', end, { passive: true });
  stage.addEventListener('touchcancel', end, { passive: true });
  /* mouse (desktop/external testing) */
  let mdown = false;
  stage.addEventListener('mousedown', e => { mdown = begin(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => { if (mdown) move(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (mdown) { mdown = false; end(); } });
}

/* ---------- navigation ---------- */
function fqGo(p, dir) {
  const s = fqState();
  p = Math.max(1, Math.min(604, +p || 1));
  const wrap = $('fq-pages');
  /* v2.25 FIX: boot calls fqGo(s.page) with the SAVED page — the old
     early-return skipped the FIRST render entirely (blank reader). Only
     a real no-op (same page AND a live sheet — or the continuous flow)
     may return early. V236-F2: in Text mode a jump scrolls the flow. */
  const flowEl = document.getElementById('fq-flow');
  if (p === s.page && wrap && (wrap.querySelector('.fq-sheet:not(.turning)') || flowEl)) return;
  if (!fqImgMode(s) && flowEl && p !== s.page) {
    if (fqFlowGoto(p)) { s.page = p; fqSave(s); return; }
  }
  if (dir) { if (p !== s.page) fqTurn(dir); return; }
  /* v2.25 R2 (T4 live finding): a programmatic jump (go-to, resume, boot)
     WINS over queued taps — drop the queue and land the sheet flat;
     never interleave a jump render with a mid-swing commit (that left 3
     sheets behind in the wrap). */
  if (fqTurning || fqTapQueue) {
    fqTapQueue = 0;
    setTimeout(() => { const st = fqState(); st.page = p; fqSave(st); fqRender(null); }, 40);
    return;
  }
  s.page = p; fqSave(s); fqRender(null);
}
function fqNext() {
  /* V236-F2: in the continuous flow the strip arrows advance the PAGE —
     a smooth scroll to the next page boundary, not a sheet flip. */
  if (!fqImgMode(fqState())) { const s = fqState(); fqGo(Math.min(604, (s.page || 1) + 1)); return; }
  if (fqTurning) { fqTapQueue = Math.min(3, fqTapQueue + 1); return; } fqTurn('next');
}
function fqPrev() {
  if (!fqImgMode(fqState())) { const s = fqState(); fqGo(Math.max(1, (s.page || 1) - 1)); return; }
  if (fqTurning) { fqTapQueue = Math.max(-3, fqTapQueue - 1); return; } fqTurn('prev');
}

/* ---------- bookmarks ---------- */
function fqBookmarkToggle() {
  const s = fqState();
  s.bookmark = (s.bookmark === s.page) ? null : s.page;
  fqSave(s);
  fqPaintChrome(s);
  toast(s.bookmark ? 'Marked page ' + s.page + ' — Resume brings you back here' : 'Bookmark removed');
}
/* v2.25 FIX (live test): Resume used fqGo(target, dir) → fqTurn flips ONE
   page from the CURRENT page, so page 1 → 2 instead of 1 → 300. A resume
   JUMPS: render the target directly (a big flip across 300 pages would
   be a blur, not a turn). */
function fqResume() {
  const s = fqState();
  const target = s.bookmark || s.page || 1;
  if (target === s.page) { toast('You are already on your page'); return; }
  fqGo(target);
  toast('Resuming from your marked page ' + target);
}

/* ---------- the settings POPUP (gear chip → sheet) ---------- */
/* V36 (user report: "in full quran when i want to change the font its
   very confusing … we should have clear stuff: reading view, translation,
   arabic writing in which we have uthmani and south asian one, and last
   arabic font … simplify it"): the sheet is now FOUR plain questions in
   reading order —
     1 · READING VIEW — the printed Madani mushaf pages, or clean text
     2 · ARABIC WRITING — Uthmani (Madani) or Indo-Pak (South Asian)
     3 · ARABIC FONT — every bundled face, no hidden filtering
     4 · TRANSLATION — show it while reading + which language
   then text size, Tajweed and Go-to. The old "Mushaf edition" buttons
   that silently reset the writing back to Uthmani (the "it keeps
   jumping to uthmani style" bug) are GONE: changing one thing never
   changes another. */
function fqOpenSettings() {
  const s = fqState();
  openSheet('Reading settings', 'adjust, close, and read peacefully');
  const b = $('sheet-body');
  let transSel;
  try { transSel = document.createElement('select'); transSel.id = 'fq-trans'; fillTranslationSelect(transSel); transSel.value = s.trans; }
  catch (e) { transSel = null; }

  const isImg = fqImgMode(s);
  const fqIP = s.script === 'indopak';

  /* 1 · READING VIEW — the printed mushaf, or text */
  const viewRow =
    '<div class="fq-set-row"><label>1 · Reading view</label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="sheet-btn' + (isImg ? '' : ' ghost') + '" id="fq-view-img" style="margin:0">Printed mushaf pages</button>' +
        '<button type="button" class="sheet-btn' + (!isImg ? '' : ' ghost') + '" id="fq-view-text" style="margin:0">Reading text</button>' +
      '</div>' +
      '<div class="hint" style="flex-basis:100%"><b>Printed mushaf pages</b> — the authentic King Fahd Madani page images. <b>Reading text</b> — clean reflowable text where you choose the writing, font, size and translation below.</div>' +
      (isImg ?
        '<div class="fq-set-row" style="margin-top:8px;border:none;padding:0"><label>Page image quality</label>' +
          '<div style="display:flex;gap:8px">' +
            '<button type="button" class="sheet-btn' + (s.edition !== 'hd' ? '' : ' ghost') + '" id="fq-img-std" style="margin:0">Standard</button>' +
            '<button type="button" class="sheet-btn' + (s.edition === 'hd' ? '' : ' ghost') + '" id="fq-img-hd" style="margin:0">High-res</button>' +
          '</div></div>' : '') +
    '</div>';

  /* 2 · ARABIC WRITING — Uthmani or Indo-Pak. The SAME Quran, same
     words, same pronunciation — only the letter forms differ. Never
     auto-changes: you pick, it stays. */
  const scriptRow =
    '<div class="fq-set-row"><label>2 · Arabic writing</label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="sheet-btn' + (!fqIP ? '' : ' ghost') + '" id="fq-wr-uthmani" style="margin:0">Uthmani — Madani</button>' +
        '<button type="button" class="sheet-btn' + (fqIP ? '' : ' ghost') + '" id="fq-wr-indopak" style="margin:0">Indo-Pak — South Asian</button>' +
      '</div>' +
      '<div class="hint" style="flex-basis:100%">Same Quran, two writings. <b>Uthmani</b> is the Madani mushaf\u2019s orthography (its hamzat al-wa\u1e63l carries the wasla sign \u0671). <b>Indo-Pak</b> is the South-Asian mushaf writing \u2014 plain alifs, explicit sukuns, the waqf marks of the printed Indo-Pak mushaf.</div></div>';

  /* 3 · ARABIC FONT — EVERY face is always offered. Scheherazade New
     carries every mark of the Indo-Pak edition; the Nastaleeq faces are
     the classic South-Asian calligraphy; the others render the Uthmani
     text. Your choice is respected \u2014 nothing jumps anywhere. */
  const fontOpts = Object.keys(QURAN_FONTS).map(k =>
    '<option value="' + k + '"' + (k === s.font ? ' selected' : '') + '>' + esc(QURAN_FONTS[k].name) + '</option>').join('');
  const fontRow =
    '<div class="fq-set-row"><label>3 · Arabic font</label>' +
      '<select id="fq-font">' + fontOpts + '</select>' +
      '<div class="hint" style="flex-basis:100%">For the <b>Indo-Pak</b> writing, <b>Scheherazade New</b> shows every mark of that edition. <b>IndoPak Nastaleeq</b> and <b>KFGQPC Nastaleeq</b> are the flowing South-Asian calligraphy styles. The rest render the Uthmani text \u2014 <b>QPC Hafs</b> is the Madani Complex\u2019s own typeface.</div></div>';

  /* 4 · TRANSLATION — a language beside the Arabic */
  const transRow =
    '<div class="fq-set-row"><label>4 · Translation</label>' +
      '<label class="taj-switch"><input type="checkbox" id="fq-showtr"' + (s.showTr ? ' checked' : '') + '><span class="taj-slider"></span></label>' +
      '<span style="flex-basis:100%;display:block" id="fq-trans-slot"></span>' +
      '<div class="hint" style="flex-basis:100%">Show a translation beside the Arabic while reading \u2014 pick the language below.</div></div>';

  const sizeRow =
    '<div class="fq-set-row"><label>Arabic text size <b id="fq-scale-label" style="color:var(--accent)">' + Math.round((+s.scale || 1) * 100) + '%</b></label>' +
      '<span style="display:flex;gap:8px;align-items:center">' +
      '<button type="button" class="qsize-btn minus" id="fq-scale-minus" aria-label="Smaller text">A\u2212</button>' +
      '<button type="button" class="qsize-btn plus" id="fq-scale-plus" aria-label="Bigger text">A+</button>' +
      '</span></div>';

  b.innerHTML =
    viewRow +
    scriptRow +
    fontRow +
    transRow +
    sizeRow +
    '<div class="fq-set-row"><label>Tajweed Mode</label>' +
      '<label class="taj-switch"><input type="checkbox" id="fq-tajw"' + (s.tajw ? ' checked' : '') + '><span class="taj-slider"></span></label>' +
      '<div class="hint" style="flex-basis:100%">Colors the Arabic by tajweed rule. <b>Tap any colored word</b> to see what to do there. The listening Quran page has its own separate switch.</div>' +
      '<div style="flex-basis:100%;margin-top:6px"><button type="button" class="sheet-btn" id="fq-taj-guide" style="margin:0">Tajweed rules \u2014 what each colour means</button></div></div>' +
    '<div class="fq-set-row"><label>Go to</label>' +
      '<button type="button" class="sheet-btn" id="fq-goto-juzu">Juzu</button>' +
      '<button type="button" class="sheet-btn" id="fq-goto-page">Page</button>' +
      '<button type="button" class="sheet-btn" id="fq-goto-surah">Surah</button></div>' +
    '<div id="fq-goto-slot"></div>' +
    '<div class="hint" style="padding:12px 2px 2px">You resume automatically on the last page you read. The bookmark pins a page you choose.</div>';
  if (transSel) $('fq-trans-slot').appendChild(transSel);

  /* 1 · reading view */
  $('fq-view-img').onclick = () => {
    const st = fqState();
    if (fqImgMode(st)) return;
    st.mode = 'img'; st.edition = st.edition === 'hd' ? 'hd' : 'std';
    fqSave(st); closeSheet(); fqRender(null); toast('The printed Madani mushaf');
  };
  $('fq-view-text').onclick = () => {
    const st = fqState();
    if (!fqImgMode(st)) return;
    st.mode = 'text';          /* the writing & font you chose STAY \u2014 no reset */
    fqSave(st); closeSheet(); fqRender(null);
    toast('Reading text \u2014 your writing, font & size');
  };
  /* image quality (printed view only) */
  const qs_ = $('fq-img-std'), qh = $('fq-img-hd');
  if (qs_) qs_.onclick = () => { const st = fqState(); st.edition = 'std'; fqSave(st); fqOpenSettings(); };
  if (qh) qh.onclick = () => { const st = fqState(); st.edition = 'hd'; fqSave(st); fqOpenSettings(); };

  /* 2 · arabic writing \u2014 switches the SCRIPT only. Your font choice is
     never touched: Scheherazade is RECOMMENDED for Indo-Pak (it carries
     every mark of that edition) but any face stays if you picked it. */
  $('fq-wr-uthmani').onclick = () => {
    const st = fqState();
    if (st.script !== 'indopak') return;
    st.script = 'uthmani'; fqSave(st); fqOpenSettings(); fqRender(null);
    toast('Uthmani writing \u2014 the Madani mushaf text');
  };
  $('fq-wr-indopak').onclick = () => {
    const st = fqState();
    if (st.script === 'indopak') return;
    st.script = 'indopak'; fqSave(st); fqOpenSettings(); fqRender(null);
    toast('Indo-Pak writing \u2014 the South-Asian mushaf text', 3200);
  };

  /* 3 · the font \u2014 one plain select, everything offered, nothing flips */
  $('fq-font').onchange = e => { const st = fqState(); st.font = e.target.value; fqSave(st); fqApplyFont(); fqRender(null); };

  /* 4 · translation */
  if (transSel) transSel.onchange = e => {
    const st = fqState(); st.trans = e.target.value;
    fqSave(st);
    try { Store.set('fq.transChosen', 1); } catch (er) {}
    fqRender(null);
  };
  $('fq-showtr').onchange = e => { const st = fqState(); st.showTr = e.target.checked; fqSave(st); fqRender(null); };

  /* tajweed */
  $('fq-tajw').onchange = e => { const st = fqState(); st.tajw = e.target.checked; fqSave(st); fqRender(null); };
  const tg = $('fq-taj-guide');
  if (tg) tg.onclick = () => { try { closeSheet(); showPage('tajweed'); } catch (e) {} };

  /* size \u2014 clamped 75%\u2026165%, applied instantly */
  {
    const lbl = $('fq-scale-label');
    const scaleSet = d => {
      const st = fqState();
      st.scale = Math.max(0.75, Math.min(1.65, Math.round(((+st.scale || 1) + d) * 100) / 100));
      fqSave(st); fqApplyFont();
      if (lbl) lbl.textContent = Math.round(st.scale * 100) + '%';
    };
    const sm = $('fq-scale-minus'), sp = $('fq-scale-plus');
    if (sm) sm.onclick = () => scaleSet(-0.1);
    if (sp) sp.onclick = () => scaleSet(+0.1);
  }

  $('fq-goto-juzu').onclick = fqGotoJuzu;
  $('fq-goto-page').onclick = fqGotoPage;
  $('fq-goto-surah').onclick = fqGotoSurah;
  try { applyIcons(); } catch (e) {}
}

/* V241-D7 (user report: "in go-to page, when I click juzu it should scroll
   me to the bottom where I can see the juzus — same with page and surah"):
   the Go-to sheet now (a) highlights the tab that is open and (b) scrolls
   the sheet's body so the freshly opened list is in view — no manual hunt. */
function fqGotoMark(btnId) {
  try {
    ['fq-goto-juzu', 'fq-goto-page', 'fq-goto-surah'].forEach(id => {
      const b = $(id); if (b) b.classList.toggle('on', id === btnId);
    });
  } catch (e) {}
}
function fqGotoScroll() {
  try {
    const slot = $('fq-goto-slot'); if (!slot) return;
    requestAnimationFrame(() => {
      try { slot.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    });
  } catch (e) {}
}
function fqGotoJuzu() {
  const J = window.QJUZ || [], H = window.QHIZB || [];
  const slot = $('fq-goto-slot'); if (!slot) return;
  slot.innerHTML =
    '<div class="fq-juzu-grid">' +
    J.map((j, i) => {
      const qs = H.filter(h => (window.QHIZB.indexOf(h) >= i * 8) && (window.QHIZB.indexOf(h) < (i + 1) * 8));
      return '<button type="button" class="fq-jz" data-g="' + fqGA(j[0], j[1]) + '">Juzu ' + (i + 1) +
        '<small>' + j[0] + ':' + j[1] + '</small>' +
        (qs.length ? '<small class="fq-hz">' + qs.map((q, qi) => '<i data-g="' + fqGA(q[0], q[1]) + '" data-hz="1">' + (qi + 1) + '</i>').join('') + '</small>' : '') +
      '</button>';
    }).join('') + '</div>';
  slot.querySelectorAll('.fq-jz').forEach(btn => {
    btn.onclick = () => { fqGo(fqPageOfGA(+btn.dataset.g)); closeSheet(); };
    btn.querySelectorAll('.fq-hz i').forEach(q => {
      q.onclick = ev => { ev.stopPropagation(); fqGo(fqPageOfGA(+q.dataset.g)); closeSheet(); };
    });
  });
  fqGotoMark('fq-goto-juzu');
  fqGotoScroll();
}
function fqGotoPage() {
  const slot = $('fq-goto-slot'); if (!slot) return;
  slot.innerHTML = '<div class="fq-pagerow"><input id="fq-pg-in" type="number" min="1" max="604" placeholder="1–604" inputmode="numeric">' +
    '<button type="button" class="sheet-btn" id="fq-pg-go">Open</button></div>' +
    '<div class="fq-pagethumbs">' + [1, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 604].map(p =>
      '<button type="button" class="fq-pthumb" data-p="' + p + '">' + p + '</button>').join('') + '</div>';
  const go = () => { const v = +$('fq-pg-in').value; if (v >= 1 && v <= 604) { fqGo(v); closeSheet(); } };
  $('fq-pg-go').onclick = go;
  $('fq-pg-in').onkeydown = e => { if (e.key === 'Enter') go(); };
  slot.querySelectorAll('.fq-pthumb').forEach(t => t.onclick = () => { fqGo(+t.dataset.p); closeSheet(); });
  fqGotoMark('fq-goto-page');
  fqGotoScroll();
}
function fqGotoSurah() {
  const slot = $('fq-goto-slot'); if (!slot) return;
  slot.innerHTML = '<div class="fq-juzu-grid fq-surah-grid">' + (window.QURAN || []).map(x =>
    '<button type="button" class="fq-jz" data-g="' + fqGA(x.n, 1) + '">' + esc(x.name) +
    '<small>' + x.n + ' · ' + esc(x.arabic) + '</small></button>').join('') + '</div>';
  slot.querySelectorAll('.fq-jz').forEach(btn => btn.onclick = () => { fqGo(fqPageOfGA(+btn.dataset.g)); closeSheet(); });
  fqGotoMark('fq-goto-surah');
  fqGotoScroll();
}
function fqApplyFont() {
  const s = fqState();
  try { if (typeof applyQuranFont === 'function') applyQuranFont(s.font); } catch (e) {}
  const body = document.querySelector('#fq-pages');
  if (body) {
    body.style.setProperty('--quran-font', (QURAN_FONTS[s.font] || QURAN_FONTS.amiri).css, 'important');
    /* V233 (B33): the READER's own text size — fq.scale, scoped to the
       reader's pages only. The listening page's --q-scale is untouched. */
    body.style.setProperty('--fq-scale', String(Math.max(0.75, Math.min(1.65, +s.scale || 1))));
  }
}

/* ---------- the page pill opens Go-to-page directly ---------- */
function fqBindChrome() {
  const prev = $('fq-prev'), next = $('fq-next');
  if (prev) prev.onclick = fqPrev;
  if (next) next.onclick = fqNext;
  const gear = $('fq-gear'); if (gear) gear.onclick = fqOpenSettings;
  const bm = $('fq-bookmark'); if (bm) bm.onclick = fqBookmarkToggle;
  const rs = $('fq-resume'); if (rs) rs.onclick = fqResume;
  const pn = $('fq-page-num'); if (pn) pn.onclick = fqGotoPageSheet;
  window.addEventListener('resize', () => { try { fqLayout(); } catch (e) {} });
}
function fqGotoPageSheet() { openSheet('Go to page', 'jump anywhere in the mushaf'); fqGotoPage(); }

/* ---------- boot ---------- */
function fqInit() {
  const page = $('page-fullquran'); if (!page) return;
  fqApplyFont();   /* V233 (B33): applies the reader's OWN font AND size */
  fqBindChrome();
  fqBindDrag();
  fqLayout();
  /* the strip height settles after fonts render — re-measure once more */
  setTimeout(() => { try { fqLayout(); } catch (e) {} }, 80);
  /* V36 (user report: "it is not resuming from where i left"): the reader
     opens on the LAST PAGE YOU WERE READING (s.page — updated on every
     scroll of the continuous flow and on every page turn). The old order
     put the BOOKMARK first, so anyone who had once marked a page kept
     landing there instead of where they actually stopped. The marked page
     stays one tap away on the strip (the bookmark button jumps to it). */
  const s = fqState();
  fqGo(s.page || s.bookmark || 1);
}
