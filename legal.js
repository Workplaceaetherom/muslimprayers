/* Muslim Prayers v1.1 — legal.js
   Terms of Use, Privacy Policy (global standard + regional annexes) and
   Credits for the app. One single source of truth: the in-app reader
   (Settings → About & Legal) renders this object, and the standalone
   privacy-policy.html / terms-and-conditions.html files are generated from
   the same text.

   Written to global-standard baselines (GDPR-level), with regional annexes
   that activate automatically by the phone's time zone / locale and can be
   switched manually. The Project is non-commercial: no trackers, no analytics, no accounts, no developer-run servers. */
window.LEGAL = {
  version: '3.7.4 (build 11505)',
  updated: '28 December 2026',
  /* v3.7.4 (the Rakat Guide rebuild, round 2): the counts blunder
     ("2 before Zuhr" in the Ghayr Muakkadah total) fixed at the source;
     "Open Quran 4:103" now really opens An-Nisa 103 (the surah picker
     used to keep the old name) and lands ON the verse with a flash;
     the Rakat Guide page rebuilt with the pasted reference's UX on the
     app's own theme: the day's totals merged into the top banner (one
     place, readable), the kinds · the five daily prayers · and the
     special prayers ALL open their OWN PAGE with a Back button (never
     a quiet expand), the specials modernized to the same rows + tabs
     (What · Why · How · Dua), the optional-units switch, why-we-pray
     cards and the color legend; the global search's prayer results now
     open the prayer's own page; every theme and dark/AMOLED verified.
     Settings → About shows this version — if the phone says 3.7.4,
     the new build is running. */
  /* V246 (the "it did not change anywhere" report — the live site was
     still the ORIGINAL v2.43: none of the fixes had ever been uploaded):
     the version string is the user's proof-of-deployment. Settings →
     About shows it — if the phone says v2.46, the new build is REALLY
     running; if it says v2.42/v2.43, GitHub Pages is still serving the
     old files and the upload never landed. v2.46 = font-path fix + QPC
     Hafs default + the Uthmani/Indo-Pak Arabic-writing picker + the
     reader engine version line in the Full Quran settings sheet. */
  /* v1.1: a contact point must be REAL. The old value was a GitHub URL
     that does not exist — a fake link is worse than none. We have no
     mailbox and no public repo yet, so the truthful contact is the Play
     Store listing's developer channel; when a repo exists its URL is
     added here and rendered as a link (the renderer already handles it). */
  contact: "the app's Play Store listing (developer contact)",
  projectName: 'Muslim Prayers',

  /* ============================ TERMS OF USE ============================ */
  terms: `
<h4>1. What this app is — and what it is not</h4>
<p>Muslim Prayers is a <b>non-commercial community project, built as ṣadaqah jāriyah from the ummah, for the ummah</b>. It is not owned by a company, carries <b>no advertising, no in-app purchases, no subscriptions, no accounts and no analytics</b>, and it does not sell, rent or trade any personal data. Nobody profits from your use of it. You may freely install, share and copy the app for religious and personal use (see §7 on redistribution).</p>
<p>These Terms of Use ("Terms") form the agreement between you and the Project's maintainer ("we", "us") regarding the Android app "Muslim Prayers" (package <code>com.noor.app</code>) including its bundled content. By installing or using the app you accept these Terms. If you do not accept them, uninstall the app — that ends the agreement immediately and completely.</p>

<h4>2. What the app does</h4>
<p>The app calculates prayer times and the Hijri date by standard astronomical algorithms (sun position / Meeus-based) for your chosen location, computes the qibla bearing, plays adhan and reminder audio at times you schedule, streams Qur'an recitations, and searches for nearby mosques. All calculations run <b>on your device</b>. Settings, your saved location and your alarm plan are stored only in the app's local storage on your phone.</p>

<h4>3. Religious accuracy — please read</h4>
<p>Prayer times are <b>astronomical calculations, not a religious ruling</b>. They depend on the calculation method, angles and adjustments you choose in Settings, on your phone's clock and time zone (the app warns you when the phone clock does not match the selected region), and on local convention. <b>Always verify the entered and exit times with your local masjid</b>, especially at high latitudes and when travelling. We claim no religious authority; any fiqh question belongs with qualified scholars.</p>
<p>The qibla bearing is a geometric direction to the Kaaba derived from your device's compass and location. Phone compasses are affected by nearby metal and magnets — the app shows interference warnings, but treat the dial as an aid, not a precision instrument. When the direction matters (building a miḥrāb, laying out a room), confirm with a second method.</p>

<h4>4. Third-party services and content</h4>
<p>Some features make one-off requests to free public services over HTTPS. <b>We do not operate these services, cannot control them, and are not responsible for their availability, accuracy, or how they process requests</b> — each provider is liable for its own service under its own terms and privacy policy:</p>
<ul>
  <li><b>OpenStreetMap</b> (Nominatim &amp; Overpass API) — city search, reverse geocoding and mosque results. Data © OpenStreetMap contributors, licensed under the ODbL. If you extract and republish mosque data from this app, the ODbL's attribution and share-alike obligations apply to you.</li>
  <li><b>Islamic Network / alquran.cloud CDN</b> — streamed Qur'an recitation audio.</li>
  <li><b>ipapi.co / ipwho.is</b> — optional city-level location estimated from your IP address when no GPS fix is available.</li>
  <li><b>Google Maps</b> — opened in your browser only when you tap "open in Maps"; from that moment Google's terms apply, not ours.</li>
</ul>

<h4>5. No warranty</h4>
<p>The app and bundled content are provided <b>"as is" and "as available"</b>, for free, without warranties of any kind, express or implied — including fitness for a particular purpose, uninterrupted or error-free operation, or accuracy of times, bearings, dates or listings. Alarms can fail on any device: Android may delay or drop alarms when the battery is exhausted, the device is off, the app is force-stopped, the phone's clock/time zone is wrong, or vendor "battery savers" (MIUI, EMUI, etc.) kill background apps. <b>Do not rely on this app alone for anything critical</b> — set a second alarm for Fajr, and remember that prayer is valid at its true time regardless of any app.</p>

<h4>6. Limitation of liability</h4>
<p>To the maximum extent permitted by applicable law, we are not liable for any indirect, incidental, special, consequential or punitive damages, or for any loss of data, missed alarms, missed prayers, travel costs, or business losses arising out of the use or inability to use the app. Nothing in these Terms excludes or limits liability that cannot lawfully be excluded — including liability for death or personal injury caused by negligence, statutory consumer guarantees, or your mandatory local consumer-protection and mandatory religious-rights. If you are in the EEA/UK, Australia or New Zealand, your statutory consumer rights under local law are unaffected.</p>

<h4>7. Your promise to the ummah — and ours</h4>
<p>The app, its source text and its translations of the interface may be freely copied, forked and improved for <b>non-commercial religious use</b>; attribution is appreciated but not enforced. Our binding promise to you, which is part of these Terms: <b>this app will stay free, tracker-free, and will not sell or share your personal data</b> (the "no advertising" promise is made once, in §1, and is not repeated here). If that promise is ever broken, you are entitled to treat these Terms as materially breached. Trademarks (Android, Google Play, Google Maps, OpenStreetMap) belong to their respective owners; bundled audio recitations and translations remain the intellectual property of their reciters and translators, included and streamed for non-commercial religious use — if you are a rights holder and object to that use, contact us and the item will be removed.</p>

<h4>8. Jurisdiction and disputes</h4>
<p>These Terms are governed by the law of the Project maintainer's home jurisdiction, except that (a) nothing overrides the mandatory consumer-protection and personal-data law of the country where you live, and (b) nothing in these Terms limits rights granted to you by the Qur'an, the Sunnah, or the law of your land. Disputes: contact us first through the channel named above (in shā' Allāh most things are solved in one exchange); otherwise your local courts and consumer bodies remain available. Where arbitration is mandatory under your local law, that law prevails.</p>

<h4>9. Changes</h4>
<p>We may update these Terms with app updates. The in-app copy always shows the current version and its date; continued use after an update means acceptance. If a change is material, the app will show it on first launch.</p>
<h4>10. Severability</h4>
<p>If any clause is held unenforceable, the remainder stays in force, and the unenforceable clause is replaced by the closest enforceable one.</p>
<p class="hint">Terms of Use v{{version}} — effective {{updated}}. Questions: {{contact}}.</p>
`,

  /* ============================ PRIVACY POLICY ============================ */
  privacyIntro: `
<h4>The short version</h4>
<p><b>We collect nothing. We run no servers. There is nothing of yours on our side.</b></p>
<ul>
  <li>No account, no sign-up, no identifier — the app never asks "who you are".</li>
  <li>No analytics, no trackers, no profiling, no data sale or sharing.</li>
  <li>Your location and settings stay <b>on your phone</b>. Deleting the app deletes everything.</li>
  <li>Some features make a single, transient (ephemeral) request to public services — listed below with exactly what is sent. Everything else works fully offline.</li>
</ul>
`,

  privacyGlobal: `
<h4>1. Who we are</h4>
<p>Maintainer / contact for every legal purpose (data protection, rights requests, content, licensing): <b>{{contact}}</b>. This is a volunteer side project with no company behind it; until a public repository is opened, that listing channel is the project's official contact.</p>
<p>Muslim Prayers is a non-commercial community project maintained by volunteers ("we", "us"). We have no company, no employees, no servers and no revenue. For personal-data purposes the "controller" of what little processing happens on-device is the Project maintainer; the public services in §4 are independent controllers of the requests they receive.</p>

<h4>2. What the app processes, and where it lives</h4>
<table>
  <tr><th>Data</th><th>Where</th><th>Why</th></tr>
  <tr><td>Location (GPS or your picked city)</td><td>On your device only</td><td>Calculating prayer times, qibla, mosques, Hijri date</td></tr>
  <tr><td>App settings (method, sounds, alarms, theme…)</td><td>On your device only (local storage)</td><td>To remember your choices</td></tr>
  <tr><td>Your alarm plan (times of adhan)</td><td>On your device only (Android AlarmManager)</td><td>To ring adhan when the app is closed</td></tr>
  <tr><td>Recitation audio while playing</td><td>Streamed, never stored by us</td><td>Only when you press Play</td></tr>
  <tr><td>Your name, email, contacts, files, photos, identifiers, usage statistics</td><td>—</td><td><b>Never processed — we have none of these.</b></td></tr>
</table>
<p>Because there is no developer-side database, there is nothing of yours for us to lose, leak, subpoena or sell. "Deleting your data" is one gesture: uninstall, or Settings → Clear app data.</p>

<h4>3. Permissions and why</h4>
<ul>
  <li><b>Location</b> — only to compute times/qibla/mosques. Runtime permission: deny it and pick your city manually instead; the app works fully without GPS.</li>
  <li><b>Notifications</b> — to show the adhan notice and the Qur'an player controls. Deny it and adhan still rings full-screen.</li>
  <li><b>Alarms &amp; reminders (exact alarm)</b> — the core function: ringing adhan at the exact prayer time, with re-scheduling after reboot. Android shows this as "Alarms &amp; reminders" special access.</li>
  <li><b>Run at startup</b> — restores your alarm schedule after the phone reboots. Nothing is transmitted.</li>
  <li><b>Battery-optimisation exemption</b> — requested so vendor battery killers don't silence Fajr. Optional, you can refuse.</li>
</ul>

<h4>4. The public services some features call (transient, one-off)</h4>
<p>These requests go out over HTTPS only when you use that feature. The data is used in the moment to answer your request; <b>we never see it, store it, or receive reports about it</b>. Each provider handles requests under its own privacy policy and is its own controller:</p>
<table>
  <tr><th>Service</th><th>Used for</th><th>What leaves your phone</th></tr>
  <tr><td>Nominatim / Overpass (OpenStreetMap Foundation)</td><td>City search, city name of your coordinates, nearby mosques</td><td>Your coordinates or search text, for that one request</td></tr>
  <tr><td>ipapi.co / ipwho.is</td><td>Fallback city-level location when GPS is unavailable and no city is saved</td><td>Your IP address (auto-derives an approximate city)</td></tr>
  <tr><td>cdn.islamic.network (alquran.cloud)</td><td>Streaming Qur'an recitations/translations</td><td>Standard request metadata (IP, user-agent) to fetch the audio file you chose</td></tr>
  <tr><td>Google Maps (google.com)</td><td>Only when you tap "open in Maps"</td><td>You leave the app; Google's policy applies from then on</td></tr>
</table>

<h4>5. Children</h4>
<p>The app is family content but is not directed to children, and we knowingly collect nothing from anyone, child or adult. If a child uses it, nothing about them is stored or transmitted beyond the feature requests above. Parents control the location permission through the phone's system settings.</p>

<h4>6. Your rights — everywhere</h4>
<p>Because everything lives on your device, every global right (access, correction, deletion, portability, objection, withdrawal of consent) is exercised directly: Android system Settings → Apps → Muslim Prayers → Permissions / Clear data / Uninstall. Nothing is retained on our side to return or erase — there is no "our side". For the transient requests that third-party services received, exercise your rights against those providers per their policies; we cannot erase their logs and do not pretend otherwise.</p>

<h4>7. Retention</h4>
<p>On-device data is kept until you clear it. We retain nothing. Third-party servers may keep short-term request logs as ordinary infrastructure logs under their own policies.</p>

<h4>8. Security</h4>
<p>All network calls use HTTPS. The app requests no dangerous permissions, reads no contacts/files/SMS, and links no third-party analytics or advertising SDKs. The Qur'an text, translations, adhan audio and calculations are bundled and run offline, which is itself the strongest privacy control: most sessions can complete with airplane mode on.</p>

<h4>9. Changes</h4>
<p>Policy changes ship with app updates and are shown in-app with their date. If a change is material, it appears on first launch after the update.</p>
`,

  privacyRegions: {
    eea: { label: 'EEA & UK', tzMatch: ['Europe/'], detect: () => true, html: `
<h4>Annex — EEA &amp; United Kingdom (GDPR / UK GDPR)</h4>
<p>Legal basis: your <b>consent</b> (Android runtime permission) for location processing; <b>performance of the service you request</b> for the transient API calls needed to fulfil it (e.g. fetching mosques for your coordinates). Withdraw consent anytime by revoking the location permission — the app keeps working with a manually picked city. There is no profiling, no automated decision-making, and no marketing — ever.</p>
<p>Your Art. 15–22 rights are exercised on-device as described in §6, because no data of yours is held by us. Transfers: we operate no servers, so we make no transfer of your data; the public services listed in §4 are global CDNs/foundations and, where they process your request outside the EEA, they are responsible for their own transfer mechanisms — the GDPR gives you rights against them directly (Art. 77/79). Complaints: you may lodge a complaint with your national data-protection authority (list at edpb.europa.eu) or the ICO (ico.org.uk) in the UK.</p>
` },
    usa: { label: 'USA', tzMatch: ['America/'], detect: () => true, html: `
<h4>Annex — United States (CCPA/CPRA and state laws)</h4>
<p>We do not <b>sell</b> or <b>share</b> personal information as those terms are defined by the CCPA/CPRA, we do not use it for targeted advertising, and we do not build profiles. The only category even momentarily involved is precise geolocation and IP-derived approximate location, processed ephemerally to answer your request. Since nothing is retained, the CCPA's rights to know/delete/return data resolve to "there is nothing held to return or delete" — clear the app's storage or uninstall at any time. "Do Not Sell/Share" signals (GPC) are honored automatically by our never selling or sharing. This notice is not a limitation of rights you have under other states' laws (Virginia VCDPA, Colorado CPA, Connecticut CTDPA, etc.).</p>
` },
    canada: { label: 'Canada', tzMatch: ['America/Toronto','America/Vancouver','America/Edmonton','America/Winnipeg','America/Halifax','America/St_Johns','America/Regina','America/Yellowknife','America/Iqaluit'], detect: () => true, html: `
<h4>Annex — Canada (PIPEDA / Québec Law 25)</h4>
<p>Consent model: the Android runtime location permission is your express, informed consent, withdrawable at any moment via system settings (PIPEDA Principle 4.3–4.3.8; Law 25's consent standard). Data minimization and on-device processing exceed PIPEDA's 10 fair-information principles; there is no inter-provincial or cross-border transfer by us. Complaints may be directed to the Office of the Privacy Commissioner of Canada (priv.gc.ca) or the CAI in Québec (cai.gouv.qc.ca).</p>
` },
    gcc: { label: 'Gulf & Middle East', tzMatch: ['Asia/Riyadh','Asia/Dubai','Asia/Qatar','Asia/Bahrain','Asia/Kuwait','Asia/Muscat','Asia/Baghdad','Asia/Amman','Asia/Jerusalem','Asia/Beirut','Asia/Damascus','Asia/Tehran','Asia/Kabul'], detect: () => true, html: `
<h4>Annex — Gulf &amp; Middle East (Saudi PDPL, UAE PDPL and neighbours)</h4>
<p>Processing is minimal, on-device, and based on your permission — consistent with the consent and minimization principles of the Saudi Personal Data Protection Law and the UAE Federal Decree-Law No. 45 of 2021. No data is transferred to us, so no cross-border transfer by the Project occurs; the public services in §4 are independent controllers for their own processing. Most national laws in the region grant you access, correction and deletion rights: all are exercisable immediately on-device (clear data / uninstall), because nothing is held anywhere else. This annex is informative — your national law prevails where stronger.</p>
` },
    tr: { label: 'Türkiye', tzMatch: ['Europe/Istanbul'], detect: () => true, html: `
<h4>Annex — Türkiye (KVKK)</h4>
<p>Kişisel verileriniz cihaz üzerinde işlenir; uygulama sunucu tutmaz, hesap açmaz, reklam veya analiz kullanmaz. Konum izni, açık rızanız anlamına gelir (KVKK md. 5/2) ve sistem izinlerinden her an geri çekilebilir. VERBİS kaydı: kişisel veri kendi sistemlerimiz üzerinden işlenmemektedir (üçüncü taraf çağrıları bağımsız denetleyicilere gider), dolayısıyla bilgimiz dahilinde bir VERBİS kayıt yükümlülüğü doğmamaktadır; aksini düşünüyorsanız bizimle iletişime geçin. Haklarınız (KVKK md. 11): veriler cihazınızda olduğundan erişim/düzeltme/silme, uygulama verilerini temizleyerek veya uygulamayı kaldırarak anında uygulanır. Başvurular: Kişisel Verileri Koruma Kurumu (kvkk.gov.tr).</p>
` },
    id: { label: 'Indonesia', tzMatch: ['Asia/Jakarta','Asia/Makassar','Asia/Jayapura','Asia/Pontianak'], detect: () => true, html: `
<h4>Annex — Indonesia (PDP Law 27/2022)</h4>
<p>Pemrosesan data dilakukan di perangkat Anda: aplikasi ini tidak memiliki server, tidak membuat akun, dan tidak memasang pelacak. Izin lokasi Android adalah dasar pemrosesan dan dapat ditarik kapan saja melalui pengaturan sistem; permintaan satu kali ke layanan publik (§4) diproses sekejap untuk menjawab permintaan Anda. Hak Anda (akses, koreksi, penghapusan, penarikan persetujuan) dijalankan langsung di perangkat: hapus data aplikasi atau hapus instalasi. Pengaduan dapat diajukan melalui kanal yang tersedia di Indonesia.</p>
` },
    in: { label: 'India', tzMatch: ['Asia/Kolkata','Asia/Calcutta','Asia/Colombo'], detect: () => true, html: `
<h4>Annex — India (DPDP Act 2023)</h4>
<p>Your consent for location is the Android permission itself, given freely and withdrawable anytime via system settings — matching the Act's consent standard and its call for minimal, purpose-limited processing. We process no data for any other purpose; there is no tracking or behavioural monitoring. Rights (access, correction, erasure, grievance, nomination): since data is only on your device, they are exercised by clearing app data or uninstalling; for grievances use the contact named at the top of this policy. Nothing is transferred to us, so no cross-border transfer by the Project occurs.</p>
` },
    pk: { label: 'Pakistan', tzMatch: ['Asia/Karachi'], detect: () => true, html: `
<h4>Annex — Pakistan</h4>
<p>The app stores your location and settings on your own device only, with no server-side collection, which keeps processing within the most privacy-protective tier possible. The Android location permission is the basis of processing and can be withdrawn at any time from system settings. Rights: clear app data or uninstall to erase everything instantly. For any complaint under the Prevention of Electronic Crimes Act 2016 or the draft personal-data-protection framework, use the contact named at the top of this policy.</p>
` }
  },

  /* ============================ CREDITS ============================ */
  credits: `
<h4>OpenStreetMap — thank you</h4>
<p>City search, reverse geocoding and every mosque listing are built on <b>OpenStreetMap</b> data: <i>© OpenStreetMap contributors</i>, available under the <b>Open Database License (ODbL)</b>. If you extract and republish the mosque data, keep the attribution and share alike.</p>

<h4>Qur'an recitations and translation voices — streamed from the Islamic Network CDN</h4>
<p>Arabic reciters: Mishary Rashid Alafasy · Mahmoud Al-Husary · Muhammad Siddiq Al-Minshawi · Ahmed ibn Ali al-Ajamy · Muhammad Ayyoub · Muhammad Jibreel · Mahmoud Al-Husary (Mujawwad) · Abu Bakr Ash-Shaatree · Maher Al Muaiqly · Ali Al-Hudhaify. Translation voices (v1.1, played after each ayah in Listen mode): Ibrahim Walk (English) · Shamshad Ali Khan (Urdu) · Youssouf Leclerc (Français) · Türkiye Diyanet Vakfı (Türkçe). Audio served by <b>alquran.cloud / cdn.islamic.network</b>.</p>

<h4>Friday khutbah archive</h4>
<p>The Jumu'ah khutbah library is the public archive of the <b>UAE General Authority of Islamic Affairs and Endowments (Awqaf)</b>, served by <b>sermons.islamic.network</b> — khutbah titles and audio belong to that authority. The app downloads the list once and keeps it offline; audio streams only when you play a khutbah.</p>

<h4>Bundled content — included for non-commercial religious use</h4>
<p>Full Qur'an text with English and Urdu translations (bundled for offline reading — credited to their respective translators; rights holders may contact us about any item). Adhan voices and after-ṣalāh bayān/verse reminders are bundled as MP3s inside the app and play without any network.</p>

<h4>Fonts</h4>
<p><b>Amiri</b> and <b>Amiri Quran</b> by Khaled Hosny, used under the <b>SIL Open Font License 1.1</b> — the font files and license are bundled with the app.</p>

<h4>Software</h4>
<p>Prayer-time and qibla mathematics implemented from standard astronomical algorithms (Meeus). No analytics or tracking SDKs are linked into this app — the only library is Android's own support core.</p>

<h4>Your reward</h4>
<p class="hint">This app is ṣadaqah jāriyah: free forever. Whoever contributed to it — may Allāh accept it from them and make it weigh on their scales. Whoever benefits from it — pass it on.</p>
`
};

