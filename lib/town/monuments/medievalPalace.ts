import { UP, boxFaces, courtFaces, edge, facade, latin, oldTower, turned, v3 } from './medievalKit.ts';
import { corbels, flat, flight, hole, hood, horseshoe, parapet, pierced, rampart, string, tiled, towerBox, twin, under, type Box, type Hole, type P2 } from './medievalParts.ts';
import { within } from './medievalVolumes.ts';
import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';

/*
 * The walled palace on the hill's western brow: the emirs' alcazar (about 994?), the kings' house from 1064-1131, the University's from 1537.
 *   alcacova: the WALLS alone: a square of some 80 m with round and half-round towers and the gate where the Porta Férrea is. Plan: Alarcão
 *     2021, fig. 4 (J. L. Madeira, 2003), laid on the five towers that still stand in the north. The walls: 2.4-2.5 m thick, two faces of large squared blocks laid
 *     long and short in turn, a foot in two steps 0.9-1 m high (dug up on the south and west: Pimentel 2005, PDF pp. 131-138). Their height is Alarcão's opinion
 *     (Coimbra 2022, p. 235): some 8 m, the ground outside on the north taken at 95 m, so a walk at 103. He does not say in words that the 8 m start there; the gate's
 *     two passages one over the other, 2.8 and 2.3 m high (Pimentel, pp. 141-143), agree with it. That the towers were hardly higher: the figure's own view. look.state 'towers': only those five, as they still stand, with the pointed caps of about 1520: the palace of 'manueline' and the
 *     University after it leave them out.
 *   royalPalace: what stood INSIDE. 'emiral': nothing sure is known (Alarcão rejects Pimentel's restoration): low ranges round a yard, a guess.
 *     'first' (1131-1330): St Michael's chapel and a hall against the western wall, the rest of the yard open: Pimentel 2005, pp. 260-283, plan and
 *     view; Alarcão 2021, p. 163, doubts that so early a palace can be drawn at all. Pimentel has the north lived in in passing houses of timber: where
 *     they stood nobody knows. 'royal' (1330-): Afonso IV's stone ranges along the north and by the gate added to them. Heights a guess. 'manueline'
 *     (1507-1530s, M. Pires and M. de Castilho): the walls themselves rebuilt as house walls of 16 m with string courses and pointed caps, the
 *     great hall in the north: Pimentel's plan, north elevation and view. So the University of 1660 stood in it, with its own gate and chapel.
 * Frame: the middle of the gate, looking east; north is on the right (medievalVolumes).
 */
import { FL,FR,BR,BL,RING,MID,SOUTH,WALK,THICK,NORTH,REST,earlySouth,southBoxes,at2,GATE,RUNS,alcacovaPlan,gateTreads,type Round } from './alcacovaWalk.ts';
export { alcacovaPlan } from './alcacovaWalk.ts';

export const alcacova: Builder = (own, it, land, detail, year) => {
  if (it.look?.state === 'towers') { const c = within('alcacovaTowers', own, it, land); for (const t of NORTH) capped(c.kit, t, c.ground, detail, year); return; }
  const { kit, ground } = within('alcacova', own, it, land);
  const { rounds, squares } = alcacovaPlan(year);
  for (const [i, b] of squares.entries()) {
    // The west tower in trench F reuses older blocks in rather uneven masonry.
    kit.material = i === 0 ? 'wallRough' : 'stoneOld';
    towerBox(kit, b, under(ground, b), WALK + 0.8, detail);
  }
  if (detail === 2) { afar(kit, ground, WALK + 1.2, 'stoneOld', rounds); return; }
  for (const [a, b] of RUNS) {
    kit.material = 'stoneOld';
    const south = a === BL && b === FL;
    rampart(kit, a, b, THICK, () => WALK, ground, MID, detail, { teeth: south ? null : undefined, piece: 60 });
    if (south) southParapet(kit, squares, detail);
    plinth(kit, a, b, ground, detail);
  }
  for (const t of rounds) {
    kit.material = 'stoneOld';
    const { x, z, r } = t, foot = under(ground, [x - r, z - r, x + r, z + r]);
    // The stepped plinth carries the silhouette of the foot at middle distance.
    oldTower(kit, { ...t, foot, top: WALK + 0.9, batter: detail ? 0 : 0.4, slits: detail ? [] : [3.3], n: 12 }, detail);
    girdle(kit, t, ground, detail);
  }
  gateway(kit, ground, detail, WALK, false);
  kit.material = 'earth'; const y = Math.max(-0.4, ground(...MID)) + 0.03; kit.fan(RING.map((p) => { const [x, z] = at2(p, MID, 0.03); return v3(x, y, z); }), UP);
};

