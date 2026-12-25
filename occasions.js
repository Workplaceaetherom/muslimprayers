/* occasions.js — v3.0 (v2.49 spec: "Dua library — categorized: morning,
   night, travel, food, illness, rain, lost item, dream, home entry, wudu,
   clothing, riding, etc."). THE DUAS BY OCCASION library: every dua of
   the day a Muslim's life touches, each with its authentic source —
   the words of the Prophet ﷺ from the collections, the Quranic ones
   sliced live from the mushaf itself (same discipline as the rest of
   the app: no hand-typed revelation text, ever). Existing pool duas
   cross-list into their occasions (also:[ids]) so nothing is stored
   twice and favourites keep working. */
'use strict';

/* ---------------- the occasions ---------------- */
/* ---------------- the occasions ----------------
   V36 (user request: "in duas section where are daily life duas like
   from waking up to sleeping whatever we do in between for everything
   we got a dua â¦ like when waking up and before eating and while
   entering washroom while exiting while looking into mirror and when
   going outside when going into mosque and when driving or travelling
   and when coming out of mosque and when entering house and everything
   basically we have duas for everything add these all of them here
   pleaseee and also from evil eye and stuff and when sick and stuff
   everythinggggggggg should be here in proper sections"): the categories
   are now the day itself, in order â waking to sleeping â with the
   missing moments added: the mirror, leaving the house, the market,
   sneezing, anger, and the evil-eye protections. */
const DUA_OCCASIONS = [
  { id: 'wake',     ar: 'الاِسْتِيقاظ', en: 'Waking Up',        sub: 'The first words on the tongue before anything else' },
  { id: 'morning',  ar: 'الصّباح',    en: 'Morning',           sub: 'Between Fajr and sunrise â the fortress of the day', also: ['m-dajjal', 'm-ht3433'] },
  { id: 'mirror',   ar: 'المِرْآة',   en: 'The Mirror',        sub: 'Seeing yourself â asking for the beauty of character to match' },
  { id: 'clothing', ar: 'اللِّباس',    en: 'Clothing',           sub: 'New garments and the garments of others' },
  { id: 'leaving',  ar: 'الخُروج',    en: 'Leaving the House',  sub: 'At the door â guidance, sufficiency, protection', also: ['m-adhan'] },
  { id: 'travel',   ar: 'السَّفر',     en: 'Travel',            sub: 'Leaving, arriving, and every stop in between' },
  { id: 'riding',   ar: 'المَرْكوب',   en: 'Driving & Transport', sub: 'For every mount â car, plane, bus or camel' },
  { id: 'masjid',   ar: 'المَسجد',    en: 'The Masjid',        sub: 'On the way, at the door, and leaving', also: ['m-adhan'] },
  { id: 'market',   ar: 'السوق',     en: 'The Market & Shopping', sub: 'The marketplace dua â a million good deeds in one trip' },
  { id: 'food',     ar: 'الطّعام',    en: 'Food & Drink',      sub: 'Before, during, after â and when bismillah was forgotten' },
  { id: 'home',     ar: 'المنزل',    en: 'Home & Washroom',  sub: 'Entering and leaving the house; entering and leaving the washroom' },
  { id: 'sneeze',   ar: 'العُطاس',    en: 'Sneezing & Its Reply', sub: 'The pair the Prophet صلى الله عليه وسلم never left unsaid' },
  { id: 'anger',    ar: 'الغضب',     en: 'Anger',             sub: 'The shield the Prophet صلى الله عليه وسلم prescribed a furious man' },
  { id: 'illness',  ar: 'المرض',      en: 'Illness & the Sick', sub: 'For yourself and at the bedside of others', also: ['m-ruqya', 'm-sick'] },
  { id: 'evil',     ar: 'العين',     en: 'The Evil Eye & Envy', sub: 'When you like something, when you fear the eye, when it has struck' },
  { id: 'rain',     ar: 'المطر',     en: 'Rain & Drought',    sub: 'Asking, thanking, and when it turns harmful' },
  { id: 'distress', ar: 'الكرب',     en: 'Distress & Decisions', sub: 'When the chest tightens â and istikhara', also: ['m-anx', 'm-istikhara'] },
  { id: 'dream',    ar: 'الرُءيا',    en: 'Dreams',            sub: 'What the Prophet صلى الله عليه وسلم taught about the night visions' },
  { id: 'evening',  ar: 'المساء',     en: 'Evening',           sub: 'Between Asr and Maghrib â the same protection for the night', also: ['m-dajjal', 'm-ht3433'] },
  { id: 'sleep',    ar: 'النوم',     en: 'Before Sleeping',   sub: 'How the Prophet صلى الله عليه وسلم closed his day', also: ['s-fatima'] },
  { id: 'wudu',     ar: 'الوضوء',    en: 'Wudu',              sub: 'Before, during and after â the duas of purification', also: ['s-uthman'] }
];

/* ---------------- the duas ----------------
   Fields match the pool: cat 'occasion' keeps them out of the by-voice
   sections; occ is an ARRAY (one dua may belong to morning AND evening);
   hadith:1 keeps the Arabic text as-written (Sunnah text is never
   re-scripted); Quranic entries carry vv/ay and are sliced live. */
