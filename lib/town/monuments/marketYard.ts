import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { boxFaces, facade, front, rim, v3, walling, wing, type Box, type Detail, type Ground, type MeshKit, type Skin } from './modernParts.ts';

// The market of Dom Pedro V between its two rebuildings: after the works of 1928-30, and with the concrete halls that stood till 2000.
// Places are points of the plan of the old market (F. Albuquerque's thesis of 2020, fig. 53, from the city archive): u from the west end eastward, v from the street southward up
// the hill. It is laid on the town plan of 1960, nineteen points to 1 m; the sheets of 1932-34 and the air photograph of about 1936 agree with it there (the fish hall it draws is not in
// its place, a scale taken from that alone is 5 % out). Heights are off the long section on the same sheet, over the yard's western floor. See sites/coimbra-timeline/dossiers/market-1101/README.md.

/** m to a point of the plan. */
const M = 0.12966;
/** The middle of the record's front is the point (201, 447); x runs south, z west. */
const X = (v: number) => (v - 447) * M, Z = (u: number) => (201 - u) * M;
const box = (u0: number, u1: number, v0: number, v1: number): Box => [X(v0), Z(u1), X(v1), Z(u0)];
type UV = readonly [number, number];
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0), WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' };

/** Floors: the yard rises eastward by two flights of low steps; the gallery over the shops; the fish hall and the walk before it; the fruit terrace. */
export const LEVELS = { yard: 0, middle: 0.34, east: 1.03, gallery: 4.11, fish: 4.6, terrace: 9.38, wall: 4.55 } as const;
/** The wall along the street, from the gate round the corner to the eastern entrance. */
const STREET: readonly UV[] = [[203, 357.5], [203, 264], [206, 255], [215, 251], [721, 250], [800, 258], [876, 274], [932, 286], [1026, 315], [1078, 332]];
const SOUTH_WEST: readonly UV[] = [[203, 385], [203, 480], [209, 488], [246, 488]];
/** Before the halls were built this piece stood farther in, behind two big trees; the western side went on up the slope (the sheet of 1932-34). */
const SOUTH_WEST_1930: readonly UV[] = [[203, 385], [225, 387], [225, 463], [232, 463], [233, 572]];
/** Where the terrace begins: in the years of the rows only its eastern part was made, west of it stood the trees of the hill. The range over the shops: on the plan of 1960 it begins here, on the archive's it goes on to the west. */
const EAST_PART = 535, WEST_END = 255, RANGE: UV = [379, 902], TERRACE_END = 1050, SLOPE = 688;
/** The wall behind the terrace and the way that climbs westward over it: where the wall runs, where the way ends at the hill, how high it is over the terrace. Plan and section of fig. 53; the wall with its row of little posts is on fig. 52. */
const WAY: readonly (readonly [u: number, wall: number, hill: number, high: number])[] = [[413, 657, 745, 7.16], [560, 686, 746, 7.16], [641, 684, 746, 7.16], [677, 682, 747, 6.58], [852, 675, 714, 3.84]];

const floor = (kit: MeshKit, [x0, z0, x1, z1]: Box, y: number, matter: string) => { kit.material = matter; kit.quad(v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1), UP); };
/** Four slopes up from the edge of a box to a ridge, or to a point. Their tiles, and the rows over the joints, are laid by the common build (tiledRoofs.ts). */
const hips = (kit: MeshKit, [x0, z0, x1, z1]: Box, [a0, b0, a1, b1]: Box, y0: number, y1: number) => { const o = [v3(x0, y0, z0), v3(x1, y0, z0), v3(x1, y0, z1), v3(x0, y0, z1)], t = [v3(a0, y1, b0), v3(a1, y1, b0), v3(a1, y1, b1), v3(a0, y1, b1)]; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; kit.fan(t[n].equals(t[k]) ? [o[k], o[n], t[k]] : [o[k], o[n], t[n], t[k]], UP); } };
const slab = (kit: MeshKit, [x0, z0, x1, z1]: Box, y0: number, y1: number) => kit.box((x0 + x1) / 2, (z0 + z1) / 2, y0, y1, (x1 - x0) / 2, (z1 - z0) / 2);

/** Steps that rise from `y0` at the edge (`from`) to `y1` at the other, along the plan's u or v, with level landings where `rests` (parts of the way) say so. */
function flight(kit: MeshKit, [u0, v0]: UV, [u1, v1]: UV, along: 'u' | 'v', y0: number, y1: number, detail: Detail, rests: readonly UV[] = []) {
  const n = Math.max(1, Math.round((y1 - y0) / [0.17, 0.6, 2][detail])), from = along === 'u' ? u0 : v0, to = along === 'u' ? u1 : v1, free = 1 - rests.reduce((s, [a, b]) => s + b - a, 0), foot = Math.min(y0, y1) - 0.6;
  /** how far along the way a share of the climb is */
  const way = (t: number) => { let at = t * free; for (const [a, b] of rests) if (at > a + 1e-6) at += b - a; return from + (to - from) * at; };
  kit.material = 'stone';
  for (let i = 0; i < n; i++) { const a = way(i / n), b = i === n - 1 ? to : Math.abs(way((i + 1) / n + 1e-5) - from) > Math.abs(way((i + 1) / n) - from) ? way((i + 1) / n + 1e-5) : way((i + 1) / n), y = y0 + (y1 - y0) * (i + 1) / n, s = along === 'u' ? box(Math.min(a, b), Math.max(a, b), v0, v1) : box(u0, u1, Math.min(a, b), Math.max(a, b)); slab(kit, s, foot, y); }
}

