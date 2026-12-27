/* moredata.js — V36. THE RAKAT GUIDE (every prayer and every unit),
   QURAN & SCIENCE (what the Book said, who proved it, when), and MUSLIM
   INVENTIONS (documented facts). User brief, verbatim: "in more section
   add section where you see fit where we have to give how many prayers
   and in each prayer how many jamat like sunnat farz wajib nafil ishraqh
   and whatever and more stuff … what are these when click show the
   meaning of all these and what we have to pray like in ishaa last 3
   prayer before sleep something wajib ul witr something right do proper
   research and how to read and stuff and give the surah link so when i
   click it should open in quran … daily prayer section and atleast once
   to pray and for forgiveness salat ul taubah tasbih and for allahs
   guidence like ishteqaara and stuff everythinggg should be covered …
   it should be explaining as well why we pray and everything in detail
   and also eid prayers also give section some does 8 takbber some do
   more give both options as well … and mention with reference and which
   group follows what and taraweee as well". */
'use strict';

/* ============================ 1 · THE RAKAT GUIDE ============================ */
/* What each KIND of unit means — the "what are these" the user asked for. */
const RAKAT_KINDS = [
  { k:'fard',   ar:'فَرْض', name:'Fard — the obligation',
    what:'The prayer Allah Himself made obligatory. The five daily fard prayers are the pillar of the religion — deliberately missing them is a major sin; they must be made up.',
    why:'Quran 4:103 "Indeed, prayer has been decreed upon the believers a decree of specified times" · the Prophet ﷺ at the Mi\'raj was given the five (Bukhari\u00a0349).',
    q:[4,103] },
  { k:'wajib',  ar:'وَاجِب', name:'Wajib — necessary (the Hanafi term)',
    what:'One step below fard in the Hanafi school — most importantly the WITR of three rak\'ahs after Isha. Deliberately leaving it is sinful; it must be made up. The other three schools class witr as a strong emphasized sunnah, not wajib.',
    why:'Based on the companions\' practice and the hadith "Allah has added a prayer to you — pray it between Isha and dawn: the Witr" (Ahmad, hasan).',
    q:null },
  { k:'sunnahM', ar:'سُنَّة مُؤَكَّدَة', name:'Sunnah Muakkadah — the emphasized practice',
    what:'Units the Prophet ﷺ prayed CONSTANTLY before or after the fard, and warned against leaving: the 2 before Fajr, 4+2 around Zuhr, 2 after Maghrib and Isha. Whoever keeps all twelve daily, Allah builds them a house in Paradise.',
    why:'Umm Habiba رضي الله عنها: "Whoever prays twelve rak\'ahs in a day and night, a house is built for them in Paradise" — Sahih Muslim 728.',
    q:null },
  { k:'sunnahG', ar:'سُنَّة غَيْر مُؤَكَّدَة', name:'Sunnah Ghayr Muakkadah — the lighter practice',
    what:'Units the Prophet ﷺ prayed sometimes but not always — such as the 4 before Asr and the 4 before Isha. Reward for praying, no blame for leaving.',
    why:'The Prophet ﷺ: "May Allah have mercy on one who prays four before Asr" (Abu Dawud 1269, Tirmidhi 428 — hasan).',
    q:null },
  { k:'nafl',   ar:'نَافِلَة', name:'Nafl — the voluntary extra',
    what:'Free-will prayer beyond everything fixed. Any number, any permissible time. The fard is the duty; the nafl is the closeness — on the Day of Judgement the missing fard is repaired FROM the nafl.',
    why:'The Prophet ﷺ: "The first thing judged is the prayer; if it is complete… and if deficient, say: look — does My servant have voluntary deeds?" (Tirmidhi 413, hasan).',
    q:null },
  { k:'rawatib', ar:'الرَّوَاتِب', name:'The Rawatib — the twelve that build the house',
    what:'The fixed sunnahs tied to the five prayers — the exact twelve of the Muslim 728 hadith: 2 before Fajr · 4 before Zuhr · 2 after Zuhr · 2 after Maghrib · 2 after Isha.',
    why:'Sahih Muslim 728 · the Tirmidhi (428) version adds "and four before Asr" for the one who wants more.',
    q:null }
];

/* The five daily prayers, unit by unit — the Hanafi structure shown first
   (the user's "the last 3 before sleep, wajib-ul-witr" is the Hanafi
   practice), with the school differences named where they differ. */
const RAKAT_DAILY = [
  { key:'fajr', icon:'fajr', name:'Fajr — the dawn', ar:'الفَجْر', time:'From true dawn until sunrise',
    rows:[
      { n:2, kind:'sunnahM', label:'2 Sunnah (before)', note:'"The two rak\'ahs of Fajr are better than the world and all it contains" — Muslim 725. He ﷺ never left them, even on a journey (Muslim 724).' }
    ],
    fard:2,
    why:'The Quran of Fajr is "witnessed" — the night and day angels gather for it (Quran 17:78 · Bukhari 555). Its care is the measure of the night prayer.',
    q:[17,78],
    whys:[
      { title:'Starting the day with Allah', text:'Fajr puts Allah before work, phone and plans. The day begins with remembrance, not rush.', ref:'Quran 17:78 — the dawn recitation is witnessed' },
      { title:'Under Allah\'s protection', text:'Whoever prays Fajr is under Allah\'s protection for the day. Its two Sunnah rak\'ahs were described as better than the world and all it contains.', ref:'Sahih Muslim 657 · Sahih Muslim 725' }
    ],
    duas:[
      { when:'After Fajr salam', ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', tr:'Allahumma inni as\'aluka \'ilman nafi\'an, wa rizqan tayyiban, wa \'amalan mutaqabbala.', en:'O Allah, I ask You for beneficial knowledge, pure provision, and deeds that are accepted.', src:'Ibn Majah 925' }
    ] },
  { key:'zuhr', icon:'dhuhr', name:'Zuhr — the early afternoon', ar:'الظُّهْر', time:'After the sun passes its peak',
    rows:[
      { n:4, kind:'sunnahM', label:'4 Sunnah (before)', note:'Part of the twelve of Muslim 728.' }
    ],
    fard:4,
    rowsAfter:[
      { n:2, kind:'sunnahM', label:'2 Sunnah (after)', note:'Part of the twelve of Muslim 728.' },
      { n:2, kind:'nafl', label:'2 Nafl (optional)', note:'The Prophet ﷺ prayed extras when he wished — the door of nafl is always open (Muslim 749).' }
    ],
    why:'The mid-day pause: the ummah\'s book of deeds is shown at Zuhr (Bayhaqi, hasan) — the believer meets it clean.',
    q:null,
    whys:[
      { title:'A pause in the middle of the day', text:'Work and study pull the heart away. Zuhr pulls it back — a reset before the afternoon begins.', ref:'Quran 2:238 — guard the prayers, especially the middle prayer' },
      { title:'The gates of heaven open', text:'The Prophet ﷺ loved to pray four rak\'ahs after midday, saying the gates of heaven are opened then and he loved a good deed to rise at that time.', ref:'Jami\' at-Tirmidhi 478' }
    ],
    duas:[] },
  { key:'asr', icon:'asr', name:'Asr — the mid afternoon', ar:'العَصْر', time:'When a shadow equals its object\'s length',
    rows:[
      { n:4, kind:'sunnahG', label:'4 Sunnah (before) — optional', note:'The Hanafi school: rewarded, not emphasized. The Shafi\'i school treats 2 or 4 before Asr as emphasized (Tirmidhi 428: "…and four before Asr").' }
    ],
    fard:4,
    why:'"Guard the prayers — especially the middle prayer" (Quran 2:238) — understood by Ali and Ibn Abbas رضي الله عنهما as Asr. The Prophet ﷺ: "whoever leaves Asr, his deeds are lost" (Bukhari 553).',
    q:[2,238],
    whys:[
      { title:'The prayer not to miss', text:'Asr comes when the day is busiest and tiredness sets in — which is exactly why guarding it matters so much.', ref:'Quran 2:238 — the middle prayer' },
      { title:'A serious warning', text:'The Prophet ﷺ warned that missing Asr is like losing one\'s family and wealth. It is a prayer to protect, not postpone.', ref:'Sahih al-Bukhari 552 · Sahih Muslim 626' }
    ],
    duas:[] },
  { key:'maghrib', icon:'maghrib', name:'Maghrib — the sunset', ar:'المَغْرِب', time:'Immediately after sunset, before the stars appear',
    rows:[],
    fard:3,
    rowsAfter:[
      { n:2, kind:'sunnahM', label:'2 Sunnah (after)', note:'Part of the twelve of Muslim 728 — the Prophet ﷺ prayed them straight after, in the masjid.' },
      { n:2, kind:'nafl', label:'2 Nafl / Awwabin (optional)', note:'The Awwabin prayer: 2 after Maghrib is rewarded; 6 is better — "whoever prays 6 after Maghrib, it counts as 12 years of worship" (Tirmidhi 435, hasan).' }
    ],
    why:'Hastened, never delayed to the stars (Bukhari 565) — the day closes with the account settled.',
    q:null,
    whys:[
      { title:'Closing the day with gratitude', text:'As the sun sets, Maghrib thanks Allah for the day that passed and hands the night over to Him.', ref:'Quran 11:114 — prayer at the two ends of the day' },
      { title:'Pray it on time', text:'Maghrib\'s window is short. The Prophet ﷺ encouraged praying it promptly, as soon as the sun has set.', ref:'Sahih al-Bukhari 559' }
    ],
    duas:[
      { when:'After Maghrib (and Fajr) salam · ×7', ar:'اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ', tr:'Allahumma ajirni minan-nar. (×7)', en:'O Allah, protect me from the Fire.', src:'Abu Dawud 5079' }
    ] },
  { key:'isha', icon:'isha', name:'Isha — the night', ar:'العِشَاء', time:'After the red twilight vanishes',
    rows:[
      { n:4, kind:'sunnahG', label:'4 Sunnah (before) — optional', note:'The Hanafi school: rewarded, lighter practice.' }
    ],
    fard:4,
    rowsAfter:[
      { n:2, kind:'sunnahM', label:'2 Sunnah (after)', note:'Part of the twelve of Muslim 728.' },
      { n:2, kind:'nafl', label:'2 Nafl (optional)', note:'Free extra.' },
      { n:3, kind:'wajib', label:'3 WITR — Wajib (Hanafi) / strong Sunnah (others)', note:'The last prayer of the night, ALWAYS odd-numbered: "Allah is Witr and loves witr" (Muslim 2677). Full detail in the Witr card below.' },
      { n:2, kind:'nafl', label:'2 Nafl after Witr (optional)', note:'The Prophet ﷺ prayed 2 after witr (Muslim 736) — light closers before sleep.' }
    ],
    why:'The night prayer of the ummah — the day\'s last stand before sleep; whoever ends on witr ends on light.',
    q:null,
    whys:[
      { title:'Ending the day with Allah', text:'Isha closes the day the way Fajr opened it — with Allah. Nothing after it needs to pull the heart away.', ref:'Quran 11:114 — and in the early hours of the night' },
      { title:'Like praying half the night', text:'Praying Isha in congregation carries the reward of praying half the night; with Fajr too, the whole night.', ref:'Sahih Muslim 656' }
    ],
    duas:[] }
];

