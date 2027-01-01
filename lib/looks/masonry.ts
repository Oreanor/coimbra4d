import type * as THREE from 'three';
import type { Level } from './level.ts';
import { finishOf, SURFACES } from './surfaces.ts';

// The masonry of the town's walls: stones of unequal size in courses, their edges worn round, joints with depth that the sun throws the shade of the stones into.
// Which masonry stood where, and off what it was measured: sites/coimbra-timeline/dossiers/walls-masonry.md. Drawn for each point of the picture, in the town's own
// shader (lib/town/paint.ts), with no picture and no corner more. A stone is found by its place alone (metres from the forum, metres over the sea): a wall that did not
// change has the same stones in every year. What is smaller than a point of the picture is not drawn but reckoned into the colour round it, so nothing shimmers far
// off, and there is no line where the relief ends.

export type Masonry = {
  /** a course: how high, m, and how much that varies (0..1) */ course: number; uneven: number;
  /** a stone: how long, m, and how much that varies */ long: number; ragged: number;
  /** the share of places filled with two or three small stones instead of one */ small: number;
  /** half a joint, m; how broad the worn edge of a stone is, m; how deep a joint lies, m */ joint: number; wear: number; deep: number;
  /** how the stones differ in tone; how far their beds are from straight, m; how each face swells and leans; the joint's tone to the stone's */ tones: number; wander: number; swell: number; mortar: number;
};

/** By the name of a paint (lib/town/palette.ts). */
export const MASONRY: Record<string, Masonry> = {
  // The town's wall itself. Long low stones .21-.28 high and .45-.85 long, half of them over .57, on the survey of the gate tower's east side ("B", Arqueologia em Portugal 2023, 4.10, fig. 9), between them the
  // small stones of the wall of about 1950 and of the gate's passage.
  wallRough: { course: 0.265, uneven: 0.55, long: 0.59, ragged: 0.75, small: 0.2, joint: 0.008, wear: 0.03, deep: 0.03, tones: 0.12, wander: 0.022, swell: 0.15, mortar: 0.98 },
  // Its foot: great blocks of some Roman building, .4-.6 high and about a metre long, with smaller stones between them (the same paper's fig. 5; V. Correia, N. Goncalves: "in the lowest courses").
  wallFoot: { course: 0.48, uneven: 0.4, long: 0.98, ragged: 0.55, small: 0.24, joint: 0.011, wear: 0.042, deep: 0.042, tones: 0.11, wander: 0.026, swell: 0.12, mortar: 0.93 },
  // The towers of the 12th and 13th centuries: level courses of squared stone, .18-.39 high and .24-.65 long ("A", fig. 9), pointed with pale lime.
  wallDressed: { course: 0.315, uneven: 0.42, long: 0.47, ragged: 0.72, small: 0.02, joint: 0.005, wear: 0.014, deep: 0.014, tones: 0.075, wander: 0.009, swell: 0.045, mortar: 1.06 },
  // Parapet and teeth: no stone of them is left to be measured; small stones like the wall's: a guess.
  wallCrest: { course: 0.24, uneven: 0.45, long: 0.42, ragged: 0.7, small: 0.12, joint: 0.007, wear: 0.024, deep: 0.022, tones: 0.11, wander: 0.016, swell: 0.1, mortar: 1 },
  // One stone by itself, whose edges the drawing has (lib/town/quoins.ts): only its grain.
  wallQuoin: { course: 0, uneven: 0, long: 0, ragged: 0, small: 0, joint: 0, wear: 0, deep: 0, tones: 0, wander: 0, swell: 0, mortar: 1 },
};
const NAMES = Object.keys(MASONRY);

// ── the bond ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

const fract = (v: number) => v - Math.floor(v);
const one = (p0: number) => { let p = fract(p0 * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); };
const two = (x: number, y: number) => { let a = fract(x * 0.1031), b = fract(y * 0.1031), c = fract(x * 0.1031); const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fract((a + b) * c); };
/** The stone a point of a wall lies in, `s` m along it and `y` m over the sea: [its left, its foot, its right, its head]. As the shader has it (stoneAt), for the tests: they hold it to what was measured. */
export function stoneAt(s: number, y: number, m: Masonry): [number, number, number, number] {
  // (the bound nearest to the point says which side of it the stone is on: no bound strays half a stone)
  const v = y / m.course, bed = (k: number) => k + m.uneven * (one(k + 700) - 0.5), b = Math.round(v), k = v < bed(b) ? b - 1 : b;
  const of = fract(one(k + 700) * 61), w = m.long * (0.75 + 0.5 * of), shift = fract(of * 89) * 31, u = s / w + shift, side = (j: number) => j + m.ragged * (two(j + 900, k + 700) - 0.5);
  const e = Math.round(u), j = u < side(e) ? e - 1 : e;
  const box: [number, number, number, number] = [(side(j) - shift) * w, bed(k) * m.course, (side(j + 1) - shift) * w, bed(k + 1) * m.course], h = fract(two(j + 900, k + 700) * 71);
  if (h < m.small) {
    const at = box[1] + (box[3] - box[1]) * (0.38 + 0.26 * fract(h * 37.7)), up = y >= at; box[up ? 1 : 3] = at;
    const g = fract(h * 53.3 + (up ? 0.37 : 0));
    if (g < 0.6) { const c = box[0] + (box[2] - box[0]) * (0.34 + 0.32 * fract(g * 17.3)); box[s >= c ? 0 : 2] = c; }
  }
  return box;
}

