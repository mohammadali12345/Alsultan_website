// V2 browser tests against the dev theme preview.
// Requires Playwright + Chromium: set PW to the playwright module path and CHROME to a chrome.exe if not installed locally.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('assert');
const URL = 'https://al-sultancosmetics.com/pages/about-us?view=create-your-perfume&preview_theme_id=166458294370';
const results = [];
async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); }
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const step = () => p.getAttribute('[data-perfume-builder]', 'data-pb-step');
  const contDisabled = () => p.$eval('[data-pb-continue]', (e) => e.disabled);
  const settle = (ms = 650) => p.waitForTimeout(ms);
  const cont = async () => { await p.click('[data-pb-continue]'); await settle(); };
  const state = () => p.evaluate(() => document.querySelector('[data-perfume-builder]')._perfumeBuilder.getState());
  const engine = (fn, arg) => p.evaluate(([f, a]) => { const pb = document.querySelector('[data-perfume-builder]')._perfumeBuilder; return pb.engine[f](Object.assign({}, pb.getState(), a || {}), 4); }, [fn, arg]);
  const rootVar = (v) => p.evaluate((v) => document.querySelector('[data-perfume-builder]').style.getPropertyValue(v).trim(), v);
  const sceneVar = (v) => p.evaluate((v) => getComputedStyle(document.querySelector('.pb-scene--stage')).getPropertyValue(v).trim(), v);

  await p.goto(URL, { waitUntil: 'load' });
  await p.evaluate(() => sessionStorage.clear());
  await p.reload({ waitUntil: 'load' });

  await test('builder loads its own 2 scripts + 1 stylesheet; no page errors', async () => {
    assert.strictEqual(await p.$$eval('script[src*="perfume-builder"]', (e) => e.length), 2);
    assert.strictEqual(await p.$$eval('link[rel="stylesheet"][href*="perfume-builder"]', (e) => e.length), 1);
  });

  await test('opens directly on step 1 with the V2 bottle scene and the first choices in view (390×844)', async () => {
    assert(!(await p.$('[data-pb-intro], [data-pb-start]')), 'no separate introduction');
    assert.strictEqual(await step(), 'you');
    const src = await p.$eval('.pb-stage .pb-bottle__glass', (e) => e.currentSrc);
    assert(/perfume-builder-ribbed-glass\.webp/.test(src), src);
    const r = await p.$eval('[data-pb-option="her"]', (e) => e.getBoundingClientRect().top);
    assert(r < 844, 'first choice top ' + r);
  });

  await test('scene keeps every V2 layer (arch, plinth, plaque, shadows, reflection, liquid, relief, glass, sweep) and no photo card', async () => {
    for (const c of ['arch', 'glow', 'beam', 'plinth', 'plaque', 'shadow', 'cast', 'caustic', 'ripple']) assert(await p.$('.pb-stage .pb-scene__' + c), c);
    for (const c of ['liquid', 'relief', 'glass', 'sheen']) assert(await p.$('.pb-stage .pb-bottle .pb-bottle__' + c), c);
    assert(await p.$('.pb-stage .pb-bottle__reflection .pb-bottle__liquid'));
    assert(!(await p.$('.pb-photo, .pb-scene--photo')), 'no white photo card');
    const m = await p.$eval('.pb-stage .pb-bottle__liquid', (e) => getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage);
    assert(/perfume-builder-ribbed-liquid\.webp/.test(m), m);
    const loaded = await p.$$eval('.pb-stage .pb-bottle img:not(.pb-bottle__fallback)', (e) => e.every((i) => i.complete && i.naturalWidth === 389));
    assert(loaded, 'bottle layers loaded');
  });

  await test('recipient: a tap auto-advances to personality', async () => {
    assert.strictEqual(await step(), 'you');
    await p.click('[data-pb-option="her"]');
    await settle(1300);
    assert.strictEqual(await step(), 'style');
  });

  await test('personality: tap confirms, relights the scene smoothly, tells the story, then opens notes', async () => {
    await p.click('[data-pb-option="woody-refined"]');
    assert.strictEqual(await rootVar('--pb-wall'), '#4a3426');
    await p.waitForTimeout(250);
    const mid = await sceneVar('--pb-wall');
    assert(mid !== '#4a3426' && mid !== '', 'expected an in-between colour, got ' + mid);
    assert.match(await p.textContent('.pb-confirm'), /Smooth sandalwood/);
    assert(await p.$eval('.pb-persona.is-selected', (e) => e.getAttribute('data-pb-option')) === 'woody-refined');
    await p.waitForTimeout(1100);
    assert.match(await sceneVar('--pb-wall'), /#4a3426|rgb\(74, 52, 38\)/);
    await settle(1200);
    assert.strictEqual(await step(), 'scent');
    assert.match(await p.textContent('.pb-step__heading'), /Let.s build your woody fragrance/);
  });

  await test('guided notes: 4 recommendations in engine order, all 29 notes behind "Explore more"', async () => {
    const shown = await p.$$eval('.pb-rec', (e) => e.map((x) => x.getAttribute('data-pb-option')));
    const expected = (await engine('suggestions')).map((x) => x.id);
    assert.deepStrictEqual(shown, expected);
    assert.strictEqual(shown.length, 4);
    assert(await p.$eval('#pb-explore-panel', (e) => e.hidden));
    await p.click('[data-pb-explore]');
    assert.strictEqual(await p.$$eval('.pb-chip', (e) => e.length), 29);
    await p.click('[data-pb-explore]');
  });

  await test('selecting a recommendation: tray fills, bottle pulses, accent follows the note, next suggestions update', async () => {
    const first = await p.$eval('.pb-rec', (e) => e.getAttribute('data-pb-option'));
    const before = await p.$$eval('.pb-rec', (e) => e.map((x) => x.getAttribute('data-pb-option')).join());
    await p.click('.pb-rec >> nth=0'); await settle(300);
    const s = await state();
    assert.deepStrictEqual(s.notes, [first]);
    assert(await p.$('.pb-stage [data-pb-bottle].is-pulse'));
    const fam = await p.evaluate((id) => window.AlSultanPerfumeNotes.notes.find((n) => n.id === id).family, first);
    const tone = await p.evaluate((f) => window.AlSultanPerfumeNotes.familyTones[f].tone, fam);
    assert.strictEqual(await rootVar('--pb-accent'), tone);
    const after = await p.$$eval('.pb-rec', (e) => e.map((x) => x.getAttribute('data-pb-option')));
    assert(!after.includes(first) && after.join() !== before);
    assert.match(await p.textContent('[data-pb-hint]'), /1 of 6 notes selected/);
    assert.match(await p.textContent('[data-pb-words]'), /·/);
    assert(!(await contDisabled()), 'one note is enough to continue');
    assert.strictEqual(await p.$$eval('.pb-tray__slots .pb-slot', (e) => e.length), 6);
  });

  await test('three notes: still open, recommendations keep coming, no duplicates', async () => {
    await p.click('.pb-rec >> nth=0'); await settle(250);
    await p.click('.pb-rec >> nth=0'); await settle(250);
    const s = await state();
    assert.strictEqual(s.notes.length, 3);
    assert(!(await p.$('.pb-complete')), 'not complete at three');
    const recs = await p.$$eval('.pb-rec', (e) => e.map((x) => x.getAttribute('data-pb-option')));
    assert(recs.length >= 3 && recs.every((id) => !s.notes.includes(id)), recs.join());
    assert.match(await p.textContent('[data-pb-hint]'), /3 of 6 notes selected/);
  });

  await test('limit of six: six filled slots, balance line, a seventh note is blocked with visible feedback', async () => {
    for (let i = 0; i < 3; i++) { await p.click('.pb-rec >> nth=0'); await settle(250); }
    const s = await state();
    assert.strictEqual(s.notes.length, 6);
    assert.strictEqual(new Set(s.notes).size, 6);
    assert.strictEqual(await p.$$eval('.pb-slot.is-filled', (e) => e.length), 6);
    assert(await p.$('.pb-complete'));
    const bal = await p.$$eval('.pb-tray__tier b', (e) => e.map((x) => +x.textContent));
    assert.strictEqual(bal.reduce((a, b) => a + b, 0), 6);
    await p.click('[data-pb-explore]');
    await p.$eval('.pb-chip[aria-disabled="true"]', (e) => e.click()); await settle(200);
    assert.strictEqual((await state()).notes.length, 6);
    assert(!(await p.$eval('[data-pb-tray-limit]', (e) => e.hidden)), 'visible limit message');
    assert.match(await p.textContent('[data-pb-tray-limit]'), /six notes, the maximum/);
    assert.match(await p.textContent('[data-pb-announce]'), /maximum/);
  });

  await test('removing from the tray frees a slot; choosing again replaces it', async () => {
    const removed = (await state()).notes[2];
    await p.click(`[data-pb-remove-note="${removed}"]`); await settle(450);
    assert.strictEqual((await state()).notes.length, 5);
    assert(await p.$('.pb-rec'));
    const pick = await p.$eval('.pb-rec', (e) => e.getAttribute('data-pb-option'));
    await p.click('.pb-rec >> nth=0'); await settle(250);
    const s = await state();
    assert.strictEqual(s.notes.length, 6);
    assert(s.notes.includes(pick));
  });

  await test('changing personality keeps valid notes and explains it; suggestions follow the new style', async () => {
    const kept = (await state()).notes.slice();
    await p.click('[data-pb-back]'); await settle();
    assert.strictEqual(await step(), 'style');
    await p.click('[data-pb-option="fresh-clean"]');
    await settle(2600);
    assert.strictEqual(await step(), 'scent');
    assert.deepStrictEqual((await state()).notes, kept);
    assert.match(await p.textContent('.pb-note-hint'), /earlier style/);
    /* the blend is full (six), so free one slot to see the new style's suggestions, then fill it again */
    assert(await p.$('.pb-complete'));
    await p.click(`[data-pb-remove-note="${kept[5]}"]`); await settle(450);
    const recs = await p.$$eval('.pb-rec .pb-rec__why', (e) => e.map((x) => x.textContent));
    assert(recs.some((t) => /fresh style|Pairs beautifully|Blends well|Adds/.test(t)), recs.join('|'));
    await p.click('.pb-rec >> nth=0'); await settle(250);
    assert.strictEqual((await state()).notes.length, 6);
  });

  await test('browser Back/Forward walk the steps without losing notes', async () => {
    await p.goBack(); await settle();
    assert.strictEqual(await step(), 'style');
    await p.goForward(); await settle();
    assert.strictEqual(await step(), 'scent');
    assert.strictEqual((await state()).notes.length, 6);
  });

  await test('intensity: radio group with arrow keys; suggestion shown, not pre-selected', async () => {
    await cont();
    assert.strictEqual(await step(), 'intensity');
    assert(await contDisabled());
    assert.strictEqual(await p.$$eval('.pb-level__badge', (e) => e.length), 1);
    await p.focus('[data-pb-option="soft"]');
    await p.keyboard.press('ArrowRight'); await settle(150);
    assert.strictEqual((await state()).intensity, 'balanced');
    assert.strictEqual(await p.evaluate(() => document.activeElement.getAttribute('data-pb-option')), 'balanced');
  });

  await test('name: optional; invalid characters block Continue; plaque and card update live', async () => {
    await cont();
    assert(!(await contDisabled()), 'empty name must be allowed');
    await p.fill('[data-pb-name-input]', 'Bad<name>');
    assert(await contDisabled());
    assert.match(await p.textContent('[data-pb-name-error]'), /letters, numbers/);
    await p.fill('[data-pb-name-input]', 'Noor 01');
    assert(!(await contDisabled()));
    assert.strictEqual((await p.textContent('[data-pb-label-name]')).trim(), 'NOOR 01');
    assert.strictEqual((await p.textContent('.pb-stage [data-pb-plaque]')).trim(), 'NOOR 01');
  });

  await test('refresh restores the step and every answer', async () => {
    await p.reload({ waitUntil: 'load' }); await settle();
    assert.strictEqual(await step(), 'personalize');
    const s = await state();
    assert.strictEqual(s.personalizationText, 'Noor 01');
    assert.strictEqual(s.notes.length, 6);
    assert.strictEqual(s.intensity, 'balanced');
  });

  await test('reveal: accurate summary, 50ml at $35.00 and Add to cart', async () => {
    await cont(); await settle(400);
    assert.strictEqual(await step(), 'perfume');
    const s = await state();
    assert.strictEqual((await p.textContent('.pb-reveal__title')).trim(), 'NOOR 01');
    assert.match(await p.textContent('.pb-reveal__caption'), /illustrative/);
    assert(await p.$('.pb-scene--reveal .pb-bottle .pb-bottle__liquid'), 'reveal fill layer');
    const shownNotes = await p.$$eval('.pb-reveal__note', (e) => e.map((x) => x.textContent).sort());
    const expectedNotes = await p.evaluate((ids) => ids.map((id) => window.AlSultanPerfumeNotes.notes.find((n) => n.id === id).label).sort(), s.notes);
    assert.deepStrictEqual(shownNotes, expectedNotes);
    assert.strictEqual(shownNotes.length, 6);
    assert(await p.$('.pb-reveal__notes--many'));
    assert.strictEqual((await p.textContent('.pb-reveal__desc')).trim(), s.description);
    assert.strictEqual((await p.textContent('.pb-reveal__words')).trim(), s.identity.join(' · '));
    assert.match(await p.textContent('.pb-reveal__intensity'), /Balanced/);
    assert(!(await p.$eval('.pb-review__create', (e) => e.disabled)));
    assert.match(await p.textContent('.pb-review__create'), /Add to cart · \$35\.00/);
    assert.match(await p.textContent('.pb-price'), /50ml[\s\S]*\$35\.00/);
    assert.strictEqual(await p.textContent('.pb-review__ref strong'), s.reference);
  });

  await test('reveal "Change" jumps back to that step and the journey returns to the reveal', async () => {
    await p.click('[data-pb-goto="intensity"]'); await settle();
    assert.strictEqual(await step(), 'intensity');
    await p.click('[data-pb-option="intense"]');
    await cont(); await cont();
    assert.strictEqual(await step(), 'perfume');
    assert.match(await p.textContent('.pb-reveal__words'), /Bold/);
  });

  await test('mobile: dock clears the chat widget and nothing overflows horizontally', async () => {
    await p.click('[data-pb-goto="scent"]'); await settle();
    const dock = await p.$eval('.pb-actions', (e) => e.getBoundingClientRect().bottom);
    const widget = await p.evaluate(() => {
      const els = [...document.querySelectorAll('#carthike-chat-wrapper *')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 40 && r.height > 20);
      return els.length ? Math.min(...els.map((r) => r.top)) : null;
    });
    if (widget !== null) assert(dock <= widget, `dock ${dock} vs widget ${widget}`);
    assert((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  });

  await test('keyboard: Enter on a choice selects without auto-advancing', async () => {
    await cont(); await cont(); await cont();
    assert.strictEqual(await step(), 'perfume');
    await p.click('[data-pb-restart]'); await settle();
    assert.strictEqual((await state()).notes.length, 0, 'restart clears the creation');
    await p.focus('[data-pb-option="him"]');
    await p.keyboard.press('Enter'); await settle(900);
    assert.strictEqual(await step(), 'you');
    assert.strictEqual((await state()).recipient, 'him');
  });

  await test('no page errors during the whole journey', async () => {
    assert.strictEqual(errs.length, 0, errs.join(' | '));
  });

  /* Reduced motion */
  const rm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const q = await rm.newPage();
  await q.goto(URL, { waitUntil: 'load' });
  await test('reduced motion: lighting changes instantly, journey still works', async () => {
    await q.click('[data-pb-option="her"]'); await q.waitForTimeout(900);
    await q.click('[data-pb-option="dark-mysterious"]'); await q.waitForTimeout(120);
    const wall = await q.evaluate(() => getComputedStyle(document.querySelector('.pb-scene--stage')).getPropertyValue('--pb-wall').trim());
    assert.match(wall, /#2b1a1d|rgb\(43, 26, 29\)/);
    await q.waitForTimeout(2300);
    assert.strictEqual(await q.getAttribute('[data-perfume-builder]', 'data-pb-step'), 'scent');
  });

  /* Desktop */
  const dk = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const d = await dk.newPage();
  await d.goto(URL, { waitUntil: 'load' });
  await test('desktop: large sticky scene beside the step, opened directly on step 1', async () => {
    await d.waitForTimeout(700);
    assert.strictEqual(await d.getAttribute('[data-perfume-builder]', 'data-pb-step'), 'you');
    assert.strictEqual(await d.$eval('.pb-stage', (e) => getComputedStyle(e).position), 'sticky');
    const w = await d.$eval('.pb-scene--stage', (e) => e.getBoundingClientRect().width);
    assert(w > 450, 'scene width ' + w);
  });
  await test('desktop progress: later steps disabled until reached, earlier ones clickable', async () => {
    assert(await d.$eval('[data-journey="scent"] button', (e) => e.disabled));
    await d.click('[data-pb-option="unisex"]'); await d.waitForTimeout(1300);
    assert(!(await d.$eval('[data-journey="you"] button', (e) => e.disabled)));
    await d.click('[data-journey="you"] button'); await d.waitForTimeout(700);
    assert.strictEqual(await d.getAttribute('[data-perfume-builder]', 'data-pb-step'), 'you');
  });
  await test('homepage does not load builder assets', async () => {
    await d.goto('https://al-sultancosmetics.com/?preview_theme_id=166458294370', { waitUntil: 'load' });
    assert.strictEqual(await d.$$eval('script[src*="perfume-builder"], link[href*="perfume-builder"]', (e) => e.length), 0);
  });

  results.forEach((r) => console.log(r.join('  ')));
  console.log(results.filter((r) => r[0] === 'PASS').length + '/' + results.length + ' passed');
  await b.close();
})();
