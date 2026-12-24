/* YAAZHAI AI — self-contained answer engine.
   Runs entirely in the visitor's browser. It reads only the website's own content
   (data/yaazhai-knowledge.json and data/yaazhai-faq.json) — no server, no API key. */
(function (root) {
  'use strict';

  var STOP = new Set(('what when where which with from that this have does about your you the and for are was how can why who tell please explain show give its their them there into than then will would could is of in on to a an it me my i do be any some also kindly pls plz details detail info information describe description overview summary know want need like get say talk list one ok okay hello hey sir bro ai bot there here why many written write wrote says supported were was take bring go goto navigate jump direct guide something interesting anything everything thing things cool nice great good these those am as at by if or so we us our has had been being were did done ' +
    'என்ன எப்படி எப்போது மற்றும் ஒரு இந்த அது பற்றி சொல்லுங்கள் வேண்டும் கூறுங்கள் என்பது யார் ஏன் உள்ளது உள்ள என்று இது அந்த எது எவை சொல்லு தெரியுமா கூறு விளக்குங்கள் விளக்கவும் தகவல் தகவல்கள் பற்றிய என்னென்ன இருக்கிறது இருக்கு எவ்வாறு மாறியது மாறிய காலப்போக்கில் முடியுமா').split(/\s+/));

  // surface word -> canonical English token
  var ALIAS = {
    mamandoor: 'mamandur', mamandurr: 'mamandur', mamanduru: 'mamandur', dusi: 'dusi',
    kanchi: 'kanchipuram', kancheepuram: 'kanchipuram', kanchipuram: 'kanchipuram', conjeevaram: 'kanchipuram',
    pallavar: 'pallava', pallavas: 'pallava', pallavan: 'pallava',
    ganesha: 'ganapathi', ganesh: 'ganapathi', ganapati: 'ganapathi', vinayagar: 'ganapathi', vinayaka: 'ganapathi', vinayagar: 'ganapathi', pillayar: 'ganapathi',
    shiva: 'siva', shivan: 'siva', sivan: 'siva', lingam: 'lingam', linga: 'lingam',
    rudravalisvaram: 'rudravalisvara', rudravaleeswaram: 'rudravalisvara', rudravaliswaram: 'rudravalisvara',
    cost: 'price', fee: 'price', fees: 'price', charge: 'price', charges: 'price', pricing: 'price', rate: 'price', rates: 'price', rupees: 'price',
    buy: 'purchase', buying: 'purchase', subscribe: 'subscription', subscribed: 'subscription', membership: 'subscription',
    signin: 'login', signup: 'login', 'sign-in': 'login', logon: 'login',
    epigraph: 'inscription', epigraphy: 'inscription', engraving: 'inscription', engravings: 'inscription', writing: 'inscription', script: 'inscription',
    king: 'ruler', kings: 'ruler', emperor: 'ruler', monarch: 'ruler',
    sculptures: 'sculpture', statue: 'sculpture', idol: 'sculpture', carving: 'sculpture', carvings: 'sculpture',
    columns: 'pillar', column: 'pillar', pillars: 'pillar',
    sanctum: 'shrine', sanctuary: 'shrine', garbhagriha: 'shrine', cell: 'shrine', cells: 'shrine',
    temple: 'temple', temples: 'temple', kovil: 'temple', koil: 'temple',
    headset: 'vr', oculus: 'vr', virtual: 'vr', '360°': '360', '360': '360',
    phone: 'phone', mobile: 'phone', call: 'phone', whatsapp: 'whatsapp', mail: 'email', emailid: 'email',
    owner: 'founder', creator: 'founder', started: 'founder', founded: 'founder',
    models: 'model', '3d': '3d', accurate: 'accuracy', exact: 'accuracy', precise: 'accuracy',
    far: 'distance', kilometres: 'distance', kilometers: 'distance', km: 'distance', reach: 'distance', route: 'distance', directions: 'distance',
    painted: 'paint', painting: 'paint', colour: 'paint', color: 'paint', colours: 'paint', colors: 'paint',
    broken: 'damage', damaged: 'damage', ruined: 'damage', erosion: 'damage',
    unfinished: 'incomplete', abandoned: 'incomplete', uncompleted: 'incomplete',
    books: 'book', bibliography: 'book', references: 'book', reference: 'book', sources: 'book', source: 'book',
    'rock-cut': 'rockcut', rockcut: 'rockcut', 'cave-temple': 'cave', cavetemple: 'cave', 'cave-temples': 'cave',
    arrive: 'distance', refunds: 'refund', cancel: 'cancellation', cancelled: 'cancellation', canceled: 'cancellation',
    built: 'construct', build: 'construct', builds: 'construct', constructed: 'construct', construct: 'construct', excavated: 'construct', excavate: 'construct', carved: 'construct', dug: 'construct', commissioned: 'construct',
    donated: 'gift', donation: 'gift', donations: 'gift', donate: 'gift', donor: 'gift', gifted: 'gift', gave: 'gift', given: 'gift', endowed: 'gift', endowment: 'gift', gifts: 'gift',
    sheeps: 'sheep', lamps: 'lamp', chola: 'chola', cholas: 'chola', pandyas: 'pandya', hoysalas: 'hoysala',
    augmented: 'ar', dwarapala: 'dvarapala', dvarapalas: 'dvarapala', dvarapalaka: 'dvarapala', dvarapalakas: 'dvarapala', dwarapalaka: 'dvarapala', hotspots: 'hotspot', infopoint: 'hotspot', mattavilasam: 'mattavilasa', prahasanam: 'prahasana', delete: 'delete', deletion: 'delete', erase: 'delete', kids: 'child', children: 'child', minor: 'child', cookies: 'cookie', grievance: 'grievance', yaazhai: 'yaazhai', yazhai: 'yaazhai', yaalhai: 'yaazhai',
  };
  var TA_ALIAS = [
    ['மாமண்டூ', 'mamandur'], ['தாமரை', 'lotus'], ['மத்தவிலாச', 'mattavilasa'], ['துவாரபால', 'dvarapala'], ['விஷ்ணு சன்னதி', 'vishnu'], ['குகை', 'cave'], ['குடைவரை', 'rockcut'], ['கல்வெட்', 'inscription'], ['பல்லவ', 'pallava'], ['சோழ', 'chola'],
    ['பாண்டிய', 'pandya'], ['விஜயநகர', 'vijayanagara'], ['காஞ்சி', 'kanchipuram'], ['மகேந்திர', 'mahendravarman'], ['நரசிம்ம', 'narasimhavarman'],
    ['நந்திவர்', 'nandivarman'], ['பரமேஸ்வர', 'paramesvaravarman'], ['சிம்மவிஷ்ணு', 'simhavishnu'], ['தந்திவர்', 'dantivarman'],
    ['விநாயக', 'ganapathi'], ['கணபதி', 'ganapathi'], ['இடம்புரி', 'edampuri'], ['சிற்ப', 'sculpture'], ['தூண்', 'pillar'], ['சன்னதி', 'shrine'], ['சந்நிதி', 'shrine'],
    ['கோயில்', 'temple'], ['கோவில்', 'temple'], ['ஆலய', 'temple'], ['சிவன்', 'siva'], ['சிவ', 'siva'], ['விஷ்ணு', 'vishnu'], ['பிரம்ம', 'brahma'], ['லிங்க', 'lingam'],
    ['ஹரிஷ்', 'harish'], ['நிறுவன', 'founder'], ['தொடர்பு', 'contact'], ['தொலைபேசி', 'phone'], ['மின்னஞ்சல்', 'email'], ['வாட்ஸ', 'whatsapp'], ['எண்', 'number'],
    ['விலை', 'price'], ['கட்டண', 'price'], ['செலவு', 'price'], ['பணம்', 'payment'], ['செலுத்', 'payment'], ['வாங்க', 'purchase'], ['வாங்கு', 'purchase'],
    ['பாஸ்', 'pass'], ['சந்தா', 'subscription'], ['உள்நுழ', 'login'], ['கணக்கு', 'account'], ['கடவுச்', 'password'], ['திருப்பி', 'refund'], ['ரத்து', 'cancellation'],
    ['சுற்றுலா', 'tour'], ['சுற்றுப்பயண', 'tour'], ['வழிகாட்டி', 'guided'], ['அனுபவ', 'experience'], ['மெய்நிகர்', 'vr'], ['விஆர்', 'vr'], ['வி.ஆர்', 'vr'],
    ['தடாக', 'tank'], ['ஏரி', 'tank'], ['சித்திரமேக', 'chitramegha'], ['ஓவிய', 'paint'], ['வண்ண', 'paint'], ['மண்டப', 'mandapa'],
    ['ஆய்வு', 'research'], ['நூல்', 'book'], ['வரலாறு', 'history'], ['கட்டிடக்கலை', 'architecture'], ['கட்டடக்கலை', 'architecture'], ['அமைவிட', 'location'],
    ['தொலைவு', 'distance'], ['தூரம்', 'distance'], ['சென்னை', 'chennai'], ['தமிழ்', 'tamil'], ['ஆங்கில', 'english'], ['மொழி', 'language'], ['மாதிரி', 'model'],
    ['முப்பரிமாண', '3d'], ['3டி', '3d'], ['முடிவடை', 'incomplete'], ['முடிவடையா', 'incomplete'], ['முழுமையடையா', 'incomplete'], ['சேதம்', 'damage'], ['வௌவால்', 'bat'],
    ['மன்னர்', 'ruler'], ['அரசர்', 'ruler'], ['காலம்', 'period'], ['ஆண்டு', 'year'], ['நூற்றாண்டு', 'century'], ['விளக்கு', 'lamp'], ['ஆடு', 'sheep'],
    ['நன்றி', 'thanks'], ['ஏஆர்', 'ar'], ['ஏ.ஆர்', 'ar'], ['ஆக்மென்ட', 'ar'], ['மிகை', 'ar'], ['காலப்போக்க', 'history'], ['யாழை', 'yaazhai'], ['எங்கே', 'location'], ['எங்கு', 'location'], ['கட்டப்', 'construct'], ['கட்டிய', 'construct'], ['வெட்டப்', 'construct'], ['தானம்', 'gift'], ['எவ்வளவு', 'price'], ['உதவி', 'help'], ['குழு', 'team'], ['பயன்படுத்த', 'use'], ['எத்தனை', 'many'], ['நான்கு', 'four'], ['மூன்று', 'three'], ['இரண்டு', 'two']
  ];
  var CAVE_WORDS = { first: 1, '1st': 1, one: 1, second: 2, '2nd': 2, two: 2, third: 3, '3rd': 3, three: 3, fourth: 4, '4th': 4, four: 4 };
  var ROMAN = { i: 1, ii: 2, iii: 3, iv: 4 };
  var RULERS = ['mahendravarman', 'narasimhavarman', 'nandivarman', 'paramesvaravarman'];

  var BRAIN = { ready: false };
  var UNITS = [];      // answer units (sentences from KB and whole FAQ answers)
  var DF = Object.create(null);
  var MAXIDF = 1;
  var DOMAIN = new Set(); var FAQS = []; var NAV = { dest: {}, rules: [], faq: {}, explore: [] }; var DESTK = [];
  var DETAIL = new Set(['pillar', 'shrine', 'inscription', 'paint', 'facade', 'mandapa', 'sculpture', 'damage', 'date', 'period', 'ruler', 'construct', 'deity', 'lingam', 'incomplete', 'architecture', 'photo', 'model', '3d', 'wall', 'plan', 'style', 'built']);
  var state = { lastTokens: [], lastEntry: -1, usedUnits: new Set(), lastUnits: [] };

  /* -------------------------------------------------------------- text helpers */
  function isTamil(s) { return /[\u0B80-\u0BFF]/.test(s); }
  function tamilRatio(s) {
    var letters = (s.match(/[\p{L}]/gu) || []).length || 1;
    return (s.match(/[\u0B80-\u0BFF]/g) || []).length / letters;
  }
  function stem(w) {
    if (/[\u0B80-\u0BFF]/.test(w)) { var cps = Array.from(w); return cps.length > 6 ? cps.slice(0, 6).join('') : w; }
    if (/^\d+$/.test(w) || /\d/.test(w)) return w;
    if (w.length > 4 && w.slice(-3) === 'ies') return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ch|sh|x|s|z)es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.slice(-1) === 's' && w.slice(-2) !== 'ss' && w.slice(-2) !== 'us') return w.slice(0, -1);
    return w;
  }
  function taAlias(w) {
    for (var i = 0; i < TA_ALIAS.length; i++) if (w.indexOf(TA_ALIAS[i][0]) === 0) return TA_ALIAS[i][1];
    return null;
  }
  function tokenize(text) {
    var s = String(text || '').toLowerCase().replace(/[’']/g, '');
    var out = [];
    // cave numbers: "cave 3", "cave no. 3", "cave iii", "third cave", "குகை 3", "மூன்றாம் குகை"
    s = s.replace(/\bcave\s*(?:no\.?|number|#)?\s*(\d)\b/g, function (m, n) { out.push('cave' + n); return ' '; });
    s = s.replace(/\bcave\s*(iii|ii|iv|i)\b/g, function (m, n) { out.push('cave' + ROMAN[n]); return ' '; });
    s = s.replace(/\b(first|1st|second|2nd|third|3rd|fourth|4th)\s+cave\b/g, function (m, n) { out.push('cave' + CAVE_WORDS[n]); return ' '; });
    s = s.replace(/குகை\s*(?:எண்\s*)?(\d)/g, function (m, n) { out.push('cave' + n); return ' '; });
    s = s.replace(/(முதல்|முதலாம்|ஒன்றாம்)\s*குகை/g, function () { out.push('cave1'); return ' '; });
    s = s.replace(/(இரண்டாம்|இரண்டாவது)\s*குகை/g, function () { out.push('cave2'); return ' '; });
    s = s.replace(/(மூன்றாம்|மூன்றாவது)\s*குகை/g, function () { out.push('cave3'); return ' '; });
    s = s.replace(/(நான்காம்|நான்காவது)\s*குகை/g, function () { out.push('cave4'); return ' '; });
    // rulers with numerals: "Mahendravarman I", "Narasimhavarman II"
    RULERS.forEach(function (r) {
      s = s.replace(new RegExp(r + '\\s+(iii|ii|iv|i)\\b', 'g'), function (m, n) { out.push(r); out.push(r + ROMAN[n]); return ' '; });
    });
    var words = s.match(/[\p{L}\p{M}\p{N}°]+(?:[-][\p{L}\p{M}\p{N}]+)*/gu) || [];
    words.forEach(function (w) {
      if (STOP.has(w)) return;
      var a = null;
      if (/[\u0B80-\u0BFF]/.test(w)) a = taAlias(w);
      else if (ALIAS[w]) a = ALIAS[w];
      if (a) { out.push(stem(a)); if (/[\u0B80-\u0BFF]/.test(w) && !a) out.push(stem(w)); return; }
      if (w.length < 2 && !/^\d$/.test(w)) return;
      if (/^[a-z]{2}$/.test(w) && w !== 'vr' && w !== 'ar') return;
      out.push(stem(w));
    });
    return out;
  }
  function uniq(a) { var seen = Object.create(null), r = []; a.forEach(function (x) { if (!seen[x]) { seen[x] = 1; r.push(x); } }); return r; }

  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i], best = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  var fuzzyCache = Object.create(null);
  function fuzzy(t) {
    if (t in fuzzyCache) return fuzzyCache[t];
    var res = null;
    if (!/[\u0B80-\u0BFF]/.test(t) && t.length >= 7 && !/\d/.test(t)) {
      var max = t.length >= 10 ? 2 : 1, best = max + 1;
      for (var v in DF) {
        if (v.charAt(0) !== t.charAt(0) || /\d/.test(v) || /[\u0B80-\u0BFF]/.test(v)) continue;
        var d = lev(t, v, max);
        if (d < best) { best = d; res = v; if (d === 0) break; }
      }
    }
    fuzzyCache[t] = res;
    return res;
  }

  /* -------------------------------------------------------------- knowledge setup */
  var HEADINGS = /^\s*(?:\d{1,2}\.\s+)?(?:Pass Validity|Access & Account|Access and Account|Website & VR Access|Website and VR Access|New Heritage Sites|Content & Experience Updates|Heritage Subscription\s*[—–-]\s*Guided Tour|Priority Access|Tour Conduct|Cancellation\s*\/\s*Rescheduling of Tours|Pass Transfer & Resale|Payments, Renewal & Refunds|Intellectual Property|Third-Party Content|Historical\s*\/\s*Educational Disclaimer|Heritage-Site Access|Technical Requirements|Business Pass|Suspension\s*\/\s*Termination|Changes to Terms|Contact YAAZHAI|Heritage Pass|Heritage Subscription)\s+(?=[A-Z])/;
  var ABBREV = /(?:\b[A-Z]|\bNo|\bNos|\bDr|\bMr|\bSt|\bvs|\bca|\bc|\bi\.e|\be\.g|\bet al|\bVol|\bpp|\bp|\bTN)\.$/;

  function splitSentences(text) {
    var raw = String(text || '').replace(/\s+/g, ' ').trim();
    var parts = raw.match(/[^.!?]+(?:[.!?]+["”’)\]]*|$)\s*/g) || [raw];
    var out = [], buf = '';
    parts.forEach(function (p) {
      buf += p;
      var t = buf.trim();
      if (t.length < 28 || ABBREV.test(t)) return;
      out.push(t); buf = '';
    });
    if (buf.trim()) { if (out.length && buf.trim().length < 28) out[out.length - 1] += ' ' + buf.trim(); else out.push(buf.trim()); }
    return out;
  }
  function cleanSentence(s) {
    s = s.replace(/^\s*\d{1,2}\.\s+(?=[A-Z])/, '');
    s = s.replace(HEADINGS, '').replace(/^Note:\s*/, '');
    return s.trim();
  }
  var JUNK = /^(?:tap any image|pinch to zoom|drag to rotate|listen|source:|photo credit|©)|\bthis slider belongs\b|explore the real site evidence|use the slider/i;

  function destForTitle(title) {
    for (var i = 0; i < NAV.rules.length; i++) if (NAV.rules[i][0].test(title || '')) return NAV.rules[i][1];
    return null;
  }
  function init(kb, faq, nav) {
    NAV = { dest: (nav && nav.dest) || {}, faq: (nav && nav.faq) || {}, explore: (nav && nav.explore) || [],
      rules: ((nav && nav.rules) || []).map(function (r) { return [new RegExp(r[0], 'i'), r[1]]; }) };
    UNITS = []; DF = Object.create(null); fuzzyCache = Object.create(null);
    (kb || []).forEach(function (entry, ei) {
      var secTokens = uniq(tokenize(entry.section || ''));
      var sents = splitSentences(entry.text);
      sents.forEach(function (raw, si) {
        var text = cleanSentence(raw);
        if (text.length < 28 || JUNK.test(text)) return;
        var toks = tokenize(text);
        if (!toks.length) return;
        var tr = tamilRatio(text);
        UNITS.push({ kind: 'kb', entry: ei, pos: si, text: text, ta: tr > 0.5, mixed: tr > 0.08 && tr < 0.6, commas: (text.match(/,/g) || []).length, tokens: new Set(toks), sec: new Set(secTokens),
          title: entry.section, page: entry.source, go: entry.go || destForTitle(entry.section) });
      });
    });
    (faq || []).forEach(function (f, fi) {
      var toks = tokenize(f.k + ' ' + (f.q || ''));
      UNITS.push({ kind: 'faq', faq: f, entry: -1 - fi, pos: 0, text: f.en, tokens: new Set(toks), sec: new Set(), title: f.id, page: '', go: NAV.faq[f.id] || null });
    });
    DOMAIN = new Set();
    UNITS.forEach(function (u) { if (u.kind === 'faq') u.tokens.forEach(function (t) { DOMAIN.add(t); }); u.sec.forEach(function (t) { DOMAIN.add(t); }); });
    (faq || []).forEach(function (f) { f._re = (f.re || []).map(function (r) { return new RegExp(r, 'i'); }); });
    FAQS = faq || [];
    UNITS.forEach(function (u) { u.tokens.forEach(function (t) { DF[t] = (DF[t] || 0) + 1; }); u.sec.forEach(function (t) { DF[t] = (DF[t] || 0) + 0.5; }); });
    var N = UNITS.length || 1;
    MAXIDF = Math.log(1 + N);
    DESTK = Object.keys(NAV.dest).map(function (id) { return { id: id, tokens: new Set(tokenize((NAV.dest[id].k || '') + ' ' + NAV.dest[id].en)) }; });
    BRAIN.ready = UNITS.length > 0;
    BRAIN.units = UNITS.length;
    return BRAIN.ready;
  }
  function idf(t) { return Math.min(3, Math.log(1 + (UNITS.length || 1) / (DF[t] || 1))); }

  /* -------------------------------------------------------------- scoring */
  function queryWeights(tokens) {
    var seen = Object.create(null), q = [];
    tokens.forEach(function (t) {
      if (seen[t]) return; seen[t] = 1;
      if (DF[t]) { q.push({ t: t, w: idf(t), known: true }); return; }
      var f = fuzzy(t);
      if (f) { q.push({ t: f, w: idf(f), known: true }); return; }
      if (/^cave\d$/.test(t)) { q.push({ t: t, w: 2, known: true }); return; }
      q.push({ t: t, w: /[\u0B80-\u0BFF]/.test(t) ? 0.8 : 2.4, known: false });
    });
    return q;
  }
  function scoreUnit(u, q, total, wantTamil) {
    var m = 0;
    for (var i = 0; i < q.length; i++) {
      var t = q[i].t;
      if (u.tokens.has(t)) m += q[i].w;
      else if (u.sec.has(t)) m += q[i].w * 0.7;
    }
    var cov = m / total;
    if (u.kind === 'faq') { if (cov >= 0.8) cov += 0.1; }
    else {
      if (u.ta === wantTamil) cov *= 1.04;
      if (u.text.length > 260) cov /= 1 + (u.text.length - 260) / 500;     // long run-on blocks make poor answers
      if (u.commas > 6) cov *= 0.6;                                        // name lists / run-on enumerations
      if (u.mixed) cov *= 0.5;                                             // English + Tamil label fragments
    }
    return u.kind === 'faq' ? cov : cov + 0.03 * (1 - Math.min(1, u.tokens.size / 40));   // slight preference for focused sentences
  }

  /* -------------------------------------------------------------- language packs */
  var T = {
    en: {
      greet: "Hello! I'm YAAZHAI Intelligence. I can answer questions about the Mamandur Caves, the Pallavas, inscriptions, architecture, the 360° experience, passes and subscriptions, and how to use this website. What would you like to know?",
      thanks: "You're welcome! Ask me anything else about the caves or the experience whenever you like.",
      bye: "Thank you for visiting YAAZHAI. Enjoy exploring the heritage!",
      help: "I can help with anything on this website:\n• The four Mamandur caves (architecture, pillars, shrines, paint)\n• Pallava rulers and the Kanchipuram timeline\n• Inscriptions in Caves 1 and 2\n• The 360° VR tour, 3D models and the Ganapathi hotspot\n• Passes, subscriptions, payment, login and contact details\nTry: \"Tell me about Cave 3\", \"Take me to the inscriptions\" or the FAQs tab.",
      off: "I can only help with YAAZHAI and its heritage experiences, so I can't answer that one. I can tell you about the Mamandur caves, the Pallavas, the inscriptions, the 360° tour, or passes and subscriptions. For example, try: \"What are the Mamandur caves?\"",
      partial: "I couldn't find that exact detail on the YAAZHAI website. Here is the closest related information:",
      none: "I couldn't find that on the YAAZHAI website. For anything not covered here, you can contact YAAZHAI at +91 9444138282 or yaazhai.in@gmail.com. You can also ask me about the Mamandur caves, the Pallavas, inscriptions, the 360° tour, or passes.",
      vague: "Could you tell me a little more about what you'd like to know? For example, ask about a particular cave, the inscriptions, the Pallava rulers, the VR experience or passes.",
      more: "That's everything I have on this topic from the website. You can ask about a specific part of it, or another topic such as the caves, inscriptions or passes.",
      taNote: ""
    },
    ta: {
      greet: "வணக்கம்! நான் YAAZHAI Intelligence. மாமண்டூர் குகைகள், பல்லவர்கள், கல்வெட்டுகள், கட்டிடக்கலை, 360° அனுபவம், பாஸ் மற்றும் சந்தா, இந்த இணையதளத்தைப் பயன்படுத்துவது பற்றிய உங்கள் கேள்விகளுக்குப் பதிலளிப்பேன். என்ன தெரிந்துகொள்ள விரும்புகிறீர்கள்?",
      thanks: "நன்றி! குகைகள் அல்லது அனுபவம் பற்றி வேறு எதையும் எப்போது வேண்டுமானாலும் கேளுங்கள்.",
      bye: "YAAZHAI-க்கு வந்ததற்கு நன்றி. பாரம்பரியத்தை ரசித்து ஆராயுங்கள்!",
      help: "இந்த இணையதளத்திலுள்ள எதைப் பற்றியும் உதவ முடியும்:\n• நான்கு மாமண்டூர் குகைகள் (கட்டிடக்கலை, தூண்கள், சன்னதிகள், வண்ணம்)\n• பல்லவ மன்னர்கள் மற்றும் காஞ்சிபுரக் காலவரிசை\n• குகை 1, 2-இன் கல்வெட்டுகள்\n• 360° VR சுற்றுப்பயணம், 3D மாதிரிகள், விநாயகர் குறி\n• பாஸ், சந்தா, கட்டணம், உள்நுழைவு, தொடர்பு விவரங்கள்\nஉதாரணம்: \"குகை 3 பற்றி சொல்லுங்கள்\" அல்லது \"VR அனுபவத்தில் எப்படி நுழைவது?\"",
      off: "நான் YAAZHAI மற்றும் அதன் பாரம்பரிய அனுபவங்கள் பற்றி மட்டுமே உதவ முடியும்; அதனால் அந்தக் கேள்விக்குப் பதிலளிக்க இயலாது. மாமண்டூர் குகைகள், பல்லவர்கள், கல்வெட்டுகள், 360° சுற்றுப்பயணம், பாஸ் மற்றும் சந்தா பற்றிக் கேளுங்கள். உதாரணம்: \"மாமண்டூர் குகைகள் என்றால் என்ன?\"",
      partial: "அந்த குறிப்பிட்ட விவரம் YAAZHAI இணையதளத்தில் கிடைக்கவில்லை. நெருங்கிய தொடர்புடைய தகவல் இதோ:",
      none: "அது YAAZHAI இணையதளத்தில் கிடைக்கவில்லை. இங்கு இல்லாதவற்றுக்கு +91 9444138282 அல்லது yaazhai.in@gmail.com-ஐத் தொடர்பு கொள்ளலாம். மாமண்டூர் குகைகள், பல்லவர்கள், கல்வெட்டுகள், 360° சுற்றுப்பயணம் அல்லது பாஸ் பற்றியும் கேட்கலாம்.",
      vague: "நீங்கள் என்ன தெரிந்துகொள்ள விரும்புகிறீர்கள் என்பதை இன்னும் சற்று விளக்க முடியுமா? எடுத்துக்காட்டாக, ஒரு குறிப்பிட்ட குகை, கல்வெட்டுகள், பல்லவ மன்னர்கள், VR அனுபவம் அல்லது பாஸ் பற்றிக் கேளுங்கள்.",
      more: "இணையதளத்தில் இந்தத் தலைப்பு பற்றிய தகவல் இவ்வளவே உள்ளது. இதன் ஒரு குறிப்பிட்ட பகுதி அல்லது குகைகள், கல்வெட்டுகள், பாஸ் போன்ற வேறு தலைப்பைப் பற்றிக் கேளுங்கள்.",
      taNote: "இந்தத் தகவல் இணையதளத்தில் ஆங்கிலத்தில் உள்ளது:\n"
    }
  };

  /* -------------------------------------------------------------- intents */
  function intent(q) {
    var s = q.toLowerCase().trim().replace(/[!.?,]+$/g, '');
    if (/^(hi+|hello+|hey+|hai|hii+|vanakkam|vanakam|namaste|good (morning|afternoon|evening|day)|வணக்கம்|ஹலோ|ஹாய்)(\s+(there|yaazhai( ai)?|bot|sir|madam))?$/.test(s)) return 'greet';
    if (/^(thanks|thank you|thank u|thx|ty|nandri|நன்றி|super|great|nice|ok thanks|okay thanks|got it|ok|okay)(\s|$)/.test(s) && s.split(/\s+/).length <= 5) return 'thanks';
    if (/^(bye|goodbye|see you|good night|போய் வருகிறேன்|பிறகு பார்க்கலாம்)(\s|$)/.test(s)) return 'bye';
    if (/^(help|what can you do|what do you do|how can you help( me)?|what can i ask( you)?|what (can|do) you (know|answer)|who are you|உதவி|நீ என்ன செய்வாய்|என்ன செய்ய முடியும்|என்னென்ன கேட்கலாம்)\??$/.test(s)) return 'help';
    if (GOTO.test(s)) return 'goto';
    if (/^(tell me more|more|more details|go on|continue|and\??|elaborate|explain more|say more|மேலும்|இன்னும் சொல்லுங்கள்|மேலும் சொல்லுங்கள்|தொடருங்கள்)$/.test(s)) return 'more';
    return null;
  }
  var GOTO = /(^|\s)(where (is|are) (the )?[a-z' -]{1,40}(hotspot|information point|info point|card)|find the|locate|take me|bring me|go to|goto|navigate|jump to|open the|open|show me where|where (can|do) i (see|find|watch|read)|link to|direct me|guide me to|அழைத்துச்|அழைத்து செல்|காட்டுங்கள்|காட்டு|திறக்க|எங்கே பார்க்க|எங்கே காணலாம்|செல்ல வேண்டும்)/i;
  var FOLLOW = /^(and|also|what about|how about|why|so|then|its|their|it|that|this|those|these|அதன்|அதைப்|அதற்கு|மேலும்|பிறகு|அப்போ|அப்படியென்றால்)(\s|$)/;

  /* -------------------------------------------------------------- composing */
  function pickSources(units) {
    var seen = Object.create(null), out = [];
    units.forEach(function (u) {
      var title, page;
      if (u.kind === 'faq') { title = u.faq.src[0].title; page = u.faq.src[0].page; }
      else { title = u.title; page = u.page; }
      if (seen[title]) return; seen[title] = 1; out.push({ title: title, page: page, go: u.go || null });
    });
    return out.slice(0, 3);
  }
  function goList(units) {
    var seen = Object.create(null), out = [];
    units.forEach(function (u) { [].concat(u.go || []).forEach(function (g) { if (g && !seen[g]) { seen[g] = 1; out.push(g); } }); });
    return out.slice(0, units.length === 1 ? 4 : 2);
  }
  function composeFromEntry(best, scored, wantTamil, floor) {
    var sameEntry = scored.filter(function (x) { return x.u.kind === 'kb' && x.u.entry === best.u.entry && x.score >= Math.max(floor, best.score * 0.55); });
    sameEntry.sort(function (a, b) { return b.score - a.score; });
    var chosen = sameEntry.slice(0, 3);
    // one complementary sentence from another entry when it is almost as good
    var other = scored.filter(function (x) { return x.u.kind === 'kb' && x.u.entry !== best.u.entry && x.score >= best.score * 0.9 && x.score >= floor; })[0];
    if (other && chosen.length < 4) chosen.push(other);
    var main = chosen.filter(function (x) { return x.u.entry === best.u.entry; }).sort(function (a, b) { return a.u.pos - b.u.pos; });
    chosen = main.concat(chosen.filter(function (x) { return x.u.entry !== best.u.entry; }));
    var text = '', units = [];
    chosen.forEach(function (x) { if (text.length > 650) return; text += (text ? ' ' : '') + x.u.text; units.push(x.u); });
    return { text: text, units: units };
  }


  var HS_GENERIC = { shrine: 1, cave: 1, of: 1, vr: 1, hotspot: 1, tour: 1, '360': 1 };
  function hotspotRoute(tokens, wantTamil, L) {
    var caves = tokens.filter(function (t) { return /^cave\d$/.test(t); });
    var q = uniq(tokens.filter(function (t) { return !/^cave\d$/.test(t) && !HS_GENERIC[t] && t !== 'information' && t !== 'point' && t !== 'hotspot'; }));
    var qAll = uniq(tokens.filter(function (t) { return !/^cave\d$/.test(t) && t !== 'information' && t !== 'point' && t !== 'hotspot' && t !== 'vr' && t !== '360' && t !== 'tour'; }));
    if (!q.length || tokens.length > 4) return null;
    var hits = [];
    Object.keys(NAV.dest).forEach(function (id) {
      if (id.indexOf('hs-') !== 0) return;
      var d = NAV.dest[id], title = new Set(tokenize((d.en || '').split(' — ')[0] + ' ' + (d.k || '').split(' hotspot')[0]));
      if (!qAll.every(function (t) { return title.has(t); })) return;
      if (caves.length && (' ' + d.k + ' ').indexOf(' ' + caves[0] + ' ') < 0) return;
      hits.push(id);
    });
    if (!hits.length || hits.length > 3) return null;
    function unitsFor(id) { return UNITS.filter(function (u) { return u.kind === 'kb' && [].concat(u.go || [])[0] === id && u.ta === wantTamil; }).sort(function (a, b) { return a.pos - b.pos; }); }
    if (hits.length === 1) {
      var us = unitsFor(hits[0]); if (!us.length) us = UNITS.filter(function (u) { return u.kind === 'kb' && [].concat(u.go || [])[0] === hits[0]; }).sort(function (a, b) { return a.pos - b.pos; });
      var text = '', used = [];
      us.forEach(function (u) { if (text.length > 620 || used.length >= 4) return; text += (text ? ' ' : '') + u.text; used.push(u); });
      if (!text) return null;
      var d1 = NAV.dest[hits[0]];
      var cave = (d1.k.match(/cave(\d)/) || [])[1];
      return { answer: (wantTamil && !us.some(function (u) { return u.ta; }) ? L.taNote : '') + text, units: used, go: [hits[0]].concat(used[0] && used[0].go ? [].concat(used[0].go).slice(1, 2) : []) };
    }
    var lines = hits.map(function (id) { var d = NAV.dest[id]; return '• ' + (wantTamil ? d.ta : d.en); });
    var head = wantTamil ? 'பொருந்தும் VR தகவல் புள்ளிகள்:\n' : 'These VR hotspots match:\n';
    var tail = wantTamil ? '\nஒன்றைத் தொட்டால் அந்த இடத்துக்கே அழைத்துச் செல்வேன்.' : '\nTap one to go straight to it.';
    var us2 = []; hits.forEach(function (id) { var u = unitsFor(id)[0] || UNITS.filter(function (x) { return x.kind === 'kb' && [].concat(x.go || [])[0] === id; })[0]; if (u) us2.push(u); });
    return { answer: head + lines.join('\n') + tail, units: us2, go: hits };
  }

  function answerCore(question, opts) {
    opts = opts || {};
    var q = String(question || '').trim();
    var wantTamil = opts.lang === 'ta' ? tamilRatio(q) !== 0 || !/[a-z]{3}/i.test(q) : tamilRatio(q) > 0.3;
    if (tamilRatio(q) > 0.3) wantTamil = true; else if (/[a-z]{3}/i.test(q)) wantTamil = false;
    var L = wantTamil ? T.ta : T.en;
    var it = intent(q);
    if (it === 'greet' || it === 'thanks' || it === 'bye' || it === 'help') return { answer: L[it], sources: [], go: [] };
    if (!BRAIN.ready) return { answer: L.none, sources: [] };

    if (it === 'more') {
      if (!state.lastTokens.length) return { answer: L.vague, sources: [] };
      var mq = queryWeights(state.lastTokens), mt = mq.reduce(function (z, x) { return z + x.w; }, 0) || 1;
      var pool = UNITS.filter(function (u) { return u.kind === 'kb' && !state.usedUnits.has(u); })
        .map(function (u) { return { u: u, score: scoreUnit(u, mq, mt, wantTamil) }; })
        .filter(function (x) { return x.score >= 0.5; })
        .sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
      if (!pool.length) return { answer: L.more, sources: [] };
      pool.sort(function (a, b) { return a.u.entry === b.u.entry ? a.u.pos - b.u.pos : b.score - a.score; });
      var take = pool.map(function (x) { return x.u; }); take.forEach(function (u) { state.usedUnits.add(u); });
      return { answer: (wantTamil && !take.some(function (u) { return u.ta; }) ? L.taNote : '') + take.map(function (u) { return u.text; }).join(' '), sources: pickSources(take), go: goList(take) };
    }

    var tokens = tokenize(q);
    // the section the visitor is looking at ("this cave", "here")
    if (opts.viewing && /\b(this|here|current|above|these)\b|இந்த|இங்கு|இதன்/i.test(q)) tokens = tokens.concat(tokenize(opts.viewing));
    // follow-up questions ("and its shrines?", "what about the pillars?") inherit the previous topic
    var lastCave = state.lastTokens.filter(function (t) { return /^cave\d$/.test(t); });
    var onlyDetail = tokens.length > 0 && tokens.every(function (t) { return DETAIL.has(t); });
    if (FOLLOW.test(q.toLowerCase()) || tokens.length === 0) {
      if (!tokens.some(function (t) { return /^cave\d$/.test(t); })) tokens = tokens.concat(state.lastTokens.slice(0, 4));
    } else if (onlyDetail && lastCave.length && !tokens.some(function (t) { return /^cave\d$/.test(t); })) {
      tokens = tokens.concat(lastCave);
    }
    if (!tokens.length) return { answer: L.vague, sources: [] };

    // cave-specific questions about how a cave was made, or which hotspots a cave has
    var cvTok = tokens.filter(function (x) { return /^cave\d$/.test(x); })[0];
    if (cvTok) {
      var cn = cvTok.slice(4), ql = q.toLowerCase(), pref = null;
      if (/emerge|excavat|carv|how .*(built|made|created|dug)|rock[- ]split|wedge|stages?\b|உருவான|அகழ்வு/.test(ql)) pref = wantTamil ? 'அகழ்வு காட்சி — குகை ' + cn + ': அறிமுகம்' : 'Excavation visualisation — Cave ' + cn + ': how did the cave emerge';
      else if (/hot ?spots?|information points?|info points?|தகவல் புள்ளி/.test(ql)) pref = 'VR hotspots in Cave ' + cn;
      if (pref) {
        var ru = UNITS.filter(function (u) { return u.kind === 'kb' && u.title.indexOf(pref) === 0; }).sort(function (a, b) { return a.pos - b.pos; }).slice(0, 4);
        if (!ru.length && wantTamil) ru = UNITS.filter(function (u) { return u.kind === 'kb' && u.title.indexOf('Excavation visualisation — Cave ' + cn + ': how') === 0; }).slice(0, 4);
        if (ru.length) { state.lastTokens = uniq(tokens).slice(0, 8); state.lastUnits = ru; state.usedUnits = new Set(ru); return { answer: ru.map(function (u) { return u.text; }).join(' '), sources: pickSources(ru), go: goList([ru[0]]) }; }
      }
    }
    // a VR hotspot named by its title ("lotus", "vishnu shrine", "mattavilasa") opens that exact hotspot
    var hsRoute = hotspotRoute(tokens, wantTamil, L);
    if (hsRoute) { state.lastTokens = uniq(tokens).slice(0, 8); state.lastEntry = -1; state.lastUnits = hsRoute.units; state.usedUnits = new Set(hsRoute.units); return { answer: hsRoute.answer, sources: pickSources(hsRoute.units), go: hsRoute.go }; }
    // crisp intents (price, contact, location, ...) go straight to the curated answer
    var hasCave = tokens.some(function (t) { return /^cave\d$/.test(t); });
    var lowerQ = q.toLowerCase();
    for (var fi = 0; fi < FAQS.length; fi++) {
      var f = FAQS[fi];
      if (!f._re || !f._re.length) continue;
      if (hasCave && f.id !== 'fourcaves') continue;
      if (f._re.some(function (r) { return r.test(lowerQ); })) {
        var uf = UNITS.filter(function (u) { return u.kind === 'faq' && u.faq === f; })[0];
        state.lastTokens = uniq(tokens).slice(0, 8); state.lastEntry = -1; state.lastUnits = uf ? [uf] : []; state.usedUnits = new Set(state.lastUnits);
        return { answer: wantTamil ? f.ta : f.en, sources: pickSources(uf ? [uf] : []), go: goList(uf ? [uf] : []) };
      }
    }

    var qw = queryWeights(tokens);
    // names that are not on the website (e.g. "Taj Mahal", "Brihadeeswara") are out of scope
    var properUnknown = qw.some(function (x) { return !x.known; }) && (function () {
      var words = q.split(/\s+/).slice(1);
      return words.some(function (w) { var c = w.replace(/[^\p{L}]/gu, ''); if (!/^\p{Lu}[\p{Ll}]+$/u.test(c)) return false; var tk = tokenize(c)[0]; return tk && !DF[tk] && !fuzzy(tk); });
    })();
    if (properUnknown) { state.lastTokens = []; return { answer: L.off, sources: [] }; }
    if (!qw.some(function (x) { return x.known && DOMAIN.has(x.t); })) { state.lastTokens = []; return { answer: L.off, sources: [] }; }
    var total = qw.reduce(function (s, x) { return s + x.w; }, 0) || 1;
    var scored = UNITS.map(function (u) { return { u: u, score: scoreUnit(u, qw, total, wantTamil) }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score || (a.u.kind === 'faq' && b.u.kind === 'faq' ? b.u.entry - a.u.entry : a.u.entry - b.u.entry) || a.u.pos - b.u.pos; });
    var best = scored[0];
    var knownShare = qw.filter(function (x) { return x.known; }).length / qw.length;
    if (!best || best.score < 0.22 || knownShare === 0) { state.lastTokens = []; return { answer: L.off, sources: [] }; }

    var result;
    if (best.u.kind === 'faq') {
      result = { text: wantTamil ? best.u.faq.ta : best.u.faq.en, units: [best.u] };
    } else {
      result = composeFromEntry(best, scored, wantTamil, 0.22);
      // prefer the curated answer when it covers the question about as well as the best sentence
      var faqBest = scored.filter(function (x) { return x.u.kind === 'faq'; })[0];
      if (faqBest && faqBest.score >= best.score * 0.8) result = { text: wantTamil ? faqBest.u.faq.ta : faqBest.u.faq.en, units: [faqBest.u] };
      else if (wantTamil && !best.u.ta) result.text = L.taNote + result.text;
    }
    var unknownShare = qw.filter(function (x) { return !x.known; }).reduce(function (z, x) { return z + x.w; }, 0) / total;
    if ((best.u.kind === 'kb' && best.score < 0.5) || unknownShare >= 0.3) result.text = L.partial + '\n' + result.text;

    state.lastTokens = uniq(tokens).slice(0, 8);
    state.lastEntry = best.u.kind === 'kb' ? best.u.entry : -1;
    state.lastUnits = result.units;
    state.usedUnits = new Set(result.units);
    return { answer: result.text, sources: pickSources(result.units), go: goList(result.units) };
  }


  // "Take me to ...", "where can I see ..." — add a clear pointer to the exact spot on the website.
  function answer(question, opts) {
    var q = String(question || '').trim();
    var res = answerCore(question, opts);
    if (!res || intent(q) !== 'goto') return res;
    var ta = (opts && opts.lang === 'ta' && !/[a-z]{3}/i.test(q)) || tamilRatio(q) > 0.3;
    var toks = uniq(tokenize(q));
    var best = null, bestCov = 0, bestSize = 1e9;
    if (toks.length) DESTK.forEach(function (d) {
      var hit = toks.filter(function (t) { return d.tokens.has(t); }).length, cov = hit / toks.length;
      if (cov > bestCov || (cov === bestCov && cov > 0 && d.tokens.size < bestSize)) { best = d; bestCov = cov; bestSize = d.tokens.size; }
    });
    var id = best && bestCov >= 0.5 ? best.id : (res.go && res.go[0]);
    if (!id || !NAV.dest[id]) return res;
    var label = NAV.dest[id][ta ? 'ta' : 'en'];
    var lead = ta ? 'சரி — “' + label + '” பகுதிக்குச் செல்ல கீழே உள்ள பொத்தானைத் தொடவும்.' : 'Sure — tap the button below to go to “' + label + '”.';
    var generic = res.answer === T.en.off || res.answer === T.ta.off || res.answer === T.en.none || res.answer === T.ta.none || res.answer === T.en.vague || res.answer === T.ta.vague;
    var others = (res.go || []).filter(function (g) { return g !== id; });
    return { answer: generic ? lead : lead + '\n\n' + res.answer, sources: res.sources, go: [id].concat(others).slice(0, 2) };
  }

  BRAIN.nav = function () { return NAV; };
  BRAIN.init = init;
  BRAIN.answer = answer;
  BRAIN.reset = function () { state = { lastTokens: [], lastEntry: -1, usedUnits: new Set(), lastUnits: [] }; };
  BRAIN._tokenize = tokenize;
  root.YAAZHAI_BRAIN = BRAIN;
  if (typeof module !== 'undefined' && module.exports) module.exports = BRAIN;
})(typeof window !== 'undefined' ? window : globalThis);
