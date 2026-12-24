/* Yaazhai VR - Mamandur tour application */
(function () {
'use strict';
const T = window.TOUR, E = window.YEngine, D2R = Math.PI / 180, TAU = Math.PI * 2;
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const qs = new URLSearchParams(location.search);
const EDIT = qs.has('edit');
const ua = navigator.userAgent;
const IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile|OculusBrowser|Quest/i.test(ua) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
const IS_TOUCH = navigator.maxTouchPoints > 0;

/* ---------- bilingual UI (same switch as the whole website: localStorage "yaazhai_lang") ---------- */
const STR = {
 en:{ctxLost:'Graphics were interrupted. Reload the page to continue.',preparing:'Preparing the tour',loadingFull:'Loading the full-quality panorama',loading16:'Loading the full 16K panorama',
  loadFail:'Could not load this panorama. Check your connection and reload.',noWebgl:'This browser cannot run the 3D viewer. Please try the latest Chrome, Edge, Safari or Firefox.',
  next:'Next: ',back:'Back: ',imageOf:(n,m)=>`image ${n} of ${m}`,panorama:'panorama',panoramas:'panoramas',
  hidden:'Controls hidden. Tap the eye button or press H to bring them back.',gyroOn:'Gyro mode on. Move your phone to look around.',motionDenied:'Motion access was not allowed.',motionNA:'Motion sensors are not available.',noSensor:'No motion sensor data on this device.',
  holdOn:'Hold on, the panorama is still loading.',noHeadset:'No VR headset detected. Open this page in your headset browser, or on a phone and place it in a viewer.',vrFail:'Could not start VR: ',cardboard:'Place your phone in the viewer. Look at an arrow for a moment to move.',
  exitVR:'Exit VR',audio:'AUDIO EXPERIENCE',audioStop:'STOP AUDIO',backTo360:'BACK',infoPoints:'Information points',noInfo:'No information points in this image.',noTamilVoice:'A Tamil voice is not installed on this device, so audio may not play in Tamil.',noSpeech:'Audio is not supported in this browser.',next_img:'Next picture',prev_img:'Previous picture',closeInfo:'Close',qAuto:(q)=>`Auto is using ${q} on this device.`,qUltra:'Sharpest image. Needs a recent computer or graphics card.',qHigh:'Lighter on memory. Best for phones and headsets.',
  title:(c,s)=>`${c}: ${s} | Mamandur Experience`},
 ta:{ctxLost:'வரைகலை இடைநிறுத்தப்பட்டது. தொடர பக்கத்தை மீண்டும் ஏற்றவும்.',preparing:'சுற்றுப்பயணம் தயாராகிறது',loadingFull:'முழுத் தரமுள்ள பனோரமா ஏற்றப்படுகிறது',loading16:'முழு 16K பனோரமா ஏற்றப்படுகிறது',
  loadFail:'இந்த பனோரமாவை ஏற்ற முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் ஏற்றவும்.',noWebgl:'இந்த உலாவியில் 3D காட்சியை இயக்க முடியவில்லை. சமீபத்திய Chrome, Edge, Safari அல்லது Firefox-ஐப் பயன்படுத்தவும்.',
  next:'அடுத்தது: ',back:'முந்தையது: ',imageOf:(n,m)=>`படம் ${n} / ${m}`,panorama:'பனோரமா',panoramas:'பனோரமாக்கள்',
  hidden:'கட்டுப்பாடுகள் மறைக்கப்பட்டன. மீண்டும் காட்ட கண் பொத்தானைத் தொடவும் அல்லது H அழுத்தவும்.',gyroOn:'கைரோ முறை இயக்கத்தில் உள்ளது. சுற்றிப் பார்க்க தொலைபேசியை நகர்த்தவும்.',motionDenied:'இயக்க உணரி அணுகல் அனுமதிக்கப்படவில்லை.',motionNA:'இயக்க உணரிகள் கிடைக்கவில்லை.',noSensor:'இந்தச் சாதனத்தில் இயக்க உணரித் தரவு இல்லை.',
  holdOn:'சற்றுப் பொறுங்கள், பனோரமா இன்னும் ஏற்றப்படுகிறது.',noHeadset:'VR ஹெட்செட் கண்டறியப்படவில்லை. ஹெட்செட் உலாவியில் இந்தப் பக்கத்தைத் திறக்கவும், அல்லது தொலைபேசியை VR பெட்டியில் வைக்கவும்.',vrFail:'VR-ஐத் தொடங்க முடியவில்லை: ',cardboard:'தொலைபேசியை VR பெட்டியில் வைக்கவும். நகர்வதற்கு ஒரு அம்பைச் சற்று நேரம் நோக்கவும்.',
  exitVR:'VR-இலிருந்து வெளியேறு',audio:'ஒலி அனுபவம்',audioStop:'ஒலியை நிறுத்து',backTo360:'திரும்ப',infoPoints:'தகவல் புள்ளிகள்',noInfo:'இந்தப் படத்தில் தகவல் புள்ளிகள் இல்லை.',noTamilVoice:'இந்தச் சாதனத்தில் தமிழ்க் குரல் நிறுவப்படவில்லை; தமிழில் ஒலி இயங்காமல் போகலாம்.',noSpeech:'இந்த உலாவியில் ஒலி வசதி ஆதரிக்கப்படவில்லை.',next_img:'அடுத்த படம்',prev_img:'முந்தைய படம்',closeInfo:'மூடு',qAuto:(q)=>`இந்தச் சாதனத்தில் தானியங்கி முறை ${q} தரத்தைப் பயன்படுத்துகிறது.`,qUltra:'மிகத் தெளிவான படம். புதிய கணினி அல்லது கிராபிக்ஸ் அட்டை தேவை.',qHigh:'நினைவகத்தில் இலகுவானது. தொலைபேசி மற்றும் ஹெட்செட்டுக்குச் சிறந்தது.',
  title:(c,s)=>`${c}: ${s} | மாமண்டூர் அனுபவம்`}
};
const lang = () => { try { return document.body.classList.contains('tamil-mode') || localStorage.getItem('yaazhai_lang') === 'ta' ? 'ta' : 'en'; } catch (e) { return 'en'; } };
const t = (k, ...a) => { const v = (STR[lang()][k] !== undefined ? STR[lang()][k] : STR.en[k]); return typeof v === 'function' ? v(...a) : v; };
const loc = (o) => (o && (o[lang()] || o.en)) || '';
const FONT_TA = '"Noto Sans Tamil","Nirmala UI","Latha",Arial,sans-serif';


/* ---------- settings ---------- */
const settings = Object.assign({ quality: 'auto', autorotate: false, arrows: true, hotspots: true, gyro: false }, (() => { try { return JSON.parse(localStorage.getItem('yaazhai-settings') || '{}'); } catch (e) { return {}; } })());
const saveSettings = () => { try { localStorage.setItem('yaazhai-settings', JSON.stringify(settings)); } catch (e) {} };

/* ---------- loader ---------- */
const loader = $('#loader'), loadBar = $('#loadBar'), loadPct = $('#loadPct'), loadMsg = $('#loadMsg');
let loaderShownAt = performance.now();
function showLoader(msg) { loader.classList.remove('hide'); loader.setAttribute('aria-hidden', 'false'); loadMsg.textContent = msg || ''; setProgress(0); loaderShownAt = performance.now(); }
function setProgress(p) { p = clamp(p, 0, 1); loadBar.style.transform = `scaleX(${p})`; loadPct.textContent = Math.round(p * 100) + '%'; }
async function hideLoader() { const wait = 650 - (performance.now() - loaderShownAt); if (wait > 0) await sleep(wait); loader.classList.add('hide'); loader.setAttribute('aria-hidden', 'true'); }
function toast(msg, ms = 3200) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), ms); }

