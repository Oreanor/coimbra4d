import type { Builder, Detail } from '../build.ts';
import { facade, turned, UP, type Facade } from './medievalKit.ts';
import { flight, hole, pierced, string, type Hole } from './medievalParts.ts';
import { greatDoor } from './subRipasDoor.ts';
import { carver } from './carving.ts';
import { carved, curledWindow, lookOf, sashes, wavyLabel, type Look } from './subRipasWindow.ts';
import { front, window, wing, within, type Part, type Row, type Skin } from './modernParts.ts';
import { block, BLOCK, COURT, deck, EAST, EAST_ROOF, FLOOR, FRONT, HALL, HALL_RIDGES, HALL_ROOF, HALL_SLOPES, house, LANTERN, ridges, roof, side, TERRACES, TOWER, TOWER_FOOT, TOWER_ROOF, WING, WING_ROOF, type House, type UV } from './subRipasPlan.ts';
import { child, gateArms, head, knobOn, medallion, niche, panelRelief, plate, recast, type Bust } from './subRipasCarving.ts';

/**
 * The palace of Sub-Ripas: two houses of João Vaz and his son on either side of a lane, and a room on an arch between them.
 *   MEASURED: the plan, the roofs, the heights, the front to the lane, the wing's south wall with its heads, the court's gate (subRipasPlan.ts).
 *   KNOWN: the arms of the Perestrelos over the court's gate since the 18th century; the tower's solid foot and its later top storey (Trindade 2006, p. 411).
 *   GUESSED: the windows to the slope, to the court and to the gardens; what closed the windows before 1750; how it looked before 1547.
 */
const LIME: Skin = { wall: 'plaster', trim: 'stone', roof: 'tileOld' }, STONE: Skin = { wall: 'stoneOld', trim: 'stone', roof: 'tileOld' };
const openings = (year: number) => {
  const win = (y: number, h: number, w: number, more: Partial<Row> = {}) => window(y, h, w, year < 1750 ? { ...more, bars: undefined, back: 'timber' } : more);
  return { win, UP5: win(5.1, 1.45, 0.5, { bars: [4, 4] }), UP8: win(9.2, 1.35, 0.5, { bars: [4, 4] }), SLIT: window(1.6, 0.9, 0.3, year < 1750 ? { back: 'dark' } : {}) };
};
/** An opening measured on a wall: middle, half the light, sill and head over the sea. */
type Light = { readonly u: number; readonly half: number; readonly y0: number; readonly y1: number };
const BACK = { lattice: 'glass', sashes: 'glass', shutters: 'dark' } as const;
/** The wall with its lights cut out, and what closes them. */
function lights(h: House, f: Facade, u0: number, u1: number, y0: number, y1: number, rows: readonly (readonly Light[])[], look: Look, detail: Detail, depth = 0.3) {
  const cut = rows.map((r) => r.map((w) => hole(w.u, w.half * 2, h.Y(w.y0), h.Y(w.y1), 0)));
  pierced(f, u0, u1, y0, y1, cut, detail, { depth, reveal: 'stone', back: BACK[look] });
  const keep = f.kit.material;
  if (detail === 0) for (const r of rows) for (const w of r) sashes(f, w.u, h.Y(w.y0), h.Y(w.y1) - h.Y(w.y0), w.half, -depth * 0.62, look);
  f.kit.material = keep;
}
/** A flat band of stone round a light, out to the measured edges of its frame. */
function frame(h: House, f: Facade, w: Light, [a, b]: UV, [y0, y1]: UV, d = 0.05) {
  f.kit.material = 'stone'; const [l, r, lo, hi] = [w.u - w.half, w.u + w.half, h.Y(w.y0), h.Y(w.y1)], [lo0, hi1] = [h.Y(y0), h.Y(y1)];
  f.block(a, l, lo0, hi1, 0, d); f.block(r, b, lo0, hi1, 0, d); f.block(l, r, hi, hi1, 0, d); if (lo - lo0 > 0.02) f.block(l, r, lo0, lo, 0, d);
}
const bars = (f: Facade, u: number, half: number, y0: number, y1: number, nx: number, ny: number, d: number) => {
  f.kit.material = 'iron';
  for (let i = 1; i < nx; i++) { const x = u - half + half * 2 * i / nx; f.panel(x - 0.012, x + 0.012, y0, y1, d); }
  for (let i = 1; i < ny; i++) { const y = y0 + (y1 - y0) * i / ny; f.panel(u - half, u + half, y - 0.012, y + 0.012, d + 0.004); }
};

