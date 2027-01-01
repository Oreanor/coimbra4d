// The whole city as one set of dated things: every street, wall, quarter and building stands `from` a year `to` another,
// and a snapshot is what of them stands in its year (sites/coimbra-timeline/plan.md). The things are in data/*.json,
// scripts/town/bake.mjs picks those of a snapshot and sets its houses, lib/town/Town.ts draws them.
//
// Places are in metres from the city origin (CITY_ORIGIN in cities/active.ts): x to the east, z to the SOUTH; heights are metres over the sea.
// Directions are in degrees from north, clockwise: 0 north, 90 east, 180 south.

import type { Trust } from '../../cities/places.ts';

export type P = readonly [number, number];
/** It stands in every year from `from` up to, but not in, `to` (none: to this day). Before our era: below 0. */
export type Years = { from: number; to?: number; /** it stood only between two of the snapshots: kept so that the place's story is whole, seen in none of them */ between?: true };
/** How well its PLACE and kind are known, and from what (author, year, page or figure; or "guess: why so"). */
export type Known = { trust: Trust; source: string };

export const pavingMaterials = ['earth', 'gravel', 'paving', 'cobbles', 'asphalt'] as const;
export type PavingMaterial = typeof pavingMaterials[number];

export type Street = Years & Known & {
  id: string;
  /** Uniform surface specified by the project, independent of the legacy dating rules. */
  paving?: PavingMaterial;
  /** `steps`: a stair up the hill; `square`: `line` is its outline, else the middle of the way */
  kind: 'road' | 'street' | 'lane' | 'steps' | 'square' | 'bridge';
  bridgeStyle?: 'stone-arch' | 'concrete-deck';
  /** m from house to house */
  width: number;
  line: P[];
  /** a lane between the houses as they stand, set when a year is built (scripts/town/widths.mjs): [m along its course, from, to, …], from and to across it, m */
  room?: number[];
  /** where houses stand against it, set when a snapshot is unpacked (streetSides.ts) */
  built?: string;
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
export type Tower = Partial<Years> & { at: P; shape: 'round' | 'square' | 'five' | 'half'; /** across, m */ size: number; /** over the wall's top, m */ up: number; id?: string; /** on a wall with a `dress`: a guard’s post (watchPosts.ts), its roof `up` metres over the wall's top */ post?: 'turret' | 'booth' | 'cabin' | 'twin'; /** Plain solid turret, flat cover or open enclosure. Suppresses conjectural batter and openings. */ finish?: 'solid' | 'cap' | 'open'; /** its true plan, where that is known: metres from the forum, round it; `shape` and `size` then only say it in words */ outline?: P[]; /** its platform over the SEA, m, where that is known; else `up` */ level?: number; /** false: its teeth are gone, though the wall's stand */ teeth?: false; /** a low roof of tiles in their stead */ roof?: true };
export type Gate = Partial<Years> & { id: string; at: P; /** the opening, m */ width: number; height: number; /** open: a gap up to the sky, where a street was cut through what is left of the wall */ arch: 'round' | 'horseshoe' | 'pointed' | 'open'; /** how much of its height the curve of its arch takes, m; none: half the opening */ rise?: number; /** Raised masonry gate block with a deeper passage. */ gatehouse?: true; /** towers to its sides, across, m */ towers?: number; /** how much higher than the wall they stand, m */ up?: number; /** false: an arch that was never shut */ leaves?: false; /** in a wall with a `dress`: no arch, a way between two piers, each so wide, m; its iron leaves stand open */ piers?: { wide: number }; /** in a wall with a `dress`: closed for good, with boarded leaves or with iron bars */ shut?: 'boards' | 'bars'; /** in a wall with a `dress`: the colour of its dressed stones, a name of PALETTE */ stone?: string };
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
  /** a garden wall with a `dress`: its height at each point of `line`, m, where that changes */
  heights?: readonly number[];
  /** a garden wall that is more than plain (wallDress.ts): small teeth along its outer edge, or a low one of ashlar with plastered panels between posts, or brick on a plastered foot, without a coping */
  dress?: 'teeth' | 'panels' | 'brick';
  /** panels: how far along the line the middle of one post stands, m */
  post?: number;
  /** the walk behind its teeth (without teeth: its top) over the SEA, m, where that is known: one figure, or one for each point of `line`. Then `height` only says it in words of the ground */
  level?: number | readonly number[];
  thick: number;
  /** half-round buttresses up its outer face: where each stands, on the line or near it */
  buttresses?: P[];
  /** a solid parapet along the way behind, m. Of a wall that `holds` ground up: how much of its height stands over that ground.
   *  Of a quay: how high it stands over the coping, in place of the railing and of the stairs */
  parapet?: number;
  teeth: boolean;
  /** the share of its teeth that are broken; none: as its year has it */
  worn?: number;
  /** the year from which houses stand on it and not only against it (scripts/town/onWall.mjs) */
  housed?: number;
  /** lengths of its line under such houses, m from its start: no walk and no teeth there; of a quay under a bridge: no railing */
  under?: [number, number][];
  /** how high the railing of a quay stands over its coping, m; none: 0.95 */
  rail?: number;
  /** which hand of its line is the outside, 1 the right, -1 the left; none: down the hill */
  side?: 1 | -1;
  /** a garden wall's own dress, a name of PALETTE; none: its time's habit */
  face?: string;
  /** a garden wall without a coping, rounded on top in its own dress */
  crown?: 'round';
  /** what is left of a house: an uneven top, no coping */
  broken?: true;
  /** loopholes, each at its place on the line */
  loops?: P[];
  /** made ground lies behind it up to its top: a wall that holds up a slope */
  holds?: true;
  /** the grounds of one house or one institution: no ordinary house stands inside it (scripts/town/plots.mjs), however deep it is; points: those grounds, where the line does not go round them */
  shut?: true | readonly P[];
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
  blocks?: readonly import('./structures.ts').Block[];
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
  /** paved ground of its own, its whole plan or these rings: nothing is sown there by rule, the trees of the photographs stand */
  paving?: true | P[][];
};
export type City = { streets: Street[]; quarters: Quarter[]; walls: Wall[]; monuments: Monument[]; sites?: Site[] };

