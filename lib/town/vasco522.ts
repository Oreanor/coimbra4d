import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House } from './city.ts';
import { lift } from './coelho521.ts';
import { onFloor } from './sameFloor.ts';

// Rua António Vasconcelos, ticket 522, Street View of June 2026:
// sites/coimbra-timeline/dossiers/today/rua-antonio-vasconcelos/README.md.
export type Detail = 0 | 1 | 2;
type Face = ReturnType<typeof facade>;
const UP = new Vector3(0, 1, 0), DOWN = new Vector3(0, -1, 0);
/** Door 53, blue, with a waved gable; the pink house across the street with a carved twin window. */
const WAVED = 1380421926, CARVED = 1528918457;
/** 17, its middle higher than its sides; 37, pink, three lights under a raised cornice; 51, two tall slits over one another by the stair. */
const STEPPED = 1769350003, TRIPLE = 34636381, SLITS = 83180753;

/** 5329, on the slope behind the row: its floor was taken from the upper yard, 0.3 m over its own lower roof (laser of 2024). */
export function vascoPlot(h: House): House {
  return h.seed === 1431237713 && h.front?.profile?.parts && onFloor(h, 67.44) ? lift(h, 67.44, 64.2) : h;
}

/** The street wall, `u` from its left end. */
export function street(kit: MeshKit, h: House): { f: Face; l: number } {
  const [[x, z], [p, q]] = h.outline!, l = Math.hypot(p - x, q - z);
  return { f: facade(kit, x, z, (z - q) / l, (p - x) / l), l };
}
/** A flat shape in front of the wall with its edge, fanned from the middle. */
export function plate(f: Face, ring: [number, number][], d: number, deep = 0) {
  const u = ring.reduce((s, p) => s + p[0], 0) / ring.length, y = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    f.kit.tri(f.at(u, y, d), f.at(...a, d), f.at(...b, d), f.out);
    if (!deep) return;
    const out = f.at((a[0] + b[0]) / 2 - u, (a[1] + b[1]) / 2 - y, 0).sub(f.at(0, 0, 0));
    f.kit.quad(f.at(...a, d - deep), f.at(...b, d - deep), f.at(...b, d), f.at(...a, d), out);
  });
}
export const oval = (u: number, y: number, a: number, b: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [u + a * Math.cos(i * 2 * Math.PI / n), y + b * Math.sin(i * 2 * Math.PI / n)]);
/** Half a shell: ribs fanned from the foot. */
function shell(f: Face, u: number, y: number, r: number, detail: Detail) {
  const n = detail ? 5 : 9, rim = Array.from({ length: n + 1 }, (_, i): [number, number] => [u - r * Math.cos(i * Math.PI / n), y + r * .8 * Math.sin(i * Math.PI / n)]);
  for (let i = 0; i < n; i++) {
    const a = rim[i], b = rim[i + 1], m: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    f.kit.tri(f.at(u, y, .07), f.at(...a, .06), f.at(...m, .12), f.out);
    f.kit.tri(f.at(u, y, .07), f.at(...m, .12), f.at(...b, .06), f.out);
  }
}

