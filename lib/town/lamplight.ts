import * as THREE from 'three';
import type { Lamp, Mount } from './lamps.ts';

export const burner: Record<Mount, number> = { oil: 1, niche: 2, watch: 3, gas: 4, short: 4, post: 4, globe: 5, arm: 5, bell: 5, span: 5, tall: 5, twin: 5, pole: 5, wall: 5, cast: 5, three: 5, drop: 5, mast: 6, tube: 6, plate: 6, five: 5, low: 6 };

// Store just the nearest flame for each 2 m patch. The full 3D distance and
// incidence are evaluated per fragment, including on steep streets.
const step = 2, near = 11, far = 26;
/** A mast throws its light much farther than a lamp on a wall. */
const spread = (l: Lamp) => burner[l.mount] > 5.5 ? far : near;
export function lightMap(lights: Lamp[]) {
  const radius = lights.some(l => spread(l) > near) ? far : near;
  const x = lights.map(l => l.x), z = lights.map(l => l.z);
  const x0 = Math.floor(Math.min(...x) - radius), z0 = Math.floor(Math.min(...z) - radius);
  const width = Math.ceil((Math.max(...x) + radius - x0) / step);
  const height = Math.ceil((Math.max(...z) + radius - z0) / step);
  const data = new Float32Array(width * height * 4);
  for (const l of lights) {
    const radius = spread(l);
    for (let j = Math.floor((l.z - z0 - radius) / step); j < (l.z - z0 + radius) / step; j++) {
      for (let i = Math.floor((l.x - x0 - radius) / step); i < (l.x - x0 + radius) / step; i++) {
        const k = (j * width + i) * 4;
        const px = x0 + (i + 0.5) * step, pz = z0 + (j + 0.5) * step;
        if (data[k+3] && (px - data[k]) ** 2 + (pz - data[k+2]) ** 2 < (px - l.x) ** 2 + (pz - l.z) ** 2) continue;
        data.set([l.x, l.y, l.z, burner[l.mount]], k);
      }
    }
  }
  const map = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  map.needsUpdate = true;
  return { map, bounds: new THREE.Vector4(x0, z0, width * step, height * step) };
}

// At private doors the last lamps go out around midnight. A watch light
// fluctuates more than an oil wick, a gas jet hardly at all, an electric lamp never.
export const flameGLSL = `
  uniform float uLate;
  float burning(vec3 at, float kind) {
    float phase = dot(at.xz, vec2(0.73, 1.23));
    float vary = sin(uTime * 6.7 + phase) + 0.55 * sin(uTime * 11.3 - phase);
    float late = kind < 1.5 ? 1.0 - smoothstep(22.5, 24.7, uLate + 0.55 * sin(phase)) : 1.0;
    float flicker = kind > 4.5 ? 0.0 : kind > 3.5 ? 0.016 : kind > 2.5 ? 0.095 : 0.05;
    return smoothstep(0.04, 0.87, uNight) * late * (1.0 + vary * flicker);
  }`;

export const spillGLSL = `
  uniform sampler2D uLamps;
  uniform vec4 uLampBounds;
  ${flameGLSL}
  vec3 lamplight(vec3 spot, vec3 normal) {
    if (uLampBounds.z == 0.0 || uNight <= 0.0 || uAgeOn > 0.5) return vec3(0.0);
    vec2 uv = (spot.xz - uLampBounds.xy) / uLampBounds.zw;
    if (any(greaterThan(abs(uv - 0.5), vec2(0.5)))) return vec3(0.0);
    vec4 l = texture2D(uLamps, uv);
    if (l.w < 0.5) return vec3(0.0);
    vec3 ray = l.xyz - spot;
    float d = max(length(ray), 0.01);
    float power = l.w > 5.5 ? 62.0 : l.w > 4.5 ? 8.5 : l.w > 3.5 ? 7.0 : l.w > 2.5 ? 3.45 : 1.4;
    float reach = l.w > 5.5 ? 25.0 : l.w > 4.5 ? 10.8 : l.w > 3.5 ? 9.2 : l.w > 2.5 ? 5.3 : 3.8;
    float fade = 1.0 - smoothstep(0.45 * reach, reach, d);
    float incidence = max(0.0, 0.14 + 0.86 * dot(normal, ray / d));
    vec3 amber = l.w > 4.5 ? vec3(1.0, 0.72, 0.42) : l.w > 3.5 ? vec3(1.0, 0.52, 0.19) : vec3(1.0, 0.34, 0.075);
    // Roll off the peak on whitewash, particularly just behind a short arm.
    float flux = power * incidence * fade / (1.35 + d*d);
    if (l.w > 3.5) flux /= 1.0 + 0.63 * flux;
    return amber * burning(l.xyz, l.w) * flux;
  }`;
