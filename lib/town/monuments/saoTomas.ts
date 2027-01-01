import type { Builder } from '../build.ts';
import { figure, turned } from '../../../src/world3d/landmarks/parts.ts';
import { underTiles } from './gasworks.ts';
import { facade, footOf, ledge, PLAIN, rail, ring, shaped, v3, wing, type Box, type Detail, type Facade, type Row } from './modernParts.ts';

// The Dominican college of São Tomás on Rua da Sofia before 1895: a high range along the street and, behind it, the square round the cloister.
// Axes and origin are those of the law courts, which keep the same cloister: x along the street towards Santa Justa, z to the street.
// Plan: the survey of March 1929 (coimbra-237), scaled by that cloister, and Costa's plan of 1893 (coimbra-27). Street front: a photograph taken
// before 1928 (coimbra-59) and the portal in 1873 (portugal-754). Side to the gasworks: the view of 1862-68 (coimbra-550).
// Dossier: sites/coimbra-timeline/dossiers/sao-tomas.md

export const RANGE: Box = [-30.6, -10.9, 17.8, -2.5];
export const BLOCK: Box = [-25.3, -48.1, 22.3, -10.9];
export const COURT: Box = [-9.1, -32.9, 7.4, -15.9];
const EAVES = 12.2, LOW = 10.4, DOOR = 1.2;

export type Hole = { u: number; half: number; y0: number; y1: number; rise?: number; /** nothing but a dark opening */ plain?: boolean; back?: string };
/** A stretch of wall with holes at measured places. */
export function storey(f: Facade, u0: number, u1: number, y0: number, y1: number, holes: readonly Hole[], detail: Detail, hoods = false) {
  const { kit } = f, list = [...holes].sort((a, b) => a.u - b.u);
  kit.material = 'white';
  if (detail || !list.length) f.panel(u0, u1, y0, y1, 0);
  else f.wall(u0, u1, y0, y1, list.map((o) => ({ u: o.u, half: o.half, y0: o.y0, spring: o.y1, rise: o.rise ?? 0 })), list.some((o) => o.rise) ? 6 : 1, { depth: 0.35, reveal: 'stone' });
  for (const o of list) {
    const hole = { u: o.u, half: o.half, y0: o.y0, spring: o.y1, rise: o.rise ?? 0 }, d = detail ? 0.05 : -0.33;
    kit.material = o.back ?? 'glass'; f.fill(hole, d, 6);
    if (detail === 2) continue;
    kit.material = 'stone';
    if (!o.plain) f.surround(hole, 0.2, 0.08, detail ? 4 : 6);
    if (hoods) { f.block(o.u - o.half - 0.35, o.u + o.half + 0.35, o.y1 + 0.32, o.y1 + 0.55, 0, 0.3); shaped(f, o.u, [[0.06, o.y0 - 0.85], [o.half + 0.2, o.y0 - 0.12], [o.half + 0.2, o.y0]], 0, 0.14); }
    if (detail || o.plain || o.back) continue;
    kit.material = 'white'; f.panel(o.u - 0.04, o.u + 0.04, o.y0, o.y1 + (o.rise ?? 0) * 0.95, d + 0.02);
    for (let i = 1; i < 4; i++) { const y = o.y0 + (o.y1 - o.y0) * i / 4; f.panel(o.u - o.half, o.u + o.half, y - 0.03, y + 0.03, d + 0.02); }
  }
}

