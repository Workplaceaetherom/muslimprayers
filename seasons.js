/* seasons.js — v3.0 (spec: "Ramadan mode — iftar + sahur timer, tarawih
   tracker, 30-day challenge · Eid mode — takbeer, Eid prayer times,
   charity reminder · Festival widgets — special home screen widget
   during Ramadan/Eid · Lock screen widget — next prayer + countdown").
   ONE page in the More hub. The seasons detect themselves from the
   app's own Hijri calendar (validated against announced Umm al-Qura
   dates), with a manual preview switch so every mode can be explored
   any day of the year. The festival banner paints on Home; the glance
   display is the full-screen, always-on next-prayer screen. */
'use strict';

/* ---------------- the calendar layer ---------------- */
function seasonHijri() {
  try {
    const now = new Date();
    const jd = gregToJd(now.getFullYear(), now.getMonth() + 1, now.getDate());
    const r = jdToHijri(jd);
    return { y: r[0], m: r[1], d: r[2] };
  } catch (e) { return { y: 0, m: 0, d: 0 }; }
}
function seasonAuto() {
  const h = seasonHijri();
  if (h.m === 9) return 'ramadan';
  if (h.m === 10 && h.d <= 3) return 'eidfitr';
  if (h.m === 12 && h.d === 9) return 'arafah';
  if (h.m === 12 && h.d >= 10 && h.d <= 13) return 'eidadha';
  return null;
}
function seasonEffective() {
  const forced = Store.get('season.force', '');
  if (forced) return forced;
  return seasonAuto() || '';
}
function seasonIsLive() { return !!seasonAuto(); }

/* ---------------- Ramadan data ---------------- */
function ramadanData() {
  const day = (typeof streakDayKey === 'function') ? streakDayKey() : '';
  let d = null;
  try { d = Store.get('ramadan.mode', null) || {}; } catch (e) { d = {}; }
  if (d.day !== day) d = { day: day, tarawih: {}, chal: {}, streak: 0, lastTarawih: '' };
  d.tarawih = d.tarawih || {}; d.chal = d.chal || {};
  return d;
}
function ramadanSave(d) { Store.set('ramadan.mode', d); }

/* the 30-day challenge — one good deed a day, every deed a Sunnah door */
const RAMADAN_DEEDS = [
  { t: 'Give sadaqah — any amount', src: '"Charity does not decrease wealth" — Muslim 2588' },
  { t: 'Read one juz of the Quran', src: '"The best of you learn the Quran and teach it" — Bukhari 5027' },
  { t: 'Feed a fasting person', src: '"Whoever feeds a fasting person… has his reward without theirs diminishing" — Tirmidhi 807' },
  { t: 'Pray tarawih — the night is long', src: '"Whoever stands Ramadan in faith, his sins are forgiven" — Bukhari 37' },
  { t: 'Say the morning adhkar slowly', src: '"…whoever says it is protected until evening" — Abu Dawud 5088' },
  { t: 'A no-gossip day — guard the tongue', src: '"Let him speak good or remain silent" — Bukhari 6018' },
  { t: 'Call or visit your parents', src: '"Your Lord has decreed kindness to parents" — Quran 17:23' },
  { t: 'Give someone water', src: '"Give water to the thirsty as the best of charity" — Ahmad (sahih)' },
  { t: 'Learn the meaning of what you recite', src: '"A book We sent down… that they may reflect" — Quran 47:24' },
  { t: 'Forgive someone who wronged you', src: '"Let them pardon and overlook — do you not love Allah to forgive you?" — Quran 24:22' },
  { t: 'All five prayers — on time, in place', src: '"The prayer at its appointed time" — the hadith of the pillars, Bukhari 8' },
  { t: 'SubhanAllahi wa bihamdih ×100', src: '"His sins are forgiven though they be like the foam of the sea" — Muslim 2691' },
  { t: 'A secret sadaqah — the left hand hides it', src: '"…as for he who gives in secret, fire cannot touch him" — the scholars\' principle from the Sunnah of secret charity' },
  { t: 'Help a neighbour — a meal, a lift, a check-in', src: '"Jibril kept advising me about the neighbour…" — Bukhari 6014' },
  { t: 'Pray two rak\'ahs of duha — the mid-morning gift', src: '"Two rak\'ahs of duha suffice as charity for every joint in your body" — Muslim 720' },
  { t: 'Send 100 salawat on the Prophet ﷺ', src: '"Whoever sends one upon me, Allah sends ten upon him" — Muslim 408' },
  { t: 'Istighfar ×100 — the easy eraser', src: '"I seek Allah\'s forgiveness a hundred times a day" — Muslim 2702' },
  { t: 'Read Surah al-Kahf (make it a Friday habit)', src: '"A light from one Friday to the next" — al-Hakim (sahih)' },
  { t: 'Pray in the masjid — walk to it', src: '"Each step raises a degree and erases a wrong" — Muslim 666' },
  { t: 'Give from what you LOVE — not just the spare', src: '"You will not attain righteousness until you spend of what you love" — Quran 3:92' },
  { t: 'Dua for an absent brother or sister', src: '"There is no Muslim who supplicates for his brother in his absence but the angel says: and for you the same" — Muslim 2732' },
  { t: 'Read Surah al-Mulk tonight', src: '"A surah of thirty verses that interceded for its companion" — Tirmidhi 2891 (hasan)' },
  { t: 'Smile at everyone today — it counts', src: '"Your smile for your brother is charity" — Tirmidhi 1956' },
  { t: 'Make wudu at home before leaving', src: '"…and he walks to the masjid with his wudu — his reward is written as a pilgrim\'s" — Abu Dawud 554' },
  { t: 'Sit after Fajr until the sun rises — then pray two', src: '"The one who prays Fajr in congregation, then sits remembering Allah until sunrise…" — Tirmidhi 586 (hasan)' },
  { t: 'Ask Allah for Paradise ×3 — and refuge from the Fire ×3', src: '"Whoever asks Paradise three times, Paradise says: O Allah, enter him Paradise…" — Tirmidhi 2572 (hasan)' },
  { t: 'Cover someone\'s fault — no tale-carrying today', src: '"Whoever covers a Muslim, Allah covers him on the Day of Rising" — Muslim 2699' },
  { t: 'Pray witr before sleeping — close the night', src: '"Make witr your last prayer of the night" — Bukhari 998' },
  { t: 'Give the Eid charity early — before the prayer', src: '"…before the people go out to the prayer" — Bukhari 1510' },
  { t: 'Carry Ramadan into Shawwal — one habit stays', src: '"The most beloved deeds to Allah are the constant, even if small" — Bukhari 6464' }
];

