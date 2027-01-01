import type { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { courseOf, liftOf } from '../paving.ts';
import { streetGrade } from '../streetGrade.ts';
import { v3 } from './modernParts.ts';

// Rua Padre António Vieira, still called Abílio Roque, as the card delcampe-1307604158 of 25 November 1956 shows it, looking down to the prison: a roadway of rough setts, a pavement of small
// pale slabs with a stone kerb on the side of the valley only, and on the other side a strip of earth with the posts of the tram before the wall of the Jesuits' garden. The engine lays pavements
// on both sides or on none, so the street itself is bare setts and this adds the two edges. The line and the kerbs are those of the town plan of 1960 (Gonçalves 2010, fig. 32). Widths: the card
// gives 2.9 : 7.2 : 2.9 m by the height of the people in it, good to 15 %; the plan has 8.6 m from the kerb to the wall, so 6.2 and 2.4 m, and 2.5 m from the kerb to the houses by the villas,
// 1.35 m farther up. A guess: that it was still so in 1960, and that the strip of earth went on to the top. Dossier: sites/coimbra-timeline/dossiers/year-1960/roads.md.

export const VIEIRA: Pick<Street, 'id' | 'kind' | 'width' | 'line'> = { id: 'rua-padre-antonio-vieira-1960', kind: 'street', width: 6.2, line: [[354.5, -49], [345.4, -51.9], [336.4, -59.2], [318, -74.7], [299.5, -90], [280.8, -105], [262.5, -120.4], [247.4, -133.8], [238, -142], [228.6, -149.4], [219.2, -157], [209.2, -163.6], [198.4, -169.6], [183.1, -175], [170.4, -178], [155.6, -179.1], [131.6, -180], [107.7, -181.4], [95.5, -181.4], [89.8, -180.7], [78.4, -177.2], [72.2, -174.8], [61.3, -169.6], [50.3, -164.7], [40.3, -158.6], [31.1, -151.8]] };
/** How far along the street the edges go, where the pavement grows narrow, and how broad they are, m. */
export const EDGES = { from: 14, to: 366, narrow: [208, 222], pavement: 2.5, above: 1.35, earth: 2.4, kerb: 0.18, high: 0.13 };
export const pavementAt = (s: number) => { const [a, b] = EDGES.narrow, t = Math.max(0, Math.min(1, (s - a) / (b - a))); return EDGES.pavement + (EDGES.above - EDGES.pavement) * t; };

/** `road`: the street as the town has it, with what it knows of the houses beside it: they keep it level, and its edges with it. */
export function vieiraEdges1960(kit: MeshKit, road: Street, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const way = courseOf(road), half = road.width / 2, lift = liftOf(road, detail);
  const grade = streetGrade(road, ground, half), { from, to, kerb, high, earth } = EDGES, step = [1, 5][detail], n = Math.ceil((to - from) / step);
  // the valley lies to the right of the line, which comes up from the square
  const side = 1, UP = v3(0, 1, 0);
  const at = (s: number, u: number, y: (road: number, land: number) => number) => { const p = way.spot(s), e = Math.sign(u) * half, [ex, ez] = [p.x + p.nx * e, p.z + p.nz * e], [x, z] = [p.x + p.nx * u, p.z + p.nz * u]; return v3(x, y(Math.max(grade(s, e, ex, ez), ground(ex, ez) - 0.04) + lift, ground(x, z)), z); };
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + (to - from) * i / n, from + (to - from) * (i + 1) / n], m = way.spot((a + b) / 2), out = v3(m.nx * side, 0, m.nz * side), back = v3(-m.nx * side, 0, -m.nz * side);
    const [u, v] = [pavementAt(a), pavementAt(b)], top = (r: number) => r + high, k = half + kerb;
    kit.material = 'stone';
    kit.quad(at(a, side * half, (r) => r - 0.1), at(b, side * half, (r) => r - 0.1), at(b, side * half, top), at(a, side * half, top), back);
    kit.quad(at(a, side * half, top), at(b, side * half, top), at(b, side * k, top), at(a, side * k, top), UP);
    kit.material = 'marble'; kit.quad(at(a, side * k, top), at(b, side * k, top), at(b, side * (half + v), top), at(a, side * (half + u), top), UP);
    // its outer edge, down into the slope
    const foot = (r: number, g: number) => Math.min(r - 0.3, g - 0.3);
    kit.material = 'stoneOld'; kit.quad(at(a, side * (half + u), foot), at(b, side * (half + v), foot), at(b, side * (half + v), top), at(a, side * (half + u), top), out);
    // the earth on the other side: as high as the setts, and with the land where that is higher
    const soil = (r: number, g: number) => Math.max(r - 0.01, Math.min(g + 0.06, r + 0.5));
    kit.material = 'pathEarth'; kit.quad(at(a, -side * (half - 0.05), (r) => r + 0.012), at(b, -side * (half - 0.05), (r) => r + 0.012), at(b, -side * (half + earth), soil), at(a, -side * (half + earth), soil), UP);
  }
  // both ends of the pavement
  for (const [s, k] of [[from, -1], [to, 1]]) { const p = way.spot(s), u = half + pavementAt(s); kit.material = 'stone'; kit.quad(at(s, side * half, (r) => r - 0.1), at(s, side * u, (r) => r - 0.3), at(s, side * u, (r) => r + high), at(s, side * half, (r) => r + high), v3(-p.nz * k, 0, p.nx * k)); }
}
