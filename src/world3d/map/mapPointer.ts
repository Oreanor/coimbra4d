import type { LngLat } from '../mercator.ts';
import type { MapCamera } from './camera.ts';

export type Listen = (target: EventTarget, type: string, fn: EventListener, options?: AddEventListenerOptions) => void;
type Point = { x: number; y: number };

/** What the mouse does to a map. */
export interface PointedMap {
  readonly camera: MapCamera;
  readonly interactive: { pan: boolean; rotate: boolean };
  /** the zoom the wheel has asked for and the map is still on its way to */
  wheelZoom(): number | undefined;
  unproject(point: Point | [number, number]): { lng: number; lat: number };
  jumpTo(options: { center?: [number, number]; zoom?: number; pitch?: number; bearing?: number }): unknown;
  clicked(event: { point: Point; lngLat: { lng: number; lat: number }; originalEvent: Event }): void;
}

/** Left drag pans, right drag turns, the wheel zooms toward the cursor, a click without a drag is told. */
export function bindPointer(canvas: HTMLCanvasElement, map: PointedMap, listen: Listen) {
  let drag: { button: number; x: number; y: number; moved: boolean } | null = null;
  listen(canvas, 'pointerdown', ((e: PointerEvent) => {
    drag = { button: e.button, x: e.clientX, y: e.clientY, moved: false };
  }) as EventListener);
  listen(window, 'pointermove', ((e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 3) drag.moved = true;
    if (!drag.moved) return;
    const s = map.camera.state;
    if (drag.button === 0 && map.interactive.pan) {
      const rect = canvas.getBoundingClientRect();
      const a = map.unproject([drag.x - rect.left, drag.y - rect.top]);
      const b = map.unproject([e.clientX - rect.left, e.clientY - rect.top]);
      map.jumpTo({ center: [s.center[0] - (b.lng - a.lng), s.center[1] - (b.lat - a.lat)] });
    } else if (drag.button === 2 && map.interactive.rotate) {
      map.jumpTo({ bearing: s.bearing + dx * 0.4, pitch: s.pitch - dy * 0.3 });
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
  }) as EventListener);
  listen(window, 'pointerup', ((e: PointerEvent) => {
    const d = drag;
    drag = null;
    if (!d || d.moved || d.button !== 0 || e.target !== canvas) return;
    const rect = canvas.getBoundingClientRect();
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    map.clicked({ point, lngLat: map.unproject(point), originalEvent: e });
  }) as EventListener);
  listen(canvas, 'wheel', ((e: WheelEvent) => {
    if (!map.interactive.pan) return;
    e.preventDefault();
    // pixels; Firefox may send lines. A touchpad pinch arrives as a wheel with ctrlKey and small steps.
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
    const from = map.wheelZoom() ?? map.camera.state.zoom;
    const zoom = Math.min(22, Math.max(12, from - delta * (e.ctrlKey ? 0.012 : 0.0022)));
    // zoom toward the point under the cursor, like any map
    const rect = canvas.getBoundingClientRect();
    const at = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const before = map.unproject(at);
    const state = map.camera.state;
    const origin = state.center;
    state.zoom = zoom;
    map.camera.update();
    const after = map.unproject(at);
    const center: LngLat = [origin[0] + before.lng - after.lng, origin[1] + before.lat - after.lat];
    map.jumpTo({ center, zoom });
  }) as EventListener, { passive: false });
  listen(canvas, 'contextmenu', (e) => e.preventDefault());
}
