import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { bent } from './portaFerreaFrame.ts';
import { pedroAxis, pedroBase, pedroGrow, pedroStep, pedroUp } from './portalSites.ts';
import {
  PLAIN, facade, finial, footOf, front, ledge, pilaster, portal, scroll, shaped, steps, v3, window, wing,
  type Box, type Detail, type Facade, type Ground, type MeshKit, type Row,
} from './modernParts.ts';

// Coordinates in the Paço frame. The two sides have different room divisions.
// SIPA DES.00041345, 358, 359, 40843 and the detail of the moved door, 41306.
const range: Box = [32.4, -77.4, 45.9, 2.6];
const corner: Box = [32.4, -114, 47.4, -87.6];
const top = 11.9;
const high = window(7.5, 2.72, .68, { bars: [4, 5], rail: true, head: 'ledge' });

/** A pilaster that keeps its sides at middle distance: these stand at open corners. */
function post(f: Facade, u: number, w: number, y0: number, y1: number, d: number, detail: Detail) {
  if (detail === 1) f.block(u - w, u + w, y0, y1, 0, d); else pilaster(f, u, w, y0, y1, d, detail);
}
function bands(f: Facade, a: number, b: number, h: number, detail: Detail) {
  if (detail === 2) return;
  f.kit.material = 'stone';
  ledge(f, a, b, 7.25, 7.48, .23, detail);
  ledge(f, a, b, h - .37, h, .28, detail);
}

function streetSide(kit: MeshKit, land: Ground, detail: Detail, year: number) {
  // Looking west, u increases uphill. The old service lights do not line
  // up with the windows above (alta-32, Chiado 808). No automatic cellars.
  const f = facade(kit, 45.9, 0, 1, 0), low = footOf(land, range), late = year >= 1943;
  const lower = window(1.05, late ? 1.16 : .55, late ? .61 : .39, {
    bars: [2, 2], only: i => late || [0, 2, 4, 5, 7, 9].includes(i),
  });
  const rows = [
    window(-4.9, 1, .56, { minor: true, only: i => i < 3 }),
    window(-2.05, 1.1, .58, { only: i => i < 4 }),
    lower, window(3.9, 1.9, late ? .63 : .55, { bars: [3, 4] }),
    window(8.17, 1.85, .62, { bars: [3, 4], head: late ? 'ledge' : undefined }),
  ];
  front(f, -2.6, 70.7, low, top, rows, PLAIN, detail, { n: 10, land, cellar: false, far: 2 });
  // The small pedimented door survived the transfer of the sculpted portal.
  const end = late ? [window(5.25, 1, .46), rows[4]] : [rows[4]];
  front(f, 70.7, 77.4, low, top, end, PLAIN, detail, { n: 1, cellar: false });
  if (detail === 2) return;
  kit.material = 'stone';
  ledge(f, -2.6, 77.4, top - .38, top, .26, detail);
  if (late) {
    ledge(f, -2.6, 77.4, 7.25, 7.48, .2, detail);
    for (const u of [-2, 70.7, 76.9]) post(f, u, .4, land(46.1, -u) - .3, top - .32, .16, detail);
  }
  if (year >= 1860) {
    portal(f, { u: 74, half: .92, top: 3.1, beam: 3.7, columns: 0 }, 'stone', detail);
    kit.material = 'stone';
    steps(f, 74, 1.3, 0, land, detail, { landing: .42 });
  }
  const door = land(46.35, -30.4);
  if (door < -2.65) portal(f, { u: 30.4, half: .78, y0: door, top: door + 2.24, beam: door + 2.65, columns: 0, gable: 'none' }, 'stone', detail);
}

function courtSide(kit: MeshKit, land: Ground, yard: Ground, detail: Detail, year: number) {
  const f = facade(kit, 32.4, 0, -1, 0), low = footOf(land, range);
  const moved = year >= 1860, first = -77.4, last = 2.6;
  // DES.00041359: 12 + 2 + 11 balcony doors. The portal takes two bays below.
  // On the ground floor five of the other bays are entrances.
  const doors = [0, 5, 10, 15, 20], pitch = (last - first) / 25;
  const clear = (i: number) => !moved || (i !== 12 && i !== 13);
  const rows = [
    window(.43, 1.82, .62, { bars: [4, 4], only: i => clear(i) && !doors.includes(i) }),
    window(3.88, 2.14, .64, { bars: [4, 5], only: clear }), high,
  ];
  front(f, first, last, low, top, rows, PLAIN, detail, { n: 25, cellar: false, far: 3 });
  bands(f, first, last, top, detail);
  if (detail === 2) return;
  for (const i of doors) {
    const u = first + (i + .5) * pitch;
    portal(f, { u, y0: yard(32, u) + .1, half: .73, top: 2.28, beam: 2.8, columns: 0, gable: 'none' }, 'stone', detail);
  }
  if (!moved) return;
  kit.material = 'stone';
  steps(f, pedroAxis, 3.05, pedroBase, yard, detail, { landing: .9, rise: .15 });
  bent(f, { u: (v) => pedroAxis + (v - pedroAxis) * pedroGrow, y: pedroUp, d: (v) => v * 1.1 }, (g) => pedroDoor(g, detail));
}

