import type { Builder } from '../build.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { arcade, askew, clippedTree, deck, faceOf, flight } from './estrela.ts';
import { rail, v3, window, wing, type Detail, type Ground, type MeshKit, type Skin } from './modernParts.ts';

// Santo António da Estrela before the fire. Anjinho I pp. 78–84, II figs. 3.37–41, 3.54,
// 3.66–70 and 3.85. Register the conjectural plan on the extant church and Belcouce.
// The church, the five-sided end of the range and the wayside chapel have their own records.
// Local origin (-266, 243.2), +z south. Ground floor at the level of Rua da Estrela.
type P = readonly [number, number];
const lime: Skin = { wall: 'limeOld', trim: 'stoneOld', roof: 'tile' };
const cell = (y: number) => window(y, 1.24, 0.44, { frame: 0.13, bars: [2, 3], deep: false });
const light = (y: number) => window(y, 0.83, 0.34, { frame: 0.1, bars: [2, 2], minor: true, deep: false });
const door = window(0, 2.45, 0.72, { back: 'door', frame: 0.18, rise: 0.24 });
const outer = (i: number, n: number) => i === 0 || i === n - 1;

function cloister(kit: MeshKit, detail: Detail) {
  // A small ambulatory, scaled to the stonework reused by Lino. The slip of garden
  // enclosed by the four walks is open to the sky.
  const inside: P[] = [[-3.68,-38.9], [3.58,-38.9], [3.58,-46.05], [-3.68,-46.05]];
  const outside: P[] = [[-6.1,-36.27], [6.4,-36.27], [6.4,-48.9], [-6.1,-48.9]];
  deck(kit, inside, 0.07, 'lawn');
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, a = inside[i], b = inside[j];
    arcade(kit, b, a, 3, 0.03, 1.97, 3.34, detail ? 2 : 1, true, 0.26);
    kit.material = 'tile';
    const { f, half } = faceOf(kit, b, a);
    kit.quad(f.at(-half - 0.23, 3.34, 0.23), f.at(half + 0.23, 3.34, 0.23),
      v3(outside[i][0], 4.26, outside[i][1]),
      v3(outside[j][0], 4.26, outside[j][1]), v3(0, 1, 0));
  }
  if (!detail) {
    kit.material = 'paving';
    kit.box(-0.1, -42.45, 0.07, 0.09, 3.6, 0.43);
    kit.box(-0.1, -42.45, 0.07, 0.09, 0.43, 3.6);
  }
}

const parapet: P[] = [[-15,-36.3], [-21,-32.8], [-24.2,-19.8], [3.8,-3.5], [12.4,-3.3], [17,-10]];
const terrace: P[] = [[-13.6,-26.4], [-8.7,-23], [-6,-16.5], [4.1,-9.6], [16.6,-8.7], [14.2,-27]];
const low = -7.5, high = -0.62;
function enclosure(kit: MeshKit, ground: Ground, detail: Detail) {
  deck(kit, [...parapet, [13.7,-26.2], [-11,-28]], low, 'pathSand');
  deck(kit, terrace, high, 'paving');
  for (let i = 0; i + 1 < parapet.length; i++) {
    const a = parapet[i], b = parapet[i + 1], { f, half } = faceOf(kit, a, b);
    const foot = Math.min(low - 1, ground(...a) - 1, ground(...b) - 1);
    kit.material = 'rough';
    f.panel(-half, half, foot, low + 0.92, 0);
    if (detail === 2) continue;
    kit.material = 'stoneOld';
    f.block(-half, half, low + 0.91, low + 1.11, -0.45, 0.13);
    if (i !== 2) continue;
    // The coping and narrow openings visible below the two little hipped roofs.
    for (let j = 0; j < 11; j++) {
      const u = (j - 5) * 2.8;
      kit.material = 'stoneDark';
      f.panel(u - 0.27, u + 0.27, low - 2.04, low - 0.75, 0.035);
      kit.material = 'dark';
      f.panel(u - 0.16, u + 0.16, low - 1.95, low - 0.87, 0.05);
    }
    const nx = f.out.x, nz = f.out.z;
    for (const s of [-1, 1]) {
      const p = f.at(s * (half - 2.28), low, 0.2);
      askew(kit, { u: p.x, v: p.z, nx, nz }, ground, (own, land) => {
        wing(own, { box: [-1.87,-3.62,1.87,0], foot: low - 0.18, eaves: low + 3.55, rise: 1.29,
          skin: lime, rows: [light(low + 1.61)], faces: { b: [] }, step: 4, cellar: false }, land, detail);
      });
    }
  }
  for (let i = 0; i < 4; i++) {
    const { f, half } = faceOf(kit, terrace[i], terrace[i + 1]);
    const foot = Math.min(low - 0.3, ground(...terrace[i]) - 1, ground(...terrace[i + 1]) - 1);
    const openings = i === 1 ? [-1.55, 1.3].map(u => ({ u, half: 0.74, y0: low + 1.37, spring: low + 3.93, rise: 0.74 })) : [];
    kit.material = 'limeSand';
    f.wall(-half, half, foot, high, openings, detail ? 3 : 7, { depth: 0.7, reveal: 'stoneOld', back: 'dark' });
    if (detail === 2) continue;
    kit.material = 'stoneOld';
    f.block(-half, half, high - 0.17, high, -0.32, 0.13);
    rail(f, -half, half, high, 0.85, -0.08, 'iron', detail, false);
  }
  if (detail === 2) return;
  for (const [x, z, s] of [[-18,-22,1.2], [-15,-20,1.3], [-11.2,-17.2,1.23], [-6.7,-13.6,1.06], [-3,-11.2,0.86]])
    clippedTree(kit, x, z, low, s, detail);
  // Three broad treads bridge the difference between terrace level and the door sills.
  kit.material = 'stone';
  for (let i = 0; i < 3; i++)
    kit.box(-0.4, -25.73 + i * 0.32, -0.66, -i * 0.2, 8.67, 0.21);
  const bed: P[] = [[5.24,-22.77], [5.24,-12.49], [10.84,-12.49], [9,-22.77]];
  deck(kit, bed, high + 0.09, 'lawn');
  kit.material = 'hedge';
  kit.box(5.28, -17.63, high, high + 0.5, 0.12, 5.13);
  for (const z of [-22.77,-12.49]) kit.box(7.43, z, high, high + 0.5, 2.21, 0.1);
  kit.material = 'stone';
  turned(kit, -1.6, -19.2, [[1.12,high],[1.12,high+0.12],[0.72,high+0.22],[0.72,high+1],[0.86,high+1.12],[0.58,high+1.12],[0.58,high+0.4]], detail ? 6 : 12);
  kit.material = 'iron';
  for (const s of [-1, 1]) kit.box(-1.6 + 0.76 * s, -19.2, high, high + 2.69, 0.05, 0.06);
  kit.box(-1.6, -19.2, high + 2.64, high + 2.73, 0.88, 0.06);
  flight(kit, [-14.28,-17.89], [-13.48,-23.9], low, low + 3.53, 0.61, detail);
  kit.material = 'limeOld'; kit.box(-12.82, -24.48, low, low + 3.53, 1.43, 0.64);
  flight(kit, [-12.12,-23.9], [-7.17,-16.28], low + 3.53, high, 0.57, detail);
  kit.material = 'stoneOld';
  kit.box(-6.48, -16.13, high - 0.34, high, 1.02, 0.86);
  kit.box(-6.75, -16.22, low, high, 0.35, 0.36);
  // Footings and a planting strip along the wall below the guest house.
  const apron: P[] = [[4.05,-9.6], [14.6,-8.9], [12.4,-3.3], [3.8,-3.5]];
  deck(kit, apron, low + 0.08, 'lawn');
  for (const [x,z] of [[5.4,-6.8],[7.6,-5.7],[8.6,-7.2]]) clippedTree(kit, x, z, low, 0.92, detail);
}

