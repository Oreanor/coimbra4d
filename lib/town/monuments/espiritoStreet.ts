import { tiled } from './medievalParts.ts';
import { facade, front, rail, shaped, v3, window, type Detail, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The street front of Espírito Santo: x along the street, heights over the college's floor.
/** Its ends and the joint of its two parts, by the present footprint. */
export const ESPIRITO = { left: -34.8, join: -9.1, right: 25.87 };
const LIME: Skin = { wall: 'limeFaint', trim: 'stone', roof: 'tile' };
const TILED: Skin = { ...LIME, wall: 'azulejo', trim: 'stoneOld' };

/** The part by Carmo: seven arches, balconies and a pediment, standing back 1 m. `round`: the upper windows with round heads, as on alta-355. */
export function espiritoArches(kit: MeshKit, low: number, top: number, detail: Detail, round = false) {
  const { left, join } = ESPIRITO;
  // The seven axes are grouped 2 + 3 + 2. Widths and rail profiles estimated.
  const f = facade(kit, 0, -.99, 0, 1);
  const bay = (left: number, right: number, n: number, middle: boolean) => {
    const rows = [
      window(.04, 2.94, 1.05, { rise: 1.03, frame: .2, back: 'glass' }),
      window(4.73, round ? 1.79 : 2.4, .61, { bars: [2,3], ...(round ? { rise: .61 } : {}) }),
      window(middle ? 8.93 : 9.5, (middle ? 2.33 : 1.76) - (round ? .58 : 0), .58, { bars: [2,3], ...(round ? { rise: .58 } : {}) }),
    ];
    front(f,left,right,low,top,rows,TILED,detail,{n,cellar:false});
    if (detail === 2) return;
    for (const y of middle ? [4.73,8.93] : [4.73]) {
      kit.material='stone';
      f.block(left+.49,right-.49,y-.19,y,0,.62);
      rail(f,left+.52,right-.52,y,.94,.56,'shutter',detail,false);
    }
  };
  bay(left,-27.35,2,false);
  bay(-27.35,-16.46,3,true);
  bay(-16.46,join,2,false);
  if (detail<2) {
    kit.material='stone';
    for (const x of [left+.2,-27.35,-16.46,join-.2]) f.block(x-.18,x+.18,low,top,0,.15);
    f.block(left,join,top-.24,top,.01,.24);
    f.block(-27.53,-16.28,top-.12,top+.15,0,.23);
  }
  kit.material='limeFaint';
  shaped(f,-21.905,[[5.45,top],[0,top+2.42]],-.26,.01,true);
  tiled(kit,[-27.35,-6.8,-16.46,-1],top,top+2.42,'z',detail,{ends:['open','open'],over:0});
}

type Pane = [axis: number, sill: number, head: number, half: number];
// The long part as photographed in 1900-38 (alta-355), its axes brought back to the plane of the street. The upper window at -7.9 is half
// hidden there, the one at 23.6 is out of the picture.
const DOORS: Pane[] = [[-5.5, .05, 2.6, .62], [-3, .05, 2.6, .62], [.2, .05, 3.1, 1.3], [6.4, .05, 2.4, .65], [17, .05, 2.4, .65], [23.6, .05, 2.4, 1.1]];
const PANES: Pane[] = [
  ...[.2, 2.6, 6.4, 17].map((u): Pane => [u, 3.5, 4.65, .45]), [23.6, 3.5, 4.65, .6],
  ...[6.4, 10.8, 17].map((u): Pane => [u, 5.95, 7.45, .5]), [21.1, 5.95, 7.55, .65],
  ...[-7.9, -3, .2, 4, 8.5, 15.4, 19.2, 23.6].map((u): Pane => [u, 9.5, 11.15, .52]),
];
const BALCONIES: Pane[] = [[-5.5, 5, 7.6, .55], [.2, 5, 7.6, .55]];
/** The whole front as it stood in the first third of the 20th century. */
export function espiritoStreet(kit: MeshKit, low: number, top: number, detail: Detail) {
  const { left, join, right } = ESPIRITO;
  espiritoArches(kit, low, top, detail, true);
  const f = facade(kit, 0, 0, 0, 1), wall = (a: number, b: number, rows: Row[]) => {
    front(f, a, b, low, top, rows, LIME, detail, { n: 1, cellar: false });
  };
  let from = join;
  for (const [u, y0, y1, w] of DOORS) {
    const half = w + (u < 0 ? .63 : .75);
    if (u - half - from > .001) wall(from, u - half, []);
    wall(u - half, u + half, [window(y0, y1 - y0, w, { back: 'door' })]); from = u + half;
  }
  if (right - from > .001) wall(from, right, []);
  const lay = (on: typeof f, [u, y0, y1, w]: Pane) => {
    if (detail < 2) { kit.material = 'stone'; on.panel(u - w - .18, u + w + .18, y0 - .18, y1 + .18, .04); }
    kit.material = 'glass'; on.panel(u - w, u + w, y0, y1, detail ? .12 : .05);
    if (detail) return;
    kit.material = 'white';
    on.panel(u - .03, u + .03, y0, y1, .07);
    for (const k of [1, 2]) { const y = y0 + (y1 - y0) * k / 3; on.panel(u - w, u + w, y - .03, y + .03, .07); }
  };
  for (const [i, o] of [...PANES, ...BALCONIES].entries()) if (detail < 2 || i % 2) lay(f, o);
  kit.material = 'limeFaint';
  facade(kit, join, -.5, -1, 0).panel(-.5, .5, low, top, 0);
  if (detail === 2) return;
  // the tall pilaster, with a window high up in it, and the drip course it breaks
  const [a, b] = [12.05, 13.75], out = .18, p = facade(kit, 0, out, 0, 1);
  kit.material = 'stone';
  p.panel(a, b, low, top - .3, 0);
  for (const [x, s] of [[a, -1], [b, 1]]) kit.quad(v3(x, low, 0), v3(x, top - .3, 0), v3(x, top - .3, out), v3(x, low, out), v3(s, 0, 0));
  lay(p, [12.9, 9.5, 11.15, .45]);
  for (const [u, y,, w] of BALCONIES) {
    kit.material = 'stone';
    f.block(u - w - .35, u + w + .35, y - .19, y, 0, .62);
    for (const e of [-.5, .5]) f.block(u + e - .1, u + e + .1, y - .6, y - .19, 0, .4);
    rail(f, u - w - .32, u + w + .32, y, .94, .56, 'shutter', detail, false);
  }
  kit.material = 'stone';
  f.block(a - .1, b + .1, low, 1.75, 0, .34);
  f.block(a - .16, b + .16, 1.75, 1.95, 0, .4);
  f.block(join, a, 8.3, 8.6, 0, .26);
  f.block(b, right, 8.3, 8.6, 0, .26);
  f.block(join, right, top - .3, top, 0, .3);
  // the parapet over the side bays of the arches, an urn at each end; the left one by symmetry
  const g = facade(kit, 0, -.99, 0, 1);
  for (const [x0, x1] of [[left, -27.75], [-16.06, join]]) {
    kit.material = 'limeFaint';
    g.block(x0, x1, top, top + .85, -.3, .02);
    kit.material = 'stone';
    g.block(x0, x1, top + .85, top + .97, -.36, .08);
    for (const x of [x0 + .4, x1 - .4]) {
      kit.material = 'limeFaint'; g.block(x - .36, x + .36, top, top + 1.12, -.52, .1);
      kit.material = 'stone';
      const at = g.at(x, 0, -.21), rim = (y: number, r: number) => Array.from({ length: 6 }, (_, i) => {
        const t = i * Math.PI / 3; return v3(at.x + Math.cos(t) * r, y, at.z + Math.sin(t) * r);
      });
      const urn = detail ? [[0, .16], [.62, .3]] : [[0, .2], [.12, .1], [.34, .32], [.56, .32], [.66, .2]];
      for (let i = 1; i < urn.length; i++) kit.loft(rim(top + 1.12 + urn[i - 1][0], urn[i - 1][1]), rim(top + 1.12 + urn[i][0], urn[i][1]), [false, i === urn.length - 1]);
    }
  }
}