/** The portal of the college, moved to the court. It grows on its place, see pedroGrow. */
function pedroDoor(f: Facade, detail: Detail) {
  const { kit } = f, u = pedroAxis, y = pedroBase;
  // DES.00041306. Four panels per leaf. The flanking figures stand on
  // separate plinths in front of the jambs. Two seated figures above.
  const step = pedroStep, h = y + 7 * step;
  const at = (t: number) => y + step * t;
  const lintel = at(3.75), cornice = at(4.79);
  portal(f, { u, y0: y, half: .92, top: lintel, beam: at(4.35), columns: 0, out: .28, gable: 'none' }, 'stone', detail);
  kit.material = 'stone';
  f.block(u - 2.06, u + 2.06, at(4.07), at(4.62), 0, .54);
  ledge(f, u - 2.22, u + 2.22, at(4.61), cornice, .74, detail);
  shaped(f, u, [...scroll(1.7, .74, cornice, at(5.62), 5), [.74, at(6.39)], [.44, at(6.52)], [.14, h]], 0, .36);
  for (const s of [-1, 1]) {
    const a = u + s * 1.55, b = u + s * .66;
    f.block(a - .42, a + .42, y, at(4.1), 0, .32);
    f.block(a - .39, a + .39, y, at(1.2), .32, .61);
    f.block(a - .47, a + .47, at(1.17), at(1.33), .32, .74);
    if (detail) {
      f.block(a - .226, a + .226, at(1.33), at(3.84), .32, .721);
      shaped(f, u + s * 1.57, [[.29, cornice], [.186, at(5.96)], [.093, at(6.26)]], 0, .53);
      continue;
    }
    post(f, b, .115, cornice, at(6.34), .5, detail);
    f.block(b - .42, b + .42, at(6.29), at(6.43), 0, .62);
  }
  kit.material = 'stoneOld';
  shaped(f, u, [[.22, at(4.82)], [.49, at(5.05)], [.49, at(6.15)], [.2, at(6.32)]], .35, .43);
  kit.material = 'stone';
  shaped(f, u, [[.15, at(4.96)], [.39, at(5.15)], [.39, at(6.09)], [.14, at(6.2)]], .43, .48);
  if (detail) shaped(f, u, [[.11, at(6)], [.34, at(6.6)], [.2, h]], .38, .69);
  if (!detail) {
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
      const x = u + s * .459, k = (lintel - y) / 4, base = y + j * k;
      kit.material = 'door';
      f.block(x - .37, x + .37, base + .091, base + k - .091, .06, .122);
      kit.material = 'timber';
      f.panel(x - .31, x + .31, base + .149, base + k - .149, .124);
      f.block(x - .234, x + .234, base + .206, base + k - .206, .124, .162);
      kit.material = 'iron';
      for (let i = -3; i <= 3; i++) {
        const nail = x + .108 * i;
        f.panel(nail - .015, nail + .015, base + .107, base + .138, .131);
      }
    }
    kit.material = 'iron';
    for (const s of [-1, 1]) f.block(u + s * .12 - .034, u + s * .12 + .034, y + 1.04, y + 1.27, .13, .184);
    kit.material = 'stone';
    for (let i = -7; i <= 7; i++) f.block(u + i * .268 - .075, u + i * .268 + .075, at(4.47), at(4.61), .54, .665);
  }
}

