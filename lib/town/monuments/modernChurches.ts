import { santaRita } from './santaRita.ts';
import { collegeApron } from './altaWalk.ts';
import {courtRange, gardenRoof, rearZ, streetRange, upperRange} from './terceirosPlan.ts';
import { melos } from './melos.ts';
import { franciscoToday } from './franciscoToday.ts';
import { claraNovaToday } from './claraNovaToday.ts';
import { openStore } from '../claraStores.ts';
import { espiritoSantoToday } from './espiritoSantoToday.ts';
import { santaTeresa } from './santaTeresa.ts';
import { sofiaCollege } from './sofiaColleges.ts';
import { pedreiraLanding, pedreiraLevel } from './altaAccess.ts';
import { pedreiraToday } from './pedreiraToday.ts';
import { collegeLevels } from './collegeLevels.ts';
import { pedreiraCourt } from './altaCourts.ts';
import { trindade } from './trindade.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { upright } from '../glazing.ts';
import { jesusCollege, receptionCourt, eastRange, sacristyRange } from './jesusCollege.ts';
import { militares, militaresSide } from './militares.ts';
import { belfry, crossOn, facade, fan, finial, footOf, front, ledge, paved, pilaster, placeOf, portal, rail, ring, round, scroll, shaped, steps, v3, walling, window, wing, within, type Box, type Complex, type Detail, type Facade, type Ground, MeshKit, type Part, type Place, type Row, type Skin } from './modernParts.ts';

// The new cathedral, the colleges and the convents from the 16th to the 18th century.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, STONE: Skin = { wall: 'stone', trim: 'stoneOld', roof: 'tile' };

/**
 * The Jesuits' hill in the frame of Se Nova's front, off today's outline and Elsden's plans of 1772 (Livro de Provisoes: the cathedral, the
 * public hospital, the natural history cabinets), which agree with it to a metre or two; the Colegio das Artes and the laboratory by them too.
 */
// (the floor of the church and its sacristy: the platform of the steps lies at 98.7 m by the laser survey of 2024, `base` over it; the others stand on the ground before them)
export const JESUITS: Complex = { at: [100, -28], turn: 167.5, floor: 97.1 };
export const JESUIT_PARTS = {
  seNova: { u: 0, v: 0.5, nx: 0, nz: 1, size: [30, 61, 36] },
  // round two courts behind the church, 1547 on: college look { courts: '2x1', deep: 14, floors: 3, cloister: 'plain', door: false }
  jesusCollege: { u: 10.05, v: -60.2, nx: 0, nz: 1, size: [96.3, 57.8, 15] },
  // the sacristy's ranges on the church's west; its cloister on the east: college look { deep: 6, floors: 2 }
  sacristy: { u: -26.4, v: -6.5, nx: 0, nz: 1, size: [23.4, 54, 11] },
  seNovaCloister: { u: 28.5, v: -7, nx: 0, nz: 1, size: [27.4, 53.5, 11] },
  // the Museum of Natural History, 1773-75, along the street: college look { floors: 2, crest: true }
  naturalHistory: { u: 58.5, v: -62, nx: 1, nz: 0, size: [111.4, 16.6, 16.5] },
} satisfies Record<string, Part>;
/** at, turn, size, floor for data/monuments.json. */
export const jesuitPlaces = (): Record<string, Place> => ({
  ...Object.fromEntries(Object.entries(JESUIT_PARTS).map(([id, part]) => [id, placeOf(JESUITS, part)])),
  // college look { courts: '1x1', deep: 17, floors: 2 }: 76 by 72 m in 1772, its court 44 by 38 between the arches
  colegioDasArtes: { at: [216.2, -8.5], turn: 168.8, size: [76, 72, 14], floor: 108.2 },
  laboratory: { at: [165.7, -119.4], turn: 257.8, size: [56, 32.6, 13.1], floor: 99 },
});

/** A saint in a niche. */
function niche(f: Facade, u: number, y: number, h: number, detail: Detail) {
  const { kit } = f;
  if (detail === 2) return;
  const keep = kit.material;
  kit.material = 'stoneDark'; f.fill({ u, half: h * 0.32, y0: y, spring: y + h * 0.95, rise: h * 0.32 }, 0.04, detail ? 3 : 6);
  kit.material = keep;
  if (detail) return;
  f.block(u - h * 0.4, u + h * 0.4, y - 0.22, y, 0, 0.45); robed(kit, f.at(u, 0, 0.25).x, f.at(u, 0, 0.25).z, y, h, detail);
}

/** how high its door lies over what its drawing counts from: the platform of its steps, m (scripts/land.mjs asks) */
export const NOVA_STEPS = 1.6;
/**
 * seNova: the Jesuits' church (begun 1598, front finished 1698), since 1772 the cathedral. Measured: Elsden's plan of 1772 (Livro de
 * Provisoes): 28.5 m across, 59 long, the crossing from 0.56 to 0.82 of it, half a decagon of steps before it; today's outline gives 30 across.
 * The front off Haupt's drawing of 1890: 15 m to the first cornice, 26 to the second, 32 to the top of the gable, 36 the cross.
 * look.state 'nave': as it was used from 1640 to 1698: nave and towers shut off by a wall from the works behind it, the front without its upper part
 * (that is of 1700-24, SIPA). How far those works had come, and the plain gable over the front, are guesses.
 */