/** The wall on the street with its flat piers, its dark foot and a coping; the gate of two stone piers with vases, iron leaves and a round flight of steps before it. */
function enclosure(kit: MeshKit, ground: Ground, detail: Detail, south: readonly UV[]) {
  const T = detail === 2, p = ([u, v]: UV) => [X(v), Z(u)] as const;
  for (const line of [STREET, south]) for (let i = 1; i < line.length; i++) {
    const a = p(line[i - 1]), b = p(line[i]), len = Math.hypot(b[0] - a[0], b[1] - a[1]), out = line === STREET ? -1 : 1, nx = -(b[1] - a[1]) / len * out, nz = (b[0] - a[0]) / len * out;
    walling(kit, a, b, 0.4, ground, 'plaster', detail, { top: LEVELS.wall, cope: 'stone' });
    if (T || len < 4) continue;
    const f = facade(kit, (a[0] + b[0]) / 2 + nx * 0.2, (a[1] + b[1]) / 2 + nz * 0.2, nx, nz), n = Math.max(1, Math.round(len / 6.6)), y = (u: number) => { const q = f.at(u, 0, 0.6); return ground(q.x, q.z); };
    for (let k = 0; k < n; k++) { const u0 = -len / 2 + len * k / n, u1 = u0 + len / n, low = Math.min(y(u0), y(u1)); kit.material = 'limeDark'; f.block(u0, u1, low - 0.6, Math.max(y(u0), y(u1)) + 0.95, 0, 0.05); kit.material = 'white'; f.block(u0 - 0.28, u0 + 0.28, low - 0.6, LEVELS.wall - 0.08, 0, 0.09); }
  }
  const at = X(371.25), half = (385 - 357.5) * M / 2, z = Z(203), low = Math.min(-0.35, ground(at, z + 3.4), ground(at - 3, z + 1.5), ground(at + 3, z + 1.5));
  for (const s of [-1, 1]) {
    kit.material = 'stoneOld'; kit.box(at + s * (half - 0.22), z, low - 0.5, LEVELS.wall + 0.05, 0.24, 0.3); kit.material = 'stone'; kit.box(at + s * (half - 0.22), z, LEVELS.wall + 0.05, LEVELS.wall + 0.2, 0.32, 0.38);
    if (!T) turned(kit, at + s * (half - 0.22), z, [[0.16, LEVELS.wall + 0.2], [0.1, LEVELS.wall + 0.32], [0.3, LEVELS.wall + 0.62], [0.27, LEVELS.wall + 0.8], [0.34, LEVELS.wall + 0.88]], detail ? 6 : 12);
  }
  const free = half - 0.46; kit.material = 'iron';
  if (T) { for (const k of [1, -1]) facade(kit, at, z, 0, k).panel(-free, free, 0.05, 0.9, 0); }
  // (its leaves stand open, as on the photograph)
  else for (const s of [-1, 1]) { const x = at + s * free, n = detail ? 3 : 9, d = free - 0.05; for (let i = 0; i <= n; i++) kit.box(x, z - d * i / n, 0.06, 3.1 + (i === 0 || i === n ? 0.12 : 0), 0.018, 0.018, [false, false]); for (const y of [0.1, 1.15, 3.02]) kit.box(x, z - d / 2, y, y + 0.05, 0.02, d / 2); }
  // the round steps
  const n = T ? 1 : Math.max(2, Math.min(8, Math.round(-low / 0.17))), m = T ? 5 : detail ? 7 : 18; kit.material = 'stone';
  for (let i = 0; i < n; i++) { const y = low * i / n, next = i === n - 1 ? low - 0.8 : low * (i + 1) / n, r = 2.1 + i * 0.37, ring = (h: number) => Array.from({ length: m + 1 }, (_, k) => v3(at + Math.cos(Math.PI * k / m) * r, h, z + Math.sin(Math.PI * k / m) * r)), a = ring(y + 0.02), b = ring(next); kit.fan([v3(at, y + 0.02, z), ...a], UP); for (let k = 0; k < m; k++) kit.quad(b[k], b[k + 1], a[k + 1], a[k], v3(a[k].x + a[k + 1].x - at * 2, 0, a[k].z + a[k + 1].z - z * 2 + 0.01)); }
}

