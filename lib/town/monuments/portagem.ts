import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, Street } from '../city.ts';
import { courseOf, liftOf } from '../paving.ts';
import { streetGrade } from '../streetGrade.ts';
import { mix, type Path } from '../walls.ts';

type Crossing = { path: Path; from: number; W: number; way: Street; deck: (s: number) => number; bed: (s: number, length: number, width: number, offset: number) => number };
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

// AHMC, Vereações 2 (23 Jan 1515), ff. 3–4v mentions a timber passage.
// The earlier date and fork before the gate follow Coimbra Medieval,
// Rua da Cruz. Anjinho also discusses a later origin with the new tower.
// The 17 m estimate locates the crucifix relative to the tower.
export const PORTAGEM_WALL = 0.84, PARAPET_OVERHANG = 0.02;

// Alarcão 2012, fig. 37. Half the proposed 7.11 m square, shared by the bank and deck.
export const EARLY_TOWER = 7.11 / 2;
export function westSill(b: Crossing) {
  const h = EARLY_TOWER, s = b.from - h, deck = Math.min(b.deck(s - h), b.deck(s + h));
  return Math.max(deck - 1.85, Math.min(deck, b.bed(s, 0, 0, h) + 0.12));
}

export function portagemFork(b: Crossing, year: number) {
  if (b.way.id !== 'ponte-afonsina' || year !== 1500 || b.from <= 9) return null;
  return { start: b.from + 0.62, end: b.from + 3.62 };
}

// Anjinho, III, pp. 1300–02 and annex X (AHMC, Vereações 2,
// ff. 3–4v). There was already a wall along the river from a tower
// corner in 1515. The connection with the earlier tower is inferred.
// Stop the exposed run before Rua da Sota. The later retaining wall
// proposed over this one and the fill behind it do not belong in 1500.
function bankWall(kit: MeshKit, b: Crossing, ground: Ground, detail: Detail) {
  const h = EARLY_TOWER, p = b.path.spot(b.from - h);
  const point = (s: number, inset: number, y: number) => {
    const d = h - s * 0.4 - inset, u = h + s;
    return v3(p.x + d * p.tx + u * p.nx, y, p.z + d * p.tz + u * p.nz);
  };
  const end = 6, thick = 0.68;
  const ring = (a: number, e: number, y: number, lip = 0) => [
    point(a, -lip, y), point(e, -lip, y), point(e, thick + lip, y), point(a, thick + lip, y),
  ];
  const sample = [...ring(0, end, 0), ...ring(2, 4, 0)];
  const base = Math.min(...sample.map(q => ground(q.x, q.z, 'foundation'))) - 1.2;
  const crown = Math.max(...sample.map(q => ground(q.x, q.z))) + 0.8;
  kit.material = 'rough';
  kit.loft(ring(0, end, base), ring(0, end, detail ? crown : crown - 1.14), [false, !!detail]);
  if (detail) return;
  for (let i = 0; i < 4; i++) {
    const cap = i === 3, lip = cap ? 0.055 : 0;
    const y = crown - 1.14 + i * 0.31, head = cap ? crown : y + 0.31;
    const count = cap ? 8 : 10, step = end / count;
    for (let j = 0; j < count + (i % 2); j++) {
      const t = (j - (i % 2) / 2) * step;
      const a = Math.max(0, t), e = Math.min(end, t + step);
      kit.material = cap ? (j % 3 ? 'stone' : 'base') : ['stoneOld', 'base', 'rough', 'stoneOld', 'foot'][(i + 2 * j) % 5];
      kit.loft(ring(a, e, y, lip), ring(a, e, head, lip), [cap, cap]);
    }
  }
}

