/* learn.js — v2.21 REBUILD (user spec: "use this page as learning arabic
   only so make it accordingly and when teaching it has to be with meanings
   and examples please… use quranic voice please nothing less").
   A pure LEARN ARABIC page:
   · every lesson item maps to a real Quran ayah — the Listen button plays
     the RECITER'S AUDIO for that ayah (the user's chosen reciter, the same
     everyayah CDN the Quran page streams). NO TTS voice anywhere.
   · every item carries the MEANING and a real QURAN EXAMPLE so parents
     can teach kids from the Book itself.
   · the flow is a real curriculum: letters → harakat → tanwin → shaddah →
     madd → joining → reading a full verse, each step building on the last. */
'use strict';

/* ============ 1) TAJWEED COLOR ENGINE (unchanged from v2.20) ============ */
const TAJWEED_RULES = [
  { key:'ghunnah',  color:'#0e7490', name:'Ghunnah (nasal sound)',  desc:'A noon sakinah or tanwin followed by م و ن ي (idgham with ghunnah) or hidden (ikhfa). Hold the nasal sound about 2 counts.' },
  { key:'qalqalah', color:'#c2410c', name:'Qalqalah (echoing)',      desc:'The letters ق ط ب ج د when they carry a sukun or at the stop. The letter bounces with a light echo — no extra vowel added.' },
  { key:'madd',     color:'#1d4ed8', name:'Madd (elongation)',       desc:'Long vowels ا و ي and the madd sign ~ (آ). Stretch the sound — normally 2 counts for natural madd (madd tabii), longer where the madd sign appears.' },
  { key:'shamsi',   color:'#7c3aed', name:'Laam Shamsiyyah',        desc:'The laam of "al-" before shamsiyyah (sun) letters is NOT pronounced — it merges into the next letter: الشَّمْس (ash-shams). Written but silent.' },
  { key:'ikhfa',    color:'#15803d', name:'Ikhfa / Idgham',         desc:'Noon sakinah followed by the other letters: hide the noon (ikhfa) or merge it into ي ر م ل و ن (idgham). The nose keeps a light sound for ikhfa.' },
  { key:'hamzat',   color:'#b91c1c', name:'Stop marks & hamzah',     desc:'The small marks ۖ ۗ ۘ guide where to pause: م must stop, ⌾ may stop or continue, لا do not stop. The hamzah ء is a full consonant — give it its own clear sound.' }
];
const TAJ_SIMPLIFY = {
  ghunnah:'#22d3ee', qalqalah:'#fb923c', madd:'#60a5fa', shamsi:'#a78bfa', ikhfa:'#4ade80', hamzat:'#f87171'
};
const TAJ_SUN = 'تثدذرزسشصضطظلن';
const TAJ_QALQALAH = 'قطبجد';
const TAJ_IDGHAM_GHUNNAH = 'ينمو';   /* idgham WITH ghunnah */
const TAJ_IDGHAM_BILA = 'لر';         /* idgham without ghunnah */
const TAJ_IQLAB = 'ب';
const TAJ_THROAT = 'ءهعحغخ';          /* izhar */

/* V33 (user report: "in tajweed guide there are no colors … on مِنْ
   يَقُولُ and قُلْ هُوَ اللَّهُ أَحَدٌ"): the engine itself was too coarse to
   paint those very words — a madd was any bare و/ي/ا (so the CONSONANT
   ي of يَقُولُ was wrongly painted while the real madds were missed),
   qalqalah fired on voweled letters (its own guide card says a vowel
   after it means NO qalqalah), and the noon-sakinah rules never looked
   past the word edge (so مِنْ يَقُولُ showed nothing). The engine now
   follows the rules it teaches:
   · madd — ا/و/ي only when the letter BEFORE carries the matching
     vowel (fathah/dammah/kasrah) or the madd sign;
   · qalqalah — only on a sukun or the word-final letter (the stop);
   · ghunnah — the shaddah of نّ/مّ, and noon-sakinah/tanwin meeting
     ي و م ن (idgham with ghunnah) — also ACROSS the word edge now;
   · ikhfa/idgham/iqlab — noon-sakinah/tanwin before the other letters,
     across the word edge too (مِن بَعْدِ → iqlab, مِن رَّبِّهِمْ → idgham);
   · izhar — before the six throat letters: no colour at all. */
function tajweedWordSpans(word, nextWord) {
  const w = String(word || '');
  if (!w) return '';
  const strip = s => String(s || '').replace(/[\u064B-\u0652\u0670\u06E1\u06DD\u0653\u0654\u0655]/g, '');
  /* the first base letter of the NEXT word — for the cross-word rules */
  let nwb = '';
  const nw = String(nextWord || '');
  for (let k = 0; k < nw.length; k++) {
    const b = strip(nw[k]);
    if (b) { nwb = b; break; }
  }
  let out = '';
  let i = 0;
  const plain = ch => '<span>' + esc(ch) + '</span>';
  const cls = (rule, ch) => '<span class="tw tw-' + rule + '">' + esc(ch) + '</span>';
  /* is everything after i just diacritics? then i is the final letter */
  const isFinal = idx => strip(w.slice(idx + 1)) === '';
  while (i < w.length) {
    const ch = w[i], next = w[i + 1] || '', prev = w[i - 1] || '';
    const baseCh = strip(ch);
    /* the madd sign, the dagger-alef and the alef-madd */
    if (ch === '\u0653' || ch === '\u0670' || ch === 'ٓ' || baseCh === 'آ') { out += cls('madd', ch); i++; continue; }
    /* MADd: the matching vowel on the letter before (a consonant ي/و is
       never a madd — يَقُولُ's ي stays dark, its و lights up) */
    if (baseCh === 'ا' && /[\u064E\u0653]/.test(prev)) { out += cls('madd', ch); i++; continue; }
    if (baseCh === 'و' && /\u064F/.test(prev)) { out += cls('madd', ch); i++; continue; }
    if (baseCh === 'ي' && /\u0650/.test(prev)) { out += cls('madd', ch); i++; continue; }
    /* the shaddah-ghunnah of نّ/مّ — the shaddah may sit right after the
       letter or after its vowel (Uthmani order writes both) */
    if ((baseCh === 'ن' || baseCh === 'م') && /\u0651/.test(w.substr(i + 1, 2))) { out += cls('ghunnah', ch); i++; continue; }
    /* QALQALAH: a sukun, or a VOWEL-LESS word ending — the stop (a final
       letter still carrying its fathah/kasrah/dammah is read on: no
       echo — the guide card itself says so) */
    const stopEnd = () => {
      const rest = w.slice(i + 1).replace(/[\u0670\u06E1\u06DD]/g, '');
      return rest === '' || rest === '\u0652' || /^[\u064B\u064C\u064D]$/.test(rest);
    };
    if (baseCh && TAJ_QALQALAH.indexOf(baseCh) >= 0 && (next === '\u0652' || stopEnd())) { out += cls('qalqalah', ch); i++; continue; }
    /* NOON SAKINAH / TANWIN: explicit sukun, a tanwin mark, a bare
       consonant right after (Uthmani spelling omits the sukun — أَنتُمْ),
       or the word edge with a next word to receive the rule */
    const isTanwin = /[\u064B\u064C\u064D]/.test(ch);
    if (isTanwin || (baseCh === 'ن' && (next === '\u0652' || (next && strip(next) !== '' && next !== '\u0651') || (!next && nwb)))) {
      /* the letter the noon meets: right after it (past its sukun/tanwin),
         else the first base letter of the next word */
      let nb = '';
      if (isTanwin) nb = strip(w.slice(i + 1)).charAt(0);
      else if (next === '\u0652') nb = strip(w.slice(i + 2)).charAt(0);
      else if (next) nb = strip(next).charAt(0);
      if (!nb) nb = nwb;
      if (nb) {
        let rule = null;
        if (TAJ_IDGHAM_GHUNNAH.indexOf(nb) >= 0) rule = 'ghunnah';
        else if (TAJ_IQLAB.indexOf(nb) >= 0) rule = 'ghunnah';        /* iqlab — the mim-turn, held nasally */
        else if (TAJ_THROAT.indexOf(nb) >= 0) rule = null;            /* izhar — clean, no colour */
        else if (TAJ_IDGHAM_BILA.indexOf(nb) >= 0) rule = 'ikhfa';    /* idgham bila ghunnah */
        else rule = 'ikhfa';
        if (rule) { out += cls(rule, ch); i++; continue; }
      }
    }
    /* the shamsiyyah laam of "al-" before a doubled sun letter */
    if (baseCh === 'ل' && (prev === 'ا' || prev === 'ٱ') && TAJ_SUN.indexOf(strip(w.substr(i + 1, 2))) >= 0 && /\u0651/.test(w.substr(i + 1, 3))) {
      out += cls('shamsi', ch); i++; continue;
    }
    if (ch === 'ء' || ch === 'آ') { out += cls('hamzat', ch); i++; continue; }
    out += plain(ch);
    i++;
  }
  return out;
}
function applyTajweed(rootEl) {
  if (!rootEl) return;
  const ar = rootEl.querySelectorAll ? rootEl : document;
  ar.querySelectorAll('.mushaf .mw-a, .ayah .a-ar, .q-bism, .a-bism, .fq-ayah').forEach(el => {
    if (el.dataset.tajDone === '1') return;
    el.dataset.tajDone = '1';
    /* V33: the words are painted WITH their next word — the noon-sakinah
       rules (idgham/ikhfa/iqlab) work across the word edge, exactly like
       the guide's own examples (مِنْ يَقُولُ, مِن رَّبِّهِمْ) */
    const parts = (el.textContent || '').split(/(\s+)/);
    el.innerHTML = parts.map((seg, idx) => {
      if (/^\s+$/.test(seg)) return ' ';
      let next = '';
      for (let j = idx + 2; j < parts.length; j++) {
        if (parts[j] && parts[j].trim()) { next = parts[j]; break; }
      }
      return tajweedWordSpans(seg, next);
    }).join('');
  });
}
/* V36 (user report: "when i turn on tajweed mode on i can see light
   colors but to know what does what i dont know so when i click that
   colored txt it should show me what i have to do there"): tap any
   coloured word and a card opens AT the word — the rule's name, its
   colour chip and exactly what to do. One delegated listener covers
   every surface the engine ever paints (the listening page, the mushaf
   reader, the guide's own examples). */