/** An open row of stalls under a roof of one slope: `high` is the side its back stands on. A counter between posts, walls between one stall and the next. */
function stalls(kit: MeshKit, b: Box, high: 'n' | 's' | 'w', y: number, up: readonly [number, number], detail: Detail, o: { back?: boolean; bay?: number; over?: number } = {}) {
  const [x0, z0, x1, z1] = b, T = detail === 2, along = high === 'w' ? 'x' : 'z', len = along === 'x' ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(len / (o.bay ?? 3))), s = high === 's' ? -1 : 1, over = 0.35;
  // `p`: a place from how far along the row and how far from the back, 0 to 1
  const wide = along === 'x' ? z1 - z0 : x1 - x0, p = (t: number, d: number, h: number) => along === 'x' ? v3(x0 + len * t, h, z1 - wide * d) : v3(high === 's' ? x1 - wide * d : x0 + wide * d, h, z1 - len * t), e = over / len, w = (o.over ?? over) / wide, drop = (up[0] - up[1]) * w, lid = (k: number) => v3((along === 'x' ? 0 : s * (up[0] - up[1])) * k, wide * k, (along === 'x' ? -(up[0] - up[1]) : 0) * k);
  kit.material = 'tileOld'; kit.fan([p(-e, 0, y + up[0]), p(1 + e, 0, y + up[0]), p(1 + e, 1 + w, y + up[1] - drop), p(-e, 1 + w, y + up[1] - drop)], lid(1));
  if (!T) { kit.material = 'timber'; kit.quad(p(-e, 0, y + up[0] - 0.12), p(1 + e, 0, y + up[0] - 0.12), p(1 + e, 1 + w, y + up[1] - drop - 0.12), p(-e, 1 + w, y + up[1] - drop - 0.12), lid(-1)); for (const [d, h, k] of [[1 + w, up[1] - drop, 1], [0, up[0], -1]] as const) kit.quad(p(-e, d, y + h - 0.12), p(1 + e, d, y + h - 0.12), p(1 + e, d, y + h), p(-e, d, y + h), (along === 'x' ? v3(0, 0, -1) : v3(s, 0, 0)).multiplyScalar(k)); }
  const out = along === 'x' ? v3(0, 0, -1) : v3(s, 0, 0), side = along === 'x' ? v3(1, 0, 0) : v3(0, 0, 1);
  if (o.back) { kit.material = 'white'; for (const k of [1, -1]) kit.quad(p(0, 0, y - 0.4), p(1, 0, y - 0.4), p(1, 0, y + up[0]), p(0, 0, y + up[0]), out.clone().multiplyScalar(k)); }
  if (T) { kit.material = 'dark'; for (const k of [1, -1]) kit.quad(p(0, 0.25, y), p(1, 0.25, y), p(1, 0.25, y + up[1]), p(0, 0.25, y + up[1]), out.clone().multiplyScalar(k)); return; }
  for (let i = 0; i <= n; i++) {
    const a = p(i / n, 1, 0); kit.material = 'white'; kit.box(a.x, a.z, y, y + up[1] - 0.06, 0.11, 0.11, [false, false]);
    if (detail === 0 || i % 2 === 0) for (const k of [1, -1]) kit.quad(p(i / n, 0, y), p(i / n, 0.72, y), p(i / n, 0.72, y + up[1]), p(i / n, 0, y + up[0] - 0.15), side.clone().multiplyScalar(k));
  }
  kit.material = 'stone'; const c0 = p(0, 0.8, 0), c1 = p(1, 0.66, 0); kit.box((c0.x + c1.x) / 2, (c0.z + c1.z) / 2, y, y + 0.85, Math.abs(c0.x - c1.x) / 2, Math.abs(c0.z - c1.z) / 2);
}

/** A square booth with a tiled roof to a point and a hatch on each of two sides. */
function booth(kit: MeshKit, b: Box, y: number, eaves: number, rise: number, detail: Detail, over: number, roof = 'tileOld') {
  const [x0, z0, x1, z1] = b, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) { kit.material = 'white'; f.panel(-half, half, y - 0.6, y + eaves, 0); if (detail === 2) continue; kit.material = i % 2 ? 'dark' : 'doorGreen'; if (i % 2) f.panel(-half * 0.6, half * 0.6, y + 1, y + 2.1, 0.02); else f.panel(-half * 0.25, half * 0.25, y + 0.05, y + 2.15, 0.02); if (i % 2 && detail === 0) { kit.material = 'stone'; f.block(-half * 0.66, half * 0.66, y + 0.92, y + 1, 0, 0.16); } }
  const low = y + eaves - over * 0.3, edge: Box = [x0 - over, z0 - over, x1 + over, z1 + over]; kit.material = roof; hips(kit, edge, [mx, mz, mx, mz], low, y + eaves + rise);
  if (detail < 2) { kit.material = 'timber'; rim(kit, edge, b, low - 0.05, low - 0.05, DOWN); }
}

/**
 * The concrete halls: a nave between double posts under a white roof in steps, one to each frame, and on both sides a flat dark slab whose outer edge turns up, with a beam over each frame.
 * Widths and heights off the photograph from the post office (fig. 52): its camera was worked out on the plan, the heights are good to about half a metre. `closed`: booths with shutters along the sides.
 */
