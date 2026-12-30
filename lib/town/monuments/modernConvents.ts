import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { belfry, crossOn, facade, finial, footOf, front, ledge, paved, pilaster, portal, ring, shaped, steps, v3, walling, window, wing, within, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// Convents and barracks that no general kind would do for.

const WHITE: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };

// DGEMN / MMC, Freitas II fig. 150 and SIPA 5683. Dimensions relative
// to the 3.9 m church door. Reserve the niche and relief beds for sculpture.
// SIPA gives the same scale and three registers for both portals.
// The proportions of the courtyard niche (Castro 1867, n.190) are estimated.
function santaAnaPortalCrown(face: ReturnType<typeof facade>, u: number, detail: Detail) {
  const { kit, block, at } = face;
  kit.material = 'stone';
  block(u-1.85,u+1.85,4.27,4.68,0,0.22);
  block(u-2.02,u+2.02,4.9,5.01,0,0.58);
  block(u-1.85,u+1.85,5.2,6.35,0,0.29);
  block(u-1.94,u+1.94,6.35,6.47,0,0.42);
  const centre = at(u,0,0.43);
  const inset = facade(kit, centre.x, centre.z, 0, 1);
  inset.wall(-0.88,0.88,6.47,8.35,
    [{ u: 0, half: 0.58, y0: 6.51, spring: 7.72, rise: 0.54 }],
    detail ? 6 : 14, { depth: 0.39, reveal: 'stone', back: 'stoneDark' });
  kit.material = 'stone';
  block(u-0.65,u+0.65,6.42,6.53,0,0.55);
  for (const sign of [-1,1]) {
    const pier = u+sign*1.72, col = u+sign*0.72;
    // Close the sides of the raised arched panel against the nave.
    const edge = at(u+sign*0.88,0,0.215);
    facade(kit,edge.x,edge.z,sign,0).panel(-0.215,0.215,6.47,8.35,0);
    block(pier-0.31,pier+0.31,0.05,0.77,0,0.5);
    block(pier-0.34,pier+0.34,0.77,0.89,0,0.57);
    block(pier-0.26,pier+0.26,0.89,1.02,0,0.5);
    block(pier-0.31,pier+0.31,4.56,4.7,0,0.59);
    block(pier-0.245,pier+0.245,5.2,5.61,0,0.53);
    block(pier-0.19,pier+0.19,5.61,6.35,0,0.45);
    block(pier-0.23,pier+0.23,6.35,6.49,0,0.56);
    const tip = at(pier,0,0.34);
    finial(kit,tip.x,tip.z,6.49,1.04,detail);
    block(col-0.18,col+0.18,5.62,6.43,0,0.49);
    block(col-0.22,col+0.22,6.31,6.48,0,0.62);
    const p = at(col,0,0.45);
    turned(kit,p.x,p.z,[[0.18,6.48],[0.18,6.6],[0.132,6.65],
      [0.12,8.08],[0.18,8.2],[0.18,8.35]],detail ? 6 : 12);
    block(col-0.2,col+0.2,8.28,8.39,0,0.65);
    const top = at(col,0,0.32);
    finial(kit,top.x,top.z,8.78,0.66,detail);
  }
  block(u-0.92,u+0.92,8.35,8.66,0,0.52);
  block(u-1.03,u+1.03,8.66,8.78,0,0.64);
  shaped(face,u,[[1.04,8.78],[0,9.34]],0,0.46);
  if (detail === 0) for (const sign of [-1,1])
    kit.beam(at(u,9.34,0.49),at(u+sign*1.06,8.77,0.49),0.09,0.13,v3(0,0,1));
}

/**
 * santaAna: the nuns' house above the Botanic Garden, 1600-10. Its plan off the survey of 1874, laid on today's western front (which kept the place of the
 * old one): 95 by 103 m, two cloisters on the west, two yards of the guest houses on the east. Its north front off a drawing of about 1610, which a
 * photograph of about 1890 bears out: a low wing with the gate, the church with its seven windows, a taller block under a lantern. What the drawing
 * does not show, the other sides and the courts, is a guess. The bell stood where church and block meet (so the photograph).
 * look.state 'barracks': as the army made it over from about 1906: one yard for the two cloisters, a new front to the west with a gable (project
 * of 1909, photograph of 1978); its own front is then that western one.
 */
