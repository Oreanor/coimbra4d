import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { MeshKit, type Builder } from '../build.ts';
import type { Ground } from '../city.ts';
import { turned } from './medievalKit.ts';
import { flat, hole, leanTo, pierced, pyramid, tiled, under, type Box, type Hole } from './medievalParts.ts';
import { balcony, boxFaces, crossOn, facade, finial, front, portal, round, shaped, steps, v3, window, wing, type Detail, type Facade, type Row, type Skin } from './modernParts.ts';

/**
 * The head of the church of São Domingos in Rua da Sofia, begun before 1560 and left at the transept in the later 16th century: its chancel
 * shows a flat back wall to the street. Off SIPA's plan and section of about 1940 at 1:100 (IPA.00002794, in Campos and Murtinho 2015, figs
 * 1-2), laid on today's outline: the chancel 15 m wide outside, a lower chapel on each side of it, a transept 33 m long, the walls of the
 * three aisles broken off 3.5 m beyond. Heights over a floor at the street of 1600. The street of 1940 is STREET m higher, and so is the floor
 * of the entries of 'garage' and 'shops': the walls are drawn as much lower over it, and stay where they were.
 *
 * look.state 'head': the wall to the street blind, with the arms of the dukes of Aveiro (Castro 1867: still whole) and a cross; no nave: the
 * transept's arches walled up, with a door (a guess, but the friars used it as their church). 'begun': as on Hoefnagel's view of about 1566:
 * the roofed chancel with its great arch open to the river, no transept yet, two lone pillars before it; their measures are guesses. 'garage': the front as photographed about 1940, three doors and
 * three windows broken through it, a house on each side before the chapels, sheds behind. 'shops': the shopping centre of 1981-89: the
 * same front, the cross put back in 1983, new walls behind it with a gable on Rua João de Ruão.
 */
