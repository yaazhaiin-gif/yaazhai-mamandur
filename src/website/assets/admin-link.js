/* For the administrator account only: the "Privacy Centre" button (top menu and footer) becomes "Admin Dashboard".
   Everyone else keeps the Privacy Centre. The admin flag is re-checked with the server on every page load. */
(function () {
  var KEY = 'yaazhai_is_admin_v1';
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="8" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.5"/></svg>';
  function sess() { try { return JSON.parse(localStorage.getItem('yaazhai_session_v3') || 'null'); } catch (e) { return null; } }
  function isAdmin() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'), s = sess(); return !!(o && s && o.v && o.email === s.email); } catch (e) { return false; } }
  function ta() { try { return document.documentElement.lang === 'ta' || localStorage.getItem('yaazhai_lang') === 'ta'; } catch (e) { return false; } }
  function label() { return ta() ? '\u0ba8\u0bbf\u0bb0\u0bcd\u0bb5\u0bbe\u0b95\u0baa\u0bcd \u0baa\u0bb2\u0b95\u0bc8' : 'Admin Dashboard'; }
  function paint() { [].forEach.call(document.querySelectorAll('[data-yp-admin]'), function (a) { var t = a.querySelector('.yp-admin-t'); (t || a).textContent = label(); }); }
  function apply() {
    if (!isAdmin()) return;
    [].forEach.call(document.querySelectorAll('a[href="privacy-centre.html"]'), function (a) {
      if (!a.classList.contains('yp-nav-chip') && !a.classList.contains('yp-foot-pc')) return;
      a.setAttribute('href', 'admin.html'); a.removeAttribute('data-yp-t'); a.setAttribute('data-lang-ignore', '1'); a.setAttribute('data-yp-admin', '1');
      if (a.classList.contains('yp-nav-chip')) a.innerHTML = ICON + '<span class="yp-admin-t"></span>'; else a.textContent = '';
    });
    paint();
  }
  var raf = 0;
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); }
  function verify() {
    try {
      if (!window.YB || !YB.signedIn || !YB.signedIn()) return;
      YB.isAdmin().then(function (v) {
        var s = sess(); if (!s) return; var was = isAdmin();
        localStorage.setItem(KEY, JSON.stringify({ email: s.email, v: !!v }));
        if (v && !was) apply(); else if (!v && was) location.reload();
      }).catch(function () {});
    } catch (e) {}
  }
  function boot() {
    apply(); verify();
    try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
    try { new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}
    window.addEventListener('yaazhai-language-change', function () { setTimeout(paint, 30); });
    window.addEventListener('load', soon); window.addEventListener('pageshow', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