export const santaAna: Builder = (kit, it, ground, detail, year) => {
  if (it.look?.state === 'barracks') { barracks(kit, it.size[0], it.size[1], ground, detail); return; }
  const T = detail === 2, X = (u: number) => 47.75 - u, box = (u0: number, v0: number, u1: number, v1: number): Box => [X(u1), -v1, X(u0), -v0], blind = T ? { faces: { l: [], r: [], b: [] } } : {};
  const cells: Row[] = [window(1.3, 1.1, 0.42, { bars: [2, 2], minor: true }), window(6.3, 1.4, 0.5, { bars: [2, 2] })], walk = (n: number) => T ? [] : Array.from({ length: n }, () => ({ step: 4, w: 1.35, spring: 2.8, rise: 1.35, top: 5, deep: 3.4 }));
  // the two cloisters in one block, the choir's block at its corner; the two yards beside them
  ring(kit, { box: box(0, 14, 62, 53.5), court: box(18, 16.5, 47.3, 44), eaves: 9.6, rise: 3.4, skin: WHITE, step: 4.8, rows: cells, hide: 'fb', arcades: walk(1), inner: T ? [] : cells, far: 3, well: true }, ground, detail);
  const southRange = box(0, 53.5, 62, 103);
  ring(kit, { box: southRange, court: box(18.7, 63, 46.3, 91), eaves: 9.6, rise: 3.8, skin: WHITE, step: 4.8, rows: cells, hide: year === 1873 ? 'fl' : 'f', arcades: walk(1), inner: T ? [] : cells, far: 3 }, ground, detail);
  const low = [window(1.4, 1.4, 0.5, { bars: [2, 2] }), window(4.6, 1.4, 0.5, { bars: [2, 2] })];
  if (year === 1873) {
    // West side of the second guest court. DSE 6844, fig. 70 (960 px):
    // x=182..552 runs from the south range to the dividing wing.
    // The survey locates the ground openings only. Keep the upper bays.
    const side = facade(kit, X(62), -78.25, -1, 0), foot = footOf(ground, southRange);
    const pitch = (103 - 53.5) / 10;
    // The transverse range meets both floors: its hip crosses the
    // upper windows at 7.16 m (sills 6.3, heads 7.7).
    const abuts = (u: number) => 78.25-u >= 78 && 78.25-u <= 88;
    front(side, -5*pitch, 5*pitch, 3.5, 9.6, [cells[1]], WHITE, detail,
      { n: 10, land: ground, far: 3, hide: abuts });
    front(side, -5*pitch, 0, foot, 3.5, [cells[0]], WHITE, detail,
      { n: 5, land: ground, hide: abuts });
    let start = 0;
    for (const pixel of [245, 290, 339, 370, 408]) {
      const axis = 0.25 + (pixel - 182) * 34.5 / 370;
      const row = pixel === 370 ? window(0.08, 2.2, 0.56, { back: 'door', frame: 0.15 }) : cells[0];
      kit.material = 'white';
      side.panel(start, axis-1.25, foot, 3.5, 0);
      front(side, axis-1.25, axis+1.25, foot, 3.5, [row], WHITE, detail, { n: 1, land: ground });
      start = axis+1.25;
    }
    kit.material = 'white';
    side.panel(start, 5*pitch, foot, 3.5, 0);
    if (!T) {
      kit.material = 'stone';
      ledge(side, -5*pitch, 5*pitch, 9.18, 9.6, 0.2475, detail);
    }
    // Goullart (coimbra-304) and the existing yard in Aguiar's 1892
    // proposal, DSE 6844. No continuous dormitory along the east wall.
    // The single through passage on pp. 63 and 96 (same plan). The
    // two jambs lie about 42% and 50% across the court from the west.
    // Keep the existing upper storey. The flat soffit is conjectural.
    const sill = 3.25, west = 76, east = 78.6;
    const door = window(0.08, 2.2, 0.56, { back: 'door', frame: 0.15 });
    wing(kit, { box: box(61.7, 31, 88, 43.5), foot: sill, eaves: 6.8, rise: 2.6,
      along: 'x', skin: WHITE, step: 4.6, rows: [low[1]], hide: 'rl' }, ground, detail);
    for (const [a,b] of [[61.7,west],[east,88]]) {
      for (const [v,n] of [[31,1],[43.5,-1]]) {
        if (v === 43.5 && b === west) {
          // DSE 6844, fig. 70: one window and two doorways facing the
          // second court (image ordinates ~200, 255, 307). The closed
          // leaves and their height are conjectural for the convent.
          const face = facade(kit, X(62), -v, 0, -1);
          front(face, -0.3, 4.5, -1, sill, [low[0]], WHITE, detail, { n: 1 });
          front(face, 4.5, 13, -1, sill, [door], WHITE, detail, { n: 2, far: 2 });
          kit.material = 'white';
          face.panel(13, west-62, -1, sill, 0);
          continue;
        }
        if (v === 43.5) continue; // One continuous face across the eastern junction below.
        const face = facade(kit, X((a+b)/2), -v, 0, n);
        front(face, -(b-a)/2, (b-a)/2, -1, sill, [low[0]], WHITE, detail, { step: 4.6 });
      }
    }
    kit.material = 'white';
    for (const [u,n] of [[west,-1],[east,1]])
      facade(kit, X(u), -37.25, n, 0).panel(-6.25, 6.25, -1, sill, 0);
    kit.quad(v3(X(west),sill,-31), v3(X(east),sill,-31), v3(X(east),sill,-43.5), v3(X(west),sill,-43.5), v3(0,-1,0));
    paved(kit, box(west,31,east,43.5), ground, 'paving', detail, { level: true, over: 0.06 });
    // Fig. 70, image ordinates 432, 473, 506 between jamb 369 and
    // corner 565. The doorway straddles the former split at u=87.5.
    // Project the 1892 rhythm back provisionally, without the military fit-out.
    const end = facade(kit, X(0), -43.5, 0, -1);
    kit.material = 'white';
    end.panel(east, 80, -1, sill, 0);
    front(end, 80, 86.2, -1, sill, [low[0]], WHITE, detail, { n: 1 });
    front(end, 86.2, 88.8, -1, sill, [door], WHITE, detail, { n: 1 });
    front(end, 88.8, 91.8, -1, sill, [low[0]], WHITE, detail, { n: 1 });
    kit.material = 'white';
    end.panel(91.8, 95.5, -1, sill, 0);
    front(end, 88, 95.5, sill, 6.8, [low[1]], WHITE, detail, { n: 2 });
    const northEast = box(87.5, 5, 95.5, 43.5);
    wing(kit, { box: northEast, eaves: 6.8, rise: 2.6, along: 'z', skin: WHITE,
      step: 4.6, rows: low, hide: 'rb' }, ground, detail);
    const inner = facade(kit, X(87.5), 0, 1, 0);
    front(inner, 5, 31, footOf(ground, northEast), 6.8, low, WHITE, detail, { step: 4.6, land: ground });
    if (!T) {
      kit.material = WHITE.trim;
      ledge(inner, 5, 31, 6.38, 6.8, 0.2475, detail);
      ledge(end, 88, 95.5, 6.38, 6.8, 0.2475, detail);
    }
    for (const [b, d] of [[box(61.7, 78, 88, 88), 'x'], [box(87.5, 78, 95.5, 100), 'z']] as const)
      wing(kit, { box: b, eaves: 6.8, rise: 2.6, along: d, skin: WHITE, step: 4.6, rows: low,
        // Both ends of the southern cross range are inside adjoining wings.
        hide: d === 'x' ? 'rl' : undefined }, ground, detail);
    walling(kit, [X(95), -43.4], [X(95), -78.1], 0.8, ground, 'white', detail, { top: 3.2, cope: 'stone' });
    if (!T) {
      paved(kit, box(87.5, 43.5, 94.6, 78), ground, 'earth', detail, { level: true, over: 0.06 });
      // DSE 6844 fig. 70: (557 - 407)/(557 - 180) from the north.
      // Goullart 1873–74 also puts the projection north of mid-court.
      const x = X(93.2), z = -57.5;
      kit.material = 'stoneOld';
      kit.box(x, z, -0.5, 0.65, 1.4, 1.7);
      kit.material = 'stone';
      for (const sign of [-1, 1]) {
        kit.box(x, z + sign * 1.55, 0.65, 0.91, 1.4, 0.15);
        kit.box(x + sign * 1.25, z, 0.65, 0.91, 0.15, 1.4);
      }
      kit.material = 'water';
      kit.quad(v3(x-1.1, 0.77, z-1.4), v3(x+1.1, 0.77, z-1.4), v3(x+1.1, 0.77, z+1.4), v3(x-1.1, 0.77, z+1.4), v3(0, 1, 0));
    }
  }
  else if (!T) for (const [b, d] of [[box(61.7, 31, 94, 43.5), 'x'], [box(87.5, 5, 95.5, 100), 'z'], [box(61.7, 78, 88, 88), 'x']] as const) wing(kit, { box: b, eaves: 6.8, rise: 2.6, along: d, skin: WHITE, step: 4.6, rows: low }, ground, detail);
  else wing(kit, { box: box(61.7, 6, 95.5, 100), eaves: 6.8, rise: 5, skin: WHITE, rows: low, far: 3 }, ground, detail);
  if (!T) for (const b of [box(62, 6, 87.5, 31), box(62, 43.5, 87.5, 78)]) paved(kit, b, ground, 'earth', detail, { level: true, over: 0.06 });
  // the church with its row of windows, high over the falling street
  const nave = box(16.8, 0, 63.6, 12.6), f = facade(kit, (nave[0] + nave[2]) / 2, 0, 0, 1), at = (u: number) => X(u) - (nave[0] + nave[2]) / 2;
  wing(kit, { box: nave, eaves: 11.5, rise: 4.2, along: 'x', roof: 'gable', skin: WHITE, rows: [], faces: { b: [window(10, 1, 0.5)] }, cellar: false }, ground, detail);
  for (const u of [58.2, 49.8, 41.3, 35.7, 30, 24.3, 18.8]) { const o = { u: at(u), half: 0.75, y0: 5.8, spring: 8.4, rise: 0.75 }; if (!T) { kit.material = 'stone'; f.fill({ ...o, half: 0.98, y0: 5.55, rise: 0.98 }, 0.05, detail ? 3 : 7); } kit.material = 'glass'; if (!T || u > 20 && u < 50) f.fill(o, 0.1, detail ? 2 : 7); }
  crossOn(f, at(17.6), 15.6, 1.6, -6.3, detail);
  // the low wing with the outer gate
  const gate = box(63.4, 0, 95.5, 6.4), g = facade(kit, (gate[0] + gate[2]) / 2, 0, 0, 1);
  const gateAxis = X(75.7) - (gate[0] + gate[2]) / 2;
  const gateRows = [window(6.9, 1.7, 0.6, { bars: [2, 2] })];
  wing(kit, { box: gate, eaves: 11, rise: 2.2, skin: WHITE, step: 5.3, rows: gateRows,
    hide: year === 1873 ? 'fb' : undefined,
    leave: (face, u, y) => face === 'f' && u > 4 && y < 5 }, ground, detail);
  if (year === 1873) {
    // coimbra-285: four windows, about 63 and 26 px either side of the gate.
    const base = footOf(ground, gate), half = (gate[2]-gate[0])/2;
    let start = -half;
    for (const offset of [-8.2, -3.4, 3.4, 8.2]) {
      const axis = gateAxis + offset;
      kit.material = 'white';
      g.panel(start, axis-1.5, base, 11, 0);
      front(g, axis-1.5, axis+1.5, base, 11, gateRows, WHITE, detail, { n: 1, land: ground });
      start = axis+1.5;
    }
    kit.material = 'white';
    g.panel(start, half, base, 11, 0);
    // Castro (1867), p.144 n.190 and DSE 6844 fig.70: the 2.4 m
    // gate opens into a wider covered entry, open on the courtyard side.
    // Keep the street leaves closed. The soffit height is conjectural.
    const rear = facade(kit, X(75.7), -6.4, 0, -1);
    const left = 63.4-75.7, right = 95.5-75.7, head = 4.25;
    // Fig.70: breaks in the courtyard walls of both flanking rooms.
    // Approximate offsets, with conjectural closed leaves for 1873.
    const roomDoor = window(0.08, 2.2, 0.5, { back: 'door', frame: 0.15 });
    for (const [a, axis, b] of [[left,-7.5,-3],[3,8.5,right]]) {
      kit.material = 'white';
      rear.panel(a,axis-1.3,base,head,0);
      rear.panel(axis+1.3,b,base,head,0);
      front(rear,axis-1.3,axis+1.3,base,head,[roomDoor],WHITE,detail,{ n:1 });
    }
    front(rear, left, right, head, 11, gateRows, WHITE, detail, { step: 5.3 });
    kit.material = 'white';
    for (const sign of [-1,1]) {
      facade(kit, X(75.7+3*sign), -3.2, sign, 0).panel(-3.2, 3.2, base, head, 0);
    }
    // Keep the interior finish clear of the backs of the street plinths.
    const inside = facade(kit, X(75.7), -0.08, 0, -1);
    inside.panel(-3,-1.2,base,head,0);
    inside.panel(1.2,3,base,head,0);
    inside.panel(-1.2,1.2,3.9,head,0);
    kit.quad(v3(X(72.7),head,0),v3(X(78.7),head,0),
      v3(X(78.7),head,-6.4),v3(X(72.7),head,-6.4),v3(0,-1,0));
    kit.material = 'door';
    inside.panel(-1.2,1.2,base,3.9,0.04);
    paved(kit,box(72.7,0,78.7,6),ground,'paving',detail,{ level:true, over:0.06 });
    if (!T) {
      kit.material = 'stone';
      ledge(g, -half, half, 10.58, 11, 0.2475, detail);
      ledge(rear, left, right, 10.58, 11, 0.2475, detail);
    }
  }
  // both gates: a door between piers, a saint's niche under a peak over it
  for (const [face, u, foot] of [[f, at(46.5), 0], [g, gateAxis, 0]] as const) {
    if (T) { kit.material = 'door'; face.panel(u - 1.2, u + 1.2, foot, 3.8, 0.1); continue; }
    portal(face, { u, half: 1.2, top: 3.9, beam: 5.2, y0: foot, gable: 'none' }, 'stone', detail);
    if (year === 1873 && face === f) {
      // Freitas II, image 150, before removal. Seven alternating panels
      // per leaf. The photograph does not establish the finish in 1873.
      kit.material = 'dark';
      face.panel(u-0.017, u+0.017, 0.02, 3.89, 0.07);
      if (detail === 0) {
        for (const sign of [-1, 1]) {
          const x = u + sign * 0.6;
          for (const [y,h] of [[0.24,0.28],[0.68,0.55],[1.23,0.28],[1.76,0.55],
            [2.48,0.28],[3,0.56],[3.57,0.28]]) {
            kit.material = 'timber';
            face.block(x-0.39, x+0.39, y-h/2, y+h/2, 0.061, 0.095);
            kit.material = 'door';
            face.block(x-0.32, x+0.32, y-h/2+0.055, y+h/2-0.055, 0.095, 0.115);
          }
        }
        kit.material = 'iron';
        face.block(u-0.37, u+0.37, 1.39, 1.46, 0.07, 0.16);
      }
    }
    if (year === 1873) santaAnaPortalCrown(face, u, detail);
    else {
      kit.material = 'stone';
      shaped(face, u, [[1.5, 5.2], [1.3, 7.6], [1.7, 7.7], [1.7, 7.95], [0, 9.2]], 0, 0.35);
      kit.material = 'dark';
      face.fill({ u, half: 0.55, y0: 5.7, spring: 6.8, rise: 0.55 }, 0.4, 4);
    }
    kit.material = 'paving'; steps(face, u, 1.7, 0.05, ground, detail, { spread: false });
  }
  // the block of the choirs and of the abbess, its lantern
  const choir = box(0, 0, 17.2, 18.6), cx = X(8.4), cz = -9.3;
  wing(kit, { box: choir, eaves: 10.2, rise: 5.2, skin: WHITE, step: 4.4, ...blind, rows: [window(1.6, 1.3, 0.45, { bars: [2, 2], minor: true }), window(6.4, 1.8, 0.6, { bars: [2, 3] })], quoins: 0.8 }, ground, detail);
  wing(kit, { box: [cx - 2.4, cz - 2.4, cx + 2.4, cz + 2.4], eaves: 16.6, rise: 1.6, foot: 12.6, over: 0.3, skin: WHITE, lite: true, step: 1.2, rows: T ? [] : [window(15.2, 0.8, 0.28, { deep: false })], cellar: false }, ground, detail);
  belfry(kit, X(17.4), -10.6, 1.6, 9.5, 16.6, 19.6, 'pyramid', 1.8, WHITE, detail);
  // piers against the slope on the west, as the survey has them
  if (!T) { const w = facade(kit, X(0), -51.5, 1, 0); kit.material = 'stoneOld'; for (const v of [8.5, 20, 48, 61, 75, 88]) w.block(51.5 - v - 0.8, 51.5 - v + 0.8, -7, 6.5, 0, 1.5); }
};

