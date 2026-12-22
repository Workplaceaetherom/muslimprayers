# Muslim Prayers v3.1 — THE VOICE & POLISH RELEASE

64/64 in-browser checks passed, zero JS errors, phone and desktop widths
— every fix below is verified on the real page, not promised.

## 1. The theme tick — truly, finally fixed
The check mark on the selected theme is now a real element drawn with an
inline SVG (a vector), centred in its 20px accent circle inside the
coloured header band of the swatch. No text glyph, no font setting can
push it outside its box — verified inside the card on every theme,
before and after switching.

## 2. The strict voice rule — Listen only where a reciter truly exists
**Listen buttons are now ONLY on Quranic verses** — the verse of the day,
the Quran reader, and those duas and dhikr whose words ARE Quranic
verses (they play your chosen reciter, e.g. the dua of Yunus 21:87).
Removed everywhere else:
- the 99 Names of Allah, the hadith collection, the seerah and the short
  lessons — no listen buttons, they are reads now;
- the daily hadith card on Home — its "Another hadith" button remains;
- **the Ramadan timetable's suhoor/iftar listen buttons** (the leftover
  TTS readers) — the duas still show in full, Arabic + meaning + source.
A non-Quranic dua says so honestly: "a dua taught by the Prophet ﷺ —
its words are from the Sunnah", no recitation exists for it.

## 3. Audio stops the instant you leave
Leaving a dua page, closing a view or switching a dhikr tears the audio
down immediately — verified by state inspection after every transition.

## 4. The duas share button fits its box
It was a 38px square with the word "Share" spilling out. It is now a
proper pill (icon + label, auto width, matching the star beside it), and
the tools row sits in the card flow — it can never overlap the Arabic at
any system font size.

## 5. Proper list rows — icon LEFT, name RIGHT, everywhere
The tiles/list toggle now produces real rows on every duas grid:
- **the duas home** — a proper icon box on the left (moon-star, shield,
  hands, clock, book, scroll, heart), title over its one-line sub;
- **the prophets** — the calligraphy portrait left, Arabic over English,
  the count at the right edge;
- **the Sahaba** — the Arabic name left, English + honorific stacked;
- **needs and occasions** — the Arabic word left, the name, the count
  right;
- **the dua cards** — star left, who-label capped with an ellipsis,
  Arabic one-line right-aligned.
Nothing overflows the screen on any of them (this was a real bug: the
rows silently stayed stacks — a flex-direction leak — now fixed at the
root).

## 6. The honorifics
Every English prophet label now carries its honorific — "Yunus
(Alaihis Salam)" — on the dua cards, the prophet page heads, the prophet
tiles and **the prophets timeline stations**; Sahaba carry (RA); and
the Seal of the Prophets is "Muhammad ﷺ".

## 7. Ramadan mode asks first
Out of season, Ramadan mode opens with **when Ramadan begins** (a live
countdown from the app's own Hijri calendar, 47 days out as of today)
and the Sunnah fasts — NOT the kitchen clock. An **"I still want to
fast — show me the times"** button reveals the sahur/iftar times for a
voluntary fast. Inside Ramadan (or previewing), the full mode — kitchen
clock, tarawih tracker, 30-day challenge, Laylat al-Qadr — is intact.

## 8. The Sunnah fasts — Mondays & Thursdays
A new card with the authentic why:
- "The deeds are presented to Allah on Monday and Thursday — and I love
  that my deeds be presented while I am fasting" — **Jami' at-Tirmidhi
  747 (sahih)**;
- Aisha (RA): "The Messenger of Allah ﷺ was keen to fast on Mondays and
  Thursdays" — **Tirmidhi 745 (hasan)**;
- why Monday: "the day I was born and the day revelation came to me" —
  **Sahih Muslim 1162**;
plus the how (intend the night before — Tirmidhi 788; the sahur's
blessing — Bukhari 1923; hasten the iftar — Bukhari 1957; never Friday
alone — Bukhari 1985) and beyond: the white days (13-14-15), Arafah,
Ashura. Today's line tells you if today is one of them.

## 9. The sidebar rail (desktop)
Collapsed: a slim 64px strip with ONLY the window icon. Open: the app
buttons with their names and an arrow to close it. Transitions are
smooth 0.2s, and navigating no longer snaps it shut.

## 10. The More hub
- the fifth tab's icon is a **four-square grid** — nothing like a share
  icon anymore;
- the **Adhkar tile is gone** (the adhkar live in the Tasbih section);
- the tile reads **Guides** — and the guides are simple/static: no
  stages, no autoplay, just step-by-step with prev/next and progress
  dots, every step with its evidence.

## How to upload
**Easiest — the update zip (16 files, ~0.45 MB):** drag-drop the
extracted files into the GitHub "Add file → Upload files" page (they
only add/overwrite). Then hard-refresh (Ctrl+Shift+R).

**Or the complete zip (~60 MB):** the whole site including
`.github/workflows` and the APK (never delete and re-upload the APK —
the web limit is 25 MB per file).

## Verify it landed
Settings → About shows **3.1 (build 10800)**. Duas → any prophet →
the label carries "(Alaihis Salam)". More → Guides → tap a guide: no
animation. Settings → Appearance: the tick sits inside the swatch.
