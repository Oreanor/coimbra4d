import { facade, front, ledge, v3, MeshKit, type Detail, type Facade, type Ground, type Row, type Skin } from './modernParts.ts';
import type { Builder } from '../build.ts';
import { DOWN, turned, UP } from './medievalKit.ts';

/**
 * The first college of São Boaventura on Rua da Sofia, called dos Pimentas. Ticket 461.
 * Plans, elevations and the state in the 18th century: Universidade de Coimbra, Alta e Sofia: planos diretores, pp. 442-443.
 * Roofs by the laser survey of 2024, their edges by the air photographs of 2021 and 2024 (CMC); front by Street View, June 2026.
 * Frame: x along the street to the north, z out to it, heights over the street of today (21.6 m); the survey's own zero is there.
 * The attic with its gable, the balconies and the two square windows of the church came "some years after" 1859: here after 1873.
 * Guess: the roof of the 18th century between its drawn edges, the back walls, the house before the works of 1715 (as after them).
 */
type Q = readonly [number, number];
export const STREET = 21.6;
/** The front wall; the church; the house, its back wall; the strip behind it, to the slanting wall of the plot; the court. */
export const FACE = -0.4, CHURCH = [-18.75, -11.8] as const, HOUSE = [-11.8, 13.3] as const, BACK = -16.4, COURT = [-5, 0.9, -14.4, -12.1] as const;
export const CORNICE = 12.15, EAVES = 13.4, RIDGE = 17.7, REAR = 14.2;
/** The seven axes of the street front and the four of the lane's, m from the front there. */
export const AXES = [-9, -5.7, -2.65, 0.4, 3.45, 6.55, 9.9], LANE = [2.35, 5.9, 8.95, 12.3];
/** From the middle of the college without its church, which this frame counts from, to the middle of all of it. */
const SHIFT = 2.7;
const SPLIT = 1.6, skin: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
/** The weathered stone of the corner strips and the cornice. */
const OLD = 'stoneOld';
const at3 = ([x, z]: Q, y: number) => v3(x, y, z);

/** A wall whose windows stand where they were measured, each axis with its own rows. */
function wallOf(f: Facade, u0: number, u1: number, y0: number, y1: number, axes: readonly { u: number; rows: readonly Row[] }[], detail: Detail, half = 1.25) {
  let from = u0;
  const plain = (a: number, b: number) => { if (b - a > 0.001) { f.kit.material = skin.wall; f.panel(a, b, y0, y1, 0); } };
  for (const { u, rows } of [...axes].sort((a, b) => a.u - b.u)) { plain(from, u - half); front(f, u - half, u + half, y0, y1, rows, skin, detail, { n: 1, cellar: false }); from = u + half; }
  plain(from, u1);
}
/** A corner strip on its pedestal, with the moulding of the cornice. */
function strip(f: Facade, u0: number, u1: number, foot: number, top: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f; kit.material = OLD;
  f.block(u0, u1, foot, top, 0, 0.14); f.block(u0 - 0.1, u1 + 0.1, foot, 1.85, 0, 0.26); f.block(u0 - 0.18, u1 + 0.18, 1.85, 2.2, 0, 0.36);
}
/** A gabled front that rises from the eaves of the house, its roof running back into the slope behind. */
function crossGable(kit: MeshKit, x: number, half: number, eaves: number, top: number, slope: (y: number) => number, detail: Detail, cut?: { y: number; x: number }) {
  const f = facade(kit, x, FACE, 0, 1), e = half + 0.3, low = eaves - 0.3 * (top - eaves) / half, r = v3(x, top, slope(top));
  kit.material = skin.wall;
  kit.tri(f.at(-half, eaves, 0), f.at(half, eaves, 0), f.at(0, top, 0), f.out);
  for (const s of [-1, 1]) {
    kit.material = skin.wall; kit.tri(v3(x + s * half, EAVES - 0.2, FACE), v3(x + s * half, eaves, FACE), v3(x + s * half, eaves, slope(eaves)), v3(s, 0, 0));
    kit.material = 'tile';
    if (!cut) kit.quad(v3(x + s * e, low, FACE + 0.3), v3(x, top, FACE + 0.3), r, v3(x + s * e, low, slope(low)), UP);
    else {
      const z = slope(cut.y), k = (top - eaves) / half, over = top - (cut.x - x) * k, ring = [v3(x, top, FACE + 0.3), v3(x, top, z), ...(s < 0 ? [v3(x - (top - cut.y) / k, cut.y, z)] : [v3(cut.x, over, z), v3(cut.x, over, slope(over))]), v3(x + s * e, low, slope(low)), v3(x + s * e, low, FACE + 0.3)];
      for (let i = 1; i + 1 < ring.length; i++) kit.tri(ring[0], ring[i], ring[i + 1], UP);
      // where the ridge behind is lower than the gable, the gable ends in a wall over it
      if (s < 0) { kit.material = skin.wall; kit.tri(v3(x - (top - cut.y) / k, cut.y, z), v3(cut.x, cut.y, z), v3(x, top, z), v3(0, 0, -1)); kit.tri(v3(cut.x, cut.y, z), v3(cut.x, over, z), v3(x, top, z), v3(0, 0, -1)); kit.tri(v3(cut.x, cut.y, z), v3(cut.x, over, z), v3(cut.x, over, slope(over)), v3(-1, 0, 0)); }
    }
    if (detail < 2) { kit.material = skin.trim; kit.quad(v3(x + s * e, low - 0.25, FACE + 0.28), v3(x, top - 0.25, FACE + 0.28), v3(x, top, FACE + 0.28), v3(x + s * e, low, FACE + 0.28), f.out); kit.quad(v3(x + s * e, low - 0.25, FACE + 0.28), v3(x, top - 0.25, FACE + 0.28), v3(x, top - 0.25, FACE), v3(x + s * e, low - 0.25, FACE), DOWN); }
  }
}

