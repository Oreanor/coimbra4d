import * as THREE from 'three';
import type { WorldDamage } from '@/net/worldDamage';
import { metersBetween, METERS_PER_DEGREE } from '@/game/meters';
import type { LngLat } from '../mercator.ts';
import type { SkinId } from '../buildings/skins.ts';
import { mercatorX01, mercatorY01 } from './camera.ts';
import { darkDecal } from './darkDecal.ts';
import { FIRE_SOOT_S, type BaseUniforms } from './materials.ts';
import { placeSeed, seededRandom } from './sharedRandom.ts';
import type { WorldTiles } from './WorldTiles.ts';

/** bullet hole decals; the oldest one goes when a new one comes */
const MAX_HOLES = 1024;
/** rocket scorch marks kept at once (the oldest fades out first) */
const MAX_SCORCHES = 160;

/** A round soot stain with a ragged, soft edge: dark in the middle, blotches toward the rim. */
function scorchTexture() {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const mid = size / 2;
  const core = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
  core.addColorStop(0, 'rgba(0,0,0,0.85)');
  core.addColorStop(0.35, 'rgba(0,0,0,0.6)');
  core.addColorStop(0.68, 'rgba(0,0,0,0.19)');
  core.addColorStop(0.9, 'rgba(0,0,0,0.025)');
  core.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = core;
  g.fillRect(0, 0, size, size);
  // blotches and streaks thrown out round it, thinner the further out
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = mid * (0.25 + Math.random() * 0.6);
    const x = mid + Math.cos(a) * r, y = mid + Math.sin(a) * r;
    const s = mid * (0.06 + Math.random() * 0.16) * (1.1 - r / mid);
    const blot = g.createRadialGradient(x, y, 0, x, y, s);
    blot.addColorStop(0, `rgba(0,0,0,${0.25 + Math.random() * 0.35})`);
    blot.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = blot;
    g.beginPath();
    g.arc(x, y, s, 0, Math.PI * 2);
    g.fill();
  }
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
/** broken window panes remembered while they stay within the drawn area */
const MAX_PANES = 4096;
/** bullet-cracked panes handed to the façade shader: at most this many, the nearest to the car */
const SHOT_DRAW = 48;
/** and only those within this distance of the camera (m) */
const SHOT_DRAW_M = 600;
/** Fires further than this from the eye are left out of the façade shader. */
const FIRE_DRAW_M = 600;

/**
 * A window on fire or burnt out, as the façade shader draws it: the glass's centre, the wall's
 * outward normal (east, north) and the glass's half size (m); times in ms of performance.now().
 */
export type FireWindow = {
  at: [number, number];
  altitude: number;
  oe: number;
  on: number;
  hw?: number;
  hh?: number;
  /** burning (flames) or out (a charred opening under its soot) */
  lit: boolean;
  /** burning: when it caught */
  litAt?: number;
  /** burning: when it will have burnt out (none: until put out); out: when it went out */
  endAt?: number;
  /** when its soot began to gather (a window lit again keeps what it had) */
  sootAt?: number;
};

/** What the marks need of the map they lie on. */
export interface MarkedMap {
  readonly uniforms: BaseUniforms;
  readonly world: WorldTiles;
  readonly exaggeration: number;
  onDamage?: (change: WorldDamage) => void;
  drawnGroundAt(p: [number, number], atAltitude?: number | null): number | null;
  triggerRepaint(): void;
}
type Origin = { x01: number; y01: number };

/** Bullet holes, soot, broken panes and burning windows: kept by place on the earth, laid into the scene once a frame. */
export class WallMarks {
  /** bullet holes on walls, roofs and ground; world positions, oldest replaced first */
  private holes: { at: [number, number]; altitude: number; normal: [number, number, number]; size: number }[] = [];
  /** rockets' scorch marks: round soot stains, each turned its own way */
  private scorches: { at: [number, number]; altitude: number; normal: [number, number, number]; size: number; spin: number }[] = [];
  private incomingDamage: { change: Exclude<WorldDamage, { kind: 'surface' }>; expires: number }[] = [];
  private damageRetryAt = 0;
  private scorchMesh: THREE.InstancedMesh;
  /**
   * Bullet hits on walls, kept apart from the hole decals: the pane a hit broke
   * stays broken until it leaves the drawn area (past the fog), not when its hole
   * gives way to newer ones.
   */
  private panes: { at: [number, number]; altitude: number; seed: number; sounded: boolean }[] = [];
  private panesDirty = false;
  private panesAt = 0;
  /** burning / burnt-out façade windows (scene markers via uFires and uFireInfo) */
  private fires: FireWindow[] = [];
  private firesDirty = false;
  private firesOrigin = '';
  /** where the eye stood when the nearest fires were last chosen (more of them than the shader takes) */
  private firesEye = new THREE.Vector3();
  private holeMesh: THREE.InstancedMesh;
  private holesDirty = false;
  private holesOrigin = '';

