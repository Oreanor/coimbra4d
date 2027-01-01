import { hasBells, hasChoir } from './seStairs.ts';
import { lineWaxPassage, towerEntry, waxOpening } from './sePassageLining.ts';
import { drawStairs } from './seStairsMesh.ts';
import { pierce } from './cruzPassages.ts';
import { links, norteYear } from './seNorte.ts';
import { aroundCourts } from './altaCourts.ts';
import { seFlights, flightBox, guards, screens, station, tread, type SeFlight } from './seUpper.ts';
import { SE_SILL, PORCH_PARAPET, porchReturns, returnDrop, backPolygon, returnPolygon, returnWidth, greatFoot, STEPS_1934, terraceSteps } from './seVelhaWalk.ts';
import { jet, ringJets } from '../flow.ts';
import { DOWN, UP, boxFaces, courtFaces, edge, facade, rect, swept, turned, v3, type Facade } from './medievalKit.ts';
import { apse, belfry, cloister, corbels, flat, flight, hole, leanTo, parapet, pierced, props, pyramid, string, tiled, under, type Box, type Hole, type P2 } from './medievalParts.ts';
import { body } from './seVelhaBody.ts';
import { crossing, spire } from './seVelhaDome.ts';
import { bead } from './seVelhaParts.ts';
import { BACK, PORCH, westFront } from './seVelhaFront.ts';
export { portaEspeciosa } from './portaEspeciosa.ts';
import { standing, within } from './medievalVolumes.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import type { Ground } from '../city.ts';

// The old cathedral, begun in the 1160s, and what was built on to it, each a volume of its own. It still stands, so all of it is drawn at
// its own size, in one frame: the west door on the church's floor, x < 0 the north side, the apses at the back (medievalVolumes).
//   The church itself is drawn by seVelhaFront.ts (west front), seVelhaBody.ts (walls, transept, apses) and seVelhaDome.ts (tower, dome, needle), the
//   north door by portaEspeciosa.ts; here are the volumes round it. MEASURED: sites/coimbra-timeline/dossiers/se-velha-brief.md, whose zero, the sill of
//   the west door, is the frame's.
//   RESTORED: the terrace before the door, the sacristy behind the chancel, the belfry on the porch: Elsden's plan, Craveiro 2011 and photographs of
//   1860-1933; the sacristy went in 1912-18, the belfry and the terrace in 1933. The University's press over the cloister: its plan of 1772-77 (Museum
//   Machado de Castro, DA7) and the plan of its ground, where the terrace it was built on is called "sobre claustro" (University Library).
//   GUESSED: the steps before the door before the terrace.

const SIDE = 9.95, W = BACK, T0 = -27.9;

/** The church alone. */
export const seVelha: Builder = (own, it, land, detail, year) => {
  const { kit, ground } = within('seVelha', own, it, land), foot = under(ground, [-13, -46, 13, 0]);
  westFront(kit, foot, detail, year);
  body(kit, foot, ground, detail, year);
  crossing(kit, detail, year);
  if (year >= 1935) belfry1935(kit, ground, detail);
  westSteps(kit, ground, detail, year);
};

/** The bell gable behind the southern apse, built up again in 1935 with three openings, turned with the cloister, on a rough stump of the old wall (dossiers/se-velha-brief.md, 10). */
function belfry1935(kit: MeshKit, ground: Ground, detail: Detail) {
  const A: P2 = [6.3, -44.4], B: P2 = [10.9, -44.9], w = Math.hypot(4.6, 0.5) / 2, t = 1.2, k = [(B[1] - A[1]) / (2 * w), (B[0] - A[0]) / (2 * w)], n: P2 = [-k[0], k[1]], x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, foot = Math.min(7, ground(x, z)) - 1, eaves = 18.4, ridge = 20.3, low = [hole(-0.95, 1.05, 14.5, 16.8), hole(0.95, 1.05, 14.5, 16.8)], high = hole(0, 0.65, 17.4, 19.2), slope = (ridge - eaves) / w;
  const f = facade(kit, x + n[0] * t / 2, z + n[1] * t / 2, n[0], n[1]), g = facade(kit, x - n[0] * t / 2, z - n[1] * t / 2, -n[0], -n[1]), side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
  // the stump, a hand's breadth wider
  kit.material = 'rubbleSe'; for (const e of [f, g]) e.block(-w - 0.25, w + 0.25, foot, 14, -t, 0.2);
  for (const e of [f, g]) {
    kit.material = 'stoneSe';
    if (detail) { e.panel(-w, w, 14, eaves, 0); kit.tri(e.at(-w, eaves, 0), e.at(w, eaves, 0), e.at(0, ridge, 0), e.out); kit.material = 'dark'; if (detail === 1) for (const q of [...low, high]) e.fill(q, 0.04, 4); continue; }
    const deep = e === f ? { depth: t, reveal: 'stoneSe' } : {}, y1 = 19.35, u1 = (ridge - y1) / slope; e.wall(-w, w, 14, 17.1, low, 6, deep); e.wall(-u1, u1, 17.1, y1, [high], 6, deep); kit.tri(e.at(-u1, y1, 0), e.at(u1, y1, 0), e.at(0, ridge, 0), e.out); for (const q of [-1, 1]) kit.quad(e.at(q * w, 17.1, 0), e.at(q * u1, 17.1, 0), e.at(q * u1, y1, 0), e.at(q * w, eaves, 0), e.out);
  }
  for (const s of [-1, 1]) {
    kit.material = 'stoneSe'; kit.quad(f.at(s * w, 14, 0), f.at(s * w, 14, -t), f.at(s * w, eaves, -t), f.at(s * w, eaves, 0), side.clone().multiplyScalar(s));
    // the stone slabs of its slopes
    const o = 0.15, p = (u: number, y: number, d: number) => f.at(s * u, y, d), low1 = eaves - o * slope; kit.material = 'stoneSeStep'; kit.quad(p(w + o, low1 + 0.12, o), p(w + o, low1 + 0.12, -t - o), p(0, ridge + 0.12, -t - o), p(0, ridge + 0.12, o), side.clone().multiplyScalar(s).add(UP));
    if (detail === 0) { kit.quad(p(w + o, low1, o), p(w + o, low1, -t - o), p(w + o, low1 + 0.12, -t - o), p(w + o, low1 + 0.12, o), side.clone().multiplyScalar(s)); for (const [d, out] of [[o, f.out], [-t - o, g.out]] as const) kit.quad(p(w + o, low1, d), p(0, ridge, d), p(0, ridge + 0.12, d), p(w + o, low1 + 0.12, d), out); kit.quad(p(w + o, low1, o), p(w + o, low1, -t - o), p(0, ridge, -t - o), p(0, ridge, o), DOWN); }
  }
  if (detail === 0) for (const q of [...low, high]) { const r = q.half * 0.72, c = f.at(q.u, 0, -t / 2); kit.material = 'iron'; turned(kit, c.x, c.z, [[r, q.y0 + 0.45], [r * 0.7, q.y0 + 0.85], [r * 0.6, q.spring - 0.1], [0, q.spring + 0.1]], 8); kit.material = 'timber'; kit.beam(f.at(q.u - q.half, q.spring + 0.15, -t / 2), f.at(q.u + q.half, q.spring + 0.15, -t / 2), 0.16, 0.16, UP); }
}

/**
 * The southern part of the sacristy of 1593, the only one left standing in 1912-18, an entry of its own: a high white gable to the street, a tiled roof behind it. MEASURED: its
 * north wall and the slope of its top (dossiers/se-velha-brief.md, 7: 13.7 up at z -46.9, 16.2 at z -50.8), the first window. GUESSED: how far it goes to
 * the south and east (Elsden's plan), the second window's place.
 */
