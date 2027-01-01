import type { Detail } from '../build.ts';
import type { Ground, P } from '../city.ts';
import { COURT, FLIGHT, FLIGHTS, forecourt, ROUND, STREET } from './mangaFrame.ts';
import { v3, type MeshKit } from './modernParts.ts';

// The garden round the fountain of the Manga as the works of 1957 laid it out: slabs before the hall and along the paths, four beds of clipped box, tall hedges along the walls and the street,
// three round steps to the street, two flights to the terrace on the roof of the hall and the wall that holds the hill behind it. The plan: SIPA DES.00011159 (gaps1-208); how it grew:
// portugal-466 (from above, about 1970), gaps2-49 and gaps2-50 (1964), delcampe-1503863827 (a colour card of the 1960s). Since then the tall hedges and the scrolls of box are gone and the beds are
// grass within one hedge (manga-front-morettini-2024); in which year is not known. How high the wall behind the terrace is, and its gable, off a street view of August 2025, good to half a metre.
// In the frame of the temple (mangaFrame.ts): x to the south, z to the west, heights over the floor of the court. Dossier: sites/coimbra-timeline/dossiers/year-1960/jardim-da-manga.md.

const UP = v3(0, 1, 0), HALF = Math.PI / 2;
type Line = readonly P[];
/** The far edges of the beds: to the south and north, to the east, to the west. */
const BED = { near: 4.62, long: 13.42, east: 10.94, west: 12.25, chapel: 4.8, round: 2.12 } as const;

/** The edge of a bed `inset` metres within it, in the quarter to the south and west: a rectangle with its inner corner cut round the chapel. */
export function bedEdge(wide: number, inset: number, turns = 6): P[] {
  const { near, long, chapel, round } = BED, r = round + inset, low = near + inset, a = Math.acos(Math.min(1, (low - chapel) / r));
  return [[long - inset, low], [long - inset, wide - inset], [low, wide - inset], ...Array.from({ length: turns + 1 }, (_, i): P => { const t = a - (i / turns) * (2 * a - HALF); return [chapel + r * Math.cos(t), chapel + r * Math.sin(t)]; })];
}
/** The pattern of low box within a bed: a line along the hedge, eight scrolls, the arcs that join them, and the flower in the middle. */
export function scrolls(wide: number): { line: P[]; closed: boolean }[] {
  const cx = (BED.near + BED.long) / 2 + 0.35, cz = (BED.near + wide) / 2 + 0.3, A = BED.long - 1.95 - cx, B = wide - 1.75 - cz, out: { line: P[]; closed: boolean }[] = [{ line: bedEdge(wide, 1.02), closed: true }];
  const at = (u: number, v: number): P => [cx + u, cz + v];
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    // two scrolls at each corner of the figure, one beside the middle of either side, and a hollow arc from one to the other
    const coil = (u: number, v: number, du: number, dv: number) => Array.from({ length: 11 }, (_, i) => { const a = i * 0.62, r = 0.52 * (1 - i / 13); return du ? at(u + du * r * Math.cos(a), v + t * r * Math.sin(a)) : at(u + s * r * Math.sin(a), v + dv * r * Math.cos(a)); });
    out.push({ line: coil(s * (A - 0.3), t * 0.66, s, 0), closed: false }, { line: coil(s * 0.66, t * (B - 0.3), 0, t), closed: false });
    out.push({ line: Array.from({ length: 9 }, (_, i) => { const a = i / 8 * HALF; return at(s * (A - (A - 0.9) * Math.sin(a) * 0.92), t * (B - (B - 0.9) * Math.cos(a) * 0.92)); }), closed: false });
  }
  out.push({ line: Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10, r = 0.72 * (1 + 0.24 * Math.cos(4 * a)); return at(r * 1.25 * Math.cos(a), r * Math.sin(a)); }), closed: true });
  return out;
}
/** The tall hedges: along the post office, along the street on both sides of the steps, along the drive by the old monastery with a bend before the hall. */
export const HEDGES: readonly Line[] = [
  [[17.3, -14.1], [-18.9, -14.1]], [[-19.3, -14.5], [-19.3, -3.9]], [[-19.3, 3.9], [-19.3, 14.45]],
  [[-18.95, 14.07], [13.4, 14.07], [14.2, 13.85], [14.75, 13.3], [15, 12.5], [15.1, 11.3], [17.3, 11.3]],
];