/* The dhikr the Prophet ﷺ taught for after EVERY fard prayer — shown on
   the Dua tab of each daily prayer (refs are the standard collections). */
const RAK_AFTER_FARD = [
  { when:'Straight after every salam · ×3', ar:'أَسْتَغْفِرُ اللَّهَ', tr:'Astaghfirullah. (×3) — then: Allahumma Antas-Salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram.', en:'I seek Allah\'s forgiveness. O Allah, You are Peace and from You comes all peace. Blessed are You, Owner of Majesty and Honour.', src:'Sahih Muslim 591' },
  { when:'Then, before moving from your place', ar:'سُبْحَانَ اللَّهِ ٣٣ · الْحَمْدُ لِلَّهِ ٣٣ · اللَّهُ أَكْبَرُ ٣٤', tr:'SubhanAllah ×33 · Alhamdulillah ×33 · Allahu Akbar ×34', en:'Glory be to Allah · All praise is for Allah · Allah is the Greatest.', src:'Sahih Muslim 595' },
  { when:'Before rising', ar:'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ', tr:'Allahu la ilaha illa Huwal-Hayyul-Qayyum… (the full Ayat al-Kursi, 2:255)', en:'Allah — there is no god but He, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him… (recite the full verse)', src:'Quran 2:255 — after every Fard prayer' }
];
/* the dua the Prophet ﷺ taught Abu Bakr رضي الله عنه — for the last
   tashahhud, on every prayer */
const RAK_TASHAHHUD_DUA = {
  when:'In the last tashahhud, before salam',
  ar:'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ',
  tr:'Allahumma inni zalamtu nafsi zulman kathira, wa la yaghfirudh-dhunuba illa Ant, faghfir li maghfiratan min \'indika warhamni, innaka Antal-Ghafurur-Rahim.',
  en:'O Allah, I have wronged myself greatly, and none forgives sins except You. So forgive me with forgiveness from You and have mercy on me. You are the Most Forgiving, the Most Merciful.',
  src:'Sahih al-Bukhari 834 · Sahih Muslim 2705'
};
/* "Why we pray" — the meaning of Salah (the Learn strip at the end) */
const WHY_WE_PRAY = [
  { title:'Connection with Allah', text:'Salah is a direct meeting with Allah — no one in between. In sujud, a person is closest to their Lord, so dua there is especially heard.', ref:'Sahih Muslim 482' },
  { title:'Five times a day', text:'Five short meetings spread across the day keep the heart returning to Allah, instead of remembering Him only when life gets hard.', ref:'Quran 20:14 — establish prayer for My remembrance' },
  { title:'What Salah protects from', text:'Prayer restrains from shameful and wrong deeds. Like washing five times a day, it leaves no dirt behind.', ref:'Quran 29:45 · Sahih al-Bukhari 528' }
];

/* The day\'s totals, for the "how many are there" question. */
const RAKAT_TOTALS = [
  { label:'Fard (the obligation)', n:'17', note:'2+4+4+3+4 — unmissable' },
  { label:'Sunnah Muakkadah (the emphasized twelve)', n:'12', note:'2+4+2+2+2 — the house in Paradise (Muslim 728)' },
  { label:'Witr (wajib in the Hanafi school)', n:'3', note:'After Isha, with the qunut' },
  { label:'Sunnah Ghayr Muakkadah (optional)', n:'up to 8', note:'4 before Asr · 4 before Isha etc.' },
  { label:'Nafl (open door)', n:'as you wish', note:'"The most beloved deed to Allah is the most constant, even if small" — Muslim 749' }
];

