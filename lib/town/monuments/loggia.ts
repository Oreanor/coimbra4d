import type { Builder, Detail, MeshKit } from '../build.ts';
import { facade, turned, UP, DOWN, v3 } from './medievalKit.ts';
import { flat, hole, pierced, tiled, under, type Box } from './medievalParts.ts';
import { pierced as cut, reveal, voussoirs } from '../walls.ts';

// The house in the Rua Nova with a loggia of three storeys, found under later walls when the Metro was planned: L. Basílio and M. Almeida, The Baixinha de Coimbra
// Project, The Historic Environment 1/2 (2010), pp. 193-199, "building 23". Built towards 1600; an arcade below, two open galleries of stone over it, turned to a little
// square behind the street. The square was built over by the 18th century, the arches were walled up later.
//   MEASURED: the front with its arches, breasts and columns (their fig. 7). The bar under that drawing makes it 20 m wide, the plan of the block (fig. 3) and today's
//   map 15.6 m: the plan is followed, and every height taken down with the width.
//   GUESS: how deep the galleries are, the roof, the walls to the street and the sides (windows were met in them, their places are not given).

/** the middles of the piers below and of the columns above, m from the left end; the ground's own numbers in the drawing: 634 parts over 15.6 m */
const PIERS = [0.3, 5.34, 8.72, 12.07, 15.3], COLUMNS = [0.3, 2.46, 5.76, 9.16, 12.46, 15.3];
const F1 = 4.58, F2 = 8.77, EAVES = 13.2, DEEP = 2.7;

function gallery(kit: MeshKit, half: number, y: number, top: number, detail: Detail) {
  const front = facade(kit, 0, 0, 0, 1), back = facade(kit, 0, -DEEP, 0, 1), w = half * 2;
  kit.material = 'stoneOld'; front.panel(-half, half, y - 0.02, y + 1, 0);
  if (detail === 2) { kit.material = 'dark'; front.panel(-half + 0.3, half - 0.3, y + 1, top - 0.24, -0.4); kit.material = 'stoneOld'; front.panel(-half, half, top - 0.24, top, 0); return; }
  // the breast: a slab with a band under it, a pedestal under every column
  const e = half - 0.03; front.block(-e, e, y + 0.9, y + 1.02, -0.36, 0.05); front.block(-e, e, y + 0.02, y + 0.22, 0, 0.04);
  kit.quad(front.at(-half, y, -0.36), front.at(half, y, -0.36), front.at(half, y + 0.9, -0.36), front.at(-half, y + 0.9, -0.36), v3(0, 0, -1));
  for (const c of COLUMNS) {
    const u = Math.max(-half + 0.28, Math.min(half - 0.28, c / 15.6 * w - half)), z = -0.18; front.block(u - 0.24, u + 0.24, y + 0.02, y + 1.04, -0.02, 0.07);
    kit.material = 'stone';
    if (detail === 0) turned(kit, u, z, [[0.24, y + 1.02], [0.24, y + 1.12], [0.17, y + 1.2], [0.155, top - 0.62], [0.2, top - 0.5], [0.26, top - 0.38], [0.26, top - 0.24]], 10);
    else front.block(u - 0.15, u + 0.15, y + 1.02, top - 0.24, -0.33, -0.03);
    kit.material = 'stoneOld';
  }
  // the beam of stone on the columns, the boards over the gallery and its floor
  front.block(-e, e, top - 0.24, top, -0.36, 0.02); kit.quad(front.at(-half, top - 0.24, -0.36), front.at(half, top - 0.24, -0.36), front.at(half, top - 0.24, 0), front.at(-half, top - 0.24, 0), DOWN);
  kit.material = 'timber'; kit.quad(front.at(-half, top - 0.1, -DEEP), front.at(half, top - 0.1, -DEEP), front.at(half, top - 0.1, -0.36), front.at(-half, top - 0.1, -0.36), DOWN);
  kit.material = 'stoneOld'; kit.quad(front.at(-half, y, -DEEP), front.at(half, y, -DEEP), front.at(half, y, -0.36), front.at(-half, y, -0.36), UP);
  kit.material = 'white'; pierced(back, -half, half, y, top - 0.1, [[2.9, 5.2, 11.1, 14.6].map((u) => hole(u / 15.6 * w - half, 1.2, y + 0.02, y + 2.75, 0))], detail, { trim: 'stone', back: 'door' });
}