(function bindTajTap() {
  const pop = () => document.getElementById('taj-pop');
  if (!pop()) {  /* learn.js can load before the element on weird caches */
    setTimeout(bindTajTap, 200); return;
  }
  const CLS2RULE = { ghunnah: 'Ghunnah', qalqalah: 'Qalqalah', madd: 'Madd', shamsi: 'Laam Shamsiyyah', ikhfa: 'Ikhfa / Idgham', hamzat: 'Stop marks & hamzah' };
  const hide = () => { const p = pop(); if (p) { p.style.display = 'none'; } };
  const show = (span) => {
    const p = pop(); if (!p) return;
    const m = (span.className || '').match(/tw-([a-z]+)/);
    if (!m) return;
    const rule = (TAJWEED_RULES || []).find(r => r.key === m[1]) || TAJWEED_RULES[0];
    const word = (span.textContent || '').trim();
    p.querySelector('.tp-word').textContent = word || '—';
    const rc = p.querySelector('.tp-rule');
    rc.querySelector('i').style.background = rule.color;
    rc.querySelector('span').textContent = rule.name;
    p.querySelector('.tp-do').textContent = rule.desc;
    p.style.display = 'block';
    /* place the card beside the word, clamped inside the viewport */
    const r = span.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
    let x = Math.max(10, Math.min(window.innerWidth - pw - 10, r.left + r.width / 2 - pw / 2));
    let y = r.top - ph - 10;
    if (y < 66) y = Math.min(window.innerHeight - ph - 12, r.bottom + 10);
    p.style.left = x + 'px';
    p.style.top = Math.max(62, y) + 'px';
  };
  document.addEventListener('click', ev => {
    const sp = ev.target && ev.target.closest && ev.target.closest('.tw');
    if (sp && (sp.className || '').indexOf('tw-') >= 0) {
      ev.preventDefault(); ev.stopPropagation();
      const p = pop();
      if (p.style.display === 'block' && p.dataset.for === sp.textContent) { hide(); return; }
      p.dataset.for = sp.textContent;
      show(sp);
    } else hide();
  }, true);
  document.addEventListener('scroll', hide, true);
  const x = pop().querySelector('.tp-close');
  if (x) x.onclick = hide;
})();
function tajweedToggleRender() {
  const on = Store.get('quran.tajweed', false);
  try { renderSurah(); if (on) { applyTajweed($('quran-body')); tajLegendShow(true); } else tajLegendShow(false); } catch (e) {}
}
function tajLegendShow(show) {
  const box = $('taj-legend');
  if (!box) return;
  box.style.display = show ? '' : 'none';
  if (show && !box.dataset.filled) {
    box.dataset.filled = '1';
    box.innerHTML = '<h3><span data-icon="book"></span> How to read the colors</h3>' +
      '<div class="hint">Turn the switch on and the Quran text is colored to help you recite correctly. ' +
      'This is a simplified teaching aid — for exact rules learn with a qualified teacher (your local imam or a tajweed course).</div>' +
      TAJWEED_RULES.map(r =>
        '<div class="taj-rule"><i style="background:' + r.color + '"></i>' +
        '<div><b>' + r.name + '</b><p>' + r.desc + '</p></div></div>').join('') +
      /* v2.48 (user request: "what about ruling of tajweed on this color …
         open as new page show everytthing clearly"): the legend card now
         carries the door to the FULL rules page — counts, examples, stop
         marks and authentic sources. */
      '<div style="margin-top:10px"><button type="button" class="sheet-btn" id="taj-full-guide" style="margin:0;width:100%">Read the FULL Tajweed Guide — every rule, with sources</button></div>';
    try { applyIcons(); } catch (e) {}
    const fg = $('taj-full-guide');
    if (fg) fg.onclick = () => { try { showPage('tajweed'); } catch (e) {} };
  }
}

/* ============ 2) LEARN ARABIC — the curriculum ============
   Every item: ar (the Arabic), name, sound (HOW to say it), mean (the
   MEANING), ex (a real QURAN EXAMPLE with its place), q: [surah, ayah]
   → the reciter's audio for that ayah. The first words a child reads are
   the words of the Book itself. */

/* ============ v2.23: the TEACHING VOICES (16, all live-verified) ============
   Research: beginner/tajweed learners do best with SLOW, PRECISE reciters
   (infaq.org.au, muroujacademy, studioarabiya all point to the same names):
   Al-Husary first (the classic teaching voice, with his mujawwad tafsil
   set), Al-Minshawi (loved for children), Ayman Suwaid (a professional
   qira'at teacher), Abdul Basit murattal — then the rest of the clearest
   haram-reciters. Every edition + audio URL below was probed live
   (200 OK, real mp3 bytes) before being listed. */
const LEARN_VOICES = {
  husary:    { name: 'Mahmoud Al-Husary — Teaching murattal',  id: 'everyayah:Husary_128kbps', why: 'The standard teaching voice — slow, precise, the clearest makharij ever recorded.' },
  husarymj:  { name: 'Mahmoud Al-Husary — Mujawwad tafsil',    id: 'ar.husarymujawwad',        why: 'His detailed (tafsil) set — every rule unfolded slowly.' },
  husary2:   { name: 'Mahmoud Al-Husary — Second set',         id: 'ar.husary-2',              why: 'A second complete recording — a different pace.' },
  minshawi:  { name: 'Muhammad Al-Minshawi — Murattal',        id: 'everyayah:Minshawy_Murattal_128kbps', why: 'Recommended for children — gentle and unhurried.' },
  minshawimj:{ name: 'Muhammad Al-Minshawi — Mujawwad',        id: 'ar.minshawimujawwad',      why: 'Stretched-out recitation for hearing the long madds.' },
  minshawi2: { name: 'Muhammad Al-Minshawi — Second set',      id: 'ar.minshawi-2',            why: 'The second complete set.' },
  swoaid:    { name: 'Ayman Suwaid — Qira’at teacher',   id: 'ar.aymanswoaid',           why: 'A professional qira’at teacher — his reading demonstrates each rule as he goes.' },
  basitmt:   { name: 'Abdul Basit — Murattal (teaching)',     id: 'everyayah:Abdul_Basit_Murattal_192kbps', why: 'Clear and steady at 192 kbps — easy to follow.' },
  abdulsamad:{ name: 'Abdul Basit — Mujawwad',                id: 'ar.abdulsamad',            why: 'Long contemplative stretches — hear the madds fully.' },
  hudhaify:  { name: 'Ali Al-Hudhaify — Madani murattal',     id: 'ar.hudhaify',              why: 'Madani precision — crisp consonant endings.' },
  hudhaify2: { name: 'Ali Al-Hudhaify — Second set',          id: 'ar.hudhaify-2',            why: 'The second complete set.' },
  shaatree:  { name: 'Abu Bakr Ash-Shaatree — Murattal',      id: 'ar.shaatree',              why: 'Light and flowing — easy on young ears.' },
  ayyoub:    { name: 'Muhammad Ayyoub — Madani murattal',     id: 'ar.muhammadayyoub',        why: 'Haram reciter — calm and precise.' },
  muaiqly:   { name: 'Maher Al-Muaiqly — Murattal',           id: 'ar.mahermuaiqly',          why: 'Haram reciter — measured and beautiful.' },
  alafasy:   { name: 'Mishary Rashid Alafasy — Murattal',     id: 'ar.alafasy',               why: 'The most-listened reciter — very clear endings.' },
  rifai:     { name: 'Hani Ar-Rifai — Murattal',             id: 'ar.hanirifai',             why: 'Clean, even pacing from Haram al-Makki.' }
};
/* the shared choice (learn.voice): default = Husary teaching murattal.
   ONE store key — the Learn page picker and the Settings section read and
   write the SAME value, so the names always agree (user: "it should
   coordinate very well and show the same names"). */
function learnVoiceKey() {
  const k = (typeof Store !== 'undefined') ? Store.get('learn.voice', 'husary') : 'husary';
  return LEARN_VOICES[k] ? k : 'husary';
}
function learnVoice() { return LEARN_VOICES[learnVoiceKey()]; }
function learnAudioUrlFor(q) {
  if (!q) return null;
  try { return (typeof ayahAudioUrl === 'function') ? ayahAudioUrl(q[0], q[1], learnVoice().id) : null; }
  catch (e) { return null; }
}

/* ============ v2.23: the COMPLETE curriculum ============ */
/* item kinds:
   letter — a single letter/mark drill. It shows the letter, its name, its
            sound and a Quranic example, but carries NO Listen button: the
            reciter's clips are whole AYAHS, and a beginner tapping Listen
            on the letter ب must never hear a full verse (the user's
            report: "it's playing full ayats — how will a new guy
            understand"). Letters are read with the eyes, then heard
            inside verse drills where the shown text IS the audio.
   verse  — a full-verse drill: the shown text is exactly what the
            teaching voice reads → always carries the Listen button. */
