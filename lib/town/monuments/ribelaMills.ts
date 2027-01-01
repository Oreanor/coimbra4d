import type { Builder, Detail } from '../build.ts';
import { facade, MeshKit, v3, walling, wing, type Facade, type Ground, type Row, type Skin } from './modernParts.ts';

// The mills of the canons of Santa Cruz in the valley of the Ribela: a large tank, a channel on stone arches, three water mills, and the two mills turned by beasts in summer.
//   KNOWN: that Prior Jerónimo da Cruz (elected on 22 April 1557) had them built, and their parts: tank, channels on arches, three mills, two horse mills
//   (A. de Oliveira 1971, pp. 491-497, in the blog A' Cerca de Coimbra).
//   DOUBTED: a chronicle has the chapter of 1564 order one water mill and two horse mills, and adds that it was not done (Craveiro 2002, p. 432, note 27).
//   GUESSED: the place by the brook, every size, overshot wheels, one shed for both horse mills, the years they stood.
// Here x runs up the valley along the brook, z towards the brook, y over FLOOR.
// Everything: sites/coimbra-timeline/dossiers/ribela-mills.md
export const RIBELA_MILLS = { at: [388.36, -152.57], turn: 214.8, floor: 57, half: 37, deep: 11.9 } as const;
/** The bed of the channel: it loses 20 cm from the tank to the last wheel. */
export const bedAt = (x: number) => 3.5 + (x - 13) * 0.0042;
/** The middle of each mill, and how far its wheel reaches from its axle. The ground falls faster than the channel: each wheel is larger than the one above it. */
export const MILLS: readonly (readonly [number, number])[] = [[-6, 1.35], [-19, 1.7], [-32, 2.05]];
const CHANNEL = { z0: -4.5, z1: -3.5, end: -34.6, tank: 13, step: 13 / 3, half: 1.72, rise: 1.5 } as const, WHEEL = { z0: -3.28, z1: -2.58 } as const;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), house: Skin = { wall: 'rubbleWarm', trim: 'stoneOld', roof: 'tile' };
const axle = (x: number, r: number) => bedAt(x) - 0.12 - r;

/** The channel: its wall with an arch in each bay, and the trough on top. */
function channel(kit: MeshKit, ground: Ground, detail: Detail) {
  const { z0, z1, end, tank, step, half, rise } = CHANNEL, n = [10, 6, 3][detail], foot = -4.5, count = Math.round((tank - 0.5 - end) / step);
  for (const [z, s] of [[z1, 1], [z0, -1]] as const) {
    const f = facade(kit, 0, z, 0, s), bays = Array.from({ length: count }, (_, i) => -32 + i * step);
    for (const c of bays) {
      const a = c === bays[0] ? end : c - step / 2, b = c === bays[count - 1] ? tank : c + step / 2, arch = { u: s * c, half, y0: foot, spring: bedAt(c) - 0.32 - rise, rise }, [u0, u1] = s > 0 ? [a, b] : [-b, -a];
      kit.material = 'rubbleGrey'; f.wall(u0, u1, foot, bedAt(a), [arch], n, s > 0 ? { depth: z1 - z0, reveal: 'rubbleGrey' } : {});
      if (detail < 2) { kit.material = 'stoneOld'; f.surround(arch, 0.28, 0.05, n, false); }
    }
  }
  const e = facade(kit, end, (z0 + z1) / 2, -1, 0), low = bedAt(end); kit.material = 'rubbleGrey'; e.panel(-0.5, 0.5, foot, low, 0);
  // the trough: two curbs, their ends, the water between them
  const high = 0.42, w = 0.2, y = (x: number) => bedAt(x) + high;
  kit.material = 'stoneOld';
  for (const [a, b, s] of [[z0, z0 + w, -1], [z1 - w, z1, 1]] as const) {
    const out = (s > 0 ? b : a) + s * 0.04, inn = s > 0 ? a : b, lip = 0.05;
    kit.quad(v3(end, low - lip, out), v3(tank, bedAt(tank) - lip, out), v3(tank, y(tank), out), v3(end, y(end), out), v3(0, 0, s)); kit.quad(v3(end, low - lip, out - s * 0.04), v3(tank, bedAt(tank) - lip, out - s * 0.04), v3(tank, bedAt(tank) - lip, out), v3(end, low - lip, out), DOWN);
    kit.quad(v3(end, low, inn), v3(tank, bedAt(tank), inn), v3(tank, y(tank), inn), v3(end, y(end), inn), v3(0, 0, -s));
    kit.quad(v3(end, y(end), inn), v3(tank, y(tank), inn), v3(tank, y(tank), out), v3(end, y(end), out), UP);
  }
  e.panel(-0.54, 0.54, low - 0.05, y(end), 0); facade(kit, end + w, (z0 + z1) / 2, 1, 0).panel(-0.3, 0.3, low, y(end), 0); kit.quad(v3(end, y(end), z0 + w), v3(end + w, y(end), z0 + w), v3(end + w, y(end), z1 - w), v3(end, y(end), z1 - w), UP);
  kit.material = 'water'; kit.quad(v3(end + w, low + 0.24, z0 + w), v3(tank, bedAt(tank) + 0.24, z0 + w), v3(tank, bedAt(tank) + 0.24, z1 - w), v3(end + w, low + 0.24, z1 - w), UP);
}

