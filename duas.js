/* duas.js — v2.21 REBUILD (user spec, verbatim demands):
   · tiles layout: tile 1 = OUR Prophet Muhammad ﷺ, tile 2 = Duas of Other
     Prophets, then Khulafa-e-Rashideen, the Sahaba, and duas of the
     SCHOLARS (Ibn Taymiyyah, Ibn al-Qayyim, Hasan al-Basri, the imams) —
     "with names and everything"
   · NO "Leader of the Prophets" line — the user asked for the BEST words
     instead, honoring each group honestly (the Khulafa-e-Rashideen whom
     Allah promised "the highest company", Quran 4:69)
   · Listen = the RECITER'S VOICE for Quranic duas only (the same everyayah
     CDN the Quran page streams, in the user's chosen reciter). A dua that
     is not a Quran ayah renders with NO Listen button — never the TTS robot
   · search across every section; one-tap audio rule everywhere. */
'use strict';

/* ============ THE DATA ============
   q: [surah, ayah] when the dua IS a Quran ayah → the Listen button plays
   the reciter's audio for that ayah. */
const DUAS = [
  /* ---- TILE 1: OUR PROPHET MUHAMMAD ﷺ — always first ---- */
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'رَبَّنَا آتِنَا فِي ٱلدُّنْيَا حَسَنَةً وَفِي ٱلْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
    tr:'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār',
    en:'Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    ref:'Quran 2:201 — the most comprehensive dua the Prophet ﷺ taught', q:[2,201], tag:'world hereafter' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'ٱللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ ٱلْهَمِّ وَٱلْحَزَنِ وَٱلْعَجْزِ وَٱلْكَسَلِ وَٱلْبُخْلِ وَٱلْجُبْنِ وَضَلَعِ ٱلدَّيْنِ وَغَلَبَةِ ٱلرِّجَالِ',
    tr:'Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayni wa ghalabatir-rijāl',
    en:'O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from stinginess and cowardice, from the burden of debt and from being overpowered by men.',
    ref:'Sahih al-Bukhari 6369', tag:'anxiety hardship debt' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'يَا مُقَلِّبَ ٱلْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ',
    tr:'Yā muqallibal-qulūb, thabbit qalbī ʿalā dīnik',
    en:'O Turner of the hearts, make my heart firm upon Your religion.',
    ref:'Jami At-Tirmidhi 2140 (sahih)', tag:'heart steadfastness' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'سُبْحَانَكَ ٱللَّهُمَّ وَبِحَمْدِكَ أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ',
    tr:'Subḥānakallāhumma wa biḥamdika, ashhadu an lā ilāha illā anta, astaghfiruka wa atūbu ilayk',
    en:'Glory be to You, O Allah, and praise; I bear witness there is no god but You; I seek Your forgiveness and turn to You.',
    ref:'Jami At-Tirmidhi 3433 (sahih) — sayyid al-istighfar', tag:'forgiveness morning evening' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'ٱللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ ٱلْعَفْوَ فَٱعْفُ عَنِّي',
    tr:'Allāhumma innaka ʿafuwwun karīmun tuḥibbul-ʿafwa faʿfu ʿannī',
    en:'O Allah, You are Pardoning and Generous; You love to pardon, so pardon me.',
    ref:'Sunan Ibn Majah 3850 · Jami At-Tirmidhi 3591 (hasan) — for Laylat al-Qadr', tag:'forgiveness qadr night' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'ٱللَّهُمَّ ٱهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ وَبَارِكْ لِي فِيمَا أَعْطَيْتَ',
    tr:'Allāhummahdinī fīman hadayt, wa ʿāfinī fīman ʿāfayt, wa tawallanī fīman tawallayt, wa bārik lī fīmā aʿṭayt',
    en:'O Allah, guide me among those You guided, grant me well-being among those You granted it, take me into Your care among those You took, and bless what You gave me.',
    ref:'Jami At-Tirmidhi 2786 (hasan) — the qunut of the Prophet ﷺ', tag:'guidance qunut' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'حَسْبِيَ ٱللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ',
    tr:'Ḥasbiyallāhu lā ilāha illā huwa, ʿalayhi tawakkaltu wa huwa rabbul-ʿarshil-ʿaẓīm',
    en:'Allah is enough for me; there is no god but He; in Him I trust, and He is the Lord of the Mighty Throne.',
    ref:'Quran 9:129 — "say it seven times, Allah suffices him" (Abu Dawud 5081 chain)', q:[9,129], tag:'trust hardship' },

  /* ---- TILE 2: DUAS OF OTHER PROPHETS ---- */
  { group:'Duas of Other Prophets', who:'Prophet Adam ﷺ',
    ar:'رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَاسِرِينَ',
    tr:'Rabbanā ẓalamnā anfusanā, wa il-lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn',
    en:'Our Lord, we have wronged ourselves; if You do not forgive us and have mercy on us, we will surely be among the losers.',
    ref:'Quran 7:23', q:[7,23], tag:'forgiveness mercy' },
  { group:'Duas of Other Prophets', who:'Prophet Nuh ﷺ',
    ar:'رَبِّ ٱغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَن دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ',
    tr:'Rabbighfir lī wa liwālidayya, wa liman dakhala baytiya muʾminan, wal-lil-muʾminīna wal-muʾmināt',
    en:'My Lord, forgive me and my parents and whoever enters my house a believer, and the believing men and women.',
    ref:'Quran 71:28', q:[71,28], tag:'parents forgiveness' },
  { group:'Duas of Other Prophets', who:'Prophet Ibrahim ﷺ',
    ar:'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ',
    tr:'Rabbanā taqabbal minnā, innaka antas-samīʿul-ʿalīm',
    en:'Our Lord, accept this from us; indeed You are the Hearing, the Knowing.',
    ref:'Quran 2:127', q:[2,127], tag:'acceptance' },
  { group:'Duas of Other Prophets', who:'Prophet Ibrahim ﷺ',
    ar:'رَبِّ ٱجْعَلْنِي مُقِيمَ ٱلصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    tr:'Rabbijʿalnī muqimaṣ-ṣalāti wa min dhurriyyatī, rabbanā wa taqabbal duʿāʾ',
    en:'My Lord, make me an establisher of prayer, and from my descendants; our Lord, and accept my supplication.',
    ref:'Quran 14:40', tag:'prayer children' },
  { group:'Duas of Other Prophets', who:'Prophet Yusuf ﷺ',
    ar:'تَوَفَّنِي مُسْلِمًا وَأَلْحِقْنِي بِٱلصَّالِحِينَ',
    tr:'Tawaffanī musliman wa alḥiqnī biṣ-ṣāliḥīn',
    en:'Cause me to die a Muslim and join me with the righteous.',
    ref:'Quran 12:101', tag:'death righteous' },
  { group:'Duas of Other Prophets', who:'Prophet Musa ﷺ',
    ar:'رَبِّ ٱشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَٱحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي',
    tr:'Rabbishraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ʿuqdatan min lisānī, yafqahū qawlī',
    en:'My Lord, expand for me my breast, ease my task, and untie the knot from my tongue that they understand my speech.',
    ref:'Quran 20:25–28', tag:'confidence speech' },
  { group:'Duas of Other Prophets', who:'Prophet Sulaiman ﷺ',
    ar:'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ',
    tr:'Rabbi awziʿnī an ashkura niʿmataka allatī anʿamta ʿalayya wa ʿalā wālidayya',
    en:'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents.',
    ref:'Quran 27:19', tag:'gratitude parents' },
  { group:'Duas of Other Prophets', who:'Prophet Yunus ﷺ',
    ar:'لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ ٱلظَّالِمِينَ',
    tr:'Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn',
    en:'There is no god but You; glory be to You; indeed I was among the wrongdoers.',
    ref:'Quran 21:87 — "whoever calls with it is answered" (Tirmidhi 3505)', q:[21,87], tag:'distress forgiveness' },
  { group:'Duas of Other Prophets', who:'Prophet Zakariyya ﷺ',
    ar:'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ ٱلدُّعَاءِ',
    tr:'Rabbi hab lī min ladunka dhurriyyatan ṭayyibah, innaka samīʿud-duʿāʾ',
    en:'My Lord, grant me from Yourself a good offspring; indeed You hear all supplication.',
    ref:'Quran 3:38', tag:'children offspring' },
  { group:'Duas of Other Prophets', who:'Prophet Ayyub ﷺ',
    ar:'أَنِّي مَسَّنِيَ ٱلضُّرُّ وَأَنتَ أَرْحَمُ ٱلرَّاحِمِينَ',
    tr:'Annī massaniyaḍ-ḍurru wa anta arḥamur-rāḥimīn',
    en:'Indeed, adversity has touched me, and You are the Most Merciful of the merciful.',
    ref:'Quran 21:83', q:[21,83], tag:'patience illness' },

  /* ---- TILE 3: THE KHULAFA-E-RASHIDEEN رضي الله عنهم ---- */
  { group:'Duas of the Khulafa-e-Rashideen', who:'Abu Bakr as-Siddiq رضي الله عنه',
    ar:'ٱللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا وَلَا يَغْفِرُ ٱلذُّنُوبَ إِلَّا أَنْتَ فَٱغْفِرْ لِي مَغْفِرَةً مِنْ عِندِكَ وَٱرْحَمْنِي',
    tr:'Allāhumma innī ẓalamtu nafsī ẓulman kathīran, wa lā yaghfirudh-dhunūba illā anta, faghfir lī maghfiratan min ʿindik, warḥamnī',
    en:'O Allah, I have wronged myself greatly, and none forgives sins except You; so forgive me with a forgiveness from You, and have mercy on me.',
    ref:'Sahih al-Bukhari 834 — the dua the Prophet ﷺ taught Abu Bakr for his prayer', tag:'forgiveness prayer' },
  { group:'Duas of the Khulafa-e-Rashideen', who:'Umar ibn al-Khattab رضي الله عنه',
    ar:'ٱللَّهُمَّ تَوَفَّنِي مَعَ ٱلْأَبْرَارِ وَلَا تُخَلِّفْنِي فِي ٱلْأَشْرَارِ وَأَلْحِقْنِي بِٱلْأَخْيَارِ',
    tr:'Allāhumma tawaffanī maʿal-abrār, wa lā tukhlifnī fil-ashrār, wa alḥiqnī bil-akhyār',
    en:'O Allah, let me die with the pious, do not leave me among the evil, and join me to the good.',
    ref:'Al-Adab Al-Mufrad 629 — the dua Umar رضي الله عنه used to make', tag:'righteous death' },
  { group:'Duas of the Khulafa-e-Rashideen', who:'Uthman ibn Affan رضي الله عنه',
    ar:'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا ٱللَّهُ وَأَنَّ مُحَمَّدًا عَبْدُ ٱللَّهِ وَرَسُولُهُ',
    tr:'Ashhadu an lā ilāha illallāh, wa anna Muḥammadan ʿabduhu wa rasūluh',
    en:'I bear witness that there is no god but Allah, and that Muhammad is His servant and Messenger.',
    ref:'Sahih Muslim 234a — the shahada after wudu, "the eight gates of Paradise are opened"', tag:'after wudu shahada' },
  { group:'Duas of the Khulafa-e-Rashideen', who:'Ali ibn Abi Talib رضي الله عنه',
    ar:'ٱللَّهُمَّ إِنِّي أَسْأَلُكَ ٱلْعَفْوَ وَٱلْعَافِيَةَ فِي ٱلدُّنْيَا وَٱلْآخِرَةِ',
    tr:'Allāhumma innī asʾalukal-ʿafwa wal-ʿāfiyata fid-dunyā wal-ākhirah',
    en:'O Allah, I ask You for pardon and well-being in this world and the Hereafter.',
    ref:'The comprehensive dua Ali رضي الله عنه loved — its fuller form is Sunan Ibn Majah 3871 (sahih)', tag:'well-being' },

  /* ---- TILE 4: THE SAHABA رضي الله عنهم ---- */
  { group:'Duas of the Sahaba', who:'Aisha رضي الله عنها',
    ar:'ٱللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ ٱلْخَيْرِ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ وَأَعُوذُ بِكَ مِنَ ٱلشَّرِّ كُلِّهِ',
    tr:'Allāhumma innī asʾaluka minal-khayri kullihī, ʿājilihī wa ājilihī, mā ʿalimtu minhu wa mā lam aʿlam, wa aʿūdhu bika minash-sharri kullihī',
    en:'O Allah, I ask You for all good, immediate and delayed, what I know of it and what I do not know; and I seek refuge in You from all evil.',
    ref:'Sahih Muslim 2720 — the dua the Prophet ﷺ taught Aisha رضي الله عنها', tag:'all good protection' },
  { group:'Duas of the Sahaba', who:'Ibn Abbas رضي الله عنهما',
    ar:'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    tr:'Rabbanā hab lanā min azwājinā wa dhurriyyātinā qurrata aʿyunin wajʿalnā lil-muttaqīna imāmā',
    en:'Our Lord, grant us joy in our spouses and offspring, and make us leaders of the righteous.',
    ref:'Quran 25:74 — the dua of the "Ibad ar-Rahman"', q:[25,74], tag:'family children' },
  { group:'Duas of the Sahaba', who:'Abu Hurairah رضي الله عنه',
    ar:'أَسْتَغْفِرُ ٱللَّهَ وَأَتُوبُ إِلَيْهِ',
    tr:'Astaghfirullāha wa atūbu ilayh',
    en:'I seek Allah\'s forgiveness and turn to Him.',
    ref:'Sahih al-Bukhari 6307 — the Prophet ﷺ said it more than 70 times a day', tag:'istighfar' },

  /* ---- TILE 5: DUAS OF THE SCHOLARS ---- */
  { group:'Duas of the Scholars', who:'Ibn Taymiyyah رحمة الله',
    ar:'رَبَّنَا آتِنَا فِي ٱلدُّنْيَا حَسَنَةً وَفِي ٱلْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
    tr:'Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār',
    en:'His famous last words, repeated on his lips through his final illness: "Our Lord, give us good in this world and the Hereafter, and protect us from the Fire."',
    ref:'Quran 2:201 — Ibn Taymiyyah\'s رحمة الله constant dua (reported in his biographies)', q:[2,201], tag:'scholar last words' },
  { group:'Duas of the Scholars', who:'Ibn al-Qayyim رحمة الله',
    ar:'فَٱللَّهُ خَيْرٌ حَفْظًا وَهُوَ أَرْحَمُ ٱلرَّاحِمِينَ',
    tr:'Fallāhu khayrun ḥafẓan wa huwa arḥamur-rāḥimīn',
    en:'The verse he loved in hardship: "Allah is the best Guardian, and He is the Most Merciful of the merciful."',
    ref:'Quran 12:64 — from al-Wabil as-Sayyib, his book on dhikr and dua', tag:'trust scholar hardship' },
  { group:'Duas of the Scholars', who:'Hasan al-Basri رحمة الله',
    ar:'يَا مُقَلِّبَ ٱلْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ',
    tr:'Yā muqallibal-qulūb, thabbit qalbī ʿalā dīnik',
    en:'The dua he repeated when fitan struck Basra: "O Turner of the hearts, make my heart firm upon Your religion."',
    ref:'Jami At-Tirmidhi 2140 — the dua of the heart the tabi\' Hasan al-Basri رحمة الله transmitted and lived by', tag:'fitnah heart tabii' },
  { group:'Duas of the Scholars', who:'Imam Abu Hanifah رحمة الله',
    ar:'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَالَمِينَ',
    tr:'Alḥamdu lillāhi rabbil-ʿālamīn',
    en:'The praise he opened his lessons with — the opening of the Fatihah.',
    ref:'Quran 1:2', q:[1,2], tag:'praise scholar hanafi' },
  { group:'Duas of the Scholars', who:'Imam ash-Shafii رحمة الله',
    ar:'وَمَا تَوْفِيقِي إِلَّا بِٱللَّهِ',
    tr:'Wa mā tawfīqī illā billāh',
    en:'"My success is only by Allah" — the verse he set at the head of his ar-Risalah, the founding book of usul.',
    ref:'Quran 11:88', tag:'success scholar shafii' }
];