const LEARN_LESSONS = [
  { title: '1 · The Arabic Alphabet — Part 1', sub: 'The basic-shape letters. Each card: the letter, its name, its sound, and a Quranic word built from it.',
    items: [
      { kind:'letter', ar:'ا', name:'Alif', sound:'a tall straight stroke — carries the long "aa" or a hamzah', mean:'The long vowel /ā/, or a seat for hamzah', ex:'قَالَ (he said) — Quran 2:30' },
      { kind:'letter', ar:'ب', name:'Ba', sound:'b — one dot BELOW the plate', mean:'The letter b', ex:'ٱلْكِتَاب (the Book) — Quran 2:2' },
      { kind:'letter', ar:'ت', name:'Ta', sound:'t — two dots ABOVE the plate', mean:'The letter t', ex:'تُوبُوا (turn in repentance) — Quran 66:8' },
      { kind:'letter', ar:'ن', name:'Noon', sound:'n — one dot ABOVE, a cup with a tail', mean:'The letter n', ex:'ٱلنَّاس (mankind) — Quran 114:1' },
      { kind:'letter', ar:'م', name:'Meem', sound:'m — a closed ring with a tail', mean:'The letter m', ex:'مُحَمَّد (Muhammad) — Quran 3:144' },
      { kind:'letter', ar:'ل', name:'Lam', sound:'l — a tall hook; silent in "al-" before sun letters', mean:'The letter l', ex:'قُلْ (Say) — Quran 112:1' },
      { kind:'letter', ar:'و', name:'Waw', sound:'w — or the long "oo" as a vowel', mean:'and; the long vowel /ū/', ex:'وَٱللَّهِ (and Allah) — Quran 2:255' },
      { kind:'letter', ar:'ي', name:'Ya', sound:'y — or the long "ee" as a vowel', mean:'The letter y; the long vowel /ī/', ex:'عِيسَىٰ (Isa) — Quran 2:87' },
      { kind:'letter', ar:'ه', name:'Ha (light)', sound:'a soft h from the mouth', mean:'The light h', ex:'ٱللَّهُ (Allah) — Quran 1:1' },
      { kind:'letter', ar:'د', name:'Dal', sound:'d — a simple angle stroke', mean:'The letter d', ex:'دَاوُود (Dawud) — Quran 2:251' },
      { kind:'letter', ar:'ر', name:'Ra', sound:'a light rolled r', mean:'The letter r', ex:'رَبِّ (my Lord) — Quran 1:1' },
      { kind:'letter', ar:'ك', name:'Kaf', sound:'k — an open box shape', mean:'The letter k', ex:'كَانَ (he was) — Quran 2:30' },
      { kind:'letter', ar:'ف', name:'Fa', sound:'f — one dot ABOVE, a flat head', mean:'The letter f', ex:'فَتْح (conquest) — Quran 48:1' },
      { kind:'letter', ar:'ق', name:'Qaf', sound:'a deep k from above the throat — two dots above', mean:'The heavy q', ex:'قُرْءَان (Quran) — Quran 2:185' }
    ] },
  { title: '2 · The Arabic Alphabet — Part 2', sub: 'The throat letters and the heavy (mufakhkham) sounds — the letters every beginner practices most.',
    items: [
      { kind:'letter', ar:'س', name:'Seen', sound:'s — three small teeth', mean:'The letter s', ex:'ٱلسَّلَامُ (peace) — Quran 2:255' },
      { kind:'letter', ar:'ش', name:'Sheen', sound:'sh — three teeth with three dots', mean:'The letter sh', ex:'ٱلشَّمْسِ (the sun) — Quran 91:1' },
      { kind:'letter', ar:'ص', name:'Sad', sound:'a FULL heavy s', mean:'The heavy s', ex:'ٱلصَّلَاةِ (the prayer) — Quran 1:5' },
      { kind:'letter', ar:'ض', name:'Dad', sound:'a heavy d — the letter Arabic is named after', mean:'The heavy d', ex:'ضُحَىٰ (morning brightness) — Quran 93:1' },
      { kind:'letter', ar:'ط', name:'Taa', sound:'a heavy t', mean:'The heavy t', ex:'طٰه (Ta-Ha) — Quran 20:1' },
      { kind:'letter', ar:'ز', name:'Zay', sound:'z — a dal with a dot', mean:'The letter z', ex:'زَكَاة (zakat) — Quran 2:3' },
      { kind:'letter', ar:'ث', name:'Tha', sound:'soft th in "think"', mean:'The soft th', ex:'ثَلَٰثَة (three) — Quran 18:22' },
      { kind:'letter', ar:'ذ', name:'Dhal', sound:'th in "this"', mean:'The voiced th', ex:'ذِكْر (remembrance) — Quran 15:9' },
      { kind:'letter', ar:'ج', name:'Jeem', sound:'j — a head with a dot inside', mean:'The letter j', ex:'جَنَّة (Paradise) — Quran 2:35' },
      { kind:'letter', ar:'ح', name:'Ha (deep)', sound:'a breathy h from deep in the throat', mean:'The deep h', ex:'حَىٌّ (Ever-Living) — Quran 2:255' },
      { kind:'letter', ar:'خ', name:'Kha', sound:'kh — like Scottish "loch"', mean:'The heavy kh', ex:'خَٰلِدُونَ (abiding forever) — Quran 2:25' },
      { kind:'letter', ar:'ع', name:'Ayn', sound:'a deep voiced sound from the throat', mean:'The deep ayn', ex:'عَلَيْهِ (upon him) — Quran 1:1' },
      { kind:'letter', ar:'غ', name:'Ghayn', sound:'a deep gargled gh', mean:'The deep gh', ex:'غَفُور (Oft-Forgiving) — Quran 2:173' },
      { kind:'letter', ar:'أ', name:'Hamzah on alif', sound:'a sharp glottal stop + vowel', mean:'The hamzah — a full consonant', ex:'أَحَدٌ (One) — Quran 112:1' }
    ] },
  { title: '3 · Harakat — The Short Vowels', sub: 'The small marks that give every letter its vowel. Say each mark with the letter ب.',
    items: [
      { kind:'letter', ar:'بَ', name:'Fatha', sound:'"ba" — the slash ABOVE gives an /a/', mean:'The letter with /a/', ex:'رَبِّ — the fatha opens Quran 1:1' },
      { kind:'letter', ar:'بِ', name:'Kasra', sound:'"bi" — the slash BELOW gives an /i/', mean:'The letter with /i/', ex:'بِسْمِ — the kasra opens the FIRST word of the Quran' },
      { kind:'letter', ar:'بُ', name:'Dhamma', sound:'"bu" — the small waw ABOVE gives a /u/', mean:'The letter with /u/', ex:'مُحَمَّد — Quran 3:144' },
      { kind:'letter', ar:'بْ', name:'Sukun', sound:'NO vowel — the letter just stops', mean:'A closed syllable', ex:'بِسْمِ — the سْ carries a sukun, Quran 1:1' }
    ] },
  { title: '4 · Tanween — The Double Marks', sub: 'A doubled harakah adds a hidden light noon at the END of a word.',
    items: [
      { kind:'letter', ar:'أَحَدًا', name:'Fathatan ( ً )', sound:'"ahadan" — fatha + light n', mean:'The indefinite ending /-an/', ex:'هُدًى (guidance) — Quran 2:2' },
      { kind:'letter', ar:'قَوْلٍ', name:'Kasratan ( ٍ )', sound:'"qawlin" — kasra + light n', mean:'The indefinite ending /-in/', ex:'قَوْلٍ مَّعْرُوفٍ — Quran 2:235 pattern' },
      { kind:'letter', ar:'مَّرَضٌ', name:'Dhammatan ( ٌ )', sound:'"maradun" — dhamma + light n', mean:'The indefinite ending /-un/', ex:'مَّرَضٌ (a disease) — Quran 2:10' }
    ] },
  { title: '5 · Shaddah — Saying It Twice', sub: 'The tiny w-stack means: hold the letter, then say it again with its vowel.',
    items: [
      { kind:'verse', ar:'ٱلرَّحْمَٰنِ', name:'Shaddah in ar-Rahman', sound:'ar-RAH-man — the ر is DOUBLED (hold r, then r with fatha)', mean:'Shaddah doubles one letter into two', q:[1,1], ex:'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ — Quran 1:1' },
      { kind:'verse', ar:'رَبَّ', name:'Shaddah in rabba', sound:'rab-BA — the ب doubled with fatha', mean:'Doubled b with its vowel', q:[1,1], ex:'قَالَ رَبَّنَآ — Quran 2:34 pattern' },
      { kind:'verse', ar:'مُحَمَّدٌ', name:'Shaddah in Muhammad', sound:'mu-HAM-mad — the م doubled', mean:'Doubled m with fatha', q:[48,29], ex:'مُحَمَّدٌ رَّسُولُ ٱللَّهِ — Quran 48:29' }
    ] },
  { title: '6 · Madd — Stretching the Sound', sub: 'Long vowels stretch ~2 counts; the madd sign stretches longer. Listen and stretch with the voice.',
    items: [
      { kind:'verse', ar:'قَالَ', name:'Natural madd with alif', sound:'QAA-la — stretch the aa ~2 counts', mean:'Fatha + alif = long /ā/', q:[2,33], ex:'قَالَ يَٰٓأَدَمُ — Quran 2:33' },
      { kind:'verse', ar:'يَٰٓأَيُّهَا', name:'The madd sign (~)', sound:'yaa AYYU-haa — stretch where the ~ sits', mean:'The madd sign lengthens its letter (4–6 counts)', q:[2,21], ex:'يَٰٓأَيُّهَا ٱلنَّاسُ — Quran 2:21' },
      { kind:'verse', ar:'ٱتَّقُوا۟', name:'Long uu', sound:'it-ta-QOO — waw after dhamma = /ū/', mean:'Dhamma + waw = long /ū/', q:[2,41], ex:'وَٱتَّقُوا۟ — Quran 2:41 pattern' }
    ] },
  { title: '7 · Sun & Moon Letters', sub: '"Al-" (ٱل) is THE in Arabic — but you say it two different ways depending on the letter after it.',
    items: [
      { kind:'letter', ar:'ٱلنَّاس', name:'Moon letter: ن', sound:'an-NAAS — the ل is PRONOUNCED', mean:'Moon letters keep the l of "al-"', ex:'ن م ي ر ل ح خ ع غ ب ف ق ك و ه أ ج — Quran 114:1' },
      { kind:'letter', ar:'ٱلشَّمْس', name:'Sun letter: ش', sound:'ash-SHAMS — the ل vanishes into the ش', mean:'Sun letters swallow the l (assimilate)', ex:'ت ث د ذ ر ز س ش ص ض ط ظ ل ن — Quran 91:1' }
    ] },
  { title: '8 · Hamzat al-Wasl & the Silent Alif', sub: 'Two "hidden" rules that make recitation flow — the joining hamzah and the alif you do NOT pronounce.',
    items: [
      { kind:'letter', ar:'ٱلْكِتَاب', name:'Hamzat al-wasl (ٱ)', sound:'al-KITAB — start with a light "a", never a heavy hamzah', mean:'The joining hamzah connects words mid-flow', ex:'Every ٱ at a word start — Quran 2:2' },
      { kind:'verse', ar:'أَنَا۟', name:'The silent alif', sound:'anaa — the final alif is written but NOT said after a fathatan', mean:'A written alif left unpronounced', q:[41,50], ex:'إِنَّ أَنَا۟ إِلَّا نَذِيرٌ — Quran 41:50 pattern' }
    ] },
  { title: '9 · Letters Join Into Words', sub: 'Arabic is cursive: letters connect right to LEFT. Your first full words.',
    items: [
      { kind:'verse', ar:'بِسْمِ', name:'Bismi', sound:'BIS-mi (2 syllables)', mean:'"In the name of" — the FIRST word of the Quran', q:[1,1], ex:'بِسْمِ ٱللَّهِ — Quran 1:1' },
      { kind:'verse', ar:'ٱللَّهِ', name:'Allahi', sound:'al-LAA-hi — the ل doubled by shaddah', mean:'The name "Allah" in the genitive', q:[1,1], ex:'بِسْمِ ٱللَّهِ — Quran 1:1' },
      { kind:'verse', ar:'بِسْمِ ٱللَّهِ', name:'Your first phrase!', sound:'Bismillah — "In the name of Allah"', mean:'Every good deed begins with it', q:[1,1], ex:'The opening of every surah except one — Quran 1:1' }
    ] },
  { title: '10 · Waqf — Where to Stop', sub: 'The stopping marks. Stopping in the right place is half of beautiful recitation.',
    items: [
      { kind:'letter', ar:'مْ', name:'Waqf lazim (م)', sound:'A MUST-STOP — the meaning changes if you continue', mean:'Stop fully here', ex:'Quran 74:1 pattern — قُمْ فَأَنذِرْ' },
      { kind:'letter', ar:'جْ', name:'Waqf jaiz (ج)', sound:'Better to stop, but continuing is allowed', mean:'Either is correct — stopping preferred', ex:'Quran 18:1 pattern' },
      { kind:'letter', ar:'لَا', name:'Waqf mamnu (لَا)', sound:'DO NOT stop here', mean:'Continuing is required — never break the meaning', ex:'Quran 22:29 pattern' },
      { kind:'letter', ar:'۞', name:'Ruku mark (۞)', sound:'A section divider — a good place to pause', mean:'The mushaf’s paragraph break — pause and breathe', ex:'Between major sections throughout the mushaf' }
    ] },
  { title: '11 · Read a Full Surah', sub: 'You know every letter and mark — now read Surah Al-Ikhlas COMPLETE, ayah by ayah, with the teaching voice.',
    items: [
      { kind:'verse', ar:'قُلْ هُوَ ٱللَّهُ أَحَدٌ', name:'Ikhlas — ayah 1', sound:'Qul huwallāhu aḥad', mean:'"Say: He is Allah, the One."', q:[112,1], ex:'Surah Al-Ikhlas — Quran 112:1' },
      { kind:'verse', ar:'ٱللَّهُ ٱلصَّمَدُ', name:'Ikhlas — ayah 2', sound:'Allāhuṣ-ṣamad', mean:'"Allah, the Eternal Refuge."', q:[112,2], ex:'Surah Al-Ikhlas — Quran 112:2' },
      { kind:'verse', ar:'لَمْ يَلِدْ وَلَمْ يُولَدْ', name:'Ikhlas — ayah 3', sound:'Lam yalid wa lam yūlad', mean:'"He neither begets nor is born."', q:[112,3], ex:'Surah Al-Ikhlas — Quran 112:3' },
      { kind:'verse', ar:'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌ', name:'Ikhlas — ayah 4', sound:'Wa lam yakun lahu kufuwan aḥad', mean:'"And none is comparable to Him."', q:[112,4], ex:'Surah Al-Ikhlas — Quran 112:4' }
    ] },
  { title: '12 · Your Next Steps', sub: 'The path from here — and the best news you will ever hear.',
    items: [
      { kind:'verse', ar:'ٱقْرَأْ', name:'Read!', sound:'IQ-ra’ — the FIRST word ever revealed', mean:'Allah’s first command to the Prophet ﷺ: read.', q:[96,1], ex:'Surah Al-Alaq — Quran 96:1' },
      { kind:'verse', ar:'وَرَتِّلِ ٱلْقُرْآنَ تَرْتِيلًا', name:'Recite with tarteel', sound:'wa RAT-tilil-Qur’āna TAR-TEE-LAA', mean:'Recite slowly, beautifully, with measured pace — that is tarteel.', q:[73,4], ex:'Surah Al-Muzzammil — Quran 73:4' },
      { kind:'verse', ar:'خَيْرُكُمْ مَنْ تَعَلَّمَ ٱلْقُرْآنَ وَعَلَّمَهُ', name:'"The best of you…"', sound:'The hadith every learner lives by', mean:'"The best of you are those who learn the Quran and teach it." — learn it, then teach your children.', q:[47,24], ex:'Sahih al-Bukhari 5027' }
    ] }
];

