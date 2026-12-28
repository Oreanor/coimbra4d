import { loft, skin, sweep, tau, type Point, type Sculpt } from './carvingTools.ts';

export type Limb = { shoulder: Point; elbow: Point; wrist: Point; hand: Point };

/** Coordinates are relative to the pedestal. The inner shoulder rises
 * with the arm. The weight over the opposite hip keeps the head on axis. */
export function supportPose(side: number) {
  const high = -side, left = side < 0;
  const raised: Limb = {
    shoulder: [.077 * high, .743, -.009],
    elbow: [(left ? .188 : .18) * high, left ? .838 : .828, .044],
    wrist: [.111 * high, .924, .047],
    hand: [.092 * high, .949, .056],
  };
  const low: Limb = {
    shoulder: [.074 * side, .713, .001],
    elbow: [.122 * side, left ? .574 : .566, .014],
    wrist: [.061 * side, left ? .524 : .516, .087],
    hand: [.04 * side, left ? .511 : .499, .105],
  };
  return { side, raised, low, axis: .006 * high };
}

type Pose = ReturnType<typeof supportPose>;
type Section = [number, number, number, number, number, number];

// Height, lateral centre, centre in depth, half-width, depth, shoulder slope.
// The continuous neck, shoulders and rib cage share a single centre line.
const trunk: Section[] = [
  [.407, .01, -.004, .091, .073, .005],
  [.461, .012, -.006, .097, .08, .006],
  [.51, .011, -.004, .087, .069, .004],
  [.558, .006, -.004, .073, .059, .001],
  [.594, .004, -.006, .075, .061, -.001],
  [.63, .002, -.008, .081, .065, -.003],
  [.665, -.001, -.009, .086, .071, -.005],
  [.691, -.003, -.011, .092, .068, -.009],
  [.711, -.004, -.012, .102, .058, -.012],
  [.729, -.005, -.012, .098, .051, -.014],
  [.743, -.005, -.012, .079, .044, -.012],
  [.756, -.006, -.011, .053, .037, -.008],
  [.768, -.006, -.008, .038, .034, -.003],
  [.784, -.006, -.005, .033, .035, 0],
  [.81, -.006, .001, .035, .039, 0],
  [.834, -.006, .003, .042, .042, 0],
];

const bell = (v: number) => Math.exp(-v * v);

export function torso(c: Sculpt, pose: Pose) {
  const { side } = pose;
  const sections = trunk.flatMap((row, i) => {
    if (!i || i < 3 || i > 12) return [row];
    const prev = trunk[i - 1];
    return [prev.map((v, j) => (v + row[j]) / 2), row];
  });
  skin(c, sections.map(([h, x, z, width, depth, tilt]) => Array.from({ length: 36 }, (_, i) => {
    const a = i * tau / 36, u = Math.sin(a), s = side * u;
    const front = Math.max(0, Math.cos(a));
    const y = h + tilt * s;
    const rib = .006 * bell((h - .674) / .034) * bell((Math.abs(s) - .48) / .42);
    const turn = .006 * s * bell((h - .714) / .072);
    // Cloth stretches diagonally from the raised shoulder. A short pinch
    // above the belt dies away before the far flank.
    const tuck = (v: number) => bell(v) - .73 * bell((v + 1.32) * 1.24);
    const underarm = .0068 * tuck((y - .637 + .055 * s) / .013) * bell((s + .45) / .45);
    const flank = .004 * tuck((y - .616 - .051 * s) / .012) * bell((s - .62) / .43);
    const waist = .0038 * (bell((s - .18 + (y - .575) * 4) / .17) -
      .8 * bell((s - .35 + (y - .575) * 4) / .12)) * bell((y - .579) / .042);
    const ease = .005 * bell((h - .65) / .095);
    const collar = .004 * tuck((y - .734 - .024 * s * s + .011 * s) / .009);
    return c.point(x * side + (width + ease) * u, y, z + (depth + ease) * Math.cos(a) +
      (rib + 1.36 * underarm + 1.34 * flank + waist + collar) * front + turn);
  })));
}

export const along = (a: Point, b: Point, k: number): Point =>
  [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]), a[2] + k * (b[2] - a[2])];

/** Forearm tapers to the carpus. Short sections either side of the
 * olecranon avoid bending a single fat tube through a sharp angle. */
