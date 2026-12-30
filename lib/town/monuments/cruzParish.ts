import type { Builder, MeshKit } from '../build.ts';
import { upright } from '../glazing.ts';
import { santaCruzForecourt } from './cruzForecourt.ts';
import { santaCruzWalls } from './cruzWalls.ts';
import { cloister, flat, flight, hole, hood, leanTo, pierced, tiled, under, wing, type Box, type Hole } from './medievalParts.ts';
import { along, body, boss, disc, knob, mould, ovalRing, roll, rope } from './cruzCarving.ts';
import { boxFaces, facade, turned, v3, type Detail, type Facade } from './medievalKit.ts';
import { crossOn, shaped } from './modernParts.ts';

/**
 * What stood against the monastery of Santa Cruz: the parish church of São João on its south side (today the Café Santa Cruz), and on its
 * north side, before 1530, the convent of the canonesses, the Donas.
 *
 * São João: one nave and a small square chancel, as SIPA's plan 1:200 has it (DES.00010118); the same walls under four fronts. The first by
 * words only: "the main door ... with three slits above" (ms. 175, in Alarcão 2022, Coimbra em 1537, p. 110). The second by Magne's drawing
 * of 1796 (the same, fig. 38), the lithograph of about 1850 and the photographs of 1858 and 1861. The third by photographs of 1868, 1869 and
 * about 1900. The fourth, the café of 1923 (Jaime Inácio dos Santos), by those of the Alvão studio and of 1967.
 */
const STONE = 'stone', AXIS = 1, EAVES = 12.55, OUT = 6.75;

/** A frame of stone on the wall round a straight-headed opening. */
function frame(f: Facade, o: Hole, w: number, d: number) { const { u, half, y0, spring } = o, b = f.kit.material; f.kit.material = STONE; f.block(u - half - w, u - half, y0, spring, 0, d); f.block(u + half, u + half + w, y0, spring, 0, d); f.block(u - half - w, u + half + w, spring, spring + w, 0, d); f.kit.material = b; }

