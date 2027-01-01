import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { box, side } from './canoFronts.ts';
import type { House, P } from './city.ts';
import type { Look } from './houses.ts';
import { openGround } from './voltaFronts.ts';

// The school between Avenida de Conímbriga and Rua Luís António Verney and its neighbours, 2026 (ticket 541): openings and relief of the volumes in
// scripts/town/conimbriga541.mjs. Street View of August 2025, June and September 2026, sizes from the views, +-0.3 m.
// Dossier: dossiers/today/avenida-de-conimbriga/541
type Hole = ReturnType<Look['holes']>[number];
type Put = (finish: string, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => void;
/** One wall: `u` from its left corner, `d` out of it, heights absolute. */
type Wall = { l: number; id: number; floor: number; foot: number; top: number; detail: number; put: Put };
type Block = { holes?: (edge: number, storey: number, l: number) => Hole[]; skin?: (w: Wall) => void };

const row = (l: number, from: number, to: number, n: number, width: number, y0: number, y1: number, pane: Hole['pane'] = 'casement'): Hole[] => {
  const p = (to - from) / n; return Array.from({ length: n }, (_, i) => ({ u: from + p * (i + .5) - l / 2, half: width / 2, y0, y1, pane, own: true })); };
const slats = (w: Wall, finish: string, a: number, b: number, y0: number, y1: number) => { w.put(finish, a, b, y0, y1, 0, .05); if (!w.detail) for (let y = y0 + .1; y < y1 - .04; y += .14) w.put('dark', a + .04, b - .04, y, y + .02, .05, .055); };

/** Flush white walls, a grey band over them, pipes with box heads between three groups of windows. The avenue has one group, the sides three, the middle one of low lights. */
const grey: Block = {
  holes: (edge, i, l) => { const [y0, y1] = i ? [.7, 2.1] : [.75, 2.4], k = l / 22;
    if (!edge) return row(l, 6.1 * k, 12.9 * k, 4, 1.1, y0, y1);
    return [...row(l, .4 * k, 7 * k, 4, 1.03, y0, y1), ...row(l, 7.8 * k, 14.5 * k, 4, 1.3, y1 - .6, y1), ...row(l, 15.2 * k, 21.8 * k, 4, 1.03, y0, y1)]; },
  skin: (w) => { w.put('limeSmoke', 0, w.l, w.top - 1.4, w.top + .15, 0, .06);
    for (const u of [.3, 5.8, 13.2, w.l - .5]) { w.put('lead', u, u + .12, w.foot, w.top - 1.4, 0, .1); w.put('lead', u - .1, u + .22, w.top - 1.75, w.top - 1.4, 0, .16); }
    // the raised square in the middle of the roof
    if (!w.id) w.put('limeSmoke', w.l / 2 - 4.35, w.l / 2 + 4.35, w.top - .1, 29.72, -w.l / 2 - 5, -w.l / 2 + 4); },
};
/** Bays of wide windows under an orange edge, a grey canopy between the storeys. The side to the north-east is blind over the canopy. */
const orange = (floors: number): Block => ({
  holes: (edge, i, l) => edge === 0 && i > 0 ? [] : row(l, .3, l - .3, 6, 3.3, i ? .65 : .7, i ? 2.75 : 2.65),
  skin: (w) => { const r = 1.2;
    w.put('plasterOrange', -r, w.l + r, w.top - .62, w.top + .02, 0, r);
    if (floors > 1) w.put('limeSmoke', -.9, w.l + .9, w.floor + 2.8, w.floor + 3.45, 0, .9);
    if (w.detail < 2) for (let i = 0; i <= 6; i++) { const u = .3 + (w.l - .6) * i / 6; w.put('white', u - .12, u + .12, w.foot, w.top - .62, 0, .08); }
    // the square of skylights in the middle of the roof
    if (!w.id) { const c = w.l / 2, y = w.top + .75; w.put('limeSmoke', c - 2.6, c + 2.6, y - .2, y + .06, -c - 2.6, -c + 2.6);
      if (w.detail < 2) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) w.put('limeAsh', c - 2.4 + i * 1.22, c - 1.3 + i * 1.22, y + .06, y + .09, -c - 2.4 + j * 1.22, -c - 1.3 + j * 1.22); } },
});
/** The stand: a blank white wall to the street, over it a ribbon of glass under a heavy concrete edge on brackets; rows of seats go down behind. */
const stand: Block = {
  holes: (edge, _, l) => edge ? [] : row(l, .3, l - .3, 16, 1.25, 2.05, 2.72, 'plain'),
  skin: (w) => { if (w.id) return;
    w.put('limeSmoke', 0, w.l, 23.72, 24.9, .55, .95); w.put('limeSmoke', 0, w.l, 23.72, 23.9, 0, .55);
    for (let i = 0; i < 6; i++) { const u = .4 + (w.l - 1.1) * i / 5; w.put('limeSmoke', u, u + .3, 23.35, 23.72, 0, .9); }
    if (w.detail < 2) for (let k = 0; k < 12; k++) { const d = 5 + 1.15 * k, y = 23.9 - .214 * 1.15 * k; w.put('limeTan', .3, w.l - .3, y - .25, y + .12, -d - .45, -d); } },
};
const halls: Block = {
  holes: (edge, _, l) => { const door = (a: number, b: number): Hole => ({ u: (a + b) / 2 - l / 2, half: (b - a) / 2, y0: 0, y1: 1.75, pane: 'door', colour: 'iron', own: true });
    return edge === 0 ? row(l, 3.5, 5.1, 1, 1.5, 1.1, 2) : edge === 11 ? [...row(l, .3, 1.7, 1, 1.4, 1.45, 2.05), door(2.1, 3.7), ...row(l, 5.6, 7.3, 1, 1.6, .75, 1.75)]
      : edge === 6 ? [...row(l, .3, 2.2, 1, 1.8, 1.6, 2.2), door(3.5, 4.3), ...row(l, 3.5, 4.3, 1, .8, 1.95, 2.3), door(4.9, 6.4)] : []; },
  skin: (w) => {
    if (w.id === 0) { for (let i = 0; i < 4; i++) slats(w, 'doorGreen', 10.9 + 2.25 * i, 13 + 2.25 * i, w.foot + .6, w.foot + 2.4);
      w.put('iron', 3.45, 5.15, w.floor + 1.5, w.floor + 1.54, .03, .06); if (!w.detail) for (let u = 3.6; u < 5.1; u += .2) w.put('iron', u, u + .03, w.floor + 1.1, w.floor + 2, .03, .06); }
    if (w.id === 2) { for (let u = .1; u < w.l; u += 4.7) w.put('white', u, u + .4, w.foot, 24.6, 0, .1); w.put('white', 0, w.l, 23.25, 23.45, 0, .07); } },
};
const gatehouse: Block = {
  holes: (edge, _, l) => edge ? [] : row(l, 3.85, 4.55, 1, .7, .95, 1.85),
  skin: (w) => { w.put('limeHotel', -.05, w.l + .05, w.top - .23, w.top + .03, 0, .05); w.put('plasterOrange', 0, w.l, w.foot, w.foot + 1, 0, .04);
    if (w.detail) return; for (let u = .1; u < w.l; u += .2) w.put('plasterOrange', u, u + .08, w.foot, w.foot + 1, .04, .07);
    if (!w.id) for (let u = 3.95; u < 4.55; u += .13) w.put('iron', u, u + .025, w.floor + .95, w.floor + 1.85, .03, .05); },
};
/** The corner of the bus depot: a high white band and yellow shutters. */
const SHUTTERS: Record<number, readonly [number, number]> = { 1: [2.6, 8.2], 4: [1.5, 3.8], 5: [.5, 1.5], 6: [5, 7] };
const depot: Block = { skin: (w) => { w.put('white', -.1, w.l + .1, w.top - .8, w.top + .06, 0, .18); const s = SHUTTERS[w.id]; if (s) slats(w, 'limeHoney', s[0], s[1], w.floor + .6, w.floor + 1.65); } };
const kiosk: Block = { holes: (_, __, l) => l < 4 ? [] : row(l, .3, l - .3, 4, (l - .6) / 4 - .1, 1.95, 2.6, 'plain'), skin: (w) => w.put('limeSmoke', -.3, w.l + .3, w.top - .65, w.top + .05, 0, .3) };

