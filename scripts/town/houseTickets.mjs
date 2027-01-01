// Every house of today's slice belongs to one ticket of the board. This finds the houses no ticket holds and makes tickets for them, street by street.
//   node --no-warnings --experimental-strip-types scripts/town/houseTickets.mjs           only prints what is missing
//   … --write            makes the tickets under the board's own lock; --first='Rua X' puts that street before the others; --show lists them
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { namedStreets, streetOf } from './nearStreet.mjs';
import { lock, readTickets, writeTicket } from '../../app/tickets/store.ts';
import { TOWN } from './houseStamp.mjs';
import { outlineSeed } from './plots.mjs';
import { readOutlines } from './outlines.mjs';
import { todayOutlines } from './seen.mjs';

const MOST = 40, FEW = 8, OUTER = { near: 300, middle: 900 };
/** The houses of the slice, with their numbers on the plan. */
export function housesToday() {
  const no = new Map(); todayOutlines().forEach((o, n) => { if (o) no.set(outlineSeed(o.m), n); });
  return gz(TOWN).houses.map((h) => ({ no: no.get(h.seed), at: h.at }));
}
const gz = (file) => JSON.parse(gunzipSync(readFileSync(file)));

const mid = (list) => [0, 1].map((k) => list.reduce((s, h) => s + h.at[k], 0) / list.length), gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Groups of up to MOST neighbours. A long street is cut along its length, a very short one joins the nearest group. */
export function grouped(free, held) {
  const segs = namedStreets(), zone = readOutlines(), by = new Map();
  for (const h of free) {
    Object.assign(h, streetOf(h.at, segs)); const d = h.far = held.reduce((least, p) => Math.min(least, gap(p, h.at)), Infinity);
    h.tier = zone[h.no]?.zone !== 'outer' || d < OUTER.near ? 0 : d < OUTER.middle ? 1 : 2; const key = h.tier + h.street; if (!by.has(key)) by.set(key, []); by.get(key).push(h);
  }
  let groups = [];
  for (const list of by.values()) { list.sort((a, b) => a.along - b.along); const parts = Math.ceil(list.length / MOST), size = Math.ceil(list.length / parts); for (let i = 0; i < parts; i++) groups.push({ streets: [list[0].street], part: parts > 1 ? [i + 1, parts] : null, tier: list[0].tier, houses: list.slice(i * size, (i + 1) * size) }); }
  for (;;) {
    const small = groups.filter((g) => g.houses.length < FEW && !g.alone).sort((a, b) => a.houses.length - b.houses.length)[0]; if (!small) break;
    const at = mid(small.houses), near = groups.filter((g) => g !== small && g.tier === small.tier && !g.part && g.houses.length + small.houses.length <= MOST && gap(mid(g.houses), at) < 350).sort((a, b) => gap(mid(a.houses), at) - gap(mid(b.houses), at))[0];
    if (!near) { small.alone = true; continue; }
    const [big, less] = near.houses.length >= small.houses.length ? [near, small] : [small, near]; big.streets = [...new Set([...big.streets, ...less.streets])]; big.houses.push(...less.houses); groups = groups.filter((g) => g !== less);
  }
  return groups;
}
const title = (g) => { const [a, b, ...more] = g.streets; return a + (b ? ', ' + b : '') + (more.length ? ' и ещё ' + more.length + (more.length === 1 ? ' улица' : more.length < 5 ? ' улицы' : ' улиц') + ' рядом' : '') + (g.part ? ` · часть ${g.part[0]} из ${g.part[1]}` : ''); };

if (process.argv[1]?.endsWith('houseTickets.mjs')) {
  const write = process.argv.includes('--write'); let release;
  try {
    let rows = await readTickets(); const taken = new Set(rows.flatMap((t) => t.houses ?? [])), all = housesToday(), free = all.filter((h) => h.no !== undefined && !taken.has(h.no)), held = all.filter((h) => taken.has(h.no)).map((h) => h.at);
    console.log(`домов в срезе 2026: ${all.length}, без номера ${all.filter((h) => h.no === undefined).length}, без тикета ${free.length}`);
    if (free.length) {
      const groups = grouped(free, held), TIER = [['Обход домов центра', 'high'], ['Обход домов · ближние районы · 2026 · после центра', 'medium'], ['Обход домов · окраины · 2026 · последними', 'low']], before = existsSync('sites/coimbra-timeline/dossiers/today/republica/survey.tsv') ? new Set(readFileSync('sites/coimbra-timeline/dossiers/today/republica/survey.tsv', 'utf8').split('\n').map((l) => +l.split('\t')[0]).filter(Boolean)) : new Set();
      if (write) { // the sums are done: only the writing holds the board
        release = await lock('all', 20000); if (!release) throw new Error('The board is busy, try again.');
        rows = await readTickets(); const now = new Set(rows.flatMap((t) => t.houses ?? [])); if (free.some((h) => now.has(h.no))) throw new Error('Another chat has just made tickets for these houses, run it again.');
      }
      let next = 1 + Math.max(...rows.map((t) => t.id)); const now = new Date().toISOString(), add = (row) => ({ id: next++, priority: 'medium', type: 'feature', state: 0, owner: '', phase: 'check', ...row });
      for (const [tier, [name, priority]] of TIER.entries()) {
        const ahead = process.argv.find((a) => a.startsWith('--first='))?.slice(8), list = groups.filter((g) => g.tier === tier).sort((a, b) => b.streets.includes(ahead) - a.streets.includes(ahead) || Math.min(...a.houses.map((h) => h.far)) - Math.min(...b.houses.map((h) => h.far)));
        console.log(`${name}: тикетов ${list.length}, домов ${list.reduce((s, g) => s + g.houses.length, 0)}`); if (!list.length) continue;
        let parent = rows.find((t) => t.title.startsWith(name) && !t.houses); const made = [];
        if (!parent) made.push(parent = add({ title: name, priority, note: 'Общий тикет для улиц. Бери подзадачи, а не его. ' + (tier === 2 ? 'Окраины идут последними: сначала закрой центр и ближние районы.' : 'Начинай после пропущенных улиц центра.') }));
        for (const g of list) { const known = g.houses.filter((h) => before.has(h.no)).length; made.push(add({ title: title(g), priority, parent: parent.id, houses: g.houses.map((h) => h.no), note: `Первый обход: ${g.houses.length} домов, порядок вдоль улицы. Начни с npm run -s house -- НОМЕР, там расхождения с LiDAR и ортофото. Улица взята как ближайшая с именем, у угловых домов проверь.` + (known ? ` Уже правили без тикета: ${known}, см. dossiers/today/republica.` : ''), comments: [{ author: 'Claude · ревьюер Коимбры', date: now, text: 'Завёл по решению владельца: тикет нужен каждому дому. В первый список обхода эти дома не попали.' }] })); }
        if (process.argv.includes('--show')) for (const t of made) console.log(' ', t.id, t.priority, (t.houses?.length ?? '—') + '', t.title);
        if (write) for (const t of made) await writeTicket(t);
      }
    }
  } finally { await release?.(); }
}
