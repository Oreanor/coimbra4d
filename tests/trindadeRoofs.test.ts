import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';

// Seen from the air no roof of the Trinity lets the eye in: a slit where two ranges meet shows the back of a wall or of a slope, which is not drawn.
const all = JSON.parse(readFileSync('data/monuments.json', 'utf8')), college = all.find((m: { id: string }) => m.id === 'trindade'), church = all.find((m: { id: string }) => m.id === 'trindade-church');
type V = [number, number, number];
type Tri = { a: V; e: V; f: V; n: V };
const YEARS = [1577, 1660, 1777, 1873, 1934, 2026];

/** College and church in the frame of the college. */
function scene(year: number, detail: 0 | 1 | 2) {
  const out: Tri[] = [], turn = (d: number) => d * Math.PI / 180, A = turn(college.turn);
  for (const m of [college, church]) {
    if (m.from > year || m.to <= year) continue;
    const kit = new MeshKit(), t = turn(m.turn); MONUMENTS[m.kind](kit, m, () => -8, detail, year);
    const put = (x: number, y: number, z: number): V => {
      const X = m.at[0] - Math.cos(t) * x + Math.sin(t) * z - college.at[0], Z = m.at[1] - Math.sin(t) * x - Math.cos(t) * z - college.at[1];
      return [-Math.cos(A) * X - Math.sin(A) * Z, y + m.floor - college.floor, Math.sin(A) * X - Math.cos(A) * Z];
    };
    for (const [key, g] of kit.finish()) {
      if (key === 'timber') continue; // the undersides of the eaves, a hand below the tiles
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i += 3) {
        const [a, b, c] = [0, 1, 2].map((j) => put(p.getX(i + j), p.getY(i + j), p.getZ(i + j))), e: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f: V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        out.push({ a, e, f, n: [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]] });
      }
    }
  }
  return out;
}

/** The first face a ray meets, and whether it is met from behind. */
function first(tris: Tri[], o: V, d: V) {
  let best = Infinity, behind = false;
  for (const { a, e, f, n } of tris) {
    const det = -(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]); if (Math.abs(det) < 1e-9) continue;
    const s: V = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], t = (s[0] * n[0] + s[1] * n[1] + s[2] * n[2]) / det; if (t <= 0 || t >= best) continue;
    const q: V = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], u = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det, v = -(e[0] * q[0] + e[1] * q[1] + e[2] * q[2]) / det;
    if (u < 0 || v < 0 || u + v > 1) continue;
    best = t; behind = det < 0;
  }
  return behind;
}

test('the roofs of the college and of its church close on one another in every epoch', () => {
  for (const year of YEARS) for (const detail of [1, 2] as const) {
    const tris = scene(year, detail), holes: string[] = [];
    for (const [dx, dz] of [[1, 0.2], [-1, 0.3], [0.2, -1], [-0.3, 1], [0, 0.01]]) {
      const d: V = [dx, -0.8, dz];
      // aimed at the height of the eaves over all that is built
      for (let x = -37.3; x < 40; x += 0.83) for (let z = -35.3; z < 0; z += 0.79) {
        if (x < 2 && x > -31 && z < -8) continue;
        const aim: V = [x, 8.8, z], back = first(tris, [aim[0] - d[0] * 40, aim[1] - d[1] * 40, aim[2] - d[2] * 40], d);
        if (back) holes.push(`${x.toFixed(1)}, ${z.toFixed(1)} along ${dx}, ${dz}`);
      }
    }
    assert.deepEqual(holes.slice(0, 6), [], `${holes.length} see-through places in ${year}, detail ${detail}`);
  }
});

// Medians of the laser survey of July 2024 along each ridge, valley and eave of the present roofs (dossiers/trindade.md): x, z, height over 90.70 m.
const SURVEY: [string, number, number, number][] = [
  ['ridge of the east wing', -33.5, -16, 10.31], ['its eave to the lane', -37.2, -16, 8.66], ['its eave to the yard', -30.4, -19, 8.75], ['ridge on the street', -15, -4.3, 10.27], ['its eave to the street', -15, -0.6, 8.63], ['its eave to the yard', -15, -8, 8.58],
  ['ridge along the yard', 5.2, -16, 10.09], ['first valley', 6.6, -14, 9.42], ['middle ridge', 11.4, -12, 10.57], ['second valley', 16.4, -12, 9.41], ['ridge of the nave carried on', 13, -27.6, 10.34], ['valley north of it', 11, -22.6, 9.42], ['valley south of it', 12, -32.8, 9.41], ['ridge in the south', 12, -34.5, 10.05],
  ['cloister, east', 18.5, -10, 9.96], ['cloister, west', 35.6, -10, 10.07], ['cloister, north', 27, -2.7, 9.89], ['cloister, south', 27, -16.7, 9.97], ['eave in the west', 39.4, -10, 8.99],
];
test('the present roofs of the college lie on the laser survey', () => {
  for (const detail of [1, 2] as const) {
    const tris = scene(2026, detail).filter((t) => t.n[1] > 1e-6);
    for (const [what, x, z, want] of SURVEY) {
      let y = -Infinity;
      for (const { a, e, f } of tris) {
        const d = e[0] * f[2] - e[2] * f[0], px = x - a[0], pz = z - a[2], u = (px * f[2] - pz * f[0]) / d, v = (e[0] * pz - e[2] * px) / d;
        if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, a[1] + u * e[1] + v * f[1]);
      }
      assert.ok(Math.abs(y - want) < 0.25, `${what}, detail ${detail}: ${y.toFixed(2)} for ${want}`);
    }
  }
});