/** The street front between y = -foot and the eaves, by its state: 'slits', 'baroque', 'shops', 'cafe'. */
const FRONTS: Record<string, (f: Facade, foot: number, ground: (x: number, z: number) => number, detail: Detail) => void> = {
  slits(f, foot, ground, detail) {
    const door = hole(AXIS, 1.9, 0, 3.7);
    pierced(f, -OUT, OUT, foot, 5.6, [[door]], detail, { back: 'door', trim: STONE, w: 0.34, depth: 0.5 });
    pierced(f, -OUT, OUT, 5.6, EAVES, [[-1.5, 0, 1.5].map((u) => hole(AXIS + u, 0.42, 6.6, 9))], detail, { back: 'glass', trim: STONE, w: 0.16 });
    hood(f, door, 0.36, 0.14, detail, STONE, true);
    flight(f, AXIS, 1.3, 0, ground, detail, { landing: 0.6, m: STONE });
  },
  baroque(f, foot, ground, detail) {
    const { kit } = f, door = hole(AXIS, 1.7, 0, 3.9, 0), sides = [-3.1, 3.1].map((u) => hole(AXIS + u, 1.05, 0, 2.8, 0)), light = hole(AXIS, 1.15, 6.2, 8.5, 0), top = hole(AXIS, 0.85, 10.6, 11.6, 0);
    pierced(f, -OUT, OUT, foot, 5, [[sides[0], door, sides[1]]], detail, { back: 'door', reveal: STONE, depth: 0.4 });
    pierced(f, -OUT, OUT, 5, EAVES, [[light], [top]], detail, { back: 'glass', reveal: STONE, depth: 0.3 });
    if (detail < 2) {
      for (const o of [light, top, door]) frame(f, o, 0.28, 0.12);
      // the side doors have a barred light over them in the same frame
      for (const o of sides) { frame(f, { ...o, spring: 4 }, 0.2, 0.1); kit.material = 'glass'; f.panel(o.u - 0.52, o.u + 0.52, 3.05, 4, 0.03); kit.material = STONE; f.block(o.u - 0.52, o.u + 0.52, 2.8, 3.05, 0, 0.1); }
      // a gable swept inward over the door, and a small one over the window, with a cross
      kit.material = STONE;
      f.block(AXIS - 1.55, AXIS + 1.55, 4.18, 4.42, 0, 0.42); shaped(f, AXIS, [[1.5, 4.42], [0.95, 4.72], [0.52, 5.25], [0.34, 5.75]], 0, 0.3);
      f.block(AXIS - 1.05, AXIS + 1.05, 5.75, 6.0, 0, 0.4); f.block(AXIS - 1.1, AXIS + 1.1, 8.78, 8.98, 0, 0.36); shaped(f, AXIS, [[1.05, 8.98], [0.7, 9.2], [0.3, 9.4], [0.2, 9.7]], 0, 0.26);
      crossOn(f, AXIS, 9.7, 0.8, 0.13, detail);
    }
    for (const o of [door, ...sides]) flight(f, o.u, o.half + 0.3, 0, ground, detail, { landing: 0.5, m: STONE });
  },
  shops(f, foot, ground, detail) {
    const row = [-2.3, 0, 2.55, 5.1], all = (w: number, y: number, t: number) => row.map((u) => hole(u, w, y, t, 0));
    pierced(f, -OUT, OUT, foot, 4.3, [all(1.1, 0.75, 3.64)], detail, { back: 'door', reveal: STONE, trim: STONE, w: 0.2, depth: 0.35 });
    pierced(f, -OUT, OUT, 4.3, EAVES, [all(1.12, 5.34, 6.74), [hole(0.8, 0.7, 10.04, 11.74, 0)]], detail, { back: 'glass', reveal: STONE, trim: STONE, w: 0.18, depth: 0.25 });
    if (detail === 0) for (const [us, y, t, w] of [[row, 5.34, 6.74, 0.56], [[0.8], 10.04, 11.74, 0.35]] as const) for (const u of us) { f.kit.material = 'white'; f.panel(u - 0.03, u + 0.03, y, t, -0.22); for (const k of [1, 2, 3]) f.panel(u - w, u + w, y + (t - y) * k / 4 - 0.025, y + (t - y) * k / 4 + 0.025, -0.22); }
  },
  cafe(f, foot, _ground, detail) {
    // measured on photographs of 2012 and 2018 (sites/coimbra-timeline/dossiers/santa-cruz-brief.md, part 9), heights here from the floor, 0.76 over the church's sill
    const { kit } = f, near = detail === 0, A = 1.05, SILL = 0.84, BEAM = 5.04, LINE = 8.42, WALL = 'white', arch: Hole = { u: A, half: 3.8, y0: SILL, spring: BEAM, rise: 1.9 }, twins = [[-1.6, 1], [0.6, 1], [1.9, 1], [4.1, 1]].map(([u]) => [-0.31, 0.31].map((q) => hole(u + q, 0.48, 9.44, 11.54)));
    if (detail === 2) { kit.material = WALL; f.panel(-OUT, OUT, foot, EAVES, 0); kit.material = 'glass'; f.panel(A - 3.5, A + 3.5, SILL, 6.3, 0.05); for (const g of twins) f.panel(g[0].u - 0.24, g[1].u + 0.24, 9.44, 11.4, 0.05); return; }
    const n = near ? 16 : 8;
    kit.material = WALL; f.wall(-OUT, OUT, foot, LINE, [arch], n, { depth: 0.6, reveal: STONE, back: 'glass' });
    // the flat arch: a moulded band with five studs, a beam at its springing, two broad piers with winged beasts under it
    kit.material = STONE; mould(f, { ...arch, half: arch.half + 0.75, rise: arch.rise + 0.7 }, near ? [[0, 0], [0, 0.1], [0.1, 0.16], [0.2, 0.09], [0.55, 0.09], [0.66, 0.15], [0.75, 0.04], [0.75, 0]] : [[0, 0], [0, 0.12], [0.75, 0.08], [0.75, 0]], n);
    if (near) for (const k of [-2, -1, 0, 1, 2]) { const t = k * 0.52; disc(f, A + Math.sin(t) * 4.17, BEAM + Math.cos(t) * 2.23, 0.17, 0.08, 0.17, 10); }
    f.block(A - 3.8, A + 3.8, BEAM, BEAM + 0.2, -0.6, 0.02);
    for (const s of [-1, 1]) {
      const u = A + s * 1.35; f.block(u - 0.45, u + 0.45, foot, BEAM, -0.6, -0.08); f.block(u - 0.52, u + 0.52, 4.62, 4.8, -0.6, 0); f.block(u - 0.5, u + 0.5, foot, SILL + 0.35, -0.6, -0.02);
      if (near) { const p = f.at(u, 0, 0.05); body(kit, p.x, p.z, 4.1, [[-0.25, 0.05, 0.05], [0, 0.2, 0.16, 0, 0.2], [0.3, 0.15, 0.14], [0.5, 0.17, 0.15, 0.06], [0.66, 0.05, 0.05, 0.08]], 7); for (const t of [-1, 1]) kit.fan([f.at(u + t * 0.1, 4.2, 0.01), f.at(u + t * 0.42, 4.55, 0.01), f.at(u + t * 0.4, 4.05, 0.01), f.at(u + t * 0.2, 3.9, 0.01)], f.out); }
      f.block(A + s * 3.68 - 0.12, A + s * 3.68 + 0.12, foot, BEAM, -0.6, -0.1);
      // over the beam the piers go on up to the arch
      const w = 0.16, top = (v: number) => BEAM + 1.9 * Math.sqrt(1 - ((v - A) / 3.8) ** 2) - 0.02; f.block(u - w, u + w, BEAM + 0.2, top(u + s * w), -0.6, -0.14);
    }
    // the middle light is square-headed under a small broken gable with a shell
    f.block(A - 1.2, A + 1.2, 6.2, 6.34, -0.6, -0.12); if (near) { for (const s of [-1, 1]) roll(f, [[A + s * 1.1, 6.34], [A + s * 0.7, 6.48], [A + s * 0.38, 6.68]], 0.14, -0.4, -0.06); const c = f.at(A, 6.36, -0.2); for (let k = 0; k < 6; k++) { const p = (j: number, d: number) => f.at(A - Math.cos(j / 6 * Math.PI) * 0.27, 6.36 + Math.sin(j / 6 * Math.PI) * 0.3, d); kit.tri(c, p(k, k % 2 ? -0.05 : -0.2), p(k + 1, k % 2 ? -0.2 : -0.05), f.out); } }
    if (near) for (const [a, b, m] of [[A - 3.2, A - 1.9, 'azulejo'], [A - 0.95, A + 0.95, 'rose'], [A + 1.9, A + 3.2, 'azulejo']] as const) { const g = (a + b) / 2; kit.material = m; f.panel(a + 0.25, b - 0.25, BEAM + 0.3, BEAM + 0.75, -0.58); kit.material = 'iron'; for (let i = 0; i <= 4; i++) { const u = a + (b - a) * i / 4; if (g === A) f.panel(u - 0.015, u + 0.015, BEAM + 0.2, BEAM + 1.16, -0.57); else upright(f, arch, n, u - 0.015, u + 0.015, BEAM + 0.2, -0.57); } }
    // three shop openings: doors in the middle, low panels and glass at the sides
    kit.material = 'door'; for (const u of [A - 2.7, A + 2.7]) f.block(u - 0.88, u + 0.88, SILL, SILL + 0.6, -0.6, -0.5); for (const u of [A - 0.88, A - 0.05, A + 0.78]) f.block(u, u + 0.1, SILL, BEAM, -0.6, -0.5); f.block(A - 0.88, A + 0.88, 3.1, 3.22, -0.6, -0.5); f.block(A - 0.88, A + 0.88, SILL, SILL + 0.5, -0.6, -0.53);
    // the board with the name between scrolls, two roundels with a cross in a rope
    kit.material = STONE; f.block(A - 2.35, A + 2.35, 7.84, 8.14, 0, 0.12); for (const s of [-1, 1]) { disc(f, A + s * 2.45, 7.99, 0.19, 0, 0.15, near ? 10 : 6); const u = s < 0 ? -2.45 : 5.25; ovalRing(f, u, 7.42, [[0.575, 0.575, 0], [0.55, 0.55, 0.12], [0.46, 0.46, 0.12], [0.42, 0.42, 0.03]], near ? 16 : 8); if (near) { f.block(u - 0.05, u + 0.05, 7.12, 7.72, 0, 0.07); f.block(u - 0.3, u + 0.3, 7.37, 7.47, 0, 0.07); } }
    // the rope across the front, the upper lights with their colonnettes and drip knobs, the cornice of carved squares
    kit.material = STONE; if (near) rope(kit, f.at(-OUT, LINE, 0.08), f.at(OUT + 0.1, LINE, 0.08), 0.13, 0.36); else f.block(-OUT, OUT, LINE - 0.12, LINE + 0.12, 0, 0.16);
    kit.material = WALL; pierced(f, -OUT, OUT, LINE, EAVES, [twins.flat()], detail, { back: 'glass', reveal: STONE, trim: near ? STONE : undefined, w: 0.09, depth: 0.3 });
    kit.material = STONE; for (const [a, b] of [[-2.25, -0.95], [-0.05, 2.55], [3.45, 4.75]]) { f.block(a - 0.1, b + 0.1, 9.24, 9.42, 0, 0.18); if (near) for (const u of [a - 0.02, b + 0.02]) { const p = f.at(u, 0, 0.1); turned(kit, p.x, p.z, [[0.1, 9.42], [0.055, 9.55], [0.055, 11.1], [0.1, 11.25], [0.1, 11.4]], 6); const q = f.at(u, 9.14, 0.1); knob(kit, q.x, q.y, q.z, 0.09, 0.12); } }
    for (const g of twins) if (near) { const p = f.at((g[0].u + g[1].u) / 2, 0, 0.02); turned(kit, p.x, p.z, [[0.08, 9.42], [0.045, 9.55], [0.045, 11.1], [0.09, 11.3]], 6); }
    f.block(-OUT, OUT, 12.1, 12.22, 0, 0.14); if (near) for (const [u] of along([[-OUT, 0], [OUT, 0]], 0.42)) boss(f, u, 12.36, 0.13, 0, 0.1, Math.PI / 4);
    },
};