export function mangaCourt(kit: MeshKit, ground: Ground, middle: number, year: number, detail: Detail) {
  const old = year < 2000, near = detail === 0, T = detail === 2, at = (x: number, y: number, z: number) => v3(x, y, z + middle);
  const box = (m: string, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) => { kit.material = m; kit.box((x0 + x1) / 2, (z0 + z1) / 2 + middle, y0, y1, (x1 - x0) / 2, (z1 - z0) / 2); };
  const { north, hall, east, west, slabs, back } = COURT, roof = COURT.roof - COURT.floor;
  // the court itself: beaten gravel, today setts
  box(old ? 'gravel' : 'cobbles', north, east - 0.9, hall + 0.3, west + 1.3, -1.7, -0.04); box(old ? 'gravel' : 'cobbles', hall + 0.2, FLIGHTS[1][1] + 0.2, hall + 2.6, west + 1.3, -1.7, -0.04);
  /** A strip of clipped box along a line, its ends and outer corners closed. */
  const clipped = (line: Line, w: number, h: number, closed = false, base = -0.06) => {
    const n = line.length, side = line.map(([x, z], i) => {
      const p = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)], q = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], unit = (a: P, b: P): P => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const before = p[0] === x && p[1] === z ? unit([x, z], q) : unit(p, [x, z]), after = q[0] === x && q[1] === z ? before : unit([x, z], q);
      const m: P = [-(before[1] + after[1]), before[0] + after[0]], l = Math.hypot(...m) || 1, k = Math.min(1.5, 1 / Math.max(0.5, (m[0] * -after[1] + m[1] * after[0]) / l));
      return [m[0] / l * k * w / 2, m[1] / l * k * w / 2] as P;
    });
    kit.material = 'hedge';
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n, [a, b] = [line[i], line[j]], [s, t] = [side[i], side[j]], P0 = (k: number, y: number) => at(a[0] + s[0] * k, y, a[1] + s[1] * k), P1 = (k: number, y: number) => at(b[0] + t[0] * k, y, b[1] + t[1] * k);
      kit.quad(P0(-1, h), P1(-1, h), P1(1, h), P0(1, h), UP);
      for (const k of [-1, 1]) kit.quad(P0(k, base), P1(k, base), P1(k, h), P0(k, h), v3(s[0] * k, 0, s[1] * k));
    }
    if (!closed) for (const [i, j] of [[0, 1], [n - 1, n - 2]]) { const [x, z] = line[i], [u, v] = side[i]; kit.quad(at(x - u, base, z - v), at(x + u, base, z + v), at(x + u, h, z + v), at(x - u, h, z - v), v3(x - line[j][0], 0, z - line[j][1])); }
  };
  /** Large slabs of pale stone in courses, no two of one length. */
  const paved = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    if (!near) { kit.material = 'paving'; kit.quad(at(x0, y, z0), at(x1, y, z0), at(x1, y, z1), at(x0, y, z1), UP); return; }
    box('cobbles', x0, z0, x1, z1, -0.1, y - 0.012);
    const n = Math.max(1, Math.round((x1 - x0) / 0.88)), d = (x1 - x0) / n, g = 0.012;
    for (let i = 0; i < n; i++) for (let z = z0, k = 0; z < z1 - 0.01; k++) {
      const s = Math.abs(Math.sin((i * 12.99 + k * 78.2) * 1.7)), e = z + 1.05 + s * 0.85, end = z1 - e < 0.6 ? z1 : e, a = x0 + i * d;
      kit.material = s > 0.72 ? 'gravel' : s < 0.2 ? 'cobbles' : 'paving';
      kit.quad(at(a + g, y, z + g), at(a + d - g, y, z + g), at(a + d - g, y, end - g), at(a + g, y, end - g), UP);
      z = end;
    }
  };
  paved(slabs, east, hall, 11, 0.02); paved(north + 0.1, -4.55, -slabs, 4.55, 0.02);
  // the four beds
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const wide = b > 0 ? BED.west : BED.east, to = ([x, z]: P): P => [a * x, b * z], edge = bedEdge(wide, 0, T ? 2 : 6).map(to);
    kit.material = old ? 'earth' : 'lawn';
    const mid: P = to([(BED.near + BED.long) / 2 + 0.8, (BED.near + wide) / 2 + 0.6]);
    edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; kit.tri(at(mid[0], 0.02, mid[1]), at(p[0], 0.02, p[1]), at(q[0], 0.02, q[1]), UP); });
    clipped(bedEdge(wide, 0.28, T ? 2 : 6).map(to), old ? 0.46 : 0.56, old ? 0.36 : 0.5, true);
    if (old && near) for (const s of scrolls(wide)) clipped(s.line.map(to), 0.24, 0.24, s.closed);
  }
  if (old) for (const line of HEDGES) clipped(line, 0.78, 0.95);
  // the wall to the street, and the ground before it up to the pavement
  for (const [z0, z1] of [[east - 0.2, -ROUND[0][0]], [ROUND[0][0], 14.45]]) box('stoneOld', north, z0, north + 0.5, z1, -1.2, STREET + 0.14);
  kit.material = old ? 'asphalt' : 'gravel';
  // out to the pavement of the street, which runs aslant
  const edge = (z: number) => z < 3.4 ? -33.6 + (3.4 - z) * 0.33 : -33.6 - (z - 3.4) * 0.21, NX = T ? 2 : near ? 12 : 4, NZ = T ? 4 : near ? 32 : 12, z0 = east - 0.9, z1 = west + 0.5;
  const top = (i: number, j: number) => { const z = z0 + (z1 - z0) * j / NZ, x = north + 0.02 + (edge(z) - north) * i / NX; return at(x, Math.max(ground(x, z + middle) + 0.1, forecourt(x, z) - 0.03), z); };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) kit.quad(top(i, j), top(i + 1, j), top(i + 1, j + 1), top(i, j + 1), UP);
  // where the drive comes up from the court to it there is no wall: a short slope
  for (let j = 0; j < NZ; j++) { const [p, q] = [top(0, j), top(0, j + 1)]; if (q.z - middle > 14.4) kit.quad(at(north + 2.4, -0.03, p.z - middle), at(north + 2.4, -0.03, q.z - middle), q, p, UP); }
  // three round steps down into the garden
  if (!T) ROUND.forEach(([w, d], i) => {
    const y = STREET * (i + 1) / ROUND.length, n = near ? 14 : 7, rim = Array.from({ length: n + 1 }, (_, k) => { const t = -HALF + Math.PI * k / n; return [north + d * Math.cos(t), w * Math.sin(t)] as P; });
    kit.material = 'stone'; kit.fan(rim.map(([x, z]) => at(x, y, z)), UP);
    for (let k = 0; k < n; k++) kit.quad(at(rim[k][0], -0.1, rim[k][1]), at(rim[k + 1][0], -0.1, rim[k + 1][1]), at(rim[k + 1][0], y, rim[k + 1][1]), at(rim[k][0], y, rim[k][1]), v3(rim[k][0] + rim[k + 1][0] - 2 * north, 0, rim[k][1] + rim[k + 1][1]));
  });
  // the flights on both sides of the hall, the outer one of their walls with its coping, and the floor of the terrace behind the roof
  const rise = (x: number) => Math.min(roof, (x - FLIGHT.from) / FLIGHT.run * roof / FLIGHT.steps);
  box('gravel', hall + 5.8, FLIGHTS[0][1], back + 0.1, FLIGHTS[1][0], 2.6, roof);
  for (const [k, [z0, z1]] of FLIGHTS.entries()) {
    kit.material = 'stoneOld';
    if (!near) kit.quad(at(FLIGHT.from, 0, z0), at(FLIGHT.from, 0, z1), at(back, roof, z1), at(back, roof, z0), UP);
    else for (let i = 0; i < FLIGHT.steps; i++) { const x = FLIGHT.from + i * FLIGHT.run; box('stoneOld', x, z0, i === FLIGHT.steps - 1 ? back + 0.1 : x + FLIGHT.run + 0.03, z1, rise(x) - 0.5, roof * (i + 1) / FLIGHT.steps); }
    const [a, b] = k ? [z1, z1 + 0.28] : [z0 - 0.28, z0], lid = (x: number) => rise(x) + 0.85;
    kit.material = old ? 'stoneOld' : 'ochre';
    for (const [z, s] of [[a, -1], [b, 1]] as const) kit.quad(at(FLIGHT.from, -1.5, z), at(back, 0, z), at(back, lid(back), z), at(FLIGHT.from, lid(FLIGHT.from), z), v3(0, 0, s));
    kit.quad(at(FLIGHT.from, -1.5, a), at(FLIGHT.from, -1.5, b), at(FLIGHT.from, lid(FLIGHT.from), b), at(FLIGHT.from, lid(FLIGHT.from), a), v3(-1, 0, 0));
    kit.material = 'stoneOld'; kit.beam(at(FLIGHT.from - 0.1, lid(FLIGHT.from) + 0.06, (a + b) / 2), at(back, lid(back) + 0.06, (a + b) / 2), 0.4, 0.12, UP, [true, true]);
  }
  // the wall under the hill, higher in the middle behind a curved gable
  const [w0, w1] = [FLIGHTS[0][0] - 0.3, FLIGHTS[1][1] + 0.28], high = 6.85, wide = 2.35;
  box('stoneOld', back, w0, back + 0.5, w1, 2, high); box('stoneOld', back - 0.08, w0, back + 0.58, w1, high, high + 0.14);
  const M = near ? 12 : 6, brow = Array.from({ length: M + 1 }, (_, i) => { const u = -1 + 2 * i / M; return [u * wide, high + 0.1 + 0.95 * Math.max(0, Math.cos(u * HALF)) ** 0.8] as P; }), x = back - 0.1;
  kit.material = old ? 'stoneOld' : 'ochre'; kit.fan([at(x, roof, -wide), ...brow.map(([z, y]) => at(x, y, z)), at(x, roof, wide)], v3(-1, 0, 0)); kit.fan([at(back + 0.5, high, -wide), ...brow.map(([z, y]) => at(back + 0.5, y, z)), at(back + 0.5, high, wide)], v3(1, 0, 0));
  kit.material = 'stoneOld'; brow.slice(1).forEach(([z, y], i) => kit.quad(at(x - 0.08, brow[i][1], brow[i][0]), at(x - 0.08, y, z), at(back + 0.58, y, z), at(back + 0.58, brow[i][1], brow[i][0]), UP));
}