function church(kit: MeshKit, low: number, foot: (x: number, z: number) => number, attic: boolean, detail: Detail) {
  const [a, b] = CHURCH, m = -15.3, f = facade(kit, m, FACE, 0, 1), ua = a - m, ub = b - m, eaves = 11.9, ridge = 13.75, end = -21.6, chancel = [-17.3, -12.9, -25.2] as const;
  // the front: a round-headed portal between twin columns, a hexagon, a gable between two urns
  const spring = 3.7, half = 1.58, wide = 0.95, y = low, street = foot(m, FACE + 0.5);
  kit.material = skin.wall;
  if (detail === 0) f.wall(ua, ub, y, 6, [{ u: 0, half, y0: street, spring, rise: 1.2 }], 10, { depth: 0.55, reveal: skin.trim, back: 'glass' });
  else { f.panel(ua, ub, y, 6, 0); kit.material = 'glass'; f.fill({ u: 0, half, y0: street, spring, rise: 1.2 }, 0.1, detail ? 4 : 8); kit.material = skin.wall; }
  f.panel(ua, ub, 6, 13.2, 0);
  kit.material = skin.wall; kit.tri(f.at(ua + 1, 13.2, 0), f.at(ub - 1, 13.2, 0), f.at(0, 15.4, 0), f.out);
  // (the gable is a wall that stands over the roof: it has a back)
  kit.tri(f.at(ua + 1, 13.2, -0.5), f.at(ub - 1, 13.2, -0.5), f.at(0, 15.4, -0.5), v3(0, 0, -1)); kit.quad(f.at(ua, eaves - 1, -0.5), f.at(ub, eaves - 1, -0.5), f.at(ub, 13.2, -0.5), f.at(ua, 13.2, -0.5), v3(0, 0, -1));
  kit.material = skin.trim;
  for (const s of [-1, 1]) {
    const u = s < 0 ? ua : ub;
    kit.quad(f.at(u, y, 0), f.at(u, y, -0.5), f.at(u, 13.2, -0.5), f.at(u, 13.2, 0), v3(s, 0, 0)); kit.quad(f.at(u, 13.2, 0), f.at(u - s, 13.2, 0), f.at(u - s, 13.2, -0.5), f.at(u, 13.2, -0.5), UP);
    kit.quad(f.at(u - s, 13.2, 0.14), f.at(0, 15.45, 0.14), f.at(0, 15.45, -0.5), f.at(u - s, 13.2, -0.5), UP);
    if (detail === 2) continue;
    kit.quad(f.at(u - s, 12.9, 0.14), f.at(0, 15.15, 0.14), f.at(0, 15.45, 0.14), f.at(u - s, 13.2, 0.14), f.out);
    strip(f, s < 0 ? ua : ub - wide, s < 0 ? ua + wide : ub, y, 11.75, detail); kit.material = OLD; f.block(s < 0 ? ua : ub - wide, s < 0 ? ua + wide : ub, CORNICE, 13.2, 0, 0.16);
    const p = f.at(u - s * wide / 2, 0, -0.2); turned(kit, p.x, p.z, detail === 1 ? [[0.36, 13.2], [0.36, 14.2], [0, 14.9]] : [[0.34, 13.2], [0.22, 13.7], [0.42, 13.85], [0.46, 14.1], [0.38, 14.4], [0.14, 14.6], [0.06, 14.9]], detail ? 4 : 10);
    for (const c of [1.95, 2.45]) { const q = f.at(s * c, 0, 0.34); if (detail === 0) turned(kit, q.x, q.z, [[0.22, street], [0.22, street + 0.75], [0.17, street + 0.8], [0.15, spring - 0.3], [0.22, spring - 0.1], [0.22, spring]], 8); else f.block(s * c - 0.18, s * c + 0.18, street, spring, 0, 0.45); }
    kit.material = skin.trim; f.block(s > 0 ? 1.65 : -2.75, s > 0 ? 2.75 : -1.65, spring, spring + 0.28, 0, 0.6);
    if (detail === 0) { const q = f.at(s * 2.4, 0, 0.3); turned(kit, q.x, q.z, [[0.16, spring + 0.28], [0.2, spring + 0.55], [0, spring + 0.95]], 6); }
  }
  if (detail < 2) { kit.material = OLD; ledge(f, ua - 0.05, ub + 0.05, 11.75, CORNICE, 0.3, detail); kit.material = skin.trim; f.surround({ u: 0, half, y0: spring, spring, rise: 1.2 }, 0.28, 0.2, detail ? 4 : 10); }
  const hexagon = (r: number, d: number, matter: string) => { kit.material = matter; const c = f.at(0, 10.2, d), p = (k: number) => f.at(Math.cos(k * Math.PI / 3) * r, 10.2 + Math.sin(k * Math.PI / 3) * r, d); for (let k = 0; k < 6; k++) kit.tri(c, p(k), p(k + 1), f.out); };
  if (detail < 2) hexagon(1.24, 0.06, skin.trim); hexagon(0.86, 0.1, 'glass');
  if (detail === 0) { kit.material = 'white'; for (const u of [-0.29, 0.29]) f.panel(u - 0.025, u + 0.025, 9.47, 10.93, 0.12); for (const v of [9.85, 10.55]) f.panel(-0.65, 0.65, v - 0.025, v + 0.025, 0.12); }
  if (attic && detail < 2) for (const u of [-1.4, 1.4]) { kit.material = skin.trim; f.panel(u - 0.72, u + 0.72, 6.9, 8.25, 0.05); kit.material = 'glass'; f.panel(u - 0.55, u + 0.55, 7.05, 8.1, 0.08); if (!detail) { kit.material = 'white'; f.panel(u - 0.03, u + 0.03, 7.05, 8.1, 0.1); f.panel(u - 0.55, u + 0.55, 7.55, 7.61, 0.1); } }
  // the nave, the narrower chancel; a roof of tiles along both
  const box = (x0: number, x1: number, z0: number, z1: number) => {
    kit.material = skin.wall;
    kit.quad(v3(x0, y, z0), v3(x0, y, z1), v3(x0, eaves, z1), v3(x0, eaves, z0), v3(-1, 0, 0)); kit.quad(v3(x1, y, z0), v3(x1, y, z1), v3(x1, eaves, z1), v3(x1, eaves, z0), v3(1, 0, 0));
    kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, eaves, z0), v3(x0, eaves, z0), v3(0, 0, -1)); kit.tri(v3(x0, eaves, z0), v3(x1, eaves, z0), v3(m, ridge, z0), v3(0, 0, -1));
    kit.material = 'tile'; const reach = z0 - 0.2, over = 0.25;
    for (const [x, s] of [[x0, -1], [x1, 1]]) { const k = (ridge - eaves) / Math.abs(x - m); kit.quad(v3(x + s * over, eaves - k * over, z1), v3(m, ridge, z1), v3(m, ridge, reach), v3(x + s * over, eaves - k * over, reach), UP); }
  };
  box(a, b, end, FACE - 0.5); box(chancel[0], chancel[1], chancel[2], end - 0.21);
}

