/* GOLBIT Brain Widget — وضعیت زنده سیستم و مرور چرخه بازار */
(function () {
  'use strict';
  if (window.__gbBrain) return; window.__gbBrain = 1;
  var API = (typeof window.GL_API === 'string' && window.GL_API) || 'https://api.sgzco.ir';
  var KEY_NAME = 'gb_brain_key';
  var BRAIN_ICON = '\uD83E\uDDE0';

  var getKey = function () { try { return localStorage.getItem(KEY_NAME) || ''; } catch (e) { return ''; } };
  var setKey = function (k) { try { localStorage.setItem(KEY_NAME, k); } catch (e) {} };
  var fa = function (n, d) { return (+n).toLocaleString('fa-IR', { maximumFractionDigits: d || 0 }); };
  var pc = function (v) { return v == null ? '\u2014' : fa(v * 100) + '\u066A'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ago = function (t) {
    if (!t) return '\u2014'; var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 90) return 'لحظاتی پیش'; if (s < 5400) return fa(s / 60) + ' دقیقه پیش';
    if (s < 129600) return fa(s / 3600) + ' ساعت پیش'; return fa(s / 86400) + ' روز پیش';
  };
  var left = function (t) {
    if (!t) return '\u2014'; var s = (t - Date.now()) / 1000; if (s <= 0) return 'به‌زودی';
    return s < 5400 ? fa(s / 60) + ' دقیقه دیگر' : fa(s / 3600, 1) + ' ساعت دیگر';
  };

  function req(method, path, body, key, ms) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, ms || 9000), h = {};
    if (key) h['X-Key'] = key; if (body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: c.signal, cache: 'no-store' })
      .then(function (r) { clearTimeout(tm); return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: null }; }); })
      .catch(function () { clearTimeout(tm); return { s: 0, j: null }; });
  }

  var view = 'status', open = false, busy = false, rev = null, statusHtml = '', dot = '#3fb950', timer;

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;direction:rtl;font-family:inherit';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    '*{box-sizing:border-box}.w{direction:ltr;display:flex;flex-direction:column;align-items:flex-end;color:#e6edf3}' +
    '.b{width:46px;height:46px;border-radius:50%;border:2px solid var(--c,#3fb950);background:#161b22;color:#ffffff;font-size:21px;line-height:1;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 14px rgba(0,0,0,.65);padding:0}' +
    '.b::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c,#3fb950);opacity:0;animation:p 2.4s infinite}@keyframes p{0%{transform:scale(.85);opacity:.55}100%{transform:scale(1.25);opacity:0}}' +
    '.p{display:none;direction:rtl;text-align:right;max-height:74vh;overflow:auto;width:320px;max-width:calc(100vw - 28px);margin:0 0 10px;background:#0d1117;border:1px solid #30363d;border-radius:12px;padding:10px;font-size:12.5px;line-height:1.7;box-shadow:0 6px 24px #000a}' +
    '.o .p{display:block}.t{display:flex;gap:4px;margin-bottom:8px}.t button{flex:1;padding:5px;border-radius:7px;border:1px solid #30363d;background:transparent;color:#8b949e;cursor:pointer;font:inherit}' +
    '.t button.a{background:#58a6ff;color:#fff;border-color:#58a6ff}h4{margin:0 0 6px;font-size:14px;display:flex;justify-content:space-between;align-items:center}' +
    '.d{width:10px;height:10px;border-radius:50%;display:inline-block}.r{display:flex;justify-content:space-between;gap:8px;border-top:1px solid #30363d;padding:3px 0}.r span:first-child{color:#8b949e}' +
    'svg{display:block;width:100%;height:34px;margin:6px 0 2px}.s{color:#8b949e;font-size:11px}.h{color:#58a6ff;font-size:11.5px;margin-top:8px}' +
    'input{width:100%;margin:4px 0;padding:6px;border-radius:6px;border:1px solid #30363d;background:transparent;color:inherit;font:inherit}' +
    'button.k{padding:6px 10px;border-radius:6px;border:0;background:#238636;color:#fff;cursor:pointer;font:inherit;margin:2px 0}.ls{margin:3px 0}' +
    '@media(max-width:768px){.b{width:42px;height:42px;font-size:19px}}' +
    '</style><div class="w" id="w"><div class="p" id="p"><div class="t"><button id="cl" style="flex:0 0 34px">\u2715</button><button data-v="status">وضعیت</button><button data-v="review">مرور</button></div><div id="c"></div></div><button class="b" id="b" title="مغز GOLBIT">' + BRAIN_ICON + '</button></div>';

  var $ = function (id) { return root.getElementById(id); };
  var wrap = $('w');
  var all = function (sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };

  function alignCornerControls() {
    var isMob = window.innerWidth <= 768;
    var pad = isMob ? '14px' : '16px';
    host.style.right = pad;
    host.style.bottom = pad;

    if (document.body) {
      var btns = document.body.querySelectorAll('button, a, div[role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (host.contains(el)) continue;
        var txt = (el.textContent || '').trim();
        if (txt.indexOf('مدیر') >= 0 && txt.length <= 16) {
          var cs = window.getComputedStyle(el);
          if (cs.position === 'fixed') {
            el.style.setProperty('left', pad, 'important');
            el.style.setProperty('bottom', pad, 'important');
            el.style.setProperty('z-index', '2147482900', 'important');
          }
        }
      }
    }

    var safeId = 'gb-corner-safe-css';
    var st = document.getElementById(safeId);
    if (!st) {
      st = document.createElement('style');
      st.id = safeId;
      st.textContent = '@media(max-width:768px){body{padding-bottom:74px!important}}@media(min-width:769px){body{padding-bottom:56px!important}}';
      document.head.appendChild(st);
    }
  }

  function row(a, b) { return '<div class="r"><span>' + a + '</span><span>' + b + '</span></div>'; }
  function keyForm() { return '<div class="s">برای نمایش وضعیت رادار و مرور، کلید ادمین را وارد کن:</div><input id="ki" type="password" placeholder="ADMIN_KEY"><button class="k" id="kb">ذخیره</button>'; }
  function bindKey() { var kb = $('kb'); if (kb) kb.onclick = function () { var v = $('ki').value.trim(); if (v) { setKey(v); rev = null; tick(); show(view); } }; }

  function spark(ev) {
    if (!ev || !ev.length) return '<div class="s">هنوز رویدادی ثبت نشده</div>';
    var a = ev.slice(0, 40).reverse(), w = 286, step = w / 40, h = 34, out = '';
    a.forEach(function (e, i) {
      var col = e.status === 'done' ? (e.label === 1 ? '#3fb950' : '#f85149') : e.status === 'open' ? '#d29922' : '#6e7681', bh = 6 + Math.round(26 * Math.max(0, Math.min(1, e.pa || 0)));
      out += '<rect x="' + (i * step).toFixed(1) + '" y="' + (h - bh) + '" width="' + (step - 1.5).toFixed(1) + '" height="' + bh + '" rx="1.5" fill="' + col + '"/>';
      if (e.alerted) out += '<circle cx="' + (i * step + step / 2).toFixed(1) + '" cy="3" r="2.2" fill="#58a6ff"/>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + out + '</svg><div class="s">ارتفاع = امتیاز \u00B7 برد/باخت/باز/فیلترشده \u00B7 نقطه آبی = هشدار</div>';
  }

  function bars(items, label) {
    if (!items || !items.length) return '';
    var w = 286, step = w / items.length, out = '';
    items.forEach(function (x, i) { var bh = Math.max(1, Math.round(30 * (x.w || 0))); out += '<rect x="' + (i * step + 2).toFixed(1) + '" y="' + (32 - bh) + '" width="' + Math.max(2, step - 4).toFixed(1) + '" height="' + bh + '" fill="' + (x.n >= 20 ? '#58a6ff' : '#484f58') + '"/>'; });
    return '<div class="s" style="margin-top:6px">' + label + '</div><svg viewBox="0 0 ' + w + ' 32" preserveAspectRatio="none">' + out + '</svg>';
  }

  function computeStatus(eng, rs, rl, needKey) {
    var col = '#3fb950', notes = [], ed = eng.j && !eng.j.error ? eng.j : null, st = rs.s === 200 ? rs.j : null;
    if (!ed && !st) { col = '#f85149'; notes.push('اتصال به سرور برقرار نیست'); }
    else {
      if (!ed) { col = '#d29922'; notes.push('موتور v14 پاسخ نمی‌دهد'); }
      if (!st) { col = '#d29922'; notes.push(needKey ? 'کلید ادمین لازم است' : 'رادار پاسخ نمی‌دهد'); } else if (st.wsAgeSec > 120) { col = '#d29922'; notes.push('داده رادار کهنه است'); }
      if (ed && ed.health && ed.health.status === 'DEGRADED') { col = '#d29922'; notes.push('موتور v14: افت کیفیت'); }
    }
    dot = col;
    var h = '<h4><span>' + BRAIN_ICON + ' مغز GOLBIT</span><span class="d" style="background:' + col + '"></span></h4>';
    if (notes.length) h += '<div class="s" style="color:#d29922">' + esc(notes.join(' \u00B7 ')) + '</div>';
    if (ed) {
      var v = ed.v14 || {}, run = (v.runs || [])[0], n = 0, w = 0, l = 0, hs = ed.health && ed.health.status, hm = { HEALTHY: 'سالم', WARMING_UP: 'در حال گرم‌شدن', DEGRADED: 'افت کیفیت', NO_DB: 'بدون دیتابیس' };
      (v.samples || []).forEach(function (x) { n += +x.n || 0; w += +x.w || 0; l += +x.l || 0; });
      h += '<div class="h">موتور اصلی (v14)</div>';
      if (hs) h += row('وضعیت', esc(hm[hs] || hs));
      h += row('نمونه‌های یادگیری', fa(n) + (w + l ? ' (برد ' + fa(w) + ' / باخت ' + fa(l) + ')' : ''));
      if (run) h += row('آخرین مرور یادگیری', ago(+run.ran_at) + (run.decision ? ' \u00B7 ' + esc(String(run.decision).slice(0, 14)) : ''));
      if (v.nextLearnAt) h += row('مرور بعدی', left(v.nextLearnAt));
    }
    if (st) {
      var m = st.model || {}, br = st.brier || {};
      h += '<div class="h">رادار پامپ/دامپ</div>';
      h += row('داده بازار', (st.mode === 'ws' ? 'زنده (WebSocket)' : 'REST') + ' \u00B7 ' + fa(st.symbols) + ' نماد \u00B7 ' + fa(st.wsAgeSec) + ' ثانیه پیش');
      h += row('نمونه‌های برچسب‌خورده', fa(st.labeled) + ' \u00B7 باز: ' + fa(st.open));
      h += row('نرخ موفقیت', st.labeled ? pc(st.winRate) : '\u2014');
      h += row('نسخه مدل', 'v' + fa(m.activeVersion || 0) + (br.active != null ? ' \u00B7 خطا ' + fa(br.active, 3) : ''));
      h += spark(rl && rl.s === 200 ? rl.j : []);
      h += bars((st.buckets || []).map(function (x) { return { w: x.w, n: x.n }; }), 'نرخ موفقیت واقعی به‌تفکیک امتیاز (۰ تا ۱۰۰)');
    } else if (needKey) h += keyForm();
    statusHtml = h;
  }

  function paintStatus() { $('c').innerHTML = statusHtml || '<div class="s">در حال دریافت...</div>'; bindKey(); }

  function paintReview() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var R = rev, h = '<button class="k" id="rr">' + (busy ? 'در حال مرور...' : 'اجرای مرور جدید') + '</button>';
    if (!R) h += '<div class="s">در حال دریافت...</div>';
    else if (R.none) h += '<div class="s">هنوز مروری انجام نشده؛ مرور خودکار هر ۲۲ ساعت اجرا می‌شود.</div>';
    else {
      h += row('زمان مرور', ago(R.t)) + row('بازه', fa(R.days) + ' روز') + row('رویدادها', fa(R.n)) + row('نرخ موفقیت', pc(R.overall && R.overall.win));
      h += bars((R.weekly || []).map(function (x) { return { w: x.win, n: x.n }; }), 'نرخ موفقیت هفته‌به‌هفته');
      h += '<div class="h">درس‌های این مرور</div>' + (R.lessons || []).map(function (t) { return '<div class="ls">\u2022 ' + esc(t) + '</div>'; }).join('');
      if (R.regime) h += '<div class="h">عملکرد در رژیم‌های بازار (BTC)</div>' + Object.keys(R.regime).map(function (k) { var x = R.regime[k]; return row(esc(k), pc(x.win) + ' \u00B7 ' + fa(x.n)); }).join('');
    }
    $('c').innerHTML = h; bindKey();
    $('rr').onclick = function () {
      if (busy) return;
      busy = true; paintReview();
      req('POST', '/radar/review/run', {}, key, 50000).then(function (r) { busy = false; if (r.j) rev = r.j; paintReview(); });
    };
  }

  function loadReview() {
    var k = getKey(); if (!k) return;
    req('GET', '/radar/review', null, k, 15000).then(function (r) { if (r.s === 200) rev = r.j; if (open && view === 'review') paintReview(); });
  }

  function show(v) {
    view = v;
    all('.t button[data-v]', function (b) { b.className = b.getAttribute('data-v') === v ? 'a' : ''; });
    if (v === 'status') paintStatus();
    else { paintReview(); if (!rev) loadReview(); }
  }

  all('.t button[data-v]', function (b) { b.onclick = function () { show(b.getAttribute('data-v')); }; });
  $('cl').onclick = function () { open = false; wrap.classList.remove('o'); };
  $('b').onclick = function () { open = !open; wrap.classList.toggle('o', open); if (open) { show(view); tick(); } };

  function tick() {
    var key = getKey();
    Promise.all([
      req('GET', '/engine/status'),
      key ? req('GET', '/radar/stats', null, key) : Promise.resolve({ s: 401, j: null }),
      key ? req('GET', '/radar/latest?limit=40', null, key) : Promise.resolve({ s: 401, j: null })
    ]).then(function (r) {
      computeStatus(r[0], r[1], r[2], !key || r[1].s === 401);
      host.style.setProperty('--c', dot);
      if (open && view === 'status') paintStatus();
    });
  }

  function loop() {
    clearTimeout(timer);
    timer = setTimeout(function () { if (!document.hidden) tick(); loop(); }, 1000 * (open ? 15 : 45));
  }

  function boot() {
    document.body.appendChild(host);
    alignCornerControls();
    tick();
    loop();
    window.addEventListener('resize', alignCornerControls);
  }

  try { if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot); } catch (e) { console.error('GolbitBrain:', e); }
})();
