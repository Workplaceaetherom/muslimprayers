/* library.js — v3.0 (spec: "Terminology glossary — What is Ihsan? What is
   Tawbah? · Adab / etiquette · Signs of Qiyamah · Virtues of worship —
   evidence-based · Islamic finance basics · Halal food guide · Mental
   health (Islamic lens) · Marriage / family guidance"). ONE page in the
   More hub, tile-per-topic, entry-per-card: organised, never clustered.
   Every entry carries its evidence — a verse, a hadith with its
   collection, or both. Sensitive fiqh points ask the local scholar,
   the same honest note the rest of the app already uses. */
'use strict';

/* ============================== THE LIBRARY ============================== */
const LIB_TOPICS = [
  /* ---------- GLOSSARY ---------- */
  { id: 'glossary', ar: 'مُصْطَلَحَات', en: 'Terminology Glossary', icon: 'doc',
    sub: 'The words of the deen, made plain',
    entries: [
      { t: 'Ihsan', ar: 'إحسان', b: 'Excellence in worship — "to worship Allah as though you see Him, for though you do not see Him, He sees you." The highest of the three levels (Islam, Iman, Ihsan).', src: 'The hadith of Jibril — Sahih Muslim 8' },
      { t: 'Islam', ar: 'إسلام', b: 'Submission to Allah through the five pillars: the testimony of faith, the five prayers, zakat, fasting Ramadan, and pilgrimage for whoever can.', src: 'Sahih al-Bukhari 8 · Sahih Muslim 16' },
      { t: 'Iman', ar: 'إيمان', b: 'Faith — belief in Allah, His angels, His books, His messengers, the Last Day, and the divine decree, its good and its hard parts. It rises with obedience and dips with sin.', src: 'Sahih Muslim 35 — the hadith of Jibril' },
      { t: 'Tawbah', ar: 'تَوْبَة', b: 'Repentance — feeling remorse, leaving the sin, resolving not to return, and returning the right of anyone wronged. "Allah accepts the repentance of His servant as long as the soul has not reached the throat."', src: 'Jami At-Tirmidhi 3537 (hasan)' },
      { t: 'Tawakkul', ar: 'تَوَكُّل', b: 'Reliance on Allah — tying the camel AND trusting Him. Not passivity: you take the means with a heart that depends on Allah alone for the result.', src: 'Jami At-Tirmidhi 2517 — "tie it and rely"' },
      { t: 'Taqwa', ar: 'تَقْوَى', b: 'God-consciousness — a protective shield of awareness of Allah that steers every choice. "The most honourable of you with Allah is the one with the most taqwa."', src: 'Quran 49:13' },
      { t: 'Fitrah', ar: 'فِطْرَة', b: 'The inborn nature every human arrives on — the natural disposition to know the Creator. "Every child is born upon the fitrah; then his parents make him a Jew, a Christian or a Magian."', src: 'Sahih al-Bukhari 1385 · Sahih Muslim 2658' },
      { t: 'Sunnah', ar: 'سُنَّة', b: 'The way of the Prophet ﷺ — his words, actions and approvals, preserved in the hadith collections, and the explanation of the Quran in practice.', src: 'Quran 59:7 — "take what the Messenger gives you"' },
      { t: 'Hadith', ar: 'حَدِيث', b: 'A narration reporting something the Prophet ﷺ said, did or approved. Graded by the chain of narrators: sahih (authentic), hasan (good), da\'if (weak).', src: 'The science of hadith (mustalah)' },
      { t: 'Sahih', ar: 'صَحِيح', b: '"Authentic" — a hadith whose chain is complete and trustworthy, with no hidden defect. The two most sahih collections after the Quran are Bukhari and Muslim.', src: 'The science of hadith (mustalah)' },
      { t: 'Tafsir', ar: 'تَفْسِير', b: 'Explanation of the Quran — its meanings, context and rulings, from the Quran itself, the Sunnah, and the understanding of the early generations.', src: 'Quran 3:7 — the clear and the allegorical' },
      { t: 'Fiqh', ar: 'فِقْه', b: 'Jurisprudence — the human effort to derive practical rulings from the Quran and Sunnah. The four surviving schools: Hanafi, Maliki, Shafi\'i, Hanbali.', src: 'Quran 4:59 — "ask the people of knowledge"' },
      { t: 'Halal / Haram', ar: 'حَلَال / حَرَام', b: 'The lawful and the forbidden. "He who makes the lawful unlawful or the unlawful lawful is like a disbeliever" — the categories belong to Allah alone, revealed with evidence.', src: 'Quran 5:87-88' },
      { t: 'Makruh / Mustahabb / Mubah', ar: 'مَكْرُوه / مُسْتَحَبّ / مُبَاح', b: 'The five rulings of acts: obligatory, recommended, permitted (mubah), disliked (makruh), forbidden. Between the pillars are wide lawful pastures.', src: 'Quran 2:168 — "eat of the lawful and good"' },
      { t: 'Wudu', ar: 'وُضُوء', b: 'The ablution before prayer — face, arms, head-wipe, feet, with intention and Allah\'s name. The key the Prophet ﷺ called "the shaytan never prays with".', src: 'Quran 5:6 · Sahih Muslim 251' },
      { t: 'Ghusl', ar: 'غُسْل', b: 'The full bath required after marital relations, the end of menstruation, or emission — and recommended for Jumu\'ah. "Cleanliness is half of faith."', src: 'Sahih Muslim 223' },
      { t: 'Tayammum', ar: 'تَيَمُّم', b: 'The dry ablution with clean earth when water cannot be found or would harm — the facility Allah gave so prayer is never left.', src: 'Quran 4:43 · Sahih al-Bukhari 347' },
      { t: 'Ummah', ar: 'أُمَّة', b: 'The community of believers — every prophet had one; this is the final one, united by the testimony of La ilaha illa Allah across every race and land.', src: 'Quran 2:128-143' },
      { t: 'Barakah', ar: 'بَرَكَة', b: 'Blessing — the increase of good in a thing beyond its measure. It descends in the morsel, the du\'a of the parent, the honest earnings, the early hours.', src: 'Sahih al-Bukhari 5279 — the barakah of honest trade' },
      { t: 'Sadaqah', ar: 'صَدَقَة', b: 'Charity beyond the yearly zakat — from a smile to a date. "Charity does not decrease wealth" — the promised arithmetic of Allah.', src: 'Sahih Muslim 2588' },
      { t: 'Rizq', ar: 'رِزْق', b: 'Provision — everything Allah has apportioned for each soul: its food, knowledge, time, family. It is written before birth; effort is commanded, envy is cured by it.', src: 'Quran 11:6 · Sahih Muslim 2664' },
      { t: 'Akhirah', ar: 'آخِرَة', b: 'The Hereafter — the grave, the resurrection, the reckoning, the scales, the bridge, then Paradise or Fire. The lens that reframes every worldly hour.', src: 'Quran 88:21-26' },
      { t: 'Shirk / Bid\'ah', ar: 'شِرْك / بِدْعَة', b: 'Shirk: directing any worship to other than Allah — the one sin never forgiven if unrepented. Bid\'ah: inventing worship Allah did not legislate — "every innovation is misguidance."', src: 'Quran 4:48 · Jami At-Tirmidhi 2676' },
      { t: 'Wahi', ar: 'وَحْي', b: 'Revelation — Allah\'s word sent to His prophets, through Jibril عليه السلام to the final Prophet ﷺ, gathered in the Quran, letter-preserved till the Last Day.', src: 'Quran 15:9 — "We guard it"' }
    ] },

  /* ---------- ADAB ---------- */
  { id: 'adab', ar: 'آدَاب', en: 'Adab — Etiquette', icon: 'hands',
    sub: 'How to walk, eat, speak and live — from the Sunnah',
    entries: [
      { t: 'Entering the masjid', b: 'Enter with the right foot and: "Allahumma-ftah li abwaba rahmatik" — O Allah, open for me the doors of Your mercy. Leave with the left foot and the dua for His bounty.', src: 'Sahih Muslim 713' },
      { t: 'Eating', b: 'Bismillah before, with the right hand, from what is nearest to you; never criticise food — leave what you dislike. Lick the fingers — the blessing in the morsel is real. Praise Allah after.', src: 'Sahih al-Bukhari 5379 · Sahih Muslim 2022, 2034' },
      { t: 'Drinking', b: 'Sit, drink in three breaths (not gulping in one), breathe away from the vessel, and do not breathe into it. Water with three pauses honours the vessel and the body.', src: 'Sahih al-Bukhari 5631 · Sahih Muslim 2028' },
      { t: 'Speaking', b: '"Whoever believes in Allah and the Last Day, let him speak good or remain silent." No backbiting, no false testimony, no naming people with ugly names. Truth is a whole garment.', src: 'Sahih al-Bukhari 6018 · Sahih Muslim 47' },
      { t: 'Sneezing & yawning', b: 'The sneezer says "Alhamdulillah"; the hearer answers "Yahdamukallah" — may Allah have mercy on you — and the sneezer returns "Yahdikumullahu wa yuslihu balakum". The yawn is held as much as possible — it is from Shaytan.', src: 'Sahih al-Bukhari 6224 · Sahih Muslim 2992' },
      { t: 'Entering the home', b: 'Bismillah, the entering dua (Abu Dawud 5096), and salam upon your family — even if the house is empty: "the peace is upon us and upon the righteous servants of Allah."', src: 'Sunan Abu Dawud 5096 · Sahih Muslim 2018' },
      { t: 'The bathroom', b: 'Enter with the left foot, with the refuge dua; leave with the right, asking forgiveness. No talk inside, face or back never toward the qiblah, and cleanliness completed with water.', src: 'Sahih al-Bukhari 142 · Sahih Muslim 370' },
      { t: 'Sleeping', b: 'Wudu, dusting the bed\'s edge, lying on the right side, the hand under the cheek, and the sleep dua. A short recitation, ayat al-Kursi — a guardian till morning.', src: 'Sahih al-Bukhari 6324 · Sahih al-Bukhari 2311' },
      { t: 'On the road', b: 'Give salam to those you know and those you do not; lower the gaze, remove harm from the path, and respond to the sneezer. "The best of people is the most useful to them."', src: 'Sahih Muslim 2163, 2621 · Sunan Abu Dawud 4084' },
      { t: 'Visiting the sick', b: 'Sit, lower your voice, ask how they feel, make the healing dua with certainty: "A\'udhu bi-\'izzatillahi wa qudratihi min sharri ma ajidu wa uhadhir" — and never speak of death in front of them.', src: 'Sahih Muslim 2126 · Sunan Abu Dawud 3106' },
      { t: 'Asking permission', b: 'Knock or call salam up to three times, then leave if unanswered. Never peep inside — permission was made exactly to protect sight.', src: 'Sahih al-Bukhari 6245 · Sunan Abu Dawud 5177' },
      { t: 'Gatherings', b: 'No whispering between two when a third sits — it wounds him. Make room, sit where the circle ends, and the newcomer is greeted with what he missed of good.', src: 'Sahih al-Bukhari 6288 · Sunan Abu Dawud 4846' },
      { t: 'With elders and children', b: '"He is not of us who does not have mercy on our young and honour our elders." The child is hugged, the elder is seated forward and spoken to with gentleness.', src: 'Sunan Abu Dawud 4943 · Musnad Ahmad' },
      { t: 'Neighbours', b: '"Jibril kept advising me about the neighbour until I thought he would make him an heir." His hunger is your shame; the best neighbour is the best to his neighbour.', src: 'Sahih al-Bukhari 6014 · Sahih Muslim 2624' },
      { t: 'Guests', b: 'The guest\'s right is a day and a night of honour; the traveller\'s dua for the host: "Allahumma barik lahum fima razaqtahum." Feed them what you have, from what is nearest.', src: 'Sahih al-Bukhari 6135 · Sahih Muslim 172a' },
      { t: 'The dua\'s adab', b: 'Praise Allah first, send salawat on the Prophet ﷺ, ask with certainty and without haste ("I asked but was not given" cancels it), and ask while prostrating — the closest a servant is to his Lord.', src: 'Jami At-Tirmidhi 3387 · Sahih Muslim 483' },
      { t: 'Anger', b: 'The counsel: "I seek refuge in Allah from Shaytan"; stay silent; if standing, sit — if sitting, lie down. "The strong is not the one who wrestles; the strong is the one who controls himself in anger."', src: 'Sahih al-Bukhari 6115 · Sahih Muslim 2609' },
      { t: 'Friday', b: 'The bath, best clothes, early walking to the masjid — "on the day of Jumu\'ah the angels stand at the door writing who comes first" — and silence during the khutbah: "say to your companion: listen" cancels your own.', src: 'Sahih al-Bukhari 929 · Sahih Muslim 1969, 851' },
      { t: 'Clothing', b: 'Bismillah when dressing, the new-garment dua, the right side first. White is praised. For men: no trailing pride below the ankles. Modesty is a branch of faith — dress before prayer covers it.', src: 'Jami At-Tirmidhi 1767 · Sahih al-Bukhari 5823 · Sahih Muslim 36' },
      /* V32 (user report: "in islamic library in ettiquetue the market one
         you gave incomplete dua never give incomplete dua anywhere"): the
         COMPLETE market dua — its full Arabic, the transliteration, the
         translation and the promised reward, exactly as the hadith
         carries it. */
      { t: 'The market', b: 'The complete dua on entering: <span dir="rtl" class="lib-entry-ar">لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، يُحْيِي وَيُمِيتُ، وَهُوَ حَيٌّ لَا يَمُوتُ، بِيَدِهِ الْخَيْرُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ</span> — <i>La ilaha illallahu wahdahu la sharika lah; lahul-mulku wa lahul-hamdu; yuhyi wa yumitu; wa huwa hayyun la yamutu; biyadihil-khayru; wa huwa \'ala kulli shay\'in qadir.</i> — "There is no god but Allah alone, He has no partner; to Him belongs the dominion and to Him belongs all praise; He gives life and causes death; and He is Living and never dies; in His hand is all good; and He has power over all things." Whoever enters the market and says it, Allah writes for him a thousand thousand (a million) good deeds, wipes away a million bad deeds, and raises him a million degrees. And the market adab with it: the lowered gaze, no arguing, and honesty in every weighing.', src: 'Jami At-Tirmidhi 3428 (hasan) · Sunan Ibn Majah 2235' },
    ] },

  /* ---------- SIGNS OF QIYAMAH ---------- */
  { id: 'signs', ar: 'أَشْرَاط', en: 'Signs of Qiyamah', icon: 'moonstar',
    sub: 'The minor signs and the ten major — each with its source',
    entries: [
      { t: 'The minor signs — the heralds', b: 'The Prophet ﷺ said the Hour would come while people argue in the market about a sale. The minor signs unfold across centuries and daily life:', src: 'Sahih Muslim 2931' },
      { t: 'Knowledge lifted, ignorance raised', b: '"Knowledge will be taken away by the death of scholars, and ignorance, prevailing wine and women will remain." The eras where asking the knowledgeable is replaced by asking opinions.', src: 'Sahih al-Bukhari 80 · Sahih Muslim 2671' },
      { t: 'Time contracts', b: '"The year will come like a month, the month like a week, the week like a day, and the day like an hour." Days that feel like a flicker — the compression of time itself.', src: 'Jami At-Tirmidhi 2316 (sahih)' },
      { t: 'Wealth tests, zakat refused', b: 'Wealth will overflow until no one accepts charity, and the poor will be those who only seem in need. Trusts treated as found treasure, and the qualification of leadership becoming "might", not merit.', src: 'Sahih al-Bukhari 2416 · Sahih Muslim 157' },
      { t: 'Nakedness, music and wine', b: '"There will be among my ummah people who make lawful zina, silk, khamr and musical instruments." The normalising of the forbidden, dressed up as entertainment.', src: 'Sahih al-Bukhari 5590' },
      { t: 'False prophets', b: '"The Hour will not come until nearly thirty liars appear, each claiming to be a messenger of Allah." Every century grows its claimants; the final era carries them like dates.', src: 'Sunan Abu Dawud 4339 (sahih)' },
      { t: 'Killing spreads', b: '"The Hour will not come until a man passes a grave and wishes he were the one inside." The hadith of the killing whose killer and killed do not know why — the age of indiscriminate death.', src: 'Sahih al-Bukhari 7114 · Sahih Muslim 2909' },
      { t: 'Earthquakes multiply', b: '"The Hour will not come until knowledge is taken, earthquakes multiply, time passes quickly, trials appear and killing spreads." The frequency of the earth\'s shaking is itself a countdown.', src: 'Sahih al-Bukhari 1036' },
      { t: 'Women outnumber men', b: '"Women will be many and men few, until one man cares for fifty women." Demographics listed among the signs — the societies of the last age.', src: 'Sahih al-Bukhari 5136 · Sahih Muslim 2671' },
      { t: 'Racing for tall buildings', b: '"The Hour will not come until people compete in the height of buildings." The skyline race of the desert villages — seen today from every airport window.', src: 'Sahih al-Bukhari 812' },
      { t: 'Two great wars between Muslims', b: '"The Hour will not come until two great groups fight, their claim one." The hadith of the great split — the fitan that devour the middle era.', src: 'Sahih al-Bukhari 7131 · Sahih Muslim 2909' },
      { t: 'THE TEN MAJOR SIGNS — the fixed sequence', b: 'Count them on the fingers: the Dajjal, the descent of Isa عليه السلام, Yajuj and Majuj, the three landslides — east, west, and Arabia — the smoke, the sun\'s rising from the west, the beast, the fire that drives people to the gathering.', src: 'Sahih Muslim 2901 — the hadith of Hudhayfah' },
      { t: '1. The Mahdi', b: 'A man of the Prophet\'s ﷺ house, named Muhammad, filling the earth with fairness as it was filled with wrongness — "if only one day of the world remained, Allah would lengthen it to establish him."', src: 'Sunan Abu Dawud 4285 · Musnad Ahmad' },
      { t: '2. The Dajjal', b: 'The greatest trial between Adam\'s creation and the Hour — one-eyed, claiming lordship, carrying his "paradise and fire", moving at cloud speed. The refuge: the first ten verses of al-Kahf memorised and ayat al-Kursi nightly.', src: 'Sahih Muslim 2940 · Sahih al-Bukhari 1887' },
      { t: '3. Isa عليه السلام descends', b: 'He returns at the white minaret east of Damascus, breaks the cross, kills the Dajjal at the gate of Ludd, abolishes the jizyah, and the People of the Book believe in him. "There is no prophet between me and him."', src: 'Sahih Muslim 2940 · Sunan Abu Dawud 4324' },
      { t: '4. Yajuj and Majuj', b: 'The two nations Dhul-Qarnayn walled behind iron — released in the last age, sweeping like a flood from every height, drinking rivers dry, and shot with their plea "Tomorrow we return", until Allah\'s worm takes them.', src: 'Quran 18:93-99 · Quran 21:96-97 · Sahih Muslim 2937' },
      { t: '5-7. The three landslides', b: 'Three swallowings: one in the east, one in the west, one in the Arabian peninsula — each hurling people into the earth. The geologic trumpet before the moral one.', src: 'Sahih Muslim 2901' },
      { t: '8. The smoke', b: '"Wait for a day when smoke covers people — a painful torment." A fuma that grips the believers like a head-cold and seals the denier blind, deaf and dumb.', src: 'Quran 44:10-16 · Sahih Muslim 2901' },
      { t: '9. The sun rises from the west', b: 'The door of repentance closes. From that hour no soul\'s faith profits that had not believed before. Even the angels kneel at the edges of the earth, waiting.', src: 'Sahih al-Bukhari 4636 · Sahih Muslim 264' },
      { t: '10. The beast & the fire', b: 'The Beast of the earth speaks to them — marking the believer and the denier. Then the final fire of Yemen breaks out and drives people to the plain of gathering: the resurrection is standing.', src: 'Quran 27:82 · Sahih Muslim 2901' },
      { t: 'How to live in the mean time', b: 'The Prophet\'s ﷺ own instruction was not chart-making — it was work: "If the Hour comes while one of you holds a palm seedling, let him plant it." Prepare with deeds, not with dates.', src: 'Musnad Ahmad 12902 (hasan)' }
    ] },

  /* ---------- VIRTUES ---------- */
  { id: 'virtues', ar: 'فَضَائِل', en: 'Virtues of Worship', icon: 'heart',
    sub: 'Why we do this — the evidence behind every act',
    entries: [
      { t: 'Salah — the pillar', b: 'The first deed questioned on the Day of Judgement; if it is sound, all is sound. It forbids indecency and evil by itself — the five daily fards at their times are the boundary of faith.', src: 'Jami At-Tirmidhi 413 · Sahih al-Bukhari 528' },
      { t: 'Congregation — 27 degrees', b: '"Prayer in congregation is twenty-seven times more rewarding." The steps to the masjid are raised degrees and expiation between them.', src: 'Sahih al-Bukhari 645 · Sahih Muslim 650' },
      { t: 'Fasting Ramadan — the shield', b: '"Every deed of the son of Adam is multiplied, but fasting is Mine, and I reward it." A shield from the Fire; its gate in Paradise is ar-Rayyan; the breath is sweeter to Allah than musk.', src: 'Sahih al-Bukhari 1904 · Sahih Muslim 1152' },
      { t: 'Laylat al-Qadr', b: 'One night of worship outweighs a lifetime: "better than a thousand months." Seek it in the odd nights of the last ten; the sign is a gentle sunrising with no rays.', src: 'Quran 97:3 · Sahih al-Bukhari 2017' },
      { t: 'Zakat — the purifier', b: 'The third pillar: a right inside wealth, not a favour from it. It does not decrease wealth, cleanses what remains, and is paired with salah in the Quran over eighty times.', src: 'Quran 9:103 · Sahih Muslim 2588' },
      { t: 'Sadaqah — extinguishes sin', b: '"Charity extinguishes sin as water extinguishes fire." Even a date; even half a date. It cools the grave of its giver and shades him on the Day there is no shade.', src: 'Jami At-Tirmidhi 614 · Sahih al-Bukhari 1411' },
      { t: 'Hajj — the return to white', b: '"Whoever performs Hajj without obscenity returns like the day his mother bore him." An Umrah in Ramadan carries the reward of Hajj in the Prophet\'s ﷺ company.', src: 'Sahih al-Bukhari 1521 · Sahih Muslim 1256' },
      { t: 'Qiyam — the honour of the believer', b: '"The best prayer after the fard is the prayer of the night." Two rak\'ahs of Fajr sunnah outweigh the world and all in it; the last third is the descending hour of answered dua.', src: 'Sahih Muslim 1163 · Sahih Muslim 725' },
      { t: 'Dhikr — the continuous lifeline', b: '"Shall I not tell you the best of your deeds, the purest with your King, the highest in raising? The remembrance of Allah." A moment of sitting in dhikr after Fajr outweighs freeing a slave.', src: 'Jami At-Tirmidhi 3377 · Sahih Muslim 2695' },
      { t: 'The Quran — the intercessor', b: '"The best of you are those who learn the Quran and teach it." Each letter is ten rewards; reciting one letter is a date in the scale. On the Day it comes as an intercessor for its companions.', src: 'Sahih al-Bukhari 5027 · Sunan Abu Dawud 1447' },
      { t: 'Dua — worship itself', b: '"Dua is worship itself." Nothing changes decree like it; every du\'a is answered — either the thing, or its equal diverted as protection, or stored for the Day.', src: 'Jami At-Tirmidhi 3372 · Musnad Ahmad' },
      { t: 'Wudu & the wash of sins', b: 'The servant washes and his sins leave with the water — the eyes with the face-rinse, the ears with their wipe, the steps with the feet. The gates open eight-fold with the shahada.', src: 'Sahih Muslim 244 · Sahih Muslim 234' },
      { t: 'Salawat — ten mercies', b: '"Whoever sends one salawat on me, Allah sends ten upon him" — ten mercies, ten raised degrees, ten wrongs fallen. The closest on the Day is the one who most blessed him.', src: 'Sahih Muslim 408 · Jami At-Tirmidhi 484' },
      { t: 'Istighfar — the daily minimum', b: 'The Prophet ﷺ sought forgiveness more than seventy times a day — "O people, repent to Allah; I repent to Him a hundred times." It opens provision and lifts distress by name.', src: 'Sahih al-Bukhari 6307 · Sahih Muslim 2702' },
      { t: 'Smiling & good words', b: '"Your smile for your brother is charity." And a good word is sadaqah — the lightest of charities and the heaviest in the scale of the Day.', src: 'Jami At-Tirmidhi 1956 · Sahih al-Bukhari 2989' },
      { t: 'Patience — the winning hand', b: '"Seek help through patience and prayer." No one is given a blessing wider than patience; the swallowing of anger is stronger than the wrestler — and "Allah is with the patient."', src: 'Quran 2:153 · Sahih al-Bukhari 6114' }
    ] },

  /* ---------- FINANCE ---------- */
  { id: 'finance', ar: 'مَال', en: 'Islamic Finance', icon: 'scale',
    sub: 'Riba, halal investing and honest business — the basics',
    entries: [
      { t: 'The baseline', b: '"Allah has permitted trade and forbidden riba." Wealth is lawful and encouraged; the whole question is HOW: real value exchanged fairly, not money grown from money.', src: 'Quran 2:275' },
      { t: 'Riba — the declaration of war', b: 'The Quran alone uses its heaviest phrasing outside shirk: "if you do not, be informed of a war from Allah and His Messenger." Riba is a increase on a loan (usury) — and its smallest grain is among the gravest sins.', src: 'Quran 2:278-279 · Sahih Muslim 1598' },
      { t: 'The gold-silver-currency rule', b: '"Gold for gold, silver for silver, wheat for wheat… like for like, equal for equal, hand to hand." Exchange unequal or deferred in these is riba — the hadith behind all modern Islamic finance.', src: 'Sahih Muslim 1587' },
      { t: 'Halal investing — the principles', b: 'Own real, productive assets (equity in honest businesses, property, partnership); share profit AND loss (mudarabah / musharakah — partnership), not a guaranteed coupon; avoid riba-bearing instruments and haram sectors.', src: 'Quran 2:275 · the fiqh of muamalat' },
      { t: 'Gharar — the fog of uncertainty', b: 'Excessive uncertainty in a sale — selling what you do not have, the birds in the sky, the unborn calf alone. "The Prophet ﷺ forbade the sale of gharar." Clear contracts, known goods, known prices.', src: 'Sahih Muslim 1513' },
      { t: 'Maysir — gambling', b: 'Games of chance, lotteries and betting — "intoxicants, gambling… an abomination of Satan\'s handiwork: shun it." The essence: taking wealth by luck, not labour or trade.', src: 'Quran 5:90' },
      { t: 'The contract is written', b: 'The longest verse in the Quran (2:282) is a debt contract: witnessed, written, with the term named — commercial clarity is worship. The terms must be stated before the handshake.', src: 'Quran 2:282 · Sahih al-Bukhari 2072' },
      { t: 'The honest merchant', b: '"The truthful, trustworthy merchant is with the prophets, the truthful and the martyrs." Both buyer and seller have the choice until they part — as long as they have not lied.', src: 'Jami At-Tirmidhi 1209 · Sahih al-Bukhari 2079' },
      { t: 'Cheating expels', b: 'He ﷺ passed a grain pile, plunged his hand in and found wetness inside: "He who cheats us is not of us." Mixing, hiding defects, false weights — outside the ummah\'s trade.', src: 'Sahih Muslim 102' },
      { t: 'Ease is rewarded', b: '"May Allah have mercy on a man who is lenient when he sells, buys and collects." The sale with ease is beloved even when it earns slightly less.', src: 'Sahih al-Bukhari 2076' },
      { t: 'Debt — the serious trust', b: 'Debt is permitted and serious: "the best of you are the best in repaying." The Prophet ﷺ sought refuge from debt\'s dominion — and unpaid debt is settled from deeds on the Day.', src: 'Sahih al-Bukhari 2393 · Sahih Muslim 589' },
      { t: 'Your situation: ask a scholar', b: 'Modern finance — mortgages, insurance, employment stock plans, currencies — carries real differences between the schools. This page gives the principles; your contract needs a qualified scholar\'s eye on its actual terms. The app deliberately does not issue fatwas.', src: 'Quran 16:43 — "ask the people of knowledge"' }
    ] },

  /* ---------- HALAL FOOD ---------- */
  { id: 'halal', ar: 'حَلَال', en: 'Halal Food Guide', icon: 'utensils',
    sub: 'What is halal, haram and doubtful — and what to ask',
    entries: [
      { t: 'The default: lawful and good', b: '"O mankind, eat from whatever is on earth that is lawful and good." The default of all food is permission — the Quran only names narrow exclusions, and "He has explained to you in detail what is forbidden."', src: 'Quran 2:168 · Quran 6:119' },
      { t: 'The clear haram list', b: 'Carrion (the maytah), flowing blood, pork, and what was slaughtered for other than Allah — plus in 5:3: the strangled, the beaten, the gored, the fallen-to-death, and what beasts have eaten (unless slaughtered in time).', src: 'Quran 2:173 · Quran 5:3' },
      { t: 'Predators and taloned birds', b: 'The Prophet ﷺ "forbade the eating of every predatory beast with fangs, and every bird with talons." Lions, dogs, cats, eagles, hawks — off the table by their design.', src: 'Sahih Muslim 1934' },
      { t: 'Domestic donkey', b: 'Prohibited on the day of Khaybar — the one animal the Prophet ﷺ forbade while permitting horse meat.', src: 'Sahih al-Bukhari 5536 · Sahih Muslim 1940' },
      { t: 'Seafood', b: 'Fish is agreed upon across the schools. Beyond fish the schools differ — the "two waters, one pure" principle with the hadith of the sea ("its water purifies, its dead are halal", Sunan an-Nasa\'i 338, hasan). Follow your school or your scholar on shrimp and shellfish.', src: 'Sunan an-Nasa\'i 338 (hasan) — the fiqh of the schools' },
      { t: 'Intoxicants', b: '"Every intoxicant is khamr, and every khamr is haram." The rule is effect-based, not substance-based — so recreational drugs, nicotine-vaping debates and cooking-wine residue all inherit the analysis.', src: 'Sahih Muslim 2003 · Quran 5:90' },
      { t: 'Alcohol in food & extracts', b: 'Vanilla extract, cooking wine, fermentation residues — scholars differ on the trace-amount and evaporation questions. The cautious hand avoids what carries it; the principle "leave what doubts you for what does not" decides it.', src: 'Sahih al-Bukhari 52 · the fiqh of the schools' },
      { t: 'Gelatin & E-numbers', b: 'The question is ORIGIN, not the code: pig-derived is haram without disagreement; cattle-derived differs by school on the transformation of impure sources (istihalah). No app can certify a brand — check the source with the manufacturer or a halal body.', src: 'The fiqh of istihalah · Sahih al-Bukhari 5537 — "the hide tanned is pure"' },
      { t: 'The People of the Book\'s food', b: '"The food of those given the Book is lawful for you." The majority permit their food with the conditions of 5:3 intact (a real slaughter, Allah\'s name); the mechanical-stunning era has made this a live fiqh question — many scholars advise certified slaughter.', src: 'Quran 5:5 · consult your scholar' },
      { t: 'The doubtful — the grey zone', b: '"The lawful is clear and the forbidden is clear, and between them are doubtful matters… whoever falls into them falls into the forbidden." When the source cannot be verified, the Sunnah is to step back — not to dig for excuses.', src: 'Sahih al-Bukhari 52 · Sahih Muslim 1599' },
      { t: 'Vessels & shared kitchens', b: 'Utensils washed of grease and residue are purified — the Prophet ﷺ ate from the People of the Book\'s table and answered the Jewish invitation. Purity is a state, not a paranoia.', src: 'Sahih al-Bukhari 5507 · Sunan Abu Dawud 3839' },
      { t: 'When in doubt, ask', b: 'Ask the server or the manufacturer three things: the source, the process, the cross-contact. The question itself is Sunnah — the Companions asked the Prophet ﷺ about fats and cheeses and he answered.', src: 'Sahih al-Bukhari 5537' },
      { t: 'The blessing of the lawful', b: '"No people gather at a halal meal and pray for each other, except it is answered for them." The morsel of halal is the fuel of answered dua — the Prophet ﷺ mentioned the traveller whose food is haram: "how can he be answered?"', src: 'Sunan Ibn Majah 1752 · Sahih Muslim 1015' }
    ] },

  /* ---------- MENTAL HEALTH ---------- */
  { id: 'mind', ar: 'نَفْس', en: 'Mental Health — the Islamic lens', icon: 'heart',
    sub: 'Anxiety, grief and low days — what the Quran and Sunnah say',
    entries: [
      { t: 'The starting truth', b: 'The believer\'s heart was made for rest: "verily, in the remembrance of Allah do hearts find rest." The dhikr is not a decoration of the day — it is the treatment plan of the Quran for the restless chest.', src: 'Quran 13:28' },
      { t: 'Anxiety & worry', b: 'The Prophet ﷺ taught the dua of anxiety: "O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from cowardice and miserliness…" — and Jibril prescribed "In the name of Allah I trust" for fear: "I seek refuge in the words of Allah from His anger."', src: 'Sahih al-Bukhari 6369 · Sunan Abu Dawud 5081' },
      { t: 'Grief — the prophets knew it', b: 'Yaqub عليه السلام: "Oh, my sorrow!" — and his eyes whitened. The Prophet ﷺ called the year of Khadijah\'s death the Year of Sorrow. Sadness is not a defect of faith; carrying it WITH faith is the prophetic way.', src: 'Quran 12:84 · the Sirah of the Prophet ﷺ' },
      { t: 'The promise of capacity', b: '"Allah does not burden a soul beyond what it can bear" — the verse every struggling heart should memorise. And the release valve: "our Lord, do not burden us beyond our capacity."', src: 'Quran 2:286' },
      { t: 'Depression & despair — the door stays open', b: '"Do not despair of the mercy of Allah; He forgives all sins." With the hardship comes its own easing — twice in Surah ash-Sharh: the promise is paired, structural, guaranteed.', src: 'Quran 39:53 · Quran 94:5-6' },
      { t: 'Low days are not low iman', b: 'Faith dips by design — "faith wears and tears like this garment of yours; ask Allah to renew it." A numb day is a season, not a verdict. The worship of the hard day outweighs the easy one.', src: 'Sunan al-Hakim · Jami At-Tirmidhi 2653 (hasan)' },
      { t: 'Treatment is Sunnah', b: '"O servants of Allah, seek treatment, for Allah did not make a disease without making its cure." Therapy and medicine are means like du\'a and ruqyah — the Sunnah takes both, and forbids abandoning either.', src: 'Sunan Abu Dawud 3855 (sahih)' },
      { t: 'The whispers (waswas)', b: 'The Companions came troubled by thoughts too terrible to speak of: "that is clear faith," the Prophet ﷺ answered. The intrusion you cannot stop is not your sin; seeking refuge (Quran 41:36), the two Quls, and moving on is the treatment.', src: 'Sahih Muslim 132 · Quran 41:36' },
      { t: 'Loneliness — He is nearer', b: '"I am near — I answer the call of the caller when he calls." Nearer than the jugular vein. And the ummah itself is an antidote: congregations, circles, the guest\'s right, the neighbour\'s right.', src: 'Quran 2:186 · Quran 50:16' },
      { t: 'Loss — the promise for the patient', b: 'No soul is struck by loss and says "we belong to Allah and to Him we return; O Allah, reward me in my affliction and replace it with better" except Allah brings it to pass. Umm Salamah رضي الله عنها testified it word for word.', src: 'Sahih Muslim 918' },
      { t: 'When it is dark — reach', b: 'If thoughts of harming yourself come, the Sunnah\'s counsel is the same as medicine\'s: do not be alone with them. Tell someone today — an imam, a doctor, a hotline. The Prophet ﷺ said "your body has a right over you" — keeping yourself alive is worship.', src: 'Sahih al-Bukhari 5199 — the body\'s right' }
    ] },

  /* ---------- MARRIAGE & FAMILY ---------- */
  { id: 'family', ar: 'أَهْل', en: 'Marriage & Family', icon: 'home',
    sub: 'From the Quran and the Sunnah — the home as a garden',
    entries: [
      { t: 'Why marriage', b: '"Among His signs is that He created for you spouses from among yourselves, that you may find tranquillity in them; and He placed between you affection and mercy." The home is a place of rest — sakinah by design.', src: 'Quran 30:21' },
      { t: 'Choosing — the deen first', b: '"A woman is married for four: her wealth, her lineage, her beauty and her deen — choose the one with the deen." And for daughters: the one whose deen and character pleases you.', src: 'Sahih al-Bukhari 5090 · Sahih Muslim 1466' },
      { t: 'The wedding dua', b: 'The Prophet ﷺ congratulated: "Barakallahu laka wa baraka \'alayka wa jama\'a baynakuma fi khayr" — may Allah bless you, and shower blessings upon you, and join you in goodness.', src: 'Sunan Abu Dawud 2130 · Jami At-Tirmidhi 1091 (hasan)' },
      { t: 'The garment metaphor', b: '"They are a garment for you and you are a garment for them." Garments cover, warm, protect, and adorn — every meaning the verse intends a spouse to be to a spouse.', src: 'Quran 2:187' },
      { t: 'Each other\'s rights', b: '"And they (women) have rights similar to those (of men) over them in kindness." The husband provides and protects; the wife is the amirah of the home — "each of you is a shepherd and each is asked about his flock."', src: 'Quran 2:228 · Sahih al-Bukhari 893' },
      { t: 'The best of you', b: '"The best of you are the best to their families — and I am the best of you to my family." The measuring stick of character is not the gathering; it is the kitchen.', src: 'Jami At-Tirmidhi 3895 (sahih)' },
      { t: 'Living with kindness', b: '"Live with them in kindness." The Prophet ﷺ raced with Aisha رضي الله عنها, called his wives by sweet names, and never hit a servant or a woman. The Sunnah of the house is gentleness.', src: 'Quran 4:19 · Sahih Muslim 2328' },
      { t: 'Children — born on the fitrah', b: 'Every child arrives on the fitrah; the parents are the gardeners. Command prayer at seven, gently; at ten, firmly — and never curse a child, for the hour may answer.', src: 'Sahih al-Bukhari 1385 · Sunan Abu Dawud 495 · Sahih Muslim 2650' },
      { t: 'Raising them — Luqman\'s method', b: 'The father\'s counsel that Allah placed IN the Quran: no shirk, prayer, enjoining good, patience, no arrogance, moderate walking, lower the voice. The whole syllabus in eleven verses.', src: 'Quran 31:13-19' },
      { t: 'Parents — the wing of humility', b: '"Lower to them the wing of humility out of mercy, and say: My Lord, have mercy on them as they raised me when I was small." The dua for parents is the believer\'s lifelong debt. For the mother: "Paradise is beneath her feet."', src: 'Quran 17:24 · Sunan an-Nasa\'i 3104 (hasan)' },
      { t: 'The home that lives', b: '"Do not make your houses graves — Satan flees a house in which surah al-Baqarah is recited." A home with salam at the door, dhikr at the table, and Quran in the air is a home the shaytan bills as uninhabitable.', src: 'Sahih Muslim 780 · Sahih Muslim 780c' },
      { t: 'When it breaks — the etiquette of parting', b: 'Divorce is permitted but "the most hated of the lawful to Allah" — retention in harm is forbidden: "either retain in kindness or release with grace." The children are never the weapon.', src: 'Sunan Abu Dawud 2178 · Quran 2:229, 231' }
    ] }
];