function pavilion(kit: MeshKit, b: Box, y: number, bays: number, detail: Detail, closed: boolean) {
  const [x0, z0, x1, z1] = b, T = detail === 2, c = (x0 + x1) / 2, far = (x1 - x0) / 2, len = z1 - z0, step = len / bays, near = 2.4, out = 6.75, nave = 2.95, tip = 7.1, beam = y + 2.95, deck = y + 3.57, edge = y + 3.95, spring = y + 4.13, ridge = y + 5.28;
  // flat slabs with their turned-up edges, white below
  for (const s of [-1, 1]) {
    const q = (x: number, h: number, z: number) => v3(c + s * x, h, z), strip = (xa: number, ya: number, xb: number, yb: number, up: boolean) => kit.quad(q(xa, ya, z1), q(xb, yb, z1), q(xb, yb, z0), q(xa, ya, z0), up ? UP : DOWN);
    kit.material = 'lead'; strip(nave - 0.3, deck, tip, deck, true); strip(tip, deck, far, edge, true);
    kit.material = 'white'; if (!T) { strip(nave - 0.3, deck - 0.22, tip, deck - 0.22, false); strip(tip, deck - 0.22, far, edge - 0.16, false); }
    for (const [z, d] of [[z1, 1], [z0, -1]] as const) { kit.quad(q(nave - 0.3, deck - 0.22, z), q(tip, deck - 0.22, z), q(tip, deck, z), q(nave - 0.3, deck, z), v3(0, 0, d)); kit.quad(q(tip, deck - 0.22, z), q(far, edge - 0.16, z), q(far, edge, z), q(tip, deck, z), v3(0, 0, d)); }
    kit.quad(q(far, edge - 0.16, z1), q(far, edge - 0.16, z0), q(far, edge, z0), q(far, edge, z1), v3(s, 0, 0));
    if (!T) { kit.material = 'concrete'; for (let i = 1; i < bays; i++) { const z = z1 - step * i; kit.box(c + s * (nave + tip) / 2, z, deck, deck + 0.18, (tip - nave) / 2, 0.14); } }
    // the long beams, the wall of the nave over the slab
    kit.material = 'white'; for (const x of [near, out]) kit.box(c + s * x, (z0 + z1) / 2, beam, deck - 0.2, 0.18, len / 2 - 0.3);
    kit.quad(q(nave, deck, z1), q(nave, deck, z0), q(nave, spring, z0), q(nave, spring, z1), v3(s, 0, 0));
    if (closed) { kit.material = 'white'; const f = facade(kit, c + s * out, (z0 + z1) / 2, s, 0), h = len / 2 - 0.4, n = T ? 1 : Math.round(len / 3.4); f.panel(-h, h, y - 0.1, beam, 0.02); facade(kit, c + s * out, (z0 + z1) / 2, -s, 0).panel(-h, h, y, beam, 0.02); if (!T) for (let i = 0; i < n; i++) { const u = -h + h * 2 * (i + 0.5) / n; kit.material = i % 3 ? 'dark' : 'doorGreen'; if (i % 3) { f.panel(u - 1.1, u + 1.1, y + 0.95, y + 2.3, 0.04); if (detail === 0) { kit.material = 'stone'; f.block(u - 1.2, u + 1.2, y + 0.86, y + 0.95, 0.02, 0.2); } } else f.panel(u - 0.45, u + 0.45, y + 0.02, y + 2.2, 0.04); } }
    // (between the posts of the open hall, counters of stone)
    else if (!T) { kit.material = 'stone'; for (let i = 0; i < bays * 2; i++) kit.box(c + s * (near + out) / 2, z1 - step * (i + 0.5) / 2, y, y + 0.85, 1.25, step / 4 - 1); }
  }
  // posts in pairs across the hall, at every frame and halfway
  kit.material = 'white'; const frames = T ? bays : bays * 2;
  for (let i = 0; i <= frames; i++) { const z = z1 - 0.3 - (len - 0.6) * i / frames; for (const s of [-1, 1]) for (const x of [near, out]) for (const k of detail ? [0] : [-0.27, 0.27]) kit.box(c + s * x + k, z, y - 0.2, beam, detail ? 0.3 : 0.17, 0.17, [false, false]); }
  for (const z of [z1 - 0.3, z0 + 0.3]) kit.box(c, z, beam, deck - 0.2, out + 0.45, 0.2);
  // the white roof: each length falls a little from its western end, and the next begins higher
  const fall = 0.28, n = T ? 1 : bays;
  for (let i = 0; i < n; i++) {
    const a = z1 + (i ? 0 : 0.35) - len / n * i, e = z1 - len / n * (i + 1) - (i === n - 1 ? 0.35 : 0), d = T ? 0 : fall;
    for (const s of [-1, 1]) { const x = c + s * (nave + 0.15); kit.quad(v3(x, spring, a), v3(c, ridge, a), v3(c, ridge - d, e), v3(x, spring - d, e), v3(s * (ridge - spring), nave, 0)); if (!T) kit.quad(v3(x, spring - 0.14, a), v3(x, spring, a), v3(x, spring - d, e), v3(x, spring - d - 0.14, e), v3(s, 0, 0)); }
    for (const [z, h, o] of [[a, 0, 1], [e, d, -1]] as const) kit.fan([v3(c - nave - 0.15, spring - h - 0.14, z), v3(c + nave + 0.15, spring - h - 0.14, z), v3(c + nave + 0.15, spring - h, z), v3(c, ridge - h, z), v3(c - nave - 0.15, spring - h, z)], v3(0, 0, o));
  }
  // the gable over the entrance: the wall under it and two mouldings along its slopes
  kit.quad(v3(c - nave, deck - 0.25, z1), v3(c + nave, deck - 0.25, z1), v3(c + nave, spring, z1), v3(c - nave, spring, z1), v3(0, 0, 1)); kit.quad(v3(c - nave, deck - 0.25, z0), v3(c + nave, deck - 0.25, z0), v3(c + nave, spring, z0), v3(c - nave, spring, z0), v3(0, 0, -1));
  if (detail === 0) { kit.material = 'stone'; const k = (ridge - spring) / nave; for (const [r, t] of [[2.42, 0.1], [1.95, 0.06]] as const) { const base = spring - 0.28 + (2.42 - r) * 0.35, top = base + r * k; for (const s of [-1, 1]) kit.quad(v3(c + s * r, base, z1 + 0.39), v3(c, top, z1 + 0.39), v3(c, top - t * 1.1, z1 + 0.39), v3(c + s * (r - t * 2.6), base, z1 + 0.39), v3(0, 0, 1)); kit.quad(v3(c - r, base, z1 + 0.39), v3(c + r, base, z1 + 0.39), v3(c + r, base - t, z1 + 0.39), v3(c - r, base - t, z1 + 0.39), v3(0, 0, 1)); } }
}

