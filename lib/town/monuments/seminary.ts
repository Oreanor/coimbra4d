import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { upright } from '../glazing.ts';
import { belfry, crossOn, facade, finial, footOf, front, ledge, pilaster, portal, rail, ring, round, shaped, steps, window, type Box, type Row, type Skin } from './modernParts.ts';

/**
 * The Seminary on its hill, 1748-65. Its front off a postcard of about 1905 (Godinho de Mattos; no. 542 of the owner's album), set square by
 * today's outline of 57.7 m; the same in O Occidente of 1889 and on Alvao's plate (sites/coimbra-timeline/images). Heights to about half a metre.
 *   KNOWN: a long front of two floors and an attic, cut by flat piers; two bell towers over it, 15.4 m from its middle, a clock under each; in the
 *   middle a gable on a great arch over the door, a balcony, the arms. Behind it the church's many-sided roof with a lantern and a ball.
 *   GUESSED: how deep the church stands, its walls in the court; the wings' windows to the back.
 */
const SKIN: Skin = { wall: 'white', trim: 'stone', roof: 'tile' }, EAVES = 15.6, CORNICE = 12.3, STRING = 6.6;
const LOW: Row = window(2.1, 2.1, 0.58, { head: 'ledge', frame: 0.2, bars: [2, 3] }), MAIN: Row = window(7.9, 2.2, 0.58, { head: 'ledge', frame: 0.2, bars: [2, 3] }), ATTIC: Row = window(12.95, 1.5, 0.52, { frame: 0.12, bars: [2, 2] });
/** bays of three: the middle one of the first floor is taller, arched, with a balcony */
const THREE: Row[] = [LOW, { ...MAIN, only: (i) => i !== 1 }, { y: 7.1, t: 10.05, w: 0.68, rise: 0.4, frame: 0.24, bars: [2, 4], only: (i) => i === 1 }, ATTIC];
/** the towers: how far from the middle, half a side */ const TOWER = 15.45, HALF = 2.3;

