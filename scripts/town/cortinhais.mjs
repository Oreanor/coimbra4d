// The walled yards behind houses, cortinhais, about 1395 to 1570. KNOWN for the college of Santa Justa (Campos 2012, pp. 339-340): houses with a cortinhal are 13 % of what it held, yards by themselves 6 %; they lay at
// the back of the plot, as long and as broad as what was not built on; the leases had them kept "tapado" with stone and clay; fruit trees, vines and wells are named in them. Trindade 2002, p. 76, draws the kinds of house with such a yard: as broad as the house, once to twice as long as it is deep, its wall about half the height of a floor. GUESSES: which houses have one, the height of
// the wall, how many have a well. The beds and the vines are the chart of the yards (lib/town/yards.ts), the fruit trees are treesIn() for scripts/land.mjs. Dossier: sites/coimbra-timeline/dossiers/era-details.md, no. 1142.
import { inRing } from '../../src/geometry/planar.ts';
import { pathOf } from '../../lib/town/wallPath.ts';
import { waterIn } from '../../lib/town/years.ts';
import { landBy } from '../../lib/town/houses.ts';

export const SHARE = 0.13, YEARS_OF = [1380, 1600], HIGH = 1.5, THICK = 0.36;
/** of the yards, one in so many has a well */
export const WELL_IN = 6;
const LONG = 13, SHORT = 5.5, STOREY = 2.7, SOURCE = 'Campos 2012, Santa Justa de Coimbra na Idade Média, pp. 339-340: yards behind houses walled with stone and clay, with fruit trees, vines and wells, 13 % of its houses; Trindade 2002, p. 76: their shape; which houses had one is a guess';
const chance = (seed, n) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32; };
const round = (v) => Math.round(v * 100) / 100;

/** The place of (u along the front, v back from it) of a house in the town. */
export const placeIn = ({ at, turn }) => { const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return (u, v) => [at[0] + c * u - s * v, at[1] + s * u + c * v]; };
const ringOf = (h) => { const p = placeIn(h); return h.outline ?? [p(-h.w / 2, 0), p(h.w / 2, 0), p(h.w / 2, h.d), p(-h.w / 2, h.d)]; };
/** Is the house as good as its box, so that a yard as broad as the house meets its back? */
function boxed(h) {
  if (!h.outline) return true;
  const a = h.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), near = h.outline.map(([x, z]) => { const dx = x - h.at[0], dz = z - h.at[1]; return [dx * c + dz * s, -dx * s + dz * c]; });
  return near.every(([u, v]) => Math.abs(Math.abs(u) - h.w / 2) < 0.7 && (Math.abs(v) < 0.7 || Math.abs(v - h.d) < 0.7));
}