// Rua Martins de Carvalho, survey 74. The grey cover and the low aisle
// against the south wall are visible in 2021–25, not on the old plans.
function currentAisle(kit: MeshKit, ground: Parameters<Builder>[2], detail: Detail, foot: number) {
  const outer=8.6, end=15.45, rad=outer-OUT;
  const side=facade(kit,outer,0,1,0);
  const lights=[6.45,12.05].map(u=>hole(u,2.52,ground(outer,-u)+.68,6.52));
  kit.material='white';
  pierced(side,rad,end,foot,8.12,[lights],detail,{trim:STONE,reveal:STONE,back:'glass',depth:.45,w:.21});
  if(detail===0) for(const q of lights) {
    kit.material='iron';
    for(const a of [-.84,-.42,0,.42,.84]) side.block(q.u+a-.026,q.u+a+.026,q.y0,
      q.spring+Math.sqrt(q.half*q.half-a*a),-.45,-.39);
    for(const y of [q.y0+.65,q.spring]) side.block(q.u-q.half,q.u+q.half,y,y+.055,-.45,-.39);
    kit.material=STONE;side.block(q.u-1.51,q.u+1.51,q.y0-.15,q.y0,0,.19);
  }
  kit.material='white';
  side.block(rad,end,8.12,8.75,-.21,0);
  kit.material=STONE;
  side.block(rad,end,7.89,8.12,-.22,.13);
  side.block(rad,end,8.75,8.86,-.25,.09);
  if(detail===0) for(let j=0;j<20;j++){
    kit.material='stoneDark';
    side.fill(hole(rad+.35+j*.67,.47,8.16,8.69),.012,6);
  }
  kit.material='lead';flat(kit,[OUT,-end,outer,-rad],8.17);
  kit.material='white';kit.box(7.84,-10.65,8.12,10.38,.29,.32);
  kit.material=STONE;kit.box(7.84,-10.65,10.38,10.51,.39,.42);
  // Quarter-round lead hood and glazed frames on the corner of the square.
  const n=detail===2?4:9,step=Math.PI/2/n;
  const p=(angle:number,y:number,r:number)=>v3(OUT+r*Math.sin(angle),y,-rad+r*Math.cos(angle));
  for(let j=0;j<n;j++){
    const a=step*j,b=a+step,t=(a+b)/2,c=p(t,0,rad*Math.cos(step/2)),w=rad*Math.sin(step/2);
    const f=facade(kit,c.x,c.z,Math.sin(t),Math.cos(t));
    kit.material=STONE;f.panel(-w,w,foot,2.02,0);
    kit.material='glass';f.panel(-w,w,2.02,4.1,0);
    kit.material='lead';
    if(detail<2){
      f.block(-w,-w+.068,2.02,4.12,-.04,.05);
      f.block(-w,w,3.52,3.6,-.04,.05);
    }
    f.block(-w,w,4.1,4.29,-.06,.08);
    kit.quad(p(a,4.29,rad),p(b,4.29,rad),p(b,5.04,.49),p(a,5.04,.49),v3(0,1,0));
    kit.fan([p(a,5.04,.49),p(b,5.04,.49),p(0,5.04,0)],v3(0,1,0));
  }
  kit.material='white';facade(kit,OUT,-rad,0,1).panel(0,rad,4.29,8.75,0);
  kit.material='lead';kit.box(0,-7.72,EAVES-.02,12.68,OUT+.05,7.73);
  if(detail===0) for(let j=1;j<24;j++) kit.box(-OUT+j*.56,-7.72,12.68,12.715,.019,7.7);
  wing(kit,[-4.3,-23.5,.9,-15.45],12.64,12.85,ground,detail,
    {faces:'bl',tile:'lead',long:'z',ends:['open','open'],over:.07,foot});
  wing(kit,[.9,-23.5,OUT,-15.45],12.8,14.23,ground,detail,
    {faces:'bl',tile:'tileOld',long:'z',ends:['hip','hip'],over:.15,foot});
  kit.material='white';
  pierced(facade(kit,OUT,-19.475,1,0),-4.025,4.025,foot,12.8,
    [[-2.6,.4,3.2].map(u=>hole(u,.9,5.58,6.98,0))],detail,{back:'glass',trim:STONE,w:.14,depth:.25});
  kit.material='white';kit.box(8.35,-15.52,foot,8.75,.26,.07);
  facade(kit,OUT,-15.45,0,-1).panel(-rad,0,foot,8.75,0);
}