export const seNova: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, k = w / 30, H = w / 2, base = NOVA_STEPS, f = facade(kit, 0, 0, 0, 1), y1 = base + 14.9 * k, y2 = base + 25.2 * k, T = detail === 2, early = it.look?.state === 'nave';
  // the nave between its chapels, the crossing, the choir
  const cross0 = -d * 0.56, cross1 = -d * 0.82;
  wing(kit, { box: [-H + 0.4, cross0, H - 0.4, -1.5], eaves: 13.4 * k, rise: 0, roof: 'none', skin: STONE, rows: [window(8.4 * k, 2.4, 0.9)], step: 6.5, hide: 'f', cellar: false }, ground, detail);
  if (early) {
    wing(kit, { box: [-8.4 * k, cross0, 8.4 * k, -1.2], eaves: 21.5 * k, rise: 3.6, along: 'z', roof: 'gable', skin: STONE, faces: { l: [window(16.2 * k, 2.6, 1)], r: [window(16.2 * k, 2.6, 1)], b: [], f: [window(y1 + 0.9, 2.8, 1, { rise: 1 })] }, step: 6.5, cellar: false }, ground, detail);
    kit.material = 'stone'; for (const s of [-1, 1]) kit.tri(v3(s * (H - 0.4), 13.4 * k, cross0), v3(s * 8.4 * k, 13.4 * k, cross0), v3(s * 8.4 * k, 15.8 * k, cross0), v3(0, 0, -1));
    // the walls of the crossing and the choir as far as they had risen, open to the sky
    const a = H - 0.9, c = 7.9 * k; for (const s of [-1, 1]) for (const [p, q, t] of [[[s * a, cross0], [s * a, cross1], [9.5, 6.5]], [[s * a, cross1], [s * c, cross1], [6.5, 7.5]], [[s * c, cross1], [s * c, -d + 0.5], [7.5, 4]], [[s * c, -d + 0.5], [0, -d + 0.5], [4, 4]]] as const) walling(kit, p, q, 1.2, ground, 'stoneOld', detail, { top: t });
    if (!T) { kit.material = 'earth'; kit.quad(v3(-a, 0.1, cross1), v3(a, 0.1, cross1), v3(a, 0.1, cross0), v3(-a, 0.1, cross0), v3(0, 1, 0)); }
  } else wing(kit, { box: [-8.4 * k, -d, 8.4 * k, -1.2], eaves: 21.5 * k, rise: 3.6, skin: STONE, hide: 'f', faces: { l: [window(16.2 * k, 2.6, 1)], r: [window(16.2 * k, 2.6, 1)], b: [] }, step: 6.5, cellar: false }, ground, detail);
  if (!early) wing(kit, { box: [-H + 0.4, cross1, H - 0.4, cross0], eaves: 20.6 * k, rise: 3.4, along: 'x', roof: 'gable', skin: STONE, faces: { l: [window(13 * k, 4, 1.4, { rise: 1.4 })], r: [window(13 * k, 4, 1.4, { rise: 1.4 })], b: [], f: [] }, step: 40, cellar: false }, ground, detail);
  if (!early) wing(kit, { box: [-H + 1.6, -d + 1.5, H - 1.6, cross1], eaves: 11 * k, rise: 0, roof: 'flat', parapet: 0.4, skin: { ...WHITE, roof: 'tile' }, rows: [window(2, 1.6), window(6.4, 2)], step: 5, cellar: false }, ground, detail);
  kit.material = 'tile';
  for (const s of [-1, 1]) kit.quad(v3(s * (H - 0.1), 13.4 * k, cross0), v3(s * (H - 0.1), 13.4 * k, -1.5), v3(s * 8.4 * k, 15.8 * k, -1.5), v3(s * 8.4 * k, 15.8 * k, cross0), v3(s * 0.3, 1, 0));
  // the lantern over the crossing
  if (!early) { const z = (cross0 + cross1) / 2, n = [16, 8, 6][detail]; if (T) { kit.material = 'stone'; turned(kit, 0, z, [[6 * k, 19 * k], [6 * k, 25.3 * k]], n); kit.material = 'tile'; turned(kit, 0, z, [[6.4 * k, 25.2 * k], [1.4 * k, 29 * k], [0, 31 * k]], n); } else { kit.material = 'stone'; turned(kit, 0, z, [[6 * k, 19 * k], [6 * k, 24.6 * k], [6.5 * k, 24.9 * k], [6.5 * k, 25.4 * k], [5.6 * k, 25.4 * k]], n); kit.material = 'tile'; turned(kit, 0, z, [[6.2 * k, 25.3 * k], [4.6 * k, 27.7 * k], [1.4 * k, 29 * k]], n); kit.material = 'stone'; turned(kit, 0, z, [[1.3 * k, 28.6 * k], [1.3 * k, 30.6 * k], [1.6 * k, 30.8 * k], [0, 32.2 * k]], n); } }
  // two towers behind the shoulders of the front; Baldi drew them in 1669 with thin spires
  for (const s of [-1, 1]) belfry(kit, s * 11 * k, -5.4, 3.1 * k, 13 * k, 21.4 * k, 27 * k, early ? 'spire' : 'pyramid', (early ? 9 : 3.6) * k, STONE, detail);
  // the lower order
  kit.material = 'stone';
  const door = (u: number) => Math.abs(u) < 0.1;
  if (detail === 0) f.wall(-H, H, footOf(ground, [-H, -2, H, 0]), y1, [-5 * k, 0, 5 * k].map((u) => ({ u, half: u ? 0.85 * k : 1.2 * k, y0: base, spring: base + (u ? 3.1 : 4.4) * k, rise: 0 })), 2, { depth: 0.7, reveal: 'stone', back: 'door' });
  else { f.panel(-H, H, footOf(ground, [-H, -2, H, 0]), y1, 0); kit.material = 'door'; for (const u of [-5 * k, 0, 5 * k]) f.panel(u - k, u + k, base, base + (door(u) ? 4.4 : 3.1) * k, 0.1); }
  kit.material = 'stone';
  for (const s of [-1, 1]) { f.kit.quad(v3(s * H, -3, 0), v3(s * H, y1, 0), v3(s * H, y1, -1.6), v3(s * H, -3, -1.6), v3(s, 0, 0)); kit.quad(v3(s * H, -3, -1.6), v3(s * H, y1, -1.6), v3(s * (H - 0.5), y1, -1.6), v3(s * (H - 0.5), -3, -1.6), v3(0, 0, -1)); }
  if (!T) for (const u of [-14.3, -12.2, -7.3, -2.9, 2.9, 7.3, 12.2, 14.3]) pilaster(f, u * k, 0.52 * k, base, y1 - 1.7 * k, 0.32, detail);
  ledge(f, -H, H, -1, base, 0.35, detail); ledge(f, -H, H, y1 - 1.7 * k, y1 - 1.1 * k, 0.35, detail); ledge(f, -H - 0.4, H + 0.4, y1 - 0.55 * k, y1, 0.95, detail);
  const pane = (u: number, y: number, hw: number, h: number, rise = 0, cap = true) => {
    if (T) { kit.material = 'glass'; f.panel(u - hw, u + hw, y, y + h, 0.12); return; }
    kit.material = 'stoneOld'; if (rise) f.fill({ u, half: hw + 0.28, y0: y - 0.25, spring: y + h, rise: rise + 0.28 }, 0.08, 6); else f.panel(u - hw - 0.28, u + hw + 0.28, y - 0.25, y + h + 0.28, 0.08);
    kit.material = 'glass'; f.fill({ u, half: hw, y0: y, spring: y + h, rise }, 0.13, 6);
    if (detail) return;
    kit.material = 'white'; for (let i = 1; i < 4; i++) upright(f, { u, half: hw, spring: y + h, rise }, 6, u - hw + i * hw / 2 - 0.03, u - hw + i * hw / 2 + 0.03, y, 0.15); for (let i = 1; i < 5; i++) f.panel(u - hw, u + hw, y + h * i / 5 - 0.03, y + h * i / 5 + 0.03, 0.15);
    if (cap) { kit.material = 'stone'; shaped(f, u, [[hw + 0.6, y + h + 0.45], [hw + 0.6, y + h + 0.65], [0, y + h + 0.65 + hw * 0.6]], 0, 0.4); }
  };
  if (!T) {
    kit.material = 'stone';
    shaped(f, 0, [[2.1 * k, base + 4.9 * k], [2.1 * k, base + 5.3 * k], [0, base + 6.5 * k]], 0, 0.7);
    for (const s of [-1, 1]) { shaped(f, s * 5 * k, [[1.5 * k, base + 3.5 * k], [1.5 * k, base + 3.8 * k], ...round(1.5 * k, base + 3.8 * k, 0.7 * k, 4).slice(1)], 0, 0.55); niche(f, s * 9.8 * k, base + 4.9 * k, 2.2 * k, detail); niche(f, s * 9.8 * k, base + 9.4 * k, 2.2 * k, detail); }
  }
  pane(0, base + 7.9 * k, 1.1 * k, 3.4 * k, 0, false); for (const s of [-1, 1]) pane(s * 5 * k, base + 8.4 * k, 0.75 * k, 2.4 * k);
  if (early) { if (!T) { kit.material = 'stone'; for (const s of [-1, 1]) finial(kit, s * 14 * k, -0.6, y1, 2.2 * k, detail); crossOn(facade(kit, 0, -1.2, 0, 1), 0, 25 * k, 2.2, -0.4, detail); kit.material = 'paving'; fan(f, 0, 9.2 * k, 11.8 * k, Math.min(base - 0.3, ground(0, 13 * k)), base, detail, 5); } return; }
  // the upper order between its scrolls
  kit.material = 'stone';
  shaped(f, 0, [[H - 0.6, y1], [H - 0.6, y1 + 0.9 * k], ...scroll(11.4 * k, 7.9 * k, y1 + 1.8 * k, y1 + 6.2 * k, T ? 1 : 5), [7.9 * k, y2]], -1.4, 0, true);
  if (!T) {
    for (const u of [-7.3, -2.9, 2.9, 7.3]) pilaster(f, u * k, 0.45 * k, y1 + 0.3, y2 - 1.1 * k, 0.28, detail);
    if (detail === 0) for (const s of [-1, 1]) { kit.material = 'stoneOld'; f.fill({ u: s * 10 * k, half: 1.15 * k, y0: y1 + 2.1 * k, spring: y1 + 2.1 * k, rise: 1.15 * k }, 0.06, 8); kit.material = 'stone'; robed(kit, s * 14 * k, -0.6, y1, 3.4 * k, detail); }
    ledge(f, -7.9 * k, 7.9 * k, y2 - 1 * k, y2 - 0.5 * k, 0.3, detail); ledge(f, -8.3 * k, 8.3 * k, y2 - 0.4 * k, y2, 0.75, detail);
  }
  pane(0, y1 + 1 * k, 1.35 * k, 3.4 * k, 1.35 * k, false); for (const s of [-1, 1]) { pane(s * 5 * k, y1 + 1 * k, 0.9 * k, 1.6 * k, 0.9 * k, false); pane(s * 5 * k, y1 + 5.8 * k, 0.8 * k, 2.5 * k, 0, false); }
  kit.material = 'stone';
  if (!T) for (const s of [-1, 1]) { shaped(f, s * 5.1 * k, round(3.1 * k, y2, 1.7 * k, detail ? 3 : 6), -1, 0.5, true); finial(kit, s * 5.1 * k, -0.3, y2 + 1.6 * k, 3 * k, detail); finial(kit, s * 7.7 * k, -0.3, y2, 1.8 * k, detail); }
  shaped(f, 0, [[3.5 * k, y2 - 0.3], [3.5 * k, y2 + 3.2 * k], [4 * k, y2 + 3.4 * k], [4 * k, y2 + 3.8 * k], ...(T ? [[2.4 * k, y2 + 5.8 * k]] as [number, number][] : [...round(4 * k, y2 + 3.8 * k, 1.5 * k, 5).slice(1, -1), [1.4 * k, y2 + 5.6 * k], [0.9 * k, y2 + 6.4 * k]] as [number, number][])], -1.2, 0.35, true);
  if (!T) {
    kit.material = 'stoneOld'; shaped(f, 0, [[0.9 * k, y2 - 3.4 * k], [1.6 * k, y2 - 1.6 * k], [1.5 * k, y2 + 0.8 * k], [0.5 * k, y2 + 1.6 * k]], 0, 0.5);
    kit.material = 'stone'; shaped(f, 0, [[2.6 * k, y2 + 2.2 * k], [0, y2 + 3.4 * k]], 0, 0.55); for (const s of [-1, 1]) finial(kit, s * 3.6 * k, -0.3, y2 + 3.8 * k, 2 * k, detail); crossOn(f, 0, y2 + 6.3 * k, 4 * k, -0.4, detail);
    kit.material = 'paving'; fan(f, 0, 9.2 * k, 11.8 * k, Math.min(base - 0.3, ground(0, 13 * k)), base, detail, 5);
  }
};