/** The street's windows by floor; the small ones over the shops, two rows of larger ones. */
const SMALL: Row = { y: 4.05, t: 5.3, w: 0.52, frame: 0.17, bars: [4, 4] }, MIDDLE: Row = { y: 7.05, t: 8.5, w: 0.52, frame: 0.17, bars: [4, 5] }, UPPER: Row = { y: 9.95, t: 11.5, w: 0.52, frame: 0.17, bars: [4, 5] };
const BALCONY: Row = { y: 8.95, t: 10.75, w: 0.52, rise: 0.8, frame: 0.17, bars: [2, 3], deep: true }, DOOR: Row = { y: 12.35, t: 14.6, w: 0.52, frame: 0.17, bars: [2, 3] };

function house(kit: MeshKit, low: number, foot: (x: number, z: number) => number, attic: boolean, detail: Detail) {
  const [a, b] = HOUSE, f = facade(kit, 0, FACE, 0, 1), top = attic ? EAVES : CORNICE;
  const inGable = (i: number) => i >= 2 && i <= 4;
  wallOf(f, a, b, low, top, AXES.map((u, i) => {
    const door = Math.max(foot(u, FACE + 0.5), low), shop: Row = i === 0 ? { y: door, t: 2.8, w: 0.62, frame: 0.2, back: 'door' } : attic ? i === 1 || i === 4 || i === 6 ? { y: Math.max(0.7, door + 0.3), t: 2.8, w: 0.68, frame: 0.2, bars: [1, 1], deep: true } : { y: door, t: 2.8, w: 0.68, frame: 0.2, bars: [2, 1], deep: true } : { y: 0.9, t: 2.8, w: 0.55, frame: 0.17, bars: [2, 3] };
    return { u, rows: [shop, SMALL, MIDDLE, attic && inGable(i) ? BALCONY : UPPER] };
  }), detail);
  // the lane falls to the back; its upper rows only
  const side = facade(kit, b, FACE, 1, 0), deep = FACE - BACK, sideTop = attic ? EAVES : CORNICE;
  wallOf(side, 0, deep, low, sideTop, LANE.map((u, i) => ({ u, rows: [...(i === 0 && attic ? [{ y: Math.max(foot(b + 0.5, FACE - u), low), t: 2.7, w: 0.62, frame: 0.2, back: 'door' }] : []), attic && i === 3 ? { y: 6.75, t: 8.6, w: 0.55, frame: 0.17, bars: [2, 3] as const, rail: true } : MIDDLE, attic && i === 3 ? { y: 9.75, t: 11.6, w: 0.55, frame: 0.17, bars: [2, 3] as const, rail: true } : UPPER] })), detail);
  const back = facade(kit, 0, BACK, 0, -1);
  wallOf(back, -b, -SPLIT, low, attic ? REAR : CORNICE, [{ u: -9.3, rows: [{ y: 4, t: 5.4, w: 0.5, frame: 0.15, bars: [2, 3] }] }, { u: -6.6, rows: [{ y: 7.05, t: 8.6, w: 0.5, frame: 0.15, bars: [2, 3] }, { y: 10, t: 11.5, w: 0.5, frame: 0.15, bars: [2, 3] }] }], detail);
  if (attic && detail < 2) for (const u of [-10.9, -6.6]) { const y = foot(-u, BACK - 0.5); kit.material = 'door'; back.panel(u - 0.7, u + 0.7, y, y + 2.7, 0.05); }
  if (detail < 2) {
    // (the street front lost its cornice to the attic; it stays on the corner and along the lane)
    kit.material = OLD; ledge(f, attic ? b - 1.15 : a, b + 0.3, CORNICE - 0.4, CORNICE, 0.22, detail); ledge(side, -0.2, deep, CORNICE - 0.4, CORNICE, 0.22, detail); ledge(side, 0, deep, 5.8, 5.95, 0.08, detail);
    strip(f, b - 1.05, b, low, CORNICE - 0.4, detail); strip(side, 0, 1.05, low, CORNICE - 0.4, detail); strip(side, deep - 1.05, deep, low, CORNICE - 0.4, detail);
    if (attic) { f.block(b - 1.05, b, CORNICE, EAVES - 0.3, 0, 0.14); side.block(0, 1.05, CORNICE, EAVES - 0.3, 0, 0.14); }
  }
  // its south wall over the roof of the church
  kit.material = skin.wall; kit.quad(v3(a, 10.5, FACE), v3(a, 10.5, -12.1), v3(a, top, -12.1), v3(a, top, FACE), v3(-1, 0, 0));
  // behind: a strip under one slope, open over the court
  const [c0, c1, c2, c3] = COURT, strip0 = -12.1, end: Q[] = [[a, -20.6], [SPLIT, -18.2]], high = attic ? 13.7 : 11.6, drop = 1.9, tile = (x: number, z: number) => { const e = end[0][1] + (x - a) / (SPLIT - a) * (end[1][1] - end[0][1]); return v3(x, high - drop * (strip0 - z) / (strip0 - e), z); };
  const e = (x: number) => end[0][1] + (x - a) / (SPLIT - a) * (end[1][1] - end[0][1]);
  kit.material = 'tile';
  for (const [x0, x1, z0, z1] of [[a, c0, strip0, e(a)], [c0, c1, c2, e(c0)], [c1, SPLIT, strip0, e(c1)]] as const) kit.quad(tile(x0, z0), tile(x1, z0), tile(x1, x0 === a || x0 === c0 || x0 === c1 ? e(x1) : z1), tile(x0, z1), UP);
  kit.material = skin.wall; const h0 = high - drop;
  kit.quad(at3(end[0], low), at3(end[1], low), at3(end[1], h0), at3(end[0], h0), v3(0, 0, -1)); kit.quad(at3(end[0], low), v3(a, low, strip0), v3(a, high, strip0), at3(end[0], h0), v3(-1, 0, 0)); kit.quad(at3(end[1], low), v3(SPLIT, low, BACK), tile(SPLIT, BACK), at3(end[1], h0), v3(1, 0, 0));
  // the court: four walls down to its floor; of late a roof of glass at the first floor
  const yard = attic ? 6.1 : Math.max(0.2, foot(-2, -13)), rows: Row[] = [{ y: 7.1, t: 8.5, w: 0.5, frame: 0.12, bars: [2, 3] }, { y: 9.4, t: 10.8, w: 0.5, frame: 0.12, bars: [2, 3] }], mx = (c0 + c1) / 2, mz = (c2 + c3) / 2;
  const inner: [Facade, number, number, number][] = [[facade(kit, mx, c3, 0, -1), (c1 - c0) / 2, attic ? 14.75 : CORNICE, 2], [facade(kit, mx, c2, 0, 1), (c1 - c0) / 2, tile(mx, c2).y, 2], [facade(kit, c0, mz, 1, 0), (c3 - c2) / 2, tile(c0, c2).y, 1], [facade(kit, c1, mz, -1, 0), (c3 - c2) / 2, tile(c1, c2).y, 1]];
  for (const [g, h, y1, n] of inner) front(g, -h, h, yard, y1, detail === 2 ? [] : rows, skin, detail, { n, cellar: false });
  kit.material = skin.wall; for (const [x, s] of [[c0, 1], [c1, -1]]) kit.tri(v3(x, tile(x, c2).y, c2), v3(x, tile(x, c2).y, c3), v3(x, high, c3), v3(s, 0, 0));
  kit.material = attic ? 'glass' : 'stoneOld'; kit.quad(v3(c0, yard, c2), v3(c1, yard, c2), v3(c1, yard, c3), v3(c0, yard, c3), UP);
  if (attic) roofs(kit, detail); else oldRoof(kit, detail);
}