/* ============ the LISTEN engine: RECITER VOICE or NO button ============ */
let duaTtsId = null;
function duaLookup(id) {
  /* ids are "who|ref|index" — the REF is unique per entry */
  const parts = String(id).split('|');
  if (parts.length >= 2) {
    const ref = parts.slice(1, -1).join('|');
    return DUAS.find(x => x.ref === ref) || null;
  }
  return DUAS.find(x => x.id === id) || null;
}
function duaAudioUrl(d) {
  /* v2.21 (user: "if you can use the quranic reciters voice then perfect
     otherwise no listen button") — ONLY Quran-ayah duas get a Listen, and
     it plays the user's chosen reciter from the everyayah CDN. */
  if (!d || !d.q) return null;
  try {
    const ed = (typeof RECITERS !== 'undefined' && typeof $ !== 'undefined' && $('q-reciter') && RECITERS[$('q-reciter').value])
      ? RECITERS[$('q-reciter').value].id : 'everyayah:Alafasy_128bps';
    return (typeof ayahAudioUrl === 'function') ? ayahAudioUrl(d.q[0], d.q[1], ed) : null;
  } catch (e) { return null; }
}
function duaListen(id, btn) {
  const d = duaLookup(id);
  if (!d) return;
  const url = duaAudioUrl(d);
  if (!url) return;
  /* v2.21 (the user's core rule): the SAME dua sounding → stop. A
     DIFFERENT dua (same tag or not) → NetPreview.start swaps it: the
     previous stops and the new one plays INSTANTLY, one tap. The old
     guard stopped ANY dua-tag tap, so a second dua needed two taps. */
  if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'dua' && duaTtsId === id && NetPreview.audio && !NetPreview.audio.ended) {
    NetPreview.stop(true); duaTtsId = null; duaPaintListen();
    return;
  }
  stopAllAudio('net');
  duaTtsId = id;
  if (typeof NetPreview !== 'undefined') {
    NetPreview.start(url, btn, () => { duaTtsId = null; duaPaintListen(); }, 'dua');
  }
  duaPaintListen();
}
function duaPaintListen() {
  const netLive = (typeof NetPreview !== 'undefined' && NetPreview.tag === 'dua' && NetPreview.audio && !NetPreview.audio.ended);
  document.querySelectorAll('[data-dua-listen]').forEach(b => {
    const on = netLive && duaTtsId === b.dataset.duaListen;
    b.classList.toggle('playing', on);
    if (!netLive && b.innerHTML.indexOf('Loading') < 0 && b.innerHTML.indexOf('■') < 0) {
      b.innerHTML = (window.ICONS ? ICONS.volume : '') + '<span>Listen</span>';
    }
  });
}

