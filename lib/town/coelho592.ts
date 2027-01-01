import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import { plate, type Detail } from './vasco522.ts';
import { DRIVE } from './coelhoYard.ts';
import { AXES, STRIP, bank, fence, type Bit } from './coelho592Walls.ts';

// Rua Coelho da Rocha, second part, ticket 592, Street View of June 2026:
// sites/coimbra-timeline/dossiers/today/coelho-da-rocha/README.md.
type Face = ReturnType<typeof facade>;
/** Outside stairs: wall of the outline, where the foot and the top stand on it in metres from its first corner, heights above the sea, how far from the wall the steps begin, where the underside leaves the ground (`open`) and how much thicker the flight is there than at its head (`deep`), and the door at the head (none when `blind`). `side` and `rim`: a parapet of another colour and its height. */
interface Flight { edge: number; foot: number; top: number; from: number; to: number; finish: string; solid?: true; near?: number; blind?: true; open?: number; deep?: number; door?: string; side?: string; rim?: number; head?: number }
const STAIRS: Record<number, Flight[]> = {
  800381598: [{ edge: 1, foot: -1.6, top: 4.55, from: 58.4, to: 63.4, finish: 'rose', solid: true, open: 2.1, deep: .6, door: 'white' }],
  849764589: [{ edge: 3, foot: 10.95, top: 6.25, from: 59.6, to: 63.5, finish: 'white', solid: true, open: 8.1, door: 'white', rim: .6 }],
  // two flights: one climbs beside the house to the yard, the other comes back over it to the door
  892384397: [{ edge: 4, foot: .4, top: 3.8, from: 59.5, to: 61.5, finish: 'limeTan', solid: true, near: 2, blind: true, side: 'white', rim: .95, head: 10.8 }, { edge: 4, foot: 5.3, top: 1.1, from: 61.5, to: 64.7, finish: 'white', near: .95, blind: true }],
  465650899: [{ edge: 4, foot: 10.4, top: 5.5, from: 59.4, to: 62.2, finish: 'limeOld', near: 1.4, blind: true }],
  1038712279: [{ edge: 3, foot: 10.75, top: 6.95, from: 61.7, to: 65.4, finish: 'limeCream', open: 10.3 }],
  1954581662: [{ edge: 1, foot: -.6, top: 3.05, from: 63, to: 66.7, finish: 'limeCream', open: 1, deep: .5 }],
};
const WIDE = 592070109;
const FLATS = 1138704139, TERRACE = 1528225072, CUBE = 1419683859, GABLE = 873037256;

function wall(kit: MeshKit, h: House, edge: number): { f: Face; l: number } {
  const o = h.outline!, [x, z] = o[edge], [p, q] = o[(edge + 1) % o.length], l = Math.hypot(p - x, q - z);
  return { f: facade(kit, x, z, (z - q) / l, (p - x) / l), l };
}