/* ============ the SPECIAL PRAYERS — "at least once" and occasion prayers ============ */
const RAKAT_SPECIAL = [
  {
    key:'witr', name:'Salat ul-Witr — the odd closer', ar:'صَلَاة الْوِتْر',
    once:'Every night', rakat:'3 (Hanafi) · 1, 3, 5, 7, 9 or 11 (Shafi\'i & others)',
    what:'The last prayer before sleep, always an ODD number of units. The word means "odd" — the believer ends the day odd, in love with the Odd One who is One.',
    why:'The Prophet ﷺ never skipped it on a journey or at home: "Allah is Witr (Odd) and loves witr — so keep the witr, people of the Quran" (Abu Dawud 1416, Tirmidhi 453 · hasan).',
    how:[
      'After the Isha sunnahs, make intention for witr — 3 units, one salam at the end (the Hanafi form, like Maghrib in count but NOT in its pauses: no sitting after the 2nd). The Shafi\'i form: 3 with a salam after the 2nd, or 1+1+1, or any odd count.',
      '1st unit: Fatiha, then Surah AL-A\'LA (87).',
      '2nd unit: Fatiha, then Surah AL-KAFIRUN (109).',
      '3rd unit: Fatiha, then SURAH AL-IKHLAS (112) + AL-FALAQ (113) + AN-NAS (114) — Abu Dawud 1422-1423 · Tirmidhi 463.',
      'Hanafi: the QUNUT dua comes BEFORE the ruku of the third unit (raising hands, then the full text below). Shafi\'i: the qunut comes AFTER rising from ruku. Both are authentic transmissions (the Prophet ﷺ did both at different times).',
      'Salam at the end. The witr is the LAST prayer of the night — after it, only nafl.'
    ],
    dua:{ label:'The Qunut of Witr — the complete dua (taught to Hasan ibn Ali رضي الله عنه by the Prophet ﷺ)',
      ar:'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُخْلِصُ لَكَ الْعِبَادَةَ وَنَنْقَلِعُ وَنَخْلَعُ مَنْ يَفْجُرُكَ، اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ وَإِلَيْكَ نَسْعَى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
      tr:'Allāhumma innā nasta\'īnuka wa nastaghfiruka wa nu\'minu bika wa natawakkalu \'alayk wa nukhliṣu laka l-\'ibādah wa nusallī laka wa nunqiddu wa nakhla\'u man yafjuruk. Allāhumma iyyāka na\'budu wa laka nuṣallī wa nasjudu wa ilayk nas\'ā wa naḥfidu, narjū raḥmataka wa nakhshā \'adhābak, inna \'adhābaka bil-kuffāri mulḥiq.',
      en:'O Allah, we seek Your help and Your forgiveness, we believe in You and rely on You, we worship You sincerely and we renounce whoever disbelieves in You. O Allah, You alone we worship, for You we pray and prostrate, to You we strive and we hasten; we hope for Your mercy and fear Your punishment — indeed Your punishment will reach the disbelievers.',
      ref:'Sunan Abu Dawud 1425 · Jami\' at-Tirmidhi 464 — the Prophet ﷺ taught it to Hasan ibn Ali رضي الله عنه' },
    schools:[
      { g:'Hanafi', v:'3 units, wajib, qunut before ruku, one salam at the end.' },
      { g:'Shafi\'i · Maliki · Hanbali', v:'A strong sunnah (not wajib): 1, 3, 5, 7, 9 or 11 units; qunut after ruku in the last unit; salam after every 2 if wished.' }
    ],
    surahs:[[87,'Al-A\'la'],[109,'Al-Kafirun'],[112,'Al-Ikhlas'],[113,'Al-Falaq'],[114,'An-Nas']],
    refs:'Muslim 2677 ("Allah is Witr and loves witr") · Abu Dawud 1416 · Abu Dawud 1422-1425 · Tirmidhi 463-464'
  },
  {
    key:'tahajjud', name:'Tahajjud — the night vigil', ar:'صَلَاة التَّهَجُّد',
    once:'Recommended every night; at least sometimes in a lifetime', rakat:'2 minimum · by twos · the Prophet\'s pattern: 8 + witr',
    what:'Waking in the night on purpose to stand before Allah while the world sleeps — the prayer of the close ones, the time of answered asking.',
    why:'"The best prayer after the obligatory is the night prayer" (Muslim 1163). "Our Lord descends in the last third of the night: who calls on Me, I answer him" (Bukhari 1145). Aisha رضي الله عنها: he stood until his feet swelled (Bukhari 4837).',
    how:[
      'Sleep first with the witr pending if you are confident of waking — the Prophet ﷺ did both; when he woke, he brushed his teeth (Bukhari 245), made wudu.',
      'Pray by twos, as long as you wish, ending the night with witr — "make the LAST of your prayers at night witr" (Bukhari 998).',
      'The most beloved time: the LAST third of the night (Bukhari 1145) — before Fajr.',
      'Recite from the Quran what is easy — the night is long; the Prophet\'s night recitations were whole long surahs (Bukhari 1130).'
    ],
    schools:[
      { g:'All schools', v:'The 11-unit pattern of Aisha\'s report — 8 long units + 3 witr — is the Sunnah itself (Bukhari 1145-1146 · Muslim 738).' }
    ],
    surahs:[],
    refs:'Bukhari 1145 · Muslim 738 & 1163 · the last-third hadith: Bukhari 1145, Muslim 758'
  },
  {
    key:'ishraq', name:'Salat ul-Ishraq — the sunrise reward', ar:'صَلَاة الْإِشْرَاق',
    once:'Whenever you can after a Fajr in congregation', rakat:'2',
    what:'Sit remembering Allah from Fajr until the sun fully rises, then pray 2 units — the reward written is like a complete Hajj and Umrah together.',
    why:'Anas رضي الله عنه: the Prophet ﷺ said "whoever prays Fajr in congregation, then sits remembering Allah until the sun rises and then prays two rak\'ahs, for him is the reward of Hajj and Umrah — complete, complete, complete" (Jami\' at-Tirmidhi 586, hasan sahih).',
    how:[
      'Pray Fajr IN CONGREGATION.',
      'Stay seated in the same place, remembering Allah (dhikr, the morning adhkar) until the sun has fully risen (~15-20 minutes after sunrise time).',
      'Pray 2 units — quietly, in the masjid or where you sat.'
    ],
    schools:[{ g:'All schools', v:'The reward is tied by the hadith to congregation + sitting + 2 units — the three together.' }],
    surahs:[],
    refs:'Tirmidhi 586 (hasan sahih) · Muslim 720'
  },
  {
    key:'duha', name:'Salat ud-Duha — the mid-morning light', ar:'صَلَاة الضُّحَى',
    once:'4 rak\'ahs whenever you wish', rakat:'2 minimum · 4 commonly · up to 12',
    what:'The forenoon prayer — from when the sun has climbed a spear\'s height until just before Zuhr. The dua time of the late morning.',
    why:'The Prophet ﷺ made it a practice — on the day Makkah was conquered he prayed 8 units of Duha (Umm Hani رضي الله عنها — Muslim 336). Abu Hurairah: "my friend advised me three things I never leave: fasting 3 days a month, Duha, and witr before sleep" (Muslim 721).',
    how:[
      'Any time from ~20 minutes after sunrise until noon — the Prophet ﷺ prayed it when the morning had grown hot (Muslim 336).',
      '2, 4, 6, 8 or 12 units by twos — the minimum is 2 (Abu Dawud 1277), the ceiling 12 (Anas — "up to twelve" Tirmidhi 480).',
      'Keep it light — the sunnah of the voluntary prayers is ease, never burden.'
    ],
    schools:[{ g:'Hanafi', v:'Emphasized as a nafl with great reward — 4 (Ishraq counts as its earliest form).' },{ g:'Shafi\'i', v:'4 minimum recommended on the strength of Umm Hani\'s 8 (Muslim 336).' }],
    surahs:[],
    refs:'Muslim 336 & 721 · Abu Dawud 1277 · Tirmidhi 480'
  },
  {
    key:'tahiyya', name:'Tahiyyat ul-Masjid — greeting the masjid', ar:'تحية المسجد',
    once:'Every masjid entry', rakat:'2',
    what:'Whoever enters a masjid should not sit until they have prayed 2 units — the greeting owed to the House of Allah.',
    why:'The Prophet ﷺ said exactly that (Bukhari 444 · Muslim 714).',
    how:[
      'Enter with the right foot, saying the masjid dua (see Duas → Daily Life).',
      'Before sitting, pray 2 quick units — even if the congregation is mid-speech or you arrived in the forbidden-minutes, the scholars hold these 2 stay permitted as the greeting (the Shafi\'is & Hanbalis; Hanafis defer them at the khutbah moment).'
    ],
    schools:[{ g:'All schools', v:'2 units before sitting; they may replace the Duha/Ishraq if the time overlaps (per most).' }],
    surahs:[],
    refs:'Bukhari 444 · Muslim 714'
  },
  {
    key:'taubah', name:'Salat ut-Taubah — the repentance prayer', ar:'صَلاة التَّوْبَة',
    once:'EVERY time you fall — this is the "at least once" prayer of the sinner\'s return', rakat:'2',
    what:'The prayer of coming back. Sin, then wudu, then 2 units, then istighfar — the door Allah opens wider than the one that closed.',
    why:'The Prophet ﷺ: "There is no servant who commits a sin, then performs wudu well, prays two rak\'ahs and seeks Allah\'s forgiveness, except that Allah forgives him" — then he recited 3:135 ("And those who, when they commit an indecency or wrong themselves, remember Allah and seek forgiveness for their sins — who forgives sins except Allah?"). Jami\' at-Tirmidhi 3006 (hasan).',
    how:[
      'Make wudu — properly, "well", as the hadith says.',
      'Pray 2 units with presence — this is not a ritual; it is a meeting.',
      'Then ask forgiveness openly — the standard istighfar (sayyid al-istighfar, Bukhari 6306) is the highest form.'
    ],
    schools:[{ g:'All schools', v:'One narration (Nasa\'i) adds it may be extended to 4 units; 2 is the transmitted form.' }],
    surahs:[[3,'Aal-Imran (the verse of return)']],
    refs:'Tirmidhi 3006 (hasan) · the ayah: Quran 3:135 · Sayyid al-Istighfar: Bukhari 6306'
  },
  {
    key:'tasbih', name:'Salat ut-Tasbih — the forgiveness of a lifetime', ar:'صَلاة التَّسْبِيح',
    once:'The Prophet\'s ﷺ advice: daily if you can, else weekly, else monthly, else yearly — else ONCE IN A LIFETIME', rakat:'4 (any time; even 2+2 when traveling)',
    what:'The prayer the Prophet ﷺ gave his uncle al-Abbas as a "gift": 4 units carrying the tasbih 300 times — "it expiates sins, past and fresh, intentional and unintentional, small and great".',
    why:'Ibn Abbas رضي الله عنهما: "Should I not give you a gift? The Messenger of Allah ﷺ said to al-Abbas: O uncle, shall I not give you, shall I not grant you, shall I not benefit you — ten qualities: you pray FOUR rak\'ahs, reciting in each Fatiha and a surah; when you finish the recitation say SUBHANALLAHI WALHAMDULILLAHI WA LA ILAHA ILLALLAHU WALLAHU AKBAR fifteen times before bowing…" (Abu Dawud 1297 · Ibn Majah 1386 · Tirmidhi). Grading, honestly: some scholars weakened a chain or two, but Ibn Hajar, Ibn Hajar\'s teachers, Abd al-Haqq, al-Nawawi in one report and (later) al-Albani with total chains accepted it — the majority of hadith masters strengthened it, and the ummah has prayed it for fourteen centuries.',
    how:[
      'The tasbih (say it EXACTLY): سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ — Subḥānallāhi wal-ḥamdu lillāhi wa lā ilāha illallāhu wallāhu akbar.',
      'In EVERY unit: after the opening (thana) — 15×; after the recitation before ruku — 10×; in ruku after its tasbih — 10×; in the first sajdah after its tasbih — 10×; sitting BETWEEN the two sajdahs — 10×; in the second sajdah after its tasbih — 10×; then stand WITHOUT saying it before rising (in the 2nd and 4th units say it AFTER rising, before reciting). Total: 75 per unit × 4 units = 300.',
      'Travelers and the weak may pray 2 units (150 times) for two days.',
      'Any permissible time; the middle of the night is reported from the salaf.'
    ],
    schools:[{ g:'All four schools', v:'Recommended (mustahabb). The Hanafi and Shafi\'i manuals print its method; the practice has continuous acceptance.' }],
    surahs:[],
    refs:'Abu Dawud 1297 · Ibn Majah 1386 · Tirmidhi (its chapter on salat ut-tasbih) · Ibn Hajar & others: strengthened'
  },
  {
    key:'istikhara', name:'Salat ul-Istikhara — asking Allah to choose', ar:'صَلاة الاستخارة',
    once:'Every real crossroads', rakat:'2 + the dua',
    what:'Not "show me a dream" — a formal handing-over of the decision: You know, I do not; You choose for me. Then you PROCEED with what you had intended, and Allah steers it.',
    why:'Jabir رضي الله عنه: "The Prophet ﷺ used to teach us istikhara in all matters as he taught us a surah of the Quran" (Bukhari 1166) — that seriously.',
    how:[
      'Pray 2 nafl units (some mornings best; Fatiha + whatever is easy).',
      'Then raise your hands and say the dua BELOW — the COMPLETE text, nothing cut.',
      'Then act on your intention without a dream-sign: the ease or blockage that follows IS the answer.'
    ],
    dua:{ label:'The COMPLETE dua of Istikhara — Bukhari 1166, nothing omitted',
      ar:'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي — أَوْ قَالَ: عَاجِلِ أَمْرِي وَآجِلِهِ — فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي — أَوْ قَالَ: عَاجِلِ أَمْرِي وَآجِلِهِ — فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ، ثُمَّ أَرْضِنِي بِهِ. وَيُسَمِّي حَاجَتَهُ',
      tr:'Allāhumma innī astakhīruka bi-\'ilmika, wa astaqdiruka bi-qudratika, wa as\'aluka min faḍlika l-\'aẓīm, fa-innaka taqdiru wa lā aqdiru, wa ta\'lamu wa lā a\'lamu, wa anta \'allāmu l-ghuyūb. Allāhumma in kunta ta\'lamu anna hādha l-amra khayrun lī fī dīnī wa ma\'āshī wa \'āqibati amrī — aw qāla: \'ājili amrī wa ājilih — fa-qdurhu lī wa yassirhu lī thumma bārik lī fīh, wa in kunta ta\'lamu anna hādha l-amra sharrun lī fī dīnī wa ma\'āshī wa \'āqibati amrī — aw qāla: \'ājili amrī wa ājilih — faṣrifhu \'annī wa ṣrifnī \'anhu, wa-qdur liya l-khayra ḥaythu kāna, thumma arḍinī bih. (Then name your need.)',
      en:'O Allah, I seek Your guidance by Your knowledge and Your power, and I ask You of Your immense bounty — for You are able and I am not, You know and I do not, and You are the Knower of the unseen. O Allah, if You know that this matter is good for me in my religion, my living and my end — he said: its sooner and its later — then decree it for me, make it easy for me and bless it for me. And if You know it is bad for me in my religion, my living and my end — its sooner and its later — then turn it away from me and turn me away from it, and decree the good for me wherever it is, and make me content with it.',
      ref:'Sahih al-Bukhari 1166 — the full text as Jabir رضي الله عنه transmitted it' },
    schools:[{ g:'All schools', v:'The dua is said AFTER the 2 units, with hands raised, naming the specific matter.' }],
    surahs:[],
    refs:'Bukhari 1166'
  },
  {
    key:'hajah', name:'Salat ul-Hajah — the prayer of need', ar:'صَلاة الحاجة',
    once:'When a need presses', rakat:'2 + the dua',
    what:'A formal asking: 2 units, then the transmitted dua that names the need and sends salawat on the Prophet ﷺ.',
    why:'Transmitted by Tirmidhi 479 and Ibn Majah 1384. Honest note: several hadith masters graded this specific narration weak, while praying two rak\'ahs and asking Allah for any need is unanimously agreed permissible — the scholars simply differ on whether THIS exact dua is a sunnah text.',
    how:[
      'Make wudu, pray 2 units.',
      'Raise hands: praise Allah, send salawat on the Prophet ﷺ, then ask — "there is no god but Allah, the Forbearing, the Generous; glory be to Allah, Lord of the Great Throne; all praise to the Lord of the worlds — O Allah, I ask You for mercy and forgiveness… (then your need)".' ],
    schools:[{ g:'Hanafi & Shafi\'i manuals', v:'Print the dua as mustahabb; the scholars of hadith note the chain question honestly.' }],
    surahs:[],
    refs:'Tirmidhi 479 · Ibn Majah 1384 (chain noted weak by several; the practice agreed)' },
  {
    key:'jumuah', name:'Jumu\'ah — the Friday congregation', ar:'صَلاة الْجُمُعَة',
    once:'Every Friday (replaces the Zuhr fard for those attending)', rakat:'4 sunnah + 2 fard + 4 sunnah + 2 nafl',
    what:'The weekly gathering — fard on every adult male in a town; the khutbah replaces two fard units, then the ghusl and early-arrival sunnahs around it.',
    why:'Quran 62:9: "O you who believe, when the call is made for prayer on Friday, hasten to the remembrance of Allah and leave trade." Bathing on Friday is agreed upon (Bukhari 880-885).',
    how:[
      'Ghusl, best clothes, early walking (each earlier step = a camel\'s worth of reward, Bukhari 881).',
      '4 sunnah muakkadah BEFORE — the constant practice transmitted from Zaid ibn Arqam\'s narration (Tirmidhi & Abu Dawud: "whoever prays 4 before and 4 after…").',
      'The khutbah — listen silently; then 2 fard units with the imam, Quran 62 + 88 (al-Jumu\'ah then al-Munafiqun) are transmitted in its recitation (Muslim 879 reports Sajdah+Insan for FAJR of Friday).',
      'AFTER: 4 sunnah — "when one of you has prayed Jumu\'ah, let him pray four after" (Abu Dawud 1130, Muslim 882) — the Hanafis add 2 more nafl after the 4.',
      'Friday sunnahs outside the prayer: Surah AL-KAHF (18) — "light between the two Fridays" (al-Hakim, sahih); abundant salawat — "the best day the sun rises on is Friday" (Muslim 854).'
    ],
    schools:[
      { g:'Hanafi', v:'4 before + 2 fard + 4 after + 2 nafl.' },
      { g:'Shafi\'i', v:'2+2 before also reported from the salaf; 4 or 2+2 after.' },
      { g:'Women', v:'Jumu\'ah is not obligatory; a woman who attends is rewarded — her Zuhr remains 4 (per the schools\' agreed positions).' }
    ],
    surahs:[[62,'Al-Jumu\'ah'],[63,'Al-Munafiqun'],[18,'Al-Kahf (Friday recitation)'],[32,'As-Sajdah (Fajr of Friday)'],[76,'Al-Insan (Fajr of Friday)']],
    refs:'Quran 62:9 · Bukhari 876-885 · Muslim 854, 879 · Abu Dawud 1130 · the Kahf hadith: al-Hakim 2:399 (sahih)'
  },
  {
    key:'eid', name:'The two Eid prayers', ar:'صَلاة الْعِيد',
    once:'Twice a year — Eid al-Fitr & Eid al-Adha', rakat:'2 — with the extra takbirs',
    what:'Two units, no adhan and no iqamah (Bukhari 978), followed by a khutbah you sit for. The prayer opens with extra takbirs — and here the four schools genuinely differ, BOTH on authentic transmission. The user asked for both options with references — here they are.',
    why:'The Prophet ﷺ established both Eids and ordered everyone out — "even the menstruating girls" attend the place of prayer (Muslim 890).',
    how:[
      'Eat BEFORE Eid al-Fitr (dates, Bukhari 953); fast until AFTER the Eid al-Adha prayer.',
      'Walk, take one road out and a different road back (Bukhari 986).',
      'Takbir on the way — "Allahu akbar, Allahu akbar, la ilaha illallah…" (the days of Dhul-Hijjah carry the takbir of Quran 2:203).',
      'THE TAKBIRS — the two transmitted forms: (A) Shafi\'i · Maliki · Hanbali · Abu Yusuf: 7 extra takbirs in the 1st unit (after the opening, before seeking refuge) and 5 in the 2nd (after rising, before recitation) — from Aisha: "the Prophet ﷺ said takbir seven and five on both Eids, apart from the two takbirs of bowing" (Abu Dawud 1149/1150 · Tirmidhi 536). (B) Abu Hanifa & his student Muhammad: 3 in the 1st unit after the opening (before recitation) and 3 in the 2nd after the recitation, before ruku — the practice of Kufa, transmitted from Ibrahim an-Nakha\'i; Abu Yusuf kept Aisha\'s form.',
      'Recitation transmitted: Eid al-Fitr — AL-A\'LA (87) then AL-GHASHIYAH (88) (Muslim 885). Eid al-Adha — QAF (50) then AL-GHASHIYAH (88) (Muslim 890).',
      'Time: from when the sun is a spear-height high until midday (all schools); place: the open prayer-ground when possible.',
      'Then the khutbah — sit, listen; then celebrate.'
    ],
    schools:[
      { g:'Hanafi', v:'3 + 3 extra takbirs, hands raised at each — Abu Hanifa & Muhammad.' },
      { g:'Shafi\'i · Maliki · Hanbali', v:'7 + 5 extra takbirs — the Aisha hadith (Abu Dawud 1150).' },
      { g:'Abu Yusuf (of the Hanafis)', v:'7 + 5 as well — the schools accept both as sound practice.' }
    ],
    surahs:[[87,'Al-A\'la (Fitr, 1st)'],[88,'Al-Ghashiyah (both, 2nd)'],[50,'Qaf (Adha, 1st)']],
    refs:'Bukhari 978 (no adhan) · Abu Dawud 1149-1150 & Tirmidhi 536 (the takbirs) · Muslim 885 & 890 (recitations) · Bukhari 953, 986'
  },
  {
    key:'taraweeh', name:'Taraweeh — the Ramadan nights', ar:'صَلاة التَّرَاوِيح',
    once:'Every Ramadan night after Isha', rakat:'8 + witr · or 20 + witr — both transmitted',
    what:'The restful Ramadan night prayer prayed in congregation after Isha. The Prophet ﷺ led it a few nights, then stopped AT HOME fearing it would become fard on the ummah (Bukhari 2012) — Umar رضي الله عنه then gathered the people behind Ubayy ibn Ka\'b, and it has been led in the mosques ever since.',
    why:'"Whoever stands (in prayer) Ramadan on faith and seeking reward, his previous sins are forgiven" (Bukhari 37 · Muslim 759).',
    how:[
      'After the Isha witr... careful — in the 20-unit practice the witr comes AFTER taraweeh; in the 8-unit practice likewise at the end.',
      'Two units at a time with short pauses (tarwihah = the rest between sets — the name itself).',
      'A khatm (complete recitation of the Quran) across the month is the sunnah of the salaf — 20 units makes the khatm comfortable.',
      'The last ten nights: itikaf in the masjid (Bukhari 2025-2033), seeking Laylat ul-Qadr in the odd nights (Bukhari 2017).'
    ],
    schools:[
      { g:'Hanafi · South Asia · Turkey · the Ottomans', v:'20 units + 3 witr — the practice of Umar\'s caliphate: Yazid ibn Ruman: "the people stood in the time of Umar with 23 rak\'ahs in Ramadan" (Muwatta, sahih); Bayhaqi authenticated the 20 for the eras of Umar, Uthman and Ali رضي الله عنهم.' },
      { g:'Saudi Arabia & the Salafi practice', v:'8 units + witr — Aisha\'s report: "he did not exceed 11 rak\'ahs in Ramadan or any other month" (Bukhari 2013 · Muslim 738).' },
      { g:'The honest verdict of the schools', v:'Both are sound; the imams of both practices are rewarded. The one condemned case is fighting about it.' }
    ],
    surahs:[],
    refs:'Bukhari 37, 2012-2013 · Muslim 738, 759 · Muwatta (Yazid ibn Ruman) · Bayhaqi as-Sunan al-Kubra'
  },
  {
    key:'awwabin', name:'Awwabin — after Maghrib', ar:'صَلاة الأَوَّابِين',
    once:'Whenever you wish', rakat:'2 — 4 — 6 (the fullest form)',
    what:'The "returners" prayer between Maghrib and Isha. The Prophet ﷺ: whoever prays 6 after Maghrib, it is counted as 12 years of worship; between every two units the devils cry "woe" (Tirmidhi 435-436, hasan).',
    how:['2 minimum, up to 6 after Maghrib, by twos.'],
    schools:[{ g:'Hanafi manuals', v:'6 is the complete awwabin; even 2 is rewarded.' }],
    surahs:[],
    refs:'Tirmidhi 435 (hasan) · Ibn Majah 1374'
  },
  {
    key:'wudu', name:'Tahiyyat ul-Wudu — thanking for the purification', ar:'تحية الوضوء',
    once:'After every wudu', rakat:'2',
    what:'A light 2 units after wudu before sitting. The Prophet ﷺ to Bilal رضي الله عنه: "I entered Paradise and heard your footsteps — what have you done?" — "I never prayed after wudu without praying 2 units" (Bukhari 1149 · Muslim 2458).',
    how:['Make wudu, then immediately 2 quick units.'],
    schools:[{ g:'All schools', v:'Bukhari 1149 is enough — the Tirmidhi 50-form dua after wudu (the shahada + "make me of the repentant") completes it.' }],
    surahs:[],
    refs:'Bukhari 1149 · Muslim 2458'
  },
  {
    key:'janazah', name:'Salat ul-Janazah — the funeral prayer', ar:'صَلاة الْجَنَازَة',
    once:'Fard kifayah on the community for every Muslim who dies', rakat:'No ruku, no sujud — 4 takbirs standing',
    what:'A standing prayer of four takbirs with duas for the deceased — no bowing, no prostration.',
    why:'"Whoever attends the janazah until the prayer has a qirat (reward); whoever stays until the burial has two qirats" (Bukhari 1325 · Muslim 945).',
    how:[
      'Intention, takbir 1: praise Allah quietly + salawat on the Prophet ﷺ.',
      'Takbir 2: the dua for the deceased (the full transmitted dua: "Allahumma-ghfir li-hayyina wa mayyitina…" — for the deceased: "O Allah, forgive him, have mercy on him, give him ease and pardon him…").',
      'Takbir 3: "O Allah, make him our forerunner, a reward and a treasure…".',
      'Takbir 4: "O Allah, do not deprive us of his reward and do not test us after him" — then salam. '
    ],
    schools:[
      { g:'Shafi\'i · Hanbali', v:'Fatiha is recited (after the 1st takbir).' },
      { g:'Hanafi · Maliki', v:'No recitation — the takbirs and duas are silent; the dua of the deceased is longer.' }
    ],
    surahs:[],
    refs:'Bukhari 1245-1325 · Muslim 956-963'
  },
  {
    key:'khawf', name:'Salat ul-Khawf — the prayer of danger', ar:'صَلاة الْخَوْف',
    once:'In battle or genuine danger, in place of the fard', rakat:'The fard, shortened',
    what:'The form Allah Himself revealed for prayer while an enemy is at the gate — Quran 4:102: the Prophet ﷺ led one group behind him while the other guarded, then they switched.',
    how:['One group prays one unit with the imam then completes alone; the other group takes their place — the exact pattern: Quran 4:102.'],
    schools:[{ g:'All schools', v:'The ayah is its source; the manuals vary only in the exact modern application.' }],
    surahs:[[4,'An-Nisa — the ayah of the fear prayer']],
    refs:'Quran 4:102 · Muslim 840-842'
  },
  {
    key:'istisqa', name:'Salat ul-Istisqa — the rain prayer', ar:'صَلاة الِاسْتِسْقَاء',
    once:'In drought', rakat:'2 like Eid + khutbah + dua',
    what:'The imam leads 2 units shaped like Eid (takbirs included), then two khutbahs, then raises hands asking for rain — the transmitted dua: "Allahumma-sqina, Allahumma-sqina ghayra mughbitin…" — "O Allah, give us rain — a wholesome, filling, harmless rain."',
    why:'The Prophet ﷺ\'s own istisqa: the sky had been clear, he raised his hands and the clouds burst (Bukhari 1013, 35-38 of the istisqa chapter).',
    how:['2 units with takbirs as in Eid, khutbah, raised hands, the dua; istighfar brings the water (Quran 11:52).'],
    schools:[{ g:'All schools', v:'Transmitted form; raised hands with the imam turning his cloak is the famous symbol (Muslim 897).' }],
    surahs:[],
    refs:'Bukhari 1013 · Muslim 894-897'
  },
  {
    key:'kusuf', name:'Salat ul-Kusuf — the eclipse prayer', ar:'صَلاة الْكُسُوف',
    once:'Whenever an eclipse occurs', rakat:'2 long units',
    what:'A sign-response: 2 units with very long recitation, then a long ruku, then sujud — repeated — then the imam\'s reminder.',
    why:'At the Prophet\'s ﷺ time a solar eclipse coincided with his son Ibrahim\'s death — he said: "the sun and moon do not eclipse for anyone\'s death; they are two SIGNS of Allah\'s — when you see them, pray" (Bukhari 1053-1056 · Muslim 911).',
    how:['2 units, each with long recitation, long ruku, long sujud; no khutbah in the strongest form; free the masjid with remembrance until it clears.'],
    schools:[{ g:'Hanafi', v:'2 units, silent, long. Shafi\'i: 2 units with khutbah after; recitation aloud.' }],
    surahs:[],
    refs:'Bukhari 1053-1056 · Muslim 911-915'
  }
];

