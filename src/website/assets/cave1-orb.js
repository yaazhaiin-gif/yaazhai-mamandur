/* YAAZHAI — Cave 1 360° portal: live, slowly rotating panorama (WebGL2). Touch/click opens the VR catalogue.
   Falls back to an animated poster when WebGL2 is not available. Assets: assets/mamandur/cave1_orb_pano.jpg */
(function () {
  var sec = document.getElementById('cave1-portal');
  if (!sec) return;
  var orb = sec.querySelector('.c1p-orb'), lens = sec.querySelector('.c1p-lens'), cvs = sec.querySelector('canvas');
  if (!orb || !lens || !cvs) return;
  var HREF = orb.getAttribute('href');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PANO = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/cave1-orb\.js.*$/, '') : 'assets/') + 'mamandur/cave1_orb_pano.jpg';

  /* ---------- language-aware aria label ---------- */
  function label() {
    var ta = document.body.classList.contains('tamil-mode');
    orb.setAttribute('aria-label', ta ? 'குகை 1-இன் 360° காட்சி. VR தொகுப்பைத் திறக்கத் தொடுங்கள்.' : 'Cave 1 in 360 degrees. Open the VR catalogue.');
  }
  label(); try { new MutationObserver(label).observe(document.body, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}

  /* ---------- state ---------- */
  var yaw = 0.0, pitch = 0.1, basePitch = 0.1, vy = 0, vp = 0, fov = 1.5;   // yaw in turns, pitch in radians
  var dragging = false, moved = false, sx = 0, sy = 0, lx = 0, ly = 0, lt = 0, visible = false, gl = null, prog = null, uni = {}, started = false, raf = 0, last = 0;

  /* ---------- tap vs drag, then launch ---------- */
  orb.addEventListener('pointerdown', function (e) {
    dragging = true; moved = false; sx = lx = e.clientX; sy = ly = e.clientY; lt = performance.now(); vy = vp = 0; orb.classList.add('is-held');
    try { orb.setPointerCapture(e.pointerId); } catch (x) {}
  });
  orb.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now(), dt = Math.max(1, now - lt);
    if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) moved = true;
    if (moved) { var k = fov / (lens.clientWidth || 300); yaw -= dx * k / (2 * Math.PI); pitch = clamp(pitch + dy * k * .6, -.35, .45); vy = -(dx * k / (2 * Math.PI)) / dt * 1000; }
    lx = e.clientX; ly = e.clientY; lt = now;
  });
  function up() { dragging = false; orb.classList.remove('is-held'); }
  orb.addEventListener('pointerup', up); orb.addEventListener('pointercancel', up); orb.addEventListener('lostpointercapture', up);
  orb.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); moved = false; return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // let "open in new tab" work
    e.preventDefault(); launch();
  });
  orb.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); launch(); } });
  var launching = false;
  function launch() {
    if (launching) return; launching = true;
    if (reduce || !document.documentElement.animate) { location.href = HREF; return; }
    var r = lens.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var w = document.createElement('div'); w.className = 'c1p-wipe'; w.setAttribute('aria-hidden', 'true'); document.body.appendChild(w);
    var R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40, go = false;
    function nav() { if (go) return; go = true; location.href = HREF; }
    try {
      var a = w.animate([{ clipPath: 'circle(' + (r.width / 2) + 'px at ' + cx + 'px ' + cy + 'px)' }, { clipPath: 'circle(' + R + 'px at ' + cx + 'px ' + cy + 'px)' }], { duration: 720, easing: 'cubic-bezier(.6,.05,.2,1)', fill: 'forwards' });
      a.onfinish = nav; setTimeout(nav, 1100);
    } catch (e) { nav(); }
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) { launching = false; if (w.parentNode) w.parentNode.removeChild(w); } });
  }

  /* ---------- WebGL2 renderer ---------- */
  var VS = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  var FS = '#version 300 es\nprecision highp float;uniform sampler2D uTex;uniform vec2 uRes;uniform float uYaw,uPitch,uFov;out vec4 o;const float PI=3.14159265;\n' +
    'void main(){vec2 p=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);float f=tan(uFov*.5);vec3 d=normalize(vec3(p.x*f,p.y*f,-1.));\n' +
    'float cp=cos(uPitch),sp=sin(uPitch);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);\n' +
    'float u0=atan(d.x,-d.z)/(2.*PI);float v=acos(clamp(d.y,-1.,1.))/PI;float uB=fract(u0);\n' +
    'vec2 gxA=vec2(dFdx(u0),dFdx(v)),gyA=vec2(dFdy(u0),dFdy(v)),gxB=vec2(dFdx(uB),dFdx(v)),gyB=vec2(dFdy(uB),dFdy(v));\n' +
    'bool useB=(abs(gxA.x)+abs(gyA.x))>(abs(gxB.x)+abs(gyB.x));\n' +
    'o=vec4(textureGrad(uTex,vec2(u0+.5+uYaw,v),useB?gxB:gxA,useB?gyB:gyA).rgb,1.);}';
  function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function start() {
    if (started) return; started = true;
    try {
      gl = cvs.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
      if (!gl) return;
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      ['uTex', 'uRes', 'uYaw', 'uPitch', 'uFov'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      var img = new Image(); img.decoding = 'async'; img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, img);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          var ext = gl.getExtension('EXT_texture_filter_anisotropic');
          if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          gl.uniform1i(uni.uTex, 0);
          sec.classList.add('is-live'); last = performance.now(); size(); frame(last);
        } catch (e) { fail(); }
      };
      img.onerror = fail; img.src = PANO;
      cvs.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fail(); });
    } catch (e) { fail(); }
  }
  function fail() { sec.classList.remove('is-live'); cancelAnimationFrame(raf); gl = null; }
  function size() {
    if (!gl) return; var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round((lens.clientWidth || 300) * dpr);
    if (cvs.width !== w) { cvs.width = w; cvs.height = w; }
    gl.viewport(0, 0, cvs.width, cvs.height);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!gl || !visible || document.hidden) { last = now; return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!dragging) {
      yaw += vy * dt; vy *= Math.pow(.04, dt);                       // inertia from a drag
      if (!reduce) yaw += dt * 0.0125;                               // one full turn about every 80 s
      pitch += (basePitch - pitch) * Math.min(1, dt * 1.6);          // ease back to the horizon
    }
    gl.uniform2f(uni.uRes, cvs.width, cvs.height); gl.uniform1f(uni.uYaw, yaw); gl.uniform1f(uni.uPitch, pitch); gl.uniform1f(uni.uFov, fov);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(lens); else addEventListener('resize', size);

  /* load only when the section is near the viewport; render only while visible */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }, { rootMargin: '250px 0px' }).observe(sec);
  } else { visible = true; start(); }
})();
