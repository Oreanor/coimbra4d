import type { Vector3 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned, type Detail, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';

/**
 * The windowed storey of the Almedina tower, its two roofs and what stands on them, from 1541 on. Measures: the city's elevations of the south, west and north sides for the
 * works of 2011-12 (cmc-2012-torre-almedina-recuperacao-fachadas, p. 3), its scale by the tower's true width of 12.5 m; heights of both roofs by the laser survey of 2024; the east side and the colours off its photographs (pp. 6, 21, 39).
 * Before the restoration of the 1940s: two plates in Loureiro's Toponimia de Coimbra I, pp. 109 and 117. There the south side has no window in this storey, and there is no
 * oval over it; so the drawings of the 1940s (gaps1-130, 131), which show them, are the project and not a survey.
 */
export const BELT = 2.35;
/** Under the eaves, m: the storey's height; its belt is 0.34 m high and lies below that. */
const STEP = 0.34, HEAD = 0.18, IN = 1.65, RISE = 2, PEAK = 4.85;

/** Half of the gable's width on the west, m. */
const PIER = 1.08;

type Side = 'north' | 'south' | 'west' | 'east';
export type Look = 'now' | 'plates' | 'old';
type Face = { f: Facade; c: number; half: number; side: Side };

/** Quads over a wall between u0 and u1 that leave the openings free: [from, to, foot, head], from left to right. */
function wallWith(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly (readonly [number, number, number, number])[]) {
  let u = u0;
  for (const [a, b, foot, head] of holes) {
    f.panel(u, a, y0, y1, 0);
    if (foot > y0 + 0.001) f.panel(a, b, y0, foot, 0);
    if (head < y1 - 0.001) f.panel(a, b, head, y1, 0);
    u = b;
  }
  f.panel(u, u1, y0, y1, 0);
}

/** An open bay with its floor, sides, ceiling and the glazed wall behind it. */
function bay(kit: MeshKit, f: Facade, a: number, b: number, y0: number, y1: number, deep: number) {
  const side = v3(f.out.z, 0, -f.out.x), up = v3(0, 1, 0);
  kit.material = 'stone'; kit.quad(f.at(a, y0, 0), f.at(b, y0, 0), f.at(b, y0, -deep), f.at(a, y0, -deep), up);
  kit.material = 'plaster';
  kit.quad(f.at(a, y0, 0), f.at(a, y0, -deep), f.at(a, y1, -deep), f.at(a, y1, 0), side);
  kit.quad(f.at(b, y0, 0), f.at(b, y0, -deep), f.at(b, y1, -deep), f.at(b, y1, 0), side.clone().negate());
  kit.material = 'timber'; kit.quad(f.at(a, y1, 0), f.at(b, y1, 0), f.at(b, y1, -deep), f.at(a, y1, -deep), up.clone().negate());
  kit.material = 'glass'; f.panel(a, b, y0, y1, -deep);
}

/** A short stout column on the parapet's line. */
function column(kit: MeshKit, f: Facade, u: number, y0: number, y1: number, n: number) {
  kit.material = 'stoneAnca';
  const p = f.at(u, 0, -0.17);
  turned(kit, p.x, p.z, [[0.2, y0], [0.2, y0 + 0.14], [0.15, y0 + 0.22], [0.17, y0 + 0.85], [0.125, y1 - 0.32], [0.2, y1 - 0.2], [0.2, y1]], n);
}

function rail(kit: MeshKit, f: Facade, a: number, b: number, y: number) {
  kit.material = 'iron';
  for (const h of [0.08, 1]) f.block(a, b, y + h, y + h + 0.035, -0.12, -0.08);
  const n = Math.max(2, Math.round((b - a) / 0.14));
  for (let i = 1; i < n; i++) { const u = a + (b - a) * i / n; f.block(u - 0.011, u + 0.011, y + 0.08, y + 1.02, -0.111, -0.089); }
}

/** A window of eight sides: long ones up and across, short ones in the corners, with a stone rim. */
function eight(kit: MeshKit, f: Facade, u: number, y: number, detail: Detail) {
  const ring = (r: number): Plan => { const k = r * 0.5; return [[-k, -r], [k, -r], [r, -k], [r, k], [k, r], [-k, r], [-r, k], [-r, -k]]; };
  const lay = (r: number, d: number, tone: string) => { kit.material = tone; kit.fan(ring(r).map(([a, b]) => f.at(u + a, y + b, d)), f.out); };
  lay(0.68, 0.05, 'stoneAnca'); lay(0.5, 0.07, 'glass');
  if (!detail) { kit.material = 'timber'; f.block(u - 0.025, u + 0.025, y - 0.5, y + 0.5, 0.07, 0.09); }
}

function oval(kit: MeshKit, f: Facade, u: number, y: number, detail: Detail) {
  const n = detail ? 10 : 20, lay = (a: number, b: number, d: number, tone: string) => { kit.material = tone; kit.fan(Array.from({ length: n }, (_, i) => { const w = i / n * Math.PI * 2; return f.at(u + Math.cos(w) * a, y + Math.sin(w) * b, d); }), f.out); };
  lay(0.58, 0.38, 0.02, 'stone'); lay(0.51, 0.31, 0.035, 'glass');
  if (!detail) { kit.material = 'timber'; f.block(u - 0.51, u + 0.51, y - 0.018, y + 0.018, 0.035, 0.05); f.block(u - 0.018, u + 0.018, y - 0.31, y + 0.31, 0.035, 0.05); }
}

/** A window with a stone frame under the belt, at its middle `u`. */
function under(kit: MeshKit, f: Facade, u: number, eaves: number, detail: Detail, frame: string) {
  const top = eaves - BELT - STEP + 0.02, foot = eaves - 4.1;
  kit.material = frame; f.panel(u - 0.66, u + 0.66, foot, top, 0.05);
  kit.material = 'glass'; f.panel(u - 0.5, u + 0.5, foot + 0.16, top - 0.16, 0.07);
  if (!detail) { kit.material = 'white'; f.block(u - 0.03, u + 0.03, foot + 0.16, top - 0.16, 0.07, 0.09); }
}

/** The little gable over the west side with the bell the town was called in by (Sino de Correr): it breaks through the eaves. */
function bellGable(kit: MeshKit, { f, c }: Face, eaves: number, detail: Detail) {
  const half = PIER, d = 0.1, back = -0.45, y0 = eaves - 0.42;
  const right: Plan = [[half, y0], [half, eaves + 0.43], [0.8, eaves + 0.49], [0.56, eaves + 0.6], [0.38, eaves + 0.76], [0.2, eaves + 0.98], [0, eaves + 1.07]];
  const ring: Plan = [...right, ...right.slice(0, -1).reverse().map(([u, y]): [number, number] => [-u, y])];
  kit.material = 'stoneAnca';
  // (star-shaped about its foot's middle: a fan holds)
  const foot = (z: number) => f.at(c, y0, z);
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]], A = (z: number) => f.at(c + a[0], a[1], z), B = (z: number) => f.at(c + b[0], b[1], z);
    kit.tri(foot(d), A(d), B(d), f.out); kit.tri(foot(back), A(back), B(back), f.out.clone().negate());
    const across = v3(f.out.z, 0, -f.out.x).multiplyScalar(b[1] - a[1]).add(v3(0, a[0] - b[0], 0));
    kit.quad(A(d), B(d), B(back), A(back), across);
  }
  const niche = { u: c, half: 0.42, y0: eaves - 1.4, spring: eaves - 0.12, rise: 0.42 }, n = [14, 8, 4][detail];
  kit.material = 'plaster'; f.block(c - half, c + half, eaves - BELT, y0, 0, d);
  if (detail < 2) { kit.material = 'stoneAnca'; f.fill({ u: c, half: 0.6, y0: eaves - 1.56, spring: eaves - 0.12, rise: 0.58 }, d + 0.03, n); }
  kit.material = 'dark'; f.fill(niche, d + 0.045, n);
  if (detail === 2) return;
  const p = f.at(c, 0, d + 0.06), top = eaves - 0.12;
  kit.material = 'bronze'; turned(kit, p.x, p.z, [[0.31, top - 0.78], [0.25, top - 0.62], [0.2, top - 0.3], [0.16, top - 0.1], [0, top]], detail ? 6 : 12);
  const q = f.at(c, 0, (d + back) / 2);
  kit.material = 'stoneAnca'; turned(kit, q.x, q.z, [[0.1, eaves + 0.98], [0.06, eaves + 1.08], [0.14, eaves + 1.2], [0.1, eaves + 1.32], [0, eaves + 1.36]], 8);
}

