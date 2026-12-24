#!/usr/bin/env python3
"""
YAAZHAI Intelligence - knowledge builder.

Run from the site folder:   python3 tools/build_assistant_knowledge.py

It reads the website itself (pages, the VR hotspot cards in vr/js/hotspots.js, the VR tour
data in vr/js/data.js, the privacy policy, and the text that lives inside the page scripts such as the
"How did Cave 2 emerge?" stages) and rewrites:

    data/yaazhai-knowledge.json   what the assistant knows (every entry carries the exact spot it came from)
    data/yaazhai-nav.json         the "Take me there" destinations (including every VR hotspot)
    data/yaazhai-faq.json         curated short answers for crisp questions
    data/yaazhai-faqs.json        the FAQs tab

Entries made by this script are marked "gen": true and are replaced on every run, so you can re-run
it after editing the website. Hand-written entries (without "gen") are kept as they are.
"""
import json, os, re, html, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
P = lambda *a: os.path.join(ROOT, *a)


def jload(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def jdump(obj, path):
    with open(path, 'w', encoding='utf-8') as f:
        f.write('[\n' if isinstance(obj, list) else '')
        if isinstance(obj, list):
            f.write(',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in obj))
            f.write('\n]\n')
        else:
            f.write(json.dumps(obj, ensure_ascii=False, indent=1))
            f.write('\n')


def ws(s):
    return re.sub(r'\s+', ' ', s or '').strip()


def dot(s):
    s = ws(s)
    return s if (not s or s[-1] in '.!?:”"’)') else s + '.'


def read(rel):
    with open(P(rel), encoding='utf-8', errors='ignore') as f:
        return f.read()


def loc(x, lang):
    if isinstance(x, dict):
        return ws(x.get(lang) or x.get('en') or '')
    return ws(x)


# --------------------------------------------------------------------------- load
KB = jload(P('data/yaazhai-knowledge.json'))
FAQ = jload(P('data/yaazhai-faq.json'))
NAV = jload(P('data/yaazhai-nav.json'))
FAQS = jload(P('data/yaazhai-faqs.json'))
DEST = NAV['dest']

# drop everything this script made before, and the two old hand-made hotspot / build-stage blobs it replaces
KB = [e for e in KB if not e.get('gen') and not e['section'].startswith('VR hotspot:')
      and not e['section'].startswith('How did Cave 1 emerge')]
GEN = []          # new knowledge entries
NEWDEST = {}      # new navigation destinations
NEWFAQ = []       # new curated answers
NEWFAQS = []      # new FAQs-tab questions
FAQGO = {}        # faq id -> destination id(s)


def E(section, text, go=None, source='YAAZHAI Website'):
    e = {'source': source, 'section': ws(section), 'text': ws(text), 'gen': True}
    if go:
        e['go'] = go
    GEN.append(e)
    return e


def D(id_, en, ta, url, gated, k):
    NEWDEST[id_] = {'en': en, 'ta': ta, 'url': url, 'gated': gated, 'k': ws(k)}


# --------------------------------------------------------------------------- 0. text helpers for pages
def page_blocks(rel):
    s = read(rel)
    s = re.sub(r'<(script|style|svg)\b.*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'</(p|li|h[1-6]|div|section|figcaption|td|th|button|a|span|label|summary)>', '\n', s)
    s = re.sub(r'<br\s*/?>', '\n', s)
    t = html.unescape(re.sub(r'<[^>]+>', '', s))
    return [ws(x) for x in t.split('\n') if ws(x)]


_BL = {}


def block(rel, prefix):
    """exact text of the first visible block on a page that starts with `prefix`"""
    if rel not in _BL:
        _BL[rel] = page_blocks(rel)
    for b in _BL[rel]:
        if b.startswith(prefix):
            return b
    print('  ! not found on', rel, ':', prefix[:60])
    return ''


# --------------------------------------------------------------------------- 1. where each hand-made entry lives
RULES = [
    (r'^About YAAZHAI', 'about'),
    (r'Heritage Pass — features|Heritage Subscription and Business|Pass access limits|Pass validity|YAAZHAI access passes', 'passes'),
    (r'Account rules|New heritage sites|Complimentary guided|Priority access|Tour cancellation|How to buy|Intellectual|Historical/educational|Technical requirements|Suspension', 'terms'),
    (r'Contact and pass terms|Contact YAAZHAI', 'contact'),
    (r'team and vision|founder', 'team'),
    (r'Mamandur Caves introduction', 'heritage'),
    (r'Where is Mamandur|Reaching Mamandur', 'where'),
    (r'Two religious layers', 'pallava-context'),
    (r'Pallavas of Kanchi|How the Pallavas|Kanchi as a centre', 'pallava-rulers'),
    (r'Research summary|Mahendra-style and Narasimhavarman', 'architecture'),
    (r'Cave 1 photographs|Cave 1 inscription \(northern', 'inscriptions'),
    (r'Cave 1 — now vs', 'cave1-reconstruction'),
    (r'Cave 1 architecture', 'cave1'),
    (r'Cave 2 — 3D', 'cave2-3d'),
    (r'Cave 2 — paint', 'cave2-reconstruction'),
    (r'Cave 2 — Chola', 'cave2-records'),
    (r'Cave 2', 'cave2'),
    (r'Cave 3 — 3D', 'cave3-3d'),
    (r'Rock faults', 'why-unfinished'),
    (r'Cave 3', 'cave3'),
    (r'Cave 4', 'cave4'),
    (r'Present condition', 'before-vr'),
    (r'Sources and further reading|Reference book|Reference books|Historical source policy', 'sources'),
    (r'Entering the 360° experience|How to use the heritage page', 'enter-vr-info'),
    (r'Account access', 'login'),
    (r'YAAZHAI overview', 'about'),
    (r'How to experience YAAZHAI', 'visitor-experience'),
    (r'Technology and accuracy', 'three-d'),
    (r'^Mamandur Cave 1$', 'cave1'), (r'^Mamandur Cave 2$', 'cave2'), (r'^Mamandur Cave 3$', 'cave3'), (r'^Mamandur Cave 4$', 'cave4'),
    (r'Pallava ruler timeline', 'pallava-rulers'),
    (r'Kanchipuram through the ages', 'kanchi'),
    (r'Cave 1 inscription slider', 'inscriptions'),
    (r'Cave 2 Chola inscription slider', 'cave2-records'),
    (r'3D Experience', ['3d-cave1', 'vr']),
    (r'VR hotspots: how they work', 'vr'),
    (r'Mamandur VR catalogue|VR tour|Ganapathi', 'vr'),
    (r'Dolmen', 'dolmen'),
]
for e in KB:
    e.pop('go', None)
    for pat, go in RULES:
        if re.search(pat, e['section']):
            e['go'] = go
            break

# --------------------------------------------------------------------------- 2. VR: caves, scenes, hotspots
HS = json.loads(read('vr/js/hotspots.js').split('=', 1)[1].strip().rstrip(';'))
TOUR = json.JSONDecoder().raw_decode(read('vr/js/data.js').split('window.TOUR = ', 1)[1])[0]
SCENE = {}
for cv in TOUR['caves']:
    for i, sc in enumerate(cv['scenes'], 1):
        SCENE[sc['id']] = (cv, i, len(cv['scenes']), sc)

HSGO = {'vishnu-shrine': 'cave1', 'mattavilasa': 'pallava-context', 'lotus': 'cave1', 'paintings1': 'cave1-reconstruction',
        'shiva-lingam': 'cave2', 'shiva-dvarapalas': 'cave2', 'vishnu-dvarapalas': 'cave2', 'brahma-dvarapalas': 'cave2',
        'paintings2': 'cave2-reconstruction', 'unfinished3': 'cave3', 'unfinished4': 'cave4'}
HS_ORDER = []     # (id, cave number, title en, title ta)

for key, lst in HS.items():
    cv, k, m, sc = SCENE[key]
    n = cv['id']
    sc_en, sc_ta = sc['title']['en'], sc['title']['ta']
    for h in lst:
        hid = h['id']
        t_en, t_ta = loc(h['title'], 'en'), loc(h['title'], 'ta')
        HS_ORDER.append((hid, n, t_en, t_ta))
        goid = 'hs-' + hid
        words = re.sub(r'[^a-z0-9 ]', ' ', (t_en + ' ' + hid.replace('-', ' ')).lower())
        D(goid, f'{t_en} — Cave {n} VR hotspot', f'{t_ta} — குகை {n} VR தகவல் புள்ளி', f'vr/tour.html?hs={hid}', True,
          f'{words} hotspot hotspots information point info card vr 360 tour cave{n} cave {n} {sc_en.lower()}')

        def body(lang):
            out = []
            sub = loc(h.get('sub', ''), lang)
            if sub:
                out.append(dot(sub))
            for p in h.get('paras', []):
                out.append(dot(loc(p, lang)))
            if h.get('bullets'):
                bt = loc(h.get('bulletsTitle', ''), lang)
                items = '; '.join(loc(b, lang) for b in h['bullets'])
                out.append(dot((bt + ': ' if bt else ('Key points: ' if lang == 'en' else 'முக்கியக் குறிப்புகள்: ')) + items))
            for p in h.get('paras2', []):
                out.append(dot(loc(p, lang)))
            return ' '.join(out)

        lead_en = (f'{t_en} is an information point (hotspot) in the Cave {n} 360° VR tour, on image {k} of {m}, “{sc_en}”. '
                   f'Open it from the “i” marker in the panorama or from the information-points list.')
        E(f'VR hotspot — {t_en} (Cave {n}, {sc_en})', f'{t_en} — {dot(loc(h.get("sub", ""), "en"))} ' + lead_en + ' ' + body('en'), [goid, HSGO.get(hid, 'vr')], 'YAAZHAI 360° VR hotspot')
        lead_ta = f'{t_ta} — குகை {n} 360° VR சுற்றுப்பயணத்தில் {k}/{m} படமான “{sc_ta}” காட்சியிலுள்ள தகவல் புள்ளி (ஹாட்ஸ்பாட்).'
        E(f'VR hotspot — {t_ta} (குகை {n})', f'{t_ta} — {dot(loc(h.get("sub", ""), "ta"))} ' + lead_ta + ' ' + body('ta'), [goid, HSGO.get(hid, 'vr')], 'YAAZHAI 360° VR hotspot')

# scene destinations + scene entries
for cv in TOUR['caves']:
    n = cv['id']
    m = len(cv['scenes'])
    titles_en = ', '.join(s['title']['en'] for s in cv['scenes'])
    titles_ta = ', '.join(s['title']['ta'] for s in cv['scenes'])
    for i, sc in enumerate(cv['scenes'], 1):
        hl = HS.get(sc['id'], [])
        sid = 'vr-' + sc['id']
        D(sid, f'Cave {n} — {sc["title"]["en"]} (VR image {i} of {m})', f'குகை {n} — {sc["title"]["ta"]} (VR படம் {i}/{m})',
          f'vr/tour.html?cave={n}&scene={i}', True, f'cave{n} cave {n} vr 360 panorama scene image {sc["title"]["en"].lower()}')
        hl_en = ('Information points here: ' + '; '.join(loc(h['title'], 'en') for h in hl) + '.') if hl else 'This image has no information points.'
        hl_ta = ('தகவல் புள்ளிகள்: ' + '; '.join(loc(h['title'], 'ta') for h in hl) + '.') if hl else 'இந்தப் படத்தில் தகவல் புள்ளிகள் இல்லை.'
        arr = sc.get('arrows') or {}
        nxt = ''
        if arr.get('next') and i < m:
            nxt = f' A guide arrow on the ground leads on to “{cv["scenes"][i]["title"]["en"]}”.'
        E(f'VR tour — Cave {n}, image {i} of {m}: {sc["title"]["en"]}',
          f'Cave {n} VR tour, image {i} of {m}: “{sc["title"]["en"]}”, a full-resolution 360° panorama. {hl_en}{nxt}',
          [sid] + ['hs-' + h['id'] for h in hl][:3], 'YAAZHAI 360° VR tour')
        E(f'VR சுற்றுப்பயணம் — குகை {n}, படம் {i}/{m}: {sc["title"]["ta"]}',
          f'குகை {n} VR சுற்றுப்பயணம், படம் {i}/{m}: “{sc["title"]["ta"]}”, முழுத் தெளிவுத்திறன் கொண்ட 360° பனோரமா. {hl_ta}',
          [sid] + ['hs-' + h['id'] for h in hl][:3], 'YAAZHAI 360° VR tour')
    hl_all = [h for sc in cv['scenes'] for h in HS.get(sc['id'], [])]
    hs_en = ('Hotspots: ' + '; '.join(loc(h['title'], 'en') for h in hl_all) + '.') if hl_all else 'It has no hotspots.'
    hs_ta = ('தகவல் புள்ளிகள்: ' + '; '.join(loc(h['title'], 'ta') for h in hl_all) + '.') if hl_all else 'இதில் தகவல் புள்ளிகள் இல்லை.'
    D(f'vrcat-{n}', f'Cave {n} in the VR catalogue', f'VR பட்டியலில் குகை {n}', f'vr/index.htm#cave-{n}', True, f'cave{n} cave {n} vr catalogue 360 tour')
    E(f'VR catalogue — Cave {n}',
      f'{loc(cv["blurb"], "en")} The Cave {n} VR tour has {m} panorama{"s" if m != 1 else ""} ({titles_en}). {hs_en}',
      [f'vrcat-{n}', f'vr-cave{n}'] + ['hs-' + h['id'] for h in hl_all][:2], 'YAAZHAI 360° VR catalogue')
    E(f'VR பட்டியல் — குகை {n}',
      f'{loc(cv["blurb"], "ta")} குகை {n} VR சுற்றுப்பயணத்தில் {m} பனோரமா{"க்கள்" if m != 1 else ""} உள்ளன ({titles_ta}). {hs_ta}',
      [f'vrcat-{n}', f'vr-cave{n}'] + ['hs-' + h['id'] for h in hl_all][:2], 'YAAZHAI 360° VR catalogue')
    E(f'VR hotspots in Cave {n}',
      (f'Cave {n} has {len(hl_all)} information point{"s" if len(hl_all) != 1 else ""} (hotspot{"s" if len(hl_all) != 1 else ""}) in its VR tour: '
       + '; '.join(f'{loc(h["title"], "en")} (image {[s["id"] for s in cv["scenes"]].index(next(k for k, v in HS.items() if h in v)) + 1}, “{cv["scenes"][[s["id"] for s in cv["scenes"]].index(next(k for k, v in HS.items() if h in v))]["title"]["en"]}”)' for h in hl_all) + '.')
      if hl_all else f'Cave {n} has no hotspots in its VR tour: it is a single panorama of the façade, with no arrows or cards.',
      ['hs-' + h['id'] for h in hl_all][:4] or [f'vr-cave{n}'], 'YAAZHAI 360° VR hotspots')

# one list of every hotspot
by_cave = {}
for hid, n, t_en, t_ta in HS_ORDER:
    by_cave.setdefault(n, []).append((hid, t_en, t_ta))
all_en = ' '.join(f'Cave {n}: ' + '; '.join(t for _, t, _ in v) + '.' for n, v in sorted(by_cave.items()))
all_ta = ' '.join(f'குகை {n}: ' + '; '.join(t for _, _, t in v) + '.' for n, v in sorted(by_cave.items()))
HS_LIST_EN = (f'The Mamandur VR tour has {len(HS_ORDER)} hotspots (information points). {all_en} Tap the glowing “i” marker in a panorama '
              'to open its card with images, text and an audio experience in English or Tamil, or open the information-points list in the tour.')
HS_LIST_TA = (f'மாமண்டூர் VR சுற்றுப்பயணத்தில் {len(HS_ORDER)} தகவல் புள்ளிகள் (ஹாட்ஸ்பாட்) உள்ளன. {all_ta} பனோரமாவில் ஒளிரும் “i” குறியைத் தொட்டால் '
              'படங்கள், விளக்கம், ஆங்கிலம் அல்லது தமிழ் ஒலி அனுபவத்துடன் அதன் அட்டை திறக்கும்.')

# --------------------------------------------------------------------------- 3. VR how-to
E('VR tour — how to open a hotspot',
  'Look for the glowing “i” markers inside the 360° view. Tap one and its information opens. Press BACK (360° BACK) on the card to return to the panorama. '
  'You can also use the information-points button in the tour to open any hotspot from a list.', 'vr', 'YAAZHAI 360° VR tour')
E('VR tour — controls',
  'Drag to look around, pinch to zoom, or switch on gyro mode to turn with your body. On a computer, drag to look, scroll to zoom, and click the arrows on the ground to move. '
  'Arrow keys also pan, the plus and minus keys zoom, and H hides the controls. In the 3D models, drag to turn and pinch to zoom.', 'vr', 'YAAZHAI 360° VR tour')
E('VR tour — settings',
  'The tour settings let you choose image quality (Auto, 16K or 8K), the zoom level, and switch guide arrows, information points and slow auto-rotate on or off, '
  'or look by moving the phone (gyro). The 8K option is lighter on memory and best for phones and headsets. The language button switches the tour between English and Tamil.',
  'vr', 'YAAZHAI 360° VR tour')
E('VR tour — headset and phone viewer',
  'In a VR headset, open the page in the headset browser. On a phone, you can place it in a viewer: look at an arrow for a moment to move. '
  'If no headset is detected, the page says so and you can keep using it on the phone or computer with drag and gyro.', 'vr', 'YAAZHAI 360° VR tour')
E('3D models and AR — how to use',
  'In the 3D models, drag to turn and pinch or scroll to zoom. “View in AR” places a proportional model of the cave in your own space through your phone camera: '
  'wait for the model to load, allow the AR / Scene Viewer prompt, then move your phone slowly to find the floor and tap to place the model. '
  'AR needs a compatible phone and works best in Chrome on Android over HTTPS.', ['ar', 'ar-info'], 'YAAZHAI 3D and AR')
E('Audio — Listen buttons and the audio guide',
  'Sections of the heritage page have an optional Listen button that reads the section aloud in English or Tamil, using your browser’s speech voice. It works best in Chrome, Edge or Safari, '
  'and a Tamil voice must be installed on the device for Tamil audio. For blind and low-vision visitors, a fixed Audio Guide button reads the whole Mamandur experience aloud, from the top, '
  'and scrolls the page along; press Stop or the Escape key at any time. VR hotspot cards also have an AUDIO EXPERIENCE button.', 'heritage', 'YAAZHAI Website')
E('Accessibility controls',
  'The Accessibility button lets you change text size (Normal, Large, Extra Large, Maximum), page contrast (Normal, High, Extra High) and page brightness (Normal, Brighter, Maximum), '
  'with a Reset button. The controls and the language button can be hidden with Hide controls. The whole website can be switched between English and Tamil.',
  'heritage', 'YAAZHAI Website')
E('Feedback — rate Mamandur',
  'Mamandur is free. After you explore, YAAZHAI asks you to rate the experience and answer whether you would pay for the next experience (yes, maybe or no), with an optional comment on what to improve. '
  'Your answer goes straight to the YAAZHAI team and helps decide what to build next. You need to be signed in to send feedback.', 'feedback', 'YAAZHAI Website')
D('feedback', 'Rate the Mamandur experience', 'மாமண்டூர் அனுபவத்தை மதிப்பிடுங்கள்', 'heritage.html#yaazhaiFeedback', True, 'feedback rate rating review pay survey suggestion')

# --------------------------------------------------------------------------- 4. home page extras
E('How visitors use YAAZHAI — the five steps',
  'Start on your phone: open YAAZHAI in any browser and begin with the heritage story. Choose your pass: two ways to experience the heritage. Read the story of the caves: history, architecture and inscriptions, all in one place. '
  'Turn the cave in 3D: rotate, zoom and explore the cave model. Step inside in VR: look around in 360° on a compatible headset. One heritage, every device: mobile, desktop, VR and AR. '
  'The home page also has a short Visitor Experience video of this journey.', 'visitor-experience')
E('How passes will work — pre-register, QR, pay, activate',
  'Pre-register with your email. When Experience 2 opens, YAAZHAI will message you the official QR and payment instructions. Then pay, and send your payment screenshot for verification. '
  'Your pass is activated after payment confirmation. Pre-registration is not a purchase and carries no payment obligation. Mamandur is free for everyone; passes begin with Experience 2.', 'passes')
E('3D exploration and AR on the home page',
  ' '.join(x for x in [block('index.html', 'Rotate, zoom and inspect'), block('index.html', 'Open the 3D model of Mamandur Cave')] if x), ['three-d', 'ar-info'])

# --------------------------------------------------------------------------- 5. heritage page extras
E('Story opening — you are a stone mason in 630 CE',
  block('heritage.html', 'It is 630 CE') + ' The Mamandur page opens with this short story introduction, which can be skipped, before the history, architecture, inscriptions and caves.', 'heritage')
E('Interactive map of Mamandur and its surroundings',
  block('heritage.html', 'Explore the cave complex') + ' The map marks the Mamandur cave complex (the principal rock-cut cave complex, including Caves 1–4) and Mamandur Lake (the historic water body associated with the cave landscape). '
  'Use the 3D and 2D buttons to tilt the map. Map data © OpenStreetMap contributors, map style © OpenFreeMap.', 'map')
D('map', 'Interactive map of Mamandur', 'மாமண்டூர் ஊடாடும் வரைபடம்', 'heritage.html#yaazhai-mamandur-map-section', True, 'map location interactive lake villages openstreetmap 3d 2d tilt')
E('Kanchipuram timeline — how to read it',
  'The Kanchipuram through the ages map is a simplified orientation map, not a reconstruction of exact historical boundaries. It shows Kanchipuram within southern India, the eastern coast, the Palar and Vegavati rivers and nearby heritage locations. '
  'The timeline is a compact interpretation of P. Perumal’s 2015 thesis; where the thesis notes uncertainty or overlapping control, YAAZHAI keeps that uncertainty visible. '
  'Flag images are shown only where a historical emblem or flag reconstruction is available; several ancient dynasties have no securely attested physical flag, and those images are labelled as modern reconstructions.', 'kanchi')
E('Four stages of Pallava architecture',
  'Stage I, the Mahendra phase: rock-cut temples including Pallavaram, Mamandur, Mahendravadi, Vallam and Thalavanur. Stage II, the Mamallapuram phase: monolithic rathas and mandapas at Mamallapuram. '
  'Stage III, the Rajasimha phase: structural temples including the Kailasanatha temple at Kanchi and the Shore Temple. Stage IV, the Nandivarman phase: later structural temple development described in the source.', 'pallava-rulers')
E('The Pallava flag',
  'The Pallava flag is represented on the website by the lion standard shown in the supplied reference image: a golden lion on a red field with a white triangular fly. It is shown in the Pallava history section.', 'pallava-rulers')
E('Mahendravarman I and music — Mattavilasa Prahasana',
  'Mahendravarman I was also a patron of music and literature: the Pallava history notes that he wanted to achieve in music what had not been achieved before, and records his authorship of the Sanskrit farce Mattavilasa Prahasanam. '
  'The Mattavilasa Prahasana hotspot in the Cave 1 VR tour tells more.', ['hs-mattavilasa', 'pallava-rulers'])
E('Site plan of the four caves',
  'The overall site plan diagram, supplied study material, shows the four rock-cut caves of Mamandur: the first two at Mamandur village and the other two in neighbouring Narasamangalam (Narasapalaiyam), with Mamandur Lake (Chitramegha Tataka) behind them.', 'architecture')
recon1 = ' '.join(x for x in [block('heritage.html', 'Interpretive reconstruction'), block('heritage.html', 'This visualisation is not a claimed'),
                              block('heritage.html', 'Not a real reconstruction'), block('heritage.html', 'Cave 1 focus:'), block('heritage.html', 'Paint traces:')] if x)
E('Cave 1 painted reconstruction — what it is and is not', recon1, 'cave1-reconstruction')
recon2 = ' '.join(x for x in [block('heritage.html', 'Cave 2 focus:'), block('heritage.html', 'Chola period:')] if x)
E('Cave 2 painted reconstruction — what it is and is not', recon2, 'cave2-reconstruction')
for n, go in ((1, 'cave1-3d'), (2, 'cave2-3d'), (3, 'cave3-3d')):
    pass
notes = [b for b in page_blocks('heritage.html') if b.startswith('Research note:')]
for n, (go, b) in enumerate(zip(('cave1-3d', 'cave2-3d', 'cave3-3d'), notes), 1):
    E(f'Cave {n} 3D model — accuracy note', b, go)
E('Cave 2 Chola inscriptions — records, photographs and published numbers',
  'The Cave 2 Chola inscriptions section shows each of the two records with a field photograph, the published archival record (No. 187 for Record 01 and No. 188 for Record 02) and a visitor-friendly English and Tamil explanation. '
  'Slide through both Chola records. Damaged or uncertain characters are not reconstructed.', 'cave2-records')
refs = ' '.join(b for b in page_blocks('heritage.html') if b.startswith('Reference focus'))
E('Research sources — what each book is used for', refs + ' ' + block('heritage.html', 'Source note:'), 'sources')
E('Research sources — how to open the book shelf',
  'The research sources section, “The books behind the experience”, is a concise research shelf for visitors, students and heritage enthusiasts. Open the source library to see the books and inscription volumes, each with a link to a bibliographic record. '
  'These references are bibliographic sources, not a claim that every statement on the website comes from one book.', 'sources')
D('sources', 'Research sources — the books behind the experience', 'ஆய்வு ஆதாரங்கள் — அனுபவத்தின் பின்னுள்ள நூல்கள்', 'heritage.html#yaazhaiSourcesOpen', True, 'sources books bibliography references research library srinivasan beck krishna sastri perumal')
D('dolmen', 'The Dolmen Experience (coming next)', 'டால்மன் அனுபவம் (அடுத்து வருகிறது)', 'index.html#dolmen-soon', False, 'dolmen megalithic next experience coming soon experience 2')
D('cave1-build', 'How did Cave 1 emerge? (excavation visualisation)', 'குகை 1 எவ்வாறு உருவானது? (அகழ்வு காட்சி)', 'heritage.html#cave1BuildLaunch', True, 'cave1 cave 1 emerge excavation build visualisation carved rock stages')
D('cave2-build', 'How did Cave 2 emerge? (excavation visualisation)', 'குகை 2 எவ்வாறு உருவானது? (அகழ்வு காட்சி)', 'heritage.html#cave2BuildLaunch', True, 'cave2 cave 2 emerge excavation build visualisation carved rock stages')
D('cave3-build', 'Cave 3 — the unfinished monument (visualisation)', 'குகை 3 — முடிவடையாத நினைவுச்சின்னம் (காட்சி)', 'heritage.html#cave3BuildLaunch', True, 'cave3 cave 3 unfinished excavation build visualisation stages')

# ---- excavation stage visualisations (the text lives inside page scripts)
SCR = re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>', read('heritage.html'), flags=re.S)


def build_json(marker, scr):
    i = scr.find(marker)
    return json.JSONDecoder().raw_decode(scr[i + len(marker):])[0] if i >= 0 else None


def cave1_build():
    scr = next((s for s in SCR if "getElementById('cave1BuildModal')" in s), None)
    if not scr:
        return None
    src = scr.replace('var T={', 'var T=window.__T={', 1)
    js = ("const vm=require('vm');const px=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':px,apply:()=>px,construct:()=>px});"
          "const win={__T:null,addEventListener(){},setTimeout:()=>0,speechSynthesis:px,localStorage:px,sessionStorage:px,matchMedia:()=>px,getComputedStyle:()=>px};"
          "const ctx={window:win,document:px,navigator:{userAgent:''},console,setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,speechSynthesis:px,SpeechSynthesisUtterance:function(){},localStorage:px,sessionStorage:px,requestAnimationFrame:()=>0,getComputedStyle:()=>px};"
          "ctx.window=Object.assign(win,ctx);vm.createContext(ctx);try{vm.runInContext(process.argv[1],ctx,{timeout:2000})}catch(e){}"
          "process.stdout.write(JSON.stringify(win.__T||null));")
    out = subprocess.run(['node', '-e', js, src], capture_output=True, text=True)
    try:
        return json.loads(out.stdout) if out.stdout else None
    except Exception:
        return None


def add_build(n, data_en, data_ta, go, launch_go):
    if not data_en:
        print('  ! build stages missing for cave', n)
        return
    title = data_en.get('title', f'How Did Cave {n} Emerge?')
    E(f'Excavation visualisation — Cave {n}: how did the cave emerge (rock splitting, wedges, excavation)',
      f'{title} {data_en.get("subtitle", "")} {data_en.get("disclaimer", "")} It is an interactive, narrated visualisation with {len(data_en["stages"])} stages, with Previous and Next buttons, a Voice over button and a Narrated journey (auto-play).',
      launch_go)
    for i, st in enumerate(data_en['stages'], 1):
        parts = [st.get('title', ''), st.get('desc', ''), st.get('note', ''), st.get('voice', '')]
        text = f'Cave {n} excavation visualisation, stage {i} of {len(data_en["stages"])} — {ws(st.get("title", ""))} ({ws(st.get("tag", "")).lower()}). ' + ' '.join(dot(p) for p in parts[1:] if p)
        E(f'Excavation visualisation — Cave {n}, stage {i}: {st.get("title", "")} (how the cave was carved: rock splitting, wedges, excavation)', text, launch_go)
    if data_ta and data_ta.get('stages'):
        E(f'அகழ்வு காட்சி — குகை {n}: அறிமுகம்', f'{data_ta.get("title", "")} {data_ta.get("subtitle", "")} {data_ta.get("disclaimer", "")}', launch_go)
        for i, st in enumerate(data_ta['stages'], 1):
            parts = [st.get('desc', ''), st.get('note', ''), st.get('voice', '')]
            E(f'அகழ்வு காட்சி — குகை {n}, நிலை {i}: {st.get("title", "")}',
              f'குகை {n} அகழ்வு காட்சி, நிலை {i}/{len(data_ta["stages"])} — {ws(st.get("title", ""))}. ' + ' '.join(dot(p) for p in parts if p), launch_go)


T1 = cave1_build()
if T1:
    add_build(1, {**T1['en'], 'title': 'How Did Cave 1 Emerge?'}, T1.get('ta'), 'cave1-build', 'cave1-build')
for n, sel in ((2, 'cave2BuildModal'), (3, 'cave3BuildModal')):
    scr = next((s for s in SCR if f"getElementById('{sel}')" in s), '')
    en = build_json('const EN=', scr)
    ta = build_json('const TA=', scr)
    add_build(n, en, ta, f'cave{n}-build', f'cave{n}-build')

# --------------------------------------------------------------------------- 6. privacy policy and privacy centre
ph = read('privacy.html')
if 'id="s1"' not in ph:
    ph = re.sub(r'<h3>(\d+)\.', lambda m: f'<h3 id="s{m.group(1)}">{m.group(1)}.', ph)
    ph = re.sub(r'<h4>(\d+)\.(\d+)', lambda m: f'<h4 id="s{m.group(1)}-{m.group(2)}">{m.group(1)}.{m.group(2)}', ph)
    with open(P('privacy.html'), 'w', encoding='utf-8') as f:
        f.write(ph)
body = ph.split('</h2>', 1)[1] if '</h2>' in ph else ph
items = re.findall(r'<(h3|h4|p|li)[^>]*>(.*?)</\1>', body, flags=re.S)
secs = []     # [num, title, [chunks]]
cur = None
pending = []


def flush_list():
    global pending
    if pending and cur is not None:
        cur[2].append('; '.join(pending) + '.')
    pending = []


for tag, inner in items:
    t = ws(html.unescape(re.sub(r'<[^>]+>', ' ', inner)))
    if not t:
        continue
    if tag == 'li':
        pending.append(t.rstrip('.;'))
        continue
    flush_list()
    if tag == 'h3':
        m = re.match(r'(\d+)\.\s*(.*)', t)
        cur = [int(m.group(1)), m.group(2), []]
        secs.append(cur)
    elif tag == 'h4':
        cur[2].append(t + '.')
    elif cur is not None:
        if cur[2] and cur[2][-1].endswith(':') is False and cur[2][-1].endswith('may collect:'):
            pass
        cur[2].append(dot(t))
flush_list()
PRIV_TITLES = {}
for num, title, chunks in secs:
    PRIV_TITLES[num] = title
    D(f'privacy-s{num}', f'Privacy Policy — {num}. {title}', f'தனியுரிமைக் கொள்கை — {num}. {title}', f'privacy.html#s{num}', False,
      f'privacy policy data personal {title.lower()} section {num}')
    # merge list sentences that follow a colon into one flowing paragraph, then cut into ~650-character entries
    merged = []
    for c in chunks:
        if merged and merged[-1].endswith(':'):
            merged[-1] = merged[-1] + ' ' + c
        else:
            merged.append(c)
    buf = ''
    part = 1
    for c in merged:
        if buf and len(buf) + len(c) > 700:
            E(f'Privacy Policy {num} — {title} (part {part})', f'Privacy Policy, section {num} ({title}). {buf}', f'privacy-s{num}', 'YAAZHAI Privacy Policy')
            buf, part = '', part + 1
        buf = (buf + ' ' + c).strip()
    if buf:
        E(f'Privacy Policy {num} — {title}' + (f' (part {part})' if part > 1 else ''), f'Privacy Policy, section {num} ({title}). {buf}', f'privacy-s{num}', 'YAAZHAI Privacy Policy')
D('privacy', 'Privacy Policy', 'தனியுரிமைக் கொள்கை', 'privacy.html', False, 'privacy policy data protection dpdp personal information')
D('privacy-children', "Privacy Policy — 11. Children's privacy", 'தனியுரிமைக் கொள்கை — 11. குழந்தைகளின் தனியுரிமை', 'privacy.html#s11', False, 'children child minor parent guardian under 18 privacy dpdp')
D('privacy-centre', 'Privacy Centre (your data, consent, delete account)', 'தனியுரிமை மையம் (உங்கள் தரவு, ஒப்புதல், கணக்கு நீக்கம்)', 'privacy-centre.html', True,
  'privacy centre my data consent delete account download grievance request withdraw')
E('Privacy Centre — what you can do there',
  'The Privacy Centre is your personal page for privacy. It has a button at the top of the home page and on the Mamandur page once you are signed in. There you can view your registered account information, understand what information YAAZHAI stores '
  '(account and registration, technical and website activity, payment and subscription, and communication information), review the policies you agreed to, request a copy of your personal data, withdraw consent, '
  'use the grievance redressal and privacy contact form, and permanently delete your account and personal data. Deleting cannot be undone.', 'privacy-centre')
E('Consent prompt — I Agree / I Do Not Agree',
  'The home page and the sign-in page show a “Privacy & Consent” prompt with I Agree and I Do Not Agree. If you choose not to agree, YAAZHAI cannot create or sign you in to an account or provide the heritage experiences, because it needs to process your account details; '
  'you can still read about YAAZHAI and can change your decision at any time. You can review or withdraw consent from the Privacy Centre or by writing to admin@yaazhai.in. The Terms and Privacy Policy open in a pop-up from the prompt.', ['privacy-centre', 'login'])
E('Delete your account',
  'You can delete your account yourself: sign in, open the Privacy Centre and choose to delete your account. This permanently removes your account and personal data and cannot be undone. '
  'YAAZHAI keeps only a minimal deletion record (the account email address, the account creation date and the deletion date) for administration, security and legal compliance, and may keep some records where the law requires. '
  'You can also ask for erasure by writing to admin@yaazhai.in.', ['privacy-centre', 'privacy-s9'])
E('Grievance Officer and privacy complaints',
  'For privacy questions, data correction, deletion requests, consent withdrawal or complaints, use the online privacy request form in the Privacy Centre, or contact the Grievance Officer at admin@yaazhai.in or mobile +91 9444138282. '
  'YAAZHAI acknowledges and addresses privacy complaints in accordance with applicable laws.', ['privacy-centre', 'privacy-s15'])

# --------------------------------------------------------------------------- 7. curated short answers (FAQ)
def F(id_, k, en, ta, re_, src, go, q=None):
    f = {'id': id_, 'k': k, 'en': en, 'ta': ta, 're': re_, 'src': [{'title': src[0], 'page': src[1]}]}
    if q:
        f['q'] = q
    NEWFAQ.append(f)
    FAQGO[id_] = go


F('delete_account', 'delete remove close erase account data profile privacy centre deletion',
  'You can delete your account yourself: sign in, open the Privacy Centre (the button at the top of the home page and on the Mamandur page) and choose to delete your account. This permanently removes your account and personal data and cannot be undone. YAAZHAI keeps only a minimal deletion record (email address, account creation date and deletion date) for administration, security and legal compliance. You can also request erasure at admin@yaazhai.in.',
  'உங்கள் கணக்கை நீங்களே நீக்கலாம்: உள்நுழைந்து, தனியுரிமை மையத்தை (முகப்புப் பக்கத்தின் மேலுள்ள மற்றும் மாமண்டூர் பக்கத்திலுள்ள பொத்தான்) திறந்து, கணக்கை நீக்கும் வசதியைத் தேர்ந்தெடுக்கவும். இது உங்கள் கணக்கையும் தனிப்பட்ட தரவையும் நிரந்தரமாக நீக்கும்; திரும்பப் பெற முடியாது. நிர்வாகம், பாதுகாப்பு, சட்ட இணக்கத்துக்காக மின்னஞ்சல் முகவரி, கணக்கு உருவாக்கிய தேதி, நீக்கிய தேதி ஆகிய குறைந்தபட்சப் பதிவு மட்டும் YAAZHAI-இல் இருக்கும். admin@yaazhai.in-க்கும் எழுதி நீக்கக் கோரலாம்.',
  [r'\b(delete|remove|close|erase|deactivate|cancel)\b[^.?!]{0,30}\b(account|profile|my data|my information)\b|\baccount (deletion|removal)\b|கணக்கை?\s*(நீக்க|அழி|மூட)|கணக்கு\s*(நீக்க|அழி)'],
  ('Delete your account', 'YAAZHAI Privacy Centre'), ['privacy-centre', 'privacy-s9'])
F('grievance', 'grievance officer complaint privacy contact redressal data protection officer report concern',
  'For privacy complaints and requests, use the online privacy request form in the Privacy Centre, or contact the Grievance Officer at admin@yaazhai.in or mobile +91 9444138282. YAAZHAI acknowledges and addresses privacy-related complaints in accordance with applicable laws.',
  'தனியுரிமை புகார்கள் மற்றும் கோரிக்கைகளுக்குத் தனியுரிமை மையத்திலுள்ள ஆன்லைன் படிவத்தைப் பயன்படுத்தலாம்; அல்லது குறை தீர்க்கும் அலுவலரை admin@yaazhai.in அல்லது +91 9444138282 என்ற கைபேசி எண்ணில் தொடர்பு கொள்ளலாம். தனியுரிமை தொடர்பான புகார்களுக்குப் பொருந்தும் சட்டங்களின்படி YAAZHAI ஒப்புகை அளித்து தீர்வு காணும்.',
  [r'grievance|redressal|data protection officer|privacy (officer|contact|complaint)|complain|குறை\s*தீர்|புகார்'],
  ('Grievance Officer and privacy complaints', 'YAAZHAI Privacy Policy'), ['privacy-centre', 'privacy-s15'])
F('children_privacy', 'children child kids minor parent guardian under 18 age parental consent dpdp',
  "YAAZHAI is intended for a general audience and is not directed at children, and it does not knowingly collect children's personal data. If it learns that a child's data has been collected, it will delete it or obtain verifiable consent from the parent or guardian, as the law requires. Under the DPDP Act 2023 a child is anyone under 18. YAAZHAI does not track or monitor the behaviour of children or direct targeted advertising at them, except where the law permits. Parents and guardians can ask for information, correction or erasure, withdraw consent or raise concerns at admin@yaazhai.in.",
  'YAAZHAI பொது மக்களுக்கான தளம்; குழந்தைகளை மையப்படுத்தியது அல்ல; குழந்தைகளின் தனிப்பட்ட தரவை அறிந்தே சேகரிப்பதில்லை. ஒரு குழந்தையின் தரவு சேகரிக்கப்பட்டது தெரிய வந்தால், அதை நீக்கும் அல்லது சட்டப்படி பெற்றோர்/காப்பாளரின் சரிபார்க்கக்கூடிய ஒப்புதலைப் பெறும். DPDP சட்டம் 2023-இன்படி 18 வயதுக்குட்பட்டவர் குழந்தை. சட்டம் அனுமதிக்கும் இடங்களைத் தவிர, குழந்தைகளைக் கண்காணிப்பதோ இலக்கு விளம்பரம் செய்வதோ இல்லை. பெற்றோர்/காப்பாளர் admin@yaazhai.in-இல் தகவல், திருத்தம், நீக்கம் கோரலாம்; ஒப்புதலைத் திரும்பப் பெறலாம்.',
  [r'\b(child|children|kids?|minors?|parental|parents?|guardians?|under ?18|age limit|age restriction|teen(ager)?s?)\b|குழந்தை|சிறுவர்|பெற்றோர்|காப்பாளர்'],
  ("Privacy Policy 11 — Children's privacy", 'YAAZHAI Privacy Policy'), ['privacy-children'])
F('consent_withdraw', 'withdraw consent revoke change decision agree disagree opt out stop processing',
  'You can withdraw your consent at any time from the Privacy Centre, or by writing to admin@yaazhai.in. Withdrawing consent does not affect processing done before you withdrew, and YAAZHAI will stop the relevant processing unless the law allows or requires it to continue. If you choose “I Do Not Agree” on the consent prompt, you can still read about YAAZHAI, but cannot create or sign in to an account or use the heritage experiences.',
  'தனியுரிமை மையத்திலிருந்து அல்லது admin@yaazhai.in-க்கு எழுதி எப்போது வேண்டுமானாலும் ஒப்புதலைத் திரும்பப் பெறலாம். திரும்பப் பெறும் முன் நடந்த செயலாக்கம் பாதிக்கப்படாது; சட்டம் அனுமதிக்கும் அல்லது கோரும் நிலையைத் தவிர சம்பந்தப்பட்ட செயலாக்கத்தை YAAZHAI நிறுத்தும். ஒப்புதல் அறிவிப்பில் “ஒப்புக்கொள்ளவில்லை” என்றால் YAAZHAI பற்றி படிக்கலாம்; ஆனால் கணக்கு உருவாக்கவோ உள்நுழையவோ அனுபவங்களைப் பயன்படுத்தவோ முடியாது.',
  [r'withdraw[^.?!]{0,30}consent|consent[^.?!]{0,30}(withdraw|change|revoke|remove)|revoke|opt[- ]?out|i do not agree|do not agree|ஒப்புதல'],
  ('Withdrawal of consent', 'YAAZHAI Privacy Policy'), ['privacy-centre', 'privacy-s10'])
F('my_data_copy', 'download copy export access my data information request personal data correction',
  'To get a copy of your personal data, open the Privacy Centre and use the “request a copy of my data” option: it prepares an email to admin@yaazhai.in asking for the data YAAZHAI holds about you. You can also ask for correction of inaccurate information, or raise any request, with the online privacy request form in the Privacy Centre.',
  'உங்கள் தனிப்பட்ட தரவின் நகலைப் பெற, தனியுரிமை மையத்தில் “என் தரவின் நகலைக் கோருக” வசதியைப் பயன்படுத்தவும்; YAAZHAI-இல் உங்களைப் பற்றி உள்ள தரவை admin@yaazhai.in-க்குக் கேட்கும் மின்னஞ்சல் தயாராகும். தவறான தகவலைத் திருத்தக் கோரவும், பிற கோரிக்கைகளுக்கும் தனியுரிமை மையத்திலுள்ள ஆன்லைன் படிவத்தைப் பயன்படுத்தலாம்.',
  [r'\b(download|copy|export|access|see|view)\b[^.?!]{0,25}\b(my|the)?\s*(data|information|details)\b|my data|என் தரவு|தரவின் நகல்'],
  ('Privacy Centre — what you can do there', 'YAAZHAI Privacy Centre'), ['privacy-centre'])
F('privacy_data', 'privacy policy personal data information collect collected store stored what data dpdp protection security shared sell third party supabase',
  'YAAZHAI collects only what it reasonably needs. Account details: name where provided, email, account identification, login records and timestamps. Website activity: IP address where available, browser, device and operating system, pages visited and session duration, and technical errors. Payments (UPI QR with manual verification): selected pass, transaction reference or UPI transaction ID, and payment screenshots you choose to send. Enquiries: your name, email and message. YAAZHAI never asks for UPI PINs or banking passwords, does not sell personal information, and uses Supabase for sign-in and account management. Read the full Privacy Policy or open the Privacy Centre to see and control your data.',
  'தேவையானவற்றை மட்டுமே YAAZHAI சேகரிக்கிறது. கணக்கு விவரங்கள்: பெயர் (வழங்கினால்), மின்னஞ்சல், கணக்கு அடையாளம், உள்நுழைவுப் பதிவுகள், நேரங்கள். இணையதளச் செயல்பாடு: IP முகவரி (கிடைத்தால்), உலாவி, சாதனம், இயக்கமுறைமை, பார்த்த பக்கங்கள், அமர்வு நேரம், தொழில்நுட்பப் பிழைகள். கட்டணம் (UPI QR, கைமுறைச் சரிபார்ப்பு): தேர்ந்த பாஸ், பரிவர்த்தனை எண், நீங்கள் அனுப்பும் ஸ்கிரீன்ஷாட். விசாரணைகள்: பெயர், மின்னஞ்சல், செய்தி. UPI PIN அல்லது வங்கிக் கடவுச்சொல் கேட்கப்படாது; தனிப்பட்ட தகவல் விற்கப்படாது; உள்நுழைவுக்கு Supabase பயன்படுத்தப்படுகிறது. முழுக் கொள்கையைப் படிக்கலாம் அல்லது தனியுரிமை மையத்தைத் திறக்கலாம்.',
  [r'privacy|personal (data|information)|data protection|dpdp|what (data|information)[^.?!]{0,30}(collect|store|keep|hold)|do you (collect|store|keep|sell|share)|தனியுரிமை|தனிப்பட்ட (தரவு|தகவல்)'],
  ('Privacy Policy — what is collected', 'YAAZHAI Privacy Policy'), ['privacy', 'privacy-s2', 'privacy-centre'])
F('tracking_cookies', 'cookies cookie tracking track analytics monitor monitoring activity session sign in why login tracked data usage',
  'YAAZHAI monitors which pages are visited, session length, login and logout activity, general navigation patterns and technical errors, to run and improve the website and keep it secure. Cookies or similar technologies keep you signed in, remember preferences and support functionality; non-essential tracking is subject to consent. You can manage cookies in your browser, though disabling some may affect features. YAAZHAI does not track or monitor children or target them with advertising, and does not sell personal information.',
  'எந்தப் பக்கங்கள் பார்க்கப்படுகின்றன, அமர்வு நேரம், உள்நுழைவு/வெளியேற்றச் செயல்பாடு, பொது வழிசெலுத்தல் முறைகள், தொழில்நுட்பப் பிழைகள் ஆகியவற்றை இணையதளத்தை இயக்கவும் மேம்படுத்தவும் பாதுகாக்கவும் YAAZHAI கண்காணிக்கிறது. குக்கீகள் உங்களை உள்நுழைந்த நிலையில் வைக்கவும் விருப்பங்களை நினைவில் கொள்ளவும் உதவும்; அவசியமற்ற கண்காணிப்புக்கு ஒப்புதல் தேவை. உலாவி அமைப்புகளில் குக்கீகளை நிர்வகிக்கலாம்; சிலவற்றை முடக்கினால் சில வசதிகள் பாதிக்கப்படலாம். குழந்தைகள் கண்காணிக்கப்படுவதில்லை; தனிப்பட்ட தகவல் விற்கப்படுவதில்லை.',
  [r'\bcookies?\b|\btrack(ing|ed)?\b|\banalytics\b|\bmonitor(ing)?\b|local ?storage|குக்கீ|கண்காணி'],
  ('Website monitoring and cookies', 'YAAZHAI Privacy Policy'), ['privacy-s5', 'privacy-s6'])
F('payment_safety', 'payment safe secure security upi pin password screenshot card banking credentials fraud',
  'YAAZHAI never asks for UPI PINs, banking passwords, debit-card PINs or other banking credentials, and you should never share them. Payments are by the official YAAZHAI UPI QR with manual verification: you pay, send your payment screenshot, and the pass is activated after payment confirmation. YAAZHAI may keep the pass you chose, the transaction reference and the screenshot you send, for verification and records. Passes are not on sale yet; they begin with Experience 2 and pre-registration has no payment obligation.',
  'UPI PIN, வங்கிக் கடவுச்சொல், டெபிட் கார்டு PIN போன்ற எந்த வங்கி ரகசியத் தகவலையும் YAAZHAI கேட்காது; அவற்றை ஒருபோதும் பகிர வேண்டாம். கட்டணம் அதிகாரப்பூர்வ YAAZHAI UPI QR மூலம், கைமுறைச் சரிபார்ப்புடன்: பணம் செலுத்தி, ஸ்கிரீன்ஷாட்டை அனுப்பினால், கட்டண உறுதிக்குப் பின் பாஸ் செயல்படுத்தப்படும். சரிபார்ப்பு, பதிவுகளுக்காகத் தேர்ந்த பாஸ், பரிவர்த்தனை எண், ஸ்கிரீன்ஷாட் வைக்கப்படலாம். பாஸ்கள் இன்னும் விற்பனையில் இல்லை; அனுபவம் 2-உடன் தொடங்கும்; முன்பதிவில் கட்டணக் கடமை இல்லை.',
  [r'(safe|secure|security|pin|screenshot|trust|fraud|scam)[^.?!]{0,35}(pay|upi|payment|qr)|(pay|upi|payment|qr)[^.?!]{0,35}(safe|secure|security|pin|screenshot|trust|fraud|scam)|\bupi pin\b|பாதுகாப்பான.{0,15}(கட்டண|பணம்)'],
  ('Payment information and safety', 'YAAZHAI Privacy Policy'), ['passes', 'privacy-s2'])
F('accessibility', 'accessibility accessible blind low vision screen reader text size font contrast brightness audio guide large print disability elderly language tamil',
  'YAAZHAI has an Accessibility button for text size (Normal to Maximum), page contrast (Normal, High, Extra High) and brightness (Normal, Brighter, Maximum), with a Reset button. A fixed Audio Guide reads the whole Mamandur experience aloud for blind and low-vision visitors and scrolls the page along (press Stop or Escape to end). Sections also have optional Listen buttons, VR hotspot cards have an audio experience, and the whole website switches between English and Tamil. A Tamil voice must be installed on your device for Tamil audio.',
  'YAAZHAI-இல் எழுத்து அளவு (இயல்பு முதல் அதிகபட்சம் வரை), பக்க மாறுபாடு (இயல்பு, அதிகம், மிக அதிகம்), பிரகாசம் (இயல்பு, கூடுதல், அதிகபட்சம்) ஆகியவற்றுக்கு அணுகல் பொத்தான் உள்ளது; மீட்டமைப்பு பொத்தானும் உண்டு. பார்வையற்றோர், குறைந்த பார்வையுள்ளோருக்காக மாமண்டூர் அனுபவம் முழுவதையும் வாசித்து, பக்கத்தை நகர்த்தும் ஆடியோ வழிகாட்டி உள்ளது (நிறுத்த Stop அல்லது Escape). பகுதிகளில் விருப்பத்துக்குரிய ‘கேளுங்கள்’ பொத்தான்கள், VR தகவல் அட்டைகளில் ஒலி அனுபவம், ஆங்கிலம்–தமிழ் மாற்றம் ஆகியவையும் உள்ளன. தமிழ் ஒலிக்குச் சாதனத்தில் தமிழ்க் குரல் நிறுவப்பட்டிருக்க வேண்டும்.',
  [r'accessib|blind|low[- ]vision|visually|screen ?reader|text size|font size|bigger text|large text|contrast|brightness|disab|audio guide|elderly|அணுகல்|பார்வையற்ற|எழுத்து அளவு'],
  ('Accessibility controls', 'YAAZHAI Website'), ['heritage'])
F('feedback', 'feedback rate rating review suggestion improve survey would you pay',
  'After exploring Mamandur you can rate the experience, say whether you would pay for the next experience (yes, maybe or no) and add an optional comment. It goes straight to the YAAZHAI team and helps decide what to build next. You need to be signed in to send feedback.',
  'மாமண்டூரை ஆராய்ந்த பின் அனுபவத்தை மதிப்பிடலாம்; அடுத்த அனுபவத்துக்குப் பணம் செலுத்துவீர்களா (ஆம், ஒருவேளை, இல்லை) என்பதைத் தெரிவிக்கலாம்; விருப்பமானால் கருத்தும் எழுதலாம். இது நேரடியாக YAAZHAI குழுவுக்குச் செல்கிறது; அடுத்து என்ன உருவாக்குவது என்பதை முடிவு செய்ய உதவுகிறது. கருத்து அனுப்ப உள்நுழைந்திருக்க வேண்டும்.',
  [r'feedback|\brate\b|rating|review|suggestion|would you pay|கருத்து|மதிப்பீடு'],
  ('Feedback — rate Mamandur', 'YAAZHAI Website'), ['feedback'])

# the existing hotspot answer becomes the complete list, with a button for each hotspot
for f in FAQ:
    if f['id'] == 'vr_hotspots':
        f['en'] = HS_LIST_EN
        f['ta'] = HS_LIST_TA
        f['k'] = 'hotspot hotspots information point info card list all which how many vr tour audio experience narration back 360'
        f['re'] = [r'^(what|which|list|show|tell)?[^.?!]{0,25}\b(hot ?spots?|information points?|info points?|info cards?)\b[^.?!]{0,25}$|தகவல் புள்ளி|ஹாட்ஸ்பாட்']
FAQGO.update({'dolmen': 'dolmen', 'vr_caves': ['vrcat-1', 'vrcat-2', 'vrcat-3', 'vrcat-4'], 'vr_quality': 'vr', 'vr_controls': 'vr', 'vr_headset': 'vr', 'vr_access': 'vr', 'vr_3d': ['3d-cave1', '3d-shiva', '3d-brahma', '3d-vishnu'], 'vr_ar': 'ar'})
FAQGO['vr_hotspots'] = ['hs-' + x[0] for x in HS_ORDER][:4]

# privacy questions must be tried before the generic sign-in answer
ids_new = {f['id'] for f in NEWFAQ}
FAQ = [f for f in FAQ if f['id'] not in ids_new]
FAQ = NEWFAQ + FAQ

# --------------------------------------------------------------------------- 8. FAQs tab and Explore tab
def Q(cat_en, cat_ta, q_en, q_ta, go=None):
    x = {'cat': {'en': cat_en, 'ta': cat_ta}, 'q': {'en': q_en, 'ta': q_ta}}
    if go:
        x['go'] = go
    NEWFAQS.append(x)


Q('VR hotspots', 'VR தகவல் புள்ளிகள்', 'What hotspots are in the VR tour?', 'VR சுற்றுப்பயணத்தில் என்னென்ன தகவல் புள்ளிகள் உள்ளன?', 'vr')
for hid, n, t_en, t_ta in HS_ORDER:
    Q('VR hotspots', 'VR தகவல் புள்ளிகள்', f'Tell me about “{t_en}” (Cave {n} hotspot)', f'“{t_ta}” பற்றிச் சொல்லுங்கள் (குகை {n})', 'hs-' + hid)
Q('Privacy & your data', 'தனியுரிமை மற்றும் உங்கள் தரவு', 'What personal data does YAAZHAI collect?', 'YAAZHAI என்ன தனிப்பட்ட தரவைச் சேகரிக்கிறது?', 'privacy-s2')
Q('Privacy & your data', 'தனியுரிமை மற்றும் உங்கள் தரவு', 'How do I delete my account?', 'என் கணக்கை எப்படி நீக்குவது?', 'privacy-centre')
Q('Privacy & your data', 'தனியுரிமை மற்றும் உங்கள் தரவு', 'Is YAAZHAI safe for children?', 'YAAZHAI குழந்தைகளுக்குப் பாதுகாப்பானதா?', 'privacy-children')
Q('Privacy & your data', 'தனியுரிமை மற்றும் உங்கள் தரவு', 'How can I withdraw my consent?', 'என் ஒப்புதலை எப்படித் திரும்பப் பெறுவது?', 'privacy-centre')
Q('Privacy & your data', 'தனியுரிமை மற்றும் உங்கள் தரவு', 'Who do I contact for a privacy complaint?', 'தனியுரிமைப் புகாருக்கு யாரைத் தொடர்பு கொள்வது?', 'privacy-s15')
Q('Using the experience', 'அனுபவத்தைப் பயன்படுத்துதல்', 'What accessibility options are there?', 'என்னென்ன அணுகல் வசதிகள் உள்ளன?', 'heritage')
Q('The Mamandur caves', 'மாமண்டூர் குகைகள்', 'How did Cave 2 emerge from the rock?', 'குகை 2 பாறையிலிருந்து எவ்வாறு உருவானது?', 'cave2-build')
Q('The Mamandur caves', 'மாமண்டூர் குகைகள்', 'Why is Cave 3 unfinished?', 'குகை 3 ஏன் முடிவடையாமல் உள்ளது?', 'why-unfinished')
FAQS = [x for x in FAQS if not x.get('gen')]
for x in NEWFAQS:
    x['gen'] = True
FAQS = FAQS + NEWFAQS

NAVOUT = NAV
for k in list(NAVOUT['dest']):
    if k in NEWDEST:
        del NAVOUT['dest'][k]
NAVOUT['dest'].update(NEWDEST)
NAVOUT['faq'].update(FAQGO)
NAVOUT['explore'] = [g for g in NAVOUT['explore'] if not g.get('gen')]
NAVOUT['explore'].insert(4, {'g': {'en': 'VR hotspots', 'ta': 'VR தகவல் புள்ளிகள்'}, 'items': ['hs-' + x[0] for x in HS_ORDER], 'gen': True})
NAVOUT['explore'].append({'g': {'en': 'Privacy & data', 'ta': 'தனியுரிமை மற்றும் தரவு'}, 'items': ['privacy-centre', 'privacy', 'privacy-children'], 'gen': True})

# --------------------------------------------------------------------------- 9. write
OUT = KB + GEN
jdump(OUT, P('data/yaazhai-knowledge.json'))
jdump(FAQ, P('data/yaazhai-faq.json'))
jdump(FAQS, P('data/yaazhai-faqs.json'))
jdump(NAVOUT, P('data/yaazhai-nav.json'))
print(f'knowledge entries: {len(KB)} hand-made + {len(GEN)} generated = {len(OUT)}')
print(f'destinations: {len(NAVOUT["dest"])}  curated answers: {len(FAQ)}  FAQ-tab questions: {len(FAQS)}')
missing = [e['section'] for e in OUT if not e.get('go')]
print('entries with no destination:', len(missing))
for s in missing[:20]:
    print('   -', s)
bad = []
for e in OUT:
    for g in ([e.get('go')] if isinstance(e.get('go'), str) else (e.get('go') or [])):
        if g not in NAVOUT['dest']:
            bad.append((e['section'], g))
print('unknown destinations:', bad[:10])