// The last metres of the earlier route towards S. Bartolomeu are
// conjectural. Connect the sill directly to the mapped dirt lane.
function gateApron(b: Crossing, lane: Street, ground: Ground, detail: Detail, road: Path, grade: ReturnType<typeof streetGrade>) {
  const h = EARLY_TOWER, p = b.path.spot(b.from - h), sill = westSill(b);
  const start = (u: number) => v3(p.x + p.tx * u + p.nx * (h + 0.22), sill - 0.005, p.z + p.tz * u + p.nz * (h + 0.22));
  // Match the straight terminal edge of the lane, including the cuts
  // in the actual road mesh. Its interpolated height differs from the
  // grade sampled at the middle of a long, distant triangle.
  const stations = road.cuts(0, road.length, [2.5, 5, 11][detail]);
  const edge = (s: number) => {
    const q = road.spot(s), u = lane.width / 2 - 0.035;
    const x = q.x + u * q.nx, z = q.z + u * q.nz;
    return v3(x, Math.max(ground(x, z) - 0.04, grade(s, u)) + liftOf(lane, detail) - 0.002, z);
  };
  const meet = (s: number) => {
    const i = Math.max(1, stations.findIndex(t => t >= s));
    const a = stations[i - 1], e = stations[i];
    return edge(a).lerp(edge(e), (s - a) / (e - a));
  };
  const first = road.length - 3.12, last = road.length - 0.38;
  const a = start(-1.32), b0 = start(1.32), c = meet(first), d = meet(last);
  const seam = [c, ...stations.filter(s => s > first && s < last).map(edge), d];
  const triangles = [[a, b0, c], ...seam.slice(1).map((v, i) => [a, seam[i], v])];
  function floor(x: number, z: number) {
    for (const [o, u, v] of triangles) {
      const dx = x - o.x, dz = z - o.z;
      const ux = u.x - o.x, uz = u.z - o.z, vx = v.x - o.x, vz = v.z - o.z;
      const det = ux * vz - vx * uz;
      if (Math.abs(det) < 1e-8) continue;
      const i = (dx * vz - dz * vx) / det, j = (dz * ux - dx * uz) / det;
      if (i >= 0 && j >= 0 && i + j <= 1) return o.y + i * (u.y - o.y) + j * (v.y - o.y);
    }
    return null;
  }
  function draw(kit: MeshKit) {
    kit.material = 'earth';
    for (const [o, u, v] of triangles) kit.tri(o, u, v, UP);
    // Ease the earth out to the bank instead of leaving a vertical cut.
    for (const [l, r] of [[a, d], [c, b0]]) {
      const out = v3(l.z - r.z, 0, r.x - l.x).normalize();
      const toe = (v: typeof a) => {
        const q = v.clone().addScaledVector(out, 0.48);
        q.y = Math.min(v.y, ground(q.x, q.z)) - 0.08;
        return q;
      };
      kit.quad(l, r, toe(r), toe(l), UP);
    }
  }
  return { floor, draw };
}

/** A timber ramp to the downstream bank. Stations run out from the
 * bridge axis. The first bay is level across the gap in the parapet.
 * The bank end is fitted to the last stretch of the mapped Rua da Sota. */
