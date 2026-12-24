/* Yaazhai VR - dependency-free WebGL2 panorama engine (tiled, WebXR, cardboard fallback) */
(function (global) {
'use strict';
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const INNER = 2048, PAD = 8, TILE = INNER + 2 * PAD;
const SPHERE_R = 50;

/* ---------- tiny mat4 (column-major) ---------- */
const M = {
  ident: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
  mul(a, b) { const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3]; }
    return o; },
  persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); },
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
};

/* ---------- shaders ---------- */
const VS_SPHERE = `#version 300 es
in vec2 aST; uniform mat4 uVP; uniform vec4 uRange; uniform vec4 uUV; out vec2 vUV;
void main(){ float lon=uRange.x+aST.x*uRange.y; float lat=uRange.z-aST.y*uRange.w;
  vec3 p=vec3(sin(lon)*cos(lat), sin(lat), -cos(lon)*cos(lat));
  vUV=uUV.zw+aST*uUV.xy; gl_Position=uVP*vec4(p*${SPHERE_R}.0,1.0); }`;
const FS_SPHERE = `#version 300 es
precision highp float; in vec2 vUV; uniform sampler2D uTex; uniform vec3 uFadeCol; uniform float uFade; out vec4 o;
void main(){ vec3 c=texture(uTex,vUV).rgb; o=vec4(mix(c,uFadeCol,uFade),1.0); }`;
const VS_DECAL = `#version 300 es
in vec2 aPos; uniform mat4 uVP; uniform vec3 uC; uniform vec3 uR; uniform vec3 uF; uniform vec2 uS; out vec2 vUV;
void main(){ vUV=vec2(aPos.x*.5+.5, .5-aPos.y*.5);
  vec3 p=uC+uR*aPos.x*uS.x+uF*aPos.y*uS.y; gl_Position=uVP*vec4(p,1.0); }`;
const FS_DECAL = `#version 300 es
precision highp float; in vec2 vUV; uniform sampler2D uTex; uniform float uAlpha; uniform vec3 uFadeCol; uniform float uFade; out vec4 o;
void main(){ vec4 c=texture(uTex,vUV)*uAlpha; c.rgb=mix(c.rgb,uFadeCol*c.a,uFade); o=c; }`;

function prog(gl, vs, fs) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