export function supportArm(c: Sculpt, limb: Limb) {
  const { shoulder, elbow, wrist } = limb;
  if (elbow[1] > shoulder[1]) return; // The raised forearm and palm share one surface.
  const bend = along(along(shoulder, elbow, .935), along(elbow, wrist, .083), .5);
  sweep(c, [[...along(shoulder, elbow, -.106), .022], [...shoulder, .031],
    [...along(shoulder, elbow, .19), .032], [...along(shoulder, elbow, .44), .028],
    [...along(shoulder, elbow, .76), .023], [...along(shoulder, elbow, .885), .023],
    [...bend, .022], [...along(elbow, wrist, .116), .021],
    [...along(elbow, wrist, .253), .023], [...along(elbow, wrist, .457), .021],
    [...along(elbow, wrist, .689), .0164], [...along(elbow, wrist, .91), .0136],
    [...wrist, .0122], [...along(wrist, limb.hand, .38), .0109]], 14);
}

// The raised hand is seen almost edge-on. Its palm is tangent to the
// round abacus. Move the fingers along that surface as the lip widens.
export function bracingHand(c: Sculpt, pose: Pose) {
  const { axis, raised } = pose, sign = -pose.side;
  const [x, y, z] = raised.hand;
  const point = (r: number, a: number, v: number): Point =>
    [axis + sign * r * Math.cos(a), v, r * Math.sin(a)];
  const angle = Math.atan2(z, Math.abs(x - axis));
  const [ex, ey, ez] = raised.elbow;
  const [wx, wy, wz] = raised.wrist;
  const forearm = [[-.38, .011, .01], [-.28, .02, .014], [-.18, .025, .017],
    [-.09, .027, .019], [0, .027, .02], [.08, .027, .02], [.19, .028, .021], [.32, .028, .021],
    [.47, .0275, .02], [.64, .022, .017], [.825, .017, .014], [.932, .014, .0125]];
  const rows = forearm.map(([t, w, thick]) => {
    const turn = Math.sqrt(t * t + .017) - .009;
    const u = Math.abs(ex - axis) + (Math.abs(wx - axis) - Math.abs(ex - axis)) * turn;
    const v = ey + t * (wy - ey), depth = ez + (wz - ez) * t;
    // In a horizontal section the sloping forearm is wider radially.
    return [v, Math.hypot(u, depth), Math.atan2(depth, u), thick, w];
  }).concat([[.924, .116, .42, .0135, .012],
    [.933, .109, .48, .019, .012], [y - .008, .104, .533, .021, .011],
    [y, .101, angle, .022, .01], [.956, .101, angle, .02, .009],
    [.961, .1, .61, .016, .006]]);
  const rings = rows.map(([v, r, a, w, thick]) => Array.from({ length: 16 }, (_, j) => {
    const t = sign * tau * j / 16;
    return c.point(...point(r + thick * Math.sin(t), a + w / r * Math.cos(t), v));
  }));
  skin(c, rings);
  c.kit.fan(rings[0], c.point(0, -1, 0).sub(c.point(0, 0, 0)));
  for (let j = 0; j < 4; j++) {
    const a = angle + [.159, .054, -.047, -.138][j], len = [.026, .029, .026, .019][j];
    const rad = [.0058, .006, .0056, .0049][j], root = y + .003 - j * .001;
    const path = [[0, .1, 0, 1.21], [.32, .099, .021, 1.02],
      [.62, .099, .046, .94], [.83, .099, .069, .91], [.955, .098, .09, .76], [1, .096, .097, .39]];
    sweep(c, path.map(([k, r, da, w]) => [...point(r, a + da, root + len * k), rad * w]), 7);
  }
  sweep(c, [[...point(.111, .494, .929), .0092], [...point(.106, .596, .936), .0088],
    [...point(.1, .699, .94), .008], [...point(.096, .778, .944), .0066],
    [...point(.094, .832, .948), .0056], [...point(.093, .848, .95), .003]], 8);
}

export function abacus(c: Sculpt, pose: Pose) {
  const hx = pose.axis;
  loft(c, [[.935, hx, 0, .067, .066], [.943, hx, 0, .092, .089], [.95, hx, 0, .093, .091],
    [.974, hx, 0, .096, .094], [.981, hx, 0, .104, .098], [.987, hx, 0, .105, .099],
    [.99, hx, 0, .097, .097], [1, hx, 0, .099, .098]], 32);
}

/** A relaxed hand resting across the hip. The fingertips follow the
 * convex surface of the skirt. The little finger ends first. */