type Kit = Parameters<Builder>[0];
const STONE = 'stone', MID = 0.46, HALF = 7.5, OUT = 16.6, CHAPEL = -3.85, CROSS = -15.55, WEST = -26.5, CORNICE = 18.7, APEX = 23.7, EAVES = 19.9, RIDGE = 22.3, STREET = 1.1;
const PLASTER: Skin = { wall: 'white', trim: STONE, roof: 'tile' }, ASHLAR: Skin = { wall: STONE, trim: STONE, roof: 'tile' };
const disc = (f: Facade, u: number, y: number, r: number, d: number, n: number) => f.kit.fan(Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2; return f.at(u + Math.cos(t) * r, y + Math.sin(t) * r, d); }), f.out);
/** A round window: a ring of stone standing out, the glass deep in it. */
function eye(f: Facade, u: number, y: number, r: number, detail: Detail, m = STONE) {
  const { kit, at } = f, n = [18, 10, 6][detail], q = (k: number, a: number, d: number) => { const t = k / n * Math.PI * 2; return at(u + Math.cos(t) * a, y + Math.sin(t) * a, d); };
  if (detail < 2) { kit.material = m; for (let k = 0; k < n; k++) { const c = q(k + 0.5, 1, 0).sub(at(u, y, 0)); kit.quad(q(k, r * 1.3, 0.12), q(k + 1, r * 1.3, 0.12), q(k + 1, r, 0.12), q(k, r, 0.12), f.out); kit.quad(q(k, r * 1.3, 0), q(k + 1, r * 1.3, 0), q(k + 1, r * 1.3, 0.12), q(k, r * 1.3, 0.12), c); kit.quad(q(k, r, 0.02), q(k + 1, r, 0.02), q(k + 1, r, 0.12), q(k, r, 0.12), c.clone().negate()); } }
  kit.material = 'glass'; disc(f, u, y, r, 0.02, n);
}
/** The arms of the dukes of Aveiro: a shield under a coronet. */
function arms(f: Facade, u: number, y: number, h: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f; kit.material = STONE;
  shaped(f, u, [[0.02, y], [h * 0.2, y + h * 0.1], [h * 0.31, y + h * 0.3], [h * 0.31, y + h * 0.72]], 0, 0.24);
  f.block(u - h * 0.34, u + h * 0.34, y + h * 0.76, y + h * 0.84, 0, 0.3); for (const k of detail ? [0] : [-1, 0, 1]) f.block(u + k * h * 0.22 - h * 0.05, u + k * h * 0.22 + h * 0.05, y + h * 0.84, y + h, 0, 0.26);
  if (detail) return;
  kit.material = 'stoneOld'; f.panel(u - h * 0.2, u + h * 0.2, y + h * 0.4, y + h * 0.64, 0.27);
}
/** The wall of the chancel to the street between its two corner piers, and the gable over it. */
function street(f: Facade, state: string, foot: number, detail: Detail, current = false) {
  const cornice=current ? 17.68 : CORNICE, apex=current ? 21.1 : APEX;
  const { kit } = f, u0 = MID - HALF, u1 = MID + HALF, T = detail === 2, open = state !== 'head' && state !== 'begun';
  kit.material = STONE;
  if (open) {
    const g = STREET, doors = [-3.7, 0, 3.7].map((u) => hole(MID + u, 2.5, g, g + (current ? 4.77 : 4))), lights = [-3.7, 0, 3.7].map((u) => hole(MID + u, 1.4, g + 5.4, g + 8.1, 0)), niche = state === 'shops';
    pierced(f, u0, u1, foot, g + (current ? 5.26 : 4.7), [doors], detail, { back: current ? 'dark' : 'door', reveal: STONE, trim: 'stoneOld', w: 0.24, depth: 0.5 });
    kit.material = STONE; pierced(f, u0, u1, g + (current ? 5.26 : 4.7), cornice, [niche ? [lights[0], lights[2]] : lights], detail, { back: 'glass', reveal: STONE, trim: 'stoneOld', w: 0.2, depth: 0.35 });
    if (!T) {
      kit.material = STONE; f.block(u0, u1, g + (current ? 5.06 : 4.5), g + (current ? 5.26 : 4.7), 0, 0.14);
      for (const [i, o] of lights.entries()) { const y = o.spring + 0.35, w = 1.05; kit.material = STONE; f.block(o.u - w, o.u + w, y, y + 0.2, 0, 0.36); shaped(f, o.u, i === 1 ? [[w, y + 0.2], [0, y + 0.95]] : [[w, y + 0.2], ...round(w, y + 0.2, 0.6, detail ? 2 : 6).slice(1)], 0, 0.3); if (i !== 1) { if (current) stoneRail(f,o.u,o.y0,detail); else balcony(f, o.u, 1.05, o.y0, STONE); } }
      if (current) {
        kit.material='iron';
        for(const arch of doors){
          for(let k=-6;k<=6;k++){
            const offset=k*.18, top=arch.spring+Math.sqrt(arch.half**2-offset**2);
            f.block(arch.u+offset-.025,arch.u+offset+.025,g,top-.04,-.2,-.12);
          }
          f.block(arch.u-arch.half,arch.u+arch.half,arch.spring-.045,arch.spring+.045,-.2,-.11);
        }
      }
      // the middle one was made into a frame for the arms when the centre was built
      if (niche) { kit.material = STONE; f.block(lights[1].u - 0.95, lights[1].u + 0.95, lights[1].y0 - 0.2, lights[1].y0, 0, 0.3); arms(f, lights[1].u, lights[1].y0 + 0.1, 2.5, detail); }
      else balcony(f, lights[1].u, 1.05, lights[1].y0, STONE);
    }
  } else { f.panel(u0, u1, foot, cornice, 0); arms(f, MID, 10.2, 4.2, detail); if (!T) { kit.material = STONE; f.block(u0, u1, foot, 1.5, 0, 0.18); } }
  // the gable, its raking moulding, the round window at its foot
  kit.material = STONE; shaped(f, MID, [[HALF, cornice], [0, apex]], -0.8, 0, true);
  if (!T) for (const s of [-1, 1]) kit.beam(f.at(MID + s * (HALF - 0.4), cornice + 0.35, -0.3), f.at(MID, apex + 0.12, -0.3), 1.15, 0.34, v3(0, 1, 0));
  eye(f, MID, current ? 17.96 : cornice - 0.6, current ? .85 : 1.15, detail);
  // a pier up each corner, broken forward, with a cornice, a pedestal and a ball
  for (const s of [-1, 1]) {
    const a = s < 0 ? u0 - 0.12 : u1 - 1.3, b = a + 1.42; kit.material = STONE;
    if (T) { f.block(a, b, foot, cornice + 0.9, -1.4, 0.2); continue; }
    f.block(a, b, foot, cornice - 1.1, -1.4, 0.2); f.block(a - 0.12, b + 0.12, cornice - 1.1, cornice - 0.85, -1.5, 0.34); f.block(a, b, cornice - 0.85, cornice - 0.4, -1.4, 0.24); f.block(a - 0.42, b + 0.42, cornice - 0.4, cornice, -1.7, 0.62);
    f.block(a + 0.2, b - 0.2, cornice, cornice + 1.5, -1.1, 0); f.block(a + 0.08, b - 0.08, cornice + 1.5, cornice + 1.7, -1.2, 0.1);
    const p = f.at((a + b) / 2, 0, -0.55), y = cornice + 1.7, n = detail ? 5 : 9; turned(kit, p.x, p.z, [[0.2, y], [0.16, y + 0.12], [0.36, y + 0.32], [0.45, y + 0.56], [0.34, y + 0.82], [0, y + 0.98]], n);
  }
  if (state !== 'garage') { kit.material = STONE; crossOn(f, MID, apex + 0.2, 1.5, -0.3, detail); }
}
/** A plain house of three floors before a chapel. Its doors go down to the pavement, their heads in one line. */
function house(kit: Parameters<Builder>[0], box: Box, eaves: number, land: Parameters<Builder>[2], detail: Detail, faces: Record<string, Row[]>, hide: string, step = 2.7) {
  const g = STREET, low = Math.max(g - 0.7, Math.min(g + 0.05, ...[0.1, 0.5, 0.9].map((t) => land(box[0] + (box[2] - box[0]) * t, box[3] + 0.4)))), rows: Row[] = [window(low, g + 2.75 - low, 0.6, { back: 'door', only: () => true, frame: 0.18 }), window(g + 4.7, 1.9, 0.55), window(g + 8.4, 1.8, 0.55)];
  wing(kit, { box, eaves, rise: 1.7, along: 'x', skin: PLASTER, rows, faces, hide, step, bands: [[g + 3.9, 0.18, 0.1]], cellar: false }, land, detail);
}
const head = (kit: Kit, state: string, ground: Parameters<Builder>[2], detail: Detail) => {
  const foot = under(ground, [-OUT, WEST - 3.5, OUT, 0]), T = detail === 2, now = state === 'shops', skin = now ? PLASTER : ASHLAR, x0 = MID - HALF, x1 = MID + HALF;
  street(facade(kit, 0, 0, 0, 1), state, foot, detail);
  // the chancel, its roof running into the transept's behind the gable
  wing(kit, { box: [x0, CROSS, x1, -0.7], eaves: CORNICE - 0.3, rise: 0, roof: 'none', skin: ASHLAR, rows: [], hide: 'fb', cellar: false, foot }, ground, detail);
  if (state !== 'begun') tiled(kit, [x0, CROSS - 5.4, x1, -0.7], CORNICE - 0.3, RIDGE - 0.1, 'z', detail, { ends: ['open', 'open'], wall: STONE, over: 0.3 });
  if (state === 'begun') {
    const f = facade(kit, 0, CROSS, 0, -1), mid = hole(-MID, 8.7, foot + 0.02, 17.4), n = [12, 8, 5][detail];
    tiled(kit, [x0, CROSS, x1, -0.7], CORNICE - 0.3, RIDGE - 0.1, 'z', detail, { ends: ['gable', 'open'], wall: STONE, over: 0.3 });
    kit.material = STONE; if (T) { f.panel(-x1, -x0, foot, CORNICE - 0.3, 0); kit.material = 'dark'; f.fill(mid, 0.05, 6); } else f.wall(-x1, -x0, foot, CORNICE - 0.3, [mid], detail ? 6 : 12, { depth: 2.4, reveal: STONE, back: 'dark' });
    if (!T) for (const s of [-1, 1]) { kit.material = 'stoneOld'; f.block(-MID + s * 5.1 - 0.55, -MID + s * 5.1 + 0.55, foot, 12.6, 0, 0.5); f.block(-MID + s * 5.1 - 0.7, -MID + s * 5.1 + 0.7, 12.6, 13.2, 0, 0.66); }
    // a chapel on each side, and the two pillars of the nave
    for (const s of [-1, 1]) {
      const box: Box = s < 0 ? [-OUT, CROSS, x0, CHAPEL] : [x1, CROSS, OUT, CHAPEL], x = MID + s * 5.4, z = CROSS - 9, y = Math.min(ground(x - 1, z), ground(x + 1, z)) - 0.3;
      wing(kit, { box, eaves: 11.6, rise: 2.7, along: 'z', roof: 'gable', skin: ASHLAR, rows: [], faces: { [s < 0 ? 'l' : 'r']: [window(6.4, 2.6, 0.65)], b: [window(0.05, 3, 0.8, { back: 'door', only: (i) => i === 0 })] }, hide: s < 0 ? 'r' : 'l', step: 40, over: 0.3, cellar: false, foot }, ground, detail);
      kit.material = 'stoneOld'; turned(kit, x, z, [[1.05, y], [1.05, y + 0.9], [0.82, y + 1.15], [0.78, y + 7.2], [0.95, y + 7.4], [0.95, y + 7.8], [0, y + 7.8]], n);
    }
    return;
  }
  // the transept: gables to the north and the south with a window high up
  const tall = [window(16.4, 1.9, 0.6)];
  wing(kit, { box: [-OUT, WEST, OUT, CROSS], eaves: EAVES, rise: RIDGE - EAVES, along: 'x', roof: 'gable', skin, rows: [], faces: { l: tall, r: now ? [] : tall, f: [], b: [] }, hide: now ? '' : 'b', step: 40, over: 0.3, cellar: false, foot }, ground, detail);
  const back = facade(kit, 0, WEST, 0, -1);
  if (now) {
    // the new end on Rua João de Ruão: white, a round window, three slits, a wide low one
    const e = facade(kit, OUT, (WEST + CROSS) / 2, 1, 0); eye(e, 0, 17.4, 0.8, detail);
    if (!T) for (const [u, w, y, h] of [[-1.6, 0.4, 11.6, 3], [0, 0.4, 12.1, 3.2], [1.6, 0.4, 11.6, 3], [0, 1.7, 3.4, 2.6]]) { kit.material = STONE; e.panel(u - w - 0.15, u + w + 0.15, y - 0.15, y + h + 0.15, 0.04); kit.material = 'glass'; e.panel(u - w, u + w, y, y + h, 0.07); }
  } else {
    // the arches to the aisles that were never built, walled up; u runs the other way on this side
    const arch = (u: number, w: number, y: number, top: number) => hole(u, w, y, top), sides = [arch(-11.15, 5.9, foot + 0.02, 10.95), arch(10.5, 5.9, foot + 0.02, 10.95)], mid = arch(-0.35, 8.7, foot + 0.02, 19.4);
    kit.material = STONE;
    if (!T) back.wall(-OUT, OUT, foot, EAVES, [sides[0], mid, sides[1]], detail ? 6 : 12, { depth: 0.5, reveal: STONE, back: state === 'garage' ? 'plaster' : 'rough' });
    else back.panel(-OUT, OUT, foot, EAVES, 0);
    if (state === 'head' && detail < 2) { const d = facade(kit, 0, WEST + 0.5, 0, -1); portal(d, { u: mid.u, half: 1.1, top: 3.4, beam: 4.3, gable: 'none' }, STONE, detail); kit.material = 'glass'; for (const y of [8.5]) d.panel(mid.u - 0.9, mid.u + 0.9, y, y + 3.2, 0.06); kit.material = 'paving'; steps(d, mid.u, 1.6, 0, ground, detail, { landing: 1.2 }); }
    // the walls of the aisles and the two rows of arches, broken off
    for (const [u, w, top] of [[-OUT + 0.9, 1.8, 13], [OUT - 0.9, 1.8, 11.5], [6.44 - 0.1, 1.1, 15.5], [-5.63 + 0.1, 1.1, 14.6]] as const) {
      const n = T ? 1 : 4; for (let k = 0; k < n; k++) { const z1 = WEST - 3.5 * k / n, z0 = WEST - 3.5 * (k + 1) / n, y = top - k * (top > 14 ? 2.6 : 2.1) - (k % 2) * 0.7; kit.material = 'stoneOld'; for (const [i, { f, half }] of boxFaces(kit, u - w / 2, z0, u + w / 2, z1).entries()) if (i) f.panel(-half, half, foot, y, 0); kit.quad(v3(u - w / 2, y, z0), v3(u + w / 2, y, z0), v3(u + w / 2, y, z1), v3(u - w / 2, y, z1), v3(0, 1, 0)); }
    }
  }
  // a chapel on each side, lower
  for (const s of [-1, 1]) {
    const box: Box = s < 0 ? [-OUT, CROSS, x0, CHAPEL] : [x1, CROSS, OUT, CHAPEL], own = s < 0 ? 'l' : 'r', eaves = s < 0 ? 14.4 : 14.8;
    if (!now) wing(kit, { box: state === 'garage' ? [box[0], box[1], box[2], -7.6] : box, eaves: 11.6, rise: 2.7, along: 'z', roof: 'gable', skin: ASHLAR, rows: [], faces: { [own]: [window(6.4, 2.6, 0.65)] }, hide: (s < 0 ? 'r' : 'l') + 'b', step: 40, over: 0.3, cellar: false, foot }, ground, detail);
    if (state === 'head') continue;
    // the house on the street, and since the shopping centre the block behind it
    const b: Box = s < 0 ? [-OUT, now ? CROSS : -7.6, x0, -0.35] : [x1, now ? -5.6 : -7.6, OUT, -0.35], blank: Row[] = [];
    house(kit, b, eaves, ground, detail, { [own]: blank, b: blank }, s < 0 ? 'r' : 'l');
    if (now && s > 0) wing(kit, { box: [x1, CROSS, OUT, -5.6], eaves: 15.4, rise: 1.5, along: 'z', skin: { wall: 'wall', trim: STONE, roof: 'tile' }, rows: [window(STREET + 0.1, 3, 1.1, { back: 'glass' }), window(STREET + 4.6, 2.1, 0.6, { rail: true }), window(STREET + 8.2, 1.7, 0.6), window(STREET + 11.4, 1.7, 0.6)], faces: { f: [] }, hide: 'lb', step: 3.2, cellar: false, foot }, ground, detail);
  }
  if (state === 'garage') {
    // workshops in the unfinished aisles
    const b: Box = [-OUT + 1.8, WEST - 3.4, OUT - 1.8, WEST];
    leanTo(kit, b, 'b', 5.6, 6.8, detail, { wall: 'plaster' }); const f = facade(kit, 0, WEST - 3.4, 0, -1); kit.material = 'plaster';
    pierced(f, -OUT + 1.8, OUT - 1.8, foot, 5.6, [[-9, 0, 9].map((u) => hole(u, 3.6, Math.max(STREET - 1.5, Math.min(STREET, ground(-u, WEST - 3.8))), STREET + 3.6, 0))], detail, { back: 'door' });
  }
};