/** The barracks: w along their western front, d back. */
function barracks(kit: MeshKit, w: number, d: number, ground: Ground, detail: Detail) {
  const T = detail === 2, H = w / 2, rows = [window(1.4, 2.4, 0.62, { bars: [2, 4], frame: 0.2, head: 'ledge' }), window(6.6, 2.4, 0.62, { bars: [2, 4], frame: 0.2, head: 'ledge' })], yard = T ? [] : [{ step: 4.2, w: 1.5, spring: 2.9, rise: 1.5, top: 5.2, deep: 3 }], plain = [window(1.5, 1.8, 0.6), window(6.7, 1.8, 0.6)];
  const f = facade(kit, 0, 0, 0, 1), near = (u: number) => Math.abs(u) < 3 || Math.abs(Math.abs(u) - H * 0.62) < 2.4;
  ring(kit, { box: [-H, -53, H, 0], court: [-H + 15, -44.5, H - 18, -17], eaves: 10.6, rise: 3.6, skin: WHITE, step: 4.6, rows: plain, faces: { f: rows }, hide: 'b', arcades: yard, inner: T ? [] : plain, bands: [[5.3, 0.3, 0.12]], quoins: 0.9, far: 4, leave: (face, u, y) => face === 'f' && y < 5 && near(u) }, ground, detail);
  ring(kit, { box: [-H, -d, H, -53], court: [-H + 15, -d + 7.5, H - 5, -60.5], eaves: 9.6, rise: 2.6, skin: WHITE, step: 4.8, rows: plain, hide: 'f', inner: T ? [] : plain, far: 3 }, ground, detail);
  // the middle stands forward a little under its gable; an arch for wagons to either side
  const m = 8.6;
  if (!T) {
    kit.material = 'white'; f.block(-m, m, -1, 10.6, 0, 0.45);
    const n = facade(kit, 0, 0.45, 0, 1); kit.material = 'stone'; for (const u of [-m + 0.5, -3.1, 3.1, m - 0.5]) pilaster(n, u, 0.45, 0, 10, 0.2, detail);
    for (const u of [-5.9, 0, 5.9]) { kit.material = 'stone'; n.panel(u - 0.9, u + 0.9, 6.3, 9.3, 0.06); kit.material = 'glass'; n.panel(u - 0.65, u + 0.65, 6.6, 9, 0.1); if (u) { kit.material = 'stone'; n.panel(u - 0.9, u + 0.9, 1.1, 4.1, 0.06); kit.material = 'glass'; n.panel(u - 0.65, u + 0.65, 1.4, 3.8, 0.1); } }
    portal(n, { half: 1.3, top: 3.6, rise: 0.8, beam: 5, y0: 0.1, gable: 'none' }, 'stone', detail);
    kit.material = 'iron'; n.block(-1.9, 1.9, 6.5, 7.4, 0.1, 0.8);
    for (const s of [-1, 1]) { const o = { u: s * H * 0.62, half: 1.5, y0: 0, spring: 3, rise: 1.5 }; kit.material = 'stone'; f.fill({ ...o, half: 1.95, rise: 1.95 }, 0.08, detail ? 3 : 8); kit.material = 'door'; f.fill(o, 0.14, detail ? 3 : 8); }
    kit.material = 'paving'; steps(n, 0, 2.2, 0.1, ground, detail);
  }
  kit.material = 'white'; shaped(f, 0, [[m + 0.3, 10.5], [m + 0.3, 11.1], [0, 14.2]], -2.4, 0.5, true);
  if (!T) { kit.material = 'stone'; const g = f.at(0, 0, 0.52); for (const s of [-1, 1]) kit.beam(v3(g.x + s * (m + 0.4), 11, g.z), v3(g.x, 14.3, g.z), 0.35, 0.35, v3(0, 1, 0)); kit.material = 'tile'; for (const s of [-1, 1]) kit.quad(v3(s * (m + 0.4), 11.16, -2.6), v3(s * (m + 0.4), 11.16, 0.3), v3(0, 14.36, 0.3), v3(0, 14.36, -2.6), v3(s, 2, 0)); kit.material = 'stone'; f.fill({ u: 0, half: 0.9, y0: 12.2, spring: 12.2, rise: 0.9 }, 0.56, detail ? 3 : 7); }
}

