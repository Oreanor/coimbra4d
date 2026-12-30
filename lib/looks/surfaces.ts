import type { Grade } from '../../src/world3d/map/postFx.ts';

/** Keep the sun's colour, with less of the engine's global tint. */
export function naturalGrade(g: Grade): Grade {
  return { ...g, saturate: 0.94 + (g.saturate - 1.2) * 0.24, contrast: 1 + (g.contrast - 1) * 0.6,
    sepia: g.sepia * 0.35, hue: g.hue * 0.4 };
}

// Negative vMason values leave the measured, positive masonry indices intact.
export function finishOf(name: string) {
  if (/^tile(Old|Pale)?$/.test(name)) return -1;
  if (name === 'tileLimed') return -1.25;
  if (/^(stone(Old|Dark)?|rough|base|foot|dressed(Pale)?|jamb)$/.test(name)) return -2;
  if (/^(lime[A-Z]\w*|white|plaster(Dark)?|render|wall|ochre|pink|red|yellow|blue|green|orange|rose)$/.test(name)) return -3;
  return 0;
}

export const SURFACES = /* glsl */ `
  // Match the eleven rounded caps and seven overlapping courses in uMatB.g.
  // Work in metres so the profile and the atlas move together under parallax.
  vec2 clayCell(vec2 p) {
    vec2 grid = p * vec2(11.0, 7.0) / 3.4;
    grid.x -= 0.06;
    grid.y -= 0.055 + 0.042 * cos(grid.x * 6.2831853);
    return grid;
  }
  float clayHeight(vec2 p) {
    vec2 grid = clayCell(p);
    float row = fract(grid.y);
    float cap = sqrt(max(0.0, 1.0 - pow(abs(fract(grid.x) * 2.0 - 1.0), 2.0)));
    return 0.038 * (cap - 0.65) + 0.022 * (row - smoothstep(0.955, 1.0, row));
  }
  // Lines of lime mortar down a roof, one cover tile wide, every fifth (a photograph of 1863). Averaged where a line is finer than a pixel.
  float limeLine(vec2 p, float span) {
    float across = clayCell(p).x / 5.0;
    float soften = max(0.03, span * 11.0 / 3.4 / 5.0);
    float from = abs(fract(across) - 0.5);
    float line = 1.0 - smoothstep(0.10 - soften * 0.5, 0.10 + soften * 0.5, from);
    float worn = 0.62 + 0.38 * soft(vec3(p * vec2(2.1, 1.3), 3.7));
    return mix(line, 0.2, smoothstep(0.5, 1.2, soften)) * worn;
  }
  Laid surfaceRelief(vec3 n, vec3 dx, vec3 dy) {
    Laid face = Laid(n, vec3(1.0), 0.0, 1.0);
    float span = max(length(dx), length(dy));
    if (span >= 0.085 && vMason < -1.5) return face;
    vec3 side = length(n.xz) > 0.001 ? normalize(vec3(-n.z, 0.0, n.x)) : vec3(1.0, 0.0, 0.0);
    vec3 down = cross(n, side);
    if (vMason > -1.5) {
      if (n.y <= 0.05) return face;
      float fade = 1.0 - smoothstep(0.018, 0.085, span);
      vec2 p = vec2(dot(vPlan, side), dot(vPlan, down));
      vec2 gx = vec2(dot(dx, side), dot(dx, down)) / 3.4;
      vec2 gy = vec2(dot(dy, side), dot(dy, down)) / 3.4;
      // Intersect the eye ray with the rounded cover tiles. Limit travel at grazing angles.
      if (span < 0.025) {
        vec3 eye = normalize(uCameraPos - vWorld);
        vec2 ray = vec2(dot(eye, side), dot(eye, down)) / max(0.38, dot(eye, n));
        float top = 0.035, bottom = -0.035;
        for (int i = 1; i <= 10; ++i) {
          float z = 0.035 - float(i) * 0.007;
          if (z <= clayHeight(p + ray * z)) { bottom = z; break; }
          top = z;
        }
        for (int i = 0; i < 4; ++i) {
          float z = 0.5 * (top + bottom);
          if (z <= clayHeight(p + ray * z)) bottom = z; else top = z;
        }
        p += ray * (0.5 * (top + bottom) * (1.0 - smoothstep(0.008, 0.025, span)));
      }
      // Explicit derivatives keep the mip level stable across the edge of a tile.
      if (uAtlasOn > 0.5) {
        float clay = textureGrad(uMatB, p / 3.4, gx, gy).g;
        face.tone *= mix(1.0, 2.0 * clay, 0.80);
      }
      if (vMason < -1.1) face.tone *= mix(vec3(0.93, 0.89, 0.87), vec3(1.30, 1.58, 1.72), limeLine(p, span));
      if (fade <= 0.0) return face;
      vec2 cell = clayCell(p);
      float row = fract(cell.y);
      float edge = 1.0 - smoothstep(0.006, 0.038, span);
      float delta = max(0.005, span * 0.55);
      vec2 d = vec2(delta, 0.0);
      vec2 slope = vec2(clayHeight(p + d) - clayHeight(p - d),
                        clayHeight(p + d.yx) - clayHeight(p - d.yx)) / (2.0 * delta);
      face.n = normalize(n - fade * (side * slope.x + down * slope.y));
      float fired = twoOf(floor(cell)) - 0.5;
      face.tone *= 1.0 + fade * (vec3(0.12, 0.19, 0.22) * fired + 0.045);
      face.shut = fade * (0.045 * (1.0 + cos(cell.x * 6.2831853)) + 0.35 * edge * (1.0 - smoothstep(0.0, 0.09, row)));
      vec2 sun = vec2(dot(uSun, side), dot(uSun, down));
      float h = clayHeight(p);
      for (int i = 1; i <= 3; ++i) {
        float d = float(i) * 0.032;
        float above = clayHeight(p + sun * d) - h - d * dot(n, uSun);
        face.lit = min(face.lit, 1.0 - fade * smoothstep(0.001, 0.012, above));
      }
    } else if (abs(n.y) < 0.6 && span < 0.035) {
      // Low, broad trowel marks and finer aggregate, fixed to the building.
      float stone = step(-2.5, vMason);
      vec2 slope = vec2(0.0);
      // Rotate each band away from the volume's cubic grid. One grain cell is 1/32.
      mat3 turn = mat3(0.80, 0.36, -0.48, -0.10, 0.86, 0.50, 0.60, -0.36, 0.72);
      vec3 pos = vPlan, across = side, vertical = down;
      for (int i = 0; i < 3; ++i) {
        float freq = i == 0 ? 0.42 : (i == 1 ? 2.4 : 7.8);
        float weight = 1.0 - smoothstep(0.004, 0.014, span * freq);
        if (weight <= 0.0) break;
        pos = turn * pos;
        across = turn * across;
        vertical = turn * vertical;
        vec3 p = pos * freq, a = across * 0.012, b = vertical * 0.012;
        vec2 plus = vec2(soft(p + a), soft(p + b));
        vec2 minus = vec2(soft(p - a), soft(p - b));
        float g = soft(p);
        slope += weight * (plus - minus) * (i == 0 ? 0.27 : (i == 1 ? 0.53 : 0.42));
        // Recesses see less sky. Keep the pigment independent of the sun direction.
        float hollow = max(0.0, dot(plus + minus, vec2(0.25)) - g);
        face.shut += hollow * weight * (i == 0 ? 0.25 : 0.65);
        face.tone += (g - 0.5) * weight * mix(0.09, 0.15, stone);
      }
      face.n = normalize(n - mix(0.94, 1.15, stone) * (side * slope.x + down * slope.y));
    }
    return face;
  }
`;
