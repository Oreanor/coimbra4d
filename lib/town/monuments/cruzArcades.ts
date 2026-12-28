// Coordinates in the church frame. The opening axes follow the existing
// wings. The depth of the covered walk is a modelling estimate.
export const WALK_DEPTH = 2.8;
export const REVEAL = .55;
export type Arcade = {
  axis: 'x' | 'z'; edge: number; outward: 1 | -1;
  start: number; end: number; bays: number; opening: number;
};
export const gateWalks: Arcade[] = [
  { axis: 'z', edge: -26.4, outward: -1, start: -38.5, end: -21.2, bays: 4, opening: 3 },
  { axis: 'x', edge: -21.2, outward: 1, start: -26.4, end: -10.2, bays: 4, opening: 3 },
  { axis: 'z', edge: -10.2, outward: 1, start: -38.5, end: -21.2, bays: 4, opening: 3 },
  { axis: 'x', edge: -38.5, outward: -1, start: -26.4, end: -10.2, bays: 4, opening: 3 },
];
export const mangaWalks: Arcade[] = [
  { axis: 'x', edge: -43, outward: -1, start: -119.2, end: -83.2, bays: 8, opening: 2.9 },
  { axis: 'z', edge: -118.9, outward: -1, start: -49.8, end: -2, bays: 11, opening: 2.9 },
  { axis: 'x', edge: -4.1, outward: 1, start: -119.2, end: -83.3, bays: 8, opening: 2.9 },
];
// The two lateral wings meet the east arcade at right angles. Do not
// open an extra doorway behind either end wall.
export function openBay(a: Arcade, index: number, year: number) {
  if (a === mangaWalks[1]) return index >= (year < 1888 ? 2 : 0) && index < a.bays - 1;
  return a !== mangaWalks[2] || index < a.bays - 1;
}
export function onWalk(x: number, z: number, a: Arcade) {
  const [u, v] = a.axis === 'x' ? [z, x] : [x, z];
  const depth = (v - a.edge) * a.outward;
  return u >= a.start && u <= a.end && depth >= 0 && depth <= WALK_DEPTH;
}