/** A straight flight against the wall, a landing at its head and the door of the flat over it. */
function stair(kit: MeshKit, h: House, { edge, foot, top, from, to, finish, solid, near = 0, blind, open, deep = 0, door = 'timberDark', side = finish, rim = .9, head: end }: Flight, detail: Detail) {
  const { f, l } = wall(kit, h, edge), F = 0, way = Math.sign(top - foot), n = detail === 2 ? 5 : detail ? 9 : Math.round((to - from) / .18), out = near + 1.05;
  const span = (a: number, b: number): [number, number] => a < b ? [a, b] : [b, a], base = from - 1.2;
  const head = end ?? Math.max(.1, Math.min(l - .1, top + way * 1.25)), hangs = (u: number) => open != null && (u - open) * way > 0;
  kit.material = finish; let first: number | undefined;
  for (let i = 0; i < n; i++) {
    const [a, b] = span(foot + (top - foot) * i / n, foot + (top - foot) * (i + 1) / n);
    const y = F + from + (to - from) * (i + 1) / n;
    if (hangs((a + b) / 2)) { f.block(a, b, y - .25, y, 0, solid ? out - .02 : out); first ??= way > 0 ? a : b; } else f.block(a, b, base, y, 0, out);
  }
  // where the flight hangs free it is one slab with an even slope below, not a saw of steps
  if (first != null) {
    const u0 = first, line = (u: number) => F + from + (to - from) * (u - foot) / (top - foot), under = (u: number) => line(u) - .3 - deep * (top - u) / (top - open!), down = f.at(0, 0, 0).sub(f.at(0, 1, 0));
    const [p, q] = span(u0, top);
    kit.quad(f.at(p, under(p), out), f.at(q, under(q), out), f.at(q, line(q), out), f.at(p, line(p), out), f.out);
    kit.quad(f.at(p, under(p), 0), f.at(q, under(q), 0), f.at(q, under(q), out), f.at(p, under(p), out), down);
  }
  const [a, b] = span(top, head);
  f.block(a, b, open != null ? F + to - .3 : base, F + to, 0, out);
  // The side of the flight: a low wall where the photograph has one, an iron rail elsewhere
  kit.material = solid ? side : 'iron';
  const rail = (u0: number, u1: number, y0: number, y1: number, low: number, high: number, d0: number, d1: number) => {
    const ends = u0 < u1 ? [u0, y0, u1, y1] : [u1, y1, u0, y0], [p, yp, q, yq] = ends;
    for (const d of [d0, d1]) kit.quad(f.at(p, yp + low, d), f.at(q, yq + low, d), f.at(q, yq + high, d), f.at(p, yp + high, d), d === d1 ? f.out : f.out.clone().negate());
    kit.quad(f.at(p, yp + high, d0), f.at(q, yq + high, d0), f.at(q, yq + high, d1), f.at(p, yp + high, d1), f.at(0, 1, 0).sub(f.at(0, 0, 0)));
    // Under it and at both ends, or the sky shows through from below
    kit.quad(f.at(p, yp + low, d0), f.at(q, yq + low, d0), f.at(q, yq + low, d1), f.at(p, yp + low, d1), f.at(0, 0, 0).sub(f.at(0, 1, 0)));
    for (const [u, y, way] of [[p, yp, -1], [q, yq, 1]]) kit.quad(f.at(u, y + low, d0), f.at(u, y + low, d1), f.at(u, y + high, d1), f.at(u, y + high, d0), f.at(way, 0, 0).sub(f.at(0, 0, 0)));
  };
  const Y0 = F + from, Y1 = F + to;
  if (solid) { rail(foot, top, Y0, Y1, 0, rim, out - .12, out); rail(top, head, Y1, Y1, 0, rim, out - .12, out); if (open != null) { const [p, q] = span(head, head - way * .12); f.block(p, q, Y1, Y1 + rim, 0, out - .12); } }
  else {
    rail(foot, top, Y0, Y1, .88, .94, out - .07, out - .02); rail(top, head, Y1, Y1, .88, .94, out - .07, out - .02);
    if (detail === 0) for (let i = 0; i <= 2 * n; i++) { const t = i / (2 * n), u = foot + (top - foot) * t, y = Y0 + (Y1 - Y0) * t; f.block(u - .012, u + .012, y, y + .9, out - .06, out - .035); }
  }
  if (blind) return;
  const mid = (top + head) / 2;
  kit.material = 'limeOld'; f.block(mid - .52, mid + .52, Y1, Y1 + 2.15, 0, .05);
  kit.material = door; f.block(mid - .42, mid + .42, Y1, Y1 + 2.05, .05, .07);
  if (door === 'white' && detail < 2) { kit.material = 'glass'; f.block(mid - .08, mid + .1, Y1 + .5, Y1 + 1.8, .07, .08); }
}

/** A fence before the wall `edge`, `d` out of it. */
function pale(kit: MeshKit, h: House, edge: number, detail: Detail, d: number, low: number, bits: readonly Bit[]) {
  const { f } = wall(kit, h, edge);
  fence({ detail, put: (finish, a, b, y0, y1, d0, d1) => { kit.material = finish; f.block(a, b, y0, y1, d0, d1); } }, d, low, bits);
}