/** Leave the tower platforms clear. The south wall runs from BL to FL in increasing z. */
function southParapet(kit: MeshKit, squares: Box[], detail: Detail) {
  const towers = squares.length
    ? squares.map(([, z0, , z1]) => [z0, z1])
    : earlySouth.map(({ z, r }) => [z - r, z + r]);
  const point = (z: number) => at2(BL, FL, (z - BL[1]) / (FL[1] - BL[1]));
  const west = REST[1], east = REST[0];
  let from = west.z + west.r;
  // Sink each end slightly into the tower to meet its faceted side.
  for (const [to, next] of [...towers, [east.z - east.r, east.z]]) {
    const { f, half } = edge(kit, point(from - 0.2), point(to + 0.2), MID);
    parapet(f, -half, half, WALK, 0.7, detail);
    from = next;
  }
}

/** The foot of a wall in two steps, following the land. */
function plinth(kit: MeshKit, a: P2, b: P2, ground: Ground, detail: Detail) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (detail ? 40 : 4)));
  for (let i = 0; i < n; i++) {
    const { f, half } = edge(kit, at2(a, b, i / n), at2(a, b, (i + 1) / n), MID), g = [-half, 0, half].map((u) => { const p = f.at(u, 0, 0.3); return ground(p.x, p.z); }), y = Math.min(WALK - 1.5, (g[0] + g[1] + g[2]) / 3), foot = Math.min(...g) - 0.6;
    kit.material = 'stoneOld'; f.block(-half, half, foot, y + 0.95, 0, 0.15); if (!detail) f.block(-half, half, foot, y + 0.5, 0, 0.32);
  }
}
/** The same round a tower. */
function girdle(kit: MeshKit, t: Round, ground: Ground, detail: Detail) {
  const y = Math.min(WALK - 1.5, ground(t.x, t.z)), foot = under(ground, [t.x - t.r, t.z - t.r, t.x + t.r, t.z + t.r]), r = t.r + 0.42;
  kit.material = 'stoneOld'; turned(kit, t.x, t.z, detail ? [[r, foot], [r, y + 0.95], [t.r - 0.1, y + 0.95]] : [[r + 0.17, foot], [r + 0.17, y + 0.5], [r, y + 0.5], [r, y + 0.95], [t.r - 0.1, y + 0.95]], detail ? 6 : 12);
}

/** The enclosure from far off: a ring of wall with stumps of towers. */
function afar(kit: MeshKit, ground: Ground, top: number, wall: string, rounds: Round[], runs: [P2, P2][] = [[FL, FR], [FR, BR], [BR, BL], [BL, FL]], shut = false, gone: (t: Round) => boolean = () => false) {
  for (const [a, b] of runs) {
    const { f, half } = edge(kit, a, b, MID), foot = Math.min(0, ground(...a), ground(...b)) - 1, p = f.at(0, 0, -THICK);
    kit.material = wall; f.panel(-half, half, foot, top, 0); facade(kit, p.x, p.z, -f.out.x, -f.out.z).panel(-half, half, foot, top, 0);
    kit.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -THICK), f.at(-half, top, -THICK), UP);
    if (runs.length > 4 || shut) for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, foot, -2.6), f.at(s * half, top, -2.6), f.at(s * half, top, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  for (const t of rounds) { if (gone(t)) continue; kit.material = wall; const foot = under(ground, [t.x - t.r, t.z - t.r, t.x + t.r, t.z + t.r]); turned(kit, t.x, t.z, [[t.r, foot], [t.r, top + 0.8], [0, top + 0.81]], 5); }
  if (shut) return;
  const { f } = edge(kit, ...GATE, MID); kit.material = wall; const low = under(ground, [-6, -2, 6, 4]), q = f.at(0, 0, -4), g = facade(kit, q.x, q.z, -f.out.x, -f.out.z); for (const s of [-1, 1]) { f.block(s * 4.2 - 1.75, s * 4.2 + 1.75, low, top + 1.2, -4, 2.6); g.panel(s * 4.2 - 1.75, s * 4.2 + 1.75, low, top + 1.2, 0); }
  kit.material = 'dark'; f.panel(-1.5, 1.5, 0, 4.2, 0.1);
}

/**
 * One of the five round towers of the north as they stand now: plastered, a crown of merlons on corbels level with the eaves of the palace (110.5 m over the
 * sea), a pointed cap over it. The one by the corner pavilion ends below them, flat: cut down, it seems, when the pavilion was built. Heights off the
 * drawing of the north front of about 1950 and that of 2005 (images/gaps1).
 */
