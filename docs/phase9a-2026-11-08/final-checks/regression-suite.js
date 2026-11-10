// Dev regression: navigation, search, rails, collections, PDP, cart, checkout handoff, newsletter,
// WhatsApp, overflow at 320-1350, page errors. No orders, nothing entered at checkout.
const { chromium, devices } = require('playwright');
const DEV = 'https://s0fxf8-rf.myshopify.com', Q = 'preview_theme_id=166458294370';
const u = (p) => DEV + p + (p.includes('?') ? '&' : '?') + Q;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = []; const ok = (name, pass, info = '') => results.push(`${pass ? 'PASS' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`);
// A cart step whose Shopify cart request returned HTTP 429 (rate limit) proves nothing either way.
const cartOk = (name, pass, info, hits) => hits.length ? results.push(`INCONCLUSIVE ${name} — Shopify HTTP 429 on ${[...new Set(hits)].join(', ')}; ${info}`) : ok(name, pass, info);
const go = async (p, url) => {
  for (let i = 0; i < 4; i++) {
    await p.goto(url, { waitUntil: 'load', timeout: 120000 });
    const t = await p.title();
    if (!/just a moment/i.test(t)) return;
    results.push('NOTE bot check on ' + url.replace(/\?.*/, '').replace(DEV, '') + ', waited');
    await sleep(45000);
  }
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const errs = {};
  for (const w of [390, 1350]) {
    const mob = w < 800;
    const ctx = await b.newContext(mob ? { ...devices['Pixel 7'] } : { viewport: { width: w, height: 900 } });
    await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#PBarNextFrameWrapper,#preview-bar-iframe{display:none!important}'; document.head.appendChild(st); }));
    const p = await ctx.newPage(); errs[w] = []; const hits = []; p.on('response', (r) => { if (r.status() === 429 && /\/cart(\/|\.js|$)/.test(r.url())) hits.push(r.url().replace(/\?.*/, '').replace(/^https?:\/\/[^/]+/, '')); }); p.on('pageerror', (e) => errs[w].push(p.url().split('?')[0].replace(DEV, '') + ': ' + e.message.slice(0, 100)));
    const T = (n) => `${n} @${w}`;
    // Home
    await go(p, u('/'), { waitUntil: 'load', timeout: 120000 }); await sleep(3000);
    const home = await p.evaluate(() => ({
      hero: !!document.querySelector('.luxury-hero__slide.is-active img'), ticker: getComputedStyle(document.querySelector('.sultan-ticker__track')).animationName,
      offer: [...document.querySelectorAll('.sultan-ticker__item')].some((e) => /BUY 2, GET 1 FREE/.test(e.textContent)), countdown: document.querySelectorAll('.sultan-countdown__time').length,
      rails: document.querySelectorAll('.is-drift-rail').length, carousels: document.querySelectorAll('product-carousel, collection-gateway, .pc__product, .cg__product').length, newsletter: !!document.querySelector('input[type=email][name="contact[email]"]'),
      wa: !!document.querySelector('.wa-popup-container, #carthike-chat-button-container, #chwhatsapp-btn'),
    }));
    ok(T('home hero + ticker offer, no countdown'), home.hero && home.offer && home.countdown === 0, JSON.stringify(home));
    // Drift rails are touch-only by design (section-product-carousel.js / section-collection-gateway.js: !isFinePointer).
    if (mob) ok(T('home drift rails present (touch)'), home.rails >= 1, home.rails + ' drift rails');
    else ok(T('home carousels present, no drift (mouse)'), home.carousels >= 1 && home.rails === 0, home.carousels + ' carousel nodes, ' + home.rails + ' drift rails');
    ok(T('newsletter form'), home.newsletter); ok(T('WhatsApp widget'), home.wa);
    // Rail card link
    const railHref = await p.evaluate(() => (document.querySelector('.pc__product[href], .cg__product[href]') || {}).getAttribute?.('href'));
    ok(T('rail card links to a product'), /\/products\//.test(railHref || ''), railHref);
    // Mobile menu / desktop nav
    if (mob) {
      await p.click('header-drawer summary'); await sleep(900);
      const menu = await p.evaluate(() => ({ open: !!document.querySelector('header-drawer details[open]'), links: document.querySelectorAll('#menu-drawer a[href]').length, cls: document.documentElement.classList.contains('als-ov-menu') }));
      ok(T('mobile menu opens'), menu.open && menu.links > 3, JSON.stringify(menu));
      await p.keyboard.press('Escape'); await sleep(700);
      ok(T('mobile menu closes'), !(await p.evaluate(() => !!document.querySelector('header-drawer details[open]'))));
    } else {
      ok(T('desktop nav links'), (await p.evaluate(() => document.querySelectorAll('.header__inline-menu a[href], .header__inline-menu summary').length)) >= 3);
    }
    // Search
    await p.click('details-modal.header__search summary'); await sleep(600);
    await p.fill('details-modal.header__search input[type=search]', 'dior'); await sleep(2500);
    const sr = await p.evaluate(() => document.querySelectorAll('predictive-search [id^=predictive-search-option], predictive-search li a').length);
    ok(T('predictive search results'), sr > 0, sr + ' results');
    await p.keyboard.press('Escape'); await sleep(500);
    // Collection
    await go(p, u('/collections/original-package'), { waitUntil: 'load', timeout: 120000 }); await sleep(2500);
    const col = await p.evaluate(() => ({ cards: document.querySelectorAll('.als-col-card').length, card: !!document.querySelector('.als-offer--trio'), filter: !!document.querySelector('facet-filters-form, .facets, menu-drawer.mobile-facets__wrapper'), sort: !!document.querySelector('[name=sort_by]'), more: !!document.querySelector('.pagination, [data-als-col-more], .als-col-more') }));
    ok(T('Original Package: cards, offer card, filter, sort'), col.cards >= 16 && col.card && col.filter && col.sort, JSON.stringify(col));
    await go(p, u('/collections/men?sort_by=price-ascending'), { waitUntil: 'load', timeout: 120000 }); await sleep(2000);
    const prices = await p.evaluate(() => [...document.querySelectorAll('.als-col-card .price-item--regular, .als-col-card .price-item--sale')].slice(0, 8).map((e) => parseFloat(e.textContent.replace(/[^0-9.]/g, ''))).filter((x) => !isNaN(x)));
    ok(T('sort by price ascending'), prices.length > 3 && prices.every((x, i) => i === 0 || x >= prices[i - 1]), prices.join(','));
    await go(p, u('/collections/refill-bottles'), { waitUntil: 'load', timeout: 120000 }); await sleep(2000);
    ok(T('Refill card unchanged'), await p.evaluate(() => /Buy any 2 refill bottles/.test((document.querySelector('.als-offer--banner:not(.als-offer--trio) .als-offer__title') || {}).textContent || '') && !document.querySelector('.als-offer--trio')));
    // PDP multi-variant
    await go(p, u('/products/musk-al-tahara'), { waitUntil: 'load', timeout: 120000 }); await sleep(2500);
    const v0 = await p.evaluate(() => (document.querySelector('form[action*="/cart/add"] [name=id]') || {}).value || ('NOFORM:' + document.title));
    const radios = await p.$$('variant-selects input[type=radio]');
    if (radios.length > 1) { await p.evaluate(() => { const r = [...document.querySelectorAll('variant-selects input[type=radio]')].find((x) => !x.checked); r.closest('label') ? r.closest('label').click() : (r.nextElementSibling || r).click(); }); await sleep(2500); }
    const v1 = await p.evaluate(() => (document.querySelector('form[action*="/cart/add"] [name=id]') || {}).value || ('NOFORM:' + document.title));
    ok(T('PDP variant switch changes variant'), radios.length > 1 && v0 !== v1, `${radios.length} sizes, ${v0} -> ${v1}`);
    ok(T('refill PDP keeps Refill note'), await p.evaluate(() => !!document.querySelector('.als-offer--note:not(.als-offer--trio-note)')));
    // PDP single
    await go(p, u('/products/sauvage-o'), { waitUntil: 'load', timeout: 120000 }); await sleep(2500);
    const pdp = await p.evaluate(() => ({ picker: !!document.querySelector('variant-selects'), dt: document.body.innerText.includes('Default Title'), note: !!document.querySelector('.als-offer--trio-note'), badge: !!document.querySelector('.jdgm-prev-badge') }));
    ok(T('original PDP: no Default Title, offer note, review badge'), !pdp.picker && !pdp.dt && pdp.note && pdp.badge, JSON.stringify(pdp));
    const img = await p.$('.product__media img'); if (img) { await img.click(); await sleep(1300); } else { await p.screenshot({ path: 'noimg-' + w + '.png' }); results.push('NOTE no .product__media img @' + w + ' title=' + (await p.title()) + ' url=' + p.url().slice(0, 90)); }
    ok(T('PDP zoom viewer opens'), await p.evaluate(() => !!document.querySelector('.als-viewer.is-open, product-modal[open]')));
    await p.keyboard.press('Escape'); await sleep(700);
    if (mob) {
      await p.evaluate(() => scrollTo(0, 2400)); await sleep(1200);
      ok(T('sticky add-to-cart appears'), await p.evaluate(() => { const s = document.querySelector('.product-premium__sticky-bar'); return !!s && !s.hidden; }));
      await p.evaluate(() => scrollTo(0, 0)); await sleep(500);
    }
    const widget = await p.evaluate(async () => { const s = document.querySelector('#shopify-section-' + [...document.querySelectorAll('[id^=shopify-section-][id*=judgeme_reviews]')].map((e) => e.id.replace('shopify-section-', ''))[0]); for (let y = 0; y < document.body.scrollHeight * 0.8; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } await new Promise((r) => setTimeout(r, 2500)); return !!document.querySelector('.jdgm-review-widget .jdgm-rev-widg__title'); });
    ok(T('Judge.me review widget renders'), widget);
    // Cart: add, drawer, reminder, quantity change, checkout handoff
    await p.evaluate(() => scrollTo(0, 0)); await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
    await p.click('form[action*="/cart/add"] [type=submit][name=add]'); await sleep(3500);
    const d1 = await p.evaluate(() => ({ open: document.querySelector('cart-drawer').classList.contains('active'), items: document.querySelectorAll('cart-drawer .cart-item').length, reminder: (document.querySelector('cart-drawer [data-als-cart-offers]') || {}).innerText }));
    cartOk(T('cart drawer opens with item and offer reminder'), d1.open && d1.items >= 1 && /Add 2 more/.test(d1.reminder || ''), JSON.stringify(d1).slice(0, 160), hits);
    const plus = await p.$('cart-drawer .quantity__button[name=plus]');
    if (plus) { try { await plus.click({ timeout: 10000 }); } catch (e) { await plus.evaluate((x) => x.click()); } await sleep(3000); }
    const d2 = await p.evaluate(() => ({ qty: (document.querySelector('cart-drawer .quantity__input') || {}).value, reminder: (document.querySelector('cart-drawer [data-als-cart-offers]') || {}).innerText }));
    cartOk(T('drawer quantity change re-renders reminder'), d2.qty === '2' && /Add 1 more/.test(d2.reminder || ''), JSON.stringify(d2).slice(0, 160), hits);
    try {
      const co = p.locator('cart-drawer [name=checkout]:visible').first();
      await Promise.all([p.waitForURL(/checkouts|checkout/, { timeout: 30000 }).catch(() => {}), co.click({ timeout: 10000 })]); await sleep(1500);
    } catch (e) { results.push('NOTE checkout click @' + w + ': ' + e.message.slice(0, 120)); }
    cartOk(T('checkout handoff'), /\/checkouts\/|\/checkout/.test(p.url()), p.url().replace(/\?.*/, '').replace(/[a-z0-9]{20,}/i, '…'), hits);
    await go(p, u('/cart'), { waitUntil: 'load', timeout: 120000 }); await p.evaluate(() => fetch('/cart/clear.js', { method: 'POST' }));
    await ctx.close();
  }
  // Overflow sweep
  const ctx = await b.newContext({ viewport: { width: 320, height: 800 } }); const p = await ctx.newPage();
  for (const pg of ['/', '/collections/original-package', '/products/sauvage-o', '/products/musk-al-tahara', '/pages/about-us', '/cart']) {
    await go(p, u(pg), { waitUntil: 'load', timeout: 120000 }); await sleep(1500);
    const ov = {};
    for (const w of [320, 375, 390, 430, 768, 820, 1024, 1350]) { await p.setViewportSize({ width: w, height: 800 }); await sleep(350); ov[w] = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); }
    const bad = Object.entries(ov).filter(([, v]) => v > 0);
    ok(`no horizontal overflow ${pg}`, bad.length === 0, bad.length ? JSON.stringify(Object.fromEntries(bad)) : '320–1350');
  }
  await b.close();
  for (const w of Object.keys(errs)) ok(`no page errors @${w}`, errs[w].length === 0, errs[w].slice(0, 3).join(' | '));
  console.log(results.join('\n')); console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
})();
