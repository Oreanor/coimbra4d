import type { MeshKit } from '../build.ts';
import type { Ground } from '../city.ts';
import { turned } from './medievalKit.ts';
import { flat, hole, leanTo, pierced, under, type Box, type Hole } from './medievalParts.ts';
import { facade, finial, shaped, steps, boxFaces, v3, window, wing, type Detail, type Skin } from './modernParts.ts';
import { gracaNiche, gracaPortal, royalPanel } from './sofiaNiches.ts';
import { casement, dial, grille, plankDoor, railedLanding } from './gracaIron.ts';

// The church of Graça in Rua da Sofia. Heights and the roof by the laser survey of 2024, over the floor of its entry: the landing -0.1 m, the string 5.75,
// the cornice 14.45, the gable's top 18.9, the ridge 17.35. Widths and openings by the camera of a street panorama of 2026 and the survey of ceArqfctuc, 2003,
// in Alta e Sofia, Planos Directores (2012), p. 405. See dossiers/sofia-sculpture.md.
const STONE = 'stone', UP = v3(0, 1, 0), PLASTER: Skin = { wall: 'white', trim: STONE, roof: 'tile' };
/** The axis of the door and the niche, and the edges of the front of bare stone. */
export const AXIS = .3, LEFT = -4.02, RIGHT = 4.62;
const LAND = -.12, LINE = 5.75, CORNICE = 14.45, APEX = 18.6, BACK = -36.7, YARD = .8;
/** The edge of the landing over the street: the laser has its floor to 4.0 m from the front and the pavement from 4.05. */
export const OUT = 4.05;
/** Its left end, at the pier on the corner of the college. */
const END = -8.7;
/** The roof across the nave: over the wing of the cloister on the left, the eaves of the nave on the right. */
const ROOF = [[-10.8, 12.95], [-4.5, 15.47], [.1, 17.35], [4.6, 14.8], [7.1, 14.05]] as const;