const GLSL = (level: Level) => /* glsl */ `
      uniform vec4 uMasonry[${NAMES.length * 3}];
      flat varying float vMason;
      struct Laid { vec3 n; vec3 tone; float shut; float lit; };
      float oneOf(float p) { p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
      float twoOf(vec2 p) { vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      // the stone a point lies in: left, foot, right, head; id: its own number. a: course, uneven, long, ragged
      vec4 stoneAt(vec2 at, vec4 a, float small, out float id) {
        // (the bound nearest to the point says which side of it the stone is on)
        float v = at.y / a.x, k = floor(v + 0.5), one = oneOf(k + 700.0), bed = k + a.y * (one - 0.5), way = v < bed ? -1.0 : 1.0, two = oneOf(k + way + 700.0), next = k + way + a.y * (two - 0.5), lo = min(bed, next), hi = max(bed, next);
        k += min(way, 0.0);
        float of = fract((way < 0.0 ? two : one) * 61.0), w = a.z * (0.75 + 0.5 * of), shift = fract(of * 89.0) * 31.0, u = at.x / w + shift, j = floor(u + 0.5);
        one = twoOf(vec2(j + 900.0, k + 700.0)); bed = j + a.w * (one - 0.5); way = u < bed ? -1.0 : 1.0; two = twoOf(vec2(j + way + 900.0, k + 700.0)); next = j + way + a.w * (two - 0.5);
        float l = min(bed, next), r = max(bed, next);
        vec4 box = vec4((l - shift) * w, lo * a.x, (r - shift) * w, hi * a.x);
        float h = fract((way < 0.0 ? two : one) * 71.0);
        id = h;
        if (h < small) {
          float mid = mix(box.y, box.w, 0.38 + 0.26 * fract(h * 37.7)), up = step(mid, at.y);
          if (up > 0.5) box.y = mid; else box.w = mid;
          float g = fract(h * 53.3 + 0.37 * up);
          id = g;
          if (g < 0.6) { float c = mix(box.x, box.z, 0.34 + 0.32 * fract(g * 17.3)); if (at.x >= c) { box.x = c; id = fract(g * 31.0); } else box.z = c; }
        }
        return box;
      }
      // how far out the stone stands at a point, 1 its face, 0 the bottom of the joint, and how that rises along the wall and up it, for each metre; wide: a point of the picture, m
      vec3 standing(vec2 at, vec4 box, vec4 b, float id, vec2 wide, vec2 lost, vec2 mean) {
        vec2 q = at - 0.5 * (box.xy + box.zw), a = 0.5 * (box.zw - box.xy) - abs(q), e0 = b.y - 0.5 * wide, e = min(vec2(b.z * mix(0.45, 2.3, id * id)), 0.22 * (box.zw - box.xy)) + wide;
        vec2 t = clamp((a - e0) / e, 0.0, 1.0), p = t * t * (3.0 - 2.0 * t), s = -sign(q) * 6.0 * t * (1.0 - t) / e;
        p = mix(p, mean, lost); s *= 1.0 - lost;
        return vec3(p.x * p.y, s.x * p.y, s.y * p.x);
      }
      // the grain without the corners of its cells (textureLod: with texture() the card would have to go down every branch)
      float soft(vec3 p) { ${level === 'high' ? 'p = p * 32.0 + 0.5; vec3 i = floor(p), f = p - i; p = (i + f * f * (3.0 - 2.0 * f) - 0.5) / 32.0; ' : ''}return textureLod(uGrain, p, 0.0).r; }
      Laid masonry(vec3 n, vec3 plan, vec3 dx, vec3 dy) {
        Laid laid = Laid(n, vec3(1.0), 0.0, 1.0);
        if (abs(plan.y) > 0.9) return laid;
        int kind = (int(vMason + 0.5) - 1) * 3;
        // course, uneven, long, ragged | small, joint, wear, deep | tones, wander, swell, mortar
        vec4 a = uMasonry[kind], b = uMasonry[kind + 1], c = uMasonry[kind + 2];
        // (the sloping top of a foot is one row of stones)
        if (abs(plan.y) > 0.35 && a.x > 0.0) { a.x = 900.0; b.x = 0.0; }
        vec2 along = normalize(vec2(-plan.z, plan.x) + vec2(1e-5, 0.0));
        vec2 at = vec2(dot(vPlan.xz, along), vPlan.y), wide = vec2(length(vec2(dot(dx.xz, along), dot(dy.xz, along))), length(vec2(dx.y, dy.y))) + 1e-4;
        vec3 right = vec3(along.x, 0.0, along.y), up = cross(right, n);
        float point = max(wide.x, wide.y);
        vec2 slope = vec2(0.0);
        float own1 = 0.5;
        if (a.x > 0.0) {
          // (no bed is straight and no edge whole)
          at += c.y * vec2(0.5 * sin(at.y * 7.3), 0.55 * sin(at.x * 2.3 + 1.7 * sin(at.x * 0.9 + at.y * 1.3)));
          ${level === 'low' ? '' : `if (point < 0.03) { vec3 spot = vPlan * vec3(0.21, 0.27, 0.21); at += c.y * 2.2 * (1.0 - smoothstep(0.012, 0.03, point)) * ${level === 'high' ? 'vec2(soft(spot) - 0.5, soft(spot + 0.43) - 0.5)' : '(textureLod(uGrain, spot, 0.0).r - 0.5) * vec2(0.8, -1.0)'}; }`}
          // how much of it is lost between the points of the picture, and what is seen then
          wide *= 1.6;
          vec2 size = a.zx, lost = smoothstep(vec2(0.1), vec2(0.62), wide / size), mean = 1.0 - (2.0 * b.y + b.z) / size;
          lost.x = max(lost.x, lost.y); // (or the upright joints would stay by themselves, a hatching)
          float id, whole = mean.x * mean.y, deep = b.w;
          vec4 box = stoneAt(at, a, b.x, id);
          vec3 stand = standing(at, box, b, fract(id * 91.7), wide, lost, mean);
          float relief = 1.0 - ${level === 'high' ? 'smoothstep(0.35, 1.3, point / deep)' : 'smoothstep(0.15, 0.45, point / deep)'};
          ${level === 'low' ? 'relief = 0.0;' : `if (relief > 0.0) {
            // the eye looks past the edge of a stone into the joint
            vec3 eye = normalize(uCameraPos - vWorld);
            vec2 lean = vec2(dot(eye, right), dot(eye, up)) / max(dot(eye, n), 0.3) * relief;
            ${level === 'high' ? `float down = 0.0;
            for (int i = 0; i < 5; i++) { float more = deep * (1.0 - stand.x) - down; if (abs(more) < 0.0004) break; down += more * 0.6; vec2 q = at - lean * down; box = stoneAt(q, a, b.x, id); stand = standing(q, box, b, fract(id * 91.7), wide, lost, mean); }
            at -= lean * down;` : `// (within its own stone: to ask for the next one costs as much as all the rest)
            at -= lean * deep * (1.0 - stand.x);
            stand = standing(at, box, b, fract(id * 91.7), wide, lost, mean);`}
          }`}
          float in_ = 1.0 - stand.x;
          // the sun over the edge of the next stone: half way out of the joint, is there a stone in its way?
          vec3 sun = vec3(dot(uSun, right), dot(uSun, up), dot(uSun, n));
          float shade = 0.34 * in_;
          ${level === 'low' ? '' : `if (relief > 0.0 && in_ > 0.04 && sun.z > 0.0) {
            ${level === 'high' ? `float down = deep * in_, seen = 0.0, other;
            for (int i = 1; i < 4; i++) { float f = float(i) * 0.25;
              vec2 q = at + sun.xy / max(sun.z, 0.2) * down * f;
              vec4 next = stoneAt(q, a, b.x, other);
              seen = max(seen, smoothstep(0.0, 0.3, in_ * (1.0 - f) - (1.0 - standing(q, next, b, fract(other * 91.7), wide, lost, mean).x)));
            }` : `// (the stone in its way is the one beyond the side of its own that looks to the sun)
            vec2 to = (at - 0.5 * (box.xy + box.zw)) / (box.zw - box.xy), reach = clamp(sign(to) * sun.xy / max(sun.z, 0.2) * 1.6, 0.0, 1.0) * clamp(abs(to) * 7.0 - 2.0, 0.0, 1.0);
            float seen = in_ * min(1.0, reach.x * step(abs(to.y), abs(to.x)) + reach.y);`}
            shade = mix(shade, 0.85 * seen, relief);
          }`}
          laid.lit = 1.0 - shade;
          laid.shut = 0.3 * in_;
          // each stone leans and swells a little by itself, and has a tone of its own
          float still = (1.0 - max(lost.x, lost.y)) * smoothstep(0.0, 0.35, stand.x);
          vec2 half_ = 0.5 * (box.zw - box.xy), q = (at - 0.5 * (box.xy + box.zw)) / half_;
          own1 = fract(id * 23.9);
          float h1 = fract(id * 57.31), h2 = fract(id * 131.7), h3 = fract(id * 317.9);
          slope += deep * stand.yz + still * stand.x * c.z * (vec2(h1, h2) * 0.9 - 0.45 - q * abs(q) * (0.5 + h3));
          float tone = c.x * (h3 * 2.0 - 1.0 - 0.9 * step(0.93, h1)), warm = c.x * (h2 - 0.5);
          vec3 own = 1.0 + still * vec3(tone + warm * 0.5, tone, tone - warm);
          laid.tone *= mix(vec3(c.w), own, stand.x) / mix(c.w, 1.0, whole);
          // (the shade in the joints is part of the wall's colour from afar: the colour given is what the whole of it has)
          laid.tone *= 1.0 / (1.0 - 0.34 * (1.0 - whole));
        }
        ${level === 'low' ? '' : `// the face of the stone itself: pits, and the thin beds that the weather opens in the hill's limestone, in one more than in the next
        float close = 1.0 - ${level === 'high' ? 'smoothstep(0.008, 0.036, point)' : 'smoothstep(0.004, 0.013, point)'};
        if (close > 0.0) {
          mat3 turned = mat3(0.80, 0.36, -0.48, -0.10, 0.86, 0.50, 0.60, -0.36, 0.72); // (out of the way the cells of the grain lie)
          vec3 p = vPlan * turned;
          vec3 spot = p * ${level === 'high' ? '1.45' : '1.9'}, aside = vec3(along.x, 0.0, along.y) * turned * 0.014, over = vec3(0.36, 0.86, -0.36) * 0.014;
          float g = soft(spot), layers = smoothstep(0.6, 0.9, own1), rough = close * (0.25 + 0.75 * own1);
          ${level === 'high' ? `slope += vec2(soft(spot + aside) - g, soft(spot + over) - g) * 0.75 * rough;` : `// (only the way the sun comes from is asked for: the rise across it changes no light)
          vec2 from = vec2(dot(uSun, right), dot(uSun, up)); from = dot(from, from) > 0.01 ? normalize(from) : vec2(0.0, 1.0);
          // (and half of it in a finer grain, whose cells do not lie on those of the first)
          float fine = textureLod(uGrain, p.zxy * 4.7, 0.0).r;
          slope += from * ((soft(spot + aside * from.x + over * from.y) - g) * 0.6 + (fine - 0.5) * 0.22) * rough;
          laid.tone *= 1.0 + (fine - 0.5) * 0.12 * close;`}
          laid.tone *= 1.0 + (g - 0.5) * 0.3 * close;
          if (layers > 0.0) { vec3 q = vPlan * vec3(0.17, 1.27, 0.17) + 0.37; float bed = soft(q); slope.y += (soft(q + vec3(0.0, 0.0154, 0.0)) - bed) * 1.25 * layers * rough; laid.tone *= 1.0 + (bed - 0.5) * 0.2 * layers * close; }
          ${level === 'high' ? `float nearer = 1.0 - smoothstep(0.002, 0.007, point);
          if (nearer > 0.0) { vec3 fine = p * 5.3 + 0.21; float f = soft(fine); slope += vec2(soft(fine + aside * 1.4) - f, soft(fine + over * 1.4) - f) * 0.4 * nearer; laid.tone *= 1.0 + (f - 0.5) * 0.16 * nearer; }` : ''}
        }`}
        laid.n = normalize(n - right * slope.x - up * slope.y);
        return laid;
      }
      `;

