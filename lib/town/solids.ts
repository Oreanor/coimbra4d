import { courtLevel as almedinaCourt } from './monuments/almedinaTerrace.ts';
import { squareFloors as almedinaFloors } from './almedinaSquare.ts';
import { stairFloors as almedinaStairFloors, stairRail as almedinaStairRail } from './almedinaStair.ts';
import { JOSE_FLOORS } from './monuments/joseTerrace.ts';
import { GARDEN_FLOORS } from './monuments/ilhaGarden.ts';
import { SE_FLOORS } from './monuments/seNovaTerrace.ts';
import { marketFloors } from './monuments/marketYard.ts';
import { PASSAGE as LONG_PASSAGE, passageFloor, passageSolids } from './monuments/longHousePassage.ts';
import { walkFloor } from './navarroWalk.ts';
import { localOf, stepsFloors, stepsSolids } from './monuments/montarroioStepsPlan.ts';
import { FORUM_BODY, FORUM_FLOORS } from './monuments/forumLane.ts';
import { SEBASTIAO_BEDS, SEBASTIAO_STEPS } from './monuments/suburbChapels.ts';
import { MUSEUM_RINGS } from './monuments/museumWing.ts';
import { EAST_ORIGIN, EAST_RINGS } from './monuments/pequenitosEastPlan.ts';
import { PATIO_ORIGIN, PATIO_RINGS } from './monuments/pequenitosPatioPlan.ts';
import { UPPER_RINGS } from './monuments/subRipasPlan.ts';
import { REBUILT, ritaRings, ritaTerrace, ritaWalls, TERRACE } from './monuments/santaRitaPlan.ts';
import { CLOISTER, DOOR, DOOR_HALF, DOOR_SILL, trindadeCeilings, trindadeFloors, trindadePiers, trindadeRings, trindadeWalls, WALK_TOP, WEST, YARD } from './monuments/trindadePlan.ts';
import * as ARTES from './monuments/artesPlan.ts';
import { FACE as JERONIMO_FACE, footprint as jeronimoFootprint, SETBACK } from './monuments/jeronimoPlan.ts';
import { apronAt, apronBoxes, bedRings, bedTop, churchRings, platformRing, REBUILT as CHURCH_REBUILT, SILL, slabRing, stairAt, stairRing, STEPS as CHURCH_STEPS, stepsAt, stepsRing } from './monuments/trindadeChurchPlan.ts';
import { houseRing } from './footprint.ts';
import { annex7081 } from './santoAntonio556.ts';
import { apron597Plan, villa597Plan } from './bairro597Plan.ts';
import { lagar575Plan } from './lagar575Plan.ts';
import { postSolids } from './anteportas.ts';
import { barnOutline, worksOutline } from './monuments/cruzHouses.ts';
import { inRing } from '../../src/geometry/planar.ts';
import { stairRooms, stairFoot, stairHeight, sides as stairSides } from './monuments/seStairs.ts';
import { court13Level, nurseryLevel, yard13 } from './couracaLevels.ts';
import { links, norteLevel, nortePath, nortePlot, norteYear } from './monuments/seNorte.ts';
import { eastFootprints } from './monuments/palaceLines.ts';
import { PRESS_WALLS } from './monuments/universityPress.ts';
import { ponteWalls, WEST_END } from './monuments/edificioPonte.ts';
import { POST_FLOOR, POST_STAIR, POST_WALLS } from './monuments/postOffice.ts';
import { FOOTBRIDGE, isFootbridge, undercroftOf, undercroftSolids } from './undercroft.ts';
import { HALL, LODGE, NORTH_END, TANK } from './monuments/gasworks.ts';
import { BLOCK, RANGE } from './monuments/saoTomas.ts';
import { terceirosOutline } from './monuments/terceirosPlan.ts';
import { court as upperCourt, deck, flightBox, guards, roof as upperRoof, screens, seFlights, seUpperFloor, type Rect as SeRect } from './monuments/seUpper.ts';
import { lateFragments, ruinFragments } from './monuments/forumPlan.ts';
import { BACK as COURTS_BACK, FRONT as COURTS_FRONT } from './monuments/lawCourts.ts';
import { YARD_RING, outlines as marianosOutlines, yardAt } from './monuments/marianos.ts';
import { NOVA_ADDED, NOVA_CHOIR } from './monuments/modernChurches.ts';
import { isVilaMarini, mariniSolids } from './vilaMarini.ts';
import { isMercadoLanding, mercadoWalk } from './mercadoLanding.ts';
import { isWaterTower, waterTowerSolids } from './waterTower.ts';
import { isHotelCanopy } from './machado529.ts';
import { CANOPY, canopySolids, isPetrolCanopy } from './lousa553.ts';
import { isMilagreCanopy, milagreCanopySolids, SHED8427 } from './milagreYards.ts';
import { esperancaFence, isEsperancaCanopy } from './esperanca579.ts';
import { isCancaoStage, STAGE, stageSolids } from './cancaoStage.ts';
import { bellFloors, isBellRange } from './bellYard.ts';
import { isForno534Open } from './forno534.ts';
import { CEILING, CORREIOS, correiosFloors, correiosWalls, PASSAGE } from './correiosLevels.ts';
import { privatePlan, type PrivatePlan } from './altaPrivate.ts';
import { access, sacristyApron, sacristyFoot, sacristyToe, sacristySill, naveSupports, pedreiraLanding, pedreiraLevel, treads } from './monuments/altaAccess.ts';
import { terrainLevels } from './monuments/collegeLevels.ts';
import { SE_SILL, PORCH_PARAPET, porchReturns, RETURN_LIMIT, returnDrop, RETURN_RUN, backCourse, returnCourse, returnWidth, greatFoot, STEPS_1934, terraceSteps } from './monuments/seVelhaWalk.ts';
import { castleFlight, castleSideLevel, palaceParts, gateTreads, gateBox, RING as palaceRing } from './monuments/alcacovaWalk.ts';
import { VIA_LATINA, altaWalk, collegeApron, APRON_COURSES } from './monuments/altaWalk.ts';
import type { LngLat } from '../../src/world3d/mercator.ts';
import { EYE } from '../FreeEye.ts';
import { townAt } from './coordinates.ts';
import { steppedCoping } from '../../cities/coimbra/walls.ts';
import { spansOf } from './aqueduct.ts';
import type { Gate, House, Monument, P, Town, Wall } from './city.ts';
import { pathOf } from './wallPath.ts';
import { altaCourts, aroundCourts, receptionReturn } from './monuments/altaCourts.ts';
import { sidePlan } from './monuments/militaresPlan.ts';
import { castleRings } from './monuments/cruzTowerPlan.ts';
import { archSolids } from './monuments/seVelhaArch.ts';
import { complexPoint } from './monuments/medievalVolumes.ts';
import { closeSolids } from './monuments/cruzClosePlan.ts';
import { cuts, stair as cruzStair } from './monuments/cruzAccess.ts';
import { gateWalks, mangaWalks, openBay, REVEAL, WALK_DEPTH } from './monuments/cruzArcades.ts';
import { COURT, FLIGHTS, poolArms, ROUND } from './monuments/mangaFrame.ts';
/** The walled ground before the old cathedral. */
const SE_TERRACE = SE_SILL - 1.1;

export { houseRing };

// The houses, the buildings of their own and the walls, as volumes the eye cannot enter.

/** one stretch of a wall: its top is known, or so high over the ground */
type Stretch = { a: P; b: P; half: number; clearance: number; top: number | null; tall: number; /** one walks through these */ gates: readonly Gate[]; /** arches on piers: only the channel on them is in the way */ arches: boolean; /** its openings, where they are known: then its piers and its closed lengths are in the way down to the ground */ spans: Span[] | null };
/** an opening of an aqueduct: its middle, the way of the wall there, half its width, how far under the top its crown is, how far it slants for each metre across the wall */
type Span = { at: P; along: P; half: number; crown: number; slant: number };
type Building = { seShell?:boolean; route?:Pick<PrivatePlan,'open'>; ring: P[]; low: number; high: number; stair?: boolean; clearance?: number; surface?: (x: number, z: number) => number; /** up to here it surely hides what is behind it: a tower or a gable may stand higher */ full: number; house?: House };
type Solid = (Building & { passage?: boolean }) | Stretch;

