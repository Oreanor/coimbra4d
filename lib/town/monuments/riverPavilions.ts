import type { Builder } from '../build.ts';
import type { GroundCut } from '../groundCut.ts';
import { boxFaces, facade, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';

// Along the river below the avenue, ticket 528: the pumping house of 1922 and the Water Museum made of it in 2007, the screen of
// slats south of it, the long building of the restaurants in the Parque Verde, the white pavilion by the bridge.
// Levels and outlines: laser survey of DGT 2024; the museum's plan and section: Santos 2022, p. 64; looks: Street View of 2014, 2020
// and 2026 and a flight of 2026. Dossier: sites/coimbra-timeline/dossiers/today/avenida-emidio-navarro/river-528.md
// In every frame x runs along the front from north to south, z out to the river.

type Span = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

/** A roof hipped at both ends, its ridge along x. */
function hipped(kit: MeshKit, [x0, x1]: Span, [z0, z1]: Span, eaves: number, ridge: number, over: number, roof: string, edge: string) {
  const half = (z1 - z0) / 2, k = (ridge - eaves) / half, m = (z0 + z1) / 2, y = eaves - over * k;
  const a = v3(x0 - over, y, z1 + over), b = v3(x1 + over, y, z1 + over), c = v3(x1 + over, y, z0 - over), d = v3(x0 - over, y, z0 - over);
  const r0 = v3(x0 + half, ridge, m), r1 = v3(x1 - half, ridge, m);
  kit.material = roof;
  kit.quad(a, b, r1, r0, v3(0, 1, k)); kit.quad(c, d, r0, r1, v3(0, 1, -k)); kit.tri(d, a, r0, v3(-k, 1, 0)); kit.tri(b, c, r1, v3(k, 1, 0));
  kit.material = edge; kit.quad(a, b, c, d, DOWN);
  return [r0, r1];
}

export const HALL = { x: [1.65, 15.95], z: [-7.8, 0], eaves: 4.95, ridge: 7.1, windows: [4.7, 8.8, 12.9], half: 0.93, sill: 1.15, spring: 3.5, rise: 0.28 } as const;
/** An arched light in a frame of bricks; the great door of the end is the same without its sill. */
function brickArch(f: Facade, u: number, half: number, y0: number, spring: number, rise: number, detail: Detail, leaves?: string) {
  const { kit } = f, o = { u, half, y0, spring, rise }, arc = [8, 4, 2][detail], d = detail === 0 ? -0.24 : 0.07;
  if (detail === 2) { kit.material = leaves ?? 'glass'; f.panel(u - half, u + half, y0, spring + rise * 0.6, 0.08); return; }
  kit.material = 'brick';
  if (detail === 0) f.surround(o, 0.3, 0.05, arc); else f.fill({ ...o, half: half + 0.3, rise: rise + 0.3 }, 0.04, arc);
  if (!leaves) f.block(u - half - 0.36, u + half + 0.36, y0 - 0.18, y0, 0, 0.12);
  if (detail) { kit.material = leaves ?? 'glass'; f.fill(o, d, arc); return; }
  kit.material = 'iron';
  const top = (x: number) => spring + rise * Math.sqrt(Math.max(0, 1 - (x / half) ** 2)) - 0.02;
  for (const x of leaves ? [0] : [-half / 3, half / 3]) f.block(u + x - 0.03, u + x + 0.03, y0, top(x), d, d + 0.06);
  if (!leaves) f.block(u - half, u + half, spring - 0.75, spring - 0.68, d, d + 0.06);
}
function hall(kit: MeshKit, detail: Detail, door: boolean) {
  const { x: [x0, x1], z: [z0, z1], eaves: e, ridge, windows, half, sill, spring, rise } = HALL, m = (x0 + x1) / 2, n = (z0 + z1) / 2, l = (x1 - x0) / 2, w = (z1 - z0) / 2, arc = [8, 4, 2][detail];
  const wall = (f: Facade, h: number, us: readonly number[], s = sill as number, wide = half as number, high = spring as number, leaves?: string) => {
    const open = us.map(u => ({ u, half: wide, y0: s, spring: high, rise: rise as number }));
    kit.material = 'white';
    if (detail === 0) f.wall(-h, h, -0.8, e, open, arc, { depth: 0.24, reveal: 'brick', back: leaves ?? 'glass' }); else f.panel(-h, h, -0.8, e, 0);
    for (const u of us) brickArch(f, u, wide, s, high, rise, detail, leaves);
    if (detail < 2) { kit.material = 'limeGrey'; f.block(-h, h, e - 0.22, e - 0.06, 0, 0.1); }
  };
  wall(facade(kit, m, z1, 0, 1), l, windows.map(u => u - m));
  wall(facade(kit, m, z0, 0, -1), l, windows.map(u => m - u).reverse());
  wall(facade(kit, x1, n, 1, 0), w, [0]);
  // the great door to the north, with the year over it: today it opens into the glazed link
  wall(facade(kit, x0, n, -1, 0), w, [0], 0.02, 1.35, 3.45, door ? 'door' : 'dark');
  const ends = hipped(kit, [x0, x1], [z0, z1], e, ridge, 0.35, 'tile', 'timberPale');
  if (detail < 2) for (const p of ends) { kit.material = 'tile'; turned(kit, p.x, p.z, [[0.2, p.y - 0.12], [0.2, p.y + 0.1], [0.09, p.y + 0.2], [0.17, p.y + 0.36], [0.07, p.y + 0.5], [0.12, p.y + 0.64], [0.02, p.y + 0.98]], detail ? 5 : 8); }
}
export const pumpingHouse: Builder = (kit, _it, _ground, detail) => hall(kit, detail, true);

export const WING = { x: [-16.05, -1.75], z: [-9.05, -1.3], eaves: 5.45, ridge: 7.55 } as const;
export const LINK = { x: [-1.75, 1.65], z: [-5.9, 1.3], top: 3.97 } as const;
export const waterMuseum: Builder = (kit, _it, _ground, detail) => {
  hall(kit, detail, false);
  { // the link: sheets of green glass on all sides, a glass door to the river
    const { x: [x0, x1], z: [z0, z1], top } = LINK, m = (x0 + x1) / 2, w = (x1 - x0) / 2;
    for (const [z, s] of [[z1, 1], [z0, -1]] as const) {
      const f = facade(kit, m, z, 0, s);
      kit.material = 'hotelGlass'; f.panel(-w, w, -0.5, top, 0);
      if (detail === 0) { kit.material = 'iron'; for (let i = 0; i <= 4; i++) { const u = -w + 0.03 + (2 * w - 0.06) * i / 4; f.block(u - 0.03, u + 0.03, 0, top, 0, 0.04); } f.block(-w, w, 2.25, 2.31, 0, 0.04); f.block(-w, w, top - 0.1, top, 0, 0.05); }
    }
    kit.material = 'hotelGlass';
    facade(kit, x0, (z1 + WING.z[1]) / 2, -1, 0).panel((WING.z[1] - z1) / 2, (z1 - WING.z[1]) / 2, -0.5, top, 0);
    facade(kit, x1, z1 / 2, 1, 0).panel(-z1 / 2, z1 / 2, -0.5, top, 0);
    kit.material = 'lead'; kit.quad(v3(x0, top, z0), v3(x1, top, z0), v3(x1, top, z1), v3(x0, top, z1), UP);
  }
  const { x: [x0, x1], z: [z0, z1], eaves: e, ridge } = WING, m = (x0 + x1) / 2, n = (z0 + z1) / 2, l = (x1 - x0) / 2, w = (z1 - z0) / 2;
  const river = facade(kit, m, z1, 0, 1), park = facade(kit, m, z0, 0, -1), north = facade(kit, x0, n, -1, 0), south = facade(kit, x1, n, 1, 0);
  const slot = (f: Facade, u: number, y: number, half = 0.85) => {
    if (detail < 2) { kit.material = 'timberWorn'; f.block(u - half - 0.09, u + half + 0.09, y - 0.09, y + 0.54, 0, 0.16); }
    kit.material = 'glass'; f.panel(u - half, u + half, y, y + 0.45, detail < 2 ? 0.17 : 0.05);
  };
  for (const [f, h] of [[river, l], [park, l], [north, w], [south, w]] as const) {
    kit.material = 'terracottaBrown'; f.panel(-h, h, -0.8, e, 0);
    if (detail === 0) { kit.material = 'cortenRoof'; for (let u = -h + 1.19; u < h - 0.3; u += 1.19) f.block(u - 0.02, u + 0.02, 0, e, 0, 0.025); }
  }
  for (const [x, y] of [[-4.4, 2], [-8.5, 2], [-12.7, 2], [-11.8, 4.25]] as const) slot(river, x - m, y);
  slot(park, m + 12.4, 4.25);
  kit.material = 'glass'; park.panel(m + 5.75 - 1.15, m + 5.75 + 1.15, 0.05, 2.5, 0.06); // to the terrace
  kit.material = 'rust'; north.panel(-0.95, 0.95, 0.05, 2.4, 0.05);
  hipped(kit, [x0, x1], [z0, z1], e, ridge, 0.12, 'cortenRoof', 'terracottaBrown');
  // the ivy over it: low by the river, thick to the north and the park, clear of door and slots
  const ivy = (f: Facade, line: readonly (readonly [number, number, number?])[]) => {
    kit.material = 'hedge';
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, ya, ba = -0.2] = line[i], [b, yb, bb = -0.2] = line[i + 1];
      kit.quad(f.at(a, ba, 0.14), f.at(b, bb, 0.14), f.at(b, yb, 0.14), f.at(a, ya, 0.14), f.out);
      if (detail < 2) kit.quad(f.at(a, ya, 0), f.at(b, yb, 0), f.at(b, yb, 0.14), f.at(a, ya, 0.14), UP);
    }
  };
  ivy(river, [[-l, 4.6], [-6, 3.4], [-5.2, 1.85], [-2.6, 1.8], [-1.8, 2.7], [-0.6, 3], [0.4, 1.8], [3, 1.7], [5.2, 1.85], [6.2, 1.2], [l, 0.7]]);
  ivy(north, [[-w, 3.6], [-1.6, 4.4], [-1.1, 3.8], [1.1, 3.4, 2.5], [1.11, 3.4], [w, 4.7]].map(([u, y, b]) => [u, y, u > -1.1 && u <= 1.1 ? 2.5 : b] as const));
  ivy(park, [[-l, 1.9], [-5, 3.2], [-2.65, 3.3]]); ivy(park, [[-2.0, 3.4], [2, 3.9], [l, 4]]);
};

