import { ORIGIN } from './cruzClosePlan.ts';
import { projectFlows } from '../flow.ts';
import { MeshKit, type Builder } from '../build.ts';
import { v3, type V3 } from './medievalKit.ts';
import { within, type VolumeName } from './medievalVolumes.ts';

// The frame the brief of Santa Cruz is measured in (sites/coimbra-timeline/dossiers/santa-cruz-brief.md, part 0), and what its files take from the common kits.

export { archCurve, boxFaces, DOWN, facade, swept, turned, UP, v3, type Facade, type V3 } from './medievalKit.ts';
export type { Hole } from './medievalParts.ts';

/** A kit that moves what it is given and hands it on. */
class Moved extends MeshKit {
  readonly to: MeshKit; readonly by: V3;
  constructor(to: MeshKit, by: V3) { super(); projectFlows(this, to, p => p.clone().add(by)); this.to = to; this.by = by; }
  override tri(a: V3, b: V3, c: V3, out?: V3) { this.to.material = this.material; this.to.tri(a.clone().add(this.by), b.clone().add(this.by), c.clone().add(this.by), out); }
  override smoothSurface(points: V3[], indices: Uint16Array) { this.to.material = this.material; this.to.smoothSurface(points.map(p => p.clone().add(this.by)), indices); }
}
/** The middle of the front on the plane of its towers, at the sill (19.34 m over the sea), in the complex's frame. */
export { ORIGIN };
/** The kit and the land in that frame. */
export function measured(name: VolumeName, kit: MeshKit, it: Parameters<Builder>[1], land: Parameters<Builder>[2]) {
  const w = within(name, kit, it, land), { x, y, z } = ORIGIN;
  return { kit: new Moved(w.kit, v3(x, y, z)) as MeshKit, ground: (a: number, b: number) => w.ground(a + x, b + z) - y };
}
