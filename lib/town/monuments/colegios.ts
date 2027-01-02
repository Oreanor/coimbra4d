import { upright } from '../glazing.ts';
import type { Builder } from '../build.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { boxFaces, facade, flatTop, footOf, front, ledge, rail, shaped, v3, window, wing, type Box, type Detail, type Facade, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

/*
 * Two colleges by Rua do Brasil (ticket 382), both from the laser survey of 2024 and the air photograph of 2025. Dossier: dossiers/today/colegios-rua-do-brasil.
 * Rainha Santa Isabel, 1941: fronts by the college's own old photographs (coimbra-211 and its page) and by the one from the street gate.
 * São Teotónio, 1963: fronts to Rua do Brasil and Ladeira do Seminário by Street View, June and September 2026. The sides to the courts are GUESSED from those.
 */
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
type P = readonly [number, number];

type Hole = { u: number; y0: number; top: readonly P[] };
/** The head of an opening: a full arch, or flat with its corners rounded by `r`. */
const arched = (u: number, half: number, spring: number, n = 10): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [u + half * Math.cos(t), spring + half * Math.sin(t)]; });
const eased = (u: number, half: number, head: number, r: number, n = 5): P[] => [-1, 1].flatMap(s => Array.from({ length: n + 1 }, (_, i): P => { const t = Math.PI / 2 * (s < 0 ? i / n : 1 - i / n); return [u + s * (half - r + r * Math.cos(t)), head - r + r * Math.sin(t)]; }));
/** A wall with holes of any head cut through it, `depth` thick. */
function pierced(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], depth: number, reveal: string, back?: string) {
  const { kit, at, out, panel } = f, wall = kit.material, side = at(1, 0, 0).sub(at(0, 0, 0)); let from = u0;
  for (const h of holes) {
    const a = h.top[0][0], b = h.top[h.top.length - 1][0], [ya, yb] = [h.top[0][1], h.top[h.top.length - 1][1]];
    kit.material = wall; panel(from, a, y0, y1, 0); if (h.y0 > y0) panel(a, b, y0, h.y0, 0);
    for (let i = 0; i + 1 < h.top.length; i++) { const [p, q] = [h.top[i], h.top[i + 1]]; kit.quad(at(...p, 0), at(...q, 0), at(q[0], y1, 0), at(p[0], y1, 0), out); }
    kit.material = reveal;
    kit.quad(at(a, h.y0, 0), at(a, ya, 0), at(a, ya, -depth), at(a, h.y0, -depth), side); kit.quad(at(b, h.y0, 0), at(b, yb, 0), at(b, yb, -depth), at(b, h.y0, -depth), side.clone().negate());
    kit.quad(at(a, h.y0, 0), at(b, h.y0, 0), at(b, h.y0, -depth), at(a, h.y0, -depth), UP);
    for (let i = 0; i + 1 < h.top.length; i++) { const [p, q] = [h.top[i], h.top[i + 1]]; kit.quad(at(...p, 0), at(...q, 0), at(...q, -depth), at(...p, -depth), side.clone().multiplyScalar(q[1] - p[1]).add(v3(0, p[0] - q[0], 0))); }
    if (back) { kit.material = back; for (let i = 0; i + 1 < h.top.length; i++) { const [p, q] = [h.top[i], h.top[i + 1]]; if (q[0] - p[0] > 1e-6) kit.quad(at(p[0], h.y0, -depth), at(q[0], h.y0, -depth), at(...q, -depth), at(...p, -depth), out); } }
    from = b;
  }
  kit.material = wall; panel(from, u1, y0, y1, 0);
}
/** An opening of Rainha Santa Isabel: its middle, half its width, sill and head; `door`: down to the floor, no sill. */
type Light = { u: number; w: number; y: number; t: number; door?: boolean };
/** A wall with its openings just where they were measured: those by the ground are cut through it, those above laid on it. */
function measured(f: Facade, u0: number, u1: number, y0: number, y1: number, lights: readonly Light[], detail: Detail) {
  const { kit, panel, at, out } = f, part = 5.9, low = lights.filter(l => l.y < 4).sort((a, b) => a.u - b.u);
  kit.material = 'white';
  if (detail > 0 || !low.length) panel(u0, u1, y0, y1, 0);
  else { pierced(f, u0, u1, y0, part, low.map(l => ({ u: l.u, y0: l.y, top: [[l.u - l.w, l.t], [l.u + l.w, l.t]] })), 0.1, 'stone', 'glass'); kit.material = 'white'; panel(u0, u1, part, y1, 0); }
  if (detail === 2) {
    // far off, two neighbours make one dark patch
    for (const k of [2, 3]) { const row = lights.filter(l => l.y > 4 && Math.round(l.t / 4) === k).sort((a, b) => a.u - b.u); kit.material = 'glass'; for (let i = 0; i < row.length; i += 4) { const a = row[i], b = row[Math.min(i + 3, row.length - 1)]; panel(a.u - a.w, b.u + b.w, a.t - 1.6, a.t, 0.12); } }
    return;
  }
  for (const l of lights) {
    const [a, b] = [l.u - l.w, l.u + l.w], cut = detail === 0 && low.includes(l), fw = 0.17, d = cut ? -0.1 : detail ? 0.12 : 0.06;
    kit.material = 'stone';
    if (cut) { panel(a - fw, a, l.y, l.t, 0.04); panel(b, b + fw, l.y, l.t, 0.04); panel(a - fw, b + fw, l.t, l.t + fw, 0.04); if (!l.door) panel(a - fw, b + fw, l.y - fw, l.y, 0.04); }
    else panel(a - fw, b + fw, l.door ? l.y : l.y - fw, l.t + fw, 0.04);
    if (detail === 0) {
      // the lintel swells a little in the middle; under the sill a drop and a scallop each side
      kit.tri(at(a - fw, l.t + fw, 0.04), at(b + fw, l.t + fw, 0.04), at(l.u, l.t + fw + 0.1, 0.04), out);
      if (!l.door) for (const [c, h, w] of [[a - 0.02, 0.1, 0.15], [l.u, 0.2, 0.3], [b + 0.02, 0.1, 0.15]]) kit.quad(at(c - w, l.y - fw + 0.005, 0.04), at(c - w * 0.3, l.y - fw - h, 0.04), at(c + w * 0.3, l.y - fw - h, 0.04), at(c + w, l.y - fw + 0.005, 0.04), out);
    }
    if (!cut) { kit.material = 'glass'; panel(a, b, l.y, l.t, d); }
    if (detail > 0) continue;
    // a light of small panes over two casements
    kit.material = 'white'; const bar = l.t - 0.62;
    for (const [k, t] of [[0.25, 0.018], [0.5, 0.035], [0.75, 0.018]]) panel(a + (b - a) * k - t, a + (b - a) * k + t, l.y, l.t, d + 0.02);
    panel(a, b, bar - 0.04, bar + 0.04, d + 0.025); if (l.y < 10) panel(a, b, l.t - 0.33, l.t - 0.29, d + 0.02); for (let y = bar - 0.45; y > l.y + 0.25; y -= 0.45) panel(a, b, y - 0.018, y + 0.018, d + 0.02);
  }
}
/** A cornice, hollow under its edge: `out` metres over the wall, its top at `top`; a mitred corner at an end that turns. */
function moulded(f: Facade, u0: number, u1: number, top: number, out: number, detail: Detail, turns: readonly [boolean, boolean] = [true, true]) {
  const line: P[] = detail === 0 ? [[0, -0.42], [0.17, -0.37], [0.27, -0.26], [0.6, -0.15], [0.95, -0.11], [1, -0.09], [1, 0], [0, 0]] : detail === 1 ? [[0, -0.4], [1, -0.1], [1, 0], [0, 0]] : [[0.4, -0.4], [1, 0]];
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, p], [b, q]] = [line[i], line[i + 1]].map(([d, y]): P => [d * out, top + y]), [s, e] = turns.map(Number);
    f.kit.quad(f.at(u0 - a * s, p, a), f.at(u1 + a * e, p, a), f.at(u1 + b * e, q, b), f.at(u0 - b * s, q, b), f.out.clone().multiplyScalar(q - p).add(v3(0, a - b, 0)));
  }
}
/** A flight of steps from a landing down to `base`, straight or spreading (`half` at each distance from the wall), a low stone parapet on each side; its sides go on down into the land. */
export function spread(f: Facade, u: number, half: (d: number) => number, top: number, base: number, landing: number, go: number, foot: number, detail: Detail) {
  if (detail === 2) return;
  const { kit, at, out } = f, n = Math.max(2, Math.round((top - base) / 0.165)), m = detail === 0 ? n : 4, end = landing + (n - 1) * go, right = at(1, 0, 0).sub(at(0, 0, 0)), back = right.clone().negate();
  kit.material = 'stone';
  for (let i = 0; i < m; i++) {
    const y = top - i * (top - base) / m, a = i ? landing + (i - 1) * (end - landing) / (m - 1) : 0, b = i ? landing + i * (end - landing) / (m - 1) : landing, [p, q] = [half(a), half(b)];
    kit.quad(at(u - p, y, a), at(u + p, y, a), at(u + q, y, b), at(u - q, y, b), UP); kit.quad(at(u - q, i === m - 1 ? foot : y - (top - base) / m, b), at(u + q, i === m - 1 ? foot : y - (top - base) / m, b), at(u + q, y, b), at(u - q, y, b), out);
  }
  const t = 0.3, line = [0, landing, ...[0.34, 0.67, 1].map(k => landing + k * (end - landing))], y = (d: number) => top + 0.3 - Math.max(0, d - landing) * (top - base) / (end - landing + go);
  for (const s of [-1, 1]) {
    const inner = s > 0 ? back : right, outer = s > 0 ? right : back, e = end;
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], [p, q] = [u + s * half(a), u + s * half(b)];
      kit.quad(at(p, y(a) - 0.75, a), at(q, y(b) - 0.75, b), at(q, y(b), b), at(p, y(a), a), inner); kit.quad(at(p + s * t, foot, a), at(q + s * t, foot, b), at(q + s * t, y(b), b), at(p + s * t, y(a), a), outer); kit.quad(at(p, y(a), a), at(p + s * t, y(a), a), at(q + s * t, y(b), b), at(q, y(b), b), UP);
    }
    const q = u + s * half(e); kit.quad(at(q, foot, e), at(q + s * t, foot, e), at(q + s * t, y(e), e), at(q, y(e), e), out);
  }
}

