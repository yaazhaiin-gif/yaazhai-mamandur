/* YAAZHAI 3D Experience - dependency-free WebGL2 viewer for photogrammetry models */
(function () {
'use strict';
const MODELS = window.MODELS, GROUPS = window.MODEL_GROUPS;
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const qs = new URLSearchParams(location.search);
const THUMB = qs.has('thumb');
if (THUMB) document.body.classList.add('thumb-mode');

/* ---------- language (same switch as the whole site) ---------- */
const STR = {
  en: { loading: 'Loading the 3D model', texture: 'Loading the full-resolution texture', fail: 'Could not load this model. Check your connection and reload.', nogl: 'This browser cannot run the 3D viewer. Please try the latest Chrome, Edge, Safari or Firefox.',
    hidden: 'Controls hidden. Tap the eye button or press H to bring them back.', spinOn: 'Auto-rotate on', spinOff: 'Auto-rotate off', of: (n, m) => `${n} of ${m}`, title: (n) => `${n} | YAAZHAI 3D Experience`,
    tris: (n) => `${n.toLocaleString('en-IN')} triangles` },
  ta: { loading: '3D மாதிரி ஏற்றப்படுகிறது', texture: 'முழுத் தெளிவுத்திறன் மேற்பரப்புப் படம் ஏற்றப்படுகிறது', fail: 'இந்த மாதிரியை ஏற்ற முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் ஏற்றவும்.', nogl: 'இந்த உலாவியில் 3D காட்சியை இயக்க முடியவில்லை. சமீபத்திய Chrome, Edge, Safari அல்லது Firefox-ஐப் பயன்படுத்தவும்.',
    hidden: 'கட்டுப்பாடுகள் மறைக்கப்பட்டன. மீண்டும் காட்ட கண் பொத்தானைத் தொடவும் அல்லது H அழுத்தவும்.', spinOn: 'தானியங்கிச் சுழற்சி இயக்கத்தில்', spinOff: 'தானியங்கிச் சுழற்சி நிறுத்தப்பட்டது', of: (n, m) => `${m}-இல் ${n}`, title: (n) => `${n} | YAAZHAI 3D அனுபவம்`,
    tris: (n) => `${n.toLocaleString('en-IN')} முக்கோணங்கள்` }
};
const lang = () => { try { return document.body.classList.contains('tamil-mode') || localStorage.getItem('yaazhai_lang') === 'ta' ? 'ta' : 'en'; } catch (e) { return 'en'; } };
const t = (k, ...a) => { const v = STR[lang()][k] !== undefined ? STR[lang()][k] : STR.en[k]; return typeof v === 'function' ? v(...a) : v; };
const loc = (o) => (o && (o[lang()] || o.en)) || '';

/* ---------- loader / toast ---------- */
const loader = $('#loader'), loadBar = $('#loadBar'), loadPct = $('#loadPct'), loadMsg = $('#loadMsg'), loadSub = $('#loadSub');
let loaderAt = performance.now();
const setP = (p) => { p = clamp(p, 0, 1); loadBar.style.transform = `scaleX(${p})`; loadPct.textContent = Math.round(p * 100) + '%'; };
function showLoader(msg, sub) { loader.classList.remove('hide'); loader.setAttribute('aria-hidden', 'false'); loadMsg.textContent = msg || ''; loadSub.textContent = sub || ''; setP(0); loaderAt = performance.now(); }
async function hideLoader() { const w = 700 - (performance.now() - loaderAt); if (w > 0) await sleep(w); loader.classList.add('hide'); loader.setAttribute('aria-hidden', 'true'); }
function toast(msg, ms = 2800) { const x = $('#toast'); x.textContent = msg; x.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => x.classList.remove('show'), ms); }

/* ---------- tiny math ---------- */
const M = {
  ident() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
  trans(x, y, z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); },
  scale(s) { return new Float32Array([s,0,0,0, 0,s,0,0, 0,0,0+s,0, 0,0,0,1]); },
  roty(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3]; return o; },
  persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / a; o[5] = t; o[10] = (fa + n) / (n - fa); o[11] = -1; o[14] = 2 * fa * n / (n - fa); return o; },
  look(e, c, u) { let z = [e[0]-c[0], e[1]-c[1], e[2]-c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [u[1]*z[2]-u[2]*z[1], u[2]*z[0]-u[0]*z[2], u[0]*z[1]-u[1]*z[0]]; l = Math.hypot(...x); x = x.map(v => v / l);
    const y = [z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]];
    return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]), -(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]), -(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]), 1]); }
};

