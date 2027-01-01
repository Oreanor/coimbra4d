import type { Builder } from '../build.ts';
import { boxFaces, facade, turned, type Facade, type MeshKit } from './medievalKit.ts';
import { corbels, flight, hole, hood, leanTo, pierced, string, tiled, twin, under, type Box } from './medievalParts.ts';

/** The door of the refuge was moved to the corner of the Beco das Canivetas in the first third of the eighteenth century. */
const MOVED = 1730;
/** A column with eight sides under a plain capital and a square slab, before the pier between two arches. */
function column(kit: MeshKit, f: Facade, u: number, r: number, foot: number, top: number) {
  const p = f.at(u, 0, 0), slab = r * 0.5;
  kit.material = 'stoneOld'; turned(kit, p.x, p.z, [[r * 1.35, foot], [r * 1.35, foot + r], [r, foot + r * 1.5], [r, top - r * 1.7], [r * 1.35, top - slab]], 8, Math.PI / 8);
  f.block(u - r * 1.45, u + r * 1.45, top - slab, top, -r * 1.2, r * 1.45);
}

/**
 * The town house of the marshal, from 1390, and the palace that the first count of Cantanhede made of it early in the sixteenth century; from 1696 the
 * bishop's refuge for women (sites/coimbra-timeline/dossiers/paco-do-conde/README.md). The palace was the wings on the Rua das Solas and the Beco das
 * Canivetas alone (Correia and Gonçalves 1947, pp. 164-165), here in three pieces: look.part: front (on the square), west (on along the street), east (on
 * the Beco). Off the same pages: the pointed arches of the court on columns with eight sides, the gallery of round brick arches over those of the street
 * wing, the double window over those of the other, the square mouldings on brackets round the windows, and where the doors were. The storeys, their
 * heights and the number of the bays are guesses. look.early: the marshal's houses, lower and plainer.
 */