const BLOCKS: Record<number, Block> = {
  1627199188: grey, 800315609: grey, 977492795: orange(2), 665583656: orange(2), 1263498189: orange(2), 1429543478: orange(2), 867697888: orange(1),
  1000106393: stand, 229899330: halls, 1254571252: gatehouse, 1660440227: depot, 182385476: kiosk, 300558118: {}, 664700691: {},
};
/** What stands out of the walls. The halls are built of parts, which have no front of their own: lib/town/houses.ts calls it for them. */
export function conimbriga541Relief(kit: MeshKit, h: House, detail: number) {
  const block = BLOCKS[h.seed], ring = h.outline, eaves = h.front?.profile?.eaves, { material } = kit;
  if (!block?.skin || !ring || h.front?.from !== 2026 || !eaves) return;
  ring.forEach((p, id) => { const { f, l } = side(kit, [p, ring[(id + 1) % ring.length]]);
    block.skin!({ l, id, floor: h.floor, foot: h.foot ?? h.floor, top: eaves, detail, put: (finish, u0, u1, y0, y1, d0, d1) => { kit.material = finish; box(f, u0 - l / 2, u1 - l / 2, y0, y1, d0, d1); } }); });
  // the arched light in the south gable of the hall, over the flat end
  if (block === halls && detail < 2) {
    const [x, z] = ring[3], k = Math.hypot(6.8, 12.8), [ux, uz] = [6.8 / k, 12.8 / k], at = (s: number, d: number): P => [x + ux * s - uz * d, z + uz * s + ux * d], { f, l } = side(kit, [at(29.2, 16), at(29.2, 0)]), c = 8.6 - l / 2;
    for (const [finish, r, out] of [['white', .95, .05], ['glass', .8, .08]] as const) { kit.material = finish; for (let i = 0; i < 8; i++) { const u = -r + r * i / 4, v = u + r / 4, m = (u + v) / 2; box(f, c + u, c + v, 24.5 - r + .95, 25 + Math.sqrt(r * r - m * m), 0, out); } }
  }
  kit.material = material;
}
export function conimbriga541Front(h: House, look: Look): Look {
  const block = BLOCKS[h.seed], ring = h.outline, eaves = h.front?.profile?.eaves;
  if (!block || !ring || h.front?.from !== 2026 || !eaves) return look;
  const paint: NonNullable<Look['front']> = (f, levels, top, detail) => { look.front?.(f, levels, top, detail); if (Math.abs(levels[0] - h.floor) < .4) conimbriga541Relief(f.kit, h, detail); };
  return { ...openGround(h, look, ring.map((_, i) => i)), holes: (s, i, l) => block.holes?.(s.edge ?? (s.first ? 0 : -1), i, l) ?? [], front: paint };
}

