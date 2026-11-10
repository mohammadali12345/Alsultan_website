// Idle rendering churn on a page: style recalcs / layouts per 5 s at rest (Pixel 7, 4x CPU).
// Variants switch off one suspect at a time to attribute the work.
const { chromium, devices } = require('playwright');
const URL = 'https://al-sultancosmetics.com' + (process.env.PG || '/') + '?preview_theme_id=' + (process.env.THEME || '');
const VARIANTS = {
  baseline: '',
  noCssAnim: '*,*::before,*::after{animation-play-state:paused!important}',
  noRaf: 'RAF',
  noBoth: 'BOTH',
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win64/chrome.exe' });
  const ctx = await b.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  await p.goto(URL, { waitUntil: 'load', timeout: 120000 }); await p.waitForTimeout(6000);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  for (const [k, v] of Object.entries(VARIANTS)) {
    await p.evaluate((v) => {
      let s = document.getElementById('churn-css'); if (!s) { s = document.createElement('style'); s.id = 'churn-css'; document.head.appendChild(s); }
      s.textContent = (v === '' || v === 'RAF') ? '' : '*,*::before,*::after{animation-play-state:paused!important}';
      if (!window.__raf0) window.__raf0 = window.requestAnimationFrame;
      window.requestAnimationFrame = (v === 'RAF' || v === 'BOTH') ? (() => 0) : window.__raf0;
    }, v);
    await p.waitForTimeout(1500);
    const a = await m(); await p.waitForTimeout(5000); const c = await m();
    const d = (n) => +(c[n] - a[n]).toFixed(3);
    console.log(k.padEnd(10), 'recalc', d('RecalcStyleCount'), 'styleMs', Math.round(d('RecalcStyleDuration') * 1000), 'layouts', d('LayoutCount'), 'layoutMs', Math.round(d('LayoutDuration') * 1000), 'scriptMs', Math.round(d('ScriptDuration') * 1000), 'taskMs', Math.round(d('TaskDuration') * 1000));
  }
  // What animates right now?
  await p.evaluate(() => { document.getElementById('churn-css').textContent = ''; window.requestAnimationFrame = window.__raf0; });
  await p.waitForTimeout(1000);
  const anims = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => { const t = a.effect && a.effect.target; const r = t && t.getBoundingClientRect && t.getBoundingClientRect(); return (a.animationName || a.constructor.name) + ' @' + (t ? (t.className && t.className.baseVal !== undefined ? t.className.baseVal : t.className || t.tagName).toString().slice(0, 50) : '?') + (r ? ' y=' + Math.round(r.top) : ''); }));
  const counts = {}; anims.forEach((x) => { const k = x.replace(/ y=-?\d+/, ''); counts[k] = (counts[k] || 0) + 1; });
  console.log('running animations', anims.length); Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, n]) => console.log('  ', n, k));
  await b.close();
})();