export function restingHand(c: Sculpt, pose: Pose) {
  const { side, low } = pose;
  const [x, y, d] = low.hand;
  const p = (a: number, b: number, z: number, r: number): [number, number, number, number] =>
    [x + side * (.84 * a - .54 * b), y + .54 * a + .84 * b, d + z, r];
  const rows = [[.035, .009, .007, -.022], [.026, .012, .012, -.017], [.019, .015, .012, -.012],
    [.006, .021, .011, -.002], [-.007, .021, .009, .002], [-.015, .017, .007, .003]];
  skin(c, rows.map(([a, w, depth, z]) => Array.from({ length: 14 }, (_, j) => {
    const t = side * tau * j / 14;
    const [u, v, f] = p(a, w * Math.sin(t), z + depth * Math.cos(t), 0);
    return c.point(u, v, f);
  })));
  for (let j = 0; j < 4; j++) {
    const b = .014 - j * .0093, reach = [.037, .042, .039, .031][j];
    const r = [.0056, .0057, .0052, .0046][j], z = .004 - .0014 * j;
    sweep(c, [p(-.006, b, z, r * 1.29), p(-.013, b, z + .001, r * 1.12),
      p(-reach * .64, b - .001, z + .002, r), p(-reach * .87, b - .003, z, r * .93),
      p(-reach, b - .005, z - .003, r * .74), p(-reach - .001, b - .006, z - .005, r * .42)], 7);
  }
  sweep(c, [p(.013, .008, -.008, .01), p(.005, .017, -.006, .008),
    p(-.004, .023, -.005, .0065), p(-.016, .025, -.007, .0056), p(-.02, .024, -.009, .003)], 7);
}

/** The underarm hangs lower than the outside of the elbow. Only the
 * compressed part of the sleeve folds back on itself. */
export function sleeveDrape(c: Sculpt, { shoulder, elbow }: Limb, length: number, width: number, count = 16) {
  const axis = c.point(...elbow).sub(c.point(...shoulder)).normalize();
  const out = c.out.clone().addScaledVector(axis, -axis.dot(c.out)).normalize();
  const across = axis.clone().cross(out);
  const L = c.point(1, 0, 0).distanceTo(c.point(0, 0, 0));
  const up = elbow[1] > shoulder[1], sign = Math.sign(elbow[0]);
  const rows = [-.14, -.087, 0, .12, .25, .36, .44, .51, .57, .63, .69, .74,
    .78, .82, .856, .89, .93, .967, .99, 1, .979, .914];
  const rings = rows.map((t, i) => Array.from({ length: count }, (_, j) => {
    const a = tau * j / count;
    const z = Math.cos(a), x = Math.sin(a);
    const dir = out.clone().multiplyScalar(z).addScaledVector(across, x);
    const down = -dir.y, front = Math.max(0, z);
    const low = Math.max(0, down);
    const alongArm = t * length;
    const centre = c.point(...along(shoulder, elbow, alongArm));
    const deep = up ? .76 : .67;
    const sag = (up ? .015 : .011) * bell((t - deep) / .41);
    const rim = i >= rows.length - 2;
    const v = t - .18 * x * sign - .07 * z;
    const pinch = (bell((v - .657) / .096) - .86 * bell((v - .77) / .059)) * front;
    const fromPit = bell((x * sign + .88 - t * .9) / .35) * bell((t - .39) / .37);
    const slack = up ? .006 * front * (bell((t - .39 + .27 * x * sign) / .14) -
      .74 * bell((t - .48 + .22 * x * sign) / .071)) : 0;
    const r = rim ? (i === rows.length - 1 ? .022 : .031) :
      .0355 + .0036 * bell((t - .077) / .23) - .018 * bell((t + .17) / .091)
      + .004 * bell((t - .848) / .22) + .007 * pinch + .0045 * fromPit + slack +
      .006 * low * t + .002 * Math.sin(3 * a + t) * t;
    const hem = t ** 3 * ((up ? .014 : .012) * x * sign - .012 * z - .004 * Math.abs(z));
    centre.y -= L * width * sag * (rim ? .44 : .56 + low * .46);
    return centre.addScaledVector(dir, L * width * r).addScaledVector(axis, L * hem);
  }));
  skin(c, rings);
  c.kit.fan(rings[0], axis.clone().negate());
  c.kit.fan(rings[rings.length - 1], axis);
}