function waved(kit: MeshKit, h: House, detail: Detail) {
  const eaves = h.front!.profile!.eaves, { f, l } = street(kit, h), n = detail === 2 ? 8 : 24, foot = eaves - .3;
  // Level shoulders, a hollow and a round top in the middle
  const crest = (u: number) => { const t = Math.abs(2 * u / l - 1), k = Math.min(1, Math.max(0, (.78 - t) / .56)); return eaves + .35 + 1.45 * k * k * (3 - 2 * k); };
  const T = .3, back = f.out.clone().negate();
  for (let i = 0; i < n; i++) {
    const a = l * i / n, b = l * (i + 1) / n, p = crest(a), q = crest(b);
    kit.material = h.front!.wall!;
    kit.quad(f.at(a, foot, .02), f.at(b, foot, .02), f.at(b, q, .02), f.at(a, p, .02), f.out);
    kit.quad(f.at(a, foot, -T), f.at(b, foot, -T), f.at(b, q, -T), f.at(a, p, -T), back);
    // White moulding, then the row of tiles
    kit.material = 'white';
    kit.quad(f.at(a, p - .3, .12), f.at(b, q - .3, .12), f.at(b, q, .12), f.at(a, p, .12), f.out);
    kit.quad(f.at(a, p - .3, .02), f.at(b, q - .3, .02), f.at(b, q - .3, .12), f.at(a, p - .3, .12), DOWN);
    kit.material = 'tile';
    kit.quad(f.at(a, p, .24), f.at(b, q, .24), f.at(b, q + .12, .24), f.at(a, p + .12, .24), f.out);
    kit.quad(f.at(a, p, .1), f.at(b, q, .1), f.at(b, q, .24), f.at(a, p, .24), DOWN);
    kit.quad(f.at(a, p + .12, .24), f.at(b, q + .12, .24), f.at(b, q + .12, -T - .05), f.at(a, p + .12, -T - .05), UP);
    kit.quad(f.at(a, p, -T - .05), f.at(b, q, -T - .05), f.at(b, q + .12, -T - .05), f.at(a, p + .12, -T - .05), back);
  }
  kit.material = h.front!.wall!;
  for (const [u, s] of [[0, -1], [l, 1]] as const) {
    const out = f.at(s, 0, 0).sub(f.at(0, 0, 0)), p = crest(u);
    kit.quad(f.at(u, foot, -T), f.at(u, foot, .02), f.at(u, p, .02), f.at(u, p, -T), out);
    kit.quad(f.at(u, p, -T - .05), f.at(u, p, .24), f.at(u, p + .12, .24), f.at(u, p + .12, -T - .05), out);
  }
  if (detail === 2) return;
  // Oval of blue tiles in a scrolled stone frame
  const m = l / 2, y = eaves + .84, k = detail ? 10 : 20;
  kit.material = 'stoneAnca'; plate(f, oval(m, y, .42, .5, k), .09, .08);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; plate(f, oval(m + .43 * Math.cos(a), y + .51 * Math.sin(a), .1, .1, 6), .12, .11); }
  kit.material = 'azulejoWhite'; plate(f, oval(m, y, .32, .4, k), .13, .05);
  kit.material = 'azulejoBlue'; plate(f, oval(m, y - .08, .12, .22, 8), .14); plate(f, oval(m, y + .21, .07, .08, 8), .14);
}

/** Pointed hoods with a shell over the first floor, waved ones over the second. */
function hoods(kit: MeshKit, h: House, detail: Detail) {
  if (detail === 2) return;
  const { f, l } = street(kit, h), storey = (h.front!.profile!.eaves - h.floor) / 3, step = (l - .4) / 3;
  for (let k = 0; k < 3; k++) {
    const u = .2 + step * (k + .5);
    const one = h.floor + storey + TOP, two = h.floor + 2 * storey + TOP;
    kit.material = 'stoneAnca';
    plate(f, [[u - .8, one], [u + .8, one], [u + .8, one + .1], [u, one + .62], [u - .8, one + .1]], .06, .05);
    f.block(u - .84, u + .84, one - .02, one + .08, 0, .14);
    for (const s of [-1, 1]) {
      const a = f.at(u + s * .9, one + .08, .16), b = f.at(u, one + .66, .16), c = f.at(u, one + .76, .16), d = f.at(u + s * .9, one + .18, .16);
      kit.quad(a, b, c, d, f.out);
      const in0 = f.at(u + s * .9, one + .18, 0), in1 = f.at(u, one + .76, 0); kit.quad(d, c, in1, in0, UP);
      kit.quad(f.at(u + s * .9, one + .08, 0), f.at(u, one + .66, 0), b, a, DOWN);
    }
    shell(f, u, one + .12, .3, detail);
    const wave = Array.from({ length: 13 }, (_, i): [number, number] => { const t = i / 6 - 1; return [u + .72 * t, two + .16 + .34 * (1 + Math.cos(Math.PI * t)) / 2]; });
    plate(f, [[u + .72, two], [u - .72, two], ...wave], .08, .07);
  }
}
/** Head of an upper window over its floor. */
const TOP = 2.75;

