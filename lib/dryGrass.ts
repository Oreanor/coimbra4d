import type * as THREE from 'three';

// High summer on the Mondego: the hills go gold, the river's own meadows stay green. The engine's grass is green all over, so
// the shaders of this map's own materials get a line more before they are first compiled; the engine's files stay as they are.

/** how high the river's plain lies in the year a map is of, m over the sea: said before the map's materials are made */
let plain = 8.6;
export const setPlain = (height: number) => { plain = height; };
/** … and for those materials: a value of theirs and not a number in the shader, or every year would have shaders of its own to be made */
export const plainUniform = () => ({ uDryPlain: { value: plain } });
/** where the grass begins to go gold and where it is all gold, m over the plain */
export const DRY = { from: -1, to: 15.5 };
/** dried(colour of grass, how much) */
export const dried = () => /* glsl */ `
uniform float uDryPlain;
vec3 dried(vec3 grass, float k) { return mix(grass, vec3(0.81, 0.71, 0.43) * (0.35 + 0.65 * grass.g / 0.761), k); }
float drySlope(float y) { return smoothstep(uDryPlain + ${DRY.from.toFixed(1)}, uDryPlain + ${DRY.to.toFixed(1)}, y); }
`;

/** What is looked for in the engine's shaders, and what comes after it (tests/engine.test.ts: it is all still there). */
export const LINES = {
  ground: { anchor: 'vec3 albedo = mix(vColor * tint * detail, snow, snowShare);', add: '\n    albedo = dried(albedo, lawn * drySlope(vWorld.y) * clamp(0.56 + 1.5 * pattern.r + 0.25 * pattern.a, 0.12, 0.86));' },
  blades: { anchor: 'if (here.w > 2.5) green = 0.0;', add: '\n    ground = dried(ground, green * drySlope(y) * 0.6);' },
} as const;

/** Puts the line into a shader that has the place for it; true if it had. */
export function withLine(source: string, { anchor, add }: { anchor: string; add: string }) {
  if (!source.includes(anchor)) return null;
  const main = source.lastIndexOf('void main()');
  return (source.slice(0, main) + dried() + source.slice(main)).replace(anchor, () => anchor + add);
}

export function dryGrass(materials: Iterable<THREE.ShaderMaterial>) {
  let done = 0;
  const its = plainUniform();
  for (const material of materials) {
    const ground = withLine(material.fragmentShader ?? '', LINES.ground), blades = withLine(material.vertexShader ?? '', LINES.blades);
    if (ground || blades) Object.assign(material.uniforms, its);
    if (ground) { material.fragmentShader = ground; done++; }
    if (blades) { material.vertexShader = blades; done++; }
  }
  return done;
}

/** The shader materials among what an object holds, also in its lists and maps, one step down. */
export function materialsIn(holder: object) {
  const found = new Set<THREE.ShaderMaterial>(), look = (v: unknown) => { if ((v as THREE.ShaderMaterial | null)?.isShaderMaterial) found.add(v as THREE.ShaderMaterial); };
  for (const v of Object.values(holder)) { look(v); if (Array.isArray(v)) v.forEach(look); else if (v instanceof Map) v.forEach(look); else if (v && Object.getPrototypeOf(v) === Object.prototype) Object.values(v).forEach(look); }
  return found;
}
