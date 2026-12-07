/* GOLBIT Brain Widget v5 — تراز واکنش‌گرای آیکون مغز و دکمه مدیر در موبایل و دسکتاپ */
(function () {
  'use strict';
  if (window.__gbBrain) return; window.__gbBrain = 1;
  var API = (typeof window.GL_API === 'string' && window.GL_API) || 'https://api.sgzco.ir';
  var KEY_NAME = 'gb_brain_key';
  var DEFAULT_ICON = '\uD83E\uDDE0';
  var VALID_ICONS = ['\uD83E\uDDE0', '\uD83E\uDD16', '\uD83D\uDCE1', '\uD83D\uDEF0\uFE0F', '\u26A1', '\uD83D\uDD2E', '\uD83E\uDD89', '\uD83D\uDC3A'];

  var getKey = function () { try { return localStorage.getItem(KEY_NAME) || ''; } catch (e) { return ''; } };
  var setKey = function (k) { try { localStorage.setItem(KEY_NAME, k); } catch (e) {} };
  var fa = function (n, d) { return (+n).toLocaleString('fa-IR', { maximumFractionDigits: d || 0 }); };
  var pc = function (v) { return v == null ? '\u2014' : fa(v * 100) + '\u066A'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var norm = function (s) { return String(s || '').replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim(); };
  var ago = function (t) {
    if (!t) return '\u2014'; var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 90) return 'لحظاتی پیش'; if (s < 5400) return fa(s / 60) + ' دقیقه پیش';
    if (s < 129600) return fa(s / 3600) + ' ساعت پیش'; return fa(s / 86400) + ' روز پیش';
  };
  var left = function (t) {
    if (!t) return '\u2014'; var s = (t - Date.now()) / 1000; if (s <= 0) return 'به‌زودی';
    return s < 5400 ? fa(s / 60) + ' دقیقه دیگر' : fa(s / 3600, 1) + ' ساعت دیگر';
  };
  var fv = function (v) { return v === true ? 'روشن' : v === false ? 'خاموش' : v === undefined || v === null || v === '' ? '\u2014' : String(v); };

  function req(method, path, body, key, ms) {
    var c = new AbortController(), tm = setTimeout(function () { c.abort(); }, ms || 9000), h = {};
    if (key) h['X-Key'] = key; if (body) h['Content-Type'] = 'application/json';
    return fetch(API + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: c.signal, cache: 'no-store' })
      .then(function (r) { clearTimeout(tm); return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: null }; }); })
      .catch(function () { clearTimeout(tm); return { s: 0, j: null }; });
  }

  var cfg = { v: '', brain: {}, page: {}, css: {}, customCss: '', dom: {}, rep: {} }, appliedCss = {};
  var B = function (k, d) { var v = cfg.brain[k]; return v === undefined || v === null || v === '' ? d : v; };
  var P = function (k, d) { var v = cfg.page[k]; return v === undefined || v === null || v === '' ? d : v; };
  var view = 'status', open = false, busy = false, chat = [], prop = null, rows = [], rev = null, statusHtml = '', dot = '#3fb950', timer;

  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;direction:rtl;font-family:inherit';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>' +
    '*{box-sizing:border-box}.w{direction:ltr;display:flex;flex-direction:column;align-items:flex-end;color:var(--fg,#e6edf3)}' +
    '.b{width:var(--sz,46px);height:var(--sz,46px);border-radius:50%;border:2px solid var(--c,#3fb950);background:#161b22;color:#ffffff;font-size:calc(var(--sz,46px)*.46);line-height:1;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 14px rgba(0,0,0,.65);padding:0}' +
    '.b::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--c,#3fb950);opacity:0;animation:p 2.4s infinite}@keyframes p{0%{transform:scale(.85);opacity:.55}100%{transform:scale(1.25);opacity:0}}' +
    '.p{display:none;direction:rtl;text-align:right;max-height:74vh;overflow:auto;width:var(--w,320px);max-width:calc(100vw - 28px);margin:0 0 10px;background:var(--bg,#0d1117);border:1px solid var(--bd,#30363d);border-radius:12px;padding:10px;font-size:12.5px;line-height:1.7;box-shadow:0 6px 24px #000a}' +
    '.o .p{display:block}.t{display:flex;gap:4px;margin-bottom:8px}.t button{flex:1;padding:5px;border-radius:7px;border:1px solid var(--bd,#30363d);background:transparent;color:var(--mut,#8b949e);cursor:pointer;font:inherit}' +
    '.t button.a{background:var(--ac,#58a6ff);color:#fff;border-color:var(--ac,#58a6ff)}h4{margin:0 0 6px;font-size:14px;display:flex;justify-content:space-between;align-items:center}' +
    '.d{width:10px;height:10px;border-radius:50%;display:inline-block}.r{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--bd,#30363d);padding:3px 0}.r span:first-child{color:var(--mut,#8b949e)}' +
    'svg{display:block;width:100%;height:34px;margin:6px 0 2px}.s{color:var(--mut,#8b949e);font-size:11px}.h{color:var(--ac,#58a6ff);font-size:11.5px;margin-top:8px}' +
    '.ms{max-height:210px;overflow:auto;margin-bottom:6px}.u,.a2{padding:5px 8px;border-radius:8px;margin:3px 0;max-width:92%}.u{background:var(--ac,#58a6ff);color:#fff;margin-right:auto}.a2{background:var(--bd,#30363d);margin-left:auto}' +
    '.pc{border:1px solid var(--ac,#58a6ff);border-radius:8px;padding:6px;margin:6px 0;max-height:160px;overflow:auto}textarea,input{width:100%;margin:4px 0;padding:6px;border-radius:6px;border:1px solid var(--bd,#30363d);background:transparent;color:inherit;font:inherit}' +
    'button.k{padding:6px 10px;border-radius:6px;border:0;background:#238636;color:#fff;cursor:pointer;font:inherit;margin:2px 0}button.k.x{background:#6e7681}button.k.u2{background:#9a6700;padding:1px 8px;font-size:11px}.ls{margin:3px 0}' +
    '</style><div class="w" id="w"><div class="p" id="p"><div class="t"><button id="cl" style="flex:0 0 34px">\u2715</button><button data-v="status">وضعیت</button><button data-v="chat">دستیار</button><button data-v="review">مرور</button></div><div id="c"></div></div><button class="b" id="b" title="مغز GOLBIT">' + DEFAULT_ICON + '</button></div>';
  var $ = function (id) { return root.getElementById(id); };
  var wrap = $('w');
  var all = function (sel, fn) { Array.prototype.forEach.call(root.querySelectorAll(sel), fn); };

  function scanPageContext() {
    var cssVars = {}, classSet = {}, textList = [], textSeen = {};
    try {
      Array.prototype.forEach.call(document.styleSheets, function (sheet) {
        try {
          Array.prototype.forEach.call(sheet.cssRules || [], function (rule) {
            if (rule.style) {
              for (var i = 0; i < rule.style.length; i++) {
                var propName = rule.style[i];
                if (propName && propName.indexOf('--') === 0) {
                  cssVars[propName] = rule.style.getPropertyValue(propName).trim();
                }
              }
            }
          });
        } catch (e) {}
      });
    } catch (e) {}
    if (document.body) {
      var els = document.body.querySelectorAll('*');
      for (var i = 0; i < els.length && i < 400; i++) {
        var el = els[i];
        if (host.contains(el)) continue;
        if (el.id) classSet['#' + el.id] = 1;
        if (typeof el.className === 'string' && el.className.trim()) {
          el.className.trim().split(/\s+/).slice(0, 3).forEach(function (cls) {
            if (/^[a-zA-Z0-9_-]{1,28}$/.test(cls)) classSet['.' + cls] = 1;
          });
        }
      }
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), nd;
      while ((nd = w.nextNode()) && textList.length < 75) {
        var p = nd.parentElement;
        if (!p || host.contains(p) || /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/.test(p.tagName)) continue;
        var txt = String(nd.nodeValue || '').trim();
        if (txt.length >= 2 && txt.length <= 60 && !/^[0-9.,:%+\-\s$/]+$/.test(txt) && !textSeen[txt]) {
          textSeen[txt] = 1;
          textList.push(txt);
        }
      }
    }
    return { cssVars: cssVars, classes: Object.keys(classSet).slice(0, 50), texts: textList };
  }

  var PRESETS = {
    midnight: 'html,body{background:#040711!important;color:#e2e8f0!important} header,nav,section,article,aside,footer,div[class]{border-color:#1e293b!important}',
    emerald: 'html,body{background:#03110d!important;color:#ecfdf5!important} header,nav,section,article,aside,footer,div[class]{border-color:#115e59!important}',
    gold: 'html,body{background:#120d04!important;color:#fefce8!important} header,nav,section,article,aside,footer,div[class]{border-color:#854d0e!important}',
    crimson: 'html,body{background:#140508!important;color:#fff1f2!important} header,nav,section,article,aside,footer,div[class]{border-color:#9f1239!important}',
    ocean: 'html,body{background:#04101a!important;color:#e0f2fe!important} header,nav,section,article,aside,footer,div[class]{border-color:#075985!important}',
    light: 'html,body{background:#f1f5f9!important;color:#0f172a!important} header,nav,section,article,aside,footer,div[class]{background-color:#ffffff!important;color:#0f172a!important;border-color:#cbd5e1!important}'
  };
  var origNodes = new WeakMap();
  var textTimer = null;

  function setStyleTag(id, cssText) {
    var el = document.getElementById(id);
    if (!cssText) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('style'); el.id = id; document.head.appendChild(el); }
    if (el.textContent !== cssText) el.textContent = cssText;
  }

  // تراز کردن دکمه «مدیر» گوشه پایین سمت چپ و افزودن فاصله امن به پایین صفحه
  function alignCornerControls() {
    var isMob = window.innerWidth <= 768;
    var padX = isMob ? '14px' : '16px';
    var padY = isMob ? '14px' : '16px';
    if (document.body) {
      var btns = document.body.querySelectorAll('button, a, div[role="button"]');
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (host.contains(el)) continue;
        var txt = (el.textContent || '').trim();
        if (txt.indexOf('مدیر') >= 0 && txt.length <= 16) {
          var cs = window.getComputedStyle(el);
          if (cs.position === 'fixed') {
            el.style.setProperty('left', padX, 'important');
            el.style.setProperty('bottom', padY, 'important');
            el.style.setProperty('z-index', '2147482900', 'important');
          }
        }
      }
    }
    setStyleTag('gb-corner-safe-css',
      '@media (max-width:768px){body{padding-bottom:74px!important}}' +
      '@media (min-width:769px){body{padding-bottom:56px!important}}'
    );
  }

  function applyTextsNow() {
    var repObj = cfg.rep || {}, domObj = cfg.dom || {};
    var pairs = [];
    Object.keys(repObj).forEach(function (k) {
      var pts = String(repObj[k] || '').split('=>');
      if (pts.length === 2 && pts[0].trim() && pts[1].trim()) {
        pairs.push({ rawOld: pts[0].trim(), normOld: norm(pts[0]), valNew: pts[1].trim() });
      }
    });
    if (document.body) {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false), nd;
      while ((nd = w.nextNode())) {
        var p = nd.parentElement;
        if (!p || host.contains(p) || /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/.test(p.tagName)) continue;
        var base = origNodes.has(nd) ? origNodes.get(nd) : nd.nodeValue;
        if (!origNodes.has(nd) && pairs.length) origNodes.set(nd, base);
        var next = base;
        for (var i = 0; i < pairs.length; i++) {
          var pr = pairs[i];
          if (next.indexOf(pr.rawOld) >= 0) {
            next = next.split(pr.rawOld).join(pr.valNew);
          } else if (norm(next) === pr.normOld) {
            next = pr.valNew;
          }
        }
        if (nd.nodeValue !== next) nd.nodeValue = next;
      }
    }
    Object.keys(domObj).forEach(function (sel) {
      var val = domObj[sel]; if (!val) return;
      try {
        document.querySelectorAll(sel).forEach(function (el) {
          if (host.contains(el)) return;
          if (val === '__HIDE__') el.style.display = 'none';
          else if (val === '__SHOW__') el.style.display = '';
          else if (el.textContent !== val) el.textContent = val;
        });
      } catch (e) {}
    });
  }

  function scheduleTexts() {
    clearTimeout(textTimer);
    textTimer = setTimeout(function () {
      applyTextsNow();
      alignCornerControls();
    }, 180);
  }

  function applyCfg() {
    var isMob = window.innerWidth <= 768;
    var dark = B('theme', 'dark') !== 'light', st = host.style, side = B('side', 'right') === 'right', top = B('vertical', 'bottom') === 'top';
    st.left = st.right = st.top = st.bottom = 'auto';

    var rawX = +B('offsetX', 16);
    var rawY = +B('offsetY', 16);
    var ox = isMob ? Math.min(rawX, 14) : Math.max(rawX, 16);
    var oy = isMob ? 14 : Math.max(rawY, 16);

    st[side ? 'right' : 'left'] = ox + 'px';
    st[top ? 'top' : 'bottom'] = top ? ('calc(' + oy + 'px + env(safe-area-inset-top,0px))') : (oy + 'px');

    wrap.style.flexDirection = top ? 'column-reverse' : 'column';
    wrap.style.alignItems = side ? 'flex-end' : 'flex-start';
    var set = function (k, v) { wrap.style.setProperty(k, v); };
    set('--bg', dark ? '#0d1117' : '#ffffff');
    set('--fg', dark ? '#e6edf3' : '#1f2328');
    set('--bd', dark ? '#30363d' : '#d0d7de');
    set('--mut', dark ? '#8b949e' : '#656d76');
    set('--ac', B('accent', '#58a6ff'));

    var baseSz = +B('size', 46);
    var effSz = isMob ? Math.min(baseSz, 42) : baseSz;
    set('--sz', effSz + 'px');
    set('--w', (+B('width', 320)) + 'px');

    var hid = B('hidden', false) === true, bt = $('b');
    var rawIcon = B('icon', DEFAULT_ICON);
    var safeIcon = VALID_ICONS.indexOf(rawIcon) >= 0 ? rawIcon : DEFAULT_ICON;
    bt.textContent = hid ? '' : safeIcon;
    bt.style.opacity = hid ? '.35' : '1';
    bt.style.width = bt.style.height = hid ? '14px' : '';

    Object.keys(appliedCss).forEach(function (k) { if (!(k in cfg.css)) { document.documentElement.style.removeProperty(k); delete appliedCss[k]; } });
    Object.keys(cfg.css).forEach(function (k) { document.documentElement.style.setProperty(k, cfg.css[k]); appliedCss[k] = 1; });

    var presetCss = PRESETS[P('preset', 'default')] || '';
    var scale = +P('fontScale', 1);
    if (scale && scale !== 1) presetCss += ' html{font-size:' + Math.round(scale * 100) + '%!important}';
    if (P('compact', false)) presetCss += ' *{line-height:1.35!important}';
    setStyleTag('gb-ai-preset-css', presetCss);
    setStyleTag('gb-ai-custom-css', cfg.customCss || '');
    applyTextsNow();
    alignCornerControls();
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
    var h = '<h4><span>' + DEFAULT_ICON + ' ' + esc(B('title', 'مغز GOLBIT')) + '</span><span class="d" style="background:' + col + '"></span></h4>';
    if (notes.length) h += '<div class="s" style="color:#d29922">' + esc(notes.join(' \u00B7 ')) + '</div>';
    if (ed && B('showEngine', true)) {
      var v = ed.v14 || {}, run = (v.runs || [])[0], n = 0, w = 0, l = 0, hs = ed.health && ed.health.status, hm = { HEALTHY: 'سالم', WARMING_UP: 'در حال گرم‌شدن', DEGRADED: 'افت کیفیت', NO_DB: 'بدون دیتابیس' };
      (v.samples || []).forEach(function (x) { n += +x.n || 0; w += +x.w || 0; l += +x.l || 0; });
      h += '<div class="h">موتور اصلی (v14)</div>';
      if (hs) h += row('وضعیت', esc(hm[hs] || hs));
      h += row('نمونه‌های یادگیری', fa(n) + (w + l ? ' (برد ' + fa(w) + ' / باخت ' + fa(l) + ')' : ''));
      if (run) h += row('آخرین مرور یادگیری', ago(+run.ran_at) + (run.decision ? ' \u00B7 ' + esc(String(run.decision).slice(0, 14)) : ''));
      if (v.nextLearnAt) h += row('مرور بعدی', left(v.nextLearnAt));
    }
    if (st && B('showRadar', true)) {
      var m = st.model || {}, br = st.brier || {};
      h += '<div class="h">رادار پامپ/دامپ</div>';
      h += row('داده بازار', (st.mode === 'ws' ? 'زنده (WebSocket)' : 'REST') + ' \u00B7 ' + fa(st.symbols) + ' نماد \u00B7 ' + fa(st.wsAgeSec) + ' ثانیه پیش');
      h += row('نمونه‌های برچسب‌خورده', fa(st.labeled) + ' \u00B7 باز: ' + fa(st.open));
      h += row('نرخ موفقیت', st.labeled ? pc(st.winRate) : '\u2014');
      h += row('نسخه مدل', 'v' + fa(m.activeVersion || 0) + (br.active != null ? ' \u00B7 خطا ' + fa(br.active, 3) : ''));
      if (B('showSpark', true)) h += spark(rl && rl.s === 200 ? rl.j : []);
      if (B('showBars', true)) h += bars((st.buckets || []).map(function (x) { return { w: x.w, n: x.n }; }), 'نرخ موفقیت واقعی به‌تفکیک امتیاز (۰ تا ۱۰۰)');
    } else if (needKey) h += keyForm();
    statusHtml = h;
  }
  function paintStatus() { $('c').innerHTML = statusHtml || '<div class="s">در حال دریافت...</div>'; bindKey(); }

  function bubble(m) { return '<div class="' + (m.r === 'u' ? 'u' : 'a2') + '">' + esc(m.t) + '</div>'; }
  function diffHtml(d) { return d.map(function (x) { return row(esc(x.label), esc(fv(x.old)) + ' \u2192 ' + esc(fv(x.new))); }).join(''); }
  function logHtml() {
    if (!rows.length) return '<div class="s">هنوز تغییری ثبت نشده</div>';
    return rows.slice(0, 6).map(function (r) {
      var act = r.status === 'applied' ? '<button class="k u2" data-u="' + r.id + '">برگردان</button>' : '<span class="s">' + (r.status === 'undone' ? 'برگردانده شد' : r.status === 'undo' ? 'برگشت' : '') + '</span>';
      return '<div class="r"><span>' + esc(String(r.msg).slice(0, 32)) + ' \u00B7 ' + ago(r.t) + '</span><span>' + act + '</span></div>';
    }).join('');
  }
  function paintChat() {
    var key = getKey(); if (!key) { $('c').innerHTML = keyForm(); bindKey(); return; }
    var keep = $('ci') ? $('ci').value : '';
    var h = '<div class="ms" id="ms">' + (chat.length ? chat.map(bubble).join('') : '<div class="s">هر تغییری در رنگ، تم، متن‌های صفحه یا تنظیمات می‌خواهی بگو.</div>') + '</div>';
    if (prop) h += '<div class="pc"><div class="s">پیش‌نمایش تغییر:</div>' + diffHtml(prop.diff) + '<button class="k" id="pa">\u2705 تایید و اعمال</button> <button class="k x" id="pr">\u2716 لغو</button></div>';
    h += '<textarea id="ci" rows="2" placeholder="دستور خود را بنویس..."></textarea><button class="k" id="cs">' + (busy ? 'در حال بررسی صفحه...' : 'ارسال') + '</button>';
    h += '<div class="h">تغییرات اخیر</div>' + logHtml();
    $('c').innerHTML = h; $('ci').value = keep; var ms = $('ms'); ms.scrollTop = ms.scrollHeight;
    $('cs').onclick = send; if ($('pa')) { $('pa').onclick = function () { decide('apply'); }; $('pr').onclick = function () { decide('reject'); }; }
    all('[data-u]', function (b) { b.onclick = function () { undo(+b.getAttribute('data-u')); }; });
  }
  function send() {
    var m = $('ci').value.trim(); if (!m || busy) return;
    chat.push({ r: 'u', t: m }); busy = true; prop = null; $('ci').value = ''; paintChat();
    var pCtx = scanPageContext();
    req('POST', '/radar/copilot/chat', { message: m, history: chat.slice(-7, -1), pageContext: pCtx }, getKey(), 50000).then(function (r) {
      busy = false;
      if (r.s === 401) chat.push({ r: 'a', t: 'کلید ادمین اشتباه است؛ از تب وضعیت دوباره وارد کن.' });
      else if (r.j) {
        chat.push({ r: 'a', t: r.j.reply || '\u2014' }); prop = r.j.proposal || null;
        if (r.j.rejected && r.j.rejected.length) chat.push({ r: 'a', t: 'این موارد پذیرفته نشد: ' + r.j.rejected.map(function (x) { return x.key + ' (' + x.err + ')'; }).join('، ') });
      } else chat.push({ r: 'a', t: r.s === 0 ? 'اتصال به سرور برقرار نیست.' : 'سرور پاسخ نامعتبر داد (کد ' + r.s + ').' });
      paintChat();
    });
  }
  function decide(kind) {
    if (!prop) return; var id = prop.id; busy = true; paintChat();
    req('POST', '/radar/copilot/' + kind, { id: id }, getKey(), 15000).then(function (r) {
      busy = false; prop = null;
      chat.push({ r: 'a', t: kind === 'apply' ? (r.j && r.j.ok ? 'اعمال شد \u2705' : 'اعمال نشد: ' + ((r.j && r.j.error) || 'خطا')) : 'لغو شد.' });
      if (kind === 'apply') refreshCfg();
      loadLog();
    });
  }
  function undo(id) { req('POST', '/radar/copilot/undo', { id: id }, getKey(), 15000).then(function (r) { chat.push({ r: 'a', t: r.j && r.j.ok ? 'برگردانده شد \u21A9' : 'برگشت ممکن نشد: ' + ((r.j && r.j.error) || 'خطا') }); refreshCfg(); loadLog(); }); }
  function loadLog() { if (!getKey()) return; req('GET', '/radar/copilot/log', null, getKey()).then(function (r) { if (r.s === 200 && r.j) rows = r.j.rows || []; if (open && view === 'chat') paintChat(); }); }
  function refreshCfg() { return req('GET', '/ui/config').then(function (r) { if (r.s === 200 && r.j && r.j.v !== cfg.v) { cfg = r.j; applyCfg(); } }); }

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
      (R.suggestions || []).forEach(function (s) { h += '<div class="pc"><div class="s">پیشنهاد مرور: ' + esc(s.text) + '</div>' + diffHtml(s.diff) + '<button class="k" data-sa="' + s.id + '">\u2705 تایید و اعمال</button></div>'; });
    }
    $('c').innerHTML = h; bindKey();
    $('rr').onclick = function () { if (busy) return; busy = true; paintReview(); req('POST', '/radar/review/run', {}, key, 50000).then(function (r) { busy = false; if (r.j) rev = r.j; paintReview(); }); };
    all('[data-sa]', function (b) { b.onclick = function () { req('POST', '/radar/copilot/apply', { id: +b.getAttribute('data-sa') }, key, 15000).then(function () { rev = null; refreshCfg(); loadReview(); loadLog(); }); }; });
  }
  function loadReview() { var k = getKey(); if (!k) return; req('GET', '/radar/review', null, k, 15000).then(function (r) { if (r.s === 200) rev = r.j; if (open && view === 'review') paintReview(); }); }

  function show(v) {
    view = v; all('.t button[data-v]', function (b) { b.className = b.getAttribute('data-v') === v ? 'a' : ''; });
    if (v === 'status') paintStatus(); else if (v === 'chat') { paintChat(); loadLog(); } else { paintReview(); if (!rev) loadReview(); }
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
  function boot() {
    document.body.appendChild(host);
    applyCfg(); tick(); loop();
    window.addEventListener('resize', applyCfg);
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        scheduleTexts();
      }).observe(document.body, { childList: true, subtree: true });
    }
  }
  try { if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot); } catch (e) { console.error('GolbitBrain:', e); }
