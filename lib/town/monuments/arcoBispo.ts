import type { Builder } from '../build.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { facade, footOf, front, highOf, ledge, paved, portal, v3, walling, window, wing, type Box, type Detail, type Facade, type Skin } from './modernParts.ts';

/*
 * The bishops' covered bridge over the street by São João de Almedina and the end of their palace it left from. Photographs of the 1930s: images/alta/
 * c1910-1945-arco-do-bispo-clean-copy-alta-156.jpg (the arch from the south: 5.4 m between its piers, 5.4 m to its crown, one floor with a window and a tiled roof
 * over it, by the height of the people under it), c1930-1945-sao-joao-church-and-arco-do-bispo-alta-153.jpg (the palace's end past the church, two rows of windows), c1940-
 * museum-and-se-nova-over-the-roofs.jpg (that end is higher than the rest of the northern block). Plans: 1934-1936-plan-existing-and-to-be-demolished-alta-4.jpg and the plots of
 * 1942, alta-6: the palace's end stands beside the church, not behind it (dossiers/today/largo-doutor-jose-rodrigues, ticket 1048).
 * Heights off alta-46 with its camera worked out: the street under the bridge at 93.05 m, the crown 98.5, the sill 100.2, the eaves 103.3, level with the palace's, the ridge 105.4;
 * the palace's bare foot up to 93.5 m, its windows from 94.1 to 96.85 and from 98.1 to 101.1 m.
 */
type P2 = readonly [number, number];
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' };

/** Its front is the south side, seen up the street; the ends stand in the walls of the palace (left) and of the college (right). */
const bishopsArch: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, eaves = h - 2.1, foot = footOf(ground, [-X, -d, X, 0]), n = [14, 8, 4][detail], c = 0, o = { u: c, half: 2.7, y0: foot, spring: 3.6, rise: 1.85 }, split = 6.3, pane = window(7.1, 2.1, 0.62, { bars: [2, 4] });
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), arch = { ...o, u: s * c };
    kit.material = 'white'; f.wall(-X, X, foot, split, [arch], n, s > 0 ? { depth: d, reveal: 'plaster' } : {});
    front(f, -X, X, split, eaves, [pane], SKIN, detail, { n: 1, far: 4 });
    if (detail === 2) continue;
    // the ring of dressed stone on two stone jambs with their caps, a keystone
    kit.material = 'stone'; f.surround(arch, 0.5, 0.07, n);
    for (const k of [-1, 1]) f.block(arch.u + k * (o.half + 0.24) - 0.32, arch.u + k * (o.half + 0.24) + 0.32, o.spring - 0.28, o.spring + 0.02, 0, 0.17);
    f.block(arch.u - 0.17, arch.u + 0.17, o.spring + o.rise - 0.02, o.spring + o.rise + 0.62, 0, 0.13);
    kit.material = 'stone'; ledge(f, -X, X, eaves - 0.3, eaves, 0.2, detail);
  }
  // the roof between the two buildings
  const e = 0.45, z = -d / 2; kit.material = SKIN.roof;
  for (const [a, s] of [[e, 1], [-d - e, -1]]) kit.quad(v3(-X, eaves - 0.12, a), v3(X, eaves - 0.12, a), v3(X, h, z), v3(-X, h, z), v3(0, 1, s * 0.5));
  if (!detail) { kit.material = 'timber'; for (const [a, b] of [[e, 0], [-d - e, -d]]) kit.quad(v3(-X, eaves - 0.13, a), v3(X, eaves - 0.13, a), v3(X, eaves - 0.02, b), v3(-X, eaves - 0.02, b), v3(0, -1, 0)); }
  // where it does not meet a wall it is closed: the ends stand inside the neighbours
  kit.material = 'white'; for (const s of [-1, 1]) { kit.quad(v3(s * X, foot, 0), v3(s * X, foot, -d), v3(s * X, eaves, -d), v3(s * X, eaves, 0), v3(s, 0, 0)); kit.tri(v3(s * X, eaves - 0.12, e), v3(s * X, eaves - 0.12, -d - e), v3(s * X, h, z), v3(s, 0, 0)); }
};

