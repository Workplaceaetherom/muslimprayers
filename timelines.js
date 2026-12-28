/* timelines.js — v3.0 (spec: "Prophets timeline — interactive, scrollable ·
   Islamic history timeline — from Adam to modern era"). ONE page in the
   More hub with a two-way switch. The prophets reuse the calligraphic
   icons already shipped in assets/prophets (built for the duas tiles).
   The spine scrolls vertically; every node carries its evidence. */
'use strict';

/* the chronological order of the 25 prophets (DUA_PROPHETS ships in
   Quranic order with the Prophet ﷺ first; the timeline restores time) */
const TL_PROPHETS = [
  { id: 'adam',      era: 'The Beginning', note: 'The first man and the first repentance. Allah taught him the words of return: "Our Lord, we have wronged ourselves…" and accepted him (2:37). Mankind begins from this pair.', src: 'Quran 2:31-37 · 7:189' },
  { id: 'idris',     era: 'The Early Ages', note: '"A man of truth, a prophet — and We raised him to a high station." The second prophet, of the generations between Adam and Nuh.', src: 'Quran 19:56-57' },
  { id: 'nuh',       era: 'The Early Ages', note: 'Nine hundred and fifty years of calling his people: "My Lord, I have called my people night and day…" The ark, the flood, and humanity\'s second beginning.', src: 'Quran 29:14 · 71:5-28 · 11:25-49' },
  { id: 'hud',       era: 'The Early Ages', note: 'Sent to the people of \'Ad — the towering builders of al-Ahqaf. "O my people, worship Allah; you have no god other than Him." Their pillars of Iram fell to the freezing wind.', src: 'Quran 46:21 · 41:16 · 89:6-8' },
  { id: 'salih',     era: 'The Early Ages', note: 'The prophet of Thamud, heirs of \'Ad. The she-camel of God was their test and their ruin — "the most wretched of them rose" against her.', src: 'Quran 7:73-79 · 91:11-15' },
  { id: 'ibrahim',   era: 'The Middle Ages', note: 'The friend of Allah (khalil): the breaker of idols, the one thrown into the cool fire, the builder — with Ismail — of the Kaaba. Every later prophet is of his house.', src: 'Quran 21:51-70 · 2:127 · 4:125' },
  { id: 'lut',       era: 'The Middle Ages', note: 'The nephew sent to the cities of the plain. The angels came as guests; the cities were turned upside down "and rained upon them stones of clay."', src: 'Quran 7:80-84 · 11:82' },
  { id: 'ismail',    era: 'The Middle Ages', note: 'The son of the sacrifice — ransomed "by a great sacrifice." With his father he built the Kaaba and settled the valley of Makkah: the spring of Zamzam runs from that station.', src: 'Quran 37:102-107 · 2:127' },
  { id: 'ishaq',     era: 'The Middle Ages', note: 'The good news the angels brought to a laughing Sarah: "a son, knowledgeable" — the father of Yaqub and the line of prophecy in Shaam.', src: 'Quran 11:69-74 · 37:112-113' },
  { id: 'yaqub',     era: 'The Middle Ages', note: 'Israel — the father of the twelve tribes. His patience outlasted the loss of three beloveds; his dua in grief is preserved in the Book: "I only complain of my sorrow to Allah."', src: 'Quran 12:86 · 2:133' },
  { id: 'yusuf',     era: 'The Middle Ages', note: 'The truth-teller: from the well to the prison to the treasury of Egypt — "thus do We establish Yusuf in the land." The dream of childhood fulfilled at his throne.', src: 'Quran 12:4, 100 · 12:56' },
  { id: 'shuayb',    era: 'The Middle Ages', note: 'The eloquent one of Midian — the prophet of honest measures: "give full measure and do not be of those who cause loss." His city of the forest was shaken for its cheating.', src: 'Quran 7:85-93 · 11:84-95' },
  { id: 'ayyub',     era: 'The Middle Ages', note: 'The patient one — years of loss and sores, and the dua of the Book\'s greatest endurance: "harm has touched me, and You are the Most Merciful of the merciful." Healed, family and fortune restored.', src: 'Quran 21:83-84 · 38:41-44' },
  { id: 'dhulkifl',  era: 'The Middle Ages', note: '"And remember Ismail, Ilyasa and Dhul-Kifl — each of the patient." Named twice beside the patient; a prophet of constenance whose story the Book keeps brief.', src: 'Quran 21:85-86 · 38:48' },
  { id: 'musa',      era: 'The Exodus', note: 'Kaleemullah — the one spoken to at Tuwa: "I am your Lord, remove your sandals." The staff, the sea, Pharaoh\'s end, and the Torah — "nothing comparable have We created" among messengers of his time.', src: 'Quran 20:9-98 · 7:144' },
  { id: 'harun',     era: 'The Exodus', note: 'Musa\'s brother and partner in the message — asked for by name in the dua at Tuwa: "give me a minister from my family… Harun." The tongue that interpreted.', src: 'Quran 20:29-36 · 19:53' },
  { id: 'dawud',     era: 'The Kingdoms', note: 'The shepherd boy who felled Goliath: "and Allah gave him the kingdom and the wisdom." The Psalms (Zabur) were given to him, and iron was softened in his hands.', src: 'Quran 2:251 · 4:163 · 34:10-11' },
  { id: 'sulayman',  era: 'The Kingdoms', note: 'The kingdom never given to any after him: "a kingdom that shall not belong to any after me" — the wind, the jinn, the throne of Bilqis, and the ant who spoke. The peak of the Israelite kingdoms.', src: 'Quran 38:35 · 27:16-44' },
  { id: 'ilyas',    era: 'The Later Ages', note: '"Peace be upon Ilyasin" — the prophet sent to a people who worshipped Ba\'l. "Indeed, he was of Our believing servants."', src: 'Quran 37:123-132 · 6:85' },
  { id: 'alyasa',    era: 'The Later Ages', note: 'Named beside Ilyas and Dhul-Kifl among the chosen, the good — the successor generation of the northern kingdom.', src: 'Quran 6:86 · 38:48' },
  { id: 'yunus',     era: 'The Later Ages', note: 'The companion of the whale — "had he not been of those who glorify Allah, he would have remained in its belly till the Day." His dua is the dua of every distress since.', src: 'Quran 37:139-148 · 21:87-88' },
  { id: 'zakariyya', era: 'The Line of Isa', note: 'The keeper of the prayer-niche. His whispered dua — hidden from all but Allah — brought Yahya to a barren, aged couple: "a name none before him bore."', src: 'Quran 19:2-15 · 21:89-90' },
  { id: 'yahya',     era: 'The Line of Isa', note: '"O Yahya, take the Book with strength" — given wisdom in childhood, the confirmer of Isa and the elder cousin who baptised him. "Peace upon him the day he was born, the day he dies, and the day he is raised."', src: 'Quran 19:12-15' },
  { id: 'isa',       era: 'The Line of Isa', note: 'The word of Allah cast to Maryam: born of a virgin, healer of the blind and the leper, raiser of the dead by permission — and "they did not kill him, but Allah raised him to Himself." He returns before the Hour.', src: 'Quran 3:45-59 · 4:157-158' },
  { id: 'muhammad',  era: 'The Seal', note: 'The Seal of the Prophets: "there is no prophet after him" — sent as a mercy to the worlds, the first intercessor and the first to rise. His duas are the duas this whole app carries.', src: 'Quran 33:40 · 21:107' }
];

