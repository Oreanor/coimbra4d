import { TOWER_SITE } from './cruzTowerPlan.ts';
import { SE_SILL } from './seVelhaWalk.ts';
import { projectFlows } from '../flow.ts';
import { MeshKit } from '../build.ts';
import type { Ground, Monument } from '../city.ts';
import { v3, type V3 } from './medievalKit.ts';
import type { Box } from './medievalParts.ts';

// The measured complexes: each has one frame of its own (metres, x to the right of its front, z out of it), all its volumes are drawn in
// that frame, and every volume stands where this table says. So a joint between two of them is exact however far apart their years are.
// `at`, `turn`, `size` and `floor` of their entries in data/monuments.json are those of `placed(name)`; tests/medieval.test.ts compares the two.

type P2 = readonly [number, number];
/** `level`: what the frame's heights are counted from, m over the sea; none: each volume's own floor */
const FRAMES = {
  // the middle of the gate where the Porta Férrea is, looking E: Madeira's plan (Alarcão 2021, fig. 4) laid on the five round towers that still stand in the north, to about 1 m
  // (its yard was raised by some 2 m in 1518-30: what stood there before and after has each the ground of its own time)
  palace: { at: [4.8, 144.9], turn: 78.2 },
  // the west door of the old cathedral, on its sill, 0.3 over the floor (laser survey of 2024): today's map
  se: { at: [-132.9, 35.4], turn: 271.8, level: SE_SILL },
  // the west door of Santa Cruz, looking to the square, on its sill of 19.34 m (Távora's levels of 1992-97): today's map
  cruz: { at: [-277.1, -201.8], turn: 261.25, level: 19.3 },
  // the middle of the south front of the bell tower's south body, over the street of 1935: Alarcão's plan (2013) laid on the stairs that stand where it stood, to about 1 m
  tower: TOWER_SITE,
  // the west gable of Santa Clara-a-Velha: today's map; on the floor of 1330: the photographs of 1930 have some 6 m of it under the ground of their year (19.1)
  clara: { at: [-682.6, 720.4], turn: 240.2, level: 13 },
} as const satisfies Record<string, { at: P2; turn: number; level?: number }>;

type Volume = {
  of: keyof typeof FRAMES;
  /** the middle of its own front in the complex's frame, and how far that front is turned from the complex's, degrees clockwise */
  front: P2; face: number;
  /** its own outline and height */
  size: readonly [number, number, number];
  /** its ground floor over the sea, where the ground at its front would not do */
  floor?: number;
  /** what its drawing takes for that floor, over the frame's level: where the measured floor is another, all of it goes up or down with it */
  drawn?: number;
};
/** A volume square to its complex: x0, z0, x1, z1 in that frame, and its height. */
const square = (of: Volume['of'], [x0, z0, x1, z1]: Box, high: number, floor?: number): Volume => ({ of, front: [(x0 + x1) / 2, z1], face: 0, size: [x1 - x0, z1 - z0, high], floor });