/* ---------- engine ---------- */
let engine;
try { engine = new E($('#gl'), { camH: T.camH }); }
catch (e) { loadMsg.textContent = t('noWebgl'); loadBar.parentNode.style.display = 'none'; loadPct.style.display = 'none'; throw e; }
$('#gl').addEventListener('webglcontextlost', (e) => { e.preventDefault(); toast(t('ctxLost'), 8000); });

/* ---------- decal textures ---------- */
function canvasTex(w, h, draw, mip = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return engine.textureFrom(c, { mip, premul: true }); }
const CREAM = '#FBF1E9', COPPER = '#BC8C68', BRONZE = '#8E6347', UMBER = '#3A2A20';
const arrowTex = canvasTex(512, 512, (g) => {
  const grd = g.createRadialGradient(256, 256, 150, 256, 256, 256); grd.addColorStop(0, 'rgba(196,136,91,0.55)'); grd.addColorStop(1, 'rgba(196,136,91,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  g.beginPath(); g.arc(256, 256, 196, 0, TAU); g.fillStyle = 'rgba(58,42,32,0.8)'; g.fill();
  g.lineWidth = 10; g.strokeStyle = CREAM; g.stroke();
  g.beginPath(); g.arc(256, 256, 176, 0, TAU); g.lineWidth = 3; g.strokeStyle = COPPER; g.stroke();
  g.lineCap = 'round'; g.lineJoin = 'round';
  [[300, 1], [372, 0.5]].forEach(([y, a]) => { g.beginPath(); g.moveTo(166, y - 30 + 0); g.lineTo(256, y - 118 + 40); g.lineTo(346, y - 30); g.lineWidth = 34; g.strokeStyle = `rgba(251,241,233,${a})`; g.stroke(); });
});
const pulseTex = canvasTex(256, 256, (g) => { g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.lineWidth = 8; g.strokeStyle = COPPER; g.stroke(); });
const reticleTex = canvasTex(128, 128, (g) => { g.beginPath(); g.arc(64, 64, 44, 0, TAU); g.lineWidth = 9; g.strokeStyle = CREAM; g.stroke(); g.beginPath(); g.arc(64, 64, 14, 0, TAU); g.fillStyle = COPPER; g.fill(); });
const makeExitTex = () => canvasTex(256, 256, (g) => {
  g.beginPath(); g.arc(128, 128, 118, 0, TAU); g.fillStyle = 'rgba(59,36,21,0.85)'; g.fill(); g.lineWidth = 7; g.strokeStyle = CREAM; g.stroke();
  g.lineCap = 'round'; g.lineWidth = 16; g.strokeStyle = CREAM; g.beginPath(); g.moveTo(94, 70); g.lineTo(162, 138); g.moveTo(162, 70); g.lineTo(94, 138); g.stroke();
  g.fillStyle = CREAM; g.font = `600 ${lang() === 'ta' ? 24 : 32}px ${FONT_TA}`; g.textAlign = 'center'; g.fillText(t('exitVR'), 128, 195);
});
const glowTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,226,190,.75)'); gr.addColorStop(.45, 'rgba(226,170,120,.28)'); gr.addColorStop(1, 'rgba(226,170,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
const hsRingTex = canvasTex(512, 512, (g) => {
  g.translate(256, 256); g.strokeStyle = 'rgba(251,241,233,.95)'; g.lineCap = 'round';
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, long = i % 6 === 0; g.lineWidth = long ? 7 : 3.5; g.beginPath(); g.moveTo(Math.cos(a) * (long ? 214 : 224), Math.sin(a) * (long ? 214 : 224)); g.lineTo(Math.cos(a) * 240, Math.sin(a) * 240); g.stroke(); }
  g.lineWidth = 3; g.strokeStyle = 'rgba(226,184,149,.9)'; g.beginPath(); g.arc(0, 0, 198, 0, TAU); g.stroke();
  [0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 2; g.fillStyle = '#e2b895'; g.beginPath(); g.arc(Math.cos(a) * 198, Math.sin(a) * 198, 9, 0, TAU); g.fill(); });
});
const hotspotTex = canvasTex(512, 512, (g) => {
  g.translate(256, 256);
  g.shadowColor = 'rgba(40,20,8,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 6; g.beginPath(); g.arc(0, 0, 150, 0, TAU); g.fillStyle = '#8e6347'; g.fill(); g.shadowColor = 'transparent';
  const rim = g.createLinearGradient(-150, -150, 150, 150); rim.addColorStop(0, '#f2d3b4'); rim.addColorStop(.5, '#bc8c68'); rim.addColorStop(1, '#7a5238'); g.beginPath(); g.arc(0, 0, 150, 0, TAU); g.fillStyle = rim; g.fill();
  const disc = g.createRadialGradient(-30, -40, 10, 0, 0, 132); disc.addColorStop(0, '#fffaf4'); disc.addColorStop(.7, '#f6e3d1'); disc.addColorStop(1, '#e6c9ae'); g.beginPath(); g.arc(0, 0, 132, 0, TAU); g.fillStyle = disc; g.fill();
  g.strokeStyle = 'rgba(142,99,71,.55)'; g.lineWidth = 3;
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.beginPath(); g.moveTo(0, -60); g.bezierCurveTo(26, -84, 26, -112, 0, -126); g.bezierCurveTo(-26, -112, -26, -84, 0, -60); g.stroke(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fillStyle = '#8e6347'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#fbf1e9'; g.stroke();
  g.fillStyle = '#fbf1e9'; g.font = 'italic 700 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('i', 0, 6);
});
let plateTex = null;
const plateImg = new Image(); plateImg.src = 'img/nadir-plate.png';
const plateReady = plateImg.decode().then(() => { plateTex = engine.textureFrom(plateImg, { mip: true, premul: true }); });

function plaqueTex(line1, line2) {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = 'rgba(255,242,233,0.94)'; const r = 40; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
    g.lineWidth = 6; g.strokeStyle = COPPER; g.stroke();
    g.textAlign = 'center'; g.fillStyle = UMBER; let fs = lang() === 'ta' ? 70 : 86; g.font = `700 ${fs}px Georgia, ${FONT_TA}`; while (g.measureText(line1).width > w - 90 && fs > 36) { fs -= 4; g.font = `700 ${fs}px Georgia, ${FONT_TA}`; } g.fillText(line1, w / 2, 118);
    g.fillStyle = BRONZE; g.font = `600 44px ${FONT_TA}`; g.fillText(line2, w / 2, 196);
  });
}

/* ---------- state ---------- */
const S = { cave: 0, scene: 0, loading: false, token: 0, userZoom: 1, hoverDecal: null, mode: 'flat', gyro: false, gyroOff: 0, pitchOff: 0, vlon: 0, vpitch: 0, lastInput: performance.now(), prefetch: null, decals: {}, xr: null };
const cave = () => T.caves[S.cave], scene = () => cave().scenes[S.scene];

function pickTier(sc) {
  const mem = navigator.deviceMemory || 8; const auto = (!IS_MOBILE && engine.maxTex >= 8192 && mem >= 4) ? 'ultra' : 'high';
  const q = settings.quality === 'auto' ? auto : settings.quality; return { tier: sc.tiers[q === 'ultra' ? 'ultra' : 'high'], q };
}

