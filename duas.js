/* duas.js — v3.1 (v2.48: the coverage audit — "check thoroughly did
   you cover everything from quran and authentic hadith"). 21 more duas:
   12 Quranic (20:114, 23:97-98, 23:118, 14:37, 29:30, 10:88, 5:118,
   3:53, 5:83, 4:75, 17:24, 46:15 — all sliced VERBATIM from both
   mushaf editions) + 9 authentic hadith duas (istikhara Bukhari
   1166, distress Abu Dawud 1555, the four refuges Bukhari 1377 /
   Muslim 589, ruqya Bukhari 5735, visiting the sick Abu Dawud 3106,
   waking Bukhari 6312, travel Muslim 1342, after the adhan Bukhari
   614, and Fatimah's رضي الله عنها tasbih Bukhari 3113).
   v3.0 rebuild spec (verbatim): tiles — Duas of the Prophets (25,
   calligraphy icons, Muhammad ﷺ FIRST then the Quranic order), Sahaba
   incl. the Khulafa-e-Rashideen, Needs, every voice in the Quran, the
   scholars — plus favourites and search; every Quranic dua opens as its
   OWN FULL PAGE (no popups) with the verbatim mushaf text, translit,
   meaning, its exact surah:ayah and the reciter's voice; honorifics
   travel with every name; build-verified: 6,236-verse parity, every
   slice extracted verbatim from BOTH editions, sources verified. */
'use strict';

window.DUA_HERO_AR_U = "وَقَالَ رَبُّكُمُ ٱدْعُونِىٓ أَسْتَجِبْ لَكُمْ";
window.DUA_HERO_AR_I = "وَقَالَ رَبُّكُمُ ادۡعُوۡنِيۡ٘ اَسۡتَجِبۡ لَكُمۡؕ";