/** The wall on the street, from the free corner by the church to the far end: it stands 7 degrees off the block, bends under the bridge. In metres of the block's front. */
export const STREET_WALL: readonly (readonly [number, number])[] = [[-30.4, 0], [-11.1, 2.14], [-4, 2.96], [3.5, 2.83], [11.1, 0.85]];
/**
 * The high end of the palace's northern block, and past it, since the church was built anew, a narrow arm along its nave: the free end stands 3 m behind the church's front.
 * Heights over 91 m: the dashed outline of the building pulled down, on SIPA's sheet of 1955 (images/gaps1, gaps1-217), has its eaves at 103.1 and its
 * ridge at 105.4 m; on the photograph of the 1930s (alta-46, 46 m from the church) the free end is 4.6 m broad, 12.1 m to the eaves, with one window in each row, and three in each on the
 * street before the bridge, 7.5 m apart. The arm's roof leans on the church (alta-193). GUESSED: the windows past the bridge, the yard's sides.
 */
const bishopsCorner: Builder = (kit, it, ground, detail, year) => {
  const [w, d] = it.size, X = w / 2, eaves = 12.1, rise = 2.3, e = 0.45, pane = { bars: [2, 5] as [number, number] }, rows = [window(3.1, 2.75, 0.75, pane), window(7.1, 3, 0.75, pane)];
  // The chancel of São João of 1684-1704 stands in its south-west: from then on there are two arms, one behind the chancel and one along the street.
  const chancel = year >= 1704, deep = chancel ? 9.9 : d, [A, S, B, R, D] = STREET_WALL, foot = footOf(ground, [chancel ? A[0] : -X, -d, X, 3]), E: P2 = [X, 0];
  const shared = { eaves, rise, skin: SKIN, foot, step: 4.4, cellar: false, far: 4 } as const;
  /** A wall seen from its right hand as one goes from a to b; with a cornice, a bare stone foot. */
  const side = (a: P2, b: P2, panes: typeof rows, n?: number, quoin = 0, [from, to] = [0, 0]) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = l / 2, f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l);
    front(f, from - h, h - to, foot, eaves, panes, SKIN, detail, { n, step: 7.6, cellar: false, far: 3 });
    if (from) front(f, -h, from - h, foot, eaves, [], SKIN, detail, { cellar: false }); if (to) front(f, h - to, h, foot, eaves, [], SKIN, detail, { cellar: false });
    if (detail === 2) return;
    kit.material = 'stone'; ledge(f, -h, h, eaves - 0.42, eaves, 0.25, detail); f.block(-h, h, foot, 2.5, 0, 0.08);
    if (quoin && !detail) f.block(quoin < 0 ? -h : h - 0.6, quoin < 0 ? 0.6 - h : h, foot, eaves - 0.42, 0, 0.06);
  };
  wing(kit, { ...shared, box: [-X, -deep, X, 0], hide: 'lf', roof: 'none', faces: { r: rows, b: [] } }, ground, detail);
  if (chancel) wing(kit, { ...shared, box: [X - 9.5, -d, X, 0], hide: 'f', faces: { r: rows, b: [], l: [] } }, ground, detail);
  if (chancel) { side([-X, -deep], S, []); side([A[0], -4.63], A, rows, 1, 1); side(A, B, rows, 3, -1, [1.4, 2.4]); }
  else { side([-X, -deep], [-X, -5.2], []); side([-X, -5.2], S, rows, 1, 1); side(S, B, rows, 1, -1); }
  side(B, R, []); side(R, D, rows, 1); side(D, E, []);
  // the roof of the block: its eaves follow the street, its ridge runs straight
  const y0 = eaves, y1 = eaves + rise, zr = (2.5 - deep) / 2, p = (x: number, z: number, y = y0) => v3(x, y, z), sw = p(-X - e, -deep - e), ne = p(X + e, -deep - e), s = p(-X - e, S[1] + e), b = p(B[0], B[1] + e), r = p(R[0], R[1] + e), n = p(X + e, D[1] + e), r1 = p(-X + 5.5, zr, y1), r2 = p(X - 5.5, zr, y1), up = v3(0, 1, 0), down = v3(0, -1, 0);
  kit.material = SKIN.roof;
  for (const [i, j, k] of [[sw, s, r1], [s, b, r1], [b, r2, r1], [b, r, r2], [r, n, r2], [n, ne, r2], [ne, sw, r1], [ne, r1, r2]]) kit.tri(i, j, k, up);
  if (!detail) { kit.material = SKIN.trim; for (const [i, j] of [[s, b], [b, r], [r, n], [n, ne]]) kit.tri(p(sw.x, sw.z, y0 - 0.02), p(i.x, i.z, y0 - 0.02), p(j.x, j.z, y0 - 0.02), down); }
  if (!chancel) return;
  // the arm by the church: one slope down to the street, hipped at its free end, running into the block's hip
  const hi = y0 + 1.5, a = p(A[0] - e, A[1] + e), c = p(A[0] - e, -4.63), h0 = p(A[0] + 1.8, -4.66, hi), h1 = p(-X, -4.97, hi), m = p(-X - e + 5.95 * 1.5 / rise, -4.97, hi), low = p(-X, -4.97);
  kit.material = SKIN.roof; kit.quad(a, s, h1, h0, up); kit.tri(a, h0, c, up); kit.tri(s, m, h1, up); kit.tri(low, m, h1, v3(0, 0, -1));
  kit.material = SKIN.wall; const top = p(A[0], -4.63); kit.quad(p(A[0], -4.63, foot), p(-X, -4.97, foot), low, top, v3(0, 0, -1)); kit.tri(top, low, h1, v3(0, 0, -1)); kit.tri(top, h1, h0, v3(0, 0, -1)); kit.tri(c, top, h0, v3(0, 0, -1));
  if (!detail) { kit.material = SKIN.trim; kit.quad(p(a.x, a.z, y0 - 0.02), p(s.x, s.z, y0 - 0.02), p(low.x, low.z, y0 - 0.02), p(c.x, c.z, y0 - 0.02), down); }
};