export const VOLUMES = {
  alcacova: square('palace', [-45.8, -87.4, 42, 3.4], 8.6),
  /** what is left of it: the five round towers of the north side */
  alcacovaTowers: { of: 'palace', front: [42, -43.5], face: -90, size: [86, 11.5, 18.8], floor: 97.4 },
  royalPalace: square('palace', [-41.5, -82, 37, -1.8], 11),
  royalPalaceNew: square('palace', [-45.8, -87.4, 42, 3.4], 20.5),
  seVelha: square('se', [-12.75, -46, 12.75, 0], 36, 63.9),
  portaEspeciosa: { of: 'se', front: [-11.5, -16.3], face: 90, size: [8.4, 2.2, 18.3], floor: 63.9 },
  /** square to its own court, which is not quite square to the church */
  seVelhaCloister: { of: 'se', front: [29.9, -17.6], face: -6.1, size: [33.4, 31.8, 7.2], floor: 67.6 },
  /** the storey of the University's press on the cloister's terraces */
  seVelhaPress: { of: 'se', front: [29.9, -17.6], face: -6.1, size: [33.4, 31.8, 11.4], floor: 67.6 },
  /** the needle on the crossing: drawn from the church's floor, though it begins 23.6 m up */
  seVelhaSpire: square('se', [-4.65, -37.05, 4.65, -27.75], 68.5, 63.9),
  seVelhaSacristy: square('se', [-6.6, -55.4, 9.9, -44], 9.6, 65.6),
  /** its southern part, which stands */
  seVelhaSacristyEnd: square('se', [5.2, -55.4, 11, -46], 12.7, 68.1),
  seVelhaTerrace: square('se', [-16.9, -21, 6.2, 9.8], 1, 62.9),
  /** the room on the arch over the street by the south turret, the wax house, and the passage behind it */
  seVelhaWaxHouse: square('se', [9.3, -11.3, 14.9, 0.6], 10.1, 63.9),
  /** (measured in sites/coimbra-timeline/dossiers/santa-cruz-brief.md: its own origin lies 0.49, 0.125 from this frame's) */
  santaCruz: square('cruz', [-8.75, -55.8, 9.75, 1.2], 28, 19.3),
  santaCruzRelics: square('cruz', [-8.2, -71.8, 8.5, -55.2], 27, 19.3),
  santaCruzArch: square('cruz', [-2.8, 2.2, 3.8, 3.8], 9.5, 19.3),
  santaCruzCloister: { ...square('cruz', [-57.8, -86.7, 13, -35.9], 17, 20.2), drawn: 1.9 },
  /** its front on the square, north of the church, with the court of the gate */
  santaCruzRanges: { ...square('cruz', [-57.2, -36.2, -6.7, -4], 18.6, 20.4), drawn: 0.4 },
  /** the bell tower: its first body, all that grew round it by the 14th century, the last body on the west, and the two belfries on them */
  santaCruzTowerFirst: square('tower', [-4.75, -20, 3.75, -8.5], 20.7, 25),
  santaCruzTower: square('tower', [-11.25, -20, 8.75, 0], 20.7, 25),
  santaCruzTowerWest: square('tower', [-11.25, -13.5, -4.75, -8.5], 20, 25),
  santaCruzBellsFirst: square('tower', [-4.75, -10.55, 4.55, -1.25], 16, 44.1),
  santaCruzBells: square('tower', [-4.75, -10.55, 4.55, -1.25], 28.6, 44.1),
  mangaGarden: { ...square('cruz', [-33, -111, -14.2, -91.6], 12.2, 24.1), drawn: 6.9 },
  mangaRanges: { ...square('cruz', [-49.8, -130.7, 1.8, -83.3], 14, 24.1), drawn: 4.1 },
  /** the north wing of the Manga cloister with the end of the dormitory */
  mangaNorth: { ...square('cruz', [-57.2, -119.2, -43, -83.2], 13, 24.1), drawn: 4.1 },
  santaClaraVelha: square('clara', [-10, -61.2, 10, 0], 24.6),
  /** by the survey of the dig: walks of 54, 49 and 46 m */
  santaClaraVelhaCloister: square('clara', [9.7, -63, 67.7, 8], 12.4),
  santaClaraVelhaSmall: square('clara', [67.4, -41, 99.9, -1], 11.2),
  /** the pit dug round church and cloister, 1995-2000 */
  santaClaraVelhaDig: square('clara', [-15, -68, 68, 6], 1, 13),
} as const satisfies Record<string, Volume>;
export type VolumeName = keyof typeof VOLUMES;

const axes = (face: number) => { const a = face * Math.PI / 180; return { ex: [Math.cos(a), Math.sin(a)], ez: [-Math.sin(a), Math.cos(a)] }; };
const r1 = (v: number) => Math.round(v * 10) / 10;
/** Where a volume's own front stands in the town: what its entry in data/monuments.json has to say. */
export function placed(name: VolumeName) {
  const v: Volume = VOLUMES[name], F = FRAMES[v.of], a = F.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [x, z] = v.front;
  return { at: [r1(F.at[0] + oz * x + ox * z), r1(F.at[1] - ox * x + oz * z)] as [number, number], turn: r1((F.turn + v.face + 360) % 360), size: v.size.map(r1) as [number, number, number], ...(v.floor === undefined ? {} : { floor: v.floor }) };
}