/** Mouldings and tiles along one side: [out of the wall, y], each length mitred at the corners; `gap`: half of what the gable takes out of them, where they stand farther out than `behind`. */
function along(kit: MeshKit, { f, c, half }: Face, profile: readonly (readonly [number, number])[], gap = 0, behind = -0.45) {
  for (let i = 0; i + 1 < profile.length; i++) {
    let [d0, y0] = profile[i]; const [d1, y1] = profile[i + 1], n = f.out.clone().multiplyScalar(y1 - y0).add(v3(0, d0 - d1, 0));
    const strip = (a: number, ya: number, b: number, yb: number, cut: boolean) => {
      const at = (u: number, y: number, d: number): Vector3 => f.at(c + u, y, d);
      if (!cut) kit.quad(at(-half - a, ya, a), at(half + a, ya, a), at(half + b, yb, b), at(-half - b, yb, b), n);
      else for (const s of [-1, 1]) kit.quad(at(s * (half + a), ya, a), at(s * gap, ya, a), at(s * gap, yb, b), at(s * (half + b), yb, b), n);
    };
    if (gap && d1 < behind && d0 > behind) { const y = y0 + (y1 - y0) * (d0 - behind) / (d0 - d1); strip(d0, y0, behind, y, true); d0 = behind; y0 = y; }
    strip(d0, y0, d1, y1, gap > 0 && Math.max(d0, d1) > behind);
  }
}

