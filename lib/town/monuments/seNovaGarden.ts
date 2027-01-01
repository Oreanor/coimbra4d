import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import { v3, type MeshKit } from './modernParts.ts';
import { SE_FLOORS } from './seNovaTerrace.ts';
import { sapling, shrub } from './youngPlants.ts';

// What stood on the grass between the two stairs of the New Cathedral while they were new, and the lamp on the square behind: one thin young tree by the south stair, one on the small
// lawn by the sacristy, three saplings no taller than a man, a low row of shrubs under the wall of the square and a few more along the stair; an iron post with four hanging lanterns.
// All off the card delcampe-239423858, whose camera was worked out from seven corners of the walls, good to 0.3 m on the grass. The lamp stands almost level with the camera's eye, so how
// far off it is comes from the woman beside it, to some 2 m. The kinds of the plants and the years are guesses. Dossier: sites/coimbra-timeline/dossiers/year-1960/se-nova-stairs.md.
// In the frame of the terrace (seNovaTerrace.ts): x to the south along the wall, z out to the street, 0 at the wall, heights over the pavement.

/** x, z, how tall, where its leaves begin, how wide they reach */
export const SAPLINGS: readonly (readonly [number, number, number, number, number])[] = [[13.6, -1.6, 3.9, 2.35, 0.4], [-29.2, -2, 4.1, 2.6, 0.42], [9.8, -8.6, 1.75, 0.85, 0.25], [11.9, -8.6, 1.8, 0.8, 0.27], [5.3, -8.6, 1.35, 0.5, 0.25]];
export const LAMP_POST = { at: [2, -10.9], high: 8.8, arms: 8.05, reach: 0.52, glass: 7.05 } as const;
/** The shrubs: a row under the wall of the square, a second thinner one before it, and those along the south stair. */
export const SHRUBS: readonly (readonly [number, number])[] = [
  ...Array.from({ length: 27 }, (_, i) => [-13.6 + i * 1.04, -9.2 + 0.12 * Math.sin(i * 2.4)] as const), ...Array.from({ length: 12 }, (_, i) => [-1.5 + i * 1.25, -8.1 + 0.25 * Math.sin(i * 1.9)] as const),
  [13.1, -0.8], [12.3, -0.6], [13.3, -3.1], [12.9, -3.9], [13.5, -5.2], [13.2, -6.6],
];
/** The grass under a place, or the square. */
export const turf = (x: number, z: number) => Math.min(...SE_FLOORS.filter(({ box: [a, b, c, d] }) => x >= a && x <= c && z >= b && z <= d).map((f) => f.y));

function lampPost(kit: MeshKit, detail: Detail) {
  const [x, z] = LAMP_POST.at, y = turf(x, z), n = detail ? 5 : 8;
  kit.material = 'iron';
  turned(kit, x, z, detail ? [[0.16, y - 0.3], [0.06, y + LAMP_POST.high]] : [[0.24, y - 0.3], [0.24, y + 0.12], [0.17, y + 0.3], [0.13, y + 1.1], [0.1, y + 1.2], [0.085, y + 4], [0.11, y + 4.05], [0.075, y + 4.15], [0.065, y + 7.5], [0.12, y + 7.6], [0.12, y + 8.15], [0.05, y + 8.3], [0.09, y + 8.5], [0, y + LAMP_POST.high]], n);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4 * 0.2, [c, s] = [Math.cos(a), Math.sin(a)], [u, w] = [x + c * LAMP_POST.reach, z + s * LAMP_POST.reach], g = y + LAMP_POST.glass;
    kit.material = 'iron'; kit.beam(v3(x, y + LAMP_POST.arms, z), v3(u, y + LAMP_POST.arms, w), 0.05, 0.05, v3(0, 1, 0));
    if (!detail) { kit.beam(v3(u, y + LAMP_POST.arms, w), v3(u, g + 0.5, w), 0.025, 0.025, v3(c, 0, s)); kit.beam(v3(x + c * 0.08, y + 7.6, z + s * 0.08), v3(x + c * 0.36, y + LAMP_POST.arms, z + s * 0.36), 0.03, 0.03, v3(0, 1, 0)); }
    turned(kit, u, w, [[0.2, g + 0.24], [0.1, g + 0.42], [0, g + 0.52]], detail ? 4 : 6); turned(kit, u, w, [[0, g - 0.3], [0.1, g - 0.24]], detail ? 4 : 6);
    kit.material = 'limeSmoke'; turned(kit, u, w, [[0.1, g - 0.24], [0.17, g + 0.24]], detail ? 4 : 6);
  }
}

const seNovaGarden: Builder = (kit, _it, _ground, detail) => {
  if (detail === 2) return;
  for (const [x, z, tall, from, wide] of SAPLINGS) sapling(kit, x, turf(x, z), z, tall, from, wide, detail);
  for (const [i, [x, z]] of SHRUBS.entries()) {
    const k = 0.8 + 0.35 * Math.abs(Math.sin(i * 1.7)); shrub(kit, x, turf(x, z), z, 0.45 * k, 0.4 * k, detail);
  }
  lampPost(kit, detail);
};
export const SE_NOVA_GARDEN_KINDS: Record<string, Builder> = { seNovaGarden };
