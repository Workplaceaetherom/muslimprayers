/* tasbih.js — v2.20 (user request: "add tasbih… this page should be similar
   with beautiful")
   A Tasbih (digital prayer-bead counter) integrated INTO the app as a full
   page — the visual language follows the user's uploaded tasbih-counter
   design: a deep emerald canvas, a gold "tap to count" bead with a ring of
   33 rotating beads that light up as the count advances, a progress ring,
   preset dhikr with Arabic + transliteration + meaning + virtue, category
   chips, search, day / all-time stats, a daily goal, custom dhikr, and
   every count persisted (per-dhikr, daily, all-time) in the app's Store.
   Listen: every dhikr has a LISTEN button that reads the Arabic then the
   meaning through the SAME one-at-a-time TTS chain as every other voice
   in the app (starting it stops any other sound instantly). */
'use strict';

/* ---- the dhikr library (adapted from the user's uploaded design, with
     the source of every virtue noted) ---- */
const TASBIH_PRESETS = [
  { id:'subhanallah', arabic:'سُبْحَانَ ٱللَّهِ', name:'SubhanAllah', translit:'Subḥānallāh', meaning:'Glory be to Allah', target:33, category:'After Salah', virtue:'Light on the tongue, heavy on the scales.', ref:'Sahih Muslim 597 — "saying it 33 times after prayer"' },
  { id:'alhamdulillah', arabic:'ٱلْحَمْدُ لِلَّهِ', name:'Alhamdulillah', translit:'Alḥamdu lillāh', meaning:'All praise is for Allah', target:33, category:'After Salah', virtue:'The best dhikr is Alhamdulillah.', ref:'Sahih Muslim 2137' },
  { id:'allahuakbar', arabic:'ٱللَّهُ أَكْبَرُ', name:'Allahu Akbar', translit:'Allāhu Akbar', meaning:'Allah is the Greatest', target:34, category:'After Salah', virtue:'Completes the 33/33/34 tasbih after every prayer.', ref:'Sahih Muslim 597' },
  { id:'astaghfirullah', arabic:'أَسْتَغْفِرُ ٱللَّهَ', name:'Astaghfirullah', translit:'Astaghfirullāh', meaning:'I seek forgiveness from Allah', target:100, category:'Forgiveness', virtue:'The Prophet ﷺ sought forgiveness more than 70 times a day.', ref:'Sahih al-Bukhari 6307' },
  { id:'lailahaillallah', arabic:'لَا إِلَٰهَ إِلَّا ٱللَّهُ', name:'La ilaha illallah', translit:'Lā ilāha illallāh', meaning:'There is no god but Allah', target:100, category:'After Salah', virtue:'The best remembrance is La ilaha illallah.', ref:'Jami At-Tirmidhi 3383 (hasan)' },
  { id:'salawat', arabic:'ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', name:'Salawat on the Prophet ﷺ', translit:'Allāhumma ṣalli ʿalā Muḥammad', meaning:'O Allah, send blessings upon Muhammad', target:100, category:'Salawat', virtue:'Whoever sends one blessing upon him, Allah sends ten.', ref:'Sahih Muslim 408' },
  { id:'subhanbihamdihi', arabic:'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ', name:'SubhanAllahi wa bihamdihi', translit:'Subḥānallāhi wa biḥamdihi', meaning:'Glory and praise be to Allah', target:100, category:'Morning & Evening', virtue:'100× a day — sins forgiven even if like sea foam.', ref:'Sahih al-Bukhari 6405' },
  { id:'hawla', arabic:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ', name:'La hawla wa la quwwata illa billah', translit:'Lā ḥawla wa lā quwwata illā billāh', meaning:'There is no power except with Allah', target:100, category:'Protection', virtue:'A treasure from the treasures of Paradise.', ref:'Sahih al-Bukhari 4206' },
  { id:'hasbunallah', arabic:'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ', name:'Hasbunallahu wa ni’mal wakeel', translit:'Ḥasbunallāhu wa niʿmal wakīl', meaning:'Allah is enough for us, the best Guardian', target:100, category:'Protection', virtue:'Said by Ibrahim ﷺ in the fire — "Allah is sufficient for us".', ref:'Quran 3:173 · Sahih al-Bukhari 4563' },
  { id:'ayatulkursi', ayah:[2,255], arabic:'ٱللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ٱلْحَيُّ ٱلْقَيُّومُ', name:'Ayatul Kursi', translit:'Āyat al-Kursī — al-Baqarah 2:255 (complete)', meaning:'The greatest ayah of the Quran — recite it complete', target:1, category:'Quranic', virtue:'Whoever recites it after prayer is under protection until morning.', ref:'Quran 2:255 · an-Nasa’i in al-Kubra 9928 (sahih)' },
  { id:'ikhlas', surah:112, arabic:'قُلْ هُوَ ٱللَّهُ أَحَدٌ', name:'Surah Al-Ikhlas', translit:'Qul huwallāhu Aḥad', meaning:'Say: He is Allah, the One', target:3, category:'Quranic', virtue:'Loved by Allah as equal to a third of the Quran.', ref:'Sahih al-Bukhari 5013' },
  { id:'falaq', surah:113, arabic:'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', name:'Surah Al-Falaq', translit:'Qul aʿūdhu bi rabbil-falaq', meaning:'I seek refuge in the Lord of the daybreak', target:3, category:'Quranic', virtue:'Recited with An-Nas and Al-Ikhlas morning & evening.', ref:'Jami At-Tirmidhi 3575 (hasan sahih)' },
  { id:'nas', surah:114, arabic:'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', name:'Surah An-Nas', translit:'Qul aʿūdhu bi rabbinnās', meaning:'I seek refuge in the Lord of mankind', target:3, category:'Quranic', virtue:'Recited with Al-Falaq and Al-Ikhlas morning & evening.', ref:'Jami At-Tirmidhi 3575 (hasan sahih)' },
  { id:'hayyuqayyum', arabic:'يَا حَيُّ يَا قَيُّومُ', name:'Ya Hayyu Ya Qayyum', translit:'Yā Ḥayyu yā Qayyūm', meaning:'O Ever-Living, O Sustainer of all', target:100, category:'Forgiveness', virtue:'Call upon Allah by His living, sustaining names.', ref:'Jami At-Tirmidhi 3524 (sahih)' },
  { id:'rabbighfirli', arabic:'رَبِّ ٱغْفِرْ لِي وَتُبْ عَلَيَّ', name:'Rabbighfirli wa tub alayya', translit:'Rabbighfir lī wa tub ʿalayya', meaning:'My Lord, forgive me and accept my repentance', target:100, category:'Forgiveness', virtue:'The dua of the Prophet ﷺ in the mihrab.', ref:'Sunan Abu Dawud 1518 (sahih)' },
  { id:'yunusdua', arabic:'لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ ٱلظَّالِمِينَ', name:'Dua of Yunus ﷺ', translit:'Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn', meaning:'There is no god but You, glory be to You — indeed I was wrong', target:100, category:'Forgiveness', virtue:'The call that lifted Yunus ﷺ from three darknesses.', ref:'Quran 21:87-88 · Sahih al-Bukhari 3384' },
  { id:'hasbiyallah', arabic:'حَسْبِيَ ٱللَّهُ لَا إِلَٰهَ إِلَّا هُوَ', name:'Hasbiyallahu la ilaha illa huwa', translit:'Ḥasbiyallāhu lā ilāha illā huwa', meaning:'Allah is enough for me; there is no god but He', target:7, category:'Morning & Evening', virtue:'7× morning & evening — Allah suffices for what worries him.', ref:'Sunan Abu Dawud 5081 (sahih)' },
  { id:'kalimatillah', arabic:'أَعُوذُ بِكَلِمَاتِ ٱللَّهِ ٱلتَّامَّاتِ', name:"A'udhu bi kalimatillah", translit:"Aʿūdhu bikalimātillāhit-tāmmāt", meaning:'I seek refuge in Allah’s perfect words', target:3, category:'Protection', virtue:'Morning & evening — nothing harms him before evening.', ref:'Sahih al-Bukhari 6610' },
  { id:'raditu', arabic:'رَضِيتُ بِٱللَّهِ رَبًّا وَبِٱلْإِسْلَامِ دِينًا', name:'Raditu billahi rabban', translit:'Raḍītu billāhi rabban', meaning:'I am pleased with Allah as Lord, Islam as religion', target:3, category:'Morning & Evening', virtue:'3× morning & evening — right upon Allah to please him.', ref:'Sunan Abu Dawud 5072 · Jami At-Tirmidhi 3389 (hasan)' },
  { id:'subhanazim', arabic:'سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ', name:'SubhanAllahil Azim', translit:'Subḥānallāhil ʿAẓīm', meaning:'Glory be to Allah, the Magnificent', target:100, category:'Gratitude', virtue:'Two phrases light on the tongue, heavy on the scale.', ref:'Sahih al-Bukhari 6406' },
  { id:'alhamdukathiran', arabic:'ٱلْحَمْدُ لِلَّهِ كَثِيرًا', name:'Alhamdulillahi kathiran', translit:'Alḥamdu lillāhi kathīran', meaning:'All praise is for Allah, abundantly', target:100, category:'Gratitude', virtue:'Abundant praise for abundant blessing.', ref:'Sunan Abu Dawud 2409 (sahih)' },
  { id:'astaghfiratubu', arabic:'أَسْتَغْفِرُ ٱللَّهَ وَأَتُوبُ إِلَيْهِ', name:'Astaghfirullah wa atubu ilayh', translit:'Astaghfirullāha wa atūbu ilayh', meaning:'I seek Allah’s forgiveness and turn to Him', target:100, category:'Forgiveness', virtue:'The Prophet ﷺ said it 100× in one sitting.', ref:'Sahih Muslim 2702' },
  { id:'bismillah', arabic:'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', name:'Bismillahir Rahmanir Rahim', translit:'Bismillāhir Raḥmānir Raḥīm', meaning:'In the name of Allah, the Most Gracious, the Most Merciful', target:100, category:'Gratitude', virtue:'Begin every good act with the name of Allah.', ref:'Sunan Abu Dawud 4980 (sahih)' },
  { id:'allahummainni', arabic:'ٱللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا', name:"Allahumma inni as'aluka ilman nafi'an", translit:"Allāhumma innī asʾaluka ʿilman nāfiʿan", meaning:'O Allah, I ask You for beneficial knowledge', target:1, category:'Morning & Evening', virtue:'A morning dua for knowledge, provision and accepted deeds.', ref:'Sunan Ibn Majah 925 (sahih)' },
  /* v2.43: ten more presets — the master istighfar, the dhikr of
     Juwairiyah, the four phrases, sleep duas (new Sleep category),
     Al-Kafirun and praise in every state. */
  { id:'sayyidistighfar', arabic:'ٱللَّهُمَّ أَنتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا ٱسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَٱغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ ٱلذُّنُوبَ إِلَّا أَنتَ', name:'Sayyid al-Istighfar', translit:'Sayyid al-Istighfar — the master of all seeking-forgiveness', meaning:'O Allah, You are my Lord, there is no god but You; You created me and I am Your servant... Forgive me — none forgives sins but You', target:1, category:'Morning & Evening', virtue:'Whoever says it by day with conviction and dies that day enters Paradise (same for night).', ref:'Sahih al-Bukhari 6306' },
  { id:'adada', arabic:'سُبْحَانَ ٱللَّهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', name:'SubhanAllahi \'adada khalqihi', translit:'Subḥānallāhi ʿadada khalqihi', meaning:'Glory be to Allah by the count of His creation, His pleasure, the weight of His Throne and the ink of His words', target:3, category:'Morning & Evening', virtue:'Said after Fajr — it outweighs a whole morning of dhikr (the dua of Juwairiyah رضي الله عنها).', ref:'Sahih Muslim 2726' },
  { id:'arba', arabic:'سُبْحَانَ ٱللَّهِ وَٱلْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا ٱللَّهُ وَٱللَّهُ أَكْبَرُ', name:'The four phrases together', translit:'Subḥānallāhi walḥamdu lillāhi wa lā ilāha illallāhu wallāhu akbar', meaning:'Glory be to Allah, all praise to Allah, there is no god but Allah, Allah is the Greatest', target:100, category:'After Salah', virtue:'The most beloved words to Allah — together they are light on the tongue.', ref:'Sahih Muslim 2695' },
  { id:'wahdahu', arabic:'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', name:'La ilaha illallahu wahdahu', translit:'Lā ilāha illallāhu waḥdahu lā sharīka lah', meaning:'There is no god but Allah alone, no partner; His is the dominion and the praise, He is over all things capable', target:10, category:'After Salah', virtue:'10× = like freeing slaves; 100× = protection for the day (with ayat after it).', ref:'Sahih Muslim 2691' },
  { id:'asbahna', arabic:'أَصْبَحْنَا وَأَصْبَحَ ٱلْمُلْكُ لِلَّهِ، وَٱلْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', name:'Asbahna wal-mulku lillah', translit:'Aṣbaḥnā wal-mulku lillāh', meaning:'We have entered the morning, and the dominion belongs to Allah; all praise to Allah; there is no god but Allah alone, no partner', target:1, category:'Morning & Evening', virtue:'Then ask for the good of the day and refuge from its evil — nothing harms before evening.', ref:'Sunan Abu Dawud 5061 (sahih)' },
  { id:'mawtnusahya', arabic:'بِٱسْمِكَ ٱللَّهُمَّ أَمُوتُ وَأَحْيَا', name:'Bismika Allahumma amutu wa ahya', translit:'Bismika Allāhumma amūtu wa aḥyā', meaning:'In Your name, O Allah, I die and I live', target:1, category:'Sleep', virtue:'The Prophet ﷺ would place his hand under his cheek and say this at sleep.', ref:'Sahih al-Bukhari 6324' },
  { id:'qinialadhab', arabic:'ٱللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', name:'Allahumma qini \'adhabak', translit:'Allāhumma qinī ʿadhābaka yawma tabʿathu ʿibādak', meaning:'O Allah, shield me from Your punishment on the day You raise Your servants', target:3, category:'Sleep', virtue:'Said with the hand on the cheek — the sleep dua of the Prophet ﷺ.', ref:'Sahih al-Bukhari 6324' },
  { id:'subhanalmalik', arabic:'سُبْحَانَ ٱلْمَلِكِ ٱلْقُدُّوسِ', name:'Subhanal-Malikil-Quddus', translit:'Subḥānal-Malikil-Quddūs', meaning:'Glory be to the King, the Most Holy', target:3, category:'Sleep', virtue:'The Prophet ﷺ said it three times, raising his voice, at the end of the night prayer.', ref:'Sunan Abu Dawud 1430 (sahih)' },
  { id:'kafirun', arabic:'قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ', name:'Surah Al-Kafirun', translit:'Qul yā ayyuhal-kāfirūn', meaning:'Say: O disbelievers — the complete surah (109) of pure tawhid', target:3, category:'Quranic', virtue:'Reciting it = a QUARTER of the Quran in reward; recite before sleep with Al-Ikhlas and Al-Falaq.', ref:'Sahih Muslim 811' },
  { id:'hamdakullihal', arabic:'ٱلْحَمْدُ لِلَّهِ عَلَىٰ كُلِّ حَالٍ', name:'Alhamdulillahi \'ala kulli hal', translit:'Alḥamdu lillāhi ʿalā kulli ḥāl', meaning:'All praise is for Allah in every state', target:100, category:'Gratitude', virtue:'Praise in every condition — blessing and trial alike; a mark of the believer.', ref:'Sunan Ibn Majah 3803 (sahih)' },
  /* ---- v2.47: six more PROVEN, authenticated presets (each with its source) ---- */
  { id:'tahleel100', arabic:'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', name:'The Tahlīl (100×)', translit:'Lā ilāha illallāhu waḥdahū lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shay\'in qadīr', meaning:'There is no god but Allah alone, no partner has He; His is the sovereignty and His is the praise, and He is over all things capable', target:100, category:'After Salah', virtue:'Said 100× a day: the reward of freeing ten slaves, a hundred good deeds written, a hundred bad deeds erased, and protection from Satan all day.', ref:'Sahih al-Bukhari 3293' },
  { id:'adadakhalqihi', arabic:'سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ', name:'SubhanAllahi bi-\'adadi khalqihi', translit:'Subḥānallāhi wa biḥamdih, ʿadada khalqih, wa riḍā nafsih, wa zinata ʿarshih, wa midāda kalimātih', meaning:'Glory and praise to Allah — as many as His creation, as pleases Him, as befits the weight of His Throne and the ink of His words', target:3, category:'Morning & Evening', virtue:'The tasbih of Juwayriyah — "it is greater than your worship all morning" (the Prophet ﷺ said this to her).', ref:'Sahih Muslim 2726' },
  { id:'duroodibrahimi', arabic:'ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ', name:'Salawat al-Ibrahimiyyah', translit:'Allāhumma ṣalli ʿalā Muḥammadin wa ʿalā āli Muḥammad, kamā ṣallayta ʿalā Ibrāhīma wa ʿalā āli Ibrāhīm, innaka Ḥamīdum-Majīd', meaning:'O Allah, send blessings upon Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim', target:10, category:'Salawat', virtue:'The complete salawat of the salah itself — the one the Companions asked the Prophet ﷺ to teach them.', ref:'Sahih al-Bukhari 3370' },
  { id:'bismillahlayadurru', arabic:'بِسْمِ ٱللَّهِ ٱلَّذِي لَا يَضُرُّ مَعَ ٱسْمِهِ شَيْءٌ فِي ٱلْأَرْضِ وَلَا فِي ٱلسَّمَآءِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ', name:'Bismillahilladhi la yadurru', translit:'Bismillāhil-ladhī lā yaḍurru maʿa ismih shay\'un fil-arḍi wa lā fis-samā\', wa huwas-Samīʿul-ʿAlīm', meaning:'In the name of Allah, with whose name nothing on earth or in heaven can harm — and He is the Hearing, the Knowing', target:3, category:'Protection', virtue:'Three times morning and evening — nothing harms him, the Prophet ﷺ promised, and the sudden affliction will not reach him.', ref:'Sunan Abu Dawud 5088 (hasan sahih)' },
  { id:'arbakalimat', arabic:'سُبْحَانَ ٱللَّهِ وَٱلْحَمْدُ لِلَّهِ وَلَا إِلَٰهَ إِلَّا ٱللَّهُ وَٱللَّهُ أَكْبَرُ', name:'The four dearest words', translit:'Subḥānallāh, wal-ḥamdu lillāh, wa lā ilāha illallāh, wallāhu Akbar', meaning:'Glory be to Allah, all praise is for Allah, there is no god but Allah, Allah is the Greatest', target:10, category:'After Salah', virtue:'The words most beloved to Allah — the Prophet ﷺ named these four, unbothered by which he begins with.', ref:'Sahih Muslim 2695' },
  { id:'ainni', arabic:'ٱللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', name:'Allahumma a\'inni (the counsel to Mu\'adh)', translit:'Allāhumma a\'innī ʿalā dhikrika wa shukrika wa ḥusni ʿibādatik', meaning:'O Allah, help me to remember You, to thank You, and to worship You in the finest way', target:5, category:'After Salah', virtue:'"By Allah I love you — never leave saying this at the end of every salah": the Prophet\'s ﷺ parting counsel to Mu\'adh ibn Jabal رضي الله عنه.', ref:'Sunan Abu Dawud 1522 (sahih)' },
  /* ---- v2.48: six more PROVEN presets + the new Daily Life section (each
     checked against its source — the user's rule: "everything from Quran
     and authentic hadith, whatever is needed so we can do zikr") ---- */
  { id:'palm', arabic:'سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ وَبِحَمْدِهِ', name:"SubhanAllahil-'Azim wa bihamdih", translit:'Subḥānallāhil-ʿAẓīm wa biḥamdih', meaning:'Glory and praise be to Allah, the Magnificent', target:100, category:'Gratitude', virtue:'"Whoever says it, a palm tree is planted for him in Paradise" — the Prophet\'s ﷺ promise.', ref:'Jami At-Tirmidhi 3465 (hasan)' },
  { id:'wudushahada', arabic:'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', name:'The dhikr after wudu', translit:'Ash-hadu an lā ilāha illallāhu waḥdahu lā sharīka lah, wa ash-hadu anna Muḥammadan ʿabduhu wa rasūluh', meaning:'I bear witness that there is no god but Allah alone, no partner has He, and that Muhammad is His servant and Messenger', target:1, category:'Daily Life', virtue:'Said after wudu: the eight gates of Paradise are opened — he enters by whichever he wishes.', ref:'Sahih Muslim 234' },
  { id:'leavehome', arabic:'بِسْمِ ٱللَّهِ تَوَكَّلْتُ عَلَىٰ ٱللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ', name:'Leaving the house', translit:'Bismillāhi tawakkaltu ʿalallāh, wa lā ḥawla wa lā quwwata illā billāh', meaning:'In the name of Allah, I place my trust in Allah; there is no power except with Allah', target:1, category:'Daily Life', virtue:'"You are guided, sufficed and protected" — and Satan keeps away from him the rest of the day.', ref:'Sunan Abu Dawud 5095 · Jami At-Tirmidhi 3426 (sahih)' },
  { id:'market', arabic:'لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ ٱلْمُلْكُ وَلَهُ ٱلْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ حَيٌّ لَا يَمُوتُ بِيَدِهِ ٱلْخَيْرُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', name:'The market dhikr', translit:'Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu, yuḥyī wa yumīt, wa huwa ḥayyun lā yamūt, bi-yadihil-khayru wa huwa ʿalā kulli shay\'in qadīr', meaning:'There is no god but Allah alone, no partner; His is the dominion and the praise; He gives life and death; He is the Ever-Living who never dies; in His hand is all good, and He is over all things capable', target:1, category:'Daily Life', virtue:'A million good deeds written, a million bad deeds wiped, a million degrees raised — and a house in Paradise built for him.', ref:'Jami At-Tirmidhi 3428 (hasan)' },
  { id:'afteradhan', arabic:'ٱللَّهُمَّ رَبَّ هَٰذِهِ ٱلدَّعْوَةِ ٱلتَّامَّةِ وَٱلصَّلَوٰةِ ٱلْقَآئِمَةِ آتِ مُحَمَّدًا ٱلْوَسِيلَةَ وَٱلْفَضِيلَةَ وَٱبْعَثْهُ مَقَامًا مَحْمُودًا ٱلَّذِي وَعَدْتَهُ', name:'After the adhan', translit:'Allāhumma rabba hādhihid-daʿwatit-tāmmati waṣ-ṣalātil-qā\'imah, āti Muḥammadanil-wasīlata wal-faḍīlah, wabʿathhu maqāman maḥmūdanil-ladhī waʿadtah', meaning:'O Allah, Lord of this perfect call and the prayer to be offered, grant Muhammad the intercession and favour, and raise him to the praised station You promised him', target:1, category:'Daily Life', virtue:'"Whoever says it after the adhan, my intercession is for him on the Day of Resurrection."', ref:'Sahih al-Bukhari 614' },
  { id:'wake', arabic:'ٱلْحَمْدُ لِلَّهِ ٱلَّذِيٓ أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ', name:'Waking from sleep', translit:'Alḥamdu lillāhil-ladhī aḥyānā baʿda mā amātanā wa ilayhin-nushūr', meaning:'All praise is for Allah who gave us life after He took it, and to Him is the resurrection', target:1, category:'Daily Life', virtue:'The first words of the morning — the Prophet\'s ﷺ dhikr upon waking.', ref:'Sahih al-Bukhari 6312' },
];
const TASBIH_CATS = ['All','After Salah','Morning & Evening','Daily Life','Forgiveness','Gratitude','Protection','Salawat','Quranic','Sleep'];
/* v2.48: a modern SVG mark for every section tile (the user's rule:
   "with modern svg icons … simple but has everything") */
const TASBIH_CAT_ICONS = {
  'All': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
  'After Salah': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16M12 3.5 3 10h18z"/><path d="M5 10v11h14V10"/></svg>',
  'Morning & Evening': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  'Daily Life': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"/><path d="M5.5 9.5V20h13V9.5"/></svg>',
  'Forgiveness': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3.5C20 16.2 12 21 12 21z"/></svg>',
  'Gratitude': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-8.5-4.8-8.5-10A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8.5 3.5c0 5.2-8.5 10-8.5 10z"/></svg>',
  'Protection': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 20 6v6c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V6z"/></svg>',
  'Salawat': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 2.5 5.3 5.8.7-4.3 4 1.2 5.7L12 16.3l-5.2 2.9 1.2-5.7-4.3-4 5.8-.7z"/></svg>',
  'Quranic': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.8-5-2-8-1.5v14c3-.5 6-.3 8 1.5 2-1.8 5-2 8-1.5v-14c-3-.5-6-.3-8 1.5z"/><path d="M12 6v14"/></svg>',
  'Sleep': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 1 1 10 5a6.5 6.5 0 0 0 9.5 9.5z"/></svg>'
};

/* ---- state (persisted) ---- */
function tasbihDefault() {
  return { activeId:'subhanallah', current:0, dayTotal:0, allTime:0,
    roundsToday:0, perDhikr:{}, dayKey:tasbihDayKey(), streak:0,
    custom:[], dailyGoal:300, last5:[] };
}
function tasbihDayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function tasbihState() {
  const s = Object.assign(tasbihDefault(), Store.get('tasbih', {}));
  if (s.dayKey !== tasbihDayKey()) {
    /* new day → roll the totals; remember yesterday for the streak.
       v2.48: Menstruation mode (Settings → Personal, women only) PAUSES the
       streak instead of breaking it — a paused day is not a missed day. */
    const yesterday = s.dayTotal > 0 || (typeof haydPaused === 'function' && haydPaused());
    s.streak = yesterday ? (s.streak || 0) + 1 : 0;
    s.dayKey = tasbihDayKey(); s.dayTotal = 0; s.roundsToday = 0; s.current = 0;
  }
  return s;
}
function tasbihSave(s) { Store.set('tasbih', s); }
function tasbihActive(s) {
  const all = TASBIH_PRESETS.concat(s.custom || []);
  return all.find(d => d.id === s.activeId) || TASBIH_PRESETS[0];
}

/* ---- v2.21 Listen: the RECITER'S VOICE, or NO button at all.
   (user request: "in tasbih either get reciters voice or remove listen
   button from there") Every dhikr that is a Quran ayah streams that ayah
   from the same everyayah CDN the Quran page uses, in the user's chosen
   reciter. Dhikr with no ayah mapping renders WITHOUT a Listen button —
   never the TTS robot voice. ---- */
let tasbihTtsOn = null;
const TASBIH_AUDIO = {
  /* v2.22 (user report: "in tasbih where you gave listen button it is
     playing more than what it is showing"): a Listen button appears ONLY
     when the reciter's audio is EXACTLY the text on the card — i.e. the
     dhikr IS the whole ayah, word for word. A dhikr that is only the
     OPENING of a longer ayah, or a prophetic phrase the reciter would
     read in context (playing far more than shown), gets NO button.
     [surah, ayah] = the dhikr is that full ayah; null = no button. */
  subhanallah:    null,                    /* prophetic phrase — no button */
  alhamdulillah:  null,                    /* a phrase, not the full 1:2 ayah */
  allahuakbar:    null,
  astaghfirullah: null,
  lailahaillallah:null,                     /* the dhikr is longer than 112:1 */
  salawat:        null,                     /* the full 33:56 ayah is longer */
  subhanbihamdihi:null,
  hawla:          null,
  hasbunallah:    null,
  ayatulkursi:    [2, 255],                 /* v2.23: the COMPLETE ayah is shown → its audio */
  ikhlas:         [112, 1],                 /* shown text == the ayah exactly */
  falaq:          [113, 1],
  nas:            [114, 1],
  hayyuqayyum:    null,                     /* two names, not the whole 2:255 */
  rabbighfirli:   null,
  yunusdua:       [21, 87],                 /* the dua IS the whole ayah */
  hasbiyallah:    null,
  kalimatillah:   null,
  raditu:         null,
  subhanazim:     null,
  alhamdukathiran:null,
  astaghfiratubu: null,
  bismillah:      [1, 1],                   /* shown text == the full ayah */
  allahummainni:  null
};
/* v2.23: the COMPLETE text for the dhikr card — a whole-surah dhikr
   shows every ayah joined mushaf-style; a phrase dhikr shows its line. */
function tasbihFullText(d) {
  try {
    if (d && d.surah && typeof window !== 'undefined' && window.QURAN) {
      const sur = window.QURAN.find(x => x.n === d.surah);
      if (sur && sur.ar && sur.ar.length) return sur.ar.join(' ');
    }
    if (d && d.ayah && typeof window !== 'undefined' && window.QURAN) {
      const sur = window.QURAN.find(x => x.n === d.ayah[0]);
      if (sur && sur.ar && sur.ar[d.ayah[1] - 1]) return sur.ar[d.ayah[1] - 1];
    }
  } catch (e) {}
  return d && d.arabic || '';
}
function tasbihAudioUrl(id) {
  const ref = TASBIH_AUDIO[id];
  if (!ref) return null;
  try {
    /* the Quran page's OWN Reciter picker decides the voice — the user's
       chosen reciter reads the dhikr, exactly like the Quran itself. */
    const ed = (typeof RECITERS !== 'undefined' && typeof $ !== 'undefined' && $('q-reciter') && RECITERS[$('q-reciter').value])
      ? RECITERS[$('q-reciter').value].id : 'everyayah:Alafasy_128bps';
    return (typeof ayahAudioUrl === 'function') ? ayahAudioUrl(ref[0], ref[1], ed) : null;
  } catch (e) { return null; }
}
/* v2.27 (user report: "in tasbih listen it's not playing the whole thing
   — for Al-Falaq, Al-Ikhlas, An-Nas it only plays [the first ayah] / only
   Ayatul Kursi"): the CARD shows the whole surah (tasbihFullText joins
   every ayah), but TASBIH_AUDIO mapped only ayah 1, so Listen played a
   fraction of the text on screen. A dhikr that IS a whole surah now gets
   the FULL ayah sequence, played back-to-back in the chosen reciter's
   voice; a dhikr that is a single ayah keeps its one clip. */
function tasbihAudioList(id) {
  const preset = TASBIH_PRESETS.concat((tasbihState && tasbihState().custom) || []).find(x => x.id === id);
  const ref = TASBIH_AUDIO[id];
  if (!ref) return null;
  try {
    const ed = (typeof RECITERS !== 'undefined' && typeof $ !== 'undefined' && $('q-reciter') && RECITERS[$('q-reciter').value])
      ? RECITERS[$('q-reciter').value].id : 'everyayah:Alafasy_128bps';
    if (typeof ayahAudioUrl !== 'function') return null;
    /* whole-surah dhikr → every ayah of that surah, in order */
    if (preset && preset.surah && window.QURAN) {
      const sur = window.QURAN.find(x => x.n === preset.surah);
      if (sur && sur.ayahs) {
        const out = [];
        for (let a = 1; a <= sur.ayahs; a++) out.push(ayahAudioUrl(sur.n, a, ed));
        return out;
      }
    }
    return [ayahAudioUrl(ref[0], ref[1], ed)];
  } catch (e) { return null; }
}
function tasbihListen(id, btn) {
  const s = tasbihState();
  const d = TASBIH_PRESETS.concat(s.custom || []).find(x => x.id === id);
  if (!d) return;
  /* v2.27: whole-surah dhikrs play EVERY ayah (the card shows the whole
     surah); a single-ayah dhikr keeps its one clip. */
  const url = (typeof tasbihAudioList === 'function' ? tasbihAudioList(id) : null) || tasbihAudioUrl(id);
  if (!url) return;
  /* v2.21 (the user's core rule): the SAME dhikr sounding → stop; a
     DIFFERENT dhikr swaps instantly (NetPreview.start stops the old one).
     The old tag-only guard made a second dhikr need two taps. */
  if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'tasbih' && tasbihTtsOn === id && NetPreview.audio && !NetPreview.audio.ended) {
    NetPreview.stop(true); tasbihTtsOn = null; tasbihPaintListen();
    return;
  }
  stopAllAudio('net');
  tasbihTtsOn = id;
  if (typeof NetPreview !== 'undefined') {
    /* NetPreview owns the button paint (Loading… → ■ Stop → restored
       Listen) and reclaims the audio from every other source. */
    NetPreview.start(url, btn, () => { tasbihTtsOn = null; tasbihPaintListen(); }, 'tasbih');
  }
  tasbihPaintListen();
}
function tasbihPaintListen() {
  const netLive = (typeof NetPreview !== 'undefined' && NetPreview.tag === 'tasbih' && NetPreview.audio && !NetPreview.audio.ended);
  document.querySelectorAll('[data-tas-listen]').forEach(b => {
    const on = netLive && tasbihTtsOn === b.dataset.tasListen;
    b.classList.toggle('playing', on);
    /* NetPreview paints the LIVE button itself; the others just reset */
    if (!netLive && b.innerHTML.indexOf('Loading') < 0 && b.innerHTML.indexOf('■') < 0) {
      b.innerHTML = (window.ICONS ? ICONS.volume : '') + '<span>Listen</span>';
    }
  });
}

