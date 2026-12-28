import { collegeLevels } from './monuments/collegeLevels.ts';
import { STEPS_1934, terraceSteps } from './monuments/seVelhaWalk.ts';
import { castleFlight, palaceParts, gateTreads, gateBox, RING as palaceRing } from './monuments/alcacovaWalk.ts';
import { altaWalk } from './monuments/altaWalk.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';
import { EYE } from '../FreeEye.ts';
import { townAt } from './coordinates.ts';
import { spansOf } from './aqueduct.ts';
import type { Gate, House, Monument, Town, Wall } from './city.ts';
import { pathOf } from './walls.ts';
import { altaCourts, aroundCourts, receptionReturn, dormitoryOverlap } from './monuments/altaCourts.ts';
import { sidePlan } from './monuments/militaresPlan.ts';
import { castleRings } from './monuments/cruzTowerPlan.ts';
import { closeSolids } from './monuments/cruzClosePlan.ts';
import { cuts, stair as cruzStair } from './monuments/cruzAccess.ts';
import { gateWalks, mangaWalks, openBay, REVEAL, WALK_DEPTH } from './monuments/cruzArcades.ts';

// The houses, the buildings of their own and the walls, as volumes the eye cannot enter.

type P = readonly [number, number];
/** one stretch of a wall: its top is known, or so high over the ground */
type Stretch = { a: P; b: P; half: number; clearance: number; top: number | null; tall: number; /** one walks through these */ gates: readonly Gate[]; /** arches on piers: only the channel on them is in the way */ arches: boolean; /** its openings, where they are known: then its piers and its closed lengths are in the way down to the ground */ spans: Span[] | null };
/** an opening of an aqueduct: its middle, the way of the wall there, half its width, how far under the top its crown is, how far it slants for each metre across the wall */
type Span = { at: P; along: P; half: number; crown: number; slant: number };
type Building = { ring: P[]; low: number; high: number; stair?: boolean; clearance?: number; surface?: (x: number, z: number) => number; /** up to here it surely hides what is behind it: a tower or a gable may stand higher */ full: number; house?: House };
type Solid = (Building & { passage?: boolean }) | Stretch;

const RAD = Math.PI / 180;
/** how wide the eye is, m */
export const BODY = 0.7;