/** A low iron rail of crossed bars. */
function lattice({ kit, at, out }: Facade, u0: number, u1: number, y: number, h: number, d: number) {
  const back = out.clone().negate(), bar = (a: number, ya: number, b: number, yb: number, t: number) => { for (const n of [out, back]) kit.quad(at(a, ya - t, d), at(b, yb - t, d), at(b, yb + t, d), at(a, ya + t, d), n); };
  kit.material = 'iron'; bar(u0, y + h - 0.03, u1, y + h - 0.03, 0.03); bar(u0, y + 0.1, u1, y + 0.1, 0.02);
  const n = Math.max(1, Math.round((u1 - u0) / 0.55)), w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) { const a = u0 + i * w; bar(a, y + 0.1, a + w, y + h - 0.05, 0.014); bar(a, y + h - 0.05, a + w, y + 0.1, 0.014); }
}

/**
 * Rainha Santa Isabel: two towers with an open storey of arches, a gabled middle, an arcade under a terrace on each side of it; two wings back and the chapel behind.
 * The front is measured off the old photograph (coimbra-211), its camera worked out from 48 points, 0.4 pixels off on the average; the roofs, the eaves and the depth are the laser's of 2024.
 */
const colegioRainhaSanta: Builder = (kit, _it, ground, detail) => {
  const Z = (v: number) => v - 6.6, WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, T = detail === 2;
  // heights over the floor: the arcade's floor, the string course, the terrace, the main cornice, the towers' two, the edge of the roofs over the attic and their slope
  const FLOOR = 2.03, BAND = 5.88, DECK = 5.95, E = 14.22, HEAD = 17.65, ATTIC = 15.85, slope = 0.53;
  // the roof of the long range, a plane through 300 points of the laser on either slope: where its ridge runs, how steep it falls and where it ends
  const CREST = -15.95, RIDGE = 19.99, PITCH = 0.573, REACH = 7.5, LAST = RIDGE - REACH * PITCH, tiles = (z: number) => RIDGE - Math.abs(z - CREST) * PITCH, rim = (z: number) => tiles(T ? CREST + REACH + 0.35 : z);
  // the plan: towers from IN to OUT, the front of the long range, of the arcade and of the middle, half the middle
  const OUT = 30.55, IN = 21.45, DEEP = -9.35, FRONT = -8.1, GALLERY = -5.75, MID = -4.3, HALF = 3.85, BAYS = [9.2, 14, 18.75] as const, ARCH = 5.14, W = 0.57;
  const LOW = { y: 3.11, t: 4.94 }, MIDDLE = { y: 7.14, t: 8.94 }, HIGH = { y: 11.1, t: 12.88 }, DOOR = { y: 6.05, t: 9, door: true };
  const each = (us: readonly number[], h: { y: number; t: number; door?: boolean }, w = W): Light[] => us.map(u => ({ u, w, ...h }));
  const row = (h: { y: number; t: number }): Row => window(h.y, h.t - h.y, W, { frame: 0.17, bars: [2, 3] }), rows = [row(LOW), row(MIDDLE), row(HIGH)];
  const put = (box: Box, faces: string, at: readonly Row[], step: number, leave?: (face: string, u: number) => boolean) => wing(kit, { box, eaves: E, rise: 0, roof: 'none', skin: WHITE, rows: at, step, over: 1.09, hide: [...'frbl'].filter(s => !faces.includes(s)).join(''), bands: [[BAND, 0.17, 0.07]], leave }, ground, detail);
  const under = (a: number, b: number, c: number, d: number, y: number) => { if (detail === 0) { kit.material = 'stone'; kit.quad(v3(a, y, b), v3(c, y, b), v3(c, y, d), v3(a, y, d), DOWN); } };
  /** Over the cornice a low wall set back, on which the roof of today lies (the laser: a step of 1.6 m; on the photograph the roof still began at the cornice). */
  const attic = (f: Facade, u0: number, u1: number, back = 0.35, top = ATTIC) => { const { at } = f; if (T) { kit.material = 'white'; const [a, b, d] = [u0 - 0.35, u1 + 0.35, back > 0.5 ? 0.2 - back : 0]; kit.quad(at(a, E, 0), at(b, E, 0), at(b, top, d), at(a, top, d), f.out); return; } kit.material = 'stone'; kit.quad(at(u0, E, 0.1), at(u1, E, 0.1), at(u1, E, -back), at(u0, E, -back), UP); kit.material = 'white'; f.panel(u0, u1, E, top, -back); };
  /** A dormer under a waved hood, its face from the cornice up. */
  const hooded = (f: Facade, u: number, from = ATTIC) => {
    const { at, out } = f, n = detail ? 3 : 6, d = -0.28, half = 2.02, hood = (t: number) => 16.36 + 0.54 * (1 + Math.cos(Math.PI * t)) / 2, back = (y: number) => -0.35 - (y - from) / slope, side = at(1, 0, 0).sub(at(0, 0, 0)), ts = Array.from({ length: n + 1 }, (_, i) => -1 + 2 * i / n);
    if (T) { kit.material = 'white'; f.panel(u - 1.78, u + 1.78, E, 16.5, d); kit.material = 'tile'; kit.quad(at(u - half, 16.5, 0.06), at(u + half, 16.5, 0.06), at(u + half, 16.7, back(16.7)), at(u - half, 16.7, back(16.7)), UP); kit.material = 'glass'; f.panel(u - 1, u + 1, 15.15, 15.9, d + 0.12); return; }
    for (let i = 0; i < n; i++) {
      const [a, b] = [u + ts[i] * half, u + ts[i + 1] * half], [ya, yb] = [hood(ts[i]), hood(ts[i + 1])], [p, q] = [u + ts[i] * 1.78, u + ts[i + 1] * 1.78];
      kit.material = 'white'; kit.quad(at(p, E, d), at(q, E, d), at(q, yb - 0.1, d), at(p, ya - 0.1, d), out);
      kit.material = 'tile'; kit.quad(at(a, ya, 0.06), at(b, yb, 0.06), at(b, yb, back(yb)), at(a, ya, back(ya)), UP);
      kit.material = 'stone'; kit.quad(at(a, ya - 0.17, 0.06), at(b, yb - 0.17, 0.06), at(b, yb, 0.06), at(a, ya, 0.06), out); kit.quad(at(a, ya - 0.17, 0.06), at(b, yb - 0.17, 0.06), at(b, yb - 0.17, d), at(a, ya - 0.17, d), DOWN);
    }
    kit.material = 'white'; for (const s of [-1, 1]) { const x = u + s * 1.78; kit.quad(at(x, E, d), at(x, 16.3, d), at(x, 16.3, back(16.3)), at(x, from - 0.2, back(16.3)), side.clone().multiplyScalar(s)); }
    const hole = { u, half: 1.08, y0: 15.15, spring: 15.55, rise: 0.52 };
    kit.material = 'stone'; f.fill({ ...hole, half: 1.24, y0: 15, rise: 0.66 }, d + 0.04, detail ? 4 : 8); kit.material = 'glass'; f.fill(hole, d + 0.08, detail ? 4 : 8);
    if (detail === 0) { kit.material = 'white'; for (const x of [-0.54, 0, 0.54]) upright(f, hole, 8, u + x - 0.03, u + x + 0.03, 15.15, d + 0.1); f.panel(u - 1.05, u + 1.05, 15.53, 15.58, d + 0.1); }
  };
  /** A roof on the attic, its edge a little over the wall. */
  const laid = (x0: number, z0: number, x1: number, z1: number, ridge: number, long: 'x' | 'z', hip: [number, number], edge = ATTIC) => { const o = T ? 0.35 : 0; kit.material = 'tile'; steepRoof(kit, x0 - o, z0 - o, x1 + o, z1 + o, edge, ridge, long, hip); under(x0, z0, x1, z1, edge - 0.01); };

  // the back of the long range
  put([-21, -24.3, 21, FRONT], 'b', rows, 3.2, (_, u) => Math.abs(u) > 17.8 || (-u > -11.5 && -u < 5.8));
  attic(facade(kit, 0, -24.3, 0, -1), -18, 18, 0.7, rim(-23.6)); kit.material = 'white'; facade(kit, 0, FRONT - 0.35, 0, 1).panel(-HALF, HALF, E, rim(FRONT - 0.35), 0); // (and over the roof of the middle)
  for (const s of [-1, 1]) {
    // a wing back: eight windows and a flat pier on its outer side, by the photograph of the north one
    const x0 = Math.min(s * 18, s * 29.95), x1 = Math.max(s * 18, s * 29.95), END = -30.4, foot = footOf(ground, [x0, END, x1, DEEP]);
    put([x0, END, x1, -10], s > 0 ? 'bl' : 'rb', rows, 3, (face, u) => face === (s > 0 ? 'l' : 'r') && (s > 0 ? u : -u) > -3.9);
    const g = facade(kit, s * 29.95, -19.75, s, 0), v = (z: number) => s > 0 ? -(z + 19.75) : z + 19.75, FIVE = [-21.7, -19.1, -16.6, -14.1, -11.5].map(v), THREE = [-28.9, -27.15, -25.35].map(v), all = [...FIVE, ...THREE], third = FIVE[2];
    measured(g, -10.65, 10.65, foot, E, [...each(all.filter(u => u !== third), LOW), ...each([third], { y: FLOOR + 0.02, t: LOW.t, door: true }), ...each(all.filter(u => u !== third), MIDDLE), ...each([third], DOOR), ...each(all, HIGH)], detail);
    const inner = facade(kit, s * 18, -19.75, -s, 0), rear = facade(kit, s * 23.975, END, 0, -1);
    if (!T) { kit.material = 'stone'; g.block(v(-24.04) - 0.36, v(-24.04) + 0.36, foot, E - 0.4, 0, 0.05); ledge(g, -10.65, 10.65, BAND, BAND + 0.17, 0.07, detail); moulded(g, -10.65, 10.65, E, 0.6, detail, [false, false]); g.panel(-10.65, 10.65, foot, FLOOR, 0.04); }
    const [n, m] = s > 0 ? [-10.65, 10.35] : [-10.35, 10.65]; attic(g, n, m); attic(inner, -m, -n, 0.25); attic(rear, s > 0 ? -5.625 : -5.725, s > 0 ? 5.725 : 5.625, 0.3);
    for (const z of s > 0 ? [-24.4, -19.9, -14.6] : [-23.4, -19.2, -14.1]) hooded(g, v(z));
    laid(Math.min(s * 18.2, s * 29.65), END + 0.25, Math.max(s * 18.2, s * 29.65), DEEP + 0.1, 18.95, 'z', [5.6, 1.2]);

    // The front between the tower and the middle: three bays of two windows, a flat pier, one bay with a single window.
    const f = facade(kit, s * 12.65, FRONT, 0, 1), base = footOf(ground, [-21, FRONT - 1, 21, FRONT + 2]), C = (x: number) => s * (x - 12.65), pair = BAYS.flatMap(b => [C(b - 0.92), C(b + 0.92)]), span = (a: number, b: number): P => s > 0 ? [C(a), C(b)] : [C(b), C(a)];
    measured(f, -8.8, 8.8, base, E, [...each([...pair, C(ARCH)], LOW), ...each(pair, MIDDLE), ...each([C(ARCH)], { y: DECK + 0.02, t: 8.86, door: true }), ...each([...pair, C(ARCH)], HIGH)], detail);
    attic(f, -8.8, 8.8, 0.35, rim(FRONT - 0.35)); for (const b of BAYS) hooded(f, C(b), rim(FRONT - 0.35));
    if (!T) { kit.material = 'stone'; moulded(f, -8.8, 8.8, E, 0.6, detail, [false, false]); f.panel(...span(6.44, 7.06), DECK, E - 0.4, 0.06); }
    // The arcade: a full arch by the middle, then three wide openings with a flat head and rounded corners, a white breast in them but where the steps are; columns stand behind the piers (crsi.pt).
    const a = facade(kit, s * 12.65, GALLERY, 0, 1), TOP = 5.33, heads = BAYS.map((b, i): Hole => ({ u: C(b), y0: i === 1 ? FLOOR : 2.43, top: eased(C(b), i === 2 ? 1.8 : 1.95, TOP, 0.72) })), holes: Hole[] = [{ u: C(ARCH), y0: FLOOR, top: arched(C(ARCH), 1.1, 4.31) }, ...heads];
    if (s < 0) holes.reverse();
    kit.material = 'stone'; a.panel(-8.8, 8.8, base, 1.95, 0); kit.material = 'white';
    if (detail === 0) pierced(a, -8.8, 8.8, 1.95, DECK, holes, 0.42, 'white');
    else { a.panel(-8.8, 8.8, 1.95, DECK, 0); kit.material = 'dark'; if (T) a.panel(-7.6, 8, FLOOR, 5, 0.1); else for (const h of holes) { const r = (h.top[h.top.length - 1][0] - h.top[0][0]) / 2 - 0.1; a.panel(h.u - r, h.u + r, h.y0, TOP - 0.25, 0.1); } }
    kit.material = 'stone'; kit.quad(a.at(-8.8, DECK, 0), a.at(8.8, DECK, 0), a.at(8.8, DECK, FRONT - GALLERY), a.at(-8.8, DECK, FRONT - GALLERY), UP);
    if (detail === 0) {
      kit.material = 'paving'; kit.quad(a.at(-8.8, FLOOR, 0), a.at(8.8, FLOOR, 0), a.at(8.8, FLOOR, FRONT - GALLERY), a.at(-8.8, FLOOR, FRONT - GALLERY), UP);
      kit.material = 'white'; kit.quad(a.at(-8.8, 5.6, -0.42), a.at(8.8, 5.6, -0.42), a.at(8.8, 5.6, FRONT - GALLERY), a.at(-8.8, 5.6, FRONT - GALLERY), DOWN);
      for (const x of [6.75, 11.6, 16.4]) { const p = a.at(C(x), 0, -0.7); kit.material = 'stone'; turned(kit, p.x, p.z, [[0.31, FLOOR], [0.31, FLOOR + 0.15], [0.25, FLOOR + 0.2], [0.21, FLOOR + 2.6], [0.33, FLOOR + 2.75], [0.33, FLOOR + 2.9]], 8); kit.material = 'white'; kit.box(p.x, p.z, FLOOR + 2.9, 5.6, 0.3, 0.3, [false, false]); }
      // the lights of the cellar, and the door at the end, into the tower
      kit.material = 'dark'; for (const b of [BAYS[0], BAYS[2]]) a.panel(C(b) - 0.7, C(b) + 0.7, 0.7, 1.45, 0.04);
      const d = facade(kit, s * IN, -6.95, -s, 0); kit.material = 'stone'; d.panel(-0.9, 0.9, FLOOR, 5.1, 0.03); kit.material = 'door'; d.panel(-0.72, 0.72, FLOOR, 4.93, 0.06);
    }
    if (!T) {
      kit.material = 'white'; ledge(a, -8.8, 8.8, DECK - 0.16, DECK, 0.1, detail); kit.material = 'stone'; a.panel(...span(6.44, 7.06), 1.95, DECK - 0.16, 0.05);
      const POSTS = [6.95, 11.65, 16.4, 21.05]; kit.material = 'white'; for (const x of POSTS) a.block(C(x) - 0.36, C(x) + 0.36, DECK, 6.77, -0.42, 0.03);
      for (const [p, q] of [[HALF, 6.59], [7.31, 11.29], [12.01, 16.04], [16.76, 20.69]]) { const [l, r] = span(p, q); if (detail === 0) lattice(a, l, r, DECK, 0.82, -0.2); else rail(a, l, r, DECK, 0.82, -0.2, 'iron', detail, false); }
      spread(a, C(BAYS[1]), () => 1.35, FLOOR, s > 0 ? -0.1 : 0.5, s > 0 ? 0.5 : 1.1, 0.235, base, detail);
    }

    // the tower
    const b: Box = [Math.min(s * IN, s * OUT), DEEP, Math.max(s * IN, s * OUT), 0], deep = footOf(ground, b), north = s < 0;
    for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
      const face = i === 0 ? 'front' : i === 2 ? 'back' : i === (s > 0 ? 3 : 1) ? 'inner' : 'outer', toward = (z: number) => f.out.x > 0 ? -(z - DEEP / 2) : z - DEEP / 2;
      // the windows of the inner side stand nearer to the front; the first of them is a door to the terrace
      const us = face === 'inner' ? [-6.9, -4.35, -1.8].map(toward) : face === 'outer' ? [-7.2, -4.6, -2].map(toward) : [-2.56, 0, 2.56], [one, two, three] = us;
      if (face === 'back') { kit.material = 'white'; f.panel(-half, half, deep, E, 0); } // (it stands out past the wing by 0.6 m)
      else {
        const lights = face === 'inner' ? [...each([two, three], LOW), ...each([one], { y: DECK + 0.02, t: 9, door: true }), ...each([two, three], MIDDLE), ...each(us, HIGH)] : [...each(us, LOW), ...each([one, three], MIDDLE), ...each([two], { ...DOOR, y: 6.03 }), ...each(us, HIGH)];
        // The plinth of ashlar with the lights of the cellar; in front of the north tower the middle one is wide, its upper corners cut, and goes down to the ground.
        const P0 = facade(kit, f.at(0, 0, 0.05).x, f.at(0, 0, 0.05).z, f.out.x, f.out.z), land = (u: number) => { const q = f.at(u, 0, 0.3); return ground(q.x, q.z); }, box = (u: number, w: number, y: number, top: number, cut = 0): Hole => ({ u, y0: Math.min(top - 0.35, Math.max(y, land(u) + 0.05)), top: cut ? [[u - w, top - cut], [u - w + cut, top], [u + w - cut, top], [u + w, top - cut]] : [[u - w, top], [u + w, top]] });
        const cellar = face === 'inner' ? [box(three, 0.5, 0.68, 1.46)] : face === 'outer' ? us.map(u => box(u, 0.52, -0.1, 0.92)) : north ? [box(-2.56, 0.35, -0.08, 0.95), box(0, 1.27, -9, 0.97, 0.32), box(2.56, 0.35, -0.08, 0.95)] : us.map(u => box(u, 0.5, 0.1, 1.5));
        measured(f, -half, half, detail === 0 ? FLOOR : deep, E, lights, detail); kit.material = 'stone';
        if (detail === 0) { pierced(P0, -half - 0.05, half + 0.05, deep, FLOOR, cellar.sort((p, q) => p.u - q.u), 0.13, 'stone', 'dark'); kit.quad(P0.at(-half - 0.05, FLOOR, 0), P0.at(half + 0.05, FLOOR, 0), P0.at(half + 0.05, FLOOR, -0.05), P0.at(-half - 0.05, FLOOR, -0.05), UP); } else f.panel(-half, half, deep, FLOOR, 0.05);
        if (!T && face !== 'inner') {
          // the slab before the middle window on its two brackets; no rail is to be seen on the photograph against the white wall
          kit.material = 'stone'; f.block(two - 1.28, two + 1.28, 5.88, 6.02, 0, 0.7);
          if (detail === 0) for (const k of [-1, 1]) { f.block(two + k - 0.2, two + k + 0.2, 5.68, 5.88, 0, 0.5); f.block(two + k - 0.16, two + k + 0.16, 5.48, 5.68, 0, 0.26); }
        }
      }
      // the open storey: five arches close together, a thin column between each two
      const wide = 1.41, r = 0.62, shift = face === 'inner' || face === 'outer' ? toward(-4.38) : 0, tops = Array.from({ length: 5 }, (_, k): Hole => { const u = shift + (k - 2) * wide; return { u, y0: 15.07, top: arched(u, r, 16.18, detail === 0 ? 7 : 2) }; });
      kit.material = 'white';
      if (T) { f.panel(-half, half, E, HEAD, 0); kit.material = 'dark'; if (face !== 'back') f.panel(shift - 3.3, shift + 3.3, 15.2, 16.55, 0.1); continue; }
      if (detail === 1) { f.panel(-half, half, E, HEAD, 0); kit.material = 'dark'; for (const h of tops) f.panel(h.u - r, h.u + r, h.y0, 16.62, 0.1); kit.material = 'stone'; }
      else {
        pierced(f, -half, half, E, HEAD, tops, 0.45, 'stone', 'dark'); kit.material = 'stone';
        for (let k = 0; k < 6; k++) { const u = shift + (k - 2.5) * wide, p = f.at(u, 0, 0.03); turned(kit, p.x, p.z, [[0.12, 15.07], [0.07, 15.25], [0.065, 15.98], [0.13, 16.2]], 5); }
        f.block(shift - 3.65, shift + 3.65, 14.95, 15.07, 0, 0.08);
      }
      for (const k of [-1, 1]) { const o = detail ? 0.06 : 0, q = [k > 0 ? half - 0.46 : -half - o, k > 0 ? half + o : -half + 0.46, face === 'back' ? E : deep, HEAD - 0.4] as const; if (detail) { f.panel(...q, 0.06); for (const [e, t] of [[k > 0 ? q[0] : q[1], -k], [k > 0 ? q[1] : q[0], k]]) if (t === -k || face === 'inner' || face === 'outer') kit.quad(f.at(e, q[2], 0), f.at(e, q[2], 0.06), f.at(e, q[3], 0.06), f.at(e, q[3], 0), f.at(t, 0, 0).sub(f.at(0, 0, 0))); } else f.block(...q, 0, 0.06); }
      moulded(f, -half, half, 14.18, 0.6, detail); moulded(f, -half, half, HEAD, 0.6, detail); if (face !== 'back') ledge(f, -half, half, BAND, BAND + 0.17, 0.07, detail);
    }
    kit.material = 'tile'; steepRoof(kit, b[0] - 0.65, b[1] - 0.65, b[2] + 0.65, b[3] + 0.65, HEAD, 20.45, 'z', [5.3, 5.3]); under(b[0] - 0.65, b[1] - 0.65, b[2] + 0.65, b[3] + 0.65, HEAD - 0.01);
  }
  laid(-24, CREST - REACH, 24, CREST + REACH, RIDGE, 'x', [3, 3], T ? rim(0) : LAST); kit.material = 'tile'; if (!T) kit.quad(v3(-18.25, LAST, CREST - REACH), v3(18.25, LAST, CREST - REACH), v3(18.25, tiles(-23.75), -23.75), v3(-18.25, tiles(-23.75), -23.75), UP); // (behind, its edge a little lower)
  // Box dormers in a row low on its slopes, seven behind and three in front between the hooded ones: each two metres wide under a lid of tiles nearly level, 0.85 over the slope at its face (the laser's points, five or six on each lid; the lights of the windows are guessed).
  const boxed = (u: number, s: number) => {
    const f = facade(kit, u, CREST + s * 5.48, 0, s), { at } = f, y = tiles(CREST + 5.48), top = 17.7, back = (top - y) / (PITCH - 0.15), end = top + 0.15 * back, q = at(1, 0, 0).sub(at(0, 0, 0));
    kit.material = 'tile'; kit.quad(at(-1.05, top - 0.01, 0.1), at(1.05, top - 0.01, 0.1), at(1.05, end, -back), at(-1.05, end, -back), UP);
    kit.material = 'white'; for (const k of [-1, 1]) kit.tri(at(k * 0.95, y - 0.05, 0), at(k * 0.95, top, 0), at(k * 0.95, end, -back), q.clone().multiplyScalar(k));
    if (T) { kit.material = 'glass'; f.panel(-0.95, 0.95, y - 0.05, top, 0); return; }
    kit.material = 'white'; f.panel(-0.95, 0.95, y - 0.05, top - 0.09, 0);
    kit.material = 'stone'; f.panel(-1.05, 1.05, top - 0.11, top - 0.01, 0.1); if (detail === 0) { kit.quad(at(-1.05, top - 0.11, 0.1), at(1.05, top - 0.11, 0.1), at(1.05, top - 0.11, 0), at(-1.05, top - 0.11, 0), DOWN); for (const k of [-1, 1]) { const g = (d: number, v: number) => at(k * 1.05, top + v - 0.15 * Math.min(0, d), d); kit.quad(g(0.1, -0.11), g(0.1, -0.01), g(-back, 0), g(-back, -0.1), q.clone().multiplyScalar(k)); } }
    kit.material = 'glass'; f.panel(-0.8, 0.8, y + 0.12, top - 0.19, 0.03);
    if (detail === 0) { kit.material = 'white'; for (const x of [-0.27, 0.27]) f.panel(x - 0.025, x + 0.025, y + 0.12, top - 0.19, 0.05); }
  };
  for (const u of [-14.1, -9.7, -5.1, -0.1, 5.1, 9.95, 14.65]) boxed(u, -1);
  for (const u of [-4.95, 0, 5.15]) boxed(u, 1);
  // a chimney
  if (!T) {
    kit.material = 'white'; kit.box(18.8, Z(-17.3), 14, 20.6, 0.45, 0.45, [false, true]); kit.material = 'stone'; kit.box(18.8, Z(-17.3), 20.6, 20.8, 0.55, 0.55, [true, true]);
  }

  // The middle: a narrow door under a tall carved shield, an oval light on each side, two windows, three more together on a sill of stone under a waved gable; from its sides a door leads on to each terrace.
  const m = facade(kit, 0, MID, 0, 1), foot = footOf(ground, [-4, MID, 4, MID + 1]), n = [18, 8, 3][detail];
  for (const s of [-1, 1]) {
    const f = facade(kit, s * HALF, (MID + FRONT) / 2, s, 0), h = (MID - FRONT) / 2, u = s > 0 ? -(-6.88 - (MID + FRONT) / 2) : -6.88 - (MID + FRONT) / 2;
    measured(f, -h, h, foot, E, [{ u, w: 0.58, y: DECK + 0.02, t: 9.02, door: true }, { u: -s * (-6.6 - (MID + FRONT) / 2), w: 0.62, y: FLOOR + 0.01, t: 4.93, door: true }], detail); if (T) continue;
    kit.material = 'stone'; const q = s > 0 ? -h : h - 0.45; f.block(q, q + 0.45, foot, E - 0.4, 0, 0.05); f.panel(-h, h, foot, FLOOR, 0.04); moulded(f, -h, h, E, 0.55, detail, s > 0 ? [true, false] : [false, true]); ledge(f, -h, h, BAND, BAND + 0.17, 0.07, detail);
  }
  measured(m, -HALF, HALF, foot, E, [...each([-1.81, 1.81], { y: 7.12, t: 9.05 }, 0.6)], detail);
  kit.material = 'tile'; steepRoof(kit, -4.45, -11, 4.45, MID - 0.2, E, 16.3, 'z', [0, 1.2]); under(-4.45, FRONT, 4.45, MID, E - 0.02);
  // the gable, half of it from the corner in: level, then up in a hollow to a small shoulder, and the swell of the crown
  const EDGE: P[] = [[4.45, 0], [3.95, 0.05], [3.5, 0.2], [3.2, 0.42], [2.99, 0.75], [2.8, 1.05], [2.5, 1.2], [2.05, 1.27], [1.8, 1.39], [1.52, 1.6], [1.15, 1.73], [0.6, 1.79], [0, 1.8]], edge = detail === 0 ? EDGE : EDGE.filter((_, i) => i % (detail === 1 ? 2 : 6) === 0), wave: P[] = edge.map(([u, y]) => [u, E + y - (T ? 0 : 0.36)]);
  kit.material = 'white'; shaped(m, 0, [[HALF, E - 0.6], ...wave.filter(([u]) => u < HALF)], -0.35, 0.02);
  if (T) { kit.material = 'glass'; m.panel(-2.3, 2.3, 11.15, 12.95, 0.12); }
  else {
    kit.material = 'stone';
    for (const s of [-1, 1]) for (let i = 0; i + 1 < wave.length; i++) {
      const [[a, ya], [b, yb]] = [wave[i], wave[i + 1]], q = (u: number, y: number, d: number) => m.at(s * u, y, d), t = 0.36, d = 0.4, up = v3(s * (yb - ya), a - b, 0);
      kit.quad(q(a, ya, d), q(b, yb, d), q(b, yb + t, d), q(a, ya + t, d), m.out); kit.quad(q(a, ya + t, -0.35), q(b, yb + t, -0.35), q(b, yb + t, d), q(a, ya + t, d), up); kit.quad(q(a, ya, 0), q(b, yb, 0), q(b, yb, d), q(a, ya, d), up.clone().negate()); kit.quad(q(a, ya, -0.35), q(b, yb, -0.35), q(b, yb + t, -0.35), q(a, ya + t, -0.35), m.out.clone().negate());
      if (!i) kit.quad(q(a, ya, -0.35), q(a, ya, d), q(a, ya + t, d), q(a, ya + t, -0.35), v3(s, 0, 0));
    }
    m.panel(-2.5, 2.5, 10.92, 13.14, 0.05); kit.material = 'glass'; for (const u of [-1.74, 0, 1.74]) m.panel(u - 0.6, u + 0.6, 11.12, 12.95, 0.08);
    if (detail === 0) { kit.material = 'white'; for (const u of [-1.74, 0, 1.74]) { for (const x of [-0.3, 0, 0.3]) m.panel(u + x - 0.02, u + x + 0.02, 11.12, 12.95, 0.1); for (const y of [11.5, 11.9, 12.33, 12.64]) m.panel(u - 0.6, u + 0.6, y - 0.025, y + 0.025, 0.1); } }
    kit.material = 'stone'; m.block(-2.68, 2.68, 10.5, 10.72, 0, 0.35); m.panel(-2.5, 2.5, 10.72, 10.92, 0.06); if (detail === 0) for (const u of [-2.3, -0.8, 0.8, 2.3]) m.block(u - 0.11, u + 0.11, 10.24, 10.5, 0, 0.22);
    for (const s of [-1, 1]) m.block(s > 0 ? HALF - 0.45 : -HALF, s > 0 ? HALF : -HALF + 0.45, foot, E - 0.4, 0, 0.06); ledge(m, -HALF, HALF, BAND, BAND + 0.17, 0.08, detail); m.panel(-HALF + 0.45, HALF - 0.45, foot, FLOOR, 0.04);
    // the door and the shield over it
    const top = 4.95; m.panel(-1.15, 1.15, FLOOR, top + 0.1, 0.1); kit.material = 'door'; m.panel(-0.8, 0.8, FLOOR, top, 0.13);
    if (detail === 0) { kit.material = 'dark'; m.panel(-0.02, 0.02, FLOOR, top, 0.14); }
    kit.material = 'stone'; m.block(-1.42, 1.42, top + 0.08, top + 0.26, 0, 0.32);
    shaped(m, 0, [[1.38, top + 0.26], [1.28, top + 0.5], [0.95, top + 0.78], [0.78, top + 1.1], [0.84, top + 1.42], [0.96, top + 1.72], [0.78, top + 1.95], [0.42, top + 2.12], [0.18, top + 2.3], [0, top + 2.36]], 0, 0.16);
    if (detail === 0) { shaped(m, 0, [[0.08, top + 0.62], [0.36, top + 0.8], [0.5, top + 1.12], [0.48, top + 1.45], [0.28, top + 1.7]], 0.16, 0.27); for (const s of [-1, 1]) shaped(m, s * 0.98, [[0.2, top + 0.28], [0.26, top + 0.42], [0.14, top + 0.58]], 0.16, 0.24); }
    const oval = (u: number, a: number, b: number, d: number) => { const k = detail === 0 ? 20 : 8, p = Array.from({ length: k }, (_, i) => m.at(u + a * Math.cos(i * 2 * Math.PI / k), 4.05 + b * Math.sin(i * 2 * Math.PI / k), d)); for (let i = 1; i + 1 < k; i++) kit.tri(p[0], p[i], p[i + 1], m.out); };
    for (const u of [-2.2, 2.2]) { kit.material = 'stone'; oval(u, 0.52, 0.98, 0.05); kit.material = 'glass'; oval(u, 0.38, 0.83, 0.08); }
    // the steps spread as they come down (photograph, laser)
    spread(m, 0, d => d < 0.6 ? 1.3 : 1.3 + 1.75 * Math.sin(Math.PI / 2 * Math.min(1, (d - 0.6) / 3.7)), FLOOR, 0.05, 0.9, 0.285, foot, detail);
    // a block at each corner, on it a bulb drawn out to a needle
    for (const s of [-1, 1]) { const x = s * 3.9; kit.box(x, MID - 0.1, E, E + 0.5, 0.36, 0.36, [true, false]); turned(kit, x, MID - 0.1, detail === 0 ? [[0.3, E + 0.5], [0.15, E + 0.62], [0.32, E + 0.88], [0.34, E + 1.08], [0.12, E + 1.34], [0.06, E + 1.7], [0, E + 1.96]] : [[0.2, E + 0.5], [0.34, E + 1], [0, E + 1.96]], detail === 0 ? 8 : 4); }
  }
  // the chapel behind, hipped, a lower link to the range; flat annexes at its sides, a stair tower in the corner
  const CEMENT: Skin = { ...WHITE, roof: 'concrete' }, low2 = (x0: number, z0: number, x1: number, z1: number, eaves: number, hide: string, at: readonly Row[] = []) => wing(kit, { box: [x0, Z(z0), x1, Z(z1)], eaves, rise: 0, roof: 'flat', parapet: 0.3, skin: CEMENT, rows: at, step: 3, hide }, ground, detail);
  wing(kit, { box: [-11.2, Z(-28.7), 5.4, Z(-21.3)], eaves: 14.6, rise: 0, roof: 'none', skin: WHITE, rows: [window(6.5, 4.6, 0.6, { rise: 0.6, frame: 0.16, bars: [2, 5] })], step: 3.6, over: 0.8 }, ground, detail);
  kit.material = 'tile'; steepRoof(kit, -11.7, Z(-29.2), 5.9, Z(-20.8), 14.6, 16.4, 'z', [3.6, 3.2]); under(-11.7, Z(-29.2), 5.9, Z(-20.8), 14.58);
  low2(-7, -21.3, 6.4, -17.7, 14.1, 'f', [rows[2]]); low2(5.4, -28.1, 10, -21, 10.9, 'l', [rows[1]]); if (!T) low2(6.4, -21, 18.1, -17.7, 5.4, 'lrf'); low2(16, -19.5, 19, -16.4, 18.5, '');
};

