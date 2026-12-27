import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { readOutlines } from './outlines.mjs';

// What was SEEN of the houses of today, laid over what the map says of them: docs/coimbra-timeline/data-in/seen-2026.json, one row a house, by the
// number of its outline (`no`). Written by eye from the street (nothing measured, nothing copied). Of a row the bake reads
//   floors  { up, down }: storeys over the street on its upper and on its lower side; one of the two is enough
//   kind    house, shop, hall, school, garages, church: what it is, where the map's word for it is wrong; any other word is a note only
//   street  the street or square its face was seen from: its front is on that side (named as in data/streets.json, small words and accents aside)
//   front   { bays, up, wall, … }: its face as lib/town/city.ts says (HouseFront); the years go by lib/town/fronts.ts
// and all else in it is for the reader. Before that a guess of the map's that stands too high alone is taken down (`lowered`). A row whose place (`at`) is not that of its outline any more counts for nothing: the outlines may be numbered anew.

const FILE = new URL('../../docs/coimbra-timeline/data-in/seen-2026.json', import.meta.url), KINDS = ['house', 'shop', 'hall', 'school', 'garages', 'church'];
/** How far off its outline's middle the place of a row may be, m. */
const NEAR = 6;
/** From how much on the land behind a house puts its front on the lower of its two streets, m. */
const SLOPE = 1.4;

export const readSeen = (file = FILE) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).houses : [];

// Keep the two notebooks separate. The street checklist uses readSeen() for the earlier pass.
const CENTRE = new URL('../../docs/coimbra-timeline/next/codex-centre/seen/', import.meta.url);
export function readCentre() {
  const taken = new Set(readSeen().map(h => h.no));
  const rows = [];
  for (const file of readdirSync(CENTRE).filter(f => f.endsWith('.json')).sort()) {
    for (const row of JSON.parse(readFileSync(new URL(file, CENTRE), 'utf8'))) {
      if (row.skip || row.monument || taken.has(row.no)) continue;
      taken.add(row.no);
      rows.push(row);
    }
  }
  return rows;
}

/** Apply observations after estimating the neighbours, only for the present day. */
export function todayOutlines(outlines = seenOutlines(), rows = readCentre()) {
  const result = outlines.slice();
  for (const { no, at, floors, street, front, kind, shop, edge } of rows) {
    const o = outlines[no];
    if (!o || !at || Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) > NEAR) continue;
    const use = kind ?? (shop === 'yes' ? 'shop' : undefined);
    result[no] = { ...o, floors: floors.down ?? floors.up, sure: true, seen: floors,
      on: streetKey(street), edge, ...(KINDS.includes(use) ? { use } : {}),
      ...(front ? { front: { ...front, from: 2026 } } : {}) };
  }
  return result;
}

/** From how many storeys on a guess needs a neighbour as tall, and up to what size of house, m2. */
const TALL = 3, BLOCK = 600;
/**
 * The census says how many tall houses a block has, not which: a guess of four storeys and more for a house that leans on none as tall is most often the wrong house. Such a one
 * has three, or as many as the tallest it leans on. (Held against heights that are no data of ours, 26.12.2026: of 203 houses changed 183 came nearer to the truth, 5 went off.)
 * What the map gives, what was seen, and the great blocks stay. @template {{ floors: number, sure: boolean, size: number, m: number[], ring: number[][] }} T @param {T[]} all @returns {T[]}
 */
export function lowered(all) {
  const CELL = 40, key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, cells = new Map();
  for (const o of all) { const k = key(...o.m); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); }
  const off = ([x, z], [a, b], [c, d]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a + dx * t - x, b + dz * t - z); };
  const by = (p, ring) => ring.some((q, i) => off(p, q, ring[(i + 1) % ring.length]) < 0.8), touch = (a, b) => a.some((p) => by(p, b)) || b.some((p) => by(p, a));
  return all.map((o) => {
    if (o.sure || o.floors <= TALL || o.size >= BLOCK) return o;
    let most = TALL; const [i, j] = [Math.floor(o.m[0] / CELL), Math.floor(o.m[1] / CELL)];
    for (let a = i - 2; a <= i + 2 && most < o.floors; a++) for (let b = j - 2; b <= j + 2; b++) for (const n of cells.get(`${a},${b}`) ?? []) if (n !== o && n.floors > most && touch(o.ring, n.ring)) most = n.floors;
    return most < o.floors ? { ...o, floors: most } : o;
  });
}

/** The name of a street or the id of its line without small words, accents and years, to tell whether they are the same. @param {string} name */
export const streetKey = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter((w) => w && !/^(d[aeo]s?|e)$/.test(w)).join('-');

/** Today's outlines with what was seen: `seen`: its storeys on both sides; `front`: its face; `on`: the street it looks at. @returns {(ReturnType<typeof readOutlines>[number] & { seen?: { up?: number, down?: number }, front?: import('../../lib/town/city.ts').HouseFront, on?: string })[]} */
export function seenOutlines(outlines = readOutlines(), rows = readSeen()) {
  const all = outlines.slice();
  for (const { no, at, floors, kind, front, street } of rows) {
    const o = all[no]; if (!o || Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) > NEAR) continue;
    const { up, down } = floors ?? {};
    all[no] = { ...o, ...(up || down ? { floors: up ?? down, sure: true, seen: { ...(up ? { up } : {}), ...(down ? { down } : {}) } } : {}), ...(KINDS.includes(kind) ? { use: kind === 'house' || kind === 'shop' ? undefined : kind } : {}), ...(front ? { front } : {}), ...(street ? { on: streetKey(street) } : {}) };
  }
  return lowered(all);
}

/** How many storeys a house has over the street its front stands on; where only one side was seen, that one. `rise`: how much higher the land is behind it than before it, m. @param {{ up?: number, down?: number }} seen @param {number} rise */
export const storeysSeen = ({ up, down }, rise) => rise > SLOPE ? down ?? up : up ?? down;
