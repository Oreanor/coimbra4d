import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';

const UP = v3(0, 1, 0);

// Local wear is interpretive. Centre each run on a joint or projection,
// with a wider head, a second short trail and a narrow, lighter tail.
// 'point' follows the receiving surface and includes its small offset.
export function runoff(kit: MeshKit, point: (x: number, drop: number) => V3, out: V3,
  width: number, length: number, skew: number, concrete = false) {
  const at = (u: number, t: number) => point(width * (u + skew * t * 0.17), length * t);
  const a = at(-0.34, 0.18), b = at(0.18, 0.26 + skew * 0.12);
  kit.material = concrete ? 'limeDark' : 'foot';
  kit.quad(at(-0.52, 0), at(0.37, 0), b, a, out);
  // Taper the value towards the surrounding limestone. The two
  // uneven runs end on a slant, without a pointed silhouette.
  kit.material = concrete ? 'limeSmoke' : 'rubbleGrey';
  kit.tri(at(0.46, 0), at(0.59, 0), at(0.41, 0.34 + skew * 0.17), out);
  kit.quad(a, b, at(-0.01, 0.64 - skew * 0.17), at(-0.21, 0.79 + skew * 0.14), out);
}

// Remove a flake from the exposed edge. The two unbroken faces and
// the two fracture planes share the same vertices, even on a grade.
export function wornEdge(kit: MeshKit, start: V3, end: V3, back: V3, far: V3,
  foot: V3, toe: V3, inward: V3, seed: number) {
  const t = 0.22 + 0.56 * seed;
  const r = Math.min(0.16, (0.082 + seed * 0.089) / start.distanceTo(end));
  const l = start.clone().lerp(end, t - r), h = start.clone().lerp(end, t + r * 0.76);
  const chip = start.clone().lerp(end, t).lerp(back.clone().lerp(far, t), 0.065 + seed * 0.036);
  const flake = start.clone().lerp(end, t - r * 0.25).lerp(foot.clone().lerp(toe, t - r * 0.25), 0.32 - 0.16 * seed);
  const face = (a: V3, b: V3, c: V3, normal: V3) => {
    kit.quad(a, start, l, c, normal);
    kit.tri(a, c, b, normal);
    kit.quad(b, c, h, end, normal);
  };
  face(back, far, chip, UP);
  face(foot, toe, flake, inward);
  kit.material = 'stoneOld';
  kit.tri(l, chip, flake, inward.clone().add(UP));
  kit.material = 'rubbleGrey';
  kit.tri(flake, chip, h, inward.clone().add(UP));
}

// Four facets make the head catch light as one walks along a girder.
export function rivet(kit: MeshKit, centre: V3, normal: V3, tangent: V3, radius: number) {
  const up = normal.clone().cross(tangent).normalize();
  const tip = centre.clone().addScaledVector(normal, radius * 0.68);
  const rim = [tangent, up, tangent, up].map((v, j) => centre.clone().addScaledVector(v, j < 2 ? radius : -radius));
  for (let j = 0; j < 4; j++) kit.tri(rim[j], rim[(j + 1) % 4], tip, normal);
}