/**
 * Between which years a house was built (null: no lower end is known), how surely, and when it was wholly made over, if the census has it younger than the plans do.
 * A: dated itself; B: by a plan, a photo or a dated estate; C: by the count of its census block; D: by its neighbours; E: by its looks.
 */
export type Age = [from: number | null, to: number, grade: 'A' | 'B' | 'C' | 'D' | 'E', over?: [number, number]];
/** Rise per metre east and south, then height above sea level at vertex zero. */
export type RoofPlane = readonly [east: number, south: number, height: number];
/** Run of a neighbouring roof along an original wall, in metres and absolute height. */
export type AdjoiningRoof = { edge: number; start: number; end: number; top: number;
  /** The adjoining volume also occupies the wall below the street. */
  below?: boolean;
  /** Position along the front, from its centre, when the inferred door was inside the neighbour. */
  entry?: number };
/** A rectangle on one surveyed pitch. Plan coordinates and vectors in metres. */
export type RoofPanel = {
  kind: 'solar' | 'skylight';
  corner: P; across: P; up: P; count?: number;
  /** Circular roof light inscribed in the measured panel. */
  round?: boolean;
  /** White central mullion and diagonal glazing bars at both ends. */
  hipBars?: boolean;
  /** Taper the light towards the start or end of its up vector. */
  pointed?: 'start'|'end';
};
/** Measured parapet run, distances in metres from the start of the wall. */
export type RoofParapet = readonly [edge:number, start:number, end:number, inset:number, altitude:number];
/** The highest of several pitched roofs. Each group lists indices into slopes.
 * A cap has a clockwise footprint and a plane in the same frame as the roof. */
export type CompoundRoof = {
  /** Uniform finish on sloping sheet roofs as well as terraces. */
  finish?: 'gravel'|'tile'|'slate'|'white'|'green'|'red'|'limeSmoke';
  panels?: RoofPanel[];
  slopes: RoofPlane[];
  groups: number[][];
  caps?: { ring: P[]; plane: RoofPlane; dormer?: boolean; chimney?: boolean; tiled?: boolean;
      /** French window behind an iron guard. Width of either curved side in metres. */
      guardedDormer?: number;
      /** Rise of a hipped dormer cap, measured from its four eaves. */
      hipRise?: number;
      cheeks?: 'slate'|'timberWorn'|'white'|'limeCrimson'|'tileGreen';
      /** A raised cover with a distinct finish from the terrace below. */
      finish?: 'slate'|'white'|'tile'|'glassRoof'|'red'|'green'|'gravel';
      /** Glazing on this raised plane, independent of the lower roof. */
      panels?: RoofPanel[];
      /** An inset roof terrace, with walls facing the opening. */
      sunken?: boolean;
      /** A light well that goes on down through the deck of the storey below, so it has no floor here. */
      through?: boolean;
      /** A band of windows along each wall of a light well. The number of panes is assumed. */
      glazed?: boolean;
      /** Fewer than two supporting high returns. Estimated from analogues or shadows. */
      inferred?: boolean;
      /** Rise of a dormer ridge above the plane of its two side lips, in metres. */
      gable?: number }[];
  /** Footprint corroborated by the DGT orthophoto as well as LiDAR. */
  photo?: boolean;
};
/** Disjoint roof footprints, street front first. Edges refer back to the
 * original outline, with -1 for a new internal wall between volumes. */
