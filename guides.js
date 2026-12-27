/* guides.js — V31 (user request: "animated guides remove it just keep
   guides simple thats it"): the animated scenes and the play/pause
   walk-through are GONE. What stays is the SIMPLE guide: every step as
   a clean card — its instruction and its evidence — with prev/next and
   the step counter. Nothing decorates without evidence. */
'use strict';

/* V31: the animated scene helpers are retired. The step DATA still names
   them (scene: GD.frame(GD.drops(…) + GD.basin …)) — every helper is a
   silent no-op so the data loads untouched and the scenes simply render
   as nothing. The guides themselves stay exactly as sourced; only the
   animation is gone. */
const GD = {
  frame: () => '',
  drop: () => '',
  drops: () => '',
  basin: '',
  person: () => ''
};

/* ---------------- WUDU (Quran 5:6 + the Sunnah, 11 steps) ---------------- */
const GUIDE_WUDU = {
  id: 'wudu', t: 'Wudu — the ablution', ar: 'الوُضُوء', icon: 'drop',
  intro: 'The washing before prayer — exactly as the Prophet ﷺ performed it, in order, without waste. "Save the water even if you are at a flowing river" — he ﷺ used one mudd (a handful).',
  src: 'Quran 5:6 · Sahih al-Bukhari 159-200 · Sahih Muslim 223-235',
  steps: [
    { t: 'The intention & Bismillah', d: 'Begin with the heart\'s intention — wudu is worship, not a wash. Say "Bismillah" as the water first touches the hands. "There is no prayer for the one who does not mention Allah\'s name over his wudu."', src: 'Sunan Abu Dawud 101 (sahih)',
      dua: { ar: 'بِسْمِ اللَّهِ', tr: 'Bismillah', en: 'In the name of Allah.', ref: 'Sunan Abu Dawud 101 (sahih)' },
      scene: GD.frame('<circle cx="150" cy="95" r="58" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="102" text-anchor="middle" font-size="44" class="gd-ar" fill="var(--accent)">بِسْمِ اللَّهِ</text>' +
        '<text x="150" y="138" text-anchor="middle" font-size="10" fill="var(--muted)">with the intention of the heart</text>') },
    { t: 'The hands — three times', d: 'Wash both hands to the wrists, between the fingers, three times. Begin every wudu by washing the hands — "when one of you wakes from his night, he does not dip his hand into the vessel until he washes it three times."', src: 'Sahih al-Bukhari 162 · Sahih Muslim 278',
      scene: GD.frame(GD.basin +
        '<g class="g-hands"><path d="M108 96 Q150 132 192 96 L186 132 Q150 152 114 132 Z" fill="var(--accent)" opacity=".85"/>' +
        '<path d="M104 100 Q150 74 196 100" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round"/></g>' + GD.drops([126, 150, 174])) },
    { t: 'The mouth — three times', d: 'Rinse the mouth thoroughly, moving the water around, three times — "he ﷺ used to move the water in his mouth and nose with one handful."', src: 'Sahih al-Bukhari 186 · Sunan Abu Dawud 144',
      scene: GD.frame(GD.person(150, 40, 1) +
        '<path d="M138 22 Q150 30 162 22" stroke="var(--gd-water)" stroke-width="5" fill="none" stroke-linecap="round" class="g-swirl"/>' + GD.drops([138, 150, 162])) },
    { t: 'The nose — three times', d: 'Sniff water into the nostrils and blow it out, three times. The balance the Prophet ﷺ taught: deeply unless fasting.', src: 'Sahih al-Bukhari 186 · Sunan an-Nasa\'i 87',
      scene: GD.frame(GD.person(150, 40, 1) +
        '<circle cx="150" cy="20" r="7" fill="none" stroke="var(--gd-water)" stroke-width="3" class="g-pulse"/>' + GD.drops([142, 158])) },
    { t: 'The face — three times', d: 'From the hairline to the chin, ear to ear — the whole face, three times. "He ﷺ washed his face three times."', src: 'Sahih al-Bukhari 159 · Sahih Muslim 226',
      scene: GD.frame('<g><rect x="116" y="40" width="68" height="96" rx="30" fill="none" stroke="var(--accent)" stroke-width="3"/>' +
        '<rect x="112" y="36" width="76" height="104" rx="32" fill="var(--gd-water)" opacity=".35" class="g-wipe"/></g>' +
        '<text x="150" y="166" text-anchor="middle" font-size="9" fill="var(--muted)">hairline → chin · ear → ear</text>') },
    { t: 'The right arm, then the left — to the elbow, three times', d: 'Right arm first, fingertips to elbow inclusive, three times; then the left. "He ﷺ washed his right arm to the elbow three times, then the left the same."', src: 'Sahih al-Bukhari 159 · Sahih Muslim 226',
      scene: GD.frame('<g><rect x="80" y="80" width="46" height="80" rx="23" fill="none" stroke="var(--accent)" stroke-width="3" class="g-hands"/>' +
        '<rect x="174" y="80" width="46" height="80" rx="23" fill="none" stroke="var(--muted)" stroke-width="3" opacity=".4"/></g>' + GD.drops([92, 103, 114]) +
        '<text x="150" y="176" text-anchor="middle" font-size="9" fill="var(--muted)">right first — always</text>') },
    { t: 'The left arm — three times', d: 'The same to the elbow, three times, fingertips to elbow included — never forgetting the back of the elbow.', src: 'Sahih al-Bukhari 159',
      scene: GD.frame('<g><rect x="80" y="80" width="46" height="80" rx="23" fill="none" stroke="var(--muted)" stroke-width="3" opacity=".4"/>' +
        '<rect x="174" y="80" width="46" height="80" rx="23" fill="none" stroke="var(--accent)" stroke-width="3" class="g-hands"/></g>' + GD.drops([186, 197, 208])) },
    { t: 'The head — once', d: 'Wet hands pass from the front of the head to the back and back again — once, front to back and return (the mash). He ﷺ began at the front and took both hands to the back, then returned them to where he began.', src: 'Sahih al-Bukhari 185 · Sahih Muslim 235',
      scene: GD.frame(GD.person(150, 26, 1) +
        '<path d="M128 -6 Q150 -14 172 -6" stroke="var(--gd-water)" stroke-width="6" fill="none" stroke-linecap="round" class="g-slide"/>' +
        '<text x="150" y="150" text-anchor="middle" font-size="9" fill="var(--muted)">front → back → front — once</text>') },
    { t: 'The ears — once', d: 'The index fingers inside the ears and the thumbs behind, once. The mash of the ears follows the head in the same wet hands.', src: 'Sahih al-Bukhari 185 · Sunan Abu Dawud 135',
      scene: GD.frame(GD.person(150, 30, 1) +
        '<circle cx="132" cy="-2" r="6" fill="var(--gd-water)" opacity=".7" class="g-pulse"/>' +
        '<circle cx="168" cy="-2" r="6" fill="var(--gd-water)" opacity=".7" class="g-pulse"/>') },
    { t: 'The feet — right then left, three times', d: 'To the ankles inclusive, between the toes with the little finger, right foot first then left, three times. "Woe to the heels from the Fire" — the heels are named in the Book itself.', src: 'Quran 5:6 · Sahih al-Bukhari 164 · Sahih Muslim 247',
      scene: GD.frame(GD.basin +
        '<g class="g-hands"><path d="M112 96 Q128 140 152 140 Q176 140 190 96" stroke="var(--accent)" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M110 130 Q150 152 190 130" stroke="var(--accent)" stroke-width="0" fill="none"/></g>' + GD.drops([128, 150, 172])) },
    { t: 'After wudu — the shahada, eight gates', d: 'Look up and say the complete shahada — "eight gates of Paradise are opened for him; he may enter by whichever he wishes."', src: 'Sahih Muslim 234 · Jami At-Tirmidhi 55',
      dua: { ar: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', tr: 'Ash-hadu an la ilaha illallahu wahdahu la sharika lahu, wa ash-hadu anna Muhammadan \'abduhu wa rasuluh', en: 'I bear witness that there is no god but Allah alone, He has no partner, and I bear witness that Muhammad is His slave and His Messenger.', ref: 'Sahih Muslim 234 · Jami At-Tirmidhi 55' },
      scene: GD.frame('<rect x="80" y="30" width="140" height="120" rx="14" fill="var(--accent-soft)"/>' +
        '<text x="150" y="74" text-anchor="middle" font-size="15" class="gd-ar" fill="var(--accent)">أَشْهَدُ أَنْ لَا إِلَٰهَ</text>' +
        '<text x="150" y="98" text-anchor="middle" font-size="15" class="gd-ar" fill="var(--accent)">إِلَّا اللَّهُ</text>' +
        '<text x="150" y="130" text-anchor="middle" font-size="10" fill="var(--muted)">the eight gates of Muslim 234</text>') }
  ]
};

