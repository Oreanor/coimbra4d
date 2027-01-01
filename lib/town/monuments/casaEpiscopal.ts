import type { Builder } from '../build.ts';
import { steepRoof } from '../../../src/world3d/landmarks/gothic.ts';
import { balcony, facade, flatTop, footOf, front, v3, walling, window, wing, type Box, type Row, type Skin } from './modernParts.ts';

/*
 * Casa Episcopal, the bishop's house of 1961 on Rua do Brasil 45 (ticket 1082). Dossier: dossiers/today/casa-episcopal.
 * Plan, eaves and ridges: the laser survey of 2024. Fronts to the street and to the west: Street View, September 2026 and March 2023.
 * The sides to the yard and the court, and what the tower has in its walls, are GUESSED.
 */
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const WHITE: Skin = { wall: 'white', trim: 'limeTan', roof: 'tile' }, FLAT: Skin = { ...WHITE, trim: 'white', roof: 'concrete' };
const EAVES = 8.9, low = window(1.05, 1.4, 0.4, { frame: 0.13, bars: [2, 1] }), high = window(5.65, 1.35, 0.4, { frame: 0.13, bars: [2, 1] }), base = window(-1.3, 0.95, 0.4, { frame: 0.13, bars: [3, 1] });

const casaEpiscopal: Builder = (kit, _it, ground, detail) => {
  const T = detail === 2, walls = (box: Box, faces: string, rows: readonly Row[] = [low, high], top = EAVES) => wing(kit, { box, eaves: top, rise: 0, roof: 'none', skin: { ...WHITE, trim: 'white' }, rows, step: 3, cellar: false, far: 3, over: 0.3, hide: [...'frbl'].filter(s => !faces.includes(s)).join('') }, ground, detail);
  const roof = (x0: number, z0: number, x1: number, z1: number, eaves: number, ridge: number, long: 'x' | 'z', hip: [number, number]) => {
    kit.material = 'tile'; steepRoof(kit, x0, z0, x1, z1, eaves, ridge, long, hip);
    if (!T) { kit.material = 'white'; kit.quad(v3(x0, eaves - 0.02, z0), v3(x1, eaves - 0.02, z0), v3(x1, eaves - 0.02, z1), v3(x0, eaves - 0.02, z1), DOWN); }
  };
  const flat = (box: Box, top: number, faces: string, rows: readonly Row[] = [low]) => { walls(box, faces, rows, top); kit.material = FLAT.roof; flatTop(kit, box, top, 0.2, FLAT, detail); };

  // the long front: three bays, ten under the sunbreak, the porch at the end
  const f = facade(kit, 0, 0, 0, 1), foot = footOf(ground, [-24.4, -10.8, 24.4, 0]), dress = { cellar: false, land: ground } as const;
  for (const [a, b] of [[-24.4, -20.95], [-14.15, -11.8], [10.9, 13.6]]) front(f, a, b, foot, EAVES, [], WHITE, detail, dress);
  front(f, -20.95, -14.15, foot, EAVES, [base, low, high], WHITE, detail, { ...dress, n: 3, far: 3 });
  front(f, -11.8, 10.9, foot, EAVES, [{ ...base, only: i => i < 4 }, low], WHITE, detail, { ...dress, n: 10, far: 5 });
  if (T) { kit.material = 'limeAsh'; f.panel(-11.8, 10.1, 4.5, 8.45, 0.12); }
  else {
    kit.material = 'glass'; for (let i = 0; i < 10; i++) { const u = -11.8 + (i + 0.5) * 2.19; f.panel(u - 0.75, u + 0.75, 5.4, 6.9, 0.03); }
    kit.material = 'white'; f.block(-11.8, 10.1, 4.45, 4.7, 0, 0.62); f.block(-11.8, 10.1, 8.3, 8.5, 0, 0.62);
    const n = detail ? 20 : 39; for (let i = 0; i <= n; i++) { const u = -11.7 + i * 21.7 / n; f.block(u - 0.08, u + 0.08, 4.7, 8.3, 0.12, 0.55); }
  }

  // the porch: three round columns under the wall of the upper floor, the door behind
  const A = 13.6, B = 24.4, DEEP = 4, HEAD = 6.8, back = facade(kit, 19, -DEEP, 0, 1), jamb = facade(kit, A, -DEEP / 2, 1, 0), end = facade(kit, B, -DEEP / 2, 1, 0);
  front(f, A, B, HEAD, EAVES, [], WHITE, detail, dress); front(end, -DEEP / 2, DEEP / 2, HEAD, EAVES, [], WHITE, detail, dress);
  kit.material = 'white'; jamb.panel(-DEEP / 2, DEEP / 2, 0, HEAD, 0); back.panel(-5.4, 5.4, 0, HEAD, 0);
  kit.quad(v3(A, HEAD, -DEEP), v3(B, HEAD, -DEEP), v3(B, HEAD, 0), v3(A, HEAD, 0), DOWN);
  kit.material = 'stone'; kit.quad(v3(A, 0, -DEEP), v3(B, 0, -DEEP), v3(B, 0, 0), v3(A, 0, 0), UP); f.panel(A, B, foot, 0, 0); end.panel(-DEEP / 2, DEEP / 2, foot, 0, 0);
  const sides = [16, 8, 5][detail], ring = (x: number, y: number, r: number) => Array.from({ length: sides }, (_, i) => { const a = i * 2 * Math.PI / sides; return v3(x + Math.cos(a) * r, y, -0.55 + Math.sin(a) * r); });
  kit.material = 'limeCream'; for (const x of [16.7, 20.2, 23.8]) kit.loft(ring(x, 0, 0.5), ring(x, HEAD, 0.46), [false, false]);
  kit.material = 'timber'; back.panel(-1.95, -0.05, 0, 2.8, 0.05);
  if (!T) {
    kit.material = 'limeTan'; back.block(-2.2, -1.95, 0, 3.05, 0, 0.12); back.block(-0.05, 0.2, 0, 3.05, 0, 0.12); back.block(-1.95, -0.05, 2.8, 3.05, 0, 0.12);
    kit.material = 'glass'; for (const u of [-1.5, -1, -0.5]) back.panel(u - 0.15, u + 0.15, 5.5, 6.5, 0.03); back.panel(-4.6, -3.5, 1, 2.9, 0.03); back.panel(-4.5, -3.6, 4.6, 6.4, 0.03);
    kit.material = 'limeTan'; for (const [a, b, c, e] of [[-4.72, -3.38, 2.9, 3.02], [-4.72, -3.38, 0.88, 1], [-4.62, -3.48, 6.4, 6.52]]) back.block(a, b, c, e, 0, 0.06);
    balcony(back, -4.05, 0.75, 4.55, 'limeTan', 0.4);
    // the arms over the door, a plain field for the carving to come
    kit.material = 'limeCream'; back.block(-1.7, -0.3, 3.5, 5, 0, 0.08);
  }

  // the west end
  const w = facade(kit, -24.4, -5.4, -1, 0), slit = (y: number) => window(y, 0.62, 0.26, { frame: 0.06, bars: [1, 1] });
  front(w, -5.4, -4.2, foot, EAVES, [], WHITE, detail, dress); front(w, -4.2, -1, foot, EAVES, [slit(1.9), slit(6.1)], WHITE, detail, { ...dress, n: 4, far: 1 });
  front(w, -1, 5.4, foot, 4, [window(0.95, 1.9, 1.15, { frame: 0.13, bars: [3, 1] })], WHITE, detail, { ...dress, n: 1, far: 1 }); front(w, -1, 5.4, 4, EAVES, [{ ...high, w: 0.36 }], WHITE, detail, { ...dress, n: 3, far: 2, hide: u => u < 0.8 });

  walls([-24.4, -10.8, 24.4, 0], 'b', [low, high]); walls([9, -16.4, 24.4, -DEEP], 'rlb');
  roof(-25, -11.4, 17, 0.6, EAVES, 11.05, 'x', [6, 0]); roof(8.4, -17, 25, 0.6, EAVES, 11.9, 'z', [8.3, 8.3]);
  // the ranges round the court
  walls([9.3, -32.3, 17.6, -16.4], 'rbl'); roof(8.8, -32.8, 18.1, -11, EAVES, 10.5, 'z', [4.6, 0]);
  walls([-13, -30.5, 10, -22.6], 'fb'); roof(-16.4, -31, 13.4, -22.1, 8.8, 10.15, 'x', [0, 0]);
  walls([-20.2, -35.6, -12.6, -22.8], 'frbl'); roof(-20.8, -36.1, -12.1, -22.3, EAVES, 10.45, 'z', [4.3, 4.3]);
  walls([-13.4, -23, -4.2, -10.8], 'rl'); roof(-13.9, -27.5, -3.7, -5.4, EAVES, 10.5, 'z', [2.5, 0]);
  const glazed = window(0.6, 2.7, 1.1, { frame: 0, bars: [3, 1] });
  flat([-4.2, -22.6, -1.9, -10.8], 4.4, 'r', [glazed]); flat([-1.9, -22.6, 9.3, -20.6], 4.4, 'f', [glazed]);
  flat([-25.6, -35.6, -20.2, -23.2], 3.2, 'fbl'); flat([-18, -14.2, -13.4, -10.8], 3.2, 'bl', []);
  // the low rooms on the east, their roof leaning on the range
  const e: Box = [17.6, -32.3, 24.9, -16.4]; walls(e, 'frb', [low], 4.1); kit.material = 'tile'; kit.quad(v3(17.6, 5.6, -32.8), v3(25.3, 4.05, -32.8), v3(25.3, 4.05, -16.4), v3(17.6, 5.6, -16.4), v3(1, 4, 0));
  kit.material = 'white'; kit.tri(v3(17.6, 4.1, -32.3), v3(24.9, 4.1, -32.3), v3(17.6, 5.58, -32.3), v3(0, 0, -1));
  // the wall along the pavement holds the garden up; a light fence on it
  for (const [ax, az, ay, bx, bz, by] of [[-23, 6, -2.35, 18, 6, 0.1], [18, 6, 0.1, 31, 5.2, 0.1]] as const) {
    walling(kit, [ax, az], [bx, bz], 0.4, ground, 'stoneOld', detail, { top: [ay, by] });
    if (T) continue;
    const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / (detail ? 3 : 1.2)), p = (t: number, h: number) => v3(ax + (bx - ax) * t, ay + (by - ay) * t + h, az + (bz - az) * t); kit.material = 'white';
    for (const h of [0.2, 0.8]) kit.beam(p(0, h), p(1, h), 0.04, 0.04, UP); for (let i = 0; i <= n; i++) kit.beam(p(i / n, -0.05), p(i / n, 0.9), 0.05, 0.05, v3(1, 0, 0));
  }
  // the tower in the corner of the court
  walls([7.4, -24.6, 11.6, -20.2], 'frbl', [slit(11.4)], 13.7); roof(7.1, -24.9, 11.9, -19.9, 13.7, 16.7, 'z', [2.5, 2.5]);
};

export const CASA_EPISCOPAL_KINDS: Record<string, Builder> = { casaEpiscopal };