/* Region auto-detection for the in-app privacy policy: phone time zone first,
   then device locale. Manual pills override. */
(function () {
  try {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var loc = (navigator.language || 'en').toLowerCase();
    var r = null;
    var keys = window.LEGAL.privacyRegions;
    /* specific zones (Istanbul, Jakarta…) must win over the broad Europe/ prefix */
    var order = ['tr', 'id', 'in', 'pk', 'gcc', 'canada', 'usa', 'eea'];
    outer:
    for (var oi = 0; oi < order.length; oi++) {
      var k = order[oi];
      for (var m = 0; m < keys[k].tzMatch.length; m++) {
        if (tz && tz.indexOf(keys[k].tzMatch[m]) === 0) { r = k; break outer; }
      }
    }
    if (!r) {
      var map = { gb: 'eea', ie: 'eea', de: 'eea', fr: 'eea', nl: 'eea', es: 'eea', it: 'eea',
        us: 'usa', ca: 'canada', sa: 'gcc', ae: 'gcc', qa: 'gcc', kw: 'gcc', bh: 'gcc',
        om: 'gcc', iq: 'gcc', jo: 'gcc', tr: 'tr', id: 'id', in: 'in', pk: 'pk' };
      var s = loc.split('-');
      var c = s.length > 1 ? s[1] : '';
      if (map[c]) r = map[c];
    }
    /* EEA tz prefix covers Europe/* — but so does Europe/Istanbul (TR) and
       Europe/London (EEA): the per-key tzMatch order above resolves that. */
    window.LEGAL.autoRegion = r || 'global';
    /* v1.0: the contact is a URL — render it as a REAL link (the user could
       not tell the plain-text contact was a link). */
    var c = String(LEGAL.contact || '');
    var cLink = /^https?:\/\//.test(c.trim())
      ? '<a href="' + c.trim().replace(/\s+—.*$/, '') + '" target="_blank" rel="noopener">' + c + '</a>'
      : c;
    var tk = { version: LEGAL.version, updated: LEGAL.updated, contact: cLink };
    var fill = function (t) { return t.replace(/\{\{version\}\}/g, tk.version)
      .replace(/\{\{updated\}\}/g, tk.updated).replace(/\{\{contact\}\}/g, tk.contact); };
    LEGAL.terms = fill(LEGAL.terms);
    LEGAL.privacyGlobal = fill(LEGAL.privacyGlobal);
  } catch (e) { window.LEGAL.autoRegion = 'global'; }
})();