/**
 * celas: the nuns' house on the hill to the north-east, with the round church of 1529 on and the cloister of about 1300. Plan off today's map: the
 * church, eight-sided outside, 12.5 m across; the cloister's court 16.3 by 16 m, askew to the front; the front on its little square off photographs of
 * about 1910 and 1940: a great door under a gable, a gallery of nine openings under the roof, one bell in a small arch on a broad low wall behind it. The wings to the west have today's outline; their look is a guess.
 */
export const celas: Builder = (kit, _it, ground, detail) => {
  const T = detail === 2, blind = T ? { faces: { l: [], r: [], b: [] } } : {}, cells = [window(1.3, 1.2, 0.5, { bars: [2, 2] }), window(5.4, 1.5, 0.55, { bars: [2, 2] })];
  // the front with its gallery
  const f = facade(kit, 0, 0, 0, 1), F: Box = [-7.3, -13, 7.3, 0];
  wing(kit, { box: F, eaves: 11.2, rise: 2.6, skin: WHITE, step: 5, rows: [window(5.6, 1.5, 0.55, { bars: [2, 2] })], ...blind, ...(T ? {} : { faces: { f: [] } }) }, ground, detail);
  if (!T) {
    kit.material = 'dark'; f.panel(-5.7, 5.7, 8.6, 10.6, 0.03); kit.material = 'stone'; for (let i = 0; i <= 9; i++) f.block(-5.7 + i * 1.267 - 0.12, -5.7 + i * 1.267 + 0.12, 8.6, 10.6, 0.03, 0.2); f.block(-7.3, 7.3, 8.25, 8.6, 0, 0.24); f.block(-7.3, 7.3, 10.6, 10.9, 0, 0.24);
    portal(f, { u: -2.7, half: 1.35, top: 4, beam: 5.6, y0: 0.3, gable: 'peak' }, 'stone', detail); kit.material = 'door'; f.panel(2, 4.8, 0, 3, 0.05); kit.material = 'stone'; f.panel(2.4, 4, 5.4, 7.4, 0.05); f.panel(-5.7, -4.9, 2, 3.5, 0.05); kit.material = 'glass'; f.panel(2.65, 3.75, 5.65, 7.15, 0.1); kit.material = 'paving'; steps(f, -2.7, 1.9, 0.3, ground, detail);
  }
  // the round church, and before it the wall with the bell
  const [cx, cz] = [3.4, -19.2], n = 8, a = Math.PI / 8; kit.material = 'white'; turned(kit, cx, cz, [[6.7, -2], [6.7, 11.6]], n, a); kit.material = 'stone'; if (!T) turned(kit, cx, cz, [[6.7, 11.2], [7, 11.35], [7, 11.7]], n, a); kit.material = 'tile'; turned(kit, cx, cz, [[7.1, 11.6], [0, 15.4]], n, a);
  { const g = facade(kit, 1.2, -13.4, 0, 1); kit.material = 'white'; shaped(g, 0, [[2, 10.8], [2, 14.5], [0.6, 14.5], [0.6, 15.7], [0, 16.5]], -0.8, 0, true); if (!T) { kit.material = 'dark'; g.fill({ u: 0, half: 0.32, y0: 14.7, spring: 15.3, rise: 0.32 }, 0.05, 4); kit.material = 'stone'; for (const s of [-1, 1]) finial(kit, 1.2 + s * 1.7, -13.8, 14.45, 1.1, detail, true); crossOn(g, 0, 16.4, 1.1, -0.4, detail); } }
  // the wings on the west as on today's outline, and the ranges round the cloister in their own direction
  wing(kit, { box: [-32.4, -20.9, -3.2, -9.9], eaves: 7.6, rise: 2.8, skin: WHITE, step: 4.6, rows: cells, ...blind }, ground, detail);
  wing(kit, { box: [-24, -29.4, -2.7, -20.9], eaves: 7.2, rise: 2.4, skin: WHITE, step: 4.6, rows: cells, ...blind }, ground, detail);
  const t = 31 * Math.PI / 180, [c, e, ox, oz] = [Math.cos(t), Math.sin(t), 11, -22.1]; // (the cloister's own frame: how far it is turned from the front's, and where the middle of its near side lies)
  within(kit, { u: -(ox * c + oz * e), v: ox * e - oz * c, nx: e, nz: c, size: [26, 27, 11] }, ground, (own, land) => ring(own, { box: [-13, -27, 13, 0], court: [-8.1, -21.6, 8.1, -5.6], eaves: 7.4, rise: 1.9, skin: WHITE, innerSkin: { ...WHITE, wall: 'stoneOld' }, step: 4.6, rows: cells, arcades: T ? [] : [{ step: 2.05, w: 0.8, spring: 2.2, rise: 0.8, top: 3.9, deep: 3 }], inner: T ? [] : [window(4.9, 1.3, 0.5)], well: true, far: 2 }, land, detail));
};