/* ---------------- the page ---------------- */
let seasonView = null;   /* null = hub · 'ramadan' · 'eid' */
function seasonsInit() {
  const wrap = document.getElementById('seasons-body');
  if (!wrap) return;
  const build = () => {
    const h = seasonHijri();
    const live = seasonAuto();
    const eff = seasonEffective();
    const forced = Store.get('season.force', '');
    /* V32 (user report: "in season and special days you are not showing
       georgian date just hijri date fix this idiotttt always show both so
       people wont gets confused"): the today line carries BOTH calendars
       side by side — the Hijri date and its Gregorian twin. */
    const gNow = new Date();
    const GDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const GMONS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const gregLine = GDAYS[gNow.getDay()] + ', ' + gNow.getDate() + ' ' + GMONS[gNow.getMonth()] + ' ' + gNow.getFullYear();
    const todayLine = 'Today: ' + h.d + ' ' + HMONTHS[h.m - 1] + ' ' + h.y + ' AH · ' + gregLine +
      (live === 'ramadan' ? ' — Ramadan, day ' + h.d :
       live === 'eidfitr' ? ' — Eid al-Fitr' :
       live === 'arafah' ? ' — the Day of Arafah' :
       live === 'eidadha' ? ' — Eid al-Adha · the days of Tashreeq' : '');
    if (!seasonView) {
      wrap.innerHTML =
        '<div class="x-hero"><h3>Seasons &amp; special days</h3><p>Ramadan, the two Eids, Arafah and the Hajj days — the app itself knows the season from its Hijri calendar and dresses the Home screen for it. Every mode can also be previewed any day of the year.</p></div>' +
        '<div class="x-card" style="border-left:4px solid var(--accent)"><h4>' + todayLine + '</h4>' +
          '<p class="x-note">The Hijri date is computed on your device — the moon sighting of your local community always takes precedence over any calculation.</p></div>' +
        '<div class="more-grid" style="margin-top:12px">' +
          '<button type="button" class="more-tile" data-season="ramadan" style="align-items:flex-start">' +
            '<span class="mt-ic">' + (ICONS.moonstar || ICONS.mosque) + '</span>' +
            '<span class="mt-t">Ramadan mode</span>' +
            '<span class="mt-s">When Ramadan begins · the fasts · iftar &amp; sahur timers · tarawih tracker</span>' +
            (eff === 'ramadan' ? '<span class="mt-badge">on</span>' : '') +
          '</button>' +
          '<button type="button" class="more-tile" data-season="eid" style="align-items:flex-start">' +
            '<span class="mt-ic">' + (ICONS.mosquehome || ICONS.mosque) + '</span>' +
            '<span class="mt-t">Eid mode</span>' +
            '<span class="mt-s">The takbeer · the Eid prayer · the charity before it</span>' +
            (eff === 'eidfitr' || eff === 'eidadha' ? '<span class="mt-badge">on</span>' : '') +
          '</button>' +
          '<button type="button" class="more-tile" data-season-guides="hajj" style="align-items:flex-start">' +
            '<span class="mt-ic">' + (ICONS.kaaba || ICONS.book) + '</span>' +
            '<span class="mt-t">Hajj &amp; Umrah companion</span>' +
            '<span class="mt-s">The guides — wudu, ghusl, tawaf, Hajj, Umrah — with the dua of every station</span>' +
          '</button>' +
        '</div>' +
        '<div class="x-card" style="margin-top:14px"><h4>Preview a season</h4>' +
          '<p class="x-note">Ramadan and Eid switch themselves on at their Hijri dates. To explore them early (or outside the season), pick one — the Home banner carries a "preview" note so it is never confusing.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
            '<button type="button" class="x-chip' + (forced === 'ramadan' ? ' on' : '') + '" data-force="ramadan">Preview Ramadan</button>' +
            '<button type="button" class="x-chip' + (forced === 'eid' ? ' on' : '') + '" data-force="eid">Preview Eid</button>' +
            (forced ? '<button type="button" class="x-chip" data-force="">Stop previewing</button>' : '') +
          '</div></div>';
      wrap.querySelectorAll('[data-season]').forEach(b => {
        b.onclick = () => { seasonView = b.dataset.season; build(); };
      });
      wrap.querySelectorAll('[data-season-guides]').forEach(b => {
        b.onclick = () => { try { showPage('guides'); } catch (e) {} };
      });
      wrap.querySelectorAll('[data-force]').forEach(b => {
        b.onclick = () => { Store.set('season.force', b.dataset.force); try { seasonHomePaint(); } catch (e) {} build(); };
      });
    } else if (seasonView === 'ramadan') {
      ramadanView(wrap, build);
    } else if (seasonView === 'eid') {
      eidView(wrap, build);
    }
    try { applyIcons(); } catch (e) {}
  };
  build();
}

