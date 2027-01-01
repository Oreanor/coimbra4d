import type { Builder } from '../build.ts';
import { facade, v3 } from './modernParts.ts';

// Edifício Ponte, by Gonçalo Byrne: three floors over the metrobus between Rua da Sofia and Avenida Dom Sesnando Davides, 2024.
// Plan: OpenStreetMap way 1360758259; heights: laser of 2024 (roof 38.3, rim 39.3, the terrace behind 25.7 and its rim 26.8);
// front: Street View of June 2026. The back wall over the terrace is a guess. x along the front to the north, z out to Rua da Sofia.
// Dossier: sites/coimbra-timeline/dossiers/streets-under-houses/README.md

type P = readonly [number, number];
/** Front south, front north, back north, back south. */
export const PONTE: readonly [P, P, P, P] = [[-7.03, 0], [7.03, 0], [5.46, -14.4], [-5.09, -12.8]];
export const PONTE_FLOOR = 20.9, SOFFIT = 4.1, LEVELS = [4.9, 9.1, 13.35, 17.4];
const RIM = 18.4, TERRACE = 4.8, DEEP = 9.7, THICK = 0.55;
const side = (i: 0 | 1, z: number) => { const [a, b] = i ? [PONTE[1], PONTE[2]] : [PONTE[0], PONTE[3]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); };
/** The two walls the bridge rests on, as rings. */
export const ponteWalls = (): P[][] => ([0, 1] as const).map((i) => { const s = i ? -THICK : THICK, back = PONTE[i ? 2 : 3]; return [PONTE[i], [PONTE[i][0] + s, 0], [back[0] + s, back[1]], back]; });

const edificioPonte: Builder = (kit, _it, ground, detail) => {
  const foot = Math.min(...PONTE.map(([x, z]) => ground(x, z))) - 1, plane = (ring: readonly P[], y: number, up: number) => kit.quad(...ring.map(([x, z]) => v3(x, y, z)) as [ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>, ReturnType<typeof v3>], v3(0, up, 0));
  const between = ([a, b]: P, [c, d]: P, y0: number, y1: number, out: P) => kit.quad(v3(a, y0, b), v3(c, y0, d), v3(c, y1, d), v3(a, y1, b), v3(out[0], 0, out[1]));
  const L: P = [side(0, -DEEP), -DEEP], R: P = [side(1, -DEEP), -DEEP], [A, B, C, D] = PONTE;
  kit.material = 'white';
  // side walls from the ground to the rim, low behind; inside the passage they stand a little closer
  for (const [front, mid, back, s] of [[A, L, D, -1], [B, R, C, 1]] as const) {
    between(front, mid, foot, RIM, [s, 0]); between(mid, back, foot, TERRACE + 1.1, [s, 0]);
    const t = -s * THICK; between([front[0] + t, 0], [back[0] + t, back[1]], foot, SOFFIT, [-s, 0]);
    between(front, [front[0] + t, 0], foot, SOFFIT, [0, 1]); between(back, [back[0] + t, back[1]], foot, SOFFIT, [0, -1]);
    between([mid[0] + t * 0.6, mid[1]], [back[0] + t * 0.6, back[1]], TERRACE, TERRACE + 1.1, [-s, 0]);
  }
  kit.material = 'plaster'; plane(PONTE, SOFFIT, -1);
  kit.material = 'gravel'; plane([L, R, C, D], TERRACE, 1); plane([A, B, R, L], LEVELS[3], 1);
  // both long walls: a grid of deep openings, three floors of five
  for (const [half, z, out] of [[7.03, 0, 1], [(R[0] - L[0]) / 2, -DEEP, -1]] as const) {
    const f = facade(kit, out > 0 ? 0 : (L[0] + R[0]) / 2, z, 0, out), n = out > 0 ? 5 : 4, end = 0.75, pier = 0.45, w = (half * 2 - 2 * end - (n - 1) * pier) / n;
    kit.material = 'white'; if (out > 0) f.panel(-half, half, SOFFIT, LEVELS[0], 0);
    for (let i = 0; i < 3; i++) {
      const y0 = LEVELS[i], y1 = i < 2 ? LEVELS[i + 1] : RIM, holes = Array.from({ length: n }, (_, k) => ({ u: -half + end + w / 2 + k * (w + pier), half: w / 2, y0: y0 + (out > 0 || i ? 0.02 : 0.15), spring: LEVELS[i + 1] - 0.75, rise: 0 }));
      kit.material = 'white'; if (detail === 2) f.panel(-half, half, y0, y1, 0); else f.wall(-half, half, y0, y1, holes, 1, { depth: 1, reveal: 'white' });
      for (const o of holes) {
        kit.material = 'glass'; f.fill(o, detail === 2 ? 0.05 : -0.98, 1);
        if (!detail) { kit.material = 'ironWhite'; const m = o.u + o.half * 0.35; f.panel(m - 0.04, m + 0.04, o.y0, o.spring, -0.95); }
      }
    }
  }
  // the rim of the roof, seen from inside, and that of the terrace
  kit.material = 'white'; const t = 0.35, inner: P[] = [[A[0] + t, -t], [B[0] - t, -t], [R[0] - t, -DEEP + t], [L[0] + t, -DEEP + t]], outer: P[] = [A, B, R, L];
  outer.forEach((p, i) => { const j = (i + 1) % 4, q = outer[j], m = inner[i], n = inner[j]; plane([p, q, n, m], RIM, 1); between(m, n, LEVELS[3], RIM, [-(m[0] + n[0]) / 2, -DEEP / 2 - (m[1] + n[1]) / 2]); });
  between(C, D, SOFFIT, TERRACE + 1.1, [0, -1]); const c: P = [C[0] - t, C[1] + t], d: P = [D[0] + t, D[1] + t]; between(c, d, TERRACE, TERRACE + 1.1, [0, 1]); plane([C, D, d, c], TERRACE + 1.1, 1);
  plane([L, [L[0] + t, L[1]], d, D], TERRACE + 1.1, 1); plane([[R[0] - t, R[1]], R, C, c], TERRACE + 1.1, 1);
};

/** The western end of the house at Praça 8 de Maio 40, new since the works of 2024: outer walls and hipped tiles that go on its roof. Laser only. */
export const WEST_END: readonly P[] = [[-3.7, 0], [3.7, 0], [4.2, -5.6], [-4, -5.8]];
const ponteWestEnd: Builder = (kit, _it, ground) => {
  const [a, b, c, d] = WEST_END, foot = Math.min(...WEST_END.map(([x, z]) => ground(x, z))) - 1, eaves = 14.3, ridge = 15.6, r = v3(0, ridge, 0), h = v3(0.1, ridge - 0.1, -3.1);
  const wall = ([x, z]: P, [X, Z]: P, n: P) => kit.quad(v3(x, foot, z), v3(X, foot, Z), v3(X, eaves, Z), v3(x, eaves, z), v3(n[0], 0, n[1]));
  // (the side at the old house shows a little over its roof)
  kit.material = 'white'; wall(a, b, [0, 1]); kit.tri(v3(a[0], eaves, a[1]), v3(b[0], eaves, b[1]), r, v3(0, 0, 1)); wall(b, c, [1, 0]); wall(c, d, [0, -1]); wall(d, a, [-1, 0]);
  const at = ([x, z]: P) => v3(x, eaves, z), up = v3(0, 1, 0);
  kit.material = 'tile'; kit.quad(at(b), at(c), h, r, up); kit.quad(at(d), at(a), r, h, up); kit.tri(at(c), at(d), h, up);
};
export const PONTE_KINDS: Record<string, Builder> = { edificioPonte, ponteWestEnd };
