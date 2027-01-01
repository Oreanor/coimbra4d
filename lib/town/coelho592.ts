import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import { plate, type Detail } from './vasco522.ts';
import { AXES } from './coelho592Walls.ts';

// Rua Coelho da Rocha, second part, ticket 592, Street View of June 2026:
// sites/coimbra-timeline/dossiers/today/coelho-da-rocha/README.md.
type Face = ReturnType<typeof facade>;
/** Outside stairs to the upper flat: wall of the outline, where the foot and the top stand on it in metres from its first corner, heights above the sea, how far from the wall the steps begin (the balcony of that house stands before them). */
const STAIRS: Record<number, { edge: number; foot: number; top: number; from: number; to: number; finish: string; solid?: true; near?: number; blind?: true }> = {
  800381598: { edge: 1, foot: -1.6, top: 4, from: 58.4, to: 63.3, finish: 'rose', solid: true },
  849764589: { edge: 3, foot: 11, top: 6, from: 59.6, to: 63.3, finish: 'white', solid: true },
  892384397: { edge: 4, foot: .5, top: 6.5, from: 59.2, to: 64.5, finish: 'limeOld', solid: true, near: 1.4 },
  465650899: { edge: 4, foot: 10.4, top: 5.5, from: 59.4, to: 62.2, finish: 'limeOld', near: 1.4, blind: true },
  1038712279: { edge: 3, foot: 10, top: 5.2, from: 61.7, to: 65.45, finish: 'limeCream' },
  1954581662: { edge: 1, foot: -.6, top: 3.05, from: 63, to: 66.7, finish: 'limeCream' },
};
const FLATS = 1138704139, TERRACE = 1528225072, CUBE = 1419683859, GABLE = 873037256;

function wall(kit: MeshKit, h: House, edge: number): { f: Face; l: number } {
  const o = h.outline!, [x, z] = o[edge], [p, q] = o[(edge + 1) % o.length], l = Math.hypot(p - x, q - z);
  return { f: facade(kit, x, z, (z - q) / l, (p - x) / l), l };
}

/** A straight flight against the wall, a landing at its head and the door of the flat over it. */
function stair(kit: MeshKit, h: House, { edge, foot, top, from, to, finish, solid, near = 0, blind }: (typeof STAIRS)[number], detail: Detail) {
  const { f, l } = wall(kit, h, edge), F = 0, way = Math.sign(top - foot), n = detail === 2 ? 5 : detail ? 9 : Math.round((to - from) / .18), out = near + 1.05;
  const span = (a: number, b: number): [number, number] => a < b ? [a, b] : [b, a], base = from - 1.2;
  const head = Math.max(.1, Math.min(l - .1, top + way * 1.25));
  kit.material = finish;
  for (let i = 0; i < n; i++) {
    const [a, b] = span(foot + (top - foot) * i / n, foot + (top - foot) * (i + 1) / n);
    f.block(a, b, base, F + from + (to - from) * (i + 1) / n, 0, out);
  }
  const [a, b] = span(top, head);
  f.block(a, b, base, F + to, 0, out);
  // The side of the flight: a low wall where the photograph has one, an iron rail elsewhere
  kit.material = solid ? finish : 'iron';
  const rail = (u0: number, u1: number, y0: number, y1: number, low: number, high: number, d0: number, d1: number) => {
    const ends = u0 < u1 ? [u0, y0, u1, y1] : [u1, y1, u0, y0], [p, yp, q, yq] = ends;
    for (const d of [d0, d1]) kit.quad(f.at(p, yp + low, d), f.at(q, yq + low, d), f.at(q, yq + high, d), f.at(p, yp + high, d), d === d1 ? f.out : f.out.clone().negate());
    kit.quad(f.at(p, yp + high, d0), f.at(q, yq + high, d0), f.at(q, yq + high, d1), f.at(p, yp + high, d1), f.at(0, 1, 0).sub(f.at(0, 0, 0)));
    // Under it and at both ends, or the sky shows through from below
    kit.quad(f.at(p, yp + low, d0), f.at(q, yq + low, d0), f.at(q, yq + low, d1), f.at(p, yp + low, d1), f.at(0, 0, 0).sub(f.at(0, 1, 0)));
    for (const [u, y, way] of [[p, yp, -1], [q, yq, 1]]) kit.quad(f.at(u, y + low, d0), f.at(u, y + low, d1), f.at(u, y + high, d1), f.at(u, y + high, d0), f.at(way, 0, 0).sub(f.at(0, 0, 0)));
  };
  const Y0 = F + from, Y1 = F + to;
  if (solid) { rail(foot, top, Y0, Y1, 0, .9, out - .12, out); rail(top, head, Y1, Y1, 0, .9, out - .12, out); }
  else {
    rail(foot, top, Y0, Y1, .88, .94, out - .07, out - .02); rail(top, head, Y1, Y1, .88, .94, out - .07, out - .02);
    if (detail === 0) for (let i = 0; i <= 2 * n; i++) { const t = i / (2 * n), u = foot + (top - foot) * t, y = Y0 + (Y1 - Y0) * t; f.block(u - .012, u + .012, y, y + .9, out - .06, out - .035); }
  }
  if (blind) return;
  const mid = (top + head) / 2;
  kit.material = 'limeOld'; f.block(mid - .52, mid + .52, Y1, Y1 + 2.15, 0, .05);
  kit.material = 'timberDark'; f.block(mid - .42, mid + .42, Y1, Y1 + 2.05, .05, .07);
}