export const loggiaHouse: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size!, half = w / 2, box: Box = [-half, -d, half, 0], foot = under(ground, box), front = facade(kit, 0, 0, 0, 1), inner = facade(kit, 0, -DEEP, 0, 1);
  // the arcade
  PIERS.slice(1).forEach((to, i) => {
    const at = (m: number) => m / 15.6 * w - half, a = i ? at(PIERS[i]) : -half, b = i < 3 ? at(to) : half, p = at(PIERS[i]) + (i ? 0.14 : 0.1), q = at(to) - (i < 3 ? 0.14 : 0.1), u = (p + q) / 2, r = (q - p) / 2;
    const rise = Math.min(2.7, r * 1.7), n = [14, 8, 3][detail]; kit.material = 'stoneOld';
    // (drawn out upwards, round at the top: the narrow ones are as high as the wide one)
    const arch: [number, number][] = [[p, foot], ...Array.from({ length: n + 1 }, (_, k): [number, number] => { const t = Math.PI * (1 - k / n); return [u + Math.cos(t) * r, 4.3 - rise + Math.sin(t) * rise]; }), [q, foot]];
    if (detail === 2) { front.panel(a, b, foot, F1, 0); kit.material = 'dark'; front.panel(p, q, 0, 3.6, 0.05); return; }
    cut(front, a, b, F1, F1, arch); reveal(front, arch, 0, -0.55); if (detail === 0) voussoirs(front, arch, 0.28, 0.04, ['stone']);
    // (the arcade from within)
    kit.quad(front.at(a, 4.3, -0.55), front.at(b, 4.3, -0.55), front.at(b, F1, -0.55), front.at(a, F1, -0.55), v3(0, 0, -1));
    kit.material = 'stone'; for (const [s, e] of [[a, p], [q, b]]) front.block(s, e, foot, 1.1, 0, 0.06);
  });
  if (detail < 2) {
    kit.material = 'stoneOld'; flat(kit, [-half, -DEEP, half, 0], 0.02);
    kit.material = 'timber'; kit.quad(front.at(-half, F1 - 0.1, -DEEP), front.at(half, F1 - 0.1, -DEEP), front.at(half, F1 - 0.1, -0.55), front.at(-half, F1 - 0.1, -0.55), DOWN);
    kit.material = 'white'; pierced(inner, -half, half, 0, F1 - 0.1, [[2.4, 5.2, 10.5, 14.2].map((u) => hole(u / 15.6 * w - half, 1.35, 0.03, 3.5, 0))], detail, { trim: 'stone', back: 'door' });
    // the ends of the galleries, seen from within
    for (const s of [-1, 1]) kit.quad(v3(s * (half - 0.02), 0, -DEEP), v3(s * (half - 0.02), 0, -0.36), v3(s * (half - 0.02), EAVES, -0.36), v3(s * (half - 0.02), EAVES, -DEEP), v3(-s, 0, 0));
  }
  gallery(kit, half, F1, F2, detail); gallery(kit, half, F2, EAVES, detail);
  // the two sides and the front on the street: doors below, windows with a breast of stone and a seat in the two storeys above
  const windows = (us: number[]) => [F1, F2].map((y) => us.map((u) => hole(u, 1.25, y + 0.95, y + 2.85, 0)));
  for (const s of [-1, 1]) { const f = facade(kit, s * half, -d / 2, s, 0); kit.material = 'white'; pierced(f, -d / 2, d / 2, foot, EAVES, [[hole(s * d * 0.1, 1.3, 0.05, 2.7, 0)], ...windows([s * d * -0.02, s * d * 0.3].sort((a, b) => a - b))], detail, { trim: 'stone' }); }
  const street = facade(kit, 0, -d, 0, -1), four = [-0.36, -0.12, 0.12, 0.36].map((k) => k * w); kit.material = 'white';
  pierced(street, -half, half, foot, EAVES, [four.map((u, i) => i === 1 ? hole(u, 2.3, 0.05, 3.5, 0.9) : hole(u, 1.4, 0.05, 2.9, 0)), ...windows(four)], detail, { trim: 'stone' });
  if (detail === 0) { kit.material = 'stoneOld'; for (const y of [F1, F2]) for (const u of four) street.block(u - 0.62, u + 0.62, y + 0.1, y + 0.75, 0, 0.05); }
  kit.material = 'stone'; if (detail < 2) for (const f of [street]) f.block(-half, half, EAVES - 0.3, EAVES, 0, 0.18);
  tiled(kit, box, EAVES, EAVES + 2.7, w >= d ? 'x' : 'z', detail, { ends: ['hip', 'hip'], over: 0.55 });
};
export const LOGGIA: Record<string, Builder> = { loggiaHouse };
