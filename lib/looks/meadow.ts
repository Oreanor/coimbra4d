import * as THREE from 'three';
import type { BaseUniforms } from '../../src/world3d/map/materials.ts';
import { COMMON } from '../../src/world3d/map/shaders/common.ts';
import { worldTime } from '../../src/world3d/map/simpleLit.ts';
import { latFrom01, lngFrom01, mercatorX01, mercatorY01 } from '../../src/world3d/map/camera.ts';
import { CITY_ORIGIN, NEAR_ZOOM } from '../../cities/active.ts';
import { growSward, layStones, random, type Herb, type Stones, type Sward } from '../plantShapes.ts';
import { by, type Level } from './level.ts';
import { YARDS_GLSL, YardLook } from './yards.ts';

// Grass, herbs and stones round the eye, in place of the engine's own ground cover (which knows only green lawns: PlaceMap leaves it out).
//
// Square beds of plants (lib/plantShapes.ts) are laid over the land in a fixed grid, only those that are in view. What
// stands where the card settles by itself, from two pictures of the land seen from above: how high it is and what lies there,
// and its colour with no light on it, drawn with the land's own material, whatever that is made to look like: the
// grass grows out of its colour and far off melts back into it. All by the place alone: the same tuft always stands in the same spot.

// ---- the land from above ---------------------------------------------------------
/** the pictures reach this much further than the plants, and are taken anew when the eye has gone half of it, m */
const MARGIN = 18;
/** … and so often in any case, ms: the land's patterns come in after the land */
const ANEW = 5000;

const ABOVE = /* glsl */ `
  uniform float uExag;
  uniform vec3 uMapAt;
  attribute float aGround;
  attribute vec3 aColor;
  attribute float aEdge;
  varying vec3 vColor;
  varying vec3 vWorld;
  varying float vEdge;
  void main() {
    vColor = aColor;
    vEdge = aEdge;
    vWorld = (modelMatrix * vec4(position.x, position.y + aGround * uExag, position.z, 1.0)).xyz;
    // (the highest nearest; what is laid on the land a little over it, a street more so)
    gl_Position = vec4((vWorld.xz - uMapAt.xy) / uMapAt.z, clamp(-(vWorld.y + float(LIFT)) / 4000.0, -1.0, 1.0), 1.0);
  }
`;
/** The engine's colours of the land (groundVector.ts) → what grows there. */
export const KINDS = /* glsl */ `
  // x: 1 grass, 0 sand, -1 bare earth; y: 1 wood, -1 marsh
  vec2 kindOf(vec3 c) {
    float green = smoothstep(0.02, 0.1, c.g - max(c.r, c.b)) * smoothstep(0.4, 0.55, c.g);
    float earth = (1.0 - green) * smoothstep(0.76, 0.68, dot(c, vec3(0.2126, 0.7152, 0.0722))) * smoothstep(0.13, 0.18, c.r - c.b);
    float wood = green * smoothstep(0.73, 0.66, c.g), marsh = green * (1.0 - wood) * smoothstep(-0.09, -0.05, c.b - c.r);
    return vec2(green - earth, wood - marsh);
  }
`;
const LAND = /* glsl */ `
  varying vec3 vColor;
  varying vec3 vWorld;
  varying float vEdge;
  uniform vec3 uCityOrigin;
  ${KINDS}
  ${YARDS_GLSL}
  float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  void main() {
    if (vEdge > 0.25 + 0.5 * grain(gl_FragCoord.xy)) discard;
    vec2 kind = kindOf(vColor), spot = (vWorld.xz - uCityOrigin.xy) * uCityOrigin.z;
    // in the town the ground is bare, and where people walk nothing grows but a weed here and there at the foot of a wall
    vec3 yard = yardAt(spot, 0.4);
    float weed = step(0.74, grain(floor(spot * 1.7))) * step(0.12, yard.z) * step(yard.z, 0.9), bared = smoothstep(0.25, 0.7, yard.x) * (1.0 - 0.6 * weed);
    kind = vec2(mix(kind.x, -1.0, bared) - 3.0 * smoothstep(0.5, 0.8, yard.x) * (1.0 - weed), kind.y * (1.0 - bared));
    #ifdef SHADE
      gl_FragColor = vec4(0.0, 0.0, 0.0, kind.y);
    #else
      vec3 n = cross(dFdx(vWorld), dFdy(vWorld));
      n /= abs(n.y) < 1e-6 ? 1e-6 : n.y;
      // Below the bare-ground range (-4 to -1), reserve -8 for a
      // potential vegetable bed. Roads and buildings still cover it.
      if (yard.y > 0.93 && yard.x > 0.62 && length(n.xz) < 0.39) kind.x = -8.0;
      gl_FragColor = vec4(vWorld.y, BARE < 0 ? -4.0 : kind.x, -clamp(n.xz, -4.0, 4.0));
    #endif
  }
`;
/** The land's own material with no sun, no shadows, no haze: what is left is its colour. */
const PLAIN_LIGHT = {
  uSunColor: { value: new THREE.Color(0, 0, 0) }, uAmbient: { value: new THREE.Color(0.91 / 0.9, 0.91 / 0.9, 0.91 / 0.9) }, uNight: { value: 0 }, uTileFade: { value: 1 },
  uFogNear: { value: 1e8 }, uFogFar: { value: 2e8 }, uHeadOn: { value: 0 }, uGlowCount: { value: 0 }, uLampOn: { value: 0 }, uClouds: { value: 0 }, uFlightDetail: { value: 0 },
  uShadowParams: { value: new THREE.Vector4(0, 0.2, 0, 0) }, uNearParams: { value: new THREE.Vector4(0, 0.05, 0, 0) }, uMoveParams: { value: new THREE.Vector4(0, 0.07, 0, 0) }, uContactArea: { value: new THREE.Vector3() },
  uWet: { value: new THREE.Vector2() },
};
// In the overhead colour map these lights are always off. Supply their
// actual uniform values as constants so the driver can omit the shadow,
// headlight, lamp and wet street calculations. Keep the scene material untouched.
function plainGround(source: string) {
  const fixed = new Map<string, number[]>(Object.entries(PLAIN_LIGHT).map(([name, { value }]) =>
    [name, typeof value === 'number' ? [value] : value.toArray()]));
  return source.replace(/uniform (vec[234]|int|float) (u\w+);/g, (line, type: string, name: string) => {
    const values = fixed.get(name);
    if (!values) return line;
    return `const ${type} ${name} = ${type}(${values.join(', ')});`;
  });
}

type Surface = 'land' | 'cover' | 'water' | 'street' | 'bare';
type Picture = { land: THREE.WebGLRenderTarget; colour: THREE.WebGLRenderTarget; /** its middle, m from the city origin */ x: number; z: number };

