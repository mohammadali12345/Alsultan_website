// Runs the real head gate from snippets/als-black-friday.liquid (Liquid values filled in) against fixed
// clocks, roles and URLs. Launch model: no fixed start (the campaign starts when the owner ticks the
// switch); it ends at 2026-11-28T00:00:00+02:00 (27 Nov 23:59:59 Beirut).
// Run from the repo root: node docs/black-friday-2026/gate-test.js
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const SNIP = fs.readFileSync(path.join(__dirname, '../../snippets/als-black-friday.liquid'), 'utf8');
const head = SNIP.slice(SNIP.indexOf("{%- when 'head' -%}"));
const gateSrc = head.slice(head.indexOf('<script>') + 8, head.indexOf('</script>'));
const END = Date.parse('2026-11-28T00:00:00+02:00');
function fill(src, { on, role, start = 0 }) {
  return src
    .replace('{{ bf_start | times: 1000 }}', start).replace('{{ bf_end | times: 1000 }}', END)
    .replace('{{ settings.als_bf_enabled | json }}', String(on)).replace('{{ bf_role | json }}', JSON.stringify(role))
    .replace('{{ settings.als_bf_hide_regular | json }}', 'true')
    .replace("{{ 'als-black-friday.css' | asset_url | json }}", '"x.css"').replace("{{ 'als-black-friday.js' | asset_url | json }}", '"x.js"');
}
function run({ role, on, now, search = '', store = {}, start = 0 }) {
  const cls = new Set(); const added = []; const timers = []; const ss = { ...store };
  const ctx = {
    Date: class extends Date { static now() { return Date.parse(now); } },
    location: { search }, Shopify: { theme: { role } }, setTimeout: (fn, ms) => timers.push({ fn, ms }),
    document: { documentElement: { classList: { add: (c) => cls.add(c) } }, head: { appendChild: (e) => added.push(e) }, createElement: (t) => ({ tag: t }) },
  };
  ctx.Date.parse = Date.parse; ctx.window = ctx;
  ctx.window.sessionStorage = { getItem: (k) => (k in ss ? ss[k] : null), setItem: (k, v) => { ss[k] = String(v); }, removeItem: (k) => { delete ss[k]; } };
  vm.createContext(ctx); vm.runInContext(fill(gateSrc, { on, role, start }), ctx);
  return { shown: cls.has('als-bf-on'), quiet: cls.has('als-bf-quiet'), assets: added.length, timers, cls, added };
}
const T = { today: '2026-11-19T21:30:00+02:00', mid: '2026-11-24T12:00:00+02:00', last: '2026-11-27T23:59:59+02:00', end: '2026-11-28T00:00:00+02:00', nycLast: '2026-11-27T16:59:59-05:00', nycEnd: '2026-11-27T17:00:00-05:00', later: '2026-12-05T12:00:00+02:00' };
const sim = (t) => '?als_bf=sim&als_bf_now=' + encodeURIComponent(t);
const cases = [
  ['live, switch off (before launch approval), today', { role: 'main', on: false, now: T.today }, false],
  ['live, switch off, mid-campaign dates', { role: 'main', on: false, now: T.mid }, false],
  ['live, switch ticked today → starts immediately', { role: 'main', on: true, now: T.today }, true],
  ['live, switch on, 24 Nov', { role: 'main', on: true, now: T.mid }, true],
  ['live, switch on, last second of 27 Nov (Beirut)', { role: 'main', on: true, now: T.last }, true],
  ['live, switch on, 28 Nov 00:00 → gone', { role: 'main', on: true, now: T.end }, false],
  ['live, New York visitor, 1 s before the Beirut end', { role: 'main', on: true, now: T.nycLast }, true],
  ['live, New York visitor, at the Beirut end', { role: 'main', on: true, now: T.nycEnd }, false],
  ['live, switch on, 5 Dec', { role: 'main', on: true, now: T.later }, false],
  ['live, optional start set to 20 Nov, now 19 Nov → waits', { role: 'main', on: true, now: T.today, start: Date.parse('2026-11-20T00:00:00+02:00') }, false],
  ['live, ?als_bf=preview ignored', { role: 'main', on: false, now: T.today, search: '?als_bf=preview' }, false],
  ['live, ?als_bf=sim ignored', { role: 'main', on: false, now: T.today, search: sim(T.mid) }, false],
  ['dev, ?als_bf=preview', { role: 'development', on: false, now: T.today, search: '?als_bf=preview' }, true],
  ['dev, simulated today', { role: 'development', on: false, now: T.today, search: sim(T.today) }, true],
  ['dev, simulated last second', { role: 'development', on: false, now: T.today, search: sim(T.last) }, true],
  ['dev, simulated 28 Nov 00:00', { role: 'development', on: false, now: T.today, search: sim(T.end) }, false],
  ['dev, ?als_bf=off clears preview', { role: 'development', on: false, now: T.today, search: '?als_bf=off', store: { als_bf_mode: 'preview' } }, false],
];
let fail = 0;
for (const [name, args, want] of cases) {
  const r = run(args); const ok = r.shown === want && r.assets === (want ? 2 : 0) && r.quiet === want;
  if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + ' → ' + (r.shown ? 'shown' : 'hidden'));
}
{ // optional start set: a page open 1 h before switches on exactly at the start
  const start = Date.parse('2026-11-20T00:00:00+02:00');
  const r = run({ role: 'main', on: true, now: '2026-11-19T23:00:00+02:00', start }); const ok = !r.shown && r.timers.length === 1 && r.timers[0].ms === 3600000;
  r.timers.forEach((t) => t.fn()); const ok2 = r.cls.has('als-bf-on') && r.added.length === 2;
  if (!(ok && ok2)) fail++; console.log((ok && ok2 ? 'PASS ' : 'FAIL ') + 'optional start: page open 1 h before switches on after exactly 3,600,000 ms');
}
console.log(fail ? fail + ' FAILED' : 'ALL ' + (cases.length + 1) + ' PASS');
process.exit(fail ? 1 : 0);