function capped(kit: MeshKit, t: Round, ground: Ground, detail: Detail, year: number) {
  const foot = under(ground, [t.x - t.r, t.z - t.r, t.x + t.r, t.z + t.r]), cut = t.z > -10 && year >= 1698, large = t.r > 2.6, top = cut ? 8.9 : 13.1, cone = large ? 4.7 : 3.6, n = 14, out = 0.22;
  kit.material = 'plaster';
  if (detail === 2) { turned(kit, t.x, t.z, [[t.r + 0.5, foot], [t.r, 2], [t.r + out, cut ? top : top + 0.8], ...(cut ? [[0, top + 0.02] as [number, number]] : [])], 7); if (!cut) { kit.material = 'tile'; turned(kit, t.x, t.z, [[t.r + out + 0.05, top + 0.8], [0, top + cone]], 7); } return; }
  oldTower(kit, { ...t, foot, top, batter: 0.8, out, cone: cut ? 0 : cone, teeth: !cut, roof: 'tile', slits: [], n }, detail);
  if (cut) { kit.material = 'stone'; turned(kit, t.x, t.z, [[t.r + out, top - 0.3], [t.r + out + 0.12, top - 0.3], [t.r + out + 0.12, top], [0, top + 0.05]], n); }
  kit.material = 'stone';
  for (const y of [4.3, 7.4]) if (y < top - 1.4) turned(kit, t.x, t.z, [[t.r - 0.05, y], [t.r + 0.14, y + 0.08], [t.r + 0.14, y + 0.28], [t.r - 0.05, y + 0.4]], Math.round(n * (detail ? 0.7 : 1)));
  if (!cut) turned(kit, t.x, t.z, [[0.12, top + cone], [0.3, top + cone + 0.55], [0, top + cone + 0.95]], 6);
  // its windows look out to the north: one, in the two large towers a pair
  for (const a of large ? [-0.5, 0.5] : [0]) for (const [y, h] of cut ? [[4.8, 1.7]] : large ? [[8.7, 2.3], [5.2, 1.5]] : [[8.7, 2.2]]) {
    const d = t.r * Math.cos(Math.PI / n), f = facade(kit, t.x + Math.cos(a) * d, t.z + Math.sin(a) * d, Math.cos(a), Math.sin(a));
    kit.material = 'stone'; f.block(-0.62, 0.62, y - 0.2, y + h + 0.2, 0, 0.12); kit.material = 'glass'; f.panel(-0.42, 0.42, y, y + h, 0.15);
  }
}

