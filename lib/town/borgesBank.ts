import type { Detail } from './build.ts';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// 1743, the bank between the Praça do Comércio and the Rua Ferreira Borges: its face on the upper street. Three storeys of ten windows over
// the shops, a dark ventilated strip and the slab of the roof standing out over it. Street View of April 2014 from the street
// (KUUaWDCmUPgN-UHFxAzn6g) and of September 2018 from the fourth floor across it (CIHM0ogKEICAgICk4NbuyAE); the slab as the laser of 2024 has it, 44.3 m.
// On the photographs the face is about 2 m wider than the plot has it (ticket 1095): the heights are kept, the bays are narrowed. Dossier today/praca-do-comercio, ticket 1092.
const UP = v3(0, 1, 0), EAST = 2, BAYS = 10, SPANS = 5, END = 0.35;
/** m over the sea: sill, head of the glass, head of the blind box, foot of the white panel under the sill. */
const ROWS = [[32.4, 34.2, 34.55, 31.4], [36.4, 38.1, 38.45, 35.4], [40.35, 42.1, 42.5, 39.3]] as const;
const SHOP = 29.6, LINTEL = 30.35, GRILLE = [43.42, 43.92] as const, SLAB = [44.04, 44.34] as const, OUT = 0.55, SKIN = 0.12; // (far off the general rows of every house lie 0.1 m before its walls)

const isBank = (h: House) => h.seed === 340963724 && h.outline?.length === 4 && h.outline[EAST][0] === -289.9 && h.outline[3][0] === -289.9 && !!h.front?.profile?.measured;
/** The general openings of that side give way to those drawn below. */
export const bankLook = (h: House, look: Look): Look => isBank(h) ? { ...look, second: (s) => s.edge !== EAST && !!look.second?.(s), holes: (s, i, l) => s.edge === EAST ? [] : look.holes(s, i, l) } : look;

export function bankFront(kit: MeshKit, h: House, ground: (x: number, z: number) => number, detail: Detail) {
  if (!isBank(h)) return;
  const saved = kit.material, a = h.outline![EAST], b = h.outline![3], half = Math.abs(b[1] - a[1]) / 2, f = facade(kit, a[0] + (detail === 2 ? 0.2 : SKIN), (a[1] + b[1]) / 2, 1, 0);
  const street = [-half, -half / 2, 0, half / 2, half].map((u) => { const p = f.at(u, 0, 0.5); return ground(p.x, p.z); }), foot = Math.min(...street) - 0.3, step = Math.max(...street);
  const inner = half - END, bay = 2 * inner / BAYS, span = 2 * inner / SPANS, far = detail === 2;
  // the ground floor: five shop windows between concrete piers, nothing in them
  kit.material = 'concrete';
  f.panel(-half, half, foot, step + 0.12, 0);
  f.panel(-half, half, LINTEL, ROWS[0][3], 0);
  const piers = Array.from({ length: SPANS + 1 }, (_, k) => -inner + k * span);
  for (const [k, u] of piers.entries()) f.panel(k ? u - 0.22 : -half, k < SPANS ? u + 0.22 : half, step + 0.12, LINTEL, 0);
  for (let k = 0; k < SPANS; k++) {
    const l = piers[k] + 0.22, r = piers[k + 1] - 0.22, door = k === 2;
    kit.material = 'slateDark'; f.panel(l, r, SHOP, LINTEL, -0.04);
    kit.material = 'glass'; f.panel(l, r, step + 0.12, SHOP, -0.04);
    if (detail) continue;
    kit.material = 'lead';
    for (const u of door ? [l + 0.03, l + 0.75, l + 1.65, r - 0.03] : [l + 0.03, (l + r) / 2, r - 0.03]) f.block(u - 0.03, u + 0.03, step + 0.12, SHOP, -0.04, 0.01);
    for (const y of [SHOP - 0.06, step + 0.15]) f.block(l, r, y - 0.03, y + 0.03, -0.04, 0.01);
  }
  // three ribbons of ten windows: a white panel under each, the box of its blind over it, steel ribs from storey to storey
  for (const [i, [sill, glass, box, low]] of ROWS.entries()) {
    const next = ROWS[i + 1]?.[3] ?? GRILLE[0];
    kit.material = 'concrete'; f.panel(-half, half, box, next, 0);
    for (const s of [-1, 1]) f.panel(s < 0 ? -half : inner, s < 0 ? -inner : half, low, box, 0);
    kit.material = 'white'; f.panel(-inner, inner, low, sill, -0.05);
    kit.material = 'limeFaint'; f.panel(-inner, inner, glass, box, -0.05);
    kit.material = 'glass'; f.panel(-inner, inner, sill, glass, -0.07);
    if (far) continue;
    kit.material = 'lead';
    for (let k = 0; k <= BAYS; k++) { const u = -inner + k * bay; f.block(u - 0.04, u + 0.04, low, box, -0.07, 0.1); }
    if (detail) continue;
    f.block(-inner, inner, sill - 0.05, sill + 0.03, -0.07, 0.04); f.block(-inner, inner, glass - 0.03, glass + 0.03, -0.07, 0);
  }
  kit.material = 'slateDark'; f.panel(-half, half, ...GRILLE, -0.03);
  kit.material = 'concrete'; f.panel(-half, half, GRILLE[1], SLAB[0] + 0.02, 0);
  if (!detail) for (let k = 0; k <= 40; k++) { const u = -inner + k * 2 * inner / 40; f.block(u - 0.05, u + 0.05, GRILLE[0], GRILLE[1], -0.03, 0, false, false); }
  f.block(-half + 0.25, half - 0.25, SLAB[0], SLAB[1], -0.2, OUT);
  // behind: the wall goes up past the flat roof to the slab, and shows its back and its ends over it
  const skin = detail === 2 ? 0.2 : SKIN, ROOF = 41.2, back = f.out.clone().negate(), side = (u: number) => f.at(Math.sign(u), 0, 0).sub(f.at(0, 0, 0));
  for (const u of [-half, half]) {
    kit.quad(f.at(u, foot, 0), f.at(u, foot, -skin), f.at(u, SLAB[0], -skin), f.at(u, SLAB[0], 0), side(u));
    const q = u - Math.sign(u) * 0.4;
    kit.quad(f.at(u, ROOF, -skin), f.at(u, ROOF, -0.5), f.at(u, SLAB[1], -0.5), f.at(u, SLAB[1], -skin), side(u));
    kit.quad(f.at(u, ROOF, -0.5), f.at(q, ROOF, -0.5), f.at(q, SLAB[1], -0.5), f.at(u, SLAB[1], -0.5), back);
    kit.quad(f.at(u, SLAB[1], -0.5), f.at(q, SLAB[1], -0.5), f.at(q, SLAB[1], 0.02), f.at(u, SLAB[1], 0.02), UP);
    kit.quad(f.at(u, SLAB[0], -skin), f.at(u, SLAB[1], -skin), f.at(u, SLAB[1], 0.02), f.at(u, SLAB[0], 0.02), side(u));
    kit.quad(f.at(u, SLAB[0], 0.02), f.at(q, SLAB[0], 0.02), f.at(q, SLAB[1], 0.02), f.at(u, SLAB[1], 0.02), f.out);
  }
  kit.quad(f.at(-half, ROOF, -0.2), f.at(half, ROOF, -0.2), f.at(half, SLAB[1], -0.2), f.at(-half, SLAB[1], -0.2), back);
  kit.material = saved;
}
