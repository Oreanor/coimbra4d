import type * as THREE from 'three';
import type { GeoFeature, WorldTileData } from '../tiles/worldTile.ts';
import type { TileId } from '../mercator.ts';
import type { DamagedTile } from './destruction.ts';

/** What a tile on the map holds: shared by the tiles themselves (WorldTiles.ts), their buildings (TileBuildings.ts) and what falls over in them (StreetProps.ts). */
export type Live = {
  damage?: DamagedTile;
  /** its houses are those of another year (setEra): drawn till the new ones are in */
  stale?: boolean;
  key: string;
  tile: TileId;
  /** about how much memory it holds (bytes), worked out once */
  bytes: number;
  /** when it was last wanted (in view, round the car): the oldest go first when memory is short */
  usedAt: number;
  data: WorldTileData;
  group: THREE.Group;
  waiting: (() => void)[];
  /** the upload steps of what is only drawn near (NEAR_DETAIL_M), held back while the tile is far; null once released */
  deferred: (() => void)[] | null;
  /** Gameplay still treats lamps, shelters and glass as far until the original near ring. */
  playHold: boolean;
  /** wall meshes — hidden on M-map (Manhattan fill-rate) */
  buildings: THREE.Mesh[];
  /** their place among the other tiles' (drawOrder.ts) */
  order?: number;
  /** Rigid, ground-lifted surfaces. */
  surfaces: THREE.BufferGeometry[];
  fadeProps?: THREE.InstancedMesh[];
  /** Bounded exact samples, owned by this immutable tile revision. */
  groundSamples?: Array<{ lng: number; lat: number; hint: number | 'top' | undefined; top: number; value: number }>;
  /** Exact night-sky density contribution at the last lighting sample. */
  glowSample?: { x: number; z: number; value: number };
  roads: THREE.Mesh | null;
  /** Kerbs, shoulders, road markings and drains, near tiles only. */
  roadDetail: THREE.Mesh[];
  disposables: { dispose(): void }[];
  /** layers as GeoJSON, made on first use: the sent ones from their packed arrays, any other from the PBF */
  extra: Map<string, GeoFeature[]>;
  /** vegetation meshes by kind (trunk, leaf0…, lamp), for knocking things over */
  props: Map<string, THREE.InstancedMesh[]>;
  /** flora* meshes only — cached so LOD doesn't rebuild the list every frame */
  floraMeshes: THREE.InstancedMesh[] | null;
  /** trees and lamps bucketed by PROP_CELL, built on first use (shots and bumps look only nearby) */
  propCells: Map<number, number[]> | null;
  /** buildings bucketed by FOOTPRINT_CELL (a building in every cell its box covers), built on first use */
  footprintCells: Map<number, number[]> | null;
  /** per building: the query that last visited it (so one spanning several cells is visited once) */
  footprintSeen: Uint32Array | null;
  /** the tile's baked street light (vegetationTile lampLight), read by ground, roads and walls */
  lampMap: THREE.DataTexture;
  /** futuristic skin only: spires on some tall flat-roofed buildings, built on first use */
  spires: THREE.InstancedMesh | null;
  /** 0..1 ease-in: drawn as fog until fully present (set per mesh just before draw) */
  fade: number;
  /** the map-only (lite) tile this full one replaces: drawn until this one's core shows (coreShown), then let go */
  retire?: Live;
  /** the meshes of everything a lite tile has too and more (ground, roads, houses, the far plants), once all are made */
  core?: THREE.Mesh[];
  /** how many of the first waiting steps are its ground, water and roads (shown before any tile's detail) */
  base: number;
  baseMeshes?: THREE.Object3D[];
};

export type BuildingHit = { tile: string; index: number };

export const cellKey = (i: number, j: number) => i * 73856093 ^ j * 19349663;