const inside = (x: number, z: number, ring: readonly P[]) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-12) + xi) hit = !hit;
  }
  return hit;
};
const fromLine = (x: number, z: number, [x0, z0]: P, [x1, z1]: P) => {
  const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - (x0 + dx * t), z - (z0 + dz * t));
};
const awayFrom = (x: number, z: number, ring: readonly P[]) => {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) best = Math.min(best, fromLine(x, z, ring[j], ring[i]));
  return best;
};
/** The ground a house stands on. */
export const houseRing = (h: House): P[] => {
  if (h.outline) return h.outline.slice() as P[];
  const a = h.turn * RAD, ox = Math.sin(a), oz = -Math.cos(a);
  const at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  return [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)];
};
/** What is in the way: not a low thing, nor a garden or a court one walks about in (look.open), nor a gate that has a way leading up to it (look.way). */
const bars = (m: Monument) => m.size[2] >= 2.2 && !m.look?.way && !(m.look?.open && m.look.pad === false);
type Footprint = readonly [number, number, number, number];
const monumentPoint = (m: Monument, x: number, z: number): P => {
  const angle = m.turn * RAD, ox = Math.sin(angle), oz = -Math.cos(angle);
  return [m.at[0] + oz * x + ox * z, m.at[1] - ox * x + oz * z];
};
// The palace walls and occupied wings have separate front anchors.
// Like medievalVolumes.within, use the common gate frame for both.
const inPalace = (ring: readonly P[]): P[] => ring.map(([x,z]) => {
  const turn = 78.2 * RAD;
  return [4.8 - Math.cos(turn)*x + Math.sin(turn)*z, 144.9 - Math.sin(turn)*x - Math.cos(turn)*z];
});
const monumentRing = (m: Monument, box?: Footprint): P[] => {
  if (!box && m.outline) return m.outline.slice() as P[];
  const world = (x: number, z: number) => monumentPoint(m, x, z);
  const [w, d] = m.size;
  const [x0, z0, x1, z1] = box ?? [-w / 2, -d, w / 2, 0];
  return [world(x0, z1), world(x1, z1), world(x1, z0), world(x0, z0)];
};
/** Keep courts and recessed entrances open in the collision mesh. */
function footprints(m: Monument, year = m.from): P[][] {
  const boxes = (ox: number, oz: number, parts: Footprint[]) => {
    if (m.kind === 'santaCruz' || m.kind === 'santaCruzCloister' || m.kind === 'santaCruzRanges' || m.kind === 'cityHall') {
      // Split only the occupied rectangles. Keep both jambs and do not
      // suppress collisions with the neighbouring buildings or the piers.
      for (const [l,t,r,b] of m.kind === 'cityHall' ? [cruzStair] : cuts(year)) parts = parts.flatMap(([x,z,X,Z]): Footprint[] => {
        if (x >= r || X <= l || z >= b || Z <= t) return [[x,z,X,Z]];
        return ([[x,z,l,Z],[r,z,X,Z],[Math.max(l,x),z,Math.min(r,X),t],
          [Math.max(l,x),b,Math.min(r,X),Z]] as Footprint[]).filter(([a,c,d,e]) => d > a && e > c);
      });
    }
    return parts.map(([a, b, c, d]) => monumentRing(m, [a - ox, b - oz, c - ox, d - oz]));
  };
  if (m.kind==='jeronimoDormitory') {
    const [l,t,r]=dormitoryOverlap;
    const half=m.size[0]/2,d=m.size[1];
    return boxes(0,0,[[-half,-d,l,0],[r,-d,half,0],[l,-d,r,t]]);
  }
  if (m.id === 'natural-history' && year<2026) {
    // At ground level the reception gallery lines the back of this range.
    const [l,r]=receptionReturn, half=m.size[0]/2,d=m.size[1];
    return boxes(0,0,[[-half,-d,l,0],[r,-d,half,0],[l,-13.85,r,0]]);
  }
  if (m.id === 'se-velha') {
    // seVelhaBody and seVelhaFront. The transept width does not
    // continue through the nave or across the west porch returns.
    const nave: Footprint[] = [[-12.85,-46,13.2,-27.9],[-9.95,-27.9,9.95,-4.25],
      [-10.7,-4.25,10.7,-2.4],[-3.37,-2.4,3.37,0],
      [-10.7,-2.4,-8.15,-1.7],[8.15,-2.4,10.7,-1.7]];
    for (const z of [-23.95,-18.95,-13.85,-8.7]) {
      nave.push([9.95,z-.475,10.95,z+.475]);
      if(year<1535 || z===-23.95 || z===-8.7)nave.push([-10.95,z-.475,-9.95,z+.475]);
    }
    return boxes(0,0,nave);
  }
  if (m.id === 'via-latina') return [];
  if (m.id === 'se-velha-wax-house') {
    // Polygon of the rounded house plus the narrower passage to the choir.
    const front = [[9.9,-2],[11.6,.2],[14.8,-1.4],[14.8,-4.2],[9.9,-4.2]];
    return [front.map(([x,z])=>monumentPoint(m,x-12.1,z-.3)),monumentRing(m,[-2.45,-11.6,2.8,-4.4])];
  }
  const palace = palaceParts(m.id, year);
  if (palace) return palace.map(inPalace);
  const plan = altaWalk(m, year);
  if (plan) {
    const [w,d] = m.size;
    return boxes(0, 0, aroundCourts([-w/2,-d,w/2,0], [...plan.courts, ...plan.galleries, ...plan.entrances]));
  }
  const courts = altaCourts(m.id);
  if (courts) {
    const [w, d] = m.size;
    return boxes(0, 0, aroundCourts([-w / 2, -d, w / 2, 0], courts));
  }
  // Colégio Novo: the front arch narrows at the older gate behind it.
  if (m.kind === 'colegioNovoArch') return boxes(0, 0, [
    [-2.4, -2.2, -2.25, 0], [2.25, -2.2, 4, 0],
    [-2.4, -3.4, -1.2, -2.2], [1.2, -3.4, 4, -2.2], [4, -4.2, 9.2, .8],
  ]);
  if (m.kind === 'cityHall') return boxes(-32.29,-3.14,[[-57.29,-36.84,-7.29,-3.14]]);
  if (m.kind === 'santaCruzTower' && m.look?.body === 'castle') return castleRings;
  // Santa Cruz volumes share a frame but their outer rectangles include
  // the courtyards. Only the occupied ranges have a roof under the camera.
  // firstChurch: only the side chapels reach the full 23.6 m width.
  if (m.kind === 'santaCruz' && m.look?.state === 'romanesque') return boxes(.5, 1.2, [
    [-9.2, -3.7, 9.2, 0], [-4.2, 0, 4.2, 1.2], [-7, -19.6, 7, -3.7],
    [-11.8, -37.3, 11.8, -19.6], [-7.7, -44.5, 7.7, -37.3], [-3.15, -49, 3.15, -44.5],
  ]);
  if (m.kind === 'santaCruz') return boxes(0.5, 1.2, [
    [-8.75, -55.8, 9.75, 0], [-8.75, 0, -1.75, 1.2], [1.75, 0, 9.75, 1.2],
  ]);
  if (m.kind === 'santaCruzCloister') return boxes(-22.4, -35.9, m.look?.state === 'romanesque' ? [
    [-42.4, -68.1, -35, -36.65], [-42.55, -71.8, -6.65, -64.45],
    [-35, -37.2, -7.2, -36.7], [-7.2, -64.45, -6.7, -37.2],
  ] : [
    [-56.4, -70.1, -43.2, -35.9], [-57.8, -83.5, -8.8, -70.1],
    [-8.8, -86.7, 13, -71.6], [-43.2, -37.2, -5.8, -36.7],
  ]);
  if (m.kind === 'santaCruzRanges') return boxes(-31.95, -4, [
    [-57.2, -36.2, -38.5 - WALK_DEPTH, -5.1], [-38.5, -36.2, -21.2, -26.4 - WALK_DEPTH],
    [-38.5, -10.2 + WALK_DEPTH, -21.2, -5.2], [-21.2 + WALK_DEPTH, -26.4, -6.7, year >= 1860 ? -4 : -6.8],
    [-38.5 - WALK_DEPTH, -36.2, -38.5, -26.4], [-38.5 - WALK_DEPTH, -10.2, -38.5, -5.1],
    [-21.2, -10.2, -21.2 + WALK_DEPTH, year >= 1860 ? -4 : -6.8],
  ]);
  if (m.kind === 'mangaRanges') return m.look?.wing === 'north'
    ? boxes(-50.1, -83.2, [[-49.8, -119.2, -43 - WALK_DEPTH, -83.2], [-57.2, -98.9, -49.2, -83.2]])
    : boxes(-24, -83.3, [[-49.8, -130.7, -2, -118.9 - WALK_DEPTH], [-4.1 + WALK_DEPTH, -119.2, 1.8, -83.3]]);
  if (m.kind === 'mangaGarden') {
    const rings: P[][] = [];
    for (const x of [-4.8, 4.8]) for (const z of [-4.8, 4.8]) {
      rings.push(Array.from({ length: 16 }, (_, i) => {
        const a = i * Math.PI / 8;
        const u = x + 1.65 * Math.cos(a), v = z - 9.7 + 1.65 * Math.sin(a);
        return monumentPoint(m, u, v);
      }));
    }
    return rings;
  }
  if (m.id === 'university-ranges') return boxes(-11.8, 2.6, [
    [32.4, -77.4, 45.9, 2.6], [32.4, -114, 47.4, -87.6],
    [-31, -119, 1, -100.4], [1, -116.6, 36, -100.4],
    [-71, -121.2, -31, -105], [-71, -89.6, -31, -62.4],
    [-71, -105, -55, -89.6], [-43.4, -105, -31, -89.6],
  ]);
  if (m.id === 'porta-ferrea') return boxes(0, 0, [[-5.2, -13, -1.9, 0], [1.9, -13, 5.2, 0]]);
  if (m.id === 'manuel-palace') return boxes(-1.9, 3.4, [
    [-43, -10, -5, 0], [6.4, -13, 32, -2], [15, -84, 38, -12], [-9, -84, 22, -69],
  ]);
  if (m.id === 'militares') return boxes(0, 0, [[-37, -12, 4, 0], [4, -10.3, 12.5, -.8], [30, -10.3, 37, -.8], [12.5, -10.3, 30, -9.7]]);
  if (m.id === 'militares-side' && m.outline) {
    const { half: w, inner, gallery } = sidePlan;
    const recess = monumentRing(m, [-w, gallery[0], inner, gallery[3]]);
    // Follow the courtyard side from the rear joint to the street,
    // going around the three open bays and the two free piers.
    return [[...m.outline, ...recess.reverse()], ...gallery.map(z =>
      monumentRing(m, [-w - .065, z - .225, -w + .385, z + .225]))];
  }
  return [monumentRing(m)];
}
const lineOf = (wall: Wall): readonly P[] => {
  const { line } = wall, end = line.at(-1)!;
  return wall.closed && (line[0][0] !== end[0] || line[0][1] !== end[1]) ? [...line, line[0]] : line;
};
const wallAway = (x: number, z: number, wall: Wall) => {
  const line = lineOf(wall);
  let best = Infinity;
  for (let i = 1; i < line.length; i++) best = Math.min(best, fromLine(x, z, line[i - 1], line[i]));
  return best;
};

