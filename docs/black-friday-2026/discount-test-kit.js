// Black Friday discount test kit: real Shopify calculations, no orders.
// Runs carts in a real browser page against the LIVE storefront (discounts are store-wide; the theme
// does not affect the maths), reads Shopify's own numbers from /cart.js, then opens checkout and reads
// the totals shown there. It never submits checkout.
//
// Mode A (before 23 Nov, after approval): test CODES that copy the three automatic discounts
//   (BFTEST45 → Original Package, BFTEST20 → Black Friday – Arabian Perfumes, BFTEST10 → Refill Bottles;
//   45/20/10 %, product discounts, combine with product discounts only, 3 uses each, end tonight).
//   Run: CODES=BFTEST45,BFTEST20,BFTEST10 node discount-test-kit.js
// Mode B (23 Nov 00:05, automatic discounts live): CODES= node discount-test-kit.js
//
// Expected values are computed from the live prices at run time (45/20/10 % per eligible line).
const { chromium } = require('playwright');
const CODES = (process.env.CODES || '').split(',').filter(Boolean);
const PCT = { o: 0.45, a: 0.2, r: 0.1, '': 0 };
const CASES = [
  { name: '1 Original Package item', items: [['sauvage-o', 1, 'o']] },
  { name: '3 Original Package items (no Buy 2 Get 1 on top)', items: [['sauvage-o', 1, 'o'], ['orto-parisi-brutus', 1, 'o'], ['narciso-rose-o', 1, 'o']] },
  { name: '1 Arabian perfume', items: [['angham-o', 1, 'a']] },
  { name: '1 refill 30 ml', items: [['sauvage', 1, 'r', 'last']] },
  { name: '2 refills (no Refill Pair on top)', items: [['sauvage', 2, 'r', 'last']] },
  { name: 'Mixed: original + Arabian + refill', items: [['sauvage-o', 1, 'o'], ['angham-o', 1, 'a'], ['sauvage', 1, 'r', 'last']] },
  { name: 'Overlap: Arabian brand in Original Package → 45% only', items: [['lattafa-alhambra-leonie', 1, 'o']] },
  { name: 'Overlap: Arabian-scent refill → 10% only', items: [['lattafa-khamrah-oudkhan', 1, 'r', 'last']] },
  { name: 'Not eligible (Tubees, body care)', items: [['tubees-chocolate-fudge-50ml', 1, '']] },
  { name: 'Mixed + WELCOME-10 (record what Shopify keeps)', items: [['sauvage-o', 1, 'o'], ['sauvage', 1, 'r', 'last']], extraCode: 'WELCOME-10' },
];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto('https://al-sultancosmetics.com/robots.txt?preview_theme_id=', { waitUntil: 'load' });
  let fail = 0;
  const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map(Number); // e.g. ONLY=1,5,6 (1-based)
  for (const [ci, c] of CASES.entries()) {
    if (ONLY.length && !ONLY.includes(ci + 1)) continue;
    const r = await p.evaluate(async ({ c, CODES }) => {
      const j = async (u, o) => { for (let a = 0; a < 6; a++) { const x = await fetch(u, o); const t = await x.text(); if (t.trim()[0] === '{') return JSON.parse(t); await new Promise((z) => setTimeout(z, 15000 * (a + 1))); } throw new Error('rate-limited: ' + u); };
      await fetch('/cart/clear.js', { method: 'POST' });
      const lines = [];
      for (const [h, q, tier, which] of c.items) { const pr = await j('/products/' + h + '.js'); const v = which === 'last' ? pr.variants[pr.variants.length - 1] : pr.variants.find((x) => x.available) || pr.variants[0]; lines.push({ id: v.id, quantity: q, tier, price: v.price, h }); }
      await j('/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: lines.map((l) => ({ id: l.id, quantity: l.quantity })) }) });
      const codes = [...CODES, ...(c.extraCode ? [c.extraCode] : [])];
      if (codes.length) await j('/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ discount: codes.join(',') }) });
      const cart = await j('/cart.js');
      return { lines, cart: { orig: cart.original_total_price, total: cart.total_price, codes: (cart.discount_codes || []).map((d) => d.code + (d.applicable ? '' : ' (not applied)')), apps: cart.items.map((it) => it.handle + ':' + it.quantity + ':' + it.final_line_price + ':' + (it.line_level_discount_allocations || []).map((a) => a.discount_application.title + '=' + a.amount).join('+')), cartLevel: (cart.cart_level_discount_applications || []).map((a) => a.title + '=' + a.total_allocated_amount) } };
    }, { c, CODES });
    const expected = r.lines.reduce((s, l) => s + Math.round(l.price * l.quantity * (1 - PCT[l.tier])), 0);
    await p.goto('https://al-sultancosmetics.com/checkout', { waitUntil: 'load', timeout: 120000 }).catch(() => {});
    await p.waitForTimeout(5000);
    const co = await p.evaluate(() => { const t = document.body.innerText; const m = (re) => (t.match(re) || [])[1] || ''; return { subtotal: m(/Subtotal[^$]*\$([\d,.]+)/), discounts: (t.match(/[−-]\s?\$[\d,.]+/g) || []).join(' '), total: m(/Total[^$]*\$([\d,.]+)/), url: location.pathname.slice(0, 30) }; }).catch((e) => ({ error: e.message }));
    await p.goto('https://al-sultancosmetics.com/robots.txt', { waitUntil: 'load' });
    await p.waitForTimeout(4000);
    const ok = c.extraCode ? true : r.cart.total === expected;
    if (!ok) fail++;
    console.log((c.extraCode ? 'RECORD ' : ok ? 'PASS ' : 'FAIL ') + c.name + ' | cart ' + r.cart.orig / 100 + ' → ' + r.cart.total / 100 + ' (expected ' + expected / 100 + ') | ' + JSON.stringify(r.cart.apps) + ' ' + JSON.stringify(r.cart.cartLevel) + ' codes ' + JSON.stringify(r.cart.codes) + ' | checkout ' + JSON.stringify(co));
  }
  await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
  console.log(fail ? fail + ' FAILED' : 'ALL CASES MATCH'); await b.close();
})();