function sacristyEnd(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const b: Box = [5.2, -55.4, 11, -46], eaves = 13.1, ridge = 16.2, low = under(ground, b), open = year >= 1912, list = [-1.1, 2.2].map((u) => hole(u, 1.15, 7.2, 9.2, 0));
  for (const { f, half } of boxFaces(kit, ...b)) {
    const street = f.out.x < -0.5; kit.material = 'white'; pierced(f, -half, half, low, eaves, street && open ? [list] : [], detail, { trim: 'stoneAnca', w: 0.2 });
    // (cornices over the windows; the bishop's tablet with his lion and the year 1593 between them)
    if (street && open && detail === 0) { kit.material = 'stoneAnca'; for (const q of list) f.block(q.u - 0.9, q.u + 0.9, 9.42, 9.6, 0, 0.2); f.block(0.1, 1, 6.9, 8, 0, 0.08); bead(f, 0.55, 7.6, 0.06, 0.2, 6); }
  }
  tiled(kit, b, eaves, ridge, 'x', detail, { ends: ['gable', 'gable'], wall: 'white', tile: year >= 1950 ? 'tilePale' : 'tileOld', over: 0.12 });
}

/** How far the terrace lies under the church's floor. */
const TERRACE = -1.1;
/** The steps of 1934: how far out each one ends, and its top (the heritage board's drawings, photographs of 2026: dossiers/se-velha-brief.md). */


/** Steps straight out from a wall, each a slab reaching back to it, so that their open ends show as steps from the side; the last goes down into the ground. */
function straight(f: Facade, list: readonly { half: number; out: number; y: number }[], ground: Ground, detail: Detail, m = 'stoneOld') {
  if (detail === 2) return;
  const kept = detail === 0 ? list : list.filter((_, i) => i % 3 === 0 || i === list.length - 1); f.kit.material = m;
  kept.forEach((s, i) => {
    // Return the lowest stones around the exposed ends on the crossfall.
    if (!detail && list!==terraceSteps && i>0) for(const side of [-1,1]){
      const x=side*s.half;
      const early=kept[0].out===1.2;
      if(!porchReturns(side,early))continue;
      const count=returnWidth(s.y,offset=>{
        const pt=f.at(x+side*offset,0,s.out);
        return ground(pt.x,pt.z);
      },early);
      const from=i===1 && kept[0].out<=1.2?0:kept[i-1].out;
      for(let j=0;count && j<=count;j++){
        const ring=returnPolygon(j,from,s.out).map(([offset,v])=>{
          const p=f.at(x+side*offset,0,v);
          return [p.x,p.z] as const;
        });
        slab(f.kit,ring,s.y-4.9,s.y-returnDrop(j,early));
        if(i===1 && (kept[0].out===1.2 || kept[0].out===.13)){
          const back=backPolygon(j).map(([offset,v])=>{
            const p=f.at(x+side*offset,0,v);
            return [p.x,p.z] as const;
          });
          slab(f.kit,back,s.y-4.9,s.y-returnDrop(j,early));
        }
      }
    }
    const next = kept[i + 1], low = Math.min(...[-s.half, 0, s.half].map((u) => { const p = f.at(u, 0, s.out); return ground(p.x, p.z); }));
    f.block(-s.half, s.half, next ? next.y - 0.02 : Math.min(s.y, low) - 0.7, s.y, -0.05, s.out);
    if (kept[0].out === 1.2 && s.y + PORCH_PARAPET.high > low) f.block(-s.half - 0.02, -s.half + PORCH_PARAPET.thick, Math.min(s.y, low) - 0.7, s.y + PORCH_PARAPET.high, i ? kept[i - 1].out : -0.05, s.out);
  });
}

/** Straight steps from `top` at `from` out, down to the ground; `count` of them in the middle, as high as that needs. Where the street falls away to one side a few more run on and die into it. */
function descent(f: Facade, half: number, top: number, from: number, ground: Ground, count = 0) {
  const RUN = 0.36, land = (u: number, d: number) => { const p = f.at(u, 0, d); return ground(p.x, p.z); }, list = [{ half, out: from, y: top }], rise = count ? (top - land(0, from + RUN * (count - 1))) / count : 0.21;
  while (list.length < 40 && list.at(-1)!.y > Math.min(...[-half, 0, half].map((u) => land(u, from + RUN * list.length)))) list.push({ half, out: from + RUN * list.length, y: top - rise * list.length });
  return list;
}

/**
 * The steps before the west door, always straight out from it. Since 1934 fourteen, with a landing half way. While the terrace stood, seven low
 * ones on three sides down to it. GUESSED: before the terrace, a plain straight flight down to the street.
 */
function westSteps(kit: MeshKit, ground: Ground, detail: Detail, year: number) {
  const f = facade(kit, 0, 0, 0, 1);
  if (year >= 1933) straight(f, STEPS_1934.map(([out, y]) => ({ half: 2.35, out, y })), ground, detail, 'stoneSeStep');
  else if (year >= 1498) {
    const list = terraceSteps; straight(f, list, () => TERRACE, detail);
    // the outer ones run back beside the porch to the wall of the bays (Elsden's plan)
    if (detail === 0) for (const s of list) if (s.half > PORCH + 0.1) for (const k of [-1, 1]) f.block(k < 0 ? -s.half : PORCH - 0.05, k < 0 ? 0.05 - PORCH : s.half, TERRACE - 0.5, s.y, W, 0);
  }
  else straight(f, descent(f, 3.4, 0, 1.2, ground), ground, detail);
}

