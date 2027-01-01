import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { upright } from '../glazing.ts';
import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { crossOn, facade, finial, footOf, front, ledge, pilaster, portal, rail, ring, round, shaped, steps, v3, window, type Box, type Facade, type Row, type Skin } from './modernParts.ts';

/**
 * The Seminary on its hill, 1748-65. Its front off a postcard of about 1905 (Godinho de Mattos; no. 542 of the owner's album), set square by
 * today's outline of 57.7 m; the same in O Occidente of 1889 and on Alvao's plate (sites/coimbra-timeline/images). Its heights, the slopes of its roofs and the
 * church in the court are off the laser survey of 2024, to some 0.3 m; the floors between by the plate, set on the heights of cornice and eaves (dossiers/seminary).
 *   KNOWN: a long front of two floors and an attic, cut by flat piers; two bell towers over it, 15.4 m from its middle, a clock under each; in the
 *   middle a gable on a great arch over the door, a balcony, the arms. Behind it the church: a square body under a low pyramid with a lantern and a ball, a
 *   lower choir with a hipped roof, flat-roofed rooms on both sides of it (laser survey; air photograph of DGT, 2021).
 *   The towers' bent cornices, the heads of the windows and of the attic, the stars on the clocks: the same view on plate no. 528 of the library.
 *   Its back: a photograph from the court (Claudino 2018, annex I, fig. 6). The porch on that wall and the low terraces with railings are gone from the survey of
 *   2024: they stand till the works of about 2021 (the crane is on the air photograph).
 *   GUESSED: how old the porch and the arcades are; the sides of the church; the wings' windows to the back.
 * look.state 'first', till the works of Bishop Bastos Pina: two floors to the front and no attic (Corte-Real 1831, p. 178; Castro 1867, p. 117; Lobo and Raggi 2017,
 * pp. 210-211), the roof straight on the cornice, the walls red. The gable of the church and the towers stood free over it. When they were painted white is not known.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, EAVES = 13.4, CORNICE = 11.1, STRING = 5.85;
const UP = v3(0, 1, 0);
const RED: Skin = { ...SKIN, wall: 'red' }, isFirst = (it: { look?: { state?: string } }) => it.look?.state === 'first';
const LOW: Row = window(1.9, 1.8, 0.58, { head: 'ledge', frame: 0.2, bars: [2, 3] }), MAIN: Row = window(6.95, 1.85, 0.58, { head: 'gable', frame: 0.2, bars: [2, 3] }), ATTIC: Row = window(11.35, 1.2, 0.52, { frame: 0.12, bars: [2, 2] });
/** bays of three: the middle one of the first floor is taller, arched, with a balcony */
const bare = (r: Row): Row => ({ ...r, head: undefined }); // on the front the heads are drawn one by one, off the plate
const THREE: Row[] = [bare(LOW), { ...bare(MAIN), only: (i) => i !== 1 }, { y: 6.25, t: 8.9, w: 0.68, rise: 0.4, frame: 0.24, bars: [2, 4], only: (i) => i === 1 }, ATTIC];
const COURT: Box = [-16, -46.1, 16, -14.1];
/** the towers: how far from the middle, half a side */ const TOWER = 15.45, HALF = 2.3; /** the windows of each half of the front, from its middle */ const BAYS = [5.78, 8.75, 11.72, 20.12, 23.05, 25.98];

/** A flat pier; from the middle distance a plain block, or one would see behind its face from the side. */
const pier: typeof pilaster = (f, u, w, y0, y1, d, detail) => { if (detail === 1) f.block(u - w, u + w, y0, y1, 0, d); else pilaster(f, u, w, y0, y1, d, detail); };

type Path = readonly (readonly [number, number])[];
/** A moulding along a bent line of its upper edge, `t` thick, from d0 out to d1. */
function bent(f: Facade, u: number, path: Path, t: number, d0: number, d1: number) {
  const { kit, at } = f;
  for (let i = 1; i < path.length; i++) {
    const [a, y] = path[i - 1], [b, z] = path[i], up = at(0, 1, 0).sub(at(0, 0, 0)).multiplyScalar(b - a).add(at(1, 0, 0).sub(at(0, 0, 0)).multiplyScalar(y - z));
    kit.quad(at(u + a, y - t, d1), at(u + b, z - t, d1), at(u + b, z, d1), at(u + a, y, d1), f.out);
    kit.quad(at(u + a, y, d0), at(u + b, z, d0), at(u + b, z, d1), at(u + a, y, d1), up);
    kit.quad(at(u + a, y - t, d0), at(u + b, z - t, d0), at(u + b, z - t, d1), at(u + a, y - t, d1), up.clone().negate());
  }
}
const both = (half: Path): Path => [...half, ...half.slice(0, -1).reverse().map(([u, y]) => [-u, y] as const)];
/** A window's stone on the front: ears at its upper corners; over it a small pointed gable on a neck, or a round rise of the frame (plate no. 528). */
function dressed(f: Facade, u: number, r: Row, point: boolean, near: boolean) {
  const { kit } = f, top = r.t + 0.2, w = r.w + 0.2; kit.material = 'stone';
  if (near) { for (const s of [-1, 1]) f.block(Math.min(s * w, s * (w + 0.08)) + u, Math.max(s * w, s * (w + 0.08)) + u, r.t - 0.35, top, 0, 0.06); f.block(u - 0.32, u + 0.32, r.y - 0.28, r.y - 0.14, 0, 0.06); }
  if (!point) { shaped(f, u, round(0.46, top, 0.34, near ? 4 : 2), 0, 0.1); return; }
  if (near) shaped(f, u, [[0.62, top], [0.32, top + 0.14], [0.27, top + 0.32]], 0, 0.1);
  f.block(u - 0.62, u + 0.62, top + 0.32, top + 0.42, 0, 0.24); shaped(f, u, [[0.62, top + 0.42], [0, top + 0.74]], 0, 0.24);
}