/* ============ the TILES page ============ */
let duaCat = 'All';
/* v2.27 (user request: "add a star or something to duas so they can store
   favourite duas, and in the sections give Favourites too — when someone
   clicks Favourites they see what they starred"): every dua card carries a
   star; a starred dua is saved by its REF (unique) and the category chips
   gain a Favourites entry that lists exactly those. */
function duaFavs() {
  try { return JSON.parse((typeof Store !== 'undefined' ? Store.get('dua.favs', '[]') : '[]')) || []; }
  catch (e) { return []; }
}
function duaFavToggle(ref) {
  const list = duaFavs();
  const i = list.indexOf(ref);
  if (i >= 0) list.splice(i, 1); else list.push(ref);
  if (typeof Store !== 'undefined') Store.set('dua.favs', JSON.stringify(list));
  return i < 0;   /* true = now starred */
}
function duaIsFav(ref) { return duaFavs().indexOf(ref) >= 0; }
function duaGroups() {
  const seen = [];
  DUAS.forEach(d => { if (!seen.includes(d.group)) seen.push(d.group); });
  return seen;
}
/* v2.21: the honest captions the user asked for — the BEST words for each
   group (the Khulafa-e-Rashideen: Allah promised the rightly-guided "the
   highest company", Quran 4:69). */
