import assert from 'node:assert/strict';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, roofProfiles } from '../lib/town/houses.ts';
import type { House, P, CompoundRoof } from '../lib/town/city.ts';
import { compoundFaces, elevation, roofHeight } from '../lib/town/roofPlanes.ts';
import { area, inside } from '../scripts/town/outlines.mjs';

function peak(model: CompoundRoof, ring: P[]) {
  return Math.max(
    ...compoundFaces(ring, model).flatMap((f) => f.outline.map((p) => elevation(f.plane, ring[0], p))),
  );
}

// A surveyed dormer is drawn as a separate closed box over the continuous
// slope. Its two horizontal faces must not be added to the main roof area.
function dormerLids({ ring, dormers, lights }: ReturnType<typeof roofProfiles>[number]) {
  const flat = (dormers ?? []).flatMap(({ edge, centres, cap, inset, back }) => {
    const a = ring[edge],
      b = ring[(edge + 1) % ring.length],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    return centres.map((u) => ({
      matches([x, z]: P, y: number) {
        const along = ((x - a[0]) * dx + (z - a[1]) * dz) / length - length / 2;
        const across = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / length;
        return (
          Math.abs(Math.abs(along - u) - 0.84) < 0.002 &&
          (Math.abs(across - back) < 0.002 || Math.abs(across - inset + 0.08) < 0.002) &&
          (Math.abs(y - cap) < 0.002 || Math.abs(y - cap + 0.06) < 0.002)
        );
      },
      area: 0,
      expected: 2 * 1.68 * (back - inset + 0.08),
    }));
  });
  const pitched = Object.entries(lights ?? {}).flatMap(([key, locations]) => {
    const edge = Number(key),
      a = ring[edge],
      b = ring[(edge + 1) % ring.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    return locations.map((t) => {
      const half = Math.min(0.71, length * Math.min(t, 1 - t) - 0.12) + 0.12;
      return {
        matches([x, z]: P) {
          const along = Math.abs(((x - a[0]) * dx + (z - a[1]) * dz) / length - t * length);
          const across = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / length;
          return (
            (along < 0.002 || Math.abs(along - half) < 0.002) &&
            (Math.abs(across - 0.32) < 0.002 || Math.abs(across - 2.2) < 0.002)
          );
        },
        area: 0,
        expected: 2 * half * (2.2 - 0.32),
      };
    });
  });
  return [...flat, ...pitched];
}

/** The narrow tiled overhang of a surveyed eaves lies outside the outline. It has to follow
 * the roof plane at its own wall, project 0.57 m at most and drop no lower than its fascia. */
function onLip({ ring, lips }: ReturnType<typeof roofProfiles>[number], tri: P[], ys: number[], height: (p: P) => number) {
  const edges = typeof lips === 'number' ? [lips] : (lips ?? []);
  const turn = Math.sign(area(ring));
  return edges.some((i) => {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const out = tri.map((v) => (turn * ((v[0] - a[0]) * dz - (v[1] - a[1]) * dx)) / length);
    return (
      Math.max(...out) > 0.01 &&
      tri.every((v, k) => {
        const t = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dz) / length ** 2;
        const drop = height([a[0] + dx * t, a[1] + dz * t]) - ys[k];
        return t > -0.001 && t < 1.001 && out[k] > -0.002 && out[k] < 0.57 && drop > -0.002 && drop < 0.25;
      })
    );
  });
}

/** Where two overhanging edges meet, a corner piece closes the gap between them. It lies wholly outside the
 * outline, no farther than the two overhangs reach together, and hangs from the height of the wall at that corner. */
