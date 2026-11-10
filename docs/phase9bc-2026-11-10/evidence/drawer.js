// Phone: add to cart on dev, wait for the drawer animation, check it is visible, styled and on-screen; screenshot; clear cart.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#PBarNextFrameWrapper,#preview-bar-iframe{display:none!important}'; document.head.appendChild(s); }));
  const p = await ctx.newPage(); const hits = []; p.on('response', (r) => { if (r.status() === 429 && /\/cart/.test(r.url())) hits.push(r.url()); });
  await p.goto('https://al-sultancosmetics.com/products/sauvage-o?preview_theme_id=' + (process.env.THEME || '166458294370'), { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
  await p.click('form[action*="/cart/add"] [type=submit][name=add]'); await p.waitForTimeout(4500);
  const st = await p.evaluate(() => { const d = document.querySelector('cart-drawer'); const i = d.querySelector('.drawer__inner'); const r = i.getBoundingClientRect(); const cs = getComputedStyle(i);
    return { theme: Shopify.theme.id, cls: d.className, vis: getComputedStyle(d).visibility, innerLeft: Math.round(r.left), innerWidth: Math.round(r.width), border: cs.borderLeftWidth + ' ' + cs.borderLeftColor, items: d.querySelectorAll('.cart-item').length, reminder: (d.querySelector('.als-cart-offers') || {}).textContent?.replace(/\s+/g, ' ').trim().slice(0, 80), checkout: !!d.querySelector('[name=checkout]') }; });
  console.log(JSON.stringify(st), '429s', hits.length);
  await p.screenshot({ path: process.env.OUT || __dirname + '/shots/dev-390-drawer-open.png' });
  await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
  await b.close();
})();