/** Rua da Sofia, plots 3292 and 362. The 2026 frontage shares the existing
 * monument ID. Local heights are relative to the old floor (20 m ASL).
 * See dossiers/today/rua-da-sofia/domingos.md for measurements and guesses. */
function stoneRail(f: Facade, x: number, y: number, detail: Detail) {
  const {kit} = f;
  kit.material = STONE;
  for (const h of [0, .9]) f.block(x-1.09, x+1.09, y+h-.12, y+h+.04, 0, .58);
  for (const s of [-1,1]) f.block(x+s-.09, x+s+.09, y, y+.88, 0, .55);
  for (let i=-3; i<=3; i++) {
    const p=f.at(x+i*.255, 0, .44);
    if (detail === 0) turned(kit, p.x, p.z, [[.09,y],[.065,y+.25],[.095,y+.37],[.052,y+.64],[.08,y+.82]], 6);
    else f.block(x+i*.255-.05, x+i*.255+.05, y, y+.88, .37, .49);
  }
}

function todayDominican(kit: Kit, ground: Parameters<Builder>[2], detail: Detail) {
  const foot=under(ground,[-OUT,WEST,OUT,0]), g=STREET, south=MID-HALF, north=MID+HALF;
  const blank=(box: Box, eaves: number, hide: string, skin=PLASTER) =>
    wing(kit,{box,eaves,rise:0,roof:'none',skin,rows:[],hide,cellar:false,foot,over:0},ground,detail);
  const F=facade(kit,0,0,0,1);
  street(F,'shops',foot,detail,true);

  // The crossing has two perpendicular ridges. Both long pitches run
  // into the valley, unlike the former gable protruding above the front.
  blank([south,-14.1,north,-.7],17.55,'fb',ASHLAR);
  tiled(kit,[south,-20.4,north,-.7],17.55,20.49,'z',detail,{ends:['open','open'],over:.12});
  wing(kit,{box:[-14.65,-26.35,16.3,-14.1],eaves:17.75,rise:2.74,roof:'gable',along:'x',
    skin:PLASTER,rows:[],faces:{l:[window(15.3,1.3,.5)]},over:.12,cellar:false,foot},ground,detail);
  const end=facade(kit,16.3,-20.2,1,0);
  eye(end,0,16.48,.86,detail);
  if (detail<2) {
    for (const [u,w,y,h] of [[-1.55,.37,11.1,3],[0,.4,11.65,3.2],[1.55,.37,11.1,3],[0,1.65,3.5,2.65]]) {
      kit.material=STONE; end.panel(u-w-.14,u+w+.14,y-.14,y+h+.14,.04);
      kit.material='glass'; end.panel(u-w,u+w,y,y+h,.075);
    }
    // Raised rectangular lights on both slopes and a flush light near the end.
    for(const [a,b,z,t,top] of [[2.25,5.32,-19.35,-18.31,20.78],[3.58,5.25,-22.46,-21.5,20.68]]) {
      const rim=(y: number)=>[v3(a,y,z),v3(b,y,z),v3(b,y,t),v3(a,y,t)];
      kit.material=STONE; kit.loft(rim(19.2),rim(top),[false,true]);
      kit.material='glass'; flat(kit,[a+.08,z+.08,b-.08,t-.08],top+.025);
    }
    kit.material='glass';
    kit.quad(v3(11.25,18.55,-15.8),v3(13.45,18.55,-15.8),v3(13.45,19.02,-16.85),v3(11.25,19.02,-16.85),v3(0,1,.45));
  }

  // Plot 3292. A narrow entrance left of three shop windows. Only the
  // middle door of the top row has a balcony.
  const pink: Skin={...PLASTER,wall:'rose'};
  const left=facade(kit,0,-.08,0,1);
  kit.material=pink.wall;
  const shop=[hole(-15.84,1.02,g,g+2.55,0),...[-14.09,-11.46,-8.84].map(x=>hole(x,2.22,g+.06,g+2.55,0))];
  pierced(left,-16.53,south,foot,g+2.92,[shop],detail,{back:'glass',reveal:STONE,trim:STONE,w:.095,depth:.2});
  const rows: Row[]=[window(4.75,1.65,.53),window(7.31,1.65,.53),
    window(9.92,1.65,.53,{only:i=>i!==1}),window(9.37,2.2,.56,{only:i=>i===1,rail:true})];
  front(left,-16.53,south,g+2.92,12.05,rows,pink,detail,{n:3,cellar:false});
  blank([-16.53,-2.14,south,-.08],12.05,'frb',pink);
  leanTo(kit,[-16.53,-2.14,south,-.08],'f',12.05,12.51,detail,{wall:'rose',over:.08});
  blank([-16.53,-5.13,south,-2.14],13.81,'r',pink);
  leanTo(kit,[-16.53,-5.13,south,-2.14],'f',13.81,14.67,detail,{wall:'rose',over:.06});
  blank([-16.53,-13.95,south,-5.13],11.13,'fr',pink);
  tiled(kit,[-16.53,-13.95,south,-5.13],11.13,12.76,'z',detail,{tile:'gravel',wall:'rose',over:.04});
  if (detail<2) {
    kit.material='timberDark';
    for (const o of shop) left.block(o.u-.035,o.u+.035,o.y0,o.spring,-.195,-.11);
    kit.material=STONE;left.block(-16.53,south,11.9,12.08,0,.2);
  }

  // North corner in fig. 4. Three bays towards Sofia and a narrow,
  // nearly blind return before the four-storey range on the side street.
  const right=facade(kit,0,-.29,0,1);
  front(right,north,16.3,foot,13.3,[window(g+.02,2.9,.61,{back:'glass'}),
    window(5.3,2.05,.55),window(9.18,2.03,.55)],PLASTER,detail,{n:3,cellar:false});
  const corner=facade(kit,16.3,-2.83,1,0);
  front(corner,-2.54,2.54,foot,13.3,[4.96,8.6,12.02].map(y=>window(y,.53,.27,{frame:.08})),PLASTER,detail,{n:1,cellar:false});
  leanTo(kit,[north,-5.37,16.3,-.29],'f',13.3,14.84,detail,{over:.07});
  if(detail<2){
    kit.material=STONE;
    for(const y of [4.57,8.35,12.85]) {
      right.block(north,16.32,y,y+.15,0,.1);
      corner.block(-2.54,2.54,y,y+.15,0,.1);
    }
    for(let i=0;i<18;i++)right.block(north+.16+i*.45,north+.39+i*.45,13,13.28,0,.055);
    for(const [x,z,r] of [[9.13,-1.49,.25],[11.18,-2.45,.49],[14.12,-1.65,.27]]){
      const a=13.3+(-z-.29)*.303+.04;
      kit.material='glass';
      kit.quad(v3(x-r,a-r*.303,z+r),v3(x+r,a-r*.303,z+r),v3(x+r,a+r*.303,z-r),v3(x-r,a+r*.303,z-r),v3(0,1,.303));
    }
  }
  const side=facade(kit,16.3,-9.735,1,0);
  front(side,-4.365,4.365,foot,14.68,[window(g+.03,3,.85,{back:'glass'}),window(4.92,2.2,.61),
    window(8.35,1.82,.58),window(11.74,1.78,.58)],{...PLASTER,wall:'limeGrey',trim:'white'},detail,{n:3,cellar:false});
  if(detail<2)balcony(side,0,4.17,4.92,STONE,.52);
  leanTo(kit,[north,-14.1,16.3,-5.37],'r',14.68,17.12,detail,{wall:'limeGrey',over:.12});
}

