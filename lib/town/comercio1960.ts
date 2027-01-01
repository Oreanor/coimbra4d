import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, HouseFront } from './city.ts';
import type { Look } from './houses.ts';

// Praça do Comércio in 1960, by the card Hilda 19 (delcampe-441546095) and a second print from the same window (228755429), about 1950. Both show the south half of the
// square. Most houses there have the bays, balconies and storeys they have today; what differs is told at each. Of the north half, №4133 … 1743 among them, no view of the time is known.
// Dossier: sites/coimbra-timeline/dossiers/year-1960/praca-do-comercio-houses.md.
type Seen = HouseFront & { storeys?: number };
const old = { from: 1960, whole: true, frame: 'white', wall: 'white' } as const;
const seen = new Map<number, Seen>([
  // the double house by Rua Adelino Veiga, №4948 and 5748: narrow strips of dark tiles between the stone frames below, a thick cornice over the shops, a long balcony on brackets, lugs under the sills above
  [1403263049, { ...old, bays: 3, up: 'wlw', ground: 'ddd', low: 'stone', roof: 'hip', bracketCourses: [2, 3, 4], belts: 'stone', pane: 'casement', shop: 'timberDark', profile: { eaves: 36.98, ridge: 39.86, fullDepth: true } }],
  [1312443669, { ...old, bays: 3, up: 'wlw', ground: 'dds', low: 'stone', roof: 'eaves', bracketCourses: [2, 3, 4], belts: 'stone', pane: 'casement', shop: 'timberDark', profile: { eaves: 37, ridge: 39.08, fullDepth: true } }],
  // №6952 and the corner house №5895 with its curved hoods (SHOPS and HOODED below); round-headed doors in stone
  [900171891, { ...old, bays: 2, up: 'lw', ground: 'ddd', entryHeads: 'aaa', glazedDoors: [2], low: 'stone', roof: 'eaves', pane: 'sash', band: 'stoneOld', shop: 'timberDark', profile: { eaves: 36.89, ridge: 39.1, fullDepth: true } }],
  [864388281, { ...old, bays: 2, up: 'lw', ground: 'dd', entryHeads: 'aa', low: 'stone', roof: 'hip', rowRise: [0.3, 0.3, 0.3, 0], panels: true, band: 'white', corners: 'stoneOld', setback: true, rows: ['ll', 'ww', 'ww', 'ww'], shop: 'timberDark', ledgeEaves: true, setbackDepth: 0.87,
    sides: { 3: { ground: 'd---', rows: ['----', '----', '----', '----'] } }, profile: { eaves: 36.1, ridge: 37.5 } }],
  // №2097: no attic behind the eaves yet, a lookout on the roof
  [547384466, { ...old, storeys: 4, bays: 5, up: 'wlw', wall: 'limeGrey', ground: 'ddddd', roof: 'eaves', band: 'stoneOld', pane: 'sash', shop: 'timberDark', profile: { eaves: 36.5, ridge: 39.6, fullDepth: true } }],
  [1940349638, { ...old, bays: 5, up: 'lwww', ground: 'ddddd', roof: 'eaves', band: 'stoneOld', pane: 'sash', shop: 'timberDark', profile: { eaves: 35.88, ridge: 39.2, fullDepth: true } }],
  // №4745: four narrow arched windows where there are two today
  [1625375914, { ...old, storeys: 4, bays: 4, up: 'wlw', ground: 'dddd', arches: true, rise: 0.3, roof: 'eaves', band: 'stoneOld', shop: 'timberDark', profile: { eaves: 35.6, ridge: 38 } }],
  // the east side, №6301, 5083, 5165 and 4567, as far as the terrace below Rua Ferreira Borges
  [1261539261, { ...old, bays: 2, up: 'wlswll', ground: 'dd', arches: true, rise: 0.25, roof: 'eaves', band: 'stoneOld', shop: 'timberDark', profile: { eaves: 41.68, ridge: 44.46, fullDepth: true } }],
  [991302618, { ...old, bays: 2, up: 'w', ground: 'dd', roof: 'eaves', band: 'stoneOld', atticBays: 2, shop: 'timberDark', profile: { eaves: 41.89, ridge: 45.06, fullDepth: true } }],
  [825587421, { ...old, bays: 2, up: 'wlwsl', ground: 'ss', arches: true, rise: 0.25, roof: 'eaves', band: 'stoneOld', dormer: true, shop: 'timberDark', profile: { eaves: 42.35, ridge: 45.07, fullDepth: true } }],
  [374360508, { ...old, bays: 4, ground: 'dddd', rows: ['wwww', 'wwww', 'wssw', 'wwww'], low: 'slate', roof: 'eaves', band: 'white', shop: 'timberDark', profile: { eaves: 37.35, ridge: 39.8 } }],
]);
export function comercio1960Plot(h: House): House {
  const it = seen.get(h.seed);
  if (!it || h.front) return h;
  const { storeys, ...front } = it;
  return { ...h, ...(storeys ? { floors: storeys } : {}), front };
}

