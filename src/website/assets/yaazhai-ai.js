(function () {
  'use strict';
  if (window.__YAAZHAI_AI_INITIALIZED) return;
  window.__YAAZHAI_AI_INITIALIZED = true;

  const copy = {
    en: {
      title: 'YAAZHAI Intelligence', subtitle: 'Your guide to heritage, stories & experiences',
      welcome: 'Vanakkam! I’m YAAZHAI Intelligence. Ask me about YAAZHAI, the Mamandur caves, their history, architecture, inscriptions or how to explore the experience — and I’ll take you to the exact spot on the website.',
      placeholder: 'Ask about YAAZHAI…', send: 'Send', full: 'Open full assistant', foot: 'Answers are based on YAAZHAI website material. Historical uncertainties are kept visible.',
      busy: 'Preparing an answer…', genericError: 'I couldn’t answer just now. Please try again.',
      sources: 'Website references', launcher: 'Ask YAAZHAI',
      tabs: { chat: 'Chat', faq: 'FAQs', explore: 'Explore' },
      faqSearch: 'Search the questions…', faqCount: n => n + ' questions — tap one to get the answer', faqNone: 'No matching question. Try the Chat tab and ask in your own words.', faqLoadError: 'The question list could not be loaded. Please refresh the page.',
      exploreIntro: 'Tap a place to jump straight there.', signinNeeded: 'Sign-in needed', go: 'Take me there',
      gateMsg: label => 'That part is for signed-in visitors. I’m taking you to sign in — right after, you’ll land on “' + label + '”.',
      navMsg: label => 'Taking you to “' + label + '”.'
    },
    ta: {
      title: 'YAAZHAI Intelligence', subtitle: 'பாரம்பரியம், வரலாறு மற்றும் அனுபவங்களுக்கான வழிகாட்டி',
      welcome: 'வணக்கம்! நான் YAAZHAI Intelligence. YAAZHAI, மாமண்டூர் குகைகள், அவற்றின் வரலாறு, கட்டிடக்கலை, கல்வெட்டுகள் அல்லது இந்த அனுபவத்தை எவ்வாறு பயன்படுத்துவது என்பது பற்றி கேளுங்கள் — இணையதளத்தில் அதற்குரிய இடத்துக்கே உங்களை அழைத்துச் செல்வேன்.',
      placeholder: 'YAAZHAI பற்றி கேளுங்கள்…', send: 'அனுப்பு', full: 'முழு உதவியாளரைத் திறக்கவும்', foot: 'YAAZHAI இணையதளத் தகவல்களின் அடிப்படையில் பதில்கள் வழங்கப்படுகின்றன. வரலாற்று நிச்சயமின்மைகள் தெளிவாகக் குறிப்பிடப்படும்.',
      busy: 'பதில் தயாராகிறது…', genericError: 'இப்போது பதிலளிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      sources: 'இணையதள ஆதாரங்கள்', launcher: 'YAAZHAI-யிடம் கேளுங்கள்',
      tabs: { chat: 'உரையாடல்', faq: 'கேள்விகள்', explore: 'ஆராயுங்கள்' },
      faqSearch: 'கேள்விகளில் தேடுங்கள்…', faqCount: n => n + ' கேள்விகள் — ஒன்றைத் தொட்டால் பதில் கிடைக்கும்', faqNone: 'பொருந்தும் கேள்வி இல்லை. உரையாடல் தாவலில் உங்கள் சொந்த வார்த்தைகளில் கேளுங்கள்.', faqLoadError: 'கேள்விப் பட்டியலை ஏற்ற முடியவில்லை. பக்கத்தைப் புதுப்பிக்கவும்.',
      exploreIntro: 'ஓர் இடத்தைத் தொட்டால் நேராக அங்கே செல்லலாம்.', signinNeeded: 'உள்நுழைவு தேவை', go: 'அங்கே அழைத்துச் செல்',
      gateMsg: label => 'இப்பகுதி உள்நுழைந்த பார்வையாளர்களுக்கானது. உங்களை உள்நுழைவுப் பக்கத்துக்கு அழைத்துச் செல்கிறேன் — உள்நுழைந்ததும் “' + label + '” பகுதிக்கு வருவீர்கள்.',
      navMsg: label => '“' + label + '” பகுதிக்கு அழைத்துச் செல்கிறேன்.'
    }
  };
  const language = () => (localStorage.getItem('yaazhai_lang') === 'ta' || document.body.classList.contains('tamil-mode')) ? 'ta' : 'en';

  // Everything the assistant needs is a plain static file next to this script, so it works on any host
  // with no server, API key or external service.
  const scriptEl = document.currentScript;
  const baseUrl = scriptEl && scriptEl.src ? scriptEl.src : (location.origin + '/assets/yaazhai-ai.js');
  const versionQuery = (baseUrl.split('?')[1] || '');
  const fileUrl = file => new URL(file, baseUrl).href.split('?')[0] + (versionQuery ? '?' + versionQuery : '');
  const EMBLEM = fileUrl('ai/yaazhai-intelligence-emblem.png');
  const EMBLEM_LIGHT = fileUrl('ai/yaazhai-intelligence-emblem-light.png');
  const LOGO = fileUrl('ai/yaazhai-intelligence-logo.png');

  let brainPromise = null;
  function loadBrain() {
    if (brainPromise) return brainPromise;
    const loadScript = src => new Promise((resolve, reject) => {
      if (window.YAAZHAI_BRAIN) return resolve();
      const el = document.createElement('script');
      el.src = src; el.onload = resolve; el.onerror = () => reject(new Error('The assistant could not load its website knowledge. Please refresh the page and try again.'));
      document.head.appendChild(el);
    });
    const getJson = (src, optional) => fetch(src, { cache: 'default' }).then(r => { if (!r.ok) throw new Error('knowledge'); return r.json(); }).catch(e => { if (optional) return null; throw e; });
    brainPromise = Promise.all([loadScript(fileUrl('yaazhai-brain.js')), getJson(fileUrl('../data/yaazhai-knowledge.json')), getJson(fileUrl('../data/yaazhai-faq.json')), getJson(fileUrl('../data/yaazhai-nav.json'), true)])
      .then(([, kb, faq, nav]) => { window.YAAZHAI_BRAIN.init(kb, faq, nav); })
      .catch(err => { brainPromise = null; throw new Error(err && err.message && err.message !== 'knowledge' ? err.message : 'The assistant could not load its website knowledge. Please refresh the page and try again.'); });
    return brainPromise;
  }
  let faqPromise = null;
  function loadFaqs() {
    if (!faqPromise) faqPromise = fetch(fileUrl('../data/yaazhai-faqs.json')).then(r => { if (!r.ok) throw new Error('faq'); return r.json(); }).catch(() => { faqPromise = null; return null; });
    return faqPromise;
  }

  /* ---------------------------------------------------------------- navigation */
  const isSignedIn = () => { try { const s = JSON.parse(localStorage.getItem('yaazhai_session_v3') || sessionStorage.getItem('yaazhai_session_v3') || 'null'); return !!(s && s.email); } catch (_) { return false; } };
  const pageName = p => { const parts = (p || '').split('?')[0].split('#')[0].split('/').filter(Boolean); const seg = (parts.pop() || 'index').replace(/\.html?$/i, ''); return parts[parts.length - 1] === 'vr' ? 'vr/' + seg : seg; };
  // Site root is worked out from where this script lives (…/assets/yaazhai-ai.js), so links are right from any folder (e.g. /vr/).
  const scriptRoot = (() => { try { const cs = document.currentScript || document.querySelector('script[src*="yaazhai-ai.js"]'); return new URL('../', cs.src).href; } catch (e) { return ''; } })();
  const siteUrl = u => (window.YAAZHAI_SITE_ROOT || scriptRoot || '') + u;
  const navData = () => (window.YAAZHAI_BRAIN && window.YAAZHAI_BRAIN.nav && window.YAAZHAI_BRAIN.nav()) || { dest: {}, explore: [] };
  const destOf = id => navData().dest[id] || null;

  function stickyOffset() {
    let off = 0;
    document.querySelectorAll('header, .ai-page-header').forEach(h => { const cs = getComputedStyle(h); if (cs.position === 'sticky' || cs.position === 'fixed') off = Math.max(off, h.getBoundingClientRect().height); });
    return off + 14;
  }
  function highlight(el) {
    try {
      const prevShadow = el.style.boxShadow, prevTrans = el.style.transition;
      el.style.transition = 'box-shadow .5s ease'; el.style.boxShadow = 'inset 0 0 0 3px rgba(188,140,104,.6), 0 0 0 4px rgba(188,140,104,.25)';
      setTimeout(() => { el.style.boxShadow = prevShadow; setTimeout(() => { el.style.transition = prevTrans; }, 600); }, 2400);
    } catch (_) {}
  }
  function scrollToSpot(id, smooth, glow) {
    const el = document.getElementById(id); if (!el) return false;
    const off = stickyOffset();
    const targetY = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - off);
    window.scrollTo({ top: targetY(), behavior: smooth ? 'smooth' : 'instant' });
    // Lazy-loaded images can shift the layout while we travel; re-align until the spot is settled
    // (stops as soon as the visitor scrolls on their own).
    let userMoved = false;
    const stop = () => { userMoved = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => window.addEventListener(ev, stop, { once: true, passive: true }));
    [1200, 2400, 4000].forEach(ms => setTimeout(() => {
      if (userMoved) return;
      if (Math.abs(el.getBoundingClientRect().top - off) > 40) window.scrollTo({ top: targetY(), behavior: 'instant' });
    }, ms));
    if (glow) setTimeout(() => highlight(el), smooth ? 700 : 0);
    if (id === 'pallava-history' && typeof window.openPallavaHistoryPanel === 'function') setTimeout(() => { try { window.openPallavaHistoryPanel(); } catch (_) {} }, 450);
    return true;
  }
  // Arriving from another page (or straight after signing in): settle on the requested spot.
  (function landOnHash() {
    const read = () => { const h = decodeURIComponent((location.hash || '').slice(1)); return /^[A-Za-z0-9_-]+$/.test(h) ? h : ''; };
    // a link to another spot on the same page
    window.addEventListener('hashchange', () => { const h = read(); if (h && document.getElementById(h)) scrollToSpot(h, true, true); });
    const id = read();
    if (!id) return;
    const run = () => { if (document.getElementById(id)) scrollToSpot(id, false, true); };
    const start = () => setTimeout(run, 600);
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  })();

  function makeChat(root, compact) {
    const lang = language();
    const t = copy[lang];
    root.innerHTML = `
      <div class="yaazhai-ai-head">
        <div class="yaazhai-ai-emblem" aria-hidden="true"><img src="${EMBLEM}" alt="" decoding="async"></div>
        <div class="yaazhai-ai-headcopy"><strong>${t.title}</strong><span>${t.subtitle}</span></div>
        ${compact ? '<a class="yaazhai-ai-full-link" href="' + siteUrl('assistant.html') + '" aria-label="Open full assistant">↗</a><button type="button" class="yaazhai-ai-close" aria-label="Close assistant">×</button>' : ''}
      </div>
      <div class="yaazhai-ai-tabs" role="tablist">
        <button type="button" role="tab" data-tab="chat" aria-selected="true" class="active">${t.tabs.chat}</button>
        <button type="button" role="tab" data-tab="faq" aria-selected="false">${t.tabs.faq}</button>
        <button type="button" role="tab" data-tab="explore" aria-selected="false">${t.tabs.explore}</button>
      </div>
      <div class="yaazhai-ai-view" data-view="chat">
        <div class="yaazhai-ai-messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
        <form class="yaazhai-ai-form">
          <textarea rows="1" maxlength="2000" aria-label="Message YAAZHAI Intelligence" placeholder="${t.placeholder}"></textarea>
          <button class="yaazhai-ai-send" type="submit" aria-label="${t.send}">↑</button>
        </form>
        <div class="yaazhai-ai-footnote">${t.foot}</div>
      </div>
      <div class="yaazhai-ai-view" data-view="faq" hidden>
        <div class="yaazhai-ai-faq-top"><input type="search" class="yaazhai-ai-faq-search" placeholder="${t.faqSearch}" aria-label="${t.faqSearch}"><div class="yaazhai-ai-faq-count"></div></div>
        <div class="yaazhai-ai-faq-list"></div>
      </div>
      <div class="yaazhai-ai-view" data-view="explore" hidden>
        <div class="yaazhai-ai-explore"></div>
      </div>`;

    const messages = root.querySelector('.yaazhai-ai-messages');
    const form = root.querySelector('form');
    const input = root.querySelector('textarea');
    const send = root.querySelector('.yaazhai-ai-send');
    const faqList = root.querySelector('.yaazhai-ai-faq-list');
    const faqSearch = root.querySelector('.yaazhai-ai-faq-search');
    const faqCount = root.querySelector('.yaazhai-ai-faq-count');
    const exploreBox = root.querySelector('.yaazhai-ai-explore');
    const tabs = Array.from(root.querySelectorAll('.yaazhai-ai-tabs button'));
    const views = Array.from(root.querySelectorAll('.yaazhai-ai-view'));

    function switchTab(name) {
      tabs.forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
      views.forEach(v => { v.hidden = v.dataset.view !== name; });
      if (name === 'faq') renderFaqs();
      if (name === 'explore') renderExplore();
      if (name === 'chat') { messages.scrollTop = messages.scrollHeight; }
    }
    tabs.forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    function currentSection() {
      if (window.YAAZHAI_VR_CONTEXT) return String(window.YAAZHAI_VR_CONTEXT).slice(0, 140); // inside the VR tour: the current cave and panorama
      // Name of the section the visitor is looking at, so "this cave" / "this inscription" can be understood.
      try {
        const mid = window.innerHeight / 2;
        let best = '';
        for (const node of document.querySelectorAll('section')) {
          if (node.closest('#yaazhai-ai-panel, #yaazhai-ai-full')) continue;
          const r = node.getBoundingClientRect();
          if (r.top <= mid && r.bottom >= mid) {
            const label = node.querySelector('.label, .section-label, .eyebrow, h2, h1');
            const text = label ? label.textContent.replace(/\s+/g, ' ').trim() : '';
            if (text) best = text;
          }
        }
        return best.slice(0, 140);
      } catch (_) { return ''; }
    }

    function closePanel() {
      const panel = document.getElementById('yaazhai-ai-panel');
      if (panel && panel.contains(root)) { panel.classList.remove('open'); const l = document.getElementById('yaazhai-ai-launcher'); if (l) l.setAttribute('aria-expanded', 'false'); }
    }

    // Take the visitor to a spot; signed-out visitors are sent to sign in first and then land on the same spot.
    function goTo(id) {
      const d = destOf(id); if (!d) return;
      const label = d[lang] || d.en;
      const [file, hash] = d.url.split('#');
      if (d.gated && !isSignedIn()) {
        addMessage(t.gateMsg(label), 'bot');
        setTimeout(() => { location.href = siteUrl('login.html?next=' + encodeURIComponent(d.url) + '&to=' + encodeURIComponent(label)); }, 1700);
        return;
      }
      if (/^vr\/tour\.html\?/.test(d.url) && window.YAAZHAI_TOUR_OPEN && window.YAAZHAI_TOUR_OPEN(d.url.split('?')[1])) { closePanel(); return; }
      const sameFile = pageName(file) === pageName(location.pathname);
      if (sameFile && hash && document.getElementById(hash)) { closePanel(); setTimeout(() => scrollToSpot(hash, true, true), 120); return; }
      if (sameFile && !hash) { closePanel(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      addMessage(t.navMsg(label), 'bot');
      setTimeout(() => { location.href = siteUrl(d.url); }, 500);
    }

    function addMessage(text, type, sources, go) {
      const bubble = document.createElement('div');
      bubble.className = 'yaazhai-ai-message ' + type;
      const body = document.createElement('div'); body.className = 'yaazhai-ai-text'; body.textContent = text; bubble.appendChild(body);
      const goIds = (go || []).filter(id => destOf(id));
      if (goIds.length) {
        const box = document.createElement('div'); box.className = 'yaazhai-ai-go';
        goIds.forEach(id => {
          const d = destOf(id), b = document.createElement('button'); b.type = 'button';
          const main = document.createElement('span'); main.className = 'go-main'; main.textContent = t.go + ': ' + (d[lang] || d.en);
          b.appendChild(main);
          if (d.gated && !isSignedIn()) { const sub = document.createElement('span'); sub.className = 'go-sub'; sub.textContent = '🔒 ' + t.signinNeeded; b.appendChild(sub); }
          b.addEventListener('click', () => goTo(id));
          box.appendChild(b);
        });
        bubble.appendChild(box);
      }
      if (sources && sources.length) {
        const sourceBox = document.createElement('div'); sourceBox.className = 'yaazhai-ai-sources';
        const head = document.createElement('span'); head.className = 'src-head'; head.textContent = t.sources; sourceBox.appendChild(head);
        sources.forEach(s => {
          const d = s.go ? destOf(s.go) : null;
          if (d) {
            const a = document.createElement('a'); a.href = d.url; a.textContent = s.title; a.title = (d[lang] || d.en);
            a.addEventListener('click', e => { e.preventDefault(); goTo(s.go); });
            sourceBox.appendChild(a);
          } else { const sp = document.createElement('span'); sp.className = 'src-plain'; sp.textContent = s.title; sourceBox.appendChild(sp); }
        });
        bubble.appendChild(sourceBox);
      }
      messages.appendChild(bubble);
      messages.scrollTop = messages.scrollHeight;
      return bubble;
    }

    // brand banner + welcome
    const brand = document.createElement('div'); brand.className = 'yaazhai-ai-brand';
    brand.innerHTML = `<img src="${LOGO}" alt="YAAZHAI Intelligence" decoding="async">`;
    messages.appendChild(brand);
    addMessage(t.welcome, 'bot');

    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 112) + 'px'; });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });

    async function ask(message, preset) {
      switchTab('chat');
      addMessage(message, 'user');
      send.disabled = true;
      const loading = addMessage(t.busy, 'bot');
      try {
        await loadBrain();
        await new Promise(resolve => setTimeout(resolve, 250 + Math.min(500, message.length * 4))); // brief "thinking" pause
        let data;
        if (preset && preset.a && (preset.a[lang] || preset.a.en)) data = { answer: preset.a[lang] || preset.a.en, sources: [], go: [] };
        else data = window.YAAZHAI_BRAIN.answer(message, { lang, viewing: currentSection() });
        if (preset && preset.go) data.go = [preset.go].concat((data.go || []).filter(g => g !== preset.go)).slice(0, 2);
        loading.remove();
        if (!data || typeof data.answer !== 'string' || !data.answer.trim()) throw new Error(t.genericError);
        addMessage(data.answer.trim(), 'bot', Array.isArray(data.sources) ? data.sources : [], Array.isArray(data.go) ? data.go : []);
      } catch (err) {
        loading.remove();
        addMessage(err && err.message ? err.message : t.genericError, 'error');
      } finally {
        send.disabled = false; messages.scrollTop = messages.scrollHeight;
      }
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const message = input.value.trim();
      if (!message || send.disabled) return;
      input.value = ''; input.style.height = 'auto';
      ask(message).then(() => input.focus());
    });

    /* ---------------- FAQs tab (questions come from data/yaazhai-faqs.json) ---------------- */
    let faqItems = null;
    const pick = o => (o && typeof o === 'object') ? (o[lang] || o.en || '') : (o || '');
    async function renderFaqs() {
      if (faqItems === null) {
        faqList.textContent = '…';
        const data = await loadFaqs();
        faqItems = Array.isArray(data) ? data.filter(x => x && pick(x.q)) : [];
        if (!Array.isArray(data)) { faqList.textContent = t.faqLoadError; faqItems = null; faqCount.textContent = ''; return; }
      }
      const term = faqSearch.value.trim().toLowerCase();
      const shown = faqItems.filter(x => !term || (pick(x.q) + ' ' + ((x.q && x.q.en) || '') + ' ' + pick(x.cat)).toLowerCase().includes(term));
      faqCount.textContent = t.faqCount(faqItems.length);
      faqList.textContent = '';
      if (!shown.length) { const p = document.createElement('p'); p.className = 'yaazhai-ai-faq-empty'; p.textContent = t.faqNone; faqList.appendChild(p); return; }
      let lastCat = null;
      shown.forEach(item => {
        const cat = pick(item.cat);
        if (cat && cat !== lastCat) { const h = document.createElement('div'); h.className = 'yaazhai-ai-faq-cat'; h.textContent = cat; faqList.appendChild(h); lastCat = cat; }
        const b = document.createElement('button'); b.type = 'button'; b.className = 'yaazhai-ai-faq-item';
        const q = document.createElement('span'); q.textContent = pick(item.q); b.appendChild(q);
        const arrow = document.createElement('i'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '›'; b.appendChild(arrow);
        b.addEventListener('click', () => ask(pick(item.q), item));
        faqList.appendChild(b);
      });
    }
    faqSearch.addEventListener('input', () => { if (faqItems) renderFaqs(); });

    /* ---------------- Explore tab (quick links, from data/yaazhai-nav.json) ---------------- */
    async function renderExplore() {
      exploreBox.textContent = '…';
      try { await loadBrain(); } catch (e) { exploreBox.textContent = e.message; return; }
      const groups = navData().explore || [];
      exploreBox.textContent = '';
      const intro = document.createElement('p'); intro.className = 'yaazhai-ai-explore-intro'; intro.textContent = t.exploreIntro; exploreBox.appendChild(intro);
      groups.forEach(g => {
        const items = (g.items || []).filter(destOf); if (!items.length) return;
        const h = document.createElement('div'); h.className = 'yaazhai-ai-faq-cat'; h.textContent = g.g[lang] || g.g.en; exploreBox.appendChild(h);
        const grid = document.createElement('div'); grid.className = 'yaazhai-ai-tiles';
        items.forEach(id => {
          const d = destOf(id), b = document.createElement('button'); b.type = 'button'; b.className = 'yaazhai-ai-tile';
          const main = document.createElement('span'); main.textContent = d[lang] || d.en; b.appendChild(main);
          if (d.gated && !isSignedIn()) { const sub = document.createElement('small'); sub.textContent = '🔒 ' + t.signinNeeded; b.appendChild(sub); }
          b.addEventListener('click', () => goTo(id));
          grid.appendChild(b);
        });
        exploreBox.appendChild(grid);
      });
    }
    loadBrain().catch(() => {});   // warm up so answers and links are instant

    const close = root.querySelector('.yaazhai-ai-close');
    if (close) close.addEventListener('click', () => { root.classList.remove('open'); const launcher = document.getElementById('yaazhai-ai-launcher'); if (launcher) launcher.focus(); });
    return { input };
  }

  const full = document.getElementById('yaazhai-ai-full');
  if (full) {
    makeChat(full, false);
    window.addEventListener('yaazhai-language-change', () => makeChat(full, false));
    return;
  }

  const launcher = document.createElement('button');
  launcher.type = 'button'; launcher.id = 'yaazhai-ai-launcher'; launcher.innerHTML = '<img class="ai-emblem" alt="" decoding="async"><span></span>';
  launcher.querySelector('img').src = EMBLEM_LIGHT;
  launcher.querySelector('span').textContent = copy[language()].launcher;
  launcher.setAttribute('aria-controls', 'yaazhai-ai-panel'); launcher.setAttribute('aria-expanded', 'false'); launcher.setAttribute('aria-label', copy[language()].launcher);
  // Logo-only by default. The "Ask YAAZHAI" label shows for a few seconds on arrival (so visitors learn what the logo is), then folds away.
  launcher.classList.add('is-peek'); setTimeout(() => launcher.classList.remove('is-peek'), 20000);
  const panel = document.createElement('div'); panel.id = 'yaazhai-ai-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'YAAZHAI Intelligence assistant');
  document.body.appendChild(panel); document.body.appendChild(launcher);
  makeChat(panel, true);
  launcher.addEventListener('click', () => {
    const open = !panel.classList.contains('open');
    panel.classList.toggle('open', open); launcher.setAttribute('aria-expanded', String(open));
    if (open) { const ta = panel.querySelector('.yaazhai-ai-view:not([hidden]) textarea'); if (ta) ta.focus(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) { panel.classList.remove('open'); launcher.setAttribute('aria-expanded', 'false'); } });
  window.addEventListener('yaazhai-language-change', () => {
    const wasOpen = panel.classList.contains('open');
    makeChat(panel, true); panel.classList.toggle('open', wasOpen);
    launcher.querySelector('span').textContent = copy[language()].launcher; launcher.setAttribute('aria-label', copy[language()].launcher);
  });
})();
