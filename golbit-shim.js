/* GOLBIT Shim — درخواست‌های coingecko را از مسیر سرور خودت عبور می‌دهد (برای گوشی‌های پشت فیلترشکن).
   باید اولین اسکریپت داخل <head> باشد: <script src="golbit-shim.js"></script> */
(function () {
  if (window.__gbShim || !window.fetch) return; window.__gbShim = 1;
  var API = (typeof window.GL_API === 'string' && window.GL_API) || 'https://api.sgzco.ir', f = window.fetch;
  window.fetch = function (u, o) {
    try {
      var s = typeof u === 'string' ? u : (u && u.url) || '', m = s.match(/^https:\/\/api\.coingecko\.com\/(api\/v3\/.*)$/);
      if (m) return f(API + '/gb/proxy/cg/' + m[1], { cache: 'no-store' }).then(function (r) { return r.ok ? r : f(u, o); }).catch(function () { return f(u, o); });
    } catch (e) {}
    return f.apply(this, arguments);
  };
})();
