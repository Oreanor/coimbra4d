import { carving, leaf, loft, oval, skin, sweep, tau, type Point, type Sculpt } from './carvingTools.ts';
import { abacus, bracingHand, restingHand, sleeveDrape, supportArm, supportPose, torso } from './portalPose.ts';
import { arm, portrait } from './portalPortraits.ts';
import { type Facade } from './modernParts.ts';

export type Subject = 'law' | 'medicine' | 'theology' | 'canons' | 'dinis' | 'joao' | 'wisdom' | 'university' | 'support' | 'seated';

/** Closed volume with two covers and a recessed block of pages. */
function book(c: Sculpt, x: number, y: number, d: number, tilt: number) {
  const p = (u: number, v: number, z: number) => c.point(x + u + tilt * v, y + v - tilt * u, d + z);
  const edgeOn = tilt > .25;
  for (const layer of [-1, 0, 1]) {
    const w = (layer ? .053 : .047) * (edgeOn ? .516 : 1), h = layer ? .08 : .073, z = layer * .022, thick = layer ? .005 : .018;
    c.kit.beam(p(0, -h, z), p(0, h, z), w * 2 * p(0, 0, 1).distanceTo(p(0, 0, 0)),
      thick * 2 * p(0, 0, 1).distanceTo(p(0, 0, 0)), c.out);
  }
}

/** A continuous front panel, gathered on the hip. The pleats converge
 * on a supporting hand. Their amplitude vanishes at the two side seams. */
function drape(c: Sculpt, side: number, y: number, radius: number, count: number, seated = false) {
  const rows = count * 4, cols = 30, points = [], indices = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    const k = 1 - i / rows, t = j / cols, a = (t - .5) * 3.46;
    const dip = Math.pow(Math.sin(Math.PI * t), .8), gathered = t * t;
    const phase = tau * (k * count + .347 * Math.sin(t * 5 + k * 3.287) + .183 * Math.cos(t * 8 + k) + .293 * t);
    const fold = (.0069 * Math.cos(phase) - .0028 * Math.cos(2 * phase) +
      .0031 * Math.sin(phase * 1.52)) * dip * (.48 + .52 * Math.sin(Math.PI * k));
    const width = radius + fold + .005 * k;
    const hem = (.16 + .061 * Math.cos(3.43 * t + .136)) * (1 - .52 * gathered);
    const v = y + .021 + t * (seated ? .017 : .061) - (seated ? .61 : 1) *
      (.026 * dip + k * (hem + dip * .081)) + .004 * Math.sin(phase + .3);
    const u = width * Math.sin(a) * (seated ? .856 : 1) + (seated ? .067 * k : 0);
    const z = .003 + (.104 + fold + .008 * k) * Math.cos(a) + (seated ? .064 + .069 * k : 0);
    points.push(c.point(side * u, v, z));
    if (i && j) {
      const d = points.length - 1, b = d - cols - 1;
      if (side > 0) indices.push(b - 1, b, d, b - 1, d, d - 1);
      else indices.push(b - 1, d, b, b - 1, d - 1, d);
    }
  }
  c.kit.smoothSurface(points, new Uint16Array(indices));
  // A turned edge gives the mantle a visible thickness at the knee.
  for (let j = 0; j < cols; j++) {
    const p = points[j], q = points[j + 1], back = c.point(0, .38, 0);
    c.kit.quad(p, q, q.clone().lerp(back, .18), p.clone().lerp(back, .18), c.out);
  }
}

function mantle(c: Sculpt, side: number, y: number, width: number) {
  loft(c, [[y, side * .074, -.052, width * .56, .05], [.36, side * .041, -.052, width, .058],
    [.56, side * .037, -.045, width * .938, .092], [.676, 0, -.031, .134, .081],
    [.713, 0, -.031, .134, .076], [.739, -.005, -.029, .119, .068],
    [.766, -.007, -.027, .08, .056], [.779, -.007, -.024, .053, .041]], 18, .056, .44);
  for (const i of [0, 1, 2]) {
    const w = width + .008 * i;
    leaf(c, [[side * .103, .678, .012, .008], [side * w, .532, .034, .023],
      [side * (w + .023 - .016 * i), .353, .016, .018], [side * (.091 + .015 * i), y + .018 * i, -.028, .004]], .02);
  }
}