/** Text `to` for `from`, that has to be there once; null if it is not. */
const swap = (text: string | null, from: string, to: string) => text && text.split(from).length === 2 ? text.replace(from, () => to) : null;
/** The town's shaders (paint.ts, `painted`) with the masonry in them; null if they are no longer what this was made for. */
export function masoned(vertex: string, fragment: string, level: Level): [string, string] | null {
  let v = swap(vertex, 'uGloss = uPaints[paint + 2].xy;', 'uGloss = uPaints[paint + 2].xy; vMason = uPaints[paint + 2].z;');
  v = swap(v, 'attribute float aPaint;', 'attribute float aPaint;\n      flat varying float vMason;');
  const laid = 'flat varying vec3 vFrom; flat varying float vLaid;'; // where the rows of tiles on a slope begin (lib/town/roofTiles.ts)
  if (level === 'high') {
    v = swap(v, 'attribute float aPaint;', `attribute float aPaint;\n      ${laid}`);
    v = swap(v, 'vMason = uPaints[paint + 2].z;', 'vMason = uPaints[paint + 2].z; vFrom = position; float kept = dot(normal, normal); vLaid = vMason < -3.5 ? floor((1.0 - kept) * 10.0 + 0.5) : kept < 0.74 ? 2.0 : kept < 0.91 ? 1.0 : 0.0;');
  }
  let f = swap(fragment, 'void main() {', `${GLSL(level)}${level === 'high' ? `${laid} uniform float uFirst;\n${SURFACES}` : ''}void main() {`);
  f = swap(f, 'vec3 light = uAmbient * (0.69 + 0.25 * n.y)', `vec3 mdx = dFdx(vPlan), mdy = dFdy(vPlan);
          Laid laid = Laid(n, vec3(1.0), 0.0, 1.0);
          if (vMason > 0.5) { laid = masonry(n, normalize(vPlanN), mdx, mdy); n = laid.n; sunSeen *= laid.lit; }${level === 'high' ? `
          else if (vMason < -0.5) { laid = surfaceRelief(n, mdx, mdy); n = laid.n; sunSeen *= laid.lit; }` : ''}
          vec3 light = uAmbient * (0.69 + 0.25 * n.y)`);
  f = swap(f, 'float open = openness(plan);', 'float open = openness(plan) * (1.0 - laid.shut);');
  f = swap(f, 'vec3 color = sunk(', 'tone *= laid.tone;\n            vec3 color = sunk(');
  return v && f ? [v, f] : null;
}