/** The ironwork on the roofs, off the same plate, from its foot at y: a rod with a cross near its head; a cock turns under it on the eastern tower;
 *  over the lantern a ball, a star with its arrow and a cross of two bars; on the gable a white cross with rounded ends. */
function iron(kit: MeshKit, x: number, z: number, y: number, kind: 'cross' | 'cock' | 'lantern' | 'gable') {
  const f = facade(kit, x, z, 0, 1), t = kind === 'gable' ? 0.055 : 0.03, knob = t + 0.025, back = f.out.clone().negate();
  const bar = (a: number, b: number, low: number, high: number) => { kit.box(x + (a + b) / 2, z, y + low, y + high, (b - a) / 2, t, [true, true]); };
  const leaf = (...p: [number, number][]) => { for (const [d, to] of [[t, f.out], [-t, back]] as const) kit.fan(p.map(([u, v]) => f.at(u, y + v, d)), to); };
  const arms = (half: number, at: number) => { bar(-half, half, at - t, at + t); for (const s of [-1, 1]) bar(s * half - knob, s * half + knob, at - knob, at + knob); };
  kit.material = kind === 'gable' ? 'white' : 'iron';
  if (kind === 'gable') { bar(-t, t, 0, 2.05); arms(0.68, 1.42); bar(-knob, knob, 1.97, 2.13); return; }
  if (kind === 'lantern') {
    kit.material = 'dark'; turned(kit, x, z, [[0.04, y], [0.04, y + 0.34], [0.28, y + 0.45], [0.4, y + 0.73], [0.28, y + 1.01], [0.04, y + 1.12]], 10); kit.material = 'iron';
    bar(-t, t, 1.1, 2.94); arms(0.38, 2.38); arms(0.26, 2.67);
    leaf([0.19, 1.68], [0.13, 1.81], [0, 1.87], [-0.13, 1.81], [-0.19, 1.68], [-0.13, 1.55], [0, 1.49], [0.13, 1.55]); leaf([-0.17, 1.64], [-0.42, 1.61], [-0.42, 1.7], [-0.17, 1.71]);
    return;
  }
  const [top, at] = kind === 'cock' ? [2.27, 1.81] : [1.9, 1.56]; bar(-t, t, -0.05, top); arms(0.4, at);
  if (kind === 'cross') return;
  leaf([-0.31, 1.2], [-0.3, 1.34], [-0.21, 1.44], [-0.09, 1.42], [-0.05, 1.3], [-0.07, 1.14], [-0.23, 1.1]); // the tail
  leaf([-0.23, 1.11], [-0.12, 1.04], [0.06, 1.02], [0.2, 1.07], [0.24, 1.18], [0.12, 1.2], [-0.09, 1.19]); leaf([0.09, 1.16], [0.14, 1.32], [0.17, 1.45], [0.23, 1.47], [0.31, 1.39], [0.24, 1.31], [0.23, 1.16]);
}
/** The vases at the corners and on the gable, the plate again: a square foot, a thin neck, a bowl that opens to a square rim, a pointed lid. */
function vase(kit: MeshKit, x: number, z: number, y: number, h: number, detail: Detail) {
  if (detail) { finial(kit, x, z, y, h, detail, true); return; }
  const at = (list: [number, number][]) => list.map(([w, v]) => [w * h, y + v * h] as [number, number]);
  turned(kit, x, z, at([[0.2, 0], [0.2, 0.26], [0.13, 0.36], [0.09, 0.42]]), 4, Math.PI / 4); turned(kit, x, z, at([[0.09, 0.42], [0.13, 0.48], [0.08, 0.53], [0.17, 0.62], [0.21, 0.74]]), 8, Math.PI / 8);
  turned(kit, x, z, at([[0.14, 0.68], [0.32, 0.79], [0.32, 0.81], [0, 1]]), 4, Math.PI / 4);
}

/** A bell tower over the cornice, off the plate no. 528: an opening that draws in at its head, fluted corner piers, a cornice bent in an arch over each opening,
 *  a hollow neck, a second cornice, a spire with cut corners. Heights of cornice and top by the laser. The jalousies are on the plate; whether they are there now is not seen. */