/** Let the weight of the mantle pull towards one shoulder. The
 * upper chest remains broad, with a few short creases at the waist. */
function tunic(c: Sculpt, side: number) {
  const bell = (v: number) => Math.exp(-v * v);
  skin(c, Array.from({ length: 28 }, (_, i) => Array.from({ length: 32 }, (_, j) => {
    const a = j * tau / 32, u = Math.sin(a), front = Math.max(0, Math.cos(a)), v = u * side;
    const t = i / 27, y = .538 + .244 * t - .009 * v * t;
    const chest = bell((t - .62) / .38), shoulder = bell((t - .769) / .138);
    const w = .085 + .018 * chest + .016 * shoulder - .043 * t ** 13;
    const d = .07 + .02 * chest - .027 * t ** 9;
    const pinch = (q: number) => bell(q) - .72 * bell((q - 1.15) * 1.2);
    const pull = .007 * pinch((y - .637 - .072 * v - .019 * v * v) / .016) * bell((v - .302) / .69);
    const tuck = .006 * pinch((y - .604 + .037 * v) / .012) * bell((v + .586) / .4);
    const gather = .004 * (bell((v + .2 + t * .8) / .22) - bell((v + t * .6) / .13)) * bell((t - .176) / .28);
    return c.point(w * u + side * (.005 - .012 * t), y, d * Math.cos(a) + front * (pull + tuck + gather));
  })));
}

/** Narrow fold at the waist, then the crossing ends of the overgarment.
 * The far end falls behind the near one, exposing the long underskirt. */
function gatheredCloth(c: Sculpt, side: number) {
  const cols = 28;
  for (const far of [true, false]) {
    const rows = far ? 16 : 22, points = [], indices = [];
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const t = j / cols, q = i / rows, a = (t - .5) * 3.32, u = Math.sin(a);
      const f = Math.max(0, Math.cos(a)), across = .5 + .5 * u;
      const top = far ? .424 : .554 - .005 * u - .001 * f + .003 * Math.sin(5 * t);
      const low = far ? .37 - .19 * across ** 1.42 : .236 + .238 * across ** 2 - .022 * f;
      const y = low + (top - low) * q;
      const tuck = (k: number) => Math.exp(-k * k) - .72 * Math.exp(-((k - 1.3) ** 2) * 1.9);
      const fold = (.3 + .7 * f) * (.011 * tuck((q - .217 - .166 * t) / .112)
        + .0088 * tuck((q - .448 - .153 * u) / .084) * (1 - .5 * u)
        + .005 * tuck((q - .711 + .088 * Math.sin(5 * t)) / .093) * f);
      const width = (far ? .089 : .105) + .006 * q + fold - .023 * q ** 6;
      const bulge = far ? .082 - .018 * q ** 5 : .108 + .003 * Math.sin(q * Math.PI) - .011 * q ** 3 - .032 * q ** 9;
      points.push(c.point(side * (width * u + .007 * q), y, .004 + (bulge + fold) * Math.cos(a)));
      if (i && j) {
        const d = points.length - 1, b = d - cols - 1;
        if (side > 0) indices.push(b - 1, b, d, b - 1, d, d - 1);
        else indices.push(b - 1, d, b, b - 1, d - 1, d);
      }
    }
    c.kit.smoothSurface(points, new Uint16Array(indices));
    for (const r of [0, rows]) for (let j = 0; j < cols; j++) {
      const p = points[r * (cols + 1) + j], q = points[r * (cols + 1) + j + 1];
      const back = c.point(0, r ? .521 : .381, 0);
      c.kit.quad(p, q, q.clone().lerp(back, .39), p.clone().lerp(back, .39), c.out);
    }
  }
}