/* ---------- decals for the current scene ---------- */
function basis(lonDeg) { const L = lonDeg * D2R; return { f: [Math.sin(L), 0, -Math.cos(L)], r: [Math.cos(L), 0, Math.sin(L)] }; }
function billboard(dir, dist) { const r = [-dir[2], 0, dir[0]], n = Math.hypot(r[0], r[2]) || 1; r[0] /= n; r[2] /= n;
  const f = [r[1] * dir[2] - r[2] * dir[1], r[2] * dir[0] - r[0] * dir[2], r[0] * dir[1] - r[1] * dir[0]]; return { c: [dir[0] * dist, dir[1] * dist, dir[2] * dist], r, f }; }
function buildDecals() {
  const sc = scene(), cv = cave(), H = engine.camH, out = [];
  const hb = basis(sc.heading * 360 - 180);
  S.decals = {};
  if (plateTex) out.push({ tex: plateTex, c: [0, -H, 0], r: hb.r, f: hb.f, sx: 0.88, sy: 0.88, pick: false });
  const mkArrow = (kind, a, target) => {
    if (!a) return; const lon = a.u * 360 - 180, b = basis(lon), c = engine.floorPos(lon, a.d || 3.8);
    const base = { c, r: b.r, f: b.f, sx: 0.5, sy: 0.5 };
    const arrow = Object.assign({ tex: arrowTex, pick: true, pickR: 0.62, kind, lonDeg: lon, label: (kind === 'next' ? t('next') : t('back')) + loc(target.title), target: kind === 'next' ? S.scene + 1 : S.scene - 1, hover: false,
      get visible() { return settings.arrows && S.mode !== 'none'; },
      anim(t, d) { return { s: (1 + 0.05 * Math.sin(t * 2.4)) * (d.hover ? 1.16 : 1), a: d.hover ? 1 : 0.94 }; } }, base);
    const pulse = Object.assign({ tex: pulseTex, pick: false, get visible() { return settings.arrows; },
      anim(t) { const p = (t * 0.7) % 1; return { s: 1.05 + p * 0.75, a: 0.6 * (1 - p) }; } }, base);
    out.push(pulse, arrow); S.decals[kind] = arrow;
  };
  mkArrow('next', sc.arrows.next, cv.scenes[S.scene + 1] || {});
  mkArrow('back', sc.arrows.back, cv.scenes[S.scene - 1] || {});
  // information hotspots (billboards on the sphere)
  const hsl = (window.HOTSPOTS && window.HOTSPOTS[sc.id]) || []; S.hotspots = hsl;
  hsl.forEach((h) => {
    const lon = (h.u * 360 - 180) * D2R, lat = h.p * D2R, dir = [Math.sin(lon) * Math.cos(lat), Math.sin(lat), -Math.cos(lon) * Math.cos(lat)];
    const bb = billboard(dir, 5), tn = (deg) => 5 * Math.tan(deg * D2R), vis = { get visible() { return settings.hotspots && !S.vrCard; } };
    const mk = (tex, deg, extra) => Object.assign({ tex, c: bb.c, r: bb.r, f: bb.f, sx: tn(deg), sy: tn(deg), pick: false }, vis, extra);
    out.push(mk(glowTex, 7.4, { anim(t, d) { return { s: 1 + 0.08 * Math.sin(t * 1.7 + h.p), a: 0.9 }; } }));
    [0, 0.5].forEach((o) => out.push(mk(pulseTex, 3.6, { anim(t) { const p = (t * 0.55 + o + h.u * 2) % 1; return { s: 1 + p * 1.1, a: 0.5 * (1 - p) }; } })));
    out.push(mk(hsRingTex, 4.5, { anim(t) { return { s: 1, a: 0.9, rot: t * 0.35 }; } }));
    out.push(Object.assign(mk(hotspotTex, 3.1, { pick: true, kind: 'hotspot', hotspot: h, dir, cosPick: Math.cos(6.2 * D2R), label: loc(h.title), hover: false,
      anim(t, d) { return { s: (1 + 0.04 * Math.sin(t * 2 + h.p)) * (d.hover ? 1.22 : 1), a: 1 }; } })));
  });
  // VR-only extras
  const fb = basis(sc.heading * 360 - 180), eb = basis(sc.heading * 360), eb2 = basis(sc.heading * 360 - 180 + 180);
  const plaque = { tex: plaqueTex(loc(sc.title), `${loc(cv.name)}, ${t('imageOf', S.scene + 1, cv.scenes.length)}`), c: [fb.f[0] * 1.55, -H, fb.f[2] * 1.55], r: fb.r, f: fb.f, sx: 0.8, sy: 0.2, pick: false, get visible() { return S.mode === 'xr' || S.mode === 'cardboard'; } };
  const ec = [-fb.f[0] * 1.5, -H, -fb.f[2] * 1.5];
  if (S.exitTex) { try { engine.gl.deleteTexture(S.exitTex); } catch (e) {} } S.exitTex = makeExitTex();
  const exit = { tex: S.exitTex, c: ec, r: [-fb.r[0], 0, -fb.r[2]], f: [-fb.f[0], 0, -fb.f[2]], sx: 0.3, sy: 0.3, pick: true, pickR: 0.36, kind: 'exit', label: t('exitVR'), hover: false, get visible() { return S.mode === 'xr' || S.mode === 'cardboard'; }, anim(t, d) { return { s: d.hover ? 1.15 : 1, a: 1 }; } };
  const reticle = { tex: reticleTex, c: [0, -H, -3], r: [1, 0, 0], f: [0, 0, -1], sx: 0.16, sy: 0.16, pick: false, visible: false, kind: 'reticle' };
  if (S.plaque) { try { engine.gl.deleteTexture(S.plaque.tex); } catch (e) {} }
  out.push(plaque, exit, reticle); S.plaque = plaque; S.exit = exit; S.reticle = reticle;
  engine.decals = out; renderInfoMenu();
}

/* ---------- scene navigation ---------- */
function tween(ms, fn) { return new Promise((res) => { const t0 = performance.now(); (function step(now) { const p = clamp((now - t0) / ms, 0, 1); fn(p * p * (3 - 2 * p)); p < 1 ? requestAnimationFrame(step) : res(); })(t0); }); }
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }

async function goScene(idx, opt = {}) {
  const cv = cave(); idx = clamp(idx, 0, cv.scenes.length - 1);
  const first = !engine.tiles, token = ++S.token; S.loading = true; closeVRCard(true); if (hsCur) closeHotspot();
  if (S.prefetch) { S.prefetch.abort(); S.prefetch = null; }
  // arrival direction
  const prev = scene(); S.scene = idx; const sc = scene();
  if (!first) {
    if (opt.fromArrow) { // turn toward the arrow and glide into it
      const target = opt.fromArrow.lonDeg * D2R, startLon = engine.lon, dl = angDiff(startLon, target), z0 = engine.zoom, p0 = engine.pitch;
      await tween(520, (p) => { engine.lon = startLon + dl * p; engine.pitch = p0 * (1 - p) - 0.12 * p; engine.zoom = z0 * (1 + 0.45 * p); engine.fade = Math.max(0, (p - 0.35) / 0.65); });
    } else await tween(380, (p) => { engine.fade = p; });
    engine.fade = 1;
  }
  engine.fade = first ? 0 : 1; updateHUD();
  const { tier, q } = pickTier(sc); S.quality = q;
  showLoader(`${loc(cv.name)}: ${loc(sc.title)}`); $('#loadSub').textContent = q === 'ultra' ? t('loading16') : t('loadingFull');
  try { await engine.loadPano(tier, setProgress); }
  catch (e) { if (e.name === 'AbortError' || token !== S.token) return; loadMsg.textContent = t('loadFail'); console.error(e); S.loading = false; return; }
  if (token !== S.token) return;
  await plateReady; buildDecals();
  // initial heading
  let look = sc.heading * 360 - 180;
  if (opt.fromArrow) { const a = opt.fromArrow.kind === 'next' ? sc.arrows.next || sc.arrows.back : sc.arrows.back || sc.arrows.next; look = (opt.fromArrow.kind === 'back' && sc.arrows.back) ? sc.arrows.back.u * 360 - 180 : sc.heading * 360 - 180; }
  engine.lon = look * D2R; engine.pitch = -0.1; engine.zoom = S.userZoom;
  if (S.gyro) S.gyroOff = engine.lon - (gyroNow() ? gyroNow()[0] : 0);
  if (S.xr) engine.xrPhi = engine.lon - S.xr.gaze;
  setProgress(1); await hideLoader();
  await tween(650, (p) => { engine.fade = 1 - p; }); engine.fade = 0; S.loading = false;
  updateURL(); prefetchNeighbours(token);
}
function goCave(i) { S.cave = clamp(i, 0, T.caves.length - 1); S.userZoom = S.userZoom; return goScene(0); }