/* ---------- GL ---------- */
const cv = $('#gl');
const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: THUMB, xrCompatible: true });
if (!gl) { loadMsg.textContent = t('nogl'); $('#loadBar').parentNode.style.display = 'none'; loadPct.style.display = 'none'; throw new Error('no webgl2'); }
const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), MAXTEX = gl.getParameter(gl.MAX_TEXTURE_SIZE);
function prog(vs, fs) { const mk = (ty, s) => { const sh = gl.createShader(ty); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 1, 'aUV'); gl.linkProgram(p); return p; }
const P = prog(`#version 300 es
in vec3 aPos; in vec2 aUV; uniform mat4 uMVP; uniform vec3 uMin; uniform vec3 uSize; uniform vec3 uCenter; uniform float uScale; uniform mat3 uRot; uniform mat4 uModel; out vec2 vUV; out float vD;
void main(){ vec3 p=uRot*((uMin+aPos*uSize-uCenter)*uScale); vUV=aUV; vec4 c=uMVP*uModel*vec4(p,1.0); vD=c.w; gl_Position=c; }`,
`#version 300 es
precision highp float; in vec2 vUV; in float vD; uniform sampler2D uTex; uniform float uFade; out vec4 o;
void main(){ vec3 c=texture(uTex,vUV).rgb; o=vec4(c*uFade,uFade); }`);
const U = {}; ['uMVP', 'uMin', 'uSize', 'uCenter', 'uScale', 'uTex', 'uFade', 'uRot', 'uModel'].forEach((n) => { U[n] = gl.getUniformLocation(P, n); });

/* ---------- model loading ---------- */
let cur = null, loadToken = 0;
async function fetchProgress(url, expect, onBytes) {
  const res = await fetch(url); if (!res.ok) throw new Error('HTTP ' + res.status);
  if (!res.body || !res.body.getReader) { const b = await res.arrayBuffer(); onBytes(b.byteLength); return b; }
  const rd = res.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(n); }
  const out = new Uint8Array(n); let o = 0; parts.forEach((p) => { out.set(p, o); o += p.length; }); return out.buffer;
}
function disposeModel() { if (!cur) return; [cur.vao, cur.tex, cur.b1, cur.b2, cur.b3].forEach(() => {}); gl.deleteVertexArray(cur.vao); gl.deleteTexture(cur.tex); gl.deleteBuffer(cur.b1); gl.deleteBuffer(cur.b2); gl.deleteBuffer(cur.b3); cur = null; }
async function loadModel(id, onP) {
  const m = MODELS[id], tot = m.bytes.bin + m.bytes.jpg; let a = 0, b = 0; const rep = () => onP((a + b) / tot * 0.92);
  const [bin, jpg] = await Promise.all([fetchProgress(`models/${id}.bin`, m.bytes.bin, (n) => { a = n; rep(); }), fetchProgress(`models/${id}.jpg`, m.bytes.jpg, (n) => { b = n; rep(); })]);
  let bmp = await createImageBitmap(new Blob([jpg], { type: 'image/jpeg' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  let src = bmp;
  if (Math.max(bmp.width, bmp.height) > MAXTEX) { const k = MAXTEX / Math.max(bmp.width, bmp.height), c = document.createElement('canvas'); c.width = Math.floor(bmp.width * k); c.height = Math.floor(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); src = c; }
  const nv = m.nv, ni = m.ni, pos = new Uint16Array(bin.slice(0, nv * 6)), uv = new Uint16Array(bin.slice(nv * 6, nv * 10)), idx = new Uint32Array(bin.slice(nv * 10, nv * 10 + ni * 4));
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const b1 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
  const b2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 0, 0);
  const b3 = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b3); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  if (bmp.close) bmp.close(); onP(1);
  const mn = m.min, mx = m.max, size = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], center = [mn[0] + size[0] / 2, mn[1] + size[1] / 2, mn[2] + size[2] / 2];
  const radius = Math.hypot(...size) / 2;
  return { id, vao, tex, b1, b2, b3, count: ni, min: mn, size, center, scale: 1 / radius };
}

