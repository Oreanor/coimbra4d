import { dress, type Front } from './castro479.ts';
import type { House } from './city.ts';
import { w } from './flores483.ts';
import type { Look } from './houses.ts';
import { laid, measured, raise, settled } from './seVelha1960.ts';

// The square of the Old Cathedral today. The fronts are those of the town's inventory of December 2006 (seVelha1960.ts), their paints and the lane wall of no 33 those of
// Street View: June 2026 (nos 16–24), January 2022 (nos 27–33) and a visitor's sphere of about 2020 (nos 1–12, 33). Roofs stay as the laser survey has them.
// Dossier: sites/coimbra-timeline/dossiers/today/largo-da-se-velha.md. Nos 13–14 and 16–20 are in storeys476.ts and largoSe180.ts.
const FIVE = 2098528241, FOUR = 215731754, PAIR = 2036896486, SEVEN = 1091680824, MATERNITY = 1094881539, CHAPTER = 913364332, LANE = 1114621251, TALL = 897522796, YELLOW = 35725084, LOW = 1461287261;

export function seVelha2026Plot(h: House): House {
  // nos 16-20: their pavement lies lower than the square (velhaTerrace.ts), the land was baked at the square's height
  if (h.seed === SEVEN && Array.isArray(h.land?.[0]) && h.land[0].length === 13 && h.land[1] === 2.8) return settled({ ...h, land: [h.land[0], [0.25, 4], ...h.land.slice(2)] }, 2026);
  if (h.seed === FIVE && h.floor > 59.5 || h.seed === PAIR && h.foot > 61 || h.seed === FOUR && h.foot > 60) return settled(h, 2026);
  // the same parapet and storeys as in 1960, now white
  if (h.seed !== MATERNITY || !h.lidar || h.front || h.outline?.length !== 9) return h;
  const profile = measured(h, true);
  if (!profile) return h;
  const low = raise(h, 66.9), land = low.land?.length === 9 ? { land: low.land.map((v, i) => i === 6 ? [-0.66, -0.66, -0.66, -0.4] : i === 7 ? [0, 0, 0, 0, 0] : v) } : {}; // the landing of no 21 and the terrace
  return { ...low, ...land, lidar: undefined, front: { from: 2026, whole: true, wall: 'white', frame: 'white', profile } };
}