function robe(c: Sculpt, side: number, kind: Subject) {
  const short = kind === 'theology' || kind === 'medicine', support = kind === 'support';
  const crest = kind === 'university' || kind === 'wisdom';
  const sections = [
    [.012, .116, .092], [.028, .121, .098], [.046, .114, .093], [.079, .102, .096],
    [.161, .095, .09], [.249, .096, .095], [.322, .101, .089], [.419, .109, .09],
    [.476, .112, .088], [.536, .099, .079], [.565, .091, .071],
  ];
  skin(c, sections.map(([v,w,d]) => Array.from({length: 48}, (_, i) => {
    const a = i * tau / 48, hip = Math.sin(v * 7.7) * .013;
    const bias = Math.sin(a * 2 + v * 3) * .24 + side * (.447 - v) * .718;
    const fold = Math.cos(10 * a + bias * 4) + .39 * Math.sin(7 * a + v * 9 + side);
    const k = v < .52 ? .081 + .039 * Math.cos(v * 16) : .032;
    const r = 1 + k * fold * (crest ? .36 : 1);
    const edge = v < .08 ? .006 * Math.cos(5 * a + .09 / (v + .01)) + .005 * fold : 0;
    const knee = Math.max(0, Math.cos(a - .42 * side)) ** 9 * .023 * Math.exp(-((v - .26) ** 2) / .008);
    if (crest) {
      // The forward knee breaks the straight fall of the robe to the left.
      const bend = Math.exp(-(((v - .24) / .16) ** 2));
      const raised = Math.max(0, Math.cos(a + .51)) ** 9;
      const seam = Math.max(0, Math.cos(a - .11 - .61 * (v - .38))) ** 37;
      return c.point(w * Math.sin(a) * r - .01 * bend, v + edge * .3,
        d * Math.cos(a) * r + .042 * raised * bend - .023 * seam);
    }
    // Keep the underskirt within the overlapping fabric. Its knee and
    // individual ridges must not break through the layer above it.
    const wrap = kind === 'law' || kind === 'canons';
    const covered = wrap ? Math.min(1, Math.max(0, (v - .163) * 11)) :
      short ? Math.min(1, Math.max(0, (v - .247) * 12)) : 0;
    const width = support ? .815 : 1 - .146 * covered;
    const lower = width * (d * Math.cos(a) * r + knee * (1 - .9 * covered));
    return c.point(width * w * Math.sin(a) * r - side * hip * (1 - covered), v + edge, lower);
  })));
  if (short) {
    // The hem follows the flared cloth, including the small offsets of
    // its pleats. A free-standing cord would disappear into each ridge.
    loft(c, [[.311, -.007, .01, .13, .099], [.315, -.007, .01, .138, .106],
      [.321, -.007, .01, .138, .106], [.327, -.007, .01, .133, .103],
      [.338, -.007, .01, .131, .103], [.342, -.007, .01, .133, .106],
      [.347, -.007, .01, .131, .105], [.353, -.007, .01, .128, .103],
      [.471, .004, .003, .115, .092], [.525, .002, 0, .102, .084],
      [.558, 0, 0, .094, .078]], 32, .03);
  }
  if (support) torso(c, supportPose(side));
  else tunic(c, side);
  if (support) {
    skin(c, [[.547, .08, .069], [.55, .085, .075], [.556, .086, .076],
      [.561, .083, .072], [.565, .078, .066]].map(([h, w, d]) => Array.from({ length: 32 }, (_, j) => {
      const t = tau * j / 32, u = Math.sin(t);
      return c.point(w * u + .006 * side, h - .006 * side * u + .002 * Math.sin(2 * t), d * Math.cos(t) - .003);
    })));
    return;
  }
  loft(c, [[.55, 0, .003, .104, .085], [.555, 0, .003, .107, .087],
    [.563, 0, .002, .106, .087], [.568, 0, .002, .1, .079]], 28);
  if (kind === 'law' || kind === 'theology') {
    loft(c, [[.752, 0, 0, .059, .057], [.769, 0, .006, .074, .063], [.789, 0, .005, .051, .059]], 28, .032);
  }
}