/** The range against the hill: shops with doors below, over them an open gallery on posts under a tiled roof, and at its eastern end the broad stairs up to it. Photographs of 1966 and later (gaps1-594, gaps1-500). */
function range(kit: MeshKit, detail: Detail) {
  const T = detail === 2, [u0, u1] = RANGE, [x0, z0, x1, z1] = box(u0, u1, 530, 576), len = z1 - z0, half = len / 2, f = facade(kit, x0, (z0 + z1) / 2, -1, 0), n = Math.round(len / 2.75), p = len / n, g = LEVELS.gallery, eaves = g + 2.8, top = g + 4.25, deep = 4.15;
  front(f, -half, half, -0.4, g - 0.2, [{ y: 0.38, t: 3, w: 1, back: 'door', frame: 0 }], WHITE, detail, { n, cellar: false });
  kit.material = 'white'; f.block(-half, half, g - 0.22, g, 0, 0.14);
  const ends = [facade(kit, (x0 + x1) / 2, z1, 0, 1), facade(kit, (x0 + x1) / 2, z0, 0, -1)], w = (x1 - x0) / 2; ends[0].panel(-w, w, -0.4, g, 0); ends[1].panel(-w, w, -0.4, g, 0);
  // the gallery: its floor, its back wall, the parapet between the posts
  floor(kit, [x0, z0, x0 + deep, z1], g + 0.01, 'paving'); kit.material = 'white'; f.panel(-half, half, g, eaves, -deep); f.panel(3.4 - half, half - 3.4, eaves, g + 3.78, -deep); ends[0].panel(-w + deep - 0.01, w, g, eaves, 0); ends[1].panel(-w, w - deep + 0.01, g, eaves, 0);
  f.block(-half, half, g, g + 0.85, -0.16, 0.06); kit.material = 'stone'; f.block(-half, half, g + 0.85, g + 0.93, -0.2, 0.1); kit.material = 'white';
  if (T) { kit.material = 'dark'; f.panel(-half, half, g + 0.93, eaves - 0.25, -1.4); facade(kit, x0, (z0 + z1) / 2, 1, 0).panel(-half, half, g + 0.93, eaves - 0.25, 1.4); kit.material = 'white'; }
  for (let i = 0; i <= n; i += T ? 4 : 1) { const u = Math.max(-half + 0.15, Math.min(half - 0.15, -half + i * p)); f.block(u - 0.15, u + 0.15, g, eaves - 0.1, -0.17, 0.08); if (detail === 0 && i < n) f.block(u + p / 2 - 0.09, u + p / 2 + 0.09, g + 0.93, g + 1.22, -0.13, 0.05); }
  f.block(-half, half, eaves - 0.25, eaves - 0.05, -0.2, 0.1);
  // the roof rises to the hill and is hipped at both ends
  const a = x0 - 0.5, low = eaves - 0.1, e0 = z0 - 0.45, e1 = z1 + 0.45, hip = 3.4; kit.material = 'tileOld';
  kit.fan([v3(a, low, e1), v3(a, low, e0), v3(x1, top, e0 + hip), v3(x1, top, e1 - hip)], v3(low - top, x1 - a, 0)); kit.fan([v3(a, low, e1), v3(x1, low, e1), v3(x1, top, e1 - hip)], v3(0, hip, top - low)); kit.fan([v3(a, low, e0), v3(x1, low, e0), v3(x1, top, e0 + hip)], v3(0, hip, low - top));
  if (!T) { kit.material = 'timber'; kit.quad(v3(a, low - 0.06, e1), v3(a, low - 0.06, e0), v3(x1, low - 0.06, e0), v3(x1, low - 0.06, e1), DOWN); kit.quad(v3(a, low - 0.06, e1), v3(a, low - 0.06, e0), v3(a, low, e0), v3(a, low, e1), v3(-1, 0, 0)); for (const [e, d] of [[e0, -1], [e1, 1]] as const) kit.quad(v3(a, low - 0.06, e), v3(x1, low - 0.06, e), v3(x1, low, e), v3(a, low, e), v3(0, 0, d)); }
  // the stairs: broad ones come down eastward from the gallery, steeper ones at the western end
  flight(kit, [952, 532], [902, 573], 'u', LEVELS.east, g, detail, [[0.44, 0.56]]); flight(kit, [339, 547], [379, 573], 'u', 0, g, detail);
  if (!T) { kit.material = 'white'; const s = facade(kit, X(531), (Z(952) + Z(902)) / 2, -1, 0), h = (952 - 902) * M / 2, y = (u: number) => LEVELS.east + (g - LEVELS.east) * Math.max(0, Math.min(1, (h + u) / (2 * h))); for (const k of [-0.11, 0.11]) kit.quad(s.at(-h, LEVELS.yard, k), s.at(h, LEVELS.yard, k), s.at(h, y(h) + 0.95, k), s.at(-h, y(-h) + 0.95, k), v3(k, 0, 0)); kit.quad(s.at(h, g + 0.95, -0.11), s.at(-h, LEVELS.east + 0.95, -0.11), s.at(-h, LEVELS.east + 0.95, 0.11), s.at(h, g + 0.95, 0.11), UP); s.block(-h - 0.35, -h + 0.1, 0.5, LEVELS.east + 1.25, -0.2, 0.2); }
}