/* ---- the main count action ---- */
function tasbihTap() {
  const s = tasbihState();
  const d = tasbihActive(s);
  const next = s.current + 1;
  const goalHit = s.dayTotal < s.dailyGoal && s.dayTotal + 1 >= s.dailyGoal;
  if (d.target && next >= d.target) {
    /* set complete → advance to the next dhikr, remember the round */
    s.roundsToday++; s.last5 = [{ name:d.name, target:d.target, time:Date.now() }].concat(s.last5 || []).slice(0,5);
    const all = TASBIH_PRESETS.concat(s.custom || []);
    const idx = Math.max(0, all.findIndex(x => x.id === d.id));
    s.activeId = all[(idx + 1) % all.length].id;
    s.current = 0;
    try { if (navigator.vibrate) navigator.vibrate([45,40,90]); } catch (e) {}
    toast('Set complete — ' + d.target + '× ' + d.name, 2000);
  } else {
    s.current = next;
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) {}
  }
  s.dayTotal++; s.allTime++;
  s.perDhikr = Object.assign({}, s.perDhikr);
  s.perDhikr[d.id] = (s.perDhikr[d.id] || 0) + 1;
  tasbihSave(s);
  if (goalHit) toast('Daily goal reached — ' + s.dailyGoal + ' dhikr today. Alhamdulillah.', 3000);
  tasbihRender();
}
function tasbihUndo() {
  const s = tasbihState();
  if (s.current > 0) s.current--;
  else if (s.dayTotal > 0) { toast('Nothing to undo in this set'); return; }
  else return;
  if (s.dayTotal > 0) s.dayTotal--;
  if (s.allTime > 0) s.allTime--;
  tasbihSave(s); tasbihRender();
}
function tasbihReset() {
  const s = tasbihState();
  s.current = 0; tasbihSave(s); tasbihRender();
  toast('Count reset for this set');
}
function tasbihPick(id) {
  const s = tasbihState();
  if (s.activeId === id) return;
  s.activeId = id; s.current = 0;
  /* V31 (user report: "if im playing any of these when i click x or
     leave page it should stop immediately"): switching the dhikr stops
     the old dhikr's reciter clip at once — the new card owns the sound. */
  try {
    if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'tasbih') {
      NetPreview.stop(true);
    }
  } catch (e) {}
  tasbihTtsOn = null;
  try { tasbihPaintListen(); } catch (e) {}
  tasbihSave(s); tasbihRender();
}