export const dominicanHead: Builder = (kit, it, ground, detail, year) => {
  const state = String(it.look?.state ?? 'head'); if (state === 'head' || state === 'begun') { head(kit, state, ground, detail); return; }
  const own = new MeshKit(), land = (x: number,z: number) => ground(x,z)+STREET;
  if (it.id === 'sao-domingos' && year === 2026 && state === 'shops') todayDominican(own,land,detail);
  else head(own,state,land,detail);
  for (const [matter, geometry] of own.finish()) { const p = geometry.getAttribute('position'), at = (i: number) => v3(p.getX(i), p.getY(i) - STREET, p.getZ(i)); kit.material = matter; for (let i = 0; i < p.count; i += 3) kit.tri(at(i), at(i + 1), at(i + 2)); }
};

/** A bell tower of a church front: a square box from the ground, its own openings on the front, one arch for a bell on every side. */
function bellTower(kit: Kit, u: number, r: number, foot: number, top: number, front: Hole[][], bell: Hole, detail: Detail, cap: 'dome' | 'flat', peak: number) {
  const box: Box = [u - r, -2 * r, u + r, 0];
  for (const [i, { f, half }] of boxFaces(kit, ...box).entries()) {
    kit.material = STONE; pierced(f, -half, half, foot, top, [...(i ? [] : front), [bell]], detail, { back: 'dark', reveal: STONE, depth: 0.5 });
    if (detail < 2) { kit.material = STONE; f.block(-half - 0.3, half + 0.3, top - 0.35, top, 0, 0.32); if (detail === 0) f.surround(bell, 0.22, 0.1, 8); }
  }
  kit.material = STONE; flat(kit, [box[0] - 0.3, box[1] - 0.3, box[2] + 0.3, box[3] + 0.3], top);
  const m = -r, n = detail ? 6 : 12; if (cap === 'dome') turned(kit, u, m, [[r * 0.86, top], [r * 0.84, top + 0.3], [r * 0.6, top + 0.9], [r * 0.2, top + 1.25], [0, top + 1.5]], n); else pyramid(kit, [u - r + 0.3, -2 * r + 0.3, u + r - 0.3, -0.3], top, top + 0.7, 0, detail);
  for (const a of [-1, 1]) for (const b of [-1, 1]) finial(kit, u + a * (r - 0.15), m + b * (r - 0.15), top, peak - top, detail);
}
/** A tall flat pier on a pedestal. */
function pier(f: Facade, u: number, w: number, foot: number, base: number, top: number, detail: Detail) {
  if (detail === 2) return;
  f.kit.material = STONE; f.block(u - w, u + w, foot, top, 0, 0.26);
  if (detail === 0) { f.block(u - w - 0.12, u + w + 0.12, foot, base, 0, 0.4); f.block(u - w - 0.2, u + w + 0.2, base, base + 0.22, 0, 0.5); f.block(u - w - 0.14, u + w + 0.14, top - 0.5, top, 0, 0.42); }
}
/** The nave behind such a front with the lower chapels along it and a narrower choir: x of its sides and of its axis, half the nave, back to `long`. */
function body(kit: Kit, o: { x0: number; x1: number; axis: number; n: number; long: number; eaves: number; ridge: number; side: number; choir: number; from: number; /** where the chapels begin, behind the towers */ flank?: number }, ground: Parameters<Builder>[2], detail: Detail) {
  const { x0, x1, axis: x, n, long, eaves, ridge, side, choir } = o, end = -long * 0.76, foot = under(ground, [x0, -long, x1, 0]), high = Math.min(eaves - 2.6, side + 1.8), rows = [window(Math.min(high + 0.5, eaves - 2.3), 1.7, 0.6)];
  wing(kit, { box: [x - n, end, x + n, -o.from], eaves, rise: ridge - eaves, along: 'z', roof: 'gable', skin: PLASTER, rows, faces: { b: [], f: [] }, step: 5.6, cellar: false, foot }, ground, detail);
  for (const s of [-1, 1]) {
    const z = -(o.flank ?? o.from), b: Box = s < 0 ? [x0, end, x - n, z] : [x + n, end, x1, z]; if (b[2] - b[0] < 0.6) continue;
    wing(kit, { box: b, eaves: side, rise: 0, roof: 'none', skin: PLASTER, rows: [window(side * 0.55, 1.6, 0.5)], faces: { b: [], f: [] }, hide: s < 0 ? 'r' : 'l', step: 5.6, cellar: false, foot }, ground, detail);
    leanTo(kit, b, s < 0 ? 'l' : 'r', side, high, detail);
  }
  wing(kit, { box: [x - n * 0.86, -long, x + n * 0.86, end + 0.4], eaves: choir, rise: Math.min(3, n * 0.5), along: 'z', skin: PLASTER, rows: [window(choir * 0.6, 1.8, 0.55)], faces: { b: [] }, hide: 'f', step: 6, cellar: false, foot }, ground, detail);
}
/** The gable between the towers, with its raking moulding and a cross. */
function gable(f: Facade, u: number, half: number, y: number, apex: number, cross: number, detail: Detail) {
  const { kit, at } = f; kit.material = STONE; shaped(f, u, [[half, y], [0, apex]], -0.8, 0, true);
  if (detail < 2) for (const s of [-1, 1]) kit.beam(at(u + s * (half - 0.1), y + 0.22, -0.3), at(u, apex + 0.16, -0.3), 1.1, 0.32, v3(0, 1, 0));
  kit.material = STONE; crossOn(f, u, apex + 0.2, cross, -0.3, detail);
}
/** A half-round window of the kind the Romans had in their baths, cut by two uprights. */
function lunette(f: Facade, u: number, y: number, r: number, detail: Detail) {
  if (detail === 2) return;
  const o = { u, half: r, y0: y, spring: y + 0.01, rise: r }; f.kit.material = 'glass'; f.fill(o, 0.03, detail ? 4 : 10); f.kit.material = STONE; f.surround(o, 0.2, 0.12, detail ? 4 : 10, true); f.block(u - r - 0.2, u + r + 0.2, y - 0.22, y, 0, 0.16);
  if (detail === 0) for (const s of [-1, 1]) f.block(u + s * r * 0.36 - 0.09, u + s * r * 0.36 + 0.09, y, y + r * 0.9, 0, 0.09);
}
/** A saint in a niche. */
function saint(f: Facade, u: number, y: number, h: number, detail: Detail) {
  if (detail === 2) return;
  const { kit } = f; kit.material = 'stoneDark'; f.fill({ u, half: h * 0.3, y0: y, spring: y + h * 0.78, rise: h * 0.3 }, 0.03, detail ? 3 : 7); if (detail) return;
  kit.material = STONE; f.block(u - h * 0.4, u + h * 0.4, y - 0.2, y, 0, 0.4); const p = f.at(u, 0, 0.2); robed(kit, p.x, p.z, y, h * 0.92, detail);
}
const FACES: Record<string, (kit: Kit, W: number, long: number, ground: Parameters<Builder>[2], detail: Detail) => void> = {
  // Carmo, finished in 1597: a tower on each side, between them an open porch with a tall arch and two flat openings, a gable with a niche
  carmo(kit, W, long, ground, detail) {
    const H = W / 2, r = 2.25, foot = under(ground, [-H, -long, H, 0]), f = facade(kit, 0, 0, 0, 1), C = H - 2 * r, y = 0.5, line = 15.1;
    body(kit, { x0: -H, x1: H, axis: 0, n: 6.4, long, eaves: 16.6, ridge: 20.4, side: 9.4, choir: 13, from: 1.4, flank: 2 * r }, ground, detail);
    for (const s of [-1, 1]) {
      const own = { u: s * (H - r) }; bellTower(kit, own.u, r, foot, 21.2, [[hole(0, 2.7, y, 7.4)], [hole(0, 0.4, 12.4, 13.4, 0)]], hole(0, 1.7, 16.7, 20.4), detail, 'dome', 23.4);
      const q = facade(kit, own.u, 0, 0, 1); kit.material = STONE; for (const e of [-1, 1]) pier(q, e * (r - 0.35), 0.32, foot, 2.1, line - 0.55, detail);
    }
    kit.material = STONE;
    pierced(f, -C, C, foot, 9.1, [[hole(-4.35, 2.1, y, 6.5, 0), hole(0, 3.7, y, 8.6), hole(4.35, 2.1, y, 6.5, 0)]], detail, { back: 'dark', reveal: STONE, trim: 'stoneOld', w: 0.24, depth: 1 });
    kit.material = STONE; pierced(f, -C, C, 9.1, line, [[hole(-4.2, 1.7, 10.4, 13.4, 0), hole(0, 2.1, 10.2, 13.8, 0), hole(4.2, 1.7, 10.4, 13.4, 0)]], detail, { back: 'glass', reveal: STONE, trim: 'stoneOld', w: 0.22, depth: 0.4 });
    kit.material = STONE; f.panel(-C, C, line, 17, 0); kit.quad(v3(-C, line, -0.8), v3(C, line, -0.8), v3(C, 17, -0.8), v3(-C, 17, -0.8), v3(0, 0, -1)); gable(f, 0, C, 17, 21.5, 1.9, detail);
    if (detail < 2) {
      for (const u of [-2.5, 2.5]) pier(f, u, 0.32, foot, 2.1, 8.7, detail); kit.material = STONE;
      f.block(-C, C, 8.8, 9.2, 0, 0.42); f.block(-H - 0.3, H + 0.3, line - 0.5, line, 0, 0.62);
      for (const s of [-1, 1]) { lunette(f, s * 3.7, 15.9, 1.35, detail); kit.material = 'iron'; for (const u of [s * 4.35]) { f.block(u - 1.05, u + 1.05, y + 0.95, y + 1.02, -0.4, -0.34); if (detail === 0) for (let k = 0; k < 7; k++) f.block(u - 0.9 + k * 0.3, u - 0.87 + k * 0.3, y, y + 0.95, -0.39, -0.36); } }
      kit.material = 'glass'; f.panel(-0.65, 0.65, 15.7, 17.5, 0.03); kit.material = STONE; for (const [a, b, c, d] of [[-0.85, -0.65, 15.7, 17.7], [0.65, 0.85, 15.7, 17.7], [-0.65, 0.65, 17.5, 17.7]]) f.block(a, b, c, d, 0, 0.12);
      saint(f, 0, 18.2, 1.9, detail); kit.material = 'paving'; steps(f, 0, 2.3, y, ground, detail, { landing: 0.3 });
    }
  },
  // the Terceiros, first half of the 17th century: narrower, one great arch between two small ones
  terceiros(kit, W, long, ground, detail) {
    const H = W / 2, r = 1.95, foot = under(ground, [-H, -long, H, 0]), f = facade(kit, 0, 0, 0, 1), C = H - 2 * r, y = 0.15, line = 11.3;
    body(kit, { x0: -H, x1: H, axis: 0, n: 4.1, long, eaves: 13.2, ridge: 15.8, side: 9.2, choir: 10.6, from: 1.4, flank: 2 * r }, ground, detail);
    for (const s of [-1, 1]) {
      const u = s * (H - r); bellTower(kit, u, r, foot, 16.2, [[hole(0, 1.8, y, 5.5)], [hole(0, 1.15, 8.5, 10.4, 0)]], hole(0, 1.2, 12.7, 15.2), detail, 'flat', 18.2);
      const q = facade(kit, u, 0, 0, 1); saint(q, 0, 6.3, 1.6, detail); for (const e of [-1, 1]) pier(q, e * (r - 0.36), 0.33, foot, 2, line - 0.5, detail);
      if (detail === 0) { kit.material = 'iron'; for (const k of [-0.3, 0, 0.3]) q.block(k - 0.03, k + 0.03, 8.5, 10.4, -0.2, -0.14); }
    }
    kit.material = STONE;
    pierced(f, -C, C, foot, line, [[hole(0, 4.9, y, 7.4)], [hole(0, 1.35, 8.3, 10.4, 0)]], detail, { back: 'dark', reveal: STONE, trim: 'stoneOld', w: 0.24, depth: 0.9 });
    kit.material = STONE; f.panel(-C, C, line, 13.6, 0); kit.quad(v3(-C, line, -0.8), v3(C, line, -0.8), v3(C, 13.6, -0.8), v3(-C, 13.6, -0.8), v3(0, 0, -1)); gable(f, 0, C, 13.6, 16.6, 1.7, detail);
    if (detail < 2) { kit.material = STONE; f.block(-H - 0.3, H + 0.3, line - 0.45, line, 0, 0.55); kit.material = 'glass'; f.panel(-0.62, 0.62, 11.8, 13.5, 0.03); kit.material = STONE; for (const [a, b, c, d] of [[-0.82, -0.62, 11.8, 13.7], [0.62, 0.82, 11.8, 13.7], [-0.62, 0.62, 13.5, 13.7]]) f.block(a, b, c, d, 0, 0.12); }
  },
  // Graça, done in 1555: smooth stone on a landing of eight steps, a flat belfry of two bells in the plane of the front, on the college's side
  graca(kit, W, long, ground, detail) {
    const H = W / 2, foot = under(ground, [-H, -long, H, 3.6]), f = facade(kit, 0, 0, 0, 1), A = 1.15, L = 1.4, B = -H + 5.9, R = A + 7.2, T = detail === 2, line = 8.2;
    body(kit, { x0: -H, x1: H, axis: A, n: 6.4, long, eaves: 16.4, ridge: 20.6, side: 9.6, choir: 13.4, from: 0.8 }, ground, detail);
    // the wall under the belfry, a slab as thick as a bell needs
    const bay = (u0: number, u1: number, y1: number, rows: Hole[][], thick: number, y0 = foot) => { const g = facade(kit, (u0 + u1) / 2, 0, 0, 1), h = (u1 - u0) / 2, o = (q: Hole) => ({ ...q, u: q.u - (u0 + u1) / 2 }); kit.material = STONE; pierced(g, -h, h, y0, y1, rows.map((q) => q.map(o)), detail, { back: 'glass', reveal: STONE, trim: 'stoneOld', w: 0.2, depth: 0.4 }); kit.material = STONE; for (const s of [-1, 1]) kit.quad(v3(s < 0 ? u0 : u1, y0, 0), v3(s < 0 ? u0 : u1, y1, 0), v3(s < 0 ? u0 : u1, y1, -thick), v3(s < 0 ? u0 : u1, y0, -thick), v3(s, 0, 0)); kit.quad(v3(u0, y0, -thick), v3(u1, y0, -thick), v3(u1, y1, -thick), v3(u0, y1, -thick), v3(0, 0, -1)); flat(kit, [u0, -thick, u1, 0], y1); };
    bay(-H, B, 16.4, [[hole(-H + 2.95, 1.5, L, 6.6, 0)], [hole(-H + 2.95, 1.5, 11.2, 14.8, 0)]], 1.1);
    // two bells in arches through the wall, a curved gable over them
    const M = -H + 2.95, b: Hole[] = [-1.3, 1.3].map((u) => hole(u, 1.5, 17.1, 20)), up = 21.2;
    for (const s of [1, -1]) { const g = facade(kit, M, s > 0 ? 0 : -1.1, 0, s); kit.material = STONE; if (T) g.panel(-2.95, 2.95, 16.4, up, 0); else g.wall(-2.95, 2.95, 16.4, up, b, detail ? 4 : 10, { depth: 0.55, reveal: STONE }); }
    for (const s of [-1, 1]) kit.quad(v3(M + s * 2.95, 16.4, 0), v3(M + s * 2.95, up, 0), v3(M + s * 2.95, up, -1.1), v3(M + s * 2.95, 16.4, -1.1), v3(s, 0, 0));
    if (!T) { kit.material = 'iron'; for (const o of b) turned(kit, M + o.u, -0.55, [[0.5, 17.9], [0.42, 18.15], [0.28, 18.7], [0.14, 18.95], [0, 19]], 8); kit.material = 'timber'; for (const o of b) kit.beam(v3(M + o.u - 0.8, 19.05, -0.55), v3(M + o.u + 0.8, 19.05, -0.55), 0.16, 0.16, v3(0, 1, 0)); }
    kit.material = STONE; const g = facade(kit, M, 0, 0, 1); shaped(g, 0, T ? [[2.95, up], [0, up + 2.2]] : [[3.2, up], [3.2, up + 0.35], [2.2, up + 0.75], [1.3, up + 1.5], [0.7, up + 2.05], [0, up + 2.25]], -1.1, 0, true);
    // the front itself: the door, its niche and windows, the gable with the king's arms; at its right end the lower wall of the chapels
    bay(B, R, 16.4, [[hole(A - 4.05, 1.7, 4.2, 7.6, 0), hole(A + 4.05, 1.7, 4.2, 7.6, 0)], [hole(A, 2.2, 11.3, 15.2, 0)]], 0.8);
    bay(R, H, 12, [[hole(R + 1.25, 1.2, 4.2, 7.6, 0)]], 0.8);
    kit.material = STONE; shaped(f, (B + R) / 2, [[(R - B) / 2, 16.4], [(R - B) / 2 - 0.02, 16.75]], -0.8, 0, true); gable(f, A, 7.1, 16.75, 21.3, 1.9, detail);
    if (!T) {
      portal(f, { u: A, half: 1.25, top: L + 4.2, beam: L + 5.4, y0: L, gable: 'none', columns: 1, out: 0.55 }, STONE, detail); saint(f, A, 8.7, 1.8, detail); arms(f, A, 17.3, 2, detail); finial(kit, R - 0.3, -0.4, 16.8, 1.8, detail); finial(kit, H - 0.45, -0.4, 12, 1.8, detail);
      kit.material = STONE; f.block(-H, H, line - 0.4, line, 0, 0.36); f.block(B, R, 16.1, 16.5, 0, 0.5); f.block(-H, B, 16.1, 16.5, 0, 0.42); for (const u of [-H + 0.42, B - 0.1, R - 0.45]) pier(f, u, 0.36, L - 0.4, L + 0.9, u < R - 1 ? 16 : 16, detail);
    }
    // the landing before it, let into the ground of the street, eight steps cut into its middle
    const out = 3.5, stair = 1.75; kit.material = 'stoneOld';
    for (const [x0, x1, z0, z1] of [[-H, A - stair, 0, out], [A + stair, H, 0, out], [A - stair, A + stair, 0, out - 2.5]]) { for (const [i, { f: q, half }] of boxFaces(kit, x0, z0, x1, z1).entries()) if (i !== 2) q.panel(-half, half, foot, L, 0); flat(kit, [x0, z0, x1, z1], L); }
    if (!T) for (let k = 1; k < 8; k++) f.block(A - stair, A + stair, foot, L - k * L / 8, out - 2.5, out - 2.5 + k * 2.5 / 8);
  },
};
/**
 * The churches of three colleges in Rua da Sofia as they stand. look.front: 'carmo' | 'terceiros' | 'graca'. Their parts by the heritage
 * sheets (SIPA 4245, 4743, 2714), their proportions by the town's drawing of the whole street of about 1970 (SIPA DES.00008381; 1.2 dots to a
 * metre, so heights are good to about a metre and a half) and, for the Terceiros, a photograph of about 1930. Front of bare stone, the rest plastered.
 */