async function prefetchNeighbours(token) {
  if (navigator.connection && navigator.connection.saveData) return;
  const ac = new AbortController(); S.prefetch = ac; const cv = cave();
  for (const j of [S.scene + 1, S.scene - 1]) {
    if (j < 0 || j >= cv.scenes.length) continue; const { tier } = pickTier(cv.scenes[j]); const urls = [];
    for (let r = 0; r < tier.rows; r++) for (let c = 0; c < tier.cols; c++) urls.push(`${tier.path}/${r}_${c}.jpg`);
    for (let k = 0; k < urls.length; k += 3) {
      if (ac.signal.aborted || token !== S.token) return;
      try { await Promise.all(urls.slice(k, k + 3).map((u) => fetch(u, { signal: ac.signal, priority: 'low' }).then((r) => r.blob()))); } catch (e) { return; }
    }
  }
}
function updateURL() { try { history.replaceState(null, '', `?cave=${S.cave + 1}&scene=${S.scene + 1}${EDIT ? '&edit=1' : ''}`); } catch (e) {} }

/* ---------- HUD ---------- */
function updateHUD() {
  const cv = cave(), sc = scene();
  $('#caveName').textContent = loc(cv.name); $('#sceneName').textContent = loc(sc.title); $('#counter').textContent = `${S.scene + 1} / ${cv.scenes.length}`;
  document.title = t('title', loc(cv.name), loc(sc.title));
  window.YAAZHAI_VR_CONTEXT = `${cv.name.en} ${sc.title.en} ${cv.name.ta} 360 VR tour`;
  const strip = $('#strip'); strip.innerHTML = '';
  cv.scenes.forEach((s, i) => {
    const b = document.createElement('button'); b.className = 'thumb' + (i === S.scene ? ' on' : ''); b.type = 'button'; b.setAttribute('aria-label', `${loc(s.title)}, ${t('imageOf', i + 1, cv.scenes.length)}`); if (i === S.scene) b.setAttribute('aria-current', 'true');
    b.innerHTML = `<img src="${s.thumb}" alt="" draggable="false"><span></span>`; b.querySelector('span').textContent = loc(s.title);
    b.addEventListener('click', () => { if (i !== S.scene && !S.loading) goScene(i); }); strip.appendChild(b);
  });
  strip.classList.toggle('single', cv.scenes.length === 1);
  renderCaveMenu();
}
const menu = $('#caveMenu');
function renderCaveMenu() { menu.innerHTML = ''; T.caves.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.innerHTML = `<img src="${c.cover}" alt=""><b></b><small></small>`; b.querySelector('b').textContent = loc(c.name); b.querySelector('small').textContent = `${c.scenes.length} ${c.scenes.length === 1 ? t('panorama') : t('panoramas')}`; if (i === S.cave) b.classList.add('on'); b.addEventListener('click', () => { menu.classList.remove('open'); if (i !== S.cave && !S.loading) goCave(i); }); menu.appendChild(b); }); }
renderCaveMenu();
$('#caveBtn').addEventListener('click', () => menu.classList.toggle('open'));
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#caveMenu, #caveBtn')) menu.classList.remove('open'); });

/* ---------- input (drag, pinch, wheel, click) ---------- */
const cv$ = $('#gl'), pointers = new Map(); let drag = null, pinch0 = null;
function setZoom(z) { S.userZoom = clamp(z, 1, 4); engine.zoom = S.userZoom; $('#zoomRange').value = S.userZoom; }
cv$.addEventListener('pointerdown', (e) => {
  cv$.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.lastInput = performance.now(); S.vlon = S.vpitch = 0;
  if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, lx: e.clientX, ly: e.clientY, lt: performance.now() };
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: S.userZoom }; drag = null; }
});
cv$.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) { hoverAt(e.clientX, e.clientY, e); return; }
  p.x = e.clientX; p.y = e.clientY; S.lastInput = performance.now();
  if (pointers.size === 2 && pinch0) { const [a, b] = [...pointers.values()]; setZoom(pinch0.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch0.d); return; }
  if (drag) {
    const dx = e.clientX - drag.lx, dy = e.clientY - drag.ly, now = performance.now(); drag.moved += Math.abs(dx) + Math.abs(dy);
    const per = engine.fovY(cv$.clientWidth / cv$.clientHeight) / cv$.clientHeight;
    const dLon = -dx * per, dPitch = dy * per;
    if (S.gyro) { S.gyroOff += dLon; S.pitchOff += dPitch; } else { engine.lon += dLon; engine.pitch = clamp(engine.pitch + dPitch, -1.48, 1.48); }
    const dt = Math.max(8, now - drag.lt); S.vlon = dLon / dt * 16; S.vpitch = dPitch / dt * 16; drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
  }
});
function endPointer(e) {
  const had = pointers.has(e.pointerId); pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null;
  if (drag && had && pointers.size === 0) {
    const click = drag.moved < 6 && performance.now() - drag.t < 450; if (click) clickAt(e.clientX, e.clientY); else if (performance.now() - drag.lt > 90) S.vlon = S.vpitch = 0; drag = null;
  }
}
cv$.addEventListener('pointerup', endPointer); cv$.addEventListener('pointercancel', endPointer);
cv$.addEventListener('wheel', (e) => { e.preventDefault(); setZoom(S.userZoom * Math.exp(-e.deltaY * 0.0015)); S.lastInput = performance.now(); }, { passive: false });
cv$.addEventListener('contextmenu', (e) => e.preventDefault());
['gesturestart', 'gesturechange'].forEach((n) => cv$.addEventListener(n, (e) => e.preventDefault()));

