// Engine tests: loads the real asset files into a fake browser global. Run: node docs/perfume-builder/tests/engine-test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const R = path.join(__dirname, '../../../assets/') + '/';
const root = {
  dataset: {}, getAttribute: () => '', querySelectorAll: () => [],
  querySelector: (s) => (s === '[data-pb-step-panel]' ? { addEventListener() {}, querySelector: () => null } : null),
  classList: { add() {}, remove() {}, toggle() {} }, style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}
};
const win = {
  matchMedia: () => ({ matches: true }),
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  history: { state: null, pushState() {}, replaceState() {} },
  addEventListener() {}, setTimeout, clearTimeout
};
const ctx = { window: win, document: { readyState: 'complete', querySelectorAll: (s) => (s === '[data-perfume-builder]' ? [root] : []), addEventListener() {} }, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R + 'perfume-builder-notes.js', 'utf8'), ctx);
vm.runInContext(fs.readFileSync(R + 'perfume-builder.js', 'utf8'), ctx);
const E = root._perfumeBuilder.engine, D = root._perfumeBuilder.getData();
const M = win.AlSultanPerfumeNotes;
let pass = 0;
const eq = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const S = (o) => Object.assign({ recipient: 'unisex', styles: [], notes: [], intensity: null, personalizationType: 'signature', personalizationText: '' }, o);
const ids = (list) => list.map((x) => x.id);

