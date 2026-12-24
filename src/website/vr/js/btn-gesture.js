/* Hand-gesture hints on the main VR catalogue buttons:
   START WITH CAVE 1, ENTER THE 360 TOUR (caves 1-4) and EXPLORE IN 3D. Overlay only; links and layout logic are untouched. */
(function () {
  var HAND = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M13 3.5a2.2 2.2 0 0 1 4.4 0V14l1.2-.3a2 2 0 0 1 2.4 1.4l.2.6 1.1-.2a2 2 0 0 1 2.3 1.6l.1.5 1-.1a2 2 0 0 1 2.2 2V22c0 4.6-3.4 8.5-8.6 8.5h-2.2c-3 0-4.8-1.2-6.6-3.8L5 21.9a2 2 0 0 1 3-2.6l3 2.8V3.5z" fill="#fffaf6" stroke="#6d472e" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var SEL = '.vhero .actions a.btn.primary, .panel.pano a.btn.primary, .panel.model a.btn.secondary';
  function mk(c, html) { var n = document.createElement('span'); n.className = c; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-lang-ignore', '1'); if (html) n.innerHTML = html; return n; }
  function run() {
    var els = [].slice.call(document.querySelectorAll(SEL)), io = null;
    if ('IntersectionObserver' in window) io = new IntersectionObserver(function (en) { en.forEach(function (e) { e.target.classList.toggle('yzg-live', e.isIntersecting); }); }, { threshold: .6 });
    els.forEach(function (a, i) {
      if (a.__yzg) return; a.__yzg = true;
      a.classList.add('yzg'); a.style.setProperty('--yzg-d', '-' + ((i % 4) * 0.9).toFixed(1) + 's');
      a.insertBefore(mk('yzg-sheen'), a.firstChild);
      a.appendChild(mk('yzg-ring')); a.appendChild(mk('yzg-ring b')); a.appendChild(mk('yzg-touch')); a.appendChild(mk('yzg-hand', HAND));
      a.addEventListener('pointerenter', function () { a.classList.add('yzg-paused'); });
      a.addEventListener('pointerleave', function () { a.classList.remove('yzg-paused'); });
      a.addEventListener('focus', function () { a.classList.add('yzg-paused'); });
      a.addEventListener('blur', function () { a.classList.remove('yzg-paused'); });
      a.addEventListener('click', function () { a.classList.add('yzg-done'); });
      if (io) io.observe(a); else a.classList.add('yzg-live');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Count feedback taps in the same local analytics store the heritage page uses (so the admin "Feedback sent" total includes this page). */
(function () {
  if (window.yaazhaiTrackFeature) return;
  window.yaazhaiTrackFeature = function (name, amount) {
    try {
      var s = JSON.parse(localStorage.getItem('yaazhai_session_v3') || sessionStorage.getItem('yaazhai_session_v3') || 'null');
      if (!s || !s.email) return;
      var KEY = 'yaazhai_time_spent_v3', em = String(s.email).toLowerCase(), all = JSON.parse(localStorage.getItem(KEY) || '{}'), r = all[em] || {};
      r.features = r.features || {}; r.features[name] = (r.features[name] || 0) + (amount || 1); r.lastActiveAt = new Date().toISOString(); all[em] = r;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (e) {}
  };
})();
