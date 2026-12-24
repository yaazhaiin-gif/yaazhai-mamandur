# New Mamandur VR (replaces the old /vr tour)
- vr/index.htm = VR catalogue (4 caves, site cave photos); vr/tour.html?cave=N&scene=M = tour.
- Same login gate, language button (yaazhai_lang), accessibility widget and YAAZHAI Intelligence as the rest of the site.
- Edit arrows/names: vr/js/data.js (open tour.html?cave=1&scene=2&edit=1 and click the image to read u/d).
- Size ~400 MB: deploy with the Vercel CLI (`vercel --prod`) or Git; not drag-and-drop.

# v15 changes
- Inscription sliders (Cave 1 + Cave 2): animated hand-gesture hint (assets/epigraphy-gesture.css/js). Overlay only; slider logic untouched.
- Mobile only (<=700px): smaller Tamil/English, Accessibility and Hide controls buttons (assets/mobile-compact-controls.css).
- YAAZHAI Intelligence: logo-only launcher; "Ask YAAZHAI" label shows ~20s on load, on hover/focus and while the chat is open.
- VR loading screen (vr/tour.html, vr/index.htm): animated "tap the hotspot" lesson, English/Tamil (vr/js/loader-hint.js, css in vr/css/vr.css).
- Mamandur page: fixed Audio Guide for blind/low-vision visitors, English/Tamil, auto-scrolls while reading (assets/audio-guide.css/js).