function carved(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), step = (l - .4) / 3, base = h.floor + (h.front!.raisedBase ?? 0), eaves = h.front!.profile!.eaves;
  // Green tiles along the eaves
  kit.material = 'ironGreen';
  f.block(0, l, eaves - .06, eaves + .08, .02, .42);
  const n = detail === 2 ? 0 : detail ? 14 : 30;
  for (let i = 0; i < n; i++) { const a = l * (i + .2) / n, b = l * (i + .8) / n; f.block(a, b, eaves + .08, eaves + .15, .02, .46); }
  if (detail === 2) return;
  const [left, door, right] = [0, 1, 2].map(k => .2 + step * (k + .5));
  // Tiled canopy on two brackets
  const y = base + 3.35, w = 1.12, d = .85;
  kit.material = 'timberDark'; f.block(door - w, door + w, y - .1, y, 0, d);
  kit.material = 'stoneAnca'; for (const s of [-1, 1]) f.block(door + s * .92 - .08, door + s * .92 + .08, y - .5, y - .1, 0, .4);
  kit.material = 'tile';
  const p = (u: number, v: number, o: number) => f.at(door + u, v, o);
  kit.quad(p(-w - .06, y, d + .06), p(w + .06, y, d + .06), p(w + .06, y + .42, 0), p(-w - .06, y + .42, 0), UP);
  f.block(door - w - .06, door + w + .06, y - .02, y + .03, d, d + .06);
  for (const s of [-1, 1]) kit.tri(p(s * (w + .06), y, 0), p(s * (w + .06), y, d + .06), p(s * (w + .06), y + .42, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  // Hood of the left window: a cornice, a half round and two scrolls
  const head = base + 2.2;
  kit.material = 'stoneAnca';
  f.block(left - .95, left + .95, head + .2, head + .34, 0, .16);
  plate(f, Array.from({ length: 13 }, (_, i): [number, number] => [left + .34 * Math.cos(i * Math.PI / 12), head + .34 + .42 * Math.sin(i * Math.PI / 12)]), .12, .11);
  for (const s of [-1, 1]) plate(f, oval(left + s * .5, head + .46, .16, .12, 8), .1, .09);
  // Two round-headed lights in one frame of stone, a small column between them
  const sill = base + .85, top = head + .16, a0 = .36, off = .47, round = detail ? 6 : 12;
  const light = (u: number, half: number, y0: number, y1: number): [number, number][] => [[u - half, y0], [u + half, y0],
    ...Array.from({ length: round + 1 }, (_, i): [number, number] => [u + half * Math.cos(Math.PI * i / round), y1 - half + half * Math.sin(Math.PI * i / round)])];
  kit.material = 'stoneAnca';
  for (const s of [-1, 1]) plate(f, light(right + s * off, a0 + .2, sill, top + .2), .07, .06);
  f.block(right - 1.16, right + 1.16, sill - .2, sill, 0, .2);
  for (const s of [-1, 1]) {
    const u = right + s * off;
    kit.material = 'doorGreen'; plate(f, light(u, a0, sill, top), .09);
    kit.material = 'glass'; plate(f, light(u, a0 - .05, sill + .05, top - .05), .1);
    kit.material = 'white'; f.block(u - .035, u + .035, sill + .05, top - a0, .1, .13);
    if (!detail) for (const t of [.3, .6, .9]) f.block(u - a0 + .05, u + a0 - .05, sill + t - .015, sill + t + .015, .1, .12);
    kit.material = 'doorGreen'; f.block(u - a0, u + a0, top - a0 - .04, top - a0 + .04, .1, .14);
  }
  kit.material = 'stoneAnca';
  for (const u of [-1, 0, 1]) { const m = right + u * 2 * off; f.block(m - .06, m + .06, sill, top - a0, .07, .17); f.block(m - .1, m + .1, top - a0, top - a0 + .11, .07, .2); }
  // Carved edge over the two heads, with a finial
  const k = detail ? 4 : 7;
  for (const s of [-1, 1]) for (let i = 0; i < k; i++) {
    const t = Math.PI * (.05 + .62 * i / (k - 1)), u = right + s * (off + (a0 + .26) * Math.cos(t));
    plate(f, oval(u, top - a0 + (a0 + .26) * Math.sin(t), .09, .09, 6), .13, .12);
  }
  f.block(right - .05, right + .05, top + .05, top + .38, 0, .11); plate(f, oval(right, top + .48, .12, .15, 8), .12, .11);
  // The light of the basement under it: the survey keeps no opening on this axis
  kit.material = 'limeGrey'; f.block(right - .55, right + .55, h.floor + .1, h.floor + .85, 0, .05);
  kit.material = 'iron'; f.block(right - .42, right + .42, h.floor + .2, h.floor + .72, .05, .06);
  // Panel of blue tiles between the window and the door
  const a = (left + door) / 2 - .02, v = base + 2.05;
  kit.material = 'azulejoBlue'; plate(f, oval(a, v, .24, .32, 10), .04, .03);
  kit.material = 'azulejoWhite'; plate(f, [[a - .16, v - .23], [a + .16, v - .23], [a + .16, v + .23], [a - .16, v + .23]], .05);
  kit.material = 'azulejo'; plate(f, oval(a, v - .02, .09, .17, 8), .055);
}

/** A block that stands over the roof, closed on every side. */
function block(f: Face, a: number, b: number, y0: number, y1: number, d0: number, d1: number) {
  f.block(a, b, y0, y1, d0, d1);
  f.kit.quad(f.at(a, y0, d0), f.at(b, y0, d0), f.at(b, y1, d0), f.at(a, y1, d0), f.out.clone().negate());
}

/** The cornice keeps to the sides (the record leaves the head plain); between them the wall covers the edge of the tiles. */
function sides(f: Face, l: number, a: number, b: number, eaves: number, wall: string, band: string) {
  f.kit.material = band; f.block(0, a, eaves - .3, eaves - .04, 0, .18); f.block(b, l, eaves - .3, eaves - .04, 0, .18);
  f.kit.material = wall; f.block(a, b, eaves - .14, eaves + .2, .05, .37);
}

/** 17: the middle with the arched door stands 1.7 m over the eaves of the sides (laser of 2024), under a thick cornice. */
function stepped(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), eaves = h.front!.profile!.eaves, a = 1.6, b = 6.15, y = eaves + 1.75;
  kit.material = h.front!.wall!; block(f, a, b, eaves - .6, y - .5, -1.1, .05);
  sides(f, l, a, b, eaves, h.front!.wall!, h.front!.band!);
  kit.material = h.front!.wall!;
  kit.material = h.front!.band!;
  block(f, a - .06, b + .06, y - .5, y - .28, -1.1, .2); block(f, a - .16, b + .16, y - .28, y, -1.1, .36);
  if (detail === 2) return;
  // A sunk panel on either side, with a row of tiles at its foot
  for (const [p, q] of [[.3, a - .2], [b + .2, l - .3]]) {
    kit.material = 'limeSand'; f.block(p, q, eaves - 1.25, eaves - .5, 0, .02);
    kit.material = 'tile'; f.block(p, q, eaves - 1.33, eaves - 1.25, 0, .1);
  }
}