function regalia(c: Sculpt, court: boolean) {
  // The covers are close to horizontal and rest on the upturned palm.
  const tilt = court ? .12 : .52;
  const corner = (x: number, y: number, z: number) => c.point(
    -.116 + x * Math.cos(tilt) + y * Math.sin(tilt),
    .665 - x * Math.sin(tilt) + y * Math.cos(tilt) + z * .23, .137 + z);
  const unit = c.point(1, 0, 0).distanceTo(c.point(0, 0, 0));
  for (const layer of [-1, 0, 1]) {
    const w = layer ? .071 : .067;
    c.kit.beam(corner(-w, layer * .019, 0), corner(w, layer * .019, 0),
      (layer ? .006 : .034) * unit, (layer ? .087 : .082) * unit, c.out);
  }
  const lower = court ? .494 : .459;
  loft(c, [[lower, .097, .155, .035, .031], [lower + .008, .097, .155, .037, .033],
    [lower + .032, .102, .149, .022, .02], [.563, .112, .14, .016, .015],
    [.704, .127, .114, .014, .014], [.749, .131, .104, .022, .021],
    [.765, .131, .104, .019, .018]], 14);
  for (const line of [-1, 0, 1]) {
    const r = .061 * (line ? .732 : 1);
    sweep(c, Array.from({ length: 13 }, (_, i) => {
      const t = tau * i / 12;
      return [.131 + Math.sin(t) * r, .812 + Math.cos(t) * .063, .104 + line * Math.sin(t) * .041, .006];
    }), 4);
  }
  oval(c, .131, .812, .106, .063, .023, .007, 14);
}

/** The visible line from foot to finial, in statue coordinates. The
 * shaft, raised collars and fingers all share this one straight axis. */
export function royalStaff(joao: boolean) {
  const foot: Point = joao ? [.029, .447, .157] : [-.043, .476, .148];
  const tip: Point = joao ? [.144, .814, .146] : [-.151, .809, .152];
  const at = (t: number): Point => [
    foot[0] + (tip[0] - foot[0]) * t,
    foot[1] + (tip[1] - foot[1]) * t,
    foot[2] + (tip[2] - foot[2]) * t,
  ];
  return { at, grip: at(joao ? .286 : .671) };
}

function sceptre(c: Sculpt, joao: boolean) {
  const { at, grip } = royalStaff(joao);
  // Only the stepped outline is legible on the court side. The top on
  // Rua Larga is much plainer and the hand covers most of the collar.
  const profile = joao ? [
    [0, .007], [.024, .012], [.048, .012], [.062, .021], [.089, .021], [.1, .013],
    [.15, .012], [.418, .012], [.442, .018], [.502, .018], [.526, .012],
    [.719, .011], [.735, .017], [.768, .017], [.796, .013], [.84, .019],
    [.88, .021], [.92, .018], [.956, .009], [.982, .01], [1, .005],
  ] : [[0, .011], [.027, .014], [.084, .013], [.643, .012], [.758, .013], [.774, .019],
    [.814, .019], [.834, .014], [.947, .015], [.986, .012], [1, .006]];
  sweep(c, profile.map(([t, r]) => [...at(t), r]), 12);
  return grip;
}

/** The court photo shows the guard almost end-on, immediately below
 * the hand on the staff. The foreshortening is clear, the hidden end
 * isn't. Do not copy this hilt into the much worn street-side carving. */
