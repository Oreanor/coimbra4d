import * as THREE from 'three';
import type { Builder, Detail, MeshKit } from '../build.ts';
import type { Ground, Monument } from '../city.ts';
import { facade, front, v3, type Row, type Skin } from './modernParts.ts';

// Terraced flats: a tall house whose floors run out all round into terraces with a wavy brick parapet, under one thin sloping sheet of a roof on slanting
// posts. Made for the two blocks west of the Alma centre (sites/coimbra-timeline/refs/alma-twins/README.md), which are mirror images of each other.
//   KNOWN: the edge of the terraces (the outline on today's map), the number of floors and what stands before the front (a picture of 2026).
//   GUESS: the back, which no picture shows: it is given the front's terraces, without the recess with the stair.
// The entry's `outline` is the edge of the terraces; without one it is a rounded box of `size`. size[2]: the roof's edge at its high end.
// look.floors: with the ground floor; look.low: the end where the roof is low, as one looks at the front, 'left' or 'right'.

type P2 = readonly [number, number];
type Way = 'open' | 'shut' | 'pod' | 'bare';

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), SLAB = 0.34, RAIL = 0.95;
const BRICK: Skin = { wall: 'brickPale', trim: 'panelBrown', roof: 'concrete' }, DARK: Skin = { wall: 'panelBrown', trim: 'timberDark', roof: 'concrete' };
/** where things are along the house, 0 at the low end, 1 at the high one */
const POD = 0.18, RECESS = [0.2, 0.36] as const, SHUT = [[0.37, 0.52]] as const, HIGH = 0.57;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** 0 .. 1, the same for the same numbers */
const dice = (a: number, b: number) => { const s = Math.sin(a * 78.233 + b * 37.719) * 43758.5453; return s - Math.floor(s); };