/** The portal of about 1547: half columns, a carved arch, a frieze, three niches with their saints. */
function portal(f: Facade, detail: Detail) {
  const { kit } = f, n = detail ? 5 : 10;
  if (detail === 2) { kit.material = 'stone'; f.panel(-2.2, 2.2, 0, 4.7, 0.08); kit.material = 'door'; f.fill({ u: 0, half: 0.9, y0: 0, spring: 2, rise: 0.9 }, 0.12, 4); return; }
  kit.material = 'stone';
  // the wall of the arch, its deep ring and the two pillars it stands on
  f.wall(-1.75, 1.75, 0, 3.95, [{ u: 0, half: 0.9, y0: 0, spring: 2.05, rise: 0.9 }], n, { depth: 0.001 });
  f.surround({ u: 0, half: 1.4, y0: 2.15, spring: 2.15, rise: 1.4 }, 0.28, 0.16, n, false);
  for (const s of [-1, 1]) {
    f.block(s * 1.3 - 0.4, s * 1.3 + 0.4, 0, 2.02, 0, 0.12); f.block(s * 1.3 - 0.46, s * 1.3 + 0.46, 2.02, 2.17, 0, 0.2);
    f.block(s * 1.95 - 0.3, s * 1.95 + 0.3, 0, 0.35, 0, 0.55);
    const p = f.at(s * 1.95, 0, 0.27); turned(kit, p.x, p.z, [[0.25, 0.35], [0.2, 0.5], [0.18, 3.3], [0.2, 3.4], [0.29, 3.85], [0.29, 3.95]], detail ? 6 : 12);
    f.block(s * 1.95 - 0.3, s * 1.95 + 0.3, 3.95, 4.5, 0, 0.55);
    // a head in a round frame in each shoulder of the arch
    const c = f.at(s * 1.47, 0, 0.06); if (!detail) kit.box(c.x, c.z, 3.4, 3.72, 0.13, 0.1);
    const q = f.at(s * 1.95, 0, 0.25); turned(kit, q.x, q.z, [[0.17, 4.75], [0.17, 4.87], [0.06, 4.95], [0.15, 5.12], [0.05, 5.28], [0.11, 5.38], [0, 5.55]], detail ? 5 : 8);
  }
  f.block(-1.65, 1.65, 3.95, 4.5, 0, 0.2); f.block(-2.4, 2.4, 4.5, 4.75, 0, 0.62);
  if (!detail) { kit.material = 'stoneDark'; f.panel(-1.6, 1.6, 4.05, 4.4, 0.215); }
  kit.material = 'stone';
  f.block(-1.35, 1.35, 4.75, 4.9, 0, 0.42);
  for (const u of [-0.83, 0, 0.83]) {
    const rise = u ? 0.33 : 0.36, top = u ? 6.05 : 6.15;
    kit.material = 'stoneDark'; f.fill({ u, half: 0.32, y0: 4.9, spring: top, rise }, 0.04, n);
    kit.material = 'stone'; f.surround({ u, half: 0.32, y0: 4.9, spring: top, rise }, 0.1, 0.36, n);
    const p = f.at(u, 0, 0.22); figure(kit, p.x, p.z, 4.9, u ? 1.3 : 1.25, detail);
    turned(kit, p.x, p.z, [[0.07, top + rise + 0.08], [0.09, top + rise + 0.22], [0, top + rise + 0.42]], 5);
  }
  for (const s of [-1, 1]) shaped(f, s * 1.5, [[0.22, 4.75], [0.16, 5.1], [0.02, 5.6]], 0, 0.2);
  // the two leaves and the carved half round over them
  kit.material = 'door'; f.fill({ u: 0, half: 0.9, y0: 0, spring: 2.05, rise: 0.9 }, 0.01, n);
  if (!detail) { for (const s of [-1, 1]) for (const y of [0.25, 1.1]) f.block(s * 0.45 - 0.3, s * 0.45 + 0.3, y, y + 0.68, 0, 0.05); f.block(-0.9, 0.9, 1.98, 2.1, 0, 0.07); }
}

/** The stone balcony over the portal, on a corbel that narrows to a point. */
function balcony(f: Facade, detail: Detail) {
  const { kit } = f;
  kit.material = 'stone';
  const c = f.at(DOOR, 0, 0), a = v3(c.x, 0, c.z);
  if (detail === 2) return;
  const n = detail ? 6 : 12, rings = [[0.08, 6.95], [0.35, 7.2], [0.5, 7.35], [0.8, 7.6], [0.85, 7.72], [1.15, 7.8], [1.15, 7.95]], p = (i: number, [r, y]: number[]) => { const t = Math.PI * i / n; return v3(a.x + Math.cos(t) * r * 1.05, y, a.z + Math.sin(t) * r * 0.8); };
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const m = Math.PI * (i + 0.5) / n; kit.quad(p(i, rings[k]), p(i + 1, rings[k]), p(i + 1, rings[k + 1]), p(i, rings[k + 1]), v3(Math.cos(m), -0.5, Math.sin(m))); }
  const top = rings[rings.length - 1]; for (let i = 0; i < n; i++) kit.tri(v3(a.x, 7.95, a.z), p(i, top), p(i + 1, top), v3(0, 1, 0));
  kit.material = 'iron';
  for (let i = 0; i < n; i++) { const m = Math.PI * (i + 0.5) / n, o = v3(Math.cos(m), 0, Math.sin(m)), up = (q: typeof a, y: number) => v3(q.x, y, q.z), l = p(i, [1.1, 0]), r = p(i + 1, [1.1, 0]); kit.quad(up(l, 8.85), up(r, 8.85), up(r, 8.93), up(l, 8.93), o); if (!detail) for (const e of [0, 0.33, 0.67]) { const s = l.clone().lerp(r, e); kit.beam(v3(s.x, 7.95, s.z), v3(s.x, 8.85, s.z), 0.03, 0.03, o); } }
}

