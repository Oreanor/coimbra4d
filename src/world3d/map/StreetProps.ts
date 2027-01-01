import * as THREE from 'three';
import { latFromMercator, lngFromMercator, mercatorX, mercatorY, tileSpan, type LngLat } from '../mercator.ts';
import type { BaseUniforms } from './materials.ts';
import { kmhToMs } from '@/game/units';
import { PROP_KIND } from '../tiles/propKind.ts';
import { canFly, flightPose, FLY_KMH, heftOf, knockDirection, LIE_ANGLE, planFlight, shortenFlight, type Flight } from './propFlight.ts';
import { crownRadius, cutLocalY, treeRayT, trunkTopMeters } from './treeBreak.ts';
import { bakeLampLight, FELL_STRIDE, GLASS_STRIDE, LAMP_ARM, lampRegion, SOLID_STRIDE } from '../tiles/vegetationTile.ts';
import { METERS_PER_DEGREE } from '@/game/meters';
import { RAIL_MAST_KIND } from '../tiles/roadStyle.ts';
import { FENCE_PARTS } from '../tiles/fenceStyle.ts';
import type { WorldDamage } from '@/net/worldDamage';
import { keySeed, seededRandom } from './sharedRandom.ts';
import type { OldTown } from '../landmarks/past.ts';
import type { Live } from './tileState.ts';
import { cellKey } from './tileState.ts';
import type { TileBuildings } from './TileBuildings.ts';

/** A tree, lamp, shelter or statue knocked over; stands up again once out of sight. */
type Fallen = {
  live: Live;
  /** index into the tile's fell list */
  index: number;
  /** 0 tree, 1 lamp, 2 shelter, 3 figure, 4 rider */
  kind: number;
  started: number;
  /** tips toward this direction (tile-local, unit, horizontal) */
  dirX: number;
  dirZ: number;
  /** how far it slides aside while tipping (meters); shelters scale with impact speed */
  slideM: number;
  /** tip duration (s); shelters finish faster when hit hard */
  fallS: number;
  /** raise while tipping so a flat face sits on the ground instead of burying */
  restLift: number;
  /** how far (rad) it ends up turned about the vertical (a fence panel spins off askew), and how far its fall tilts sideways */
  twist?: number;
  roll?: number;
  /** a share of the full tip it stops at (a panel leaning on its neighbour, one flat on the ground) */
  reach?: number;
  /** broken off and thrown (hit at FLY_KMH and up): flies along dirX/dirZ, tumbling */
  flight?: Flight;
  /** a shot broke the trunk: the stump stays, and this is the piece that comes off it */
  snap?: {
    localY: number;
    worldY: number;
    force: number;
    mesh: THREE.InstancedMesh;
    stump: number;
    crown: number;
  };
  /** where it came to rest relative to its foot (tile-local units; y in meters), for the restore check */
  restDX: number;
  restDZ: number;
  restDY: number;
  /** the instance matrices it moves, with their standing copies */
  parts: { matrices: Float32Array; offset: number; standing: Float32Array; meshes: THREE.InstancedMesh[] }[];
  settled: boolean;
  /** since when it has been out of the view (0 = in view) */
  unseenSince: number;
  /** a street lamp: put its light back when it stands up again */
  relight?: () => void;
  /** shelter: restore the solid footprint when it stands again */
  restoreSolid?: () => void;
  web?: { position: LngLat; altitude: number };
};

/** Bus-shelter glass shattered by a shot; the pane comes back once out of sight. */
type Shattered = {
  live: Live;
  /** when it broke (ms) */
  brokenAt: number;
  /** shelterGlass instance index */
  index: number;
  parts: { matrices: Float32Array; offset: number; standing: Float32Array; meshes: THREE.InstancedMesh[] }[];
  unseenSince: number;
};

const FALL_TIME = 0.75; // s
/** bucket size (m) of the tree / lamp index */
const PROP_CELL = 16;
/** where along a fence bay (−1 a post, 1 the next) a shot or a car is tested against it */
const FENCE_ROUNDS = [-0.7, 0, 0.7];
const ONE_ROUND = [0];
const NOTHING_NEAR: readonly number[] = [];
/** how far from a shelter's middle its glass reaches (m, level): the far corner of the end pane, and a little */
const SHELTER_GLASS_M = 1.8;
const FALL_ANGLE = LIE_ANGLE; // lies almost flat, a bit propped on the crown
/** how long a knocked prop must stay off-screen before it may stand up again */
const UNSEEN_RESTORE = 75; // s — stay down until you've driven well away
/** and it must be at least this far from the focus (m) — looking back shouldn't revive it yet */
const RESTORE_AWAY_M = 220;

/**
 * Ray vs the shelter's two glass panes in local meters (open side +Z). Returns
 * the nearest hit t ∈ [0,1], or null. Matches shelterGlassGeometry().
 */