/** 208: the gallery at the head of the stair leads to the upper door, with a white parapet at its end. */
function walk(kit: MeshKit, h: House) {
  const { f } = wall(kit, h, 4);
  kit.material = 'white'; f.block(.1, 5, 64.4, 64.7, 0, 1); f.block(.1, 4.6, 61, 64.4, 0, .95); f.block(3.3, 5, 64.7, 65.25, .9, 1); f.block(4.9, 5, 64.7, 65.25, 0, .9);
}

/** 203: a white strip on each axis from the ground to the eaves, windows, doors and balconies let into it. */
function bands(kit: MeshKit, h: House) {
  const { f, l } = wall(kit, h, 2), eaves = h.front?.profile?.eaves ?? h.lidar?.eaves;
  if (eaves == null) return;
  // (from the head of one opening to the foot of the next, with no wall between)
  const level = (k: number) => h.floor + (k ? 3.06 + 2.985 * (k - 1) : 0), foot = (i: number, k: number) => level(k) + (k ? i % 2 === 0 ? .05 : .84 : .79);
  kit.material = 'white';
  AXES.forEach((u, i) => { const put = (y0: number, y1: number) => f.block(u - STRIP, u + STRIP, y0, y1, 0, .03);
    if (i !== 2) put((h.foot ?? h.floor) - .3, foot(i, 0));
    for (let k = 0; k < h.floors; k++) put(level(k) + 2.41, k === h.floors - 1 ? eaves : foot(i, k + 1)); });
  void l;
}

/** 220: beside the house a garage with a terrace and red steps. */
function terrace(kit: MeshKit, h: House, detail: Detail) {
  const F = 60.62;
  const { f } = wall(kit, h, 1), a = .05, b = 5.55, out = 3.7, y = F + 4.2;
  kit.material = 'limeLagoon'; f.block(a, b, F - .8, y, 0, out);
  // The gate looks to the street, along the first corner of the block
  const p = f.at(a, 0, out), q = f.at(a, 0, 0), g = Math.hypot(q.x - p.x, q.z - p.z), front = facade(kit, q.x, q.z, (q.z - p.z) / g, (p.x - q.x) / g);
  kit.material = 'limeOld'; front.block(.45, 3.15, F, F + 2.5, 0, .04);
  kit.material = 'slate'; front.block(.55, 3.05, F, F + 2.4, .04, .06);
  kit.material = 'iron';
  front.block(0, g, y + .86, y + .92, -.08, -.03); f.block(a, b, y + .86, y + .92, out - .08, out - .03);
  if (detail === 0) { for (let u = .1; u < g; u += .16) front.block(u - .012, u + .012, y, y + .88, -.07, -.045); for (let u = a + .1; u < b; u += .16) f.block(u - .012, u + .012, y, y + .88, out - .07, out - .045); }
  // on the terrace a few steps lead to the door under a roof of sheets
  kit.material = 'doorRed'; for (let i = 0; i < 8; i++) f.block(2.2 + .2 * i, 2.4 + .2 * i, y, y + .21 * (i + 1), 0, 1);
  kit.material = 'limeOld'; f.block(3.8, 5.15, y, y + 1.68, 0, 1.1); kit.material = 'iron'; for (const k of [.45, .88]) f.block(3.8, 5.15, y + 1.68 + k, y + 1.72 + k, 1.03, 1.07);
  kit.material = 'timberWorn'; kit.quad(f.at(3.5, y + 3.95, 1.5), f.at(5.3, y + 3.95, 1.5), f.at(5.3, y + 4.3, .02), f.at(3.5, y + 4.3, .02), f.at(0, 1, .25).sub(f.at(0, 0, 0))); kit.quad(f.at(3.5, y + 4.25, .02), f.at(5.3, y + 4.25, .02), f.at(5.3, y + 3.9, 1.5), f.at(3.5, y + 3.9, 1.5), f.at(0, -1, -.25).sub(f.at(0, 0, 0)));
  kit.material = 'doorRed';
  const n = detail === 2 ? 5 : 12;
  for (let i = 0; i < n; i++) f.block(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, F - .8, F + 4.2 * (i + 1) / n, out, out + .95);
}

