/* Live 360 panorama behind the catalogue hero (uses the same engine as the tours) */
(function () {
  var cvs = document.getElementById('heroGL'); if (!cvs || !window.YEngine) { window.__heroDone && window.__heroDone(); return; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, eng;
  try { eng = new YEngine(cvs, { camH: 1.6 }); } catch (e) { document.body.classList.add('no-gl'); window.__heroDone && window.__heroDone(); return; }
  eng.dpr = Math.min(window.devicePixelRatio || 1, 1.5); eng.zoom = 1.05; eng.pitch = 0.04; eng.lon = 0.9; eng.fade = 1;
  var visible = true, mx = 0, my = 0, last = performance.now();
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cvs);
  window.addEventListener('pointermove', function (e) { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
  function loop(now) { requestAnimationFrame(loop); var dt = Math.min(.05, (now - last) / 1000); last = now; if (!visible || document.hidden || !eng.tiles || !eng.tiles.ready) return;
    if (!reduce) eng.lon += dt * 0.05; eng.fade = Math.max(0, eng.fade - dt * 1.2);
    var l = eng.lon, p = eng.pitch; eng.lon = l + mx * 0.05; eng.pitch = p - my * 0.02; eng.renderFlat(false); eng.lon = l; eng.pitch = p; }
  eng.loadPano({ path: 'img/hero-pano', cols: 2, rows: 1 }).then(function () { document.body.classList.add('hero-ready'); window.__heroDone && window.__heroDone(); requestAnimationFrame(loop); })
    .catch(function () { document.body.classList.add('no-gl'); window.__heroDone && window.__heroDone(); });
})();
