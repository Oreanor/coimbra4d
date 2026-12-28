// Coimbra through time: a place of its own on the game's engine (sites/coimbra-timeline/plan.md).
// Each snapshot has its own vector tiles over today's relief; round them the land goes on, coarser and
// coarser, to the horizon. scripts/land.mjs bakes both, the page is app/Timeline.tsx.

import { tilesAround } from '../src/world3d/tiles/tilePlan.ts';
import { tileAt, type LngLat } from '../src/world3d/mercator.ts';
import { YEARS } from './town/years.ts';

/** The forum of Aeminium, under today's Museu Nacional Machado de Castro. */
export const FORUM: LngLat = [-8.4257, 40.2091];
/** The zoom of the tiles with their own trees, water and (later) houses. */
export const NEAR_ZOOM = 14;
/** Every tile that comes within NEAR_REACH m of this place has them: 600 m east and 500 m south of the forum, for the town goes on to that side (lib/reach.ts). So the near land ends 1200 m and more past the edge of the town everywhere. */
export const NEAR_AT: LngLat = [-8.418634, 40.204603];
export const NEAR_REACH = 3590;
/** The eye keeps where the town goes (inReach in reach.ts), so the near land always ends well away from it, and this low over the ground, m. */
export const CEILING = 700;

export const nearTiles = () => tilesAround(NEAR_AT, NEAR_REACH, NEAR_ZOOM);

/**
 * The far land: squares of the near tiles' grid round the forum's own tile, one inside another.
 * `half` tiles each way, each cut into `cells` × `cells`. A cell is seen about a degree wide from the city.
 */
export const RINGS = [{ half: 6, cells: 32 }, { half: 14, cells: 8 }, { half: 44, cells: 4 }] as const;
export const HOME = tileAt(FORUM[0], FORUM[1], NEAR_ZOOM);
/** points along a ring's side */
export const ringSide = ({ half, cells }: { half: number; cells: number }) => (2 * half + 1) * cells + 1;
/** Of each point: its height, and how much of the land there is wood, worked earth and water. */
export const FAR_PLANES = 5;
/** heights are kept in whole tenths of a metre */
export const FAR_STEP = 0.1;

/** A map to look at beside the land: an old one of the time, or, where none is left, one drawn from what the snapshot is built of. */
export type Sheet = { id: string; src: string; width: number; height: number };
export type Snapshot = {
  id: string;
  year: number;
  /** the near land: what is on it, and its relief */
  tiles: string;
  dem: string;
  plants: string;
  /** the land from there to the horizon */
  far: string;
  /** the houses, walls, streets and buildings of the year */
  town: string;
  sheet: Sheet;
};
export const SNAPSHOTS: Snapshot[] = YEARS.map(({ id, year }) => ({ id, year, tiles: `/${id}/{z}/{x}/{y}.pbf`, dem: `/${id}/dem/{z}/{x}/{y}.png`,
  plants: `/${id}/plants.bin.gz`, far: `/${id}/far.bin.gz`, town: `/${id}/town.json.gz`, sheet: id === 'y1570' ? { id, src: '/views/hoefnagel-1598.webp', width: 2206, height: 1395 } : { id, src: `/${id}/map.webp`, width: id === 'today' ? 1800 : 1600, height: id === 'today' ? 1800 : 1120 } })); // (about 1570 the town was drawn from life: that view; today's takes in the wing to Portela: scripts/map.mjs)

export type View = { id: string; at: LngLat; /** the eye over the ground, m */ height: number; /** degrees from north */ heading: number; /** degrees over the horizon */ tilt: number };
/** Where to look from first: the hill of the town, the river below it, the far bank, and high up; over Solum and Alma to the town, and before the church of Olivais. Each place is open in every year. */
export const VIEWS: View[] = [
  { id: 'hill', at: [-8.427253, 40.207294], height: 70, heading: 33, tilt: -22 },
  { id: 'river', at: [-8.431282, 40.207292], height: 36, heading: 70, tilt: -10 },
  { id: 'farBank', at: [-8.436411, 40.204492], height: 24, heading: 58, tilt: -8 },
  { id: 'high', at: [-8.433976, 40.201600], height: 300, heading: 38, tilt: -14 },
  { id: 'solum', at: [-8.398568, 40.201905], height: 130, heading: 288, tilt: -7 },
  { id: 'olivaisChurch', at: [-8.404539, 40.217922], height: 4, heading: 73, tilt: 9 },
];

/** How well something is known: it still stands or was dug up; put together from drawings and papers; or made up by its kind. */
export type Trust = 'known' | 'restored' | 'guess';
/** What has a name; the words are in texts.ts, in three languages. */
export type Place = {
  id: string;
  at: LngLat;
  /** how high over the ground its name hangs, m */
  up: number;
  trust: Trust;
  /** how we know */
  source: { text: string; url: string };
};
/** Aeminium's; so far only what is there without the town. */
export const PLACES: Place[] = [
  { id: 'forum', at: FORUM, up: 34, trust: 'known', source: { text: 'Alarcão, Carvalho, Silva, Zephyrus 80, 2017', url: 'https://doi.org/10.14201/zephyrus201780131146' } },
  { id: 'mondego', at: [-8.4316, 40.2069], up: 16, trust: 'guess', source: { text: 'Alarcão, Portvgalia 42, 2021', url: 'https://doi.org/10.21747/09714290/port42a8' } },
];
