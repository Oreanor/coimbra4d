import { inPolygon, inRing } from '../../geometry/planar.ts';
import * as THREE from 'three';
import { DamagedTile, Destruction, keyFor, wallDistance, type BuildingRef, type Storeys } from './destruction.ts';
import { insideFootprint, roofProfileOf } from './footprintQuery.ts';
import { ROOF_STRIDE } from '../tiles/buildTile.ts';
import { BRIDGE_SOLID_STRIDE } from '../tiles/worldTile.ts';
import { distanceToTile } from '../tiles/tilePlan.ts';
import { latFromMercator, lngFromMercator, mercatorX, mercatorY, tileSpan, type LngLat } from '../mercator.ts';
import type { BaseUniforms } from './materials.ts';
import { SOLID_STRIDE } from '../tiles/vegetationTile.ts';
import { roofClearanceAt, surfaceHeight as roofSurfaceHeight, type RoofProfile } from '@/game/buildings/RoofGenerator';
import { METERS_PER_DEGREE } from '@/game/meters';
import { MILITARY_FENCE_HALF_DEPTH, MILITARY_FENCE_HEIGHT, MILITARY_FENCE_STRIDE } from '../tiles/fenceStyle.ts';
import type { SkinId } from '../buildings/skins.ts';
import { eachFacadeWindow, type FacadeWindow } from './facadeGlass.ts';
import { solidFoot } from '../landmarks/footing.ts';
import type { OldTown } from '../landmarks/past.ts';
import { drawnTop } from '../landmarks/skin.ts';
import { fromLandmarkFrame, landmarkGround, toLandmarkFrame, landmarkReach, landmarkSolidsAt, landmarkSolidsNear, landmarksNear, type Landmark } from '../landmarks/registry.ts';
import type { Live, BuildingHit } from './tileState.ts';
import { cellKey } from './tileState.ts';
import { footprintReader, type RayBuilding, rayBuilding, traceBuildings, hipAt, roofInMeters, segmentInBox } from './buildingTrace.ts';
import type { BuildingSolid as BuildingCollider } from '@/game/BuildingCollisions';

/** bucket size (m) of the building index */
const FOOTPRINT_CELL = 64;

/** What the buildings need of the tiles they stand in. */
export interface BuildingWorld {
  readonly tiles: ReadonlyMap<string, Live>;
  readonly uniforms: BaseUniforms;
  readonly farMat: THREE.ShaderMaterial;
  readonly oldTown: OldTown | null;
  readonly destruction?: Destruction;
  damageTile(live: Live, deferRubble?: boolean): DamagedTile;
  groundAt(lng: number, lat: number, atAltitude?: number | 'top'): number | null;
}

/** The buildings of the loaded tiles, asked by place: footprints, roofs, solids, windows, and what a shot meets first. */
export class TileBuildings {
  constructor(private readonly world: BuildingWorld) {}

  /** Building footprints (lng/lat rings) near a point, for collisions and spawn search. */
  footprintsNear(center: LngLat, radius: number): [number, number][][][] {
    const out: [number, number][][][] = [];
    this.eachFootprint(center, radius, (rings) => { out.push(rings()); });
    return out;
  }

  /**
   * How built-up it is round a point: houses to a square kilometre, each counted the less the
   * further it stands (a smooth fall to nothing some 1.5 km out, no steps at tile edges). A big
   * building counts for several.
   */
  housesAround(point: LngLat) {
    const REACH = 600;
    const mx = mercatorX(point[0]), my = mercatorY(point[1]);
    let sum = 0;
    for (const live of this.world.tiles.values()) {
      const data = live.data.buildings, { bounds, heights } = data.footprints, scale = data.metersScale;
      if (distanceToTile(mx, my, live.tile, scale) > REACH * 2.5) continue;
      const x = mx - data.corner[0], z = data.corner[1] - my;
      const sample = live.glowSample;
      if (sample && sample.x === x && sample.z === z) {
        sum += sample.value;
        continue;
      }
      let value = 0;
      for (let i = 0, b = 0; i < bounds.length; i += 4, b++) {
        if (heights[b] === 0) continue;
        const dx = ((bounds[i] + bounds[i + 2]) / 2 - x) * scale, dz = ((bounds[i + 1] + bounds[i + 3]) / 2 - z) * scale;
        const far = (dx * dx + dz * dz) / (REACH * REACH);
        if (far > 6) continue;
        const floors = Math.max(1, heights[b] / 3), area = (bounds[i + 2] - bounds[i]) * (bounds[i + 3] - bounds[i + 1]) * scale * scale;
        value += Math.min(10, Math.max(0.5, area * floors / 300)) * Math.exp(-far);
      }
      live.glowSample = { x, z, value };
      sum += value;
    }
    return sum / (Math.PI * (REACH / 1000) ** 2);
  }