/* ---- render ---- */
function tasbihRender() {
  const wrap = $('tasbih-body'); if (!wrap) return;
  const s = tasbihState();
  const d = tasbihActive(s);
  const pct = d.target ? Math.min(100, Math.round(s.current / d.target * 100)) : 0;
  const left = d.target ? Math.max(0, d.target - s.current) : 0;
  const beads = 33;
  const beadEls = [];
  for (let i = 0; i < beads; i++) {
    const deg = i * 360 / beads;
    const lit = i < (s.current % 33 || (s.current && s.current % 33 === 0 ? 33 : 0)) || (d.target && s.current >= d.target);
    const isNext = i === s.current % 33;
    beadEls.push('<span class="tas-bead' + (lit ? ' lit' : '') + (isNext ? ' next' : '') + '" style="transform:translate(-50%,-50%) rotate(' + deg + 'deg) translateY(-188%) rotate(' + (-deg) + 'deg)"></span>');
  }
  wrap.innerHTML =
    '<div class="tas-ring-wrap">' +
      '<div class="tas-beads">' + beadEls.join('') + '</div>' +
      '<svg class="tas-progress" viewBox="0 0 100 100" aria-hidden="true">' +
        '<circle class="tp-bg" cx="50" cy="50" r="47"></circle>' +
        '<circle class="tp-fg" cx="50" cy="50" r="47" style="stroke-dasharray:295.3;stroke-dashoffset:' + (295.3 * (1 - pct/100)) + '"></circle>' +
      '</svg>' +
      '<button type="button" class="tas-tap" id="tas-tap" aria-label="Tap to count ' + esc(d.name) + '. Current count ' + s.current + '.">' +
        '<span class="tas-tap-label">Tap to count</span>' +
        '<span class="tas-tap-count" id="tas-count">' + s.current + '</span>' +
        '<span class="tas-tap-sub">' + (d.target ? ('of ' + d.target + ' · ' + left + ' left') : 'free count') + '</span>' +
      '</button>' +
    '</div>' +
    '<div class="tas-dhikr-card">' +
      /* v2.23 (user request: "in tasbih you give names of surah — give the
         FULL surah so they can dhikr without leaving the page; do not
         leave the dhikr incomplete, no hints"): Quranic dhikr that IS a
         whole surah shows every ayah, complete, right in the card. */
      '<div class="tas-dhikr-ar" dir="rtl">' + esc(tasbihFullText(d)) + '</div>' +
      '<div class="tas-dhikr-name">' + esc(d.name) + '</div>' +
      '<div class="tas-dhikr-tr">' + esc(d.translit || '') + '</div>' +
      '<div class="tas-dhikr-mean">' + esc(d.meaning) + '</div>' +
      '<div class="tas-dhikr-virtue">✦ ' + esc(d.virtue || '') + '</div>' +
      '<div class="tas-dhikr-ref">' + esc(d.ref || '') + '</div>' +
      /* v2.21: reciter voice or NO button — the ayah-mapped dhikr only */
      (tasbihAudioUrl(d.id) ? '<button type="button" class="tas-listen" data-tas-listen="' + esc(d.id) + '">' + ICONS.volume + '<span>Listen</span></button>' : '') +
    '</div>' +
    '<div class="tas-ctl">' +
      '<button type="button" class="tas-chipbtn" id="tas-undo">↶ Undo</button>' +
      '<button type="button" class="tas-chipbtn" id="tas-reset">Reset</button>' +
      '<button type="button" class="tas-chipbtn" id="tas-prev-dhikr">‹ Prev dhikr</button>' +
      '<button type="button" class="tas-chipbtn" id="tas-next-dhikr">Next dhikr ›</button>' +
    '</div>' +
    '<div class="tas-stats">' +
      '<div class="tas-stat"><b>' + (s.dayTotal || 0) + '</b><span>Today</span></div>' +
      '<div class="tas-stat"><b>' + (s.allTime || 0) + '</b><span>All time</span></div>' +
      '<div class="tas-stat"><b>' + (s.roundsToday || 0) + '</b><span>Rounds today</span></div>' +
      '<div class="tas-stat"><b>' + (s.streak || 0) + '</b><span>Day streak</span></div>' +
    '</div>' +
    '<div class="tas-goal">' +
      '<div class="tas-goal-row"><span>Daily goal</span><b id="tas-goal-num">' + (s.goalSet || s.dailyGoal) + '</b>' +
        '<button type="button" class="tas-goal-set" id="tas-goal-set">Set</button></div>' +
      '<input type="range" id="tas-goal" min="100" max="3000" step="100" value="' + (s.goalSet || s.dailyGoal) + '" aria-label="Daily goal">' +
      '<div class="tas-goal-bar"><i style="width:' + Math.min(100, Math.round((s.dayTotal / Math.max(1, s.goalSet || s.dailyGoal)) * 100)) + '%"></i></div>' +
      ((s.dayTotal >= (s.goalSet || s.dailyGoal))
        ? '<div class="tas-goal-done-label">✓ Goal completed today — ' + s.dayTotal + ' / ' + (s.goalSet || s.dailyGoal) + '. Alhamdulillah!</div>'
        : '<div class="tas-goal-done-label" style="color:var(--muted)">' + s.dayTotal + ' / ' + (s.goalSet || s.dailyGoal) + ' — keep going</div>') +
    '</div>' +
    '<div class="tas-lib-head"><b>The Dhikr Library</b><span>Tap any dhikr to count it</span></div>' +
    '<div class="tas-searchbox"><span class="qsi" data-icon="search"></span><input type="search" id="tas-search" placeholder="Search dhikr, meaning…" autocomplete="off" aria-label="Search dhikr"></div>' +
    /* v2.48 (user request: "same give option on the side below search view as
       tiles or list"): the SAME shared Tiles/List switch as the duas page,
       right below the search bar — it restyles the section tiles and the
       dhikr items at once. */
    '<div class="viewrow">' + (typeof viewSegHtml === 'function' ? viewSegHtml() : '') + '<span class="viewrow-l">View as</span></div>' +
    '<div class="tas-cats" id="tas-cats"></div>' +
    '<div class="tas-lib" id="tas-lib"></div>';

  const tapBtn = $('tas-tap');
  if (tapBtn) tapBtn.onclick = tasbihTap;
  const un = $('tas-undo'); if (un) un.onclick = tasbihUndo;
  const rs = $('tas-reset'); if (rs) rs.onclick = tasbihReset;
  const pd = $('tas-prev-dhikr'), nd = $('tas-next-dhikr');
  const cycle = dir => {
    const st = tasbihState();
    const all = TASBIH_PRESETS.concat(st.custom || []);
    const i = Math.max(0, all.findIndex(x => x.id === st.activeId));
    tasbihPick(all[(i + dir + all.length) % all.length].id);
  };
  if (pd) pd.onclick = () => cycle(-1);
  if (nd) nd.onclick = () => cycle(1);
  const goal = $('tas-goal');
  /* v2.23 (user request: "after selecting I should be able to SET it right
     then — it will see whether I completed or not"): the slider is a live
     PREVIEW; the SET button commits it, then the bar + done label track it. */
  const setBtn = $('tas-goal-set');
  if (setBtn) setBtn.onclick = () => {
    const st = tasbihState();
    st.dailyGoal = +((goal && goal.value) || 300);
    st.goalSet = st.dailyGoal;                    /* what SET locks in */
    tasbihSave(st);
    toast('Daily goal set — ' + st.goalSet + ' dhikr. The bar tracks it from now.');
    tasbihRender();                               /* repaint bar + done label */
  };
  if (goal) goal.oninput = e => {
    const n = $('tas-goal-num'); if (n) n.textContent = e.target.value;   /* preview only */
  };
  wrap.querySelectorAll('[data-tas-listen]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); tasbihListen(b.dataset.tasListen, b); };
  });
  /* V34: the search input is REBUILT by every render (tasbihRender owns
     the whole #tasbih-body innerHTML) — the binding must live HERE, on
     the LIVE element, or the search goes dead after the first tap. The
     query survives in tasbihQuery and is restored into the input. */
  const search = $('tas-search');
  if (search) {
    search.value = tasbihQuery;
    search.oninput = () => {
      tasbihQuery = search.value || '';
      tasbihLib(tasbihState());   /* a light repaint: results + tiles only */
    };
  }
  tasbihPaintListen();
  tasbihLib(s);
  try { applyIcons(); } catch (e) {}
}
let tasbihCat = 'All';
/* V34 (user report: "in tasbih in the dhikr library the search thing is
   not working when there are search results show search results not the
   tiles … when im selecting any tile for example after salah then show
   that remove the tiles just give back button … for all tiles it should
   be the same"): the TILES view is now TWO clean levels —
   · no search → the section tiles alone;
   · a tile tapped → ONLY that section's dhikr + the "All sections" back
     button (the tiles grid is REMOVED from the page, not stacked above);
   · searching → ONLY the results (the tiles step aside), searched across
     EVERY section — the back button clears the search and returns to the
     tiles.
   LIST view stays exactly the one page it always was.
   The search itself was dead after the first re-render: tasbihRender
   replaces the whole #tasbih-body (search box included) on every tap,
   but the input's oninput was bound ONCE in tasbihInit on the FIRST
   input element — every rebuilt input since had no handler at all. The
   binding now lives IN tasbihRender (every render re-arms the live
   input), and the query itself survives re-renders in tasbihQuery. */
