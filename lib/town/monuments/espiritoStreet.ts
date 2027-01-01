import { tiled } from './medievalParts.ts';
import { facade, rail, shaped, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// The street front of Espírito Santo: x along the street, heights over the college's floor.
//   MEASURED off four photographs of 2025 solved together (library/coimbra/photos/commons/espirito-santo-sofia, 02, 04, 05, 07; 1.2-1.9 px),
//   scaled by the present footprint: the long part within 0.1 m, the arched one within 0.15 m by its right half, the rest even about its middle.
//   Both parts stand in one plane: the photographs give a step of 0.03 ± 0.04 m, the eaves of the laser survey lie in one line too.
//   The photograph of 1900-38 (alta-355) shows the same front with other doors, the sills of its two end windows among them.
//   SIMPLIFIED: the carved crests over the windows, the grilles, the pierced brick of the parapet.
// Dossier: sites/coimbra-timeline/dossiers/today/rua-da-sofia/colleges.md
/** Its ends and the joint of its two parts. */
export const ESPIRITO = { left: -34.8, join: -9.4, right: 25.87 };
const MIDDLE = -22, BAY = 5.3, SLAB = 5.15, LOFT = 8.95, GABLE = 2.7;
/** The strings and cornices that hide the joints of the storeys. */
const STRING = 8.42;

type Hole = {
  u: number; half: number; y0: number; spring: number; rise?: number;
  /** What closes it: glass if not said. */
  back?: string; /** Panes across and up. */ bars?: readonly [number, number]; /** Width of the stone band round it. */ band?: number; /** With a band below it too. */ sill?: boolean;
};
/** A storey of wall with its openings cut out, left to right, none over another: each has its reveal, its panes and its stone band. */
function storey(f: Facade, from: number, to: number, y0: number, y1: number, wall: string, stone: string, holes: readonly Hole[], detail: Detail, depth = .14) {
  const { kit } = f, n = detail === 0 ? 8 : 4, sorted = [...holes].sort((a, b) => a.u - b.u).map((o) => ({ ...o, rise: o.rise ?? 0 }));
  kit.material = wall;
  if (detail === 0) f.wall(from, to, y0, y1, sorted, n, { depth, reveal: stone });
  else f.panel(from, to, y0, y1, 0);
  for (const [i, o] of sorted.entries()) {
    const { u, half, spring, rise, band = 0 } = o, l = u - half, r = u + half, back = o.back ?? 'glass';
    if (detail === 2) { if (i % 2) continue; kit.material = back; f.panel(l, r, o.y0, spring + rise * .6, .12); continue; }
    if (detail === 1) {
      if (band) { kit.material = stone; const y = o.y0 - (o.sill ? band : 0); if (rise) f.fill({ u, half: half + band, y0: y, spring, rise: rise + band }, .04, n); else f.panel(l - band, r + band, y, spring + band, .04); }
      kit.material = back; f.fill(o, .08, n); continue;
    }
    kit.material = back; f.fill(o, -depth, n);
    if (o.bars) {
      kit.material = 'white';
      const [across, up] = o.bars, d = .03 - depth, top = rise ? spring : spring - .01;
      for (let k = 0; k <= across; k++) { const x = Math.min(r - .03, Math.max(l + .03, l + 2 * half * k / across)); f.panel(x - .03, x + .03, o.y0, !rise ? top : k === 0 || k === across ? spring + rise * .45 : spring + rise - .02, d); }
      for (let k = 0; k <= up; k++) { const y = Math.min(top - .02, Math.max(o.y0 + .03, o.y0 + (top - o.y0) * k / up)); f.panel(l, r, y - .025, y + .025, d + .004); }
    }
    if (!band) continue;
    kit.material = stone;
    if (rise) f.surround(o, band, .05, n);
    else { f.block(l - band, l, o.y0, spring, 0, .05, false); f.block(r, r + band, o.y0, spring, 0, .05, false); f.block(l - band, r + band, spring, spring + band, 0, .05); }
    if (o.sill) f.block(l - band, r + band, o.y0 - band * .8, o.y0, 0, .08);
  }
}

/** A carved crest over a window, only its outline: a shell between two leaves. */
function crest(f: Facade, u: number, y: number, k: number) {
  shaped(f, u, [[.5 * k, y - .12], [.44 * k, y + .02], [.24 * k, y + .1 * k], [.2 * k, y + .24 * k], [.12 * k, y + .34 * k], [.02, y + .38 * k]], 0, .1);
}

/** The part by Carmo: arches in white ashlar, two tiled storeys over them, balconies, a pediment, a parapet of pierced brick with urns. */
function arches(kit: MeshKit, low: number, top: number, detail: Detail, year: number) {
  const { left, join } = ESPIRITO, f = facade(kit, 0, 0, 0, 1), inner = [MIDDLE - BAY, MIDDLE + BAY], lime = 'limeFaint', tile = 'limeSmoke';
  // the axes stand 2 + 3 + 2, the wide arch of each side next to the middle
  const axes = [-9.65, -7.3, -3.1, 0, 3.1, 7.3, 9.65].map((d) => MIDDLE + d), closed = 'door';
  storey(f, left, join, low, SLAB - .15, lime, lime, axes.map((u, i): Hole => i % 2
    ? { u, half: .93, y0: .04, spring: 2.7, rise: .6, band: .2, back: i === 5 ? closed : 'glass' }
    // the end windows have sills; the left one is open to the ground today
    : { u, half: .62, y0: i === 6 || (i === 0 && year < 2026) ? .86 : .04, spring: 2.8, rise: .3, band: .2, sill: i === 6 || (i === 0 && year < 2026), bars: i === 0 || i === 6 ? [2, 3] : undefined }), detail, .22);
  storey(f, left, join, SLAB - .15, LOFT - .15, tile, lime, axes.map((u) => ({ u, half: .57, y0: SLAB, spring: 7.38, rise: .26, band: .2, bars: [2, 4] })), detail);
  storey(f, left, join, LOFT - .15, top, tile, lime, axes.map((u, i) => i > 1 && i < 5
    ? { u, half: .57, y0: LOFT, spring: 11.1, rise: .26, band: .2, bars: [2, 4] } : { u, half: .57, y0: 9.77, spring: 11.1, rise: .26, band: .2, sill: true, bars: [2, 3] }), detail);
  kit.material = tile;
  shaped(f, MIDDLE, [[BAY, top], [0, top + GABLE]], -.26, .01, true);
  tiled(kit, [inner[0], -6.8, inner[1], -.1], top, top + GABLE, 'z', detail, { ends: ['gable', 'open'], over: 0, wall: lime });
  if (detail === 2) return;
  // the piers: those at the ends stand on plinths
  const piers = [[left, left + 1.08], [inner[0] - .5, inner[0] + .5], [inner[1] - .5, inner[1] + .5], [join - 1.08, join]];
  kit.material = lime;
  for (const [i, [a, b]] of piers.entries()) {
    f.block(a, b, low, top - .42, 0, .12);
    if (i % 3) continue;
    f.block(a - .1, b + .08, low, 1.66, 0, .22); f.block(a - .14, b + .1, 1.66, 1.8, 0, .27);
  }
  // a string under each tiled storey, in line with the balconies
  for (let i = 0; i < 3; i++) for (const y of i === 1 ? [SLAB] : [SLAB, LOFT]) f.block(piers[i][1], piers[i + 1][0], y - (y === SLAB ? .17 : .33), y - .02, 0, .06);
  for (const [a, b, y] of [[piers[0][1] + .4, piers[1][0] - .1, SLAB], [MIDDLE - 4.7, MIDDLE + 4.7, SLAB], [piers[2][1] + .1, piers[3][0] - .4, SLAB], [MIDDLE - 4.7, MIDDLE + 4.7, LOFT]]) {
    kit.material = 'stone'; f.block(a, b, y - .18, y, 0, .64); f.block(a + .1, b - .1, y - .34, y - .18, 0, .4);
    rail(f, a + .03, b - .03, y, 1, .58, 'shutter', detail, false);
  }
  kit.material = lime;
  if (detail === 0) for (const u of axes) {
    crest(f, u, 7.84, 1); crest(f, u, 11.56, .8);
    // a moulding round the head of each arch
    const wide = axes.indexOf(u) % 2 === 1;
    f.surround({ u, half: wide ? 1.13 : .82, y0: 0, spring: wide ? 2.7 : 2.8, rise: wide ? .8 : .5 }, .08, .1, 8, false);
  }
  kit.material = 'stone';
  f.block(left, join, top - .84, top - .74, 0, .15);
  f.block(left, join, top - .42, top - .2, 0, .2);
  f.block(left, join, top - .2, top, 0, .38);
  // the raking cornice of the pediment
  for (const s of [-1, 1]) {
    const p = (u: number, y: number, d: number) => f.at(MIDDLE + s * u, top + y, d), thick = .26, a = BAY + .2, d = .24, up = v3(s * GABLE, BAY, 0).normalize();
    kit.quad(p(a, 0, d), p(0, GABLE + .1, d), p(0, GABLE + .1 - thick, d), p(a - thick * BAY / GABLE, 0, d), f.out);
    kit.quad(p(a, 0, d), p(0, GABLE + .1, d), p(0, GABLE + .1, -.3), p(a, 0, -.3), up);
    kit.quad(p(a - thick * BAY / GABLE, 0, d), p(0, GABLE + .1 - thick, d), p(0, GABLE + .1 - thick, 0), p(a - thick * BAY / GABLE, 0, 0), up.clone().negate());
  }
  for (const [x0, x1] of [[left, inner[0] - .35], [inner[1] + .35, join]]) {
    const box = (a: number, b: number, y0: number, y1: number, d0: number, d1: number) => {
      const c = [[a, d1], [b, d1], [b, d0], [a, d0]] as const, m = f.at((a + b) / 2, 0, (d0 + d1) / 2);
      for (let i = 0; i < 4; i++) { const [p, q] = [c[i], c[(i + 1) % 4]], g = f.at(p[0], y0, p[1]), h = f.at(q[0], y0, q[1]); kit.quad(g, h, f.at(q[0], y1, q[1]), f.at(p[0], y1, p[1]), g.clone().add(h).multiplyScalar(.5).sub(m).setY(0)); }
      for (const [y, s] of [[y1, 1], [y0, -1]]) kit.quad(f.at(a, y, d0), f.at(b, y, d0), f.at(b, y, d1), f.at(a, y, d1), v3(0, s, 0));
    };
    kit.material = 'brick';
    if (detail) f.block(x0, x1, top, top + .86, -.22, .02);
    else {
      box(x0, x1, top, top + .16, -.24, .04); box(x0, x1, top + .74, top + .86, -.24, .04);
      const n = Math.round((x1 - x0) / .36);
      for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n; box(x - .1, x + .1, top + .16, top + .74, -.18, -.02); }
    }
    kit.material = 'stone'; box(x0, x1, top + .86, top + .98, -.3, .1);
    for (const x of [x0 + .4, x1 - .4]) {
      kit.material = lime; box(x - .36, x + .36, top, top + 1.12, -.46, .12);
      kit.material = 'stone'; if (!detail) box(x - .42, x + .42, top + 1.06, top + 1.16, -.52, .18);
      kit.material = 'brick';
      const at = f.at(x, 0, -.17), m = detail ? 6 : 10, rim = (y: number, r: number) => Array.from({ length: m }, (_, i) => { const t = i * Math.PI * 2 / m; return v3(at.x + Math.cos(t) * r, y, at.z + Math.sin(t) * r); });
      const urn = detail ? [[0, .14], [.6, .3]] : [[0, .19], [.07, .19], [.13, .09], [.22, .1], [.36, .25], [.5, .29], [.58, .24], [.62, .31], [.67, .31]];
      for (let i = 1; i < urn.length; i++) kit.loft(rim(top + 1.12 + urn[i - 1][0], urn[i - 1][1]), rim(top + 1.12 + urn[i][0], urn[i][1]), [false, i === urn.length - 1]);
    }
  }
}

