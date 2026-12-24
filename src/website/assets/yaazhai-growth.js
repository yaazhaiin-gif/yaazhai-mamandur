/* YAAZHAI growth layer: feedback, share, pre-registration. Needs supabase-config.js + yaazhai-backend.js */
(function () {
  var D = {
    en: {
      fbEyebrow: 'YOUR TURN', fbTitle: 'How was Mamandur?',
      fbSub: 'Mamandur is free. Your honest answer helps us decide what to build next.',
      fbRate: 'Rate your experience', fbPay: 'Would you pay for the next experience?',
      yes: 'Yes', maybe: 'Maybe', no: 'Not yet',
      fbComment: 'Anything we should improve? (optional)', fbSend: 'SEND FEEDBACK', fbUpdate: 'UPDATE FEEDBACK',
      fbThanks: 'Thank you. This goes straight to the YAAZHAI team.',
      fbNeed: 'Please choose a rating and an answer.', fbFail: 'Could not send right now. Please try again.',
      fbLogin: 'Please log in again to send feedback.',
      share: 'SHARE MAMANDUR', shareTitle: 'YAAZHAI: Mamandur Caves',
      shareText: 'Explore the Mamandur rock-cut caves in 3D, with inscriptions and history. Free on YAAZHAI.',
      copy: 'COPY LINK', copied: 'Link copied', whatsapp: 'WHATSAPP', close: 'Close',
      prTitle: 'Pre-register for Experience 2', prNote: "No payment today. We'll message you when it opens and share the payment QR then.",
      prEmail: 'Your email', prSend: 'PRE-REGISTER', prBtn: 'PRE-REGISTER: NO PAYMENT TODAY',
      prDone: "You're on the list. We'll be in touch when Experience 2 opens.",
      prAlready: "You're already on the list for this pass.",
      prBad: 'Please enter a valid email.', prFail: 'Could not save right now. Please try again.',
      heritage_pass: 'Heritage Pass: ₹199 / 3 months', heritage_subscription: 'Heritage Subscription: ₹699 / 1 year',
      opens: 'Opens with Experience 2', tba: 'site & month to be announced',
      freeBannerStrong: 'Mamandur is free for everyone.',
      freeBannerText: ' Passes begin with Experience 2. Pre-register now; nothing is charged until it opens.',
      freePill: 'FREE: create an account and explore Mamandur at no cost',
      routeTitle: 'HOW IT WORKS',
      routeText: 'Pre-register with your email. When Experience 2 opens we will message you the official QR, verify payment and activate your pass.',
      routeSmall: 'Pre-registration is not a purchase and carries no payment obligation.'
    },
    ta: {
      fbEyebrow: 'உங்கள் கருத்து', fbTitle: 'மாமண்டூர் அனுபவம் எப்படி இருந்தது?',
      fbSub: 'மாமண்டூர் இலவசம். அடுத்து என்ன உருவாக்குவது என்பதை முடிவு செய்ய உங்கள் நேர்மையான பதில் உதவும்.',
      fbRate: 'உங்கள் அனுபவத்தை மதிப்பிடுங்கள்', fbPay: 'அடுத்த அனுபவத்திற்குக் கட்டணம் செலுத்துவீர்களா?',
      yes: 'ஆம்', maybe: 'இருக்கலாம்', no: 'இப்போது இல்லை',
      fbComment: 'மேம்படுத்த வேண்டியது ஏதேனும்? (விருப்பம்)', fbSend: 'கருத்தை அனுப்பு', fbUpdate: 'கருத்தைப் புதுப்பி',
      fbThanks: 'நன்றி. இது நேரடியாக YAAZHAI குழுவிற்குச் செல்கிறது.',
      fbNeed: 'மதிப்பீடும் பதிலும் தேர்ந்தெடுக்கவும்.', fbFail: 'இப்போது அனுப்ப இயலவில்லை. மீண்டும் முயற்சிக்கவும்.',
      fbLogin: 'கருத்தை அனுப்ப மீண்டும் உள்நுழையவும்.',
      share: 'மாமண்டூரைப் பகிருங்கள்', shareTitle: 'YAAZHAI: மாமண்டூர் குகைகள்',
      shareText: 'மாமண்டூர் குடைவரைகளை 3D-யில், கல்வெட்டுகள் மற்றும் வரலாற்றுடன் காணுங்கள். YAAZHAI-யில் இலவசம்.',
      copy: 'இணைப்பை நகலெடு', copied: 'இணைப்பு நகலெடுக்கப்பட்டது', whatsapp: 'WHATSAPP', close: 'மூடு',
      prTitle: 'அனுபவம் 2-க்கு முன்பதிவு', prNote: 'இன்று கட்டணம் இல்லை. திறக்கும்போது தெரிவித்து, அப்போது கட்டண QR வழங்குவோம்.',
      prEmail: 'உங்கள் மின்னஞ்சல்', prSend: 'முன்பதிவு செய்', prBtn: 'முன்பதிவு: இன்று கட்டணம் இல்லை',
      prDone: 'பட்டியலில் சேர்ந்துவிட்டீர்கள். அனுபவம் 2 திறக்கும்போது தொடர்பு கொள்வோம்.',
      prAlready: 'இந்த பாஸுக்கு நீங்கள் ஏற்கனவே பதிவு செய்துள்ளீர்கள்.',
      prBad: 'சரியான மின்னஞ்சலை உள்ளிடவும்.', prFail: 'இப்போது சேமிக்க இயலவில்லை. மீண்டும் முயற்சிக்கவும்.',
      heritage_pass: 'பாரம்பரிய பாஸ்: ₹199 / 3 மாதங்கள்', heritage_subscription: 'பாரம்பரிய சந்தா: ₹699 / 1 ஆண்டு',
      opens: 'அனுபவம் 2-உடன் திறக்கும்', tba: 'இடமும் மாதமும் விரைவில் அறிவிக்கப்படும்',
      freeBannerStrong: 'மாமண்டூர் அனைவருக்கும் இலவசம்.',
      freeBannerText: ' பாஸ்கள் அனுபவம் 2-உடன் தொடங்கும். இப்போதே முன்பதிவு செய்யுங்கள்; அது திறக்கும் வரை கட்டணம் இல்லை.',
      freePill: 'இலவசம்: கணக்கு உருவாக்கி கட்டணமின்றி மாமண்டூரை ஆராயுங்கள்',
      routeTitle: 'எப்படி செயல்படுகிறது',
      routeText: 'உங்கள் மின்னஞ்சலுடன் முன்பதிவு செய்யுங்கள். அனுபவம் 2 திறக்கும்போது அதிகாரப்பூர்வ QR அனுப்பி, கட்டணத்தை சரிபார்த்து உங்கள் பாஸை செயல்படுத்துவோம்.',
      routeSmall: 'முன்பதிவு என்பது கொள்முதல் அல்ல; கட்டணக் கடமை எதுவும் இல்லை.'
    }
  };
  function isTa() { return document.documentElement.lang === 'ta' || localStorage.getItem('yaazhai_lang') === 'ta'; }
  function t(k) { var d = D[isTa() ? 'ta' : 'en']; return d[k] != null ? d[k] : (D.en[k] != null ? D.en[k] : k); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sess() { try { return window.YB && YB.session && YB.session(); } catch (e) { return null; } }
  function track(k) { try { if (window.yaazhaiTrackFeature) window.yaazhaiTrackFeature(k); } catch (e) {} }

  function nextLabel() {
    var c = window.YAAZHAI_NEXT || {}, bits = [c.site, c.month].filter(Boolean).join(' · ');
    return t('opens') + ': ' + (bits || t('tba'));
  }
  function toast(msg) {
    var el = document.createElement('div'); el.className = 'yg-toast'; el.setAttribute('data-lang-ignore', '1'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2200);
  }
  function modal(id, html) {
    var m = document.getElementById(id);
    if (!m) { m = document.createElement('div'); m.id = id; m.className = 'yg-modal'; m.setAttribute('data-lang-ignore', '1'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('open'); }); document.body.appendChild(m); }
    m.innerHTML = '<div class="yg-card"><button class="yg-x" type="button" aria-label="' + esc(t('close')) + '">×</button>' + html + '</div>';
    m.querySelector('.yg-x').onclick = function () { m.classList.remove('open'); };
    m.classList.add('open'); return m;
  }
  function shareUrl() { return new URL(window.YAAZHAI_SITE_ROOT || './', location.href).href + '?ref=share'; }

  var YG = window.YG = {
    nextLabel: nextLabel,
    share: async function () {
      var url = shareUrl(), text = t('shareText');
      track('shares');
      if (navigator.share) { try { await navigator.share({ title: t('shareTitle'), text: text, url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
      var m = modal('ygShare', '<div class="yg-eyebrow">YAAZHAI</div><h2>' + esc(t('share')) + '</h2><p>' + esc(text) + '</p>' +
        '<input type="text" readonly value="' + esc(url) + '" style="width:100%;box-sizing:border-box;border:1px solid #dcc7b8;border-radius:14px;padding:12px 14px;font:14px Arial,sans-serif">' +
        '<div class="yg-actions"><button class="yg-btn" type="button" id="ygCopy">' + esc(t('copy')) + '</button>' +
        '<a class="yg-btn alt" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text + ' ' + url) + '">' + esc(t('whatsapp')) + '</a></div>');
      m.querySelector('#ygCopy').onclick = function () {
        var done = function () { toast(t('copied')); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { m.querySelector('input').select(); });
        else { m.querySelector('input').select(); document.execCommand('copy'); done(); }
      };
    },
    openPrereg: function (type, source) {
      type = type === 'heritage_subscription' ? 'heritage_subscription' : 'heritage_pass';
      var s = sess(), email = (s && s.email) || '';
      var m = modal('ygPrereg', '<div class="yg-eyebrow">YAAZHAI</div><h2>' + esc(t('prTitle')) + '</h2><span class="yg-next">' + esc(t(type)) + '</span>' +
        '<p style="margin-top:12px">' + esc(t('prNote')) + '</p><span class="yg-next" style="margin:0 0 14px">' + esc(nextLabel()) + '</span>' +
        '<input type="email" id="ygEmail" autocomplete="email" placeholder="' + esc(t('prEmail')) + '" value="' + esc(email) + '">' +
        '<input class="yg-hp" id="ygHp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        (window.YP && YP.consentLine ? YP.consentLine() : '') + '<div class="yg-actions"><button class="yg-btn" type="button" id="ygGo">' + esc(t('prSend')) + '</button></div><div class="yg-msg" id="ygMsg"></div>');
      var msg = m.querySelector('#ygMsg'), go = m.querySelector('#ygGo');
      go.onclick = async function () {
        var em = m.querySelector('#ygEmail').value.trim().toLowerCase();
        if (m.querySelector('#ygHp').value) return;
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || em.length > 254) { msg.className = 'yg-msg'; msg.textContent = t('prBad'); return; }
        go.disabled = true; msg.textContent = '';
        try {
          await YB.submit('pass_enquiries', { email: em, pass_type: type, source: source || 'website', user_id: (sess() || {}).uid || null });
          msg.className = 'yg-msg ok'; msg.textContent = t('prDone');
        } catch (e) {
          if (e && (e.status === 409 || /duplicate|unique/i.test(e.message || ''))) { msg.className = 'yg-msg ok'; msg.textContent = t('prAlready'); }
          else { msg.className = 'yg-msg'; msg.textContent = t('prFail'); go.disabled = false; }
        }
      };
    }
  };

  // ---- Feedback widget ----
  var fb = { rating: 0, pay: '', comment: '', existing: false, done: false, msg: '', ok: false };
  // The same feedback widget lives on the heritage page and at the end of the VR page. The saved answer is kept in
  // Supabase (per user) and mirrored in localStorage so a visitor who answered on one page sees it instantly on the other.
  var FB_KEY = 'yaazhai_fb_mamandur_v1';
  function fbRead() { try { var o = JSON.parse(localStorage.getItem(FB_KEY) || 'null'), s = sess(); return o && s && o.uid === s.uid ? o : null; } catch (e) { return null; } }
  function fbWrite() { try { var s = sess(); if (s && fb.rating && fb.pay) { fb.t = Date.now(); localStorage.setItem(FB_KEY, JSON.stringify({ uid: s.uid, rating: fb.rating, pay: fb.pay, comment: fb.comment || '', t: fb.t })); } } catch (e) {} }
  function fbApply(o) { if (!o || (fb.t && o.t <= fb.t)) return false; fb.t = o.t || 0; fb.rating = o.rating; fb.pay = o.pay; fb.comment = o.comment || ''; fb.existing = true; return true; }
  function renderFb() {
    var host = document.getElementById('yaazhaiFeedback'); if (!host) return;
    var stars = '', i;
    for (i = 1; i <= 5; i++) stars += '<button type="button" class="yg-star' + (fb.rating >= i ? ' on' : '') + '" data-r="' + i + '" aria-label="' + i + ' / 5">★</button>';
    var opts = ['yes', 'maybe', 'no'].map(function (k) { return '<button type="button" class="yg-opt' + (fb.pay === k ? ' on' : '') + '" data-p="' + k + '">' + esc(t(k)) + '</button>'; }).join('');
    host.innerHTML = '<div class="yg-card" data-lang-ignore="1"><div class="yg-eyebrow">' + esc(t('fbEyebrow')) + '</div><h2>' + esc(t('fbTitle')) + '</h2><p>' + esc(t('fbSub')) + '</p>' +
      '<div class="yg-q">' + esc(t('fbRate')) + '</div><div class="yg-stars" role="group">' + stars + '</div>' +
      '<div class="yg-q">' + esc(t('fbPay')) + '</div><div class="yg-opts" role="group">' + opts + '</div>' +
      '<textarea id="ygComment" maxlength="1000" placeholder="' + esc(t('fbComment')) + '">' + esc(fb.comment) + '</textarea>' +
      '<div class="yg-actions"><button class="yg-btn" type="button" id="ygSend">' + esc(fb.existing || fb.done ? t('fbUpdate') : t('fbSend')) + '</button>' +
      '<button class="yg-btn alt" type="button" id="ygShareBtn">' + esc(t('share')) + '</button></div>' +
      '<div class="yg-msg' + (fb.ok ? ' ok' : '') + '" id="ygFbMsg">' + esc(fb.msg) + '</div></div>';
    host.querySelectorAll('.yg-star').forEach(function (b) { b.onclick = function () { fb.rating = +b.dataset.r; fb.comment = host.querySelector('#ygComment').value; renderFb(); }; });
    host.querySelectorAll('.yg-opt').forEach(function (b) { b.onclick = function () { fb.pay = b.dataset.p; fb.comment = host.querySelector('#ygComment').value; renderFb(); }; });
    host.querySelector('#ygShareBtn').onclick = function () { YG.share(); };
    host.querySelector('#ygSend').onclick = async function () {
      var btn = this; fb.comment = host.querySelector('#ygComment').value.trim();
      var s = sess(); if (!s) { fb.ok = false; fb.msg = t('fbLogin'); renderFb(); return; }
      if (!fb.rating || !fb.pay) { fb.ok = false; fb.msg = t('fbNeed'); renderFb(); return; }
      btn.disabled = true;
      try {
        await YB.rest('feedback?on_conflict=user_id,site', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
          body: { user_id: s.uid, email: s.email, site: 'mamandur', rating: fb.rating, would_pay: fb.pay, comment: fb.comment || null, updated_at: new Date().toISOString() } });
        fb.done = true; fb.ok = true; fb.msg = t('fbThanks'); fbWrite(); track('feedbackSent');
      } catch (e) { fb.ok = false; fb.msg = t('fbFail'); }
      renderFb();
    };
  }
  function initFb() {
    if (!document.getElementById('yaazhaiFeedback')) return;
    var s = sess(); fbApply(fbRead()); renderFb();
    if (s && window.YB && YB.rest) {
      YB.rest('feedback?user_id=eq.' + encodeURIComponent(s.uid) + '&site=eq.mamandur&select=rating,would_pay,comment').then(function (r) {
        if (r && r[0]) { fb.rating = r[0].rating; fb.pay = r[0].would_pay; fb.comment = r[0].comment || ''; fb.existing = true; fbWrite(); renderFb(); }
      }).catch(function () {});
    }
    // another tab (e.g. the heritage page) saved an answer: show it here straight away
    window.addEventListener('storage', function (e) { if (e.key === FB_KEY && fbApply(fbRead())) renderFb(); });
    // coming back to this page from the other one (back button / bfcache): pick up the latest saved answer
    function pull() { if (fbApply(fbRead())) renderFb(); }
    window.addEventListener('pageshow', pull);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pull(); });
  }

  // ---- static text hooks ----
  function paint() {
    document.querySelectorAll('[data-yg]').forEach(function (el) { el.textContent = t(el.getAttribute('data-yg')); });
    document.querySelectorAll('[data-yg-next]').forEach(function (el) { el.textContent = nextLabel(); });
    renderFb();
  }
  function boot() {
    document.querySelectorAll('[data-yg],[data-yg-next]').forEach(function (el) { el.setAttribute('data-lang-ignore', '1'); });
    initFb(); paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-yg-share]'); if (b) { e.preventDefault(); YG.share(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
