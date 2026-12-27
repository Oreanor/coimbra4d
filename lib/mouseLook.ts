import type { FreeEye } from './FreeEye.ts';

type Bounds = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

/** Turn only in the outer tenth of the view, reaching full speed at the edge. */
const strength = (distance: number, span: number) => Math.max(0, 1 - distance / (0.1 * span)) ** 1.5;

export function edgeLook(x: number, y: number, view: Bounds, timeline?: Bounds) {
  const { left, right, top, bottom } = view;
  if (right <= left || bottom <= top) return { right: 0, up: 0 };
  const across = timeline && x >= timeline.left && x <= timeline.right;
  if (across && y >= timeline.top && y <= timeline.bottom) return { right: 0, up: 0 };
  // Immediately above the years, the last visible row of the city is the lower edge.
  const foot = across && y < timeline.top ? timeline.top : bottom;
  return {
    right: strength(right - x, right - left) - strength(x - left, right - left),
    up: strength(y - top, bottom - top) - strength(foot - y, bottom - top),
  };
}

/** Pull the picture with the pointer by turning the eye in place. */
export function dragLook(eye: Pick<FreeEye, 'look'>, dx: number, dy: number, height: number) {
  // Pointer capture can outlive the visible viewport during a resize.
  if (height <= 0) return;
  const degrees = 60 / height;
  eye.look(-dx * degrees, dy * degrees);
}