/** The foot of the slope of Montarroio across the street and its upper edge under the lane, in the frame of the temple. */
const FOOT: Line = [[-39.6, -31], [-40.2, -19.7], [-48.3, 3.4], [-51.7, 18.9], [-52, 21]], BROW: Line = [[-52.6, -31], [-53.2, -24], [-56.6, -14], [-61.4, 5], [-64.2, 18.9], [-64.6, 21]];
const along = (line: Line, z: number) => { const i = Math.max(1, line.findIndex((p) => p[1] >= z)), [a, b] = [line[i - 1], line[i]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
/**
 * The slope across the street as it was until the stairs and the fountain of the 1980s: a low white wall along the street, a thick creeper over the whole bank, a white parapet under the houses at its west end.
 * portugal-466 (about 1970), gaps2-49 (1964), gaps2-96 and 97 (after 1955): the wall is a little higher than a car. How thick the leaves are is a guess.
 */
export function mangaSlope(kit: MeshKit, ground: Ground, middle: number, detail: Detail) {
  const at = (x: number, y: number, z: number) => v3(x, y, z + middle), h = (x: number, z: number) => ground(x, z + middle);
  const wall = (line: Line, z0: number, z1: number, high: number, w: number) => {
    const n = Math.ceil((z1 - z0) / (detail === 2 ? 13 : detail ? 5 : 2.6));
    for (let i = 0; i < n; i++) {
      const [a, b] = [z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n], [p, q] = [along(line, a), along(line, b)], [s, t] = [h(p, a), h(q, b)];
      for (const [m, lo, hi, r] of [['white', -1, high, w / 2], ['stoneOld', high, high + 0.1, w / 2 + 0.05]] as const) {
        kit.material = m;
        for (const k of [-1, 1]) kit.quad(at(p + k * r, s + lo, a), at(q + k * r, t + lo, b), at(q + k * r, t + hi, b), at(p + k * r, s + hi, a), v3(k, 0, 0));
        if (m === 'stoneOld') kit.quad(at(p - r, s + hi, a), at(q - r, t + hi, b), at(q + r, t + hi, b), at(p + r, s + hi, a), UP);
        for (const [e, x, z, g] of [[-1, p, a, s], [1, q, b, t]] as const) if (e < 0 ? i === 0 : i === n - 1) kit.quad(at(x - r, g + lo, z), at(x + r, g + lo, z), at(x + r, g + hi, z), at(x - r, g + hi, z), v3(0, 0, e));
      }
    }
  };
  wall(FOOT, -30.8, 20.5, 1.5, 0.35); wall(BROW, -3, 20.5, 1.05, 0.3);
  // the creeper: a blanket over the bank, uneven as leaves are
  const Z = detail === 2 ? 5 : detail ? 12 : 34, X = detail === 2 ? 2 : detail ? 4 : 9, lump = (i: number, j: number) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
  const P = (i: number, j: number) => { const z = -30.6 + 51 * j / Z, a = along(FOOT, z) - 0.25, b = along(BROW, z) + 0.25, x = a + (b - a) * i / X, rim = i === 0 || i === X; return at(x + (rim ? 0 : (lump(i, j) - 0.5) * 0.5), h(x, z) + (rim ? 0.05 : 0.3 + 0.55 * lump(j, i)), z); };
  for (let i = 0; i < X; i++) for (let j = 0; j < Z; j++) { kit.material = lump(i + 3, j + 5) > 0.82 ? 'leaf' : 'hedge'; const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; kit.tri(a, b, c, UP); kit.tri(a, c, d, UP); }
}