  /**
   * The house a shop is in: the building around the point, else the nearest one
   * within `radius` m. Middle, top height (m, not exaggerated), and footprint
   * radius (m from middle to the farthest corner) for service reach.
   */
  houseAt(point: LngLat, radius: number): { middle: LngLat; top: number; radius: number } | null {
    let best: { middle: LngLat; top: number; d: number; radius: number } | null = null;
    const cos = Math.cos(point[1] * Math.PI / 180);
    this.eachFootprint(point, radius, (rings, height, roof, crest) => {
      const outer = rings()[0];
      if (!outer?.length) return;
      let x = 0, y = 0;
      for (const [lng, lat] of outer) { x += lng; y += lat; }
      const middle: LngLat = [x / outer.length, y / outer.length];
      const inside = inRing(point[0], point[1], outer);
      const d = inside ? 0 : Math.hypot((middle[0] - point[0]) * 111320 * cos, (middle[1] - point[1]) * 111320);
      if (d > radius || (best && d >= best.d)) return;
      let span = 0;
      for (const [lng, lat] of outer) {
        const r = Math.hypot((lng - middle[0]) * 111320 * cos, (lat - middle[1]) * 111320);
        if (r > span) span = r;
      }
      const ridge = roof.half > 0 && roof.peak < 1e6 ? roof.peak : 0;
      best = { middle, top: crest + Math.max(height, ridge), d, radius: Math.max(6, span) };
    });
    return best
      ? { middle: (best as { middle: LngLat }).middle, top: (best as { top: number }).top, radius: (best as { radius: number }).radius }
      : null;
  }

