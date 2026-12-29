// The houses of the wing to the east and south (lib/reach.ts), off OpenStreetMap's own ways and not the map tiles: a tile cuts a house on its edge in two,
// here every house is whole. What the map says of each comes with it.
//   node --no-warnings --experimental-strip-types sites/coimbra-timeline/data-in/wing-outlines.mjs [out.json]      (first: wing-fetch-osm.py)      ->   wing-osm.json
// { note, houses: [{ way, at, size, floors | null, kind, name, street, year, edited, ring, parts?: [{ way, floors | null, size, kind, ring }] }] }: rings in metres from the forum, the same way round as in data/outlines.json.gz.
// Left out: what is in data/outlines.json.gz already (more than a quarter of either on the other), what is under 12 m2, and what lies for more than half of it inside a larger house (it gives that one its floors, and is kept as its part: wing-apply.mjs).
// wing-dates.json `out`: what the map still holds though it is gone, or never was a house; `cut`: one outline that is two houses of two ages.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inReach } from '../../../lib/reach.ts';
import { fromLngLat } from '../../../scripts/town/ground.mjs';
import { area, inside, middle, plain, readOutlines } from '../../../scripts/town/outlines.mjs';

const FROM = fileURLToPath(new URL('../library/step5-osm-2026-12-26/', import.meta.url)), LEAST = 12, /** the houses of the round town, which the wing's come after */ OLD = 8491;
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:]+)="([^"]*)"/g)].map((m) => [m[1], m[2].replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')]));
const nodes = new Map(), ways = new Map(), relations = new Map();
for (const file of readdirSync(FROM).filter((n) => n.endsWith('.xml'))) {
  let on = null;
  for (const line of readFileSync(FROM + file, 'utf8').split('\n')) {
    const m = /^\s*<(\/?)(\w+)/.exec(line); if (!m || m[1]) continue; const a = attrs(line);
    if (m[2] === 'node') { nodes.set(a.id, [+a.lon, +a.lat]); on = { tags: {} }; }
    else if (m[2] === 'way') ways.set(a.id, on = { id: `way/${a.id}`, nodes: [], tags: {}, edited: a.timestamp?.slice(0, 10) });
    else if (m[2] === 'relation') relations.set(a.id, on = { id: `relation/${a.id}`, members: [], tags: {}, edited: a.timestamp?.slice(0, 10) });
    else if (m[2] === 'nd') on.nodes.push(a.ref); else if (m[2] === 'member') on.members.push(a); else if (m[2] === 'tag' && on) on.tags[a.k] = a.v;
  }
}
/** The ways of a relation's outer edge, joined end to end. */
function rings(list) {
  const left = list.map((w) => [...w.nodes]), out = [];
  while (left.length) {
    let r = left.shift(); for (let more = true; more && r[0] !== r.at(-1);) { more = false; for (const [i, w] of left.entries()) { const add = w[0] === r.at(-1) ? w.slice(1) : w.at(-1) === r.at(-1) ? [...w].reverse().slice(1) : null; if (add) { r = [...r, ...add]; left.splice(i, 1); more = true; break; } } }
    if (r.length > 3) out.push(r);
  }
  return out;
}
const number = (v) => { const n = parseFloat(String(v ?? '').split(';')[0].replace(',', '.')); return Number.isFinite(n) ? n : null; };
const levelsOf = (t) => { const l = number(t['building:levels']), h = number(t.height); return l !== null && l >= 1 ? Math.round(l) : h ? Math.max(1, Math.round((h - 1.5) / 3)) : null; };
const kindOf = (t) => { const b = t.building ?? t['building:part']; return b !== 'yes' ? b : ['amenity', 'shop', 'tourism', 'office', 'leisure', 'historic', 'healthcare', 'man_made'].flatMap((k) => t[k] ? [`${k}:${t[k]}`] : [])[0] ?? 'yes'; };
let all = []; const members = new Set(); let whole = 0;
const put = (it, refs) => {
  const pts = refs.map((n) => nodes.get(n)); if (pts.some((p) => !p)) { whole++; return; }
  const r = plain(pts.slice(0, -1).map(fromLngLat)); if (r.length < 3) return; const a = area(r), m = middle(r); if (Math.abs(a) < LEAST || !inReach(...m)) return;
  all.push({ way: it.id, m, size: Math.abs(a), floors: levelsOf(it.tags), part: !it.tags.building, kind: kindOf(it.tags), name: it.tags.name ?? null, street: [it.tags['addr:street'], it.tags['addr:housenumber']].filter(Boolean).join(' ') || null, year: it.tags.start_date ?? null, edited: it.edited, ring: a > 0 ? r.reverse() : r });
};
const no = (t) => !(t.building || t['building:part']) || t.building === 'no' || /demolished|collapsed/.test(t.building ?? '') || t.location === 'underground';
for (const it of relations.values()) if (!no(it.tags)) { const own = it.members.filter((m) => m.type === 'way' && m.role !== 'inner' && m.role !== 'part').map((m) => (members.add(m.ref), ways.get(m.ref))).filter(Boolean); for (const r of rings(own)) put(it, r); }
// (a relation of several houses: each has a name of its own, the largest the plain one)
{ const n = new Map(); for (const h of [...all].sort((p, q) => q.size - p.size)) { const k = (n.get(h.way) ?? 0) + 1; n.set(h.way, k); if (k > 1) h.way += `#${k}`; } }
for (const [id, it] of ways) if (!no(it.tags) && !(members.has(id) && [...relations.values()].some((r) => !no(r.tags) && r.members.some((m) => m.ref === id && m.role !== 'part')))) put(it, it.nodes);
console.log('buildings and parts in reach', all.length, 'with a corner missing', whole);
// what is inside a larger one goes and gives it its floors (as in outlines.mjs)
all.sort((p, q) => p.part - q.part || q.size - p.size);
const cell = 40, cells = new Map(), kept = [], boxOf = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const spread = (map, h, r) => { const b = boxOf(r); for (let i = Math.floor(b[0] / cell); i <= Math.floor(b[2] / cell); i++) for (let j = Math.floor(b[1] / cell); j <= Math.floor(b[3] / cell); j++) { const k = `${i}/${j}`; map.has(k) ? map.get(k).push(h) : map.set(k, [h]); } }, at = (map, x, z) => map.get(`${Math.floor(x / cell)}/${Math.floor(z / cell)}`) ?? [];
/** how much of a ring lies in another: the middle of a bent house can lie in the house it is bent round */
const share = (r, q) => { const b = boxOf(r), s = Math.max(0.3, Math.min(b[2] - b[0], b[3] - b[1]) / 24); let n = 0, on = 0; for (let x = b[0] + s / 2; x < b[2]; x += s) for (let z = b[1] + s / 2; z < b[3]; z += s) if (inside(r, x, z)) { n++; if (inside(q, x, z)) on++; } return n ? on / n : 1; };
let absorbed = 0, loose = 0; const round = (r) => r.map((p) => p.map((v) => Math.round(v * 10) / 10));
for (const h of all) {
  const w = at(cells, ...h.m).find((o) => inside(o.ring, ...h.m) && (h.part || h.kind === 'roof' || share(h.ring, o.ring) > 0.5)); // (a canopy along a wall is no house)
  if (w) { absorbed++; if (h.size > 40 && h.kind !== 'roof') (w.parts ??= []).push({ way: h.way, floors: h.floors, size: Math.round(h.size), kind: h.kind, ring: round(h.ring) }); if (h.floors && h.size > w.size * 0.25) w.floors = Math.max(w.floors ?? 0, h.floors); continue; }
  if (h.part) { loose++; continue; } // (a part whose whole we have not: its house is out of reach)
  kept.push(h); spread(cells, h, h.ring);
}
// what the file has already: how much of the one lies on the other
const old = new Map(), given = readOutlines().map((o, no) => ({ ...o, no })).slice(0, OLD); for (const o of given) spread(old, o, o.ring);
const cover = (h) => { const b = boxOf(h.ring), step = Math.max(0.7, Math.sqrt((b[2] - b[0]) * (b[3] - b[1]) / 300)), on = new Map(); let n = 0; for (let x = b[0] + step / 2; x < b[2]; x += step) for (let z = b[1] + step / 2; z < b[3]; z += step) if (inside(h.ring, x, z)) { n++; const o = at(old, x, z).find((q) => inside(q.ring, x, z)); if (o) on.set(o, (on.get(o) ?? 0) + 1); } const sum = [...on.values()].reduce((s, v) => s + v, 0); return { own: n ? sum / n : 0, theirs: Math.max(0, ...[...on].map(([o, v]) => v * step * step / o.size)), nos: [...on.keys()].map((o) => o.no) }; };
const fresh = [], half = [], circle = [], { out, cut } = JSON.parse(readFileSync(new URL('wing-dates.json', import.meta.url), 'utf8')); // (out: gone, or never a house, seen on the photos)
for (const h of kept) { if (out[h.way]) continue; const c = cover(h); if (c.own > 0.25 || c.theirs > 0.5) { if (Math.hypot(...h.m) > 1690 && c.own < 0.8) half.push([h.way, h.m.map(Math.round), Math.round(h.size), +c.own.toFixed(2), c.nos]); if (!(c.own < 0.05 && Math.hypot(...h.m) > 1700)) continue; }
  // (what the map has within the old limit and the file has not was taken out by hand or is a shed of 12 m2: outlines-changes.json, remove)
  if (Math.hypot(...h.m) <= 1700) { circle.push(h); continue; } fresh.push(h); }
