import { facade, turned, type Facade, type Opening } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { balcony, footOf, ledge, rim, steps, v3, window, wing, type Box, type Detail, type Ground, type MeshKit, type Skin } from './modernParts.ts';

// The Sousa Bastos theatre as it stands today: a shell. The hall has had no roof since before 2015, only the stage house keeps its tiles.
// Dossier: sites/coimbra-timeline/dossiers/theatre-sousa-bastos.md.
//   MEASURED: heights and walls (LiDAR of July 2024, air photograph of 2024). DRAWN: the front as altered in 1946 (França 2015, fig. 70, PDF p. 146),
//   checked on the photographs of fig. 67 and on the street view of June 2026. The house in the corner of its plot: laser and the same view;
//   GUESSED: the windows of its top floor. No openings are shown where none was seen.
// x runs from north to south along the front, z into the street.
const LEFT = -11.45, RIGHT = 11.4, BACK = -28.1, HALL = -4.1, STAGE = -19.1, WING = -5.5, FRONT = -0.35, THICK = 1, PARTY = -7.35;
const MID = 2.625, HALF = 8.775, BASE = 4.6;
const SHELL = 'limeSand', INSIDE = 'limeGrey';

/** A wall that stands free: four sides and its top. */
function freeWall(kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number, m = INSIDE, top = 'stoneDark') {
  kit.material = m; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2;
  facade(kit, mx, z1, 0, 1).panel(-hx, hx, y0, y1, 0); facade(kit, mx, z0, 0, -1).panel(-hx, hx, y0, y1, 0);
  facade(kit, x1, mz, 1, 0).panel(-hz, hz, y0, y1, 0); facade(kit, x0, mz, -1, 0).panel(-hz, hz, y0, y1, 0);
  kit.material = top; kit.quad(v3(x0, y1, z0), v3(x1, y1, z0), v3(x1, y1, z1), v3(x0, y1, z1), v3(0, 1, 0));
}
/** Walls round a box without a roof, seen from outside, from inside and from above. */
function openBox(kit: MeshKit, [x0, z0, x1, z1]: Box, foot: number, top: number, floor: number, t: number, crest: string, ground: string) {
  const i: Box = [x0 + t, z0 + t, x1 - t, z1 - t], P: [Box, number, number, string][] = [[[x0, z0, x1, z1], foot, 1, SHELL], [i, floor, -1, INSIDE]];
  for (const [[a, b, c, d], y, s, m] of P) {
    kit.material = m;
    for (const [px, pz, qx, qz, nx, nz] of [[a, d, c, d, 0, 1], [a, b, c, b, 0, -1], [c, b, c, d, 1, 0], [a, b, a, d, -1, 0]]) kit.quad(v3(px, y, pz), v3(qx, y, qz), v3(qx, top, qz), v3(px, top, pz), v3(nx * s, 0, nz * s));
  }
  kit.material = crest; rim(kit, [x0, z0, x1, z1], i, top, top);
  kit.material = ground; kit.quad(v3(i[0], floor, i[1]), v3(i[2], floor, i[1]), v3(i[2], floor, i[3]), v3(i[0], floor, i[3]), v3(0, 1, 0));
}