/** 203: a white strip on each axis from the ground to the eaves, windows, doors and balconies let into it. */
function bands(kit: MeshKit, h: House) {
  const { f, l } = wall(kit, h, 2), eaves = h.front?.profile?.eaves ?? h.lidar?.eaves;
  if (eaves == null) return;
  const high = (eaves - h.floor) / h.floors, door = (i: number, k: number) => k ? i % 2 === 0 : i === 2;
  kit.material = 'white';
  AXES.forEach((u, i) => { const put = (y0: number, y1: number) => f.block(u - .78, u + .78, y0, y1, 0, .03);
    if (!door(i, 0)) put((h.foot ?? h.floor) - .3, h.floor + .68);
    for (let k = 0; k < h.floors; k++) put(h.floor + high * k + 2.5, k === h.floors - 1 ? eaves - .12 : h.floor + high * (k + 1) + (door(i, k + 1) ? -.02 : .68)); });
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
  kit.material = 'doorRed';
  const n = detail === 2 ? 5 : 12;
  for (let i = 0; i < n; i++) f.block(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, F - .8, F + 4.2 * (i + 1) / n, out, out + .95);
}

/** 194: a grey frame standing out round the upper window, which fills it; under a grey slab on a leg the wall is clad in boards round a wide window. */
function frames(kit: MeshKit, h: House) {
  const { f, l } = wall(kit, h, 0), F = h.floor, u = 4, y = F + 4, t = y + 2.1;
  kit.material = 'slate';
  for (const [a, b] of [[u - .98, u - .7], [u + .7, u + .98]]) f.block(a, b, y - .25, t + .25, 0, .42);
  f.block(u - .7, u + .7, y - .25, y, 0, .42); f.block(u - .7, u + .7, t, t + .25, 0, .42);
  f.block(-.5, 4.9, F + 3.2, F + 3.52, 0, .45); f.block(4.65, 4.9, F - .5, F + 3.2, 0, .45);
  f.block(u - .7, u + .7, y + 1, t, .03, .06);
  kit.material = 'glass'; f.block(u - .7, u + .7, y, y + 1, .03, .06);
  kit.material = 'white'; f.block(4.9, l, F - .5, F + 3.5, 0, .03); f.block(-.02, 4.65, F - .8, F + .35, 0, .12);
  kit.material = 'dark'; for (const k of [1, 1.7, 2.35]) for (const [a, b] of k < 1.6 ? [[0, 4.65]] : [[0, 1.15]]) f.block(a, b, F + k, F + k + .03, 0, .015);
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
  if (flight) stair(kit, h, flight, detail);
  else if (h.seed === FLATS) bands(kit, h);
  else if (h.seed === CUBE) frames(kit, h);
  else if (h.seed === TERRACE) terrace(kit, h, detail);
  else if (h.seed === GABLE) gable(kit, h, detail);
  kit.material = save;
}
