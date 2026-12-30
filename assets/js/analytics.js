// Only collect on the published site, after the visitor opts in.
const key = 'nick-site-analytics';
const zh = document.documentElement.lang.startsWith('zh');
const host = location.hostname === 'zhangzgster.github.io';
let choice;
try { choice = localStorage.getItem(key); } catch {}

async function start() {
  const [{ initializeApp }, { initializeAnalytics, isSupported }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/12.7.0/firebase-analytics.js')
  ]);
  if (!await isSupported() || choice !== 'yes') return;
  const app = initializeApp({
    apiKey: 'AIzaSyCmc2B9SA_sGUuYkMvKzYOiTEWt87-Bx5o',
    projectId: 'nick-site-e5aa6',
    appId: '1:659433976610:web:06c682ce33308f69512b7b',
    measurementId: 'G-BDD676MZHG'
  });
  initializeAnalytics(app, { config: {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : ''
  } });
}

function render(editing = false) {
  panel.replaceChildren();
  panel.style.position = choice ? 'static' : 'fixed';
  panel.style.inset = 'auto 0 0';
  panel.style.zIndex = '1000';
  panel.style.boxShadow = choice ? 'none' : '0 -2px 12px #0001';
  function button(label, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.style.cssText = 'font:inherit;color:inherit;border:1px solid currentColor;border-radius:6px;padding:4px 10px;background:transparent;cursor:pointer';
    el.onclick = action;
    panel.append(el);
  }
  if (choice && !editing) {
    button(zh ? '访问统计设置' : 'Analytics settings', () => render(true));
    return;
  }
  panel.append(zh ? '允许使用 Google Analytics（Firebase）通过 Cookie 统计页面访问和互动吗？' :
    'Allow Google Analytics (Firebase) to use cookies to measure page visits and interactions?');
  button(zh ? '允许' : 'Allow', () => select('yes'));
  button(zh ? '拒绝' : 'Decline', () => select('no'));
}

function select(value) {
  choice = value;
  try { localStorage.setItem(key, value); } catch {}
  render();
  if (value === 'yes') enable();
  else if (started) {
    window['ga-disable-G-BDD676MZHG'] = true;
    location.reload();
  }
}

let started = false;
function enable() {
  if (started) return;
  started = true;
  start().catch(() => console.warn('Site analytics unavailable'));
}

const panel = document.createElement('aside');
if (host) {
  panel.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;padding:14px;font:14px/1.5 system-ui;color:#334155;background:#f8fafc';
  document.body.append(panel);
  render();
  if (choice === 'yes') enable();
}