function sword(c: Sculpt, joao: boolean) {
  if (!joao) {
    // Only the narrow edge behind Dinis's leg is legible below the wrap.
    sweep(c, [[.075, .047, -.013, .008], [.097, .127, .001, .012],
      [.127, .234, .009, .014], [.144, .316, .015, .014], [.132, .389, .023, .009]], 9);
    return;
  }
  // The scabbard is slightly flattened and leans towards the foot.
  loft(c, [[.008, .129, .079, .006, .005], [.042, .131, .08, .01, .008],
    [.294, .145, .099, .014, .01], [.316, .146, .101, .016, .011],
    [.321, .146, .102, .017, .012], [.327, .146, .102, .015, .011],
    [.496, .149, .115, .018, .013], [.536, .148, .121, .017, .014]], 12);
  // The portion at the hip passes behind the turned end of the belt.
  // Leave the short foreshortened guard clear of this diagonal edge.
  const ends = [[.079, .482, .489, .139], [.104, .463, .504, .137],
    [.134, .432, .508, .138], [.152, .413, .504, .137], [.165, .398, .49, .128]];
  const belt = ends.map(([x, low, high, d]) => [
    c.point(x, low, d - .019), c.point(x, low, d),
    c.point(x, low + .006, d + .004), c.point(x, low + .012, d),
    c.point(x, high, d - .003), c.point(x, high, d - .023),
  ]);
  const edge = belt[belt.length - 1];
  for (let i = 1; i < belt.length; i++) for (let j = 1; j < edge.length; j++) {
    const p = belt[i - 1], q = belt[i];
    c.kit.quad(p[j - 1], q[j - 1], q[j], p[j], c.out);
  }
  c.kit.fan(edge, c.point(1, 0, 0).sub(c.point(0, 0, 0)));
  // Grip and rounded pommel. Keep the two shoulders of the guard
  // short in elevation. Its near end turns down over the scabbard.
  loft(c, [[.521, .148, .122, .018, .016], [.539, .148, .122, .019, .017],
    [.548, .149, .122, .012, .012], [.594, .15, .12, .012, .011],
    [.602, .15, .12, .015, .015], [.611, .15, .12, .011, .011]], 16);
  loft(c, [[.607, .15, .12, .012, .012], [.613, .15, .12, .019, .018],
    [.623, .15, .12, .022, .021], [.634, .15, .12, .019, .018],
    [.642, .15, .12, .012, .011], [.645, .15, .12, .008, .008],
    [.648, .15, .12, .011, .011], [.652, .15, .12, .01, .01],
    [.658, .15, .12, .005, .005]], 16, .121);
  sweep(c, [[.151, .532, .092, .01], [.15, .54, .111, .014], [.148, .54, .129, .016],
    [.145, .538, .141, .016], [.143, .536, .15, .015], [.141, .532, .156, .012],
    [.14, .526, .16, .009], [.14, .522, .163, .01], [.14, .517, .164, .012],
    [.14, .509, .165, .009], [.14, .505, .165, .005]], 12);
}

/** A broad band passes beneath the king's hand. Turn the upper and
 * lower edges back into the waist, with the scabbard behind the band. */
function baldric(c: Sculpt, joao: boolean) {
  const edge = [[-.004, -.026], [0, -.006], [.064, .002], [.17, .006],
    [.3, .003], [.39, -.004], [.43, -.005], [.49, .002],
    [.68, .006], [.9, .004], [1, -.004], [1.01, -.036]];
  const rows = edge.map(([t, raise]) => Array.from({ length: 32 }, (_, i) => {
    const a = i * tau / 32, u = Math.sin(a), front = Math.max(0, Math.cos(a));
    const fall = joao ? .054 * u + .036 * u * u : -.025 * u;
    const gather = joao ? .009 * u * (1 - t) : .014 * t * front * front;
    const v = .442 + fall + .067 * t + .007 * Math.cos(3 * a + t) + gather;
    const volume = (1 - t) * .009;
    return c.point((.125 + raise + volume) * u, v,
      (.135 + raise + volume) * Math.cos(a) + .002 * front * Math.sin(4 * a));
  }));
  skin(c, rows);
}