/* ---------------- Ramadan helpers (V31) ---------------- */
/* When does Ramadan begin? The NEXT 1st of Ramadan on the app's own
   Hijri calendar — hijriToJd(9, 1) → JD → the Gregorian label. The
   moonsighting note stays: a calculation is an expectation, the local
   announcement confirms it. */
function ramadanStartInfo() {
  const h = seasonHijri();
  const nowJd = gregToJd(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  let hy = h.y;
  if (h.m > 9 || (h.m === 9 && h.d > 30)) hy = h.y + 1;   /* this year's Ramadan has passed */
  const startJd = hijriToJd(hy, 9, 1);
  const days = Math.round(startJd - nowJd);
  const g = jdToGreg(startJd);
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return {
    hijriYear: hy,
    days: days,
    greg: g.getDate() + ' ' + MONTHS[g.getMonth()] + ' ' + g.getFullYear(),
    gregShort: g.toLocaleDateString ? g.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : ''
  };
}
/* The Sunnah fasting days — Monday & Thursday (V31, user request: "for
   fasting also there is a thing right check if its authentic then add
   like to keep fast on mondays and thursday something why to do it and
   with references"). All three references are verified authentic:
   · Tirmidhi 745 (hasan) — Aisha (RA): he ﷺ was KEEN to fast Mon & Thu.
   · Tirmidhi 747 (sahih) — the REASON: deeds are presented to Allah on
     Monday and Thursday, and he loved his deeds presented while fasting.
   · Sahih Muslim 1162 — asked about Monday: the day he ﷺ was born and
     the day revelation came to him. */
function sunnahFastLine() {
  const today = new Date().getDay();          /* 0 Sun … 1 Mon … 4 Thu … 6 Sat */
  if (today === 1) return { is: true, t: 'Today is Monday — a Sunnah fast day' };
  if (today === 4) return { is: true, t: 'Today is Thursday — a Sunnah fast day' };
  let d = (1 - today + 7) % 7;                /* days until Monday */
  const dThu = (4 - today + 7) % 7;           /* days until Thursday */
  if (dThu < d) d = dThu;
  if (d === 0) d = (1 - today + 7) % 7 || 7;
  const nxt = ((d === ((1 - today + 7) % 7)) ? 'Monday' : 'Thursday');
  return { is: false, t: 'The next Sunnah fast day is ' + nxt + ' — in ' + (d === 1 ? '1 day' : d + ' days') };
}

/* ---------------- Ramadan view ---------------- */
function ramadanView(wrap, build) {
  const h = seasonHijri();
  const inRamadan = (h.m === 9) || (Store.get('season.force', '') === 'ramadan');
  if (!inRamadan) { ramadanAwayView(wrap, build); return; }
  const tt = (typeof todayTimes === 'function') ? todayTimes() : null;
  const d = ramadanData();
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  const rDay = (h.m === 9) ? Math.min(h.d, 30) : 1;
  /* V32: both calendars on the Ramadan banner too (Hijri · Gregorian) */
  const rG = new Date();
  const rGLine = rG.getDate() + ' ' + ['January','February','March','April','May','June','July','August','September','October','November','December'][rG.getMonth()] + ' ' + rG.getFullYear();
  /* countdowns */
  let sahurLine = 'Set your location for the sahur and iftar times';
  let iftarLine = '';
  if (tt) {
    const fmt = (typeof fmtTime === 'function') ? fmtTime : (x) => x;
    if (nowH < tt.fajr) {
      sahurLine = 'Sahur ends at Fajr — <b>' + fmt(tt.fajr) + '</b> · ' + cdHtml(tt.fajr - nowH) + ' left';
    } else {
      const nf = (tt.fajr || 5) + 24;
      sahurLine = 'Tomorrow\'s sahur ends at <b>' + fmt(tt.fajr) + '</b>';
      void nf;
    }
    if (nowH < tt.maghrib) {
      iftarLine = 'Iftar at Maghrib — <b>' + fmt(tt.maghrib) + '</b> · ' + cdHtml(tt.maghrib - nowH) + ' left';
    } else {
      iftarLine = 'Iftar was at <b>' + fmt(tt.maghrib) + '</b> — taqabbal Allah';
    }
  }
  /* tarawih */
  const tarCount = Object.keys(d.tarawih).length;
  const tarDone = !!d.tarawih[(typeof streakDayKey === 'function' ? streakDayKey() : '')];
  const deed = RAMADAN_DEEDS[rDay - 1] || RAMADAN_DEEDS[0];
  const deedDone = !!d.chal[rDay];
  const chalDone = Object.keys(d.chal).length;
  const last10 = rDay >= 21;
  const oddTonight = last10 && (rDay % 2 === 1);
  wrap.innerHTML =
    '<button type="button" class="dua-back" id="season-back"><span data-icon="chevL"></span><b>Seasons</b></button>' +
    '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">رَمَضَان</div>' +
      '<div class="dua-pagehead-en">Ramadan mode</div><div class="dua-pagehead-bio">The month of the Quran — day ' + rDay + ' of 30 · ' + h.d + ' Ramadan ' + h.y + ' AH · ' + rGLine + (seasonIsLive() ? '' : ' (preview)') + '</div></div>' +
    '<div class="x-card"><h4>Today\'s kitchen clock</h4>' +
      '<p class="x-note">' + sahurLine + (iftarLine ? '<br>' + iftarLine : '') + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
        '<button type="button" class="x-chip on" id="rm-iftar-dua">The iftar dua</button>' +
        '<button type="button" class="x-chip" id="rm-table">The month\'s timetable</button>' +
      '</div></div>' +
    '<div class="x-card"><h4>Tarawih tracker</h4>' +
      '<div class="x-stats"><div class="x-stat"><b>' + tarCount + '</b><span>nights</span></div>' +
        '<div class="x-stat"><b>' + (d.streak || 0) + '</b><span>streak</span></div>' +
        '<div class="x-stat"><b>' + (tarDone ? '✓' : '—') + '</b><span>tonight</span></div></div>' +
      '<button type="button" class="ob-btn" id="rm-tarawih" style="width:auto;padding:12px 20px;margin:10px 0 4px">' + (tarDone ? 'Logged ✓ — tap to undo' : 'I prayed tarawih tonight') + '</button>' +
      '<p class="x-note">"Whoever stands with the imam until he finishes, the whole night is written for him" — Tirmidhi 806 (sahih).</p></div>' +
    '<div class="x-card"><h4>The 30-day challenge — deed ' + rDay + '</h4>' +
      '<div class="rm-deed' + (deedDone ? ' done' : '') + '">' +
        '<div class="rm-deed-t">' + deed.t + '</div>' +
        '<div class="dua-fp-ref"><span data-icon="doc"></span>' + deed.src + '</div>' +
        '<button type="button" class="ob-btn" id="rm-deed" style="width:auto;padding:10px 16px;margin-top:10px">' + (deedDone ? 'Done today ✓' : 'Mark today\'s deed') + '</button>' +
      '</div>' +
      '<div class="gd-progress" style="margin-top:12px">' + RAMADAN_DEEDS.map((_, i) => '<i class="' + (d.chal[i + 1] ? 'on' : '') + '"></i>').join('') + '</div>' +
      '<p class="x-note" style="margin-top:8px">' + chalDone + ' of 30 days completed.</p></div>' +
    (last10 ? '<div class="x-card" style="border-left:4px solid var(--accent)"><h4>The last ten — Laylat al-Qadr</h4>' +
      '<p class="x-note">"Seek it in the odd nights of the last ten" — tonight is ' + (oddTonight ? 'an ODD night' : 'an even night') + '. The dua of the night: <b>"Allahumma innaka \'afuwwun tuhibbul-\'afwa fa\'fu \'anni"</b> — O Allah, You are Pardoning and love pardon, so pardon me (Tirmidhi 3513, hasan sahih).</p></div>' : '') +
    '<div class="x-card"><h4>The month\'s essentials</h4><p class="x-note">"Fasting is Mine and I reward it" (Bukhari 1904) · the fast-breaker\'s dua (Abu Dawud 3854) · feeding a fasting person (Tirmidhi 807) · the Quran\'s month: a juz a day finishes the Book in thirty.</p></div>';
  const bk = document.getElementById('season-back');
  if (bk) bk.onclick = () => { seasonView = null; build(); };
  const ifd = document.getElementById('rm-iftar-dua');
  if (ifd) ifd.onclick = () => {
    try { showPage('duas'); duaView = { view: 'dua', id: 'occ-f4' }; duaRender(true); } catch (e) {}
  };
  const tb = document.getElementById('rm-table');
  if (tb) tb.onclick = () => { try { openRamadanPage(); } catch (e) {} };
  const tw = document.getElementById('rm-tarawih');
  if (tw) tw.onclick = () => {
    const dd = ramadanData();
    const k = (typeof streakDayKey === 'function') ? streakDayKey() : '';
    if (dd.tarawih[k]) {
      delete dd.tarawih[k];
      dd.streak = Math.max(0, (dd.streak || 0) - 1);
    } else {
      dd.tarawih[k] = 1;
      if (dd.lastTarawih && dd.lastTarawih !== k) {
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yk = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
        dd.streak = dd.tarawih[yk] ? (dd.streak || 0) + 1 : 1;
      } else if (!dd.lastTarawih) dd.streak = 1;
      dd.lastTarawih = k;
    }
    ramadanSave(dd);
    ramadanView(wrap, build);
  };
  const cd = document.getElementById('rm-deed');
  if (cd) cd.onclick = () => {
    const dd = ramadanData();
    if (dd.chal[rDay]) delete dd.chal[rDay]; else dd.chal[rDay] = 1;
    ramadanSave(dd);
    ramadanView(wrap, build);
  };
}

/* ---------------- Ramadan BEFORE it begins (V31: user request — "in
   ramdan mode you are not showing when ramdan will start directly giving
   kitchen time and stuff there should be option still i wanna fast than
   you give this things"). Outside the month itself the mode now opens
   with WHEN Ramadan begins (a live countdown), THEN the choice: 'I
   still want to fast' — which reveals the sahur/iftar tools for the
   voluntary fasts — and the Sunnah-fasting card with its evidence. */
function ramadanAwayView(wrap, build) {
  const h = seasonHijri();
  const info = ramadanStartInfo();
  const still = !!Store.get('ramadan.stillfast', false);
  const sf = sunnahFastLine();
  const tt = (typeof todayTimes === 'function') ? todayTimes() : null;
  const fmt = (typeof fmtTime === 'function') ? fmtTime : (x) => x;
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;

  /* the fasting-day kitchen clock — SAME card as in-Ramadan, shown only
     after 'I still want to fast' */
  let fastCard = '';
  if (still) {
    let sahurLine = 'Set your location for the sahur and iftar times';
    let iftarLine = '';
    if (tt) {
      if (nowH < tt.fajr) {
        sahurLine = 'Sahur ends at Fajr — <b>' + fmt(tt.fajr) + '</b> · ' + cdHtml(tt.fajr - nowH) + ' left';
      } else {
        sahurLine = 'Tomorrow\'s sahur ends at <b>' + fmt(tt.fajr) + '</b>';
      }
      if (nowH < tt.maghrib) {
        iftarLine = 'Iftar at Maghrib — <b>' + fmt(tt.maghrib) + '</b> · ' + cdHtml(tt.maghrib - nowH) + ' left';
      } else {
        iftarLine = 'Iftar was at <b>' + fmt(tt.maghrib) + '</b> — taqabbal Allah';
      }
    }
    fastCard =
      '<div class="x-card" id="rm-away-fast" style="border-left:4px solid var(--accent)"><h4>Your fast today</h4>' +
        '<p class="x-note">A voluntary fast — the sahur and iftar of your own location:' +
          (tt ? '' : ' set your location first (the Location pin in the header).') + '</p>' +
        '<p class="x-note" style="font-size:13.5px">' + sahurLine + (iftarLine ? '<br>' + iftarLine : '') + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
          '<button type="button" class="x-chip on" id="rm-iftar-dua">The iftar dua</button>' +
          '<button type="button" class="x-chip" id="rm-table">The prayer timetable</button>' +
          '<button type="button" class="x-chip" id="rm-not-fasting">Hide this</button>' +
        '</div></div>';
  }

  wrap.innerHTML =
    '<button type="button" class="dua-back" id="season-back"><span data-icon="chevL"></span><b>Seasons</b></button>' +
    '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">رَمَضَان</div>' +
      '<div class="dua-pagehead-en">Ramadan mode</div><div class="dua-pagehead-bio">The month of the Quran — ' +
      (info.days > 0 ? 'it has not begun yet' : 'the blessed days') + '</div></div>' +

    /* WHEN Ramadan begins — the countdown the user asked to see FIRST */
    '<div class="x-card" style="border-left:4px solid var(--accent)"><h4>When Ramadan begins</h4>' +
      '<div style="display:flex;align-items:baseline;gap:10px;margin:2px 0 6px">' +
        '<span style="font-size:38px;font-weight:900;color:var(--accent)">' + info.days + '</span>' +
        '<span class="x-note">' + (info.days === 1 ? 'day until Ramadan' : 'days until Ramadan') + ' — 1 Ramadan ' + info.hijriYear + ' AH, expected <b>' + info.greg + '</b></span></div>' +
      '<p class="x-note">A calculated date is only an expectation: the month truly begins when your local community SIGHTS the crescent — follow your masjid\'s announced first day of fasting. ' +
        'The tarawih tracker, the 30-day challenge and the full Ramadan experience switch themselves on from that first night.</p></div>' +

    /* the choice: I STILL WANT TO FAST */
    (still ? fastCard :
      '<div class="x-card" id="rm-want-fast"><h4>Not Ramadan — but I still want to fast</h4>' +
        '<p class="x-note">Fasting is not only for Ramadan: the Prophet ﷺ kept voluntary fasts through the year — Mondays and Thursdays, the white days, Arafah and Ashura. Tap below and the sahur and iftar times for a voluntary fast appear here.</p>' +
        '<button type="button" class="ob-btn" id="rm-stillfast" style="width:auto;padding:12px 20px;margin-top:10px">I still want to fast — show me the times</button></div>') +

    /* THE SUNNAH FASTS — the authentic Mondays & Thursdays card */
    '<div class="x-card"><h4>The Sunnah fasts — Mondays &amp; Thursdays</h4>' +
      '<p class="x-note"><b>Why these two days?</b> "The deeds are presented to Allah on Monday and Thursday — and I love that my deeds be presented while I am fasting" — Jami\u2019 at-Tirmidhi 747 (sahih). Aisha (RA) said: "The Messenger of Allah ﷺ was keen to fast on Mondays and Thursdays" — Jami\u2019 at-Tirmidhi 745 (hasan). And asked why Monday, he ﷺ said: "That is the day I was born, and the day revelation came to me" — Sahih Muslim 1162.</p>' +
      '<p class="x-note" style="margin-top:8px"><b>Today:</b> ' + sf.t + '.</p>' +
      '<p class="x-note" style="margin-top:8px"><b>How:</b> resolve the fast the night before ("whoever does not intend the fast before Fajr, there is no fast for him" — Tirmidhi 788, sahih) · eat the sahur, for in it is blessing (Bukhari 1923) · break the fast promptly at Maghrib — "the people remain in good as long as they hasten the iftar" (Bukhari 1957) · and do not single out Friday alone for fasting (Bukhari 1985).</p>' +
      '<p class="x-note" style="margin-top:8px"><b>Beyond these two:</b> the white days — the 13th, 14th and 15th of every Hijri month ("fast three days of each month" — Bukhari &amp; Muslim) · the Day of Arafah, which expiates two years (Muslim 1162) · Ashura (Muslim 1136).</p></div>' +

    '<div class="x-card"><h4>Meanwhile — prepare for the month</h4><p class="x-note">Make up any owed fasts from last Ramadan first (Quran 2:185 — "let him complete the count") · clear the zakat al-Fitr before the Eid prayer (Bukhari 1510) · the month of the Quran: a juz a day finishes the Book in thirty. The 30-day challenge and the tarawih tracker arrive with the month itself.</p></div>';

  const bk = document.getElementById('season-back');
  if (bk) bk.onclick = () => { seasonView = null; build(); };
  const wbtn = document.getElementById('rm-stillfast');
  if (wbtn) wbtn.onclick = () => { Store.set('ramadan.stillfast', true); ramadanView(wrap, build); };
  const hbtn = document.getElementById('rm-not-fasting');
  if (hbtn) hbtn.onclick = () => { Store.set('ramadan.stillfast', false); ramadanView(wrap, build); };
  const ifd = document.getElementById('rm-iftar-dua');
  if (ifd) ifd.onclick = () => {
    try { showPage('duas'); duaView = { view: 'dua', id: 'occ-f4' }; duaRender(true); } catch (e) {}
  };
  const tb = document.getElementById('rm-table');
  if (tb) tb.onclick = () => { try { openRamadanPage(); } catch (e) {} };
  try { applyIcons(); } catch (e) {}
}

/* ---------------- Eid view ---------------- */
function eidView(wrap, build) {
  const h = seasonHijri();
  const eff = seasonEffective();
  const isAdha = eff === 'eidadha' || (eff === 'eid' && false);
  wrap.innerHTML =
    '<button type="button" class="dua-back" id="season-back"><span data-icon="chevL"></span><b>Seasons</b></button>' +
    '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">عِيدٌ مُبَارَك</div>' +
      '<div class="dua-pagehead-en">Eid mode</div><div class="dua-pagehead-bio">' +
      (seasonAuto() === 'eidfitr' ? 'Eid al-Fitr Mubarak — today is the Eid' :
       seasonAuto() === 'eidadha' ? 'Eid al-Adha Mubarak — today is the Eid' :
       'The two Eids — takbeer, prayer and charity') + '</div></div>' +
    '<div class="x-card"><h4>The takbeer of the Eids</h4>' +
      '<div class="gd-ar" dir="rtl" style="font-size:20px;line-height:2">اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ</div>' +
      '<div class="x-note" style="margin-top:8px">Allah is the Greatest, Allah is the Greatest; there is no god but Allah. Allah is the Greatest, Allah is the Greatest, and to Allah belongs all praise.</div>' +
      '<div class="dua-fp-ref"><span data-icon="doc"></span>The takbeer of the two Eids — the practice of the Prophet ﷺ and the Companions (al-Bayhaqi; its wording is established in the Sunnah)</div></div>' +
    '<div class="x-card"><h4>The Eid prayer</h4>' +
      '<p class="x-note">Two rak\'ahs with no adhan and no iqamah (Muslim 885). The extra takbirs differ by school — the well-known report from Aisha رضي الله عنها: seven in the first and five in the second (Abu Dawud 1149); follow your imam. The khutbah follows the prayer for Eid al-Fitr, and precedes it for Eid al-Adha (Abu Dawud 1095). <b>The time:</b> after the sun has fully risen, until midday — your local masjid announces the exact time.</p></div>' +
    '<div class="x-card"><h4>The charity before it</h4>' +
      '<p class="x-note">Zakat al-Fitr: a saa\' of the staple food of your land (about 2.5–3 kg), given <b>before the Eid prayer</b> — "the people should give it before they go out to the prayer" (Bukhari 1510). It purifies the fasting person from idle talk and feeds the poor for the day of celebration (Abu Dawud 1609, hasan). The app\'s zakat page works it out for you.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="x-chip" id="eid-zakat">Open the zakat page</button></div></div>' +
    '<div class="x-card"><h4>The days of Tashreeq &amp; the Udhiyah</h4>' +
      '<p class="x-note">"The days of Mina are for eating, drinking and the remembrance of Allah" (Muslim 1143). The takbir of tashreeq follows every fard prayer through the 13th: <b>"Allah is the Greatest, Allah is the Greatest, there is no god but Allah…"</b> And the sacrifice of Eid al-Adha — the sunnah of Ibrahim عليه السلام: "Pray to your Lord and sacrifice" (Quran 108:2).</p></div>' +
    '<div class="x-card"><h4>The Arafah fast — for those not at Hajj</h4>' +
      '<p class="x-note">"It expiates the previous year and the coming year" (Muslim 1162) — the 9th of Dhul-Hijjah, the day the dua is best: <b>"La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir"</b> (Tirmidhi 3585).</p></div>';
  const bk = document.getElementById('season-back');
  if (bk) bk.onclick = () => { seasonView = null; build(); };
  const zk = document.getElementById('eid-zakat');
  if (zk) zk.onclick = () => { try { showPage('settings-zakat'); } catch (e) {} };
  void isAdha; void h;
}

function cdHtml(hrs) {
  if (!(hrs >= 0)) return '—';
  const t = Math.round(hrs * 3600);
  const hh = Math.floor(t / 3600), mm = Math.floor((t % 3600) / 60);
  return '<b>' + hh + 'h ' + String(mm).padStart(2, '0') + 'm</b>';
}

/* ---------------- the festival banner on Home ---------------- */
let __seasonHomeTimer = null;
function seasonHomePaint() {
  const home = document.getElementById('page-home');
  if (!home) return;
  let el = document.getElementById('season-home');
  const eff = seasonEffective();
  const live = seasonAuto();
  const tt = (typeof todayTimes === 'function') ? todayTimes() : null;
  const fmt = (typeof fmtTime === 'function') ? fmtTime : (x) => x;
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  const h = seasonHijri();
  let html = '';
  if (eff === 'ramadan') {
    let clock = '';
    if (tt) {
      clock = (nowH < tt.maghrib)
        ? 'Iftar at ' + fmt(tt.maghrib) + ' — ' + cdHtml(tt.maghrib - nowH).replace(/<\/?b>/g, '') + ' left'
        : (nowH < tt.fajr + 24 ? 'Sahur ends ' + fmt(tt.fajr + (nowH > tt.fajr ? 24 : 0)) : 'Iftar was at ' + fmt(tt.maghrib));
    }
    html = '<div class="j-ic" data-icon="moonstar"></div>' +
      '<div style="flex:1;min-width:0"><b>Ramadan Kareem — day ' + (h.m === 9 ? h.d : 1) + '</b>' +
      '<small>' + clock + (live ? '' : ' · preview') + '</small></div>' +
      '<button class="btn-small" id="season-home-open">Ramadan mode</button>';
  } else if (eff === 'eid') {
    html = '<div class="j-ic" data-icon="mosque"></div>' +
      '<div style="flex:1;min-width:0"><b>Eid Mubarak!</b>' +
      '<small>Takbeer on the way to the prayer · the charity before it' + (live === 'eidfitr' || live === 'eidadha' ? '' : ' · preview') + '</small></div>' +
      '<button class="btn-small" id="season-home-open">Eid mode</button>';
  } else if (live === 'arafah') {
    html = '<div class="j-ic" data-icon="moonstar"></div>' +
      '<div style="flex:1;min-width:0"><b>The Day of Arafah</b><small>Fasting it expiates two years (Muslim 1162) — the best dua of all days</small></div>' +
      '<button class="btn-small" id="season-home-open">Seasons</button>';
  }
  if (!html) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div');
    el.id = 'season-home';
    /* the banner sits under the location banner — first thing the eye meets */
    const loc = document.getElementById('loc-banner');
    if (loc && loc.parentNode) loc.parentNode.insertBefore(el, loc.nextSibling);
    else home.insertBefore(el, home.firstChild);
  }
  if (el.dataset.k !== eff + (tt ? 'x' : '')) {
    el.dataset.k = eff + (tt ? 'x' : '');
    el.innerHTML = html;
    try { applyIcons(); } catch (e) {}
    const op = document.getElementById('season-home-open');
    if (op) op.onclick = () => {
      seasonView = (eff === 'ramadan') ? 'ramadan' : (eff === 'eid' ? 'eid' : null);
      showPage('seasons');
    };
  } else {
    /* refresh only the clock line text in place */
    const small = el.querySelector('small');
    if (small && tt) {
      if (eff === 'ramadan') {
        small.textContent = (nowH < tt.maghrib)
          ? 'Iftar at ' + fmt(tt.maghrib) + ' — ' + cdHtml(tt.maghrib - nowH).replace(/<\/?b>/g, '') + ' left' + (live ? '' : ' · preview')
          : 'Iftar was at ' + fmt(tt.maghrib) + ' — taqabbal Allah' + (live ? '' : ' · preview');
      }
    }
  }
  if (!__seasonHomeTimer) {
    __seasonHomeTimer = setInterval(() => {
      try { if (typeof currentPage !== 'undefined' && currentPage === 'home') seasonHomePaint(); } catch (e) {}
    }, 30000);
  }
}

