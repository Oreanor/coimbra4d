import type { Detail } from '../build.ts';
import type { P } from '../city.ts';
import { deck } from './estrela.ts';
import { facade, v3, type MeshKit } from './modernParts.ts';

// The late range behind the Bank of Portugal (bankHouse.ts): one storey of green louvres on steel posts, over a lane left open to cars, a railed terrace on its roof.
// Measured off two street views of Rua da Sota of May 2014 and two of the avenue of September 2026 (it has not changed between them); its roof, 3.5 m over the floor: the laser survey of 2024.
// It is not known when it was built: the slices of 1934 and 1960 go without it. GUESSED: the far end, which the next house hides.

/** Its near end, a half metre in from the corner of the house; its far end; its back; the wall it leans on. */
const X0 = -7.1, X1 = 7.5, Z0 = -27, Z1 = -23.7;
/** The underside, the top of the slab, the foot of the louvres, the edge of the roof, the roof. */
const UNDER = -1.7, SLAB = -1.42, FOOT = -0.95, EDGE = 3.27, ROOF = 3.5;

export function bankRange(kit: MeshKit, foot: number, detail: Detail) {
  const near = detail === 0, back = facade(kit, 0, Z0, 0, -1), end = facade(kit, X0, 0, -1, 0), far = facade(kit, X1, 0, 1, 0);
  const faces = [{ f: back, a: -X1, b: -X0 }, { f: end, a: Z0, b: Z1 }, { f: far, a: -Z1, b: -Z0 }], roof: P[] = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
  deck(kit, roof, ROOF, 'gravel'); kit.material = 'white'; kit.quad(v3(X0 - 0.05, UNDER, Z0 - 0.05), v3(X1 + 0.05, UNDER, Z0 - 0.05), v3(X1 + 0.05, UNDER, Z1), v3(X0 - 0.05, UNDER, Z1), v3(0, -1, 0));
  if (detail === 2) { kit.material = 'doorGreen'; for (const { f, a, b } of faces) f.panel(a, b, UNDER, ROOF, 0); for (const x of [X0 + 0.23, X1 - 0.23]) back.panel(-x - 0.23, -x + 0.23, foot, UNDER, 0); return; }
  for (const { f, a, b } of faces) {
    const long = f === back, plain = f === far /* against the next house */, line = (y0: number, y1: number, d: number, m: string) => { kit.material = m; if (near) f.block(a, b, y0, y1, -0.2, d); else f.panel(a, b, y0, y1, d); };
    line(UNDER, SLAB, 0.05, 'concrete'); line(SLAB, FOOT, 0, 'doorGreen'); line(EDGE, ROOF, 0.03, f === end ? 'concrete' : 'doorGreen'); kit.material = 'timberDark'; f.panel(a, b, FOOT, EDGE, near ? -0.24 : -0.02);
    // the louvres: each its edge and its underside, which is what one sees from the lane
    if (plain) { kit.material = 'oliveGreen'; f.panel(a, b, FOOT, EDGE, 0); continue; }
    const n = near ? 26 : 5, step = (EDGE - FOOT) / n; kit.material = 'oliveGreen';
    for (let i = 0; i < n; i++) { const y = FOOT + (i + 0.3) * step; f.panel(a, b, y, y + step * 0.42, 0); if (near) kit.quad(f.at(a, y, 0), f.at(b, y, 0), f.at(b, y, -0.12), f.at(a, y, -0.12), v3(0, -1, 0)); }
    if (near) { const m = long ? 6 : 1; kit.material = 'doorGreen'; for (let i = 1; i < m; i++) { const u = a + (b - a) * i / m; for (const s of [-0.17, 0.17]) f.panel(u + s - 0.03, u + s + 0.03, FOOT, EDGE, -0.13); } }
    // the railing: tubes between slender posts
    kit.material = 'lead'; const m = long ? 6 : 1, d = -0.08, tube = near ? 0.045 : 0.07; for (const y of near ? [3.72, 3.96, 4.2, 4.52] : [4.05, 4.5]) kit.beam(f.at(a, y, d), f.at(b, y, d), tube, tube, f.out);
    for (let i = long ? 0 : 1; i <= (long ? m : 0); i++) { const u = a + (b - a) * i / m; kit.beam(f.at(u, ROOF, d), f.at(u, 4.54, d), 0.06, 0.06, f.out); }
  }
  for (const s of [X0 + 0.24, X1 - 0.24]) for (const z of [Z0 + 0.24, Z1 - 0.26]) { kit.material = 'doorGreen'; kit.box(s, z, foot, near ? UNDER : EDGE, 0.2, 0.2, [false, false]); }
  if (near) { kit.material = 'oliveGreen'; back.block(-X0 - 0.3, -X0, SLAB, EDGE, -0.05, 0.05); end.block(Z0, Z0 + 0.22, SLAB, EDGE, -0.05, 0.05); end.block(Z1 - 0.2, Z1, SLAB, EDGE, -0.05, 0.05); }
}
