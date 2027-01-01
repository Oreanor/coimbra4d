import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import { lift } from './coelho521.ts';
import { onFloor } from './sameFloor.ts';
import { oval, plate, street, type Detail } from './vasco522.ts';

// Rua António Vasconcelos, ticket 536, Street View of June 2026:
// sites/coimbra-timeline/dossiers/today/rua-antonio-vasconcelos/README.md.

/** Houses down the slope whose floor was taken from the street or the yard above them, and the pink one with its garages on the street
 * under the floor of the flats: the floor on record, and where it lies by the laser of 2024. */
const LOWER: Readonly<Record<number, readonly [was: number, is: number]>> = {
  862724751: [61.59, 58.9], 456909716: [69.84, 64.6], 903328623: [82.98, 79.2], 1949219083: [92.96, 91.2],
  // two of one storey: the wall under the eaves is 4.2 m high over the pavement
  2019577055: [71.98, 73], 226512723: [89.59, 91.2],
};
export function vascoLow(h: House): House {
  const known = LOWER[h.seed];
  return known && h.front?.from === 2026 && onFloor(h, known[0]) ? lift(h, known[0], known[1]) : h;
}

/** 87: beside the house a door to the yard under a terrace. The house keeps the row of the front, the lean-to has the door alone. */
export function vascoWing<L extends { floors: number[] }>(h: House, look: L, index: number, height: number): L | undefined {
  if (h.seed !== 1598144854 || h.front?.profile?.parts?.length !== 3 || index < 1) return undefined;
  return { ...look, floors: [height], jetty: 0, holes: (s: { first?: boolean }, i: number) => index === 1 && s.first && i === 0
    ? [{ u: 0, half: .6, y0: 0, y1: 2.75, pane: 'door' }] : [] };
}

type Face = ReturnType<typeof street>['f'];
const UP = new Vector3(0, 1, 0);
/** An upright opening with a level or a round head, from its foot. */
function arch(u: number, a: number, y0: number, y1: number, round: boolean, n: number): [number, number][] {
  if (!round) return [[u - a, y0], [u + a, y0], [u + a, y1], [u - a, y1]];
  return [[u - a, y0], [u + a, y0], ...Array.from({ length: n + 1 }, (_, i): [number, number] =>
    [u + a * Math.cos(Math.PI * i / n), y1 - a + a * Math.sin(Math.PI * i / n)])];
}
/** A block that stands clear of the wall and is seen from behind too. */
function solid(f: Face, a: number, b: number, y0: number, y1: number, d0: number, d1: number) {
  f.block(a, b, y0, y1, d0, d1);
  f.kit.quad(f.at(a, y0, d0), f.at(b, y0, d0), f.at(b, y1, d0), f.at(a, y1, d0), f.out.clone().negate());
}
/** The light of a stair: stone round it, a dark pane and slanting bars. */
function lattice(f: Face, u: number, a: number, y0: number, y1: number, round: boolean, bars: string, detail: Detail) {
  const n = detail ? 6 : 12;
  f.kit.material = 'limeGrey'; plate(f, arch(u, a + .17, y0 - .15, y1 + .15, round, n), .07, .06);
  f.kit.material = 'glass'; plate(f, arch(u, a, y0, y1, round, n), .085);
  if (detail === 2) return;
  f.kit.material = bars;
  const top = y1 - (round ? a : 0), step = detail ? .9 : .45, w = .022;
  for (const way of [1, -1]) for (let y = y0 - 2 * a; y < top; y += step) {
    // A bar climbs at forty-five degrees and is cut at the sill and under the head
    const from = Math.max(0, y0 - y), to = Math.min(2 * a, top - y);
    if (to - from < .06) continue;
    const at = (t: number, k: number) => f.at(u + way * (t - a), y + t + k, .1);
    f.kit.quad(at(from, -w), at(to, -w), at(to, w), at(from, w), f.out);
  }
}

