/* adhkar.js — v3.0 (spec: "Daily adhkar checklist — morning + evening,
   tap to complete, counter built in"). Two sessions, every dhikr with its
   count; tap the card to count, the built-in counter tracks the target,
   the day completes and resets itself tomorrow. The Arabic reuses the
   occasion duas already in the pool (one source of truth) — entries
   reference pool ids; inline entries carry their own text + source. */
'use strict';

/* the sessions — n = the count the Sunnah carries */
const ADHKAR_SESSIONS = [
  { id: 'morning', ar: 'أَذْكَارُ الصَّبَاح', en: 'Morning adhkar', win: 'after Fajr, before sunrise', icon: 'fajr',
    items: [
      { pool: 'occ-kursi', n: 1, label: 'Ayat al-Kursi — the day\'s guardian' },
      { pool: 'occ-qul1', n: 3, label: 'Al-Ikhlas ×3' },
      { pool: 'occ-qul2', n: 3, label: 'Al-Falaq ×3' },
      { pool: 'occ-qul3', n: 3, label: 'An-Nas ×3' },
      { pool: 'm-ht3433', n: 1, label: 'Sayyid al-Istighfar — the master of seeking forgiveness' },
      { pool: 'occ-m1', n: 1, label: 'Asbahna wa asbahal-mulku lillah' },
      { pool: 'occ-m3', n: 1, label: 'Allahumma bika asbahna…' },
      { pool: 'occ-m5', n: 3, label: 'Raditu billahi rabban — ×3' },
      { pool: 'occ-m8', n: 7, label: 'Hasbiyallahu la ilaha illa Huwa — ×7' },
      { pool: 'occ-m9', n: 3, label: 'Bismillahil-ladhi la yadurru — ×3' },
      { pool: 'occ-m6', n: 3, label: 'Allahumma \'afini fi badani — ×3' },
      { pool: 'occ-m11', n: 100, label: 'Subhanallahi wa bihamdih — ×100' },
      { inline: 1, ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', n: 10, label: 'The tahlil — ×10 (a hundred a day frees like ten slaves)',
        en: 'There is no god but Allah alone, without partner. To Him the dominion, to Him the praise, and He is over all things capable.', ref: 'Sahih al-Bukhari 3293 · Sahih Muslim 2691' }
    ] },
  { id: 'evening', ar: 'أَذْكَارُ المَسَاء', en: 'Evening adhkar', win: 'after Asr, into the night', icon: 'maghrib',
    items: [
      { pool: 'occ-kursi', n: 1, label: 'Ayat al-Kursi — the night\'s guardian' },
      { pool: 'occ-qul1', n: 3, label: 'Al-Ikhlas ×3' },
      { pool: 'occ-qul2', n: 3, label: 'Al-Falaq ×3' },
      { pool: 'occ-qul3', n: 3, label: 'An-Nas ×3' },
      { pool: 'm-ht3433', n: 1, label: 'Sayyid al-Istighfar' },
      { pool: 'occ-m2', n: 1, label: 'Amsayna wa amsal-mulku lillah' },
      { pool: 'occ-m4', n: 1, label: 'Allahumma bika amsayna…' },
      { pool: 'occ-m5', n: 3, label: 'Raditu billahi rabban — ×3' },
      { pool: 'occ-m8', n: 7, label: 'Hasbiyallahu la ilaha illa Huwa — ×7' },
      { pool: 'occ-m9', n: 3, label: 'Bismillahil-ladhi la yadurru — ×3' },
      { pool: 'occ-m10', n: 3, label: 'A\'udhu bikalimatillahit-tammat — ×3' },
      { pool: 'occ-m6', n: 3, label: 'Allahumma \'afini fi badani — ×3' },
      { pool: 'occ-m11', n: 100, label: 'Subhanallahi wa bihamdih — ×100' }
    ] }
];

function adhkarData() {
  const day = (typeof streakDayKey === 'function') ? streakDayKey() : '';
  let d = null;
  try { d = Store.get('adhkar', null) || {}; } catch (e) { d = {}; }
  if (d.day !== day) d = { day: day, morning: {}, evening: {} };
  d.morning = d.morning || {}; d.evening = d.evening || {};
  return d;
}
function adhkarSave(d) { try { Store.set('adhkar', d); } catch (e) {} }