function monarch(c: Sculpt, joao: boolean) {
  mantle(c, 1, .034, .138);
  for (const side of [-1, 1]) {
    const forward = joao ? side < 0 : side > 0;
    const stride = forward ? .067 : -.021;
    // The knee is part of the continuous outline of the greave. A
    // separate raised ridge used to poke out of both knees as a spike.
    const sections = [
      [.006, .039, .035, .066], [.014, .042, .036, .072],
      [.03, .04, .033, .069], [.044, .035, .016, .049],
      [.061, .031, 0, .036], [.086, .028, 0, .034],
      [.149, .034, -.003, .041], [.183, .038, -.003, .044],
      [.213, .036, .002, .041], [.224, .038, .009, .044],
      [.24, .041, .014, .046], [.261, .042, .013, .045],
      [.283, .04, .009, .042], [.325, .046, .003, .052],
      [.423, .057, 0, .064],
    ];
    const rings = sections.map(([h, w, z, depth]) => Array.from({ length: 14 }, (_, k) => {
      const t = tau * k / 14, toe = Math.max(0, 1 - h / .064);
      const x = side * (.056 + .007 * h + .006 * toe) + w * Math.sin(t);
      const lean = stride * Math.min(1, (.453 - h) / .205);
      const ridge = k === 0 && h > .06 && h < .268 ? .004 : 0;
      return c.point(x, h, z + lean + depth * Math.cos(t) + ridge);
    }));
    skin(c, rings);
    c.kit.fan(rings[0], c.point(0, -1, 0).sub(c.point(0, 0, 0)));
  }
  // Narrow, bevelled joints separate the broad faces of the skirt.
  // The lower edge follows the step rather than scalloping at every joint.
  const plates = [[.346, .133, .114], [.35, .145, .123], [.36, .144, .124],
    [.425, .13, .112], [.503, .102, .093]];
  const joint = [[0, .011], [.053, .003], [.113, 0], [.51, .001], [.887, 0], [.947, .003]];
  const panels = 14;
  skin(c, plates.map(([y, w, d]) => Array.from({ length: panels * joint.length }, (_, j) => {
    const [t, depth] = joint[j % joint.length];
    const a = (Math.floor(j / joint.length) + t) * tau / panels;
    const u = Math.sin(a), front = Math.max(0, Math.cos(a));
    const step = (joao ? -1 : 1) * u * front;
    const lift = .015 * step + .009 * front * front + (joao ? 0 : .008 * u);
    const cut = depth * (joao ? 1 : .58);
    return c.point((w - cut) * u, y + lift, .006 + (d - cut + .016 * step) * Math.cos(a));
  })));
  // The breastplate curves in towards the belt. The shoulder end of
  // João's mantle falls to his raised hand, leaving the other side clear.
  loft(c, [[.447, 0, .002, .106, .09], [.54, 0, .005, .092, .089],
    [.608, 0, .004, .102, .104], [.667, 0, .005, .119, .108],
    [.734, 0, 0, .127, .092], [.778, 0, -.01, .068, .069]], 28);
  const grip = sceptre(c, joao);
  if (joao) {
    arm(c, [.096, .716, .014], [.134, .557, .052], [.102, .534, .122], grip, 'staff');
    arm(c, [-.097, .718, .019], [-.151, .583, .056], [-.133, .617, .126],
      [-.122, .642, .146], 'open', false);
    loft(c, [[.647, -.116, .047, .035, .035], [.671, -.088, .044, .058, .047],
      [.698, -.056, .031, .092, .071], [.735, .011, .008, .119, .092],
      [.758, .022, -.007, .071, .082], [.776, .016, -.008, .045, .07]], 22);
    sweep(c, [[-.13, .664, .083, .005], [-.093, .66, .101, .007], [-.065, .672, .111, .008],
      [-.036, .699, .111, .008], [.001, .716, .107, .005]], 8);
    // Small circular clasp and a plain ridge down the centre of the cuirass.
    oval(c, .002, .717, .111, .016, .014, .004, 18);
    sweep(c, [[.002, .717, .101, .017], [.002, .717, .11, .016], [.002, .717, .115, .009]], 12);
    leaf(c, [[.003, .705, .105, .004], [.008, .644, .111, .007],
      [.009, .601, .107, .006], [.014, .534, .091, .002]], .006);
    sweep(c, [[-.079, .651, .079, .002], [-.061, .62, .095, .003], [-.032, .59, .104, .003],
      [.012, .558, .102, .003], [.042, .544, .095, .003], [.081, .527, .067, .002]], 6);
    leaf(c, [[.002, .704, .104, .007], [.036, .67, .108, .011],
      [.087, .632, .08, .01], [.118, .61, .043, .006]], .009);
  } else {
    arm(c, [.098, .716, .019], [.147, .61, .056], [.084, .557, .119], [.071, .532, .132], 'rest');
    arm(c, [-.103, .714, .014], [-.154, .574, .047], [-.134, .632, .125], grip, 'staff', false);
    // The pendant is low and off-centre, where the two strands meet.
    for (const s of [-1, 1]) sweep(c, [[s * .079, .754, .057, .005],
      [s * .07, .711, .087, .006], [s * .055, .666, .106, .006],
      [s * .028 - .013, .609, .109, .006], [-.02, .576, .106, .005]], 8);
    leaf(c, [[-.02, .601, .106, .011], [-.018, .566, .115, .007], [-.019, .537, .105, .012]], .009);
    leaf(c, [[-.049, .568, .106, .009], [-.018, .568, .114, .006], [.012, .568, .11, .009]], .009);
  }
  // The diagonal strap on Dinis runs under the pendant.
  if (!joao) leaf(c, [[-.105, .734, .062, .009], [-.067, .651, .091, .011], [-.016, .574, .098, .011],
    [.06, .512, .091, .009], [.114, .464, .069, .007]], .009);
  baldric(c, joao);
  sword(c, joao);
  portrait(c, -.008, .866, .024, joao ? 'joao' : 'dinis', 1);
}

