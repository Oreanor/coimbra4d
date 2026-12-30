import type { FreeEye } from './FreeEye.ts';

/** Pull the picture with the pointer by turning the eye in place. */
export function dragLook(eye: Pick<FreeEye, 'look'>, dx: number, dy: number, height: number) {
  // Pointer capture can outlive the visible viewport during a resize.
  if (height <= 0) return;
  const degrees = 60 / height;
  eye.look(-dx * degrees, dy * degrees);
}

/** Steer in flight: the eye turns where the pointer goes, opposite to dragging the picture. */
export function steerLook(eye: Pick<FreeEye, 'look'>, dx: number, dy: number, height: number) {
  dragLook(eye, -dx, -dy, height);
}
