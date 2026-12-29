// The houses of the historic centre that are still to be looked at, street by street, and how far the work is.
//   node --no-warnings --experimental-strip-types sites/coimbra-timeline/next/codex-centre/list.mjs           writes houses.json, prints the progress
//   node --no-warnings --experimental-strip-types sites/coimbra-timeline/next/codex-centre/list.mjs --check   checks seen/*.json, writes nothing
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { readOutlines } from '../../../../scripts/town/outlines.mjs';
import { clearedSite, readSeen } from '../../../../scripts/town/seen.mjs';

const HERE = new URL('./', import.meta.url), DATA = new URL('../../../../data/', import.meta.url), json = (url) => JSON.parse(readFileSync(url, 'utf8'));
/** Quarters of outlines.mjs that make up the historic centre. */
const CORE = new Set(['baixa', 'erva', 'sofia', 'hill', 'montarroio', 'riverside', 'estrela', 'alta', 'santaclara']);
/** Streets of old Santa Clara over the bridge, taken whole: the quarter in outlines.mjs leaves out some of their houses. */
const WEST = new Set(['Calçada de Santa Isabel', 'Rua Carlos Alberto Pinto de Abreu', 'Rua de Baixo', 'Travessa da Rua de Baixo', 'Estrada das Lágrimas', 'Avenida João das Regras', 'Rua das Parreiras', 'Largo da Senhora da Esperança', 'Rua da Feitoria dos Linhos', 'Travessa de Santa Isabel', 'Beco dos Martas', 'Avenida da Guarda Inglesa', 'Avenida Inês de Castro', 'Avenida de Conímbriga']);
const overTheBridge = ([x, z]) => x > -1150 && x < -380 && z > 250 && z < 1050;
/** Streets the session "Временная шкала Коимбры" has begun: it goes on with them itself. */
const LEAD = new Set(['Couraça de Lisboa', 'Couraça da Estrela', 'Rua Joaquim António de Aguiar', 'Rua Fernandes Tomás', 'Rua de Quebra-Costas', 'Largo da Sé Velha', 'Rua de Sobre Ribas', 'Rua Ferreira Borges', 'Rua Visconde da Luz', 'Largo da Portagem', 'Avenida Emídio Navarro']);
const near = ([x, z], line) => { let best = Infinity; for (let k = 1; k < line.length; k++) { const [p, q] = [line[k - 1], line[k]], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); best = Math.min(best, Math.hypot(p[0] + dx * t - x, p[1] + dz * t - z)); } return best; };