/* ---------- camera ---------- */
const C = { yaw: 0, pitch: 0, dist: 2.4, panX: 0, panY: 0, vy: 0, vp: 0, spin: true, lastInput: 0, fade: 0, intro: 0, base: null, zoomMin: 0.55, zoomMax: 6 };
function resetCam(animate) { const v = MODELS[cur.id].view; C.base = { yaw: v.yaw, pitch: v.pitch, dist: v.dist }; if (animate) { C.yaw = v.yaw - 1.1; C.pitch = v.pitch + 0.25; C.dist = v.dist * 1.9; C.intro = 1; } else { C.yaw = v.yaw; C.pitch = v.pitch; C.dist = v.dist; } C.panX = C.panY = 0; }
function frame(now) {
  requestAnimationFrame(frame); if (ar) return; const dt = Math.min(0.05, (now - (frame.t || now)) / 1000); frame.t = now;
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.floor(cv.clientWidth * dpr), h = Math.floor(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
  if (!cur) return;
  if (C.intro) { const k = 1 - Math.pow(0.05, dt); C.yaw += (C.base.yaw - C.yaw) * k * 1.6; C.pitch += (C.base.pitch - C.pitch) * k * 1.6; C.dist += (C.base.dist - C.dist) * k * 1.6; if (Math.abs(C.base.yaw - C.yaw) < 0.01 && Math.abs(C.base.dist - C.dist) < 0.01) C.intro = 0; }
  else if (!drag) { C.yaw += C.vy; C.pitch = clamp(C.pitch + C.vp, -1.45, 1.45); const k = Math.pow(0.93, dt * 60); C.vy *= k; C.vp *= k; if (C.spin && now - C.lastInput > 3500 && !THUMB) C.yaw += dt * 0.28; }
  C.fade = Math.min(1, C.fade + dt * 1.6);
  const asp = w / h, fov = asp < 1 ? 2 * Math.atan(Math.tan(0.38) / asp) : 0.76;
  const cp = Math.cos(C.pitch), eye = [Math.sin(C.yaw) * cp * C.dist, Math.sin(C.pitch) * C.dist, Math.cos(C.yaw) * cp * C.dist];
  const right = [Math.cos(C.yaw), 0, -Math.sin(C.yaw)], up = [-Math.sin(C.yaw) * Math.sin(C.pitch), Math.cos(C.pitch), -Math.cos(C.yaw) * Math.sin(C.pitch)];
  const tgt = [right[0] * C.panX + up[0] * C.panY, right[1] * C.panX + up[1] * C.panY, right[2] * C.panX + up[2] * C.panY];
  const view = M.look([eye[0] + tgt[0], eye[1] + tgt[1], eye[2] + tgt[2]], tgt, [0, 1, 0]);
  const mvp = M.mul(M.persp(fov, asp, 0.02, 60), view);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P); gl.uniformMatrix4fv(U.uMVP, false, mvp); gl.uniform3fv(U.uMin, cur.min); gl.uniform3fv(U.uSize, cur.size); gl.uniform3fv(U.uCenter, cur.center); gl.uniform1f(U.uScale, cur.scale); { const a = MODELS[cur.id].view.rotx || 0, c = Math.cos(a), sn = Math.sin(a); gl.uniformMatrix3fv(U.uRot, false, new Float32Array([1, 0, 0, 0, c, sn, 0, -sn, c])); }
  gl.uniformMatrix4fv(U.uModel, false, M.ident()); gl.uniform1f(U.uFade, C.fade); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur.tex); gl.uniform1i(U.uTex, 0);
  gl.bindVertexArray(cur.vao); gl.drawElements(gl.TRIANGLES, cur.count, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
}

/* ---------- input ---------- */
const ptrs = new Map(); let drag = null, pinch = null;
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); C.lastInput = performance.now(); C.vy = C.vp = 0; C.intro = 0;
  if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey, t: performance.now() };
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: C.dist, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; drag = null; } });
cv.addEventListener('pointermove', (e) => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; C.lastInput = performance.now();
  if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    C.dist = clamp(pinch.dist * pinch.d / d, C.zoomMin, C.zoomMax); const k = C.dist * 0.0016; C.panX -= (mx - pinch.mx) * k; C.panY += (my - pinch.my) * k; pinch.mx = mx; pinch.my = my; return; }
  if (!drag) return;
  if (drag.pan) { const k = C.dist * 0.0016; C.panX -= dx * k; C.panY += dy * k; } else { const s = 0.0052; C.yaw -= dx * s; C.pitch = clamp(C.pitch + dy * s, -1.45, 1.45); C.vy = -dx * s * 0.5; C.vp = dy * s * 0.5; } });
