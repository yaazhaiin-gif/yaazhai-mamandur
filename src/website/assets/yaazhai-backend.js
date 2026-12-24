/* YAAZHAI backend client — talks to Supabase over plain REST (no external library). */
(function () {
  var cfg = window.YAAZHAI_SUPABASE || {};
  var SB = 'yaazhai_sb_v1', SESSION = 'yaazhai_session_v3', TIME = 'yaazhai_time_spent_v3', OAUTH_NEXT = 'yaazhai_oauth_next';
  var ready = !!cfg.url && !!cfg.anonKey && cfg.url.indexOf('YOUR-') < 0 && cfg.anonKey.indexOf('YOUR-') < 0;
  // Remove legacy browser-only accounts (they held password hashes in localStorage).
  try { localStorage.removeItem('yaazhai_users_v3'); localStorage.removeItem('yaazhai_login_activity_v3'); } catch (e) {}

  // Sign-in is kept in localStorage so one login works in every tab and page (home, Mamandur, VR, Privacy Centre)
  // and survives closing the browser. Older per-tab (sessionStorage) sign-ins are migrated automatically.
  (function migrate() {
    try { [SB, SESSION].forEach(function (k) { if (!localStorage.getItem(k) && sessionStorage.getItem(k)) localStorage.setItem(k, sessionStorage.getItem(k)); sessionStorage.removeItem(k); }); } catch (e) {}
  })();
  function jget(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function jdel(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  function fail(msg, status) { var e = new Error(msg); e.status = status; return e; }

  async function raw(path, opt) {
    if (!ready) throw fail('Supabase is not configured. Edit assets/supabase-config.js.');
    opt = opt || {};
    var h = { apikey: cfg.anonKey, 'Content-Type': 'application/json' };
    if (opt.token) h.Authorization = 'Bearer ' + opt.token;
    if (opt.prefer) h.Prefer = opt.prefer;
    var r = await fetch(cfg.url + path, { method: opt.method || 'GET', headers: h, keepalive: !!opt.keepalive,
      body: opt.body === undefined ? undefined : JSON.stringify(opt.body) });
    var t = await r.text(), d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
    if (!r.ok) throw fail((d && (d.msg || d.message || d.error_description || d.error)) || ('Request failed (' + r.status + ')'), r.status);
    return d;
  }

  function store(tok) {
    if (!tok || !tok.access_token) return null;
    var s = { access_token: tok.access_token, refresh_token: tok.refresh_token,
      expires_at: tok.expires_at || Math.floor(Date.now() / 1000) + (tok.expires_in || 3600),
      uid: tok.user && tok.user.id, email: tok.user && tok.user.email };
    jset(SB, s); return s;
  }
  async function token() {
    var s = jget(SB); if (!s) return null;
    if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
    try {
      var t = await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } });
      t.user = t.user || { id: s.uid, email: s.email }; return store(t).access_token;
    } catch (e) {
      // Another tab may have refreshed the token a moment ago (refresh tokens rotate): use its result before giving up.
      var again = jget(SB);
      if (again && again.access_token && again.expires_at - 30 > Date.now() / 1000) return again.access_token;
      // Only a definite rejection signs the person out; a network hiccup keeps them signed in.
      if (e && (e.status === 400 || e.status === 401 || e.status === 403)) { signOutLocal(); }
      return null;
    }
  }
  function signOutLocal() { jdel(SB); jdel(SESSION); }
  function rest(path, opt) { return token().then(function (t) { if (!t) throw fail('Not signed in', 401); opt = opt || {}; opt.token = t; return raw('/rest/v1/' + path, opt); }); }

  // Record a sign-in. Works before AND after supabase/schema_v3_google.sql is run (the provider column is optional).
  async function logLogin(s, provider) {
    var base = { user_id: s.uid, email: String(s.email).toLowerCase() };
    try { await rest('login_activity', { method: 'POST', prefer: 'return=minimal', body: Object.assign({ provider: provider }, base) }); }
    catch (e) { try { await rest('login_activity', { method: 'POST', prefer: 'return=minimal', body: base }); } catch (e2) {} }
  }

  // ---- QR attribution: if the visitor arrived through a YAAZHAI QR code, record it against their account (needs supabase/schema_v5_qr.sql). ----
  var QRK = 'yaazhai_qr';
  async function logQr(s) {
    try {
      var q = jget(QRK);
      if (!q || !q.c || Date.now() - q.t > 2 * 3600 * 1000) return;
      await rest('qr_logins', { method: 'POST', prefer: 'return=minimal', body: { user_id: s.uid, email: String(s.email).toLowerCase(), code: String(q.c).slice(0, 40) } });
    } catch (e) {} finally { try { localStorage.removeItem(QRK); } catch (e2) {} }
  }

  // ---- Privacy & consent (DPDP) ----
  var CONSENT = 'yaazhai_consent_v1', CONSENT_VERSION = '2026-12';
  function localConsent() { try { var c = JSON.parse(localStorage.getItem(CONSENT) || 'null'); return c && c.status === 'agreed' ? c : null; } catch (e) { return null; } }
  // After sign-in, store the consent the visitor gave on the site against their account (best effort; needs schema_v4_privacy.sql).
  async function syncConsent(s) {
    try {
      var c = localConsent(); if (!c || !s) return;
      var done = localStorage.getItem(CONSENT + '_synced') || ''; if (done === s.uid + ':' + c.version) return;
      await rest('rpc/record_consent', { method: 'POST', body: { p_version: c.version || CONSENT_VERSION, p_at: c.at || null } });
      localStorage.setItem(CONSENT + '_synced', s.uid + ':' + c.version);
    } catch (e) {}
  }

  async function getProfile(uid) { var r = await rest('profiles?id=eq.' + uid + '&select=*'); return r && r[0]; }

  async function pullStats(uid, email) {         // seed this browser with the server copy (keeps the larger values)
    try {
      var r = await rest('user_stats?user_id=eq.' + uid + '&select=*'); if (!r || !r[0]) return;
      var s = r[0], all = JSON.parse(localStorage.getItem(TIME) || '{}'), l = all[email] || {};
      var prog = Array.from(new Set((l.progress || []).concat(s.progress || []))), feat = Object.assign({}, s.features || {});
      Object.keys(l.features || {}).forEach(function (k) { feat[k] = Math.max(Number(feat[k]) || 0, Number(l.features[k]) || 0); });
      all[email] = { totalMs: Math.max(l.totalMs || 0, s.total_ms || 0), sessions: Math.max(l.sessions || 0, s.sessions || 0),
        vrLaunches: Math.max(l.vrLaunches || 0, s.vr_launches || 0), vrTimeMs: Math.max(l.vrTimeMs || 0, s.vr_time_ms || 0),
        lastActiveAt: l.lastActiveAt || s.last_active_at, progress: prog, features: feat };
      localStorage.setItem(TIME, JSON.stringify(all));
    } catch (e) {}
  }

  var lastPush = '';
  async function pushStats(keepalive) {
    try {
      var s = jget(SB), ses = jget(SESSION); if (!s || !ses) return;
      var all = JSON.parse(localStorage.getItem(TIME) || '{}'), r = all[String(ses.email).toLowerCase()]; if (!r) return;
      var body = { user_id: s.uid, total_ms: Math.round(r.totalMs || 0), sessions: r.sessions || 0, vr_launches: r.vrLaunches || 0,
        vr_time_ms: Math.round(r.vrTimeMs || 0), progress: r.progress || [], features: r.features || {}, last_active_at: r.lastActiveAt || new Date().toISOString() };
      var sig = JSON.stringify(body); if (sig === lastPush) return; lastPush = sig;
      await rest('user_stats?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: body, keepalive: !!keepalive });
    } catch (e) { lastPush = ''; }
  }

  var YB = {
    ready: ready,
    session: function () { return jget(SESSION); },
    async signUp(email, password) {
      var d = await raw('/auth/v1/signup', { method: 'POST', body: { email: email, password: password } });
      return { needsConfirm: !d.access_token };
    },
    async signIn(email, password) {
      var t = await raw('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email, password: password } });
      var s = store(t), p = await getProfile(s.uid);
      if (p && p.blocked) { signOutLocal(); throw fail('This account has been disabled. Please contact YAAZHAI.'); }
      jset(SESSION, { email: String(s.email).toLowerCase(), uid: s.uid, at: new Date().toISOString() });
      await logLogin(s, 'email');
      await logQr(s);
      await pullStats(s.uid, String(s.email).toLowerCase());
      syncConsent(s);
      return { isAdmin: !!(p && p.is_admin) };
    },
    // ---- Sign in with Google (Supabase OAuth). Google has already verified the email, so no confirmation mail is needed. ----
    signInWithGoogle: function (next) {
      if (!ready) throw fail('Supabase is not configured. Edit assets/supabase-config.js.');
      try { sessionStorage.setItem(OAUTH_NEXT, next || 'heritage.html'); } catch (e) {}
      var back = location.origin + location.pathname.replace(/[^/]*$/, '') + 'login.html';
      location.href = cfg.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(back) + '&prompt=select_account';
    },
    // Call on login.html. Returns null when this is not a Google return; otherwise a promise of { isAdmin, next }.
    completeOAuth: function () {
      var h = new URLSearchParams(location.hash.replace(/^#/, '')), q = new URLSearchParams(location.search);
      var err = h.get('error_description') || q.get('error_description');
      if (err && (h.get('error') || q.get('error'))) { history.replaceState(null, '', location.pathname); return Promise.reject(fail(err.replace(/\+/g, ' '))); }
      if (!h.get('access_token') || h.get('type') === 'recovery') return null;
      var tok = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: Number(h.get('expires_in')) || 3600 };
      history.replaceState(null, '', location.pathname + location.search);
      return (async function () {
        var u = await raw('/auth/v1/user', { token: tok.access_token });
        tok.user = u; var s = store(tok), p = await getProfile(s.uid);
        if (p && p.blocked) { signOutLocal(); throw fail('This account has been disabled. Please contact YAAZHAI.'); }
        jset(SESSION, { email: String(s.email).toLowerCase(), uid: s.uid, at: new Date().toISOString() });
        await logLogin(s, 'google');
        await logQr(s);
        await pullStats(s.uid, String(s.email).toLowerCase());
        syncConsent(s);
        var next = 'heritage.html'; try { next = sessionStorage.getItem(OAUTH_NEXT) || next; sessionStorage.removeItem(OAUTH_NEXT); } catch (e) {}
        return { isAdmin: !!(p && p.is_admin), next: next };
      })();
    },
    recover: function (email, redirectTo) {
      return raw('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirectTo), { method: 'POST', body: { email: email } });
    },
    // Called on login.html when Supabase redirects back with #access_token=...&type=recovery
    acceptRecoveryHash: function () {
      var h = new URLSearchParams(location.hash.replace(/^#/, ''));
      if (h.get('type') !== 'recovery' || !h.get('access_token')) return false;
      jset(SB + '_recovery', { access_token: h.get('access_token') });
      history.replaceState(null, '', location.pathname); return true;
    },
    async setNewPassword(password) {
      var r = jget(SB + '_recovery'); if (!r) throw fail('Recovery link expired. Request a new one.');
      await raw('/auth/v1/user', { method: 'PUT', token: r.access_token, body: { password: password } });
      jdel(SB + '_recovery');
    },
    isAdmin: async function () { var s = jget(SB); if (!s) return false; var p = await getProfile(s.uid); return !!(p && p.is_admin && !p.blocked); },
    rest: rest,
    qrAttach: function () { var s = jget(SB); return s ? logQr(s) : Promise.resolve(); },
    // Insert that works signed-in OR anonymous (used by pre-registration). 409 = already exists.
    submit: async function (table, body) {
      var t = null; try { if (jget(SB)) t = await token(); } catch (e) {}
      body = Object.assign({}, body); if (!t) delete body.user_id;
      return raw('/rest/v1/' + table, { method: 'POST', token: t, prefer: 'return=minimal', body: body });
    },
    pushStats: pushStats,
    // ---- Privacy Centre ----
    consentVersion: CONSENT_VERSION,
    localConsent: localConsent,
    signedIn: function () { var s = jget(SESSION); return !!(s && s.email && jget(SB)); },
    // Details held by the authentication system: email, verified date, created date, Google name/photo.
    authUser: async function () { var t = await token(); if (!t) throw fail('Not signed in', 401); return raw('/auth/v1/user', { token: t }); },
    profile: async function () { var s = jget(SB); if (!s) return null; try { return await getProfile(s.uid); } catch (e) { return null; } },
    syncConsent: function () { return syncConsent(jget(SB)); },
    // Permanently deletes the signed-in person's account (see supabase/schema_v4_privacy.sql), then signs them out of this browser.
    deleteMyAccount: async function (reason) {
      await rest('rpc/delete_my_account', { method: 'POST', body: { p_reason: reason || null } });
      signOutLocal(); try { localStorage.removeItem(CONSENT + '_synced'); } catch (e) {}
    },
    sendPrivacyRequest: async function (type, message) {
      var s = jget(SB), ses = jget(SESSION); if (!s) throw fail('Not signed in', 401);
      return rest('privacy_requests', { method: 'POST', prefer: 'return=minimal', body: { user_id: s.uid, email: String(ses && ses.email || s.email).toLowerCase(), request_type: type, message: String(message || '').slice(0, 2000) || null } });
    },
    signOut: async function () {
      try { await pushStats(true); var t = await token(); if (t) await raw('/auth/v1/logout', { method: 'POST', token: t }); } catch (e) {}
      signOutLocal();
    }
  };
  window.YB = YB;

  // Quietly renew the sign-in on every page load so people stay logged in across pages and visits.
  if (ready && jget(SB)) setTimeout(function () { token().catch(function () {}); }, 800);

  // Background sync of analytics for signed-in users (heritage + VR pages)
  if (ready && jget(SB)) {
    setInterval(function () { if (document.visibilityState === 'visible') pushStats(); }, 20000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pushStats(true); });
    window.addEventListener('pagehide', function () { pushStats(true); });
    setTimeout(pushStats, 4000);
  }
})();