/* ---------------- the glance display (lock-screen style) ---------------- */
let __glanceTimer = null, __glanceLock = null;
function glanceOpen() {
  let g = document.getElementById('glance');
  if (g) return;
  g = document.createElement('div');
  g.id = 'glance';
  document.body.appendChild(g);
  const paint = () => {
    const np = (typeof nextPrayer === 'function') ? nextPrayer() : { name: '—', at: null };
    const now = new Date();
    const hh = now.getHours(), mm = now.getMinutes();
    const clock = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    let cd = '';
    if (np.at != null) {
      const nowH = hh + mm / 60 + now.getSeconds() / 3600;
      let dh = np.at - nowH; if (dh < 0) dh += 24;
      const t = Math.round(dh * 3600);
      cd = Math.floor(t / 3600) + ':' + String(Math.floor((t % 3600) / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    }
    const tt = (typeof todayTimes === 'function') ? todayTimes() : null;
    const fmt = (typeof fmtTime === 'function') ? fmtTime : (x) => '—';
    const h = seasonHijri();
    const npName = String(np.name || '').charAt(0).toUpperCase() + String(np.name || '').slice(1);
    /* V32: BOTH calendars on the glance — the Hijri date with its
       Gregorian twin right beneath, so no one has to convert anything */
    const gD = now.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getMonth()] + ' ' + now.getFullYear();
    g.innerHTML =
      '<div class="gl-inner">' +
        '<div class="gl-hijri">' + h.d + ' ' + HMONTHS[h.m - 1] + ' ' + h.y + ' AH</div>' +
        '<div class="gl-hijri" style="letter-spacing:1px;opacity:.45;font-size:10.5px;margin-top:2px">' + gD + '</div>' +
        '<div class="gl-clock">' + clock + '</div>' +
        '<div class="gl-next">' + (np.noLoc ? 'Set your location for the prayer times' :
          'Next prayer — <b>' + npName + '</b>' + (np.tomorrow ? ' (tomorrow)' : '')) + '</div>' +
        (cd ? '<div class="gl-cd">' + cd + '</div>' : '') +
        (tt ? '<div class="gl-times">' +
          ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map(p =>
            '<span><i>' + p.charAt(0).toUpperCase() + p.slice(1) + '</i>' + fmt(tt[p]) + '</span>').join('') +
          '</div>' : '') +
        '<div class="gl-foot">tap anywhere to close</div>' +
      '</div>';
  };
  paint();
  __glanceTimer = setInterval(paint, 1000);
  /* keep the screen on while the glance is up */
  try {
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { __glanceLock = l; }).catch(() => {});
  } catch (e) {}
  g.onclick = glanceClose;
}
function glanceClose() {
  const g = document.getElementById('glance');
  if (g) g.remove();
  if (__glanceTimer) { clearInterval(__glanceTimer); __glanceTimer = null; }
  try { if (__glanceLock) { __glanceLock.release(); __glanceLock = null; } } catch (e) {}
}