/** The entry's outline in its own frame, going round so that along the front it runs from left to right. */
function outlineOf(it: Monument): P2[] {
  const a = it.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), [w, d] = it.size, c = Math.min(w, d) * 0.28;
  const ring: P2[] = it.outline ? it.outline.map(([X, Z]) => { const x = X - it.at[0], z = Z - it.at[1]; return [oz * x - ox * z, ox * x + oz * z]; })
    : [[-w / 2 + c, 0], [w / 2 - c, 0], [w / 2, -c], [w / 2, -d + c], [w / 2 - c, -d], [-w / 2 + c, -d], [-w / 2, -d + c], [-w / 2, -c]];
  let area = 0; for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % ring.length]; area += p[0] * q[1] - q[0] * p[1]; }
  return area > 0 ? ring.reverse() : ring;
}
/** Corners cut twice: a round line within the outline. */
const rounded = (ring: readonly P2[], times = 2): P2[] => times ? rounded(ring.flatMap((p, i): P2[] => { const q = ring[(i + 1) % ring.length]; return [[p[0] * 0.78 + q[0] * 0.22, p[1] * 0.78 + q[1] * 0.22], [p[0] * 0.22 + q[0] * 0.78, p[1] * 0.22 + q[1] * 0.78]]; }), times - 1) : [...ring];
/** `n` points at equal steps along a closed line. */
function stepped(ring: readonly P2[], n: number): P2[] {
  const at = [0]; for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % ring.length]; at.push(at[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const all = at[ring.length], out: P2[] = [];
  for (let k = 0, i = 0; k < n; k++) { const s = k / n * all; while (at[i + 1] < s) i++; const p = ring[i], q = ring[(i + 1) % ring.length], t = (s - at[i]) / (at[i + 1] - at[i] || 1); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  return out;
}
/** A closed line made of straight pieces, nowhere further off than `most`. */
function angular(ring: readonly P2[], most: number): P2[] {
  const far = (a: number, b: number): number[] => {
    const p = ring[a], q = ring[b % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let worst = most, k = -1;
    for (let i = a + 1; i < b; i++) { const r = ring[i], d = l < 1e-6 ? Math.hypot(r[0] - p[0], r[1] - p[1]) : Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / l; if (d > worst) { worst = d; k = i; } }
    return k < 0 ? [a] : [...far(a, k), ...far(k, b)];
  };
  let half = 0, best = -1; for (const [i, p] of ring.entries()) { const d = Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]); if (d > best) { best = d; half = i; } }
  const kept = [...far(0, half), ...far(half, ring.length)].map((i) => ring[i]);
  return kept.filter((p, i) => { const q = kept[(i + 1) % kept.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });
}

/** A level polygon, with holes if any. */
function level(kit: MeshKit, ring: readonly P2[], height: (x: number, z: number) => number, out: THREE.Vector3, holes: readonly (readonly P2[])[] = []) {
  const own = ring.filter((p, i) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02; }), flat = (r: readonly P2[]) => r.map(([x, z]) => new THREE.Vector2(x, z)), all = [...own, ...holes.flat()];
  if (own.length < 3) return;
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(flat(own), holes.map(flat))) { const [p, q, r] = [all[a], all[b], all[c]].map(([x, z]) => v3(x, height(x, z), z)); kit.tri(p, q, r, out); }
}
/** A ribbon along a line, turned to the side `towards` gives. */
function ribbon(kit: MeshKit, line: readonly P2[], closed: boolean, y0: (p: P2) => number, y1: (p: P2) => number, inward = false) {
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const p = line[i], q = line[(i + 1) % line.length], s = inward ? -1 : 1; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.02) continue;
    kit.quad(v3(p[0], y0(p), p[1]), v3(q[0], y0(q), q[1]), v3(q[0], y1(q), q[1]), v3(p[0], y1(p), p[1]), v3(-(q[1] - p[1]) * s, 0, (q[0] - p[0]) * s));
  }
}
/** A round bar from one place to another. */
function bar(kit: MeshKit, a: THREE.Vector3, b: THREE.Vector3, r: number, n: number) {
  const along = b.clone().sub(a).normalize(), u = v3(along.y, -along.x, 0); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize(); const w = along.clone().cross(u), ring = (p: THREE.Vector3) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return p.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(w, Math.sin(t) * r); });
  kit.loft(ring(a), ring(b));
}
/** A clump of leaves: a crooked dome of `tiers` rings, open below. */
function clump(kit: MeshKit, x: number, y: number, z: number, r: number, h: number, seed: number, tiers = 2, n = 6) {
  const ring = (k: number) => Array.from({ length: n }, (_, i) => { const a = (i + k * 0.5 + dice(seed + k, i) * 0.5) / n * Math.PI * 2, w = r * (k ? 0.68 : 1) * (0.8 + dice(seed + k, i + 9) * 0.4); return v3(x + Math.cos(a) * w, y + h * (k ? 0.66 : 0.08) + dice(seed + k, i + 19) * h * 0.18, z + Math.sin(a) * w); });
  const rings = Array.from({ length: tiers }, (_, k) => ring(k)), top = v3(x + (dice(seed, 31) - 0.5) * r * 0.6, y + h, z), mid = v3(x, y + h * 0.2, z), out = (...ps: THREE.Vector3[]) => ps.reduce((a, b) => a.add(b), v3(0, 0, 0)).divideScalar(ps.length).sub(mid);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n; if (tiers > 1) { kit.tri(rings[0][i], rings[0][j], rings[1][i], out(rings[0][i], rings[0][j], rings[1][i])); kit.tri(rings[0][j], rings[1][j], rings[1][i], out(rings[0][j], rings[1][j], rings[1][i])); }
    kit.tri(rings[tiers - 1][i], rings[tiers - 1][j], top, out(rings[tiers - 1][i], rings[tiers - 1][j], top));
  }
}