/** Walls and wells for the yards of a town as it is laid out, put to `walls` and `monuments`. @param {import('../../lib/town/city.ts').Town} town @param {(x: number, z: number) => number} ground */
export function cortinhais(town, ground) {
  const { year, houses } = town; for (const h of houses) delete h.yard; if (year < YEARS_OF[0] || year >= YEARS_OF[1]) return town;
  const CELL = 24, cells = new Map(), key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, put = (kind, it, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const k = `${i},${j}`, c = cells.get(k) ?? cells.set(k, { ring: [], way: [], door: [] }).get(k); c[kind].push(it); } };
  const box = (ring, by = 0) => [Math.min(...ring.map((p) => p[0])) - by, Math.min(...ring.map((p) => p[1])) - by, Math.max(...ring.map((p) => p[0])) + by, Math.max(...ring.map((p) => p[1])) + by];
  for (const h of houses) { const ring = ringOf(h), p = placeIn(h); put('ring', { ring, of: h.seed }, ...box(ring)); for (const u of [-0.4, 0, 0.4]) { const at = p(h.w * u, -1.5); put('door', { at, of: h.seed }, ...at, ...at); } }
  for (const m of town.monuments) { const p = placeIn(m), [w, d] = m.size ?? [0, 0], ring = m.outline ?? [p(-w / 2 - 1, -d / 2 - 1), p(w / 2 + 1, -d / 2 - 1), p(w / 2 + 1, d / 2 + 1), p(-w / 2 - 1, d / 2 + 1)]; put('ring', { ring }, ...box(ring)); }
  const along = (line, half) => { const path = pathOf(line); put('way', { path, half }, ...box(line, half)); };
  for (const s of town.streets) if (s.kind === 'square') put('ring', { ring: s.line }, ...box(s.line)); else if (s.line.length > 1) along(s.line, s.width / 2 + 0.5);
  for (const w of town.walls) if (w.line.length > 1) along(w.closed ? [...w.line, w.line[0]] : w.line, w.thick + 0.5);
  const dry = waterIn(year) + 0.8;
  /** Is the ground behind the house free so far back? */
  const free = (h, long) => {
    const p = placeIn(h), hw = h.w / 2, yard = [p(-hw, h.d), p(hw, h.d), p(hw, h.d + long), p(-hw, h.d + long)]; let low = Infinity, high = -Infinity;
    const nu = Math.max(3, Math.ceil(h.w / 0.9)), nv = Math.ceil(long / 0.9);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const [x, z] = p(-hw + 0.12 + (h.w - 0.24) * i / nu, h.d + 0.12 + (long - 0.24) * j / nv), c = cells.get(key(x, z)), y = ground(x, z); if (y < dry) return null; low = Math.min(low, y); high = Math.max(high, y); if (high - low > 3.5) return null;
      if (c && (c.ring.some((r) => r.of !== h.seed && inRing(x, z, r.ring)) || c.way.some((w) => w.path.nearest([x, z]).away < w.half))) return null;
    }
    const [x0, z0, x1, z1] = box(yard);
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const c = cells.get(`${i},${j}`); if (c && (c.door.some((d) => d.of !== h.seed && inRing(...d.at, yard)) || c.ring.some((r) => r.of !== h.seed && r.ring.some((q) => inRing(...q, yard) && !yard.some((e) => Math.hypot(e[0] - q[0], e[1] - q[1]) < 0.3))))) return null; }
    return yard;
  };
  const quarters = town.quarters.filter((q) => q.kind !== 'farms' && q.built), of = (h) => { let k = -1; quarters.forEach((q, i) => { if (inRing(...h.at, q.outline)) k = i; }); return k; }, lists = quarters.map(() => []);
  for (const h of houses) { const k = (h.kind === 'house' || h.kind === 'shop') ? of(h) : -1; if (k >= 0) lists[k].push(h); }
  // (there is a door to it, lib/town/yardDoor.ts: the land behind the house lies level with one of its floors, on a slope with an upper or a lower one)
  const level = (h) => { const land = landBy(h), y = [-0.25, 0, 0.25].map((u) => land(...placeIn(h)(u * h.w, h.d + 0.5))), k = Math.round(y[1] / STOREY); return k >= -2 && k < h.floors && Math.max(...y) - Math.min(...y) < 0.6 && y.every((v) => v - k * STOREY > (k < 0 ? -0.2 : k ? -0.3 : -0.5) && v - k * STOREY < (k < 0 ? 0.25 : 0.45)); };
  const walls = [], wells = [], known = { from: YEARS_OF[0], to: YEARS_OF[1], trust: 'guess', source: SOURCE };
  for (const list of lists) {
    let left = Math.round(list.length * SHARE);
    for (const h of list.slice().sort((a, b) => chance(a.seed, 31) - chance(b.seed, 31) || a.seed - b.seed)) {
      if (!left) break; if (h.w < 3 || h.w > 14 || !boxed(h) || !level(h)) continue;
      let yard = null, long = Math.round(LONG - chance(h.seed, 32) * 5); for (; long >= SHORT && !(yard = free(h, long)); long -= 1.5); if (!yard) continue;
      left--; h.yard = true; put('ring', { ring: yard }, ...box(yard));
      const p = placeIn(h), hw = h.w / 2, line = [p(-hw, h.d - 0.04), p(-hw, h.d + long), p(hw, h.d + long), p(hw, h.d - 0.04)].map((q) => q.map(round));
      walls.push({ id: `cortinhal-${h.seed}`, kind: 'garden', ...known, line, height: HIGH, thick: THICK, teeth: false, face: 'rough', crown: 'round', towers: [], gates: [] });
      if (long >= 7 && h.w >= 4.4 && chance(h.seed, 33) * WELL_IN < 1.6) { const side = chance(h.seed, 34) < 0.5 ? -1 : 1, at = p(side * (hw - 1.9), h.d + long - 2.2).map(round); wells.push({ id: `cortinhal-well-${h.seed}`, kind: 'yardWell', ...known, at, turn: 180, size: [2.7, 2.7, 2], model: 'fine', look: { pad: false, clear: 0, snug: true } }); }
    }
  }
  town.walls = [...town.walls, ...walls]; town.monuments = [...town.monuments, ...wells];
  return town;
}

/** The fruit trees of the walled yards: one or two in each that is broad enough, where the well is not. Named in the leases about Coimbra: fig, orange (then the bitter one), citron, and a mulberry in 1395; of the last two there is no tree in cities/coimbra/flora.ts. Written for scripts/land.mjs as the trees of a list are. @param {import('../../lib/town/city.ts').Town} town */
export function treesIn(town) {
  const out = [], wells = new Map(town.monuments.filter((m) => m.kind === 'yardWell').map((m) => [+m.id.slice(15), m.at]));
  for (const w of town.walls) {
    if (!w.id.startsWith('cortinhal-')) continue;
    const seed = +w.id.slice(10), [a, b, c, d] = w.line, wide = Math.hypot(b[0] - c[0], b[1] - c[1]), long = Math.hypot(a[0] - b[0], a[1] - b[1]), well = wells.get(seed), at = (u, v) => [a[0] + (d[0] - a[0]) * u + (b[0] - a[0]) * v, a[1] + (d[1] - a[1]) * u + (b[1] - a[1]) * v];
    if (wide < 3) continue;
    for (const [n, v] of (long >= 9 ? [0.42, 0.8] : [0.62]).entries()) {
      const [x, y] = at(0.5 + (chance(seed, 40 + n) - 0.5) * Math.max(0, 1 - 2.6 / wide), v); if (well && Math.hypot(x - well[0], y - well[1]) < 2.4) continue; if (n && chance(seed, 44) < 0.35) continue;
      const r = chance(seed, 42 + n), id = r < 0.55 ? 'fig' : 'orange';
      out.push({ id, x, y, size: Math.min(0.95, (0.34 + wide * 0.07) * (0.85 + 0.3 * chance(seed, 46 + n))), turn: chance(seed, 48 + n), row: true });
    }
  }
  return out;
}
