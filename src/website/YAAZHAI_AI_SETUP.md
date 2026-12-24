# YAAZHAI Intelligence — self-contained assistant

The assistant runs **entirely inside the visitor's browser**: no server function, no API key, no OpenAI account.
Deploy the website to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages…) and it works.

## What visitors get
- **Chat** — ask anything about the website; answers come only from the site's own content (English or Tamil).
- **Take me there** buttons and **clickable Website references** under every answer. They jump to the exact section.
  If the visitor is not signed in, the assistant first sends them to the sign-in page, and right after sign-in they land
  on the section they asked for (`login.html?next=…`).
- **FAQs tab** — a list of questions (searchable). Tapping one asks it in the chat and shows the answer + link.
- **Explore tab** — quick-link tiles (Mamandur, caves, Pallava rulers, 3D models, VR, passes, contact…).

## Files
- `assets/yaazhai-ai.js` / `assets/yaazhai-ai.css` — the chat window.
- `assets/yaazhai-brain.js` — the answer engine.
- `assets/ai/` — the YAAZHAI Intelligence logo files (emblem, light emblem for the launcher, full lockup).
- `data/yaazhai-knowledge.json` — website text the assistant answers from.
- `data/yaazhai-faq.json` — curated English + Tamil answers for common questions (used by the engine).
- `data/yaazhai-faqs.json` — **the list shown in the FAQs tab (edit this to change the FAQs).**
- `data/yaazhai-nav.json` — where every topic lives on the website (destinations, quick links, which pages need sign-in).

## Editing the FAQs tab (`data/yaazhai-faqs.json`)
Each entry:
```
{ "cat": { "en": "The Mamandur caves", "ta": "மாமண்டூர் குகைகள்" },
  "q":   { "en": "Tell me about Cave 3", "ta": "குகை 3 பற்றி சொல்லுங்கள்" },
  "a":   { "en": "optional fixed answer", "ta": "optional" },
  "go":  "cave3" }
```
- Only `q` is required. If `a` is left out, the assistant answers from the website content.
- `go` (optional) forces the "Take me there" button to a destination id from `yaazhai-nav.json`.
- Questions with the same `cat` are grouped together; order in the file = order on screen.

## Linking to new places (`data/yaazhai-nav.json`)
- `dest` — each destination: labels (en/ta), `url` (page + #section id), `gated` (true = sign-in required), `k` keywords.
- `rules` — which knowledge sections point to which destination.  `faq` — which curated answer points to which destination.
- `explore` — the groups of quick-link tiles.
Section ids on the pages: `heritage.html#cave2`, `#cave3`, `#cave4`, `#cave2-records`, `#why-unfinished`, `#before-vr`, `#enter-vr`, etc.
(Anchors were added to `heritage.html`; they change nothing visually.)

## After editing
Redeploy. If visitors still see old content, raise the `?v=` number on the `yaazhai-ai.js` / `yaazhai-ai.css` tags in the four HTML files.

`optional-server-version/` holds an older OpenAI-powered server version. It is not used and can be deleted.

## Brand logos (assets/ai/)
`yaazhai-publication-logo.png` (header, footer, sign-in) · `yaazhai-intelligence-logo.png` / `-emblem*.png` (assistant) ·
`yaazhai-vr-logo.png` (+ `-light` for dark bands) · `yaazhai-ar-logo.png` · `yaazhai-3d-logo.png` · `yaazhai-mamandur-logo.png`.
All are transparent PNGs in your bronze colour, so they sit on the site's cream background without a box.

## Landing page media
- Pass cards: assets/passes/ (shown above each pass in the Passes section).
- Visitor Experience video: assets/video/ (home page section #visitor-experience; poster frame included).