/** The house measured out: its edge step by step, and how one gets from the edge inwards. */
function plan(it: Monument, detail: Detail) {
  const raw = rounded(outlineOf(it)), low = it.look?.low === 'right' ? 1 : -1, [lo, hi] = [Math.min(...raw.map((p) => -low * p[0])), Math.max(...raw.map((p) => -low * p[0]))], long = hi - lo;
  let round = 0; for (const [i, p] of raw.entries()) { const q = raw[(i + 1) % raw.length]; round += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  const ring = stepped(raw, Math.max(20, Math.round(round / [1.25, 2.1, 3.6][detail]))), n = ring.length, step = round / n;
  const t = (x: number) => (-low * x - lo) / long, xOf = (u: number) => -low * (lo + u * long);
  // the line along the middle of the house, towards which everything is drawn in
  const cut = (x: number) => { const zs: number[] = []; for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % n]; if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) zs.push(p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])); } return zs.length ? (Math.min(...zs) + Math.max(...zs)) / 2 : 0; };
  const u0 = Math.min(0.3, 9 / long), m0 = cut(xOf(u0)), m1 = cut(xOf(1 - u0)), spine = (x: number): P2 => { const u = clamp(t(x), u0, 1 - u0); return [xOf(u), m0 + (m1 - m0) * (u - u0) / (1 - 2 * u0)]; };
  const inward = (p: P2, m: number): P2 => { const s = spine(p[0]), dx = s[0] - p[0], dz = s[1] - p[1], l = Math.hypot(dx, dz) || 1, k = Math.min(m, l - 0.6) / l; return [p[0] + dx * k, p[1] + dz * k]; };
  const normal = ring.map((_, i): P2 => { const p = ring[(i + n - 1) % n], q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  /** a point no nearer to the low end than `from`, no nearer to the high one than `to` */
  const between = ([x, z]: P2, from: number, to = 2): P2 => { const u = t(x); return u < from ? [xOf(from), z] : u > to ? [xOf(to), z] : [x, z]; };
  /** the step of the edge that is nearest to `u` on the front (side 1) or the back (-1) */
  const near = (u: number, side: 1 | -1) => { let best = 0, d = Infinity; for (let i = 0; i < n; i++) { const e = Math.abs(t(ring[i][0]) - u) + (normal[i][1] * side > 0.35 ? 0 : 3); if (e < d) { d = e; best = i; } } return best; };
  return { ring, n, step, long, low, t, xOf, inward, normal, between, near };
}

export const terraced: Builder = (kit, it, ground, detail) => {
  const look = it.look ?? {}, floors = Math.max(5, Number(look.floors ?? 7)), H = it.size[2], P = plan(it, detail), { ring, n, step, t, inward, normal, between, near, low } = P;
  const first = Math.min(4, H * 0.17), storey = (H - 2.9 - first) / (floors - 1), Y = (k: number) => k <= 0 ? 0 : first + (k - 1) * storey, pods = [floors - 4, floors - 3] as const, lowRoof = Y(floors - 2) + 3.6;
  const roof = (x: number) => lowRoof + (H - lowRoof) * clamp(t(x), -0.05, 1.05), foot = (...ps: P2[]) => Math.min(...ps.map(([x, z]) => ground(x, z))) - 1;
  const isFront = (i: number) => normal[i][1] > 0.4, inRecess = (i: number) => isFront(i) && t(ring[i][0]) > RECESS[0] && t(ring[i][0]) < RECESS[1];

  if (detail === 2) { far(kit, P, { H, Y, floors, pods, roof, ground }); return; }

  // ── what every floor does along its edge ────────────────────────────
  /** the first place, from the low end, that floor k has: the pod hangs over the lower ones, the top flat stands at the high end only */
  const begins = (k: number) => k === floors - 1 ? HIGH : k >= pods[0] && k <= pods[1] ? -1 : POD;
  const way = (k: number, i: number): Way => {
    const u = t(ring[i][0]); if (inRecess(i)) return 'bare';
    if (k >= pods[0] && k <= pods[1] && u < POD) return 'pod';
    return k > 0 && k < floors - 1 && SHUT.some(([a, b]) => u > a && u < b) ? 'shut' : 'open';
  };
  /** The slab that is floor k (k = floors: the roof of the top flat). */
  const edge = (k: number): P2[] => ring.map((p, i) => {
    const u = t(p[0]), s = i * step, wave = 0.5 + 0.28 * Math.sin(s * 0.78 + k * 2.1) + 0.22 * Math.sin(s * 0.37 - k * 1.3), still = way(Math.min(k, floors - 2), i);
    const m = inRecess(i) ? 4.4 : still === 'pod' || still === 'shut' ? 0.12 : 0.15 + wave * 1.1;
    // over the pods lies their terrace; over the top flat its own roof
    return between(inward(p, m), k === floors - 2 ? -1 : k >= floors - 1 ? (k === floors ? HIGH : POD) : begins(k));
  });
  const edges = Array.from({ length: floors + 1 }, (_, k) => k ? edge(k) : []);

  for (let k = 1; k <= floors; k++) {
    const e = edges[k], y = Y(k);
    kit.material = 'panelBrown'; ribbon(kit, e, true, () => y - SLAB, () => y);
    kit.material = k === floors ? 'concrete' : 'paving'; level(kit, e, () => y, UP);
    kit.material = 'limeTan'; level(kit, e, () => y - SLAB, DOWN);
    // the parapet, or the wall that stands at the very edge
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, p = e[i], q = e[j], wp = k === floors ? 'open' : way(k, i), wq = k === floors ? 'open' : way(k, j), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.05) continue;
      if (wp === 'bare' || wq === 'bare') { // a rail of steel before the stair and the lift
        kit.material = 'iron'; for (const y1 of [0.5, 1]) { ribbon(kit, [p, q], false, () => y + y1 - 0.05, () => y + y1); ribbon(kit, [p, q], false, () => y + y1 - 0.05, () => y + y1, true); }
        continue;
      }
      const shut = k < floors && (wp === 'shut' || wp === 'pod') && (wq === 'shut' || wq === 'pod'), top = shut ? Y(k + 1) - SLAB : Math.max(y + 0.12, Math.min(y + RAIL, roof(p[0]) - 0.45, roof(q[0]) - 0.45));
      kit.material = 'brickPale'; ribbon(kit, [p, q], false, () => y, () => top);
      const a = inward(p, 0.24), b = inward(q, 0.24);
      if (!shut) { ribbon(kit, [a, b], false, () => y, () => top, true); kit.quad(v3(p[0], top, p[1]), v3(q[0], top, q[1]), v3(b[0], top, b[1]), v3(a[0], top, a[1]), UP); }
      else if (wp === 'pod' && i % 5 < 2) { // the pod's windows follow its bend
        kit.material = 'glass'; const f = facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -(q[1] - p[1]) / l, (q[0] - p[0]) / l); f.panel(-l / 2 + 0.06, l / 2 - 0.06, y + 0.95, top - 0.35, 0.05);
      }
      // where a wall at the edge ends, its end is closed back to the house
      if (k < floors && (wp === 'shut' || wp === 'pod') !== (wq === 'shut' || wq === 'pod')) {
        const at = wp === 'shut' || wp === 'pod' ? p : q, in3 = inward(at, 3.4), h = Y(k + 1) - SLAB; kit.material = 'brickPale';
        for (const s of [1, -1]) { const d = v3(-(in3[1] - at[1]) * s, 0, (in3[0] - at[0]) * s); kit.quad(v3(at[0], y, at[1]), v3(in3[0], y, in3[1]), v3(in3[0], h, in3[1]), v3(at[0], h, at[1]), d); }
      }
      // plants on the parapets and down over them
      if (!shut && k < floors && dice(k * 31 + it.id.length, i >> 1) < (detail ? 0.22 : 0.3)) {
        const c = inward([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], 0.12), s = k * 131 + i; kit.material = dice(s, 3) < 0.55 ? 'leaf' : 'hedge';
        clump(kit, c[0], top - 0.12, c[1], l * 0.42 + dice(s, 5) * 0.25, 0.3 + dice(s, 7) * 0.65, s, detail ? 1 : 2);
        if (!detail && dice(s, 11) < 0.5) { const h = 0.5 + dice(s, 13) * 0.7, o = inward([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], -0.05); clump(kit, o[0], top - h, o[1], l * 0.3, h + 0.08, s + 1, 1, 5); }
      }
    }
  }

  // ── the walls behind: straight pieces with corners, big windows between dark panels ─────────────────
  const arched = near(0.8, 1);
  for (let k = 0; k < floors; k++) {
    const y0 = Y(k), y1 = k + 1 < floors + 1 ? Y(k + 1) - SLAB : H, from = Math.max(begins(k), k === floors - 2 ? POD + 0.03 : -1);
    const deep = k === 0 ? 3.3 : 2.25, line = ring.map((p, i): P2 => between(inward(p, inRecess(i) ? 5.6 : k > 0 && way(k, i) === 'pod' ? 0.9 : deep), from < 0 ? -1 : from + 2 / P.long)), walls = angular(line, 0.75);
    let big = -1, bigAt = Infinity;
    if (k === floors - 1) for (const [i, p] of walls.entries()) { const q = walls[(i + 1) % walls.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), c: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = Math.hypot(c[0] - ring[arched][0], c[1] - ring[arched][1]) + ((q[0] - p[0]) / l > 0.7 && l > 5 ? 0 : 99); if (d < bigAt) { bigAt = d; big = i; } }
    for (const [i, p] of walls.entries()) {
      const q = walls[(i + 1) % walls.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), c: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, u = t(c[0]), f = facade(kit, c[0], c[1], nx, nz);
      const dark = k === 0 || (nz > 0.3 && u > RECESS[0] - 0.02 && u < RECESS[1] + 0.02), y = k ? y0 : foot(p, q, c);
      const rows: Row[] = l < 1.6 ? [] : i === big && bigAt < 60 ? [{ y: y0 + 0.5, t: y0 + 1.55, w: Math.min(2.3, l * 0.36), rise: 0.95, frame: 0.3, bars: [5, 3], deep: true }]
        : [{ y: y0 + (k ? 0.12 : 0.15), t: y1 - (k ? 0.4 : 0.55), w: k ? 0.95 : 1.3, frame: k ? 0.28 : 0.12, bars: [2, 1], only: (b) => k === 0 || dice(k * 17 + i, b) < 0.86 }];
      front(f, -l / 2, l / 2, y, y1, rows, dark ? DARK : BRICK, detail, { n: i === big && bigAt < 60 ? 1 : Math.max(1, Math.round(l / 3.3)), cellar: false, land: k ? undefined : ground });
    }
    if (k === 0) { // the way in for cars, at the high end
      let best = 0, d = -Infinity; for (const [i, p] of walls.entries()) { const q = walls[(i + 1) % walls.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), s = -low * -(q[1] - p[1]) / l + (q[0] - p[0]) / l * 0.35 + Math.min(1, l / 8); if (l > 4.5 && s > d) { d = s; best = i; } }
      const p = walls[best], q = walls[(best + 1) % walls.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), c: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], g = ground(...c); if (g < 0.8) { kit.material = 'iron'; facade(kit, c[0], c[1], -(q[1] - p[1]) / l, (q[0] - p[0]) / l).panel(-2.1, 2.1, g - 0.2, Math.min(g + 2.6, y1 - 0.3), 0.14); }
    }
  }

  // ── what carries it: pillars clad in yellow stone, thin steel under the pod ────────────────────
  for (const [u, side, h] of [[0.17, 1, Y(pods[0]) - SLAB], [0.55, 1, Y(floors - 2) - 0.9], [0.7, 1, Y(floors - 2) - 0.2], [0.87, 1, Y(floors - 2) - 1.2], [0.2, -1, Y(pods[0]) - SLAB], [0.42, -1, Y(floors - 3)], [0.64, -1, Y(floors - 2) - 0.6], [0.85, -1, Y(floors - 3)]] as const) {
    const i = near(u, side), p = inward(ring[i], 0.35), [nx, nz] = normal[i], y = foot(p), square = (c: P2, r: number, y1: number) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => v3(c[0] + nz * a + nx * b, y1, c[1] - nx * a + nz * b));
    kit.material = 'pillarStone'; kit.loft(square(p, 0.95, y), square(inward(p, 0.35), 0.78, h), [false, true]);
  }
  kit.material = 'panelBrown';
  for (const [u, side] of [[0.035, 1], [0.1, 1], [0.05, -1], [0.12, -1]] as const) { const p = inward(ring[near(u, side)], 1), q = inward(p, 0.3); bar(kit, v3(p[0], foot(p), p[1]), v3(q[0], Y(pods[0]) - SLAB, q[1]), 0.19, detail ? 5 : 8); }

  // ── the recess: a round stair of steel, and a lift in a shaft of glass ───────────────────
  const stairAt = near(RECESS[0] + 0.055, 1), liftAt = near(RECESS[1] - 0.04, 1), c = inward(ring[stairAt], 1.9), g = Math.min(ground(...c), 0), last = floors - 2;
  kit.material = 'lead'; bar(kit, v3(c[0], g - 0.5, c[1]), v3(c[0], Y(last) + 1.1, c[1]), 0.12, 6);
  const [ax, az] = normal[stairAt], a0 = Math.atan2(-az, -ax), round = (r: number, m: number): P2[] => Array.from({ length: m }, (_, i): P2 => { const a = -i / m * Math.PI * 2; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
  const spin = detail ? 9 : 16, turn = Math.PI * 2 - 0.9;
  for (let k = 0; k < last; k++) {
    const y0 = k ? Y(k) : g, y1 = Y(k + 1), line: P2[] = [], up: number[] = [];
    for (let s = 0; s <= spin; s++) { const a = a0 + 0.45 + turn * s / spin; line.push([c[0] + Math.cos(a) * 1.35, c[1] + Math.sin(a) * 1.35]); up.push(y0 + (y1 - y0) * s / spin); }
    for (let s = 0; s < spin; s++) { // the treads, and their rail
      const [p, q, y] = [line[s], line[s + 1], up[s + 1]], mid = v3((p[0] + q[0]) / 2 - c[0], 0, (p[1] + q[1]) / 2 - c[1]); kit.tri(v3(c[0], y, c[1]), v3(p[0], y, p[1]), v3(q[0], y, q[1]), UP); kit.tri(v3(c[0], y - 0.06, c[1]), v3(p[0], y - 0.06, p[1]), v3(q[0], y - 0.06, q[1]), DOWN);
      for (const o of [mid, mid.clone().negate()]) for (const h of detail ? [0.95] : [0, 0.5, 0.95]) kit.quad(v3(p[0], up[s] + h, p[1]), v3(q[0], up[s + 1] + h, q[1]), v3(q[0], up[s + 1] + h + 0.07, q[1]), v3(p[0], up[s] + h + 0.07, p[1]), o);
    }
    const disc = round(1.5, detail ? 8 : 14); level(kit, disc, () => y1, UP); level(kit, disc, () => y1 - 0.12, DOWN); ribbon(kit, [...disc].reverse(), true, () => y1 - 0.12, () => y1);
    for (const h of [0.5, 1]) for (const s of [true, false]) ribbon(kit, [...disc].reverse(), true, () => y1 + h - 0.06, () => y1 + h, s);
    // the way from the landing into the house
    const b = inward(c, 3.9), sx = -(b[1] - c[1]) / 3.9 * 0.55, sz = (b[0] - c[0]) / 3.9 * 0.55, way4: P2[] = [[c[0] + sx, c[1] + sz], [b[0] + sx, b[1] + sz], [b[0] - sx, b[1] - sz], [c[0] - sx, c[1] - sz]];
    level(kit, way4, () => y1 - 0.01, UP); level(kit, way4, () => y1 - 0.14, DOWN); for (const s of [true, false]) ribbon(kit, way4, true, () => y1 - 0.14, () => y1 - 0.01, s);
  }
  {
    const p = inward(ring[liftAt], 1.7), [nx, nz] = normal[liftAt], r = 0.88, y0 = foot(p), top = roof(p[0]) - 0.7, square = (h: number, y: number) => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => v3(p[0] + nz * a + nx * b, y, p[1] - nx * a + nz * b));
    kit.material = 'glass'; kit.loft(square(r, y0), square(r, top), [false, false]); kit.material = 'iron'; kit.fan(square(r + 0.08, top), UP);
    const A = square(r, y0), B = square(r, top); for (let i = 0; i < 4; i++) bar(kit, A[i], B[i], 0.09, 4);
    if (!detail) for (let k = 1; k < floors; k++) kit.loft(square(r + 0.05, Y(k) - 0.1), square(r + 0.05, Y(k) + 0.1));
    // joined to every floor behind it
    kit.material = 'panelBrown'; const b = inward(p, 3.6), sx = -(b[1] - p[1]) / 3.6 * 0.9, sz = (b[0] - p[0]) / 3.6 * 0.9; for (let k = 1; k < floors - 1; k++) { const w: P2[] = [[p[0] + sx, p[1] + sz], [b[0] + sx, b[1] + sz], [b[0] - sx, b[1] - sz], [p[0] - sx, p[1] - sz]]; level(kit, w, () => Y(k) - 0.01, UP); level(kit, w, () => Y(k) - 0.24, DOWN); for (const s of [true, false]) ribbon(kit, w, true, () => Y(k) - 0.24, () => Y(k) - 0.01, s); }
  }

  // ── the roof: one thin sheet, sloping to the low end, with round holes along its rim, on slanting posts ────────────────
  const eaves = roofEdge(P), sheet = (p: P2) => roof(p[0]), thick = 0.32, holes = [[0.13, 1], [0.36, 1], [0.6, 1], [0.84, 1], [0.97, -1], [0.62, -1], [0.3, -1]].map(([u, side]) => {
    const i = near(u, side as 1 | -1), h = inward(ring[i], 1.9), [nx, nz] = normal[i], m = detail ? 8 : 14, long = u > 0.9 ? 1.5 : 2.2;
    return Array.from({ length: m }, (_, j): P2 => { const a = j / m * Math.PI * 2, x = Math.cos(a) * long, z = Math.sin(a) * 0.95; return [h[0] + nz * x + nx * z, h[1] - nx * x + nz * z]; });
  });
  kit.material = 'concrete'; level(kit, eaves, (x) => roof(x) + thick, UP, holes); kit.material = 'limeCream'; level(kit, eaves, roof, DOWN, holes);
  kit.material = 'timberDark'; ribbon(kit, eaves, true, sheet, (p) => sheet(p) + thick);
  kit.material = 'limeCream'; for (const h of holes) ribbon(kit, h, true, sheet, (p) => sheet(p) + thick, true);
  kit.material = 'panelBrown';
  const every = Math.max(3, Math.round(6.4 / step));
  for (let i = 0; i < n; i += every) {
    const u = t(ring[i][0]), k = u > HIGH + 0.02 ? floors : u > POD + 0.02 ? floors - 1 : floors - 2, p = between(inward(ring[i], inRecess(i) ? 5 : 1.5), k === floors ? HIGH + 0.02 : k === floors - 1 ? POD + 0.02 : -1), [nx, nz] = normal[i], y = Y(k);
    const head = (s: number): THREE.Vector3 => { const q = inward([ring[i][0] + nz * s, ring[i][1] - nx * s], 0.7); return v3(q[0], roof(q[0]) + 0.04, q[1]); };
    if (i / every % 2) bar(kit, v3(p[0], y, p[1]), head(0), 0.13, detail ? 4 : 6); else { const m = v3(p[0], y, p[1]).lerp(head(0), 0.45); bar(kit, v3(p[0], y, p[1]), m, 0.14, detail ? 4 : 6); bar(kit, m, head(1.5), 0.09, 4); bar(kit, m, head(-1.5), 0.09, 4); }
  }

  // ── low hedges and beds before the front ─────────────────────────
  for (let i = 0; i < n; i++) {
    const u = t(ring[i][0]); if (normal[i][1] < 0.45 || u < 0.12 || (u > 0.72 && u < 0.8) || dice(i, 77) < (detail ? 0.5 : 0.18)) continue;
    const p = inward(ring[i], -0.6 - dice(i, 5) * 1.1); kit.material = ['hedge', 'leaf', 'hedge', 'rose'][Math.floor(dice(i, 9) * 4)]; clump(kit, p[0], ground(...p) - 0.15, p[1], 0.8, 0.6 + dice(i, 13) * 0.45, i + 900, detail ? 1 : 2);
  }
};

