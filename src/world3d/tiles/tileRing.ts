type Pt = [number, number];

/** Sutherland–Hodgman against the tile square [0, extent]². Keeps winding. */
export function clipRing(ring: Pt[], extent: number): Pt[] {
  let out = ring;
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= 0, (a, b) => [0, a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= extent, (a, b) => [extent, a[1] + ((b[1] - a[1]) * (extent - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= 0, (a, b) => [a[0] + ((b[0] - a[0]) * (0 - a[1])) / (b[1] - a[1]), 0]],
    [(p) => p[1] <= extent, (a, b) => [a[0] + ((b[0] - a[0]) * (extent - a[1])) / (b[1] - a[1]), extent]],
  ];
  for (const [inside, cross] of edges) {
    if (out.length < 3) return [];
    const next: Pt[] = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i];
      const b = out[(i + 1) % out.length];
      const ina = inside(a);
      const inb = inside(b);
      if (ina) {
        next.push(a);
        if (!inb) next.push(cross(a, b));
      } else if (inb) next.push(cross(a, b));
    }
    out = next;
  }
  return out;
}

export function prepareRing(points: { x: number; y: number }[], extent: number): Pt[] {
  const ring: Pt[] = points.map((p) => [p.x, p.y]);
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (ring.length > 1 && first[0] === last[0] && first[1] === last[1]) ring.pop();
  let inside = true;
  for (const p of ring)
    if (p[0] < 0 || p[1] < 0 || p[0] > extent || p[1] > extent) {
      inside = false;
      break;
    }
  const clipped = inside ? ring : clipRing(ring, extent);
  // drop duplicate consecutive points produced by clipping
  const clean: Pt[] = [];
  for (const p of clipped) {
    const prev = clean[clean.length - 1];
    if (!prev || Math.abs(prev[0] - p[0]) > 1e-6 || Math.abs(prev[1] - p[1]) > 1e-6) clean.push(p);
  }
  if (clean.length > 1) {
    const a = clean[0];
    const b = clean[clean.length - 1];
    if (Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6) clean.pop();
  }
  return clean.length >= 3 ? clean : [];
}
