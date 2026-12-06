/* GOLBIT Brain Widget — نشانگر کوچک سلامت «مغز» (رادار + موتور یادگیری v14)
   نصب: این فایل را کنار index.html بگذار و قبل از </body> این خط را اضافه کن:
   <script src="golbit-brain-widget.js"></script> */
(function () {
  'use strict';
  if (window.__gbBrain) return; window.__gbBrain = 1;
  var API = (typeof window.GL_API === 'string' && window.GL_API) || 'https://api.sgzco.ir';
  var KEY_NAME = 'gb_brain_key';
  var getKey = function () { try { return localStorage.getItem(KEY_NAME) || ''; } catch (e) { return ''; } };
  var setKey = function (k) { try { localStorage.setItem(KEY_NAME, k); } catch (e) {} };
  var fa = function (n, d) { return (+n).toLocaleString('fa-IR', { maximumFractionDigits: d || 0 }); };
  var ago = function (t) {
    if (!t) return '—'; var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 90) return 'لحظاتی پیش'; if (s < 5400) return fa(s / 60) + ' دقیقه پیش';
    if (s < 129600) return fa(s / 3600) + ' ساعت پیش'; return fa(s / 86400) + ' روز پیش';
  };
  var left = function (t) {
    if (!t) return '—'; var s = (t - Date.now()) / 1000; if (s <= 0) return 'به‌زودی';
    return s < 5400 ? fa(s / 60) + ' دقیقه دیگر' : fa(s / 3600, 1) + ' ساعت دیگر';
  };
  function get(path, key) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, 9000);
    return fetch(API + path, { headers: key ? { 'X-Key': key } : {}, signal: c.signal, cache: 'no-store' })
      .then(function (r) { clearTimeout(tm); return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .catch(function () { clearTimeout(tm); return { s: 0, j: null }; });
  }

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:2147483000;direction:rtl;font-family:inherit';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box}' +
    '.b{width:46px;height:46px;border-radius:50%;border:2px solid var(--c,#888);background:#0d1117;color:#fff;font-size:22px;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px #0008}' +
    '.b::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c,#888);opacity:.0;animation:p 2.4s infinite}' +
    '@keyframes p{0%{transform:scale(.85);opacity:.55}100%{transform:scale(1.25);opacity:0}}' +
    '.p{display:none;width:290px;margin-bottom:10px;background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:12px;padding:12px;font-size:12.5px;line-height:1.7;box-shadow:0 6px 24px #000a}' +
    '.o .p{display:block}h4{margin:0 0 6px;font-size:14px;display:flex;justify-content:space-between;align-items:center}' +
    '.d{width:10px;height:10px;border-radius:50%;background:var(--c,#888);display:inline-block}' +
    '.r{display:flex;justify-content:space-between;border-top:1px solid #21262d;padding:3px 0}.r span:first-child{color:#8b949e}' +
    'svg{display:block;width:100%;height:34px;margin:6px 0 2px}.s{color:#8b949e;font-size:11px}' +
    'input{width:100%;margin:6px 0;padding:6px;border-radius:6px;border:1px solid #30363d;background:#010409;color:#fff}' +
    'button.k{width:100%;padding:6px;border-radius:6px;border:0;background:#238636;color:#fff;cursor:pointer}' +
    '</style><div class="w"><div class="p" id="p"></div><button class="b" id="b" title="وضعیت مغز GOLBIT">🧠</button></div>';
  var $ = function (id) { return root.getElementById(id); };
  var wrap = root.querySelector('.w'), open = false, timer;
  $('b').onclick = function () { open = !open; wrap.classList.toggle('o', open); if (open) tick(); };

  function spark(ev) {
    if (!ev || !ev.length) return '<div class="s">هنوز رویدادی ثبت نشده</div>';
    var a = ev.slice(0, 40).reverse(), w = 290 - 24, step = w / 40, h = 34, out = '';
    a.forEach(function (e, i) {
      var col = e.status === 'done' ? (e.label === 1 ? '#3fb950' : '#f85149') : e.status === 'open' ? '#d29922' : '#6e7681';
      var bh = 6 + Math.round(26 * Math.max(0, Math.min(1, e.pa || 0)));
      out += '<rect x="' + (i * step).toFixed(1) + '" y="' + (h - bh) + '" width="' + (step - 1.5).toFixed(1) + '" height="' + bh + '" rx="1.5" fill="' + col + '"/>';
      if (e.alerted) out += '<circle cx="' + (i * step + step / 2).toFixed(1) + '" cy="3" r="2.2" fill="#58a6ff"/>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + out + '</svg>' +
      '<div class="s">ارتفاع = امتیاز · 🟢برد 🔴باخت 🟡باز ⚪فیلترشده · نقطه‌ی آبی = هشدار</div>';
  }
  function bars(b) {
    if (!b || !b.length) return '';
    var out = '', w = 266, step = w / 10;
    b.forEach(function (x) {
      var i = Math.round(x.b / 10), bh = Math.round(30 * (x.w || 0));
      out += '<rect x="' + (i * step + 2).toFixed(1) + '" y="' + (32 - bh) + '" width="' + (step - 4).toFixed(1) + '" height="' + Math.max(1, bh) + '" fill="' + (x.n >= 20 ? '#58a6ff' : '#484f58') + '"/>';
    });
    return '<div class="s" style="margin-top:6px">نرخ موفقیت واقعی به‌تفکیک امتیاز (۰ تا ۱۰۰)</div><svg viewBox="0 0 ' + w + ' 32" preserveAspectRatio="none">' + out + '</svg>';
  }
  function row(a, b) { return '<div class="r"><span>' + a + '</span><span>' + b + '</span></div>'; }

  function render(eng, rs, rl, needKey) {
    var col = '#3fb950', notes = [];
    var ed = eng.j && !eng.j.error ? eng.j : null, st = rs.s === 200 ? rs.j : null;
    if (!ed && !st) col = '#f85149';
    else {
      if (!ed) { col = '#d29922'; notes.push('موتور v14 پاسخ نمی‌دهد'); }
      if (!st) { col = '#d29922'; notes.push(needKey ? 'کلید ادمین لازم است' : 'رادار پاسخ نمی‌دهد'); }
      else if (st.wsAgeSec > 120) { col = '#d29922'; notes.push('داده‌ی رادار کهنه است'); }
      if (ed && ed.health && ed.health.status === 'DEGRADED') { col = '#d29922'; notes.push('موتور v14: افت کیفیت'); }
    }
    host.style.setProperty('--c', col); wrap.style.setProperty('--c', col);
    var h = '<h4><span>🧠 مغز GOLBIT</span><span class="d" style="background:' + col + '"></span></h4>';
    if (notes.length) h += '<div class="s" style="color:#d29922">' + notes.join(' · ') + '</div>';
    if (ed) {
      var v = ed.v14 || {}, run = (v.runs || [])[0], n = 0, w = 0, l = 0;
      (v.samples || []).forEach(function (x) { n += +x.n || 0; w += +x.w || 0; l += +x.l || 0; });
      var hs = ed.health && ed.health.status, hm = { HEALTHY: 'سالم', WARMING_UP: 'در حال گرم‌شدن', DEGRADED: 'افت کیفیت', NO_DB: 'بدون دیتابیس' };
      h += '<div class="s" style="margin-top:6px;color:#58a6ff">موتور اصلی (v14)</div>';
      if (hs) h += row('وضعیت', hm[hs] || hs);
      h += row('نمونه‌های یادگیری', fa(n) + (w + l ? ' (برد ' + fa(w) + ' / باخت ' + fa(l) + ')' : ''));
      if (run) h += row('آخرین مرور یادگیری', ago(+run.ran_at) + (run.decision ? ' · ' + String(run.decision).slice(0, 14) : ''));
      if (v.nextLearnAt) h += row('مرور بعدی', left(v.nextLearnAt));
    }
    if (st) {
      var m = st.model || {}, br = st.brier || {};
      h += '<div class="s" style="margin-top:8px;color:#58a6ff">رادار پامپ/دامپ</div>';
      h += row('داده‌ی بازار', (st.mode === 'ws' ? 'زنده (WebSocket)' : 'REST') + ' · ' + fa(st.symbols) + ' نماد · ' + fa(st.wsAgeSec) + ' ثانیه پیش');
      h += row('نمونه‌های برچسب‌خورده', fa(st.labeled) + ' · باز: ' + fa(st.open));
      h += row('نرخ موفقیت', st.labeled ? fa((st.winRate || 0) * 100, 1) + '٪' : '—');
      h += row('نسخه‌ی مدل', 'v' + fa(m.activeVersion || 0) + (br.active != null ? ' · خطا ' + fa(br.active, 3) : ''));
      h += spark(rl && rl.s === 200 ? rl.j : []) + bars(st.buckets);
    } else if (needKey) {
      h += '<div class="s" style="margin-top:8px">برای دیدن آمار رادار، کلید ادمین را یک‌بار وارد کن:</div>' +
        '<input id="ki" type="password" placeholder="ADMIN_KEY"><button class="k" id="kb">ذخیره</button>';
    }
    $('p').innerHTML = h;
    var kb = $('kb'); if (kb) kb.onclick = function () { var v = $('ki').value.trim(); if (v) { setKey(v); tick(); } };
  }
  function tick() {
    var key = getKey();
    Promise.all([get('/engine/status'), key ? get('/radar/stats', key) : Promise.resolve({ s: 401, j: null }), key ? get('/radar/latest?limit=40', key) : Promise.resolve({ s: 401, j: null })])
      .then(function (r) { render(r[0], r[1], r[2], !key || r[1].s === 401); });
  }
  function loop() { clearTimeout(timer); timer = setTimeout(function () { if (!document.hidden) tick(); loop(); }, open ? 15000 : 45000); }
  function boot() { document.body.appendChild(host); tick(); loop(); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
