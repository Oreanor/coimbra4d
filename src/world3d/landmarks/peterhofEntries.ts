import type { Landmark, LandmarkSolid } from './registry.ts';
import { PETERHOF, palaceSolids, type Box, type P } from './peterhofPlan.ts';
import { CASCADE_Z, cascadeSolids } from './peterhofCascadePlan.ts';
import { PARK, parkSolids, type ParkPiece } from './peterhofParkPlan.ts';
import { CUT, LOWER } from './peterhofGroundPlan.ts';

// Peterhof as the game knows it: the Grand Palace, and the pieces of its gardens that lead to the same panel.

const SOURCES = [
  'OpenFreeMap tiles 14/9552..9553/4771 and their neighbours (OSM outlines): the palace 280 m long, the basins, the canal, the pavilions; terrarium DEM for the terrace, its trees left out (landmarks/peterhofGroundPlan)',
  'docs/landmarks/palaces.json; photographs of the palace, the Grand Cascade and the pavilions on Wikimedia Commons: storeys, orders, colours and the places of the figures, simplified',
];
const TURN = PETERHOF.heading, M = 111320;
/** A point of the palace's frame on the map. */
const place = ([x, z]: P): [number, number] => {
  const east = x * Math.cos(TURN) + z * Math.sin(TURN), north = x * Math.sin(TURN) - z * Math.cos(TURN), [lng, lat] = PETERHOF.anchor;
  return [lng + east / (M * Math.cos(lat * Math.PI / 180)), lat + north / M];
};
const box = ([x0, z0, x1, z1]: Box): P[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const entry = (id: string, name: string, at: P, bounds: Landmark['bounds'], collider: LandmarkSolid[], extra: Partial<Landmark>): Landmark => ({
  id, name, city: 'Saint Petersburg', country: 'Russia', sourceRefs: SOURCES, anchor: place(at), heading: TURN, bounds,
  dimensionsMeters: [Math.round(bounds[3] - bounds[0]), Math.round(bounds[4]), Math.round(bounds[5] - bounds[2])],
  lods: [260, 900], clear: [], collider, status: 'review_needed', assetRequests: [], ...extra,
});
const park = (piece: ParkPiece, name: string, bounds: Landmark['bounds'], extra: Partial<Landmark>) =>
  entry(`peterhof_${piece}`, name, [...PARK[piece]], bounds, parkSolids(piece), { part: 'peterhof_palace', ...extra });

export const PETERHOF_ENTRIES: readonly Landmark[] = [
  entry('peterhof_palace', 'Петергоф', [0, 0], [-140.2, -7.6, -22.4, 140.2, 31.2, 30.9], palaceSolids(), { lods: [420, 1600], clear: box([-142, -24, 142, 29]), grounds: [{ from: [0, 6], to: [0, 30], half: 141 }] }),
  entry('peterhof_cascade', 'Большой каскад', [0, CASCADE_Z], [-32.4, -5, -35.7, 32.4, 16.7, 36.2], cascadeSolids(), {
    part: 'peterhof_palace', lods: [320, 1200], clear: box([-34, -38, 34, 10]), seat: [30, 6], grounds: [{ from: [0, -36], to: [0, 40], half: 34 }],
    level: [[[-CUT.half, CUT.from - CASCADE_Z, LOWER], [CUT.half, CUT.from - CASCADE_Z, LOWER], [CUT.half, CUT.to - CASCADE_Z, LOWER], [-CUT.half, CUT.to - CASCADE_Z, LOWER]]],
  }),
  park('canal', 'Морской канал', [-128, -5, -101.2, 128, 11.7, 194.2], { seat: [30, 0], clear: box([-56, -44, 56, -26]) }),
  park('monplaisir', 'Монплезир', [-53.2, -5, -54.4, 50.2, 15.3, 20.2], { seat: [15, -30], clear: box([-74, -48, 52, 22]) }),
  park('hermitage', 'Эрмитаж в Петергофе', [-16.2, -5, -16.2, 16.2, 14.1, 16.2], { seat: [0, -18], clear: box([-12, -12, 12, 12]) }),
  park('lion', 'Львиный каскад', [-10.6, -1.5, -15.6, 10.6, 8.1, 15.6], { seat: [13, 0], clear: box([-9, -14, 9, 14]) }),
  park('marly', 'Дворец Марли', [-19.6, -5, -131, 19.6, 20.2, 7.7], { seat: [0, 0], clear: box([-9, -9, 9, 9]), grounds: [{ from: [0, -130], to: [0, -92], half: 7 }] }),
  park('chess', 'Шахматная горка', [-66.4, -3, -95.7, 65.4, 18, 97.4], { seat: [0, 0], grounds: [{ from: [-27, -96], to: [-27, -56], half: 8 }] }),
  park('upper', 'Верхний сад', [-15.2, -2.5, -131.4, 21.7, 8.8, 53.2], { seat: [0, 0] }),
];