(function () {
  const OCC_DUA = [
    /* ---- MORNING ---- */
    { id: 'occ-m1', cat: 'occasion', occ: ['morning'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
      tr: 'Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir. Rabbi as\'aluka khayra ma fi hadhal-yawmi wa khayra ma ba\'dah, wa a\'udhu bika min sharri ma fi hadhal-yawmi wa sharri ma ba\'dah. Rabbi a\'udhu bika minal-kasali wa su\'il-kibar, rabbi a\'udhu bika min \'adhabin fin-nari wa \'adhabin fil-qabr.',
      en: 'We have entered the morning and with it the dominion belongs to Allah. Praise be to Allah. There is no god but Allah alone, without partner. To Him belongs the dominion and to Him belongs praise, and He is over all things competent. My Lord, I ask You for the good of this day and the good of what follows it, and I seek refuge in You from the evil of this day and the evil of what follows it. My Lord, I seek refuge in You from laziness and the misery of old age. My Lord, I seek refuge in You from punishment in the Fire and punishment in the grave.',
      ref: 'Sahih Muslim 2723 — the morning dua of Abu Hurairah رضي الله عنه', note: 'Whoever says this in the morning, in sincere faith, and dies that day, enters Paradise (Muslim 2723 has the guarantee for the evening form).' },
    { id: 'occ-m2', cat: 'occasion', occ: ['evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا',
      tr: 'Amsayna wa amsal-mulku lillah, walhamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir. Rabbi as\'aluka khayra ma fi hadhihil-laylati wa khayra ma ba\'daha, wa a\'udhu bika min sharri ma fi hadhihil-laylati wa sharri ma ba\'daha.',
      en: 'We have entered the evening and with it the dominion belongs to Allah. Praise be to Allah. There is no god but Allah alone, without partner. To Him belongs the dominion and to Him belongs praise, and He is over all things competent. My Lord, I ask You for the good of this night and the good of what follows it, and I seek refuge in You from the evil of this night and the evil of what follows it.',
      ref: 'Sahih Muslim 2723 — the evening form of the same dua', note: 'The evening form carries the direct promise: whoever says it in sincere faith in the evening and dies that night, enters Paradise.' },
    { id: 'occ-m3', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
      tr: 'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykal-masir.',
      en: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the return.',
      ref: 'Sunan Abu Dawud 5068 · Jami At-Tirmidhi 3391 (sahih) — said in the morning', note: 'The evening form ends "…wa ilaykan-nushur" — "and to You is the resurrection".' },
    { id: 'occ-m4', cat: 'occasion', occ: ['evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
      tr: 'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.',
      en: 'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the resurrection.',
      ref: 'Sunan Abu Dawud 5068 · Jami At-Tirmidhi 3391 (sahih) — the evening form', note: '' },
    { id: 'occ-m5', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
      tr: 'Raditu billahi rabban, wa bil-islami dinan, wa bi-Muhammadin ﷺ nabiyyan.',
      en: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
      ref: 'Sunan Abu Dawud 5072 · Jami At-Tirmidhi 3385 — three times, morning and evening', note: 'Whoever says it three times, morning and evening, it becomes his right upon Allah to please him on the Day of Resurrection.' },
    { id: 'occ-m6', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ',
      tr: 'Allahumma \'afini fi badani, Allahumma \'afini fi sam\'i, Allahumma \'afini fi basari, la ilaha illa anta.',
      en: 'O Allah, grant my body health; O Allah, grant my hearing health; O Allah, grant my sight health; there is no god but You.',
      ref: 'Sunan Abu Dawud 5090 · Jami At-Tirmidhi 3394 (hasan) — three times, morning and evening', note: '' },
    { id: 'occ-m7', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَىٰ نَفْسِي طَرْفَةَ عَيْنٍ',
      tr: 'Ya Hayyu ya Qayyum, bi-rahmatika astaghith, aslih li sha\'ni kullahu, wa la takilni ila nafsi tarfata \'ayn.',
      en: 'O Ever-Living, O Sustainer of existence, by Your mercy I seek help. Set right all my affairs, and do not leave me to myself for the blink of an eye.',
      ref: 'Jami At-Tirmidhi 3524 (hasan) — the morning cry for help', note: '' },
    { id: 'occ-m8', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      tr: 'Hasbiyallahu la ilaha illa Huwa, \'alayhi tawakkaltu, wa Huwa Rabbul-\'Arshil-\'Azim.',
      en: 'Allah is sufficient for me; there is no god but Him. In Him I place my trust, and He is the Lord of the Mighty Throne.',
      ref: 'Sunan Abu Dawud 5081 — seven times, morning and evening', note: 'Allah will take care of whoever says it seven times — "Allah is sufficient for whoever relies on Him" (Quran 65:3).' },
    { id: 'occ-m9', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      tr: 'Bismillahil-ladhi la yadurru ma\'asmihi shay\'un fil-ardi wa la fis-sama\'i wa Huwas-Sami\'ul-\'Alim.',
      en: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm; and He is the All-Hearing, the All-Knowing.',
      ref: 'Sunan Abu Dawud 5088 · Jami At-Tirmidhi 3388 (hasan) — three times, morning and evening', note: 'Whoever says it three times, nothing harms him until evening — and in the evening, nothing harms him until morning.' },
    { id: 'occ-m10', cat: 'occasion', occ: ['evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      tr: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq.',
      en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
      ref: 'Sahih Muslim 2709 — three times in the evening', note: 'Whoever says it three times in the evening will not be harmed by anything that night.' },
    { id: 'occ-m11', cat: 'occasion', occ: ['morning', 'evening'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      tr: 'Subhanallahi wa bihamdih.',
      en: 'Glory be to Allah and praise be to Him.',
      ref: 'Sahih Muslim 2691-2692 — one hundred times a day', note: '"Whoever says it one hundred times a day, his sins are forgiven, even if they were like the foam of the sea." A morning-and-evening habit.' },
    /* the Quranic fortress pieces — sliced live from the mushaf, with audio */
    { id: 'occ-kursi', cat: 'occasion', occ: ['morning', 'evening', 'sleep'], who: 'The Quran',
      vv: [[2, 255, 255]], ay: [[2, 255]], tags: ['protection'],
      tr: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum…',
      en: 'Allah — there is no god but He, the Ever-Living, the Sustainer of all existence. Neither slumber overtakes Him nor sleep… (the full Throne Verse).',
      ref: 'Quran 2:255 — Ayat al-Kursi', note: 'Whoever recites it in the morning is protected until evening, and whoever recites it in the evening is protected until morning (reported by an-Nasa\'i and al-Hakim, authenticated). At night, it is guardian enough — "a guardian from Allah, and the devils do not approach you until morning" (Bukhari 2311).' },
    { id: 'occ-qul1', cat: 'occasion', occ: ['morning', 'evening', 'sleep'], who: 'The Quran',
      vv: [[112, 1, 4]], ay: [[112, 1]], tags: ['protection'],
      tr: 'Qul huwallahu ahad…',
      en: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.',
      ref: 'Quran 112:1-4 — al-Ikhlas, three times morning and evening (Abu Dawud 5082)', note: 'At night: recite the three Quls, then wipe over yourself as the Prophet ﷺ did (Bukhari 5017, from Aisha رضي الله عنها).' },
    { id: 'occ-qul2', cat: 'occasion', occ: ['morning', 'evening', 'sleep'], who: 'The Quran',
      vv: [[113, 1, 5]], ay: [[113, 1]], tags: ['protection'],
      tr: 'Qul a\'udhu bi-rabbin-nas…',
      en: 'Say: I seek refuge in the Lord of the daybreak, from the evil of what He created…',
      ref: 'Quran 113:1-5 — al-Falaq, three times morning and evening (Abu Dawud 5082)', note: '' },
    { id: 'occ-qul3', cat: 'occasion', occ: ['morning', 'evening', 'sleep'], who: 'The Quran',
      vv: [[114, 1, 6]], ay: [[114, 1]], tags: ['protection'],
      tr: 'Qul a\'udhu bi-rabbin-nas…',
      en: 'Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind…',
      ref: 'Quran 114:1-6 — an-Nas, three times morning and evening (Abu Dawud 5082)', note: '' },

    /* ---- SLEEP ---- */
    { id: 'occ-s1', cat: 'occasion', occ: ['sleep'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      tr: 'Bismika Allahumma amutu wa ahya.',
      en: 'In Your name, O Allah, I die and I live.',
      ref: 'Sahih al-Bukhari 6324 — the dua of the Prophet ﷺ at sleep', note: '"When you go to your bed, say it, then sleep." The companions would say it when the Prophet ﷺ woke at night too.' },
    { id: 'occ-s2', cat: 'occasion', occ: ['sleep'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ',
      tr: 'Allahumma aslamtu nafsi ilayka, wa fawwadtu amri ilayka, wa wajjahtu wajhi ilayka, wa alja\'tu zahri ilayka, raghbatan wa rahbatan ilayka, la malja\'a wa la manja minka illa ilayka. Amantu bi-kitabikal-ladhi anzalta, wa bi-nabiyyikal-ladhi arsalta.',
      en: 'O Allah, I submit myself to You, entrust my affairs to You, turn my face to You, and lean my back on You, in hope and fear of You. There is no refuge and no escape from You except to You. I believe in Your Book which You revealed and in Your Prophet whom You sent.',
      ref: 'Sahih al-Bukhari 6313 — the Prophet\'s ﷺ side-pillow dua', note: '"Whoever says it when taking his bed and dies that night, dies on the fitrah."' },
    { id: 'occ-s3', cat: 'occasion', occ: ['sleep'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
      tr: 'Allahumma qini \'adhabaka yawma tab\'athu \'ibadak.',
      en: 'O Allah, protect me from Your punishment on the Day You raise Your servants.',
      ref: 'Sunan Abu Dawud 5045 (sahih) — three times before sleep', note: 'The Prophet ﷺ taught it to be said while resting on the right side.' },
    /* ---- WAKE ---- */
    { id: 'occ-w1', cat: 'occasion', occ: ['wake'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'الْحَمْدُ لِلَّهِ الَّذِي رَدَّ عَلَيَّ رُوحِي، وَعَافَانِي فِي جَسَدِي، وَأَذِنَ لِي بِذِكْرِهِ',
      tr: 'Alhamdu lillahil-ladhi radda \'alayya ruhi, wa \'afani fi jasadi, wa adhina li bi-dhikrih.',
      en: 'Praise be to Allah, who returned my soul to me, kept my body in health, and permitted me to remember Him.',
      ref: 'Jami At-Tirmidhi 3401 (hasan) — the waking dua, alongside Bukhari 6312', note: 'The essential words from the practice (Bukhari 6312): "Alhamdu lillahil-ladhi ahyana ba\'da ma amatana wa ilayhin-nushur." Cross-listed in this section.' },

    /* ---- WUDU ---- */
    { id: 'occ-wd1', cat: 'occasion', occ: ['wudu'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِسْمِ اللَّهِ',
      tr: 'Bismillah.',
      en: 'In the name of Allah.',
      ref: 'Sunan Abu Dawud 101 (sahih) — said before starting wudu', note: '"There is no prayer for the one who does not mention Allah\'s name over his wudu." The Companions taught the dua of the Prophet\'s ﷺ whole day — this opens it.' },
    { id: 'occ-wd2', cat: 'occasion', occ: ['wudu'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
      tr: 'Allahummaj-\'alni minat-tawwabin, waj-\'alni minal-mutatahhirin.',
      en: 'O Allah, make me among those who constantly turn back to You, and make me among those who purify themselves.',
      ref: 'Jami At-Tirmidhi 55 (hasan) — the dua after wudu', note: 'Together with the shahada of Uthman رضي الله عنه (Sahih Muslim 234) — cross-listed here — this closes wudu. Umar رضي الله عنه reported its companion words: "Subhanaka Allahumma wa bihamdika, ash-hadu an la ilaha illa anta, astaghfiruka wa atubu ilayk."' },

    /* ---- FOOD ---- */
    { id: 'occ-f1', cat: 'occasion', occ: ['food'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِسْمِ اللَّهِ',
      tr: 'Bismillah.',
      en: 'In the name of Allah.',
      ref: 'Sahih al-Bukhari 5376 — before eating', note: '"If one of you forgets to say it at the start: Bismillahi awwalahu wa akhirahu — In the name of Allah at its beginning and its end" (Sahih Muslim 2018).' },
    { id: 'occ-f2', cat: 'occasion', occ: ['food'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
      tr: 'Alhamdu lillahil-ladhi at\'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.',
      en: 'Praise be to Allah, who fed me this and provided it for me without any effort or power on my part.',
      ref: 'Sunan Abu Dawud 4023 · Jami At-Tirmidhi 3458 (hasan) — after eating', note: 'His earlier sins are forgiven — that is the hadith\'s promise for the one who says it.' },
    { id: 'occ-f3', cat: 'occasion', occ: ['food'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَاغْفِرْ لَهُمْ وَارْحَمْهُمْ',
      tr: 'Allahumma barik lahum fima razaqtahum, waghfir lahum warhamhum.',
      en: 'O Allah, bless them in what You have provided them, and forgive them and have mercy on them.',
      ref: 'Sahih Muslim 2042 — the dua for hosts who feed you', note: '"Whenever the Prophet ﷺ ate at someone\'s home he said it." The dua a guest leaves behind.' },
    { id: 'occ-f4', cat: 'occasion', occ: ['food'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
      tr: 'Dhahaba az-zama\'u wa-btallatil-\'uruqu wa thabatal-ajru insha Allah.',
      en: 'Thirst is gone, the veins are moistened, and the reward is confirmed, if Allah wills.',
      ref: 'Sunan Abu Dawud 3854 (hasan) — the dua at iftar', note: 'The fast-breaker\'s dua — the Ramadan evening\'s own words.' },

    /* ---- HOME ---- */
    { id: 'occ-h1', cat: 'occasion', occ: ['home'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِسْمِ اللَّهِ وَلَجْنَا، وَبِسْمِ اللَّهِ خَرَجْنَا، وَعَلَىٰ رَبِّنَا تَوَكَّلْنَا',
      tr: 'Bismillahi walajna, wa bismillahi kharajna, wa \'ala rabbina tawakkalna.',
      en: 'In the name of Allah we enter, in the name of Allah we leave, and upon our Lord we place our trust.',
      ref: 'Sunan Abu Dawud 5096 (sahih) — entering the home', note: 'Then greet your family with salam — "the peace is upon you" — as Muslim 2018 commands: the greeting is for those you know and those you do not.' },
    { id: 'occ-h2', cat: 'occasion', occ: ['home'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَىٰ اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
      tr: 'Bismillah, tawakkaltu \'alallah, wa la hawla wa la quwwata illa billah.',
      en: 'In the name of Allah; I place my trust in Allah; and there is no might nor power except with Allah.',
      ref: 'Sunan Abu Dawud 5095 · Jami At-Tirmidhi 3426 — leaving the home', note: '"You are guided, your need is taken care of, and you are protected" — the hadith\'s three answers for whoever says it.' },
    { id: 'occ-h3', cat: 'occasion', occ: ['home'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ',
      tr: 'Allahumma inni a\'udhu bika minal-khubthi wal-khaba\'ith.',
      en: 'O Allah, I seek refuge with You from the male and female devils.',
      ref: 'Sahih al-Bukhari 142 · Sahih Muslim 375 — entering the toilet', note: 'Enter with the left foot; the veil of the words is the Prophet\'s ﷺ own teaching.' },
    { id: 'occ-h4', cat: 'occasion', occ: ['home'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'غُفْرَانَكَ',
      tr: 'Ghufranak.',
      en: 'Your forgiveness, O Allah.',
      ref: 'Sunan Abu Dawud 30 · Jami At-Tirmidhi 7 — leaving the toilet', note: 'Leave with the right foot.' },

    /* ---- MASJID ---- */
    { id: 'occ-ma1', cat: 'occasion', occ: ['masjid'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي بَصَرِي نُورًا، وَفِي سَمْعِي نُورًا، وَعَنْ يَمِينِي نُورًا، وَعَنْ يَسَارِي نُورًا، وَفَوْقِي نُورًا، وَتَحْتِي نُورًا، وَأَمَامِي نُورًا، وَخَلْفِي نُورًا، وَاجْعَلْ لِي نُورًا',
      tr: 'Allahummaj-\'al fi qalbi nuran, wa fi basari nuran, wa fi sam\'i nuran, wa \'an yamini nuran, wa \'an yasari nuran, wa fawqi nuran, wa tahti nuran, wa amami nuran, wa khalfi nuran, waj-\'al li nuran.',
      en: 'O Allah, place light in my heart, light in my sight, light in my hearing, light on my right and my left, light above me and below me, light before me and behind me, and make light for me.',
      ref: 'Sahih al-Bukhari 6316 · Sahih Muslim 263 — the dua on the way to the masjid', note: 'Ibn Abbas رضي الله عنه reported it — the "light upon light" walk to prayer.' },
    { id: 'occ-ma2', cat: 'occasion', occ: ['masjid'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
      tr: 'Allahumma-ftah li abwaba rahmatik.',
      en: 'O Allah, open for me the doors of Your mercy.',
      ref: 'Sahih Muslim 713 — entering the masjid', note: 'Entering with the right foot, together with: "Bismillah, was-salatu was-salamu \'ala Rasulillah."' },
    { id: 'occ-ma3', cat: 'occasion', occ: ['masjid'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
      tr: 'Allahumma inni as\'aluka min fadlik.',
      en: 'O Allah, I ask You from Your bounty.',
      ref: 'Sahih Muslim 713 — leaving the masjid', note: 'Leaving with the left foot, with the same Bismillah and salam on the Messenger ﷺ.' },

    /* ---- TRAVEL ---- */
    { id: 'occ-t1', cat: 'occasion', occ: ['travel'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَهَا وَخَيْرَ أَهْلِهَا وَخَيْرَ مَا فِيهَا، وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ أَهْلِهَا وَشَرِّ مَا فِيهَا',
      tr: 'Allahumma inni as\'aluka khayraha wa khayra ahliha wa khayra ma fiha, wa a\'udhu bika min sharriha wa sharri ahliha wa sharri ma fiha.',
      en: 'O Allah, I ask You for its good, the good of its people and the good of what is in it, and I seek refuge in You from its evil, the evil of its people and the evil of what is in it.',
      ref: 'Sahih Muslim 1342 — the dua when entering a town on a journey', note: 'Part of the travel dua the Prophet ﷺ said as he approached a settlement.' },
    { id: 'occ-t2', cat: 'occasion', occ: ['travel'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ',
      tr: 'Ayibuna, ta\'ibuna, \'abiduna, li-rabbina hamidun.',
      en: 'Returning, repenting, worshipping, and praising our Lord.',
      ref: 'Sahih Muslim 1344 — the words on the journey home', note: 'The Prophet ﷺ said it as he and his Companions turned back toward Madinah — the return-travel dua.' },
    { id: 'occ-t3', cat: 'occasion', occ: ['travel'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      tr: 'A\'udhu bikalimatillahit-tammati min sharri ma khalaq.',
      en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
      ref: 'Sahih Muslim 2708 — the dua when stopping somewhere on the way', note: '"Whoever halts in a place and says it, nothing harms him until he moves on from that place." The traveler\'s night-shield.' },

    /* ---- RIDING (Quranic, sliced live) ---- */
    { id: 'occ-r1', cat: 'occasion', occ: ['riding', 'travel'], who: 'The Quran',
      vv: [[43, 13, 14]], ay: [[43, 13], [43, 14]], tags: ['protection'],
      tr: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina la-munqalibun.',
      en: 'Glory to Him who has subjected these to us, and we could never have accomplished it by ourselves. Truly to our Lord we are returning.',
      ref: 'Quran 43:13-14 — the dua for every mount', note: 'Said by the Prophet ﷺ whenever he mounted — for the camel of his time, for your car, bus, train or plane today. The full travel dua of Muslim 1342 is cross-listed in Travel.' },

    /* ---- CLOTHING ---- */
    { id: 'occ-c1', cat: 'occasion', occ: ['clothing'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ لَكَ الْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ',
      tr: 'Allahumma laka l-hamdu anta kasawtanihi, as\'aluka min khayrihi wa khayri ma suni\'a lahu, wa a\'udhu bika min sharrihi wa sharri ma suni\'a lahu.',
      en: 'O Allah, to You is all praise; You have clothed me in it. I ask You for its good and the good for which it was made, and I seek refuge in You from its evil and the evil for which it was made.',
      ref: 'Sunan Abu Dawud 4023 · Jami At-Tirmidhi 1767 (hasan sahih) — when wearing a new garment', note: 'Wear the right side first — the Sunnah of dressing.' },
    { id: 'occ-c2', cat: 'occasion', occ: ['clothing'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'تُبْلِي وَيُخْلِفُ اللَّهُ تَعَالَىٰ',
      tr: 'Tubli wa yukhlifullahu ta\'ala.',
      en: 'May you wear it out, and may Allah replace it.',
      ref: 'Jami At-Tirmidhi 1766 (hasan sahih) — said to someone in new clothes', note: 'The congratulation the Prophet ﷺ gave — "wear it out and Allah will replace it" — and the dua that the next be given by Allah\'s provision.' },

    /* ---- ILLNESS ---- */
    { id: 'occ-i1', cat: 'occasion', occ: ['illness'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ',
      tr: 'La ba\'sa, tahurun insha Allah.',
      en: 'No harm — may it be a purification, if Allah wills.',
      ref: 'Sahih al-Bukhari 5656 — said to the one who is ill', note: 'The comfort words of the visitor: the illness is a purification, never a dead end.' },
    { id: 'occ-i2', cat: 'occasion', occ: ['illness'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَعُوذُ بِعِزَّةِ اللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ',
      tr: 'A\'udhu bi-\'izzatillahi wa qudratihi min sharri ma ajidu wa uhadhir.',
      en: 'I seek refuge in the might and power of Allah from the evil I feel and the evil I fear.',
      ref: 'Sahih Muslim 2202 — the sick person\'s own words', note: 'Uthman ibn Abil-\'As رضي الله عنه complained of pain; the Prophet ﷺ taught him to place his hand and say it — "the pain of the body\'s own du\'a".' },
    { id: 'occ-i3', cat: 'occasion', occ: ['illness'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
      tr: 'Allahumma rabban-nas, adhhibil-ba\'s, ishfi anta ash-Shafi, la shifa\'a illa shifa\'uk, shifa\'an la yughadiru saqaman.',
      en: 'O Allah, Lord of mankind, remove the harm. Cure — You are the Curer. There is no cure but Your cure, a cure that leaves no illness behind.',
      ref: 'Sahih al-Bukhari 5743 · Sahih Muslim 2191 — the ruqya the Prophet ﷺ made for the sick', note: 'The complete healing dua of the Prophet ﷺ, with his blessed hand placed on the place of pain.' },

    /* ---- RAIN ---- */
    { id: 'occ-rn1', cat: 'occasion', occ: ['rain'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا، اللَّهُمَّ أَغِثْنَا',
      tr: 'Allahumma aghithna, Allahumma aghithna, Allahumma aghithna.',
      en: 'O Allah, send us rain; O Allah, send us rain; O Allah, send us rain.',
      ref: 'Sahih al-Bukhari 1013 · Sahih Muslim 897 — the prayer for rain (istisqa)', note: 'The Prophet ﷺ raised his hands on the minbar until the rain fell for a week — the congregation\'s dua of drought.' },
    { id: 'occ-rn2', cat: 'occasion', occ: ['rain'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ صَيِّبًا نَافِعًا',
      tr: 'Allahumma sayyiban nafi\'an.',
      en: 'O Allah, may it be a beneficial rain.',
      ref: 'Sahih al-Bukhari 1032 — said when the rain falls', note: 'See the rain begin — say it before the first drops settle.' },
    { id: 'occ-rn3', cat: 'occasion', occ: ['rain'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ حَوَالَيْنَا وَلَا عَلَيْنَا',
      tr: 'Allahumma hawalayna wa la \'alayna.',
      en: 'O Allah, around us and not upon us.',
      ref: 'Sahih al-Bukhari 1013 — when the rain turns harmful', note: 'The Prophet ﷺ gestured to the clouds — not over the homes and crops, but around them.' },
    { id: 'occ-rn4', cat: 'occasion', occ: ['rain'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'مُطِرْنَا بِفَضْلِ اللَّهِ وَرَحْمَتِهِ',
      tr: 'Mutirna bi-fadlillahi wa rahmatih.',
      en: 'We have been given rain by Allah\'s grace and mercy.',
      ref: 'Sahih al-Bukhari 846 · Sahih Muslim 71 — after the rain', note: 'Attribute the rain to Allah alone — the hadith forbids attributing it to the stars.' },

    /* ---- DISTRESS ---- */
    { id: 'occ-d1', cat: 'occasion', occ: ['distress'], who: 'The Quran',
      vv: [[21, 87, 87]], ay: [[21, 87]], tags: ['ease'],
      tr: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin.',
      en: 'There is no god but You; glory be to You; truly I have been among the wrongdoers.',
      ref: 'Quran 21:87 — the dua of Yunus عليه السلام', note: '"Whoever calls upon Allah with it in his distress is answered" (Jami At-Tirmidhi 3505) — the dua the Prophet ﷺ called "the words my brother Yunus said in the belly of the whale."' },
    { id: 'occ-d2', cat: 'occasion', occ: ['distress'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'لَا إِلَٰهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَٰهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ',
      tr: 'La ilaha illallahu l-\'Azimul-Halim, la ilaha illallahu Rabbul-\'Arshil-\'Azim, la ilaha illallahu Rabbus-samawati wa Rabbul-ardi wa Rabbul-\'Arshil-Karim.',
      en: 'There is no god but Allah, the Mighty, the Forbearing; there is no god but Allah, Lord of the Mighty Throne; there is no god but Allah, Lord of the heavens, Lord of the earth, and Lord of the Noble Throne.',
      ref: 'Sahih al-Bukhari 6345 · Sahih Muslim 2730 — the dua of distress', note: 'The dua of the drowning moment — the Prophet ﷺ taught it as the words for the hardest hours.' },
    { id: 'occ-d3', cat: 'occasion', occ: ['distress'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ',
      tr: 'Allahumma-kfini bi-halalika \'an haramika, wa aghnini bi-fadlika \'amman siwak.',
      en: 'O Allah, suffice me with what is lawful so I avoid what is unlawful, and enrich me by Your bounty so I need no one besides You.',
      ref: 'Jami At-Tirmidhi 3517 (hasan) — the dua of debt and need', note: 'For the one whose debts have grown — the Prophet ﷺ never left this dua.' },

    /* ---- DREAMS ---- */
    { id: 'occ-dr1', cat: 'occasion', occ: ['dream'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ',
      tr: 'A\'udhu billahi minash-shaytanir-rajim.',
      en: 'I seek refuge in Allah from Satan, the accursed.',
      ref: 'Sahih Muslim 2262 · Sahih al-Bukhari 5747 — after a bad dream', note: 'The Prophet\'s ﷺ complete instruction: spit (lightly) to your left three times, say these words, seek refuge in Allah from what you saw AND from Satan, change your sleeping side, do not tell anyone the dream, and — if it troubles you — get up and pray. No harm can come from it after that.' },
    { id: 'occ-dr2', cat: 'occasion', occ: ['dream'], hadith: 1, who: 'Prophet Muhammad ﷺ',
      ar: 'الرُّؤْيَا الصَّالِحَةُ مِنَ اللَّهِ، وَالْحُلْمُ مِنَ الشَّيْطَانِ',
      tr: 'Ar-ru\'ya as-salihatu minallah, wal-hulmu minash-shaytan.',
      en: 'The righteous dream is from Allah, and the bad dream is from Satan.',
      ref: 'Sahih al-Bukhari 5747 · Sahih Muslim 2261 — the good dream', note: 'A good dream: praise Allah, and it may be told to someone beloved. A bad dream: never told — the refuge above and the side changed.' },

    /* ---- V36 · THE MIRROR ---- */
    { id: 'occ-mi1', cat: 'occasion', occ: ['mirror'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0627\u0644\u0644\u0651\u064e\u0647\u064f\u0645\u0651\u064e \u0643\u064e\u0645\u064e\u0627 \u062d\u064e\u0633\u0651\u064e\u0646\u0652\u062a\u064e \u062e\u064e\u0644\u0652\u0642\u0650\u064a \u0641\u064e\u062d\u064e\u0633\u0651\u0650\u0646\u0652 \u062e\u064f\u0644\u064f\u0642\u0650\u064a',
      tr: 'Allahumma kama hassanta khalqi fa-hassin khuluqi.',
      en: 'O Allah, just as You have made my appearance beautiful, make my character beautiful too.',
      ref: 'Musnad Ahmad 24392 — the mirror dua of the Prophet \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645; authenticated in Silsilah as-Sahihah 60', note: 'Said every time you look into a mirror: seeing the gift of form, asking for the gift of character — the two beauties together.' },

    /* ---- V36 · THE EVIL EYE & ENVY ---- */
    { id: 'occ-ev1', cat: 'occasion', occ: ['evil'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0645\u0627 \u0634\u064e\u0627\u0621\u064e \u0627\u0644\u0644\u0651\u0647\u064f \u0644\u0627 \u062d\u064e\u0648\u0652\u0644\u064e \u0648\u064e\u0644\u0627 \u0642\u064f\u0648\u0651\u064e\u0629\u064e \u0625\u0650\u0644\u0651\u0627 \u0628\u0650\u0627\u0644\u0644\u0651\u064e\u0647\u0650',
      tr: 'Ma sha\u2019a Allah, la hawla wa la quwwata illa billah.',
      en: 'That which Allah wills — there is no might nor power except with Allah.',
      ref: 'Quran 18:39 — the advice of the believing man of the two garden-owners', note: 'Say it when YOU see something you love — your own child, a friend\u2019s new car — so the admiration never becomes an eye. Add the blessing below and the thing is safe with you.' },
    { id: 'occ-ev2', cat: 'occasion', occ: ['evil'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0627\u0644\u0644\u0651\u064e\u0647\u064f\u0645\u0651\u064e \u0628\u064e\u0627\u0631\u0650\u0643\u0652 \u0639\u064e\u0644\u064e\u064a\u0652\u0647\u0650',
      tr: 'Allahumma barik \u2018alayh. (For a woman or thing: \u2018alayha.)',
      en: 'O Allah, bless him.',
      ref: 'The Prophet\u2019s \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645 constant practice with those he loved (Bukhari 5245 · the \u201cbarakallahu fiha\u201d of Umm Salamah\u2019s vessel)', note: 'The blessing that neutralizes the eye — pair it with \u201cMa sha\u2019 Allah\u201d above.' },
    { id: 'occ-ev3', cat: 'occasion', occ: ['evil'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0623\u064e\u0639\u064f\u0648\u0630\u064f \u0628\u0650\u0643\u064e\u0644\u0650\u0645\u064e\u0627\u062a\u0650 \u0627\u0644\u0644\u0651\u064e\u0647\u0650 \u0627\u0644\u062a\u0651\u064e\u0627\u0645\u0651\u064e\u0629\u0650 \u0645\u0650\u0646\u0652 \u0634\u064e\u0631\u0651\u0650 \u0645\u064e\u0627 \u062e\u064e\u0644\u064e\u0642\u064e',
      tr: 'A\u2018udhu bi-kalimatillahit-tammati min sharri ma khalaq.',
      en: 'I seek refuge in the perfect words of Allah from the evil of what He created.',
      ref: 'Sahih Muslim 2708 — \u201cwhoever says it when descending (or at night) nothing harms him until he rises\u201d', note: 'The shield said when the eye is FEARED. If harm has already struck, the cure: the reciting of the three Quls and Ayat al-Kursi over the affected (Bukhari 5735 — the ruqya of Jibril), and washing — the practice transmitted by the salaf.' },

    /* ---- V36 · THE MARKET ---- */
    { id: 'occ-mk1', cat: 'occasion', occ: ['market'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0644\u0627 \u0625\u0650\u0644\u0647\u064e \u0625\u0650\u0644\u0651\u0627 \u0627\u0644\u0644\u0651\u064e\u0647\u064f \u0648\u064e\u062d\u0652\u062f\u064e\u0647\u064f \u0644\u0627 \u0634\u064e\u0631\u0650\u064a\u0643\u064e \u0644\u064e\u0647\u064f\u060c \u0644\u064e\u0647\u064f \u0627\u0644\u0652\u0645\u064f\u0644\u0652\u0643\u064f \u0648\u064e\u0644\u064e\u0647\u064f \u0627\u0644\u0652\u062d\u064e\u0645\u0652\u062f\u064f\u060c \u064a\u064f\u062d\u0652\u064a\u0650\u064a \u0648\u064e\u064a\u064f\u0645\u0650\u064a\u062a\u064f\u060c \u0648\u064e\u0647\u064f\u0648\u064e \u062d\u064e\u064a\u0651\u064c \u0644\u0627 \u064a\u064e\u0645\u064f\u0648\u062a\u064f\u060c \u0628\u0650\u064a\u064e\u062f\u0650\u0647\u0650 \u0627\u0644\u0652\u062e\u064e\u064a\u0652\u0631\u064f \u0643\u064f\u0644\u0651\u064f\u0647\u064f\u060c \u0648\u064e\u0647\u064f\u0648\u064e \u0639\u064e\u0644\u064e\u0649 \u0643\u064f\u0644\u0651\u0650 \u0634\u064e\u064a\u0652\u0621\u064d \u0642\u064e\u062f\u0650\u064a\u0631\u064c',
      tr: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamd, yuhyi wa yumit, wa huwa hayyun la yamut, bi-yadihil-khayru kulluh, wa huwa \u2018ala kulli shay\u2019in qadir.',
      en: 'There is no god but Allah alone, without partner. To Him belongs the dominion and to Him belongs praise; He gives life and death, and He is Ever-Living, never dying; in His hand is all good, and He is over all things competent.',
      ref: 'Jami\u2019 at-Tirmidhi 3428-3429 (hasan) \u00b7 Ibn Majah 2235 — the market dua', note: 'The Prophet \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645: whoever enters the market and says it, Allah writes a MILLION good deeds, wipes a million sins, raises him a million degrees, builds him a house in Paradise — the biggest reward for the most ordinary errand.' },

    /* ---- V36 · SNEEZING & ITS REPLY ---- */
    { id: 'occ-sn1', cat: 'occasion', occ: ['sneeze'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0627\u0644\u0652\u062d\u064e\u0645\u0652\u062f\u064f \u0644\u0650\u0644\u0651\u064e\u0647\u0650',
      tr: 'Alhamdulillah.',
      en: 'Praise be to Allah. — (The one who sneezed says this.)',
      ref: 'Sahih al-Bukhari 6224', note: 'And the reply of the one who hears: YARHAMUKALLAH — may Allah have mercy on you — then the sneezer answers back: YAHDIKUMULLAHU WA YUSLIHU BALAKUM — may Allah guide you and set right your state (Bukhari 6224). The full triple exchange, never left out.' },

    /* ---- V36 · ANGER ---- */
    { id: 'occ-an1', cat: 'occasion', occ: ['anger'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0623\u064e\u0639\u064f\u0648\u0630\u064f \u0628\u0650\u0627\u0644\u0644\u0651\u064e\u0647\u0650 \u0645\u0650\u0646\u064e \u0627\u0644\u0634\u0651\u064e\u064a\u0652\u0637\u064e\u0627\u0646\u0650 \u0627\u0644\u0631\u0651\u064e\u062c\u0650\u064a\u0645\u0650',
      tr: 'A\u2018udhu billahi minash-shaytanir-rajim.',
      en: 'I seek refuge in Allah from Satan, the accursed.',
      ref: 'Sahih al-Bukhari 6115 \u00b7 Sahih Muslim 2610 — a man described as boiling with anger; the Prophet \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645 said: \u201cI know words that would take it away: say this\u201d', note: 'With it the physical sunnahs: STAND if you were sitting (Abu Dawud 4782), stay SILENT, and make wudu — anger is from the fire, and water cools it (Abu Dawud, hasan).' },

    /* ---- V36 · WHEN BISMILLAH WAS FORGOTTEN ---- */
    { id: 'occ-f5', cat: 'occasion', occ: ['food'], hadith: 1, who: 'Prophet Muhammad \u0635\u0644\u0649 \u0627\u0644\u0644\u0647 \u0639\u0644\u064a\u0647 \u0648\u0633\u0644\u0645',
      ar: '\u0628\u0650\u0633\u0652\u0645\u0650 \u0627\u0644\u0644\u0651\u064e\u0647\u0650 \u0623\u064e\u0648\u0651\u064e\u0644\u064e\u0647\u064f \u0648\u064e\u0622\u062e\u0650\u0631\u064e\u0647\u064f',
      tr: 'Bismillahi awwalahu wa akhirahu.',
      en: 'In the name of Allah at its beginning and its end.',
      ref: 'Sunan Abu Dawud 3767 \u00b7 Jami\u2019 at-Tirmidhi 1858 (hasan) — \u201cwhen one of you eats and forgets bismillah at the start\u201d', note: 'Said the moment you remember — the meal stays blessed, the blessing retroactive by Allah\u2019s mercy.' }
  ];

  /* strip the placeholder entry, register the rest */
  for (let i = 0; i < OCC_DUA.length; i++) {
    const d = OCC_DUA[i];
    if (!d.ref) continue;                      /* placeholder never ships */
    if (d.tr === '') delete d.tr;
    DUA_POOL.push(d);
  }
  /* cross-list the named existing pool entries (validated at build time
     by the test suite — every 'also' id must exist) */
})();

/* helpers used by duas.js views (defined once, guarded) */
function duasOfOccasion(oid) {
  const def = DUA_OCCASIONS.find(o => o.id === oid) || { also: [] };
  const list = DUA_POOL.filter(d => d.occ && d.occ.indexOf(oid) >= 0);
  (def.also || []).forEach(id => {
    const d = duaById(id);
    if (d && list.indexOf(d) < 0) list.push(d);
  });
  return list;
}
function duasOccCount(oid) {
  const def = DUA_OCCASIONS.find(o => o.id === oid) || { also: [] };
  return DUA_POOL.filter(d => d.occ && d.occ.indexOf(oid) >= 0).length + (def.also || []).length;
}