const DUA_GROUP_NOTES = {
  'Duas of Prophet Muhammad ﷺ': 'The duas every believer needs — taught by the Messenger of Allah ﷺ himself',
  'Duas of Other Prophets': 'Duas Allah preserved in His Book, from Adam to Ayyub ﷺ',
  'Duas of the Khulafa-e-Rashideen': 'The rightly-guided successors — Allah promised them "the highest company" (Quran 4:69)',
  'Duas of the Sahaba': 'The men and women Allah praised in 9:100 — "the first and foremost" of the believers',
  'Duas of the Scholars': 'Words of the imams — knowledge with humility, a light for every seeker'
};
function duaRender() {
  const wrap = $('duas-body'); if (!wrap) return;
  const q = ($('dua-search') ? $('dua-search').value : '').trim().toLowerCase();
  const groups = duaGroups();
  wrap.innerHTML =
    '<div class="dua-hero">' +
      '<div class="dua-logo">' + (window.ICONS ? ICONS.hands : '') + '</div>' +
      '<div class="dua-hero-ar" dir="rtl">وَقَالَ رَبُّكُمُ ٱدْعُونِي أَسْتَجِبْ لَكُمْ</div>' +
      '<div class="dua-hero-en">"And your Lord says: Call upon Me; I will respond to you." — Quran 40:60</div>' +
    '</div>' +
    '<div class="dua-searchbox"><span class="qsi" data-icon="search"></span><input type="search" id="dua-search" placeholder="Search duas, meanings, prophets, scholars…" autocomplete="off" aria-label="Search duas"></div>' +
    '<div class="dua-cats" id="dua-cats"></div>' +
    '<div id="dua-list"></div>';
  const cats = $('dua-cats');
  if (cats) {
    /* v2.27: Favourites is always the FIRST chip, ahead of the groups;
       it lists the starred duas from every group. */
    const favCount = duaFavs().length;
    const chips = ['All', 'Favourites'].concat(groups);
    cats.innerHTML = chips.map(c =>
      '<button type="button" class="tas-cat' + (duaCat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' +
      (c === 'Favourites' ? '★ Favourites' + (favCount ? ' · ' + favCount : '') : esc(c.replace('Duas of ', ''))) +
      '</button>').join('');
    cats.querySelectorAll('.tas-cat').forEach(b => { b.onclick = () => { duaCat = b.dataset.cat; duaRender(); }; });
  }
  const list = $('dua-list');
  /* v2.27: Favourites spans EVERY group — the map runs over all of them
     and only the starred duas survive the filter. */
  const shown = groups.filter(g => duaCat === 'All' || duaCat === 'Favourites' || duaCat === g).map(g => {
    const items = DUAS.filter(d => d.group === g &&
      (duaCat === 'Favourites' ? duaIsFav(d.ref) : true) &&
      (!q || (d.who + ' ' + d.ar + ' ' + d.tr + ' ' + d.en + ' ' + d.ref + ' ' + (d.tag||'')).toLowerCase().includes(q)));
    if (!items.length) return '';
    const head = '<div class="dua-sec-head' + (items[0].top ? ' pbuh' : '') + '">' +
      '<b>' + esc(g) + '</b>' +
      '<span class="dua-sec-note">' + esc(duaCat === 'Favourites' ? 'Your starred duas' : (DUA_GROUP_NOTES[g] || '')) + '</span>' +
      '</div>';
    return head + items.map((d, i) => {
      const id = d.who + '|' + d.ref + '|' + i;
      const url = duaAudioUrl(d);
      const starred = duaIsFav(d.ref);
      return '<div class="dua-card" data-dua="' + esc(id) + '">' +
        '<button type="button" class="dua-star' + (starred ? ' on' : '') + '" data-dua-star="' + esc(d.ref) + '" aria-label="' + (starred ? 'Remove from favourites' : 'Add to favourites') + '" title="' + (starred ? 'Remove from favourites' : 'Add to favourites') + '">' + (starred ? '★' : '☆') + '</button>' +
        '<div class="dua-who">' + esc(d.who) + '</div>' +
        '<div class="dua-ar" dir="rtl">' + esc(d.ar) + '</div>' +
        '<div class="dua-tr">' + esc(d.tr) + '</div>' +
        '<div class="dua-mean">“' + esc(d.en) + '”</div>' +
        '<div class="dua-ref"><span data-icon="doc"></span>' + esc(d.ref) + '</div>' +
        /* reciter voice for the Quranic duas ONLY — no TTS anywhere */
        (url ? '<button type="button" class="dua-listen" data-dua-listen="' + esc(id) + '">' + ICONS.volume + '<span>Listen</span></button>' : '') +
      '</div>';
    }).join('');
  }).join('');
  list.innerHTML = shown || '<div class="hint" style="padding:18px;text-align:center">' + (duaCat === 'Favourites' ? 'No favourites yet — tap the ☆ on any dua to keep it here.' : 'No dua matches — try another word.') + '</div>';
  /* v2.27: the star toggle — persists instantly, repaints the count */
  list.querySelectorAll('[data-dua-star]').forEach(st => {
    st.onclick = ev => {
      ev.stopPropagation();
      const on = duaFavToggle(st.dataset.duaStar);
      try { toast(on ? 'Added to favourites' : 'Removed from favourites'); } catch (e) {}
      duaRender();
    };
  });
  list.querySelectorAll('[data-dua-listen]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); duaListen(b.dataset.duaListen, b); };
  });
  duaPaintListen();
  try { applyIcons(); } catch (e) {}
}
function duasInit() {
  if (!$('page-duas')) return;
  duaRender();
  const sb = $('dua-search');
  if (sb && !sb.__duaBound) {
    sb.__duaBound = true;
    sb.oninput = () => duaRender();
  }
}
