import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, RoofPart } from './city.ts';
import type { Hole, Side } from './houses.ts';
import { oval, plate, street, type Detail } from './vasco522.ts';

// Rua Guerra Junqueiro, second part, ticket 543, Street View of June 2026 (the houses in measured volumes are in junqueiroWalls.ts):
// sites/coimbra-timeline/dossiers/today/rua-guerra-junqueiro/parte-2-543.md.
const GATE = 23627562, BELTS = 314474923, CORNICE = 390979706, CRIMSON = 1752893477, MIDDLE = 1225983078, LOGGIA = 546755331, FINS = 517408527;
/** Houses whose street wall runs on under roofs of different heights. */
const SHARED = new Set([GATE, CORNICE]);

/** One row of openings along the whole street wall: each part of the house keeps what lies on its own stretch, up to its own eaves. */
export function junqueiroWing<L extends { floors: number[]; holes: (s: Side, i: number, l: number) => Hole[] }>(h: House, look: L, wing: RoofPart, base: number): L | undefined {
  if (h.front?.from !== 2026 || !h.outline || !h.front.profile?.parts) return undefined;
  const height = wing.eaves - base;
  if (!SHARED.has(h.seed)) return undefined;
  const floors: number[] = [];
  let left = height;
  for (const f of look.floors) { if (left < .6) break; floors.push(Math.min(f, left)); left -= f; }
  if (left > 0) floors[floors.length - 1] += left;
  else if (floors.length > 1 && floors[floors.length - 1] < 2.3) { const top = floors.pop()!; floors[floors.length - 1] += top; }
  const [a, b] = h.outline, full = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const at = wing.edges.indexOf(0), from = at < 0 ? 0 : Math.hypot(wing.ring[at][0] - a[0], wing.ring[at][1] - a[1]);
  return { ...look, floors, jetty: 0, holes(s: Side, i: number, l: number) {
    if (s.edge !== 0) return s.edge == null || s.edge < 0 ? [] : look.holes(s, i, l);
    // The two stretches of one part have different beginnings on the wall
    const p = wing.edges.lastIndexOf(0), second = p !== at && Math.abs(l - Math.hypot(wing.ring[(p + 1) % wing.ring.length][0] - wing.ring[p][0], wing.ring[(p + 1) % wing.ring.length][1] - wing.ring[p][1])) < .02;
    const start = second ? Math.hypot(wing.ring[p][0] - a[0], wing.ring[p][1] - a[1]) : from, shift = (full - l) / 2 - start;
    return look.holes({ ...s, l: full }, i, full).map((o) => ({ ...o, u: o.u + shift })).filter((o) => Math.abs(o.u) < l / 2).map((o) => {
      // An opening belongs to the part where its middle is, and stays clear of the joint
      const half = Math.min(o.half, l / 2 - .2), most = l / 2 - .15 - half;
      return { ...o, half, u: Math.max(-most, Math.min(most, o.u)), y1: Math.min(o.y1, floors[i] - .2) };
    }).filter((o) => o.y1 - o.y0 > .5);
  } };
}

/** The stair of 70: three strips of small panes between ochre fins, through both storeys. */
function fins(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), a = l - 3, b = l - .75, y0 = h.floor + 4.5, y1 = h.floor + 10.25;
  kit.material = 'white'; f.block(a - .3, b + .3, y0 - .1, y1 + .1, 0, .09);
  kit.material = 'limeHoney'; f.block(a - .55, a - .2, y0 - .4, y1 + .1, 0, .2); f.block(0, a - .2, y0 - .62, y0 - .38, 0, .14);
  for (let i = 0; i < 4; i++) { const u = a + (b - a) * i / 3; f.block(u - .09, u + .09, y0, y1, 0, .3); }
  kit.material = 'glass'; f.panel(a, b, y0, y1, .1);
  if (detail === 2) return;
  kit.material = 'white'; const n = detail ? 6 : 13;
  for (let i = 1; i < n; i++) f.block(a, b, y0 + (y1 - y0) * i / n - .02, y0 + (y1 - y0) * i / n + .02, .1, .13);
}

/** A round post from `y0` to `y1`, its axis `d` in front of the wall. */
function post(f: ReturnType<typeof street>['f'], u: number, d: number, r: number, y0: number, y1: number, n: number) {
  const at = (i: number, y: number) => f.at(u + r * Math.cos(i * 2 * Math.PI / n), y, d + r * Math.sin(i * 2 * Math.PI / n));
  for (let i = 0; i < n; i++) f.kit.quad(at(i, y0), at(i + 1, y0), at(i + 1, y1), at(i, y1), at(i + .5, y0).sub(f.at(u, y0, d)));
}

/** 97: round posts and a zigzag rail of the porch let into the corner. */
function loggia(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), y = h.floor, a = 4.35, b = l - .6, n = detail ? 8 : 16;
  kit.material = 'limeOld';
  for (const u of [a + (b - a) * .42, a + (b - a) * .72]) post(f, u, -.1, .14, y + .1, y + 3.74, detail ? 6 : 10);
  f.block(a, b, y + .02, y + .14, -.18, .08); f.block(a, b, y + .93, y + 1.06, -.18, .08);
  if (detail === 2) return;
  const w = (b - a) / n;
  for (let i = 0; i < n; i++) { const u = a + w * i, [p, q] = i % 2 ? [.93, .14] : [.14, .93]; plate(f, [[u - .04, y + p], [u + .04, y + p], [u + w + .04, y + q], [u + w - .04, y + q]], 0); }
}