/** The twin windows of the 1890s: two lights with round heads under one stone frame, a pair of low barred windows below. Places and heights off Bonney's negative of 1940 (world-315), its camera worked out from the loggia. */
function twins(f: Facade, detail: Detail) {
  const { kit } = f, arc = detail ? 4 : 8;
  for (const [u, w] of [[-7.56, 0.56], [-3.78, 0.56], [0, 0.48], [3.78, 0.56], [7.56, 0.56]]) {
    const y = 5.6, spring = 7.55, lights = [-1, 1].map((s) => ({ u: u + s * (w + 0.06), half: w, y0: y, spring, rise: w }));
    kit.material = 'stone'; for (const o of lights) f.fill({ ...o, half: w + 0.2, y0: y - 0.18, rise: w + 0.2 }, 0.04, arc);
    f.block(u - 2 * w - 0.35, u + 2 * w + 0.35, y - 0.3, y - 0.16, 0, 0.16);
    for (const o of lights) {
      kit.material = 'glass'; f.fill(o, 0.07, arc); if (detail) continue;
      kit.material = 'white'; f.panel(o.u - 0.03, o.u + 0.03, y, spring + w * 0.96, 0.09); for (const k of [1, 2, 3]) f.panel(o.u - w, o.u + w, y + k * 0.44 - 0.025, y + k * 0.44 + 0.025, 0.09);
    }
    const b = 2 * w + 0.1; kit.material = 'stone'; f.panel(u - b - 0.16, u + b + 0.16, 2.4, 3.95, 0.04);
    for (const s of [-1, 1]) { const m = u + s * (b + 0.08) / 2, q = (b - 0.08) / 2; kit.material = 'glass'; f.panel(m - q, m + q, 2.56, 3.8, 0.07); if (detail) continue; kit.material = 'iron'; for (const i of [-1, 1]) f.panel(m + i * q / 3 - 0.025, m + i * q / 3 + 0.025, 2.56, 3.8, 0.09); for (const k of [1, 2]) f.panel(m - q, m + q, 2.56 + k * 0.413 - 0.02, 2.56 + k * 0.413 + 0.02, 0.095); }
  }
}

