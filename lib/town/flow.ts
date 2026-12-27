import type { Matrix4 } from 'three';
import { type MeshKit, type V3, v3 } from '../../src/world3d/landmarks/meshKit.ts';

/** Endpoints in town metres. Lift is the initial vertical speed times flight time.
 * Spread is the clear radius on the receiving surface. Width zero means a spring at the surface. */
export type Flow = { from: [number, number, number]; to: [number, number, number]; spread: number; lift: number; width: number };
type Sink = (a: V3, b: V3, spread: number, lift: number, width: number) => void;
const sinks = new WeakMap<MeshKit, Sink>();

export function collectFlows(kit: MeshKit, flows: Flow[], frame: Matrix4) {
  sinks.set(kit, (a, b, spread, lift, width) => {
    flows.push({ from: a.clone().applyMatrix4(frame).toArray(), to: b.clone().applyMatrix4(frame).toArray(), spread, lift, width });
  });
}

/** Carry a nested builder's jets through the very same transform as its stonework. */
export function projectFlows(local: MeshKit, parent: MeshKit, place: (p: V3) => V3) {
  const sink = sinks.get(parent);
  if (sink) sinks.set(local, (a, b, ...rest) => sink(place(a), place(b), ...rest));
}

export function jetPoint(a: V3, b: V3, lift: number, t: number) {
  return a.clone().lerp(b, t).setY(a.y + lift * t - (a.y - b.y + lift) * t * t);
}

export function jet(kit: MeshKit, a: V3, b: V3, spread: number, lift = 0, width = 0.036) {
  const sink = sinks.get(kit);
  if (sink) return sink(a, b, spread, lift, width);
  // Standalone models and static exports have no clock.
  const material = kit.material, side = v3(b.z - a.z, 0, a.x - b.x).normalize();
  if (!side.lengthSq()) side.x = 1;
  kit.material = 'water';
  let p = a;
  for (let i = 1; i <= 5; i++) {
    const q = jetPoint(a, b, lift, i / 5);
    kit.beam(p, q, width, width, side);
    p = q;
  }
  kit.material = material;
}

export function ripple(kit: MeshKit, at: V3, spread: number) {
  sinks.get(kit)?.(at, at, spread, 0, 0);
}

/** Spouts distributed round the edge of a bowl, or rising from a central nozzle. */
export function ringJets(kit: MeshKit, x: number, z: number, count: number, [r0, y0]: [number, number], [r1, y1]: [number, number], spread: number, lift = 0, width = 0.03) {
  // Keep the original quiet tiers in static exports. Raised plumes affect the silhouette.
  if (!lift && !sinks.has(kit)) return;
  for (let i = 0; i < count; i++) {
    const angle = 2 * Math.PI * i / count, dx = Math.cos(angle), dz = Math.sin(angle);
    jet(kit, v3(x + r0 * dx, y0, z + r0 * dz), v3(x + r1 * dx, y1, z + r1 * dz), spread, lift, width);
  }
}
