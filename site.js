/* site.js — the shared website chrome for Muslim Prayers (v2.42-web2).
   Injects the top navigation and the footer on every page, marks the
   active link, shows the current city, and registers the service
   worker. Each page's own script does its page-specific work; this file
   is only the furniture. */

(function () {
  'use strict';
  const NS = window.NS;

  /* ---------- top navigation ---------- */
  const nav = document.createElement('nav');
  nav.className = 'site';
  nav.setAttribute('aria-label', 'Site');
  nav.innerHTML =
    '<div class="wrap">' +
      '<a class="brand" href="./"><span class="dm" aria-hidden="true"></span>Muslim Prayers</a>' +
      '<div class="links">' +
        '<a href="./" data-pg="home">Home</a>' +
        '<a href="prayer.html" data-pg="prayer">Prayer Times</a>' +
        '<a href="quran.html" data-pg="quran">Quran</a>' +
        '<a href="duas.html" data-pg="duas">Duas</a>' +
        '<a href="qibla.html" data-pg="qibla">Qibla</a>' +
        '<a href="tasbih.html" data-pg="tasbih">Tasbih</a>' +
        '<a href="settings.html" data-pg="settings">Settings</a>' +
      '</div>' +
      '<a class="city" href="prayer.html" id="nav-city" title="Change city">📍 <span id="nav-city-name">Set your city</span></a>' +
      '<a class="getapp" href="download.html">Install app</a>' +
      '<button class="burger" aria-label="Menu" aria-expanded="false">☰</button>' +
    '</div>';
  document.body.insertBefore(nav, document.body.firstChild);

  /* active link */
  const here = document.body.getAttribute('data-page') || '';
  nav.querySelectorAll('.links a').forEach(a => {
    if (a.getAttribute('data-pg') === here) a.classList.add('on');
  });

  /* burger */
  const burger = nav.querySelector('.burger');
  if (burger) burger.onclick = () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  /* city chip */
  function paintCity() {
    const el = document.getElementById('nav-city-name');
    if (!el) return;
    const loc = NS.locIsSet() ? NS.getLoc() : null;
    el.textContent = loc && loc.city ? loc.city : 'Set your city';
  }
  paintCity();
  window.addEventListener('ns:loc', paintCity);

  /* ---------- footer ---------- */
  const yr = new Date().getFullYear();
  const foot = document.createElement('footer');
  foot.className = 'site';
  foot.innerHTML =
    '<div class="wrap">' +
      '<div class="cols">' +
        '<div class="fcol"><b>Muslim Prayers</b>' +
          '<span>A quiet website — and app — for a quiet habit.</span>' +
          '<span>Prayer times · Full Quran · Qibla · Duas · Tasbih</span>' +
        '</div>' +
        '<div class="fcol"><b>Use it</b>' +
          '<a href="prayer.html">Prayer times</a>' +
          '<a href="quran.html">Read the Quran</a>' +
          '<a href="qibla.html">Find the Qibla</a>' +
          '<a href="tasbih.html">Tasbih counter</a>' +
        '</div>' +
        '<div class="fcol"><b>Install</b>' +
          '<a href="download.html">Install the Android app</a>' +
          '<a href="download.html#use-now">Put the site on your home screen</a>' +
          '<a href="releases.json">Release feed</a>' +
          '<a href="privacy.html">Privacy policy</a>' +
        '</div>' +
      '</div>' +
      '<p class="fine">© ' + yr + ' Noor Apps. "Muslim Prayers" is an independent app; not affiliated with any mosque or organization. Your city, theme and bookmarks stay on your device — no accounts, no ads, no tracking.</p>' +
    '</div>';
  document.body.appendChild(foot);

  /* ---------- service worker (offline site) ---------- */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
    });
  }

  /* ---------- fonts for Arabic (local, no CDN) ---------- */
  if (document.fonts && document.fonts.check) {
    try { document.fonts.load('1.4rem "Amiri Quran"'); } catch (e) {}
  }
})();
