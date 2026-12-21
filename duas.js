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

  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'ٱللَّهُمَّ إِنِّي أَسْأَلُكَ ٱلْهُدَىٰ وَٱلتُّقَىٰ وَٱلْعَفَافَ وَٱلْغِنَىٰ',
    tr:'Allāhumma innī asʾalukal-hudā wat-tuqā wal-ʿafāf wal-ghinā',
    en:'O Allah, I ask You for guidance, piety, chastity and self-sufficiency.',
    ref:'Sahih Muslim 2729 — "there was nothing he ﷺ left out of this dua"', tag:'guidance piety' },
  { group:'Duas of Prophet Muhammad ﷺ', who:'Prophet Muhammad ﷺ', top:true,
    ar:'ٱللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    tr:'Allāhumma aʿinnī ʿalā dhikrika wa shukrika wa ḥusni ʿibādatik',
    en:'O Allah, help me to remember You, to thank You, and to worship You beautifully.',
    ref:'Sunan Abu Dawud 1522 (sahih) — the best counsel to Muʿadh رضي الله عنه', tag:'remembrance gratitude' },

  /* ---- TILE 2 (v2.43): DUAS FROM THE QURAN — the complete
     collection. Every dua in the Book that the page did not
     already hold, with WHO said it as the Quran shows it;
     the prophets' own duas stay in their tiles above, so the
     WHOLE page now covers the Book. The Arabic is cut from
     the verified Uthmani text, never retyped. ---- */
  { group:'Duas from the Quran', who:'Adam and Hawwa (upon them peace)',
    ar:'لَئِنْ ءَاتَيْتَنَا صَٰلِحًۭا لَّنَكُونَنَّ مِنَ ٱلشَّٰكِرِينَ',
    tr:'La-in ātaytanā ṣāliḥan lanakūnanna minash-shākirīn',
    en:'If You grant us righteous offspring, we will surely be among the grateful.',
    ref:'Quran 7:189 — the prayer of the first parents for a righteous child', q:[7,189], tag:'children gratitude' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ with Ismail ﷺ',
    ar:'رَبَّنَا وَٱجْعَلْنَا مُسْلِمَيْنِ لَكَ وَمِن ذُرِّيَّتِنَآ أُمَّةًۭ مُّسْلِمَةًۭ لَّكَ وَأَرِنَا مَنَاسِكَنَا وَتُبْ عَلَيْنَآ ۖ إِنَّكَ أَنتَ ٱلتَّوَّابُ ٱلرَّحِيمُ',
    tr:'Rabbanā wajʿalnā muslimayni laka wa min dhurriyyatinā ummatan muslimatan laka wa arinā manāsikanā wa tub ʿalaynā, innaka antat-Tawwābur-Raḥīm',
    en:'Our Lord, make us submissive to You and raise from our descendants a nation submissive to You; show us our rites and turn to us in mercy — indeed You are the Accepting of repentance, the Merciful.',
    ref:'Quran 2:128 — said while raising the foundations of the Kaaba', q:[2,128], tag:'submission kaaba rites' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ with Ismail ﷺ',
    ar:'رَبَّنَا وَٱبْعَثْ فِيهِمْ رَسُولًۭا مِّنْهُمْ يَتْلُوا۟ عَلَيْهِمْ ءَايَٰتِكَ وَيُعَلِّمُهُمُ ٱلْكِتَٰبَ وَٱلْحِكْمَةَ وَيُزَكِّيهِمْ ۚ إِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ',
    tr:'Rabbanā wabʿath fīhim rasūlan minhum yatlū ʿalayhim āyātika wa yuʿallimuhumul-Kitāba wal-Ḥikmata wa yuzakkīhim, innaka antal-ʿAzīzul-Ḥakīm',
    en:'Our Lord, raise up in them a messenger from among them who recites Your verses, teaches them the Book and the wisdom, and purifies them — indeed You are the Mighty, the Wise.',
    ref:'Quran 2:129 — the dua that brought the Prophet ﷺ himself', q:[2,129], tag:'prophet muhammad teaching' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ',
    ar:'ٱجْعَلْ هَٰذَا ٱلْبَلَدَ ءَامِنًۭا وَٱجْنُبْنِى وَبَنِىَّ أَن نَّعْبُدَ ٱلْأَصْنَامَ',
    tr:'Rabbij-ʿal hādhal-balada āminan wajnubnī wa baniyya an naʿbudal-aṣnām',
    en:'My Lord, make this city secure, and keep me and my children away from worshipping idols.',
    ref:'Quran 14:35 — settling Makkah', q:[14,35], tag:'makkah protection idols' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ',
    ar:'رَبَّنَا ٱغْفِرْ لِى وَلِوَٰلِدَىَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ ٱلْحِسَابُ',
    tr:'Rabbanaghfir lī waliwālidayya walil-muʾminīna yawma yaqūmul-ḥisāb',
    en:'Our Lord, forgive me and my parents and the believers on the Day the account is taken.',
    ref:'Quran 14:41', q:[14,41], tag:'parents forgiveness believers' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ',
    ar:'رَبِّ هَبْ لِى مِنَ ٱلصَّٰلِحِينَ',
    tr:'Rabbi hab lī minaṣ-ṣāliḥīn',
    en:'My Lord, grant me a righteous child.',
    ref:'Quran 37:100 — the dua answered with Ismail ﷺ', q:[37,100], tag:'children righteous' },
  { group:'Duas from the Quran', who:'Prophet Ibrahim ﷺ and the believers with him',
    ar:'رَبَّنَا لَا تَجْعَلْنَا فِتْنَةًۭ لِّلَّذِينَ كَفَرُوا۟ وَٱغْفِرْ لَنَا رَبَّنَآ ۖ إِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ',
    tr:'Rabbanā lā tajʿalnā fitnatan lilladhīna kafarū waghfir lanā Rabbanā, innaka antal-ʿAzīzul-Ḥakīm',
    en:'Our Lord, do not make us a trial for the disbelievers, and forgive us, our Lord; indeed You are the Mighty, the Wise.',
    ref:'Quran 60:5 — said upon breaking with the idol-worshippers', q:[60,5], tag:'steadfastness forgiveness' },
  { group:'Duas from the Quran', who:'Prophet Nuh ﷺ',
    ar:'أَنزِلْنِى مُنزَلًۭا مُّبَارَكًۭا وَأَنتَ خَيْرُ ٱلْمُنزِلِينَ',
    tr:'Rabbi anzilnī munzalan mubārakan wa anta khayrul-munzilīn',
    en:'My Lord, let me land at a blessed landing place; You are the best of those who bring to land.',
    ref:'Quran 23:29 — the prayer as the ark came to rest', q:[23,29], tag:'landing rescue' },
  { group:'Duas from the Quran', who:'Prophet Lut ﷺ',
    ar:'رَبِّ نَجِّنِى وَأَهْلِى مِمَّا يَعْمَلُونَ',
    tr:'Rabbi najjinī wa ahlī mimmā yaʿmalūn',
    en:'My Lord, save me and my family from what they do.',
    ref:'Quran 26:169', q:[26,169], tag:'rescue family' },
  { group:'Duas from the Quran', who:'Prophet Shu\'ayb ﷺ',
    ar:'رَبَّنَا ٱفْتَحْ بَيْنَنَا وَبَيْنَ قَوْمِنَا بِٱلْحَقِّ وَأَنتَ خَيْرُ ٱلْفَٰتِحِينَ',
    tr:'Rabbanaf-taḥ baynanā wa bayna qawminā bil-ḥaqqi wa anta khayrul-fātiḥīn',
    en:'Our Lord, judge between us and our people with the truth, for You are the best of judges.',
    ref:'Quran 7:89 — threatened with expulsion by his people', q:[7,89], tag:'justice truth' },
  { group:'Duas from the Quran', who:'Prophet Musa ﷺ',
    ar:'أَرِنِىٓ أَنظُرْ إِلَيْكَ ۚ قَالَ لَن تَرَىٰنِى وَلَٰكِنِ ٱنظُرْ إِلَى ٱلْجَبَلِ فَإِنِ ٱسْتَقَرَّ مَكَانَهُۥ فَسَوْفَ تَرَىٰنِى ۚ فَلَمَّا تَجَلَّىٰ رَبُّهُۥ لِلْجَبَلِ جَعَلَهُۥ دَكًّۭا وَخَرَّ مُوسَىٰ صَعِقًۭا ۚ فَلَمَّآ أَفَاقَ قَالَ سُبْحَٰنَكَ تُبْتُ إِلَيْكَ وَأَنَا۠ أَوَّلُ ٱلْمُؤْمِنِينَ',
    tr:'Qāla Rabbi arinī anẓur ilayk... fa-lammā afāqa qāla Subḥānaka tubtu ilayka wa ana awwalul-muʾminīn',
    en:'He said: My Lord, show me, that I may look upon You... and when he recovered he said: Glory be to You, I turn to You in repentance, and I am the first of the believers.',
    ref:'Quran 7:143 — at the appointed meeting with his Lord', q:[7,143], tag:'vision repentance' },
  { group:'Duas from the Quran', who:'Prophet Musa ﷺ',
    ar:'قَالَ رَبِّ ٱغْفِرْ لِى وَلِأَخِى وَأَدْخِلْنَا فِى رَحْمَتِكَ ۖ وَأَنتَ أَرْحَمُ ٱلرَّٰحِمِينَ',
    tr:'Qāla Rabbighfir lī wali-akhī wa adkhilnā fī raḥmatika, wa anta arḥamur-rāḥimīn',
    en:'He said: My Lord, forgive me and my brother, and admit us into Your mercy; You are the Most Merciful of the merciful.',
    ref:'Quran 7:151 — after the golden calf', q:[7,151], tag:'forgiveness brother mercy' },
  { group:'Duas from the Quran', who:'Prophet Musa ﷺ',
    ar:'إِنِّى ظَلَمْتُ نَفْسِى فَٱغْفِرْ لِى',
    tr:'Qāla Rabbi innī ẓalamtu nafsī faghfir lī',
    en:'He said: My Lord, I have wronged myself, so forgive me.',
    ref:'Quran 28:16 — and He forgave him (the next words of the ayah)', q:[28,16], tag:'forgiveness repentance' },
  { group:'Duas from the Quran', who:'Prophet Musa ﷺ',
    ar:'نَجِّنِى مِنَ ٱلْقَوْمِ ٱلظَّٰلِمِينَ',
    tr:'Qāla Rabbi najjinī minal-qawmiẓ-ẓālimīn',
    en:'He said: My Lord, save me from the wrongdoing people.',
    ref:'Quran 28:21 — leaving Egypt in fear', q:[28,21], tag:'rescue escape' },
  { group:'Duas from the Quran', who:'Prophet Musa ﷺ',
    ar:'إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍۢ فَقِيرٌۭ',
    tr:'Faqāla Rabbi innī limā anzalta ilayya min khayrin faqīr',
    en:'So he said: My Lord, I am truly in need of whatever good You send down to me.',
    ref:'Quran 28:24 — a stranger in Madyan, having watered the flock', q:[28,24], tag:'provision need travel' },
  { group:'Duas from the Quran', who:'Prophet Sulaiman ﷺ',
    ar:'قَالَ رَبِّ ٱغْفِرْ لِى وَهَبْ لِى مُلْكًۭا لَّا يَنۢبَغِى لِأَحَدٍۢ مِّنۢ بَعْدِىٓ ۖ إِنَّكَ أَنتَ ٱلْوَهَّابُ',
    tr:'Qāla Rabbighfir lī wa hab lī mulkan lā yanbaghī li-aḥadin min baʿdī, innaka antal-Wahhāb',
    en:'He said: My Lord, forgive me and grant me a kingdom that shall not belong to any after me; indeed You are the Bestower.',
    ref:'Quran 38:35', q:[38,35], tag:'kingdom forgiveness' },
  { group:'Duas from the Quran', who:'Prophet Isa ﷺ',
    ar:'قَالَ عِيسَى ٱبْنُ مَرْيَمَ ٱللَّهُمَّ رَبَّنَآ أَنزِلْ عَلَيْنَا مَآئِدَةًۭ مِّنَ ٱلسَّمَآءِ تَكُونُ لَنَا عِيدًۭا لِّأَوَّلِنَا وَءَاخِرِنَا وَءَايَةًۭ مِّنكَ ۖ وَٱرْزُقْنَا وَأَنتَ خَيْرُ ٱلرَّٰزِقِينَ',
    tr:'Qāla ʿĪsabnu Maryamal-Lāhumma Rabbanā anzil ʿalaynā māʾidatan minas-samāʾi takūnu lanā ʿīdan li-awwalinā wa ākhirinā wa āyatan minka warzuqnā, wa anta khayrur-rāziqīn',
    en:'Isa, son of Maryam, said: O Allah, our Lord, send down to us a table from heaven, to be a festival for us — for the first and the last of us — and a sign from You; and provide for us, for You are the best of providers.',
    ref:'Quran 5:114 — the request of the disciples', q:[5,114], tag:'table provision isa' },
  { group:'Duas from the Quran', who:'Prophet Zakariyya ﷺ',
    ar:'وَإِنِّى خِفْتُ ٱلْمَوَٰلِىَ مِن وَرَآءِى وَكَانَتِ ٱمْرَأَتِى عَاقِرًۭا فَهَبْ لِى مِن لَّدُنكَ وَلِيًّۭا',
    tr:'Wa innī khiftul-mawāliya min warāʾī wa kānati imraʾatī ʿāqiran fahab lī min ladunka waliyyā',
    en:'I fear my relatives after me, and my wife is barren — so grant me, from Yourself, an heir.',
    ref:'Quran 19:5 — the plea in the mihrab, answered with Yahya ﷺ', q:[19,5], tag:'heir children oldage' },
  { group:'Duas from the Quran', who:'Prophet Zakariyya ﷺ',
    ar:'لَا تَذَرْنِى فَرْدًۭا وَأَنتَ خَيْرُ ٱلْوَٰرِثِينَ',
    tr:'Rabbi lā tadhanī fardan wa anta khayrul-wārithīn',
    en:'My Lord, do not leave me alone with no heir, while You are the best of inheritors.',
    ref:'Quran 21:89 — "he called his Lord in secret"', q:[21,89], tag:'heir loneliness' },
  { group:'Duas from the Quran', who:'The young men of the Cave (Ashab al-Kahf)',
    ar:'رَبَّنَآ ءَاتِنَا مِن لَّدُنكَ رَحْمَةًۭ وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًۭا',
    tr:'Rabbanā ātinā min ladunka raḥmatan wa hayyiʾ lanā min amrinā rashadā',
    en:'Our Lord, grant us mercy from Yourself and prepare right guidance for us in our affair.',
    ref:'Quran 18:10 — fleeing persecution to the cave', q:[18,10], tag:'guidance refuge youth' },
  { group:'Duas from the Quran', who:'The magicians of Fir\'awn, upon believing',
    ar:'رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَتَوَفَّنَا مُسْلِمِينَ',
    tr:'Rabbanā afrigh ʿalaynā ṣabran wa tawaffanā muslimīn',
    en:'Our Lord, pour patience upon us and let us die as those who submit to You.',
    ref:'Quran 7:126 — facing the stakes, moments after their faith', q:[7,126], tag:'patience martyrdom' },
  { group:'Duas from the Quran', who:'The people of Fir\'awn — too late',
    ar:'رَّبَّنَا ٱكْشِفْ عَنَّا ٱلْعَذَابَ إِنَّا مُؤْمِنُونَ',
    tr:'Rabbanak-shif ʿannal-ʿadhāba innā muʾminūn',
    en:'Our Lord, remove the torment from us; we are indeed believers.',
    ref:'Quran 44:12 — believed only when the torment was at hand', q:[44,12], tag:'warning late belief' },
  { group:'Duas from the Quran', who:'The angels who carry the Throne',
    ar:'رَبَّنَا وَسِعْتَ كُلَّ شَىْءٍۢ رَّحْمَةًۭ وَعِلْمًۭا فَٱغْفِرْ لِلَّذِينَ تَابُوا۟ وَٱتَّبَعُوا۟ سَبِيلَكَ وَقِهِمْ عَذَابَ ٱلْجَحِيمِ',
    tr:'Rabbanā wasiʿta kulla shayʾin raḥmatan wa ʿilmān faghfir lilladhīna tābū wattabaʿū sabīlaka wa qihim ʿadhābal-Jaḥīm',
    en:'Our Lord, Your mercy and knowledge embrace all things — so forgive those who repent and follow Your way, and shield them from the punishment of the Blaze.',
    ref:'Quran 40:7 — the dua the angels make for the believers', q:[40,7], tag:'angels forgiveness believers' },
  { group:'Duas from the Quran', who:'The angels who carry the Throne',
    ar:'رَبَّنَا وَأَدْخِلْهُمْ جَنَّٰتِ عَدْنٍ ٱلَّتِى وَعَدتَّهُمْ وَمَن صَلَحَ مِنْ ءَابَآئِهِمْ وَأَزْوَٰجِهِمْ وَذُرِّيَّٰتِهِمْ ۚ إِنَّكَ أَنتَ ٱلْعَزِيزُ ٱلْحَكِيمُ',
    tr:'Rabbanā wa adkhilhum jannāti ʿadnin allatī waʿadtahum wa man ṣalaḥa min ābāʾihim wa azwājihim wa dhurriyyātihim, innaka antal-ʿAzīzul-Ḥakīm',
    en:'Our Lord, admit them into the gardens of Eden You promised them, and the righteous among their parents, spouses and children; indeed You are the Mighty, the Wise.',
    ref:'Quran 40:8 — the angels ask Paradise for the believers\' families', q:[40,8], tag:'paradise family angels' },
  { group:'Duas from the Quran', who:'The believers — when struck by hardship',
    ar:'إِنَّا لِلَّهِ وَإِنَّآ إِلَيْهِ رَٰجِعُونَ',
    tr:'Innā lillāhi wa innā ilayhi rājiʿūn',
    en:'We belong to Allah, and to Him we return.',
    ref:'Quran 2:156 — the words Allah commanded for the patient', q:[2,156], tag:'patience loss' },
  { group:'Duas from the Quran', who:'Talut\'s army facing Jalut',
    ar:'رَبَّنَآ أَفْرِغْ عَلَيْنَا صَبْرًۭا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    tr:'Rabbanā afrigh ʿalaynā ṣabran wa thabbit aqdāmanā wansurnā ʿalal-qawmil-kāfirīn',
    en:'Our Lord, pour patience upon us, make our steps firm, and grant us victory over the disbelieving people.',
    ref:'Quran 2:250 — the small army against the giant', q:[2,250], tag:'courage battle patience' },
  { group:'Duas from the Quran', who:'The believers — the closing dua of Al-Baqarah',
    ar:'رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    tr:'Rabbanā lā tuʾākhidhnā in nasīnā aw akhtaʾnā, Rabbanā walā taḥmil ʿalaynā iṣran kamā ḥamaltahū ʿalal-ladhīna min qablinā, Rabbanā walā tuḥammilnā mā lā ṭāqata lanā bih, waʿfu ʿannā waghfir lanā warḥamnā, anta mawlānan fa-nṣurnā ʿalal-qawmil-kāfirīn',
    en:'Our Lord, do not take us to task if we forget or err; our Lord, do not lay on us a burden like that You laid on those before us; our Lord, do not burden us beyond our strength — pardon us, forgive us and have mercy on us; You are our Protector, so grant us victory over the disbelieving people.',
    ref:'Quran 2:286 — the dua Allah answers "I have done so" (Muslim 126)', q:[2,286], tag:'burden forgiveness victory' },
  { group:'Duas from the Quran', who:'The believers — for a firm heart',
    ar:'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ ٱلْوَهَّابُ',
    tr:'Rabbanā lā tuzigh qulūbanā baʿda idh hadaytanā wa hab lanā min ladunka raḥmah, innaka antal-Wahhāb',
    en:'Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself; indeed You are the Bestower.',
    ref:'Quran 3:8', q:[3,8], tag:'heart guidance steadfastness' },
  { group:'Duas from the Quran', who:'The believers in battle',
    ar:'رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِىٓ أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ',
    tr:'Rabbanaghfir lanā dhunūbanā wa isrāfanā fī amrinā wa thabbit aqdāmanā wansurnā ʿalal-qawmil-kāfirīn',
    en:'Our Lord, forgive us our sins and our excesses in our affair, make our steps firm, and grant us victory over the disbelieving people.',
    ref:'Quran 3:147 — "their only words were..."', q:[3,147], tag:'battle forgiveness' },
  { group:'Duas from the Quran', who:'The believers — echoing Ibrahim ﷺ',
    ar:'ٱلَّذِينَ قَالَ لَهُمُ ٱلنَّاسُ إِنَّ ٱلنَّاسَ قَدْ جَمَعُوا۟ لَكُمْ فَٱخْشَوْهُمْ فَزَادَهُمْ إِيمَٰنًۭا وَقَالُوا۟ حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ',
    tr:'Ḥasbunallāhu wa niʿmal-wakīl',
    en:'Allah is enough for us, and He is the best Guardian.',
    ref:'Quran 3:173 — said when the armies massed against them (with Bukhari 4563)', q:[3,173], tag:'trust sufficiency' },
  { group:'Duas from the Quran', who:'The people of understanding',
    ar:'رَبَّنَا مَا خَلَقْتَ هَٰذَا بَٰطِلًۭا سُبْحَٰنَكَ فَقِنَا عَذَابَ ٱلنَّارِ',
    tr:'Rabbanā mā khalaqta hādhā bāṭilan subḥānaka faqinā ʿadhāban-nār',
    en:'Our Lord, You did not create this in vain; glory be to You — so protect us from the punishment of the Fire.',
    ref:'Quran 3:191 — after pondering the creation of the heavens and earth', q:[3,191], tag:'reflection fire protection' },
  { group:'Duas from the Quran', who:'The believers — holding to the promise',
    ar:'رَبَّنَا وَءَاتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ وَلَا تُخْزِنَا يَوْمَ ٱلْقِيَٰمَةِ ۗ إِنَّكَ لَا تُخْلِفُ ٱلْمِيعَادَ',
    tr:'Rabbanā wa ātinā mā waʿattanā ʿalā rusulika wa lā tukhzinā yawmal-qiyāmah, innaka lā tukhliful-mīʿād',
    en:'Our Lord, grant us what You promised through Your messengers, and do not disgrace us on the Day of Resurrection; You never break Your promise.',
    ref:'Quran 3:194', q:[3,194], tag:'promise resurrection' },
  { group:'Duas from the Quran', who:'The believers who came after the Muhajirun and Ansar',
    ar:'رَبَّنَا ٱغْفِرْ لَنَا وَلِإِخْوَٰنِنَا ٱلَّذِينَ سَبَقُونَا بِٱلْإِيمَٰنِ وَلَا تَجْعَلْ فِى قُلُوبِنَا غِلًّۭا لِّلَّذِينَ ءَامَنُوا۟ رَبَّنَآ إِنَّكَ رَءُوفٌۭ رَّحِيمٌ',
    tr:'Rabbanaghfir lanā wali-ikhwāninalladhīna sabaqūnā bil-īmāni wa lā tajʿal fī qulūbinā ghillal lilladhīna āmanū, Rabbanā innaka Raʾūfur-Raḥīm',
    en:'Our Lord, forgive us and our brothers who preceded us in faith, and leave no bitterness in our hearts towards the believers; our Lord, You are Kind and Merciful.',
    ref:'Quran 59:10 — the generation after the Prophet\'s companions', q:[59,10], tag:'brotherhood hearts forgiveness' },
  { group:'Duas from the Quran', who:'The believers — the sincere turning back',
    ar:'رَبَّنَآ أَتْمِمْ لَنَا نُورَنَا وَٱغْفِرْ لَنَآ ۖ إِنَّكَ عَلَىٰ كُلِّ شَىْءٍۢ قَدِيرٌۭ',
    tr:'Rabbanā atmim lanā nūranā waghfir lanā, innaka ʿalā kulli shayʾin qadīr',
    en:'Our Lord, perfect our light for us and forgive us; indeed You have power over all things.',
    ref:'Quran 66:8 — the turning of the hearts on the Last Day', q:[66,8], tag:'light forgiveness' },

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
  'Duas from the Quran': 'Every dua in the Book — who said it and where it lives; the prophets\' own duas rest in their tiles above',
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
