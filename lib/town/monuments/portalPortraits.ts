import { loft, skin, sweep, tau, type Point, type Sculpt } from './carvingTools.ts';
import { along, sleeveDrape } from './portalPose.ts';
import type { Subject } from './portalFigures.ts';

function crown(c: Sculpt, high: boolean) {
  loft(c, [[.041, 0, -.006, .06, .061], [.047, 0, -.006, .066, .068], [.052, 0, -.006, .063, .065],
    [.065, 0, -.006, .065, .067], [.069, 0, -.006, .068, .069]], 20);
  const p = (t: number, y: number, r: number) => c.point(r * Math.sin(t), y, r * Math.cos(t) - .006);
  for (let i = 0; i < 9; i++) {
    const t = i * tau / 9, h = (high ? .111 : .097) - .005 * (i % 2);
    const finial = (u: number, y: number, r: number) => p(u + t, y, r);
    // A solid tooth should read in profile as well as head-on.
    const tip = finial(0, h, .076), back = finial(0, h, .069);
    const out = p(t, 0, 1).sub(p(t, 0, 0));
    for (const s of [-1, 1]) {
      const foot = finial(.348 * s, .066, .068), edge = finial(.348 * s, .066, .058);
      c.kit.tri(finial(0, .062, .069), foot, tip, out);
      c.kit.tri(finial(0, .062, .058), edge, back, out.clone().negate());
      c.kit.quad(foot, edge, back, tip, p(t + s * 1.4, .45, 1).sub(p(t, 0, 0)));
    }
    const x = .076 * Math.sin(t), z = .076 * Math.cos(t) - .006;
    if (high) loft(c, [[h - .006, x, z, .004, .004], [h, x, z, .007, .007], [h + .006, x, z, .002, .002]], 6);
  }
}

// Sections in thousandths of the statue height. The last three columns
// describe the nose in profile, the orbital rim and the edges of the lips.
// Rows are clustered at the eyelid and lip margins, where the normal
// turns quickly. The cheek, nose, eyelid and brow are one carved surface.
const face = [
  [-69, 13, 30, 0, 0, 0], [-65, 24, 46, 0, 0, 0], [-59, 34, 55, 0, 0, 0],
  [-54, 38, 58, 0, 0, 0], [-49, 40, 56, 0, 0, 0], [-45, 43, 54, 0, 0, -.8],
  [-42, 44, 55, 0, 0, .6], [-39, 45, 56, 0, 0, 3.9], [-37, 46, 57, 0, 0, 4],
  [-35.8, 46, 57, 0, 0, 2.8], [-35, 46, 57, 0, 0, -1.6], [-34.2, 46, 57, 0, 0, 3.6],
  [-32.2, 47, 57, 0, 0, 4.5], [-30, 48, 57, 0, 0, 2.4], [-27, 49, 57, 0, 0, 1],
  [-24, 50, 57, 2, 0, 0], [-21, 51, 57, 8, 0, 0], [-19, 51, 57, 17, 0, 0],
  [-16, 52, 58, 23, 0, 0], [-12, 53, 58, 22, 0, 0], [-8, 54, 58, 19, -1, 0],
  [-5, 54, 58, 17, -2, 0], [-2, 55, 58, 15, -.4, 0], [-.8, 55, 58, 14, 1.4, 0],
  [.7, 55, 58, 13, 1.8, 0], [1.7, 55, 58, 12, .5, 0], [3.5, 55, 58, 11, 1.1, 0],
  [6, 55, 58, 10, 1, 0], [8.2, 55, 58, 10, -.5, 0], [9, 55, 58, 9, -3.1, 0],
  [9.6, 55, 58, 9, 2.8, 0], [11, 55, 58, 8, 2.1, 0], [12.4, 55, 58, 8, -.2, 0],
  [13.7, 55, 58, 8, -3.2, 0],
  [16, 55, 59, 7, .8, 0], [19, 55, 60, 6, 4.2, 0], [23, 55, 60, 4, 3.5, 0],
  [29, 55, 60, 1, 1.3, 0], [39, 54, 58, 0, 0, 0], [51, 51, 54, 0, 0, 0],
  [62, 43, 46, 0, 0, 0], [72, 30, 36, 0, 0, 0], [79, 10, 11, 0, 0, 0],
];

