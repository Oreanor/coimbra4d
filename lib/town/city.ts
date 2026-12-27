// The whole city as one set of dated things: every street, wall, quarter and building stands `from` a year `to` another,
// and a snapshot is what of them stands in its year (docs/coimbra-timeline/plan.md). The things are in data/*.json,
// scripts/town/bake.mjs picks those of a snapshot and sets its houses, lib/town/Town.ts draws them.
//
// Places are in metres from the forum (FORUM in lib/coimbra.ts): x to the east, z to the SOUTH; heights are metres over the sea.
// Directions are in degrees from north, clockwise: 0 north, 90 east, 180 south.

import type { Trust } from '../coimbra.ts';

export type P = readonly [number, number];
/** It stands in every year from `from` up to, but not in, `to` (none: to this day). Before our era: below 0. */
export type Years = { from: number; to?: number; /** it stood only between two of the snapshots: kept so that the place's story is whole, seen in none of them */ between?: true };
/** How well its PLACE and kind are known, and from what (author, year, page or figure; or "guess: why so"). */
export type Known = { trust: Trust; source: string };

export type Street = Years & Known & {
  id: string;
  /** `steps`: a stair up the hill; `square`: `line` is its outline, else the middle of the way */
  kind: 'road' | 'street' | 'lane' | 'steps' | 'square' | 'bridge';
  /** m from house to house */
  width: number;
  line: P[];
  /** a lane between the houses as they stand, set when a year is built (scripts/town/widths.mjs): [m along its course, from, to, …], from and to across it, m */
  room?: number[];
  /** the place it belongs to (Site.id): the bridges of all ages are one */
  site?: string;
};
/** An area with ordinary houses along its streets. */
export type Quarter = Years & Known & {
  id: string;
  outline: P[];
  /** town: wall to wall along the street; loose: gaps and yards; farms: a few houses in walled gardens */
  kind: 'town' | 'loose' | 'farms';
  /** how much of the street front has houses, 0..1 */
  built: number;
  floors: readonly [number, number];
  /** an ordinary plot: along the street, and back from it, m */
  plot: readonly [number, number];
  /** storeys along single streets (Street.id), where a paper gives them */
  along?: Readonly<Record<string, readonly [number, number]>>;
};
export type Tower = Partial<Years> & { at: P; shape: 'round' | 'square' | 'five' | 'half'; /** across, m */ size: number; /** over the wall's top, m */ up: number; id?: string; /** its true plan, where that is known: metres from the forum, round it; `shape` and `size` then only say it in words */ outline?: P[]; /** its platform over the SEA, m, where that is known; else `up` */ level?: number; /** false: its teeth are gone, though the wall's stand */ teeth?: false; /** a low roof of tiles in their stead */ roof?: true };
export type Gate = Partial<Years> & { id: string; at: P; /** the opening, m */ width: number; height: number; /** open: a gap up to the sky, where a street was cut through what is left of the wall */ arch: 'round' | 'horseshoe' | 'pointed' | 'open'; /** how much of its height the curve of its arch takes, m; none: half the opening */ rise?: number; /** towers to its sides, across, m */ towers?: number; /** how much higher than the wall they stand, m */ up?: number; /** false: an arch that was never shut */ leaves?: false };
export type Wall = Years & Known & {
  id: string;
  /** the place it belongs to (Site.id), if it is part of one */
  site?: string;
  /** town: with a walk behind its teeth; castle: the same, of a keep's yard; garden: low, plain; quay: earth or water-side behind it; aqueduct: arches on piers, `height` over the ground at `line`'s highest, its channel level (`level`: that channel’s top over the sea, where it is known) */
  kind: 'town' | 'castle' | 'garden' | 'quay' | 'aqueduct';
  line: P[];
  closed?: boolean;
  /** over the ground, m */
  height: number;
  /** the walk behind its teeth (without teeth: its top) over the SEA, m, where that is known: one figure, or one for each point of `line`. Then `height` only says it in words of the ground */
  level?: number | readonly number[];
  thick: number;
  /** half-round buttresses up its outer face: where each stands, on the line or near it */
  buttresses?: P[];
  /** how much of a wall that `holds` ground up stands over that ground, m: a parapet along the way behind it */
  parapet?: number;
  teeth: boolean;
  /** the share of its teeth that are broken; none: as its year has it */
  worn?: number;
  /** which hand of its line is the outside, 1 the right, -1 the left; none: down the hill */
  side?: 1 | -1;
  /** a garden wall's own dress, a name of PALETTE; none: its time's habit */
  face?: string;
  /** loopholes, each at its place on the line */
  loops?: P[];
  /** made ground lies behind it up to its top: a wall that holds up a slope */
  holds?: true;
  /** the grounds of one house or one institution: no ordinary house stands inside it (scripts/town/plots.mjs), however deep it is */
  shut?: true;
  towers: Tower[];
  gates: Gate[];
};
/**
 * One place through all the years, whatever stood on it: forum, bishop's palace, museum. Everything that has its `site` belongs together,
 * so one sees what came of what, and what is made better once is better in every year it stands (data/sites.json; an overview of them all: scripts/town/sites.mjs).
 */