/** The Lower House on the town's wall: its middle is the old tower, solid at its foot. */
export const subRipasLower: Builder = (kit, it, ground, detail, year) => {
  const { win, UP5, UP8, SLIT } = openings(year), h = house(kit, ground, 'lower'), { Y } = h, EAVES = 11.62;
  // --- the tower: its foot is the outline of the wall's tower (data/walls.json), ashlar; on it a thinner limewashed storey (Trindade 2006, p. 411, pl. II, photo 4)
  const foot = h.foot(...TOWER_FOOT), ledge = 9.4;
  TOWER_FOOT.forEach((a, i) => {
    const b = TOWER_FOOT[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = h.wall(a, b);
    kit.material = 'wallDressed'; f.panel(-l / 2, l / 2, foot, ledge, 0); if (detail < 2 && i < 3) { kit.material = 'stoneOld'; f.block(-l / 2, l / 2, ledge - 0.16, ledge, 0, 0.08); }
  });
  kit.material = 'stoneOld'; deck(h, TOWER_FOOT, FLOOR + ledge);
  TOWER.forEach((a, i) => {
    const b = TOWER[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = h.wall(a, b);
    front(f, -l / 2, l / 2, ledge, 12.14, i === 3 ? [] : [win(9.95, 1.3, 0.48, { bars: [4, 4] })], LIME, detail, { step: 3.6, quoins: 0.4, cellar: false });
  });
  roof(h, TOWER_ROOF, 'T1 T2 R1,T2 R2 R1,T2 T3 R2,T3 T4 R2,T4 R1 R2,T4 T1 R1', 'T1 T4 T3 T2', detail, { over: 0.5 }); ridges(h, TOWER_ROOF, 'T1 R1,T2 R1,R1 R2,T3 R2,T4 R2', detail);
  // Enclosed projection on the north face. Only its present form is visible.
  if (year >= 1850 && detail < 2) {
    const NX = 0.894, NZ = -0.448, u = 8.2, v = -13.4, slope: Part = { u: -(u + 0.4) * NZ + (v - 0.6) * NX, v: -(u + 0.4) * NX - (v - 0.6) * NZ, nx: -NX, nz: NZ, size: it.size };
    within(kit, slope, ground, (own, land) => {
      const f = facade(own, 0, 0, 0, 1); own.material = 'stone';
      for (const x of [-0.66, 0, 0.66]) { f.block(x - 0.15, x + 0.15, 5.14, 5.78, 0, 0.5); f.block(x - 0.18, x + 0.18, 5.56, 5.98, 0, 0.89); }
      f.block(-1.04, 1.04, 5.98, 6.24, 0, 1.04);
      wing(own, { box: [-0.96, -0.04, 0.96, 0.98], foot: 6.24, eaves: 8.7, rise: 0.49, roof: 'hip', skin: LIME, hide: 'bf', cellar: false, over: 0.14 }, land, detail);
      own.material = 'plaster'; pierced(facade(own, 0, 0.98, 0, 1), -0.96, 0.96, 6.24, 8.7, [[hole(0, 0.66, 7.08, 8.16, 0)]], detail, { depth: 0.2, trim: 'stone', w: 0.14, back: 'glass' });
    });
  }
  // --- the walls to the slope and to the south; the roof comes down over them
  const flank = (a: UV, b: UV, top: readonly [number, number], rows: readonly Row[], skin: Skin, step = 4) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = h.wall(a, b), y0 = h.foot(a, b);
    front(f, -l / 2, l / 2, y0, EAVES, rows, skin, detail, { step, land: ground });
    kit.material = skin.wall; kit.quad(f.at(-l / 2, EAVES, 0), f.at(l / 2, EAVES, 0), f.at(l / 2, top[1] - FLOOR, 0), f.at(-l / 2, top[0] - FLOOR, 0), f.out);
  };
  const { s, n, g, f: fw, e, d, c, b } = HALL;
  flank(g, fw, [63.5, 63.55], [SLIT, UP5, UP8], LIME); flank(fw, e, [63.55, 63.75], [UP5, UP8], LIME); flank(e, d, [63.75, 63.65], [SLIT, UP5], LIME); flank(d, c, [63.65, 63.52], [UP5, UP8], LIME);
  flank(n, g, [63.62, 63.5], [UP8], LIME, 5);
  // the south house: its front to the lane stands back behind the great one
  flank(c, b, [63.52, 63.74], [{ y: Y(52.9), t: Y(55), w: 0.5, back: 'door', only: (i) => i === 0 }, { ...UP5, y: Y(57), t: Y(58.4) }, { ...UP8, y: Y(60.6), t: Y(61.9) }], LIME, 2.9);
  { const f = h.wall(b, s), l = Math.hypot(s[0] - b[0], s[1] - b[1]); const back = year < FRONT.bareTo ? FRONT.back : 0, step = back ? Y(FRONT.ledge) : 11.95; kit.material = 'plaster'; f.panel(-l / 2, l / 2, h.foot(b, s), step, 0); if (back) f.panel(-l / 2, l / 2 - back, step, 11.95, 0); }
  roof(h, HALL_ROOF, HALL_SLOPES, 'A I H G F E D C B2 B', detail, { over: 0.8, lip: year >= 2000 ? 'terracotta' : 'tileOld' }); ridges(h, HALL_ROOF, HALL_RIDGES, detail);
  if (year >= LANTERN.from && detail < 2) {
    const R = LANTERN.ring, [a, q, k, t] = R, top = (w: UV, y: number) => h.p(w, y), mid = (x: UV, y: UV): UV => [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2], m0 = mid(t, a), m1 = mid(q, k);
    R.forEach((_, i) => { const { a: w, b: x } = side(R, i), l = Math.hypot(x[0] - w[0], x[1] - w[1]), f = h.wall(w, x); kit.material = 'white'; f.panel(-l / 2, l / 2, 64.3 - FLOOR, LANTERN.eaves - FLOOR, 0); if (l > 2) { kit.material = 'glass'; f.panel(-l / 2 + 0.12, l / 2 - 0.12, 65.3 - FLOOR, LANTERN.eaves - 0.08 - FLOOR, 0.012); } });
    kit.material = 'glass'; kit.quad(top(a, LANTERN.eaves), top(q, LANTERN.eaves), top(m1, LANTERN.top), top(m0, LANTERN.top), UP); kit.quad(top(k, LANTERN.eaves), top(t, LANTERN.eaves), top(m0, LANTERN.top), top(m1, LANTERN.top), UP);
    kit.material = 'white'; kit.tri(top(a, LANTERN.eaves), top(t, LANTERN.eaves), top(m0, LANTERN.top), h.p([a[0] + 1, a[1]], 0).sub(h.p(a, 0))); kit.tri(top(q, LANTERN.eaves), top(k, LANTERN.eaves), top(m1, LANTERN.top), h.p([a[0] - 1, a[1]], 0).sub(h.p(a, 0)));
  }
  // --- terraces on the slope, on the old wall
  for (const [name, t] of Object.entries(TERRACES)) block(h, t.ring, t.top, detail, { breast: t.breast, wall: name === 'garden' || name === 'north' ? 'stoneOld' : 'plaster', floor: name === 'garden' ? 'lawn' : 'paving', skip: name === 'step' ? [0] : name === 'garden' ? [3] : name === 'north' ? [0, 1, 4] : [] });
  // --- the front to the lane
  const F = FRONT, f = h.wall(s, n, 0), long = Math.hypot(n[0] - s[0], n[1] - s[1]), low = h.foot(s, n), bare = year < F.bareTo, look = lookOf(year, true), W = F.windows, P = F.portal;
  const top = 63.72 - FLOOR, ledgeY = Y(F.ledge), DOOR_TOP = 54.17, door: Hole = hole(P, 1.1, Y(52.42), Y(DOOR_TOP), 0.1);
  const ground0 = [hole(F.plain.s, F.plain.half * 2, Y(52.42), Y(F.plain.top), 0), hole(F.square.s, F.square.half * 2, Y(F.square.y0), Y(F.square.y1), 0), door, ...(bare ? [hole(F.corner.s, F.corner.half * 2, Y(F.corner.y0), Y(F.corner.y1), 0)] : [])];
  const great = W.map((w) => hole(w.s, w.half * 2, Y(w.y0), Y(w.y1) + 0.17, 0.17)), high: Hole[] = [hole(F.small.s, F.small.half * 2, Y(F.small.y0), Y(F.small.y1), 0), hole(F.upper.s, F.upper.half * 2, Y(F.upper.y0), Y(F.upper.y1), 0)];
  const cut = { depth: 0.42, reveal: 'stone', back: BACK[look] }, over = bare ? h.wall(s, n, 0, -F.back) : f;
  kit.material = bare ? 'stoneOld' : 'plaster';
  pierced(f, 0, long, low, bare ? ledgeY : top, bare ? [ground0, great] : [ground0, great, high], detail, cut);
  if (bare) {
    kit.material = 'plaster'; pierced(over, -F.back * 0.2, long - 0.08, ledgeY - 0.05, top, [high], detail, { ...cut, depth: 0.3 });
    kit.quad(f.at(long, ledgeY, 0), f.at(long, top, 0), over.at(long - 0.08, top, 0), over.at(long - 0.08, ledgeY, 0), f.at(-1, 0, 0).sub(f.at(0, 0, 0)));
    kit.material = 'stone'; if (detail < 2) { kit.quad(f.at(0, ledgeY, 0.05), f.at(long, ledgeY, 0.05), f.at(long, ledgeY + 0.12, -F.back), f.at(0, ledgeY + 0.12, -F.back), f.out.clone().add(UP)); f.block(0, long, ledgeY - 0.1, ledgeY, 0, 0.05, false); }
    kit.material = 'plaster'; kit.quad(f.at(0, ledgeY, 0), f.at(0, ledgeY, -F.back), f.at(0, ledgeY + 0.12, -F.back), f.at(0, ledgeY, 0.05), f.at(-1, 0, 0).sub(f.at(0, 0, 0)));
  }
  // what closes the openings
  if (detail < 2) {
    const wood = bare ? 'door' : 'doorMaroon', k = detail === 0;
    kit.material = wood; f.fill({ ...door, half: door.half - 0.01 }, k ? -0.27 : 0.06, 6); f.fill({ ...ground0[0], half: F.plain.half - 0.01 }, k ? -0.3 : 0.06, 4);
    flight(f, P, 0.8, door.y0, ground, detail, { landing: 0.32, side: 0.15 }); flight(f, F.plain.s, 0.72, door.y0, ground, detail, { landing: 0.3, side: 0.15 });
    kit.material = carved(year); f.block(P - 1.05, P + 1.05, low, door.y0, 0, 0.24);
  }
  const SX = 0.835, PY = [[-3, -3], [0, 0], [2.45, 1.75], [2.8, 1.93], [3.3, 2.24], [4.15, 2.74], [5.53, 3.79], [6, 4.09], [7.68, 5.05], [9, 6]] as const;
  const portalY = (y: number) => { let i = 0; while (i < PY.length - 2 && y > PY[i + 1][0]) i++; const [a, q] = [PY[i], PY[i + 1]]; return Y(52.42 + a[1] + (q[1] - a[1]) * (y - a[0]) / (q[0] - a[0])); };
  if (detail < 2) recast(f, (u, y, o) => [P + u * SX, portalY(y), o * 0.9], (own) => greatDoor(own, 0, detail, year));
  if (detail === 0) {
    // the old windows, brought from the size they were first drawn in to the measured one
    W.forEach((w, i) => { const H = Y(w.y1) - Y(w.y0), rest = Y(w.peak) - Y(w.y1), wide = w.half + [0.32, 0.27, 0.29][i]; recast(f, (u, y, o) => { const a = Math.abs(u); return [w.s + Math.sign(u) * (a < 0.55 ? a * w.half / 0.55 : w.half + (a - 0.55) * (wide - w.half) / 0.43), y < 0 ? Y(w.y0) + y : y < 1.8 ? Y(w.y0) + y * H / 1.8 : Y(w.y1) + (y - 1.8) * rest / 1.69, o]; }, (own) => curledWindow(own, 0, 0, 1.8, 0.55, { look, ajar: i === 1, roses: i === 1, rich: i === 0 })); });
    for (const [q, label] of [[F.upper, true], [F.small, false]] as const) {
      const wall = over, e = q.half + (label ? 0.15 : 0.16);
      sashes(wall, q.s, Y(q.y0), Y(q.y1) - Y(q.y0), q.half, -0.2, look); frame(h, wall, { ...q, u: q.s }, [q.s - e, q.s + e], label ? [60.5, 62.86] : [q.y0 - 0.16, q.y1 + 0.2], 0.05); wall.block(q.s - q.half - 0.04, q.s + q.half + 0.04, Y(q.y0) - 0.06, Y(q.y0), 0, 0.09);
      if (label) wall.block(q.s - 0.66, q.s + 0.66, Y(62.86), Y(62.96), 0, 0.14);
      if (label) recast(wall, (u, y, o) => [q.s + u, Y(q.y1) + 0.18 + y, o + 0.04], (own) => wavyLabel(own, 0, 0, 0.5));
    }
    F.reliefs.forEach((q, i) => panelRelief(over, q.s, Y(q.y0), Y(q.y1), q.half, { turn: i ? -0.7 : 0.7, worn: true, beard: !i, long: !!i }));
    kit.material = 'stone'; for (const [x, y, r] of F.brackets) { const p = (y > F.ledge ? over : f).at(x, 0, 0), e = Y(y); turned(kit, p.x, p.z, [[0, e - r * 1.5], [r * 0.4, e - r * 1.3], [r * 0.85, e - r * 0.4], [r, e - r * 0.3], [r, e + r * 0.2]], 7); }
    // two carved spouts under the eaves (2025)
    for (const x of [-0.05, 5.1]) { const { tube } = carver(over, x, true), y = 63.3 - FLOOR; kit.material = 'stone'; tube([[-0.05, 0], [0.18, 0.03], [0.26, 0.04], [0.34, 0.05], [0.46, 0.05]].map(([o, e]) => over.at(x, y + e, o)), [0.11, 0.11, 0.085, 0.12, 0.09], 5); }
    // the square light by the door: a sloping sill, a grate in our time
    const q = F.square; kit.material = 'stone'; f.surround(hole(q.s, q.half * 2, Y(q.y0), Y(q.y1), 0), bare ? 0.06 : 0.12, 0.02, 1); kit.quad(f.at(q.s - q.half, Y(q.y0), 0), f.at(q.s + q.half, Y(q.y0), 0), f.at(q.s + q.half, Y(q.y0) + 0.22, -0.4), f.at(q.s - q.half, Y(q.y0) + 0.22, -0.4), UP);
    kit.material = 'stoneOld'; f.panel(q.s - q.half, q.s + q.half, Y(q.y0), Y(q.y1), -0.41); kit.material = 'dark'; f.panel(q.s - 0.24, q.s + 0.24, Y(q.y0) + 0.24, Y(q.y1) - 0.14, -0.405); bars(f, q.s, 0.24, Y(q.y0) + 0.24, Y(q.y1) - 0.14, 4, 4, -0.4);
    const o = F.plain; kit.material = 'stone'; f.block(o.s - o.wide, o.s + o.wide, Y(o.top), Y(o.lintel), 0, 0.05); for (const t of [-1, 1]) f.block(o.s + t * (o.half + 0.1) - 0.1, o.s + t * (o.half + 0.1) + 0.1, low, Y(o.top), 0, 0.04);
    for (const [u, half, y1, dd] of [[P, 0.53, DOOR_TOP - 0.1, -0.335], [o.s, o.half - 0.02, o.top, -0.295]] as const) if (u !== P || !bare) { kit.material = 'timberDark'; const m = 6; for (let i = 1; i < m; i++) f.panel(u - half + half * 2 * i / m - 0.006, u - half + half * 2 * i / m + 0.006, door.y0, Y(y1), dd); }
  }
  // --- the round corner by the arch on its bowl; under it, until our time, a narrow light, a sloping slab and a slit
  {
    const R = F.round, [x, z] = h.xz(R.at), m = detail === 0 ? 14 : 8, [b0, b1] = R.bowl.map(Y), up = Y(59.35);
    if (detail < 2) {
      kit.material = bare ? 'stoneOld' : 'plaster'; turned(kit, x, z, [[R.r, bare ? b1 : Y(F.corner.slab) + 0.07], [R.r, up], [R.r * 0.7, up + 0.2], [0, up + 0.5]], m);
      if (bare) kit.material = 'stone'; if (bare) turned(kit, x, z, [[0, b0], [R.r * 0.5, b0 + 0.02], [R.r * 0.86, b0 + 0.11], [R.r * 1.04, b1 - 0.07], [R.r * 1.1, b1 - 0.05], [R.r * 1.1, b1 + 0.03], [R.r, b1 + 0.03]], m);
    }
    {
      // the corner under it is cut off aslant between the front and the arch; since our time lime covers it down to the slab and under the slit
      const q = F.corner, p0 = f.at(10.58, 0, 0), a: UV = [p0.x - 0.4, p0.z + 0.6], b: UV = [5.74, -1.4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = h.wall(a, b, 0), [y0, y1] = q.slit;
      kit.material = bare ? 'stoneOld' : 'plaster'; g.panel(0, l, low, b0 + 0.05, 0);
      if (detail === 0) {
        if (bare) bars(f, q.s, q.half, Y(q.y0), Y(q.y1), 3, 5, -0.12); kit.material = 'stone';
        const S = Y(q.slab); g.block(-0.02, l, S, S + 0.07, 0, 0.3); kit.quad(g.at(-0.02, S + 0.07, 0.3), g.at(l, S + 0.07, 0.3), g.at(l, S + 0.2, 0), g.at(-0.02, S + 0.2, 0), g.out.clone().add(UP));
        // the slab rests on a stone that narrows downwards to the slit
        { const c = l / 2, o = (w: number, y: number, e: number) => g.at(c + w, y, e), [t, m, lo] = [l / 2 - 0.03, 0.2, Y(y1)], side = (q: number) => g.at(q, 0, 0).sub(g.at(0, 0, 0)); kit.material = 'stoneDark'; kit.quad(o(-t, S, 0.24), o(t, S, 0.24), o(m, lo, 0.03), o(-m, lo, 0.03), g.out); for (const q of [-1, 1]) kit.quad(o(q * t, S, 0), o(q * t, S, 0.24), o(q * m, lo, 0.03), o(q * m, lo, 0), side(q)); }
        kit.material = 'dark'; g.panel(l / 2 - 0.17, l / 2 + 0.17, Y(y0), Y(y1), 0.012); kit.material = 'stone'; g.block(l / 2 - 0.34, l / 2 + 0.34, Y(y0) - 0.1, Y(y0), 0, 0.07);
      }
    }
    // today the south corner shows its toothed stones, all else is under lime
    if (!bare && detail === 0) { kit.material = 'stoneDark'; for (let i = 0, y = low; y < top - 0.3; i++, y += 0.42) f.panel(0, i % 2 ? 0.34 : 0.62, y, Math.min(top, y + 0.42), 0.012); }
  }
};

/** The heads in the wing's south wall: place, width and height; round or square at the top. Read off the council's photograph, `v` from the lane's middle. */
const HEADS: readonly (readonly [number, number, number, number, boolean, Bust])[] = [
  [-1.19, 60.52, 0.3, 0.33, true, { long: true, turn: 0.3 }], [1.82, 60.52, 0.31, 0.32, true, { turn: 0.9 }], [0.23, 60.01, 0.29, 0.28, false, { beard: true, turn: -0.4 }], [-1.04, 58.68, 0.33, 0.43, true, { beard: true, turn: 0.5 }], [1.43, 58.66, 0.34, 0.43, true, { beard: true, turn: -0.3 }],
  [-0.93, 57, 0.3, 0.32, false, { worn: true }], [0.19, 56.97, 0.34, 0.35, false, { beard: true, turn: 0.4 }],
];

/** The Upper House round its court, and its wing that goes over the lane on an arch. Dated on its walls 1542 and 1547. */
export const subRipasUpper: Builder = (kit, it, ground, detail, year) => {
  const { win, UP5, UP8 } = openings(year), h = house(kit, ground, 'upper'), { Y } = h, look = lookOf(year), W = WING, A = W.arch;
  // --- the wing over the lane: a barrel vault, two storeys
  const a: UV = [W.u0, W.v0], b: UV = [W.u0, W.v1], c: UV = [W.u1, W.v1], d: UV = [W.u1, W.v0], foot = h.foot([W.u0, -1.5], b, c, [W.u1, -1.5]), TOP = 64.1 - FLOOR;
  const south = h.wall(a, b, -W.v0), north = h.wall(c, d, W.v1), way = (s: number): Hole => ({ u: s * A.v, half: A.half, y0: foot, spring: Y(A.spring), rise: Y(A.top) - Y(A.spring) }), cutAt = Y(56.7);
  const arch = (f: Facade, s: number, u0: number, u1: number) => {
    kit.material = 'stoneOld'; const o = way(s);
    if (detail === 0) f.wall(u0, u1, foot, cutAt, [o], 16, s > 0 ? { depth: W.u1 - W.u0, reveal: 'stoneDark' } : {}); else { f.panel(u0, u1, foot, cutAt, 0); kit.material = 'dark'; f.fill(o, 0.05, detail === 1 ? 6 : 3); }
    if (detail) return;
    kit.material = 'stone'; f.surround({ ...o, y0: o.spring - 0.1 }, 0.3, 0.03, 16, false); f.block(o.u - 0.07, o.u + 0.07, o.spring + o.rise, o.spring + o.rise + 0.2, 0, 0.12); for (const t of [-1, 1]) f.block(o.u + t * (A.half + 0.16) - 0.17, o.u + t * (A.half + 0.16) + 0.17, o.spring - 0.16, o.spring, 0, 0.1);
  };
  arch(south, 1, W.v0, 2.15); arch(north, -1, -2.15, -W.v0);
  // the south wall: to the lane, and beyond the court's wall to the court
  const grate: Light = { u: 3.14, half: 0.41, y0: 54.15, y1: 55.3 }, wA: Light = { u: 0.31, half: 0.56, y0: 61.77, y1: 63 }, wB: Light = { u: 3.43, half: 0.55, y0: 61.93, y1: 63.2 }, wC: Light = { u: 0.22, half: 0.55, y0: 58.33, y1: 59.5 }, wD: Light = { u: 3.2, half: 0.6, y0: 58.33, y1: 59.8 };
  const court: readonly Light[] = [{ u: 6.3, half: 0.5, y0: 58.1, y1: 59.5 }, { u: 12.2, half: 0.5, y0: 58.1, y1: 59.5 }], hiCourt: readonly Light[] = [{ u: 8.65, half: 0.55, y0: 61.4, y1: 63.1 }];
  kit.material = 'stoneOld'; pierced(south, 2.15, W.v1, foot, cutAt, [[hole(grate.u, grate.half * 2, Y(grate.y0), Y(grate.y1), 0)]], detail, { depth: 0.3, reveal: 'stone', back: 'dark' });
  kit.material = 'stoneOld'; lights(h, south, W.v0, W.v1, cutAt, TOP, [[wC, wD, ...court], [wA, wB, ...hiCourt]], look, detail);
  // the north wall
  const nHigh: readonly Light[] = [{ u: -14.2, half: 0.62, y0: 61.3, y1: 62.78 }, { u: -11.4, half: 0.62, y0: 61.3, y1: 62.78 }, { u: -6.17, half: 0.63, y0: 61.3, y1: 62.78 }, { u: -1.48, half: 0.22, y0: 61.24, y1: 61.84 }], nLow: readonly Light[] = [{ u: -11.6, half: 0.6, y0: 58, y1: 59.35 }, { u: 0.81, half: 0.19, y0: 57.6, y1: 58.16 }];
  kit.material = 'stoneOld'; north.panel(-W.v1, -2.15, foot, cutAt, 0); kit.material = 'stoneOld'; lights(h, north, -W.v1, -W.v0, cutAt, TOP, [nLow, nHigh], look, detail);
  kit.material = 'stoneOld'; for (const [p, q] of [[b, c], [d, a]]) { const l = W.u1 - W.u0; h.wall(p, q).panel(-l / 2, l / 2, foot, TOP, 0); }
  roof(h, WING_ROOF, 'a b w,b c e,b e w,c d e,d a w,d w e', 'a d c b', detail, { over: 0.52 }); ridges(h, WING_ROOF, 'w e,a w,b w,c e,d e', detail);
  if (detail < 2) for (const [f, u0, u1] of [[south, -1.3, W.v1], [north, -W.v1, 1.5]] as const) { if (f === south) string(f, u0, u1, Y(60.3), detail, { h: 0.15, d: 0.14 }); else { string(f, u0, -0.22, Y(60.3), detail, { h: 0.15, d: 0.14 }); string(f, 0.32, u1, Y(60.3), detail, { h: 0.15, d: 0.14 }); } string(f, u0, u1, Y(56.75), detail, { h: 0.17, d: 0.12 }); string(f, u0, u1, TOP - 0.34, detail, { h: 0.16, d: 0.1 }); }
  if (detail === 0) {
    for (const [w, x, y] of [[wA, [-0.42, 1], [61.25, 63.5]], [wB, [2.72, 4.1], [61.9, 63.6]], [wC, [-0.47, 0.92], [57.85, 59.98]], [wD, [2.4, 3.92], [58.3, 60]]] as const) frame(h, south, w, x as UV, y as UV, 0.03);
    head(south, -0.33, 0.95, Y(63.02), 'five'); head(south, -0.38, 0.82, Y(59.55), 'three'); head(south, 2.82, 4.04, Y(63.25), 'rolls'); kit.material = 'stone'; south.block(-0.44, 1.02, Y(63.5), Y(63.6), 0, 0.12); south.block(2.7, 4.12, Y(63.6), Y(63.68), 0, 0.14); south.block(2.36, 3.95, Y(58.24), Y(58.32), 0, 0.12); south.block(2.4, 3.86, Y(57.25), Y(58.24), 0, 0.02);
    plate(south, -0.27, 0.83, Y(60.95), Y(61.72), 'eyes'); plate(south, 2.79, 4.05, Y(61.42), Y(61.9), 'staff'); plate(south, -0.33, 0.77, Y(57.85), Y(58.27), 'lozenges'); plate(south, 8.1, 9.2, Y(60.72), Y(61.2), 'eyes');
    for (const [v, y, w, t, round, who] of HEADS) niche(south, v, Y(y), w, t, round, who);
    medallion(south, -1.02, Y(62.13), 0.3, { turn: 0.8, long: true }, [-1.45, -0.65, Y(62.6)]); medallion(south, 1.8, Y(62.15), 0.3, { turn: -0.7, long: true }, [1.38, 2.18, Y(62.63)]);
    niche(north, 0.05, Y(60.02), 0.42, 0.62, true, { turn: -0.6, worn: true }); north.block(-0.32, 0.43, Y(60.72), Y(60.8), 0, 0.14); niche(north, -1.39, Y(56.98), 0.3, 0.3, false, { worn: true }); niche(north, -8.9, Y(60.55), 0.36, 0.36, false, { beard: true });
    for (const w of nHigh) frame(h, north, w, [w.u - w.half - 0.2, w.u + w.half + 0.2], w.half > 0.3 ? [60.25, 62.97] : [61.1, 61.98], 0.04); for (const w of nHigh.slice(0, 3)) { kit.material = 'stone'; north.block(w.u - 0.88, w.u + 0.88, Y(61.16), Y(61.28), 0, 0.12); }
    for (const w of nLow) frame(h, north, w, [w.u - w.half - 0.18, w.u + w.half + 0.18], [w.y0 - 0.14, w.y1 + 0.16], 0.04); for (const w of [...court, ...hiCourt]) { frame(h, south, w, [w.u - w.half - 0.18, w.u + w.half + 0.18], [w.y0 - 0.14, w.y1 + 0.16], 0.04); }
    frame(h, south, grate, [2.55, 3.85], [53.65, 55.7], 0.05); bars(south, grate.u, grate.half, Y(grate.y0), Y(grate.y1), 4, 6, -0.12);
  }
  // --- the range at the back of the court, its roof rising to the gardens; the loggia before it
  const walls = (ring: readonly UV[], top: readonly number[], look: readonly (readonly Row[])[], skin: Skin, step: number, skip: readonly number[] = []) => ring.forEach((_, i) => {
    const { a: p, b: q, flip } = side(ring, i), l = Math.hypot(q[0] - p[0], q[1] - p[1]), f = h.wall(p, q), j = (i + 1) % top.length, [t0, t1] = flip ? [top[j], top[i]] : [top[i], top[j]], t = Math.min(t0, t1) - FLOOR;
    if (!skip.includes(i)) front(f, -l / 2, l / 2, h.foot(p, q), t, look[i], skin, detail, { step, land: ground });
    // (a side left out stands against the wing, but its gable rises over the wing's roof)
    kit.material = skin.wall; if (Math.abs(t0 - t1) > 0.02) kit.tri(f.at(-l / 2, t, 0), f.at(l / 2, t, 0), t0 > t1 ? f.at(-l / 2, t0 - FLOOR, 0) : f.at(l / 2, t1 - FLOOR, 0), f.out);
  });
  walls(EAST, [63.9, 63.9, 65.15, 65.15], [[UP8], [], [win(7.4, 1.4, 0.5, { bars: [4, 4] })], [UP8]], LIME, 3.6, [1]);
  roof(h, EAST_ROOF, 'a b c,a c d', 'a d c b', detail, { over: 0.4 });
  walls(BLOCK, [62.05, 62.05, 62.05, 62.05], [[UP5], [], [], [UP5]], LIME, 3.4, [2]);
  block(h, BLOCK, 62.05, detail, { breast: 0.75, foot: 62 - FLOOR, skip: [] });
  {
    const L = COURT.loggia, l = L[1][0] - L[0][0], f = h.wall(L[1], L[0]), low = h.foot(L[0], L[1]), y1 = Y(56.4), T = 60.75 - FLOOR, three = [-1, 0, 1];
    const half = l / 2, yard = Y(COURT.y);
    kit.material = 'plaster'; pierced(f, -half, half, low, T, [three.map((i) => hole(i * 2.1 - 0.2, 1.5, yard, y1, 0.7)), three.map((i) => hole(i * 2.1 - 0.2, 1, Y(57.9), Y(59.4), 0))], detail, { depth: 0.5, reveal: 'stone', back: 'dark' });
    const e = h.wall(L[0], L[3]), w = Math.hypot(L[3][0] - L[0][0], L[3][1] - L[0][1]); kit.material = 'plaster'; e.panel(-w / 2, w / 2, low, T + 0.3, 0);
    roof(h, { a: [-1.65, 9.75, 60.7], b: [5.72, 9.75, 60.7], c: [5.72, 13.1, 61.25], d: [-1.65, 13.1, 61.25] }, 'a b c,a c d', 'b a d', detail, { over: 0.35, open: true });
  }
  // --- the court: its floor, the stair along the wing, the wall with the gate
  const yard = Math.max(Y(COURT.y), ...[0, 2.5, 5].flatMap((u) => [6, 8, 10].map((v) => h.land([u, v]) - FLOOR + 0.05)));
  kit.material = 'paving'; kit.fan(([[-1.6, 5.7], [5.7, 4.33], [5.7, 10.1], [-1.3, 10.1]] as UV[]).map((p) => h.p(p, FLOOR + yard)), UP);
  if (detail < 2) {
    const n = detail ? 7 : 20, y1 = Y(57), v0 = 4.7, v1 = 8.3, f = h.wall([3.8, v0], [3.8, v1], -v0), stepTo = (i: number) => yard + (y1 - yard) * (i + 1) / n; kit.material = 'stoneOld';
    for (let i = 0; i < n; i++) { const p = v0 + (v1 - v0) * i / n; f.block(p, v1, i ? stepTo(i - 1) : yard - 0.4, stepTo(i), -1.9, 0); }
    f.block(v1, 10.1, yard - 0.4, y1, -1.9, 0.9); kit.material = 'plaster'; kit.quad(f.at(v0, yard, 0.02), f.at(v1, y1, 0.02), f.at(v1, y1 + 0.85, 0.02), f.at(v0, yard + 0.85, 0.02), f.out); kit.quad(f.at(v0, yard, -0.2), f.at(v1, y1, -0.2), f.at(v1, y1 + 0.85, -0.2), f.at(v0, yard + 0.85, -0.2), f.out.clone().negate()); kit.quad(f.at(v0, yard + 0.85, 0.02), f.at(v1, y1 + 0.85, 0.02), f.at(v1, y1 + 0.85, -0.2), f.at(v0, yard + 0.85, -0.2), UP);
    f.block(v1, 10.1, y1, y1 + 0.85, 0.7, 0.92); const t = south; kit.material = 'stone'; t.block(8.72, 9.68, y1, y1 + 2.15, 0, 0.05); kit.material = look === 'shutters' ? 'timber' : 'door'; t.panel(8.85, 9.55, y1, y1 + 2, 0.06);
  }
  gateWall(h, detail, year);
  // --- the raised garden by the lane, before the south block
  block(h, [[-8.7, 2.95], [-4.07, 2.74], [-3.74, 5.28], [-3.7, 5.65], [-8.5, 6.55]], FLOOR + Y(55.9), detail, { breast: 1.1, wall: 'stoneOld', floor: 'lawn', skip: [2, 3] });
};

/** The high wall of the court: a gate with three discs over it, and since the 18th century a top of scrolls with the arms of the Perestrelos. Its `s` runs south, metres from u 0. */
function gateWall(h: House, detail: Detail, year: number) {
  const { kit, Y } = h, [b, a] = COURT.wall, K = 1.018, f = h.wall(a, b, a[0] * K), back = h.wall(b, a, -b[0] * K, 0.45), s = (u: number) => -u * K, [s0, s1] = [s(a[0]), s(b[0])], foot = h.foot(a, b), sill = Y(52.35), top = Y(57.35);
  const gate: Hole = { u: s(0.35), half: 0.66, y0: sill, spring: Y(54.7), rise: 0 };
  kit.material = 'stoneOld'; pierced(f, s0, s1, foot, top, [[gate]], detail, { depth: 0.42, reveal: 'stone', back: 'doorRed' }); kit.material = 'stoneOld'; back.panel(-s1, -s0, foot, top, 0);
  // the line of its top: [u, h]
  const scrolls: readonly UV[] = [[5.72, 60.45], [5, 60.45], [5, 60.1], [4.95, 59.9], [4.8, 59.7], [4.5, 59.5], [4.36, 59.3], [4.3, 59], [3.68, 59], [3.66, 58.8], [3.6, 58.6], [3.48, 58.4], [3.2, 58.2], [2.97, 58], [2.87, 57.75], [2.85, 57.5], [0.17, 57.5], [0.2, 57.9], [0.12, 58.1], [0, 58.3], [-0.3, 58.5], [-0.45, 58.75], [-0.5, 59.1], [-0.52, 59.25], [-1.6, 59.25]];
  const line: readonly UV[] = year >= 1750 ? detail === 0 ? scrolls : [[5.72, 60.4], [4.7, 59.6], [4.3, 59], [3.6, 58.6], [2.85, 57.5], [0.17, 57.5], [-0.3, 58.5], [-0.5, 59.2], [-1.6, 59.2]] : [[5.72, 57.5], [-1.6, 57.5]];
  kit.material = 'stoneOld';
  for (let i = 0; i + 1 < line.length; i++) {
    const [[u0, h0], [u1, h1]] = [line[i], line[i + 1]], p = s(u0), q = s(u1), [y0, y1] = [Y(h0), Y(h1)], up = f.at(y0 - y1, q - p, 0).sub(f.at(0, 0, 0));
    kit.material = 'stoneOld'; if (q - p > 0.001) { kit.quad(f.at(p, top, 0), f.at(q, top, 0), f.at(q, y1, 0), f.at(p, y0, 0), f.out); kit.quad(f.at(p, top, -0.45), f.at(q, top, -0.45), f.at(q, y1, -0.45), f.at(p, y0, -0.45), f.out.clone().negate()); }
    // the moulding that follows it
    kit.material = 'stone'; const o = detail ? 0 : 0.07, lip = 0.09; kit.quad(f.at(p, y0, o), f.at(q, y1, o), f.at(q, y1, -0.45 - o), f.at(p, y0, -0.45 - o), up);
    if (!detail) { const m = Math.hypot(q - p, y1 - y0) || 1, nx = (y1 - y0) / m * lip, ny = -(q - p) / m * lip; kit.quad(f.at(p, y0, o), f.at(q, y1, o), f.at(q + nx, y1 + ny, o), f.at(p + nx, y0 + ny, o), f.out); kit.quad(f.at(p + nx, y0 + ny, o), f.at(q + nx, y1 + ny, o), f.at(q + nx, y1 + ny, 0), f.at(p + nx, y0 + ny, 0), f.at(nx, ny, 0).sub(f.at(0, 0, 0))); }
  }
  if (detail === 2) return;
  flight(f, gate.u, gate.half, sill, h.ground, detail, { landing: 0.3, side: 0.1 });
  if (detail) return;
  kit.material = 'stone'; const put = (u0: number, u1: number, y0: number, y1: number, d: number) => f.block(s(u1), s(u0), Y(y0), Y(y1), 0, d);
  put(1, 1.6, 52.35, 54.72, 0.05); put(-0.48, -0.3, 52.35, 54.72, 0.05); put(-0.48, 1.6, 54.72, 54.85, 0.08); put(-0.45, 1.58, 54.85, 55.4, 0.04); put(-0.5, 1.65, 55.42, 55.5, 0.1); put(-0.54, 1.68, 55.5, 55.6, 0.17);
  for (const u of [-0.25, 0.57, 1.4]) { const r = 0.19, n = 12, c = f.at(s(u), Y(55.12), 0.1); for (let i = 0; i < n; i++) { const [p, q] = [i, i + 1].map((k) => { const t = k / n * Math.PI * 2; return [s(u) + Math.cos(t) * r, Y(55.12) + Math.sin(t) * r] as const; }); kit.tri(f.at(p[0], p[1], 0.085), f.at(q[0], q[1], 0.085), c, f.out); kit.quad(f.at(p[0], p[1], 0.04), f.at(q[0], q[1], 0.04), f.at(q[0], q[1], 0.085), f.at(p[0], p[1], 0.085), f.at((p[0] + q[0]) / 2 - s(u), (p[1] + q[1]) / 2 - Y(55.12), 0).sub(f.at(0, 0, 0))); } }
  kit.material = 'timberDark'; for (let i = 1; i < 7; i++) { const x = gate.u - gate.half + gate.half * 2 * i / 7; f.panel(x - 0.006, x + 0.006, sill, gate.spring, -0.41); }
  niche(f, s(-1.45), Y(57.45), 0.28, 0.32, true, { long: true }); niche(f, s(-0.3), Y(55.8), 0.28, 0.3, false, { turn: 0.6 }); niche(f, s(1.5), Y(55.7), 0.26, 0.32, false, { worn: true });
  // the warrior leans far out of his ring
  medallion(f, s(1.55), Y(57.02), 0.33, { beard: true, helm: true, turn: 0.5 });
  if (year < 1750) return;
  kit.material = 'stone'; for (const [u, y, r, base] of [[0.42, 57.5, 0.13, 0.2], [2.42, 57.5, 0.13, 0.2], [-0.9, 59.25, 0.14, 0.2], [4, 59, 0.13, 0.19], [5.34, 60.45, 0.17, 0.2]] as const) knobOn(f, s(u), Y(y), -0.22, r, base);
  gateArms(f, s(1.6), Y(57.5), -0.2); child(f, s(0.93), Y(57.65), 0.95, -1, -0.22); child(f, s(2.18), Y(57.65), 0.95, 1, -0.22);
}