const bell = (x: number) => Math.exp(-x * x);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

function visage(c: Sculpt, kind: Subject) {
  const dinis = kind === 'dinis', king = dinis || kind === 'joao';
  const half = king ? 27 : 18;
  const chin = dinis ? -102 : -89;
  // The beard blends up into the cheeks. Both are solid in the
  // photographs, with a rounder tip on João, a longer jaw on Dinis.
  const beard = [
    [chin, 11, 51, 0, 0, 0], [chin + 3, 23, 64, 0, 0, 0],
    [chin + 9, 31, 69, 0, 0, 0], [chin + 15, 36, 72, 0, 0, 0],
    [-71, 40, 70, 0, 0, 0], [-63, 43, 68, 0, 0, 0],
    [-55, 45, 68, 0, 0, 0], [-49, 46, 64, 0, 0, 0],
  ];
  const rows = king ? beard.concat(face.slice(5)) : face;
  const surface = rows.map(([v, r, depth, nose, orbit, lips]) => Array.from({length: 2 * half + 10}, (_, j) => {
    // At the front keep the spacing nearly uniform across the eyes.
    const front = j <= half * 2;
    const a = front ? j / half - 1 : (j - 2 * half) / 10;
    const s = front ? a * (.96 + .24 * a * a - .2 * a ** 4) : Math.cos(Math.PI * a);
    // Keep the side of the face continuous past the closely spaced
    // mouth sections. Minute changes in width there would read as lines.
    const jaw = 55 - (king ? 11 : 14) * ((v + 1) / 53) ** 2;
    const radius = v < -48 || v > 0 ? r : jaw;
    const x = radius * s, k = Math.sqrt(Math.max(0, 1 - s * s)), q = Math.abs(x);
    const width = king ? 1 + .047 * bell((v + 46) / 23) : 1 - .073 * bell((v + 45) / 14);
    if (!front) return c.point(width * x / 1000, v / 1000, -k * radius * .00108);

    const span = (q - 22) / 14.3;
    const lid = clamp(1 - span * span);
    const socket = bell((q - 22) / 15.5);
    // Raise the outer canthus and pinch both corners of the eyelid.
    const eye = bell((v - 6) / 10);
    const cant = (x < 0 ? .75 : 1.21) * span;
    const corner = (1 - lid) * clamp(1.95 - Math.abs(span));
    const yEye = (cant * socket - (v - 5) * corner * .89) * bell((v - 5) / 16);
    const aperture = v >= -2 && v <= 13.7 ? Math.sqrt(lid) : socket;
    const mid = 57.5 + .032 * v;
    const blend = clamp((-v - 39) / 17);
    const lowerFace = mid + (depth - mid) * (blend + (1 - blend) * bell(q / 17));
    const plane = (v > 0 ? depth : lowerFace) * k ** (king ? .76 : .82);
    const brow = (king ? 3.2 : 1.4) * socket * bell((v - 18 - .14 * (q - 20) + .022 * (q - 22) ** 2) / 4);
    const zEye = orbit * aperture + brow - (king ? 6.1 : 5.6) * socket * eye +
      3.6 * lid * bell((v - 4.6) / 6.3) - 1.6 * bell((q - 9) / 2.2) * bell((v - 3) / 3);
    const cheek = 4.9 * bell((q - 30) / 16) * bell((v + 11 - .36 * (q - 30)) / 12.5) -
      (king ? 2.2 : 1.8) * bell((q - 34) / 13) * bell((v + 28) / 16);
    const wing = bell((v + 17.4) / 4.1);
    const bridge = nose * (dinis ? 1.04 : king ? .996 : .91) *
      bell(q / ((king ? 6.7 : 6) + 1.8 * wing));
    const nostril = 10.1 * bell((q - 9.1) / 4.3) * wing -
      5.8 * bell((q - 6.5) / 2.6) * bell((v + 20) / 1.9);
    const mouth = clamp(1 - (q / (king ? 19 : 17.8)) ** 2);
    const line = (.93 * bell((q - 5) / 3.1) - (king ? 3.2 : 1.3) * (1 - mouth) + .029 * x) *
      bell((v + 35) / 7.4) * bell(q / 29);
    const philtrum = 1.5 * bell((q - 3.6) / 2.1) * bell((v + 27) / 4);
    const cheekLine = -2.7 * bell((q - 13 + (v + 21) * .56) / 2.8) * bell((v + 28) / 11);
    let z = plane + (cheek + zEye + bridge + nostril + .77 * lips * mouth + philtrum + cheekLine) * clamp(k * 3);
    if (king) {
      // Return the underside of the lid deeper than the eyeball;
      // its shadow defines the eye without incising a pupil.
      z += lid * (1.8 * bell((v - 5) / 3.8) - 2.1 * bell((v - 8.6) / 1.05));
      const beardEdge = clamp((-v - 27 + .48 * q) / 25);
      const volume = 12 * bell((q - 30) / 14) * bell((v + 47) / 24);
      const locks = 1.6 * Math.sin(x * .413 - v * .079 + .23 * Math.sin(.16 * x)) + 1.34 * Math.cos(x * .61 + v * .15);
      z += beardEdge * k * (volume + locks - 2 * bell(x / 4.3));
      const moustache = v + 24 + .16 * q + .016 * q * q;
      z += (8.7 * bell(moustache / 6.1) - 2.1 * bell((moustache + 6) / 2.6)) *
        bell((q - 14) / 15) * (1 - .39 * bell(x / 2.8));
    }
    return c.point(x * width / 1000, (v + yEye + line) / 1000, z / 1000);
  }));
  skin(c, surface);
  c.kit.fan(surface[0], c.point(0, -1, 0).sub(c.point(0, 0, 0)));
  c.kit.fan(surface[surface.length - 1], c.point(0, 1, 0).sub(c.point(0, 0, 0)));
}

