/* YAAZHAI — session-aware home page.
   Once a visitor has signed in (one time), every public page recognises them:
   the login button becomes "Enter experience", a Privacy Centre button appears at the top, and every
   "log in to continue" link goes straight to the experience instead of asking for a second login. */
(function () {
  var DICT = {
    en: { enter: 'ENTER EXPERIENCE', pc: 'Privacy Centre', out: 'LOG OUT', cta: 'ENTER THE HERITAGE EXPERIENCE \u2197', start: 'Start exploring' },
    ta: { enter: '\u0b85\u0ba9\u0bc1\u0baa\u0bb5\u0ba4\u0bcd\u0ba4\u0bbf\u0bb2\u0bcd \u0ba8\u0bc1\u0bb4\u0bc8', pc: '\u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8 \u0bae\u0bc8\u0baf\u0bae\u0bcd', out: '\u0bb5\u0bc6\u0bb3\u0bbf\u0baf\u0bc7\u0bb1\u0bc1', cta: '\u0baa\u0bbe\u0bb0\u0bae\u0bcd\u0baa\u0bb0\u0bbf\u0baf \u0b85\u0ba9\u0bc1\u0baa\u0bb5\u0ba4\u0bcd\u0ba4\u0bbf\u0bb2\u0bcd \u0ba8\u0bc1\u0bb4\u0bc8\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u2197', start: '\u0b86\u0bb0\u0bbe\u0baf\u0ba4\u0bcd \u0ba4\u0bca\u0b9f\u0b99\u0bcd\u0b95\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd' }
  };
  var SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>';
  function ta() { try { return document.documentElement.lang === 'ta' || localStorage.getItem('yaazhai_lang') === 'ta'; } catch (e) { return false; } }
  function T(k) { return DICT[ta() ? 'ta' : 'en'][k]; }
  function signed() {
    try {
      ['yaazhai_session_v3', 'yaazhai_sb_v1'].forEach(function (k) { if (!localStorage.getItem(k) && sessionStorage.getItem(k)) localStorage.setItem(k, sessionStorage.getItem(k)); });
      var s = JSON.parse(localStorage.getItem('yaazhai_session_v3') || 'null'), t = localStorage.getItem('yaazhai_sb_v1');
      return !!(s && s.email && t);
    } catch (e) { return false; }
  }

  function build() {
    if (!signed()) return;
    document.documentElement.classList.add('yp-signed-in');
    var links = document.querySelector('header nav .links'), btn = links && links.querySelector('.admin-login-btn');
    if (btn) { btn.setAttribute('href', 'heritage.html'); btn.setAttribute('data-lang-ignore', '1'); btn.setAttribute('data-yp-t', 'enter'); }
    if (links && !links.querySelector('.yp-nav-chip')) {
      var pc = document.createElement('a'); pc.className = 'yp-nav-chip'; pc.href = 'privacy-centre.html'; pc.setAttribute('data-lang-ignore', '1'); pc.innerHTML = SHIELD + '<span data-yp-t="pc"></span>';
      var out = document.createElement('a'); out.className = 'yp-nav-out'; out.href = '#'; out.setAttribute('data-lang-ignore', '1'); out.setAttribute('data-yp-t', 'out');
      out.addEventListener('click', async function (e) { e.preventDefault(); try { await YB.signOut(); } catch (x) {} location.href = 'login.html'; });
      if (btn) btn.insertAdjacentElement('afterend', pc); else links.insertBefore(pc, links.firstChild);
      links.appendChild(out);
    }
    // One login is enough: any "log in to continue" link now goes straight to where it was heading.
    document.querySelectorAll('a[href^="login.html"]').forEach(function (a) {
      if (a === btn) return;
      var n = null; try { n = new URL(a.getAttribute('href'), location.href).searchParams.get('next'); } catch (e) {}
      a.setAttribute('href', n && /^(heritage\.html|privacy-centre\.html|vr\/index\.htm)/.test(n) ? n : 'heritage.html');
      if (/LOGIN TO ENTER/i.test(a.textContent)) { a.setAttribute('data-lang-ignore', '1'); a.setAttribute('data-yp-t', 'cta'); }
      else if (/^Start exploring$/i.test(a.textContent.trim())) { a.setAttribute('data-lang-ignore', '1'); a.setAttribute('data-yp-t', 'start'); }
    });
    var ep = document.querySelector('.experience-panel');
    if (ep) {
      ep.setAttribute('onclick', "window.location.href='heritage.html';return false;");
      ep.setAttribute('onkeydown', "if(event.key==='Enter'||event.key===' '){event.preventDefault();window.location.href='heritage.html';}");
      ep.setAttribute('aria-label', 'Enter the Temple');
    }
    var foot = document.querySelector('footer p:last-of-type');
    if (foot && !foot.querySelector('.yp-foot-pc')) { var f = document.createElement('a'); f.className = 'yp-foot-pc'; f.href = 'privacy-centre.html'; f.style.cssText = 'color:inherit;margin-left:18px'; f.setAttribute('data-lang-ignore', '1'); f.setAttribute('data-yp-t', 'pc'); foot.appendChild(f); }
    paint();
  }
  function paint() { document.querySelectorAll('[data-yp-t]').forEach(function (el) { el.textContent = T(el.getAttribute('data-yp-t')); }); }

  function boot() {
    build();
    new MutationObserver(function () { paint(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    window.addEventListener('yaazhai-language-change', function () { setTimeout(paint, 30); });
    window.addEventListener('storage', function (e) { if (e.key === 'yaazhai_session_v3') location.reload(); });   // sign in/out in another tab
    window.addEventListener('pageshow', function () { build(); });
    window.addEventListener('load', build);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