const RAD = Math.PI / 180;
/** how wide the eye is, m */
export const BODY = 0.7;

const fromLine = (x: number, z: number, [x0, z0]: P, [x1, z1]: P) => {
  const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - (x0 + dx * t), z - (z0 + dz * t));
};
const awayFrom = (x: number, z: number, ring: readonly P[]) => {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) best = Math.min(best, fromLine(x, z, ring[j], ring[i]));
  return best;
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
  if (m.blocks) return m.blocks.filter(b => b.base === 0).map(b => monumentRing(m, b.bounds));
  // One passes under the walk over the lane of Forum Coimbra.
  if (m.kind === 'forumCoimbra') return [FORUM_BODY];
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
    const routes = access(m.id,year);
    if (routes.length) parts = parts.flatMap(p=>aroundCourts(p,routes));
    return parts.map(([a, b, c, d]) => monumentRing(m, [a - ox, b - oz, c - ox, d - oz]));
  };
  if (m.kind === 'museum') return MUSEUM_RINGS.map(ring => ring.map(([x, z]) => monumentPoint(m, x, z)));
  if(year===2026 && m.id==='casa-dos-melos-east')return boxes(0,0,[
    [-9.48,-9.6,18.17,-.48],[15.9,-16.88,21.14,-7.52],
    [-9.59,-23.94,10.64,-23.7],[-9.59,-23.7,-9.3,-13.6]])
      .concat([[[10.64,-16.88],[21.14,-16.88],[21.17,-21.37],[21.94,-29.26],
        [12.01,-30.17],[10.64,-24]].map(([u,v])=>monumentPoint(m,u,v))]);
  if(year===2026 && m.id==='casa-dos-melos')return boxes(0,0,[[-13.12,-8.68,17.12,-.61],[-9.08,-16.65,16.48,-8.68]]);
  if(year===2026 && m.id==='casa-dos-melos-labs')return boxes(0,0,[[1.6,-8.26,23.46,.06],[-8.97,-8.26,1.6,-2.14],[-21.38,-8.26,-8.97,-1.42]]);
  if (m.kind==='jeronimoDormitory') {
    const half=m.size[0]/2,d=m.size[1];
    return boxes(0,0,[[-half,-d,SETBACK.from,0],[SETBACK.from,-d,half,-SETBACK.deep]]);
  }
  if (m.kind==='jeronimoHouse') {
    const plan=altaWalk(m,year)!;
    return boxes(0,0,jeronimoFootprint(year).flatMap(p=>aroundCourts(p,[...plan.courts,...plan.galleries,...plan.entrances])));
  }
  if (m.kind==='edificioPonte') return ponteWalls().map(ring=>ring.map(([x,z])=>monumentPoint(m,x,z)));
  if (m.kind==='postOffice') return [POST_WALLS.map(([x,z])=>monumentPoint(m,x,z))];
  if (m.kind==='ponteWestEnd') return [WEST_END.map(([x,z])=>monumentPoint(m,x,z))];
  if (m.kind==='terceirosCollege') return [terceirosOutline(year).map(([x,z])=>monumentPoint(m,x,z))];
  if (m.kind==='saoTomas') return boxes(0,0,[[...RANGE],[...BLOCK]]);
  if (m.kind==='gasworks') return [...boxes(0,0,[[...HALL],[...NORTH_END],[...LODGE]]), Array.from({length:12},(_,i)=>{ const a=i*Math.PI/6; return monumentPoint(m,TANK.x+Math.cos(a)*TANK.r,TANK.z+Math.sin(a)*TANK.r); })];
  if (m.kind==='tramShed') { const h=m.size[0]/2,d=m.size[1]; return boxes(0,0,[[-h,-d,h,-d+.3],[-h,-d,-h+.3,0],[h-.3,-d,h,0]]); }
  if (m.id==='university-press') return [PRESS_WALLS.map(([x,z]) => monumentPoint(m,x,z))];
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
  if (m.id === 'trindade-church') return churchRings().map(r => r.map(([x,z]) => monumentPoint(m,x,z)));
  if (m.id === 'trindade') return trindadeRings().map(r => r.map(([x,z]) => monumentPoint(m,x,z)));
  if (m.id === 'law-courts') return [monumentRing(m,COURTS_FRONT),monumentRing(m,COURTS_BACK)];
  if (m.id === 'marianos') return marianosOutlines(year).map(r => r.map(([x,z]) => monumentPoint(m,x,z)));
  if (m.id === 'santa-rita') return ritaRings(year).map(r => r.map(([x,z]) => monumentPoint(m,x,z)));
  if (m.id === 'se-velha-wax-house') {
    // On the ground there are the passage to the choir and the two sides of the arch over the street.
    return archSolids().slice(0,3).map(s=>s.ring.map(([x,z])=>inSe(m,x,z)));
  }
  const palace = palaceParts(m.id, year);
  if (palace) return palace.map(inPalace);
  const plan = altaWalk(m, year);
  if (plan) {
    if (m.id==='pedreira' && year===2026) {
      // Keep the access cuts in the core. The recessed portal is between
      // the two street wings, not on the outside of a continuous rectangle.
      const core=aroundCourts([-29.9,-26.7,9.57,0],[
        ...plan.courts,...plan.galleries,...plan.entrances,
        {box:[-29.9,-2.16,-3,0],level:0},
      ]);
      const edge=(...points:P[])=>points.map(([x,z])=>monumentPoint(m,x,z));
      return [...boxes(0,0,core),
        edge([-29.9,-30.7],[-19.25,-30.32],[-19.25,-26.7],[-29.9,-26.7]),
        edge([-13.85,-30.13],[9.71,-29.3],[9.57,-26.7],[-13.85,-26.7]),
        edge([9.57,-19.64],[33.86,-20.63],[34.99,-1.34],[12.92,2.52],[9.57,0]),
        edge([6.17,-4.22],[12.92,2.52],[12.49,8.17],[7.73,7.08])];
    }
    if (m.id==='artes-1911') return [...boxes(0,0,ARTES.bodies(year).flatMap(p=>aroundCourts(p,[...plan.courts,...plan.galleries,...plan.entrances]))),
      ARTES.BLOCK.map(([x,z])=>monumentPoint(m,x,z))];
    const [w,d] = m.size;
    return boxes(0, 0, aroundCourts([-w/2,-d,w/2,0], [...plan.courts, ...plan.galleries, ...plan.entrances,...(m.id==='se-velha-cloister'&&year===norteYear?links.map(l=>({box:l.opening,level:0})):[])]));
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
  if (m.kind === 'cityHall') return boxes(-32.29,-3.14,[[-56.39,-36.84,-10.09,-2.14],[-39.54,-2.14,-25.94,-.54]]);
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
  if (m.kind === 'santaCruzWorks') return [worksOutline.map(([x,z]) => monumentPoint(m,x,z))];
  if (m.id === 'santa-cruz-barn') return [barnOutline(year).map(([x,z]) => monumentPoint(m,x,z))];
  if (m.kind === 'santaCruzCloister') return boxes(-22.4, -35.9, m.look?.state === 'romanesque' ? [
    [-42.4, -68.1, -35, -36.65], [-42.55, -71.8, -6.65, -64.45],
    [-35, -37.2, -7.2, -36.7], [-7.2, -64.45, -6.7, -37.2],
  ] : [
    [-56.4, -70.1, -43.2, -35.9], [-43.2, -37.2, -5.8, -36.7],
    // from 1888 the ranges by the garden are the house santa-cruz-works; this keeps to the inside of its walls
    ...(year < 1888 ? [[-57.8, -83.5, -8.8, -70.1], [-8.8, -86.7, 13, -71.6]] : [[-54, -82.3, -3.2, -70.1]]) as Footprint[],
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
  // the front of 1725 in its niche, the trough before it; the stairs round it are an object of their own
  if (m.id === 'fonte-nova-steps') return boxes(0, 0, [[-3.53, -1.25, 3.53, -0.2], [-2.7, -0.6, 2.7, 1.1]]);
  if (m.kind === 'subRipasUpper') return UPPER_RINGS.map(r => r.map(([x, z]) => monumentPoint(m, x, z)));
  if (m.kind === 'pequenitosPatio') return PATIO_RINGS.map(r => r.map(([u, v]) => monumentPoint(m, u - PATIO_ORIGIN[0], v - PATIO_ORIGIN[1])));
  if (m.kind === 'pequenitosEast') return EAST_RINGS.map(r => r.map(([u, v]) => monumentPoint(m, u - EAST_ORIGIN[0], v - EAST_ORIGIN[1])));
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
    [-31, -119, 1, -100.4], [1, -116.6, 36, -100.4],
    [-71, -121.2, -31, -105], [-71, -89.6, -31, -62.4],
    [-71, -105, -55, -89.6], [-43.4, -105, -31, -89.6],
  ]).concat([eastFootprints().wing, eastFootprints().pavilion].map(r => r.map(([x, z]) => monumentPoint(m, x + 11.8, z - 2.6))));
  // its own frame looks to the street from (45.4, -82.5) of the palace's
  if (m.id === 'porta-ferrea') return eastFootprints().jambs.map(r => r.map(([x, z]) => monumentPoint(m, -82.5 - z, x - 45.4)));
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

type Terrace = { replace?:boolean; ring: P[]; height: number; slope?: (x: number,z: number,land?: number | null) => number };

/** The volumes of one year. */
type SolidTown = Pick<Town, 'houses' | 'monuments' | 'walls'> & { year?: number };
export class Solids {
  private norte=false;
  private couraca13=false;
  private nursery=false;
  private readonly seRuns:{m:Monument & {floor:number}; rooms:ReturnType<typeof stairRooms>}[]=[];
  private stairAt(x:number,z:number,eye:number|null){
    for(const {m,rooms} of this.seRuns){
      const dx=x-m.at[0],dz=z-m.at[1];
      if(Math.abs(dx)>36||Math.abs(dz)>36)continue;
      const a=m.turn*RAD,c=-Math.cos(a),s=Math.sin(a);
      const u=dx*c-dz*s,v=dx*s+dz*c;
      if(eye==null){
        if(rooms.some(({box:[l,t,r,b]})=>u>=l&&u<=r&&v>=t&&v<=b))return m.floor;
      }else{
        const h=stairHeight(rooms,u,v,eye-m.floor);
        if(h!=null)return m.floor+h;
      }
    }
    return null;
  }
  private upper?:{m:Monument & {floor:number}; flights:ReturnType<typeof seFlights>};
  cloisterFloor(x:number,z:number,from:number|null){
    if(from!=null){
      const step=this.stairAt(x,z,from);
      if(step!=null)return step;
    }
    if(!this.upper)return null;
    const {m,flights}=this.upper, dx=x-m.at[0], dz=z-m.at[1];
    if(Math.abs(dx)>40||Math.abs(dz)>40)return null;
    const a=m.turn*RAD,c=-Math.cos(a),s=Math.sin(a);
    const y=seUpperFloor(flights,dx*c-dz*s,dx*s+dz*c,from==null?null:from-m.floor);
    return y==null ? null : m.floor+y;
  }

  private readonly squares = new Map<number, Solid[]>();
  private readonly floors = new Map<number, Terrace[]>();
  private courts: typeof terrainLevels = [];
  private stairEnds?: {m:Monument; year:number};
  private earlyPorch?: Monument;
  private forecourt?: { church:Monument; year:number };
  private bishopPorch?: Monument & {floor:number};
  private castleStair?: { p: P; dx: number; dz: number; length: number; top: number };
  private readonly approaches: { at: P; dx: number; dz: number; top: number; half: number; landing: number; apron?: number; straight?: boolean }[] = [];

  constructor(town: SolidTown) {
    for (const _ of this.indexTown(town)) { /* synchronous callers */ }
  }
  /** The grid has callbacks into the original house objects. Build in place
   * without publishing a partial grid or blocking a neighbouring map's frames. */
  static async prepare(town: SolidTown, signal: AbortSignal) {
    signal.throwIfAborted();
    const solids = new Solids({ houses: [], walls: [], monuments: [] });
    let until = performance.now() + 4;
    for (const _ of solids.indexTown(town)) {
      if (performance.now() < until) continue;
      const scheduler = (globalThis as { scheduler?: { yield?(): Promise<void> } }).scheduler;
      await (scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve, 0)));
      signal.throwIfAborted();
      until = performance.now() + 4;
    }
    return solids;
  }
  private *indexTown(town: SolidTown) {
    const terraces: Terrace[] = [];
    let count = 0;
    for (const h of town.houses) {
      if (!(++count % 128)) yield;
      if (isFootbridge(h, town.year ?? 2026)) { this.add({ ring: houseRing(h), low: FOOTBRIDGE.low, high: FOOTBRIDGE.top, full: FOOTBRIDGE.top, passage: true, house: h }); continue; }
      const under = undercroftOf(h, town.year ?? 2026);
      if (under) {
        const { standing, over, ceiling, floor } = undercroftSolids(h, under), roof = (h.lidar ?? h.front?.profile)?.ridge ?? h.floor + h.floors * 3.3 + 1.5;
        for (const ring of standing) this.add({ ring, low: h.foot - 1, high: roof + 1.5, full: roof, house: h });
        if (floor !== undefined) this.add({ ring: over, low: h.foot - 1, high: floor + .35, full: floor, house: h });
        this.add({ ring: over, low: ceiling, high: roof + 1.5, full: roof, passage: true, clearance: .05, house: h });
        continue;
      }
      const raised = postSolids(h, town.year ?? 2026);
      if (raised) {
        // One walks between the posts, along the covered way.
        const high = h.floor + h.floors * 4.2 + 6, full = h.floor + h.floors * 3.3 + 1.5;
        this.add({ ring: raised.rooms, low: h.foot - 1, high, full, house: h });
        for (const ring of [...raised.posts, ...raised.walls]) this.add({ ring, low: h.foot - 1, high: raised.low, full: raised.low, house: h, clearance: .05 });
        for (const ring of raised.seats) this.add({ ring, low: h.foot - 1, high: h.floor + .8, full: h.floor + .45, house: h, clearance: .05 });
        this.add({ ring: raised.ring, low: raised.low, high, full, house: h, passage: true, clearance: .05 });
        terraces.push({ ring: raised.way, height: h.floor + .01 });
        continue;
      }
      if (h.podium != null) {
        this.add({ ring: houseRing(h), low: h.foot - 1, high: h.podium + .35, full: h.podium, house: h });
        for (const t of h.towers ?? []) {
          this.add({ ring: t.ring, low: h.podium - .1, high: t.top + .35, full: t.eaves ?? t.top, house: h });
        }
        continue;
      }
      const wing=annex7081(h,town.year??2026);
      if(wing) this.add({ring:wing.ring,low:h.foot-1,high:wing.roof(wing.back)+1.5,full:wing.roof(wing.front),house:h});
      const apron=apron597Plan(h,town.year??2026);
      const court575=lagar575Plan(h,town.year??2026);
      if(court575) {
        terraces.push(...court575.floors);
        for(const wall of court575.walls) {
          const high=wall.railFloor===undefined?wall.height:wall.railFloor+EYE+.3;
          this.add({ring:wall.ring,low:h.foot-4,high,full:wall.height,clearance:court575.clearance});
        }
      }
      if(apron && !h.lidar?.planes && !h.lidar?.compound && !h.lidar?.parts)
        terraces.push({ring:apron.walkRing,height:apron.height,slope:apron.slope});
      const villa=villa597Plan(h,town.year??2026);
      if(villa) {
        this.add({ring:villa.outline,low:h.foot-1,high:103.43+1.5,full:100.11,house:h});
        this.add({ring:villa.terrace,low:h.foot-1,high:95.74,full:94.82,house:h});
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
      if(isVilaMarini(h,town.year??2026)) for(const s of mariniSolids(h))
        this.add({ring:s.ring,low:s.low,high:s.high,full:s.high,house:h,clearance:.1});
      if(town.year===2026 && isMercadoLanding(h)){
        // An open canopy: one walks about under it, round the glass of the pit and the stair.
        const w=mercadoWalk(h);
        for(const ring of w.floors)terraces.push({ring,height:w.level,replace:true});
        for(const ring of w.solids)this.add({ring,low:w.low,high:w.high,full:w.high,house:h,clearance:.1});
        this.add({ring:w.canopy,low:w.soffit,high:w.soffit+.6,full:w.soffit+.3,passage:true,clearance:.05});
        continue;
      }
      if(isForno534Open(h,town.year??2026)) continue;
      // The hotel canopy hangs from the wall across the street: one walks under it.
      if(isHotelCanopy(h,town.year??2026)){ this.add({ring:h.outline!,low:h.floor+3.2,high:h.floor+4.2,full:h.floor+4.1,house:h,passage:true,clearance:.05}); continue; }
      if(isEsperancaCanopy(h,town.year??2026)){
        this.add({ring:esperancaFence(h),low:h.foot-.28,high:114.01,full:114.01,house:h,clearance:.1});
        this.add({ring:h.outline!,low:113.91,high:115.04,full:115.04,house:h,passage:true,clearance:.05});
        continue;
      }
      if(isMilagreCanopy(h,town.year??2026)){
        for(const ring of milagreCanopySolids().posts)this.add({ring,low:h.foot-1,high:SHED8427.low,full:SHED8427.low,house:h,clearance:.1});
        this.add({ring:SHED8427.ring,low:SHED8427.low-.1,high:SHED8427.high,full:SHED8427.high,house:h,passage:true,clearance:.05});
        continue;
      }
      if(isCancaoStage(h,town.year??2026)){
        const stage=stageSolids();
        for(const ring of stage.posts)this.add({ring,low:h.foot-1,high:STAGE.under,full:STAGE.under,house:h,clearance:.1});
        this.add({ring:stage.roof,low:STAGE.under,high:34.9,full:34.9,house:h,passage:true,clearance:.05});
        terraces.push({ring:stage.slab,height:STAGE.slab,replace:true});
        continue;
      }
      if(isBellRange(h,town.year??2026)) terraces.push(...bellFloors());
      if(isPetrolCanopy(h,town.year??2026)){
        // One walks between the pumps under the deck; the far side is a wall.
        const w=canopySolids(h);
        for(const ring of w.posts)this.add({ring,low:h.foot-1,high:CANOPY.soffit,full:CANOPY.soffit,house:h,clearance:.1});
        this.add({ring:w.wall,low:h.foot-1,high:CANOPY.soffit,full:CANOPY.soffit,house:h,clearance:.1});
        this.add({ring:h.outline!,low:CANOPY.soffit,high:CANOPY.top,full:CANOPY.top,house:h,passage:true,clearance:.05});
        continue;
      }
      if(isWaterTower(h,town.year??2026)){
        // An open frame: one passes between the posts, under the deck.
        const w=waterTowerSolids();
        for(const ring of w.posts)this.add({ring,low:h.foot-1,high:w.top,full:w.top,house:h,clearance:.1});
        this.add({ring:w.deck,low:w.soffit,high:w.top+1.5,full:w.top,house:h,passage:true,clearance:.05});
        continue;
      }
      if(h.seed===CORREIOS && (town.year??2026)>=1701 && h.outline?.length===4){
        // One walks through the gate into the court.
        for(const f of correiosFloors())terraces.push(f);
        for(const ring of correiosWalls())this.add({ring,low:h.foot-1,high,full:profile?.eaves??h.floor+h.floors*3.3+1.5,house:h,clearance:.2});
        this.add({ring:[...PASSAGE],low:CEILING,high,full:CEILING,passage:true,clearance:.05});
        continue;
      }
      const route=!h.profile && town.year===2026?privatePlan(h):undefined;
      if(route){
        terraces.push({ring:route.court,height:route.level,replace:true});
        for(const cell of route.cells){
          const ring=route.ring(cell.box);
          terraces.push({ring,height:cell.y,replace:true});
          this.add({ring,low:cell.y+2.65,high,full:cell.y+2.65,passage:true,clearance:.12});
        }
      }
      const east=!h.profile && town.year===norteYear && h.seed===nortePlot;
      if(!h.profile && town.year===2026 && h.seed===yard13.seed) this.couraca13=true;
      if(!h.profile && town.year===2026 && h.seed===292349054 && h.lidar?.compound?.groups?.length===6) this.nursery=true;
      if(east)for(const l of links)for(const cell of l.cells){
        this.norte=true;
        this.add({ring:cell.ring,low:l.ceiling,high,full:l.ceiling,passage:true,clearance:.05});
      }
      this.add({ route:east?nortePath:route, ring: houseRing(h), low: h.foot - 1, high, full: profile?.eaves ?? h.floor + h.floors * 3.3 + 1.5, house: h, clearance:court575?.clearance });
      if (h.courts?.deck != null) for (const ring of h.courts.rings) {
        this.add({ ring, low: h.foot - 1, high: h.courts.deck, full: h.courts.deck });
      }
    }
    for (const m of town.monuments) {
      if (!(++count % 8)) yield;
      if (m.blocks) {
        for (const block of m.blocks) {
          const high = m.floor + block.top;
          this.add({ ring: monumentRing(m, block.bounds), low: block.base ? m.floor + block.base : -Infinity,
            high, full: high, passage: block.base > 0 });
        }
        continue;
      }
      const seShell=['se-velha','se-velha-bell-tower','se-velha-wax-house','se-velha-cloister'].includes(m.id);
      if(seShell){
        const rooms=stairRooms(m.id,town.year??m.from);
        if(rooms.length)this.seRuns.push({m,rooms});
        if(rooms.length && m.id==='se-velha'){
          this.add({ring:monumentRing(m,stairFoot(town.year??m.from)),low:m.floor-3.8,
            high:m.floor+2.77,full:m.floor+2.77,passage:true,clearance:0});
        }
        for(const r of rooms)for(const edge of stairSides(r,rooms)){
          const low=m.floor+Math.min(r.start,r.end)-.1,high=m.floor+Math.max(r.start,r.end)+2.7;
          this.add({ring:monumentRing(m,edge.box),low,high,full:high,passage:true,clearance:.12});
        }
      }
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
      const clip = terrainLevels.find(a=>a.id===m.id && (town.year??m.from)>=a.from && (town.year??m.from)<a.to && a.x===m.at[0] && a.z===m.at[1] && a.floor===m.floor && a.turn===m.turn);
      if (clip) this.courts.push(clip);
      if (clip && m.id==='casa-dos-melos-east') {
        terraces.push({ring:monumentRing(m,[-9.59,-23.94,14.89,-8.86]),height:m.floor+3.05});
        for(let i=0;i<22;i++) {
          const right=10.64-1.04-6.32*i/22;
          terraces.push({ring:monumentRing(m,[right,-23.68,i?right+6.32/22:10.64,-21.38]),height:90.61-3.76*i/22});
        }
      }
      if (m.id==='bishops-gate' && m.look?.back==='door') this.bishopPorch=m;
      if (m.id==='se-velha') {
        const year = town.year ?? m.from;
        if(year<1600||year>=1933)this.stairEnds={m,year};
        if(year<1498) {
          this.earlyPorch=m;
          for(let i=0;i<22;i++)this.add({a:monumentPoint(m,-3.26,i?.84+.36*i:0),b:monumentPoint(m,-3.26,1.2+.36*i),half:PORCH_PARAPET.thick/2,/* as high as the eye: nobody walks over it */clearance:BODY,
            top:SE_SILL-.21*i+EYE+.3,tall:5,gates:[],arches:false,spans:null});
        }
        else if(year<1933){
          // The terrace belongs to the cathedral frame (1.10 under its sill).
          // Its own low envelope is deliberately excluded from roofs.
          const end=year<1600?6.3:9.8;
          terraces.push({ring:monumentRing(m,[-16.9,-21,6.2,end]),height:SE_TERRACE});
          terraces.push({ring:monumentRing(m,[-16.55,-21.43,-10.3,-21]),height:SE_TERRACE-.16});
          this.forecourt={church:m,year};
          const rail=(box:Footprint)=>this.add({ring:monumentRing(m,box),low:62.9,high:64.35,full:64.35,clearance:.24});
          rail([-16.9,-21,-16.55,end]);rail([5.85,3.3,6.2,end]);
          if(year>=1800)rail([-16.9,end-.35,6.2,end]);
          else {
            rail([-16.9,end-.35,year<1600?-3.2:-.9,end]);
            rail([year<1600?3.2:5.1,end-.35,6.2,end]);
          }
        }
        const steps=year>=1933 ? STEPS_1934.map(([out,y])=>({half:2.35,out,y})) : year>=1498 ? terraceSteps : [];
        for(const {half,out,y} of steps)
          terraces.push({ring:monumentRing(m,[-half,year>=1498 && year<1933 && half>3.47 ? -2.4 : -.05,half,out]),height:SE_SILL+y});
      }
      if (m.id === 'via-latina') for (let i=-2;i<10;i++) {
        const r=5.8-i*.32;
        const ring=Array.from({length:17},(_,j)=>monumentPoint(m,VIA_LATINA.cx+r*Math.cos(j*Math.PI/16),-.2+r*Math.sin(j*Math.PI/16)));
        terraces.push({ring,height:m.floor+.17*(i+1)});
      }
      // The separate upper mesh is not a second copy of the ground storey.
      if(m.id==='se-velha-press'||m.id==='se-velha-cloister-upper')continue;
      const isSe=m.id==='se-velha-cloister';
      const flights=isSe?seFlights(town.year??m.from):[];
      const shafts=flights.map(f=>({box:flightBox(f),level:0}));
      if(isSe){
        const year=town.year??m.from;
        this.upper={m,flights};
        const wall=(box:SeRect,lo:number,hi:number)=>this.add({
          seShell,ring:monumentRing(m,box),low:m.floor+lo,high:m.floor+hi,full:m.floor+hi,passage:true,clearance:.19
        });
        for(const f of flights){
          for(const box of guards(f))wall(box,0,deck+1.9);
          wall(flightBox(f,-.11,0),2.72,deck+1.9);
        }
        for(const box of screens(year))wall(box,deck,9.5);
        // Keep the eye away from the parapets even when the terrace is open.
        const h=year<1907?9.6:8.25;
        const exits=year===norteYear?links.map(l=>({box:l.opening,level:0})):[];
        for(const e of exits)wall(e.box,-2,deck);
        for(const box of aroundCourts(upperRoof,[{box:[-16.3,-31.4,16.3,-.4],level:0},...exits]))wall(box,deck,h);
        for(const box of aroundCourts([-9.7,-25.8,11.1,-5],[{box:upperCourt,level:0}]))wall(box,deck,h);
        if(year<1907)for(const box of aroundCourts(upperRoof,[{box:upperCourt,level:0}]))wall(box,9.45,11.35);
      }
      const routes = access(m.id,town.year ?? m.from);
      if (m.id === 'se-nova' && (town.year ?? m.from) >= NOVA_CHOIR)
        this.add({ring:monumentRing(m,NOVA_ADDED.box),low:m.floor+NOVA_ADDED.low,high:m.floor+NOVA_ADDED.high,full:m.floor+NOVA_ADDED.high,passage:true});
      if(m.id==='se-nova-sacristy'){
        const sill=m.floor+sacristySill(town.year??m.from);
        terraces.push({ring:monumentRing(m,sacristyApron),height:sill-.16},
          {ring:monumentRing(m,sacristyFoot),height:sill-.32},
          {ring:monumentRing(m,sacristyToe),height:sill-.48});
      }
      if(m.id==='pedreira') terraces.push({ring:monumentRing(m,pedreiraLanding),height:m.floor+pedreiraLevel});
      if(m.id==='se-velha' && routes.length){
        for(const z of naveSupports)for(const x of [-3.6,3.6])
          this.add({ring:monumentRing(m,[x-.71,z-.71,x+.71,z+.71]),low:m.floor,high:m.floor+10,full:m.floor+6,clearance:.24});
      }
      for(const room of routes){
        const low=m.floor+room.ceiling;
        // The south landing runs under the cloister terrace. Its ceiling
        // does not extend to the roof of the cathedral across the walk.
        const landing=m.id==='se-velha' && room.box[0]>=13;
        const high=landing?m.floor+3.4+deck:m.floor+(isSe?deck:m.size[2]+1);
        this.add({seShell,ring:monumentRing(m,room.box),low,high,full:low,passage:true,clearance:.18});
        if(room.axis!=='cut') for(const {box,level} of treads(room))
          terraces.push({ring:monumentRing(m,box),height:m.floor+level});
      }
      // Fragments have no roof. Keep the walking body out of the masonry
      // while leaving the rest of the open ruin at its own ground level.
      const fragments=m.id==='court-late'?lateFragments:m.id==='forum-ruin'?ruinFragments:null;
      if(fragments) for(const box of fragments) this.add({
        ring:monumentRing(m,box),low:m.floor-3,high:m.floor+3.4,full:m.floor+1.6,passage:true,clearance:.18
      });
      if (m.id==='university-press') {
        const a=m.turn*RAD;
        this.approaches.push({at:monumentPoint(m,0,0),dx:Math.sin(a),dz:-Math.cos(a),
          top:m.floor+.3,half:1.9,landing:1.4});
      }
      if (m.kind === 'postOffice') {
        // the twelve steps to the doors, and the blocks beside them
        const {half,up,landing,low,out,block} = POST_STAIR, y = (h: number) => m.floor+h-POST_FLOOR, a = m.turn*RAD;
        terraces.push({ring:monumentRing(m,[-half,0,half,landing]),height:y(up)},
          {ring:monumentRing(m,[-half,landing,half,out]),height:y(up),replace:true,slope:(px,pz) => y(up)-(up-low)*Math.max(0,Math.min(1,((px-m.at[0])*Math.sin(a)-(pz-m.at[1])*Math.cos(a)-landing)/(out-landing)))});
        for (const s of [-1,1]) this.add({ring:monumentRing(m,[Math.min(s*half,s*block.to),0,Math.max(s*half,s*block.to),block.out]),low:m.floor-5,high:y(block.top),full:y(block.top),passage:true,clearance:.15});
      }
      if (m.id === 'santa-rita') {
        const year = town.year ?? m.from, ring = (r: P[]) => r.map(([x,z]) => monumentPoint(m,x,z));
        terraces.push({ring:ring(ritaTerrace(year)),height:m.floor+TERRACE});
        for (const r of ritaWalls(year)) this.add({ring:ring(r),low:m.floor-8,high:m.floor+TERRACE+(year<REBUILT?1.9:1.2),full:m.floor+TERRACE+(year<REBUILT?1.9:.28),passage:true,clearance:.18});
      }
      if (m.id === 'trindade-church') {
        const ring = (r: P[]) => r.map(([x,z]) => monumentPoint(m,x,z)), a = m.turn*RAD;
        const slope = (h: (x: number, z: number) => number) => (x: number, z: number) => { const e=x-m.at[0], s=z-m.at[1]; return m.floor + h(-e*Math.cos(a)-s*Math.sin(a), e*Math.sin(a)-s*Math.cos(a)); };
        // (first the steps, then the street before them, which lies lower than the land there)
        const paved = () => { for (const [x0,z0,x1,z1] of apronBoxes(town.year??m.from)) terraces.push({ring:ring([[x0,z0],[x1,z0],[x1,z1],[x0,z1]]),height:m.floor-1.6,replace:true,
          slope:(x,z,land) => { const e=x-m.at[0], s=z-m.at[1]; return m.floor+apronAt(-e*Math.cos(a)-s*Math.sin(a), e*Math.sin(a)-s*Math.cos(a), (land??m.floor-1.6)-m.floor, town.year??m.from); }}); };
        if ((town.year??m.from)<CHURCH_REBUILT) terraces.push({ring:ring(platformRing()),height:m.floor+SILL},{ring:ring(stairRing()),height:m.floor+SILL,slope:slope(stairAt),replace:true});
        else {
          terraces.push({ring:ring(stepsRing()),height:m.floor+CHURCH_STEPS.high,slope:slope(stepsAt),replace:true},{ring:ring(slabRing()),height:m.floor+CHURCH_STEPS.low-.02,replace:true});
          for (const [i,r] of bedRings().entries()) this.add({ring:ring(r),low:m.floor-5,high:m.floor+Math.max(...r.map(([x,z])=>bedTop(i,x,z)))+.5,full:m.floor+Math.min(...r.map(([x,z])=>bedTop(i,x,z))),passage:true,clearance:.15});
        }
        paved();
      }
      if (m.id === 'trindade') {
        const ring = (r: P[]) => r.map(([x,z]) => monumentPoint(m,x,z)), wall = (r: P[], low: number, high: number, full = high) => this.add({ring:ring(r),low:m.floor+low,high:m.floor+high,full:m.floor+full,passage:true,clearance:.18});
        for (const f of trindadeFloors()) terraces.push({ring:ring(f.ring),height:m.floor+f.y});
        for (const c of trindadeCeilings()) this.add({ring:ring(c.ring),low:m.floor+c.y,high:m.floor+8.5,full:m.floor+c.y,passage:true,clearance:.18});
        for (const [x,z] of trindadePiers()) wall([[x-.3,z-.3],[x+.3,z-.3],[x+.3,z+.3],[x-.3,z+.3]],CLOISTER-1,WALK_TOP);
        for (const r of trindadeWalls()) wall(r,-7,YARD+2,1.9); // chest-high: one looks over it, but does not step over
        const a = m.turn*RAD;
        this.approaches.push({at:monumentPoint(m,WEST,DOOR),dx:-Math.cos(a),dz:-Math.sin(a),top:m.floor+DOOR_SILL,half:DOOR_HALF+.35,landing:.9,apron:APRON_COURSES,straight:true});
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
            this.approaches.push({at:monumentPoint(m,-8.15,-4.2),dx,dz,top:m.floor,half:2.4,landing:1.4,apron:m.look?.state!=='old-church'?APRON_COURSES:0,straight:m.look?.state==='old-church'});
          if (plan.entrances.length === 1 && box === plan.entrances[0].box) {
            const [half,landing] = m.kind === 'artesCollege' ? [2.4,1.4] : m.id === 'se-nova-cloister' ?
              [2.6, (town.year ?? m.from) >= 1777 ? 1 : 2.4] : [1.9,m.kind === 'jeronimoHouse' ? 1 : 1.1];
            this.approaches.push({at:m.kind==='jeronimoHouse'?monumentPoint(m,0,JERONIMO_FACE):m.at, dx, dz, top:height, half, landing, apron:m.kind==='college'||m.kind==='jeronimoHouse'?collegeApron(m.id):0});
          }
          if (isSe && Number.isFinite(ceiling)){
            for(const strip of aroundCourts(box,shafts))this.add({ring:monumentRing(m,strip),low:m.floor+ceiling,high:m.floor+deck,full:m.floor+ceiling,passage:true,clearance:0});
          } else if (Number.isFinite(ceiling)) this.add({ring, low:m.floor + ceiling,
            high:m.floor + m.size[2] + 1, full:m.floor + ceiling, passage:true, clearance:.28});
        }
        for (const box of plan.piers.flatMap(p=>aroundCourts(p,routes))) this.add({ ring:monumentRing(m, box), low:m.floor-2,
          high:m.floor+5, full:m.floor+3, passage:true, clearance:.28 });
      } else for (const court of altaCourts(m.id) ?? []) {
        terraces.push({ ring: monumentRing(m, court.box), height: m.floor + court.level });
      }
      if (m.id === 'artes' && town.year === 1660) {
        this.add({ ring: monumentRing(m, [-52.55, -67.94, -38, -64.06]), low: m.floor - 5, high: m.floor - 0.35, full: m.floor - 1.32, passage: true });
      }
      // The terraces and flights before São Sebastião stand up to 3 m over the smooth relief; the porch of Santa Comba has its own floor.
      if (m.kind === 'sebastiaoChapel' && m.look?.stair) for (const { ring, y } of [...SEBASTIAO_BEDS, ...SEBASTIAO_STEPS])
        terraces.push({ ring: ring.map(([x, z]) => monumentPoint(m, x, z)), height: m.floor + y });
      if (m.kind === 'combaChapel') for (const box of [[-2.55, 0, 2.55, 1.64], [-0.85, 1.64, 2.55, 3]] as Footprint[]) terraces.push({ ring: monumentRing(m, box), height: m.floor });
      if (m.kind === 'forumCoimbra') terraces.push(...FORUM_FLOORS);
      if (m.kind === 'market' && (m.look?.state === 'rows' || m.look?.state === 'halls')) terraces.push(...marketFloors(m.floor).map((f) => ({ ...f, replace: true })));
      if (m.kind === 'almedinaTerrace') { terraces.push(...almedinaStairFloors(), ...almedinaFloors(almedinaCourt)); this.add({ ...almedinaStairRail(), passage: true, clearance: 0.1 }); }
      if (m.kind === 'joseTerrace') for (const f of JOSE_FLOORS) terraces.push({ ring: f.ring.map(([x, z]) => monumentPoint(m, x, z)), height: m.floor + f.y });
      if (m.kind === 'seNovaTerrace') for (const f of SE_FLOORS) terraces.push({ ring: monumentRing(m, [...f.box]), height: m.floor + f.y });
      if (m.kind === 'montarroioSteps') {
        const ring = (r: P[]) => r.map(([x, z]) => monumentPoint(m, x, z));
        for (const f of stepsFloors()) terraces.push({ ring: ring(f.ring), height: f.y, replace: true, slope: f.at && ((x, z) => f.at!(...localOf(x, z))) });
        for (const s of stepsSolids()) this.add({ ring: ring(s.ring), low: s.low, high: s.high, full: s.high, passage: true, clearance: 0.15, surface: s.top && ((x, z) => s.top!(...localOf(x, z))) });
      }
      if (m.id === 'navarro-yellow-house' && (town.year ?? m.from) >= 1934) terraces.push(walkFloor(town.year ?? m.from));
      if (m.id === 'navarro-yellow-house' && (town.year ?? m.from) >= LONG_PASSAGE.from) {
        terraces.push({ ...passageFloor(), replace: true });
        for (const s of passageSolids()) this.add({ ...s, full: s.high, passage: true, clearance: 0.15 });
      }
      if (m.kind === 'ilhaGarden') for (const f of GARDEN_FLOORS) terraces.push({ ring: f.ring.map(([x, z]) => monumentPoint(m, x, z)), height: m.floor + f.y });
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
      } else if (m.kind === 'seVelhaWaxHouse') {
        // The street goes under the room, between the corner of the church and the house over the way.
        for (const { ring, low, high } of archSolids()) this.add({ ring: ring.map(([x, z]) => inSe(m, x, z)), low,
          high, full: high, passage: low > m.floor, clearance: .18 });
      } else if (m.kind === 'santaCruzWalls') {
        // Only the perimeter is solid. Leave the west entrance to the walk.
        for (const { ring, high } of closeSolids)
          this.add({ ring, low: m.floor - 2, high, full: high, clearance: .36 });
      } else if (bars(m)) {
        const high = m.floor + (m.kind === 'mangaGarden' ? 9.25 : m.size[2] + 1);
        // Joanina's downhill basement extends to the ground (footOf).
        // At the west corner the pavement is seven metres below the
        // portal. An open base here used to lift pedestrians to the roof.
        const footing=m.id==='joanina' ? -Infinity : m.id==='trindade' ? m.floor+CLOISTER-3 : m.floor-2;
        for (const ring of footprints(m, town.year)) this.add({ seShell, ring, low: footing, high, full: m.floor + m.size[2] * 0.6, stair: m.kind === 'wallStair', surface: walkableTop(m),
          clearance: routes.length || plan || m.id==='university-press' || m.id==='se-velha' || ['santaCruz','santaCruzCloister','santaCruzRanges'].includes(m.kind) ? .36 : undefined });
        // The yard before the church and the stairs up to it.
        if (m.id === 'marianos') this.add({ ring: monumentRing(m, YARD_RING), low: footing, high: m.floor + 3.05, full: footing, stair: true, surface: (x, z) => {
          const t = m.turn * RAD, dx = x - m.at[0], dz = z - m.at[1];
          return m.floor + yardAt(-Math.cos(t) * dx - Math.sin(t) * dz, Math.sin(t) * dx - Math.cos(t) * dz);
        } });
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
            const arms = poolArms(town.year ?? m.from);
            for (const a of [-1, 1]) for (const b of [-1, 1]) {
              const pool = (x0: number, x1: number, z0: number, z1: number) => {
                part([Math.min(a*x0, a*x1), Math.min(b*z0, b*z1)-9.7,
                  Math.max(a*x0, a*x1), Math.max(b*z0, b*z1)-9.7], -.25, 2.02, .08);
              };
              pool(1.4, 4.1, 3.05, (b > 0 ? arms.west : arms.east) - .35);
              pool(3.05, arms.south - .35, 1.4, 4.1);
            }
            part([-2.55, -12.25, 2.55, -7.15], 5.23, 12.15);
            if ((town.year ?? m.from) >= COURT.from) {
              // the wall to the street on both sides of the round steps, and the one under the hill behind the terrace
              for (const [a, b] of [[COURT.east, -ROUND[0][0]], [ROUND[0][0], 14.45]]) part([COURT.north, a - 9.7, COURT.north + .5, b - 9.7], -1.2, 1.3, .2);
              part([COURT.back, FLIGHTS[0][0] - 10, COURT.back + .5, FLIGHTS[1][1] - 9.4], 2, 7, .3);
            }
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
      if (!(++count % 8)) yield;
      const line = lineOf(w), top = w.level == null ? null : (typeof w.level === 'number' ? w.level : Math.max(...w.level)) + 0.4;
      const gates = w.gates.filter((g) => !g.shut), arches = w.kind === 'aqueduct', path = arches ? pathOf(w.line) : null, spans = path && (spansOf(w, path)?.map((o): Span => { const m = path.spot((o.a + o.b) / 2); return { at: [m.x, m.z], along: [m.tx, m.tz], half: (o.b - o.a) / 2, crown: o.crown + 0.4, slant: o.slant ?? 0 }; }) ?? null);
      const clearance = w.kind === 'castle' ? 0.35 : BODY;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i];
        // The garden coping drops ten metres. Do not extend the castle
        // end's clearance all the way downhill across the loggia.
        if (steppedCoping(w.id) && Array.isArray(w.level) && w.level.length === line.length) {
          const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
          const p = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
          const h0 = w.level[i - 1], h1 = w.level[i], rise = (h1 - h0) / n;
          for (let k = 0; k < n; k++) this.add({ a: p(k), b: p(k + 1), half: w.thick / 2, clearance,
            top: h0 + k * rise + Math.max(0, rise) + .4, tall: w.height + .4, gates, arches, spans });
        } else this.add({ a, b, half: w.thick / 2, clearance, top, tall: w.height + .4, gates, arches, spans });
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
    if(this.nursery && z>=287 && z<=302) {
      const bank=nurseryLevel(x,z);
      if(bank!=null && (land==null || bank>land)) land=bank;
    }
    if(this.couraca13 && Math.abs(x-yard13.x)<8) {
      const court=court13Level(x,z);
      if(court!=null) return court;
    }
    if(this.norte && x>-87 && x<-73)for(const l of links){
      if(Math.abs(z-l.z)>.88)continue;
      for(const c of l.cells)if(x>=c.start && x<=c.end)return norteLevel(l,c.i,ground);
    }
    for (const court of this.courts) { const cut=land==null?null:court.cutAt(x,z); if (cut!=null && land!>cut+.04) land=cut+.04; }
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
          const d=.45+i*.34, h=gate.floor-i*.17, w=1.3+i*.32, values=[d,(d+.45)/2,.45].flatMap(v=>[-w,0,w].map(u=>ground(...monumentPoint(gate,u,v))));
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
    const terrace=this.forecourt;
    if(terrace && ground && Math.hypot(x-terrace.church.at[0],z-terrace.church.at[1])<26){
      const {church:m,year}=terrace;
      const a=m.turn*Math.PI/180, c=-Math.cos(a), s=Math.sin(a);
      const u=(x-m.at[0])*c-(z-m.at[1])*s, v=(x-m.at[0])*s+(z-m.at[1])*c;
      const raise=(h:number)=>{land=Math.max(land??-Infinity,h)};
      if(u>6.2&&u<=8.8&&v>=-3.1&&v<=4.9){
        const edge=ground(...monumentPoint(m,8.8,Math.max(-1.5,Math.min(v,3.3))));
        if(edge!=null){
          const h=SE_TERRACE+(Math.min(SE_TERRACE-.02,edge+.03)-SE_TERRACE)*(u-6.18)/2.62;
          const dist=Math.max(0,v-3.3,-1.5-v);
          const toe=dist?ground(...monumentPoint(m,u,v>3.3?4.9:-3.1)):null;
          raise(toe==null?h:h+(toe-.025-h)*dist/1.6);
        }
      }
      if(year<1600&&Math.abs(u)<3.1&&v>=6.3&&v<21){
        const i=Math.max(0,Math.ceil((v-6.6)/.36));
        if(!i||[-3.1,0,3.1].some(p=>(ground(...monumentPoint(m,p,6.6+.36*i))??Infinity)<SE_TERRACE-.21*(i-1)))raise(SE_TERRACE-.21*i);
      }
      if(year>=1600&&year<1800&&u>=-12.7&&u<=13.6&&v>=2.3&&v<=20.93)
        raise(greatFoot(u,v,SE_TERRACE));
      if(year>=1600&&year<1800&&v>=9.8&&v<=13.43&&u>=-5.2&&u<=6.2){
        const low=Math.max(greatFoot(1,13.43,SE_TERRACE),Math.min(...[-2,1,4].map(p=>ground(...monumentPoint(m,p,13.43))??Infinity)));
        if(Number.isFinite(low))for(let i=0;i<11;i++){
          const t=(v-9.75)/(.05+(i+1)*.33);
          if(t<=1 && u>=(-.9-.43*i)*(1-t)+(-.3-.2*i)*t &&
            u<=Math.min(6.2,5.1+.25*i)*(1-t)+Math.min(6.1,4.7+.2*i)*t)raise(SE_TERRACE-(SE_TERRACE-low)*i/11);
        }
      }
    }
    if(this.stairEnds && ground){
      const {m,year}=this.stairEnds, a=m.turn*Math.PI/180, c=-Math.cos(a),s=Math.sin(a);
      const u=(x-m.at[0])*c-(z-m.at[1])*s, v=(x-m.at[0])*s+(z-m.at[1])*c;
      const half=year<1498?3.4:year<1600?3.1:2.35;
      if(porchReturns(u,year<1498) && Math.abs(u)>half && Math.abs(u)<=half+RETURN_RUN*(RETURN_LIMIT+1) && (v>=0 || ((year<1498 || year>=1933) && v>=-3.78)) && v<21){
        const edge=Math.sign(u)*half;
        const start=year<1498?1.2:6.6, top=year<1498?SE_SILL:SE_TERRACE;
        const i=Math.max(1,Math.ceil((v-start)/.36));
        const k=STEPS_1934.findIndex(([d],j)=>j>0 && v<=d);
        const modern=STEPS_1934[k];
        const d=year<1600?start+i*.36:modern?.[0], y=year<1600?top-i*.21:SE_SILL+(modern?.[1]??0);
        if(d!=null && (year<1498||year>=1933||v>=6.3)){
          const from=year<1600 ? (i===1?(year<1498?0:6.3):start+(i-1)*.36) : (k===1?0:STEPS_1934[k-1][0]);
          const j=v<0 ? backCourse(Math.abs(u)-half,v) : returnCourse(Math.abs(u)-half,v,from,d);
          const n=returnWidth(y,offset=>ground(...monumentPoint(m,edge+Math.sign(u)*offset,d))??Infinity,year<1498);
          if(n && j<=n)land=Math.max(land??-Infinity,y-returnDrop(j,year<1498));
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
          if (Math.min(...samples.map(v=>v!))>=SE_SILL-.21*(i-1)) break;
        }
        steps.push({ring:monumentRing(porch,[-3.4,-.05,3.4,d]),height:SE_SILL-.21*i});
      }
      if(ready) {
        this.earlyPorch=undefined;
        for(const t of steps)this.index(this.floors,t,t.ring,0);
      }
    }
    for (const t of this.floors.get(squareOf(Math.floor(x / SQUARE), Math.floor(z / SQUARE))) ?? []) {
      if (!t.replace && land != null && land >= t.height) continue;
      if (!inRing(x, z, t.ring)) continue;
      if (t.replace) return t.slope?.(x, z, land) ?? t.height;
      land = Math.max(land ?? -Infinity, t.slope?.(x, z) ?? t.height);
    }
    if (ground && this.castleStair) {
      const {p:[a,b],dx,dz,length,top} = this.castleStair;
      const along=(x-a)*dx+(z-b)*dz, out=(x-a)*dz-(z-b)*dx;
      if (along>=0 && along<=length && out>=0 && out<=2.42) {
        const low=ground(a+dx*(length-.12)+dz*1.05,b+dz*(length-.12)-dx*1.05);
        if (low!=null && top-low>.3) {
          const {count:n,run,rise}=castleFlight(length,top-low);
          const k=Math.max(0, Math.ceil((along-1.2)/run));
          if (out<=1.1 && k<n) land=Math.max(land ?? -Infinity,top-(k ? k*rise : .02));
          const j=Math.ceil((out-1.1)/.33);
          const level=castleSideLevel(k,n,j);
          if (level!=null) land=Math.max(land ?? -Infinity,top-level*rise);
        }
      }
    }
    // Same landing, sample and tread spacing as modernParts.steps at street detail.
    if (ground) for (const {at:[a,b],dx,dz,top,half,landing,apron,straight} of this.approaches) {
      if (Math.abs(x-a)>13 || Math.abs(z-b)>13) continue;
      const out = (x-a)*dx+(z-b)*dz, across = Math.abs((x-a)*dz-(z-b)*dx);
      if (out < 0 || out > landing+6.6 || across>half+(straight?0:6.6)) continue;
      const low = ground(a+dx*(landing+1.5),b+dz*(landing+1.5));
      if (low == null || top-low < .05 || top-low > 2.4) continue;
      const n = Math.max(1,Math.round((top-low)/.16)), rise=(top-low)/n;
      const i = Math.max(0,Math.ceil(Math.max(out-landing,across-half)/(.34*rise/.16)));
      if (i<n+(apron??0)) land = Math.max(land ?? -Infinity, top-i*rise);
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
      // The old landing's overhead volume ends at the cloister deck.
      // During descent the nine treads replace that deck locally.
      if('ring' in s && s.seShell && to<from && this.stairAt(x,z,from)!=null)continue;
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
      if ('ring' in s) { if (altitude > s.low && altitude < s.high && covers(x, z, s, s.stair ? 0 : BODY) && altitude < (s.surface?.(x, z) ?? s.high) && !(s.seShell && this.stairAt(x,z,altitude)!=null)) return true; }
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
        if (!s.passage && covers(x, z, s, s.stair ? 0 : BODY) && !(s.seShell && this.stairAt(x,z,null)!=null)) top = Math.max(top ?? -Infinity, s.surface?.(x, z) ?? s.high);
      } else if (touches(x, z, s, solids) && !(s.arches && under(x, z, s) < Infinity) && !gateAt(x, z, s)) {
        top = Math.max(top ?? -Infinity, topOf(s, at, ground));
      }
    }
    return top;
  }
}
/** From the plan of the old cathedral to the town, by way of the room on the arch, whose own front lies a little aside. */
const inSe = (m: Monument, x: number, z: number): P => { const o = complexPoint('seVelhaWaxHouse', m, 0, 0, 0); return monumentPoint(m, x - o.x, z - o.z); };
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
function covers(x: number, z: number, { ring, house, clearance, route }: Building, radius = 0) {
  if (clearance !== undefined) radius = Math.min(radius, clearance);
  // Narrow upper-town lanes. Keep the facade solid, but use the
  // same shoulder room as in a cloister, including around corners.
  if (house && radius > 0 && x > -274 && x < 74 && z > -137 && z < 289)
    radius = Math.min(radius, .36);
  // Through Rua do Corvo the opposing façades leave only 1.55 m between
  // them. Retain the walls and the camera's near plane, with shoulder room.
  if (house && radius > 0 && z > -181 && z < -154 && x > -330 && x < -303)
    radius = Math.min(radius, .38 + Math.max(0, Math.abs(x + 306.3 + .29 * (z + 183.5)) - 2) * .1);
  if(route?.open(x,z,Math.min(radius,.26)))return false;
  if (!inRing(x, z, ring)) return radius > 0 && awayFrom(x, z, ring) < radius;
  const court = house?.courts?.rings.find(r => inRing(x, z, r));
  return !court || (radius > 0 && awayFrom(x, z, court) < radius);
}
const touches = (x: number, z: number, { a, b, half, clearance }: Stretch, solids: Solid[]) => {
  const gap = fromLine(x, z, a, b) - half;
  if (gap >= clearance) return false;
  // The castle stairs are only 0.60–0.75 m wide. Keep the near plane
  // clear of the wall without pushing the eye up onto its parapet.
  return gap < 0.3 || !solids.some(s => 'ring' in s && s.stair && inRing(x, z, s.ring));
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
  'almedina', 'porta-da-traicao', 'porta-de-belcouce', 'quinchorro', 'porta-nova',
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
      const wing=annex7081(h,town.year);
      if(wing) {
        if(inRing(x,z,wing.ring)) return -1;
        best=Math.min(best,awayFrom(x,z,wing.ring));
      }
      const ring = isEsperancaCanopy(h,town.year) ? esperancaFence(h) : villa597Plan(h,town.year)?.footprint ?? houseRing(h), court = h.courts?.rings.find(r => inRing(x, z, r));
      for(const wall of lagar575Plan(h,town.year??2026)?.walls ?? []) {
        if(inRing(x,z,wall.ring))return -1;
        best=Math.min(best,awayFrom(x,z,wall.ring));
      }
      if ((!court || h.courts?.deck != null) && inRing(x, z, ring)) return -1;
      best = Math.min(best, awayFrom(x, z, court ?? ring));
    }
    for (const m of town.monuments) if (bars(m)) for (const ring of footprints(m, town.year)) {
      if (inRing(x, z, ring)) return -1;
      best = Math.min(best, awayFrom(x, z, ring));
    }
    for (const w of town.walls) best = Math.min(best, wallAway(x, z, w) - w.thick / 2);
  }
  return best;
}