function tower(kit: MeshKit, x: number, skin: Skin, detail: Detail, blinds: boolean) {
  const z = -HALF, H = HALF, foot = CORNICE - 0.3, q = Math.SQRT2, near = detail === 0;
  const spire: Path = [[1.05, 17.4], [0.78, 17.9], [0.62, 18.6], [0.54, 19.3], [0.68, 19.4], [0.68, 19.6], [0.42, 19.85], [0.2, 20], [0.15, 20.35], [0.02, 20.4]];
  if (detail === 2) {
    kit.material = skin.wall; kit.box(x, z, foot, 16.3, H, H, [false, true]); kit.material = 'dark'; for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) facade(kit, x + nx * H, z + nz * H, nx, nz).panel(-1, 1, 12.9, 15.7, 0.08);
    kit.material = 'stone'; turned(kit, x, z, [[2.6 * q, 16], [2.6 * q, 16.3], [1.7 * q, 17], [1 * q, 17.4], [0.6 * q, 19.5], [0, 20.4]], 4, Math.PI / 4); return;
  }
  const line = both(near ? [[-H - 0.42, 16.3], [-1.4, 16.3], [-1.1, 16.42], [-0.8, 16.68], [-0.45, 16.92], [0, 17]] : [[-H - 0.42, 16.3], [-1.35, 16.3], [-0.6, 16.85], [0, 17]]), lower = line.map(([u, y]) => [Math.max(-H - 0.2, Math.min(H + 0.2, u)), y - 0.28] as const);
  for (const [nx, nz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const f = facade(kit, x + nx * H, z + nz * H, nx, nz), o = { u: 0, half: 1.05, y0: 12.45, spring: 14.85, rise: 1.05 };
    kit.material = skin.wall;
    if (near) f.wall(-H, H, foot, 16.2, [o], 8, { depth: 0.6, reveal: 'stone', back: 'dark' }); else { f.panel(-H, H, foot, 16.2, 0); kit.fan([[-1.35, 16.2], [1.35, 16.2], [0.6, 16.6], [0, 16.75], [-0.6, 16.6]].map(([u, y]) => f.at(u, y, 0)), f.out); /* (under the bent cornice) */ kit.material = 'dark'; f.fill(o, 0.1, 4); }
    kit.material = 'stone'; bent(f, 0, line, near ? 0.28 : 0.5, -0.8, 0.42); if (near) bent(f, 0, lower, 0.56, 0, 0.2);
    for (const s of [-1, 1]) {
      const m = s * 1.82; f.block(m - 0.48, m + 0.48, 11.15, 15.7, 0, 0.1);
      if (!near) continue;
      f.surround(o, 0.27, 0.06, 8); f.block(m - 0.52, m + 0.52, 14.45, 14.7, 0, 0.2); shaped(f, m, [[0.2, 14.85], [0, 15.15]], 0.1, 0.17);
      for (const g of [-0.2, 0.2]) { kit.material = 'stoneOld'; f.panel(m + g - 0.05, m + g + 0.05, 11.7, 14.35, 0.115); } kit.material = 'stone';
      f.block(Math.min(s * 0.7, s * 1.07), Math.max(s * 0.7, s * 1.07), 14.9, 15.3, -0.4, 0.06); // the shoulders that draw it in
    }
    if (near) { f.block(-0.16, 0.16, 15.85, 16.5, 0, 0.28); kit.material = 'dark'; f.panel(-1.05, 1.05, 12.45, nz > 0 ? 13.62 : 15, -0.04); /* (the roof runs on inside the tower) */ rail(f, -1.05, 1.05, 12.45, 0.8, 0, 'stone', detail); }
  }
  if (near) {
    if (blinds) { const f = facade(kit, x, 0, 0, 1); kit.material = 'dark'; f.panel(-1.05, 1.05, 12.45, 15.2, -0.3); kit.material = 'stoneOld'; for (let y = 13.65; y < 15.7; y += 0.2) { const w = y < 14.85 ? 1.05 : y < 15.35 ? 0.7 : 0.5; f.panel(-w, w, y, y + 0.09, -0.28); } }
    else { kit.material = 'iron'; turned(kit, x, z + H - 0.45, [[H * 0.24, 12.9], [H * 0.16, 13.6], [H * 0.1, 14.1], [0, 14.2]], 8); }
  }
  kit.material = 'stone';
  turned(kit, x, z, near ? [[(H - 0.1) * q, 16.3], [1.95 * q, 16.45], [1.74 * q, 16.75], [1.66 * q, 17.05], [1.95 * q, 17.1], [2 * q, 17.35], [1 * q, 17.42]] : [[(H - 0.1) * q, 16.3], [1.7 * q, 16.8], [2 * q, 17.1], [2 * q, 17.35], [1 * q, 17.42]], 4, Math.PI / 4);
  const round8 = (h: number, y: number) => ([[-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6], [1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6]] as const).map(([a, b]) => v3(x + a * h, y, z + b * h)), steps8 = near ? spire : spire.filter((_, i) => ![1, 3, 5, 7, 8].includes(i));
  for (let i = 1; i < steps8.length; i++) { const [h, y] = steps8[i - 1], [g, t] = steps8[i], a = round8(h, y), b = round8(g, t); for (let k = 0; k < 8; k++) { const l = (k + 1) % 8, n = a[k].clone().add(a[l]).multiplyScalar(0.5).sub(v3(x, y, z)).normalize().multiplyScalar(t - y).add(v3(0, h - g, 0)); kit.quad(a[k], a[l], b[l], b[k], n); } }
  if (!near) return;
  for (const s of [-1, 1]) for (const k of [-1, 1]) turned(kit, x + s * 1.2, z + k * 1.2, [[0.12, 17.36], [0.24, 17.55], [0.2, 17.75], [0, 17.84]], 6); // the scrolls at the corners of its foot
  iron(kit, x, z, 20.38, x < 0 ? 'cock' : 'cross');
}