const light = (u: number, w: number, y0: number, top: number, rise = 0): Opening => ({ u, half: w / 2, y0, spring: top - rise, rise });
const SIDE = [[5.3, 7.2], [7.75, 9.7], [10.2, 12.1]] as const, CENTRE = [[5.7, 6.9], [8.1, 9.3], [10.45, 11.65]] as const, FLANK = 4.45, BAY = 2.75, TOWER = HALF - 2.1;
/** The strips of the front between the two pylons: from, to, the top, the rows of lights. */
const STRIPS: [number, number, number, Opening[][]][] = [
  [-TOWER, -BAY, 13.4, SIDE.map(([a, b]) => [light(-FLANK, 1.45, a, b, 0.25)])],
  [-BAY, BAY, 14.3, CENTRE.map(([a, b]) => [light(-1.75, 1.3, a, b), light(0, 1.75, a, b), light(1.75, 1.3, a, b)])],
  [BAY, TOWER, 13.4, SIDE.map(([a, b]) => [light(FLANK, 1.45, a, b, 0.25)])],
];
/** A strip with its lights cut through: the wall is a metre thick and there is the sky behind it. */
function strip(f: Facade, u0: number, u1: number, top: number, rows: Opening[][], n: number, depth: number, m: string) {
  let y = BASE;
  rows.forEach((r, i) => {
    const next = i + 1 < rows.length ? (r[0].spring + r[0].rise + rows[i + 1][0].y0) / 2 : top;
    f.kit.material = m; f.wall(u0, u1, y, next, r, n, { depth, reveal: 'limeOld' }); y = next;
  });
}
/** The two pylons with round heads at the ends of the front. */
function pylons(kit: MeshKit, f: Facade, b: Facade, detail: Detail, m: string) {
  for (const s of [-1, 1]) {
    const o = light(s * (HALF - 1.05), 2.1, BASE, 15.1, 1.05), out = 0.35, k = detail === 2 ? 4 : detail ? 6 : 12;
    kit.material = m; f.fill(o, out, k);
    b.fill({ ...o, u: -o.u }, 0, k);
    for (const e of [-1, 1]) kit.quad(f.at(o.u + e * o.half, o.y0, out), f.at(o.u + e * o.half, o.spring, out), f.at(o.u + e * o.half, o.spring, -THICK), f.at(o.u + e * o.half, o.y0, -THICK), v3(e, 0, 0));
    for (let i = 0; i < k; i++) { const [p, q] = [i, i + 1].map((j) => [o.u - 1.05 * Math.cos(j / k * Math.PI), o.spring + 1.05 * Math.sin(j / k * Math.PI)]); kit.quad(f.at(p[0], p[1], out), f.at(q[0], q[1], out), f.at(q[0], q[1], -THICK), f.at(p[0], p[1], -THICK), v3((p[0] + q[0]) / 2 - o.u, (p[1] + q[1]) / 2 - o.spring, 0)); }
  }
}
/** The stone round a light with a bowed head: straight on top, with an ear at each corner. */
function eared(f: Facade, o: Opening, w: number, d: number, n: number) {
  const { kit } = f, top = o.spring + o.rise + w, p = f.at(0, 0, d), g = facade(kit, p.x, p.z, f.out.x, f.out.z);
  g.wall(o.u - o.half, o.u + o.half, o.spring, top, [{ ...o, y0: o.spring }], n, { depth: d, jambs: false });
  kit.quad(f.at(o.u - o.half, top, 0), f.at(o.u + o.half, top, 0), f.at(o.u + o.half, top, d), f.at(o.u - o.half, top, d), v3(0, 1, 0));
  for (const s of [-1, 1]) for (const [k, a, b] of [[w, o.y0, o.spring - 0.12], [w * 1.6, o.spring - 0.12, top]]) { const e = o.u + s * o.half, q = e + s * k; f.block(Math.min(e, q), Math.max(e, q), a, b, 0, d); }
}
function front(kit: MeshKit, foot: number, detail: Detail) {
  const f = facade(kit, MID, FRONT, 0, 1), b = facade(kit, MID, FRONT - THICK, 0, -1), n = detail ? 2 : 6;
  // its paint has faded to cream, the middle to white (panorama of June 2026)
  // below the ledge: grey render, three doors that are boarded up
  kit.material = 'limeDark'; f.panel(-HALF, HALF, foot, BASE, 0);
  kit.material = INSIDE; b.panel(-HALF, HALF, foot, BASE, 0);
  kit.material = 'limeDark'; for (const e of [-1, 1]) kit.quad(f.at(e * HALF, foot, 0), f.at(e * HALF, foot, -THICK), f.at(e * HALF, BASE, -THICK), f.at(e * HALF, BASE, 0), v3(e, 0, 0));
  for (const [u0, u1, top, rows] of STRIPS) {
    const m = u0 === -BAY ? 'limeOld' : 'limeFaint';
    if (detail === 2) {
      kit.material = m; f.panel(u0, u1, BASE, top, 0); kit.material = INSIDE; b.panel(-u1, -u0, BASE, top, 0);
      kit.material = 'dark'; for (const r of rows) f.panel(r[0].u - r[0].half, r[r.length - 1].u + r[r.length - 1].half, r[0].y0, r[0].spring + r[0].rise, 0.06);
    } else {
      strip(f, u0, u1, top, rows, n, THICK, m);
      strip(b, -u1, -u0, top, rows.map((r) => r.map((o) => ({ ...o, u: -o.u })).reverse()), n, 0, INSIDE);
    }
    kit.material = 'limeOld'; const p = f.at(u0, top, 0), q = f.at(u1, top, -THICK); kit.quad(v3(p.x, top, p.z), v3(q.x, top, p.z), v3(q.x, top, q.z), v3(p.x, top, q.z), v3(0, 1, 0));
  }
  // the middle rises over its neighbours
  kit.material = 'limeOld';
  for (const s of [-1, 1]) kit.quad(f.at(s * BAY, 13.4, 0), f.at(s * BAY, 13.4, -THICK), f.at(s * BAY, 14.3, -THICK), f.at(s * BAY, 14.3, 0), v3(s, 0, 0));
  pylons(kit, f, b, detail, 'limeFaint');
  if (detail === 2) return;
  kit.material = 'limeOld'; ledge(f, -HALF, HALF, BASE, 4.95, 0.42, detail); ledge(f, -BAY - 0.4, BAY + 0.4, 14, 14.3, 0.4, detail);
  for (const s of [-1, 1]) ledge(f, s < 0 ? -TOWER : BAY + 0.4, s < 0 ? -BAY - 0.4 : TOWER, 13.15, 13.4, 0.2, detail);
  for (const [u, w] of [[-4.4, 1.5], [0, 2.2], [4.4, 1.5]]) {
    kit.material = 'limeOld'; f.block(u - w / 2 - 0.22, u - w / 2, 0.35, 3.75, 0, 0.12); f.block(u + w / 2, u + w / 2 + 0.22, 0.35, 3.75, 0, 0.12); f.block(u - w / 2, u + w / 2, 3.53, 3.75, 0, 0.12);
    kit.material = 'timberWorn'; f.panel(u - w / 2, u + w / 2, 0.35, 3.53, 0.05);
    kit.material = 'concrete'; f.block(u - w / 2 - 0.35, u + w / 2 + 0.35, 3.85, 3.99, 0, 0.45);
  }
  // on each pylon a slender rod under a medallion
  for (const s of [-1, 1]) {
    const u = s * (HALF - 1.05); kit.material = 'limeOld';
    turned(kit, MID + u, FRONT + 0.41, [[0.14, 5.2], [0.14, 5.75], [0.09, 5.8], [0.09, 13.45], [0, 13.5]], detail ? 5 : 10);
    boss(f, u, 14.15, 0.4, 0.35, 0.42, detail ? 6 : 14); if (!detail) boss(f, u, 14.15, 0.22, 0.42, 0.47, 10);
  }
  if (detail) return;
  // the side lights in their frames, a medallion on each belt of the middle; its casements are gone
  kit.material = 'limeOld'; for (const s of [-1, 1]) for (const [a, t] of SIDE) eared(f, light(s * FLANK, 1.45, a, t, 0.25), 0.2, 0.08, 6);
  for (const y of [7.5, 9.88]) { boss(f, 0, y, 0.3, 0, 0.06, 12); boss(f, 0, y, 0.16, 0.06, 0.1, 10); }
}

