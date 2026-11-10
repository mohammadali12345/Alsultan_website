// Layout-shift sources on a page (Pixel 7, throttled), with the moved node and its before/after boxes.
const { chromium, devices } = require('playwright');
const PG = process.env.PG || '/collections/original-package'; const THEME = process.env.THEME || '';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  for (let run = 0; run < (+process.env.RUNS || 2); run++) {
    const ctx = await b.newContext({ ...devices['Pixel 7'] });
    const p0 = await ctx.newPage(); await p0.goto('https://al-sultancosmetics.com/robots.txt?preview_theme_id=' + THEME); await p0.close();
    const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.addInitScript(() => { window.__ls = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (e.hadRecentInput) return; window.__ls.push({ t: Math.round(e.startTime), v: +e.value.toFixed(4), src: (e.sources || []).map((s) => { const n = s.node; const nm = n ? (n.nodeType === 1 ? n.tagName + '.' + (n.className || '').toString().slice(0, 50) : '#text "' + (n.textContent || '').trim().slice(0, 30) + '"') : '?'; return nm + ' ' + JSON.stringify([s.previousRect.y, s.previousRect.height, s.currentRect.y, s.currentRect.height].map(Math.round)); }) }); })).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto('https://al-sultancosmetics.com' + PG, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(4000);
    const r = await p.evaluate(() => ({ theme: Shopify.theme.id, cls: window.__ls.reduce((a, e) => a + e.v, 0).toFixed(4), shifts: window.__ls, fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family + ' ' + f.weight).slice(0, 8) }));
    console.log('run', run, 'theme', r.theme, 'CLS', r.cls); r.shifts.forEach((s) => console.log('  t=' + s.t, s.v, s.src.join(' | '))); console.log('  fonts', r.fonts.join(', '));
    await ctx.close();
  }
  await b.close();
})();
