// Isolate the banner CSS: same HTML, als-collection.css with or without the Phase 9A block.
// Throttled like Lighthouse mobile (150 ms RTT, 1.6 Mbps, 4x CPU); third parties blocked to cut noise.
const { chromium } = require('playwright'); const fs = require('fs');
const BLOCK = fs.readFileSync(__dirname + '/block.css', 'utf8');
const PATH = process.env.PG || '/collections/original-package';
const V = { L: ['', 'asis'], 'L+': ['', 'add'], D: ['166458294370', 'asis'], 'D-': ['166458294370', 'strip'] };
const ROUNDS = +(process.env.ROUNDS || 6); const out = [];
const own = /al-sultancosmetics\.com|cdn\.shopify\.com|myshopify\.com/;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  for (let r = 0; r < ROUNDS; r++) {
    const keys = Object.keys(V); if (r % 2) keys.reverse();
    for (const k of keys) {
      const [theme, mode] = V[k];
      const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' });
      // set the preview cookie first, unthrottled
      const p0 = await ctx.newPage(); await p0.goto('https://al-sultancosmetics.com/robots.txt?preview_theme_id=' + theme); await p0.close();
      const p = await ctx.newPage();
      await p.route('**/*', async (route) => {
        const u = route.request().url();
        if (!own.test(new URL(u).host)) return route.abort();
        if (/als-collection\.css/.test(u) && mode !== 'asis') {
          const res = await route.fetch(); let body = await res.text();
          if (mode === 'strip') body = body.split('/* 2026-11-08 (audit #14)')[0];
          if (mode === 'add') body += '\n' + BLOCK;
          return route.fulfill({ response: res, body });
        }
        return route.continue();
      });
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lcp.push({ t: e.startTime, rt: e.renderTime, lt: e.loadTime, size: e.size, el: e.element ? (e.element.tagName + '.' + e.element.className).slice(0, 60) : '' }))).observe({ type: 'largest-contentful-paint', buffered: true }); });
      try {
        await p.goto('https://al-sultancosmetics.com' + PATH, { waitUntil: 'load', timeout: 120000 });
        await p.waitForTimeout(2500);
        const m = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; const fcp = performance.getEntriesByName('first-contentful-paint')[0]; const img = performance.getEntriesByType('resource').find((x) => /Artboard_9/.test(x.name)); const l = window.__lcp[window.__lcp.length - 1]; const bi = document.querySelector('.collection-banner__bg-image'); const rc = bi && bi.getBoundingClientRect(); return { theme: window.Shopify && Shopify.theme && Shopify.theme.id, ttfb: Math.round(n.responseStart), fcp: Math.round(fcp && fcp.startTime), lcp: Math.round(l && l.t), lcpEl: l && l.el, lcpSize: l && l.size, imgStart: img && Math.round(img.startTime), imgEnd: img && Math.round(img.responseEnd), imgW: bi && bi.currentSrc.match(/width=(\d+)/)?.[1], rect: rc && [Math.round(rc.top), Math.round(rc.height)], cands: window.__lcp.length }; });
        const rec = { k, r, ...m }; out.push(rec); console.log(JSON.stringify(rec));
      } catch (e) { console.log('err', k, r, e.message.slice(0, 80)); }
      await ctx.close();
      fs.writeFileSync(__dirname + '/exp.json', JSON.stringify(out, null, 1));
    }
  }
  await b.close();
  const med = (a) => { a = a.filter((x) => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : null; };
  for (const k of Object.keys(V)) { const rs = out.filter((o) => o.k === k); console.log(k, 'n', rs.length, 'median lcp', med(rs.map((x) => x.lcp)), 'fcp', med(rs.map((x) => x.fcp)), 'ttfb', med(rs.map((x) => x.ttfb)), 'imgEnd', med(rs.map((x) => x.imgEnd)), 'lcp range', Math.min(...rs.map((x) => x.lcp)), '-', Math.max(...rs.map((x) => x.lcp))); }
})();
