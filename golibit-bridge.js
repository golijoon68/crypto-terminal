/**
 * پل ارتباطی هوشمند فرانت‌اند گلبیت (GitHub Pages)
 * - اولویت ۱: سرور اصلی تاینی‌کیس (با مهلت ۳ ثانیه)
 * - اولویت ۲: سرور پشتیبان کلودفلر (سوییچ خودکار در صورت قطعی)
 * - تمام محاسبات روی سرور انجام می‌شود؛ مرورگر فقط نمایش‌دهنده است.
 */

window.GOLBIT_CONFIG = window.GOLBIT_CONFIG || {
  primaryUrl: 'https://api.sgzco.ir', // آدرس تونل کلودفلر تاینی‌کیس شما
  standbyUrl: 'https://golbit-api.golijoon68.workers.dev',
  currentUiVersion: '2.0.0'
};

export const GolbitBridge = {
  activeBaseUrl: window.GOLBIT_CONFIG.primaryUrl,
  activeNodeType: 'primary', // 'primary' | 'standby'
  adminToken: sessionStorage.getItem('golbit_admin_token') || '',

  setAdminToken(token) {
    this.adminToken = token || '';
    if (token) sessionStorage.setItem('golbit_admin_token', token);
    else sessionStorage.removeItem('golbit_admin_token');
  },

  async fetchWithTimeout(url, options = {}, timeoutMs = 3000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  },

  /**
   * ارسال درخواست هوشمند با سوییچ خودکار (اصلی -> پشتیبان)
   */
  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (this.adminToken) {
      headers['Authorization'] = `Bearer ${this.adminToken}`;
    }

    const reqOpts = { ...options, headers };

    // تلاش اول: سرور اصلی تاینی‌کیس (مهلت ۳ ثانیه)
    try {
      const res = await this.fetchWithTimeout(`${window.GOLBIT_CONFIG.primaryUrl}${path}`, reqOpts, 3000);
      if (res.ok || res.status === 401 || res.status === 429) {
        this.activeBaseUrl = window.GOLBIT_CONFIG.primaryUrl;
        this.activeNodeType = 'primary';
        this.updateNodeBadge();
        return await res.json();
      }
    } catch {
      // سوییچ خودکار به سرور پشتیبان کلودفلر
    }

    // تلاش دوم: سرور پشتیبان کلودفلر
    const fallbackRes = await this.fetchWithTimeout(`${window.GOLBIT_CONFIG.standbyUrl}${path}`, reqOpts, 8000);
    this.activeBaseUrl = window.GOLBIT_CONFIG.standbyUrl;
    this.activeNodeType = 'standby';
    this.updateNodeBadge();
    return await fallbackRes.json();
  },

  /**
   * نمایش برچسب وضعیت سرور بالای صفحه (🟢 سرور اصلی / 🟡 سرور پشتیبان)
   */
  updateNodeBadge() {
    let badge = document.getElementById('golbit-node-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'golbit-node-badge';
      badge.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;padding:6px 12px;border-radius:999px;font-family:tahoma,sans-serif;font-size:12px;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.3);';
      document.body.appendChild(badge);
    }
    if (this.activeNodeType === 'primary') {
      badge.style.background = '#15803d';
      badge.textContent = '🟢 متصل به سرور اصلی (تاینی‌کیس)';
    } else {
      badge.style.background = '#b45309';
      badge.textContent = '🟡 حالت پشتیبان (کلودفلر)';
    }
  },

  /**
   * بررسی وجود نسخه جدید و نمایش بنر آپدیت در مرورگر
   */
  async checkUiUpdate() {
    try {
      const info = await this.request('/v2/version');
      if (info?.uiVersion && info.uiVersion !== window.GOLBIT_CONFIG.currentUiVersion) {
        const banner = document.createElement('div');
        banner.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:10000;background:#1d4ed8;color:#fff;padding:10px;text-align:center;font-family:tahoma,sans-serif;font-size:13px;direction:rtl;';
        banner.innerHTML = `نسخه جدید گلبیت (${info.uiVersion}) آماده است. <button onclick="location.reload(true)" style="margin-right:8px;padding:4px 10px;border:none;border-radius:6px;cursor:pointer;">به‌روزرسانی صفحه</button>`;
        document.body.appendChild(banner);
      }
    } catch {
      // نادیده گرفتن خطای چک نسخه
    }
  }
};

window.GolbitBridge = GolbitBridge;