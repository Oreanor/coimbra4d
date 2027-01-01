import { dress, type Front } from './castro479.ts';
import type { House } from './city.ts';
import { d, w } from './flores483.ts';
import type { Look } from './houses.ts';

// The house of the chapter on the square of the Old Cathedral, over the way from its south-west corner, in the slice of 1873. The view of 1870 (Vasconcelos, A Sé-Velha de
// Coimbra, pl. IV) has its north end: white walls over a dark plinth, arched doors and an arched window, low sashes in the middle, balconies of their own under the eaves, each
// with a cornice. The same openings are on the card of the 1950s and in the town's inventory (seVelha1960.ts), whose measures are used. The first axis is
// some 3.1 m from the corner on the view, and the axes are evenly spaced, as on the panorama of today; the fourth is outside the view. The three windows walled up there are not in the view either, so they were closed by then or never opened together with these. The colour of
// the stone is a guess. Metres along the wall from its left end, heights over the floor of the storey (ticket 1144).
const CHAPTER = 913364332, BAYS = [3, 6.8, 10.7, 14.5] as const, FLOORS = [4, 3.1, 3.6];
const sash = { pane: 'sash', grid: [4, 4] } as const;

const front: Front = {
  floors: FLOORS, look: { wall: 'white', band: 'stone', wide: 0.17, roof: { form: 'eaves', over: 0.5, pitch: 0.4, tile: 'tile' } },
  rows: { 0: [
    [w(BAYS[0], 0.7, 0.9, 2.75, { grid: [4, 4], rise: 0.45 }), d(BAYS[1], 1.15, 2.6, { colour: 'timberWorn', rise: 0.45 }), d(BAYS[2], 1.1, 2.6, { colour: 'timberDark', rise: 0.45 }), d(BAYS[3], 0.75, 2.6, { colour: 'timberDark', rise: 0.4 })],
    BAYS.map((u) => w(u, 0.6, 0.55, 2.05, sash)),
    BAYS.map((u) => w(u, 0.52, 0.05, 2.5, { grid: [2, 3], balcony: 'iron', sill: false, transom: true })),
  ] },
  draw: ({ kit, side, levels, detail }) => {
    if (detail > 1 || levels.length < 3) return;
    const f = side(0), low = levels[0] - 0.8, doors = [[BAYS[1], 1.15], [BAYS[2], 1.1], [BAYS[3], 0.75]].flatMap(([u, half]) => [u - half - 0.17, u + half + 0.17]), ends = [0, ...doors, f.l];
    kit.material = 'limeGrey'; for (let i = 0; i < ends.length; i += 2) f.block(ends[i], ends[i + 1], low, levels[0] + 0.6, 0, 0.03);
    kit.material = 'stone';
    for (const u of BAYS) { f.block(u - 0.78, u + 0.78, levels[2] + 2.68, levels[2] + 2.8, 0, 0.12); f.block(u - 0.95, u + 0.95, levels[2] + 2.8, levels[2] + 2.95, 0, 0.26); }
  },
};
export const seVelha1873Plot = (h: House): House => h.seed === CHAPTER && h.outline && !h.front ? { ...h, floors: 3, front: { from: 1870, whole: true, frame: 'white', wall: 'white', roof: 'eaves', profile: { eaves: 73.78, ridge: 76.6 } } } : h;
export const seVelha1873 = (h: House, look: Look): Look => h.seed === CHAPTER && h.front?.from === 1870 && h.outline ? dress(h, look, front) : look;