/** The roofs round the court: the wings 12.9 m deep, the south one 17.2, all of one slope, so that its ridge lies half a metre higher. */
function roofs(kit: MeshKit, [x0, z0, x1, z1]: Box, [a0, b0, a1, b1]: Box, eaves: number) {
  const e = 0.45, S = 0.334, [l, d, r, u] = [x0 - e, z0 - e, x1 + e, z1 + e], [a, b, c, g] = [a0 + e, b0 + e, a1 - e, b1 - e], y = (run: number) => eaves + run * S;
  const h = (a - l) / 2, k = (b - d) / 2, n = (u - g) / 2, m = (b + d) / 2, p = (x: number, z: number, run: number) => v3(x, y(run), z);
  kit.material = SKIN.roof;
  for (const s of [-1, 1]) { // the side wings: outer slope, inner slope
    const X = s < 0 ? l : r, I = s < 0 ? a : c, M = (X + I) / 2;
    kit.quad(p(X, d, 0), p(X, u, 0), p(M, u - h, h), p(M, d + h, h), UP); kit.quad(p(I, b, 0), p(I, g, 0), p(M, g + h, h), p(M, b - h, h), UP);
    // the front and the south range are deeper than the wings: their ridges run on, higher, over the ends of the wings' own
    for (const [outer, inner, foot, ridge, run] of [[d + h, b - h, b, m, k], [u - h, g + h, g, u - n, n]]) {
      const end = p(X - s * run, ridge, run); kit.tri(p(M, outer, h), p(M, inner, h), end, UP); kit.tri(p(I, foot, 0), p(M, inner, h), end, UP);
    }
  }
  kit.quad(p(l, u, 0), p(r, u, 0), p(r - n, u - n, n), p(l + n, u - n, n), UP); kit.quad(p(a, g, 0), p(c, g, 0), p(r - n, u - n, n), p(l + n, u - n, n), UP);
  kit.quad(p(l, d, 0), p(r, d, 0), p(r - k, m, k), p(l + k, m, k), UP); kit.quad(p(a, b, 0), p(c, b, 0), p(r - k, m, k), p(l + k, m, k), UP);
}

/** The court falls five metres to the south, as the laser and the relief have it: a lawn on the slope and the walls down to it. Whether the lowest wall has windows is not seen. */
function court(kit: MeshKit, ground: Ground, skin: Skin, detail: Detail) {
  const [a, b, c, d] = COURT, deep = Math.min(...[a, 0, c].map((x) => ground(x, b))) - 1, n = detail === 2 ? 2 : 8;
  kit.material = skin.wall;
  for (const [x0, z0, x1, z1, nx, nz] of [[a, b, c, b, 0, 1], [a, d, c, d, 0, -1], [a, b, a, d, 1, 0], [c, b, c, d, -1, 0]] as const) kit.quad(v3(x0, deep, z0), v3(x1, deep, z1), v3(x1, -1, z1), v3(x0, -1, z0), v3(nx, 0, nz));
  kit.material = 'lawn'; const p = (i: number, k: number) => { const [x, z] = [a + (c - a) * i / n, b + (d - b) * k / n]; return v3(x, ground(x, z) + 0.15, z); };
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) kit.quad(p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1), UP);
}