/** The gate: a passage under an arch between two towers with round fronts. */
function gateway(kit: MeshKit, ground: Ground, detail: Detail, walk: number, late: boolean) {
  const [a, b] = GATE, { f } = edge(kit, a, b, MID), z = (a[1] + b[1]) / 2, F = under(ground, [a[0], z - 3, b[0], z + 3]), top = walk + 1.4, tw = 1.75, open = 2.45, wall = late ? 'plaster' : 'stoneOld', n = detail ? 6 : 10;
  for (const s of [-1, 1]) {
    // u from the passage's middle: the tower stands across the wall's line
    const m = s * (open + tw), P = (u: number, d: number): P2 => { const p = f.at(m + u, 0, d); return [p.x, p.z]; }, c = P(0, 1.2);
    const line: P2[] = [P(tw, -4.6), ...Array.from({ length: n + 1 }, (_, i): P2 => P(Math.cos(Math.PI * i / n) * tw, 1.2 + Math.sin(Math.PI * i / n) * tw)), P(-tw, -4.6)];
    for (let i = 0; i < line.length; i++) {
      const { f: g, half } = edge(kit, line[i], line[(i + 1) % line.length], c);
      kit.material = wall; g.panel(-half, half, F, top, 0);
      if (half > 0.8) { parapet(g, -half, half, top, 0.6, detail); continue; }
      const y = top + 0.6 + (i % 2 ? 0.95 : 0); g.panel(-half, half, top, y, 0); kit.quad(g.at(-half, top, -0.4), g.at(half, top, -0.4), g.at(half, y, -0.4), g.at(-half, y, -0.4), g.out.clone().negate()); kit.quad(g.at(-half, y, 0), g.at(half, y, 0), g.at(half, y, -0.4), g.at(-half, y, -0.4), UP);
    }
    kit.material = 'paving'; kit.fan(line.map(([x, y]) => v3(x, top, y)), UP);
    if (late) { kit.material = 'tile'; turned(kit, ...c, [[tw - 0.3, top + 0.5], [tw * 0.7, top + 1.5], [0.08, top + 4.5]], n); }
  }
  // the wall over the passage, the arch in it
  const face = (d: number, s: number) => { const p = f.at(0, 0, d); return facade(kit, p.x, p.z, f.out.x * s, f.out.z * s); }, w = face(0.2, 1), y = walk + 0.7;
  for (const g of [w, face(-3.8, -1)]) {
    kit.material = wall;
    if (late) g.wall(-open-.1,open+.1,F,y,[hole(0,3,0,4.4,1.2)],10,
      g===w ? {depth:4,reveal:'stone'} : {});
    else g.wall(-open-.1,open+.1,F,y,[{u:0,half:1.5,y0:0,spring:2.1,rise:2.52}],10,
      g===w ? {depth:4,reveal:'stoneOld'} : {});
    if (late) { const o = hole(0, 3, 0, 4.4, 1.2); hood(g, o, 0.45, 0.2, detail, 'stone', true); } else horseshoe(g, 0, 1.5, 0, 2.1, detail, {back:null});
    kit.material = wall; parapet(g, -open, open, y, 0.6, detail);
  }
  kit.material = 'paving'; kit.quad(f.at(-open, y, 0.2), f.at(open, y, 0.2), f.at(open, y, -3.8), f.at(-open, y, -3.8), UP);
  if (late && detail < 2) { kit.material = 'white'; w.block(-0.9, 0.9, 6.2, 8.6, 0, 0.15); kit.material = 'gold'; w.fill(hole(0, 1, 6.6, 8.2), 0.17, 6); }
  if (late) flight(w, 0, 1.8, 0, ground, detail, { landing: 3.2 });
  else {
    kit.material = 'stoneOld';
    // Match the stair collision treads and bridge the inner lip of the earth court.
    for (const step of gateTreads) w.block(-step.w,step.w,-3.6,step.y,-.2,step.d-.2);
    w.block(-1.5,1.5,-3.6,0,-4.1,0);
    w.block(-1.5,1.5,-3.6,-.18,-4.55,-4.1);
  }
}

type Range = { a: P2; b: P2; /** from and to, as shares of the way from a to b */ t0: number; t1: number; deep: number; eaves: number; ridge: number; /** bottom, top, width, arch (0..1) */ rows?: readonly (readonly [number, number, number, number])[]; hip?: boolean };
/** A range along a side of the enclosure, its back against the wall, whole on all four sides. */
function range(kit: MeshKit, y0: number, ground: Ground, detail: Detail, wall: string, back: string, { a, b, t0, t1, deep, eaves, ridge, rows = [], hip = false }: Range) {
  const { f } = edge(kit, a, b, MID), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u0 = (t0 - 0.5) * L, u1 = (t1 - 0.5) * L, D0 = -2.3, D1 = D0 - deep, m = (D0 + D1) / 2, over = 0.4, slope = (ridge - eaves) / (deep / 2), low = eaves - over * slope, half = (u1 - u0) / 2;
  const at = (d: number, s: number) => { const p = f.at((u0 + u1) / 2, 0, d); return facade(kit, p.x, p.z, f.out.x * s, f.out.z * s); }, g = at(D1, -1), n = Math.max(1, Math.round(half * 2 / 4.6)), h0 = hip ? deep / 2 : 0;
  const foot = Math.min(y0 - 1, ...[u0, u1].flatMap((u) => [D0, D1].map((d) => { const p = f.at(u, 0, d); return ground(p.x, p.z) - 0.6; })));
  kit.material = wall; at(D0, 1).panel(-half, half, foot, eaves, 0);
  if (detail === 2) { g.panel(-half, half, foot, eaves, 0); kit.material = back; for (const [y, t] of rows) if (y0 + t < eaves - 0.3) g.panel(-half + 0.8, half - 0.8, y0 + y + (t - y) * 0.4, y0 + t, 0.05); }
  else pierced(g, -half, half, foot, eaves, rows.filter((r) => y0 + r[1] < eaves - 0.3).map(([y, t, w, rise]) => Array.from({ length: n }, (_, k) => hole(-half + (k + 0.5) * half * 2 / n, w, y0 + y, y0 + t, rise * w / 2))), detail, { trim: 'stone', back, w: 0.16 });
  kit.material = 'tile';
  for (const [d, s] of [[D0 + over, 1], [D1 - over, -1]] as const) { const out = f.out.clone().multiplyScalar(s); kit.quad(f.at(u0, low, d), f.at(u1, low, d), f.at(u1 - h0, ridge, m), f.at(u0 + h0, ridge, m), out.clone().add(UP)); if (detail < 2) kit.quad(f.at(u0, low, d), f.at(u1, low, d), f.at(u1, low - 0.14, d), f.at(u0, low - 0.14, d), out); }
  for (const [u, s] of [[u0, -1], [u1, 1]] as const) {
    const away = f.at(s, 0, 0).sub(f.at(0, 0, 0));
    if (hip) { kit.material = 'tile'; kit.tri(f.at(u, low, D0 + over), f.at(u, low, D1 - over), f.at(u - s * h0, ridge, m), away.clone().add(UP)); }
    kit.material = wall; kit.quad(f.at(u, foot, D0), f.at(u, foot, D1), f.at(u, eaves, D1), f.at(u, eaves, D0), away); if (!hip) kit.tri(f.at(u, eaves, D0), f.at(u, eaves, D1), f.at(u, ridge, m), away);
  }
}