  constructor(
    private readonly map: MarkedMap,
    scene: THREE.Scene,
    private readonly emit: (type: string, event: Record<string, unknown>) => void,
    private readonly skin: () => SkinId,
  ) {
    this.holeMesh = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.075, 12),
      darkDecal(new THREE.MeshBasicMaterial({ color: '#151210', transparent: true, opacity: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -16, side: THREE.DoubleSide, forceSinglePass: true })),
      MAX_HOLES,
    );
    this.holeMesh.count = 0;
    this.holeMesh.visible = false; // until the first shot: three sets up a draw even for none
    this.holeMesh.frustumCulled = false;
    // under the tyre tracks and the cars' shadows (1): a mark in the ground, not a layer over them
    this.holeMesh.renderOrder = 0.7;
    scene.add(this.holeMesh);
    this.scorchMesh = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      darkDecal(new THREE.MeshBasicMaterial({ map: scorchTexture(), color: '#16120f', transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, side: THREE.DoubleSide, forceSinglePass: true })),
      MAX_SCORCHES,
    );
    this.scorchMesh.count = 0;
    this.scorchMesh.visible = false;
    this.scorchMesh.frustumCulled = false;
    this.scorchMesh.renderOrder = 0.6;
    scene.add(this.scorchMesh);
  }

  /** Lay the marks where they are seen from this origin. `focused`: a car is followed, its surroundings come first. */
  place(perMeter: number, origin: Origin, focused: boolean) {
    this.placeHoles(perMeter, origin);
    this.placePanes(perMeter, origin, focused);
    this.placeFires(perMeter, origin);
  }

  /**
   * Burning / burnt-out windows for the façade shader (cleared with an empty list). The shader
   * runs each one's clock itself (catching, burning, dying down, soot gathering, embers cooling):
   * send them when one is lit or goes out, not as time passes.
   */
  setFirePanes(panes: FireWindow[]) {
    this.fires = panes.map((p) => ({ ...p, at: [...p.at] as [number, number] }));
    this.firesDirty = true;
    this.firesOrigin = '';
  }

  /**
   * A bullet mark on the ground at `altitude` (a drive height). It lies on the ground as drawn,
   * tilted with it: at the drive height it hung a hand's width over the grass beside a road.
   */
  markGround(point: [number, number], altitude: number, scale = 1, scorch = 0) {
    const REACH = 0.3; // m either side: the slope under the mark
    const cos = Math.cos(point[1] * Math.PI / 180);
    const at = (east: number, north: number) => {
      const drawn = this.map.drawnGroundAt([point[0] + east / (METERS_PER_DEGREE * cos), point[1] + north / METERS_PER_DEGREE], altitude);
      // (another storey, or a tile not loaded: the height we were given)
      return drawn != null && Math.abs(drawn - altitude) < 0.6 ? drawn : null;
    };
    const centre = at(0, 0);
    const e0 = at(-REACH, 0), e1 = at(REACH, 0), n0 = at(0, -REACH), n1 = at(0, REACH);
    let on = centre ?? altitude;
    let normal: [number, number, number] = [0, 1, 0];
    if (centre != null && e0 != null && e1 != null && n0 != null && n1 != null) {
      const de = (e1 - e0) / (2 * REACH), dn = (n1 - n0) / (2 * REACH);
      // a kerb under the mark is a step, not a slope (the middle is off the line between
      // the sides): the mark flat, on the higher side
      if (Math.max(Math.abs(centre - (e0 + e1) / 2), Math.abs(centre - (n0 + n1) / 2)) < 0.03) {
        const len = Math.hypot(de, 1, dn);
        normal = [-de / len, 1 / len, -dn / len];
      } else on = Math.max(centre, e0, e1, n0, n1);
    }
    this.addHole(point, on, normal, scale);
    if (scorch > 0) this.addScorch(point, on, normal, scorch);
    this.map.onDamage?.({ kind: 'surface', at: point, altitude: on, normal, hole: scale, scorch });
  }

  /** A soot stain on a wall, roof or the pavement. */
  markFlameScorch(at: LngLat, altitude: number, normal: [number, number, number], size: number) {
    if (this.scorches.some(s => Math.abs(s.altitude - altitude) < size * 0.24
      && s.normal[0] * normal[0] + s.normal[1] * normal[1] + s.normal[2] * normal[2] > 0.85
      && s.size > size * 0.7
      && Math.abs(s.at[0] - at[0]) < 0.001 && Math.abs(s.at[1] - at[1]) < 0.001
      && metersBetween(at, s.at) < size * 0.24)) return;
    this.addScorch(at, altitude, normal, size);
    this.map.onDamage?.({ kind: 'surface', at, altitude, normal, scorch: size });
  }

  /** Soot a blast leaves on the ground: a look of this computer's own, not told to the others. */
  markBlastSoot(at: LngLat, altitude: number, size: number) {
    if (this.scorches.some(s => Math.abs(s.altitude - altitude) < 1 && s.normal[1] > 0.85 && s.size > size * 0.6 && metersBetween(at, s.at) < size * 0.4)) return;
    this.addScorch(at, altitude, [0, 1, 0], size);
  }

  receiveDamage(changes: WorldDamage[]) {
    const now = performance.now();
    for (const change of changes) {
      if (change.kind === 'surface') {
        const { at, altitude, normal, hole, scorch, wall } = change;
        if (hole) this.addHole(at, altitude, normal, hole);
        if (scorch) this.addScorch(at, altitude, normal, scorch);
        if (wall) this.addBrokenPane(at, altitude, normal);
      } else {
        this.incomingDamage.push({ change, expires: now + 60_000 });
      }
    }
    if (this.incomingDamage.length > 4096) this.incomingDamage.splice(0, this.incomingDamage.length - 4096);
    this.damageRetryAt = 0;
    this.map.triggerRepaint();
  }

  updateDamage(now: number) {
    if (!this.incomingDamage.length || now < this.damageRetryAt) return false;
    this.damageRetryAt = now + 250;
    let updated = false;
    this.incomingDamage = this.incomingDamage.filter(({ change, expires }) => {
      if (now >= expires) return false;
      if (!this.map.world.applyDamage(change, now)) return true;
      updated = true;
      return false;
    });
    if (updated) this.map.triggerRepaint();
    return updated;
  }

  /** A soot stain `size` m across, on a wall or the ground. */
  addScorch(at: [number, number], altitude: number, normal: [number, number, number], size: number) {
    // its size and turn from its place: the same stain on every player's screen
    const random = seededRandom(placeSeed(at, altitude) ^ 0x5c0);
    this.scorches.push({ at: [...at], altitude, normal, size: size * (0.85 + random() * 0.3), spin: random() * Math.PI * 2 });
    if (this.scorches.length > MAX_SCORCHES) this.scorches.shift();
    this.holesDirty = true;
    this.map.triggerRepaint();
  }

  addHole(at: [number, number], altitude: number, normal: [number, number, number], scale = 1) {
    // its own size, kept for good (from its index it changed on every shot once the oldest went),
    // and from its place, so the hole is as big for every player
    this.holes.push({ at: [...at], altitude, normal, size: (0.8 + seededRandom(placeSeed(at, altitude))() * 0.2) * scale });
    if (this.holes.length > MAX_HOLES) this.holes.shift(); // the oldest hole goes
    this.holesDirty = true;
    this.map.triggerRepaint();
  }

  /**
   * One shader slot per window: spray on the same pane used to burn the MAX_SHOTS
   * budget so farther glass stayed lit with no cracks while hole decals still showed.
   */
  addBrokenPane(at: [number, number], altitude: number, normal: [number, number, number]) {
    const glass = this.map.world.windowAt(at, altitude, normal, this.map.exaggeration, this.skin());
    const cos = Math.cos(at[1] * Math.PI / 180);
    const MERGE_M = 1.2;
    const MERGE_UP = 1.0;
    for (let i = 0; i < this.panes.length; i++) {
      const pane = this.panes[i];
      const de = (pane.at[0] - at[0]) * METERS_PER_DEGREE * cos;
      const dn = (pane.at[1] - at[1]) * METERS_PER_DEGREE;
      if (Math.hypot(de, dn) < MERGE_M && Math.abs(pane.altitude - altitude) < MERGE_UP) {
        if (glass) {
          if (!pane.sounded) {
            pane.at = [...at];
            pane.altitude = altitude;
          }
          this.emit('glassbreak', { point: at, cracked: pane.sounded });
          pane.sounded = true;
        }
        // refresh: keep it near the end so prune keeps recently shot glass
        this.panes.splice(i, 1);
        this.panes.push(pane);
        this.panesDirty = true;
        return glass;
      }
    }
    this.panes.push({
      at: [...at],
      altitude,
      seed: Math.abs(Math.sin(at[0] * 12.9898 + at[1] * 78.233) * 43758.5453) % 1,
      sounded: glass,
    });
    if (glass) this.emit('glassbreak', { point: at });
    if (this.panes.length > MAX_PANES) this.panes.shift();
    this.panesDirty = true;
    return glass;
  }

  private placeHoles(perMeter: number, origin: Origin) {
    const key = `${origin.x01},${origin.y01}`;
    if (!this.holesDirty && key === this.holesOrigin) return;
    this.holesDirty = false;
    this.holesOrigin = key;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), n = new THREE.Vector3();
    const z = new THREE.Vector3(0, 0, 1), one = new THREE.Vector3(1, 1, 1);
    this.holes.forEach((h, i) => {
      // normal is (east, up, north); scene axes are (east, up, south)
      n.set(h.normal[0], h.normal[1], -h.normal[2]).normalize();
      p.set((mercatorX01(h.at[0]) - origin.x01) / perMeter, h.altitude, (mercatorY01(h.at[1]) - origin.y01) / perMeter).addScaledVector(n, 0.02);
      q.setFromUnitVectors(z, n);
      // a mark in the ground is a small crater, and it is seen at a grazing angle: at the
      // wall size it shrank to a pixel and most shots into the ground seemed to leave none
      const grazing = Math.abs(h.normal[1]) > 0.5 ? 1.8 : 1;
      m.compose(p, q, one.setScalar(h.size * grazing));
      this.holeMesh.setMatrixAt(i, m);
    });
    this.holeMesh.count = this.holes.length;
    this.holeMesh.visible = this.holes.length > 0;
    this.holeMesh.instanceMatrix.needsUpdate = true;
    const spin = new THREE.Quaternion();
    this.scorches.forEach((s, i) => {
      n.set(s.normal[0], s.normal[1], -s.normal[2]).normalize();
      p.set((mercatorX01(s.at[0]) - origin.x01) / perMeter, s.altitude, (mercatorY01(s.at[1]) - origin.y01) / perMeter).addScaledVector(n, 0.015);
      q.setFromUnitVectors(z, n).multiply(spin.setFromAxisAngle(z, s.spin));
      m.compose(p, q, one.setScalar(s.size));
      this.scorchMesh.setMatrixAt(i, m);
    });
    this.scorchMesh.count = this.scorches.length;
    this.scorchMesh.visible = this.scorches.length > 0;
    this.scorchMesh.instanceMatrix.needsUpdate = true;
  }

  /** Broken panes: forget those past the drawn area, hand the nearest ones to the facade shader. */
  private placePanes(perMeter: number, origin: Origin, focused: boolean) {
    const shots = this.map.uniforms.uShots.value;
    if (!this.panes.length) {
      if (this.map.uniforms.uShotCount.value !== 0) this.map.uniforms.uShotCount.value = 0;
      this.panesDirty = false;
      return;
    }
    // origin rebase / new hits / occasional prune — not every camera micro-move
    const now = performance.now();
    const key = `${origin.x01},${origin.y01}`;
    if (!this.panesDirty && now - this.panesAt < 180 && key === this.holesOrigin) return;
    this.panesDirty = false;
    this.panesAt = now;
    const eye = this.map.uniforms.uCameraPos.value;
    // Prefer panes by the car: long bursts used to fill the shader budget with
    // farther hits so glass next to you looked whole again (night lights "on fire").
    const prefer = focused ? this.map.uniforms.uCar.value : eye;
    const reach = this.map.uniforms.uFogFar.value;
    const near: { d: number; x: number; y: number; z: number; seed: number }[] = [];
    this.panes = this.panes.filter((pane) => {
      const x = (mercatorX01(pane.at[0]) - origin.x01) / perMeter, z = (mercatorY01(pane.at[1]) - origin.y01) / perMeter;
      const fromEye = Math.hypot(x - eye.x, z - eye.z);
      if (fromEye > reach) return false; // out of the drawn area: whole again next time
      // kept, but drawn only near the camera: every wall pixel inside the hits' box loops over
      // all the hits handed over, and a long chase's trail of 128 over two km cost the most
      // when the fight was hottest (beyond SHOT_DRAW_M a cracked pane is a pixel or two)
      if (fromEye <= SHOT_DRAW_M) near.push({ d: Math.hypot(x - prefer.x, z - prefer.z), x, y: pane.altitude, z, seed: pane.seed });
      return true;
    });
    const drawn = Math.min(shots.length, SHOT_DRAW);
    if (near.length > drawn) near.sort((a, b) => a.d - b.d);
    const count = Math.min(drawn, near.length);
    for (let i = 0; i < count; i++) shots[i].set(near[i].x, near[i].y, near[i].z, near[i].seed);
    this.map.uniforms.uShotCount.value = count;
    this.setFacadeEffectBounds(this.map.uniforms.uShotBounds.value, shots, count);
  }

  /** Burning / burnt-out windows: the nearest ones to the camera → façade shader (uFires, uFireInfo). */
  private placeFires(perMeter: number, origin: Origin) {
    const fires = this.map.uniforms.uFires.value, info = this.map.uniforms.uFireInfo.value;
    if (!this.fires.length) {
      if (this.map.uniforms.uFireCount.value !== 0) this.map.uniforms.uFireCount.value = 0;
      this.firesDirty = false;
      return;
    }
    const key = `${origin.x01},${origin.y01}`;
    const eye = this.map.uniforms.uCameraPos.value;
    // the eye moved on: others may now be in reach, or more than the shader takes nearer
    const moved = this.fires.length > 0 && Math.hypot(eye.x - this.firesEye.x, eye.z - this.firesEye.z) > 25;
    if (!this.firesDirty && !moved && key === this.firesOrigin) return;
    this.firesDirty = false;
    this.firesOrigin = key;
    this.firesEye.copy(eye);
    const now = performance.now();
    const near: { d: number; x: number; z: number; pane: FireWindow }[] = [];
    for (const pane of this.fires) {
      const x = (mercatorX01(pane.at[0]) - origin.x01) / perMeter, z = (mercatorY01(pane.at[1]) - origin.y01) / perMeter;
      const d = Math.hypot(x - eye.x, z - eye.z);
      // a fire far off is not seen, and would stretch the bounds every wall fragment between tests
      if (d < FIRE_DRAW_M) near.push({ d, x, z, pane });
    }
    // burning windows first, then burnt-out ones, each nearest first (rockets leave many of both)
    if (near.length > fires.length) near.sort((a, b) => Number(b.pane.lit) - Number(a.pane.lit) || a.d - b.d);
    const count = Math.min(fires.length, near.length);
    for (let i = 0; i < count; i++) {
      const { x, z, pane } = near[i];
      // scene z runs south: the wall's outward bearing there
      const bearing = (Math.atan2(-pane.on, pane.oe) + Math.PI * 2) % (Math.PI * 2);
      const size = Math.round(Math.min(7.9, Math.max(0.2, pane.hw ?? 0.55)) * 64) + Math.min(0.999, Math.max(0.2, pane.hh ?? 0.75) / 8);
      const litAt = pane.litAt ?? now, sootAt = pane.sootAt ?? litAt;
      if (pane.lit) {
        fires[i].set(x, pane.altitude, z, bearing + 8);
        // no end: far enough ahead never to come (in the shader's 32-bit seconds)
        info[i].set(size, sootAt / 1000, litAt / 1000, (pane.endAt ?? litAt + 1e8) / 1000);
      } else {
        const endAt = pane.endAt ?? now;
        fires[i].set(x, pane.altitude, z, bearing);
        info[i].set(size, Math.max(0, Math.min(1, (endAt - sootAt) / (FIRE_SOOT_S * 1000))), 0, endAt / 1000);
      }
    }
    this.map.uniforms.uFireCount.value = count;
    if (!count) return;
    // wide enough for the firelight round the widest window
    this.setFacadeEffectBounds(this.map.uniforms.uFireBounds.value, fires, count, 6);
  }

  private setFacadeEffectBounds(bounds: THREE.Vector4, points: THREE.Vector4[], count: number, pad = 4) {
    if (!count) return;
    let { x: west, z: north } = points[0];
    let east = west, south = north;
    for (let i = 1; i < count; i++) {
      west = Math.min(west, points[i].x); east = Math.max(east, points[i].x);
      north = Math.min(north, points[i].z); south = Math.max(south, points[i].z);
    }
    bounds.set(west - pad, north - pad, east + pad, south + pad);
  }

}