/** 110-112: broad blue belts under the three rows of doors, and a tall grille beside the gate. */
function belts(kit: MeshKit, h: House, detail: Detail) {
  const { f, l } = street(kit, h), low = (98.89 - h.floor) / (99.5 - h.floor);
  kit.material = 'blueSteel'; for (const y of [4.53, 7.72, 10.92]) f.block(0, l, h.floor + y * low - .48, h.floor + y * low + .02, 0, .06); // (the rows are pressed a little under the low edge of the tiles)
  if (detail === 2) return;
  const a = l / 2 - .83, b = l / 2 + .47; kit.material = 'dark'; f.block(a, b, h.floor + .25, h.floor + 2.75, 0, .03);
  kit.material = 'iron'; for (let u = a; u <= b + .01; u += .13) f.block(u - .015, u + .015, h.floor + .25, h.floor + 2.75, .05, .08); for (const y of [.25, 1.5, 2.72]) f.block(a, b, h.floor + y, h.floor + y + .04, .05, .09);
}

/** 103: the two middle windows of each row share one stone frame. */
function joined(kit: MeshKit, h: House) {
  const { f, l } = street(kit, h), k = (98.13 - h.floor) / (99.6 - h.floor), a = l / 2 - 1.55, b = l / 2 + 1.55; // (pressed under the low edge of the tiles)
  kit.material = 'limeOld';
  for (const level of [2.7, 6.7, 11.3]) { const y = (v: number) => h.floor + (level + v) * k; f.block(a, b, y(2.3), y(2.3) + .24, 0, .1); f.block(a, b, y(.85) - .2, y(.85), 0, .14); f.block(l / 2 - .23, l / 2 + .23, y(.85), y(2.3), 0, .06); for (const u of [a, b - .2]) f.block(u, u + .2, y(.85), y(2.3), 0, .08); }
}

/** Blocks that stand free of the wall, with a back of their own: those of the face have none. */
const solid = (f: ReturnType<typeof street>['f']) => (u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => {
  f.block(u0, u1, y0, y1, d0, d1); f.kit.quad(f.at(u1, y0, d0), f.at(u0, y0, d0), f.at(u0, y1, d0), f.at(u1, y1, d0), f.at(0, 0, -1).sub(f.at(0, 0, 0)));
};

export function junqueiroTrim(kit: MeshKit, h: House, detail: Detail) {
  if (h.front?.from !== 2026 || !h.outline) return;
  const save = kit.material;
  // 101: the cornice runs straight on as a parapet before the flat roof of the loggias, a metre lower than the tiles
  if (h.seed === CORNICE) { const { f, l } = street(kit, h), body = solid(f); for (const [finish, a, b, y0, y1, d] of [['yellow', -.02, 3.3, 96.15, 96.8, .03], ['yellow', 3.3, l + .02, 96.4, 96.8, .03], ['limeOld', -.02, l + .02, 96.8, 97.05, .4]] as const) { kit.material = finish; body(a, b, y0, y1, -.2, d); }
    // the stair beside the house, up to the first of the loggias
    kit.material = 'limeOld'; const deck = h.floor + 2.15; for (let i = 0; i < 9; i++) body(-.3 - i * .28, -.02 - i * .28, h.foot ?? 83, deck - i * .24, -1.9, -.6);
    // the concrete wall of its front garden on the pavement: posts, a beam over a lattice, a ball on the pier of the gate; it ends at the garage of nº 99
    const low = h.foot ?? 83, d = 3.9, a = -4.9, b = 13.05; kit.material = 'limeOld';
    body(a, b, low, 84.75, d - .2, d); body(a, b, 85.55, 85.75, d - .22, d + .02); for (let u = a + .3; u < b; u += 2.9) body(u, u + .2, 84.75, 85.55, d - .2, d);
    body(a - .45, a, low, 86.1, d - .4, d + .06); body(a - .4, a - .05, 86.1, 86.4, d - .34, d);
    if (detail < 2) { kit.material = 'iron'; for (let u = a + .1; u < b; u += detail ? .5 : .22) body(u, u + .04, 84.75, 85.55, d - .12, d - .09); } }
  // the pale balustrade of the next garden, from the corner of the red house to the gate of the yard; a low shed stands behind it, out of sight
  else if (h.seed === CRIMSON) { const { f } = street(kit, h), body = solid(f), a = -12.6, b = -.03, d = .55; kit.material = 'limeBlush'; body(a, b, 83.5, 86.95, d - .25, d); body(a, b, 87.65, 87.82, d - .28, d + .03);
    for (let u = a; u < b; u += 2.1) body(u, Math.min(b, u + .3), 86.95, 87.65, d - .25, d); if (detail < 2) for (let u = a + .45; u < b; u += detail ? .6 : .3) body(u, u + .13, 86.95, 87.65, d - .2, d - .06); }
  else if (h.seed === BELTS) belts(kit, h, detail);
  else if (h.seed === MIDDLE) { if (detail < 2) joined(kit, h); }
  else if (h.seed === FINS) fins(kit, h, detail);
  else if (h.seed === LOGGIA) loggia(kit, h, detail);
  kit.material = save;
}