/** seminary: the wings round their court and the front, but for its middle; nothing in `look`. */
export const seminary: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, W = w / 2, deep = 13.8, box: Box = [-W, -d, W, 0], rows = [LOW, MAIN, ATTIC], foot = footOf(ground, box), near = detail === 0;
  // (its roof ends at the front's own face, or it would come out through the towers and the gable)
  ring(kit, { box: [-W, -d, W, -0.5], court: [-W + deep, -d + deep, W - deep, -deep], eaves: EAVES, rise: 3, skin: SKIN, step: 3.4, rows, inner: detail === 2 ? [] : rows, hide: 'f', well: false, arcades: [], bands: [[STRING - 0.1, 0.2, 0.1], [CORNICE - 0.35, 0.4, 0.35]], quoins: 1.1, far: 3 }, ground, detail);
  const f = facade(kit, 0, 0, 0, 1);
  kit.material = 'white'; f.panel(-4.4, 4.4, foot, EAVES, -0.45); // behind the church's front, which is an entry of its own
  for (const s of [-1, 1]) {
    const part = (a: number, b: number, r: readonly Row[], n = 1) => front(f, Math.min(s * a, s * b), Math.max(s * a, s * b), foot, EAVES, r, SKIN, detail, { n, land: ground, cellar: false, far: 1 });
    part(4.3, 13.2, THREE, 3); part(13.2, 17.7, [LOW, MAIN]); part(17.7, 18.65, []); part(18.65, 27.45, THREE, 3); part(27.45, W, []);
    kit.material = 'white'; f.block(s > 0 ? W - 0.6 : -W, s > 0 ? W : -W + 0.6, foot, EAVES, -0.5, 0);
    const x = s * TOWER;
    belfry(kit, x, -HALF, HALF, CORNICE - 0.3, 13.4, 19, 'flat', 0, SKIN, detail);
    // the stage over the bells and the bent spire
    kit.material = 'stone'; const r = Math.SQRT2;
    turned(kit, x, -HALF, detail === 2 ? [[1.7 * r, 19], [0.7 * r, 22.6], [0, 23.2]] : [[1.95 * r, 19], [1.75 * r, 19.7], [1.4 * r, 19.75], [1.4 * r, 20.1], [1.1 * r, 20.4], [0.8 * r, 21.4], [0.7 * r, 22.3], [0.92 * r, 22.45], [0.92 * r, 22.65], [0.3 * r, 23], [0, 23.3]], 4, Math.PI / 4);
    if (detail === 2) continue;
    if (near) { const spire = facade(kit, x, -HALF, 0, 1); kit.material = 'iron'; crossOn(spire, 0, 23.2, 1.9, 0, 1); }
    // what binds the front: foot, string, cornice, eaves; the cornice bends over the clocks
    const band = (a: number, b: number, y0: number, y1: number, out: number) => { kit.material = 'stone'; ledge(f, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, out, detail); };
    band(4.3, W, STRING - 0.1, STRING + 0.1, 0.1); band(4.3, TOWER - 1.35, CORNICE - 0.35, CORNICE + 0.05, 0.4); band(TOWER + 1.35, W, CORNICE - 0.35, CORNICE + 0.05, 0.4); band(4.8, TOWER - HALF, EAVES - 0.35, EAVES, 0.3); band(TOWER + HALF, W, EAVES - 0.35, EAVES, 0.3);
    kit.material = 'stoneOld'; f.block(Math.min(s * 4.3, s * W), Math.max(s * 4.3, s * W), foot, 0.95, 0, 0.09);
    kit.material = 'stone';
    for (const u of [TOWER - 1.85, TOWER + 1.85, W - 0.65]) { pilaster(f, s * u, 0.5, 0, CORNICE - 0.35, 0.16, detail); }
    pilaster(f, s * (W - 0.65), 0.55, CORNICE + 0.05, EAVES - 0.35, 0.14, detail);
    finial(kit, s * (W - 0.6), -0.6, EAVES, 2.6, detail, true);
    f.surround({ u: x, half: 1.05, y0: CORNICE - 0.6, spring: CORNICE - 0.6, rise: 1.05 }, 0.32, 0.4, near ? 8 : 4);
    const disc = (radius: number, out: number, matter: string) => { kit.material = matter; const m = near ? 20 : 8; kit.fan(Array.from({ length: m }, (_, i) => f.at(x + Math.cos(i / m * Math.PI * 2) * radius, 11.35 + Math.sin(i / m * Math.PI * 2) * radius, out)), f.out); };
    disc(1.1, 0.2, 'stone'); disc(0.9, 0.23, 'white');
    if (near) {
      disc(0.3, 0.25, 'dark'); kit.material = 'dark'; f.panel(x - 0.03, x + 0.03, 11.35, 12.05, 0.26); f.panel(x, x + 0.5, 11.32, 11.38, 0.26);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; f.panel(x + Math.sin(a) * 0.78 - 0.04, x + Math.sin(a) * 0.78 + 0.04, 11.35 + Math.cos(a) * 0.78 - 0.07, 11.35 + Math.cos(a) * 0.78 + 0.07, 0.25); }
      rail(f, x - 0.95, x + 0.95, 13.9, 0.8, 0.02, 'stone', detail);
      for (const u of [8.75, 23.05]) { kit.material = 'stone'; f.block(s * u - 1.05, s * u + 1.05, 6.8, 7.05, 0, 0.55); rail(f, s * u - 0.95, s * u + 0.95, 7.05, 0.85, 0.42, 'stone', detail); }
    }
    // small round gables: over the tall windows, and over the attic's, through the eaves
    kit.material = 'stone'; const m = near ? 4 : 2;
    for (const u of [8.75, 23.05]) shaped(f, s * u, round(1.15, 10.95, 0.5, m), 0, 0.25);
    for (const u of [5.78, 8.75, 11.72, 20.12, 23.05, 25.98]) shaped(f, s * u, round(0.95, EAVES - 0.1, 0.45, m), -0.9, 0.34);
  }
};