function onLipCorner({ ring, lips }: ReturnType<typeof roofProfiles>[number], tri: P[], ys: number[], height: (p: P) => number) {
  if (!Array.isArray(lips)) return false;
  // whatever has its middle within the outline belongs to the roof and is measured as such
  if (inside(ring, (tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3)) return false;
  const turn = Math.sign(area(ring)),
    n = ring.length;
  return lips.some((i) => {
    const before = (i + n - 1) % n;
    if (!lips.includes(before)) return false;
    const c = ring[i];
    const sides = [before, i].map((k) => {
      const a = ring[k],
        b = ring[(k + 1) % n],
        length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { x: (b[0] - a[0]) / length, z: (b[1] - a[1]) / length };
    });
    const [p, q] = sides,
      corner = height(c),
      // how far the corner of two bands of this width lies from the corner of the walls
      reach = 0.57 * Math.sqrt(2 / (1 + p.x * q.x + p.z * q.z));
    return tri.every((v, k) => {
      const dx = v[0] - c[0],
        dz = v[1] - c[1];
      const out = sides.map((s) => turn * (dx * s.z - dz * s.x));
      // beyond the end of the first wall or before the start of the second
      const past = dx * p.x + dz * p.z > -0.002 || dx * q.x + dz * q.z < 0.002;
      const drop = corner - ys[k];
      return past && Math.max(...out) > -0.002 && out.every((o) => o < 0.57) && Math.hypot(dx, dz) < reach && drop > -0.002 && drop < 0.25;
    });
  });
}

/** Check the raw measurements and the finished mesh separately. Dated
 * surveys can add a stack, change the roof finish, or refine a pitch. */
export function checkRoofMesh(h: House, details: readonly (0 | 1 | 2)[]) {
  const volumes = roofProfiles(h, 2026);
  const measuredVolumes = volumes.filter((p) => p.roof.planes || p.roof.compound);
  assert.equal(measuredVolumes.length, 1, 'expected one measured roof ' + h.seed);
  const [profile] = measuredVolumes;
  const { ring, roof } = profile;
  const measured = h.lidar!,
    origin = ring[0],
    compound = roof.compound,
    planes = compound?.slopes ?? roof.planes;
  assert.ok(planes, 'missing roof ' + h.seed);
  const tolerance = measured.compound?.slopes ? 0.003 : 0.002;
  const finishes = new Set([
    roof.tile === 'gravel' ? 'tile' : roof.tile,
    compound && 'gravel',
    compound?.finish,
    ...(compound?.caps ?? []).map((c) => c.finish),
  ]);
  if (measured.compound)
    assert.ok(
      Math.abs(peak(measured.compound, h.outline!) - measured.ridge) < 0.011,
      'survey peak ' + h.seed,
    );
  const ridge = compound ? peak(compound, ring) : measured.ridge;
  for (const detail of details) {
    const kit = new MeshKit(),
      lids = dormerLids(profile);
    buildHouse(kit, h, 2026, detail);
    let sum = 0,
      top = -Infinity;
    for (const [name, geo] of kit.finish()) {
      const p = geo.getAttribute('position');
      assert.ok(p.array.every(Number.isFinite), String(h.seed));
      if (!finishes.has(name)) continue;
      for (let i = 0; i < p.count; i += 3) {
        const tri: P[] = [i, i + 1, i + 2].map((j) => [p.getX(j), p.getZ(j)]);
        const extent = Math.abs(area(tri));
        const lid = lids.find((l) => tri.every((v, k) => l.matches(v, p.getY(i + k))));
        if (lid) {
          lid.area += extent;
          continue;
        }
        if (profile.lips != null) {
          const ys = [0, 1, 2].map((k) => p.getY(i + k));
          const wall = (v: P) => roofHeight(planes, origin, v, compound?.groups);
          if (onLip(profile, tri, ys, wall) || onLipCorner(profile, tri, ys, wall)) continue;
        }
        const x = tri.reduce((s, v) => s + v[0], 0) / 3,
          z = tri.reduce((s, v) => s + v[1], 0) / 3;
        // The separate entrance canopy projects into the setback.
        if (volumes.length > 1 && !inside(ring, x, z)) continue;
        sum += extent;
        if (extent < 0.00001 && measured.compound) continue;
        // A lantern may stand on a raised room: the later one covers the earlier.
        const cap = compound?.caps?.findLast((c) => inside(c.ring, x, z));
        for (const [k, v] of tri.entries()) {
          const y = p.getY(i + k);
          top = Math.max(top, y);
          let target = cap
            ? elevation(cap.plane, origin, v)
            : roofHeight(planes, origin, v, compound?.groups);
          if (cap?.gable) {
            const [a, , , b] = cap.ring,
              dx = b[0] - a[0],
              dz = b[1] - a[1];
            const across = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dz) / (dx * dx + dz * dz);
            target += cap.gable * (1 - Math.abs(2 * across - 1));
          }
          assert.ok(Math.abs(y - target) < tolerance, `face ${h.seed} ${name} ${y} vs ${target}`);
        }
      }
    }
    for (const lid of lids) assert.ok(Math.abs(lid.area - lid.expected) < 0.002, 'dormer ' + h.seed);
    assert.ok(Math.abs(sum - Math.abs(area(ring))) < 0.1, 'coverage ' + h.seed);
    assert.ok(Math.abs(top - ridge) < 0.011, 'peak ' + h.seed);
  }
}