/** What holds the hill up behind the terrace: a plastered wall with a row of little posts, over it a way that climbs westward, stairs up to it from the terrace, and a long low house on its upper end; behind the booths a plain wall. */
function behind(kit: MeshKit, u0: number, ground: Ground, detail: Detail, early: boolean) {
  const T = detail === 2, y = LEVELS.terrace, way = WAY.filter(([u]) => u > u0 + 1); if (early) way.unshift([u0, 681, 746, 7.16]);
  for (let i = 1; i < way.length; i++) {
    const [ua, va, ha, a] = way[i - 1], [ub, vb, hb, b] = way[i], dx = X(vb) - X(va), dz = Z(ub) - Z(ua), len = Math.hypot(dx, dz), nx = dz / len, nz = -dx / len, out = v3(nx, 0, nz), p = (t: number, h: number, o: number) => v3(X(va) + dx * t + nx * o, y + a + (b - a) * t + h, Z(ua) + dz * t + nz * o), foot = (t: number) => p(t, 0, 0).setY(y - 0.2);
    kit.material = 'plaster'; kit.quad(foot(0), foot(1), p(1, 0.85, 0), p(0, 0.85, 0), out); kit.quad(p(0, -0.1, -0.25), p(1, -0.1, -0.25), p(1, 0.85, -0.25), p(0, 0.85, -0.25), v3(-nx, 0, -nz));
    kit.material = 'stone'; kit.quad(p(0, 0.85, 0.03), p(1, 0.85, 0.03), p(1, 0.85, -0.28), p(0, 0.85, -0.28), UP);
    if (detail === 0) { kit.material = 'white'; for (let k = 0.7; k < len; k += 1.45) { const q = p(k / len, 0.8, -0.12); kit.box(q.x, q.z, q.y, q.y + 0.36, 0.09, 0.09, [false, true]); } }
    kit.material = 'paving'; kit.quad(p(0, 0, -0.1), p(1, 0, -0.1), v3(X(hb), y + b, Z(ub)), v3(X(ha), y + a, Z(ua)), UP);
  }
  // its western end, and the wall that goes on from there as high as the hill
  const [u1, v1, h1, top] = way[0]; kit.material = 'plaster'; facade(kit, X((v1 + h1) / 2), Z(u1), 0, 1).panel(-(h1 - v1) * M / 2, (h1 - v1) * M / 2, y - 0.2, y + top, 0);
  const plain = (a: UV, b: UV, n: number, high: (x: number, z: number) => number) => { for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n].map((t) => { const x = X(a[1] + (b[1] - a[1]) * t), z = Z(a[0] + (b[0] - a[0]) * t); return { x, z, h: high(x, z) }; }); kit.material = 'limeGrey'; for (const [o, s] of [[0, -1], [0.4, 1]] as const) kit.quad(v3(p.x + o, y - 0.2, p.z), v3(q.x + o, y - 0.2, q.z), v3(q.x + o, q.h, q.z), v3(p.x + o, p.h, p.z), v3(s, 0, 0)); kit.quad(v3(p.x, p.h, p.z), v3(q.x, q.h, q.z), v3(q.x + 0.4, q.h, q.z), v3(p.x + 0.4, p.h, p.z), UP); for (const [e, o] of [[p, q], [q, p]]) if (e === p ? i === 0 : i === n - 1) kit.quad(v3(e.x, y - 0.2, e.z), v3(e.x + 0.4, y - 0.2, e.z), v3(e.x + 0.4, e.h, e.z), v3(e.x, e.h, e.z), v3(0, 0, e.z - o.z)); } };
  if (!early) plain([u0, 667], [413, 657], T ? 1 : 4, (x, z) => Math.min(y + top + 0.85, Math.max(y + 1, ground(x + 4, z) + 0.5)));
  plain([905, 712], [1075, 714], T ? 1 : 4, (x, z) => Math.min(y + 4.69, Math.max(y + 1, ground(x + 4, z) + 0.5))); // (no higher than the wall it goes on from: over it the bank is bare)
  // the stairs up to it
  flight(kit, [905, 686], [852, 713], 'u', y, y + 3.84, detail, [[0.36, 0.64]]);
  kit.material = 'plaster'; for (const [v, s] of [[684.5, -1], [686, 1]] as const) { const f = facade(kit, X(v), Z(878.5), s, 0), h = 26.5 * M, at = (k: number) => f.at(k, 0, 0); const [west, east] = at(-h).z > at(h).z ? [-h, h] : [h, -h]; kit.quad(f.at(west, y - 0.2, 0), f.at(east, y - 0.2, 0), f.at(east, y + 0.9, 0), f.at(west, y + 4.69, 0), v3(s, 0, 0)); }
  kit.quad(v3(X(684.5), y + 4.69, Z(852)), v3(X(684.5), y + 0.9, Z(905)), v3(X(686), y + 0.9, Z(905)), v3(X(686), y + 4.69, Z(852)), UP); facade(kit, X(685.25), Z(905), 0, -1).panel(-0.1, 0.1, y - 0.2, y + 0.9, 0);
  // the house on the upper end, a shorter one on the sheet of 1934: nothing but their outlines are known
  wing(kit, { box: early ? box(436, 566, 689, 723) : box(447, 641, 696, 726), eaves: y + top + 2.9, rise: 1, roof: 'hip', skin: WHITE, step: 3.4, cellar: false, foot: y + top - 0.3, faces: { f: [], b: [], r: [], l: [{ y: y + top + 0.95, t: y + top + 2.2, w: 0.9, frame: 0.1 }] } }, ground, detail);
}