/* ── data integrity ── */
t('29 customer notes, each with tier, family and a 6-value profile in 0..3', () => {
  assert.strictEqual(M.notes.length, 29);
  M.notes.forEach((n) => {
    assert(['top', 'heart', 'base'].includes(n.tier), n.id);
    assert(M.families[n.family] && M.familyTones[n.family], n.id);
    assert(n.profile.length === 6 && n.profile.every((v) => v >= 0 && v <= 3), n.id);
  });
});
t('every id referenced by styles and pairings exists; every style has a full scene', () => {
  const all = new Set(M.notes.map((n) => n.id));
  M.styles.forEach((s) => {
    s.notes.forEach((id) => assert(all.has(id), s.id + ':' + id));
    ['wall', 'wallDeep', 'light', 'liquid', 'liquidDeep', 'liquidGlow', 'accent'].forEach((k) => assert(/^#[0-9a-f]{6}$/.test(s.scene[k]), s.id + ' ' + k));
    assert(s.short && s.word && s.story, s.id);
  });
  Object.entries(M.pairings).forEach(([k, v]) => { assert(all.has(k), k); v.forEach((id) => assert(all.has(id), k + ':' + id)); });
});
t('no supplier data in the storefront scripts', () => {
  const src = fs.readFileSync(R + 'perfume-builder-notes.js', 'utf8') + fs.readFileSync(R + 'perfume-builder.js', 'utf8');
  assert(!/FR1155|supplierNumber|ISO E SUPER|GALAXOLIDE/i.test(src));
});

/* ── style → note recommendations ── */
t('style only: Woody suggests its own notes first, with a plain reason', () => {
  const s = E.suggestions(S({ styles: ['woody-refined'] }), 4);
  eq(ids(s), ['rosewood', 'geranium', 'black-musk', 'sandalwood']);
  assert(s.every((x) => x.reasons[0].text === 'Suits your woody style'));
});
t('ordering: catalogue order breaks ties (Floral, unisex)', () => {
  eq(ids(E.suggestions(S({ styles: ['floral-elegant'] }), 4)), ['peach-blossom', 'rose', 'lotus-blossom', 'geranium']);
});
t('recipient is a tie-breaker only: For Her lifts floral families above Geranium', () => {
  eq(ids(E.suggestions(S({ recipient: 'her', styles: ['floral-elegant'] }), 4)), ['peach-blossom', 'rose', 'lotus-blossom', 'ylang-ylang']);
});
t('recipient alone never recommends a note and is never shown as a reason', () => {
  assert.strictEqual(E.suggestions(S({ recipient: 'him' }), 4).length, 0);
  const r = E.scoreNote(S({ recipient: 'him', styles: ['woody-refined'] }), 'cedarwood');
  assert.strictEqual(r.score, 3.5);
  assert(r.reasons.every((x) => !/him|man|men/i.test(x.text)));
});
t('notes shared by two styles rank first', () => {
  const s = E.suggestions(S({ styles: ['floral-elegant', 'sweet-addictive'] }), 3);
  assert.strictEqual(s[0].score, 6);
  eq(ids(s), ['peach-blossom', 'rose', 'jasmine']);
});

/* ── guided selection updates ── */
t('after Bergamot, Jasmine carries the pairing reason', () => {
  const r = E.scoreNote(S({ styles: ['fresh-clean'], notes: ['bergamot'] }), 'jasmine');
  assert(r.reasons.some((x) => x.text === 'Pairs beautifully with Bergamot'));
});
t('recommendations change after each pick, and chosen notes never reappear', () => {
  const a = ids(E.suggestions(S({ styles: ['woody-refined'] }), 4));
  const b = ids(E.suggestions(S({ styles: ['woody-refined'], notes: ['rosewood'] }), 4));
  assert.notStrictEqual(a.join(), b.join());
  assert(!b.includes('rosewood'));
  assert.strictEqual(E.scoreAll(S({ styles: ['woody-refined'], notes: ['rosewood'] })).rosewood, null);
});
t('tier rule: base notes gain "depth" while the blend has none', () => {
  const r = E.scoreNote(S({ styles: ['fresh-clean'], notes: ['bergamot', 'jasmine'] }), 'sandalwood');
  assert(r.reasons.some((x) => x.text === 'Adds depth and a warm finish'));
  assert(r.recommended);
});
t('changing style keeps the scoring of chosen notes stable (they are excluded, not removed)', () => {
  const st = S({ styles: ['dark-mysterious'], notes: ['bergamot', 'lavender'] });
  assert(!ids(E.suggestions(st, 10)).includes('bergamot'));
  assert.strictEqual(st.notes.length, 2);
});

/* ── determinism ── */
t('deterministic: same input, same output', () => {
  const st = S({ styles: ['woody-refined'], notes: ['cedarwood', 'lavender'], intensity: 'soft' });
  eq(E.suggestions(st, 4), E.suggestions(JSON.parse(JSON.stringify(st)), 4));
  assert.match(E.reference(st), /^AS-[A-Z2-9]{6}$/);
});
t('reference ignores note order but changes with the choices', () => {
  const a = S({ styles: ['x'], notes: ['rose', 'musk'] }), b = S({ styles: ['x'], notes: ['musk', 'rose'] });
  assert.strictEqual(E.reference(a), E.reference(b));
  assert.notStrictEqual(E.reference(a), E.reference(S({ styles: ['x'], notes: ['rose', 'amber'] })));
});

/* ── identity, description, profile ── */
t('identity: two strongest dimensions plus the style word; Intense becomes Bold', () => {
  eq(E.identity(S({ styles: ['woody-refined'] })), ['Woody', 'Warm', 'Refined']);
  eq(E.identity(S({ styles: ['woody-refined'], intensity: 'intense' })), ['Woody', 'Warm', 'Bold']);
  eq(E.identity(S({})), []);
});
t('description names the notes by tier', () => {
  assert.strictEqual(E.describe(S({ styles: ['fresh-clean'], notes: ['bergamot', 'jasmine', 'sandalwood'] })),
    'A fresh, floral fragrance that opens with Bergamot, reveals Jasmine at its heart and settles on Sandalwood.');
  assert.strictEqual(E.describe(S({ styles: ['woody-refined'] })), M.styles.find((s) => s.id === 'woody-refined').story);
});
t('profile: citrus blend reads fresh; intensity follows the chosen level', () => {
  const p = E.profile(S({ styles: ['fresh-clean'], notes: ['lemon', 'lime', 'bergamot'], intensity: 'soft' }));
  assert(p.fresh > 80 && p.warm < 10, JSON.stringify(p));
  const q = E.profile(S({ styles: ['fresh-clean'], notes: ['lemon', 'lime', 'bergamot'], intensity: 'intense' }));
  assert(q.intensity > p.intensity);
});
t('hints: base tip, single tier, bold contrast; no longevity claims', () => {
  assert(E.hints(S({ notes: ['lemon', 'lime'] })).some((h) => h.startsWith('Tip: a base note')));
  assert(E.hints(S({ notes: ['lemon', 'lime', 'orange'] })).some((h) => h.includes('Mixing them')));
  assert(E.hints(S({ notes: ['strawberry', 'cedarwood'] })).some((h) => h.includes('bold contrast')));
  const all = E.hints(S({ notes: ['lemon', 'lime'] })).join(' ') + ['amber', 'lemon'].map((n) => (E.intensityAdvice(S({ notes: [n] })) || {}).text).join(' ');
  assert(!/last|longevity|hours|fade/i.test(all), all);
});
t('intensity advice rules', () => {
  assert.strictEqual(E.intensityAdvice(S({ notes: ['amber', 'jasmine', 'cinnamon'] })).id, 'balanced');
  assert.strictEqual(E.intensityAdvice(S({ notes: ['lemon', 'white-tea'] })).id, 'intense');
  assert.strictEqual(E.intensityAdvice(S({})), null);
});

/* ── scene lighting ── */
t('scene: neutral before a style, style palette after, accent from the last note', () => {
  eq(E.scene(S({})).liquid, M.defaultScene.liquid);
  const woody = M.styles.find((s) => s.id === 'woody-refined').scene;
  assert.strictEqual(E.scene(S({ styles: ['woody-refined'] })).wall, woody.wall);
  assert.strictEqual(E.scene(S({ styles: ['woody-refined'], notes: ['bergamot'] })).accent, M.familyTones.citrus.tone);
});
t('scene: intensity raises liquid depth and light, capped at 1', () => {
  const soft = E.scene(S({ styles: ['woody-refined'], intensity: 'soft' }));
  const intense = E.scene(S({ styles: ['woody-refined'], intensity: 'intense' }));
  assert(intense.liquidAlpha > soft.liquidAlpha && intense.beam > soft.beam);
  assert(intense.liquidAlpha <= 1 && intense.beam <= 1);
});

t('ordering stays disabled (preview mode)', () => {
  assert.strictEqual(D.ordering.enabled, false);
  assert.strictEqual(root._perfumeBuilder.hooks.getLineItemProperties()['Creation reference'].slice(0, 3), 'AS-');
});
console.log(pass + ' engine tests passed');
