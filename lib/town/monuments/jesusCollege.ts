// The fronts and courts of Jesus. References and limits of each phase in
// sites/coimbra-timeline/review/alta-676.md. Heights relative to the floor of each part.
import { jesusWest, jesusEast, reception, receptionReturn, sacristy } from './altaCourts.ts';
import type { Builder } from '../build.ts';
import { courtFaces, facade, finial, footOf, front, ledge, pilaster, portal, rail, ring, ringRoof, highOf, shaped, steps, v3, window, type Box, type Detail, type Facade, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

const skin: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const X = 48.15, north = -57.8, split = -4.4;
const lowEaves = 9.1, highEaves = 12.65;
const cells = [window(1.38, 1.94, 0.53, { bars: [2, 3] }), window(5.96, 1.72, 0.5, { bars: [2, 3] })];
const museum = [window(1.42, 2.21, 0.75, { bars: [3, 4], frame: 0.23 }), window(5.87, 3.94, 0.88, { bars: [3, 6], frame: 0.26, head: 'ledge' })];
const basement = [window(-7.6, 1.28, 0.43, { bars: [2, 2] }), window(-3.65, 2, 0.55, { bars: [2, 3] })];

// The openings over the ends of the corridors stand taller than the cells.
// They recur on the old half of Elsden's north elevation, fig. 80.
function corridor(f: Facade, u: number, detail: Detail) {
  const { kit } = f;
  kit.material = 'white';
  shaped(f, u, [[2.55, lowEaves - 0.48], [0, lowEaves + 1.26]], -2.7, 0.13, true);
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    kit.beam(f.at(u + s * 2.68, lowEaves - 0.42, 0.13), f.at(u, lowEaves + 1.35, 0.13), 0.23, 0.24, v3(0, 1, 0));
    const p = f.at(u + s * 2.34, 0, 0);
    finial(kit, p.x, p.z, lowEaves - 0.24, 1, detail);
  }
  if (detail === 2) return;
  for (const mat of ['stone', 'dark']) {
    kit.material = mat;
    const r = mat === 'stone' ? 0.54 : 0.37;
    kit.fan(Array.from({ length: 12 }, (_, i) => f.at(u + r * Math.cos(i * Math.PI / 6), 9 + r * Math.sin(i * Math.PI / 6), r > 0.4 ? 0.2 : 0.24)), f.out);
  }
}

// Lobo pp. 76–77 and Elsden pl. IV: 13 + 3 + 13. The main entrance
// straddles the joint between the old college and the cathedral court.
function eastFront(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1), h = 55.7, E = highEaves - 0.8;
  const foot = footOf(ground, [-h, 0, h, 1]);
  const hall = 7.25, top = Math.max(0.35, ground(0, 1.5) + 0.18);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -h : hall, b = s < 0 ? -hall : h;
    const doorway = (i: number) => i === 2 || i === 6 || i === 10;
    front(f, a, b, foot, E, [{ ...museum[0], only: i => !doorway(i) }, museum[1]], skin, detail, { n: 13, land: ground, cellar: false, far: 8 });
    kit.material = 'stone';
    if (detail !== 2) {
      ledge(f, a, b, 4.65, 4.9, 0.16, detail);
      ledge(f, a, b, E - 1.1, E, 0.45, detail);
      rail(f, a, b, E, 1.02, -0.08, 'stone', detail);
      for (let j = 0; j <= 13; j++) {
        const p = f.at(a + (b - a) * j / 13, 0, -0.1);
        kit.material = 'stone';
        finial(kit, p.x, p.z, E + 0.96, j && j < 13 ? 0.98 : 1.95, detail);
      }
    }
    for (const j of [2, 6, 10]) {
      const u = a + (b - a) * (j + 0.5) / 13;
      const y = Math.max(-0.2, Math.min(1.3, ground(u, 1) + 0.16));
      portal(f, { u, half: 0.76, top: 3.4, beam: 4.1, y0: y, columns: 0, out: 0.26 }, 'stone', detail);
      kit.material = 'stone'; steps(f, u, 1.18, y, ground, detail, { landing: 0.6, spread: false });
    }
  }
  const g = facade(kit, 0, 0.58, 0, 1);
  kit.material = 'stone';
  f.block(-hall, hall, E - 0.22, E, 0, 0.58);
  for (const s of [-1, 1]) f.block(s * hall - 0.14, s * hall + 0.14, foot, E, 0, 0.58);
  front(g, -hall, hall, foot, E, [{ ...museum[1], y: 5.3, rail: true, head: 'gable' }], skin, detail, { n: 3, cellar: false });
  kit.material = 'stone';
  for (const u of [-hall + 0.4, -hall / 3, hall / 3, hall - 0.4]) pilaster(g, u, 0.39, top, E - 1, 0.3, detail);
  for (const u of [-2 * hall / 3, 0, 2 * hall / 3]) portal(g, { u, half: 1.03, y0: top, top: 3.22, rise: 1.03, beam: 4.86, columns: 0, gable: 'none', out: 0.32 }, 'stone', detail);
  kit.material = 'stone'; steps(g, 0, hall, top, ground, detail, { landing: 1, spread: false });
  g.block(-hall - 0.3, hall + 0.3, E - 1, E, -1.3, 0.6);
  shaped(g, 0, [[hall + 0.28, E - 0.02], [0, E + 3.32]], -4, 0.46, true);
  if (detail === 2) return;
  for (const s of [-1, 1]) {
    kit.beam(g.at(s * (hall + 0.45), E, 0.56), g.at(0, E + 3.45, 0.56), 0.39, 0.43, v3(0, 1, 0));
    const p = g.at(s * hall, 0, 0);
    finial(kit, p.x, p.z, E, 1.9, detail);
  }
  const p = g.at(0, 0, 0);
  finial(kit, p.x, p.z, E + 3.32, 2.1, detail);
}

