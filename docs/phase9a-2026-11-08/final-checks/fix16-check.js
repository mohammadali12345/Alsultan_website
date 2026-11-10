// Phase 9A: each of the 16 fixes, rendered on the development theme (read-only; no cart, no forms).
const { chromium, devices } = require('playwright'); const fs = require('fs');
const BASE = 'https://al-sultancosmetics.com', DEV = '166458294370';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const res = []; const ok = (n, pass, info = '') => { res.push({ n, pass: !!pass, info }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (info ? ' — ' + info : '')); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const mk = async (opts) => { const c = await b.newContext(opts); await c.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#PBarNextFrameWrapper,#preview-bar-iframe{display:none!important}'; document.head.appendChild(s); })); const p = await c.newPage(); await p.goto(BASE + '/?preview_theme_id=' + DEV, { waitUntil: 'load', timeout: 120000 }); return p; };
  const go = async (p, path) => { for (let i = 0; i < 3; i++) { await p.goto(BASE + path, { waitUntil: 'load', timeout: 120000 }); if (!/just a moment/i.test(await p.title())) break; await sleep(40000); } await sleep(1500); };
  const m = await mk({ ...devices['Pixel 7'] }); const d = await mk({ viewport: { width: 1350, height: 900 } });
  const theme = await m.evaluate(() => Shopify.theme.id); ok('preview is the development theme', String(theme) === DEV, String(theme));
  // 1, 3, 6, 16: homepage head
  const h = await m.evaluate(async () => { const t = await (await fetch('/')).text(); const doc = new DOMParser().parseFromString(t, 'text/html'); const og = (doc.querySelector('meta[property="og:title"]') || {}).content;
    return { rawTitle: (t.match(/<title>([\s\S]*?)<\/title>/) || [])[1], h1: [...doc.querySelectorAll('h1')].map((x) => [x.textContent.trim(), x.className]), headerH1: doc.querySelectorAll('header h1, .header h1').length, og }; });
  ok('#1 title tag on one line (home)', h.rawTitle && !/\n/.test(h.rawTitle), JSON.stringify(h.rawTitle));
  ok('#3 descriptive homepage title', /^Al Sultan Cosmetics – Perfumes &(amp;)? Refills in Lebanon$/.test(h.rawTitle || ''), h.rawTitle);
  ok('#6 one h1 on home, semantic and visually hidden; logo not a heading', h.h1.length === 1 && /visually-hidden/.test(h.h1[0][1]) && /Perfume Refills in Lebanon/.test(h.h1[0][0]) && h.headerH1 === 0, JSON.stringify(h.h1));
  ok('#16 homepage og:title matches the title', h.og === 'Al Sultan Cosmetics – Perfumes & Refills in Lebanon', h.og);
  // 2: long title shortened
  const lt = await m.evaluate(async () => { const t = await (await fetch('/products/afnan-set-supremacy-pour-homme-100ml-edp-sg100ml-aftershave-balm-100ml')).text(); return (t.match(/<title>([\s\S]*?)<\/title>/) || [])[1]; });
  ok('#2 long title uses the short suffix', lt && /– Al Sultan$/.test(lt) && !/\n/.test(lt), lt);
  // 4: meta descriptions
  const md = await m.evaluate(async () => { const out = {}; for (const u of ['/collections/kids', '/collections/men', '/pages/about-us', '/policies/refund-policy', '/']) { const t = await (await fetch(u)).text(); out[u] = (new DOMParser().parseFromString(t, 'text/html').querySelector('meta[name=description]') || {}).content || ''; } return out; });
  ok('#4 collection descriptions have no product counts', !/\b\d+\s+products?\b/i.test(md['/collections/kids'] + md['/collections/men']), md['/collections/kids'].slice(0, 100));
  ok('#4 page and policy descriptions are their own', md['/pages/about-us'] !== md['/'] && md['/policies/refund-policy'] !== md['/'] && md['/policies/refund-policy'].length > 20, md['/policies/refund-policy'].slice(0, 100));
  // 5: noindex spot checks (full URL list checked separately)
  const rb = await m.evaluate(async () => { const out = {}; for (const u of ['/collections/featured', '/pages/contact-us', '/collections/30-ml', '/collections/50-ml', '/collections/100-ml', '/collections/original-package', '/pages/about-us']) { let x; for (let i = 0; i < 5; i++) { x = await fetch(u); if (x.status !== 429) break; await new Promise((r) => setTimeout(r, 8000 * (i + 1))); } const t = await x.text(); out[u] = x.status === 200 ? ((t.match(/<meta name="robots" content="([^"]+)"/) || [])[1]) || '' : 'HTTP ' + x.status; await new Promise((r) => setTimeout(r, 1500)); } return out; });
  ok('#5 noindex on thin pages; size and main collections indexable', rb['/collections/featured'] === 'noindex, follow' && rb['/pages/contact-us'] === 'noindex, follow' && !rb['/collections/30-ml'] && !rb['/collections/50-ml'] && !rb['/collections/100-ml'] && !rb['/collections/original-package'] && !rb['/pages/about-us'], JSON.stringify(rb));
  // 7-9: product page
  await go(m, '/products/sauvage-o');
  const pd = await m.evaluate(() => { const n = document.querySelector('.als-product-breadcrumbs'); const r = n && n.getBoundingClientRect(); const txt = [...document.querySelectorAll('.product__info-container p, .product__info-container .product__text')].map((e) => e.textContent.trim()); return { crumbs: n && n.innerText.replace(/\s+/g, ' '), vis: !!(r && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'), storeVendor: txt.some((t) => /^al sultan cosmetics$/i.test(t)) }; });
  ok('#7 visible product breadcrumbs', pd.vis && /Home/.test(pd.crumbs || ''), pd.crumbs);
  ok('#8 no store-name vendor line on a designer product', !pd.storeVendor);
  await go(m, '/products/oud-abyad');
  const alt = await m.evaluate(() => [...document.querySelectorAll('.product__media img, .product-media-container img')].map((i) => i.getAttribute('alt')).slice(0, 3));
  ok('#9 alt-text fallback on a product with empty alt', alt.length && alt.every((a) => a && a.trim()), JSON.stringify(alt));
  // 10: collection banner at phone width
  await go(m, '/collections/original-package');
  const cb = await m.evaluate(() => { const hd = document.querySelector('.section-header') || document.querySelector('sticky-header'); const ey = document.querySelector('.als-col-head__eyebrow'); const im = document.querySelector('.collection-banner__bg-image'); const ti = document.querySelector('.als-col-head__title'); return { headerBottom: Math.round(hd.getBoundingClientRect().bottom), eyebrowTop: Math.round(ey.getBoundingClientRect().top), titleBottom: Math.round(ti.getBoundingClientRect().bottom), imgTop: Math.round(im.getBoundingClientRect().top), overflow: document.documentElement.scrollWidth - innerWidth }; });
  ok('#10 collection label and title below the header (phone)', cb.eyebrowTop >= cb.headerBottom && cb.overflow <= 0, JSON.stringify(cb));
  // 11: contrast
  await go(d, '/');
  const vss = await d.evaluate(() => { const e = document.querySelector('.vss__cta'); return e ? getComputedStyle(e).color : 'absent'; });
  await go(d, '/pages/contact');
  const bc = await d.evaluate(() => { const e = document.querySelector('.page-banner__breadcrumbs span'); return e ? getComputedStyle(e).opacity : 'absent'; });
  ok('#11 video CTA bright gold; contact breadcrumb at full opacity', vss === 'rgb(214, 152, 48)' && bc === '1', 'cta ' + vss + ', crumb opacity ' + bc);
  // 12 + 14: search on phones
  await go(m, '/search?q=dior');
  const sr = await m.evaluate(async () => { const s = document.querySelector('details-modal.header__search details'); const sum = s && s.querySelector('summary'); if (sum) sum.click(); await new Promise((r) => setTimeout(r, 900)); const g = s && s.closest('.shopify-section-group-header-group'); const cbtn = s && s.querySelector('.search-modal__close-button'); return { open: !!(s && s.open), z: g && getComputedStyle(g).zIndex, closeW: cbtn && Math.round(cbtn.getBoundingClientRect().width) }; });
  ok('#12 header lifts above the filter pill while search is open', sr.open && sr.z === '10', JSON.stringify(sr));
  ok('#14 search close button at least 44 px wide', sr.closeW >= 44, sr.closeW + ' px');
  // 13: ticker
  await go(m, '/');
  const tk = await m.evaluate(() => { const it = [...document.querySelectorAll('.sultan-ticker__item')]; const hid = it.filter((e) => e.getAttribute('aria-hidden') === 'true'); const keys = new Set(); let firstHidden = 0; it.forEach((e) => { const k = (e.getAttribute('href') || '') + '|' + e.textContent.trim(); if (!keys.has(k)) { keys.add(k); if (e.getAttribute('aria-hidden') === 'true') firstHidden++; } }); return { items: it.length, hidden: hid.length, tabbable: hid.filter((e) => e.tabIndex !== -1).length, firstHidden }; });
  ok('#13 ticker repeats hidden from keyboard and screen readers; first copies remain', tk.hidden > 0 && tk.tabbable === 0 && tk.firstHidden === 0, JSON.stringify(tk));
  // 15: builder stage scene server-rendered
  const pb = await m.evaluate(async () => { const t = await (await fetch('/pages/create-your-own-perfume')).text(); const doc = new DOMParser().parseFromString(t, 'text/html'); const s = doc.querySelector('[data-pb-stage-scene]'); return { inHtml: !!(s && s.children.length), imgs: s ? s.querySelectorAll('img').length : 0, plaque: s ? /AL SULTAN/.test(s.textContent) : false }; });
  ok('#15 builder stage scene is in the page HTML', pb.inHtml && pb.imgs >= 1 && pb.plaque, JSON.stringify(pb));
  fs.writeFileSync(__dirname + '/fix16.json', JSON.stringify(res, null, 1));
  console.log('\n' + res.filter((r) => r.pass).length + '/' + res.length + ' checks passed');
  await b.close();
})();