/** A bar of timber between two points of a wheel. */
const bar = (kit: MeshKit, a: readonly [number, number, number], b: readonly [number, number, number], w: number, h: number) => kit.beam(v3(...a), v3(...b), w, h, v3(0, 0, 1));

/** An overshot wheel, its axle into the house and the spout that feeds it. */
function wheel(kit: MeshKit, x: number, r: number, wall: number, ground: Ground, detail: Detail) {
  const { z0, z1 } = WHEEL, n = [20, 12, 8][detail], y = axle(x, r), c = (z0 + z1) / 2, deep = 0.26, at = (k: number, q: number): [number, number] => [x + Math.cos(k * 2 * Math.PI / n) * q, y + Math.sin(k * 2 * Math.PI / n) * q];
  kit.material = 'timberWorn';
  for (let k = 0; k < n; k++) {
    const [a, b, p, q] = [at(k, r), at(k + 1, r), at(k, r - deep), at(k + 1, r - deep)], out = v3((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - y, 0);
    for (const [z, s] of [[z0, -1], [z1, 1]] as const) for (const t of detail === 2 ? [0] : [0, 0.05]) kit.quad(v3(...p, z - s * t), v3(...q, z - s * t), v3(...b, z - s * t), v3(...a, z - s * t), v3(0, 0, t ? -s : s));
    // the floor of the buckets, and a board between each and the next
    kit.quad(v3(...p, z0), v3(...q, z0), v3(...q, z1), v3(...p, z1), out); kit.quad(v3(...p, z0), v3(...q, z0), v3(...q, z1), v3(...p, z1), out.clone().negate());
    for (const [z, s] of [[z0, -1], [z1, 1]] as const) { const m = z - s * 0.05; kit.quad(v3(...a, z), v3(...b, z), v3(...b, m), v3(...a, m), out); }
    if (detail === 2) { kit.quad(v3(...a, z0), v3(...b, z0), v3(...b, z1), v3(...a, z1), out); continue; }
    const d = at(k + 0.45, r - 0.01), side = v3(-out.y, out.x, 0); for (const s of [1, -1]) kit.quad(v3(...p, z0 + 0.05), v3(...d, z0 + 0.05), v3(...d, z1 - 0.05), v3(...p, z1 - 0.05), side.clone().multiplyScalar(s));
  }
  kit.material = 'timberDark';
  if (detail < 2) for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.2, u: [number, number] = [x + Math.cos(a) * (r - deep + 0.02), y + Math.sin(a) * (r - deep + 0.02)]; for (const z of [z0 + 0.08, z1 - 0.08]) bar(kit, [x, y, z], [...u, z], 0.1, 0.09); }
  kit.beam(v3(x, y, wall - 0.05), v3(x, y, z1 + 0.42), 0.3, 0.3, UP); facade(kit, x, z1 + 0.42, 0, 1).panel(-0.15, 0.15, y - 0.15, y + 0.15, 0);
  // the post that carries its outer end, on a stone
  const foot = ground(x, z1 + 0.3) - 0.5; kit.box(x, z1 + 0.27, foot, y - 0.14, 0.13, 0.12); kit.material = 'stoneOld'; if (!detail) kit.box(x, z1 + 0.27, foot, foot + 0.75, 0.3, 0.26);
  // the spout: a board floor and two sides from the channel to over the crown of the wheel
  const s0 = bedAt(x) + 0.02; kit.material = 'timberWorn'; kit.box(x + 0.15, (-3.5 + z1) / 2, s0 - 0.06, s0, 0.34, (z1 + 3.5) / 2);
  if (detail < 2) { for (const s of [-1, 1]) kit.box(x + 0.15 + s * 0.31, (-3.5 + z1) / 2, s0, s0 + 0.24, 0.03, (z1 + 3.5) / 2); kit.material = 'water'; kit.quad(v3(x - 0.13, s0 + 0.14, -3.5), v3(x + 0.43, s0 + 0.14, -3.5), v3(x + 0.43, s0 + 0.1, z1), v3(x - 0.13, s0 + 0.1, z1), UP); facade(kit, x + 0.15, z1, 0, 1).panel(-0.28, 0.28, s0, s0 + 0.1, 0); }
  // what runs off goes down a small stone gutter to the brook
  const m = [6, 3, 1][detail], g = (z: number) => ground(x, z) + 0.07, zs = Array.from({ length: m + 1 }, (_, i) => -3.45 + (4.6 + 3.45) * i / m);
  for (let i = 0; i < m; i++) { const [a, b] = [zs[i], zs[i + 1]];
    kit.material = 'water'; kit.quad(v3(x - 0.4, g(a), a), v3(x + 0.4, g(a), a), v3(x + 0.4, g(b), b), v3(x - 0.4, g(b), b), UP);
    if (detail < 2) { kit.material = 'rubbleGrey'; for (const s of [-1, 1]) { const p = (q: number, h: number, z: number) => v3(x + s * q, g(z) + h, z); kit.quad(p(0.4, 0.14, a), p(0.66, 0.14, a), p(0.66, 0.14, b), p(0.4, 0.14, b), UP); kit.quad(p(0.4, -0.1, a), p(0.4, -0.1, b), p(0.4, 0.14, b), p(0.4, 0.14, a), v3(-s, 0, 0)); kit.quad(p(0.66, -0.5, a), p(0.66, -0.5, b), p(0.66, 0.14, b), p(0.66, 0.14, a), v3(s, 0, 0)); if (i === m - 1) kit.quad(p(0.4, -0.5, b), p(0.66, -0.5, b), p(0.66, 0.14, b), p(0.4, 0.14, b), v3(0, 0, 1)); } } }
}