const ringFrom = (r, from, to) => { const [a, b] = [from, to].map((c) => r.findIndex((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 0.2)); if (a < 0 || b < 0) throw new Error(`no such corner: ${from} ${to}`); const turn = [...r.slice(a), ...r.slice(0, a)], n = (b - a + r.length) % r.length; return [turn.slice(0, n + 1), [...turn.slice(n), turn[0]]]; };
const set = (o, r) => Object.assign(o, { ring: r, m: middle(r), size: Math.abs(area(r)) });
for (const h of [...fresh]) for (const [i, pair] of (cut[h.way] ?? []).entries()) { const [one, rest] = ringFrom(h.ring, ...pair), [own, new_] = i ? [rest, one] : [one, rest]; fresh.push(set({ ...h, way: `${h.way}/new${i ? i + 1 : ''}` }, new_)); set(h, own); }
// the numbers given before stay: who is in wing-osm.json keeps the place it has there, and a new one takes a place left empty or comes after the last
const FILE = fileURLToPath(new URL('wing-osm.json', import.meta.url)), was = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')).houses.map((h, i, l) => h.way.includes('#') ? h.way : ((k) => k > 1 ? `${h.way}#${k}` : h.way)(l.slice(0, i + 1).filter((o) => o.way === h.way).length)) : [], by = new Map(fresh.map((h) => [h.way, h])), had = new Set(was), more = fresh.filter((h) => !had.has(h.way));
const placed = was.map((w) => by.get(w) ?? more.shift() ?? null); placed.push(...more);
for (let i; (i = placed.indexOf(null)) >= 0;) { const last = placed.pop(); if (last && i < placed.length) placed[i] = last; else if (last) placed.push(last); } fresh.length = 0; fresh.push(...placed); // (or the last of the list moves into it)
const near = circle;
console.log('whole houses', kept.length, '| inside others', absorbed, '| parts alone', loose, '| new, for the file', fresh.length, '| within 1700 m, left out', near.length, '\nhalf on a house of the file', JSON.stringify(half));
writeFileSync(process.argv[2] ?? FILE, JSON.stringify({ note: 'OpenStreetMap contributors, ODbL, 26.12.2026; wing-outlines.mjs', houses: fresh.map((h) => ({ way: h.way, at: h.m.map((v) => Math.round(v * 10) / 10), size: Math.round(h.size), floors: h.floors, kind: h.kind, name: h.name, street: h.street, year: h.year, edited: h.edited, ring: round(h.ring), ...(h.parts && { parts: h.parts }) })) }));
for (const h of near) console.log(' within', h.way, h.m.map(Math.round).join(','), Math.round(h.size), h.kind, h.name ?? '', h.edited);
