import type { Detail, MeshKit } from './build.ts';
import type { Ground, House } from './city.ts';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';

/**
 * 6192, yard behind Rua Oliveira Matos, 2026: no house, a tilted table of solar panels standing free (ticket 515).
 * Plan: orthophoto of CMC 2024. Plane: laser of 2024, 70.6 m at the low south-west edge and 75.9 m at the high one.
 * The single mast under it is a guess: from above it can't be seen. Dossier: dossiers/today/rua-oliveira-matos
 */
export function isOliveiraSolar(h: House) {
  return h.seed === 1213495950 && !h.front && !h.courts && h.outline?.length === 4;
}

/** High edge first: north, east, then the low south and west corners. */
const TABLE = [[450.6, 46.8], [454.6, 50.7], [450.2, 54.6], [446.3, 50.4]] as const;
const COLUMNS = 5, ROWS = 4;
const level = (x: number, z: number) => 75.6 + 0.407 * (x - 451.2) - 0.4458 * (z - 46.3);

export function oliveiraSolar(kit: MeshKit, h: House, detail: Detail, ground?: Ground) {
  const saved = kit.material;
  const [a, b, c, d] = TABLE.map(([x, z]) => v3(x, level(x, z), z));
  const at = (s: number, t: number) => a.clone().lerp(b, s).lerp(d.clone().lerp(c, s), t);
  const normal = b.clone().sub(a).cross(d.clone().sub(a)).normalize(); if (normal.y < 0) normal.negate();
  const lift = (p: V3, k: number) => p.clone().addScaledVector(normal, k);
  const mid = at(0.5, 0.5), base = ground?.(mid.x, mid.z) ?? h.foot;
  kit.material = 'slate';
  const top = [a, b, c, d].map(p => lift(p, 0.05));
  kit.quad(top[0], top[3], top[2], top[1], normal);
  kit.material = 'ironWhite';
  const below = [a, b, c, d].map(p => lift(p, -0.03));
  kit.quad(below[0], below[1], below[2], below[3], normal.clone().negate());
  for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) kit.beam(p, q, 0.1, 0.12, normal, [true, true]);
  if (detail < 2) {
    for (let i = 1; i < COLUMNS; i++) kit.beam(lift(at(i / COLUMNS, 0), 0.05), lift(at(i / COLUMNS, 1), 0.05), 0.06, 0.03, normal, [true, true]);
    for (let i = 1; i < ROWS; i++) kit.beam(lift(at(0, i / ROWS), 0.05), lift(at(1, i / ROWS), 0.05), 0.06, 0.03, normal, [true, true]);
  }
  kit.material = 'iron';
  for (const t of [0.28, 0.72]) kit.beam(lift(at(0.04, t), -0.14), lift(at(0.96, t), -0.14), 0.12, 0.16, normal, [true, true]);
  kit.beam(lift(at(0.5, 0.1), -0.28), lift(at(0.5, 0.9), -0.28), 0.16, 0.2, normal, [true, true]);
  kit.box(mid.x, mid.z, base - 0.3, mid.y - 0.3, 0.2, 0.2);
  kit.material = 'concrete';
  kit.box(mid.x, mid.z, base - 0.4, base + 0.25, 0.7, 0.7);
  kit.material = saved;
}