export type RoofPart = {
  /** Light sheet or terrace surface, distinct from the default clay tiles. */
  finish?: 'white'|'gravel'|'slate';
  ring: P[]; edges: number[]; eaves: number; ridge: number; planes?: RoofPlane[]; panels?: RoofPanel[];
  /** Intersecting ridges within this wing, indexed into its own planes. */
  groups?: CompoundRoof['groups'];
  /** Dormers and chimneys on this wing only, relative to its own vertex zero. */
  caps?: CompoundRoof['caps'];
  /** Outer ends of a measured tile overhang along the first wall, in ring order. */
  overhang?: [P,P];
  /** Exposed roof strips without a wall below them, in perimeter order.
   * Coordinates are [east, south, absolute height] in metres. */
  covers?: { corners: [number,number,number][]; finish: 'tile'|'white' }[];
  /** Independent floor heights in metres where a low street wing abuts a taller house. */
  storeys?: number[];
  /** Convex masonry projections, including ledges below the tile plane. Absolute metres. */
  masonry?: { ring: P[]; bottom: number; top: number }[];
  /** Exposed run for inferred windows, in metres along a partially shared wall.
   * Edge refers to the original outline. Above is the absolute clearance
   * required under the sill where a lower roof meets the wall. */
  windowSpan?: { edge: number; start: number; end: number; above?: number };
  /** Sides of this ring that rise over a lower level of the same building: [side of the ring, absolute height of the
   * roof or the ground below]. The storeys above it have windows; other inner sides stay blind. */
  over?: [number, number][];
  /** Absolute level of the lowest storey, where this level goes down the hill below the street door. */
  base?: number;
  /** Absolute level where its walls end, for a storey that hangs over a narrower one; by default they go down to the ground. */
  hung?: number;
};
/** An ordinary house, as scripts/town/plots.mjs sets it. Its front is `w` wide and looks to `turn`; `at` is the middle of the front. */
export type House = {
  /** Surveyed in this year and drawn by its rules in an earlier one too: data/same-fronts.json. */ drawnAs?: number;
  /** Explicit city profile for a generic house. */
  profile?: import('../architecture/styles.ts').FacadeProfile;
  objectId?: string;
  sourceId?: string;
  /** Measured contact with a neighbouring volume, without replacing an existing facade or roof. */
  adjoining?: AdjoiningRoof[];
  /** The same, found by the build from the models next door (scripts/town/beside.mjs): only the general rule for windows heeds it. */
  beside?: AdjoiningRoof[];
  /** What of its back is behind the stones of the town's wall it stands on, this year only (scripts/town/onWall.mjs). */
  onWall?: AdjoiningRoof[];
  /** Visible walls in the 2026 street survey. Volume zero is the footprint, then towers in order. */
  streetWalls?: import('./streetWalls.ts').StreetVolume[];
  /** Stepped roofs, in world metres. Levels count from the building's base. */
  podium?: number;
  /** Omit way for a roof traced from the survey alone. A separate eave implies a tiled roof. */
  towers?: { way?: number; ring: P[]; top: number; levels: number; eaves?: number }[];
  at: P; turn: number; w: number; d: number;
  /** its ground floor, and the lowest ground under it, over the sea */
  floor: number; foot: number;
  /** how far the land stands over its ground floor at each corner of its plan, m, less than nothing where it lies lower; for a side whose land does not run straight: there and at even steps on to the next corner; none: level */
  land?: (number | number[])[];
  /** A walled yard lies behind it, with a door to it: about 1395 to 1570 (scripts/town/cortinhais.mjs). */
  yard?: true;
  /** how far the steps before its door may come out into the street, m; none: as far as they need */
  room?: number;
  floors: number;
  /** 0 .. 2^31: everything else about it comes from this */
  seed: number;
  /** Qulumriya only. Hypothetical reuse of a plot on these two streets (650, 1000). */
  plot650?: readonly [string, string];
  /** 1185 only. A hypothetical predecessor and street in 1000. Part 0 is the whole plot, 1 and 2 its halves in ring order. */
  plot1000?: { seed: number; street: string; part: 0 | 1 | 2; from650?: true };
  /** Hypothetical door on a partly obstructed medieval frontage, metres from outline[0] along edge 0. */
  medievalEntry?: number;
  /** The back stands on a square a storey lower: there is a way in from it too. */
  belowStreet?: boolean;
  /** Keep this reconstructed entrance on the terrain at the active grid resolution. */
  fitEntry?: boolean;
  /** Only houses added in 1500 on free 1185 plots, never used to place the 1185 town itself. */
  plot1185?: { seed: number; street: string; part: 0 | 1 | 2; restored?: true };
  /** what kind of house of its time (lib/town/houses.ts) */
  kind?: string;
  /** neighbours wall to wall on its left and right, seen from the street */
  joined?: readonly [boolean, boolean];
  /** sides of its plan besides the front that stand free on a street or a square, by their number in the plan (0 is the front); with [number, from, to]: free only so far along it, m, another house stands against the rest */
  open?: (number | readonly [number, number, number])[];
  /** stretches of the outline with room for tiled eaves over them, found by the build (scripts/town/eaves.mjs): side, from, to, m along it */
  eaves?: (readonly [number, number, number])[];
  /** height the wall on the street reaches over the surveyed tiles (data/parapet-fronts.json) */
  rim?: number;
  /** its face, where it was looked at (sites/coimbra-timeline/data-in/seen-2026.json) */
  front?: HouseFront;
  /** a round tower or dome a surveyed house draws itself from near: this one stands for it from afar */
  farBay?: HouseFront['roundBay'];
  /** a house whose real outline is known (from 1873 on: today's map): in place of `w` × `d` */
  outline?: P[];
  /** Open to the sky. Inner rings run the opposite way to the outside walls.
   * high is the highest ground beside an inner wall, in metres above sea level. */
  courts?: { rings: P[][]; roof: 'tile' | 'flat'; ground: 'paved' | 'green' | 'unknown'; high: number; deck?: number; inferred?: true };
  /** 2024 DGT roof estimates, metres above sea level. The previous guess
   * is retained only when the estimated number of storeys changed. */
  lidar?: { eaves: number; ridge: number; previous?: number; parts?: RoofPart[]; planes?: RoofPlane[]; compound?: CompoundRoof;
    /** Eave used to lay out existing windows on the undivided walls. */
    openingEaves?: number;
    cmc?: boolean; registered?: boolean; repeated?: boolean; neighbour?: boolean; shadow?: boolean;
    silhouette?: boolean; multiShadow?: boolean; parapets?: RoofParapet[] };
  /** the year it was built, or the likeliest one; none: a house of before the oldest plan */
  built?: number;
  age?: Age;
  /** its walls are drawn in the manner of this year, not of `built` (scripts/town/outlines.mjs) */
  manner?: number;
  /** In 1960: west, north, east and south of the row it belongs to, under one hipped roof (carmona1960.ts) */
  hood?: readonly [west: number, north: number, east: number, south: number];
  /** In 1934 and 1960: the storeys it was given before those counted today took their place. The slices before 1934 go on from these (scripts/town/plots.mjs). */ guessed?: number;
  /** Of such a house: its eaves and its ridge as measured today, m above the sea. */ tops?: [number, number];
  /** And its floor and foot before it was put on the threshold of today, where the ground is the same. */ reckoned?: [number, number];
  /** its front is still the one of the 15th or 16th century (scripts/town/bake.mjs) */
  old?: true;
};
/** public/<snapshot>/town.json.gz */
/**
 * The face of a house that is known. `bays`: axes of windows; `up`: what is over the ground floor, storey by storey: w windows, s a balcony to each,
 * l one along the whole front, p one to the middle pair, m one to the middle axis, e one to an end axis, r one ribbon of glass; the last goes for all above it. Neither: only its wall is known.
 */
