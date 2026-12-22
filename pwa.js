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
    a.play().catch(() => { /* no gesture yet — the overlay + notification still fire */ });
    a.addEventListener('ended', () => { if (PWA.alarm === a) PWA.alarm = null; });
  }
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

  /* the scheduler: fires once per prayer per day, re-armed on wake */
  function checkPrayers() {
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
      const tt = (typeof todayTimes === 'function' && todayTimes()) || null;
      if (!tt || !tt[p]) continue;
      if (nowH - tt[p] >= 0 && nowH - tt[p] < 1 / 60) {
        PWA.fired[stamp] = true;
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
      const nowH = new Date().getHours() + new Date().getMinutes() / 60;
      let last = null;
      for (const p of PRAYERS) if (tt[p] <= nowH && nowH - tt[p] < 0.5) last = { name: p };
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
     DOM surgery. This function injects a brand block and an install row
     INSIDE the nav (both display:none below the breakpoint, so the phone
     layout stays pixel-identical to the APK) and toggles html.pwa-desk
     with the media query. The header, page scroller, sheet and overlays
     adapt purely through pwa.css. */
  function deskRail() {
    const nav = document.querySelector('#app nav') || document.querySelector('nav');
    if (nav && !document.getElementById('pwa-rail-brand')) {
      const brand = document.createElement('div');
      brand.id = 'pwa-rail-brand';
      /* pwa13: the brand mark is the REAL app icon — same crescent the
         phone home screen and the store show, not a look-alike */
      brand.innerHTML =
        '<img class="pwr-logo" src="icons/icon-192.png" alt="" aria-hidden="true">' +
        '<div class="pwr-txt"><div class="pwr-name">Muslim Prayers</div>' +
        '<div class="pwr-tag">v1.0 · prayer times &amp; Quran</div></div>';
      nav.insertBefore(brand, nav.firstChild);

      const foot = document.createElement('div');
      foot.id = 'pwa-rail-foot';
      /* v2.48 (user request: "in side bar you are giving two options install
         app and android apk but instead just give install app when i clcik
         open the different age within itsled"): ONE entry — the in-app
         Install page (features, Android PWA + APK, iPhone Safari steps,
         desktop). Collapsed, it keeps the ↓ mark and opens the SAME page
         ("when the side abr is collapsing you are showing downlaod icon
         when clcik open this same downlaod page"). */
      foot.innerHTML =
        '<div class="pwr-install" id="pwr-install" role="button" tabindex="0">Install app</div>';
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

  /* ---------- 5. THE SIDEBAR RAIL (V31 — rebuilt to the user's spec)
     User request: "the side bar expand collapse — when the side bar is
     open show the window icon to close it, but when closed don't show
     any app icon, just show the window icon; when I click that window
     then show app icon on left then name and arrow to close the side
     bar. And it's feeling slow and stuck — make it smoother."
     · COLLAPSED: the rail shows ONLY the window icon — the app buttons,
       the brand and the install row are hidden completely, not shrunk.
     · OPEN: clicking the window icon expands it — every app button as a
       row (icon on the left, name to its right), with the ARROW at the
       top to close it again.
     · SMOOTH: no more font-size tricks (the old collapse made labels
       snap while the width animated — that was the 'slow and stuck'
       jank). The rail's width eases once (.2s) and the contents fade
       with a GPU transform — both directions feel instant and silky.
     · The navigation auto-collapse (a 140ms timer that snapped the rail
       shut mid-transition on every page change) is GONE: the rail stays
       open until the user closes it or taps outside. */
  function railExtras() {
    const nav = document.querySelector('#app nav') || document.querySelector('nav');
    if (!nav || document.getElementById('pwr-collapse')) return;
    const tog = document.createElement('div');
    tog.id = 'pwr-collapse'; tog.setAttribute('role', 'button'); tog.tabIndex = 0;
    /* the icon: COLLAPSED = the WINDOW mark (the only thing on the rail);
       OPEN = the LEFT ARROW (close the sidebar) */
    tog.innerHTML =
      '<svg class="pwr-ic-win" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3.4" y="4.4" width="17.2" height="15.2" rx="2.6"/>' +
        '<line x1="9.6" y1="4.4" x2="9.6" y2="19.6"/>' +
      '</svg>' +
      '<svg class="pwr-ic-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M14.5 5.5 8 12l6.5 6.5"/>' +
      '</svg>' +
      '<span class="pwr-ic-lbl">Menu</span>';
    nav.insertBefore(tog, nav.firstChild);
    const isColl = () => document.documentElement.classList.contains('rail-collapsed');
    const applyColl = on => {
      document.documentElement.classList.toggle('rail-collapsed', on);
      tog.classList.toggle('is-collapsed', on);
      const lbl = on ? 'Open the sidebar' : 'Close the sidebar';
      tog.title = lbl; tog.setAttribute('aria-label', lbl);
    };
    const setColl = on => {
      applyColl(on);
      try { localStorage.setItem('pwa.rail', on ? '1' : '0'); } catch (e) {}
    };
    const toggleRail = () => setColl(!isColl());
    tog.onclick = toggleRail;
    tog.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleRail(); } };
    /* the stored preference, applied WITHOUT being written back */
    let stored = false;
    try { stored = localStorage.getItem('pwa.rail') === '1'; } catch (e) {}
    applyColl(stored);
    /* tooltips for the app rows */
    nav.querySelectorAll('button[data-page]').forEach(b => {
      const t = (b.textContent || '').trim();
      if (t) b.title = t;
    });
    /* v2.48 request kept: a tap OUTSIDE the rail still folds it away */
    document.addEventListener('click', ev => {
      if (!document.documentElement.classList.contains('pwa-desk')) return;
      if (isColl()) return;
      if (nav.contains(ev.target)) return;
      setColl(true);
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
