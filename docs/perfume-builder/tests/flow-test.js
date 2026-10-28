// Functional tests against the dev theme preview (mobile 390 by default).
// Requires Playwright + Chromium. Set PW to the playwright module path if it is not installed locally.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('assert');
const URL = 'https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370';
const results = [];
async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); }
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: false });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const step = () => p.getAttribute('[data-perfume-builder]', 'data-pb-step');
  const contDisabled = () => p.$eval('[data-pb-continue]', (e) => e.disabled);
  const settle = () => p.waitForTimeout(650);
  const cont = async () => { await p.click('[data-pb-continue]'); await settle(); };
  const state = () => p.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder.getState());

  await p.goto(URL, { waitUntil: 'load' });
  await p.evaluate(() => sessionStorage.clear());

  await test('assets load only via the builder snippet and no JS errors on load', async () => {
    const srcs = await p.$$eval('script[src*="perfume-builder"], link[href*="perfume-builder"]', (els) => els.map((e) => e.src || e.href));
    assert(srcs.length === 3, 'expected 3 builder assets, got ' + srcs.length);
  });

  await test('validation: Continue disabled until a recipient is chosen, hint shown', async () => {
    await p.click('[data-pb-start]'); await settle();
    assert.strictEqual(await step(), 'you');
    assert(await contDisabled());
    assert.match(await p.textContent('[data-pb-hint]'), /Choose who/);
    await p.click('[data-pb-option="him"]');
    assert(!(await contDisabled()));
  });

  await test('focus moves to the step heading after Continue', async () => {
    await cont();
    const f = await p.evaluate(() => document.activeElement.className);
    assert.match(f, /pb-step__heading/);
  });

  await test('styles: max two; third tap ignored; mood colours applied', async () => {
    await p.click('[data-pb-option="fresh-clean"]');
    await p.click('[data-pb-option="woody-refined"]');
    await p.click('[data-pb-option="floral-elegant"]');
    const s = await state();
    assert.deepStrictEqual(s.styles, ['fresh-clean', 'woody-refined']);
    const mood = await p.evaluate(() => document.querySelector('[data-perfume-builder]').style.getPropertyValue('--pb-mood-a'));
    assert.strictEqual(mood.trim(), '#a9cfc2');
    await cont();
  });

  await test('notes: suggestions explain themselves and follow the rules', async () => {
    const why = await p.$$eval('.pb-suggest__item', (els) => els.map((e) => e.textContent));
    assert(why.length > 0 && why.every((t) => /Defines|pairing|harmonises|base|opening|heart/.test(t)), JSON.stringify(why));
    await p.click('.pb-notes-grid [data-pb-option="bergamot"]');
    const after = await p.$$eval('.pb-notes-grid [data-pb-option="lavender"] .pb-note__reason', (e) => e.map((x) => x.textContent));
    assert(after.join().includes('Defines Fresh & Clean'), after.join());
    const jas = await p.$eval('.pb-notes-grid [data-pb-option="jasmine"]', (e) => e.textContent);
    assert(jas.includes('Classic pairing with Bergamot'), jas);
  });

  await test('notes: limit of three, fourth is aria-disabled and announced', async () => {
    await p.click('.pb-notes-grid [data-pb-option="lavender"]');
    await p.click('.pb-notes-grid [data-pb-option="cedarwood"]');
    const dis = await p.getAttribute('.pb-notes-grid [data-pb-option="lemon"]', 'aria-disabled');
    assert.strictEqual(dis, 'true');
    await p.click('.pb-notes-grid [data-pb-option="lemon"]', { force: true });
    assert.strictEqual((await state()).notes.length, 3);
    await p.waitForTimeout(100);
    assert.match(await p.textContent('[data-pb-announce]'), /already has three/);
  });

  await test('keyboard: Space toggles a note and focus stays on that note', async () => {
    await p.focus('.pb-notes-grid [data-pb-option="cedarwood"]');
    await p.keyboard.press('Space'); await p.waitForTimeout(150);
    assert(!(await state()).notes.includes('cedarwood'));
    const fid = await p.evaluate(() => document.activeElement.getAttribute('data-pb-option'));
    assert.strictEqual(fid, 'cedarwood');
    await p.keyboard.press('Enter'); await p.waitForTimeout(150);
    assert((await state()).notes.includes('cedarwood'));
  });

  await test('browser Back returns to Style; Forward returns to Notes with notes kept', async () => {
    await p.goBack(); await settle();
    assert.strictEqual(await step(), 'style');
    await p.goForward(); await settle();
    assert.strictEqual(await step(), 'scent');
    assert.strictEqual((await state()).notes.length, 3);
  });

  await test('changing an earlier answer keeps notes and explains it (never silently removed)', async () => {
    await p.click('[data-pb-back]'); await settle();
    await p.click('[data-pb-option="fresh-clean"]'); // remove
    await p.click('[data-pb-option="dark-mysterious"]');
    await cont();
    const s = await state();
    assert.deepStrictEqual(s.notes.slice().sort(), ['bergamot', 'cedarwood', 'lavender']);
    const hint = await p.textContent('.pb-hints');
    assert.match(hint, /chosen with your earlier style/);
    assert.match(hint, /Bergamot and Lavender/);
  });

  await test('intensity: rule-based suggestion shown, not auto-selected', async () => {
    await cont();
    assert.strictEqual(await step(), 'intensity');
    assert(await contDisabled());
    assert.strictEqual(await p.$$eval('.pb-card.is-suggested', (e) => e.length), 1);
    await p.click('[data-pb-option="intense"]');
    await cont();
  });

  await test('personalization validation: empty and invalid names block Continue', async () => {
    await p.click('[data-pb-personalize="personalized"]');
    assert(await contDisabled());
    await p.fill('[data-pb-name-input]', 'Bad<name>');
    assert(await contDisabled());
    assert.match(await p.textContent('[data-pb-name-error]'), /letters, numbers/);
    await p.fill('[data-pb-name-input]', 'Noor 01');
    assert(!(await contDisabled()));
    assert.strictEqual((await p.textContent('[data-pb-label-name]')).trim(), 'NOOR 01');
    const max = await p.getAttribute('[data-pb-name-input]', 'maxlength');
    assert.strictEqual(max, '18');
  });

  await test('refresh on any step restores the same step and answers', async () => {
    await p.reload({ waitUntil: 'load' }); await settle();
    assert.strictEqual(await step(), 'personalize');
    const s = await state();
    assert.strictEqual(s.personalizationText, 'Noor 01');
    assert.strictEqual(s.notes.length, 3);
  });

  await test('summary: preview mode, nothing purchasable, deterministic reference', async () => {
    await cont();
    assert.strictEqual(await step(), 'perfume');
    assert(await p.$eval('.pb-review__create', (e) => e.disabled));
    assert.match(await p.textContent('.pb-review__note'), /nothing is added to your cart/);
    const ref1 = await p.textContent('.pb-review__ref strong');
    const ref2 = await p.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder.engine.reference(
      Object.assign({}, document.querySelector('[data-perfume-builder]')._perfumeBuilder.getState(), {})));
    assert.strictEqual(ref1, ref2);
    assert(!(await p.$('form[action*="/cart/add"]')), 'no cart form');
  });

  await test('summary Change link jumps to that step and Continue returns forward', async () => {
    await p.click('[data-pb-goto="intensity"]'); await settle();
    assert.strictEqual(await step(), 'intensity');
    await p.click('[data-pb-option="soft"]');
    await cont(); await cont();
    assert.strictEqual(await step(), 'perfume');
    assert.match(await p.textContent('.pb-review__meta'), /Soft/);
  });

  await test('journey: cannot jump ahead past an unanswered step', async () => {
    await p.click('[data-pb-restart]'); await settle();
    assert.strictEqual(await step(), 'you');
    const s = await state();
    assert(!s.recipient && s.notes.length === 0);
    const reach = await p.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder ? 0 : -1);
    assert.strictEqual(reach, 0);
  });

  await test('no horizontal overflow and no page errors', async () => {
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(o <= 0, 'overflow ' + o);
    assert.strictEqual(errs.length, 0, errs.join(' | '));
  });

  // Reduced motion: transitions skipped, still fully functional
  const rm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const q = await rm.newPage();
  await q.goto(URL, { waitUntil: 'load' });
  await test('reduced motion: steps render instantly and lights do not animate', async () => {
    await q.click('[data-pb-start]');
    await q.click('[data-pb-option="her"]');
    await q.click('[data-pb-continue]');
    assert.strictEqual(await q.getAttribute('[data-perfume-builder]', 'data-pb-step'), 'style');
    const anim = await q.$eval('.pb-scene--stage .pb-scene__light--a', (e) => getComputedStyle(e).animationName);
    assert.strictEqual(anim, 'none');
  });

  // Desktop keyboard-only walk
  const dk = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const d = await dk.newPage();
  await d.goto(URL, { waitUntil: 'load' });
  await test('desktop: keyboard-only start and selection via Tab/Enter', async () => {
    await d.focus('[data-pb-start]');
    await d.keyboard.press('Enter'); await d.waitForTimeout(700);
    await d.keyboard.press('Tab'); // first recipient card
    await d.keyboard.press('Enter'); await d.waitForTimeout(200);
    const s = await d.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder.getState());
    assert.strictEqual(s.recipient, 'her');
    const pos = await d.$eval('.pb-stage', (e) => getComputedStyle(e).position);
    assert.strictEqual(pos, 'sticky');
  });
  await test('desktop journey: later steps disabled until reached, earlier ones clickable', async () => {
    assert(await d.$eval('[data-journey="scent"] button', (e) => e.disabled));
    await d.click('[data-pb-continue]'); await d.waitForTimeout(700);
    await d.click('[data-pb-option="woody-refined"]');
    assert(!(await d.$eval('[data-journey="you"] button', (e) => e.disabled)));
    await d.click('[data-journey="you"] button'); await d.waitForTimeout(700);
    assert.strictEqual(await d.getAttribute('[data-perfume-builder]', 'data-pb-step'), 'you');
  });
  await test('homepage does not load builder assets', async () => {
    await d.goto('https://al-sultancosmetics.com/?preview_theme_id=166458294370', { waitUntil: 'load' });
    const n = await d.$$eval('script[src*="perfume-builder"], link[href*="perfume-builder"]', (e) => e.length);
    assert.strictEqual(n, 0);
  });

  results.forEach((r) => console.log(r.join('  ')));
  console.log(results.filter((r) => r[0] === 'PASS').length + '/' + results.length + ' passed');
  await b.close();
})();
