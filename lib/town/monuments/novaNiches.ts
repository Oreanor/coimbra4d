import type { Detail, Facade } from './modernParts.ts';
import { facade, v3 } from './modernParts.ts';
import type { V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** The niches of the front of the New Cathedral, off Conway's photographs (makers-366 from below, makers-363 straight on): the middle of the
 * opening, half its width, how deep; the lower and the upper one. Their heights over the floor: three photographs set upright through their cameras, dossiers/se-nova-church.md. Their shells and consoles are read off a visitor's panorama of 2019,
 * see dossiers/se-nova-sculpture.md. The lower statues stand on a drum up to `plinth`. */
export const NICHE = { u: 10.07, half: .385, deep: .4, low: { sole: 7.8, plinth: 7.98, spring: 9.7, top: 10.4 }, high: { sole: 12.05, spring: 14.4, top: 15.25 } } as const;
type Step = readonly [half: number, out: number, y: number];

/** A moulding on the face with its returns: half its width, how far out, how high; from below. */
function tray(f: Facade, u: number, rows: readonly Step[]) {
  const { kit, at, out } = f, side = at(1, 0, 0).sub(at(0, 0, 0));
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, d, y] = rows[i], [b, e, z] = rows[i + 1];
    if (y !== z || d !== e) kit.quad(at(u - a, y, d), at(u + a, y, d), at(u + b, z, e), at(u - b, z, e), out.clone().multiplyScalar(z - y).addScaledVector(UP, d - e));
    if (y !== z || a !== b) for (const s of [-1, 1]) kit.quad(at(u + s * a, y, 0), at(u + s * a, y, d), at(u + s * b, z, e), at(u + s * b, z, 0), side.clone().multiplyScalar(s * (z - y)).addScaledVector(UP, a - b));
  }
  const [a, d, y] = rows[0], [b, e, z] = rows[rows.length - 1];
  kit.quad(at(u - a, y, 0), at(u + a, y, 0), at(u + a, y, d), at(u - a, y, d), DOWN); kit.quad(at(u - b, z, 0), at(u + b, z, 0), at(u + b, z, e), at(u - b, z, e), UP);
}
type Turn = readonly [radius: number, y: number];
/** A body turned about an upright axis `axis` out of the face: radius and height from below; `whole`, or only what stands before the wall. `lobes`: how
 * many gadroons go round it, `swell`: how far they stand out of the radius, row by row. */
function turned(f: Facade, u: number, axis: number, rows: readonly Turn[], n = 14, whole = false, lobes = 0, swell: readonly number[] = []) {
  const { kit, at } = f, points: V3[] = [], ids: number[] = [], w = whole ? n : n + 1, from = whole ? 0 : -.35, span = whole ? Math.PI * 2 : Math.PI + .7;
  rows.forEach(([r, y], i) => { for (let k = 0; k < w; k++) { const a = from + k / n * span, q = r * (1 + (lobes ? (swell[i] ?? 0) * (Math.abs(Math.sin((a - from) / span * lobes * Math.PI)) - .5) : 0)); points.push(at(u + Math.cos(a) * q, y, axis + Math.sin(a) * q)); } });
  // at() may turn the plan over: the faces look away from the axis
  const [a, b, c] = [at(0, 0, 0), at(1, 0, 0), at(0, 0, 1)], flip = b.sub(a).cross(c.sub(a)).y > 0;
  for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) { const p = i * w + k, q = i * w + (k + 1) % w, v = p + w, z = q + w; ids.push(...(flip ? [p, q, z, p, z, v] : [p, z, q, p, v, z])); }
  kit.smoothSurface(points, new Uint16Array(ids));
}