/** The big tank: four thick walls, water in it, steps of stone at its foot. */
function tank(kit: MeshKit, ground: Ground, detail: Detail) {
  const [x0, x1, z0, z1] = [CHANNEL.tank, 28, -6.2, 0], top = 4.1, w = 0.55, cope = { top, cope: 'stoneOld' };
  for (const [a, b] of [[[x0, z1 - w / 2], [x1, z1 - w / 2]], [[x1, z0 + w / 2], [x0, z0 + w / 2]], [[x0 + w / 2, z0 + w], [x0 + w / 2, z1 - w]], [[x1 - w / 2, z1 - w], [x1 - w / 2, z0 + w]]] as const) walling(kit, a, b, w, ground, 'rubbleGrey', detail, cope);
  kit.material = 'water'; kit.quad(v3(x0 + w, 3.74, z0 + w), v3(x1 - w, 3.74, z0 + w), v3(x1 - w, 3.74, z1 - w), v3(x0 + w, 3.74, z1 - w), UP);
  // buttresses against the push of the water, on the side of the brook
  if (detail < 2) { const f: Facade = facade(kit, (x0 + x1) / 2, z1, 0, 1); kit.material = 'rubbleGrey'; for (const u of [-6.9, -2.3, 2.3, 6.9]) { const low = Math.min(ground((x0 + x1) / 2 + u, 0.7), 2) - 0.8, p = (e: number, y: number, d: number) => f.at(u + e * 0.4, y, d); kit.quad(p(-1, low, 0.75), p(1, low, 0.75), p(1, 3.5, 0), p(-1, 3.5, 0), v3(0, 0.75, 3)); for (const s of [-1, 1]) kit.tri(p(s, low, 0), p(s, low, 0.75), p(s, 3.5, 0), v3(s, 0, 0)); } }
  // the leat that fills it comes along the slope and out of the ground
  const end = RIBELA_MILLS.half - 0.3, c = -4.2, y = 4.02, hl = 0.3; kit.material = 'water'; kit.quad(v3(x1 - w, y - 0.16, c - hl), v3(end, y - 0.1, c - hl), v3(end, y - 0.1, c + hl), v3(x1 - w, y - 0.16, c + hl), UP);
  for (const s of [-1, 1]) walling(kit, [x1, c + s * (hl + 0.1)], [end, c + s * (hl + 0.1)], 0.2, ground, 'rubbleGrey', detail, { top: [y + 0.02, y + 0.1], cope: 'stoneOld' });
  kit.material = 'stoneOld'; kit.box(end + 0.1, c, 2.6, y + 0.32, 0.14, 0.62);
}