const DUA_POOL = [{"id":"m-201","cat":"muhammad","prophet":"muhammad","tags":["guidance","faith","akhirah"],"note":"The dua the Prophet ﷺ called the most comprehensive — \"the best thing one of you can ask for\".","who":"Prophet Muhammad ﷺ","tr":"Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār","en":"Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.","ref":"Quran 2:201 — the most comprehensive dua the Prophet ﷺ taught","vv":[[2,201]],"arU":"رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ","arI":"رَبَّنَا٘ اٰتِنَا فِي الدُّنۡيَا حَسَنَةً وَّفِي الۡاٰخِرَةِ حَسَنَةً وَّقِنَا عَذَابَ النَّارِ","ay":[[2,201]]},{"id":"m-fatiha","cat":"muhammad","prophet":"muhammad","tags":["guidance","faith"],"note":"The greatest sūrah — recited in every unit of every prayer, taught by the Prophet ﷺ himself. The whole plea in one word: guidance.","who":"Prophet Muhammad ﷺ","tr":"Bismillāhir-raḥmānir-raḥīm. Al-ḥamdu lillāhi rabbi l-ʿālamīn. Ar-raḥmānir-raḥīm. Māliki yawmi d-dīn. Iyyāka naʿbudu wa iyyāka nastaʿīn. Ihdinā ṣ-ṣirāṭa l-mustaqīm. Ṣirāṭa l-ladhīna anʿamta ʿalayhim, ghayri l-maghḍūbi ʿalayhim wa laḍ-ḍāllīn.","en":"In the name of Allah, the Entirely Merciful, the Especially Merciful. [All] praise is [due] to Allah, Lord of the worlds - The Entirely Merciful, the Especially Merciful, Sovereign of the Day of Recompense. It is You we worship and You we ask for help. Guide us to the straight path - The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray.","ref":"Quran 1:1–7 — the seven oft-repeated verses (the \"sabʿan min al-mathānī\" of 15:87)","vv":[[1,1,7]],"ay":[[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[1,7]]},{"id":"m-1780","cat":"muhammad","prophet":"muhammad","tags":["guidance","protection","ease"],"note":"Truth in, truth out — entrance, exit and a supporting authority from Allah alone.","who":"Prophet Muhammad ﷺ","tr":"Rabbi adkhilnī mudkhala ṣidqin wa akhrijnī makhraja ṣidqin wajʿal lī min ladunka sulṭānan naṣīrā.","en":"And say, \"My Lord, cause me to enter a sound entrance and to exit a sound exit and grant me from Yourself a supporting authority.\"","ref":"Quran 17:80 — a dua Allah commanded His Prophet ﷺ to recite","vv":[[17,80]],"arU":"رَّبِّ أَدْخِلْنِى مُدْخَلَ صِدْقٍۢ وَأَخْرِجْنِى مُخْرَجَ صِدْقٍۢ وَٱجْعَل لِّى مِن لَّدُنكَ سُلْطَٰنًۭا نَّصِيرًۭا","arI":"رَّبِّ اَدۡخِلۡنِيۡ مُدۡخَلَ صِدۡقٍ وَّاَخۡرِجۡنِيۡ مُخۡرَجَ صِدۡقٍ وَّاجۡعَلۡ لِّيۡ مِنۡ لَّدُنۡكَ سُلۡطٰنًا نَّصِيۡرًا","ay":[[17,80]]},{"id":"m-326","cat":"muhammad","prophet":"muhammad","tags":["faith","akhirah"],"note":"Sovereignty belongs to Allah: He honours and humbles, He merges the night into the day, He brings forth the living from the dead.","who":"Prophet Muhammad ﷺ","tr":"Allāhumma mālika l-mulki tu'til-mulka man tashā'u wa tanziʿul-mulka mimman tashā'u wa tu'izzu man tashā'u wa tudhillu man tashā'u bi-yadika l-khayr...","en":"Say, \"O Allah, Owner of Sovereignty, You give sovereignty to whom You will and You take sovereignty away from whom You will. You honor whom You will and You humble whom You will. In Your hand is [all] good. Indeed, You are over all things competent. You cause the night to enter the day, and You cause the day to enter the night; and You bring the living out of the dead, and You bring the dead out of the living. And You give provision to whom You will without account.\"","ref":"Quran 3:26–27 — a dua Allah commanded His Prophet ﷺ to recite","vv":[[3,26,27]],"arU":"ٱللَّهُمَّ مَٰلِكَ ٱلْمُلْكِ تُؤْتِى ٱلْمُلْكَ مَن تَشَآءُ وَتَنزِعُ ٱلْمُلْكَ مِمَّن تَشَآءُ وَتُعِزُّ مَن تَشَآءُ وَتُذِلُّ مَن تَشَآءُ ۖ بِيَدِكَ ٱلْخَيْرُ ۖ إِنَّكَ عَلَىٰ كُلِّ شَىْءٍۢ قَدِيرٌۭ تُولِجُ ٱلَّيْلَ فِى ٱلنَّهَارِ وَتُولِجُ ٱلنَّهَارَ فِى ٱلَّيْلِ ۖ وَتُخْرِجُ ٱلْحَىَّ مِنَ ٱلْمَيِّتِ وَتُخْرِجُ ٱلْمَيِّتَ مِنَ ٱلْحَىِّ ۖ وَتَرْزُقُ مَن تَشَآءُ بِغَيْرِ حِسَابٍۢ","arI":"اللّٰهُمَّ مٰلِكَ الۡمُلۡكِ تُؤۡتِي الۡمُلۡكَ مَنۡ تَشَآءُ وَتَنۡزِعُ الۡمُلۡكَ مِمَّنۡ تَشَآءُؗ وَتُعِزُّ مَنۡ تَشَآءُ وَتُذِلُّ مَنۡ تَشَآءُؕ بِيَدِكَ الۡخَيۡرُؕ اِنَّكَ عَلٰي كُلِّ شَيۡءٍ قَدِيۡرٌ تُوۡلِجُ الَّيۡلَ فِي النَّهَارِ وَتُوۡلِجُ النَّهَارَ فِي الَّيۡلِؗ وَتُخۡرِجُ الۡحَيَّ مِنَ الۡمَيِّتِ وَتُخۡرِجُ الۡمَيِّتَ مِنَ الۡحَيِّؗ وَتَرۡزُقُ مَنۡ تَشَآءُ بِغَيۡرِ حِسَابٍ","ay":[[3,26],[3,27]]},{"id":"m-hb6369","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayni wa ghalabatir-rijāl","en":"O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from stinginess and cowardice, from the burden of debt and from being overpowered by men.","ref":"Sahih al-Bukhari 6369","hadith":true,"ar":"ٱللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ ٱلْهَمِّ وَٱلْحَزَنِ وَٱلْعَجْزِ وَٱلْكَسَلِ وَٱلْبُخْلِ وَٱلْجُبْنِ وَضَلَعِ ٱلدَّيْنِ وَغَلَبَةِ ٱلرِّجَالِ"},{"id":"m-ht2140","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Yā muqallibal-qulūb, thabbit qalbī ʿalā dīnik","en":"O Turner of the hearts, make my heart firm upon Your religion.","ref":"Jami At-Tirmidhi 2140 (sahih)","hadith":true,"ar":"يَا مُقَلِّبَ ٱلْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ"},{"id":"m-ht3433","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Subḥānakallāhumma wa biḥamdika, ashhadu an lā ilāha illā anta, astaghfiruka wa atūbu ilayk","en":"Glory be to You, O Allah, and praise; I bear witness there is no god but You; I seek Your forgiveness and turn to You.","ref":"Jami At-Tirmidhi 3433 (sahih) — sayyid al-istighfar","hadith":true,"ar":"سُبْحَانَكَ ٱللَّهُمَّ وَبِحَمْدِكَ أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ"},{"id":"m-him3850","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Allāhumma innaka ʿafuwwun karīmun tuḥibbul-ʿafwa faʿfu ʿannī","en":"O Allah, You are Pardoning and Generous; You love to pardon, so pardon me.","ref":"Sunan Ibn Majah 3850 · Jami At-Tirmidhi 3591 (hasan) — for Laylat al-Qadr","hadith":true,"ar":"ٱللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ ٱلْعَفْوَ فَٱعْفُ عَنِّي"},{"id":"m-ht2786","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Allāhummahdinī fīman hadayt, wa ʿāfinī fīman ʿāfayt, wa tawallanī fīman tawallayt, wa bārik lī fīmā aʿṭayt","en":"O Allah, guide me among those You guided, grant me well-being among those You granted it, take me into Your care among those You took, and bless what You gave me.","ref":"Jami At-Tirmidhi 2786 (hasan) — the qunut of the Prophet ﷺ","hadith":true,"ar":"ٱللَّهُمَّ ٱهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ وَبَارِكْ لِي فِيمَا أَعْطَيْتَ"},{"id":"m-9129","cat":"muhammad","prophet":"muhammad","tags":["ease","faith"],"note":"Allah is Sufficient — say it and trust: the Prophet ﷺ taught it, Allah answers.","who":"Prophet Muhammad ﷺ","tr":"Ḥasbiyallāhu lā ilāha illā huwa, ʿalayhi tawakkaltu wa huwa rabbul-ʿarshil-ʿaẓīm","en":"Allah is enough for me; there is no god but He; in Him I trust, and He is the Lord of the Mighty Throne.","ref":"Quran 9:129 — \"say it seven times, Allah suffices him\" (Abu Dawud 5081 chain)","vv":[[9,129]],"arU":"حَسْبِىَ ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ","arI":"حَسۡبِيَ اللّٰهُؗۖ لَا٘ اِلٰهَ اِلَّا هُوَؕ عَلَيۡهِ تَوَكَّلۡتُ وَهُوَ رَبُّ الۡعَرۡشِ الۡعَظِيۡمِࣖ‏","ay":[[9,129]]},{"id":"m-hm2729","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Allāhumma innī asʾalukal-hudā wat-tuqā wal-ʿafāf wal-ghinā","en":"O Allah, I ask You for guidance, piety, chastity and self-sufficiency.","ref":"Sahih Muslim 2729 — \"there was nothing he ﷺ left out of this dua\"","hadith":true,"ar":"ٱللَّهُمَّ إِنِّي أَسْأَلُكَ ٱلْهُدَىٰ وَٱلتُّقَىٰ وَٱلْعَفَافَ وَٱلْغِنَىٰ"},{"id":"m-had1522","cat":"muhammad","prophet":"muhammad","who":"Prophet Muhammad ﷺ","tr":"Allāhumma aʿinnī ʿalā dhikrika wa shukrika wa ḥusni ʿibādatik","en":"O Allah, help me to remember You, to thank You, and to worship You beautifully.","ref":"Sunan Abu Dawud 1522 (sahih) — the best counsel to Muʿadh رضي الله عنه","hadith":true,"ar":"ٱللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ"},{"id":"ad-723","cat":"prophet","prophet":"adam","tags":["forgiveness","faith"],"note":"The first dua of repentance ever made — the first parents turning back after the fall.","who":"Prophet Adam ﷺ","tr":"Rabbanā ẓalamnā anfusanā, wa il-lam taghfir lanā wa tarḥamnā lanakūnanna minal-khāsirīn","en":"Our Lord, we have wronged ourselves; if You do not forgive us and have mercy on us, we will surely be among the losers.","ref":"Quran 7:23","vv":[[7,23]],"arU":"رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَٰسِرِينَ","arI":"رَبَّنَا ظَلَمۡنَا٘ اَنۡفُسَنَاࣝ وَاِنۡ لَّمۡ تَغۡفِرۡ لَنَا وَتَرۡحَمۡنَا لَنَكُوۡنَنَّ مِنَ الۡخٰسِرِيۡنَ","ay":[[7,23]]},{"id":"ad-7189","cat":"prophet","prophet":"adam","tags":["family","gratitude"],"note":"The prayer of the first parents for righteous offspring — the first dua ever made for a child.","who":"Adam and Hawwa (upon them peace)","tr":"La-in ātaytanā ṣāliḥan lanakūnanna minash-shākirīn","en":"If You grant us righteous offspring, we will surely be among the grateful.","ref":"Quran 7:189 — the prayer of the first parents for a righteous child","vv":[[7,189]],"arU":"لَئِنْ ءَاتَيْتَنَا صَٰلِحًۭا لَّنَكُونَنَّ مِنَ ٱلشَّٰكِرِينَ","arI":"لَئِنۡ اٰتَيۡتَنَا صَالِحًا لَّنَكُوۡنَنَّ مِنَ الشّٰكِرِيۡنَ","ay":[[7,189]]},{"id":"nu-2329","cat":"prophet","prophet":"nuh","tags":["gratitude","ease"],"note":"The prayer as the ark came to rest.","who":"Prophet Nuh ﷺ","tr":"Rabbi anzilnī munzalan mubārakan wa anta khayrul-munzilīn","en":"My Lord, let me land at a blessed landing place; You are the best of those who bring to land.","ref":"Quran 23:29 — the prayer as the ark came to rest","vv":[[23,29]],"arU":"رَّبِّ أَنزِلْنِى مُنزَلًۭا مُّبَارَكًۭا وَأَنتَ خَيْرُ ٱلْمُنزِلِينَ","arI":"رَّبِّ اَنۡزِلۡنِيۡ مُنۡزَلًا مُّبٰرَكًا وَّاَنۡتَ خَيۡرُ الۡمُنۡزِلِيۡنَ","ay":[[23,29]]},{"id":"nu-7128","cat":"prophet","prophet":"nuh","tags":["forgiveness","family","protection"],"note":"A forgiveness that reaches parents, household and every believing home.","who":"Prophet Nuh ﷺ","tr":"Rabbighfir lī wa liwālidayya, wa liman dakhala baytiya muʾminan, wal-lil-muʾminīna wal-muʾmināt","en":"My Lord, forgive me and my parents and whoever enters my house a believer, and the believing men and women.","ref":"Quran 71:28","vv":[[71,28]],"ay":[[71,28]]},{"id":"nu-7126","cat":"prophet","prophet":"nuh","tags":["protection"],"note":"After 950 years of calling, Nuh عليه السلام asks Allah to leave no home for disbelief on the earth.","who":"Prophet Nuh عليه السلام","tr":"Rabbi lā tadhar ʿalal-arḍi minal-kāfirīna dayyārā. Innaka in tadharhum yuḍillū ʿibādaka wa lā yalidū illā fājiran kaffārā.","en":"And Noah said, \"My Lord, do not leave upon the earth from among the disbelievers an inhabitant. Indeed, if You leave them, they will mislead Your servants and not beget except [every] wicked one and [confirmed] disbeliever.","ref":"Quran 71:26–27","vv":[[71,26,27]],"ay":[[71,26],[71,27]]},{"id":"ib-2127","cat":"prophet","prophet":"ibrahim","tags":["family","faith"],"note":"Accept this from us — said while raising the foundations of the Kaaba with his son Ismail عليه السلام.","who":"Prophet Ibrahim ﷺ","tr":"Rabbanā taqabbal minnā, innaka antas-samīʿul-ʿalīm","en":"Our Lord, accept this from us; indeed You are the Hearing, the Knowing.","ref":"Quran 2:127","vv":[[2,127]],"arU":"رَبَّنَا تَقَبَّلْ مِنَّآ ۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ","arI":"رَبَّنَا تَقَبَّلۡ مِنَّاؕ اِنَّكَ اَنۡتَ السَّمِيۡعُ الۡعَلِيۡمُ","ay":[[2,127]]},{"id":"ib-2128","cat":"prophet","prophet":"ibrahim","tags":["family","faith"],"who":"Prophet Ibrahim ﷺ with Ismail ﷺ","tr":"Rabbanā wajʿalnā muslimayni laka wa min dhurriyyatinā ummatan muslimatan laka wa arinā manāsikanā wa tub ʿalaynā, innaka antat-Tawwābur-Raḥīm","en":"Our Lord, make us submissive to You and raise from our descendants a nation submissive to You; show us our rites and turn to us in mercy — indeed You are the Accepting of repentance, the Merciful.","ref":"Quran 2:128 — said while raising the foundations of the Kaaba","vv":[[2,128]],"ay":[[2,128]]},{"id":"ib-2129","cat":"prophet","prophet":"ibrahim","tags":["family","knowledge"],"note":"The dua that brought the Prophet ﷺ home — a messenger from among their own.","who":"Prophet Ibrahim ﷺ with Ismail ﷺ","tr":"Rabbanā wabʿath fīhim rasūlan minhum yatlū ʿalayhim āyātika wa yuʿallimuhumul-Kitāba wal-Ḥikmata wa yuzakkīhim, innaka antal-ʿAzīzul-Ḥakīm","en":"Our Lord, raise up in them a messenger from among them who recites Your verses, teaches them the Book and the wisdom, and purifies them — indeed You are the Mighty, the Wise.","ref":"Quran 2:129 — the dua that brought the Prophet ﷺ himself","vv":[[2,129]],"ay":[[2,129]]},{"id":"ib-1435","cat":"prophet","prophet":"ibrahim","tags":["family","protection"],"note":"Settling Makkah and asking safety from idol-worship.","who":"Prophet Ibrahim ﷺ","tr":"Rabbij-ʿal hādhal-balada āminan wajnubnī wa baniyya an naʿbudal-aṣnām","en":"My Lord, make this city secure, and keep me and my children away from worshipping idols.","ref":"Quran 14:35 — settling Makkah","vv":[[14,35]],"arU":"رَبِّ ٱجْعَلْ هَٰذَا ٱلْبَلَدَ ءَامِنًۭا وَٱجْنُبْنِى وَبَنِىَّ أَن نَّعْبُدَ ٱلْأَصْنَامَ","arI":"رَبِّ اجۡعَلۡ هٰذَا الۡبَلَدَ اٰمِنًا وَّاجۡنُبۡنِيۡ وَبَنِيَّ اَنۡ نَّعۡبُدَ الۡاَصۡنَامَؕ‏","ay":[[14,35]]},{"id":"ib-1440","cat":"prophet","prophet":"ibrahim","tags":["family","gratitude"],"note":"Make me and my children steadfast in prayer — the dua of every praying parent.","who":"Prophet Ibrahim ﷺ","tr":"Rabbijʿalnī muqimaṣ-ṣalāti wa min dhurriyyatī, rabbanā wa taqabbal duʿāʾ","en":"My Lord, make me an establisher of prayer, and from my descendants; our Lord, and accept my supplication.","ref":"Quran 14:40","vv":[[14,40]],"ay":[[14,40]]},{"id":"ib-1441","cat":"prophet","prophet":"ibrahim","tags":["forgiveness","family"],"note":"Forgiveness that reaches parents and every believer on the Day of Reckoning.","who":"Prophet Ibrahim ﷺ","tr":"Rabbanaghfir lī waliwālidayya walil-muʾminīna yawma yaqūmul-ḥisāb","en":"Our Lord, forgive me and my parents and the believers on the Day the account is taken.","ref":"Quran 14:41","vv":[[14,41]],"ay":[[14,41]]},{"id":"ib-37100","cat":"prophet","prophet":"ibrahim","tags":["family"],"note":"The dua answered with the gift of Ismail عليه السلام.","who":"Prophet Ibrahim ﷺ","tr":"Rabbi hab lī minaṣ-ṣāliḥīn","en":"My Lord, grant me a righteous child.","ref":"Quran 37:100 — the dua answered with Ismail ﷺ","vv":[[37,100]],"ay":[[37,100]]},{"id":"ib-605","cat":"prophet","prophet":"ibrahim","tags":["protection","forgiveness","patience"],"note":"Said upon breaking with the idol-worshippers: do not make us a trial for them.","who":"Prophet Ibrahim ﷺ and the believers with him","tr":"Rabbanā lā tajʿalnā fitnatan lilladhīna kafarū waghfir lanā Rabbanā, innaka antal-ʿAzīzul-Ḥakīm","en":"Our Lord, do not make us a trial for the disbelievers, and forgive us, our Lord; indeed You are the Mighty, the Wise.","ref":"Quran 60:5 — said upon breaking with the idol-worshippers","vv":[[60,5]],"ay":[[60,5]]},{"id":"ib-2683","cat":"prophet","prophet":"ibrahim","tags":["knowledge","akhirah","gratitude"],"note":"Judgement, a truthful tongue, the gardens, and forgiveness for his father — one complete plea.","who":"Prophet Ibrahim عليه السلام","tr":"Rabbi hab lī ḥukman wa alḥiqnī biṣ-ṣāliḥīn. Wajʿal lī lisāna ṣidqin fil-ākhirīn. Wajʿalnī min warathati jannatin-naʿīm. Waghfir li-abī innahu kāna mina ḍ-ḍāllīn.","en":"[And he said], \"My Lord, grant me authority and join me with the righteous. And grant me a reputation of honor among later generations. And place me among the inheritors of the Garden of Pleasure. And forgive my father. Indeed, he has been of those astray.","ref":"Quran 26:83–86","vv":[[26,83,86]],"ay":[[26,83],[26,84],[26,85],[26,86]]},{"id":"ib-2260","cat":"prophet","prophet":"ibrahim","tags":["faith","knowledge"],"note":"\"My Lord, show me how You give life to the dead\" — asked not from doubt, but to still his heart with certainty.","who":"Prophet Ibrahim عليه السلام","tr":"Rabbi arinī kayfa tuḥyil-mawtā. Qāla awalam tu'min? Qāla balā, wa lākin li-yaṭma'inna qalbī...","en":"And [mention] when Abraham said, \"My Lord, show me how You give life to the dead.\" [Allah] said, \"Have you not believed?\" He said, \"Yes, but [I ask] only that my heart may be satisfied.\" [Allah] said, \"Take four birds and commit them to yourself. Then [after slaughtering them] put on each hill a portion of them; then call them - they will come [flying] to you in haste. And know that Allah is Exalted in Might and Wise.\"","ref":"Quran 2:260","vv":[[2,260]],"ay":[[2,260]]},{"id":"ib-2680","cat":"prophet","prophet":"ibrahim","tags":["healing"],"note":"\"And when I am ill, it is He who cures me\" — the Quranic anchor of every prayer for the sick.","who":"Prophet Ibrahim عليه السلام","tr":"Wa idhā mariḍtu fa-huwa yashfīn.","en":"And when I am ill, it is He who cures me","ref":"Quran 26:80 — the healing of Ibrahim عليه السلام","vv":[[26,80]],"arU":"وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ","arI":"وَاِذَا مَرِضۡتُ فَهُوَ يَشۡفِيۡنِࣕۙ‏","ay":[[26,80]]},{"id":"lu-26169","cat":"prophet","prophet":"lut","tags":["protection","family"],"who":"Prophet Lut ﷺ","tr":"Rabbi najjinī wa ahlī mimmā yaʿmalūn","en":"My Lord, save me and my family from what they do.","ref":"Quran 26:169","vv":[[26,169]],"arU":"رَبِّ نَجِّنِى وَأَهْلِى مِمَّا يَعْمَلُونَ","arI":"رَبِّ نَجِّنِيۡ وَاَهۡلِيۡ مِمَّا يَعۡمَلُوۡنَ","ay":[[26,169]]},{"id":"is-2127","cat":"prophet","prophet":"ismail","tags":["family","faith"],"note":"Accept this from us — father and son, raising the Kaaba together.","who":"Prophet Ibrahim ﷺ","tr":"Rabbanā taqabbal minnā, innaka antas-samīʿul-ʿalīm","en":"Our Lord, accept this from us; indeed You are the Hearing, the Knowing.","ref":"Quran 2:127","vv":[[2,127]],"arU":"رَبَّنَا تَقَبَّلْ مِنَّآ ۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلْعَلِيمُ","arI":"رَبَّنَا تَقَبَّلۡ مِنَّاؕ اِنَّكَ اَنۡتَ السَّمِيۡعُ الۡعَلِيۡمُ","ay":[[2,127]]},{"id":"is-2128","cat":"prophet","prophet":"ismail","tags":["family","faith"],"note":"Make us both submissive to You — a dua said by BOTH builders of the Kaaba.","who":"Prophet Ibrahim ﷺ with Ismail ﷺ","tr":"Rabbanā wajʿalnā muslimayni laka wa min dhurriyyatinā ummatan muslimatan laka wa arinā manāsikanā wa tub ʿalaynā, innaka antat-Tawwābur-Raḥīm","en":"Our Lord, make us submissive to You and raise from our descendants a nation submissive to You; show us our rites and turn to us in mercy — indeed You are the Accepting of repentance, the Merciful.","ref":"Quran 2:128 — said while raising the foundations of the Kaaba","vv":[[2,128]],"ay":[[2,128]]},{"id":"ya-1286","cat":"prophet","prophet":"yaqub","tags":["ease","patience"],"note":"His words at the height of grief — a believer's complaint belongs to Allah alone, never to despair.","who":"Prophet Yaqub عليه السلام","tr":"Innamā ashkū baththī wa ḥuznī ilallāh.","en":"I only complain of my suffering and my grief to Allah.","ref":"Quran 12:86 — the words of Yaqub عليه السلام","vv":[[12,86]],"arU":"إِنَّمَآ أَشْكُوا۟ بَثِّى وَحُزْنِىٓ إِلَى ٱللَّهِ وَأَعْلَمُ مِنَ ٱللَّهِ مَا لَا تَعْلَمُونَ","arI":"اِنَّمَا٘ اَشۡكُوۡا بَثِّيۡ وَحُزۡنِيۡ٘ اِلَي اللّٰهِ وَاَعۡلَمُ مِنَ اللّٰهِ مَا لَا تَعۡلَمُوۡنَ","ay":[[12,86]]},{"id":"ys-12101","cat":"prophet","prophet":"yusuf","tags":["akhirah","knowledge"],"note":"The end of every trial: a good death as a Muslim, joined with the righteous.","who":"Prophet Yusuf ﷺ","tr":"Tawaffanī musliman wa alḥiqnī biṣ-ṣāliḥīn","en":"Cause me to die a Muslim and join me with the righteous.","ref":"Quran 12:101","vv":[[12,101]],"ay":[[12,101]]},{"id":"ay-2183","cat":"prophet","prophet":"ayyub","tags":["healing","patience","ease"],"who":"Prophet Ayyub ﷺ","tr":"Annī massaniyaḍ-ḍurru wa anta arḥamur-rāḥimīn","en":"Indeed, adversity has touched me, and You are the Most Merciful of the merciful.","ref":"Quran 21:83","vv":[[21,83]],"arU":"أَنِّى مَسَّنِىَ ٱلضُّرُّ وَأَنتَ أَرْحَمُ ٱلرَّٰحِمِينَ","arI":"اَنِّيۡ مَسَّنِيَ الضُّرُّ وَاَنۡتَ اَرۡحَمُ الرّٰحِمِيۡنَۚۖ‏","ay":[[21,83]]},{"id":"ay-3841","cat":"prophet","prophet":"ayyub","tags":["healing","patience","ease"],"note":"The other plea of the most patient man — every affliction carried for Allah's sake ends.","who":"Prophet Ayyub عليه السلام","tr":"Annī massaniyash-shayṭānu bi-nuṣbin wa ʿadhāb.","en":"Indeed, Satan has touched me with hardship and torment.","ref":"Quran 38:41","vv":[[38,41]],"arU":"أَنِّى مَسَّنِىَ ٱلشَّيْطَٰنُ بِنُصْبٍۢ وَعَذَابٍ","arI":"اَنِّيۡ مَسَّنِيَ الشَّيۡطٰنُ بِنُصۡبٍ وَّعَذَابٍؕ‏","ay":[[38,41]]},{"id":"sh-789","cat":"prophet","prophet":"shuayb","tags":["protection","patience"],"note":"Threatened with expulsion by his own people for believing.","who":"Prophet Shu'ayb ﷺ","tr":"Rabbanaf-taḥ baynanā wa bayna qawminā bil-ḥaqqi wa anta khayrul-fātiḥīn","en":"Our Lord, judge between us and our people with the truth, for You are the best of judges.","ref":"Quran 7:89 — threatened with expulsion by his people","vv":[[7,89]],"arU":"رَبَّنَا ٱفْتَحْ بَيْنَنَا وَبَيْنَ قَوْمِنَا بِٱلْحَقِّ وَأَنتَ خَيْرُ ٱلْفَٰتِحِينَ","arI":"رَبَّنَا افۡتَحۡ بَيۡنَنَا وَبَيۡنَ قَوۡمِنَا بِالۡحَقِّ وَاَنۡتَ خَيۡرُ الۡفٰتِحِيۡنَ","ay":[[7,89]]},{"id":"sh-1188","cat":"prophet","prophet":"shuayb","tags":["ease","faith"],"note":"Success is not from cleverness or numbers — it is from Allah alone.","who":"Prophet Shu'ayb عليه السلام","tr":"Wa mā tawfīqī illā billāh, ʿalayhi tawakkaltu wa ʿalayhi unīb.","en":"My success is only through Allah. In Him I have trusted, and to Him I turn.","ref":"Quran 11:88","vv":[[11,88]],"arU":"وَمَا تَوْفِيقِىٓ إِلَّا بِٱللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ","arI":"وَمَا تَوۡفِيۡقِيۡ٘ اِلَّا بِاللّٰهِؕ عَلَيۡهِ تَوَكَّلۡتُ وَاِلَيۡهِ اُنِيۡبُ","ay":[[11,88]]},{"id":"mu-7143","cat":"prophet","prophet":"musa","tags":["faith","knowledge"],"note":"At the appointed meeting with his Lord: \"My Lord, show me, that I may look at You.\"","who":"Prophet Musa ﷺ","tr":"Qāla Rabbi arinī anẓur ilayk... fa-lammā afāqa qāla Subḥānaka tubtu ilayka wa ana awwalul-muʾminīn","en":"He said: My Lord, show me, that I may look upon You... and when he recovered he said: Glory be to You, I turn to You in repentance, and I am the first of the believers.","ref":"Quran 7:143 — at the appointed meeting with his Lord","vv":[[7,143]],"arU":"رَبِّ أَرِنِىٓ أَنظُرْ إِلَيْكَ ۚ قَالَ لَن تَرَىٰنِى وَلَٰكِنِ ٱنظُرْ إِلَى ٱلْجَبَلِ فَإِنِ ٱسْتَقَرَّ مَكَانَهُۥ فَسَوْفَ تَرَىٰنِى ۚ فَلَمَّا تَجَلَّىٰ رَبُّهُۥ لِلْجَبَلِ جَعَلَهُۥ دَكًّۭا وَخَرَّ مُوسَىٰ صَعِقًۭا ۚ فَلَمَّآ أَفَاقَ قَالَ سُبْحَٰنَكَ تُبْتُ إِلَيْكَ وَأَنَا۠ أَوَّلُ ٱلْمُؤْمِنِينَ","arI":"رَبِّ اَرِنِيۡ٘ اَنۡظُرۡ اِلَيۡكَؕ قَالَ لَنۡ تَرٰىنِيۡ وَلٰكِنِ انۡظُرۡ اِلَي الۡجَبَلِ فَاِنِ اسۡتَقَرَّ مَكَانَهٗ فَسَوۡفَ تَرٰىنِيۡۚ فَلَمَّا تَجَلّٰي رَبُّهٗ لِلۡجَبَلِ جَعَلَهٗ دَكًّا وَّخَرَّ مُوۡسٰي صَعِقًاۚ فَلَمَّا٘ اَفَاقَ قَالَ سُبۡحٰنَكَ تُبۡتُ اِلَيۡكَ وَاَنَا اَوَّلُ الۡمُؤۡمِنِيۡنَ","ay":[[7,143]]},{"id":"mu-7151","cat":"prophet","prophet":"musa","tags":["forgiveness","family","faith"],"note":"After the golden calf: forgiveness for himself and his brother.","who":"Prophet Musa ﷺ","tr":"Qāla Rabbighfir lī wali-akhī wa adkhilnā fī raḥmatika, wa anta arḥamur-rāḥimīn","en":"He said: My Lord, forgive me and my brother, and admit us into Your mercy; You are the Most Merciful of the merciful.","ref":"Quran 7:151 — after the golden calf","vv":[[7,151]],"ay":[[7,151]]},{"id":"mu-2025","cat":"prophet","prophet":"musa","tags":["ease","knowledge"],"note":"The dua for a widening chest, an eased task, an untied tongue — the dua for every hard assignment.","who":"Prophet Musa ﷺ","tr":"Rabbishraḥ lī ṣadrī, wa yassir lī amrī, waḥlul ʿuqdatan min lisānī, yafqahū qawlī","en":"My Lord, expand for me my breast, ease my task, and untie the knot from my tongue that they understand my speech.","ref":"Quran 20:25–28","vv":[[20,25,28]],"ay":[[20,25],[20,26],[20,27],[20,28]]},{"id":"mu-2816","cat":"prophet","prophet":"musa","tags":["forgiveness"],"note":"My Lord, I have wronged myself — and He forgave him.","who":"Prophet Musa ﷺ","tr":"Qāla Rabbi innī ẓalamtu nafsī faghfir lī","en":"He said: My Lord, I have wronged myself, so forgive me.","ref":"Quran 28:16 — and He forgave him (the next words of the ayah)","vv":[[28,16]],"arU":"رَبِّ إِنِّى ظَلَمْتُ نَفْسِى فَٱغْفِرْ لِى","arI":"رَبِّ اِنِّيۡ ظَلَمۡتُ نَفۡسِيۡ فَاغۡفِرۡ لِيۡ","ay":[[28,16]]},{"id":"mu-2821","cat":"prophet","prophet":"musa","tags":["protection","ease"],"note":"Leaving Egypt in fear, looking nowhere but up.","who":"Prophet Musa ﷺ","tr":"Qāla Rabbi najjinī minal-qawmiẓ-ẓālimīn","en":"He said: My Lord, save me from the wrongdoing people.","ref":"Quran 28:21 — leaving Egypt in fear","vv":[[28,21]],"arU":"رَبِّ نَجِّنِى مِنَ ٱلْقَوْمِ ٱلظَّٰلِمِينَ","arI":"رَبِّ نَجِّنِيۡ مِنَ الۡقَوۡمِ الظّٰلِمِيۡنَࣖ‏","ay":[[28,21]]},{"id":"mu-2824","cat":"prophet","prophet":"musa","tags":["rizq","ease"],"note":"A stranger in Madyan, having watered the flock: \"My Lord, I am in need of whatever good You send down to me.\"","who":"Prophet Musa ﷺ","tr":"Faqāla Rabbi innī limā anzalta ilayya min khayrin faqīr","en":"So he said: My Lord, I am truly in need of whatever good You send down to me.","ref":"Quran 28:24 — a stranger in Madyan, having watered the flock","vv":[[28,24]],"arU":"رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍۢ فَقِيرٌۭ","arI":"رَبِّ اِنِّيۡ لِمَا٘ اَنۡزَلۡتَ اِلَيَّ مِنۡ خَيۡرٍ فَقِيۡرٌ","ay":[[28,24]]},{"id":"su-3835","cat":"prophet","prophet":"sulayman","tags":["forgiveness","akhirah"],"note":"A kingdom asked with forgiveness first.","who":"Prophet Sulaiman ﷺ","tr":"Qāla Rabbighfir lī wa hab lī mulkan lā yanbaghī li-aḥadin min baʿdī, innaka antal-Wahhāb","en":"He said: My Lord, forgive me and grant me a kingdom that shall not belong to any after me; indeed You are the Bestower.","ref":"Quran 38:35","vv":[[38,35]],"ay":[[38,35]]},{"id":"su-2719","cat":"prophet","prophet":"sulayman","tags":["gratitude","knowledge"],"note":"The dua the Prophet ﷺ recited and taught — gratitude that WORKS.","who":"Prophet Sulaiman ﷺ","tr":"Rabbi awziʿnī an ashkura niʿmataka allatī anʿamta ʿalayya wa ʿalā wālidayya","en":"My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents.","ref":"Quran 27:19","vv":[[27,19]],"ay":[[27,19]]},{"id":"yu-2187","cat":"prophet","prophet":"yunus","tags":["ease","forgiveness"],"note":"The call of Dhun-Nun — the Prophet ﷺ said whoever calls with it is answered (Bukhari 3384).","who":"Prophet Yunus ﷺ","tr":"Lā ilāha illā anta subḥānaka innī kuntu minaẓ-ẓālimīn","en":"There is no god but You; glory be to You; indeed I was among the wrongdoers.","ref":"Quran 21:87 — \"whoever calls with it is answered\" (Tirmidhi 3505)","vv":[[21,87]],"arU":"لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ","arI":"لَّا٘ اِلٰهَ اِلَّا٘ اَنۡتَ سُبۡحٰنَكَࣗۖ اِنِّيۡ كُنۡتُ مِنَ الظّٰلِمِيۡنَۚۖ‏","ay":[[21,87]]},{"id":"za-338","cat":"prophet","prophet":"zakariyya","tags":["family"],"note":"An old man, a barren wife, an unseen gift — asked in the mihrab.","who":"Prophet Zakariyya ﷺ","tr":"Rabbi hab lī min ladunka dhurriyyatan ṭayyibah, innaka samīʿud-duʿāʾ","en":"My Lord, grant me from Yourself a good offspring; indeed You hear all supplication.","ref":"Quran 3:38","vv":[[3,38]],"ay":[[3,38]]},{"id":"za-195","cat":"prophet","prophet":"zakariyya","tags":["family"],"who":"Prophet Zakariyya عليه السلام","tr":"Rabbi innī wahanal-ʿaẓmu minnī washtaʿalar-ra'su shaybā, wa lam akun bi-duʿā'ika Rabbi shaqiyyā. Wa innī khiftul-mawāliya min warā'ī wa kānatimra'atī ʿāqiran, fahab lī min ladunka waliyyā.","en":"He said, \"My Lord, indeed my bones have weakened, and my head has filled with white, and never have I been in my supplication to You, my Lord, unhappy. And indeed, I fear the successors after me, and my wife has been barren, so give me from Yourself an heir","ref":"Quran 19:4–5 — the plea in the mihrab, answered with Yahya عليه السلام","vv":[[19,4,5]],"ay":[[19,4],[19,5]]},{"id":"za-2189","cat":"prophet","prophet":"zakariyya","tags":["family"],"note":"\"He called his Lord in secret\" — do not leave me alone, and You are the best of inheritors.","who":"Prophet Zakariyya ﷺ","tr":"Rabbi lā tadhanī fardan wa anta khayrul-wārithīn","en":"My Lord, do not leave me alone with no heir, while You are the best of inheritors.","ref":"Quran 21:89 — \"he called his Lord in secret\"","vv":[[21,89]],"arU":"رَبِّ لَا تَذَرْنِى فَرْدًۭا وَأَنتَ خَيْرُ ٱلْوَٰرِثِينَ","arI":"رَبِّ لَا تَذَرۡنِيۡ فَرۡدًا وَّاَنۡتَ خَيۡرُ الۡوٰرِثِيۡنَۚۖ‏","ay":[[21,89]]},{"id":"is-5114","cat":"prophet","prophet":"isa","tags":["rizq","faith"],"note":"The request of the disciples — a table from heaven, a festival for the first and the last.","who":"Prophet Isa ﷺ","tr":"Qāla ʿĪsabnu Maryamal-Lāhumma Rabbanā anzil ʿalaynā māʾidatan minas-samāʾi takūnu lanā ʿīdan li-awwalinā wa ākhirinā wa āyatan minka warzuqnā, wa anta khayrur-rāziqīn","en":"Isa, son of Maryam, said: O Allah, our Lord, send down to us a table from heaven, to be a festival for us — for the first and the last of us — and a sign from You; and provide for us, for You are the best of providers.","ref":"Quran 5:114 — the request of the disciples","vv":[[5,114]],"arU":"ٱللَّهُمَّ رَبَّنَآ أَنزِلْ عَلَيْنَا مَآئِدَةًۭ مِّنَ ٱلسَّمَآءِ تَكُونُ لَنَا عِيدًۭا لِّأَوَّلِنَا وَءَاخِرِنَا وَءَايَةًۭ مِّنكَ ۖ وَٱرْزُقْنَا وَأَنتَ خَيْرُ ٱلرَّٰزِقِينَ","arI":"اللّٰهُمَّ رَبَّنَا٘ اَنۡزِلۡ عَلَيۡنَا مَآئِدَةً مِّنَ السَّمَآءِ تَكُوۡنُ لَنَا عِيۡدًا لِّاَوَّلِنَا وَاٰخِرِنَا وَاٰيَةً مِّنۡكَۚ وَارۡزُقۡنَا وَاَنۡتَ خَيۡرُ الرّٰزِقِيۡنَ","ay":[[5,114]]},{"id":"q-1810","cat":"quran","tags":["guidance","ease"],"note":"The young men of the Cave, fleeing persecution — rahma from Him, rushd for the road ahead.","who":"The young men of the Cave (Ashab al-Kahf)","tr":"Rabbanā ātinā min ladunka raḥmatan wa hayyiʾ lanā min amrinā rashadā","en":"Our Lord, grant us mercy from Yourself and prepare right guidance for us in our affair.","ref":"Quran 18:10 — fleeing persecution to the cave","vv":[[18,10]],"arU":"رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا","arI":"رَبَّنَا٘ اٰتِنَا مِنۡ لَّدُنۡكَ رَحۡمَةً وَّهَيِّئۡ لَنَا مِنۡ اَمۡرِنَا رَشَدًا","ay":[[18,10]]},{"id":"q-7126","cat":"quran","tags":["patience","akhirah"],"note":"The magicians of Firawn, facing the stakes moments after their hearts changed.","who":"The magicians of Fir'awn, upon believing","tr":"Rabbanā afrigh ʿalaynā ṣabran wa tawaffanā muslimīn","en":"Our Lord, pour patience upon us and let us die as those who submit to You.","ref":"Quran 7:126 — facing the stakes, moments after their faith","vv":[[7,126]],"arU":"رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَتَوَفَّنَا مُسْلِمِينَ","arI":"رَبَّنَا٘ اَفۡرِغۡ عَلَيۡنَا صَبۡرًا وَّتَوَفَّنَا مُسۡلِمِيۡنَࣖ‏","ay":[[7,126]]},{"id":"q-4412","cat":"quran","tags":["ease","faith"],"note":"The people of Firawn — believed only when the torment was already at the door.","who":"The people of Fir'awn — too late","tr":"Rabbanak-shif ʿannal-ʿadhāba innā muʾminūn","en":"Our Lord, remove the torment from us; we are indeed believers.","ref":"Quran 44:12 — believed only when the torment was at hand","vv":[[44,12]],"arU":"رَّبَّنَا ٱكْشِفْ عَنَّا ٱلْعَذَابَ إِنَّا مُؤْمِنُونَ","arI":"رَبَّنَا اكۡشِفۡ عَنَّا الۡعَذَابَ اِنَّا مُؤۡمِنُوۡنَ","ay":[[44,12]]},{"id":"q-407","cat":"quran","tags":["forgiveness","protection"],"note":"The dua the angels who carry the Throne make for the believers.","who":"The angels who carry the Throne","tr":"Rabbanā wasiʿta kulla shayʾin raḥmatan wa ʿilmān faghfir lilladhīna tābū wattabaʿū sabīlaka wa qihim ʿadhābal-Jaḥīm","en":"Our Lord, Your mercy and knowledge embrace all things — so forgive those who repent and follow Your way, and shield them from the punishment of the Blaze.","ref":"Quran 40:7 — the dua the angels make for the believers","vv":[[40,7]],"arU":"رَبَّنَا وَسِعْتَ كُلَّ شَىْءٍۢ رَّحْمَةًۭ وَعِلْمًۭا فَٱغْفِرْ لِلَّذِينَ تَابُوا۟ وَٱتَّبَعُوا۟ سَبِيلَكَ وَقِهِمْ عَذَابَ ٱلْجَحِيمِ","arI":"رَبَّنَا وَسِعۡتَ كُلَّ شَيۡءٍ رَّحۡمَةً وَّعِلۡمًا فَاغۡفِرۡ لِلَّذِيۡنَ تَابُوۡا وَاتَّبَعُوۡا سَبِيۡلَكَ وَقِهِمۡ عَذَابَ الۡجَحِيۡمِ","ay":[[40,7]]},{"id":"q-408","cat":"quran","tags":["akhirah","family"],"note":"The angels ask Paradise for the believers and their families.","who":"The angels who carry the Throne","tr":"Rabbanā wa adkhilhum jannāti ʿadnin allatī waʿadtahum wa man ṣalaḥa min ābāʾihim wa azwājihim wa dhurriyyātihim, innaka antal-ʿAzīzul-Ḥakīm","en":"Our Lord, admit them into the gardens of Eden You promised them, and the righteous among their parents, spouses and children; indeed You are the Mighty, the Wise.","ref":"Quran 40:8 — the angels ask Paradise for the believers' families","vv":[[40,8]],"ay":[[40,8]]},{"id":"q-2156","cat":"quran","tags":["patience","faith"],"note":"The words Allah commanded for the patient — every trial carries these words in it.","who":"The believers — when struck by hardship","tr":"Innā lillāhi wa innā ilayhi rājiʿūn","en":"We belong to Allah, and to Him we return.","ref":"Quran 2:156 — the words Allah commanded for the patient","vv":[[2,156]],"arU":"إِنَّا لِلَّهِ وَإِنَّآ إِلَيْهِ رَٰجِعُونَ","arI":"اِنَّا لِلّٰهِ وَاِنَّا٘ اِلَيۡهِ رٰجِعُوۡنَؕ‏","ay":[[2,156]]},{"id":"q-2250","cat":"quran","tags":["patience","protection"],"note":"Talut's small army facing Jalut: pour patience on us, make our feet firm.","who":"Talut's army facing Jalut","tr":"Rabbanā afrigh ʿalaynā ṣabran wa thabbit aqdāmanā wansurnā ʿalal-qawmil-kāfirīn","en":"Our Lord, pour patience upon us, make our steps firm, and grant us victory over the disbelieving people.","ref":"Quran 2:250 — the small army against the giant","vv":[[2,250]],"arU":"رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ","arI":"رَبَّنَا٘ اَفۡرِغۡ عَلَيۡنَا صَبۡرًا وَّثَبِّتۡ اَقۡدَامَنَا وَانۡصُرۡنَا عَلَي الۡقَوۡمِ الۡكٰفِرِيۡنَؕ‏","ay":[[2,250]]},{"id":"q-2286","cat":"quran","tags":["forgiveness","patience","ease"],"note":"The closing dua of Al-Baqarah — Allah answered it before the believers finished: 'I have done so.'","who":"The believers — the closing dua of Al-Baqarah","tr":"Rabbanā lā tuʾākhidhnā in nasīnā aw akhtaʾnā, Rabbanā walā taḥmil ʿalaynā iṣran kamā ḥamaltahū ʿalal-ladhīna min qablinā, Rabbanā walā tuḥammilnā mā lā ṭāqata lanā bih, waʿfu ʿannā waghfir lanā warḥamnā, anta mawlānan fa-nṣurnā ʿalal-qawmil-kāfirīn","en":"Our Lord, do not take us to task if we forget or err; our Lord, do not lay on us a burden like that You laid on those before us; our Lord, do not burden us beyond our strength — pardon us, forgive us and have mercy on us; You are our Protector, so grant us victory over the disbelieving people.","ref":"Quran 2:286 — the dua Allah answers \"I have done so\" (Muslim 126)","vv":[[2,286]],"arU":"رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ","arI":"رَبَّنَا لَا تُؤَاخِذۡنَا٘ اِنۡ نَّسِيۡنَا٘ اَوۡ اَخۡطَاۡنَاۚ رَبَّنَا وَلَا تَحۡمِلۡ عَلَيۡنَا٘ اِصۡرًا كَمَا حَمَلۡتَهٗ عَلَي الَّذِيۡنَ مِنۡ قَبۡلِنَاۚ رَبَّنَا وَلَا تُحَمِّلۡنَا مَا لَا طَاقَةَ لَنَا بِهٖۚ وَاعۡفُ عَنَّاࣟ وَاغۡفِرۡ لَنَاࣟ وَارۡحَمۡنَاࣟ اَنۡتَ مَوۡلٰىنَا فَانۡصُرۡنَا عَلَي الۡقَوۡمِ الۡكٰفِرِيۡنَࣖ‏","ay":[[2,286]]},{"id":"q-38","cat":"quran","tags":["faith","guidance"],"note":"For a firm heart after guidance — the dua against every drifting.","who":"The believers — for a firm heart","tr":"Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmah, innaka antal-Wahhāb","en":"Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself; indeed You are the Bestower.","ref":"Quran 3:8","vv":[[3,8]],"arU":"رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ","arI":"رَبَّنَا لَا تُزِغۡ قُلُوۡبَنَا بَعۡدَ اِذۡ هَدَيۡتَنَا وَهَبۡ لَنَا مِنۡ لَّدُنۡكَ رَحۡمَةًۚ اِنَّكَ اَنۡتَ الۡوَهَّابُ","ay":[[3,8]]},{"id":"q-3147","cat":"quran","tags":["forgiveness","patience"],"note":"The believers in battle: their only words were forgiveness, steadfastness and victory.","who":"The believers in battle","tr":"Rabbanaghfir lanā dhunūbanā wa isrāfanā fī amrinā wa thabbit aqdāmanā wansurnā ʿalal-qawmil-kāfirīn","en":"Our Lord, forgive us our sins and our excesses in our affair, make our steps firm, and grant us victory over the disbelieving people.","ref":"Quran 3:147 — \"their only words were...\"","vv":[[3,147]],"arU":"رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِىٓ أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ","arI":"رَبَّنَا اغۡفِرۡ لَنَا ذُنُوۡبَنَا وَاِسۡرَافَنَا فِيۡ٘ اَمۡرِنَا وَثَبِّتۡ اَقۡدَامَنَا وَانۡصُرۡنَا عَلَي الۡقَوۡمِ الۡكٰفِرِيۡنَ","ay":[[3,147]]},{"id":"q-3173","cat":"quran","tags":["faith","ease"],"note":"Said when the armies massed against Madinah — and Allah sufficed them.","who":"The believers — echoing Ibrahim ﷺ","tr":"Ḥasbunallāhu wa niʿmal-wakīl","en":"Allah is enough for us, and He is the best Guardian.","ref":"Quran 3:173 — said when the armies massed against them (with Bukhari 4563)","vv":[[3,173]],"arU":"حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ","arI":"حَسۡبُنَا اللّٰهُ وَنِعۡمَ الۡوَكِيۡلُ","ay":[[3,173]]},{"id":"q-3191","cat":"quran","tags":["faith","akhirah"],"note":"The people of understanding, after pondering the creation: save us from the Fire.","who":"The people of understanding","tr":"Rabbanā mā khalaqta hādhā bāṭilan subḥānaka faqinā ʿadhāban-nār","en":"Our Lord, You did not create this in vain; glory be to You — so protect us from the punishment of the Fire.","ref":"Quran 3:191 — after pondering the creation of the heavens and earth","vv":[[3,191]],"arU":"رَبَّنَا مَا خَلَقْتَ هَٰذَا بَٰطِلًۭا سُبْحَٰنَكَ فَقِنَا عَذَابَ ٱلنَّارِ","arI":"رَبَّنَا مَا خَلَقۡتَ هٰذَا بَاطِلًاۚ سُبۡحٰنَكَ فَقِنَا عَذَابَ النَّارِ","ay":[[3,191]]},{"id":"q-3194","cat":"quran","tags":["akhirah","guidance"],"note":"Holding Allah to His promise — without shame, because He told them to ask.","who":"The believers — holding to the promise","tr":"Rabbanā wa ātinā mā waʿattanā ʿalā rusulika wa lā tukhzinā yawmal-qiyāmah, innaka lā tukhliful-mīʿād","en":"Our Lord, grant us what You promised through Your messengers, and do not disgrace us on the Day of Resurrection; You never break Your promise.","ref":"Quran 3:194","vv":[[3,194]],"arU":"رَبَّنَا وَءَاتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ ٱلْقِيَٰمَةِ ۗ إِنَّكَ لَا تُخْلِفُ ٱلْمِيعَادَ","arI":"رَبَّنَا وَاٰتِنَا مَا وَعَدۡتَّنَا عَلٰي رُسُلِكَ وَلَا تُخۡزِنَا يَوۡمَ الۡقِيٰمَةِؕ اِنَّكَ لَا تُخۡلِفُ الۡمِيۡعَادَ","ay":[[3,194]]},{"id":"q-5910","cat":"quran","tags":["forgiveness","family"],"note":"The generation after the Companions, praying for the brothers who ran ahead of them.","who":"The believers who came after the Muhajirun and Ansar","tr":"Rabbanaghfir lanā wali-ikhwāninalladhīna sabaqūnā bil-īmāni wa lā tajʿal fī qulūbinā ghillal lilladhīna āmanū, Rabbanā innaka Raʾūfur-Raḥīm","en":"Our Lord, forgive us and our brothers who preceded us in faith, and leave no bitterness in our hearts towards the believers; our Lord, You are Kind and Merciful.","ref":"Quran 59:10 — the generation after the Prophet's companions","vv":[[59,10]],"arU":"رَبَّنَا ٱغْفِرْ لَنَا وَلِإِخْوَٰنِنَا ٱلَّذِينَ سَبَقُونَا بِٱلْإِيمَٰنِ وَلَا تَجْعَلْ فِى قُلُوبِنَا غِلًّۭا لِّلَّذِينَ ءَامَنُوا۟ رَبَّنَآ إِنَّكَ رَءُوفٌۭ رَّحِيمٌ","arI":"رَبَّنَا اغۡفِرۡ لَنَا وَلِاِخۡوَانِنَا الَّذِيۡنَ سَبَقُوۡنَا بِالۡاِيۡمَانِ وَلَا تَجۡعَلۡ فِيۡ قُلُوۡبِنَا غِلًّا لِّلَّذِيۡنَ اٰمَنُوۡا رَبَّنَا٘ اِنَّكَ رَءُوۡفٌ رَّحِيۡمٌࣖ‏","ay":[[59,10]]},{"id":"q-668","cat":"quran","tags":["forgiveness","akhirah"],"note":"The sincere turning of the hearts on the Last Day: complete our light and forgive us.","who":"The believers — the sincere turning back","tr":"Rabbanā atmim lanā nūranā waghfir lanā, innaka ʿalā kulli shayʾin qadīr","en":"Our Lord, perfect our light for us and forgive us; indeed You have power over all things.","ref":"Quran 66:8 — the turning of the hearts on the Last Day","vv":[[66,8]],"arU":"رَبَّنَآ أَتْمِمْ لَنَا نُورَنَا وَٱغْفِرْ لَنَآ ۖ إِنَّكَ عَلَىٰ كُلِّ شَىْءٍۢ قَدِيرٌۭ","arI":"رَبَّنَا٘ اَتۡمِمۡ لَنَا نُوۡرَنَا وَاغۡفِرۡ لَنَاۚ اِنَّكَ عَلٰي كُلِّ شَيۡءٍ قَدِيۡرٌ","ay":[[66,8]]},{"id":"q-316","cat":"quran","tags":["forgiveness","faith"],"note":"The believers' plain plea: we believed — forgive us, and shield us from the Fire.","who":"The believers","tr":"Rabbanā innanā āmannā faghfir lanā dhunūbanā wa qinā ʿadhāban-nār.","en":"Those who say, \"Our Lord, indeed we have believed, so forgive us our sins and protect us from the punishment of the Fire,\"","ref":"Quran 3:16","vv":[[3,16]],"arU":"رَبَّنَآ إِنَّنَآ ءَامَنَّا فَٱغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ ٱلنَّارِ","arI":"رَبَّنَا٘ اِنَّنَا٘ اٰمَنَّا فَاغۡفِرۡ لَنَا ذُنُوۡبَنَا وَقِنَا عَذَابَ النَّارِۚ‏","ay":[[3,16]]},{"id":"q-2565","cat":"quran","tags":["protection","akhirah"],"note":"The Ibad ar-Rahman — the servants of the Most Merciful ask first to be spared hell.","who":"The Ibad ar-Rahman (servants of the Most Merciful)","tr":"Rabbanāṣrif ʿannā ʿadhāba jahannam, inna ʿadhābahā kāna gharāmā.","en":"And those who say, \"Our Lord, avert from us the punishment of Hell. Indeed, its punishment is ever adhering;","ref":"Quran 25:65","vv":[[25,65]],"arU":"رَبَّنَا ٱصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ ۖ إِنَّ عَذَابَهَا كَانَ غَرَامًا","arI":"رَبَّنَا اصۡرِفۡ عَنَّا عَذَابَ جَهَنَّمَࣗۖ اِنَّ عَذَابَهَا كَانَ غَرَامًاࣗۖ‏","ay":[[25,65]]},{"id":"q-3193","cat":"quran","tags":["faith","forgiveness","guidance"],"note":"We heard the caller calling to faith — so we believed: forgive us and let us die with the righteous.","who":"The Companions — the first to answer the call to faith","tr":"Rabbanā innanā samiʿnā munādiyan yunādī lil-īmāni an āminū birabbikum fa-āmannā, rabbanā faghfir lanā dhunūbanā wa kaffir ʿannā sayyi'ātinā wa tawaffanā maʿal-abrār.","en":"Our Lord, indeed we have heard a caller calling to faith, [saying], 'Believe in your Lord,' and we have believed. Our Lord, so forgive us our sins and remove from us our misdeeds and cause us to die with the righteous.","ref":"Quran 3:193","vv":[[3,193]],"ay":[[3,193]]},{"id":"q-1086","cat":"quran","tags":["protection","patience"],"note":"The few who believed with Musa عليه السلام: do not make us a trial for the wrongdoers.","who":"The few who believed with Musa عليه السلام","tr":"Rabbanā lā tajʿalnā fitnatan lil-qawmiẓ-ẓālimīn, wa najjinā biraḥmatika minal-qawmil-kāfirīn.","en":"So they said, \"Upon Allah do we rely. Our Lord, make us not [objects of] trial for the wrongdoing people And save us by Your mercy from the disbelieving people.\"","ref":"Quran 10:85–86","vv":[[10,85,86]],"arU":"رَبَّنَا لَا تَجْعَلْنَا فِتْنَةًۭ لِّلْقَوْمِ ٱلظَّٰلِمِينَ وَنَجِّنَا بِرَحْمَتِكَ مِنَ ٱلْقَوْمِ ٱلْكَٰفِرِينَ","arI":"رَبَّنَا لَا تَجۡعَلۡنَا فِتۡنَةً لِّلۡقَوۡمِ الظّٰلِمِيۡنَۙ‏ وَنَجِّنَا بِرَحۡمَتِكَ مِنَ الۡقَوۡمِ الۡكٰفِرِيۡنَ","ay":[[10,85],[10,86]]},{"id":"s-abubakr","cat":"sahaba","sahabi":"abubakr","kh":true,"tags":["forgiveness"],"note":"The dua the Prophet ﷺ taught Abu Bakr رضي الله عنه to say in his salah.","who":"Abu Bakr as-Siddiq رضي الله عنه","tr":"Allāhumma innī ẓalamtu nafsī ẓulman kathīran, wa lā yaghfirudh-dhunūba illā anta, faghfir lī maghfiratan min ʿindik, warḥamnī","en":"O Allah, I have wronged myself greatly, and none forgives sins except You; so forgive me with a forgiveness from You, and have mercy on me.","ref":"Sahih al-Bukhari 834 — the dua the Prophet ﷺ taught Abu Bakr for his prayer","hadith":true,"ar":"ٱللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا وَلَا يَغْفِرُ ٱلذُّنُوبَ إِلَّا أَنْتَ فَٱغْفِرْ لِي مَغْفِرَةً مِنْ عِندِكَ وَٱرْحَمْنِي"},{"id":"s-umar","cat":"sahaba","sahabi":"umar","kh":true,"tags":["faith","akhirah"],"note":"The dua Umar رضي الله عنه made his constant companion as caliph.","who":"Umar ibn al-Khattab رضي الله عنه","tr":"Allāhumma tawaffanī maʿal-abrār, wa lā tukhlifnī fil-ashrār, wa alḥiqnī bil-akhyār","en":"O Allah, let me die with the pious, do not leave me among the evil, and join me to the good.","ref":"Al-Adab Al-Mufrad 629 — the dua Umar رضي الله عنه used to make","hadith":true,"ar":"ٱللَّهُمَّ تَوَفَّنِي مَعَ ٱلْأَبْرَارِ وَلَا تُخَلِّفْنِي فِي ٱلْأَشْرَارِ وَأَلْحِقْنِي بِٱلْأَخْيَارِ"},{"id":"s-uthman","cat":"sahaba","sahabi":"uthman","kh":true,"tags":["forgiveness","faith"],"note":"The shahada after wudu — the Prophet ﷺ said it opens the eight gates.","who":"Uthman ibn Affan رضي الله عنه","tr":"Ashhadu an lā ilāha illallāh, wa anna Muḥammadan ʿabduhu wa rasūluh","en":"I bear witness that there is no god but Allah, and that Muhammad is His servant and Messenger.","ref":"Sahih Muslim 234a — the shahada after wudu, \"the eight gates of Paradise are opened\"","hadith":true,"ar":"أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا ٱللَّهُ وَأَنَّ مُحَمَّدًا عَبْدُ ٱللَّهِ وَرَسُولُهُ"},{"id":"s-ali","cat":"sahaba","sahabi":"ali","kh":true,"tags":["guidance","faith"],"note":"The comprehensive dua Ali رضي الله عنه loved — the whole religion in one line.","who":"Ali ibn Abi Talib رضي الله عنه","tr":"Allāhumma innī asʾalukal-ʿafwa wal-ʿāfiyata fid-dunyā wal-ākhirah","en":"O Allah, I ask You for pardon and well-being in this world and the Hereafter.","ref":"The comprehensive dua Ali رضي الله عنه loved — its fuller form is Sunan Ibn Majah 3871 (sahih)","hadith":true,"ar":"ٱللَّهُمَّ إِنِّي أَسْأَلُكَ ٱلْعَفْوَ وَٱلْعَافِيَةَ فِي ٱلدُّنْيَا وَٱلْآخِرَةِ"},{"id":"s-aisha","cat":"sahaba","sahabi":"aisha","tags":["faith"],"note":"The dua the Prophet ﷺ taught Aisha رضي الله عنها for Laylat al-Qadr.","who":"Aisha رضي الله عنها","tr":"Allāhumma innī asʾaluka minal-khayri kullihī, ʿājilihī wa ājilihī, mā ʿalimtu minhu wa mā lam aʿlam, wa aʿūdhu bika minash-sharri kullihī","en":"O Allah, I ask You for all good, immediate and delayed, what I know of it and what I do not know; and I seek refuge in You from all evil.","ref":"Sahih Muslim 2720 — the dua the Prophet ﷺ taught Aisha رضي الله عنها","hadith":true,"ar":"ٱللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ ٱلْخَيْرِ كُلِّهِ عَاجِلِهِ وَآجِلِهِ مَا عَلِمْتُ مِنْهُ وَمَا لَمْ أَعْلَمْ وَأَعُوذُ بِكَ مِنَ ٱلشَّرِّ كُلِّهِ"},{"id":"s-ibnabbas74","cat":"sahaba","sahabi":"ibnabbas","tags":["family","akhirah"],"note":"The dua of the Ibad ar-Rahman — Ibn Abbas رضي الله عنهما lived it.","who":"Ibn Abbas رضي الله عنهما","tr":"Rabbanā hab lanā min azwājinā wa dhurriyyātinā qurrata aʿyunin wajʿalnā lil-muttaqīna imāmā","en":"Our Lord, grant us joy in our spouses and offspring, and make us leaders of the righteous.","ref":"Quran 25:74 — the dua of the \"Ibad ar-Rahman\"","vv":[[25,74]],"arU":"رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّٰتِنَا قُرَّةَ أَعْيُنٍۢ وَٱجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا","arI":"رَبَّنَا هَبۡ لَنَا مِنۡ اَزۡوَاجِنَا وَذُرِّيّٰتِنَا قُرَّةَ اَعۡيُنٍ وَّاجۡعَلۡنَا لِلۡمُتَّقِيۡنَ اِمَامًا","ay":[[25,74]]},{"id":"s-abuhurairah","cat":"sahaba","sahabi":"abuhurairah","tags":["forgiveness"],"note":"The Prophet ﷺ said it more than seventy times a day.","who":"Abu Hurairah رضي الله عنه","tr":"Astaghfirullāha wa atūbu ilayh","en":"I seek Allah's forgiveness and turn to Him.","ref":"Sahih al-Bukhari 6307 — the Prophet ﷺ said it more than 70 times a day","hadith":true,"ar":"أَسْتَغْفِرُ ٱللَّهَ وَأَتُوبُ إِلَيْهِ"},{"id":"s-ibnabbas143","cat":"sahaba","sahabi":"ibnabbas","tags":["knowledge"],"note":"Ibn Abbas رضي الله عنهما served the wudu of the Prophet ﷺ — and received this dua. He became the interpreter of the Quran for the whole ummah.","who":"Ibn Abbas رضي الله عنهما — the dua the Prophet ﷺ made for him","tr":"Allāhumma faqqihhu fid-dīn.","en":"O Allah, make him a learned scholar in religion.","ref":"Sahih al-Bukhari 143","hadith":true,"ar":"اللَّهُمَّ فَقِّهْهُ فِي الدِّينِ"},{"id":"s-anas","cat":"sahaba","sahabi":"anas","tags":["rizq","family"],"note":"Umm Sulaym asked the Prophet ﷺ for nothing but a dua for her little servant. Anas رضي الله عنه lived to bury more than a hundred of his own children — \"I am the richest of the Ansar.\"","who":"Anas ibn Malik رضي الله عنه — the dua the Prophet ﷺ made for him as a boy","tr":"Allāhumma-rzuqhu mālan wa waladan wa bārik lahu.","en":"O Allah, give him wealth and children, and bless him.","ref":"Sahih al-Bukhari 1982","hadith":true,"ar":"اللَّهُمَّ ارْزُقْهُ مَالًا وَوَلَدًا وَبَارِكْ لَهُ"},{"id":"sc-it","cat":"scholar","tags":["guidance"],"note":"Ibn Taymiyyah رحمة الله constant dua — the same as the Prophet ﷺ taught.","who":"Ibn Taymiyyah رحمة الله","tr":"Rabbanā ātinā fid-dunyā ḥasanatan wa fil-ākhirati ḥasanatan wa qinā ʿadhāban-nār","en":"His famous last words, repeated on his lips through his final illness: \"Our Lord, give us good in this world and the Hereafter, and protect us from the Fire.\"","ref":"Quran 2:201 — Ibn Taymiyyah's رحمة الله constant dua (reported in his biographies)","vv":[[2,201]],"arU":"رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةًۭ وَفِى ٱلْءَاخِرَةِ حَسَنَةًۭ وَقِنَا عَذَابَ ٱلنَّارِ","arI":"رَبَّنَا٘ اٰتِنَا فِي الدُّنۡيَا حَسَنَةً وَّفِي الۡاٰخِرَةِ حَسَنَةً وَّقِنَا عَذَابَ النَّارِ","ay":[[2,201]]},{"id":"sc-iq","cat":"scholar","tags":["family","protection"],"note":"From al-Wabil as-Sayyib, his book on dhikr and dua.","who":"Ibn al-Qayyim رحمة الله","tr":"Fallāhu khayrun ḥafẓan wa huwa arḥamur-rāḥimīn","en":"The verse he loved in hardship: \"Allah is the best Guardian, and He is the Most Merciful of the merciful.\"","ref":"Quran 12:64 — from al-Wabil as-Sayyib, his book on dhikr and dua","vv":[[12,64]],"arU":"فَٱللَّهُ خَيْرٌ حَٰفِظًۭا ۖ وَهُوَ أَرْحَمُ ٱلرَّٰحِمِينَ","arI":"فَاللّٰهُ خَيۡرٌ حٰفِظًاࣕ وَّهُوَ اَرۡحَمُ الرّٰحِمِيۡنَ","ay":[[12,64]]},{"id":"sc-hb","cat":"scholar","tags":["faith"],"who":"Hasan al-Basri رحمة الله","tr":"Yā muqallibal-qulūb, thabbit qalbī ʿalā dīnik","en":"The dua he repeated when fitan struck Basra: \"O Turner of the hearts, make my heart firm upon Your religion.\"","ref":"Jami At-Tirmidhi 2140 — the dua of the heart the tabi' Hasan al-Basri رحمة الله transmitted and lived by","hadith":true,"ar":"يَا مُقَلِّبَ ٱلْقُلُوبِ ثَبِّتْ قَلْبِي عَلَىٰ دِينِكَ"},{"id":"sc-ah","cat":"scholar","tags":["gratitude"],"who":"Imam Abu Hanifah رحمة الله","tr":"Alḥamdu lillāhi rabbil-ʿālamīn","en":"The praise he opened his lessons with — the opening of the Fatihah.","ref":"Quran 1:2","vv":[[1,2]],"ay":[[1,2]]},{"id":"sc-sf","cat":"scholar","tags":["ease","faith"],"note":"What ash-Shafii رحمة الله took as his personal plea: success is only through Allah.","who":"Imam ash-Shafii رحمة الله","tr":"Wa mā tawfīqī illā billāh","en":"\"My success is only by Allah\" — the verse he set at the head of his ar-Risalah, the founding book of usul.","ref":"Quran 11:88","vv":[[11,88]],"arU":"وَمَا تَوْفِيقِىٓ إِلَّا بِٱللَّهِ ۚ عَلَيْهِ تَوَكَّلْتُ وَإِلَيْهِ أُنِيبُ","arI":"وَمَا تَوۡفِيۡقِيۡ٘ اِلَّا بِاللّٰهِؕ عَلَيۡهِ تَوَكَّلۡتُ وَاِلَيۡهِ اُنِيۡبُ","ay":[[11,88]]},{"id":"m-20114","cat":"muhammad","prophet":null,"sahabi":null,"who":"Prophet Muhammad ﷺ","tr":"Rabbī zidnī ʿilmā.","en":"My Lord, increase me in knowledge.","ref":"Quran 20:114 — the dua Allah commanded His Prophet ﷺ to recite","vv":[[20,114]],"ay":[[20,114]],"tags":["knowledge","guidance"],"note":"The shortest, most complete dua for learning — the Prophet's ﷺ own words, commanded in the Quran.","arU":"وَقُل رَّبِّ زِدْنِى عِلْمًۭا","arI":"وَقُلۡ رَّبِّ زِدۡنِيۡ عِلۡمًا"},{"id":"m-2397","cat":"muhammad","prophet":null,"sahabi":null,"who":"Prophet Muhammad ﷺ","tr":"Rabbī aʿūdhu bika min hamazātish-shayāṭīn, wa aʿūdhu bika rabbi an yaḥḍurūn.","en":"My Lord, I seek refuge in You from the suggestions of the devils, and I seek refuge in You, my Lord, lest they be present with me.","ref":"Quran 23:97-98 — the refuge dua of the Prophet ﷺ","vv":[[23,97,98]],"ay":[[23,97],[23,98]],"tags":["protection","faith"],"note":"The Prophet's ﷺ shield before recitation — refuge from every whispering devil.","arU":"وَقُل رَّبِّ أَعُوذُ بِكَ مِنْ هَمَزَٰتِ ٱلشَّيَٰطِينِ وَأَعُوذُ بِكَ رَبِّ أَن يَحْضُرُونِ","arI":"وَقُلۡ رَّبِّ اَعُوۡذُ بِكَ مِنۡ هَمَزٰتِ الشَّيٰطِيۡنِۙ‏ وَاَعُوۡذُ بِكَ رَبِّ اَنۡ يَّحۡضُرُوۡنِ"},{"id":"m-23118","cat":"muhammad","prophet":null,"sahabi":null,"who":"Prophet Muhammad ﷺ","tr":"Rabbighfir warḥam wa anta khayrur-rāḥimīn.","en":"My Lord, forgive and have mercy, for You are the best of the merciful.","ref":"Quran 23:118 — the closing dua of Surah Al-Mu'minun","vv":[[23,118]],"ay":[[23,118]],"tags":["forgiveness","faith"],"note":"The final words of the surah of the believers — forgiveness and mercy asked together.","arU":"وَقُل رَّبِّ ٱغْفِرْ وَٱرْحَمْ وَأَنتَ خَيْرُ ٱلرَّٰحِمِينَ","arI":"وَقُلۡ رَّبِّ اغۡفِرۡ وَارۡحَمۡ وَاَنۡتَ خَيۡرُ الرّٰحِمِيۡنَࣖ‏"},{"id":"ib-1437","cat":"prophet","prophet":null,"sahabi":null,"who":"Prophet Ibrahim عليه السلام","tr":"Rabbanā innī askantu min dhurriyyatī bi-wādin ghayri dhī zarʿin ʿinda baytikal-muḥarram...","en":"Our Lord, I have settled some of my descendants in an uncultivated valley near Your sacred House... so make hearts incline toward them and provide them fruits, that they may be grateful.","ref":"Quran 14:37 — the dua that settled a family beside the Kaaba","vv":[[14,37]],"ay":[[14,37]],"tags":["family","rizq","gratitude"],"note":"The dua that made Makkah a home — a family, a valley, and hearts that would one day lean toward them.","arU":"رَّبَّنَآ إِنِّىٓ أَسْكَنتُ مِن ذُرِّيَّتِى بِوَادٍ غَيْرِ ذِى زَرْعٍ عِندَ بَيْتِكَ ٱلْمُحَرَّمِ رَبَّنَا لِيُقِيمُوا۟ ٱلصَّلَوٰةَ فَٱجْعَلْ أَفْـِٔدَةًۭ مِّنَ ٱلنَّاسِ تَهْوِىٓ إِلَيْهِمْ وَٱرْزُقْهُم مِّنَ ٱلثَّمَرَٰتِ لَعَلَّهُمْ يَشْكُرُونَ","arI":"رَبَّنَا٘ اِنِّيۡ٘ اَسۡكَنۡتُ مِنۡ ذُرِّيَّتِيۡ بِوَادٍ غَيۡرِ ذِيۡ زَرۡعٍ عِنۡدَ بَيۡتِكَ الۡمُحَرَّمِۙ رَبَّنَا لِيُقِيۡمُوا الصَّلٰوةَ فَاجۡعَلۡ اَفۡـِٕدَةً مِّنَ النَّاسِ تَهۡوِيۡ٘ اِلَيۡهِمۡ وَارۡزُقۡهُمۡ مِّنَ الثَّمَرٰتِ لَعَلَّهُمۡ يَشۡكُرُوۡنَ"},{"id":"lu-2930","cat":"prophet","prophet":null,"sahabi":null,"who":"Prophet Lut عليه السلام","tr":"Rabbi-nṣurnī ʿalal-qawmil-mufsidīn.","en":"My Lord, support me against the corrupting people.","ref":"Quran 29:30 — the plea of Lut عليه السلام against his people","vv":[[29,30]],"ay":[[29,30]],"tags":["protection","ease"],"note":"When every argument is exhausted, the prophet's turn is to Allah alone.","arU":"قَالَ رَبِّ ٱنصُرْنِى عَلَى ٱلْقَوْمِ ٱلْمُفْسِدِينَ","arI":"قَالَ رَبِّ انۡصُرۡنِيۡ عَلَي الۡقَوۡمِ الۡمُفۡسِدِيۡنَࣖ‏"},{"id":"mu-1088","cat":"prophet","prophet":null,"sahabi":null,"who":"Prophets Musa and Harun عليهما السلام","tr":"Rabbanā innaka ātayta Firʿawna wa mala'ahu zīnatan wa amwālan fil-ḥayātid-dunyā rabbanā li-yuḍillū ʿan sabīlik...","en":"Our Lord, You have given Fir'awn and his chiefs splendour and wealth in the life of this world — our Lord, that they may lead people astray from Your way... and destroy their wealth and harden their hearts, lest they believe until they see the painful punishment.","ref":"Quran 10:88 — the dua of Musa and Harun عليهما السلام against Fir'awn","vv":[[10,88]],"ay":[[10,88]],"tags":["faith","akhirah","protection"],"note":"Musa عليه السلام and his brother Harun عليه السلام turn from the might of Fir'awn to the Might of Allah — the dua that preceded the drowning.","arU":"وَقَالَ مُوسَىٰ رَبَّنَآ إِنَّكَ ءَاتَيْتَ فِرْعَوْنَ وَمَلَأَهُۥ زِينَةًۭ وَأَمْوَٰلًۭا فِى ٱلْحَيَوٰةِ ٱلدُّنْيَا رَبَّنَا لِيُضِلُّوا۟ عَن سَبِيلِكَ ۖ رَبَّنَا ٱطْمِسْ عَلَىٰٓ أَمْوَٰلِهِمْ وَٱشْدُدْ عَلَىٰ قُلُوبِهِمْ فَلَا يُؤْمِنُوا۟ حَتَّىٰ يَرَوُا۟ ٱلْعَذَابَ ٱلْأَلِيمَ","arI":"وَقَالَ مُوۡسٰي رَبَّنَا٘ اِنَّكَ اٰتَيۡتَ فِرۡعَوۡنَ وَمَلَاَهٗ زِيۡنَةً وَّاَمۡوَالًا فِي الۡحَيٰوةِ الدُّنۡيَاۙ رَبَّنَا لِيُضِلُّوۡا عَنۡ سَبِيۡلِكَۚ رَبَّنَا اطۡمِسۡ عَلٰ٘ي اَمۡوَالِهِمۡ وَاشۡدُدۡ عَلٰي قُلُوۡبِهِمۡ فَلَا يُؤۡمِنُوۡا حَتّٰي يَرَوُا الۡعَذَابَ الۡاَلِيۡمَ"},{"id":"is-5118","cat":"prophet","prophet":null,"sahabi":null,"who":"Prophet Isa عليه السلام","tr":"In tuʿadhdhibhum fa-innahum ʿibāduk, wa in taghfir lahum fa-innaka antal-ʿAzīzul-Ḥakīm.","en":"If You punish them — indeed they are Your servants; but if You forgive them — indeed it is You who are the Mighty, the Wise.","ref":"Quran 5:118 — the plea of Isa عليه السلام on the Last Day","vv":[[5,118]],"ay":[[5,118]],"tags":["forgiveness","faith","akhirah"],"note":"The words Isa عليه السلام will say when Allah asks about him and his mother — full submission, no claim beyond servanthood.","arU":"إِن تُعَذِّبْهُمْ فَإِنَّهُمْ عِبَادُكَ ۖ وَإِن تَغْفِرْ لَهُمْ فَإِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ","arI":"اِنۡ تُعَذِّبۡهُمۡ فَاِنَّهُمۡ عِبَادُكَۚ وَاِنۡ تَغۡفِرۡ لَهُمۡ فَاِنَّكَ اَنۡتَ الۡعَزِيۡزُ الۡحَكِيۡمُ"},{"id":"q-353","cat":"quran","prophet":null,"sahabi":null,"who":"The disciples of Isa عليه السلام","tr":"Rabbanā āmannā bimā anzalta wattabaʿnar-rasūla faktubnā maʿash-shāhidīn.","en":"Our Lord, we believe in what You have revealed and we follow the Messenger — so record us among the witnesses.","ref":"Quran 3:53 — the dua of the hawariyyun (the disciples) when they believed","vv":[[3,53]],"ay":[[3,53]],"tags":["faith","guidance"],"note":"The disciples' answer to Isa's عليه السلام call — belief, following, and a place among the witnesses.","arU":"رَبَّنَآ ءَامَنَّا بِمَآ أَنزَلْتَ وَٱتَّبَعْنَا ٱلرَّسُولَ فَٱكْتُبْنَا مَعَ ٱلشَّٰهِدِينَ","arI":"رَبَّنَا٘ اٰمَنَّا بِمَا٘ اَنۡزَلۡتَ وَاتَّبَعۡنَا الرَّسُوۡلَ فَاكۡتُبۡنَا مَعَ الشّٰهِدِيۡنَ"},{"id":"q-583","cat":"quran","prophet":null,"sahabi":null,"who":"The Christians who heard the Revelation","tr":"Rabbanā āmannā faktubnā maʿash-shāhidīn.","en":"Our Lord, we believe — record us among the witnesses.","ref":"Quran 5:83 — tears, then these words, from those who recognized the truth","vv":[[5,83]],"ay":[[5,83]],"tags":["faith"],"note":"When they heard what was sent to the Messenger, their eyes overflowed with tears — and this was their dua.","arU":"يَقُولُونَ رَبَّنَآ ءَامَنَّا فَٱكْتُبْنَا مَعَ ٱلشَّٰهِدِينَ","arI":"يَقُوۡلُوۡنَ رَبَّنَا٘ اٰمَنَّا فَاكۡتُبۡنَا مَعَ الشّٰهِدِيۡنَ"},{"id":"q-475","cat":"quran","prophet":null,"sahabi":null,"who":"The oppressed believers","tr":"Rabbanā akhrijnā min hādhihil-qaryatiẓ-ẓālimi ahluhā, wajʿal lan min ladunka waliyyan wajʿal lan min ladunka naṣīrā.","en":"Our Lord, take us out of this city whose people are oppressors, and appoint for us from Yourself a protector, and appoint for us from Yourself a helper.","ref":"Quran 4:75 — the dua of the weak held back from emigration","vv":[[4,75]],"ay":[[4,75]],"tags":["ease","protection"],"note":"The prayer of those trapped among the oppressive — a protector and a helper from Allah Himself.","arU":"يَقُولُونَ رَبَّنَآ أَخْرِجْنَا مِنْ هَٰذِهِ ٱلْقَرْيَةِ ٱلظَّالِمِ أَهْلُهَا وَٱجْعَل لَّنَا مِن لَّدُنكَ وَلِيًّۭا وَٱجْعَل لَّنَا مِن لَّدُنكَ نَصِيرًا","arI":"يَقُوۡلُوۡنَ رَبَّنَا٘ اَخۡرِجۡنَا مِنۡ هٰذِهِ الۡقَرۡيَةِ الظَّالِمِ اَهۡلُهَاۚ وَاجۡعَلۡ لَّنَا مِنۡ لَّدُنۡكَ وَلِيًّاۚۙ وَّاجۡعَلۡ لَّنَا مِنۡ لَّدُنۡكَ نَصِيۡرًاؕ‏"},{"id":"q-1724","cat":"quran","prophet":null,"sahabi":null,"who":"Prescribed for every believer — for one's parents","tr":"Rabbir-ḥamhumā kamā rabbayānī ṣaghīrā.","en":"My Lord, have mercy upon them both as they brought me up when I was small.","ref":"Quran 17:24 — the dua Allah commands for every Muslim's parents","vv":[[17,24]],"ay":[[17,24]],"tags":["family","gratitude"],"note":"The one dua the Quran commands you to say — mercy for the parents who raised you, repaid with the same word: rabbayānī.","arU":"وَقُل رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًۭا","arI":"وَقُلۡ رَّبِّ ارۡحَمۡهُمَا كَمَا رَبَّيٰنِيۡ صَغِيۡرًاؕ‏"},{"id":"q-4615","cat":"quran","prophet":null,"sahabi":null,"who":"The believing man at forty","tr":"Rabbi awziʿnī an ashkura niʿmataka allatī anʿamta ʿalayya wa ʿalā wālidayya wa an aʿmala ṣāliḥan tarḍāhu...","en":"My Lord, enable me to be grateful for Your favour which You have bestowed upon me and upon my parents, and to work righteousness of which You approve, and make righteous for me my offspring. Indeed, I have repented to You, and indeed, I am of the Muslims.","ref":"Quran 46:15 — the dua at the age of full strength","vv":[[46,15]],"ay":[[46,15]],"tags":["gratitude","family","forgiveness"],"note":"Forty years, a man's maturity — the Quran hands him these words: gratitude, righteous work, righteous children, and repentance.","arU":"قَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَٰلِحًۭا تَرْضَىٰهُ وَأَصْلِحْ لِى فِى ذُرِّيَّتِىٓ ۖ إِنِّى تُبْتُ إِلَيْكَ وَإِنِّى مِنَ ٱلْمُسْلِمِينَ","arI":"قَالَ رَبِّ اَوۡزِعۡنِيۡ٘ اَنۡ اَشۡكُرَ نِعۡمَتَكَ الَّتِيۡ٘ اَنۡعَمۡتَ عَلَيَّ وَعَلٰي وَالِدَيَّ وَاَنۡ اَعۡمَلَ صَالِحًا تَرۡضٰىهُ وَاَصۡلِحۡ لِيۡ فِيۡ ذُرِّيَّتِيۡۚؕ اِنِّيۡ تُبۡتُ اِلَيۡكَ وَاِنِّيۡ مِنَ الۡمُسۡلِمِيۡنَ"},{"id":"m-istikhara","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ، ثُمَّ رَضِّنِي بِهِ","tr":"Allāhumma innī astakhīruka bi-ʿilmik, wa astaqdiruka biqudratik, wa asʾaluka min faḍlikal-ʿaẓīm... (then name the matter)","en":"O Allah, I seek Your guidance by Your knowledge and Your power, and I ask You of Your immense bounty... If You know that this matter (name it) is good for me in my religion, my livelihood and the outcome of my affair, then decree it for me and bless it for me; and if You know it to be bad for me, then turn it away from me and turn me away from it, and decree good for me wherever it is, and make me content with it.","ref":"Sahih al-Bukhari 1166 — the dua of istikhara (seeking guidance in a decision)","tags":["guidance","ease"],"note":"The Prophet's ﷺ complete istikhara — taught to the Companions as the Quran teaches surahs: say it whenever a matter is decided, then be content with what Allah chooses.","hadith":true},{"id":"m-anx","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ","tr":"Allāhumma innī aʿūdhu bika minal-hammi wal-ḥazan, wal-ʿajzi wal-kasal, wal-bukhli wal-jubn, wa ḍalaʿid-dayn wa ghalabatir-rijāl.","en":"O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from miserliness and cowardice, from the burden of debt and from being overpowered by others.","ref":"Sunan Abu Dawud 1555 (sahih) — the dua of distress","tags":["ease","patience","rizq"],"note":"The Prophet's ﷺ dua for the crushing weight of life — every inner and outer hardship named in one breath.","hadith":true},{"id":"m-dajjal","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، وَمِنْ عَذَابِ جَهَنَّمَ، وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ، وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ","tr":"Allāhumma innī aʿūdhu bika min ʿadhābil-qabr, wa min ʿadhābi jahannam, wa min fitnatil-maḥyā wal-mamāt, wa min sharri fitnatil-Masīḥid-Dajjāl.","en":"O Allah, I seek refuge in You from the punishment of the grave, from the punishment of Hellfire, from the trials of life and death, and from the evil affliction of the False Messiah.","ref":"Sahih al-Bukhari 1377 · Sahih Muslim 589 — the four-refuge dua","tags":["protection","akhirah"],"note":"The four refuges the Prophet ﷺ taught his Companions to seek after every tashahhud.","hadith":true},{"id":"m-ruqya","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"أَذْهِبِ الْبَاسَ، رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا","tr":"Adhhibil-ba's, Rabban-nās, ishfi wa antash-Shāfī, lā shifā'a illā shifā'uk, shifā'an lā yughādiru saqamā.","en":"Remove the harm, O Lord of the people. Heal — You are the Healer. There is no healing except Your healing: a healing that leaves no illness behind.","ref":"Sahih al-Bukhari 5735 — the ruqya the Prophet ﷺ made for the sick","tags":["healing"],"note":"The Prophet's ﷺ own prayer over the sick — healing that leaves nothing of the disease behind.","hadith":true},{"id":"m-sick","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"أَسْأَلُ اللَّهَ الْعَظِيمَ، رَبَّ الْعَرْشِ الْعَظِيمِ، أَنْ يَشْفِيَكَ","tr":"As'alullāhal-ʿAẓīm, Rabbal-ʿArshil-ʿAẓīm, an yashfiyak.","en":"I ask Allah the Mighty, the Lord of the Mighty Throne, to cure you.","ref":"Sunan Abu Dawud 3106 · Jami At-Tirmidhi 2083 (hasan) — said seven times to the sick","tags":["healing"],"note":"Whoever visits a sick person and says this seven times — the Prophet ﷺ promised he will be cured, unless his appointed time has come.","hadith":true},{"id":"m-wake","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ","tr":"Alḥamdu lillāhil-ladhī aḥyānā baʿda mā amātanā wa ilayhin-nushūr.","en":"All praise is for Allah who gave us life after He took it, and to Him is the resurrection.","ref":"Sahih al-Bukhari 6312 — the first words upon waking","tags":["gratitude","faith"],"note":"Sleep is the little death — and these are the words that receive the new day.","hadith":true},{"id":"m-travel","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ","tr":"Subḥānal-ladhī sakhkhara lanā hādhā wa mā kunnā lahu muqrinīn, wa innā ilā rabbinā lamunqalibūn. Allāhumma innā nas'aluka fī safarinā hādhal-birra wat-taqwā...","en":"Glory to Him who subjected this to us — we could never have done it alone. Indeed to our Lord we are returning. O Allah, we ask You on this journey for righteousness and piety... O Allah, make this journey easy for us and fold its distance; You are the Companion in travel and the Guardian over the family.","ref":"Sahih Muslim 1342 — the travel dua of the Prophet ﷺ","tags":["protection","ease","gratitude"],"note":"The words the Prophet ﷺ said whenever his mount carried him — the tasbih of subjection, then the requests of every traveller.","hadith":true},{"id":"m-adhan","cat":"muhammad","prophet":"muhammad","sahabi":null,"who":"Prophet Muhammad ﷺ","ar":"اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ","tr":"Allāhumma rabba hādhihid-daʿwatit-tāmmah, waṣ-ṣalātil-qā'imah, āti Muḥammadanil-wasīlata wal-faḍīlah, wabʿathhu maqāman maḥmūdanil-ladhī waʿadtah.","en":"O Allah, Lord of this perfect call and the prayer to be offered, grant Muhammad the intercession and favour, and raise him to the praised station You promised him.","ref":"Sahih al-Bukhari 614 — the dua after the adhan","tags":["faith","akhirah"],"note":"Whoever says this when the adhan ends — the Prophet's ﷺ intercession is his on the Day of Resurrection.","hadith":true},{"id":"s-fatima","cat":"sahaba","prophet":null,"sahabi":"fatima","who":"Fatimah رضي الله عنها — the tasbih her father ﷺ taught her","ar":"سُبْحَانَ اللَّهِ ثَلَاثًا وَثَلَاثِينَ، وَالْحَمْدُ لِلَّهِ ثَلَاثًا وَثَلَاثِينَ، وَاللَّهُ أَكْبَرَ أَرْبَعًا وَثَلَاثِينَ (وَإِذَا أَخَذْتَ مَضْجَعَكَ فَقُولِي: الْحَمْدُ لِلَّهِ ثَلَاثًا وَثَلَاثِينَ، وَسُبْحَانَ اللَّهِ ثَلَاثًا وَثَلَاثِينَ، وَاللَّهُ أَكْبَرَ أَرْبَعًا وَثَلَاثِينَ — هُوَ خَيْرٌ لَكِ مِنْ خَادِمٍ)","tr":"Subḥānallāh 33×, wal-ḥamdu lillāh 33×, wallāhu Akbar 34× — before sleep.","en":"Glory be to Allah 33 times, all praise to Allah 33 times, Allah is the Greatest 34 times — when you lie down for sleep. The Prophet ﷺ told Fatimah رضي الله عنها: \"It is better for you than a servant.\"","ref":"Sahih al-Bukhari 3113 — the tasbih of Fatimah رضي الله عنها","tags":["gratitude","ease","family"],"note":"She came asking for a servant; her father ﷺ gave her instead the tasbih that is better — the nightly dhikr that carries her name to this day.","hadith":true}];

const DUA_PROPHETS = [{"id":"muhammad","en":"Prophet Muhammad","ar":"مُحَمَّد","honor":"ﷺ","icon":"assets/prophets/25_muhammad.webp","top":true,"bio":"The Seal of the Prophets — the duas Allah taught him, the duas he ﷺ loved, the dua he ﷺ called the best."},{"id":"adam","en":"Prophet Adam","ar":"آدَم","honor":"عليه السلام","icon":"assets/prophets/01_adam.webp","bio":"The first man and the first repentant — his dua is the pattern of every return to Allah."},{"id":"idris","en":"Prophet Idris","ar":"إِدْرِيس","honor":"عليه السلام","icon":"assets/prophets/02_idris.webp","bio":"Honoured in the Quran: \"a man of truth, a prophet — and We raised him to a high station\" (19:56–57). No supplication of his is preserved in the Book.","nodua":true},{"id":"nuh","en":"Prophet Nuh","ar":"نُوح","honor":"عليه السلام","icon":"assets/prophets/03_nuh.webp","bio":"The first great caller — 950 years of patience, and duas that span relief, family and forgiveness."},{"id":"hud","en":"Prophet Hud","ar":"هُود","honor":"عليه السلام","icon":"assets/prophets/04_hud.webp","bio":"He called ʿĀd to forgiveness (11:50–52); the Book preserves the call, not a personal dua of his.","nodua":true},{"id":"salih","en":"Prophet Salih","ar":"صَالِح","honor":"عليه السلام","icon":"assets/prophets/05_salih.webp","bio":"He told Thamūd: \"Ask forgiveness of Him, then repent to Him\" (11:61). No personal dua is preserved.","nodua":true},{"id":"ibrahim","en":"Prophet Ibrahim","ar":"إِبْرَاهِيم","honor":"عليه السلام","icon":"assets/prophets/06_ibrahim.webp","bio":"The Khalīl of Allah — the most-quoted dua-maker in the Book: the Kaaba, the children, the city, the graves, the showing of the dead."},{"id":"lut","en":"Prophet Lut","ar":"لُوط","honor":"عليه السلام","icon":"assets/prophets/07_lut.webp","bio":"\"My Lord, save me and my family from what they do.\""},{"id":"ismail","en":"Prophet Ismail","ar":"إِسْمَاعِيل","honor":"عليه السلام","icon":"assets/prophets/08_ismail.webp","bio":"With his father he raised the Kaaba and prayed with him — father and son, one dua."},{"id":"ishaq","en":"Prophet Ishaq","ar":"إِسْحَاق","honor":"عليه السلام","icon":"assets/prophets/09_ishaq.webp","bio":"The angels gave his glad tidings to Ibrahim عليه السلام (11:69–71, 37:112–113). No personal supplication of his is preserved.","nodua":true},{"id":"yaqub","en":"Prophet Yaqub","ar":"يَعْقُوب","honor":"عليه السلام","icon":"assets/prophets/10_yaqub.webp","bio":"\"I only complain of my suffering and my grief to Allah\" — the words of a heart that never lost hope."},{"id":"yusuf","en":"Prophet Yusuf","ar":"يُوسُف","honor":"عليه السلام","icon":"assets/prophets/11_yusuf.webp","bio":"The end of every trial: \"Cause me to die a Muslim and join me with the righteous.\""},{"id":"ayyub","en":"Prophet Ayyub","ar":"أَيُّوب","honor":"عليه السلام","icon":"assets/prophets/12_ayyub.webp","bio":"The most patient man — his dua is THE dua of the sick."},{"id":"shuayb","en":"Prophet Shu'ayb","ar":"شُعَيْب","honor":"عليه السلام","icon":"assets/prophets/13_shuayb.webp","bio":"\"My success is only through Allah — in Him I have trusted, and to Him I turn.\""},{"id":"musa","en":"Prophet Musa","ar":"مُوسَى","honor":"عليه السلام","icon":"assets/prophets/14_musa.webp","bio":"The most-mentioned prophet in the Book — a dua at every turn of his story: fear, forgiveness, speech, rizq, sight."},{"id":"harun","en":"Prophet Harun","ar":"هَارُون","honor":"عليه السلام","icon":"assets/prophets/15_harun.webp","bio":"He stood with his brother Musa عليهما السلام before Firʿawn (10:75, 20:70). No separate supplication of his is preserved — the duas of their mission were said together.","nodua":true},{"id":"dhulkifl","en":"Prophet Dhul-Kifl","ar":"ذُو الْكِفْل","honor":"عليه السلام","icon":"assets/prophets/16_dhul_kifl.webp","bio":"Praised for patience (21:85–86, 38:48). No supplication is preserved.","nodua":true},{"id":"dawud","en":"Prophet Dawud","ar":"دَاوُود","honor":"عليه السلام","icon":"assets/prophets/17_dawud.webp","bio":"\"A servant of Ours with strength, ever turning [to Us]\" (38:17). When tried, \"he sought forgiveness from his Lord and fell bowing\" (38:24) — the words themselves are not preserved.","nodua":true},{"id":"sulayman","en":"Prophet Sulayman","ar":"سُلَيْمَان","honor":"عليه السلام","icon":"assets/prophets/18_sulayman.webp","bio":"A kingdom asked with forgiveness first — and a dua of thanks the Prophet ﷺ taught us."},{"id":"ilyas","en":"Prophet Ilyas","ar":"إِلْيَاس","honor":"عليه السلام","icon":"assets/prophets/19_ilyas.webp","bio":"\"Of Our believing servants\" (37:123–132) — greeted by name: \"Peace be upon Ilyāsīn\" (37:130). No supplication is preserved.","nodua":true},{"id":"alyasa","en":"Prophet Al-Yasa","ar":"الْيَسَع","honor":"عليه السلام","icon":"assets/prophets/20_al_yasa.webp","bio":"Named with Ismail and Dhul-Kifl among \"the good\" (38:48). No supplication is preserved.","nodua":true},{"id":"yunus","en":"Prophet Yunus","ar":"يُونُس","honor":"عليه السلام","icon":"assets/prophets/21_yunus.webp","bio":"The call of Dhun-Nun — the Prophet ﷺ said whoever calls with it is answered (Bukhari 3384)."},{"id":"zakariyya","en":"Prophet Zakariyya","ar":"زَكَرِيَّا","honor":"عليه السلام","icon":"assets/prophets/22_zakariya.webp","bio":"Old age, a barren wife, an unseen heir — and never a broken hope."},{"id":"yahya","en":"Prophet Yahya","ar":"يَحْيَى","honor":"عليه السلام","icon":"assets/prophets/23_yahya.webp","bio":"\"Peace be upon him the day he was born\" (19:15). No supplication is preserved.","nodua":true},{"id":"isa","en":"Prophet Isa","ar":"عِيسَى","honor":"عليه السلام","icon":"assets/prophets/24_isa.webp","bio":"The table from heaven — a request for the disciples, a sign for the worlds."}];

const DUA_SAHABA = [{"id":"abubakr","en":"Abu Bakr as-Siddiq","ar":"أَبُو بَكْرٍ الصِّدِّيق","honor":"رضي الله عنه","kh":true,"bio":"The first Khalifa — the dua the Prophet ﷺ taught him for his salah."},{"id":"umar","en":"Umar ibn al-Khattab","ar":"عُمَرُ بْنُ الْخَطَّاب","honor":"رضي الله عنه","kh":true,"bio":"The second Khalifa — the dua he made his constant companion."},{"id":"uthman","en":"Uthman ibn Affan","ar":"عُثْمَانُ بْنُ عَفَّان","honor":"رضي الله عنه","kh":true,"bio":"The third Khalifa — the shahada after wudu, \"the keys to eight doors\"."},{"id":"ali","en":"Ali ibn Abi Talib","ar":"عَلِيُّ بْنُ أَبِي طَالِب","honor":"رضي الله عنه","kh":true,"bio":"The fourth Khalifa — the comprehensive dua he loved."},{"id":"aisha","en":"Aisha bint Abi Bakr","ar":"عَائِشَة","honor":"رضي الله عنها","bio":"The Mother of the Believers — the dua for Laylat al-Qadr."},{"id":"ibnabbas","en":"Abdullah ibn Abbas","ar":"عَبْدُ اللهِ بْنُ عَبَّاس","honor":"رضي الله عنهما","bio":"The interpreter of the Quran — a dua from the Prophet ﷺ made him that."},{"id":"abuhurairah","en":"Abu Hurairah","ar":"أَبُو هُرَيْرَة","honor":"رضي الله عنه","bio":"\"The Prophet ﷺ sought forgiveness more than seventy times a day\" — he counted."},{"id":"anas","en":"Anas ibn Malik","ar":"أَنَسُ بْنُ مَالِك","honor":"رضي الله عنه","bio":"The servant of the Prophet ﷺ — the dua Umm Sulaym asked for him, answered for a hundred years."},{"id":"fatima","en":"Fatimah bint Muhammad","ar":"فَاطِمَةُ بِنْتُ مُحَمَّدٍ","honor":"رضي الله عنها","bio":"The daughter of the Prophet ﷺ — the tasbih he ﷺ taught her at night is better than a servant, and it carries her name to this day."}];

const DUA_NEEDS = [{"id":"guidance","ar":"هُدًى","en":"Guidance & the Straight Path"},{"id":"faith","ar":"إِيمَان","en":"Faith & a Firm Heart"},{"id":"forgiveness","ar":"مَغْفِرَة","en":"Forgiveness"},{"id":"ease","ar":"فَرَج","en":"Ease & Relief"},{"id":"protection","ar":"حِفْظ","en":"Protection & Refuge"},{"id":"family","ar":"أَهْل","en":"Family & Children"},{"id":"rizq","ar":"رِزْق","en":"Provision & Work"},{"id":"knowledge","ar":"عِلْم","en":"Knowledge & Wisdom"},{"id":"patience","ar":"صَبْر","en":"Patience & Steadfastness"},{"id":"gratitude","ar":"شُكْر","en":"Gratitude & Worship"},{"id":"healing","ar":"شِفَاء","en":"Healing & Sickness"},{"id":"akhirah","ar":"آخِرَة","en":"The Hereafter & a Good End"}];

/* ============ duas.js v3.1 UI — tiles → pages → FULL-PAGE duas ============
   v3.1 (user request: "give option as view as inside tile tiles or list then
   they can choose how they prefer — even inside all of them the same"): ONE
   shared Tiles / List preference (noor.view.mode, shared with Tasbih),
   switchable beside the search bar on EVERY level of the duas section —
   the home categories, the prophets, the Sahaba, the needs and the dua
   lists all follow it instantly, and it persists.
   User spec, verbatim (v3.0):
   · "in dua make tiles like dua of prophets and dua of all sahabas including
     khulfa e rashideen" — tile grid per prophet (calligraphy icons), the
     Khulafa-e-Rashideen first among the Sahaba
   · "when i click the tile show the dua on the full page no popup things" —
     every dua opens as its own full page inside the duas section
   · "first should be our prophet then follow according to quran" — Muhammad
     ﷺ first, then the Quranic order of the 25 prophets
   · "add عليه السلام when taking any prophet names … for our prophet we
     have ﷺ" — the honorific travels with every name
   · "everything with reference and where it is mentioned in quran" — every
     Quranic dua carries its surah:ayah; the Arabic is VERBATIM from the
     mushaf text (Uthmani or the genuine Indo-Pak edition, per the writing
     setting — never a hand-typed copy)
   · "listen will be on same page and roman english as well" — the reciter's
     voice for Quranic duas (the complete verse(s)), translit under the Arabic
   · "proper search bar so we can even search properly" — live search across
     every dua, prophet, companion, need and reference */
'use strict';

let duaTtsId = null;

/* ---- favourites (same store key, existing stars survive) ---- */
function duaFavs() {
  try { return JSON.parse((typeof Store !== 'undefined' ? Store.get('dua.favs', '[]') : '[]')) || []; }
  catch (e) { return []; }
}
function duaFavToggle(ref) {
  const list = duaFavs();
  const i = list.indexOf(ref);
  if (i >= 0) list.splice(i, 1); else list.push(ref);
  if (typeof Store !== 'undefined') Store.set('dua.favs', JSON.stringify(list));
  return i < 0;
}
function duaIsFav(ref) { return duaFavs().indexOf(ref) >= 0; }

/* ---- v3.1: the SHARED Tiles / List view preference (duas + tasbih) ----
   One store key, one segmented control, applied on every level. */
function viewPref() {
  try { return (typeof Store !== 'undefined' && Store.get('view.mode', 'tiles') === 'list') ? 'list' : 'tiles'; }
  catch (e) { return 'tiles'; }
}
function viewSet(mode) {
  try { Store.set('view.mode', mode === 'list' ? 'list' : 'tiles'); } catch (e) {}
  try { if (typeof toast === 'function') toast(mode === 'list' ? 'List view' : 'Tiles view', 1400); } catch (e) {}
}
/* the segmented control — two icon buttons (grid / list) */
function viewSegHtml() {
  const vm = viewPref();
  return '<div class="viewseg" role="group" aria-label="View as tiles or list">' +
    '<button type="button" class="vs-btn' + (vm === 'tiles' ? ' on' : '') + '" data-vsm="tiles" title="Tiles" aria-label="View as tiles"><span data-icon="grid"></span></button>' +
    '<button type="button" class="vs-btn' + (vm === 'list' ? ' on' : '') + '" data-vsm="list" title="List" aria-label="View as list"><span data-icon="list"></span></button>' +
    '</div>';
}
function viewSegBind(scope, rerender) {
  (scope || document).querySelectorAll('.viewseg .vs-btn').forEach(b => {
    b.onclick = ev => {
      ev.stopPropagation();
      if (b.classList.contains('on')) return;
      viewSet(b.dataset.vsm);
      (scope || document).querySelectorAll('.viewseg .vs-btn').forEach(x => x.classList.toggle('on', x.dataset.vsm === b.dataset.vsm));
      if (rerender) rerender();
    };
  });
}

/* ---- lookups ---- */
function duaById(id) { return DUA_POOL.find(d => d.id === id) || null; }
function duasOfProphet(pid) { return DUA_POOL.filter(d => d.prophet === pid); }
function duasOfSahabi(pid) { return DUA_POOL.filter(d => d.sahabi === pid); }
function duasOfNeed(nid) { return DUA_POOL.filter(d => (d.tags || []).indexOf(nid) >= 0); }
function duasOfCat(cat) { return DUA_POOL.filter(d => d.cat === cat); }

/* ---- the Arabic of a dua, in the WRITING THE USER CHOSE ----
   Full-verse duas come from the text engine (true Indo-Pak text when that
   writing is on); partial duas carry BOTH verbatim slices extracted from
   the two editions. Hadith duas stay in their own standard Arabic. */
function duaArabic(d) {
  if (!d) return '';
  if (d.hadith) return d.ar || '';
  const scr = (typeof quranScriptOn === 'function') ? quranScriptOn() : 'uthmani';
  if (d.arU) return (scr === 'indopak' && d.arI) ? d.arI : d.arU;
  if (d.vv && typeof quranAyahAr === 'function') {
    const v = d.vv[0];
    return quranAyahAr(v[0], v[1], v[2] || v[1], scr);
  }
  return d.ar || '';
}
/* normalized Arabic for search (plain typing finds the verse) */
function duaNormAr(t) {
  return String(t == null ? '' : t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D0-\u08FF\u0640]/g, '');
}

/* ---- audio: the reciter's voice, one clip per complete verse ---- */
function duaAudioUrls(d) {
  if (!d || d.hadith || !d.ay || typeof ayahAudioUrl !== 'function') return null;
  let ed = 'everyayah:Alafasy_128bps';
  try {
    if (typeof RECITERS !== 'undefined' && typeof $ === 'function' && $('q-reciter') && RECITERS[$('q-reciter').value])
      ed = RECITERS[$('q-reciter').value].id;
  } catch (e) {}
  const urls = d.ay.map(p => ayahAudioUrl(p[0], p[1], ed)).filter(Boolean);
  return urls.length ? urls : null;
}
/* V31 (user report: "if im playing any of these when i click x or leave
   page it should stop immediately"): leaving a dua — back to the grid,
   into another dua, out of the section — stops its audio AT ONCE. */
function duaAudioStop() {
  try {
    if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'dua') {
      NetPreview.stop(true);
    }
  } catch (e) {}
  duaTtsId = null;
  try { duaPaintListen(); } catch (e) {}
}
function duaListen(id, btn) {
  const d = duaById(id);
  if (!d) return;
  const urls = duaAudioUrls(d);
  if (!urls) return;
  /* same dua sounding → stop; another dua → swap instantly */
  if (typeof NetPreview !== 'undefined' && NetPreview.tag === 'dua' && duaTtsId === id && NetPreview.audio && !NetPreview.audio.ended) {
    NetPreview.stop(true); duaTtsId = null; duaPaintListen();
    return;
  }
  try { stopAllAudio('net'); } catch (e) {}
  duaTtsId = id;
  if (typeof NetPreview !== 'undefined') {
    NetPreview.start(urls, btn, () => { duaTtsId = null; duaPaintListen(); }, 'dua');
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

/* ---- the view stack (full-page navigation, no popups) ---- */
let duaView = { view: 'home' };
let duaStack = [];
function duaGo(view) {
  duaAudioStop();   /* V31: leaving a view stops its sound immediately */
  duaStack.push(duaView);
  duaView = view;
  duaRender(true);
  try { document.getElementById('duas-body').scrollIntoView({ block: 'start' }); } catch (e) {}
}
function duaBack() {
  duaAudioStop();   /* V31: same rule on the way back */
  duaView = duaStack.pop() || { view: 'home' };
  duaRender(true);
  try { document.getElementById('duas-body').scrollIntoView({ block: 'start' }); } catch (e) {}
}

/* ---- shared card / tile builders ---- */
function duaStarBtn(d) {
  const on = duaIsFav(d.ref);
  return '<button type="button" class="dua-star' + (on ? ' on' : '') + '" data-dua-star="' + esc(d.id) + '" aria-label="Favourite">' + (on ? '★' : '☆') + '</button>';
}
/* V31 (user report: "in duas section you are giving prophet names which
   are in english are too direct say alia salam and stuff also with the
   english name as well"): every prophet now carries his HONORIFIC in
   latin letters beside the English name — 'Prophet Yunus (Alaihis
   Salam)' — the Arabic honor stays where it was, and the everyday card
   labels carry the transliterated one too. */
function duaHonorEn(p) {
  if (!p) return '';
  if (p.id === 'muhammad') return 'Sallallahu Alaihi wa Sallam';
  if (String(p.honor || '').indexOf('\u0639\u0644\u064a\u0647\u0645\u0627') === 0) return 'Alaihimas Salam';
  if (String(p.honor || '').indexOf('\u0639\u0644\u064a\u0647\u0627') === 0) return 'Alaihas Salam';
  return 'Alaihis Salam';
}
function duaProphetLabel(p) {
  if (!p) return '';
  return p.en + ' (' + duaHonorEn(p) + ')';
}
/* V31: the short label for tight rows (tiles, list rows, timeline
   stations): "Yunus (Alaihis Salam)" — and for the Seal of the Prophets
   the ﷺ ligature, as the user asked. */
function duaProphetLabelShort(p) {
  if (!p) return '';
  if (p.id === 'muhammad') return 'Muhammad ﷺ';
  return p.en.replace('Prophet ', '') + ' (' + duaHonorEn(p) + ')';
}
function duaCard(d) {
  const urls = duaAudioUrls(d);
  let who = d.who;
  if (d.prophet) {
    const p = DUA_PROPHETS.find(x => x.id === d.prophet);
    who = p ? duaProphetLabel(p) : d.who;
  } else if (d.sahabi) {
    const s = DUA_SAHABA.find(x => x.id === d.sahabi);
    if (s) who = s.en + ' (RA)';
  }
  return '<div class="dua-card" data-dua-open="' + esc(d.id) + '">' +
    duaStarBtn(d) +
    '<div class="dua-who">' + esc(who) + '</div>' +
    '<div class="dua-ar" dir="rtl">' + esc(duaArabic(d)) + '</div>' +
    (d.tr ? '<div class="dua-tr">' + esc(d.tr) + '</div>' : '') +
    '<div class="dua-mean">“' + esc(d.en) + '”</div>' +
    '<div class="dua-ref"><span data-icon="doc"></span>' + esc(d.ref) + '</div>' +
    (urls ? '<button type="button" class="dua-listen" data-dua-listen="' + esc(d.id) + '"><span data-icon="volume"></span><span>Listen</span></button>' : '') +
  '</div>';
}
function bindDuaCards(scope) {
  (scope || document).querySelectorAll('[data-dua-open]').forEach(el => {
    el.onclick = ev => {
      if (ev.target.closest('[data-dua-star]') || ev.target.closest('[data-dua-listen]') || ev.target.closest('[data-dua-share]')) return;
      duaGo({ view: 'dua', id: el.dataset.duaOpen });
    };
  });
  (scope || document).querySelectorAll('[data-dua-star]').forEach(st => {
    st.onclick = ev => {
      ev.stopPropagation();
      const d = duaById(st.dataset.duaStar);
      const on = duaFavToggle(d ? d.ref : '');
      try { toast(on ? 'Added to favourites' : 'Removed from favourites'); } catch (e) {}
      duaRender(true);
    };
  });
  (scope || document).querySelectorAll('[data-dua-listen]').forEach(b => {
    b.onclick = ev => { ev.stopPropagation(); duaListen(b.dataset.duaListen, b); };
  });
  (scope || document).querySelectorAll('[data-dua-prophet]').forEach(el => {
    el.onclick = () => duaGo({ view: 'prophet', id: el.dataset.duaProphet });
  });
  /* V32: the prophets grid's timeline door */
  (scope || document).querySelectorAll('#dua-prophets-tl').forEach(el => {
    el.onclick = () => { try { showPage('timelines'); } catch (e) {} };
  });
  (scope || document).querySelectorAll('[data-dua-sahabi]').forEach(el => {
    el.onclick = () => duaGo({ view: 'sahabi', id: el.dataset.duaSahabi });
  });
  (scope || document).querySelectorAll('[data-dua-need]').forEach(el => {
    el.onclick = () => duaGo({ view: 'need', id: el.dataset.duaNeed });
  });
  (scope || document).querySelectorAll('[data-dua-occ]').forEach(el => {
    el.onclick = () => duaGo({ view: 'occasion', id: el.dataset.duaOcc });
  });
  try { applyIcons(); } catch (e) {}
}

/* ---- search ---- */
function duaSearchVal() { const sb = $('dua-search'); return sb ? sb.value.trim() : ''; }
function duaSearchResults(q) {
  const nq = duaNormAr(q).toLowerCase();
  return DUA_POOL.filter(d => {
    /* the haystack covers the English AND the Arabic of every name the dua
       travels with (prophet / companion / need) plus its own text */
    let extra = '';
    if (d.prophet) { const p = DUA_PROPHETS.find(x => x.id === d.prophet); if (p) extra += ' ' + p.en + ' ' + p.ar + ' ' + p.honor; }
    if (d.sahabi) { const s = DUA_SAHABA.find(x => x.id === d.sahabi); if (s) extra += ' ' + s.en + ' ' + s.ar + ' ' + s.honor; }
    (d.tags || []).forEach(t => { const n = DUA_NEEDS.find(x => x.id === t); if (n) extra += ' ' + n.en + ' ' + n.ar; });
    if (d.occ) d.occ.forEach(oid => { const o = DUA_OCCASIONS.find(x => x.id === oid); if (o) extra += ' ' + o.en + ' ' + o.ar + ' ' + (o.sub || ''); });
    const hay = (d.who + extra + ' ' + d.en + ' ' + (d.tr || '') + ' ' + d.ref + ' ' + (d.note || '')).toLowerCase();
    if (hay.indexOf(q.toLowerCase()) >= 0) return true;
    /* plain typing finds the Arabic too — marks never block a match */
    if (duaNormAr(extra + ' ' + duaArabic(d)).indexOf(nq) >= 0) return true;
    return false;
  });
}

/* ============================ THE ROUTER ============================ */
let duaKeepSearch = false;
function duaRender(keepSearch) {
  const wrap = $('duas-body');
  if (!wrap) return;
  if (!keepSearch) duaKeepSearch = false;
  const q = duaSearchVal();
  const v = duaView.view;

  const shell = (inner, sub) => {
    const searchVal = (window.__duaSearchStr || '');
    /* v3.1: the Tiles / List switch sits right beside the search bar.
       V32 (user report: "this view as tiles and list are just for 1st and
       2nd page of dua not everything other wise it will look creepy"):
       the toggle now appears ONLY on the grid levels — the duas home
       (1st page) and the category grids (2nd page: prophets, Sahaba,
       needs, occasions). The deeper pages are lists of DUA CARDS, which
       always render as full cards (list-rows there hid the meanings —
       the 'creepy' look); a full-page dua has no grid at all. */
    const GRID_VIEWS = ['home', 'prophets', 'sahaba', 'needs', 'occasions'];
    const seg = (GRID_VIEWS.indexOf(v) >= 0)
      ? '<div class="viewrow">' + viewSegHtml() + '<span class="viewrow-l">View as</span></div>' : '';
    wrap.innerHTML =
      '<div class="dua-hero">' +
        '<div class="dua-logo">' + (window.ICONS ? ICONS.hands : '') + '</div>' +
        '<div class="dua-hero-ar" dir="rtl">' + esc((typeof quranScriptOn === 'function' && quranScriptOn() === 'indopak' && window.DUA_HERO_AR_I) ? window.DUA_HERO_AR_I : (window.DUA_HERO_AR_U || '')) + '</div>' +
        '<div class="dua-hero-en">“And your Lord says: Call upon Me; I will respond to you.” — Quran 40:60</div>' +
      '</div>' +
      (v === 'home'
        ? '<div class="dua-searchbox"><span class="qsi" data-icon="search"></span><input type="search" id="dua-search" placeholder="Search duas, prophets, companions, needs, references…" autocomplete="off" aria-label="Search duas"></div>'
        : '<div class="dua-searchbox dua-search-sm"><span class="qsi" data-icon="search"></span><input type="search" id="dua-search" placeholder="Search…" autocomplete="off" aria-label="Search duas"></div>') +
      seg +
      (v !== 'home' ? '<button type="button" class="dua-back" id="dua-back"><span data-icon="chevL"></span><b>Back</b></button>' : '') +
      (sub || '') + '<div id="dua-list">' + inner + '</div>';
    viewSegBind(wrap, () => duaRender(true));
    const sb = $('dua-search');
    if (sb) {
      sb.value = searchVal;
      sb.oninput = () => {
        window.__duaSearchStr = sb.value;
        if (!sb.value.trim() && duaView.view === 'search') { duaBack(); return; }
        if (duaView.view !== 'search' && sb.value.trim()) { duaStack.push(duaView); duaView = { view: 'search' }; duaRender(true); }
        else duaRender(true);
        const nb = $('dua-search');
        if (nb) { nb.focus(); try { nb.setSelectionRange(nb.value.length, nb.value.length); } catch (e) {} }
      };
    }
    const bk = $('dua-back');
    if (bk) bk.onclick = () => duaBack();
    try { applyIcons(); } catch (e) {}
  };

  /* ---------- HOME: the tile grid ---------- */
  if (v === 'home') {
    window.__duaSearchStr = '';
    shell(
      '<div class="dua-tiles' + (viewPref() === 'list' ? ' listmode' : '') + '">' +
      '<button type="button" class="dua-tile dua-tile-gold" data-dua-view="prophets">' +
        '<span class="dua-tile-ic" data-icon="moonstar"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">ﷺ</div>' +
        '<div class="dua-tile-t">Duas of the Prophets</div>' +
        '<div class="dua-tile-s">All 25 prophets — Muhammad ﷺ first, then the Quranic order</div>' +
      '</button>' +
      '<button type="button" class="dua-tile" data-dua-view="sahaba">' +
        '<span class="dua-tile-ic" data-icon="shield"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">رضي الله عنهم</div>' +
        '<div class="dua-tile-t">Duas of the Sahaba</div>' +
        '<div class="dua-tile-s">The Khulafa-e-Rashideen first, then the Companions</div>' +
      '</button>' +
      '<button type="button" class="dua-tile" data-dua-view="needs">' +
        '<span class="dua-tile-ic" data-icon="hands"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">دُعَاء</div>' +
        '<div class="dua-tile-t">Duas for Every Need</div>' +
        '<div class="dua-tile-s">Ease, faith, forgiveness, family, rizq, healing… every dua with its place in the Quran</div>' +
      '</button>' +
      '<button type="button" class="dua-tile" data-dua-view="occasions">' +
        '<span class="dua-tile-ic" data-icon="clock"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">أَوقَات</div>' +
        '<div class="dua-tile-t">Duas by Occasion</div>' +
        '<div class="dua-tile-s">Morning · night · travel · food · illness · rain · dreams · wudu · clothing · riding…</div>' +
      '</button>' +
      '<button type="button" class="dua-tile" data-dua-view="quran">' +
        '<span class="dua-tile-ic" data-icon="book"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">ٱلْقُرْآن</div>' +
        '<div class="dua-tile-t">Every Voice in the Quran</div>' +
        '<div class="dua-tile-s">The believers, the angels, the people of the Cave…</div>' +
      '</button>' +
      '<button type="button" class="dua-tile" data-dua-view="scholars">' +
        '<span class="dua-tile-ic" data-icon="scroll"></span>' +
        '<div class="dua-tile-emblem" dir="rtl">رَحِمَهُمُ اللهُ</div>' +
        '<div class="dua-tile-t">The Scholars</div>' +
        '<div class="dua-tile-s">The imams\' constant duas</div>' +
      '</button>' +
      '<button type="button" class="dua-tile dua-tile-fav" data-dua-view="favs">' +
        '<span class="dua-tile-ic" data-icon="heart"></span>' +
        '<div class="dua-tile-emblem">★ ' + duaFavs().length + '</div>' +
        '<div class="dua-tile-t">Favourites</div>' +
        '<div class="dua-tile-s">Your starred duas</div>' +
      '</button>' +
      '</div>');
    wrap.querySelectorAll('[data-dua-view]').forEach(t => {
      t.onclick = () => {
        const dest = t.dataset.duaView;
        duaGo(dest === 'favs' ? { view: 'favs' } : { view: dest });
      };
    });
    return bindDuaCards(wrap);
  }

  /* ---------- SEARCH RESULTS ---------- */
  if (v === 'search') {
    const res = duaSearchResults(q);
    const groups = [];
    const label = { muhammad: 'Prophet Muhammad ﷺ', prophet: 'The Prophets (Alaihimus Salam)', sahaba: 'The Sahaba (RA)', quran: 'Every voice in the Quran', scholar: 'The Scholars' };
    Object.keys(label).forEach(cat => {
      const items = res.filter(d => d.cat === cat);
      if (items.length) groups.push('<div class="dua-sec-head"><b>' + label[cat] + '</b><span class="dua-sec-note">' + items.length + ' found</span></div>' + items.map(duaCard).join(''));
    });
    return finish(shell(groups.join('') || '<div class="hint" style="padding:18px;text-align:center">No dua matches — try another word.</div>'));
  }

  /* ---------- PROPHETS GRID (25, calligraphy icons) ---------- */
  if (v === 'prophets') {
    const qq = q.toLowerCase();
    const list = DUA_PROPHETS.filter(p => !qq || (p.en + ' ' + p.ar + ' ' + (p.honor || '')).toLowerCase().indexOf(qq) >= 0 || duasOfProphet(p.id).some(d => (d.en + ' ' + (d.tr || '') + ' ' + d.ref).toLowerCase().indexOf(qq) >= 0));
    const html = list.map(p => {
      const n = duasOfProphet(p.id).length;
      return '<button type="button" class="dua-ptile' + (p.top ? ' dua-ptile-top' : '') + '" data-dua-prophet="' + p.id + '">' +
        '<span class="dua-pi"><img src="' + p.icon + '" alt="' + esc(p.en) + '" loading="lazy" width="112" height="112"></span>' +
        '<span class="dua-ptile-ar" dir="rtl">' + p.ar + ' <b class="dua-honor">' + p.honor + '</b></span>' +
        '<span class="dua-ptile-en">' + esc(duaProphetLabelShort(p)) + '</span>' +
        '<span class="dua-ptile-n">' + (n ? n + (n > 1 ? ' duas' : ' dua') : 'see page') + '</span>' +
      '</button>';
    }).join('');
    /* V32 (user report: "the timeline of prophets and or anything is
       missing"): the full chronological timeline — all 25 prophets with
       their eras and evidence — is one tap from the prophets grid. */
    const tlLink = qq ? '' :
      '<div style="display:flex;justify-content:center;margin:2px 0 12px"><button type="button" class="x-chip" id="dua-prophets-tl"><span data-icon="scroll" style="vertical-align:-3px"></span>&nbsp; See all 25 on the timeline</button></div>';
    return finish(shell((html ? tlLink + '<div class="dua-ptiles' + (viewPref() === 'list' ? ' listmode' : '') + '">' + html + '</div>' : emptyHint(q))));
  }

  /* ---------- ONE PROPHET ---------- */
  if (v === 'prophet') {
    const p = DUA_PROPHETS.find(x => x.id === duaView.id) || {};
    const duas = duasOfProphet(p.id);
    const head =
      '<div class="dua-pagehead' + (p.top ? ' dua-pagehead-top' : '') + '">' +
        '<div class="dua-pagehead-ic"><img src="' + (p.icon || '') + '" alt="" width="96" height="96"></div>' +
        '<div class="dua-pagehead-ar" dir="rtl">' + (p.ar || '') + ' <b class="dua-honor">' + (p.honor || 'عليه السلام') + '</b></div>' +
        '<div class="dua-pagehead-en">' + esc(duaProphetLabel(p) || '') + '</div>' +
        (p.bio ? '<div class="dua-pagehead-bio">' + esc(p.bio) + '</div>' : '') +
      '</div>';
    let body = '';
    if (duas.length) body = duas.map(duaCard).join('');
    else if (p.nodua && p.bio) body = '<div class="dua-card dua-nodua"><div class="dua-mean">No supplication of his is preserved in the Quran — what the Book preserves is his station: see the note above with its exact references.</div></div>';
    else body = '<div class="hint" style="padding:14px;text-align:center">No duas here yet.</div>';
    return finish(shell(body, head));
  }

  /* ---------- SAHABA GRID (Khulafa first) ---------- */
  if (v === 'sahaba') {
    const qq = q.toLowerCase();
    const kh = DUA_SAHABA.filter(s => s.kh), rest = DUA_SAHABA.filter(s => !s.kh);
    const tile = s =>
      '<button type="button" class="dua-stile' + (s.kh ? ' dua-stile-kh' : '') + '" data-dua-sahabi="' + s.id + '">' +
        '<span class="dua-sic" dir="rtl">' + s.ar.split(' ').slice(0, 2).join(' ') + '</span>' +
        '<span class="dua-stile-en">' + esc(s.en) + '</span>' +
        '<span class="dua-honor">' + s.honor + '</span>' +
        '<span class="dua-ptile-n">' + duasOfSahabi(s.id).length + ' dua' + (duasOfSahabi(s.id).length > 1 ? 's' : '') + '</span>' +
      '</button>';
    const match = s => !qq || (s.en + ' ' + s.ar).toLowerCase().indexOf(qq) >= 0 || duasOfSahabi(s.id).some(d => (d.en + ' ' + d.ref).toLowerCase().indexOf(qq) >= 0);
    const head = '<div class="dua-sec-head dua-sec-kh"><b>The Khulafa-e-Rashideen</b><span class="dua-sec-note">Allah promised them "the highest company" (Quran 4:69)</span></div>';
    const lm = viewPref() === 'list' ? ' listmode' : '';
    return finish(shell(head +
      '<div class="dua-sgrid' + lm + '">' + kh.filter(match).map(tile).join('') + '</div>' +
      '<div class="dua-sec-head" style="margin-top:14px"><b>The Companions</b><span class="dua-sec-note">The men and women Allah praised in 9:100</span></div>' +
      '<div class="dua-sgrid' + lm + '">' + rest.filter(match).map(tile).join('') + '</div>'));
  }

  /* ---------- ONE SAHABI ---------- */
  if (v === 'sahabi') {
    const s = DUA_SAHABA.find(x => x.id === duaView.id) || {};
    const duas = duasOfSahabi(s.id);
    const head =
      '<div class="dua-pagehead dua-pagehead-sa">' +
        '<div class="dua-sic dua-sic-big" dir="rtl">' + (s.ar || '').split(' ').slice(0, 2).join(' ') + '</div>' +
        '<div class="dua-pagehead-en">' + esc(s.en || '') + ' <b class="dua-honor">' + (s.honor || '') + '</b></div>' +
        (s.bio ? '<div class="dua-pagehead-bio">' + esc(s.bio) + '</div>' : '') +
      '</div>';
    return finish(shell(duas.map(duaCard).join(''), head));
  }

  /* ---------- NEEDS GRID ---------- */
  if (v === 'needs') {
    const qq = q.toLowerCase();
    const tiles = DUA_NEEDS.filter(n => !qq || (n.en + ' ' + n.ar).toLowerCase().indexOf(qq) >= 0 || duasOfNeed(n.id).some(d => (d.en + ' ' + d.ref).toLowerCase().indexOf(qq) >= 0))
      .map(n =>
        '<button type="button" class="dua-ntile" data-dua-need="' + n.id + '">' +
          '<span class="dua-nic" dir="rtl">' + n.ar + '</span>' +
          '<span class="dua-ntile-t">' + esc(n.en) + '</span>' +
          '<span class="dua-ptile-n">' + duasOfNeed(n.id).length + ' duas</span>' +
        '</button>').join('');
    return finish(shell('<div class="dua-ngrid' + (viewPref() === 'list' ? ' listmode' : '') + '">' + tiles + '</div>' + (tiles ? '' : emptyHint(q))));
  }

  /* ---------- ONE NEED ---------- */
  if (v === 'need') {
    const n = DUA_NEEDS.find(x => x.id === duaView.id) || {};
    const duas = duasOfNeed(n.id);
    return finish(shell(duas.map(duaCard).join(''),
      '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">' + (n.ar || '') + '</div><div class="dua-pagehead-en">' + esc(n.en || '') + '</div></div>'));
  }

  /* ---------- OCCASIONS GRID (v3.0: the dua library by occasion) ---------- */
  if (v === 'occasions') {
    const qq = q.toLowerCase();
    const tiles = DUA_OCCASIONS.filter(o => !qq || (o.en + ' ' + o.sub).toLowerCase().indexOf(qq) >= 0 || duasOfOccasion(o.id).some(d => (d.en + ' ' + d.ref + ' ' + (d.note || '')).toLowerCase().indexOf(qq) >= 0))
      .map(o =>
        '<button type="button" class="dua-ntile" data-dua-occ="' + o.id + '">' +
          '<span class="dua-nic" dir="rtl">' + o.ar + '</span>' +
          '<span class="dua-ntile-t">' + esc(o.en) + '</span>' +
          '<span class="dua-ptile-n">' + duasOccCount(o.id) + ' duas</span>' +
        '</button>').join('');
    return finish(shell('<div class="dua-ngrid' + (viewPref() === 'list' ? ' listmode' : '') + '">' + tiles + '</div>' + (tiles ? '' : emptyHint(q))));
  }

  /* ---------- ONE OCCASION ---------- */
  if (v === 'occasion') {
    const o = DUA_OCCASIONS.find(x => x.id === duaView.id) || {};
    const duas = duasOfOccasion(o.id);
    return finish(shell(duas.map(duaCard).join(''),
      '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">' + (o.ar || '') + '</div><div class="dua-pagehead-en">' + esc(o.en || '') + '</div>' +
      (o.sub ? '<div class="dua-pagehead-bio">' + esc(o.sub) + '</div>' : '') + '</div>'));
  }

  /* ---------- QURAN VOICES ---------- */
  if (v === 'quran') return finish(shell(duasOfCat('quran').map(duaCard).join(''),
    '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic" dir="rtl">ٱلْأَصْوَات</div><div class="dua-pagehead-en">Every voice in the Quran</div></div>'));

  /* ---------- SCHOLARS ---------- */
  if (v === 'scholars') return finish(shell(duasOfCat('scholar').map(duaCard).join(''),
    '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic" dir="rtl">ٱلْأَئِمَّة</div><div class="dua-pagehead-en">The imams\' constant duas</div></div>'));

  /* ---------- FAVOURITES ---------- */
  if (v === 'favs') {
    const favs = duaFavs().map(r => DUA_POOL.find(d => d.ref === r)).filter(Boolean);
    return finish(shell(favs.length ? favs.map(duaCard).join('') :
      '<div class="hint" style="padding:18px;text-align:center">No favourites yet — tap the ☆ on any dua.</div>'));
  }

  /* ---------- THE FULL-PAGE DUA (no popups, ever) ---------- */
  if (v === 'dua') {
    const d = duaById(duaView.id);
    if (!d) return finish(shell(emptyHint('')));
    const urls = duaAudioUrls(d);
    let head = '';
    if (d.prophet) {
      const p = DUA_PROPHETS.find(x => x.id === d.prophet) || {};
      head = '<div class="dua-pagehead' + (p.top ? ' dua-pagehead-top' : '') + '"><div class="dua-pagehead-ic"><img src="' + (p.icon || '') + '" alt="" width="72" height="72"></div>' +
        '<div class="dua-pagehead-ar" dir="rtl">' + p.ar + ' <b class="dua-honor">' + p.honor + '</b></div><div class="dua-pagehead-en">' + esc(duaProphetLabel(p)) + '</div></div>';
    } else if (d.sahabi) {
      const s = DUA_SAHABA.find(x => x.id === d.sahabi) || {};
      head = '<div class="dua-pagehead dua-pagehead-sa"><div class="dua-pagehead-en">' + esc(s.en || d.who) + ' <b class="dua-honor">(RA)</b></div>' +
        (s.bio ? '<div class="dua-pagehead-bio">' + esc(s.bio) + '</div>' : '') + '</div>';
    } else {
      head = '<div class="dua-pagehead dua-pagehead-sa"><div class="dua-pagehead-en">' + esc(d.who || '') + '</div></div>';
    }
    const inner =
      head +
      '<div class="dua-fp">' +
        '<div class="dua-fp-tools">' + duaStarBtn(d) +
          (navigator.share ? '<button type="button" class="dua-share" data-dua-share="' + esc(d.id) + '" aria-label="Share this dua"><span data-icon="shareup"></span><span>Share</span></button>' : '') +
        '</div>' +
        '<div class="dua-fp-ar" dir="rtl">' + esc(duaArabic(d)) + '</div>' +
        (d.tr ? '<div class="dua-fp-tr">' + esc(d.tr) + '</div>' : '') +
        '<div class="dua-fp-en">“' + esc(d.en) + '”</div>' +
        '<div class="dua-fp-ref"><span data-icon="doc"></span>' + esc(d.ref) + '</div>' +
        (d.note ? '<div class="dua-fp-note">' + esc(d.note) + '</div>' : '') +
        (urls ? '<div class="dua-fp-listen"><button type="button" class="dua-listen dua-listen-big" data-dua-listen="' + esc(d.id) + '"><span data-icon="volume"></span><span>Listen — ' + esc(reciterNameForDua()) + '</span></button>' +
          (d.arU ? '<div class="dua-fp-audionote">Plays the complete verse(s) in the reciter\'s voice</div>' : '') + '</div>'
          : '<div class="dua-fp-audionote">A dua taught by the Prophet ﷺ — its words are from the Sunnah, so there is no recitation clip for it.</div>') +
      '</div>';
    const out = finish(shell(inner));
    const sh = wrap.querySelector('[data-dua-share]');
    if (sh) sh.onclick = () => {
      const d2 = duaById(sh.dataset.duaShare);
      try { navigator.share({ title: 'Muslim Prayers — a dua', text: duaArabic(d2) + '\n\n' + (d2.tr || '') + '\n\n"' + d2.en + '"\n— ' + d2.ref }); } catch (e) {}
    };
    return out;
  }

  /* default */
  duaView = { view: 'home' };
  return duaRender(true);

  function finish() {
    bindDuaCards(wrap);
    return true;
  }
  function emptyHint(qq) {
    return '<div class="hint" style="padding:18px;text-align:center">Nothing matches' + (qq ? ' — "' + esc(qq) + '"' : '') + '. Try another word.</div>';
  }
}

function reciterNameForDua() {
  try {
    if (typeof RECITERS !== 'undefined' && typeof $ === 'function' && $('q-reciter') && RECITERS[$('q-reciter').value])
      return (RECITERS[$('q-reciter').value].name || 'your reciter').replace(/ — everyayah.*/, '');
  } catch (e) {}
  return 'your reciter';
}

function duasInit() {
  if (!$('page-duas')) return;
  window.__duaSearchStr = '';
  duaView = { view: 'home' };
  duaStack = [];
  duaRender();
}
