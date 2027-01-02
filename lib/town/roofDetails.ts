import { frontMoved } from './sameHouse.ts';
import { type MeshKit, type V3, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { House } from './city.ts';
import { ROOF_DETAILS } from './roofDetailsData.ts';

type P = [number, number];
/** What the CMC air photographs of 2021 and 2024 show on a roof and the street modules left out.
 * Places are metres of the plan, already moved from the leaning photograph to the walls. */
export type RoofDetails = {
  /** number of the outline in data/outlines.json.gz */ no: number;
  /** first corner of the outline, a guard against a changed plot */ at: P;
  /** covering of the whole roof where the photograph shows another than the street module draws; tile also stands for red sheet */ cover?: 'slate' | 'gravel' | 'lead' | 'tile';
  /** middle, width along the eaves, length down the slope as seen from above */
  lights?: [x: number, z: number, wide: number, long: number][];
  /** the same, dark solar panels; `count` stand side by side along the eaves */
  solar?: [x: number, z: number, wide: number, long: number, count: number][];
  /** middle, width along the eaves, depth, height over the roof on its upper side */
  flues?: [x: number, z: number, wide: number, deep: number, high: number][];
  /** the same for closed boxes without an opening on top: lift heads, hatches */
  boxes?: [x: number, z: number, wide: number, deep: number, high: number][];
  /** middle of the front, width along the eaves, height of its ridge over the roof below it, greatest length up the slope; the front looks down the slope.
   * `flat` is a level top of sheet, `tile` the same under tiles, without either it has a gable; last the finish of its walls */
  /** sheet on the walls of its dormers, with standing seams and one tall pane in the front */
  clad?: string;
  dormers?: [x: number, z: number, wide: number, high: number, long: number, top?: 'flat' | 'tile', wall?: string][];
  /** raised box under a hipped cap of light sheet, standing over the ridge: middle, width along the eaves, depth, height of its eaves and of its point over the sea, both read off the LiDAR */
  caps?: [x: number, z: number, wide: number, deep: number, eaves: number, peak: number][];
  /** round glazed lanterns on the ridge: middle, radius, height of the point over the roof at the middle */
  lanterns?: [x: number, z: number, radius: number, high: number][];
  /** terraces sunk into the roof: convex ring and the floor over the sea, read off the LiDAR */
  terraces?: { ring: P[]; floor: number }[];
};

const UP = v3(0, 1, 0), TILES = /^(tile|gravel)/;
type Face = { a: V3; b: V3; c: V3 };
type Panel = { kind: 'skylight' | 'solar'; corner: P; across: P; up: P; count?: number };
type DrawPanels = (kit: MeshKit, panels: Panel[], at: (p: readonly [number, number]) => number, detail: 0 | 1 | 2) => void;
type Tap = { emitTriangle: (a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3) => void };

const inside = ({ a, b, c }: Face, x: number, z: number) => {
  const side = (p: V3, q: V3) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
  const u = side(a, b), v = side(b, c), w = side(c, a);
  return (u >= -1e-6 && v >= -1e-6 && w >= -1e-6) || (u <= 1e-6 && v <= 1e-6 && w <= 1e-6);
};
/** Slope and height of the plane of a face. */
const planeOf = ({ a, b, c }: Face): [number, number, number] => {
  const n = b.clone().sub(a).cross(c.clone().sub(a)), p = -n.x / n.y, q = -n.z / n.y;
  return [p, q, a.y - p * a.x - q * a.z];
};

/** Parts a flat polygon with the upright plane over a line: what lies on its left as seen in the
 * plan (x right, z up) and the rest. */
const split = (poly: V3[], [ax, az]: P, [bx, bz]: P): [V3[], V3[]] => {
  const off = (p: V3) => (bx - ax) * (p.z - az) - (bz - az) * (p.x - ax), left: V3[] = [], right: V3[] = [];
  for (const [i, p] of poly.entries()) {
    const q = poly[(i + 1) % poly.length], u = off(p), v = off(q);
    if (u >= 0) left.push(p);
    if (u <= 0) right.push(p);
    if (u * v < 0) { const m = p.clone().lerp(q, u / (u - v)); left.push(m); right.push(m); }
  }
  return [left, right];
};

/** Draws the house and then sets the missing windows and flues on whatever roof came out, so the
 * list needs no knowledge of the way each street describes its roofs. */
export function withRoofDetails(kit: MeshKit, h: House, detail: 0 | 1 | 2, draw: () => void, drawPanels: DrawPanels) {
  const item = ROOF_DETAILS[h.seed], first = h.outline?.[0];
  if (!item || !first || !frontMoved(h.outline, [h.outline!.length, item.at[0], item.at[1]])) return draw();
  const spots = [...item.lights ?? [], ...item.solar ?? [], ...item.flues ?? [], ...item.boxes ?? [], ...item.dormers ?? [], ...item.caps ?? [], ...item.lanterns ?? []].map(([x, z]): P => [x, z]);
  const faces: Face[] = [], tap = kit as unknown as Tap;
  const pits = (item.terraces ?? []).map(({ ring, floor }) => {
    const area = ring.reduce((s, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return s + x * v - u * z; }, 0);
    return { ring: area > 0 ? ring : [...ring].reverse(), floor, cut: [] as V3[][] };
  });
  const own = Object.prototype.hasOwnProperty.call(kit, 'emitTriangle'), was = tap.emitTriangle;
  tap.emitTriangle = (a, b, c, na, nb, nc) => {
    const tile = TILES.test(kit.material), before = kit.material;
    if (na.y > .3) for (const [x, z] of spots) if (inside({ a, b, c }, x, z)) { faces.push({ a: a.clone(), b: b.clone(), c: c.clone() }); break; }
    if (item.cover && tile) kit.material = item.cover;
    let pieces: V3[][] = [[a, b, c]];
    if (tile && na.y > .3) for (const pit of pits) pieces = pieces.flatMap(piece => {
      const rest: V3[][] = [];
      let inner = piece;
      for (const [i, p] of pit.ring.entries()) {
        const [left, right] = split(inner, p, pit.ring[(i + 1) % pit.ring.length]);
        if (right.length > 2) rest.push(right);
        inner = left;
        if (inner.length < 3) return [piece];
      }
      if (inner.every(p => p.y < pit.floor + .05)) return [piece];
      pit.cut.push(inner.map(p => p.clone()));
      return rest;
    });
    try {
      if (pieces.length === 1 && pieces[0].length === 3) was.call(kit, a, b, c, na, nb, nc);
      else for (const piece of pieces) for (let i = 2; i < piece.length; i++) was.call(kit, piece[0], piece[i - 1], piece[i], na, na, na);
    } finally { kit.material = before; }
  };
  try { draw(); } finally { if (own) tap.emitTriangle = was; else delete (tap as Partial<Tap>).emitTriangle; }

  const before = kit.material;
  for (const { ring, floor, cut } of pits) if (cut.length) {
    kit.material = 'gravel';
    kit.fan(ring.map(([x, z]) => v3(x, floor, z)), UP);
    kit.material = 'plaster';
    for (const [i, [ax, az]] of ring.entries()) {
      const [bx, bz] = ring[(i + 1) % ring.length], l = Math.hypot(bx - ax, bz - az);
      const off = (p: V3) => Math.abs((bx - ax) * (p.z - az) - (bz - az) * (p.x - ax)) / l, out = v3((az - bz) / l, 0, (bx - ax) / l);
      for (const poly of cut) for (const [k, p] of poly.entries()) {
        const q = poly[(k + 1) % poly.length];
        if (off(p) > .002 || off(q) > .002 || Math.hypot(p.x - q.x, p.z - q.z) < .01) continue;
        kit.quad(v3(p.x, floor, p.z), v3(q.x, floor, q.z), q, p, out);
      }
    }
  }
  const roofAt = (x: number, z: number) => faces.filter(f => inside(f, x, z)).map(planeOf)
    .sort((p, q) => q[0] * x + q[1] * z + q[2] - p[0] * x - p[1] * z - p[2])[0];
  /** along the eaves, and up the slope */
  const axes = ([p, q]: [number, number, number]): [P, P] => {
    const steep = Math.hypot(p, q);
    if (steep < .03) {
      const [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), t: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      return [t, [t[1], -t[0]]];
    }
    const up: P = [p / steep, q / steep];
    return [[-up[1], up[0]], up];
  };
  const panel = (kind: Panel['kind'], x: number, z: number, wide: number, long: number, count = 1) => {
    const roof = roofAt(x, z); if (!roof) return;
    const [t, up] = axes(roof), across: P = [t[0] * wide * count, t[1] * wide * count], along: P = [up[0] * long, up[1] * long];
    const corner: P = [x - (across[0] + along[0]) / 2, z - (across[1] + along[1]) / 2];
    drawPanels(kit, [{ kind, corner, across, up: along, count }], ([u, v]) => roof[0] * u + roof[1] * v + roof[2], detail);
  };
  for (const [x, z, wide, long] of item.lights ?? []) panel('skylight', x, z, wide, long);
  for (const [x, z, wide, long, count] of item.solar ?? []) panel('solar', x, z, wide, long, count);
  const stacks = [...(item.flues ?? []).map(f => ({ f, open: true })), ...(item.boxes ?? []).map(f => ({ f, open: false }))];
  for (const { f: [x, z, wide, deep, high], open } of stacks) {
    const roof = roofAt(x, z); if (!roof) continue;
    const [t, up] = axes(roof), on = (u: number, v: number) => roof[0] * u + roof[1] * v + roof[2];
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P =>
      [x + (t[0] * i * wide + up[0] * j * deep) / 2, z + (t[1] * i * wide + up[1] * j * deep) / 2]);
    const top = Math.max(...ring.map(p => on(...p))) + high;
    // Astride a hip a corner comes down to the slope under it; a lower wing beside the house is not that slope.
    const foot = ([u, v]: P) => { const r = roofAt(u, v), y = r ? r[0] * u + r[1] * v + r[2] : on(u, v); return (y < on(u, v) && y > on(u, v) - 1.5 ? y : on(u, v)) - .04; };
    for (const [i, p] of ring.entries()) {
      const q = ring[(i + 1) % 4], out = v3((p[0] + q[0]) / 2 - x, 0, (p[1] + q[1]) / 2 - z).normalize();
      kit.material = 'plaster';
      kit.quad(v3(p[0], foot(p), p[1]), v3(q[0], foot(q), q[1]), v3(q[0], top, q[1]), v3(p[0], top, p[1]), out);
      if (detail === 2) continue;
      const lip = (a: P, y: number) => v3(a[0] + out.x * .012, y, a[1] + out.z * .012);
      kit.material = 'stone';
      kit.quad(lip(p, top - .1), lip(q, top - .1), lip(q, top), lip(p, top), out);
    }
    kit.material = 'stone';
    kit.fan(ring.map(([u, v]) => v3(u, top, v)), UP);
    if (open && detail < 2) {
      kit.material = 'dark';
      kit.fan(ring.map(([u, v]) => v3(x + .6 * (u - x), top + .008, z + .6 * (v - z))), UP);
    }
  }
  for (const [x, z, wide, deep, eaves, peak] of item.caps ?? []) {
    const roof = roofAt(x, z); if (!roof) continue;
    const [t, up] = axes(roof), ring = (grow: number) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P =>
      [x + t[0] * i * (wide / 2 + grow) + up[0] * j * (deep / 2 + grow), z + t[1] * i * (wide / 2 + grow) + up[1] * j * (deep / 2 + grow)]);
    const walls = ring(0), brim = ring(.12), foot = Math.min(...walls.map(([u, v]) => roof[0] * u + roof[1] * v + roof[2])) - .05;
    for (const [i, p] of walls.entries()) {
      const q = walls[(i + 1) % 4], a = brim[i], b = brim[(i + 1) % 4], out = v3((p[0] + q[0]) / 2 - x, 0, (p[1] + q[1]) / 2 - z).normalize();
      kit.material = 'plaster';
      kit.quad(v3(p[0], foot, p[1]), v3(q[0], foot, q[1]), v3(q[0], eaves, q[1]), v3(p[0], eaves, p[1]), out);
      kit.material = 'lead';
      kit.tri(v3(a[0], eaves, a[1]), v3(b[0], eaves, b[1]), v3(x, peak, z), v3(out.x * (peak - eaves), wide / 2, out.z * (peak - eaves)).normalize());
      if (detail === 2) continue;
      kit.quad(v3(a[0], eaves - .08, a[1]), v3(b[0], eaves - .08, b[1]), v3(b[0], eaves, b[1]), v3(a[0], eaves, a[1]), out);
      kit.quad(v3(p[0], eaves - .08, p[1]), v3(q[0], eaves - .08, q[1]), v3(b[0], eaves - .08, b[1]), v3(a[0], eaves - .08, a[1]), v3(0, -1, 0));
    }
  }
  for (const [x, z, radius, high] of item.lanterns ?? []) {
    const roof = roofAt(x, z); if (!roof) continue;
    const sides = detail === 2 ? 6 : 12, middle = roof[0] * x + roof[1] * z + roof[2];
    // The drum goes down through both slopes, the cone takes the upper part.
    const foot = middle - radius * Math.hypot(roof[0], roof[1]) - .1, brim = middle + high - radius * .6, tip = v3(x, middle + high, z);
    const at = (i: number, r: number, y: number) => v3(x + r * Math.cos(2 * Math.PI * i / sides), y, z + r * Math.sin(2 * Math.PI * i / sides));
    for (let i = 0; i < sides; i++) {
      const out = at(i + .5, 1, 0).sub(v3(x, 0, z));
      kit.material = 'plaster';
      kit.quad(at(i, radius, foot), at(i + 1, radius, foot), at(i + 1, radius, brim), at(i, radius, brim), out);
      kit.material = 'glass';
      kit.tri(at(i, radius, brim), at(i + 1, radius, brim), tip, v3(out.x * .6, 1, out.z * .6).normalize());
      if (detail === 2) continue;
      kit.material = 'white';
      kit.quad(at(i, radius + .05, brim - .08), at(i + 1, radius + .05, brim - .08), at(i + 1, radius + .05, brim + .03), at(i, radius + .05, brim + .03), out);
      kit.quad(at(i, radius - .06, brim + .05), at(i, radius + .05, brim + .03), at(i + 1, radius + .05, brim + .03), at(i + 1, radius - .06, brim + .05), UP);
      if (i % 2 === 0) kit.beam(at(i, radius, brim + .01), v3(x, middle + high + .01, z), .05, .03, out);
    }
  }
  for (const [x, z, wide, high, long, flat, finish] of item.dormers ?? []) {
    const roof = roofAt(x, z); if (!roof) continue;
    const [t, up] = axes(roof), steep = Math.max(.05, Math.hypot(roof[0], roof[1])), foot = roof[0] * x + roof[1] * z + roof[2];
    const rise = flat ? 0 : Math.min(high * .45, wide * .28), wall = high - rise, half = wide / 2;
    /** across, up the slope, over the foot of the front */
    const at = (u: number, v: number, y: number) => v3(x + t[0] * u + up[0] * v, foot + y, z + t[1] * u + up[1] * v);
    const reach = (y: number) => Math.min(long, y / steep), out = v3(-up[0], 0, -up[1]), side = (s: number) => v3(t[0] * s, 0, t[1] * s);
    kit.material = finish ?? item.clad ?? 'plaster';
    kit.fan([at(-half, 0, -.04), at(half, 0, -.04), at(half, 0, wall), ...(rise ? [at(0, 0, high)] : []), at(-half, 0, wall)], out);
    for (const s of [-1, 1]) kit.fan([at(s * half, 0, -.04), at(s * half, 0, wall), at(s * half, reach(wall), wall), at(s * half, reach(wall), reach(wall) * steep - .04)], side(s));
    // Where the slope has not yet risen to its top, the dormer ends in a wall of its own.
    const end = reach(high), base = end * steep - .04;
    if (base < high - .05) kit.fan(base < wall ? [at(half, end, base), at(half, end, wall), ...(rise ? [at(0, end, high)] : []), at(-half, end, wall), at(-half, end, base)]
      : [-1, 0, 1].map(s => at(-s * half * (high - base) / rise, end, s ? base : high)), v3(up[0], 0, up[1]));
    kit.material = item.cover ?? item.clad ?? (flat === 'flat' ? 'lead' : 'tile');
    const eave = half + (item.clad ? .02 : .1), low = wall - (rise ? .1 * rise / half : 0);
    if (rise) for (const s of [-1, 1]) kit.quad(at(s * eave, -.12, low), at(0, -.12, high + .02), at(0, reach(high), high + .02), at(s * eave, reach(low), low), v3(side(s).x * rise, half, side(s).z * rise).normalize());
    else kit.quad(at(-eave, -.12, high + .02), at(eave, -.12, high + .02), at(eave, reach(high), high + .02), at(-eave, reach(high), high + .02), UP);
    if (detail === 2) continue;
    if (item.clad) {
      const u = half - .16, y0 = .1, y1 = wall - .14;
      const pane = (a: number, off: number) => kit.quad(at(-u + a, -off, y0 + a), at(u - a, -off, y0 + a), at(u - a, -off, y1 - a), at(-u + a, -off, y1 - a), out);
      kit.material = 'white'; pane(-.04, .012);
      kit.material = 'glass'; pane(0, .02);
      kit.material = item.clad;
      for (const s of [-1, 1]) for (let v = .35; v < reach(wall) - .1; v += .35) kit.beam(at(s * (half + .012), v, v * steep), at(s * (half + .012), v, wall - .02), .024, .024, side(s));
      continue;
    }
    // one casement: a band, the glass and the bar between its leaves
    const w = Math.min(half - .15, .5 * wall + .25), y0 = Math.min(.25, wall * .2), y1 = wall - .1;
    const plate = (a: number, b: number, c: number, d: number, off: number) => kit.quad(at(a, -off, c), at(b, -off, c), at(b, -off, d), at(a, -off, d), out);
    kit.material = 'stone'; plate(-w - .08, w + .08, y0 - .08, y1 + .06, .012);
    kit.material = 'glass'; plate(-w, w, y0, y1, .02);
    kit.material = 'white'; plate(-.025, .025, y0, y1, .028);
  }
  kit.material = before;
}