/** The machines south of the museum behind slats: open above, no house. */
export const plantScreen: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, faces = boxFaces(kit, -w / 2, -d, w / 2, 0), low = Math.min(0, ground(-w / 2, 0), ground(w / 2, 0), ground(-w / 2, -d), ground(w / 2, -d));
  for (const [i, { f }] of faces.entries()) {
    const half = (i % 2 ? d : w) / 2;
    kit.material = 'dark'; f.panel(-half, half, low - 0.2, h - 0.1, -0.06);
    if (detail === 2) continue;
    kit.material = 'timberWorn';
    const n = detail ? 7 : 16;
    for (let k = 0; k < n; k++) { const y = 0.12 + (h - 0.2) * k / n; f.block(-half, half, y, y + (h - 0.2) / n * 0.62, -0.05, 0); }
    kit.material = 'iron'; for (const u of [-half + 0.05, 0, half - 0.05]) f.block(u - 0.05, u + 0.05, low - 0.2, h, -0.05, 0.02);
  }
  // Open to the sky: the inner sides of the screen and a floor. The machines inside are left out.
  const x = w / 2 - 0.07, z0 = 0.07 - d, z1 = -0.07, y0 = low - 0.2, y1 = h - 0.1, side = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => kit.quad(v3(ax, y0, az), v3(bx, y0, bz), v3(bx, y1, bz), v3(ax, y1, az), v3(nx, 0, nz));
  kit.material = 'dark'; side(-x, z0, x, z0, 0, 1); side(x, z1, -x, z1, 0, -1); side(-x, z1, -x, z0, 1, 0); side(x, z0, x, z1, -1, 0);
  kit.material = 'concrete'; const y = Math.max(ground(-w / 2, 0), ground(w / 2, 0), ground(-w / 2, -d), ground(w / 2, -d)) + 0.03; kit.quad(v3(-x, y, z0), v3(x, y, z0), v3(x, y, z1), v3(-x, y, z1), UP);
};