/** A slab with upright sides on an outline of its own (x, z), never seen from below. */
function slab(kit: MeshKit, line: readonly (readonly [number, number])[], y0: number, y1: number) {
  const n = line.length, cx = line.reduce((s, p) => s + p[0], 0) / n, cz = line.reduce((s, p) => s + p[1], 0) / n;
  line.forEach(([x, z], i) => {
    const [a, b] = line[(i + 1) % n]; let nx = b - z, nz = x - a; if (nx * ((x + a) / 2 - cx) + nz * ((z + b) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
    kit.quad(v3(x, y0, z), v3(a, y0, b), v3(a, y1, b), v3(x, y1, z), v3(nx, 0, nz)); kit.tri(v3(x, y1, z), v3(a, y1, b), v3(cx, y1, cz), UP);
  });
}

/**
 * The great stair from the street to the terrace, on Elsden's plan of about 1773 (Vasconcelos, A Sé-Velha de Coimbra): eleven steps, each with
 * slanting ends, not before the door but some 2 m south of it. Its northern end runs out along the wall, its southern one dies in the rising street.
 */
function greatStair(kit: MeshKit, wall: number, top: number, ground: Ground, detail: Detail) {
  if (detail === 2) return;
  const N = 11, RUN = 0.33, low = Math.max(greatFoot(1,13.43,top), Math.min(...[-2, 1, 4].map((x) => ground(x, wall + N * RUN)))), rise = (top - low) / N;
  kit.material = 'paving';
  const p=(u:number,v:number)=>v3(u,greatFoot(u,v,top),v);
  const ring=(d:number)=>[p(-5.2-d,9.8-d),p(6.1+d,9.8-d),p(6.1+d,13.43+d),p(-5.2-d,13.43+d)] as const;
  kit.quad(...ring(0),UP);
  for(const [inner,outer] of [[ring(0),ring(2)],[ring(2),ring(7.5)]]){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      kit.quad(inner[i],inner[j],outer[j],outer[i],UP);
    }
  }
  kit.material = 'stoneOld';
  for (let i = 0; i < N; i += detail ? 3 : 1) {
    const out = wall + (i + 1) * RUN, last = i + (detail ? 3 : 1) >= N, y = top - rise * i;
    slab(kit, [[-0.9 - 0.43 * i, wall - 0.05], [-0.3 - 0.2 * i, out], [Math.min(6.1, 4.7 + 0.2 * i), out], [Math.min(6.2, 5.1 + 0.25 * i), wall - 0.05]], last ? low - 1 : y - rise * (detail ? 3 : 1) - 0.4, y);
  }
}

/**
 * The wax house, "Caza da Cera" on Elsden's plan of about 1773: a little five-cornered house in the corner by the south turret. The view of 1870
 * shows it white, with a rounded top and one window. Behind it a passage with two windows runs along the church to the way up to the cloister, for
 * the stair "que vay para o Coro"; its wall stands over the wax house on that view. GUESSED: the years of both, and the sides of the doors.
 */
export const seVelhaWaxHouse: Builder = (own, it, land, detail) => {
  const { kit, ground } = within('seVelhaWaxHouse', own, it, land), line = [[9.9, -2], [11.6, 0.2], [14.8, -1.4], [14.8, -4.2], [9.9, -4.2]] as const, foot = Math.min(...line.map(([x, z]) => ground(x, z))) - 0.8, top = 1.9;
  const [cx, cz] = [12.5, -2.4], ring = (k: number, y: number) => line.map(([x, z]) => v3(cx + (x - cx) * k, y, cz + (z - cz) * k));
  kit.material = 'white'; slab(kit, line, foot, top);
  const rings = detail === 2 ? [ring(1, top), ring(0.02, top + 1.2)] : [ring(1, top), ring(0.85, top + 0.6), ring(0.5, top + 1.05), ring(0.02, top + 1.2)];
  for (let k = 0; k + 1 < rings.length; k++) line.forEach((_, i) => { const j = (i + 1) % line.length, a = rings[k][i], b = rings[k][j]; kit.quad(a, b, rings[k + 1][j], rings[k + 1][i], v3((a.x + b.x) / 2 - cx, 1, (a.z + b.z) / 2 - cz)); });
  const passage = pierce(kit, 0, 0, 0, 0, waxOpening.cuts, waxOpening.sill);
  const p: Box = [SIDE - 0.3, -11.3, 14.9, -4.1], low = Math.min(under(ground, p), -0.5);
  for (const [i, { f, half }] of boxFaces(kit, ...p).entries()) { kit.material = 'plaster'; pierced(f, -half, half, low, LIFT + (i === 3 ? 4.8 : 3.6), i === 1 ? [[hole(-1.85, 0.8, LIFT + 1.2, LIFT + 2.6, 0), hole(1.85, 0.8, LIFT + 1.2, LIFT + 2.6, 0)]] : i === 0 ? [[hole(1.2, 0.8, LIFT + 1.2, LIFT + 2.6, 0)]] : [], detail, { back: 'dark', trim: 'stone' }); }
  leanTo(kit, p, 'r', LIFT + 3.6, LIFT + 4.8, detail, { wall: 'plaster', over: 0.15 });
  passage?.();
  lineWaxPassage(kit, p, LIFT + 3.6, LIFT + 4.8);
  if (detail === 2) return;
  // the window looks to the terrace, the door to the street
  for (const [i, q, m] of [[0, { u: 0, half: 0.3, y0: 0.3, spring: 1.3, rise: 0 }, 'dark'], [1, { u: 0, half: 0.45, y0: -1, spring: 1.2, rise: 0 }, 'door']] as const) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l), s = f.out.x * ((a[0] + b[0]) / 2 - cx) + f.out.z * ((a[1] + b[1]) / 2 - cz) < 0 ? -1 : 1;
    const g = s > 0 ? f : facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[1] - a[1]) / l, -(b[0] - a[0]) / l);
    if (detail === 0) { kit.material = 'stone'; g.fill({ ...q, half: q.half + 0.13, y0: q.y0 - 0.1, spring: q.spring + 0.13 }, 0.03, 4); }
    kit.material = m; g.fill(q, 0.06, 4);
  }
};

/** The needle on the crossing. */
export const seVelhaSpire: Builder = (own, it, land, detail, year) => { spire(within('seVelhaSpire', own, it, land).kit, detail, year); };

/** The court between the upper walls, in the cloister's own frame; how far behind them the small arches stand, and the outer walls. */
const COURT: Box = [-9.35, -25.45, 10.75, -5.35], NICHE = 0.8, REACH = 5.35;
/** Heights over the walks: the terrace on them, the top of its parapet. */
const ROOF = 6, BREAST = 6.7;

/**
 * The cloister of 1218 on the south, cut into the hill well above the church's floor: five bays a side, in each a deep pointed niche with two small
 * round arches and a round light in it, a terrace over the walks. Square to its own court, which today's map shows turned by six degrees from
 * the church. MEASURED: dossiers/se-velha-brief.md, section 10. look.state 'press': the storey of the University's press on those terraces, 1775 to
 * 1907; 'upper': the rooms that stood there before it, with sixteen barred windows (Craveiro 2011, after a description of the early 18th century;
 * four to a side after Vasconcelos I, 146, chronology uncertain). GUESSED: which bays were walled up in the press's time; the four trees of 1660.
 */
