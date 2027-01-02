import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Builder } from '../build.ts';
import type { P } from '../city.ts';
import type { GroundCut } from '../groundCut.ts';

// The level terrace behind the Arco de Almedina on which the bronze "Almedina" stands (almedinaFado.ts), the wall that holds it over the lane and its iron railing.
// Level and the edge over the lane by the laser of 2024 (0.1 m), its points moved 0.595 m east and 0.514 m north onto the outlines of the houses (ticket 1108); the sides by those outlines; the railing by photographs of 2018 and 2020. The relief of the model climbs evenly here: the terrace comes out of it to the west and runs into it to the east.
// In this frame x runs east along the edge over the lane, z south, y over the paving at the figure. Dossier: today/arco-de-almedina/fado-1371.md.

/** The outline from the corner by the arch, along the edge over the lane, then back along the houses; metres in the frame. */
export const TERRACE: readonly P[] = [[-2.7, -0.38], [3.6, -0.76], [3.8, -12.2], [-0.8, -12.55]];
/** The paving falls a little from the wall of the western house. */
export const terraceTop = (x: number) => 0.015 - 0.035 * (Math.min(x, 3.6) - 2);
/** The little square between the houses, all of it paved: its western and its eastern wall at a place, the edge over the lane. */
const west = (z: number) => -0.9 - (z + 12.65) * 0.1463, east = (z: number) => 7.1 + (z + 12.15) * 0.0659, edge = (x: number) => -0.38 - 0.0603 * (x + 2.7);
/** East of the train, and where there is no wall towards the lane, the paving goes back to the relief of the model within three metres: 0 level, 1 on the relief. */
const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };
export const toRelief = (x: number, z: number) => Math.max(smooth((x - 3.05) / 3), smooth((z + 2.05) / 0.95) * smooth((x - 3) / 0.6));
/** The relief is left out from just under the level paving up; metres from the forum and over the sea. */
export const almedinaCuts: readonly GroundCut[] = [{ from: 2013, to: 9999, above: 30.42, ring: [[-269, 18.7], [-260.35, 18.1], [-260.35, 6.15], [-267.3, 6.15]] }];

/** The railing: how far inside the edge, its rails, how far apart the balusters are; one in four goes up to the hand rail. */
export const RAIL = { inside: 0.16, from: 0.2, high: 0.92, second: 0.7, low: 0.07, step: 0.19 } as const;

const UP = v3(0, 1, 0);

/** A flat strap of iron bent in an upright plane: `half` its height on the plane, `thick` half across it. */
function strap(kit: MeshKit, at: readonly V3[], across: V3, half: number, thick: number) {
  const rows = at.map((p, i) => {
    const t = at[Math.min(i + 1, at.length - 1)].clone().sub(at[Math.max(i - 1, 0)]).normalize(), n = v3(0, 0, 0).crossVectors(across, t).normalize();
    return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([a, b]) => p.clone().addScaledVector(n, a * half).addScaledVector(across, b * thick));
  });
  for (let i = 1; i < rows.length; i++) for (let k = 0; k < 4; k++) {
    const [a, b, c, d] = [rows[i - 1][k], rows[i - 1][(k + 1) % 4], rows[i][(k + 1) % 4], rows[i][k]], mid = a.clone().add(b).add(c).add(d).multiplyScalar(0.25).sub(at[i - 1].clone().add(at[i]).multiplyScalar(0.5));
    kit.quad(a, b, c, d, mid);
  }
}

