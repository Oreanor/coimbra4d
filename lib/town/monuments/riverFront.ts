import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import type { Monument } from '../city.ts';
import { deck, faceOf } from './estrela.ts';
import { balcony, facade, finial, footOf, front, ledge, pilaster, portal, rail, round, shaped, v3, window, type Facade, type MeshKit, type Row, type Skin } from './modernParts.ts';

/**
 * What meets the eye at the Portagem and along the avenue from the bridge: the bank, the low pink house of the tourist office, the long pale yellow one beside it and the orange one with
 * round windows on the corner after that. Their plans are today's outlines (OpenStreetMap). Floors, axes, doors, colours and heights to about half a metre by eye off the street in 2026,
 * the bank off a photograph of 1909-13 as well (sites/coimbra-timeline/images/portugal/c1909-1913-brandao-portagem-monument-and-bank-portugal-645.jpg). GUESSED: every side that is not seen from the street.
 * No names of firms, no advertising.
 */
type P = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** Its outline in its own frame, which runs with the compass (turn 180). */
const planOf = (it: Monument): P[] => it.outline!.map(([x, z]) => [x - it.at[0], z - it.at[1]]);
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A hipped roof over four walls, `a` to `b` the front, left to right: eaves out by `over`, a ridge along the front. */
function hipped(kit: MeshKit, [a, b, c, d]: readonly P[], y: number, rise: number, over: number, matter: string) {
  const m: P = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4], out = (p: P): P => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]); return mix(m, p, 1 + over * 1.3 / l); };
  const q = [a, b, c, d].map(out), left = mix(q[0], q[3], 0.5), right = mix(q[1], q[2], 0.5), long = Math.hypot(right[0] - left[0], right[1] - left[1]), deep = Math.min(0.48, Math.hypot(q[0][0] - q[3][0], q[0][1] - q[3][1]) / 2 / long), r0 = mix(left, right, deep), r1 = mix(right, left, deep);
  const at = (p: P, h: number) => v3(p[0], h, p[1]), side = (p: P, o: P) => v3(p[0] + o[0] - 2 * m[0], 4, p[1] + o[1] - 2 * m[1]);
  kit.material = matter;
  kit.quad(at(q[0], y), at(q[1], y), at(r1, y + rise), at(r0, y + rise), side(q[0], q[1])); kit.quad(at(q[2], y), at(q[3], y), at(r0, y + rise), at(r1, y + rise), side(q[2], q[3]));
  kit.tri(at(q[1], y), at(q[2], y), at(r1, y + rise), side(q[1], q[2])); kit.tri(at(q[3], y), at(q[0], y), at(r0, y + rise), side(q[3], q[0]));
  kit.material = 'stone'; kit.quad(at(q[0], y - 0.02), at(q[1], y - 0.02), at(q[2], y - 0.02), at(q[3], y - 0.02), DOWN);
}