export const sofiaChurch: Builder = (kit, it, ground, detail) => FACES[String(it.look?.front ?? 'carmo')](kit, it.size[0], it.size[1], ground, detail);

// Rua de Montarroio 901 is the high eastern continuation of the rear wing.
// CMC 2021/24 and LO-174361, elevations relative to the 27.40 m floor.
function infirmaryEast(kit: MeshKit, ground: Ground, detail: Detail, skin: Skin) {
  const left=18.8, right=51.05, eaves=19.78;
  // Only the top row clears both ranges. Its spacing follows the main block.
  wing(kit,{box:[left,-20,right,-10.1],eaves,rise:0,roof:'none',skin,over:.2,
    rows:[window(16.2,1.9,.55)],step:3.6,cellar:false},ground,detail);
  // The pitches flatten near both eaves, with the ridge at depth 15 m.
  const section=[[-20.3,eaves],[-17.7,20.58],[-15,22.07],[-12.2,20.52],[-9.8,eaves]];
  for (let i=1;i<section.length;i++) {
    const [z0,y0]=section[i-1], [z1,y1]=section[i];
    kit.material=skin.roof;
    kit.quad(v3(left-.18,y0,z0),v3(right+.18,y0,z0),v3(right+.18,y1,z1),v3(left-.18,y1,z1),v3(0,1,0));
    kit.material=skin.wall;
    for (const [x,sign] of [[left,-1],[right,1]]) {
      kit.tri(v3(x,eaves,-15),v3(x,y0,z0),v3(x,y1,z1),v3(sign,0,0));
    }
  }
  kit.material=skin.trim;
  kit.quad(v3(left-.18,eaves,-20.3),v3(right+.18,eaves,-20.3),
    v3(right+.18,eaves,-9.8),v3(left-.18,eaves,-9.8),v3(0,-1,0));
  kit.material=skin.wall;
  kit.box(30.37,-18.02,20.15,21.94,.42,.45);
  kit.material=skin.trim;
  kit.box(30.37,-18.02,21.94,22.08,.49,.52);
}