/** The wall between two flat piers with its two hollows. */
export function nicheWall(f: Facade, s: number, u0: number, u1: number, y0: number, y1: number) {
  const { u, half, deep, low, high } = NICHE, { kit, at } = f, n = 12, cut = (low.top + high.sole) / 2;
  for (const [o, a, b] of [[low, y0, cut], [high, cut, y1]] as const) {
    f.wall(Math.min(s * u0, s * u1), Math.max(s * u0, s * u1), a, b, [{ u: s * u, half, y0: o.sole, spring: o.spring, rise: half }], n);
    // a half-round hollow; over it a shell, its flutes going out from the back to the arch, and a moulding along its foot
    const m = 12, round = (i: number, r: number, y: number) => at(s * u + Math.cos(i / m * Math.PI) * half * r, y, -Math.sin(i / m * Math.PI) * deep * r), point = round, inward = (i: number, y: number, r = 1) => at(s * u, y, 0).sub(point(i, r, y)), keep = kit.material;
    kit.material = 'stoneOld';
    const lift = .09, head = (i: number) => o.spring + lift * Math.sin(i / m * Math.PI);
    for (let i = 0; i < m; i++) kit.quad(point(i, 1, o.sole), point(i + 1, 1, o.sole), point(i + 1, 1, head(i + 1)), point(i, 1, head(i)), inward(i + .5, o.sole));
    const flutes = 9, fine = 3, rows = 6, N = flutes * fine, cup: V3[] = [], ids: number[] = [];
    for (let j = 0; j <= rows; j++) for (let k = 0; k <= N; k++) {
      const q = j / rows * Math.PI / 2, a = k / N * Math.PI, rib = j === rows ? 1 : 1 - .16 * Math.sin(q) ** 1.5 * (1 - Math.abs(Math.sin(a * flutes)));
      cup.push(at(s * u + Math.cos(a) * Math.sin(q) * half * rib, o.spring + lift * Math.cos(q) + Math.sin(a) * Math.sin(q) * half * rib, -Math.cos(q) * deep * rib));
    }
    const [c0, c1, c2] = [cup[N + 1], cup[N + 2], cup[2 * N + 2]], flip = c1.clone().sub(c0).cross(c2.clone().sub(c0)).dot(at(s * u, o.spring + .1, .2).sub(c0)) < 0;
    for (let j = 0; j < rows; j++) for (let k = 0; k < N; k++) { const p = j * (N + 1) + k, q = p + 1, v = p + N + 1, w = v + 1; ids.push(...(flip ? [p, w, q, p, v, w] : [p, q, w, p, w, v])); }
    kit.smoothSurface(cup, new Uint16Array(ids));
    const foot: readonly (readonly [number, number])[] = [[1, -.05], [.93, -.04], [.93, -.005], [.87, .02], [.84, .04], [.84, .09], [.9, .105], [1, .11]];
    kit.material = 'stone';
    for (let i = 0; i < m; i++) for (let j = 0; j + 1 < foot.length; j++) { const [[a, y], [b, z]] = [foot[j], foot[j + 1]], out = inward(i + .5, 0).setY(0).normalize(); kit.quad(round(i, a, o.spring + y), round(i + 1, a, o.spring + y), round(i + 1, b, o.spring + z), round(i, b, o.spring + z), out.multiplyScalar(z - y).addScaledVector(UP, (b - a) * half)); }
    kit.material = 'stoneOld';
    kit.fan(Array.from({ length: m + 1 }, (_, i) => point(i, 1, o.sole)), UP); kit.material = keep;
  }
}