/* ---------- engine ---------- */
class Engine {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', xrCompatible: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.camH = opts.camH || 1.6;
    this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    this.maxAniso = this.aniso ? Math.min(16, gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
    this.sph = prog(gl, VS_SPHERE, FS_SPHERE); this.dec = prog(gl, VS_DECAL, FS_DECAL);
    this._buildSphereMesh(24);
    this._buildQuad();
    this.lon = 0; this.pitch = 0; this.zoom = 1; this.fade = 0; this.fadeCol = [1, .949, .914];
    this.tiles = null; this.decals = [];
    this.xrPhi = 0; this.t0 = performance.now();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
  }
  _buildSphereMesh(n) {
    const gl = this.gl, v = [], idx = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v.push(i / n, j / n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    this.sphVAO = gl.createVertexArray(); gl.bindVertexArray(this.sphVAO);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.sph.p, 'aST'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    this.sphCount = idx.length; gl.bindVertexArray(null);
  }
  _buildQuad() {
    const gl = this.gl; this.quadVAO = gl.createVertexArray(); gl.bindVertexArray(this.quadVAO);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.dec.p, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  }
  /* ---- textures ---- */
  textureFrom(src, { mip = true, premul = true } = {}) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this._params(mip); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t;
  }
  _params(mip) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
  }
  /* ---- panorama loading: resolves once every tile is downloaded, decoded and uploaded ---- */
  disposePano() {
    if (!this.tiles) return; const gl = this.gl; this.tiles.list.forEach(t => t.tex && gl.deleteTexture(t.tex)); this.tiles = null;
  }
  async loadPano(tier, onProgress) {
    this.disposePano();
    const { path, cols, rows } = tier, total = cols * rows, list = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) list.push({ r, c, tex: null });
    const state = { list, cols, rows, ready: false }; this.tiles = state;
    let got = 0, up = 0; const report = () => onProgress && onProgress((got * .55 + up * .45) / total);
    let next = 0;
    const worker = async () => {
      while (next < total) {
        const t = list[next++];
        let res = null, lastErr = null;
        for (let attempt = 0; attempt < 3 && !res; attempt++) {
          try { const r = await fetch(`${path}/${t.r}_${t.c}.jpg`); if (!r.ok) throw new Error('HTTP ' + r.status); res = r; }
          catch (e) { lastErr = e; await new Promise(z => setTimeout(z, 400 * (attempt + 1))); }
        }
        if (!res) throw lastErr || new Error('Tile download failed');
        const blob = await res.blob(); got++; report();
        const bmp = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        if (this.tiles !== state) { bmp.close(); return; }
        t.tex = this.textureFrom(bmp, { mip: true, premul: false }); bmp.close(); up++; report();
      }
    };
    await Promise.all(Array.from({ length: 5 }, worker));
    if (this.tiles !== state) throw new DOMException('Superseded', 'AbortError');
    state.ready = true; return state;
  }
  /* ---- geometry helpers ---- */
  floorPos(lonDeg, d) { const L = lonDeg * D2R; return [Math.sin(L) * d, -this.camH, -Math.cos(L) * d]; }
  baseFovY(aspect) {
    return aspect >= 1 ? 78 * D2R : 2 * Math.atan(Math.tan(41 * D2R) / aspect);
  }
  fovY(aspect) { return 2 * Math.atan(Math.tan(this.baseFovY(aspect) / 2) / this.zoom); }
  camRotMat() { return M.mul(M.rotX(-this.pitch), M.rotY(this.lon)); }
  rayFromScreen(px, py) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, asp = w / h, tv = Math.tan(this.fovY(asp) / 2), th = tv * asp;
    let x = (px / w * 2 - 1) * th, y = (1 - py / h * 2) * tv, z = -1; const n = Math.hypot(x, y, z); x /= n; y /= n; z /= n;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const y1 = y * cp - z * sp, z1 = y * sp + z * cp, x1 = x;
    const cl = Math.cos(-this.lon), sl = Math.sin(-this.lon);
    return { o: [0, 0, 0], d: [x1 * cl + z1 * sl, y1, -x1 * sl + z1 * cl] };
  }
  floorHit(o, d) {
    if (d[1] > -0.02) return null; const t = (-this.camH - o[1]) / d[1]; if (t <= 0 || t > 60) return null;
    return [o[0] + d[0] * t, -this.camH, o[2] + d[2] * t];
  }
  pickDecal(o, d) {
    let ba = null, bc = -2;
    for (const dc of this.decals) { if (!dc.dir || !dc.pick || dc.visible === false) continue;
      const dot = dc.dir[0] * d[0] + dc.dir[1] * d[1] + dc.dir[2] * d[2]; if (dot > dc.cosPick && dot > bc) { bc = dot; ba = dc; } }
    if (ba) return { hit: this.floorHit(o, d), decal: ba };
    const hit = this.floorHit(o, d); if (!hit) return { hit: null, decal: null };
    let best = null, bd = 1e9;
    for (const dc of this.decals) {
      if (!dc.pick || dc.visible === false) continue;
      const dist = Math.hypot(hit[0] - dc.c[0], hit[2] - dc.c[2]);
      if (dist < dc.pickR && dist < bd) { best = dc; bd = dist; }
    }
    return { hit, decal: best };
  }
  /* ---- drawing ---- */
  _drawScene(vp, sphereVP, decalVP) {
    const gl = this.gl;
    gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND); gl.useProgram(this.sph.p); gl.bindVertexArray(this.sphVAO);
    gl.uniformMatrix4fv(this.sph.u.uVP, false, sphereVP); gl.uniform3fv(this.sph.u.uFadeCol, this.fadeCol); gl.uniform1f(this.sph.u.uFade, this.fade);
    gl.uniform1i(this.sph.u.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    if (this.tiles && this.tiles.ready) {
      const { list, cols, rows } = this.tiles;
      for (const t of list) {
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.uniform4f(this.sph.u.uRange, ((t.c / cols) - .5) * TAU, TAU / cols, Math.PI / 2 - t.r / rows * Math.PI, Math.PI / rows);
        gl.uniform4f(this.sph.u.uUV, INNER / TILE, INNER / TILE, PAD / TILE, PAD / TILE);
        gl.drawElements(gl.TRIANGLES, this.sphCount, gl.UNSIGNED_SHORT, 0);
      }
    } else { gl.enable(gl.SCISSOR_TEST); gl.scissor(vp[0], vp[1], vp[2], vp[3]); gl.clearColor(this.fadeCol[0], this.fadeCol[1], this.fadeCol[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.dec.p); gl.bindVertexArray(this.quadVAO);
    gl.uniformMatrix4fv(this.dec.u.uVP, false, decalVP);
    gl.uniform3fv(this.dec.u.uFadeCol, this.fadeCol); gl.uniform1f(this.dec.u.uFade, this.fade); gl.uniform1i(this.dec.u.uTex, 0);
    const time = (performance.now() - this.t0) / 1000;
    for (const dc of this.decals) {
      if (!dc.tex || dc.visible === false) continue;
      const a = dc.anim ? dc.anim(time, dc) : { s: 1, a: 1 }; if (a.a <= 0.001) continue;
      gl.bindTexture(gl.TEXTURE_2D, dc.tex);
      let rr = dc.r, ff = dc.f; if (a.rot) { const cs = Math.cos(a.rot), sn = Math.sin(a.rot); rr = [dc.r[0] * cs + dc.f[0] * sn, dc.r[1] * cs + dc.f[1] * sn, dc.r[2] * cs + dc.f[2] * sn]; ff = [-dc.r[0] * sn + dc.f[0] * cs, -dc.r[1] * sn + dc.f[1] * cs, -dc.r[2] * sn + dc.f[2] * cs]; }
      gl.uniform3fv(this.dec.u.uC, dc.c); gl.uniform3fv(this.dec.u.uR, rr); gl.uniform3fv(this.dec.u.uF, ff);
      gl.uniform2f(this.dec.u.uS, dc.sx * a.s, dc.sy * a.s); gl.uniform1f(this.dec.u.uAlpha, a.a);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.bindVertexArray(null);
  }
  resize() {
    const c = this.canvas, w = Math.max(2, Math.floor(c.clientWidth * this.dpr)), h = Math.max(2, Math.floor(c.clientHeight * this.dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  }
  renderFlat(stereo) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.resize();
    const W = this.canvas.width, H = this.canvas.height, rot = this.camRotMat();
    if (!stereo) {
      const proj = M.persp(this.fovY(W / H), W / H, .05, 200), vp = M.mul(proj, rot);
      this._drawScene([0, 0, W, H], vp, vp);
    } else {
      const half = W / 2, asp = half / H, proj = M.persp(88 * D2R, asp, .05, 200), svp = M.mul(proj, rot);
      for (let e = 0; e < 2; e++) {
        const off = (e === 0 ? 1 : -1) * 0.032;
        const tr = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, off,0,0,1]);
        this._drawScene([e * half, 0, half, H], svp, M.mul(proj, M.mul(tr, rot)));
      }
    }
  }
  renderXR(frame, refSpace, layer) {
    const gl = this.gl, pose = frame.getViewerPose(refSpace); if (!pose) return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(this.fadeCol[0], this.fadeCol[1], this.fadeCol[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
    const head = pose.transform.position, phi = M.rotY(this.xrPhi);
    for (const view of pose.views) {
      const vpt = layer.getViewport(view), inv = view.transform.inverse.matrix;
      const rotOnly = new Float32Array(inv); rotOnly[12] = rotOnly[13] = rotOnly[14] = 0;
      const full = M.mul(rotOnly, phi), p = view.transform.position;
      const ex = p.x - head.x, ey = p.y - head.y, ez = p.z - head.z;
      const tr = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0,
        -(inv[0]*ex + inv[4]*ey + inv[8]*ez), -(inv[1]*ex + inv[5]*ey + inv[9]*ez), -(inv[2]*ex + inv[6]*ey + inv[10]*ez), 1]);
      this._drawScene([vpt.x, vpt.y, vpt.width, vpt.height], M.mul(view.projectionMatrix, full), M.mul(view.projectionMatrix, M.mul(tr, full)));
    }
    return pose;
  }
}
Engine.M = M; Engine.D2R = D2R; Engine.TAU = TAU;
global.YEngine = Engine;
})(window);
