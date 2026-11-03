// Cart integration tests. Usage: node cart-test.js [dev|live]
// dev: dev theme preview; live: the public page. Never pays: it stops at the checkout page and empties the cart.
// Requires Playwright + Chromium (PW / CHROME env vars as in flow-test.js).
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('assert');
const target = process.argv[2] || 'dev';
const BASE = 'https://al-sultancosmetics.com';
const PREVIEW = target === 'dev' ? 'preview_theme_id=166458294370' : '';
const PAGE = target === 'dev' ? BASE + '/pages/about-us?view=create-your-perfume&' + PREVIEW : BASE + '/pages/create-your-own-perfume';
const PRODUCT_HANDLE = 'create-your-own-perfume-50ml';
const VARIANT = 50793173123170;
const results = [];
async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); }
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  for (const vp of [{ width: 390, height: 844, tag: 'mobile', notes: 6 }, { width: 1440, height: 900, tag: 'desktop', notes: 1 }]) {
    const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    const settle = (ms = 650) => p.waitForTimeout(ms);
    const step = () => p.getAttribute('[data-perfume-builder]', 'data-pb-step');
    const cart = () => p.evaluate(() => fetch('/cart.js', { headers: { Accept: 'application/json' } }).then((r) => r.json()));
    let expected;

    await p.goto(PAGE, { waitUntil: 'load' });
    await p.evaluate(() => { sessionStorage.clear(); return fetch('/cart/clear.js', { method: 'POST' }); });

    await test(`[${vp.tag}] page shows 50ml and the Shopify price $35.00`, async () => {
      assert.strictEqual(await p.getAttribute('[data-perfume-builder]', 'data-pb-variant'), String(VARIANT));
      assert.match(await p.textContent('.pb-head__price'), /50ml[\s\S]*\$35\.00/);
    });

    await test(`[${vp.tag}] full journey (${vp.notes} note${vp.notes > 1 ? 's' : ''}) to the reveal with price and Add to cart`, async () => {
      await p.click('[data-pb-option="her"]'); await settle(1300);
      await p.click('[data-pb-option="woody-refined"]'); await settle(3300);
      assert.strictEqual(await step(), 'scent');
      for (let i = 0; i < vp.notes; i++) { await p.click('.pb-rec >> nth=0'); await settle(300); }
      await p.click('[data-pb-continue]'); await settle();
      await p.click('[data-pb-option="balanced"]');
      await p.click('[data-pb-continue]'); await settle();
      await p.fill('[data-pb-name-input]', 'Layla Nights');
      await p.click('[data-pb-continue]'); await settle(1200);
      assert.strictEqual(await step(), 'perfume');
      assert.match(await p.textContent('.pb-price'), /50ml[\s\S]*\$35\.00/);
      assert.match(await p.textContent('.pb-review__create'), /Add to cart · \$35\.00/);
      expected = await p.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder.hooks.getLineItemProperties());
    });

    await test(`[${vp.tag}] cart error is shown and nothing is added`, async () => {
      await p.route('**/cart/add.js', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ status: 422, message: 'Cart Error', description: 'The product is sold out.' }) }));
      await p.click('[data-pb-create]'); await settle(800);
      assert.match(await p.textContent('[data-pb-cart-status]'), /could not be added[\s\S]*sold out/);
      assert(!(await p.$eval('[data-pb-create]', (e) => e.disabled)), 'button re-enabled');
      assert.strictEqual((await cart()).item_count, 0);
      await p.unroute('**/cart/add.js');
    });

    await test(`[${vp.tag}] Add to cart: one 50ml line at $35.00 with readable properties`, async () => {
      await Promise.all([p.waitForURL(/\/cart/, { timeout: 15000 }), p.click('[data-pb-create]')]);
      const c = await cart();
      assert.strictEqual(c.item_count, 1);
      const it = c.items[0];
      assert.strictEqual(it.variant_id, VARIANT);
      assert.strictEqual(it.handle, PRODUCT_HANDLE);
      assert.strictEqual(it.price, 3500);
      assert.strictEqual(it.final_line_price, 3500);
      assert.deepStrictEqual(it.properties, expected);
      ['Size', 'For', 'Personality', 'Notes', 'Intensity', 'Perfume name', 'Creation reference'].forEach((k) => assert(it.properties[k], 'missing ' + k));
      assert.strictEqual(it.properties.Size, '50ml');
      assert.strictEqual(it.properties.Notes.split(', ').length, vp.notes, it.properties.Notes);
      assert(!/inv-|FR\d|supplier/i.test(JSON.stringify(it.properties)), 'no internal codes');
    });

    await test(`[${vp.tag}] cart page shows the selections`, async () => {
      if (!/\/cart/.test(p.url())) await p.goto(BASE + '/cart' + (PREVIEW ? '?' + PREVIEW : ''), { waitUntil: 'load' });
      const text = await p.textContent('body');
      ['Personality:', 'Notes:', 'Intensity:', 'Perfume name:', 'Layla Nights', 'Creation reference:', 'Size:', '50ml'].forEach((s) => assert(text.includes(s), 'cart page missing ' + s));
    });

    await test(`[${vp.tag}] properties survive a quantity change`, async () => {
      const key = (await cart()).items[0].key;
      const r = await p.evaluate((key) => fetch('/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: key, quantity: 2 }) }).then((x) => x.json()), key);
      assert.strictEqual(r.items[0].quantity, 2);
      assert.deepStrictEqual(r.items[0].properties, expected);
      assert.strictEqual(r.items[0].final_line_price, 7000);
      await p.evaluate((key) => fetch('/cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: key, quantity: 1 }) }), key);
    });

    await test(`[${vp.tag}] checkout handoff opens Shopify checkout (not paid)`, async () => {
      await p.goto(BASE + '/checkout', { waitUntil: 'domcontentloaded' });
      await p.waitForTimeout(4000);
      assert.match(p.url(), /\/checkouts\//);
      const text = await p.textContent('body');
      assert(/Create Your Own Perfume/i.test(text), 'checkout lists the product');
      assert(/35\.00/.test(text), 'checkout shows $35.00');
      if (vp.notes > 1) {
        const labels = expected.Notes.split(', ').map((x) => x.replace(/ \(.*\)$/, ''));
        const shown = labels.filter((l) => text.includes(l));
        assert.strictEqual(shown.length, labels.length, 'checkout lists every note: ' + shown.join(','));
      }
    });

    await test(`[${vp.tag}] no page errors in the builder`, async () => {
      assert.strictEqual(errs.length, 0, errs.join(' | '));
    });

    await p.goto(BASE + '/cart' + (PREVIEW ? '?' + PREVIEW : ''), { waitUntil: 'load' });
    await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
    await ctx.close();
  }

  const g = await b.newPage();
  await test('product page sends shoppers to the builder (no plain Add to cart)', async () => {
    const url = target === 'dev'
      ? BASE + '/products/' + PRODUCT_HANDLE + '?view=perfume-builder&' + PREVIEW
      : BASE + '/products/' + PRODUCT_HANDLE;
    await g.goto(url, { waitUntil: 'load' });
    await g.waitForTimeout(1500);
    assert.match(g.url(), /create-your(-own)?-perfume|view=create-your-perfume/);
  });

  results.forEach((r) => console.log(r.join('  ')));
  console.log(results.filter((r) => r[0] === 'PASS').length + '/' + results.length + ' passed');
  await b.close();
})();