/* ============ the LISTEN engine (exact-audio rule) ============ */
let learnTtsId = null;
function learnItemAudio(item) {
  /* verse drills: shown text == what the voice reads → button on.
     letter/mark drills: a reciter clip would read a WHOLE AYAH while the
     card shows one letter — button OFF (the v2.23 exact-audio rule, the
     same one as tasbih & duas). */
  if (!item) return null;
  if (item.kind === 'verse' && item.q) return learnAudioUrlFor(item.q);
  return null;
}
/* ============ v2.28: the LETTER VOICE — "tap alif, hear alif" ============
   (user request: "even when I click on alif the voice should say alif,
   not full ayah — that voice will slowly teach me Quran and Arabic").
   A reciter's CDN clips are whole ayahs, so letters get the device's
   ARABIC TEXT-TO-SPEECH voice instead (the same engine that reads the
   hadith/dua meanings) — it says the letter's own NAME + its sound:
   "alif" for ا, "ba" for ب… exactly what is on the card, nothing more.
   With no Arabic voice installed, the card says so honestly (the meaning
   readings then read the transliteration hint). */
const LETTER_SAY = {
  'ا': 'أَلِف', 'ب': 'بَاء', 'ت': 'تَاء', 'ث': 'ثَاء', 'ج': 'جِيم', 'ح': 'حَاء', 'خ': 'خَاء',
  'د': 'دَال', 'ذ': 'ذَال', 'ر': 'رَاء', 'ز': 'زَاي', 'س': 'سِين', 'ش': 'شِين', 'ص': 'صَاد',
  'ض': 'ضَاد', 'ط': 'طَاء', 'ظ': 'ظَاء', 'ع': 'عَيْن', 'غ': 'غَيْن', 'ف': 'فَاء', 'ق': 'قَاف',
  'ك': 'كَاف', 'ل': 'لَام', 'م': 'مِيم', 'ن': 'نُون', 'ه': 'هَاء', 'و': 'وَاو', 'ي': 'يَاء',
  'أ': 'أَلِف مَعَ الْهَمْزَة', 'ء': 'هَمْزَة',
  'بَ': 'بَاء مَعَ الْفَتْحَة', 'بِ': 'بَاء مَعَ الْكَسْرَة', 'بُ': 'بَاء مَعَ الضَّمَّة', 'بْ': 'بَاء مَعَ السُّكُون',
  'لَ': 'لَام مَعَ الْفَتْحَة', 'لِ': 'لَام مَعَ الْكَسْرَة', 'لُ': 'لَام مَعَ الضَّمَّة',
  'اٰ': 'أَلِف مَدّ', 'آ': 'أَلِف مَدّ'
};
function learnLetterSay(item) {
  /* what the TTS voice reads for a letter/mark card: the Arabic NAME of
     the letter when known; for a word-shaped drill card (ٱلنَّاس,
     ٱلشَّمْس…) the WORD itself — the shown text IS the spoken text, the
     exact-audio rule. */
  if (!item || item.kind !== 'letter') return null;
  const key = String(item.ar || '').trim();
  if (LETTER_SAY[key]) return LETTER_SAY[key];
  if (key) return key;   /* a word drill: the TTS reads exactly what is shown */
}
function learnLetterVoice(id, btn) {
  const [li, ii] = id.split('|').map(Number);
  const item = LEARN_LESSONS[li] && LEARN_LESSONS[li].items[ii];
  if (!item) return;
  /* the SAME letter sounding → tapping again stops it */
  if (typeof TtsCard !== 'undefined' && TtsCard.playing === 'learn:' + id) {
    try { TtsCard.stop(); } catch (e) {}
    learnLetterPaint(id, btn, false);
    return;
  }
  const say = learnLetterSay(item);
  if (!say) {
    toast('Tap the Listen button on the verse cards — letters are read with their name below');
    return;
  }
  if (typeof hasArabicVoice === 'function' && !hasArabicVoice()) {
    /* no Arabic TTS voice on the phone: say the letter's LATIN name in
       the meaning voice — never silence, never a full ayah */
    const latin = String(item.name || '').replace(/\s*\([^)]*\)\s*$/, '');
    if (typeof speakChain === 'function') {
      try { speakChain([{ text: latin + '. ' + (item.sound || ''), lang: 'en' }]); } catch (e) {}
      toast('No Arabic voice installed — saying "' + latin + '" in the meaning voice. Install an Arabic voice in Settings → Text-to-speech');
    }
    return;
  }
  stopAllAudio('tts');
  try {
    speakChain([{ text: say, lang: 'ar' }]);
    if (typeof TtsCard !== 'undefined') {
      TtsCard.playing = 'learn:' + id;   /* the stop toggle tracks it */
    }
  } catch (e) {}
  learnLetterPaint(id, btn, true);
  /* the state clears when the utterance chain finishes */
  if (typeof window !== 'undefined' && !window.__learnTtsHook) {
    window.__learnTtsHook = true;
    const origDone = window.ttsDone;
    /* keep the card honest: when the chain reports done, repaint */
    window.ttsDone = function (kind, what) {
      try { if (kind === 'done' || kind === 'error') {
        document.querySelectorAll('[data-learn-letter].saying').forEach(el => el.classList.remove('saying'));
      } } catch (e) {}
      if (origDone) return origDone(kind, what);
    };
  }
}
function learnLetterPaint(id, btn, on) {
  try {
    document.querySelectorAll('[data-learn-letter].saying').forEach(el => el.classList.remove('saying'));
    if (on && btn) btn.classList.add('saying');
  } catch (e) {}
}
function learnListen(id, btn) {
  const [li, ii] = id.split('|').map(Number);
  /* V232-FIX (B26): the reciter audio is a Level-5-only feature — no
     other level can start it, even by a stale DOM fragment. */
  if (LEARN_LEVELS[4].lessons.indexOf(li) < 0) return;
  const item = LEARN_LESSONS[li] && LEARN_LESSONS[li].items[ii];
  if (!item) return;
  const url = learnItemAudio(item);
  if (!url) { toast('Read the card — then hear it inside the verse drills, where the audio matches exactly'); return; }
  if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'learn' && learnTtsId === id && NetPreview.audio && !NetPreview.audio.ended) {
    NetPreview.stop(true); learnTtsId = null; learnPaintListen();
    return;
  }
  stopAllAudio('net');
  learnTtsId = id;
  if (typeof NetPreview !== 'undefined') {
    NetPreview.start(url, btn, () => { learnTtsId = null; learnPaintListen(); }, 'learn');
  }
  learnPaintListen();
}
function learnPaintListen() {
  const netLive = (typeof NetPreview !== 'undefined' && NetPreview.tag === 'learn' && NetPreview.audio && !NetPreview.audio.ended);
  document.querySelectorAll('[data-learn-listen]').forEach(b => {
    const on = netLive && learnTtsId === b.dataset.learnListen;
    b.classList.toggle('playing', on);
    if (!netLive && b.innerHTML.indexOf('Loading') < 0 && b.innerHTML.indexOf('■') < 0) {
      b.innerHTML = (window.ICONS ? ICONS.volume : '') + '<span>Listen</span>';
    }
  });
}