let tasbihLibOpen = false;
let tasbihQuery = '';
function tasbihLib(s) {
  const cats = $('tas-cats'), lib = $('tas-lib');
  if (!cats || !lib) return;
  const q = tasbihQuery.trim().toLowerCase();
  const searching = !!q;
  const custom = s.custom || [];
  const all = TASBIH_PRESETS.concat(custom);
  /* v2.48: the view preference (shared with duas) — tiles or list */
  const vm = (typeof viewPref === 'function') ? viewPref() : 'tiles';
  const catCount = c => c === 'All' ? all.length : all.filter(d => d.category === c).length;
  if (vm === 'list') {
    /* LIST: the original chip row + the whole library on one page */
    tasbihLibOpen = false;
    cats.style.display = '';
    cats.className = 'tas-cats';
    cats.innerHTML = TASBIH_CATS.map(c =>
      '<button type="button" class="tas-cat' + (tasbihCat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('');
  } else {
    /* TILES: the section tile grid — GONE while a section is open or a
       search is running (the user's rule: results and sections REPLACE
       the tiles, they never stack under them) */
    cats.style.display = (tasbihLibOpen || searching) ? 'none' : '';
    cats.className = 'tas-catgrid';
    cats.innerHTML = TASBIH_CATS.map(c =>
      '<button type="button" class="tas-cattile' + (tasbihCat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' +
        '<span class="tas-catic">' + (TASBIH_CAT_ICONS[c] || TASBIH_CAT_ICONS['All']) + '</span>' +
        '<span class="tas-catt">' + esc(c) + '</span>' +
        '<span class="tas-catn">' + catCount(c) + ' dhikr</span>' +
      '</button>').join('');
  }
  cats.querySelectorAll('[data-cat]').forEach(b => {
    b.onclick = () => {
      tasbihCat = b.dataset.cat;
      /* tiles mode: a tap opens that section's dhikr — the two-level browse */
      if (vm === 'tiles') tasbihLibOpen = true;
      tasbihRender();
    };
  });
  /* what shows below: list view always; tiles view while a section is
     open or a search is running */
  const showLib = vm === 'list' || tasbihLibOpen || searching;
  lib.style.display = showLib ? '' : 'none';
  if (!showLib) { try { applyIcons(); } catch (e) {} return; }
  /* the filtered list — a SEARCH looks through EVERY section (the
     section chips are a browsing tool, not a search limit); without a
     search, the chosen section (or all) applies */
  const list = all.filter(d => {
    if (q) return (d.name + ' ' + d.meaning + ' ' + (d.translit||'') + ' ' + d.virtue).toLowerCase().includes(q);
    return tasbihCat === 'All' || d.category === tasbihCat;
  });
  lib.className = 'tas-lib' + (vm === 'tiles' ? ' tgrid' : '');
  lib.innerHTML =
    (vm === 'tiles'
      ? '<button type="button" class="dua-back" id="tas-back"><span data-icon="chevL"></span><b>All sections</b></button>' +
        '<div class="dua-sec-head"><b>' + (searching ? 'Search results' : (tasbihCat === 'All' ? 'All dhikr' : tasbihCat)) + '</b>' +
        '<span class="dua-sec-note">' + list.length + (searching ? ' result' + (list.length === 1 ? '' : 's') : ' dhikr') + '</span></div>'
      : '') +
    (list.length ? list.map(d => {
    const active = d.id === s.activeId;
    const cnt = s.perDhikr[d.id] || 0;
    const listen = tasbihAudioUrl(d.id)
      ? '<button type="button" class="tas-mini-listen" data-tas-listen="' + esc(d.id) + '" aria-label="Listen">' + ICONS.volume + '</button>'
      : '';
    if (vm === 'tiles') {
      /* TILE: a card grid — Arabic, name, meaning, the target and Listen */
      return '<div class="tas-tile' + (active ? ' on' : '') + '" data-id="' + esc(d.id) + '">' +
        '<div class="tas-row-ar" dir="rtl">' + esc(tasbihFullText(d)) + '</div>' +
        '<div class="tas-row-name">' + esc(d.name) + '</div>' +
        '<div class="tas-row-tr">' + esc(d.translit || '') + '</div>' +
        '<div class="tas-row-mean">' + esc(d.meaning) + '</div>' +
        '<div class="tas-tile-foot"><span class="tas-row-meta">' + esc(d.category) + (d.target ? ' · ' + d.target + '×' : '') + '</span>' + listen + '</div>' +
      '</div>';
    }
    return '<div class="tas-row' + (active ? ' on' : '') + '" data-id="' + esc(d.id) + '">' +
      '<div class="tas-row-main">' +
        '<div class="tas-row-ar" dir="rtl">' + esc(tasbihFullText(d)) + '</div>' +
        '<div class="tas-row-name">' + esc(d.name) + '</div>' +
        '<div class="tas-row-tr">' + esc(d.translit || '') + '</div>' +
        '<div class="tas-row-mean">' + esc(d.meaning) + '</div>' +
        '<div class="tas-row-meta">' + esc(d.category) + (d.target ? ' · target ' + d.target : '') + (cnt ? ' · counted ' + cnt : '') + '</div>' +
      '</div>' +
      '<div class="tas-row-act">' + listen + '</div>' +
    '</div>';
  }).join('') : '<div class="hint" style="padding:16px;text-align:center">No dhikr matches — try another word.</div>');
  const tb = $('tas-back');
  if (tb) tb.onclick = () => {
    /* back: clears a running search AND closes the open section — back
       to the section tiles, whatever level you came from */
    tasbihQuery = '';
    const inp = $('tas-search');
    if (inp) inp.value = '';
    tasbihLibOpen = false; tasbihCat = 'All';
    tasbihRender();
  };
  lib.querySelectorAll('[data-id]').forEach(r => { r.onclick = () => tasbihPick(r.dataset.id); });
  lib.querySelectorAll('[data-tas-listen]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); tasbihListen(b.dataset.tasListen, b); };
  });
  tasbihPaintListen();
  if (typeof viewSegBind === 'function') viewSegBind($('tasbih-body'), () => tasbihRender());
}
function tasbihInit() {
  if (!$('page-tasbih')) return;
  tasbihRender();
  /* keep the day-roll honest if the app stays open past midnight */
  try {
    if (!window.__tasDayTimer) {
      window.__tasDayTimer = setInterval(() => {
        if (currentPage === 'tasbih') tasbihRender();
      }, 60000);
    }
  } catch (e) {}
}
