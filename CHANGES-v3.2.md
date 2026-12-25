# Muslim Prayers v3.2 — THE BUG-HUNT RELEASE

Every report from this round was reproduced in a real browser first, then
fixed, then re-tested: 49/49 automated checks pass (39 in the main suite,
10 in the pages sweep), zero JS errors, phone and desktop widths.

## 1. The sidebar icons are back — and they animate
The desktop rail is rebuilt to the sample you pasted:
- COLLAPSED: a slim 64px strip with the app icon at the top and the FIVE
  NAV ICONS still visible (icon-only rows — the old collapse hid every
  app button, which is why the icons "were gone");
- OPEN: 260px, every row an icon (left) + its name (right), the labels
  fading in with a .08s delay after the width eases;
- THE ICONS ANIMATE ON HOVER, exactly like the sample: the dome lifts,
  the tasbih beads turn and pop one by one, the Quran's pages swing open,
  the dua hands rise, the More squares pop in sequence, the install
  arrow bobs;
- HOVER opens the rail on desktop, the window-icon toggle (or the app
  icon) PINS it open, a click outside folds it away — smooth
  cubic-bezier transitions everywhere, reduced-motion honoured.

## 2. The quiz no longer freezes on question 2
The answer lock lived on the quiz card and survived the switch to the
next question — every option tap on Q2+ hit the stale lock and died.
The lock is now cleared for every new question (verified through three
consecutive questions).

## 3. Every search box in the More hub actually types
99 Names, the Hadith collection and both Library levels rebuilt every
page on each keystroke — the search box itself was destroyed and
recreated, so the text vanished ("I can't even type"). The shell now
renders once; typing re-renders only the results. The input never dies,
the text stays, the keyboard stays open. (Tasbih and duas already
worked this way.)

## 4. The duas Listen policy — only the reciter's true voice
Every Listen button in the duas section plays a COMPLETE QURANIC VERSE
in your chosen reciter's voice (everyayah / Islamic Network CDN) — 79/79
verified in the browser, each mapped to its verse and ayah audio URL.
A dua from the Sunnah (not the Quran) carries no Listen button at all —
it says so honestly. Leaving any dua page stops the audio instantly.

## 5. Tiles/List only where it makes sense
"View as" now appears on the duas home and the category grids
(prophets, Sahaba, needs, occasions) — NOT on the deeper pages, where
dua CARDS always render as full cards with their meaning and reference
(the compressed rows there were the 'creepy' look).

## 6. Tafsir in YOUR language, never a bare Arabic card
- Default: ENGLISH (Tafsir Ibn Kathir, Abridged — via quran.com, kept
  offline once loaded);
- Urdu translation chosen → the Urdu Ibn Kathir tafsir;
- Français/Türkçe/中文/Oʻzbekcha → English shown, labelled honestly;
  offline → the verse + its translation with an honest note;
- the tafsir follows the Read → Translation choice, exactly as asked.

## 7. The share card now carries the MEANING
The verse card was Arabic-only art; now it carries the verse + its
translation (in your chosen translation — Urdu included, RTL) + a short
tafsir excerpt when one was already loaded + the reference. The whole
layout re-budgets its text sizes so nothing overflows (verified with
the longest verse, 2:255, and in Urdu).

## 8. The theme tick — inside the small box
The check is now a real SVG child OF the little base-colour square in
each palette card — it is part of the box, so it physically cannot
render above it. The selected square also grows a touch and gains an
accent ring. Verified inside the box on every theme switch.

## 9. The market dua — complete, never truncated
"Never give incomplete dua anywhere": the market entry in the Library's
Etiquette now carries the FULL dua — the complete Arabic, the
transliteration, the translation, and its million-reward promise
(Tirmidhi 3428, Ibn Majah 2235).

## 10. Both calendars, everywhere in Seasons
- the Seasons page: "Today: 13 Rajab 1448 AH · Tuesday, 22 December
  2026" — Hijri AND Gregorian always;
- the Ramadan pagehead carries both; the Ramadan timetable table always
  had both;
- the glance (lock-screen view) shows the Gregorian date under the
  Hijri one.

## 11. The prophets timeline — found
The timeline (all 25 stations) renders and was re-verified — and it is
now ALSO reachable from the duas Prophets grid ("See all 25 on the
timeline"), so it can never feel missing again.

## 12. Quran page: the Listen/Read panels fold on outside click
Expanding either section and tapping anywhere else on the page now
closes it (choosing from the dropdown sheets is exempt).

## 13. "My Mosque" is gone — replaced by the automatic Iqamah
The manual My Mosque editor (which expected you to keep typing jamaat
times) is removed. The Iqamah & Jamaat page already computes every
jamaat time by itself (adhan + your gap — fresh daily, nothing to
edit), and the mosque FINDER (Home → Mosques) still shows real mosques
near you with their jamat links.

## 14. The "Everything, organised" announcement is gone
The More hub no longer announces itself — it just IS organised: the
groups, the tiles, nothing else.

## Verified in the browser (49/49)
Phone AND desktop: the rail states (collapsed icons, open labels, hover,
pin, outside-close, navigate), 3-question quiz run, all four searches,
the market dua text, the tick geometry on theme switches, both dates on
Seasons/glance, the 25-station timeline + its dua links, the duas
toggle scope + audio policy + audio-stop-on-exit, the More hub contents,
the Quran section folding, the tafsir in English and Urdu, the share
card (English, Urdu, and the long verse), Ramadan's ask-first view,
every More page booting, the honorifics, the share pill, the list rows,
static guides, the tasbih library, the About version (3.2, build 10900),
zero JS errors, and a fresh first-run boot.

## How to upload
**Easiest — the update zip (11 files, ~0.4 MB):** drag-drop the
extracted files into the GitHub "Add file → Upload files" page (they
only add/overwrite). Then hard-refresh (Ctrl+Shift+R).

**Or the complete zip (~60 MB):** the whole site including
.github/workflows and the APK (never delete and re-upload the APK —
the web limit is 25 MB per file).

## Verify it landed
Settings → About shows **3.2 (build 10900)**. Duas → Prophets → the
"timeline" chip is there. Quiz → three questions answer in a row.
Names → search types. Seasons → both dates. Appearance → the tick sits
inside the small square.