/** seminary: the wings round their court and the front, but for its middle. */
export const seminary: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, W = w / 2, box: Box = [-W, -d, W, 0], first = isFirst(it), skin = first ? RED : SKIN, top = first ? CORNICE + 0.05 : EAVES, rows = first ? [LOW, MAIN] : [LOW, MAIN, ATTIC], bays = first ? THREE.slice(0, 3) : THREE, foot = footOf(ground, box), near = detail === 0;
  // (its roof ends at the front's own face, or it would come out through the towers and the gable)
  ring(kit, { box: [-W, -d, W, -0.5], court: COURT, eaves: top, rise: 2.3, roof: () => roofs(kit, [-W, -d, W, -0.5], COURT, top), courtFloor: -14, skin, step: 3.4, rows, inner: detail === 2 ? [] : rows, hide: 'f', well: false, arcades: [], bands: first ? [[STRING - 0.1, 0.2, 0.1]] : [[STRING - 0.1, 0.2, 0.1], [CORNICE - 0.35, 0.4, 0.35]], quoins: 1.1, far: 3 }, ground, detail);
  court(kit, ground, skin, detail);
  const f = facade(kit, 0, 0, 0, 1);
  kit.material = skin.wall; f.panel(-4.4, 4.4, foot, top, -0.45); // behind the church's front, which is an entry of its own
  for (const s of [-1, 1]) {
    const part = (a: number, b: number, r: readonly Row[], n = 1, high = top) => front(f, Math.min(s * a, s * b), Math.max(s * a, s * b), foot, high, r, skin, detail, { n, land: ground, cellar: false, far: 1 });
    part(4.3, 13.2, bays, 3); part(13.2, 17.7, [bare(LOW), bare(MAIN)], 1, CORNICE - 0.3); part(17.7, 18.65, []); part(18.65, 27.45, bays, 3); part(27.45, W, []);
    kit.material = skin.wall; f.block(s > 0 ? W - 0.6 : -W, s > 0 ? W : -W + 0.6, foot, top, -0.5, 0);
    const x = s * TOWER;
    tower(kit, x, skin, detail, year < 1955);
    if (detail === 2) continue;
    // what binds the front: foot, string, cornice, eaves; the cornice bends over the clocks
    const band = (a: number, b: number, y0: number, y1: number, out: number) => { kit.material = 'stone'; ledge(f, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, out, detail); };
    band(4.3, W, STRING - 0.1, STRING + 0.1, 0.1); band(4.3, TOWER - 1.35, CORNICE - 0.35, CORNICE + 0.05, 0.4); band(TOWER + 1.35, W, CORNICE - 0.35, CORNICE + 0.05, 0.4);
    if (!first) { band(4.8, TOWER - HALF, EAVES - 0.35, EAVES, 0.3); band(TOWER + HALF, W, EAVES - 0.35, EAVES, 0.3); }
    kit.material = 'stoneOld'; f.block(Math.min(s * 4.3, s * W), Math.max(s * 4.3, s * W), foot, 0.95, 0, 0.09);
    kit.material = 'stone';
    for (const u of [TOWER - 1.85, TOWER + 1.85, W - 0.65]) { pier(f, s * u, 0.5, 0, 9.75, 0.16, detail); f.block(s * u - 0.5, s * u + 0.5, 9.75, CORNICE - 0.35, 0, 0.12); }
    if (!first) pier(f, s * (W - 0.65), 0.55, CORNICE + 0.05, EAVES - 0.35, 0.14, detail);
    vase(kit, s * (W - 0.6), -0.6, top, 2.3, detail);
    f.surround({ u: x, half: 1.05, y0: CORNICE - 0.6, spring: CORNICE - 0.6, rise: 1.05 }, 0.32, 0.4, near ? 8 : 4);
    const disc = (radius: number, out: number, matter: string) => { kit.material = matter; const m = near ? 20 : 8; kit.fan(Array.from({ length: m }, (_, i) => f.at(x + Math.cos(i / m * Math.PI * 2) * radius, 10.15 + Math.sin(i / m * Math.PI * 2) * radius, out)), f.out); };
    disc(1, 0.2, 'stone'); disc(0.85, 0.23, 'white');
    if (near) {
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, p = (r: number, b: number) => f.at(x + Math.sin(b) * r, 10.15 + Math.cos(b) * r, 0.24); kit.material = 'stoneOld'; kit.quad(p(0, 0), p(0.27, a - 0.24), p(0.54, a), p(0.27, a + 0.24), f.out); }
      disc(0.08, 0.25, 'dark'); kit.material = 'dark'; f.panel(x - 0.03, x + 0.03, 10.15, 10.8, 0.26); f.panel(x, x + 0.48, 10.12, 10.18, 0.26);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; f.panel(x + Math.sin(a) * 0.72 - 0.04, x + Math.sin(a) * 0.72 + 0.04, 10.15 + Math.cos(a) * 0.72 - 0.07, 10.15 + Math.cos(a) * 0.72 + 0.07, 0.25); }
kit.material = 'stone'; bent(f, x, both([[-1.35, 9.95], [-1.05, 9.72], [-0.72, 9.32], [-0.35, 9.1], [0, 9.04]]), 0.12, 0, 0.24);
      for (const u of [8.75, 23.05]) { kit.material = 'stone'; f.block(s * u - 1.05, s * u + 1.05, 5.95, 6.2, 0, 0.55); f.block(s * u - 1.05, s * u + 1.05, 9.52, 9.7, 0, 0.25); for (const k of [-0.75, 0.75]) f.block(s * u + k - 0.13, s * u + k + 0.13, 5.5, 5.95, 0, 0.42); rail(f, s * u - 0.95, s * u + 0.95, 6.2, 0.85, 0.42, 'stone', detail); }
    }
    // small round gables: over the tall windows, and over the attic's, through the eaves
    kit.material = 'stone'; const m = near ? 4 : 2;
    for (const u of [8.75, 23.05]) shaped(f, s * u, round(1.15, 9.7, 0.45, m), 0, 0.25);
    if (!first) for (const u of BAYS) shaped(f, s * u, u === 8.75 || u === 23.05 ? [[0.95, EAVES - 0.1], [0, EAVES + 0.42]] : round(0.95, EAVES - 0.1, 0.45, m), -0.9, 0.34);
    for (const u of BAYS) { dressed(f, s * u, LOW, false, near); if (u !== 8.75 && u !== 23.05) dressed(f, s * u, MAIN, true, near); }
    dressed(f, x, LOW, false, near);
  }
};

