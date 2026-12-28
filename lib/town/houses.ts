import * as THREE from 'three';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, facade, turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import { upperFloors } from './upperFloors.ts';
import { addFlightVolumes, flightRoof, type Survey } from './flightRoofs.ts';
import { streetOpenings, streetRows, streetWall } from './streetWalls.ts';
import type { CompoundRoof, Ground, House, P, RoofParapet, RoofPart, RoofPlane } from './city.ts';
import { compoundFaces, elevation as planeAt, roofFaces, roofHeight, wallProfile } from './roofPlanes.ts';
import { dressed, entryAt, leafCentre, onCalcada, pavedToWall, twoFaced } from './fronts.ts';
import { hall, isHall } from './halls.ts';
import { coverCourts, coverSurface } from './courts.ts';
import { isPavilion, pavilion } from './pavilion.ts';
import { besideCasaMedieval } from './besideCasaMedieval.ts';
import { numberEight } from './sargentoMor.ts';
import { archAt, rim, upright } from './glazing.ts';
import { SHOP_DEEP, shopShut, shopWares, type Trade } from './wares.ts';
import { courtRange, earlyForm, yardPorch, type EarlyForm } from './earlyForms.ts';
import { basin, coverTiles, earlyOpening, pavedCourt, plankDoor } from './earlyHouses.ts';
import { candleShare } from './palette.ts';

// The ordinary houses of every time, each made up from its seed: what is under the roof (floors, walls, jetty), the openings of every
// front, floor by floor, and the roof itself. A style (roman … modern) says how a house of its time looks (`Look`); `raise` draws it at
// any detail from the same numbers, so nothing moves as one comes nearer. What the styles rest on: sites/coimbra-timeline/plan.md,
// "Дома по эпохам"; Vieira de Sousa 2017 and Trindade 2016 for the Middle Ages, the photographs of the 1860s from Santa Clara for the
// white town of small windows, party gables and hipped corners.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** 0..1 from a seed: the n-th throw, the same however much of the house is drawn. */
const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Pane = 'sash' | 'casement' | 'shutter' | 'half' | 'dark' | 'door' | 'halfdoor' | 'shop' | 'stall' | 'taberna' | 'loggia' | 'plain' | 'inner' | 'lattice' | 'bare';
/** An opening: its middle along the face, half its width, from y0 to y1 over its floor (springing line, when `rise` makes an arch over it). */
export type Hole = {
  infill?: { half: number; y0: number; y1: number; seed: number };
  frame?: string;
  clipped?: boolean;
  grille?: 'diamond'|'grid'; crossed?: boolean;
  shopfront?: NonNullable<NonNullable<House['front']>['shopfronts']>[number];
  ironwork?: NonNullable<NonNullable<House['front']>['balconyDetail']>[number];
  unit?: 'left'|'right'|'between';
  through?: boolean; balconyLight?: boolean;
  bayDetail?:NonNullable<NonNullable<House['front']>['bayDetails']>[number][number];
  dropBelowStep?: number;
  surveyedEntry?: boolean; pedestrian?: boolean;
  grid?: readonly [number,number]; turnRail?: 'start'|'end'; bracketed?: boolean;
  curtain?: NonNullable<NonNullable<House['front']>['curtains']>[number];
  folded?: boolean;
  transom?: boolean;
  u: number; half: number; y0: number; y1: number; raisedEntry?: boolean; rise?: number; pane: Pane; /** Glazing set back behind the shopfront. */ recess?: number; flush?: boolean; colour?: string; balcony?: 'iron' | 'solid' | 'timber' | 'bow'; /** Half-width of a covered stone balcony. */ canopy?: number; sill?: boolean; awning?: string; /** a door of boards to the top: no glass over it */ blind?: boolean; /** a Roman shop's: what it sells, and the seed of how it lies there */ trade?: Trade; seed?: number; /** how high its sill is over the street, m, where one needs steps up to it */ climb?: number; /** the panel under its sill, in the same stone frame carried down: of what */ apron?: string; /** its balcony from here to there along the front, not only before itself */ rail?: readonly [number, number]; /** a pointed hood of stone over it */ hood?: boolean; fanlight?: boolean; glazed?: boolean; guard?: boolean; /** no band round it here: the look draws it by its own hand (Look.front) */ own?: boolean; /** a shop's board over it: of what, from where to where */ board?: readonly [string, number, number] };
type Face = 'front' | 'back' | 'left' | 'right';
export type Side = { f: Facade; l: number; face: Face; party: boolean; first: boolean; edge?: number;
  uncut?: { wall: Side; shift: number };
  /** it stands on a street too (House.open), and from where to where nothing stands against it */
  open?: boolean; free?: readonly [number, number] };
/** Whether a wall shows its face to a street. */
/** From how many storeys on a house shows its rows of windows at the last level of detail too. */
const STRIPED = 4;
const street = (s: Side) => s.face === 'front' || !!s.open;
type Roof = { shedBack?: boolean; flushEnd?: 0 | 2; form: 'eaves' | 'gable' | 'hip' | 'shed' | 'flat'; tile: string; /** rise over run */ pitch: number; hipEdges?: readonly number[]; over: number; under?: string; rise?: number; planes?: RoofPlane[]; compound?: CompoundRoof; parapets?: RoofParapet[] };
export type Look = {
  /** Several ground floor openings along one sloping frontage. */
  fitEntry?: boolean;
  early?: 100 | 650 | 1000;
  formEarly?: EarlyForm;
  streetGround?: Ground;
  /** Unrecorded bays may give up some glass to keep a pier at the corner. */
  generatedWindows?: boolean;
  /** What the walls are of below the ground floor, where the hill falls away: bare stone under a plastered house. */
  below?: string;
  /** Rooms visible by candlelight in this snapshot. */
  candles?: { seed: number; rich: boolean; share: number };
  /** Specific, observed features of a street elevation. */
  wallSection?: NonNullable<House['front']>['wallSection'];
  sideBase?: NonNullable<House['front']>['sides'];
  colonnade?: NonNullable<House['front']>['colonnade'];
  paired?: readonly number[]; vents?: readonly number[];
  pediment?: NonNullable<House['front']>['pediment'];
  roofRail?: NonNullable<House['front']>['roofRail'];
  glassBay?: NonNullable<House['front']>['glassBay'];
  roofWell?: NonNullable<House['front']>['roofWell'];
  parapetHeight?: number; screenOnly?: boolean; loggiaRails?: boolean;
  loggiaFinish?: string; facingPanels?: NonNullable<House['front']>['facingPanels'];
  simpleSash?: boolean;
  topWall?: string; topProjection?: number; balconyBase?: string;
  balconyApron?: string; raisedCoping?: NonNullable<House['front']>['raisedCoping'];
  scrolls?: NonNullable<House['front']>['scrolls'];
  dormerSpan?: NonNullable<House['front']>['dormerSpan'];
  archSegments?: number;
  flush?: boolean; terrace?: boolean; setback?: boolean; piers?: number | readonly number[]; end?: 'left' | 'right'; slotted?: boolean;
  oculi?: number; stairOculi?: boolean; balustrade?: boolean | 'long' | 'lattice'; retained?: boolean | 'level'; empty?: boolean;
  entryLights?: readonly number[]; boxDormers?: readonly number[]; dormerFinish?: string;
  /** Flat-topped dormers located along the first eave, independently of window bays. */
  surveyedBoxes?: { centres: readonly number[]; inset: number; back: number; cap: number };
  flight?: Survey;
  mansard?: NonNullable<House['front']>['mansard'];
  cornerBalconies?: NonNullable<House['front']>['cornerBalconies'];
  shapedEnd?: NonNullable<House['front']>['shapedEnd'];
  tileLip?: NonNullable<House['front']>['tileLip'];
  wrapRails?: NonNullable<House['front']>['wrapRails'];
  bracedEaves?: NonNullable<House['front']>['bracedEaves'];
  gableLights?: number;
  baixaJoinery?: boolean;
  onSteps?: boolean;
  tileRows?:readonly number[];
  tiledCourse?:boolean;
  roofLights?: NonNullable<House['front']>['roofLights'];
  roofStack?: NonNullable<House['front']>['roofStack'];
  downpipes?: NonNullable<House['front']>['downpipes'];
  friezePanels?:string;
  passage?: {edge:number; left:boolean; pier:number; width:number; depth:number; head:number; steps:number};
  partialWindows?: NonNullable<House['front']>['partialWindows'];
  eavesGallery?: boolean;
  galleryWindows?: NonNullable<House['front']>['galleryWindows'];
  raisedBase?:number;
  /** Its ground floor is known from a photograph or a drawing: no rule for slopes turns a door of it into a window. 'pavement': its doors go down to the pavement, without steps. */
  seenDoors?: true | 'pavement';
  atticBays?: number;
  archedAttic?: NonNullable<House['front']>['archedAttic'];
  ceramicCrest?: number;
  parapetTeeth?: number;
  oculusBelowGable?: boolean;
  balconyPlants?: NonNullable<House['front']>['balconyPlants'];
  roundLights?: NonNullable<House['front']>['roundLights'];
  roofBalustrade?: boolean; doubleBase?: boolean;
  observedGable?: boolean; railFinish?: string;
  gableTrim?: string;
  bracketCourses?: readonly number[];
  stairScreen?: number;
  stairGlazing?: NonNullable<House['front']>['stairGlazing'];
  tileMedallions?: NonNullable<House['front']>['tileMedallions'];
  lampNiche?: NonNullable<House['front']>['lampNiche'];
  shopCanopies?: NonNullable<House['front']>['shopCanopies'];
  opposite?: (side: Side) => { look: Look; offset: number };
  wall: string; /** the ground floor, where it is of something else */ low?: string; /** a band along the foot of the walls: of what, how high */ base?: readonly [string, number];
  /** round the openings: of what, how wide (0: none); how deep they lie */ band: string; wide: number; deep: number;
  /** each floor's height, the ground floor first */ floors: number[]; roof: Roof;
  /** the openings of floor i in a side l long */ holes: (side: Side, i: number, l: number) => Hole[];
  /** the upper floors stand out over the street, m */ jetty?: number; posts?: string; cornice?: string; corners?: string; /** a band between the floors */ belts?: string; chimneys?: number; dormer?: boolean; frame?: string;
  /** a better house: broad bands between the floors, broad corner strips, a ledge over every window */ grand?: boolean; /** a flat strip where it meets the neighbour on its left: of what */ seam?: string;
  /** a wall besides the front that stands on a street as a face too, and what is in its storeys under the ground floor, the k-th down */ second?: (s: Side) => boolean; cellar?: (s: Side, k: number, l: number) => Hole[]; /** its storeys under the street are rooms with windows (lowerStorey), not cellars */ lower?: boolean;
  /** what a front that is known stone by stone has besides: drawn over the wall with its openings; `levels`: the height of each floor */ front?: (f: Facade, levels: readonly number[], top: number, detail: Detail) => void;
  /** a wall before the foot of the roof */ parapet?: boolean | 'front'; /** broad flat chimneys with a row of small holes, as drawn in the 1770s and 1796 */ stack?: boolean;
  /** how far the land stands over the ground floor at a place beside its walls, m */ land?: (x: number, z: number) => number;
  /** where along its front the door is that its floor was set by, and how far out steps may come before it, m */ door?: number; room?: number;
  /** a stair of stone along the front up to the first floor: the middle of its landing, the hand it comes up from, a roof on posts over it */ stair?: { u: number; side: number; porch: boolean };
};

export type Style = 'roman' | 'andalusi' | 'medieval' | 'modest' | 'iron' | 'villa' | 'block' | 'farm';
/** The year a house's front is of: what is known of it, else the time of the town it stands in. */
export const madeIn = (h: Pick<House, 'built' | 'seed'>, year: number) => h.built ?? (year < 1800 ? year : year < 1900 ? (dice(h.seed, 90) < 0.96 ? 1800 : 1868) : year < 2000 ? (dice(h.seed, 90) < 0.55 ? 1810 : 1905) : 1960);
export function styleOf(h: Pick<House, 'built' | 'seed' | 'floors' | 'kind' | 'old'>, year: number): Style {
  if (year < 600 || year === 650) return 'roman';
  if (year < 1100) return 'andalusi';
  if (year < 1560 || h.old) return 'medieval';
  const y = madeIn(h, year);
  if (h.kind === 'farm' && y < 1922) return 'farm';
  return y < 1862 ? 'modest' : y < 1922 ? 'iron' : y < 1950 ? 'villa' : h.floors <= 2 ? 'villa' : 'block';
}
const STEP: Record<Style, readonly [number, number]> = { roman: [2.9, 3.7], andalusi: [3.4, 4.6], medieval: [2.3, 3.1], modest: [2.2, 3.1], iron: [2, 2.6], villa: [2.8, 3.6], block: [2.9, 3.7], farm: [3, 4] };
/** How many openings go side by side in a front, and which of them is the door. */
function bays(h: Pick<House, 'seed' | 'kind'>, style: Style, l: number) {
  const n = Math.max(1, Math.round((l - 0.5) / mix(...STEP[style], dice(h.seed, 1)))), t = dice(h.seed, 2);
  return { n, door: h.kind === 'palace' || (n > 4 && t > 0.3) ? n >> 1 : t < 0.45 ? 0 : t < 0.9 ? n - 1 : n >> 1 };
}
const bayAt = (l: number, n: number, k: number) => ((k + 0.5) / n - 0.5) * (l - 0.5);
// The terrain sampler needs the same clear width as the renderer for a door
// within a broad expanse of glass. Keep the existing widths in one place.
function jambWidth(h: Pick<House,'seed'|'built'|'kind'>, style: Style, year: number) {
  switch (style) {
    case 'modest': return h.kind==='palace' ? .2 : mix(.12,.17,dice(h.seed,13));
    case 'iron': return .16;
    case 'villa': return madeIn(h,year)>1950 ? (dice(h.seed,7)<.4 ? .1 : 0) : .13;
    case 'farm': return .12;
    case 'medieval': return h.kind==='tower' || (year>1350 && dice(h.seed,5)<.62) ? .13 : 0;
    default: return 0;
  }
}
/** Where along its front a house has its door (m to the right of the middle, seen from the street): scripts/town/plots.mjs puts the floor at the street's level there. */
export function doorOf(h: Pick<House, 'seed' | 'kind' | 'built' | 'floors' | 'old' | 'front' | 'medievalEntry'>, year: number, l: number) {
  if (h.medievalEntry != null && styleOf(h, year) === 'medieval') return h.medievalEntry - l / 2;
  const style = styleOf(h, year), b = bays(h, style, l);
  const inset = h.front?.from===2026 && Object.values(h.front.shopfronts ?? {}).some(s=>s.doorSpan);
  const jamb = inset ? (h.front?.bare ? .06 : jambWidth(h,style,year) || .06) : 0;
  return entryAt(h.front, year, l, jamb) ?? bayAt(l, b.n, b.door);
}

// ---- the parts ----

const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A part of a four-cornered plan: s along the front, t back from it, 0..1. */
const part = (q: readonly P[], s0: number, t0: number, s1: number, t1: number): P[] => { const at = (s: number, t: number) => lerp(lerp(q[0], q[1], s), lerp(q[3], q[2], s), t); return [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]; };
function sidesOf(kit: MeshKit, ring: readonly P[], turn: number, joined: readonly [boolean, boolean] | undefined, open?: House['open']): Side[] {
  const a = turn * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a);
  return ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, out = nx * fx + nz * fz, right = nx * fz - nz * fx;
    const face: Face = i === 0 || out > 0.75 ? 'front' : out < -0.6 ? 'back' : right > 0 ? 'right' : 'left';
    const free = open?.find((o) => (typeof o === 'number' ? o : o[0]) === i), side = { f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, nx, nz), l, face, first: i === 0, edge: i };
    if (free !== undefined) return { ...side, party: false, open: true, free: typeof free === 'number' ? undefined : [free[1] - l / 2, free[2] - l / 2] as const };
    return { ...side, party: face === 'left' ? !!joined?.[0] : face === 'right' ? !!joined?.[1] : false };
  });
}

/** Rails of an iron balcony or a stout front of one, `out` before the wall. */
function balcony(f: Facade, u0: number, u1: number, y: number, out: number, kind: NonNullable<Hole['balcony']>, wall: string, stone: string, detail: Detail, finish = 'iron', apron?: string, crossed = false, turn?: Hole['turnRail'], pattern?: NonNullable<Hole['ironwork']>['pattern']) {
  const { kit } = f;
  if (kind === 'bow') {
    const mid = (u0+u1)/2, radius = (u1-u0)/2, segments = detail ? 6 : 14;
    const arc = (i: number, h: number, inset=0) => {
      const a = i*Math.PI/segments;
      return f.at(mid-(radius-inset)*Math.cos(a), y+h, (out+0.16-inset)*Math.sin(a));
    };
    for (let i=0; i<segments; i++) {
      kit.material = stone;
      kit.tri(f.at(mid,y,0),arc(i,0),arc(i+1,0),UP);
      const bottom = apron ? -.31 : -.15;
      kit.tri(f.at(mid,y+bottom,0),arc(i,bottom),arc(i+1,bottom),DOWN);
      const normal = arc(i+0.5,0).sub(f.at(mid,y,0)).normalize();
      if (!apron) kit.quad(arc(i,-0.15),arc(i+1,-0.15),arc(i+1,0),arc(i,0),normal);
      if (apron) {
        kit.material = apron;
        kit.quad(arc(i,bottom),arc(i+1,bottom),arc(i+1,.32),arc(i,.32),normal);
        kit.quad(arc(i,.32,.09),arc(i+1,.32,.09),arc(i+1,0,.09),arc(i,0,.09),normal.clone().negate());
        kit.quad(arc(i,.32),arc(i+1,.32),arc(i+1,.32,.09),arc(i,.32,.09),UP);
        if (!detail) {
          kit.material = finish;
          for (const h of [.53,.74]) kit.beam(arc(i,h,.04),arc(i+1,h,.04),.035,.04,UP);
        }
      }
      if (!detail) {
        kit.material = finish;
        kit.beam(arc(i,0.94,0.04),arc(i+1,0.94,0.04),0.05,0.06,UP);
        kit.beam(arc(i,0,0.04),arc(i,0.94,0.04),0.03,0.03,normal);
      }
    }
    return;
  }
  kit.material = kind === 'timber' ? 'timber' : stone; f.block(u0, u1, y - 0.14, y, 0, out);
  if (kind === 'solid') { kit.material = wall; f.block(u0, u1, y, y + 0.95, 0, out); return; }
  if (apron && kind === 'iron' && out > .25) {
    kit.material = apron;
    f.block(u0,u1,y+.08,y+.8,out-.095,out);
    for (const a of [u0,u1-.085]) f.block(a,a+.085,y+.08,y+.8,0,out-.095);
    if (!detail) {
      kit.material = finish;
      f.block(u0,u1,y+.93,y+.98,out-.07,out);
      for (const a of [u0,(u0+u1)/2,u1-.044]) f.block(a,a+.044,y,y+.94,out-.04,out+.01);
    }
    return;
  }
  if (detail > 0) return;
  kit.material = kind === 'iron' ? finish : 'timber';
  // bars and rails as thin plates seen from both sides: a street of balconies has to stay light
  const half = kind === 'iron' ? 0.018 : 0.045, n = Math.min(24, Math.max(3, Math.round((u1 - u0) / (kind === 'iron' ? 0.18 : 0.4)))), d = out - 0.05, inwards = f.out.clone().negate(), side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), other = side.clone().negate();
  const plate = (a: number, b: number, v0: number, v1: number) => { const q = [f.at(a, v0, d), f.at(b, v0, d), f.at(b, v1, d), f.at(a, v1, d)] as const; kit.quad(...q, f.out); kit.quad(...q, inwards); };
  plate(u0, u1, y + 0.9, y + 0.96); kit.quad(f.at(u0, y + 0.96, d), f.at(u1, y + 0.96, d), f.at(u1, y + 0.96, d - 0.05), f.at(u0, y + 0.96, d - 0.05), UP);
  if (pattern && kind==='iron') {
    // Use double-sided iron strips like the other grilles. Follow the
    // horizontal rail without duplicating a second row of straight bars.
    const count=Math.max(2,Math.round((u1-u0)/(pattern==='wave' ? .20 : pattern==='ringBand' ? .218 : .44)));
    plate(u0,u1,y+.075,y+.12);
    const strip=(a:number,h:number,b:number,k:number)=>{
      const scale=.014/(Math.hypot(b-a,k-h)||1), x=(k-h)*scale, z=(a-b)*scale;
      const q=[f.at(a-x,h-z,d),f.at(b-x,k-z,d),f.at(b+x,k+z,d),f.at(a+x,h+z,d)] as const;
      kit.quad(...q,f.out);kit.quad(...q,inwards);
    };
    for(let i=0;i<count;i++) {
      const a=mix(u0,u1,i/count),b=mix(u0,u1,(i+1)/count),m=(a+b)/2;
      if (pattern==='ringBand') {
        // One small ring joins the ends of the two straight uprights.
        const radius=Math.min(.071,(b-a)*.39);
        plate(m-.014,m+.014,y+.10,y+.52-radius);
        plate(m-.014,m+.014,y+.52+radius,y+.92);
        const point=(k:number)=>[m+radius*Math.cos(k*Math.PI/6),y+.52+radius*Math.sin(k*Math.PI/6)] as const;
        for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
      } else if (pattern==='scroll') {
        plate(a,a+.025,y+.085,y+.92);
        for (const turn of [-1,1]) {
          const point=(k:number)=>{
            const t=k/12,radius=.18*(1-.82*t),theta=2.7*Math.PI*t;
            return [m+turn*radius*Math.sin(theta),y+.51+turn*(.19-radius*Math.cos(theta))] as const;
          };
          for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
        }
      } else if (pattern==='wave') {
        const point=(k:number)=>[m+.046*Math.sin(Math.PI*k/4),y+.1+.81*k/8] as const;
        for(let k=0;k<8;k++) strip(...point(k),...point(k+1));
      } else {
        for (const z of [.32,.69]) {
          const point=(k:number)=>[m+(b-a)*.44*Math.cos(k*Math.PI/6),y+z+.195*Math.sin(k*Math.PI/6)] as const;
          for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
        }
      }
      if (i%4===0) plate(a,a+.035,y,y+.92);
    }
    plate(u1-.035,u1,y,y+.92);
  } else if (crossed && kind==='iron') {
    // The shallow rails have diagonal iron ties, not a row of vertical bars.
    const count=Math.max(2,Math.round((u1-u0)/.59));
    plate(u0,u1,y+.07,y+.115);
    for(let i=0;i<count;i++) {
      const a=mix(u0,u1,i/count),b=mix(u0,u1,(i+1)/count);
      for(const sign of [-1,1]) {
        const h=sign<0 ? y+.1 : y+.915, j=sign<0 ? y+.915 : y+.1;
        const q=[f.at(a,h-.018,d),f.at(b,j-.018,d),f.at(b,j+.018,d),f.at(a,h+.018,d)] as const;
        kit.quad(...q,f.out); kit.quad(...q,inwards);
      }
    }
    for (const u of [u0+half,u1-half]) plate(u-half,u+half,y,y+.92);
  } else for (let i = 0; i <= n; i++) { const u = mix(u0 + half, u1 - half, i / n); plate(u - half, u + half, y, y + 0.92); }
  for (const u of turn==='start' ? [u1-half] : turn==='end' ? [u0+half] : [u0+half,u1-half]) for (const [v0, v1, a, b] of [[y + 0.9, y + 0.96, 0, d], [y, y + 0.92, d * 0.3, d * 0.3 + half * 2], [y, y + 0.92, d * 0.65, d * 0.65 + half * 2]]) { const q = [f.at(u, v0, a), f.at(u, v0, b), f.at(u, v1, b), f.at(u, v1, a)] as const; kit.quad(...q, side); kit.quad(...q, other); }
}
/** Join two straight balcony runs at their mitre, leaving the passage around
 * the corner free of cross rails. Only use the registered pair of walls. */
function railReturns(sides: Side[], levels: number[], look: Look, detail: Detail) {
  for (const [level,before,after] of look.wrapRails ?? []) {
    const a=sides[before], b=sides[after], i=level-1;
    if (!a || !b || a.party || b.party || (before+1)%sides.length!==after || !(i>0 && i<levels.length)) continue;
    if (!fit(look,a,i).some(o=>o.turnRail==='end') || !fit(look,b,i).some(o=>o.turnRail==='start')) continue;
    const {kit}=a.f, p=a.f.at(a.l/2,levels[i]+.02,0), na=a.f.out, nb=b.f.out;
    const dot=na.dot(nb);
    if (dot<-.9 || dot>.99 || na.x*nb.z-na.z*nb.x>=0) continue;
    const corner=na.clone().add(nb).multiplyScalar(1/(1+dot));
    const at=(d:number,dir:V3,h:number)=>p.clone().addScaledVector(dir,d).addScaledVector(UP,h);
    kit.material=look.balconyBase ?? look.band;
    for (const h of [0,-.14]) kit.quad(at(0,na,h),at(.55,na,h),at(.55,corner,h),at(.55,nb,h),h===0?UP:DOWN);
    for (const normal of [na,nb]) {
      kit.material=look.balconyBase ?? look.band;
      kit.quad(at(.55,normal,0),at(.55,corner,0),at(.55,corner,-.14),at(.55,normal,-.14),normal);
      if (detail) continue;
      kit.material=look.railFinish ?? 'iron';
      kit.beam(at(.5,normal,.93),at(.5,corner,.93),.05,.06,UP);
      const n=Math.max(1,Math.ceil(at(.5,normal,0).distanceTo(at(.5,corner,0))/.18));
      for (let k=1;k<=n;k++) {
        if (normal===nb && k===n) continue;
        const dir=normal.clone().lerp(corner,k/n);
        kit.beam(at(.5,dir,0),at(.5,dir,.93),.036,.036,normal);
      }
    }
  }
}
/** Follow the original chamfer at the wall. Only the projecting slab and rail
 * turn in a curve between the two straight runs, tangent to each wall. */
function cornerBalconies(sides: Side[], levels: number[], look: Look, detail: Detail) {
  const [front, bevel, side] = sides, spec = look.cornerBalconies;
  if (!spec || detail === 2 || sides.length < 4 || !bevel.open || !side.open || bevel.l < .6) return;
  const a = front.f, b = side.f, kit = a.kit, m = detail ? 4 : 10;
  if (a.out.dot(bevel.f.out) <= 0 || b.out.dot(bevel.f.out) <= 0 ||
      a.out.x*b.out.z - a.out.z*b.out.x >= -.2) return;
  const stop = front.l/2, begin = -side.l/2, depth = .79;
  const left = (clamp(spec.start,.05,.95)-.5)*front.l, right = (clamp(spec.end,.05,.95)-.5)*side.l;
  const handle = .4*bevel.l, p = a.at(stop,0,depth), q = b.at(begin,0,depth);
  const curve = new THREE.CubicBezierCurve3(p,a.at(stop+handle,0,depth),b.at(begin-handle,0,depth),q);
  const inner = [a.at(left,0,0), ...Array.from({length:m+1},(_,i)=>bevel.f.at((i/m-.5)*bevel.l,0,0)), b.at(right,0,0)];
  const outer = [a.at(left,0,depth), ...curve.getPoints(m), b.at(right,0,depth)];
  const lift = (p: V3, y: number) => v3(p.x,y,p.z);
  const edge = [inner[0],...outer,inner.at(-1)!];
  for (const y of levels) {
    kit.material = look.band;
    for (let i=1;i<inner.length;i++) {
      const points = [inner[i-1],outer[i-1],outer[i],inner[i]] as const;
      for (const [h,normal] of [[y,UP],[y-.19,DOWN]] as const) {
        const [u,v,w,x] = points.map(t=>lift(t,h));
        kit.quad(u,v,w,x,normal);
      }
    }
    for (let i=1;i<edge.length;i++) {
      const u=edge[i-1], v=edge[i], normal=v3(u.z-v.z,0,v.x-u.x).normalize();
      const face=(low:number,high:number)=>kit.quad(lift(u,y+low),lift(v,y+low),lift(v,y+high),lift(u,y+high),normal);
      kit.material=look.band;
      face(-.19,.25);
      kit.material='glassClear';
      face(.25,.97);
      if (detail) continue;
      kit.material=look.railFinish ?? 'iron';
      kit.beam(lift(u,y+.97),lift(v,y+.97),.055,.065,UP);
      const posts=Math.max(1,Math.ceil(u.distanceTo(v)/1.22));
      for (let k=0;k<posts;k++) {
        const at=u.clone().lerp(v,k/posts);
        kit.beam(lift(at,y+.23),lift(at,y+.97),.045,.045,normal);
      }
    }
  }
}
/** straight pieces to an arch near by */
const ARC = 6;
/** Stone rails, with openings between the uprights, on a balcony or inside a loggia. */
function balustrade(f: Facade, a: number, b: number, y: number, inset: boolean, stone: string, lattice = false) {
  const edge = inset ? 0.045 : 0.72;
  f.kit.material = stone;
  f.block(a, b, y - 0.14, y + 0.1, -0.02, edge + 0.04);
  f.block(a, b, y + 0.88, y + 1.01, edge - 0.16, edge);
  if (lattice && !inset && b-a>.4) {
    // Open diamond panels between full-height corner posts.
    const count=Math.max(2,Math.round((b-a-.2)/.46)), pitch=(b-a-.2)/count;
    const at=(u:number,h:number)=>f.at(u,y+h,edge-.065);
    for (let k=0;k<count;k++) {
      const centre=a+.1+pitch*(k+.5);
      for (const dx of [-pitch/2,pitch/2]) for (const h of [.1,.88])
        f.kit.beam(at(centre,h),at(centre+dx,.49),.075,.075,f.out);
    }
    for (const u of [a,(a+b)/2-.055,b-.11]) f.block(u,u+.11,y+.08,y+.92,edge-.16,edge);
    for (const u of [a+.1,b-.3]) {
      f.block(u,u+.2,y-.34,y-.14,0,.53);
      f.block(u,u+.2,y-.52,y-.34,0,.29);
    }
  }
  const n = lattice && !inset && b-a>.4 ? 0 : Math.max(2, Math.round((b-a) / 0.32));
  for (let k=0; n>0 && k<=n; k++) {
    const u = mix(a + 0.06, b - 0.06, k/n);
    f.block(u - 0.05, u + 0.05, y + 0.1, y + 0.88, edge - 0.13, edge - 0.03);
  }
  if (!inset) for (const u of [a, b-0.15]) f.block(u, u+0.15, y+0.1, y+1.01, 0, edge);
}

/** Pick the room once by its place in the house, the same in both detail levels.
 * The bars and a half-closed shutter still stand in front of the light. */
function litPane(f: Facade, o: Hole, y: number, look: Look) {
  if (!look.candles || look.empty) return;
  const { seed, rich, share } = look.candles;
  const open = o.pane === 'dark' || o.pane === 'half' || o.pane === 'lattice';
  if (!open && o.pane !== 'sash' && o.pane !== 'casement' && o.pane !== 'plain' && o.pane !== 'bare') return;
  const row = Math.round(y * 10) * 991 + Math.round(f.out.x * 139 + f.out.z * 53);
  const room = dice(seed, row + Math.round(o.u * 10));
  if (room >= share) return;
  const base = open ? 'dark' : 'glass';
  return base + (rich && room < share * 0.4 ? 'Candles' : 'Candle');
}

/** What fills an opening, `d` behind the wall. */
function pane(f: Facade, o: Hole, y: number, d: number, look: Look, detail: Detail, plain: boolean, lit?: string) {
  // A documented grid is independent of the building's height.
  if (!detail && o.grid) plain=false;
  const segments = look.archSegments ?? ARC;
  const { kit, panel } = f, l = o.u - o.half, r = o.u + o.half, y0 = y + o.y0, y1 = y + o.y1, rise = o.rise ?? 0, top = y1 + rise, frame = o.frame ?? look.frame ?? 'white';
  const bow = { u: o.u, half: o.half, spring: y1, rise }, round = (m: string, t: number) => { if (rise > 0) { kit.material = m; rim(f, bow, segments, t, d + 0.03); } }; // (under an arch a frame follows it)
  const fill = (m: string, a: number, b: number, at = d) => { kit.material = lit ?? m; if (rise > 0 && b >= y1) f.fill({ u: o.u, half: o.half, y0: a, spring: y1, rise }, at, segments); else panel(l, r, a, b, at); };
  const bars = (m: string, us: number[], ys: number[], t: number, at = d + 0.03, a = y0, b = y1) => { kit.material = m; for (const u of us) { const p = clamp(u - t / 2, l, r - t), q = clamp(u + t / 2, l + t, r); if (rise > 0 && b === y1) upright(f, bow, segments, p, q, a, at); else panel(p, q, a, b, at); } for (const v of ys) panel(l, r, clamp(v - t / 2, a, b - t), clamp(v + t / 2, a + t, b), at); };
  if (o.curtain) {
    const {panes,post,frame:metal,transom,blockRows} = o.curtain;
    const count = clamp(Math.round(panes),1,64);
    if (blockRows && blockRows>0) {
      // Translucent glass bricks with pale joints, independent of the storey count.
      fill('glassClear',y0,y1);
      const courses=clamp(Math.round(blockRows),1,32);
      if (!detail) bars(metal ?? 'limeDark',Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),
        Array.from({length:courses+1},(_,j)=>mix(y0,y1,j/courses)),.018,d+.012);
      return;
    }
    fill('glass',y0,y1);
    const middle = transom != null ? mix(y0,y1,clamp(transom,0,1)) : y1-y0>2.65 ? (y0+y1)/2 : undefined;
    bars(metal ?? 'blue',Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),middle == null ? [y0,y1] : [y0,middle,y1],.035);
    if (post!=null) {
      const centre = f.at(mix(l,r,clamp(post,.06,.94)),0,d+.1);
      kit.material='concrete';
      turned(kit,centre.x,centre.z,[[.16,y0],[.16,y1]],10);
    }
    return;
  }
  if (o.shopfront) {
    // The thin divider stops at the transom. Only the door has a lock rail.
    const face=o.shopfront, colour=o.colour ?? frame;
    const lintel=face.transom ? y0+(face.leaf==='panelPair' ? Math.min(2.42,(y1-y0)*.86) : Math.min(2.26,(y1-y0)*.76)) : y1;
    const height=lintel-y0;
    if (face.openBay && o.pane==='door') {
      // Some doors were open when seen. Render the dark reveal without
      // manufacturing leaves, hinges or a handle that the picture cannot show.
      const rail=face.topWindow ? Math.min(y1,Math.max(y0+1.9,y1-1.42)) : face.transom ? y1-.53 : y1;
      fill('dark',y0,rail);
      bars(colour,[l,r],[y0,rail],.062,d+.036,y0,rail);
      if (face.doorSpan) {
        const [a,b]=face.doorSpan.map(t=>mix(l,r,t));
        kit.material='glass';
        if (l<a) panel(l,a,y0,rail,d+.012);
        if (b<r) panel(b,r,y0,rail,d+.012);
        if (face.displayBase) {
          kit.material=face.displayBase;
          const h=y0+Math.min(.46,(rail-y0)*.18);
          if(l<a)panel(l,a,y0,h,d+.022);
          if(b<r)panel(b,r,y0,h,d+.022);
          if (face.basePanel) {
            kit.material=face.basePanel;
            for(const [x,z] of [[l,a],[b,r]])if(z-x>.25)panel(mix(x,z,.18),mix(x,z,.82),y0+.1,h-.1,d+.025);
          }
        }
        bars(colour,[a,b],[],.052,d+.038,y0,rail);
      }
      if (rail<y1) {
        fill(face.fanGrille?'dark':'glass',rail,top);
        bars(colour,[l,r],[rail,y1],.064,d+.034,rail,y1);
        if (face.topWindow) {
          bars('ironWhite',[o.u],[(rail+y1)/2],.04,d+.045,rail,y1);
          kit.material=look.band;
          f.block(l-.05,r+.05,rail-.095,rail+.065,d,.055);
        }
        if (face.fanGrille && !detail) {
          kit.material='bronzePatina';
          const n=Math.max(2,Math.round((r-l)/.23));
          for (let k=0;k<n;k++) for(const s of [-1,1]) {
            const a=mix(l,r,(k+.5-s*.5)/n),b=mix(l,r,(k+.5+s*.5)/n);
            kit.beam(f.at(a,rail,d+.048),f.at(b,y1,d+.048),.026,.028,f.out);
          }
        }
        round(colour,.06);
      }
      return;
    }
    if (o.pane==='shop' && face.angledDisplay && !rise && !detail) {
      // The glass is set forward of the lining. Two short returns form
      // the corners without covering either entrance alongside the display.
      const reach=Math.min(.46,-d*.82,(r-l)*.28);
      const points=[[l,d],[l+reach*.86,d+reach],[r-reach*.86,d+reach],[r,d]];
      const base=y0+(y1-y0)*.17;
      for(let j=0;j<3;j++){
        const [x,z]=points[j],[u,w]=points[j+1];
        const skin=(mat:string,bottom:number,head:number)=>{
          kit.material=mat;
          kit.quad(f.at(x,bottom,z),f.at(u,bottom,w),f.at(u,head,w),f.at(x,head,z),
            f.out.clone().multiplyScalar(u-x).addScaledVector(f.at(1,0,0).sub(f.at(0,0,0)),z-w));
        };
        skin(face.apron ?? colour,y0,base);
        skin('glass',base,y1);
        kit.material=colour;
        for(const t of [base,y1-.023]) kit.beam(f.at(x,t,z),f.at(u,t,w),.049,.045,UP);
        for(const t of [y0,y1]) {
          const normal=t===y0 ? DOWN : UP;
          if (z===d) kit.tri(f.at(x,t,d),f.at(u,t,d),f.at(u,t,w),normal);
          else if (w===d) kit.tri(f.at(x,t,d),f.at(u,t,d),f.at(x,t,z),normal);
          else kit.quad(f.at(x,t,d),f.at(u,t,d),f.at(u,t,w),f.at(x,t,z),normal);
        }
      }
      kit.material=colour;
      for (const [x,z] of points) f.block(x-.018,x+.018,base,y1,z-.017,z+.018);
      return;
    }
    if (face.glassGrid && o.pane==='plain' && !rise) {
      // The clear pane beneath a lifting sash and the fanlight are separate.
      const rail=y0+.23*height, head=face.transom ? lintel : y1;
      fill('glass',y0,y1);
      const [cols,rows]=face.glassGrid;
      bars(colour,[l,r],[y0,rail,head,y1],.064);
      bars(colour,Array.from({length:cols-1},(_,i)=>mix(l,r,(i+1)/cols)),
        Array.from({length:rows-1},(_,i)=>mix(rail,head,(i+1)/rows)),.038,d+.037,rail,head);
      return;
    }
    if (o.pane==='shop' && face.display) {
      // A shutter behind glass does not subdivide a single display into bays.
      const n=clamp(Math.round(face.display),1,12), cap=face.transom ? y1-.16*(y1-y0) : y1;
      fill(face.backing ?? 'glass',y0,top);
      bars(colour,[l,r],[y0,cap,y1],.058);
      if (n>1) bars(colour,Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n)),[],.049,d+.033,y0,cap);
      if (face.fanGrille && rise && !detail) {
        const n=Math.max(3,Math.round((r-l)/.34));
        kit.material='bronzePatina';
        for(let i=1;i<n;i++) {
          const u=mix(l,r,i/n);
          upright(f,bow,segments,u-.018,u+.018,y1,d+.049);
        }
      }
      if (face.apron) {
        kit.material=face.apron;
        panel(l,r,y0,y0+Math.min(.48,(top-y0)*.18),d+.026);
      }
      if (face.bottomRail) {
        const rail=y0+.115*(y1-y0);
        bars(colour,[o.u],[rail],.051,d+.034,y0,rail);
      }
      round(colour,.06);
      return;
    }
    if (o.pane==='door' && face.latticeLight) {
      const rail=y1-.16*(y1-y0);
      fill(colour,y0,rail);
      fill('dark',rail,top);
      bars(colour,[l,r],[rail,y1],.065);
      if (!detail) {
        const n=Math.max(2,Math.round((r-l)/.24));
        for (let i=0;i<n;i++) {
          const a=mix(l,r,i/n), b=mix(l,r,(i+1)/n);
          for (const [u,v] of [[a,b],[b,a]]) kit.beam(f.at(u,rail,d+.021),f.at(v,y1,d+.021),.025,.027,f.out);
        }
      }
      return;
    }
    if (o.pane==='door' && face.leaf==='panelPair') {
      // The fanlight occupies the arch. The two timber leaves end below it.
      fill(colour,y0,lintel);
      if (face.transom) {
        fill('dark',lintel,top);
        bars(colour,[l,r],[lintel],.078,d+.032,lintel,y1);
        round(colour,.074);
        if (!plain && lintel+.08<y1) {
          const n=Math.max(2,Math.round((r-l)/.19));
          bars('iron',Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n)),[],.022,d+.034,lintel+.01,y1-.01);
        }
      }
      kit.material='timberDark';
      panel(o.u-.017,o.u+.017,y0,lintel,d+.024);
      if (!detail && height>.8) {
        for (const sign of [-1,1]) {
          const x=o.u+sign*o.half/2, half=o.half*.33;
          kit.material=colour;
          for(const [a,b] of [[.06,.25],[.3,.73],[.78,.95]]) {
            const base=y0+height*a, crown=y0+height*b;
            kit.material=colour==='yellow'?'timberPale':'timberDark';
            f.block(x-half,x+half,base,crown,d,d+.036);
            kit.material=colour;
            if(half>.066 && crown-base>.134) panel(x-half+.065,x+half-.065,base+.067,crown-.067,d+.044);
            for (const u of [x-half,x+half-.04]) f.block(u,u+.04,base,crown,d+.035,d+.063);
            for (const z of [base,crown-.04]) f.block(x-half,x+half,z,z+.04,d+.035,d+.063);
          }
          kit.material='timberDark';
          const u=o.u+sign*.068;
          f.block(u-.017,u+.017,y0+.4*height,y0+.49*height,d+.005,d+.058);
        }
      }
      return;
    }
    if (o.pane==='door' && (face.leaf==='glass' || face.leaf==='glassPair')) {
      const [a,b]=face.doorSpan ?? [0,1];
      const left=mix(l,r,a),right=mix(l,r,b);
      const glass=face.pale ? 'glassClear' : 'glass';
      const inset=face.splayed && !detail && !rise ? Math.min((left-l)*.44,(r-right)*.44,.46) : 0;
      const back=d-inset, kick=Math.min(.09,height*.1);
      const rel=face.vents ? lintel-Math.min(.45,height*.19) : lintel;
      const wing=(u:number,v:number,sign:number)=>{
        if (Math.abs(u-v)<.01) return;
        const x=v-sign*inset*.58;
        const panelTo=(m:string,base:number,crown:number,offset:number)=>{
          kit.material=m;
          panel(Math.min(u,x),Math.max(u,x),base,crown,d+offset);
          if (inset>0) kit.quad(f.at(x,base,d+offset),f.at(v,base,back+offset),
            f.at(v,crown,back+offset),f.at(x,crown,d+offset),f.out);
        };
        panelTo(glass,y0,rel,0);
        if (face.valance) {
          panelTo(face.valance,rel-.17*height,rel,.012);
          if (!detail) panelTo(face.valance,y0+kick,y0+kick*2,.012);
        }
        if (inset>0) {
          kit.material='stone';
          kit.tri(f.at(x,y0,d),f.at(v,y0,d),f.at(v,y0,back),UP);
          kit.tri(f.at(x,rel,d),f.at(v,rel,d),f.at(v,rel,back),DOWN);
        }
      };
      wing(l,left,1);
      wing(r,right,-1);
      if(face.displayBase && !inset) {
        kit.material=face.displayBase;
        for(const [a,b] of [[l,left],[right,r]]) if(b-a>.04)
          panel(a,b,y0,y0+Math.min(.48,height*.22),d+.016);
      }
      kit.material=glass;
      panel(left,right,y0,rel,back);
      if (inset>0) {
        kit.material='stone';
        for(const z of [y0,rel]) kit.quad(f.at(left,z,back),f.at(right,z,back),f.at(right,z,d),f.at(left,z,d),z===y0?UP:DOWN);
      }
      if (face.transom || rise) {
        fill(glass,lintel,top);
        round(colour,.074);
      }
      const mid=(left+right)/2,pair=face.leaf==='glassPair';
      if(face.glassGrid) {
        const [cols,rows]=face.glassGrid, bottom=face.halfPanel ? mix(y0,rel,.47) : y0;
        bars(colour,Array.from({length:cols-1},(_,i)=>mix(left,right,(i+1)/cols)),
          Array.from({length:rows-1},(_,i)=>mix(bottom,rel,(i+1)/rows)),.052,back+.034,bottom,rel);
        if (face.transom) bars(colour,[mid],[],.058,d+.034,rel,y1);
      }
      if(face.basePanel) {
        const height=face.halfPanel ? (rel-y0)*.47 : Math.min(.43,(rel-y0)*.24);
        kit.material=face.basePanel;
        for(const [a,b] of pair ? [[left,mid],[mid,right]] : [[left,right]]) {
          panel(a,b,y0,y0+height,back+.014);
          if(!detail && b-a>.26 && height>.19)
            f.block(a+.078,b-.078,y0+.065,y0+height-.064,back+.014,back+.048);
        }
      }
      // Only the moving leaf stops below the fixed transom. Both jambs
      // run up to the head, even where there is no arched frame above it.
      if(face.transom && rise) {
        bars(colour,[l,r],[],.073,d+.035);
        f.block(l,r,rel-.04,rel+.08,d+.013,d+.094);
      } else if (face.transom && !rise) bars(colour,[l,r],[y1],.052,d+.02);
      else bars(colour,[l,r],[],.052,d+.02,y0,rel);
      bars(colour,pair?[left,mid,right]:[left,right],[y0,rel],.034,back+.023,y0,rel);
      if (face.vents) {
        kit.material=colour;
        panel(l,r,rel,lintel,d+.026);
        if (!detail) {
          for(const x of [l+(r-l)*.13,r-(r-l)*.13]) {
            kit.material='slate';
            const w=(r-l)*.076;
            panel(x-w,x+w,rel+.065,lintel-.066,d+.035);
            kit.material=colour;
            for(let j=1;j<5;j++) {
              const u=mix(rel+.06,lintel-.06,j/5);
              f.block(x-w,x+w,u-.014,u+.014,d+.035,d+.079);
            }
          }
          f.block(l,r,lintel-.055,lintel+.012,d,.23);
          f.block(l,r,lintel-.111,lintel-.055,.07,.19);
        }
      }
      kit.material='iron';
      const lock=face.halfPanel ? y0+(rel-y0)*.36 : y0+Math.min(1.05,(rel-y0)*.51);
      for(const x of pair ? [mid-.09,mid+.09] : [face.handle==='right'?right-.14:left+.11]) {
        const half=face.halfPanel || pair ? .12 : .21;
        f.block(x-.018,x+.018,lock-half,lock+half,back+.061,back+.105);
        for (const z of [lock-half,lock+half-.034]) f.block(x-.017,x+.017,z,z+.034,back,back+.104);
      }
      return;
    }
    if (face.apron) {
      const sill=y0+height*.19;
      fill(face.apron==='stone' ? 'stoneOld' : face.apron,y0,sill);
      fill('glass',sill,top);
      bars(colour,[l,r],[sill,y1],.07);
      bars(face.apron==='stone' ? 'timberPale' : colour,[o.u],[y0],.055,d+.041,y0,sill);
      if (!detail) {
        kit.material=colour;
        for (const u of [l,o.u]) f.block(u+.055,u+o.half-.055,y0+.056,sill-.067,d,d+.04);
      }
      return;
    }
    const {sidelight,transom}=face;
    fill('glass',y0,top);
    bars(colour,[l,r],[y0,y1],.074);
    round(colour,.074);
    if (transom) bars(colour,[],[lintel],.085);
    if (o.pane==='door') {
      const a=sidelight==='left'?o.u:l, b=sidelight==='right'?o.u:r;
      kit.material=colour;
      if (sidelight) panel(o.u-.04,o.u+.04,y0,lintel,d+.034);
      panel(a,b,y0,y0+.11,d+.036);
      const lock=y0+Math.min(.94,(lintel-y0)*.47);
      panel(a,b,lock-.065,lock+.065,d+.036);
      if (!detail) {
        kit.material='iron';
        panel(b-.29,b-.12,lock-.034,lock+.034,d+.041);
      }
    }
    return;
  }
  if (o.bayDetail?.diamondTransom && y1-y0>.84) {
    const rail=y1-Math.min(.45,(y1-y0)*.26);
    fill('glass',y0,top);
    bars(frame,[l,r],[y0,rail,y1],.065);
    if (o.half>.4) bars(frame,[o.u],[],.058,d+.034,y0,rail);
    if (!detail) {
      bars(frame,[],[.25,.5,.75].map(t=>mix(y0,rail,t)),.034,d+.036,y0,rail);
      const points=[[l,(rail+y1)/2],[o.u,y1],[r,(rail+y1)/2],[o.u,rail]].map(([u,v])=>f.at(u,v,d+.042));
      points.forEach((p,i)=>kit.beam(p,points[(i+1)%4],.036,.036,f.out));
    }
    round(frame,.06);
    return;
  }
  if (o.bayDetail?.sideLights) {
    const a=mix(l,r,.24),b=mix(l,r,.76),rail=y1-.43;
    fill('glass',y0,top);
    bars(look.band,[a,b],[],.106,d+.06);
    bars(frame,[l,r,a-.075,a+.075,b-.075,b+.075],[y0,rail],.051,d+.044);
    bars(frame,[o.u],[],.051,d+.043,y0,rail);
    round(frame,.066);
    return;
  }
  if (o.balconyLight) {
    const rail=y1-(y1-y0)*.20;
    fill('glass',y0,top);
    bars(frame,[l,r],o.bayDetail?.transomPanes ? [y0,rail] : [y0,rail,y1],.078);
    bars(frame,[o.u],[],.069,d+.031,y0,rail);
    if (o.bayDetail?.transomPanes) {
      const n=clamp(Math.round(o.bayDetail.transomPanes),1,16);
      bars(o.bayDetail.transomFinish ?? o.colour ?? 'iron',[l,r,...Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n))],[rail],.043,d+.072,rail,y1);
    }
    const runs=clamp(o.grid?.[1] ?? 1,1,16);
    if (!plain && runs>1) bars(frame,[],Array.from({length:runs-1},(_,i)=>mix(y0,rail,(i+1)/runs)),.039,d+.038,y0,rail);
    if (rise) round(o.bayDetail?.transomPanes ? 'iron' : frame,.068);
    return;
  }
  if (o.grid && (o.pane==='casement' || o.pane==='sash')) {
    const [nx,ny]=o.grid.map(k=>clamp(Math.round(k),1,16));
    if (o.bayDetail?.archedGrid || o.bayDetail?.lowerLouvre) {
      const louvre=o.bayDetail.lowerLouvre, cut=louvre ? mix(y0,top,.49) : y0;
      fill('glass',cut,top);
      if (louvre) {
        kit.material='slate';
        panel(l,r,y0,cut,d);
        kit.material=frame;
        const n=Math.max(2,Math.round((cut-y0)/.074));
        for(let i=0;i<n;i++) f.block(l,r,mix(y0,cut,i/n),mix(y0,cut,(i+.45)/n),d+.012,d+.059);
      }
      bars(frame,[l,r],[y0,cut],.057,d+.036);
      if (rise) round(frame,.061);
      else bars(frame,[],[y1],.055);
      if(!plain) {
        const tiers=louvre?Math.max(1,Math.floor(ny/2)):ny;
        bars(frame,Array.from({length:nx-1},(_,i)=>mix(l,r,(i+1)/nx)),[],.029,d+.04,cut,y1);
        for(let i=1;i<tiers;i++) {
          const line=mix(cut,top,i/tiers);
          if(line<y1)bars(frame,[],[line],i*2===tiers ? .064 : .031,d+.044,cut,y1);
        }
      }
      return;
    }
    fill('glass',y0,top);
    if (rise) {
      const base=y1-Math.min(.23,(y1-y0)*.2);
      bars(frame,[l,r],[y0,base],.071);
      bars(frame,[o.u],[],.071,d+.028,y0,base);
      round(frame,.071);
      if (!plain) bars(frame,Array.from({length:nx-1},(_,k)=>mix(l,r,(k+1)/nx)).filter(u=>Math.abs(u-o.u)>.04),
        Array.from({length:ny-1},(_,k)=>mix(y0,base,(k+1)/ny)),.027,d+.026,y0,base);
      return;
    }
    const sliding=o.pane==='sash', mid=(y1+y0)/2;
    bars(frame,sliding || nx%2!==0 ? [l,r] : [l,o.u,r],sliding ? [y0,mid,y1] : [y0,y1],.071);
    if (!plain) bars(frame,Array.from({length:nx-1},(_,k)=>mix(l,r,(k+1)/nx)).filter(u=>sliding || Math.abs(u-o.u)>.04),
      Array.from({length:ny-1},(_,k)=>mix(y0,y1,(k+1)/ny)).filter(h=>!sliding || Math.abs(h-mid)>.04),.027,d+.026);
    return;
  }
  if (o.transom) {
    // Tall workshop gates keep a grid of glazing up to the segmental head.
    const bottom=mix(y0,y1,.61);
    fill(o.colour ?? 'timber',y0,bottom);
    fill('glass',bottom,top);
    const count=clamp(Math.round(o.half*4),3,12);
    bars(frame,Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),[bottom,mix(bottom,y1,.5)],.052,d+.03,bottom,y1);
    bars(frame,[o.u],[bottom],.05,d+.035,y0,bottom);
    round(frame,.052);
    return;
  }
  if (o.pane === 'sash' && look.simpleSash) {
    fill('glass',y0,top);
    bars(frame,[l,r],[y0,(y0+y1)/2,...(rise ? [] : [y1])],.078);
    round(frame,.078);
  } else if (o.pane === 'sash') { fill('glass', y0, top); bars(frame, plain ? [l, r] : o.half > 0.42 ? [l, l + o.half * 0.67, r - o.half * 0.67, r] : [l, o.u, r], plain ? [(y0 + y1) / 2] : [y0, y0 + (y1 - y0) * 0.27, (y0 + y1) / 2, y0 + (y1 - y0) * 0.77, ...(rise > 0 ? [] : [y1])], 0.055); round(frame, 0.055); }
  else if (o.pane === 'bare') fill('glass', y0, top);
  else if (o.pane === 'casement') { fill('glass', y0, top); bars(frame, [l, o.u, r], plain ? [y1] : [y0, y0 + (y1 - y0) * 0.72, y1], 0.075); round(frame, 0.075); }
  else if (o.pane === 'plain') { fill('glass', y0, top); bars(frame, plain ? [o.u] : o.half > 0.9 ? [l, o.u, r] : [l, r], plain ? [] : rise > 0 ? [y0] : [y0, y1], 0.08); round(frame, 0.08); }
  else if (o.pane === 'shutter') { fill(o.colour ?? 'shutter', y0, top); if (!plain && !o.blind) bars('dark', [o.u], [], 0.03, d + 0.01); }
  else if (o.pane === 'inner') { fill(o.colour ?? 'plaster', y0, top); bars(frame, [o.u], plain ? [] : [y0 + (y1 - y0) * 0.55, y1], 0.075); round(frame, 0.075); } // light boards shut behind the glass
  else if (o.pane === 'lattice') { fill('dark', y0, top); const nu = plain ? 3 : 5, nv = plain ? 4 : 7; bars(o.colour ?? 'timber', Array.from({ length: nu + 1 }, (_, i) => mix(l, r, i / nu)), Array.from({ length: nv + 1 }, (_, i) => mix(y0, y1, i / nv)), 0.028); round(o.colour ?? 'timber', 0.028); }
  else if (o.pane === 'half') { fill('dark', y0, top); kit.material = o.colour ?? 'timber'; panel(l, o.u, y0, y1, d + 0.03); if (rise > 0) for (let i = 0; i < segments / 2; i++) { const p = l + o.half * i * 2 / segments, q = l + o.half * (i + 1) * 2 / segments; kit.quad(f.at(p, y1, d + 0.03), f.at(q, y1, d + 0.03), f.at(q, archAt(bow, segments, q), d + 0.03), f.at(p, archAt(bow, segments, p), d + 0.03), f.out); } }
  else if (o.pane === 'door') {
    fill(o.colour ?? 'door', y0, top); const wideDoor = o.half > 0.75 || o.own;
    if (look.early && !detail) {
      plankDoor(f,l,r,y0,y1,d);
      return;
    }
    if (o.glazed && y1-y0 > 1 && o.half > .18) {
      kit.material = 'glass';
      panel(l+.105,r-.105,y0+.52,y1-.12,d+.025);
      if (wideDoor && !o.clipped) {
        kit.material = o.colour ?? 'door';
        panel(o.u-.042,o.u+.042,y0+.02,y1-.09,d+.04);
      }
      if (o.clipped) {
        const c = Math.min(.25,o.half*.44);
        kit.material = o.colour ?? 'white';
        for (const sign of [-1,1]) {
          const end = o.u + sign*(o.half-.10);
          kit.tri(f.at(end,y1-.11,d+.035),f.at(end-sign*c,y1-.11,d+.035),f.at(end,y1-.11-c,d+.035),f.out);
        }
        panel(o.u-.035,o.u+.035,y0+.48,y1-.09,d+.04);
        panel(l+.085,r-.085,y1-.57,y1-.49,d+.04);
      }
      if (!plain) {
        kit.material = o.colour ?? 'door';
        panel(l+.05,r-.05,y0+.43,y0+.5,d+.04);
        kit.material = 'iron';
        panel(r-.085,r-.04,y0+.96,y0+1.08,d+.05);
      }
    } else if (o.fanlight && y1-y0 > 2.35) {
      const base = y0+2.06, head = y1-.05;
      kit.material = 'dark';
      panel(l+.04,r-.04,base,head,d+.02);
      if (!plain) {
        kit.material = 'jamb';
        const centre = (base+head)/2, radius = (head-base)*.45;
        panel(o.u-.016,o.u+.016,base,head,d+.032);
        for (const sign of [-1,1]) {
          const point = (t: number, inset: number) => {
            const a = t*2.7*Math.PI, scale = 1-t*.76+inset;
            return f.at(o.u+sign*(.5-.46*scale*Math.cos(a))*o.half, centre+radius*scale*Math.sin(a),d+.035);
          };
          for (let i=0;i<24;i++) kit.quad(point(i/24,-.04),point(i/24,.04),point((i+1)/24,.04),point((i+1)/24,-.04),f.out);
        }
      }
    } else if (y1 - y0 > 2.45 && !o.blind) { kit.material = 'glass'; panel(l + 0.08, r - 0.08, y0 + 2.12, y1 - 0.08, d + 0.02); }
    if (!plain && o.folded) {
      const count = clamp(Math.ceil((r-l)/.17),3,44);
      bars('dark',Array.from({length:count-1},(_,i)=>mix(l,r,(i+1)/count)),[],.034,d+.026);
    } else if (!plain && !o.glazed) bars('dark', wideDoor ? [o.u] : [o.u - o.half * 0.33, o.u + o.half * 0.33], [], 0.025, d + 0.02, y0, o.blind ? y1 : Math.min(y1, y0 + 2.05));
  } else if (o.pane === 'halfdoor') { fill('dark', y0, top); kit.material = o.colour ?? 'door'; panel(l, r, y0, y0 + 1.15, d + 0.06); kit.material = 'timber'; panel(l, r, y0 + 1.1, y0 + 1.2, d + 0.09); }
  else if (o.pane === 'taberna') { // a Roman shop: open to the street over its whole width, or shut with boards
    if (o.trade === 'shut') shopShut(f, l, r, y0, y1, d, o.seed ?? 0); else { fill('dark', y0, top); shopWares(f, l, r, y0, y1, o.trade ?? 'wine', o.seed ?? 0); }
  } else if (o.pane === 'stall') { // a medieval shop: open over its counter, the flap propped up
    fill('dark', y0, top); kit.material = 'timber'; f.block(l, r, y0 + 0.62, y0 + 0.95, d, 0.32);
    kit.quad(f.at(l, y1 - 0.1, 0.02), f.at(r, y1 - 0.1, 0.02), f.at(r, y1 + 0.12, 0.85), f.at(l, y1 + 0.12, 0.85), UP); kit.quad(f.at(l, y1 - 0.1, 0.02), f.at(r, y1 - 0.1, 0.02), f.at(r, y1 + 0.12, 0.85), f.at(l, y1 + 0.12, 0.85), DOWN);
  } else if (o.pane === 'shop') { const c = o.colour ?? 'door'; fill('glass', y0, top); bars(c, o.half > 1 ? [l, l + o.half * 0.66, r - o.half * 0.66, r] : [l, r], [y1], 0.1); round(c, 0.1); kit.material = c; panel(l, r, y0, y0 + 0.55, d + 0.05); }
  else if (o.pane === 'loggia') { fill('glass', y0, top); bars(frame, [l, o.u, r], [y1], 0.09); round(frame, 0.09); }
  else fill('dark', y0, top);
  if (look.baixaJoinery && !detail && !lit) {
    // Conjectural panel divisions, straps and hatch stays. No goods or signs.
    if (o.pane === 'stall') {
      kit.material = 'timber';
      for (const x of [l+.045, r-.045]) {
        f.block(x-.042, x+.042, y0+.9, y1-.04, d, .045);
        const left = f.at(x-.035, y1-.53, .03), right = f.at(x+.035, y1-.53, .03);
        const endL = f.at(x-.035, y1+.08, .74), endR = f.at(x+.035, y1+.08, .74);
        kit.quad(left, right, endR, endL, UP);
        kit.quad(left, endL, endR, right, DOWN);
        f.block(x-.045,x+.045,y1+.045,y1+.12,.71,.79);
      }
      f.block(l-.05,r+.05,y0+.95,y0+1,d,.37);
      f.block(l,r,y1+.055,y1+.13,.8,.86);
      kit.material = 'door';
      const count = Math.ceil((r-l)/.19);
      for (let i=0;i<count;i++) f.panel(mix(l,r,i/count)+.006,mix(l,r,(i+1)/count)-.006,y0+.02,y0+.91,.018);
    } else if (o.pane === 'door' || o.pane === 'halfdoor' || o.pane === 'shutter' || o.pane === 'half') {
      const end = o.pane === 'half' ? o.u : r, high = o.pane === 'halfdoor' ? y0+1.1 : y1;
      const depth = d + (o.pane === 'halfdoor' ? .07 : o.pane === 'half' ? .04 : .018);
      if (high-y0 > .45) {
        kit.material = 'dark';
        const n = Math.ceil((end-l)/.21);
        for (let i=1;i<n;i++) {
          const u = mix(l,end,i/n);
          panel(u-.008,u+.008,y0+.02,high-.012,depth);
        }
        kit.material = 'iron';
        for (const h of [y0+.17,high-.2]) {
          f.block(l,l+(end-l)*.38,h,h+.044,depth,depth+.025);
          if(o.pane==='shutter') f.block(r-(r-l)*.38,r,h,h+.044,depth,depth+.025);
        }
      }
    }
  }
  if (o.awning && detail === 0) { kit.material = o.awning; const a = [f.at(l - 0.15, y1 + 0.3, 0.04), f.at(r + 0.15, y1 + 0.3, 0.04), f.at(r + 0.15, y1 - 0.16, 0.95), f.at(l - 0.15, y1 - 0.16, 0.95)] as const; kit.quad(...a, UP); kit.quad(...a, DOWN); if (o.awning.startsWith('tile')) { kit.material = 'timber'; f.panel(l - 0.15, r + 0.15, y1 - 0.26, y1 - 0.16, 0.95); for (const u of [l - 0.1, r + 0.1]) { const q = [f.at(u - 0.04, y1 - 0.75, 0.03), f.at(u + 0.04, y1 - 0.75, 0.03), f.at(u + 0.04, y1 - 0.2, 0.88), f.at(u - 0.04, y1 - 0.2, 0.88)] as const; kit.quad(...q, UP); kit.quad(...q, DOWN); } } else f.panel(l - 0.15, r + 0.15, y1 - 0.32, y1 - 0.16, 0.95); } // (one goes under it, in a lane of three metres too)
}

/** how high over the floor the panel under a window begins, m */
const APRON = 0.12;
/** Stone balcony on brackets. The slab, balusters, columns and canopy share one bowed edge. */
function coveredBalcony(f: Facade, o: Hole, y: number, stone: string, detail: Detail) {
  const { kit, at } = f, w = o.canopy!, height = y + o.y1 + (o.rise ?? 0) + 0.54;
  const depth = (t: number) => 0.66 + 0.64 * (1 - t*t), steps = detail ? 6 : 14;
  kit.material = stone;
  for (const [low, high, width] of [[y-0.21, y+0.07, 0], [y+0.90, y+1.04, 0.2], [height, height+0.22, 0]]) {
    for (let k=0; k<steps; k++) {
      const point = (i: number, h: number, rear: boolean) => {
        const t = 2*i/steps-1;
        return at(o.u+w*t,h,rear ? (width ? depth(t)-width : 0) : depth(t));
      };
      for (const back of [false,true]) {
        kit.quad(point(k,low,back),point(k+1,low,back),point(k+1,high,back),point(k,high,back),back ? f.out.clone().negate() : f.out);
      }
      for (const h of [low,high]) kit.quad(point(k,h,false),point(k+1,h,false),point(k+1,h,true),point(k,h,true),h===low ? DOWN : UP);
      for (const j of [k,k+1]) if (j === 0 || j === steps)
        kit.quad(point(j,low,false),point(j,high,false),point(j,high,true),point(j,low,true),at(j ? 1 : -1,0,0).sub(at(0,0,0)));
    }
  }
  for (const sign of [-1,1]) {
    const x = o.u+sign*(w-0.1);
    f.block(x-0.085,x+0.085,y+0.06,y+1.04,0,0.63);
  }
  for (let i=0; i<=steps; i++) {
    const t = 1.82*i/steps-0.91, u = o.u+w*t, out = depth(t)-0.115;
    const column = i === 0 || i === steps || i === Math.round(steps/3) || i === Math.round(steps*2/3);
    if (column) {
      const p = at(u,0,out);
      turned(kit,p.x,p.z,[[.14,y+.06],[.14,y+1.12],[.095,y+1.19],[.09,height-.18],[.16,height-.1],[.16,height]],detail ? 5 : 10);
      for (let j=0;j<3;j++) f.block(u-0.11,u+0.11,y-0.36-j*0.14,y-0.21-j*0.14,0,out*(0.86-j*0.28));
    } else if (!detail) f.block(u-0.044,u+0.044,y+0.07,y+0.91,out-0.06,out+0.06);
  }
}

/** A window above the cornice with a shallow, arched cap. Its base runs back into the roof. */
function atticWindow(f: Facade, u: number, top: number, half: number, look: Look, detail: Detail) {
  const { kit, at } = f, w = Math.min(1.13,half*0.84), y = top + 2.12;
  const a = u-w, b = u+w, d = 0.13;
  kit.material = look.wall;
  f.block(a,b,top-0.18,y,-1.62,d);
  kit.material = look.band;
  f.block(a-0.12,b+0.12,top-0.06,top+0.13,-0.26,d+0.16);
  const curve = archCurve(w+0.08,0.42,12);
  for (let k=1; k<curve.length; k++) {
    const [l,h] = curve[k-1], [r,j] = curve[k];
    kit.material = look.wall;
    kit.quad(at(u+l,y,d),at(u+r,y,d),at(u+r,y+j,d),at(u+l,y+h,d),f.out);
    kit.material = look.band;
    kit.quad(at(u+l,y+h,d+0.13),at(u+r,y+j,d+0.13),at(u+r,y+j+0.14,d+0.13),at(u+l,y+h+0.14,d+0.13),f.out);
    kit.quad(at(u+l,y+h+0.14,d+0.13),at(u+r,y+j+0.14,d+0.13),at(u+r,y+j+0.14,-1.62),at(u+l,y+h+0.14,-1.62),UP);
    kit.quad(at(u+l,y,-1.62),at(u+r,y,-1.62),at(u+r,y+j+0.14,-1.62),at(u+l,y+h+0.14,-1.62),f.out.clone().negate());
  }
  const span = w*0.57;
  kit.material = look.band;
  f.panel(u-span-0.09,u+span+0.09,top+0.2,y-0.04,d+0.012);
  kit.material = 'glass';
  f.panel(u-span,u+span,top+0.29,y-0.13,d+0.024);
  if (!detail) {
    kit.material = look.frame ?? 'white';
    f.panel(u-0.032,u+0.032,top+0.29,y-0.13,d+0.04);
    f.panel(u-span,u+span,y-0.55,y-0.48,d+0.04);
  }
}

/** A single outline can retain several plaster colours. Split the actual face panels,
 * so a stripe never paints over the windows and leaves the shared roof alone. */
function colouredWall(f: Facade, length: number, wall: string, [left, right, colour]: NonNullable<Look['wallSection']>): Facade {
  const a = (clamp(left,0,1)-.5)*length, b = (clamp(right,0,1)-.5)*length;
  if (!(b>a)) return f;
  return { ...f, panel(x0,x1,y0,y1,d) {
    if (d !== 0 || f.kit.material !== wall || x1 <= a || x0 >= b) return f.panel(x0,x1,y0,y1,d);
    if (x0 < a) f.panel(x0,a,y0,y1,d);
    f.kit.material = colour;
    f.panel(Math.max(a,x0),Math.min(x1,b),y0,y1,d);
    f.kit.material = wall;
    if (x1 > b) f.panel(b,x1,y0,y1,d);
  }};
}

/** A bowed iron rail and projecting stone slab. Unlike an enclosed oriel
 * the stone arch and the fixed lights are in the plane of the wall. */
function curvedRail(f:Facade,o:Hole,y:number,look:Look,detail:Detail) {
  const {kit,at,out}=f, n=detail?8:24, w=o.half+.17;
  const point=(k:number,t:number,extra=0)=>{
    const a=k*Math.PI/n;
    return at(o.u-w*Math.cos(a),y+t,.065+.67*Math.sin(a)+extra);
  };
  const top=at(o.u,y,0),bottom=at(o.u,y-.22,0);
  for(let i=0;i<n;i++) {
    kit.material=look.balconyBase ?? look.band;
    kit.tri(top,point(i,0),point(i+1,0),UP);
    kit.tri(bottom,point(i,-.22),point(i+1,-.22),DOWN);
    kit.quad(point(i,-.22),point(i+1,-.22),point(i+1,0),point(i,0),out);
    if(!detail) {
      kit.beam(point(i,-.04,.02),point(i+1,-.04,.02),.082,.071,UP);
      kit.beam(point(i+.5,-.21),point(i+.5,-.078,.014),.049,.058,out);
    }
    kit.material=look.railFinish ?? 'iron';
    for(const dy of [.09,.78,.96])kit.beam(point(i,dy),point(i+1,dy),.036,.039,UP);
    kit.beam(point(i,0),point(i,.975),.027,.03,out);
    if(!detail && i%4===0) {
      const curve=(j:number)=>point(i+2+1.6*Math.cos(j*Math.PI/6),.44+.256*Math.sin(j*Math.PI/6));
      for(let j=0;j<12;j++)kit.beam(curve(j),curve(j+1),.023,.024,out);
    }
  }
  kit.beam(point(n,0),point(n,.975),.027,.03,out);
}

/** Tile joints stop at the masonry reveals. Use the same origin across
 * consecutive courses and leave openings completely clear. */
function ceramicJoints(f:Facade,start:number,end:number,y:number,base:number,top:number,holes:Hole[],wide:number) {
  const step=.164, w=.006;
  f.kit.material='limeTan';
  const lines=(a:number,b:number,low:number,high:number)=>{
    if (b<=a || high<=low) return;
    for(let u=Math.ceil(a/step)*step;u+w<b;u+=step) f.panel(u,u+w,low,high,.009);
    for(let v=Math.ceil(low/step)*step;v+w<high;v+=step) f.panel(a,b,v,v+w,.01);
  };
  let x=start;
  for(const o of holes) {
    const a=o.u-o.half-wide,b=o.u+o.half+wide;
    lines(x,a,base,top);
    lines(a,b,base,y+o.y0-wide);
    lines(a,b,y+o.y1+(o.rise??0)+wide,top);
    x=b;
  }
  lines(x,end,base,top);
}

/** Stonework follows the actual spring and sill, including a stepped threshold. */
function carvedOpening(f: Facade, o: Hole, foot:number, spring:number, band:string) {
  const {kit,out,at}=f, {u,half,rise=0}=o;
  if (!rise) return;
  kit.material=band;
  if (o.shopfront?.twistedArch) {
    for (const sign of [-1,1]) {
      const x=u+sign*(half+.13);
      f.block(x-.153,x+.153,foot,foot+.41,0,.24);
      f.block(x-.16,x+.16,foot+.41,foot+.49,0,.273);
      f.block(x-.089,x+.089,foot+.49,spring-.13,.014,.187);
      // Two intertwined ribs around the shaft, widening at the spring.
      for (const offset of [0,Math.PI]) {
        const pos=(i:number)=>{
          const a=offset+i*Math.PI/12;
          return at(x+.09*Math.cos(a),mix(foot+.49,spring-.13,i/36),.128+.081*Math.sin(a));
        };
        for(let i=0;i<36;i++) kit.beam(pos(i),pos(i+1),.061,.064,out);
      }
      for(let j=0;j<3;j++){
        const w=.12+.025*j;
        f.block(x-w,x+w,spring-.179+j*.093,spring-.104+j*.093,0,.27+j*.021);
      }
      const rib=(j:number)=>at(u+sign*(half+.125)*Math.sin(j*Math.PI/24),
        spring+(rise+.27)*Math.cos(j*Math.PI/24),.186);
      for(let j=0;j<12;j++) kit.beam(rib(j),rib(j+1),.119,.154,out);
    }
  }
  if(o.bayDetail?.fanTracery) {
    for(const x of [u-half-.091,u+half+.091]) {
      f.block(x-.054,x+.054,foot+.08,spring-.09,0,.174);
      for(const h of [foot+.092,spring-.13]) f.block(x-.108,x+.108,h,h+.113,0,.213);
    }
    const m=Math.min(half,rise);
    f.block(u-half,u+half,spring-.04,spring+.039,-.14,.026);
    for(let i=0;i<7;i++){
      const a=(i+.5)*Math.PI/7;
      kit.beam(at(u+.34*m*Math.cos(a),spring+.34*m*Math.sin(a),.018),
        at(u+half*Math.cos(a),spring+rise*Math.sin(a),.018),.051,.055,out);
    }
    rim(f,{u,half:m*.36,spring,rise:m*.36},12,.052,.045);
  }
  if(o.bayDetail?.ogeePair) {
    for(const sign of [-1,1]) {
      const x=u+sign*(half+.076);
      f.block(x-.055,x+.055,foot,spring,0,.145);
      for(const h of [foot,spring-.08]) f.block(x-.105,x+.105,h,h+.117,0,.23);
      const rib=(i:number)=>at(u+sign*(half+.08)*i/16,spring+
        rise*(.54+.92*Math.sin(i*Math.PI/16)-.54*i/16),.111);
      for(let i=0;i<16;i++)kit.beam(rib(i),rib(i+1),.135,.19,out);
    }
  }
}

/** Moulded lintels and a bowed polychrome panel between two existing lights. */
function ceramicCrest(s:Side, holes:Hole[], base:number, detail:Detail) {
  if(holes.length!==2) return;
  const {f,l}=s, {kit,at,out}=f;
  const left=holes[0],right=holes[1], a=left.u+left.half+.14,b=right.u-right.half-.14;
  if(b-a<.7) return;
  const low=base+Math.min(left.y0,right.y0)-.055, high=base+Math.min(left.y1,right.y1);
  const mid=(a+b)/2, w=(b-a)/2;
  kit.material='white';
  f.block(.22-l/2,l/2-.22,low-.18,low-.025,0,.29);
  for(const o of holes) {
    for(const sign of [-1,1]) {
      const x=o.u+sign*(o.half+.087);
      f.block(x-.095,x+.095,low,high+.11,0,.237);
      kit.beam(at(x,low,.155),at(x,high-.19,.34),.141,.135,out);
    }
    f.block(o.u-o.half-.317,o.u+o.half+.317,high+.067,high+.186,0,.389);
  }
  const cap=(u:number)=>low+(high-low)*(.48+.19*(1-((u-mid)/w)**2));
  for(let i=0;i<20;i++) {
    const x=mix(a,b,i/20), z=mix(a,b,(i+1)/20);
    kit.material='limeSand';
    kit.quad(at(x,low,.073),at(z,low,.073),at(z,cap(z),.073),at(x,cap(x),.073),out);
    kit.material='white';
    kit.beam(at(x,cap(x),.142),at(z,cap(z),.142),.187,.243,out);
    if(!detail) {
      const c=(x+z)/2;
      f.block(c-.029,c+.029,cap(c)-.031,cap(c)+.028,.24,.286);
    }
  }
  for(const sign of [-1,1]){
    const x=sign*(l/2-.25);
    kit.material='white';
    kit.beam(at(x,low+.11,.141),at(sign<0?left.u-left.half-.134:right.u+right.half+.134,cap(a),.141),.181,.242,out);
    if(detail) continue;
    for(const [j,colour] of ['red','azulejo','shutter'].entries()){
      kit.material=colour;
      const pos=(i:number)=>at(mid+sign*w*(.14+.754*i/22+.059*Math.cos(i*.68+j)),low+(high-low)*(.246+.143*Math.sin(i*.34+j*1.77)+.035*Math.cos(i*.68+j)),.112+j*.01);
      for(let i=0;i<22;i++)kit.beam(pos(i),pos(i+1),.041,.034,out);
    }
  }
  kit.material='ochre';
  const point=(j:number)=>at(mid+.162*Math.cos(j*Math.PI/10),low+(high-low)*.29+.179*Math.sin(j*Math.PI/10),.178);
  for(let i=0;i<20;i++)kit.beam(point(i),point(i+1),.055,.052,out);
}

/** One floor of a wall with its openings: real recesses close by, dark panes on the wall from afar. */
function row(f: Facade, l: number, y: number, y0: number, y1: number, holes: Hole[], wall: string, look: Look, detail: Detail, plain: boolean, start = -l/2, end = l/2) {
  const { kit, panel, at, out } = f;
  if (look.early && detail < 2) {
    for (const [i,o] of holes.entries()) {
      const prev = holes[i-1], next = holes[i+1];
      earlyOpening(f,o,y,prev ? prev.u+prev.half+.02 : start,next ? next.u-next.half-.02 : end,y1,detail===1);
    }
  }
  if(!detail && look.tiledCourse) ceramicJoints(f,start,end,y,y0,y1,holes,look.wide);
  if (detail > 0 && !holes.some(o=>o.through)) {
    // Beside a through passage the caller omits the continuous backing wall.
    if (look.passage && y1>y0) { kit.material=wall; panel(start,end,y0,y1,0); }
    for (const o of holes) {
      if (look.wide && holes.length < 7) { kit.material = look.band; panel(o.u - o.half - look.wide, o.u + o.half + look.wide, y + (o.apron ? APRON : o.y0 - (o.y0 > 0.3 ? look.wide : 0)), y + o.y1 + (o.rise ?? 0) * 0.8 + look.wide, 0.045); }
      kit.material = litPane(f, o, y, look) ?? (o.pane === 'shutter' ? o.colour ?? 'shutter' : o.pane === 'door' ? o.colour ?? 'door' : o.pane === 'half' || o.pane === 'halfdoor' || o.pane === 'stall' || o.pane === 'dark' ? 'dark' : o.pane === 'taberna' ? o.trade === 'shut' ? 'timber' : 'dark' : 'glass');
      if (o.shopfront) pane(f,o,y,.08,look,detail,plain);
      else panel(o.u - o.half, o.u + o.half, y + o.y0, y + o.y1 + (o.rise ?? 0) * 0.8, 0.08);
      if(o.balcony && o.bayDetail?.curvedRail) curvedRail(f,o,y,look,detail);
      else if (o.balcony && o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (o.balcony) balcony(f, o.rail?.[0] ?? o.u - o.half - (o.flush && o.crossed ? 0 : 0.3), o.rail?.[1] ?? o.u + o.half + (o.flush && o.crossed ? 0 : 0.3), y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish, look.balconyApron, o.crossed,o.turnRail);
    }
    return;
  }
  let from = start;
  for (const o of holes) {
    const s = o.own ? 0 : look.wide, a = o.u - o.half, b = o.u + o.half, L = a - s, R = b + s, door = o.y0 < 0.3 || o.raisedEntry, foot = y + o.y0 - (door ? 0 : s), spring = y + o.y1, rise = o.rise ?? 0, d = o.pane === 'loggia' ? 1.15 : o.pane === 'taberna' ? o.trade === 'shut' ? 0.13 : SHOP_DEEP : o.recess ?? look.deep, side = (k: number) => at(k, 0, 0).sub(at(0, 0, 0));
    const segments = look.archSegments ?? ARC;
    const inner = archCurve(o.half, rise, segments), outer = rise > 0 ? archCurve(o.half + s, rise + s, segments) : [[-o.half - s, s], [o.half + s, s]];
    kit.material = wall;
    if (L > from + 1e-3) panel(from, L, y0, y1, 0);
    if (o.apron && !door) { const low = y + APRON, e = s * 0.8; panel(L, R, y0, low, 0); kit.material = look.band; panel(L, R, low, foot, 0); kit.material = o.apron; panel(L + e, R - e, low + e, foot - 0.03, 0.02); kit.material = wall; }
    else if (foot > y0 + 1e-3) panel(L, R, y0, foot, 0);
    if (look.wallSection && !rise) panel(L,R,spring+s,y1,0);
    else for (let i = 0; i < outer.length - 1; i++) kit.quad(at(o.u + outer[i][0], spring + outer[i][1], 0), at(o.u + outer[i + 1][0], spring + outer[i + 1][1], 0), at(o.u + outer[i + 1][0], y1, 0), at(o.u + outer[i][0], y1, 0), out);
    if (s > 0) {
      kit.material = look.band;
      if (!door) panel(L, R, foot, y + o.y0, 0);
      for (const [p, q] of [[L, a], [b, R]]) panel(p, q, y + o.y0, spring, 0);
      if (rise <= 0) panel(L, R, spring, spring + s, 0);
      else for (let i = 0; i < inner.length - 1; i++) kit.quad(at(o.u + inner[i][0], spring + inner[i][1], 0), at(o.u + inner[i + 1][0], spring + inner[i + 1][1], 0), at(o.u + outer[i + 1][0], spring + outer[i + 1][1], 0), at(o.u + outer[i][0], spring + outer[i][1], 0), out);
      if (look.grand && rise <= 0) f.block(L - 0.1, R + 0.1, spring + s + 0.05, spring + s + 0.19, 0, 0.16);
      if (o.sill) f.block(L - 0.05, R + 0.05, foot, foot + 0.09, 0, 0.09);
    }
    if (o.through) { from=R; continue; }
    const lit = litPane(f, o, y, look);
    if (lit && (kit.material === 'stone' || kit.material === 'stoneOld')) kit.material += 'Candle';
    if (o.shopfront?.reveal) kit.material=o.shopfront.reveal;
    for (const [k, u] of [[1, a], [-1, b]]) kit.quad(at(u, y + o.y0, 0), at(u, spring, 0), at(u, spring, -d), at(u, y + o.y0, -d), side(k));
    kit.quad(at(a, y + o.y0, 0), at(b, y + o.y0, 0), at(b, y + o.y0, -d), at(a, y + o.y0, -d), UP);
    for (let i = 0; i < inner.length - 1; i++) { const p = inner[i], q = inner[i + 1]; kit.quad(at(o.u + p[0], spring + p[1], 0), at(o.u + q[0], spring + q[1], 0), at(o.u + q[0], spring + q[1], -d), at(o.u + p[0], spring + p[1], -d), v3(0, -1, 0).addScaledVector(side(1), -(p[0] + q[0]) * 0.6)); }
    if (!look.empty || (o.pane === 'shutter' && o.blind)) pane(f, o, y, -d, look, detail, plain, lit);
    if(o.shopfront?.foldedSides && o.pane==='door' && d>.2) {
      // The visible white stacks run along the returns, leaving the passage open.
      const w=Math.min((b-a)*.06,.185), end=-d*.78;
      kit.material=o.colour ?? 'ironWhite';
      for(const [x,sign] of [[a,1],[b,-1]]) {
        const u=(s:number)=>x+sign*w*s;
        f.block(Math.min(x,u(.8)),Math.max(x,u(.8)),foot+.016,spring-.03,end,-.062);
        if (!detail) for(const [from,to] of [[.06,.36],[.55,.97]]) {
          const left=Math.min(u(from),u(to)),right=Math.max(u(from),u(to));
          f.block(left,right,foot+.016,spring-.03,end-.03,from>.5?-.038:.013);
        }
      }
    }
    if(o.shopfront?.checkedFloor && !detail && d>.2) {
      const cols=Math.max(2,Math.round((b-a)/.33)),rows=Math.max(1,Math.round(d/.33));
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const p=mix(a,b,i/cols),q=mix(a,b,(i+1)/cols);
        const t=foot+.008, near=-j*d/rows, far=-(j+1)*d/rows;
        kit.material=(i+j)%2?'white':'dark';
        kit.quad(at(p,t,near),at(q,t,near),at(q,t,far),at(p,t,far),UP);
      }
    }
    if (!detail && (o.shopfront?.twistedArch || o.bayDetail?.fanTracery || o.bayDetail?.ogeePair))
      carvedOpening(f,o,foot,spring,look.band);
    if (o.shopfront?.portico && o.pane==='door' && !rise) {
      // The sill follows this doorway, not the midpoint of the sloping wall.
      const base=foot, width=o.half+.34, reach=.94;
      const bed=spring+.14, peak=bed+Math.min(width*.52,y1-bed-.17);
      if (peak>bed+.1) {
        kit.material=look.band;
        f.block(o.u-width,o.u+width,base-.17,base,0,reach);
        // Stepped base and capital on both sides of the clear opening.
        for(const x of [a-.11,b+.11]) {
          f.block(x-.19,x+.19,base,base+.21,reach-.41,reach-.03);
          kit.material='limeCream';
          const p=at(x,0,reach-.22);
          turned(kit,p.x,p.z,[[.169,base+.21],[.169,base+.278],[.146,base+.32],[.125,bed-.36],[.161,bed-.29]],detail ? 6 : 12);
          kit.material=look.band;
          f.block(x-.18,x+.18,bed-.29,bed-.14,reach-.4,reach-.04);
        }
        f.block(o.u-width,o.u+width,bed-.14,bed,0,reach);
        kit.tri(at(o.u-width,bed,reach),at(o.u+width,bed,reach),at(o.u,peak,reach),out);
        kit.material='stoneDark';
        f.block(o.u-width-.03,o.u+width+.03,bed-.04,bed+.035,0,reach+.04);
        for(const u of [o.u-width,o.u+width]) {
          kit.quad(at(u,bed,0),at(u,bed,reach),at(o.u,peak,reach),at(o.u,peak,0),UP);
          kit.beam(at(u,bed,reach),at(o.u,peak,reach),.1,.135,out);
        }
      }
    }
    if (o.bayDetail?.shutterBox) {
      kit.material=o.bayDetail.shutterBox;
      f.block(L-.025,R+.025,spring+rise,spring+rise+.18,0,.205);
    }
    if (o.bayDetail?.stoneCap && !detail) {
      const t=spring+rise+s;
      kit.material=look.band;
      f.block(L-.045,R+.045,t,t+.073,0,.117);
      f.block(L-.101,R+.101,t+.073,t+.134,0,.173);
    }
    if (o.bayDetail?.triangularHood && !detail) {
      const apex=spring+rise+s+.08, wing=o.half+s-.006;
      kit.material=look.band;
      kit.tri(at(o.u-wing,apex,.071),at(o.u+wing,apex,.071),at(o.u,apex+.26,.071),out);
      kit.material='limeWarm';
      f.block(o.u-wing,o.u+wing,apex-.091,apex,0,.139);
      for(const sign of [-1,1]) {
        kit.material='limeWarm';
        kit.beam(at(o.u,apex+.26,.092),at(o.u+sign*wing,apex,.092),.095,.185,out);
        kit.material='limeFaint';
        kit.beam(at(o.u,apex+.342,.142),at(o.u+sign*(wing+.045),apex+.069,.142),.074,.243,out);
      }
    }
    if(o.bayDetail?.carvedFrame && !detail) {
      kit.material=look.band;
      const peak=spring+rise;
      if(rise)rim(f,{u:o.u,half:o.half+s+.06,spring,rise:rise+.045},segments,.107,.099);
      else f.block(L-.075,R+.075,peak+s,peak+s+.104,0,.115);
      for(const x of [a-.084,b+.084]){
        f.block(x-.115,x+.115,spring-.092,spring+.048,0,.153);
        f.block(x-.084,x+.084,spring-.23,spring-.09,0,.128);
      }
      f.block(o.u-.111,o.u+.111,peak+.018,peak+.24,0,.153);
    }
    if (o.shopfront?.checkedTrim && !rise) {
      const tiles=o.shopfront.checkedTrim, start=y+o.y0;
      const trim=Math.max(.18,s+.045), across=Math.max(2,Math.round((b-a)/trim));
      const up=Math.max(1,Math.round((spring-start)/trim));
      // Keep the joint pattern continuous at the two upper corners.
      for (let col=-1;col<=across;col++) {
        const left=col<0 ? a-trim : a+(b-a)*col/across;
        const right=col===across ? b+trim : a+(b-a)*(col+1)/across;
        kit.material=tiles[(col+1)%2];
        f.block(left,right,spring,spring+trim,0,.079);
        if (col!==-1 && col!==across) continue;
        for (let j=0;j<up;j++) {
          kit.material=tiles[(col+2+j)%2];
          f.block(left,right,spring-(spring-start)*(j+1)/up,spring-(spring-start)*j/up,0,.079);
        }
      }
    }
    if (o.shopfront?.surround && !rise) {
      kit.material=o.shopfront.surround;
      const trim=Math.max(.16,s+.052);
      for (const u of [a-trim,b]) f.block(u,u+trim,y+o.y0,spring,0,.068);
      f.block(a-trim,b+trim,spring,spring+trim,0,.08);
      f.block(a-trim-.055,b+trim+.055,spring+trim,spring+trim+.066,0,.108);
    }
    if (o.shopfront?.landing) {
      const k=holes.indexOf(o), prev=holes[k-1], next=holes[k+1];
      const left=prev?.shopfront?.landing ? (prev.u+prev.half+a)/2 : a-.065;
      const right=next?.shopfront?.landing ? (next.u-next.half+b)/2 : b+.065;
      kit.material=look.band;
      f.block(left,right,foot-.31-(o.dropBelowStep ?? 0),foot,0,.37);
    }
    if (o.unit) {
      const next=holes[holes.indexOf(o)+1];
      const u=o.unit==='between' && next ? (b+next.u-next.half)/2 : o.unit==='left'?a+.24:b-.24, base=foot-.21;
      kit.material='iron';
      for(const x of [u-.264,u+.24]) f.block(x,x+.03,base-.045,base,0,.46);
      kit.material='ironWhite';
      f.block(u-.36,u+.36,base,base+.5,.052,.418);
      kit.material='lead';
      f.block(u-.31,u+.115,base+.046,base+.451,.418,.425);
      kit.material='ironWhite';
      for (let j=0;j<10;j++) f.block(u-.308,u+.115,base+.05+j*.04,base+.065+j*.04,.425,.433);
    }
    if (o.shopfront?.forkedLintel && !rise && y1-spring>.54) {
      // The glass stops well below the stone lintel. Keep the infill in
      // the wall material, with a notched keystone projecting over it.
      const width=Math.min(.21,s+.045), head=spring+Math.min(1.09,(y1-spring)*.65);
      const w=Math.min(o.half*.33,.27), bottom=head-.076;
      kit.material=o.shopfront.forkedLintel;
      f.block(a-width,a,y+o.y0,head,0,.074);
      f.block(b,b+width,y+o.y0,head,0,.074);
      f.block(a-width,b+width,head,head+width,0,.074);
      f.block(a,b,spring,spring+width,0,.074);
      f.block(o.u-w,o.u+w,bottom,head+width+.044,.018,.12);
      for (const sign of [-1,1]) {
        const x=o.u+sign*(w-.036);
        kit.tri(at(o.u,bottom,.12),at(x,bottom,.12),at(x,bottom-.115,.12),out);
        kit.quad(at(o.u,bottom,0),at(o.u,bottom,.12),at(x,bottom-.115,.12),at(x,bottom-.115,0),DOWN);
        kit.quad(at(x,bottom,0),at(x,bottom,.12),at(x,bottom-.115,.12),at(x,bottom-.115,0),side(sign));
      }
    }
    if (o.grille && !plain && !rise) {
      // A shutter belongs in front of the glazing and must not replace the door.
      kit.material='iron';
      const bottom=y+o.y0+.025, width=b-a, height=spring-bottom;
      const n=Math.max(2,Math.round(width/.24)), m=Math.max(2,Math.round(height/.18));
      const bar=(x:number,z:number,u:number,v:number)=>{
        if(Math.hypot(u-x,v-z)>.002) kit.beam(at(x,z,.015),at(u,v,.015),.022,.025,out);
      };
      if (o.grille==='diamond') {
        for(let i=-m+1;i<n;i++) {
          const left=Math.max(0,i), right=Math.min(n,i+m);
          for (const sign of [-1,1]) {
            const h=(k:number)=>sign<0 ? spring-(k-i)*height/m : bottom+(k-i)*height/m;
            bar(a+left*width/n,h(left),a+right*width/n,h(right));
          }
        }
      } else {
        for(let i=1;i<m;i++) bar(a,mix(bottom,spring,i/m),b,mix(bottom,spring,i/m));
        for(let i=1;i<n;i++) bar(mix(a,b,i/n),bottom,mix(a,b,i/n),spring);
      }
    }
    // Shop displays return early in pane(), before the generic shop awning.
    if (!detail && (o.shopfront?.display || o.shopfront?.openBay) && o.awning) {
      const [left,right]=o.shopfront.awningSpan?.map(v=>(v-.5)*l) ?? [a-.13,b+.13];
      const t=spring+rise+.25, shade=[at(left,t,.075),at(right,t,.075),at(right,t-.83,1.34),at(left,t-.83,1.34)] as const;
      kit.material=o.awning;
      kit.quad(...shade,UP);kit.quad(...shade,DOWN);
      f.block(left,right,t-.91,t-.83,1.29,1.36);
      kit.material='ironWhite';
      for(const x of [left+.02,right-.02]) kit.beam(at(x,t-1.34,.04),at(x,t-.82,1.31),.035,.035,UP);
    }
    if (o.guard) {
      // Low sill guards do not have a projecting balcony slab or a full-height door behind them.
      const base = y + o.y0, top = Math.min(base + .33, spring);
      kit.material = look.railFinish ?? 'iron';
      for (const rail of [base+.09,top-.04]) f.block(a-.04,b+.04,rail,rail+.035,.025,.065);
      for (let j=0;j<=6;j++) {
        const x = mix(a,b,j/6);
        f.block(x-.013,x+.013,base,top,.025,.065);
      }
    }
    if (o.board) { const low = spring + rise + s + 0.32; if (low + 0.3 < y1) { kit.material = o.board[0]; f.block(o.board[1], o.board[2], low, Math.min(low + 0.5, y1 - 0.06), 0, 0.09); } }
    if (o.hood) { const low = spring + rise + s + 0.02, tip = low + 0.42; kit.material = look.band; for (const e of [L - 0.08, R + 0.08]) { const k = e < o.u ? 1 : -1, q = [at(e, low, 0.12), at(e, low + 0.13, 0.12), at(o.u, tip, 0.12), at(o.u, tip - 0.13, 0.12)] as const; kit.quad(...q, out); kit.quad(at(e, low + 0.13, 0), at(o.u, tip, 0), at(o.u, tip, 0.12), at(e, low + 0.13, 0.12), UP); kit.quad(at(e, low, 0), at(o.u, tip - 0.13, 0), at(o.u, tip - 0.13, 0.12), at(e, low, 0.12), v3(0, -1, 0).addScaledVector(side(1), k * 0.4)); } }
    if (o.balcony && o.pane !== 'loggia') {
      const start = o.rail?.[0] ?? (o.flush && o.crossed ? a : L - 0.18), end = o.rail?.[1] ?? (o.flush && o.crossed ? b : R + 0.18);
      if(o.bayDetail?.curvedRail) curvedRail(f,o,y,look,detail);
      else if (o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (look.balustrade && (look.balustrade !== 'long' || o.rail)) balustrade(f, start, end, y + 0.02, !!look.flush, look.band, look.balustrade === 'lattice');
      else balcony(f, start, end, y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish, look.balconyApron, o.crossed,o.turnRail,o.ironwork?.pattern);
      if (o.ironwork?.corbels && o.rail) {
        kit.material=look.balconyBase ?? look.band;
        const n=Math.max(2,o.ironwork.corbels);
        for(let k=0;k<n;k++) {
          const group=o.ironwork.paired && n%2===0;
          const i=group ? Math.ceil(k/2)/(n/2) : k/(n-1);
          const x=mix(start+.13,end-.13,i)+(group && k && k<n-1 ? (k%2?-.18:.18) : 0);
          f.block(x-.105,x+.105,y-.42,y-.11,0,.24);
          f.block(x-.105,x+.105,y-.26,y-.11,.24,.46);
        }
      }
      if (o.bracketed && o.balcony==='iron' && !look.flush && !o.flush) {
        kit.material=look.balconyBase ?? look.band;
        for (const x of [start+.14,end-.14]) {
          f.block(x-.09,x+.09,y-.48,y-.11,0,.19);
          f.block(x-.105,x+.105,y-.34,y-.11,.19,.32);
          f.block(x-.12,x+.12,y-.23,y-.11,.32,.49);
        }
      }
      if (o.bracketed && o.balcony==='iron' && !look.flush && !o.flush && look.balustrade!==true) {
        kit.material=look.railFinish ?? 'iron';
        const n=Math.max(2,Math.round((end-start)/.34)), radius=(end-start-.05)/n/2;
        for (let j=0;j<n;j++) {
          const x=start+.025+radius*(2*j+1);
          const p=(u:number,h:number)=>at(x+u,y+h,.515);
          const arc=(k:number)=>p(-radius*Math.cos(k*Math.PI/8),.66+radius*Math.sin(k*Math.PI/8));
          for (let k=0;k<8;k++) kit.beam(arc(k),arc(k+1),.027,.03,out);
          kit.beam(p(-radius,.12),p(-radius,.66),.027,.03,out);
        }
        kit.beam(at(start,y+.13,.515),at(end,y+.13,.515),.045,.043,UP);
      }
    }
    if (o.pane === 'loggia') {
      kit.material = o.colour ?? wall;
      if (look.balustrade) balustrade(f, a, b, y + 0.02, true, look.band);
      else if (look.loggiaFinish) {
        kit.material=look.loggiaFinish;
        f.block(a,b,y+.02,y+1.02,-.16,.06);
      }
      else if (look.loggiaRails) {
        kit.material = look.railFinish ?? 'iron';
        for (const height of [.13,.36,.59,.82,1.02]) f.block(a,b,y+height-.04,y+height,-.075,.008);
        for (const u of [a+.04,(a+b)/2,b-.04]) f.block(u-.024,u+.024,y+.02,y+1.02,-.06,.02);
      }
      else if (look.slotted) {
        f.block(a, b, y + 0.02, y + 0.22, -0.16, 0.06);
        f.block(a, b, y + 0.86, y + 1, -0.16, 0.06);
        const n = Math.max(2, Math.round((b - a) / 0.85));
        for (let k = 0; k <= n; k++) {
          const x = mix(a + 0.08, b - 0.08, k / n);
          f.block(x - 0.08, x + 0.08, y + 0.22, y + 0.86, -0.16, 0.06);
        }
      } else f.block(a, b, y + 0.02, y + 1, -0.12, 0.06);
    }
    from = R;
  }
  kit.material = wall;
  if (end > from + 1e-3) panel(from, end, y0, y1, 0);
}

// ---- roofs: the lowest of several slopes, each rising inwards from its own line; the walls go up to them ----

type Slope = { x: number; z: number; nx: number; nz: number; t: number };
const over = (s: Slope, x: number, z: number) => s.t * ((s.x - x) * s.nx + (s.z - z) * s.nz);
/** Where along a → b the lowest slope changes, and how high the roof is there. */
function profile(slopes: Slope[], a: P, b: P) {
  const at = (t: number) => { const [x, z] = lerp(a, b, t); let m = Infinity; for (const s of slopes) m = Math.min(m, over(s, x, z)); return m; }, cuts = [0, 1];
  for (let i = 0; i < slopes.length; i++) for (let j = i + 1; j < slopes.length; j++) { const p = over(slopes[i], ...a) - over(slopes[j], ...a), q = over(slopes[i], ...b) - over(slopes[j], ...b); if (p * q < 0) { const t = p / (p - q); if (t > 0.01 && t < 0.99 && over(slopes[i], ...lerp(a, b, t)) - at(t) < 1e-6) cuts.push(t); } }
  return cuts.sort((p, q) => p - q).map((t) => [t, at(t)] as const);
}
/** An outline with every side moved out by its own measure. */
function grown(ring: readonly P[], by: number[]): P[] {
  const n = ring.length, dir = ring.map((p, i) => { const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
  return ring.map((p, i) => {
    const h = (i + n - 1) % n, [ax, az] = dir[h], [bx, bz] = dir[i], cross = ax * bz - az * bx, a = by[h], b = by[i], na = [-az, ax], nb = [-bz, bx];
    if (Math.abs(cross) < 0.25) { const o = Math.max(a, b); return [p[0] + (na[0] + nb[0]) / 2 * o, p[1] + (na[1] + nb[1]) / 2 * o]; }
    // the point that lies `a` out of the one side and `b` out of the other
    return [p[0] + (a * bx - b * ax) / cross, p[1] + (a * bz - b * az) / cross];
  });
}
/** What of an outline has `g` not above 0, `g` even over the plan. */
function clip(ring: P[], g: (x: number, z: number) => number, edges?: number[]) {
  const out: P[] = [];
  // When requested, track the original outgoing wall at each surviving vertex.
  // Leaving the building creates a new cut face with no surveyed openings.
  const kept = edges ? [] as number[] : undefined;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], a = g(...p), b = g(...q);
    if (a <= 0) {
      out.push(p);
      if (edges) kept!.push(a === 0 && b > 0 ? -1 : edges[i]);
    }
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
      out.push(lerp(p, q, a / (a - b)));
      if (edges) kept!.push(a < 0 ? -1 : edges[i]);
    }
  }
  if (edges && kept) edges.splice(0, edges.length, ...kept);
  return out;
}
const convex = (r: readonly P[]) => r.every((p, i) => { const q = r[(i + 1) % r.length], s = r[(i + 2) % r.length]; return (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0]) < 1e-3; });
function surface(kit: MeshKit, ring: P[], y: (x: number, z: number) => number, whole: boolean) {
  if (ring.length < 3) return;
  const at = ring.map((p) => v3(p[0], y(...p), p[1]));
  if (whole) { kit.fan(at, UP); return; }
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), [])) kit.tri(at[a], at[b], at[c], UP);
}
function slopesOf(ring: readonly P[], sides: Side[], roof: Roof): Slope[] {
  if (roof.form==='hip' && roof.hipEdges?.length) {
    // Measured dormers face down their own roof slopes. Base each plane
    // on that wall even when the other end of the plot is wider or skew.
    const faces=roof.hipEdges.flatMap(edge=>{
      const side=sides[edge];
      if (!side || side.party) return [];
      const {x,z}=side.f.at(0,0,0), normal=side.f.out;
      const s={x,z,nx:normal.x,nz:normal.z,t:roof.pitch};
      return ring.every(([u,v])=>over(s,u,v)>-.001) ? [s] : [];
    });
    if (faces.length>=2) return faces;
  }
  const four = ring.length === 4, f = sides[0].f.out, r = v3(f.z, 0, -f.x), want = (face: Face) => roof.form === 'shed' ? face === (roof.shedBack ? 'back' : 'front') : roof.form === 'hip' ? !sides.some((s) => s.face === face && s.party) : (roof.form === 'eaves') === (face === 'front' || face === 'back');
  const dirs: [Face, number, number][] = [['front', f.x, f.z], ['back', -f.x, -f.z], ['right', r.x, r.z], ['left', -r.x, -r.z]], out: Slope[] = [];
  for (const [face, nx, nz] of dirs) {
    if (!want(face)) continue;
    const s = four ? sides.find((it) => it.face === face) : undefined;
    if (s) { const m = s.f.at(0, 0, 0); out.push({ x: m.x, z: m.z, nx: s.f.out.x, nz: s.f.out.z, t: roof.pitch }); continue; }
    let far = ring[0]; for (const p of ring) if (p[0] * nx + p[1] * nz > far[0] * nx + far[1] * nz) far = p;
    out.push({ x: far[0], z: far[1], nx, nz, t: roof.pitch });
  }
  return out;
}
/** The highest point can be well away from the centroid of an irregular
 * house. Find it at a vertex of a clipped face before scaling the pitches. */
function matchRidge(ring: P[], slopes: Slope[], roof: Roof) {
  if (!roof.rise) return;
  let peak = 0;
  for (const s of slopes) {
    let face = ring;
    for (const o of slopes) if (s !== o) face = clip(face, (x, z) => over(s, x, z) - over(o, x, z));
    for (const p of face) peak = Math.max(peak, over(s, ...p));
  }
  if (peak <= 0) return;
  roof.pitch = Math.min(0.58, roof.pitch * roof.rise / peak);
  for (const slope of slopes) slope.t = roof.pitch;
}
// The survey gives the footprint on the tiles. Follow the measured pitch
// at all four corners, including on wings with their own plane origin.
function roofPanels(kit: MeshKit, panels: NonNullable<RoofPart['panels']>, at: (p:P) => number, detail: Detail) {
  for (const {kind, corner, across, up, count=1} of panels) {
    const solar=kind==='solar', height=solar ? .095 : .065;
    const point=(u:number,v:number,h:number) => {
      const p:P=[corner[0]+u*across[0]+v*up[0],corner[1]+u*across[1]+v*up[1]];
      return v3(p[0],at(p)+h,p[1]);
    };
    const inset=.04/Math.hypot(...across), end=.04/Math.hypot(...up);
    for(let i=0;i<count;i++) {
      const a=i/count+inset*.3, b=(i+1)/count-inset*.3;
      const frame=[point(a,0,height),point(b,0,height),point(b,1,height),point(a,1,height)];
      kit.material='ironWhite';
      kit.quad(frame[0],frame[1],frame[2],frame[3],UP);
      if (detail<2) {
        kit.material='lead';
        for(const [j,p] of frame.entries()) {
          const q=frame[(j+1)%4], side=q.clone().sub(p).cross(UP).normalize();
          kit.quad(p,q,q.clone().addScaledVector(UP,-height),p.clone().addScaledVector(UP,-height),side);
        }
      }
      kit.material=solar ? 'glass' : 'glassRoof';
      const glass=(u:number,v:number)=>point(u,v,height+.009);
      kit.quad(glass(a+inset,end),glass(b-inset,end),glass(b-inset,1-end),glass(a+inset,1-end),UP);
      if (!detail && solar) {
        kit.material='lead';
        kit.quad(point(a,.493,height+.015),point(b,.493,height+.015),
          point(b,.507,height+.015),point(a,.507,height+.015),UP);
      }
    }
  }
}
/** Measured roof elevations refer to the outside of the tiles. Fit the
 * gables to their actual wall profiles, without adding another roof skin. */
function coverMeasured(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, planes: RoofPlane[], tile = look.roof.tile, compound?: CompoundRoof, detail: Detail = 2, panels = compound?.panels) {
  const origin = ring[0];
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    if (look.screenOnly) kit.material = look.sideBase?.[i]?.wall ?? look.wall;
    const line = wallProfile(planes, origin, ring[i], ring[(i+1)%ring.length],compound?.groups);
    if ((typeof look.tileLip==='number' ? i===look.tileLip : look.tileLip?.includes(i)) && !s.party) {
      // Two adjacent roof lips share a mitre. The common vertex of the
      // measured planes is also the high end of the short diagonal hip.
      const prev=(i+sides.length-1)%sides.length;
      if (typeof look.tileLip!=='number' && look.tileLip?.includes(prev) && !sides[prev].party) {
        const a=sides[prev].f.out,b=s.f.out, dot=a.dot(b),height=line[0][1];
        if (dot>-.9 && dot<.99 && a.x*b.z-a.z*b.x<0) {
          const base=s.f.at(-s.l/2,height,0);
          const mitre=a.clone().add(b).multiplyScalar(1/(1+dot));
          const edge=(dir:V3,h:number)=>base.clone().addScaledVector(dir,.52).addScaledVector(UP,h);
          for (const normal of [a,b]) {
            kit.material=tile;
            kit.tri(base,edge(normal,-.16),edge(mitre,-.16),UP);
            if (detail<2) {
              kit.quad(edge(normal,-.16),edge(mitre,-.16),edge(mitre,-.24),edge(normal,-.24),normal);
              kit.material=look.roof.under ?? tile;
              kit.tri(base.clone().addScaledVector(UP,-.08),edge(normal,-.24),edge(mitre,-.24),DOWN);
            }
          }
        }
      }
      // Carry the actual wall profile out over the narrow street. Do not
      // lower the full roof or place a horizontal strip through the windows.
      for (let k=1; k<line.length; k++) {
        const [a,p]=line[k-1], [b,q]=line[k], u=(a-.5)*s.l, v=(b-.5)*s.l, f=s.f;
        kit.material=tile;
        kit.quad(f.at(u,p,0), f.at(u,p-.16,.52), f.at(v,q-.16,.52), f.at(v,q,0), UP);
        if (detail<2) {
          kit.quad(f.at(u,p-.24,.52),f.at(v,q-.24,.52),f.at(v,q-.16,.52),f.at(u,p-.16,.52),f.out);
          kit.material=look.roof.under ?? tile;
          kit.quad(f.at(u,p-.08,0),f.at(v,q-.08,0),f.at(v,q-.24,.52),f.at(u,p-.24,.52),DOWN);
          if (!detail) {
            const count=Math.max(2,Math.ceil((v-u)/.2));
            for (let j=0;j<count;j++) {
              const t=(j+.5)/count, x=mix(u,v,t), z=mix(p,q,t);
              kit.material=tile;
              f.block(x-.05,x+.05,z-.24,z-.167,.508,.566);
            }
          }
        }
        kit.material=look.wall;
      }
    }
    for (let k=1; k<line.length; k++) {
      const [a,p] = line[k-1], [b,q] = line[k];
      if (Math.max(p,q) <= y+1e-6) continue;
      const u = (a-.5)*s.l, v = (b-.5)*s.l;
      kit.quad(s.f.at(u,y,0),s.f.at(v,y,0),s.f.at(v,q,0),s.f.at(u,p,0),s.f.out);
    }
  }
  for (const cap of compound?.caps ?? []) for (const [i,p] of cap.ring.entries()) {
    const q=cap.ring[(i+1)%cap.ring.length], dx=q[0]-p[0], dz=q[1]-p[1];
    const line=wallProfile(planes,origin,p,q,compound!.groups);
    const at=(t:number):P=>[p[0]+dx*t,p[1]+dz*t];
    for (let k=1;k<line.length;k++) {
      const [a,start]=line[k-1], [b,end]=line[k];
      const u=at(a), v=at(b);
      kit.quad(v3(u[0],start,u[1]),v3(v[0],end,v[1]),
        v3(v[0],planeAt(cap.plane,origin,v),v[1]),v3(u[0],planeAt(cap.plane,origin,u),u[1]),v3(-dz,0,dx));
    }
    if (cap.gable && (i===1 || i===3)) {
      const u=planeAt(cap.plane,origin,p),v=planeAt(cap.plane,origin,q);
      kit.tri(v3(p[0],u,p[1]),v3(q[0],v,q[1]),v3((p[0]+q[0])/2,(u+v)/2+cap.gable,
        (p[1]+q[1])/2),v3(-dz,0,dx));
    }
    // Keep a narrow coping and a dark flue opening within the measured
    // footprint. The number of individual ducts is unknown.
    if (cap.chimney && detail<2) {
      const top=planeAt(cap.plane,origin,p), length=Math.hypot(dx,dz);
      const outer=v3(-dz/length,0,dx/length);
      const atLip=(a:P,y:number)=>v3(a[0]+outer.x*.012,y,a[1]+outer.z*.012);
      kit.material='stone';
      kit.quad(atLip(p,top-.10),atLip(q,top-.10),atLip(q,top),atLip(p,top),outer);
      if(i===0) {
        const x=cap.ring.reduce((s,v)=>s+v[0],0)/4, z=cap.ring.reduce((s,v)=>s+v[1],0)/4;
        kit.material='dark';
        kit.fan(cap.ring.map(v=>v3(x+.60*(v[0]-x),top+.008,z+.60*(v[1]-z))),UP);
      }
      kit.material=look.wall;
    }
    // The survey identifies the volume and the downhill face. Glazing
    // and joinery are inferred, and stay inside its shortest clear span.
    if (cap.dormer && i===cap.ring.length-1) {
      const length=Math.hypot(dx,dz), normal=v3(-dz/length,0,dx/length);
      const sill=Math.max(...line.map(([,y])=>y))+.16;
      const head=Math.min(planeAt(cap.plane,origin,p),planeAt(cap.plane,origin,q))-.13;
      const half=Math.min(.87,length*.34);
      if (head-sill<.52 || half<.33) continue;
      const foot=Math.max(sill,head-1.28);
      const point=(u:number,h:number,offset:number)=>v3((p[0]+q[0])/2+u*dx/length+normal.x*offset,h,
        (p[1]+q[1])/2+u*dz/length+normal.z*offset);
      const panel=(w:number,a:number,b:number,d:number)=>kit.quad(point(-w,a,d),point(w,a,d),point(w,b,d),point(-w,b,d),normal);
      kit.material=look.band;
      if (detail<2) panel(half+.065,foot-.065,head+.065,.018);
      kit.material='glass';
      panel(half,foot,head,.032);
      if (detail===0) {
        kit.material=look.band;
        panel(.025,foot,head,.04);
      }
      kit.material=look.wall;
    }
  }
  if (panels) roofPanels(kit,panels,p=>roofHeight(planes,origin,p,compound?.groups),detail);
  const faces=compound ? compoundFaces(ring,compound) : roofFaces(ring,planes);
  for (const { plane, outline } of faces) {
    const tiled=compound?.caps?.some(cap=>cap.tiled && cap.plane===plane);
    kit.material = compound && !tiled && Math.hypot(plane[0],plane[1])<.09 ? 'gravel' : tile === 'gravel' ? 'tile' : tile;
    kit.fan(outline.map(p => v3(p[0],planeAt(plane,origin,p),p[1])),UP);
  }
  return (x: number, z: number) => roofHeight(planes,origin,[x,z],compound?.groups)-y;
}

/** A broken slope behind the cornice. Each street gets its own sequence of
 * round or arch-headed dormers, including on a chamfered corner building. */
function mansardRoof(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail): ((x:number,z:number)=>number) | undefined {
  const spec = look.mansard!, height = spec.skirt ?? 2.26, inset = 0.62;
  const top = grown(ring, ring.map(() => -inset));
  // On a very short bevel the offset can consume an edge. Fall back to the
  // ordinary roof before emitting any triangles in that case.
  // A shallow kink in a party wall is safe to inset. Keep the ordinary
  // roof for re-entrant corners or a bevel shorter than its two returns.
  if (top.some(([x,z],i) => {
    const j = (i+1)%top.length;
    const [a,b] = top[(i+2)%top.length], dx = top[j][0]-x, dz = top[j][1]-z;
    if (dx*(b-z)-dz*(a-x) > 0.24*Math.hypot(dx,dz)*Math.hypot(a-top[j][0],b-top[j][1])) return true;
    return (top[j][0]-x)*(ring[j][0]-ring[i][0])+(top[j][1]-z)*(ring[j][1]-ring[i][1]) <= 0;
  })) return;
  const at = ([x,z]: P, h: number) => v3(x,y+h,z);
  kit.material = spec.finish;
  // A shallower second pitch may start above the dormers. Keep the break
  // at the top of the steep lower band and use the same inset perimeter.
  let cap: ((x:number,z:number)=>number) | undefined;
  if (spec.skirt && look.roof.compound) {
    // The survey describes the upper pitch in coordinates of the original
    // footprint. Rebase the intercepts for the inset above the steep skirt.
    const dx=top[0][0]-ring[0][0], dz=top[0][1]-ring[0][1];
    const planes=look.roof.compound.slopes.map(([a,b,c]):RoofPlane=>[a,b,c+a*dx+b*dz]);
    cap=coverMeasured(kit,top,sidesOf(kit,top,0,undefined),y+height,look,planes,spec.finish);
  } else if (spec.crown && spec.crown.rise>0) {
    const normal=sides[0].f.out, turn=Math.atan2(normal.x,-normal.z)*180/Math.PI;
    cap=cover(kit,top,sidesOf(kit,top,turn,undefined),y+height,
      {...look,mansard:undefined,roofWell:undefined,wall:spec.finish,
       roof:{form:'hip',tile:spec.crown.finish,rise:spec.crown.rise,pitch:.35,over:0}},detail);
  } else surface(kit,top,()=>y+height,convex(top));
  for (const [i,{f,l}] of sides.entries()) {
    const j = (i+1)%ring.length, row = spec.faces[i];
    kit.material = spec.finish;
    kit.quad(at(ring[i],0),at(ring[j],0),at(top[j],height),at(top[i],height),f.out);
    if (!row || detail === 2) continue;
    kit.material = look.band;
    f.block(-l/2,l/2,y-0.18,y+0.07,-0.12,0.12);
    if (row.includes('w')) {
      kit.material = look.roof.tile;
      f.block(-l/2,l/2,y+.065,y+.18,-.08,.25);
    }
    const step = (l-0.8)/row.length;
    if (step < 1.25) continue;
    for (let k=0; k<row.length; k++) {
      const u = (k+0.5-row.length/2)*step;
      if (row[k] === 'b') {
        // A central door with a stone crown and a small bow on the bevel.
        const r = Math.min(.61,step/2-.16);
        kit.material=look.band;
        f.block(u-r-.13,u+r+.13,y,y+2.18,-inset,.065);
        f.block(u-r-.18,u+r+.18,y+2.12,y+2.27,-inset,.16);
        const apex=f.at(u,y+2.59,.1);
        kit.tri(f.at(u-r-.18,y+2.27,.1),f.at(u+r+.18,y+2.27,.1),apex,f.out);
        for (const sign of [-1,1]) kit.beam(f.at(u+sign*(r+.18),y+2.27,.1),apex,.12,.19,f.out);
        kit.material='glass';
        f.panel(u-r,u+r,y+.12,y+1.98,.08);
        kit.material=look.frame ?? 'white';
        f.block(u-.032,u+.032,y+.12,y+1.98,.08,.105);
        balcony(f,u-r-.13,u+r+.13,y+.1,.54,'bow',look.wall,look.band,detail,look.band,look.band);
        continue;
      }
      if (row[k] === 'D') {
        const r=Math.min(1.09,step/2-.16), sill=y+height*.31, head=y+height*.75;
        kit.material=look.frame ?? 'white';
        f.block(u-r-.1,u+r+.1,sill-.1,head+.1,-inset,.04);
        kit.material='glass';
        f.panel(u-r,u+r,sill,head,.05);
        kit.material='iron';
        f.block(u-.034,u+.034,sill,head,.05,.083);
        f.block(u-r,u+r,sill-.04,sill+.04,.05,.083);
        continue;
      }
      if (row[k] === 'w') {
        const r = Math.min(.49,step/2-.15);
        kit.material = look.frame ?? 'white';
        f.block(u-r-.09,u+r+.09,y+.32,y+1.94,-inset,.04);
        kit.material = 'glass';
        f.panel(u-r,u+r,y+.42,y+1.84,.055);
        continue;
      }
      if (row[k] !== 'o' && row[k] !== 'a') continue;
      const round = row[k] === 'o', r = round ? 0.39 : 0.47;
      const spring = y+(round ? 1.32 : 1.53), end = round ? 16 : 8;
      const point = (n: number, radius: number, depth: number) =>
        f.at(u+radius*Math.cos(n*Math.PI/8),spring+radius*Math.sin(n*Math.PI/8),depth);
      if (!round) {
        kit.material = look.band;
        f.block(u-r-0.11,u+r+0.11,y+0.28,spring,-inset,0.04);
        kit.material = 'glass';
        f.panel(u-r,u+r,y+0.39,spring,0.055);
      }
      for (let n=0; n<end; n++) {
        kit.material = 'glass';
        kit.tri(f.at(u,spring,0.055),point(n,r,0.055),point(n+1,r,0.055),f.out);
        kit.material = look.band;
        kit.quad(point(n,r,0.055),point(n+1,r,0.055),point(n+1,r+0.11,0.08),point(n,r+0.11,0.08),f.out);
        const normal = point(n+0.5,1,0).sub(f.at(u,spring,0));
        kit.quad(point(n,r+0.11,0.08),point(n+1,r+0.11,0.08),point(n+1,r+0.11,-inset),point(n,r+0.11,-inset),normal);
      }
      if (!detail) {
        kit.material = look.frame ?? 'white';
        f.panel(u-0.024,u+0.024,round ? spring-r : y+0.39,spring+r,0.07);
        f.panel(u-r,u+r,spring-0.024,spring+0.024,0.07);
      }
    }
  }
  return (x: number,z: number) => height*clamp(Math.min(...sides.map(({f},i) =>
    ((ring[i][0]-x)*f.out.x+(ring[i][1]-z)*f.out.z)/inset)),0,1) + (cap ? Math.max(0,cap(x,z)) : 0);
}
/** Low deck between pitched roof wings. Adjacent slopes share their hip and the rim of the deck. */
function roofWithWell(kit: MeshKit, ring: P[], y: number, look: Look) {
  const shape=look.roofWell, rise=look.roof.rise;
  if (!shape || !rise || rise<=0 || ring.length!==4 || !convex(ring)) return;
  const [u,v,r,t]=shape.box, back=1-(shape.terrace ?? 0);
  if (!(0<u && u<r && r<1 && 0<v && v<t && t<back && back<=1)) return;
  const start=Math.min(rise*.5,Math.max(0,(look.parapetHeight ?? 0)-.12));
  const drop=clamp(shape.drop,0,rise-start);
  const outer=part(ring,0,0,1,back), crest=part(ring,u,v,r,t);
  const point=([x,z]:P,h:number)=>v3(x,y+h,z);
  if (back<1) {
    kit.material='gravel';
    surface(kit,part(ring,0,back,1,1),()=>y+start,true);
  }
  kit.material=shape.finish;
  surface(kit,crest,()=>y+rise-drop,true);
  // Height query used by rooftop ornaments. Compute it from the same triangles as the mesh.
  const triangles: [P,P,P,number,number,number][]=[];
  for (let i=0;i<4;i++) {
    const j=(i+1)%4, a=outer[i],b=outer[j],c=crest[j],d=crest[i];
    kit.material=look.roof.tile;
    kit.quad(point(a,start),point(b,start),point(c,rise),point(d,rise),UP);
    triangles.push([a,b,c,start,start,rise],[a,c,d,start,rise,rise]);
    if (drop>0) {
      kit.material=look.band;
      kit.quad(point(d,rise-drop),point(c,rise-drop),point(c,rise),point(d,rise),v3(c[1]-d[1],0,d[0]-c[0]));
    }
  }
  return (x:number,z:number)=>{
    for (const [a,b,c,h0,h1,h2] of triangles) {
      const dx=b[0]-a[0],dz=b[1]-a[1],ex=c[0]-a[0],ez=c[1]-a[1];
      const det=dx*ez-dz*ex;
      if (Math.abs(det)<1e-8) continue;
      const s=((x-a[0])*ez-(z-a[1])*ex)/det, t=(dx*(z-a[1])-dz*(x-a[0]))/det;
      if (s>=-1e-6 && t>=-1e-6 && s+t<=1+1e-6) return h0+s*(h1-h0)+t*(h2-h0);
    }
    const a=outer[2],b=outer[3];
    return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>0 ? start : rise-drop;
  };
}
// At distance merge the narrow tile edge into the wall, keeping every ridge at its full height.
const tileEdge = .09;
/** Roof and gables over an outline whose walls end at `y`; returns how high the roof is over a place. */
function cover(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail) {
  const { roof } = look, whole = convex(ring);
  if (roof.compound && !look.mansard) return coverMeasured(kit,ring,sides,y,look,roof.compound.slopes,roof.tile,roof.compound,detail);
  if (roof.planes) return coverMeasured(kit,ring,sides,y,look,roof.planes);
  const well=roofWithWell(kit,ring,y,look);
  if (well) return well;
  if (look.mansard && roof.rise == null) {
    const heightAt = mansardRoof(kit,ring,sides,y,look,detail);
    if (heightAt) return heightAt;
  }
  if (roof.form === 'flat') {
    if (roof.parapets) {
      kit.material=roof.tile;
      surface(kit,ring,()=>y,whole);
      for (const [i,start,end,inset,altitude] of roof.parapets) {
        const side=sides[i], a=start-side.l/2,b=end-side.l/2;
        kit.material=look.wall;
        side.f.block(a,b,y,altitude-.055,-inset-.09,-inset+.09);
        kit.material='stone';
        side.f.block(a,b,altitude-.055,altitude,-inset-.11,-inset+.11);
      }
      return () => 0;
    }
    const up = roof.over, inner = grown(ring, ring.map(() => -0.22));
    if (detail === 0 && up > 0) {
      kit.material = look.wall; for (const s of sides) s.f.panel(-s.l / 2, s.l / 2, y, y + up, 0);
      for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, a = ring[i], b = ring[j], c = inner[i], d = inner[j], back = sides[i].f.out.clone().negate(); kit.material = look.wall; kit.quad(v3(c[0], y, c[1]), v3(d[0], y, d[1]), v3(d[0], y + up, d[1]), v3(c[0], y + up, c[1]), back); kit.material = look.band; kit.quad(v3(a[0], y + up, a[1]), v3(b[0], y + up, b[1]), v3(d[0], y + up, d[1]), v3(c[0], y + up, c[1]), UP); }
      kit.material = roof.tile; surface(kit, inner, () => y + 0.02, whole);
    } else { if (up > 0) { kit.material = look.wall; for (const s of sides) s.f.panel(-s.l / 2, s.l / 2, y, y + up, 0); } kit.material = roof.tile; surface(kit, ring, () => y + up, whole); }
    return () => 0;
  }
  const slopes = slopesOf(ring, sides, roof), low = (x: number, z: number) => { let m = Infinity; for (const s of slopes) m = Math.min(m, over(s, x, z)); return m; };
  matchRidge(ring, slopes, roof);
  const eave = (s: Side) => slopes.some((p) => p.nx * s.f.out.x + p.nz * s.f.out.z > 0.94 && over(p, s.f.at(0, 0, 0).x, s.f.at(0, 0, 0).z) < 0.3), out = sides.map((s,i) => s.party || roof.flushEnd===i || look.shapedEnd?.edge === i ? 0 : look.bracedEaves?.[i] || (s.first && look.gableLights && roof.form==='gable') ? Math.min(.82,s.l*.16) : eave(s) ? roof.over : detail > 0 ? 0 : Math.min(0.14, roof.over)), edge = grown(ring, out), thick = detail===2 && look.formEarly ? 0 : tileEdge;
  if (!thick) y += tileEdge;
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    // where no eaves close it, the wall goes on to the top of the tiles
    if (look.observedGable && look.opposite) kit.material = look.second?.(s) ? look.opposite(s).look.wall : look.wall;
    const line = profile(slopes, ring[i], ring[(i + 1) % ring.length]), shut = eave(s) && out[i] >= (detail === 0 ? 0.05 : 0.25) && detail < 2 ? 0 : thick;
    for (let k = 0; k + 1 < line.length; k++) { const [a, p] = line[k], [b, q] = line[k + 1]; if (p + shut > 0.02 || q + shut > 0.02) kit.quad(s.f.at((a - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y + q + shut, 0), s.f.at((a - 0.5) * s.l, y + p + shut, 0), s.f.out); }
    if (s.first && look.gableLights && roof.form==='gable' && line.length>2 && detail<2) {
      // Windows wholly inside the existing gable do not add another storey.
      const {f,l}=s, count=clamp(Math.round(look.gableLights),1,16);
      const frame=look.frame ?? 'white', sill=y+.12;
      for(let j=1;j<line.length;j++) {
        const [u,h]=line[j-1], [v,k]=line[j];
        if(v-u<.001 || Math.max(h,k)<.24) continue;
        const at=(x:number)=>f.at((x-.5)*l,y+mix(h,k,(x-u)/(v-u))-.1,.027);
        const a=h<.22 ? mix(u,v,(.22-h)/(k-h)) : u;
        const b=k<.22 ? mix(v,u,(.22-k)/(h-k)) : v;
        if (b<=a) continue;
        kit.material='glass';
        kit.quad(f.at((a-.5)*l,sill,.027),f.at((b-.5)*l,sill,.027),at(b),at(a),f.out);
        kit.material=frame;
        for(let i=1;i<count;i++) {
          const t=i/count, x=(t-.5)*l;
          if(t>=u && (t<v || j===line.length-1) && t>=a && t<=b)
            f.block(x-.038,x+.038,sill,at(t).y+.04,.031,.102);
        }
      }
      kit.material=look.wall;
    }
    if (s.first && look.gableTrim && roof.form==='gable' && line.length>2 && detail<2) {
      // Trace the actual crest on the shortened end wall above a setback.
      const {f,l}=s;
      kit.material=look.gableTrim;
      f.block(-l/2,l/2,y-.12,y+.12,0,.24);
      for(let j=1;j<line.length;j++) {
        const [u,h]=line[j-1], [v,k]=line[j];
        if(v-u<.001) continue;
        for(const [drop,size] of [[.02,.16],[.27,.065]])
          kit.beam(f.at((u-.5)*l,y+h-drop,.13),f.at((v-.5)*l,y+k-drop,.13),size,.25,f.out);
      }
    }
  }
  kit.material = roof.tile;
  for (const [i, s] of slopes.entries()) { let piece: P[] = edge; for (const [j, o] of slopes.entries()) if (j !== i) piece = clip(piece, (x, z) => over(s, x, z) - over(o, x, z)); surface(kit, piece, (x, z) => y + thick + over(s, x, z), whole); }
  if (detail < 2) for (const [i, s] of sides.entries()) {
    if (out[i] < (detail === 0 ? 0.05 : 0.25)) continue;
    const a = edge[i], b = edge[(i + 1) % ring.length], c = ring[i], d = ring[(i + 1) % ring.length], line = profile(slopes, a, b), down = detail === 0 ? 0.02 : -thick;
    for (let k = 0; k + 1 < line.length; k++) {
      const [t, p] = line[k], [u, q] = line[k + 1], at = (o: P, h: number) => v3(o[0], y + h, o[1]), m = lerp(a, b, t), n = lerp(a, b, u);
      if (detail === 0) { kit.material = roof.tile; kit.quad(at(m, p - down), at(n, q - down), at(n, q + thick), at(m, p + thick), s.f.out); }
      if (!detail && (look.early===100 || look.early===650) && street(s) && eave(s) && Math.abs(p-q)<.001)
        coverTiles(kit,at(m,p+thick),at(n,q+thick),s.f.out,roof.pitch,roof.tile);
      if (look.bracedEaves?.[i] || (s.first && look.gableLights && roof.form==='gable')) {
        const c0=lerp(c,d,t),c1=lerp(c,d,u);
        kit.material=roof.under ?? look.wall;
        kit.quad(at(m,p-down),at(n,q-down),at(c1,low(...c1)-down),at(c0,low(...c0)-down),DOWN);
        kit.quad(at(m,p-down),at(n,q-down),at(n,q-.105),at(m,p-.105),s.f.out);
        if (!detail && look.bracedEaves?.[i]) {
          const count=Math.max(1,Math.round(Math.hypot(n[0]-m[0],n[1]-m[1])/.145));
          const tooth=(t:number,dip:number)=>at(lerp(m,n,t),mix(p,q,t)-dip);
          for (let j=0;j<count;j++) {
            const a=tooth(j/count,.104), b=tooth((j+1)/count,.104), c=tooth((j+.5)/count,.181);
            kit.tri(a,b,c,s.f.out);
            kit.tri(a,b,c,s.f.out.clone().negate());
          }
        }
        continue;
      }
      kit.material = roof.under ?? look.wall; kit.quad(at(m, p - down), at(n, q - down), at(lerp(c, d, u), q - 0.02 + out[i] * 0.12), at(lerp(c, d, t), p - 0.02 + out[i] * 0.12), DOWN);
    }
    if (!detail && look.bracedEaves?.[i]) {
      kit.material=roof.under ?? look.wall;
      for (const t of look.bracedEaves[i]) {
        const x=(t-.5)*s.l, depth=out[i]-.07;
        const beamEnd=(d:number,offset:number)=>{
          const p=s.f.at(x,0,d);
          return p.setY(y+low(p.x,p.z)-offset);
        };
        kit.beam(beamEnd(0,.04),beamEnd(depth,.04),.079,.092,UP);
        kit.beam(beamEnd(0,.65),beamEnd(depth*.89,.08),.088,.075,UP);
        kit.beam(beamEnd(.035,.69),beamEnd(.035,.065),.106,.102,s.f.out);
      }
    }
  }
  return low;
}

// ---- a house ----

/** How far the land stands over a house's ground floor beside its walls: from place to place as it was baked (`House.land`). */
function landBy(h: House): (x: number, z: number) => number {
  if (!h.land) return () => 0;
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), ring = h.outline ?? ([[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]] as const).map(([u, v]): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v]);
  const sides = h.land.map((v) => typeof v === 'number' ? [v] : v).map((v, i, all) => [...v, all[(i + 1) % all.length][0]]);
  return (x, z) => {
    let best = Infinity, over = 0;
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), away = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (away < best) { best = away; const side = sides[i] ?? [0, 0], at = t * (side.length - 1), k = Math.min(side.length - 2, Math.floor(at)); over = mix(side[k], side[k + 1], at - k); } });
    return over;
  };
}
/** The steps before a door: how high one is at most, how deep, how deep the slab at the top; and how many go down straight into a street, if it is broad enough for them. */
const RISER = 0.2, TREAD = 0.28, SLAB = 0.34, STEPS = 9;
const straight = (room = Infinity) => Math.max(1, Math.min(STEPS, 1 + Math.floor((room - SLAB + 0.01) / TREAD)));
const isDoor = (o: Hole) => o.y0 < 0.3 || o.pane === 'taberna' || !!o.raisedEntry;
/** What is there in place of a door that nobody could come in by: a window, as the others of that floor are. */
function windowFor(o: Hole, all: readonly Hole[]): Hole {
  const w = all.find((q) => q.y0 >= 0.6 && q.y1 - q.y0 < 2 && q.pane !== 'taberna'); if (w) return { ...w, u: o.u, half: Math.min(o.half, w.half) };
  return o.pane === 'shop' ? { u: o.u, half: o.half, y0: 0.95, y1: Math.min(o.y1, 2.4), pane: 'plain', colour: o.colour } : { u: o.u, half: Math.min(o.half, 0.4), y0: 1.1, y1: 1.8, pane: o.pane === 'taberna' ? 'dark' : 'half' };
}
/** Whether an opening keeps to the part of a wall that no neighbour stands against. */
const within = (s: Side, o: Hole, by: number) => !s.free || (o.u - o.half - by > s.free[0] && o.u + o.half + by < s.free[1]);
const cornerWidth = (look: Look) => look.grand ? 0.61 : 0.34;
function windowInWall(look: Look, s: Side, o: Hole): Hole | null {
  if (!look.generatedWindows || o.own || o.through || o.curtain || o.shopfront || (isDoor(o) && !o.balcony)) return o;
  const left = Math.max(-s.l / 2, s.free?.[0] ?? -Infinity), right = Math.min(s.l / 2, s.free?.[1] ?? Infinity);
  const jamb = look.wide + (look.grand ? 0.1 : o.sill ? 0.05 : 0);
  const pier = look.corners && street(s) ? cornerWidth(look) + 0.1 : 0.32;
  const room = Math.min(o.u - left, right - o.u) - Math.max(jamb + pier, o.balcony ? 0.48 : 0.42);
  if (room >= o.half) return o;
  // Keep the floor's axes. A sliver against a party wall is left blank.
  return room >= Math.max(0.21, o.half * 0.65) ? { ...o, half: room } : null;
}
/**
 * The openings of a floor that have room in its wall: no wider than it, none through its ceiling or into the next, none where the hill covers the wall.
 * No door hangs in the air: steps go down from the one the floor was set by, and three at most from another in the front; elsewhere it is a window, or nothing at the back.
 */
/**
 * The k-th storey under the street by the door, on a wall that comes out of the hillside: true rooms, with the windows of the floors above them wherever the
 * wall is clear of the ground from the sill up, and a door where the land lies level with the floor. A house of one storey by the upper street has three by the lower.
 */
export function lowerStorey(look: Look, s: Side, k: number): Hole[] {
  const over = look.land, land = (u: number) => { if (!over) return 0; const p = s.f.at(u, 0, 0.5); return over(p.x, p.z) + 2.7 * k; };
  const clear = (o: Hole, y0: number) => within(s, o, 0.1) && [-o.half - 0.1, 0, o.half + 0.1].every((d) => land(clamp(o.u + d, -s.l / 2, s.l / 2)) < y0), all = look.holes(s.first ? { ...s, first: false } : s, 1, s.l).filter((o) => !isDoor(o) || o.balcony);
  const out = all.map((o) => windowInWall(look, s, { ...o, y0: Math.max(0.85, o.y0), y1: Math.min(2.25, o.y1), balcony: undefined, rail: undefined, apron: undefined })).filter((o): o is Hole => !!o && clear(o, o.y0 - 0.2));
  // the way in from below: in the place of the window nearest to the middle that has the land at its floor
  const by = out.filter((o) => Math.abs(land(o.u)) < 0.45).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
  if (by) out[out.indexOf(by)] = { u: by.u, half: 0.5, y0: Math.max(0, land(by.u)), y1: Math.max(2.05, land(by.u) + 1.95), pane: 'door', colour: 'shutter' };
  return out;
}
function fit(look: Look, s: Side, i: number) {
  const over = look.land, under = look.floors.slice(0, i).reduce((sum, f) => sum + f, 0), at = look.door ?? 0;
  let all=look.holes(s,i,s.l);
  // Both ends of the passage must stay open, including on rising ground.
  const walk=i===0 && look.passage;
  if (walk && s.first) {
    const portal=all.at(walk.left?0:-1);
    if (portal?.pane==='dark' && portal.recess) all=all.map(o=>o===portal?{...o,through:true}:o);
  } else if (walk && s.edge===walk.edge) {
    const sign=walk.left?1:-1, u=sign*(s.l-walk.depth-walk.pier)/2;
    all=all.filter(o=>sign*o.u+o.half+look.wide<s.l/2-walk.depth-.04);
    all.push({u,half:(walk.depth-walk.pier)/2,pane:'dark',through:true,own:true,
      y0:0,y1:Math.min(walk.head,look.floors[0]-.16-look.wide),recess:walk.width});
    all.sort((a,b)=>a.u-b.u);
  }
  if (i>0 && look.partialWindows) for (const patch of look.partialWindows) {
    if (patch.edge!==s.edge || patch.level!==i+1) continue;
    const [a,b]=patch.span, left=(a-.5)*s.l, right=(b-.5)*s.l, step=(right-left)/patch.count;
    const half=Math.min(.56,step/2-look.wide-.07);
    if (!(a>=0 && a<b && b<=1 && Number.isInteger(patch.count) && patch.count>0 && half>=.23)) continue;
    // Keep windows outside the observed interval unless their surrounds
    // collide with one of the recorded lights.
    const clear=step/2-half-2*look.wide-.06;
    all=all.filter(o=>o.u+o.half<left+clear || o.u-o.half>right-clear);
    for (let k=0;k<patch.count;k++)
      all.push({u:left+(k+.5)*step,half,y0:.85,y1:2.3,pane:'casement',frame:patch.frame,bayDetail:patch.shutterBox ? {shutterBox:patch.shutterBox} : undefined,sill:true});
    all.sort((p,q)=>p.u-q.u);
  }
  // Consecutive panes over a single stone step share one sill even on a slope.
  if (!i && over && all.some(o=>o.shopfront?.landing)) {
    const land=(o:Hole)=>{ const p=s.f.at(leafCentre(o),0,.5); return over(p.x,p.z)-under; };
    for(let start=0;start<all.length;) {
      if(!all[start].shopfront?.landing) {start++;continue;}
      let end=start+1;
      while(all[end]?.shopfront?.landing) end++;
      const top=Math.max(...all.slice(start,end).map(land));
      for(let j=start;j<end;j++) all[j]={...all[j],dropBelowStep:top-land(all[j])};
      start=end;
    }
  }
  const main = s.first && i === 0 ? all.filter((o) => isDoor(o) && o.pane !== 'stall').reduce<Hole | null>((a, b) => !a || Math.abs(b.u - at) < Math.abs(a.u - at) ? b : a, null) : null;
  let from = -s.l / 2 + 0.04; const out: Hole[] = [];
  for (let o of all) {
    if (o.curtain) {
      const last = i === look.floors.length-1, inset = o.curtain.post != null;
      const height = look.floors[i];
      const extent=o.curtain.height;
      if (extent && extent[0]>=0 && extent[1]<=1 && extent[0]<extent[1]) {
        o={...o,y0:height*extent[0],y1:height*extent[1]};
      } else o = { ...o, y0:inset && last ? height*.27 : inset && i===1 ? height*.39 : .025,
        y1:height-(inset && (last || i===look.floors.length-2) ? height*.22 : .025) };
    }
    if (o.through) {
      out.push({...o,y0:-.32,y1:Math.min(o.y1,look.floors[0]-.16-look.wide)});
      from=o.u+o.half+look.wide+.02;
      continue;
    }
    const wide = o.own ? 0 : look.wide, p = s.f.at(leafCentre(o), 0, 0.5), h = over ? over(p.x, p.z) - under : 0;
    // What a photograph shows goes before the rule for slopes below: the door stays a door. Where it is seen to go down to the pavement, its threshold does.
    // A recorded glazed opening belongs to its own pavement on either wall.
    // Keep its door leaf and the shared head even where the terrain is sloped.
    if (!i && look.onSteps && isDoor(o)) {
      // The pavement runs across two storeys. Keep the recorded heads
      // together, with the bottom of each entrance on its own landing.
      o={...o,y0:h+.045,y1:Math.max(o.y1,h+1.94),raisedEntry:true};
    } else if (i===0 && o.shopfront && isDoor(o)) {
      const threshold=h+(o.shopfront.step || o.shopfront.rampSide ? .34 : o.shopfront.landing ? .21+(o.dropBelowStep ?? 0) : .04);
      o={...o,y0:threshold,y1:o.y1+Math.max(0,h),raisedEntry:true};
    }
    // On the uphill end of a long wall even a small change of datum can
    // put a recorded bay below the cut-off for guessed shop windows.
    if (over && i===0 && o.surveyedEntry && !o.raisedEntry && h>o.y0+.45) {
      const shift=h+.04-o.y0;
      o={...o,y0:o.y0+shift,y1:o.y1+shift,raisedEntry:true};
    }
    if (look.fitEntry && over && s.first && i===0 && isDoor(o)) {
      // The second door may be half a metre uphill of the main threshold.
      const y0=h+.17;
      o={...o,y0,y1:Math.max(o.y1,y0+1.9),raisedEntry:true};
    }
    const seen = over && i === 0 && s.first && !!look.seenDoors && isDoor(o) && !o.raisedEntry && o.pane !== 'stall' && o.pane !== 'taberna';
    if (seen && look.seenDoors === 'pavement' && o.y0 - h > 0.05 && o.y0 - h < 1.6) o = { ...o, y0: h + 0.05 };
    if (over && i === 0 && isDoor(o) && o !== main && !seen && !o.shopfront && !(o.surveyedEntry && o.raisedEntry)) {
      // Shop entrances on a long return can stand higher than the main door.
      // Raise the entire opening to its own pavement, keeping lintel clearance.
      if (s.open && s.edge != null && look.sideBase?.[s.edge]?.followPavement && h>0) {
        const head = Math.min(o.y1+h,look.floors[0]-.16-wide-(o.rise ?? 0));
        if (head-h<1.90) continue;
        o = { ...o, raisedEntry:true, y0:h, y1:head };
      }
      const most = s.first && o.pane !== 'stall' ? o.climb ? 1.3 : Math.min(3, straight(look.room)) * RISER : s.open ? 0.35 : 0.6;
      if (o.y0 - h > most && !(s.first && o.raisedEntry && look.raisedBase)) {
        // A surveyed return can have several shop entrances on falling ground.
        // Match the lower pavement without converting a recorded opening into a window.
        if (o.surveyedEntry || (s.open && s.edge != null && look.sideBase?.[s.edge]?.ground)) {
          if (o.y0-h < 1.6) o = { ...o, y0: h+.05 };
        } else if (street(s)) o = windowFor(o, all);
        else continue;
      }
    }
    // (on the upper street of a slope: no balcony where one walks under it, or against it)
    if (s.open && over && i > 0 && h > -2.1 && (o.balcony || o.y0 < 0.3)) o = { ...o, balcony: undefined, rail: undefined, y0: Math.max(0.85, o.y0) };
    // Reserve the band for circular vents above the last row, even on a
    // short storey. Keep the floor count and measured eaves unchanged.
    const vents=s.first && i>0 && i===look.floors.length-1 && look.oculi &&
      !look.oculusBelowGable && look.roof.form!=='gable' && look.floors[i]>=2.74;
    // At a surveyed roof step the surround can run close to the eave.
    // Keep the existing head if the whole trim still clears the roof.
    const clearance = o.curtain ? .025 : vents ? .84 : s.uncut ? .03 : .16;
    const rise = o.rise ?? 0, y1 = Math.min(o.y1, look.floors[i] - clearance - wide - rise);
    const fitted = windowInWall(look, s, o);
    if (!fitted || !within(s, fitted, wide + (fitted.balcony ? 0.2 : 0.05))) continue;
    o = fitted;
    if (o.u - o.half - wide < from || o.u + o.half + wide > s.l / 2 - 0.04 || y1 < o.y0 + 0.3) continue;
    if (over && h > o.y0 + (o.y0 < 0.3 || o.raisedEntry ? (o === main ? 1.1 : 0.45) : -0.15)) continue;
    if (o.rail && o.balcony==='iron' && look.wrapRails && !o.flush && !look.flush) {
      for (const [level,before,after] of look.wrapRails) {
        if (level!==i+1 || !o.rail) continue;
        if (before===s.edge && o.rail[1]>s.l/2-.4) o={...o,turnRail:'end',rail:[o.rail[0],s.l/2]};
        else if (after===s.edge && o.rail[0]<-s.l/2+.4) o={...o,turnRail:'start',rail:[-s.l/2,o.rail[1]]};
      }
    }
    out.push(y1 < o.y1 ? { ...o, y1 } : o); from = o.u + o.half + wide + 0.02;
  }
  // a storey level with the upper street has a door there, in the place of the window nearest to the middle
  if (s.open && over && i > 0) {
    const level = (o: Hole) => { const p = s.f.at(o.u, 0, 0.5); return over(p.x, p.z) - under; }, by = out.filter((o) => Math.abs(level(o)) < 0.35).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
    if (by) { const y0 = Math.max(0, level(by)), y1 = Math.min(y0 + 2.05, look.floors[i] - 0.16 - look.wide); if (y1 - y0 > 1.7) out[out.indexOf(by)] = { u: by.u, half: Math.min(0.5, by.half + 0.05), y0, y1, pane: 'door', colour: 'door' }; }
  }
  return out;
}
/**
 * What one comes in by at a door of the front: a slab before it, and where the land lies lower, steps down to it. They come out no farther than the street has room
 * for them (`Look.room`): a longer flight goes down along the wall, to the side where it is the shorter. Returns how high the lowest step stands over the land, and how far out they come, m.
 */
function doorstep(s: Side, o: Hole, y: number, look: Look, all: readonly Hole[]) {
  const { f, l } = s, half = Math.max(0.6, o.half) + 0.12, top = o.y0, land = (u: number) => { const p = f.at(u, 0, 0.5); return look.land?.(p.x, p.z) ?? 0; }, low = land(o.u), drop = top - low, room = look.room ?? Infinity, most = straight(room);
  if (o.shopfront?.rampSide && drop>.04) {
    // At a split threshold the stair and ramp have the same head, with a
    // continuous central rail. Never give either its own door or storey.
    const {at,kit}=f, finish=kit.material, split=o.u, span=o.half+.025;
    const run=clamp(room,.32,1.3), right=o.shopfront.rampSide==='right';
    const a=right?split:split-span,b=right?split+span:split;
    const lo=y+low+.008,hi=y+top;
    kit.quad(at(a,hi,0),at(b,hi,0),at(b,lo,run),at(a,lo,run),UP);
    const across=at(1,0,0).sub(at(0,0,0));
    for (const i of [a,b]) kit.tri(at(i,lo,run),at(i,hi,0),at(i,lo,0),across.clone().multiplyScalar(i===a?-1:1));
    for(let i=0;i<2;i++) f.block(right?split-span:split,right?split:split+span,
      lo-.37,hi-i*drop/2,i*run/2,(i+1)*run/2);
    kit.material='limeDark';
    for(const d of [0,run]) f.block(split-.03,split+.03,(d?lo:hi)-.015,(d?lo:hi)+.91,d-.035,d+.035);
    kit.beam(at(split,hi+.9,0),at(split,lo+.9,run),.064,.068,across);
    kit.material=finish;
    return {rest:0,out:run};
  }
  f.block(o.u - o.half - 0.12, o.u + o.half + 0.12, y + Math.min(-0.7, top - (o.climb ?? 0) - 0.4), y + top, 0, clamp(room, 0.1, SLAB));
  if (o.climb) { for (let n = Math.ceil(o.climb / 0.3), k = 1, wide = Math.min(0.75, o.half); k < n; k++) f.block(o.u - wide, o.u + wide, y + top - o.climb - 0.4, y + top - o.climb * k / n, SLAB, SLAB + k * 0.27); return { rest: Math.max(0.3, drop - o.climb), out: SLAB + Math.ceil(o.climb / 0.3) * 0.27 }; }
  // (before a front that another house stands against there is nothing to go down to)
  if (drop <= 0.3 || room < 0.3) return { rest: drop, out: clamp(room, 0.1, SLAB) };
  const down = (n: number, tread = TREAD) => { for (let k = 0; k < n; k++) f.block(o.u - half, o.u + half, y + low - 0.5, y + top - k * drop / n, k ? SLAB + (k - 1) * tread : 0, SLAB + k * tread); return { rest: drop / n, out: SLAB + (n - 1) * tread }; }, need = Math.max(2, Math.ceil(drop / RISER - 0.1));
  if (need <= most) return down(need);
  // along the wall: a landing before the door, then down beside it till the land is there
  const deep = clamp(room, SLAB, 1); let best: { side: number; n: number; land: number } | null = null;
  for (const side of [-1, 1]) for (let n = 1; n < 60; n++) {
    const u = o.u + side * (half + n * TREAD); if (Math.abs(u) > l / 2 || all.some((q) => q !== o && isDoor(q) && Math.abs(q.u - (o.u + side * (half + n * TREAD / 2))) < q.half + n * TREAD / 2)) break;
    const g = land(u); if (top - g > (n + 1) * RISER) continue; if (!best || n < best.n) best = { side, n, land: g }; break;
  }
  // (a narrow house on a narrow lane: a few steep ones)
  if (!best) { const n = clamp(Math.ceil(drop / 0.3), 2, 1 + Math.max(1, Math.floor((room - SLAB) / 0.18))); return down(n, Math.max(0, Math.min(TREAD, (room - SLAB) / (n - 1)))); }
  f.block(o.u - half, o.u + half, y + Math.min(low, best.land) - 0.5, y + top, 0, deep);
  const rise = Math.max(0.05, top - best.land) / (best.n + 1); for (let k = 1; k <= best.n; k++) { const a = o.u + best.side * (half + (k - 1) * TREAD), b = o.u + best.side * (half + k * TREAD); f.block(Math.min(a, b), Math.max(a, b), y + Math.min(low, best.land) - 0.5, y + top - k * rise, 0, deep); }
  return { rest: rise, out: deep };
}
/** Walls, openings and roof of a house, or a part of one, on an outline; `y` its ground floor, `foot` the lowest ground under it. */
// A pair of wings may share one unbroken street wall and one eaves level.
// Keep the original plan, bay positions and rail ends. Change only the storey
// spacing within the taller bays. Ignore a split across a window or balcony.
function dividedReturn(look: Look, side: Side) {
  const section = side.open && side.edge != null ? look.sideBase?.[side.edge] : undefined;
  const wing = section?.tallWing;
  if (!wing || !section?.floors || !Number.isInteger(wing.floors) || wing.floors < 1 ||
      wing.floors >= look.floors.length || !(wing.split>0 && wing.split<1)) return;
  const at = (wing.split-.5)*side.l, left = wing.side === 'left';
  const height = look.floors.reduce((sum,h)=>sum+h,0)/wing.floors;
  const tall = { ...look, floors:Array<number>(wing.floors).fill(height) };
  const bands = look.floors.map((_,i)=>{
    const normal = fit(look,side,i);
    const upper = i<wing.floors ? fit(tall,side,i) : [];
    const inWing = (o:Hole) => (o.u<at) === left;
    const crosses = (o:Hole) => (o.u-o.half-look.wide<at && o.u+o.half+look.wide>at) ||
      (o.rail && o.rail[0]<at && o.rail[1]>at);
    if (normal.some(crosses) || upper.some(crosses) || (i>=wing.floors && normal.some(inWing))) return;
    const lower = normal.filter(o=>!inWing(o)), higher = upper.filter(inWing);
    return { lower,higher,height,at,left };
  });
  if (bands.some(b=>!b)) return;
  return bands.map(b=>b!);
}
function elevation(look: Look, side: Side) {
  return look.opposite && look.second?.(side) ? look.opposite(side) : { look, offset: 0 };
}
// Keep the wall's original orientation, street frontage and party status
// after cutting it. The distance along an open stretch is from the old corner.
function volumeSides(kit: MeshKit, h: House, wing: RoofPart): Side[] {
  const outer = sidesOf(kit, h.outline!, h.turn, h.joined, h.open);
  return sidesOf(kit, wing.ring, h.turn, undefined).map((s, i): Side => {
    const edge = wing.edges[i];
    if (edge < 0) return { ...s, edge, first: false, party: true, face: 'back' };
    const original = outer[edge], [x,z] = h.outline![edge], [u,v] = wing.ring[i];
    const shift = (original.l - s.l)/2 - Math.hypot(u-x,v-z);
    const free = original.free;
    const uncut = h.lidar?.openingEaves == null ? undefined : {wall:original,shift};
    return { ...original, f: s.f, l: s.l, uncut, free: free && [free[0]+shift, free[1]+shift] };
  });
}

// Keep the street door and documented storeys on the first volume only.
// Back wings can sit lower down the hill. Space their windows from the
// measured eave, without inventing another entrance or a set of balconies.
function roofParts(h:House, year:number) {
  return year===2026 ? h.lidar?.parts ?? h.front?.profile?.parts : undefined;
}
function wingBase(h: House, wing: RoofPart) {
  return wing.edges[0] === 0 ? h.floor : Math.max(h.foot, Math.min(h.floor,wing.eaves-2.7));
}
function wingLook(h: House, look: Look, wing: RoofPart): Look {
  // A shared set of storeys can run under several different pitches. Generate
  // the openings once per full wall width and keep only those on this piece.
  if (h.lidar?.openingEaves != null) {
    const floors = look.floors.slice();
    floors[floors.length-1] += wing.eaves-h.lidar.openingEaves;
    return { ...look, jetty:0, floors, holes(s,i,l) {
      if (!s.uncut) return [];
      const {wall,shift} = s.uncut;
      return look.holes(wall,i,wall.l)
        .map(o => ({...o,u:o.u+shift}))
        .filter(o => Math.abs(o.u)+o.half <= l/2);
    }};
  }
  if (wing.storeys && wing.storeys.length===look.floors.length &&
      Math.abs(wing.storeys.reduce((a,b)=>a+b,wingBase(h,wing))-wing.eaves)<.001) {
    return {...look, floors:wing.storeys, jetty:0, tileLip:undefined};
  }
  if (wing.edges[0] === 0) {
    const span = wing.windowSpan;
    if (!span) return { ...look, jetty: 0 };
    // Keep the bay count of the whole elevation, but centre the windows
    // on the portion visible before the neighbouring wall starts.
    return { ...look, jetty: 0, holes(s,i,l) {
      const row = look.holes(s,i,l);
      if (s.edge !== span.edge || s.first) return row;
      const width = span.end-span.start, offset = (span.end+span.start-l)/2;
      return row.map(o=>({...o,u:offset+o.u*width/l}));
    }};
  }
  const y = wingBase(h,wing), height = wing.eaves-y, n = clamp(Math.round(height/3.15),1,18);
  const land = look.land;
  return {
    wall: look.wall, band: look.band, wide: .08, deep: .1, roof: look.roof,
    land: land && ((x,z) => land(x,z)+h.floor-y), lower: true, floors: Array(n).fill(height/n),
    holes(s, i, l) {
      if (l < 2.8 || height/n < 2.45) return [];
      const count = Math.max(1, Math.round(l/3.7));
      return Array.from({length: count}, (_, k) => {
        const u = l*((k+.5)/count-.5);
        let sill = .91;
        // Keep inferred rear windows above a projecting ledge on this storey.
        if (wing.masonry) {
          const p = s.f.at(u,0,0), base = y+i*height/n;
          for (const block of wing.masonry) {
            if (block.bottom < base+2.13 && block.top < base+height/n-.3 && inside(block.ring,p.x,p.z))
              sill = Math.max(sill,block.top-base+.14);
          }
        }
        return {u, half:.49, y0:sill, y1:Math.min(sill+1.22,height/n-.2), pane:'plain' as const};
      });
    },
  };
}

/** Small clusters at the actual railing height. They belong to the facade,
 * so a plant on an upper storey cannot turn into a tree on the pavement. */
function balconyPlant(s: Side, holes: Hole[], x: number, floor: number, style: 'box' | 'vine' | 'sill' | 'trailing' | 'pot', detail: Detail) {
  const { f,l }=s, { kit }=f, u=(x-.5)*l;
  const rail = holes.find(o=>o.balcony && (o.rail ? u>=o.rail[0] && u<=o.rail[1] : Math.abs(u-o.u)<o.half+.27));
  const sill=style==='sill' && holes.find(o=>o.y0>.46 && Math.abs(u-o.u)<o.half);
  const trailing=style==='trailing';
  const pot=style==='pot';
  if (!rail && !sill && !trailing && !pot) return;
  const box=style!=='vine' && !trailing, depth=trailing ? .05 : pot ? (rail?.flush ? -.03 : .26) : sill ? .095 : rail?.flush ? .19 : .56;
  const y=floor+(trailing ? 0 : pot ? .39 : sill ? sill.y0+.12 : box ? .81 : .16);
  if (pot) {
    const p=f.at(u,y,depth+.12);
    const scale=rail?.flush ? .36 : 1;
    kit.material='timberDark';
    turned(kit,p.x,p.z,[[.15*scale,rail ? floor+.02 : floor-.065],[.22*scale,y-.07],[.24*scale,y-.06],[.24*scale,y]],detail ? 6 : 12);
  } else if (box) {
    kit.material='clay';
    f.block(u-.34,u+.34,y-.2,y,depth-.08,depth+.19);
    kit.material='bedEarth';
    f.panel(u-.3,u+.3,y-.025,y,depth+.195);
  }
  const tuft=(v: number, h: number, r: number, material: string) => {
    const d=depth+.12, top=f.at(v,h+1.25*r,d), low=f.at(v,h-r,d);
    const rim=[f.at(v-r,h,d),f.at(v,h+r*.17,d+r*.65),f.at(v+r,h,d),f.at(v,h-r*.18,d-r*.65)];
    kit.material=material;
    for (let k=0;k<4;k++) {
      const a=rim[k],b=rim[(k+1)%4];
      kit.tri(top,a,b,UP); kit.tri(low,b,a,DOWN);
    }
  };
  if (pot) {
    if (rail?.flush) {
      for (let k=0;k<4;k++) tuft(u,y+.07+k*.145,.135,k%2 ? 'leaf' : 'hedge');
      return;
    }
    // Upright clipped shrubs stand in tubs on the pavement, with no blossoms.
    for (let k=0;k<4;k++) {
      const cy=y+.085+.205*k;
      tuft(u,cy,.226,k%2 ? 'leaf' : 'hedge');
      if (!detail) for (const sign of [-1,1])
        tuft(u+sign*.116,cy+.024*Math.sin(k+sign),.162,k%2 ? 'hedge':'leaf');
    }
    return;
  }
  if (detail) { tuft(u,y+.17,box ? .23 : .45,'hedge'); return; }
  for (let k=0;k<7;k++) {
    const v=u+(k-3)*(box ? .09 : .13);
    const h=y+(box ? .12 : .16)+(box ? .08 : .27)*Math.sin(2.4*k);
    tuft(v,h,box ? .13 : .27,k%2 ? 'leaf' : 'hedge');
    if (box && k%3===0) tuft(v,h+.16,.066,'red');
  }
  if (!box) {
    for (let k=0;k<4;k++) tuft(u-.31+.065*Math.sin(k*2),y-.18*k,.16-.02*k,'hedge');
    for (let k=0;k<4;k++) tuft(u+.16+.095*Math.sin(k*2),y+.25+.2*k,.22-.018*k,'leaf');
  }
}

/** Openings in the occupied gable and an optional raised, curving verge.
 * The long walls below the eaves keep their own count of floors. */
function shapedGable(s: Side, top: number, roofAt: (x: number,z: number)=>number, look: Look, detail: Detail) {
  const { f, l } = s, { kit } = f, { row: slots, straight, trim } = look.shapedEnd!;
  const rise = (u: number) => { const p = f.at(u,top,0); return Math.max(0,roofAt(p.x,p.z)); };
  const peak = rise(0);
  if (s.party || (straight ? Math.max(peak,rise(-l/2),rise(l/2)) : peak) < 1 || l < 3) return;
  const crest = (u: number) => {
    if (straight) return top + rise(u);
    const t = 1 - 2*Math.abs(u)/l;
    return top + Math.max(rise(u), peak*(t + .145*Math.sin(Math.PI*t) + .038*Math.sin(3*Math.PI*t))) + .16;
  };
  // cover() already fills the triangle all the way up to a straight verge.
  const count = straight ? 0 : detail === 2 ? 12 : 40;
  for (let i=0; i<count; i++) {
    const a=l*(i/count-.5), b=l*((i+1)/count-.5), y0=crest(a), y1=crest(b);
    kit.material = look.wall;
    kit.quad(f.at(a,top,.025),f.at(b,top,.025),f.at(b,y1,.025),f.at(a,y0,.025),f.out);
    kit.quad(f.at(a,y0,-.16),f.at(b,y1,-.16),f.at(b,top,-.16),f.at(a,top,-.16),f.out.clone().negate());
    kit.material = look.roof.tile;
    kit.quad(f.at(a,y0,.07),f.at(b,y1,.07),f.at(b,y1+.12,.07),f.at(a,y0+.12,.07),f.out);
    kit.quad(f.at(a,y0+.12,-.2),f.at(b,y1+.12,-.2),f.at(b,y1,-.2),f.at(a,y0,-.2),f.out.clone().negate());
    kit.quad(f.at(a,y0+.12,.07),f.at(b,y1+.12,.07),f.at(b,y1+.12,-.2),f.at(a,y0+.12,-.2),UP);
  }
  if (detail === 2) return;
  if (trim && straight) {
    kit.material=trim;
    f.block(-l/2,l/2,top-.12,top+.035,0,.052);
    const pieces=Math.max(2,Math.ceil(l/.25));
    for (let i=0;i<pieces;i++) {
      const a=l*(i/pieces-.5), b=l*((i+1)/pieces-.5);
      const p=crest(a), q=crest(b);
      kit.quad(f.at(a,p-.16,.026),f.at(b,q-.16,.026),f.at(b,q,.026),f.at(a,p,.026),f.out);
    }
  }
  const frieze=look.shapedEnd!.frieze;
  if (frieze && straight) {
    kit.material=frieze;
    f.block(-l/2,l/2,top-.58,top-.18,.02,.128);
    kit.material=look.band;
    for (const dy of [-.61,-.16]) f.block(-l/2,l/2,top+dy-.04,top+dy+.04,0,.17);
    if (!detail) {
      const repeats=Math.round(l/.52);
      for (let k=0;k<repeats;k++) {
        const x=l*((k+.5)/repeats-.5);
        for (const sign of [-1,1]) {
          const a=f.at(x+sign*.22,top-.38,.153);
          for (const dy of [-.14,.14]) kit.beam(a,f.at(x,top-.38+dy,.153),.041,.034,f.out);
        }
      }
    }
    for(let i=0;i<8;i++) {
      const x=l*((i+.5)/8-.5), head=crest(x);
      kit.material='timber';
      kit.beam(f.at(x,head-.63,0),f.at(x,head-.16,.44),.10,.11,f.out);
      kit.material=trim ?? look.band;
      f.block(x-.05,x+.05,head-.17,head-.06,0,.49);
    }
  }
  const rails: { left: number; right: number; last: number }[] = [];
  for (let i=0; i<slots.length; i++) {
    if (slots[i] === '-') continue;
    const u = .90*l*((i+.5)/slots.length-.5), rail = slots[i] === 's' || slots[i] === 'l';
    const short=slots[i]==='n';
    const half = Math.min(short ? .36 : .51,.32*l/slots.length);
    const head = Math.min(short ? 1.53 : 2.18,Math.min(crest(u-half-.1),crest(u+half+.1))-top-(trim ? .28 : .22));
    const sill = rail ? .06 : short ? Math.max(.29, head-.66) : .8;
    if (head < sill+.55) continue;
    kit.material = look.band;
    f.panel(u-half-.09,u+half+.09,top+sill-.04,top+head+.09,.045);
    pane(f,{u,half,y0:sill,y1:head,pane:'casement'},top,.056,look,detail,!!detail);
    if (rail) {
      const prev = rails.at(-1);
      if (slots[i] === 'l' && slots[i-1] === 'l' && prev?.last === i-1) {
        prev.last = i;
        prev.right = u+half+.24;
      } else rails.push({ left:u-half-.24, right:u+half+.24, last:i });
    }
  }
  for (const {left,right} of rails) balcony(f,left,right,top+.035,.55,'iron',look.wall,look.band,detail,look.railFinish);
}

// A covered pavement leaves the upper outline and the roof in place. Shop doors,
// step tests and the visible shopfront all use the same inset ground polygon.
function galleryRing(ring: P[], look: Look): P[] {
  const columns = look.colonnade;
  if (!columns || ring.length < 4 || look.floors.length<2 || look.jetty) return ring;
  const inner = grown(ring, ring.map((_,i)=>-clamp(columns[i]?.depth ?? 0,0,3.5)));
  return inner.every(([x,z],i)=>{
    const j=(i+1)%ring.length, a=ring[i], b=ring[j], dx=b[0]-a[0], dz=b[1]-a[1];
    return (inner[j][0]-x)*dx+(inner[j][1]-z)*dz > Math.hypot(dx,dz)*(columns[i]?.count===0 ? .28 : 1.25);
  }) ? inner : ring;
}

function colonnade(kit: MeshKit, sides: Side[], inner: P[], outline: P[], look: Look, y: number, ceiling: number, detail: Detail) {
  const posts = look.colonnade!;
  for (const [i,s] of sides.entries()) {
    const row = posts[i];
    if (!row || row.depth<=0) continue;
    const j=(i+1)%outline.length, point=([x,z]:P)=>v3(x,ceiling,z);
    kit.material='concrete';
    kit.quad(point(inner[i]),point(inner[j]),point(outline[j]),point(outline[i]),DOWN);
    if (row.count===0) continue;
    const count=clamp(Math.round(row.count),1,48), r=clamp(row.radius ?? .24,.08,.42);
    // At a shared corner the next return owns the common post.
    const left=posts[(i+sides.length-1)%sides.length] ? r+.09 : s.l/(count+1);
    const right=posts[j] ? (s.l-left)/(count+.05) : s.l/(count+1);
    for(let k=0;k<count;k++) {
      const t=count===1 ? .5 : k/(count-1);
      const u=mix(-s.l/2+left,s.l/2-right,t);
      const p=s.f.at(u,0,-r-.06);
      const ground=y+Math.min(0,look.land?.(p.x,p.z) ?? 0)-.12;
      kit.material=row.finish;
      if (row.square) {
        const d=-2*r-.06;
        s.f.block(u-r,u+r,ground,ceiling,d,-.06);
        kit.quad(s.f.at(u-r,ground,d),s.f.at(u+r,ground,d),s.f.at(u+r,ceiling,d),s.f.at(u-r,ceiling,d),s.f.out.clone().negate());
      }
      else turned(kit,p.x,p.z,[[r,ground],[r,ceiling]],detail ? 6 : 12);
    }
    if (row.handrail && detail<2) {
      kit.material=row.handrail;
      const a=-s.l/2+left, b=s.l/2-right;
      for (const rise of [.36,.69,.97]) s.f.block(a,b,y+rise,y+rise+.045,.01,.065);
      for (let k=0;k<count;k++) {
        const u=mix(a,b,k/Math.max(1,count-1));
        s.f.block(u-.033,u+.033,y,y+1,-.06,.06);
      }
    }
  }
}

// Raised stucco with a dark rim, including its back and the exposed edge.
function parapetOrnament({f,l}:Side, y:number, look:Look, spec:NonNullable<Look['scrolls']>[number], detail:Detail) {
  const {kit}=f, n=detail ? 12 : 28, r=Math.min(.53,l/(2.7*(spec.count+3)));
  const fill=spec.field ?? look.wall, rear=f.out.clone().negate();
  const rosette=(x:number,base:number,rad:number)=>{
    const point=(a:number,s:number,d:number)=>f.at(x+rad*s*Math.cos(a),base+rad*s*Math.sin(a),d);
    for(let i=0;i<n;i++) {
      const a=i*2*Math.PI/n, b=(i+1)*2*Math.PI/n;
      kit.material=fill;
      kit.tri(f.at(x,base,.12),point(a,.79,.12),point(b,.79,.12),f.out);
      kit.tri(f.at(x,base,-.19),point(a,1,-.19),point(b,1,-.19),rear);
      kit.material=spec.trim;
      kit.quad(point(a,.79,.12),point(a,1,.15),point(b,1,.15),point(b,.79,.12),f.out);
      kit.quad(point(a,1,.15),point(b,1,.15),point(b,1,-.19),point(a,1,-.19),point((a+b)/2,1,0).sub(f.at(x,base,0)));
    }
  };
  kit.material=spec.trim;
  f.block(-l/2,l/2,y-.05,y+.08,-.29,.115);
  for(let i=0;i<spec.count;i++) rosette((i-(spec.count-1)/2)*r*2.23,y+r*.66,r);
  for(const sign of [-1,1]) {
    const x=sign*(l/2-r*.78), m=detail?4:9;
    for(let i=0;i<m;i++) {
      const u=i/m,v=(i+1)/m, a=x-sign*r*3*(1-u),b=x-sign*r*3*(1-v);
      const h=y+.08+r*1.35*u*u,k=y+.08+r*1.35*v*v;
      kit.material=fill;
      for(const d of [.045,-.21]) kit.quad(f.at(a,y,d),f.at(b,y,d),f.at(b,k,d),f.at(a,h,d),d>0?f.out:rear);
      kit.material=spec.trim;
      kit.quad(f.at(a,h-.09,.115),f.at(b,k-.09,.115),f.at(b,k,.115),f.at(a,h,.115),f.out);
      kit.quad(f.at(a,h,.115),f.at(b,k,.115),f.at(b,k,-.21),f.at(a,h,-.21),UP);
    }
    rosette(x,y+r*.83,r*.82);
  }
}

function raisedParapet(sides: Side[], top: number, look: Look, detail: Detail) {
  const height = look.parapetHeight;
  if (!height) return;
  for (const [i,{f,l,party,first,open}] of sides.entries()) {
    if (look.screenOnly && !first) continue;
    if (!look.roofWell && (party || (!first && !open))) continue;
    const kit=f.kit, shoulder=top+height;
    // Facade.block is open at the back. A freestanding parapet also faces the roof.
    const back=(a:number,b:number,y0:number,y1:number,d:number)=>{
      kit.quad(f.at(a,y0,d),f.at(b,y0,d),f.at(b,y1,d),f.at(a,y1,d),f.out.clone().negate());
    };
    kit.material=look.wall;
    f.block(-l/2,l/2,top-.08,shoulder,-.24,.04);
    back(-l/2,l/2,top-.08,shoulder,-.24);
    kit.material=look.band;
    f.block(-l/2,l/2,shoulder,shoulder+.08,-.28,.09);
    back(-l/2,l/2,shoulder,shoulder+.08,-.28);
    const scroll=look.scrolls?.[i];
    if (scroll) parapetOrnament(sides[i],shoulder,look,scroll,detail);
    const g=look.pediment;
    if (g?.edge!==i) continue;
    const a=(g.span[0]-.5)*l,b=(g.span[1]-.5)*l,mid=(a+b)/2;
    const peak=top+Math.max(height+1.6,look.roof.rise ?? 0), spring=shoulder+(peak-shoulder)*.45;
    kit.material=look.wall;
    f.block(a,b,top, spring,-.36,.135);
    back(a,b,top,spring,-.36);
    const tip=f.at(mid,peak,.135);
    kit.tri(f.at(a,spring,.135),tip,f.at(b,spring,.135),f.out);
    kit.tri(f.at(a,spring,-.36),f.at(mid,peak,-.36),f.at(b,spring,-.36),f.out.clone().negate());
    kit.material=look.band;
    for (const u of [a,b]) {
      kit.beam(f.at(u,spring,-.1),f.at(mid,peak,-.1),.14,.6,f.out);
      f.block(u-.13,u+.13,top,spring+.28,-.4,.22);
    }
    const n=clamp(Math.round(g.windows),1,16), unit=(b-a)/n;
    for(let k=0;k<n;k++) {
      const u=a+unit*(k+.5),w=unit*.28;
      kit.material=look.band;
      f.block(u-w-.1,u+w+.1,shoulder+.02,spring+.1,.135,.18);
      pane(f,{u,half:w,pane:'casement',y0:shoulder+.13,y1:spring, rise:.08},0,.19,look,detail,!!detail);
    }
    if (!g.eye) continue;
    const cy=mix(spring,peak,.47),r=Math.min((peak-spring)*.22,(b-a)*.06);
    for (const [radius,depth,mat] of [[r+.12,.16,look.band],[r,.18,'dark']] as const) {
      kit.material=mat;
      kit.fan(Array.from({length:20},(_,k)=>f.at(mid+radius*Math.cos(k*Math.PI/10),cy+radius*Math.sin(k*Math.PI/10),depth)),f.out);
    }
  }
}

/** Connect both street apertures with one soffit, two inner walls and the
 * back of the corner pier. The two unit vectors follow the actual footprint. */
function coveredCorner(kit: MeshKit, sides: Side[], look: Look, y: number) {
  const part=look.passage;
  if (!part) return;
  const front=sides[0], side=sides[part.edge];
  if (!side || side.party || !fit(look,front,0).some(o=>o.through) || !fit(look,side,0).some(o=>o.through)) return;
  const {left,pier,width,depth,steps}=part, sign=left ? 1 : -1;
  const origin=front.f.at(-sign*front.l/2,0,0);
  const a=front.f.at(sign*(1-front.l/2),0,0).sub(origin);
  const b=side.f.at(sign*(side.l/2-1),0,0).sub(origin);
  const at=(u:number,v:number,z:number)=>origin.clone().addScaledVector(a,u).addScaledVector(b,v).setY(z);
  const ceiling=y+Math.min(part.head,look.floors[0]-.16-look.wide);
  const base=y-.42, top=y+.02;
  const slab=(u:number,w:number,v:number,d:number,z:number,normal=UP)=>
    kit.quad(at(u,v,z),at(w,v,z),at(w,d,z),at(u,d,z),normal);
  const face=(u:number,v:number,w:number,d:number,z:number,t:number,n:typeof UP)=>
    kit.quad(at(u,v,z),at(w,d,z),at(w,d,t),at(u,v,t),n);
  kit.material='stoneOld';
  slab(0,width,0,depth,ceiling,DOWN);
  slab(0,width,0,depth,top);
  const right=side.f.out, out=front.f.out;
  face(pier,0,pier,pier,base,ceiling,right.clone().negate());
  face(0,pier,pier,pier,base,ceiling,out.clone().negate());
  face(0,depth,width,depth,base,ceiling,out);
  face(width,0,width,depth,base,ceiling,right);
  kit.material=look.band;
  const n=clamp(Math.round(steps),0,5), first=.14, last=depth-.35;
  const run=Math.min(.31,(width-pier)*.6/Math.max(1,n));
  for (let k=0;k<n;k++) {
    const start=width-(n-k)*run, level=top+.15*k;
    slab(start,start+run,first,last,level+.15);
    face(start,first,start,last,level,level+.15,right);
    face(start,first,start+run,first,top,level+.15,out);
    face(start,last,start+run,last,top,level+.15,out.clone().negate());
  }
  kit.material='glass';
  face(width-.025,first,width-.025,last,top+.15*n,ceiling-.08,right);
  kit.material='iron';
  for(const z of [first,last-.05]) face(width-.04,z,width-.04,z+.05,top+.15*n,ceiling-.08,right);
}

/** Hipped roof with photographed gabled dormers on several streets.
 * Every cheek starts inside the actual tile plane, including a skew return. */
function dormersOnSlopes(kit:MeshKit,sides:Side[],look:Look,top:number,roofAt:(x:number,z:number)=>number,detail:Detail) {
  const edgeHeight=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,-d);
    return top+Math.max(0,roofAt(p.x,p.z));
  };
  if (look.roofStack) {
    const {edge,at,inset}=look.roofStack, s=sides[edge];
    if (s && at>0 && at<1 && inset>.4) {
      const u=(at-.5)*s.l,t=edgeHeight(s.f,u,inset)+1.08;
      kit.material=look.band;
      s.f.block(u-.22,u+.22,top-.11,t,-inset-.27,-inset+.27);
      s.f.block(u-.27,u+.27,t-.18,t-.06,-inset-.31,-inset+.31);
      kit.material='slate';
      s.f.block(u-.25,u+.25,t,t+.105,-inset-.29,-inset+.29);
    }
  }
  for(const [key,locations] of Object.entries(look.roofLights ?? {})) {
    const s=sides[+key];
    if(!s || s.party) continue;
    const {f,l}=s;
    for(const a of locations) {
      if (a<=0 || a>=1) continue;
      const u=(a-.5)*l, hw=Math.min(.71,l/2-Math.abs(u)-.12);
      if(hw<.43) continue;
      const front=.49, back=2.2;
      const base=Math.max(edgeHeight(f,u-hw,front),edgeHeight(f,u+hw,front))+.02;
      const head=base+1.24, peak=head+.54*hw;
      kit.material='tileOld';
      f.block(u-hw,u+hw,top-.08,head,-back,-front);
      kit.material='ironWhite';
      f.panel(u-hw,u+hw,base,head,.02-front);
      kit.tri(f.at(u-hw,head,-front),f.at(u+hw,head,-front),f.at(u,peak,-front),f.out);
      kit.tri(f.at(u-hw,head,-back),f.at(u+hw,head,-back),f.at(u,peak,-back),f.out.clone().negate());
      for (const sign of [-1,1]) {
        const x=u+sign*(hw+.12), tip=f.at(u,peak,.17-front), lip=f.at(x,head-.04,.17-front);
        kit.material=look.roof.tile;
        const quad=[lip,tip,f.at(u,peak,-back),f.at(x,head-.04,-back)] as const;
        kit.quad(...quad,UP);
        kit.material='white';
        kit.quad(...quad,DOWN);
        kit.beam(tip,lip,.094,.084,f.out);
      }
      kit.material='glass';
      f.panel(u-hw+.145,u+hw-.145,base+.09,head-.08,.035-front);
      kit.material='ironWhite';
      f.block(u-.043,u+.043,base+.082,head-.075,.037-front,.104-front);
      if (!detail) f.block(u-hw+.04,u+hw-.04,base,base+.09,0-front,.14-front);
    }
  }
}

/** Stone cornice with one inset per observed bay. No openings in the wall. */
function panelCourse(s:Side,look:Look,top:number,detail:Detail) {
  const pattern=look.friezePanels;
  if (!pattern || detail>1) return;
  const {f,l}=s, {kit}=f, step=(l-.32)/pattern.length, low=top-1.11;
  kit.material=look.band;
  f.block(-l/2,l/2,low,top,0,.053);
  for(const t of [low,low+.125,top-.14]) f.block(-l/2,l/2,t,t+.073,.053,.147);
  for(const [i,c] of [...pattern].entries()) {
    const x=(i+.5-pattern.length/2)*step, w=step*.36;
    kit.material='roofGreen';
    if(c==='a') {
      const a=f.at(x-w,low+.265,.062);
      for(let j=0;j<12;j++) {
        const p=(n:number)=>f.at(x-w*Math.cos(n*Math.PI/12),low+.265+.52*Math.sin(n*Math.PI/12),.062);
        if(j) kit.tri(a,p(j),p(j+1),f.out);
        kit.material=look.band;
        kit.beam(p(j),p(j+1),.065,.085,f.out);
        kit.material='roofGreen';
      }
    } else if(c==='r') f.panel(x-w,x+w,low+.245,top-.208,.062);
    if(!detail) {
      kit.material=look.band;
      if (i) {
        const u=x-step/2;
        f.block(u-.1,u+.1,low+.17,top-.1,.045,.112);
        for(let k=0;k<4;k++) f.block(u-.136,u+.136,low+.22+k*.163,low+.29+k*.163,.109,.173);
      }
    }
  }
}

// A high pitch can project over a lower tiled strip. Keep the two returns
// on the party lines and continue the fitted plane all the way to its drip.
function measuredOverhang(kit:MeshKit, wing:RoofPart, side:Side, detail:Detail) {
  if (!wing.overhang || !wing.planes) return;
  const [a,b]=wing.ring, [c,d]=wing.overhang;
  const at=(p:P)=>v3(p[0],roofHeight(wing.planes!,a,p),p[1]);
  const [start,end,left,right]=[a,b,c,d].map(at);
  kit.material='tile';
  kit.quad(start,left,right,end,UP);
  if (detail===2) return;
  const [s,e,l,r]=[start,end,left,right].map(p=>p.clone().addScaledVector(DOWN,.085));
  kit.quad(left,l,r,right,side.f.out);
  const along=end.clone().sub(start).setY(0).normalize();
  kit.quad(end,right,r,e,along);
  kit.quad(start,left,l,s,along.negate());
  kit.quad(s,l,r,e,DOWN);
}

function raise(kit: MeshKit, h: House, ring: P[], y: number, foot: number, look: Look, detail: Detail, joined = h.joined, wing?: RoofPart) {
  const groundRing = wing || y!==h.floor ? ring : galleryRing(ring,look);
  const low = wing ? volumeSides(kit,h,wing) : sidesOf(kit,groundRing,h.turn,joined,h.open);
  const up = look.jetty && ring.length===4 ? grown(ring,[look.jetty,0,0,0]) : ring;
  const high = up === groundRing ? low : sidesOf(kit,up,h.turn,joined,h.open);
  let top = y; const levels = look.floors.map((f) => { const at = top; top += f; return at; }), n = levels.length, first = levels[1] ?? top, lowWall = look.low ?? look.wall, base = look.base, storeys = detail === 0 && n > 5;
  // Keep the 0.9 m margin of settle() above the uphill side of a courtyard.
  // This changes only the eaves, not the number of storeys or the door level.
  if (h.courts?.high != null) top = Math.max(top, h.courts.high + 0.9);
  // in a front of timber and plaster the windows have frames of wood
  const wood = up !== ring && look.posts === 'timber' ? { ...look, band: 'timber', wide: 0.09 } : look, of = (s: Side, i: number) => i > 0 && s.face === 'front' ? wood : look;
  const wall = (s: Side, a: number, b: number, from: number, to: number, m: string) => {
    const observed = !wing && y===h.floor && h.streetWalls?.find(v=>v.volume===0)?.walls.find(w=>w.edges.includes(s.edge!));
    if (observed) {
      if (!a) streetWall(s.f,observed,-s.l/2,s.l,foot-1,y,top,detail,look.streetGround);
      return;
    }
    const sideFinish = y === h.floor && s.open && s.edge != null ? look.sideBase?.[s.edge] : undefined;
    if (sideFinish?.wall) m = a === 0 ? sideFinish.low ?? sideFinish.wall : sideFinish.wall;
    const section = s.first ? look.wallSection : s.edge != null && (a > 0 || y!==h.floor) ? look.sideBase?.[s.edge]?.wallSection : undefined;
    if (section) s = { ...s, f: colouredWall(s.f,s.l,m,section) };
    const wallLook = (i:number) => {
      const current = of(s,i);
      if(s.first && look.tileRows?.includes(i+1)) return {...current,tiledCourse:true};
      // A return with its own pane specification carries its own frame colour.
      const frame = sideFinish?.pane && sideFinish.frame;
      return !s.first && (section || frame)
        ? { ...current, wallSection:section, frame:frame ?? current.frame } : current;
    };
    if (look.opposite && look.second?.(s)) {
      if (a !== 0) return; // the street façade is drawn in one pass, including its base
      const { offset, look: other } = elevation(look, s);
      let level = y + offset;
      kit.material = other.wall;
      if (detail > 0) s.f.panel(-s.l / 2, s.l / 2, foot - 1, top, 0);
      else if (level > foot - 1) s.f.panel(-s.l / 2, s.l / 2, foot - 1, level, 0);
      const divided = detail < 2 && sideFinish?.tallWing ? dividedReturn(other,s) : undefined;
      if (detail < 2) for (const [i, height] of other.floors.entries()) {
        const part = divided?.[i];
        const windows = part?.lower ?? fit(other,s,i);
        const paint = i ? other.wall : other.low ?? other.wall;
        const style = { ...other, candles:look.candles, tiledCourse:other.tileRows?.includes(i+1) };
        if (part) {
          const {at,left,higher,height:tall} = part;
          const base = y + offset + i*tall;
          row(s.f,s.l,level,level,level+height,windows,paint,style,detail,false,left?at:-s.l/2,left?s.l/2:at);
          if (base<top-.001) row(s.f,s.l,base,base,base+tall,higher,paint,style,detail,false,left?-s.l/2:at,left?at:s.l/2);
        } else row(s.f,s.l,level,level,level+height,windows,paint,style,detail,false);
        if (other.paired || other.vents) for (const [j,o] of windows.entries()) {
          if (other.paired?.includes(j+1)) {
            const w=Math.min(.16,o.half/4);
            kit.material=other.band;
            s.f.block(o.u-w,o.u+w,level+o.y0,level+o.y1+(o.rise ?? 0),-other.deep,.045);
          }
          if (i || detail || o.y0 < .65) continue;
          const count=other.vents?.[j] ?? 0;
          if (!Number.isInteger(count) || count<=0) continue;
          const half=Math.min(.46,.78*o.half/count);
          for (let k=0;k<count;k++) {
            const x=o.u+o.half*((2*k+1)/count-1);
            kit.material='dark';
            s.f.block(x-half,x+half,level+.12,level+.55,0,.03);
            kit.material='iron';
            for (const v of [.2,.31,.42]) s.f.block(x-half,x+half,level+v,level+v+.04,.03,.067);
          }
        }
        if ((look.pediment || other.onSteps || other.friezePanels) && look.belts && detail===0 && i < other.floors.length-1) {
          kit.material=look.belts;
          s.f.block(-s.l/2,s.l/2,level+height-.09,level+height+.05,0,.06);
        }
        level += height;
      }
      return;
    }
    const rows: [number, Hole[]][] = []; let any = false;
    if (!s.party && detail < 2) for (let i = a; i < b; i++) { const list = fit(look, s, i); any ||= list.length > 0; rows.push([i, list]); }
    // below the street on the hillside: cellars with a window or a door of their own
    if (a === 0 && look.lower && !look.second?.(s) && !s.party && detail < 2) for (let k = 1; from + 1.4 < y - k * 2.7; k++) rows.push([-k, lowerStorey(look, s, k)]);
    else if (a === 0 && s.face === 'back' && detail < 2) for (let k = 1; from + 1.4 < y - k * 2.7; k++) rows.push([-k, look.second?.(s) ? look.cellar!(s, k, s.l) : s.l > 3 ? [{ u: s.l * (dice(h.seed, 70 + k) - 0.5) * 0.5, half: 0.45, y0: 0.9, y1: 1.9, pane: 'half' }] : []]);
    const bare = a === 0 && look.below && y - from > 1.3 ? look.below : undefined; // (`from` lies 1 m under the lowest land)
    if (!any && rows.every(([, r]) => !r.length) || (detail > 0 && !rows.some(([,r])=>r.some(o=>o.through)))) {
      if (bare) { kit.material = bare; s.f.panel(-s.l / 2, s.l / 2, from, y, 0); }
      const rim = detail===2 && look.formEarly && b===n ? tileEdge : 0;
      kit.material = m; s.f.panel(-s.l / 2, s.l / 2, bare ? y : from, to+rim, 0);
    }
    else {
      let bottom = from;
      for (const [i, r] of rows.sort((p, q) => p[0] - q[0])) { const at = i < 0 ? y + i * 2.7 : levels[i], end = i < 0 ? at + 2.7 : i + 1 < n ? levels[i + 1] : top, low = i ? at : Math.max(bottom, at + Math.min(0, ...r.map((o) => o.y0))); if (low > bottom + 1e-3) { kit.material = i > 0 ? m : bare ?? m; s.f.panel(-s.l / 2, s.l / 2, bottom, low, 0); } row(s.f, s.l, at, low, end, r, i < 0 ? bare ?? m : m, wallLook(i), detail, storeys || (!street(s) && !look.second?.(s))); bottom = end; }
      if (to > bottom + 1e-3) { kit.material = m; s.f.panel(-s.l / 2, s.l / 2, bottom, to, 0); }
      return;
    }
    for (const [i, r] of rows) if (r.length) row(s.f, s.l, i < 0 ? y + i * 2.7 : levels[i], 0, 0, r, m, wallLook(i), detail, false);
  };
  if (look.doubleBase && n > 2 && high === low && !look.opposite) {
    for (const s of low) {
      wall(s, 0, 2, foot - 1, levels[2], lowWall);
      wall(s, 2, n, levels[2], top, look.wall);
    }
  } else if (look.topWall && n > 1) {
    for (const s of low) wall(s, 0, 1, foot - 1, first, lowWall);
    if (n > 2) for (const s of high) wall(s, 1, n - 1, first, levels[n - 1], look.wall);
    for (const s of high) {
      if (s.first && look.topProjection) {
        const d = clamp(look.topProjection,0,0.5), w = s.l/2, bottom = levels[n-1], p = s.f.at(0,0,d);
        kit.material = look.topWall;
        s.f.block(-w,w,bottom,bottom+0.07,0,d);
        for (const sign of [-1,1]) {
          const x = sign*w, at = s.f.at;
          kit.quad(at(x,bottom,0),at(x,bottom,d),at(x,top,d),at(x,top,0),at(sign,0,0).sub(at(0,0,0)));
        }
        wall({ ...s, f: facade(kit,p.x,p.z,s.f.out.x,s.f.out.z) }, n-1,n,bottom,top,look.topWall);
        s.f.block(-w,w,top-0.09,top,0,d+0.03);
        continue;
      }
      wall(s, n - 1, n, levels[n - 1], top, s.first ? look.topWall : look.wall);
    }
  } else if (high === low && lowWall === look.wall) for (const s of low) {
    const paint = y === h.floor && s.open && s.edge != null ? look.sideBase?.[s.edge]?.low : undefined;
    if (!paint) wall(s, 0, n, foot - 1, top, look.wall);
    else {
      wall(s, 0, 1, foot - 1, first, paint);
      if (n > 1) wall(s, 1, n, first, top, look.wall);
    }
  }
  else { for (const s of low) wall(s, 0, 1, foot - 1, first, lowWall); if (n > 1) for (const s of high) wall(s, 1, n, first, top, look.wall); }
  if (detail<2 && look.passage && y===h.floor) coveredCorner(kit,low,look,y);
  if (groundRing!==ring) colonnade(kit,high,groundRing,ring,look,y,first,detail);
  else if (high !== low && detail < 2) {
    const f = low[0].f, j = look.jetty!, half = low[0].l / 2; kit.material = 'timber'; kit.quad(f.at(-half, first, 0), f.at(half, first, 0), f.at(half, first, j), f.at(-half, first, j), DOWN);
    if (detail === 0) for (let k = 0, m = Math.max(3, Math.round(half * 2 / 0.75)); k <= m; k++) { const u = mix(-half + 0.12, half - 0.12, k / m); f.block(u - 0.08, u + 0.08, first - 0.2, first - 0.01, 0, j - 0.04); }
  }
  if (detail === 0) {
    const front = high[0], base0 = low[0];
    for (const {levels:rows,span,height,finish,depth=.065,louvres,edge=0,fins} of look.facingPanels ?? []) {
      if (span[0]<0 || span[1]>1 || span[0]>=span[1] || height[0]<0 || height[1]>1 || height[0]>=height[1]) continue;
      for (const row of rows) {
        if (!Number.isInteger(row) || row<1 || row>levels.length) continue;
        const side=(row===1 ? low : high)[edge];
        if (!side) continue;
        const {f,l}=side;
        const a=(span[0]-.5)*l,b=(span[1]-.5)*l;
        const sill=levels[row-1],head=levels[row] ?? top+(look.screenOnly ? look.parapetHeight ?? 0 : 0);
        const y0=mix(sill,head,height[0]),y1=mix(sill,head,height[1]);
        if (fins) {
          const count=clamp(Math.round(fins),1,64);
          kit.material=finish;
          for(let k=0;k<count;k++) {
            const axis=mix(a,b,(k+.5)/count), w=Math.min((b-a)/count*.1,.11);
            f.block(axis-w,axis+w,y0,y1,0,depth);
          }
          continue;
        }
        kit.material=louvres ? 'limeDark' : finish;
        f.block(a,b,y0,y1,Math.max(0,depth-.08),depth);
        if (!louvres) continue;
        const count=clamp(Math.round(louvres),1,24);
        kit.material=finish;
        for (let k=0;k<count;k++) f.block(a,b,mix(y0,y1,k/count),mix(y0,y1,(k+.52)/count),depth,depth+.065);
      }
    }
    // Graded street walls already cut their own plinth and join the pavement.
    // Procedural steps at the nominal floor can seal the downhill doorway.
    const graded=(s:Side)=>!wing && y===h.floor && h.streetWalls?.some(v=>v.volume===0 &&
      v.walls.some(w=>w.edges.includes(s.edge!) && w.rows?.some(r=>r.atGrade)));
    if (base) for (const s of low) if ((s.face !== 'back' || s.open) && !s.party && !graded(s)) {
      const height = s.edge != null ? look.sideBase?.[s.edge]?.plinthHeight : undefined;
      kit.material = (s.edge != null && look.sideBase?.[s.edge]?.plinth) || base[0];
      const streetBase=height == null ? {look,offset:0} : elevation(look,s);
      strips(s, fit(streetBase.look, s, 0).filter(isDoor), streetBase.look.wide, look.below && look.below !== base[0] ? y : foot - 1,
        y + streetBase.offset + (height == null ? base[1] : clamp(height,0,streetBase.look.floors[0])), 0.03);
    }
    // the doorstep
    // A setback starts a fresh local floor count. Its balcony doors are
    // above the pavement and must not grow masonry steps under their slabs.
    const doors = base0.first && !graded(base0) && (y<=h.floor+.001 || wing) ? fit(look,base0,0) : [];
    kit.material='stone';
    for (const o of doors) if (isDoor(o) && o.pane!=='stall') doorstep(base0,o,y,look,doors);
    if (y===h.floor && look.sideBase) for (const side of low) {
      if (!side.open || side.party || side.edge==null) continue;
      const observed=look.sideBase[side.edge];
      if (!observed?.shopfronts && !observed?.stair) continue;
      const section=elevation(look,side), row=fit(section.look,side,0);
      for (const o of row) if (isDoor(o)) {
        if (observed.stair) gardenStair(side,o,y+section.offset,section.look,observed.stair.run,detail);
        else if (o.shopfront?.step) doorstep(side,o,y+section.offset,section.look,row);
      }
    }
    // The short barred lights below an elevated entrance do not form another storey.
    const lift=y===h.floor && h.front?.from===2026 && (look.raisedBase || h.front.sillLift);
    if (lift && lift>.8 && detail===0 && h.front?.vents) {
      for (const [k,o] of doors.entries()) {
        const count=h.front.vents[k] ?? 0;
        if (isDoor(o) || count<=0) continue;
        const w=Math.min(o.half/count-.07,.60);
        if (w<.12) continue;
        for (let j=0;j<count;j++) {
          const u=o.u+o.half*((2*j+1)/count-1), f=base0.f;
          kit.material=look.band;
          f.block(u-w-.06,u+w+.06,y+.22,y+lift-.08,.035,.075);
          kit.material='dark';
          f.panel(u-w,u+w,y+.29,y+lift-.15,.08);
          kit.material='iron';
          for (let x=u-w+.14;x<u+w;x+=.19) f.block(x-.018,x+.018,y+.27,y+lift-.13,.081,.104);
        }
      }
    }
    if (look.belts) { kit.material = look.belts; for (const s of high) if (street(s) && !(look.opposite && look.second?.(s))) for (let i = 1; i < n; i++) s.f.block(-s.l / 2, s.l / 2, levels[i] - (look.grand ? 0.2 : 0.09), levels[i] + 0.05, 0, 0.05); }
    if (look.corners) { kit.material = look.corners; for (const s of low) if (street(s)) for (const k of [-1, 1]) { const w = cornerWidth(look); s.f.block(k > 0 ? s.l / 2 - w : -s.l / 2, k > 0 ? s.l / 2 : -s.l / 2 + w, foot - 1, top, 0, 0.04); } }
    if (look.seam) { kit.material = look.seam; const { f: g, l } = front; g.panel(-l / 2, -l / 2 + 0.34, foot - 1, top, 0.035); }
    if (look.cornice) {
      kit.material = look.cornice;
      for (const s of high) if (street(s)) {
        const w=s.l/2;
        if (wing?.planes && s.first && look.tileLip===0) {
          // Keep the mouldings below the sloping soffit at their outer edge.
          s.f.block(-w,w,top-.27,top-.14,0,.10);
          s.f.block(-w,w,top-.21,top-.15,0,.18);
        } else s.f.block(-w,w,top-.2,top-.02,0,.16);
      }
    }
    if (look.posts && n > 1) {
      kit.material = look.posts; const l = front.l, holes = levels.slice(1).map((_, i) => fit(look, front, i + 1));
      for (let i = 1; i < n; i++) { const a = levels[i], b = i + 1 < n ? levels[i + 1] : top; front.f.block(-l / 2, l / 2, a, a + 0.16, 0, 0.04); front.f.block(-l / 2, l / 2, b - 0.14, b, 0, 0.04); for (let k = 0, m = Math.max(2, Math.round(l / 1.1)); k <= m; k++) { const u = mix(-l / 2 + 0.09, l / 2 - 0.09, k / m); if (holes[i - 1].every((o) => Math.abs(o.u - u) > o.half + 0.1)) front.f.block(u - 0.08, u + 0.08, a + 0.16, b - 0.14, 0, 0.04); } }
    }
  }
  if (wing) {
    if (wing.planes) {
      const roofAt=coverMeasured(kit,ring,high,wing.eaves,look,wing.planes,look.tileLip!=null ? look.roof.tile : 'tile',undefined,detail,wing.panels);
      if (wing.overhang) measuredOverhang(kit,wing,high[0],detail);
      for (const {corners,finish} of wing.covers ?? []) {
        const rim=corners.map(([x,z,h])=>v3(x,h,z));
        kit.material=finish;
        if (detail===2) kit.fan(rim,UP);
        else kit.loft(rim.map(p=>p.clone().addScaledVector(DOWN,.085)),rim,[true,true]);
      }
      if (wing.masonry) {
        kit.material = look.wall;
        for (const {ring: rim, bottom, top} of wing.masonry) {
          const at = (y:number) => rim.map(([x,z]) => v3(x,y,z));
          kit.loft(at(bottom),at(top),[true,true]);
        }
      }
      if (look.shapedEnd && high[look.shapedEnd.edge])
        shapedGable(high[look.shapedEnd.edge],wing.eaves,roofAt,look,detail);
    }
    else coverSurface(kit, ring, [], wing.eaves, wing.ridge > wing.eaves, wing.ridge-wing.eaves);
    return wing.eaves;
  }
  if (h.courts) {
    coverCourts(kit, up as P[], h.courts, look, foot, levels, top, detail);
    return top;
  }
  const roofAt = cover(kit, up as P[], high, top, look, detail);
  if (look.flight && y===h.floor && !wing) addFlightVolumes(kit,look.flight,top,roofAt,detail);
  if (look.surveyedBoxes && y === h.floor && !wing) {
    const {centres,inset,back,cap} = look.surveyedBoxes;
    const {f} = high[0];
    for (const u of centres) {
      const base = Math.max(...[-.69,.69].map(dx => {
        const p = f.at(u+dx,0,-inset);
        return top+roofAt(p.x,p.z)+.05;
      }));
      if (cap-base < .52) continue;
      // Facade.block leaves its rear open, here it can stand above the tiles.
      const closeBack = (w: number, low: number, high: number) =>
        kit.quad(f.at(u-w,low,-back),f.at(u+w,low,-back),
          f.at(u+w,high,-back),f.at(u-w,high,-back),f.out.clone().negate());
      kit.material = 'oxblood';
      f.block(u-.78,u+.78,top-.05,cap-.06,-back,-inset);
      closeBack(.78,top-.05,cap-.06);
      kit.material = look.roof.tile;
      f.block(u-.84,u+.84,cap-.06,cap,-back,-inset+.08);
      closeBack(.84,cap-.06,cap);
      kit.material = 'white';
      f.panel(u-.45,u+.45,base,cap-.23,.014-inset);
      kit.material = 'glass';
      f.panel(u-.39,u+.39,base+.045,cap-.29,.028-inset);
      if (!detail) {
        kit.material = 'white';
        f.block(u-.47,u+.47,base-.035,base+.04,-inset,.13-inset);
        f.panel(u-.02,u+.02,base,cap-.24,.04-inset);
      }
    }
  }
  if (y===h.floor && !wing) {
    if (detail<2 && look.downpipes) for (const {edge,at,finish} of look.downpipes) {
      const side=high[edge];
      if (!side || side.party || at<=0 || at>=1) continue;
      const {f,l}=side, u=(at-.5)*l, p=f.at(u,0,.085), wall=f.at(u,0,0);
      const start=y+(look.land?.(p.x,p.z) ?? 0);
      const end=top+roofAt(wall.x,wall.z)-.23;
      if (end-start<1) continue;
      kit.material=finish;
      turned(kit,p.x,p.z,[[.056,start],[.056,end-.23]],detail ? 6 : 10);
      kit.beam(f.at(u,end-.24,.085),f.at(u,end,.42),.11,.11,v3(f.out.z,0,-f.out.x));
      if (!detail) for(let level=end-.5;level>start+.4;level-=2.7) {
        f.block(u-.042,u+.042,level-.029,level+.029,0,.09);
        turned(kit,p.x,p.z,[[.068,level-.035],[.068,level+.035]],10);
      }
    }
    if (look.roofLights || look.roofStack) dormersOnSlopes(kit,high,look,top,roofAt,detail);
    if (look.friezePanels) panelCourse(high[0],look,top,detail);
    if (look.opposite) for(const side of high) if (look.second?.(side)) {
      const face=look.opposite(side).look;
      if (face.friezePanels) panelCourse(side,face,top,detail);
    }
  }
  if (look.wrapRails && y===h.floor && high===low) railReturns(high,levels,look,detail);
  if (look.cornerBalconies && y === h.floor && high === low) {
    const balconies = levels.slice(1);
    if (look.setback) balconies.push(top);
    cornerBalconies(high,balconies,look,detail);
  }
  if (look.stairGlazing && detail < 2 && high === low && y === h.floor) {
    const [edge,index,highest] = look.stairGlazing;
    const s = low[edge], o = s?.open && !s.party ? fit(look,s,0)[index-1] : undefined;
    if (o && !isDoor(o) && highest >= 2 && highest <= n) {
      const { f } = s, a = o.u-o.half, b = o.u+o.half;
      const start = y+o.y0, end = levels[highest-1]+look.floors[highest-1]-.52;
      kit.material = 'glass';
      f.panel(a,b,start,end,.105);
      kit.material = 'iron';
      for (const x of [a,b]) f.block(x-.05,x+.05,start,end,.04,.16);
      for (const h of levels.slice(1,highest)) f.panel(a,b,h-.06,h+.06,.12);
    }
  }
  if (look.bracketCourses && detail<2 && y===h.floor) {
    // Mouldings and corbels are carried by the piers, clear of the openings below.
    const street=high[0], {f,l}=street;
    for (const i of look.bracketCourses) {
      if (!(i>0 && i<n)) continue;
      const at=levels[i], below=fit(look,street,i-1);
      const lintel=levels[i-1]+Math.max(0,...below.map(o=>o.y1+(o.rise??0)+look.wide));
      const height=Math.min(.55,at-lintel-.03);
      if (height<.12) continue;
      kit.material=look.belts ?? look.band;
      f.block(-l/2,l/2,at-.115,at+.025,.05,.255);
      f.block(-l/2,l/2,at-height*.66,at-.108,0,.115);
      if (detail!==0 || height<.23) continue;
      f.block(-l/2,l/2,at-height,at-height+.066,0,.16);
      const upper=fit(look,street,i);
      for (const {u,half} of upper) for (const sign of [-1,1]) {
        const x=u+sign*(half+.07);
        if (Math.abs(x)>l/2-.15) continue;
        f.block(x-.105,x+.105,at-height+.05,at-.145,.095,.21);
        f.block(x-.135,x+.135,at-.22,at-.12,.105,.29);
      }
    }
  }
  if (look.shopCanopies && detail === 0 && y === h.floor) {
    for (const [edge,first,last,finish,trim] of look.shopCanopies) {
      const side = low[edge];
      if (!side || side.party || !(side.open || side.first) || first<1 || last<first) continue;
      const holes = fit(look,side,0), a=holes[first-1], b=holes[last-1];
      if (!a || !b) continue;
      const top = Math.max(...holes.slice(first-1,last).map(o=>o.y1+(o.rise??0)));
      const head = y+Math.min(look.floors[0]-.05,top+.28);
      const left = Math.max(-side.l/2,a.u-a.half-.16), right = Math.min(side.l/2,b.u+b.half+.16);
      const { f } = side;
      kit.material = finish;
      const mid=(left+right)/2;
      for(const [u,v] of trim==='split' ? [[left,mid-.02],[mid+.02,right]] : [[left,right]]) {
        const p=f.at(u,head,.04), q=f.at(v,head,.04);
        const r=f.at(v,head-.38,.93), t=f.at(u,head-.38,.93);
        kit.quad(p,q,r,t,UP);
        kit.quad(p,q,r,t,DOWN);
        f.panel(u,v,head-.52,head-.38,.93);
      }
      // The stall can hide the threshold. Only frame the three lights
      // actually visible under the canopy. Keep the centre glazing as is.
      if (trim==='archedCentre' && a===b && a.pane==='shop' && a.half>1.2) {
        const half=a.half*.34, spring=y+a.y1-.44, base=y+a.y0;
        kit.material=finish;
        for (const sign of [-1,1]) {
          const u=a.u+sign*(half+.07);
          f.block(u-.08,u+.08,base,spring,-.05,.10);
          f.block(u-.135,u+.135,spring-.08,spring+.02,-.05,.14);
        }
        f.surround({u:a.u,half,y0:base,spring,rise:.35},.125,.09,14);
      }
    }
  }
  if (look.lampNiche && detail<2 && y===h.floor && high===low) {
    const { f,l }=low[0], [position,finish]=look.lampNiche;
    const u=(position-.5)*l, spring=y+look.floors[0]-.57;
    if (Math.abs(u)<l/2-.4 && spring>y+2.18 &&
        fit(look,low[0],0).every(o=>Math.abs(o.u-u)>o.half+look.wide+.4)) {
      const recess={u,half:.25,y0:spring-.94,spring,rise:.25};
      kit.material='stoneDark';
      f.fill(recess,.03,10);
      kit.material=finish;
      f.surround(recess,.085,.12,10);
      kit.material=look.band;
      f.block(u-.39,u+.39,recess.y0-.09,recess.y0,0,.19);
      kit.material='iron';
      f.block(u-.018,u+.018,spring-.08,spring+.22,.03,.13);
      f.block(u-.12,u+.12,spring-.11,spring-.065,.03,.21);
      f.block(u-.095,u+.095,spring-.35,spring-.11,.03,.18);
      kit.material='limeCream';
      f.panel(u-.067,u+.067,spring-.31,spring-.14,.183);
    }
  }
  if (look.tileMedallions && detail < 2 && high === low && y === h.floor) {
    const { f,l }=high[0];
    for (const [level,position] of look.tileMedallions) {
      const u=(position-.5)*l;
      if (level<2 || level>n || Math.abs(u)>l/2-.6 || fit(look,high[0],level-1).some(o=>Math.abs(o.u-u)<o.half+.7)) continue;
      const mid=levels[level-1]+look.floors[level-1]/2;
      for (const [i,r] of [.56,.47,.35,.27,.15].entries()) {
        kit.material = i%2 ? 'azulejoWhite' : 'azulejoBlue';
        const depth=.025+i*.006;
        const p=(j:number)=>f.at(u+r*Math.cos(j*Math.PI/8)*(j%2 ? .83 : 1),mid+r*Math.sin(j*Math.PI/8)*(j%2 ? .83 : 1),depth);
        for (let j=0;j<16;j++) kit.tri(f.at(u,mid,depth),p(j),p(j+1),f.out);
      }
    }
  }
  if (look.stairScreen && detail < 2 && !low[0].party && n > 1 && high === low) {
    const bay = fit(look, low[0], 0)[look.stairScreen-1];
    if (bay && !bay.balcony && bay.pane === 'shop') {
      const { f } = low[0], a = bay.u - bay.half, b = bay.u + bay.half;
      const bottom = y + .09, head = top - .33;
      kit.material = 'glass';
      f.panel(a,b,bottom,head,.105);
      kit.material = 'ironWhite';
      for (const x of [a,b]) f.block(x-.04,x+.04,bottom,head,.08,.19);
      const count = Math.ceil((head-bottom)/(detail ? .42 : .2));
      for (let i=0;i<=count;i++) {
        const z = mix(bottom,head,i/count);
        if (detail) f.panel(a,b,z-.03,z+.03,.17);
        else f.block(a,b,z-.025,z+.025,.11,.21);
      }
    }
  }
  if (look.balconyPlants && detail < 2) for (const [level,x,style,edge=0] of look.balconyPlants) {
    const side=high[edge];
    if (!side || side.party || level<(style==='sill'||style==='pot'||style==='trailing'?1:2) || !Number.isInteger(level) || !(x>0 && x<1)) continue;
    const {look:face,offset}=elevation(look,side);
    if (level>face.floors.length) continue;
    const at=y+offset+face.floors.slice(0,style==='trailing'?level:level-1).reduce((a,b)=>a+b,0);
    const pavement=style==='pot' && level===1 ? side.f.at((x-.5)*side.l,0,.38) : undefined;
    const rise=pavement ? face.land?.(pavement.x,pavement.z) ?? 0 : 0;
    balconyPlant(side,fit(face,side,level-1),x,at+rise,style,detail);
  }
  if (look.shapedEnd && high[look.shapedEnd.edge]) shapedGable(high[look.shapedEnd.edge],top,roofAt,look,detail);
  if (look.ceramicCrest && detail<2 && look.ceramicCrest<=n) {
    const i=look.ceramicCrest-1;
    ceramicCrest(high[0],fit(look,high[0],i),levels[i],detail);
  }
  if (look.parapetTeeth && detail<2) {
    const {f,l}=high[0], step=(l-.2)/look.parapetTeeth;
    kit.material=look.band;
    f.block(-l/2,l/2,top-.12,top+.131,-.065,.28);
    for(let i=0;i<look.parapetTeeth;i++) {
      const x=step*(i+.5-look.parapetTeeth/2);
      f.block(x-.183*step,x+.183*step,top+.13,top+.387,-.075,.193);
    }
  }
  if (look.archedAttic && detail<2 && look.floors[n-1]>=3.85) {
    for(const [edge,count] of Object.entries(look.archedAttic)){
      const side=high[Number(edge)];
      if(!side || side.party || count<1) continue;
      const {f,l}=side, step=(l-.4)/count, half=Math.min(.441,step/2-.182);
      if(half<.2) continue;
      const ledge=top-1.55, rise=half*.85, spring=top-.29-rise;
      kit.material=look.band;
      f.block(-l/2,l/2,ledge-.09,ledge+.04,0,.24);
      f.block(-l/2,l/2,top-.131,top+.01,0,.162);
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*step;
        kit.material=look.band;
        f.panel(u-half-.117,u+half+.117,ledge+.078,spring,.039);
        rim(f,{u,half:half+.064,spring,rise:rise+.046},14,.112,.099);
        pane(f,{u,half,y0:ledge+.131,y1:spring,rise,pane:'casement',grid:[2,2]},0,.056,look,detail,!!detail);
      }
    }
  }
  if (look.atticBays && look.atticBays > 0 && detail < 2 && look.floors[n-1] >= 3.85) {
    // The opening band is part of the top wall. Its lower lip projects beyond the sash below.
    const { f,l }=high[0], eave=top-1.55, step=(l-.4)/look.atticBays;
    const half=Math.min(.99,step/2-.17);
    if (half>.22) for (let i=0;i<look.atticBays;i++) {
      const u=(i+.5-look.atticBays/2)*step;
      kit.material=look.band;
      f.panel(u-half-.09,u+half+.09,eave+.15,top-.26,.045);
      pane(f,{u,half,y0:.24,y1:1.2,pane:'casement'},eave,.056,look,detail,!!detail);
    }
    kit.material=look.band;
    f.block(-l/2,l/2,eave-.19,eave-.03,0,.24);
    kit.material=look.roof.under ?? look.band;
    f.block(-l/2,l/2,eave-.035,eave+.04,0,.67);
    kit.material=look.roof.tile;
    f.block(-l/2,l/2,eave+.04,eave+.112,0,.71);
  }
  if (look.eavesGallery && detail < 2 && look.floors[n-1] > 4.65) {
    const { f,l }=high[0], half=l/2-.16, deck=top-2.26;
    kit.material = 'dark';
    f.panel(-half,half,deck,top-.12,.022);
    for(const [a,b] of look.galleryWindows ?? []) {
      if (!(a>=0 && a<b && b<=1)) continue;
      const left=mix(-half,half,a), right=mix(-half,half,b);
      kit.material=look.wall;
      f.panel(left,right,deck,top-.12,.026);
      pane(f,{u:(left+right)/2,half:(right-left)*.34,y0:.58,y1:1.88,pane:'casement',grid:[4,2]},deck,.034,look,detail,!!detail);
    }
    balcony(f,-half,half,deck,.58,'iron',look.wall,look.band,detail,look.railFinish);
    kit.material = look.roof.under ?? look.band;
    f.block(-half-.1,half+.1,top-.18,top-.06,0,.79);
    kit.material = look.roof.tile;
    f.block(-half-.13,half+.13,top-.065,top+.025,0,.82);
    kit.material = look.railFinish ?? 'iron';
    for (const x of [-half+.05,0,half-.05]) f.block(x-.035,x+.035,deck,top-.18,.44,.51);
  }
  if (h.front?.crownedDormers && !look.setback && detail < 2) {
    for (const s of high) if (street(s) && !s.party)
      for (const o of fit(look,s,n-1)) if (o.canopy && o.balcony) atticWindow(s.f,o.u,top,o.canopy,look,detail);
  }
  if ((look.oculi || look.stairOculi || look.entryLights || look.roundLights) && detail < 2) {
    const count = look.stairOculi ? n - 1 : look.oculi ?? 0;
    const lights: NonNullable<Look['roundLights']> = [...(look.entryLights ?? []).map(x => [1,x] as const), ...(look.roundLights ?? [])];
    for (let k = 0; k < count + lights.length; k++) {
      const lamp = lights[k-count], floor = lamp ? lamp[0]-1 : look.stairOculi ? k+1 : undefined;
      if (floor != null && (!Number.isInteger(floor) || floor < 0 || floor >= n)) continue;
      const side = (floor === 0 ? low : high)[lamp?.[2] ?? 0];
      if (!side || side.party) continue;
      const { f, l } = side;
      const below = floor==null && side.first && !look.oculusBelowGable && look.roof.form!=='gable'
        ? fit(look,side,n-1) : [];
      const u = lamp ? (lamp[1]-0.5)*l : look.stairOculi ? 0 : below.length===count ? below[k].u : ((k + 0.5)/count - 0.5) * (l - 2);
      const position = lamp?.[3];
      const ordinate = floor != null && position != null ? position * look.floors[floor] : undefined;
      // A transom light may sit directly over the lintel of the same doorway.
      if (floor != null && (Math.abs(u) > l/2-.44 ||
          (ordinate != null && (!Number.isFinite(ordinate) || ordinate < .45 || ordinate > look.floors[floor]-.45)) ||
          fit(look,side,floor).some(o => Math.abs(o.u-u) - o.half < .51 &&
            (ordinate == null || (ordinate < o.y1 + (o.rise ?? 0) + .52 && ordinate > o.y0-.52))))) continue;
      const p = f.at(u, top, 0), height = roofAt(p.x, p.z);
      const gable = floor == null && look.roof.form === 'gable' && height > 1;
      const segments = h.front?.oculusSides ?? 24;
      const frieze = floor == null && look.oculusBelowGable && look.roof.form === 'gable' && look.floors[n-1] >= 5.2;
      const r = frieze ? Math.min(1.05, l/(count*3.1)) : gable ? Math.min(height * 0.19, segments === 4 ? 0.52 : 0.74) : below.length && look.floors[n-1]<3.2 ? .196 : .255;
      // On a low attic wall keep the round vent clear of the top window trim.
      const lintel = floor == null && !gable ? Math.max(0, ...fit(look,side,n-1)
        .filter(o => Math.abs(o.u-u) <= o.half + look.wide + r + .13)
        .map(o => o.y1 + (o.rise ?? 0) + look.wide)) : 0;
      const lift = lintel ? clamp(levels[n-1] + lintel + r + .16 - (top-.65), 0, .21) : 0;
      const mid = frieze ? top-1.54 : floor == null ? top + (gable ? height*0.47 : -.65+lift) : levels[floor] + (ordinate ?? look.floors[floor]*(floor ? 0.55 : 0.64));
      const point = (i: number, size: number, depth: number) => {
        const angle = (2 * i + (segments === 6 || (segments === 4 && h.front?.diamondLight && look.oculi) ? 0 : 1)) * Math.PI / segments;
        return f.at(u + size*Math.cos(angle), mid + size*Math.sin(angle), depth);
      };
      for (let i=0; i<segments; i++) {
        kit.material = 'glass';
        kit.tri(f.at(u,mid,0.024), point(i,r,0.024), point(i+1,r,0.024), f.out);
        kit.material = look.band;
        kit.quad(point(i,r,0.024),point(i+1,r,0.024),point(i+1,r,0.14),point(i,r,0.14));
        kit.quad(point(i,r,0.14),point(i+1,r,0.14),point(i+1,r+0.13,0.14),point(i,r+0.13,0.14),f.out);
      }
      if (frieze && detail === 0 && segments === 6) {
        kit.material=look.frame ?? 'white';
        for (const x of [-.36,0,.36]) f.block(u+x*r-.025,u+x*r+.025,mid-.86*r,mid+.86*r,.025,.065);
        for (const y of [-.47,0,.47]) {
          const w=(1-Math.abs(y)/Math.sqrt(3))*r;
          f.block(u-w,u+w,mid+y*r-.025,mid+y*r+.025,.025,.065);
        }
      }
    }
  }
  if (look.roofBalustrade && detail < 2) {
    const { f, l } = high[0];
    balustrade(f, -l/2, l/2, top, true, look.band);
    for (const u of [-l/2+0.19,l/2-0.19]) f.block(u-0.19,u+0.19,top,top+1.12,-0.26,0.12);
  }
  if (look.terrace && detail < 2) {
    for (const s of high) if (s.first || s.open) {
      kit.material = 'stoneOld';
      s.f.block(-s.l / 2, s.l / 2, top - 0.16, top + 0.16, -0.22, 0.06);
      balcony(s.f, -s.l / 2, s.l / 2, top + 0.16, 0.09, 'iron', look.wall, 'stone', detail);
    }
  }
  if (look.piers && detail < 2) {
    const { f, l } = high[0];
    kit.material = look.band;
    const divisions=look.piers;
    const positions=typeof divisions==='number' ? Array.from({length:divisions-1},(_,k)=>(k+1)/divisions) : divisions;
    for (const fraction of positions) {
      const u = (fraction - 0.5) * l;
      f.block(u - 0.13, u + 0.13, first, top, 0, 0.16);
    }
  }
  if (look.front && detail < 2) look.front(high[0].f, levels, top, detail);
  if (look.stair && n > 1 && detail < 2) outerStair(low[0].f, look.stair, y, first, foot, detail);
  if (look.glassBay && detail<2 && !wing) {
    const {edge,axis,projection}=look.glassBay, side=high[edge];
    if (side && look.second?.(side) && look.opposite) {
      const {offset,look:other}=elevation(look,side);
      const entry=fit(other,side,0)[axis-1], last=other.floors.length-1;
      const window=last>0 && fit(other,side,last)[axis-1];
      if (entry?.pane==='shop' && window && Math.abs(entry.u-window.u)<entry.half) {
        const f=side.f, u=entry.u, depth=clamp(projection,.12,1);
        const a=u-entry.half-.09,b=u+entry.half+.09;
        const start=y+offset+entry.y0, end=top-other.floors[last]+window.y1+.09;
        kit.material='glass';
        f.block(a,b,start,end,0,depth);
        kit.material=other.frame ?? 'iron';
        for(const x of [a,mix(a,b,1/3),mix(a,b,2/3),b]) f.block(x-.05,x+.05,start,end,depth-.02,depth+.045);
        let at=start;
        for(const height of other.floors) {
          if (at<end) f.block(a-.06,b+.06,at,at+.08,0,depth+.06);
          if (at+.5*height<end) f.block(a,b,at+.5*height,at+.5*height+.05,0,depth+.03);
          at+=height;
        }
        f.block(a-.06,b+.06,end,end+.09,0,depth+.06);
      }
    }
  }
  if (look.parapetHeight && !wing) raisedParapet(high,top,look,detail);
  if (look.raisedCoping && !wing) {
    const [a,b,height]=look.raisedCoping, {f,l}=high[0];
    if (a>=0 && a<b && b<=1 && height>.16) {
      const left=(a-.5)*l,right=(b-.5)*l;
      kit.material=look.wall;
      f.block(left,right,top-.05,top+height,-.31,.08);
      kit.quad(f.at(left,top,-.31),f.at(right,top,-.31),f.at(right,top+height,-.31),f.at(left,top+height,-.31),f.out.clone().negate());
      kit.material=look.band;
      f.block(left-.05,right+.05,top+height-.14,top+height,-.34,.19);
    }
  }
  if (look.roofRail && detail < 2 && high[look.roofRail.edge]) {
    const {l,f}=high[look.roofRail.edge], [a,b]=look.roofRail.span;
    const left=l*(a-.5),right=l*(b-.5),n=Math.max(1,Math.round((right-left)/1.9));
    kit.material='iron';
    f.block(left,right,top+.98,top+1.04,-.26,-.19);
    for (let k=0;k<n;k++) {
      const x=mix(left,right,k/n),z=mix(left,right,(k+1)/n);
      f.block(x-.027,x+.027,top,top+1,-.26,-.19);
      kit.beam(f.at(x,top+.04,-.22),f.at(z,top+1,-.22),.042,.042,f.out);
    }
    f.block(right-.027,right+.027,top,top+1,-.26,-.19);
  }
  if (look.parapet && !look.screenOnly && detail < 2) for (const s of high) if (look.parapet === 'front' ? s.first : street(s)) {
    const projection = look.parapet === 'front' ? look.roof.over + .02 : .015;
    kit.material = look.wall;
    s.f.block(-s.l / 2, s.l / 2, top - .05, top + .8, -.24, projection);
    kit.material = 'stone';
    s.f.block(-s.l / 2, s.l / 2, top + .8, top + .9, -.28, projection + .045);
  }
  // from afar a tall house is no bare box: a dark strip a storey on its two longest sides, two triangles each
  if (detail === 2 && n >= STRIPED) for (const s of high.filter((s) => !s.party && s.l > 6).sort((p, q) => q.l - p.l).slice(0, 2)) {
    const a = Math.max(-s.l / 2, s.free?.[0] ?? -Infinity), b = Math.min(s.l / 2, s.free?.[1] ?? Infinity);
    const edge = Math.max(0.5, (b - a) * 0.1);
    if (b - a < 2 * edge + 0.6) continue;
    kit.material = 'glass';
    for (let i = 0; i < n; i++) s.f.panel(a + edge, b - edge, levels[i] + 0.95, levels[i] + 2.05, 0.1);
  }
  if (detail === 2) return top;
  const f = high[0].f, deep = Math.max(...ring.map((p) => -((p[0] - f.at(0, 0, 0).x) * f.out.x + (p[1] - f.at(0, 0, 0).z) * f.out.z)));
  for (let k = 0; !look.roofStack && k < (look.chimneys ?? 0); k++) {
    const u = (dice(h.seed, 40 + k) < 0.5 ? -1 : 1) * Math.max(0, high[0].l / 2 - 0.55), v = deep * mix(0.35, 0.8, dice(h.seed, 42 + k)), p = f.at(u, 0, -v);
    if (!inside(up, p.x, p.z)) continue;
    const t = top + roofAt(p.x, p.z), hw = look.stack ? mix(0.6, 0.75, dice(h.seed, 44 + k)) : mix(0.35, 0.6, dice(h.seed, 44 + k)), up2 = mix(0.8, 1.5, dice(h.seed, 46 + k));
    const box = (g: number, a: number, b: number) => { const q = [[-hw - g, -0.3 - g], [hw + g, -0.3 - g], [hw + g, 0.3 + g], [-hw - g, 0.3 + g]].map(([a1, b1]) => f.at(a1 + u - Math.sign(u) * Math.max(0, hw - 0.5), 0, b1 - v)); kit.loft(q.map((c) => c.clone().setY(a)), q.map((c) => c.clone().setY(b)), [false, true]); };
    kit.material = look.wall; box(0, t - 0.6, t + up2); if (detail === 0) {
      kit.material = 'dark'; if (!look.stack) box(0.005, t + up2 - 0.24, t + up2 - 0.08);
      else for (const s of [1, -1]) for (let j = -2; j <= 2; j++) { const c = u - Math.sign(u) * Math.max(0, hw - 0.5) + j * hw * 0.36, d = s * 0.306 - v; kit.quad(f.at(c - 0.06, t + up2 - 0.3, d), f.at(c + 0.06, t + up2 - 0.3, d), f.at(c + 0.06, t + up2 - 0.16, d), f.at(c - 0.06, t + up2 - 0.16, d), f.out.clone().multiplyScalar(s)); }
      kit.material = look.roof.tile; box(0.1, t + up2, t + up2 + 0.1);
    }
  }
  // Corner plots can have a hip on the return while keeping dormers on the street slope.
  if (!look.roofLights && (look.boxDormers || look.dormerSpan) && (look.roof.form === 'eaves' || look.roof.form === 'hip') && deep > 4) {
    const row = fit(look,high[0],n-1), length=high[0].l;
    const lights = (look.boxDormers ?? []).flatMap(index=>{
      const window=row[index-1];
      if (!window) return [];
      const {u}=window;
      return [{u,half:Math.min(.82,length/2-Math.abs(u)-.18,
        ...row.filter(o=>o!==window).map(o=>Math.abs(o.u-u)/2-.12))}];
    });
    if (look.dormerSpan) {
      const [a,b]=look.dormerSpan;
      if (a>=0 && a<b && b<=1) lights.push({u:(a+b-1)*length/2, half:(b-a)*length/2});
    }
    for (const {u,half} of lights) {
      if (half < 0.4) continue;
      const front = 0.48, base = top + front*look.roof.pitch;
      const back = Math.min(deep/2, front + 1.36/Math.max(0.15,look.roof.pitch));
      const cap = top + back*look.roof.pitch + 0.08;
      if (cap - base < 0.6) continue;
      kit.material = look.dormerFinish ?? look.roof.tile;
      f.block(u-half,u+half,top,cap,-back,-front);
      if (look.dormerSpan && h.front?.pairedDormerLights && half>.83) {
        const w=Math.min((half-.32)*.72,1.52);
        for (const left of [u-half+.15,u+half-.15-w]) {
          const right=left+w, mid=left+w/2;
          kit.material=look.frame ?? 'white';
          f.panel(left,right,base+.09,cap-.12,.015-front);
          kit.material='glass';
          f.panel(left+.07,right-.07,base+.16,cap-.19,.03-front);
          kit.material=look.frame ?? 'white';
          f.panel(mid-.033,mid+.033,base+.16,cap-.19,.039-front);
          f.panel(left+.07,right-.07,cap-.5,cap-.45,.039-front);
        }
        kit.material=look.roof.tile;
        f.block(u-half-.08,u+half+.08,cap-.04,cap+.07,-back,-front+.18);
        continue;
      }
      kit.material = 'white';
      f.panel(u-half+0.12,u+half-0.12,base+0.1,cap-0.14,0.015-front);
      kit.material = 'glass';
      f.panel(u-half+0.2,u+half-0.2,base+0.17,cap-0.21,0.03-front);
      if (look.dormerSpan && !h.front?.pitchedDormers) {
        kit.material=look.roof.tile;
        f.block(u-half-.08,u+half+.08,cap-.04,cap+.07,-back,-front+.18);
        kit.material=look.frame ?? 'white';
        f.panel(u-.027,u+.027,base+.17,cap-.21,.045-front);
      }
      if (h.front?.pitchedDormers) {
        const peak = cap+half*.58, lip = front-.13;
        const tip = f.at(u,peak,-lip);
        kit.material = look.dormerFinish ?? look.wall;
        kit.tri(f.at(u-half,cap,-front),f.at(u+half,cap,-front),f.at(u,peak,-front),f.out);
        kit.tri(f.at(u-half,cap,-back),f.at(u+half,cap,-back),f.at(u,peak,-back),f.out.clone().negate());
        for (const sign of [-1,1]) {
          const x = u+sign*(half+.08);
          const edge = f.at(x,cap-.045,-lip);
          kit.material = look.roof.tile;
          kit.quad(edge,tip,f.at(u,peak,-back),f.at(x,cap-.045,-back),UP);
          kit.material = 'white';
          kit.beam(tip,edge,.09,.08,f.out);
        }
        f.panel(u-.032,u+.032,base+.17,cap-.21,.045-front);
        f.panel(u-half+.2,u+half-.2,cap-.52,cap-.46,.045-front);
      }
    }
  } else if (!look.roofLights && look.dormer && look.roof.form !== 'gable' && look.roof.form !== 'flat' && deep > 7.5) {
    const u = (dice(h.seed, 50) - 0.5) * Math.max(0, high[0].l - 3.4), d0 = 0.9, t = look.roof.pitch, hw = 0.75, y0 = top + d0 * t, y1 = Math.min(y0 + 1.25, top + (deep / 2 - 0.4) * t - 0.1), back = d0 + (y1 - y0 + 0.1) / t, tail = top + back * t + 0.1, nose = y1 - 0.25 * (tail - y1) / (back - d0);
    kit.material = look.wall; f.panel(u - hw, u + hw, y0, y1, -d0);
    for (const s of [-1, 1]) kit.tri(f.at(u + s * hw, y0, -d0), f.at(u + s * hw, y1, -d0), f.at(u + s * hw, tail, -back), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    kit.material = 'glass'; f.panel(u - 0.45, u + 0.45, y0 + 0.2, y1 - 0.12, -d0 + 0.05); if (detail === 0) { kit.material = 'white'; f.panel(u - 0.03, u + 0.03, y0 + 0.2, y1 - 0.12, -d0 + 0.07); }
    kit.material = look.roof.tile; const e = [f.at(u - hw - 0.15, nose, -d0 + 0.25), f.at(u + hw + 0.15, nose, -d0 + 0.25), f.at(u + hw + 0.15, tail, -back), f.at(u - hw - 0.15, tail, -back)] as const; kit.quad(...e, UP); if (detail === 0) kit.quad(...e, DOWN);
  }
  return top;
}
const inside = (r: readonly P[], x: number, z: number) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; };
/** A stair of stone along the front of a farmhouse, up to the door of its first floor; on some a small tiled roof on posts over the landing. */
function outerStair(f: Facade, { u, side, porch }: NonNullable<Look['stair']>, y: number, up: number, foot: number, detail: Detail) {
  const { kit, at } = f, n = Math.max(3, Math.round((up - y) / 0.2)), rise = (up - y) / n, step = detail === 0 ? 1 : 4, half = 0.65, deep = 1.15, X = (a: number) => u + side * a, block = (a: number, b: number, top: number) => f.block(Math.min(X(a), X(b)), Math.max(X(a), X(b)), foot - 0.6, top, 0, deep);
  kit.material = 'rough'; block(-half, half, up);
  for (let i = 1; i < n; i += step) block(half + (i - 1) * STAIR, half + Math.min(n - 1, i - 1 + step) * STAIR, up - i * rise);
  if (!porch) return;
  const e = half + 0.2, a = up + 2.5, b = up + 2.15, d = deep + 0.25, q = [at(X(-e), a, 0), at(X(e), a, 0), at(X(e), b, d), at(X(-e), b, d)] as const;
  kit.material = 'tileOld'; kit.quad(...q, UP); kit.material = 'timber'; kit.quad(...q.map((p) => p.clone().setY(p.y - 0.06)) as [V3, V3, V3, V3], DOWN); f.panel(u - e, u + e, b - 0.12, b, d);
  for (const s of [-1, 1]) f.block(X(s * (half - 0.08)) - 0.07, X(s * (half - 0.08)) + 0.07, up, b, deep - 0.18, deep - 0.04);
}
const STAIR = 0.27;
/** A band along the foot of a wall that leaves out the doors. */
function strips(s: Side, doors: Hole[], wide: number, y0: number, y1: number, d: number) {
  let from = -s.l / 2;
  for (const o of [...doors, null]) { const to = o ? o.u - o.half - wide : s.l / 2; if (to > from + 0.02) s.f.block(from, to, y0, y1, 0, d); if (o) from = o.u + o.half + wide; }
}

// ---- how the houses of each time look ----

const pick = (list: readonly string[], seed: number) => list[seed % list.length];
/** Openings side by side in every bay but some; `t(k)`: what in bay k, or nothing. */
const across = (l: number, n: number, t: (k: number, u: number) => Hole | null) => Array.from({ length: n }, (_, k) => t(k, bayAt(l, n, k))).filter((o): o is Hole => !!o);
const heights = (n: number, first: number, up: number, less: number) => Array.from({ length: n }, (_, i) => i === 0 ? first : Math.max(2.45, up - (i - 1) * less));

function roman(h: House, ground?: Ground): Look {
  const r = (n: number) => dice(h.seed, n), shop = h.kind !== 'domus' && h.kind !== 'farm', stucco = pick(['white', 'plaster', 'white', 'wall', 'plaster', 'white', 'white', 'plaster', 'wall', 'yellow'], h.seed), front = bays(h, 'roman', h.w);
  /** A shop's floor follows the street up the hill: over the highest land in it and before it, or the hill would lie in it, on its wares. */
  const floorAt = (s: Side, u: number, half: number) => { let up = 0; if (ground) for (const a of [-1, -0.5, 0, 0.5, 1]) for (const d of [-SHOP_DEEP, -SHOP_DEEP / 2, 0, 0.4]) { const p = s.f.at(u + a * half, 0, d); up = Math.max(up, ground(p.x, p.z) - h.floor + 0.07); } return up; };
  const climbTo = (s: Side, u: number, y0: number) => { if (!ground) return 0; const p = s.f.at(u, 0, 0.7), up = h.floor + y0 - ground(p.x, p.z); return up > 0.4 ? Math.min(1.2, up) : 0; };
  const stall = (s: Side, l: number, n: number, k: number, u: number): Hole | null => { const half = Math.min(1.15, (l - 0.5) / n / 2 - 0.35), y0 = floorAt(s, u, half), t = trade(k); return y0 > 1.2 ? null : { u, half, y0, y1: y0 + 2.45, pane: 'taberna', trade: y0 > 0.75 ? 'shut' : t, seed: h.seed + k * 7919, climb: climbTo(s, u, y0) }; };
  // (one shop in three is shut; an eating house, by the baths, never is: scripts/town/plots.mjs says which those are)
  const trade = (k: number): Trade => h.kind === 'popina' ? (k > front.door ? k - 1 : k) % 2 ? 'oven' : 'food' : r(40 + k) < 0.33 ? 'shut' : r(50 + k) < 0.5 ? 'wine' : r(50 + k) < 0.9 ? 'store' : 'mill';
  return {
    wall: stucco, base: r(4) < 0.45 ? ['red', 1.05] : ['rubbleGrey', 0.5], below: 'rubbleGrey', band: 'stoneOld', wide: 0, deep: 0.3, floors: heights(h.floors, h.kind === 'domus' ? 3.7 : 3.4, 2.7, 0.1),
    roof: { form: h.w > h.d * 0.9 || r(5) < 0.55 ? 'eaves' : 'gable', tile: pick(['tile', 'tileOld', 'tilePale', 'tile', 'tileOld', 'tile', 'tilePale', 'tile', 'tileOld', 'tile'], h.seed >> 4), pitch: mix(0.32, 0.42, r(6)), over: 0.45, under: 'timber' },
    holes(s, i, l) {
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(7) - 0.5) * 0.4, half: 0.45, y0: 0, y1: 2, pane: 'door' }] : across(l, Math.max(1, Math.round(l / 4)), (_, u) => ({ u, half: 0.35, y0: 1.2, y1: 1.9, pane: 'dark' }));
      if (s.face !== 'front') return l > 4 && r(8 + i) < 0.6 ? [{ u: l * (r(10 + i) - 0.5) * 0.5, half: 0.28, y0: 1.9, y1: 2.5, pane: 'dark' }] : [];
      const { n, door } = s.first ? front : bays(h, 'roman', l);
      if (i > 0) return across(l, n, (k, u) => r(20 + k + i * 7) < 0.75 ? { u, half: 0.38, y0: 1, y1: 1.95, pane: r(30 + k) < 0.5 ? 'shutter' : 'dark', colour: 'timber' } : null);
      return across(l, n, (k, u) => k === door && (!shop || n > 1) ? { u, half: h.kind === 'domus' ? 0.75 : 0.5, y0: 0, y1: h.kind === 'domus' ? 2.6 : 2.15, pane: 'door', blind: true } : shop ? stall(s, l, n, k, u) : r(20 + k) < 0.4 ? { u, half: 0.3, y0: 2, y1: 2.6, pane: 'dark' } : null);
    },
  };
}
// A possible 7th-century use of a Roman plot. Keep the bays and door, but close many wide shop openings.
// The choice of infill or a working frontage is a reproducible illustration, not an inventory of excavated houses.
function earlyBase(seed: number): Look['base'] {
  return [dice(seed, 114) < 0.6 ? 'rough' : 'stoneOld', 0.42 + 0.44 * dice(seed, 115)];
}

function reused(h: House, ground?: Ground): Look {
  const prior = roman(h, ground), r = (i: number) => dice(h.seed, i);
  const active = r(112) < 0.27;
  return {
    ...prior, wall: pick(['limeSand', 'limeFaint', 'limeGrey', 'plaster', 'render', 'limeWarm', 'limeCream'], h.seed >> 2),
    band: 'stoneOld', base: earlyBase(h.seed), below: undefined,
    roof: { ...prior.roof, tile: pick(['tileOld', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), over: 0.32 },
    holes(s, i, l) {
      const holes = prior.holes(s, i, l);
      if (i || s.face !== 'front') return holes;
      const { door } = bays(h, 'roman', l);
      return holes.map((o, j): Hole => {
        if (o.pane !== 'taberna') return o;
        if (active && r(125 + j) < 0.6) return o;
        const infill = { half:o.half, y0:o.y0, y1:o.y1, seed:o.seed ?? h.seed };
        if (holes.length === 1 || j === door) return { infill, u: o.u, half: 0.47, y0: 0, y1: 2.08, pane: 'door', blind: true };
        if (r(135 + j) < 0.34) return { ...o, trade: 'shut' };
        return { infill, u: o.u, half: 0.26, y0: 1.53, y1: 2.28, pane: r(150 + j) < 0.5 ? 'shutter' : 'dark', colour: 'timber' };
      });
    },
  };
}

function andalusiBase(seed: number, from650: boolean): Look['base'] {
  if (from650) return earlyBase(seed);
  return dice(seed, 5) < 0.5 ? ['rough', mix(0.4, 0.9, dice(seed, 6))] : undefined;
}

function andalusi(h: House): Look {
  const r = (n: number) => dice(h.seed, n), front = bays(h, 'andalusi', h.w);
  return {
    wall: pick(['white', 'plaster', 'white', 'wall'], h.seed),
    // A trace of the previous footing, relative to the new floor. The use and elevation are conjectural.
    base: andalusiBase(h.seed, !!h.plot650),
    band: 'stoneOld', wide: 0, deep: 0.35, floors: heights(h.floors, h.kind === 'court' ? mix(3.6, 4, r(7)) : mix(2.7, 3.2, r(7)), 2.6, 0),
    roof: { form: r(8) < 0.7 ? 'eaves' : 'hip', tile: pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tile', 'tileOld', 'tilePale', 'tile', 'tileOld'], h.seed >> 4), pitch: mix(0.36, 0.44, r(9)), over: 0.35, under: 'timber' },
    // blank to the street but for its door (houses dug at Mértola, 12th-13th century); an upper room looks out through a small pair of windows
    holes(s, i, l) {
      if (s.face === 'back') return r(11 + i) < 0.4 ? [{ u: l * (r(12) - 0.5) * 0.5, half: 0.25, y0: 1.7, y1: 2.3, pane: 'dark' }] : [];
      if (s.face !== 'front') return i > 0 && r(13) < 0.5 ? [{ u: 0, half: 0.25, y0: 1, y1: 1.7, pane: 'dark' }] : [];
      const { n, door } = s.first ? front : bays(h, 'andalusi', l);
      if (i > 0) return across(l, n, (k, u) => k === door && r(14) < 0.8 ? { u, half: 0.3, y0: 0.9, y1: 1.5, rise: 0.3, pane: r(15) < 0.5 ? 'half' : 'dark' } : null);
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.52, y0: 0, y1: r(16) < 0.4 ? 1.6 : 2.05, rise: r(16) < 0.4 ? 0.55 : 0, pane: 'door' } : null);
    },
  };
}
function medieval(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), late = year > 1350, tower = h.kind === 'tower', thatch = h.kind === 'farm' && h.floors < 3 && r(4) < (late ? 0.15 : 0.6), stoneLow = r(5) < 0.62, front = bays(h, 'medieval', h.w), shop = h.floors > 1 && h.kind === 'shop', pointed = late && r(6) < 0.3;
  const daub = pick(['plaster', 'wall', 'white', 'wall', 'plaster'], h.seed), low = tower ? 'stoneOld' : stoneLow ? (r(7) < 0.7 ? 'rough' : 'foot') : daub;
  // The trade streets run from Portagem to Sansão. The documented shop
  // fronts concern a district, not the ownership of a specific plot.
  const [x,z] = h.at;
  const baixaJoinery = year === 1395 && x > -370 && x < -260 && z > -225 && z < 213;
  // Augusto pp. 96–97, 136, 154. The upper door of a through lot
  // opens on Calçada. Different trades and living quarters on the two
  // streets are possible. Bay widths and the choice of shops are inferred.
  const market = year === 1395 && x > -308 && x < -302 && z > -17 && z < 38;
  const westShop = year === 1395 && h.kind === 'shop' && h.floors === 1 &&
    x > -332 && x < -310 && z > 18 && z < 56;
  return {
    baixaJoinery,
    wall: tower ? 'stoneOld' : h.floors === 1 && stoneLow && r(8) < 0.6 ? 'rough' : daub, low: h.floors > 1 ? low : undefined, band: tower ? 'stone' : late ? 'stone' : 'stoneOld', wide: jambWidth(h, 'medieval', year), deep: 0.22, floors: tower ? heights(h.floors, 3.4, 3, 0.1) : heights(h.floors, mix(2.5, 2.9, r(9)), mix(2.4, 2.6, r(10)), 0.05),
    roof: tower ? { form: 'hip', tile: 'tileOld', pitch: 0.45, over: 0.3 } : { form: h.w < h.d * 0.95 && r(11) < 0.68 ? 'gable' : 'eaves', tile: thatch ? 'thatch' : pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tileOld', 'tile', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), pitch: thatch ? mix(0.8, 1, r(12)) : mix(0.4, 0.56, r(12)), over: thatch ? 0.5 : mix(0.4, 0.6, r(13)), under: 'timber' },
    jetty: late && !tower && h.floors > 1 && r(14) < 0.5 ? mix(0.35, 0.6, r(15)) : 0, posts: late && !tower && h.floors > 1 && r(16) < 0.3 ? 'timber' : undefined, chimneys: late && h.floors > 2 && r(17) < 0.25 ? 1 : 0, frame: 'timber',
    holes(s, i, l) {
      if (market && !s.first && (h.seed === 428547559 || h.seed === 1261539261)
        && s.face !== 'back' && i === 1 && l > 10) {
        // The stair rises along the gable. Keep lights above the lower treads.
        return [-1,1].map(k=>({u:k*l*.17,half:.27,y0:1.04,y1:1.76,pane:'shutter' as const,colour:'timber'}));
      }
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(20) - 0.5) * 0.35, half: 0.42, y0: 0, y1: 1.85, pane: 'door' }] : [{ u: l * (r(21 + i) - 0.5) * 0.45, half: 0.35, y0: 0.95, y1: 1.7, pane: 'half' }];
      if (s.face !== 'front') return i > 0 && l > 4 && r(24 + i) < 0.55 ? [{ u: l * (r(26 + i) - 0.5) * 0.5, half: 0.28, y0: 1, y1: 1.7, pane: r(28) < 0.5 ? 'dark' : 'shutter', colour: 'timber' }] : [];
      const { n, door } = s.first ? front : bays(h, 'medieval', l), shift = (k: number) => n < 2 ? (r(30 + i) - 0.5) * Math.max(0, l - 2.4) * 0.5 : (r(31 + k + i * 5) - 0.5) * 0.5;
      if (i > 0) return across(l, n, (k, u) => k === (door + 1) % n || r(36 + k + i * 9) < 0.55 ? { u: u + shift(k), half: tower ? 0.28 : mix(0.3, 0.42, r(40 + k)), y0: 0.95, y1: tower ? 1.8 : mix(1.65, 1.95, r(44 + i)), rise: tower || (pointed && i === 1) ? 0.4 : 0, pane: r(46 + k + i * 9) < 0.45 ? 'shutter' : r(48 + k) < 0.6 ? 'half' : 'dark', colour: 'timber' } : null);
      const arch = (tower || pointed || (!late && stoneLow && r(50) < 0.3)) && low !== daub;
      // A neighbouring building closes part of the ground floor. Keep the entrance
      // and its steps on the exposed stretch, without a second door into the neighbour.
      if (s.first && h.medievalEntry != null) return [{
        u: h.medievalEntry - l / 2, half: .45, y0: 0, y1: 1.95, pane: 'door', blind: true,
      }];
      if (s.first && market && s.edge === 2 && h.seed === 428547559)
        return [{u:0, half:.53, y0:0, y1:1.96, pane:'door', blind:true}];
      if (s.first && l >= 2.95 && l <= 4.65 &&
        ((market && shop && (s.edge === 2 ? h.seed%2 === 0 : h.seed%3 !== 0)) || westShop)) {
        // Separate timber shutter beside a narrow doorway. Leave a
        // masonry pier between them even on the three-metre fronts.
        const side = (h.seed%2 ? 1 : -1) * (s.edge === 2 ? -1 : 1);
        const w = Math.min(.76,(l/2-.48)/2);
        return [
          {u:-side*.66,half:.44,y0:0,y1:1.96,pane:'door',blind:true},
          {u:side*(.21+w),half:w,y0:0,y1:2.02,pane:'stall'},
        ].sort((a,b)=>a.u-b.u) as Hole[];
      }
      // Preserve the entrance axis used by the terrain sampler. A narrow
      // shop with only one bay can have a separate hatch beside its door.
      if (baixaJoinery && shop && s.first && n === 1 && l >= 3.45 && !arch && (h.room ?? 1) >= .9) {
        const side = r(53) < .5 ? -1 : 1;
        return [
          { u: 0, half: .46, y0: 0, y1: 1.98, pane: 'door', blind: true },
          { u: side * (.81 + l / 2 - .23) / 2, half: (l / 2 - 1.04) / 2, y0: 0, y1: 1.98, pane: 'stall' },
        ].sort((a,b) => a.u-b.u) as Hole[];
      }
      return across(l, n, (k, u) => k === door && s.first ? { u, half: arch ? 0.55 : 0.48, y0: 0, y1: arch ? 1.6 : 1.95, rise: arch ? (late ? 0.7 : 0.5) : 0, pane: r(51) < 0.5 ? 'halfdoor' : 'door' } : shop && (k === door + 1 || k === door - 1 || r(52 + k) < 0.4) ? { u, half: Math.min(0.85, (l - 0.5) / n / 2 - 0.3), y0: 0, y1: 1.98, pane: r(56) < 0.65 ? 'stall' : 'door' } : r(58 + k) < 0.3 ? { u, half: 0.2, y0: 1.4, y1: 1.85, pane: 'dark' } : null);
    },
  };
}
/** What a wall is painted with in a year: lime for nearly all until our own days (colour thesis, Costa 2014; photographs of the 1860s). */
const LIME = ['white', 'plaster', 'white', 'white', 'plaster', 'white', 'wall', 'white', 'plaster', 'white'];
const PAINT: readonly (readonly [until: number, share: number, tints: readonly string[]])[] = [[1800, 0.06, ['ochre', 'yellow', 'pink']], [1900, 0.11, ['ochre', 'pink', 'yellow', 'ochre', 'rose']], [2000, 0.3, ['ochre', 'pink', 'yellow', 'rose', 'yellow']], [Infinity, 0.38, ['yellow', 'rose', 'ochre', 'pink', 'rose', 'yellow', 'orange']]];
const paint = (seed: number, year: number) => { const [, share, tints] = PAINT.find(([until]) => year < until)!; return dice(seed, 91) < share ? pick(tints, seed >> 7) : pick(LIME, seed); };
const DOORS = ['door', 'shutter', 'door', 'red', 'door', 'timber', 'shutter', 'door', 'iron', 'timber'];
/** The old town house from the 17th century to the 1860s: small windows in stone, shutters, then sashes; deep eaves. */
function modest(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), y = madeIn(h, year), palace = h.kind === 'palace', free = !h.joined?.[0] || !h.joined?.[1], front = bays(h, 'modest', h.w), shop = h.kind === 'shop', sash = y > 1740 || year > 1800, leaf = pick(DOORS, h.seed >> 3), first = palace ? 4 : mix(2.8, 3.3, r(4)), awnings = year > 1880 && shop, old = year <= 1800, main = shop || palace, lattice = old && shop && r(62) < (year > 1700 ? 0.35 : 0.2), grand = palace || (year > 1700 && h.w > 12 && h.floors > 1), step = bays(h, 'modest', 9).n;
  // the last of the old timber fronts, that stand out over the street: narrow houses of the low town (three are left today in the Rua do Sargento-Mor and near it; how many there were is a guess)
  const timber = !palace && h.w < 6 && h.floors > 1 && !(h.outline && h.outline.length > 4) && h.floor < 28 && (h.built ?? 0) < 1660 && r(88) < (year < 1700 ? 0.12 : year < 1800 ? 0.06 : 0.015);
  const win = (u: number, i: number, k: number): Hole => {
    const half = palace ? 0.55 : mix(0.42, 0.52, r(5)), tall = i === 1 && (old ? main && h.floors > 2 && r(6) < 0.4 : r(6) < 0.45), shut = !sash || r(60 + k + i * 11) < 0.12;
    return { u, half, y0: tall ? 0.05 : palace ? 0.85 : 0.95, y1: i > 0 && i === h.floors - 1 && h.floors > 2 ? 1.95 : mix(2.05, 2.25, r(7)), pane: lattice && i > 0 && !tall ? 'lattice' : shut ? (!old ? 'inner' : r(61 + k) < 0.7 ? 'shutter' : 'half') : tall ? 'casement' : 'sash', colour: lattice && i > 0 && !tall ? (r(63) < 0.5 ? 'yellow' : 'timber') : old ? 'timber' : undefined, balcony: tall ? (year > 1750 ? 'iron' : 'timber') : undefined, sill: !tall && r(8) < 0.6 };
  };
  return {
    wall: paint(h.seed, year), base: r(9) < 0.35 ? [year > 1850 && r(10) < 0.5 ? pick(['ochre', 'stoneOld', 'red', 'blue', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 0.9, r(11))] : undefined, band: r(12) < 0.8 ? 'stone' : 'stoneOld', wide: jambWidth(h, 'modest', year), deep: 0.16, floors: heights(h.floors, first, palace ? 3.7 : mix(2.75, 3.1, r(14)), 0.12),
    roof: { form: h.outline && h.outline.length > 4 ? (free ? 'hip' : 'eaves') : free && r(15) < 0.6 ? 'hip' : h.w < h.d * 0.55 && r(16) < 0.35 ? 'gable' : 'eaves', tile: pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tile', 'tileOld', 'tileOld', 'tile', 'tilePale'], h.seed >> 4), pitch: mix(0.4, 0.52, r(17)), over: mix(0.4, 0.62, r(18)) },
    jetty: timber ? mix(0.35, 0.6, r(89)) : 0, posts: timber ? 'timber' : undefined, corners: !timber && (grand || (r(19) < 0.3 && !h.joined?.[0])) ? 'stone' : undefined, cornice: !timber && r(20) < 0.45 ? 'stone' : undefined, chimneys: r(21) < (old ? 0.33 : 0.55) ? 1 + (r(22) < 0.2 ? 1 : 0) : 0, stack: year < 1850, dormer: old ? year > 1750 && main && h.floors > 2 && r(23) < 0.12 : h.floors > 1 && r(23) < 0.16,
    grand, belts: grand ? 'stone' : undefined, seam: year > 1850 && h.joined?.[0] && r(25) < 0.55 ? 'stone' : undefined,
    holes(s, i, l) {
      if (s.face === 'back') return across(l, Math.max(1, Math.round(l / 3.6)), (k, u) => i === 0 && k === 0 ? { u, half: 0.45, y0: 0, y1: 2, pane: 'door', colour: leaf } : r(24 + k + i * 5) < 0.8 ? { ...win(u, i, k), y0: 1, balcony: undefined, pane: r(29 + k) < 0.7 && sash ? 'sash' : old ? 'shutter' : 'inner' } : null);
      if (s.face !== 'front') return i === 0 && r(33) < 0.7 ? [] : across(l, Math.max(1, Math.round(l / 4.2)), (k, u) => r(34 + k + i * 3) < 0.5 ? { ...win(u, i, k), y0: 0.95, balcony: undefined } : null);
      const { n, door } = s.first ? front : bays(h, 'modest', l);
      // calm stretches: a bay left blank here and there, the same on every floor
      const blank = (k: number) => n > 2 && !palace && r(36 + k) < 0.14;
      if (i > 0) return across(l, n, (k, u) => blank(k) ? null : win(u, i, k));
      return across(l, n, (k, u) => k === door && s.first ? { u, half: palace ? 0.95 : 0.52, y0: 0, y1: palace ? 2.6 : r(41) < 0.4 ? 2.5 : 2.1, rise: palace ? 0.95 : step % 3 === 0 && r(42) < 0.3 ? 0.18 : 0, pane: 'door', colour: leaf, blind: !sash } : shop ? { u, half: Math.min(0.72, (l - 0.5) / n / 2 - 0.3), y0: 0, y1: 2.35, rise: r(42) < 0.25 ? 0.2 : 0, pane: year > 1860 && r(43 + k) < 0.6 ? 'shop' : 'door', colour: leaf, awning: awnings && r(47 + k) < 0.35 ? pick(['white', 'red', 'white', 'green', 'plaster'], h.seed >> 6) : old && r(48) < 0.4 ? 'tileOld' : undefined }
        // until the 19th century the ground floor opens by doors and low slits, windows are few (Couraça de Lisboa, the University's drawings of the 1770s)
        : old ? ((l >= 6 && k === (door + 1) % n) || r(50 + k) < 0.3 ? { u, half: 0.5, y0: 0, y1: 2.05, pane: 'door', colour: leaf } : r(50 + k) < 0.7 ? { u, half: 0.4, y0: 1.35, y1: 1.67, pane: 'dark' } : null)
        : r(50 + k) < 0.55 ? { u, half: 0.36, y0: 1.15, y1: 1.95, pane: sash ? 'sash' : 'shutter', colour: 'timber' } : null);
    },
  };
}
/**
 * A farmhouse from the 16th century to the 1920s: beasts and stores below, a stair of stone along the front up to the rooms, on half of them a
 * porch over it; bare or half plastered rubble, few and small windows (the popular houses of central Portugal; the shares are guesses).
 */
function farm(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), base = modest(h, year), up = h.floors > 1, front = bays(h, 'farm', h.w), bare = r(4) < 0.45, floors = heights(h.floors, 2.5, 2.6, 0.1), run = Math.round(floors[0] / 0.2) * STAIR, side = bayAt(h.w, front.n, front.door) <= 0 ? 1 : -1, u0 = h.w / 2 - 0.25 - run - 0.65;
  const stair = up && u0 > -0.2 ? { u: side * Math.max(0.2, u0), side, porch: r(5) < 0.5 } : undefined, small = (u: number, k: number): Hole => ({ u, half: 0.36, y0: 0.95, y1: 1.8, pane: r(61 + k) < 0.5 ? 'shutter' : year > 1800 ? 'sash' : 'half', colour: 'timber' });
  return {
    ...base, wall: bare ? 'rough' : pick(['white', 'plaster', 'white', 'wall', 'plaster'], h.seed), low: up && !bare && r(6) < 0.6 ? 'rough' : undefined, base: undefined, band: 'stoneOld', wide: jambWidth(h, 'farm', year), deep: 0.2, floors, corners: undefined, cornice: undefined, belts: undefined, seam: undefined, grand: false, dormer: false, chimneys: r(21) < 0.2 ? 1 : 0, stair,
    holes(s, i, l) {
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(24) - 0.5) * 0.4, half: 0.45, y0: 0, y1: 1.95, pane: 'door', colour: 'timber' }] : [small(l * (r(25) - 0.5) * 0.5, 1)];
      if (s.face !== 'front') return i > 0 && l > 4 && r(26 + i) < 0.5 ? [small(l * (r(28) - 0.5) * 0.4, 2)] : [];
      const { n, door } = s.first ? front : bays(h, 'farm', l), by = s.first ? stair : undefined;
      if (i === 1 && by) return [{ u: by.u, half: 0.48, y0: 0, y1: 1.95, pane: 'door' as const, colour: 'timber' }, ...across(l, n, (k, u) => Math.abs(u - by.u) > 1.5 && r(34 + k) < 0.6 ? small(u, k) : null)].sort((a, b) => a.u - b.u);
      if (i > 0) return across(l, n, (k, u) => r(34 + k + i * 5) < 0.6 ? small(u, k) : null);
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.55, y0: 0, y1: 2, pane: 'door', colour: 'timber' } : by && u * by.side > by.u * by.side - 1.4 ? null : r(50 + k) < 0.35 ? { u, half: up ? 0.75 : 0.36, y0: up ? 0 : 1, y1: up ? 2.1 : 1.8, pane: up ? 'door' : 'half', colour: 'timber' } : null);
    },
  };
}
/**
 * The frame of the upper windows carried down to the floor, with a panel of paint or stone under the sill: Rua Borges Carneiro, Rua Fernandes Tomas,
 * Praca do Comercio on the plates of Loureiro's Toponimia de Coimbra. Which houses have it, and how many, is a guess by those streets.
 */
const aproned = (look: Look, h: House, share: number): Look => dice(h.seed, 71) >= share ? look : { ...look, holes: (s, i, l) => { const all = look.holes(s, i, l); return i > 0 && s.face === 'front' ? all.map((o) => o.y0 > 0.6 && o.y0 < 1.3 && !o.balcony ? { ...o, apron: pick(['limeSand', 'stoneOld', 'limeTan', 'limeAsh'], h.seed >> 9) } : o) : all; } };
/** 1862-1921: taller windows, iron balconies on every floor, a parapet before the roof, glazed tiles on some. */
function iron(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), base = modest(h, year), front = bays(h, 'iron', h.w), shop = h.kind === 'shop', parapet = year >= 1900 && r(4) < 0.28 && h.floors > 1, long = r(5) < 0.3, leaf = pick(DOORS, h.seed >> 3), arched = r(6) < 0.25;
  return {
    ...base, grand: false, wall: year >= 1900 && r(7) < 0.2 ? pick(['azulejo', 'green', 'yellow', 'azulejo', 'blue'], h.seed >> 5) : base.wall, parapet, base: ['stoneOld', mix(0.5, 0.8, r(8))], band: 'stone', wide: jambWidth(h, 'iron', year), floors: heights(h.floors, mix(3.3, 3.8, r(9)), mix(3.1, 3.4, r(10)), 0.14), belts: r(11) < 0.4 ? 'stone' : undefined, cornice: 'stone', corners: r(12) < 0.4 ? 'stone' : undefined, dormer: h.floors > 1 && r(13) < 0.25,
    roof: { ...base.roof, over: parapet ? 0.1 : 0.45 },
    holes(s, i, l) {
      if (s.face !== 'front') return base.holes(s, i, l);
      const { n, door } = s.first ? front : bays(h, 'iron', l), half = clamp((l - 0.5) / n / 2 - 0.42, 0.38, 0.55), rise = arched ? 0.2 : 0;
      if (i > 0) return across(l, n, (k, u) => ({ u, half, y0: i === 1 || r(14 + i) < 0.5 ? 0.05 : 0.85, y1: 2.35 - rise, rise, pane: 'casement', balcony: i === 1 || r(14 + i) < 0.5 ? 'iron' : undefined, sill: true, ...(long && i === 1 ? { balcony: k === n >> 1 ? 'iron' as const : undefined } : {}) }));
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.55, y0: 0, y1: 2.7 - rise, rise, pane: 'door', colour: leaf } : shop ? { u, half: Math.min(0.95, half + 0.2), y0: 0, y1: 2.6, pane: 'shop', colour: leaf, awning: r(20 + k) < 0.4 ? pick(['white', 'red', 'white', 'green', 'plaster'], h.seed >> 6) : undefined } : { u, half, y0: 0.95, y1: 2.5 - rise, rise, pane: 'sash', sill: true });
    },
  };
}
/** Free-standing or low houses from the 1920s on. */
function villa(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), y = madeIn(h, year), late = y > 1950, front = bays(h, 'villa', h.w), small = h.w < 4.2, flat = y > 1995 && r(4) < 0.45;
  return {
    wall: paint(h.seed, year), base: r(5) < 0.6 ? [late ? pick(['stoneOld', 'concrete', 'brick', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 1, r(6))] : undefined, band: late ? 'white' : 'stone', wide: jambWidth(h, 'villa', year), deep: 0.14, floors: heights(h.floors, 2.9, 2.8, 0),
    roof: flat ? { form: 'flat', tile: 'gravel', pitch: 0, over: 0.5 } : { form: r(8) < 0.6 && !small ? 'hip' : 'eaves', tile: pick(late ? ['tile', 'tile', 'tilePale', 'tile', 'tileOld'] : ['tile', 'tileOld', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), pitch: mix(0.42, 0.55, r(9)), over: 0.5, under: 'white' },
    chimneys: r(10) < 0.6 ? 1 : 0, cornice: late ? undefined : 'white',
    holes(s, i, l) {
      if (s.party || (small && s.face !== 'front')) return [];
      const { n, door } = s.first ? front : { n: Math.max(1, Math.round(l / 3.8)), door: -1 }, shut = (k: number) => r(11 + k + i * 7) < 0.25;
      return across(l, n, (k, u) => i === 0 && k === door ? (small && r(12) < 0.4 ? { u, half: Math.min(1.1, l / 2 - 0.4), y0: 0, y1: 2.2, pane: 'door', colour: 'shutter' } : { u, half: 0.5, y0: 0, y1: 2.15, pane: 'door', colour: pick(DOORS, h.seed >> 3) }) : s.face !== 'front' && r(20 + k + i * 5) < 0.35 ? null : { u, half: late ? mix(0.6, 0.85, r(30)) : 0.5, y0: i === 1 && k === door ? 0.05 : 0.95, y1: 2.2, pane: shut(k) ? 'shutter' : late ? 'plain' : 'casement', colour: late ? 'white' : 'shutter', balcony: i === 1 && k === door && s.face === 'front' ? (late && r(31) < 0.5 ? 'solid' : 'iron') : undefined });
    },
  };
}
/** Flats from the 1950s on. */
function block(h: House, year: number): Look {
  const r = (n: number) => dice(h.seed, n), y = madeIn(h, year), late = y > 1978, front = bays(h, 'block', h.w), shop = h.kind === 'shop' || r(4) < 0.4, tiled = h.floors < 5 && r(5) < 0.6, wall = pick(late ? ['white', 'plaster', 'brick', 'ochre', 'white', 'concrete', 'rose', 'yellow', 'plaster', 'white'] : ['plaster', 'white', 'concrete', 'white', 'yellow', 'plaster', 'green', 'white', 'blue', 'concrete'], h.seed), tone = wall === 'white' ? pick(['concrete', 'plaster', 'white', 'ochre'], h.seed >> 5) : 'white', kind = r(6) < 0.4 ? 'loggia' as const : r(6) < 0.8 ? 'solid' as const : 'iron' as const, out = r(7) < 0.5 ? 0 : 1;
  // a block of hundreds of metres has long ribbons of glass instead of a thousand windows
  const about = h.outline ? h.outline.reduce((sum, p, i, all) => { const q = all[(i + 1) % all.length]; return sum + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) : 2 * (h.w + h.d), pitch = 3.3 * clamp(about * h.floors / 1300, 1, 5), broad = pitch > 4.5;
  return {
    wall, low: shop ? 'concrete' : undefined, base: shop ? undefined : ['concrete', 0.7], band: 'white', wide: 0, deep: 0.16, floors: heights(h.floors, shop ? 3.7 : 3, 2.9, 0), belts: r(8) < 0.5 ? 'concrete' : undefined,
    roof: tiled ? { form: 'hip', tile: 'tile', pitch: 0.42, over: 0.4, under: 'white' } : { form: 'flat', tile: 'gravel', pitch: 0, over: 0.8 },
    holes(s, i, l) {
      if (s.face === 'left' || s.face === 'right') return i > 0 && l > 6 ? across(l, Math.max(1, Math.round(l / 6)), (k, u) => r(9 + k) < 0.6 ? { u, half: 0.45, y0: 1.1, y1: 2.1, pane: 'plain' } : null) : [];
      const { n, door } = s.first && !broad ? front : { n: Math.max(1, Math.round(l / pitch)), door: 0 }, half = clamp((l - 0.5) / n / 2 - 0.5, 0.4, broad ? 6 : 1.05);
      if (i === 0) return across(l, n, (k, u) => k === door ? { u, half: 0.7, y0: 0, y1: 2.3, pane: 'shop', colour: 'iron' } : shop ? { u, half: half + 0.25, y0: 0, y1: 2.7, pane: 'shop', colour: 'iron' } : { u, half, y0: 1, y1: 2.15, pane: 'plain' });
      return across(l, n, (k, u) => k % 2 === out && l > 4 && !broad ? { u, half: Math.min(1.2, half + 0.15), y0: 0.05, y1: 2.3, pane: kind === 'loggia' ? 'loggia' : 'plain', colour: kind === 'loggia' ? tone : undefined, balcony: kind === 'loggia' ? undefined : kind } : { u, half, y0: 0.95, y1: 2.2, pane: r(20 + k * 3 + i * 7) < 0.25 ? 'shutter' : 'plain', colour: 'white' });
    },
  };
}

/** The comparison map and the house show the same open courtyard, measured to the inner walls. */
export function courtPlan(q: readonly P[]) {
  const lengths = q.map(([x, z], i) => Math.hypot(q[(i + 1) % 4][0] - x, q[(i + 1) % 4][1] - z) || 1e-6);
  const w = Math.min(lengths[0], lengths[2]), d = Math.min(lengths[1], lengths[3]);
  const wing = clamp(Math.min(w, d) * 0.3, 2.4, 5), s = wing / w, t = wing / d;
  return { wing, s, t, inner: part(q, s, t, 1 - s, 1 - t) };
}

/** Rooms round an open court. In 1185 some houses retain the earlier courtyard and inward slopes. */
function court(kit: MeshKit, h: House, q: P[], look: Look, detail: Detail, moorish: boolean) {
  const { wing, s, t, inner } = courtPlan(q);
  const sides = sidesOf(kit, q, h.turn, h.joined), r = (n: number) => dice(h.seed, n), top = h.floor + look.floors.reduce((a, b) => a + b, 0), levels = look.floors.map((_, i) => h.floor + look.floors.slice(0, i).reduce((a, b) => a + b, 0));
  const pitch = moorish ? Math.min(look.roof.pitch, (top - h.floor - 2.35) / wing) : look.roof.pitch, flat = look.roof.form === 'flat', inwards = moorish, at = (p: P, y: number) => v3(p[0], y, p[1]);
  for (const o of sides) {
    kit.material = look.wall;
    const rows = o.party || detail === 2 ? [] : levels.map((y, i) => [y, fit(look, o, i)] as const);
    if (detail > 0 || !rows.some(([, g]) => g.length)) o.f.panel(-o.l / 2, o.l / 2, h.foot - 1, top, 0); else o.f.panel(-o.l / 2, o.l / 2, h.foot - 1, h.floor, 0);
    if (detail === 0 && !rows.some(([, g]) => g.length)) continue;
    for (const [i, [y, g]] of rows.entries()) row(o.f, o.l, y, y, y + look.floors[i], g, look.wall, look, detail, false);
  }
  if (detail === 0) {
    if (look.base) for (const o of sides) if (o.face !== 'back' && !o.party) { kit.material = look.base[0]; strips(o, fit(look, o, 0).filter((g) => g.y0 < 0.3), 0, h.foot - 1, h.floor + look.base[1], 0.03); }
    const doors = fit(look, sides[0], 0); kit.material = 'stoneOld'; for (const o of doors) if (o.pane === 'door' || o.pane === 'halfdoor') doorstep(sides[0], o, h.floor + 0.02, look, doors);
  }
  // the roof: rings round the court
  const narrow = Math.min(...inner.map((p,i)=>at(p,0).distanceTo(at(inner[(i+1)%4],0))));
  const walk = moorish ? 0.35 : look.early ? Math.min(1.15,narrow*.23) : 1.15, rise = inwards ? wing * pitch : wing * pitch / 2, eaves = flat ? top : top;
  const form = look.formEarly;
  const flush = (i: number)=>sides[i].party || form?.range?.end===i;
  const ring = (g: number, y: number, from: readonly P[]) =>
    grown(from, sides.map((_,i)=>g>0 && flush(i) ? 0 : g)).map(p=>at(p,y));
  const band = (a: V3[], b: V3[], m: string, down = false, outer = false) => {
    kit.material = m;
    for (let i=0;i<4;i++) {
      if (outer && form && flush(i)) continue;
      const j = (i+1)%4;
      kit.quad(a[i],a[j],b[j],b[i],down ? DOWN : UP);
    }
  };
  const eye = ring(-walk, 0, inner), low = flat ? top - 0.05 : inwards ? top - rise - walk * pitch : eaves - walk * pitch, hole = eye.map((p) => p.clone().setY(low)), under = (g: number) => (inwards ? top - rise - 0.08 : top) - g;
  if (flat) band(ring(0, top, q), hole, look.roof.tile);
  else if (inwards) band(ring(0.02, top, q), hole, look.roof.tile);
  else { const o = look.roof.over; band(ring(o, eaves + 0.08 - o * pitch, q), part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), look.roof.tile); band(part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), hole, look.roof.tile); if (detail < 2) { const a = ring(o, eaves + 0.08 - o * pitch, q), b = ring(0, eaves, q); band(a, b, 'timber', true, true); } }
  if (!detail && look.early && !flat) {
    if (look.early===1000) {
      // The inward slope meets a high street wall. Keep the exposed tile edge thin.
      kit.material = look.roof.tile;
      for (const [i,{f,l}] of sides.entries()) if (!flush(i))
        f.block(-l/2,l/2,top-.085,top,-.02,.04);
    } else {
      const lip = ring(look.roof.over,eaves+.08-look.roof.over*pitch,q);
      for (const [i,o] of sides.entries()) if (!flush(i) && street(o))
        coverTiles(kit,lip[i],lip[(i+1)%4],o.f.out,pitch,look.roof.tile);
    }
  }
  if (detail < 2) band(hole, inner.map((p) => at(p, under(0))), look.wall, true);
  if (form?.range) {
    const crest = inwards ? top : top+rise+.08;
    courtRange(kit,form.range,q.map(p=>at(p,top)),inner.map(p=>at(p,under(0))),s,
      crest,pitch,look.roof.tile,look.wall,detail);
  }
  if (form?.porch && detail<2) yardPorch(kit,inner.map(p=>at(p,under(0))),under(0),h.floor,look.roof.tile,detail);
  // the court: its walls, what holds up the eaves, and what is on its ground
  kit.material = look.wall;
  const yard = sidesOf(kit, [...inner].reverse(), h.turn, undefined), bottom = detail === 2 ? low - 0.03 : h.floor;
  if (detail < 2) for (const [i, o] of yard.entries()) {
    // With the reversed inner circuit, side 2 is behind the street entrance.
    // Offset its opening where possible. Keep a passage to the room opposite.
    const inwardEntry = look.early===1000 && i===2;
    const doors: Hole[] = o.l < 1.6 ? [] : across(o.l, Math.max(1, Math.round(o.l / 3)), (k, u) => {
      const required = look.early && k===0 && (i===0 || i===2);
      if (!required && r(60+i*4+k)>=.75) return null;
      const half = Math.min(moorish && k===0 && !inwardEntry ? .7 : .45, o.l/2-.3);
      if (inwardEntry && !k) {
        const shift = Math.min(.52, o.l/2+u-half-.18);
        u += (u===0 && r(187)<.5 ? 1 : -1)*Math.max(0,shift);
      }
      const flat = look.early===1000 && (inwardEntry || i%2===1);
      return { u, half, y0:0, y1:flat ? 1.95 : moorish ? 1.7 : 2.1, rise:moorish && !flat ? .4 : 0,
        pane:r(70+i+k)<.4 ? 'door' : 'dark' };
    }).filter(g=>Math.abs(g.u)+g.half<o.l/2-.1 && g.y1+(g.rise ?? 0)<under(.1)-h.floor);
    if (detail === 1) o.f.panel(-o.l / 2, o.l / 2, bottom, under(0), 0);
    row(o.f, o.l, h.floor, h.floor, under(0), doors, look.wall, { ...look, deep: 0.2 }, detail, true);
  }
  const floor = inner.map((p) => at(p, bottom + 0.03)); kit.material = moorish ? 'earth' : 'paving'; kit.quad(floor[0], floor[1], floor[2], floor[3], UP);
  if (detail > 0) return;
  if (!moorish) {
    kit.material = 'stoneOld';
    for (let i = 0; i < 4; i++) { const a = eye[i], b = eye[(i + 1) % 4], n = Math.max(1, Math.round(a.distanceTo(b) / 2.4)); for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / n); turned(kit, p.x, p.z, [[0.2, h.floor], [0.2, h.floor + 0.15], [0.15, h.floor + 0.2], [0.13, low - 0.25], [0.22, low - 0.12], [0.22, low + 0.02]], 6); } }
    if (look.early) return basin(kit,eye,h.floor,look.early===650,r);
    const pool = part(inner, 0.32, 0.32, 0.68, 0.68), rim = grown(pool, [0.2, 0.2, 0.2, 0.2]); kit.material = 'stone'; kit.loft(rim.map((p) => at(p, h.floor)), rim.map((p) => at(p, h.floor + 0.16)), [false, true]); kit.material = 'water'; const c = pool.map((p) => at(p, h.floor + 0.18)); kit.quad(c[0], c[1], c[2], c[3], UP);
  } else {
    if (look.early===1000) return pavedCourt(kit,floor,r);
    const paved = inner.map((p, i) => at(lerp(p, inner[(i + 2) % 4], 0.22), h.floor + 0.07)); kit.material = 'paving'; band(inner.map((p) => at(p, h.floor + 0.07)), paved, 'paving');
    const [x, z] = lerp(inner[0], inner[2], mix(0.4, 0.6, r(80))); if (r(81) < 0.7) { kit.material = 'timber'; turned(kit, x, z, [[0.09, h.floor], [0.06, h.floor + 1.6]], 4); kit.material = 'leaf'; turned(kit, x, z, [[0.2, h.floor + 1.1], [0.95, h.floor + 1.9], [0.75, h.floor + 2.7], [0, h.floor + 3.2]], 6, 0.4); }
  }
}

/**
 * A house at a corner, or between two streets, has as many fronts as it has streets (House.open): on each the same axes, storeys, windows and balconies as on the first,
 * and shops where that has them. The house is entered by the first. Before 1560 such a side is plainer: windows above, fewer than in front, and slits below.
 */
export function faced(look: Look, h: House, style: Style): Look {
  if (!h.open?.length || style === 'andalusi') return look; // (an Andalusi house is blank to every street but for its door)
  const old = style === 'roman' || style === 'medieval', a = h.turn * Math.PI / 180, beside = !old && look.roof.form !== 'flat' && h.open.some((o) => { const r = h.outline, k = typeof o === 'number' ? o : o[0]; if (!r) return k !== 2; const p = r[k], q = r[(k + 1) % r.length]; return (-(q[1] - p[1]) * Math.sin(a) - (q[0] - p[0]) * Math.cos(a)) / Math.hypot(q[0] - p[0], q[1] - p[1]) > -0.6; });
  return {
    ...look, roof: beside && !look.observedGable && !look.oculi && !look.end ? { ...look.roof, form: 'hip' } : look.roof,
    holes(s, i, l) {
      if (!s.open || s.first || look.end === s.face) return look.holes(s, i, l); // preserve the observed gable
      const all = look.holes({ ...s, face: 'front' }, i, l); if (!old) return all;
      if (i > 0) return all.filter((_, k) => dice(h.seed, 110 + k + i * 9) < 0.7);
      return l > 4 ? [{ u: l * (dice(h.seed, 109) - 0.5) * 0.5, half: 0.22, y0: 1.6, y1: 2.1, pane: 'dark' }] : [];
    },
  };
}
/** What a house is made from: its plan, its looks, and how much of a deep plot its front part takes. */
const rearStoreys = (h: House) => Math.max(1, h.floors - 1 - (dice(h.seed, 99) < 0.4 ? 1 : 0));
/** Derive both volumes from the same boundary. Keep the existing opening
 * generator on exposed walls, with no second street door at the internal join. */
function earlyWings(h: House, ring: P[], look: Look) {
  const form = look.formEarly, rear = form?.rear;
  if (!rear) return;
  const rooms = look.holes;
  const front: Look = { ...look, roof:{ ...look.roof, flushEnd:2 },
    holes: (side,i,l)=>side.edge===2 ? [] : rooms(side,i,l) };
  const floors = look.floors.slice(0,rear.storeys);
  const last = floors.length-1;
  const height = floors.reduce((a,b)=>a+b,0);
  const clearance = Math.max(0,...(h.land?.slice(1).flat() ?? []))+.72;
  floors[last] = Math.max(last ? 2.26 : 2.59, floors[last]+Math.max(-rear.drop,clearance-height));
  const back: Look = {
    ...look, floors, room:0, door:undefined,
    roof: { ...look.roof, form:rear.roof, shedBack:rear.roof==='shed', flushEnd:0, over:.23,
      tile:form.use==='converted' || form.use==='farm' ? 'tileOld' : look.roof.tile },
    holes: (side,i,l)=>side.edge===0 ? [] : rooms(side,i,l)
  };
  return [
    {ring:part(ring,0,0,1,rear.at),look:front},
    {ring:part(ring,0,rear.at,1,1),look:back},
  ];
}

function plan(h: House, year: number, ground?: Ground) {
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  const ring = h.outline ? h.outline.slice() as P[] : [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)], style = styleOf(h, year), four = ring.length === 4;
  let look = isHall(h, year) ? hall(h) : isPavilion(h, year) ? pavilion(h) : year === 650 ? reused(h, ground) : style === 'roman' ? roman(h, ground) : style === 'andalusi' ? andalusi(h) : style === 'medieval' ? medieval(h, year) : style === 'farm' ? farm(h, year) : style === 'modest' ? aproned(modest(h, year), h, year < 1800 ? 0 : 0.16) : style === 'iron' ? aproned(iron(h, year), h, 0.4) : style === 'villa' ? villa(h, year) : block(h, year);
  if ((year === 1185 && h.plot1000) || (year === 1500 && h.plot1185 && h.kind === 'court')) {
    // Even the halves share the parent's footing. An undivided courtyard retains its
    // inward roof and lower storey, with openings and timberwork from the new frontage.
    if (h.plot1000) look.base = andalusiBase(h.plot1000.seed, !!h.plot1000.from650);
    if (h.kind === 'court') {
      const earlier = andalusi(h);
      look.floors = [earlier.floors[0], ...look.floors.slice(1)];
      look.roof = { ...earlier.roof, tile: look.roof.tile };
    }
  }
  look = dressed(look, h, year, doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w));
  if (!isHall(h, year) && !isPavilion(h, year)) look = faced(look, h, style);
  look = besideCasaMedieval(numberEight(twoFaced(look, h, year, ring, landBy(h)), h, year), h, year);
  look.generatedWindows = !h.front && !h.streetWalls?.length;
  if (look.generatedWindows && !h.lidar && !h.courts && (year===100 || year===650 || year===1000)) {
    look.early = year;
    if (year===1000) look.wall = pick(['limeFaint','limeSand','white','plaster','wall','limeCream','limeWarm'],h.seed);
    const form = earlyForm(h,year,i=>dice(h.seed,i));
    if (form) {
      look.formEarly = form;
      const { means, use } = form;
      const heights = look.floors.slice();
      const last = heights.length-1;
      // Preserve the trading floor, including its stepped thresholds. A
      // modest upstairs room can be lower than a full reception room.
      const change = means==='substantial' ? .34 : means==='modest' ? -.23 : 0;
      heights[last] = Math.max(last ? 2.35 : year===1000 ? 2.63 : 3.32, heights[last]+change);
      if (use==='workshop' && last) {
        heights[0] += .2;
        // A light above the wide opening of an uphill shop (Correia, p.105).
        // Keep the doorway and any adjacent domestic bays on their old axes.
        if (form.grade>.65) {
          const rooms = look.holes;
          look.holes = (side,i,l)=>{
            const row = rooms(side,i,l);
            if (!side.first || i!==1) return row;
            const shops = rooms(side,0,l).filter(o=>o.pane==='taberna');
            const rest = row.filter(o=>!shops.some(b=>Math.abs(b.u-o.u)<.01));
            return rest.concat(shops.map(b=>({u:b.u,half:Math.min(.5,b.half*.58),
              y0:.62,y1:1.28,pane:'dark' as const}))).sort((a,b)=>a.u-b.u);
          };
        }
      }
      if (use==='cookshop') heights[0] += .36;
      look.floors = heights;
      look.roof = { ...look.roof, form:form.roof, pitch:form.pitch,
        over:means==='substantial' ? .47 : means==='modest' ? .26 : look.roof.over };
      if (use==='farm') look.base = ['rough',.64];
      if (use==='residence' && year===100 && means==='substantial') look.base = ['red',1.08];
      if (use==='converted' && means==='modest') look.wall = 'limeWarm';
    }
  }
  const flight = flightRoof(h,year);
  if (flight) {
    look = { ...look, flight, dormer:false, chimneys:0 };
    if (flight.eaves!=null && flight.pitch!=null) {
      // The long row turns onto edge four. The single Comércio dormer faces edge zero.
      const height=flight.eaves-h.floor, original=look.floors.reduce((a,b)=>a+b,0);
      look = { ...look, floors:look.floors.map(f=>f*height/original),
        roof:{...look.roof,form:flight.parallelEaves?'eaves':'hip',
          hipEdges:flight.parallelEaves?undefined:[0,1,4],pitch:flight.pitch,rise:2.65} };
    }
  }
  if (year===2026 && h.streetWalls) {
    // Keep the surveyed roof and the unobserved returns. Do not superimpose a
    // second, procedural set of projecting decoration on the street elevation.
    const paint = h.streetWalls.find(v=>v.volume===0)?.walls[0]?.wall ?? look.wall;
    look = { ...look, streetGround:ground, wall:paint, low:paint, topWall:undefined, jetty:0, setback:false,
      belts:undefined, corners:undefined, cornice:undefined, parapet:false, dormer:false, chimneys:0 };
  }
  if (h.land && !look.terrace && (style === 'modest' || style === 'iron' || style === 'villa' || style === 'block')) look.lower = true;
  if (h.land) { look.land = landBy(h); look.door = doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w); look.room = h.room; if (entryAt(h.front, year, h.w) != null) look.seenDoors = h.front?.pavementDoors ? 'pavement' : true; }
  if (h.fitEntry && ground) {
    look.fitEntry=true;
    look.land=(x,z)=>ground(x,z)-h.floor;
    // At the deep shop on the inner bend the old parcel climbs the cliff.
    // Keep the rear eaves above it without lifting the threshold off the road.
    const rise=Math.max(...ring.slice(2).map(([x,z])=>ground(x,z)-h.floor));
    const extra=rise+1.35-look.floors.reduce((a,b)=>a+b,0);
    if(extra>0) look.floors=look.floors.map(f=>f+extra/look.floors.length);
  }
  const landing=year===2026 ? h.front?.gardenWall?.landing : undefined;
  if (landing!=null) {
    const land=look.land;
    look.land=(x,z)=>Math.max(landing-h.floor,land?.(x,z) ?? 0);
    look.lower=false;
  }
  const measured = year === 2026 ? h.front?.profile?.measured : undefined;
  const skirt = look.mansard?.skirt && measured?.roof.groups.length===1 && !measured.roof.caps;
  if (measured && !look.setback && (!look.mansard || skirt) && !h.lidar && measured.outline.length === ring.length &&
      measured.outline.every(([x,z],i)=>Math.hypot(x-ring[i][0],z-ring[i][1])<.01)) {
    // Roof planes are local to vertex zero, so a change of front invalidates them too.
    look = { ...look, roof: { ...look.roof, compound: measured.roof }, dormer:false, boxDormers:undefined, chimneys:0 };
    return { ring, style, look, court:false, cut:1 };
  }
  if (year === 2026 && h.lidar) {
    // Fit storey heights to the eaves without moving the doorway or the
    // footings. Keep enough wall over every window, even on a short storey.
    const { eaves, ridge } = h.lidar, available = (h.lidar.openingEaves ?? eaves) - h.floor, minimum = 2.45;
    const extra = look.floors.map(f => Math.max(0.1, f - minimum)), total = extra.reduce((a, b) => a + b, 0);
    let floors = extra.map(w => minimum + (available - minimum * extra.length) * w / total);
    const walls = h.streetWalls?.find(v=>v.volume===0)?.walls;
    if (walls) {
      const observed = walls.map(w=>({...w,rows:w.rows?.flatMap(r=>Array<typeof r>(r.repeat??1).fill(r))}));
      const weights = observed.find(w=>w.edges.includes(0))?.rows?.map(r=>r.weight??1);
      if (weights?.length===floors.length) {
        const sum=weights.reduce((a,b)=>a+b,0);
        floors=weights.map(w=>available*w/sum);
      }
      const old=look.holes;
      look={...look,holes:(s,i,l)=>{
        const spec=observed.find(w=>w.edges.includes(s.edge!));
        if (!spec) return old(s,i,l);
        const row=spec.rows?.[i];
        if (!row) return [];
        return streetOpenings(spec.pattern,row.bays,-l/2,l/row.bays.length,0,floors[i]).map(({u,half,y0,spring,rise,c}):Hole=>({
          u,half,y0,y1:spring,rise,pane:c==='d'?'door':c==='s'?'shop':c==='g'||c==='v'?'lattice':c==='r'?'shutter':'sash',
        }));
      }};
    }
    const roof: Roof = ridge === eaves
      ? { form: 'flat', over: 0.07, pitch: 0, tile: 'gravel' }
      : { ...look.roof, ...(look.roof.form === 'flat' ? { form: 'hip', tile: 'tile', pitch: 0.4, over: 0.24 } : {}), rise: ridge - eaves };
    // A continuous measured roof takes precedence over an invented cut
    // or setback. Manually modelled elevations are excluded in the bake.
    look = { ...look, floors, roof, setback: false };
    // Visit Coimbra, frames 352–420, and DGT. See review/centre-flights.md.
    // Only the surveyed front of this plot, with the original simple roof.
    if (h.seed===1682433389 && !h.front && !h.streetWalls && !h.lidar.parts &&
        !h.lidar.compound && !h.lidar.planes && !h.lidar.parapets &&
        eaves===50.3 && ridge===52.7 && ring[0][0]===-271.2 && ring[0][1]===-58.6 &&
        ring[1][0]===-275.3 && ring[1][1]===-47.6 && ring.length===7 &&
        ring[6][0]===-261.2 && ring[6][1]===-58.6) {
      look = { ...look, dormer:false, chimneys:0, jetty:0,
        surveyedBoxes:{centres:[-3.74,-.2,3.8],inset:2.1,back:3.34,cap:52.36} };
    }
    // Procedural dormers assume the ridge is centred and parallel to the
    // street. A measured ridge need satisfy neither assumption.
    if (h.lidar.parapets || h.lidar.compound || h.lidar.planes || h.lidar.parts?.some(w => w.planes)) {
      roof.parapets = h.lidar.parapets;
      roof.planes = h.lidar.planes;
      roof.compound = h.lidar.compound;
      if (roof.compound || roof.parapets) look = { ...look, chimneys: 0 };
      look = { ...look, jetty: 0, dormer: false, boxDormers: undefined, parapet: false, terrace: false };
    }
    return { ring, style, look, court: false, cut: 1 };
  }
  if (h.courts || (year===2026 && h.front?.profile?.fullDepth)) return { ring, style, look, court: false, cut: 1 };
  if (look.formEarly) return { ring, style, look, court:look.formEarly.use==='residence', cut:1 };
  // A low wing facing the uphill yards can run into the slope on both
  // the Calçada and its continuation, Rua de Coruche.
  const uphill = h.at[1] > 20 ? h.at[1] < 182 && onCalcada(h)
    : h.at[1] > -181 && h.at[0] > -290 && h.at[0] < -275;
  if (year === 1500 && four && h.land && uphill &&
      h.turn > 240 && h.turn < 310 && (h.kind === 'house' || h.kind === 'shop')) {
    const low = rearStoreys(h);
    const rise = Math.max(...h.land.slice(2).flat());
    if (look.floors.slice(0,low).reduce((a,b)=>a+b,0) < rise+1.9)
      return { ring, style, look, court:false, cut:1 };
  }
  return { ring, style, look, court: four && Math.min(h.w, h.d) >= 7.5 && (h.kind === 'domus' || h.kind === 'court'), cut: four && !look.second && !look.setback && !look.terrace && !look.retained && !h.open && h.d > 10.5 && style !== 'block' && h.floors > 1 && dice(h.seed, 95) < 0.45 ? mix(0.58, 0.72, dice(h.seed, 96)) : 1 };
}
/** Finishes after applying both the generated style and any dated observations. */
export function facadeMaterials(h: House, year: number) {
  const { wall, low, topWall, band, frame, belts, corners, cornice } = plan(h, year).look;
  return { wall, low: low ?? wall, top: topWall ?? wall, band, frame, belts, corners, cornice };
}
// The stored datum is on the medium terrain grid. Across the two steep
// bends the triangles of the other grids differ by more than a riser.
// Locate the threshold at the same half-metre sample as doorstep().
// Only the local copy follows the rendered ground. The survey stays fixed.
function atEntry(h: House, year: number, ground?: Ground): House {
  if (!h.fitEntry || !ground || !h.outline) return h;
  const [[x,z],[a,b]]=h.outline;
  const span=Math.hypot(a-x,b-z), dx=(a-x)/span, dz=(b-z)/span;
  const u=span/2+doorOf(h,year,span);
  const floor=ground(x+u*dx-.5*dz,z+u*dz+.5*dx)+.17;
  return { ...h, floor, foot:Math.min(h.foot,floor) };
}

/** The doors of a house's ground floor: where (half a metre before the wall), how high over the sea, whether in the front it is entered by; and of those there the steps: how high the last stands over the land, how far out they come. For the tests. */
export function doorways(kit: MeshKit, h: House, year: number, ground?: Ground) {
  h = atEntry(h,year,ground);
  const { ring, look, court: yard, cut } = plan(h, year, ground);
  const walls=year===2026 && h.streetWalls?.find(v=>v.volume===0)?.walls;
  if(walls && walls.some(w=>w.rows?.some(r=>r.atGrade))) {
    const top=h.podium ?? look.floors.reduce((a,b)=>a+b,h.floor);
    const base=h.podium ? Math.max(h.foot-1,Math.min(h.floor,top-3.1)) : h.floor;
    return walls.flatMap(w=>w.edges.flatMap(edge=>{
      const [x,z]=ring[edge], [a,b]=ring[(edge+1)%ring.length], len=Math.hypot(a-x,b-z);
      const f=facade(kit,x,z,(z-b)/len,(a-x)/len);
      return streetRows(f,w,0,len,h.foot-1,base,top,ground).flatMap(({row,holes})=>
        row.atGrade ? holes.filter(o=>'dsgp'.includes(o.c)).map(o=>{
          const p=f.at(o.u,o.y0,.5);
          const pane:Pane=o.c==='s' ? 'shop' : o.c==='g' ? 'lattice' : o.c==='p' ? 'dark' : 'door';
          return {x:p.x,z:p.z,y:p.y,pane,front:edge===0,out:[f.out.x,f.out.z] as P,steps:undefined};
        }) : []);
    }));
  }
  const main = roofParts(h,year)?.[0];
  const early = earlyWings(h,ring,look);
  if (early) {
    return early.flatMap(({ring,look},k)=>sidesOf(kit,ring,h.turn,h.joined).flatMap(s=>{
      if (s.party) return [];
      const all = fit(look,s,0);
      return all.filter(isDoor).map(o=>{
        const p = s.f.at(leafCentre(o),0,.5), front = k===0 && s.first;
        return {x:p.x,z:p.z,y:h.floor+o.y0,pane:o.pane,front,out:[s.f.out.x,s.f.out.z] as P,
          steps:front ? doorstep(s,o,h.floor,look,all) : undefined};
      });
    }));
  }
  const sides = main ? volumeSides(kit,h,main) : sidesOf(kit, cut < 1 && !yard ? part(ring, 0, 0, 1, cut) : galleryRing(ring,look), h.turn, h.joined, h.open);
  return sides.filter((s) => !s.party && standingWall(h, look, s)).flatMap((s) => { const { look: face, offset } = elevation(look, s), all = fit(face, s, 0); return all.filter(o=>isDoor(o) && !(look.retained && o.pane === 'shutter')).map((o) => { const p = s.f.at(leafCentre(o), 0, 0.5); return { x: p.x, z: p.z, y: h.floor + offset + o.y0, pane: o.pane, front: s.first, out: [s.f.out.x, s.f.out.z] as P, steps: s.first && o.pane !== 'stall' ? doorstep(s, o, h.floor, look, all) : undefined }; }); });
}
// A demolished wing has no doors or windows. Keep the outline indices for the surviving walls.
function standingWall(h: House, look: Look, side: Side) {
  return !look.retained || side.first || (look.retained === 'level' && side.edge != null && !!h.front?.sides?.[side.edge]);
}
// A courtyard can turn twice under a single tall wing. A cut parallel to the
// street would bridge the courtyard, so reuse a circuit of existing vertices.
function upperCircuit(h: House, year: number, ring: P[], look: Look) {
  const path = year === 2026 && look.setback && !look.second && !h.courts && look.floors.length > 1
    ? h.front?.setbackPath : undefined;
  if (!path || path.length < 3 || path.some(i=>!Number.isInteger(i) || !ring[i])) return;
  const n = ring.length;
  const gaps = path.map((i,k)=>(path[(k+1)%path.length]-i+n)%n);
  if (gaps.includes(0) || gaps.reduce((sum,d)=>sum+d,0)!==n) return;
  const outline = path.map(i=>ring[i]);
  // A chord across a notch would leave an unsupported wall outside the plot.
  for (const [k,d] of gaps.entries()) if (d > 1) {
    const [x,z] = outline[k], [a,b] = outline[(k+1)%path.length];
    const side = ([u,v]:P)=>(a-x)*(v-z)-(b-z)*(u-x);
    if (side(ring[(path[k]+1)%n]) < -1e-6) return;
    for (let i=0;i<n;i++) {
      const p=ring[i], q=ring[(i+1)%n];
      if (side(p)*side(q)>=0) continue;
      const across=(u:number,v:number)=>(q[0]-p[0])*(v-p[1])-(q[1]-p[1])*(u-p[0]);
      if (across(x,z)*across(a,b)<0) return;
    }
  }
  const first = look.floors.length - clamp(h.front?.setbackLevels ?? 1,1,look.floors.length-1);
  const open: NonNullable<House['open']> = [];
  for (const [k,i] of path.entries()) {
    const span=h.open?.find(e=>(typeof e==='number'?e:e[0])===i);
    if (gaps[k]>1 || i===0 || typeof span==='number') open.push(k);
    else if (span) open.push([k,span[1],span[2]]);
  }
  const style: Look = { ...look, wall:look.topWall ?? look.wall, topWall:undefined, floors:look.floors.slice(first),
    land:undefined, lower:false, base:undefined, low:undefined, sideBase:undefined,
    holes(s,i,length) {
      const edge=path[s.edge ?? 0];
      return look.holes({...s,edge,first:edge===0},first+i,length);
    } };
  return { path, outline, open, first, style };
}
// Local survey coordinates stay attached to the original front after the plot is rotated.
function fromFront(ring: readonly P[], along:number, inward:number): P {
  const [[x,z],[a,b]]=ring, length=Math.hypot(a-x,b-z);
  const c=(a-x)/length, s=(b-z)/length;
  return [x+c*along+s*inward,z+s*along-c*inward];
}
function onSlab(p:P, ring:readonly P[]) {
  return inside(ring,...p) || ring.some(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length], dx=a-x, dz=b-z;
    const t=clamp(((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz),0,1);
    return Math.hypot(p[0]-x-t*dx,p[1]-z-t*dz)<.06;
  });
}
/** Offsets measured from the same outline on every floor, never accumulated.
 * Keep the original edge numbers for the window schedule and the audit. */
function terraces(h:House, year:number, ring:P[], look:Look) {
  const tiers=year===2026 && !roofParts(h,year) && !h.courts && !look.opposite ? h.front?.tiers : undefined;
  if (!tiers?.length || tiers[0].first!==0) return;
  const length=(a:P,b:P)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const result=[];
  for (const [j,{first,inset,jog,rails,plan}] of tiers.entries()) {
    const end=tiers[j+1]?.first ?? look.floors.length;
    if (!Number.isInteger(first) || first>=end || end>look.floors.length || inset.length!==ring.length ||
        inset.some((v,i)=>!Number.isFinite(v) || (j ? v<tiers[j-1].inset[i] : v!==0))) return;
    const offsets=inset.map(v=>-v);
    const outline=first ? grown(ring,offsets) : ring;
    // A folded edge or a vanishing wing needs a different decomposition.
    if (outline.some(([x,z],i)=>{
      const k=(i+1)%ring.length, a=ring[i], b=ring[k];
      return (outline[k][0]-x)*(b[0]-a[0])+(outline[k][1]-z)*(b[1]-a[1])<.6*length(a,b);
    })) return;
    let open=h.open;
    const path=ring.map((_,k)=>k);
    if (plan) {
      // An irregular deck can lose an entire wing. Map the remaining walls to
      // their surveyed openings even when the new corner has extra facets.
      if (!first || jog || plan.length<3 || plan[0][2]!==0 ||
          plan.some(([x,z,k])=>!Number.isFinite(x+z) || !Number.isInteger(k) || k< -1 || k>=ring.length)) return;
      const slab:P[]=result[j-1].outline;
      const points=plan.map(([x,z])=>fromFront(ring,x,z));
      if (points.some((p,i)=>{
        const b=points[(i+1)%points.length];
        return length(p,b)<.3 || !onSlab(p,slab) || !onSlab(lerp(p,b,.5),slab);
      })) return;
      outline.splice(0,outline.length,...points);
      path.splice(0,path.length,...plan.map(p=>p[2]));
      open=path.flatMap((id,k)=>id>0 && look.sideBase?.[id] ? [k] : []);
    }
    const span=length(outline[0],outline[1]);
    if (jog) {
      const [width,depth]=jog;
      if (!first || width<1 || width>span-1 || depth<=0 || depth>=length(outline[1],outline[2])-.5) return;
      const split=jog[2]==='left' ? width/span : 1-width/span;
      const front=lerp(outline[0],outline[1],split);
      const back=grown(ring,offsets.map((v,k)=>k ? v : v-depth));
      const corner=lerp(back[0],back[1],split);
      if (jog[2]==='left') outline.splice(0,1,back[0],corner,front);
      else outline.splice(1,1,front,corner,back[1]);
      path.splice(1,0,-1,0);
      open=h.open?.map(e=>typeof e==='number' ? (e ? e+2 : e) : [e[0] ? e[0]+2 : 0,e[1],e[2]]);
    }
    const original=(k:number)=>path[k] ?? -1;
    const leftWidth=jog ? (jog[2]==='left' ? jog[0] : span-jog[0]) : span;
    const shift=(k:number)=>jog && k===2 ? leftWidth/2 : jog && k===0 ? (leftWidth-span)/2 : 0;
    const style:Look={...look, wall:tiers[j].wall ?? look.wall, floors:look.floors.slice(first,end),
      raisedCoping:tiers[j].raisedCoping ?? (end===look.floors.length ? look.raisedCoping : undefined),
      facingPanels:look.facingPanels?.flatMap(p=>{
        const edge=plan || (jog && p.edge) ? path.indexOf(p.edge ?? 0) : p.edge;
        if (edge===-1) return [];
        return [{...p,edge,levels:p.levels.map(i=>i-first).filter(i=>i>0 && i<=end-first)}];
      }),
      ...(first ? {land:undefined,lower:false,base:undefined,low:undefined,colonnade:undefined} : {}),
      ...(end<look.floors.length ? {roof:{form:'flat' as const,pitch:0,tile:'gravel',over:0},cornice:undefined} : {}),
      sideBase:look.sideBase && Object.fromEntries(path.flatMap((id,k)=>{
        const side=look.sideBase?.[id];
        return side ? [[k,side]] : [];
      })),
      holes(s,i,l) {
        const k=s.edge ?? 0, edge=original(k);
        if (edge<0) return [];
        const split=jog && edge===0, offset=shift(k);
        const row=look.holes({...s,edge,first:edge===0},first+i,split ? span : l);
        return !split ? row : row.filter(o=>Math.abs(o.u-offset)<l/2).map(o=>({...o,u:o.u-offset,
          rail:o.rail && [o.rail[0]-offset,o.rail[1]-offset] as const}));
      }
    };
    result.push({first,outline,style,open,rails,planters:tiers[j].planters,eavesEdges:tiers[j].eavesEdges,caps:tiers[j].caps,path,shift});
  }
  return result;
}

/** A lower wing can have tiled slopes even when the centre rises through the deck. */
function wingCaps(kit:MeshKit,h:House,ring:P[],outline:P[],level:number,look:Look,detail:Detail,
  caps:NonNullable<NonNullable<House['front']>['tiers']>[number]['caps']) {
  for (const {box:[a,b,c,d],rise,form='hip',tile='tile',bellHeight,clerestory} of caps ?? []) {
    if (!(rise>0 && c>a && d>b)) continue;
    const plan=[[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>fromFront(ring,u,v));
    if (plan.some((p,i)=>!onSlab(p,outline) || !onSlab(lerp(p,plan[(i+1)%4],.5),outline))) continue;
    const sides=sidesOf(kit,plan,h.turn,undefined);
    let at=level+.023;
    // A band of high windows above a low retail entrance, under its own roof.
    if (clerestory && clerestory[0]>.6 && clerestory[1]>0 && c-a>1) {
      const {f,l}=sides[0], e=clerestory[0], panes=clamp(Math.round(clerestory[1]),1,32);
      const w=l/2-.16;
      kit.material=look.wall;
      f.block(-l/2,l/2,at-.05,at+e,-(d-b),0);
      kit.material='glass';
      f.panel(-w,w,at+.43*e,at+.89*e,.025);
      kit.material=look.band;
      for (let i=0;i<=panes;i++) {
        const u=mix(-w,w,i/panes);
        f.block(u-.037,u+.037,at+.43*e,at+.89*e,0,.052);
      }
      at+=e;
    }
    if (bellHeight && bellHeight>1 && c-a>1) {
      const {f,l}=sides[0], e=bellHeight, w=l/2;
      kit.material=look.band;
      for (const x of [-w,w-.26]) f.block(x,x+.26,at,at+e,-(d-b),.04);
      f.block(-w-.1,w+.1,at+e-.24,at+e,-(d-b)-.05,.08);
      f.block(-w-.12,w+.12,at,at+.24,-(d-b),.12);
      if (detail<2) {
        const [x,z]=fromFront(ring,(a+c)/2,(b+d)/2);
        kit.material='iron';
        f.block(-.035,.035,at+e*.29,at+e-.21,-(d-b)/2-.035,-(d-b)/2+.035);
        turned(kit,x,z,[[.07,at+e*.27],[.07,at+e*.37],[.31,at+e*.40],[.21,at+e*.5],[.17,at+e*.67],[.06,at+e*.71]],12);
      }
      at+=e;
    }
    cover(kit,plan,sides,at,{...look, roof:{form,rise,tile,pitch:.4,over:.26,under:look.band}},detail);
  }
}

function tiledLip({f,l}:Side,level:number,look:Look) {
  const {kit}=f, w=l/2;
  kit.material = look.roof.under ?? 'white';
  f.block(-w,w,level-.13,level-.03,0,.29);
  kit.material = 'tile';
  f.block(-w,w,level-.07,level+.025,.28,.34);
  kit.quad(f.at(-w,level+.025,.34),f.at(w,level+.025,.34),f.at(w,level+.105,0),f.at(-w,level+.105,0),UP);
}

function terraceRails(kit:MeshKit, h:House, outline:P[], y:number, rails:readonly (readonly [number,number,number])[], detail:Detail) {
  const sides=sidesOf(kit,outline,h.turn,undefined);
  for (const [edge,start,end] of rails) {
    if (!sides[edge] || start<0 || start>=end || end>1) continue;
    const {l,f}=sides[edge],a=(start-.5)*l,b=(end-.5)*l;
    kit.material='stoneAncaOld';
    f.block(a,b,y-.16,y+.23,-.25,.04);
    kit.material='iron';
    for (const r of [.54,.94]) f.block(a,b,y+r,y+r+.05,-.16,-.09);
    const count=Math.ceil((b-a)/(detail ? 1.8 : .68));
    for (let i=0;i<=count;i++) {
      const u=mix(a,b,i/count);
      f.block(u-.027,u+.027,y+.22,y+.96,-.16,-.09);
    }
  }
}

/** The openings of every wall that is no party wall, storey by storey from the ground floor up, as they come to be drawn. For the tests, and to count windows by. */
export function openings(kit: MeshKit, h: House, year: number, ground?: Ground) {
  const { ring, look } = plan(h, year, ground);
  const wings = roofParts(h,year);
  const steps=terraces(h,year,ring,look)?.map(t=>({...t,sides:sidesOf(kit,t.outline,h.turn,h.joined,t.open)}));
  const circuit = !wings && upperCircuit(h,year,ring,look);
  const raised = circuit && sidesOf(kit,circuit.outline,h.turn,undefined,circuit.open);
  const inner=galleryRing(ring,look);
  const shops=inner!==ring && !wings ? sidesOf(kit,inner,h.turn,h.joined,h.open) : undefined;
  const early = earlyWings(h,ring,look);
  const sections = early ? early.map(v=>({ sides:sidesOf(kit,v.ring,h.turn,h.joined),style:v.look,base:0 }))
    : wings ? wings.map(w => ({ sides: volumeSides(kit,h,w), style: wingLook(h,look,w), base: wingBase(h,w)-h.floor }))
    : [{ sides: sidesOf(kit, ring, h.turn, h.joined, h.open), style: look, base: 0 }];
  return sections.flatMap(({ sides, style, base }) => (style.retained === true ? sides.slice(0, 1) : sides).map((s, k) => {
    const { look: face, offset: shift } = elevation(style, s), offset = shift+base;
    const divided = dividedReturn(face,s);
    return { k, face: s.face, open: !!s.open, free: s.free, l: s.l, levels: face.floors.map((_, i) => face.floors.slice(0, i).reduce((a, b) => a + b, offset)), floors: s.party || !standingWall(h, style, s) ? [] : face.floors.map((_, i) => {
      if (divided) {
        const {higher,lower,height,left} = divided[i];
        const shift = i*height-face.floors.slice(0,i).reduce((sum,h)=>sum+h,0);
        const raised = higher.map(o=>({...o,y0:o.y0+shift,y1:o.y1+shift}));
        return left ? raised.concat(lower) : lower.concat(raised);
      }
      if (i===0 && shops) return fit(face,shops[k],i);
      if (steps && i>0) {
        const t=steps.find(v=>i>=v.first && i<v.first+v.style.floors.length)!;
        return t.sides.flatMap((part,index)=>{
          if (t.path[index]!==k || part.party) return [];
          const offset=t.shift(index);
          return fit(t.style,part,i-t.first).map(o=>({...o,u:o.u+offset,
            rail:o.rail && [o.rail[0]+offset,o.rail[1]+offset] as const}));
        });
      }
      if (!circuit || !raised || i<circuit.first) return fit(face,s,i);
      const upper=raised[circuit.path.indexOf(k)];
      return upper && !upper.party ? fit(circuit.style,upper,i-circuit.first) : [];
    }) };
  }));
}
// After the removal of the roof, a straight gable may remain with its
// balcony and open doorways. Close the cut edges of both faces of the wall.
function retainedGable(side: Side, back: Facade, level: number, look: Look, detail: Detail) {
  const { f, l } = side, { kit } = f, slots = look.shapedEnd!.row;
  const half = l/2, rise = look.roof.rise ?? half*look.roof.pitch;
  if (rise < .1) return;
  const width = Math.min(.51, .32*l/slots.length);
  const holes: Hole[] = [];
  for (const [i,slot] of [...slots].entries()) {
    if (slot === '-') continue;
    const u = .90*l*((i+.5)/slots.length-.5);
    const y1 = Math.min(2.2,rise*(1-(Math.abs(u)+width+look.wide+.1)/half)-.15);
    if (y1 < 1) continue;
    holes.push({ u, half:width, y0:slot==='w' ? .75 : .05, y1, pane:'bare' });
  }
  const span = Math.max(.05,...holes.map(o=>Math.abs(o.u)+o.half+look.wide+.08));
  const lintel = level+rise*(1-span/half), peak = level+rise;
  for (const wall of [f,back]) {
    const apertures = wall===f ? holes : holes.slice().reverse().map(o=>({...o,u:-o.u}));
    row(wall,span*2,level,level,lintel,apertures,look.wall,{...look,empty:true,deep:.25},0,true);
    kit.material = look.wall;
    kit.tri(wall.at(-span,lintel,0),wall.at(span,lintel,0),wall.at(0,peak,0),wall.out);
    for (const sign of [-1,1]) {
      kit.tri(wall.at(sign*half,level,0),wall.at(sign*span,level,0),wall.at(sign*span,lintel,0),wall.out);
    }
  }
  kit.material = look.band;
  for (const sign of [-1,1]) kit.quad(f.at(sign*half,level,0),f.at(sign*half,level,-.5),f.at(0,peak,-.5),f.at(0,peak,0),UP);
  if (detail!==2 && slots.includes('l') && holes.length) {
    balcony(f,holes[0].u-width-.24,holes.at(-1)!.u+width+.24,level+.035,.55,'iron',look.wall,look.band,detail,look.railFinish);
  }
}
// Render both faces of an exposed wall and its ends. Bricked openings stay sealed.
function retainedWall(kit: MeshKit, h: House, look: Look, side: Side, detail: Detail) {
  const { l } = side;
  const f = side.first && look.wallSection ? colouredWall(side.f,l,look.wall,look.wallSection) : side.f;
  const p = f.at(0,0,-0.5), back = facade(kit,p.x,p.z,-f.out.x,-f.out.z);
  let level = h.floor;
  for (const [i,height] of look.floors.entries()) {
    const front = fit(look, side, i), floor = i ? level : h.foot - 1;
    const rear = front.slice().reverse().map(o=>({ ...o, u:-o.u, balcony:undefined, rail:undefined }));
    const wall = { ...look, deep:0.25, empty:i > 0 };
    row(f,l,level,floor,level+height,front,look.wall,wall,0,detail>0);
    row(back,l,level,floor,level+height,rear,look.wall,wall,0,true);
    level += height;
  }
  kit.material = look.wall;
  for (const sign of [-1,1]) {
    const x = sign*l/2;
    kit.quad(f.at(x,h.foot-1,0), f.at(x,h.foot-1,-0.5), f.at(x,level,-0.5), f.at(x,level,0),f.at(sign,0,0).sub(f.at(0,0,0)));
  }
  if (look.retained === 'level') {
    kit.material = look.band;
    f.block(-l/2,l/2,level-.12,level,-.53,.03);
    const remains=side.edge==null ? undefined : h.front?.wallRemains?.[side.edge];
    if (remains && remains.length>1) {
      // The broken slope is solid masonry, with an exposed top. It carries no tiled roof.
      for (let j=1;j<remains.length;j++) {
        const a=l*((j-1)/(remains.length-1)-.5), b=l*(j/(remains.length-1)-.5);
        const y=level+remains[j-1], z=level+remains[j];
        if (Math.max(y,z)<=level) continue;
        kit.material=look.wall;
        for (const d of [0,-.5]) {
          const normal=d===0 ? f.out : back.out;
          if(y>level) kit.tri(f.at(a,level,d),f.at(a,y,d),f.at(b,z,d),normal);
          if(z>level) kit.tri(f.at(a,level,d),f.at(b,z,d),f.at(b,level,d),normal);
        }
        kit.material=look.band;
        kit.quad(f.at(a,y,0),f.at(b,z,0),f.at(b,z,-.5),f.at(a,y,-.5),UP);
      }
    }
    if (look.shapedEnd?.straight && look.shapedEnd.edge === side.edge) retainedGable(side,back,level,look,detail);
    if (detail!==2) for (const [edge,storey,start,end] of h.front?.wallTies ?? []) {
      if (side.edge !== edge || storey < 1 || storey > look.floors.length || end <= start) continue;
      const y = h.floor + look.floors.slice(0,storey).reduce((a,b)=>a+b,0) - .22;
      const x0 = (Math.max(0,start)-.5)*l, x1 = (Math.min(1,end)-.5)*l;
      kit.material = 'rust';
      f.block(x0,x1,y-.10,y+.10,.01,.15);
      if (detail===0) {
        kit.material = 'iron';
        for (const x of [x0+.2,x1-.2]) f.block(x-.06,x+.06,y-.06,y+.06,.15,.20);
      }
    }
    return;
  }
  const half = l*0.23, peak = level+half*0.55;
  for (const wall of [f,back]) {
    kit.material = look.wall;
    kit.tri(wall.at(-half,level,0),wall.at(half,level,0),wall.at(0,peak,0),wall.out);
    kit.material = look.band;
    wall.block(-l/2,l/2,level-0.18,level,-0.25,0.12);
    for (const sign of [-1,1]) {
      const x = half * sign;
      kit.quad(wall.at(x,level-0.16,0.1),wall.at(x,level,0.1),wall.at(0,peak,0.1),wall.at(0,peak-0.16,0.1),wall.out);
      const u = sign * half * 0.18;
      kit.material = look.band;
      wall.block(u-0.48,u+0.48,level+0.12,level+1.12,-0.02,0.035);
      kit.material = 'dark';
      wall.panel(u-0.38,u+0.38,level+0.21,level+1.03,0.041);
      kit.material = look.band;
    }
  }
  kit.material = look.band;
  for (const sign of [-1,1]) kit.quad(f.at(sign*half,level,0),f.at(sign*half,level,-0.5),f.at(0,level+half*0.55,-0.5),f.at(0,level+half*0.55,0),UP);
}
/** A short landing and stone balusters following the stair down to the yard. */
function gardenStair({f}:Side,o:Hole,y:number,look:Look,run:number,detail:Detail) {
  const {kit}=f, p=f.at(o.u,y,run);
  const top=y+o.y0, low=y+(look.land?.(p.x,p.z) ?? 0), rise=top-low;
  if (rise<.2 || run<1) return;
  const count=Math.ceil(rise/.18), tread=(run-.78)/count, half=o.half+.32;
  kit.material=look.band;
  for(let i=0;i<=count;i++) {
    const floor=top-i*rise/count, depth=.78+i*tread;
    f.block(o.u-half,o.u+half,low-.46,floor,i ? depth-tread : 0,depth);
    if (!detail) for (const u of [o.u-half+.08,o.u+half-.08]) {
      f.block(u-.055,u+.055,floor-.13,floor+.82,depth-.08,depth+.025);
      f.block(u-.08,u+.08,floor-.13,floor+.11,depth-.12,depth+.046);
    }
  }
  for (const u of [o.u-half+.08,o.u+half-.08]) {
    f.block(u-.102,u+.102,top,top+.95,.61,.8);
    f.block(u-.102,u+.102,low-.35,low+.95,run-.12,run+.08);
    f.block(u-.085,u+.085,top+.78,top+.91,0,.78);
    const axis=f.at(1,0,0).sub(f.at(0,0,0));
    kit.beam(f.at(u,top+.85,.75),f.at(u,low+.85,run),.16,.145,axis);
  }
}

/** The street and the house stand at different levels. Keep the grille and
 * garage leaves in the retaining wall, independent of the window rows. */
function gardenWall(kit:MeshKit,h:House,ring:P[],detail:Detail) {
  const {span:[a,b],out,bottom,top,finish,mesh,gates,landing}=h.front!.gardenWall!;
  const {f,l}=sidesOf(kit,ring,h.turn,undefined)[0];
  const left=a-l/2,right=b-l/2, rail=mesh ? 2.04 : 1.09;
  if (landing!=null && landing>bottom) {
    kit.material='slabPale';
    f.block(left,right,bottom,landing,0,out-.1);
  }
  kit.material=finish;
  f.block(left,right,bottom,top,out-.13,out+.13);
  kit.material='stoneOld';
  f.block(left-.03,right+.03,top-.1,top+.035,out-.18,out+.18);
  if (detail===2) return;
  if (mesh) {
    f.block(left,right,top-1.42,top-1.29,out+.12,out+.19);
    f.block(left,left+.37,bottom,top,out+.12,out+.24);
    kit.material='foot';
    f.block(left,right,bottom,bottom+2.32,out+.125,out+.16);
  }
  for (const [u,v] of gates ?? []) {
    kit.material='limeFaint';
    const x=u-l/2,z=v-l/2;
    f.block(x,z,bottom,top-.12,out+.13,out+.21);
    kit.material='limeGrey';
    for (let y=top-.23;y>bottom;y-=.19) f.block(x,z,y-.018,y,out+.21,out+.23);
  }
  kit.material='iron';
  const n=Math.max(1,Math.ceil((b-a)/2.6));
  for (let i=0;i<=n;i++) {
    const u=mix(left,right,i/n);
    f.block(u-.037,u+.037,top,top+rail,out-.04,out+.04);
  }
  for (const y of [mesh ? .97 : .17,rail-.07]) f.block(left,right,top+y,top+y+.055,out-.033,out+.033);
  if (!detail) {
    const count=Math.ceil((b-a)/.19);
    for (let i=1;i<count;i++) {
      const x=mix(left,right,i/count),r=mesh ? .007 : .016;
      f.block(x-r,x+r,top,top+rail+(mesh ? 0 : .09),out-r,out+r);
    }
    if (mesh) for (let y=.18;y<rail;y+=.18) f.block(left,right,top+y,top+y+.013,out-.008,out+.008);
  }
}

/** A gate at a bend belongs to the two wall ends. Use their actual plan
 * positions, including any skew, and follow the paving between both posts. */
function yardGrille(kit:MeshKit, h:House, ring:P[], look:Look, detail:Detail, ground?:Ground) {
  const {corner,end,greenery,arched,plastered}=h.front!.yardGate!;
  const start=ring[corner];
  if (!start) return;
  const dx=end[0]-start[0], dz=end[1]-start[1], l=Math.hypot(dx,dz);
  if (l<1) return;
  const f=facade(kit,start[0]+dx/2,start[1]+dz/2,-dz/l,dx/l);
  const height=([x,z]:P)=>ground?.(x,z) ?? h.floor+(look.land?.(x,z) ?? 0);
  const a=height(start), b=height(end), top=Math.max(a,b)+2.5;
  if (plastered && l>2.5) {
    // At a sloping lane only the sill needs to be level. Both ends of
    // the masonry reach the paving. Leave the actual doorway recessed.
    const left=-l/2, right=l/2, jamb=.14, u=left+jamb, v=u+Math.min(1.62,l*.42);
    const base=Math.max(a,mix(a,b,(v-left)/l)), head=base+2.54;
    const cap=Math.max(head+.74,b+2.5), joint=cap-1.08, bottom=Math.min(a,b)-.32;
    const back=facade(kit,start[0]+dx/2,start[1]+dz/2,dz/l,-dx/l);
    for(const face of [f,back]) {
      const wall=(p:number,q:number,y0:number,y1:number,material:string,d=.11)=>{
        kit.material=material;
        face.block(face===f?p:-q,face===f?q:-p,y0,y1,0,d);
      };
      wall(left,u,bottom,head,'stone',.14);
      wall(v,v+jamb,bottom,head,'stone',.14);
      wall(left,v+jamb,bottom,base+.09,'stone',.155);
      wall(left,v+jamb,head,head+jamb,'stone',.14);
      wall(left,v+jamb,head+jamb,cap,plastered.upper);
      wall(v+jamb,right,bottom,joint,plastered.lower);
      wall(v+jamb,right,joint,cap,plastered.upper);
      const mid=(u+v)/2;
      wall(mid-.02,mid+.02,base+.09,head,'stoneOld',.039);
      for(const [x0,x1] of [[u,mid-.018],[mid+.018,v]]) {
        wall(x0,x1,base+.09,head,plastered.leaves,.043);
        if (!detail) wall(x0+.032,x1-.032,base+1.12,base+1.19,plastered.leaves,.06);
      }
    }
    return;
  }
  if (arched) {
    // One uninterrupted crown, full lower panel and spear points.
    // The number of leaves cannot be inferred from the span between jambs.
    const edge=l/2-.025, base=Math.max(a,b)+.025, bars=Math.max(5,Math.round(l/(detail ? .21 : .145)));
    const rail=(u:number)=>top-.61-.29*(u/edge)**2;
    kit.material='iron';
    f.block(-edge,edge,base,base+.72,-.05,.05);
    f.block(-edge,edge,base+.74,base+.795,-.038,.038);
    for(let k=0;k<=bars;k++) {
      const u=mix(-edge,edge,k/bars), head=rail(u);
      f.block(u-.021,u+.021,base+.68,head+.11,-.023,.023);
      if (k) {
        const v=mix(-edge,edge,(k-1)/bars);
        kit.beam(f.at(v,rail(v),0),f.at(u,head,0),.046,.06,f.out);
      }
      const tip=[f.at(u-.042,head+.1,0),f.at(u+.042,head+.1,0),f.at(u,head+.23,0)] as const;
      kit.tri(...tip,f.out); kit.tri(...tip,f.out.clone().negate());
    }
    return;
  }
  const course=(u:number)=>mix(a,b,u/l+.5);
  kit.material='stoneOld';
  for (const u of [-l/2,l/2]) f.block(u-.08,u+.08,course(u)-.18,top+.06,-.12,.12);
  for (const sign of [-1,1]) {
    const left=sign<0 ? -l/2+.065 : .01, right=sign<0 ? -.01 : l/2-.065;
    const foot=Math.max(course(left),course(right))+.025;
    kit.material='iron';
    f.block(left,right,foot,foot+.47,-.035,.035);
    f.block(left,right,top-.25,top-.2,-.03,.03);
    f.block(left,right,foot+.52,foot+.57,-.03,.03);
    const bars=Math.max(2,Math.ceil((right-left)/(detail ? .22 : .125)));
    for (let i=0;i<=bars;i++) {
      const u=mix(left+.021,right-.021,i/bars);
      f.block(u-.019,u+.019,foot+.42,top,-.02,.02);
    }
  }
  if (greenery) {
    const back=facade(kit,start[0]+dx/2,start[1]+dz/2,dz/l,-dx/l);
    const side: Side={f:back,l,face:'front',first:true,edge:0,party:false};
    for (const x of [.33,.67]) balconyPlant(side,[],x,top,'trailing',detail);
  }
}

/** An ordinary house, in metres from the forum; heights over the sea. `ground`: the land before it, for the shops of a Roman street, whose floors go up the hill with it. */
/** Small fittings are tied to the level of their own facade, including
 * stair landings and the upper street on a sloping plot. */
function facadeFittings(kit:MeshKit,h:House,ring:P[],look:Look,detail:Detail,front:NonNullable<House['front']>) {
  const sides=sidesOf(kit,ring,h.turn,h.joined,h.open);
  const lamp=(f:Facade,u:number,level:number,braced:boolean)=>{
    kit.material='iron';
    f.block(u-.035,u+.035,level-.22,level+.36,0,.085);
    f.block(u-.025,u+.025,level+.045,level+.098,0,.83);
    if (braced && !detail) {
      const normal=f.at(1,0,0).sub(f.at(0,0,0));
      kit.beam(f.at(u,level-.2,.06),f.at(u,level+.066,.55),.038,.052,normal);
    }
    f.block(u-.045,u+.045,level+.09,level+.23,.655,.745);
    f.block(u-.155,u+.155,level+.21,level+.26,.545,.855);
    f.block(u-.21,u+.21,level+.58,level+.65,.49,.91);
    f.block(u-.14,u+.14,level+.65,level+.72,.56,.84);
    kit.material='limeCream';
    f.block(u-.14,u+.14,level+.26,level+.58,.56,.84);
    if (!detail) {
      kit.material='iron';
      for(const x of [u-.14,u+.14]) for(const d of [.56,.84])
        f.block(x-.014,x+.014,level+.25,level+.59,d-.014,d+.014);
    }
  };
  if (front.lantern != null) {
    const {f,l}=sides[0], u=(front.lantern-.5)*l;
    const index=clamp((front.lanternLevel ?? 2)-1,0,look.floors.length);
    const level=h.floor+look.floors.slice(0,index).reduce((a,b)=>a+b,0)+(front.lanternLevel ? (look.floors[index] ?? 0)*.37 : 0);
    lamp(f,u,level,!!front.lanternLevel);
  }
  for(const item of front.fittings ?? []) {
    const s=sides[item.edge];
    if (!s || s.party || item.at<0 || item.at>1) continue;
    const {f,l}=s, {look:wall,offset}=elevation(look,s);
    const base=h.floor+offset+wall.floors.slice(0,item.level-1).reduce((a,b)=>a+b,0);
    const z=base+item.height, u=l*(item.at-.5);
    if(item.kind==='lamp') lamp(f,u,z,true);
    if(item.kind==='unit') {
      kit.material='ironWhite';
      f.block(u-.39,u+.39,z,z+.58,.03,.44);
      if(detail) continue;
      kit.material='lead';
      f.block(u-.38,u+.16,z+.03,z+.55,.44,.46);
      kit.material='iron';
      const p=(j:number)=>f.at(u-.11+.236*Math.cos(j*Math.PI/9),z+.29+.236*Math.sin(j*Math.PI/9),.475);
      for(let j=0;j<18;j++) kit.beam(p(j),p(j+1),.029,.025,f.out);
      for(let k=0;k<8;k++) f.block(u-.35,u+.135,z+.06+.064*k,z+.077+.064*k,.463,.472);
      for(const x of [u-.31,u+.27]) f.block(x,x+.05,z-.062,z,0,.427);
    }
    if(item.kind==='dish') {
      kit.material='iron';
      f.block(u-.032,u+.032,z-.21,z,.02,.37);
      const p=(i:number)=>f.at(u+.302*Math.cos(Math.PI*i/10),z+.36*Math.sin(Math.PI*i/10),.34-.155*Math.sin(Math.PI*i/10));
      kit.material='white';
      for(let j=0;j<20;j++) {
        const a=f.at(u,z,.265);
        kit.tri(a,p(j),p(j+1),f.out);kit.tri(a,p(j),p(j+1),f.out.clone().negate());
      }
    }
    if(item.kind==='pot') {
      kit.material='tile';
      f.block(u-.135,u+.135,z,z+.195,.185,.445);
      kit.material='shutter';
      f.block(u-.147,u+.147,z+.19,z+.34,.166,.47);
      if(!detail) for(const sign of [-1,1]) {
        kit.beam(f.at(u,z+.24,.3),f.at(u+.195*sign,z+.48,.435),.068,.064,f.out);
        kit.beam(f.at(u+.129*sign,z+.25,.38),f.at(u+.17*sign,z-.07,.565),.044,.052,f.out);
      }
    }
  }
  const top=h.floor+look.floors.reduce((a,b)=>a+b,0);
  for(const k of front.roundTrim ?? []) {
    const a=sides[(k+sides.length-1)%sides.length],b=sides[k];
    if(!a || !b || a.party || b.party) continue;
    const corner=b.f.at(-b.l/2,0,0);
    const normal=(t:number)=>a.f.out.clone().lerp(b.f.out,t).normalize();
    const round=(y0:number,y1:number,r:number)=>{
      const p=(t:number,y:number)=>corner.clone().addScaledVector(normal(t),r).setY(y);
      for(let j=0;j<10;j++) kit.quad(p(j/10,y0),p(j/10,y1),p((j+1)/10,y1),p((j+1)/10,y0),normal((j+.5)/10));
    };
    kit.material=front.corners ?? look.band;
    round(h.foot-.15,top,.18);
    for(const [s,sign] of [[a,1],[b,-1]] as const) {
      const p=sign*s.l/2;
      s.f.block(Math.min(p,p-sign*.285),Math.max(p,p-sign*.285),h.foot-.15,top,.024,.18);
    }
    for(const d of [.09,.22,.93]) round(top-d-.063,top-d,.224);
  }
}

// The Tombo lists an alpendre at no. 47. Its projection, tiled cover and
// timber brackets are conjectural. Keep the whole walking surface clear.
function calcadaPorch(kit: MeshKit, h: House, detail: Detail) {
  const [[x,z],[a,b]] = h.outline!;
  const length = Math.hypot(a-x,b-z), side = length/2-.055;
  const f = facade(kit,(x+a)/2,(z+b)/2,(z-b)/length,(a-x)/length);
  const y = h.floor, fall = .34, depth = 1.14;
  const at = (u:number, d:number, offset=0) => f.at(u,y+2.94-fall*d+offset,d);
  kit.material = 'timber';
  kit.quad(at(-side,0,-.085),at(side,0,-.085),at(side,depth,-.085),at(-side,depth,-.085),DOWN);
  f.block(-side,side,y+2.44,y+2.55,depth-.08,depth);
  for (const sign of [-1,1]) {
    const u = sign*(side-.14);
    kit.beam(at(side*sign,0,-.045),at(side*sign,depth,-.045),.065,.10,UP,[false,true]);
    if (detail<2) {
      f.block(u-.07,u+.07,y+1.93,y+2.57,0,.105);
      f.block(u-.065,u+.065,y+2.37,y+2.49,.04,1.04);
      kit.beam(f.at(u,y+1.98,.075),f.at(u,y+2.42,.84),.095,.11,UP);
    }
  }
  kit.material = 'tileOld';
  kit.quad(at(-side,0),at(side,0),at(side,depth),at(-side,depth),UP);
  if (!detail) {
    for(let i=0;i<17;i++) {
      const u = side*((i+.5)/8.5-1);
      kit.beam(at(u,0,.005),at(u,depth+.025,.005),.065,.047,UP,[false,true]);
    }
  }
}

export function buildHouse(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  h = atEntry(h,year,ground);
  if (year === 2026 && h.outline && h.podium != null) {
    if (ground) pavedToWall(kit,h,year,h.outline,ground,detail);
    return upperFloors(kit,h,detail,ground);
  }
  const { ring, style, look, court: yard, cut } = plan(h, year, ground);
  if (year === 1500 && h.seed === 1532000002 && h.outline) calcadaPorch(kit,h,detail);
  // The snapshot sets the lighting, including a new house of 1873 or a surviving one in 1934.
  if (!look.retained) {
    const rich = h.kind === 'palace' || h.kind === 'tower' || h.kind === 'domus' || h.kind === 'court';
    const hall = isHall(h, year);
    look.candles = { seed: h.seed, rich, share: candleShare(year, rich) * (hall ? 0.28 : 1) };
  }
  if (ground) pavedToWall(kit, h, year, ring, ground, detail);
  if (year===2026 && h.front?.gardenWall) gardenWall(kit,h,ring,detail);
  if (year === 2026 && detail < 2 && h.front) {
    if (h.front.yardGate) yardGrille(kit,h,ring,look,detail,ground);
    if (h.front.lantern!=null || h.front.fittings || h.front.roundTrim)
      facadeFittings(kit,h,ring,look,detail,h.front);
  }
  const steps=terraces(h,year,ring,look);
  if (steps) {
    let level=h.floor;
    for (const {first,outline,style,open,rails,caps,eavesEdges,planters} of steps) {
      level=raise(kit,{...h,open},outline,level,first ? level+1 : h.foot,style,detail);
      if (caps) wingCaps(kit,h,ring,outline,level,style,detail,caps);
      if (rails && detail<2) terraceRails(kit,h,outline,level,rails,detail);
      if (detail<2 && (eavesEdges || planters)) {
        const edges=sidesOf(kit,outline,h.turn,undefined);
        for (const k of eavesEdges ?? []) if (edges[k]) tiledLip(edges[k],level,style);
        for (const [k,u] of planters ?? []) if (edges[k] && u>0 && u<1) {
          const {f,l}=edges[k], x=(u-.5)*l;
          // Sit inside the railing instead of projecting over the street.
          kit.material='clay';
          f.block(x-.45,x+.45,level,level+.35,-.65,-.27);
          kit.material='hedge';
          for (const p of [-.25,0,.25]) f.block(x+p-.17,x+p+.17,level+.35,level+(p ? .65 : .81),-.7,-.21);
        }
      }
      if (first+style.floors.length===look.floors.length) roofRooms(kit,h,year,outline,style,detail,level);
    }
    return;
  }
  const wings=roofParts(h,year);
  if (wings) {
    for (const wing of wings)
      raise(kit, h, wing.ring, wingBase(h,wing), h.foot, wingLook(h,look,wing), detail, h.joined, wing);
    return;
  }
  if (look.retained) {
    for (const side of sidesOf(kit,ring,h.turn,h.joined,h.open)) {
      if (standingWall(h,look,side)) retainedWall(kit,h,look,side,detail);
    }
    return;
  }
  if (h.front?.sideGate && year >= (h.front.from ?? 2026) && detail < 2) {
    const { f, l } = sidesOf(kit, ring, h.turn, h.joined)[0];
    const width = Math.max(0.9, h.front.gateWidth ?? 1.9);
    const start = h.front.sideGate === 'left' ? -l / 2 - width : l / 2;
    // At a wide yard leave the middle driveway open, with masonry below the railings.
    const spans = width > 6 ? 3 : 1;
    for (let i = 0; i < spans; i++) {
      if (i === 1) continue;
      const a = start + i * width / spans, b = a + width / spans;
      const p = f.at((a+b)/2, 0, -0.5);
      const base = ground?.(p.x, p.z) ?? h.floor + (look.land?.(p.x,p.z) ?? 0);
      kit.material = 'stoneOld';
      for (const x of [a + 0.1, b - 0.1]) f.block(x-0.1,x+0.1,base-0.2,base+2.55,-0.65,-0.34);
      if (spans > 1) f.block(a+0.2,b-0.2,base-0.2,base+0.5,-0.61,-0.38);
      if (h.front.gatePanel && spans === 1) {
        kit.material = h.front.gatePanel;
        const mid = (a+b)/2;
        for (const [left,right] of [[a+0.2,mid-0.01],[mid+0.01,b-0.2]])
          f.block(left,right,base+0.025,base+2.42,-0.54,-0.44);
        continue;
      }
      kit.material = 'iron';
      for (const height of [spans > 1 ? 0.52 : 0.2, 2.1, 2.28]) f.block(a+0.2,b-0.2,base+height,base+height+0.055,-0.52,-0.46);
      const count = Math.ceil((b-a-0.46) / (detail === 0 ? 0.14 : 0.27));
      for (let k=0; k<=count; k++) {
        const x = mix(a+0.23,b-0.23,k/count);
        f.block(x-0.021,x+0.021,base+0.05,base+2.44,-0.51,-0.47);
      }
    }
  }
  if (yard) { court(kit, h, ring, look, detail, style === 'andalusi' || !!h.plot1000 || !!h.plot1185); return; }
  if (!h.courts && look.setback && !look.second && look.floors.length > 1) {
    // The penthouse starts behind the cornice. Keep the plot's side boundaries,
    // including the irregular back, and place a shallow terrace below it.
    const tiers = Math.max(1, Math.min(look.floors.length - 1, h.front?.setbackLevels ?? 1));
    const floors = look.floors.slice(0, -tiers), last = floors.length;
    const ledge = h.floor + floors.reduce((a, b) => a + b, 0);
    const circuit = upperCircuit(h,year,ring,look);
    if (circuit) {
      raise(kit,h,ring,h.floor,h.foot,{ ...look,floors,topWall:undefined,chimneys:0,dormer:false,
        roof:{form:'flat',over:0,pitch:0,tile:'gravel'} },detail);
      const bays = h.front?.bayParapets && !circuit.path.includes(0) && h.front.rows?.[last-1];
      if (bays) {
        const {f,l} = sidesOf(kit,ring,h.turn,h.joined,h.open)[0], step=(l-.4)/bays.length;
        const at = (i:number)=>(i-bays.length/2)*step;
        for (const match of bays.matchAll(/w+/g)) {
          const a=at(match.index), b=at(match.index+match[0].length);
          kit.material=look.wall;
          f.block(a,b,ledge-.04,ledge+.48,-.3,0);
          if (detail<2) {
            kit.material='lead';
            f.block(a-.025,b+.025,ledge+.48,ledge+.535,-.33,.025);
          }
        }
      }
      raise(kit,{...h,open:circuit.open,joined:undefined},circuit.outline,ledge,ledge+1,circuit.style,detail);
      return;
    }
    const depth = h.front?.setbackDepth ?? 1.3;
    const inset = (a: P, b: P) => lerp(a, b, Math.min(tiers > 1 ? 0.55 : 0.3, depth / Math.hypot(a[0] - b[0], a[1] - b[1])));
    let attic = [inset(ring[0], ring[ring.length - 1]), inset(ring[1], ring[2]), ...ring.slice(2)];
    const start = clamp(h.front?.setbackStart ?? 0, 0, 0.8), end = clamp(h.front?.setbackEnd ?? 1, start+0.2, 1);
    if (h.front?.wingWall && !start && end < 1 && ring.length === 4 && !depth && !h.open?.length) {
      // Adjoining street wings under separate roofs on one surveyed plot.
      // Keep door and window centres measured along the entire lower wall.
      const length = Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
      for (const right of [false,true]) {
        const a = right ? end : 0, b = right ? 1 : end, offset = (a+b-1)*length/2;
        const wing = part(ring,a,0,b,1);
        raise(kit,h,wing,h.floor,h.foot,{
          ...look, floors: right ? floors : look.floors, wall: right ? h.front.wingWall : look.wall,
          holes(s,i,l) {
            if (!s.first || i>=last) return look.holes(s,i,l);
            return look.holes(s,i,length).filter(o=>Math.abs(o.u-offset)<l/2)
              .map(o=>({ ...o, u:o.u-offset, rail:o.rail ? [o.rail[0]-offset,o.rail[1]-offset] as const : undefined }));
          }
        }, detail, right ? [true,!!h.joined?.[1]] : [!!h.joined?.[0],true]);
      }
      return;
    }
    let upperHouse = h, upperEdges: number[] | undefined;
    let beforeCut = attic;
    const corner = h.front?.setbackCorner == null ? undefined : ring[h.front.setbackCorner];
    const line = year === 2026 ? h.front?.profile?.ledge?.line : undefined;
    if ((corner || line) && !start && end === 1) {
      // Use the existing outline instead of stretching two short side segments.
      // A single straight cut yields a rear block. Reject a cut through two wings.
      const [a,b] = line ?? ring, edges = ring.map((_,i)=>i), pivot = line ? a : corner!;
      const wing = clip(ring,(x,z)=>(z-pivot[1])*(b[0]-a[0])-(x-pivot[0])*(b[1]-a[1]),edges);
      const cut = edges.indexOf(-1);
      if (cut >= 0 && cut === edges.lastIndexOf(-1) && wing.length >= 3 && !edges.includes(0)) {
        beforeCut = ring;
        attic = [...wing.slice(cut),...wing.slice(0,cut)];
        upperEdges = [...edges.slice(cut),...edges.slice(0,cut)];
        upperEdges[0] = 0;
      }
    } else if (end < 1 && attic.length === 4) {
      attic = part(attic,start,0,end,1);
    } else if (start || end < 1) {
      const [a,b] = attic;
      const [x0,z0] = lerp(a,b,start), [x1,z1] = lerp(a,b,end);
      const edges = h.front?.sides ? attic.map((_,i)=>i) : undefined;
      let wing = start ? clip(attic, (x,z) => (x0-x)*(b[0]-a[0]) + (z0-z)*(b[1]-a[1]),edges) : attic;
      if (end<1) wing = clip(wing,(x,z) => (x-x1)*(b[0]-a[0]) + (z-z1)*(b[1]-a[1]),edges);
      if (wing.length >= 3) {
        upperEdges = edges;
        attic = wing;
      }
    }
    // At an ordinary setback the return is shorter too. Rebase its exposed
    // interval before distributing windows, or the last one may fall outside.
    if (!upperEdges && !start && end === 1 && depth > 0 && h.front?.sides && h.open?.some(Array.isArray)) {
      upperEdges = ring.map((_,i)=>i);
      beforeCut = ring;
    }
    // Preserve the surveyed portions of surviving side walls after either cut.
    if (upperEdges) {
      const open: NonNullable<House['open']> = [];
      for (const entry of h.open ?? []) {
        const old = typeof entry === 'number' ? entry : entry[0], k = upperEdges.indexOf(old);
        if (k < 0) continue;
        if (typeof entry === 'number') open.push(k);
        else {
          const p = attic[k], q = attic[(k+1)%attic.length];
          const cut = Math.hypot(p[0]-beforeCut[old][0],p[1]-beforeCut[old][1]);
          const from = Math.max(0,entry[1]-cut), to = Math.min(Math.hypot(q[0]-p[0],q[1]-p[1]),entry[2]-cut);
          if (to > from) open.push([k,from,to]);
        }
      }
      upperHouse = { ...h, open };
    }
    raise(kit, h, ring, h.floor, h.foot, { ...look, floors, topWall: undefined, chimneys: 0, dormer: false, roof: { form: 'flat', over: 0, pitch: 0, tile: line ? 'gravel' : 'tile' } }, detail);
    if (h.front?.setbackRail && detail<2 && depth>0) {
      const {f,l}=sidesOf(kit,ring,h.turn,h.joined,h.open)[0];
      balcony(f,-l/2+.1,l/2-.1,ledge,.12,'iron',look.wall,look.band,detail,h.front.setbackRail);
    }
    if (h.front?.ledgeEaves && detail < 2 && depth > 0) {
      tiledLip(sidesOf(kit,ring,h.turn,h.joined,h.open)[0],ledge,look);
    }
    if ((h.front?.ledgeRails || h.front?.ledgeHeight) && detail < 2) {
      const {f,l} = sidesOf(kit,ring,h.turn,h.joined,h.open)[0];
      const spans = depth > 0 && !start && end === 1 && h.front.ledgeHeight ? [[0,1]] : [[0,start],[end,1]];
      for (const [a,b] of spans) if ((b-a)*l>0.5) {
        const left=(a-.5)*l,right=(b-.5)*l;
        const height=clamp(h.front.ledgeHeight ?? 0,0,look.floors[last]);
        if (h.front.ledgeRails && height>0) {
          kit.material=look.wall;
          f.block(left,right,ledge,ledge+height,-.26,0);
          kit.quad(f.at(left,ledge,-.26),f.at(right,ledge,-.26),f.at(right,ledge+height,-.26),f.at(left,ledge+height,-.26),f.out.clone().negate());
          kit.material=look.band;
          for(const x of [left,right-.19]) f.block(x,x+.19,ledge,ledge+height,-.27,.08);
          for(const y of [ledge+height*.55,ledge+height]) f.block(left,right,y-.095,y+.03,-.28,.115);
        }
        if (h.front.ledgeRails) balustrade(f,left,right,ledge+height,true,look.band);
        else {
          kit.material = look.wall;
          f.block((a-0.5)*l,(b-0.5)*l,ledge,ledge+clamp(h.front.ledgeHeight ?? 0,0,2),-0.26,0);
        }
      }
    }
    // The upper volume starts a fresh local floor count. Keep the street edge
    // of each round window, without repeating entry lights above the cornice.
    const roundLights = look.roundLights?.filter(([i])=>i>last).map(([i,u,edge,pos])=>[i-last,u,edge,pos] as const);
    raise(kit, upperHouse, attic, ledge, ledge + 1, { ...look, wall: look.topWall ?? look.wall, topWall: undefined, floors: look.floors.slice(last), base: undefined, low: undefined, land: undefined,
      roundLights, passage:undefined, entryLights: undefined,
      lower: false, holes: (side, i, length) => {
        if (!upperEdges || side.edge == null) return look.holes(side, last + i, length);
        const edge = upperEdges[side.edge];
        return edge < 0 ? [] : look.holes({ ...side, edge }, last + i, length);
      } }, detail);
    return;
  }
  const early = earlyWings(h,ring,look);
  if (early) {
    for (const section of early) raise(kit,h,section.ring,h.floor,h.foot,section.look,detail);
    return;
  }
  // a deep plot: the house itself in front, a lower part behind it
  if (cut < 1) {
    const left = dice(h.seed, 97) < 0.5, wide = mix(0.5, 1, dice(h.seed, 98));
    raise(kit, h, part(ring, 0, 0, 1, cut), h.floor, h.foot, look, detail);
    const low = rearStoreys(h), back: Look = { ...look, floors: look.floors.slice(0, low), jetty: 0, posts: undefined, chimneys: 0, dormer: false, cornice: undefined, belts: undefined, corners: undefined, seam: undefined, parapet: false, stair: undefined, roof: { ...look.roof, form: 'gable', over: Math.min(0.3, look.roof.over) }, holes: (s, i, l) => s.face === 'front' ? [] : look.holes(s, i, l) };
    raise(kit, h, part(ring, left ? 0 : 1 - wide, cut, left ? wide : 1, 1), h.floor, h.foot, back, detail, [!!h.joined?.[0] && (left || wide > 0.97), !!h.joined?.[1] && (!left || wide > 0.97)]);
    return;
  }
  raise(kit, h, ring, h.floor, h.foot, look, detail);
  roofRooms(kit,h,year,ring,look,detail,h.floor + look.floors.reduce((a,b) => a+b, 0));
}

// A round bay cuts through the main roof. Each frame lies in the tangent
// plane of its own opening, with a reveal deep enough to meet the drum.
function roundBay(kit:MeshKit, x:number, z:number, bay:NonNullable<NonNullable<House['front']>['roundBay']>, foot:number, detail:Detail) {
  const {radius:r,top,peak,sills,finish,dome}=bay;
  const segments=bay.octagonal ? 8 : detail===2 ? 16 : 40;
  const base=dome ? sills[0]-.65 : bay.octagonal ? sills[0]-1.15 : foot-.35;
  kit.material=finish;
  turned(kit,x,z,[[r,base],[r,top]],segments);
  kit.material='stone';
  turned(kit,x,z,[[r,top-.31],[r+.09,top-.22],[r+.19,top-.13],[r+.19,top]],segments);
  if (!dome) turned(kit,x,z,[[r+.05,base],[r+.05,sills[0]-.36],[r+.12,sills[0]-.28],[r+.12,sills[0]-.17],[r,sills[0]-.17]],segments);
  kit.material='tile';
  if (dome) {
    const arc:[number,number][] = Array.from({length:10},(_,i)=>{
      const t=i*Math.PI/18;
      return [(r+.22)*Math.cos(t),top+(peak-top)*Math.sin(t)];
    });
    turned(kit,x,z,arc,segments);
  } else turned(kit,x,z,[[r+.27,top-.04],[r+.27,top+.07],[.04,peak],[0,peak]],segments);
  if (detail===2) return;
  for (const [i,y] of sills.entries()) {
    const height=Math.min(2.42,(sills[i+1] ?? top)-y-.51);
    if (!dome) {
      kit.material='white';
      turned(kit,x,z,[[r,y-.62],[r+.07,y-.59],[r+.07,y-.46],[r,y-.43]],segments);
    }
    const count=dome ? 4 : bay.octagonal ? 8 : 7;
    for(let k=0;k<count;k++) {
      const angle=k*2*Math.PI/count+(bay.octagonal ? Math.PI/8 : .19);
      const recess=bay.octagonal ? r*(1-Math.cos(Math.PI/8)) : 0;
      const f=facade(kit,x-recess*Math.cos(angle),z-recess*Math.sin(angle),Math.cos(angle),Math.sin(angle));
      if (!i && !dome && !bay.octagonal && detail===0) {
        kit.material='stoneOld';
        f.block(-.61,.61,y-1.85,y-1.12,r-.14,r+.08);
        kit.material='glass';
        f.panel(-.51,.51,y-1.75,y-1.22,r+.09);
        kit.material='iron';
        for(let j=-3;j<=3;j++) f.block(.14*j-.015,.14*j+.015,y-1.75,y-1.22,r+.09,r+.13);
      }
      if (dome) {
        const centre=f.at(0,y+.13,r+.02);
        const point=(j:number,w:number)=>f.at(Math.cos(j*Math.PI/10)*w,y+.13+Math.sin(j*Math.PI/10)*w,r+.02);
        for(let j=0;j<20;j++) {
          kit.material='glass';
          kit.tri(centre,point(j,.23),point(j+1,.23),f.out);
          kit.material='white';
          kit.quad(point(j,.23),point(j,.32),point(j+1,.32),point(j+1,.23),f.out);
        }
        continue;
      }
      kit.material='white';
      f.block(-.61,.61,y-.1,y+height+.1,r-.13,r+.05);
      f.block(-.68,.68,y-.15,y-.04,r-.13,r+.16);
      kit.material='glass';
      f.panel(-.51,.51,y,y+height,r+.062);
      kit.material='ironWhite';
      f.block(-.03,.03,y,y+height,r+.06,r+.1);
      for (const v of [.42,.75]) f.block(-.51,.51,y+v*height-.03,y+v*height+.03,r+.06,r+.1);
    }
  }
}

function roofRooms(kit: MeshKit, h: House, year:number, ring:P[], look:Look, detail:Detail, level:number) {
  const bay = year===2026 && h.front?.roundBay;
  if (bay) {
    const [x,z]=fromFront(ring,...bay.centre);
    if (inside(ring,x,z)) roundBay(kit,x,z,bay,h.foot,detail);
  }
  const wing = year===2026 && h.front?.atticWing;
  if (wing && wing.eaves>level && wing.ridge>wing.eaves) {
    const {width:w,depth:d,eaves,ridge}=wing;
    const room=[[0,0],[w,0],[w,d],[0,d]].map(([u,v])=>fromFront(ring,u,v));
    // Follow the left party wall when it meets the street at an oblique angle.
    const last=ring[ring.length-1];
    const span=Math.hypot(last[0]-ring[0][0],last[1]-ring[0][1]);
    if (span>d) room[3]=lerp(ring[0],last,d/span);
    if (room.every(p=>onSlab(p,ring))) {
      raise(kit,{...h,open:undefined,joined:undefined,front:undefined},room,level,level+1,{
        wall:look.wall, band:look.band, frame:look.frame, wide:.11, deep:.14, floors:[eaves-level],
        roof:{form:'hip',tile:'tile',pitch:.55,rise:ridge-eaves,over:.22},
        holes:s=>s.first ? [{u:0,half:.64,y0:.58,y1:2.4,pane:'casement'}] : [],
      },detail);
    }
  }
  if (year===2026 && !h.courts && look.roof.form==='flat' && h.front?.roofSteps) {
    let slab=ring, elevation=level;
    for(const {box:[a,b,c,d],height,wall} of h.front.roofSteps) {
      const room=[[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>fromFront(h.outline ?? ring,u,v));
      if (!(height>0 && c>a && d>b) || room.some((p,i)=>!onSlab(p,slab) || !onSlab(lerp(p,room[(i+1)%4],.5),slab))) break;
      elevation=raise(kit,{...h,open:undefined,joined:undefined},room,elevation,elevation+1,{
        wall:wall ?? look.wall, band:look.band, wide:.06, deep:.12, floors:[height],
        roof:{...look.roof,over:.06}, holes:()=>[],
      },detail);
      slab=room;
    }
  }
  const turret=year===2026 && !h.courts && look.roof.form==='flat' && h.front?.turret;
  if (turret && turret.radius>0 && turret.height>0 && turret.rise>0) {
    const {centre,radius:r,height,rise,finish,cap,slots}=turret;
    const [x,z]=fromFront(ring,...centre), top=level+height, segments=detail===2 ? 10 : 24;
    if (inside(ring,x,z)) {
      kit.material=finish;
      turned(kit,x,z,[[r,level-.08],[r,top-.24],[r+.18,top-.16],[r+.18,top]],segments);
      if (detail!==2 && slots) {
        const f=sidesOf(kit,ring,h.turn,undefined)[0].f;
        const face=facade(kit,x,z,f.out.x,f.out.z);
        kit.material='iron';
        for(let i=0;i<slots;i++){
          const u=r*((i+.5)/slots-.5);
          const d=Math.sqrt(r*r-u*u);
          face.block(u-.08,u+.08,level+.12,level+height*.57,d-.15,d+.018);
        }
        kit.material='stoneAncaOld';
        for(let i=1;i<=3;i++) {
          const y=level+height*.14*i;
          face.block(-r*.57,r*.57,y,y+.09,r*.8,r+.06);
        }
      }
      kit.material=cap;
      turned(kit,x,z,[[r+.22,top-.01],[r+.22,top+.08],[.045,top+rise]],segments);
    }
  }
  if (!h.courts && h.front?.roofRooms && year >= (h.front.from ?? 2026) && ring.length === 4 && look.roof.form === 'flat') {
    let y = level;
    for (let i = 0; i < h.front.roofRooms; i++) {
      const box = i ? h.front.upperRoomPlan : h.front.roomPlan;
      const rooms = box && 0<box[0] && box[0]<box[2] && box[2]<1 && 0<box[1] && box[1]<box[3] && box[3]<1
        ? part(ring,...box)
        : part(ring, 0.28 + i * 0.03, 0.19 + i * 0.09, 0.61, 0.79);
      const height = i ? 2.35 : 2.7;
      raise(kit, { ...h, joined: undefined, open: undefined }, rooms, y, y + 1, {
        wall: look.wall, band: look.band, frame: look.frame, wide: 0.06, deep: 0.12, floors: [height],
        roof: { ...look.roof, over: 0.18 },
        holes: (s, _, length) => !h.front?.upperRoomPlan && s.first && length > 4 ? [-1, 1].map(k => ({
          u: k * length * 0.19, half: 0.56, pane: 'plain', y0: 0.95, y1: 1.85
        })) : [],
      }, detail);
      y += height;
    }
  }
}