/* ===================== 2 · QURAN & SCIENCE =====================
   "facts in quran which was proven right by science with reference and
   who proved it right and when did they prove everything so people will
   know what was said in quran when it was said and when it was proven
   right and by who" — each card: WHAT THE QURAN SAID (the exact ayah,
   7th century), THE MILESTONE (who, when, what exactly they
   established), and an honest framing of how the two relate. */
const SCI_FACTS = [
  {
    key:'expand', ar:'وَالسَّمَاءَ بَنَيْنَاهَا بِأَيْدٍ وَإِنَّا لَمُوسِعُونَ',
    ayah:'Quran 51:47 — "And the heaven We built with might, and indeed We are EXPANDING it."',
    said:'Revealed in the 7th century (Makkah, before 632 CE). The Arabic says the heaven is being made WIDER — continuous, ongoing expansion.',
    who:'Edwin Hubble — 1929, Mount Wilson Observatory: the redshift of distant galaxies grows with distance; the galaxies are receding from one another; the universe is not static but expanding. The theoretical prediction: Alexander Friedmann (1922) and Georges Lemaître (1927) from Einstein\'s equations.',
    note:'Einstein himself had added a "cosmological constant" in 1917 to FORCE a static universe — and called it his greatest mistake after Hubble. The Quran\'s phrase was written 1300 years before the first telescope.'
  },
  {
    key:'bigbang', ar:'أَوَلَمْ يَرَ الَّذِينَ كَفَرُوا أَنَّ السَّمَاوَاتِ وَالْأَرْضَ كَانَتَا رَتْقًا فَفَتَقْنَاهُمَا ۖ وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ',
    ayah:'Quran 21:30 — "Have those who disbelieved not seen that the heavens and the earth were a JOINED entity, and We SEPARATED them, and We made from water every living thing?"',
    said:'7th century: the heavens and earth were one joined piece that was ripped apart; and every living thing made from water.',
    who:'Georges Lemaître — 1927/1931: the "primeval atom", later called the Big Bang. Edwin Hubble — 1929: the expansion. Arno Penzias & Robert Wilson — 1965, Bell Labs: the cosmic microwave background, the afterglow of the separation — Nobel Prize 1978. The water-of-life part: that life is impossible without water is a founding fact of modern biology (cells are ~70% water).',
    note:'The ayah asks "have they not SEEN" — a challenge to verify. Two claims, both now measurable.'
  },
  {
    key:'orbit', ar:'وَكُلٌّ فِي فَلَكٍ يَسْبَحُونَ',
    ayah:'Quran 21:33 & 36:40 — "… each [of the sun and the moon] SWIMMING in an ORBIT." (36:38: "And the sun runs to its resting place.")',
    said:'7th century: the sun itself MOVES — in an orbit of its own — not fixed at the centre of everything.',
    who:'Copernicus — 1543, "De revolutionibus": the Earth orbits the sun. Galileo — 1610: telescope proof. And the sun\'s own motion: Bertil Lindblad (1926) and Jan Oort (1927): the entire galaxy rotates — the sun carries its planets around the Milky Way\'s centre at ~230 km/s, one full circuit in ~225 million years.',
    note:'"Swimming" — motion inside a medium, self-propelled — is the Quran\'s word for both lights.'
  },
  {
    key:'embryo', ar:'ثُمَّ خَلَقْنَا النُّطْفَةَ عَلَقَةً فَخَلَقْنَا الْعَلَقَةَ مُضْغَةً',
    ayah:'Quran 23:12-14 — "We created him from a nutfa (drop), then a \'alaqa (clinging form), then a mudgha (chewed-like form)…"',
    said:'7th century: human development described as successive STAGES from a drop.',
    who:'Modern embryology: Karl Ernst von Baer — 1828-1837, the founding of developmental science (he discovered the human ovum in 1827). The staged description was examined by Keith L. Moore, professor of anatomy (University of Toronto), who included a segment on Quranic staging in "The Developing Human" (3rd edition, 1982, W.B. Saunders) — the standard embryology textbook of its era.',
    note:'\'Alaqa in Arabic means both "clinging" and "leech-like" — both match the 7-24 day embryo. Honest framing: Dr Moore wrote of the "correspondence" of the terms with the stages; science describes, the Quran said it first and differently from every 7th-century writer.'
  },
  {
    key:'seas', ar:'مَرَجَ الْبَحْرَيْنِ يَلْتَقِيَانِ ۝ بَيْنَهُمَا بَرْزَخٌ لَّا يَبْغِيَانِ',
    ayah:'Quran 55:19-20 — "He released the two seas, meeting; between them is a BARRIER they do not transgress."',
    said:'7th century: two seas that MEET yet do not merge — a partition between them.',
    who:'Modern oceanography: seawater bodies of different density, salinity and temperature meet at straits and pycnoclines without mixing — documented systematically since the early 20th century; the visible example taught in every oceanography course is the Mediterranean\'s warm salty outflow against the Atlantic at the Strait of Gibraltar. The Quran\'s other mention (25:53) says the barrier is "an estuary-partition and FORBIDDEN transgression".',
    note:'Where the two seas meet there is a visible line — sailors knew it looked different; no one before modern instruments knew the water stays unmixed by density layers.'
  },
  {
    key:'iron', ar:'وَأَنزَلْنَا الْحَدِيدَ فِيهِ بَأْسٌ شَدِيدٌ',
    ayah:'Quran 57:25 — "And We SENT DOWN iron, in which is great might and benefits for the people."',
    said:'7th century: iron described as SENT DOWN — the verb used for rain and revelation.',
    who:'Astrophysics of the 20th century: iron is not made in the Earth. It is forged in the cores of massive stars and scattered when they explode as supernovae — the theory of stellar nucleosynthesis: Fred Hoyle (1946, 1954), confirmed by the measured abundance pattern (Suess & Urey 1956; Margaret & Geoffrey Burbidge, William Fowler & Hoyle 1957, "B²FH"). The Earth\'s iron — its core — arrived as pre-solar material from dead stars; iron meteorites are the surviving raw pieces of that delivery.',
    note:'Surah 57 is titled AL-HADID — The Iron. The chapter\'s number in the received order is 57; the footnote of physics: iron\'s most stable isotope mass is also 56-57. The "sent down" was physics before it was written.'
  },
  {
    key:'skin', ar:'كُلَّمَا نَضِجَتْ جُلُودُهُمْ بَدَّلْنَاهُمْ جُلُودًا غَيْرَهَا',
    ayah:'Quran 4:56 — "…whenever their skins are burned away We replace them with new ones, so they may taste the punishment — indeed Allah is Mighty, Wise."',
    said:'7th century: the feeling of burning is located in the SKIN specifically — replacement of skin renews the pain.',
    who:'Physiology of the nervous system: nociceptors — the pain receptors — are concentrated in the skin; the science of pain reception developed from the 19th century (Johannes Müller\'s law of specific nerve energies, 1835) into the 20th century (the gate-control theory, Melzack & Wall, 1965). Deep burns that destroy the skin stop hurting at the destroyed site — the pain returns only where skin regenerates.',
    note:'The ayah\'s precision: only the skin is mentioned as the tasting organ — and no deeper.'
  },
  {
    key:'mountains', ar:'وَالْجِبَالَ أَوْتَادًا',
    ayah:'Quran 78:6-7 — "Have We not made the earth a resting place, and the mountains PEGS?"',
    said:'7th century: mountains described as tent-pegs — a visible top with a hidden body fixing the surface.',
    who:'Geophysics of the 20th century: isostasy — mountains float on the Earth\'s mantle with deep crustal roots (the concept named by Clarence Dutton, 1889; confirmed by gravity surveys through the 20th century). The Airy-Heiskanen model (George Airy 1855, Weikko Heiskanen 1930s): a mountain range has a root several times deeper than its height, exactly like a peg.',
    note:'A peg\'s definition: mostly underground. The Quran\'s word (awtad) is the exact image geophysics measured 12 centuries later.'
  },
  {
    key:'sky', ar:'وَجَعَلْنَا السَّمَاءَ سَقْفًا مَّحْفُوظًا',
    ayah:'Quran 21:32 — "And We made the sky a PROTECTED roof — yet they turn away from its signs."',
    said:'7th century: the sky as a protective ceiling with signs in it.',
    who:'Atmospheric science: the ozone layer — discovered by Henri Buisson & Charles Fabry, 1913; its UV-shielding measured through the 1920s-30s (Sydney Chapman\'s ozone model, 1930) — without it, unfiltered ultraviolet would sterilize the land. The magnetosphere — the Van Allen radiation belts, discovered by Explorer 1, James Van Allen, 1958 — deflects the lethal solar wind. Both shields are "signs" of the sky\'s protection measured only in the 20th century.',
    note:'"Protected" (mahfuz) — a roof whose very function is shielding.'
  },
  {
    key:'fingerprint', ar:'بَلَىٰ قَادِرِينَ عَلَىٰ أَن نُّسَوِّيَ بَنَانَهُ',
    ayah:'Quran 75:3-4 — "Does man think We cannot reassemble his bones? Yes — We are able to restore even his FINGERTIPS."',
    said:'7th century: of the whole body, the FINGERTIPS specifically are singled out for restoration.',
    who:'Forensic science: the uniqueness and permanence of fingerprints — Francis Galton, "Finger Prints", 1892 (establishing the statistical basis that no two prints match); first criminal conviction by fingerprint, Argentina 1892; Scotland Yard adopted it 1901.',
    note:'Of every part, the ayah chooses the one square centimetre science would one day use to identify every human alive.'
  },
  {
    key:'barrier-deep', ar:'أَوْ كَظُلُمَاتٍ فِي بَحْرٍ لُّجِّيٍّ',
    ayah:'Quran 24:40 — "…or like DARKNESSES in a deep sea, wave above wave above wave, covered by clouds — darknesses one above another."',
    said:'7th century: internal waves beneath the sea surface, and darkness layered with depth.',
    who:'Oceanography: internal waves at density interfaces were measured instrumentally in the 20th century (beginning with Fridtjof Nansen\'s Fram expedition observations 1893-96, formalized by Vagn Walfrid Ekman\'s work 1902-1905); the aphotic zone — darkness below ~200 m, in LAYERS of fading light — mapped by 20th-century bathyphotometry.',
    note:'"Wave above wave" — the surface wave, then internal waves, then the dark: the order of depth, named from a desert.'
  },
  {
    key:'honey', ar:'يَخْرُجُ مِن بُطُونِهَا شَرَابٌ مُّخْتَلِفٌ أَلْوَانُهُ فِيهِ شِفَاءٌ لِّلنَّاسِ',
    ayah:'Quran 16:69 — "…from their bellies comes a drink of varying colours, in which is HEALING for people."',
    said:'7th century: honey named as a remedy.',
    who:'Medical research: the antibacterial action of honey — the hydrogen-peroxide system of honey was identified in the early 20th century; modern randomized trials of medical-grade honey on wounds date from the 1990s-2000s (e.g. Cochrane reviews of honey for burns, 2008 & 2015, finding faster healing than standard dressings).',
    note:'One of the two Quranic foods called a healing; the labs caught up in our own century.'
  }
];