/** The back of the church, seen from the court: the choir's window and corner piers, two glazed arches on each side of it, till the works a porch and railings. */
function courtSide(kit: MeshKit, ground: Ground, skin: Skin, detail: Detail, before: boolean) {
  if (detail === 2) return;
  const b = facade(kit, 0, -27.2, 0, -1), n = detail ? 4 : 8, arch = (f: typeof b, u: number, half: number, y0: number, spring: number, rise: number, frame: number, bars = true) => {
    const o = { u, half, y0, spring, rise }; kit.material = 'glass'; f.fill(o, 0.04, n); kit.material = 'stoneOld'; f.surround(o, frame, 0.14, n);
    if (bars && !detail) { kit.material = 'white'; upright(f, { u, half, spring, rise }, n, u - 0.04, u + 0.04, y0, 0.07); for (let y = y0 + 0.75; y < spring + 0.1; y += 0.75) f.panel(u - half, u + half, y - 0.03, y + 0.03, 0.07); }
  };
  const pierAt = (f: typeof b, u: number, w: number, y0: number, y1: number) => { kit.material = 'stoneOld'; f.block(u - w, u + w, y0, y1, 0, 0.1); };
  arch(b, 0, 0.5, 7.7, 9.2, 0.5, 0.25); arch(facade(kit, 0, -18.2, 0, -1), 0, 1.15, 12.2, 13.1, 1.05, 0.3);
  const foot = Math.min(-1.5, ground(-9.5, -27.5), ground(9.5, -27.5)) - 0.4;
  for (const s of [-1, 1]) {
    pierAt(b, s * 4.65, 0.25, 7.3, 10.4); pierAt(b, s * 9.2, 0.3, foot, 7.1);
    for (const u of [6.05, 7.75]) arch(b, s * u, 0.58, 3, 5.4, 0.58, 0.2);
    kit.material = 'stoneOld'; ledge(b, Math.min(s * 5, s * 8.9), Math.max(s * 5, s * 8.9), 2.6, 2.8, 0.12, detail, false);
    const side = facade(kit, s * 9.5, -22.7, s, 0); pierAt(side, s * 4.2, 0.3, foot, 7.1);
    if (!detail) for (const [u, y, h] of [[-3, 0, 1.4], [-0.6, 0, 1.4], [1.8, 0, 1.4], [-3, 3.9, 1.2], [1.8, 3.9, 1.2]]) { kit.material = 'stoneOld'; side.block(u - 0.42, u + 0.42, y - 0.15, y + h + 0.15, 0, 0.05); kit.material = 'glass'; side.panel(u - 0.27, u + 0.27, y, y + h, 0.07); }
    if (before) {
      kit.material = 'stoneOld'; finial(kit, s * 9.5, -27, 7.3, 1.6, detail, true);
      if (!detail) { kit.material = 'iron'; const bar = (x0: number, z0: number, x1: number, z1: number) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = Math.max(0.02, Math.abs(x1 - x0) / 2), hz = Math.max(0.02, Math.abs(z1 - z0) / 2); kit.box(cx, cz, 8.25, 8.3, hx, hz, [true, true]); const m = Math.round(Math.max(hx, hz) * 2 / 0.8); for (let i = 0; i <= m; i++) kit.box(x0 + (x1 - x0) * i / m, z0 + (z1 - z0) * i / m, 7.3, 8.25, 0.02, 0.02, [false, false]); }; bar(s * 5.1, -27.3, s * 9.2, -27.3); bar(s * 9.7, -26.6, s * 9.7, -18.4); }
    }
  }
  if (!before) return;
  // the porch: a gable on a wide blind arch, three round windows, a closet at its side
  const D = 1.3, W = 3.9, p = facade(kit, 0, -27.2 - D, 0, -1);
  kit.material = skin.wall; shaped(p, 0, [[W, foot], [W, 4]], -D, 0, false); shaped(p, 0, [[W, 4], [0, 7]], -D, 0, false);
  kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(v3(s * (W + 0.35), 3.85, -27.2), v3(s * (W + 0.35), 3.85, -27.5 - D), v3(0, 7.12, -27.5 - D), v3(0, 7.12, -27.2), UP);
  kit.material = 'stoneOld'; ledge(p, -W - 0.1, W + 0.1, 3.75, 4, 0.25, detail); p.block(-W, W, 0.75, 1, 0, 0.08); for (const s of [-1, 1]) pierAt(p, s * (W - 0.22), 0.22, -1.6, 3.75);
  p.surround({ u: 0, half: 3, y0: -1.6, spring: -1.6, rise: 2.15 }, 0.28, 0.12, n);
  for (const [u, y] of [[0, 4.75], [-2, 2.4], [2, 2.4]]) for (const [q, out, m] of [[0.48, 0.1, 'stoneOld'], [0.27, 0.13, 'glass']] as const) { kit.material = m; const k = detail ? 6 : 12; kit.fan(Array.from({ length: k }, (_, i) => p.at(u + Math.cos(i / k * Math.PI * 2) * q, y + Math.sin(i / k * Math.PI * 2) * q, out)), p.out); }
  kit.material = skin.wall; kit.box(-W - 0.9, -27.2 - D / 2, -1.6, 1.6, 0.9, D / 2, [true, false]);
  kit.material = 'tile'; kit.quad(v3(-W, 2.6, -27.2), v3(-W, 2.6, -27.35 - D), v3(-W - 1.95, 1.55, -27.35 - D), v3(-W - 1.95, 1.55, -27.2), UP); kit.material = skin.wall; kit.tri(v3(-W, 1.6, -27.2 - D), v3(-W - 1.8, 1.6, -27.2 - D), v3(-W, 2.55, -27.2 - D), v3(0, 0, -1));
}