type Pane = [axis: number, sill: number, head: number, half: number];
/** Windows of the long part in both years, by storeys up from the street. */
const LOW: Pane[] = [[-3, 3.3, 4.4, .4], [-.65, 3.3, 4.4, .36], [2.6, 3.3, 4.4, .38]];
/** On alta-355 two more low windows, where the shops now reach up to the string. */
const OLD_LOW: Pane[] = [[10.8, 3.42, 4.5, .36], [15.94, 3.45, 4.5, .4]];
const MAIN: Pane[] = [[2.64, 5.97, 7.4, .46], [6.05, 5.97, 7.4, .52], [10.89, 5.97, 7.03, .38], [14.07, 5.97, 7.24, .5], [19.2, 5.97, 7.03, .4], [23.2, 5.97, 7.35, .55]];
const HIGH: Pane[] = [
  [-7.73, 9.88, 10.35, .2], [-5.46, 9.82, 10.88, .38], [-2.73, 9.72, 11.3, .72], [.51, 9.66, 10.82, .45], [4.46, 9.72, 11.03, .53],
  [9.82, 9.66, 10.82, .42], [12.66, 9.56, 10.4, .3], [14.78, 9.56, 10.77, .46], [19.14, 9.72, 11.14, .7], [23.1, 9.5, 10.82, .6],
];
const BALCONIES: Pane[] = [[-7.78, 5, 7.66, .6], [-2.65, 5, 7.75, .65]];
type Door = [axis: number, half: number, foot: number, head: number, back?: 'glass', bare?: 'bare'];
const PORTAL: Door[] = [[-7.75, .72, 0, 3.45], [-5.68, .69, 0, 3.45]], SHOP: Door[] = [[21.2, .68, .3, 3.55, 'glass'], [23.15, .68, .3, 3.55, 'glass']];
const DOORS_1934: Door[] = [...PORTAL, [-3.07, 1.1, 0, 3.05, , 'bare'], [2.35, .62, 0, 2.42], [10.8, .65, 0, 2.3], [15.95, .7, 0, 2.3], [18.5, 1, 0, 3.4], ...SHOP];
const DOORS_2026: Door[] = [[-7.75, .72, 0, 3.45, 'glass'], PORTAL[1], [-3.05, .65, 0, 2.2, , 'bare'], [3.45, 2.4, .15, 2.45, 'glass', 'bare'], [10.75, 1.8, .15, 2.3, 'glass', 'bare'], [15.18, 1.54, .15, 2.55, 'glass', 'bare'], [18.6, .95, .1, 2.5, 'glass'], ...SHOP];
/** The pilaster in the long part and the one that ends it. */
const PIERS = [[7.3, 8.5], [24.6, 25.87]];

