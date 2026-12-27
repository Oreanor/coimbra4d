// The streets of the town of today out to the edge of lib/reach.ts, and the old roads of its wing: rows for the END of data/streets.json.
//   node --experimental-strip-types scripts/town/trace/wing.mjs [--dry] [--to=file]
// data/streets.json has been mended by hand since streets.mjs made it: every row that is not this script's own stays there byte for byte, and what
// those rows have already is not laid twice. Its own rows (their ids are kept in wing-made.json) are taken out and put anew.
// Today's lines and widths: wing.json (OpenStreetMap, wing-osm.mjs); the old roads: wingOld.mjs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { inReach, keptIn } from '../../../lib/reach.ts';
import { pathOf } from '../../../lib/town/walls.ts';
import { readOutlines } from '../outlines.mjs';
import { OLD, BY_HAND, BRIDGES, SKIP, WIDE, CORE, LAND, JOIN } from './wingOld.mjs';

const here = (f) => new URL(f, import.meta.url), DATA = here('../../../data/streets.json'), TO = process.argv.find((a) => a.startsWith('--to='))?.slice(5) ?? DATA;
const text = readFileSync(DATA, 'utf8'), made = new Set(existsSync(here('wing-made.json')) ? JSON.parse(readFileSync(here('wing-made.json'), 'utf8')) : []);
const rows = text.trim().split('\n').slice(1, -1).map((l) => l.replace(/,\s*$/, '')), kept = rows.filter((l) => !made.has(JSON.parse(l).id)), streets = kept.map((l) => JSON.parse(l));
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), one = (v) => Math.round(v * 10) / 10, long = (l) => l.reduce((s, p, i) => s + (i ? far(p, l[i - 1]) : 0), 0);
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ª|º/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ── what a way is ────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** m of roadway by the class of the road, for one lane, and lanes where the map does not say; which have no pavements. */
const CLASS = { trunk: [3.6, 2], trunk_link: [4, 1], primary: [3.4, 2], primary_link: [3.8, 1], secondary: [3.3, 2], secondary_link: [3.8, 1], tertiary: [3.2, 2], tertiary_link: [3.8, 1], residential: [3, 2], living_street: [2.8, 2], unclassified: [3, 2], service: [2.3, 2], busway: [3.5, 2] };
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
/** The breadth a row must have for a roadway of so many metres: lib/town/paving.ts lays 0.19 of it, 1.1 to 3.4 m, on each side as pavement. */
const broad = (road) => { for (const w of [road + 2.2, road / 0.62, road + 6.8]) { const side = Math.min(3.4, Math.max(1.1, w * 0.19)); if (Math.abs(w - 2 * side - road) < 0.05) return w; } return road / 0.62; };
/** m: an underpass no longer than this is drawn on the land as a crossing, so that the road has no hole in it; a longer tunnel is not drawn, nor one under a roundabout (SKIP) */
const UNDER = 65;
function sortOf({ id, tags, line }) {
  const h = tags.highway; if (SKIP.has(id) || !h || h === 'construction' || tags.area === 'yes' || tags.bridge && BRIDGES.some((b) => b.osm?.includes(id) || b.of?.includes(id))) return null;
  const run = line.reduce((s, _, i) => s + (i > 1 && i % 2 ? Math.hypot(line[i] - line[i - 2], line[i - 1] - line[i - 3]) : 0), 0), under = run <= UNDER && /trunk|secondary|tertiary|residential/.test(h);
  if (tags.tunnel === 'yes' && h !== 'primary' && !under || tags.bridge && !LAND.has(id) && /trunk|primary|secondary|tertiary/.test(h)) return null; // (bridges are by hand, wingOld.mjs)
  const one = tags.oneway === 'yes' || /roundabout|circular/.test(tags.junction ?? ''), ring = /roundabout|circular/.test(tags.junction ?? '');
  if (h === 'steps') return tags.name || num(tags.step_count) >= 25 ? { kind: 'steps', group: 'steps', road: 0, width: num(tags.width) || 2.6, walk: true } : null;
  if (h === 'pedestrian') return { kind: 'lane', group: 'walk', width: num(tags.width) || 5, walk: true };
  if (/^(footway|path|cycleway)$/.test(h)) return tags.bridge ? null : tags.name ? { kind: 'lane', group: 'walk', width: num(tags.width) || 2.6, walk: true } : h === 'cycleway' ? null : { kind: 'lane', group: 'foot', width: num(tags.width) || 2.4 };
  if (h === 'track') return tags.name ? { kind: 'lane', group: 'track', width: 3.5 } : null;
  if (h === 'service' && tags.name) return { kind: 'road', group: 'named', one, ring, width: tags.service === 'driveway' ? 4 : 5 };
  if (h === 'service' && tags.service === 'driveway') return { kind: 'road', group: 'drive', width: 3.5 };
  if (h === 'busway') return null; // (by hand, wingOld.mjs)
  if (!CLASS[h]) return null;
  const [lane, usual] = CLASS[h], lanes = num(tags.lanes) || (one ? (usual > 1 && !/residential|living|service|unclass/.test(h) ? 2 : 1) : usual), least = one && lanes === 1 ? 4 : 0;
  const parked = ['both', 'left', 'right'].reduce((s, k) => s + (/lane|street_side/.test(tags[`parking:${k}`] ?? '') ? (k === 'both' ? 4 : 2) : 0), 0), road = Math.max(least, num(tags.width) || lanes * lane) + (ring && lanes < 2 ? 1.5 : 0) + parked;
  if (h === 'service') return { kind: 'road', group: 'service', one, ring, width: Math.max(3.5, Math.min(5.2, road)) };
  const main = /trunk|primary|secondary|tertiary/.test(h);
  return { kind: /trunk/.test(h) || /^Estrada|^Circular|^Via /.test(tags.name ?? '') ? 'road' : 'street', group: main ? h.replace('_link', '') : 'street', link: /_link/.test(h), one, ring, width: broad(road) };
}