/** What a mesh of the engine's tiles is, by its material's own uniforms and its place in the order the land is painted in. */
export function surfaceOf(mesh: { renderOrder: number; material?: unknown; name?: string; userData?: Record<string, unknown> }): Surface | null {
  // the town (lib/town/Town.ts), and whatever else says that nothing grows under it
  if (mesh.name === 'Town' || mesh.userData?.bare) return 'bare';
  const uniforms = (mesh.material as THREE.ShaderMaterial | undefined)?.uniforms;
  if (!uniforms || mesh.renderOrder >= 0 || mesh.renderOrder < -4) return null;
  return 'uMown' in uniforms ? uniforms.uMown.value ? 'cover' : 'land' : 'uSand' in uniforms ? 'water' : 'uLampMap' in uniforms ? 'street' : null;
}

// ---- the plants --------------------------------------------------------------------
const PLACE = /* glsl */ `
  uniform sampler2D uLand;
  uniform sampler2D uColour;
  uniform vec3 uMapAt;     // the pictures' middle in the scene, and half their side
  uniform vec3 uCityOrigin;     // where the city origin is in the scene, and the scene's metre
  uniform float uBed;      // a bed's side
  uniform vec4 uRing;      // comes in from x to y metres, goes out from z to w
  uniform vec3 uThin;      // from x to y metres its plants thin out to a share z
  uniform vec4 uGrows;     // how likely it stands on dry grass, green grass, in a wood, in a marsh
  uniform vec4 uDrift;     // on sand, on bare earth; stands in drifts so wide (1/m), and how strictly
  uniform vec2 uWhere;     // which drifts are its own
  attribute vec4 aRoot;
  attribute vec4 iBed;     // its corner in the scene, its turn
  float hashed(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 turned(vec2 v) { return iBed.z < 0.5 ? v : iBed.z < 1.5 ? vec2(-v.y, v.x) : iBed.z < 2.5 ? -v : vec2(v.y, -v.x); }
  void gone() { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }
  // what is known of the spot a plant stands on
  vec2 at, fixedAt;
  vec4 land;
  vec3 colour;
  float shade, dry, grass, sand, earth, wood, marsh, own, away;
  void spot() {
    at = iBed.xy + (0.5 + turned(aRoot.xy - 0.5)) * uBed;
    fixedAt = (at - uCityOrigin.xy) * uCityOrigin.z;
    vec2 m = (at - uMapAt.xy) / uMapAt.z * 0.5 + 0.5;
    land = texture2D(uLand, m);
    vec4 c = texture2D(uColour, m);
    colour = max(c.rgb, vec3(0.002));
    grass = clamp(land.y, 0.0, 1.0); earth = clamp(-land.y, 0.0, 1.0); sand = 1.0 - grass - earth;
    wood = max(c.a, 0.0); marsh = max(-c.a, 0.0);
    // as gold as the land has been made there
    dry = smoothstep(0.62, 1.12, colour.r / colour.g);
    own = hashed(fixedAt * 7.3 + 3.1);
    away = distance(vec3(at.x, land.x, at.y), uCameraPos);
  }
  // how far a plant is grown here, 0 … 1
  float grown() {
    if (land.y < -1.5) return 0.0;
    float ring = smoothstep(uRing.x, uRing.y, away) * (1.0 - smoothstep(uRing.z, uRing.w, away));
    float share = mix(1.0, uThin.z, smoothstep(uThin.x, uThin.y, away));
    ring *= clamp((share * 1.12 - aRoot.z) / 0.12, 0.0, 1.0);
    if (ring < 0.02) return 0.0;
    float chance = grass * ((1.0 - wood - marsh) * mix(uGrows.y, uGrows.x, dry) + wood * uGrows.z + marsh * uGrows.w) + sand * uDrift.x + earth * uDrift.y;
    if (uDrift.w > 0.0) chance *= mix(1.0, 1.9 * smoothstep(0.42, 0.68, vnoise(fixedAt * uDrift.z + uWhere)), uDrift.w);
    return hashed(fixedAt * 3.7 + 11.0) < chance ? ring : 0.0;
  }
`;