/** bermudesBank: the Bank of Portugal's house, 1907-12: a rich front of three bays, its left corner a round drum, the long side to the avenue; a domed attic over the middle. */
export const bermudesBank: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, R = 3.1, S = 5, E = 10.2, skin: Skin = { wall: 'plaster', trim: 'stone', roof: 'tile' }, near = detail === 0, foot = footOf(ground, [-W, -d, W, 0]), n = [12, 6, 4][detail];
  const LOW: Row = { y: 1.1, t: 3, w: 0.72, rise: 0.72, frame: 0.24, bars: [2, 2], deep: true }, HIGH: Row = { y: S + 1, t: S + 3.7, w: 0.66, frame: 0.24, head: 'gable', bars: [2, 3], deep: true };
  const f = facade(kit, 0, 0, 0, 1), side = facade(kit, -W, -(d + R) / 2, -1, 0), half = (d - R) / 2, bind = (g: Facade, a: number, b: number) => { if (detail === 2) return; kit.material = 'stone'; g.block(a, b, foot, 0.8, 0, 0.12); ledge(g, a, b, S - 0.2, S + 0.3, 0.26, detail); ledge(g, a, b, E - 0.55, E, 0.5, detail); };
  // the front: a window, the middle set forward, a window
  front(f, -W + R, -2.9, foot, E, [LOW, HIGH], skin, detail, { n: 1, land: ground, cellar: false }); front(f, 2.9, W, foot, E, [LOW, HIGH], skin, detail, { n: 1, land: ground, cellar: false });
  front(f, -2.9, 2.9, foot, E, [{ y: S + 0.9, t: S + 3.9, w: 0.75, frame: 0.16, bars: [2, 4], deep: true }], skin, detail, { n: 3, cellar: false }); bind(f, -W + R, W);
  // the long side, eight windows; the back plain
  front(side, -half, half, foot, E, [LOW, HIGH], skin, detail, { step: 2.95, land: ground, cellar: false }); bind(side, -half, half);
  kit.material = skin.wall; facade(kit, W, -d / 2, 1, 0).panel(-d / 2, d / 2, foot, E, 0); front(facade(kit, 0, -d, 0, -1), -W, W, foot, E, [LOW, HIGH].map((r) => ({ ...r, bars: undefined, head: undefined })), skin, detail, { step: 3.4, land: ground, cellar: false });
  // the drum at the corner
  for (let i = 0; i < n; i++) {
    const t = (k: number) => Math.PI / 2 + k / n * Math.PI / 2, a = t(i + 0.5), g = facade(kit, -W + R + Math.cos(a) * R * Math.cos(Math.PI / 4 / n), -R + Math.sin(a) * R * Math.cos(Math.PI / 4 / n), Math.cos(a), Math.sin(a)), h = R * Math.tan(Math.PI / 4 / n) * 1.02;
    kit.material = skin.wall; g.panel(-h, h, foot, E, 0);
    if (detail < 2) { kit.material = 'stone'; g.block(-h - 0.02, h + 0.02, S - 0.2, S + 0.3, 0, 0.26); g.block(-h - 0.04, h + 0.04, E - 0.55, E, 0, 0.5); g.panel(-h, h, foot, 0.8, 0.1); }
    if (near ? i % 4 === 1 || i % 4 === 2 : i % 2 === 0) { kit.material = 'glass'; g.panel(-h, h, 1.2, 3.5, 0.05); g.panel(-h, h, S + 1, S + 3.7, 0.05); }
  }
  // the head: balusters, urns, the middle's attic under its steep dome
  deck(kit, [[-W, -d], [W, -d], [W, 0], [-W + R, 0], [-W + 0.9, -0.9], [-W, -R]], E, 'stone');
  hipped(kit, [[-W + 1.2, -7], [W - 1, -7], [W - 1, -d + 1], [-W + 1.2, -d + 1]], E, 2.2, 0, 'tile');
  rail(f, -W + R, -2.9, E, 1, -0.3, 'stone', detail); rail(f, 2.9, W, E, 1, -0.3, 'stone', detail); rail(side, -half, half, E, 1, -0.3, 'stone', detail);
  const D: P[] = [[-2.9, 0.15], [2.9, 0.15], [2.9, -5.6], [-2.9, -5.6]]; kit.material = skin.wall;
  for (let i = 0; i < 4; i++) { const { f: g, half: h } = faceOf(kit, D[i], D[(i + 1) % 4]); kit.material = skin.wall; g.panel(-h, h, E, E + 1.9, 0); if (detail < 2) { kit.material = 'stone'; ledge(g, -h, h, E + 1.6, E + 2, 0.25, detail); } }
  const line = detail === 2 ? [[1, 0], [0.4, 3.8]] : [[1, 0], [0.93, 1.3], [0.76, 2.6], [0.45, 3.6]]; // half of it that is left, height
  for (let k = 0; k + 1 < line.length; k++) for (let i = 0; i < 4; i++) { const c: P = [0, -2.725], at = (p: P, [s, y]: number[]) => { const q = mix(c, p, s); return v3(q[0], E + 2 + y, q[1]); }, a = D[i], b = D[(i + 1) % 4]; kit.material = 'slate'; kit.quad(at(a, line[k]), at(b, line[k]), at(b, line[k + 1]), at(a, line[k + 1]), v3(a[0] + b[0], 1, a[1] + b[1] + 5.45)); if (!i && k + 2 === line.length) { kit.material = 'lead'; kit.quad(at(D[0], line[k + 1]), at(D[1], line[k + 1]), at(D[2], line[k + 1]), at(D[3], line[k + 1]), UP); } }
  kit.material = 'dark'; if (detail === 2) return;
  shaped(f, 0, round(1.1, E + 2.6, 1.3, near ? 6 : 3), -1.2, 0.2); kit.material = 'stone'; shaped(f, 0, round(1.45, E + 2, 2.3, near ? 6 : 3), -1.2, 0.12);
  for (const x of [-2.7, 2.7]) finial(kit, x, -0.1, E + 2, 1.7, detail, true); if (near) for (const x of [-W + R, W - 0.3]) finial(kit, x, -0.3, E + 1, 1, detail, true);
  for (const u of [-2.65, 2.65]) pilaster(f, u, 0.3, S + 0.3, E - 0.55, 0.22, detail);
  portal(f, { half: 1.05, top: 2.7, rise: 1, beam: S - 0.3, y0: 0.2, gable: 'none' }, 'stone', detail); rail(f, -2.6, 2.6, S + 0.3, 0.8, 0.35, 'stone', detail);
};

