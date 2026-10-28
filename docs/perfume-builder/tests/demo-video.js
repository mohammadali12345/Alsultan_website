// Records a paced walkthrough video. Usage: node demo.js desktop|mobile
// Requires Playwright + Chromium. Set PW to the playwright module path if it is not installed locally.
const { chromium } = require(process.env.PW || 'playwright');
const URL = 'https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370';
const mode = process.argv[2] || 'desktop';
const vp = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const CURSOR = `
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(200,149,42,.35);border:2px solid #4d1723;pointer-events:none;transition:transform .15s;left:-50px;top:-50px';
    document.body.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(.7)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
    const s = document.createElement('style'); s.textContent = '#PBarNextFrameWrapper{display:none!important}'; document.head.appendChild(s);
  });`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const ctx = await b.newContext({ viewport: vp, recordVideo: { dir: __dirname + '/video-' + mode, size: vp } });
  await ctx.addInitScript(CURSOR);
  const p = await ctx.newPage();
  const t0 = Date.now();
  const wait = (ms) => p.waitForTimeout(ms);
  const glide = async (sel, opts = {}) => {
    const el = await p.$(sel);
    await el.scrollIntoViewIfNeeded();
    await wait(250);
    const r = await el.boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + Math.min(r.height / 2, 30), { steps: 18 });
    await wait(opts.pause || 350);
  };
  const tap = async (sel, after = 900) => { await glide(sel); await p.click(sel); await wait(after); };
  const scrollBy = async (y, ms = 1200) => { await p.evaluate((y) => window.scrollBy({ top: y, behavior: 'smooth' }), y); await wait(ms); };

  await p.goto(URL, { waitUntil: 'load' });
  await p.evaluate(() => sessionStorage.clear());
  await wait(2500);
  if (mode === 'mobile') { await scrollBy(420, 2200); await scrollBy(-420, 1200); }
  await tap('[data-pb-start]', 1600);
  // 1 Recipient
  await tap('[data-pb-option="her"]', 1200);
  await tap('[data-pb-continue]', 1500);
  // 2 Style: watch the light change
  await tap('[data-pb-option="fresh-clean"]', 1800);
  await tap('[data-pb-option="fresh-clean"]', 600);
  await tap('[data-pb-option="dark-mysterious"]', 1800);
  await tap('[data-pb-option="dark-mysterious"]', 600);
  await tap('[data-pb-option="floral-elegant"]', 1600);
  await tap('[data-pb-option="warm-seductive"]', 1600);
  if (mode === 'mobile') { await p.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await wait(1400); await tap('[data-pb-profile-toggle]', 2200); }
  await tap('[data-pb-continue]', 1800);
  // 3 Notes: suggestions with reasons
  await scrollBy(mode === 'mobile' ? 520 : 200, 2200);
  await tap('.pb-notes-grid [data-pb-option="bergamot"]', 1800);
  await glide('.pb-suggest', { pause: 2200 });
  await tap('.pb-suggest__item[data-pb-option="jasmine"]', 1800);
  await glide('.pb-notes-grid [data-pb-option="sandalwood"]', { pause: 1600 });
  await tap('.pb-notes-grid [data-pb-option="sandalwood"]', 1600);
  await glide('.pb-notes-grid [data-pb-option="rose"]', { pause: 900 });
  await p.click('.pb-notes-grid [data-pb-option="rose"]', { force: true }); await wait(1500); // limit reached
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await wait(2000);
  await tap('[data-pb-continue]', 1800);
  // 4 Intensity with rule-based suggestion
  await glide('.pb-advice', { pause: 1800 });
  await tap('[data-pb-option="soft"]', 1300);
  await tap('[data-pb-option="intense"]', 1300);
  await tap('[data-pb-option="balanced"]', 1300);
  await tap('[data-pb-continue]', 1600);
  // 5 Personalize
  await tap('[data-pb-personalize="personalized"]', 900);
  await glide('[data-pb-name-input]');
  await p.click('[data-pb-name-input]');
  await p.keyboard.type('Layla <3', { delay: 140 }); await wait(1500); // invalid character shows the error
  for (let i = 0; i < 2; i++) { await p.keyboard.press('Backspace'); await wait(150); }
  await p.keyboard.type('Nights', { delay: 140 }); await wait(1600);
  if (mode === 'mobile') { await scrollBy(500, 2000); }
  await tap('[data-pb-continue]', 2600);
  // 6 Summary
  await scrollBy(mode === 'mobile' ? 650 : 300, 2600);
  await scrollBy(mode === 'mobile' ? 650 : 300, 2600);
  await scrollBy(mode === 'mobile' ? 650 : 300, 2600);
  // Change an earlier answer from the summary: browser back/forward too
  await tap('[data-pb-goto="style"]', 1800);
  await tap('[data-pb-option="warm-seductive"]', 1000);
  await tap('[data-pb-option="dark-mysterious"]', 1800);
  await tap('[data-pb-continue]', 1800);
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await wait(1200);
  await glide('.pb-hints', { pause: 2600 });
  await p.goBack(); await wait(1800);
  await p.goForward(); await wait(1800);
  // Refresh keeps the creation
  await p.reload({ waitUntil: 'load' }); await wait(2600);
  await tap('[data-pb-continue]', 1200);
  await tap('[data-pb-continue]', 1200);
  await tap('[data-pb-continue]', 2500);
  await scrollBy(mode === 'mobile' ? 1400 : 500, 3000);
  await glide('.pb-review__create', { pause: 2500 });
  console.log('duration s', Math.round((Date.now() - t0) / 1000));
  const v = p.video();
  await ctx.close();
  console.log('video', await v.path());
  await b.close();
})();