function pickAt(x, y) { const r = cv$.getBoundingClientRect(), ray = engine.rayFromScreen(x - r.left, y - r.top); return { ray, ...engine.pickDecal(ray.o, ray.d) }; }
const tip = $('#tip');
function hoverAt(x, y) {
  if (S.loading) return; const { decal } = pickAt(x, y);
  if (S.hoverDecal && S.hoverDecal !== decal) S.hoverDecal.hover = false;
  S.hoverDecal = decal; if (decal) decal.hover = true;
  cv$.style.cursor = decal ? 'pointer' : ''; if (decal && decal.label && S.mode === 'flat') { tip.textContent = decal.label; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('show'); } else tip.classList.remove('show');
}
function activate(d) {
  if (!d || S.loading) return;
  if (d.kind !== 'vrback' && d.kind !== 'vraudio' && d.kind !== 'exit' && S.vrCard) return;
  if (d.kind === 'exit') { exitVR(); return; }
  if (d.kind === 'hotspot') { openHotspot(d.hotspot); return; }
  if (d.kind === 'vrback') { closeVRCard(); return; }
  if (d.kind === 'vraudio') { toggleAudio(S.vrCard && S.vrCard.h); return; }
  if (d.kind === 'next' || d.kind === 'back') goScene(d.target, { fromArrow: d });
}
function clickAt(x, y) {
  if (S.loading) return; const { ray, decal } = pickAt(x, y);
  if (EDIT) { const d = ray.d, lon = Math.atan2(d[0], -d[2]), u = lon / TAU + 0.5, pitch = Math.asin(d[1]) / D2R, dist = pitch < -3 ? engine.camH / Math.tan(-pitch * D2R) : 0;
    const msg = `u: ${u.toFixed(3)}   pitch: ${pitch.toFixed(1)}   d: ${dist.toFixed(1)} m`; toast(msg, 9000); console.log(msg); try { navigator.clipboard.writeText(msg); } catch (e) {} }
  if (decal) activate(decal);
}
window.addEventListener('keydown', (e) => {
  if (e.target.matches('input')) return; S.lastInput = performance.now(); const k = e.key, step = 0.06 / engine.zoom;
  if (k === 'ArrowLeft') engine.lon -= step; else if (k === 'ArrowRight') engine.lon += step; else if (k === 'ArrowUp') engine.pitch = clamp(engine.pitch + step, -1.48, 1.48); else if (k === 'ArrowDown') engine.pitch = clamp(engine.pitch - step, -1.48, 1.48);
  else if (k === '+' || k === '=') setZoom(S.userZoom * 1.15); else if (k === '-' || k === '_') setZoom(S.userZoom / 1.15);
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'PageUp' || k === ']') { const d = S.decals.next; if (d) activate(d); } else if (k === 'PageDown' || k === '[') { const d = S.decals.back; if (d) activate(d); }
  else if (k === 'Escape') { if (hsCur) { closeHotspot(); return; } infoMenu.classList.remove('open'); $('#settings').classList.remove('open'); menu.classList.remove('open'); if (S.mode === 'cardboard') exitVR(); }
});

/* ---------- hotspot panel (Yaazhai information cards) ---------- */
const hsO = $('#hsOverlay'); let hsCur = null, hsImgI = 0, hsLast = null;
function hsBodyHTML(h) { const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); let o = '';
  (h.paras || []).forEach((p) => { o += `<p>${esc(loc(p))}</p>`; });
  if (h.bullets) { if (h.bulletsTitle) o += `<p class="hs-btitle">${esc(loc(h.bulletsTitle))}</p>`; o += '<ul>' + h.bullets.map((b) => `<li>${esc(loc(b))}</li>`).join('') + '</ul>'; }
  (h.paras2 || []).forEach((p) => { o += `<p>${esc(loc(p))}</p>`; }); return o; }
function hsRender() {
  if (!hsCur) return; const h = hsCur; $('#hsTitle').textContent = loc(h.title); $('#hsSub').textContent = loc(h.sub); $('#hsBody').innerHTML = hsBodyHTML(h);
  $('#hsCard').style.setProperty('--hsbg', `url(${h.bg})`); $('#hsLang').textContent = lang() === 'ta' ? 'English' : 'தமிழ்';
  const im = h.images[hsImgI]; const img = $('#hsImg'); img.src = im.src; img.alt = loc(im.cap); $('#hsCap').textContent = loc(im.cap);
  const multi = h.images.length > 1; $('#hsPrev').hidden = $('#hsNext').hidden = !multi; $('#hsDots').innerHTML = multi ? h.images.map((_, i) => `<i class="${i === hsImgI ? 'on' : ''}"></i>`).join('') : '';
  $('#hsPrev').setAttribute('aria-label', t('prev_img')); $('#hsNext').setAttribute('aria-label', t('next_img'));
  $('#hsAudioTxt').textContent = speaking ? t('audioStop') : t('audio'); $('#hsBackTxt').textContent = t('backTo360'); $('#hsClose').setAttribute('aria-label', t('closeInfo')); $('#hsBack').setAttribute('aria-label', t('backTo360'));
  hsO.classList.toggle('speaking', speaking);
}
function openHotspot(h) {
  if (S.mode !== 'flat') { openVRCard(h); return; }
  hsCur = h; hsImgI = 0; hsLast = document.activeElement; hsO.hidden = false; document.body.classList.add('hs-open'); hsRender();
  requestAnimationFrame(() => { hsO.classList.add('open'); $('#hsClose').focus(); }); $('#hsBody').scrollTop = 0;
  window.YAAZHAI_VR_CONTEXT = `${cave().name.en} ${scene().title.en} ${h.title.en} ${h.title.ta} ${h.sub.en}`;
}
function closeHotspot() { if (!hsCur) return; stopAudio(); hsO.classList.remove('open'); document.body.classList.remove('hs-open'); setTimeout(() => { hsO.hidden = true; }, 350); hsCur = null; try { hsLast && hsLast.focus(); } catch (e) {} updateHUD(); }
$('#hsClose').addEventListener('click', closeHotspot);
$('#hsLang').addEventListener('click', () => { const b = document.getElementById('languageToggle'); if (b) b.click(); }); $('#hsBack').addEventListener('click', closeHotspot);
hsO.addEventListener('pointerdown', (e) => { if (e.target === hsO) closeHotspot(); });
const hsStep = (d) => { if (!hsCur) return; const n = hsCur.images.length; hsImgI = (hsImgI + d + n) % n; hsRender(); };
$('#hsPrev').addEventListener('click', () => hsStep(-1)); $('#hsNext').addEventListener('click', () => hsStep(1));
$('#hsAudio').addEventListener('click', () => toggleAudio(hsCur));
hsO.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeHotspot(); } else if (e.key === 'ArrowRight') hsStep(1); else if (e.key === 'ArrowLeft') hsStep(-1);
  else if (e.key === 'Tab') { const f = [...hsO.querySelectorAll('button:not([hidden])')]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
/* audio: spoken narration in the chosen language (uses a recorded file if hotspot.audio is provided) */
let speaking = false, curAudio = null;
function hsText(h) { const L = (o) => loc(o); return [L(h.title), L(h.sub)].concat((h.paras || []).map(L), h.bullets ? [h.bulletsTitle ? L(h.bulletsTitle) : ''].concat(h.bullets.map(L)) : [], (h.paras2 || []).map(L)).filter(Boolean).join('. ').replace(/\.\s*\./g, '.'); }
function stopAudio() { speaking = false; try { speechSynthesis.cancel(); } catch (e) {} if (curAudio) { curAudio.pause(); curAudio = null; } hsO.classList.remove('speaking'); if (hsCur) $('#hsAudioTxt').textContent = t('audio'); }
function toggleAudio(h) {
  if (!h) return; if (speaking) { stopAudio(); return; }
  if (h.audio && h.audio[lang()]) { curAudio = new Audio(h.audio[lang()]); curAudio.onended = stopAudio; curAudio.play().catch(() => {}); speaking = true; hsRender(); return; }
  if (!('speechSynthesis' in window)) { toast(t('noSpeech')); return; }
  const ta = lang() === 'ta', voices = speechSynthesis.getVoices(); let v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(ta ? 'ta' : 'en-in')) || voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(ta ? 'ta' : 'en'));
  if (ta && !v) toast(t('noTamilVoice'), 4200);
  const chunks = hsText(h).match(/[^.!?।]+[.!?।]?/g) || []; speechSynthesis.cancel(); speaking = true; hsRender();
  chunks.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c.trim()); u.lang = ta ? 'ta-IN' : 'en-IN'; if (v) u.voice = v; u.rate = 0.95; if (i === chunks.length - 1) u.onend = stopAudio; u.onerror = () => { if (speaking) stopAudio(); }; speechSynthesis.speak(u); });
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();
/* information-points list (keyboard / screen-reader friendly way to open hotspots) */
const infoMenu = $('#infoMenu');
function renderInfoMenu() { const hs = S.hotspots || []; infoMenu.innerHTML = ''; const bi = $('#btnInfo'); bi.style.display = hs.length ? '' : 'none'; $('#infoCount').textContent = hs.length;
  hs.forEach((h) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = loc(h.title); b.addEventListener('click', () => { infoMenu.classList.remove('open'); const lon = h.u * 360 - 180; engine.lon = lon * D2R; engine.pitch = clamp(h.p * D2R, -1.2, 1.2); openHotspot(h); }); infoMenu.appendChild(b); }); }