const saoTomas: Builder = (kit, _it, ground, detail) => {
  const [x0, z0, x1, z1] = RANGE, foot = footOf(ground, RANGE) - 0.3, mx = (x0 + x1) / 2, half = (x1 - x0) / 2;
  // the range along the street: a blind foot, the openings of the ground floor, tall windows under the eaves
  const street = facade(kit, 0, z1, 0, 1);
  const low: Hole[] = [{ u: 6.5, half: 0.6, y0: 1.7, y1: 4.1 }, { u: 9.4, half: 0.6, y0: 1.7, y1: 4.1 }, { u: 15.3, half: 0.75, y0: Math.max(0, ground(15.3, z1)), y1: 3.1, back: 'door' }, ...[-6.3, -10, -15.2, -25].map((u) => ({ u, half: 0.42, y0: 1, y1: 2.6, rise: 0.42 }))];
  storey(street, x0, x1, foot, 6.6, low, detail);
  storey(street, x0, x1, 6.6, EAVES, [13.3, 7.4, -3.9, -8.8, -13.7, -18.2, -22.1, -26.6].map((u) => ({ u, half: 0.55, y0: 8.2, y1: 10.5 })).concat([{ u: DOOR, half: 0.6, y0: 7.95, y1: 10.9 }]), detail, true);
  portal(facade(kit, DOOR, z1 + 0.06, 0, 1), detail); balcony(street, detail);
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
    const f = facade(kit, x, (z0 + z1) / 2, s, 0), h = (z1 - z0) / 2;
    storey(f, -h, h, foot, EAVES, [], detail);
    underTiles((t, y) => v3(x, y, (z0 + z1) / 2 + t), v3(s, 0, 0), h, EAVES, 2.6, 0.5, kit.quad.bind(kit));
    // the board under the eaves runs on past the gable: its upper side
    if (!detail) { kit.material = 'stone'; f.block(-h - 0.5, h + 0.5, EAVES - 0.02, EAVES + 0.05, 0, 0.19); }
    if (detail < 2) { kit.material = 'stone'; f.block(s > 0 ? -h : h - 0.6, s > 0 ? -h + 0.6 : h, foot, EAVES, 0, 0.05); }
  }
  storey(facade(kit, 0, z0, 0, -1), -x1, -x0, foot, EAVES, [], detail);
  wing(kit, { box: RANGE, eaves: EAVES, rise: 2.6, roof: 'gable', along: 'x', over: 0.5, hide: 'frbl', skin: PLAIN }, ground, detail);
  if (detail < 2) { kit.material = 'stone'; ledge(facade(kit, mx, z1, 0, 1), -half, half, EAVES - 0.35, EAVES, 0.3, detail); }
  // the square behind it; its side towards the gasworks as the view of 1862-68 shows it, the others after it
  const row = (y: number, t: number, w: number, rise = 0): Row => ({ y, t, w, rise });
  ring(kit, { box: BLOCK, court: COURT, eaves: LOW, rise: 3.2, skin: PLAIN, step: 4.4, hide: 'r', rows: [row(1.5, 2.9, 0.5), row(6.3, 8.2, 0.55)], cellar: false,
    leave: (face, u) => face === 'f' && u < x1 - (BLOCK[0] + BLOCK[2]) / 2 + 0.8,
    arcades: [{ step: 5.5, w: 2.2, spring: 2.6, rise: 1.3, top: 4.9, deep: 3.4 }], inner: [row(6, 8, 0.6)] }, ground, detail);
  const side = facade(kit, BLOCK[2], (BLOCK[1] + BLOCK[3]) / 2, 1, 0), c = (BLOCK[1] + BLOCK[3]) / 2, h = (BLOCK[3] - BLOCK[1]) / 2, u = (z: number) => c - z, base = footOf(ground, BLOCK) - 0.3;
  storey(side, -h, h, base, 4.7, [[-13.2, 0.5], [-22, 0.45], [-31, 0.45]].map(([z, w]) => ({ u: u(z), half: w, y0: 1.8, y1: 2.8, plain: true })), detail);
  storey(side, -h, h, 4.7, LOW, [...[-16.6, -26.1, -35.6].map((z) => ({ u: u(z), half: 0.75, y0: 6.6, y1: 7.7, rise: 0.75 })), { u: u(-12.8), half: 0.5, y0: 6.1, y1: 7.7 }, { u: u(-40.3), half: 0.7, y0: 5.6, y1: 8.1 }, { u: u(-42.4), half: 0.5, y0: 6.4, y1: 7.9 }], detail);
  if (detail < 2) { kit.material = 'stone'; side.block(u(-40.3) - 1.1, u(-40.3) + 1.1, 5.4, 5.58, 0, 0.7); rail(side, u(-40.3) - 1, u(-40.3) + 1, 5.58, 0.95, 0.62, 'iron', detail); }
};
export const TOMAS_KINDS: Record<string, Builder> = { saoTomas };