/** What stands inside the walls. (A range's t0, t1 run to the right as seen from outside: along the front from FL to FR, the north from FR to BR, the back from BR to BL, the south from BL to FL.) */
export const royalPalace: Builder = (own, it, land, detail, year) => {
  const state = String(it.look?.state ?? 'royal'), { kit, ground } = within(state === 'manueline' ? 'royalPalaceNew' : 'royalPalace', own, it, land), y0 = Math.max(-0.5, ground(...MID));
  const put = (list: Omit<Range, 'rows'>[], rows: Range['rows'], wall: string, back = 'dark') => { for (const r of list) range(kit, y0, ground, detail, wall, back, { rows, ...r }); };
  if (state === 'emiral') {
    put([{ a: FR, b: BR, t0: 0.12, t1: 0.62, deep: 5.5, eaves: y0 + 3.6, ridge: y0 + 5.2 }, { a: BR, b: BL, t0: 0.3, t1: 0.86, deep: 5.5, eaves: y0 + 3.6, ridge: y0 + 5.2 }, { a: BL, b: FL, t0: 0.2, t1: 0.62, deep: 5, eaves: y0 + 3.2, ridge: y0 + 4.7 }], [[0.1, 2.3, 1.2, 1]], 'plaster');
    if (detail < 2) { kit.material = 'water'; flat(kit, [-6, -46, 6, -38], y0 + 0.12); kit.material = 'stoneOld'; for (const { f, half } of boxFaces(kit, -6.4, -46.4, 6.4, -37.6)) f.block(-half, half, y0 - 0.5, y0 + 0.35, -0.45, 0); for (const { f, half } of courtFaces(kit, [-5.95, -45.95, 5.95, -38.05])) f.panel(-half, half, y0, y0 + 0.35, 0); }
    return;
  }
  if (state === 'first') {
    chapelAndHall(kit, y0, ground, detail);
    put([{ a: FR, b: BR, t0: 0.12, t1: 0.3, deep: 5, eaves: y0 + 2.7, ridge: y0 + 4.5 }, { a: FR, b: BR, t0: 0.33, t1: 0.42, deep: 4.2, eaves: y0 + 2.4, ridge: y0 + 3.9 }, { a: FR, b: BR, t0: 0.47, t1: 0.66, deep: 5, eaves: y0 + 2.8, ridge: y0 + 4.6 }], [[0.1, 2, 1, 0]], 'timber'); return;
  }
  if (state === 'royal') {
    chapelAndHall(kit, y0, ground, detail);
    put([{ a: FR, b: BR, t0: 0.045, t1: 0.955, deep: 6, eaves: y0 + 8.4, ridge: y0 + 10.3 }, { a: BR, b: BL, t0: 0.045, t1: 0.2, deep: 6, eaves: y0 + 6.7, ridge: y0 + 8.7 }, { a: FL, b: FR, t0: 0.68, t1: 0.94, deep: 6, eaves: y0 + 7.8, ridge: y0 + 9.6 }, { a: FL, b: FR, t0: 0.08, t1: 0.46, deep: 6, eaves: y0 + 6.3, ridge: y0 + 8 }], [[0.6, 2.6, 0.9, 1], [4.4, 6.6, 1.3, 1]], 'plaster'); return;
  }
  // today's chapel (1522) and gate (1634) are volumes of their own: before them the walls close where they came to stand
  const newChapel = year >= 1522, newGate = year >= 1634, open = year >= 1540;
  rebuilt(kit, ground, detail, newChapel, newGate, open);
  const rows: Range['rows'] = [[1, 2.8, 1, 0], [5.6, 8.2, 1.2, 1]];
  put([{ a: FR, b: BR, t0: 0.04, t1: 0.96, deep: 12.5, eaves: 15, ridge: 20.5, hip: true }],
    open ? [] : [[1, 2.8, 1, 0], [7.6, 11.4, 1.6, 1]], 'white', 'glass');
  put([{ a: BR, b: BL, t0: 0.172, t1: newChapel ? CHAPEL : 0.95, deep: 10, eaves: 11.4, ridge: 15.4 },
    { a: FL, b: FR, t0: newGate ? DOORS[1] : 0.66, t1: 0.9, deep: 7, eaves: 11, ridge: 14 },
    { a: FL, b: FR, t0: 0.04, t1: newGate ? DOORS[0] : 0.46, deep: 7, eaves: 9, ridge: 12 }], rows, 'white', 'glass');
  if (!open) put([{ a: BL, b: FL, t0: newChapel ? 0.132 : 0.04, t1: 0.96, deep: 8, eaves: 8.6, ridge: 11.6 }], rows, 'white', 'glass');
  else earlyGallery(kit, ground, y0, detail);
};