// ── from node to node ────────────────────────────────────────────────────────────────────────────────────────────────────────
const { ways } = JSON.parse(readFileSync(here('wing.json'), 'utf8')), use = new Map(), taken = [];
for (const w of ways) { const sort = sortOf(w); if (!sort) continue; w.points = []; for (let i = 0; i < w.line.length; i += 2) w.points.push([w.line[i], w.line[i + 1]]); w.sort = sort; taken.push(w); w.nodes.forEach((n, i) => use.set(n, (use.get(n) ?? 0) + (i && i < w.nodes.length - 1 ? 2 : 1))); }
/** how near the edge of the town a great road is still drawn, m: it goes on out of sight */
const ON = 330, near = ([x, z], big) => { if (inReach(x, z)) return true; if (!big) return false; const [a, b] = keptIn(x, z); return Math.hypot(a - x, b - z) < ON; };
const pieces = [];
for (const w of taken) {
  const { sort, nodes, points, tags } = w; let from = 0;
  for (let i = 1; i < nodes.length; i++) if (i === nodes.length - 1 || use.get(nodes[i]) > 2) {
    const line = points.slice(from, i + 1), big = /^(trunk|primary|secondary|tertiary)$/.test(sort.group);
    if (line.some((p) => near(p, big))) pieces.push({ name: tags.name ?? '', osm: w.id, sort, ends: [nodes[from], nodes[i]], line }); from = i;
  }
}
const byKey = new Map();
for (const p of pieces) { const k = [p.name || p.sort.group, p.sort.kind, p.sort.group, !!p.sort.one, !!p.sort.ring, !!p.sort.link].join('|'); byKey.set(k, [...(byKey.get(k) ?? []), p]); }
/** Joins pieces that meet at a node, the straightest way on first. */
function joined(list) {
  const left = list.slice().sort((a, b) => long(b.line) - long(a.line)), out = [];
  while (left.length) {
    const it = left.shift(), chain = { ...it, line: [...it.line], ends: [...it.ends], parts: [[it.sort.width, long(it.line)]] };
    for (let again = true; again && chain.ends[0] !== chain.ends[1];) {
      again = false; let best = null;
      for (const [i, l] of left.entries()) for (const end of [0, 1]) for (const turned of [0, 1]) {
        if (l.ends[turned] !== chain.ends[end]) continue;
        const own = end ? [chain.line.at(-2), chain.line.at(-1)] : [chain.line[1], chain.line[0]], next = turned ? [l.line.at(-1), l.line.at(-2)] : [l.line[0], l.line[1]];
        const a = [own[1][0] - own[0][0], own[1][1] - own[0][1]], b = [next[1][0] - next[0][0], next[1][1] - next[0][1]], straight = (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
        if (straight < (it.sort.ring ? -0.6 : 0.2)) continue; if (!best || straight > best.straight) best = { i, end, turned, straight };
      }
      if (best) { const [l] = left.splice(best.i, 1), line = best.turned ? [...l.line].reverse() : l.line, other = l.ends[1 - best.turned]; if (best.end) { chain.line.push(...line.slice(1)); chain.ends[1] = other; } else { chain.line.unshift(...[...line].reverse().slice(0, -1)); chain.ends[0] = other; } chain.parts.push([l.sort.width, long(l.line)]); again = true; }
    }
    out.push(chain);
  }
  return out;
}
/** Douglas and Peucker. */
function plain(l, off) {
  if (l.length < 3) return l; const a = l[0], b = l.at(-1), w = far(a, b); let at = 0, most = 0;
  for (let i = 1; i + 1 < l.length; i++) { const p = l[i], d = w < 1e-6 ? far(p, a) : Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / w; if (d > most) { most = d; at = i; } }
  return most < off ? [a, b] : [...plain(l.slice(0, at + 1), off).slice(0, -1), ...plain(l.slice(at), off)];
}

// ── lines of the rows by hand (wingOld.mjs) ──────────────────────────────────────────────────────────────────────────────────
const byId = new Map(ways.map((w) => [w.id, w])), pointsOf = (w) => w.points ?? w.nodes.map((_, i) => [w.line[2 * i], w.line[2 * i + 1]]), NET = new Map(), SPOT = new Map();
{ const COST = { footway: 1.25, path: 1.25, steps: 1.5, service: 1.2, trunk: 1.6, trunk_link: 1.6, cycleway: 2, track: 1.1 };
  for (const w of ways) { const h = w.tags.highway; if (!h || h === 'busway' || h === 'construction') continue; const l = pointsOf(w); w.nodes.forEach((n, i) => { SPOT.set(n, l[i]); if (!NET.has(n)) NET.set(n, []); if (i) { const c = far(l[i], l[i - 1]) * (COST[h] ?? 1); NET.get(n).push([w.nodes[i - 1], c]); NET.get(w.nodes[i - 1]).push([n, c]); } }); } }
// (the greatest piece of it that hangs together: a walk joined to nothing leads nowhere)
const WHOLE = (() => { let best = new Set(); const seen = new Set(); for (const n of NET.keys()) if (!seen.has(n)) { const piece = new Set([n]), next = [n]; while (next.length) for (const [m] of NET.get(next.pop())) if (!piece.has(m)) { piece.add(m); next.push(m); } for (const m of piece) seen.add(m); if (piece.size > best.size) best = piece; } return best; })();
const spotAt = (p) => { let best = null, d = 45; for (const [n, q] of SPOT) if (WHOLE.has(n)) { const e = far(p, q); if (e < d) { d = e; best = n; } } if (best === null) throw new Error(`no way of the map near ${p}`); return best; };
/** The shortest course over the map's ways from place to place. */
function course(via) {
  const line = []; for (let i = 1; i < via.length; i++) {
    const [a, b] = [spotAt(via[i - 1]), spotAt(via[i])], cost = new Map([[a, 0]]), from = new Map(), queue = new Map([[a, 0]]); if (a === b) continue;
    while (queue.size) { let n = null, c = Infinity; for (const [m, d] of queue) if (d < c) { c = d; n = m; } queue.delete(n); if (n === b) break; for (const [m, d] of NET.get(n)) if (c + d < (cost.get(m) ?? Infinity)) { cost.set(m, c + d); from.set(m, n); queue.set(m, c + d); } }
    if (!from.has(b)) throw new Error(`no course from ${via[i - 1]} to ${via[i]}`); const back = [b]; while (back.at(-1) !== a) back.push(from.get(back.at(-1))); line.push(...back.reverse().map((n) => SPOT.get(n)).slice(line.length ? 1 : 0));
  } return line;
}
/** `osm`: ways of the map one after another, a minus turns one round; `legs`: courses ({ via }) and lines as they are ({ line }). */
const RINGS = new Set(ways.filter((w) => /roundabout|circular/.test(w.tags.junction ?? '')).flatMap(pointsOf).map((p) => p.join()));
function drawn({ osm, legs, line }) {
  let l = line ?? []; if (osm) l = osm.flatMap((id, i) => { const p = pointsOf(byId.get(Math.abs(id)) ?? (() => { throw new Error(`no way ${id}`); })()), q = id < 0 ? [...p].reverse() : p; return i ? q.slice(1) : q; });
  if (legs) l = legs.flatMap((g) => g.line ?? course(g.via)); if (legs) { // a place beside the way: there and back again is no part of it, nor is the ring of a roundabout of today
    const go = []; for (const p of l) { let i = go.length - 1, run = 0; while (i >= 0 && run < 160) { if (far(go[i], p) < 0.5) break; if (i) run += far(go[i], go[i - 1]); i--; } if (i >= 0 && run < 160 && i < go.length - 1) go.length = i; else if (i >= 0 && run < 160) continue; if (!RINGS.has(p.join())) go.push(p); } l = go;
  }
  const some = l.filter((p, i, all) => !i || far(p, all[i - 1]) > 0.4); return line ? some : plain(some, 0.4);
}
const hand = [...OLD.flatMap(({ spans, ...way }) => spans.map(([from, to, trust, kind, width, source]) => ({ ...way, id: `${way.id}-${from}`, from, to, trust, kind, width, source }))), ...BY_HAND, ...BRIDGES].map((s) => ({ ...s, line: drawn(s) }));
/** An old road begins and ends where it leaves another one of the same years, not somewhere along it. */
for (const [i, s] of hand.entries()) if (s.to !== undefined) {
  const others = [...streets, ...hand.slice(0, i)].filter((o) => o.kind !== 'square' && o.from < s.to && (o.to === undefined || o.to > s.from)).map((o) => pathOf(o.line));
  for (let turn = 0; turn < 2; turn++) { const p = pathOf(s.line); let cut = 0, at = null;
    for (let t = 1; t < p.length; t += 1.5) { const q = p.spot(t); let on = null; for (const o of others) { const n = o.nearest([q.x, q.z]); if (n.away > 3.5) continue; const r = o.spot(n.s); if (Math.abs(r.tx * q.tx + r.tz * q.tz) > 0.86) { on = [r.x, r.z]; break; } } if (!on) break; cut = t; at = on; }
    if (cut > 6 && cut < p.length - 8) s.line = [at, ...p.points.filter((_, k) => p.at[k] > cut + 1)]; s.line = [...s.line].reverse(); }
}

// ── what is laid already ─────────────────────────────────────────────────────────────────────────────────────────────────────
const now = [...streets, ...hand.filter((s) => s.kind !== 'square' && !/^(viaduto-ic2|viaduto-casa|viaduto-guarda|passagem)/.test(s.id))].filter((s) => s.from <= 2026 && (s.to === undefined || s.to > 2026)), CELL = 40, grid = new Map(), inside = (r, [x, z]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const put = (s, a, b, by) => { for (let i = Math.floor((Math.min(a[0], b[0]) - by) / CELL); i <= (Math.max(a[0], b[0]) + by) / CELL; i++) for (let j = Math.floor((Math.min(a[1], b[1]) - by) / CELL); j <= (Math.max(a[1], b[1]) + by) / CELL; j++) { const k = `${i}/${j}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([s, a, b]); } };
for (const s of now) if (s.kind !== 'square') for (let i = 1; i < s.line.length; i++) put(s, s.line[i - 1], s.line[i], 14);
const squares = now.filter((s) => s.kind === 'square'), cellOf = (p) => grid.get(`${Math.floor(p[0] / CELL)}/${Math.floor(p[1] / CELL)}`) ?? [];
/** The row that lies here already and runs the same way, and the nearest place on it. */
function there(p, dir, wide) {
  let best = null;
  for (const [s, a, b] of cellOf(p)) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (l * l))), at = [a[0] + dx * t, a[1] + dz * t], d = far(p, at), most = Math.max(3.2, Math.min(5.5, (s.width + wide) / 5)); if (d < most && Math.abs(dir[0] * dx + dir[1] * dz) / l > 0.86 && (!best || d < best.d)) best = { d, at, s }; }
  return best ?? (squares.find((s) => inside(s.line, p)) ? { d: 0, at: p, s: null } : null);
}
/** What of a line is new: runs of it, each with whether its ends are cuts (then they are led to the way that lies there). */
function fresh(line, wide) {
  const marks = []; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], l = far(a, b); if (l < 0.01) continue; const n = Math.max(1, Math.ceil(l / 3)), dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let k = 0; k <= n; k++) if (k || !marks.length) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; marks.push({ p, corner: k === n, on: there(p, dir, wide), s: marks.length ? marks.at(-1).s + far(marks.at(-1).p, p) : 0 }); } }
  // a short stretch on another way (a crossing), or a short gap in one, is nothing of its own
  const runs = []; for (const [i, m] of marks.entries()) { const last = runs.at(-1); if (last && !!marks[last[0]].on === !!m.on) last[1] = i; else runs.push([i, i]); }
  const length = ([i, j]) => marks[j].s - marks[i].s; for (const r of runs) if (marks[r[0]].on && length(r) < 14) for (let i = r[0]; i <= r[1]; i++) marks[i].on = null;
  const out = []; let run = null; for (const [i, m] of marks.entries()) { if (!m.on) { if (!run) run = { i, j: i }; run.j = i; } else if (run) { out.push(run); run = null; } } if (run) out.push(run);
  return out.map(({ i, j }) => {
    const l = marks.slice(i, j + 1).filter((m, k, all) => m.corner || !k || k === all.length - 1).map((m) => m.p), a = marks[i - 1]?.on, b = marks[j + 1]?.on;
    if (a) l.unshift(a.at); if (b) l.push(b.at); return { line: l, cut: [!!a, !!b], all: i === 0 && j === marks.length - 1 };
  }).filter((r) => r.line.length > 1);
}

// ── how broad, by the houses ─────────────────────────────────────────────────────────────────────────────────────────────────
const HOUSES = readOutlines(), sides = new Map();
for (const { ring: r } of HOUSES) for (const [i, a] of r.entries()) { const b = r[(i + 1) % r.length]; if (far(a, b) < 0.3) continue; for (let u = Math.floor(Math.min(a[0], b[0]) / 30); u <= Math.floor(Math.max(a[0], b[0]) / 30); u++) for (let v = Math.floor(Math.min(a[1], b[1]) / 30); v <= Math.floor(Math.max(a[1], b[1]) / 30); v++) { const k = `${u}/${v}`; if (!sides.has(k)) sides.set(k, []); sides.get(k).push([a, b]); } }
function free(x, z, dx, dz, most = 16) {
  let best = Infinity; const seen = new Set();
  for (let t = 0; t <= most; t += 5) { const k = `${Math.floor((x + dx * t) / 30)}/${Math.floor((z + dz * t) / 30)}`; if (seen.has(k)) continue; seen.add(k); for (const [a, b] of sides.get(k) ?? []) { const ex = b[0] - a[0], ez = b[1] - a[1], q = dx * ez - dz * ex; if (Math.abs(q) < 1e-6) continue; const s = ((a[0] - x) * ez - (a[1] - z) * ex) / q, u = ((a[0] - x) * dz - (a[1] - z) * dx) / q; if (s >= 0 && s < best && u >= 0 && u <= 1) best = s; } }
  return best <= most ? best : most;
}
/** The broadest a way may be so that nine tenths of it stand clear of the houses. */
function room(line, share = 0.08) {
  const all = []; for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], w = far(a, b); if (w < 0.01) continue; const dx = (b[0] - a[0]) / w, dz = (b[1] - a[1]) / w; for (let t = Math.min(2, w / 2); t < w; t += 4) { const x = a[0] + dx * t, z = a[1] + dz * t; all.push(2 * Math.min(free(x, z, -dz, dx), free(x, z, dz, -dx))); } }
  return all.sort((a, b) => a - b)[Math.floor(all.length * share)] ?? 32;
}

/** A narrow way whose line on the map grazes a house is led by at half its breadth from the wall, if there is room on the other side. */
function clearOf(line, wide) {
  const c = pathOf(line), need = wide / 2 + 0.15, n = Math.max(1, Math.ceil(c.length / 2.5)), step = [];
  for (let i = 0; i <= n; i++) { const { x, z, tx, tz } = c.spot(c.length * i / n), [l, r] = [free(x, z, -tz, tx, 8), free(x, z, tz, -tx, 8)], by = l < need && l <= r ? -Math.min(need - l, Math.max(0, r - need)) : r < need ? Math.min(need - r, Math.max(0, l - need)) : 0; step.push({ x, z, tx, tz, by }); }
  if (step.every((p) => !p.by)) return line; const at = (i) => { let most = 0; for (const k of [-2, -1, 0, 1, 2]) { const v = (step[i + k]?.by ?? 0) * (1 - Math.abs(k) * 0.2); if (Math.abs(v) > Math.abs(most)) most = v; } return i && i < n ? most : 0; };
  return plain(step.map((p, i) => [p.x - p.tz * at(i), p.z + p.tx * at(i)]), 0.25);
}
const boxes = new Map(); for (const h of HOUSES) { const xs = h.ring.map((p) => p[0]), zs = h.ring.map((p) => p[1]); for (let i = Math.floor(Math.min(...xs) / 50); i <= Math.max(...xs) / 50; i++) for (let j = Math.floor(Math.min(...zs) / 50); j <= Math.max(...zs) / 50; j++) { const k = `${i}/${j}`; if (!boxes.has(k)) boxes.set(k, []); boxes.get(k).push(h); } }
/** A way that goes in under a house or through a passage ends at its wall and goes on behind it. */
function round(line) {
  const c = pathOf(line), n = Math.max(1, Math.ceil(c.length / 0.5)), clear = Array.from({ length: n + 1 }, (_, i) => { const { x, z } = c.spot(c.length * i / n); return !(boxes.get(`${Math.floor(x / 50)}/${Math.floor(z / 50)}`) ?? []).some((h) => inside(h.ring, [x, z])); });
  if (clear.filter((v) => !v).length < 3) return [line];
  const out = []; for (let i = 0; i <= n; i++) if (clear[i]) { let j = i; while (j < n && clear[j + 1]) j++; const [a, b] = [i ? c.length * i / n + 2 : 0, j < n ? c.length * j / n - 2 : c.length], at = (s) => { const { x, z } = c.spot(s); return [x, z]; }; if (b - a > 8) out.push([at(a), ...c.points.filter((_, k) => c.at[k] > a + 0.3 && c.at[k] < b - 0.3), at(b)]); i = j; } return out;
}
/** The likeliest year a street of today was laid out in: that of the older houses along it, not before the plan of 1934, which has not got it; none: 1955, as streets.mjs has it. */
const lots = new Map(); for (const h of HOUSES) { const k = `${Math.floor(h.m[0] / 50)}/${Math.floor(h.m[1] / 50)}`; if (!lots.has(k)) lots.set(k, []); lots.get(k).push(h); }
function laidOut(line, width) {
  const by = new Set(), all = pathOf(line), step = 12; for (let s = 0; s <= all.length; s += step) { const { x, z } = all.spot(s); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const h of lots.get(`${Math.floor(x / 50) + i}/${Math.floor(z / 50) + j}`) ?? []) if (!by.has(h) && h.size > 45 && h.ring.some((p) => far(p, [x, z]) < width / 2 + 14)) by.add(h); }
  const years = [...by].map((h) => h.built).filter((y) => y > 1934).sort((a, b) => a - b); return years.length < 3 ? null : Math.round(years[Math.floor(years.length * 0.2)] / 5) * 5;
}

// ── the rows ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const ids = new Set(streets.map((s) => s.id)), out = [], OSM = 'line: © OpenStreetMap contributors', half = (v) => Math.round(v * 2) / 2;
const idFor = (base) => { let id = base; for (let n = 2; ids.has(id); n++) id = `${base}-${n}`; ids.add(id); return id; };
const add = (row) => { out.push({ id: row.id, from: row.from, ...(row.to === undefined ? {} : { to: row.to }), trust: row.trust, source: row.source, kind: row.kind, width: row.width, line: row.line.map((p) => p.map(one)), ...(row.site ? { site: row.site } : {}) }); };
for (const s of hand) { if (ids.has(s.id)) throw new Error(`twice: ${s.id}`); ids.add(s.id); }
/** Of a house nobody comes within 32 m of: those are led to over the map's unnamed ways, by the shortest course from a way that is laid. */
const reached = new Set(), about = (line, by) => { const found = new Set(), all = pathOf(line), n = Math.ceil(by / 50); for (let s = 0; s <= all.length + 7.9; s += 8) { const { x, z } = all.spot(Math.min(s, all.length)); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const h of boxes.get(`${Math.floor(x / 50) + i}/${Math.floor(z / 50) + j}`) ?? []) if (h.size > 45 && !found.has(h) && off(h.ring, [x, z]) < by) found.add(h); } return found; };
const off = (r, p) => { let least = Infinity; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = [r[j], r[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); least = Math.min(least, Math.hypot(a[0] + dx * t - p[0], a[1] + dz * t - p[1])); } return least; };
for (const s of now) if (s.kind !== 'square' && s.line.length > 1) for (const h of about(s.line, 32)) reached.add(h);
const last = (c) => ({ service: 1, drive: 1, foot: 1 })[c.sort.group] ?? 0;
{
  const at = new Map(), roots = new Set(), side = pieces.filter(last), join = (n, p) => { if (!at.has(n)) at.set(n, []); at.get(n).push(p); }, laid = (p) => { for (const n of p.ends) roots.add(n); for (const h of about(p.line, 32)) reached.add(h); };
  for (const p of pieces) if (!last(p)) laid(p); else for (const n of p.ends) join(n, p);
  // where such a way comes to a row that was there before
  for (const p of side) p.ends.forEach((n, i) => { const e = i ? p.line.at(-1) : p.line[0]; if (cellOf(e).some(([s, a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((e[0] - a[0]) * dx + (e[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a[0] + dx * t - e[0], a[1] + dz * t - e[1]) < s.width / 2 + 0.5; })) roots.add(n); });
  const dear = { service: 1, drive: 1.15, foot: 1.7 }, use = new Set(), byPlace = new Map(); for (const p of side) for (const h of about(p.line, 26)) byPlace.set(h, [...(byPlace.get(h) ?? []), p]);
  for (const h of [...byPlace.keys()].filter((h) => h.size > 80 && inReach(...h.m) && Math.hypot(...h.m) > 1050).sort((a, b) => b.size - a.size)) {
    if (reached.has(h)) continue; const cost = new Map(), from = new Map(), queue = []; let best = null;
    for (const p of byPlace.get(h)) for (const n of p.ends) { const c = long(p.line) * dear[p.sort.group]; if (c < (cost.get(n) ?? Infinity)) { cost.set(n, c); from.set(n, p); queue.push(n); } }
    while (queue.length) { queue.sort((a, b) => cost.get(b) - cost.get(a)); const n = queue.pop(), c = cost.get(n); if (c > 700) break; if (roots.has(n)) { best = n; break; } for (const p of at.get(n) ?? []) { const m = p.ends[0] === n ? p.ends[1] : p.ends[0], d = c + long(p.line) * dear[p.sort.group]; if (d < (cost.get(m) ?? Infinity)) { cost.set(m, d); from.set(m, p); if (!queue.includes(m)) queue.push(m); } } }
    for (let n = best, p; n !== null && (p = from.get(n)) && !use.has(p);) { use.add(p); laid(p); const m = p.ends[0] === n ? p.ends[1] : p.ends[0]; if (byPlace.get(h).includes(p) && !(from.get(m) && cost.get(m) < cost.get(n))) break; n = m; }
  }
  for (const [k, list] of byKey) { const [p] = list; if (last(p)) byKey.set(k, list.filter((q) => use.has(q) || JOIN.has(q.osm))); }
}
/** how much of a line lies nearer than 1050 m to the forum, where the streets have been drawn by hand */
const inCore = (line) => { const c = pathOf(line), n = Math.max(1, Math.ceil(c.length / 10)); let k = 0; for (let i = 0; i <= n; i++) { const { x, z } = c.spot(c.length * i / n); if (Math.hypot(x, z) < 1050) k++; } return k / (n + 1); };
const chains = [...byKey.values()].flatMap(joined).sort((a, b) => last(a) - last(b) || long(b.line) - long(a.line));
for (const c of chains) {
  const total = c.parts.reduce((s, [, l]) => s + l, 0), told = WIDE[c.name]?.[c.sort.group] ?? WIDE[c.name]?.all, wide = told ?? c.parts.reduce((s, [w, l]) => s + w * l, 0) / total, closed = c.ends[0] === c.ends[1] && c.line.length > 3, ring = c.sort.ring;
  const straight = plain(c.line.filter((p, i, all) => !i || far(p, all[i - 1]) > 0.2), ring ? 0.25 : 0.45), runs = fresh(straight, wide).flatMap((r) => { const parts = round(r.line); return parts.length === 1 && parts[0] === r.line ? [r] : parts.map((line) => ({ line, cut: r.cut, all: false })); });
  for (const r of runs) {
    const l = long(r.line), core = inCore(r.line) > 0.5, small = last(c) || c.sort.group === 'named';
    // scraps: what is left between two rows that are there, or beside a way that is drawn already
    if (l < (c.sort.kind === 'steps' ? 5 : last(c) ? 10 : r.all ? 5 : 16) || core && !CORE.has(c.name) && !CORE.has(c.osm) && !last(c)) continue;
    let width = ring && closed ? Math.min(wide, 2 * (l / 2 / Math.PI - 0.9)) : wide; const most = room(r.line, small ? 0 : 0.08);
    if (c.sort.kind === 'lane' || c.sort.kind === 'steps') width = Math.max(1.8, Math.min(width, most)); else if (most < width) width = small ? Math.max(2.4, most) : Math.max(width * 0.72, 5.6, most);
    // too narrow for a pavement on either side: one paved lane from wall to wall, which widths.mjs fits between the houses
    const kind = c.sort.group === 'street' && most < 7 ? 'road' : c.sort.kind; if (kind !== c.sort.kind) width = Math.min(5.4, Math.max(3, most));
    const base = ring ? (/^(Rotunda|Praça|Praceta|Largo)/.test(c.name) ? slug(c.name) : `rotunda-${c.name ? slug(c.name) : c.osm}`) : c.name ? slug(c.name) : `${c.sort.group === 'foot' ? 'passeio' : last(c) ? 'acesso' : 'ligacao'}-${c.osm}`;
    if (width < 5.5 && !ring) r.line = clearOf(r.line, width);
    const year = laidOut(r.line, width);
    add({ id: idFor(base), from: Math.max(1945, year ?? 1955), trust: 'known', source: `stands; ${OSM}; the year is a guess${year ? ' by the houses along it' : ''}`, kind, width: Math.max(1.5, half(width)), line: r.line, chain: c });
  }
}
{ // a dead end that comes within a few metres of another street, on level ground, goes on to it: the map stops at the kerb
  const all = [...now.filter((s) => s.kind !== 'square'), ...out]; for (const s of out) if (far(s.line[0], s.line.at(-1)) > 0.5) for (const end of [0, 1]) { const l = end ? s.line : [...s.line].reverse(), p = l.at(-1), q = l.at(-2), d = far(p, q); let best = null;
    for (const o of all) if (o !== s && o.kind !== 'steps') for (let i = 1; i < o.line.length; i++) { const [a, b] = [o.line[i - 1], o.line[i]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), at = [a[0] + dx * t, a[1] + dz * t], off = far(p, at) - o.width / 2; if (!best || off < best.off) best = { off, at, o }; }
    if (best && best.off > 0.2 && best.off < 4.5 && ((p[0] - q[0]) * (best.at[0] - p[0]) + (p[1] - q[1]) * (best.at[1] - p[1])) / d / (far(best.at, p) || 1) > 0.5) { l.push(best.at.map(one)); s.line = end ? l : l.reverse(); } } }
/** Looked at on the air photograph of 2025 (DGT) where a house stood on the roadway: how wide it is; null: nothing but the yard of a house. The last three touched the corner of one by some 40 cm. */
const SEEN = { 'acesso-289906295': null, 'acesso-784400786': null, 'ladeira-da-santiva': 6, 'bairro-da-fonte-da-talha-2': 7.5, 'ligacao-180600385': 8.5, 'travessa-da-vila-uniao': 3 };
for (const [id, w] of Object.entries(SEEN)) { const i = out.findIndex((s) => s.id === id); if (i < 0) continue; if (w === null) out.splice(i, 1); else out[i].width = w; }
// a short stair or scrap without a name that nothing leads to
{ const ways = [...now.filter((s) => s.kind !== 'square'), ...out].map((s) => ({ s, path: pathOf(s.line) })), alone = (s) => !ways.some((o) => o.s !== s && [[s.line, o], ...(o.s.kind === 'steps' ? [[o.s.line, { s, path: pathOf(s.line) }]] : [])].some(([l, w]) => [l[0], l.at(-1)].some((p) => w.path.nearest(p).away < w.s.width / 2 + 3))) && !squares.some((q) => [s.line[0], s.line.at(-1)].some((p) => inside(q.line, p)));
  for (let i = out.length - 1; i >= 0; i--) if (/^(ligacao|acesso|passeio)-/.test(out[i].id) && (out[i].kind === 'steps' || long(out[i].line) < 40) && alone(out[i])) out.splice(i, 1); }
const today = out.length; for (const s of hand) add(s);
for (const s of out) if (s.line.length < 2 || s.line.flat().some((v) => !Number.isFinite(v)) || !(s.width > 0) && s.kind !== 'square') throw new Error(`${s.id}: its line or width`);
{ const lost = HOUSES.filter((h) => h.size > 45 && inReach(...h.m) && !reached.has(h)); console.log(`${lost.length} houses in reach with no way within 32 m`); if (process.argv.includes('--lost')) writeFileSync(process.argv[process.argv.indexOf('--lost') + 1], JSON.stringify(lost.map((h) => [...h.m, Math.round(h.size)]))); }
const body = `[\n${[...kept, ...out.map((s) => JSON.stringify(s))].join(',\n')}\n]\n`;
console.log(`${kept.length} rows kept, ${out.length} of its own (${today} off today's map, ${Math.round(out.slice(0, today).reduce((s, r) => s + long(r.line), 0) / 100) / 10} km), ${Math.round(body.length / 1024)} KB`);
if (!process.argv.includes('--dry')) { if (TO === DATA && readFileSync(DATA, 'utf8') !== text) throw new Error('data/streets.json was written meanwhile: once more'); writeFileSync(TO, body); if (TO === DATA) writeFileSync(here('wing-made.json'), `[\n${out.map((s) => JSON.stringify(s.id)).join(',\n')}\n]\n`); }
