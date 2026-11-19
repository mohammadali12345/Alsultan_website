// Runs the real head scripts from snippets/als-black-friday.liquid (Liquid values filled in)
// against fixed clocks, roles and URLs. Run from the repo root: node docs/black-friday-2026/gate-test.js
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const SNIP = fs.readFileSync(path.join(__dirname, '../../snippets/als-black-friday.liquid'), 'utf8');
const head = SNIP.slice(SNIP.indexOf("{%- when 'head' -%}"));
const gateSrc = head.slice(head.indexOf('<script>') + 8, head.indexOf('</script>'));
const roStart = SNIP.lastIndexOf('<script>'); const roSrc = SNIP.slice(roStart + 8, SNIP.indexOf('</script>', roStart));
const START = Date.parse('2026-11-23T00:00:00+02:00'), END = Date.parse('2026-11-28T00:00:00+02:00'), RO_END = START;
function fill(src, { on, role }) {
  return src
    .replace('{{ bf_start | times: 1000 }}', START).replace('{{ bf_end | times: 1000 }}', END)
    .replace('{{ settings.als_bf_enabled | json }}', String(on)).replace('{{ bf_role | json }}', JSON.stringify(role))
    .replace('{{ settings.als_bf_hide_regular | json }}', 'true')
    .replace("{{ 'als-black-friday.css' | asset_url | json }}", '"x.css"').replace("{{ 'als-black-friday.js' | asset_url | json }}", '"x.js"')
    .replace('{{ settings.als_regular_offers_active | json }}', 'true').replace('{{ ro_end | times: 1000 }}', RO_END);
}
function run({ role, on, now, search = '', store = {} }) {
  const cls = new Set(); const added = []; const timers = []; const ss = { ...store };
  const ctx = {
    Date: class extends Date { static now() { return Date.parse(now); } },
    location: { search }, Shopify: { theme: { role } }, setTimeout: (fn, ms) => timers.push({ fn, ms }),
    document: { documentElement: { classList: { add: (c) => cls.add(c) } }, head: { appendChild: (e) => added.push(e) }, createElement: (t) => ({ tag: t }) },
  };
  ctx.Date.parse = Date.parse; ctx.window = ctx; ctx.window.sessionStorage = { getItem: (k) => (k in ss ? ss[k] : null), setItem: (k, v) => { ss[k] = String(v); }, removeItem: (k) => { delete ss[k]; } };
  vm.createContext(ctx);
  vm.runInContext(fill(gateSrc, { on, role }), ctx);
  vm.runInContext(fill(roSrc, { on, role }), ctx);
  return { shown: cls.has('als-bf-on'), assets: added.length, regularHidden: cls.has('als-regular-off'), timers, cls, added };
}
const B = { before: '2026-11-22T23:59:59+02:00', start: '2026-11-23T00:00:00+02:00', mid: '2026-11-25T12:00:00+02:00', last: '2026-11-27T23:59:59+02:00', after: '2026-11-28T00:00:00+02:00', nyc: '2026-11-22T17:00:00-05:00', later: '2026-12-05T12:00:00+02:00', week: '2026-11-16T12:00:00+02:00', eve: '2026-11-22T23:00:00+02:00' };
const sim = (t) => '?als_bf=sim&als_bf_now=' + encodeURIComponent(t);
const cases = [
  // [name, args, campaign shown, regular offers hidden]
  ['live, switch off, mid-campaign', { role: 'main', on: false, now: B.mid }, false, true],
  ['live, switch on, 1 s before start', { role: 'main', on: true, now: B.before }, false, false],
  ['live, switch on, exactly at start', { role: 'main', on: true, now: B.start }, true, true],
  ['live, switch on, New York visitor at the start instant', { role: 'main', on: true, now: B.nyc }, true, true],
  ['live, switch on, mid-campaign', { role: 'main', on: true, now: B.mid }, true, true],
  ['live, switch on, last second of 27 Nov', { role: 'main', on: true, now: B.last }, true, true],
  ['live, switch on, midnight 28 Nov', { role: 'main', on: true, now: B.after }, false, true],
  ['live, 5 Dec: regular offers stay hidden (not restarted)', { role: 'main', on: true, now: B.later }, false, true],
  ['live, a week before: regular offers still shown', { role: 'main', on: true, now: B.week }, false, false],
  ['live, ?als_bf=preview ignored', { role: 'main', on: false, now: B.mid, search: '?als_bf=preview' }, false, true],
  ['live, ?als_bf=sim ignored', { role: 'main', on: false, now: B.week, search: sim(B.mid) }, false, false],
  ['dev, no flag, switch off', { role: 'development', on: false, now: B.mid }, false, true],
  ['dev, ?als_bf=preview on 19 Nov', { role: 'development', on: false, now: '2026-11-19T12:00:00+02:00', search: '?als_bf=preview' }, true, false],
  ['dev, simulated 1 s before start', { role: 'development', on: false, now: B.week, search: sim(B.before) }, false, false],
  ['dev, simulated start', { role: 'development', on: false, now: B.week, search: sim(B.start) }, true, true],
  ['dev, simulated last second', { role: 'development', on: false, now: B.week, search: sim(B.last) }, true, true],
  ['dev, simulated midnight 28 Nov', { role: 'development', on: false, now: B.week, search: sim(B.after) }, false, true],
];
let fail = 0;
for (const [name, args, wantShown, wantHidden] of cases) {
  const r = run(args); const ok = r.shown === wantShown && r.assets === (wantShown ? 2 : 0) && r.regularHidden === wantHidden;
  if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name + ' → campaign ' + (r.shown ? 'shown' : 'hidden') + ', regular offers ' + (r.regularHidden ? 'hidden' : 'shown'));
}
// A page opened at 23:00 on 22 Nov and left open: both switch exactly at midnight.
{
  const r = run({ role: 'main', on: true, now: B.eve }); const ok = !r.shown && !r.regularHidden && r.timers.length === 2 && r.timers.every((t) => t.ms === 3600000);
  r.timers.forEach((t) => t.fn()); const ok2 = r.cls.has('als-bf-on') && r.cls.has('als-regular-off') && r.added.length === 2;
  if (!(ok && ok2)) fail++; console.log((ok && ok2 ? 'PASS ' : 'FAIL ') + 'page open at 23:00 on 22 Nov switches campaign on and regular offers off after exactly 3,600,000 ms');
}
console.log(fail ? fail + ' FAILED' : 'ALL ' + (cases.length + 1) + ' PASS');
process.exit(fail ? 1 : 0);