// The back roof of the infirmary falls continuously from the main ridge.
// Depths from the street, CMC / LO-174361, olimpio-matematica/pass-88.md.
function infirmaryRoof(kit: MeshKit, ground: Ground, detail: Detail, skin: Skin, rearRows: Row[]) {
  const top=v3(0,1,0), x0=-41.45, x1=50.75;
  const strip=(left:number,right:number,base:number,section:number[][],material=skin.roof)=>{
    for(let i=1;i<section.length;i++){
      const [a,y]=section[i-1], [b,h]=section[i];
      kit.material=material;
      kit.quad(v3(left,y,-a),v3(right,y,-a),v3(right,h,-b),v3(left,h,-b),top);
      kit.material=material===skin.roof ? skin.wall : material;
      for (const [x,s] of [[left,-1],[right,1]]) {
        kit.quad(v3(x,base,-a),v3(x,base,-b),v3(x,h,-b),v3(x,y,-a),v3(s,0,0));
      }
    }
    for (const [i,sign] of [[0,1],[section.length-1,-1]]) {
      const [d,y]=section[i];
      kit.quad(v3(left,base,-d),v3(right,base,-d),v3(right,y,-d),v3(left,y,-d),v3(0,0,sign));
    }
  };
  const slope=[[0,11.06],[1.55,11.77],[5.98,14.46],[10.1,11.9]];
  strip(x0,x1,10.85,slope);
  const returnWall=(a:number,b:number,d:number,y:number,rows:Row[]=[])=>{
    wing(kit,{box:[a,-d,b,-10.1],eaves:y,rise:0,roof:'none',skin,hide:'f',faces:{b:rows},
      step:3.6,over:.22,cellar:false},ground,detail);
  };
  for (const [a,b,d,y] of [[x0,-34,13.7,10.15],[-34,-22.6,17,9.02],[-22.6,-20.7,12.85,10.62],[-20.7,18.8,17,9.02]]) {
    returnWall(a,b,d,y-.06,rearRows);
    strip(a,b,y-.06,[[10.1,11.9],[12.35,10.83],[d,y]]);
  }
  // The roof over the west end has a transverse ridge facing the street.
  const west=-50.75, mid=-46.03;
  returnWall(west,x0,11.3,10.85);
  strip(west,x0,10.85,[[5.9,13.58],[11.3,11.2]]);
  kit.material=skin.roof;
  for(const [x,sign] of [[west,-1],[x0,1]]) {
    kit.tri(v3(x,11.18,0),v3(x,13.58,-5.9),v3(mid,13.58,-5.9),top);
    kit.tri(v3(x,11.18,0),v3(mid,13.58,-5.9),v3(mid,13.58,0),top);
    kit.material=skin.wall;
    kit.quad(v3(x,10.85,0),v3(x,10.85,-5.9),v3(x,13.58,-5.9),v3(x,11.18,0),v3(sign,0,0));
    kit.quad(v3(x,10.85,0),v3(mid,10.85,0),v3(mid,13.58,0),v3(x,11.18,0),v3(0,0,1));
    kit.material=skin.roof;
  }
  wing(kit,{box:[-47.6,-17.2,x0,-11.3],eaves:11.13,rise:1.04,along:'x',skin,
    rows:rearRows,hide:'fr',step:3.6,over:.14,cellar:false},ground,detail);
  kit.material='glass';
  kit.box(-44.3,-14.28,11.74,12.23,.84,.83);

  if(detail===2) return;
  // Raised cross walls, then the short tiled roofs behind the lanterns.
  for (const x of [x0,-4.47,21.28]) {
    const height=x>0 ? .82 : 1.12;
    strip(x-.18,x+.18,10.85,slope.map(([d,y])=>[d,y+height]),skin.trim);
  }
  for (const [x,end,half] of [[-27.86,11.6,3],[-12.97,11.75,3],[1.94,16.3,2.95],[17.28,11.65,1.52]]) {
    const h=end>12 ? 12.35 : 12.24;
    const start=8.6;
    for(const sign of [-1,1]) {
      const e=x+sign*half;
      kit.material=skin.roof;
      kit.quad(v3(x,13.37,-start),v3(e,h,-start),v3(e,h,-end),v3(x,13.37,-end),top);
      kit.material=skin.wall;
      kit.quad(v3(e,9,-start),v3(e,9,-end),v3(e,h,-end),v3(e,h,-start),v3(sign,0,0));
      kit.quad(v3(e,9,-end),v3(x,9,-end),v3(x,13.37,-end),v3(e,h,-end),v3(0,0,-1));
    }
  }
}