// Elsden coimbra-324/325, NW Pátio dos Óculos and the broader NE garden.
// The eastern half only was raised for the 1777 snapshot (fig. 80).
export const jesusCollege: Builder = (kit, _it, ground, detail, year) => {
  for (const east of [false, true]) {
    const raised = year >= 1873 || east && year >= 1777, E = raised ? highEaves : lowEaves;
    const a = east ? split : -X, b = east ? (year >= 1600 ? 39.9 : X) : split;
    const box: Box = [a, north, b, 0], court: Box = east ? jesusEast : jesusWest;
    const rows = raised ? museum : cells;
    ring(kit, { box, court, eaves: E, rise: raised ? 3.65 : 3.12, skin, rows: [...basement, ...rows], inner: detail === 2 ? [] : rows,
      hide: !east || year >= 1600 ? 'r' : '',
      faces: { l: east ? [] : [...basement, ...rows], f: year >= 1640 ? [] : rows }, step: raised ? 3.85 : 4.44, cellar: false,
      paving: east ? 'earth' : 'paving', bands: raised ? [[4.65, 0.26, 0.16]] : [], quoins: 0.64, far: 5 }, ground, detail);
    if (!raised) corridor(facade(kit, 0, north, 0, -1), -(east ? X - 6.4 : -X + 6.4), detail);
  }

};

// The outer range is a single bar, not another pair of narrow courtyards.
// The inner half of its roof springs from the court rings.
export const eastRange: Builder = (kit, it, ground, detail, year) => {
  const reformed = it.id === 'natural-history', E = reformed ? highEaves - 0.8 : lowEaves - 0.7;
  const h = it.size[0] / 2, d = it.size[1], foot = footOf(ground, [-h, -d, h, 0]);
  const rows = reformed ? museum : cells;
  if (reformed) eastFront(kit, ground, detail);
  else {
    const f = facade(kit, 0, 0, 0, 1);
    front(f, -h, h, foot, E, rows, skin, detail, { n: 24, land: ground, cellar: false });
    kit.material = 'stone'; ledge(f, -h, h, E - 0.36, E, 0.32, detail);
  }
  for (const s of [-1, 1]) {
    const f = facade(kit, s * h, -d / 2, s, 0);
    front(f, -d / 2, d / 2, foot, E, rows, skin, detail, { n: 4, land: ground });
    kit.material = 'stone'; ledge(f, -d / 2, d / 2, E - 0.48, E, 0.32, detail);
  }
  // Inner faces are supplied by the two courts; close the short returns.
  const back = facade(kit, 0, -d, 0, -1);
  kit.material = 'white';
  const [left,right] = reformed && year < 2026 ? receptionReturn : [-40,-7];
  for (const [a, b] of [[-h, left], [right, 9], [42, h]]) back.panel(a, b, foot, E, 0);
  kit.material = 'tile';
  const ridge = E + (reformed ? 3.65 : 3.12);
  for (const s of [-1, 1]) {
    const v = -d / 2 + s * (d / 2 + 0.4);
    kit.quad(v3(-h - 0.4, E, v), v3(h + 0.4, E, v), v3(h - 7, ridge, -d / 2), v3(-h + 7, ridge, -d / 2), v3(0, 1, s));
    kit.tri(v3(s * (h + 0.4), E, 0.4), v3(s * (h + 0.4), E, -d - 0.4), v3(s * (h - 7), ridge, -d / 2), v3(s, 1, 0));
  }
};

