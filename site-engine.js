/* site-engine.js — the WEBSITE engine for Muslim Prayers (v2.42-web1).
   The prayer math, Hijri calendar, Qibla bearing, theme system and city
   database access are the SAME code the app uses (copied from app.js /
   app.html verbatim, module-scoped here), so the website and the app
   always agree. Settings are stored under the same "noor.*" keys, so a
   theme or city picked on the website is what the app opens with, and
   the other way round. Every page loads this in <head> BEFORE its
   stylesheet: the theme is applied before first paint (no wrong-theme
   flash), exactly like the app. */

(function () {
  'use strict';

  /* ---------- settings store (same keys as the app) ---------- */
  const Store = {
    get(k, d) { try { const v = localStorage.getItem('noor.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('noor.' + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- themes (10 ids × 3 modes, same mapping as the app) ---------- */
  const THEMES = {
    emeraldglow: ['#0b3d2e', '#17c964', '#4fe3a1'], royalpurple: ['#2a1055', '#7c3aed', '#a78bfa'],
    sunsetgold: ['#4a2408', '#f59e0b', '#fbbf24'], oceanblue: ['#0c2a66', '#3b82f6', '#7db4ff'],
    rosecrimson: ['#4c0d24', '#f43f5e', '#fb7185'], tealmint: ['#04302e', '#14b8a6', '#5eead4'],
    coralpeach: ['#4a1d16', '#fb7233', '#fda26c'], skyindigo: ['#1e1b4b', '#6366f1', '#a5b4fc'],
    forestlime: ['#1a2e05', '#84cc16', '#bef264'], magentanova: ['#3f0733', '#d946ef', '#f0abfc']
  };
  const MIG = { green: 'emeraldglow', ocean: 'oceanblue', indigo: 'skyindigo', plum: 'royalpurple',
    rose: 'rosecrimson', sand: 'sunsetgold', teal: 'tealmint', slate: 'skyindigo' };
  const THEME_NAMES = { emeraldglow: 'Emerald', oceanblue: 'Ocean', royalpurple: 'Purple', sunsetgold: 'Gold',
    rosecrimson: 'Rose', tealmint: 'Teal', coralpeach: 'Coral', skyindigo: 'Indigo',
    forestlime: 'Forest', magentanova: 'Nova' };

  /* apply theme vars to <html> — used before first paint AND on live change */
  function applyTheme(id, mode) {
    id = Store.get('theme', 'royalpurple'); if (MIG[id]) id = MIG[id]; if (!THEMES[id]) id = 'royalpurple';
    mode = Store.get('mode', 'light');
    const t = THEMES[id], hi = t[2], dark = mode !== 'light';
    const root = document.documentElement;
    root.setAttribute('data-accent', id);
    root.className = mode === 'dark' ? 'dark' : (mode === 'amoled' ? 'amoled' : '');
    const s = root.style;
    s.setProperty('--sky1', t[0]); s.setProperty('--sky2', t[1]);
    s.setProperty('--accent', dark ? hi : t[1]); s.setProperty('--accent2', dark ? hi : t[0]);
    s.setProperty('--accent-soft', 'rgba(' + parseInt(hi.slice(1, 3), 16) + ',' + parseInt(hi.slice(3, 5), 16) + ',' + parseInt(hi.slice(5, 7), 16) + ',.16)');
    s.setProperty('--mesh1', 'rgba(' + parseInt(t[0].slice(1, 3), 16) + ',' + parseInt(t[0].slice(3, 5), 16) + ',' + parseInt(t[0].slice(5, 7), 16) + ',.5)');
    s.setProperty('--mesh2', 'rgba(' + parseInt(t[1].slice(1, 3), 16) + ',' + parseInt(t[1].slice(3, 5), 16) + ',' + parseInt(t[1].slice(5, 7), 16) + ',.4)');
    s.setProperty('--mesh3', 'rgba(' + parseInt(t[2].slice(1, 3), 16) + ',' + parseInt(t[2].slice(3, 5), 16) + ',' + parseInt(t[2].slice(5, 7), 16) + ',.35)');
    s.setProperty('--hi', hi);
    return id;
  }
  applyTheme(); /* pre-paint */

  /* ---------- astronomy: prayer times (Meeus) — verbatim from app.js ---------- */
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
    const L = ((280.46646 + 36000.76983 * t) % 360) * DEG;
    const g = ((357.52911 + 35999.05029 * t) % 360) * DEG;
    const e = 0.016708634 - 0.000042037 * t;
    const eps0 = (23.439291 - 0.0130042 * t) * DEG;
    const y = Math.tan(eps0 / 2) ** 2;
    const E = y * Math.sin(2 * L)
      - 2 * e * Math.sin(g)
      + 4 * e * y * Math.sin(g) * Math.cos(2 * L)
      - 0.5 * y * y * Math.sin(4 * L)
      - 1.25 * e * e * Math.sin(2 * g);
    return E / DEG * 4;
  }
  function solarNoon(jd, lon) { return 12 - lon / 15 - equationOfTime(jd) / 60; }
  function hourAngle(jd, lat, angle, above) {
    const d = sunDeclination(jd) * DEG, l = lat * DEG, a = angle * DEG;
    const sinA = above ? Math.sin(a) : -Math.sin(a);
    const c = (sinA - Math.sin(l) * Math.sin(d)) / (Math.cos(l) * Math.cos(d));
    if (c > 1) return null; if (c < -1) return -0.001;
    return Math.acos(c) / DEG;
  }
  const METHODS = {
    MWL: { name: 'Muslim World League', fajr: 18, isha: 17 },
    ISNA: { name: 'Islamic Society of North America', fajr: 15, isha: 15 },
    Egypt: { name: 'Egyptian General Authority', fajr: 19.5, isha: 17.5 },
    Makkah: { name: 'Umm al-Qura, Makkah', fajr: 18.5, isha: 0, isha90: true },
    Karachi: { name: 'Univ. of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
    Tehran: { name: 'Institute of Geophysics, Tehran', fajr: 17.7, isha: 14 },
    Jafari: { name: 'Shia Ithna Ashari (Jafari)', fajr: 16, isha: 14 },
    Moonsighting: { name: 'Moonsighting Committee Worldwide', fajr: 18, isha: 18 }
  };
  function hourAngleShadow(jd, lat, factor) {
    const decl = sunDeclination(jd);
    const alt = Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * DEG))) / DEG;
    return hourAngle(jd, lat, alt, true);
  }
  function prayerTimesForDate(date, lat, lon, method, asr, hl, info) {
    if (lat == null || lon == null || isNaN(lat) || isNaN(lon)) return null;
    method = METHODS[method] ? method : 'MWL';
    const M = METHODS[method];
    const jd = jdNow() + (date.getTime() - Date.now()) / 86400000;
    const noon = solarNoon(jd, lon);
    const t = {};
    const fH = hourAngle(jd, lat, M.fajr);
    t.fajr = fH == null || fH <= 0 ? null : noon - fH / 15;
    const sH = hourAngle(jd, lat, 0.833);
    t.sunrise = sH == null ? null : noon - sH / 15;
    t.dhuhr = noon + 0.0333;
    const asrAng = hourAngleShadow(jd, lat, asr === 'hanafi' ? 2 : 1);
    t.asr = noon + asrAng / 15;
    t.maghrib = sH == null ? null : noon + sH / 15;
    let iH = M.isha90 ? hourAngle(jd, lat, 0.833) : hourAngle(jd, lat, M.isha);
    if (M.isha90) t.isha = noon + iH / 15 + 1.5;
    else t.isha = (iH == null || iH <= 0) ? null : noon + iH / 15;
    if (hl !== 'none') {
      const nightLen = (t.fajr == null || t.isha == null) ? null : 24 - (t.isha - t.fajr);
      if (nightLen != null && nightLen < 6) {
        const nn = hl === 'seventh' ? nightLen / 7 : nightLen / 2;
        if (t.fajr != null) { t.fajr = t.sunrise - nn; if (info) info.fajr = true; }
        if (t.isha != null) { t.isha = t.maghrib + nn; if (info) info.isha = true; }
      } else if (hl === 'twilight') {
        if (t.fajr == null) { t.fajr = t.sunrise - 1.5; if (info) info.fajr = true; }
        if (t.isha == null) { t.isha = t.maghrib + 1.5; if (info) info.isha = true; }
      } else {
        if (t.fajr == null || t.isha == null) {
          const nn = hl === 'seventh' ? (24 - (t.maghrib - t.sunrise)) / 7 : (24 - (t.maghrib - t.sunrise)) / 2;
          if (t.fajr == null) { t.fajr = t.sunrise - nn; if (info) info.fajr = true; }
          if (t.isha == null) { t.isha = t.maghrib + nn; if (info) info.isha = true; }
        }
      }
    }
    for (const k in t) if (t[k] == null || isNaN(t[k])) t[k] = 5;
    const tzH = -new Date(date.getTime() + 60000).getTimezoneOffset() / 60;
    for (const k in t) t[k] = (t[k] + tzH + 24) % 24;
    if (t.fajr > t.sunrise) t.fajr = (t.sunrise - 1.25 + 24) % 24;
    if (t.isha < t.maghrib) t.isha = (t.maghrib + 1.25 + 24) % 24;
    return t;
  }
  const PRAYERS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const P_META = {
    fajr: { name: 'Fajr', sub: 'Dawn prayer' },
    sunrise: { name: 'Sunrise', sub: 'Not a prayer — end of Fajr window' },
    dhuhr: { name: 'Dhuhr', sub: 'Midday prayer' },
    asr: { name: 'Asr', sub: 'Afternoon prayer' },
    maghrib: { name: 'Maghrib', sub: 'Sunset prayer' },
    isha: { name: 'Isha', sub: 'Night prayer' }
  };
  function hlEffective(lat) { return lat != null && Math.abs(lat) > 48 ? 'seventh' : 'middle'; }

  /* ---------- Hijri (tabular Islamic calendar) — verbatim from app.js ---------- */
  const GMONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const HMONTHS = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhira', 'Rajab', 'Sha\'ban', 'Ramadan', 'Shawwal', 'Dhu al-Qa\'da', 'Dhu al-Hijja'];
  const HIJRI_EPOCH = 1948440;
  const H_LEAP = [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29];
  const H_M_LENS = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
  function gregToJd(y, m, d) {
    const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  function hExtraDays(y) {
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
  function hijriToday(date) {
    const jd = gregToJd(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const h = jdToHijri(jd);
    return h[2] + ' ' + HMONTHS[h[1] - 1] + ' ' + h[0] + ' AH';
  }

  /* ---------- qibla — verbatim from app.js ---------- */
  const KAABA = { lat: 21.4225, lon: 39.8262 };
  function qiblaBearingVector(lat, lon) {
    const phi = lat * DEG, lam = lon * DEG;
    const phk = KAABA.lat * DEG, lmk = KAABA.lon * DEG;
    const P = [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
    const K = [Math.cos(phk) * Math.cos(lmk), Math.cos(phk) * Math.sin(lmk), Math.sin(phk)];
    const dp = K[0] * P[0] + K[1] * P[1] + K[2] * P[2];
    const T = [K[0] - dp * P[0], K[1] - dp * P[1], K[2] - dp * P[2]];
    const nT = Math.sqrt(T[0] * T[0] + T[1] * T[1] + T[2] * T[2]);
    if (nT < 1e-12) return 0;
    const E = [-Math.sin(lam), Math.cos(lam), 0];
    const N = [-Math.sin(phi) * Math.cos(lam), -Math.sin(phi) * Math.sin(lam), Math.cos(phi)];
    const east = (T[0] * E[0] + T[1] * E[1] + T[2] * E[2]) / nT;
    const north = (T[0] * N[0] + T[1] * N[1] + T[2] * N[2]) / nT;
    return (Math.atan2(east, north) / DEG + 360) % 360;
  }
  function qiblaBearing(lat, lon) { return qiblaBearingVector(lat, lon); }
  function greatCircleKm(lat, lon) {
    const R = 6371, p1 = lat * DEG, p2 = KAABA.lat * DEG, dl = (KAABA.lon - lon) * DEG;
    const c = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl);
    return Math.round(R * Math.acos(Math.min(1, Math.max(-1, c))));
  }
  const COMPASS_16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  function bearingName(b) { return COMPASS_16[Math.round(b / 22.5) % 16]; }

  /* ---------- location (same "noor.loc" record the app reads) ---------- */
  function getLoc() {
    const s = Store.get('loc', null);
    if (s && typeof s.lat === 'number' && typeof s.lon === 'number') return s;
    return null;
  }
  function setLoc(rec) { Store.set('loc', rec); }
  function locIsSet() { return !!getLoc(); }

  /* ---------- today + next-prayer ---------- */
  function settings() {
    return { method: Store.get('method', 'MWL'), asr: Store.get('asr', 'standard') };
  }
  function timesFor(date, loc) {
    loc = loc || getLoc(); if (!loc) return null;
    const st = settings();
    return prayerTimesForDate(date, loc.lat, loc.lon, st.method, st.asr, hlEffective(loc.lat));
  }
  function nextPrayer() {
    const tt = timesFor(new Date()); if (!tt) return null;
    const nowH = new Date().getHours() + new Date().getMinutes() / 60 + new Date().getSeconds() / 3600;
    for (const p of PRAYERS) if (p !== 'sunrise' && nowH < tt[p]) return { name: p, at: tt[p] };
    return { name: 'fajr', at: tt.fajr + 24, tomorrow: true };
  }

  /* ---------- formatting ---------- */
  function fmtTime(h) {
    h = ((h % 24) + 24) % 24;
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    const ap = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap;
  }
  function fmtCountdown(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + 'h ' : '') + m + 'm ' + (s < 10 ? '0' : '') + s + 's';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  window.NS = {
    Store, THEMES, THEME_NAMES, MIG, applyTheme,
    METHODS, PRAYERS, P_META, prayerTimesForDate, timesFor, nextPrayer, hlEffective,
    hijriToJd, jdToHijri, hijriToday, GMONTHS, HMONTHS,
    qiblaBearing, greatCircleKm, bearingName, KAABA,
    getLoc, setLoc, locIsSet, CITY_DB: () => window.CITY_DB, QURAN: () => window.QURAN,
    fmtTime, fmtCountdown, esc
  };
})();
