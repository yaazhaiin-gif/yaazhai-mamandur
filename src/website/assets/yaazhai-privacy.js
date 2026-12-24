/* YAAZHAI — Privacy & Consent layer.
   • Consent gate ("YAAZHAI – Privacy & Consent": I Agree / I Do Not Agree)
   • Terms & Conditions / Privacy Policy viewer that opens in a pop-up when clicked
   • Helpers shared with the Privacy Centre
   Add to a page with:  <script src="assets/yaazhai-privacy.js" data-gate="auto"></script>   (data-gate="require" on the login page) */
(function () {
  var SCRIPT = document.currentScript;
  var ROOT = (SCRIPT && SCRIPT.src ? SCRIPT.src : location.href).replace(/assets\/yaazhai-privacy\.js.*$/, '');
  var KEY = 'yaazhai_consent_v1', DISMISS = 'yaazhai_consent_dismissed', VERSION = '2026-12';
  var GATE_MODE = SCRIPT && SCRIPT.getAttribute('data-gate');   // 'auto' | 'require' | null

  var ICON = {
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };

  var D = {
    en: {
      eyebrow: 'Privacy & Consent', title: 'YAAZHAI \u2013 Privacy & Consent',
      lead: 'We value your privacy. Please review how we process your personal data.',
      body1: 'By selecting \u201cI Agree\u201d, you confirm that you have read and accepted our',
      terms: 'Terms and Conditions', privacy: 'Privacy Policy', and: 'and', tap: 'Read',
      agree: 'I Agree', disagree: 'I Do Not Agree', close: 'Close', back: 'Back to Home', browse: 'Continue browsing',
      foot: 'You can review or withdraw your consent at any time from your Privacy Centre or by writing to admin@yaazhai.in.',
      dTitle: 'Consent not given',
      dBody: 'You have chosen not to agree. Without your agreement we cannot create or sign in to a YAAZHAI account or provide the heritage experiences, because we need to process your account details to do so.',
      dBody2: 'You can still read about YAAZHAI, and you can change your decision at any time.',
      lang: '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd', loading: 'Loading\u2026', fail: 'Could not load the document here. Opening it in a new tab.',
      line: 'By continuing you agree to our', lineEnd: '.'
    },
    ta: {
      eyebrow: '\u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8 & \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bb2\u0bcd', title: 'YAAZHAI \u2013 \u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8 & \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bb2\u0bcd',
      lead: '\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8\u0baf\u0bc8 \u0ba8\u0bbe\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0ba4\u0bbf\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0bcb\u0bae\u0bcd. \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0ba4\u0ba9\u0bbf\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f \u0ba4\u0bb0\u0bb5\u0bc8 \u0ba8\u0bbe\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b8e\u0bb5\u0bcd\u0bb5\u0bbe\u0bb1\u0bc1 \u0b9a\u0bc6\u0baf\u0bb2\u0bbe\u0b95\u0bcd\u0b95\u0bc1\u0b95\u0bbf\u0bb1\u0bcb\u0bae\u0bcd \u0b8e\u0ba9\u0bcd\u0baa\u0ba4\u0bc8\u0baa\u0bcd \u0baa\u0bb0\u0bbf\u0b9a\u0bc0\u0bb2\u0bbf\u0b95\u0bcd\u0b95\u0bb5\u0bc1\u0bae\u0bcd.',
      body1: '\u201c\u0ba8\u0bbe\u0ba9\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bca\u0bb3\u0bcd\u0b95\u0bbf\u0bb1\u0bc7\u0ba9\u0bcd\u201d \u0b8e\u0ba9\u0bcd\u0baa\u0ba4\u0bc8\u0ba4\u0bcd \u0ba4\u0bc7\u0bb0\u0bcd\u0ba8\u0bcd\u0ba4\u0bc6\u0b9f\u0bc1\u0baa\u0bcd\u0baa\u0ba4\u0ba9\u0bcd \u0bae\u0bc2\u0bb2\u0bae\u0bcd, \u0b8e\u0b99\u0bcd\u0b95\u0bb3\u0bcd',
      terms: '\u0bb5\u0bbf\u0ba4\u0bbf\u0bae\u0bc1\u0bb1\u0bc8\u0b95\u0bb3\u0bcd \u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd \u0ba8\u0bbf\u0baa\u0ba8\u0bcd\u0ba4\u0ba9\u0bc8\u0b95\u0bb3\u0bcd', privacy: '\u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8\u0b95\u0bcd \u0b95\u0bca\u0bb3\u0bcd\u0b95\u0bc8', and: '\u0bae\u0bb1\u0bcd\u0bb1\u0bc1\u0bae\u0bcd', tap: '\u0baa\u0b9f\u0bbf\u0b95\u0bcd\u0b95',
      agree: '\u0ba8\u0bbe\u0ba9\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bca\u0bb3\u0bcd\u0b95\u0bbf\u0bb1\u0bc7\u0ba9\u0bcd', disagree: '\u0ba8\u0bbe\u0ba9\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bca\u0bb3\u0bcd\u0bb3\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8', close: '\u0bae\u0bc2\u0b9f\u0bc1', back: '\u0bae\u0bc1\u0b95\u0baa\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0ba4\u0bcd \u0ba4\u0bbf\u0bb0\u0bc1\u0bae\u0bcd\u0baa\u0bc1', browse: '\u0baa\u0bbe\u0bb0\u0bcd\u0bb5\u0bc8\u0baf\u0bbf\u0b9f\u0bcd\u0b9f\u0bc1\u0b95\u0bcd \u0b95\u0bca\u0ba3\u0bcd\u0b9f\u0bbf\u0bb0\u0bc1\u0b95\u0bcd\u0b95',
      foot: '\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bb2\u0bc8 \u0b8e\u0baa\u0bcd\u0baa\u0bcb\u0ba4\u0bc1\u0bae\u0bcd \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0ba4\u0ba9\u0bbf\u0baf\u0bc1\u0bb0\u0bbf\u0bae\u0bc8 \u0bae\u0bc8\u0baf\u0ba4\u0bcd\u0ba4\u0bbf\u0bb2\u0bcd \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 admin@yaazhai.in \u0b95\u0bcd\u0b95\u0bc1 \u0b8e\u0bb4\u0bc1\u0ba4\u0bbf \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bb2\u0bbe\u0bae\u0bcd.',
      dTitle: '\u0b92\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bb2\u0bcd \u0b85\u0bb3\u0bbf\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8',
      dBody: '\u0ba8\u0bc0\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bca\u0bb3\u0bcd\u0bb3\u0bbe\u0bae\u0bb2\u0bcd \u0ba4\u0bc7\u0bb0\u0bcd\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0ba4\u0bc1\u0bb3\u0bcd\u0bb3\u0bc0\u0bb0\u0bcd\u0b95\u0bb3\u0bcd. \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b95\u0ba3\u0b95\u0bcd\u0b95\u0bc1 \u0bb5\u0bbf\u0bb5\u0bb0\u0b99\u0bcd\u0b95\u0bb3\u0bc8\u0b9a\u0bcd \u0b9a\u0bc6\u0baf\u0bb2\u0bbe\u0b95\u0bcd\u0b95 \u0bb5\u0bc7\u0ba3\u0bcd\u0b9f\u0bbf\u0baf\u0bbf\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0ba4\u0bbe\u0bb2\u0bcd, \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0b92\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bb2\u0bcd \u0b87\u0bb2\u0bcd\u0bb2\u0bbe\u0bae\u0bb2\u0bcd YAAZHAI \u0b95\u0ba3\u0b95\u0bcd\u0b95\u0bc8 \u0b89\u0bb0\u0bc1\u0bb5\u0bbe\u0b95\u0bcd\u0b95\u0bb5\u0bcb \u0b89\u0bb3\u0bcd\u0ba8\u0bc1\u0bb4\u0bc8\u0baf\u0bb5\u0bcb \u0baa\u0bbe\u0bb0\u0bae\u0bcd\u0baa\u0bb0\u0bbf\u0baf \u0b85\u0ba9\u0bc1\u0baa\u0bb5\u0b99\u0bcd\u0b95\u0bb3\u0bc8 \u0bb5\u0bb4\u0b99\u0bcd\u0b95\u0bb5\u0bcb \u0b87\u0baf\u0bb2\u0bbe\u0ba4\u0bc1.',
      dBody2: '\u0ba8\u0bc0\u0b99\u0bcd\u0b95\u0bb3\u0bcd YAAZHAI \u0baa\u0bb1\u0bcd\u0bb1\u0bbf \u0baa\u0b9f\u0bbf\u0b95\u0bcd\u0b95\u0bb2\u0bbe\u0bae\u0bcd; \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0bc1\u0b9f\u0bbf\u0bb5\u0bc8 \u0b8e\u0baa\u0bcd\u0baa\u0bcb\u0ba4\u0bc1\u0bae\u0bcd \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bb2\u0bbe\u0bae\u0bcd.',
      lang: 'English', loading: '\u0b8f\u0bb1\u0bcd\u0bb1\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1\u2026', fail: '\u0b86\u0bb5\u0ba3\u0ba4\u0bcd\u0ba4\u0bc8 \u0b87\u0b99\u0bcd\u0b95\u0bc1 \u0b8f\u0bb1\u0bcd\u0bb1 \u0b87\u0baf\u0bb2\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8. \u0baa\u0bc1\u0ba4\u0bbf\u0baf \u0ba4\u0bbf\u0bb1\u0bb5\u0bc8\u0baf\u0bbf\u0bb2\u0bcd \u0ba4\u0bbf\u0bb1\u0b95\u0bcd\u0b95\u0bbf\u0bb1\u0ba4\u0bc1.',
      line: '\u0ba4\u0bca\u0b9f\u0bb0\u0bc1\u0bb5\u0ba4\u0ba9\u0bcd \u0bae\u0bc2\u0bb2\u0bae\u0bcd, \u0b8e\u0b99\u0bcd\u0b95\u0bb3\u0bcd', lineEnd: ' \u0b86\u0b95\u0bbf\u0baf\u0bb5\u0bb1\u0bcd\u0bb1\u0bc8 \u0b8f\u0bb1\u0bcd\u0b95\u0bbf\u0bb1\u0bc0\u0bb0\u0bcd\u0b95\u0bb3\u0bcd.'
    }
  };
  function isTa() { try { return document.documentElement.lang === 'ta' || localStorage.getItem('yaazhai_lang') === 'ta'; } catch (e) { return document.documentElement.lang === 'ta'; } }
  function t(k) { var d = D[isTa() ? 'ta' : 'en']; return d[k] != null ? d[k] : D.en[k]; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- consent state ----------
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function write(status) {
    var rec = { status: status, version: VERSION, at: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('yaazhai-consent', { detail: rec })); } catch (e) {}
    return rec;
  }
  function agreed() { var c = read(); return !!(c && c.status === 'agreed'); }

  // ---------- policy viewer ----------
  var cache = {}, legal = null, lastFocus = null;
  var PAGES = { privacy: 'privacy.html', terms: 'terms.html' };
  function ensureLegal() {
    if (legal) return legal;
    legal = document.createElement('div'); legal.className = 'yp-legal'; legal.setAttribute('data-lang-ignore', '1'); legal.setAttribute('role', 'dialog'); legal.setAttribute('aria-modal', 'true'); legal.setAttribute('aria-labelledby', 'ypLegalTitle');
    legal.innerHTML = '<div class="yp-legal-sheet"><div class="yp-legal-head"><b id="ypLegalTitle"></b><button type="button" class="yp-legal-x" aria-label="Close">&times;</button></div><div class="yp-legal-body" tabindex="0"></div><div class="yp-legal-foot"><button type="button" class="yp-btn primary yp-legal-close"></button></div></div>';
    document.body.appendChild(legal);
    var close = function () { legal.classList.remove('open'); try { lastFocus && lastFocus.focus && lastFocus.focus(); } catch (e) {} };
    legal.querySelector('.yp-legal-x').addEventListener('click', close);
    legal.querySelector('.yp-legal-close').addEventListener('click', close);
    legal.addEventListener('pointerdown', function (e) { if (e.target === legal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && legal.classList.contains('open')) { e.stopPropagation(); close(); } }, true);
    return legal;
  }
  async function loadDoc(kind) {
    if (cache[kind]) return cache[kind];
    var r = await fetch(ROOT + PAGES[kind], { credentials: 'same-origin' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    var wrap = doc.querySelector('.wrap') || doc.body;
    wrap.querySelectorAll('header,footer,script,style').forEach(function (n) { n.remove(); });
    wrap.querySelectorAll('h1').forEach(function (h) { var h2 = doc.createElement('h2'); h2.innerHTML = h.innerHTML; h.replaceWith(h2); });
    cache[kind] = wrap.innerHTML; return cache[kind];
  }
  async function openLegal(kind) {
    kind = kind === 'terms' ? 'terms' : 'privacy';
    var m = ensureLegal(); lastFocus = document.activeElement;
    m.querySelector('#ypLegalTitle').textContent = kind === 'terms' ? t('terms') : t('privacy');
    m.querySelector('.yp-legal-close').textContent = t('close');
    var body = m.querySelector('.yp-legal-body'); body.innerHTML = '<p>' + esc(t('loading')) + '</p>'; m.classList.add('open');
    try {
      body.innerHTML = (isTa() && kind === 'privacy' ? '<p style="padding:10px 12px;border-radius:10px;background:#f5e5d9;color:#806b5d;font-size:12.5px">\u0b87\u0ba8\u0bcd\u0ba4\u0b95\u0bcd \u0b95\u0bca\u0bb3\u0bcd\u0b95\u0bc8 \u0b86\u0b99\u0bcd\u0b95\u0bbf\u0bb2\u0ba4\u0bcd\u0ba4\u0bbf\u0bb2\u0bcd \u0bb5\u0bb4\u0b99\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1. \u0b95\u0bc7\u0bb3\u0bcd\u0bb5\u0bbf\u0b95\u0bb3\u0bc1\u0b95\u0bcd\u0b95\u0bc1 admin@yaazhai.in \u0b8e\u0ba9\u0bcd\u0bb1 \u0bae\u0bbf\u0ba9\u0bcd\u0ba9\u0b9e\u0bcd\u0b9a\u0bb2\u0bbf\u0bb2\u0bcd \u0ba4\u0bca\u0b9f\u0bb0\u0bcd\u0baa\u0bc1 \u0b95\u0bca\u0bb3\u0bcd\u0bb3\u0bb5\u0bc1\u0bae\u0bcd.</p>' : '') + await loadDoc(kind);
      body.scrollTop = 0; setTimeout(function () { try { body.focus({ preventScroll: true }); } catch (e) {} }, 30);
    } catch (e) { m.classList.remove('open'); window.open(ROOT + PAGES[kind], '_blank', 'noopener'); }
  }

  // ---------- consent gate ----------
  var gate = null;
  function docsHTML() {
    return '<div class="yp-gate-docs">' +
      '<button type="button" class="yp-doc" data-yp-open="terms"><span>' + ICON.doc + esc(t('terms')) + '</span><small>' + esc(t('tap')) + ' \u203A</small></button>' +
      '<button type="button" class="yp-doc" data-yp-open="privacy"><span>' + ICON.shield + esc(t('privacy')) + '</span><small>' + esc(t('tap')) + ' \u203A</small></button></div>';
  }
  function paint(state) {
    var req = GATE_MODE === 'require', c = gate.querySelector('.yp-gate-card'), out;
    var langBtn = '<button type="button" class="yp-link yp-lang" style="position:absolute;top:16px;right:20px;font-size:12px;text-decoration:none;border:1px solid #d8b99f;border-radius:999px;padding:6px 12px;color:#8e6347">' + esc(t('lang')) + '</button>';
    if (state === 'declined') {
      out = langBtn + '<div class="yp-gate-icon">' + ICON.lock + '</div><div class="yp-gate-eyebrow">' + esc(t('eyebrow')) + '</div><h2>' + esc(t('dTitle')) + '</h2><p>' + esc(t('dBody')) + '</p><p>' + esc(t('dBody2')) + '</p>' +
        '<div class="yp-gate-actions"><button type="button" class="yp-btn primary" data-yp-act="agree">' + esc(t('agree')) + '</button>' +
        (req ? '<a class="yp-btn ghost" href="' + ROOT + 'index.html">' + esc(t('back')) + '</a>' : '<button type="button" class="yp-btn ghost" data-yp-act="browse">' + esc(t('browse')) + '</button>') + '</div>';
    } else {
      out = langBtn + '<img class="yp-gate-logo" src="' + ROOT + 'assets/ai/yaazhai-publication-logo.png" alt="YAAZHAI Publication" width="150" height="62">' +
        '<div class="yp-gate-eyebrow">' + esc(t('eyebrow')) + '</div><h2>' + esc(t('title')) + '</h2>' +
        '<p><b>' + esc(t('lead')) + '</b></p><p>' + esc(t('body1')) + '</p>' + docsHTML() +
        '<div class="yp-gate-actions"><button type="button" class="yp-btn primary" data-yp-act="agree">' + esc(t('agree')) + '</button><button type="button" class="yp-btn ghost" data-yp-act="disagree">' + esc(t('disagree')) + '</button></div>' +
        '<p class="yp-gate-foot">' + esc(t('foot')) + '</p>';
    }
    c.innerHTML = out;
  }
  var pendingGo = null;
  function showGate(state, after) {
    pendingGo = after || null;
    if (!gate) {
      gate = document.createElement('div'); gate.className = 'yp-gate'; gate.setAttribute('data-lang-ignore', '1'); gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true'); gate.setAttribute('aria-label', 'YAAZHAI Privacy & Consent');
      gate.innerHTML = '<div class="yp-gate-card"></div>'; document.body.appendChild(gate);
      gate.addEventListener('click', function (e) {
        var o = e.target.closest('[data-yp-open]'); if (o) { e.preventDefault(); openLegal(o.getAttribute('data-yp-open')); return; }
        if (e.target.closest('.yp-lang')) { var tg = document.getElementById('languageToggle'); if (tg) tg.click(); else { try { localStorage.setItem('yaazhai_lang', isTa() ? 'en' : 'ta'); } catch (x) {} document.documentElement.lang = isTa() ? 'ta' : 'en'; } setTimeout(function () { paint(gate.dataset.state); }, 120); return; }
        var b = e.target.closest('[data-yp-act]'); if (!b) return; var act = b.getAttribute('data-yp-act');
        if (act === 'agree') { write('agreed'); hideGate(); try { window.YB && YB.syncConsent && YB.syncConsent(); } catch (x) {} var go = pendingGo; pendingGo = null; if (go) go(); }
        else if (act === 'disagree') { write('declined'); gate.dataset.state = 'declined'; paint('declined'); }
        else if (act === 'browse') { try { sessionStorage.setItem(DISMISS, '1'); } catch (x) {} hideGate(); }
      });
      new MutationObserver(function () { if (gate && !gate.hidden) paint(gate.dataset.state); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    gate.dataset.state = state; paint(state); gate.hidden = false; document.documentElement.classList.add('yp-lock'); document.documentElement.classList.toggle('yp-is-ta', isTa());
    setTimeout(function () { var b = gate.querySelector('[data-yp-act="agree"]'); try { b && b.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function hideGate() { if (gate) gate.hidden = true; document.documentElement.classList.remove('yp-lock'); }

  // Anything that leads to sign-in / sign-up needs consent first.
  function guardLoginLinks() {
    document.addEventListener('click', function (e) {
      if (agreed() || (window.YB && YB.signedIn && YB.signedIn())) return;
      var a = e.target.closest && e.target.closest('a[href*="login.html"],.experience-panel,[data-needs-consent]'); if (!a) return;
      var href = a.getAttribute && a.getAttribute('href');
      if (!href && a.classList && a.classList.contains('experience-panel')) href = 'login.html';
      e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      showGate(read() && read().status === 'declined' ? 'declined' : 'ask', href ? function () { location.href = href; } : null);
    }, true);
  }

  function init() {
    // delegated opener for any [data-yp-open] element (works for dynamically created modals too)
    document.addEventListener('click', function (e) { var o = e.target.closest && e.target.closest('[data-yp-open]'); if (o && !(gate && gate.contains(o))) { e.preventDefault(); openLegal(o.getAttribute('data-yp-open')); } });
    document.documentElement.classList.toggle('yp-is-ta', isTa());
    if (GATE_MODE) {
      var c = read();
      if (GATE_MODE === 'require') {
        if (!(c && c.status === 'agreed')) showGate(c && c.status === 'declined' ? 'declined' : 'ask');
      } else if (!(c && c.status === 'agreed') && !sessionStorage.getItem(DISMISS)) {
        showGate(c && c.status === 'declined' ? 'declined' : 'ask');
      }
      if (GATE_MODE === 'auto') guardLoginLinks();
    }
    try { if (agreed() && window.YB && YB.signedIn && YB.signedIn()) YB.syncConsent(); } catch (e) {}
  }

  // "By continuing you agree to our Terms and Conditions and Privacy Policy." with links that open the documents.
  function line() {
    return '<div class="yp-consent-line" data-lang-ignore="1">' + esc(t('line')) + ' <button type="button" class="yp-link" data-yp-open="terms">' + esc(t('terms')) + '</button> ' + esc(t('and')) + ' <button type="button" class="yp-link" data-yp-open="privacy">' + esc(t('privacy')) + '</button>' + esc(t('lineEnd')) + '</div>';
  }

  function fillLines() { document.querySelectorAll('[data-yp-consent-line]').forEach(function (el) { el.innerHTML = line(); }); }
  document.addEventListener('DOMContentLoaded', function () { fillLines(); try { new MutationObserver(fillLines).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {} });
  if (document.readyState !== 'loading') fillLines();

  window.YP = { isTa: isTa, t: t, esc: esc, ICON: ICON, root: ROOT, version: VERSION, consent: read, agreed: agreed, openLegal: openLegal, consentLine: line, showGate: showGate };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