/** The fruit terrace on the slope over the range: the wall that holds it up, two rows of stalls, four booths at its eastern end; the walk before the fish hall and the stairs between the levels. */
function terrace(kit: MeshKit, u0: number, ground: Ground, detail: Detail, early = false) {
  const T = detail === 2, y = LEVELS.terrace, x = X(577), f = facade(kit, x, (Z(u0) + Z(TERRACE_END)) / 2, -1, 0), half = (TERRACE_END - u0) * M / 2;
  floor(kit, box(u0, TERRACE_END, 577, SLOPE + 3), y, 'paving');
  kit.material = 'limeGrey'; f.panel(-half, half, -0.4, y, 0); kit.material = 'white'; f.block(-half, half, y - 0.1, y + 0.12, -0.3, 0.08); f.block(-half, half, y + 0.12, y + 0.85, -0.22, 0); { const inner = facade(kit, x, (Z(u0) + Z(TERRACE_END)) / 2, 1, 0); inner.panel(-half, half, y, y + 0.12, 0.3); inner.panel(-half, half, y + 0.12, y + 0.85, 0.22); } if (detail === 0) for (let u = -half + 0.5; u < half; u += 1.45) f.block(u - 0.09, u + 0.09, y + 0.85, y + 1.12, -0.2, -0.02);
  floor(kit, box(905, TERRACE_END, SLOPE + 3, 712), y, 'paving'); floor(kit, box(TERRACE_END, 1075, 637, 712), y, 'paving');
  for (const [u, v0, v1, s, h] of [[u0, 577, SLOPE, 1, 0], [TERRACE_END, 577, 637, -1, 0.85], [TERRACE_END, 577, 637, 1, 0.85]] as const) { const e = facade(kit, X((v0 + v1) / 2), Z(u), 0, s), w = (v1 - v0) * M / 2; kit.material = 'limeGrey'; e.panel(-w, w, s * (u - TERRACE_END) < 0 || s < 0 ? -0.4 : y, y + h, 0); }
  behind(kit, u0, ground, detail, early);
  // in the thirties one long open roof, pale from the air as the canopies are; later two rows with backs, and a third in the west
  if (early) row(kit, box(560, 903, 594, 638), y, detail, 'concrete');
  else { stalls(kit, box(561, 900, 597, 631), 's', y, [3.7, 2.8], detail, { back: true }); stalls(kit, box(544, 891, 652, 674), 's', y, [3.7, 2.85], detail, { back: true }); stalls(kit, box(289, 532, 603, 636), 's', y, [3.7, 2.8], detail, { back: true }); }
  for (const [u, v] of [[936, 593], [988, 592], [936, 647], [988, 646]] as const) booth(kit, box(u, u + 34, v, v + 34), y, 2.6, 1.35, detail, 1, early ? 'concrete' : 'tileOld');
  // the walk before the fish hall, its wall to the yard, and the stairs: from the yard up to it, from it up to the terrace, from the street down to the yard and up to it
  const w = LEVELS.fish; floor(kit, box(1050, 1096, 515, 557), w, 'paving'); floor(kit, box(1075, 1096, 440, 515), w, 'paving'); floor(kit, box(1075, 1096, 557, 680), w, 'paving');
  kit.material = 'limeGrey'; { const from = early ? 440 : 515; kit.box(X((from + 557) / 2), Z(1075) - 0.1, 0.4, w + 0.85, (557 - from) * M / 2, 0.1, [false, true]); }
  flight(kit, [1001, 529], [1051, 557], 'u', LEVELS.east, w, detail, [[0.42, 0.58]]); flight(kit, [1051, 557], [1075, 637], 'v', w, y, detail, [[0.25, 0.375], [0.625, 0.75]]);
  kit.material = 'limeGrey'; for (const [o, s] of [[0, 1], [-0.2, -1]] as const) { const z = Z(1075) + o, q = (v: number, h: number) => v3(X(v), h, z); kit.quad(q(557, w - 0.4), q(637, w - 0.4), q(637, y + 0.9), q(557, w + 0.9), v3(0, 0, s)); kit.quad(q(637, w - 0.4), q(714, w - 0.4), q(714, y + 0.9), q(637, y + 0.9), v3(0, 0, s)); }
  kit.quad(v3(X(557), w + 0.9, Z(1075) - 0.2), v3(X(637), y + 0.9, Z(1075) - 0.2), v3(X(637), y + 0.9, Z(1075)), v3(X(557), w + 0.9, Z(1075)), UP); kit.quad(v3(X(637), y + 0.9, Z(1075) - 0.2), v3(X(714), y + 0.9, Z(1075) - 0.2), v3(X(714), y + 0.9, Z(1075)), v3(X(637), y + 0.9, Z(1075)), UP);
  const gate = 2.75; flight(kit, [1055, 331], [1078, 416], 'u', LEVELS.east, gate, detail); floor(kit, box(1078, 1096, 334, 417), gate, 'paving'); flight(kit, [1078, 417], [1096, 440], 'v', gate, w, detail);
  // a narrow building against the wall of the walk, two storeys over the yard (nothing tells of it in the thirties)
  if (!early) wing(kit, { box: box(1052, 1075, 430, 515), eaves: 7.6, rise: 0, roof: 'flat', parapet: 0.45, skin: WHITE, foot: 0.3, step: 2.6, cellar: false, faces: { f: [{ y: LEVELS.east + 0.05, t: LEVELS.east + 2.15, w: 0.45, back: 'door', frame: 0 }, { y: 5.3, t: 6.4, w: 0.5, frame: 0 }] } }, ground, detail);
}

/** A hipped roof on posts, open all round (the rows on the town plan of 1932-34). */
function row(kit: MeshKit, b: Box, y: number, detail: Detail, roof = 'tileOld') {
  const [x0, z0, x1, z1] = b, over = 0.3, e = y + 2.6, c = (x0 + x1) / 2, hip = (x1 - x0) / 2 + over, r = e + hip * 0.5; kit.material = roof; hips(kit, [x0 - over, z0 - over, x1 + over, z1 + over], [c, z0 - over + hip, c, z1 + over - hip], e, r);
  if (detail === 2) { kit.material = 'dark'; kit.box(c, (z0 + z1) / 2, y, e, 0.4, (z1 - z0) / 2, [false, false]); return; }
  kit.material = 'timber'; rim(kit, [x0 - over, z0 - over, x1 + over, z1 + over], [x0, z0, x1, z1], e - 0.06, e - 0.06, DOWN); kit.quad(v3(x0, e - 0.06, z0), v3(x1, e - 0.06, z0), v3(x1, e - 0.06, z1), v3(x0, e - 0.06, z1), DOWN);
  const n = Math.round((z1 - z0) / (detail ? 5.3 : 2.9)); for (let i = 0; i <= n; i++) for (const x of [x0 + 0.1, x1 - 0.1]) kit.box(x, z0 + 0.1 + (z1 - z0 - 0.2) * i / n, y, e, 0.08, 0.08, [false, false]);
  kit.material = 'stone'; for (const s of [-1, 1]) kit.box(c + s * (x1 - x0) * 0.27, (z0 + z1) / 2, y, y + 0.8, 0.42, (z1 - z0) / 2 - 0.8);
}