/** look: front ('slits' | 'baroque' | 'shops' | 'cafe'). The front's left end stands behind the south tower of Santa Cruz. */
export const saoJoaoCruz: Builder = (kit, it, ground, detail, year) => {
  const state = String(it.look?.front ?? 'slits'), foot = under(ground, [-OUT, -23.5, OUT, 0]), old = state === 'slits', wall = 'white';
  const present=year===2026 && state==='cafe';
  const nave: Box = [-OUT, present ? -15.45 : -14.4, OUT, 0];
  for (const [i, { f, half }] of boxFaces(kit, ...nave).entries()) {
    kit.material = wall;
    if (i === 0) FRONTS[state](f, foot, ground, detail);
    else if (present && i===1) f.panel(-half,half,foot,EAVES,0);
    else pierced(f, -half, half, foot, EAVES, i === 1 ? [[-3.6, 1.6].map((u) => old ? hole(u, 0.5, 7, 9) : hole(u, 1.1, 7.4, 9.4, 0))] : [], detail, { back: 'glass', trim: STONE, w: 0.16, depth: 0.3 });
    if (detail < 2) { kit.material = STONE; f.block(-half, half, EAVES - 0.32, EAVES - 0.02, 0, 0.26); if (i === 0) f.block(half - 0.75, half, foot, EAVES - 0.32, 0, 0.1); if (i === 1) f.block(-half, -half + 0.75, foot, EAVES - 0.32, 0, 0.1); }
  }
  if (present) return currentAisle(kit,ground,detail,foot);
  // before the café its roof climbed from the street to the wall of the monastery's nave, its ridge square to it, some 17.7 m over that church's sill (photographs of 1869 and about 1880); how it ended on the south, a guess
  if (state === 'cafe') tiled(kit, nave, EAVES, 14.9, 'z', detail, { ends: ['hip', 'hip'], tile: 'tileOld', over: 0.42 }); else tiled(kit, nave, EAVES, 16.9, 'x', detail, { ends: ['gable', 'hip'], tile: 'tileOld', over: 0.42 });
  // the small chancel, the vestry and the low house behind them
  wing(kit, [-2.3, -18.4, 2.9, -14.4], 8.4, 9.9, ground, detail, { wall, tile: 'tileOld', long: 'z', ends: ['gable', 'open'], faces: 'brl', windows: 'l', rows: [[5.4, 7, 0.4]], foot, back: 'glass' });
  const back: Box = [2.9, -23.5, OUT, -14.4];
  for (const [i, { f, half }] of boxFaces(kit, ...back).entries()) if (i) { kit.material = wall; pierced(f, -half, half, foot, i === 3 ? 7.7 : 6.4, i === 1 ? [[-2.6, 0.4, 3.2].map((u) => hole(u, 0.9, 4, 5.4, 0))] : [], detail, { back: 'glass', trim: STONE, w: 0.14, depth: 0.25 }); }
  leanTo(kit, back, 'r', 6.4, 7.7, detail, { wall, tile: 'tileOld' });
};