/** Metres over the park: the terrace on the lower storey, the slatted roofs, the flat ones, the walls of the park side. */
export const QUAY = { terrace: 3.1, slats: 6.1, roof: 6.65, wall: 8.4 } as const;
type Hall3 = { x: Span; z: Span; kind: 'slats' | 'roof'; wall?: boolean };
/** Along the building from its middle, across from the river edge of the terrace. */
export const BLOCKS: readonly { x: Span; halls: readonly Hall3[] }[] = [
  { x: [-47.4, -22.6], halls: [{ x: [-45, -40.5], z: [-12, -2.4], kind: 'slats' }, { x: [-40.5, -28.2], z: [-15.6, -2.1], kind: 'roof', wall: true }, { x: [-28.2, -22.9], z: [-12, -3], kind: 'slats' }] },
  { x: [-21.5, 23.3], halls: [{ x: [-21.2, -16], z: [-12, -2.1], kind: 'slats' }, { x: [-16, -4.2], z: [-15.6, -2.1], kind: 'roof', wall: true }, { x: [-4.2, 5.8], z: [-14, -4.2], kind: 'roof' }, { x: [5.8, 17.6], z: [-15.6, -2.1], kind: 'roof', wall: true }, { x: [17.6, 23.1], z: [-12, -2.1], kind: 'slats' }] },
  { x: [24.7, 47.2], halls: [{ x: [24.9, 30], z: [-12, -2.8], kind: 'slats' }, { x: [30, 42], z: [-15.6, -2.1], kind: 'roof', wall: true }, { x: [42, 47], z: [-12, -2.1], kind: 'slats' }] },
];
export const riverRestaurants: Builder = (kit, _it, ground, detail) => {
  const { terrace: t, slats, roof, wall } = QUAY, foot = -1.4;
  const top = (x0: number, x1: number, z0: number, z1: number, y: number) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP);
  const under = (x0: number, x1: number, z0: number, z1: number, y: number) => kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), DOWN);
  const rail = (f: Facade, u0: number, u1: number) => {
    if (detail === 2) return;
    kit.material = 'iron';
    for (const y of detail ? [1.05] : [0.1, 1.05]) f.block(u0, u1, t + y - 0.03, t + y + 0.02, -0.1, -0.05);
    if (detail === 0) for (let i = 0, n = Math.max(1, Math.round((u1 - u0) / 0.32)); i <= n; i++) { const u = u0 + 0.02 + (u1 - u0 - 0.04) * i / n; f.panel(u - 0.012, u + 0.012, t, t + 1.05, -0.07); }
  };
  for (const { x: [a, b], halls } of BLOCKS) {
    const m = (a + b) / 2, h = (b - a) / 2, back = -12, front = -1.1;
    // ── the lower storey: red tiles on three sides, glass to the river under the edge of the terrace ──
    const river = facade(kit, m, front, 0, 1);
    kit.material = 'glass'; river.panel(-h, h, foot, t - 0.3, 0);
    kit.material = 'concrete';
    facade(kit, m, 0, 0, 1).panel(-h, h, t - 0.3, t, 0); under(a, b, front, 0, t - 0.3);
    if (detail < 2) {
      for (const x of [a + 0.15, b - 0.15]) kit.box(x, front / 2, foot, t - 0.3, 0.15, -front / 2, [false, false]);
      const n = Math.round(2 * h / 1.45);
      for (let i = 1; i < n; i++) { // every sixth bay is closed: red, then pale
        const u = -h + 2 * h * i / n;
        if (i % 6 === 0) { kit.material = i % 12 ? 'brickRed' : 'concrete'; river.panel(u - 2 * h / n, u, foot, t - 0.3, 0.05); }
        if (detail === 0) { kit.material = 'iron'; river.block(u - 0.04, u + 0.04, foot, t - 0.3, 0, 0.08); }
      }
      if (detail === 0) { kit.material = 'iron'; river.block(-h, h, 2.05, 2.12, 0, 0.09); }
    }
    kit.material = 'brickRed';
    for (const [x, s] of [[a, -1], [b, 1]] as const) facade(kit, x, (back + front) / 2, s, 0).panel((back - front) / 2, (front - back) / 2, foot, t, 0);
    let from = a;
    const deep = halls.filter(p => p.z[0] < back);
    for (const p of [...deep, null]) {
      const to = p ? p.x[0] : b;
      if (to > from + 0.01) { kit.material = 'brickRed'; facade(kit, (from + to) / 2, back, 0, -1).panel((from - to) / 2, (to - from) / 2, foot, t, 0); }
      if (!p) break;
      // the middle hall of the long block stands back on its own terrace: the red wall below keeps the line of its neighbours
      const z = -15.6, d = back - z;
      kit.material = 'brickRed'; facade(kit, (p.x[0] + p.x[1]) / 2, z, 0, -1).panel((p.x[0] - p.x[1]) / 2, (p.x[1] - p.x[0]) / 2, foot, t, 0);
      if (from < p.x[0] - 0.01) facade(kit, p.x[0], z + d / 2, -1, 0).panel(-d / 2, d / 2, foot, t, 0);
      if (!deep.some(q => Math.abs(q.x[0] - p.x[1]) < 0.01)) facade(kit, p.x[1], z + d / 2, 1, 0).panel(-d / 2, d / 2, foot, t, 0);
      kit.material = 'slabPale'; top(p.x[0], p.x[1], z, back, t);
      from = p.x[1];
    }
    kit.material = 'slabPale'; top(a, b, back, 0, t);
    rail(facade(kit, m, 0, 0, 1), -h, h);
    for (const [x, s] of [[a, -1], [b, 1]] as const) rail(facade(kit, x, back / 2, s, 0), back / 2, -back / 2);
    // ── the halls on the terrace ──
    for (const p of halls) {
      const [x0, x1] = p.x, [z0, z1] = p.z, mx = (x0 + x1) / 2, hx = (x1 - x0) / 2, mz = (z0 + z1) / 2, hz = (z1 - z0) / 2;
      if (p.kind === 'slats') {
        // open: thin posts, beams across, sheets of slats between them
        const n = 3, step = (x1 - x0) / n;
        for (let i = 0; i < n; i++) { const u0 = x0 + step * i + 0.12, u1 = u0 + step - 0.24; kit.material = 'limeGrey'; top(u0, u1, z0, z1, slats); under(u0, u1, z0, z1, slats - 0.06); }
        if (detail < 2) {
          kit.material = 'iron';
          for (let i = 0; i <= n; i++) kit.box(x0 + step * i, mz, slats - 0.24, slats + 0.02, 0.07, hz);
          for (const z of [z0 + 0.08, z1 - 0.08]) { kit.box(mx, z, slats - 0.24, slats, hx, 0.07); for (const x of [x0 + 0.08, x1 - 0.08]) kit.box(x, z, t, slats - 0.2, 0.06, 0.06, [false, false]); }
        }
        continue;
      }
      const inset = 0.9, gx = hx - 0.15, g0 = p.wall ? z0 : z0 + 0.3, g1 = z1 - inset;
      kit.material = 'glass';
      facade(kit, mx, g1, 0, 1).panel(-gx, gx, t, roof - 0.3, 0);
      if (!p.wall) facade(kit, mx, g0, 0, -1).panel(-gx, gx, t, roof - 0.3, 0);
      for (const s of [-1, 1]) facade(kit, mx + s * gx, (g0 + g1) / 2, s, 0).panel((g0 - g1) / 2, (g1 - g0) / 2, t, roof - 0.3, 0);
      kit.material = 'slateDark'; top(x0, x1, z0, z1, roof);
      kit.material = 'iron'; under(x0, x1, z0, z1, roof - 0.3);
      for (const f of [facade(kit, mx, z1, 0, 1), facade(kit, mx, z0, 0, -1)]) f.panel(-hx, hx, roof - 0.3, roof, 0);
      for (const s of [-1, 1]) facade(kit, mx + s * hx, mz, s, 0).panel(-hz, hz, roof - 0.3, roof, 0);
      if (detail < 2) {
        const f = facade(kit, mx, g1, 0, 1), n = 7;
        for (let i = 0; i <= n; i++) { const u = -gx + 2 * gx * i / n; if (detail === 0) f.block(u - 0.035, u + 0.035, t, roof - 0.3, 0, 0.06); if (i % 2 === 0 || i === n) kit.box(mx + Math.max(-hx + 0.1, Math.min(hx - 0.1, u)), z1 - 0.1, t, roof - 0.3, 0.07, 0.07, [false, false]); }
      }
      if (p.wall) { kit.material = 'concrete'; kit.box(mx, z0 - 0.15, t, wall, hx, 0.35, [false, true]); }
    }
  }
  // ── over the terrace of the long block a glazed lean-to runs the whole length ──
  const [a, b] = BLOCKS[1].x, y0 = 5.35, y1 = 4.85;
  kit.material = 'glassFrost';
  kit.quad(v3(a, y0, -2), v3(b, y0, -2), v3(b, y1, 0.4), v3(a, y1, 0.4), UP); kit.quad(v3(a, y0 - 0.05, -2), v3(b, y0 - 0.05, -2), v3(b, y1 - 0.05, 0.4), v3(a, y1 - 0.05, 0.4), DOWN);
  if (detail < 2) {
    kit.material = 'iron'; kit.box((a + b) / 2, 0.36, y1 - 0.1, y1 + 0.02, (b - a) / 2, 0.05);
    for (let i = 0; i <= 12; i++) kit.box(a + 0.1 + (b - a - 0.2) * i / 12, -0.12, t, y1, 0.05, 0.05, [false, false]);
  }
  riverDeck(kit, ground, detail);
};