/** What has grown up in the hall: crowns up to the top of its walls. */
const TREES = [[1.2, -15.3, 3.1, 13.9], [-1.6, -12.2, 2.3, 12.6], [5.4, -12.4, 2.9, 12.2], [6.6, -16.1, 2.3, 12.4], [0.6, -8.7, 2.1, 10.7], [6, -8.1, 1.8, 9.6]] as const;

type Spot = readonly [number, number];
/** A house of its own in the corner of the plot: the map draws both as one. Its front stands askew, its north wall draws in towards the stairs. */
function corner(kit: MeshKit, ground: Ground, detail: Detail) {
  const FL: Spot = [-13.95, -1.25], FR: Spot = [PARTY, 0.15], BR: Spot = [PARTY, -10.3], BL: Spot = [-13.1, -10.3], long = Math.hypot(FR[0] - FL[0], FR[1] - FL[1]), H = long / 2;
  const nx = (FL[1] - FR[1]) / long, nz = (FR[0] - FL[0]) / long, foot = footOf(ground, [FL[0], BL[1], PARTY, FR[1]]), EAVES = 13.35, RIDGE = 15.5, DECK = 10.6, IN = 0.9, HIGH = -5.1;
  const f = facade(kit, (FL[0] + FR[0]) / 2, (FL[1] + FR[1]) / 2, nx, nz), along = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], up = (p: Spot, y: number) => v3(p[0], y, p[1]);
  const back = (a: Spot, b: Spot) => along(a, b, IN / -((b[0] - a[0]) * nx + (b[1] - a[1]) * nz)), L = back(FL, BL), R = back(FR, BR), rl = along(FL, BL, (HIGH - FL[1]) / (BL[1] - FL[1])), rr: Spot = [PARTY, HIGH];
  const g = facade(kit, (L[0] + R[0]) / 2, (L[1] + R[1]) / 2, nx, nz), G = Math.hypot(R[0] - L[0], R[1] - L[1]) / 2, AXES = [1.9 - H, 4.95 - H], UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
  const at = (half: number, y0: number, y1: number) => AXES.map((u): Opening => ({ u, half, y0, spring: y1, rise: 0 })), doors = at(0.6, -0.15, 2.75), lights = [at(0.55, 4.7, 6), at(0.55, 7.5, 9)], tall = at(0.5, DECK + 0.08, 12.7);
  if (detail) {
    kit.material = 'white'; f.panel(-H, H, foot, DECK, 0); g.panel(-G, G, DECK, EAVES, 0);
    kit.material = 'wine'; for (const o of doors) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.06);
    kit.material = 'glass'; for (const o of lights.flat()) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.06);
    for (const o of tall) g.panel(o.u - o.half, o.u + o.half, o.y0, o.spring, 0.06);
  } else {
    const rows: [number, number, Opening[], string][] = [[foot, 3.7, doors, 'wine'], [3.7, 6.75, lights[0], 'glass'], [6.75, DECK, lights[1], 'glass']];
    for (const [a, b, r, m] of rows) { kit.material = 'white'; f.wall(-H, H, a, b, r, 1, { depth: 0.16, reveal: 'limeTan', back: m }); }
    kit.material = 'white'; g.wall(-G, G, DECK, EAVES, tall, 1, { depth: 0.16, reveal: 'white', back: 'glass' });
    kit.material = 'limeDark'; let u = -H; for (const o of [...doors, { u: H + 0.8, half: 0.8 }]) { f.block(u, o.u - o.half - (o.half < 0.8 ? 0.2 : 0), foot, 0.45, 0, 0.04); u = o.u + o.half + 0.2; }
    kit.material = 'limeTan';
    for (const o of doors) { f.surround(o, 0.2, 0.05, 1); f.block(o.u - 0.8, o.u + 0.8, foot, o.y0, 0, 0.28); }
    for (const [i, r] of lights.entries()) for (const o of r) { f.surround(o, 0.13, 0.03, 1); f.panel(o.u - 0.68, o.u + 0.68, [3.6, 6.4][i], o.y0 - 0.06, 0.03); }
    // dark red sashes, four panes across
    kit.material = 'wine';
    for (const [w, r, n] of [[f, lights.flat(), 4], [g, tall, 5]] as const) for (const o of r) {
      const d = -0.13, a = o.u - o.half, b = o.u + o.half, y = (i: number) => o.y0 + (o.spring - o.y0) * i / n;
      for (const [p, q, s, t] of [[a, a + 0.06, o.y0, o.spring], [b - 0.06, b, o.y0, o.spring], [a, b, o.y0, o.y0 + 0.06], [a, b, o.spring - 0.06, o.spring]]) w.panel(p, q, s, t, d);
      for (let i = 1; i < 4; i++) w.panel(a + (b - a) * i / 4 - 0.014, a + (b - a) * i / 4 + 0.014, o.y0, o.spring, d);
      for (let i = 1; i < n; i++) w.panel(a, b, y(i) - (i === n / 2 ? 0.03 : 0.014), y(i) + (i === n / 2 ? 0.03 : 0.014), d);
      if (w === f) w.block(a - 0.04, b + 0.04, o.y0 - 0.06, o.y0, 0, 0.07);
    }
    // the doors: a panel over two leaves with glass in them
    for (const [i, o] of doors.entries()) {
      kit.material = 'wine'; f.panel(o.u - 0.6, o.u + 0.6, 2.02, 2.1, -0.12); for (const s of [-1, 1]) f.panel(o.u + s * 0.29 - 0.2, o.u + s * 0.29 + 0.2, 2.2, 2.62, -0.13);
      if (!i) { kit.material = 'timberPale'; f.panel(o.u - 0.54, o.u + 0.54, 0.55, 2, -0.13); continue; }
      kit.material = 'glass'; for (const s of [-1, 1]) for (const x of [-1, 1]) for (let k = 0; k < 4; k++) f.panel(o.u + s * 0.29 + x * 0.1 - 0.08, o.u + s * 0.29 + x * 0.1 + 0.08, 0.72 + k * 0.31, 0.99 + k * 0.31, -0.13);
    }
  }
  // the balcony over the whole width, the top floor stands back behind it
  kit.material = 'limeTan'; kit.quad(up(FL, DECK), up(FR, DECK), up(R, DECK), up(L, DECK), UP);
  if (detail < 2) balcony(f, 0, H, DECK, 'limeTan', 0.38, 1); else ledge(f, -H, H, DECK - 0.16, DECK, 0.38, detail);
  // the sides, the back and the gables
  const side = (a: Spot, b: Spot, i: Spot, r: Spot, s: number) => {
    const out = v3(s, 0, 0), t = Math.hypot(i[0] - a[0], i[1] - a[1]) / Math.hypot(r[0] - a[0], r[1] - a[1]), y = EAVES + (RIDGE - EAVES) * t; kit.material = 'white';
    kit.quad(up(a, foot), up(b, foot), up(b, DECK), up(a, DECK), out); kit.quad(up(i, DECK), up(b, DECK), up(b, EAVES), up(i, EAVES), out);
    kit.tri(up(i, EAVES), up(i, y), up(r, RIDGE), out); kit.tri(up(i, EAVES), up(r, RIDGE), up(b, EAVES), out);
    kit.material = 'wine'; kit.quad(up(a, EAVES - 0.12), up(i, EAVES - 0.12), up(i, y), up(a, EAVES), out);
  };
  side(FL, BL, L, rl, -1); side(FR, BR, R, rr, 1);
  kit.material = 'white'; kit.quad(up(BL, foot), up(BR, foot), up(BR, EAVES), up(BL, EAVES), v3(0, 0, -1));
  kit.material = 'wine'; f.panel(-H, H, EAVES - 0.12, EAVES, 0); kit.quad(up(FL, EAVES - 0.12), up(FR, EAVES - 0.12), up(R, EAVES - 0.12), up(L, EAVES - 0.12), DOWN);
  if (detail < 2) ledge(g, -G, G, EAVES - 0.4, EAVES - 0.12, 0.3, detail);
  kit.material = 'tile'; kit.quad(up(FL, EAVES), up(FR, EAVES), up(rr, RIDGE), up(rl, RIDGE), UP); kit.quad(up(BL, EAVES), up(BR, EAVES), up(rr, RIDGE), up(rl, RIDGE), UP);
  // on the front slope a dormer under a lean-to roof and two skylights, one more on the back slope
  const edge = (x: number) => FL[1] + (FR[1] - FL[1]) * (x - FL[0]) / (FR[0] - FL[0]), roof = (x: number, z: number) => z > HIGH ? EAVES + (RIDGE - EAVES) * (edge(x) - z) / (edge(x) - HIGH) : EAVES + (RIDGE - EAVES) * (z + 10.3) / (HIGH + 10.3);
  if (detail < 2) {
    const [x0, x1, z0, z1] = [-11.6, -9.6, -4.6, -0.95], w = facade(kit, (x0 + x1) / 2, z1, 0, 1), top = 15.02, high = 15.27;
    kit.material = 'white'; w.panel(-1, 1, 13.4, top, 0);
    for (const [x, s] of [[x0, -1], [x1, 1]]) kit.quad(v3(x, 13.4, z1), v3(x, 13.4, z0), v3(x, high, z0), v3(x, top, z1), v3(s, 0, 0));
    kit.material = 'glass'; w.panel(-0.7, 0.7, 14.1, 14.85, 0.05); if (!detail) { kit.material = 'wine'; for (const u of [-0.7, 0, 0.7]) w.panel(u - 0.03, u + 0.03, 14.1, 14.85, 0.07); for (const y of [14.1, 14.85]) w.panel(-0.73, 0.73, y - 0.03, y + 0.03, 0.07); }
    kit.material = 'tile'; kit.quad(v3(x0 - 0.1, top + 0.05, z1 + 0.15), v3(x1 + 0.1, top + 0.05, z1 + 0.15), v3(x1 + 0.1, high + 0.05, z0), v3(x0 - 0.1, high + 0.05, z0), UP); w.panel(-1.1, 1.1, top - 0.03, top + 0.05, 0.15);
  }
  if (!detail) for (const [x, z] of [[-12.4, -2.3], [-9, -1.4], [-9.4, -6.1]]) { kit.material = 'glass'; const q = [[-0.3, -0.35], [0.3, -0.35], [0.3, 0.35], [-0.3, 0.35]].map(([a, b]) => v3(x + a, roof(x + a, z + b) + 0.06, z + b)); kit.quad(q[0], q[1], q[2], q[3], UP); }
  // behind it, along the stairs, a lower part under a lean-to
  freeWall(kit, [-13.3, -15, LEFT, -10.3], foot, 12, 'white', 'tile');
}

