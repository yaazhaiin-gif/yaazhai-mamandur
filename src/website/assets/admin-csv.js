/* YAAZHAI admin: "Download CSV" for every data table and every graph/chart, plus summary + download-all.
   Read-only add-on: it reads what the dashboard already shows (and the loaded DATA) and never writes anything. */
(function () {
  var DAY = 86400000;
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function iso(v) { if (!v) return ''; var d = new Date(v); return isNaN(d.getTime()) ? '' : d.toISOString(); }
  function q(v) {
    v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
    if (/^[=+\-@]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = "'" + v;           // stop spreadsheet formula injection
    return '"' + v.replace(/"/g, '""') + '"';
  }
  function toCsv(rows) { return rows.map(function (r) { return r.map(q).join(','); }).join('\r\n'); }
  function save(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' }));
    a.download = 'yaazhai-' + name + '-' + today() + '.csv'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function D() { try { return typeof DATA !== 'undefined' ? DATA : null; } catch (e) { return null; } }
  function pctNum(t) { var m = String(t).match(/-?\d+(\.\d+)?(?=\s*%)/); return m ? m[0] : ''; }

  /* ---------- tables (read the DOM, so the CSV always matches what is on screen) ---------- */
  function cellText(td) {
    var c = td.cloneNode(true);
    [].forEach.call(c.querySelectorAll('img,button,script,style,.bar'), function (n) { n.remove(); });
    [].forEach.call(c.querySelectorAll('select'), function (s) { var o = s.options[s.selectedIndex]; s.replaceWith(document.createTextNode(o ? o.text : '')); });
    [].forEach.call(c.querySelectorAll('.progress-head'), function (h) { h.textContent = [].map.call(h.children, function (x) { return x.textContent.trim(); }).join(' · '); });
    [].forEach.call(c.querySelectorAll('div,p,br'), function (n) { n.insertAdjacentText('beforebegin', ' | '); });
    return c.textContent.replace(/\s+/g, ' ').replace(/^\s*\|\s*/, '').trim();
  }
  function tableRows(tbodyId) {
    var tb = document.getElementById(tbodyId); if (!tb) return [];
    var table = tb.closest('table'), heads = [].map.call(table.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    var keep = heads.map(function (h) { return !/^action$/i.test(h); });
    var out = [heads.filter(function (h, i) { return keep[i]; })];
    [].forEach.call(tb.querySelectorAll('tr'), function (tr) {
      var tds = [].slice.call(tr.children); if (!tds.length || tds[0].hasAttribute('colspan') || tds[0].classList.contains('empty')) return;
      out.push(tds.map(cellText).filter(function (_, i) { return keep[i] !== false; }));
    });
    return out;
  }
  /* richer, raw-number version of the main users table */
  function usersRows() {
    var d = D(); if (!d || !d.us || !d.us.length) return tableRows('body');
    var FEAT = ['audioPlays', 'modelInteractions', 'arLaunches', 'fieldPhotos', 'inscriptionInteractions', 'languageChanges', 'shares', 'feedbackSent'];
    var total = (typeof STAGES !== 'undefined') ? STAGES.length : 10;
    var out = [['email', 'name', 'sign_in_method', 'registered_at', 'last_login_at', 'active_seconds', 'sessions', 'vr_launches', 'vr_seconds', 'stages_reached', 'stages_total', 'progress_percent', 'interactions_total'].concat(FEAT.map(function (f) { return 'feature_' + f; }), ['account_type', 'stages_list'])];
    d.us.forEach(function (u) {
      var r = (d.times || {})[u.email] || {}, pr = r.progress || [], f = r.features || {};
      var g = u.provider === 'google' || (d.ac || []).some(function (x) { return x.email === u.email && x.provider === 'google'; });
      var inter = Object.keys(f).reduce(function (n, k) { return n + (Number(f[k]) || 0); }, 0);
      out.push([u.email, u.name || '', g ? 'Google' : 'Email', iso(u.createdAt), iso(u.lastLoginAt), Math.round((r.totalMs || 0) / 1000), r.sessions || 0, r.vrLaunches || 0, Math.round((r.vrTimeMs || 0) / 1000), pr.length, total, total ? Math.round(pr.length / total * 100) : 0, inter]
        .concat(FEAT.map(function (k) { return Number(f[k]) || 0; }), [u.isAdmin ? 'Administrator' : 'User', pr.join('; ')]));
    });
    return out;
  }

  /* ---------- graphs / charts ---------- */
  function barRows(id, h1, h2) {
    var el = document.getElementById(id), out = [[h1, h2, 'bar_percent']]; if (!el) return out;
    [].forEach.call(el.querySelectorAll('.progress-row'), function (r) {
      var b = r.querySelector('.bar i'), v = r.querySelector('.progress-head strong');
      out.push([r.querySelector('.progress-head span').textContent.trim(), v ? v.textContent.trim() : '', b ? pctNum(b.style.width) : '']);
    });
    return out;
  }
  function gDaily() {
    var el = document.getElementById('gDaily'), out = [['date', 'new_accounts']]; if (!el) return out;
    var start = new Date().setHours(0, 0, 0, 0), kids = [].slice.call(el.children);
    kids.forEach(function (k, i) {
      var t = (k.getAttribute('title') || ''), m = t.match(/:\s*(\d+)\s*$/), d = new Date(start - (kids.length - 1 - i) * DAY);
      out.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), m ? m[1] : 0]);
    });
    return out;
  }
  function funnel() {
    var rows = barRows('funnel', 'step', 'people'), out = [['step', 'people', 'percent_of_registered']];
    rows.slice(1).forEach(function (r) { var m = String(r[1]).match(/^(\d+)/); out.push([r[0], m ? m[1] : r[1], r[2]]); });
    return out;
  }
  function features() {
    var el = document.getElementById('featureList'), out = [['feature', 'total_interactions', 'bar_percent_of_top']]; if (!el) return out;
    [].forEach.call(el.querySelectorAll('.feature'), function (f) { var b = f.querySelector('.bar i'); out.push([f.querySelector('span').textContent.trim(), f.querySelector('strong').textContent.trim(), b ? pctNum(b.style.width) : '']); });
    return out;
  }
  function feedbackAll() {
    var d = D(), out = [['received_at', 'email', 'rating_out_of_5', 'would_pay', 'comment']];
    if (d && d.fb) d.fb.forEach(function (f) { out.push([iso(f.created_at), f.email || '', f.rating, f.would_pay, f.comment || '']); });
    return out;
  }
  function loginsAll() {
    var d = D(), out = [['signed_in_at', 'email', 'method']];
    if (d && d.ac) d.ac.forEach(function (a) { out.push([iso(a.time), a.email || '', a.provider === 'google' ? 'Google' : 'Email']); });
    return out;
  }
  function summary() {
    var out = [['section', 'metric', 'value']];
    [].forEach.call(document.querySelectorAll('.stat,.metric,.ret'), function (n) {
      var v = n.querySelector('b,strong'), l = n.querySelector('span,small'), card = n.closest('section.card'), h = card && card.querySelector('h2');
      if (v && l) out.push([h ? h.textContent.trim() : 'Overview', l.textContent.trim(), v.textContent.trim()]);
    });
    return out;
  }

  var TABLES = [
    ['qrByCode', 'qr-by-code', 'QR codes: page opens and sign-ins'], ['qrRows', 'qr-signins', 'Who signed in through a QR code'],
    ['delBody', 'deleted-accounts', 'Deleted accounts'], ['reqBody', 'privacy-requests', 'Privacy requests'],
    ['enqBody', 'pass-preregistrations', 'Pass pre-registrations'], ['body', 'user-progress-engagement', 'User progress and engagement']
  ];
  var GRAPHS = [
    ['gMethods', 'signin-methods', 'Sign-ins by method', function () { return barRows('gMethods', 'method', 'sign_ins'); }],
    ['gDaily', 'new-accounts-14-days', 'New accounts, last 14 days', gDaily],
    ['funnel', 'free-to-pass-funnel', 'Free-to-pass funnel', funnel],
    ['fbList', 'mamandur-feedback', 'Mamandur feedback (all responses)', feedbackAll],
    ['stageProgress', 'experience-progress', 'Experience progress by stage', function () { return barRows('stageProgress', 'stage', 'users_reached_percent'); }],
    ['featureList', 'feature-engagement', 'Feature engagement', features],
    ['list', 'login-activity', 'Recent login activity (all loaded)', loginsAll]
  ];
  var SOURCES = []; // {name,title,build}
  TABLES.forEach(function (t) { SOURCES.push({ id: t[0], kind: 'table', name: t[1], title: t[2], build: t[0] === 'body' ? usersRows : function () { return tableRows(t[0]); } }); });
  GRAPHS.forEach(function (g) { SOURCES.push({ id: g[0], kind: 'graph', name: g[1], title: g[2], build: g[3] }); });

  /* ---------- UI ---------- */
  var css = document.createElement('style');
  css.textContent = '.csvbar{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin:12px 0 0}.csvbar small{color:#806b5d;font-size:11px}' +
    '.csvbtn{display:inline-flex;align-items:center;gap:7px;border:1px solid #bc8c68;background:#fffaf6;color:#8e6347;border-radius:999px;padding:8px 15px;font:700 11.5px Arial,sans-serif;letter-spacing:.04em;cursor:pointer;transition:background .2s,color .2s}' +
    '.csvbtn:hover{background:#bc8c68;color:#fff}.csvbtn svg{width:14px;height:14px}.csvbtn:disabled{opacity:.5;cursor:default}';
  document.head.appendChild(css);
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 20h16"/></svg>';
  function btn(label, onclick) { var b = document.createElement('button'); b.type = 'button'; b.className = 'csvbtn'; b.innerHTML = ICON + '<span>' + label + '</span>'; b.onclick = onclick; return b; }
  function count(rows) { return Math.max(0, rows.length - 1); }

  function mount() {
    SOURCES.forEach(function (s) {
      var el = document.getElementById(s.id); if (!el || el.__csv) return; el.__csv = true;
      var bar = document.createElement('div'); bar.className = 'csvbar'; bar.setAttribute('data-lang-ignore', '1');
      var small = document.createElement('small'); bar.appendChild(small);
      bar.appendChild(btn(s.kind === 'table' ? 'Download CSV' : 'Download graph data (CSV)', function () { save(s.name, toCsv(s.build())); }));
      s.small = small;
      if (s.kind === 'table') { var wrap = el.closest('.table-wrap'); wrap.parentNode.insertBefore(bar, wrap); }
      else el.parentNode.insertBefore(bar, el.nextSibling);
    });
    var act = document.querySelector('.hero .actions');
    if (act && !act.__csv) {
      act.__csv = true; var logout = document.getElementById('logout');
      var b1 = btn('SUMMARY CSV', function () { save('summary-metrics', toCsv(summary())); });
      var b2 = btn('DOWNLOAD ALL DATA', function () {
        var rows = [['# Summary metrics']].concat(summary(), [[]]);
        SOURCES.forEach(function (s) { rows.push(['# ' + s.title + (s.kind === 'graph' ? ' (graph data)' : '')]); s.build().forEach(function (r) { rows.push(r); }); rows.push([]); });
        save('all-data', toCsv(rows));
      });
      act.insertBefore(b1, logout); act.insertBefore(b2, logout);
    }
    refresh();
  }
  function refresh() { SOURCES.forEach(function (s) { if (s.small) { try { var n = count(s.build()), txt = n + (n === 1 ? ' row' : ' rows'); if (s.small.textContent !== txt) s.small.textContent = txt; } catch (e) {} } }); }
  var t = 0; try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(refresh, 500); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
