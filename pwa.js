/* Muslim Prayers — the PWA layer for the website (v2.42-pwa1).
   The 11 app files ship byte-identical from the Android build; this file
   adds everything a browser needs on top:
     1. service-worker registration (full offline after first load)
     2. WEB REMINDERS — the honest web version of adhan alarms: while the
        site is open (or the installed PWA is alive in the background) a
        scheduler watches nextPrayer() and at each prayer time raises the
        app's own full-screen alarm overlay, plays the same adhan mp3 the
        Android app uses, and posts a notification through the service
        worker. It is NOT a native exact alarm — a browser cannot ring
        hours after it was closed — so the site also offers the Android
        APK for people who need guaranteed alarms.
     3. the install banner — "Install app" (PWA, any platform incl. iOS
        via Add to Home Screen) + "Android APK" (the real app).
     4. the DESKTOP WEBSITE LAYOUT (pwa11): ≥1024px the real bottom nav
        restyles into a left navigation rail and the content goes
        full-width — a proper website on PC, the untouched phone app
        below 1024px.
   Nothing here touches the app's own files; everything is additive. */
(function () {
  'use strict';
  const PWA = { alarm: null, fired: {}, deferred: null, unlocked: false };
  window.__PWA = PWA;

  /* ---------- 0. the full-bleed heuristic is an Android WebView thing ----
     The app decides "full-bleed edge-to-edge screen" from
     screen.height ≈ window.innerHeight. In a plain BROWSER TAB that
     misfires whenever the viewport fills the screen (maximized window,
     F11, headless) and draws the 28px status band + lifts the nav —
     things that belong to a full-bleed Android app, not a tab. In a tab,
     browser chrome or real env(safe-area-inset-*) already protect the
     edges, so we force the "inset" reading. Installed/standalone PWAs
     (display-mode: standalone) KEEP the real heuristic — there it is
     correct. The getter returns innerHeight*1.02+2 so the app's
     innerH >= scrH*0.985 test is false at any viewport size. */
  (function fixTabFullBleed() {
    try {
      const standalone = matchMedia('(display-mode: standalone)').matches ||
        navigator.standalone === true;
      if (standalone) return;
      Object.defineProperty(window.screen, 'height', {
        configurable: true,
        get() { return Math.ceil((window.innerHeight || 0) * 1.02) + 2; }
      });
      window.dispatchEvent(new Event('resize'));
    } catch (e) {}
  })();

  /* ---------- 1. service worker ---------- */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    /* V246 (the "it did not change anywhere" report): when a new build is
       deployed, the fresh worker installs in the background and (via
       skipWaiting) takes over at once — but the page on screen keeps
       running the OLD code until the next load, which is exactly how a
       correctly-uploaded fix can still look like "nothing changed".
       Returning visitors now get a toast and ONE automatic reload the
       moment the new version takes control. First-time visitors (no
       controller yet) are never reloaded. */
    const wasControlled = !!navigator.serviceWorker.controller;
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' })
        .then(reg => { PWA.sw = reg; checkNotify(); })
        .catch(() => {});
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!wasControlled || PWA.__updatedReload) return;
      PWA.__updatedReload = true;
      try { if (typeof toast === 'function') toast('Muslim Prayers updated — loading the new version'); } catch (e) {}
      setTimeout(() => { try { location.reload(); } catch (e) {} }, 350);
    });
  }

  /* ---------- audio unlock: browsers require one gesture before audio —
     any tap on the page primes the adhan for later ---------- */
  const unlock = () => {
    if (PWA.unlocked) return;
    PWA.unlocked = true;
    try {
      const a = new Audio();
      a.src = 'adhan/nafees.mp3'; a.muted = true; a.volume = 0;
      a.play().then(() => a.pause()).catch(() => {});
    } catch (e) {}
  };
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, unlock, { once: true, passive: true }));

  /* ---------- 2. WEB REMINDERS ---------- */
  function notify(body) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const n = navigator.serviceWorker && PWA.sw;
      if (n) PWA.sw.active && PWA.sw.active.postMessage({ type: 'prayer-notification', title: 'Muslim Prayers', body: body, tag: Date.now() });
      else new Notification('Muslim Prayers', { body: body, icon: 'icons/icon-192.png' });
    } catch (e) {}
  }

  function playWebAdhan(key) {
    stopWebAdhan();
    const a = new Audio('adhan/' + encodeURIComponent(key || 'nafees') + '.mp3');
    a.loop = false; a.preload = 'auto';
    PWA.alarm = a;
    PWA.adhanFallback = false;
    /* pwa38 (v3.8.1 — "adhan alarms are not ringing"): the live deploy was
       missing the whole adhan/ folder, so play() rejected silently and a
       prayer time passed with NO sound at all. Every failure path now
       falls back to a gentle three-tone chime (WebAudio, no file needed),
       so a reminder ALWAYS makes a sound, and the user is told why. */
    a.addEventListener('error', () => { if (PWA.alarm === a) webAdhanFallback(key); });
    a.play().catch(() => { if (PWA.alarm === a) webAdhanFallback(key); });
    a.addEventListener('ended', () => { if (PWA.alarm === a) PWA.alarm = null; });
  }
  /* the fallback: 3 descending tones, ~4 s — a chime, not a fake adhan —
     plus an honest toast naming the real cause (file missing / no gesture) */
  function webAdhanFallback(key) {
    if (PWA.adhanFallback) return;   /* the chime plays once, never twice */
    try {
      const ctx = PWA.audioCtx || (PWA.audioCtx = new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); }
      const t0 = ctx.currentTime;
      [880, 660, 523].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + i * 1.1);
        g.gain.exponentialRampToValueAtTime(0.32, t0 + i * 1.1 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 1.1 + 1.0);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + i * 1.1); o.stop(t0 + i * 1.1 + 1.05);
      });
      PWA.adhanFallback = true;
    } catch (e) {}
    try { toast('Adhan file not reachable — playing a reminder chime instead. Re-install the app or update to load the adhan audio.'); } catch (e) {}
  }
  window.__playWebAdhan = playWebAdhan;
  window.__webAdhanState = () => ({ playing: !!PWA.alarm, fallback: !!PWA.adhanFallback });
  function stopWebAdhan() {
    if (PWA.alarm) { try { PWA.alarm.pause(); PWA.alarm.currentTime = 0; } catch (e) {} PWA.alarm = null; }
  }
  window.__stopWebAdhan = stopWebAdhan;

  /* the overlay's own Stop/Snooze buttons hide the banner via hideAlarm()
     → Bridge.stopAdhan() (a no-op without the Android bridge). We watch
     the overlay and stop our audio with it, plus patch the clicks. */
  setInterval(() => {
    const ov = document.getElementById('alarm-overlay');
    if (ov && !ov.classList.contains('show') && PWA.alarm) stopWebAdhan();
  }, 700);
  document.addEventListener('click', ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('#alarm-overlay button');
    if (b && PWA.alarm) setTimeout(stopWebAdhan, 60);
  });

  /* the scheduler: fires once per prayer per day, re-armed on wake.
     v3.8.1: the fired map ALSO persists to localStorage — a reload inside
     the 60-second window used to re-fire the same prayer (double adhan). */
  function checkPrayers() {
    if (typeof NoorBridge !== 'undefined' && NoorBridge) return;
    if (typeof nextPrayer !== 'function' || typeof azanFired !== 'function') return;
    let np;
    try { np = nextPrayer(); } catch (e) { return; }
    if (!np || !np.at || np.noLoc) return;
    const now = new Date();
    const nowH = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    /* a prayer "boundary" passes when its time is within the last 60 s */
    const day = now.toDateString();
    const prev = prevPrayer();
    for (const p of (prev ? [prev.name] : [])) {
      const stamp = day + ':' + p;
      if (PWA.fired[stamp]) continue;
      /* the persisted guard: already fired before a reload in this same day+minute window */
      try {
        const last = JSON.parse(localStorage.getItem('noor.webfired') || '{}');
        if (last.stamp === stamp && now.getTime() - (last.at || 0) < 120000) { PWA.fired[stamp] = true; continue; }
      } catch (e) {}
      const tt = (typeof todayTimes === 'function' && todayTimes()) || null;
      if (!tt || !tt[p]) continue;
      if (nowH - tt[p] >= 0 && nowH - tt[p] < 1 / 60) {
        PWA.fired[stamp] = true;
        try { localStorage.setItem('noor.webfired', JSON.stringify({ stamp: stamp, at: now.getTime() })); } catch (e) {}
        const s = (typeof adhanKey === 'function' && adhanKey()) || 'nafees';
        try { azanFired(p, s, 0, false); } catch (e) {}
        playWebAdhan(s);
        notify('It is time for ' + prayerName(p) + ' — tap to open.');
      }
    }
    /* expose state for tests */
    PWA.next = { name: np.name, inMin: Math.round((np.at - nowH) * 60) };
  }
  function prayerName(p) {
    try { return (window.P_META && P_META[p] && P_META[p].name) || p; } catch (e) { return p; }
  }
  function prevPrayer() {
    try {
      const tt = todayTimes();
      if (!tt) return null;
      /* v3.8.1 (the intermittent missed-adhan fix): this used to floor the
         clock to the MINUTE (no seconds) while checkPrayers uses full
         seconds precision — a prayer starting seconds into a minute
         (18:45:28) was not "the previous prayer" until 18:46:00, so the
         60-second fire window shrank to a sliver and ticks could land
         after it closed. Both clocks now share the same precision, so
         the fire window is always the full 60 seconds. */
      const n = new Date();
      const nowH = n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600;
      let last = null;
      for (const p of PRAYERS) if (tt[p] != null && tt[p] <= nowH && nowH - tt[p] < 0.5) last = { name: p };
      return last;
    } catch (e) { return null; }
  }
  setInterval(checkPrayers, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkPrayers(); });

  /* let people TEST the web reminder from the banner info sheet */
  window.__testWebReminder = function () {
    const s = (typeof adhanKey === 'function' && adhanKey()) || 'nafees';
    try { azanFired('dhuhr', s, 0, true, 'WEB TEST'); } catch (e) {}
    playWebAdhan(s);
    notify('Test reminder — this is how prayer reminders look on the web.');
  };

  /* ---------- notifications: wire the app's own settings row ---------- */
  function checkNotify() {
    if (!('Notification' in window)) return;
    const row = document.getElementById('s-notif');
    if (row && Notification.permission === 'granted') {
      row.classList.remove('off');
      const t = row.querySelector('.s-title'); if (t) t.textContent = 'Notifications on';
    }
  }
  document.addEventListener('click', ev => {
    const row = ev.target && ev.target.closest && ev.target.closest('#s-notif');
    if (!row || !('Notification' in window)) return;
    Notification.requestPermission().then(() => checkNotify());
  });

  /* ---------- 3. v2.48: the pushy banner is GONE — the honest first-run
     flow (welcome → terms & privacy → location) lives in app.html/extras.js,
     and "Install App" is ONE entry: the sidebar foot button + a tile in the
     More hub, both opening the in-app Install page (features + Android
     PWA/APK + iPhone Safari steps). Nothing downloads or begs on first
     open. The install PROMPT event is still captured so the Install page's
     button can offer the browser's own install when available. ---------- */
  addEventListener('beforeinstallprompt', ev => {
    ev.preventDefault();
    PWA.deferred = ev;
  });
  addEventListener('appinstalled', () => {
    try { toast('Installed! Open it from your home screen.'); } catch (e) {}
  });

  let APK_HREF = null;
  fetch('releases.json').then(r => r.json()).then(f => { if (f && f.releases && f.releases[0]) APK_HREF = f.releases[0].apkUrl; }).catch(() => {});

  /* the rail foot button + the More tile both open the in-app Install page
     (user request: "instead just give install app when i clcik open the
     different age within itsled where i can see the features of the app and
     install from there") */
  function openInstallPage() {
    try { if (typeof showPage === 'function') { showPage('install'); return; } } catch (e) {}
    location.href = 'download.html';
  }
  window.__openInstallPage = openInstallPage;
  window.__apkHref = () => APK_HREF;

  /* ---------- 4. the DESKTOP WEBSITE LAYOUT (v2.42-pwa11) ----------
     ≥1024px the app re-shells itself as a desktop WEBSITE: the app's own
     bottom nav is position:fixed, so pwa.css simply restyles THE REAL nav
     into a left navigation rail — same buttons, same click handlers, zero
     DOM surgery. This function injects a brand block, a collapse toggle
     and an install row INSIDE the nav (all display:none below the
     breakpoint, so the phone layout stays pixel-identical to the APK)
     and toggles html.pwa-desk with the media query. The header, page
     scroller, sheet and overlays adapt purely through pwa.css.
     V32 — THE RAIL REBUILT TO THE USER'S OWN SPEC (their sample:
     "Muslim Prayers Sidebar", pasted in full). What it asked for:
     · COLLAPSED = a slim 64px strip where the ICONS stay visible
       (icon-only rows, no labels) — not a rail that hides everything;
     · OPEN = 260px, every row an icon (left) + name (right), the labels
       fading in with a small delay so the width eases first;
     · the icons ANIMATE on hover (the dome lifts, the beads turn and
       pop one by one, the book's pages open, the hands rise, the grid
       squares pop) — springy cubic-bezier curves, .part transforms;
     · hover opens the rail (fine pointers), the brand click PINS it,
       leaving closes it unless pinned — exactly the sample's logic. */
  var RAIL_ICONS = {
    /* Prayer — the mosque: the dome lifts on hover */
    home: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<g class="pwr-part pwr-dome"><path d="M12 3.8c2 1.5 3.1 2.8 3.1 4.3 0 1.8-1.4 3-3.1 3s-3.1-1.2-3.1-3c0-1.5 1.1-2.8 3.1-4.3z"/><path d="M12 3.8V2.6"/></g>' +
        '<path d="M4.8 20v-7.2c0-1 .8-1.8 1.8-1.8h10.8c1 0 1.8.8 1.8 1.8V20"/>' +
        '<path d="M10.3 20v-3.2c0-1 .8-1.8 1.7-1.8s1.7.8 1.7 1.8V20"/>' +
        '<path d="M3.4 20V9.8M20.6 20V9.8"/>' +
        '<path d="M2.6 9.8h1.6M19.8 9.8h1.6"/><path d="M3.4 7.8V6.6M20.6 7.8V6.6"/></svg>',
    /* Tasbih — the beads turn, each bead pops with a stagger */
    tasbih: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<g class="pwr-beads">' +
          '<circle class="pwr-part pwr-bead" cx="12" cy="4.8" r="1.9"/>' +
          '<circle class="pwr-part pwr-bead" cx="17.09" cy="6.91" r="1.9" style="transition-delay:30ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="19.2" cy="12" r="1.9" style="transition-delay:60ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="17.09" cy="17.09" r="1.9" style="transition-delay:90ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="12" cy="19.2" r="1.9" style="transition-delay:120ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="6.91" cy="17.09" r="1.9" style="transition-delay:150ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="4.8" cy="12" r="1.9" style="transition-delay:180ms"/>' +
          '<circle class="pwr-part pwr-bead" cx="6.91" cy="6.91" r="1.9" style="transition-delay:210ms"/>' +
        '</g><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/></svg>',
    /* Quran — the open book: its two pages swing open */
    quran: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<g class="pwr-part pwr-page-l"><path d="M12 6.2C10.2 4.7 7.6 4.1 4.8 4.6v12.8c2.8-.5 5.4.1 7.2 1.6z"/><path d="M7 8.4c1.4-.2 2.7 0 3.8.7"/><path d="M7 11.2c1.4-.2 2.7 0 3.8.7"/></g>' +
        '<g class="pwr-part pwr-page-r"><path d="M12 6.2c1.8-1.5 4.4-2.1 7.2-1.6v12.8c-2.8-.5-5.4.1-7.2 1.6z"/><path d="M17 8.4c-1.4-.2-2.7 0-3.8.7"/><path d="M17 11.2c-1.4-.2-2.7 0-3.8.7"/></g>' +
        '<path d="M12 6.2v12.8"/></svg>',
    /* Dua — the app's OWN emblem, brought back (user report: "our dua
       svg icon was perfect bring that back"): the mihrab-and-hands mark
       from the uploaded dua logo, the exact one the phone nav and the Dua
       page use (app.js ICONS.hands, bolder 1.7 strokes, no debris dots).
       The two hands are one .pwr-hands group — they rise on hover like
       the sample's animated parts. */
    duas: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M5 21c0-7 .2-10.8 2.2-13.4C9 5.2 11 4.4 12 3c1 1.4 3 2.2 4.8 4.6C18.8 10.2 19 14 19 21"/>' +
        '<g class="pwr-part pwr-hands">' +
          '<path d="M8.6 20.5c-.5-2.3-.4-4.6.3-6.3.4-1 .5-2 .3-2.9l.8-2.3c.15-.4.55-.5.8-.2.3.35.4.9.35 1.5l-.2 1.6 1.4-3.1c.2-.45.7-.5.95-.15.28.4.32 1 .17 1.6l-.6 1.9 1.5-2.6c.25-.4.7-.4.95-.05.27.4.25 1 0 1.6l-.8 2 1.1-1.6c.25-.35.65-.3.85.1.2.4.1 1-.15 1.5l-1.2 2.2c-.6 1.1-1.3 2-2.2 2.6-1.2.9-2.1 2-2.6 3.5"/>' +
          '<path d="M15.4 20.5c.5-2.3.4-4.6-.3-6.3-.4-1-.5-2-.3-2.9l-.8-2.3c-.15-.4-.55-.5-.8-.2-.3.35-.4.9-.35 1.5l.2 1.6-1.4-3.1c-.2-.45-.7-.5-.95-.15-.28.4-.32 1-.17 1.6l.6 1.9-1.5-2.6c-.25-.4-.7-.4-.95-.05-.27.4-.25 1 0 1.6l.8 2-1.1-1.6c-.25-.35-.65-.3-.85.1-.2.4-.1 1 .15 1.5l1.2 2.2c.6 1.1 1.3 2 2.2 2.6 1.2.9 2.1 2 2.6 3.5"/>' +
        '</g>' +
        '<path d="M12 9.8c.2 0 .35.15.35.35s-.15.35-.35.35-.35-.15-.35-.35.15-.35.35-.35z" fill="currentColor" stroke="none"/>' +
        '<path d="M8.3 6.9c.18 0 .3.13.3.3s-.12.3-.3.3-.3-.13-.3-.3.12-.3.3-.3z" fill="currentColor" stroke="none"/></svg>',
    /* More — the app grid: the squares pop one after another */
    more: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect class="pwr-part pwr-sq" x="4" y="4" width="6.5" height="6.5" rx="1.8"/>' +
        '<rect class="pwr-part pwr-sq" x="13.5" y="4" width="6.5" height="6.5" rx="1.8" style="transition-delay:60ms"/>' +
        '<rect class="pwr-part pwr-sq" x="4" y="13.5" width="6.5" height="6.5" rx="1.8" style="transition-delay:120ms"/>' +
        '<rect class="pwr-part pwr-sq" x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" style="transition-delay:180ms"/></svg>'
  };
  var RAIL_DL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<g class="pwr-part pwr-dl-arrow"><path d="M12 4v9.5"/><path d="M7.8 10.2L12 14.4l4.2-4.2"/></g>' +
      '<path d="M4.8 15.5v2.7A1.8 1.8 0 0 0 6.6 20h10.8a1.8 1.8 0 0 0 1.8-1.8v-2.7"/></svg>';
  function deskRail() {
    const nav = document.querySelector('#app nav') || document.querySelector('nav');
    if (!nav) return;
    /* V32: the nav rows get real LABEL spans (the raw text node cannot be
       faded/translated on collapse) and the ANIMATED icon set from the
       user's sample — the data-icon hook is dropped so applyIcons() never
       overwrites the animated SVGs. The phone keeps the same buttons with
       the same icons (hover animation simply never fires on touch). */
    nav.querySelectorAll('button[data-page]').forEach(b => {
      const page = b.dataset.page;
      const ic = b.querySelector('.tab-ic');
      if (ic && RAIL_ICONS[page]) {
        ic.removeAttribute('data-icon');
        ic.innerHTML = RAIL_ICONS[page];
      }
      if (!b.querySelector('.pwr-label')) {
        const nodes = Array.from(b.childNodes).filter(n => n.nodeType === 3 && (n.textContent || '').trim());
        if (nodes.length) {
          const span = document.createElement('span');
          span.className = 'pwr-label';
          span.textContent = nodes[nodes.length - 1].textContent.trim();
          nodes.forEach(n => b.removeChild(n));
          b.appendChild(span);
        }
      }
    });
    if (!document.getElementById('pwa-rail-brand')) {
      const brand = document.createElement('div');
      brand.id = 'pwa-rail-brand';
      /* V33 (user reports: "the site icon will change to the window opening
         not separate" + "our app icon on sidebar has borders of the theme …
         remove that border"): there is NO separate toggle row any more —
         the brand mark at the top of the rail IS the toggle. Collapsed it
         shows the real app icon, plain, on NO background tile (no theme
         border); the moment the rail opens — hover or pinned — the badge
         morphs into the window mark, the sample's collapse control.
         Clicking it pins / unpins. */
      brand.innerHTML =
        '<span class="pwr-logo-badge">' +
          '<img src="icons/icon-192.png" alt="" aria-hidden="true">' +
          '<svg class="pwr-logo-win" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect x="3.4" y="4.4" width="17.2" height="15.2" rx="2.6"/>' +
            '<line x1="9.6" y1="4.4" x2="9.6" y2="19.6"/>' +
          '</svg>' +
        '</span>' +
        '<span class="pwr-txt pwr-label"><span class="pwr-name">Muslim Prayers</span>' +
        '<span class="pwr-tag">v1.0 · prayer times &amp; Quran</span></span>';
      brand.setAttribute('role', 'button'); brand.tabIndex = 0;
      brand.title = 'Toggle the sidebar';
      brand.setAttribute('aria-label', 'Toggle the sidebar');
      nav.insertBefore(brand, nav.firstChild);

      const foot = document.createElement('div');
      foot.id = 'pwa-rail-foot';
      foot.innerHTML =
        '<div class="pwr-install" id="pwr-install" role="button" tabindex="0">' +
          '<span class="pwr-install-ic">' + RAIL_DL + '</span>' +
          '<span class="pwr-label pwr-install-lbl">Install app</span></div>';
      nav.appendChild(foot);

      const install = document.getElementById('pwr-install');
      if (install) {
        install.title = 'Install the app — features, Android & iPhone';
        install.setAttribute('aria-label', 'Install the app');
        const doInstall = () => openInstallPage();
        install.onclick = doInstall;
        install.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doInstall(); } };
      }
    }
    const mq = matchMedia('(min-width: 1024px)');
    const apply = on => document.documentElement.classList.toggle('pwa-desk', on);
    apply(mq.matches);
    if (mq.addEventListener) mq.addEventListener('change', e => apply(e.matches));
    else if (mq.addListener) mq.addListener(e => apply(e.matches));
  }

  /* ---------- 5. THE SIDEBAR RAIL OPEN LOGIC (the sample, line by line) ----------
     V33 (user reports: "when hovering on side bar it will open and the
     site icon will change to the window opening not separate" + "on hover
     that app or site icon should change to window"): the separate
     #pwr-collapse row is GONE — the brand badge at the top of the rail is
     the one and only toggle. It shows the plain app icon while the rail
     is collapsed, and morphs into the window mark the moment the rail
     opens (hover or pinned), exactly the sample's behaviour:
     · collapsed rail: the app-icon badge, the five ICON rows (labels
       collapsed to zero width so the icons sit dead-centre), the install
       square — 64px;
     · open rail: 260px, every row icon + name, labels fading in with a
       .08s delay so the width eases first;
     · pointer:fine → entering the rail opens it, leaving closes it,
       unless the brand click PINNED it (persisted, like the sample's
       pinned flag);
     · a tap outside still folds it away (the earlier request, kept). */
  var railPinned = false, railHover = false;
  function railExtras() {
    const nav = document.querySelector('#app nav') || document.querySelector('nav');
    if (!nav) return;
    const brand = document.getElementById('pwa-rail-brand');
    const isColl = () => document.documentElement.classList.contains('rail-collapsed');
    const applyColl = on => {
      document.documentElement.classList.toggle('rail-collapsed', on);
      const lbl = on ? 'Open the sidebar' : 'Pin the sidebar open';
      if (brand) { brand.title = lbl; brand.setAttribute('aria-label', lbl); }
    };
    const sync = () => { applyColl(!(railPinned || railHover)); };
    const setPin = on => { railPinned = on; try { localStorage.setItem('pwa.rail.pin', on ? '1' : '0'); } catch (e) {} sync(); };
    if (brand) {
      /* the badge/window is the ONE toggle, the sample's pinned=!pinned:
         collapsed (or open-by-hover) → click PINS it open; pinned → click
         unpins (it folds when the mouse leaves) */
      brand.onclick = () => setPin(!railPinned);
      brand.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPin(!railPinned); } };
    }
    /* the pinned preference rides along; the initial state is simply
       pinned→open, else collapsed (hover opens instantly on pointers) */
    try { railPinned = localStorage.getItem('pwa.rail.pin') === '1'; } catch (e) {}
    railHover = false;
    sync();
    /* tooltips for the icon-only rows (collapsed) */
    nav.querySelectorAll('button[data-page]').forEach(b => {
      const t = (b.textContent || '').trim();
      if (t) b.title = t;
    });
    /* the sample's hover logic — fine pointers only */
    if (window.matchMedia && matchMedia('(pointer:fine)').matches) {
      nav.addEventListener('mouseenter', () => { railHover = true; sync(); });
      nav.addEventListener('mouseleave', () => { railHover = false; sync(); });
    }
    /* v2.48 request kept: a tap OUTSIDE the rail folds it away (and
       unpins — an explicit dismissal) */
    document.addEventListener('click', ev => {
      if (!document.documentElement.classList.contains('pwa-desk')) return;
      if (isColl()) return;
      if (nav.contains(ev.target)) return;
      railPinned = false; try { localStorage.setItem('pwa.rail.pin', '0'); } catch (e) {}
      sync();
    }, true);
  }

  function fqFullView() {
    const strip = document.getElementById('fq-strip');
    if (!strip || document.getElementById('pwa-fq-full')) return;
    const chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'fq-chip'; chip.id = 'pwa-fq-full';
    chip.title = 'Full view';
    chip.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>' +
      '<span class="fq-chip-lbl">Full view</span>';
    const anchor = document.getElementById('fq-bookmark');
    if (anchor) strip.insertBefore(chip, anchor); else strip.appendChild(chip);
    let obs = null;
    const isRead = () => document.documentElement.classList.contains('pwa-reading');
    const setRead = on => {
      document.documentElement.classList.toggle('pwa-reading', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      chip.title = on ? 'Exit full view' : 'Full view';
      const lbl = chip.querySelector('.fq-chip-lbl');
      if (lbl) lbl.textContent = on ? 'Exit' : 'Full view';
      /* the reader re-measures its strip on resize — feed it one so the
         mushaf stage re-reserves the (now higher) strip correctly */
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      if (on && !obs) {
        obs = new MutationObserver(() => {
          const act = document.querySelector('.page.active');
          if (!act || act.id !== 'page-fullquran') setRead(false);
        });
        obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
      } else if (!on && obs) { obs.disconnect(); obs = null; }
    };
    chip.onclick = () => setRead(!isRead());
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && isRead()) setRead(false);
    });
    const back = document.getElementById('fq-back');
    if (back) back.addEventListener('click', () => { if (isRead()) setRead(false); });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { deskRail(); railExtras(); fqFullView(); });
  else { deskRail(); railExtras(); fqFullView(); }
})();