const outlines = readOutlines(), files = readdirSync(new URL('seen/', HERE)).filter((f) => f.endsWith('.json')), mine = [], wrong = [];
for (const file of files) {
  let rows = []; try { rows = json(new URL(`seen/${file}`, HERE)); if (!Array.isArray(rows)) throw new Error('not a list'); } catch (e) { wrong.push(`${file}: ${e.message}`); continue; }
  for (const h of rows) {
    const o = outlines[h.no], say = (what) => wrong.push(`${file}, ${h.no}: ${what}`);
    if (!o) { say('no such house'); continue; }
    if (!Array.isArray(h.at) || Math.hypot(o.m[0] - h.at[0], o.m[1] - h.at[1]) > 6) say('"at" is not its place');
    if (!/^20\d\d(-\d\d)?$/.test(h.seen ?? '')) say('"seen" must be the date of the picture, 2024-06');
    if (!h.street) say('no street');
    const { up, down } = h.floors ?? {}; if (!h.skip && !up && !down) say('no floors and no "skip"');
    for (const n of [up, down]) if (n !== undefined && !(Number.isInteger(n) && n > 0 && n < 13)) say(`floors ${n}`);
    if (h.front?.up && !/^[wslpmer]+$/.test(h.front.up)) say(`front.up ${h.front.up}`);
    if (h.front?.bays !== undefined && !(Number.isInteger(h.front.bays) && h.front.bays > 0 && h.front.bays < 40)) say(`front.bays ${h.front.bays}`);
    if (h.cleared && (!clearedSite(h) || !o.m.every((v,i)=>Math.round(v*10)/10===h.at?.[i]))) say('check cleared site');
    if (mine.some((m) => m.no === h.no)) say('twice'); mine.push(h);
  }
}
const streets = json(new URL('streets.json', DATA)).filter((s) => (s.from ?? -Infinity) <= 2026 && 2026 < (s.to ?? Infinity)), names = new Map();
for (const s of json(new URL('street-names.json', DATA)).streets) if (s.now) for (const id of s.lines) names.set(id, s.now);
const lead = new Set(readSeen().map((h) => h.no)), codex = new Set(mine.filter((h) => !h.skip || clearedSite(h)).map((h) => h.no)), skipped = new Set(mine.filter((h) => h.skip && !clearedSite(h)).map((h) => h.no)), sofia = streets.filter((s) => names.get(s.id) === 'Rua da Sofia'), by = {};
// Some individually drawn street walls have a dated inspection but no
// ordinary front record. A visit counts for coverage only. Version checks
// and the decision about a match are still made separately in the audit.
const visits=readFileSync(new URL('seen/visits.jsonl', HERE),'utf8').split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));
for (const v of new Map(visits.map(v=>[v.no,v])).values()) {
  if (lead.has(v.no) || codex.has(v.no) || skipped.has(v.no)) continue;
  if (!v.checked || !v.seen || !v.evidence || !v.view || !v.version || !v.modelVisit ||
      !['adjusted','match','partial'].includes(v.face)) continue;
  if (outlines[v.no]?.m.every((x,i)=>Math.round(x*10)/10===v.at?.[i])) codex.add(v.no);
}
outlines.forEach((o, no) => {
  const west = overTheBridge(o.m); if (!CORE.has(o.zone) && !west && !sofia.some((s) => near(o.m, s.line) < 30)) return;
  let street = '?', least = Infinity; for (const s of streets) if (names.has(s.id)) { const d = near(o.m, s.line) - (s.width ?? 4) / 2; if (d < least) { least = d; street = names.get(s.id); } }
  if (west && !CORE.has(o.zone) && !WEST.has(street)) return;
  (by[street] ??= []).push({ no, ...(west ? { part: 'santa clara' } : {}), at: o.m.map((v) => Math.round(v * 10) / 10), lat: +(40.2091 - o.m[1] / 111319.5).toFixed(6), lng: +(-8.4257 + o.m[0] / 85020).toFixed(6), floors: o.floors, sure: o.sure, m2: Math.round(o.size), state: lead.has(no) ? 'seen' : codex.has(no) ? 'codex' : skipped.has(no) ? 'skip' : 'todo' });
});
const all = Object.values(by).flat(), count = (list, state) => list.filter((h) => h.state === state).length, order = Object.entries(by).map(([street, houses]) => ({ street, who: LEAD.has(street) ? 'lead' : 'codex', houses })).sort((a, b) => a.who.localeCompare(b.who) || b.houses.length - a.houses.length);
if (!process.argv.includes('--check')) writeFileSync(new URL('houses.json', HERE), `[\n${order.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
console.log(`centre: ${all.length} houses in ${order.length} streets; seen by the lead ${count(all, 'seen')}, by codex ${count(all, 'codex')}, no view ${count(all, 'skip')}, to do ${count(all, 'todo')}`);
for (const who of ['codex', 'lead']) { const part = order.filter((s) => s.who === who), h = part.flatMap((s) => s.houses); console.log(`${who}: ${part.length} streets, ${h.length} houses, to do ${count(h, 'todo')}`); }
for (const s of order) if (s.who === 'codex' && count(s.houses, 'codex')) console.log(`  ${s.street}: ${s.houses.length - count(s.houses, 'todo')} of ${s.houses.length}`);
if (wrong.length) { console.log(`wrong: ${wrong.length}\n  ${wrong.slice(0, 40).join('\n  ')}`); process.exitCode = 1; } else console.log('rows: nothing wrong');
const left = all.filter((h) => h.part); console.log(`of these Santa Clara: ${left.length} houses, to do ${count(left, 'todo')}`);