export type Site = {
  id: string;
  /** its middle */
  at: P;
  name: { en: string; pt: string; ru: string };
  /** what came of what here, in one line, English */
  story: string;
  /** what is still to be drawn or found out, the weightiest first */
  todo?: string[];
};
/**
 * ONE VOLUME of a building of its own (a name, or at least a known place): drawn by MONUMENTS[kind] (lib/town/monuments). A building that
 * grew is several of them on one `site`, each with its own years: the ranges of the palace stand from the 12th century, the library
 * from 1728, the tower from 1733. What was rebuilt past knowing is a volume that ends and another that begins; what stayed is never given twice.
 */
export type Monument = Years & Known & {
  id: string;
  kind: string;
  /** the place it belongs to (Site.id) */
  site?: string;
  /** how far its drawing has come; none: block */
  model?: 'block' | 'rough' | 'fine';
  at: P;
  /** where its front looks, degrees */
  turn: number;
  /** across the front, from front to back, and up to the ridge, m */
  size: readonly [number, number, number];
  /** its true outline, m from the forum, where a box would not do: a tower of five sides, houses wedged in between walls. `size` is then the box round it */
  outline?: P[];
  /** height of its ground floor over the sea; none: the ground in the middle of its front */
  floor?: number;
  /** why that is not simply the ground before its front: what it stands on, or who measured it (scripts/town/floors.mjs asks) */
  floorFrom?: string;
  /** how high over the floor its name hangs, m; none: no name */
  sign?: number;
  /** what this one has of its kind's own */
  look?: Record<string, string | number | boolean>;
};
export type City = { streets: Street[]; quarters: Quarter[]; walls: Wall[]; monuments: Monument[]; sites?: Site[] };

/**
 * Between which years a house was built (null: no lower end is known), how surely, and when it was wholly made over, if the census has it younger than the plans do.
 * A: dated itself; B: by a plan, a photo or a dated estate; C: by the count of its census block; D: by its neighbours; E: by its looks.
 */
export type Age = [from: number | null, to: number, grade: 'A' | 'B' | 'C' | 'D' | 'E', over?: [number, number]];
/** Rise per metre east and south, then height above sea level at vertex zero. */
export type RoofPlane = readonly [east: number, south: number, height: number];
/** Measured parapet run, distances in metres from the start of the wall. */
export type RoofParapet = readonly [edge:number, start:number, end:number, inset:number, altitude:number];
/** The highest of several pitched roofs. Each group lists indices into slopes.
 * A cap has a clockwise footprint and a plane in the same frame as the roof. */
export type CompoundRoof = {
  slopes: RoofPlane[];
  groups: number[][];
  caps?: { ring: P[]; plane: RoofPlane; dormer?: boolean; chimney?: boolean; tiled?: boolean;
      /** Fewer than two supporting high returns. Height constrained by similar features. */
      inferred?: boolean;
      /** Rise of a dormer ridge above the plane of its two side lips, in metres. */
      gable?: number }[];
  /** Footprint corroborated by the DGT orthophoto as well as LiDAR. */
  photo?: boolean;
};
/** Disjoint roof footprints, street front first. Edges refer back to the
 * original outline, with -1 for a new internal wall between volumes. */