export const sousaBastos: Builder = (kit, it, ground, detail) => {
  const foot = footOf(ground, [LEFT, BACK, RIGHT, 0]), T = detail === 2;
  front(kit, foot, detail);
  if (detail === 0) { kit.material = 'stone'; steps(facade(kit, MID, FRONT, 0, 1), 0, 5.6, 0.35, ground, detail, { landing: 0.7 }); }
  // the hall: its south wall, the wall between foyer and hall, the box of the projectors, rubble and grass
  freeWall(kit, [RIGHT - 0.7, STAGE, RIGHT, FRONT - THICK], foot, 13.5, SHELL, 'white');
  freeWall(kit, [HALL, -5.3, RIGHT - 0.7, -4.7], BASE - 0.4, 10.9);
  if (!T) { freeWall(kit, [0.1, -3.6, 5.1, FRONT - THICK], BASE - 0.4, 9.8, INSIDE, 'gravel'); }
  kit.material = 'lawn'; kit.quad(v3(WING, BASE, STAGE), v3(RIGHT - 0.7, BASE, STAGE), v3(RIGHT - 0.7, BASE, FRONT - THICK), v3(WING, BASE, FRONT - THICK), v3(0, 1, 0));
  kit.material = 'leaf';
  for (const [x, z, r, top] of T ? TREES.slice(0, 1) : TREES) turned(kit, x, z, [[r * 0.45, top - r * 2.3], [r, top - r * 1.25], [r * 0.72, top - r * 0.35], [0, top]], T ? 5 : detail ? 6 : 9, x);
  // north of the hall: the strip with the stairs, flat on top, and over it their tower
  const strips: Box = [PARTY, -10.4, HALL, -0.5], n = facade(kit, (PARTY + MID - HALF) / 2, -0.5, 0, 1), w = (MID - HALF - PARTY) / 2;
  kit.material = 'limeSand'; n.panel(-w, w, foot, 13.1, 0);
  // its lights are walled up but for a slot under the head
  if (!T) for (const [a, t, gap] of [[3.7, 4.4, 0], [5.3, 7.15, 0.5], [7.8, 9.65, 0.5], [10.2, 12, 0.5]]) {
    kit.material = 'limeTan'; n.panel(-0.42, 0.42, a, t - gap, 0.05); if (gap) { kit.material = 'dark'; n.panel(-0.42, 0.42, t - gap, t, 0.05); }
    kit.material = 'limeOld'; for (const e of [-0.485, 0.485]) n.panel(e - 0.065, e + 0.065, a, t, 0.07); for (const [p, q] of [[t, t + 0.13], [a - 0.13, a]]) n.panel(-0.55, 0.55, p, q, 0.07);
  }
  kit.material = INSIDE; facade(kit, HALL, (strips[1] + FRONT - THICK) / 2, 1, 0).panel(-(FRONT - THICK - strips[1]) / 2, (FRONT - THICK - strips[1]) / 2, BASE, 13.1, 0);
  facade(kit, (WING + HALL) / 2, strips[1], 0, -1).panel(-(HALL - WING) / 2, (HALL - WING) / 2, BASE, 13.1, 0);
  kit.material = SHELL; facade(kit, PARTY, -5.45, -1, 0).panel(-4.95, 4.95, foot, 13.1, 0);
  kit.material = 'concrete'; kit.quad(v3(PARTY, 13.1, -10.4), v3(HALL, 13.1, -10.4), v3(HALL, 13.1, FRONT - THICK), v3(PARTY, 13.1, FRONT - THICK), v3(0, 1, 0));
  kit.quad(v3(PARTY, 13.1, FRONT - THICK), v3(MID - HALF, 13.1, FRONT - THICK), v3(MID - HALF, 13.1, -0.5), v3(PARTY, 13.1, -0.5), v3(0, 1, 0));
  openBox(kit, [LEFT, -13.4, WING, -10.4], foot, 20.3, 19.2, 0.35, 'limeOld', 'gravel');
  if (!T) { freeWall(kit, [-8.65, -13.05, -8.35, -10.75], 19.2, 20.3, INSIDE, 'limeOld'); }
  // the wing beside the stage: its roof has fallen in, a row of tiles is left on the walls
  openBox(kit, [LEFT, BACK, WING, -13.4], foot, 17.8, 8.5, 0.6, 'tileOld', 'earth');
  freeWall(kit, [LEFT + 0.6, -15.5, WING - 0.6, -15], 8.5, 17.5);
  // the stage
  wing(kit, { box: [WING, BACK, RIGHT, STAGE], eaves: 19, rise: 2.25, roof: 'hip', along: 'x', over: 0.25, skin: { wall: SHELL, trim: 'stone', roof: 'tileOld' }, cellar: false }, ground, detail);
  corner(kit, ground, detail);
};