/** The roof of the 18th century: a range along the street, hipped into the wing along the lane, both of one height. */
function oldRoof(kit: MeshKit, detail: Detail) {
  const [a, b] = HOUSE, y = CORNICE, r = 15.2, e = 0.45, x = SPLIT, z0 = FACE + e, z1 = BACK - e, x1 = b + e, w = x1 - x, h = w / 2, back = z0 - w, q = (p: Q, y1: number) => at3(p, y1);
  const A: Q = [a, z0], B: Q = [x1, z0], C: Q = [x1, z1], D: Q = [x, z1], E: Q = [x, back], F: Q = [a, back], R1: Q = [a, z0 - h], R2: Q = [x1 - h, z0 - h], R3: Q = [x1 - h, z1 + h];
  kit.material = 'tile';
  kit.quad(q(A, y), q(B, y), q(R2, r), q(R1, r), UP); kit.quad(q(B, y), q(C, y), q(R3, r), q(R2, r), UP); kit.tri(q(C, y), q(D, y), q(R3, r), UP); kit.quad(q(D, y), q(E, y), q(R2, r), q(R3, r), UP); kit.quad(q(E, y), q(F, y), q(R1, r), q(R2, r), UP);
  kit.material = skin.wall; kit.tri(q(A, y), q(F, y), q(R1, r), v3(-1, 0, 0));
  // over the lower strip: the back of the range on both sides of the court, the side of the wing
  for (const [p, t] of [[a, COURT[0]], [COURT[1], x]]) kit.quad(v3(p, 10.5, back), v3(t, 10.5, back), v3(t, y, back), v3(p, y, back), v3(0, 0, -1));
  kit.quad(v3(x, 8.5, z1 + e), v3(x, 8.5, back), v3(x, y, back), v3(x, y, z1 + e), v3(-1, 0, 0));
  if (detail < 2) { kit.quad(v3(a, y, z0), v3(x1, y, z0), v3(x1, y, FACE), v3(a, y, FACE), DOWN); kit.quad(v3(b, y, FACE), v3(x1, y, FACE), v3(x1, y, z1), v3(b, y, z1), DOWN); kit.quad(v3(x, y, z1), v3(b, y, z1), v3(b, y, BACK), v3(x, y, BACK), DOWN); }
}

