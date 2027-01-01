import * as THREE from 'three';
import type { Level } from '../looks/level.ts';
import { layStones } from '../looks/masonry.ts';
import { matterOf, noShut } from '../../src/world3d/landmarks/surface.ts';
import { simpleLit, type SimpleLitUniforms } from '../../src/world3d/map/simpleLit.ts';
import { MIDDLE, REACH, UNDATED } from './ages.ts';
import { AS, CANDLE, MIRRORS, PALETTE, SHEEN, TILE } from './palette.ts';
import { spillGLSL } from './lamplight.ts';
import { PAINTS } from './plots.ts';
import { LEVELS, TRUST_COLOURS } from './trust.ts';

// One material for the whole town, with all its colours in it: which of them a triangle has, its corners say (squares.ts). With a material to each colour a square
// was some twenty-five meshes, the town in view two and a half thousand, and each had to be looked at, sorted and called for in every frame, and again for the shadows:
// that took the page longer than all else. The engine's shader stays as it is; only the four values that were the same for a whole mesh are now the same for a triangle.

/** What a material of simpleLit is told of its colour, and as what: it all has to be there under these names (tests/townWorker.test.ts). */
export const TOLD = { uColor: 'vec3', uTurf: 'float', uMatter: 'vec4', uGloss: 'vec2' } as const;

/** The shaders of simpleLit with the paint read off the corners; null if the engine's have changed past knowing. */
export function painted(vertex: string, fragment: string): [string, string] | null {
  const main = vertex.indexOf('void main() {');
  if (main < 0 || !fragment.includes('float fog =')) return null;
  let given = '';
  for (const [name, type] of Object.entries(TOLD)) {
    const told = new RegExp(`uniform\\s+${type}\\s+${name}\\s*;`, 'g');
    if (fragment.match(told)?.length !== 1 || new RegExp(`\\b${name}\\b`).test(vertex)) return null;
    fragment = fragment.replace(told, `flat varying ${type} ${name};`);
    given += `flat varying ${type} ${name};\n`;
  }
  // the colours of the houses' ages (ages.ts): looked up a little way inside the wall, for the wall itself is on the line between two houses
  const own = fragment.indexOf('void main() {');
  if (own < 0 || /\buColor\b/.test(fragment.slice(0, own).replace(/flat varying vec3 uColor;/, ''))) return null;
  // Illuminate the surface before applying masonry and window reflections.
  fragment = fragment.replace('float open = openness(plan);', 'light += lamplight(vPlan, n);\n            float open = openness(plan);');
  // Candlelight uses the last unused component of each paint, behind the bars.
  const fire = `
        if (vFire > 0.0 && uNight > 0.0 && uAgeOn < 0.5) {
          float phase = dot(vPlan.xz, vec2(0.73, 1.23)) + vPlan.y * 0.91;
          float flicker = 1.0 + 0.056 * sin(uTime * 6.3 + phase) + 0.037 * sin(uTime * 10.1 - phase);
          float pool = 0.5 + 0.5 * sin(phase * 2.1) * cos(vPlan.y * 2.5);
          // Same room, same hour: the pane and the stone beside it light and go out together.
          // Cheap hash only; the hour is already in uLate, so the town is not rebuilt.
          vec3 room = floor(vPlan * vec3(0.5, 0.35, 0.5) + vec3(0.17, 0.09, 0.23));
          vec3 n = fract(room * 0.1031);
          n += dot(n, n.yzx + 33.33);
          float seed = fract((n.x + n.y) * n.z);
          float kindle = mix(19.85, 19.7, uModern) + mix(1.7, 1.55, uModern) * fract(seed * 7.31);
          float stay = step(mix(0.962, 0.978, uModern), fract(seed * 13.7));
          float bed = mix(21.65 + 1.95 * seed, 25.05 + 2.35 * seed, uModern);
          float awake = smoothstep(kindle, kindle + 0.2, uLate) * max(stay, 1.0 - smoothstep(bed, bed + 0.24, uLate));
          float lighted = smoothstep(0.04, 0.87, uNight) * vFire * mix(flicker, 1.0 + (flicker - 1.0) * 0.25, uModern) * awake;
          color += vec3(1.0, 0.25 + 0.15 * pool, 0.055) * (0.36 + 1.2 * pool * pool) * lighted;
        }
        // Keep the relief and shadows, but make the three hues legible
        // even on dark tile roofs, behind glass and at night.
        if (uTrustOn && vTrust > 0.5) {
          float lightness = dot(color, vec3(0.3, 0.59, 0.11));
          vec3 tint = uTrustTints[int(vTrust) - 1];
          float shade = 0.14 + 1.05 * pow(clamp(lightness, 0.0, 1.0), 0.7);
          color = mix(color, tint * (shade + 0.12 * uNight), 0.91);
        }
        float fog =`;
  fragment = `${fragment.slice(0, own)}
      uniform float uTime;
      uniform float uModern;
      flat varying float vFire;
      flat varying float vTrust;
      uniform bool uTrustOn;
      uniform vec3 uTrustTints[${LEVELS.length}];
      uniform float uAgeOn;
      ${spillGLSL}
      uniform sampler2D uAges;
      uniform vec4 uAgeTints[${UNDATED + 1}];
      varying vec2 vAgeAt;
      vec3 townColour() {
        if (uAgeOn < 0.5) return uColor;
        int epoch = int(texture2D(uAges, vAgeAt).r * 255.0 + 0.5);
        if (epoch == 0) return uColor;
        float light = dot(uColor, vec3(0.3, 0.59, 0.11));
        if (uAgeTints[epoch].a < 0.5) return vec3(0.16 + 0.42 * smoothstep(0.02, 0.6, light));
        // (the picture's own grading makes colours stronger: a third of it is taken out before, and they come out as the panel shows them)
        vec3 tint = uAgeTints[epoch].rgb;
        tint = mix(vec3(dot(tint, vec3(0.3, 0.59, 0.11))), tint, 0.62) + 0.035;
        return tint * (0.3 + 0.8 * smoothstep(0.02, 0.5, light));
      }
      ${fragment.slice(own).replace(/\buColor\b/g, 'ownColour').replace('void main() {', 'void main() { vec3 ownColour = townColour();').replace('float fog =', fire)}`;
  const start = main + 'void main() {'.length;
  // (what the engine may give a corner besides, the town's have not: the card would read there whatever it was last told for some other shader)
  const head = vertex.slice(0, main).replace(/attribute\s+(float|vec[234])\s+(\w+)\s*;/g, 'const $1 $2 = $1(0.0);');
  return [`${head}
      attribute float aPaint;
      attribute float aTrust;
      flat varying float vTrust;
      flat varying float vFire;
      uniform highp sampler2D uPaints;
      #define PAINT(k) texelFetch(uPaints, ivec2(k, paint), 0)
      ${given}
      varying vec2 vAgeAt;
      void main() {
        vTrust = aTrust;
        vAgeAt = (position.xz - normal.xz * 0.7 - vec2(${MIDDLE.map((v) => v.toFixed(1)).join(', ')})) / ${(2 * REACH).toFixed(1)} + 0.5;
        #ifndef SHADOW_PASS // the shadows take this shader too (sunShadow.ts), and no colours
        int paint = int(mod(aPaint + 256.0, 256.0) + 0.5);
        vFire = PAINT(2).w;
        uColor = PAINT(0).rgb; uTurf = PAINT(0).a; uMatter = PAINT(1); uGloss = PAINT(2).xy;
        #endif
${vertex.slice(start)}`, fragment];
}