export type RoofPart = { ring: P[]; edges: number[]; eaves: number; ridge: number; planes?: RoofPlane[] };
/** An ordinary house, as scripts/town/plots.mjs sets it. Its front is `w` wide and looks to `turn`; `at` is the middle of the front. */
export type House = {
  at: P; turn: number; w: number; d: number;
  /** its ground floor, and the lowest ground under it, over the sea */
  floor: number; foot: number;
  /** how far the land stands over its ground floor at each corner of its plan, m, less than nothing where it lies lower; for a side whose land does not run straight: there and at even steps on to the next corner; none: level */
  land?: (number | number[])[];
  /** how far the steps before its door may come out into the street, m; none: as far as they need */
  room?: number;
  floors: number;
  /** 0 .. 2^31: everything else about it comes from this */
  seed: number;
  /** Qulumriya only. Hypothetical reuse of a plot on these two streets (650, 1000). */
  plot650?: readonly [string, string];
  /** 1185 only. A hypothetical predecessor and street in 1000. Part 0 is the whole plot, 1 and 2 its halves in ring order. */
  plot1000?: { seed: number; street: string; part: 0 | 1 | 2; from650?: true };
  /** what kind of house of its time (lib/town/houses.ts) */
  kind?: string;
  /** neighbours wall to wall on its left and right, seen from the street */
  joined?: readonly [boolean, boolean];
  /** sides of its plan besides the front that stand free on a street or a square, by their number in the plan (0 is the front); with [number, from, to]: free only so far along it, m, another house stands against the rest */
  open?: (number | readonly [number, number, number])[];
  /** its face, where it was looked at (docs/coimbra-timeline/data-in/seen-2026.json) */
  front?: HouseFront;
  /** a house whose real outline is known (from 1873 on: today's map): in place of `w` × `d` */
  outline?: P[];
  /** Open to the sky. Inner rings run the opposite way to the outside walls.
   * high is the highest ground beside an inner wall, in metres above sea level. */
  courts?: { rings: P[][]; roof: 'tile' | 'flat'; ground: 'paved' | 'green' | 'unknown'; high: number; deck?: number; inferred?: true };
  /** 2024 DGT roof estimates, metres above sea level. The previous guess
   * is retained only when the estimated number of storeys changed. */
  lidar?: { eaves: number; ridge: number; previous?: number; parts?: RoofPart[]; planes?: RoofPlane[]; compound?: CompoundRoof;
    cmc?: boolean; registered?: boolean; repeated?: boolean; neighbour?: boolean; parapets?: RoofParapet[] };
  /** the year it was built, or the likeliest one; none: a house of before the oldest plan */
  built?: number;
  age?: Age;
  /** its front is still the one of the 15th or 16th century (scripts/town/bake.mjs) */
  old?: true;
};
/** public/<snapshot>/town.json.gz */
/**
 * The face of a house that is known. `bays`: axes of windows; `up`: what is over the ground floor, storey by storey: w windows, s a balcony to each,
 * l one along the whole front, p one to the middle pair, m one to the middle axis, e one to an end axis, r one ribbon of glass; the last goes for all above it. Neither: only its wall is known.
 */