export function portrait(c: Sculpt, x: number, y: number, z: number, kind: Subject, side: number) {
  const king = kind === 'dinis' || kind === 'joao', seated = kind === 'seated', support = kind === 'support';
  const scale = seated ? 1.24 : support ? 1.012 : kind === 'theology' ? .935 : 1;
  const yaw = support ? -side * (side < 0 ? .445 : .286) : seated ? -.31 * side :
    kind === 'dinis' ? -.253 : kind === 'law' ? -.216 : kind === 'canons' ? .139 : .043;
  const tilt = support ? -.05 * side : kind === 'medicine' ? -.167 : kind === 'law' ? .107 : seated ? side * .14 : 0;
  const pitch = kind === 'law' || (support && side < 0) ? .046 : kind === 'medicine' ? -.172 : king ? -.035 : -.059;
  const a: Sculpt = { ...c, point: (u, v, d) => {
    const k = (u * Math.cos(tilt) - v * Math.sin(tilt)) * (kind === 'joao' ? .895 : support ? .897 : .958);
    const l = u * Math.sin(tilt) + v * Math.cos(tilt);
    const depth = d * Math.cos(pitch) - l * Math.sin(pitch);
    return c.point(x + scale * (k * Math.cos(yaw) + depth * Math.sin(yaw)),
      y + scale * (l * Math.cos(pitch) + d * Math.sin(pitch)), z + scale * (depth * Math.cos(yaw) - k * Math.sin(yaw)));
  } };
  if (!support) loft(c, [[y - .144, x, z - .023, .056, .054], [y - .073, x, z - .013, .036, .04],
    [y - .028, x, z - .012, .043, .048]], 14);
  visage(a, kind);
  for (const s of [-1, 1]) {
    const b = (u: number) => s * u;
    sweep(a, [[b(.05), .017, .004, .006], [b(.059), .009, .008, .006],
      [b(.058), -.006, .008, .006], [b(.053), -.019, .01, .005]], 6);
    // Locks loop around the temples. The part is offset on the two supports.
    for (let j = 0; j < (king ? 3 : support ? 2 : 3); j++) {
      const shift = .009 * j, u = s * (.036 + .006 * j), w = support ? -.009 * side : .003;
      if (king) {
        const depth = .016 - .013 * j;
        sweep(a, [[b(.042), .056, depth, .012], [b(.053), .032, depth + .003, .011],
          [b(.054), .009, depth, .009], [b(.052), -.011, depth - .005, .008],
          [b(.054), -.021 - shift, depth - .004, .01],
          [b(.047 - .002 * j), -.039 - shift, depth + .003, .009],
          [b(.034), -.056 - shift, depth + .013, .002]], 8);
        continue;
      }
      sweep(a, [[w, .066 + .002 * j, .032 - shift, .009], [u * .6, .067, .042 - shift, .013],
        [u, .053 - shift * .44, .042 - shift, .012], [s * .056, .034, .032 - shift * 1.5, .012],
        [s * .062, .015, .017 - shift * 1.45, .011], [s * .056, .001, .021 - shift * 1.72, .006]], 6);
      sweep(a, [[b(.052), .02, .014 - shift, .009], [b(.062 + j * .001), -.006, -.004 - shift, .011],
        [b(.055), -.033, -.011 - shift, .012], [b(.059), -.047 - .003 * j, .001 - shift, .01],
        [b(.05), -.062 - .003 * j, .015 - shift, .008], [b(.05), -.051 - .003 * j, .015 - shift, .003]], 6);
    }
  }
  if (!king) {
    loft(a, [[.041, 0, -.018, .063, .057], [.066, 0, -.016, .055, .061],
      [.086, 0, -.021, .032, .034], [.089, 0, -.024, .012, .012]], 16, .081);
    // The hair parts above the brow and sweeps back towards the ears.
    // Avoid a straight fringe over the temple on the two supports.
    if (support) {
      for (const k of [-1, 1]) for (let j = 0; j < 2; j++) {
        const h = .008 * j;
        sweep(a, [[-.011 * side, .065 + h * .53, .037 - h, .011],
          [.017 * k, .057 + h, .047 - h, .012], [k * .037, .049 + h, .045 - h, .013],
          [k * .049, .032 + h, .033 - h, .012], [k * .057, .013 + h, .012 - h, .007]], 8);
      }
    } else {
      // A single swept hairline. Shallow grooves run back from the temples.
      skin(a, Array.from({ length: 7 }, (_, j) => Array.from({ length: 32 }, (_, i) => {
        const t = j / 6, az = i * tau / 32, u = Math.sin(az), f = Math.cos(az);
        const line = .008 + .04 * Math.max(0, f) + .005 * Math.sin(az * 3);
        const z = .065 - .003 * Math.sin(7 * az + t) - .0025 * Math.cos(4 * az + t * 2);
        const r = Math.sqrt(1 - .9 * t * t);
        return a.point(.062 * u * r + .005 * t, line + (.087 - line) * t,
          z * f * r - .004 - .017 * t);
      })));
    }
    if (seated) loft(a, [[.061, 0, -.03, .04, .041], [.094, 0, -.027, .045, .05],
      [.115, 0, -.022, .024, .027], [.12, 0, -.019, .007, .01]], 12, .133);
  }
  if (king || kind === 'wisdom' || kind === 'university') crown(a, kind === 'joao');
}