const VERTEX = /* glsl */ `
  ${COMMON}
  #ifdef BLADES
    ${YARDS_GLSL}
  #endif
  uniform float uTime;
  uniform float uPixel;    // half a pixel, a metre away
  uniform float uReach;    // how far off all of it ends
  attribute vec4 aSpine;
  attribute vec4 aSide;
  attribute vec4 aTint;
  varying vec3 vTone;
  varying float vAcross;
  ${PLACE}
  void main() {
    vTone = vec3(0.0); vAcross = 0.0;
    spot();
    #ifdef BLADES
      // Reuse the near grass meshes as short, broad leaves. Sample the
      // same planting centres as the soil shader, never the paths.
      bool vegetable = land.y < -6.0;
      if (vegetable) {
        vec4 cell = texelFetch(uYards, ivec2((fixedAt - uYardsAt.xy) * uYardsHow.x), 0);
        int kept = int(cell.a * 255.0 + 0.5);
        if (cell.g < 0.9 || (kept & 3) != 0) { gone(); return; }
        float way = float(kept >> 2) * 0.0490874;
        vec2 run = gardenRun(fixedAt, vec2(sin(way), -cos(way)));
        vec4 head = gardenPlant(run);
        if (gardenPath(run) > 5.57 || length(head.xy) > 0.135 + 0.07 * head.z + 0.05 * head.w) { gone(); return; }
        land.y = 1.0; grass = 1.0; earth = 0.0; dry = 0.0;
      }
    #endif
    float grow = grown();
    if (grow <= 0.0) { gone(); return; }
    float slope = length(land.zw), patchy = vnoise(fixedAt * 0.23), broad = vnoise(fixedAt * 0.043 + 9.7);
    float tall = 1.0;
    #ifdef BLADES
      // short and thin on the dry hill, higher and thicker by the river, sparse in the shade of a wood
      float thick = grass * mix(mix(1.0, 0.86, dry), 0.55, wood) + sand * 0.05 + earth * 0.1;
      thick *= mix(1.0, smoothstep(0.12, 0.46, patchy + 0.25 * own), 0.3 + 0.25 * dry) * (1.0 - 0.25 * smoothstep(0.5, 1.0, slope));
      if (hashed(fixedAt * 5.1 + 2.0) > thick) { gone(); return; }
      tall = mix(mix(mix(0.27, 0.19, dry), 0.17, wood), 0.62, marsh) * mix(0.5, 1.0, grass);
      tall = tall * (0.55 + 0.85 * patchy) * (0.7 + 0.6 * own) + 0.15 * smoothstep(0.62, 0.86, broad) * grass * (1.0 - wood);
      if (vegetable) tall = 0.13 + 0.12 * own;
    #else
      tall = 0.78 + 0.44 * own;
    #endif
    tall *= grow;
    vec3 root = vec3(at.x, land.x, at.y), p = aSpine.xyz * 2.0 * tall;
    #ifdef BLADES
      if (vegetable) {
        // A rosette grows from one heart and spreads at the tips.
        p.xz *= 0.22 + 1.12 * aTint.r;
        p.y *= 1.0 - 0.28 * aTint.r * aTint.r;
      }
    #endif
    p.xz = turned(p.xz);
    vec3 side = aSide.xyz;
    side.xz = turned(side.xz);

    // the wind goes over it in long waves
    const vec2 WIND = vec2(0.6, 0.8);
    float gust = vnoise(fixedAt * 0.055 - WIND * uTime * 0.36), shiver = sin(uTime * (2.6 + 2.2 * own) + own * 40.0 + fixedAt.x * 0.7);
    vec2 blown = WIND * (0.05 + 0.4 * gust * gust) + vec2(-WIND.y, WIND.x) * shiver * (0.025 + 0.05 * gust);
    float height = max(aSpine.y * 2.0 * tall, 0.0);
    p.xz += blown * height * aSpine.w;
    p.y -= 0.4 * dot(blown, blown) * height * aSpine.w;
    p.y += dot(land.zw, p.xz) - 0.012;

    // never thinner than a pixel, and never quite edge on
    vec3 ray = normalize(root + p - uCameraPos);
    vec3 across = normalize(vec3(ray.z, 0.0, -ray.x) + vec3(1e-5, 0.0, 0.0));
    float wide = aSide.w * aSide.w * 0.08 * (0.35 + 0.65 * grow), least = away * uPixel;
    #ifdef BLADES
      float facing = mix(0.4, 1.0, smoothstep(5.0, 26.0, away));
      if (vegetable) wide = min(0.047, wide * (2.1 + 28.0 * aTint.r * (1.0 - aTint.r)));
    #else
      float facing = smoothstep(0.0036, 0.0022, wide);
    #endif
    vec3 turnedTo = across * (dot(side, across) < 0.0 ? -1.0 : 1.0);
    side = normalize(mix(side, turnedTo, facing) + 1e-5);
    float seen = aSide.w > 0.0 ? clamp(wide / least, 0.0, 1.0) : 1.0;
    p += side * (aSide.w > 0.0 ? max(wide, least) : 0.0);
    vAcross = aSide.w > 0.0 ? 1.0 : 0.0;

    // ---- its colour ----
    float up, melt = smoothstep(0.3, 1.0, away / uReach);
    vec3 pigment;
    #ifdef BLADES
      up = aTint.r;
      float straw = smoothstep(0.24, 0.76, dry + (aTint.g - 0.5) * 0.6 + (own - 0.5) * 0.35 + (up - 0.6) * 0.2 - marsh * 0.3 - wood * 0.12);
      vec3 blade = mix(mix(vec3(0.35, 0.41, 0.20), vec3(0.54, 0.56, 0.29), aTint.b), mix(vec3(0.70, 0.58, 0.35), vec3(0.89, 0.79, 0.54), aTint.b), straw);
      vec3 ground = colour * mix(0.62, 1.25, up);
      if (vegetable) blade = mix(vec3(0.20, 0.30, 0.145), vec3(0.50, 0.595, 0.32), 0.72 * up + 0.28 * own);
      pigment = mix(ground, toLinear(blade) * mix(mix(0.36, 0.62, straw), 1.14, up), mix(0.62, 0.2, melt) * mix(0.4, 1.0, seen));
      pigment = mix(pigment, colour, melt * 0.75);
    #else
      up = clamp(aSpine.y * 2.0 / 0.3, 0.0, 1.0);
      pigment = toLinear(aTint.rgb * (0.9 + 0.2 * own)) * mix(0.5, 1.0, up);
      #ifdef STALKS
        pigment *= mix(vec3(0.62, 0.8, 0.46), vec3(1.0), dry);
      #endif
      pigment = mix(pigment, colour, (1.0 - seen) * 0.5 + 0.3 * melt);
    #endif

    // ---- its light: the land's own, and what a blade has over it ----
    vec3 n = normalize(vec3(-land.z, 1.0, -land.w));
    float lit = sunLight(root + vec3(0.0, 0.12, 0.0), n);
    float flat0 = max(dot(n, uSun), 0.0), upright = abs(dot(normalize(vec3(-side.z, 0.35, side.x)), uSun));
    float sun = mix(flat0, 0.55 * flat0 + 0.62 * upright, 0.55 * up * (1.0 - melt));
    float through = pow(max(dot(ray, uSun), 0.0), 4.0) * up * aTint.a * 0.9 * smoothstep(-0.02, 0.1, uSun.y);
    vec3 light = uAmbient * 0.9 * shadeSky(lit) * mix(0.8, 1.06, up) + uSunColor * 0.55 * lit * (sun * (1.0 + 0.16 * gust * up) + through);
    vec3 tone = moonSurface(pigment) * light / 0.91 + pigment * headlight(root, n);
    vTone = fogged(tone, root + p);
    gl_Position = projectionMatrix * viewMatrix * vec4(root + p, 1.0);
  }
`;
const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec3 vTone;
  varying float vAcross;
  void main() { gl_FragColor = linearToOutputTexel(vec4(vTone, 1.0)); }