// gaps1-456/457 for the foot of the stair, gaps1-462 for the elevation.
// The two flights run along the face of the hall, below the central door.
function earlyGallery(kit: MeshKit, ground: Ground, y: number, detail: Detail) {
  const { f } = edge(kit, FR, BR, MID), p = f.at(0, 0, -17.9);
  const g = facade(kit, p.x, p.z, -f.out.x, -f.out.z), deck = y + 3.65;
  kit.material = 'white';
  const holes = (u: number, h: number, w: number) => hole(u, w, h, h + 1.87, .64);
  const us = [-1, 1].flatMap(s => Array.from({ length: 5 }, (_, i) => s * (8.85 + i * 4.12))).sort((a, b) => a - b);
  const low = Math.min(y - 1, ground(p.x, p.z) - .7);
  if (detail === 2) { g.block(-27.2, 27.2, low, deck, -3.2, 0); return; }
  g.wall(-27.2, 27.2, low, deck, us.filter(u => Math.abs(u) > 10).map(u => holes(u, y, 2.85)), detail ? 4 : 9, { depth: 3.1, reveal: 'stoneOld' });
  g.wall(-27.2, 27.2, deck, deck + 3.87, us.map(u => holes(u, deck + .72, 3.12)), detail ? 4 : 9, { depth: 3.1, reveal: 'stone' });
  for (const s of [-1, 1]) g.block(s * 27.2 - .23, s * 27.2 + .23, low, deck + 3.9, -3.1, 0);
  kit.material = 'stone'; g.block(-27.5, 27.5, deck - .22, deck, -3.2, .22);
  g.block(-27.5, 27.5, deck + 3.87, deck + 4.19, -3.2, .2);
  kit.material = 'door'; g.panel(-1.32, 1.32, deck, deck + 3.13, .04);
  kit.material = 'stone'; g.surround(hole(0, 2.64, deck, deck + 3.13, 0), .3, .15, 5);
  g.block(-2.2, 2.2, low, deck, 0, 3.25);
  const n = detail ? 8 : 22;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const u = s * (2.2 + (i + .5) * 8 / n), h = deck - (deck - y) * i / n;
    g.block(u - 4 / n, u + 4 / n, low, h, 0, 3.2);
    g.block(u - 4 / n, u + 4 / n, h, h + .72, 2.85, 3.2);
  }
  const q = f.at(0, 0, -14.85), back = facade(kit, q.x, q.z, g.out.x, g.out.z);
  kit.material = 'glass';
  for (const u of us) {
    back.fill(holes(u, deck + 1.14, 1.24), .05, 5);
    if (u > 0) for (const x of [u - .61, u + .61]) back.fill(hole(x, .92, deck + 5.38, deck + 6.87, .43), .05, 5);
  }
}
/** Where St Michael's of 1522 begins on the way from BR to BL, and where the Porta Férrea of 1634 stands on that from FL to FR (the walls beside them run 0.3 m into them). */
const CHAPEL = 0.552, DOORS = [0.498, 0.63] as const;