/** The roof's edge: rounder than the house, and over it all round. */
function roofEdge(P: ReturnType<typeof plan>): P2[] {
  const { ring, n, step, inward } = P, reach = Math.max(1, Math.round(5 / step));
  return ring.map((_, i): P2 => { let x = 0, z = 0; for (let k = -reach; k <= reach; k++) { const p = ring[(i + k + n * 2) % n]; x += p[0]; z += p[1]; } return inward([x / (2 * reach + 1), z / (2 * reach + 1)], -1.5); });
}

/** Far off: the body, the pod hung out at its end, the top flat, a dark line for every floor, and the roof. */
function far(kit: MeshKit, P: ReturnType<typeof plan>, o: { H: number; Y: (k: number) => number; floors: number; pods: readonly [number, number]; roof: (x: number) => number; ground: Ground }) {
  const { ring, inward, between } = P, { Y, floors, pods, roof, ground } = o, base = angular(ring.map((p) => inward(p, 0.8)), 1.5), part = (from: number, to = 2): P2[] => base.map((p) => between(p, from, to)).filter((p, i, all) => { const q = all[(i + 1) % all.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.05; });
  const body = part(POD), top = part(HIGH), pod = part(-1, POD + 0.02), low = Math.min(...body.map(([x, z]) => ground(x, z))) - 1;
  kit.material = 'brickPale'; ribbon(kit, body, true, () => low, () => Y(floors - 1)); ribbon(kit, pod, true, () => Y(pods[0]) - SLAB, () => Y(pods[1] + 1)); ribbon(kit, top, true, () => Y(floors - 1), () => Y(floors));
  kit.material = 'paving'; level(kit, body, () => Y(floors - 1), UP); level(kit, pod, () => Y(pods[1] + 1), UP); kit.material = 'limeTan'; level(kit, pod, () => Y(pods[0]) - SLAB, DOWN);
  const out = angular(ring.map((p) => inward(p, 0.35)), 2.2).map((p) => between(p, POD - 0.01));
  kit.material = 'panelBrown'; for (let k = 1; k < floors; k += 1) if (k % 2) ribbon(kit, out, true, () => Y(k) + 0.9, () => Y(k) + 2.4);
  const eaves = angular(roofEdge(P), 0.9);
  kit.material = 'concrete'; level(kit, eaves, (x) => roof(x) + 0.32, UP); kit.material = 'limeCream'; level(kit, eaves, roof, DOWN); kit.material = 'timberDark'; ribbon(kit, eaves, true, (p) => roof(p[0]), (p) => roof(p[0]) + 0.32);
}