/** a side of the squares the volumes are kept in, m: a look at a place goes through those of its own square alone, not through the whole town */
const SQUARE = 24;
const squareOf = (i: number, j: number) => (i + 32768) * 65536 + j + 32768;

type Terrace = { ring: P[]; height: number; slope?: (x: number,z: number) => number };

/** The volumes of one year. */
export class Solids {
  private readonly squares = new Map<number, Solid[]>();
  private readonly floors = new Map<number, Terrace[]>();
  private courts: typeof collegeLevels = [];
  private earlyPorch?: Monument;
  private bishopPorch?: Monument & {floor:number};
  private castleStair?: { p: P; dx: number; dz: number; length: number; top: number };
  private readonly approaches: { at: P; dx: number; dz: number; top: number; half: number; landing: number }[] = [];

  constructor(town: Pick<Town, 'houses' | 'monuments' | 'walls'> & { year?: number }) {
    const terraces: Terrace[] = [];
    for (const h of town.houses) {
      if (h.podium != null) {
        this.add({ ring: houseRing(h), low: h.foot - 1, high: h.podium + .35, full: h.podium, house: h });
        for (const t of h.towers ?? []) {
          this.add({ ring: t.ring, low: h.podium - .1, high: t.top + .35, full: t.eaves ?? t.top, house: h });
        }
        continue;
      }
      const parts = h.lidar?.parts ?? h.front?.profile?.parts;
      if (parts) {
        for (const { ring, ridge, eaves } of parts)
          this.add({ ring, low: h.foot - 1, high: ridge + 1.5, full: eaves, house: h });
        continue;
      }
      const profile = h.lidar ?? (h.front?.profile?.fullDepth ? h.front.profile : undefined);
      const high = profile ? Math.max(profile.ridge, h.front?.roundBay?.peak ?? 0, h.front?.atticWing?.ridge ?? 0) + 1.5
        : h.floor + h.floors * 4.2 + 6;
      this.add({ ring: houseRing(h), low: h.foot - 1, high, full: profile?.eaves ?? h.floor + h.floors * 3.3 + 1.5, house: h });
      if (h.courts?.deck != null) for (const ring of h.courts.rings) {
        this.add({ ring, low: h.foot - 1, high: h.courts.deck, full: h.courts.deck });
      }
    }
    for (const m of town.monuments) {
      // Same north face, landing and run as madeGround in medievalCastle.
      if (m.id === 'castle-yard' && m.look?.steps === 'north' && m.outline) {
        const p = m.outline[3], q = m.outline[4];
        const length = Math.hypot(q[0]-p[0], q[1]-p[1]);
        this.castleStair = {p, dx:(q[0]-p[0])/length, dz:(q[1]-p[1])/length, length, top:m.floor};
      }
      if (m.id === 'manuel-palace' && (town.year ?? m.from) < 1634) {
        for (const ring of [gateBox(-6,-1.5,-4.6,2.4),gateBox(1.5,6,-4.6,2.4)])
          this.add({ring:inPalace(ring), low:m.floor-3, high:m.floor+15, full:m.floor+15});
        this.add({ring:inPalace(gateBox(-1.5,1.5,-3.8,.2)),low:m.floor+3.45,
          high:m.floor+15,full:m.floor+15,passage:true});
      }
      if (m.id === 'alcacova') {
        terraces.push({ring:inPalace(palaceRing),height:m.floor-.37});
        this.add({ring:inPalace(gateBox(-1.5,1.5,-3.8,.2)),low:m.floor+3.45,
          high:m.floor+7,full:m.floor+5,passage:true});
        terraces.push({ring:inPalace(gateBox(-1.5,1.5,-3.9,.2)),height:m.floor},
          {ring:inPalace(gateBox(-1.5,1.5,-4.35,-3.9)),height:m.floor-.18});
        for (const step of gateTreads)
          terraces.push({ring:inPalace(gateBox(-step.w,step.w,0,step.d)),height:m.floor+step.y});
      }
      if(m.kind==='jeronimoDormitory') this.add({
        ring:monumentRing(m,dormitoryOverlap),low:m.floor+4.55,high:m.floor+m.size[2]+1,
        full:m.floor+10,passage:true,clearance:.28,
      });
      const clip = collegeLevels.find(a=>a.id===m.id && a.x===m.at[0] && a.z===m.at[1] && a.floor===m.floor && a.turn===m.turn);
      if (clip) this.courts.push(clip);
      if (m.id==='bishops-gate' && m.look?.back==='door') this.bishopPorch=m;
      if (m.id==='se-velha') {
        const year = town.year ?? m.from;
        if(year<1498)this.earlyPorch=m;
        const steps=year>=1933 ? STEPS_1934.map(([out,y])=>({half:2.35,out,y})) : year>=1498 ? terraceSteps : [];
        for(const {half,out,y} of steps)
          terraces.push({ring:monumentRing(m,[-half,year>=1498 && year<1933 && half>3.47 ? -2.4 : -.05,half,out]),height:64.5+y});
      }
      if (m.id === 'via-latina') for (let i=0;i<10;i++) {
        const r=5.8-i*.32;
        const ring=Array.from({length:17},(_,j)=>monumentPoint(m,-2+r*Math.cos(j*Math.PI/16),-.2+r*Math.sin(j*Math.PI/16)));
        terraces.push({ring,height:m.floor+.17*(i+1)});
      }
      const plan = altaWalk(m, town.year ?? m.from);
      if (plan) {
        for (const {box,level,ceiling,inside} of [...plan.courts,...plan.galleries,...plan.entrances]) {
          const ring = monumentRing(m, box);
          const angle = m.turn * RAD, dx = Math.sin(angle), dz = -Math.cos(angle);
          const height = m.floor + level;
          const slope = inside == null ? undefined : (x: number, z: number) =>
            height + (inside-level) * (box[3] - (x-m.at[0])*dx - (z-m.at[1])*dz) / (box[3]-box[1]);
          if (Number.isFinite(height)) terraces.push({ ring, height, slope });
          if (m.kind === 'bishopsPalace' && box === plan.entrances[0]?.box)
            this.approaches.push({at:monumentPoint(m,-8.15,-4.2),dx,dz,top:m.floor,half:2.4,landing:1.4});
          if ((plan.entrances.length === 1 || m.id === 'trindade') && box === plan.entrances[0].box) {
            const [half,landing] = m.kind === 'artesCollege' ? [2.4,1.4] : m.id === 'se-nova-cloister' ?
              [2.6, (town.year ?? m.from) >= 1777 ? 1 : 2.4] : [1.9,m.kind === 'jeronimoHouse' ? 1 : 1.1];
            this.approaches.push({at:m.at, dx, dz, top:height, half, landing});
          }
          if (Number.isFinite(ceiling)) this.add({ring, low:m.floor + ceiling,
            high:m.floor + m.size[2] + 1, full:m.floor + ceiling, passage:true, clearance:.28});
        }
        for (const box of plan.piers) this.add({ ring:monumentRing(m, box), low:m.floor-2,
          high:m.floor+5, full:m.floor+3, passage:true, clearance:.28 });
      } else for (const court of altaCourts(m.id) ?? []) {
        terraces.push({ ring: monumentRing(m, court.box), height: m.floor + court.level });
      }
      if (m.id === 'artes' && town.year === 1660) {
        this.add({ ring: monumentRing(m, [-52.55, -67.94, -38, -64.06]), low: m.floor - 5, high: m.floor - 0.35, full: m.floor - 1.32, passage: true });
      }
      // madeGround draws an earth lid 2 cm above its datum, not a roof.
      if (m.kind === 'madeGround' || m.kind === 'corpoApron') terraces.push({ ring: monumentRing(m), height: m.floor + 0.02 });
      else if (m.kind === 'alegriaArch' || m.kind === 'bridgeGate' || m.kind === 'archHouse') {
        // The street passes under the arch between solid jambs.
        const late = m.kind === 'alegriaArch', half = late ? 2.15 : Number(m.look?.way) / 2;
        const crown = late ? 7.6 : Number(m.look?.high), [width, depth, height] = m.size;
        if (m.kind === 'archHouse' && town.year === 1570) {
          for (const x of [-3.96, 3.96]) this.add({
            ring: monumentRing(m, [x - .94, 0, x + .94, 1.31]), low: m.floor - 3,
            high: m.floor + height + 1.42, full: m.floor + height + 1.42, passage: true,
          });
        }
        for (const [left, right, low] of [[-width / 2, -half, -3], [half, width / 2, -3], [-half, half, crown - half]]) {
          this.add({ ring: monumentRing(m, [left, -depth, right, 0]), low: m.floor + low,
            high: m.floor + height, full: m.floor + height, passage: true });
        }
      } else if (m.kind === 'santaCruzArch') {
        // The two piers flank a clear opening. The wooden gate was closed in the older views.
        const closed = (town.year ?? m.from) <= 1990;
        for (const s of [-1, 1]) {
          const x = s * 2.47 - .01; // measured origin .49, volume centre .50
          this.add({ ring: monumentRing(m, [x - .71, -1.6, x + .71, 0]), low: m.floor - 1,
            high: m.floor + 6, full: m.floor + 6, passage: true });
        }
        this.add({ ring: monumentRing(m, [-1.77, -.915, closed && (town.year ?? m.from) >= 1876 ? 0 : 1.75, -.755]), low: m.floor + (closed ? -.2 : 4.9),
          high: m.floor + 9.5, full: m.floor + 7, passage: true });
      } else if (m.kind === 'santaCruzWalls') {
        // Only the perimeter is solid. Leave the west entrance to the walk.
        for (const { ring, high } of closeSolids)
          this.add({ ring, low: m.floor - 2, high, full: high, clearance: .36 });
      } else if (bars(m)) {
        const high = m.floor + (m.kind === 'mangaGarden' ? 9.25 : m.size[2] + 1);
        // Joanina's downhill basement extends to the ground (footOf).
        // At the west corner the pavement is seven metres below the
        // portal. An open base here used to lift pedestrians to the roof.
        const footing=m.id==='joanina' ? -Infinity : m.floor-2;
        for (const ring of footprints(m, town.year)) this.add({ ring, low: footing, high, full: m.floor + m.size[2] * 0.6, stair: m.kind === 'wallStair', surface: walkableTop(m),
          clearance: plan || m.id==='se-velha' || ['santaCruz','santaCruzCloister','santaCruzRanges'].includes(m.kind) ? .36 : undefined });
        const centre = m.kind === 'santaCruz' ? [.5,1.2] : m.kind === 'santaCruzCloister' ? [-22.4,-35.9] :
          m.kind === 'santaCruzRanges' ? [-31.95,-4] : null;
        if (centre) {
          const [cx,cz] = centre;
          for (const [l,t,r,b,low] of cuts(town.year ?? m.from)) {
            if (t >= cz || b <= cz - m.size[1] || r <= cx - m.size[0]/2 || l >= cx + m.size[0]/2) continue;
            this.add({ ring: monumentRing(m,[l-cx,t-cz,r-cx,b-cz]), low, high, full: high, passage: true, clearance: 0 });
          }
        }
        if (m.kind === 'mangaRanges' || m.kind === 'santaCruzRanges') {
          const gate = m.kind === 'santaCruzRanges', north = m.look?.wing === 'north';
          const [cx, cz] = gate ? [-31.95, -4] : north ? [-50.1, -83.2] : [-24, -83.3];
          for (const a of gate ? gateWalks : north ? mangaWalks.slice(0, 1) : mangaWalks.slice(1)) {
            const wall = (u: number, v: number, near: number, far: number, base = -2) => {
              const p = a.edge + a.outward * near, q = a.edge + a.outward * far;
              const lo = Math.min(p, q), hi = Math.max(p, q);
              const box: Footprint = a.axis === 'x' ? [lo - cx, u - cz, hi - cx, v - cz] : [u - cx, lo - cz, v - cx, hi - cz];
              this.add({ ring: monumentRing(m, box), low: m.floor + base, high, full: high, clearance: .36, passage: true });
            };
            const bay = (a.end - a.start) / a.bays, half = (bay - a.opening) / 2;
            for (let i = 0; i <= a.bays; i++) {
              const centre = a.start + i * bay;
              wall(Math.max(a.start, centre - half), Math.min(a.end, centre + half), 0, REVEAL);
              if (i < a.bays && !openBay(a, i, town.year ?? m.from))
                wall(centre + half, centre + bay - half, 0, REVEAL);
            }
            for (const end of [a.start, a.end]) wall(end - .04, end + .04, REVEAL, WALK_DEPTH);
            wall(a.start, a.end, 0, WALK_DEPTH, gate ? 4.02 : 3.62);
          }
        }
        if (m.kind === 'mangaGarden' || m.kind === 'santaCruzCloister' || m.kind === 'santaCruzRanges') {
          const part = (box: Footprint, low: number, high: number, clearance = BODY) => this.add({
            ring: monumentRing(m, box), low: m.floor + low, high: m.floor + high, full: m.floor + high, passage: true, clearance,
          });
          if (m.kind === 'mangaGarden') {
            // End the walking area at the water, leaving the raised diagonal
            // bridges and the four paths between channels clear.
            const short = (town.year ?? m.from) >= 1957;
            for (const a of [-1, 1]) for (const b of [-1, 1]) {
              const pool = (x0: number, x1: number, z0: number, z1: number) => {
                part([Math.min(a*x0, a*x1), Math.min(b*z0, b*z1)-9.7,
                  Math.max(a*x0, a*x1), Math.max(b*z0, b*z1)-9.7], -.25, 2.02, .08);
              };
              pool(1.4, 4.1, 3.05, (short ? 13.5 : 16.5) - .35);
              pool(3.05, (short ? 11.3 : 15.25) - .35, 1.4, 4.1);
            }
            part([-2.55, -12.25, 2.55, -7.15], 5.23, 12.15);
            // The bowl is below eye height, but still stops a person walking through it.
            part([-0.8, -10.5, 0.8, -8.9], 1, 3, .32);
            for (let i = 0; i < 8; i++) {
              const a = (Math.floor(i / 2) + 0.5) * Math.PI / 2 + (i % 2 ? 0.31 : -0.31);
              const x = 2.25 * Math.cos(a), z = 2.25 * Math.sin(a) - 9.7;
              part([x - 0.21, z - 0.21, x + 0.21, z + 0.21], 1, 5.24, .3);
            }
          } else if (m.kind === 'santaCruzCloister') {
            const early = m.look?.state === 'romanesque';
            const [x, z, w, d, walk, ceiling] = early ? [1.3, -14.95, 10.7, 10.45, 3.2, 3.78] : [-2.31, -17.975, 12.5, 12.5, 5.4, 5.25];
            for (const s of [-1, 1]) {
              const a = x + s * (w + walk / 2), b = z + s * (d + walk / 2);
              for (const box of [[a-walk/2,z-d-walk,a+walk/2,z+d+walk],
                [x-w,b-walk/2,x+w,b+walk/2]] as Footprint[]) {
                const slab: Footprint = early ? box : [box[0],box[1],box[2],Math.min(-1.43,box[3])];
                part(slab,ceiling,early?ceiling+5:5.35,0);
                if (!early) part(slab,8.42,ceiling+5,0);
              }
              if (!early) {
                part([x+s*w-.38,z-d-.38,x+s*w+.38,z+d+.38],5.25,8.48,.24);
                part([x-w,b-s*walk/2-.38,x+w,b-s*walk/2+.38],5.25,8.48,.24);
              }
              if (!early) for (const t of [-7.935, -2.645, 2.645, 7.935]) {
                const u = x + s * 12, v = z + s * 12;
                part([u - 0.6, z + t - 0.3, u + 0.6, z + t + 0.3], 0, ceiling);
                part([x + t - 0.3, v - 0.6, x + t + 0.3, v + 0.6], 0, ceiling);
              }
            }
            if (!early) {
              part([8.59,-1.47,8.81,3.5],0,8.4,.21);
              part([8.7,-1.47,10.6,-1.28],0,5.25,.25);
              part([6.8,-1.47,8.7,-1.28],5.15,8.4,.25);
              part([6.8,-1.42,10.6,5.14],8.35,12,.1);
            }
            if (early) {
              part([x - 1.1, z - 1.1, x + 1.1, z + 1.1], 0, 2);
              // Stone sills close the other bays. Leave the west access open.
              part([x - w, z + d, x - w * 2 / 3, z + d + .6], 0, 2, .28);
              part([x - w / 3, z + d, x + w, z + d + .6], 0, 2, .28);
              part([x - w, z - d - .6, x + w, z - d], 0, 2, .28);
              part([x - w - .6, z - d, x - w, z + d], 0, 2, .28);
              part([x + w, z - d, x + w + .6, z + d], 0, 2, .28);
              for (const sign of [-1, 1]) for (let i = -3; i <= 3; i++) {
                const a = x + w * i / 3, b = z + sign * (d + .15);
                const c = x + sign * (w + .15), e = z + d * i / 3;
                part([a - .42, b - .45, a + .42, b + .45], 0, ceiling, .38);
                part([c - .45, e - .42, c + .45, e + .42], 0, ceiling, .38);
              }
            } else {
              part([x - 2.55, z - 2.55, x + 2.55, z + 2.55], 0, 5);
              part([x + 9.6, z - 11.4, x + 11.4, z - 9.6], 0, 2, .38);
              for (const sign of [-1, 1]) for (const t of [-10.2, -5.29, 0, 5.29, 10.2]) {
                const a = x + sign * 12.77, b = z + sign * 12.77;
                part([a - .12, z + t - .12, a + .12, z + t + .12], 0, 2.8, .36);
                part([x + t - .12, b - .12, x + t + .12, b + .12], 0, 2.8, .36);
              }
            }
          } else {
            if ((town.year ?? m.from) < 1860) {
              part([1.3,-15.1,2.9,-13.5],0,1.95,.3);
              part([10.75, -2.8, 25.25, 0], 4, 18.6);
              for (let i = 0; i < 5; i++) {
                const x = 11.3 + i * 3.35;
                part([x - 0.3, -0.72, x + 0.3, -0.12], -1, 4);
              }
            }
          }
        }
        if (m.kind === 'colegioNovoArch') this.add({ ring: monumentRing(m, [-2.25, -3.4, 2.25, 0]),
          low: m.floor + 3, high: m.floor + 8.8, full: m.floor + 7.8, passage: true });
        if (m.id === 'porta-ferrea') this.add({ ring: monumentRing(m), low: m.floor + 4.1, high: m.floor + 13.5, full: m.floor + 10, passage: true });
        if (m.id === 'militares-side') {
          const { half: w, inner, gallery } = sidePlan;
          this.add({ ring: monumentRing(m, [-w, gallery[0], inner, gallery[3]]), low: m.floor + 7.01,
            high: m.floor + m.size[2] + 1, full: m.floor + 10.1, passage: true });
        }
      }
    }
    for (const w of town.walls) {
      const line = lineOf(w), top = w.level == null ? null : (typeof w.level === 'number' ? w.level : Math.max(...w.level)) + 0.4;
      const arches = w.kind === 'aqueduct', path = arches ? pathOf(w.line) : null, spans = path && (spansOf(w, path)?.map((o): Span => { const m = path.spot((o.a + o.b) / 2); return { at: [m.x, m.z], along: [m.tx, m.tz], half: (o.b - o.a) / 2, crown: o.crown + 0.4, slant: o.slant ?? 0 }; }) ?? null);
      const clearance = w.kind === 'castle' ? 0.35 : BODY;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i];
        // The garden coping drops ten metres. Do not extend the castle
        // end's clearance all the way downhill across the loggia.
        if ((w.id === 'wall-militares' || w.id === 'wall-estrela') && Array.isArray(w.level) && w.level.length === line.length) {
          const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
          const p = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
          const h0 = w.level[i - 1], h1 = w.level[i], rise = (h1 - h0) / n;
          for (let k = 0; k < n; k++) this.add({ a: p(k), b: p(k + 1), half: w.thick / 2, clearance,
            top: h0 + k * rise + Math.max(0, rise) + .4, tall: w.height + .4, gates: w.gates, arches, spans });
        } else this.add({ a, b, half: w.thick / 2, clearance, top, tall: w.height + .4, gates: w.gates, arches, spans });
      }
    }
    for (const t of terraces) this.index(this.floors, t, t.ring, 0);
  }
  private add(solid: Solid) {
    const points = 'ring' in solid ? solid.ring : [solid.a, solid.b], wide = BODY + ('ring' in solid ? 0 : solid.half);
    this.index(this.squares, solid, points, wide);
  }
  private index<T>(grid: Map<number, T[]>, solid: T, points: readonly P[], wide: number) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of points) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const to = (v: number) => Math.floor(v / SQUARE);
    for (let i = to(x0 - wide); i <= to(x1 + wide); i++) for (let j = to(z0 - wide); j <= to(z1 + wide); j++) {
      const key = squareOf(i, j), there = grid.get(key);
      if (there) there.push(solid); else grid.set(key, [solid]);
    }
  }
  private at(x: number, z: number) { return this.squares.get(squareOf(Math.floor(x / SQUARE), Math.floor(z / SQUARE))) ?? []; }

  /** Raised earth is solid down to the terrain, even when arriving from below. */
  raisedFloor(x: number, z: number, land: number | null, ground?: (x:number,z:number) => number | null) {
    for (const court of this.courts) if (land!=null && land>court.floor+.04 && court.inside(x,z)) land=court.floor+.04;
    // The ten steps within the episcopal yard begin beyond a second,
    // outward flight, whose lowest broad tread follows the street.
    const gate=this.bishopPorch;
    if(gate && ground && Math.hypot(x-gate.at[0],z-gate.at[1])<10){
      const samples=(d:number)=>[-1.3,0,1.3].map(u=>ground(...monumentPoint(gate,u,d)));
      const start=samples(1.95);
      if(start.every(v=>v!=null) && gate.floor-Math.min(...start.map(v=>v!))<=2.4){
        const steps:Terrace[]=[];
        let ready=true;
        for(let i=0;i<60;i++){
          const d=.45+i*.34, h=gate.floor-i*.17, w=1.3+i*.32, values=samples(d);
          if(values.some(v=>v==null)){ready=false;break}
          if(h<=Math.min(...values.map(v=>v!))+.04)break;
          steps.push({ring:monumentRing(gate,[-w,-.05,w,d]),height:h});
        }
        if(ready) {
          this.bishopPorch=undefined;
          for(const t of steps)this.index(this.floors,t,t.ring,0);
        }
      }
    }
    // Same termination as medievalSe.descent. A tile can still be
    // loading at the first query, so only cache a complete flight.
    const porch=this.earlyPorch;
    if (porch && ground && Math.hypot(x-porch.at[0],z-porch.at[1])<17) {
      const steps:Terrace[]=[];
      let ready=true;
      for(let i=0;i<40;i++){
        const d=1.2+.36*i;
        if(i>0) {
          const samples=[-3.4,0,3.4].map(u=>ground(...monumentPoint(porch,u,d)));
          if (samples.some(v=>v==null)) { ready=false; break; }
          if (Math.min(...samples.map(v=>v!))>=64.5-.21*(i-.5)) break;
        }
        steps.push({ring:monumentRing(porch,[-3.4,-.05,3.4,d]),height:64.5-.21*i});
      }
      if(ready) {
        this.earlyPorch=undefined;
        for(const t of steps)this.index(this.floors,t,t.ring,0);
      }
    }
    for (const t of this.floors.get(squareOf(Math.floor(x / SQUARE), Math.floor(z / SQUARE))) ?? []) {
      if ((land == null || land < t.height) && inside(x, z, t.ring))
        land = Math.max(land ?? -Infinity, t.slope?.(x,z) ?? t.height);
    }
    if (ground && this.castleStair) {
      const {p:[a,b],dx,dz,length,top} = this.castleStair;
      const along=(x-a)*dx+(z-b)*dz, out=(x-a)*dz-(z-b)*dx;
      if (along>=0 && along<=length && out>=0 && out<=1.1) {
        const low=ground(a+dx*(length-.12)+dz*.65,b+dz*(length-.12)-dx*.65);
        if (low!=null && top-low>.3) {
          const {count:n,run,rise}=castleFlight(length,top-low);
          const k=Math.max(0, Math.ceil((along-1.2)/run));
          if (k<n) land=Math.max(land ?? -Infinity,top-(k ? k*rise : .02));
        }
      }
    }
    // Same landing, sample and tread spacing as modernParts.steps at street detail.
    if (ground) for (const {at:[a,b],dx,dz,top,half,landing} of this.approaches) {
      if (Math.abs(x-a)>13 || Math.abs(z-b)>13) continue;
      const out = (x-a)*dx+(z-b)*dz, across = Math.abs((x-a)*dz-(z-b)*dx);
      if (out < 0 || out > landing+5.1 || across>half+5.1) continue;
      const low = ground(a+dx*(landing+1.5),b+dz*(landing+1.5));
      if (low == null || top-low < .05 || top-low > 2.4) continue;
      const n = Math.max(1,Math.round((top-low)/.16)), rise=(top-low)/n;
      const i = Math.max(0,Math.ceil(Math.max(out-landing,across-half)/(.34*rise/.16)));
      if (i<n) land = Math.max(land ?? -Infinity, top-i*rise);
    }
    return land;
  }

  /** A vertical wheel gesture can start and end in air on opposite sides
   * of an arch. Check its full height interval, including slanted openings. */
  verticalStop(at: LngLat, from: number, to: number, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    let stop = to;
    for (const s of solids) {
      if ('ring' in s ? !s.passage || !covers(x, z, s) : (!s.arches && !s.gates.length) || !touches(x, z, s, solids)) continue;
      const top = 'ring' in s ? s.high : topOf(s, at, ground);
      const bottom = 'ring' in s ? s.low : passageCeiling(x, z, s, at, top, ground);
      if (!Number.isFinite(bottom) || bottom >= top) continue;
      if (to < from && from >= top && stop < top + EYE) stop = Math.min(from, top + EYE);
      if (to > from && from < bottom && stop > bottom - 0.3) stop = Math.max(from, bottom - 0.3);
    }
    return stop;
  }

  /** Whether a body at this place and height is inside a house, a building or a wall. */
  blocked(at: LngLat, altitude: number, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    for (const s of solids) {
      if ('ring' in s) { if (altitude > s.low && altitude < s.high && covers(x, z, s, s.stair ? 0 : BODY) && altitude < (s.surface?.(x, z) ?? s.high)) return true; }
      else if (touches(x, z, s, solids)) {
        const top = topOf(s, at, ground);
        if (altitude < top && altitude >= passageCeiling(x, z, s, at, top, ground)) return true;
      }
    }
    return false;
  }
  /** What a look meets at a place `x`, `z` metres from the forum and so high: a house, or anything else (null); undefined where there is only air. Its roof is taken lower than for one who flies over it. */
  met(x: number, z: number, altitude: number): House | null | undefined {
    for (const s of this.at(x, z)) if ('ring' in s && altitude > s.low && altitude < (s.house ? s.full : s.high) && covers(x, z, s)) return s.house ?? null;
    return undefined;
  }
  /** Whether a house or a building stands between the eye and a point, both [east, south, height]; not the one the point is on, nor what stands close by it. */
  hides(eye: readonly [number, number, number], to: readonly [number, number, number]) {
    const [dx, dz, dy] = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]], far = Math.hypot(dx, dz), own = this.at(to[0], to[1]).filter((s) => 'ring' in s && covers(to[0], to[1], s));
    for (let d = 2; d < far - 12; d += Math.max(1.5, d * 0.008)) {
      const t = d / far, x = eye[0] + dx * t, z = eye[1] + dz * t, y = eye[2] + dy * t;
      for (const s of this.at(x, z)) if ('ring' in s && y < s.full && y > s.low && !own.includes(s) && covers(x, z, s)) return true;
    }
    return false;
  }
  /** The highest roof or wall over this place, or none: what one can stand under is none. */
  top(at: LngLat, ground: (at: LngLat) => number | null) {
    const [x, z] = townAt(at), solids = this.at(x, z);
    let top: number | null = null;
    for (const s of solids) {
      if ('ring' in s) {
        if (!s.passage && covers(x, z, s, s.stair ? 0 : BODY)) top = Math.max(top ?? -Infinity, s.surface?.(x, z) ?? s.high);
      } else if (touches(x, z, s, solids) && !(s.arches && under(x, z, s) < Infinity) && !gateAt(x, z, s)) {
        top = Math.max(top ?? -Infinity, topOf(s, at, ground));
      }
    }
    return top;
  }
}
/** Inverse of frameOf. Use the close-up surfaces in medievalCastle even
 * while a simpler mesh is on screen, so changing detail never moves the eye. */
