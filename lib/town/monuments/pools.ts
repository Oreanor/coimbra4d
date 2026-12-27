import type { Builder } from '../build.ts';
import { v3, type Detail, type Facade, type Ground, type MeshKit } from './modernParts.ts';
import { band, bar, flight, glassDoor, glazed, plate, railing, sheet, UP, type P2 } from './eastParts.ts';

// The two halls of the Solum over the street from the Alma centre: west the sports hall Mário Mexia, east the city's Olympic pools. One roof of pale panels
// lies on both and on the open way between them; the whole front of each is a wall of dark glass that leans out over the pavement.
//   KNOWN: outline, roof and rooflights (OpenStreetMap, DGT air photographs of 2018 and 2025), the front, gallery and stairs (photographs of 2025),
//     the levels of the street and of the square behind (DGT laser of 2024): the ground climbs six metres through the halls.
//   GUESS: the north side, the height to half a metre. There are no pools in the open: all the water is inside.
// look.side: where the open court lies as one looks at the front, 'right' or 'left'. look.court: its width; the hall that has it draws it. look.gallery: the
// gallery with two stairs before the first floor. look.square: the level of the square behind, over the floor.

const PANEL = 'ironWhite', LEAN = 2, UPPER = 5.6;

export const sportsHall: Builder = (kit, it, ground, detail) => {
  const look = it.look ?? {}, [w, d, h] = it.size, hw = w / 2, court = look.side === 'left' ? -1 : 1, square = Number(look.square ?? 5.9), wide = Number(look.court ?? 0), back = -d + 7.5;
  const roof = (z: number) => z > back ? h - (h - (h - 0.8)) * (z / back) : h - 0.8 - (back - z) * 0.05, low = Math.min(ground(-hw, 0), ground(hw, 0), ground(-hw, back), ground(hw, back), 0) - 1, slant = (y: number) => -LEAN * (1 - y / h);

  // ── the two side walls: they lean with the front ─────────────────────────
  for (const s of [-1, 1]) {
    const x = s * hw, wall = (z0: number, z1: number, y0: number, y1: number, t = 0) => kit.quad(v3(x + s * t, y0, z0), v3(x + s * t, y0, z1), v3(x + s * t, y1, z1), v3(x + s * t, y1, z0), v3(s, 0, 0));
    kit.material = PANEL; kit.quad(v3(x, low, -LEAN), v3(x, h, 0), v3(x, roof(back), back), v3(x, low, back), v3(s, 0, 0));
    if (detail === 2) continue;
    // its edge, as thick as the frame round the glass
    const i = x - s * 0.55; kit.quad(v3(x, low, -LEAN), v3(i, low, -LEAN), v3(i, h, 0), v3(x, h, 0), v3(0, 0, 1)); kit.quad(v3(i, low, -LEAN), v3(i, h, 0), v3(i, h, -1), v3(i, low, -LEAN - 1), v3(-s, 0, 0));
    if (s !== court) { kit.material = 'limeSmoke'; wall(-LEAN - 0.4, -26, low, UPPER + 0.2, 0.05); if (look.gallery) sideGallery(kit, x, s, ground, detail); }
    else { kit.material = 'lead'; wall(-14, -40, square + 3.4, square + 6, 0.06); if (!detail) { kit.material = 'limeAsh'; for (let k = 1; k < 9; k++) wall(-14, -40, square + 3.4 + k * 0.29 - 0.04, square + 3.4 + k * 0.29 + 0.04, 0.12); } kit.material = 'glass'; wall(-8, -11, square, square + 2.5, 0.07); }
    if (!detail) { kit.material = 'limeSmoke'; for (let k = 1; k < 7; k++) { const y = low + (roof(-26) - 0.4 - low) * k / 7; wall(-LEAN, back, y - 0.025, y + 0.025, 0.03); } for (let k = 1; k < 16; k++) { const z = back * k / 16; wall(z - 0.025, z + 0.025, low, roof(z) - 0.1, 0.03); } }
  }

  // ── the front ─────────────────────────────────────────────────
  const f = leaning(kit), u0 = -hw + 0.55, u1 = hw - 0.55, z0 = slant(UPPER), top = h - 0.9;
  const gallery = !!look.gallery, foot = gallery ? UPPER : 0.3;
  glassLean(kit, u0, u1, foot, top, slant, 0.35, detail);
  kit.material = PANEL; kit.quad(v3(u0, top, slant(top)), v3(u1, top, slant(top)), v3(u1, h, 0), v3(u0, h, 0), v3(0, 0, 1)); // the edge of the roof over the glass
  if (detail < 2) { kit.quad(v3(u0, top, slant(top)), v3(u1, top, slant(top)), v3(u1, top, slant(top) - 0.35), v3(u0, top, slant(top) - 0.35), v3(0, -1, 0)); }
  if (gallery) {
    // the ground floor stands back behind flat piers
    const floor = 0.3, zg = -LEAN - 1.5, g = f(zg); kit.material = 'setts'; kit.quad(v3(-hw, floor, zg), v3(hw, floor, zg), v3(hw, floor, -LEAN + 0.4), v3(-hw, floor, -LEAN + 0.4), UP); kit.quad(v3(-hw, low, -LEAN + 0.4), v3(hw, low, -LEAN + 0.4), v3(hw, floor, -LEAN + 0.4), v3(-hw, floor, -LEAN + 0.4), v3(0, 0, 1));
    glazed(g, u0, u1, floor, UPPER - 0.4, { pane: [2.6, 2.3] }, detail);
    kit.material = PANEL; kit.quad(v3(u0, UPPER, z0), v3(u1, UPPER, z0), v3(u1, UPPER - 0.4, z0), v3(u0, UPPER - 0.4, z0), v3(0, 0, 1)); kit.quad(v3(u0, UPPER - 0.4, z0), v3(u1, UPPER - 0.4, z0), v3(u1, UPPER - 0.4, zg), v3(u0, UPPER - 0.4, zg), v3(0, -1, 0));
    if (detail < 2) {
      const n = 9; for (let i = 0; i <= n; i++) { const u = u0 + 0.4 + (u1 - u0 - 0.8) * i / n; kit.material = 'limeSmoke'; kit.box(u, -LEAN - 0.35, floor, UPPER - 0.4, 0.3, 0.5, [false, false]); if (!detail) { kit.material = 'lead'; bar(kit, v3(u, UPPER - 1.9, -LEAN + 0.1), v3(u, UPPER - 0.4, z0 + 1.7), 0.09, 4); } }
      for (const u of [-24, -8.6, -5.4, 8, 22]) glassDoor(g, u, 1.05, floor, 2.5, 0.1, detail);
      balconies(kit, z0, ground, detail);
    }
  } else if (detail < 2) {
    const g = f(slant(0.3) - 0.05); kit.material = 'limeSmoke'; kit.quad(v3(-hw, low, -LEAN + 0.15), v3(hw, low, -LEAN + 0.15), v3(hw, 0.3, -LEAN + 0.15), v3(-hw, 0.3, -LEAN + 0.15), v3(0, 0, 1)); kit.quad(v3(-hw, 0.3, -LEAN + 0.15), v3(hw, 0.3, -LEAN + 0.15), v3(hw, 0.3, -LEAN - 0.4), v3(-hw, 0.3, -LEAN - 0.4), UP);
    for (const u of [-4, -1.2, 24]) glassDoor(g, u, 1.05, 0.3, 2.5, 0.45, detail);
  }
  // beds of low bushes between walls of bluish tiles, along the pavement
  if (detail < 2) for (const [a, b] of gallery ? [[-30, -15], [-11, 7]] : [[2, 16], [28, 34]]) bed(kit, a, b, 1.5, 2.9, ground, detail);

  // ── the back, on the square: the roof runs out over the way before it, on slanting posts ──────
  kit.material = PANEL; kit.quad(v3(-hw, low, back), v3(hw, low, back), v3(hw, roof(back), back), v3(-hw, roof(back), back), v3(0, 0, -1));
  if (detail < 2) {
    const flip = (u: number) => -u, pane = (a: number, b: number, y0: number, y1: number, t: number) => kit.quad(v3(flip(a), y0, back - t), v3(flip(b), y0, back - t), v3(flip(b), y1, back - t), v3(flip(a), y1, back - t), v3(0, 0, -1));
    kit.material = 'glass'; pane(-hw + 4, hw - 4, square + 0.1, square + 3, 0.06);
    kit.material = PANEL; for (let i = 1; i < (detail ? 8 : 25); i++) { const u = -hw + 4 + (w - 8) * i / (detail ? 8 : 25); pane(u - 0.06, u + 0.06, square + 0.1, square + 3, 0.12); }
    for (const x of [-20, 0, 20]) { kit.material = PANEL; pane(x - 1.25, x + 1.25, square, square + 2.7, 0.14); kit.material = 'door'; pane(x - 1.1, x + 1.1, square + 0.02, square + 2.55, 0.18); }
  }

  // ── the roof ──────────────────────────────────────────────────
  const x0 = court < 0 && wide ? -hw - wide : -hw, x1 = court > 0 && wide ? hw + wide : hw, link0 = -35.4;
  cover(kit, -hw, hw, [0, back, -d], roof, detail);
  if (wide) cover(kit, court > 0 ? hw : x0, court > 0 ? x1 : -hw, [link0, back, -d], roof, detail);
  if (detail < 2) {
    kit.material = 'dark'; const start = court > 0 ? -24.8 : -16.8;
    const strip = (x: number) => { const a = -37.2, b = -49.2; kit.quad(v3(x - 0.9, roof(a) + 0.06, a), v3(x + 0.9, roof(a) + 0.06, a), v3(x + 0.9, roof(b) + 0.06, b), v3(x - 0.9, roof(b) + 0.06, b), UP); };
    for (let k = 0; k < 6; k++) strip(start + k * 8); if (wide) for (let k = 0; k < 3; k++) strip(court * (hw + wide * (0.2 + k * 0.3)));
    // slanting posts under the edge on the square
    kit.material = PANEL; const posts = detail ? 5 : 10; for (let i = 0; i < posts; i++) { const x = -hw + 3 + (w - 6) * i / (posts - 1); bar(kit, v3(x, Math.min(square, ground(x, back - 3.4)) - 0.6, back - 3.4), v3(x, roof(-d + 0.8) - 0.5, -d + 0.8), 0.16, detail ? 4 : 7); }
    if (wide) for (const t of [0.12, 0.5, 0.88]) for (const [za, zb] of [[back - 3.4, -d + 0.8], [link0 - 4, link0 - 0.8]]) bar(kit, v3(court * (hw + wide * t), square - 0.3, za), v3(court * (hw + wide * t), roof(zb) - 0.5, zb), 0.16, detail ? 4 : 7);
  }
  if (wide) openCourt(kit, court * hw, court * (hw + wide), -d, square, ground, detail);
};