/** 24, pink: a row of arches under the eaves, windows and green tiles by turns; carved stone round the heads below, a shell over the door. */
function arcade(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), eaves = h.front!.profile?.eaves ?? h.lidar!.eaves, up = h.floor + (eaves - h.floor) / 2 + .2, step = (l - .4) / 7, k = detail ? 6 : 12;
  for (let i = 0; i < 7; i += 2) {
    const u = .2 + step * (i + .5);
    kit.material = 'ironGreen'; plate(f, arch(u, .42, up + .85, up + 2.62, true, k), .05, .04);
  }
  if (detail === 2) return;
  kit.material = 'limeGrey';
  for (let i = 0; i < 8; i++) {
    const u = .2 + step * i;
    f.block(u - .07, u + .07, up + .85, up + 2.15, 0, .12); f.block(u - .11, u + .11, up + 2.15, up + 2.27, 0, .15);
  }
  f.block(0, l, up + .68, up + .85, 0, .16);
  const third = (l - .4) / 3;
  for (let i = 0; i < 3; i++) {
    const u = .2 + third * (i + .5), y = h.floor + (i === 1 ? 3.75 : 3.51), a = .86;
    // Two leaves of the carved panel, a cornice, a dentil row under it
    for (const s of [-1, 1]) {
      plate(f, oval(u + s * .62, y + .1, .17, .2, 8), .1, .09);
      plate(f, oval(u + s * .36, y + .3, .12, .1, 8), .1, .09);
    }
    f.block(u - a, u + a, y + .45, y + .58, 0, .18);
    if (!detail) for (let t = 0; t < 9; t++) f.block(u - .72 + t * .18 - .04, u - .72 + t * .18 + .04, y + .38, y + .45, 0, .1);
  }
  const u = l / 2, y = h.floor + 4.33, n = detail ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, m = (a + b) / 2, p = (t: number, d: number) => f.at(u + .3 * Math.cos(t), y + .34 * Math.sin(t), d);
    kit.tri(f.at(u, y, .1), p(a, .1), p(m, .19), f.out); kit.tri(f.at(u, y, .1), p(m, .19), p(b, .1), f.out);
  }
  for (const s of [-1, 1]) plate(f, oval(u + s * .42, y + .1, .16, .1, 8), .12, .11);
}

/** 81: the middle of the front rises over the roof with one more window. */
function tower(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), m = l / 2, a = 1.2, y0 = 78.2, y1 = 80.6, back = -.9;
  kit.material = h.front!.wall!; solid(f, m - a, m + a, y0, y1, back, .1);
  // The laser of 2024 has the room behind no higher than 79.6 m
  solid(f, m - a, m + a, y0, 79.6, -3, back);
  kit.material = 'limeAsh'; solid(f, m - a - .22, m + a + .22, y1 - .5, y1 - .26, back, .32);
  if (detail === 2) return;
  for (const s of [-1, 1]) solid(f, m + s * (a - .3) - .3, m + s * (a - .3) + .3, y1, y1 + .22, -.2, .1);
  const w = .46, foot = y0 + .4, head = foot + 1.45;
  kit.material = 'white'; f.block(m - w - .16, m + w + .16, foot - .14, head + .14, .1, .16);
  kit.material = 'glass'; plate(f, arch(m, w, foot, head, false, 1), .17);
  kit.material = 'white';
  for (const u of [-w, 0, w]) f.block(m + u - .03, m + u + .03, foot, head, .17, .2);
  for (const y of detail ? [.7] : [.25, .5, .72, 1]) f.block(m - w, m + w, foot + 1.45 * y - .025, foot + 1.45 * y + .025, .17, .2);
}

/** 87: stone balusters along the terrace over the yard door and a glazed room behind it. */
function terrace(kit: MeshKit, h: House, detail: Detail) {
  const parts = h.front!.profile?.parts ?? h.lidar?.parts;
  if (parts?.length !== 3) return;
  const { f, l } = street(kit, h), a = 8.15, b = l, y = parts[1].ridge - .15;
  kit.material = 'limeGrey';
  solid(f, a, b, y, y + .16, -.24, .05); solid(f, a, b, y + .82, y + .98, -.26, .08);
  for (const [p, q] of [[a, a + .42], [b - .42, b]]) solid(f, p, q, y, y + .84, -.22, .04);
  if (detail < 2) { const n = detail ? 5 : 11; for (let i = 0; i < n; i++) { const u = a + .55 + (b - a - 1.1) * (i + .5) / n; solid(f, u - .065, u + .065, y + .16, y + .82, -.16, -.03); } }
  const back = -4.2, foot = y + .15, head = parts[2].eaves - .25;
  kit.material = 'glass'; kit.quad(f.at(a + .3, foot + .6, back + .05), f.at(b - .3, foot + .6, back + .05), f.at(b - .3, head, back + .05), f.at(a + .3, head, back + .05), f.out);
  kit.quad(f.at(a + .3, foot + .6, back + .04), f.at(b - .3, foot + .6, back + .04), f.at(b - .3, head, back + .04), f.at(a + .3, head, back + .04), f.out.clone().negate());
  kit.material = 'white';
  for (let i = 0; i < 4; i++) { const u = a + .3 + (b - a - .6) * i / 3; solid(f, u - .04, u + .04, foot + .6, head, back + .04, back + .1); }
  kit.quad(f.at(a + .3, head, back), f.at(b - .3, head, back), f.at(b - .3, head, back + .1), f.at(a + .3, head, back + .1), UP);
}