const colourOf = (name: string) => PALETTE[name] ?? '#ff00ff';
const madeOf = (name: string) => { const m = matterOf(AS[name] ?? name, colourOf(name)); return TILE[name] ? { ...m, tile: TILE[name] } : m; };
/** The town's material, or, where the engine's shader does not have it, one to each paint. */
export function paintBox(uniforms: SimpleLitUniforms, level: Level = 'medium'): THREE.ShaderMaterial | THREE.ShaderMaterial[] {
  const shut = noShut(), of = (name: string) => simpleLit(colourOf(name), uniforms, { matter: { of: madeOf(name), shut } }), one = of('stone'), both = painted(one.vertexShader, one.fragmentShader);
  if (!both) { console.warn('[town] the shader of simpleLit has changed: a mesh to each colour again'); return PAINTS.map(of); }
  [one.vertexShader, one.fragmentShader] = both;
  const list: THREE.Vector4[] = [];
  for (const name of PAINTS) { const { r, g, b } = new THREE.Color(colourOf(name)), m = madeOf(name); list.push(new THREE.Vector4(r, g, b, m.turf ?? 0), new THREE.Vector4(m.m, m.tile, m.strength, m.weather), new THREE.Vector4(SHEEN[name] ?? m.glass * (MIRRORS[name] ?? 1), m.metal, 0, CANDLE[name] ?? 0)); }
  layStones(one, list, PAINTS, level);
  // in a texture, a row to a paint: as plain uniforms they were 732 vectors, and a card need have 256 for the corners. (Not in a uniform block:
  // the towns of two years share the program, and three.js leaves it with the block of the first, which goes when that town does.)
  const box = new THREE.DataTexture(new Float32Array(list.flatMap((v) => v.toArray())), 3, PAINTS.length, THREE.RGBAFormat, THREE.FloatType);
  box.name = 'town paints'; box.needsUpdate = true;
  one.uniforms.uPaints = { value: box };
  one.uniforms.uTrustOn = { value: false };
  one.uniforms.uTrustTints = { value: LEVELS.map(level => new THREE.Color(TRUST_COLOURS[level])) };
  one.uniforms.uAgeOn = { value: 0 };
  one.uniforms.uLamps = { value: null };
  one.uniforms.uLampBounds = { value: new THREE.Vector4() };
  one.uniforms.uLate = { value: 0 };
  one.uniforms.uModern = { value: 0 };
  one.uniforms.uAges = { value: null };
  one.uniforms.uAgeTints = { value: Array.from({ length: UNDATED + 1 }, () => new THREE.Vector4(0, 0, 0, 0)) };
  return one;
}