/** seminaryChurch: the middle of the front and the church behind it, in the same frame. */
export const seminaryChurch: Builder = (kit, it, ground, detail, year) => {
  const f = facade(kit, 0, 0, 0, 1), near = detail === 0, foot = Math.min(-1, ground(-4.3, 0) - 1, ground(4.3, 0) - 1), H = 4.75, TOP = 15.9, arc = near ? 12 : 5, first = isFirst(it), skin = first ? RED : SKIN, before = year < 2022;
  front(f, -4.3, 4.3, foot, EAVES, [], skin, detail, { cellar: false });
  kit.material = skin.wall; shaped(f, 0, [[H, (first ? CORNICE : EAVES) - 0.4], [H, TOP + 0.3]], -0.7, 0.02, true); kit.box(0, -3.6, (first ? CORNICE : EAVES) - 0.4, 15.55, 4.45, 3.15, [false, false]);
  kit.material = 'tile'; shaped(f, 0, [[4.75, 15.5], [0, 16.85]], -6.75, -0.6, true);
  // the gable, plate no. 528: a plain field, two mouldings up each slope, the lower one toothed; its height by the laser
  if (detail === 2) { kit.material = 'stone'; shaped(f, 0, [[H + 0.45, TOP + 0.3], [0, TOP + 2]], -0.7, 0.45); }
  else {
    const fall = 1.7 / (H + 0.45), slope = (half: number, drop: number): Path => both([[-half, TOP + 2 - drop - fall * half], [0, TOP + 2 - drop]]);
    kit.material = skin.wall; shaped(f, 0, [[H + 0.45, TOP + 0.3], [0, TOP + 2]], -0.7, 0.04, true);
    kit.material = 'stone'; bent(f, 0, slope(H + 0.45, -0.01), 0.3, -0.7, 0.45); for (const e of [-1, 1]) { const u = e * (H + 0.45), y = TOP + 0.31, side = f.at(e, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(u, y - 0.3, -0.7), f.at(u, y - 0.3, 0.45), f.at(u, y, 0.45), f.at(u, y, -0.7), side); kit.quad(f.at(u, y - 0.3, -0.72), f.at(0, y + 1.4, -0.72), f.at(0, y + 1.7, -0.72), f.at(u, y, -0.72), f.out.clone().negate()); } bent(f, 0, slope(H - 0.5, 0.29), 0.3, 0, 0.22);
    shaped(f, 0, [[1.03, TOP + 1.6], [1, TOP + 2.05], [0.62, TOP + 2.2], [0.36, TOP + 2.6], [0.42, TOP + 2.64], [0.42, TOP + 2.75]], -0.55, 0.12, true); iron(kit, 0, -0.2, TOP + 2.75, 'gable');
    if (near) {
      kit.material = 'stoneOld';
      for (let u = 0.12; u < H - 0.6; u += 0.24) for (const s of [-1, 1]) { const y = (v: number) => TOP + 1.47 - fall * Math.abs(v), [l, g] = [s * u - 0.06, s * u + 0.06]; kit.quad(f.at(l, y(l), 0.235), f.at(g, y(g), 0.235), f.at(g, y(g) + 0.17, 0.235), f.at(l, y(l) + 0.17, 0.235), f.out); }
      for (let u = -4.5; u < 4.55; u += 0.24) if (Math.abs(u) > 0.45) f.panel(u - 0.06, u + 0.06, TOP - 0.52, TOP - 0.34, 0.1);
      kit.material = 'stone'; f.block(-4.7, 4.7, TOP - 0.6, TOP - 0.3, 0, 0.08);
    }
  }
  // the church: a square body in two steps, a low pyramid, the lantern
  const z = -12.05, q = Math.SQRT2, box = (matter: string, x: number, at: number, y0: number, y1: number, hx: number, hz: number, top = false) => { kit.material = matter; kit.box(x, at, y0, y1, hx, hz, [matter === 'stone', top]); }, flat = (at: number, y: number, hx: number, hz: number) => kit.quad(v3(-hx, y, at - hz), v3(hx, y, at - hz), v3(hx, y, at + hz), v3(-hx, y, at + hz), UP);
  box(skin.wall, 0, -12.45, -4.5, 15.2, 6.6, 5.75); box('stone', 0, -12.45, 15.2, 15.42, 6.8, 5.95, true); kit.material = 'tile'; flat(-12.45, 15.5, 6.95, 6.1);
  box(skin.wall, 0, z, 15.5, 16.8, 5.3, 5.3); kit.material = 'stone'; turned(kit, 0, z, [[5.3 * q, 16.8], [5.5 * q, 16.8], [5.5 * q, 17.02]], 4, Math.PI / 4);
  kit.material = 'tile'; turned(kit, 0, z, [[5.5 * q, 17.02], [5.65 * q, 17.02], [1.15 * q, 18.95], [0, 18.95]], 4, Math.PI / 4);
  // the choir under a hipped roof, the flat-roofed rooms beside it
  box(skin.wall, 0, -22.7, -4.5, 10.4, 4.9, 4.5); box('stone', 0, -22.7, 10.4, 10.62, 5.05, 4.65, true);
  { const [w, a, b, y, m] = [5.2, -18.2, -27.5, 10.62, 12.7], c = b + 4.9; kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(v3(s * w, y, b), v3(s * w, y, a), v3(0, m, a), v3(0, m, c), UP); kit.tri(v3(-w, y, b), v3(w, y, b), v3(0, m, c), UP); }
  box(skin.wall, 0, -22.65, -4.5, 7.1, 9.5, 4.45); box('stone', 0, -22.65, 7.1, 7.3, 10, 4.95, true); if (!before) box('stone', 0, -22.65, 7.3, 8.3, 9.5, 4.45, true);
  for (const s of [-1, 1]) { box(skin.wall, s * 7.9, -16.55, -4.5, 10.3, 1.35, 1.65); kit.material = 'tile'; kit.quad(v3(s * 6.6, 11, -14.75), v3(s * 9.45, 10.3, -14.75), v3(s * 9.45, 10.3, -18.35), v3(s * 6.6, 11, -18.35), UP); kit.material = skin.wall; for (const e of [-14.9, -18.2]) kit.tri(v3(s * 6.6, 10.3, e), v3(s * 9.25, 10.3, e), v3(s * 6.6, 10.95, e), v3(0, 0, e > -16 ? 1 : -1)); }
  courtSide(kit, ground, skin, detail, before);
  kit.material = skin.wall; turned(kit, 0, z, [[1.15, 18.8], [1.15, 21]], 8, Math.PI / 8);
  kit.material = 'stone'; turned(kit, 0, z, [[1.15, 21], [1.5, 21], [1.45, 21.25], [0.7, 21.8], [0.25, 22.3], [0.2, 22.7], [0, 22.8]], 8, Math.PI / 8);
  if (detail === 2) { kit.material = 'dark'; f.panel(-1, 1, 1, 4.2, 0.2); return; }
  if (!near) { kit.material = 'dark'; turned(kit, 0, z, [[0.05, 22.7], [0.28, 23.05], [0.28, 23.35], [0, 23.5]], 6); }
  if (near) {
    kit.material = 'glass'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = facade(kit, Math.sin(a) * 1.06, z + Math.cos(a) * 1.06, Math.sin(a), Math.cos(a)); g.panel(-0.26, 0.26, 19.4, 20.7, 0.05); }
    iron(kit, 0, z, 22.72, 'lantern');
  }
  // the order: flat piers, the cornice stopped by the great arch, the gable's beam
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    pier(f, s * 4, 0.55, foot + 0.8, 9.75, 0.22, detail); f.block(s * 4 - 0.55, s * 4 + 0.55, 9.75, CORNICE - 0.35, 0, 0.18); pier(f, s * 4.15, 0.55, CORNICE + 0.05, TOP - 0.3, 0.2, detail);
    kit.material = 'stone'; ledge(f, s > 0 ? 3.1 : -H, s > 0 ? H : -3.1, CORNICE - 0.35, CORNICE + 0.05, 0.48, detail);
    vase(kit, s * 4.3, -0.4, TOP + 0.3, 2.45, detail);
  }
  ledge(f, -H, H, TOP - 0.3, TOP + 0.3, 0.45, detail); if (detail < 2) kit.quad(f.at(-H, TOP + 0.3, 0), f.at(H, TOP + 0.3, 0), f.at(H, TOP + 0.3, 0.45), f.at(-H, TOP + 0.3, 0.45), UP);
  // the great arch springs from the cornice: 6.6 m in the clear, its crown at 14.45
  const great = (half: number, wide: number, out: number) => f.surround({ u: 0, half, y0: CORNICE + 0.05, spring: CORNICE + 0.1, rise: half }, wide, out, arc); great(3.3, 0.83, 0.1);
  if (near) { // in three steps, with its keystone; the capitals of the upper piers
    great(3.58, 0.55, 0.15); great(3.98, 0.15, 0.19); shaped(f, 0, [[0.27, 14.3], [0.4, 15.1], [0.5, 15.2], [0.5, 15.4]], 0, 0.34);
    for (const s of [-1, 1]) { f.block(s * 4.15 - 0.6, s * 4.15 + 0.6, 14.3, 14.5, 0, 0.27); shaped(f, s * 4.15, [[0.24, 14.72], [0, 15.08]], 0.15, 0.27); }
  }
  // the arms, the window under its round gable, the balcony, the door
  kit.material = 'stoneOld'; shaped(f, 0, [[0.15, 12.3], [0.6, 12.85], [0.68, 13.6], [0.4, 14.1]], 0, 0.2);
  kit.material = 'glass'; f.fill({ u: 0, half: 0.8, y0: 6.25, spring: 9.7, rise: 0.7 }, 0.06, near ? 6 : 3);
  if (near) { kit.material = 'white'; upright(f, { u: 0, half: 0.8, spring: 9.7, rise: 0.7 }, 6, -0.04, 0.04, 6.25, 0.09); for (const y of [7.4, 8.5, 9.6]) f.panel(-0.8, 0.8, y - 0.04, y + 0.04, 0.09); }
  kit.material = 'stone'; f.surround({ u: 0, half: 0.8, y0: 6.25, spring: 9.7, rise: 0.7 }, 0.3, 0.14, near ? 6 : 3);
  for (const s of [-1, 1]) f.block(s * 1.5 - 0.22, s * 1.5 + 0.22, 6.25, 10.6, 0, 0.26);
  f.block(-1.95, 1.95, 10.6, 10.85, 0, 0.42); shaped(f, 0, round(1.95, 10.85, 0.85, near ? 6 : 3), 0, 0.42);
  f.block(-2.5, 2.5, 5.9, 6.2, 0, 1.05); if (detail) f.block(-2.4, 2.4, 6.2, 7.1, 0.82, 0.98); else rail(f, -2.4, 2.4, 6.2, 0.9, 0.9, 'stone', detail);
  portal(f, { half: 1.15, top: 3.5, rise: 1.15, beam: 5.9, y0: 0.15, gable: 'none', columns: 1, r: 0.34, out: 0.8 }, 'stone', detail);
  kit.material = 'paving'; steps(f, 0, 2.2, 0.15, ground, detail, { landing: 1.2 });
};