/**
 * The convent of the Donas, São João Baptista, north of the first Santa Cruz: Alarcão's plan and section (2022, fig. 23), by his own words
 * "highly hypothetical", for nothing of it is left and no one describes it. One storey round a small cloister, two on the east; a walled yard
 * on the north (left as one stands before it). It was pulled down in 1528-30 for the monastery's gate court.
 */
export const donasConvent: Builder = (kit, _it, ground, detail) => {
  const x0 = -6.4, x1 = 20.4, foot = under(ground, [-20.4, -31, 20.4, 0]), m = { wall: 'plaster', foot, back: 'dark', trim: STONE, arched: true };
  const low = [[1.8, 3, 0.28]] as const;
  // the range on the square, with its gate and the door for carts; those on the north and the south; the dormitory over a vaulted hall
  wing(kit, [x0, -8.4, x1, 0], 6.1, 7.7, ground, detail, { ...m, long: 'x', ends: ['gable', 'gable'], rows: [[3.4, 4.6, 0.26]], bay: 5 });
  wing(kit, [x0 + 0.5, -24.3, -1.9, -8.4], 5.9, 7.2, ground, detail, { ...m, long: 'z', ends: ['open', 'open'], faces: 'lr', windows: 'l', rows: low, bay: 5.2, reach: [0.1, 2.9] });
  wing(kit, [14.2, -24.3, x1 - 0.5, -8.4], 5.9, 7.4, ground, detail, { ...m, long: 'z', ends: ['open', 'open'], faces: 'lr', windows: 'r', rows: low, bay: 5.2, reach: [0.1, 3.4] });
  wing(kit, [x0, -31, x1, -24.3], 9.9, 11.7, ground, detail, { ...m, long: 'x', ends: ['gable', 'gable'], windows: 'fl', rows: [[7.2, 8.6, 0.3]], bay: 4.2 });
  cloister(kit, [1.3, -21.1, 10.8, -11.6], detail, { bays: [3, 3], walk: 3.2, arch: 'pointed', top: 4.4, roofTop: 5.6, stone: 'stoneOld' });
  const f = facade(kit, 0, 0, 0, 1);
  // (carts come in level from the square, whatever the floor within)
  for (const [u, w, cart] of [[17.6, 1.7, 0], [-3.8, 2.3, 1]]) { const y = cart ? Math.max(-1, Math.min(0, ground(u, 0.3))) : 0, o = hole(u, w, y, 2.9); if (detail < 2) { kit.material = 'door'; f.fill(o, 0.07, 6); hood(f, o, 0.26, 0.12, detail, STONE, true); } if (!cart) flight(f, u, w / 2 + 0.2, 0, ground, detail, { landing: 0.4 }); }
  // the yard of the Donas behind its wall, its gate at the foot of it: the square lies a metre lower there
  kit.material = 'rough';
  for (const b of [[-20.4, -0.5, x0, 0], [-20.4, -31, -19.9, -0.5], [-19.9, -31, x0, -30.5]] as Box[]) { for (const { f: g, half } of boxFaces(kit, ...b)) g.panel(-half, half, foot, 3, 0); flat(kit, b, 3); }
  if (detail < 2) { const g = facade(kit, -13.4, 0, 0, 1), y = Math.max(-2.5, Math.min(0.4, ...[-14.5, -13.4, -12.3].map((u) => ground(u, 0.3)))), o = hole(0, 2.2, y, y + 2.4, 0); kit.material = 'door'; g.fill(o, 0.06, 2); }
};