/* the renderer */
let adhkarView = null;
function adhkarInit() {
  const wrap = document.getElementById('adhkar-body');
  if (!wrap) return;
  const build = () => {
    const d = adhkarData();
    /* session summary chips */
    const sum = (sid) => {
      const s = ADHKAR_SESSIONS.find(x => x.id === sid);
      const done = s.items.filter((it, i) => (d[sid][i] || 0) >= it.n).length;
      return { done: done, total: s.items.length };
    };
    if (!adhkarView) {
      wrap.innerHTML =
        '<div class="x-hero"><h3>Daily adhkar</h3><p>The morning and evening remembrance — the fortress of the believer\'s day. Tap each card as you recite: the counter counts with you, the session completes itself, and tomorrow it resets clean.</p></div>' +
        '<div class="more-grid">' + ADHKAR_SESSIONS.map(s => {
          const k = sum(s.id);
          return '<button type="button" class="more-tile adk-tile" data-adk="' + s.id + '" style="align-items:flex-start">' +
            '<span class="mt-ic">' + (ICONS[s.icon] || ICONS.sun) + '</span>' +
            '<span class="mt-t">' + s.en + '</span>' +
            '<span class="mt-s">' + s.win + ' · ' + s.items.length + ' adhkar</span>' +
            '<span class="adk-ring' + (k.done === k.total ? ' done' : '') + '">' + k.done + '/' + k.total + '</span>' +
          '</button>';
        }).join('') + '</div>' +
        '<div class="x-card" style="margin-top:14px"><h4>The habit</h4><p class="x-note">"Whoever says the morning and evening remembrance is protected" — the collections carry the promise in the words of each dhikr above. Morning runs from Fajr to sunrise (and is valid all morning); evening from Asr to Maghrib (and is valid all evening).</p></div>';
      wrap.querySelectorAll('[data-adk]').forEach(b => {
        b.onclick = () => { adhkarView = b.dataset.adk; build(); };
      });
    } else {
      const s = ADHKAR_SESSIONS.find(x => x.id === adhkarView);
      if (!s) { adhkarView = null; build(); return; }
      const rows = s.items.map((it, i) => {
        let ar = '', en = '', ref = '';
        if (it.inline) { ar = it.ar; en = it.en; ref = it.ref; }
        else {
          const d2 = (typeof duaById === 'function') ? duaById(it.pool) : null;
          if (d2) { ar = (typeof duaArabic === 'function') ? duaArabic(d2) : (d2.ar || ''); en = d2.en; ref = d2.ref; }
        }
        const c = d[s.id][i] || 0;
        const done = c >= it.n;
        return '<div class="adk-row' + (done ? ' done' : '') + '" data-adk-i="' + i + '">' +
          '<div class="adk-ar" dir="rtl">' + ar + '</div>' +
          '<div class="adk-label">' + it.label + '</div>' +
          (ref ? '<div class="dua-fp-ref"><span data-icon="doc"></span>' + ref + '</div>' : '') +
          '<div class="adk-ctls">' +
            '<button type="button" class="adk-tap" data-adk-tap="' + i + '" aria-label="Count">' +
              '<b>' + (done ? '✓' : c) + '</b><span>/ ' + it.n + '</span></button>' +
            (c > 0 && !done ? '<button type="button" class="adk-undo" data-adk-undo="' + i + '" aria-label="Undo one">−1</button>' : '') +
          '</div>' +
        '</div>';
      }).join('');
      const k = sum(s.id);
      wrap.innerHTML =
        '<button type="button" class="dua-back" id="adk-back"><span data-icon="chevL"></span><b>Adhkar</b></button>' +
        '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">' + s.ar + '</div>' +
          '<div class="dua-pagehead-en">' + s.en + '</div><div class="dua-pagehead-bio">' + s.win + ' — ' + k.done + ' of ' + k.total + ' complete</div></div>' +
        '<div class="gd-progress" style="margin:10px 0 14px">' + s.items.map((it, i) => '<i class="' + ((d[s.id][i] || 0) >= it.n ? 'on' : '') + '"></i>').join('') + '</div>' +
        (k.done === k.total ? '<div class="x-card" style="border-color:var(--accent)"><h4>Session complete — تَقَبَّلَ اللَّهُ</h4><p class="x-note">The morning and evening fortress is done for today. May Allah accept it and keep you constant upon it.</p></div>' : '') +
        rows;
      const bk = document.getElementById('adk-back');
      if (bk) bk.onclick = () => { adhkarView = null; build(); };
      wrap.querySelectorAll('[data-adk-tap]').forEach(b => {
        b.onclick = () => {
          const i = parseInt(b.dataset.adkTap, 10);
          const it = s.items[i];
          const dd = adhkarData();
          dd[s.id][i] = Math.min((dd[s.id][i] || 0) + 1, it.n);
          adhkarSave(dd);
          build();
        };
      });
      wrap.querySelectorAll('[data-adk-undo]').forEach(b => {
        b.onclick = () => {
          const i = parseInt(b.dataset.adkUndo, 10);
          const dd = adhkarData();
          dd[s.id][i] = Math.max(0, (dd[s.id][i] || 0) - 1);
          adhkarSave(dd);
          build();
        };
      });
    }
    try { applyIcons(); } catch (e) {}
  };
  build();
}
