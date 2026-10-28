// Loads the real asset files into a fake browser global and exercises the recommendation engine.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const R = require('path').join(__dirname, '../../../assets/') + '/';
const root = {
  dataset: {}, getAttribute: () => '', querySelectorAll: () => [],
  querySelector: (s) => (s === '[data-pb-step-panel]' ? { addEventListener() {}, querySelector: () => null } : null),
  classList: { add() {}, remove() {}, toggle() {} }, style: { setProperty() {}, removeProperty() {} }, setAttribute() {}, removeAttribute() {}
};
const win = {
  matchMedia: () => ({ matches: true }),
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  history: { state: null, pushState() {}, replaceState() {} },
  addEventListener() {}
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
const S = (o) => Object.assign({ recipient: 'her', styles: [], notes: [], intensity: null, personalizationType: 'signature', personalizationText: '' }, o);

t('29 customer notes, each with tier, family and a 6-value profile in 0..3', () => {
  assert.strictEqual(M.notes.length, 29);
  M.notes.forEach((n) => {
    assert(['top', 'heart', 'base'].includes(n.tier), n.id);
    assert(M.families[n.family], n.id);
    assert(n.profile.length === 6 && n.profile.every((v) => v >= 0 && v <= 3), n.id);
  });
});
t('every id referenced by styles and pairings exists', () => {
  const ids = new Set(M.notes.map((n) => n.id));
  M.styles.forEach((s) => s.notes.forEach((id) => assert(ids.has(id), s.id + ':' + id)));
  Object.entries(M.pairings).forEach(([k, v]) => { assert(ids.has(k), k); v.forEach((id) => assert(ids.has(id), k + ':' + id)); });
});
t('no supplier data in the storefront scripts', () => {
  const src = fs.readFileSync(R + 'perfume-builder-notes.js', 'utf8') + fs.readFileSync(R + 'perfume-builder.js', 'utf8');
  assert(!/FR1155|supplierNumber|ISO E SUPER|GALAXOLIDE/i.test(src));
});
t('style only: Floral & Elegant suggests its notes, score 3, catalogue order', () => {
  const s = E.suggestions(S({ styles: ['floral-elegant'] }), 4);
  eq(s.map((x) => x.id), ['peach-blossom', 'rose', 'lotus-blossom', 'geranium']);
  assert(s.every((x) => x.score === 3 && x.reasons[0].text === 'Defines Floral & Elegant'));
});
t('notes shared by two styles rank first (+3 each)', () => {
  const s = E.suggestions(S({ styles: ['floral-elegant', 'sweet-addictive'] }), 3);
  assert.strictEqual(s[0].score, 6);
  eq(s.map((x) => x.id), ['peach-blossom', 'rose', 'jasmine']);
});
t('pairing rule: after Bergamot, Jasmine carries the classic-pairing reason', () => {
  const r = E.scoreNote(S({ styles: ['fresh-clean'], notes: ['bergamot'] }), 'jasmine');
  assert(r.reasons.some((x) => x.text === 'Classic pairing with Bergamot'));
});
t('tier rule: base notes get "lasting base" while the blend has none', () => {
  const r = E.scoreNote(S({ styles: ['fresh-clean'], notes: ['bergamot', 'jasmine'] }), 'sandalwood');
  assert(r.reasons.some((x) => x.text === 'Gives your blend a lasting base'));
  assert(r.recommended);
});
t('chosen notes are never scored or suggested', () => {
  const st = S({ styles: ['floral-elegant'], notes: ['rose'] });
  assert.strictEqual(E.scoreAll(st).rose, null);
  assert(!E.suggestions(st, 10).some((x) => x.id === 'rose'));
});
t('deterministic: same input, same output', () => {
  const st = S({ styles: ['woody-refined'], notes: ['cedarwood', 'lavender'], intensity: 'soft' });
  eq(E.suggestions(st, 4), E.suggestions(st, 4));
  assert.strictEqual(E.reference(st), E.reference(JSON.parse(JSON.stringify(st))));
  assert.match(E.reference(st), /^AS-[A-Z2-9]{6}$/);
});
t('reference ignores note order but changes with the choices', () => {
  const a = S({ styles: ['x'], notes: ['rose', 'musk'] }), b = S({ styles: ['x'], notes: ['musk', 'rose'] });
  assert.strictEqual(E.reference(a), E.reference(b));
  assert.notStrictEqual(E.reference(a), E.reference(S({ styles: ['x'], notes: ['rose', 'amber'] })));
});
t('profile: citrus blend reads fresh; intensity follows the chosen level', () => {
  const p = E.profile(S({ styles: ['fresh-clean'], notes: ['lemon', 'lime', 'bergamot'], intensity: 'soft' }));
  assert(p.fresh > 80 && p.warm < 10, JSON.stringify(p));
  const q = E.profile(S({ styles: ['fresh-clean'], notes: ['lemon', 'lime', 'bergamot'], intensity: 'intense' }));
  assert(q.intensity > p.intensity);
  assert.strictEqual(E.character(p).split(' · ')[0], 'Fresh');
});
t('profile: style prior before notes, null with nothing chosen', () => {
  assert.strictEqual(E.profile(S({})), null);
  const p = E.profile(S({ styles: ['dark-mysterious'] }));
  assert.strictEqual(p.basis, 'style');
  assert(p.woody === 100 && p.warm === 100);
});
t('hints: missing base, single tier, bold contrast', () => {
  assert(E.hints(S({ notes: ['lemon', 'lime'] })).some((h) => h.startsWith('No base note')));
  assert(E.hints(S({ notes: ['lemon', 'lime', 'orange'] })).some((h) => h.includes('Mixing tiers')));
  assert(E.hints(S({ notes: ['strawberry', 'cedarwood'] })).some((h) => h.startsWith('Bold contrast')));
});
t('intensity advice rules', () => {
  assert.strictEqual(E.intensityAdvice(S({ notes: ['amber', 'jasmine', 'cinnamon'] })).id, 'balanced');
  assert.strictEqual(E.intensityAdvice(S({ notes: ['lemon', 'white-tea'] })).id, 'intense');
  assert.strictEqual(E.intensityAdvice(S({})), null);
});
t('accords explain the chosen pairs', () => {
  const a = E.accords(S({ notes: ['bergamot', 'jasmine', 'sandalwood'] }));
  assert(a.includes('Bergamot & Jasmine: a classic pairing'));
  assert(a.includes('Jasmine & Sandalwood: a classic pairing'));
});
t('ordering stays disabled (preview mode)', () => {
  assert.strictEqual(D.ordering.enabled, false);
  assert.strictEqual(root._perfumeBuilder.hooks.getLineItemProperties()['Creation reference'].slice(0, 3), 'AS-');
});
console.log(pass + ' engine tests passed');