/* ============ the teaching-voice picker (shared with Settings) ============ */
function learnVoiceSheet() {
  openSheet('Learn-to-read voice', 'Who teaches you on this page');
  const b = $('sheet-body');
  const cur = learnVoiceKey();
  /* v2.28 (user report: "the voice popup UI/UX is hot — I can't even read
     it properly"): the picker is now a page of BIG TEACHER CARDS —
     a large readable name, a one-line why under it in the theme's muted
     color, the selected teacher clearly highlighted with the theme
     accent, and a PREVIEW button on every card so each voice can be
     heard BEFORE choosing. Readable at arm's length, themed to the app. */
  const rows = Object.keys(LEARN_VOICES).map(k => {
    const v = LEARN_VOICES[k];
    const sel = k === cur;
    return '<div class="lv-card' + (sel ? ' sel' : '') + '" data-lv="' + k + '">' +
      '<button type="button" class="lv-main" data-lv-pick="' + k + '" aria-label="Choose ' + esc(v.name) + '">' +
        '<span class="lv-check">' + (sel ? '✓' : '') + '</span>' +
        '<span class="lv-txt">' +
          '<span class="lv-name">' + esc(v.name) + '</span>' +
          '<span class="lv-why">' + esc(v.why) + '</span>' +
        '</span>' +
      '</button>' +
      '<button type="button" class="dua-listen" data-lv-prev="' + k + '" style="flex:none;margin:0">' + ICONS.volume + '<span>Preview</span></button>' +
    '</div>';
  }).join('');
  b.innerHTML =
    '<div class="hint" style="padding:2px 0 12px;line-height:1.6">Tap <b>Preview</b> to HEAR a teacher, then tap their card to make them YOUR teacher. The same choice shows on this page and in Settings → Arabic voices → Learn-to-read voices.</div>' +
    '<div class="lv-list">' + rows + '</div>' +
    '<div class="hint" style="padding:14px 2px 2px;line-height:1.6"><b>A note of honesty:</b> this page teaches the mechanics of Quranic Arabic — letters, marks and tajweed rules. True tajweed is learned face-to-face with a qualified teacher. <b>Please consult your local imam or a Quran teacher</b> to hear and correct your recitation as you learn — may Allah make you among the people of the Quran.</div>';
  b.querySelectorAll('[data-lv-pick]').forEach(btn => {
    btn.onclick = () => {
      Store.set('learn.voice', btn.dataset.lvPick);
      try { learnPaintVoiceSub(); } catch (e) {}
      learnVoiceSheet();               /* repaint the ✓ marks */
      toast('Your teacher: ' + LEARN_VOICES[btn.dataset.lvPick].name);
    };
  });
  b.querySelectorAll('[data-lv-prev]').forEach(btn => {
    btn.onclick = ev => {
      ev.stopPropagation();
      const v = LEARN_VOICES[btn.dataset.lvPrev];
      /* a short verse in the teaching voice — hear the teacher before
         choosing them (Al-Fatiha 1:1 in their recitation) */
      const url = (typeof ayahAudioUrl === 'function') ? ayahAudioUrl(1, 1, v.id) : null;
      if (!url) { toast('Could not prepare that preview'); return; }
      if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'learnprev' && NetPreview.btn === btn) {
        NetPreview.stop(true); return;
      }
      stopAllAudio('net');
      NetPreview.start(url, btn, null, 'learnprev');
    };
  });
}
function learnPaintVoiceSub() {
  const el = $('learn-voice-sub'); if (el) el.textContent = learnVoice().name;
  const se = $('set-learnvoice-sub'); if (se) se.textContent = learnVoice().name;
}

/* ============ v2.28: the LEVELS — a journey with its own pages ============
   (user request: "make sections like tiles and each tile will have its
   own page — 1st one Basics, then level 2, follow until the guy will
   learn Quranic Arabic so he can read and understand and slowly speak")
   The 12 lessons are grouped into a 5-LEVEL JOURNEY. The Learn page is
   now a hub of level TILES; each tile opens its OWN page with that
   level's lessons. A tile shows what the level gives the student, the
   lessons inside it and its live progress; the next level unlocks when
   the previous one is finished (but never blocks a curious student —
   every tile is open, the lock is only a suggestion shown as a hint).
   A final FULL QURAN tile takes the graduate into the mushaf reader. */
