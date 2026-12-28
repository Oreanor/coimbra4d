import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { capitals } from './memorialLetters.ts';

const up = v3(0, 1, 0), half = 2.9;
type Point = (x: number, y: number, radius: number) => V3;
type Section = [height: number, width: number, depth: number, centre?: number];

// One mason's frame per face. The four figures and their projecting consoles
// face along and across the avenue. The origin of the building is the front step.
function face(side: number): Point {
  const c = [1, 0, -1, 0][side], s = [0, 1, 0, -1][side];
  return (x, y, r) => v3(c * x + s * r, y, c * r - s * x - half);
}

function carving(kit: MeshKit, p: Point) {
  const out = p(0, 0, 1).sub(p(0, 0, 0));
  const block = (x: number, r: number, a: number, b: number, w: number, d: number) => {
    const m = p(x, 0, r);
    kit.box(m.x, m.z, a, b, out.z ? w : d, out.z ? d : w);
  };
  // Horizontal oval or square sections of the same piece of stone.
  function shape(x: number, r: number, n: number, layers: Section[]) {
    let last: V3[] = [];
    for (const [j, [h, w, d, shift = 0]] of layers.entries()) {
      const row = Array.from({ length: n }, (_, i) => {
        const a = (i + 0.5) * 2 * Math.PI / n, k = n === 4 ? Math.SQRT2 : 1;
        return p(x + k * w * Math.cos(a), h, r + shift + k * d * Math.sin(a));
      });
      if (j) kit.loft(last, row, [j === 1, j === layers.length - 1]);
      last = row;
    }
  }
  return { out, shape, block };
}