/** The stone frames, consoles and cornices of the two niches on one side, or the masses of their statues for the distance. */
export function novaNiches(f: Facade, s: number, detail: Detail) {
  if (detail === 2) return;
  const { half, low, high } = NICHE, u = s * NICHE.u, { kit } = f, keep = kit.material;
  if (detail) {
    for (const [o, h, y] of [[low, 1.7, low.plinth], [high, 2.45, 12.06]] as const) {
      kit.material = 'stoneDark'; f.fill({ u, half, y0: o.sole, spring: o.spring, rise: half }, .02, 3); kit.material = 'stone'; f.block(u - .76, u + .76, o.sole - .17, o.sole, 0, .44);
      const p = f.at(u, 0, .16); kit.material = 'carvedNova'; robed(kit, p.x, p.z, y, h, detail);
    }
    kit.material = 'stone'; f.block(u - .8, u + .8, 15.1, 15.25, 0, .37); kit.material = keep; return;
  }
  const g = facade(kit, f.at(0, 0, .05).x, f.at(0, 0, .05).z, f.out.x, f.out.z), n = 12;
  for (const [o, wide, top] of [[low, .68, low.top], [high, .67, 14.94]] as const) {
    const arch = { u, half, y0: o.sole, spring: o.spring, rise: half };
    kit.material = 'stone';
    g.wall(u - wide, u + wide, o.sole, top, [arch], n, { depth: .05, reveal: 'stone' });
    for (const q of [-1, 1]) kit.quad(f.at(u + q * wide, o.sole, 0), f.at(u + q * wide, top, 0), f.at(u + q * wide, top, .05), f.at(u + q * wide, o.sole, .05), f.at(q, 0, 0).sub(f.at(0, 0, 0)));
    const strip = (a: number, b: number, y0: number, y1: number, d = .035) => { for (const q of [-1, 1]) g.block(Math.min(u + q * a, u + q * b), Math.max(u + q * a, u + q * b), y0, y1, 0, d); };
    if (o === low) {
      strip(wide - .06, wide, o.sole, top); strip(half, half + .035, o.sole, 9.62);
      for (const q of [-1, 1]) tray(g, u + q * .545, [[.15, .05, 9.59], [.16, .09, 9.65], [.175, .13, 9.68], [.175, .13, 9.77], [.165, .12, 9.79]]);
      g.surround({ ...arch, y0: o.spring + .09, half: half + .05, rise: half + .05 }, .06, .035, n, false);
      // the sill on two hollowed blocks; between them a gadrooned bowl with its knob, on it the drum the statue stands on, set with diamonds
      for (const q of [-1, 1]) {
        tray(f, u + q * .57, [[.19, .3, 7.65], [.2, .33, 7.67], [.2, .37, 7.7], [.2, .37, 7.76], [.19, .36, 7.8]]);
        tray(f, u + q * .57, [[.18, .13, 7.43], [.18, .16, 7.435], [.18, .16, 7.46], [.165, .13, 7.475], [.165, .13, 7.52], [.165, .19, 7.57], [.165, .28, 7.61], [.18, .31, 7.62], [.18, .31, 7.65]]);
      }
      turned(f, u, .05, [[.004, 7.35], [.06, 7.36], [.085, 7.4], [.07, 7.46], [.065, 7.485]], 8);
      turned(f, u, .05, [[.065, 7.485], [.17, 7.5], [.27, 7.545], [.335, 7.605], [.35, 7.65]], 42, false, 14, [0, .09, .07, .055, .03]);
      turned(f, u, .05, [[.35, 7.65], [.365, 7.655], [.365, 7.68], [.35, 7.695], [.375, 7.725], [.38, 7.765], [.36, 7.785], [.36, 7.8], [.33, 7.805], [.33, low.plinth], [.01, low.plinth]], 16);
      for (let k = 0; k < 5; k++) {
const a = (k + .5) / 5 * Math.PI, w = .05 / .33, mid = 7.89, on = (o: number, y: number, r = .332) => f.at(u + Math.cos(a + o) * r, y, .05 + Math.sin(a + o) * r), tip = on(0, mid, .355), ring = [on(-w, mid), on(0, mid - .055), on(w, mid), on(0, mid + .055)];
        for (let i = 0; i < 4; i++) kit.tri(ring[i], ring[(i + 1) % 4], tip, on(0, mid, 1).sub(on(0, mid, 0)));
      }
    } else {
      strip(half, half + .04, o.sole, 14.22); strip(half + .11, half + .15, o.sole, 14.22); strip(wide - .05, wide, o.sole, top);
      for (const q of [-1, 1]) tray(g, u + q * .53, [[.14, .05, 14.18], [.15, .08, 14.21], [.15, .08, 14.24], [.135, .05, 14.26], [.135, .05, 14.34], [.155, .1, 14.38], [.165, .12, 14.4], [.165, .12, 14.45], [.155, .11, 14.46]]);
      g.surround({ ...arch, y0: o.spring + .06, half: half + .015, rise: half + .015 }, .05, .04, n, false); g.surround({ ...arch, y0: o.spring + .06, half: half + .1, rise: half + .1 }, .05, .04, n, false);
      tray(f, u, [[.69, .09, 14.9], [.7, .12, 14.95], [.73, .17, 14.98], [.79, .3, 15.05], [.81, .34, 15.07], [.81, .34, 15.19], [.83, .37, 15.25]]);
      // the console: a slab over a round bowl between two hanging acorns
      tray(f, u, [[.68, .36, 11.92], [.7, .4, 11.94], [.73, .43, 11.96], [.73, .43, 12.01], [.71, .41, 12.05]]);
      f.block(u - .6, u + .6, 11.87, 11.92, 0, .3);
      turned(f, u, .14, [[.004, 11.61], [.11, 11.62], [.2, 11.68], [.245, 11.76], [.235, 11.84], [.285, 11.858], [.295, 11.885], [.25, 11.92]], 28, false, 9, [0, .05, .07, .07, .03]);
      for (const q of [-1, 1]) turned(f, u + q * .51, .25, [[.004, 11.58], [.028, 11.592], [.018, 11.612], [.043, 11.637], [.033, 11.657], [.064, 11.685], [.1, 11.76], [.088, 11.845], [.14, 11.862], [.145, 11.885], [.11, 11.92]], 10, true);
    }
  }
  kit.material = keep;
}