export function portagemWalk(b: Crossing, ground: Ground, year: number, others?: readonly Street[], detail: Detail = 0) {
  const opening = portagemFork(b, year);
  if (!opening) return null;
  const half = (opening.end - opening.start) / 2;
  const p = b.path.spot(opening.start + half), edge = b.W / 2 + PARAPET_OVERHANG;
  const bend = 6, end = 17.4, lip = edge - PORTAGEM_WALL, level = b.deck(opening.start + half) + 0.02;
  const along = v3(p.tx, 0, p.tz), outward = v3(p.nx, 0, p.nz);
  const offset = (s: number) => s <= bend ? 0 : -8.13 * (s - bend) / (end - bend);
  const place = (s: number, u: number, y: number) => {
    const t = offset(s) + u;
    return v3(p.x + p.nx * s + p.tx * t, y, p.z + p.nz * s + p.tz * t);
  };
  const lane = others?.find(w => w.id === 'rua-da-sota-1500');
  const path = lane && courseOf(lane), grade = lane && streetGrade(lane, ground, lane.width / 2);
  const apron = lane && path && path.length > 3.12 && grade ? gateApron(b, lane, ground, detail, path, grade) : null;
  const landing = (u: number) => {
    const { x, z } = place(end, u, 0), land = ground(x, z);
    if (!lane || !path || !grade) return land;
    const { s, away } = path.nearest([x, z]);
    if (away > lane.width / 2) return land;
    const c = path.spot(s);
    return Math.max(land - 0.04, grade(s, (x - c.x) * c.nx + (z - c.z) * c.nz)) + liftOf(lane, detail);
  };
  const left = landing(-half), right = landing(half);
  const height = (s: number, u: number) => s <= edge ? level :
    mix(level, mix(left, right, (u + half) / (2 * half)), (s - edge) / (end - edge));
  const at = (s: number, u: number, dy = 0) => place(s, u, height(s, u) + dy);
  const floor = (x: number, z: number) => {
    const approach = apron?.floor(x, z);
    if (approach != null) return approach;
    const dx = x - p.x, dz = z - p.z, s = dx * p.nx + dz * p.nz;
    if (s < lip - 1e-6 || s > end + 1e-6) return null;
    const u = dx * p.tx + dz * p.tz - offset(s);
    return Math.abs(u) <= half + 1e-6 ? height(s, u) : null;
  };
  function draw(kit: MeshKit) {
    bankWall(kit, b, ground, detail);
    apron?.draw(kit);
    // All detail levels use the same section at the bend. The deck is
    // continuous beneath the narrow dark joints between transverse planks.
    const first = edge + 0.56;
    const bays = [lip, edge, first, bend, 8.28, 10.56, 12.84, 15.12, end];
    for (let i = 1; i < bays.length; i++) {
      const a = bays[i - 1], e = bays[i];
      kit.material = 'timberWorn';
      kit.quad(at(a, -half), at(a, half), at(e, half), at(e, -half), UP);
      if (e <= edge) continue;
      kit.material = 'timberDark';
      kit.quad(at(a, -half, -0.13), at(a, half, -0.13), at(e, half, -0.13), at(e, -half, -0.13), DOWN);
      for (const k of [-1, 1]) {
        const d = k * half;
        kit.quad(at(a, d), at(e, d), at(e, d, -0.13), at(a, d, -0.13), along.clone().multiplyScalar(k));
      }
      if (!detail) {
        const num = Math.ceil((e - a) / 0.31);
        for (let j = 0; j < num; j++) {
          const s = mix(a, e, j / num);
          kit.quad(at(s, -half, 0.006), at(s, half, 0.006), at(s + 0.017, half, 0.006), at(s + 0.017, -half, 0.006), UP);
        }
      }
      kit.material = 'timber';
      for (const k of [-1, 1]) {
        const d = k * (half - 0.21);
        kit.beam(at(a, d, -0.26), at(e, d, -0.26), 0.24, 0.3, UP);
        // The handrail stops short of the landing, as in the B04 views.
        if (e < end) kit.beam(at(a, k * (half - 0.08), 0.97), at(e, k * (half - 0.08), 0.97), 0.115, 0.12, UP, [a === edge, i === bays.length - 2]);
      }
    }
    for (const [i, s] of bays.entries()) {
      if (s < edge || s === end) continue;
      for (const k of [-1, 1]) {
        const u = k * (half - 0.08), d = k * (half - 0.21);
        kit.material = 'timber';
        kit.beam(at(s, u, -0.13), at(s, u, 0.97), 0.115, 0.115, along);
        if (!detail && s > first) {
          const m = (bays[i - 1] + s) / 2;
          kit.beam(at(m, u, -0.11), at(m, u, 0.97), 0.082, 0.082, along);
        }
        if (s === edge) continue;
        const toe = at(s, d, -0.52);
        toe.y = Math.min(toe.y, ground(toe.x, toe.z, 'foundation')) - 0.85;
        kit.material = 'timberDark';
        kit.beam(toe, at(s, d, -0.35), 0.24, 0.24, outward);
        if (!detail) for (const sign of [-1, 1]) {
          const t = mix(s, bays[i + sign], 0.32);
          kit.beam(at(s, d, -0.93), at(t, d, -0.36), 0.14, 0.16, UP);
        }
      }
      if (s > edge && detail < 2)
        kit.beam(at(s, -half, -0.43), at(s, half, -0.43), 0.21, 0.19, UP, [true, true]);
    }
    // Close the end grain even on a grade falling across the street.
    kit.material = 'timberDark';
    kit.quad(at(end, -half), at(end, half), at(end, half, -0.52), at(end, -half, -0.52), outward);
  }
  return { floor, draw };
}