// ---- The theatre as it was opened in 1914, for 1934.
// DRAWN: the front (França 2015, fig. 26, PDF p. 67; words on p. 66: arcades, masks with ribbons, a round-headed middle, painted pink in October 1913).
// MEASURED: its walls, from what stands. GUESSED: that the stage house already had its height; the roofs of hall and wing.
const PINK = 'pink', TRIM = 'white', INNER = 2.95, LIT = [[5.5, 6.85], [7.7, 9.1], [9.95, 11.35]] as const;
const NAVE: Opening[][] = [[-1.77, 0, 1.77].map((u) => light(u, u ? 1.18 : 1.9, 5.7, 7)), [-1.77, 0, 1.77].map((u) => light(u, u ? 1.18 : 1.9, 7.6, 9.27)), [-1.77, 0, 1.77].map((u) => u ? light(u, 1.18, 9.85, 11.5, 0.59) : light(u, 1.9, 9.85, 12.5, 0.95))];
/** A face of Greek theatre between its ribbons, under the rays of the pylon's head. */
function mask(kit: MeshKit, f: Facade, u: number, y: number, d: number) {
  const n = 8, m = 5, p = (i: number, j: number) => { const a = i / n * Math.PI * 2, e = j / m * Math.PI / 2; return f.at(u + 0.38 * Math.cos(a) * Math.cos(e), y + 0.5 * Math.sin(a) * Math.cos(e), d + 0.24 * Math.sin(e)); }, c = f.at(u, y, d - 0.3);
  kit.material = TRIM;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]; kit.quad(q[0], q[1], q[2], q[3], q[0].clone().add(q[2]).multiplyScalar(0.5).sub(c)); }
  f.block(u - 0.27, u + 0.27, y + 0.13, y + 0.2, d, d + 0.25); f.block(u - 0.045, u + 0.045, y - 0.12, y + 0.15, d, d + 0.31);
  for (const s of [-1, 1]) f.block(u + s * 0.72 - 0.1, u + s * 0.72 + 0.1, y - 1.45, y + 0.05, d, d + 0.07);
  for (let k = 0; k <= 8; k++) {
    const a = k / 8 * Math.PI, w = 0.1, q = [[0.68, -w], [0.68, w], [0.98, w], [0.98, -w]].map(([r, t]) => f.at(u + r * Math.cos(a + t), y + 0.05 + r * Math.sin(a + t), d + 0.04)); kit.quad(q[0], q[1], q[2], q[3], f.out);
  }
  kit.material = 'dark'; for (const s of [-1, 1]) f.panel(u + s * 0.15 - 0.06, u + s * 0.15 + 0.06, y + 0.04, y + 0.11, d + 0.235);
  f.panel(u - 0.11, u + 0.11, y - 0.3, y - 0.18, d + 0.215);
}
/** A round boss on the face. */
function boss(f: Facade, u: number, y: number, r: number, d0: number, d1: number, n: number) {
  const { kit } = f, p = Array.from({ length: n }, (_, k) => [u + r * Math.cos(k / n * Math.PI * 2), y + r * Math.sin(k / n * Math.PI * 2)]);
  for (let k = 0; k < n; k++) { const [a, b] = [p[k], p[(k + 1) % n]]; kit.tri(f.at(u, y, d1), f.at(a[0], a[1], d1), f.at(b[0], b[1], d1), f.out); kit.tri(f.at(u, y, d0), f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.out.clone().negate()); kit.quad(f.at(a[0], a[1], d0), f.at(b[0], b[1], d0), f.at(b[0], b[1], d1), f.at(a[0], a[1], d1), v3((a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - y, 0)); }
}
function glazed(f: Facade, o: Opening, across: number, up: number, d: number) {
  f.kit.material = 'white'; const top = o.spring + o.rise;
  for (let i = 1; i < across; i++) { const x = -o.half + 2 * o.half * i / across, y = o.spring + o.rise * Math.sqrt(1 - (x / o.half) ** 2); f.panel(o.u + x - 0.03, o.u + x + 0.03, o.y0, y, d); }
  for (let i = 1; i < up; i++) { const y = o.y0 + (top - o.y0) * i / up, w = y <= o.spring ? o.half : o.half * Math.sqrt(Math.max(0, 1 - ((y - o.spring) / o.rise) ** 2)); f.panel(o.u - w, o.u + w, y - 0.03, y + 0.03, d); }
}
function front14(kit: MeshKit, foot: number, ground: Ground, detail: Detail) {
  const f = facade(kit, MID, FRONT, 0, 1), b = facade(kit, MID, FRONT - THICK, 0, -1), T = detail === 2, n = detail ? 3 : 8, FACE = 0.18;
  kit.material = 'stone'; f.panel(-HALF, HALF, foot, BASE, 0);
  for (const e of [-1, 1]) kit.quad(f.at(e * HALF, foot, 0), f.at(e * HALF, foot, -THICK), f.at(e * HALF, BASE, -THICK), f.at(e * HALF, BASE, 0), v3(e, 0, 0));
  pylons(kit, f, b, detail, PINK);
  for (const s of [-1, 1]) {
    const [u0, u1] = s < 0 ? [-TOWER, -INNER] : [INNER, TOWER], rows = LIT.map(([a, t]) => [light(s * 4.2, 1.2, a, t, 0.22)]);
    if (T) { kit.material = PINK; f.panel(u0, u1, BASE, 13.4, 0); kit.material = 'glass'; for (const [o] of rows) f.panel(o.u - o.half, o.u + o.half, o.y0, o.spring + o.rise, 0.05); }
    else rows.forEach(([o], i) => {
      kit.material = PINK; const y0 = i ? (LIT[i - 1][1] + LIT[i][0]) / 2 : BASE, y1 = i < 2 ? (LIT[i][1] + LIT[i + 1][0]) / 2 : 13.4; f.wall(u0, u1, y0, y1, [o], n, { depth: 0.25, reveal: TRIM, back: 'glass' });
      if (!detail) { glazed(f, o, 2, 3, -0.22); kit.material = TRIM; eared(f, o, 0.2, 0.07, n); f.block(o.u - o.half - 0.2, o.u + o.half + 0.2, o.y0 - 0.16, o.y0, 0, 0.1); }
    });
    // the little arcade that hangs under the cornice
    const g = facade(kit, MID, FRONT + 0.15, 0, 1), step = (u1 - u0) / 5, low = detail ? 12.35 : 12;
    kit.material = PINK;
    if (T) { kit.material = TRIM; f.panel(u0, u1, 13.1, 13.4, 0.05); continue; }
    if (detail) g.panel(u0, u1, low, 13.4, 0); else g.wall(u0, u1, low, 13.4, Array.from({ length: 5 }, (_, i): Opening => ({ u: u0 + (i + 0.5) * step, half: 0.29, y0: 12, spring: 12.1, rise: 0.29 })), 6, { depth: 0.15, reveal: TRIM });
    kit.quad(g.at(u0, 13.4, 0), g.at(u1, 13.4, 0), g.at(u1, 13.4, -0.15), g.at(u0, 13.4, -0.15), v3(0, 1, 0));
    if (detail) kit.quad(g.at(u0, low, 0), g.at(u1, low, 0), g.at(u1, low, -0.15), g.at(u0, low, -0.15), v3(0, -1, 0));
    else { kit.material = TRIM; for (let i = 0; i <= 5; i++) { const u = Math.min(u1 - 0.085, Math.max(u0 + 0.085, u0 + i * step)); f.block(u - 0.085, u + 0.085, 11.75, 12, 0, 0.17); } }
    kit.material = TRIM; ledge(f, u0, u1, 13.15, 13.4, 0.28, detail);
  }
  // the middle: a great arch, in it three lights in three storeys
  if (T) { kit.material = PINK; f.panel(-INNER, INNER, BASE, 13.4, 0); kit.material = 'glass'; f.panel(-2.36, 2.36, 5.7, 9.3, 0.05); f.fill(light(0, 4.7, 9.85, 12.5, 1.6), 0.05, 3); }
  else {
    const face = facade(kit, MID, FRONT + FACE, 0, 1), arch = light(0, 5.1, BASE, 12.68, 1.63), N = detail ? 5 : 14;
    kit.material = PINK; face.wall(-INNER, INNER, BASE, 13.4, [arch], N, { depth: FACE, reveal: TRIM });
    for (const e of [-1, 1]) kit.quad(face.at(e * INNER, BASE, 0), face.at(e * INNER, 13.4, 0), face.at(e * INNER, 13.4, -FACE), face.at(e * INNER, BASE, -FACE), v3(e, 0, 0));
    let y = BASE; NAVE.forEach((row, i) => { const next = i < 2 ? (row[0].spring + NAVE[i + 1][0].y0) / 2 : 13.4; kit.material = TRIM; f.wall(-INNER, INNER, y, next, row, n, { depth: 0.2, reveal: TRIM, back: 'glass' }); y = next; });
    if (!detail) { for (const [i, row] of NAVE.entries()) for (const o of row) glazed(f, o, o.u ? 3 : 4, i < 2 ? 3 : 4, -0.17); kit.material = TRIM; face.surround(arch, 0.32, 0.06, N, false); for (const t of [7.07, 9.32]) f.block(-2.5, 2.5, t, t + 0.12, 0, 0.1); }
  }
  // its top, a bow between two scrolls with a small crest
  const m = T ? 2 : detail ? 4 : 10, bow = Array.from({ length: m + 1 }, (_, i) => { const u = -2.3 + 4.6 * i / m; return [u, 14.12 - 0.47 * (u / 2.3) ** 2] as const; }), top: (readonly [number, number])[] = [[-INNER, 13.65], ...bow, [INNER, 13.65]], back = 0.6, d = T ? 0 : FACE;
  for (let i = 0; i < top.length - 1; i++) {
    const [[u0, y0], [u1, y1]] = [top[i], top[i + 1]]; kit.material = PINK;
    kit.quad(f.at(u0, 13.4, d), f.at(u1, 13.4, d), f.at(u1, y1, d), f.at(u0, y0, d), f.out); kit.quad(f.at(u0, 13.1, -back), f.at(u1, 13.1, -back), f.at(u1, y1, -back), f.at(u0, y0, -back), f.out.clone().negate());
    kit.material = TRIM; kit.quad(f.at(u0, y0, d), f.at(u1, y1, d), f.at(u1, y1, -back), f.at(u0, y0, -back), v3(0, 1, 0));
  }
  kit.material = PINK; for (const e of [-1, 1]) kit.quad(f.at(e * INNER, 13.1, d), f.at(e * INNER, 13.65, d), f.at(e * INNER, 13.65, -back), f.at(e * INNER, 13.1, -back), v3(e, 0, 0));
  if (!T) {
    kit.material = TRIM; for (const e of [-1, 1]) { boss(f, e * 2.66, 13.75, 0.55, -back, d + 0.12, detail ? 6 : 14); if (!detail) boss(f, e * 2.66, 13.75, 0.22, d, d + 0.2, 10); }
    boss(f, 0, 14.35, 0.36, -0.2, d + 0.1, detail ? 6 : 12); if (!detail) for (const e of [-1, 1]) boss(f, e * 0.55, 14.2, 0.2, -0.2, d + 0.06, 8);
    // the pylons: a tapering band down each, the mask over it
    for (const e of [-1, 1]) { const u = e * (HALF - 1.05), o = 0.35; kit.material = TRIM; f.block(u - 1.05, u + 1.05, 12.3, 12.45, o, o + 0.08); kit.quad(f.at(u - 0.28, 5.4, o + 0.05), f.at(u + 0.28, 5.4, o + 0.05), f.at(u + 0.47, 12.3, o + 0.05), f.at(u - 0.47, 12.3, o + 0.05), f.out); for (const t of [-1, 1]) kit.quad(f.at(u + t * 0.28, 5.4, o), f.at(u + t * 0.47, 12.3, o), f.at(u + t * 0.47, 12.3, o + 0.05), f.at(u + t * 0.28, 5.4, o + 0.05), v3(t, 0, 0)); if (!detail) mask(kit, f, u, 14, o); else boss(f, u, 14, 0.5, o, o + 0.2, 6); }
  }
  kit.material = 'stone'; f.block(-6.95, 6.95, BASE, 4.95, 0, 0.8); ledge(f, -HALF, HALF, BASE, 4.95, 0.42, detail);
  if (T) { kit.material = 'door'; for (const [u, w] of [[-4.2, 1.1], [0, 1.95], [4.2, 1.1]]) f.panel(u - w / 2, u + w / 2, 1.42, 4, 0.05); return; }
  balcony(f, 0, 5.9, 4.97, 'stone', 0.74, 0.62);
  for (const [u, w] of [[-4.2, 1.1], [0, 1.95], [4.2, 1.1]]) {
    kit.material = 'door'; f.panel(u - w / 2, u + w / 2, 1.42, 4, 0.05);
    kit.material = 'white'; f.block(u - w / 2 - 0.2, u - w / 2, 1.42, 4.2, 0, 0.12); f.block(u + w / 2, u + w / 2 + 0.2, 1.42, 4.2, 0, 0.12); f.block(u - w / 2, u + w / 2, 4, 4.2, 0, 0.12);
    if (!detail) { kit.material = 'glass'; const k = w > 1.5 ? 4 : 2; for (let i = 0; i < k; i++) for (const [a, t] of [[2, 2.75], [2.85, 3.85]]) f.panel(u - w / 2 + (i + 0.16) * w / k, u - w / 2 + (i + 0.84) * w / k, a, t, 0.07); }
    kit.material = 'stone'; for (let i = 0; i < 3; i++) f.block(u - w / 2 - 0.3 - i * 0.12, u + w / 2 + 0.3 + i * 0.12, 0.72 + (2 - i) * 0.233, 0.72 + (3 - i) * 0.233, i ? i * 0.3 : 0, (i + 1) * 0.3);
  }
  if (detail) return;
  for (const u of [-7.35, 7.35]) { kit.material = 'timber'; f.panel(u - 0.5, u + 0.5, 2.3, 3.65, 0.05); kit.material = TRIM; f.panel(u - 0.43, u + 0.43, 2.37, 3.58, 0.07); }
  for (const u of [-5.25, -3.1, 3.1, 5.25]) { kit.material = 'iron'; f.block(u - 0.03, u + 0.03, 3.2, 3.3, 0, 0.3); f.block(u - 0.16, u + 0.16, 3.62, 3.7, 0.12, 0.44); kit.material = 'glassClear'; f.block(u - 0.12, u + 0.12, 3.3, 3.62, 0.16, 0.4); }
  kit.material = 'stone'; steps(f, 0, 5.9, 0.72, ground, detail, { landing: 1.1, run: 0.3, rise: 0.2 });
}
export const sousaBastos1914: Builder = (kit, it, ground, detail) => {
  const foot = footOf(ground, [LEFT, BACK, RIGHT, 0]), T = detail === 2, body: Skin = { wall: 'plaster', trim: 'stone', roof: 'tile' };
  front14(kit, foot, ground, detail);
  // the rooms over the foyer, flat behind the parapet
  kit.material = 'plaster'; facade(kit, RIGHT, (FRONT - THICK - 5.3) / 2, 1, 0).panel(-(5.3 + FRONT - THICK) / 2, (5.3 + FRONT - THICK) / 2, foot, 13.1, 0);
  kit.material = 'gravel'; kit.quad(v3(HALL, 13.1, -5.3), v3(RIGHT, 13.1, -5.3), v3(RIGHT, 13.1, FRONT), v3(HALL, 13.1, FRONT), v3(0, 1, 0));
  for (const [u0, u1] of [[-TOWER, -INNER], [INNER, TOWER]]) { kit.material = PINK; facade(kit, MID, FRONT - 0.3, 0, -1).panel(-u1, -u0, 13.1, 13.4, 0); kit.material = TRIM; const [p, q] = [u0 + MID, u1 + MID]; kit.quad(v3(p, 13.4, FRONT), v3(q, 13.4, FRONT), v3(q, 13.4, FRONT - 0.3), v3(p, 13.4, FRONT - 0.3), v3(0, 1, 0)); }
  // the hall and the lantern that aired it
  wing(kit, { box: [HALL, STAGE + 0.05, RIGHT, -5.3], eaves: 13.1, rise: 3, roof: 'gable', along: 'z', over: 0.2, skin: body, cellar: false }, ground, detail);
  if (!T) wing(kit, { box: [(HALL + RIGHT) / 2 - 0.9, -14.2, (HALL + RIGHT) / 2 + 0.9, -10.2], foot: 15.2, eaves: 16.9, rise: 0.5, roof: 'gable', along: 'z', over: 0.2, skin: body, cellar: false }, ground, detail);
  // the stairs to the boxes, their tower, the wing of the dressing rooms, the stage
  const w = (MID - HALF - PARTY) / 2, n = facade(kit, (PARTY + MID - HALF) / 2, -0.5, 0, 1);
  kit.material = PINK; n.panel(-w, w, foot, 13.1, 0);
  if (!T) for (const [a, t] of [[3.85, 4.4], [5.3, 6.65], [7.5, 8.9], [9.8, 11.15]]) { kit.material = 'glass'; n.panel(-0.5, 0.5, a, t, 0.05); kit.material = TRIM; n.panel(-0.03, 0.03, a, t, 0.07); if (!detail) { for (const y of [a, t]) n.panel(-0.6, 0.6, y - 0.05, y + 0.05, 0.08); for (const u of [-0.55, 0.55]) n.panel(u - 0.05, u + 0.05, a, t, 0.08); } }
  if (!T) { kit.material = 'door'; n.panel(-0.5, 0.5, foot + 1, 2.4, 0.05); }
  kit.material = 'plaster'; facade(kit, PARTY, -5.45, -1, 0).panel(-4.95, 4.95, foot, 13.1, 0);
  facade(kit, (WING + HALL) / 2, -10.4, 0, -1).panel(-(HALL - WING) / 2, (HALL - WING) / 2, foot, 13.1, 0);
  kit.material = 'gravel'; kit.quad(v3(PARTY, 13.1, -10.4), v3(HALL, 13.1, -10.4), v3(HALL, 13.1, FRONT), v3(PARTY, 13.1, FRONT), v3(0, 1, 0));
  wing(kit, { box: [LEFT, -13.4, WING, -10.4], eaves: 19.9, rise: 0.4, roof: 'flat', parapet: 0.4, skin: { ...body, roof: 'gravel' }, cellar: false }, ground, detail);
  wing(kit, { box: [LEFT, BACK, WING, -13.4], eaves: 17.8, rise: 1.5, roof: 'hip', along: 'z', over: 0.25, skin: body, cellar: false }, ground, detail);
  wing(kit, { box: [WING, BACK, RIGHT, STAGE], eaves: 19, rise: 2.25, roof: 'hip', along: 'x', over: 0.25, skin: body, cellar: false }, ground, detail);
  corner(kit, ground, detail);
};