/** 194: a grey frame standing out round the upper window, which fills it; under a grey slab on a leg the wall is clad in boards round a wide window. */
function frames(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = wall(kit, h, 0), F = h.floor, u = 4, y = F + 4, t = y + 2.1;
  kit.material = 'slate';
  for (const [a, b] of [[u - .98, u - .7], [u + .7, u + .98]]) f.block(a, b, y - .25, t + .25, 0, .42);
  f.block(u - .7, u + .7, y - .25, y, 0, .42); f.block(u - .7, u + .7, t, t + .25, 0, .42);
  f.block(-.5, 4.9, F + 3.2, F + 3.52, 0, .45); f.block(4.65, 4.9, F - .5, F + 3.2, 0, .45);
  f.block(u - .7, u + .7, y + 1, t, .03, .06);
  kit.material = 'glass'; f.block(u - .7, u + .7, y, y + 1, .03, .06);
  kit.material = 'white'; f.block(4.9, l, F - .5, F + 3.5, 0, .03); f.block(-.02, 4.65, F - .8, F + .35, 0, .12);
  kit.material = 'dark'; for (const k of [1, 1.7, 2.35]) for (const [a, b] of k < 1.6 ? [[0, 4.65]] : [[0, 1.15]]) f.block(a, b, F + k, F + k + .03, 0, .015);
  // white walls round the front garden and along the drive; at the end of it a garage in boards under a terrace, by the laser at 61.7 m
  pale(kit, h, 0, detail, 3.5, 56.2, [{ is: 'wall', a: .45, b: 6, top: 58.7, of: 'white' }]);
  const at = (u: number, d: number): [number, number] => { const q = f.at(u, 0, d); return [q.x, q.z]; };
  bank(kit, at(5.95, 3.4), at(5.95, -1.2), 'white', 56.2, [[0, 58.7], [4.6, 58.7]]); bank(kit, at(-2.9, 3.5), at(-2.9, -8.7), 'white', 56.4, [[0, 59.6], [3, 59.75], [12.2, 60.3]]);
  kit.material = 'cobbles'; { const { a, b, from, to, low: y0, high: y1 } = DRIVE, p = f.at(a, y0, from), q = f.at(b, y0, from), r = f.at(b, y1, to), s = f.at(a, y1, to), up = f.at(0, 1, 0).sub(f.at(0, 0, 0)); kit.quad(p, q, r, s, up); f.block(a, b, 57.3, y0, from - .05, from); }
  kit.material = 'limeGrey'; f.block(0, .1, 57.3, 58.35, 0, DRIVE.from);
  kit.material = 'timberPale'; f.block(-3.7, 5.5, 57.8, 61.7, -14, -8.75); f.block(-3.7, 0, 61.7, 62.6, -8.95, -8.75); f.block(-3.7, -3.5, 61.7, 62.6, -14, -8.95);
  kit.material = 'dark'; for (const y of [61.35, 61.85, 62.3]) f.block(-3.7, 0, y, y + .03, -8.75, -8.735);
  kit.material = 'slate'; f.block(-3.4, -1, 58, 61.25, -8.75, -8.7); if (detail < 2) { kit.material = 'dark'; for (let y = 58.9; y < 61.2; y += .3) f.block(-3.4, -1, y, y + .02, -8.7, -8.695); }
}