export function gracaChurch(kit: MeshKit, W: number, long: number, ground: Ground, detail: Detail, year = 2026) {
  const H = W / 2, near = detail === 0, far = detail === 2, foot = under(ground, [-H, -long, H, OUT]), f = facade(kit, 0, 0, 0, 1);
  // the nave, one roof from the front to the back wall; the wing of the cloister under the same slope; the chapels on the right
  const box = (b: Box, eaves: number, hide: string, rows = [window(Math.min(eaves * .72, 10.6), 1.7, .55)]) => wing(kit, { box: b, eaves, rise: 0, roof: 'none', skin: PLASTER, rows, faces: { b: [], f: [] }, hide, step: 5.6, cellar: false, foot }, ground, detail);
  box([-4.5, BACK, 6.75, -.8], 13.95, 'f'); box([-H, -32.5, -4.5, -5.4], 12.8, 'r');
  const plane = (i: number, z0: number, z1: number) => { const [[a, h], [b, k]] = [ROOF[i], ROOF[i + 1]]; kit.quad(v3(a, h, z0), v3(b, k, z0), v3(b, k, z1), v3(a, h, z1), v3(h - k, b - a, 0)); };
  kit.material = PLASTER.roof; for (const i of [1, 2, 3]) plane(i, BACK - .2, -.78); plane(0, -32.7, -5.3);
  kit.quad(v3(6.7, 13.95, BACK), v3(7.1, 14.02, BACK), v3(7.1, 14.02, -.78), v3(6.7, 13.95, -.78), v3(0, -1, 0));
  kit.material = PLASTER.wall;
  const closed = (i: number, low: number, z: number, s: number) => { const [[a, h], [b, k]] = [ROOF[i], ROOF[i + 1]], e = Math.min(b, 6.75), q = h + (k - h) * (e - a) / (b - a); kit.quad(v3(a, low, z), v3(e, low, z), v3(e, q, z), v3(a, h, z), v3(0, 0, s)); };
  for (const i of [1, 2, 3]) { closed(i, 13.5, BACK, -1); closed(i, 13.5, -.8, 1); } closed(0, 12.5, -32.5, -1); closed(0, 12.5, -5.4, 1);
  kit.quad(v3(-H, 12.6, -32.5), v3(-H, 12.95, -32.5), v3(-H, 12.95, -5.4), v3(-H, 12.6, -5.4), v3(-1, 0, 0));
  kit.quad(v3(-4.5, 12.6, BACK), v3(-4.5, 15.47, BACK), v3(-4.5, 15.47, -32.5), v3(-4.5, 12.6, -32.5), v3(-1, 0, 0));
  for (const [x1, z0, z1, low, high] of [[H, -28.5, -12, 7.4, 8.4], [H, BACK, -28.5, 3.3, 3.7], [10, -12, -6.3, 4.5, 5]] as const) { const b: Box = [6.75, z0, x1, z1]; box(b, low, 'l', [window(low * .5, 1.3, .45)]); leanTo(kit, b, 'r', low, high, detail); }
  // the bell tower behind its front
  wing(kit, { box: [-10.4, -5.4, -4.05, -1], eaves: 17.7, rise: 1.4, along: 'z', roof: 'gable', skin: PLASTER, rows: [], faces: {}, over: .25, cellar: false, foot }, ground, detail);

  const bay = (u0: number, u1: number, y1: number, rows: Hole[][], thick: number, wall: string, y0 = foot, niche?: Hole) => {
    const mid = (u0 + u1) / 2, h = (u1 - u0) / 2, g = facade(kit, mid, 0, 0, 1), o = (q: Hole) => ({ ...q, u: q.u - mid });
    const cut = (a: number, b: number, q: Hole[][]) => { kit.material = wall; pierced(g, -h, h, a, b, q.map(r => r.map(o)), detail, { back: 'glass', reveal: STONE, trim: 'stoneOld', w: .2, depth: .4 }); kit.material = wall; };
    if (niche) { const [a, b] = [niche.y0 - .1, niche.spring + .1]; cut(y0, a, rows.slice(0, 1)); g.wall(-h, h, a, b, [o(niche)], 1, { depth: .5, reveal: STONE, back: 'dark' }); cut(b, y1, rows.slice(1)); } else cut(y0, y1, rows);
    for (const s of [-1, 1]) kit.quad(v3(mid + s * h, y0, 0), v3(mid + s * h, y1, 0), v3(mid + s * h, y1, -thick), v3(mid + s * h, y0, -thick), v3(s, 0, 0));
    flat(kit, [u0, -thick, u1, 0], y1); kit.quad(v3(u0, y0, -thick), v3(u1, y0, -thick), v3(u1, y1, -thick), v3(u0, y1, -thick), v3(0, 0, -1));
  };
  // the front of stone: the door between two windows, the niche on it, a tall window, the gable with the king's arms
  bay(LEFT, RIGHT, CORNICE, [[hole(AXIS - 2.94, 1, 2.03, 5, 0), hole(AXIS + 2.94, 1, 2.03, 5, 0)], [hole(AXIS, 1.25, 8.95, 12.35, 0)]], .8, STONE, foot, near ? hole(AXIS, .9, 6.26, 7.76, 0) : undefined);
  kit.material = STONE; shaped(f, AXIS, [[4.32, CORNICE], [0, APEX]], -.8, 0, true);
  if (!far) for (const s of [-1, 1]) kit.beam(f.at(AXIS + s * 4.45, CORNICE + .18, -.34), f.at(AXIS, APEX + .2, -.34), 1, .22, UP);
  if (!far) { // a cross of stone with spreading arms
    const y = APEX + .28, at = (a: number, b: number, c: number, d: number, e = 0) => f.block(AXIS + a, AXIS + b, y + c, y + d, -.42 - e, -.18 + e);
    at(-.24, .24, 0, .12, .04); at(-.1, .1, .12, 1); at(-.15, .15, .9, 1); at(-.4, .4, .5, .7); for (const s of [-1, 1]) at(Math.min(s * .34, s * .42), Math.max(s * .34, s * .42), .45, .75);
  }
  // the white wall of the nave beside it, and the low wall before the yard of the chapels
  bay(RIGHT, 7.15, 13.95, [], .8, 'white'); bay(7.15, H, LINE, [[hole(9.2, .8, LAND, 1.72, 0)], [hole(9.2, 1, 2.17, 5.1, 0)]], .5, 'white');
  kit.material = 'timberPale'; f.panel(8.8, 9.6, LAND, 1.72, near ? -.2 : .06); grille(f, { u: 9.2, half: .5, y0: 2.17, top: 5.1, bars: [5, 3] }, detail);
  for (const s of [-1, 1]) grille(f, { u: AXIS + s * 2.94, half: .5, y0: 2.03, top: 5, bars: [5, 6] }, detail);
  grille(f, { u: AXIS, half: .625, y0: 8.95, top: 12.35, bars: [5, 11] }, detail); casement(f, { u: AXIS, half: .625, y0: 8.95, top: 12.35, transom: 10.5, rows: [4, 4] }, detail);
  kit.material = 'stoneOld'; flat(kit, [6.75, -12, H, -.5], YARD); kit.quad(v3(H, foot, -12), v3(H, YARD, -12), v3(H, YARD, -.5), v3(H, foot, -.5), v3(1, 0, 0));
  // the bell tower's front: a door of its own up seven steps, a window, two bells under a curved gable
  const M = -7.22, D = -7.5, WINDOW = -7, up = 18.05, bells = [-.78, .78].map(u => hole(u, .97, 14.95, 17.95)), crest = [[3.2, up], [3.1, 18.2], [2.5, 18.6], [1.9, 18.98], [1.4, 19.35], [1.1, 19.62], [.98, 19.96], [0, 20]] as const;
  bay(-H, LEFT, 14.5, [[hole(D, .97, 1.1, 5.1, 0)], [hole(WINDOW, 1, 8.65, 10.92, 0)]], 1, 'white');
  grille(f, { u: WINDOW, half: .5, y0: 8.65, top: 10.92, bars: [4, 3] }, detail); casement(f, { u: WINDOW, half: .5, y0: 8.65, top: 10.92, transom: 10.08, rows: [4, 2] }, detail); dial(f, WINDOW, 11.11, detail);
  for (const s of [1, -1]) { const g = facade(kit, M, s > 0 ? 0 : -1, 0, s); kit.material = 'white'; if (far) g.panel(-3.2, 3.2, 14.5, up, 0); else g.wall(-3.2, 3.2, 14.5, up, bells, detail ? 4 : 10, { depth: .5, reveal: STONE }); }
  for (const s of [-1, 1]) kit.quad(v3(M + s * 3.2, 14.5, 0), v3(M + s * 3.2, up, 0), v3(M + s * 3.2, up, -1), v3(M + s * 3.2, 14.5, -1), v3(s, 0, 0));
  kit.material = 'white'; const g = facade(kit, M, 0, 0, 1); shaped(g, 0, far ? [[3.2, up], [1.1, 19.9], [0, 20]] : crest.map(([a, b]) => [a, b] as [number, number]), -1, 0, true);
  if (!far) {
    kit.material = STONE; for (const s of [-1, 1]) for (let i = 1; i < crest.length; i++) { const [[a, b], [c, d]] = [crest[i - 1], crest[i]]; kit.beam(g.at(s * a, b + .04, -.5), g.at(s * c, d + .04, -.5), 1.15, .12, UP); }
    kit.material = 'iron'; for (const o of bells) turned(kit, M + o.u, -.5, [[.34, 16.1], [.29, 16.3], [.2, 16.75], [.1, 16.95], [0, 17]], 8);
    kit.material = 'timber'; for (const o of bells) kit.beam(v3(M + o.u - .5, 17.05, -.5), v3(M + o.u + .5, 17.05, -.5), .14, .14, UP);
    plankDoor(f, D, .485, 1.1, 4.25, 5.1, detail);
    // the strings, and the corner of the nave with its stones and a finial
    kit.material = STONE; f.block(-H, H, LINE - .26, LINE - .1, 0, .2); f.block(-H, H, LINE - .1, LINE, 0, .32); f.block(LEFT - .1, RIGHT + .1, CORNICE - .32, CORNICE - .14, 0, .2); f.block(LEFT - .12, RIGHT + .12, CORNICE - .14, CORNICE, 0, .34); f.block(RIGHT, 7.2, 13.8, 14.02, -.8, .14);
    const quoin = (w: number, y0: number, y1: number) => kit.box(7.16 - w / 2, -.385, y0, y1, w / 2, .415);
    if (near) for (let y = LINE, k = 0; y < 13.7; y += .42, k++) quoin(k % 2 ? .34 : .58, y + .01, Math.min(y + .41, 13.8)); else quoin(.45, LINE, 13.8);
    finial(kit, 6.75, -.4, 14, 1.7, detail);
  }
  gracaPortal(f, AXIS, LAND, detail); gracaNiche(f, AXIS, detail); royalPanel(f, AXIS, 14.75, detail);

  // the landing before it with its wall to the street, the steps cut into its middle, and a few more up to the door of the tower
  const out = OUT, half = 1.33, start = far ? out : 1.25; kit.material = 'stoneOld';
  for (const b of [[END, AXIS - half, 0, out], [AXIS + half, H, 0, out], [AXIS - half, AXIS + half, 0, start]] as const) { const [x0, x1, z0, z1] = b; for (const [i, { f: q, half: h }] of boxFaces(kit, x0, z0, x1, z1).entries()) if (i !== 2) q.panel(-h, h, foot, LAND, 0); flat(kit, [x0, z0, x1, z1], LAND); }
  railedLanding(f, AXIS, LAND, out, END, H, year, detail);
  if (far) return;
  kit.material = 'stoneOld'; for (const [a, b] of [[END, AXIS - half], [AXIS + half, H]]) { f.block(a, b, LAND - .2, LAND, out, out + .1); kit.quad(f.at(a, LAND - .2, out + .08), f.at(b, LAND - .2, out + .08), f.at(b, LAND - .36, out), f.at(a, LAND - .36, out), v3(0, -.5, 1)); }
  steps(f, AXIS, half, LAND, ground, detail, { landing: start, run: .277, spread: false });
  kit.material = STONE; f.block(-9.3, -6.1, LAND, 1.1, 0, 1.35); for (let k = 1; k < 7; k++) f.block(-6.1, -6.1 + k * .27, LAND, 1.1 - k * 1.22 / 7, 0, 1.35);
}
