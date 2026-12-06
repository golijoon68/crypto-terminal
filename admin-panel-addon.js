/**
 * افزونه پنل مدیر برای index.html:
 * - ورود امن با رمز عبور + کد ۶ رقمی گوگل اتنتیکیتور (بدون رمز در URL)
 * - داشبورد سلامت سرور (فید، تاخیر، دیسک، رم، بکاپ، تیکت‌ها)
 * - چت اختصاصی با دستیار هوشمند مدیر (Admin Core Agent)
 */

import { GolbitBridge } from './golibit-bridge.js';

export function mountAdminAddon(containerId = 'golbit-admin-addon') {
  let root = document.getElementById(containerId);
  if (!root) {
    root = document.createElement('div');
    root.id = containerId;
    root.style.cssText = 'direction:rtl;font-family:tahoma,sans-serif;background:#0f172a;color:#f8fafc;padding:16px;border-radius:12px;margin:16px auto;max-width:720px;border:1px solid #334155;';
    document.body.appendChild(root);
  }

  root.innerHTML = `
    <h3 style="margin-top:0;color:#38bdf8;">🛠️ پنل مدیریت و سلامت سرور گلبیت کور</h3>
    <div id="gb-login-box" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <input id="gb-pass" type="password" placeholder="رمز عبور مدیر" style="padding:8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;flex:1;" />
      <input id="gb-totp" type="text" maxlength="6" placeholder="کد ۶ رقمی گوگل اتنتیکیتور" style="padding:8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;width:190px;" />
      <button id="gb-login-btn" style="padding:8px 16px;border:none;border-radius:8px;background:#2563eb;color:#fff;cursor:pointer;">ورود امن</button>
    </div>
    <div id="gb-auth-msg" style="font-size:12px;color:#fbbf24;margin-bottom:10px;"></div>

    <div id="gb-admin-content" style="display:none;">
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <button id="gb-refresh-health" style="padding:6px 12px;border-radius:8px;border:none;background:#0f766e;color:#fff;cursor:pointer;">🔄 بروزرسانی سلامت سرور</button>
        <button id="gb-backup-now" style="padding:6px 12px;border-radius:8px;border:none;background:#7c3aed;color:#fff;cursor:pointer;">💾 بکاپ فوری رمزنگاری‌شده</button>
        <button id="gb-logout-btn" style="padding:6px 12px;border-radius:8px;border:none;background:#dc2626;color:#fff;cursor:pointer;">خروج</button>
      </div>
      <pre id="gb-health-out" style="background:#020617;padding:10px;border-radius:8px;font-size:12px;overflow:auto;max-height:220px;direction:ltr;text-align:left;"></pre>

      <h4 style="color:#a78bfa;margin-bottom:6px;">🤖 دستیار هوشمند مدیر (رفع اشکال و پیشنهاد تغییر)</h4>
      <div id="gb-chat-log" style="background:#020617;padding:10px;border-radius:8px;min-height:90px;max-height:220px;overflow:auto;font-size:13px;margin-bottom:8px;"></div>
      <div style="display:flex;gap:8px;">
        <input id="gb-chat-input" type="text" placeholder="مثلاً: چرا دیشب سیگنال نیومد؟ یا وضعیت دیتابیس چطوره؟" style="flex:1;padding:8px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#fff;" />
        <button id="gb-chat-send" style="padding:8px 16px;border:none;border-radius:8px;background:#0284c7;color:#fff;cursor:pointer;">ارسال</button>
      </div>
    </div>
  `;

  const loginBox = root.querySelector('#gb-login-box');
  const adminContent = root.querySelector('#gb-admin-content');
  const authMsg = root.querySelector('#gb-auth-msg');
  const healthOut = root.querySelector('#gb-health-out');
  const chatLog = root.querySelector('#gb-chat-log');

  async function loadHealth() {
    healthOut.textContent = 'در حال دریافت اطلاعات سلامت سرور...';
    const data = await GolbitBridge.request('/v2/observability');
    healthOut.textContent = JSON.stringify(data, null, 2);
  }

  function showLoggedIn() {
    loginBox.style.display = 'none';
    adminContent.style.display = 'block';
    authMsg.textContent = '✅ ورود امن انجام شد.';
    loadHealth();
  }

  if (GolbitBridge.adminToken) {
    showLoggedIn();
  }

  root.querySelector('#gb-login-btn').addEventListener('click', async () => {
    const password = root.querySelector('#gb-pass').value;
    const totpCode = root.querySelector('#gb-totp').value;
    authMsg.textContent = 'در حال بررسی...';
    const res = await GolbitBridge.request('/v2/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password, totpCode })
    });
    if (res.ok && res.token) {
      GolbitBridge.setAdminToken(res.token);
      showLoggedIn();
    } else {
      authMsg.textContent = `❌ ${res.error || 'ورود ناموفق بود.'}`;
    }
  });

  root.querySelector('#gb-refresh-health').addEventListener('click', loadHealth);

  root.querySelector('#gb-backup-now').addEventListener('click', async () => {
    authMsg.textContent = 'در حال تهیه بکاپ رمزنگاری‌شده و تست بازیابی...';
    const res = await GolbitBridge.request('/v2/backup/now', { method: 'POST', body: '{}' });
    authMsg.textContent = res.ok
      ? `✅ بکاپ با موفقیت ساخته و تایید شد (${res.file} - ${res.sizeMb} MB)`
      : `❌ خطا در بکاپ: ${res.error}`;
  });

  root.querySelector('#gb-logout-btn').addEventListener('click', async () => {
    await GolbitBridge.request('/v2/auth/logout', { method: 'POST', body: '{}' });
    GolbitBridge.setAdminToken('');
    adminContent.style.display = 'none';
    loginBox.style.display = 'flex';
    authMsg.textContent = 'از پنل مدیر خارج شدید.';
  });

  root.querySelector('#gb-chat-send').addEventListener('click', async () => {
    const input = root.querySelector('#gb-chat-input');
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    chatLog.innerHTML += `<div style="margin-bottom:6px;"><b>شما:</b> ${msg}</div>`;
    const res = await GolbitBridge.request('/v2/agent/chat', {
      method: 'POST',
      body: JSON.stringify({ message: msg })
    });
    const reply = res.ok ? res.replyFa : `خطا: ${res.error}`;
    const ticketNote = res.ticketId ? ` <span style="color:#fbbf24;">(ثبت تیکت: ${res.ticketId})</span>` : '';
    chatLog.innerHTML += `<div style="margin-bottom:10px;color:#7dd3fc;"><b>دستیار مدیر:</b> ${reply}${ticketNote}</div>`;
    chatLog.scrollTop = chatLog.scrollHeight;
  });

  GolbitBridge.checkUiUpdate();
}