// Boots on a projecting stone, puttees, a belted greatcoat and a roll across
// the knapsack. Height levels follow the survey and the unveiling photograph.
function sentry(kit: MeshKit, p: Point, detail: Detail) {
  const { out, shape, block } = carving(kit, p);
  if (detail === 2) {
    block(0, 1.04, 2.4, 4.91, 0.46, 0.56);
    block(0, 1.2, 4.91, 5.46, 0.27, 0.29);
    return;
  }
  const fine = detail === 0;
  for (const k of [-1, 1]) {
    const x = k * 0.185;
    if (fine) {
      shape(x, 1.28, 8, [[2.55, .17, .33], [2.64, .18, .34], [2.71, .17, .28, -.04], [2.78, .135, .15, -.12]]);
      shape(x, 1.17, 8, [[2.66, .138, .158], [2.91, .126, .15], [3.18, .165, .195], [3.39, .16, .19]]);
      for (let j = 0; j < 3; j++) {
        const h = 2.95 + j * .089;
        shape(x, 1.17, 8, [[h, .146 + j * .012, .172 + j * .014], [h + .07, .15 + j * .012, .18 + j * .014]]);
      }
    } else block(x, 1.17, 2.48, 3.32, .15, .235);
  }
  shape(0, 1.14, fine ? 12 : 6, [[3.15, .49, .43], [3.27, .49, .43], [4.08, .355, .332], [4.68, .47, .37], [4.8, .364, .311], [4.86, .235, .24]]);
  shape(0, 1.14, fine ? 10 : 6, [[4.77, .188, .21], [4.96, .163, .191, .027],
    [5.06, .20, .217, .045], [5.32, .20, .224, .018]]);
  // The wide, almost flat steel helmet and its shallow crown.
  shape(0, 1.16, fine ? 16 : 8, [[5.227, .304, .344], [5.265, .314, .351],
    [5.305, .233, .26], [5.43, .168, .18], [5.47, .079, .091]]);

  // The stock rests between the boots. Both bent arms meet it at the chest.
  for (const k of [-1, 1]) {
    const shoulder = p(k * .367, 4.655, 1.17), elbow = p(k * .444, 4.058, 1.39);
    const hand = p(k * .067, 4.31 + k * .086, 1.707);
    if (!fine) {
      kit.beam(shoulder, elbow, .253, .328, out, [true, true]);
      kit.beam(elbow, hand, .219, .219, up, [true, true]);
      continue;
    }
    // The top of the sleeve rounds into the sloping shoulder. A second
    // set of sections, perpendicular to the forearm, widens at the cuff.
    const sleeve = (x: number, y: number, z: number, w: number, d: number) =>
      Array.from({ length: 10 }, (_, i) => p(k*x + w*Math.cos(i*Math.PI/5), y, z + d*Math.sin(i*Math.PI/5)));
    const arm = [
      sleeve(.443, 3.937, 1.393, .091, .099), sleeve(.446, 4.045, 1.394, .15, .161),
      sleeve(.427, 4.164, 1.322, .158, .185), sleeve(.419, 4.302, 1.263, .141, .159),
      sleeve(.403, 4.603, 1.162, .154, .211), sleeve(.367, 4.724, 1.149, .134, .164),
      sleeve(.31, 4.788, 1.137, .092, .105),
    ];
    for (let j = 1; j < arm.length; j++) kit.loft(arm[j-1], arm[j], [j === 1, j === arm.length-1]);
    const axis = hand.clone().sub(elbow).normalize();
    const u = axis.clone().cross(up).normalize(), v = u.clone().cross(axis);
    const band = (t: number, radius: number) => Array.from({ length: 8 }, (_, j) =>
      elbow.clone().lerp(hand, t).addScaledVector(u, radius*Math.cos(j*Math.PI/4)).addScaledVector(v, radius*Math.sin(j*Math.PI/4)));
    const bands = [band(-.04,.132), band(.18,.154), band(.41,.125), band(.56,.121), band(.57,.14),
      band(.77,.137), band(.78,.089), band(.96,.078)];
    for (let j = 1; j < bands.length; j++) kit.loft(bands[j-1], bands[j], [j === 1, j === bands.length-1]);
  }
  block(0, 1.689, 2.57, 4.2, .058, .091);
  block(0, 1.693, 4.2, 5.167, .036, .041);
  if (!fine) return;
  block(0, 1.691, 5.11, 5.17, .052, .059);
  block(0, 1.68, 3.65, 3.86, .081, .101);
  shape(0, 1.14, 12, [[4.006, .399, .378], [4.144, .40, .385]]);
  // Collar, straps, ammunition pouches, cuffs, hands and the folds below the belt.
  for (const k of [-1, 1]) {
    block(k * .241, 1.414, 3.841, 4.094, .117, .123);
    block(k * .241, 1.428, 4.011, 4.106, .129, .131);
    block(k * .241, 1.56, 3.955, 4.066, .026, .016);
    block(k * .419, 1.011, 3.88, 4.155, .093, .152);
    kit.beam(p(k*.23, 4.79, 1.32), p(k*.05, 4.55, 1.53), .137, .063, out, [true, true]);
    kit.beam(p(k*.338, 4.76, 1.36), p(k*.21, 4.135, 1.49), .087, .055, out);
    const y = 4.31 + k * .086;
    shape(k*.087, 1.687, 8, [[y-.099, .082, .084], [y-.046, .134, .123], [y+.053, .117, .105], [y+.092, .057, .063]]);
    for (const offset of [-.04, .006, .052])
      kit.beam(p(k*.132, y+offset, 1.778), p(-k*.023, y+offset-.007, 1.762), .041, .047, out, [true, true]);
    for (const x of [.1, .31])
      kit.beam(p(k*x, 3.16, x < .2 ? 1.544 : 1.441), p(k*x*.65, 3.91, x < .2 ? 1.476 : 1.416), .049, .054, out);
  }
  block(0, .731, 3.971, 4.674, .393, .236);
  const roll = (x: number) => Array.from({ length: 10 }, (_, j) =>
    p(x, 4.717 + .145 * Math.cos(j * Math.PI / 5), .721 + .145 * Math.sin(j * Math.PI / 5)));
  kit.loft(roll(-.485), roll(.485), [true, true]);

  // A low brow under the brim, cheeks cut in planes, nose and lips in relief.
  for (const k of [-1, 1]) {
    shape(k*.188, 1.167, 6, [[5.017, .03, .028], [5.096, .039, .05], [5.158, .019, .031]]);
    kit.beam(p(k*.019, 5.146, 1.404), p(k*.143, 5.158, 1.35), .034, .057, out, [true, true]);
    kit.beam(p(k*.034, 5.101, 1.393), p(k*.122, 5.102, 1.363), .015, .014, out);
    kit.beam(p(k*.172, 5.174, 1.284), p(k*.105, 4.934, 1.323), .031, .036, out);
  }
  shape(0, 1.39, 5, [[5.026, .041, .043], [5.059, .048, .077], [5.167, .023, .017]]);
  block(0, 1.378, 4.993, 5.011, .062, .021);
}

function dedication(kit: MeshKit, p: Point) {
  kit.material = 'dark';
  const lines = ['COIMBRA', 'AOS SEUS MORTOS', 'NA GRANDE', 'GUERRA', '1914', '1918'];
  for (const [j, line] of lines.entries()) {
    capitals(kit, p, line, 2.19 - j * .147, 2.033, j === 1 ? .0112 : .0165, .019, j === 1 ? .0065 : .008);
  }
}