export type HouseFront = {
  /** Across the street front from left to right. d door, s glazed shop, p raised display window, g gate, w window, h high light, v grille, x blocked arch, X brick infill, - solid wall.
   * Upper rows use w window, t closed shutters, r wide glazing, s individual railing, b curved balcony, l shared balcony,
   * j Juliet balcony, a large arch, n short window, c covered stone balcony, q recessed loggia,
   * Q single loggia, u open structural bay without glass or rail, X brick infill, - blank wall. Repeated l or q marks one span. */
  ground?: string; rows?: readonly string[];
  /** A contrasting vertical section on the main wall. Fractions from the left, then the plaster colour. */
  wallSection?: readonly [number, number, string];
  /** Trim or door colour at a particular ground-floor bay, counting from one. */
  entryColours?: Record<number, string>;
  /** Exposed brick by default. Some former openings have been rendered over.
   * y keeps a filled window above its sill downstairs, Y a filled full-height opening upstairs. */
  infill?: string;
  /** Override the segmental head on individual upper rows, starting above the ground floor. */
  rowRise?: readonly number[];
  /** A continuous louvred stair window aligned to a ground opening, counting from one. */
  stairScreen?: number;
  /** The ridge reaches the exposed end wall, even beside another street. */
  sideGable?: boolean;
  /** Relative widths of the bays on the ground floor and recess of each shop in metres. */
  groundWeights?: readonly number[]; shopRecess?: readonly number[];
  /** Round windows by storey (one-based), fraction along the wall and optional street edge. */
  roundLights?: readonly (readonly [number, number, number?])[];
  /** Stone balusters at the eaves, independent of the iron balcony rails below. */
  roofBalustrade?: boolean;
  /** Carry the base cladding through the low storey above the shop. */
  doubleBase?: boolean;
  /** Paint of the exposed roof underside and the metal balcony railings. */
  soffit?: string; railFinish?: string;
  /** Other street walls, indexed in the outline starting at the main elevation (0). */
  sides?: Record<number, { ground: string; rows: readonly string[]; arches?: boolean; entryHeads?: string }>;
  /** Different cladding on the last full storey of the primary facade. */
  topWall?: string; topProjection?: number; balconyBase?: string;
  /** Iron gate in the narrow passage just outside the front. */
  sideGate?: 'left' | 'right'; gateWidth?: number; gatePanel?: string;
  /** Openings in the gable or just under the eaves. Round unless polygonal. */
  oculi?: number; oculusSides?: 4 | 8; /** stone balusters on the balconies; 'long': only on those along several windows, the single ones have iron */ balustrade?: boolean | 'long'; shallowRoof?: boolean;
  /** One round stair light between paired windows on each upper storey. */
  stairOculi?: boolean;
  /** Round lights in the ground floor, as fractions along the street wall. */
  entryLights?: readonly number[];
  /** Box dormers aligned with the selected upper openings, numbered from the left starting at one. */
  boxDormers?: readonly number[]; dormerFinish?: string;
  /** Steep lower roof with dormers on each observed wall. o round, a arched, - blank. */
  mansard?: { finish: string; faces: Record<number, string> };
  /** Existing project heights above the terrain datum. Keep the roof line when re-spacing the surveyed floors. */
  profile?: { eaves: number; ridge: number };
  /** Occupied gable with a raised curved verge or the straight roof line.
   * The attic row stays inside the gable. Consecutive l doors share one balcony. */
  shapedEnd?: { edge: number; row: string; straight?: boolean };
  /** Covered open gallery at the eaves, above the last row of windows. */
  eavesGallery?: boolean;
  /** Plinth finish and optional arch profile per ground opening (- straight, a segmental, o round). */
  plinth?: string; entryHeads?: string;
  /** Plants carried by a railing. One-based storey, position along the wall, style, optional edge. */
  balconyPlants?: readonly (readonly [number, number, 'box' | 'vine', number?])[];
  /** Only the street wall is left standing during reconstruction. */
  retained?: boolean;
  frame?: string; band?: string; corners?: string; belts?: string; low?: string;
  flush?: boolean; tall?: boolean; piers?: number; blindSides?: boolean; highEntry?: boolean;
  roof?: 'eaves' | 'gable' | 'hip' | 'flat'; setback?: boolean; terrace?: boolean; end?: 'left' | 'right';
  /** Upper floors behind a lower street wing. Depth is in metres along the sides. */
  setbackLevels?: number; setbackDepth?: number;
  /** Fractions along the street wall occupied by the upper wing. The lower wing
   * to the right can have its own finish. Optional stone rails in front of the exposed roof. */
  setbackStart?: number; setbackEnd?: number; wingWall?: string; ledgeRails?: boolean;
  /** Height of the solid parapet along the lower street wing. */
  ledgeHeight?: number;
  /** Maximum half-width of a ground-floor opening, in metres. */
  entryHalf?: number;
  /** A crowned attic window above each roof-level covered balcony. */
  crownedDormers?: boolean;
  /** Infill colour below the narrow and wide windows of an explicit row. */
  spandrels?: { w?: string; r?: string };
  /** Small stepped service rooms on a flat roof, outside the count of full storeys. */
  roofRooms?: 1 | 2;
  /** Separate frontage on the higher street, with its own floor spacing. The default is the rear wall. */
  reverse?: HouseFront & { floors: number; edge?: number };
  bays?: number; up?: string; wall?: string; rise?: number; /** arches over the doors and windows of the ground floor (main street) */ arches?: boolean; /** the storeys whose windows have carved hoods */ hoods?: readonly number[];
  pane?: 'sash' | 'casement' | 'plain'; shop?: string; rails?: 'iron' | 'timber'; panels?: boolean; bare?: boolean; /** a window in the roof */ dormer?: boolean; /** the first year it is good for (else: since iron balconies are) */ from?: number; /** All of it was seen and dated, so it is drawn as closely in every year from `from` on as today. */ whole?: true;
};
export type Town = {
  year: number; streets: Street[]; walls: Wall[]; monuments: (Monument & { floor: number })[]; houses: House[];
  /** What the ground between them goes by (yards.ts). */
  quarters?: Pick<Quarter, 'id' | 'outline' | 'kind' | 'built'>[];
  /** DGT observations between houses, runs of metre cells [west, north, length], positive green, negative bare. */
  yardCover?: [number, number, number][];
};

export const stands = (thing: Partial<Years>, year: number) => (thing.from ?? -Infinity) <= year && year < (thing.to ?? Infinity);
/** What of the city stands in a year; of a wall, its towers and gates too. */
export function cityIn(city: City, year: number): City {
  const now = <T extends Partial<Years>>(list: T[]) => list.filter((it) => stands(it, year));
  return { streets: now(city.streets), quarters: now(city.quarters), monuments: now(city.monuments), walls: now(city.walls).map((w) => ({ ...w, towers: now(w.towers), gates: now(w.gates) })) };
}

/** The ground at a place, m over the sea. */
export type Ground = (x: number, z: number) => number;