/** A face that stands at any depth, looking out of the front. */
const leaning = (kit: MeshKit) => (z: number): Facade => {
  const out = v3(0, 0, 1), at = (u: number, y: number, t: number) => v3(u, y, z + t), panel = (a: number, b: number, c: number, e: number, t: number) => kit.quad(at(a, c, t), at(b, c, t), at(b, e, t), at(a, e, t), out);
  const block = (a: number, b: number, c: number, e: number, t0: number, t1: number) => { panel(a, b, c, e, t1); kit.quad(at(a, c, t0), at(a, c, t1), at(a, e, t1), at(a, e, t0), v3(-1, 0, 0)); kit.quad(at(b, c, t0), at(b, c, t1), at(b, e, t1), at(b, e, t0), v3(1, 0, 0)); kit.quad(at(a, e, t0), at(b, e, t0), at(b, e, t1), at(a, e, t1), UP); };
  return { kit, out, at, panel, block } as unknown as Facade;
};
/** The leaning wall of glass in its net of bars, `deep` behind the frame. */
function glassLean(kit: MeshKit, u0: number, u1: number, y0: number, y1: number, slant: (y: number) => number, deep: number, detail: Detail) {
  const out = v3(0, -0.15, 1), q = (a: number, b: number, c: number, e: number, t: number) => kit.quad(v3(a, c, slant(c) - deep + t), v3(b, c, slant(c) - deep + t), v3(b, e, slant(e) - deep + t), v3(a, e, slant(e) - deep + t), out);
  kit.material = 'glass'; q(u0, u1, y0, y1, 0); if (detail === 2) return;
  const n = Math.round((u1 - u0) / 2.6 / (detail ? 3 : 1)), m = Math.max(1, Math.round((y1 - y0) / 1.65 / (detail ? 2 : 1))), w = detail ? 0.07 : 0.045; kit.material = PANEL;
  for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n; q(u - w, u + w, y0, y1, 0.06); } for (let i = 1; i < m; i++) { const y = y0 + (y1 - y0) * i / m; q(u0, u1, y - w, y + w, 0.07); }
}
/** The gallery before the first floor of the sports hall, its door in a white frame, a flight down at each end. */
function balconies(kit: MeshKit, z: number, ground: Ground, detail: Detail) {
  const a = -27, b = 1.5, out = z + 1.9, y = UPPER; plate(kit, [[a, z - 0.3], [b, z - 0.3], [b, out], [a, out]], y, 0.3, { top: 'lead', edge: 'limeSmoke', under: 'slats' }, detail);
  railing(kit, [v3(a + 0.1, y, out - 0.05), v3(b - 0.1, y, out - 0.05)], detail);
  for (const [x, end] of [[a, a - 8.6], [b, b + 9.6]]) { const m = out - 0.75; railing(kit, [v3(x, y, z), v3(x, y, m - 0.75)], detail); flight(kit, v3(end, ground(end, m), m), v3(x, y, m), 1.4, detail); }
  // the door
  const f = leaning(kit)(z - 0.1); kit.material = PANEL; f.block(-8.6, -0.4, y, y + 3.7, 0, 0.55); kit.material = 'glass'; f.panel(-8.1, -0.9, y + 0.05, y + 3.1, 0.6); kit.material = PANEL; for (const u of [-6.9, -5.7, -4.5, -3.3, -2.1]) f.panel(u - 0.05, u + 0.05, y + 0.05, y + 3.1, 0.64); f.panel(-8.1, -0.9, y + 2.35, y + 2.45, 0.65);
}
/** The gallery along the outer side of the sports hall, over a base of grey stone, with two doors and a flight down towards the street (photograph from the crossing, 2025). */
function sideGallery(kit: MeshKit, x: number, s: number, ground: Ground, detail: Detail) {
  const y = UPPER - 0.4, z0 = -13, z1 = -31, out = x + s * 1.9, m = x + s * 1.1, foot = z0 + 8.4; plate(kit, [[x, z0], [out, z0], [out, z1], [x, z1]], y, 0.3, { top: 'lead', edge: 'limeSmoke', under: 'slats' }, detail);
  railing(kit, [v3(out - s * 0.05, y, z0), v3(out - s * 0.05, y, z1), v3(x, y, z1)], detail); flight(kit, v3(m, ground(m, foot), foot), v3(m, y, z0), 1.4, detail);
  kit.material = 'lead'; for (const z of [z0 - 0.4, (z0 + z1) / 2, z1 + 0.4]) bar(kit, v3(out - s * 0.3, ground(out, z) - 0.4, z), v3(out - s * 0.3, y - 0.2, z), 0.12, detail ? 4 : 6);
  kit.material = 'lead'; for (const z of [-16.5, -27]) kit.quad(v3(x + s * 0.08, y, z - 0.6), v3(x + s * 0.08, y, z + 0.6), v3(x + s * 0.08, y + 2.2, z + 0.6), v3(x + s * 0.08, y + 2.2, z - 0.6), v3(s, 0, 0));
}
function bed(kit: MeshKit, a: number, b: number, z0: number, z1: number, ground: Ground, detail: Detail) {
  const y = Math.max(ground(a, z1), ground(b, z1), ground(a, z0), ground(b, z0)), low = Math.min(ground(a, z1), ground(b, z1), ground(a, z0), ground(b, z0)) - 0.4, x = (a + b) / 2, z = (z0 + z1) / 2;
  kit.material = 'blue'; kit.box(x, z, low, y + 0.75, (b - a) / 2, (z1 - z0) / 2, [false, false]); kit.material = 'bedEarth'; sheet(kit, [[a, z0], [b, z0], [b, z1], [a, z1]], y + 0.7);
  const n = Math.round((b - a) / (detail ? 4 : 1.5)); for (let i = 0; i < n; i++) { const u = a + (b - a) * (i + 0.5) / n, r = 0.62 + ((i * 5) % 3) * 0.12, e = 0.35 + ((i * 7) % 4) * 0.12, R = (k: number, s: number, t: number) => v3(u + Math.cos(k / 6 * 6.283) * r * s * (detail ? 2 : 1), y + 0.6 + t * e, z + Math.sin(k / 6 * 6.283) * 0.6 * s); kit.material = i % 3 ? 'hedge' : 'leaf'; const lo = Array.from({ length: 6 }, (_, k) => R(k, 1, 0.1)), hi = Array.from({ length: 6 }, (_, k) => R(k + 0.4, 0.55, 1)); kit.loft(lo, hi, [false, true]); }
}
/** The roof between x0 and x1 along the depths `zs`, its edges and, near by, its underside where it runs out over the square. */
function cover(kit: MeshKit, x0: number, x1: number, zs: readonly number[], roof: (z: number) => number, detail: Detail) {
  const thick = 0.7, q = (za: number, zb: number, t: number, up: number) => kit.quad(v3(x0, roof(za) - t, za), v3(x1, roof(za) - t, za), v3(x1, roof(zb) - t, zb), v3(x0, roof(zb) - t, zb), v3(0, up, 0));
  for (let i = 0; i + 1 < zs.length; i++) { kit.material = 'roofGreen'; q(zs[i], zs[i + 1], 0, 1); kit.material = PANEL; if (i || zs[0] < -1) q(zs[i], zs[i + 1], thick, -1); }
  const z = zs[zs.length - 1], a = zs[0]; kit.quad(v3(x0, roof(z) - thick, z), v3(x1, roof(z) - thick, z), v3(x1, roof(z), z), v3(x0, roof(z), z), v3(0, 0, -1)); if (a < -1) kit.quad(v3(x0, roof(a) - thick, a), v3(x1, roof(a) - thick, a), v3(x1, roof(a), a), v3(x0, roof(a), a), v3(0, 0, 1));
  for (const [x, s] of [[x0, -1], [x1, 1]]) for (let i = a < -1 ? 0 : 1; i + 1 < zs.length; i++) kit.quad(v3(x, roof(zs[i]) - thick, zs[i]), v3(x, roof(zs[i]), zs[i]), v3(x, roof(zs[i + 1]), zs[i + 1]), v3(x, roof(zs[i + 1]) - thick, zs[i + 1]), v3(s, 0, 0));
}
/** The court between the halls, on the level of the square: a deck over shops that open to the street, with stairs down along the pools. */
function openCourt(kit: MeshKit, xa: number, xb: number, north: number, y: number, ground: Ground, detail: Detail) {
  const s = Math.sign(xb - xa), a = Math.min(xa, xb), b = Math.max(xa, xb), low = Math.min(ground(a, 0), ground(b, 0), 0) - 1, face = -4, edge = -0.2;
  const deck: P2[] = [[a, edge], [b, edge], [b, north], [a, north]]; kit.material = 'setts'; sheet(kit, deck, y);
  if (detail === 2) { kit.material = 'limeSmoke'; band(kit, [[a, edge], [b, edge]], low, y); return; }
  // darker bands in its paving, as in the street
  if (!detail) { kit.material = 'settsDark'; for (let k = 0; k < 6; k++) { const z = -4 - k * 9; sheet(kit, [[a + 0.3, z], [b - 0.3, z], [b - 0.3, z - 3.4], [a + 0.3, z - 3.4]], y + 0.015); } }
  kit.material = 'lead'; band(kit, [[a, edge], [b, edge]], y - 0.45, y); kit.material = 'slats'; kit.quad(v3(a, y - 0.45, edge), v3(b, y - 0.45, edge), v3(b, y - 0.45, face), v3(a, y - 0.45, face), v3(0, -1, 0));
  const f = leaning(kit)(face); kit.material = 'setts'; kit.quad(v3(a, 0.3, face), v3(b, 0.3, face), v3(b, 0.3, edge - 0.6), v3(a, 0.3, edge - 0.6), UP); kit.quad(v3(a, low, edge - 0.6), v3(b, low, edge - 0.6), v3(b, 0.3, edge - 0.6), v3(a, 0.3, edge - 0.6), v3(0, 0, 1));
  glazed(f, a, b, 0.3, y - 0.45, { pane: [2.4, 1.8], rim: 0.3 }, detail); for (const t of [0.25, 0.7]) glassDoor(f, a + (b - a) * t, 1.05, 0.3, 2.5, 0.1, detail);
  for (const x of [a + 0.6, b - 0.6]) { kit.material = PANEL; kit.box(x, -1.6, low, y - 0.45, 0.55, 0.9, [false, false]); }
  // the way over the street leaves from the middle; a railing right and left of it, and the stairs down along the pools
  const m = (a + b) / 2, z = edge - 0.1, gap: number[] = [m - 1.9, m + 2.1], st = xb - s * 1.1, stair = [Math.min(st - 0.85, st + 0.85), Math.max(st - 0.85, st + 0.85)], cuts = [a, ...(stair[0] < gap[0] ? [...stair, ...gap] : [...gap, ...stair]), b];
  for (let i = 0; i < cuts.length; i += 2) railing(kit, [v3(cuts[i], y, z), v3(cuts[i + 1], y, z)], detail);
  const half = y * 0.5, z1 = z + 0.75, run = 5.4, lane = (k: number) => z1 + 0.35 + k * 1.55, far = st + s * run;
  plate(kit, [[Math.min(st - s * 0.85, st + s * 0.85), z - 0.1], [Math.max(st - s * 0.85, st + s * 0.85), z - 0.1], [Math.max(st - s * 0.85, st + s * 0.85), lane(0) + 0.75], [Math.min(st - s * 0.85, st + s * 0.85), lane(0) + 0.75]], y, 0.3, { top: 'lead', edge: 'lead' }, detail);
  flight(kit, v3(far, half, lane(0)), v3(st + s * 0.85, y, lane(0)), 1.4, detail);
  const l0 = Math.min(far, far + s * 1.5), l1 = Math.max(far, far + s * 1.5); plate(kit, [[l0, lane(0) - 0.7], [l1, lane(0) - 0.7], [l1, lane(1) + 0.7], [l0, lane(1) + 0.7]], half, 0.3, { top: 'lead', edge: 'lead' }, detail);
  railing(kit, [v3(far + s * 1.45, half, lane(0) - 0.65), v3(far + s * 1.45, half, lane(1) + 0.65)], detail); kit.material = 'lead'; for (const k of [0, 1]) bar(kit, v3(far + s * 0.75, ground(far, lane(k)) - 0.3, lane(k)), v3(far + s * 0.75, half - 0.2, lane(k)), 0.12, 5);
  flight(kit, v3(st - s * 0.4, ground(st, lane(1)), lane(1)), v3(far, half, lane(1)), 1.4, detail);
}


export const POOLS_KINDS: Record<string, Builder> = { sportsHall };