/** The covered ways between the pavilions: dark flat sheets on thin posts, nothing under them. Metres along the first side of the plan and to the left of it. */
const WAYS = { seed: 504659572, top: 24.3, parts: [[0, 25, -7.4, 0], [0, 25, 18.1, 25.5], [25, 31.9, -18, 35.7], [31.9, 35.3, -.1, 17.7], [35.3, 76, 6.9, 10.7], [76, 80.3, 3.8, 13.2]] } as const;
export const isCoveredWay = (h: House) => h.seed === WAYS.seed && h.front?.from === 2026 && !!h.outline;
export function coveredWay(kit: MeshKit, h: House) {
  const { f, l } = side(kit, [h.outline![0], h.outline![1]] as [P, P]), { top, parts } = WAYS, foot = (h.foot ?? h.floor) - .2;
  for (const [a, b, d0, d1] of parts) {
    const u = a - l / 2, v = b - l / 2;
    kit.material = 'slateDark'; box(f, u, v, top - .3, top, d0, d1);
    kit.material = 'limeSmoke';
    const [n, m] = [Math.max(1, Math.round((b - a) / 5)), Math.max(1, Math.round((d1 - d0) / 6))];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (i % n && j % m) continue; const x = u + .25 + (v - u - .5) * i / n, y = d0 + .25 + (d1 - d0 - .5) * j / m; box(f, x - .09, x + .09, foot, top - .3, y - .09, y + .09); }
  }
}