/* the history of the ummah — Adam to the modern era */
const TL_HISTORY = [
  { y: 'The dawn', ar: 'البِدَايَة', t: 'Adam عليه السلام & the first family', b: 'The descent from the garden, the first repentance accepted, and the first family — the beginning of the human story on earth.', src: 'Quran 2:36-38 · 7:189-190' },
  { y: '~2500s BCE', ar: 'الطُّوفَان', t: 'Nuh عليه السلام & the Great Flood', b: 'Nine and a half centuries of calling, then the ark and the flood — humanity restarts through those believers alone.', src: 'Quran 11:25-49 · 29:14' },
  { y: '~2000 BCE', ar: 'الكَعْبَة', t: 'Ibrahim عليه السلام rebuilds the Kaaba', b: '"Our Lord, accept from us" — the father of the prophets raises the first house of tawhid in the valley of Makkah, with Ismail عليه السلام at his side.', src: 'Quran 2:127' },
  { y: '~1700s BCE', ar: 'مِصْر', t: 'Yusuf عليه السلام & Egypt', b: 'The dreamer becomes the trustee of Egypt\'s granaries: "thus do We establish Yusuf in the land."', src: 'Quran 12:56' },
  { y: '~1300s BCE', ar: 'التَّوْرَاة', t: 'Musa عليه السلام & the Torah', b: 'The exodus, the sea, and the Torah at Sinai — the scripture of the Israelite prophets begins.', src: 'Quran 7:144-145' },
  { y: '~1000 BCE', ar: 'الزَّبُور', t: 'Dawud عليه السلام & the Psalms', b: 'The kingdom unites; the Zabur is given and the Temple site is prepared by the father.', src: 'Quran 4:163 · 2:251' },
  { y: '~1 CE', ar: 'المَسِيح', t: 'Isa عليه السلام is born', b: 'The word of Allah to Maryam — the virgin birth, the miracles, the raising. Six centuries remain to the final revelation.', src: 'Quran 3:45-47' },
  { y: '571 CE', ar: 'عَامُ الفِيل', t: 'The Year of the Elephant', b: 'Abraha\'s army and the birds of Ababil — the year the Prophet ﷺ is born in Makkah, the year the sky itself defended the city.', src: 'Quran 105 · the Sirah' },
  { y: '610 CE', ar: 'الوَحْي', t: 'The first revelation', b: 'The cave of Hira: "Read, in the name of your Lord who created" — 23 years of revelation begin.', src: 'Quran 96:1 · the Sirah' },
  { y: '622 CE', ar: 'الهِجْرَة', t: 'The Hijrah to Madinah', b: 'The migration that resets history — year one of the Islamic calendar, the city of the Prophet ﷺ, the brotherhood of Muhajir and Ansar.', src: 'The Sirah · Quran 9:100' },
  { y: '624 CE', ar: 'بَدْر', t: 'Badr', b: '313 believers defeat a thousand: "Allah had already given you victory at Badr." The day the ummah learned armies are weighed by faith.', src: 'Quran 3:123' },
  { y: '625 CE', ar: 'أُحُد', t: 'Uhud', b: 'The archers\' lesson — victory lost at the moment of the world\'s glitter, and a verse of mercy for every generation after.', src: 'Quran 3:152-153' },
  { y: '627 CE', ar: 'الأَحْزَاب', t: 'The Trench', b: 'Ten thousand lay siege to Madinah and a storm from Allah disperses them — "and Allah turned back the disbelievers in their rage."', src: 'Quran 33:9-25' },
  { y: '628 CE', ar: 'الحُدَيْبِيَة', t: 'Hudaybiyyah', b: 'The treaty the Companions could not understand — and Allah named it "a clear victory." Its door opened Makkah.', src: 'Quran 48:1' },
  { y: '630 CE', ar: 'الفَتْح', t: 'Makkah opened — without a battle', b: 'Ten thousand enter the city of his birth almost without a sword drawn. The forgiveness of the Quraish becomes the standard: "go, you are free."', src: 'Quran 110 · the Sirah' },
  { y: '632 CE', ar: 'حَجَّة الوَدَاع', t: 'The Farewell Pilgrimage', b: '"This day I have perfected for you your religion" — the last sermon at Arafat, the Quran completed, and the Prophet ﷺ passes within months.', src: 'Quran 5:3 · the Sirah' },
  { y: '632-661', ar: 'الرَّاشِدُون', t: 'The Khulafa-e-Rashideen', b: 'Abu Bakr — the Quran gathered. Umar — Jerusalem entered in peace, the state organised. Uthman — one mushaf for all. Ali — the city of knowledge. The model the ummah measures every ruler by.', src: 'The histories of the khulafa' },
  { y: '661-750', ar: 'الأُمَوِيُّون', t: 'The Umayyads', b: 'From Damascus: Arabic becomes the language of state, the Dome of the Rock rises (691 CE), and the message crosses into Andalusia (711 CE).', src: 'The histories' },
  { y: '750-1258', ar: 'العَبَّاسِيُّون', t: 'The Abbasids & the Golden Age', b: 'Baghdad founded (762), the House of Wisdom under Ma\'mun — al-Khwarizmi\'s algebra, Ibn al-Haytham\'s optics, the translation of the world\'s knowledge into the language of the Quran.', src: 'The histories' },
  { y: '756-1492', ar: 'الأَنْدَلُس', t: 'Muslim Spain', b: 'Cordoba under Abd ar-Rahman III (929 CE) — Europe\'s largest city, its libraries, its streetlights; the Alhambra closes the story in Granada.', src: 'The histories' },
  { y: '1096-1291', ar: 'الحُرُوب الصَّلِيبِيَّة', t: 'The Crusades & Salah ad-Din', b: 'Jerusalem falls in 1099; Nur ad-Din unites the response; Salah ad-Din retakes the city in 1187 at Hattin — with the forgiveness of its people, against the memory of 1099.', src: 'The histories' },
  { y: '1258-1260', ar: 'المَغُول', t: 'The Mongols & Ayn Jalut', b: 'Baghdad falls in 1258 — the libraries in the river. Two years later at Ayn Jalut the Mamluks break the myth of Mongol invincibility forever.', src: 'The histories' },
  { y: '1299-1922', ar: 'العُثْمَانِيُّون', t: 'The Ottomans', b: 'Six centuries from a border beylik: Constantinople in 1453 (Sultan Mehmet al-Fatih), Suleiman the Magnificent\'s age of law, the last siege of Vienna (1683) — the caliphate\'s long evening.', src: 'The histories' },
  { y: '1526-1857', ar: 'المُغُول', t: 'The Mughals of India', b: 'From Babur to Aurangzeb: the subcontinent\'s Muslim centuries — the Taj Mahal (completed ~1648), the Fatawa Alamgiri, and the world\'s richest empire of its day.', src: 'The histories' },
  { y: '1798-1922', ar: 'الاِسْتِعْمَار', t: 'The colonial century', b: 'Napoleon lands in Egypt (1798); by the First World War the Muslim world is carved into mandates. The scholarship of the age turns to revival and reform.', src: 'The histories' },
  { y: '1924', ar: 'إِلْغَاء الخِلَافَة', t: 'The Caliphate abolished', b: 'The Turkish Grand National Assembly ends 1300 years of the institution — the ummah enters the modern states era and its great questions.', src: 'The histories' },
  { y: '1947→', ar: 'العَصْر الحَدِيث', t: 'The modern ummah', b: 'Independence, migration and revival: from the partition of India (1947) to the pilgrimage airlines — approaching two billion Muslims on every continent, one qibla.', src: 'The histories' }
];