/** 37: three tall lights between two white strips, the middle one with a rail, under a cornice set over those of the sides. */
function triple(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), eaves = h.front!.profile!.eaves, m = l / 2, w = 2.2, foot = h.floor + (eaves - h.floor) * .75, top = eaves + .75;
  kit.material = h.front!.wall!; block(f, m - w, m + w, eaves - .45, top - .25, -3, .04);
  sides(f, l, m - w, m + w, eaves, h.front!.wall!, 'white');
  kit.material = 'white'; block(f, m - w - .12, m + w + .12, top - .25, top - .1, -.3, .2); block(f, m - w - .22, m + w + .22, top - .1, top, -.3, .36);
  kit.material = 'tile'; f.kit.quad(f.at(m - w - .1, top, -.3), f.at(m + w + .1, top, -.3), f.at(m + w + .1, top + .12, -3), f.at(m - w - .1, top + .12, -3), UP);
  kit.material = 'white';
  for (const u of [m - w, m + w]) f.block(u - .16, u + .16, h.floor + 1.1, top - .25, 0, .06);
  for (const [u, half, y0, y1] of [[m - 1.05, .3, foot + .85, foot + 2.75], [m, .45, foot + .12, foot + 2.95], [m + 1.05, .3, foot + .85, foot + 2.75]] as const) {
    kit.material = 'white'; f.block(u - half - .17, u + half + .17, y0 - .14, y1 + .16, 0, .07);
    kit.material = h.front!.frame!; f.block(u - half, u + half, y0, y1, .07, .08);
    kit.material = 'glass'; f.block(u - half + .05, u + half - .05, y0 + .05, y1 - .05, .08, .09);
    if (detail === 2) continue;
    kit.material = 'white'; f.block(u - .03, u + .03, y0 + .05, y1 - .7, .09, .11); f.block(u - half + .05, u + half - .05, y1 - .73, y1 - .66, .09, .11);
  }
  if (detail === 2) return;
  kit.material = 'iron';
  for (const y of [.15, .95]) f.block(m - .5, m + .5, foot + y, foot + y + .04, .12, .16);
  const n = detail ? 5 : 9; for (let i = 0; i < n; i++) { const u = m - .48 + .96 * i / (n - 1); f.block(u - .011, u + .011, foot + .15, foot + .97, .13, .15); }
}

