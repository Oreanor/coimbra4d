import * as THREE from 'three';
import type { Level } from '../looks/level.ts';
import { layStones } from '../looks/masonry.ts';
import { matterOf, noShut } from '../../src/world3d/landmarks/surface.ts';
import { simpleLit, type SimpleLitUniforms } from '../../src/world3d/map/simpleLit.ts';
import { MIDDLE, REACH, UNDATED } from './ages.ts';
import { AS, CANDLE, MIRRORS, PALETTE, TILE } from './palette.ts';
import { spillGLSL } from './lamplight.ts';
import { PAINTS } from './squares.ts';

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
          float lighted = smoothstep(0.04, 0.87, uNight) * vFire * flicker;
          color += vec3(1.0, 0.25 + 0.15 * pool, 0.055) * (0.36 + 1.2 * pool * pool) * lighted;
        }
        float fog =`;
  fragment = `${fragment.slice(0, own)}
      uniform float uTime;
      flat varying float vFire;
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
      flat varying float vFire;
      uniform vec4 uPaints[${PAINTS.length * 3}];
      ${given}
      varying vec2 vAgeAt;
      void main() {
        vAgeAt = (position.xz - normal.xz * 0.7 - vec2(${MIDDLE.map((v) => v.toFixed(1)).join(', ')})) / ${(2 * REACH).toFixed(1)} + 0.5;
        int paint = int(aPaint * 127.0 + 0.5) * 3;
        vFire = uPaints[paint + 2].w;
        uColor = uPaints[paint].rgb; uTurf = uPaints[paint].a; uMatter = uPaints[paint + 1]; uGloss = uPaints[paint + 2].xy;${vertex.slice(start)}`, fragment];
}

const colourOf = (name: string) => PALETTE[name] ?? '#ff00ff';
const madeOf = (name: string) => { const m = matterOf(AS[name] ?? name, colourOf(name)); return TILE[name] ? { ...m, tile: TILE[name] } : m; };
/** The town's material, or, where the engine's shader does not have it, one to each paint. */
export function paintBox(uniforms: SimpleLitUniforms, level: Level = 'medium'): THREE.ShaderMaterial | THREE.ShaderMaterial[] {
  const shut = noShut(), of = (name: string) => simpleLit(colourOf(name), uniforms, { matter: { of: madeOf(name), shut } }), one = of('stone'), both = painted(one.vertexShader, one.fragmentShader);
  if (!both) { console.warn('[town] the shader of simpleLit has changed: a mesh to each colour again'); return PAINTS.map(of); }
  [one.vertexShader, one.fragmentShader] = both;
  const list: THREE.Vector4[] = [];
  for (const name of PAINTS) { const { r, g, b } = new THREE.Color(colourOf(name)), m = madeOf(name); list.push(new THREE.Vector4(r, g, b, m.turf ?? 0), new THREE.Vector4(m.m, m.tile, m.strength, m.weather), new THREE.Vector4(m.glass * (MIRRORS[name] ?? 1), m.metal, 0, CANDLE[name] ?? 0)); }
  layStones(one, list, PAINTS, level);
  one.uniforms.uPaints = { value: list };
  one.uniforms.uAgeOn = { value: 0 };
  one.uniforms.uLamps = { value: null };
  one.uniforms.uLampBounds = { value: new THREE.Vector4() };
  one.uniforms.uLate = { value: 0 };
  one.uniforms.uAges = { value: null };
  one.uniforms.uAgeTints = { value: Array.from({ length: UNDATED + 1 }, () => new THREE.Vector4(0, 0, 0, 0)) };
  return one;
}