/** The whole front: 1934 and 2026. `top`: the eaves by Carmo, `eaves` those of the long part. */
export function espiritoStreet(kit: MeshKit, low: number, top: number, detail: Detail, year = 1934, eaves = top) {
  const { join, right } = ESPIRITO, now = year === 2026, f = facade(kit, 0, 0, 0, 1), lime = now ? 'limeOld' : 'limeFaint', frame = now ? 'stoneOld' : 'stone';
  arches(kit, low, top, detail, year);
  const pane = ([u, y0, spring, half]: Pane): Hole => ({ u, half, y0, spring, band: half > .25 ? .18 : 0, sill: true, bars: half > .25 ? [half > .6 ? 3 : 2, 3] : undefined });
  const doors = (now ? DOORS_2026 : DOORS_1934).map(([u, half, y0, spring, back = 'door', bare]): Hole =>
    // the portals have their own posts, the doors of 1934 a plain band
    ({ u, half, y0, spring, back: back as string, band: !bare && u > 0 && u < 17 ? .18 : 0 }));
  const holes: Hole[] = [...doors, ...[...LOW, ...(now ? [] : OLD_LOW), ...MAIN, ...HIGH].map(pane), ...BALCONIES.map((o): Hole => ({ ...pane(o), sill: false, bars: [2, 4] })),
    // the café has a second pane over its window
    ...(now ? [{ u: 10.75, half: 1.8, y0: 2.72, spring: 4.45 }] : [])];
  // storey by storey between the pilasters: a door and the window over it lie in different ones
  for (const [a, b, joints] of [[join, -4.5, [4.7]], [-4.5, 7.3, [3.13, 4.7]], [8.5, 17, [2.6, 4.7]], [17, 24.6, [4.7]]] as [number, number, number[]][]) {
    const y = detail ? [low, 4.7, STRING, eaves] : [low, ...joints, STRING, eaves];
    for (let i = 1; i < y.length; i++) storey(f, a, b, y[i - 1], y[i], lime, frame, holes.filter((o) => o.u > a && o.u < b && o.y0 >= y[i - 1] && o.y0 < y[i]), detail);
  }
  const out = .18, p = facade(kit, 0, out, 0, 1);
  for (const [i, [a, b]] of PIERS.entries()) {
    storey(p, a, b, low, eaves - .15, frame, frame, i ? [] : [{ u: 7.8, half: .32, y0: 9.5, spring: 10.5, bars: [2, 3] }], detail);
    for (const [x, s] of [[a, -1], [b, 1]]) kit.quad(v3(x, low, 0), v3(x, eaves - .15, 0), v3(x, eaves - .15, out), v3(x, low, out), v3(s, 0, 0));
    if (detail === 2) continue;
    kit.material = frame;
    f.block(a - .1, Math.min(b + .1, right), low, 1.75, 0, .34);
    f.block(a - .16, Math.min(b + .16, right), 1.75, 2, 0, .4);
  }
  if (detail === 2) return;
  for (const [u, y] of BALCONIES) {
    kit.material = 'stone';
    f.block(u - 1.12, u + 1.12, y - .16, y, 0, .64); f.block(u - 1.04, u + 1.04, y - .26, y - .16, 0, .54);
    for (const e of [-.7, 0, .7]) shaped(facade(kit, u + e, 0, 0, 1), 0, [[.05, y - .56], [.1, y - .46], [.1, y - .26]], 0, .4);
    rail(f, u - 1.09, u + 1.09, y, .94, .58, 'iron', detail, false);
  }
  kit.material = 'stone';
  // two shop fronts in classical stone: posts on consoles under one cornice
  for (const [a, b, posts] of [[-9.0, -4.6, [-8.72, -6.7, -4.8]], [17.3, 24.35, [17.48, 20.1, 22.17, 24.05]]] as [number, number, number[]][]) {
    f.block(a, b, 4.06, 4.2, 0, .46); f.block(a + .06, b - .06, 3.95, 4.06, 0, .34); f.block(a + .1, b - .1, 3.62, 3.95, 0, .14);
    for (const u of posts) { f.block(u - .17, u + .17, low, 3.62, 0, .12); f.block(u - .2, u + .2, low, .42, 0, .17); shaped(f, u, [[.07, 3.3], [.12, 3.45], [.12, 3.95]], .1, .3); }
  }
  kit.material = frame;
  for (const [a, b] of [[join, PIERS[0][0]], [PIERS[0][1], PIERS[1][0]]]) { f.block(a, b, 8.3, 8.44, 0, .14); f.block(a, b, 8.44, 8.56, 0, .26); }
  kit.material = 'stone';
  if (now) f.block(-4.55, PIERS[0][0], 4.64, 4.76, 0, .08);
  if (now) f.block(PIERS[0][1], PIERS[1][0], 4.64, 4.76, 0, .08);
  // the eaves: the tiles run out over the cornice
  f.block(join, right, eaves - .55, eaves - .36, 0, .22); f.block(join, right, eaves - .36, eaves - .17, 0, .34);
  kit.material = 'tile'; f.block(join, right, eaves - .12, eaves + .01, 0, .42);
}