  /**
   * The windows of the nearest house to `street` (road pin), where the facade shader draws them
   * (facadeGlass.ts): only on walls that open toward the street and are not blocked by a
   * neighbour. A pane: `at` the glass's centre 2 cm out of the wall, `altitude` its height in
   * scene metres (the ground exaggerated, the house not), (oe, on) the wall's outward normal,
   * hw / hh the glass's half width and half height (m).
   */
  fireFacadesNear(
    street: LngLat,
    exaggeration: number,
    radius = 55,
    skin: SkinId = 'original',
    /** A street call has a pane budget. A structural fire needs every side of one building. */
    limit: number | 'building' = Infinity,
    /** the opening pictures are on: each window fitted to its picture, doors in their cells (as the shader's uTexOn) */
    textured = (this.world.farMat.uniforms.uTexOn?.value ?? 1) > 0.5,
  ): { middle: LngLat; crest: number; top: number; structure?: BuildingRef & { grid: Storeys };
    panes: { at: LngLat; altitude: number; oe: number; on: number; hw: number; hh: number }[] } | null {
    const whole = limit === 'building' && this.world.destruction != null;
    const maxPanes = typeof limit === 'number' ? limit : Infinity;
    if (!(maxPanes >= 1)) return null;
    const cos = Math.cos(street[1] * Math.PI / 180);
    type Cand = { middle: LngLat; height: number; crest: number; d: number; live: Live; b: number };
    let best: Cand | null = null;
    this.eachFootprint(street, radius, (rings, height, _roof, crest, _base, live, b) => {
      const outer = rings()[0];
      if (!outer?.length || height < 2.4) return;
      let x = 0, y = 0;
      for (const [lng, lat] of outer) { x += lng; y += lat; }
      const middle: LngLat = [x / outer.length, y / outer.length];
      const data = live.data.buildings;
      const d = whole ? wallDistance(data.footprints, b, mercatorX(street[0]) - data.corner[0], data.corner[1] - mercatorY(street[1])) * data.metersScale
        : inRing(street[0], street[1], outer) ? 0 : Math.hypot((middle[0] - street[0]) * 111320 * cos, (middle[1] - street[1]) * 111320);
      if (d > radius || (best && d >= best.d)) return;
      best = { middle, height, crest, d, live, b };
    });
    if (!best) return null;
    const house = best as Cand;
    // toward the street from the house's middle (east, north)
    let streetE = (street[0] - house.middle[0]) * METERS_PER_DEGREE * cos, streetN = (street[1] - house.middle[1]) * METERS_PER_DEGREE;
    const streetLen = Math.hypot(streetE, streetN) || 1;
    streetE /= streetLen;
    streetN /= streetLen;

    // neighbour footprints for accessibility (blocked courtyards / party walls), looked up when a wall first asks
    let neighbours: [number, number][][] | null = null;
    const blocked = (point: LngLat) => {
      if (!neighbours) {
        const list: [number, number][][] = neighbours = [];
        this.eachFootprint(house.middle, 40, (rings) => {
          const outer = rings()[0];
          if (!outer?.length) return;
          // skip self (same middle-ish)
          let x = 0, y = 0;
          for (const [lng, lat] of outer) { x += lng; y += lat; }
          if (Math.hypot((x / outer.length - house.middle[0]) * 111320 * cos, (y / outer.length - house.middle[1]) * 111320) < 1.5) return;
          list.push(outer);
        });
      }
      for (const ring of neighbours) if (inRing(point[0], point[1], ring)) return true;
      return false;
    };

    // in the house's tile: its walls carry its centre, the centroid of its outer ring (buildTile)
    const data = house.live.data.buildings, f = data.footprints;
    const [west, north] = data.corner, scale = data.metersScale;
    const p0 = f.ringStart[f.buildingStart[house.b]], p1 = f.ringStart[f.buildingStart[house.b] + 1];
    let hx = 0, hz = 0;
    for (let p = p0; p < p1; p++) { hx += f.coords[p * 2]; hz += f.coords[p * 2 + 1]; }
    hx /= p1 - p0;
    hz /= p1 - p0;
    const sx = mercatorX(street[0]) - west, sz = north - mercatorY(street[1]);

    const panes: { at: LngLat; altitude: number; oe: number; on: number; hw: number; hh: number }[] = [];
    // under a cap: each kept pane's distance to the street (squared, tile units) and which one is the farthest
    const far: number[] = [];
    let worst = -1;
    const probe: LngLat = [0, 0];
    const wall = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
      // street-facing: at least somewhat toward the road pin
      if (nx * streetE - nz * streetN < 0.12) return false;
      // accessible: a few metres out is not inside a neighbour
      probe[0] = lngFromMercator(west + (ax + bx) * 0.5 + nx * 4 / scale);
      probe[1] = latFromMercator(north - (az + bz) * 0.5 - nz * 4 / scale);
      return !blocked(probe);
    };
    const pane = (w: FacadeWindow) => {
      const dx = w.x - sx, dz = w.z - sz, d = dx * dx + dz * dz;
      let slot = panes.length;
      if (slot >= maxPanes) {
        // full: only one nearer than the farthest kept takes its place (and its object)
        if (d >= far[worst]) return;
        slot = worst;
      } else panes.push({ at: [0, 0], altitude: 0, oe: 0, on: 0, hw: 0, hh: 0 });
      const kept = panes[slot];
      // the glass's centre 2 cm out of the wall
      kept.at[0] = lngFromMercator(west + w.x + w.nx * 0.02 / scale);
      kept.at[1] = latFromMercator(north - w.z - w.nz * 0.02 / scale);
      kept.altitude = w.y; kept.oe = w.nx; kept.on = -w.nz; kept.hw = w.hw; kept.hh = w.hh;
      if (maxPanes === Infinity) return;
      far[slot] = d;
      if (panes.length >= maxPanes) {
        worst = 0;
        for (let i = 1; i < far.length; i++) if (far[i] > far[worst]) worst = i;
      }
    };
    // buildTile puts a house in the chunk its centre is over (one on the tile's edge for a centre off the tile)
    const span = tileSpan(data.tile.z);
    const qx = Math.min(span, Math.max(0, hx)), qz = Math.min(span, Math.max(0, hz));
    for (const chunk of data.chunks) {
      if (Math.abs(qx - chunk.cx) > chunk.radius + 0.5 || Math.abs(qz - chunk.cz) > chunk.radius + 0.5) continue;
      eachFacadeWindow(chunk, hx, hz, 0.02, exaggeration, scale, skin, textured, pane, whole ? undefined : wall);
    }
    if (!panes.length) return null;
    return {
      middle: house.middle,
      structure: whole ? { tile: house.live.key, key: keyFor(f, house.b), weld: f.welds?.get(house.b),
        grid: this.world.damageTile(house.live).storeys(house.b) } : undefined,
      crest: house.crest * exaggeration,
      top: (house.crest + house.height) * exaggeration,
      panes,
    };
  }

  /** Footprints with roof skins for vehicle collisions (`crest` already exaggerated). */
  buildingsNear(center: LngLat, radius: number, exaggeration: number): BuildingCollider[] {
    const out: BuildingCollider[] = [];
    this.eachFootprint(center, radius, (rings, _height, roof, crest, base, live, index) => {
      out.push({ rings: rings(), crest: crest * exaggeration, roof, base: base * exaggeration,
        footprint: { heights: live.data.buildings.footprints.heights, index } });
    }, undefined, exaggeration);
    // street furniture: pedestals, basins, bus shelters (a car stops at them, flies over on a jump)
    const mx = mercatorX(center[0]), my = mercatorY(center[1]);
    const cos = Math.cos(center[1] * Math.PI / 180);
    for (const live of this.world.tiles.values()) {
      const m = this.world.oldTown ? undefined : live.data.vegetation.solids;
      const fences = this.world.oldTown ? undefined : live.data.vegetation.militaryFences;
      const bridges = live.data.bridgeSolids;
      if (!m?.length && !bridges?.length && !fences?.length) continue;
      // skip whole tiles whose nearest corner is outside the query radius
      if (distanceToTile(mx, my, live.tile, cos) > radius + 80) continue;
      const [cx, cy] = live.data.corner;
      const k = 1 / live.data.metersScale;
      const ms = live.data.metersScale;
      const r2 = (radius / ms) * (radius / ms);
      if (fences?.length) {
        const x = mx - cx, z = cy - my, reach = radius / ms;
        const halfDepth = MILITARY_FENCE_HALF_DEPTH * k;
        const roof = { eaves: 0, peak: 0, half: 0, ridgeA: null, ridgeB: null };
        for (let i = 0; i < fences.length; i += MILITARY_FENCE_STRIDE) {
          const ax = fences[i], az = fences[i + 1], bx = fences[i + 2], bz = fences[i + 3];
          if (x + reach < Math.min(ax, bx) || x - reach > Math.max(ax, bx)
            || z + reach < Math.min(az, bz) || z - reach > Math.max(az, bz)) continue;
          const length = Math.hypot(bx - ax, bz - az);
          if (length === 0) continue;
          const nx = (az - bz) * halfDepth / length, nz = (bx - ax) * halfDepth / length;
          const ring = [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]
            .map(([px, pz]): LngLat => [lngFromMercator(cx + px), latFromMercator(cy - pz)]);
          const top = fences[i + 4] * exaggeration + MILITARY_FENCE_HEIGHT;
          out.push({ rings: [ring], crest: 0, roof, bridge: { top: [top, top] } });
        }
      }
      if (exaggeration > 0 && bridges?.length) {
        const x = mx - cx, z = cy - my, reach = radius / ms;
        const roof = { eaves: 0, peak: 0, half: 0, ridgeA: null, ridgeB: null };
        for (let i = 0; i < bridges.length; i += BRIDGE_SOLID_STRIDE) {
          const triangle = bridges[i + 12] === 2;
          const x0 = bridges[i], x1 = bridges[i + 2], x2 = bridges[i + 4], x3 = triangle ? x0 : bridges[i + 6];
          const z0 = bridges[i + 1], z1 = bridges[i + 3], z2 = bridges[i + 5], z3 = triangle ? z0 : bridges[i + 7];
          if (x + reach < Math.min(x0, x1, x2, x3) || x - reach > Math.max(x0, x1, x2, x3)
            || z + reach < Math.min(z0, z1, z2, z3) || z - reach > Math.max(z0, z1, z2, z3)) continue;
          if (live.damage?.streets?.broken((x0 + x1 + x2 + x3) / 4, (z0 + z1 + z2 + z3) / 4)) continue;
          const corners = [[x0, z0], [x1, z1], [x2, z2]];
          if (!triangle) corners.push([x3, z3]);
          const ring = corners.map(([px, pz]): LngLat => [lngFromMercator(cx + px), latFromMercator(cy - pz)]);
          out.push({ rings: [ring], crest: 0, roof,
            bridge: { bottom: [bridges[i + 8], bridges[i + 10]], top: [bridges[i + 9], bridges[i + 11]],
              third: triangle ? [bridges[i + 6], bridges[i + 7]] : undefined, deck: bridges[i + 12] !== 0 } });
        }
      }
      for (let i = 0; m && i < m.length; i += SOLID_STRIDE) {
        // knocked-aside shelter: half-sizes zeroed so the car can drive through
        if (m[i + 3] < 1e-4 || m[i + 4] < 1e-4) continue;
        const x = cx + m[i], y = cy - m[i + 1];
        const dx = x - mx, dy = y - my;
        if (dx * dx + dy * dy > r2) continue;
        const c = Math.cos(m[i + 5]), s = Math.sin(m[i + 5]);
        const hw = m[i + 3] * k, hl = m[i + 4] * k;
        const ring: [number, number][] = [
          [lngFromMercator(x + c * -hw + s * -hl), latFromMercator(y - (-s * -hw + c * -hl))],
          [lngFromMercator(x + c * hw + s * -hl), latFromMercator(y - (-s * hw + c * -hl))],
          [lngFromMercator(x + c * hw + s * hl), latFromMercator(y - (-s * hw + c * hl))],
          [lngFromMercator(x + c * -hw + s * hl), latFromMercator(y - (-s * -hw + c * hl))],
        ];
        out.push({ rings: [ring], crest: m[i + 2] * exaggeration, roof: { eaves: m[i + 6], peak: m[i + 6], half: 0, ridgeA: null, ridgeB: null } });
      }
    }
    out.push(...this.landmarkSolids(center, radius, exaggeration));
    return out;
  }

  private landmarkGrounds = new Map<Landmark, number>();

  /**
   * The landmarks' own solids near a point (their OSM parts are left out of the tiles): legs, floors,
   * shafts; a long one, the Kremlin's wall, only its pieces near the point, each on its own ground.
   * Flat-topped or a pyramid's (RoofProfile.hip), `base` over the crest (m), as buildingsNear gives them.
   */
  private landmarkSolids(center: LngLat, radius: number, exaggeration: number) {
    const out: (BuildingCollider & { base: number })[] = [];
    for (const landmark of landmarksNear(center[0], center[1], radius + 1000)) {
      const reach = landmarkReach(landmark);
      const [fx, fz] = toLandmarkFrame(landmark, center[0], center[1]);
      if (Math.hypot(fx, fz) > radius + Math.max(400, reach)) continue;
      const near = reach > 400 ? landmarkSolidsNear(landmark, center[0], center[1], radius) : landmark.collider;
      if (!near.length) continue;
      const ground = this.landmarkGround(landmark, exaggeration);
      for (const solid of near) {
        out.push({
          rings: solid.rings.map((ring) => ring.map(([x, z]) => fromLandmarkFrame(landmark, x, z))),
          crest: (ground + (solid.lift ?? 0)) * exaggeration,
          roof: solid.hip ? { eaves: solid.top, peak: solid.hip.peak, half: 0, hip: solid.hip.scan,
            ridgeA: (([x, z]) => ({ x, z }))(fromLandmarkFrame(landmark, ...solid.hip.apex)), ridgeB: null }
            : { eaves: solid.top, peak: solid.top, half: 0, ridgeA: null, ridgeB: null,
              drawn: (at) => drawnTop(landmark, solid, ...toLandmarkFrame(landmark, at[0], at[1])) },
          // one that stands on the ground goes on down to a lower one, as its masonry does
          base: solidFoot(solid),
          steps: true,
        });
      }
    }
    return out;
  }

  /** The same ground the model is drawn on; while a tile under it is out, the last one known (the model keeps its own too). */
  private landmarkGround(landmark: Landmark, exaggeration: number) {
    if (!exaggeration) return 0;
    const ground = landmarkGround(landmark, (lng, lat) => this.world.groundAt(lng, lat));
    if (ground == null) return this.landmarkGrounds.get(landmark) ?? this.world.groundAt(landmark.anchor[0], landmark.anchor[1]) ?? 0;
    this.landmarkGrounds.set(landmark, ground);
    return ground;
  }

  /**
   * The top of a landmark's solids under a point (exaggerated meters), or null: the stack that stands on the
   * ground there, each solid resting on the one below (a floor high up a tower is no roof over the ground
   * between its legs; the steps of a pyramid are).
   */
  private landmarkTopAt(lng: number, lat: number, exaggeration: number): number | null {
    let best: number | null = null;
    for (const { landmark, solids } of landmarkSolidsAt(lng, lat)) {
      const ground = this.landmarkGround(landmark, exaggeration);
      let top: number | null = null;
      const [x, z] = toLandmarkFrame(landmark, lng, lat);
      for (const solid of solids) {
        const crest = (ground + (solid.lift ?? 0)) * exaggeration;
        if (top == null ? solid.base > 0.5 : crest + solid.base > top + 0.5) continue;
        top = Math.max(top ?? -Infinity, crest + drawnTop(landmark, solid, x, z));
      }
      if (top != null && (best == null || top > best)) best = top;
    }
    return best;
  }

  /**
   * Roof altitude under a point (exaggerated meters), or null if none.
   * Matches the drawn roof: flat slab or pitch falling from the ridge to the eaves.
   */
  roofAt(lng: number, lat: number, exaggeration: number): number | null {
    // Asked many times a frame (bots, spiders, the saucer, shots): only the one index cell
    // under the point, the rings tested in the tile's own frame, the roof built for a hit.
    // A landmark is a building too: its model stands where the tiles' houses were cleared.
    let best: number | null = this.landmarkTopAt(lng, lat, exaggeration);
    const mx = mercatorX(lng), my = mercatorY(lat);
    for (const live of this.world.tiles.values()) {
      const data = live.data.buildings;
      const f = data.footprints;
      const [cx, cy] = data.corner;
      const lx = mx - cx, lz = cy - my;
      const span = tileSpan(data.tile.z), edge = 0.5 / data.metersScale;
      if (lx < -edge || lz < -edge || lx > span + edge || lz > span + edge) continue;
      const cell = FOOTPRINT_CELL / data.metersScale;
      const list = this.footprintIndex(live, cell).get(cellKey(Math.floor(lx / cell), Math.floor(lz / cell)));
      if (!list) continue;
      for (const b of list) {
        if (live.damage && f.heights[b] === 0) continue;
        const i = b * 4;
        if (f.bounds[i] > lx || f.bounds[i + 2] < lx || f.bounds[i + 1] > lz || f.bounds[i + 3] < lz) continue;
        if (!insideFootprint(f, b, lx, lz)) continue;
        const crest = f.roofs[b * ROOF_STRIDE + 7];
        const walk = f.walks?.get(b);
        const top = walk ? roofSurfaceHeight(walk,lx,lz)*exaggeration + f.roofs[b*ROOF_STRIDE+1]
          : crest * exaggeration + roofClearanceAt(0, 0, roofInMeters(roofProfileOf(f, b, cx, cy, this.world.uniforms?.uSkin?.value), lng, lat));
        if (best == null || top > best) best = top;
      }
    }
    return best;
  }

  /** Height required to hold a round hull above the roofs touching its footprint. */
  roofSupportAt(center: LngLat, radius: number, exaggeration: number, clearance: (distance: number) => number) {
    const m = METERS_PER_DEGREE;
    const east = m * Math.cos(center[1] * Math.PI / 180);
    let floor = -Infinity;
    const landmarks = this.landmarkSolids(center, radius, exaggeration);
    const hold = (rings: () => [number, number][][], top: number) => {
      if (top <= floor) return;
      const list = rings();
      const inside = inPolygon(center, list);
      let nearest = inside ? 0 : radius * radius;
      let overlaps = inside;
      if (!inside) for (const ring of list) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const ax = (ring[j][0] - center[0]) * east, az = (ring[j][1] - center[1]) * m;
          const dx = (ring[i][0] - ring[j][0]) * east, dz = (ring[i][1] - ring[j][1]) * m;
          const t = THREE.MathUtils.clamp(-(ax * dx + az * dz) / (dx * dx + dz * dz || 1), 0, 1);
          const distance = (ax + t * dx) ** 2 + (az + t * dz) ** 2;
          if (distance <= nearest) {
            nearest = distance;
            overlaps = true;
          }
        }
      }
      if (overlaps) floor = Math.max(floor, top - clearance(Math.sqrt(nearest)));
    };
    this.eachFootprint(center, radius, (rings, _height, roof, crest) => hold(rings, crest * exaggeration + roof.peak), undefined, exaggeration);
    // a face: held over it where the hull's middle is, over its foot where only the hull's edge reaches
    for (const solid of landmarks) hold(() => solid.rings, solid.crest + (!solid.roof.hip ? inRing(center[0], center[1], solid.rings[0]) ? solid.roof.drawn!(center) : solid.roof.peak
      : inRing(center[0], center[1], solid.rings[0]) ? hipAt(center, solid.rings, solid.roof.peak, solid.roof.hip) : solid.roof.eaves));
    return floor;
  }

  /** A climbing pose can ask for dozens of footholds in one small area.
   * Keep the contours only for this pose. The next one sees any fresh cuts. */
  footWalls(center: LngLat, exaggeration: number) {
    const radius = 36;
    const candidates: RayBuilding[] = [];
    this.eachFootprint(center, radius, (rings, height, roof, crest, base) => {
      if (height >= 1.5) candidates.push(rayBuilding(rings(), crest * exaggeration, roof, base));
    }, undefined, exaggeration);
    for (const solid of this.landmarkSolids(center, radius, exaggeration)) {
      candidates.push(rayBuilding(solid.rings, solid.crest, solid.roof, solid.base));
    }
    const east = METERS_PER_DEGREE * Math.cos(center[1] * Math.PI / 180);
    const near = (p: LngLat) => ((p[0] - center[0]) * east) ** 2
      + ((p[1] - center[1]) * METERS_PER_DEGREE) ** 2 < (radius - 1) ** 2;
    return (from: LngLat, to: LngLat, altitude: number) => near(from) && near(to)
      ? traceBuildings(candidates, from, altitude, to, altitude, false, false)
      : this.raycastBuildings(from, altitude, to, altitude, exaggeration);
  }

  /**
   * First building hit on the segment from → to (lng/lat + altitude in meters,
   * altitudes as drawn, like ThreeMap.groundAt). Used for gunfire.
   */
  raycastBuildings(from: LngLat, fromAlt: number, to: LngLat, toAlt: number, exaggeration: number, shadowReceiver = false): {
    point: LngLat; altitude: number; normal: [number, number, number];
    building?: BuildingHit;
    shadowBoundary?: { point: LngLat; altitude: number }[][];
  } | null {
    const cos = Math.cos(from[1] * Math.PI / 180);
    const dx = (to[0] - from[0]) * METERS_PER_DEGREE * cos, dy = (to[1] - from[1]) * METERS_PER_DEGREE;
    const length = Math.hypot(dx, dy);
    const span = Math.hypot(length, toAlt - fromAlt);
    if (span < 1e-5) return null;
    const mid: LngLat = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const candidates: RayBuilding[] = [];
    // the segment in mercator units, to drop a building whose box it misses before its rings are
    // turned into lng/lat (a long ray's search circle holds hundreds of them)
    const fromX = mercatorX(from[0]), fromY = mercatorY(from[1]), toX = mercatorX(to[0]), toY = mercatorY(to[1]);
    this.eachFootprint(mid, length / 2 + 30, (rings, height, roof, crest, base, live, index) => {
      // a flat outline (a terrace, an underground part, a part with no height) is no wall:
      // its 'roof' lay on the ground and took the aim and the shots over a yard
      if (height < 1.5) return;
      // a raised part (a canopy, a bridge between blocks, an overhang) has open space under
      // it: a shot passes below its underside (it was a solid block down to the ground, and
      // shots at the ground by houses went into it unseen)
      const feet = crest * exaggeration;
      const peak = feet + height;
      const under = base > 0.3 ? feet + base : -Infinity;
      const low = roof.surface ? roof.eaves - roof.peak : 0;
      if (Math.min(fromAlt, toAlt) > peak || Math.max(fromAlt, toAlt) < Math.max(under, feet + low - 0.5)) return;
      const footprint = rings();
      // A long shot's search circle contains entire neighbourhoods. Only keep footprints
      // whose perimeter spans the shot's line before sampling along it.
      if (length > 350) {
        const outer = footprint[0];
        if (!outer?.length) return;
        const side = ([lng, lat]: LngLat) => (lng - from[0]) * (to[1] - from[1]) - (lat - from[1]) * (to[0] - from[0]);
        const first = side(outer[0]);
        if (first !== 0 && !outer.some(point => first * side(point) <= 0)) return;
      }
      if (footprint[0]?.length) candidates.push(rayBuilding(footprint, feet, roof, base, live, index));
    }, { x0:fromX, y0:fromY, x1:toX, y1:toY, h0:fromAlt, h1:toAlt, exaggeration });
    for (const solid of this.landmarkSolids(mid, length / 2 + 30, exaggeration)) {
      candidates.push(rayBuilding(solid.rings, solid.crest, solid.roof, solid.base));
    }
    if (!candidates.length) return null;
    return traceBuildings(candidates, from, fromAlt, to, toAlt, shadowReceiver, !!this.world.destruction && !shadowReceiver);
  }
  private footprintQuery = 0;

  /** Every building whose box comes within `radius` m of `center`, through the tile's bucket index. */
  eachFootprint(
    center: LngLat,
    radius: number,
    /** live, b: the tile holding the building and its number in the tile's footprints */
    visit: (rings: () => [number, number][][], height: number, roof: RoofProfile, crest: number, base: number, live: Live, b: number) => void,
    /** A shot visits only the columns crossed in each row, in tile metres. */
    ray?: { x0: number; y0: number; x1: number; y1: number; h0: number; h1: number; exaggeration: number },
    exaggeration = ray?.exaggeration ?? this.world.uniforms?.uExag?.value ?? 1,
  ) {
    const mx = mercatorX(center[0]), my = mercatorY(center[1]);
    const query = ++this.footprintQuery;
    for (const live of this.world.tiles.values()) {
      const data = live.data.buildings;
      const f = data.footprints;
      const [cx, cy] = data.corner;
      const lx = mx - cx, lz = cy - my;
      const r = radius / data.metersScale;
      const span = tileSpan(data.tile.z);
      if (lx < -r || lz < -r || lx > span + r || lz > span + r) continue;
      const cell = FOOTPRINT_CELL / data.metersScale;
      const cells = this.footprintIndex(live, cell);
      const seen = live.footprintSeen!;
      const ax = ray ? ray.x0 - cx : 0, az = ray ? cy - ray.y0 : 0;
      const bx = ray ? ray.x1 - cx : 0, bz = ray ? cy - ray.y1 : 0;
      const pad = 1 / data.metersScale;
      const firstRow = Math.floor((ray ? Math.min(az,bz) - pad : lz - r) / cell);
      const lastRow = Math.floor((ray ? Math.max(az,bz) + pad : lz + r) / cell);
      for (let cj = firstRow; cj <= lastRow; cj++) {
        let left = lx - r, right = lx + r;
        if (ray) {
          const a = bz === az ? 0 : Math.max(0, Math.min(1, (cj * cell - pad - az) / (bz - az)));
          const b = bz === az ? 1 : Math.max(0, Math.min(1, ((cj + 1) * cell + pad - az) / (bz - az)));
          const x0 = ax + a * (bx - ax), x1 = ax + b * (bx - ax);
          left = Math.min(x0, x1) - pad;
          right = Math.max(x0, x1) + pad;
        }
        for (let ci = Math.floor(left / cell); ci <= Math.floor(right / cell); ci++) {
          const bucket = cells.get(cellKey(ci, cj));
          if (!bucket) continue;
          for (let k = 0; k < bucket.length; k++) {
            const b = bucket[k];
            if (seen[b] === query) continue;
            seen[b] = query;
            // A flattened footprint is paint on the ground. Skip roofs, walls and repeat hits.
            if (live.damage && f.heights[b] === 0) continue;
            const i = b * 4;
            if (f.bounds[i] > lx + r || f.bounds[i + 2] < lx - r || f.bounds[i + 1] > lz + r || f.bounds[i + 3] < lz - r) continue;
            if (ray) {
              const range = segmentInBox(ax, az, bx, bz, [f.bounds[i]-pad, f.bounds[i+1]-pad, f.bounds[i+2]+pad, f.bounds[i+3]+pad]);
              if (!range) continue;
              const h0 = ray.h0 + (ray.h1 - ray.h0) * range[0], h1 = ray.h0 + (ray.h1 - ray.h0) * range[1];
              const ground = f.roofs[b * ROOF_STRIDE + 7] * ray.exaggeration;
              if (!f.walks?.has(b) && (Math.min(h0,h1) > ground + f.roofs[b * ROOF_STRIDE + 1] || Math.max(h0,h1) < ground - 0.5)) continue;
            }
            // ridge endpoints as lng/lat (stored in RoofPoint.x/z)
            const roof = roofProfileOf(f, b, cx, cy, this.world.uniforms?.uSkin?.value, exaggeration);
            visit(footprintReader(f, b, cx, cy), roof.peak, roof, f.roofs[b * ROOF_STRIDE + 7], f.bases?.[b] ?? 0, live, b);
          }
        }
      }
    }
  }

  /** The tile's buildings by bucket: each building in every cell its box covers. */
  private footprintIndex(live: Live, cell: number) {
    if (live.footprintCells) return live.footprintCells;
    const f = live.data.buildings.footprints;
    const count = f.buildingStart.length - 1;
    const cells = new Map<number, number[]>();
    for (let b = 0; b < count; b++) {
      const i = b * 4;
      for (let cj = Math.floor(f.bounds[i + 1] / cell); cj <= Math.floor(f.bounds[i + 3] / cell); cj++)
        for (let ci = Math.floor(f.bounds[i] / cell); ci <= Math.floor(f.bounds[i + 2] / cell); ci++) {
          const k = cellKey(ci, cj), list = cells.get(k);
          if (list) list.push(b); else cells.set(k, [b]);
        }
    }
    live.footprintSeen = new Uint32Array(count);
    return (live.footprintCells = cells);
  }

}
