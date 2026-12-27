import type { Matrix4 } from 'three';
import type { MapCamera } from '../src/world3d/map/camera.ts';

// The map's camera draws from 0.75 m on. An eye 300 m over open land that sees for 80 km has nothing that near, and
// the depth buffer nothing left to tell one far hill from another: the near plane is moved in the matrices it has made.

/** The near and far plane a perspective matrix has, in its own units: its depth row over its w row. */
export function planesOf(m: Matrix4) {
  const e = m.elements;
  let k = 0;
  for (const i of [1, 2]) if (Math.abs(e[4 * i + 3]) > Math.abs(e[4 * k + 3])) k = i;
  const a = -e[4 * k + 2] / e[4 * k + 3], b = e[14] + a * e[15];
  return { near: b / (a - 1), far: b / (a + 1) };
}

/** The same picture with the depth counted from `near` on; it is never brought closer than it was. */
export function moveNear(m: Matrix4, near: number, far = planesOf(m).far) {
  const e = m.elements, a = (far + near) / (near - far), b = 2 * far * near / (near - far);
  for (let i = 0; i < 4; i++) e[4 * i + 2] = -a * e[4 * i + 3] + (i === 3 ? b : 0);
}

const done = new WeakMap<MapCamera, number>();
export function setNearPlane(camera: MapCamera, metres: number) {
  const { viewProj, mainMatrix } = camera, near = metres * camera.pixelsPerMeter;
  if (done.get(camera) === stamp(viewProj, near)) return; // (asked for by every sign and projection)
  const old = planesOf(viewProj);
  if (near > old.near) {
    moveNear(viewProj, near, old.far);
    moveNear(mainMatrix, near, old.far);
    camera.invViewProj.copy(viewProj).invert();
  }
  done.set(camera, stamp(viewProj, near));
}
/** another number for another matrix or another near plane */
const stamp = (m: Matrix4, near: number) => { const e = m.elements; let sum = near; for (let i = 0; i < 16; i++) sum = sum * 1.37 + e[i] * (i + 1); return sum; };
