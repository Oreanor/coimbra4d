import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from './modernParts.ts';

// Walls, piers and gates that follow a line on the ground: every point is given by metres along the line, metres to its right (u) and a height.

export type Spot = { x: number; z: number; tx: number; tz: number; nx: number; nz: number };
type Fn = (s: number) => number;
const UP = v3(0, 1, 0);

export function alongWay(kit: MeshKit, spot: (s: number) => Spot) {
  const at = (s: number, u: number, y: number) => { const p = spot(s); return v3(p.x + p.nx * u, y, p.z + p.nz * u); };
  /** A face from `a` to `b` that looks to the left of the line (`k` -1) or to its right (1). */
  const face = (a: number, b: number, u: Fn, y0: Fn, y1: Fn, k: number) => { const m = spot((a + b) / 2); kit.quad(at(a, u(a), y0(a)), at(b, u(b), y0(b)), at(b, u(b), y1(b)), at(a, u(a), y1(a)), v3(m.nx * k, 0, m.nz * k)); };
  /** A strip that looks up, between two lines. */
  const flat = (a: number, b: number, u: Fn, v: Fn, y: Fn) => kit.quad(at(a, u(a), y(a)), at(b, u(b), y(b)), at(b, v(b), y(b)), at(a, v(a), y(a)), UP);
  /** A square pier about (s, u), `r` half its side; `lid`: with its top; `over`: it is a cap that juts out, and is seen from below too. */
  const pier = (s: number, u: number, r: number, y0: number, y1: number, lid = true, over = false) => {
    const p = spot(s), e = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([a, b]) => v3(p.x + p.tx * a + p.nx * (u + b), 0, p.z + p.tz * a + p.nz * (u + b))), up = (i: number, y: number) => v3(e[i % 4].x, y, e[i % 4].z);
    const out = [v3(-p.nx, 0, -p.nz), v3(p.tx, 0, p.tz), v3(p.nx, 0, p.nz), v3(-p.tx, 0, -p.tz)];
    for (let k = 0; k < 4; k++) kit.quad(up(k, y0), up(k + 1, y0), up(k + 1, y1), up(k, y1), out[k]);
    if (lid) kit.quad(up(0, y1), up(1, y1), up(2, y1), up(3, y1), UP);
    if (over) kit.quad(up(0, y0), up(1, y0), up(2, y0), up(3, y0), v3(0, -1, 0));
  };
  return { at, face, flat, pier, UP };
}