`;

const STONE_VERTEX = /* glsl */ `
  ${COMMON}
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec3 vOwn;
  varying vec4 vGround;   // the land's colour, and how high over it
  varying vec2 vRock;     // a number of its own, how far it has melted into the land
  ${PLACE}
  void main() {
    vWorld = vNormal = vOwn = vec3(0.0); vGround = vec4(0.0); vRock = vec2(0.0);
    spot();
    float slope = length(land.zw);
    float ring = land.y < -1.5 ? 0.0 : 1.0 - smoothstep(uRing.z, uRing.w, away + aRoot.z * uThin.x);
    if (ring < 0.02) { gone(); return; }
    // where the land is steep the rock comes out of it, in clusters; elsewhere a stone here and there
    float crop = vnoise(fixedAt * 0.07 + 31.0) * 0.7 + vnoise(fixedAt * 0.31 + 5.0) * 0.3;
    float chance = smoothstep(0.2, 0.55, slope) * smoothstep(0.38, 0.62, crop) * uGrows.x + smoothstep(0.6, 0.8, crop) * (grass * mix(0.25, 1.0, dry) * uGrows.y + earth * uGrows.z) + sand * uGrows.w * smoothstep(0.3, 0.7, crop);
    // (rock has less colour to it than earth or straw)
    float bed = grass * (1.0 - smoothstep(0.4, 0.54, 1.0 - min(colour.r, min(colour.g, colour.b)) / max(colour.r, max(colour.g, colour.b))));
    chance += bed * uGrows.x * 0.6;
    if (hashed(fixedAt * 3.7 + 11.0) > chance) { gone(); return; }
    float size = ring * (0.7 + 0.75 * max(smoothstep(0.45, 0.8, crop), bed));
    vec3 p = position * size;
    p.xz = turned(p.xz);
    vNormal = vec3(turned(normal.xz), normal.y).xzy;
    vOwn = position * size + own * 40.0;
    float over = p.y;
    p.y += dot(land.zw, p.xz) * 0.85;
    vWorld = vec3(at.x, land.x, at.y) + p;
    vGround = vec4(colour, over);
    vRock = vec2(own, sand);
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;
const STONE_FRAGMENT = /* glsl */ `
  ${COMMON}
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec3 vOwn;
  varying vec4 vGround;
  varying vec2 vRock;
  // the pale limestone of the hill, weathered: grey where the rain runs, lichen on top, the soil's colour at its foot
  float rough(vec3 p, float k) { return vnoise(vec2(p.x + p.y * 0.71, p.z - p.y * 0.63) * k); }
  void main() {
    float foot = length(fwidth(vOwn));
    vec3 n = normalize(vNormal), side = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (dot(side, n) < 0.0) side = -side;
    // half as smooth as the ball it was cut of, half as sharp as its faces
    n = normalize(mix(n, side, 0.55));
    float big = rough(vOwn, 5.0), mid = rough(vOwn + 7.0, 19.0), fine = rough(vOwn + 3.0, 74.0) - 0.5;
    fine *= 1.0 - smoothstep(0.004, 0.016, foot); mid = mix(mid, 0.5, smoothstep(0.02, 0.07, foot));
    n = normalize(n + vec3(mid - 0.5, 0.0, big - 0.5) * 0.5 + fine * 0.35);
    vec3 pigment = mix(vec3(0.70, 0.66, 0.57), vec3(0.62, 0.60, 0.55), vRock.x);
    pigment *= 0.78 + 0.34 * big + 0.2 * (mid - 0.5) + 0.22 * fine;
    pigment = mix(pigment, vec3(0.43, 0.42, 0.39), 0.55 * smoothstep(0.56, 0.74, mid) * smoothstep(0.4, 0.7, big));
    pigment = mix(pigment, vec3(0.72, 0.64, 0.38), 0.5 * smoothstep(0.66, 0.78, rough(vOwn + 19.0, 9.0)) * smoothstep(0.2, 0.7, n.y));
    vec3 stone = toLinear(pigment);
    float low = 1.0 - smoothstep(0.0, 0.07, vGround.w + 0.02 * (mid - 0.5));
    stone = mix(stone, vGround.rgb * 0.8, low * 0.65);
    float lit = sunLight(vWorld + n * 0.05, n), dark = mix(1.0, 0.62, low) * (0.72 + 0.28 * n.y);
    vec3 light = uAmbient * 0.9 * shadeSky(lit) * dark + uSunColor * 0.55 * lit * max(dot(n, uSun), 0.0);
    vec3 color = moonSurface(stone) * light / 0.91 + stone * headlight(vWorld, n);
    gl_FragColor = linearToOutputTexel(vec4(fogged(color, vWorld), 1.0));
  }
`;

// ---- which plants, how thick and how far -------------------------------------------
type Four = [number, number, number, number];
export type BedPlan = {
  of: Herb | 'pebbles' | 'rocks';
  /** a bed's side, m, and plants a square metre */ side: number; thick: number;
  /** m: comes in, goes out */ ring: Four;
  /** from, to, m, and the share that is left */ thin?: [number, number, number];
  /** how likely on dry grass, on green, in woods, in marsh */ grows?: Four;
  /** … on sand, on earth; drifts (1/m), how strictly */ drift?: Four;
  /** it stands in clumps of three on a square so wide, m, where its drifts are: worked out here, and not by the card for every plant there might be */ clump?: number;
};
const ALWAYS: Four = [1, 1, 1, 1], WASTE: Four = [1, 1, 0, 0], STALKS: Four = [0.95, 0.4, 0.05, 0.25], SWATHES: Four = [0.02, 0.12, 0.09, 0.65];
/** `far`: how far all of it reaches, `thick`: how thick it stands, both to the middle level's */
export function bedsFor(level: Level): BedPlan[] {
  const f = by(level, 0.62, 1, 1.4), t = by(level, 0.6, 1, 1.5), ring = (a: number, b: number, c: number, d: number): Four => [a * f, b * f, c * f, d * f], near = (c: number, d: number): Four => [-2, -1, c * f, d * f];
  const herb = (of: Herb, thick: number, grows: Four, drift: Four, far = 34, clump = 1.7): BedPlan => ({ of, side: 13, thick: thick * Math.sqrt(t), ring: near(far * 0.66, far), grows, drift, clump });
  const all: BedPlan[] = [
    { of: 'turf', side: 4, thick: 24 * t, ring: near(8, 13), grows: ALWAYS, drift: WASTE },
    { of: 'mid', side: 8, thick: 13 * t, ring: ring(7, 12, 28, 40), grows: ALWAYS, drift: WASTE, thin: [13 * f, 23 * f, 0.5] },
    { of: 'far', side: 20, thick: 2.4 * t, ring: ring(24, 36, 66, 98), grows: ALWAYS, drift: WASTE, thin: [34 * f, 58 * f, 0.5] },
    { of: 'stems', side: 5, thick: 4.5 * t, ring: near(9, 14), grows: STALKS, drift: SWATHES },
    { of: 'stalks', side: 10, thick: 4.5 * t, ring: ring(8, 13, 28, 44), thin: [13 * f, 24 * f, 0.45], grows: STALKS, drift: SWATHES },
    { of: 'thatch', side: 4, thick: 9 * t, ring: near(6, 10), grows: [0.95, 0.25, 0.3, 0.1], drift: [0.05, 0.5, 0.3, 0.3] },
    { of: 'litter', side: 6, thick: 6 * t, ring: near(9, 15), grows: [0.02, 0.02, 0.8, 0], drift: [0, 0, 0.3, 0.5] },
    herb('fern', 0.32, [0, 0, 0.75, 0], [0, 0, 0.06, 0.9], 42),
    herb('carrot', 0.4, [0.3, 0.45, 0.02, 0.1], [0, 0.04, 0.05, 0.92]),
    herb('fennel', 0.1, [0.4, 0.16, 0, 0], [0.02, 0.06, 0.035, 0.95], 48),
    herb('thistle', 0.22, [0.36, 0.14, 0, 0], [0.02, 0.16, 0.06, 0.92]),
    herb('chicory', 0.3, [0.24, 0.34, 0, 0], [0, 0.1, 0.05, 0.92]),
    herb('mullein', 0.07, [0.3, 0.06, 0, 0], [0.03, 0.05, 0.05, 0.9], 46),
    herb('yellow', 0.6, [0.4, 0.34, 0.03, 0.05], [0.01, 0.05, 0.07, 0.9], 24),
    herb('mallow', 0.18, [0.1, 0.34, 0, 0.05], [0, 0.08, 0.05, 0.92]),
    herb('loosestrife', 0.32, [0, 0.03, 0, 0.8], [0, 0, 0.06, 0.8], 40),
    // (here `grows` is: on steep ground, on grass, on bare earth, on sand)
    { of: 'pebbles', side: 6, thick: 2.6 * t, ring: near(11, 20), thin: [6, 0, 1], grows: [0.9, 0.16, 0.3, 0.45] },
    { of: 'rocks', side: 18, thick: 0.11 * Math.sqrt(t), ring: near(56, 92), thin: [46, 0, 1], grows: [1, 0.1, 0.04, 0.02] },
  ];
  return level === 'low' ? all.filter((it) => it.of !== 'litter' && it.of !== 'mullein' && it.of !== 'mallow') : all;
}

/** How a square's bed is turned, in quarters. */
const turnOf = (i: number, j: number) => { const n = Math.imul(i, 0x9e3779b1) ^ Math.imul(j, 0x85ebca77); return (Math.imul(n ^ (n >>> 15), 0xc2b2ae3d) >>> 8) & 3; };
/** which drifts a plant's are (the tall grass from near and from far the same) */
const whereOf = ({ of }: BedPlan): [number, number] => { const n = of === 'stalks' ? 5 : of.charCodeAt(0) + of.charCodeAt(1) * 3 + of.length; return [n * 7.31 % 97, n * 3.77 % 89]; };
/** The engine's vnoise (shaders/common.ts), near enough. */
export function vnoise(x: number, y: number) {
  const fract = (v: number) => v - Math.floor(v), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const hash = (px: number, py: number) => { let q = fract(px * 0.1031), r = fract(py * 0.1031), s = q; const d = q * (r + 33.33) + r * (s + 33.33) + s * (q + 33.33); q += d; r += d; s += d; return fract((q + r) * s); };
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
/** `from`, `to`: how near the nearest and the furthest square of it, m */
type Bed = { plan: BedPlan; from: number; to: number; mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>; list: Float32Array; at: THREE.InstancedBufferAttribute; count: number };

const small = (values: number[], itemSize: number, of: 'u16' | 'i16' | 'u8' | 'i8') => {
  const most = { u16: 65535, i16: 32767, u8: 255, i8: 127 }[of], made = Float32Array.from(values, (v) => Math.round(Math.max(of[0] === 'u' ? 0 : -1, Math.min(1, v)) * most));
  const array = of === 'u16' ? Uint16Array.from(made) : of === 'i16' ? Int16Array.from(made) : of === 'u8' ? Uint8Array.from(made) : Int8Array.from(made);
  return new THREE.BufferAttribute(array, itemSize, true);
};
function bedGeometry(shape: Sward | Stones) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('aRoot', small(shape.root, 4, 'u16'));
  if ('spine' in shape) {
    g.setAttribute('aSpine', small(shape.spine.map((v, i) => i % 4 === 3 ? v : v / 2), 4, 'i16'));
    g.setAttribute('aSide', small(shape.side.map((v, i) => i % 4 === 3 ? Math.sqrt(v / 0.08) : v), 4, 'i8'));
    g.setAttribute('aTint', small(shape.tint, 4, 'u8'));
  } else {
    g.setAttribute('position', new THREE.Float32BufferAttribute(shape.position, 3));
    g.setAttribute('normal', small(shape.normal.flatMap((v, i) => i % 3 === 2 ? [v, 0] : [v]), 4, 'i8'));
  }
  g.setIndex(shape.index);
  g.instanceCount = 0;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
  return g;
}

/** The same grass grows every year: it is worked out once, and each map hands the card the same numbers under names of its own. */
const grown = new Map<string, THREE.InstancedBufferGeometry>();
function again(key: string, make: () => THREE.InstancedBufferGeometry) {
  let first = grown.get(key);
  if (!first) grown.set(key, first = make());
  const g = new THREE.InstancedBufferGeometry(), same = (a: THREE.BufferAttribute) => new THREE.BufferAttribute(a.array, a.itemSize, a.normalized);
  for (const [name, attribute] of Object.entries(first.attributes)) g.setAttribute(name, same(attribute as THREE.BufferAttribute));
  g.setIndex(same(first.index!));
  g.instanceCount = 0;
  g.boundingSphere = first.boundingSphere;
  return g;
}

/** Grass, herbs and stones round the eye. */
export class Meadow {
  readonly group = new THREE.Group();
  readonly ready = true;
  /** how far any of it is seen, m */
  readonly reach: number;
  private readonly beds: Bed[] = [];
  private readonly grids = new Map<number, { reach: number; beds: Bed[] }>();
  private readonly shared: Record<string, THREE.IUniform>;
  private readonly frustum = new THREE.Frustum();
  private readonly box = new THREE.Box3();
  private readonly seen = new THREE.Matrix4();
  private missingGround = false;
  private seenYards = -1;
  private readonly eye = new THREE.Vector3();
  /** the scene's origin in metres from the city origin, and the scene's metre */
  private at = { x: 0, z: 0, scale: 1 };
  /** the lowest and the highest ground of a square, by its size and place */
  private readonly grounds = new Map<number | string, [number, number] | null>();

  private readonly clumps = new Map<string, Float32Array>();

  // the pictures from above: the one that is used, and the one that is being taken
  private front: Picture;
  private back: Picture;
  private stage = 0;
  private taken = -Infinity;
  /** the ground of the town, and which chart of it the pictures know */
  private readonly yards: YardLook;
  private charted = 0;
  private surfaces = -1;
  private frame = -1;
  private readonly studio = new THREE.Scene();
  private readonly camera = new THREE.Camera();
  private readonly mapAt = { value: new THREE.Vector3(0, 0, 1) };
  private readonly plain: Record<string, THREE.ShaderMaterial>;
  private readonly twins = new Map<THREE.ShaderMaterial, THREE.ShaderMaterial>();
  private readonly clear = new THREE.Color();

  private readonly level: Level;
  private readonly heightAt: (lng: number, lat: number) => number | null;

  constructor(uniforms: BaseUniforms, level: Level, heightAt: (lng: number, lat: number) => number | null, yards = new YardLook()) {
    this.yards = yards;
    this.level = level;
    this.heightAt = heightAt;
    this.group.name = 'meadow';
    const plans = bedsFor(level), half = Math.max(...plans.map((it) => it.ring[3]));
    this.reach = half;
    const size = by(level, 512, 640, 1024), picture = (): Picture => {
      const target = (type: THREE.TextureDataType, depthBuffer: boolean) => new THREE.WebGLRenderTarget(size, size, { type, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer, generateMipmaps: false });
      return { land: target(THREE.FloatType, true), colour: target(THREE.HalfFloatType, false), x: NaN, z: NaN };
    };
    this.front = picture(); this.back = picture();
    this.shared = {
      ...uniforms, ...yards.uniforms, uTileFade: { value: 1 }, uTime: worldTime, uLand: { value: this.front.land.texture }, uColour: { value: this.front.colour.texture }, uMapAt: { value: new THREE.Vector3(0, 0, 1) },
      uCityOrigin: { value: new THREE.Vector3(0, 0, 1) }, uPixel: { value: 0.0005 }, uReach: { value: half },
    };
    for (const plan of plans) {
      const [, thinned, share] = plan.thin ?? [0, Infinity, 1];
      if (share === 1) { this.beds.push(this.bed(plan)); continue; }
      // (where only the first of its plants are left, no more than those are sent to the card)
      const all = this.bed(plan, 0, thinned);
      this.beds.push(all, this.bed(plan, thinned, Infinity, all));
    }
    for (const bed of this.beds) {
      const { side, ring } = bed.plan;
      const grid = this.grids.get(side) ?? { reach: 0, beds: [] as Bed[] };
      grid.reach = Math.max(grid.reach, ring[3]);
      grid.beds.push(bed);
      this.grids.set(side, grid);
    }
    const plain = (defines: Record<string, number | string>, only?: 'alpha') => new THREE.ShaderMaterial({
      name: 'Meadow from above', uniforms: { uExag: uniforms.uExag, uMapAt: this.mapAt, uCityOrigin: this.shared.uCityOrigin, ...yards.uniforms }, vertexShader: ABOVE, fragmentShader: LAND, defines: { LIFT: '0.0', BARE: 1, ...defines }, side: THREE.DoubleSide,
      depthTest: !only, depthWrite: !only, toneMapped: false, defaultAttributeValues: { aColor: [1, 1, 1], aEdge: [0] } as never,
      ...(only ? { blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor } : { blending: THREE.NoBlending }),
    });
    // (where a house stands: that nothing grows there, and not how high its roof is, or the grass by the wall would climb it)
    const bare = plain({ BARE: -1 });
    Object.assign(bare, { depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ConstantColorFactor, blendDst: THREE.OneMinusConstantColorFactor, blendColor: new THREE.Color(0, 1, 0), blendAlpha: 0, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.plain = { land: plain({}), cover: plain({ LIFT: '0.3' }), water: plain({ BARE: -1 }), street: plain({ BARE: -1, LIFT: '0.6' }), bare, shade: plain({ SHADE: '' }, 'alpha') };
    this.studio.matrixWorldAutoUpdate = false;
  }

  private bed(plan: BedPlan, from = 0, to = Infinity, like?: Bed): Bed {
    const stones = plan.of === 'pebbles' || plan.of === 'rocks', count = plan.clump ? 3 : Math.max(1, Math.round(plan.thick * plan.side * plan.side)), blades = plan.of === 'turf' || plan.of === 'mid' || plan.of === 'far';
    let geometry: THREE.InstancedBufferGeometry;
    if (like) {
      geometry = new THREE.InstancedBufferGeometry();
      for (const [name, attribute] of Object.entries(like.mesh.geometry.attributes)) if (name !== 'iBed') geometry.setAttribute(name, attribute);
      const index = like.mesh.geometry.index!, root = geometry.attributes.aRoot, share = plan.thin![2] * 1.12 * 65535;
      geometry.setIndex(index);
      let end = index.count;
      while (end && root.array[index.array[end - 1] * 4 + 2] >= share) end--;
      geometry.setDrawRange(0, end);
      geometry.instanceCount = 0;
      geometry.boundingSphere = like.mesh.geometry.boundingSphere;
    } else geometry = again(`${plan.of} ${plan.clump ?? plan.side} ${count} ${this.level === 'low'}`, () => bedGeometry(plan.of === 'pebbles' ? layStones(count, [0.012, 0.05], 0) : plan.of === 'rocks' ? layStones(count, [0.07, 0.42], this.level === 'low' ? 1 : 2, 2) : growSward(plan.of as never, plan.clump ?? plan.side, count)));
    const list = new Float32Array(4 * 64), at = new THREE.InstancedBufferAttribute(list, 4);
    at.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('iBed', at);
    const vec4 = (v: Four) => ({ value: new THREE.Vector4(...v) });
    const material = new THREE.ShaderMaterial({
      name: `Meadow ${plan.of}`, side: THREE.DoubleSide, vertexShader: stones ? STONE_VERTEX : VERTEX, fragmentShader: stones ? STONE_FRAGMENT : FRAGMENT,
      defines: blades ? { BLADES: '' } : plan.of === 'stems' || plan.of === 'stalks' ? { STALKS: '' } : {},
      uniforms: { ...this.shared, uBed: { value: plan.clump ?? plan.side }, uRing: vec4(plan.ring), uThin: { value: new THREE.Vector3(...(plan.thin ?? [1e6, 2e6, 1])) }, uGrows: vec4(plan.grows ?? ALWAYS), uDrift: vec4(plan.clump ? [plan.drift![0], plan.drift![1], 0, 0] : plan.drift ?? [0, 0, 0, 0]), uWhere: { value: new THREE.Vector2(...whereOf(plan)) } },
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = plan.of;
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.visible = false;
    // (after the trees, which hide some of it, and before the ground it hides)
    mesh.renderOrder = 0.5;
    mesh.onBeforeRender = (renderer) => this.survey(renderer);
    this.group.add(mesh);
    return { plan, from, to, mesh, list, at, count: 0 };
  }

  /** The scene's floating origin, as PlantField has it. */
  setOrigin(x01: number, y01: number, metresPer01: number) {
    const tile = 40_075_016.7 * Math.cos(CITY_ORIGIN[1] * Math.PI / 180) / 2 ** NEAR_ZOOM, scale = tile / (metresPer01 / 2 ** NEAR_ZOOM);
    this.at = { x: (x01 - mercatorX01(CITY_ORIGIN[0])) * metresPer01 * scale, z: (y01 - mercatorY01(CITY_ORIGIN[1])) * metresPer01 * scale, scale };
    (this.shared.uCityOrigin.value as THREE.Vector3).set(-this.at.x / scale, -this.at.z / scale, scale);
    for (const { mesh, plan } of this.beds) mesh.material.uniforms.uBed.value = (plan.clump ?? plan.side) / scale;
    this.hang(this.front);
    this.seen.elements[0] = NaN;
  }

  /** Retry missing heights when tiles arrive, even if the camera has stopped. */
  tileReady() {
    if (this.missingGround) this.seen.elements[0] = NaN;
  }

  /** Lay the beds that the camera sees. */
  choose(clip: THREE.Matrix4, eyeInScene: THREE.Vector3) {
    if (this.seen.equals(clip) && this.seenYards === this.yards.laid) return;
    this.seen.copy(clip);
    this.seenYards = this.yards.laid;
    this.missingGround = false;
    const { eye, box, at } = this, ex = eyeInScene.x * at.scale + at.x, ez = eyeInScene.z * at.scale + at.z;
    eye.copy(eyeInScene);
    this.frustum.setFromProjectionMatrix(clip);
    for (const bed of this.beds) bed.count = 0;
    for (const [side, { reach, beds }] of this.grids) {
      for (let j = Math.floor((ez - reach) / side); j <= Math.floor((ez + reach) / side); j++) for (let i = Math.floor((ex - reach) / side); i <= Math.floor((ex + reach) / side); i++) {
        const x0 = i * side, z0 = j * side, dx = Math.max(x0 - ex, 0, ex - x0 - side), dz = Math.max(z0 - ez, 0, ez - z0 - side);
        if (dx * dx + dz * dz > reach * reach) continue;
        if (this.yards?.bare(x0, z0, side)) continue;
        const ground = this.groundOf(i, j, side);
        if (!ground) { this.missingGround = true; continue; }
        const dy = Math.max(ground[0] - eye.y, 0, eye.y - ground[1] - 1.5);
        const away = Math.sqrt(dx * dx + dz * dz + dy * dy);
        if (away > reach) continue;
        const fx = Math.max(Math.abs(x0 - ex), Math.abs(x0 + side - ex)), fz = Math.max(Math.abs(z0 - ez), Math.abs(z0 + side - ez)), fy = Math.max(Math.abs(ground[0] - eye.y), Math.abs(ground[1] - eye.y));
        const far2 = fx * fx + fz * fz + fy * fy;
        box.min.set((x0 - at.x) / at.scale - 0.4, ground[0] - 0.6, (z0 - at.z) / at.scale - 0.4);
        box.max.set((x0 + side - at.x) / at.scale + 0.4, ground[1] + 1.8, (z0 + side - at.z) / at.scale + 0.4);
        if (!this.frustum.intersectsBox(box)) continue;
        for (const bed of beds) {
          const { ring } = bed.plan;
          if (away > ring[3] || away < bed.from || away >= bed.to || far2 < ring[0] * Math.abs(ring[0])) continue;
          if (bed.plan.clump) this.layClumps(bed, box.min.x + 0.4, box.min.z + 0.4, i, j); else this.lay(bed, box.min.x + 0.4, box.min.z + 0.4, turnOf(i, j), 0);
        }
      }
    }
    for (const bed of this.beds) {
      const { mesh } = bed;
      mesh.visible = bed.count > 0;
      mesh.geometry.instanceCount = bed.count;
      bed.at.clearUpdateRanges();
      if (bed.count) { bed.at.addUpdateRange(0, bed.count * 4); bed.at.needsUpdate = true; }
    }
  }

  /** The clumps of a square: where they stand in it, m, and how they are turned. Always the same ones. */
  private clumpsOf(plan: BedPlan, i: number, j: number) {
    const key = `${plan.of}/${i}/${j}`;
    let list = this.clumps.get(key);
    if (!list) {
      const [, , fine, strict] = plan.drift!, [ox, oz] = whereOf(plan), { side } = plan, rnd = random(Math.imul(i, 7919) ^ Math.imul(j, 104729) ^ Math.round(ox * 100)), found: number[] = [];
      for (let k = Math.round(plan.thick * side * side / 3); k > 0; k--) {
        const x = rnd() * side, z = rnd() * side, turn = Math.floor(rnd() * 4), t = Math.min(1, Math.max(0, (vnoise((i * side + x) * fine + ox, (j * side + z) * fine + oz) - 0.42) / 0.26));
        if (rnd() < 1 - strict + strict * 1.9 * t * t * (3 - 2 * t)) found.push(x, z, turn);
      }
      if (this.clumps.size > 8000) this.clumps.clear();
      this.clumps.set(key, list = Float32Array.from(found));
    }
    return list;
  }
  private layClumps(bed: Bed, x: number, z: number, i: number, j: number) {
    const list = this.clumpsOf(bed.plan, i, j), { scale } = this.at, half = bed.plan.clump! / 2;
    for (let k = 0; k < list.length; k += 3) this.lay(bed, x + (list[k] - half) / scale, z + (list[k + 1] - half) / scale, list[k + 2], 0);
  }

  private lay(bed: Bed, x: number, z: number, turn: number, own: number) {
    if (bed.count * 4 >= bed.list.length) {
      const list = new Float32Array(bed.list.length * 2);
      list.set(bed.list);
      bed.list = list;
      bed.at = new THREE.InstancedBufferAttribute(list, 4);
      bed.at.setUsage(THREE.DynamicDrawUsage);
      bed.mesh.geometry.setAttribute('iBed', bed.at);
    }
    const { list } = bed, k = bed.count++ * 4;
    list[k] = x; list[k + 1] = z; list[k + 2] = turn; list[k + 3] = own;
  }

  private groundOf(i: number, j: number, side: number) {
    // Integer bed sizes, two signed 16-bit grid coordinates around the city origin.
    const key = i >= -32768 && i < 32768 && j >= -32768 && j < 32768
      ? side * 0x100000000 + i * 65536 + j : `${side}/${i}/${j}`;
    let ground = this.grounds.get(key);
    if (ground) return ground;
    if (this.grounds.size > 6000) this.grounds.clear();
    const low = [Infinity, -Infinity], metres01 = this.metres01();
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
      const h = this.heightAt(lngFrom01(mercatorX01(CITY_ORIGIN[0]) + (i + a) * side / metres01), latFrom01(mercatorY01(CITY_ORIGIN[1]) + (j + b) * side / metres01));
      if (h == null) return null;
      low[0] = Math.min(low[0], h); low[1] = Math.max(low[1], h);
    }
    this.grounds.set(key, ground = [low[0], low[1]]);
    return ground;
  }
  private metres01() { return 40_075_016.7 * Math.cos(CITY_ORIGIN[1] * Math.PI / 180); }

  // ---- the pictures from above ----------------------------------------------------
  private hang({ x, z, land, colour }: Picture) {
    const { at, shared } = this;
    if (!Number.isNaN(x)) (shared.uMapAt.value as THREE.Vector3).set((x - at.x) / at.scale, (z - at.z) / at.scale, (this.reach + MARGIN) / at.scale);
    shared.uLand.value = land.texture;
    shared.uColour.value = colour.texture;
  }

  /** Called in the middle of a frame, before the first bed is drawn. The pictures are taken one a frame, all at once only after a leap. */
  private survey(renderer: THREE.WebGLRenderer) {
    if (renderer.info.render.frame === this.frame) return;
    const { at, eye, back } = this, x = eye.x * at.scale + at.x, z = eye.z * at.scale + at.z, now = performance.now(), off = Math.max(Math.abs(x - this.front.x), Math.abs(z - this.front.z));
    const bound = renderer.getRenderTarget(), size = bound?.height ?? renderer.domElement.height;
    this.shared.uPixel.value = 0.43 / size;
    const leap = !(off < MARGIN);
    if (leap || this.stage || off > MARGIN / 2 || now - this.taken > ANEW || this.charted !== this.yards.laid) {
      const auto = renderer.autoClear, alpha = renderer.getClearAlpha();
      renderer.getClearColor(this.clear);
      renderer.autoClear = false;
      if (leap) this.stage = 0;
      do {
        if (!this.stage) { back.x = x; back.z = z; }
        this.take(renderer, back, this.stage);
        this.stage = (this.stage + 1) % 3;
      } while (leap && this.stage);
      renderer.autoClear = auto;
      renderer.setClearColor(this.clear, alpha);
      renderer.setRenderTarget(bound);
      if (!this.stage) { this.back = this.front; this.front = back; this.taken = now; this.charted = this.yards.laid; this.hang(back); }
    }
    this.frame = renderer.info.render.frame;
  }

  private take(renderer: THREE.WebGLRenderer, to: Picture, stage: number) {
    const { at, studio, mapAt } = this, half = (this.reach + MARGIN) / at.scale, cx = (to.x - at.x) / at.scale, cz = (to.z - at.z) / at.scale;
    mapAt.value.set(cx, cz, half);
    // the camera looks straight down: x to the right, z up the picture, the highest nearest
    this.camera.projectionMatrix.set(1 / half, 0, 0, -cx / half, 0, 0, 1 / half, -cz / half, 0, -1 / 4000, 0, 0, 0, 0, 0, 1);
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    let count = 0;
    const ball = new THREE.Sphere();
    this.group.parent?.traverseVisible((it) => {
      const mesh = it as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, kind = mesh.isMesh ? surfaceOf(mesh) : null;
      if (!kind) return;
      count++;
      if (stage && (kind === 'water' || kind === 'street' || kind === 'bare')) return;
      if (mesh.geometry.boundingSphere) { ball.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld); if (Math.max(Math.abs(ball.center.x - cx), Math.abs(ball.center.z - cz)) > half + ball.radius) return; }
      const twin = new THREE.Mesh(mesh.geometry, stage === 0 ? this.plain[kind] : stage === 1 ? this.twinOf(mesh.material) : this.plain.shade);
      twin.matrixAutoUpdate = twin.matrixWorldAutoUpdate = false;
      twin.matrixWorld.copy(mesh.matrixWorld);
      twin.frustumCulled = false;
      // (from the land up: from 0 on the engine's order leaves them so)
      twin.renderOrder = kind === 'bare' ? 20 : mesh.renderOrder + 10;
      studio.add(twin);
    });
    this.surfaces = count;
    renderer.setRenderTarget(stage ? to.colour : to.land);
    if (stage === 0) { renderer.setClearColor(0x000000, 0); renderer.clear(true, true, false); }
    // (where there is no land, a colour that would do for one)
    if (stage === 1) { renderer.setClearColor(0x6a7038, 0); renderer.clear(true, false, false); }
    if (count) renderer.render(studio, this.camera);
    studio.clear();
  }

  /** Has the shaders of the pictures from above made, for every kind of ground there is: else they are made in the frame in which the first bed comes into view. */
  compile(renderer: THREE.WebGLRenderer) {
    const { studio } = this, bound = renderer.getRenderTarget(), had = new Set<THREE.Material>();
    this.group.parent?.traverse((it) => {
      const mesh = it as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>, kind = mesh.isMesh ? surfaceOf(mesh) : null;
      if (kind) for (const material of [this.plain[kind], this.plain.shade, this.twinOf(mesh.material)]) if (!had.has(material)) { had.add(material); const twin = new THREE.Mesh(mesh.geometry, material); studio.add(twin); }
    });
    try {
      renderer.setRenderTarget(this.front.colour);
      return renderer.compile(studio, this.camera);
    } finally {
      studio.clear();
      renderer.setRenderTarget(bound);
    }
  }

  get overheadPasses() { return Object.values(this.plain); }

  /** The first overhead colour pass uses this even before the other surfaces arrive. */
  groundColour(ground: THREE.ShaderMaterial) { return this.twinOf(ground); }

  /** The land's own material, seen in plain light. */
  private twinOf(material: THREE.ShaderMaterial) {
    let twin = this.twins.get(material);
    if (!twin) {
      twin = new THREE.ShaderMaterial({
        name: 'Meadow colour', uniforms: { ...material.uniforms, ...PLAIN_LIGHT }, vertexShader: material.vertexShader, fragmentShader: material.fragmentShader, defines: { ...material.defines }, side: THREE.DoubleSide, depthTest: false, depthWrite: false,
        blending: material.blending, blendEquation: material.blendEquation, blendSrc: material.blendSrc, blendDst: material.blendDst, blendSrcAlpha: material.blendSrcAlpha, blendDstAlpha: material.blendDstAlpha,
      });
      twin.defaultAttributeValues = material.defaultAttributeValues;
      if (material.uniforms.uGrain) twin.fragmentShader = plainGround(material.fragmentShader);
      twin.glslVersion = material.glslVersion;
      twin.onBeforeCompile = material.onBeforeCompile;
      const key = material.customProgramCacheKey.bind(material);
      twin.customProgramCacheKey = key;
      this.twins.set(material, twin);
    }
    return twin;
  }

  dispose() {
    for (const { mesh } of this.beds) { mesh.geometry.dispose(); mesh.material.dispose(); }
    for (const { land, colour } of [this.front, this.back]) { land.dispose(); colour.dispose(); }
    for (const material of [...Object.values(this.plain), ...this.twins.values()]) material.dispose();
    this.grounds.clear();
    this.clumps.clear();
  }
}