export const almedinaTerrace: Builder = (kit, _m, ground, detail) => {
  const [a, b, c, d] = TERRACE, top = ([x, z]: P) => v3(x, terraceTop(x), z), n = detail === 2 ? 1 : 6;
  kit.material = 'cobbles';
  if (detail === 2) kit.quad(top(a), top(b), top(c), top(d), UP);
  else {
    const X = 16, Z = 14, rows = Array.from({ length: Z + 1 }, (_, j) => Array.from({ length: X + 1 }, (_q, i) => {
      const t = j / Z, z0 = -13 + 13 * t, x = west(z0) + (east(z0) - west(z0)) * i / X, z = -13 + (edge(x) + 13) * t;
      const flat = terraceTop(x), land = Math.max(flat, ground(x, z) + 0.03);
      return v3(x, flat + (land - flat) * toRelief(x, z), z);
    }));
    for (let j = 1; j <= Z; j++) for (let i = 1; i <= X; i++) kit.quad(rows[j - 1][i - 1], rows[j][i - 1], rows[j][i], rows[j - 1][i], UP);
    // its edge goes down into the land, or one sees under it from the lane
    for (let i = 1; i <= X; i++) { const [p, q] = [rows[Z][i - 1], rows[Z][i]], low = (r: V3) => v3(r.x, r.y - 0.45, r.z); kit.quad(low(p), low(q), q, p, v3(0, 0, 1)); }
  }
  // the wall over the lane with its kerb; it goes down into the land
  const along = (t: number, inside = 0): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - inside];
  for (let i = 0; i < n; i++) {
    const p = along(i / n), q = along((i + 1) / n), low = (r: P) => v3(r[0], Math.min(ground(r[0], r[1] + 0.3), terraceTop(r[0])) - 0.5, r[1]);
    kit.material = 'stoneOld'; kit.quad(low(p), low(q), top(q), top(p), v3(0, 0, 1));
  }
  kit.material = 'stoneOld'; kit.quad(v3(d[0], -2, d[1]), v3(a[0], -2, a[1]), top(a), top(d), v3(-1, 0, 0));
  if (detail === 2) return;
  kit.material = 'limeGrey'; { const lift = (p: P, y: number) => v3(p[0], terraceTop(p[0]) + y, p[1]), [p, q, r, s] = [along(0), along(1), along(1, 0.34), along(0, 0.34)]; kit.quad(lift(p, 0.03), lift(q, 0.03), lift(r, 0.03), lift(s, 0.03), UP); kit.quad(lift(p, -0.14), lift(q, -0.14), lift(q, 0.03), lift(p, 0.03), v3(0, 0, 1)); }

  kit.material = 'iron';
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = v3((b[0] - a[0]) / long, 0, (b[1] - a[1]) / long), across = v3(-dir.z, 0, dir.x), end = long - 0.25;
  const at = (u: number, y: number) => { const [x, z] = along(u / long, RAIL.inside); return v3(x, terraceTop(x) + y, z); };
  // the hand rail ends in a scroll over the second rail
  const scroll = detail === 0 ? Array.from({ length: 23 }, (_, i) => { const t = i / 22, q = Math.PI / 2 - t * Math.PI * 3.3, r = 0.115 * (1 - 0.72 * t); return at(end - 0.12 + r * Math.cos(q), RAIL.high - 0.115 + r * Math.sin(q)); }) : [at(end, RAIL.high)];
  strap(kit, [at(RAIL.from, RAIL.high), at(end - 0.3, RAIL.high), ...scroll], across, 0.009, 0.024);
  strap(kit, [at(RAIL.from, RAIL.second), at(end, RAIL.second)], across, 0.009, 0.022);
  strap(kit, [at(RAIL.from, RAIL.low), at(end, RAIL.low)], across, 0.009, 0.018);
  strap(kit, [at(end, 0), at(end, RAIL.second)], across, 0.012, 0.012);
  const count = Math.round((end - RAIL.from - 0.1) / RAIL.step);
  for (let i = 0; i <= count; i++) {
    const u = RAIL.from + 0.05 + (end - 0.16 - RAIL.from) * i / count, tall = i % 4 === 0;
    if (detail) { strap(kit, [at(u, 0), at(u, tall ? RAIL.high : RAIL.second)], across, 0.022, 0.006); continue; }
    // cut out of plate like a turned baluster, seen flat
    const shape: [number, number][] = [[RAIL.low, 0.03], [0.1, 0.03], [0.115, 0.016], [0.2, 0.038], [0.3, 0.036], [0.44, 0.017], [0.56, 0.012], [0.575, 0.028], [0.6, 0.028], [0.615, 0.014], [RAIL.second, 0.03]];
    if (tall) shape.push([RAIL.second + 0.02, 0.03], [RAIL.second + 0.05, 0.014], [RAIL.second + 0.11, 0.026], [RAIL.high - 0.03, 0.013], [RAIL.high, 0.022]);
    for (const s of [-1, 1]) for (let k = 1; k < shape.length; k++) {
      const [[y, w], [y1, w1]] = [shape[k - 1], shape[k]], p = (v: number, h: number) => at(u + v, h).addScaledVector(across, s * 0.008);
      kit.quad(p(-w, y), p(w, y), p(w1, y1), p(-w1, y1), across.clone().multiplyScalar(s));
    }
    if (tall) strap(kit, [at(u, -0.02), at(u, RAIL.low)], across, 0.012, 0.012);
  }
};