type Gesture = 'rest' | 'staff' | 'open' | 'point' | 'grasp' | 'tray' | 'book' | 'worn' | 'volume';

/** Knuckles and phalanges are bent around the object being held.
 * Dimensions stay in the local coordinate system of the figure. */
function fingers(c: Sculpt, center: Point, side: number, pose: Gesture) {
  const [x, y, d] = center, flat = pose === 'tray';
  const up = pose === 'point';
  const p = (u: number, v: number, z: number, r: number): [number, number, number, number] =>
    [x + u * side, y + v, d + z, r];
  if (pose === 'volume') {
    sweep(c, [p(.013, -.034, -.034, .015), p(.008, -.018, -.012, .018),
      p(.003, -.004, -.002, .021), p(0, .009, .003, .016)], 12);
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * .0108, h = [.041, .047, .044, .035][i], r = .0065 - i * .00042;
      sweep(c, [p(u, -.001, .007, r * 1.24), p(u - .003, .014, .011, r * 1.16),
        p(u - .008, h * .72, .012, r), p(u - .011, h - .003, .009, r * .93),
        p(u - .011, h, .006, r * .59)], 7);
    }
    sweep(c, [p(-.006, -.008, -.004, .011), p(-.018, .003, -.006, .009),
      p(-.029, .016, -.014, .007), p(-.033, .02, -.022, .005)], 8);
    return;
  }
  if (pose === 'staff') {
    // Relative to the oblique shaft, the thumb opposes the curled
    // fingers. The knuckles fan out towards the little finger.
    const wrap = (u: number, v: number, z: number, r: number) =>
      p(.96 * u + .285 * v, .96 * v + .19 * u, z, r);
    sweep(c, [wrap(.012, -.024, -.005, .012), wrap(.016, -.014, -.003, .019),
      wrap(.015, 0, -.002, .022), wrap(.014, .012, -.003, .019), wrap(.006, .02, -.005, .013)], 12);
    for (let j = 0; j < 4; j++) {
      const v = .018 - .0111 * j, r = [.0072, .0074, .0069, .0057][j];
      const reach = [.022, .024, .022, .017][j], bend = [.009, .008, .006, .005][j];
      sweep(c, [wrap(.027, v - .005, .003, r * 1.28), wrap(.021, v - .001, .013, r * 1.2),
        wrap(.011, v, .018, r * 1.08), wrap(.001, v - .002, .019, r),
        wrap(-reach * .64, v - bend, .015, r * .98), wrap(-reach * .88, v - bend * 1.3, .01, r * .92),
        wrap(-reach, v - bend * 1.42, .003, r * .78), wrap(-reach * .93, v - bend * 1.5, -.002, r * .4)], 8);
    }
    sweep(c, [wrap(.018, .008, -.008, .012), wrap(.017, .024, .001, .011),
      wrap(.008, .029, .012, .009), wrap(-.004, .027, .019, .008),
      wrap(-.013, .021, .021, .007), wrap(-.018, .014, .016, .004)], 8);
    return;
  }
  if (pose === 'open') {
    // The fingers turn back towards the palm at different heights.
    // The wrist enters from below the little finger, not head-on.
    loft(c, [[y - .029, x + .008 * side, d - .01, .014, .012],
      [y - .017, x + .006 * side, d - .004, .021, .016],
      [y - .007, x + .002 * side, d, .025, .017],
      [y + .004, x, d, .025, .014], [y + .015, x, d + .002, .023, .013],
      [y + .021, x - .002 * side, d + .005, .019, .01]], 14);
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * .0113, h = [.032, .036, .032, .027][i];
      const r = .0068 - .00047 * i, z = [.027, .035, .033, .031][i];
      sweep(c, [p(.82 * u, .008, .004, r * 1.34), p(u, .019 - .001 * i, .008, r * 1.13),
        p(u, h - .006, .01, r * 1.07), p(u * 1.03, h, .016, r),
        p(u * 1.1, h + .001, z * .68, r * .98), p(u, h - .003, z * .87, r * .94),
        p(.97 * u, h - .013, z, r * .93), p(.94 * u, h - .018, z - .004, r * .57)], 8);
    }
    sweep(c, [p(-.006, -.011, .005, .014), p(-.018, -.003, .01, .012),
      p(-.026, .004, .017, .01), p(-.027, .011, .021, .009),
      p(-.023, .018, .027, .008), p(-.014, .019, .031, .007),
      p(-.011, .019, .031, .004)], 9);
    return;
  }
  if (pose === 'worn') {
    // At the breaks the stone has lost the digits. Carry the turn of
    // the wrist into the remaining mass instead of adding a clenched fist.
    loft(c, [[y - .018, x + .004 * side, d - .004, .011, .01],
      [y - .008, x, d, .018, .013], [y + .004, x, d, .019, .015],
      [y + .015, x - .004 * side, d - .003, .015, .012],
      [y + .02, x - .005 * side, d - .004, .009, .008]], 11);
    return;
  }
  const w = up ? .023 : .024, h = flat ? .015 : up || pose === 'rest' ? .022 : .029;
  loft(c, [[y - h, x, d, w * .51, .01], [y - h * .54, x, d, w * .87, .016],
    [y + h * .39, x, d, w, .017], [y + h * .93, x, d, w * .73, .013]], 10);

  for (let j = 0; j < 4; j++) {
    const u = .018 - j * .012, r = .00632 - j * .00044, l = [1, 1.09, .953, .729][j];
    if (pose === 'rest') {
      const across = .005, down = .026;
      const offset = (j - 1.5) * .0113, span = Math.hypot(across, down);
      const dx = offset * down / span, dy = -offset * across / span - j * .0014;
      sweep(c, [p(dx * .83, dy * .83, .006, r * 1.4), p(dx - across * .25, dy - down * .22, .015, r * 1.19),
        p(dx - across * .58, dy - down * .54, .017, r * 1.07),
        p(dx - across * .814 * l, dy - down * .78 * l, .015, r),
        p(dx - across * l, dy - down * l, .009, r * .78),
        p(dx - across * l, dy - down * l, -.009, r * .5)], 7);
    } else if (up) {
      const index = !j;
      const reach = index ? .04 : .018 - j * .002;
      const bend = index ? .003 : [.012, .017, .016, .014][j];
      sweep(c, [p(-u * .819, .009, .002, r), p(-u, .021, .007, r),
        p(-u * 1.075, .021 + reach * .61, .012, r),
        p(-u * 1.012, .02 + reach, bend + .009, r * .965),
        p(-u * 1.01, .019 + reach - .62 * bend, bend * 1.473 + .009, r * .821),
        p(-u * .878, .018 + reach - 1.11 * bend, bend * 1.47 + .008, r * .51)], 7);
    } else if (flat) {
      sweep(c, [p(.015, .003, u, r), p(-.008, .009, u, r), p(-.028 * l, .007, u * 1.11, r),
        p(-.045 * l, .001, u * 1.06, r * .78), p(-.051 * l, -.006, u, .002)], 6);
    } else {
      const grip = pose === 'grasp', drop = [.01, .008, .005, .006][j];
      sweep(c, [p(.018, u, .002, r), p(.014, u + .002, .015, r * 1.144),
        p(-.003, u, .023, r), p(-.016 * l, u - .27 * drop, .024, r * .947),
        p(-.026 * l, u - .648 * drop, grip ? .016 : .021, r * .906),
        p(-.032 * l, u - drop, grip ? .005 : .014, r * .834),
        p(-.033 * l, u - drop * 1.14, grip ? -.003 : .01, .002)], 7);
    }
  }
  if (pose === 'rest') sweep(c, [p(-.009, .007, .006, .012),
    p(-.021, -.003, .009, .009), p(-.032, -.014, .008, .006), p(-.034, -.021, .005, .003)], 7);
  else if (up) sweep(c, [p(-.013, -.01, .003, .012), p(-.025, .001, .009, .01),
    p(-.032, .016, .023, .008), p(-.022, .021, .03, .007), p(-.014, .02, .031, .004)], 7);
  else sweep(c, [p(.015, .009, .003, .012), p(.014, .022, .013, .01),
    p(.004, .026, .021, .008), p(-.012, .023, .024, .007), p(-.018, .021, .022, .003)], 7);
}

export function arm(c: Sculpt, shoulder: Point, elbow: Point, wrist: Point, hand: Point, pose: Gesture, sleeve = true) {
  const limb = { shoulder, elbow, wrist, hand };
  const exposed = pose === 'point' || pose === 'grasp' || pose === 'open';
  const thin = exposed ? .85 : .926;
  sweep(c, [[...shoulder, .032], [...along(shoulder, elbow, .42), .034],
    [...along(shoulder, elbow, .82), .026], [...elbow, .024 * thin],
    [...along(elbow, wrist, .16), .029 * thin], [...along(elbow, wrist, .34), .029 * thin],
    [...along(elbow, wrist, .58), .024 * thin], [...along(elbow, wrist, .827), .017 * thin],
    [...wrist, .015], [...along(wrist, hand, .8), .015]], 12);
  sleeveDrape(c, limb, sleeve ? .926 : .698, 1.074, 10);
  fingers(c, hand, Math.sign(shoulder[0]) || 1, pose);
}