export const seVelhaCloister: Builder = (kit, it, ground, detail, year) => {
  const early=year>=1218 && year<1400;
  const upper = early || it.look?.state === 'upper', name = it.look?.state === 'upper' || it.look?.state === 'press' ? 'seVelhaPress' : 'seVelhaCloister', { kit: k, ground: land } = standing(name, kit, it, ground), b: Box = [-16.7, -31.8, 16.7, 0], open = COURT, foot = under(land, b);
  if (early || name === 'seVelhaPress') {
    // walls round the court and round it all, four roofs between
    // (a hand's breadth out over the terrace's own walls, so that no two faces lie in one plane)
    const o = 0.14, eaves = upper ? 9.5 : 9.6, ridge = eaves + 1.8, court = courtFaces(k, [open[0] + o, open[1] + o, open[2] - o, open[3] - o]);
    for (const [i, { f, half }] of [...boxFaces(k, b[0] - o, b[1] - o, b[2] + o, b[3] + o), ...court].entries()) {
      // Vasconcelos I, 146 and Nota III, 473. Four barred openings
      // per side face the garth, including the windows of the chapter.
      const n=upper?(i<4?0:4):Math.round(half*2/(i<4?4.4:5));
      const w=half*2/(n||1), holes=Array.from({length:n},(_,j)=>hole(-half+(j+.5)*w,1.15,6.94,upper?8.4:8.7,0));
      k.material='plaster';
      const doors=year===norteYear && i===2?links.map(g=>hole(g.u,2,6,8.65,0)):
        i===1&&hasBells(year)?[hole((year<1500?-18.35:-15.9)+15.9,1.8,6,8.65,0)]:
        i===3&&hasChoir(year)&&hasBells(year)?[hole(-14.18,1.92,6,8.65,0)]:[];
      // At city scale the windows read as panes. Keep the same axes and
      // entrances without the reveals, interior lining and screens.
      if (detail === 2) {
        f.panel(-half, half, 5.9, eaves, 0);
        k.material = 'dark';
        if (doors.length) {
          for (const d of doors) f.panel(-d.u - d.half, -d.u + d.half, d.y0, d.spring, .04);
        } else {
          for (const h of holes) f.panel(h.u - h.half, h.u + h.half, h.y0, h.spring, .04);
        }
        continue;
      }
      f.wall(-half,half,5.9,eaves,doors.length?doors.slice().reverse().map(h=>({...h,u:-h.u})):holes,4,{depth:.28,reveal:'stone'});
      const p=f.at(0,0,-.28),inside=facade(k,p.x,p.z,-f.out.x,-f.out.z);
      inside.wall(-half,half,6,eaves,doors.length?doors:holes,4,{});
      if(doors.length){
        k.material='stone';
        for(const d of doors)inside.surround(d,.13,.06,4);
        continue;
      }
      if(!detail)for(const h of holes){
        k.material='stone'; f.surround(h,.13,.06,4);
        k.material='iron';
        if(upper){
          // Facade.block has no back. Close the section facing the walk.
          for(let j=-2;j<=2;j++){
            const mid=h.u+j*.2;
            f.block(mid-.014,mid+.014,6.94,8.4,-.14,-.11);
            inside.panel(-mid-.014,-mid+.014,6.94,8.4,-.14);
          }
          f.block(h.u-.575,h.u+.575,7.64,7.68,-.145,-.105);
          inside.panel(-h.u-.575,-h.u+.575,7.64,7.68,-.135);
        }else{
          k.material='glass';f.panel(h.u-.575,h.u+.575,6.94,8.7,-.14);
          inside.panel(-h.u-.575,-h.u+.575,6.94,8.7,-.14);
          k.material='timber';f.block(h.u-.032,h.u+.032,6.94,8.7,-.17,-.07);
          inside.panel(-h.u-.032,-h.u+.032,6.94,8.7,-.11);
        }
      }
      if(!detail){
        if(upper && year>=1600){
          // Nota III. Stop the tiled dado at the window reveals.
          k.material='azulejo';
          let left=-half;
          for(const h of holes){
            inside.panel(left,h.u-h.half,6.18,7.63,.012);
            inside.panel(h.u-h.half,h.u+h.half,6.18,6.93,.012);
            left=h.u+h.half;
          }
          inside.panel(left,half,6.18,7.63,.012);
          k.material='azulejoBlue';inside.panel(-half,half,6.24,6.32,.014);
        }
        k.material='stoneOld';inside.block(-half,half,6.01,6.22,0,.045);
        k.material='timber';inside.block(-half,half,9.24,9.36,0,.09);
      }
      string(f, -half, half, eaves - .25, detail, { d: .2, m: 'stone' });
    }
    k.material='plaster';
    for(const q of aroundCourts(b,[{box:open,level:0}]))flat(k,q,9.43,DOWN);
    if(upper && year>=1600 && detail<2){
      // Plastered timber vault over each straight walk. Plain ceilings
      // at the four junctions where the springing is undocumented.
      for(let j=0;j<4;j++){
        const along=j%2===0, lo=b[j],hi=open[j];
        const point=(i:number,end:number)=>{
          const a=Math.PI*i/12;
          const t=(lo+hi)/2+(lo-hi)/2*Math.cos(a);
          const y=8.74+.68*Math.sin(a);
          return along?v3(t,y,end):v3(end,y,t);
        };
        const a=along?open[1]:open[0],c=along?open[3]:open[2];
        for(let i=0;i<12;i++)k.quad(point(i,a),point(i,c),point(i+1,c),point(i+1,a),DOWN);
      }
    }
    const frame=facade(k,0,0,0,1);
    const rear=facade(k,0,0,0,-1);
    if (detail < 2) for(const [x,z,X,Z] of screens(year)){
      k.material='plaster';frame.block(x,X,6,9.45,z,Z);rear.panel(-X,-x,6,9.45,-z);
      k.material='stone';if(x< -14){
        frame.block(X,X+1.75,8.48,9.45,z,Z);rear.panel(-X-1.75,-X,8.48,9.45,-z);
      }
      const edge=x< -14?X:x;
      frame.block(edge-.09,edge+.09,6,8.49,z-.05,Z+.05);
    }
    k.material = 'tileOld'; const e = 0.4, m = [(b[0] + open[0]) / 2, (b[1] + open[1]) / 2, (b[2] + open[2]) / 2, (b[3] + open[3]) / 2] as const, ring = ([x0, z0, x1, z1]: readonly number[], y: number) => [v3(x0, y, z0), v3(x1, y, z0), v3(x1, y, z1), v3(x0, y, z1)], [A, B, C] = [ring([b[0] - e, b[1] - e, b[2] + e, b[3] + e], eaves), ring(m, ridge), ring([open[0] + e, open[1] + e, open[2] - e, open[3] - e], eaves)];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, out = [v3(0, 1, -1), v3(1, 1, 0), v3(0, 1, 1), v3(-1, 1, 0)][i]; k.quad(A[i], A[j], B[j], B[i], out); k.quad(C[i], C[j], B[j], B[i], v3(-out.x, 1, -out.z)); }
    if(!early)return;
  }
  for (const [i, { f, half }] of boxFaces(k, ...b).entries()) {
    const top=(i===2&&year===norteYear)||(hasBells(year)&&(i===1||i===3&&hasChoir(year)))?ROOF:BREAST;
    k.material = 'stoneOld'; f.panel(-half, half, foot, top, 0);
    // (the side by the church stands against it)
    if (i !== 3) props(f, [-0.8, -0.4, 0, 0.4, 0.8].map((q) => q * half), 0.9, 0.5, foot, top - 1.6, detail);
    k.quad(f.at(-half, top, 0), f.at(half, top, 0), f.at(half, top, -0.4), f.at(-half, top, -0.4), UP); k.quad(f.at(-half, ROOF, -0.4), f.at(half, ROOF, -0.4), f.at(half, top, -0.4), f.at(-half, top, -0.4), f.out.clone().negate());
  }
  // the terrace, the walks under it and their back walls
  const paved = year >= 1947 ? 'paving' : 'earth', IN: Box = [open[0] - REACH, open[1] - REACH, open[2] + REACH, open[3] + REACH], ringOf = (o: Box, i: Box, y: number, m: string, up = UP) => { k.material = m; for (const q of [[o[0], o[1], o[2], i[1]], [o[0], i[3], o[2], o[3]], [o[0], i[1], i[0], i[3]], [i[2], i[1], o[2], i[3]]] as Box[]) flat(k, q, y, up); };
  if (detail < 2 && hasBells(year)) drawStairs(k, it.id, year, detail);
  const flights=seFlights(year), cuts=flights.map(f=>({box:flightBox(f),level:0}));
  k.material=year<1907?'paving':paved;
  for(const q of aroundCourts(b,[{box:open,level:0},...cuts]))flat(k,q,ROOF);
  for(const f of flights)cloisterFlight(k,f,detail,year);

  ringOf(IN, open, 0.12, 'paving');
  if (detail < 2) { k.material='stoneOld'; for(const q of aroundCourts(IN,[{box:open,level:0},...cuts]))flat(k,q,5.3,DOWN); for (const { f, half } of courtFaces(k, IN)) { k.material = 'plaster'; f.panel(-half, half, -0.5, 5.35, 0); } }
  for (const [i, { f, half }] of courtFaces(k, open).entries()) side(f, half, i, detail, year);
  // the court: today a lawn with a stone path round it and an eight-sided basin; before, paved
  const X = (open[0] + open[2]) / 2, Z = (open[1] + open[3]) / 2, court: Box = [open[0] - NICHE, open[1] - NICHE, open[2] + NICHE, open[3] + NICHE]; k.material = 'paving'; flat(k, court, 0.04);
  if (year >= 1900) { const p = 1.2 + NICHE; k.material = 'lawn'; flat(k, [court[0] + p, court[1] + p, court[2] - p, court[3] - p], 0.09); if (detail < 2) { k.material = 'stoneOld'; turned(k, X, Z, [[1.9, 0], [1.9, 0.16], [1.5, 0.17], [1.5, 0.75], [1.58, 0.8], [1.58, 0.92], [1.3, 0.93], [1.3, 0.6]], 8, Math.PI / 8); k.material = 'water'; k.fan(Array.from({ length: 8 }, (_, i) => v3(X + Math.cos((i + 0.5) * Math.PI / 4) * 1.32, 0.7, Z + Math.sin((i + 0.5) * Math.PI / 4) * 1.32)), UP); k.material = 'stoneOld'; k.box(X, Z, 0.5, 1.5, 0.16, 0.16); } }
  if (year >= 1900 && !detail) ringJets(k, X, Z, 4, [0.16, 1.38], [0.53, 0.7], 0.33);
  else if (year >= 1600 && year < 1772 && detail < 2) for (const s of [-1, 1]) for (const q of [-1, 1]) { const [x, z] = [X + s * 4, Z + q * 4]; k.material = 'timber'; turned(k, x, z, [[0.1, 0], [0.08, 1.6]], 5); k.material = 'leaf'; turned(k, x, z, [[0.3, 1.4], [1, 1.9], [1.15, 2.5], [0.8, 3.1], [0, 3.4]], 7); }
  // the passage up from the church, square to that
  const c = within(name, kit, it, ground), p: Box = [SIDE - 0.3, T0 - 0.2, 15.6, -11], up = c.ground(12, -10), door = Math.max(0, up), low = Math.min(under(c.ground, p), -0.5);
  for (const [i, { f, half }] of boxFaces(c.kit, ...p).entries()) { c.kit.material = 'stoneOld'; pierced(f, -half, half, low, LIFT + (i === 3 ? 4.8 : 3.6), i === 0 ? [[hole(0, 1.1, door, door + 2.2)]] : [], detail, { back: 'door', trim: 'stone' }); }
  leanTo(c.kit, p, 'r', LIFT + 3.6, LIFT + 4.8, detail, { wall: 'stoneOld', over: 0.1 });
};
function cloisterFlight(k:MeshKit,f:SeFlight,detail:Detail,year:number){
  const front=facade(k,0,0,0,1);
  const reverse=facade(k,0,0,0,-1);
  // Facade.block omits the back. Both approaches to these free-standing
  // flights and their kerbs are visible, including the uphill risers.
  const solid=([l,t,r,b]:Box,low:number,high:number)=>{
    front.block(l,r,low,high,t,b);
    reverse.panel(-r,-l,low,high,-t);
  };
  // The solid guards hide both sides of the flight. Only the treads, the
  // risers and the uphill end over the lower walk can be seen.
  const across=(d:number,low:number,high:number,down=true)=>{
    const [l,t,r,z]=flightBox(f,d,d);
    k.quad(v3(l,low,t),v3(r,low,z),v3(r,high,z),v3(l,high,t),v3(down?-f.dx:f.dx,0,down?-f.dz:f.dz));
  };
  k.material='stoneOld';
  if(detail<2)across(station(f,f.count),.08,tread(f,f.count),false);
  if(detail===2){
    // From afar the steps read as one slope between the guards.
    const [l,t,r,z]=flightBox(f),low=tread(f,0),high=tread(f,f.count);
    const y=(x:number,v:number)=>(f.dx?(x===l)===(f.dx>0):(v===t)===(f.dz>0))?low:high;
    k.quad(v3(l,y(l,t),t),v3(r,y(r,t),t),v3(r,y(r,z),z),v3(l,y(l,z),z),UP);
  }else for(let i=1;i<=f.count;i++){
    const a=station(f,i-1),y=tread(f,i);
    k.material='stoneOld';
    flat(k,flightBox(f,a,station(f,i)),y);
    across(a,i>1?tread(f,i-1):.08,y);
    if(!detail){
      k.material='stone';
      flat(k,flightBox(f,a-.016,a+.046),y+.002);
      across(a-.016,y-.057,y+.002);
    }
  }
  k.material='stoneOld';
  for(const wall of guards(f)){
    if (detail === 2) { solid(wall,0,6.87); continue; }
    solid(wall,.08,6.77);
    k.material='stone';solid(wall,6.77,6.87);k.material='stoneOld';
  }
  const end=flightBox(f,-.11,0);
  solid(end,2.72,6.87);
  if(!detail){
    k.material='stone';
    for(const side of [-1,1])solid(flightBox(f,-.17,.03,side*.77-.09,side*.77+.09),.12,2.7);
    solid(flightBox(f,-.19,.02,-.88,.88),2.58,2.79);
  }
  if(year<1907){k.material='plaster';solid(flightBox(f,0,station(f,12)),5.32,5.52);}
}