/**
 * vitoria: the chapel of Corpo de Deus as made over about 1780, by the words of its sheet (SIPA 5183): a white front between stone corners under one ledge, a
 * door under a gable, a round window in a square of stone, a curving gable with a cross and two urns; no window in the wall to the street; the chancel
 * lower, a row of corbels under its eaves. How the parts share the height is a guess.
 */
export const vitoriaChapel: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, H = w / 2, T = detail === 2, eaves = h * 0.68, long = d * 0.62, c = H * 0.74, low = eaves * 0.74, f = facade(kit, 0, 0, 0, 1);
  wing(kit, { box: [-H, -long, H, -0.3], eaves, rise: h * 0.2, along: 'z', roof: 'gable', skin: WHITE, faces: { f: [], l: [window(eaves * 0.5, 1.4, 0.6, { bars: [2, 2] })], r: [], b: [] }, step: 4, quoins: 0.5 }, ground, detail);
  wing(kit, { box: [-c, -d, c, -long], eaves: low, rise: h * 0.15, along: 'z', skin: WHITE, faces: { l: [], r: [], b: [] }, hide: 'f' }, ground, detail);
  kit.material = 'white'; f.panel(-H, H, Math.min(ground(-H, 0), ground(H, 0), 0) - 1, eaves, 0); shaped(f, 0, [[H, eaves], [H, eaves + 0.5], [H * 0.72, eaves + 0.7], [H * 0.56, eaves + h * 0.17], [H * 0.3, eaves + h * 0.27], [0, eaves + h * 0.3]], -0.5, 0, true);
  if (T) return;
  kit.material = 'stone'; for (const s of [-1, 1]) f.block(s * H - (s > 0 ? 0.55 : 0), s * H + (s > 0 ? 0 : 0.55), 0, eaves, 0, 0.12); f.block(-H - 0.1, H + 0.1, eaves - 0.15, eaves + 0.25, 0, 0.3);
  portal(f, { half: 0.75, top: 2.5, beam: 3, gable: 'peak', columns: 0, out: 0.25 }, 'stone', detail);
  { const y = eaves * 0.76, r = Math.min(0.6, eaves * 0.1); kit.material = 'stone'; f.block(-r * 1.5, r * 1.5, y - r * 1.5, y + r * 1.5, 0, 0.1); kit.material = 'glass'; kit.fan(Array.from({ length: detail ? 6 : 14 }, (_, i, a = i / (detail ? 6 : 14) * Math.PI * 2) => f.at(Math.cos(a) * r, y + Math.sin(a) * r, 0.13)), f.out); }
  kit.material = 'stone'; for (const s of [-1, 1]) finial(kit, s * (H - 0.35), -0.25, eaves + 0.45, 1.3, detail, true); crossOn(f, 0, eaves + h * 0.29, 1.1, -0.25, detail);
  if (detail === 0) for (const s of [-1, 1]) { const g = facade(kit, s * c, (-d - long) / 2, s, 0), n = Math.round((d - long) / 0.7); for (let i = 0; i < n; i++) { const u = -(d - long) / 2 + (i + 0.5) * (d - long) / n; g.block(u - 0.1, u + 0.1, low - 0.45, low - 0.12, 0, 0.3); } }
};

