// Records a paced V2 walkthrough with Playwright video. Usage: node demo-video.js desktop|mobile <outDir>
// Requires Playwright + Chromium (PW / CHROME env vars as in flow-test.js). The .webm is converted to MP4 separately.
const { chromium } = require(process.env.PW || 'playwright');
const URL = 'https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370';
const mode = process.argv[2] || 'desktop';
const outDir = process.argv[3] || __dirname + '/video-' + mode;
const mobile = mode === 'mobile';
const vp = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const CURSOR = `
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;z-index:2147483647;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(200,149,42,.28);border:2px solid rgba(77,23,35,.85);pointer-events:none;transition:transform .15s;left:-60px;top:-60px';
    document.body.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(.65)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
    const s = document.createElement('style'); s.textContent = '#PBarNextFrameWrapper{display:none!important}'; document.head.appendChild(s);
  });`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  /* Playwright records in CSS pixels: record at the viewport size (upscale later when converting). */
  const ctx = await b.newContext({ viewport: vp, recordVideo: { dir: outDir, size: vp } });
  await ctx.addInitScript(CURSOR);
  const p = await ctx.newPage();
  const t0 = Date.now();
  const wait = (ms) => p.waitForTimeout(ms);
  const glide = async (sel, pause = 350) => {
    const el = await p.$(sel);
    await el.scrollIntoViewIfNeeded();
    await wait(200);
    const r = await el.boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + Math.min(r.height / 2, 34), { steps: 16 });
    await wait(pause);
  };
  const tap = async (sel, after = 900) => { await glide(sel); await p.click(sel); await wait(after); };
  const scrollBy = async (y, ms = 1300) => { await p.evaluate((y) => window.scrollBy({ top: y, behavior: 'smooth' }), y); await wait(ms); };
  const top = async (ms = 1200) => { await p.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await wait(ms); };

  await p.goto(URL, { waitUntil: 'load' });
  await p.evaluate(() => sessionStorage.clear());
  await wait(3000);                                   // opening scene
  await tap('[data-pb-option="her"]', 1800);          // auto-advances to personality
  if (mobile) await scrollBy(260, 1000);
  /* browse personalities without auto-advancing (same as keyboard selection) so each lighting change is visible */
  const look = async (id) => { await glide(`[data-pb-option="${id}"]`, 250); await p.evaluate((id) => document.querySelector(`[data-pb-option="${id}"]`).click(), id); await wait(1900); };
  await look('fresh-clean');                          // light, airy scene
  await look('floral-elegant');                       // soft blush light
  await look('dark-mysterious');                      // deep, dark scene
  await tap('[data-pb-option="woody-refined"]', 900); // change of mind: amber woods
  await wait(2600);                                   // story, then automatic matching notes
  await wait(1800);
  await tap('.pb-rec >> nth=0', 2200);                // first recommended note
  await glide('.pb-rec >> nth=0', 1600);              // recommendations updated
  await tap('.pb-rec >> nth=1', 2200);
  if (!mobile) { await tap('[data-pb-profile-toggle]', 2400); }
  await tap('[data-pb-explore]', 900);
  await scrollBy(mobile ? 520 : 360, 1800);
  await scrollBy(mobile ? 420 : 200, 1500);
  await tap('[data-pb-explore]', 700);
  await top(1400);
  if (mobile) await scrollBy(420, 1200);
  await tap('.pb-rec >> nth=0', 2200);                // blend complete
  await top(1600);
  await tap('[data-pb-continue]', 1600);
  await tap('[data-pb-option="soft"]', 1500);
  await tap('[data-pb-option="intense"]', 1500);
  await tap('[data-pb-option="balanced"]', 1500);
  await tap('[data-pb-continue]', 1500);
  await glide('[data-pb-name-input]');
  await p.click('[data-pb-name-input]');
  await p.keyboard.type('Layla Nights', { delay: 150 });
  await wait(1800);
  if (mobile) { await scrollBy(380, 2000); await top(1000); }
  await tap('[data-pb-continue]', 4200);              // the reveal: liquid fills, light rises
  await scrollBy(mobile ? 560 : 280, 2600);
  await scrollBy(mobile ? 520 : 260, 2600);
  await tap('[data-pb-profile-local]', 2400);
  await scrollBy(mobile ? 520 : 300, 2600);
  await glide('.pb-review__create', 2600);
  await top(2200);
  console.log('duration s', Math.round((Date.now() - t0) / 1000));
  const v = p.video();
  await ctx.close();
  console.log('video', await v.path());
  await b.close();
})();