/* ===================== 3 · MUSLIM INVENTIONS =====================
   "the inventions of muslims with proven facts and everything" — each
   entry: the person, the date, the DOCUMENTED first, and what it grew
   into. No legends, no inflated claims — verifiable history. */
const INVENTIONS = [
  { key:'algebra', who:'Muhammad ibn Musa al-Khwarizmi', when:'c. 820 CE, Baghdad (House of Wisdom)',
    what:'ALGEBRA — the book "al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabala" established systematic equation-solving as its own science. The word ALGORITHM is literally his name latinized; ALGEBRA is his book\'s word (al-jabr).', q:null,
    proof:'The book survives (Oxford, Bodleian MS); his arithmetic treatise is what carried the Hindu-Arabic numerals to Europe — "algorithmi" appears in every Latin math text after the 12th century.' },
  { key:'optics', who:'Ibn al-Haytham (Alhazen)', when:'c. 1011-1021 CE, Cairo',
    what:'THE SCIENTIFIC METHOD + OPTICS — the "Book of Optics" (Kitab al-Manazir) proved by experiment that vision comes from light entering the eye, not rays leaving it, explained the camera obscura, reflection and refraction, and did it all by systematic EXPERIMENT-then-verification — the method itself is his invention.', q:null,
    proof:'Seven volumes, preserved and translated into Latin (De Aspectibus, ~1200) — it shaped Roger Bacon, Kepler and the European scientific revolution. He is called the "father of modern optics" and "first true scientist" in the standard histories of science.' },
  { key:'surgery', who:'Abul Qasim al-Zahrawi (Abulcasis)', when:'c. 1000 CE, Córdoba',
    what:'MODERN SURGERY — his 30-volume "al-Tasrif" drew 200+ surgical instruments (forceps, scalpels, retractors, the syringe, the vaginal speculum, catgut for internal stitches that the body absorbs) and described procedures from thyroid surgery to caesarean technique.', q:null,
    proof:'al-Tasrif was Europe\'s surgical textbook for 500 years — taught in Salerno and Montpellier until the 17th century.' },
  { key:'hospital', who:'the bimaristan system — Ahmad ibn Tulun hospital', when:'872 CE, Cairo',
    what:'THE TEACHING HOSPITAL — separate wards by illness, physicians on rotating duty, medical records, pharmacy, and free care for all — the template of the modern hospital; earlier ones exist from Baghdad 805 (Harun al-Rashid\'s bimaristan).', q:null,
    proof:'Historians of medicine (e.g. the Oxford/Garfield histories of the hospital) trace the hospital-as-institution to the bimaristans; the Cairo one\'s endowment deed survives.' },
  { key:'university', who:'Fatima al-Fihri', when:'859 CE, Fez, Morocco',
    what:'THE OLDEST DEGREE-GRANTING UNIVERSITY STILL RUNNING — al-Qarawiyyin, founded as a madrasa by a woman merchant\'s daughter, taught degrees in fiqh, grammar, astronomy and medicine.', q:null,
    proof:'UNESCO and Guinness World Records list al-Qarawiyyin as the oldest existing, continually operating degree-granting university; its library (restored 2016) holds 4000+ manuscripts, including a 9th-century Quran.' },
  { key:'camera', who:'Ibn al-Haytham (again — the camera obscura)', when:'c. 1021 CE',
    what:'THE CAMERA\'S ANCESTOR — he built the dark room (al-bayt al-muzlim), projected the image, analysed WHY it inverts, and (with Ibn Sina\'s and later Ibn Rushd\'s work) laid the optics that reached the camera, the telescope and the microscope.', q:null,
    proof:'Book of Optics Book I; the Latin translations seeded the first European cameras obscura (della Porta, 1558).' },
  { key:'crank', who:'Ismail al-Jazari', when:'1206 CE, Artuqid court (Turkey)',
    what:'THE CRANK-SHAFT + ROBOTICS — his "Book of Knowledge of Ingenious Mechanical Devices" shows the first known CRANK-SLIDER mechanism (turning rotary into linear motion — the heart of every engine today), programmable automata (the four robot musicians), the elephant clock, the flush mechanism, the double-acting piston pump.', q:null,
    proof:'The book survives in multiple manuscripts; his devices were reconstructed by modern engineers (Science Museum, Istanbul Museum of the History of Science); the crank mechanism is dated to him by every history of technology.' },
  { key:'windmill', who:'the engineers of Sistan (Persia)', when:'9th century CE',
    what:'THE WINDMILL — the panemone windmill of Sistan, grinding grain and pumping water; the first known wind-powered machinery in the world; Europe\'s windmills (12th century) came after the Crusades\' contact.', q:null,
    proof:'Documented in al-Yaqubi\'s geography (891 CE) and by al-Mas\'udi; the historians of technology (e.g. Lynn White) credit the vertical windmill\'s origin to the Muslim world.' },
  { key:'chemistry', who:'Jabir ibn Hayyan (Geber)', when:'c. 780 CE, Baghdad/Kufa',
    what:'CHEMISTRY AS A LABORATORY SCIENCE — distillation, crystallization, sublimation, filtration; he described sulfuric and nitric acid, built the alembic, and INSISTED on experiment and measurement ("the first essential is that you conduct experiments").', q:null,
    proof:'His corpus (partly later pseudepigrapha — stated honestly) carried chemistry to the Latins ("Geber\'s" texts founded European chemistry); the word ALKALI is Arabic (al-qili).' },
  { key:'flight', who:'Abbas ibn Firnas', when:'875 CE, Córdoba',
    what:'THE FIRST MANNED FLIGHT ATTEMPT — aged ~65, he leapt from a hill with a glider of silk and feathers, flew a distance, landed hard (he had not studied the tail), and understood what was missing. A later account credits him with a working glider design.', q:null,
    proof:'Reported by the historians al-Muqaddasi and Ahmed Mohammed al-Maqqari; a lunar crater is named Ibn Firnas. (The Wright brothers built the first CONTROLLED powered flight in 1903 — he built the first documented attempt.)' },
  { key:'maps', who:'al-Idrisi', when:'1154 CE, Palermo (for King Roger II)',
    what:'THE MOST ACCURATE WORLD MAP OF ITS CENTURY — the Tabula Rogeriana: from Scandinavia to the Sahara, from Britain to China, with distances from explorer interviews — the map Europe used for centuries.', q:null,
    proof:'The book (Nuzhat al-Mushtaq) survives; the map remained more accurate than anything European until the 15th-century portolans.' },
  { key:'stars', who:'Ulugh Beg — the Samarkand observatory', when:'1420s CE, Samarkand',
    what:'THE MOST ACCURATE STAR CATALOGUE OF THE PRE-TELESCOPE WORLD — 1018 stars measured to arc-minutes; his star year (365d 6h 10m 8s) is off by under a minute from modern values.', q:null,
    proof:'The observatory\'s sextant foundation still stands in Samarkand; his catalogue (Zij-i Sultani) was printed in Oxford in 1665 and used by European astronomers.' },
  { key:'coffee', who:'the Sufis of Yemen', when:'15th century, Mokha',
    what:'COFFEE — roasted and brewed to sustain night dhikr; the word itself from Arabic qahwa; Mokha port named the bean.', q:null,
    proof:'Trade records from Mokha; coffee reached Mecca and Cairo by the 1500s, Istanbul by 1555, Venice by 1615 — the trail of the bean is in the customs registers.' },
  { key:'numbers', who:'al-Khwarizmi & al-Uqlidisi — the decimal system carried to the world', when:'9th-10th century',
    what:'THE NUMBERS YOU TYPE — the decimal positional system (with zero) came from India, was systematized, documented and DEMONSTRATED to work for fractions and commerce by the Arabic mathematicians, and reached Europe through their books; Fibonacci\'s Liber Abaci (1202) then convinced the merchants.', q:null,
    proof:'al-Uqlidisi\'s 952 CE manuscript (surviving, Damascus/Leiden) is the earliest known decimal-fraction arithmetic. Honest framing: origin India, systematization and transmission Arabic — the two civilizations share the numerals the whole world now writes.' }
];

/* The surah link helper is injected at render time (see extras.js) so
   every surah chip in the guide OPENS THE APP'S OWN QURAN at that
   surah — "give the surah link so when i click it should open in
   quran". */