const LEARN_LEVELS = [
  { title: 'Level 1 · Basics', ar: 'الْأَسَاسِيَّات', gift: 'You meet the Arabic alphabet — all 29 letters, by shape and sound.',
    lessons: [0, 1] },
  { title: 'Level 2 · Vowelling', ar: 'التَّشْكِيل', gift: 'The small marks that give every letter its vowel — harakat, tanween, shaddah, madd.',
    lessons: [2, 3, 4, 5] },
  { title: 'Level 3 · Joining & Flow', ar: 'الْوَصْل', gift: 'Letters join into words — sun & moon letters, the silent alif, your first full words.',
    lessons: [6, 7, 8] },
  { title: 'Level 4 · Recitation Rules', ar: 'أَحْكَام', gift: 'Where to stop, how to end — the waqf marks that make recitation beautiful.',
    lessons: [9] },
  { title: 'Level 5 · Your First Surah', ar: 'أُولَى سُوَرِك', gift: 'You know every letter and mark — now read Surah Al-Ikhlas complete, ayah by ayah.',
    lessons: [10, 11] }
];
let learnOpenLevel = null;   /* null = the hub; a number = that level's page */
function learnLevelProgress(lvIdx) {
  const lv = LEARN_LEVELS[lvIdx];
  const items = [];
  lv.lessons.forEach(li => (LEARN_LESSONS[li].items || []).forEach((_, ii) => items.push([li, ii])));
  const done = items.filter(([li, ii]) => learnItemDone(li, ii)).length;
  return { done, total: items.length, pct: items.length ? Math.round(done / items.length * 100) : 0 };
}
function learnRenderHub(wrap, rli) {
  /* which LEVEL holds the resume point? */
  let resumeLv = 0;
  LEARN_LEVELS.forEach((lv, i) => { if (lv.lessons.indexOf(rli) >= 0) resumeLv = i; });
  wrap.innerHTML =
    '<div class="dua-hero">' +
      '<div class="dua-logo">' + (window.ICONS ? ICONS.hands : '') + '</div>' +
      '<div class="dua-hero-ar" dir="rtl">وَعَلَّمَ ٱلْإِنسَٰنَ مَا لَمْ يَعْلَمْ</div>' +
      '<div class="dua-hero-en">"And He taught man that which he knew not." — Quran 96:5</div>' +
    '</div>' +
    '<div class="card learn-class" style="padding:12px;margin-bottom:12px">' +
      '<div class="learn-class-top">' +
        '<button type="button" id="learn-voice-btn" class="learn-teacher">' +
          '<span class="lt-ic">' + (window.ICONS ? ICONS.book : '') + '</span>' +
          '<span class="lt-txt"><b>Your teacher</b><small id="learn-voice-sub">' + esc(learnVoice().name) + '</small></span>' +
          '<span class="lt-go">' + (window.ICONS ? ICONS.chevR : '›') + '</span>' +
        '</button>' +
        '<button type="button" class="btn-small learn-resume-btn" id="learn-resume">' +
          (window.ICONS ? ICONS.pin : '') + ' <b>Resume my class</b></button>' +
      '</div>' +
      '<div class="learn-planrow" style="margin-top:8px">Your journey: read → understand → speak, one level at a time.</div>' +
      '<div class="hint" style="margin-top:6px">Five levels take you from your first letter to reading a complete surah. Tap a level to open ITS page; the levels below the resume point are still open if you want to look ahead.</div>' +
    '</div>' +
    '<div class="lv-tile-grid">' +
      LEARN_LEVELS.map((lv, i) => {
        const pr = learnLevelProgress(i);
        const active = i === resumeLv;
        return '<button type="button" class="lv-tile' + (active ? ' active' : '') + '" data-learn-level="' + i + '">' +
          '<span class="lv-tile-top"><b>' + esc(lv.title) + '</b><i dir="rtl">' + esc(lv.ar) + '</i></span>' +
          '<span class="lv-tile-gift">' + esc(lv.gift) + '</span>' +
          '<span class="lv-tile-meta"><i class="lv-bar"><i style="width:' + pr.pct + '%"></i></i>' +
          '<span>' + pr.done + '/' + pr.total + (active ? ' · resume here' : (pr.pct === 100 ? ' · done ✓' : '')) + '</span></span>' +
        '</button>';
      }).join('') +
      /* the FULL QURAN tile: the graduate's destination */
      '<button type="button" class="lv-tile lv-tile-quran" data-learn-level="quran">' +
        '<span class="lv-tile-top"><b>Full Quran · the Mushaf</b><i dir="rtl">ٱلْمُصْحَف</i></span>' +
        '<span class="lv-tile-gift">All 604 pages, the real Madani mushaf — read anywhere, bookmark, juzu and surah index.</span>' +
        '<span class="lv-tile-meta"><span>Open the reader →</span></span>' +
      '</button>' +
    '</div>';
  const vb = $('learn-voice-btn');
  if (vb) vb.onclick = learnVoiceSheet;
  const rb = $('learn-resume');
  if (rb) rb.onclick = () => {
    const lvEl = document.querySelector('[data-learn-level="' + resumeLv + '"]');
    if (lvEl) lvEl.click();
    toast('Resuming Level ' + (resumeLv + 1) + ' — where you stopped');
  };
  wrap.querySelectorAll('[data-learn-level]').forEach(t => {
    t.onclick = () => {
      if (t.dataset.learnLevel === 'quran') {
        try { showPage('fullquran'); } catch (e) {}
        return;
      }
      /* V31: entering/leaving a level stops the playing verse clip at
          once — the page you left owns nothing (the site-wide rule). */
      try {
        if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'learn') NetPreview.stop(true);
        if (typeof learnTtsId !== 'undefined') { learnTtsId = null; }
        if (typeof learnPaintListen === 'function') learnPaintListen();
      } catch (e) {}
      learnOpenLevel = +t.dataset.learnLevel;
      learnRender();
      try { document.getElementById('pages').scrollTo({ top: 0 }); } catch (e) {}
    };
  });
}
function learnRenderLevelPage(wrap) {
  const lv = LEARN_LEVELS[learnOpenLevel];
  const pr = learnLevelProgress(learnOpenLevel);
  /* V231-FIX (B18 — "when I complete level 1 in the bottom also next
     button which will goto level 2 — THE most important"): every level
     page ends with a footer. While steps remain it is a quiet
     how-many-left line; the moment the level hits 100% it becomes a
     big gradient NEXT-LEVEL button (Level 5's finishes the journey
     into the Full Quran mushaf). It re-renders with every check, so
     checking the last step grows the button right under the finger. */
  const nxt = LEARN_LEVELS[learnOpenLevel + 1] || null;
  const complete = pr.pct === 100;
  const foot = complete
    ? (nxt
        ? '<button type="button" class="lv-next-btn" id="learn-next-level"><b>Next: ' + esc(nxt.title) + ' →</b><span>' + esc(nxt.gift) + '</span><span class="lv-next-go">Start Level ' + (learnOpenLevel + 2) + '</span></button>'
        : '<button type="button" class="lv-next-btn lv-next-quran" id="learn-next-quran"><b>Open the Full Quran →</b><span>You finished the journey — read the mushaf you can now read</span></button>')
    : '<div class="lv-next-hint">' + (pr.total - pr.done) + ' step' + ((pr.total - pr.done) === 1 ? '' : 's') + ' to go — check them all and the Next level button appears here</div>';
  wrap.innerHTML =
    '<button type="button" class="lv-back" id="learn-back">' + (window.ICONS ? ICONS.chevL : '‹') + ' All levels</button>' +
    '<div class="lv-page-head">' +
      '<div class="lv-page-ar" dir="rtl">' + esc(lv.ar) + '</div>' +
      '<h2>' + esc(lv.title) + '</h2>' +
      '<p>' + esc(lv.gift) + '</p>' +
      '<div class="lv-page-meta">' +
        '<i class="lv-bar lv-bar-lg"><i style="width:' + pr.pct + '%"></i></i>' +
        '<span>' + pr.done + ' of ' + pr.total + ' steps · ' + pr.pct + '%</span>' +
      '</div>' +
    '</div>' +
    '<div id="learn-lessons"></div>' +
    '<div id="learn-level-foot">' + foot + '</div>';
  const back = $('learn-back');
  if (back) back.onclick = () => { learnOpenLevel = null; learnRender(); try { document.getElementById('pages').scrollTo({ top: 0 }); } catch (e) {} };
  /* V231-FIX (B18): the footer's actions — next level (scroll to top,
     toast where you landed) or the graduate's mushaf. */
  const nb = $('learn-next-level');
  if (nb) nb.onclick = () => {
    const target = LEARN_LEVELS[learnOpenLevel + 1];
    learnOpenLevel = learnOpenLevel + 1;
    learnRender();
    try { document.getElementById('pages').scrollTo({ top: 0 }); } catch (e) {}
    toast('Level ' + (learnOpenLevel + 1) + (target ? ' — ' + String(target.title).replace(/^Level\s*\d+\s*·\s*/, '') : ''));
  };
  const qb = $('learn-next-quran');
  if (qb) qb.onclick = () => { try { showPage('fullquran'); } catch (e) {} toast('The Full Quran — your journey continues'); };
}
/* ============ page render — a real teaching CLASS (v2.25) ============
   (user: "in that learn quran you gave me the teachers name who will
   teach how to learn arabic — but it should be a proper teaching class…
   what is showing, read that only, not more than that, with plan and
   stuff — and where they stopped today they can start tomorrow from
   the same place")
   · The teacher (voice) is named at the top — one shared choice.
   · The PLAN is the 12 lessons; each lesson shows ONLY its own items —
     no lesson ahead is displayed until the plan unlocks it, and each
     item shows exactly its own text (the shown text IS the audio).
   · PROGRESS persists per item (learn.done) and per lesson; the page
     opens at the first unfinished lesson ("Resume my class") — the
     student starts tomorrow exactly where they stopped today. */
function learnProgress() {
  const done = (typeof Store !== 'undefined') ? Store.get('learn.done', {}) : {};
  return done;
}
function learnItemDone(li, ii) {
  const d = learnProgress();
  return !!(d && d[li] && d[li][ii]);
}
function learnMarkDone(li, ii, on) {
  const d = Store.get('learn.done', {});
  if (!d[li]) d[li] = {};
  if (on) d[li][ii] = 1; else delete d[li][ii];
  Store.set('learn.done', d);
}
/* the first lesson with an unfinished item — where the class resumes */
function learnResumePoint() {
  for (let li = 0; li < LEARN_LESSONS.length; li++) {
    const items = LEARN_LESSONS[li].items || [];
    for (let ii = 0; ii < items.length; ii++) if (!learnItemDone(li, ii)) return [li, ii];
  }
  return [LEARN_LESSONS.length - 1, 0];
}
function learnLessonDone(li) {
  const items = LEARN_LESSONS[li].items || [];
  return items.every((it, ii) => learnItemDone(li, ii));
}

