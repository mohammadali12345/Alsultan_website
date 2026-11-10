// Isolate the Phase 9B head change on identical live HTML: A = live as is; B = live HTML with the
// 4 drawer-only cart stylesheets made non-blocking and (off product pages) the slideshow CSS removed.
// Throttled like Lighthouse mobile (150 ms RTT, 1.6 Mbps, 4x CPU); third parties blocked; alternating.
const { chromium } = require('playwright'); const fs = require('fs');
const PAGES = (process.env.PAGES || '/,/collections/original-package,/products/sauvage').split(',');
const ROUNDS = +(process.env.ROUNDS || 6); const own = /al-sultancosmetics\.com|cdn\.shopify\.com|myshopify\.com/;
const rewrite = (html, path) => {
  let n = 0;
  html = html.replace(/<link href="([^"]+\/(component-cart|component-totals|component-discounts|cart-premium)\.css[^"]*)" rel="stylesheet" type="text\/css" media="all" \/>/g, (m, href) => { n++; return '<link rel="stylesheet" href="' + href + '" media="print" onload="this.media=\'all\'">'; });
  if (!/\/products\//.test(path)) html = html.replace(/<link href="[^"]+\/component-slideshow\.css[^"]*" rel="stylesheet" type="text\/css" media="all" \/>/g, () => { n++; return ''; });
  return { html, n };
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const out = [];
  for (const path of PAGES) for (let r = 0; r < ROUNDS; r++) for (const k of (r % 2 ? ['B', 'A'] : ['A', 'B'])) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
    const p0 = await ctx.newPage(); await p0.goto('https://al-sultancosmetics.com/robots.txt?preview_theme_id='); await p0.close();
    const p = await ctx.newPage(); let changed = 0;
    await p.route('**/*', async (route) => {
      const req = route.request(); const u = req.url();
      if (!own.test(new URL(u).host)) return route.abort();
      if (k === 'B' && req.resourceType() === 'document' && req.isNavigationRequest()) { const res = await route.fetch(); const x = rewrite(await res.text(), path); changed = x.n; return route.fulfill({ response: res, body: x.html }); }
      return route.continue();
    });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.addInitScript(() => { window.__lcp = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = e.startTime; })).observe({ type: 'largest-contentful-paint', buffered: true }); });
    try {
      await p.goto('https://al-sultancosmetics.com' + path, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(2500);
      const m = await p.evaluate(() => ({ theme: Shopify.theme.id, fcp: Math.round((performance.getEntriesByName('first-contentful-paint')[0] || {}).startTime || 0), lcp: Math.round(window.__lcp), ttfb: Math.round(performance.getEntriesByType('navigation')[0].responseStart), drawerHidden: getComputedStyle(document.querySelector('cart-drawer') || document.body).visibility }));
      const rec = { path, k, r, changed, ...m }; out.push(rec); console.log(JSON.stringify(rec));
    } catch (e) { console.log('err', path, k, r, e.message.slice(0, 80)); }
    await ctx.close(); fs.writeFileSync(__dirname + '/iso9b.json', JSON.stringify(out, null, 1));
  }
  await b.close();
  const med = (a) => { a = a.filter((x) => x).sort((x, y) => x - y); return a[Math.floor((a.length - 1) / 2)]; };
  for (const path of PAGES) for (const k of ['A', 'B']) { const rs = out.filter((o) => o.path === path && o.k === k); console.log(path.padEnd(32), k, 'n', rs.length, 'FCP', med(rs.map((x) => x.fcp)), 'LCP', med(rs.map((x) => x.lcp)), 'TTFB', med(rs.map((x) => x.ttfb)), 'changed', rs[0] && rs[0].changed); }
})();
