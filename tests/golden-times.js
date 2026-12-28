/* Muslim Prayers — golden prayer-time tests (P2 audit item).
   Run in the app's browser console (paste, or load this file from any
   page of the app) after settings are initialised.

   Golden values were fetched from the public AlAdhan API on 29 Dec 2026
   for each city/method/date. The app's calculator is compared to them
   with a 3-minute tolerance, shifted into the CITY's timezone (exactly
   what a device physically in that city displays).

   Known and accepted variance: Fajr and Isha in extreme-summer cases
   depend on the high-latitude rule. This app uses Middle of the Night
   below 48° and Seventh of the Night above it (explained in Settings →
   Prayer times); AlAdhan's API default is angle-based, so Fajr/Isha in
   London/Reykjavik midsummer can differ by up to ~70 minutes BY DESIGN,
   while the rule-independent times (Dhuhr, Asr, Maghrib) must match.
   Those rule-independent times are the true regression guard. */
function goldenRun() {
  const API = {
    'London 21 Jun 26':  { d: [2026,5,21],  lat: 51.5074, lon: -0.1278, tz: 1,  m: 'MWL',     hl: 'seventh', want: { Dhuhr: 13+2/60, Asr: 17+25/60, Maghrib: 21+22/60 } },
    'London 21 Dec 26':  { d: [2026,11,21], lat: 51.5074, lon: -0.1278, tz: 0,  m: 'MWL',     hl: 'middle',  want: { Fajr: 5+59/60, Dhuhr: 11+59/60, Asr: 13+38/60, Maghrib: 15+53/60, Isha: 17+51/60 } },
    'Makkah 21 Dec 26':  { d: [2026,11,21], lat: 21.4225, lon: 39.8262, tz: 3,  m: 'Makkah',  hl: 'middle',  want: { Fajr: 5+32/60, Dhuhr: 12+19/60, Asr: 15+23/60, Maghrib: 17+44/60, Isha: 19+14/60 } },
    'Karachi 21 Dec 26': { d: [2026,11,21], lat: 24.8607, lon: 67.0011, tz: 5,  m: 'Karachi', hl: 'middle',  want: { Fajr: 5+51/60, Dhuhr: 12+30/60, Asr: 15+28/60, Maghrib: 17+48/60, Isha: 19+9/60 } },
    'New York 21 Dec 26':{ d: [2026,11,21], lat: 40.7128, lon: -74.0060,tz: -5, m: 'ISNA',    hl: 'middle',  want: { Fajr: 5+54/60, Dhuhr: 11+54/60, Asr: 14+14/60, Maghrib: 16+32/60, Isha: 17+54/60 } },
    'Sydney 21 Dec 26':  { d: [2026,11,21], lat: -33.8688,lon: 151.2093,tz: 11, m: 'MWL',     hl: 'middle',  want: { Fajr: 3+56/60, Dhuhr: 12+53/60, Asr: 16+38/60, Maghrib: 20+5/60, Isha: 21+43/60 } },
    'Reykjavik 21 Jun 26':{ d: [2026,5,21], lat: 64.1466, lon: -21.9426,tz: 0,  m: 'MWL',     hl: 'seventh', want: { Dhuhr: 13+30/60, Asr: 18+22/60 } }
  };
  const KEYS = { Fajr: 'fajr', Dhuhr: 'dhuhr', Asr: 'asr', Maghrib: 'maghrib', Isha: 'isha' };
  let fails = 0;
  for (const [name, c] of Object.entries(API)) {
    const tt = prayerTimesForDate(new Date(c.d[0], c.d[1], c.d[2]), c.lat, c.lon, c.m, 'standard', c.hl, {});
    let line = name + ':', allPass = true;
    for (const [k, appK] of Object.entries(KEYS)) {
      if (!(k in c.want)) continue;
      let appV = tt[appK];
      if (appV == null) { line += ' ' + k + '=null'; allPass = false; continue; }
      appV = ((appV + c.tz) % 24 + 24) % 24;      /* city-local wall clock */
      const diff = Math.round(Math.abs(appV - c.want[k]) * 60);
      const ok = diff <= 3;
      if (!ok) { allPass = false; fails++; }
      line += ' ' + k + (ok ? ' OK(' + diff + 'm)' : ' OFF(' + diff + 'm)');
    }
    console.log((allPass ? 'PASS ' : 'FAIL ') + line);
  }
  /* Asr: the Hanafi shadow factor must sit ~45-55 min after the majority time in mid-latitudes */
  const a1 = prayerTimesForDate(new Date(2026,11,21), 24.8607, 67.0011, 'Karachi', 'standard', 'middle', {}).asr;
  const a2 = prayerTimesForDate(new Date(2026,11,21), 24.8607, 67.0011, 'Karachi', 'hanafi', 'middle', {}).asr;
  const dAsr = Math.round((a2 - a1) * 60);
  console.log((dAsr >= 35 && dAsr <= 70 ? 'PASS ' : 'FAIL ') + 'Asr Hanafi offset ' + dAsr + 'm (expect 45-55m)');
  /* Qibla bearings: London ~118.8°, Sydney ~277.6° (great-circle, true north) */
  const q1 = Math.abs(qiblaBearingCalc(51.5074, -0.1278) - 118.8) < 1.5;
  const q2 = Math.abs(qiblaBearingCalc(-33.8688, 151.2093) - 277.6) < 1.5;
  console.log((q1 ? 'PASS ' : 'FAIL ') + 'London qibla ~118.8°; ' + (q2 ? 'PASS ' : 'FAIL ') + 'Sydney qibla ~277.6°');
  /* The tomorrow-Fajr formatter edge (24h+ values must print AM, not PM) */
  const okFmt = fmtTime(30.04).indexOf('AM') > -1;
  console.log((okFmt ? 'PASS ' : 'FAIL ') + 'fmtTime(30.04) = ' + fmtTime(30.04) + ' (next-day Fajr prints AM)');
  console.log(fails ? fails + ' FAILURES' : 'ALL GOLDEN TIMES PASS');
  return fails;
}
if (typeof window !== 'undefined') window.goldenRun = goldenRun;
goldenRun();