const door = (y: number, w = 0.62, h = 2): Row => ({ y, t: y + h, w, frame: 0.16, back: 'timberDark' }), slit = (y: number): Row => ({ y, t: y + 0.62, w: 0.3, frame: 0.12, back: 'timberDark' });
const mills: Builder = (kit, _it, ground, detail) => {
  channel(kit, ground, detail); tank(kit, ground, detail);
  const front = -5.75;
  for (const [x, r] of MILLS) {
    wheel(kit, x, r, front, ground, detail);
    // one room under tiles: the door is in the gable up the valley, the back is half in the slope
    const floor = Math.max(ground(x + 3.3, front), ground(x, front)) + 0.1, box = [x - 3.2, -11.2, x + 3.2, front] as const;
    wing(kit, { box, eaves: floor + 2.5, rise: 1.25, roof: 'gable', along: 'x', over: 0.35, skin: house, faces: { f: [{ ...slit(floor + 1.35), only: (i, n) => i !== (n - 1) / 2 }], r: [{ ...door(floor), only: (i, n) => i === Math.floor((n - 1) / 2) }], l: [{ ...slit(floor + 1.3), only: (i) => i === 0 }], b: [] }, step: 2.1, cellar: false, lite: true }, ground, detail);
  }
  // the shed of the two mills turned by beasts: two wide doors towards the channel
  const g = Math.max(ground(1, -6.4), ground(11.6, -6.4)) + 0.05;
  wing(kit, { box: [0.6, -11.9, 11.8, -6.4], eaves: g + 2.75, rise: 1.25, roof: 'gable', along: 'x', over: 0.35, skin: house, frontCount: 2, faces: { f: [door(g, 1.15, 2.25)], l: [slit(g + 1.4)], r: [], b: [] }, step: 2.6, cellar: false, lite: true }, ground, detail);
};
export const RIBELA_MILLS_KINDS = { ribelaMills: mills };