const endP = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0) drag = null; };
cv.addEventListener('pointerup', endP); cv.addEventListener('pointercancel', endP);
cv.addEventListener('wheel', (e) => { e.preventDefault(); C.dist = clamp(C.dist * Math.exp(e.deltaY * 0.0014), C.zoomMin, C.zoomMax); C.lastInput = performance.now(); }, { passive: false });
cv.addEventListener('dblclick', () => resetCam(false));
cv.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => { if (e.target.matches('input')) return; C.lastInput = performance.now(); const k = e.key;
  if (k === 'ArrowLeft') C.yaw -= 0.1; else if (k === 'ArrowRight') C.yaw += 0.1; else if (k === 'ArrowUp') C.pitch = clamp(C.pitch + 0.08, -1.45, 1.45); else if (k === 'ArrowDown') C.pitch = clamp(C.pitch - 0.08, -1.45, 1.45);
  else if (k === '+' || k === '=') C.dist = clamp(C.dist / 1.15, C.zoomMin, C.zoomMax); else if (k === '-' || k === '_') C.dist = clamp(C.dist * 1.15, C.zoomMin, C.zoomMax);
  else if (k === 'r' || k === 'R') resetCam(false); else if (k === 'h' || k === 'H') setUI(!document.body.classList.contains('ui-hidden')); else if (k === 'f' || k === 'F') toggleFull(); });

/* ---------- AR (WebXR immersive-ar, Android ARCore browsers) ---------- */
let ar = null;
const PD = prog(`#version 300 es
in vec2 aP; in float aA; uniform mat4 uMVP; uniform mat4 uM; out float vA; void main(){ vA=aA; gl_Position=uMVP*uM*vec4(aP.x,0.0,aP.y,1.0); }`,
`#version 300 es
precision mediump float; in float vA; uniform vec4 uCol; out vec4 o; void main(){ float a=uCol.a*vA; o=vec4(uCol.rgb*a,a); }`);
const UD = { uMVP: gl.getUniformLocation(PD, 'uMVP'), uM: gl.getUniformLocation(PD, 'uM'), uCol: gl.getUniformLocation(PD, 'uCol') };
function discVAO(ring) { const v = []; const N = 48; if (!ring) { v.push(0, 0, 1); for (let i = 0; i <= N; i++) { const a = i / N * 6.2832; v.push(Math.cos(a), Math.sin(a), 0); } }
  else for (let i = 0; i <= N; i++) { const a = i / N * 6.2832; v.push(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 1, Math.cos(a), Math.sin(a), 1); }
  const va = gl.createVertexArray(); gl.bindVertexArray(va); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindAttribLocation(PD, 0, 'aP'); const lp = gl.getAttribLocation(PD, 'aP'), la = gl.getAttribLocation(PD, 'aA'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 12, 0); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 1, gl.FLOAT, false, 12, 8); gl.bindVertexArray(null); return { va, n: v.length / 3 }; }