export function figure(f: Facade, x: number, y: number, d: number, h: number, kind: Subject, side = 1) {
  const local = carving(f, x, y, d, h);
  // Weight shifts through the hips in the two worn street figures.
  // Apply it to the whole figure so the book follows the wrist.
  const lean = kind === 'law' ? .062 : kind === 'medicine' ? -.028 : 0;
  const c: Sculpt = lean ? { ...local, point: (u, v, z) =>
    local.point(u + lean * (v - .24), v, z) } : local;
  c.kit.material = 'stone';
  if (kind === 'dinis' || kind === 'joao') return monarch(c, kind === 'joao');
  const king = kind === 'wisdom' || kind === 'university', support = kind === 'support', seated = kind === 'seated';
  const s = support || seated ? side : kind === 'medicine' || kind === 'theology' ? -1 : 1;
  if (seated) {
    // One hand at the lap, the other resting beyond the broken pediment.
    loft(c, [[.068, s * .132, .043, .108, .085], [.297, s * .047, .07, .171, .113],
      [.4, 0, .034, .163, .134], [.511, 0, 0, .122, .103],
      [.59, -.014 * s, .008, .132, .107], [.645, -.024 * s, .01, .144, .111],
      [.683, -.028 * s, .009, .158, .098], [.709, -.032 * s, .005, .145, .085],
      [.731, -.032 * s, .001, .101, .064], [.759, -.033 * s, 0, .054, .05]], 24, .034, .16 * s);
    drape(c, s, .531, .161, 4, true);
    arm(c, [.088 * s, .68, .017], [.203 * s, .584, .048], [.305 * s, .506, .102], [.326 * s, .467, .122], s > 0 ? 'staff' : 'rest');
    arm(c, [-.14 * s, .674, .019], [-.178 * s, .529, .082],
      s > 0 ? [-.136, .623, .139] : [.081, .49, .177], s > 0 ? [-.106, .65, .146] : [.05, .485, .189], s > 0 ? 'book' : 'rest');
    // Cloth lies over the knee in a single sheet and drops behind the scroll.
    const knee = [[.025, .258, .047, .047, .036], [.073, .245, .072, .057, .044],
      [.16, .226, .094, .063, .047], [.257, .187, .116, .072, .05],
      [.335, .152, .124, .077, .059], [.39, .124, .116, .08, .073],
      [.44, .103, .091, .076, .075], [.48, .074, .063, .072, .06]];
    skin(c, knee.map(([y, x, z, w, d]) => Array.from({ length: 32 }, (_, j) => {
      const t = tau * j / 32, a = t + s * y * .92;
      const fold = .008 * Math.cos(5 * a + y * 1.7) + .004 * Math.sin(8 * a);
      return c.point(s * x + w * Math.sin(t), y, z + (d + fold) * Math.cos(t));
    })));
    if (s > 0) sweep(c, [[.296, .027, .056, .019], [.33, .456, .115, .013]], 6);
    else {
      // Small attendant beside the seated figure at the left.
      loft(c, [[.178, -.293, .085, .047, .055], [.276, -.335, .101, .031, .03],
        [.334, -.334, .092, .054, .047], [.373, -.332, .082, .033, .031]], 10);
      for (const k of [-1, 1]) {
        sweep(c, [[-.301 + k * .023, .206, .085, .029], [-.269 + k * .024, .128, .123, .021],
          [-.294 + k * .031, .059, .084, .019], [-.308 + k * .037, .033, .072, .012],
          [-.283 + k * .039, .023, .094, .014]], 8);
      }
      sweep(c, [[-.334, .347, .106, .019], [-.278, .319, .14, .019], [-.171, .36, .144, .014]], 8);
      loft(c, [[.407, .12, .153, .031, .036], [.455, .116, .156, .062, .05],
        [.507, .105, .159, .046, .044], [.55, .108, .165, .053, .05],
        [.574, .105, .16, .046, .04], [.604, .115, .165, .028, .03]], 16);
      sweep(c, [[.084, .557, .175, .02], [.047, .544, .191, .017],
        [.014, .562, .173, .014], [-.002, .568, .157, .01]], 9);
      sweep(c, [[.143, .557, .171, .018], [.174, .516, .195, .016],
        [.167, .493, .205, .014], [.156, .474, .21, .01]], 9);
      // The small heads are very worn. Keep the taper of the jaw and
      // the brow in the silhouette, without drawing a mouth or eyes.
      for (const [x, y, d, turn] of [[-.325, .406, .099, 1], [.121, .631, .166, -1]]) {
        loft(c, [[y - .045, x + turn * .014, d + .013, .021, .023],
          [y - .033, x + turn * .011, d + .009, .035, .038],
          [y - .008, x + turn * .007, d + .003, .043, .048],
          [y + .012, x, d, .044, .049], [y + .033, x, d - .004, .041, .043],
          [y + .047, x - turn * .003, d - .007, .03, .031],
          [y + .054, x - turn * .005, d - .007, .016, .018]], 15);
        leaf(c, [[x + turn * .014, y + .009, d + .045, .004],
          [x + turn * .018, y - .007, d + .049, .007],
          [x + turn * .019, y - .015, d + .046, .004]], .006);
      }
    }
    portrait(c, -.033 * s, .842, .031, kind, s);
    return;
  }
  robe(c, s, kind);
  if (!support) mantle(c, s, .107, .128);
  if (support) gatheredCloth(c, s);
  else if (kind === 'law' || kind === 'canons') drape(c, kind === 'law' ? -1 : s, .487, .115, 4);
  const hx = support ? supportPose(s).axis : -.006;
  portrait(c, hx, king ? .866 : support ? .86 : .878, support ? .005 : .016, kind, s);
  if (support) {
    const pose = supportPose(s);
    for (const limb of [pose.raised, pose.low]) {
      supportArm(c, limb);
      sleeveDrape(c, limb, limb === pose.raised ? .986 : .957, .972);
    }
    bracingHand(c, pose);
    restingHand(c, pose);
    abacus(c, pose);
  } else {
    const theology = kind === 'theology', canons = kind === 'canons', law = kind === 'law';
    const high = theology || canons;
    const medicine = kind === 'medicine';
    const wrist: Point = theology ? [-.154, .755, .114] : canons ? [-.136, .749, .103] :
      king ? [-.132, .581, .14] : law ? [-.129, .663, .114] : [-.116, .573, .102];
    const hand: Point = theology ? [-.146, .785, .121] : canons ? [-.113, .77, .12] :
      king ? [-.12, .615, .176] : law ? [-.122, .69, .119] : [-.096, .56, .108];
    arm(c, [-.092, .718, .009], [high ? -.145 : -.14, high ? .614 : king ? .538 : .595, .048],
      wrist, hand, theology ? 'point' : canons ? 'grasp' : king ? 'volume' : 'worn', !high);
    const rightWrist: Point = law ? [.145, .653, .136] : canons ? [.142, .563, .13] :
      king ? [.133, .586, .119] : medicine ? [.116, .643, .111] : [.132, .568, .137];
    const rightHand: Point = law ? [.126, .677, .154] : canons ? [.124, .569, .159] :
      king ? [.115, .585, .136] : medicine ? [.107, .654, .114] : [.113, .578, .159];
    arm(c, [.091, .716, .001], [.143, .596, .051], rightWrist, rightHand,
      canons ? 'tray' : king ? 'staff' : medicine ? 'worn' : 'book');
    if (law || theology) book(c, law ? .093 : .104, law ? .684 : .657, .124, law ? .62 : .293);
    if (king) regalia(c, kind === 'wisdom');
    if (canons) {
      loft(c, [[.584, .132, .163, .094, .079], [.608, .132, .163, .094, .079]], 10);
      for (let i = 0; i < 3; i++) {
        const a = .604 + .052 * i, w = .056 - .004 * i;
        loft(c, [[a, .131, .167, w, w], [a + .04, .131, .167, w, w],
          [a + .051, .131, .167, w + .008, w + .008]], 9);
      }
    }
  }
}