export function pavilion(kit: MeshKit, land: Ground, detail: Detail) {
  const low = footOf(land, corner), h = 12.5;
  wing(kit, { box: corner, eaves: h, rise: 0, roof: 'none', hide: 'rl', cellar: false,
    faces: { b: [window(.9, 1.55), window(4.05, 1.85), high] }, step: 4.2 }, land, detail);
  // The laser of 2024 shows two roofs side by side with a valley between them, the one towards the street a little higher.
  kit.material = 'tile';
  for (const [x0, r, x1, a, y, b, end] of [[31.95, 37.1, 39.75, h, 15.4, 14.05, -104.5], [38.75, 42.8, 47.85, 13.44, 15.9, h, -114.45]]) {
    const z = [end, end + 4.2, -91.4, -87.15], q = (x: number, t: number, i: number) => v3(x, t, z[i]);
    kit.quad(q(x0, a, 0), q(r, y, 1), q(r, y, 2), q(x0, a, 3), v3(-1, 2, 0));
    kit.quad(q(x1, b, 0), q(r, y, 1), q(r, y, 2), q(x1, b, 3), v3(1, 2, 0));
    for (const [i, j, s] of [[0, 1, -1], [3, 2, 1]]) { kit.tri(q(x0, a, i), q(r, y, j), q(x1, b, i), v3(0, 2, s)); }
  }
  // The foot of that valley, down to the lower roof that meets it from the west, and the bit of wall under its north end.
  kit.quad(v3(38.75, 11.9, -114.45), v3(38.75, 13.44, -114.45), v3(38.75, 13.44, -103.5), v3(38.75, 11.9, -103.5), v3(-1, 0, 0));
  kit.tri(v3(38.75, h, -114.45), v3(38.75, 13.44, -114.45), v3(47.85, h, -114.45), v3(0, 0, -1));
  // Over the head of its walls, where the lower roof of the range beside it comes in.
  kit.quad(v3(32.4, h - .02, -114), v3(39.75, h - .02, -114), v3(39.75, h - .02, -112.8), v3(32.4, h - .02, -112.8), v3(0, 1, 0));
  // A single bay under each spire frames the four middle bays.
  const street = facade(kit, 47.4, 0, 1, 0), yard = facade(kit, 32.4, 0, -1, 0);
  const rows = [window(.85, 1.53, .62, { bars: [3, 3] }), window(4.08, 1.8, .68), { ...high, t: 10.48 }];
  for (const [a, b, n] of detail === 2 ? [[87.6, 114, 6]] : [[87.6, 93, 1], [93, 108.6, 4], [108.6, 114, 1]]) {
    front(street, a, b, low, h, rows, PLAIN, detail, { n, far: 2, cellar: false });
  }
  bands(street, 87.6, 114, h, detail);
  front(yard, -114, -100.4, low, h, [], PLAIN, detail, { cellar: false });
  front(yard, -100.4, -87.6, low, h, [window(1, .46, .65), rows[1], high], PLAIN, detail, { n: 4, far: 2, cellar: false });
  bands(yard, -100.4, -87.6, h, detail);
  kit.material = 'stone';
  for (const u of [88.1, 93, 108.6, 113.5]) post(street, u, .43, -.4, h - .36, .18, detail);
  for (const z of [-109.4, -90.2]) {
    kit.material = 'white'; kit.box(42.9, z, 12.6, 14, 2.4, 2.4, [false, false]);
    if (detail < 2) { kit.material = 'stone'; turned(kit, 42.9, z, [[3.35, 13.75], [3.7, 14]], 4, Math.PI / 4); }
    kit.material = 'tile'; turned(kit, 42.9, z, [[3.7, 14], [0, 18.6]], 4, Math.PI / 4);
    if (detail < 2) { kit.material = 'stone'; finial(kit, 42.9, z, 18.2, 1.6, detail); }
  }
}

export function lawRange(kit: MeshKit, land: Ground, yard: Ground, detail: Detail, year: number) {
  wing(kit, { box: range, eaves: top, rise: 2.85, roof: 'none', hide: 'lr', cellar: false,
    faces: { f: [window(8.2, 1.82, .62, { head: 'ledge' })] }, step: 7 }, land, detail);
  streetSide(kit, land, detail, year);
  courtSide(kit, land, yard, detail, year);
  // The ridge continues across the gate. There is only one hip, at
  // the river end. Match the gate roof exactly at the shared edge.
  kit.material = 'tile';
  steepRoof(kit, 31.95, -77.4, 46.35, 3.05, top, 14.75, 'z', [0, 7.2]);
  kit.material = 'white';
  kit.tri(v3(32.4, top, -77.4), v3(45.9, top, -77.4), v3(39.15, 14.75, -77.4), v3(0, 0, -1));
  if (!detail) {
    kit.material = 'stone';
    kit.quad(v3(31.95, top, -77.4), v3(46.35, top, -77.4), v3(46.35, top, 3.05), v3(31.95, top, 3.05), v3(0, -1, 0));
  }
}
/** Both parts in the straight frame, as the measured fronts have them. */
export function saoPedro(kit: MeshKit, land: Ground, yard: Ground, detail: Detail, year: number) {
  lawRange(kit, land, yard, detail, year);
  pavilion(kit, land, detail);
}