/* --- استایل پویا، حذف نقطه سبز، چیدمان عمودی و حالت آفلاین تمیز --- */
(function initDynamicOnlineBadges() {
  var styleId = 'gb-dynamic-online-badges';
  if (!document.getElementById(styleId)) {
    var st = document.createElement('style');
    st.id = styleId;
    st.textContent =
      '@keyframes gbLiveGlow{0%,100%{box-shadow:0 0 6px rgba(16,185,129,.22),inset 0 0 6px rgba(16,185,129,.08);border-color:rgba(16,185,129,.42)}50%{box-shadow:0 0 14px rgba(16,185,129,.52),inset 0 0 10px rgba(16,185,129,.18);border-color:rgba(52,211,153,.8)}}' +
      '@keyframes gbShimmer{0%{transform:translateX(160%) skewX(-20deg)}30%,100%{transform:translateX(-240%) skewX(-20deg)}}' +
      '@keyframes gbCountBump{0%{transform:scale(1)}40%{transform:scale(1.13);box-shadow:0 0 16px rgba(56,189,248,.65)}100%{transform:scale(1)}}' +
      '.gb-badges-stack{display:inline-flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:center!important;gap:5px!important}' +
      '.gb-badge-live,.gb-badge-offline,.gb-badge-users{position:relative!important;overflow:hidden!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;padding:3px 10px!important;border-radius:999px!important;font-size:11px!important;line-height:1.3!important;white-space:nowrap!important;transition:transform .2s ease!important}' +
      '.gb-badges-stack .gb-badge-live,.gb-badges-stack .gb-badge-offline,.gb-badges-stack .gb-badge-users{width:100%!important}' +
      '.gb-badge-live{background:linear-gradient(135deg,rgba(6,78,59,.48),rgba(15,23,42,.82))!important;border:1px solid rgba(16,185,129,.45)!important;color:#a7f3d0!important;animation:gbLiveGlow 2.6s ease-in-out infinite!important}' +
      '.gb-badge-live::before,.gb-badge-offline::before{display:none!important;content:none!important}' +
      '.gb-badge-live span:empty,.gb-badge-live i,.gb-badge-live b,.gb-badge-live svg,.gb-badge-live img,.gb-badge-live [class*="dot"],.gb-badge-live [class*="pulse"],.gb-badge-live [class*="led"],.gb-badge-live [class*="status"],.gb-badge-offline span:empty,.gb-badge-offline i,.gb-badge-offline b,.gb-badge-offline svg,.gb-badge-offline img,.gb-badge-offline [class*="dot"],.gb-badge-offline [class*="pulse"],.gb-badge-offline [class*="led"],.gb-badge-offline [class*="status"]{display:none!important}' +
      '.gb-badge-offline{background:linear-gradient(135deg,rgba(127,29,29,.42),rgba(15,23,42,.86))!important;border:1px solid rgba(248,113,113,.45)!important;color:#fca5a5!important;box-shadow:none!important;animation:none!important}' +
      '.gb-badge-offline::after{display:none!important;animation:none!important}' +
      '.gb-badge-offline *,.gb-badge-offline *::before,.gb-badge-offline *::after{animation:none!important}' +
      '.gb-badge-users{background:linear-gradient(135deg,rgba(12,74,110,.52),rgba(15,23,42,.85))!important;border:1px solid rgba(56,189,248,.42)!important;color:#bae6fd!important;box-shadow:0 0 10px rgba(56,189,248,.16)!important}' +
      '.gb-badge-live::after,.gb-badge-users::after{content:"";position:absolute;top:0;left:0;width:45%;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);animation:gbShimmer 5s infinite ease-in-out;pointer-events:none}' +
      '.gb-cnt-bump{animation:gbCountBump .5s cubic-bezier(.22,1,.36,1)!important}' +
      '.gb-silent-offline-banner{height:0!important;min-height:0!important;max-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;position:absolute!important;clip:rect(0,0,0,0)!important}';
    document.head.appendChild(st);
  }

  var weSetOffline = false;
  var savedLiveText = 'آنلاین (لحظه‌ای)';
  var stripDots = function (s) { return String(s || '').replace(/[●•🟢🔴🟡⬤▪▫]/g, '').replace(/\s+/g, ' ').trim(); };

  function findAndSilenceOfflineBanner() {
    var isBannerOffline = false;
    document.querySelectorAll('.gb-silent-offline-banner').forEach(function (el) {
      var txt = (el.textContent || '').trim();
      var cs = window.getComputedStyle(el);
      var stillActive = txt.indexOf('جریان زنده قطع') >= 0 && txt.length <= 45 && cs.display !== 'none' && cs.visibility !== 'hidden';
      if (stillActive) {
        isBannerOffline = true;
      } else {
        el.classList.remove('gb-silent-offline-banner');
      }
    });

    var nodes = document.body.querySelectorAll('div, p, span, section, aside');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (host.contains(el)) continue;
      var txt = (el.textContent || '').trim();
      if (!txt || txt.length > 45 || txt.indexOf('جریان زنده قطع') < 0) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      var box = el;
      while (box.parentElement && box.parentElement !== document.body && box.parentElement.tagName !== 'HEADER') {
        var pt = (box.parentElement.textContent || '').trim();
        if (pt === txt && box.parentElement.children.length <= 2) box = box.parentElement;
        else break;
      }
      box.classList.add('gb-silent-offline-banner');
      isBannerOffline = true;
    }
    return isBannerOffline;
  }

  function cleanLiveTextNodes(el, desiredText) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), nd, mainNode = null;
    while ((nd = w.nextNode())) {
      var cleaned = stripDots(nd.nodeValue);
      if (!cleaned) {
        if (nd.nodeValue !== '') nd.nodeValue = '';
        continue;
      }
      if (!mainNode) mainNode = nd;
      if (nd.nodeValue.trim() !== cleaned) nd.nodeValue = cleaned;
    }
    if (desiredText) {
      if (mainNode) {
        if (mainNode.nodeValue.trim() !== desiredText) mainNode.nodeValue = desiredText;
      } else {
        el.textContent = desiredText;
      }
    }
  }

  function enhanceBadges() {
    if (!document.body) return;
    var bannerOffline = findAndSilenceOfflineBanner();
    var netOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
    var liveEl = document.querySelector('[data-gb-role="live"]');
    var usersEl = document.querySelector('[data-gb-role="users"]');

    var nodes = document.body.querySelectorAll('span, div, button, a');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (host.contains(el) || el.querySelector('div, p, section, header')) continue;
      var rect = el.getBoundingClientRect();
      if (rect.top < 0 || rect.top > 140 || rect.width === 0 || rect.width > 165) continue;
      var txt = (el.textContent || '').trim();
      if (!txt || txt.length > 24) continue;

      if (!liveEl && (/لحظه[\s\u200c]*ای/.test(txt) || /آفلاین/.test(txt)) && !/[0-9۰-۹]/.test(txt)) {
        el.setAttribute('data-gb-role', 'live');
        liveEl = el;
      } else if (/[0-9۰-۹]/.test(txt) && txt.indexOf('آنلاین') >= 0 && !/لحظه/.test(txt)) {
        el.setAttribute('data-gb-role',