export type HouseFront = {
  /** Across the street front from left to right. d door, s glazed shop, p raised display window, g gate, G full gate, A gate with a glazed transom, P car passage, w window, i window with a low guard, h high light, v grille, V high grille in a tall hall, x blocked arch, X brick infill, - solid wall.
   * Upper rows use w window, t closed shutters, r wide glazing, s individual railing, b curved balcony, l shared balcony, L a window with its sill behind that balcony,
   * j Juliet balcony, i low iron guard on the sill, a large arch, n short window, c covered stone balcony, q recessed loggia,
   * Q single loggia, S stair glazing, T curtain glazing, h slit, v ventilation grille, u open structural bay without glass or rail, X brick infill, - blank wall. Repeated l or q marks one span. */
  ground?: string; rows?: readonly string[];
  /** Only the visible part of a shop front, including its known door.
   * Other display bays remain automatic. Span is a fraction of the street wall. */
  partialGround?: { span:readonly [number,number]; ground:string; leftCount?:number; rightCount?:number };
  /** Metal shutters in front of specific ground openings, numbered from one. */
  shopGrilles?: Record<number,'diamond'|'grid'>;
  /** Crossed ironwork on balcony rails, by storey above the ground floor. */
  crossedRails?: readonly number[];
  /** Projecting stone bands with paired brackets under the upper bays.
   * Levels count from one immediately above the shops. */
  bracketCourses?: readonly number[];
  /** A contrasting vertical section on the main wall. Fractions from the left, then the plaster colour. */
  wallSection?: readonly [number, number, string];
  /** Trim or door colour at a particular ground-floor bay, counting from one. */
  entryColours?: Record<number, string>;
  /** One-based entrance bays with a glazed door leaf above a solid kick panel. */
  glazedDoors?: readonly number[];
  /** Full-width double glazed doors, indexed from one. */
  pairedDoors?: readonly number[];
  /** Details of a single opening, indexed from one in its ground row. A side
   * light and the entrance share the same arch and transom. */
  shopfronts?: Record<number, {
    sidelight?:'left'|'right'; transom?:boolean; step?:boolean; forkedLintel?:string;
    /** One masonry opening can contain both a glass door and display glass.
     * Leaf limits are fractions from the left jamb. A recessed door can have
     * splayed returns from the adjoining displays. */
    leaf?: 'glass'|'glassPair'|'panelPair'; doorSpan?:readonly [number,number];
    splayed?:boolean; pale?:boolean; vents?:boolean; valance?:string; apron?:string; surround?:string;
    /** Fixed panes below a transom, separate from a door. The glass can be backed by a painted screen. */
    display?:number; backing?:string; bottomRail?:boolean; landing?:boolean;
    handle?:'right'; latticeLight?:boolean; reveal?:string;
    /** A recessed passage, a fanlight with a grille, or a separately framed window over a lower entrance. */
    openBay?:boolean; topWindow?:boolean; fanGrille?:boolean;
    /** Open folding leaves stacked against both reveals. */
    foldedSides?:boolean;
    /** Fixed flanking lights can have painted bases. No hinged leaf is inferred. */
    displayBase?:string; basePanel?:string;
    /** A display with bevelled sides, or one awning across adjacent openings. */
    angledDisplay?:boolean; awningSpan?:readonly [number,number];
    /** A single entrance with a ramp and steps, separated by a handrail. */
    rampSide?:'left'|'right'; checkedFloor?:boolean;
    /** A porch carried by two columns, with a triangular stone pediment. */
    portico?:boolean; twistedArch?:boolean;
    /** Alternating square tiles on the jambs and lintel of a straight opening. */
    checkedTrim?: readonly [string,string];
    glassGrid?:readonly [number,number]; halfPanel?:boolean;
  }>;
  /** Visible faces of a deep timber roof overhang, indexed by outline edge.
   * Each support is located as a fraction of the length along that wall. */
  bracedEaves?: Record<number,readonly number[]>;
  /** Upper panes within the sloping verge, above the last window row. */
  gableLights?: number;
  /** A covered cut through the corner. The outer bay marked P and the
   * adjoining street are open behind one pier. Depth is along the return. */
  cornerPassage?: {end:'left'|'right'; depth:number; steps?:number};
  /** Ironwork and visible bearing stones of continuous balconies, by storey. */
  balconyDetail?: Record<number,{pattern?:'rings'|'ringBand'|'wave'|'scroll'|'lattice'|'uprights'|'boards'; corbels?:number; paired?:boolean}>;
  /** Outdoor unit on the street wall. Storey, window number and lower corner. */
  wallUnit?: readonly [number,number,'left'|'right'|'between'];
  /** Columns and rows of glass on a known storey. */
  paneGrid?: Record<number, readonly [number,number]>;
  /** Storeys with an undivided top light above paired balcony doors. */
  balconyLights?: readonly number[];
  /** Paired lights with an undivided transom also occur above fixed windows. */
  transomRows?: readonly number[];
  /** Width and window divisions at an individual opening, numbered from one.
   * Keep fixed lights flanking a French window within its single stone arch. */
  bayDetails?: Record<number,Record<number,{
    width?:number; grid?:readonly [number,number]; sideLights?:boolean;
    /** A taller round-headed centre flanked by two square-headed lights. */
    serliana?:boolean; diamondTransom?:boolean;
    curvedRail?:boolean; carvedFrame?:boolean;
    stoneBalusters?:'triple'|'continuous';
    /** A continuous grid follows the arch. A lower louvre replaces only its bottom half. */
    archedGrid?:boolean; lowerLouvre?:boolean;
    fanTracery?:boolean; ogeePair?:boolean; recess?:number;
    /** A Manueline lintel of three lobes; a painted surround over the stone; a barred eight-sided light above the door. */
    cusped?:boolean; painted?:string; octagon?:boolean;
    /** Rough bossed blocks up both jambs, smooth stone between them. */
    blocked?:boolean;
    triangularHood?:boolean;
    /** A straight-headed door between fluted pilasters, a low round hood over it. */
    roundHood?:boolean;
    /** Half-width of a low open pediment over this bay and its neighbours, m. */
    wideHood?: number;
    /** Paint of this window alone; its iron guard stands between the jambs and has the same paint. */
    frame?: string; insetRail?: boolean;
    /** An open porch behind the arch: a low parapet with ironwork, a timber door on the back wall.
     * `sill`: height of the parapet over the foot of the opening, m. */
    porch?: { sill: number; wall: string }; transomPanes?:number; transomFinish?:string; stoneCap?:boolean; shutterBox?:string;
  }>>;
  /** Square ceramic cladding on the masonry between windows, by level. */
  tileRows?:readonly number[];
  /** Override the segmental lintel on an individual bay. Level and bay count from one. */
  headRise?: Record<number,Record<number,number>>;
  /** Align the high street with the upper courses of the low street. */
  alignUpper?: boolean;
  /** A frieze of rectangular (r) or segmental (a) inset panels above the last row. */
  friezePanels?:string;
  /** Hardware positioned along a wall, relative to the floor on that side. */
  fittings?: readonly {edge:number; level:number; at:number; height:number; kind:'unit'|'lamp'|'dish'|'pot'}[];
  /** Rounded stone arrises or a curved facing on a narrow cut corner. */
  roundTrim?: readonly number[];
  /** Small pitched dormers specified separately for each side of a roof. */
  roofLights?: Record<number,readonly number[]>;
  /** Position along the eaves and distance behind them in metres. */
  roofStack?: {edge:number; at:number; inset:number};
  /** Position as a fraction of the facade edge, from its first vertex. */
  downpipes?: {edge:number; at:number; finish:string}[];
  /** Storey and consecutive outline edges joined by a continuous iron balcony. */
  wrapRails?: readonly (readonly [number,number,number])[];
  /** Storeys with corbels and arched ironwork below the top rail of individual balconies. */
  bracketRails?: readonly number[];
  /** One large pane in each sliding sash, without the small glazing bars. */
  simpleSash?: boolean;
  /** Exposed brick by default. Some former openings have been rendered over.
   * y keeps a filled window above its sill downstairs, Y a filled full-height opening upstairs. */
  infill?: string;
  /** Override the segmental head on individual upper rows, starting above the ground floor. */
  rowRise?: readonly number[];
  /** A continuous louvred stair window aligned to a ground opening, counting from one. */
  stairScreen?: number;
  /** Glazing of a stair on a return wall. Edge, first bay at ground level, highest storey. */
  stairGlazing?: readonly [number, number, number];
  /** Blue and white tile medallions on a blank bay. Storey and fraction along the wall. */
  tileMedallions?: readonly (readonly [number, number])[];
  /** Arched case for a small wall lantern. Fraction along the street wall and frame finish. */
  lampNiche?: readonly [number, string];
  /** A continuous fabric canopy above a group of ground-floor openings.
   * Edge, first and last opening (one-based), finish. */
  shopCanopies?: readonly (readonly [number, number, number, string, ('archedCentre'|'split')?])[];
  /** The ridge reaches the exposed end wall, even beside another street. */
  sideGable?: boolean;
  /** Relative widths of the bays on the ground floor and recess of each shop in metres. */
  groundWeights?: readonly number[]; shopRecess?: readonly number[];
  /** Widths for an upper row with this number of bays. Larger values leave room for recessed balconies. */
  upperWeights?: readonly number[];
  /** Height shares of storeys within the measured eaves. */
  storeyWeights?: readonly number[];
  /** Continuous glass between the upper floors. Fractions along the elevation, then number of panes.
   * A post splits an inset window below a separate ribbon on the top storey. */
  /** For glass masonry, panes counts columns and blockRows counts courses. */
  curtains?: readonly { span: [number,number]; panes: number; blockRows?: number; post?: number; height?: readonly [number,number]; frame?:string; transom?:number; recess?:number }[];
  /** Vary a ribbon window by upper row, counting from one. Heights are fractions of the storey. */
  ribbonRows?: Record<number,Record<number,NonNullable<HouseFront['curtains']>[number]>>;
  /** Opaque facing on the OUTSIDE of a projecting balcony. On a bow this
   * covers just the slab and the lower part of the guard. */
  balconyApron?: string;
  /** A raised part of the street parapet. Span along the front, then metres above its eaves. */
  raisedCoping?: readonly [number,number,number];
  /** Scrolled parapet ends, optional central roundels and the painted border on each wall. */
  scrolls?: Record<number, { count: number; trim: string; field?: string }>;
  /** A single roof light between axes, or a full-width dormer. Fractions along the street wall. */
  dormerSpan?: readonly [number,number];
  /** Two separate casements in the same box, separated by a solid central pier. */
  pairedDormerLights?: boolean;
  /** Opaque loggia fronts, in place of openwork concrete. */
  loggiaFinish?: string;
  /** Raised principal floor above basement lights. Metres above the front pavement. */
  raisedBase?: number;
  /** Storeys of less than 2.3 m, counted on a photograph and confirmed by the measured eaves. Without it the walls would rise above their roof. */
  lowStoreys?: boolean;
  /** Raise the window row while keeping the doors on the pavement. */
  sillLift?: number;
  /** The photograph shows its doors going down to the sloping pavement, their heads level, without steps. */
  pavementDoors?: boolean;
  /** Ground openings indexed from one. Head height above the pavement in metres. */
  entryWidths?: Record<number,number>; entryHeights?: Record<number,number>; awnings?: Record<number,string>; foldedGates?: readonly number[];
  /** Surface panels, heads and rail screens on the street elevation. Level numbers start at 1.
   * span and height are fractions along the wall and up the storey. Depth in metres. */
  facingPanels?: readonly { levels: readonly number[]; span: readonly [number,number]; height: readonly [number,number];
    finish:string; depth?:number; louvres?:number; edge?:number; fins?:number }[];
  /** Recess the ground wall behind a line of columns, indexed by outline edge.
   * A shared corner needs only one column. */
  colonnade?: Record<number, { depth: number; count: number; finish: string; radius?: number; square?: boolean; handrail?: string; /** the ceiling over it; concrete by default */ soffit?: string }>;
  /** Successive terraces, starting at ground (first=0). Inset in metres per edge of the
   * original footprint. A jog recesses one end of the front (width, depth, optional left side).
   * Rails give edge and start/end fractions on the resulting terrace. */
  /** Where a wing ends, plan replaces the parallel offsets. Each point gives metres along
   * the first edge, metres inward and the original edge for its windows (-1 for a blind wall). */
  tiers?: readonly { first:number; inset:readonly number[]; /** stands out beyond the tier below it */ overhang?:true; /** the same body without the lower pieces at its back, its front goes on through */ cut?:true; plan?:readonly (readonly [number,number,number])[]; wall?:string;
    /** Survey relative to the first vertex of this particular setback. */
    measured?: { outline:P[]; roof:CompoundRoof };
    /** How far each wall of this outline ends below its eaves, by edge, where the measured roof comes down lower. */
    drops?: Record<number,number>;
    /** Projecting tiled lips on the specified edges, below the next storey.
     * Planter positions are fractions along a terrace edge. */
    eavesEdges?: readonly number[]; planters?: readonly (readonly [number,number])[];
    /** Local pitched roofs over lower wings. Bounds in metres along and behind the first wall.
     * A bellcote is open on both sides and carries its own small cap. */
    caps?:readonly { box:readonly [number,number,number,number]; rise:number; form?:'hip'|'eaves'|'gable'|'shed'; tile?:string; bellHeight?:number; clerestory?:readonly [height:number, panes:number] }[];
    raisedCoping?: HouseFront['raisedCoping'];
    jog?:readonly [number,number,'left'?]; rails?:readonly (readonly [number,number,number])[] }[];
  /** A small circular turret with a conical roof, independent of the occupied storeys.
   * Position in metres along the first wall and back from it, height above the roof deck. */
  turret?: { centre:[number,number]; radius:number; height:number; rise:number; finish:string; cap:string; slots?:number };
  /** Circular corner bay or lantern. Centre along and inward from the front,
   * cornice, tip and window sills in the same height datum as the survey. */
  roundBay?: { centre:[number,number]; radius:number; top:number; peak:number;
    sills:number[]; finish:string; dome?:boolean; octagonal?:boolean;
    /** Only from afar: nearer the house draws its own. */ far?:boolean };
  /** Raised section at the left of the street elevation with its own roof. */
  atticWing?: { width:number; depth:number; eaves:number; ridge:number };
  /** Flat rooftop volumes above an irregular footprint. Boxes are in metres in
   * the original front's coordinate system, stacked from the lowest upwards. */
  roofSteps?: readonly { box:readonly [number,number,number,number]; height:number; wall?:string }[];
  /** One-based axes divided by masonry piers, and basement lights per bay. */
  paired?: readonly number[]; vents?: readonly number[];
  /** Detached retaining wall. Local metres from the first corner along the
   * frontage and out towards the pavement. Vertical levels are absolute. */
  gardenWall?: { span:[number,number]; out:number; bottom:number; top:number;
    finish:string; mesh?:boolean; gates?:[number,number][]; /** Head of the gates, where the wall runs on over them. */ gateTop?:number; landing?:number };
  /** Wall above the cornice, with an optional raised gable over part of one side. */
  parapetHeight?: number;
  /** Openwork panels of clay let into that wall, evenly along it. */
  parapetPanels?: { count: number; finish: string };
  /** The same rough blocks up both corners of the front, through this many storeys. */
  blockedCorners?: number;
  pediment?: { edge: number; span: [number,number]; windows: number; eye?: boolean };
  /** Frame of exposed metal along the edge of a flat roof. */
  roofRail?: { edge:number; span:[number,number] };
  /** Projecting glass bay over the entrance of a secondary street wall. Axis counts from one. */
  glassBay?: { edge:number; axis:number; projection:number;
    /** A bay hanging over an open entrance: metres above the pavement of its side where it begins, and above the eaves where it ends. */
    from?:number; over?:number };
  /** Open iron bars across a recessed balcony. */
  loggiaRails?: boolean;
  /** Round windows by storey (one-based), fraction along the wall and optional street edge. The last fraction sets the centre vertically within the storey. */
  roundLights?: readonly (readonly [number, number, number?, number?])[];
  /** Stone balusters at the eaves, independent of the iron balcony rails below. */
  roofBalustrade?: boolean;
  /** Carry the base cladding through the low storey above the shop. */
  doubleBase?: boolean;
  /** Paint of the moving leaves of casements, where the fixed frame round them has another. */
  leafFinish?: string;
  /** Paint of the exposed roof underside and the metal balcony railings. */
  soffit?: string; railFinish?: string;
  /** How far the surveyed eaves over an edge lie under those of the street, m. The wall there and its rows of windows end lower. */
  eavesDrop?: Record<number, number>;
  /** Other street walls, indexed in the outline starting at the main elevation (0). */
  sides?: Record<number, {
    /** A wing with fewer, taller storeys under the same eaves. Split is a fraction
     * from the left on a return with its own floor count. Leave unused bays blank. */
    tallWing?: { split: number; side: 'left' | 'right'; floors: number };
    /** Visible part of the free wall, measured from the left. Omitted rows stay automatic. */
    span?: readonly [number,number]; shopfronts?: HouseFront['shopfronts']; paneGrid?: HouseFront['paneGrid'];
    /** One row of shop entrances on a staircase can span several low street levels. */
    mergeBase?:number;
    /** On a street that falls along the wall, how far its lowest storey begins under the pavement of the middle, m. */
    lowerBy?:number; transomRows?:HouseFront['transomRows']; crossedRails?:HouseFront['crossedRails'];
    tileRows?:HouseFront['tileRows'];
    bayDetails?:HouseFront['bayDetails'];
    shopGrilles?:HouseFront['shopGrilles']; shopRecess?:HouseFront['shopRecess'];
    /** Height of the window row above the main entrance on an uphill return. */
    sillLift?: number;
    /** Exterior stair to a raised side entrance, measured from the house datum. */
    stair?: { threshold:number; run:number };
    ground: string; pairedDoors?: HouseFront['pairedDoors']; plinth?: string; entryWidths?: HouseFront['entryWidths']; entryHeights?: HouseFront['entryHeights']; awnings?: HouseFront['awnings']; wallSection?: HouseFront['wallSection']; rows: readonly string[]; arches?: boolean; entryHeads?: string; rowRise?: readonly number[]; glazedDoors?: readonly number[]; wall?: string; low?: string; infill?: string; groundWeights?: readonly number[]; entryColours?: Record<number,string>; plinthHeight?: number; followPavement?: boolean; upperHalf?: number; upperTop?: number; floors?: number; upperWeights?: readonly number[]; ribbonRows?: HouseFront['ribbonRows']; curtains?: HouseFront['curtains']; pane?: HouseFront['pane']; tall?: boolean; highEntry?: boolean; frame?: string; band?: string; shop?: string; bare?: boolean }>;
  /** Different cladding on the last full storey of the primary facade. */
  topWall?: string; topProjection?: number; balconyBase?: string;
  /** Iron gate in the narrow passage just outside the front. */
  sideGate?: 'left' | 'right'; gateWidth?: number; gatePanel?: string;
  /** A barred courtyard gate, between a corner and the opposite jamb on the project plan.
   * At a bend it can be perpendicular to the house front. The grille has two leaves. */
  yardGate?: { corner:number; end:P; greenery?:boolean; arched?:boolean;
    /** A pair of solid leaves at the house end of a plastered enclosure. */
    plastered?: { lower:string; upper:string; leaves:string } };
  /** Bracket-mounted lantern on the street wall. Fraction along it from the left. */
  lantern?: number;
  /** Storey carrying the lantern, counting from one. */
  lanternLevel?: number;
  /** Upper windows seen through a gap. Leave the rest of the wall procedural.
   * Edge index, one-based level and visible span as fractions along that edge. */
  partialWindows?: readonly { edge:number; level:number; span:readonly [number,number]; count:number; frame?:string; shutterBox?:string }[];
  /** Openings in the gable or just under the eaves. Round unless polygonal. */
  oculi?: number; oculusSides?: 4 | 6 | 8; diamondLight?: boolean; /** stone balusters on the balconies; 'long': only on those along several windows, the single ones have iron */ balustrade?: boolean | 'long' | 'lattice'; shallowRoof?: boolean;
  /** Short attic windows above a projecting tiled lip, separate from the occupied floors. */
  atticBays?: number;
  /** Arched attic lights per edge, separate from the habitable levels. */
  archedAttic?: Record<number,number>;
  /** Storey with two windows flanking a bowed ceramic relief. */
  ceramicCrest?: number;
  /** Number of projecting blocks along the front cornice. */
  parapetTeeth?: number;
  /** High opening in a separate wall band below the pediment. */
  oculusBelowGable?: boolean;
  /** The main elevation alone hides the foot of the roof. A number sets the height of the screen in metres. */
  frontParapet?: boolean | number;
  /** One round stair light between paired windows on each upper storey. */
  stairOculi?: boolean;
  /** Round lights in the ground floor, as fractions along the street wall. */
  entryLights?: readonly number[];
  /** Box dormers aligned with the selected upper openings, numbered from the left starting at one. */
  boxDormers?: readonly number[]; dormerFinish?: string; pitchedDormers?: boolean;
  /** Steep lower roof with dormers on each observed wall. o round, a arched, w rectangular, b crowned with a projecting stone balcony, - blank. */
  mansard?: { finish: string; faces: Record<number, string>; crown?: { rise:number; finish:string };
    /** Include the steep skirt in the measured eaves datum. D is a paired light. */
    skirt?:number;
    /** How much lower the slate band ends over each wall, where the roof behind comes down below it. */
    drops?:Record<number,number> };
  /** Glazed balconies wrap a bevel on the right, from a fraction of the front to a fraction of the return. */
  cornerBalconies?: { start: number; end: number };
  /** Existing project heights above the terrain datum. Keep the roof line when re-spacing the surveyed floors. */
  profile?: { eaves: number; ridge: number;
    /** Survey spans the full footprint. Suppress the random lower rear wing. */
    fullDepth?: boolean;
    /** Each wing keeps its own footprint, origin and eaves. */
    parts?: RoofPart[];
    /** A registered roof can survive refitting the floors if the footprint still matches. */
    measured?: { outline: P[]; roof: CompoundRoof;
      /** Maximum visible rows beneath the upper entrance on sloping terrain. */
      lowerStoreys?: number;
      /** Adjacent roof footprint along the wall in metres, with its top altitude. */
      adjoining?: AdjoiningRoof | AdjoiningRoof[] };
    /** Level and cut line of a flat street wing below a single upper floor. */
    ledge?: { level: number; line: [P,P] } };
  /** Occupied gable with a raised curved verge or the straight roof line.
   * The attic row stays inside the gable. Consecutive l doors share one balcony. */
  shapedEnd?: { edge: number; row: string; straight?: boolean;
    /** A triangle in the middle and a shoulder at either end, upright towards it, with a stone ball on the corner. */
    broken?: boolean;
    /** Painted verge along the roof line. n marks a short light below a low slope. */
    trim?: string; frieze?:string };
  /** Tiled eaves projecting from an edge of a measured roof, with a timber underside. */
  tileLip?: number | readonly number[];
  /** Covered open gallery at the eaves, above the last row of windows. */
  eavesGallery?: boolean;
  /** Confirmed window intervals behind the rail, from the left. */
  galleryWindows?: readonly (readonly [number,number])[];
  /** Ground opening heads (- straight, a segmental, o round, f rectangular with a wrought fanlight and stone hood, F fanlight without a hood, c clipped corners on a glazed door). */
  plinth?: string; plinthHeight?: number; entryHeads?: string;
  /** Low storeys, yet the photograph shows the doors of a side street with their heads in one line (no. 6712). */
  levelHeads?: boolean;
  /** Tall doors, by number: height of the leaves under the light, and which lights have wrought scrolls whatever the head. */
  entryLeaves?: Record<number,number>; wroughtLights?: readonly number[];
  /** Plants carried by a railing. One-based storey, position along the wall, style, optional edge. */
  /** A trailing plant on the upper edge of a wall uses the level below its rooting point. */
  balconyPlants?: readonly (readonly [number, number, 'box' | 'vine' | 'sill' | 'trailing' | 'pot', number?])[];
  /** Surviving street walls without a roof. 'level' keeps the straight wall head and any recorded returns. */
  retained?: boolean | 'level';
  /** Broken wall heads above the last complete course. Metres at evenly spaced points along each edge. */
  wallRemains?: Record<number, readonly number[]>;
  /** Horizontal steel ties across a surviving wall. Edge, storey below the tie,
   * fractions from left to right. Ignored for a roofed building. */
  wallTies?: readonly (readonly [number, number, number, number])[];
  /** Paint of the outer box round sashes of another colour. The rail divides them at a fraction of the height. */
  casing?: { finish: string; rail?: number };
  frame?: string; band?: string; corners?: string; belts?: string; low?: string;
  /** Party walls identified by the original edge indices after rotating the plan. */
  blindEdges?: readonly number[];
  flush?: boolean; tall?: boolean; piers?: number | readonly number[]; blindSides?: boolean; highEntry?: boolean;
  /** A shed roof has a single pitch rising away from the street edge. */
  roof?: 'eaves' | 'gable' | 'hip' | 'shed' | 'flat'; setback?: boolean; terrace?: boolean; end?: 'left' | 'right';
  /** Finish of a pitched roof when the street view shows a different covering. */
  roofFinish?: 'tile' | 'tileOld' | 'tilePale' | 'slate' | 'lead' | 'red';
  /** Upper floors behind a lower street wing. Depth is in metres along the sides. */
  setbackLevels?: number; setbackDepth?: number;
  /** A continuous guard in front of the recessed top storey. */
  setbackRail?: string;
  /** Start the upper volume at the depth of this outline vertex (front starts at 0).
   * Useful for a low street wing extending in front of an irregular rear building. */
  setbackCorner?: number;
  /** Upper floors over part of an irregular podium. Indices run in outline order,
   * closing across terraces. Each upper wall uses the rows of its starting vertex. */
  setbackPath?: readonly number[];
  /** Raise the parapet over each group of windows at the setback and recess the glazing between groups. */
  bayParapets?: boolean;
  /** Width limit for slit windows in a surveyed upper row, in metres. */
  upperHalf?: number;
  /** Optional wider opening inside a bowed balcony, half-width in metres. */
  bowHalf?: number;
  /** Head above the sill's storey datum for upper openings in tall industrial or commercial floors. */
  upperTop?: number;
  /** Ground-floor windows can be much narrower than the vehicle gates next to them. */
  windowHalf?: number;
  /** Sill of the ground-floor windows over the floor, m, where the street view shows them almost down to the pavement (0.85 without it). */
  groundSill?: number;
  /** Walls (edges of the outline) that go up to the slanting tiles without a cornice across them. */
  plainHead?: readonly number[];
  /** A tiled lip along the lower street eaves in front of the upper volume. */
  ledgeEaves?: boolean | readonly number[];
  /** Fractions along the street wall occupied by the upper wing. The lower wing
   * to the right can have its own finish. Optional stone rails in front of the exposed roof. */
  setbackStart?: number; setbackEnd?: number; wingWall?: string; ledgeRails?: boolean;
  /** Height of the solid parapet along the lower street wing. */
  ledgeHeight?: number;
  /** Moulded outline of the triangular front beneath the tiled gable. */
  gableTrim?: string;
  /** Maximum half-width of a ground-floor opening, in metres. */
  entryHalf?: number;
  /** A crowned attic window above each roof-level covered balcony. */
  crownedDormers?: boolean;
  /** Infill colour below the narrow and wide windows of an explicit row. */
  spandrels?: { w?: string; r?: string };
  /** Small stepped service rooms on a flat roof, outside the count of full storeys. */
  roofRooms?: 1 | 2;
  /** Roof footprints are fractions along the first wall, then towards the back, in the surveyed quadrilateral. */
  roomPlan?: [number,number,number,number];
  /** Optional smaller service block above the first, both in the same roof coordinates. */
  upperRoomPlan?: [number,number,number,number];
  /** A flat central roof below the crests of tiled pitches, with an optional lower terrace at the back. */
  roofWell?: { box:[number,number,number,number]; drop:number; finish:string; terrace?:number };
  /** Separate frontage on the higher street, with its own floor spacing. The default is the rear wall. */
  reverse?: HouseFront & { floors: number; edge?: number };
  bays?: number; up?: string; wall?: string; rise?: number; /** arches over the doors and windows of the ground floor (main street) */ arches?: boolean; /** the storeys whose windows have carved hoods */ hoods?: readonly number[];
  pane?: 'sash' | 'casement' | 'plain'; shop?: string; rails?: 'iron' | 'timber'; panels?: boolean; bare?: boolean; /** a window in the roof */ dormer?: boolean; /** the first year it is good for (else: since iron balconies are) */ from?: number; /** All of it was seen and dated, so it is drawn as closely in every year from `from` on as today. */ whole?: true;
};
export type YardSettings = {
  paved: number; garden: number; vines: number; lawn: number; fallow: number; laid: boolean;
};
type LampSite = { id: string; at: P; turn: number; source: string } & (
  { mount: 'post' } | { mount: Exclude<import('./lampFixtures.ts').Mount, 'post'>; height: number }
);
export type NightSettings = { windows: number; glow: number; electric: boolean; lamps?: LampSite[] };
export type Town = {
  cityId?: string;
  lighting?: NightSettings;
  yards?: YardSettings;
  year: number; streets: Street[]; walls: Wall[]; monuments: (Monument & { floor: number })[]; houses: House[];
  /** Evidence for existence and location in this snapshot, in houses order. Kept apart from the survey of the building itself. */
  houseEvidence?: import('./trust.ts').Evidence[];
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

/** Metres over the sea. For a foundation, cap the bank height at the local water surface inside the channel. */
export type Ground = (x: number, z: number, use?: 'foundation') => number;