/** Before the restaurants, in their own frame, metres along and out from the building, heights over the sea: the paved walk and the timber deck half a metre below it, over the water. */
export const DECK = { x: [-43.5, 74] as Span, walk: [-1.1, 7] as Span, out: 15.2, high: 18.78, low: 18.25, ends: [-47.4, 76] as Span, bed: 17.9, clear: 19 } as const;
const DECK_AT = { at: [-66.7, 681.6], turn: 242.15, floor: 19.5 } as const, onTown = (x: number, z: number): [number, number] => { const a = DECK_AT.turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [DECK_AT.at[0] - c * x + s * z, DECK_AT.at[1] - s * x - c * z]; };
/** The mesh of the land lies up to a metre over the walk and the deck: it is left out there. */
export const riverDeckCuts: GroundCut[] = [{ from: 2004, to: Infinity, above: -1e4, ring: [onTown(DECK.ends[0], DECK.walk[0] + 0.1), onTown(DECK.ends[1], DECK.walk[0] + 0.1), onTown(DECK.ends[1], DECK.clear), onTown(DECK.ends[0], DECK.clear)] }];
const riverDeck = (kit: MeshKit, ground: (x: number, z: number) => number, detail: Detail) => {
  const { x: [x0, x1], walk: [w0, w1], out, ends: [e0, e1] } = DECK, F = DECK_AT.floor, high = DECK.high - F, low = DECK.low - F, bed = DECK.bed - F, foot = 15 - F, m = (e0 + e1) / 2, half = (e1 - e0) / 2;
  const flat = (a: number, b: number, c: number, d: number, y: number) => kit.quad(v3(a, y, c), v3(b, y, c), v3(b, y, d), v3(a, y, d), UP);
  kit.material = 'bedEarth'; flat(e0 - 0.5, e1 + 0.5, w1, DECK.clear + 0.5, bed);
  kit.material = 'mosaicRed'; flat(e0, e1, w0, w1, high);
  kit.material = 'concrete'; facade(kit, m, w1, 0, 1).panel(-half, half, foot, high, 0);
  // where the walk ends the land stands a little higher or lower: its sides reach down, and up to the park behind it
  for (const [x, s] of [[e0, -1], [e1, 1]] as const) facade(kit, x, (w0 + w1) / 2, s, 0).panel((w0 - w1) / 2, (w1 - w0) / 2, foot, high, 0);
  const up = Math.max(high, Math.min(high + 0.9, Math.max(ground(48, w0), ground(62, w0), ground(e1, w0)) + 0.05)); kit.box((47.2 + e1) / 2, w0 + 0.1, high - 0.5, up, (e1 - 47.2) / 2, 0.12);
  // the deck: boards on beams and posts, a step below the walk
  kit.material = 'timberPale'; flat(x0, x1, w1, out, low);
  kit.material = 'timberDark'; const front = facade(kit, (x0 + x1) / 2, out, 0, 1), l = (x1 - x0) / 2; front.panel(-l, l, low - 0.3, low, 0);
  kit.quad(v3(x0, low - 0.3, w1), v3(x1, low - 0.3, w1), v3(x1, low - 0.3, out), v3(x0, low - 0.3, out), DOWN);
  for (const [x, s] of [[x0, -1], [x1, 1]] as const) facade(kit, x, (w1 + out) / 2, s, 0).panel((w1 - out) / 2, (out - w1) / 2, low - 0.3, low, 0);
  if (detail < 2) for (let i = 0, n = Math.round((x1 - x0) / 5); i <= n; i++) kit.box(x0 + 0.2 + (x1 - x0 - 0.4) * i / n, out - 0.3, foot, low - 0.3, 0.12, 0.12, [false, false]);
};