$('#btnInfo').addEventListener('click', () => infoMenu.classList.toggle('open'));
/* in-headset information card */
function openVRCard(h) {
  closeVRCard(true); const lonD = h.u * 360 - 180, pit = clamp(h.p, -18, 24), lat = pit * D2R, lon = lonD * D2R, dir = [Math.sin(lon) * Math.cos(lat), Math.sin(lat), -Math.cos(lon) * Math.cos(lat)];
  const bb = billboard(dir, 2.6), img = new Image(); img.src = h.images[0].src;
  const draw = () => { const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const g = cv.getContext('2d');
    g.fillStyle = '#fbf1e9'; g.fillRect(0, 0, 1280, 720); g.lineWidth = 10; g.strokeStyle = COPPER; g.strokeRect(5, 5, 1270, 710);
    if (img.naturalWidth) { const w = 380, hh = 640, k = Math.max(w / img.naturalWidth, hh / img.naturalHeight); g.save(); g.beginPath(); g.rect(40, 40, w, hh); g.clip(); g.drawImage(img, 40 + (w - img.naturalWidth * k) / 2, 40 + (hh - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k); g.restore(); }
    const x = 460, wmax = 780; g.textAlign = 'left'; g.fillStyle = BRONZE; let fs = 56; g.font = `700 ${fs}px Georgia, ${FONT_TA}`; const T = loc(h.title).toUpperCase(); while (g.measureText(T).width > wmax && fs > 28) { fs -= 3; g.font = `700 ${fs}px Georgia, ${FONT_TA}`; } g.fillText(T, x, 100);
    g.fillStyle = COPPER; g.font = `500 26px ${FONT_TA}`; g.fillText(loc(h.sub), x, 144, wmax);
    g.fillStyle = '#5a4033'; let size = 25; const words = (h.paras || []).map((p) => loc(p)).join(' ').split(/\s+/);
    const layout = (sz) => { g.font = `400 ${sz}px ${FONT_TA}`; const lines = []; let cur = ''; for (const w of words) { const tst = cur ? cur + ' ' + w : w; if (g.measureText(tst).width > wmax) { lines.push(cur); cur = w; } else cur = tst; } lines.push(cur); return lines; };
    let lines = layout(size); while (lines.length * size * 1.42 > 480 && size > 15) { size -= 1; lines = layout(size); }
    let maxL = Math.floor(480 / (size * 1.42)); if (lines.length > maxL) { lines = lines.slice(0, maxL); lines[maxL - 1] = lines[maxL - 1].replace(/\s*\S*$/, '') + '…'; }
    lines.forEach((l, i) => g.fillText(l, x, 205 + i * size * 1.42)); return cv; };
  const make = () => { const tex = engine.textureFrom(draw(), { mip: true, premul: true }); if (S.vrCard) S.vrCard.cardDecal.tex = tex; };
  const mk = (txt, kind, off) => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = 'rgba(58,42,32,.92)'; const r = 64; g.beginPath(); g.moveTo(r, 0); g.arcTo(512, 0, 512, 128, r); g.arcTo(512, 128, 0, 128, r); g.arcTo(0, 128, 0, 0, r); g.arcTo(0, 0, 512, 0, r); g.fill(); g.lineWidth = 6; g.strokeStyle = COPPER; g.stroke();
    g.fillStyle = CREAM; g.font = `700 ${lang() === 'ta' ? 34 : 38}px ${FONT_TA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68);
    const c = [bb.c[0] + bb.r[0] * off - bb.f[0] * 0.62, bb.c[1] + bb.r[1] * off - bb.f[1] * 0.62, bb.c[2] + bb.r[2] * off - bb.f[2] * 0.62], dd = Math.hypot(...c);
    return { tex: engine.textureFrom(cv, { mip: true, premul: true }), c, r: bb.r, f: bb.f, sx: 0.36, sy: 0.09, pick: true, kind, dir: c.map((v) => v / dd), cosPick: Math.cos(3.2 * D2R), hover: false, label: txt, anim(t, d) { return { s: d.hover ? 1.1 : 1, a: 1 }; } }; };
  const cardDecal = { tex: null, c: bb.c, r: bb.r, f: bb.f, sx: 0.9, sy: 0.506, pick: false };
  const b1 = mk(speaking ? t('audioStop') : t('audio'), 'vraudio', -0.45), b2 = mk(t('backTo360'), 'vrback', 0.45);
  S.vrCard = { h, cardDecal, btns: [b1, b2] }; engine.decals.push(cardDecal, b1, b2); if (img.complete && img.naturalWidth) make(); else img.onload = make; make();
}
function closeVRCard(silent) { if (!S.vrCard) return; stopAudio(); const rm = [S.vrCard.cardDecal].concat(S.vrCard.btns); engine.decals = engine.decals.filter((d) => rm.indexOf(d) < 0); S.vrCard = null; }
/* ---------- dock buttons ---------- */
$('#zoomIn').addEventListener('click', () => setZoom(S.userZoom * 1.3));
$('#zoomOut').addEventListener('click', () => setZoom(S.userZoom / 1.3));
$('#zoomRange').addEventListener('input', (e) => setZoom(+e.target.value));
$('#btnSettings').addEventListener('click', () => $('#settings').classList.toggle('open'));
$('#closeSettings').addEventListener('click', () => $('#settings').classList.remove('open'));
function toggleFull() { const d = document, el = d.documentElement; if (!d.fullscreenElement && !d.webkitFullscreenElement) (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); else (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('#btnFull').style.display = 'none';
$('#btnFull').addEventListener('click', toggleFull);

// settings controls
document.querySelectorAll('#qualitySeg button').forEach((b) => { b.addEventListener('click', () => { settings.quality = b.dataset.q; saveSettings(); syncSettings(); if (!S.loading) goScene(S.scene); }); });
$('#optRotate').addEventListener('change', (e) => { settings.autorotate = e.target.checked; saveSettings(); });
$('#optArrows').addEventListener('change', (e) => { settings.arrows = e.target.checked; saveSettings(); });
$('#optHotspots').addEventListener('change', (e) => { settings.hotspots = e.target.checked; saveSettings(); });
$('#optGyro').addEventListener('change', async (e) => { if (e.target.checked) { const ok = await enableGyro(); e.target.checked = ok; settings.gyro = ok; } else { disableGyro(); settings.gyro = false; } saveSettings(); });
function syncSettings() {
  document.querySelectorAll('#qualitySeg button').forEach((b) => b.classList.toggle('on', b.dataset.q === settings.quality));
  $('#optRotate').checked = settings.autorotate; $('#optArrows').checked = settings.arrows; $('#optHotspots').checked = settings.hotspots; $('#optGyro').checked = S.gyro; $('#btnGyro').classList.toggle('on', S.gyro); $('#btnGyro').setAttribute('aria-pressed', S.gyro);
  $('#qualityNote').textContent = settings.quality === 'auto' ? t('qAuto', S.quality === 'ultra' ? '16K' : '8K') : (settings.quality === 'ultra' ? t('qUltra') : t('qHigh'));
}
if (!IS_TOUCH || typeof DeviceOrientationEvent === 'undefined') $('#gyroRow').style.display = 'none';

/* ---------- hide controls + gyro button ---------- */
function setUI(hidden) { document.body.classList.toggle('ui-hidden', hidden); $('#settings').classList.remove('open'); menu.classList.remove('open'); if (hidden) toast(t('hidden'), 2600); }
$('#btnHide').addEventListener('click', () => setUI(true));
$('#btnShow').addEventListener('click', () => setUI(false));
window.addEventListener('keydown', (e) => { if ((e.key === 'h' || e.key === 'H') && !e.target.matches('input')) setUI(!document.body.classList.contains('ui-hidden')); });
async function toggleGyro() { if (S.gyro) { disableGyro(); settings.gyro = false; } else { const ok = await enableGyro(); settings.gyro = ok; if (ok) toast(t('gyroOn'), 2600); } saveSettings(); syncSettings(); }
$('#btnGyro').addEventListener('click', toggleGyro);
if (!IS_TOUCH || typeof DeviceOrientationEvent === 'undefined') $('#btnGyro').style.display = 'none';

/* ---------- gyro ---------- */
let orient = null;
function onOrient(e) { if (e.alpha == null) return; orient = e; }
async function enableGyro() {
  try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { toast(t('motionDenied')); return false; } } } catch (e) { toast(t('motionNA')); return false; }
  window.addEventListener('deviceorientation', onOrient); S.gyro = true; setTimeout(syncSettings, 0); S.pitchOff = 0;
  await sleep(250); const g = gyroNow(); if (!g) { toast(t('noSensor')); S.gyro = false; window.removeEventListener('deviceorientation', onOrient); return false; }
  S.gyroOff = engine.lon - g[0]; return true;
}
function disableGyro() { S.gyro = false; setTimeout(syncSettings, 0); window.removeEventListener('deviceorientation', onOrient); }
const qmul = (a, b) => [a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1], a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0], a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3], a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]];
function gyroNow() {
  if (!orient) return null; const o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * D2R;
  const x = (orient.beta || 0) * D2R, y = (orient.alpha || 0) * D2R, z = -(orient.gamma || 0) * D2R;
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  let q = [s1*c2*c3 + c1*s2*s3, c1*s2*c3 - s1*c2*s3, c1*c2*s3 - s1*s2*c3, c1*c2*c3 + s1*s2*s3];
  q = qmul(q, [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]); q = qmul(q, [0, 0, Math.sin(-o / 2), Math.cos(-o / 2)]);
  const v = [0, 0, -1], qv = [q[0], q[1], q[2]], t = [2*(qv[1]*v[2] - qv[2]*v[1]), 2*(qv[2]*v[0] - qv[0]*v[2]), 2*(qv[0]*v[1] - qv[1]*v[0])];
  const f = [v[0] + q[3]*t[0] + (qv[1]*t[2] - qv[2]*t[1]), v[1] + q[3]*t[1] + (qv[2]*t[0] - qv[0]*t[2]), v[2] + q[3]*t[2] + (qv[0]*t[1] - qv[1]*t[0])];
  return [Math.atan2(f[0], -f[2]), Math.asin(clamp(f[1], -1, 1))];
}

/* ---------- VR: WebXR (headsets) and cardboard split-screen (phones) ---------- */
let xrSupported = false;
if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((ok) => { xrSupported = ok; $('#btnVR').classList.toggle('ready', ok); }).catch(() => {});
$('#btnVR').addEventListener('click', async () => {
  if (S.loading) { toast(t('holdOn')); return; }
  if (xrSupported) { enterXR(); return; }
  if (IS_MOBILE) { enterCardboard(); return; }
  toast(t('noHeadset'), 5200);
});
async function enterXR() {
  try {
    const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    try { await engine.gl.makeXRCompatible(); } catch (e) {}
    const layer = new XRWebGLLayer(session, engine.gl, { antialias: true, alpha: false }); session.updateRenderState({ baseLayer: layer });
    const ref = await session.requestReferenceSpace('local');
    S.xr = { session, layer, ref, gaze: 0, hover: null, dwell: 0, dwellD: null, lastT: 0 }; S.mode = 'xr'; document.body.classList.add('vr-active');
    engine.xrPhi = engine.lon - 0; // aligned on first frame below
    S.xr.needAlign = true;
    session.addEventListener('end', () => { S.xr = null; S.mode = 'flat'; document.body.classList.remove('vr-active'); engine.xrPhi = 0; engine.decals.forEach((d) => { d.hover = false; }); if (S.reticle) S.reticle.visible = false; requestAnimationFrame(loop); });
    session.addEventListener('select', (ev) => { const hit = xrRayPick(ev.frame, ev.inputSource); if (hit && hit.decal) activate(hit.decal); });
    session.requestAnimationFrame(xrLoop);
  } catch (e) { console.error(e); toast(t('vrFail') + (e.message || e), 5000); }
}
function xrRayPick(frame, src) {
  const X = S.xr; if (!X || !X.head) return null; const pose = frame.getPose(src.targetRaySpace, X.ref); if (!pose) return null;
  const p = pose.transform.position, m = pose.transform.matrix; let o = [p.x - X.head.x, p.y - X.head.y, p.z - X.head.z], d = [-m[8], -m[9], -m[10]];
  const c = Math.cos(-engine.xrPhi), s = Math.sin(-engine.xrPhi), rot = (v) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  o = rot(o); d = rot(d); return engine.pickDecal(o, d);
}
function xrLoop(t, frame) {
  const X = S.xr; if (!X) return; X.session.requestAnimationFrame(xrLoop);
  const vp = frame.getViewerPose(X.ref); if (vp) { X.head = vp.transform.position; const m = vp.transform.matrix; X.gaze = Math.atan2(-m[8], m[10]); if (X.needAlign) { engine.xrPhi = engine.lon - X.gaze; X.needAlign = false; } }
  // controller hover + reticle
  let hover = null, hit = null;
  for (const src of X.session.inputSources) { if (!src.targetRaySpace) continue; const r = xrRayPick(frame, src); if (r && r.hit) { hit = r.hit; hover = r.decal; if (hover) break; } }
  engine.decals.forEach((d) => { if (d.pick) d.hover = d === hover; });
  if (S.reticle) { S.reticle.visible = !!hit; if (hit) { S.reticle.c = hover && hover.dir ? hover.c.map((v) => v * 0.97) : hit; S.reticle.r = hover && hover.dir ? hover.r : [1, 0, 0]; S.reticle.f = hover && hover.dir ? hover.f : [0, 0, -1]; } }
  const nowT = t, dtv = X.lastT ? Math.min(0.1, (nowT - X.lastT) / 1000) : 0; X.lastT = nowT;
  if (hover && hover === X.dwellD && !S.loading) { X.dwell += dtv; if (S.reticle) S.reticle.sx = S.reticle.sy = 0.16 + 0.2 * Math.min(1, X.dwell / 0.9); if (X.dwell > 0.9) { X.dwell = 0; X.dwellD = null; if (S.reticle) S.reticle.sx = S.reticle.sy = 0.16; activate(hover); } }
  else { X.dwellD = hover; X.dwell = 0; if (S.reticle) S.reticle.sx = S.reticle.sy = 0.16; }
  if (!S.loading) engine.renderXR(frame, X.ref, X.layer); else engine.renderXR(frame, X.ref, X.layer);
}
let dwell = { d: null, t: 0 };
async function enterCardboard() {
  const ok = await enableGyro(); if (!ok) return; settings.gyro = true; S.mode = 'cardboard'; document.body.classList.add('vr-active', 'cardboard');
  try { const el = document.documentElement; await (el.requestFullscreen || el.webkitRequestFullscreen || (() => Promise.resolve())).call(el); } catch (e) {}
  try { await screen.orientation.lock('landscape'); } catch (e) {}
  toast(t('cardboard'), 4200);
}
function exitVR() {
  if (S.xr) { S.xr.session.end(); return; }
  if (S.mode === 'cardboard') { S.mode = 'flat'; document.body.classList.remove('vr-active', 'cardboard'); try { screen.orientation.unlock(); } catch (e) {} try { document.exitFullscreen && document.fullscreenElement && document.exitFullscreen(); } catch (e) {} if (S.reticle) S.reticle.visible = false; engine.decals.forEach((d) => { d.hover = false; }); }
}
$('#exitCardboard').addEventListener('click', exitVR);

/* ---------- main loop ---------- */
let lastT = performance.now();
function loop(now) {
  if (S.xr) return; requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const g = S.gyro ? gyroNow() : null;
  if (g && !(drag && pointers.size)) { engine.lon = g[0] + S.gyroOff; engine.pitch = clamp(g[1] + S.pitchOff, -1.48, 1.48); }
  else if (g) { engine.lon = g[0] + S.gyroOff; engine.pitch = clamp(g[1] + S.pitchOff, -1.48, 1.48); }
  else {
    if (!drag && (Math.abs(S.vlon) > 1e-5 || Math.abs(S.vpitch) > 1e-5)) { engine.lon += S.vlon; engine.pitch = clamp(engine.pitch + S.vpitch, -1.48, 1.48); const k = Math.pow(0.92, dt * 60); S.vlon *= k; S.vpitch *= k; }
    if (settings.autorotate && !S.loading && !drag && now - S.lastInput > 2500 && S.mode === 'flat') engine.lon += dt * 0.12;
  }
  if (S.mode === 'cardboard') cardboardGaze(dt);
  engine.renderFlat(S.mode === 'cardboard');
}
function cardboardGaze(dt) {
  if (S.loading) return; const cy = Math.cos(engine.pitch), d = [Math.sin(engine.lon) * cy, Math.sin(engine.pitch), -Math.cos(engine.lon) * cy];
  const { hit, decal } = engine.pickDecal([0, 0, 0], d);
  if (S.reticle) { S.reticle.visible = !!hit; if (hit) S.reticle.c = hit; }
  engine.decals.forEach((x) => { if (x.pick) x.hover = x === decal; });
  if (decal && decal === dwell.d) { dwell.t += dt; if (S.reticle) { const k = dwell.t / 1.0; S.reticle.sx = S.reticle.sy = 0.16 + 0.16 * k; } if (dwell.t > 1.0) { dwell = { d: null, t: 0 }; if (S.reticle) S.reticle.sx = S.reticle.sy = 0.16; activate(decal); } }
  else { dwell = { d: decal, t: 0 }; if (S.reticle) S.reticle.sx = S.reticle.sy = 0.16; }
}
window.addEventListener('resize', () => engine.resize());

/* ---------- language switching ---------- */
function applyI18n() {
  const L = lang(); document.documentElement.lang = L;
  document.querySelectorAll('[data-i]').forEach((el) => { const v = el.dataset[L === 'ta' ? 'ta' : 'en']; if (v) el.textContent = v; });
  document.querySelectorAll('[data-i-label]').forEach((el) => { const v = el.dataset[L === 'ta' ? 'labelTa' : 'labelEn']; if (v) el.setAttribute('aria-label', v); });
  if (!engine.tiles || !engine.tiles.ready) { if (!S.loading) loadMsg.textContent = ''; } updateHUD(); syncSettings();
  if (engine.tiles && engine.tiles.ready) buildDecals();
  if (hsCur) hsRender();
}
['yaazhai-language-change', 'yaazhai:language-changed'].forEach((ev) => window.addEventListener(ev, () => setTimeout(applyI18n, 30)));
new MutationObserver(() => applyI18n()).observe(document.body, { attributes: true, attributeFilter: ['class'] });

window.__tour = { engine, S };
/* lets YAAZHAI Intelligence jump to a hotspot / image in the cave that is already open (no reload) */
window.YAAZHAI_TOUR_OPEN = function (query) {
  try {
    if (S.loading) return false;
    const q = new URLSearchParams(query), id = q.get('hs'); let hs = null, key = null, ci = S.cave;
    if (id && window.HOTSPOTS) Object.keys(window.HOTSPOTS).forEach((k) => { const f = window.HOTSPOTS[k].find((h) => h.id === id); if (f && !hs) { hs = f; key = k; } });
    if (hs) ci = T.caves.findIndex((c) => c.scenes.some((sc) => sc.id === key)); else if (q.get('cave')) ci = (parseInt(q.get('cave'), 10) || 1) - 1;
    if (ci !== S.cave) return false;
    const si = hs ? cave().scenes.findIndex((sc) => sc.id === key) : clamp((parseInt(q.get('scene'), 10) || 1) - 1, 0, cave().scenes.length - 1);
    (async () => { if (si !== S.scene) await goScene(si); if (hs) setTimeout(() => { engine.lon = (hs.u * 360 - 180) * D2R; engine.pitch = clamp(hs.p * D2R, -1.2, 1.2); openHotspot(hs); }, 500); })();
    return true;
  } catch (e) { return false; }
};
/* ---------- boot ---------- */
(async function boot() {
  try { await Promise.race([document.fonts.ready, sleep(1500)]); } catch (e) {}
  let ci = clamp((parseInt(qs.get('cave'), 10) || 1) - 1, 0, T.caves.length - 1);
  // Deep link from YAAZHAI Intelligence: tour.html?hs=<hotspot id> opens that exact information point
  // (the cave and image are worked out from the hotspot itself).
  let hsReq = null, hsReqScene = null;
  const hsId = qs.get('hs');
  if (hsId && window.HOTSPOTS) {
    Object.keys(window.HOTSPOTS).forEach((key) => { const f = window.HOTSPOTS[key].find((h) => h.id === hsId); if (f && !hsReq) { hsReq = f; hsReqScene = key; } });
    if (hsReq) { const cIdx = T.caves.findIndex((c) => c.scenes.some((sc) => sc.id === hsReqScene)); if (cIdx >= 0) ci = cIdx; }
  }
  S.cave = ci;
  let si = clamp((parseInt(qs.get('scene'), 10) || 1) - 1, 0, cave().scenes.length - 1);
  if (hsReq) { const sIdx = cave().scenes.findIndex((sc) => sc.id === hsReqScene); if (sIdx >= 0) si = sIdx; }
  applyI18n(); requestAnimationFrame(loop);
  await goScene(si); syncSettings();
  if (hsReq) setTimeout(() => { try { engine.lon = (hsReq.u * 360 - 180) * D2R; engine.pitch = clamp(hsReq.p * D2R, -1.2, 1.2); openHotspot(hsReq); } catch (e) {} }, 900);
  if (EDIT) toast('Edit mode: click anywhere on the image to read its u / pitch / distance values.', 6000);
  else if (!S.xr && !hsReq) setTimeout(() => { if (!S.loading) { const h = $('#hint'); h.classList.add('show'); setTimeout(() => h.classList.remove('show'), 5200); } }, 900);
})();
})();