/** tourismHouse: the low pink corner at the foot of the Couraca: two floors under a flat roof, tall green glass below. */
export const tourismHouse: Builder = (kit, it, ground, detail) => {
  const ring = planOf(it), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = 9.6, S = 4.7, skin: Skin = { wall: 'pink', trim: 'stone', roof: 'gravel' }, near = detail === 0;
  for (let i = 0; i < ring.length; i++) {
    const { f, half } = faceOf(kit, ring[i], ring[(i + 1) % ring.length]), main = i === 0, end = i === ring.length - 1;
    if (main) {
      // left to right: a tall pane, the door between two, a tall pane, then plain wall with narrow slits
      const Q = 12.4, cut = Q - half, glass: Row = { y: 0.35, t: 3.7, w: 1.25, frame: 0.2, back: 'doorGreen', deep: true };
      front(f, -half, cut, foot, E, [glass, { y: S + 0.9, t: S + 3.4, w: 0.6, frame: 0.22, bars: [2, 3], deep: true, only: (k) => k !== 1 }], skin, detail, { n: 4, land: ground, cellar: false });
      front(f, cut, half, foot, E, [{ y: 2.4, t: 4.2, w: 0.25, frame: 0.1, back: 'doorGreen' }], skin, detail, { n: 1, land: ground, cellar: false });
      if (detail < 2) {
        const s = Q / 4, u = -half + 1.5 * s; kit.material = 'stone'; f.panel(u - 1.35, u + 1.35, S + 0.1, S + 3.6, 0.04); kit.material = 'glass'; f.panel(u - 1.1, u + 1.1, S + 0.2, S + 3.4, 0.07); balcony(f, u, 1.6, S + 0.2, 'stone', 0.6);
        if (near) { kit.material = 'glass'; for (let k = 0; k < 4; k++) for (const v of [-0.62, 0.62]) f.panel(-half + (k + 0.5) * s + v - 0.5, -half + (k + 0.5) * s + v + 0.5, 0.5, 3.5, -0.15); }
      }
    } else front(f, -half, half, foot, E, end ? [{ y: 0.9, t: 3.3, w: 0.6, frame: 0.2, back: 'doorGreen' }, { y: S + 0.9, t: S + 3.2, w: 1, frame: 0.2, bars: [2, 2], deep: true }] : [], skin, detail, { n: 1, land: ground, cellar: false });
    if (detail < 2) { kit.material = 'stoneOld'; f.block(-half, half, foot, 0.5, 0, 0.08); kit.material = skin.wall; ledge(f, -half, half, E - 0.35, E + 0.05, 0.3, detail); }
  }
  deck(kit, ring, E + 0.05, 'gravel');
};

