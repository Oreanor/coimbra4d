import type { Builder } from '../build.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { facade, footOf, front, highOf, ledge, paved, portal, v3, walling, window, wing, type Box, type Skin } from './modernParts.ts';

/*
 * The bishops' covered bridge over the street by São João de Almedina and the end of their palace it left from. Photographs of the 1930s: images/alta/
 * c1910-1945-arco-do-bispo-clean-copy-alta-156.jpg (the arch from the south: some 5.6 to 6.4 m between its piers, 5.2 m to its crown, one floor with a window and a tiled roof
 * over it, by the height of the people under it), c1930-1945-sao-joao-church-and-arco-do-bispo-alta-153.jpg (the palace's end past the church, two rows of windows), c1940-
 * museum-and-se-nova-over-the-roofs.jpg (that end is higher than the rest of the northern block). Plan: 1934-1936-plan-existing-and-to-be-demolished-alta-4.jpg.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tileOld' };

/** Its front is the south side, seen up the street; the ends stand in the walls of the palace (left) and of the college (right). */
const bishopsArch: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, eaves = h - 1.25, foot = footOf(ground, [-X, -d, X, 0]), n = [14, 8, 4][detail], c = 0.35, o = { u: c, half: 3.2, y0: foot, spring: 2.75, rise: 2.5 }, pane = window(6.2, 1.8, 0.55, { bars: [2, 4] });
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s), arch = { ...o, u: s * c };
    kit.material = 'white'; f.wall(-X, X, foot, 5.7, [arch], n, s > 0 ? { depth: d, reveal: 'plaster' } : {});
    front(f, -X, X, 5.7, eaves, [pane], SKIN, detail, { n: 1, far: 4 });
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

/** The high end of the palace's northern block. Its front looks to the street; on the south only the corner past the church is free. */
const bishopsCorner: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, box: Box = [-X, -d, X, 0], eaves = h - 2.9, low = window(1.3, 2, 0.55, { bars: [2, 3], head: 'ledge' }), high = window(6.2, 2.5, 0.55, { bars: [2, 4], head: 'ledge' }), rows = [low, high], free = 5.2;
  wing(kit, { box, eaves, rise: 2.9, skin: SKIN, hide: 'l', faces: { f: rows, r: rows, b: [] }, step: 4.4, cellar: false, far: 4 }, ground, detail);
  const f = facade(kit, -X, -d / 2, -1, 0), foot = footOf(ground, box); front(f, -d / 2, d / 2 - free, foot, eaves, [], SKIN, detail, { cellar: false }); front(f, d / 2 - free, d / 2, foot, eaves, rows, SKIN, detail, { n: 1, cellar: false });
  if (detail < 2) { kit.material = 'stone'; ledge(f, -d / 2, d / 2, eaves - 0.42, eaves, 0.25, detail); }
};

/**
 * The rest of that block: four ranges round a yard, and between them and the high end a second yard. By the plans of 1934-36 and 1939 (images/alta) the
 * first yard is some 12 by 16 m, the range to the slope 14 m deep, the others about 5, and the second yard lies open behind a wall along the street
 * (look.yard 'open'); a photograph of the works of the 1940s shows that wall and its gate (images/gaps1/c1935-1967-museum-north-east-block-gaps1-26.jpg). On the
 * survey of 1874 (images/coimbra/1873-1874-goullard-town-plan-upper-town-coimbra-46.png) a range about 10 m deep closes it off instead. Heights and windows as on the photographs
 * of the slope side; what looks into the yards is a guess.
 */
const bishopsNorth: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, X = w / 2, T = detail === 2, open = it.look?.yard === 'open', deep = 34.1, e = 0.45, slope = 0.372, eaves = h - (6.9 + e) * slope, skin: Skin = { ...SKIN, roof: 'tile' }, foot = footOf(ground, [-X, -d, X, 0]), end = open ? deep : d, wide = 10;
  const rows = [window(1.3, 1.25, 0.55), window(4.7, 1.9, 0.62)], inner = T ? [] : rows, yard: Box = [-X + 4.7, -29.4, X - 5.7, -13.8], second: Box = [open ? -X + 0.6 : -X + wide, -d, X, -deep], at = { skin, foot, step: 3.8, bands: [[3.6, 0.3, 0.12]] as const }, inX = (x: number) => x > yard[0] + 0.8 && x < yard[2] - 0.8, inZ = (z: number) => z > yard[1] + 0.8 && z < yard[3] - 0.8;
  const rise = (span: number) => (span / 2 + e) * slope;
  wing(kit, { ...at, box: [-X, yard[3], X, 0], eaves, rise: rise(13.8), hide: 'l', quoins: 0.8, faces: { f: rows, b: inner, r: [] }, leave: (face, u) => face === 'b' && !inX(-u) }, ground, detail);
  const mid = (yard[3] + 0.4 - deep) / 2;
  wing(kit, { ...at, box: [-X, -deep, yard[0], yard[3] + 0.4], eaves, rise: rise(4.7), hide: 'lfb', cellar: false, faces: { r: inner }, leave: (_, u) => !inZ(mid - u) }, ground, detail);
  wing(kit, { ...at, box: [yard[2], -deep, X, yard[3] + 0.4], eaves, rise: rise(5.7), hide: 'fb', cellar: false, faces: { l: inner, r: [] }, leave: (_, u) => !inZ(mid + u) }, ground, detail);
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
  if (!T) { kit.material = skin.trim; ledge(f, -end / 2, end / 2, 3.6, 3.9, 0.12, detail); ledge(f, -end / 2, end / 2, eaves - 0.42, eaves, 0.25, detail); if (!detail) for (const [a, b] of open ? [[end / 2 - 0.8, end / 2], [-end / 2, -end / 2 + 0.8]] : [[end / 2 - 0.8, end / 2]]) f.block(a, b, foot, eaves - 0.4, 0, 0.06); }
  for (const box of [yard, second]) paved(kit, box, ground, 'paving', detail, { level: true, over: highOf(ground, box, 1.2) + 0.04 });
  // what closes the second yard past the palace's own range, by the church; then the wall along the street with its gate
  const top = highOf(ground, second, 1.2) + 3.2; walling(kit, [X - 0.2, -46.5], [X - 0.2, -d], 0.4, ground, 'white', detail, { top, cope: 'tileOld' });
  if (!open) return;
  const z = -deep - 5.4, g = facade(kit, -X, z, -1, 0), step = Math.max(0, ground(-X - 0.8, z));
  walling(kit, [-X + 0.3, -deep], [-X + 0.3, -d], 0.6, ground, 'white', detail, { top, cope: 'tileOld' });
  portal(g, { half: 1.1, top: step + 2.4, beam: step + 2.9, y0: step, gable: 'none', columns: 0, out: 0.2 }, 'stone', detail);
};

export const ARCH_KINDS: Record<string, Builder> = { bishopsArch, bishopsCorner, bishopsNorth };