/** The front of a college's church: two orders of flat piers with a door, and a gable of its time. */
function churchFront(f: Facade, half: number, eaves: number, dress: string, skin: Skin, ground: Ground, detail: Detail, porch = false) {
  const { kit } = f, grand = dress === 'baroque', mid = eaves * 0.56, top = eaves + (grand ? 1.6 : 0.6), foot = footOf(ground, [f.at(-half, 0, 0).x, f.at(0, 0, 0).z - 1, f.at(half, 0, 0).x, f.at(0, 0, 0).z]);
  const wide = Math.min(1.5, half * 0.2), door = Math.min(4.2, mid * 0.6), sill = 0.45;
  if (porch) {
    kit.material = skin.wall;
    const bay = half * 0.56, arches = [-bay, 0, bay].map((u) => ({ u, half: half * 0.2, y0: 0, spring: mid * 0.52, rise: half * 0.2 }));
    if (detail === 0) { f.wall(-half, half, foot, mid, arches.map((o) => ({ ...o, y0: Math.max(foot + 0.01, 0) })), 8, { depth: 0.8, reveal: skin.trim, back: 'dark' }); kit.material = skin.trim; for (const o of arches) f.surround(o, 0.35, 0.1, 8); }
    else { f.panel(-half, half, foot, mid, 0); kit.material = 'dark'; for (const o of arches) f.fill(o, 0.1, detail === 1 ? 4 : 2); }
    kit.material = skin.wall; f.panel(-half, half, mid, eaves, 0);
  } else { kit.material = skin.wall; f.panel(-half, half, foot, eaves, 0); }
  kit.material = skin.trim;
  if (detail < 2) {
    for (const s of [-1, 1]) for (const u of half > 5 ? [half - 0.5, half * 0.42] : [half - 0.45]) { pilaster(f, s * u, Math.min(0.55, half * 0.07), foot < -2 ? -0.5 : foot, mid - 0.5, 0.25, detail); pilaster(f, s * u, Math.min(0.5, half * 0.065), mid, eaves - 0.7, 0.2, detail); }
    ledge(f, -half, half, mid - 0.5, mid, 0.45, detail); ledge(f, -half - 0.2, half + 0.2, eaves - 0.7, eaves, 0.6, detail);
  }
  if (!porch) portal(f, { half: wide, top: sill + door, rise: grand ? wide * 0.4 : 0, beam: sill + door + (grand ? 1.6 : 1.1), y0: sill, gable: grand ? 'round' : 'peak', columns: half > 5 ? 1 : 0 }, skin.trim, detail);
  const o: Row[] = [window(mid + 0.8, Math.min(3, (eaves - mid) * 0.42), wide * 0.75, { bars: [3, 4], head: 'ledge' })];
  front(f, -wide * 2, wide * 2, mid + 0.02, eaves - 0.72, o, skin, detail, { n: 1, cellar: false });
  if (half > 6 && detail < 2) for (const s of [-1, 1]) for (const [y, h] of [[mid + 0.9, 1.7], ...(porch ? [] : [[mid * 0.52, 1.8]])]) { kit.material = skin.trim; const u = s * half * 0.71; f.panel(u - 0.75, u + 0.75, y - 0.2, y + h + 0.2, 0.05); kit.material = 'glass'; f.panel(u - 0.55, u + 0.55, y, y + h, 0.09); }
  kit.material = skin.wall;
  if (grand) {
    const g = half * 0.95, n = detail === 2 ? 1 : 5, r = Math.min(half, 7.5), c = half * 0.44;
    shaped(f, 0, [[half, eaves], [half, top], ...scroll(g, c, top, top + r * 0.42, n), [c, top + r * 0.6], [c + 0.4, top + r * 0.62], [c + 0.4, top + r * 0.68], ...round(c + 0.2, top + r * 0.68, r * 0.24, detail === 2 ? 2 : 5)], -0.8, 0.1, true);
    if (detail < 2) { kit.material = skin.trim; f.fill({ u: 0, half: r * 0.16 + 0.22, y0: top + r * 0.06, spring: top + r * 0.28, rise: r * 0.16 + 0.22 }, 0.14, 6); for (const s of [-1, 1]) pilaster(f, s * (c - 0.4), 0.35, top, top + r * 0.6, 0.26, detail); ledge(f, -c - 0.4, c + 0.4, top + r * 0.62, top + r * 0.68, 0.4, detail); kit.material = 'glass'; f.fill({ u: 0, half: r * 0.16, y0: top + r * 0.1, spring: top + r * 0.28, rise: r * 0.16 }, 0.18, 6); }
    crossOn(f, 0, top + r * 0.9, 2, -0.3, detail);
    if (detail < 2) for (const s of [-1, 1]) finial(kit, f.at(s * (half - 0.5), 0, -0.4).x, f.at(0, 0, -0.4).z, top, 2, detail);
  } else {
    const g = half * 0.46;
    shaped(f, 0, [[half + 0.2, eaves], [0, eaves + g]], -0.8, 0.12, true);
    if (detail < 2) { kit.material = skin.trim; for (const s of [-1, 1]) { const a = f.at(s * (half + 0.3), eaves + 0.1, 0.1), b = f.at(0, eaves + g + 0.25, 0.1); kit.beam(a, b, 0.7, 0.4, v3(0, 1, 0)); finial(kit, f.at(s * (half - 0.4), 0, -0.3).x, f.at(0, 0, -0.3).z, eaves + 0.3, 1.8, detail); } }
    crossOn(f, 0, eaves + g + 0.1, 1.8, -0.2, detail);
  }
}
/** A church with its front at z = `face`: a nave (between chapels, if it is wide), a crossing under a dome, a lower choir, a bell on its flank. */
type Church = { x0: number; x1: number; face: number; long: number; /** to the ridge */ high: number; dress: string; skin: Skin; hide?: string; porch?: boolean; dome?: boolean; tower?: string };
function church(kit: MeshKit, o: Church, ground: Ground, detail: Detail) {
  const { x0, x1, face, long, skin } = o, x = (x0 + x1) / 2, half = (x1 - x0) / 2, wide = half > 8, n = wide ? half * 0.62 : half, eaves = o.high - n * 0.55, back = face - long, choir = back + long * 0.24, cross = o.dome ? choir + Math.min(long * 0.26, n * 1.9) : choir;
  const rows: Row[] = [window(eaves * (wide ? 0.72 : 0.6), eaves * 0.17, 0.7, { bars: [2, 4] })];
  wing(kit, { box: [x - n, cross, x + n, face - 0.7], eaves, rise: n * 0.55, along: 'z', roof: 'gable', skin, hide: 'f' + (o.hide ?? ''), rows, faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
  if (wide) for (const s of [-1, 1]) {
    const a = s < 0 ? x0 : x + n - 0.2, b = s < 0 ? x - n + 0.2 : x1, top = eaves * 0.62;
    wing(kit, { box: [a, cross, b, face - 0.7], eaves: top, rise: 0, roof: 'none', skin, rows: [window(top * 0.45, 1.8, 0.55)], hide: (s < 0 ? 'r' : 'l') + 'f', faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
    kit.material = skin.roof; const out = s < 0 ? a - 0.4 : b + 0.4, inn = s < 0 ? b : a; kit.quad(v3(out, top, cross - 0.3), v3(out, top, face - 0.7), v3(inn, top + (half - n) * 0.42, face - 0.7), v3(inn, top + (half - n) * 0.42, cross - 0.3), v3(s * 0.3, 1, 0));
    kit.material = skin.wall; kit.tri(v3(s < 0 ? a : b, top, cross), v3(inn, top, cross), v3(inn, top + (half - n) * 0.42, cross), v3(0, 0, -1));
  }
  if (o.dome) {
    wing(kit, { box: [x0, choir, x1, cross], eaves: eaves * 0.96, rise: n * 0.5, along: 'x', roof: 'gable', skin, rows: [window(eaves * 0.6, eaves * 0.2, 1, { rise: 1 })], faces: { f: [], b: [] }, step: 40, cellar: false }, ground, detail);
    const z = (choir + cross) / 2, m = [16, 8, 5][detail], r = Math.min(n * 0.78, (cross - choir) / 2); kit.material = skin.wall; turned(kit, x, z, [[r, eaves], [r, eaves + n * 0.75]], m); kit.material = 'tile'; turned(kit, x, z, [[r + 0.4, eaves + n * 0.75], [r * 0.7, eaves + n * 1.15], [r * 0.2, eaves + n * 1.3]], m); kit.material = skin.trim; if (detail < 2) turned(kit, x, z, [[r * 0.2, eaves + n * 1.25], [r * 0.2, eaves + n * 1.5], [0, eaves + n * 1.75]], m);
  }
  const c = Math.min(n * 0.95, half * 0.72);
  wing(kit, { box: [x - c, back, x + c, choir + 0.3], eaves: eaves * 0.84, rise: c * 0.55, along: 'z', skin, hide: 'f', rows: rows.map((r) => ({ ...r, y: eaves * 0.5, t: eaves * 0.66 })), faces: { b: [] }, step: 5.4, cellar: false }, ground, detail);
  churchFront(facade(kit, x, face, 0, 1), half, eaves, o.dress, skin, ground, detail, o.porch);
  const foot = footOf(ground, [x0, face - 1, x1, face]); kit.material = skin.wall;
  for (const s of [-1, 1]) kit.quad(v3(x + s * half, foot, face), v3(x + s * half, eaves, face), v3(x + s * half, eaves, face - 0.8), v3(x + s * half, foot, face - 0.8), v3(s, 0, 0));
  kit.quad(v3(x0, wide ? eaves * 0.4 : eaves - 0.5, face - 0.79), v3(x1, wide ? eaves * 0.4 : eaves - 0.5, face - 0.79), v3(x1, eaves, face - 0.79), v3(x0, eaves, face - 0.79), v3(0, 0, -1));
  const bell = o.tower === 'both' ? [-1, 1] : o.tower === 'left' ? [-1] : o.tower === 'right' ? [1] : [], r = Math.min(2.2, half * 0.24), grand = o.dress === 'baroque';
  for (const s of bell) belfry(kit, x + s * (half - r), o.tower === 'both' ? face - r - 0.9 : face - long * 0.6, r, footOf(ground, [x0, back, x1, face]), eaves + 1.6, eaves + 5.6, grand ? 'dome' : 'pyramid', grand ? 2.8 : 2.3, skin, detail);
}
/**
 * collegeChurch: the church of a college or convent alone, its front to the street, for any size (across, long, up to the ridge).
 * look.dress: 'plain' | 'renaissance' | 'baroque'; look.porch: three arches in its foot (S. Bento and the Carmo have them in Haupt's plans of
 * 1890); look.dome: over a crossing; look.tower: 'left' | 'right' | 'both'; look.stone: bare stone, no plaster; look.light: a wide oval window in
 * a plain gable (the Estrela).
 */
export const collegeChurch: Builder = (kit, it, ground, detail, year) => {
  const { dress = 'renaissance', porch, dome, tower, stone } = it.look ?? {}, [w, d, h] = it.size;
  church(kit, { x0: -w / 2, x1: w / 2, face: 0, long: d, high: h, dress: String(dress), skin: stone ? STONE : WHITE, porch: Boolean(porch), dome: Boolean(dome), tower: String(tower ?? '') }, ground, detail);
  if (it.look?.light && detail < 2) { const half = w / 2, n = half > 8 ? half * 0.62 : half, y = h - n * 0.55 + half * 0.15, f = facade(kit, 0, 0.12, 0, 1), m = detail ? 8 : 20, oval = (r: number, out: number, matter: string) => { kit.material = matter; kit.fan(Array.from({ length: m }, (_, i) => f.at(Math.cos(i / m * Math.PI * 2) * r * 1.25, y + Math.sin(i / m * Math.PI * 2) * r, out)), f.out); }; oval(half * 0.24, 0.05, 'stone'); oval(half * 0.18, 0.1, 'glass'); }
  if (detail < 2) { kit.material = 'paving'; steps(facade(kit, 0, 0, 0, 1), 0, porch ? w * 0.4 : 2.4, porch ? 0.05 : 0.45, ground, detail); }
  if(year===2026 && it.id==='estrela-church' && detail<2) {
    // Two flues on the chapel side, CMC 2021/24 and the 56.9 m returns.
    for(const z of [-7.33,-6.53]) {
      kit.material='white';
      turned(kit,-5.32,z,[[.27,10.84],[.27,12.78],[.33,12.81],[.33,13.07],[.2,13.07],[.2,12.83]],detail?6:12);
      kit.material='stoneDark';
      turned(kit,-5.32,z,[[.2,12.83],[0,12.83]],detail?6:12);
    }
  }
};

/** What the reform of 1772 put on a long front: a parapet with urns and a gable in its middle. */
function crest(kit: MeshKit, [x0, , x1, z1]: Box, eaves: number, detail: Detail) {
  const x = (x0 + x1) / 2, half = (x1 - x0) / 2, f = facade(kit, x, z1, 0, 1), g = Math.min(8, half * 0.2);
  kit.material = 'stone';
  if (detail < 2) { f.block(-half, half, eaves, eaves + 1.1, -0.5, 0.05); for (let i = 0, n = Math.round(half / 3); i <= n; i++) { const p = f.at(-half + 0.4 + (half * 2 - 0.8) * i / n, 0, -0.22); finial(kit, p.x, p.z, eaves + 1.1, 1.3, detail, true); } for (const u of [-g, -g / 3, g / 3, g]) pilaster(f, u, 0.4, 0, eaves, 0.3, detail); }
  shaped(f, 0, [[g + 0.6, eaves], [g + 0.6, eaves + 0.8], [0, eaves + 0.8 + g * 0.42]], -2.5, 0.45, true);
}
/**
 * college: ranges round a cloister, whole on all sides, for any size; its church is a volume of its own beside it. look.dress: 'plain' |
 * 'renaissance' | 'baroque'; look.floors; look.courts: '2x1' (across x back) for more than one; look.deep: from the street to the open court, m;
 * look.cloister: 'arches' (none said: that) | 'plain'; look.arches: an arched ground floor to the street; look.stone: bare stone; look.door: false; look.crest: a gable and
 * urns on a single long range; look.church: 'left' | 'right' | 'middle' while it has no entry of its own: drawn inside the college's outline.
 */
export const college: Builder = (kit, it, ground, detail, year) => {
  if(year===2026 && (it.id==='casa-dos-melos'||it.id==='casa-dos-melos-east'))return melos(kit,it,ground,detail,year);
  if (it.id === 'espirito-santo' && year === 2026) return espiritoSantoToday(kit, it, ground, detail, year);
  if (it.id === 'santa-rita') return santaRita(kit, it, ground, detail, year);
  if (it.id === 'trindade') return trindade(kit, it, ground, detail, year);
  if (it.id === 'santa-teresa') return santaTeresa(kit, it, ground, detail, year);
  if (sofiaCollege(kit, it, ground, detail, year)) return;
  if (it.id==='pedreira') {
    // The small lintelled cloister and the rising street, alta-295/296.
    // The earlier footprint and the return to the gate are inferred.
    const [w,d]=it.size;
    if (year===2026) pedreiraToday(kit,ground,detail);
    else ring(kit,{box:[-w/2,-d,w/2,0],court:pedreiraCourt,courtFloor:0,
      eaves:10.45,rise:2.55,skin:WHITE,step:4.2,cellar:false,
      rows:[window(1.7,1.3,.51),window(6.2,1.6,.56)],
      faces:{b:[window(2.6,.62,.48),window(6.3,.75,.49)]},
      leave:(side,u)=>side==='b'&&Math.abs(Math.abs(u)-16.5)<2,
      arcades:[{step:2.35,w:1.04,spring:3,rise:0,top:3.6,deep:2.2}]},ground,detail);
    const [l,t,r,b]=pedreiraLanding;
    kit.material='stoneOld';
    facade(kit,0,b,0,-1).block(-r,-l,Math.min(ground(l,b),ground(r,b),-1.6)-.2,pedreiraLevel,0,b-t);
    const f=facade(kit,-16.5,-d,0,-1);
    if (year===2026 && detail<2) {
      // Alta-295. The projecting plinths flank the landing. The two
      // imposts stop at the arch rather than crossing its crown.
      kit.material='dark';
      f.fill({u:0,half:1.17,y0:3.12,spring:3.13,rise:.87},.06,detail===0 ? 16 : 8);
      kit.material='stoneOld';
      f.surround({u:0,half:1.17,y0:pedreiraLevel,spring:3.13,rise:.87},.26,.19,detail===0 ? 16 : 8);
      for (const u of [-1.46,1.46]) {
        f.block(u-.285,u+.285,pedreiraLevel-.22,.58,0,.36);
        f.block(u-.31,u+.31,.58,.68,0,.39);
        pilaster(f,u,.21,.68,3.16,.27,detail);
        f.block(u-.34,u+.34,3.16,3.32,0,.43);
        const p=f.at(u,0,.21);
        turned(kit,p.x,p.z,[[.16,3.32],[.11,3.43],[.225,3.65],[.07,3.82],
          [.05,3.95],[.09,4.01],[0,4.13]],detail===0 ? 8 : 4);
      }
      f.block(-.19,.19,4.08,4.43,0,.26);
      f.block(-.24,.24,4.43,4.54,0,.3);
      return;
    }
    portal(f,{half:1.17,y0:-.47,top:3.13,rise:.87,beam:4.65,gable:'none',columns:0},'stoneOld',detail);
    if(detail<2)for(const u of [-1.46,1.46]){
      pilaster(f,u,.21,.24,3.16,.27,detail);
      const p=f.at(u,0,.17);
      finial(kit,p.x,p.z,3.38,1.06,detail);
    }
    return;
  }
  if (it.id === 'jesus-college') return jesusCollege(kit, it, ground, detail, year);
  if (it.id === 'se-nova-sacristy') return sacristyRange(kit, it, ground, detail, year);
  if (it.id === 'se-nova-cloister') return receptionCourt(kit, it, ground, detail, year);
  if (it.id === 'natural-history' || it.id === 'jesuits-east-old') return eastRange(kit, it, ground, detail, year);
  if (it.id === 'militares') return militares(kit, it, ground, detail, year);
  if (it.id === 'militares-side') return militaresSide(kit, it, ground, detail, year);
  const look = it.look ?? {}, [w, d, h] = it.size, T = detail === 2, dress = String(look.dress ?? 'renaissance'), skin: Skin = look.stone ? { ...STONE, wall: 'stone' } : WHITE;
  if (look.church) {
    const mid = look.church === 'middle', cw = Math.max(10, Math.min(18, w * 0.25)), x = mid ? 0 : (w - cw) / 2 * (look.church === 'left' ? -1 : 1), { church: _, dome, ...rest } = look;
    church(kit, { x0: x - cw / 2, x1: x + cw / 2, face: mid ? 1.2 : 0.4, long: Math.min(d, cw * 2.7), high: h * 1.32, dress, skin, dome: Boolean(dome), tower: mid ? 'both' : String(look.church) }, ground, detail);
    const size = [mid ? w : w - cw + 0.3, d, h] as const, u = mid ? 0 : -(cw - 0.3) / 2 * Math.sign(x);
    within(kit, { u: -u, v: 0, nx: 0, nz: 1, size }, ground, (own, land) => college(own, { ...it, size, look: { ...rest, ...(mid ? { door: false } : {}) } }, land, detail, year));
    return;
  }
  const [nx, nz] = look.courts ? String(look.courts).split('x').map(Number) : [Math.max(1, Math.round(w / 62)), Math.max(1, Math.round(d / 68))];
  const cx = w / nx, cz = d / nz, deep = Number(look.deep ?? Math.max(4.5, Math.min(17, Math.min(cx, cz) * 0.24))), rise = Math.min(4.4, deep * 0.42), eaves = Math.max(4, h - rise), n = Number(look.floors ?? Math.max(1, Math.round(eaves / 4.7))), s = eaves / n;
  const rows = Array.from({ length: n }, (_, i): Row => { const y = i * s + (i ? s * 0.26 : Math.min(1.5, s * 0.34)), t = i * s + s * (i ? 0.76 : 0.68); return look.arches && i === 0 ? { y: 0.5, t: s * 0.56, w: 0.95, rise: 0.95, bars: [2, 3] } : { y, t, w: i ? 0.62 : 0.55, bars: [2, 3], head: i === 1 && dress !== 'plain' ? 'ledge' : undefined }; });
  const bands = n > 1 ? [[s - 0.1, 0.3, 0.12]] as const : [], step = Math.max(3.8, Math.min(5.2, w / 14));
  const garden = year === 2026 && it.id === 'terceiros' && w === 91 && d === 49 && !it.outline;
  if (garden) {
    // The street front stops well before the garden. Keep the entrance at
    // x=0, instead of centring it on the shorter front.
    const centre = (streetRange[0] + streetRange[2]) / 2;
    wing(kit, {box:streetRange, eaves:13.12, rise:1.62, skin, rows, step:4.15, bands,
      hide:'r', leave:(face,u,y)=>face==='f' && y<s && Math.abs(centre+u)<2.6}, ground, detail);
    const upper = new MeshKit();
    wing(upper, {box:upperRange, eaves:17.2, rise:2.55, skin, step:4.5,
      rows:rows.map(r=>({...r,y:r.y+5,t:r.t+5})), faces:{r:[]}}, (x,z)=>ground(x,rearZ(x,z)), detail);
    if (detail < 2) {
      // The paired dark lights on the upper range's rear slope.
      const ridge = (upperRange[1]+upperRange[3])/2, run = ridge-upperRange[1]+.45;
      const p = (x:number,z:number)=>v3(x,19.75-(ridge-z)*2.55/run+.045,z);
      upper.material='glass';
      for (const x of [-26.7,-25.1]) {
        upper.quad(p(x-.24,-36.15),p(x-.24,-35.39),p(x+.24,-35.39),p(x+.24,-36.15),v3(0,1,0));
      }
    }
    for (const [material, geometry] of upper.finish()) {
      const p=geometry.getAttribute('position');
      const at=(i:number)=>v3(p.getX(i),p.getY(i),rearZ(p.getX(i),p.getZ(i)));
      kit.material=material;
      for(let i=0;i<p.count;i+=3) kit.tri(at(i),at(i+1),at(i+2));
    }
    wing(kit, {box:gardenRoof,eaves:9.92,rise:.87,skin,over:.16,cellar:false}, ground, detail);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const box: Box = garden ? courtRange : [-w / 2 + i * cx, -d + (nz - 1 - j) * cz, -w / 2 + (i + 1) * cx, -d + (nz - j) * cz], main = i === Math.floor(nx / 2) && j === 0;
    const hide = (i > 0 ? 'l' : '') + (i < nx - 1 ? 'r' : '') + (j > 0 ? 'f' : '') + (j < nz - 1 ? 'b' : ''), leave = (face: string, u: number, y: number) => {
      if (garden) {
        const z = u - d/2, rear = z - rearZ(box[0],0);
        return face === 'l' && (z >= streetRange[1]-.5 || (rear >= upperRange[1]-.5 && rear <= upperRange[3]+.5));
      }
      return main && face === 'f' && look.door !== false && y < s && Math.abs(u - (nx % 2 ? 0 : -cx / 2)) < 2.6;
    };
    if (Math.min(cx, cz) < 17) { wing(kit, { box, eaves, rise, skin, rows, hide, step, bands, quoins: 0.8, leave }, ground, detail); if (look.crest) crest(kit, box, eaves, detail); continue; }
    const gallery = { step: 3.9, w: 1.35, spring: Math.min(3, s * 0.52), rise: 1.35, top: s, deep: Math.min(3.8, deep * 0.55) }, open = look.cloister === 'plain' || n < 2;
    ring(kit, { box, courtFloor: collegeLevels.some(c=>c.id===it.id) ? 0 : undefined, court: [box[0] + deep, box[1] + deep, box[2] - deep, box[3] - deep], eaves, rise, skin, step, rows, inner: T ? [] : rows, hide, well: !open, arcades: open || (T && nx * nz > 2) ? [] : [gallery], bands, quoins: 0.8, far: T && nx * nz > 1 ? 2 : 3, leave }, ground, detail);
  }
  if (look.door === false) return;
  const f = facade(kit, 0, 0, 0, 1), y0 = 0.3;
  portal(f, { half: 1.25, top: Math.min(3.6, s * 0.72), beam: Math.min(4.6, s * 0.95), y0, gable: dress === 'baroque' ? 'round' : 'peak', columns: dress === 'plain' ? 0 : 1, out: 0.5 }, skin.trim, detail);
  steps(f, 0, 1.9, y0, ground, detail, { landing: 1.1, apron: collegeApron(it.id) });
};

/** Santa Clara-a-Nova in the frame of its dormitory's front, off today's outline on the map: one outline for all of it. */
export const CLARA: Complex = { at: [-977, 612.4], turn: 76.7, floor: 65.3 };
export const CLARA_PART: Part = { u: 20, v: 1, nx: 0, nz: 1, size: [266, 113, 27] };
/**
 * santaClaraNova: the convent over the left bank (begun 1649 by Joao Turriano; lived in from 1677, church 1696, cloister of the 1730s). Plan
 * off today's map: the church set back behind its yard, 72 by 21 m; the gatehouse; a dormitory of 158 m with a belvedere at its end; the
 * cloister, its court 50 by 47 m. Heights and fronts off Laurent's photograph of 1869 and the air view of about 1960.
 */
export const santaClaraNova: Builder = (own, it, land, detail, year) => within(own, CLARA_PART, land, (kit, ground) => {
  if(year===2026 && it.id==='santa-clara-nova') {
    claraNovaToday(kit,ground,detail);
    return openStore(kit);
  }
  const church: Box = [-111, -45, -39, -23.5], T = detail === 2, H = 36, blind = T ? { faces: { b: [], l: [], r: [] } } : {};
  // church and choirs under one roof, stone piers the whole height, a balustrade
  wing(kit, { ...blind, box: church, eaves: 17.2, rise: 6.4, skin: WHITE, step: 7.2, far: 4, rows: [window(4.6, 1.9, 0.75, { bars: [2, 2], only: (i, n) => i > n * 0.45 }), window(11, 2.9, 1, { bars: [3, 3], deep: true })], bands: [[0, 0.7, 0.2], [15.4, 0.4, 0.2]], cellar: false }, ground, detail);
  const f = facade(kit, -75, church[3], 0, 1);
  if (!T) {
    kit.material = 'stone';
    for (const t of [-0.985, -0.8, -0.63, -0.45, -0.28, -0.1, 0.985]) { pilaster(f, t * H, 0.75, footOf(ground, church) + 0.5, 15.8, 0.4, detail); finial(kit, -75 + t * H, church[3] - 0.2, 18.4, 2.2, detail, true); }
    rail(f, -H, H, 17.2, 1.15, -0.15, 'stone', detail);
    for (const u of [-0.71, -0.19]) { portal(f, { u: u * H, half: 1.3, top: 4.3, beam: 6, y0: 0.6, gable: 'round' }, 'stone', detail); kit.material = 'stone'; shaped(f, u * H, [[1.5, 6.6], [1.3, 8.6], [0, 9.6]], 0, 0.45); niche(f, u * H, 6.8, 1.4, detail); }
    kit.material = 'paving'; steps(f, -0.45 * H, H * 0.42, 0.6, ground, detail, { landing: 2, run: 0.4 });
  }
  // the gatehouse under its little dome, a low arcade before it
  const gate: Box = [-40, -24, -18, 1], gx = -29, n = [16, 9, 6][detail];
  wing(kit, { ...blind, box: gate, eaves: 15.4, rise: 0, roof: 'flat', parapet: 1, skin: WHITE, step: 5, rows: [window(4.8, 1.8, 0.7), window(10.2, 2.2, 0.8, { deep: true })], quoins: 0.9 }, ground, detail);
  kit.material = 'stone'; turned(kit, gx, -10, [[6.6, 15.6], [6.6, 16.6]], n); kit.material = 'tile'; turned(kit, gx, -10, T ? [[6.8, 16.6], [4.6, 19.6], [0, 21.4]] : [[6.8, 16.6], [5.4, 19], [3.1, 20.6], [0, 21.4]], n);
  if (!T) for (const x of [gate[0] + 0.5, gate[2] - 0.5]) for (const z of [gate[1] + 0.5, gate[3] - 0.5]) finial(kit, x, z, 16.4, 2, detail);
  wing(kit, { ...blind, box: [-38, 0.7, -16, 5.5], eaves: 6.4, rise: 0, far: 3, roof: 'flat', parapet: 0.9, skin: STONE, step: 4.4, rows: [{ y: 0.4, t: 3.2, w: 1.1, rise: 1.1, back: 'dark' }], hide: 'b', bands: [[5.6, 0.3, 0.2]] }, ground, detail);
  // the dormitory, two rows of cells, three gabled lights in its roof
  const dorm: Box = [-18.3, -18, 139.8, -0.4];
  wing(kit, { ...blind, box: dorm, eaves: 9.8, rise: 4.8, skin: WHITE, step: 6.4, lite: detail === 0, rows: [window(1.4, 1.2, 0.5, { bars: [2, 2] }), window(6, 1.7, 0.62, { bars: [2, 2] })], bands: [[4.6, 0.25, 0.1]], hide: 'l', far: 7 }, ground, detail);
  if (!T) for (const t of [0.22, 0.48, 0.74]) { const g = facade(kit, dorm[0] + 158 * t, -0.3, 0, 1); kit.material = 'white'; shaped(g, 0, [[2.2, 9.8], [2.2, 12.2], ...round(2.2, 12.2, 1.4, 4)], -3, 0.1); kit.material = 'glass'; g.fill({ u: 0, half: 0.8, y0: 10.3, spring: 11.6, rise: 0.8 }, 0.14, 5); }
  // the belvedere at the far end
  const end: Box = [139.5, -18.4, 153, 0.8];
  wing(kit, { ...blind, box: end, eaves: 20.6, rise: 5, far: 3, skin: WHITE, step: 4.5, rows: [window(3, 1.8, 0.7), window(9, 2, 0.8, { deep: true }), window(15.4, 2.6, 0.9, { deep: true })], bands: [[7.4, 0.35, 0.15], [13.8, 0.35, 0.15]], quoins: 1 }, ground, detail);
  if (!T) for (const x of [end[0] + 0.4, end[2] - 0.4]) for (const z of [end[1] + 0.4, end[3] - 0.4]) finial(kit, x, z, 20.8, 2.6, detail);
  // the great cloister behind the church: double columns below, windows with gables above
  ring(kit, { box: [-113, -112, -20, -44.7], court: [-92, -101, -41.6, -53.5], eaves: 11.4, rise: 3.6, skin: WHITE, innerSkin: STONE, step: 6, lite: true, far: 3, rows: [window(1.6, 1.6, 0.55, { minor: true }), window(7, 2, 0.62)], arcades: T ? [] : [{ step: 5, w: 1.5, spring: 3.4, rise: 1.5, top: 6, deep: 4, columns: detail === 0 ? 0.3 : 0 }], inner: T ? [] : [window(7, 2.7, 0.75, { head: 'gable' })], well: true, bands: [[5.6, 0.3, 0.12]] }, ground, detail);
});

/**
 * saoFrancisco: the friars' second house, by the bridge's foot (1602 on). Plan off today's map (116 x 60 m), its front off Laurent's
 * photograph of 1869: three arches, two orders over them, a belfry-like gable; then ninety metres of cells, three rows.
 */
export const saoFrancisco: Builder = (kit, it, ground, detail, year) => {
  if(year===2026 && it.id==='sao-francisco') return franciscoToday(kit,it,ground,detail,year);
  const [w, d] = it.size, k = w / 116, q = d / 60, X = (m: number) => (m - 58) * k, Z = (m: number) => -m * q, T = detail === 2;
  const cells = [window(1.6, 1.2, 0.5, { bars: [2, 2] }), window(6.2, 1.5, 0.55, { bars: [2, 2] }), window(10.8, 1.4, 0.55, { bars: [2, 2] })];
  church(kit, { x0: X(0), x1: X(25), face: 0, long: 58 * q, high: 15.6 + 12.5 * k * 0.62 * 0.55, dress: 'renaissance', skin: { ...WHITE, trim: 'stoneOld' }, porch: true }, ground, detail);
  // over the gable its bell in an arch
  const f = facade(kit, X(12.5), -0.3, 0, 1);
  kit.material = 'white'; shaped(f, 0, [[4.3 * k, 15.6], [4.3 * k, 22.6], [4.8 * k, 22.8], [4.8 * k, 23.2], [0, 25.4]], -1.2, 0.5, true);
  if (!T) { kit.material = 'dark'; f.fill({ u: 0, half: 1.2, y0: 17.6, spring: 20.2, rise: 1.2 }, 0.54, 6); kit.material = 'stoneOld'; for (const s of [-1, 1]) f.block(s * 3.8 * k - 0.35, s * 3.8 * k + 0.35, 15.6, 22.7, 0.5, 0.7); ledge(f, -4.9 * k, 4.9 * k, 22.6, 23.1, 0.9, detail); for (const s of [-1, 1]) finial(kit, X(12.5) + s * 10.6 * k, -0.5, 16.6, 3.4, detail); crossOn(f, 0, 25.2, 1.8, -0.2, detail); }
  belfry(kit, X(28.5), Z(16), 1.8, 12, 18, 22, 'spire', 6, { ...STONE, wall: 'stoneOld' }, detail);
  wing(kit, { box: [X(25) - 0.2, Z(11.5), X(58.5) + 0.3, Z(0.4)], eaves: 14.4, rise: 3.6, skin: WHITE, step: 4.2, rows: cells, hide: 'lr', bands: [[4.9, 0.25, 0.1]] }, ground, detail);
  ring(kit, { box: [X(58.5), Z(57), X(116), Z(0.4)], court: [X(76), Z(40), X(100), Z(15.5)], eaves: 14.4, rise: 3.8, skin: WHITE, step: 4.2, far: 3, rows: cells, hide: 'l', arcades: T ? [] : [{ step: 4, w: 1.4, spring: 2.7, rise: 1.4, top: 5, deep: 3.4 }], inner: T ? [] : cells.slice(1), bands: [[4.9, 0.25, 0.1]], quoins: 0.9, well: true }, ground, detail);
  wing(kit, { box: [X(28), Z(55), X(58.5) + 0.3, Z(44)], eaves: 9.6, rise: 3.2, skin: WHITE, step: 4.4, rows: T ? [] : cells.slice(0, 2) }, ground, detail);
  if (detail < 2) { paved(kit, [X(27), Z(43.5), X(58), Z(12)], ground, 'earth', detail, { over: 0.05 }); kit.material = 'paving'; steps(f, 0, 10 * k, 0.3, ground, detail, { landing: 1.6 }); }
};