/** Dark glazed tiles between the windows of the low storey over the shops: how many windows there are. */
const TILED = new Map([[1403263049, 3], [1312443669, 3], [374360508, 4]]);
/** The lookout on the roof of №2097: its corner on the card, metres from the forum, its sides, eaves and top. Its depth is a guess. */
const LOOKOUT = { seed: 547384466, at: [-329.2, 44.6], w: 3.2, d: 4.6, foot: 36.5, eaves: 40.7, top: 42.5 } as const;
/** The shop floors of the west side: strips of dark tiles `between` the stone frames of the doors, or only at the two ends of the house; a thick `cornice` over them. */
const SHOPS = new Map<number, { between: boolean; cornice?: boolean }>([[1403263049, { between: true, cornice: true }], [1312443669, { between: true, cornice: true }], [900171891, { between: false }], [864388281, { between: true }]]);
/** №5895: over the windows of three storeys a hood like a bracket laid on its side, its ends curling up and a point in the middle: metres from the middle of the window and over its head. */
const HOODED = 864388281, HOOD = [[-0.98, 0.3], [-0.82, 0.42], [-0.62, 0.36], [-0.42, 0.5], [-0.2, 0.74], [0, 0.88], [0.2, 0.74], [0.42, 0.5], [0.62, 0.36], [0.82, 0.42], [0.98, 0.3]] as const;
export function comercio1960(h: House, look: Look): Look {
  const bays = TILED.get(h.seed), tower = h.seed === LOOKOUT.seed, shop = SHOPS.get(h.seed);
  if (!bays && !tower && !shop) return look;
  const before = look.front, street = new Map<number, ReturnType<Look['holes']>>();
  return { ...look, ...(shop && { holes(s: Parameters<Look['holes']>[0], i: number, l: number) { const row = look.holes(s, i, l); if (s.face === 'front') street.set(i, row); return row; } }), ...(tower && { frontAfar: true as const }), front: (f, heights, top, detail, settled) => {
    if (detail < 2) before?.(f, heights, top, detail, settled);
    const { kit } = f;
    if (bays && detail < 2) {
      const pitch = h.w / bays, free = 0.68, [y0, y1] = [heights[1] + 0.1, heights[2] - 0.2];
      kit.material = 'slate';
      for (let i = 0; i <= bays; i++) { const u = -h.w / 2 + i * pitch, a = i ? u - pitch / 2 + free : u + 0.12, b = i < bays ? u + pitch / 2 - free : u - 0.12; if (b - a > 0.15) f.block(a, b, y0, y1, 0, 0.03); }
    }
    if (shop && detail < 2 && Math.abs(heights[0] - h.floor) < 1) { // not the attic, which is built by itself
      const doors = [...(street.get(0) ?? [])].sort((a, b) => a.u - b.u), frame = 0.3, y0 = 0.5 + heights[0], y1 = heights[1] - (shop.cornice ? 0.4 : 0.22), W = h.w / 2;
      const ends = doors.map((o) => [o.u - o.half - frame, o.u + o.half + frame]), gaps = doors.length ? [[-W + 0.06, ends[0][0]], ...(shop.between ? ends.slice(1).map((e, i) => [ends[i][1], e[0]]) : []), [ends.at(-1)![1], W - 0.06]] : [];
      kit.material = 'slate'; for (const [a, b] of gaps) if (b - a > 0.1) f.block(a, b, y0, y1, 0, 0.035);
      if (shop.cornice) { kit.material = 'stone'; for (const [a, b, out] of [[0.4, 0.3, 0.1], [0.3, 0.16, 0.22], [0.16, 0.02, 0.36]] as const) f.block(-W, W, heights[1] - a, heights[1] - b, 0, out); }
      if (h.seed === HOODED) for (const i of [1, 2, 3]) if (heights[i] !== undefined) for (const o of street.get(i) ?? []) {
        const top = heights[i] + o.y1 + (o.rise ?? 0), at = ([u, y]: readonly [number, number], dy: number, d: number) => f.at(o.u + u, top + y + dy, d), up = v3(0, 1, 0), down = v3(0, -1, 0);
        // the raised plaster between the arch of the window and its hood, down to the shoulders of the arch
        kit.material = 'stone';
        const arch = (u: number) => Math.abs(u) < o.half + 0.14 ? 0.14 - (o.rise ?? 0) * (1 - Math.sqrt(Math.max(0, 1 - (u / (o.half + 0.14)) ** 2))) : -0.3;
        for (let k = 0; k + 1 < HOOD.length; k++) { const [p, q] = [HOOD[k], HOOD[k + 1]]; if (p[0] < -0.9 || q[0] > 0.9) continue; kit.quad(at([p[0], arch(p[0])], 0, 0.1), at([q[0], arch(q[0])], 0, 0.1), at(q, 0.02, 0.1), at(p, 0.02, 0.1), f.out); }
        kit.material = 'stoneOld';
        for (let k = 0; k + 1 < HOOD.length; k++) {
          const [p, q] = [HOOD[k], HOOD[k + 1]];
          kit.quad(at(p, 0, 0.3), at(q, 0, 0.3), at(q, 0.22, 0.34), at(p, 0.22, 0.34), f.out); kit.quad(at(p, 0.22, 0), at(q, 0.22, 0), at(q, 0.22, 0.34), at(p, 0.22, 0.34), up); kit.quad(at(p, 0, 0), at(q, 0, 0), at(q, 0, 0.3), at(p, 0, 0.3), down);
        }
        for (const [p, s] of [[HOOD[0], -1], [HOOD[HOOD.length - 1], 1]] as const) kit.quad(at(p, 0, 0), at(p, 0, 0.3), at(p, 0.22, 0.34), at(p, 0.22, 0), v3(-f.out.z * -s, 0, f.out.x * -s));
      }
    }
    if (!tower) return;
    const { at: [x, z], w, d, foot, eaves, top: peak } = LOOKOUT, t = h.turn * Math.PI / 180, out: [number, number] = [Math.sin(t), -Math.cos(t)], along: [number, number] = [-out[1], out[0]];
    const p = (u: number, v: number, y: number) => v3(x + along[0] * u + out[0] * v, y, z + along[1] * u + out[1] * v);
    // u along the street, v out to it
    for (const [n, half, reach, lights] of [[out, d / 2, w / 2, 3], [[-out[0], -out[1]], d / 2, w / 2, 3], [along, w / 2, d / 2, 2], [[-along[0], -along[1]], w / 2, d / 2, 2]] as [[number, number], number, number, number][]) {
      const wall = facade(kit, x + n[0] * reach, z + n[1] * reach, n[0], n[1]);
      kit.material = 'limeGrey'; wall.panel(-half, half, foot, eaves, 0);
      for (let i = 0; i < (detail < 2 ? lights : 0); i++) {
        const u = (i + 0.5) * 2 * half / lights - half, a = Math.min(0.48, half / lights - 0.14);
        kit.material = 'white'; wall.panel(u - a - 0.07, u + a + 0.07, eaves - 1.77, eaves - 0.33, 0.02);
        kit.material = 'glass'; wall.panel(u - a, u + a, eaves - 1.7, eaves - 0.4, 0.04);
        if (detail) continue;
        kit.material = 'white'; for (const k of [-1, 1]) wall.panel(u + k * a / 3 - 0.02, u + k * a / 3 + 0.02, eaves - 1.7, eaves - 0.4, 0.06);
        for (let k = 1; k < 4; k++) wall.panel(u - a, u + a, eaves - 1.7 + k * 0.325 - 0.02, eaves - 1.7 + k * 0.325 + 0.02, 0.06);
      }
    }
    // a wide tiled cap with a finial
    const a = d / 2 + 0.6, b = w / 2 + 0.6, c = [p(-a, b, eaves - 0.12), p(a, b, eaves - 0.12), p(a, -b, eaves - 0.12), p(-a, -b, eaves - 0.12)], ends = [p(-(a - b) * 0.4, 0, peak), p((a - b) * 0.4, 0, peak)], up = v3(0, 1, 0);
    kit.material = 'tile';
    kit.quad(c[0], c[1], ends[1], ends[0], up); kit.quad(c[2], c[3], ends[0], ends[1], up); kit.tri(c[1], c[2], ends[1], up); kit.tri(c[3], c[0], ends[0], up);
    kit.material = 'timber'; kit.quad(c[0], c[1], c[2], c[3], v3(0, -1, 0));
    if (detail < 2) { kit.material = 'stone'; kit.box(x, z, peak - 0.1, peak + 0.7, 0.09, 0.09); }
  } };
}