/** 203: a white wall before its garden with piers at the gate, and on past the drive of the garages to nº 225. Measured off two cameras, 8.6 m before the front. */
const FLATS_FENCE: Bit[] = [{ is: 'wall', a: -2.5, b: .5, top: 60.1, of: 'white' }, { is: 'wall', a: .5, b: 7.3, top: 60.6, of: 'white' }, { is: 'pier', a: 7.3, b: 8, top: 60.95, of: 'white' }, { is: 'gate', a: 8, b: 10, top: 60.85, of: 'iron', foot: 59.6, leaves: 2 }, { is: 'wall', a: 10, b: 17.4, top: 61.15, of: 'white' }, { is: 'pier', a: 17.4, b: 18.2, top: 61.7, of: 'white' },
  { is: 'wall', a: 20.75, b: 24.9, top: 61.65, of: 'white' }, { is: 'wall', a: 24.9, b: 29.3, top: 62.2, of: 'white' }];
/** 225: a low wall of concrete, open at the path to the door and at the two drives, with a green gate to the garden on the right. */
function low(kit: MeshKit, h: House, detail: Detail) {
  pale(kit, h, 2, detail, 6.3, 60.2, [{ is: 'pipes', a: .6, b: 3.4, top: 0, of: 'doorGreen', at: [62.15, 62.4] }, { is: 'wall', a: .6, b: 7.1, top: 62.05, of: 'limeGrey' }, { is: 'wall', a: 9, b: 13.2, top: 62.5, of: 'limeGrey' }, { is: 'wall', a: 15.7, b: 17.6, top: 62.8, of: 'limeGrey' }]);
  // (the leaf stands open, across the line of the wall)
  const { f } = wall(kit, h, 2); kit.material = 'doorGreen'; for (const y of [61.85, 62.25, 62.65]) f.block(15.55, 15.6, y, y + .05, 4.8, 6.3); for (let d = 4.8; d < 6.3; d += detail ? .3 : .14) f.block(15.56, 15.59, 61.85, 62.8, d, d + .03);
}

/** 227: on its southern end a stair to the upper door, tiles over the door, and a wall of brown stone behind it up to the roof. */
function gable(kit: MeshKit, h: House, detail: Detail) {
  const { f } = wall(kit, h, 3), o = h.outline!, [a, b] = [o[3], o[4]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), slopes = h.front?.profile?.measured?.roof.slopes, F = h.floor, up = F + 3.3;
  if (!slopes) return;
  const roof = (u: number) => { const x = a[0] + (b[0] - a[0]) * u / L - o[0][0], z = a[1] + (b[1] - a[1]) * u / L - o[0][1]; return Math.min(...slopes.map(([p, q, y]) => y + p * x + q * z)) - .12; };
  kit.material = 'rubbleWarm'; plate(f, [[0, F - .6], [4.2, F - .6], [4.2, roof(4.2)], [0, roof(0)]], .05, .05);
  stair(kit, h, { edge: 3, foot: -1.2, top: 2, from: F - .1, to: up, finish: 'limeGrey', blind: true }, detail);
  kit.material = 'limeOld'; f.block(2.1, 3.2, up, up + 2.15, .05, .09); kit.material = 'timberDark'; f.block(2.2, 3.1, up, up + 2.05, .09, .11);
  kit.material = 'tile'; kit.quad(f.at(1.6, up + 2.35, 1.1), f.at(3.7, up + 2.35, 1.1), f.at(3.7, up + 2.75, .05), f.at(1.6, up + 2.75, .05), f.at(0, 1, 0).sub(f.at(0, 0, 0)));
  kit.material = 'limeOld'; f.block(1.6, 3.7, up + 2.25, up + 2.35, .05, 1.1);
}

export function coelho592Trim(kit: MeshKit, h: House, detail: Detail) {
  if (h.front?.from !== 2026 || !h.outline) return;
  const save = kit.material, flight = STAIRS[h.seed];
  if (flight) { for (const one of flight) stair(kit, h, one, detail); if (h.seed === 892384397) walk(kit, h); }
  else if (h.seed === FLATS) { bands(kit, h); pale(kit, h, 2, detail, 8.6, 58, FLATS_FENCE); }
  else if (h.seed === WIDE) low(kit, h, detail);
  else if (h.seed === CUBE) frames(kit, h, detail);
  else if (h.seed === TERRACE) terrace(kit, h, detail);
  else if (h.seed === GABLE) gable(kit, h, detail);
  kit.material = save;
}