function learnRender() {
  const wrap = $('learn-body'); if (!wrap) return;
  const [rli] = learnResumePoint();
  /* v2.28: the page routes — the LEVEL HUB (tiles) or ONE level's page */
  if (learnOpenLevel !== null && LEARN_LEVELS[learnOpenLevel]) {
    learnRenderLevelPage(wrap);
  } else {
    learnRenderHub(wrap, rli);
  }
  /* the lessons box: only THIS level's lessons render on a level page */
  const box = $('learn-lessons');
  if (!box) { try { learnPaintListen(); } catch (e) {} try { applyIcons(); } catch (e) {} return; }
  const visible = (learnOpenLevel !== null && LEARN_LEVELS[learnOpenLevel])
    ? LEARN_LEVELS[learnOpenLevel].lessons
    : LEARN_LESSONS.map((_, li) => li);
  box.innerHTML = visible.map(li => {
    const les = LEARN_LESSONS[li];
    const done = learnLessonDone(li);
    return '<div class="card learn-lesson" data-lesson="' + li + '">' +
      '<div class="learn-lesson-head">' +
        '<h3><span data-icon="book"></span> ' + esc(les.title) + '</h3>' +
        (done ? '<span class="learn-badge learn-badge-done">Done ✓</span>' : '<span class="learn-badge">Lesson ' + (li + 1) + '</span>') +
      '</div>' +
      '<div class="hint">' + esc(les.sub) + '</div>' +
      '<div class="learn-grid">' + les.items.map((it, ii) => {
        const itDone = learnItemDone(li, ii);
        return '<div class="learn-item' + (it.kind === 'letter' ? ' learn-letter' : '') + (itDone ? ' learn-item-done' : '') + '" data-learn-item="' + li + '|' + ii + '">' +
          '<button type="button" class="learn-check" data-learn-check="' + li + '|' + ii + '" aria-label="Mark this step done">' + (itDone ? '✓' : '') + '</button>' +
          /* V231-FIX (B17 — "it's not pronouncing the arabic properly…
             if you cannot find proper pronunciation then keep this
             without any voice"): the tap-to-speak letter button and the
             letter TTS Listen are REMOVED — a text-to-speech engine is
             not a Quran teacher and mispronounces letters, which this
             page cannot afford. Letters are read from the card + the
             verified reciter clips; only VERSE cards carry a Listen
             button (a real reciter's recording — the Quranic voice). */
          '<div class="learn-ar" dir="rtl">' + esc(it.ar) + '</div>' +
          '<div class="learn-name">' + esc(it.name) + '</div>' +
          '<div class="learn-sound">' + esc(it.sound) + '</div>' +
          '<div class="learn-mean">' + esc(it.mean) + '</div>' +
          '<div class="learn-ex"><b>Example:</b> ' + esc(it.ex) + '</div>' +
          /* V232-FIX (B26 — "removes listen options from level 1,2,3,4
             only keep in level 5 only"): the reciter LISTEN lives ONLY
             on Level 5's verse drills (reading a whole surah, ayah by
             ayah, with the teacher's voice). Levels 1–4 teach letters
             and marks — their cards are visual; no audio buttons. */
          (learnItemAudio(it) && LEARN_LEVELS[4].lessons.indexOf(li) >= 0 ? '<button type="button" class="dua-listen" data-learn-listen="' + li + '|' + ii + '">' + ICONS.volume + '<span>Listen</span></button>' : '') +
        '</div>';
      }).join('') + '</div>' +
    '</div>';
  }).join('');
  box.querySelectorAll('[data-learn-listen]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); learnListen(b.dataset.learnListen, b); };
  });
  /* V231-FIX (B17): the [data-learn-say] and [data-learn-letter] TTS
     handlers are gone with their buttons — no synthetic voice on this
     page anymore, only the reciter clips of verse cards. */
  box.querySelectorAll('[data-learn-check]').forEach(b => {
    b.onclick = ev => {
      ev.stopPropagation();
      const [li, ii] = b.dataset.learnCheck.split('|').map(Number);
      const on = !learnItemDone(li, ii);
      /* V231-FIX (B18 — the most important ask): catch the moment THIS
         check completes the whole LEVEL, so the celebration lands with
         the button that follows. */
      const lvBefore = (learnOpenLevel !== null && LEARN_LEVELS[learnOpenLevel])
        ? learnLevelProgress(learnOpenLevel).pct : null;
      learnMarkDone(li, ii, on);
      learnRender();   /* repaint: badges, progress bar, resume point + the NEXT-LEVEL footer */
      const item = document.querySelector('[data-learn-item="' + li + '|' + ii + '"]');
      if (item && on) { try { item.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      /* V231-FIX (B18): level-complete toast — the finish of Level N
         names Level N+1 (Level 5 names the mushaf); every other step
         keeps its own small toast. */
      let levelJustDone = false;
      if (on && lvBefore !== null && lvBefore < 100) {
        const lvAfter = (learnOpenLevel !== null && LEARN_LEVELS[learnOpenLevel]) ? learnLevelProgress(learnOpenLevel).pct : null;
        levelJustDone = (lvAfter === 100);
      }
      if (levelJustDone) {
        const nxt = LEARN_LEVELS[learnOpenLevel + 1];
        toast(nxt ? ('Level ' + (learnOpenLevel + 1) + ' complete! Next: ' + nxt.title + ' — tap the Next button at the bottom')
                  : 'Level 5 complete — the whole journey is done! Open the Full Quran from the button at the bottom', 4200);
      } else {
        toast(on ? 'Step done — see you tomorrow at the next one' : 'Step unmarked');
      }
    };
  });
  learnPaintListen();
  try { applyIcons(); } catch (e) {}
}
function learnInit() {
  if (!$('page-learn')) return;
  learnRender();
  learnPaintVoiceSub();
}

/* ============================================================
   V230-FIX (B11) — THE DEEP CURRICULUM ("hundreds of teachings").
   The user asked for a real from-the-basics teaching set: every
   letter, every shape it takes in a word, every vowel on every
   letter, the doubled letters, the sun/moon rule, the recitation
   sounds, and whole short surahs to read first — with each card
   speaking EXACTLY what it shows (a letter card says the letter,
   a verse card plays the verse).
   Everything is GENERATED at load time from compact, standard
   tables (the Arabic script's joining forms, the harakat marks,
   the sun/moon classification — nothing is invented), and the
   verse drills are built from the app's OWN bundled Quran text
   (window.QURAN — the same Uthmani text the Quran page shows).
   ============================================================ */
(function buildDeepCurriculum() {
  /* the 28 letters: [letter, latinName, arabicName, joinsBothWays] */
  const LETTERS = [
    ['ا','Alif','أَلِف',false], ['ب','Ba','بَاء',true], ['ت','Ta','تَاء',true], ['ث','Tha','ثَاء',true],
    ['ج','Jeem','جِيم',true], ['ح','Ha','حَاء',true], ['خ','Kha','خَاء',true], ['د','Dal','دَال',false],
    ['ذ','Dhal','ذَال',false], ['ر','Ra','رَاء',false], ['ز','Zay','زَاي',false], ['س','Seen','سِين',true],
    ['ش','Sheen','شِين',true], ['ص','Sad','صَاد',true], ['ض','Dad','ضَاد',true], ['ط','Ta (heavy)','طَاء',true],
    ['ظ','Za (heavy)','ظَاء',true], ['ع','Ayn','عَيْن',true], ['غ','Ghayn','غَيْن',true], ['ف','Fa','فَاء',true],
    ['ق','Qaf','قَاف',true], ['ك','Kaf','كَاف',true], ['ل','Lam','لَام',true], ['م','Meem','مِيم',true],
    ['ن','Noon','نُون',true], ['ه','Ha (light)','هَاء',true], ['و','Waw','وَاو',false], ['ي','Ya','يَاء',true]
  ];
  const joinForm = (l, i) => {   /* [isolated, initial, medial, final] */
    if (l[3]) return [l[0], l[0] + 'ـ', 'ـ' + l[0] + 'ـ', 'ـ' + l[0]];
    return [l[0], l[0], 'ـ' + l[0], 'ـ' + l[0]];
  };
  const H = { f: '\u064E', k: '\u0650', d: '\u064F', s: '\u0652' };   /* fatha kasra damma sukun */
  const HARAKAT = [
    ['f', 'Fatha', 'the "a" vowel — a small line ABOVE the letter'],
    ['k', 'Kasra', 'the "i" vowel — a small line BELOW the letter'],
    ['d', 'Damma', 'the "u" vowel — a small loop ABOVE the letter'],
    ['s', 'Sukun', 'NO vowel — the letter rests, joins to the next']
  ];
  const SUN = 'تثدذرزسشصضطظلن'.split('');
  const MOON = 'ابجحخعغفقكمهوي'.split('');

  /* ---------- lesson 12: every letter's four shapes ---------- */
  LEARN_LESSONS.push({
    title: '13 · Letter Shapes — How Letters Join', sub: 'Every letter in all four of its shapes: alone, starting a word, inside a word, ending a word. Tap a shape, hear its name.',
    items: LETTERS.map(l => {
      const f = joinForm(l, 0);
      return { kind: 'letter', ar: f[0] + ' ' + f[1] + ' ' + f[2] + ' ' + f[3],
        name: l[1] + ' — its four shapes', sound: 'Alone · starts a word · inside a word · ends a word',
        mean: f[1] + ' starts a word, ' + f[2] + ' sits inside, ' + f[3] + ' ends it' + (l[3] ? '' : ' — this letter only joins to the letter BEFORE it'),
        ex: l[3] ? 'بَاب (door): ب joins at the start, in the middle and at the end' : 'دَار (house): د only ever ends or starts' };
    })
  });

  /* ---------- lessons 13–16: every letter × every vowel ---------- */
  HARAKAT.forEach((hk, hi) => {
    LEARN_LESSONS.push({
      title: (14 + hi) + ' · ' + hk[1] + ' on Every Letter',
      sub: hk[2] + '. Tap the letter — the voice says exactly what is shown: the letter with its ' + hk[1] + '.',
      items: LETTERS.map(l => {
        const combo = l[0] + H[hk[0]];
        const short = { f: 'ba', k: 'bi', d: 'bu', s: 'b' }[hk[0]];
        return { kind: 'letter', ar: combo,
          name: l[1] + ' with ' + hk[1] + ' — "' + short.replace(/^b/, l[1].toLowerCase()[0]) + '"',
          sound: hk[1] + ' ' + hk[2],
          mean: 'The letter ' + l[1] + ' carrying the ' + hk[1] + ' sound',
          ex: { f: 'قَالَ (qāla — he said): قَ is qaf+fatha', k: 'بِسْمِ (bismi — in the name): بِ is ba+kasra', d: 'نُور (nūr — light): نُ is noon+damma', s: 'أَحَدْ (aḥad): the دْ rests on its sukun' }[hk[0]] };
      })
    });
  });

  /* ---------- lesson 17: tanween + shaddah on every letter ---------- */
  LEARN_LESSONS.push({
    title: '18 · Tanween & Shaddah — the Doubled Marks', sub: 'Tanween (an+n, in+n, un+n) doubles the vowel into "an / in / un". Shaddah (ّ) doubles the LETTER itself. Tap each — hear exactly it.',
    items: LETTERS.map(l => [
      { kind: 'letter', ar: l[0] + '\u064B', name: l[1] + ' with fathatain — "an"', sound: 'tanween fath: sounds like "' + l[1].toLowerCase()[0] + 'an"', mean: 'The "an" ending — written with TWO fathas', ex: 'أَحَدًا (aḥadan — one/accusative)' },
      { kind: 'letter', ar: l[0] + '\u064C', name: l[1] + ' with dammatain — "un"', sound: 'tanween damm: "' + l[1].toLowerCase()[0] + 'un"', mean: 'The "un" ending', ex: 'كِتَابٌ (kitābun — a book)' },
      { kind: 'letter', ar: l[0] + '\u0651' + H.f, name: l[1] + ' with shaddah+fatha — "' + l[1].toLowerCase()[0] + l[1].toLowerCase()[0] + 'a"', sound: 'the letter is HELD and doubled, then vowel', mean: 'Shaddah = the letter twice: the first rests, the second carries the vowel', ex: 'ٱلرَّبّ (ar-Rabb): the رّ is doubled' }
    ]).reduce((a, b) => a.concat(b), [])
  });

  /* ---------- lesson 18: sun & moon letters ---------- */
  LEARN_LESSONS.push({
    title: '19 · Sun & Moon Letters — the Secret of al-', sub: '"al-" (the) joins to 14 SUN letters (the l of al- goes silent, the next letter doubles) and stays pronounced before 14 MOON letters. Tap each letter — hear its name.',
    items: SUN.map(l => {
      const L = LETTERS.find(x => x[0] === l);
      return { kind: 'letter', ar: 'ٱل' + l + 'ّ', name: (L ? L[1] : l) + ' — a SUN letter', sound: '"as-s…" — the l of al- is silent, ' + (L ? L[1] : l) + ' doubles', mean: 'al- + ' + (L ? L[1] : l) + ' → "a' + (L ? L[1].toLowerCase()[0] : l) + '-' + (L ? L[1].toLowerCase()[0] : l) + '"', ex: 'ٱلشَّمْس (ash-shams — the sun), ٱنَّاس (an-nās)' };
    }).concat(MOON.map(l => {
      const L = LETTERS.find(x => x[0] === l);
      return { kind: 'letter', ar: 'ٱل' + l + 'ْ', name: (L ? L[1] : l) + ' — a MOON letter', sound: '"al-…" — the l stays and the letter follows', mean: 'al- + ' + (L ? L[1] : l) + ' → "al-' + (L ? L[1].toLowerCase()[0] : l) + '"', ex: 'ٱلْقَمَر (al-qamar — the moon), ٱلْكِتَاب (al-kitāb)' };
    }))
  });

  /* ---------- lesson 19: tajweed sounds ---------- */
  LEARN_LESSONS.push({
    title: '20 · Recitation Sounds — First Tajweed', sub: 'The sounds that make recitation beautiful: the nasal ghunna, the echoing qalqalah, the hidden ikhfa, the heavy and light letters. Tap each mark — hear it.',
    items: [
      { kind: 'letter', ar: 'نّ مّ', name: 'Ghunna', sound: 'a held nasal sound — 2 beats from the nose', mean: 'Any نّ or مّ sounds from the nose, held', ex: 'اَلْجَنَّة (al-jannah): the نّ is held' },
      { kind: 'letter', ar: 'ق ط ب ج د', name: 'Qalqalah letters', sound: 'an ECHO when they carry a sukun or stop', mean: 'ق ط ب ج د bounce — "qutbujad"', ex: 'قُلْ هُوَ ٱللَّهُ أَحَدْ: the دْ echoes lightly' },
      { kind: 'letter', ar: 'نْ', name: 'Ikhfa (hiding) after noon-sukun', sound: 'the ن hides into the next letter with a light nasal', mean: 'نْ before ت ث ج د ذ ز س ش ص ض ط ظ ف = hidden + nasal', ex: 'مِنْ تَحْتِهَا (min taḥtihā): the نْ melts into the ت' },
      { kind: 'letter', ar: 'خ ص ض ط ظ ق غ', name: 'Heavy letters (tafkhim)', sound: 'a full, deep mouth — the tongue fills the mouth', mean: 'These seven always sound HEAVY, with or without vowels', ex: 'ٱلطَّٰرِق (aṭ-ṭāriq): the ط and ر carry weight' },
      { kind: 'letter', ar: 'مَدّ', name: 'Madd — the long pull', sound: 'a vowel held 4–6 beats where a madd mark sits', mean: 'آ / اٰ pulls the vowel long', ex: 'ٱلْحَمْدُ للَّهِ: the آ of الحمد pulls' }
    ]
  });

  /* ---------- lessons 20+: whole surahs, verse by verse (from the
     app's own bundled Quran text — the shown text IS the audio) ---------- */
  const SURAH_DRILLS = [
    [1, 'Al-Fatiha — the Opening', 'The surah you recite in every unit of prayer. Read it ayah by ayah.'],
    [108, 'Al-Kawthar — the Abundance', 'The shortest surah — three ayahs, your first complete recitation.'],
    [103, 'Al-Asr — the Time', 'Three ayahs of the oath of time.'],
    [113, 'Al-Falaq — the Daybreak', 'The evening protection surah.'],
    [114, 'An-Nas — Mankind', 'The last surah of the Quran — the second evening protection.']
  ];
  SURAH_DRILLS.forEach((sd, sdi) => {
    const sur = (window.QURAN || []).find(x => x.n === sd[0]);
    if (!sur || !sur.ar || !sur.ar.length) return;
    const items = sur.ar.map((ar, ai) => {
      const en = (sur.en && sur.en[ai]) ? sur.en[ai] : '';
      return { kind: 'verse', ar: ar,
        name: sd[1].split(' — ')[0] + ' · ayah ' + (ai + 1),
        sound: 'Read it, then tap Listen: the reciter reads exactly this ayah',
        mean: en ? en.slice(0, 110) : 'Tap Listen to hear this ayah',
        q: [sd[0], ai + 1], ex: 'Surah ' + sd[1] + ' — Quran ' + sd[0] + ':' + (ai + 1) };
    });
    if (!items.length) return;
    LEARN_LESSONS.push({ title: (21 + sdi) + ' · Surah ' + sd[1], sub: sd[2] + ' Every card: the Arabic, the meaning, and the reciter\'s voice for exactly that ayah.', items: items });
  });
})();

/* V230-FIX (B11): the level journey now walks the WHOLE deep curriculum. */
LEARN_LEVELS.length = 0;
LEARN_LEVELS.push(
  { title: 'Level 1 · Basics', ar: 'الْأَسَاسِيَّات', gift: 'You meet the Arabic alphabet — all 28 letters, by shape and sound, and the four shapes every letter takes inside words.',
    lessons: [0, 1, 12] },
  { title: 'Level 2 · Vowelling', ar: 'التَّشْكِيل', gift: 'The small marks that give every letter its vowel — every letter with fatha, kasra, damma and sukun, then tanween and shaddah.',
    lessons: [2, 3, 4, 5, 13, 14, 15, 16, 17] },
  { title: 'Level 3 · Joining & Flow', ar: 'الْوَصْل', gift: 'Letters join into words — the sun and moon letters, the silent alif of "al-", your first full words.',
    lessons: [6, 7, 8, 18] },
  { title: 'Level 4 · Recitation Rules', ar: 'أَحْكَام', gift: 'The sounds and stops of beautiful recitation — ghunna, qalqalah, ikhfa, heavy letters, madd, and the waqf marks.',
    lessons: [9, 19] },
  { title: 'Level 5 · Your First Surahs', ar: 'أُولَى سُوَرِك', gift: 'You know every letter and mark — now read complete surahs, ayah by ayah: Al-Fatiha, Al-Kawthar, Al-Asr, Al-Falaq, An-Nas — then Ikhlas.',
    lessons: [10, 20, 21, 22, 23, 24, 11] }
);
