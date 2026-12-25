# Muslim Prayers v3.0 — THE COMPLETE PACK

65/65 in-browser checks passed, zero JS errors, every screen verified
visually (20 screenshots) on phone and desktop widths.

## Removed — by your request
- **Personal / menstruation mode is GONE.** The settings row, the page,
  the streak-pause logic, every mention — removed. Streaks (quiz,
  tahajjud, tasbih) are now simple and identical for everyone: a missed
  day resets, a kept day extends.

## Fixed — the bug you caught
- **The theme tick is finally, truly fixed.** The tick was a TEXT glyph
  (✓) — and text scales with the system font size (a phone set to
  "Large/Largest" text was blowing it past its badge and outside the
  box). It is now drawn as an SVG image — a vector that no font setting
  can scale — centred in the same 20px accent circle. Verified in the
  browser: always inside, every theme, phone and desktop.

## New — Animated Guides (step-by-step, with animation)
Five guides in More → **Guides**, every step with its evidence:
- **Wudu** — 11 steps, animated water drops, wipes and the full order
  from Bismillah to the eight-gates dua (Quran 5:6 + Bukhari/Muslim).
- **Ghusl** — 7 steps, the complete bath as the Prophet ﷺ performed it.
- **Tawaf** — 6 steps with an ORBITING pilgrim animation: the Kaaba, the
  circuit, the dua between the corners, Maqam Ibrahim, Zamzam.
- **Hajj** — 10 stations: miqat and the talbiyah → tawaf → Sa'ee → Mina
  → ARAFAT (with the dua of the day) → Muzdalifah → the rami → the days
  of Tashreeq → tawaf al-Ifadah → the farewell.
- **Umrah** — 5 steps, the lesser visit any day of the year.
Play/pause walkthrough or tap step-by-step; the animations respect
reduced-motion.

## New — Duas by Occasion (the dua library)
A new tile on the Duas home — **15 occasions**: morning · evening ·
before sleeping · waking · wudu · food & drink · home & toilet · the
masjid · travel · riding & transport · clothing · illness & the sick ·
rain & drought · distress & decisions · dreams. **50 new duas** (104 →
154), each with Arabic, transliteration, meaning and its verified
source — the Quranic ones (Ayat al-Kursi, the three Quls, the riding dua
43:13-14, the dua of Yunus) sliced live from the mushaf with recitation,
the hadith ones verbatim from the collections. Existing duas cross-list
into their occasions; the tiles/list switch works here too.

## New — Daily Adhkar Checklist
More → **Daily Adhkar**: the morning and evening fortress as a
checklist — every dhikr with its COUNT (×1, ×3, ×7, ×100), tap to
recite and the built-in counter ticks with you, rows complete
themselves, the session resets clean tomorrow.

## New — the Islamic Library (129 entries, all sourced)
More → **The Islamic Library** — eight shelves, searchable:
- **Terminology glossary** — 24 terms from Ihsan to Wahi.
- **Adab / etiquette** — 20 entries: the masjid, eating, speaking,
  sleeping, the road, guests, neighbours, anger, Friday, the market.
- **Signs of Qiyamah** — the minor signs and the TEN MAJOR, in order,
  each with its hadith.
- **Virtues of worship** — "Why do we do this?" for 16 acts, evidence
  first.
- **Islamic finance basics** — riba, gharar, halal investing, honest
  business, debt, contracts.
- **Halal food guide** — the halal/haram/doubtful lines, gelatin and
  E-numbers by origin, seafood, the People of the Book's food.
- **Mental health — the Islamic lens** — anxiety, grief, depression,
  whispers, loneliness, loss, and when to reach for help.
- **Marriage & family guidance** — from the Quran and Sunnah.

## New — Timelines (interactive, scrollable)
More → **Prophets & History Timelines**:
- **The 25 Prophets** — every prophet in the order Allah sent them,
  each station with its calligraphic icon, story and evidence — tap a
  prophet to open his duas.
- **The Islamic history** — 27 stations from Adam to the modern era,
  with era filters (the Prophet ﷺ · the khulafa · the empires · modern).

## New — Ramadan & Eid modes (the seasons)
More → **Seasons**. The app knows the season from its own Hijri
calendar (validated against announced dates) and can also PREVIEW any
season any day:
- **Ramadan mode** — sahur and iftar countdowns from your own prayer
  times, the tarawih tracker with streak, the **30-day challenge** (a
  sourced good deed per day, 30/30), the Laylat al-Qadr odd-night
  marker, the iftar dua and the month's timetable.
- **Eid mode** — the takbeer of the Eids (Arabic + meaning), the Eid
  prayer and its time, Zakat al-Fitr before the prayer, the days of
  Tashreeq and the Arafah fast.
- **The festival banner** — Home dresses itself: a themed Ramadan
  (with live iftar countdown) or Eid banner appears in season and
  leaves when it ends.

## New — the Glance display (lock-screen style)
The Home hero's new screen button (and Settings → Widgets → "Glance
display") opens a full-screen, always-on next-prayer display: the big
clock, the live countdown, all five times, the Hijri date. Tap to
close. The launcher's home-screen widgets remain in Settings →
Widgets.

## Everything is organised, nothing is clustered
The More hub now groups its 20 tiles under clear labels — **Guides ·
Seasons & special days · Daily worship · Learn · The library · Quran
tools · Prayer tools · The app** — single-tile groups span the full
row, and the bottom bar stays five buttons. Every new page follows the
theme (all six palettes, Light/Dark/AMOLED), uses the app's modern SVG
icons, and highlights the More tab.

## How to upload
**Easiest — the update zip (14 files, ~0.5 MB):** drag-drop the extracted
files into the GitHub "Add file → Upload files" page. It only
adds/overwrites — nothing is deleted. Then hard-refresh
(Ctrl+Shift+R).

**Or the complete zip (~60 MB):** the whole site including
`.github/workflows` and the APK. (The APK is already in your repo — the
web upload limit is 25 MB per file, so never delete and re-upload it.)

## Verify it landed
Settings → About shows **3.0 (build 10712)**. The bottom bar's fifth
button opens **More** → the first group is **Guides**.