/** A kit that draws in one frame and hands everything on into another. */
class Within extends MeshKit {
  readonly to: MeshKit; readonly move: (p: V3) => V3; readonly turn: (p: V3) => V3;
  constructor(to: MeshKit, move: (p: V3) => V3, turn: (p: V3) => V3) { super(); projectFlows(this, to, move); this.to = to; this.move = move; this.turn = turn; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; this.to.tri(this.move(a), this.move(b), this.move(c), out && this.turn(out)); }
  override smoothSurface(points: V3[], indices: Uint16Array) { this.to.material = this.material; this.to.smoothSurface(points.map(this.move), indices); }
}
type Drawing = { kit: MeshKit; ground: Ground };
/** A frame laid in another: its middle there, how far it is turned, how high it lies. */
function laid({ kit, ground }: Drawing, [X, Z]: P2, face: number, up: number): Drawing {
  const { ex, ez } = axes(face), turn = (p: V3) => v3(p.x * ex[0] + p.z * ez[0], p.y, p.x * ex[1] + p.z * ez[1]);
  return { kit: new Within(kit, (p) => { const q = turn(p); return v3(q.x + X, q.y + up, q.z + Z); }, turn), ground: (x, z) => ground(X + x * ex[0] + z * ez[0], Z + x * ex[1] + z * ez[1]) - up };
}
/** Where an entry's own front lies in the complex's frame. One set about where the volume stands is taken at its word, so that rounded or older numbers in it shift nothing in the town; one set elsewhere (a preview) gets the volume as the table has it. */
function seen(v: Volume, it: Monument): Pick<Volume, 'front' | 'face'> {
  const F = FRAMES[v.of], a = F.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), dx = it.at[0] - F.at[0], dz = it.at[1] - F.at[1], front: P2 = [oz * dx - ox * dz, ox * dx + oz * dz];
  return Math.hypot(front[0] - v.front[0], front[1] - v.front[1]) < 40 ? { front, face: it.turn - F.turn } : v;
}
/** How far what a volume's drawing counts from lies over the floor its entry has. */
function lift(v: Volume, it: Monument) {
  if (it.floor === undefined) return 0;
  const F: { level?: number; turn: number } = FRAMES[v.of], { level } = F;
  return (level === undefined ? v.floor ?? it.floor : v.drawn === undefined ? level : (v.floor ?? level) - v.drawn) - it.floor;
}
/** Recover the original complex coordinates of a vertex in a placed volume. */
export function complexPoint(name: VolumeName, it: Monument, x: number, y: number, z: number) {
  const volume = VOLUMES[name];
  const { front, face } = seen(volume, it);
  const { ex, ez } = axes(face);
  return v3(front[0] + x * ex[0] + z * ez[0], y - lift(volume, it), front[1] + x * ex[1] + z * ez[1]);
}
/** The kit and the land for drawing a volume in its complex's frame, heights over the complex's own level whatever floor the entry has. */
export function within(name: VolumeName, kit: MeshKit, it: Monument, ground: Ground): Drawing {
  const v: Volume = VOLUMES[name], { front: [X, Z], face } = seen(v, it), { ex, ez } = axes(face);
  return laid({ kit, ground }, [-X * ex[0] - Z * ex[1], -X * ez[0] - Z * ez[1]], -face, lift(v, it));
}
/** The volume's own frame, as the table has it, for one that is drawn square to itself: the middle of its front on its floor. */
export function standing(name: VolumeName, kit: MeshKit, it: Monument, ground: Ground): Drawing {
  const v: Volume = VOLUMES[name];
  return laid(within(name, kit, it, ground), v.front, v.face, it.floor === undefined ? 0 : (v.floor ?? it.floor) - it.floor - lift(v, it));
}
