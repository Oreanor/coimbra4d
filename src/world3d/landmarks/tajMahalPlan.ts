import type { LandmarkSolid } from './registry.ts';

// The Taj Mahal, metres; +z to the gardens (south). The plinth, the tomb with its cut corners,
// the minarets and the two red halls stand where the tiles' building parts have them; heights
// (73 m to the finial, minarets 42 m over the plinth) from memory of the standard references.
export const TAJ = {
  plinth: 47.5, plinthTop: 5.6, corner: 5.2,
  tomb: 28.1, cut: 7.4, wall: 26.4, portal: 32.6, portalHalf: 10.2,
  kiosk: 17, minaret: 47.5, minaretTop: 47,
  drum: 13.4, dome: 34.2, top: 73,
  hall: { x: 139, hx: 11.6, hz: 27.8, wall: 15.5, portal: 20 },
} as const;

const box = (x: number, z: number, hx: number, hz: number): [number, number][] => [[x - hx, z - hz], [x + hx, z - hz], [x + hx, z + hz], [x - hx, z + hz]];
const circle = (x: number, z: number, r: number, n = 12): [number, number][] =>
  Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * Math.PI * 2) * r, z + Math.sin(k / n * Math.PI * 2) * r] as [number, number]);

export function tajSolids(): LandmarkSolid[] {
  const T = TAJ, out: LandmarkSolid[] = [], h = T.tomb, c = T.cut;
  out.push({ rings: [box(0, 0, T.plinth, T.plinth)], base: 0, top: T.plinthTop });
  // the stair up from the gardens, in steps
  for (let i = 0; i < 8; i++) out.push({ rings: [box(0, T.plinth + 0.5 + i, 4, 0.5)], base: 0, top: T.plinthTop * (8 - i) / 9 });
  out.push({ rings: [[[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]]], base: T.plinthTop, top: T.wall });
  out.push({ rings: [circle(0, 0, T.drum + 0.6)], base: T.wall, top: 54 });
  out.push({ rings: [circle(0, 0, 9)], base: 54, top: 62 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push({ rings: [circle(sx * T.kiosk, sz * T.kiosk, 4.6, 8)], base: T.wall, top: 38 });
    out.push({ rings: [circle(sx * T.minaret, sz * T.minaret, T.corner, 8)], base: 0, top: T.plinthTop });
    out.push({ rings: [circle(sx * T.minaret, sz * T.minaret, 2.8, 8)], base: T.plinthTop, top: T.minaretTop });
  }
  for (const s of [-1, 1]) {
    out.push({ rings: [box(s * T.hall.x, 0, T.hall.hx, T.hall.hz)], base: 0, top: T.hall.wall });
    for (const z of [-17, 0, 17]) out.push({ rings: [circle(s * T.hall.x, z, z ? 6 : 7.4)], base: T.hall.wall, top: z ? 25 : 29 });
  }
  return out;
}
