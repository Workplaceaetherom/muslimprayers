# Muslim Prayers v3.3 — THE ALIGNMENT & HONESTY RELEASE

Every report from this round was reproduced in a real browser first, then
fixed, then re-tested: 34/34 automated checks pass (plus the card-growth
and centring spot-checks), zero JS errors, phone and desktop widths.

## 1. The sidebar is aligned — properly, this time
- COLLAPSED: every icon sits DEAD-CENTRE in the 64px strip — the labels
  now collapse to ZERO width (they used to stay in the flow at full
  width, pushing every icon off-centre). Measured: 0.0px offset on all
  five rows, the brand badge and the install button.
- The app icon shows PLAIN — the theme's coloured background tile is
  gone (no "borders of the theme" around it any more).
- The site icon itself MORPHS into the window toggle: collapsed = the
  app icon; the moment the rail opens (hover or pinned) the badge
  becomes the window mark — the separate toggle row is GONE.
- Clicking the badge/window pins it open (the sample's pinned=!pinned
  logic — click again to unpin, click outside folds it away).
- OUR DUA ICON IS BACK: the rail's Duas row carries the app's own
  mihrab-and-hands emblem again (the one from the uploaded dua logo,
  the same mark the phone nav and the Dua page use) — and its hands
  still rise on hover.

## 2. The golden words are readable — on every theme
The honorifics (Alaihis Salam), the ﷺ mark, the dua counts, the
references — every piece of golden TEXT now uses a dedicated --gold-ink:
a darker gold (#8a6a1d) that passes contrast on light cards, brightening
automatically in dark (#e2c368) and AMOLED (#e8cf7d). Decorative gold
(bead rings, bars, frames) keeps its classic tone.

## 3. The prophets list view — perfect circles, no overlap
- The circle container itself is the list size now (56px) — the image
  fills it 100% edge-to-edge. The gold ring is painted OUTSIDE the image
  (a box-shadow ring), because a border sat inside the box and left the
  exact gap you saw between the image and the circle.
- The name column gets the rest of the row: no overlap, ever.
- The tile view keeps its perfect look — and its circles got the same
  edge-to-edge fix too.

## 4. The tajweed guide is COLOURED — and the engine got honest
The guide's example words (مِنْ يَقُولُ, قُلْ هُوَ ٱللَّهُ أَحَدٌ, أَنتُمْ
مِنْ بَعْدِ…) now paint with the app's real tajweed colours. The engine
itself was rebuilt to teach what the guide card says:
- madd only when the letter before carries the matching vowel (the
  consonant ي of يَقُولُ stays dark; its و lights up);
- qalqalah only on a sukun or a vowel-less stop at the word end
  (never on a voweled letter);
- the shaddah-ghunnah of نّ/مّ;
- the noon-sakinah/tanwin rules now work ACROSS the word edge
  (مِنْ يَقُولُ → idgham with ghunnah, مِن رَّبِّهِمْ → idgham, مِن بَعْدِ →
  iqlab) — in the guide AND in the reader.
- The six colours also brighten automatically on dark/AMOLED.

## 5. The share card — the word, the roman English, the meaning
- The tafsir excerpt is GONE from the card (a tafsir cut mid-sentence
  gives OTHER meanings — never again). The full tafsir lives one tap
  away, in the Tafsir sheet, following your reading translation.
- The card now carries: the verse + its ROMAN ENGLISH (the quran.com
  transliteration, fetched once and kept offline) + the MEANING in your
  chosen reading translation (Urdu included, RTL).
- NOTHING is ever cut mid-sentence: the card simply GROWS as tall as
  the verse needs (verified: Ayat al-Kursi renders complete on a taller
  card; short verses stay the classic 1080×1080).

## 6. The guides — every dua COMPLETE, never again a cut
Thirteen complete dua blocks now live inside the steps: the Bismillah
and the shahada of wudu (Muslim 2344), the takbir at the Black Stone,
Rabbana atina between the corners (Quran 2:201), the FULL talbiyah, the
Arafah dua of Tirmidhi 3585, the takbir tashreeq (Bukhari 969), the
words at Safa (Quran 2:158) and the pilgrims' du'a — each with the full
Arabic, transliteration, meaning and its reference. Zero ellipses
anywhere in any step text.

## 7. BACK behaves like a real app now
- A back press unwinds ONE step at a time: a duas sub-view first, then
  a guide/shelf/season you had open, then the page you came FROM (your
  reading position intact), and only at Home: "Press back again to
  exit" — a second back exits.
- Every on-screen Back button works the same from the hardware back.

## 8. Tasbih tiles — two clean levels
Tiles view now shows ONLY the section tiles; tapping one opens that
section's dhikr with an "All sections" back button (the hardware back
works too). Searching opens results straight away. List view stays
exactly the one page it always was.

## Verified in the browser (34/34 + spot checks)
Phone AND desktop: rail geometry (64px collapsed, dead-centre icons,
no toggle row, plain badge, window morph, hover-open, pin/unpin,
outside-fold), the restored dua emblem, gold ink on light/dark/AMOLED
(both widths), list-mode circle geometry (56px, zero gap, no overlap),
the tajweed colours (all five rules painting the guide's own examples),
the guides' dua completeness (13 blocks, zero ellipses), tasbih two-level
browsing + back, the back-stack behaviour end-to-end, the share card
pipeline (PNG produced, transliteration mapping verified to the verse),
tafsir translation-following (Urdu exact, French honest fallback), the
quiz through three questions, the searches typing, Seasons' both dates,
and zero JavaScript errors.

## How to upload
**Easiest — the update zip (13 files, ~0.5 MB):** drag-drop the
extracted files into the GitHub "Add file → Upload files" page (they
only add/overwrite). Then hard-refresh (Ctrl+Shift+R).

**Or the complete zip (~60 MB):** the whole site including
.github/workflows and the APK (never delete and re-upload the APK —
the web limit is 25 MB per file).

## Verify it landed
Settings → About shows **3.3 (build 11000)**. Duas → Prophets: the
honorifics read clearly. Desktop: hover the rail — the site icon itself
becomes the window. Quran → a verse → the card button: verse + roman
English + meaning. Guides → Hajj → step 4: the complete Arafah dua.
