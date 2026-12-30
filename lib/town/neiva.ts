import type { House } from './city.ts';
import type { MeshKit } from './build.ts';
import type { Detail, Facade } from '../../src/world3d/landmarks/parts.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';

// Palace of Bandeira de Neiva, Rua Fernandes Tomás 76–80, built 1840–1859. The plan of its street front and what stands on it, from the
// photographs of August 2025 (dossiers/today/bandeira-de-neiva-374). The rows of openings are in fronts.ts, on the same weights.
export const NEIVA = 189511165;
/** Off the points of 2024: the wall head behind the parapet, the ridge, and how the street slope climbs to it. */
export const NEIVA_ROOF = { eaves: 57.5, ridge: 61.25, slope: 0.385 } as const;
/** Pilaster, two bays, pilaster, three bays, pilaster, two bays, pilaster. */
export const NEIVA_BAYS = [0.24, 1, 1, 0.3, 1.08, 1.08, 1.08, 0.3, 1, 1, 0.24] as const;

/** Stone pilasters, pediment with the arms, urns and the iron before the ground-floor windows. */
export function neivaFront(kit: MeshKit, f: Facade, l: number, floor: number, floors: readonly number[], parapet: number, detail: Detail) {
  const sum = NEIVA_BAYS.reduce((a, b) => a + b, 0), unit = (l - 0.4) / sum, edges = [-(l - 0.4) / 2];
  for (const w of NEIVA_BAYS) edges.push(edges[edges.length - 1] + w * unit);
  const inner = (edges[3] + edges[4]) / 2, outer = l / 2 - 0.3, lines = [-outer, inner, -inner, outer];
  const first = floor + floors[0], eaves = floor + floors.reduce((a, b) => a + b, 0), top = eaves + parapet;
  kit.material = 'stone';
  for (const u of lines) {
    // Rusticated below the string course, plain with a small capital above it.
    if (detail === 0) for (let y = floor - 0.2; y < first - 0.35; y += 0.42) f.block(u - 0.3, u + 0.3, y, Math.min(y + 0.37, first - 0.3), 0, 0.13);
    else f.block(u - 0.3, u + 0.3, floor - 0.2, first - 0.3, 0, 0.12);
    f.block(u - 0.27, u + 0.27, first, eaves - 0.3, 0, 0.1);
    if (detail < 2) f.block(u - 0.33, u + 0.33, eaves - 0.55, eaves - 0.3, 0, 0.16);
  }
  f.block(-l / 2, l / 2, first - 0.3, first, 0, 0.16);
  // The pediment stands on a low attic in front of the parapet. LiDAR 2024 has a cross roof behind it, its ridge at 61.1 m, dying into the main slope.
  const half = -inner + 0.35, base = eaves + 0.9, rise = Math.min(half * 0.62, NEIVA_ROOF.ridge - 0.15 - base), tip = base + rise, slope = NEIVA_ROOF.slope;
  kit.material = 'white';
  f.block(-half, half, eaves, base, -0.3, 0.12);
  kit.tri(f.at(-half, base, 0.12), f.at(half, base, 0.12), f.at(0, tip, 0.12), f.out);
  kit.material = 'stone';
  for (const s of [-1, 1]) kit.beam(f.at(s * half, base + 0.06, 0), f.at(0, tip + 0.06, 0), 0.24, 0.6, f.out);
  f.block(-half, half, base - 0.12, base + 0.08, -0.3, 0.3);
  kit.material = 'tile';
  for (const s of [-1, 1]) {
    const low = f.at(s * half, base, -0.2), high = f.at(0, tip, -0.2), end = f.at(0, tip, -(tip - eaves) / slope), foot = f.at(s * half, base, -(base - eaves) / slope), up = f.at(s * rise, half, 0).sub(f.at(0, 0, 0));
    kit.quad(low, high, end, foot, up);
  }
  if (detail === 2) return;
  // An oval shield under a crest, garlands on either side. What the quarters show is in the dossier; the shield is left plain.
  const cy = base + rise * 0.44, n = detail ? 10 : 20, oval = (w: number, h: number, d: number) => kit.fan(Array.from({ length: n }, (_, k) => f.at(w * Math.cos(k / n * Math.PI * 2), cy + h * Math.sin(k / n * Math.PI * 2), d)), f.out);
  kit.material = 'stone';
  oval(0.46, 0.55, 0.2);
  kit.material = 'limeSand';
  oval(0.34, 0.43, 0.23);
  kit.material = 'stone';
  f.block(-0.2, 0.2, cy + 0.5, cy + 0.68, 0.12, 0.25);
  if (!detail) for (const s of [-1, 1]) {
    const steps = 5, hang = (t: number) => f.at(s * (0.5 + 1.0 * t), cy + 0.12 - 0.3 * Math.sin(t * Math.PI) - 0.25 * t, 0.17);
    for (let k = 0; k < steps; k++) kit.beam(hang(k / steps), hang((k + 1) / steps), 0.1, 0.1, f.out);
    kit.beam(hang(1), hang(1).clone().setY(cy - 0.45), 0.08, 0.08, f.out);
  }
  // The inner pair stands on the wings, just clear of the pediment.
  for (const u of [-outer, -half - 0.36, half + 0.36, outer]) {
    const p = f.at(u, 0, -0.1);
    f.block(u - 0.28, u + 0.28, eaves, top + 0.3, -0.38, 0.16);
    f.block(u - 0.33, u + 0.33, top + 0.3, top + 0.38, -0.43, 0.21);
    const y = top + 0.38;
    turned(kit, p.x, p.z, [[0.16, y], [0.07, y + 0.12], [0.22, y + 0.34], [0.25, y + 0.52], [0.13, y + 0.62], [0.1, y + 0.74], [0, y + 0.92]], detail ? 6 : 10);
  }
  if (detail) return;
  // Iron before the windows: upright bars tied by a row of loops above and below.
  kit.material = 'wine';
  for (const k of [2, 4, 6, 8]) {
    const c = (edges[k] + edges[k + 1]) / 2, w = 0.6, y0 = floor + 0.78, y1 = floor + 2.62;
    for (let i = 0; i < 7; i++) { const u = c - w + i * w / 3; f.block(u - 0.012, u + 0.012, y0, y1 - (i === 0 || i === 6 ? 0.2 : 0.04), 0.1, 0.125); }
    for (const y of [y0 + 0.04, y0 + 0.34, y1 - 0.5]) f.block(c - w, c + w, y - 0.014, y + 0.014, 0.095, 0.13);
    for (let i = 0; i < 6; i++) for (const y of [y0 + 0.19, y1 - 0.36]) {
      const u = c - w + (i + 0.5) * w / 3, r = 0.09;
      for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, b = a + Math.PI / 4; kit.beam(f.at(u + r * Math.cos(a), y + 1.3 * r * Math.sin(a), 0.115), f.at(u + r * Math.cos(b), y + 1.3 * r * Math.sin(b), 0.115), 0.016, 0.016, f.out); }
    }
  }
}
export const isNeiva = (h: House, year: number) => h.seed === NEIVA && year >= 1860;