// the door of no 21 stands on its own landing, lower than the floor behind the main door
type Row = NonNullable<NonNullable<Front['rows'][number]>[number]>;
const lowered = (row: Row): Row => row.map((o, i) => i ? o : { ...o, y0: -0.62 });
const today: Record<number, (front: Front, h: House) => Front> = {
  [FIVE]: (front) => front,
  // the body on the square is one of four under their own roofs
  [FOUR]: (front) => ({ ...front, parts: 'front', look: { ...front.look, wall: 'white' } }),
  // the short wall by no 20 is cream, the rest white
  [MATERNITY]: (old) => { const front = { ...old, rows: { ...old.rows, 6: [lowered(old.rows[6]![0]!), ...old.rows[6]!.slice(1)] } }; return { ...front, look: { ...front.look, wall: 'white', band: 'limeCream' }, draw: (on) => {
    front.draw!(on);
    const { kit, side, levels, detail } = on; if (detail > 1 || levels.length < 3) return;
    const f = side(6), tops = [levels[1] - 0.22, levels[2] - 0.22, levels[2] + 3.68], open = front.rows[6]!.map((row) => row!.map((o) => [o.u - o.half - 0.24, o.u + o.half + 0.24, o.y0 - 0.3, o.y1 + 0.28]));
    kit.material = 'limeButter';
    for (let i = 0; i < 3; i++) {
      const low = i ? levels[i] : levels[0] - 1.2; let from = 0;
      for (const [a, b, y0, y1] of open[i]) { f.panel(from, a, low, tops[i], 0.012); f.panel(a, b, low, levels[i] + y0, 0.012); f.panel(a, b, levels[i] + y1, tops[i], 0.012); from = b; }
      f.panel(from, f.l, low, tops[i], 0.012);
    }
  } }; },
  // the storeys of the photographs of the 1970s (seVelha1960.ts); the heads of the arches at 66.8 m are the same on the panorama of June 2026: white now, the rails dark red
  [SEVEN]: (front) => ({ ...front, look: { ...front.look, wall: 'white', band: 'stone', railFinish: 'oxblood' } }),
  [CHAPTER]: (front) => front,
  [LANE]: (front) => ({ ...front, look: { ...front.look, wall: 'white' } }),
  // the frames of the top storey are dark red timber, those below stone
  [TALL]: (front) => ({ ...front, look: { ...front.look, wall: 'white' }, draw: (on) => {
    front.draw!(on);
    const { kit, side, levels, detail } = on; if (detail > 1 || levels.length < 4) return;
    const f = side(0); kit.material = 'doorMaroon';
    for (const { u, half, y0, y1 } of front.rows[0]![3]!) { for (const s of [-1, 1]) f.block(u + s * (half + 0.075) - 0.08, u + s * (half + 0.075) + 0.08, levels[3] + y0, levels[3] + y1 + 0.15, 0, 0.11); f.block(u - half, u + half, levels[3] + y1, levels[3] + y1 + 0.15, 0, 0.11); }
  } }),
  // down the lane: five doors under the floor of the square, two rows of windows over them, a long balcony at the top
  [YELLOW]: (front, h) => {
    const five = [1.5, 3.9, 6.3, 8.7, 11.1], l = 12.64;
    return { ...front, look: { ...front.look, wall: 'limeButter' }, rows: { ...front.rows, 2: [
      five.map((u) => w(u, 0.45, 1.1, 2.75, { grid: [2, 3], rise: 0.2 })),
      five.map((u) => w(u, 0.45, 0.8, 2.4, { grid: [2, 3], rise: 0.2 })),
      five.map((u, i) => w(u, 0.45, 0.05, 2.1, { grid: [2, 3], rise: 0.2, sill: false, ...(i ? {} : { balcony: 'iron', rail: [0.1 - l / 2, l - 0.1 - l / 2] as const }) })),
    ] }, draw: (on) => {
      front.draw!(on);
      // the doors stand right under the windows of the storey above, so they are laid on the wall: leaves in stone frames down to the street
      const { kit, side, levels, detail } = on; if (detail > 1) return;
      const f = side(2), top = levels[0] + 0.1;
      for (const u of five) {
        kit.material = 'limeOld'; for (const s of [-1, 1]) f.block(u + s * 0.66 - 0.11, u + s * 0.66 + 0.11, h.foot, top + 0.22, 0, 0.07); f.block(u - 0.55, u + 0.55, top, top + 0.22, 0, 0.07);
        kit.material = 'timberDark'; f.panel(u - 0.55, u + 0.55, h.foot, top, 0.02);
        if (!detail) f.block(u - 0.03, u + 0.03, h.foot, top, 0.02, 0.05);
      }
    } };
  },
  // blinds and frames of dark red behind the long balcony
  [LOW]: (front) => ({ ...front, parts: 'front', look: { ...front.look, wall: 'white' }, rows: { 0: front.rows[0]!.map((row, i) => i ? row!.map((o) => ({ ...o, frame: 'doorMaroon' })) : row) } }),
};
export const seVelha2026Seeds = Object.keys(today).map(Number);

export function seVelha2026(h: House, look: Look): Look {
  const set = laid.get(h.seed), now = today[h.seed];
  if (!set || !now || !h.outline) return look;
  const front = now(set(h, true), h), dressed = dress(h, look, { ...front, look: { ...front.look, roof: look.roof } });
  if (h.seed === MATERNITY) return { ...dressed, roof: { ...look.roof, over: 0 } };
  return dressed;
}