/** One side of the cloister, seen from the court. */
function side(f: Facade, half: number, face: number, detail: Detail, year: number) {
  const { kit } = f, N = 5, w = half * 2 / N, big = Array.from({ length: N }, (_, i): Hole => ({ u: -half + (i + 0.5) * w, half: (w - 0.55) / 2, y0: 0, spring: 3.2, rise: 2 })), S = 'stoneSe', walled = year >= 1775 && year < 1907, storey = year >= 1218 && year < 1907;
  kit.material = S;
  if (detail === 2) {
    // The terrace looks onto the back of the parapet above the arcade.
    f.panel(-half, half, 0, BREAST, 0);
    const inner = -.25;
    kit.quad(f.at(-half, ROOF, inner), f.at(half, ROOF, inner), f.at(half, BREAST, inner), f.at(-half, BREAST, inner), f.out.clone().negate());
    kit.quad(f.at(-half, BREAST, inner), f.at(half, BREAST, inner), f.at(half, BREAST, 0), f.at(-half, BREAST, 0), UP);
    kit.material = 'dark'; for (const q of big) f.panel(q.u - q.half * 0.8, q.u + q.half * 0.8, 0.5, 4.6, 0.05); return; }
  const back = f.out.clone().negate(), top = () => { kit.material = 'stoneSeHigh'; f.block(-half, half, ROOF + 0.02, BREAST, -0.3, 0.02); kit.quad(f.at(-half, ROOF, -0.3), f.at(half, ROOF, -0.3), f.at(half, BREAST, -0.3), f.at(-half, BREAST, -0.3), back); };
  // The closed arcade needs a face towards the walk, seen through the church door.
  if (detail === 1) { f.panel(-half, half, 0, ROOF + 0.02, 0); kit.quad(f.at(-half, 0, -NICHE), f.at(half, 0, -NICHE), f.at(half, ROOF, -NICHE), f.at(-half, ROOF, -NICHE), f.out.clone().negate()); kit.material = 'stoneDark'; for (const q of big) f.fill(q, 0.03, 4); kit.material = 'dark'; for (const q of big) for (const s of [-1, 1]) f.fill({ u: q.u + s * 0.86, half: 0.7, y0: 0.5, spring: 2.45, rise: 0.7 }, 0.06, 4); kit.material = 'stoneSeHigh'; f.block(-half, half, 5.8, ROOF + 0.05, 0, 0.18); top(); return; }
  f.wall(-half, half, -0.3, ROOF + 0.02, big, 10, { depth: NICHE, reveal: S });
  const planes = [[-NICHE, 1], [-NICHE - 0.25, -1]] as const;
  for (const [i, q] of big.entries()) {
    const H = q.half, e = H / 2, r = 0.72, C = 4, R = 0.6, shut = walled && (i + face) % 2 === 1;
    for (const [d, s] of planes) {
      const c = f.at(q.u, 0, d), g = facade(kit, c.x, c.z, f.out.x * s, f.out.z * s); kit.material = S;
      g.wall(-H, H, 2.35, 3.3, [-e, e].map((u): Hole => ({ u, half: r, y0: 2.35, spring: 2.45, rise: r })), 6, s > 0 ? { depth: 0.25, reveal: S } : {}); g.panel(-H, H, -0.3, 0.45, 0);
      // from the round light to the edge of the pointed arch
      const E = (4 - H * H) / (2 * H), big2 = H + E, edge = (a: number): P2 => { const [x, y] = [Math.cos(a), Math.sin(a)]; let lo = R, hi = 3; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2, [u, v] = [x * m, C + y * m]; if (v > 3.3 && Math.abs(u) < H && (v < 3.2 || Math.hypot(Math.abs(u) + E, v - 3.2) < big2)) lo = m; else hi = m; } return [x * lo, C + y * lo]; }, M = 20;
      for (let n = 0; n < M; n++) { const [a, b] = [n / M * Math.PI * 2, (n + 1) / M * Math.PI * 2]; kit.quad(g.at(Math.cos(a) * R, C + Math.sin(a) * R, 0), g.at(Math.cos(b) * R, C + Math.sin(b) * R, 0), g.at(...edge(b), 0), g.at(...edge(a), 0), g.out); if (s > 0) kit.quad(g.at(Math.cos(a) * R, C + Math.sin(a) * R, 0), g.at(Math.cos(b) * R, C + Math.sin(b) * R, 0), g.at(Math.cos(b) * R, C + Math.sin(b) * R, -0.25), g.at(Math.cos(a) * R, C + Math.sin(a) * R, -0.25), g.at(0, C, 0).sub(g.at(Math.cos(a), C + Math.sin(a), 0))); }
      // the tracery: another in every bay, from the west five circles, three petals, a star of eight, four leaves, three circles
      const ring = (u: number, y: number, r0: number, r1: number, m: number) => { for (let n = 0; n < m; n++) { const [a, b] = [n / m * Math.PI * 2, (n + 1) / m * Math.PI * 2]; kit.quad(g.at(u + Math.cos(a) * r0, y + Math.sin(a) * r0, -0.08), g.at(u + Math.cos(b) * r0, y + Math.sin(b) * r0, -0.08), g.at(u + Math.cos(b) * r1, y + Math.sin(b) * r1, -0.08), g.at(u + Math.cos(a) * r1, y + Math.sin(a) * r1, -0.08), g.out); } }, [count, at, size] = [[5, 0.37, 0.15], [3, 0.31, 0.23], [8, 0.42, 0.12], [4, 0.33, 0.2], [3, 0.3, 0.2]][i];
      ring(0, C, R - 0.05, R, 14); for (let n = 0; n < count; n++) { const a = Math.PI / 2 + n / count * Math.PI * 2; ring(Math.cos(a) * at, C + Math.sin(a) * at, size, size + 0.05, 7); }
    }
    kit.quad(f.at(q.u - H, 0.45, -NICHE), f.at(q.u + H, 0.45, -NICHE), f.at(q.u + H, 0.45, -NICHE - 0.25), f.at(q.u - H, 0.45, -NICHE - 0.25), UP);
    for (const [u, d] of [[0, -NICHE - 0.03], [0, -NICHE - 0.22], [-H + 0.1, -NICHE - 0.06], [H - 0.1, -NICHE - 0.06]]) { const p = f.at(q.u + u, 0, d); turned(kit, p.x, p.z, [[0.13, 0.45], [0.13, 0.55], [0.085, 0.65], [0.085, 1.8], [0.15, 2.06], [0.15, 2.1]], 6, 0, 'open'); }
    f.block(q.u - 0.17, q.u + 0.17, 2.1, 2.35, -NICHE - 0.32, -NICHE + 0.07); for (const s of [-1, 1]) f.block(q.u + (s < 0 ? -H : H - 0.22), q.u + (s < 0 ? 0.22 - H : H), 2.1, 2.35, -NICHE - 0.25, -NICHE + 0.05);
    if (shut) { kit.material = 'plaster'; f.panel(q.u - H, q.u + H, 0.45, 3.3, -NICHE - 0.12); }
  }
  // the buttresses with their sloped caps, the cornice on small corbels, a row of stone balls, the parapet
  kit.material = S; for (let i = 1; i < N; i++) { const u = -half + i * w; f.block(u - 0.45, u + 0.45, -0.3, 3, 0, 0.3); kit.quad(f.at(u - 0.45, 3, 0.3), f.at(u + 0.45, 3, 0.3), f.at(u + 0.45, 3.45, 0), f.at(u - 0.45, 3.45, 0), f.out.clone().add(UP)); for (const s of [-1, 1]) kit.tri(f.at(u + s * 0.45, 3, 0), f.at(u + s * 0.45, 3, 0.3), f.at(u + s * 0.45, 3.45, 0), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
  corbels(f, -half, half, 5.82, detail, { step: 0.62, h: 0.2, d: 0.18, m: S, shelf: 0.2 }); top();
  if (!storey) { const n = Math.round(half * 2 / 0.42); kit.material = 'stoneSeHigh'; for (let i = 0; i < n; i++) bead(f, -half + (i + 0.5) * half * 2 / n, 6.13, 0.04, 0.085, 4); }
}
/** The cloister's floor over the church's. */
const LIFT = 67.6 - SE_SILL;

/** The sacristy built across the chancel's end about 1593. */
export const seVelhaSacristy: Builder = (own, it, land, detail, year) => {
  if (it.look?.state === 'end') { const c = within('seVelhaSacristyEnd', own, it, land); sacristyEnd(c.kit, c.ground, detail, year); return; }
  const { kit, ground } = within('seVelhaSacristy', own, it, land), b: Box = [-6.6, -55.4, 5.2, -44], low = under(ground, b);
  for (const { f, half } of boxFaces(kit, ...b)) { kit.material = 'plaster'; pierced(f, -half, half, low, 7.2, [[-0.6, 0, 0.6].map((k) => hole(k * half, 1.1, 4.4, 6.2, 0))], detail, { trim: 'stone', w: 0.16 }); }
  tiled(kit, b, 7.2, 9.6, 'x', detail, { ends: ['hip', 'gable'], wall: 'plaster' });
};

/** The fountain by the terrace's corner as Elsden drew it about 1773: a block 4.3 m wide, 1.25 out, a niche 1.55 wide in it. GUESSED: its height, its cornice. */
function oldFountain(kit: MeshKit, x: number, wall: number, ground: Ground, detail: Detail) {
  const out = 1.25, f = facade(kit, x, wall + out, 0, 1), low = Math.min(...[-2.1, 0, 2.1].map((u) => ground(x + u, wall + out))), top = Math.min(low + 3.1, TERRACE - 0.4);
  if (top - low < 2.5) return; // no room for it where the street is as high as the terrace
  kit.material = 'stone'; pierced(f, -2.15, 2.15, low - 0.6, top, [[hole(0, 1.55, low + 0.05, low + 2.3)]], detail, { depth: 0.75, back: 'stoneOld', reveal: 'stone', trim: 'stoneOld', w: 0.18 });
  for (const s of [-1, 1]) facade(kit, x + s * 2.15, wall + out / 2, s, 0).panel(-out / 2, out / 2, low - 0.6, top, 0);
  flat(kit, [x - 2.15, wall - 0.05, x + 2.15, wall + out], top);
  kit.material = 'stoneOld'; f.block(-2.27, 2.27, top, top + 0.22, -out, 0.12);
  if (detail) return;
  kit.material = 'stone'; f.block(-1.05, 1.05, low - 0.4, low + 0.6, -0.7, 0.4); kit.material = 'water'; const c = (u: number, d: number) => f.at(u, low + 0.62, d); kit.quad(c(-0.9, -0.6), c(0.9, -0.6), c(0.9, 0.28), c(-0.9, 0.28), UP);
  kit.material = 'iron'; f.block(-0.04, 0.04, low + 1.1, low + 1.18, -0.75, -0.35);
  if (!detail) jet(kit, f.at(0, low + 1.14, -0.35), f.at(0, low + 0.62, -0.09), 0.31);
}

/**
 * The walled terrace before both doors. Jorge de Almeida's of 1498 came 6.3 m out, with a stone railing and a stair before the great door;
 * Afonso de Castelo Branco's of about 1600 went further, with a balustrade and a fountain in an arch by its corner; all of it until 1933 (Craveiro
 * 2011). Elsden still draws the stair on his plan of about 1773; the balustrade is unbroken on the photographs of 1862-90, and nothing says when the
 * stair went: between 1777 and 1862, taken here as about 1800. On the south it is walled only from 3.3 m out: next to the church the street comes up
 * to it (the same plan and the photographs); that people walked in there once the stair was gone is a guess, no source says how they came in before
 * the southern entrance of 1898. GUESSED too: how the first railing looked. Not drawn, since none of the nine years shows it: the terrace of
 * 1898-1933, shorter, railed with iron, with that entrance.
 */
const STAIR_GONE = 1800;
export const seVelhaTerrace: Builder = (own, it, land, detail, year) => {
  const late = year >= 1600, { kit, ground } = within('seVelhaTerrace', own, it, land), b: Box = [-16.9, -21, 6.2, late ? 9.8 : 6.3], y = TERRACE, foot = under(ground, b), stair = 7.45, OPEN = 3.3;
  kit.material = 'paving'; flat(kit, b, y);
  // A low return along the open end by the lateral doorway.
  if(detail<2)facade(kit,0,-21,0,-1).block(10.3,16.55,y-.85,y-.16,0,.43);
  const rail = (g: Facade, u0: number, u1: number) => {
    const slab = (y0: number, y1: number, d: number) => {
      const c = (u: number, h: number, k: number) => g.at(u, h, k), back = g.out.clone().negate();
      kit.quad(c(u0, y0, 0), c(u1, y0, 0), c(u1, y1, 0), c(u0, y1, 0), g.out); kit.quad(c(u0, y0, -d), c(u1, y0, -d), c(u1, y1, -d), c(u0, y1, -d), back);
      kit.quad(c(u0, y1, -d), c(u1, y1, -d), c(u1, y1, 0), c(u0, y1, 0), UP); if (y0 > y) kit.quad(c(u0, y0, -d), c(u1, y0, -d), c(u1, y0, 0), c(u0, y0, 0), DOWN);
      for (const u of [u0, u1]) kit.quad(c(u, y0, 0), c(u, y0, -d), c(u, y1, -d), c(u, y1, 0), g.at(u === u0 ? -1 : 1, 0, 0).sub(g.at(0, 0, 0)));
    };
    kit.material = 'stoneOld';
    if (!late || detail) { slab(y, y + 0.95, 0.35); return; }
    slab(y, y + 0.14, 0.35); slab(y + 0.8, y + 0.95, 0.35);
    const n = Math.max(1, Math.round((u1 - u0) / 0.4));
    for (let k = 0; k <= n; k++) {
      const p = g.at(u0 + 0.17 + (u1 - u0 - 0.34) * k / n, 0, -0.175);
      if (k % 9 === 0 || k === n) turned(kit, p.x, p.z, [[0.24, y + 0.14], [0.24, y + 0.8]], 4, Math.PI / 4); else turned(kit, p.x, p.z, [[0.06, y + 0.14], [0.1, y + 0.36], [0.05, y + 0.62], [0.09, y + 0.8]], 5);
    }
  };
  for (const [i, { f: g, half }] of boxFaces(kit, ...b).entries()) {
    kit.material = 'stoneOld';
    // the fountain in its arch, near the northern corner
    // (in 1773 a block standing out of the wall with a small round niche, Elsden's plan; by 1870 an arch in the wall itself. When it changed is a guess)
    const u = -half + 4.3, p = g.at(u, 0, 0.5), low = ground(p.x, p.z), arch = i === 0 && late && year >= 1840 && y - 0.4 - low > 2.6;
    if (i === 0 && late && year < 1840 && detail < 2) oldFountain(kit, b[0] + 4.45, b[3], ground, detail);
    kit.material = 'stoneOld';
    pierced(g, -half, half, foot, y, arch ? [[hole(u, 3.4, low + 0.05, y - 0.4)]] : [], detail, { depth: 0.8, back: 'stoneOld', reveal: 'stoneOld', trim: 'stone', w: 0.3 });
    if (arch && detail < 2) { kit.material = 'stone'; g.block(u - 1.8, u + 1.8, low - 0.5, low + 0.75, -0.4, 0.75); kit.material = 'water'; const c = (a: number, d: number) => g.at(a, low + 0.77, d); kit.quad(c(u - 1.6, -0.3), c(u + 1.6, -0.3), c(u + 1.6, 0.58), c(u - 1.6, 0.58), UP); }
    // in the arch a tablet between pilasters under a pediment, a panel of arms on each side (the view of 1870)
    if (arch && detail === 0) {
      const t = low + 0.75, h = Math.min(1.9, y - 0.4 - 1.1 - t); kit.material = 'plaster'; g.block(u - 0.75, u + 0.75, t, t + 0.3, -0.8, -0.42); g.block(u - 0.6, u + 0.6, t + 0.3, t + h, -0.8, -0.6);
      kit.material = 'white'; for (const s of [-1, 1]) g.block(u + s * 0.56 - 0.11, u + s * 0.56 + 0.11, t + 0.3, t + h, -0.8, -0.5);
      g.block(u - 0.82, u + 0.82, t + h, t + h + 0.12, -0.8, -0.42); kit.tri(g.at(u - 0.82, t + h + 0.12, -0.45), g.at(u + 0.82, t + h + 0.12, -0.45), g.at(u, t + h + 0.55, -0.45), g.out);
      for (const s of [-1, 1]) kit.quad(g.at(u + s * 0.82, t + h + 0.12, -0.45), g.at(u + s * 0.82, t + h + 0.12, -0.8), g.at(u, t + h + 0.55, -0.8), g.at(u, t + h + 0.55, -0.45), UP);
      kit.material = 'iron'; for (const s of [-1, 1]) g.block(u + s * 0.3 - 0.03, u + s * 0.3 + 0.03, t + 0.5, t + 0.56, -0.62, -0.3);
      for (const s of [-1, 1]) jet(kit, g.at(u + s * 0.3, t + 0.53, -0.3), g.at(u + s * 0.3, low + 0.77, 0.085), 0.295);
      for (const s of [-1, 1]) { const m = u + s * 2.55; kit.material = 'stone'; g.block(m - 0.42, m + 0.42, y - 1.35, y - 0.35, -0.05, 0.08); kit.material = 'stoneDark'; g.panel(m - 0.3, m + 0.3, y - 1.23, y - 0.47, 0.09); kit.material = 'stone'; g.block(m - 0.17, m + 0.17, y - 1.1, y - 0.6, 0.05, 0.14); }
    }
    if (i === 2) continue; // the back runs into the hill
    if (i === 1) { const s = g.at(1, 0, 0).z > g.at(0, 0, 0).z ? 1 : -1, end = half - (b[3] - OPEN); rail(g, s > 0 ? end : -half, s > 0 ? half : -end); continue; }
    const gap = i === 0 && late && year < STAIR_GONE ? [stair, 3] : i === 0 && !late ? [5.35, 3.2] : undefined;
    if (!gap) { rail(g, -half, half); continue; }
    rail(g, -half, gap[0] - gap[1]); rail(g, gap[0] + gap[1], half);
  }
  // where it is open the street slopes up to it
  if (detail < 2) {
    const n = 5, reach = 2.6, z = (k: number) => W + 0.9 + (OPEN - W - 0.9) * k / n, end = (k: number) => Math.min(y - 0.02, ground(b[2] + reach, z(k)) + 0.03);
    kit.material = 'paving'; for (let k = 0; k < n; k++) kit.quad(v3(b[2] - 0.02, y, z(k)), v3(b[2] - 0.02, y, z(k + 1)), v3(b[2] + reach, end(k + 1), z(k + 1)), v3(b[2] + reach, end(k), z(k)), UP);
    // Ease both ends of the side ramp into the rising street.
    for(const dir of [-1,1]) for(let i=0;i<8;i++){
      const point=(k:number,edge:boolean)=>{
        const x=b[2]-.02+2.62*k/8, v=(dir>0?OPEN:z(0))+(edge?dir*1.6:0);
        return v3(x,edge?ground(x,v)-.025:y+(end(dir>0?n:0)-y)*k/8,v);
      };
      kit.quad(point(i,false),point(i+1,false),point(i+1,true),point(i,true),UP);
    }
    kit.material = 'stoneOld'; for (const [k, s] of [[0, -1], [n, 1]]) kit.quad(v3(b[2] - 0.02, foot, z(k)), v3(b[2] + reach, end(k) - 1.5, z(k)), v3(b[2] + reach, end(k), z(k)), v3(b[2] - 0.02, y, z(k)), v3(0, 0, s));
  }
  // the stair up to it: the great one of about 1600, before that a plain one before the door
  if (late && year < STAIR_GONE) greatStair(kit, b[3], y, ground, detail);
  else if (!late) { const f = facade(kit, 0, b[3], 0, 1); straight(f, descent(f, 3.1, y, 0.3, ground), ground, detail); }
};

/**
 * The bell tower behind the south-western corner of the cloister, older than 1222: nine openings, three each to the west, the north and the east,
 * over the middle one of the north the clock and a small bell for the quarters; its roof was tiled blue and white (a description of the 1720s,
 * Vasconcelos 1930, p. 460). Taken down in 1775 to one great vaulted hall, whose top is still a place to look over the town. MEASURED: that top,
 * level with the University's terrace; its place, its turn and its thirteen metres of side, off the town's plan 1:1000 and the laser survey of 2024
 * (the plan of the University's press of 1772-77 agrees, Elsden's plan of the site does not). GUESSED: all above it. Baldi's view of 1669 has the
 * tower between 10 and 24 m higher than the hall, 18 m here, with two thin points on top; the nine openings and the tiles are told only for the
 * 1720s, and bishop João de Melo (1684-1704) may have had it built up anew in between.
 */
export const seVelhaTower: Builder = (kit, it, ground, detail, year) => {
  // Since 1775 a flat top at 89.78 m within a parapet up to 90.75 m: 186 and 49 raw points of the laser survey. Behind it is open to the yard at 89.5 m,
  // but for a piece of parapet at one end (the same points; the town's orthophoto of 2024).
  // The stair is wholly inside. From afar the lined entrance is enough.
  if(!detail&&hasBells(year))drawStairs(kit,it.id,year);
  const [w, d] = it.size, b: Box = [-w / 2, -d, w / 2, 0], foot = under(ground, b), hall = 90.3 - (it.floor ?? 70), deck = hall - 0.52, rim = hall + 0.45, stage = hall + 18, rung = hall + 8.6;
  for (const [i, { f, half }] of boxFaces(kit, ...b).entries()) {
    const open = year >= 1775 && f.out.z < -0.5, crown = open ? deck : hall;
    const slit = f.out.z > 0.5 ? [[hole(-1.5, 1, hall - 5.2, hall - 3), hole(2.2, 1, hall - 5.2, hall - 3)]] : [];
    const entrance = i === 3 && hasBells(year);
    const restore = entrance ? pierce(kit, year, 0, 0, 0, [towerEntry.cut], towerEntry.sill) : undefined;
    kit.material = 'rough'; pierced(f, -half, half, foot, crown, slit, detail, { trim: 'stone' });
    restore?.();
    if (entrance && detail > 0) towerEntry.line(kit, -w / 2);
    if (detail === 0) for (const s of [-1, 1]) { kit.material = 'stone'; f.block(s < 0 ? -half - 0.02 : half - 0.7, s < 0 ? -half + 0.7 : half + 0.02, foot, crown, -0.1, 0.05 + i * 0.002); }
    if (!open) string(f, -half, half, hall - 0.2, detail);
    if (open) {
      kit.material = 'rough'; kit.box(-w / 2 + 1.6, -d + 0.2, deck, rim, 1.2, 0.2, [false, true]);
      for (const s of [-1, 1]) kit.quad(v3(s * w / 2, deck, -d), v3(s * (w / 2 - 0.4), deck, -d), v3(s * (w / 2 - 0.4), rim, -d), v3(s * w / 2, rim, -d), f.out);
      continue;
    }
    if (year >= 1775) { kit.material = 'rough'; f.panel(-half, half, hall, rim, 0); kit.quad(f.at(-half, rim, 0), f.at(half, rim, 0), f.at(half, rim, -0.4), f.at(-half, rim, -0.4), UP); kit.quad(f.at(-half, deck, -0.4), f.at(half, deck, -0.4), f.at(half, rim, -0.4), f.at(-half, rim, -0.4), f.out.clone().negate()); continue; }
    // (its front looks to the north, over the town; none to the south, behind it)
    const bells = f.out.z < -0.5 ? [] : [-3.4, 0, 3.4].map((u) => hole(u, 1.7, rung + 1.2, rung + 5.8)), clock = f.out.z > 0.5 ? [hole(0, 1.3, rung + 6.9, rung + 8.2)] : [];
    kit.material = 'rough';
    if(detail===0){
      const inner=f.at(0,0,-.7),g=facade(kit,inner.x,inner.z,-f.out.x,-f.out.z);
      const entry=i===3?[hole(.31,1.9,10.38,13.15,0)]:[];
      g.wall(-half+.62,half-.62,7,rung,entry,6,{depth:.7,reveal:'stoneOld'});
      g.wall(-half+.62,half-.62,rung,stage,bells,10,{});
      f.wall(-half,half,hall,rung+5.96,bells,10,{depth:.7,reveal:'rough'});
      f.wall(-half,half,rung+5.96,stage,clock,10,{depth:.7,back:'dark'});
      kit.material='stone';
      for(const q of [...bells,...clock])f.surround(q,.2,.08,10);
    }else pierced(f,-half,half,hall,stage,[bells,clock],detail,{depth:.7,trim:'stone'});
    string(f, -half, half, rung, detail);
    if (detail === 0) for (const s of [-1, 1]) { kit.material = 'stone'; f.block(s < 0 ? -half - 0.02 : half - 0.7, s < 0 ? -half + 0.7 : half + 0.02, hall, stage, -0.1, 0.05 + i * 0.002); }
    if (detail === 0) for (const q of bells) { const p = f.at(q.u, 0, -0.5);
      kit.material='timber';
      f.block(q.u-1.08,q.u+1.08,q.spring-.08,q.spring+.17,-.76,-.28);
      const inside=f.at(q.u,0,-.76);
      facade(kit,inside.x,inside.z,-f.out.x,-f.out.z).panel(-1.08,1.08,q.spring-.08,q.spring+.17,0);
      kit.material='iron';
      turned(kit,p.x,p.z,[[0,q.spring-1.31],[.59,q.spring-1.31],[.62,q.spring-1.43],[.69,q.spring-1.43],[.69,q.spring-1.32],[.55,q.spring-1.15],[.4,q.spring-.33],[.22,q.spring-.19],[.12,q.spring-.18],[.12,q.spring]],16);
      turned(kit,p.x,p.z,[[0,q.spring-1.66],[.12,q.spring-1.54],[.06,q.spring-1.42],[.06,q.spring-.88]],10); }
  }
  if (year >= 1775) { kit.material = 'paving'; flat(kit, b, deck); return; }
  if (detail < 2) { kit.material = 'stoneOld'; swept(kit, rect(...b), [[0, stage - 0.4], [0.3, stage - 0.15], [0.3, stage]]); }
  kit.material = year < 1643 ? 'tileOld' : 'azulejo'; pyramid(kit, b, stage, stage + 3.4, 0.4, detail);
  // the two needles of Baldi's view, on the corners over the town
  kit.material = year < 1643 ? 'stoneOld' : 'azulejo'; for (const s of [-1, 1]) turned(kit, s * (w / 2 - 1.3), -1.3, detail === 2 ? [[0.8, stage], [0, stage + 8.5]] : [[0.95, stage - 0.05], [0.95, stage + 1.3], [1.1, stage + 1.45], [0.8, stage + 1.6], [0.08, stage + 8.3], [0, stage + 8.6]], detail ? 4 : 8, detail ? Math.PI / 4 : 0);
};