/**
 * A long plain house of one range, white with stone round its windows, under a hipped roof: what is known of it is its line, its length and its
 * number of floors. look: floors (2), doors ('-20,0,20': where they are along the front), eaves (m), lanterns (how many small glazed ones
 * stand on the ridge), back ('x0,z0,x1,z1', a block of the same height behind it), arched (the doors round-headed), gate (u of a carriage way).
 */
export const plainRange: Builder = (kit, it, ground, detail, year) => {
  const infirmary = it.id === 'enfermaria-de-santa-cruz' && year === 2026;
  const { floors = 2, doors = '0', lanterns = 0, back = '', skin: matter = 'white', deep = 0, gate } = it.look ?? {}, [w, d, h] = it.size, n = Number(floors), D = Number(deep) || d, rise = infirmary ? 3.55 : Math.min(4, D * 0.29), eaves = infirmary ? 10.85 : Number(it.look?.eaves ?? h - rise), tall = (eaves - 0.4) / n;
  const skin: Skin = { wall: String(matter), trim: STONE, roof: 'tile' }, at = String(doors).split(',').filter(Boolean).map(Number), box: Box = [-w / 2, -D, w / 2, 0], step = 3.6;
  const free = (u: number, y: number) => y < tall * 0.8 && (ground(u, 0.6) > y - 0.2 || at.some((q) => Math.abs(u - q) < 1.9) || (gate !== undefined && Math.abs(u - Number(gate)) < 3));
  const rows: Row[] = Array.from({ length: n }, (_, i) => window(i ? 0.4 + i * tall + 0.9 : 1.3, i ? Math.min(1.9, tall * 0.5) : 1.4, i ? 0.55 : 0.5));
  wing(kit, { box, eaves, rise, along: 'x', skin, rows, step, bands: n > 1 ? [[0.4 + tall, 0.16, 0.08]] : [], quoins: 0.7, leave: (face, u, y) => face === 'f' && free(u, y), faces: back ? { b: infirmary ? [] : rows.slice(1) } : {}, cellar: false, roof:infirmary ? 'none' : 'hip' }, ground, detail);
  const f = facade(kit, 0, 0, 0, 1);
  // (on a street that falls along it the doors and the gate stand on the pavement, the ground floor runs on level)
  for (const u of at) { const y0 = Math.max(0.1, Math.min(0.7, ground(u, 0.5) + 0.05)); portal(f, { u, half: 0.85, top: Math.min(2.9, tall - 0.6), rise: it.look?.arched ? 0.85 : 0, beam: Math.min(3.5, tall - 0.2), gable: 'none', y0 }, STONE, detail); kit.material = 'paving'; if (detail < 2) steps(f, u, 1.3, y0, ground, detail, { landing: 0.9 }); }
  if (gate !== undefined && detail < 2) { const o = hole(Number(gate), 3.2, Math.max(-1, Math.min(0.4, ground(Number(gate), 0.4))), Math.min(3.6, tall - 0.3), 0.9); kit.material = 'door'; f.fill(o, 0.08, 8); kit.material = STONE; f.surround(o, 0.32, 0.16, 8, true); }
  if (back && !infirmary) { const [x0, z0, x1, z1] = String(back).split(',').map(Number); wing(kit, { box: [x0, z0, x1, z1 + 0.3], eaves: eaves - 0.35, rise: Math.min(3, (z1 - z0) * 0.4), along: 'x', skin, rows: rows.slice(1), hide: 'f', step, cellar: false }, ground, detail); }
  const ridge = eaves + rise;
  if (infirmary) {
    infirmaryRoof(kit,ground,detail,skin,rows.slice(1));
    infirmaryEast(kit,ground,detail,skin);
    // CMC 2021/24 and DGT LO-174361. The five caps run behind the ridge.
    // The drum and glazing below the measured domes are approximate.
    for (const [x,z] of [[-27.86,-8.94],[-12.97,-8.73],[1.94,-8.87],[17.28,-9.29],[34.77,-8.66]]) {
      kit.material = 'white';
      if(detail===2) {
        turned(kit,x,z,[[1.2,eaves-.5],[1.2,14.8],[0,15.98]],5);
        continue;
      }
      const sides = [20,12][detail];
      turned(kit,x,z,[[1.19,eaves-.5],[1.19,13.7],[1.24,13.78],[1.17,13.8]],sides);
      kit.material = 'glass';
      turned(kit,x,z,[[1.17,13.8],[1.17,14.68]],sides);
      kit.material = 'white';
      turned(kit,x,z,[[1.17,14.68],[1.29,14.76],...round(1.29,14.84,1.14,detail===0 ? 8 : 4)],sides);
    }
    return;
  }
  for (let i = 0, m = Number(lanterns); i < m; i++) {
    const x = (i - (m - 1) / 2) * w * 0.7 / Math.max(1, m - 1), z = -D / 2, b: Box = [x - 1.3, z - 1, x + 1.3, z + 1];
    if (detail === 2) { kit.material = 'white'; for (const { f: g, half } of boxFaces(kit, ...b)) g.panel(-half, half, ridge - 0.9, ridge + 1.3, 0); }
    else for (const { f: g, half } of boxFaces(kit, ...b)) { kit.material = 'white'; g.panel(-half, half, ridge - 0.9, ridge + 1.4, 0); kit.material = 'glass'; g.panel(-half + 0.2, half - 0.2, ridge + 0.35, ridge + 1.15, 0.04); }
    tiled(kit, b, ridge + 1.4, ridge + 2.1, 'x', detail, { ends: ['hip', 'hip'], over: 0.25 });
  }
};

export const SOFIA: Record<string, Builder> = { dominicanHead, sofiaChurch, plainRange };