/* ---------- the renderer ---------- */
let libView = { topic: null, q: '' };
function libInit() {
  const wrap = document.getElementById('library-body');
  if (!wrap) return;
  const build = () => {
    /* V32 (user report: "in more section almost in everyone search is
       not even working i cant even type anything there"): the shell
       (back row + pagehead + search box) renders ONCE per level; typing
       re-renders only the results — the search box is never rebuilt
       mid-type, so the text stays and the keyboard stays open. */
    const renderResults = () => {
      const host = document.getElementById('lib-results');
      if (!host) return;
      if (!libView.topic) {
        const qq = libView.q.trim().toLowerCase();
        const cards = LIB_TOPICS
          .filter(tp => !qq || (tp.en + ' ' + tp.sub + ' ' + tp.entries.map(e => e.t).join(' ')).toLowerCase().indexOf(qq) >= 0)
          .map(tp =>
            '<button type="button" class="more-tile lib-tile" data-lib="' + tp.id + '" style="align-items:flex-start">' +
              '<span class="mt-ic">' + (ICONS[tp.icon] || ICONS.book) + '</span>' +
              '<span class="mt-t">' + tp.en + '</span>' +
              '<span class="mt-s">' + tp.entries.length + ' entries · ' + tp.sub + '</span>' +
              '<span class="lib-ar" dir="rtl">' + tp.ar + '</span>' +
            '</button>').join('');
        host.innerHTML = '<div class="more-grid">' + cards + '</div>';
        host.querySelectorAll('[data-lib]').forEach(b => {
          b.onclick = () => { libView.topic = b.dataset.lib; libView.q = ''; build(); };
        });
      } else {
        const tp = LIB_TOPICS.find(x => x.id === libView.topic);
        if (!tp) { libView.topic = null; build(); return; }
        const qq = libView.q.trim().toLowerCase();
        const entries = tp.entries.filter(e => !qq || (e.t + ' ' + e.b + ' ' + e.src).toLowerCase().indexOf(qq) >= 0);
        host.innerHTML =
          (entries.length ? entries.map(e =>
            '<div class="x-card lib-entry">' +
              '<h4>' + e.t + (e.ar ? ' <span class="lib-entry-ar" dir="rtl">' + e.ar + '</span>' : '') + '</h4>' +
              '<p class="x-note">' + e.b + '</p>' +
              '<div class="dua-fp-ref"><span data-icon="doc"></span>' + e.src + '</div>' +
            '</div>').join('') : '<div class="hint" style="padding:16px;text-align:center">Nothing matches — try another word.</div>');
      }
      try { applyIcons(); } catch (e) {}
    };
    if (!document.getElementById('lib-search') || wrap.dataset.libLevel !== (libView.topic || 'home')) {
      wrap.dataset.libLevel = libView.topic || 'home';
      if (!libView.topic) {
        wrap.innerHTML =
          '<div class="x-hero"><h3>The Islamic Library</h3><p>Eight shelves — glossary, adab, the Signs, the virtues of worship, finance, halal food, the heart\'s health and the home. Every entry carries its evidence from the Quran and the Sunnah.</p></div>' +
          '<div class="dua-searchbox dua-search-sm"><span class="qsi" data-icon="search"></span><input type="search" id="lib-search" placeholder="Search the library — ihsan, riba, gelatin, anger…" autocomplete="off" aria-label="Search the library"></div>' +
          '<div id="lib-results"></div>';
      } else {
        const tp = LIB_TOPICS.find(x => x.id === libView.topic) || LIB_TOPICS[0];
        wrap.innerHTML =
          '<button type="button" class="dua-back" id="lib-back"><span data-icon="chevL"></span><b>All shelves</b></button>' +
          '<div class="dua-pagehead dua-pagehead-need"><div class="dua-nic dua-nic-big" dir="rtl">' + tp.ar + '</div>' +
            '<div class="dua-pagehead-en">' + tp.en + '</div><div class="dua-pagehead-bio">' + tp.sub + ' · ' + tp.entries.length + ' entries</div></div>' +
          '<div class="dua-searchbox dua-search-sm"><span class="qsi" data-icon="search"></span><input type="search" id="lib-search" placeholder="Search ' + tp.en.toLowerCase() + '…" autocomplete="off" aria-label="Search"></div>' +
          '<div id="lib-results"></div>';
        const bk = document.getElementById('lib-back');
        if (bk) bk.onclick = () => { libView.topic = null; libView.q = ''; build(); };
      }
      const sb = document.getElementById('lib-search');
      if (sb) sb.oninput = () => { libView.q = sb.value; renderResults(); };
    }
    const sbCur = document.getElementById('lib-search');
    if (sbCur) sbCur.value = libView.q;
    renderResults();
  };
  build();
}