/**
 * The "Arco do Correio": a covered way on an arch, two rooms high, from the end of the monks' dormitory to the infirmary where the prior lived. Its two
 * faces by A. A. Gonçalves's drawings of them (sites/coimbra-timeline/images/coimbra/c1890-arco-do-correio-*.png): one low round arch, a square window over it on each
 * floor. It was pulled down in 1888 (Lobo 2022, pp. 20-21). How long it was follows from the two houses it joined.
 */
export const archWay: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, H = w / 2, foot = under(ground, [-H, -d, H, 0]), arch = hole(0, 3.4, foot, 4.9, 1.2), eaves = h - 1.6;
  for (const s of [1, -1]) {
    const f = facade(kit, 0, s > 0 ? 0 : -d, 0, s); kit.material = 'plaster';
    if (detail === 2) { f.panel(-H, -1.7, foot, 4.6, 0); f.panel(1.7, H, foot, 4.6, 0); f.panel(-H, H, 4.6, eaves, 0); kit.material = 'glass'; for (const y of [6.2, 9]) f.panel(-0.5, 0.5, y, y + 1.4, 0.05); continue; }
    f.wall(-H, H, foot, 5.6, [arch], detail ? 5 : 9, { depth: d / 2 + 0.02, reveal: 'plaster' }); kit.material = STONE; f.surround({ ...arch, y0: Math.max(foot, -0.2) }, 0.3, 0.1, detail ? 5 : 9, true);
    const top = [6.2, 9].map((y) => hole(0, 1, y, y + 1.5, 0)); kit.material = 'plaster'; pierced(f, -H, H, 5.6, eaves, top.map((o) => [o]), detail, { back: 'glass', reveal: STONE, depth: 0.25 }); for (const o of top) frame(f, o, 0.16, 0.06);
  }
  for (const s of [-1, 1]) { const g = facade(kit, s * H, -d / 2, s, 0); kit.material = 'plaster'; g.panel(-d / 2, d / 2, foot, eaves, 0); }
  if (detail === 2) flat(kit, [-H, -d, H, 0], 4.6, v3(0, -1, 0));
  tiled(kit, [-H, -d, H, 0], eaves, h, 'x', detail, { ends: ['gable', 'gable'], wall: 'plaster', over: 0.3 });
};
export const CRUZ_PARISH: Record<string, Builder> = { archWay, saoJoaoCruz, donasConvent, santaCruzForecourt, santaCruzWalls };
