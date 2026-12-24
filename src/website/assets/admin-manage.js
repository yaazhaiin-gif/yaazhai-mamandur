/* YAAZHAI admin: download one person's data, and edit / delete records from the dashboard.
   Editing needs supabase/schema_v6_admin_edit.sql to be run once. */
(function () {
  var css = document.createElement('style');
  css.textContent = '.rowact{white-space:nowrap}.rowact .mini,.mini{border:1px solid #bc8c68;background:#fffaf6;color:#8e6347;border-radius:999px;padding:6px 11px;font:700 10.5px Arial,sans-serif;letter-spacing:.05em;cursor:pointer;margin:2px 3px 2px 0}.mini:hover{background:#bc8c68;color:#fff}' +
    '.rowact .btn.danger{padding:6px 11px;font-size:10.5px;margin:2px 0}' +
    '.am-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(35,25,20,.65);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.am-box{width:min(560px,100%);max-height:92vh;overflow:auto;background:#fffaf6;border:1px solid #e8d3c3;border-radius:20px;box-shadow:0 30px 80px rgba(0,0,0,.45);padding:22px;font-family:Arial,sans-serif;color:#49382e}' +
    '.am-box h3{margin:0 0 4px;font:700 20px Georgia,serif;color:#8e6347}.am-box .am-sub{margin:0 0 14px;color:#806b5d;font-size:12.5px;line-height:1.5}' +
    '.am-box label{display:block;margin:12px 0 5px;font:700 11px Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8e6347}' +
    '.am-box input[type=text],.am-box input[type=number],.am-box select,.am-box textarea{width:100%;box-sizing:border-box;border:1px solid #e0c9b8;border-radius:12px;padding:10px 12px;font:14px Arial,sans-serif;background:#fff;color:#49382e}' +
    '.am-box textarea{min-height:90px;resize:vertical}.am-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.am-checks{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}.am-checks label{display:flex;gap:8px;align-items:center;margin:0;text-transform:none;letter-spacing:0;font:13px Arial,sans-serif;color:#49382e}' +
    '.am-note{margin-top:14px;padding:10px 12px;border-radius:12px;background:#f5e5d9;color:#806b5d;font-size:12px;line-height:1.5}.am-act{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}.am-act button{border-radius:999px;padding:11px 20px;font:700 12px Arial,sans-serif;letter-spacing:.06em;cursor:pointer;border:1px solid #bc8c68}' +
    '.am-save{background:#8e6347;color:#fff}.am-cancel{background:#fffaf6;color:#8e6347}@media(max-width:520px){.am-grid,.am-checks{grid-template-columns:1fr}}';
  document.head.appendChild(css);

  function q(v) { v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); if (/^[=+\-@]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function iso(v) { if (!v) return ''; var d = new Date(v); return isNaN(d.getTime()) ? '' : d.toISOString(); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function refreshAll() { var b = document.getElementById('refresh'); if (b) b.click(); }
  function fail(e) { alert('Could not save: ' + (e && e.message ? e.message : e)); }
  var NEED = 'Nothing was changed. Run supabase/schema_v6_admin_edit.sql once in the Supabase SQL Editor to allow editing, then try again.';

  /* PATCH and confirm a row was really changed (row-level security silently ignores blocked writes) */
  async function patch(path, body) {
    var r = await YB.rest(path, { method: 'PATCH', prefer: 'return=representation', body: body });
    if (!r || !r.length) throw new Error(NEED);
    return r;
  }

  /* ---------- form dialog ---------- */
  function form(title, sub, fields, note, onSave) {
    var ov = document.createElement('div'); ov.className = 'am-ov'; ov.setAttribute('data-lang-ignore', '1');
    var html = '<div class="am-box" role="dialog" aria-modal="true"><h3></h3><p class="am-sub"></p><form id="amForm" autocomplete="off">';
    fields.forEach(function (f, i) {
      if (f.type === 'checks') { html += '<label>' + f.label + '</label><div class="am-checks">' + f.options.map(function (o, j) { return '<label><input type="checkbox" data-f="' + i + '" value="' + o[0] + '"' + (f.value.indexOf(o[0]) > -1 ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('') + '</div>'; return; }
      if (f.type === 'group') { html += '<label>' + f.label + '</label><div class="am-grid">' + f.fields.map(function (g, j) { return '<div><label style="margin-top:6px;text-transform:none;letter-spacing:0;font-weight:400">' + g.label + '</label><input type="number" min="0" step="' + (g.step || 1) + '" data-f="' + i + '.' + j + '" value="' + g.value + '"></div>'; }).join('') + '</div>'; return; }
      html += '<label>' + f.label + '</label>';
      if (f.type === 'select') html += '<select data-f="' + i + '">' + f.options.map(function (o) { return '<option value="' + o[0] + '"' + (String(f.value) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>';
      else if (f.type === 'textarea') html += '<textarea data-f="' + i + '" maxlength="' + (f.max || 1000) + '"></textarea>';
      else html += '<input type="' + (f.type || 'text') + '" data-f="' + i + '"' + (f.type === 'number' ? ' min="0"' : '') + '>';
    });
    html += '</form>' + (note ? '<div class="am-note"></div>' : '') + '<div class="am-act"><button type="button" class="am-cancel">CANCEL</button><button type="button" class="am-save">SAVE CHANGES</button></div></div>';
    ov.innerHTML = html; document.body.appendChild(ov);
    ov.querySelector('h3').textContent = title; ov.querySelector('.am-sub').textContent = sub || ''; if (note) ov.querySelector('.am-note').textContent = note;
    fields.forEach(function (f, i) { if (f.type === 'text' || f.type === 'textarea' || f.type === 'email' || f.type === 'number') { var el = ov.querySelector('[data-f="' + i + '"]'); if (el) el.value = f.value == null ? '' : f.value; } });
    function close() { ov.remove(); }
    ov.querySelector('.am-cancel').onclick = close; ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.am-save').onclick = async function () {
      var out = fields.map(function (f, i) {
        if (f.type === 'checks') return [].map.call(ov.querySelectorAll('input[data-f="' + i + '"]:checked'), function (c) { return c.value; });
        if (f.type === 'group') return f.fields.map(function (g, j) { return Number(ov.querySelector('[data-f="' + i + '.' + j + '"]').value) || 0; });
        var el = ov.querySelector('[data-f="' + i + '"]'); return el.value;
      });
      var btn = ov.querySelector('.am-save'); btn.disabled = true; btn.textContent = 'SAVING…';
      try { await onSave(out); close(); refreshAll(); } catch (e) { btn.disabled = false; btn.textContent = 'SAVE CHANGES'; fail(e); }
    };
    var first = ov.querySelector('input,select,textarea'); if (first) first.focus();
  }

  var FEATS = [['audioPlays', 'Audio narration'], ['modelInteractions', '3D / model interactions'], ['arLaunches', 'AR launches'], ['fieldPhotos', 'Field photographs'], ['inscriptionInteractions', 'Inscription exploration'], ['languageChanges', 'Language changes'], ['shares', 'Shares'], ['feedbackSent', 'Feedback sent']];

  /* ---------- download ONE person's data ---------- */
  window.dlUser = async function (id) {
    var u = DATA.us.find(function (x) { return x.id === id; }); if (!u) return;
    var r = DATA.times[u.email] || {}, f = r.features || {}, rows = [];
    function sec(t) { if (rows.length) rows.push([]); rows.push(['# ' + t]); }
    sec('Account'); rows.push(['field', 'value']);
    [['email', u.email], ['name', u.name], ['user_id', u.id], ['sign_in_method', u.provider === 'google' ? 'Google' : 'Email'], ['registered_at', iso(u.createdAt)], ['last_login_at', iso(u.lastLoginAt)], ['account_type', u.isAdmin ? 'Administrator' : 'User']].forEach(function (x) { rows.push(x); });
    sec('Usage'); rows.push(['metric', 'value']);
    [['active_seconds', Math.round((r.totalMs || 0) / 1000)], ['sessions', r.sessions || 0], ['vr_launches', r.vrLaunches || 0], ['vr_seconds', Math.round((r.vrTimeMs || 0) / 1000)], ['stages_reached', (r.progress || []).length + ' of ' + STAGES.length]].forEach(function (x) { rows.push(x); });
    sec('Stage progress'); rows.push(['stage', 'reached']);
    STAGES.forEach(function (s) { rows.push([s[1], (r.progress || []).indexOf(s[0]) > -1 ? 'yes' : 'no']); });
    sec('Feature interactions'); rows.push(['feature', 'count']);
    FEATS.forEach(function (x) { rows.push([x[1], Number(f[x[0]]) || 0]); });
    sec('Mamandur feedback'); rows.push(['received_at', 'rating_out_of_5', 'would_pay', 'comment']);
    DATA.fb.filter(function (x) { return x.user_id === u.id; }).forEach(function (x) { rows.push([iso(x.created_at), x.rating, x.would_pay, x.comment || '']); });
    sec('Pass pre-registrations'); rows.push(['registered_at', 'email', 'pass']);
    DATA.enq.filter(function (x) { return x.user_id === u.id || (x.email || '').toLowerCase() === (u.email || '').toLowerCase(); }).forEach(function (x) { rows.push([iso(x.created_at), x.email, x.pass_type === 'heritage_subscription' ? 'Subscription (1 yr)' : 'Pass (3 mo)']); });
    sec('Sign-in history (recent)'); rows.push(['signed_in_at', 'method']);
    DATA.ac.filter(function (x) { return x.email === u.email; }).forEach(function (x) { rows.push([iso(x.time), x.provider === 'google' ? 'Google' : 'Email']); });
    try { var ql = await YB.rest('qr_logins?select=*&user_id=eq.' + encodeURIComponent(u.id) + '&order=created_at.desc'); sec('QR code sign-ins'); rows.push(['at', 'qr_code']); ql.forEach(function (x) { rows.push([iso(x.created_at), x.code]); }); } catch (e) {}
    try { var pr = await YB.rest('privacy_requests?select=*&user_id=eq.' + encodeURIComponent(u.id) + '&order=created_at.desc'); sec('Privacy requests'); rows.push(['received_at', 'type', 'status', 'details']); pr.forEach(function (x) { rows.push([iso(x.created_at), x.request_type, x.status, x.message || '']); }); } catch (e) {}
    var csv = rows.map(function (rw) { return rw.map(q).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'yaazhai-user-' + String(u.email).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() + '-' + today() + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  };

  /* ---------- edit a user (name + tracked usage) ---------- */
  window.editUser = function (id) {
    var u = DATA.us.find(function (x) { return x.id === id; }); if (!u) return;
    var r = DATA.times[u.email], has = !!r; r = r || {}; var f = r.features || {};
    form('Edit ' + u.email, 'Change the name and the usage numbers recorded for this person.', [
      { label: 'Name', type: 'text', value: u.name || '' },
      { label: 'Usage', type: 'group', fields: [
        { label: 'Active time (minutes)', value: +((r.totalMs || 0) / 60000).toFixed(1), step: 0.1 }, { label: 'Sessions', value: r.sessions || 0 },
        { label: 'VR launches', value: r.vrLaunches || 0 }, { label: 'VR time (minutes)', value: +((r.vrTimeMs || 0) / 60000).toFixed(1), step: 0.1 }] },
      { label: 'Stages reached', type: 'checks', options: STAGES, value: r.progress || [] },
      { label: 'Feature interactions', type: 'group', fields: FEATS.map(function (x) { return { label: x[1], value: Number(f[x[0]]) || 0 }; }) }
    ], 'Email and sign-in method come from the login system and cannot be edited here. Usage numbers are re-sent from the person’s own browser when they next use the site, so an edited number can be overwritten by their real activity.', async function (v) {
      var name = String(v[0]).trim().slice(0, 120);
      if (name !== (u.name || '')) await patch('profiles?id=eq.' + encodeURIComponent(u.id), { full_name: name || null });
      var feats = Object.assign({}, f); FEATS.forEach(function (x, i) { feats[x[0]] = v[3][i]; });
      var stats = { total_ms: Math.round(v[1][0] * 60000), sessions: Math.round(v[1][1]), vr_launches: Math.round(v[1][2]), vr_time_ms: Math.round(v[1][3] * 60000), progress: v[2], features: feats };
      if (has) await patch('user_stats?user_id=eq.' + encodeURIComponent(u.id), stats);
      else { stats.user_id = u.id; await YB.rest('user_stats', { method: 'POST', prefer: 'return=minimal', body: stats }); }
    });
  };

  /* ---------- feedback ---------- */
  window.editFb = function (id) {
    var x = DATA.fb.find(function (y) { return String(y.id) === String(id); }); if (!x) return;
    form('Edit feedback', x.email, [
      { label: 'Rating', type: 'select', value: x.rating, options: [[5, '5 – excellent'], [4, '4'], [3, '3'], [2, '2'], [1, '1 – poor']] },
      { label: 'Would pay for the next experience?', type: 'select', value: x.would_pay, options: [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'Not yet']] },
      { label: 'Comment', type: 'textarea', value: x.comment || '', max: 1000 }
    ], '', async function (v) { await patch('feedback?id=eq.' + encodeURIComponent(x.id), { rating: Number(v[0]), would_pay: v[1], comment: String(v[2]).trim() || null, updated_at: new Date().toISOString() }); });
  };
  window.delFb = async function (id) {
    var x = DATA.fb.find(function (y) { return String(y.id) === String(id); }); if (!x) return;
    if (!confirm('Delete the feedback from ' + x.email + '? This cannot be undone.')) return;
    try { await YB.rest('feedback?id=eq.' + encodeURIComponent(x.id), { method: 'DELETE', prefer: 'return=minimal' }); refreshAll(); } catch (e) { fail(e); }
  };

  /* ---------- pre-registrations ---------- */
  window.editEnq = function (id) {
    var x = DATA.enq.find(function (y) { return String(y.id) === String(id); }); if (!x) return;
    form('Edit pre-registration', '', [
      { label: 'Email', type: 'text', value: x.email },
      { label: 'Pass', type: 'select', value: x.pass_type, options: [['heritage_pass', 'Pass (3 mo)'], ['heritage_subscription', 'Subscription (1 yr)']] }
    ], '', async function (v) {
      var em = String(v[0]).trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) throw new Error('Enter a valid email address.');
      await patch('pass_enquiries?id=eq.' + encodeURIComponent(x.id), { email: em, pass_type: v[1] });
    });
  };
  window.delEnq = async function (id) {
    var x = DATA.enq.find(function (y) { return String(y.id) === String(id); }); if (!x) return;
    if (!confirm('Delete the pre-registration for ' + x.email + '? This cannot be undone.')) return;
    try { await YB.rest('pass_enquiries?id=eq.' + encodeURIComponent(x.id), { method: 'DELETE', prefer: 'return=minimal' }); refreshAll(); } catch (e) { fail(e); }
  };

  /* ---------- privacy requests ---------- */
  window.delReq = async function (id) {
    if (!confirm('Delete this privacy request? Make sure it has been answered first. This cannot be undone.')) return;
    try { await YB.rest('privacy_requests?id=eq.' + encodeURIComponent(id), { method: 'DELETE', prefer: 'return=minimal' }); refreshAll(); } catch (e) { fail(e); }
  };
})();