/**
 * The rest of that block: four ranges round a yard, and between them and the high end a second yard. By the plans of 1934-36 and 1939 (images/alta) the
 * first yard is some 12 by 16 m, the range to the slope 14 m deep, the others about 5, and the second yard lies open behind a wall along the street
 * (look.yard 'open'); a photograph of the works of the 1940s shows that wall and its gate (images/gaps1/c1935-1967-museum-north-east-block-gaps1-26.jpg). On the
 * survey of 1873-74 (the owner's mosaic, goullart-1873) a range closes it off instead, about 7 m deep (a pixel is 1.3 m, the fit 2 to 4 m), with a garden in the yard; on the
 * plan of 1960 (coimbra-46, alta-2) a new one, about 10 m deep, stands there again (look.range). Heights and windows as on the photographs
 * of the slope side and the elevation of it drawn in 1971 (Freitas 2015 II, fig. 368): the eaves level with the loggia's. Five twin windows with round heads,
 * and five low barred ones under them, were cut there in 1894-98 and gone with the works drawn in 1971. What looks into the yards is a guess.
 */
const bishopsNorth: Builder = (kit, it, ground, detail, year) => {
  const [w, d, h] = it.size, X = w / 2, T = detail === 2, open = it.look?.yard === 'open', deep = 34.1, e = 0.45, slope = 0.372, eaves = h - (6.9 + e) * slope, skin: Skin = { ...SKIN, roof: 'tile' }, foot = footOf(ground, [-X, -d, X, 0]), end = open ? deep : d, wide = Number(it.look?.range ?? 7);
  const twin = year >= 1895 && year < 1972 && !T, rows = [window(2.55, 1.25, 0.55), window(5.7, 2, 0.62)], inner = T ? [] : rows, yard: Box = [-X + 4.7, -29.4, X - 5.7, -13.8], second: Box = [open ? -X + 0.6 : -X + wide, -d, X, -deep], at = { skin, foot, step: 3.8, bands: [[4.25, 0.3, 0.12]] as const }, inX = (x: number) => x > yard[0] + 0.8 && x < yard[2] - 0.8, inZ = (z: number) => z > yard[1] + 0.8 && z < yard[3] - 0.8;
  const rise = (span: number) => (span / 2 + e) * slope;
  // (its front, plastered to the corners on every photograph, runs on to the corner of the loggia, as the postcard of the 1950s and the elevation of 1971 have it)
  const past = 0.8;
  wing(kit, { ...at, box: [-X, yard[3], X + past, 0], eaves, rise: 4, hide: 'l', faces: { f: twin ? [] : rows, b: inner, r: [] }, leave: (face, u) => face === 'b' && !inX(past / 2 - u) }, ground, detail);
  if (twin) twins(facade(kit, 1.65, 0, 0, 1), detail);
  wing(kit, { ...at, box: [-X, -deep, yard[0], yard[3] + 0.4], eaves, rise: rise(4.7), hide: 'lfbr', cellar: false }, ground, detail);
  wing(kit, { ...at, box: [yard[2], -deep, X, yard[3] + 0.4], eaves, rise: rise(5.7), hide: 'fbl', cellar: false, faces: { r: [] } }, ground, detail);
  // their walls to the yard end just inside the ranges across: further in they would stand behind a window of the outer wall
  { const half = (yard[3] - yard[1]) / 2 + 0.3, z = (yard[1] + yard[3]) / 2;
    for (const [x, s] of [[yard[0], 1], [yard[2], -1]] as const) { const f = facade(kit, x, z, s, 0); front(f, -half, half, foot, eaves, inner, skin, detail, { step: 3.8, cellar: false, land: ground, hide: (u) => !inZ(z - s * u) });
      if (!T) { kit.material = skin.trim; ledge(f, -half, half, 4.25, 4.55, 0.12, detail); ledge(f, -half, half, eaves - 0.42, eaves, 0.2475, detail); } } }
  wing(kit, { ...at, box: [-X, -deep, X, yard[1]], eaves, rise: rise(4.7), hide: 'l', quoins: open ? 0.8 : 0, cellar: false, faces: { f: inner, b: inner, r: [] }, leave: (face, u) => (face === 'f' ? !inX(u) : !open && -u < second[0] + 0.8) }, ground, detail);
  if (!open) {
    // the range between the second yard and the street; its ridge runs on into the wall of the high end
    wing(kit, { ...at, box: [-X, -d, -X + wide, -deep], eaves, rise: 0, roof: 'none', hide: 'lf', cellar: false, faces: { r: inner, b: [] } }, ground, detail);
    kit.material = skin.roof; steepRoof(kit, -X - e, -d, -X + wide + e, yard[1] + e, eaves, eaves + rise(wide), 'z', [0, wide / 2 + e]);
    kit.material = skin.wall; kit.tri(v3(-X - e, eaves, -d), v3(-X + wide + e, eaves, -d), v3(-X + wide / 2, eaves + rise(wide), -d), v3(0, 0, -1));
    if (!detail) { kit.material = skin.trim; kit.quad(v3(-X - e, eaves - 0.02, -d), v3(-X + wide + e, eaves - 0.02, -d), v3(-X + wide + e, eaves - 0.02, -deep), v3(-X - e, eaves - 0.02, -deep), v3(0, -1, 0)); }
  }
  // the whole side to the street in one
  const f = facade(kit, -X, -end / 2, -1, 0); front(f, -end / 2, end / 2, foot, eaves, rows, skin, detail, { step: 3.8, land: ground, far: 4 });
  if (!T) { kit.material = skin.trim; ledge(f, -end / 2, end / 2, 4.25, 4.55, 0.12, detail); ledge(f, -end / 2, end / 2, eaves - 0.42, eaves, 0.25, detail); if (!detail) if (open) f.block(-end / 2, -end / 2 + 0.8, foot, eaves - 0.4, 0, 0.06); }
  for (const box of [yard, second]) paved(kit, box, ground, box === second && it.look?.garden ? 'lawn' : 'paving', detail, { level: true, over: highOf(ground, box, 1.2) + 0.04 });
  // what closes the second yard past the palace's own range, by the church; then the wall along the street with its gate
  const top = highOf(ground, second, 1.2) + 3.2; walling(kit, [X - 0.2, -46.5], [X - 0.2, -d], 0.4, ground, 'white', detail, { top, cope: 'tileOld' });
  if (!open) return;
  const z = -deep - 5.4, g = facade(kit, -X, z, -1, 0), step = Math.max(0, ground(-X - 0.8, z));
  walling(kit, [-X + 0.3, -deep], [-X + 0.3, -d], 0.6, ground, 'white', detail, { top, cope: 'tileOld' });
  portal(g, { half: 1.1, top: step + 2.4, beam: step + 2.9, y0: step, gable: 'none', columns: 0, out: 0.2 }, 'stone', detail);
};

export const ARCH_KINDS: Record<string, Builder> = { bishopsArch, bishopsCorner, bishopsNorth };