/* ---------------- GHUSL (4 steps, the complete bath) ---------------- */
const GUIDE_GHUSL = {
  id: 'ghusl', t: 'Ghusl — the complete bath', ar: 'الغُسْل', icon: 'shower',
  intro: 'Required after marital relations, the end of menstruation or post-natal bleeding, and emission — and recommended before Jumu\'ah and for ihram. The whole body, every hair, once is enough; three is the Sunnah.',
  src: 'Sahih al-Bukhari 248-274 · Sahih Muslim 316-330',
  steps: [
    { t: 'The intention — in the heart', d: 'Ghusl begins as worship: the intention to purify for Allah, and Bismillah as the water starts. The Prophet ﷺ began every purification with the name of Allah.', src: 'Sunan Abu Dawud 101 · Sunan Ibn Majah 397',
      scene: GD.frame('<circle cx="150" cy="95" r="58" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="102" text-anchor="middle" font-size="40" class="gd-ar" fill="var(--accent)">الغُسْل</text>' +
        '<text x="150" y="138" text-anchor="middle" font-size="10" fill="var(--muted)">the intention — then Bismillah</text>') },
    { t: 'Wash the hands, then the private parts', d: 'Wash the hands first, then cleanse the private parts with the left hand — and anything impure the hand finds — before the water touches the rest.', src: 'Sahih al-Bukhari 248 · Sahih Muslim 317',
      scene: GD.frame(GD.person(150, 34, 1) + GD.drops([116, 150, 184]) +
        '<text x="150" y="166" text-anchor="middle" font-size="9" fill="var(--muted)">hands first — then the private parts</text>') },
    { t: 'A complete wudu — as for prayer', d: 'Perform the full wudu exactly as in the guide above. "He ﷺ, when purifying from janabah, would begin by washing his hands, then perform wudu as for prayer."', src: 'Sahih al-Bukhari 248 · Sahih Muslim 316',
      scene: GD.frame(GD.person(150, 30, .8) +
        '<g class="g-hands"><path d="M100 92 Q150 128 200 92" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round"/></g>' + GD.drops([118, 150, 182])) },
    { t: 'The head — three handfuls', d: 'Pour three handfuls over the head, soaking the roots and the whole scalp. He ﷺ took the water with both hands and poured it on his head three times.', src: 'Sahih al-Bukhari 273 · Sahih Muslim 325',
      scene: GD.frame(GD.person(150, 22, 1) +
        '<g class="g-pitch"><path d="M128 6 q10 -14 26 -10 l6 12 q-16 8 -32 -2z" fill="var(--accent)" opacity=".9"/></g>' + GD.drops([134, 150, 166]) +
        '<text x="150" y="150" text-anchor="middle" font-size="9" fill="var(--muted)">three handfuls — the roots soaked</text>') },
    { t: 'The right side, then the left', d: 'Pour water over the right side, then the left, then the whole body — until every part is reached. He ﷺ washed the right side then the left, then rubbed the whole body, and called the name of Allah on every limb.', src: 'Sahih al-Bukhari 249 · Sunan Abu Dawud 224',
      scene: GD.frame('<g><rect x="80" y="46" width="44" height="108" rx="20" fill="none" stroke="var(--accent)" stroke-width="3" class="g-hands"/>' +
        '<rect x="176" y="46" width="44" height="108" rx="20" fill="none" stroke="var(--muted)" stroke-width="3" opacity=".4"/></g>' + GD.drops([92, 103, 114])) },
    { t: 'The left side — and the places water hides', d: 'The left side, then every fold and place water does not reach easily — inside the ears, the navel, the roots of thick hair. Aisha رضي الله عنها: "he ﷺ washed his hands and performed wudu as for prayer, then poured water over his head with three handfuls, then poured water over his entire body."', src: 'Sahih al-Bukhari 273 · Sahih Muslim 318',
      scene: GD.frame('<g><rect x="80" y="46" width="44" height="108" rx="20" fill="none" stroke="var(--muted)" stroke-width="3" opacity=".4"/>' +
        '<rect x="176" y="46" width="44" height="108" rx="20" fill="none" stroke="var(--accent)" stroke-width="3" class="g-hands"/></g>' + GD.drops([186, 197, 208])) },
    { t: 'After ghusl — the completion', d: 'Step out cleaner than the day you were born, and the women\'s note of Aisha رضي الله عنها: it suffices for the one whose hair is braided to pour three handfuls on the scalp and pour over the whole body (Sahih Muslim 330). And the recommendation: dry and pray.', src: 'Sahih Muslim 330 · Sunan an-Nasa\'i 247',
      scene: GD.frame('<rect x="84" y="30" width="132" height="120" rx="16" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="80" text-anchor="middle" font-size="12" fill="var(--accent)">pure as the day you were born</text>' +
        '<text x="150" y="104" text-anchor="middle" font-size="9" fill="var(--muted)">then dry, dress and pray</text>') }
  ]
};

