// Phase 9B batch 1 on dev: schema brand, stylesheet blocking, grid h2, drawer styling after open.
const { chromium, devices } = require('playwright');
const DEV = process.env.THEME || '166458294370';
const ok = (n, p, i = '') => console.log((p ? 'PASS ' : 'FAIL ') + n + (i ? ' — ' + i : ''));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const ctx = await b.newContext({ ...devices['Pixel 7'] }); const p = await ctx.newPage();
  await p.goto('https://al-sultancosmetics.com/?preview_theme_id=' + DEV, { waitUntil: 'load', timeout: 120000 });
  ok('development theme', String(await p.evaluate(() => Shopify.theme.id)) === DEV);
  const get = (u) => p.evaluate(async (u) => { for (let i = 0; i < 4; i++) { const r = await fetch(u); if (r.status === 200) return r.text(); await new Promise((x) => setTimeout(x, 6000 * (i + 1))); } return ''; }, u);
  const ld = (t) => [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch (e) { return { invalid: true }; } });
  for (const [u, expectBrand] of [['/products/sauvage-o', null], ['/products/sauvage', null]]) {
    const t = await get(u); const blocks = ld(t); const pg = blocks.find((o) => o['@type'] === 'ProductGroup' || o['@type'] === 'Product');
    ok('schema ' + u + ': valid JSON-LD, no store-name brand, no "Default Title"', blocks.length && !blocks.some((o) => o.invalid) && pg && !(pg.brand && pg.brand.name === 'Al Sultan Cosmetics') && !/Default Title/.test(JSON.stringify(pg)), 'brand=' + JSON.stringify(pg && pg.brand) + ' types=' + blocks.map((o) => o['@type']).join('+') + ' variants=' + (pg && pg.hasVariant ? pg.hasVariant.length : '-') + ' offers ok=' + !!(pg && (pg.hasVariant || [pg]).every((v) => v.offers && v.offers.price)));
  }
  const home = await get('/');
  const blocking = (t) => [...t.replace(/<noscript>[\s\S]*?<\/noscript>/g, '').matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map((m) => m[0]).filter((l) => !/media="print"/.test(l)).map((l) => (l.match(/assets\/([^?"]+)/) || [])[1]).filter(Boolean);
  const hb = blocking(home);
  ok('home: slideshow CSS no longer loaded', !/component-slideshow\.css/.test(home), hb.length + ' blocking: ' + hb.join(','));
  ok('home: cart look CSS non-blocking, drawer + price CSS still blocking', !hb.includes('cart-premium.css') && /cart-premium\.css[^>]*media="print"|media="print"[^>]*cart-premium\.css/.test(home) && hb.includes('component-cart-drawer.css') && hb.includes('component-price.css'));
  const cartP = await get('/cart'); const cb = blocking(cartP);
  ok('cart page: cart CSS still render-blocking', ['cart-premium.css', 'component-cart.css', 'component-totals.css', 'component-discounts.css'].every((f) => cb.includes(f)));
  const prod = await get('/products/sauvage-o');
  ok('product page: slideshow CSS still available for its slider', /component-slideshow\.css/.test(prod));
  const col = await get('/collections/original-package');
  const h = [...col.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => 'h' + m[1] + ':' + m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 40));
  const iH1 = h.findIndex((x) => x.startsWith('h1')), iGrid = h.findIndex((x) => /– products/.test(x)), iCard = h.findIndex((x, i) => i > iGrid && x.startsWith('h3'));
  ok('collection: hidden h2 before the card h3s', iH1 >= 0 && iGrid > iH1 && iCard > iGrid, h.slice(iGrid, iGrid + 2).join(' | '));
  // Drawer styling after load (cart-premium applied)
  await p.goto('https://al-sultancosmetics.com/products/sauvage-o', { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2500);
  const st = await p.evaluate(() => { const d = document.querySelector('cart-drawer'); const inner = d && d.querySelector('.drawer__inner'); const cs = inner && getComputedStyle(inner); return { closedVis: getComputedStyle(d).visibility, borderLeft: cs && cs.borderLeftWidth + ' ' + cs.borderLeftStyle, sheets: [...document.styleSheets].filter((s) => /cart-premium/.test(s.href || '')).map((s) => s.media.mediaText) }; });
  ok('drawer hidden while closed; premium drawer styles applied after load', st.closedVis === 'hidden' && /3px solid/.test(st.borderLeft) && st.sheets.includes('all'), JSON.stringify(st));
  await b.close();
})();