/** The flats at 131: a low wall across three quarters of the arched entry, green mesh over it and a gate at its right. */
function entry(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), m = .2 + (l - .4) * 2.3 / 3.5 / 2, a = m - 3, b = m + 3, gate = b - 1.75, y = h.floor, wall = 1.05;
  const head = (u: number) => y + 2.68 + .32 * (1 - ((u - m) / 3) ** 2);
  kit.material = h.front!.wall!; f.block(a, gate, y - .3, y + wall, -.3, 0);
  kit.material = 'limeOld'; f.block(a, gate + .05, y + wall, y + wall + .06, -.34, .04);
  kit.material = 'ironGreen';
  for (const u of [a + .05, (a + gate) / 2, gate + .05, b - .05]) f.block(u - .04, u + .04, u < gate ? y + wall : y, head(u) - .02, -.16, -.08);
  f.block(gate, b, y + 2, y + 2.08, -.16, -.08);
  if (detail === 2) return;
  f.block((gate + b) / 2 + .1, (gate + b) / 2 + .17, y + .1, y + 2, -.16, -.08);
  f.block(gate, b, y + 1.02, y + 1.08, -.15, -.09); f.block(gate, b, y + .06, y + .12, -.15, -.09);
  // The mesh itself, as thin uprights and a few level wires
  const n = detail ? 14 : 40, w = .009;
  for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; f.block(u - w, u + w, u < gate ? y + wall : y + .1, head(u) - .04, -.125, -.11); }
  for (const t of [1.4, 1.8, 2.2, 2.6]) f.block(a, b, y + t - w, y + t + w, -.125, -.11);
  kit.material = 'limeGrey'; for (let i = 0; i < 3; i++) f.block(gate + .1, b - .1, y, y + .15 * (i + 1), -1.2, -.5 - .22 * i);
}

/** 28: two small lights high under the eaves, over the wall of the yard. */
function small(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h);
  for (const u of [l - 14.5, l - 9.6]) {
    const y0 = h.floor + 1.72, y1 = h.floor + 2.2;
    kit.material = 'limeGrey'; f.block(u - .5, u + .5, y0 - .15, y1 + .15, 0, .05);
    kit.material = 'glass'; f.block(u - .33, u + .33, y0, y1, .05, .06);
    if (detail === 2) continue;
    kit.material = 'white'; for (const t of [-.3, 0, .3]) f.block(u + t - .02, u + t + .02, y0, y1, .06, .08); f.block(u - .33, u + .33, (y0 + y1) / 2 - .015, (y0 + y1) / 2 + .015, .06, .08);
  }
}

export function vasco536Trim(kit: MeshKit, h: House, detail: Detail) {
  if (h.front?.from !== 2026 || !h.outline) return;
  const save = kit.material;
  if (h.seed === 83168836) arcade(kit, h, detail);
  else if (h.seed === 1607299506) tower(kit, h, detail);
  else if (h.seed === 1598144854) terrace(kit, h, detail);
  else if (h.seed === 1215205410) entry(kit, h, detail);
  else if (h.seed === 704066240) small(kit, h, detail);
  else if (h.seed === 221620792) lattice(street(kit, h).f, 1.4, .5, h.floor + 3.75, h.floor + 8.55, false, 'rust', detail);
  else if (h.seed === 1251263058) {
    const { f } = street(kit, h);
    for (const u of [4.78, 5.5]) lattice(f, u, .25, h.floor + 3.5, h.floor + 8, true, 'ironWhite', detail);
    kit.material = 'limeGrey'; f.block(4.2, 6.05, h.floor + 3.15, h.floor + 3.32, 0, .45); f.block(5, 5.28, h.floor + 2.5, h.floor + 3.15, 0, .25);
  }
  kit.material = save;
}