const shadowV = discVAO(false), ringV = discVAO(true);
function drawDisc(vao, mode, mvp, model, col) { gl.useProgram(PD); gl.uniformMatrix4fv(UD.uMVP, false, mvp); gl.uniformMatrix4fv(UD.uM, false, model); gl.uniform4fv(UD.uCol, col); gl.bindVertexArray(vao.va); gl.drawArrays(mode, 0, vao.n); gl.bindVertexArray(null); }
let arSupported = false;
if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then((ok) => { arSupported = ok; if (ok) $('#btnAR').hidden = false; }).catch(() => {});
async function enterAR() {
  if (!cur) return;
  try {
    const ov = $('#arOverlay'); const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay', 'local-floor'], domOverlay: { root: ov } });
    await gl.makeXRCompatible(); const layer = new XRWebGLLayer(session, gl, { alpha: true }); session.updateRenderState({ baseLayer: layer });
    const ref = await session.requestReferenceSpace('local'), viewer = await session.requestReferenceSpace('viewer'), hts = await session.requestHitTestSource({ space: viewer });
    const v = MODELS[cur.id].view, a = v.rotx || 0, ext = Math.max(cur.size[0], Math.abs(Math.cos(a)) * cur.size[1] + Math.abs(Math.sin(a)) * cur.size[2], Math.abs(Math.sin(a)) * cur.size[1] + Math.abs(Math.cos(a)) * cur.size[2]) * cur.scale;
    const hy = (Math.abs(Math.cos(a)) * cur.size[1] + Math.abs(Math.sin(a)) * cur.size[2]) / 2 * cur.scale;
    ar = { session, layer, ref, hts, vpose: null, t0: performance.now(), placed: false, pos: [0, 0, 0], ret: null, yaw: 0, k: (cur.id === 'cave1' ? 1.5 : 1.3) / ext, hy };
    document.body.classList.add('ar-active'); $('#arHint').hidden = false;
    session.addEventListener('end', () => { ar = null; document.body.classList.remove('ar-active'); gl.bindFramebuffer(gl.FRAMEBUFFER, null); });
    session.addEventListener('select', () => { if (!ar || ar.placed) return; if (ar.ret) { ar.pos = ar.ret.slice(); } else if (ar.vpose) { const q = ar.vpose.transform, mt = q.matrix; ar.pos = [q.position.x - mt[8] * 1.3, q.position.y - 1.2, q.position.z - mt[10] * 1.3]; } else return; ar.placed = true; $('#arHint').hidden = true; });
    ov.querySelectorAll('button').forEach((b) => b.addEventListener('beforexrselect', (e) => e.preventDefault()));
    session.requestAnimationFrame(arFrame);
  } catch (e) { console.error(e); toast((lang() === 'ta' ? 'AR-ஐத் தொடங்க முடியவில்லை: ' : 'Could not start AR: ') + (e.message || e), 4500); }
}
function arFrame(t, frame) {
  if (!ar) return; ar.session.requestAnimationFrame(arFrame);
  const pose = frame.getViewerPose(ar.ref); ar.vpose = pose || ar.vpose; gl.bindFramebuffer(gl.FRAMEBUFFER, ar.layer.framebuffer); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!pose) return;
  const res = frame.getHitTestResults(ar.hts); if (res.length) { const p = res[0].getPose(ar.ref).transform.position; ar.ret = [p.x, p.y, p.z]; }
  const base = ar.placed ? ar.pos : ar.ret, aRot = MODELS[cur.id].view.rotx || 0;
  for (const view of pose.views) {
    const vp = ar.layer.getViewport(view); gl.viewport(vp.x, vp.y, vp.width, vp.height); const mvp = M.mul(view.projectionMatrix, view.transform.inverse.matrix);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!base) continue;
    if (!ar.placed) { drawDisc(ringV, gl.TRIANGLE_STRIP, mvp, M.mul(M.trans(base[0], base[1] + 0.003, base[2]), M.scale(0.14)), [1, 0.95, 0.9, 0.95]); continue; }
    const model = M.mul(M.trans(base[0], base[1], base[2]), M.mul(M.roty(ar.yaw), M.mul(M.scale(ar.k), M.trans(0, ar.hy, 0))));
    gl.depthMask(false); drawDisc(shadowV, gl.TRIANGLE_FAN, mvp, M.mul(M.trans(base[0], base[1] + 0.002, base[2]), M.scale(ar.k * 0.7)), [0, 0, 0, 0.5]); gl.depthMask(true);
    gl.disable(gl.BLEND); gl.useProgram(P); gl.uniformMatrix4fv(U.uMVP, false, mvp); gl.uniformMatrix4fv(U.uModel, false, model);
    gl.uniform3fv(U.uMin, cur.min); gl.uniform3fv(U.uSize, cur.size); gl.uniform3fv(U.uCenter, cur.center); gl.uniform1f(U.uScale, cur.scale); { const c = Math.cos(aRot), sn = Math.sin(aRot); gl.uniformMatrix3fv(U.uRot, false, new Float32Array([1, 0, 0, 0, c, sn, 0, -sn, c])); }
    gl.uniform1f(U.uFade, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cur.tex); gl.uniform1i(U.uTex, 0); gl.bindVertexArray(cur.vao); gl.drawElements(gl.TRIANGLES, cur.count, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
  }
}
$('#btnAR').addEventListener('click', enterAR);
$('#arExit').addEventListener('click', () => { if (ar) ar.session.end(); });
$('#arBigger').addEventListener('click', () => { if (ar) ar.k *= 1.15; }); $('#arSmaller').addEventListener('click', () => { if (ar) ar.k /= 1.15; });
$('#arRotL').addEventListener('click', () => { if (ar) ar.yaw -= 0.26; }); $('#arRotR').addEventListener('click', () => { if (ar) ar.yaw += 0.26; });
$('#arMove').addEventListener('click', () => { if (ar) { ar.placed = false; $('#arHint').hidden = false; } });
/* ---------- UI ---------- */
function setUI(h) { document.body.classList.toggle('ui-hidden', h); if (h) toast(t('hidden'), 2400); }
function toggleFull() { const d = document, el = d.documentElement; if (!d.fullscreenElement && !d.webkitFullscreenElement) (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el); else (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
$('#zoomIn').addEventListener('click', () => { C.dist = clamp(C.dist / 1.25, C.zoomMin, C.zoomMax); });
$('#zoomOut').addEventListener('click', () => { C.dist = clamp(C.dist * 1.25, C.zoomMin, C.zoomMax); });
$('#btnSpin').addEventListener('click', () => { C.spin = !C.spin; $('#btnSpin').classList.toggle('on', C.spin); $('#btnSpin').setAttribute('aria-pressed', C.spin); toast(C.spin ? t('spinOn') : t('spinOff'), 1600); });
$('#btnReset').addEventListener('click', () => resetCam(false));
$('#btnDetails').addEventListener('click', () => { const on = document.body.classList.toggle('details-open'); $('#btnDetails').setAttribute('aria-pressed', on); });
$('#btnHide').addEventListener('click', () => setUI(true)); $('#btnShow').addEventListener('click', () => setUI(false));
if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) $('#btnFull').style.display = 'none';
$('#btnFull').addEventListener('click', toggleFull);

let curId = null;
function renderInfo() {
  if (!curId) return; const m = MODELS[curId], ids = GROUPS[m.group];
  $('#mTitlePill').textContent = loc(m.name); $('#mName').textContent = loc(m.name); $('#mPlace').textContent = loc(m.place); $('#mDesc').textContent = loc(m.desc); $('#mStat').textContent = t('tris', Math.round(m.ni / 3));
  document.title = t('title', loc(m.name));
  window.YAAZHAI_VR_CONTEXT = `${m.name.en} ${m.place.en} ${m.name.ta} 3D model YAAZHAI 3D Experience`;
  const back = $('#backLink'); back.href = `index.htm#cave-${m.cave}`;
  const strip = $('#mStrip'); strip.innerHTML = ''; strip.classList.toggle('single', ids.length === 1);
  ids.forEach((id, i) => { const mm = MODELS[id], b = document.createElement('button'); b.type = 'button'; b.className = 'mcard' + (id === curId ? ' on' : ''); if (id === curId) b.setAttribute('aria-current', 'true');
    b.setAttribute('aria-label', `${loc(mm.name)}, ${t('of', i + 1, ids.length)}`); b.innerHTML = `<img src="${mm.thumb}" alt="" draggable="false"><span class="mn"></span><span class="mp"></span>`;
    b.querySelector('.mn').textContent = loc(mm.name); b.querySelector('.mp').textContent = loc(mm.place); b.addEventListener('click', () => { if (id !== curId) openModel(id); }); strip.appendChild(b); });
}
async function openModel(id, first) {
  const token = ++loadToken; curId = id; renderInfo(); history.replaceState(null, '', `?m=${id}${THUMB ? '&thumb=1' : ''}`);
  C.fade = 0; showLoader(loc(MODELS[id].name), t('texture'));
  try { const m = await loadModel(id, setP); if (token !== loadToken) { gl.deleteTexture(m.tex); return; } disposeModel(); cur = m; resetCam(!THUMB); C.fade = 0; }
  catch (e) { console.error(e); if (token === loadToken) loadMsg.textContent = t('fail'); return; }
  await hideLoader(); document.body.classList.add('model-ready');
}
function applyI18n() {
  const L = lang(); document.documentElement.lang = L;
  document.querySelectorAll('[data-i]').forEach((el) => { const v = el.dataset[L === 'ta' ? 'ta' : 'en']; if (v) el.textContent = v; });
  document.querySelectorAll('[data-i-label]').forEach((el) => { const v = el.dataset[L === 'ta' ? 'labelTa' : 'labelEn']; if (v) el.setAttribute('aria-label', v); });
  renderInfo();
}
['yaazhai-language-change', 'yaazhai:language-changed'].forEach((ev) => window.addEventListener(ev, () => setTimeout(applyI18n, 30)));
new MutationObserver(applyI18n).observe(document.body, { attributes: true, attributeFilter: ['class'] });

(async function boot() {
  try { await Promise.race([document.fonts.ready, sleep(1200)]); } catch (e) {}
  const id = MODELS[qs.get('m')] ? qs.get('m') : 'cave1'; applyI18n(); requestAnimationFrame(frame);
  $('#btnSpin').classList.add('on'); await openModel(id, true);
  if (THUMB) { C.spin = false; }
})();
window.__model = { C, MODELS, openModel };
})();