export const condePalace: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, part = String(it.look?.part), early = Boolean(it.look?.early), W = w / 2, wall = early ? 'plaster' : 'white', tile = 'tileOld', b: Box = [-W, -d, W, 0], foot = under(ground, b);
  const eaves = h - Math.min(w, d) * (early ? 0.2 : 0.19), first = early ? 3.2 : 4.2, sill = first + 1, head = Math.min(eaves - 0.6, sill + (early ? 1.3 : 2)), trim = 'stone';
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const side = 'frbl'[i], street = side === 'f' || (part === 'west' && side === 'r') /* the lane to the Terreiro do Mendonça; x runs to the west */, n = Math.max(1, Math.round((half * 2 - 1.5) / (early ? 4.4 : 3.9))), at = Array.from({ length: n }, (_, k) => -half + (k + 0.5) * half * 2 / n);
    kit.material = wall;
    if (!street && (side !== 'b' || (!early && part !== 'east'))) { f.panel(-half, half, foot, eaves, 0); continue; } // (stands against the next wing, or behind the gallery)
    const late = !early && year >= MOVED, gate = side !== 'f' ? undefined : early ? (part === 'front' ? at[Math.floor(n / 2)] : undefined) : late ? (part === 'front' ? at[1] : undefined) : part === 'west' ? at[n - 1] : undefined, free = (u: number, y: number) => { const p = f.at(u, 0, 0.5); return ground(p.x, p.z) < y - 0.1; };
    const low = at.filter((u) => u !== gate && free(u, 1.7)).map((u) => hole(u, 0.7, 1.7, 2.6, 0)), wide = early ? 0.9 : 1.35;
    const door = gate === undefined ? [] : [late ? hole(gate, 2, 0, 3.2, 0) : hole(gate, early ? 2.2 : 2.7, 0, early ? 2.7 : 3.5, early ? 1.1 : 1)];
    // the walk on the court under the wing of the Beco: three pointed arches and a half, cut by the gallery of the street wing; over it no gallery but a double window
    const arches = part === 'east' && side === 'b' && !early ? [-3.23, -0.03, 3.17, 6.37].map((u) => hole(u, 2.78, 0, 3.7, 1.75)) : [];
    if (arches.length) {
      pierced(f, -half, half, foot, eaves, [arches], detail, { back: 'dark', trim, w: 0.2 });
      if (!detail) for (const u of [-1.63, 1.57, 4.77]) column(kit, f, u, 0.23, foot, 1.95);
      kit.material = wall; for (const u of [1.57, 6.37]) twin(f, u, 1.7, sill, head, detail);
      corbels(f, -half, half, eaves - 0.3, detail, { m: trim, step: 1.6, h: 0.28, d: 0.24 });
      continue;
    }
    pierced(f, -half, half, foot, eaves, [[...low, ...door].sort((p, q) => p.u - q.u), at.map((u) => hole(u, wide, sill, head, early ? 0.3 : 0.35))], detail, { back: 'dark', trim, w: early ? 0.14 : 0.22 });
    if (detail < 2) {
      for (const o of door) { kit.material = 'door'; f.fill(o, 0.06, 8); hood(f, o, late ? 0.3 : 0.5, 0.18, detail, trim, true); kit.material = trim; if (late) f.block(o.u - o.half - 0.5, o.u + o.half + 0.5, 3.75, 4, 0, 0.36); flight(f, o.u, o.half + 0.4, 0, ground, detail); }
      // a stone post in the middle of each window of the upper floor
      if (!early) { kit.material = trim; for (const u of at) {
        f.block(u - 0.07, u + 0.07, sill, head - 0.1, -0.16, 0.06);
        // a square moulding round the head, on two short brackets
        if (detail || side === 'b') continue;
        const o = wide / 2 + 0.36, y = sill + (head - sill) * 0.35;
        for (const s of [-1, 1]) { f.block(u + s * o - 0.06, u + s * o + 0.06, y, head + 0.34, 0, 0.12); f.block(u + s * o - 0.13, u + s * o + 0.13, y - 0.22, y, 0, 0.17); }
        f.block(u - o - 0.06, u + o + 0.06, head + 0.34, head + 0.46, 0, 0.12);
      } string(f, -half, half, first + 0.3, detail, { m: trim, h: 0.2, d: 0.12 }); }
      corbels(f, -half, half, eaves - 0.3, detail, { m: trim, step: 1.6, h: 0.28, d: 0.24 });
    }
  }
  tiled(kit, b, eaves, h, w >= d ? 'x' : 'z', detail, { ends: ['hip', 'hip'], wall, tile });
  if (early || part === 'east') return;
  // to the court a walk behind pointed arches, the one that meets the other wing round, and over it a gallery of small round arches of brick. The two pieces
  // of the street wing meet at a blunt angle: the roof of each runs on under the other. x0: where the arches begin, the east wall of the court or that corner
  const front = part === 'front', g: Box = front ? [-6.16, -d - 2.4, 10.6, -d] : [-6.6, -d - 2.4, 6.85, -d], x0 = front ? -4.55 : -5.97, end = front ? 9.94 : 6.85, from = front ? g[0] : x0, xc = (from + end) / 2, f = facade(kit, xc, g[1], 0, -1), half = (end - from) / 2, low = under(ground, g);
  const n = front ? 4.5 : 4, step = (end - x0) / n, m = front ? 7 : 6, pace = (end - x0) / m, wide = step - 0.42, rest = first + 0.95, spring = eaves - 1.35 - (pace - 0.28) / 2;
  const below = Array.from({ length: Math.ceil(n) }, (_, k) => { const round = front && !k; return hole(xc - x0 - (front ? k : k + 0.5) * step, wide, 0, 1.95 + wide * (round ? 0.5 : 0.62), wide * (round ? 0.5 : 0.62)); });
  kit.material = wall; pierced(f, -half, half, low, first, [below], detail, { back: 'dark', depth: 0.5, trim, w: 0.2 });
  pierced(f, -half, half, first, eaves - 0.95, [Array.from({ length: m }, (_, k) => hole(xc - x0 - (k + 0.5) * pace, pace - 0.28, rest, spring + (pace - 0.28) / 2))], detail, { back: 'dark', depth: 0.6, trim: 'brick', w: 0.13 });
  if (!front) facade(kit, end, (g[1] + g[3]) / 2, 1, 0).panel(-1.2, 1.2, low, eaves - 0.9, 0); // (the other ends are in the corner and in the wing of the Beco)
  if (!detail) {
    for (let k = front ? 0.5 : 1; k < n; k++) column(kit, f, xc - x0 - k * step, 0.23, low, 1.95);
    for (let k = 1; k < m; k++) column(kit, f, xc - x0 - k * pace, 0.15, rest, spring);
    kit.material = trim; f.block(-half, half, rest - 0.12, rest, 0, 0.1);
  }
  leanTo(kit, g, 'b', eaves - 0.95, eaves - 0.1, detail, { wall, tile, over: 0.35 });
};