/** A forecourt built up level against a slope: paved, walled down to the ground, with a breast wall only where one could fall. */
export const terrace: Builder = (kit, it, ground, detail) => {
  const [w, d] = it.size, ring = [[-w / 2, -0.2], [w / 2, -0.2], [w / 2, -d + 0.2], [-w / 2, -d + 0.2], [-w / 2, -0.2]] as const;
  paved(kit, [-w / 2, -d, w / 2, 0], ground, 'paving', detail, { level: true, over: 0.02 });
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[i + 1]], n = detail === 2 ? 1 : Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)), at = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const;
    for (let j = 0; j < n; j++) { const m = at((j + 0.5) / n); walling(kit, at(j / n), at((j + 1) / n), 0.4, ground, 'rough', detail, { top: ground(m[0], m[1]) < -1 ? 0.95 : 0.04, cope: 'stoneOld' }); }
  }
};

/**
 * doorway: a door of a college whose walls belong to another volume, the front of that wall at z = 0. look.great: of two orders, the lintel held up by two
 * stone women, two more figures on its broken gable (S. Pedro, 1713); none: a round-headed door under a small gable, as the one uncovered there in 1943.
 */
export const doorway: Builder = (kit, it, ground, detail) => {
  const [w, d, h] = it.size, f = facade(kit, 0, 0, 0, 1), half = w * 0.24;
  kit.material = it.look?.great ? 'white' : 'stoneOld'; kit.box(0, -d / 2, Math.min(0, ground(-w / 2, 0), ground(w / 2, 0)) - 1, h, w / 2, d / 2); // (a slab in the thickness of that wall)
  if (!it.look?.great) { portal(f, { half: w * 0.3, top: h * 0.62, rise: w * 0.2, beam: h * 0.84, gable: 'peak', columns: 0, out: 0.35 }, 'stoneOld', detail); if (detail < 2) steps(f, 0, w * 0.4, 0.05, ground, detail); return; }
  portal(f, { half, top: h * 0.4, beam: h * 0.58, gable: 'none', columns: 0, out: 0.6 }, 'stone', detail); portal(f, { half: half * 0.6, top: h * 0.84, beam: h * 0.92, y0: h * 0.58, gable: 'round', columns: 0, out: 0.35 }, 'stone', detail);
  if (detail === 2) return;
  kit.material = 'stoneOld'; for (const s of [-1, 1]) for (const [u, y, tall] of [[half * 1.5, 0.6, h * 0.42], [half * 1.45, h * 0.58, h * 0.2]] as const) { const p = f.at(s * u, 0, 0.42); turned(kit, p.x, p.z, [[0.3, y], [0.17, y + tall * 0.55], [0.24, y + tall * 0.78], [0.08, y + tall * 0.84], [0.13, y + tall * 0.92], [0, y + tall]], detail ? 4 : 7); if (y < 1) { kit.material = 'stone'; f.block(s * u - 0.34, s * u + 0.34, Math.min(0, ground(p.x, p.z)) - 0.5, y, 0, 0.75); kit.material = 'stoneOld'; } }
  steps(f, 0, half * 1.2, 0.05, ground, detail);
};