/** Gives the town's one material its masonry; `list`: its paints, three numbers of four to each of `names` (paint.ts). True if it could. */
export function layStones(material: THREE.ShaderMaterial, list: THREE.Vector4[], names: readonly string[], level: Level = 'medium'): boolean {
  const both = masoned(material.vertexShader, material.fragmentShader, level);
  if (!both) { console.warn('[town] the shader has changed: the walls stay without their stones'); return false; }
  [material.vertexShader, material.fragmentShader] = both;
  // (the engine's picture of ashlar is not laid over them)
  names.forEach((name, i) => { const kind = NAMES.indexOf(name); if (kind >= 0) { list[i * 3 + 1].z = 0; list[i * 3 + 2].z = kind + 1; } });
  if (level === 'high') names.forEach((name, i) => {
    const finish = finishOf(name);
    if (finish) list[i * 3 + 2].z = finish;
    if (finish === -1) list[i * 3 + 1].z = 0; // avoid a second set of tile rows from the atlas
    if (finish <= -4) { // a row of tiles over a joint is of the clay of the slopes beside it
      const tile = names.indexOf('tile') * 3, { z } = list[i * 3 + 2];
      list[i * 3 + 1].copy(list[tile + 1]).z = 0; list[i * 3 + 2].copy(list[tile + 2]).z = z;
    }
  });
  const four = (x: number, y: number, z: number, w: number) => list[0].clone().set(x, y, z, w);
  material.uniforms.uMasonry = { value: Object.values(MASONRY).flatMap((m) => [four(m.course, m.uneven, m.long, m.ragged), four(m.small, m.joint, m.wear, m.deep), four(m.tones, m.wander, m.swell, m.mortar)]) };
  if (level === 'high') {
    // The rows of a slope begin at the first corner of its triangles, and WebGL gives the last one unless it is asked. Where it cannot be, they are counted from the middle of the town.
    const first = material.uniforms.uFirst = { value: 0 };
    let asked: unknown;
    material.onBeforeRender = (renderer) => {
      const gl = renderer.getContext();
      if (gl === asked) return;
      asked = gl;
      // (as flatFromFirstVertex of the engine does, src/world3d/map/facadeMaterial.ts)
      const ext = gl.getExtension('WEBGL_provoking_vertex') as { FIRST_VERTEX_CONVENTION_WEBGL: number; provokingVertexWEBGL(mode: number): void } | null;
      ext?.provokingVertexWEBGL(ext.FIRST_VERTEX_CONVENTION_WEBGL);
      first.value = ext ? 1 : 0;
    };
  }
  return true;
}
