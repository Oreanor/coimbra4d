import * as THREE from 'three';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, facade, turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import type { CompoundRoof, Ground, House, P, RoofParapet, RoofPart, RoofPlane } from './city.ts';
import { compoundFaces, elevation as planeAt, roofFaces, roofHeight, wallProfile } from './roofPlanes.ts';
import { dressed, entryAt, pavedToWall, twoFaced } from './fronts.ts';
import { hall, isHall } from './halls.ts';
import { coverCourts, coverSurface } from './courts.ts';
import { isPavilion, pavilion } from './pavilion.ts';
import { besideCasaMedieval } from './besideCasaMedieval.ts';
import { numberEight } from './sargentoMor.ts';
import { archAt, rim, upright } from './glazing.ts';
import { SHOP_DEEP, shopShut, shopWares, type Trade } from './wares.ts';

// The ordinary houses of every time, each made up from its seed: what is under the roof (floors, walls, jetty), the openings of every
// front, floor by floor, and the roof itself. A style (roman … modern) says how a house of its time looks (`Look`); `raise` draws it at
// any detail from the same numbers, so nothing moves as one comes nearer. What the styles rest on: docs/coimbra-timeline/plan.md,
// "Дома по эпохам"; Vieira de Sousa 2017 and Trindade 2016 for the Middle Ages, the photographs of the 1860s from Santa Clara for the
// white town of small windows, party gables and hipped corners.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
/** 0..1 from a seed: the n-th throw, the same however much of the house is drawn. */
const dice = (seed: number, n: number) => { let h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Pane = 'sash' | 'casement' | 'shutter' | 'half' | 'dark' | 'door' | 'halfdoor' | 'shop' | 'stall' | 'taberna' | 'loggia' | 'plain' | 'inner' | 'lattice' | 'bare';
/** An opening: its middle along the face, half its width, from y0 to y1 over its floor (springing line, when `rise` makes an arch over it). */
export type Hole = { u: number; half: number; y0: number; y1: number; rise?: number; pane: Pane; /** Glazing set back behind the shopfront. */ recess?: number; flush?: boolean; colour?: string; balcony?: 'iron' | 'solid' | 'timber' | 'bow'; /** Half-width of a covered stone balcony. */ canopy?: number; sill?: boolean; awning?: string; /** a door of boards to the top: no glass over it */ blind?: boolean; /** a Roman shop's: what it sells, and the seed of how it lies there */ trade?: Trade; seed?: number; /** how high its sill is over the street, m, where one needs steps up to it */ climb?: number; /** the panel under its sill, in the same stone frame carried down: of what */ apron?: string; /** its balcony from here to there along the front, not only before itself */ rail?: readonly [number, number]; /** a pointed hood of stone over it */ hood?: boolean; /** no band round it here: the look draws it by its own hand (Look.front) */ own?: boolean; /** a shop's board over it: of what, from where to where */ board?: readonly [string, number, number] };
type Face = 'front' | 'back' | 'left' | 'right';
export type Side = { f: Facade; l: number; face: Face; party: boolean; first: boolean; edge?: number; /** it stands on a street too (House.open), and from where to where nothing stands against it */ open?: boolean; free?: readonly [number, number] };
/** Whether a wall shows its face to a street. */
/** From how many storeys on a house shows its rows of windows at the last level of detail too. */
const STRIPED = 4;
const street = (s: Side) => s.face === 'front' || !!s.open;
type Roof = { form: 'eaves' | 'gable' | 'hip' | 'flat'; tile: string; /** rise over run */ pitch: number; over: number; under?: string; rise?: number; planes?: RoofPlane[]; compound?: CompoundRoof; parapets?: RoofParapet[] };
export type Look = {
  /** Rooms visible by candlelight in this snapshot. */
  candles?: { seed: number; rich: boolean };
  /** Specific, observed features of a street elevation. */
  wallSection?: NonNullable<House['front']>['wallSection'];
  topWall?: string; topProjection?: number; balconyBase?: string;
  archSegments?: number;
  flush?: boolean; terrace?: boolean; setback?: boolean; piers?: number; end?: 'left' | 'right'; slotted?: boolean;
  oculi?: number; stairOculi?: boolean; balustrade?: boolean | 'long'; retained?: boolean; empty?: boolean;
  entryLights?: readonly number[]; boxDormers?: readonly number[]; dormerFinish?: string;
  mansard?: NonNullable<House['front']>['mansard'];
  shapedEnd?: NonNullable<House['front']>['shapedEnd'];
  eavesGallery?: boolean;
  balconyPlants?: NonNullable<House['front']>['balconyPlants'];
  roundLights?: NonNullable<House['front']>['roundLights'];
  roofBalustrade?: boolean; doubleBase?: boolean;
  observedGable?: boolean; railFinish?: string;
  stairScreen?: number;
  opposite?: (side: Side) => { look: Look; offset: number };
  wall: string; /** the ground floor, where it is of something else */ low?: string; /** a band along the foot of the walls: of what, how high */ base?: readonly [string, number];
  /** round the openings: of what, how wide (0: none); how deep they lie */ band: string; wide: number; deep: number;
  /** each floor's height, the ground floor first */ floors: number[]; roof: Roof;
  /** the openings of floor i in a side l long */ holes: (side: Side, i: number, l: number) => Hole[];
  /** the upper floors stand out over the street, m */ jetty?: number; posts?: string; cornice?: string; corners?: string; /** a band between the floors */ belts?: string; chimneys?: number; dormer?: boolean; frame?: string;
  /** a better house: broad bands between the floors, broad corner strips, a ledge over every window */ grand?: boolean; /** a flat strip where it meets the neighbour on its left: of what */ seam?: string;
  /** a wall besides the front that stands on a street as a face too, and what is in its storeys under the ground floor, the k-th down */ second?: (s: Side) => boolean; cellar?: (s: Side, k: number, l: number) => Hole[]; /** its storeys under the street are rooms with windows (lowerStorey), not cellars */ lower?: boolean;
  /** what a front that is known stone by stone has besides: drawn over the wall with its openings; `levels`: the height of each floor */ front?: (f: Facade, levels: readonly number[], top: number, detail: Detail) => void;
  /** a wall before the foot of the roof */ parapet?: boolean; /** broad flat chimneys with a row of small holes, as drawn in the 1770s and 1796 */ stack?: boolean;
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
/** Where along its front a house has its door (m to the right of the middle, seen from the street): scripts/town/plots.mjs puts the floor at the street's level there. */
export function doorOf(h: Pick<House, 'seed' | 'kind' | 'built' | 'floors' | 'old' | 'front'>, year: number, l: number) {
  const b = bays(h, styleOf(h, year), l);
  return entryAt(h.front, year, l) ?? bayAt(l, b.n, b.door);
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
function balcony(f: Facade, u0: number, u1: number, y: number, out: number, kind: NonNullable<Hole['balcony']>, wall: string, stone: string, detail: Detail, finish = 'iron') {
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
      kit.tri(f.at(mid,y-0.15,0),arc(i,-0.15),arc(i+1,-0.15),DOWN);
      const normal = arc(i+0.5,0).sub(f.at(mid,y,0)).normalize();
      kit.quad(arc(i,-0.15),arc(i+1,-0.15),arc(i+1,0),arc(i,0),normal);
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
  if (detail > 0) return;
  kit.material = kind === 'iron' ? finish : 'timber';
  // bars and rails as thin plates seen from both sides: a street of balconies has to stay light
  const half = kind === 'iron' ? 0.018 : 0.045, n = Math.min(24, Math.max(3, Math.round((u1 - u0) / (kind === 'iron' ? 0.18 : 0.4)))), d = out - 0.05, inwards = f.out.clone().negate(), side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), other = side.clone().negate();
  const plate = (a: number, b: number, v0: number, v1: number) => { const q = [f.at(a, v0, d), f.at(b, v0, d), f.at(b, v1, d), f.at(a, v1, d)] as const; kit.quad(...q, f.out); kit.quad(...q, inwards); };
  plate(u0, u1, y + 0.9, y + 0.96); kit.quad(f.at(u0, y + 0.96, d), f.at(u1, y + 0.96, d), f.at(u1, y + 0.96, d - 0.05), f.at(u0, y + 0.96, d - 0.05), UP);
  for (let i = 0; i <= n; i++) { const u = mix(u0 + half, u1 - half, i / n); plate(u - half, u + half, y, y + 0.92); }
  for (const u of [u0 + half, u1 - half]) for (const [v0, v1, a, b] of [[y + 0.9, y + 0.96, 0, d], [y, y + 0.92, d * 0.3, d * 0.3 + half * 2], [y, y + 0.92, d * 0.65, d * 0.65 + half * 2]]) { const q = [f.at(u, v0, a), f.at(u, v0, b), f.at(u, v1, b), f.at(u, v1, a)] as const; kit.quad(...q, side); kit.quad(...q, other); }
}
/** straight pieces to an arch near by */
const ARC = 6;
/** Stone rails, with openings between the uprights, on a balcony or inside a loggia. */
function balustrade(f: Facade, a: number, b: number, y: number, inset: boolean, stone: string) {
  const edge = inset ? 0.045 : 0.72;
  f.kit.material = stone;
  f.block(a, b, y - 0.14, y + 0.1, -0.02, edge + 0.04);
  f.block(a, b, y + 0.88, y + 1.01, edge - 0.16, edge);
  const n = Math.max(2, Math.round((b-a) / 0.32));
  for (let k=0; k<=n; k++) {
    const u = mix(a + 0.06, b - 0.06, k/n);
    f.block(u - 0.05, u + 0.05, y + 0.1, y + 0.88, edge - 0.13, edge - 0.03);
  }
  if (!inset) for (const u of [a, b-0.15]) f.block(u, u+0.15, y+0.1, y+1.01, 0, edge);
}

/** Pick the room once by its place in the house, the same in both detail levels.
 * The bars and a half-closed shutter still stand in front of the light. */
function litPane(f: Facade, o: Hole, y: number, look: Look) {
  if (!look.candles || look.empty) return;
  const { seed, rich } = look.candles;
  const open = o.pane === 'dark' || o.pane === 'half' || o.pane === 'lattice';
  if (!open && o.pane !== 'sash' && o.pane !== 'casement' && o.pane !== 'plain' && o.pane !== 'bare') return;
  const row = Math.round(y * 10) * 991 + Math.round(f.out.x * 139 + f.out.z * 53);
  const room = dice(seed, row + Math.round(o.u * 10));
  if (room >= (rich ? 0.56 : 0.14)) return;
  const base = open ? 'dark' : 'glass';
  return base + (rich && room < 0.4 ? 'Candles' : 'Candle');
}

/** What fills an opening, `d` behind the wall. */
function pane(f: Facade, o: Hole, y: number, d: number, look: Look, detail: Detail, plain: boolean, lit?: string) {
  const segments = look.archSegments ?? ARC;
  const { kit, panel } = f, l = o.u - o.half, r = o.u + o.half, y0 = y + o.y0, y1 = y + o.y1, rise = o.rise ?? 0, top = y1 + rise, frame = look.frame ?? 'white';
  const bow = { u: o.u, half: o.half, spring: y1, rise }, round = (m: string, t: number) => { if (rise > 0) { kit.material = m; rim(f, bow, segments, t, d + 0.03); } }; // (under an arch a frame follows it)
  const fill = (m: string, a: number, b: number, at = d) => { kit.material = lit ?? m; if (rise > 0 && b >= y1) f.fill({ u: o.u, half: o.half, y0: a, spring: y1, rise }, at, segments); else panel(l, r, a, b, at); };
  const bars = (m: string, us: number[], ys: number[], t: number, at = d + 0.03, a = y0, b = y1) => { kit.material = m; for (const u of us) { const p = clamp(u - t / 2, l, r - t), q = clamp(u + t / 2, l + t, r); if (rise > 0 && b === y1) upright(f, bow, segments, p, q, a, at); else panel(p, q, a, b, at); } for (const v of ys) panel(l, r, clamp(v - t / 2, a, b - t), clamp(v + t / 2, a + t, b), at); };
  if (o.pane === 'sash') { fill('glass', y0, top); bars(frame, plain ? [l, r] : o.half > 0.42 ? [l, l + o.half * 0.67, r - o.half * 0.67, r] : [l, o.u, r], plain ? [(y0 + y1) / 2] : [y0, y0 + (y1 - y0) * 0.27, (y0 + y1) / 2, y0 + (y1 - y0) * 0.77, ...(rise > 0 ? [] : [y1])], 0.055); round(frame, 0.055); }
  else if (o.pane === 'bare') fill('glass', y0, top);
  else if (o.pane === 'casement') { fill('glass', y0, top); bars(frame, [l, o.u, r], plain ? [y1] : [y0, y0 + (y1 - y0) * 0.72, y1], 0.075); round(frame, 0.075); }
  else if (o.pane === 'plain') { fill('glass', y0, top); bars(frame, plain ? [o.u] : o.half > 0.9 ? [l, o.u, r] : [l, r], plain ? [] : rise > 0 ? [y0] : [y0, y1], 0.08); round(frame, 0.08); }
  else if (o.pane === 'shutter') { fill(o.colour ?? 'shutter', y0, top); if (!plain && !o.blind) bars('dark', [o.u], [], 0.03, d + 0.01); }
  else if (o.pane === 'inner') { fill(o.colour ?? 'plaster', y0, top); bars(frame, [o.u], plain ? [] : [y0 + (y1 - y0) * 0.55, y1], 0.075); round(frame, 0.075); } // light boards shut behind the glass
  else if (o.pane === 'lattice') { fill('dark', y0, top); const nu = plain ? 3 : 5, nv = plain ? 4 : 7; bars(o.colour ?? 'timber', Array.from({ length: nu + 1 }, (_, i) => mix(l, r, i / nu)), Array.from({ length: nv + 1 }, (_, i) => mix(y0, y1, i / nv)), 0.028); round(o.colour ?? 'timber', 0.028); }
  else if (o.pane === 'half') { fill('dark', y0, top); kit.material = o.colour ?? 'timber'; panel(l, o.u, y0, y1, d + 0.03); if (rise > 0) for (let i = 0; i < segments / 2; i++) { const p = l + o.half * i * 2 / segments, q = l + o.half * (i + 1) * 2 / segments; kit.quad(f.at(p, y1, d + 0.03), f.at(q, y1, d + 0.03), f.at(q, archAt(bow, segments, q), d + 0.03), f.at(p, archAt(bow, segments, p), d + 0.03), f.out); } }
  else if (o.pane === 'door') {
    fill(o.colour ?? 'door', y0, top); const wideDoor = o.half > 0.75 || o.own;
    if (y1 - y0 > 2.45 && !o.blind) { kit.material = 'glass'; panel(l + 0.08, r - 0.08, y0 + 2.12, y1 - 0.08, d + 0.02); }
    if (!plain) bars('dark', wideDoor ? [o.u] : [o.u - o.half * 0.33, o.u + o.half * 0.33], [], 0.025, d + 0.02, y0, o.blind ? y1 : Math.min(y1, y0 + 2.05));
  } else if (o.pane === 'halfdoor') { fill('dark', y0, top); kit.material = o.colour ?? 'door'; panel(l, r, y0, y0 + 1.15, d + 0.06); kit.material = 'timber'; panel(l, r, y0 + 1.1, y0 + 1.2, d + 0.09); }
  else if (o.pane === 'taberna') { // a Roman shop: open to the street over its whole width, or shut with boards
    if (o.trade === 'shut') shopShut(f, l, r, y0, y1, d, o.seed ?? 0); else { fill('dark', y0, top); shopWares(f, l, r, y0, y1, o.trade ?? 'wine', o.seed ?? 0); }
  } else if (o.pane === 'stall') { // a medieval shop: open over its counter, the flap propped up
    fill('dark', y0, top); kit.material = 'timber'; f.block(l, r, y0 + 0.62, y0 + 0.95, d, 0.32);
    kit.quad(f.at(l, y1 - 0.1, 0.02), f.at(r, y1 - 0.1, 0.02), f.at(r, y1 + 0.12, 0.85), f.at(l, y1 + 0.12, 0.85), UP); kit.quad(f.at(l, y1 - 0.1, 0.02), f.at(r, y1 - 0.1, 0.02), f.at(r, y1 + 0.12, 0.85), f.at(l, y1 + 0.12, 0.85), DOWN);
  } else if (o.pane === 'shop') { const c = o.colour ?? 'door'; fill('glass', y0, top); bars(c, o.half > 1 ? [l, l + o.half * 0.66, r - o.half * 0.66, r] : [l, r], [y1], 0.1); round(c, 0.1); kit.material = c; panel(l, r, y0, y0 + 0.55, d + 0.05); }
  else if (o.pane === 'loggia') { fill('glass', y0, top); bars(frame, [l, o.u, r], [y1], 0.09); round(frame, 0.09); }
  else fill('dark', y0, top);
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
      turned(kit,p.x,p.z,[[y+0.06,0.14],[y+1.12,0.14],[y+1.19,0.095],[height-0.18,0.09],[height-0.1,0.16],[height,0.16]],detail ? 5 : 10);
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

/** One floor of a wall with its openings: real recesses close by, dark panes on the wall from afar. */
function row(f: Facade, l: number, y: number, y0: number, y1: number, holes: Hole[], wall: string, look: Look, detail: Detail, plain: boolean) {
  const { kit, panel, at, out } = f;
  if (detail > 0) {
    for (const o of holes) {
      if (look.wide && holes.length < 7) { kit.material = look.band; panel(o.u - o.half - look.wide, o.u + o.half + look.wide, y + (o.apron ? APRON : o.y0 - (o.y0 > 0.3 ? look.wide : 0)), y + o.y1 + (o.rise ?? 0) * 0.8 + look.wide, 0.045); }
      kit.material = litPane(f, o, y, look) ?? (o.pane === 'shutter' ? o.colour ?? 'shutter' : o.pane === 'door' ? o.colour ?? 'door' : o.pane === 'half' || o.pane === 'halfdoor' || o.pane === 'stall' || o.pane === 'dark' ? 'dark' : o.pane === 'taberna' ? o.trade === 'shut' ? 'timber' : 'dark' : 'glass');
      panel(o.u - o.half, o.u + o.half, y + o.y0, y + o.y1 + (o.rise ?? 0) * 0.8, 0.08);
      if (o.balcony && o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (o.balcony) balcony(f, o.rail?.[0] ?? o.u - o.half - 0.3, o.rail?.[1] ?? o.u + o.half + 0.3, y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish);
    }
    return;
  }
  let from = -l / 2;
  for (const o of holes) {
    const s = o.own ? 0 : look.wide, a = o.u - o.half, b = o.u + o.half, L = a - s, R = b + s, door = o.y0 < 0.3, foot = y + o.y0 - (door ? 0 : s), spring = y + o.y1, rise = o.rise ?? 0, d = o.pane === 'loggia' ? 1.15 : o.pane === 'taberna' ? o.trade === 'shut' ? 0.13 : SHOP_DEEP : o.recess ?? look.deep, side = (k: number) => at(k, 0, 0).sub(at(0, 0, 0));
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
    const lit = litPane(f, o, y, look);
    if (lit && (kit.material === 'stone' || kit.material === 'stoneOld')) kit.material += 'Candle';
    for (const [k, u] of [[1, a], [-1, b]]) kit.quad(at(u, y + o.y0, 0), at(u, spring, 0), at(u, spring, -d), at(u, y + o.y0, -d), side(k));
    kit.quad(at(a, y + o.y0, 0), at(b, y + o.y0, 0), at(b, y + o.y0, -d), at(a, y + o.y0, -d), UP);
    for (let i = 0; i < inner.length - 1; i++) { const p = inner[i], q = inner[i + 1]; kit.quad(at(o.u + p[0], spring + p[1], 0), at(o.u + q[0], spring + q[1], 0), at(o.u + q[0], spring + q[1], -d), at(o.u + p[0], spring + p[1], -d), v3(0, -1, 0).addScaledVector(side(1), -(p[0] + q[0]) * 0.6)); }
    if (!look.empty) pane(f, o, y, -d, look, detail, plain, lit);
    if (o.board) { const low = spring + rise + s + 0.32; if (low + 0.3 < y1) { kit.material = o.board[0]; f.block(o.board[1], o.board[2], low, Math.min(low + 0.5, y1 - 0.06), 0, 0.09); } }
    if (o.hood) { const low = spring + rise + s + 0.02, tip = low + 0.42; kit.material = look.band; for (const e of [L - 0.08, R + 0.08]) { const k = e < o.u ? 1 : -1, q = [at(e, low, 0.12), at(e, low + 0.13, 0.12), at(o.u, tip, 0.12), at(o.u, tip - 0.13, 0.12)] as const; kit.quad(...q, out); kit.quad(at(e, low + 0.13, 0), at(o.u, tip, 0), at(o.u, tip, 0.12), at(e, low + 0.13, 0.12), UP); kit.quad(at(e, low, 0), at(o.u, tip - 0.13, 0), at(o.u, tip - 0.13, 0.12), at(e, low, 0.12), v3(0, -1, 0).addScaledVector(side(1), k * 0.4)); } }
    if (o.balcony && o.pane !== 'loggia') {
      const start = o.rail?.[0] ?? L - 0.18, end = o.rail?.[1] ?? R + 0.18;
      if (o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (look.balustrade && (look.balustrade !== 'long' || o.rail)) balustrade(f, start, end, y + 0.02, !!look.flush, look.band);
      else balcony(f, start, end, y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish);
    }
    if (o.pane === 'loggia') {
      kit.material = o.colour ?? wall;
      if (look.balustrade) balustrade(f, a, b, y + 0.02, true, look.band);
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
  if (l / 2 > from + 1e-3) panel(from, l / 2, y0, y1, 0);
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
function clip(ring: P[], g: (x: number, z: number) => number) {
  const out: P[] = [];
  for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length], a = g(...p), b = g(...q); if (a <= 0) out.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) out.push(lerp(p, q, a / (a - b))); }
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
  const four = ring.length === 4, f = sides[0].f.out, r = v3(f.z, 0, -f.x), want = (face: Face) => roof.form === 'hip' ? !sides.some((s) => s.face === face && s.party) : (roof.form === 'eaves') === (face === 'front' || face === 'back');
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
/** Measured roof elevations refer to the outside of the tiles. Fit the
 * gables to their actual wall profiles, without adding another roof skin. */
function coverMeasured(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, planes: RoofPlane[], tile = look.roof.tile, compound?: CompoundRoof, detail: Detail = 2) {
  const origin = ring[0];
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    const line = wallProfile(planes, origin, ring[i], ring[(i+1)%ring.length],compound?.groups);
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
function mansardRoof(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail) {
  const spec = look.mansard!, height = 2.26, inset = 0.62;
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
  surface(kit,top,()=>y+height,convex(top));
  for (const [i,{f,l}] of sides.entries()) {
    const j = (i+1)%ring.length, row = spec.faces[i];
    kit.material = spec.finish;
    kit.quad(at(ring[i],0),at(ring[j],0),at(top[j],height),at(top[i],height),f.out);
    if (!row || detail === 2) continue;
    kit.material = look.band;
    f.block(-l/2,l/2,y-0.18,y+0.07,-0.12,0.12);
    const step = (l-0.8)/row.length;
    if (step < 1.25) continue;
    for (let k=0; k<row.length; k++) {
      const u = (k+0.5-row.length/2)*step;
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
    ((ring[i][0]-x)*f.out.x+(ring[i][1]-z)*f.out.z)/inset)),0,1);
}
/** Roof and gables over an outline whose walls end at `y`; returns how high the roof is over a place. */
function cover(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail) {
  const { roof } = look, whole = convex(ring);
  if (roof.compound) return coverMeasured(kit,ring,sides,y,look,roof.compound.slopes,roof.tile,roof.compound,detail);
  if (roof.planes) return coverMeasured(kit,ring,sides,y,look,roof.planes);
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
  const eave = (s: Side) => slopes.some((p) => p.nx * s.f.out.x + p.nz * s.f.out.z > 0.94 && over(p, s.f.at(0, 0, 0).x, s.f.at(0, 0, 0).z) < 0.3), out = sides.map((s,i) => s.party || look.shapedEnd?.edge === i ? 0 : eave(s) ? roof.over : detail > 0 ? 0 : Math.min(0.14, roof.over)), edge = grown(ring, out), thick = 0.09;
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    // where no eaves close it, the wall goes on to the top of the tiles
    if (look.observedGable && look.opposite) kit.material = look.second?.(s) ? look.opposite(s).look.wall : look.wall;
    const line = profile(slopes, ring[i], ring[(i + 1) % ring.length]), shut = eave(s) && out[i] >= (detail === 0 ? 0.05 : 0.25) && detail < 2 ? 0 : thick;
    for (let k = 0; k + 1 < line.length; k++) { const [a, p] = line[k], [b, q] = line[k + 1]; if (p + shut > 0.02 || q + shut > 0.02) kit.quad(s.f.at((a - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y + q + shut, 0), s.f.at((a - 0.5) * s.l, y + p + shut, 0), s.f.out); }
  }
  kit.material = roof.tile;
  for (const [i, s] of slopes.entries()) { let piece: P[] = edge; for (const [j, o] of slopes.entries()) if (j !== i) piece = clip(piece, (x, z) => over(s, x, z) - over(o, x, z)); surface(kit, piece, (x, z) => y + thick + over(s, x, z), whole); }
  if (detail < 2) for (const [i, s] of sides.entries()) {
    if (out[i] < (detail === 0 ? 0.05 : 0.25)) continue;
    const a = edge[i], b = edge[(i + 1) % ring.length], c = ring[i], d = ring[(i + 1) % ring.length], line = profile(slopes, a, b), down = detail === 0 ? 0.02 : -thick;
    for (let k = 0; k + 1 < line.length; k++) {
      const [t, p] = line[k], [u, q] = line[k + 1], at = (o: P, h: number) => v3(o[0], y + h, o[1]), m = lerp(a, b, t), n = lerp(a, b, u);
      if (detail === 0) { kit.material = roof.tile; kit.quad(at(m, p - down), at(n, q - down), at(n, q + thick), at(m, p + thick), s.f.out); }
      kit.material = roof.under ?? look.wall; kit.quad(at(m, p - down), at(n, q - down), at(lerp(c, d, u), q - 0.02 + out[i] * 0.12), at(lerp(c, d, t), p - 0.02 + out[i] * 0.12), DOWN);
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
const isDoor = (o: Hole) => o.y0 < 0.3 || o.pane === 'taberna';
/** What is there in place of a door that nobody could come in by: a window, as the others of that floor are. */
function windowFor(o: Hole, all: readonly Hole[]): Hole {
  const w = all.find((q) => q.y0 >= 0.6 && q.y1 - q.y0 < 2 && q.pane !== 'taberna'); if (w) return { ...w, u: o.u, half: Math.min(o.half, w.half) };
  return o.pane === 'shop' ? { u: o.u, half: o.half, y0: 0.95, y1: Math.min(o.y1, 2.4), pane: 'plain', colour: o.colour } : { u: o.u, half: Math.min(o.half, 0.4), y0: 1.1, y1: 1.8, pane: o.pane === 'taberna' ? 'dark' : 'half' };
}
/** Whether an opening keeps to the part of a wall that no neighbour stands against. */
const within = (s: Side, o: Hole, by: number) => !s.free || (o.u - o.half - by > s.free[0] && o.u + o.half + by < s.free[1]);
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
  const out = all.map((o): Hole => ({ ...o, y0: Math.max(0.85, o.y0), y1: Math.min(2.25, o.y1), balcony: undefined, rail: undefined, apron: undefined })).filter((o) => clear(o, o.y0 - 0.2));
  // the way in from below: in the place of the window nearest to the middle that has the land at its floor
  const by = out.filter((o) => Math.abs(land(o.u)) < 0.45).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
  if (by) out[out.indexOf(by)] = { u: by.u, half: 0.5, y0: Math.max(0, land(by.u)), y1: Math.max(2.05, land(by.u) + 1.95), pane: 'door', colour: 'shutter' };
  return out;
}
function fit(look: Look, s: Side, i: number) {
  const over = look.land, under = look.floors.slice(0, i).reduce((sum, f) => sum + f, 0), all = look.holes(s, i, s.l), at = look.door ?? 0;
  const main = s.first && i === 0 ? all.filter((o) => isDoor(o) && o.pane !== 'stall').reduce<Hole | null>((a, b) => !a || Math.abs(b.u - at) < Math.abs(a.u - at) ? b : a, null) : null;
  let from = -s.l / 2 + 0.04; const out: Hole[] = [];
  for (let o of all) {
    const wide = o.own ? 0 : look.wide, p = s.f.at(o.u, 0, 0.5), h = over ? over(p.x, p.z) - under : 0;
    if (over && i === 0 && isDoor(o) && o !== main) {
      const most = s.first && o.pane !== 'stall' ? o.climb ? 1.3 : Math.min(3, straight(look.room)) * RISER : s.open ? 0.35 : 0.6;
      if (o.y0 - h > most) { if (street(s)) o = windowFor(o, all); else continue; }
    }
    // (on the upper street of a slope: no balcony where one walks under it, or against it)
    if (s.open && over && i > 0 && h > -2.1 && (o.balcony || o.y0 < 0.3)) o = { ...o, balcony: undefined, rail: undefined, y0: Math.max(0.85, o.y0) };
    const rise = o.rise ?? 0, y1 = Math.min(o.y1, look.floors[i] - 0.16 - wide - rise);
    if (!within(s, o, wide + (o.balcony ? 0.2 : 0.05))) continue;
    if (o.u - o.half - wide < from || o.u + o.half + wide > s.l / 2 - 0.04 || y1 < o.y0 + 0.3) continue;
    if (over && h > o.y0 + (o.y0 < 0.3 ? (o === main ? 1.1 : 0.45) : -0.15)) continue;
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
    return { ...original, f: s.f, l: s.l, free: free && [free[0]+shift, free[1]+shift] };
  });
}

// Keep the street door and documented storeys on the first volume only.
// Back wings can sit lower down the hill. Space their windows from the
// measured eave, without inventing another entrance or a set of balconies.
function wingBase(h: House, wing: RoofPart) {
  return wing.edges[0] === 0 ? h.floor : Math.max(h.foot, Math.min(h.floor,wing.eaves-2.7));
}
function wingLook(h: House, look: Look, wing: RoofPart): Look {
  if (wing.edges[0] === 0) return { ...look, jetty: 0 };
  const y = wingBase(h,wing), height = wing.eaves-y, n = clamp(Math.round(height/3.15),1,18);
  const land = look.land;
  return {
    wall: look.wall, band: look.band, wide: .08, deep: .1, roof: look.roof,
    land: land && ((x,z) => land(x,z)+h.floor-y), lower: true, floors: Array(n).fill(height/n),
    holes(s, i, l) {
      if (l < 2.8 || height/n < 2.45) return [];
      const count = Math.max(1, Math.round(l/3.7));
      return Array.from({length: count}, (_, k) => ({
        u: l*((k+.5)/count-.5), half: .49, y0: .91, y1: 2.13, pane: 'plain' as const
      }));
    },
  };
}

/** Small clusters at the actual railing height. They belong to the facade,
 * so a plant on an upper storey cannot turn into a tree on the pavement. */
function balconyPlant(s: Side, holes: Hole[], x: number, floor: number, style: 'box' | 'vine', detail: Detail) {
  const { f,l }=s, { kit }=f, u=(x-.5)*l;
  const rail = holes.find(o=>o.balcony && (o.rail ? u>=o.rail[0] && u<=o.rail[1] : Math.abs(u-o.u)<o.half+.27));
  if (!rail) return;
  const box=style==='box', depth=rail.flush ? .19 : .56;
  const y=floor+(box ? .81 : .16);
  if (box) {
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
  const { f, l } = s, { kit } = f, { row: slots, straight } = look.shapedEnd!;
  const rise = (u: number) => { const p = f.at(u,top,0); return Math.max(0,roofAt(p.x,p.z)); };
  const peak = rise(0);
  if (s.party || peak < 1 || l < 3) return;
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
  let shared: number | undefined;
  for (let i=0; i<slots.length; i++) {
    if (slots[i] === '-') continue;
    const u = .90*l*((i+.5)/slots.length-.5), rail = slots[i] === 's' || slots[i] === 'l';
    const half = Math.min(.51,.32*l/slots.length), sill = rail ? .06 : .8;
    const head = Math.min(2.18,Math.min(crest(u-half-.1),crest(u+half+.1))-top-.22);
    if (head < sill+.55) continue;
    kit.material = look.band;
    f.panel(u-half-.09,u+half+.09,top+sill-.04,top+head+.09,.045);
    pane(f,{u,half,y0:sill,y1:head,pane:'casement'},top,.056,look,detail,!!detail);
    if (rail) {
      shared ??= u-half-.24;
      if (slots[i] === 'l' && slots[i+1] === 'l') continue;
      balcony(f,shared,u+half+.24,top+.035,.55,'iron',look.wall,look.band,detail,look.railFinish);
      shared = undefined;
    }
  }
}

function raise(kit: MeshKit, h: House, ring: P[], y: number, foot: number, look: Look, detail: Detail, joined = h.joined, wing?: RoofPart) {
  const low = wing ? volumeSides(kit,h,wing) : sidesOf(kit, ring, h.turn, joined, h.open), up = look.jetty && ring.length === 4 ? grown(ring, [look.jetty, 0, 0, 0]) : ring, high = up === ring ? low : sidesOf(kit, up, h.turn, joined, h.open);
  let top = y; const levels = look.floors.map((f) => { const at = top; top += f; return at; }), n = levels.length, first = levels[1] ?? top, lowWall = look.low ?? look.wall, base = look.base, storeys = detail === 0 && n > 5;
  // Keep the 0.9 m margin of settle() above the uphill side of a courtyard.
  // This changes only the eaves, not the number of storeys or the door level.
  if (h.courts?.high != null) top = Math.max(top, h.courts.high + 0.9);
  // in a front of timber and plaster the windows have frames of wood
  const wood = up !== ring && look.posts === 'timber' ? { ...look, band: 'timber', wide: 0.09 } : look, of = (s: Side, i: number) => i > 0 && s.face === 'front' ? wood : look;
  const wall = (s: Side, a: number, b: number, from: number, to: number, m: string) => {
    if (s.first && look.wallSection) s = { ...s, f: colouredWall(s.f,s.l,m,look.wallSection) };
    if (look.opposite && look.second?.(s)) {
      if (a !== 0) return; // the street façade is drawn in one pass, including its base
      const { offset, look: other } = elevation(look, s);
      let level = y + offset;
      kit.material = other.wall;
      if (detail > 0) s.f.panel(-s.l / 2, s.l / 2, foot - 1, top, 0);
      else if (level > foot - 1) s.f.panel(-s.l / 2, s.l / 2, foot - 1, level, 0);
      if (detail < 2) for (const [i, height] of other.floors.entries()) {
        row(s.f, s.l, level, level, level + height, fit(other, s, i), i ? other.wall : other.low ?? other.wall, { ...other, candles: look.candles }, detail, false);
        level += height;
      }
      return;
    }
    const rows: [number, Hole[]][] = []; let any = false;
    if (!s.party && detail < 2) for (let i = a; i < b; i++) { const list = fit(look, s, i); any ||= list.length > 0; rows.push([i, list]); }
    // below the street on the hillside: cellars with a window or a door of their own
    if (a === 0 && look.lower && !look.second?.(s) && !s.party && detail < 2) for (let k = 1; from + 1.4 < y - k * 2.7; k++) rows.push([-k, lowerStorey(look, s, k)]);
    else if (a === 0 && s.face === 'back' && detail < 2) for (let k = 1; from + 1.4 < y - k * 2.7; k++) rows.push([-k, look.second?.(s) ? look.cellar!(s, k, s.l) : s.l > 3 ? [{ u: s.l * (dice(h.seed, 70 + k) - 0.5) * 0.5, half: 0.45, y0: 0.9, y1: 1.9, pane: 'half' }] : []]);
    if (!any && rows.every(([, r]) => !r.length) || detail > 0) { kit.material = m; s.f.panel(-s.l / 2, s.l / 2, from, to, 0); }
    else {
      let bottom = from;
      for (const [i, r] of rows.sort((p, q) => p[0] - q[0])) { const at = i < 0 ? y + i * 2.7 : levels[i], end = i < 0 ? at + 2.7 : i + 1 < n ? levels[i + 1] : top; if (at > bottom + 1e-3) { kit.material = m; s.f.panel(-s.l / 2, s.l / 2, bottom, at, 0); } row(s.f, s.l, at, at, end, r, m, of(s, i), detail, storeys || (!street(s) && !look.second?.(s))); bottom = end; }
      if (to > bottom + 1e-3) { kit.material = m; s.f.panel(-s.l / 2, s.l / 2, bottom, to, 0); }
      return;
    }
    for (const [i, r] of rows) if (r.length) row(s.f, s.l, i < 0 ? y + i * 2.7 : levels[i], 0, 0, r, m, of(s, i), detail, false);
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
  } else if (high === low && lowWall === look.wall) for (const s of low) wall(s, 0, n, foot - 1, top, look.wall);
  else { for (const s of low) wall(s, 0, 1, foot - 1, first, lowWall); if (n > 1) for (const s of high) wall(s, 1, n, first, top, look.wall); }
  if (high !== low && detail < 2) {
    const f = low[0].f, j = look.jetty!, half = low[0].l / 2; kit.material = 'timber'; kit.quad(f.at(-half, first, 0), f.at(half, first, 0), f.at(half, first, j), f.at(-half, first, j), DOWN);
    if (detail === 0) for (let k = 0, m = Math.max(3, Math.round(half * 2 / 0.75)); k <= m; k++) { const u = mix(-half + 0.12, half - 0.12, k / m); f.block(u - 0.08, u + 0.08, first - 0.2, first - 0.01, 0, j - 0.04); }
  }
  if (detail === 0) {
    const front = high[0], base0 = low[0];
    if (base) for (const s of low) if ((s.face !== 'back' || s.open) && !s.party) { kit.material = base[0]; strips(s, fit(look, s, 0).filter(isDoor), look.wide, foot - 1, y + base[1], 0.03); }
    // the doorstep
    const doors = base0.first ? fit(look, base0, 0) : []; kit.material = 'stone'; for (const o of doors) if (isDoor(o) && o.pane !== 'stall') doorstep(base0, o, y, look, doors);
    if (look.belts) { kit.material = look.belts; for (const s of high) if (street(s) && !(look.opposite && look.second?.(s))) for (let i = 1; i < n; i++) s.f.block(-s.l / 2, s.l / 2, levels[i] - (look.grand ? 0.2 : 0.09), levels[i] + 0.05, 0, 0.05); }
    if (look.corners) { kit.material = look.corners; for (const s of low) if (street(s)) for (const k of [-1, 1]) { const w = look.grand ? 0.61 : 0.34; s.f.block(k > 0 ? s.l / 2 - w : -s.l / 2, k > 0 ? s.l / 2 : -s.l / 2 + w, foot - 1, top, 0, 0.04); } }
    if (look.seam) { kit.material = look.seam; const { f: g, l } = front; g.panel(-l / 2, -l / 2 + 0.34, foot - 1, top, 0.035); }
    if (look.cornice) { kit.material = look.cornice; for (const s of high) if (street(s)) s.f.block(-s.l / 2, s.l / 2, top - 0.2, top - 0.02, 0, 0.16); }
    if (look.posts && n > 1) {
      kit.material = look.posts; const l = front.l, holes = levels.slice(1).map((_, i) => fit(look, front, i + 1));
      for (let i = 1; i < n; i++) { const a = levels[i], b = i + 1 < n ? levels[i + 1] : top; front.f.block(-l / 2, l / 2, a, a + 0.16, 0, 0.04); front.f.block(-l / 2, l / 2, b - 0.14, b, 0, 0.04); for (let k = 0, m = Math.max(2, Math.round(l / 1.1)); k <= m; k++) { const u = mix(-l / 2 + 0.09, l / 2 - 0.09, k / m); if (holes[i - 1].every((o) => Math.abs(o.u - u) > o.half + 0.1)) front.f.block(u - 0.08, u + 0.08, a + 0.16, b - 0.14, 0, 0.04); } }
    }
  }
  if (wing) {
    if (wing.planes) coverMeasured(kit,ring,high,wing.eaves,look,wing.planes,'tile');
    else coverSurface(kit, ring, [], wing.eaves, wing.ridge > wing.eaves, wing.ridge-wing.eaves);
    return wing.eaves;
  }
  if (h.courts) {
    coverCourts(kit, up as P[], h.courts, look, foot, levels, top, detail);
    return top;
  }
  const roofAt = cover(kit, up as P[], high, top, look, detail);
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
    if (!side || side.party || level<2 || !Number.isInteger(level) || !(x>0 && x<1)) continue;
    const {look:face,offset}=elevation(look,side);
    if (level>face.floors.length) continue;
    const at=y+offset+face.floors.slice(0,level-1).reduce((a,b)=>a+b,0);
    balconyPlant(side,fit(face,side,level-1),x,at,style,detail);
  }
  if (look.shapedEnd && high[look.shapedEnd.edge]) shapedGable(high[look.shapedEnd.edge],top,roofAt,look,detail);
  if (look.eavesGallery && detail < 2 && look.floors[n-1] > 4.65) {
    const { f,l }=high[0], half=l/2-.16, deck=top-2.26;
    kit.material = 'dark';
    f.panel(-half,half,deck,top-.12,.022);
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
      const u = lamp ? (lamp[1]-0.5)*l : look.stairOculi ? 0 : ((k + 0.5)/count - 0.5) * (l - 2);
      if (floor != null && (Math.abs(u) > l/2-0.44 || fit(look,side,floor).some(o => Math.abs(o.u-u) - o.half < 0.51))) continue;
      const p = f.at(u, top, 0), height = roofAt(p.x, p.z);
      const gable = floor == null && look.roof.form === 'gable' && height > 1;
      const segments = h.front?.oculusSides ?? 24;
      const r = gable ? Math.min(height * 0.19, segments === 4 ? 0.52 : 0.74) : 0.255;
      // On a low attic wall keep the round vent clear of the top window trim.
      const lintel = floor == null && !gable ? Math.max(0, ...fit(look,side,n-1)
        .filter(o => Math.abs(o.u-u) <= o.half + look.wide + r + .13)
        .map(o => o.y1 + (o.rise ?? 0) + look.wide)) : 0;
      const lift = lintel ? clamp(levels[n-1] + lintel + r + .16 - (top-.65), 0, .21) : 0;
      const mid = floor == null ? top + (gable ? height*0.47 : -.65+lift) : levels[floor] + look.floors[floor]*(floor ? 0.55 : 0.64);
      const point = (i: number, size: number, depth: number) => {
        const angle = (2 * i + 1) * Math.PI / segments;
        return f.at(u + size*Math.cos(angle), mid + size*Math.sin(angle), depth);
      };
      for (let i=0; i<segments; i++) {
        kit.material = 'glass';
        kit.tri(f.at(u,mid,0.024), point(i,r,0.024), point(i+1,r,0.024), f.out);
        kit.material = look.band;
        kit.quad(point(i,r,0.024),point(i+1,r,0.024),point(i+1,r,0.14),point(i,r,0.14));
        kit.quad(point(i,r,0.14),point(i+1,r,0.14),point(i+1,r+0.13,0.14),point(i,r+0.13,0.14),f.out);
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
    for (let k = 1; k < look.piers; k++) {
      const u = (k / look.piers - 0.5) * l;
      f.block(u - 0.13, u + 0.13, first, top, 0, 0.16);
    }
  }
  if (look.front && detail < 2) look.front(high[0].f, levels, top, detail);
  if (look.stair && n > 1 && detail < 2) outerStair(low[0].f, look.stair, y, first, foot, detail);
  if (look.parapet && detail < 2) for (const s of high) if (street(s)) { kit.material = look.wall; s.f.block(-s.l / 2, s.l / 2, top - 0.05, top + 0.8, -0.24, 0.015); kit.material = 'stone'; s.f.block(-s.l / 2, s.l / 2, top + 0.8, top + 0.9, -0.28, 0.06); }
  // from afar a tall house is no bare box: a dark strip a storey on its two longest sides, two triangles each
  if (detail === 2 && n >= STRIPED) for (const s of high.filter((s) => !s.party && s.l > 6).sort((p, q) => q.l - p.l).slice(0, 2)) { kit.material = 'glass'; for (let i = 0; i < n; i++) s.f.panel(-s.l * 0.4, s.l * 0.4, levels[i] + 0.95, levels[i] + 2.05, 0.1); }
  if (detail === 2) return top;
  const f = high[0].f, deep = Math.max(...ring.map((p) => -((p[0] - f.at(0, 0, 0).x) * f.out.x + (p[1] - f.at(0, 0, 0).z) * f.out.z)));
  for (let k = 0; k < (look.chimneys ?? 0); k++) {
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
  if (look.boxDormers && look.roof.form === 'eaves' && deep > 4) {
    const row = fit(look,high[0],n-1);
    for (const index of look.boxDormers) {
      const window = row[index-1];
      if (!window) continue;
      const {u} = window;
      const half = Math.min(0.82, high[0].l/2 - Math.abs(u) - 0.18,
        ...row.filter(o=>o!==window).map(o=>Math.abs(o.u-u)/2-0.12));
      if (half < 0.4) continue;
      const front = 0.48, base = top + front*look.roof.pitch;
      const back = Math.min(deep/2, front + 1.36/Math.max(0.15,look.roof.pitch));
      const cap = top + back*look.roof.pitch + 0.08;
      if (cap - base < 0.6) continue;
      kit.material = look.dormerFinish ?? look.roof.tile;
      f.block(u-half,u+half,top,cap,-back,-front);
      kit.material = 'white';
      f.panel(u-half+0.12,u+half-0.12,base+0.1,cap-0.14,0.015-front);
      kit.material = 'glass';
      f.panel(u-half+0.2,u+half-0.2,base+0.17,cap-0.21,0.03-front);
    }
  } else if (look.dormer && look.roof.form !== 'gable' && look.roof.form !== 'flat' && deep > 7.5) {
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
    wall: stucco, base: r(4) < 0.45 ? ['red', 1.05] : ['rough', 0.5], band: 'stoneOld', wide: 0, deep: 0.3, floors: heights(h.floors, h.kind === 'domus' ? 3.7 : 3.4, 2.7, 0.1),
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
// A possible 7th-century use of a Roman plot. Keep the roof line, bays and door, but close many wide shop openings.
// The choice of infill or a working frontage is a reproducible illustration, not an inventory of excavated houses.
function earlyBase(seed: number): Look['base'] {
  return [dice(seed, 114) < 0.6 ? 'rough' : 'stoneOld', 0.42 + 0.44 * dice(seed, 115)];
}

function reused(h: House, ground?: Ground): Look {
  const prior = roman(h, ground), r = (i: number) => dice(h.seed, i);
  const active = r(112) < 0.27;
  return {
    ...prior, wall: pick(['limeSand', 'limeFaint', 'limeGrey', 'plaster', 'render', 'limeWarm', 'limeCream'], h.seed >> 2),
    band: 'stoneOld', base: earlyBase(h.seed),
    roof: { ...prior.roof, tile: pick(['tileOld', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), over: 0.32 },
    holes(s, i, l) {
      const holes = prior.holes(s, i, l);
      if (i || s.face !== 'front') return holes;
      const { door } = bays(h, 'roman', l);
      return holes.map((o, j): Hole => {
        if (o.pane !== 'taberna') return o;
        if (active && r(125 + j) < 0.6) return o;
        if (holes.length === 1 || j === door) return { u: o.u, half: 0.47, y0: 0, y1: 2.08, pane: 'door', blind: true };
        if (r(135 + j) < 0.34) return { ...o, trade: 'shut' };
        return { u: o.u, half: 0.26, y0: 1.53, y1: 2.28, pane: r(150 + j) < 0.5 ? 'shutter' : 'dark', colour: 'timber' };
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
  return {
    wall: tower ? 'stoneOld' : h.floors === 1 && stoneLow && r(8) < 0.6 ? 'rough' : daub, low: h.floors > 1 ? low : undefined, band: tower ? 'stone' : late ? 'stone' : 'stoneOld', wide: tower || (stoneLow && late) ? 0.13 : 0, deep: 0.22, floors: tower ? heights(h.floors, 3.4, 3, 0.1) : heights(h.floors, mix(2.5, 2.9, r(9)), mix(2.4, 2.6, r(10)), 0.05),
    roof: tower ? { form: 'hip', tile: 'tileOld', pitch: 0.45, over: 0.3 } : { form: h.w < h.d * 0.95 && r(11) < 0.68 ? 'gable' : 'eaves', tile: thatch ? 'thatch' : pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tileOld', 'tile', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), pitch: thatch ? mix(0.8, 1, r(12)) : mix(0.4, 0.56, r(12)), over: thatch ? 0.5 : mix(0.4, 0.6, r(13)), under: 'timber' },
    jetty: late && !tower && h.floors > 1 && r(14) < 0.5 ? mix(0.35, 0.6, r(15)) : 0, posts: late && !tower && h.floors > 1 && r(16) < 0.3 ? 'timber' : undefined, chimneys: late && h.floors > 2 && r(17) < 0.25 ? 1 : 0, frame: 'timber',
    holes(s, i, l) {
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(20) - 0.5) * 0.35, half: 0.42, y0: 0, y1: 1.85, pane: 'door' }] : [{ u: l * (r(21 + i) - 0.5) * 0.45, half: 0.35, y0: 0.95, y1: 1.7, pane: 'half' }];
      if (s.face !== 'front') return i > 0 && l > 4 && r(24 + i) < 0.55 ? [{ u: l * (r(26 + i) - 0.5) * 0.5, half: 0.28, y0: 1, y1: 1.7, pane: r(28) < 0.5 ? 'dark' : 'shutter', colour: 'timber' }] : [];
      const { n, door } = s.first ? front : bays(h, 'medieval', l), shift = (k: number) => n < 2 ? (r(30 + i) - 0.5) * Math.max(0, l - 2.4) * 0.5 : (r(31 + k + i * 5) - 0.5) * 0.5;
      if (i > 0) return across(l, n, (k, u) => k === (door + 1) % n || r(36 + k + i * 9) < 0.55 ? { u: u + shift(k), half: tower ? 0.28 : mix(0.3, 0.42, r(40 + k)), y0: 0.95, y1: tower ? 1.8 : mix(1.65, 1.95, r(44 + i)), rise: tower || (pointed && i === 1) ? 0.4 : 0, pane: r(46 + k + i * 9) < 0.45 ? 'shutter' : r(48 + k) < 0.6 ? 'half' : 'dark', colour: 'timber' } : null);
      const arch = (tower || pointed || (!late && stoneLow && r(50) < 0.3)) && low !== daub;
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
    wall: paint(h.seed, year), base: r(9) < 0.35 ? [year > 1850 && r(10) < 0.5 ? pick(['ochre', 'stoneOld', 'red', 'blue', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 0.9, r(11))] : undefined, band: r(12) < 0.8 ? 'stone' : 'stoneOld', wide: palace ? 0.2 : mix(0.12, 0.17, r(13)), deep: 0.16, floors: heights(h.floors, first, palace ? 3.7 : mix(2.75, 3.1, r(14)), 0.12),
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
    ...base, wall: bare ? 'rough' : pick(['white', 'plaster', 'white', 'wall', 'plaster'], h.seed), low: up && !bare && r(6) < 0.6 ? 'rough' : undefined, base: undefined, band: 'stoneOld', wide: 0.12, deep: 0.2, floors, corners: undefined, cornice: undefined, belts: undefined, seam: undefined, grand: false, dormer: false, chimneys: r(21) < 0.2 ? 1 : 0, stair,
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
    ...base, grand: false, wall: year >= 1900 && r(7) < 0.2 ? pick(['azulejo', 'green', 'yellow', 'azulejo', 'blue'], h.seed >> 5) : base.wall, parapet, base: ['stoneOld', mix(0.5, 0.8, r(8))], band: 'stone', wide: 0.16, floors: heights(h.floors, mix(3.3, 3.8, r(9)), mix(3.1, 3.4, r(10)), 0.14), belts: r(11) < 0.4 ? 'stone' : undefined, cornice: 'stone', corners: r(12) < 0.4 ? 'stone' : undefined, dormer: h.floors > 1 && r(13) < 0.25,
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
    wall: paint(h.seed, year), base: r(5) < 0.6 ? [late ? pick(['stoneOld', 'concrete', 'brick', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 1, r(6))] : undefined, band: late ? 'white' : 'stone', wide: late ? (r(7) < 0.4 ? 0.1 : 0) : 0.13, deep: 0.14, floors: heights(h.floors, 2.9, 2.8, 0),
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
  const walk = moorish ? 0.35 : 1.15, rise = inwards ? wing * pitch : wing * pitch / 2, eaves = flat ? top : top;
  const ring = (g: number, y: number, from: readonly P[]) => grown(from, [g, g, g, g].map((v, i) => v > 0 && sides[i].party ? 0 : v)).map((p) => at(p, y)), band = (a: V3[], b: V3[], m: string, down = false) => { kit.material = m; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; kit.quad(a[i], a[j], b[j], b[i], down ? DOWN : UP); } };
  const eye = ring(-walk, 0, inner), low = flat ? top - 0.05 : inwards ? top - rise - walk * pitch : eaves - walk * pitch, hole = eye.map((p) => p.clone().setY(low)), under = (g: number) => (inwards ? top - rise - 0.08 : top) - g;
  if (flat) band(ring(0, top, q), hole, look.roof.tile);
  else if (inwards) band(ring(0.02, top, q), hole, look.roof.tile);
  else { const o = look.roof.over; band(ring(o, eaves + 0.08 - o * pitch, q), part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), look.roof.tile); band(part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), hole, look.roof.tile); if (detail < 2) { const a = ring(o, eaves + 0.08 - o * pitch, q), b = ring(0, eaves, q); band(a, b, 'timber', true); } }
  if (detail < 2) band(hole, inner.map((p) => at(p, under(0))), look.wall, true);
  // the court: its walls, what holds up the eaves, and what is on its ground
  kit.material = look.wall;
  const yard = sidesOf(kit, [...inner].reverse(), h.turn, undefined), bottom = detail === 2 ? low - 0.03 : h.floor;
  if (detail < 2) for (const [i, o] of yard.entries()) {
    const doors: Hole[] = o.l < 1.6 ? [] : across(o.l, Math.max(1, Math.round(o.l / 3)), (k, u) => r(60 + i * 4 + k) < 0.75 ? { u, half: Math.min(moorish && k === 0 ? 0.7 : 0.45, o.l / 2 - 0.3), y0: 0, y1: moorish ? 1.7 : 2.1, rise: moorish ? 0.4 : 0, pane: r(70 + i + k) < 0.4 ? 'door' : 'dark' } : null).filter((g) => Math.abs(g.u) + g.half < o.l / 2 - 0.1 && g.y1 + (g.rise ?? 0) < under(0.1) - h.floor);
    if (detail === 1) o.f.panel(-o.l / 2, o.l / 2, bottom, under(0), 0);
    row(o.f, o.l, h.floor, h.floor, under(0), doors, look.wall, { ...look, deep: 0.2 }, detail, true);
  }
  const floor = inner.map((p) => at(p, bottom + 0.03)); kit.material = moorish ? 'earth' : 'paving'; kit.quad(floor[0], floor[1], floor[2], floor[3], UP);
  if (detail > 0) return;
  if (!moorish) {
    kit.material = 'stoneOld';
    for (let i = 0; i < 4; i++) { const a = eye[i], b = eye[(i + 1) % 4], n = Math.max(1, Math.round(a.distanceTo(b) / 2.4)); for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / n); turned(kit, p.x, p.z, [[0.2, h.floor], [0.2, h.floor + 0.15], [0.15, h.floor + 0.2], [0.13, low - 0.25], [0.22, low - 0.12], [0.22, low + 0.02]], 6); } }
    const pool = part(inner, 0.32, 0.32, 0.68, 0.68), rim = grown(pool, [0.2, 0.2, 0.2, 0.2]); kit.material = 'stone'; kit.loft(rim.map((p) => at(p, h.floor)), rim.map((p) => at(p, h.floor + 0.16)), [false, true]); kit.material = 'water'; const c = pool.map((p) => at(p, h.floor + 0.18)); kit.quad(c[0], c[1], c[2], c[3], UP);
  } else {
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
function plan(h: House, year: number, ground?: Ground) {
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  const ring = h.outline ? h.outline.slice() as P[] : [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)], style = styleOf(h, year), four = ring.length === 4;
  let look = isHall(h, year) ? hall(h) : isPavilion(h, year) ? pavilion(h) : year === 650 ? reused(h, ground) : style === 'roman' ? roman(h, ground) : style === 'andalusi' ? andalusi(h) : style === 'medieval' ? medieval(h, year) : style === 'farm' ? farm(h, year) : style === 'modest' ? aproned(modest(h, year), h, year < 1800 ? 0 : 0.16) : style === 'iron' ? aproned(iron(h, year), h, 0.4) : style === 'villa' ? villa(h, year) : block(h, year);
  if (year === 1185 && h.plot1000) {
    // Even the halves share the parent's footing. An undivided courtyard retains its
    // inward roof and lower storey, with openings and timberwork from the new frontage.
    look.base = andalusiBase(h.plot1000.seed, !!h.plot1000.from650);
    if (h.kind === 'court') {
      const earlier = andalusi(h);
      look.floors = [earlier.floors[0], ...look.floors.slice(1)];
      look.roof = { ...earlier.roof, tile: look.roof.tile };
    }
  }
  look = dressed(look, h, year, doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w));
  if (!isHall(h, year) && !isPavilion(h, year)) look = faced(look, h, style);
  look = besideCasaMedieval(numberEight(twoFaced(look, h, year, ring, landBy(h)), h, year), h, year);
  if (h.land && !look.terrace && (style === 'modest' || style === 'iron' || style === 'villa' || style === 'block')) look.lower = true;
  if (h.land) { look.land = landBy(h); look.door = doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w); look.room = h.room; }
  if (year === 2026 && h.lidar) {
    // Fit storey heights to the eaves without moving the doorway or the
    // footings. Keep enough wall over every window, even on a short storey.
    const { eaves, ridge } = h.lidar, available = eaves - h.floor, minimum = 2.45;
    const extra = look.floors.map(f => Math.max(0.1, f - minimum)), total = extra.reduce((a, b) => a + b, 0);
    const floors = extra.map(w => minimum + (available - minimum * extra.length) * w / total);
    const roof: Roof = ridge === eaves
      ? { form: 'flat', over: 0.07, pitch: 0, tile: 'gravel' }
      : { ...look.roof, ...(look.roof.form === 'flat' ? { form: 'hip', tile: 'tile', pitch: 0.4, over: 0.24 } : {}), rise: ridge - eaves };
    // A continuous measured roof takes precedence over an invented cut
    // or setback. Manually modelled elevations are excluded in the bake.
    look = { ...look, floors, roof, setback: false };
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
  if (h.courts) return { ring, style, look, court: false, cut: 1 };
  return { ring, style, look, court: four && Math.min(h.w, h.d) >= 7.5 && (h.kind === 'domus' || h.kind === 'court'), cut: four && !look.second && !look.setback && !look.terrace && !look.retained && !h.open && h.d > 10.5 && style !== 'block' && h.floors > 1 && dice(h.seed, 95) < 0.45 ? mix(0.58, 0.72, dice(h.seed, 96)) : 1 };
}
/** Finishes after applying both the generated style and any dated observations. */
export function facadeMaterials(h: House, year: number) {
  const { wall, low, topWall, band, frame, belts, corners, cornice } = plan(h, year).look;
  return { wall, low: low ?? wall, top: topWall ?? wall, band, frame, belts, corners, cornice };
}
/** The doors of a house's ground floor: where (half a metre before the wall), how high over the sea, whether in the front it is entered by; and of those there the steps: how high the last stands over the land, how far out they come. For the tests. */
export function doorways(kit: MeshKit, h: House, year: number, ground?: Ground) {
  const { ring, look, court: yard, cut } = plan(h, year, ground);
  const main = year === 2026 && h.lidar?.parts?.[0];
  const sides = main ? volumeSides(kit,h,main) : sidesOf(kit, cut < 1 && !yard ? part(ring, 0, 0, 1, cut) : ring, h.turn, h.joined, h.open);
  return sides.filter((s) => !s.party && (!look.retained || s.first)).flatMap((s) => { const { look: face, offset } = elevation(look, s), all = fit(face, s, 0); return all.filter(isDoor).map((o) => { const p = s.f.at(o.u, 0, 0.5); return { x: p.x, z: p.z, y: h.floor + offset + o.y0, pane: o.pane, front: s.first, out: [s.f.out.x, s.f.out.z] as P, steps: s.first && o.pane !== 'stall' ? doorstep(s, o, h.floor, look, all) : undefined }; }); });
}
/** The openings of every wall that is no party wall, storey by storey from the ground floor up, as they come to be drawn. For the tests, and to count windows by. */
export function openings(kit: MeshKit, h: House, year: number, ground?: Ground) {
  const { ring, look } = plan(h, year, ground);
  const wings = year === 2026 ? h.lidar?.parts : undefined;
  const sections = wings ? wings.map(w => ({ sides: volumeSides(kit,h,w), style: wingLook(h,look,w), base: wingBase(h,w)-h.floor }))
    : [{ sides: sidesOf(kit, ring, h.turn, h.joined, h.open), style: look, base: 0 }];
  return sections.flatMap(({ sides, style, base }) => (style.retained ? sides.slice(0, 1) : sides).map((s, k) => {
    const { look: face, offset: shift } = elevation(style, s), offset = shift+base;
    return { k, face: s.face, open: !!s.open, free: s.free, l: s.l, levels: face.floors.map((_, i) => face.floors.slice(0, i).reduce((a, b) => a + b, offset)), floors: s.party ? [] : face.floors.map((_, i) => fit(face, s, i)) };
  }));
}
/** An ordinary house, in metres from the forum; heights over the sea. `ground`: the land before it, for the shops of a Roman street, whose floors go up the hill with it. */
export function buildHouse(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  const { ring, style, look, court: yard, cut } = plan(h, year, ground);
  // The snapshot sets the lighting, including a new house of 1873 or a surviving one in 1934.
  if (year < 1900 && !isHall(h, year) && !look.retained) {
    const rich = !!look.grand || h.kind === 'palace' || h.kind === 'tower' || h.kind === 'domus' || h.kind === 'court';
    look.candles = { seed: h.seed, rich };
  }
  if (ground) pavedToWall(kit, h, year, ring, ground, detail);
  if (year === 2026 && h.lidar?.parts) {
    for (const wing of h.lidar.parts)
      raise(kit, h, wing.ring, wingBase(h,wing), h.foot, wingLook(h,look,wing), detail, h.joined, wing);
    return;
  }
  if (look.retained) {
    // Both sides of a propped street wall. Leave the openings on the
    // former upper floors open to the sky and omit the roof and rear block.
    const side = sidesOf(kit,ring,h.turn,h.joined)[0], { f, l } = side;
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
  if (yard) { court(kit, h, ring, look, detail, style === 'andalusi' || !!h.plot1000); return; }
  if (!h.courts && look.setback && !look.second && look.floors.length > 1) {
    // The penthouse starts behind the cornice. Keep the plot's side boundaries,
    // including the irregular back, and place a shallow terrace below it.
    const tiers = Math.max(1, Math.min(look.floors.length - 1, h.front?.setbackLevels ?? 1));
    const floors = look.floors.slice(0, -tiers), last = floors.length;
    const ledge = h.floor + floors.reduce((a, b) => a + b, 0);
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
    if (end < 1 && attic.length === 4) {
      attic = part(attic,start,0,end,1);
    } else if (start || end < 1) {
      const [a,b] = attic;
      const [x0,z0] = lerp(a,b,start), [x1,z1] = lerp(a,b,end);
      let wing = start ? clip(attic, (x,z) => (x0-x)*(b[0]-a[0]) + (z0-z)*(b[1]-a[1])) : attic;
      if (end<1) wing = clip(wing,(x,z) => (x-x1)*(b[0]-a[0]) + (z-z1)*(b[1]-a[1]));
      if (wing.length >= 3) attic = wing;
    }
    raise(kit, h, ring, h.floor, h.foot, { ...look, floors, topWall: undefined, chimneys: 0, dormer: false, roof: { form: 'flat', over: 0, pitch: 0, tile: 'tile' } }, detail);
    if ((h.front?.ledgeRails || h.front?.ledgeHeight) && detail < 2) {
      const {f,l} = sidesOf(kit,ring,h.turn,h.joined,h.open)[0];
      const spans = depth > 0 && !start && end === 1 && h.front.ledgeHeight ? [[0,1]] : [[0,start],[end,1]];
      for (const [a,b] of spans) if ((b-a)*l>0.5) {
        if (h.front.ledgeRails) balustrade(f,(a-0.5)*l,(b-0.5)*l,ledge,true,look.band);
        else {
          kit.material = look.wall;
          f.block((a-0.5)*l,(b-0.5)*l,ledge,ledge+clamp(h.front.ledgeHeight ?? 0,0,2),-0.26,0);
        }
      }
    }
    // The upper volume starts a fresh local floor count. Keep the street edge
    // of each round window, without repeating entry lights above the cornice.
    const roundLights = look.roundLights?.filter(([i])=>i>last).map(([i,u,edge])=>[i-last,u,edge] as const);
    raise(kit, h, attic, ledge, ledge + 1, { ...look, wall: look.topWall ?? look.wall, topWall: undefined, floors: look.floors.slice(last), base: undefined, low: undefined, land: undefined,
      roundLights, entryLights: undefined,
      lower: false, holes: (side, i, length) => look.holes(side, last + i, length) }, detail);
    return;
  }
  // a deep plot: the house itself in front, a lower part behind it
  if (cut < 1) {
    const left = dice(h.seed, 97) < 0.5, wide = mix(0.5, 1, dice(h.seed, 98));
    raise(kit, h, part(ring, 0, 0, 1, cut), h.floor, h.foot, look, detail);
    const low = Math.max(1, h.floors - 1 - (dice(h.seed, 99) < 0.4 ? 1 : 0)), back: Look = { ...look, floors: look.floors.slice(0, low), jetty: 0, posts: undefined, chimneys: 0, dormer: false, cornice: undefined, belts: undefined, corners: undefined, seam: undefined, parapet: false, stair: undefined, roof: { ...look.roof, form: 'gable', over: Math.min(0.3, look.roof.over) }, holes: (s, i, l) => s.face === 'front' ? [] : look.holes(s, i, l) };
    raise(kit, h, part(ring, left ? 0 : 1 - wide, cut, left ? wide : 1, 1), h.floor, h.foot, back, detail, [!!h.joined?.[0] && (left || wide > 0.97), !!h.joined?.[1] && (!left || wide > 0.97)]);
    return;
  }
  raise(kit, h, ring, h.floor, h.foot, look, detail);
  if (!h.courts && h.front?.roofRooms && year >= (h.front.from ?? 2026) && ring.length === 4 && look.roof.form === 'flat') {
    let y = h.floor + look.floors.reduce((a,b) => a+b, 0);
    for (let i = 0; i < h.front.roofRooms; i++) {
      const rooms = part(ring, 0.28 + i * 0.03, 0.19 + i * 0.09, 0.61, 0.79);
      const height = i ? 2.35 : 2.7;
      raise(kit, { ...h, joined: undefined, open: undefined }, rooms, y, y + 1, {
        wall: look.wall, band: look.band, frame: look.frame, wide: 0.06, deep: 0.12, floors: [height],
        roof: { ...look.roof, over: 0.18 },
        holes: (s, _, length) => s.first && length > 4 ? [-1, 1].map(k => ({
          u: k * length * 0.19, half: 0.56, pane: 'plain', y0: 0.95, y1: 1.85
        })) : [],
      }, detail);
      y += height;
    }
  }
}