export const WHITE_PAVILION = { half: 15.95, deep: 6.1, top: 3.75, glass: [3.75, 15.6], deck: [3.75, 15.95, 4.1] } as const;
/** The white pavilion by the bridge: a blind wall to the river, a glazed end behind a deck. */
export const quayPavilion: Builder = (kit, _it, ground, detail) => {
  const { half: h, deep, top: y, glass: [g0, g1], deck: [d0, d1, dz] } = WHITE_PAVILION, foot = Math.min(-0.7, ...[-h, 0, d0, d1].flatMap((x) => [ground(x, -deep), ground(x, 0), ground(x, dz)])) - 0.5;
  const river = facade(kit, 0, 0, 0, 1), town = facade(kit, 0, -deep, 0, -1);
  kit.material = 'white';
  river.panel(-h, g0, foot, y, 0); river.panel(g1, h, foot, y, 0); river.panel(g0, g1, foot, 0.2, 0); river.panel(g0, g1, y - 0.35, y, 0);
  kit.quad(v3(g0, 0.2, 0), v3(g0, y - 0.35, 0), v3(g0, y - 0.35, -0.7), v3(g0, 0.2, -0.7), v3(1, 0, 0)); kit.quad(v3(g1, 0.2, 0), v3(g1, y - 0.35, 0), v3(g1, y - 0.35, -0.7), v3(g1, 0.2, -0.7), v3(-1, 0, 0));
  kit.quad(v3(g0, y - 0.35, 0), v3(g1, y - 0.35, 0), v3(g1, y - 0.35, -0.7), v3(g0, y - 0.35, -0.7), DOWN); kit.quad(v3(g0, 0.2, 0), v3(g1, 0.2, 0), v3(g1, 0.2, -0.7), v3(g0, 0.2, -0.7), UP);
  kit.material = 'hotelGlass'; river.panel(g0, g1, 0.2, y - 0.35, -0.7);
  if (detail < 2) { kit.material = 'iron'; for (let i = 1; i < 8; i++) { const u = g0 + (g1 - g0) * i / 8; river.block(u - 0.03, u + 0.03, 0.2, y - 0.35, -0.7, -0.64); } }
  // to the avenue: the same blind wall, a glass door in the middle and a dark recess near the bridge
  kit.material = 'white'; town.panel(-h, h, foot, y, 0);
  for (const s of [-1, 1]) facade(kit, s * h, -deep / 2, s, 0).panel(-deep / 2, deep / 2, foot, y, 0);
  for (const [x, w, m] of [[3.7, 0.95, 'glass'], [-8.1, 1.35, 'dark']] as const) {
    kit.material = 'limeGrey'; if (detail < 2) town.block(-x - w - 0.08, -x + w + 0.08, 0, 2.78, 0, 0.05);
    kit.material = m; town.panel(-x - w, -x + w, 0.03, 2.7, 0.06);
  }
  kit.material = 'concrete';
  kit.quad(v3(-h, y, -deep), v3(h, y, -deep), v3(h, y, 0), v3(-h, y, 0), UP);
  if (detail < 2) { kit.material = 'lead'; kit.box(0.4, -3.2, y, y + 0.85, 1.5, 0.9); }
  // the deck before the glass
  kit.material = 'slabPale'; kit.quad(v3(d0, 0.15, 0), v3(d1, 0.15, 0), v3(d1, 0.15, dz), v3(d0, 0.15, dz), UP);
  kit.material = 'concrete'; facade(kit, (d0 + d1) / 2, dz, 0, 1).panel((d0 - d1) / 2, (d1 - d0) / 2, foot, 0.15, 0);
  for (const [x, s] of [[d0, -1], [d1, 1]] as const) facade(kit, x, dz / 2, s, 0).panel(-dz / 2, dz / 2, foot, 0.15, 0);
};

export const RIVER_PAVILION_KINDS: Record<string, Builder> = { pumpingHouse, waterMuseum, plantScreen, riverRestaurants, quayPavilion };