/** 51: two tall narrow lights with dark slats at the right end, one frame of stone round both, a bracket at its foot. */
function slits(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), eaves = h.front!.profile!.eaves, u = l - 1.1, a = .24, y = h.floor + 4.45, top = eaves - .6, mid = (y + top) / 2;
  kit.material = h.front!.band!;
  f.block(u - a - .17, u + a + .17, y - .17, top + .15, 0, .06);
  plate(f, [[u - .1, y - .85], [u + .1, y - .85], [u + .3, y - .17], [u - .3, y - .17]], .14, .13);
  for (const [p, q] of [[y, mid - .3], [mid + .3, top]]) {
    kit.material = 'timberDark'; f.block(u - a, u + a, p, q, .06, .07);
    if (detail === 2) continue;
    kit.material = 'timber';
    const n = detail ? 3 : 7; for (let i = 1; i < n; i++) { const v = p + (q - p) * i / n; f.block(u - a, u + a, v - .02, v + .02, .07, .1); }
  }
}

export function vascoTrim(kit: MeshKit, h: House, detail: Detail) {
  if (![WAVED, CARVED, STEPPED, TRIPLE, SLITS].includes(h.seed) || !h.outline || !h.front?.profile || h.front.from !== 2026) return;
  const save = kit.material;
  if (h.seed === WAVED) { waved(kit, h, detail); hoods(kit, h, detail); }
  else if (h.seed === CARVED) carved(kit, h, detail);
  else if (h.seed === STEPPED) stepped(kit, h, detail);
  else if (h.seed === TRIPLE) triple(kit, h, detail);
  else slits(kit, h, detail);
  kit.material = save;
}