/** seminaryChurch: the middle of the front and the church behind it, in the same frame; nothing in `look`. */
export const seminaryChurch: Builder = (kit, _it, ground, detail) => {
  const f = facade(kit, 0, 0, 0, 1), near = detail === 0, foot = Math.min(-1, ground(-4.3, 0) - 1, ground(4.3, 0) - 1), H = 4.75, TOP = 18.1, arc = near ? 12 : 5;
  front(f, -4.3, 4.3, foot, EAVES, [], SKIN, detail, { cellar: false });
  kit.material = 'white'; shaped(f, 0, [[H, EAVES - 0.4], [H, TOP]], -6, 0.02, true);
  kit.material = 'tile'; shaped(f, 0, [[H + 0.35, TOP + 0.35], [0, TOP + 2.45]], -6, -0.3, true);
  kit.material = 'stone'; shaped(f, 0, [[H + 0.45, TOP + 0.3], [0, TOP + 2.65]], -0.35, 0.45);
  // the church: its many-sided roof and the lantern
  const z = -19, n = near ? 8 : 6, turn = Math.PI / n;
  kit.material = 'white'; turned(kit, 0, z, [[8.6, -1], [8.6, 17.4]], n, turn);
  kit.material = 'tile'; turned(kit, 0, z, [[9, 17.4], [1.2, 21.6]], n, turn);
  kit.material = 'white'; turned(kit, 0, z, [[1.35, 21.2], [1.35, 23.9]], 8, Math.PI / 8);
  kit.material = 'stone'; turned(kit, 0, z, [[1.65, 23.9], [1.6, 24.15], [0.7, 24.8], [0.25, 25.4], [0.2, 25.9], [0, 26]], 8, Math.PI / 8);
  if (detail === 2) { kit.material = 'dark'; f.panel(-1, 1, 1, 4.6, 0.2); return; }
  kit.material = 'dark'; turned(kit, 0, z, [[0.2, 25.7], [0.42, 26], [0.42, 26.35], [0, 26.7]], 8);
  if (near) { kit.material = 'glass'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, g = facade(kit, Math.sin(a) * 1.25, z + Math.cos(a) * 1.25, Math.sin(a), Math.cos(a)); g.panel(-0.3, 0.3, 22, 23.4, 0.05); } }
  // the order: flat piers, the cornice stopped by the great arch, the gable's beam
  kit.material = 'stone';
  for (const s of [-1, 1]) {
    pilaster(f, s * 4, 0.55, foot + 0.8, CORNICE - 0.35, 0.22, detail); pilaster(f, s * 4.15, 0.55, CORNICE + 0.05, TOP - 0.3, 0.2, detail);
    kit.material = 'stone'; ledge(f, s > 0 ? 3.1 : -H, s > 0 ? H : -3.1, CORNICE - 0.35, CORNICE + 0.05, 0.48, detail);
    finial(kit, s * 4.3, -0.4, TOP + 0.6, 2.7, detail, true);
  }
  ledge(f, -H, H, TOP - 0.3, TOP + 0.3, 0.45, detail);
  f.surround({ u: 0, half: 3.2, y0: CORNICE + 0.05, spring: 13.3, rise: 3.2 }, 0.75, 0.2, arc);
  crossOn(facade(kit, 0, 0, 0, 1), 0, TOP + 2.55, 2.2, 0.1, detail);
  // the arms, the window under its round gable, the balcony, the door
  kit.material = 'stoneOld'; shaped(f, 0, [[0.15, 13.95], [0.6, 14.5], [0.68, 15.4], [0.4, 15.9]], 0, 0.2);
  kit.material = 'glass'; f.fill({ u: 0, half: 0.8, y0: 7, spring: 10.7, rise: 0.7 }, 0.06, near ? 6 : 3);
  if (near) { kit.material = 'white'; upright(f, { u: 0, half: 0.8, spring: 10.7, rise: 0.7 }, 6, -0.04, 0.04, 7, 0.09); for (const y of [8.2, 9.4, 10.6]) f.panel(-0.8, 0.8, y - 0.04, y + 0.04, 0.09); }
  kit.material = 'stone'; f.surround({ u: 0, half: 0.8, y0: 7, spring: 10.7, rise: 0.7 }, 0.3, 0.14, near ? 6 : 3);
  for (const s of [-1, 1]) f.block(s * 1.5 - 0.22, s * 1.5 + 0.22, 7, 11.7, 0, 0.26);
  f.block(-1.95, 1.95, 11.7, 11.95, 0, 0.42); shaped(f, 0, round(1.95, 11.95, 0.85, near ? 6 : 3), 0, 0.42);
  f.block(-2.5, 2.5, 6.6, 6.95, 0, 1.05); rail(f, -2.4, 2.4, 6.95, 0.95, 0.9, 'stone', detail);
  portal(f, { half: 1.15, top: 3.9, rise: 1.15, beam: 6.6, y0: 0.15, gable: 'none', columns: 1, r: 0.34, out: 0.8 }, 'stone', detail);
  kit.material = 'paving'; steps(f, 0, 2.2, 0.15, ground, detail, { landing: 1.2 });
};