/** The palace's own outer walls after 1507, where the alcazar's had stood. */
function rebuilt(kit: MeshKit, ground: Ground, detail: Detail, newChapel: boolean, newGate: boolean, open: boolean) {
  const walk = 14, runs = RUNS.map((r) => [...r] as [P2, P2]), gone = (t: Round) => NORTH.includes(t) || newChapel && t.x < -20 && t.z < -70 || open && t.x < -40;
  if (newChapel) runs[3] = [BR, at2(BR, BL, CHAPEL)]; if (newChapel) runs[4] = [at2(BL, FL, 0.13), FL]; if (newGate) { runs[0] = [FL, at2(FL, FR, DOORS[0])]; runs[1] = [at2(FL, FR, DOORS[1]), FR]; }
  if (open) {
    // The river side is already open on the sixteenth-century plans.
    const [a, b] = runs.pop()!, { f, half } = edge(kit, a, b, MID);
    const foot = Math.min(0, ground(...a), ground(...b), ...SOUTH.map(p => ground(...p))) - 1;
    const top = ground(...at2(a, b, .5)) + 1.04;
    kit.material = 'plaster'; f.block(-half, half, foot, top, -1.32, 0);
    const p = f.at(0, 0, -1.32);
    facade(kit, p.x, p.z, -f.out.x, -f.out.z).panel(-half, half, foot, top, 0);
    kit.material = 'stone'; f.block(-half, half, top, top + .17, -1.42, .12);
    for (const [x, z] of SOUTH) turned(kit, x + .87, z, [[1.94, foot], [1.94, top], [2.05, top], [2.05, top + .17], [0, top + .17]], detail ? 8 : 18);
  }
  const square = () => { if (!open) for (const b of southBoxes) { kit.material = 'plaster'; towerBox(kit, b, under(ground, b), walk + 1, detail, { roof: 3.6 }); } };
  if (detail === 2) { afar(kit, ground, walk + 1, 'plaster', [...NORTH, ...REST], runs, newGate, gone); square(); return; }
  for (const [i, [a, b]] of runs.entries()) {
    const { f, half } = edge(kit, a, b, MID), n = Math.max(1, Math.round(half * 2 / 6.6)), us = Array.from({ length: n }, (_, k) => -half + (k + 0.5) * half * 2 / n), foot = Math.min(0, ground(...a), ground(...at2(a, b, 0.5)), ground(...b)) - 1;
    const clear = (u: number) => { const p = f.at(u, 0, 0); return ![...NORTH, ...REST, ...SOUTH.map(([x, z]) => ({ x, z, r: 2.2 }))].some((t) => Math.hypot(t.x - p.x, t.z - p.z) < t.r + 1); }, rows: Hole[][] = [us.filter(clear).map((u) => hole(u, 1, 3.4, 5.2, 0)), us.filter(clear).map((u) => hole(u, 1.6, 7.4, 9.9))];
    if (open && i === 2) {
      // Three lights between each pair of towers, a second tier only
      // at the eastern end of the range (gaps1-455).
      rows[0] = []; rows[1] = [];
      for (let j = 0; j < 4; j++) for (const du of [-4.25, 0, 4.25]) {
        const u = -half + (j + .5) * half / 2 + du;
        rows[1].push(hole(u, 1.16, 8.9, 10.74, .41));
        if (!j) rows[0].push(hole(u, 1.02, 5.1, 6.65, .33));
      }
    }
    kit.material = 'plaster'; f.panel(-half, half, foot, walk, 0);
    // (painted on: the walls are looked at from below, across the valley)
    for (const r of rows) for (const o of r) { if (detail === 0) { kit.material = 'stone'; f.surround(o, 0.2, 0.08, 5); } kit.material = 'glass'; f.fill(o, 0.05, detail ? 2 : 5); }
    for (const y of [6.4, 11]) string(f, -half, half, y, detail, { m: 'stone' });
    if (i > 1) corbels(f, -half, half, walk - 0.25, detail, { step: 2.4, m: 'stone' });
    kit.material = 'stone'; parapet(f, -half, half, walk, 0.8, detail);
    kit.quad(f.at(-half, walk, 0), f.at(half, walk, 0), f.at(half, walk, -2.5), f.at(-half, walk, -2.5), UP);
    const p = f.at(0, 0, -2.5); kit.material = 'plaster'; facade(kit, p.x, p.z, -f.out.x, -f.out.z).panel(-half, half, foot, walk, 0);
    // (closed at its ends, where the chapel or the gate came to stand)
    for (const s of [-1, 1]) kit.quad(f.at(s * half, foot, 0), f.at(s * half, foot, -2.5), f.at(s * half, walk, -2.5), f.at(s * half, walk, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  // (the five round towers of the north still stand: they are a volume of their own, alcacova 'towers')
  for (const t of REST) { if (gone(t)) continue; kit.material = 'plaster'; oldTower(kit, { ...t, foot: under(ground, [t.x - t.r, t.z - t.r, t.x + t.r, t.z + t.r]), top: walk + 0.8, batter: 0.35, out: 0.25, cone: 4, roof: 'tile', slits: [6], n: detail ? 8 : 10 }, detail); }
  square();
  if (!newGate) gateway(kit, ground, detail, walk, true);
}

/** St Michael's chapel in the middle of the western wall, its gable to the yard, and the king's hall north of it on an upper floor. What is behind them, the round chapel of the altar, is a tower of the alcazar's wall. */
const CHAPEL_BOX: Box = [-12.7, -79.6, 4.3, -70.5], HALL: Box = [4.3, -79.9, 22.7, -70.3];
function chapelAndHall(kit: MeshKit, y0: number, ground: Ground, detail: Detail) {
  const low = (b: Box) => Math.min(y0, under(ground, b)) - 0.4, top = y0 + 7.4, wall = 'plaster', T = detail === 2;
  const foot = low(CHAPEL_BOX), stone = (f: ReturnType<typeof facade>, half: number, up: number, down: number) => { if (T) return; kit.material = 'stone'; for (const s of [-1, 1]) f.block(s < 0 ? -half : half - 0.6, s < 0 ? -half + 0.6 : half, down, up, 0, 0.15); };
  for (const [i, { f, half }] of boxFaces(kit, ...CHAPEL_BOX).entries()) {
    kit.material = wall;
    if (i === 2) { f.panel(-half, half, foot, top, 0); continue; }
    if (i === 0) {
      const door = hole(0, 1.9, y0, y0 + 2.7, 0.95); pierced(f, -half, half, foot, top, [[door]], detail, { trim: 'stone', back: 'door', w: 0.3 }); stone(f, half, top, foot); if (T) continue;
      hood(f, door, 0.55, 0.3, detail, 'stone', true); for (const s of [-1, 1]) twin(f, s * 5.4, 1, y0 + 2.9, y0 + 4.7, detail, 'glass');
      const n = detail ? 8 : 16, y = top + 0.4, disc = (r: number, out: number, m: string) => { kit.material = m; kit.fan(Array.from({ length: n }, (_, k) => f.at(Math.cos(k / n * Math.PI * 2) * r, y + Math.sin(k / n * Math.PI * 2) * r, out)), f.out); }; disc(1.25, 0.06, 'stone'); disc(0.85, 0.1, 'glass');
    } else pierced(f, -half, half, foot, top, i === 1 ? [] : [[-0.4, 0.4].map((k) => hole(k * half, 0.7, y0 + 3.4, y0 + 5.4))], detail, { trim: 'stone', back: 'glass', w: 0.16 });
  }
  tiled(kit, CHAPEL_BOX, top, y0 + 10.8, 'z', detail, { ends: ['gable', 'gable'], wall });
  if (!T) { kit.material = 'stone'; latin(kit, (CHAPEL_BOX[0] + CHAPEL_BOX[2]) / 2, CHAPEL_BOX[3] - 0.2, y0 + 10.8, 1, detail); }
  // the hall: storerooms below, a stair up from the yard to its door
  const up = y0 + 2.7, eaves = y0 + 6.7, down = low(HALL);
  for (const [i, { f, half }] of boxFaces(kit, ...HALL).entries()) {
    if (i === 3) continue;
    kit.material = wall; if (i === 2) { f.panel(-half, half, down, eaves, 0); continue; }
    const upper = (i ? [0] : [-0.12, 0.3, 0.72]).map((k) => hole(k * half, 1.1, up + 1, up + 2.6, 0.55)), door = hole(-half + 2.2, 1.3, up, up + 2.1, 0.65);
    pierced(f, -half, half, down, eaves, [i ? [] : [0.05, 0.6].map((k) => hole(k * half, 0.9, y0 + 0.3, y0 + 1.7, 0.45)), i ? upper : [door, ...upper]], detail, { trim: 'stone', back: 'dark', w: 0.16 }); stone(f, half, eaves - 0.2, down);
    if (i || T) continue;
    kit.material = 'door'; f.fill(door, 0.03, 6); kit.material = 'stoneOld'; const n = detail ? 4 : 13; for (let k = 0; k < n; k++) f.block(-half + 0.9, -half + 3.5, down, up - k * 2.7 / n, 0, 1.3 + k * 3.9 / n);
  }
  tiled(kit, HALL, eaves, y0 + 9.4, 'x', detail, { ends: ['gable', 'gable'], wall });
}