/* ---------------- TAWAF (the circumambulation) ---------------- */
const GUIDE_TAWAF = {
  id: 'tawaf', t: 'Tawaf — the seven rounds', ar: 'الطَّوَاف', icon: 'kaaba',
  intro: 'Seven anti-clockwise rounds around the Kaaba, beginning and ending at the Black Stone — the worship of every visitor since Ibrahim عليه السلام. The scene below animates the full circuit.',
  src: 'Sahih al-Bukhari 1549-1613 · Sahih Muslim 1218-1322',
  steps: [
    { t: 'Begin at the Black Stone', d: 'Face the Black Stone, raise the hands, and say the takbir of the beginning — written in full below. Touch or kiss the Stone if you can reach it; if not, gesture toward it from a distance and say the takbir. "Umar رضي الله عنه kissed it and said: I know you are only a stone that neither harms nor benefits."', src: 'Sahih al-Bukhari 1597 · Sahih Muslim 1270',
      dua: { ar: 'بِسْمِ اللَّهِ وَاللَّهُ أَكْبَرُ', tr: 'Bismillahi wallahu akbar', en: 'In the name of Allah, and Allah is the Greatest.', ref: 'Sahih Muslim 1218' },
      scene: GD.frame('<rect x="118" y="52" width="64" height="82" rx="6" fill="var(--accent)" opacity=".9"/>' +
        '<rect x="118" y="52" width="64" height="14" rx="4" fill="var(--accent2, var(--accent))" opacity="0"/>' +
        '<circle cx="132" cy="66" r="5" fill="var(--gd-gold)" class="g-pulse"/>' +
        '<circle cx="150" cy="40" r="6" fill="none" stroke="var(--gd-gold)" stroke-width="2.5"/>' +
        '<text x="150" y="160" text-anchor="middle" font-size="10" fill="var(--muted)">the Black Stone corner</text>') },
    { t: 'Seven rounds, anti-clockwise', d: 'Keep the Kaaba on your LEFT for all seven rounds. The scene animates the circuit — the pilgrim is you, and the gold corner is the Stone. Count the rounds; do not carry burden in counting — the beads or fingers suffice.', src: 'Sahih Muslim 1218 · the fiqh of tawaf',
      scene: GD.frame('<circle cx="150" cy="95" r="66" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="132" y="77" width="36" height="40" rx="4" fill="var(--accent)"/>' +
        '<circle cx="141" cy="84" r="3.4" fill="var(--gd-gold)"/>' +
        '<g class="g-orbit"><circle cx="150" cy="29" r="7" fill="var(--gd-water)"/><circle cx="150" cy="29" r="12" fill="none" stroke="var(--gd-water)" stroke-width="1.6" opacity=".5"/></g>' +
        '<text x="150" y="176" text-anchor="middle" font-size="9.5" fill="var(--muted)">7 rounds · Kaaba on your left</text>') },
    { t: 'The dhikr of the rounds', d: 'The rounds carry whatever dhikr you bring — Quran, tahleel, salawat, du\'a. He ﷺ said tawaf is prayer — except that Allah permitted speech in it: so let the speech be remembrance. Ramal (the brisk walk of the men) marks the first three rounds of arrival tawaf.', src: 'Jami At-Tirmidhi 962 · Sunan Abu Dawud 1888',
      scene: GD.frame('<circle cx="150" cy="95" r="66" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="132" y="77" width="36" height="40" rx="4" fill="var(--accent)"/>' +
        '<g class="g-orbit" style="animation-duration:9s"><circle cx="150" cy="29" r="7" fill="var(--gd-water)"/></g>' +
        '<text x="150" y="32" text-anchor="middle" font-size="11" class="gd-ar" fill="var(--accent)">سُبْحَانَ اللَّهِ</text>') },
    { t: 'Between the Yemeni corner and the Stone', d: 'When you pass the Yemeni corner (before the Stone), say the dua the Prophet ﷺ fixed between the two corners — the dua of the Quran itself, written in full below.', src: 'Sunan Abu Dawud 1892 · Sunan an-Nasa\'i 2937',
      dua: { ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', tr: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina \'adhaban-nar', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', ref: 'Quran 2:201 · Sunan Abu Dawud 1892' },
      scene: GD.frame('<circle cx="150" cy="95" r="66" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="132" y="77" width="36" height="40" rx="4" fill="var(--accent)"/>' +
        '<circle cx="159" cy="106" r="3.4" fill="var(--gd-gold)" class="g-pulse"/>' +
        '<g class="g-orbit" style="animation-delay:-2.2s"><circle cx="150" cy="29" r="7" fill="var(--gd-water)"/></g>' +
        '<text x="150" y="176" text-anchor="middle" font-size="9.5" fill="var(--muted)">Rabbana atina… between the two corners</text>') },
    { t: 'Two rak\'ahs behind Maqam Ibrahim', d: 'After the seventh round, pray two rak\'ahs behind the Station of Ibrahim — the Prophet ﷺ recited al-Kafirun and al-Ikhlas in them. Then drink from Zamzam, poured over your head if you wish.', src: 'Sahih Muslim 1218 · Sunan an-Nasa\'i 2933',
      scene: GD.frame('<rect x="150" y="60" width="80" height="66" rx="6" fill="var(--accent)" opacity=".55"/>' +
        '<circle cx="120" cy="120" r="6" fill="var(--accent)"/>' +
        '<text x="120" y="146" text-anchor="middle" font-size="8.5" fill="var(--muted)">Maqam Ibrahim</text>' +
        '<g class="g-hands"><rect x="82" y="66" width="30" height="52" rx="14" fill="none" stroke="var(--gd-water)" stroke-width="3"/></g>' +
        '<text x="190" y="146" text-anchor="middle" font-size="9.5" fill="var(--muted)">two rak\'ahs · then Zamzam</text>') },
    { t: 'Then the Sa\'ee leads on', d: 'From the tawaf, go to Safa and begin the Sa\'ee — seven lengths between the two hills, the station of Hajar\'s running. The Hajj and Umrah guides below carry it station by station with its duas.', src: 'Sahih Muslim 1218 · Quran 2:158',
      scene: GD.frame('<path d="M40 96 H260" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<circle cx="40" cy="96" r="10" fill="var(--accent)"/><text x="40" y="70" text-anchor="middle" font-size="9" fill="var(--muted)">Ṣafa</text>' +
        '<circle cx="260" cy="96" r="10" fill="var(--accent)"/><text x="260" y="70" text-anchor="middle" font-size="9" fill="var(--muted)">Marwah</text>' +
        '<g class="g-run"><circle cx="40" cy="96" r="6" fill="var(--gd-water)"/></g>' +
        '<text x="150" y="140" text-anchor="middle" font-size="9.5" fill="var(--muted)">7 lengths — the Sa\'ee</text>') }
  ]
};

/* ---------------- HAJJ (the journey, station by station) ---------------- */
const GUIDE_HAJJ = {
  id: 'hajj', t: 'Hajj — station by station', ar: 'الحَجّ', icon: 'kaaba',
  intro: 'The journey of a lifetime, from the miqat to the farewell — the tenth to the twelfth of Dhul-Hijjah, with the dua of every station. "Whoever performs Hajj without obscenity returns like the day his mother bore him."',
  src: 'Sahih al-Bukhari 1521 · the whole Sirah of the Farewell Hajj',
  steps: [
    { t: '1. The ihram at the miqat', d: 'At the miqat, enter ihram — the two white cloths for men, modest dress for women — and begin the talbiyah aloud, the COMPLETE text below. From here to Makkah the voice never rests.', src: 'Sahih al-Bukhari 1549 · Sahih Muslim 1184',
      dua: { ar: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ', tr: 'Labbayk Allahumma labbayk, labbayka la sharika laka labbayk, innal-hamda wan-ni\'mata laka wal-mulk, la sharika lak', en: 'At Your service, O Allah, at Your service. At Your service, You have no partner, at Your service. Truly all praise, favour and sovereignty are Yours. You have no partner.', ref: 'Sahih al-Bukhari 1549 · Sahih Muslim 1184' },
      scene: GD.frame('<rect x="106" y="34" width="88" height="116" rx="44" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="96" text-anchor="middle" font-size="13" class="gd-ar" fill="var(--accent)">لَبَّيْكَ اللَّهُمَّ</text>' +
        '<text x="150" y="120" text-anchor="middle" font-size="9" fill="var(--muted)">لَبَّيْكَ</text>') },
    { t: '2. Arrival tawaf & Sa\'ee', d: 'On arrival: the seven rounds (the tawaf guide above), two rak\'ahs at Maqam Ibrahim, Zamzam — then the Sa\'ee: begin at Safa facing the qiblah and recite what the Prophet ﷺ recited — the complete words below. Seven lengths; between the two green lights (the mi\'atayn) the men hasten as Hajar ran; on Safa and Marwah make du\'a facing the qiblah.', src: 'Sahih Muslim 1218 · Sunan Abu Dawud 1892',
      dua: { ar: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ فَمَنْ حَجَّ الْبَيْتَ أَوِ اعْتَمَرَ فَلَا جُنَاحَ عَلَيْهِ أَنْ يَطَّوَّفَ بِهِمَا ۚ وَمَنْ تَطَوَّعَ خَيْرًا فَإِنَّ اللَّهَ شَاكِرٌ عَلِيمٌ', tr: 'Abda\'u bima bada\'a Allahu bihi — inna as-Safa wal-marwata min sha\'a\'irillah, faman hajjal-bayta awi\'tamara fala junaha \'alayhi an yattawwafa bihima, wa man tatawwa\'a khayran fa\'innallaha shakirun \'alim', en: 'I begin with what Allah began with: “Indeed, as-Safa and al-Marwah are among the symbols of Allah. So whoever makes Hajj to the House or performs Umrah — there is no blame upon him for walking between them. And whoever volunteers good — then indeed, Allah is Appreciative and Knowing.”', ref: 'Quran 2:158 · Sahih Muslim 1218' },
      scene: GD.frame('<circle cx="150" cy="95" r="58" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="134" y="79" width="32" height="36" rx="4" fill="var(--accent)"/>' +
        '<g class="g-orbit"><circle cx="150" cy="37" r="6.5" fill="var(--gd-water)"/></g>' +
        '<text x="150" y="172" text-anchor="middle" font-size="9.5" fill="var(--muted)">tawaf → 2 rak\'ahs → Zamzam → Sa\'ee</text>') },
    { t: '3. The 8th — Mina, the day of Tarwiyah', d: 'After Fajr on the 8th of Dhul-Hijjah, the pilgrims move to Mina and pray Dhuhr, Asr, Maghrib, Isha and Fajr there — shortening without joining. The day of "quenching" — the night in the tent city.', src: 'Sahih Muslim 1213 · the Sirah of the Farewell Hajj',
      scene: GD.frame('<g class="g-march"><circle cx="40" cy="120" r="7" fill="var(--gd-water)"/></g>' +
        '<path d="M46 120 Q120 70 200 110" stroke="var(--line)" stroke-width="2" fill="none" stroke-dasharray="4 5"/>' +
        '<rect x="190" y="96" width="58" height="34" rx="5" fill="var(--accent)" opacity=".75"/>' +
        '<text x="219" y="118" text-anchor="middle" font-size="8.5" fill="#fff">Minā</text>' +
        '<text x="150" y="160" text-anchor="middle" font-size="9.5" fill="var(--muted)">8 Dhul-Hijjah · five prayers in Mina</text>') },
    { t: '4. The 9th — ARAFAT, the dua of the day', d: 'After sunrise the standing begins at Arafat — the whole Hajj IS this standing: "al-Hajju Arafah." Face the qiblah, hands raised, and hold to the best of duas — the complete words below; the Prophet ﷺ said: "the best of dua is the dua of the day of Arafah." Stay until the sun has fully set, then leave — calmly, the way he ﷺ left.', src: 'Jami At-Tirmidhi 3585 · Sahih Muslim 1218',
      dua: { ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu, wa huwa \'ala kulli shay\'in qadir', en: 'There is no god but Allah alone, He has no partner. His is the sovereignty and His is the praise, and He is able to do all things.', ref: 'Jami At-Tirmidhi 3585 · also Sahih Muslim 2730 ("the best thing I and the prophets before me have said")' },
      scene: GD.frame('<circle cx="150" cy="95" r="64" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="86" text-anchor="middle" font-size="14" class="gd-ar" fill="var(--accent)" direction="rtl">لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ</text>' +
        '<text x="150" y="108" text-anchor="middle" font-size="14" class="gd-ar" fill="var(--accent)" direction="rtl">لَا شَرِيكَ لَهُ</text>' +
        '<text x="150" y="136" text-anchor="middle" font-size="9" fill="var(--muted)">the best dua of all days — the standing of Arafah</text>') },
    { t: '5. The night — Muzdalifah', d: 'Pray Maghrib and Isha TOGETHER at Muzdalifah (jam\' and qasr), then rest under the open sky and gather the pebbles for the rami. "I was here" — he ﷺ rested until near Fajr, then prayed Fajr before the sun\'s first light.', src: 'Sahih al-Bukhari 1667 · Sahih Muslim 1213',
      scene: GD.frame('<rect x="60" y="66" width="180" height="58" rx="14" fill="var(--accent)" opacity=".18"/>' +
        '<circle cx="150" cy="44" r="13" fill="var(--gd-gold)"/>' +
        '<g class="g-twinkle"><circle cx="90" cy="36" r="1.8" fill="var(--gd-gold)"/><circle cx="210" cy="30" r="1.6" fill="var(--gd-gold)"/><circle cx="120" cy="22" r="1.4" fill="var(--gd-gold)"/><circle cx="180" cy="20" r="1.8" fill="var(--gd-gold)"/></g>' +
        '<text x="150" y="98" text-anchor="middle" font-size="9.5" fill="var(--muted)">the open-air night · the pebbles gathered</text>') },
    { t: '6. The 10th — Rami al-Aqabah, the sacrifice, the halq', d: 'From Muzdalifah to Mina after Fajr: stone the large Aqabah pillar with SEVEN pebbles, saying Allahu akbar with each. Then the sacrifice — and the shaving or shortening of the hair: the shaving (halq) is fuller, "Allah\'s Messenger ﷺ supplicated three times for the shavers and once for the shorteners."', src: 'Sahih Muslim 1303 · Sahih Muslim 1301',
      scene: GD.frame('<rect x="180" y="88" width="18" height="52" rx="8" fill="var(--accent)" opacity=".8"/>' +
        '<g class="g-drop" style="animation-delay:0s"><circle cx="172" cy="70" r="4" fill="var(--gd-gold)"/></g>' +
        '<text x="150" y="40" text-anchor="middle" font-size="9.5" fill="var(--muted)">7 pebbles · Allahu akbar with each</text>' +
        '<text x="150" y="160" text-anchor="middle" font-size="9.5" fill="var(--muted)">then the sacrifice · then the hair</text>') },
    { t: '7. The 11th–12th — the days of Tashreeq in Mina', d: 'Stone the three pillars each afternoon — seven each, smallest then middle then Aqabah, with du\'a facing the qiblah after the first two. "The days of Mina are for eating, drinking and the remembrance of Allah" — and the takbir of tashreeq fills them, the complete words below:', src: 'Sahih Muslim 2972 · Sunan Abu Dawud 1974',
      dua: { ar: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ', tr: 'Allahu akbar, Allahu akbar, la ilaha illallahu wallahu akbar, Allahu akbar wa lillahil-hamd', en: 'Allah is the Greatest, Allah is the Greatest. There is no god but Allah, and Allah is the Greatest. Allah is the Greatest, and to Allah belongs all praise.', ref: 'the takbir the Sahaba recited behind the Prophet ﷺ — Sahih al-Bukhari 969' },
      scene: GD.frame('<rect x="60" y="92" width="16" height="48" rx="8" fill="var(--accent)" opacity=".5"/><rect x="142" y="92" width="16" height="48" rx="8" fill="var(--accent)" opacity=".7"/><rect x="224" y="92" width="16" height="48" rx="8" fill="var(--accent)"/>' +
        '<text x="68" y="78" text-anchor="middle" font-size="8" fill="var(--muted)">1</text><text x="150" y="78" text-anchor="middle" font-size="8" fill="var(--muted)">2</text><text x="232" y="78" text-anchor="middle" font-size="8" fill="var(--muted)">3</text>' +
        '<text x="150" y="164" text-anchor="middle" font-size="9.5" fill="var(--muted)">du\'a after the first two · takbir all day</text>') },
    { t: '8. Tawaf al-Ifadah — the Hajj tawaf', d: 'Return to Makkah for the main tawaf of the Hajj (and the Sa\'ee for the mufrid — the tamattu\' pilgrim\'s Sa\'ee was done with the umrah; he repeats it per the strongest position — follow your group\'s guidance). The 10th day: rami, dhabh, halq, tawaf — the day\'s great release: "Then let them end their untidiness and fulfil their vows and perform Tawaf around the ancient House" (Quran 22:29).', src: 'Quran 22:29 · Sahih Muslim 1218',
      scene: GD.frame('<circle cx="150" cy="95" r="58" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="134" y="79" width="32" height="36" rx="4" fill="var(--accent)"/>' +
        '<g class="g-orbit" style="animation-duration:7s"><circle cx="150" cy="37" r="6.5" fill="var(--gd-water)"/></g>' +
        '<text x="150" y="172" text-anchor="middle" font-size="9.5" fill="var(--muted)">the main tawaf — then back to Mina</text>') },
    { t: '9. The farewell tawaf', d: 'The last deed in Makkah before leaving: one tawaf — "none of you should leave until the last thing he does is with the House" — and the two rak\'ahs. Then Makkah is behind you, and the state of ihram has taught you what you are: a returning soul.', src: 'Sahih Muslim 1327 · Sahih al-Bukhari 1755',
      scene: GD.frame('<circle cx="150" cy="95" r="58" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
        '<rect x="134" y="79" width="32" height="36" rx="4" fill="var(--accent)"/>' +
        '<g class="g-orbit" style="animation-duration:11s"><circle cx="150" cy="37" r="6.5" fill="var(--gd-gold)"/></g>' +
        '<text x="150" y="172" text-anchor="middle" font-size="9.5" fill="var(--muted)">the goodbye — the last deed with the House</text>') },
    { t: '10. The state you return in', d: 'He ﷺ said: "Whoever performs Hajj for Allah\'s sake, without obscenity or wickedness, returns like the day his mother bore him." And on the road home the pilgrims\' du\'a for each other rides with you — the complete words below.', src: 'Sahih al-Bukhari 1521 · Sahih Muslim 1349',
      dua: { ar: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', tr: 'Taqabbalallahu minna wa minkum', en: 'May Allah accept it from us and from you.', ref: 'the pilgrims\' du\'a for one another on the way home' },
      scene: GD.frame('<rect x="84" y="34" width="132" height="112" rx="16" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="80" text-anchor="middle" font-size="12" fill="var(--accent)">like the day you were born</text>' +
        '<text x="150" y="106" text-anchor="middle" font-size="9" fill="var(--muted)">hajj mabrur — the accepted Hajj</text>') }
  ]
};

/* ---------------- UMRAH (the lesser visit, any day of the year) ---------------- */
const GUIDE_UMRAH = {
  id: 'umrah', t: 'Umrah — the lesser visit', ar: 'العُمْرَة', icon: 'kaaba',
  intro: 'The visit any day of the year — ihram from the miqat, tawaf, Sa\'ee, and the halq or taqsir. "Umrah in Ramadan equals a Hajj with me" (Bukhari 1863). Every dua of the umrah is written complete in the steps below — including the talbiyah, the dua between the corners, and the words at Safa.',
  src: 'Sahih al-Bukhari 1521-1787 · Sahih Muslim 1218-1251',
  steps: [
    { t: '1. Ihram at the miqat', d: 'Bathe, apply scent (for men), enter the ihram at the miqat and begin the talbiyah aloud — the COMPLETE talbiyah below, never a cut. The voice raised until the Masjid al-Haram comes into view.', src: 'Sahih al-Bukhari 1549 · Sahih Muslim 1184',
      dua: { ar: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ', tr: 'Labbayk Allahumma labbayk, labbayka la sharika laka labbayk, innal-hamda wan-ni\'mata laka wal-mulk, la sharika lak', en: 'At Your service, O Allah, at Your service. At Your service, You have no partner, at Your service. Truly all praise, favour and sovereignty are Yours. You have no partner.', ref: 'Sahih al-Bukhari 1549 · Sahih Muslim 1184' },
      scene: GUIDE_HAJJ.steps[0].scene },
    { t: '2. The tawaf — seven rounds', d: 'From the Black Stone: "Bismillah, Allahu akbar" — seven rounds, Kaaba on the left, and the dua of the Quran fixed between the Yemeni corner and the Stone — written in full below. The full tawaf guide above walks it step by step.', src: 'Sahih Muslim 1218 · Sunan Abu Dawud 1892',
      dua: { ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', tr: 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina \'adhaban-nar', en: 'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.', ref: 'Quran 2:201 · Sunan Abu Dawud 1892' },
      scene: GUIDE_TAWAF.steps[1].scene },
    { t: '3. Two rak\'ahs & Zamzam', d: 'Behind Maqam Ibrahim, two rak\'ahs — al-Kafirun and al-Ikhlas — then Zamzam: "he ﷺ drank standing, and poured some over his head." The best water on the face of the earth.', src: 'Sunan an-Nasa\'i 2933 · Sahih Muslim 2028',
      scene: GUIDE_TAWAF.steps[4].scene },
    { t: '4. The Sa\'ee — seven lengths', d: 'At Safa the Prophet ﷺ recited the verse of the two hills and said: "I begin with what Allah began with" — then climb and face the qiblah, the talbiyah becoming du\'a. Seven lengths Safa → Marwah; between the two green lights, the men hasten — the station of Hajar, the mother\'s running that Allah wrote into the Hajj forever.', src: 'Sahih Muslim 1218 · Quran 2:158',
      dua: { ar: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ فَمَنْ حَجَّ الْبَيْتَ أَوِ اعْتَمَرَ فَلَا جُنَاحَ عَلَيْهِ أَنْ يَطَّوَّفَ بِهِمَا ۚ وَمَنْ تَطَوَّعَ خَيْرًا فَإِنَّ اللَّهَ شَاكِرٌ عَلِيمٌ', tr: 'Abda\'u bima bada\'a Allahu bihi — inna as-Safa wal-marwata min sha\'a\'irillah, faman hajjal-bayta awi\'tamara fala junaha \'alayhi an yattawwafa bihima, wa man tatawwa\'a khayran fa\'innallaha shakirun \'alim', en: 'I begin with what Allah began with: “Indeed, as-Safa and al-Marwah are among the symbols of Allah. So whoever makes Hajj to the House or performs Umrah — there is no blame upon him for walking between them. And whoever volunteers good — then indeed, Allah is Appreciative and Knowing.”', ref: 'Quran 2:158 · Sahih Muslim 1218' },
      scene: GUIDE_TAWAF.steps[5].scene },
    { t: '5. Halq or taqsir — the release', d: 'Shave the head (the fuller reward — three du\'as for the shavers) or shorten it all over (women: a fingertip\'s length). The ihram ends here. And the du\'a for the pilgrims on the way home, said for one another — the complete words below.', src: 'Sahih Muslim 1301 · Sahih Muslim 1344',
      dua: { ar: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', tr: 'Taqabbalallahu minna wa minkum', en: 'May Allah accept it from us and from you.', ref: 'the pilgrims\' du\'a for one another on the way home' },
      scene: GD.frame('<rect x="106" y="34" width="88" height="112" rx="44" fill="var(--accent-soft)" class="g-pulse"/>' +
        '<text x="150" y="92" text-anchor="middle" font-size="12" class="gd-ar" fill="var(--accent)">عُمْرَةٌ مَبْرُورَة</text>' +
        '<text x="150" y="120" text-anchor="middle" font-size="9" fill="var(--muted)">the umrah — accepted and complete</text>') }
  ]
};

const GUIDES = [GUIDE_WUDU, GUIDE_GHUSL, GUIDE_TAWAF, GUIDE_HAJJ, GUIDE_UMRAH];

/* ---------------- the renderer (V31: simple) ---------------- */
let gdState = { open: null, step: 0 };
function guidesInit() {
  const wrap = document.getElementById('guides-body');
  if (!wrap) return;
  const build = () => {
    if (!gdState.open) {
      wrap.innerHTML =
        '<div class="x-hero"><h3>Guides — step by step</h3><p>Wudu, ghusl, tawaf, Hajj and Umrah — one station at a time, every step carrying its evidence. Tap through the steps at your own pace.</p></div>' +
        '<div class="more-grid">' + GUIDES.map(g =>
          '<button type="button" class="more-tile" data-gd="' + g.id + '" style="align-items:flex-start">' +
            '<span class="mt-ic">' + (ICONS[g.icon] || ICONS.book) + '</span>' +
            '<span class="mt-t">' + g.t + '</span>' +
            '<span class="mt-s">' + g.steps.length + ' steps · ' + (g.id === 'wudu' ? 'the daily purification' : g.id === 'ghusl' ? 'the complete bath' : g.id === 'tawaf' ? 'the seven rounds' : g.id === 'hajj' ? 'station by station' : 'the lesser visit') + '</span>' +
            '<span class="lib-ar" dir="rtl">' + g.ar + '</span>' +
          '</button>').join('') + '</div>';
      wrap.querySelectorAll('[data-gd]').forEach(b => {
        b.onclick = () => { gdState.open = b.dataset.gd; gdState.step = 0; build(); };
      });
    } else {
      const g = GUIDES.find(x => x.id === gdState.open);
      if (!g) { gdState.open = null; build(); return; }
      const st = g.steps[gdState.step] || g.steps[0];
      wrap.innerHTML =
        '<button type="button" class="dua-back" id="gd-back"><span data-icon="chevL"></span><b>All guides</b></button>' +
        '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">' + g.ar + '</div>' +
          '<div class="dua-pagehead-en">' + g.t + '</div><div class="dua-pagehead-bio">' + g.intro + '</div></div>' +
        '<div class="gd-stepbar">' +
          '<button type="button" class="gd-ctl" id="gd-prev" aria-label="Previous step"><span data-icon="chevL"></span></button>' +
          '<div class="gd-count"><b>' + (gdState.step + 1) + '</b> / ' + g.steps.length + '</div>' +
          '<button type="button" class="gd-ctl" id="gd-next" aria-label="Next step"><span data-icon="chevL" style="transform:rotate(180deg)"></span></button>' +
        '</div>' +
        '<div class="gd-progress">' + g.steps.map((s, i) => '<i class="' + (i === gdState.step ? 'on' : (i < gdState.step ? 'done' : '')) + '"></i>').join('') + '</div>' +
        '<div class="x-card gd-stepcard">' +
          '<h4>' + st.t + '</h4>' +
          '<p class="x-note">' + st.d + '</p>' +
          /* V33 (user report: "in guides you again gave incomplete duas —
             never give incomplete duas anywhere"): every step that
             carries a dua now shows it COMPLETE — the full Arabic, its
             transliteration and its meaning, in a proper dua block. No
             ellipses, no cut quotes, ever. */
          (st.dua ?
            '<div class="gd-dua">' +
              '<div class="gd-dua-ar" dir="rtl">' + st.dua.ar + '</div>' +
              (st.dua.tr ? '<div class="gd-dua-tr">' + esc(st.dua.tr) + '</div>' : '') +
              (st.dua.en ? '<div class="gd-dua-en">' + esc(st.dua.en) + '</div>' : '') +
              (st.dua.ref ? '<div class="dua-fp-ref"><span data-icon="doc"></span>' + esc(st.dua.ref) + '</div>' : '') +
            '</div>' : '') +
          '<div class="dua-fp-ref"><span data-icon="doc"></span>' + st.src + '</div>' +
        '</div>' +
        '<div class="dua-fp-ref" style="justify-content:center;margin-top:4px"><span data-icon="doc"></span>' + g.src + '</div>';
      const bk = document.getElementById('gd-back');
      if (bk) bk.onclick = () => { gdState.open = null; gdState.step = 0; build(); };
      const pv = document.getElementById('gd-prev');
      if (pv) pv.onclick = () => { gdState.step = (gdState.step - 1 + g.steps.length) % g.steps.length; build(); };
      const nx = document.getElementById('gd-next');
      if (nx) nx.onclick = () => { gdState.step = (gdState.step + 1) % g.steps.length; build(); };
    }
    try { applyIcons(); } catch (e) {}
  };
  build();
}