export const estrelaCollege: Builder = (kit, _it, ground, detail, year) => {
  const late = year >= 1786;
  const rows = [cell(1.07), cell(4.47), light(8.06)];
  // The range perpendicular to the street, abutting the old five-sided tower.
  wing(kit, { box: [-13.7,-36.5,9.95,-25.83], eaves: 10.96, rise: 1.8, skin: lime, step: 2.52,
    cellar: false, quoins: 0.46, faces: {
      f: [{ ...door, only: i => i === 5 }, { ...rows[0], only: i => i !== 5 }, rows[1], rows[2]],
      b: rows, l: [], r: [],
    } }, ground, detail);
  wing(kit, { box: [-10.56,-48.94,-5.7,-36.39], eaves: 7.18, rise: 1.34, step: 3.25,
    hide: 'f', leave: face => face === 'b', skin: lime, rows: [cell(1.12), cell(4.48)] }, ground, detail);
  askew(kit, { u: 21.3, v: -11.2, nx: 0.295, nz: Math.sqrt(1 - 0.295 ** 2) }, ground, (own, land) => {
    wing(own, { box: [-6.04,-39.36,0,0], eaves: 9.79, rise: 1.51, step: 3.03, skin: lime, rows,
      cellar: false, quoins: 0.38, faces: {
        b: [],
        r: [{ ...door, only: i => i === 4 }, { ...cell(1.07), only: i => i !== 4 }, cell(4.47), light(7.7)],
      }, leave: (face, u) => face === 'l' && u < -0.4 && u > -10.6 }, land, detail);
  });
  // The upper patio meets the higher street wing along its east side.
  const path: P[] = [[9.33,-25.72],[12.68,-25.72],[16.65,-9.41],[11.52,-10.07]];
  deck(kit, path, -0.016, 'setts');
  const edge = faceOf(kit, path[0], path[3]);
  kit.material = 'stoneOld';
  edge.f.panel(-edge.half, edge.half, high, -0.016, 0);
  const court: P[] = [[-6,-36.2], [9,-36.2], [5,-49.2], [-6,-49.2]];
  deck(kit, court, 0, 'paving');
  if (late) {
    cloister(kit, detail);
    askew(kit, { u: 22.02, v: -5.35, nx: 0.2, nz: Math.sqrt(0.96) }, ground, (own, land) => {
      wing(own, { box: [-12.62,-7.21,0,0], eaves: 6.24, rise: 1.81, step: 2.48, skin: lime, quoins: 0.35,
        rows: [light(-2.32), cell(1.02), light(4.2)], cellar: false, faces: {
          f: [light(-2.32), { ...door, only: outer }, { ...cell(1.02), only: (i,n) => !outer(i,n) }, light(4.2)],
        } }, land, detail);
    });
  }
  enclosure(kit, ground, detail);
};