/** The market after the works of 1928-30: a flat canopy of concrete along the wall, three open rows and the old southern halls, each in two lengths, an open yard to the east, and on the slope the eastern part of the terrace. */
function rows(kit: MeshKit, ground: Ground, detail: Detail) {
  const T = detail === 2; floor(kit, box(205, 717, 252, 386), 0.03, 'earth'); floor(kit, box(226, 717, 386, 536), 0.03, 'earth'); eastYard(kit, detail, 'earth', 536);
  for (const b of [box(214, 679, 254, 288), box(206, 214, 267, 288), box(206, 225, 288, 350)]) {
    kit.material = 'white'; slab(kit, b, 3.05, 3.25); const [x0, z0, x1, z1] = b, n = Math.max(1, Math.round((z1 - z0) / (detail ? 8 : 4))), m = Math.max(1, Math.round((x1 - x0) / 4));
    if (T || z1 - z0 < 2) continue;
    if (z1 - z0 > 20) for (let i = 0; i <= n; i++) kit.box(x1 - 0.25, z0 + 0.2 + (z1 - z0 - 0.4) * i / n, 0, 3.05, 0.13, 0.13, [false, false]); else for (let i = 0; i <= m; i++) kit.box(x0 + 0.2 + (x1 - x0 - 0.4) * i / m, z0 + 0.25, 0, 3.05, 0.13, 0.13, [false, false]);
  }
  for (const [u0, u1] of [[235, 438], [476, 679]] as const) {
    for (const [v0, v1] of [[328, 355], [382, 411], [422, 451]] as const) row(kit, box(u0, u1, v0, v1), 0, detail);
    const [x0, z0, x1, z1] = box(u0, u1, 484, 532), a = X(460), low = 2.7, high = 3.5; wing(kit, { box: [x0, z0, x1, z1], eaves: 4.5, rise: 1.9, roof: 'hip', skin: WHITE, step: 2.75, cellar: false, faces: { f: [], b: [], r: [], l: [{ y: 0.1, t: 2.4, w: 0.8, back: 'door', frame: 0.1 }, { y: 3.65, t: 4.2, w: 0.5, frame: 0.08 }] } }, ground, detail);
    for (const k of T ? [1] : [1, -1]) { kit.material = k > 0 ? 'tileOld' : 'timber'; kit.fan([v3(x0, high, z1 + 0.2), v3(x0, high, z0 - 0.2), v3(a, low, z0 - 0.2), v3(a, low, z1 + 0.2)], v3(-0.8 * k, 3 * k, 0)); }
    if (!T) { kit.material = 'timber'; const n = Math.round((z1 - z0) / (detail ? 5.5 : 2.75)); for (let i = 0; i <= n; i++) kit.box(a + 0.3, z0 + 0.1 + (z1 - z0 - 0.2) * i / n, 0, low + 0.06, 0.09, 0.09, [false, false]); }
  }
  terrace(kit, EAST_PART, ground, detail, true);
}

/** The eastern yard, two flights of low steps over the western. */
function eastYard(kit: MeshKit, detail: Detail, matter: string, end = 576) {
  floor(kit, box(717, 929, 252, end), LEVELS.middle, matter); floor(kit, box(929, 1055, 285, end), LEVELS.east, matter);
  if (detail < 2) { flight(kit, [713, 272], [718, 530], 'u', 0, LEVELS.middle, detail); flight(kit, [925, 286], [930, 530], 'u', LEVELS.middle, LEVELS.east, detail); }
}

/** The market with its concrete halls, as the city archive's plan has it. */
function halls(kit: MeshKit, ground: Ground, detail: Detail) {
  floor(kit, box(205, 717, 252, 530), 0.03, 'settsDark'); eastYard(kit, detail, 'settsDark');
  pavilion(kit, box(269, 671, 306, 437), 0, 4, detail, false); pavilion(kit, box(720, 932, 306, 437), LEVELS.middle, 2, detail, true);
  // rows of stalls inside the wall: along the street, and on both sides of the gate
  stalls(kit, box(215, 718, 253, 272), 'n', 0, [3.95, 3], detail, { over: 1.5 }); stalls(kit, box(205, 228, 275, 341), 'w', 0, [3.95, 2.9], detail); stalls(kit, box(205, 228, 400, 485), 'w', 0, [3.95, 2.9], detail);
  for (const v of [314, 388] as const) booth(kit, box(979, 1025, v, v + 46), LEVELS.east, 3, 2, detail, 1.6);
  // a small house in the south-western corner and the walls of its yard (the plan of 1960)
  wing(kit, { box: box(246, 322, 486, 530), eaves: 3.3, rise: 1.5, roof: 'hip', skin: WHITE, step: 3, cellar: false, faces: { f: [], b: [], r: [], l: [{ y: 0.95, t: 2.2, w: 0.9, frame: 0.1 }] } }, ground, detail);
  for (const u of [248, 316]) walling(kit, [X(530), Z(u)], [X(577), Z(u)], 0.25, ground, 'white', detail, { top: 2.3 });
  range(kit, detail); terrace(kit, WEST_END, ground, detail);
}

/** marketYard: look.state 'rows', as it stood after the works of 1928-30; 'halls', with the concrete halls. */
export const marketYard: Builder = (kit, it, ground, detail) => { const early = it.look?.state === 'rows'; enclosure(kit, ground, detail, early ? SOUTH_WEST_1930 : SOUTH_WEST); if (early) rows(kit, ground, detail); else halls(kit, ground, detail); };