const CREAM: Skin = { wall: 'teotonioPale', trim: 'limeCream', roof: 'tile' }, PALE: Skin = { wall: 'limeCream', trim: 'stone', roof: 'tile' }, SAGE: Skin = { ...CREAM, wall: 'teotonioPanel' };
const wide = (y: number, w = 1.5): Row => window(y, 1.75, w, { frame: 0.1, bars: [4, 2] });
/** Storeys of 3.7 m up to `top`. */
const storeys = (top: number) => [1.1, 4.8, 8.5, 12.2, 15.9, 19.6, 23.3].filter(y => y + 2.1 < top).map(y => wide(y, 1.05));

/** São Teotónio: ranges of four to seven storeys round two courts; in front the classrooms between green piers and the block under a folded roof. */
const colegioTeotonio: Builder = (kit, _it, ground, detail) => {
  const T = detail === 2, C: Skin = { ...PALE, roof: 'concrete' };
  const walls = (box: Box, top: number, skin: Skin, faces = 'frbl', rows: readonly Row[] = storeys(top)) => wing(kit, { box, eaves: top, rise: 0, roof: 'none', skin, rows, step: 3.4, cellar: false, far: 4, over: 0.4, hide: [...'frbl'].filter(s => !faces.includes(s)).join('') }, ground, detail);
  const flat = (box: Box, top: number, skin = C, faces = 'frbl', rows: readonly Row[] = storeys(top)) => { walls(box, top, skin, faces, rows); kit.material = skin.roof; flatTop(kit, box, top, 0.3, skin, detail); };
  /** A tiled roof from wall to wall with its gables closed; `hip` as in steepRoof. */
  const tiled = ([a, b, c, d]: Box, eaves: number, ridge: number, long: 'x' | 'z', skin: Skin, hip: [number, number] = [0, 0], e = 0.45) => {
    const x0 = a - (long === 'z' || hip[0] ? e : 0), x1 = c + (long === 'z' || hip[1] ? e : 0), z0 = b - (long === 'x' || hip[0] ? e : 0), z1 = d + (long === 'x' || hip[1] ? e : 0);
    kit.material = skin.roof; steepRoof(kit, x0, z0, x1, z1, eaves, ridge, long, hip);
    if (!T) { kit.material = skin.trim; kit.quad(v3(x0, eaves - 0.02, z0), v3(x1, eaves - 0.02, z0), v3(x1, eaves - 0.02, z1), v3(x0, eaves - 0.02, z1), DOWN); }
    kit.material = skin.wall; const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    for (const [i, s] of [[0, -1], [1, 1]]) if (!hip[i]) { if (long === 'x') { const x = i ? x1 : x0; kit.tri(v3(x, eaves, z0), v3(x, eaves, z1), v3(x, ridge, mz), v3(s, 0, 0)); } else { const z = i ? z1 : z0; kit.tri(v3(x0, eaves, z), v3(x1, eaves, z), v3(mx, ridge, z), v3(0, 0, s)); } }
  };
  const pier = (f: Facade, u: number, y0: number, y1: number) => { kit.material = 'teotonioPier'; f.block(u - 0.17, u + 0.17, y0, y1, 0, 0.2); };

  // the classrooms to Rua do Brasil: nine bays; over the first floor every second one is blank
  const south: Box = [-19.5, -17.2, 18, 0], f = facade(kit, -0.75, 0, 0, 1), foot = footOf(ground, south), bay = 37.5 / 9;
  front(f, -18.75, 18.75, foot, 7.4, [wide(0.9), wide(4.8)], CREAM, detail, { n: 9, land: ground, cellar: false, far: 4 });
  if (T) { kit.material = 'teotonioPanel'; f.panel(-18.75, 18.75, 7.4, 15, 0); kit.material = 'glass'; for (const i of [1, 3, 5, 7]) for (const y of [8.5, 12.2]) f.panel(-18.75 + (i + 0.5) * bay - 1.5, -18.75 + (i + 0.5) * bay + 1.5, y, y + 1.75, 0.12); }
  else for (let i = 0; i < 9; i++) { const u = -18.75 + (i + 0.5) * bay, open = i % 2 === 1; front(f, u - bay / 2, u + bay / 2, 7.4, 15, open ? [wide(8.5), wide(12.2)] : [], open ? CREAM : SAGE, detail, { n: 1 }); pier(f, u - bay / 2 + (i ? 0 : 0.17), foot, 15); }
  if (!T) { pier(f, 18.58, foot, 15); kit.material = 'limeCream'; ledge(f, -18.75, 18.75, 14.75, 15, 0.4, detail); }
  walls(south, 15, CREAM, 'rbl'); tiled(south, 15, 18.1, 'x', CREAM, [8.6, 6]);
  flat([10, -14, 16, -7.4], 17.35, C, 'frbl', []);
  walls([-19.5, -40.2, -8.7, -17.2], 15.1, CREAM, 'rl'); tiled([-19.5, -40.2, -8.7, -12], 15.1, 16.6, 'z', CREAM);

  // the block under the folded roof: four bays, five storeys, a blank end of grey tiles by the corner of the hill street
  const x0 = 18, x1 = 38, zf = -5.7, zb = -17.2, V = 18.1, R = 19, g = facade(kit, 28, zf, 0, 1), low = footOf(ground, [x0, zb, 43.7, zf]);
  front(g, -10, 10, low, V, [0.8, 4.6, 8.3, 12, 15.7].map(y => wide(y, 2.05)), CREAM, detail, { n: 4, land: ground, cellar: false, far: 4 });
  walls([x0, zb, x1, zf], V, CREAM, 'b');
  const ez = zf + 0.6;
  for (let i = 0; i < 4; i++) {
    const a = x0 + i * 5, b = a + 5, c = a + 2.5;
    kit.material = 'tile'; for (const [p, q] of [[a, c], [b, c]]) kit.quad(v3(p, V, zb), v3(q, R, zb), v3(q, R, ez), v3(p, V, ez), v3(p === a ? -1 : 1, 3, 0));
    for (const [z, s] of [[zf, 1], [zb, -1]]) { kit.material = 'teotonioPale'; kit.tri(v3(a, V, z), v3(b, V, z), v3(c, R, z), v3(0, 0, s)); }
    if (T) continue;
    kit.material = 'limeCream';
    for (const [p, q] of [[a, c], [b, c]]) { kit.quad(v3(p, V - 0.18, ez), v3(q, R - 0.18, ez), v3(q, R, ez), v3(p, V, ez), v3(0, 0, 1)); kit.quad(v3(p, V - 0.18, zf), v3(q, R - 0.18, zf), v3(q, R - 0.18, ez), v3(p, V - 0.18, ez), DOWN); }
    pier(g, a - 28 + (i ? 0 : 0.17), low, V);
  }
  if (!T) { pier(g, 9.83, low, V); kit.material = 'teotonioPier'; g.block(-4.6, -0.6, 2.9, 3.1, 0, 1.5); kit.material = 'glass'; g.panel(-4, -1.2, 0.05, 2.8, 0.1); }
  const returnZ = -7;
  flat([x1, zb, 43.7, zf], 19.2, { ...C, wall: 'teotonioPanel' }, 'frbl', []); flat([16, zb, x0, returnZ], 19.5, { ...C, wall: 'teotonioPier' }, 'fbrl', []);
  // The left pier stops short of the folded front, exposing this cheek above the classroom roof.
  kit.material = CREAM.wall;
  facade(kit, x0, returnZ, -1, 0).panel(0, zf - returnZ, 15, V, 0);

  // the range along Ladeira do Seminário: a long slope to the street, a short one to the court; a terrace before it
  const roof = (a: number, ya: number, r: number, yr: number, c: number, yc: number, b: number, d: number, skin: Skin) => {
    kit.material = skin.roof; kit.quad(v3(a, ya, b), v3(r, yr, b), v3(r, yr, d), v3(a, ya, d), v3(-1, 3, 0)); kit.quad(v3(c, yc, b), v3(r, yr, b), v3(r, yr, d), v3(c, yc, d), v3(1, 3, 0));
    kit.material = skin.wall; const y = Math.min(ya, yc); for (const [z, s] of [[b, -1], [d, 1]]) { kit.tri(v3(a, y, z), v3(c, y, z), v3(r, yr, z), v3(0, 0, s)); if (ya > y) kit.tri(v3(a, y, z), v3(a, ya, z), v3(r, yr, z), v3(0, 0, s)); if (yc > y) kit.tri(v3(c, y, z), v3(c, yc, z), v3(r, yr, z), v3(0, 0, s)); }
  };
  walls([28.2, -47.4, 43.7, -17.2], 15.6, CREAM, 'r', [wide(8.6), wide(12.2)]); walls([28.2, -47.4, 43.7, -17.2], 17.4, CREAM, 'l'); roof(28.2, 17.4, 32.5, 18.9, 43.7, 15.4, -47.4, -17.2, CREAM);
  flat([23.2, -39.2, 28.2, -17.2], 14.8, { ...CREAM, roof: 'tile' }, 'l');
  flat([43.7, -44.2, 46.2, -17.2], 7.6, C, 'fr', [window(5.4, 1.1, 0.8, { frame: 0.12, bars: [4, 1] })]);
  const t = facade(kit, 46.2, -30.7, 1, 0); rail(t, -13.5, 13.5, 7.6, 1, -0.2, 'iron', detail, false);
  if (!T) { kit.material = 'iron'; t.panel(10.3, 12.9, 0.4, 4.2, 0.06); }
  flat([25, -45.2, 37, -39.2], 22.1); flat([43.7, -42.6, 47, -36.7], 10, C, 'frb', []);

  // the hall at the bend of the street, its end askew
  const ring: P[] = [[28, -44.2], [52.2, -44.2], [55, -64.5], [48.4, -66], [46.9, -61], [28, -61]], deep = footOf(ground, [27, -66, 55, -44]), W = 14.9;
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az), h = facade(kit, (ax + bx) / 2, (az + bz) / 2, -(bz - az) / l, (bx - ax) / l);
    const street = i === 1, small = window(11, 0.95, 0.36, { frame: 0, bars: [1, 1] });
    front(h, -l / 2, l / 2, deep, W, street ? [] : [wide(12.2, 0.9)], PALE, detail, { step: 3.6, cellar: false, land: ground, far: 2 });
    if (!street || T) continue;
    // fins of concrete with narrow lights between them; stone below; a covered way at the upper end
    for (let k = 0; k < 9; k++) { const u = -7.5 + k * 1.25; kit.material = 'glass'; for (const y of k % 2 ? [small.y, 13.3] : [small.y]) h.panel(u - 0.4, u + 0.4, y, y + 0.9, 0.05); kit.material = 'concrete'; h.block(u + 0.5, u + 0.72, 10.6, W - 0.1, 0, 0.35); }
    kit.material = 'stoneOld'; h.panel(-l / 2, l / 2, deep, 6.6, 0.06); kit.material = 'dark'; h.panel(5.4, 9.4, 7.4, 10.4, 0.08);
    kit.material = 'concrete'; ledge(h, -l / 2, l / 2, W - 0.3, W, 0.4, detail);
  }
  const p = (x: number, y: number, z: number) => v3(x, y, z), top = 17.2, R2 = 15.8, EDGE = 53.69;
  kit.material = 'tile'; // a ridge from wall to wall, its north slope down to a flat strip; a low roof over the bend
  kit.quad(p(28, W, -44.2), p(52.2, W, -44.2), p(52.94, top, -49.6), p(28, top, -49.6), v3(0, 3, 1)); kit.quad(p(28, W, -55), p(EDGE, W, -55), p(52.94, top, -49.6), p(28, top, -49.6), v3(0, 3, -1));
  kit.quad(p(38, W, -55), p(EDGE, W, -55), p(49.5, R2, -58), p(40.5, R2, -58), v3(0, 3, 1)); kit.quad(p(38, W, -61), p(46.9, W, -61), p(49.5, R2, -58), p(40.5, R2, -58), v3(0, 3, -1)); kit.tri(p(38, W, -61), p(38, W, -55), p(40.5, R2, -58), v3(-1, 3, 0));
  kit.quad(p(46.9, W, -61), p(48.4, W, -66), p(51.3, R2, -62.5), p(49.5, R2, -58), v3(-1, 3, 0)); kit.quad(p(EDGE, W, -55), p(55, W, -64.5), p(51.3, R2, -62.5), p(49.5, R2, -58), v3(1, 3, 0)); kit.tri(p(48.4, W, -66), p(55, W, -64.5), p(51.3, R2, -62.5), v3(0, 3, -1));
  kit.material = 'concrete'; kit.quad(p(28, W, -61), p(38, W, -61), p(38, W, -55), p(28, W, -55), UP);
  kit.material = 'limeCream'; kit.tri(p(28, W, -55), p(28, W, -44.2), p(28, top, -49.6), v3(-1, 0, 0)); kit.tri(p(EDGE, W, -55), p(52.2, W, -44.2), p(52.94, top, -49.6), v3(1, 0, 0));

  // the tall ranges at the back, the flat tower where they meet
  walls([-2, -61.2, 28, -48], 21.9, PALE, 'frb'); tiled([-7, -61.2, 28, -48], 21.9, 24.75, 'x', PALE);
  walls([-15.8, -76.4, -2, -49.5], 22.5, PALE, 'rbl'); tiled([-15.8, -76.4, -2, -49.5], 22.5, 25.2, 'z', PALE);
  flat([-20, -50, -2, -43], 25.3); flat([-20, -43, -8.7, -39.2], 25.3, C, 'frl');
  walls([-49, -49.6, -20, -39.2], 19, PALE, 'fbl'); tiled([-49, -49.6, -20, -39.2], 19, 21.2, 'x', PALE);

  // the low range by the playground, its outer wall askew
  const w: P[] = [[-57.5, -13.6], [-42.2, -12.8], [-42.2, -49.6], [-50.9, -49.6]], base = footOf(ground, [-57, -49, -43, -13]), ea = 15.2, r0: P = [-49.9, -19.5], r1: P = [-47, -49.6];
  for (let i = 0; i < 4; i++) { const [ax, az] = w[i], [bx, bz] = w[(i + 1) % 4], l = Math.hypot(bx - ax, bz - az), h = facade(kit, (ax + bx) / 2, (az + bz) / 2, -(bz - az) / l, (bx - ax) / l); front(h, -l / 2, l / 2, base, ea, storeys(ea), PALE, detail, { step: 3.6, cellar: false, land: ground, far: 3 }); }
  const c = w.map(([x, z]) => v3(x, ea, z)), a0 = v3(r0[0], 16.7, r0[1]), a1 = v3(r1[0], 16.7, r1[1]);
  kit.material = 'tile'; kit.tri(c[0], c[1], a0, v3(0, 3, 1)); kit.quad(c[1], c[2], a1, a0, v3(1, 3, 0)); kit.quad(c[3], c[0], a0, a1, v3(-1, 3, 0)); kit.material = 'limeCream'; kit.tri(c[2], c[3], a1, v3(0, 0, -1));

  // covered ways round the courts
  flat([-43, -17.2, -19.5, -12.8], 11.1, C, 'fb', [window(8.6, 1.6, 1.3, { frame: 0, bars: [3, 1] })]); flat([-43, -39.2, -19.5, -36.3], 11.2, C, 'f', [window(8.2, 1.9, 1.3, { frame: 0, bars: [3, 1] })]);
  flat([-2, -48, 23.2, -44.2], 7.4, { ...C, roof: 'tile' }, 'f', [window(3, 2.8, 1.3, { frame: 0, bars: [3, 1] })]); flat([19.2, -44.2, 23.2, -17.2], 7.4, { ...C, roof: 'tile' }, 'l', [window(3, 2.8, 1.3, { frame: 0, bars: [3, 1] })]);
};

export const COLEGIOS_KINDS: Record<string, Builder> = { colegioRainhaSanta, colegioTeotonio };