function walkableTop(m: Monument & { floor: number }) {
  if (m.kind !== 'wallStair' && m.kind !== 'castleKeep') return;
  const [w, d, h] = m.size, a = m.turn * RAD, ox = Math.sin(a), oz = -Math.cos(a);
  const steps = Math.round(h / 0.25), walk = h - 2.35;
  return (x: number, z: number) => {
    const dx = x - m.at[0], dz = z - m.at[1], u = oz * dx - ox * dz;
    if (m.kind === 'wallStair') {
      const step = Math.max(1, Math.min(steps, 1 + Math.floor((u / w + 0.5) * steps)));
      return m.floor + h * step / steps;
    }
    const r = Math.max(Math.abs(u), Math.abs(ox * dx + oz * dz + d / 2));
    if (r >= w / 2 - 0.5 - BODY) return m.floor + h;
    if (r >= 5.3) return m.floor + walk;
    if (r >= 4.1) return m.floor + walk - 0.45;
    if (r >= 2.9 - BODY) return m.floor + walk - 0.9;
    return m.floor + 12.6;
  };
}
function covers(x: number, z: number, { ring, house, clearance }: Building, radius = 0) {
  if (clearance !== undefined) radius = Math.min(radius, clearance);
  // Narrow upper-town lanes. Keep the facade solid, but use the
  // same shoulder room as in a cloister, including around corners.
  if (house && radius > 0 && x > -274 && x < 74 && z > -137 && z < 289)
    radius = Math.min(radius, .36);
  // Through Rua do Corvo the opposing façades leave only 1.55 m between
  // them. Retain the walls and the camera's near plane, with shoulder room.
  if (house && radius > 0 && z > -181 && z < -154 && x > -330 && x < -303)
    radius = Math.min(radius, .38 + Math.max(0, Math.abs(x + 306.3 + .29 * (z + 183.5)) - 2) * .1);
  if (!inside(x, z, ring)) return radius > 0 && awayFrom(x, z, ring) < radius;
  const court = house?.courts?.rings.find(r => inside(x, z, r));
  return !court || (radius > 0 && awayFrom(x, z, court) < radius);
}
const touches = (x: number, z: number, { a, b, half, clearance }: Stretch, solids: Solid[]) => {
  const gap = fromLine(x, z, a, b) - half;
  if (gap >= clearance) return false;
  // The castle stairs are only 0.60–0.75 m wide. Keep the near plane
  // clear of the wall without pushing the eye up onto its parapet.
  return gap < 0.3 || !solids.some(s => 'ring' in s && s.stair && inside(x, z, s.ring));
};
/** how deep an aqueduct's channel is with the crown of the arch under it, m */
const CHANNEL = 2.5;
/** How far under an aqueduct's top there is air at this place, m: under the round of the arch one stands in; none in a pier. */
const under = (x: number, z: number, { spans }: Stretch) => {
  if (!spans) return CHANNEL;
  for (const { at, along, half, crown, slant } of spans) {
    const dx = x - at[0], dz = z - at[1], u = Math.abs(dx * along[0] + dz * along[1] - slant * (dz * along[0] - dx * along[1]));
    if (u < half - BODY / 2 && Math.hypot(dx, dz) < half + 4) return crown + half - Math.sqrt(half * half - u * u);
  }
  return Infinity;
};
// Project along the wall even where two almost collinear curtains meet
// at a gate. A radial test can leave an impassable lip at both mouths.
const projectedGates = new Set([
  'castle-gate', 'castle-inner-gate', 'castle-inner-gate-early', 'porta-do-sol',
  'town-gate', 'town-gate-late', 'town-gate-inner', 'arco-baixo', 'arco-grande',
  'porta-da-traicao', 'porta-de-belcouce', 'quinchorro', 'porta-nova',
  'porta-dos-cruzios', 'porta-nova-gap',
]);
const gateAt = (x: number, z: number, { a, b, gates, half, clearance }: Stretch) => gates.find(({ id, at, width }) => {
  const dx = x - at[0], dz = z - at[1];
  if (!projectedGates.has(id) && !id.startsWith('couraca-')) return Math.hypot(dx, dz) < width / 2;
  const u = b[0] - a[0], v = b[1] - a[1], length = Math.hypot(u, v);
  // touches() already measures distance to the wall face. The survey
  // point itself may be a few cm off its axis (e.g. Arco Baixo).
  // Adjacent short segments also cover the mouth at a joint (Quinchorro).
  return Math.abs(dx * u + dz * v) < width * length / 2 &&
    Math.abs(dx * v - dz * u) < (half + clearance + .12) * length;
});
function passageCeiling(x: number, z: number, s: Stretch, at: LngLat, top: number, ground: (at: LngLat) => number | null) {
  const gate = gateAt(x, z, s);
  if (gate?.arch === 'open') return Infinity;
  return Math.max(s.arches ? top - under(x, z, s) : -Infinity, gate ? (ground(at) ?? 0) + gate.height : -Infinity);
}
const topOf = (s: Stretch, at: LngLat, ground: (at: LngLat) => number | null) => s.top ?? (ground(at) ?? 0) + s.tall;

/** How far the nearest house, building or wall is, across every year: below 0 if the place is inside one. */
export function clearanceOf(towns: readonly Town[], at: LngLat) {
  const [x, z] = townAt(at);
  let best = Infinity;
  for (const town of towns) {
    for (const h of town.houses) {
      const ring = houseRing(h), court = h.courts?.rings.find(r => inside(x, z, r));
      if ((!court || h.courts?.deck != null) && inside(x, z, ring)) return -1;
      best = Math.min(best, awayFrom(x, z, court ?? ring));
    }
    for (const m of town.monuments) if (bars(m)) for (const ring of footprints(m, town.year)) {
      if (inside(x, z, ring)) return -1;
      best = Math.min(best, awayFrom(x, z, ring));
    }
    for (const w of town.walls) best = Math.min(best, wallAway(x, z, w) - w.thick / 2);
  }
  return best;
}