function relief(kit: MeshKit, p: Point, side: number) {
  const { out, block } = carving(kit, p);
  // Shield below the cornice. Five small escutcheons around its centre.
  const shield = (x: number, y: number, r: number, w: number, d: number) => {
    const contour = (z: number) => [[-1, 0], [1, 0], [1, -1.32], [.68, -1.83], [0, -2.02], [-.68, -1.83], [-1, -1.32]]
      .map(([u, v]) => p(x + u*w, y + v*w, z));
    kit.loft(contour(r), contour(r + d), [false, true]);
  };
  shield(0, 6.79, .554, .283, .067);
  kit.material = 'stoneAncaOld';
  shield(0, 6.727, .614, .212, .032);
  kit.material = 'marble';
  for (const [u, v] of [[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0]])
    shield(.105*u, 6.557 + .113*v, .643, .042, .021);
  if (!side) return dedication(kit, p);
  if (side === 2) return;
  // A wreath around a vertical ribbon is visible broadside in portugal-271.
  kit.material = 'stoneAncaOld';
  block(0, 2.05, 1.15, 2.29, .096, .039);
  const point = (angle: number, r: number, z: number) =>
    p(.389 * r * Math.cos(angle), 1.753 + .494 * r * Math.sin(angle), z);
  for (let j = 0; j < 32; j++) {
    const t = j*Math.PI/16, end = t+Math.PI/16;
    const ring = (a: number) => [point(a,.87,2.016), point(a,.91,2.14), point(a,1.08,2.14), point(a,1.14,2.016)];
    kit.loft(ring(t), ring(end));
    for (const k of [-1, 1]) {
      const stem = point(t, 1, 2.135), tip = point(t + (Math.cos(t) > 0 ? .25 : -.25), 1+k*.17, 2.154);
      kit.beam(stem, tip, .047, .034, out);
    }
  }
}

// The square of turf in the 1932 photograph is wider than the dark border
// visible inside the paving on the DGT aerial views of 2018 and 2025.
function landing(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const early = year <= 1934, edge = early ? 4.54 : 3.94;
  for (let i = 0; i < 4; i++) {
    const p = face(i), o = p(0, 0, 1).sub(p(0, 0, 0));
    const at = (t: number, r: number, depth = 0) => {
      const v = p(t*r, 0, r);
      const blend = Math.min(1, Math.max(0, (r - 2.87) / (edge - 2.87)));
      v.y = .134 * (1-blend) + (ground(v.x, v.z) + .051) * blend - depth;
      return v;
    };
    const n = detail ? 1 : 6;
    for (let j = 0; j < n; j++) {
      const a = 2*j/n-1, b = 2*(j+1)/n-1;
      const strip = (s: number, t: number) => kit.quad(at(a,s), at(b,s), at(b,t), at(a,t), up);
      kit.material = early ? 'lawn' : 'hedge';
      const mid = (2.87 + edge)/2;
      strip(2.87, mid);
      strip(mid, edge);
      kit.material = early ? 'pathSand' : 'kerb';
      strip(edge, edge+.12);
      kit.material = early ? 'pathSand' : 'setts';
      strip(edge+.12, 5.41);
      kit.quad(at(a,5.41), at(b,5.41), at(b,5.41,.7), at(a,5.41,.7), o);
    }
  }
}

/** Coimbra, Avenida Sá da Bandeira. Dimensions, sources and views in
 * sites/coimbra-timeline/dossiers/great-war.md. Each section is in metres. */
export const greatWarMemorial: Builder = (kit, _it, ground, detail, year) => {
  const { block, shape } = carving(kit, face(0));
  if (detail < 2) landing(kit, ground, detail, year);
  kit.material = year <= 1934 ? 'marble' : 'stoneAncaOld';
  block(0, 0, -.92, .273, half, half);
  if (detail < 2) block(0, 0, .271, .416, 2.638, 2.638);
  shape(0, 0, 4, [[detail === 2 ? .273 : .414, 2.54, 2.54], [1.874, 1.157, 1.157], [2.414, 1.157, 1.157]]);
  kit.material = 'marble';
  block(0, 0, 2.402, 6.87, .561, .561);
  const trim = year <= 1934 ? 'marble' : 'stoneAncaOld';
  for (let i = 0; i < 4; i++) {
    const p = face(i), side = carving(kit, p);
    kit.material = trim;
    side.block(0, 1.421, 1.012, 2.375, .565, .605);
    if (detail < 2) {
      side.block(0, 1.3, 2.373, 2.467, .581, .773);
      side.shape(0, 1.231, 4, [[2.465, .528, .61], [2.57, .463, .525]]);
    }
    kit.material = 'marble';
    sentry(kit, p, detail);
    if (!detail) relief(kit, p, i);
  }
  kit.material = 'marble';
  block(0, 0, 6.764, 6.89, .709, .709);
  const n = [20, 10, 6][detail];
  shape(0, 0, n, [[6.886,.493,.493], [7.409,.493,.493]]);
  if (!detail) {
    for (let j = 0; j < 32; j++) {
      const t = Math.PI*j/16;
      const at = (y: number) => v3(.515*Math.cos(t), y, .515*Math.sin(t)-half);
      kit.beam(at(6.896), at(7.352), .054, .055, v3(Math.cos(t), 0, Math.sin(t)));
    }
  }
  shape(0, 0, n, [[7.248, .593, .593], [7.39, .593, .593]]);
  // An ogive with a short cylindrical skirt and a sharp point.
  const profile: Section[] = detail ? [[7.386,.49,.49], [8.073,.48,.48], [9.15,.003,.003]] :
    [[7.386,.497,.497], [7.961,.497,.497], [8.226,.468,.468], [8.554,.367,.367],
      [8.869,.211,.211], [9.15,.003,.003]];
  shape(0, 0, n, profile);
};
