import * as THREE from 'three';
import { facade, v3, type Box, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { group, plaque, STONE, thick, turned, UP, WHITE } from './pequenitosParts.ts';

/*
 * The side of Estremadura that looks to the ponds. Measured on the colour postcard delcampe-2054216732: its camera was solved from the raised wall, the two round towers, the zigzag spire and the group on
 * the arch, one to five pixels off; the heights it gives agree with the laser survey of 2024 within a decimetre (merlons 5.9 m, raised wall 7.6 m, pillar 5.2 m, the stair by the white wall). Between two
 * piers the painted map of the voyages in a dark frame, before it a white pillar with the five shields; to the east a low wall with an oriel, to the west a white wall with twin-columned windows.
 * Left open: the lettering of the map and of the two green boards; the seated figure on the card, of which the laser of 2024 has no return; the east end beyond u 9.7, where the card ends.
 */
type Tools = ReturnType<typeof group>;
type P2 = [number, number];
const near = (detail: Detail, a: number, b: number, c: number) => [a, b, c][detail];

/** A pointed opening: the two arcs from the springing to the tip, right to left. */
function lancet(half: number, spring: number, rise: number, n: number): P2[] {
  const c = (rise * rise - half * half) / (2 * half), R = half + c, a = Math.atan2(rise, c), arc = Array.from({ length: n + 1 }, (_, i): P2 => [-c + Math.cos(a * i / n) * R, spring + Math.sin(a * i / n) * R]);
  return [...arc, ...arc.slice(0, -1).reverse().map(([u, y]): P2 => [-u, y])];
}
/** A pointed window or doorway with a moulded frame `w` wide. */
export function pointed(f: Facade, u: number, half: number, y0: number, spring: number, rise: number, w: number, detail: Detail, trim = 'stone') {
  const { kit } = f, n = near(detail, 6, 3, 2), a = lancet(half, spring, rise, n), b = lancet(half + w, spring, rise + w * 1.5, n), A: P2[] = [[half, y0], ...a, [-half, y0]], B: P2[] = [[half + w, y0], ...b, [-half - w, y0]], p = (q: P2, d: number) => f.at(u + q[0], q[1], d);
  kit.material = 'dark'; kit.fan(A.map(q => p(q, 0.012)), f.out); if (detail === 2) return; kit.material = trim;
  for (let i = 0; i + 1 < A.length; i++) {
    const mid = (q: P2, r: P2) => f.at((q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - spring, 0).sub(f.at(0, 0, 0)).add(v3(0, 0.001, 0));
    kit.quad(p(A[i], 0.06), p(A[i + 1], 0.06), p(B[i + 1], 0.06), p(B[i], 0.06), f.out); kit.quad(p(B[i], 0), p(B[i + 1], 0), p(B[i + 1], 0.06), p(B[i], 0.06), mid(B[i], B[i + 1])); kit.quad(p(A[i], 0.012), p(A[i + 1], 0.012), p(A[i + 1], 0.06), p(A[i], 0.06), mid(A[i], A[i + 1]).negate());
  }
}
/** A flat figure of any outline on a face. */
function patch(f: Facade, ring: readonly P2[], d: number) {
  for (const t of THREE.ShapeUtils.triangulateShape(ring.map(([u, y]) => new THREE.Vector2(u, y)), [])) { const [a, b, c] = t.map(i => f.at(ring[i][0], ring[i][1], d)); f.kit.tri(a, b, c, f.out); }
}

// The map, traced on the postcard squared up: 200 units to a metre, from the upper left corner.
const LAND: readonly (readonly P2[])[] = [
  [[40, 330], [60, 290], [58, 240], [72, 205], [120, 190], [240, 195], [335, 205], [345, 245], [332, 290], [360, 330], [395, 348], [415, 365], [440, 340], [500, 330], [520, 350], [470, 375], [435, 395], [410, 430], [370, 445], [300, 450], [290, 480], [255, 470], [262, 500], [350, 515], [395, 545], [385, 552], [330, 522], [270, 512], [235, 495], [215, 455], [190, 420], [180, 380], [165, 310], [130, 265], [100, 258]],
  [[215, 115], [250, 122], [238, 165], [205, 155]], [[285, 98], [400, 122], [425, 178], [455, 215], [440, 262], [410, 235], [395, 195], [340, 170], [280, 155]], [[515, 103], [635, 99], [650, 140], [635, 195], [590, 225], [560, 282], [540, 290], [520, 220]],
  [[365, 550], [420, 545], [520, 565], [560, 600], [580, 630], [555, 685], [520, 715], [495, 750], [470, 790], [440, 850], [415, 845], [430, 760], [415, 690], [380, 640], [385, 600]],
  [[632, 540], [635, 510], [660, 470], [700, 455], [770, 470], [858, 475], [880, 505], [905, 547], [950, 545], [900, 620], [880, 680], [845, 760], [815, 790], [795, 780], [765, 700], [770, 650], [745, 610], [705, 580], [650, 565]],
  [[660, 425], [662, 392], [705, 385], [720, 360], [765, 343], [790, 300], [830, 285], [850, 235], [930, 225], [1000, 230], [1070, 195], [1150, 165], [1200, 180], [1250, 210], [1330, 200], [1400, 205], [1435, 235], [1420, 270], [1365, 310], [1290, 330], [1278, 370], [1280, 410], [1250, 440], [1215, 480], [1160, 500], [1095, 500], [1060, 540], [1035, 560], [1018, 512], [990, 498], [955, 528], [905, 540], [870, 473], [900, 440], [865, 418], [800, 412], [795, 378], [760, 388], [715, 415], [680, 430]],
  [[762, 298], [780, 240], [815, 198], [845, 200], [850, 213], [815, 240], [798, 290]], [[685, 320], [705, 303], [722, 345], [690, 350]], [[625, 235], [660, 233], [670, 255], [635, 268]], [[935, 650], [950, 655], [938, 715], [925, 700]], [[1120, 590], [1180, 560], [1240, 540], [1250, 590], [1190, 628], [1140, 620]],
  [[1130, 705], [1195, 645], [1260, 655], [1300, 642], [1335, 690], [1325, 740], [1270, 782], [1230, 757], [1150, 762]], [[1362, 372], [1383, 330], [1392, 300], [1400, 318], [1385, 360]],
];
const LUSO: readonly (readonly P2[])[] = [
  [[395, 600], [425, 570], [520, 565], [560, 600], [580, 630], [555, 685], [520, 715], [495, 740], [465, 700], [460, 660], [440, 625]], [[752, 618], [820, 625], [815, 685], [762, 685]], [[820, 685], [835, 665], [895, 655], [888, 690], [850, 755], [838, 740], [845, 700]], [[655, 425], [655, 390], [685, 384], [685, 420]], [[92, 93], [157, 93], [157, 160], [92, 160]], [[534, 741], [600, 741], [600, 810], [534, 810]],
];
const ROUTES: readonly (readonly P2[])[] = [
  [[668, 420], [638, 480], [636, 560], [605, 600], [605, 655], [660, 720], [740, 752], [780, 757], [812, 800], [855, 775], [905, 690], [908, 640], [1030, 568], [1095, 500]], [[1030, 568], [1085, 580], [1130, 630], [1195, 635]], [[605, 655], [530, 705], [470, 810], [430, 855], [395, 800], [370, 735], [298, 655], [200, 685], [90, 625], [2, 567]], [[2, 417], [110, 430], [215, 460]], [[200, 685], [255, 632], [370, 602]], [[655, 410], [565, 412], [440, 420]], [[590, 410], [555, 300], [590, 225]],
  [[665, 390], [672, 240], [705, 127], [885, 84], [1010, 100], [1260, 110], [1400, 165], [1438, 220], [1380, 310], [1360, 370], [1290, 415]],
];

/** The painted map in its frame, and the pillar with the five shields before it. */
function voyages(kit: MeshKit, detail: Detail, foot: number, N: (v: number) => Facade) {
  const back = N(-6.7), f = N(-7.05); kit.material = 'wine'; back.block(-5.39, 2.46, foot, 4.8, -0.48, 0); kit.material = 'white'; f.block(-5.22, 2.06, 0.12, 4.53, -0.36, 0); kit.material = 'azulejo'; f.panel(-5.2, 2.04, 0.14, 4.51, 0.008);
  const at = ([x, y]: P2): P2 => [-5.24 + x / 200, 4.56 - y / 200], on = (r: readonly P2[]) => r.map(at); kit.material = 'concrete'; for (const r of detail === 2 ? LAND.filter(q => q.length > 10) : LAND) patch(f, on(r), 0.016); kit.material = 'doorGreen'; for (const r of detail === 2 ? LUSO.slice(0, 1) : LUSO) patch(f, on(r), 0.022);
  if (!detail) for (const r of ROUTES) for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [at(r[i]), at(r[i + 1])]; kit.beam(f.at(a[0], a[1], 0.02), f.at(b[0], b[1], 0.02), 0.026, 0.014, f.out); }
  if (detail < 2) for (const [x, y] of [[118, 732], [935, 778]]) patch(f, on(Array.from({ length: 16 }, (_, i): P2 => { const r = i % 2 ? 17 : i % 4 ? 36 : 52, a = i / 8 * Math.PI; return [x + Math.sin(a) * r, y + Math.cos(a) * r]; })), 0.022); // the roses of the winds
  const p = N(-7.78), o = -5.33, e = (y: number, h: number, d0: number, d1: number) => [[-h, d0], [h, d0], [h, d1], [-h, d1]].map(([u, d]) => p.at(o + u, y, d)); kit.material = 'white'; kit.loft(e(foot, 0.27, -0.56, -0.03), e(4.3, 0.3, -0.62, 0), [false, false]); kit.loft(e(4.3, 0.3, -0.62, 0), e(5.2, 0.3, -0.62, 0), [false, true]);
  kit.material = 'concrete'; plaque(p, o - 0.14, 4.28, 5.22, 0.68, -0.03, 0.05, detail); if (detail === 2) return;
  for (const [u, y] of [[0, 5.06], [0, 4.79], [0, 4.52], [-0.21, 4.79], [0.21, 4.79]]) { kit.material = 'white'; p.block(o - 0.14 + u - 0.09, o - 0.14 + u + 0.09, y - 0.115, y + 0.115, 0.05, 0.075); if (!detail) { kit.material = 'dark'; for (const [a, b] of [[0, 0], [-0.045, 0.06], [0.045, 0.06], [-0.045, -0.06], [0.045, -0.06]]) p.panel(o - 0.14 + u + a - 0.016, o - 0.14 + u + a + 0.016, y + b - 0.02, y + b + 0.02, 0.078); } }
}

/** The white wall to the west: windows between paired columns, a small framed one, stepped merlons, and a stair that climbs along it. */
function whiteWall(kit: MeshKit, detail: Detail, foot: number, g: Tools, f: Facade) {
  g.block([-10.9, -4.6, -4.4, -2.7], 4.25, WHITE, {}, 'gravel'); const n = near(detail, 12, 6, 4);
  for (const s of [5.56, 7.33, 9.1]) {
    const o = { u: s, half: 0.29, y0: 2.47, spring: 3.3, rise: 0.33 }; kit.material = 'dark'; f.fill(o, 0.012, n); if (detail === 2) continue;
    kit.material = 'stone'; f.surround({ ...o, y0: 3.3 }, 0.12, 0.08, n, false); f.block(s - 0.6, s + 0.6, 2.38, 2.47, 0, 0.16); for (const q of [-1, 1]) { f.block(s + q * 0.43 - 0.15, s + q * 0.43 + 0.15, 3.22, 3.32, 0, 0.13); for (const u of [0.35, 0.5]) { const p = f.at(s + q * u, 0, 0.07); turned(kit, p.x, p.z, [[0.06, 2.47], [0.06, 2.53], [0.042, 2.57], [0.038, 3.1], [0.065, 3.22]], near(detail, 8, 5, 4)); } }
  }
  if (detail < 2) { kit.material = 'stone'; for (const [a, b, y0, y1] of [[6.14, 6.27, 0.71, 1.38], [6.63, 6.76, 0.71, 1.38], [6.27, 6.63, 0.71, 0.86]]) f.block(a, b, y0, y1, 0, 0.05); const arch: P2[] = [[6.14, 1.38], [6.76, 1.38], [6.72, 1.46], [6.56, 1.5], [6.45, 1.58], [6.34, 1.5], [6.18, 1.46]]; patch(f, arch, 0.05); } kit.material = 'dark'; f.panel(6.27, 6.63, 0.86, 1.38, 0.012);
  kit.material = 'stone'; for (let i = 0; i < 7; i++) { const s = 5.09 + i * 0.925, steps = [[0.31, 4.55], [0.21, 4.85], [0.11, 5.2]]; if (detail === 2) { thick(f, s - 0.2, s + 0.2, 4.24, 5, -0.3, 0); continue; } steps.forEach(([w, y], k) => thick(f, s - w, s + w, k ? steps[k - 1][1] - 0.01 : 4.24, y, -0.3, 0)); }
  // the stair: laser 0.6 m at u -7, 1.4 at -8.5, 2.05 from -10.2 on
  const m = near(detail, 12, 6, 3), from = 6.5, to = 10.2, high = 2.05; for (let i = 0; i <= m; i++) { const a = from + (to - from) * i / (m + 1), b = i === m ? 10.6 : from + (to - from) * (i + 1) / (m + 1), y = high * (i + 1) / (m + 1); kit.material = 'stone'; kit.quad(f.at(a, y, 0), f.at(b, y, 0), f.at(b, y, 1.1), f.at(a, y, 1.1), UP); kit.quad(f.at(a, y - high / (m + 1), 0), f.at(a, y, 0), f.at(a, y, 1.1), f.at(a, y - high / (m + 1), 1.1), f.at(-1, 0, 0).sub(f.at(0, 0, 0))); kit.material = 'white'; f.panel(a, b, foot, y, 1.1); if (i === m) kit.quad(f.at(b, foot, 0), f.at(b, y, 0), f.at(b, y, 1.1), f.at(b, foot, 1.1), f.at(1, 0, 0).sub(f.at(0, 0, 0))); }
  if (detail < 2) { kit.material = 'iron'; const q = (s: number, h: number) => f.at(s, Math.min(high, Math.max(0.1, (s - from) / (to - from) * high + 0.14)) + h, 1.06), P = [from, to - 0.2, 10.55]; for (let i = 0; i < 2; i++) kit.beam(q(P[i], 0.72), q(P[i + 1], 0.72), 0.045, 0.045, f.out); const k = detail ? 9 : 28; for (let i = 0; i <= k; i++) { const s = from + (10.55 - from) * i / k; kit.beam(q(s, 0), q(s, 0.72), 0.02, 0.02, f.out); } }
}

/** The whole side to the ponds; `foot` is the foot of the walls. */
export function pondFront(kit: MeshKit, detail: Detail, foot: number, g: Tools, u0: number, v1: number) {
  /** A face to the north on the line `v`; on it the distance runs to the west: u of the park with its sign turned. */
  const N = (v: number) => facade(kit, -u0, v - v1, 0, -1), stones = (v: number, y0: number, y1: number, d: number, at: readonly P2[]) => { kit.material = 'stoneOld'; for (const [a, b] of at) thick(N(v), -a, -b, y0 - 0.02, y1, -d, 0); };
  // two terraces behind one parapet, the raised wall over its middle
  g.block([1.8, -6.2, 8, -3.3], 4.35, STONE, {}); g.block([-4.6, -6.2, 1.8, -3.3], 4.85, STONE, {}); for (const [a, b] of [[8, 1.8], [1.8, -4.6]]) { kit.material = 'stoneOld'; thick(facade(kit, -u0, -3.3 - v1, 0, 1), b, a, a > 5 ? 4.3 : 4.8, 4.95, -0.3, 0); }
  // the parapet stands a little before the raised wall and ends on it (the card; laser 5.9 m at u 3.7, v -6.3)
  for (const [a, b] of [[6.45, 3.68], [-0.48, -3.35]]) { kit.material = 'stoneOld'; thick(N(-6.4), -a, -b, foot, 5.35, -0.5, 0); } if (detail < 2) stones(-6.4, 5.35, 5.9, 0.34, [[5.18, 4.63], [4.3, 3.68], [-0.48, -0.99], [-1.34, -1.94], [-2.37, -2.91]]); g.merlons([-4.6, -6.2, 8, -3.3], 4.95, 0.45, 's', 'stoneOld');
  g.block([-1, -6.2, 4.3, -5.2], 7.15, STONE, {}, 'stoneOld', 1.8, 4.3); if (detail < 2) stones(-6.2, 7.15, 7.6, 0.6, [[4.3, 3.72], [3.32, 2.75], [2.37, 1.84], [1.43, 0.89], [0.49, -0.1], [-0.45, -1]]);
  if (detail < 2) pointed(N(-6.4), 2.62, 0.3, 0.05, 3.02, 0.46, 0.07, detail);
  // the piers with their boards
  for (const [box, M] of [[[6.4, -6.7, 7.77, -5.3], [[7.77, 7.23], [6.99, 6.4]]], [[-4.81, -6.4, -3.29, -4.9], [[-3.29, -3.83], [-4.14, -4.81]]]] as const) {
    const [a, v, b] = box, f = N(v); g.block([...box] as Box, 5.43, STONE); if (detail < 2) { stones(v, 5.43, 5.9, 0.4, M as unknown as P2[]); g.merlons([a, v + 0.3, b, box[3]], 5.43, 0.45, 'sew', 'stoneOld'); }
    kit.material = 'stoneOld'; f.block(-b - 0.005, -a + 0.005, foot, 1.75, 0, 0.03); kit.material = 'pitch'; f.block(-b + 0.05, -a - 0.05, 1.8, 4.35, 0, 0.04);
    if (!detail) { kit.material = 'doorGreen'; for (let i = 0; i < 11; i++) { const y = 4.12 - i * 0.2; f.panel(-b + 0.1, -b + 0.42, y - 0.014, y + 0.014, 0.043); f.panel(-b + 0.5, -a - 0.18 - (i * 7 % 4) * 0.06, y - 0.01, y + 0.01, 0.043); } } // the lines of the lists, without their words
  }
  voyages(kit, detail, foot, N); whiteWall(kit, detail, foot, g, N(-4.6));
  // the low wall to the east: a lower course, a narrow door, an oriel on three corbels
  const E = N(-6.6); g.block([7.9, -6.6, 15.3, -5.5], 4.5, STONE, {}, 'stoneOld', 2.4); if (detail < 2) stones(-6.6, 4.5, 4.95, 0.34, Array.from({ length: 8 }, (_, i): P2 => [8.45 + i * 0.905, 7.94 + i * 0.905])); g.merlons([7.9, -6.6, 15.3, -5.5], 4.5, 0.45, 's', 'stoneOld');
  kit.material = 'stoneOld'; E.block(-15.2, -7.9, foot, 2.08, 0, 0.08); pointed(N(-6.68), -8.23, 0.17, 0.05, 1.42, 0.2, 0.05, detail); pointed(E, -9.2, 0.27, 3.2, 3.72, 0.42, 0.06, detail);
  if (detail < 2) { kit.material = 'stoneOld'; E.block(-9.72, -8.68, 2.8, 2.86, 0, 0.36, true, true); kit.material = 'stone'; E.block(-9.72, -8.68, 2.86, 3.18, 0, 0.32, true, false); kit.material = 'stoneOld'; for (const u of [8.79, 9.2, 9.61]) { E.block(-u - 0.13, -u + 0.13, 2.46, 2.8, 0, 0.3, false, true); E.block(-u - 0.13, -u + 0.13, 2.11, 2.46, 0, 0.17, false, true); } }
}