/** The roofs of today: the higher one to the lane, the lower one by the church, the gabled middle, two dormers, two stacks. */
function roofs(kit: MeshKit, detail: Detail) {
  const [a, b] = HOUSE, e = 0.4, k = (RIDGE - EAVES) / 8.4, crest = FACE - 8.4, y0 = EAVES - e * k, rear = REAR, backK = (RIDGE - rear) / (crest - BACK), end = BACK - 0.45, yEnd = rear - 0.45 * backK;
  const slope = (y: number) => FACE - (y - EAVES) / k, lowRidge = 16.1, lz = slope(lowRidge), step = 14.75, sz = -12.1, x = SPLIT;
  kit.material = 'tile';
  kit.quad(v3(x, EAVES, FACE), v3(b + 0.1, EAVES, FACE), v3(b + 0.1, RIDGE, crest), v3(x, RIDGE, crest), UP); kit.quad(v3(x, RIDGE, crest), v3(b + 0.1, RIDGE, crest), v3(b + 0.1, yEnd, end), v3(x, yEnd, end), UP);
  kit.quad(v3(a, EAVES, FACE), v3(x, EAVES, FACE), v3(x, lowRidge, lz), v3(a, lowRidge, lz), UP); kit.quad(v3(a, lowRidge, lz), v3(x, lowRidge, lz), v3(x, step, sz), v3(a, step, sz), UP);
  kit.material = skin.wall;
  // the end wall of the higher roof, over the lower one
  const W: Q[] = [[lz, lowRidge], [crest, RIDGE], [BACK, rear], [BACK, 11.5], [sz, 11.5], [sz, step]];
  for (let i = 1; i + 1 < W.length; i++) kit.tri(v3(x, W[0][1], W[0][0]), v3(x, W[i][1], W[i][0]), v3(x, W[i + 1][1], W[i + 1][0]), v3(-1, 0, 0));
  kit.quad(v3(a, 11.5, sz), v3(COURT[0], 11.5, sz), v3(COURT[0], step, sz), v3(a, step, sz), v3(0, 0, -1)); kit.quad(v3(COURT[1], 11.5, sz), v3(x, 11.5, sz), v3(x, step, sz), v3(COURT[1], step, sz), v3(0, 0, -1));
  kit.quad(v3(a, EAVES, FACE), v3(a, EAVES, sz), v3(a, step, sz), v3(a, lowRidge, lz), v3(-1, 0, 0));
  // the gable on the lane: a door on a balcony, two windows, two rounds
  const g = facade(kit, b, FACE, 1, 0);
  kit.quad(g.at(0, EAVES, 0), g.at(8.4, EAVES, 0), g.at(8.4, RIDGE, 0), g.at(0, EAVES, 0), g.out); kit.quad(g.at(8.4, EAVES, 0), g.at(FACE - BACK, EAVES, 0), g.at(FACE - BACK, rear, 0), g.at(8.4, RIDGE, 0), g.out);
  const pane = (f: Facade, u: number, w: number, y: number, t: number, across: number, up: number, d = 0.05) => { if (detail === 2) { kit.material = 'glass'; f.panel(u - w, u + w, y, t, d); return; } kit.material = skin.trim; f.panel(u - w - 0.16, u + w + 0.16, y - 0.14, t + 0.16, d); kit.material = 'glass'; f.panel(u - w, u + w, y, t, d + 0.03); if (detail) return; kit.material = 'white'; for (let i = 1; i < across; i++) f.panel(u - w + 2 * w * i / across - 0.025, u - w + 2 * w * i / across + 0.025, y, t, d + 0.05); for (let i = 1; i < up; i++) f.panel(u - w, u + w, y + (t - y) * i / up - 0.025, y + (t - y) * i / up + 0.025, d + 0.05); };
  const iron = (f: Facade, u: number, w: number, y: number, out = 0.5) => { if (detail === 2) return; kit.material = skin.trim; f.block(u - w, u + w, y - 0.16, y, 0, out); kit.material = 'iron'; if (detail) { f.panel(u - w, u + w, y + 0.9, y + 0.98, out - 0.04); return; } f.panel(u - w, u + w, y + 0.92, y + 0.98, out - 0.04); f.panel(u - w, u + w, y + 0.06, y + 0.1, out - 0.04); const n = Math.round(w * 2 / 0.16); for (let i = 0; i <= n; i++) { const c = u - w + 2 * w * i / n; f.panel(c - 0.012, c + 0.012, y, y + 0.95, out - 0.04); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const d = out * (i + 0.5) / 3; kit.quad(f.at(u + s * w, y, d - 0.012), f.at(u + s * w, y, d + 0.012), f.at(u + s * w, y + 0.95, d + 0.012), f.at(u + s * w, y + 0.95, d - 0.012), v3(f.out.z * s, 0, -f.out.x * s)); } };
  const low0 = CORNICE + 0.3; pane(g, 4.7, 0.5, 12.75, 14.2, 4, 4); pane(g, 11.3, 0.5, 12.75, 14.2, 4, 4); pane(g, 8, 0.5, low0, 14.7, 2, 3); iron(g, 8, 1.1, low0);
  if (detail < 2) for (const u of [6.5, 9.55]) { const ring = (r: number, d: number, matter: string) => { kit.material = matter; const p = (i: number) => g.at(u + Math.cos(i * Math.PI / 5) * r, 14.65 + Math.sin(i * Math.PI / 5) * r, d); for (let i = 0; i < 10; i++) kit.tri(g.at(u, 14.65, d), p(i), p(i + 1), g.out); }; ring(0.42, 0.05, skin.trim); ring(0.26, 0.08, 'glass'); }
  // the middle of the front goes up into a gable of three doors over a long balcony
  const mid = 0.4, half = 5.1, up = 15.45, f = facade(kit, 0, FACE, 0, 1);
  kit.material = skin.wall; f.panel(mid - half, mid + half, EAVES, up, 0); crossGable(kit, mid, half, up, RIDGE - 0.15, slope, detail, { y: lowRidge, x: SPLIT });
  for (const u of AXES.slice(2, 5)) { pane(f, u, DOOR.w, DOOR.y, DOOR.t, 2, 3); if (!detail) iron(f, u, 0.62, DOOR.y, 0.26); }
  iron(f, 0.43, 4.1, 8.93, 0.75); if (!detail) { kit.material = skin.trim; for (const u of [-3.4, -0.9, 1.7, 4.3]) f.block(u - 0.12, u + 0.12, 8.35, 8.77, 0, 0.55); }
  if (detail < 2) { kit.material = skin.trim; for (const s of [-1, 1]) f.block(mid + s * half - 0.22, mid + s * half + 0.22, EAVES, up, 0, 0.1); const n = detail ? 6 : 14; for (const [r, d, matter] of [[0.45, 0.05, skin.trim], [0.32, 0.07, 'white']] as const) { kit.material = matter; const p = (i: number) => f.at(mid + Math.cos(i / n * 2 * Math.PI) * r, 16.2 + Math.sin(i / n * 2 * Math.PI) * r, d); for (let i = 0; i < n; i++) kit.tri(f.at(mid, 16.2, d), p(i), p(i + 1), f.out); } }
  for (const u of [AXES[0], AXES[6]]) { kit.material = skin.wall; f.panel(u - 0.85, u + 0.85, EAVES - 0.3, 14.8, 0); crossGable(kit, u, 0.85, 14.8, 15.35, slope, detail); pane(f, u, 0.5, DOOR.y, DOOR.t - 0.1, 2, 3); if (!detail) iron(f, u, 0.62, DOOR.y, 0.26); }
  // the eaves, broken by the gable and the dormers
  for (const [p, q] of [[a, AXES[0] - 0.9], [AXES[0] + 0.9, mid - half - 0.22], [mid + half + 0.22, AXES[6] - 0.9], [AXES[6] + 0.9, b + 0.1]]) {
    kit.material = 'tile'; kit.quad(v3(p, y0, FACE + e), v3(q, y0, FACE + e), v3(q, EAVES, FACE), v3(p, EAVES, FACE), UP);
    if (detail < 2) { kit.material = skin.trim; f.block(p, q, y0 - 0.2, y0, 0, e - 0.05); }
  }
  // the kitchen's stack and a smaller one
  for (const [c0, c1, z0, z1, h] of detail === 2 ? [[10, 12.4, -16.2, -14.4, 16.9]] : [[10, 12.4, -16.2, -14.4, 16.9], [2, 4, -15.1, -13.7, 17.2]]) {
    const mx = (c0 + c1) / 2, mz = (z0 + z1) / 2, w = (c1 - c0) / 2, d = (z1 - z0) / 2; kit.material = skin.wall;
    for (const [nx, nz, l, o] of [[0, 1, w, d], [0, -1, w, d], [1, 0, d, w], [-1, 0, d, w]]) facade(kit, mx + nx * o, mz + nz * o, nx, nz).panel(-l, l, 13.5, h, 0);
    kit.material = 'tile'; const p = (sx: number, sz: number) => v3(mx + sx * (w + 0.12), h - 0.05, mz + sz * (d + 0.12)), t = v3(mx, h + 0.4, mz);
    for (const [s, r] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) kit.tri(p(s[0], s[1]), p(r[0], r[1]), t, UP);
  }
}

/** Today's levels hold where the street has come up to them; before that the house stood on the lower street. */
export const boaventuraSofia: Builder = (kit, it, ground, detail, year) => {
  const floor = it.floor ?? STREET, base = floor >= 21 ? STREET - floor : 0;
  const own = new MeshKit(), lift: Ground = (x, z) => ground(x + SHIFT, z) - base;
  const corners: Q[] = [[-18.75, 0], [13.3, 0], [13.3, -16.4], [1.6, -18.2], [-11.8, -20.6], [-12.9, -25.2], [-17.3, -25.2]], low = Math.min(0, ...corners.map(([x, z]) => lift(x, z))) - 1;
  church(own, low, lift, year > 1873, detail); house(own, low, lift, year > 1873, detail);
  for (const [matter, geometry] of own.finish()) {
    const p = geometry.getAttribute('position'), at = (i: number) => v3(p.getX(i) + SHIFT, p.getY(i) + base, p.getZ(i));
    kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2));
  }
};
export const BOAVENTURA_SOFIA_KINDS: Record<string, Builder> = { boaventuraSofia };