function glassPaneHit(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number | null {
  // back pane + end pane (thin boxes)
  const back = rayAabb(ax, ay - 1.25, az + 0.6, bx, by - 1.25, bz + 0.6, 1.56, 1.05, 0.05);
  const end = rayAabb(ax + 1.6, ay - 1.25, az + 0.03, bx + 1.6, by - 1.25, bz + 0.03, 0.05, 1.05, 0.55);
  return back == null ? end : end == null ? back : Math.min(back, end);
}

/** Segment A→B vs axis-aligned box centred at 0 with half-extents hx/hy/hz. */
function rayAabb(ax: number, ay: number, az: number, bx: number, by: number, bz: number, hx: number, hy: number, hz: number): number | null {
  let t0 = 0, t1 = 1;
  // (an axis at a time, no lists: every shot asks this)
  for (let axis = 0; axis < 3; axis++) {
    const p = axis === 0 ? ax : axis === 1 ? ay : az;
    const d = axis === 0 ? bx - ax : axis === 1 ? by - ay : bz - az;
    const h = axis === 0 ? hx : axis === 1 ? hy : hz;
    if (Math.abs(d) < 1e-12) {
      if (p < -h || p > h) return null;
      continue;
    }
    const inv = 1 / d;
    let u0 = (-h - p) * inv, u1 = (h - p) * inv;
    if (u0 > u1) { const s = u0; u0 = u1; u1 = s; }
    t0 = Math.max(t0, u0);
    t1 = Math.min(t1, u1);
    if (t0 > t1) return null;
  }
  return t0;
}

/** What the standing and fallen things need of the tiles they stand in. */
export interface PropWorld {
  readonly tiles: ReadonlyMap<string, Live>;
  readonly uniforms: BaseUniforms;
  readonly oldTown: OldTown | null;
  readonly onDamage?: (change: WorldDamage) => void;
  readonly keepDownMs: number;
  onShape(object: THREE.Object3D): void;
  groundAt(lng: number, lat: number, atAltitude?: number | 'top'): number | null;
  raycastBuildings: TileBuildings['raycastBuildings'];
}
export type PropHit = NonNullable<ReturnType<StreetProps['raycastProps']>>;
export type GlassHit = NonNullable<ReturnType<StreetProps['raycastGlass']>>;

/** Trees, lamps, shelters, fences and statues: what a shot or a car meets, how it falls, burns or breaks, and stands up again once out of sight. */
export class StreetProps {
  private fallen = new Map<string, Fallen>();
  private shattered = new Map<string, Shattered>();
  private charredTrees = new Map<string, Set<number>>();
  private frustum = new THREE.Frustum();
  /** reused by updateFallen — no per-prop Matrix4 allocs */
  private fallPivot = new THREE.Matrix4();
  private fallTurn = new THREE.Matrix4();
  private fallBack = new THREE.Matrix4();
  private fallMat = new THREE.Matrix4();
  private fallScaleIn = new THREE.Matrix4();
  private fallScaleOut = new THREE.Matrix4();
  private fallShift = new THREE.Matrix4();
  private fallSpin = new THREE.Matrix4();
  private fallAxis = new THREE.Vector3();
  private fallPoint = new THREE.Vector3();
  private fallSphere = new THREE.Sphere();

  constructor(private readonly world: PropWorld) {}

  /**
   * First tree or street lamp on the segment from → to (same frame as
   * raycastBuildings). `t` is the fraction along the segment. `reach` widens the
   * test (m), e.g. half a car's width: then the prop counts as a point.
   */
  /** `noFences`: bullets go between a fence's bars and boards, and leave it standing. */
  raycastProps(from: LngLat, fromAlt: number, to: LngLat, toAlt: number, exaggeration: number, reach = 0, webOnly = false, noFences = false) {
    let best: { t: number; point: LngLat; altitude: number; key: string; live: Live; index: number; dirX: number; dirZ: number; side: number } | null = null;
    const fx = mercatorX(from[0]), fy = mercatorY(from[1]), tx = mercatorX(to[0]), ty = mercatorY(to[1]);
    for (const live of this.world.tiles.values()) {
      const fell = live.data.vegetation.fell;
      if (!fell.length || !live.props.size) continue;
      const span = tileSpan(live.tile.z);
      const [cx, cy] = live.data.corner;
      // tile-local: x east, z south
      const ax = fx - cx, az = cy - fy, bx = tx - cx, bz = cy - ty;
      const pad = 12 / live.data.metersScale;
      if (Math.max(ax, bx) < -pad || Math.min(ax, bx) > span + pad || Math.max(az, bz) < -pad || Math.min(az, bz) > span + pad) continue;
      const dx = bx - ax, dz = bz - az, a = dx * dx + dz * dz;
      if (a < 1e-9) continue;
      const len = Math.sqrt(a);
      const cell = PROP_CELL / live.data.metersScale;
      const cells = this.propIndex(live, cell);
      // (a fence bay reaches 1.2 m either way from the point it is filed under)
      // shots reach a crown a few metres off the trunk; the bucket has to cover that
      const widest = ((reach > 0 ? reach : 4.2) + 1.3) / live.data.metersScale;
      // only the buckets the segment's box touches
      const i0 = Math.floor((Math.min(ax, bx) - widest) / cell), i1 = Math.floor((Math.max(ax, bx) + widest) / cell);
      const j0 = Math.floor((Math.min(az, bz) - widest) / cell), j1 = Math.floor((Math.max(az, bz) + widest) / cell);
      const near2 = widest * widest * a;
      for (let cj = j0; cj <= j1; cj++) {
        // Along a row only the buckets the line itself passes: a long shot across the blocks asked
        // every tree and pole of the rectangle round it, 10-20 ms a shot down a Manhattan street.
        let low = Math.min(ax, bx), high = Math.max(ax, bx);
        if (Math.abs(dz) > 1e-9) {
          const u = (cj * cell - widest - az) / dz, v = ((cj + 1) * cell + widest - az) / dz;
          const enter = Math.max(0, Math.min(u, v)), leave = Math.min(1, Math.max(u, v));
          if (enter > leave) continue;
          low = Math.min(ax + dx * enter, ax + dx * leave);
          high = Math.max(ax + dx * enter, ax + dx * leave);
        }
        const start = Math.max(i0, Math.floor((low - widest) / cell)), last = Math.min(i1, Math.floor((high + widest) / cell));
        for (let ci = start; ci <= last; ci++) for (const i of cells.get(cellKey(ci, cj)) ?? NOTHING_NEAR) {
          // too far aside for the widest of them
          const aside = (fell[i + 1] - ax) * dz - (fell[i + 2] - az) * dx;
          if (aside * aside > near2) continue;
          const kind = fell[i];
          const pole = kind === PROP_KIND.lamp || kind === RAIL_MAST_KIND;
          if (webOnly && kind !== 0 && !pole) continue;
          if (noFences && kind === PROP_KIND.fence) continue;
          // (its name is spelled only where something is down already, and for the one that is hit)
          const down = this.fallen.size ? this.fallen.get(`${live.key}#${i}`) : undefined;
          if (down && !down.snap) continue; // already down; a broken trunk still stops a shot on the stump
          const charred = kind === PROP_KIND.tree && this.charredTrees?.get(live.key)?.has(i);
          const treeShot = reach === 0 && kind === PROP_KIND.tree;
          let t = Infinity;
          if (treeShot) {
            // the bare trunk, and the foliage above it. A shot into the crown counts; the break is under it.
            const height = fell[i + 4] * (charred ? 0.62 : 1);
            const base = fell[i + 3] * exaggeration;
            const trunk = down?.snap ? down.snap.worldY : trunkTopMeters(fell[i + 6], height);
            const crown = down?.snap ? 0 : crownRadius(fell[i + 6], height);
            t = treeRayT(ax, az, dx, dz, a, fell[i + 1], fell[i + 2], fromAlt, toAlt, base, base + height, base + Math.max(trunk, 0.15), crown, live.data.metersScale);
          } else {
            // bullets: trunk; car (reach>0): point + half-width. Shelters/statues/clutter are wider.
            const body = kind === PROP_KIND.shelter ? 1.4
              : kind === PROP_KIND.figure || kind === PROP_KIND.rider ? 0.9
                : kind === PROP_KIND.bin || kind === PROP_KIND.dumpster ? 0.55
                  : kind === PROP_KIND.fence ? 0.7
                    : pole || charred ? 0.3 : 0.75;
            const r = (reach > 0 ? Math.max(reach * (kind >= 5 && !pole ? 0.55 : 1), body * 0.5) : body) / live.data.metersScale;
            // a fence bay is long and thin: three rounds along it, post to post (one in its middle
            // let a car through beside the posts)
            const bay = kind === PROP_KIND.fence ? this.fenceBay(live, i) : null;
            for (const k of bay ? FENCE_ROUNDS : ONE_ROUND) {
              const ox = ax - fell[i + 1] - (bay ? bay[0] * k : 0), oz = az - fell[i + 2] - (bay ? bay[1] * k : 0);
              const b = 2 * (ox * dx + oz * dz), c = ox * ox + oz * oz - r * r;
              const disc = b * b - 4 * a * c;
              if (disc < 0) continue;
              const at = (-b - Math.sqrt(disc)) / (2 * a);
              if (at >= 0 && at <= 1 && at < t) t = at;
            }
          }
          if (t === Infinity || (best && t >= best.t)) continue;
          const altitude = fromAlt + (toAlt - fromAlt) * t;
          if (!treeShot) {
            const base = fell[i + 3] * exaggeration;
            // car bumper (reach>0): DEM / driveHeights can sit a metre off the trunk base
            const height = fell[i + 4] * (charred ? 0.62 : 1);
            const top = reach > 0 ? Math.max(height, 3) : height;
            const loft = reach > 0 ? 2.5 : 0.3;
            if (altitude < base - loft || altitude > base + top) continue;
          }
          const point: LngLat = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
          // which side of the path it stood on: +1 toward (-dz, dx), -1 the other way
          const lateral = ((fell[i + 1] - ax) * -dz + (fell[i + 2] - az) * dx) / len * live.data.metersScale;
          const side = Math.abs(lateral) > 0.1 ? Math.sign(lateral) : ((i * 0.618034) % 1 < 0.5 ? 1 : -1);
          best = { t, point, altitude, key: `${live.key}#${i}`, live, index: i, dirX: dx / len, dirZ: dz / len, side };
        }
      }
    }
    return best;
  }

  /** A tree burnt before its mesh came in is black from the start. */
  charPlanted(live: Live, mesh: THREE.InstancedMesh) {
    for (const index of this.charredTrees.get(live.key) ?? []) this.charTreeMesh(live, index, mesh);
  }

  /** A tile goes: what fell or broke in it goes with it. */
  forget(live: Live) {
    for (const [id, f] of this.fallen) if (f.live === live) this.fallen.delete(id);
    for (const [id, g] of this.shattered) if (g.live === live) this.shattered.delete(id);
  }

  private charTreeMesh(live: Live, index: number, mesh: THREE.InstancedMesh) {
    const fell = live.data.vegetation.fell;
    if (mesh.name !== `flora${fell[index + 6]}`) return;
    const slot = (mesh.userData.instanceSlots as Map<number, number>).get(fell[index + 5]);
    if (slot == null) return;
    const chars = mesh.geometry.getAttribute('iChar');
    if (!chars || chars.getX(slot) > 0) return;
    chars.setX(slot, 1);
    chars.needsUpdate = true;
  }

  /** A fence bay's run from its middle to a post (tile-local), from its standing panel; null if it is down. */
  private fenceBay(live: Live, index: number): [number, number] | null {
    const fell = live.data.vegetation.fell;
    const matrices = live.data.vegetation.fence[fell[index + 6]]?.matrices;
    const o = fell[index + 5] * 16;
    if (!matrices || o + 16 > matrices.length || this.fallen.has(`${live.key}#${index}`)) return null;
    return [matrices[o] * 0.5, matrices[o + 2] * 0.5];
  }

  /**
   * Every standing fence bay within `radius` (m) of the line from → to goes down, away from
   * it: a blast, a flame, a giant's foot. From 5 m up the blast throws the panels.
   * Returns how many went.
   */
  blastFences(from: LngLat, fromAlt: number, to: LngLat, toAlt: number, radius: number, exaggeration: number, now = performance.now()) {
    const fx = mercatorX(from[0]), fy = mercatorY(from[1]);
    const tx = mercatorX(to[0]), ty = mercatorY(to[1]);
    let count = 0;
    for (const live of this.world.tiles.values()) {
      const fell = live.data.vegetation.fell;
      if (!fell.length || !live.props.size) continue;
      const [cx, cy] = live.data.corner;
      const ax = fx - cx, az = cy - fy, bx = tx - cx, bz = cy - ty;
      // a bay reaches 1.2 m either way from its middle
      const reach = (radius + 1) / live.data.metersScale;
      const span = tileSpan(live.tile.z);
      const west = Math.min(ax, bx) - reach, east = Math.max(ax, bx) + reach;
      const south = Math.min(az, bz) - reach, north = Math.max(az, bz) + reach;
      if (west > span || east < 0 || south > span || north < 0) continue;
      const cell = PROP_CELL / live.data.metersScale;
      const cells = this.propIndex(live, cell);
      const dx = bx - ax, dz = bz - az, square = dx * dx + dz * dz;
      for (let z = Math.floor(south / cell); z <= Math.floor(north / cell); z++) {
        for (let x = Math.floor(west / cell); x <= Math.floor(east / cell); x++) {
          for (const index of cells.get(cellKey(x, z)) ?? []) {
            if (fell[index] !== 8) continue;
            const key = `${live.key}#${index}`;
            if (this.fallen.has(key)) continue;
            const ox = fell[index + 1] - ax, oz = fell[index + 2] - az;
            const t = square > 1e-9 ? THREE.MathUtils.clamp((ox * dx + oz * dz) / square, 0, 1) : 0;
            const px = ox - t * dx, pz = oz - t * dz;
            if (px * px + pz * pz > reach * reach) continue;
            const altitude = fromAlt + (toAlt - fromAlt) * t;
            const low = square > 1e-9 ? altitude : Math.min(fromAlt, toAlt);
            const high = square > 1e-9 ? altitude : Math.max(fromAlt, toAlt);
            const base = fell[index + 3] * exaggeration;
            if (high < base - radius || low > base + fell[index + 4] + radius) continue;
            // away from the blast; right on top of it, any way (its own for each bay)
            const away = Math.hypot(px, pz);
            const turn = index * 2.399963;
            const dirX = away > 1e-6 ? px / away : Math.sin(turn), dirZ = away > 1e-6 ? pz / away : Math.cos(turn);
            this.topple({ t, point: from, altitude, key, live, index, dirX, dirZ, side: 1 }, now, radius >= 5 ? 30 : 0);
            count++;
          }
        }
      }
    }
    return count;
  }

  /** Scorch all standing trees touched by a flame stream or a vertical heat beam. */
  scorchTrees(from: LngLat, fromAlt: number, to: LngLat, toAlt: number, radius: number, exaggeration: number) {
    // what burns the trees takes the fences there down
    this.blastFences(from, fromAlt, to, toAlt, radius, exaggeration);
    const fx = mercatorX(from[0]), fy = mercatorY(from[1]);
    const tx = mercatorX(to[0]), ty = mercatorY(to[1]);
    let count = 0;
    for (const live of this.world.tiles.values()) {
      const fell = live.data.vegetation.fell;
      if (!fell.length) continue;
      const [cx, cy] = live.data.corner;
      const ax = fx - cx, az = cy - fy, bx = tx - cx, bz = cy - ty;
      const reach = radius / live.data.metersScale;
      const span = tileSpan(live.tile.z);
      const west = Math.min(ax, bx) - reach, east = Math.max(ax, bx) + reach;
      const south = Math.min(az, bz) - reach, north = Math.max(az, bz) + reach;
      if (west > span || east < 0 || south > span || north < 0) continue;
      const cell = PROP_CELL / live.data.metersScale;
      const cells = this.propIndex(live, cell);
      const dx = bx - ax, dz = bz - az, square = dx * dx + dz * dz;
      let trees = this.charredTrees.get(live.key);
      for (let z = Math.floor(south / cell); z <= Math.floor(north / cell); z++) {
        for (let x = Math.floor(west / cell); x <= Math.floor(east / cell); x++) {
          for (const index of cells.get(cellKey(x, z)) ?? []) {
            if (fell[index] !== 0 || trees?.has(index)) continue;
            const ox = fell[index + 1] - ax, oz = fell[index + 2] - az;
            const t = square > 1e-9 ? THREE.MathUtils.clamp((ox * dx + oz * dz) / square, 0, 1) : 0;
            if ((ox - t * dx) ** 2 + (oz - t * dz) ** 2 > reach * reach) continue;
            const altitude = fromAlt + (toAlt - fromAlt) * t;
            const low = square > 1e-9 ? altitude : Math.min(fromAlt, toAlt);
            const high = square > 1e-9 ? altitude : Math.max(fromAlt, toAlt);
            const base = fell[index + 3] * exaggeration;
            if (high < base - radius || low > base + fell[index + 4] + radius) continue;
            if (this.charTree(live, index)) {
              trees = this.charredTrees.get(live.key);
              this.world.onDamage?.({ kind: 'tree', at: [lngFromMercator(cx + fell[index + 1]), latFromMercator(cy - fell[index + 2])], tile: live.key, index });
              count++;
            }
          }
        }
      }
    }
    return count;
  }

  private charTree(live: Live, index: number) {
    let trees = this.charredTrees.get(live.key);
    if (trees?.has(index)) return false;
    if (!trees) { trees = new Set(); this.charredTrees.set(live.key, trees); }
    trees.add(index);
    const flora = live.data.vegetation.fell[index + 6];
    for (const mesh of live.props.get(`flora${flora}`) ?? []) this.charTreeMesh(live, index, mesh);
    return true;
  }

  applyDamage(change: Exclude<WorldDamage, { kind: 'surface' }>, now: number) {
    const live = this.world.tiles.get(change.tile);
    if (!live) return false;
    const { index } = change;
    if (change.kind === 'glass') {
      if (live.playHold) return false;
      if (index * GLASS_STRIDE >= live.data.vegetation.glass.length) return true;
      this.shatterGlass({ live, index, key: `${live.key}:glass#${index}`, point: change.at, altitude: 0, t: 0 }, false);
      return true;
    }
    const fell = live.data.vegetation.fell;
    if (index % FELL_STRIDE !== 0 || index >= fell.length) return true;
    if (change.kind === 'tree') {
      if (fell[index] === 0) this.charTree(live, index);
      return true;
    }
    if (change.kind !== 'prop') return true;
    const key = `${live.key}#${index}`;
    const [dirX, dirZ] = change.direction;
    const snap = change.cut != null ? { cut: change.cut, force: change.force ?? 0.2 } : null;
    this.topple({ t: 0, point: change.at, altitude: 0, key, live, index, dirX, dirZ, side: change.side }, now, change.speed, false, snap);
    return this.fallen.has(key);
  }

  /** Static clearance for vehicle stands. A player knocking a tree down must
   * not change which spot the next player gets. */
  mapPropNear(center: LngLat, radius: number, floor: number) {
    const mx = mercatorX(center[0]), my = mercatorY(center[1]);
    for (const live of this.world.tiles.values()) {
      const fell = live.data.vegetation.fell;
      if (!fell.length) continue;
      const [cx, cy] = live.data.corner;
      const x = mx - cx, z = cy - my, scale = live.data.metersScale;
      const span = tileSpan(live.tile.z), r = radius / scale;
      if (x + r < 0 || z + r < 0 || x - r > span || z - r > span) continue;
      const cell = PROP_CELL / scale, cells = this.propIndex(live, cell);
      for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) {
        for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) {
          for (const k of cells.get(cellKey(i, j)) ?? []) {
            if (fell[k + 3] + fell[k + 4] > floor
              && (fell[k + 1] - x) ** 2 + (fell[k + 2] - z) ** 2 <= r * r) return true;
          }
        }
      }
    }
    return false;
  }

  /** The tile's trees and lamps by bucket (tile-local mercator cells of `cell`). */
  private propIndex(live: Live, cell: number) {
    if (live.propCells) return live.propCells;
    const cells = new Map<number, number[]>();
    const fell = live.data.vegetation.fell;
    for (let i = 0; i < fell.length; i += FELL_STRIDE) {
      if (this.world.oldTown && fell[i] !== PROP_KIND.tree) continue;
      const k = cellKey(Math.floor(fell[i + 1] / cell), Math.floor(fell[i + 2] / cell));
      const list = cells.get(k);
      if (list) list.push(i); else cells.set(k, [i]);
    }
    return (live.propCells = cells);
  }

  /**
   * First intact bus-shelter glass pane on from → to. `t` is the fraction along
   * the segment (same frame as raycastProps). The metal frame stays; only glass
   * counts here.
   */
  raycastGlass(from: LngLat, fromAlt: number, to: LngLat, toAlt: number, exaggeration: number) {
    let best: { t: number; point: LngLat; altitude: number; key: string; live: Live; index: number } | null = null;
    const fx = mercatorX(from[0]), fy = mercatorY(from[1]), tx = mercatorX(to[0]), ty = mercatorY(to[1]);
    for (const live of this.world.tiles.values()) {
      const glass = live.data.vegetation.glass;
      if (this.world.oldTown || !glass?.length || !live.props.has('shelterGlass')) continue;
      const span = tileSpan(live.tile.z);
      const [cx, cy] = live.data.corner;
      const ms = live.data.metersScale;
      const ax = fx - cx, az = cy - fy, bx = tx - cx, bz = cy - ty;
      const pad = 8 / ms;
      if (Math.max(ax, bx) < -pad || Math.min(ax, bx) > span + pad || Math.max(az, bz) < -pad || Math.min(az, bz) > span + pad) continue;
      const dx = bx - ax, dz = bz - az, dy = toAlt - fromAlt;
      const len2 = dx * dx + dz * dz;
      if (len2 < 1e-12) continue;
      const reach = SHELTER_GLASS_M / ms, aside2 = reach * reach * len2;
      const x0 = Math.min(ax, bx) - reach, x1 = Math.max(ax, bx) + reach, z0 = Math.min(az, bz) - reach, z1 = Math.max(az, bz) + reach;
      for (let i = 0, slot = 0; i < glass.length; i += GLASS_STRIDE, slot++) {
        const gx = glass[i], gz = glass[i + 1];
        // Every shot and the aim ask about every shelter of the tile: nearly all go by here.
        if (gx < x0 || gx > x1 || gz < z0 || gz > z1) continue;
        const aside = (gx - ax) * dz - (gz - az) * dx;
        if (aside * aside > aside2) continue;
        const key = `${live.key}:glass#${slot}`;
        if (this.shattered.has(key)) continue;
        const ground = glass[i + 2] * exaggeration, yaw = glass[i + 3];
        const c = Math.cos(yaw), s = Math.sin(yaw);
        // shelter-local meters (same yaw as the instance): glass sits near the back and one end
        const aex = (ax - gx) * ms, aez = (az - gz) * ms, bex = (bx - gx) * ms, bez = (bz - gz) * ms;
        const hitT = glassPaneHit(c * aex - s * aez, fromAlt - ground, s * aex + c * aez, c * bex - s * bez, toAlt - ground, s * bex + c * bez);
        if (hitT == null || hitT < 0 || hitT > 1 || (best && hitT >= best.t)) continue;
        const altitude = fromAlt + dy * hitT;
        const point: LngLat = [from[0] + (to[0] - from[0]) * hitT, from[1] + (to[1] - from[1]) * hitT];
        best = { t: hitT, point, altitude, key, live, index: slot };
      }
    }
    return best;
  }

  /** Hide a shelter's glass instance (shot went through the pane). */
  shatterGlass(hit: GlassHit, report = true): boolean {
    if (this.shattered.has(hit.key)) return false;
    const meshes = hit.live.props.get('shelterGlass') ?? [];
    if (!meshes.length) return false;
    const matrices = meshes[0].instanceMatrix.array as Float32Array;
    const offset = hit.index * 16;
    if (offset + 16 > matrices.length) return false;
    const standing = matrices.slice(offset, offset + 16);
    // keep translation, collapse scale so the pane vanishes without shifting the frame
    const hidden = new Float32Array(16);
    hidden[12] = standing[12];
    hidden[13] = standing[13];
    hidden[14] = standing[14];
    hidden[15] = 1;
    this.write({ matrices, offset, standing, meshes }, hidden);
    this.shattered.set(hit.key, { live: hit.live, index: hit.index, brokenAt: performance.now(), parts: [{ matrices, offset, standing, meshes }], unseenSince: 0 });
    if (report) this.world.onDamage?.({ kind: 'glass', at: hit.point, tile: hit.live.key, index: hit.index });
    return true;
  }

  /** Copy one tree instance onto a spare slot that will be the piece breaking off. */
  private copySlot(mesh: THREE.InstancedMesh, from: number, to: number) {
    const m = mesh.instanceMatrix.array as Float32Array;
    m.set(m.subarray(from * 16, from * 16 + 16), to * 16);
    mesh.instanceMatrix.needsUpdate = true;
    const copy = (attr: THREE.BufferAttribute | null, item: number) => {
      if (!attr) return;
      if (item === 1) attr.setX(to, attr.getX(from));
      else if (item === 3) attr.setXYZ(to, attr.getX(from), attr.getY(from), attr.getZ(from));
      else attr.setXYZW(to, attr.getX(from), attr.getY(from), attr.getZ(from), attr.getW(from));
      attr.needsUpdate = true;
    };
    const g = mesh.geometry;
    copy(g.getAttribute('iGround') as THREE.BufferAttribute, 1);
    copy(g.getAttribute('iBark') as THREE.BufferAttribute, 3);
    copy(g.getAttribute('iTraits') as THREE.BufferAttribute, 4);
    copy(g.getAttribute('iChar') as THREE.BufferAttribute, 1);
    if (mesh.instanceColor) copy(mesh.instanceColor, 3);
  }

  /**
   * A shot breaks the trunk. The stump stays; everything above the cut (the crown, or the
   * spruce cones from that tier up) hinges off it and falls, or hops a short way if the gun is heavy.
   */
  private snapTree(hit: PropHit, now: number, snap: { cut: number; force: number }, report: boolean) {
    const { live, index } = hit;
    const fell = live.data.vegetation.fell;
    const flora = fell[index + 6];
    const slotId = fell[index + 5];
    const mesh = (live.props.get(`flora${flora}`) ?? []).find((candidate) =>
      (candidate.userData.instanceSlots as Map<number, number> | undefined)?.has(slotId));
    if (!mesh) return false;
    const stump = (mesh.userData.instanceSlots as Map<number, number>).get(slotId)!;
    const free = mesh.userData.crownFree as number[] | undefined;
    const br = mesh.geometry.getAttribute('iBreak') as THREE.BufferAttribute | undefined;
    if (!free?.length || !br) return false;
    const crown = free.shift()!;
    this.copySlot(mesh, stump, crown);
    const matrices = mesh.instanceMatrix.array as Float32Array;
    const standing = matrices.slice(stump * 16, stump * 16 + 16);
    const localY = cutLocalY(flora, snap.cut, fell[index + 4]);
    br.setX(stump, localY);
    br.setX(crown, -localY);
    br.needsUpdate = true;
    if (crown >= mesh.count) mesh.count = crown + 1;
    const fly = 0.45 + snap.force * 6.5;
    const top = fell[index + 4];
    const sphere = mesh.boundingSphere;
    if (sphere) {
      const reach = Math.hypot(fell[index + 1] - sphere.center.x, fell[index + 2] - sphere.center.z) + top + fly + 3;
      if (reach > sphere.radius) sphere.radius = reach;
    }
    const toMerc = 1 / live.data.metersScale;
    const rest = fly + Math.max(0, top - snap.cut) * 0.5;
    this.fallen.set(hit.key, {
      live, index, kind: PROP_KIND.tree, started: now, dirX: hit.dirX, dirZ: hit.dirZ,
      slideM: fly, fallS: 0.82 + snap.force * 0.28, restLift: 0.4,
      restDX: hit.dirX * rest * toMerc, restDZ: hit.dirZ * rest * toMerc, restDY: 0,
      parts: [{ matrices, offset: crown * 16, standing, meshes: [mesh] }],
      settled: false, unseenSince: 0,
      snap: { localY, worldY: snap.cut, force: snap.force, mesh, stump, crown },
    });
    if (report && this.world.onDamage) {
      const [x, y] = live.data.corner;
      const at: LngLat = [lngFromMercator(x + fell[index + 1]), latFromMercator(y - fell[index + 2])];
      this.world.onDamage({ kind: 'prop', at, tile: live.key, index, direction: [hit.dirX, hit.dirZ], side: hit.side, speed: 0, cut: snap.cut, force: snap.force });
    }
    this.world.onShape(mesh);
    return true;
  }

  /** The broken top, turning about the cut and settling on the ground a short way off. */
  private poseSnap(f: Fallen, now: number) {
    const snap = f.snap;
    if (!snap) return;
    const fell = f.live.data.vegetation.fell, i = f.index;
    const x = fell[i + 1], z = fell[i + 2];
    const toMerc = 1 / f.live.data.metersScale;
    const k = Math.min(1, (now - f.started) / 1000 / f.fallS);
    const ease = k * k;
    const angle = FALL_ANGLE * ease;
    const slide = f.slideM * ease * toMerc;
    const hop = snap.force * 1.6 * Math.sin(Math.PI * k);
    const pivotY = snap.worldY * (1 - ease) + f.restLift * ease + hop;
    this.fallAxis.set(f.dirZ, 0, -f.dirX);
    this.fallScaleIn.makeScale(toMerc, 1, toMerc);
    this.fallScaleOut.makeScale(1 / toMerc, 1, 1 / toMerc);
    this.fallPivot.makeTranslation(x + f.dirX * slide, pivotY, z + f.dirZ * slide).multiply(this.fallScaleIn);
    this.fallBack.copy(this.fallScaleOut).multiply(this.fallShift.makeTranslation(-x, -snap.worldY, -z));
    this.fallTurn.makeRotationAxis(this.fallAxis, angle);
    for (const part of f.parts) {
      this.fallMat.fromArray(part.standing).premultiply(this.fallBack).premultiply(this.fallTurn).premultiply(this.fallPivot);
      this.write(part, this.fallMat.elements);
    }
    if (k >= 1) f.settled = true;
  }

  /** Put the stump back to a whole tree and hide the spare crown. */
  private releaseSnap(f: Fallen) {
    const s = f.snap;
    if (!s) return;
    const br = s.mesh.geometry.getAttribute('iBreak') as THREE.BufferAttribute | undefined;
    if (br) {
      br.setX(s.stump, 0);
      br.setX(s.crown, 0);
      br.needsUpdate = true;
    }
    const m = s.mesh.instanceMatrix.array as Float32Array;
    const o = s.crown * 16;
    const sx = m[s.stump * 16 + 12], sz = m[s.stump * 16 + 14];
    for (let j = 0; j < 15; j++) m[o + j] = 0;
    m[o + 12] = sx;
    m[o + 14] = sz;
    m[o + 15] = 1;
    s.mesh.instanceMatrix.needsUpdate = true;
    (s.mesh.userData.crownFree as number[] | undefined)?.push(s.crown);
    this.world.onShape(s.mesh);
  }

  /**
   * Knock a prop over away from the shot / along the car's path.
   * `speed` is impact m/s (car); bullets omit it. A shot may pass `snap` (break the trunk
   * under the crown); a car does not, and the whole tree goes down.
   * Returns km/h to shave: 50 tree/shelter, 10 bin/dumpster/fence, 0 else.
   */
  topple(hit: PropHit, now: number, speed = 0, report = true, snap: { cut: number; force: number } | null = null): number {
    if (this.fallen.has(hit.key)) return 0;
    const { live, index } = hit;
    const fell = live.data.vegetation.fell;
    const kind = fell[index];
    // a far tile's lamps, shelters and bins are not up yet (NEAR_DETAIL_M): nothing to knock
    // over, so their light and their solids stay as well (its trees are up, and fall)
    if (live.playHold && (kind === PROP_KIND.lamp || kind === PROP_KIND.shelter || kind === PROP_KIND.dumpster)) return 0;
    if (kind === PROP_KIND.tree && snap && speed <= 0 && this.snapTree(hit, now, snap, report)) return 50;
    const parts: Fallen['parts'] = [];
    const take = (kinds: string[], slot: number) => {
      let meshes = kinds.flatMap((k) => live.props.get(k) ?? []);
      if (kinds[0]?.startsWith('flora')) {
        meshes = meshes.filter((mesh) => (mesh.userData.instanceSlots as Map<number, number>).has(slot));
        if (meshes.length) slot = (meshes[0].userData.instanceSlots as Map<number, number>).get(slot)!;
      }
      if (!meshes.length || slot < 0) return;
      const matrices = meshes[0].instanceMatrix.array as Float32Array;
      parts.push({ matrices, offset: slot * 16, standing: matrices.slice(slot * 16, slot * 16 + 16), meshes });
    };
    let relight: (() => void) | undefined;
    let restoreSolid: (() => void) | undefined;
    const clearSolid = () => {
      const solid = fell[index + 7];
      const solids = live.data.vegetation.solids;
      const o = solid * SOLID_STRIDE;
      if (solid < 0 || o + 6 >= solids.length) return;
      const hw = solids[o + 3], hl = solids[o + 4], hh = solids[o + 6];
      solids[o + 3] = 0;
      solids[o + 4] = 0;
      solids[o + 6] = 0;
      restoreSolid = () => { solids[o + 3] = hw; solids[o + 4] = hl; solids[o + 6] = hh; };
    };
    if (kind === PROP_KIND.lamp) {
      take(['lamp'], fell[index + 5]);
      relight = this.lampOut(live, index);
    } else if (kind === RAIL_MAST_KIND) {
      take(['railMast'], fell[index + 5]);
    } else if (kind === PROP_KIND.shelter) {
      take(['shelter'], fell[index + 5]);
      take(['shelterGlass'], fell[index + 6]);
      clearSolid();
    } else if (kind === PROP_KIND.figure) {
      take([`statue${fell[index + 6]}`], fell[index + 5]); // the bronze; its stone base stays
    } else if (kind === PROP_KIND.rider) {
      take([`statue${fell[index + 6]}`], fell[index + 5]);
    } else if (kind === PROP_KIND.bin) {
      take(['bin'], fell[index + 5]);
    } else if (kind === PROP_KIND.dumpster) {
      take(['dumpster'], fell[index + 5]);
      clearSolid();
    } else if (kind === PROP_KIND.fence) {
      // one fence bay: its panel flops; posts stay for neighbouring sections
      take([FENCE_PARTS[fell[index + 6]]], fell[index + 5]);
    } else {
      take([`flora${fell[index + 6]}`], fell[index + 5]); // the whole tree is one instance
    }
    if (!parts.length) return 0;
    // a car (speed > 0) pushes it forward and aside, away from its path; from FLY_KMH up a
    // light prop breaks off and is thrown. Trees keep their roots: they tip along the hit.
    const flying = speed >= kmhToMs(FLY_KMH) && canFly(kind);
    let dirX = hit.dirX, dirZ = hit.dirZ;
    if (speed > 0 && kind !== 0) [dirX, dirZ] = knockDirection(dirX, dirZ, hit.side, speed, flying);
    // fence panels knocked one after another: each goes its own way (in step, a run of them
    // went down like a row of dominoes on a cue)
    const loose = kind === PROP_KIND.fence;
    // its own way, the same for every player (seeded by the prop): told of it, they see it lie as it does here
    const random = seededRandom(keySeed(hit.key));
    const jitter = (spread: number) => loose ? (random() * 2 - 1) * spread : 0;
    if (loose) {
      const turnBy = jitter(0.45), c = Math.cos(turnBy), s = Math.sin(turnBy);
      [dirX, dirZ] = [dirX * c - dirZ * s, dirX * s + dirZ * c];
    }
    // bin / dumpster: tip (or land) onto a box face
    if (kind === PROP_KIND.bin || kind === PROP_KIND.dumpster) {
      const m = parts[0].standing;
      const yaw = Math.atan2(m[8], m[10]);
      const hitYaw = Math.atan2(dirX, dirZ);
      const snapped = yaw + Math.round((hitYaw - yaw) / (Math.PI / 2)) * (Math.PI / 2);
      dirX = Math.sin(snapped);
      dirZ = Math.cos(snapped);
    }
    // shelters: farther + faster the harder the hit
    const v = Math.max(speed, 4);
    const slideM = kind === PROP_KIND.shelter ? Math.min(48, 5 + v * 1.15)
      : kind === PROP_KIND.fence ? (0.6 + random() * 1.8) * (speed > 0 ? Math.min(2.2, 0.7 + v * 0.03) : 1)
        : kind === PROP_KIND.bin || kind === PROP_KIND.dumpster ? 1.2 + (speed > 0 ? Math.min(3, v * 0.08) : 0)
          : kind !== 0 && speed > 0 ? Math.min(4, 0.4 + v * 0.1) // lamps, statues: shoved off their spot
            : 0;
    const fallS = kind === PROP_KIND.shelter ? Math.max(0.32, FALL_TIME - v * 0.012) : FALL_TIME * (1 + jitter(0.3));
    // shelter depth ~0.75 m past the foot — lift so the side rests on the ground
    const restLift = kind === PROP_KIND.shelter ? 0.95 : kind === PROP_KIND.bin || kind === PROP_KIND.dumpster ? 0.35 : 0;
    const toMerc = 1 / live.data.metersScale;
    const top = fell[index + 4];
    let flight: Flight | undefined;
    let restDX = (slideM + top * 0.5) * dirX * toMerc, restDZ = (slideM + top * 0.5) * dirZ * toMerc, restDY = 0;
    if (flying) {
      flight = this.planThrow(live, index, dirX, dirZ, speed, top, restLift, heftOf(kind) * (1 + jitter(0.3)));
      const far = (flight.range + flight.skid) * toMerc;
      restDX = dirX * far;
      restDZ = dirZ * far;
      restDY = flight.drop;
      // the batch's bounds must reach where it lands, or it vanishes with its street off-screen
      const fx = fell[index + 1] + restDX, fz = fell[index + 2] + restDZ;
      for (const part of parts) for (const mesh of part.meshes) {
        const sphere = mesh.boundingSphere;
        if (!sphere) continue;
        const reach = Math.hypot(fx - sphere.center.x, restDY - sphere.center.y, fz - sphere.center.z) + top + 2;
        if (reach > sphere.radius) sphere.radius = reach;
      }
    }
    this.fallen.set(hit.key, {
      live, index, kind, started: now, dirX, dirZ, slideM, fallS, restLift, flight, restDX, restDZ, restDY,
      ...(loose ? { twist: jitter(flying ? 1.6 : 0.7), roll: jitter(0.35), reach: 0.8 + random() * 0.25 } : {}),
      parts, settled: false, unseenSince: 0, relight, restoreSolid,
    });
    if (report && this.world.onDamage) {
      const [x, y] = live.data.corner;
      const at: LngLat = [lngFromMercator(x + fell[index + 1]), latFromMercator(y - fell[index + 2])];
      this.world.onDamage({ kind: 'prop', at, tile: live.key, index, direction: [hit.dirX, hit.dirZ], side: hit.side, speed });
    }
    if (kind === PROP_KIND.tree || kind === PROP_KIND.shelter) return 50;
    if (kind === PROP_KIND.bin || kind === PROP_KIND.dumpster || kind === PROP_KIND.fence) return 10;
    return 0;
  }

  /**
   * A prop's own twist and roll on top of its tip (fallTurn), `k` of the way through the fall:
   * it turns about the vertical as it goes, and its fall leans to one side.
   */
  private spinFallen(f: { twist?: number; roll?: number; dirX: number; dirZ: number }, k: number) {
    if (!f.twist && !f.roll) return;
    const ease = 1 - (1 - k) * (1 - k);
    if (f.roll) this.fallTurn.premultiply(this.fallSpin.makeRotationAxis(this.fallAxis.set(f.dirX, 0, f.dirZ), f.roll * ease));
    if (f.twist) this.fallTurn.premultiply(this.fallSpin.makeRotationY(f.twist * ease));
  }

  /** A thrown prop's arc: lands on the ground where it comes down, short of any wall in the way. */
  private planThrow(live: Live, index: number, dirX: number, dirZ: number, speed: number, height: number, rest: number, heft: number): Flight {
    const fell = live.data.vegetation.fell;
    const [cx, cy] = live.data.corner;
    const toMerc = 1 / live.data.metersScale;
    const exag = this.world.uniforms.uExag.value;
    const x = fell[index + 1], z = fell[index + 2];
    const base = fell[index + 3] * exag;
    const at = (m: number): LngLat => [lngFromMercator(cx + x + dirX * m * toMerc), latFromMercator(cy - (z + dirZ * m * toMerc))];
    let flight = planFlight(speed, height, rest, 0, heft);
    for (let pass = 0; pass < 2; pass++) {
      const [lng, lat] = at(flight.range);
      const ground = this.world.groundAt(lng, lat, base);
      flight = planFlight(speed, height, rest, ground == null ? 0 : ground - base, heft);
    }
    const from = at(0);
    const wall = this.world.raycastBuildings(from, base + 1.5, at(flight.range + flight.skid), base + 1.5, exag);
    if (wall) {
      const cos = Math.cos(from[1] * Math.PI / 180);
      const dist = Math.hypot((wall.point[0] - from[0]) * METERS_PER_DEGREE * cos, (wall.point[1] - from[1]) * METERS_PER_DEGREE);
      flight = shortenFlight(flight, dist - 1.5);
    }
    return flight;
  }

  uprootForWeb(hit: PropHit, now: number) {
    if (this.world.tiles.get(hit.live.key) !== hit.live || this.fallen.has(hit.key)) return null;
    this.topple(hit, now);
    const fallen = this.fallen.get(hit.key);
    if (!fallen) return null;
    const values = fallen.live.data.vegetation.fell;
    const [cx, cy] = fallen.live.data.corner;
    const position: LngLat = [lngFromMercator(cx + values[fallen.index + 1]), latFromMercator(cy - values[fallen.index + 2])];
    const altitude = values[fallen.index + 3] * this.world.uniforms.uExag.value;
    fallen.web = { position, altitude };
    return { position, altitude };
  }

  moveWebProp(key: string, position: LngLat, altitude: number, heading: number, tip: number, settled: boolean) {
    const f = this.fallen.get(key);
    if (!f?.web) return false;
    const { corner: [cx, cy], metersScale: meters } = f.live.data;
    const fell = f.live.data.vegetation.fell, i = f.index;
    const toMerc = 1 / meters;
    const x = mercatorX(position[0]) - cx, z = cy - mercatorY(position[1]);
    const lift = altitude - fell[i + 3] * this.world.uniforms.uExag.value;
    f.dirX = Math.sin(heading);
    f.dirZ = -Math.cos(heading);
    this.fallAxis.set(f.dirZ, 0, -f.dirX);
    this.fallScaleIn.makeScale(toMerc, 1, toMerc);
    this.fallScaleOut.makeScale(meters, 1, meters);
    this.fallPivot.makeTranslation(x, lift, z).multiply(this.fallScaleIn);
    this.fallBack.copy(this.fallScaleOut).multiply(this.fallShift.makeTranslation(-fell[i + 1], 0, -fell[i + 2]));
    this.fallTurn.makeRotationAxis(this.fallAxis, tip);
    for (const part of f.parts) {
      this.fallMat.fromArray(part.standing).premultiply(this.fallBack).premultiply(this.fallTurn).premultiply(this.fallPivot);
      this.write(part, this.fallMat.elements);
    }
    f.web = { position, altitude };
    f.settled = settled;
    return true;
  }

  /**
   * Animate falling props; stand them up again only after they've been off-screen
   * a long while *and* the focus has driven far away — so a quick glance back
   * or a U-turn nearby doesn't pop them upright.
   */
  updateFallen(now: number, clip: THREE.Matrix4, focus?: LngLat) {
    if (!this.fallen.size && !this.shattered.size) return;
    this.frustum.setFromProjectionMatrix(clip);
    const pivot = this.fallPivot, turn = this.fallTurn, back = this.fallBack, m = this.fallMat;
    const scaleIn = this.fallScaleIn, scaleOut = this.fallScaleOut;
    const axis = this.fallAxis, p = this.fallPoint, sphere = this.fallSphere;
    const exag = this.world.uniforms.uExag.value;
    const focusX = focus ? mercatorX(focus[0]) : null;
    const focusY = focus ? mercatorY(focus[1]) : null;
    if (this.fallen.size) for (const [key, f] of this.fallen) {
      const fell = f.live.data.vegetation.fell, i = f.index;
      const x = fell[i + 1], z = fell[i + 2], top = fell[i + 4];
      const toMerc = 1 / f.live.data.metersScale;
      const ms = f.live.data.metersScale;
      if (f.settled) {
        // fat sphere so “just off the edge of the screen” still counts as seen
        const [cx, cy] = f.live.data.corner;
        const restX = f.web ? mercatorX(f.web.position[0]) - cx + f.dirX * top * 0.5 * toMerc : x + f.restDX;
        const restZ = f.web ? cy - mercatorY(f.web.position[1]) + f.dirZ * top * 0.5 * toMerc : z + f.restDZ;
        p.set(restX, f.web?.altitude ?? fell[i + 3] * exag + f.restDY, restZ).applyMatrix4(f.live.group.matrixWorld);
        sphere.set(p, Math.max(top * 1.4, 18));
        if (this.frustum.intersectsSphere(sphere)) { f.unseenSince = 0; continue; }
        if (focusX != null && focusY != null) {
          const away = Math.min(Math.hypot((cx + x) - focusX, (cy - z) - focusY), Math.hypot((cx + restX) - focusX, (cy - restZ) - focusY)) * ms;
          if (away < RESTORE_AWAY_M) { f.unseenSince = 0; continue; }
        }
        if (!f.unseenSince) { f.unseenSince = now; continue; }
        if (now - f.unseenSince < UNSEEN_RESTORE * 1000 || now - f.started < this.world.keepDownMs) continue;
        if (f.snap) this.releaseSnap(f);
        else for (const part of f.parts) this.write(part, part.standing);
        this.fallen.delete(key);
        f.relight?.();
        f.restoreSolid?.();
        continue;
      }
      if (f.web) continue;
      if (f.flight) {
        // thrown: tumbles about its middle along the arc, lands lying and skids to rest
        const pose = flightPose(f.flight, (now - f.started) / 1000);
        const along = pose.along * toMerc;
        axis.set(f.dirZ, 0, -f.dirX);
        scaleIn.makeScale(toMerc, 1, toMerc);
        scaleOut.makeScale(1 / toMerc, 1, 1 / toMerc);
        pivot.makeTranslation(x + f.dirX * along, pose.y, z + f.dirZ * along).multiply(scaleIn);
        back.copy(scaleOut).multiply(this.fallShift.makeTranslation(-x, -f.flight.half, -z));
        turn.makeRotationAxis(axis, pose.angle);
        this.spinFallen(f, Math.min(1, (now - f.started) / 1000 / (f.flight.time + f.flight.skidTime)));
        for (const part of f.parts) {
          m.fromArray(part.standing).premultiply(back).premultiply(turn).premultiply(pivot);
          this.write(part, m.elements);
        }
        if (pose.done) f.settled = true;
        continue;
      }
      if (f.snap) {
        this.poseSnap(f, now);
        continue;
      }
      // falls like a cut tree: slow start, hits the ground fast (shelters finish quicker when hit hard)
      const k = Math.min(1, (now - f.started) / 1000 / f.fallS);
      // shelter flops flat onto a side; fence tips; bin/dumpster onto a face; statues off the plinth
      const maxAngle = f.kind === PROP_KIND.shelter || f.kind === PROP_KIND.bin || f.kind === PROP_KIND.dumpster ? FALL_ANGLE
        : f.kind === PROP_KIND.fence ? FALL_ANGLE * (f.reach ?? 0.85)
          : FALL_ANGLE;
      const angle = maxAngle * k * k;
      // shelters ease out so they keep sailing forward late in the tip
      const slideK = f.kind === PROP_KIND.shelter ? 1 - (1 - k) * (1 - k) : k * k;
      const slide = f.slideM * slideK * toMerc;
      // lift while tipping: the resting face sits on the ground instead of burying past the foot
      const lift = f.restLift * Math.sin(angle);
      // rotate in true meters (x, z are mercator meters here), about the foot of the prop
      axis.set(f.dirZ, 0, -f.dirX); // up × direction: the top swings toward the direction
      scaleIn.makeScale(toMerc, 1, toMerc);
      scaleOut.makeScale(1 / toMerc, 1, 1 / toMerc);
      pivot.makeTranslation(x + f.dirX * slide, lift, z + f.dirZ * slide).multiply(scaleIn);
      back.copy(scaleOut).multiply(this.fallShift.makeTranslation(-x, 0, -z));
      turn.makeRotationAxis(axis, angle);
      this.spinFallen(f, k);
      for (const part of f.parts) {
        m.fromArray(part.standing).premultiply(back).premultiply(turn).premultiply(pivot);
        this.write(part, m.elements);
      }
      if (k >= 1) f.settled = true;
    }
    // shattered bus-stop glass: same late restore as fallen props
    if (this.shattered.size) for (const [key, g] of this.shattered) {
      const glass = g.live.data.vegetation.glass;
      const i = g.index * GLASS_STRIDE;
      if (i + 3 >= glass.length) { this.shattered.delete(key); continue; }
      const ms = g.live.data.metersScale;
      p.set(glass[i], glass[i + 2] * exag, glass[i + 1]).applyMatrix4(g.live.group.matrixWorld);
      sphere.set(p, 18);
      if (this.frustum.intersectsSphere(sphere)) { g.unseenSince = 0; continue; }
      if (focusX != null && focusY != null) {
        const [cx, cy] = g.live.data.corner;
        const away = Math.hypot((cx + glass[i]) - focusX, (cy - glass[i + 1]) - focusY) * ms;
        if (away < RESTORE_AWAY_M) { g.unseenSince = 0; continue; }
      }
      if (!g.unseenSince) { g.unseenSince = now; continue; }
      if (now - g.unseenSince < UNSEEN_RESTORE * 1000 || now - g.brokenAt < this.world.keepDownMs) continue;
      for (const part of g.parts) this.write(part, part.standing);
      this.shattered.delete(key);
    }
  }

  /**
   * A street lamp goes dark: its cone of light goes out and its pool is taken out of
   * the tile's baked light (re-baked from the lamps still standing around it).
   * Returns how to light it again.
   */
  private lampOut(live: Live, index: number): () => void {
    const fell = live.data.vegetation.fell, lamps = live.data.vegetation.lamps;
    const slot = fell[index + 5] * 16;
    const beam = live.props.get('lampBeam')?.[0];
    const standing = beam ? (beam.instanceMatrix.array as Float32Array).slice(slot, slot + 16) : null;
    const headOf = (i: number) => {
      const o = fell[i + 5] * 16;
      return [fell[i + 1] + lamps.matrices[o] * LAMP_ARM, fell[i + 2] + lamps.matrices[o + 2] * LAMP_ARM];
    };
    const [hx, hz] = headOf(index);
    const rebake = () => {
      const span = tileSpan(live.tile.z);
      const region = lampRegion(hx, hz, span, live.data.metersScale);
      // every standing lamp whose pool reaches into the patch
      const heads: number[] = [];
      const near = 2 * 11 / live.data.metersScale;
      for (let i = 0; i < fell.length; i += FELL_STRIDE) {
        if (fell[i] !== 1 || this.fallen.has(`${live.key}#${i}`)) continue;
        const [x, z] = headOf(i);
        if (Math.abs(x - hx) < near && Math.abs(z - hz) < near) heads.push(x, z);
      }
      bakeLampLight(heads, span, live.data.metersScale, live.data.vegetation.lampLight, region);
      live.lampMap.needsUpdate = true;
    };
    const setBeam = (values: ArrayLike<number> | null) => {
      if (!beam || !values) return;
      (beam.instanceMatrix.array as Float32Array).set(values, slot);
      beam.instanceMatrix.needsUpdate = true;
    };
    const lamp = live.props.get('lamp')?.[0];
    const setOn = (on: number) => {
      const attr = lamp?.geometry.getAttribute('iOn') as THREE.InstancedBufferAttribute | undefined;
      if (!attr) return;
      attr.setX(fell[index + 5], on);
      attr.needsUpdate = true;
    };
    setBeam(new Float32Array(16)); // a zero matrix: the cone collapses to nothing
    setOn(0); // the head goes dark
    // the lamp is already in `fallen` when this runs from topple; bake after it is registered
    queueMicrotask(rebake);
    return () => { setBeam(standing); setOn(1); rebake(); };
  }

  private write(part: Fallen['parts'][number], values: ArrayLike<number>) {
    for (let j = 0; j < 16; j++) part.matrices[part.offset + j] = values[j];
    for (const mesh of part.meshes) mesh.instanceMatrix.needsUpdate = true;
    if (part.meshes[0]) this.world.onShape(part.meshes[0]);
  }

}