/* ---------- the renderer ---------- */
let tlView = 'prophets';
function timelinesInit() {
  const wrap = document.getElementById('timelines-body');
  if (!wrap) return;
  const build = () => {
    let inner = '';
    if (tlView === 'prophets') {
      inner =
        '<div class="x-hero"><h3>The Prophets — عليه السلام</h3><p>All twenty-five, in the order Allah sent them — from the first man to the Seal ﷺ. Every station carries its story and its evidence; the calligraphy is the same art as the duas tiles. Tap any station to read its duas.</p></div>' +
        '<div class="tl-wrap">' + TL_PROPHETS.map((p, i) => {
          const pr = (typeof DUA_PROPHETS !== 'undefined') ? (DUA_PROPHETS.find(x => x.id === p.id) || {}) : {};
          return '<div class="tl-node' + (p.id === 'muhammad' ? ' tl-seal' : '') + '" data-tl-prophet="' + p.id + '">' +
            '<div class="tl-rail"><span class="tl-dot">' + (i + 1) + '</span></div>' +
            '<div class="tl-card">' +
              (pr.icon ? '<img class="tl-ic" src="' + pr.icon + '" alt="' + (pr.en || p.id) + '" width="56" height="56" loading="lazy">' : '') +
              '<div class="tl-body">' +
                '<div class="tl-era">' + p.era + '</div>' +
                '<div class="tl-t">' + ((typeof duaProphetLabelShort === 'function' && pr) ? duaProphetLabelShort(pr) : (pr.en || p.id)) + '</div>' +
                '<div class="tl-note">' + p.note + '</div>' +
                '<div class="dua-fp-ref"><span data-icon="doc"></span>' + p.src + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
    } else {
      const eras = [['All', 0], ['The Prophet ﷺ', 7], ['The khulafa', 15], ['Empires', 17], ['Modern', 23]];
      /* v3.5: the era chip label's ﷺ renders clean via sawify (bold chips smear it) */
      const pick = (typeof window.tlHistFrom === 'number') ? window.tlHistFrom : 0;
      inner =
        '<div class="x-hero"><h3>The Islamic history — Adam to today</h3><p>The long arc of the ummah in twenty-seven stations: the prophets\' ages, the revelation, the empires of knowledge, the colonial century and the modern two billion. Dates before the Hijrah are approximate; after it, exact.</p></div>' +
        '<div class="tl-chips">' + eras.map(e => '<button type="button" class="x-chip' + (pick === e[1] ? ' on' : '') + '" data-tl-era="' + e[1] + '">' + (typeof sawify === 'function' ? sawify(e[0]) : e[0]) + '</button>').join('') + '</div>' +
        '<div class="tl-wrap">' + TL_HISTORY.map((h, i) =>
          (pick === 0 || i >= pick ? '<div class="tl-node' + (i >= 15 ? ' tl-seal' : '') + '">' +
            '<div class="tl-rail"><span class="tl-dot tl-dot-y">' + (i + 1) + '</span></div>' +
            '<div class="tl-card">' +
              '<div class="tl-body">' +
                '<div class="tl-era">' + h.y + ' <span class="tl-era-ar" dir="rtl">' + h.ar + '</span></div>' +
                '<div class="tl-t">' + h.t + '</div>' +
                '<div class="tl-note">' + h.b + '</div>' +
                '<div class="dua-fp-ref"><span data-icon="doc"></span>' + h.src + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' : '')).join('') + '</div>';
    }
    wrap.innerHTML =
      '<div class="viewrow" style="margin-bottom:10px">' +
        '<div class="viewseg" style="display:flex;border:1px solid var(--line);border-radius:12px;overflow:hidden">' +
          '<button type="button" class="vseg-b' + (tlView === 'prophets' ? ' on' : '') + '" data-tl-view="prophets">The 25 Prophets</button>' +
          '<button type="button" class="vseg-b' + (tlView === 'history' ? ' on' : '') + '" data-tl-view="history">Islamic History</button>' +
        '</div>' +
      '</div>' + inner;
    wrap.querySelectorAll('[data-tl-view]').forEach(b => {
      b.onclick = () => { tlView = b.dataset.tlView; build(); };
    });
    wrap.querySelectorAll('[data-tl-era]').forEach(b => {
      b.onclick = () => {
        const eraVal = parseInt(b.dataset.tlEra, 10) || 0;
        tlView = 'history';
        window.tlHistFrom = eraVal;
        build();
      };
    });
    wrap.querySelectorAll('[data-tl-prophet]').forEach(n => {
      n.onclick = () => {
        try {
          if (typeof duaGo === 'function') { showPage('duas'); duaView = { view: 'prophet', id: n.dataset.tlProphet }; duaRender(true); }
        } catch (e) {}
      };
    });
    try { applyIcons(); } catch (e) {}
  };
  build();
}
