export type LngLatLike = [number, number] | { lng: number; lat: number };

/** The map a marker is hung on: it knows where on the page a place is. */
export interface MarkerHost {
  addMarker(marker: ThreeMarker): void;
  removeMarker(marker: ThreeMarker): void;
  placeMarker(marker: ThreeMarker): void;
}

export function toLngLat(p: LngLatLike): [number, number] {
  return Array.isArray(p) ? [p[0], p[1]] : [p.lng, p.lat];
}
// (the ground is asked thousands of times a frame: no pair is made for each)
export const lngOf = (p: LngLatLike) => Array.isArray(p) ? p[0] : p.lng;
export const latOf = (p: LngLatLike) => Array.isArray(p) ? p[1] : p.lat;

export class ThreeMarker {
  private element: HTMLElement;
  private lngLat: [number, number] = [0, 0];
  private map: MarkerHost | null = null;
  /** @internal the ground under it, once a tile there has told us */
  altitude: number | null = null;
  /** @internal set: it stands at this height (m, as drawn), not on the ground */
  fixed: number | null = null;
  /** @internal the transform last written (a pin that has not moved is not written again) */
  transform = '';
  constructor(options: { element?: HTMLElement; anchor?: string } = {}) {
    this.element = options.element ?? document.createElement('div');
    this.element.style.position = 'absolute';
    this.element.style.left = '0';
    this.element.style.top = '0';
    this.element.style.willChange = 'transform';
    // anchor: bottom (the only one the game uses)
    this.element.dataset.anchor = options.anchor ?? 'center';
  }
  setLngLat(p: LngLatLike) { this.lngLat = toLngLat(p); this.altitude = null; this.map?.placeMarker(this); return this; }
  /** Stand at this height (m, as drawn: on a roof, say) instead of on the ground; null: the ground again. */
  setAltitude(altitude: number | null) {
    if (this.fixed !== altitude) { this.fixed = altitude; this.map?.placeMarker(this); }
    return this;
  }
  getLngLat() { return { lng: this.lngLat[0], lat: this.lngLat[1] }; }
  addTo(map: MarkerHost) { this.map = map; map.addMarker(this); return this; }
  remove() { this.map?.removeMarker(this); this.map = null; return this; }
  getElement() { return this.element; }
  /** @internal */ position() { return this.lngLat; }
}
