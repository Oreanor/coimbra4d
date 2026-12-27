import type { PastLook } from './past.ts';
import { BLOCKS, FLIGHTS, LANDINGS, POTALA_PALACE_ENTRY, TOWERS, potalaPalaceSolids, type Block, type Palace } from './potalaPalacePlan.ts';

// The Potala about 1650, in the frame and levels of today's (potalaPalacePlan): the White Palace of
// 1645 to 1648 over its eastern court, and on the crest where the Red Palace came in 1690 only the
// old chapels behind a wall, the rock showing between them.

const kept = (ids: readonly string[]) => BLOCKS.filter((b) => ids.includes(b.id));
/** What stood in the west and on the crest: a guess, see the entry. */
export const CREST: readonly Block[] = [
  { id: 'chapel', x: -21, z: -17, a: 7.9, hu: 12, hv: 10, top: 29.5, ground: 13.2, foot: 2.6, colour: 'white', frieze: 2, windows: [[0, -11, 11, 3], [1, -9, 9, 2], [2, -11, 11, 3], [3, -9, 9, 2]], hill: [[13.4, 10.3, 7], [7.8, 13, 14.5], [14.2, 14.6, 15.5], [16, 16.9, 14.4]] },
  { id: 'crestWing', x: 20, z: -27, a: 5, hu: 29, hv: 8, top: 21, ground: 6.1, foot: -16.8, colour: 'white', frieze: 1.6, windows: [[0, -28, 24, 2], [2, -28, 28, 2]], hill: [[11.5, 7.9, -11.6], [-11.8, -8.2, -4.8], [-3.5, 15.2, 13.9], [13.9, 14.3, 12.3]] },
  { id: 'southWall', x: -4.5, z: 9, a: 7.9, hu: 41, hv: 6, top: 12, ground: -3.8, foot: -24.6, colour: 'white', frieze: 1.4, windows: [[0, -39, 39, 1]], hill: [[2.2, -8.6, -19.6], [-19.4, -15.9, -12.1], [-11.3, 0.6, 10.5], [10.1, 6.7, 2.8]] },
  { id: 'link', x: 42.5, z: -4.5, a: 0, hu: 7.5, hv: 9.8, top: 13, ground: -13.9, foot: -26.2, colour: 'white', frieze: 1.4, windows: [[0, -7, 7, 2]], hill: [[-16.7, -19.4, -21.4], [-21.3, -17.7, -14.3], [-13.7, -9.2, -3.8], [-3.7, -10, -15.9]] },
  { id: 'college', x: -61, z: 4, a: 14, hu: 14.6, hv: 18.6, top: 20, ground: 9.1, foot: -3.9, colour: 'white', frieze: 1.6, windows: [[0, -13, 13, 3], [2, -13, 2, 2], [3, -16, 16, 1]], hill: [[1, 2.9, 2.8], [3.6, 14.1, 16.3], [15.8, 12.9, 9.5], [9.7, 10.7, 1.4]] },
  { id: 'collegeWest', x: -96, z: 15, a: 16.5, hu: 23, hv: 10.5, top: 14.5, ground: 0.2, foot: -13.3, colour: 'white', frieze: 1.6, windows: [[0, -21, 21, 2], [2, -21, 21, 3], [3, -9, 9, 3]], hill: [[-9, -2.5, 5.8], [6.4, 10.9, 12.4], [12.1, 2.6, -8.4], [-8.5, -7.9, -8.9]] },
];
export const ABOUT_1650: Palace = {
  blocks: [...kept(['westBastion', 'westGate', 'white', 'northEast', 'southEast', 'court', 'courtSouth', 'courtNorth', 'school', 'eastRange', 'eastBastion']), ...CREST],
  towers: TOWERS, flights: FLIGHTS, landings: LANDINGS, golden: [], galleries: [['white', 6.6, 4, 5]],
  gates: [['link', 0, 45, 6, -8], ['college', 0, -55.5, 23, 2], ['white', 1, 109, -30, -4.1, 2.6, 5], ['school', 0, 167.4, -24, -33.2]],
  bossed: ['white'], sunny: false,
};

export const POTALA_PALACE_PAST: PastLook[] = [{
  of: 'potala_palace', year: 1650, about: true,
  shows: [{
    ...POTALA_PALACE_ENTRY, id: 'potala_palace@1650', name: 'Дворец Потала: один Белый дворец',
    sourceRefs: [
      'Dates: the White Palace built 1645 to 1648, the Fifth Dalai Lama in it from 1649, the Red Palace added 1690 to 1694; two older chapels stood on the crest and are inside the Red Palace now (en.wikipedia.org, Potala Palace; zh.wikipedia.org, 布达拉宫; rubinmuseum.org, projecthimalayanart, potala-palace)',
      'The one view of that time, Johann Grueber\'s of 1661 (in Kircher, China illustrata, 1667, "Bietala"), was not at hand and has no sizes. So the White Palace and the eastern court are today\'s, without the top floor of sunny rooms',
      'Guesses: the chapels\' house on the crest, the wing to the White Palace, the wall in front, the western houses (today\'s, a storey or two lower), the stairs as today; no golden roofs and nothing red, as no source was found for either',
    ],
    dimensionsMeters: [375, 49, 172],
    collider: potalaPalaceSolids(ABOUT_1650),
  }],
}];
