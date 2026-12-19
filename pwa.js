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
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' })
        .then(reg => { PWA.sw = reg; checkNotify(); })
        .catch(() => {});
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

  /* ---------- 3. the install / download banner ---------- */
  const BANNER_HTML = `
  <div id="pwa-banner" style="display:none">
    <div class="pb-ic">🕌</div>
    <div class="pb-tx">
      <b>Take Muslim Prayers with you</b>
      <span id="pb-sub">Install the app — works offline, on any phone.</span>
    </div>
    <div class="pb-btns">
      <button id="pb-install" class="pb-b pb-main">Install</button>
      <a id="pb-apk" class="pb-b pb-alt" href="releases.json" download>Android APK</a>
      <button id="pb-more" class="pb-b pb-ghost" aria-label="More info">ⓘ</button>
      <button id="pb-x" class="pb-x" aria-label="Dismiss">×</button>
    </div>
  </div>`;

  function css(n, c) { return n.classList.contains(c); }

  function buildBanner() {
    if (document.getElementById('pwa-banner')) return;
    const host = document.createElement('div');
    host.innerHTML = BANNER_HTML;
    document.body.appendChild(host.firstElementChild);

    /* the APK link + version from the release feed (cache-friendly) */
    fetch('releases.json').then(r => r.json()).then(feed => {
      const rel = feed && feed.releases && feed.releases[0];
      if (!rel) return;
      const a = document.getElementById('pb-apk');
      if (a) { a.href = rel.apkUrl; a.setAttribute('download', rel.apkUrl.split('/').pop()); }
      const sub = document.getElementById('pb-sub');
      if (sub && rel.build) sub.textContent = 'Install the app — works offline. Android ' + rel.build + ' available.';
    }).catch(() => {});

    const b = document.getElementById('pwa-banner');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const dismissed = localStorage.getItem('pwa.banner') === 'off';
    if (!dismissed && !standalone) setTimeout(() => { b.style.display = 'flex'; }, 1800);

    document.getElementById('pb-x').onclick = () => {
      b.style.display = 'none'; localStorage.setItem('pwa.banner', 'off');
    };
    document.getElementById('pb-install').onclick = () => {
      if (PWA.deferred) { PWA.deferred.prompt(); PWA.deferred = null; }
      else openInfo();
    };
    document.getElementById('pb-more').onclick = openInfo;

    if ('onbeforeinstallprompt' in window) {
      addEventListener('beforeinstallprompt', ev => {
        ev.preventDefault(); PWA.deferred = ev; b.style.display = 'flex';
        const i = document.getElementById('pb-install'); if (i) i.textContent = 'Install';
      });
      addEventListener('appinstalled', () => { b.style.display = 'none'; toastInstalled(); });
    }
  }

  function toastInstalled() {
    try {
      toast('Installed! Open it from your home screen.');
    } catch (e) {}
  }

  function openInfo() {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const body =
      '<h3>Install Muslim Prayers</h3>' +
      (ios
        ? '<p><b>iPhone / iPad:</b> tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. The app opens full-screen and works offline.</p>'
        : '<p><b>Android / desktop:</b> your browser menu (⋮) has <b>Install app</b> / <b>Add to Home screen</b> — or use the Install button.</p>') +
      '<p><b>Website reminders:</b> a notification + the adhan ring when the site is open or the installed app is running in the background. For alarms that always ring on time — even days later, screen off — install the Android app below.</p>' +
      '<p style="margin-top:10px"><a href="' + (apkHref() || 'download.html') + '" style="color:#11684e;font-weight:700">Download the Android app (.apk)</a> — the same app, native alarms.</p>' +
      '<p style="margin-top:4px"><button id="pwa-test" style="padding:9px 16px;border:none;border-radius:9px;background:#10684e;color:#fff;font-weight:700">Test a web reminder</button></p>';
    try { openSheet('Install the app', body); } catch (e) {}
    setTimeout(() => {
      const t = document.getElementById('pwa-test');
      if (t) t.onclick = () => { closeSheet(); window.__testWebReminder(); };
    }, 250);
  }
  let APK_HREF = null;
  fetch('releases.json').then(r => r.json()).then(f => { if (f && f.releases && f.releases[0]) APK_HREF = f.releases[0].apkUrl; }).catch(() => {});
  function apkHref() { return APK_HREF; }

  /* add a small "Get the app" hint on the home header (subtle, no layout break) */
  function homeHint() {
    const h = document.getElementById('hero');
    if (!h || document.getElementById('pwa-home-hint')) return;
    const a = document.createElement('a');
    a.id = 'pwa-home-hint';
    a.href = apkHref() || 'download.html';
    a.textContent = '⬇ Install the Android app';
    a.addEventListener('click', ev => {
      if (!apkHref()) { ev.preventDefault(); openInfo(); }
    });
    h.appendChild(a);
  }

  /* ---------- 4. the DESKTOP STAGE side panels (v2.42-pwa6) ----------
     On wide browser tabs the app runs as a centred live-demo column on a
     theme-matched backdrop (pwa.css). These two panels flank it: the
     product intro on the left, "what's inside" on the right. CSS shows
     them only >=1100px and never inside the installed app — this just
     builds the DOM and wires the buttons. */
  function deskStage() {
    if (document.getElementById('pwa-desk-left')) return;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (standalone) return;

    const L = document.createElement('div');
    L.id = 'pwa-desk-left';
    L.innerHTML =
      '<div class="pdl-moon" aria-hidden="true"></div>' +
      '<h2>Muslim Prayers</h2>' +
      '<p class="pdl-tag">v1.0 · prayer times &amp; Quran</p>' +
      '<p class="pdl-body">This is the live app, running in your browser — not a screenshot. Everything works right here: prayer times, the 604-page Quran, the Qibla compass. Install it and it works offline, keeping all your data on your own device.</p>' +
      '<div class="pdl-btns">' +
        '<button class="pdl-main" id="pdl-install">Install app</button>' +
        '<a id="pdl-apk" href="releases.json" download>Android APK</a>' +
      '</div>' +
      '<p class="pdl-about">Prefer a native install? <a href="download.html">Download the Android app →</a></p>';
    document.body.appendChild(L);

    const R = document.createElement('div');
    R.id = 'pwa-desk-right';
    R.innerHTML =
      '<div class="pdr-card"><h3>What&rsquo;s inside</h3><ul>' +
        '<li>Prayer times &amp; adhan reminders</li>' +
        '<li>The full 604-page Quran</li>' +
        '<li>Translations &amp; recitation</li>' +
        '<li>Live Qibla compass</li>' +
        '<li>Duas &amp; a tasbih counter</li>' +
        '<li>6 themes &times; 3 modes · offline</li>' +
      '</ul></div>' +
      '<div class="pdr-tip">📱 <b>Install it:</b> menu (⋮) → Install app — it then opens full-screen and works offline, even days later.</div>' +
      '<div class="pdr-tip">🔔 Web reminders ring while the site is open. The <a href="download.html">Android app</a> rings native alarms on time, every time — even with the screen off.</div>';
    document.body.appendChild(R);

    const install = document.getElementById('pdl-install');
    if (install) install.onclick = () => {
      if (PWA.deferred) { PWA.deferred.prompt(); PWA.deferred = null; }
      else openInfo();
    };
    const apk = document.getElementById('pdl-apk');
    if (apk) {
      const set = href => { if (href) { apk.href = href; apk.setAttribute('download', href.split('/').pop()); } };
      set(apkHref());
      fetch('releases.json').then(r => r.json())
        .then(f => { if (f && f.releases && f.releases[0]) set(f.releases[0].apkUrl); })
        .catch(() => {});
    }
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { buildBanner(); homeHint(); deskStage(); });
  else { buildBanner(); homeHint(); deskStage(); }
  setTimeout(homeHint, 3000);
})();