/** A stone post on a roof's corner: over the lower roof with a ball, over the upper one with a spire. */
function finial(kit: MeshKit, x: number, z: number, y: number, turn: number, spire: boolean, detail: Detail) {
  const q = Math.SQRT2;
  kit.material = 'stoneAnca';
  turned(kit, x, z, [[0.17 * q, y - 0.35], [0.17 * q, y + 0.27], [0.21 * q, y + 0.3], [0.21 * q, y + 0.36], [0.14 * q, y + 0.42], [0.1 * q, y + 0.54]], 4, turn);
  const n = detail ? 6 : 10;
  turned(kit, x, z, spire ? [[0.08, y + 0.52], [0.15, y + 0.6], [0.15, y + 0.68], [0.07, y + 0.78], [0.05, y + 1.05], [0, y + 1.22]]
    : [[0.09, y + 0.52], [0.19, y + 0.62], [0.2, y + 0.74], [0.12, y + 0.86], [0.05, y + 0.91], [0.04, y + 0.99], [0, y + 1.02]], n);
}

/** The storey above the belt. `front`: the north side with the tall vault, from W0 (east) to W1 (west), `T` deep. */
export function almedinaTop(kit: MeshKit, front: Facade, back: Facade, W0: number, W1: number, T: number, eaves: number, detail: Detail, look: Look) {
  const peak = Math.min(W1 - W0, T) / 2 - IN; // both pairs of sides meet there, also where the tower is deeper than wide
  const o = front.out, m = (W0 + W1) / 2, half = (W1 - W0) / 2, belt = eaves - BELT, head = eaves - 0.35;
  const flank = (u: number, k: number) => { const p = front.at(u, 0, -T / 2); return facade(kit, p.x, p.z, o.z * k, -o.x * k); };
  const faces: Face[] = [{ f: front, c: m, half, side: 'north' }, { f: back, c: -m, half, side: 'south' }, { f: flank(W1, 1), c: 0, half: T / 2, side: 'west' }, { f: flank(W0, -1), c: 0, half: T / 2, side: 'east' }];
  for (const face of faces) {
    const { f, c, half: h, side } = face, plate = look === 'plates', west = side === 'west';
    /** what is open: a pair of bays, parted by a column, or on the west by the gable's pier */
    const open = side !== 'east' && !plate, bays: [number, number][] = !open ? [] : west ? [[-2.85, -PIER], [PIER, 2.85]] : [[-1.72, 1.72]];
    kit.material = 'plaster'; wallWith(f, c - h, c + h, belt, eaves, detail === 2 ? [] : bays.map(([a, b]) => [c + a, c + b, belt, eaves - HEAD - 0.3] as const));
    for (const [a, b] of bays) {
      const y1 = eaves - HEAD - 0.3;
      if (detail === 2) { kit.material = 'glass'; f.panel(c + a, c + b, belt + 0.05, y1, 0.02); continue; }
      bay(kit, f, c + a, c + b, belt, y1, 1);
      const posts = west ? [a < 0 ? a + 0.21 : b - 0.21] : [a + 0.21, 0, b - 0.21]; for (const u of posts) column(kit, f, c + u, belt, y1, detail ? 6 : 10);
      kit.material = 'stoneAnca'; f.block(c + a - 0.1, c + b + 0.1, y1 - 0.02, y1 + 0.13, 0, 0.05);
      if (!detail) for (const [p, q] of west ? [a < 0 ? [a + 0.38, b] : [a, b - 0.38]] : [[a + 0.38, -0.16], [0.16, b - 0.38]]) rail(kit, f, c + p, c + q, belt);
    }
    if (detail < 2) {
      if (side === 'east') {
        // two slits, and under the belt two windows over the neighbour's roof (p. 39)
        if (!plate) for (const u of [-1.75, 1.75]) { kit.material = 'stoneAnca'; f.panel(u - 0.2, u + 0.2, belt + 0.55, belt + 1.15, 0.03); kit.material = 'dark'; f.panel(u - 0.09, u + 0.09, belt + 0.65, belt + 1.05, 0.045); }
        if (look === 'now') for (const u of [-1.75, 1.75]) under(kit, f, u, eaves, detail, 'stoneAnca');
      } else if (!plate || side === 'north') for (const s of [-1, 1]) eight(kit, f, c + s * (h - 2.5), eaves - 1.03, detail);
      if (side === 'north') for (const s of [-1, 1]) under(kit, f, c + s * (h - 2.8), eaves, detail, plate ? 'white' : 'stoneAnca');
      if (side === 'north' && plate) {
        // half shut with boards, glazed over them
        for (const [a, b] of [[-1.72, -0.12], [0.12, 1.72]]) {
          kit.material = 'timberPale'; f.panel(c + a, c + b, belt + 0.05, belt + 0.9, 0.05);
          kit.material = 'glass'; f.panel(c + a, c + b, belt + 0.9, head - 0.08, 0.04);
          if (!detail) { kit.material = 'white'; f.block(c + a, c + b, belt + 0.88, belt + 0.94, 0.05, 0.09); for (const k of [1 / 3, 2 / 3]) { const u = c + a + (b - a) * k; f.block(u - 0.02, u + 0.02, belt + 0.94, head - 0.08, 0.04, 0.07); } }
        }
        kit.material = 'stoneOld'; f.block(c - 0.12, c + 0.12, belt, head, 0, 0.08);
      }
      if (west && look === 'now') for (const u of [-2.22, 1.8]) {
        // the two barred windows of the lower hall, over the roof next door
        const y = eaves - 9.45, tall = 2.2, half = 0.85;
        kit.material = 'stoneAnca'; f.panel(u - half - 0.12, u + half + 0.12, y - 0.1, y + tall + 0.14, 0.03); kit.material = 'glass'; f.panel(u - half, u + half, y, y + tall, 0.045);
        if (!detail) { kit.material = 'timber'; f.block(u - 0.05, u + 0.05, y, y + tall, 0.045, 0.07); kit.material = 'iron'; for (let i = 0; i <= 11; i++) { const v = u - half + i * half * 2 / 11; f.block(v - 0.01, v + 0.01, y - 0.03, y + tall + 0.05, 0.11, 0.13); } for (const v of [0.12, 0.75, 1.4, 2.05]) f.block(u - half - 0.02, u + half + 0.02, y + v, y + v + 0.025, 0.1, 0.125); }
      }
    }
    // the plaster runs on below the belt, on the east down past the windows
    if (look === 'now') { kit.material = 'plaster'; f.panel(c - h, c + h, belt - (side === 'east' ? 3 : 1.2), belt - STEP, 0.02); }
    const gap = west ? PIER : 0;
    kit.material = 'stone'; along(kit, face, [[0, belt - STEP], [0.06, belt - STEP], [0.06, belt - 0.12], [0.14, belt - 0.05], [0.14, belt], [0, belt]]);
    along(kit, face, [[0, eaves - 0.35], [0.1, eaves - 0.3], [0.14, eaves - 0.16], [0.35, eaves - 0.08], [0.35, eaves]], gap);
    kit.material = 'tile'; along(kit, face, [[0, eaves], [0.5, eaves], [0.5, eaves + 0.08], [-IN, eaves + 0.62]], gap);
    if (west) bellGable(kit, face, eaves, detail);
    // the upper stage, set back
    const p = f.at(c, 0, -IN), up: Face = { f: facade(kit, p.x, p.z, f.out.x, f.out.z), c: 0, half: h - IN, side }, top = eaves + RISE;
    kit.material = 'plaster'; up.f.panel(-up.half, up.half, eaves + 0.5, top, 0);
    if (look === 'now' && side !== 'east' && detail < 2) for (const s of [-1, 1]) oval(kit, up.f, s * 2.32, eaves + 1.12, detail);
    kit.material = 'stone'; along(kit, up, [[0, top - 0.4], [0.08, top - 0.36], [0.12, top - 0.2], [0.24, top - 0.06], [0.24, top]]);
    kit.material = 'tile'; along(kit, up, [[0, top], [0.36, top], [0.36, top + 0.08], [-peak, eaves + PEAK]]);
  }
  if (detail === 2) return;
  const turn = Math.atan2(o.z, o.x) + Math.PI / 4;
  for (const [inset, y, spire] of [[0.2, eaves + 0.3, false], [IN + 0.14, eaves + RISE + 0.24, true]] as const) for (const [u, d] of [[W0 + inset, -inset], [W1 - inset, -inset], [W1 - inset, -T + inset], [W0 + inset, -T + inset]]) { const p = front.at(u, 0, d); finial(kit, p.x, p.z, y, turn, spire, detail); }
}