/** navarroHouse: the long pale yellow house beside it: two floors, in threes a window, a wide one with a balcony, a window; tiles over a broad band. */
export const navarroHouse: Builder = (kit, it, ground, detail) => {
  const ring = planOf(it), foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = 8.4, S = 4.3, skin: Skin = { wall: 'yellow', trim: 'limeTan', roof: 'tile' };
  for (let i = 0; i < 4; i++) {
    const { f, half } = faceOf(kit, ring[i], ring[(i + 1) % 4]), main = i === 0, n = main ? 9 : Math.max(1, Math.round(half * 2 / 4)), step = half * 2 / n;
    const NARROW: Row[] = [{ y: main ? 0.6 : 1.2, t: 3, w: 0.62, frame: 0.24, bars: [2, 4], deep: true }, window(S + 0.9, 1.9, 0.6, { frame: 0.24, bars: [2, 3], deep: true })], WIDE: Row[] = [{ y: 0.1, t: 3.1, w: 1.15, frame: 0.24, bars: [2, 1], deep: true }, { y: S + 0.35, t: S + 2.8, w: 1, frame: 0.24, bars: [4, 4], deep: true }];
    // (a wide one starts lower than its neighbours: each axis has a wall of its own)
    if (main && detail < 2) for (let k = 0; k < n; k++) front(f, -half + k * step, -half + (k + 1) * step, foot, E, k % 3 === 1 ? WIDE : NARROW, skin, detail, { n: 1, land: ground, cellar: false });
    else front(f, -half, half, foot, E, NARROW, skin, detail, { n, land: ground, cellar: false });
    if (detail === 2) continue;
    kit.material = skin.trim; f.block(-half, half, foot, 0.45, 0, 0.06); ledge(f, -half, half, E - 0.7, E, 0.4, detail);
    if (main) for (const k of [0, 1, 2, 3]) pilaster(f, -half + 0.35 + (half * 2 - 0.7) * k / 3, 0.35, foot, E - 0.7, 0.08, detail);
    if (main) for (const k of [1, 4, 7]) balcony(f, -half + (k + 0.5) * half * 2 / 9, 1.35, S + 0.35, 'stone', 0.6);
  }
  hipped(kit, ring, E, 3.2, 0.45, 'tile');
};

/** roundWindowsHouse: the orange corner house further on: two tall floors of round-headed windows in white stone, a small tower with a dark cap over the corner. */
export const roundWindowsHouse: Builder = (kit, it, ground, detail) => {
  const all = planOf(it), ring = [all[0], all[1], all[2], all[3]], foot = Math.min(...ring.map(([x, z]) => ground(x, z))) - 1, E = 12.2, S = 5.6, skin: Skin = { wall: 'ochre', trim: 'stone', roof: 'tile' }, near = detail === 0;
  for (let i = 0; i < 4; i++) {
    const { f, half } = faceOf(kit, ring[i], ring[(i + 1) % 4]), shown = i === 0 || i === 3, n = Math.round(half * 2 / 3.9);
    front(f, -half, half, foot, E, [{ y: i ? 1.1 : 0.2, t: 3.2, w: 0.85, rise: 0.85, frame: 0.28, bars: shown ? [2, 3] : undefined, deep: true }, { y: S + 0.3, t: S + 3.3, w: 0.75, rise: 0.75, frame: 0.3, bars: shown ? [2, 3] : undefined, deep: true, rail: shown }], skin, detail, { n, land: ground, cellar: false });
    if (detail === 2) continue;
    kit.material = 'stone'; f.block(-half, half, foot, 0.7, 0, 0.1); ledge(f, -half, half, S - 0.35, S, 0.25, detail); ledge(f, -half, half, E - 0.6, E, 0.5, detail); for (const u of [-half + 0.4, half - 0.4]) pilaster(f, u, 0.4, 0.7, E - 0.6, 0.1, detail);
  }
  hipped(kit, ring, E, 3.4, 0.4, 'tile');
  const c = mix(ring[0], mix(ring[1], ring[2], 0.5), 0.14); if (detail === 2) return;
  kit.material = 'ochre'; turned(kit, c[0], c[1], [[1.7, E - 0.2], [1.7, E + 2.6]], 8, Math.PI / 8); kit.material = 'slate'; turned(kit, c[0], c[1], [[1.95, E + 2.6], [1.8, E + 3.3], [1.1, E + 4.2], [0.35, E + 4.7], [0, E + 5.8]], 8, Math.PI / 8);
  if (near) { kit.material = 'glass'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = facade(kit, c[0] + Math.sin(a) * 1.58, c[1] + Math.cos(a) * 1.58, Math.sin(a), Math.cos(a)); g.panel(-0.35, 0.35, E + 0.6, E + 2.1, 0.02); } }
};

export const RIVER_FRONT_KINDS: Record<string, Builder> = { bermudesBank, tourismHouse, navarroHouse, roundWindowsHouse };
