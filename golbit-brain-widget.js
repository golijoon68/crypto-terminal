/* GOLBIT Brain Widget v2 — وضعیت مغز + دستیار مدیر + مرور چرخه‌ی بازار
   نصب: کنار index.html بگذار و قبل از </body> این خط را اضافه کن:
   <script src="golbit-brain-widget.js"></script> */
(function () {
  'use strict';
  if (window.__gbBrain) return; window.__gbBrain = 1;
  var API = (typeof window.GL_API === 'string' && window.GL_API) || 'https://api.sgzco.ir';
  var KEY_NAME = 'gb_brain_key';
  var getKey = function () { try { return localStorage.getItem(KEY_NAME) || ''; } catch (e) { return ''; } };
  var setKey = function (k) { try { localStorage.setItem(KEY_NAME, k); } catch (e) {} };
  var fa = function (n, d) { return (+n).toLocaleString('fa-IR', { maximumFractionDigits: d || 0 }); };
  var pc = function (v) { return v == null ? '—' : fa(v * 100) + '٪'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ago = function (t) {
    if (!t) return '—'; var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 90) return 'لحظاتی پیش'; if (s < 5400) return fa(s / 60) + ' دقیقه پیش';
    if (s < 129600) return fa(s / 3600) + ' ساعت پیش'; return fa(s / 86400) + ' روز پیش';
  };
  var left = function (t) {
    if (!t) return '—'; var s = (t - Date.now()) / 1000; if (s <= 0) return 'به‌زودی';
    return s < 5400 ? fa(s / 60) + ' دقیقه دیگر' : fa(s / 3600, 1) + ' ساعت دیگر';
  };
  var fv = function (v) { return v === true ? 'روشن' : v === false ? 'خاموش' : v === undefined || v === null ? '—' : String(v); };
  function req(method, path, body, key, ms) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, ms || 9000), h = {};
    if (key) h['X-Key'] = key; if (body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: c.signal, cache: 'no-store' })
      .then(function (r) { clearTimeout(tm); return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: null }; }); })
      .catch(function () { clearTimeout(tm); return { s: 0, j: null }; });
  }

  var cfg = { v: -1, brain: {}, css: {} }, appliedCss = {};
  var B = function (k, d) { var v = cfg.brain[k]; return v === undefined || v === null ? d : v; };
  var view = 'status', open = false, busy = false, chat = [], prop = null, rows = [], rev = null, statusHtml = '', dot = '#888', timer;

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147483000;direction:rtl;font-family:inherit';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    '*{box-sizing:border-box}.w{direction:ltr;display:flex;flex-direction:column;align-items:flex-start;color:var(--fg,#e6edf3)}' +
    '.b{width:var(--sz,46px);height:var(--sz,46px);border-radius:50%;border:2px solid var(--c,#888);background:var(--bg,#0d1117);color:var(--fg,#fff);font-size:calc(var(--sz,46px)*.48);cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px #0008;padding:0}' +
    '.b::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c,#888);opacity:0;animation:p 2.4s infinite}@keyframes p{0%{transform:scale(.85);opacity:.55}100%{transform:scale(1.25);opacity:0}}' +
    '.p{display:none;direction:rtl;text-align:right;max-height:72vh;overflow:auto;width:310px;max-width:calc(100vw - 28px);margin:0 0 10px;background:var(--bg,#0d1117);border:1px solid var(--bd,#30363d);border-radius:12px;padding:10px;font-size:12.5px;line-height:1.7;box-shadow:0 6px 24px #000a}' +
    '.o .p{display:block}.t{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.t button{flex:1 1 27%;padding:5px;border-radius:7px;border:1px solid var(--bd,#30363d);background:transparent;color:var(--mut,#8b949e);cursor:pointer;font:inherit}' +
    '.t button.a{background:var(--ac,#58a6ff);color:#fff;border-color:var(--ac,#58a6ff)}h4{margin:0 0 6px;font-size:14px;display:flex;justify-content:space-between;align-items:center}' +
    '.d{width:10px;height:10px;border-radius:50%;display:inline-block}.r{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--bd,#30363d);padding:3px 0}.r span:first-child{color:var(--mut,#8b949e)}' +
    'svg{display:block;width:100%;height:34px;margin:6px 0 2px}.s{color:var(--mut,#8b949e);font-size:11px}.h{color:var(--ac,#58a6ff);font-size:11.5px;margin-top:8px}' +
    '.ms{max-height:190px;overflow:auto;margin-bottom:6px}.u,.a2{padding:5px 8px;border-radius:8px;margin:3px 0;max-width:92%}.u{background:var(--ac,#58a6ff);color:#fff;margin-right:auto}.a2{background:var(--bd,#30363d);margin-left:auto}' +
    '.pc{border:1px solid var(--ac,#58a6ff);border-radius:8px;padding:6px;margin:6px 0}textarea,input{width:100%;margin:4px 0;padding:6px;border-radius:6px;border:1px solid var(--bd,#30363d);background:transparent;color:inherit;font:inherit}' +
    'button.k{padding:6px 10px;border-radius:6px;border:0;background:#238636;color:#fff;cursor:pointer;font:inherit;margin:2px 0}button.k.x{background:#6e7681}button.k.u2{background:#9a6700;padding:1px 8px;font-size:11px}.ls{margin:3px 0}' +
    '</style><div class="w" id="w"><div class="p" id="p"><div class="t"><button id="cl" style="flex:0 0 34px">✕</button><button data-v="status">وضعیت</button><button data-v="chat">دستیار</button><button data-v="review">مرور</button><button data-v="users">کاربران</button><button data-v="health">سلامت</button><button data-v="pw">رمز</button></div><div id="c"></div></div><button class="b" id="b" title="مغز GOLBIT">🧠</button></div>';
  var $ = function (id) { return root.getElementById(id); };
  var wrap = $('w');
  var all = function (sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };

  function applyCfg() {
    var dark = B('theme', 'dark') !== 'light', st = host.style, side = B('side', 'left') === 'right', top = B('vertical', 'bottom') === 'top';
    st.left = st.right = st.top = st.bottom = 'auto';
    st[side ? 'right' : 'left'] = (+B('offsetX', 14)) + 'px'; st[top ? 'top' : 'bottom'] = 'calc(' + (+B('offsetY', 14)) + 'px + env(safe-area-inset-' + (top ? 'top' : 'bottom') + ',0px))';
    wrap.style.flexDirection = top ? 'column-reverse' : 'column'; wrap.style.alignItems = side ? 'flex-end' : 'flex-start';
    var set = function (k, v) { wrap.style.setProperty(k, v); };
    set('--bg', dark ? '#0d1117' : '#ffffff'); set('--fg', dark ? '#e6edf3' : '#1f2328'); set('--bd', dark ? '#30363d' : '#d0d7de');
    set('--mut', dark ? '#8b949e' : '#656d76'); set('--ac', B('accent', '#58a6ff')); set('--sz', (+B('size', 46)) + 'px');
    var hid = B('hidden', false), bt = $('b');
    bt.textContent = hid ? '' : B('icon', '🧠'); bt.style.opacity = hid ? '.35' : '1';
    bt.style.width = bt.style.height = hid ? '12px' : ''; bt.style.borderWidth = hid ? '1px' : '';
    Object.keys(appliedCss).forEach(function (k) { if (!(k in cfg.css)) { document.documentElement.style.removeProperty(k); delete appliedCss[k]; } });
    Object.keys(cfg.css).forEach(function (k) { document.documentElement.style.setProperty(k, cfg.css[k]); appliedCss[k] = 1; });
  }
  function row(a, b) { return '<div class="r"><span>' + a + '</span><span>' + b + '</span></div>'; }
  function keyForm() { return '<div class="s">برای استفاده، کلید ادمین را یک‌بار وارد کن:</div><input id="ki" type="password" placeholder="ADMIN_KEY"><button class="k" id="kb">ذخیره</button>'; }
  function bindKey() { var kb = $('kb'); if (kb) kb.onclick = function () { var v = $('ki').value.trim(); if (v) { setKey(v); rows = []; rev = null; tick(); show(view); } }; }

  function spark(ev) {
    if (!ev || !ev.length) return '<div class="s">هنوز رویدادی ثبت نشده</div>';
    var a = ev.slice(0, 40).reverse(), w = 286, step = w / 40, h = 34, out = '';
    a.forEach(function (e, i) {
      var col = e.status === 'done' ? (e.label === 1 ? '#3fb950' : '#f85149') : e.status === 'open' ? '#d29922' : '#6e7681', bh = 6 + Math.round(26 * Math.max(0, Math.min(1, e.pa || 0)));
      out += '<rect x="' + (i * step).toFixed(1) + '" y="' + (h - bh) + '" width="' + (step - 1.5).toFixed(1) + '" height="' + bh + '" rx="1.5" fill="' + col + '"/>';
      if (e.alerted) out += '<circle cx="' + (i * step + step / 2).toFixed(1) + '" cy="3" r="2.2" fill="#58a6ff"/>';
    });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + out + '</svg><div class="s">ارتفاع = امتیاز · 🟢برد 🔴باخت 🟡باز ⚪فیلترشده · نقطه‌ی آبی = هشدار</div>';
  }
  function bars(items, label) {
    if (!items || !items.length) return '';
    var w = 286, step = w / items.length, out = '';
    items.forEach(function (x, i) { var bh = Math.max(1, Math.round(30 * (x.w || 0))); out += '<rect x="' + (i * step + 2).toFixed(1) + '" y="' + (32 - bh) + '" width="' + Math.max(2, step - 4).toFixed(1) + '" height="' + bh + '" fill="' + (x.n >= 20 ? '#58a6ff' : '#484f58') + '"/>'; });
    return '<div class="s" style="margin-top:6px">' + label + '</div><svg viewBox="0 0 ' + w + ' 32" preserveAspectRatio="none">' + out + '</svg>';
  }

  function computeStatus(eng, rs, rl, needKey) {
    var col = '#3fb950', notes = [], ed = eng.j && !eng.j.error ? eng.j : null, st = rs.s === 200 ? rs.j : null;
    if (!ed && !st) { col = '#f85149'; notes.push('اتصال به سرور (api.sgzco.ir) برقرار نیست؛ اینترنت یا سرور را بررسی کن'); }
    else {
      if (!ed) { col = '#d29922'; notes.push('موتور v14 پاسخ نمی‌دهد'); }
      if (!st) { col = '#d29922'; notes.push(needKey ? 'کلید ادمین لازم است' : 'رادار پاسخ نمی‌دهد'); } else if (st.wsAgeSec > 120) { col = '#d29922'; notes.push('داده‌ی رادار کهنه است'); }
      if (ed && ed.health && ed.health.status === 'DEGRADED') { col = '#d29922'; notes.push('موتور v14: افت کیفیت'); }
    }
    dot = col;
    var h = '<h4><span>🧠 مغز GOLBIT</span><span class="d" style="background:' + col + '"></span></h4>';
    if (notes.length) h += '<div class="s" style="color:#d29922">' + esc(notes.join(' · ')) + '</div>';
    if (ed && B('showEngine', true)) {
      var v = ed.v14 || {}, run = (v.runs || [])[0], n = 0, w = 0, l = 0, hs = ed.health && ed.health.status, hm = { HEALTHY: 'سالم', WARMING_UP: 'در حال گرم‌شدن', DEGRADED: 'افت کیفیت', NO_DB: 'بدون دیتابیس' };
      (v.samples || []).forEach(function (x) { n += +x.n || 0; w += +x.w || 0; l += +x.l || 0; });
      h += '<div class="h">موتور اصلی (v14)</div>';
      if (hs) h += row('وضعیت', esc(hm[hs] || hs));
      h += row('نمونه‌های یادگیری', fa(n) + (w + l ? ' (برد ' + fa(w) + ' / باخت ' + fa(l) + ')' : ''));
      if (run) h += row('آخرین مرور یادگیری', ago(+run.ran_at) + (run.decision ? ' · ' + esc(String(run.decision).slice(0, 14)) : ''));
      if (v.nextLearnAt) h += row('مرور بعدی', left(v.nextLearnAt));
    }
    if (st && B('showRadar', true)) {
      var m = st.model || {}, br = st.brier || {};
      h += '<div class="h">رادار پامپ/دامپ</div>';
      h += row('داده‌ی بازار', (st.mode === 'ws' ? 'زنده (WebSocket)' : 'REST') + ' · ' + fa(st.symbols) + ' نماد · ' + fa(st.wsAgeSec) + ' ثانیه پیش');
      h += row('نمونه‌های برچسب‌خورده', fa(st.labeled) + ' · باز: ' + fa(st.open));
      h += row('نرخ موفقیت', st.labeled ? pc(st.winRate) : '—');
      h += row('نسخه‌ی مدل', 'v' + fa(m.activeVersion || 0) + (br.active != null ? ' · خطا ' + fa(br.active, 3) : ''));
      if (B('showSpark', true)) h += spark(rl && rl.s === 200 ? rl.j : []);
      if (B('showBars', true)) h += bars((st.buckets || []).map(function (x) { return { w: x.w, n: x.n }; }), 'نرخ موفقیت واقعی به‌تفکیک امتیاز (۰ تا ۱۰۰)');
    } else if (needKey) h += keyForm();
    statusHtml = h;
  }
  function paintStatus() { $('c').innerHTML = statusHtml || '<div class="s">در حال دریافت…</div>'; bindKey(); }

  function bubble(m) { return '<div class="' + (m.r === 'u' ? 'u' : 'a2') + '">' + esc(m.t) + '</div>'; }
  function diffHtml(d) { return d.map(function (x) { return row(esc(x.label), esc(fv(x.old)) + ' ← ' + esc(fv(x.new)).replace(/^/, '')); }).join('').replace(/ ← /g, ' → '); }
  function logHtml() {
    if (!rows.length) return '<div class="s">هنوز تغییری ثبت نشده</div>';
    return rows.slice(0, 5).map(function (r) {
      var act = r.status === 'applied' ? '<button class="k u2" data-u="' + r.id + '">برگردان</button>' : '<span class="s">' + (r.status === 'undone' ? 'برگردانده شد' : r.status === 'undo' ? 'برگشت' : '') + '</span>';
      return '<div class="r"><span>' + esc(String(r.msg).slice(0, 32)) + ' · ' + ago(r.t) + '</span><span>' + act + '</span></div>';
    }).join('');
  }
  function paintChat() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var keep = $('ci') ? $('ci').value : '';
    var h = '<div class="ms" id="ms">' + (chat.length ? chat.map(bubble).join('') : '<div class="s">بنویس چه چیزی را عوض کنم؛ مثلاً «آیکون مغز را ببر سمت راست» یا «آستانه‌ی هشدار رادار را ۷۵ کن». هر تغییر اول پیش‌نمایش می‌شود و فقط با تأیید تو اعمال می‌شود.</div>') + '</div>';
    if (prop) h += '<div class="pc"><div class="s">پیش‌نمایش تغییر:</div>' + diffHtml(prop.diff) + '<button class="k" id="pa">✅ تأیید و اعمال</button> <button class="k x" id="pr">✖ لغو</button></div>';
    h += '<textarea id="ci" rows="2" placeholder="دستور خود را بنویس…"></textarea><button class="k" id="cs">' + (busy ? 'در حال فکر کردن…' : 'ارسال') + '</button>';
    h += '<div class="h">تغییرات اخیر</div>' + logHtml();
    $('c').innerHTML = h; $('ci').value = keep; var ms = $('ms'); ms.scrollTop = ms.scrollHeight;
    $('cs').onclick = send; if ($('pa')) { $('pa').onclick = function () { decide('apply'); }; $('pr').onclick = function () { decide('reject'); }; }
    all('[data-u]', function (b) { b.onclick = function () { undo(+b.getAttribute('data-u')); }; });
  }
  function send() {
    var m = $('ci').value.trim(); if (!m || busy) return;
    chat.push({ r: 'u', t: m }); busy = true; prop = null; $('ci').value = ''; paintChat();
    req('POST', '/radar/copilot/chat', { message: m, history: chat.slice(-7, -1) }, getKey(), 50000).then(function (r) {
      busy = false;
      if (r.s === 401) chat.push({ r: 'a', t: 'کلید ادمین اشتباه است؛ از تب «وضعیت» دوباره وارد کن.' });
      else if (r.j) {
        chat.push({ r: 'a', t: r.j.reply || '—' }); prop = r.j.proposal || null;
        if (r.j.rejected && r.j.rejected.length) chat.push({ r: 'a', t: 'این موارد پذیرفته نشد: ' + r.j.rejected.map(function (x) { return x.key + ' (' + x.err + ')'; }).join('، ') });
      } else chat.push({ r: 'a', t: r.s === 0 ? 'اتصال به سرور برقرار نیست؛ اینترنت یا روشن بودن سرور را بررسی کن.' : 'سرور پاسخ نامعتبر داد (کد ' + r.s + ').' });
      paintChat();
    });
  }
  function decide(kind) {
    if (!prop) return; var id = prop.id; busy = true; paintChat();
    req('POST', '/radar/copilot/' + kind, { id: id }, getKey(), 15000).then(function (r) {
      busy = false; prop = null;
      chat.push({ r: 'a', t: kind === 'apply' ? (r.j && r.j.ok ? 'اعمال شد ✅ — برای برگشت از «تغییرات اخیر» استفاده کن.' : 'اعمال نشد: ' + ((r.j && r.j.error) || 'خطا')) : 'لغو شد.' });
      if (kind === 'apply') { refreshCfg(); } loadLog();
    });
  }
  function undo(id) { req('POST', '/radar/copilot/undo', { id: id }, getKey(), 15000).then(function (r) { chat.push({ r: 'a', t: r.j && r.j.ok ? 'برگردانده شد ↩️' : 'برگشت ممکن نشد: ' + ((r.j && r.j.error) || 'خطا') }); refreshCfg(); loadLog(); }); }
  function loadLog() { if (!getKey()) return; req('GET', '/radar/copilot/log', null, getKey()).then(function (r) { if (r.s === 200 && r.j) rows = r.j.rows || []; if (open && view === 'chat') paintChat(); }); }
  function refreshCfg() { return req('GET', '/ui/config').then(function (r) { if (r.s === 200 && r.j && r.j.v !== cfg.v) { cfg = r.j; applyCfg(); } }); }

  function paintReview() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var R = rev, h = '<button class="k" id="rr">' + (busy ? 'در حال مرور…' : 'اجرای مرور جدید') + '</button>';
    if (!R) h += '<div class="s">در حال دریافت…</div>';
    else if (R.none) h += '<div class="s">هنوز مروری انجام نشده؛ مرور خودکار هر ۲۲ ساعت اجرا می‌شود.</div>';
    else {
      h += row('زمان مرور', ago(R.t)) + row('بازه', fa(R.days) + ' روز') + row('رویدادها', fa(R.n)) + row('نرخ موفقیت', pc(R.overall && R.overall.win));
      h += bars((R.weekly || []).map(function (x) { return { w: x.win, n: x.n }; }), 'نرخ موفقیت هفته‌به‌هفته (قدیمی ← جدید)');
      h += '<div class="h">درس‌های این مرور</div>' + (R.lessons || []).map(function (t) { return '<div class="ls">• ' + esc(t) + '</div>'; }).join('');
      if (R.regime) h += '<div class="h">عملکرد در رژیم‌های بازار (BTC)</div>' + Object.keys(R.regime).map(function (k) { var x = R.regime[k]; return row(esc(k), pc(x.win) + ' · ' + fa(x.n)); }).join('');
      (R.suggestions || []).forEach(function (s) { h += '<div class="pc"><div class="s">پیشنهاد مرور: ' + esc(s.text) + '</div>' + diffHtml(s.diff) + '<button class="k" data-sa="' + s.id + '">✅ تأیید و اعمال</button></div>'; });
    }
    $('c').innerHTML = h; bindKey();
    $('rr').onclick = function () { if (busy) return; busy = true; paintReview(); req('POST', '/radar/review/run', {}, key, 50000).then(function (r) { busy = false; if (r.j) rev = r.j; paintReview(); }); };
    all('[data-sa]', function (b) { b.onclick = function () { req('POST', '/radar/copilot/apply', { id: +b.getAttribute('data-sa') }, key, 15000).then(function () { rev = null; refreshCfg(); loadReview(); loadLog(); }); }; });
  }
  function loadReview() { var k = getKey(); if (!k) return; req('GET', '/radar/review', null, k, 15000).then(function (r) { if (r.s === 200) rev = r.j; if (open && view === 'review') paintReview(); }); }

  var users = null, hc = null, umsg = '', pwMsg = '';
  var stFa = { 'new': 'جدید (هنوز وارد نشده)', active: 'فعال', expired: 'منقضی', revoked: 'لغوشده', deleted: 'حذف‌شده' };
  function lic(b) { return req('POST', '/lic/acct', b, getKey(), 15000); }
  function loadUsers() { if (!getKey()) return; lic({ op: 'list' }).then(function (r) { users = r.j && r.j.list ? r.j.list : []; if (open && view === 'users') paintUsers(); }); }
  function paintUsers() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var ids = ['un', 'uu', 'up', 'ud'], keep = ids.map(function (i) { return $(i) ? $(i).value : ''; });
    var h = '<div class="s">ساخت حساب موقت (نام کاربری یا رمز را خالی بگذاری، خودکار ساخته می‌شود)</div><input id="un" placeholder="نام طرف"><input id="uu" placeholder="نام کاربری (انگلیسی/عدد)"><input id="up" placeholder="رمز (حداقل ۴ کاراکتر)"><input id="ud" type="number" placeholder="تعداد روز"><button class="k" id="uc">ساخت حساب</button><div class="s">' + esc(umsg) + '</div><div class="h">حساب‌ها</div>';
    h += users ? (users.length ? users.map(function (x) {
      var u = esc(x.user), b = function (a, t) { return '<button class="k u2" data-ua="' + a + '" data-us="' + u + '">' + t + '</button> '; };
      return '<div class="pc"><b>' + u + '</b> · ' + esc(x.name || '—') + ' · ' + (stFa[x.status] || esc(x.status)) + (x.until ? ' · تا ' + new Date(x.until).toLocaleDateString('fa-IR') : '') + '<div class="s">رمز: ' + esc(x.pass || '—') + '</div>' + b('ext', '+۷ روز') + b('pw', 'رمز') + b('nm', 'نام') + b('rv', 'لغو') + '</div>';
    }).join('') : '<div class="s">حسابی نیست</div>') : '<div class="s">در حال دریافت…</div>';
    $('c').innerHTML = h; ids.forEach(function (id, i) { $(id).value = keep[i] || (id === 'ud' ? '7' : ''); });
    $('uc').onclick = function () {
      var d = { op: 'create', name: $('un').value.trim(), days: +$('ud').value || 7 }, u = $('uu').value.trim(), p = $('up').value.trim(); if (u) d.user = u; if (p) d.pass = p;
      lic(d).then(function (r) { var j = r.j || {}; umsg = j.ok ? '✅ ساخته شد — نام کاربری: ' + j.user + ' | رمز: ' + j.pass : '⚠️ ' + (j.error || 'خطا'); if (j.ok) ids.forEach(function (id) { if ($(id)) $(id).value = ''; }); loadUsers(); paintUsers(); });
    };
    all('[data-ua]', function (b) {
      b.onclick = function () {
        var a = b.getAttribute('data-ua'), u = b.getAttribute('data-us'), body = { user: u };
        if (a === 'ext') { body.op = 'extend'; body.days = 7; }
        else if (a === 'pw') { var np = window.prompt('رمز جدید برای ' + u + ' (حداقل ۴ کاراکتر):'); if (!np) return; body.op = 'edit'; body.pass = np; }
        else if (a === 'nm') { var nn = window.prompt('نام جدید طرف:'); if (nn === null) return; body.op = 'edit'; body.name = nn; }
        else { if (!window.confirm('حساب ' + u + ' لغو شود؟')) return; body.op = 'revoke'; }
        lic(body).then(function (r) { umsg = r.j && r.j.error ? '⚠️ ' + r.j.error : '✅ انجام شد'; loadUsers(); });
      };
    });
  }
  function paintHealth() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var h = '<button class="k" id="hb">' + (busy ? 'در حال بررسی…' : 'بررسی همه‌ی بخش‌ها') + '</button>';
    if (hc && hc.summary) {
      var sm = hc.summary; h += '<div class="s" style="margin:4px 0">' + fa(sm.ok) + ' سالم · ' + fa(sm.warn) + ' هشدار · ' + fa(sm.bad) + ' خراب (از ' + fa(sm.total) + ') · ' + ago(hc.t) + '</div>';
      [['important', 'مهم'], ['medium', 'متوسط'], ['normal', 'معمولی']].forEach(function (g) {
        h += '<div class="h">' + g[1] + '</div>';
        hc.items.filter(function (x) { return x.group === g[0]; }).forEach(function (x) {
          h += row((x.ok === true ? '✅ ' : x.ok === 'warn' ? '⚠️ ' : '❌ ') + esc(x.name), '<span class="s">' + esc(x.detail) + '</span>');
          if (x.ok !== true && x.fix) h += '<div class="s" style="color:#d29922">↳ ' + esc(x.fix) + '</div>';
        });
      });
      h += '<button class="k x" id="ta">ارسال پیام آزمایشی رادار به تلگرام</button>';
    } else if (hc && hc.error) h += '<div class="s">⚠️ ' + esc(hc.error) + '</div>';
    $('c').innerHTML = h;
    $('hb').onclick = function () {
      if (busy) return; busy = true; paintHealth();
      req('GET', '/gb/check', null, key, 30000).then(function (r) { busy = false; hc = r.s === 200 ? r.j : { error: r.s === 401 ? 'کلید ادمین اشتباه است' : r.s === 0 ? 'اتصال به سرور برقرار نیست' : 'خطا ' + r.s }; paintHealth(); });
    };
    if ($('ta')) $('ta').onclick = function () { var bt = $('ta'); req('POST', '/radar/test-alert', {}, key, 15000).then(function (r) { bt.textContent = r.j && r.j.ok ? 'ارسال شد ✅ (تلگرام را ببین)' : 'ارسال نشد ❌'; }); };
  }
  function paintPw() {
    $('c').innerHTML = '<div class="s">تغییر رمز مدیر (رمز فعلی = رمزی که الان با آن وارد می‌شوی)</div><input id="p0" type="password" placeholder="رمز فعلی"><input id="p1" type="password" placeholder="رمز جدید (حداقل ۸ کاراکتر)"><input id="p2" type="password" placeholder="تکرار رمز جدید"><button class="k" id="pb">تغییر رمز</button><div class="s">' + esc(pwMsg) + '</div><div class="s">کلید اضطراری ADMIN_KEY داخل فایل .env همیشه کار می‌کند.</div>';
    $('pb').onclick = function () {
      var o = $('p0').value, n = $('p1').value; if (n !== $('p2').value) { pwMsg = 'تکرار رمز یکسان نیست'; return paintPw(); }
      req('POST', '/gb/password', { old: o, new: n }, null, 15000).then(function (r) {
        if (r.j && r.j.ok) { setKey(n); pwMsg = '✅ رمز تغییر کرد. ویجت با رمز جدید کار می‌کند؛ در برنامه‌ی اصلی هم رمز جدید را وارد کن.'; } else pwMsg = '⚠️ ' + ((r.j && r.j.error) || 'خطا');
        paintPw();
      });
    };
  }

  function show(v) {
    view = v; all('.t button[data-v]', function (b) { b.className = b.getAttribute('data-v') === v ? 'a' : ''; });
    if (v === 'status') paintStatus(); else if (v === 'chat') { paintChat(); loadLog(); }
    else if (v === 'review') { paintReview(); if (!rev) loadReview(); }
    else if (v === 'users') { paintUsers(); loadUsers(); } else if (v === 'health') paintHealth(); else paintPw();
  }
  all('.t button[data-v]', function (b) { b.onclick = function () { show(b.getAttribute('data-v')); }; });
  $('cl').onclick = function () { open = false; wrap.classList.remove('o'); };
  $('b').onclick = function () { open = !open; wrap.classList.toggle('o', open); if (open) { show(view); tick(); } };

  function tick() {
    var key = getKey();
    Promise.all([refreshCfg(), req('GET', '/engine/status'), key ? req('GET', '/radar/stats', null, key) : Promise.resolve({ s: 401, j: null }), key ? req('GET', '/radar/latest?limit=40', null, key) : Promise.resolve({ s: 401, j: null })])
      .then(function (r) {
        computeStatus(r[1], r[2], r[3], !key || r[2].s === 401); host.style.setProperty('--c', dot);
        if (open && view === 'status') paintStatus();
      });
  }
  function loop() { clearTimeout(timer); timer = setTimeout(function () { if (!document.hidden) tick(); loop(); }, 1000 * (open ? +B('refreshOpenSec', 15) : +B('refreshClosedSec', 45))); }
  function boot() { document.body.appendChild(host); applyCfg(); tick(); loop(); }
  try { if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot); } catch (e) { console.error('GolbitBrain:', e); }
})();