// The 1732 engraving still shows the reception yard. Elsden's 1772
// survey and Lobo figs. 19–20 give a six-bay court, no central well.
export const receptionCourt: Builder = (kit, _it, ground, detail, year) => {
  const later = year >= 1777, E = later ? highEaves - 0.5 : lowEaves - 0.5;
  const court = reception;
  // Six bays on both axes. Preserve the measured difference in their widths.
  const box: Box = [-13.7, -53.15, 21.45, 0];
  const rows = later ? museum : cells;
  ringRoof(kit, box, court, E, later ? 3.65 : 3.12, skin, detail);
  const paving = highOf(ground, court, 1.5) + 0.045;
  kit.material = later ? 'lawn' : 'earth';
  kit.quad(v3(court[0], paving, court[1]), v3(court[2], paving, court[1]), v3(court[2], paving, court[3]), v3(court[0], paving, court[3]), v3(0, 1, 0));
  kit.material = 'white';
  facade(kit, -13.7, 0, -1, 0).panel(-53.15, 0, -4.5, E, 0);
  facade(kit, 0, -53.15, 0, -1).panel(-21.45, 13.7, -4.5, E, 0);
  for (const { f, half } of courtFaces(kit, court)) {
    if (later) {
      if (detail === 2) {
        kit.material = 'white';
        f.panel(-half, half, -1, E, 0);
        kit.material = 'dark';
        for (let k = 0; k < 6; k++) {
          const u = (k - 2.5) * half / 3;
          f.panel(u - half / 8, u + half / 8, 0.1, 4.25, 0.06);
        }
        continue;
      }
      // The former gallery is screened on the late photograph.
      const screen = year >= 2026;
      const a = half / 6, w = a * 0.76;
      const bays = Array.from({ length: 6 }, (_, j) => ({ u: (2 * j - 5) * a, half: w, y0: 0.08, spring: 3.32, rise: w }));
      kit.material = 'white';
      f.wall(-half, half, -1, 5.55, bays, detail ? 4 : 9, { depth: screen ? 0.32 : 0.48, reveal: 'stone', back: screen ? 'dark' : undefined });
      if (!screen) {
        kit.material = 'white'; f.panel(-half - 2.8, half + 2.8, -1, 5.6, -2.8);
        kit.material = 'paving'; f.block(-half - 2.8, half + 2.8, -0.5, paving + 0.08, -2.8, 0.08);
        kit.material = 'stone'; f.block(-half - 2.8, half + 2.8, 5.28, 5.55, -2.8, 0);
      }
      front(f, -half, half, 5.55, E, [window(5.98, 3.97, 0.92, { head: 'ledge', rail: !detail, bars: [3, 5] })], skin, detail, { n: 6, cellar: false });
      kit.material = 'stone';
      for (const o of bays) {
        f.surround(o, 0.18, 0.16, detail ? 4 : 8);
        if (!detail && screen) {
          kit.material = 'iron';
          for (let k = -4; k <= 4; k++) f.panel(o.u + k * w / 5 - 0.025, o.u + k * w / 5 + 0.025, 0.1, 3.32, -0.12);
          f.panel(o.u - w, o.u + w, 3.26, 3.34, -0.12);
          kit.material = 'stone';
        }
      }
      for (let j = 0; j <= 6; j++) {
        const u = -half + j * a * 2;
        pilaster(f, u, 0.27, 0.12, E - 0.45, 0.26, detail);
        const p = f.at(u, 0, -0.15);
        finial(kit, p.x, p.z, E, 2, detail);
      }
      ledge(f, -half, half, 5.35, 5.6, 0.28, detail);
    } else front(f, -half, half, -1, E, cells, skin, detail, { step: 4, cellar: false });
  }
  const f = facade(kit, 0, 0, 0, 1), foot = footOf(ground, box);
  const u = 0;
  front(f, -13.7, 13.7, foot, E, rows, skin, detail, { n: 7, cellar: false, hide: x => Math.abs(x - u) < 2.02 });
  portal(f, { u, half: 1.27, top: 3.6, rise: 0.62, beam: 4.93, y0: 0.42, gable: 'none', columns: 1 }, 'stone', detail);
  kit.material = 'stone';
  if (later) {
    const g = facade(kit, u, 0.09, 0, 1);
    front(g, -1.75, 1.75, 5.2, E, [window(5.6, 4, 0.94, { head: 'gable', rail: true })], skin, detail, { n: 1, cellar: false });
  } else {
    for (const x of [u - 2.3, u + 2.3]) f.block(x - 0.2, x + 0.2, 0.42, 4.36, 1.7, 2.1);
    kit.material = 'tile';
    kit.quad(f.at(u - 2.8, 4.4, 2.5), f.at(u + 2.8, 4.4, 2.5), f.at(u + 2.8, 5.45, 0), f.at(u - 2.8, 5.45, 0), v3(0, 1, 0.4));
  }
  kit.material = 'stone';
  ledge(f, -13.7, 13.7, E - 0.48, E, 0.32, detail);
  steps(f, u, 2.6, 0.42, ground, detail, { landing: later ? 1 : 2.4 });
};

// West of the church, Elsden 1772, coimbra-326. A narrow open yard
// between the sacristy and the cells, without the eastern arcade.
export const sacristyRange: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, x = w / 2;
  const box: Box = [-x, -d, x, 0], court = sacristy;
  ring(kit, { box, court, eaves: 8.52, rise: 2.48, skin, rows: cells,
    faces: { l: [...basement, ...cells], r: [], b: [] }, inner: detail === 2 ? [] : cells,
    step: 4.5, cellar: false, paving: 'paving', far: 3 }, ground, detail);
};
