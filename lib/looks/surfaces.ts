import type { Grade } from '../../src/world3d/map/postFx.ts';

/** Keep the sun's colour, with less of the engine's global tint. */
export function naturalGrade(g: Grade): Grade {
  return { ...g, saturate: 0.94 + (g.saturate - 1.2) * 0.24, contrast: 1 + (g.contrast - 1) * 0.6,
    sepia: g.sepia * 0.35, hue: g.hue * 0.4 };
}

// Negative vMason values leave the measured, positive masonry indices intact.
export function finishOf(name: string) {
  if (/^tile(Old|Pale|Sheen)?$/.test(name)) return -1;
  if (name === 'tileLimed') return -1.25;
  const row = /^cap[A-Z][A-Za-z]*(\d+)$/.exec(name); // -4 to -9: the way a row of tiles runs on the plan (roofCaps.ts)
  if (row) return -4 - Number(row[1]);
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
  // The look of a clay tile at p, m across and down the slope: the same for a slope and for a row over a joint.
  void clayFace(inout Laid face, vec3 n, vec3 side, vec3 down, vec2 p, vec2 gx, vec2 gy, float span, bool beside) {
    float fade = 1.0 - smoothstep(0.018, 0.085, span);
    vec2 cell = clayCell(p), worn = p;
    float fired = twoOf(floor(cell)) - 0.5;
    if (beside && vLaid * uFirst > 0.5) {
      // A slope can be of several pieces, each with a beginning of its own: a tile has its looks by its place in the town.
      vec2 middle = (floor(cell) + vec2(0.5, vLaid > 1.5 ? 0.0 : 0.5)) * 3.4 / vec2(11.0, 7.0);
      vec3 spot = floor((vFrom + side * middle.x + down * middle.y) * 8.0 + 0.5);
      fired = twoOf(spot.xz + spot.y * 3.0);
      worn += floor(vec2(fired, twoOf(spot.zx + 31.0)) * vec2(11.0, 7.0)) * 3.4 / vec2(11.0, 7.0);
      fired -= 0.5;
    }
    // Explicit derivatives keep the mip level stable across the edge of a tile.
    if (uAtlasOn > 0.5) {
      float clay = textureGrad(uMatB, worn / 3.4, gx, gy).g;
      face.tone *= mix(1.0, 2.0 * clay, 0.80);
    }
    if (vMason > -3.5 && vMason < -1.1) face.tone *= mix(vec3(0.93, 0.89, 0.87), vec3(1.30, 1.58, 1.72), limeLine(p, span));
    if (fade <= 0.0) return;
    float row = fract(cell.y);
    float edge = 1.0 - smoothstep(0.006, 0.038, span);
    float delta = max(0.005, span * 0.55);
    vec2 d = vec2(delta, 0.0);
    vec2 slope = vec2(clayHeight(p + d) - clayHeight(p - d),
                      clayHeight(p + d.yx) - clayHeight(p - d.yx)) / (2.0 * delta);
    face.n = normalize(n - fade * (side * slope.x + down * slope.y));
    face.tone *= 1.0 + fade * (vec3(0.12, 0.19, 0.22) * fired + 0.045);
    face.shut = fade * (0.045 * (1.0 + cos(cell.x * 6.2831853)) + 0.35 * edge * (1.0 - smoothstep(0.0, 0.09, row)));
    if (!beside) return;
    vec2 sun = vec2(dot(uSun, side), dot(uSun, down));
    float h = clayHeight(p);
    for (int i = 1; i <= 3; ++i) {
      float d = float(i) * 0.032;
      float above = clayHeight(p + sun * d) - h - d * dot(n, uSun);
      face.lit = min(face.lit, 1.0 - fade * smoothstep(0.001, 0.012, above));
    }
  }
  // A row over a ridge, a hip or an edge: one column of the very tiles of the slopes, bent over the joint.
  // Its normals turn across it and not along it, so the way it runs is where they do not change. That is good to a
  // hundredth, too little to count tiles from the middle of the town: those are counted along the direction in its paint,
  // and the measured one only sets the joints square to the row.
  Laid capRow(vec3 n, vec3 dx, vec3 dy) {
    Laid face = Laid(n, vec3(1.0), 0.0, 1.0);
    vec3 nx = dFdx(n), ny = dFdy(n), most = dot(nx, nx) > dot(ny, ny) ? nx : ny;
    vec3 down = dx * dot(ny, most) - dy * dot(nx, most);
    if (dot(most, most) < 1e-12 || dot(down, down) < 1e-24) return face; // the end of a row
    down = normalize(down);
    float way = floor(-vMason - 3.5) * 0.52359878;
    vec3 along = vec3(cos(way), 0.0, sin(way));
    bool level = abs(down.y) < 0.07;
    if (level ? dot(down, along) < 0.0 : down.y > 0.0) down = -down;
    if (!level) along = vec3(along.xz * (dot(along, down) < 0.0 ? -0.93 : 0.93), -0.367).xzy; // the usual pitch, 0.4
    vec3 side = normalize(vec3(-down.z, 0.0, down.x)), up = cross(side, down);
    float s = clamp(dot(n, side) / 0.9, -0.999, 0.999);
    float far = dot(vPlan, along) - 0.155 * s * dot(side, along) - 0.085 * sqrt(1.0 - s * s) * dot(up, along);
    vec2 p = vec2((floor(way * 7.0) + 0.56 + 0.5 * s) * 3.4 / 11.0, far); // the middle of a tile under the crown
    float span = max(length(dx), length(dy));
    clayFace(face, up, side, down, p, dFdx(p) / 3.4, dFdy(p) / 3.4, span, false);
    if (span >= 0.085) face.n = n;
    else face.n = normalize(mix(face.n, n, smoothstep(0.018, 0.085, span)));
    return face;
  }
  Laid surfaceRelief(vec3 n, vec3 dx, vec3 dy) {
    if (vMason < -3.5) return capRow(n, dx, dy);
    Laid face = Laid(n, vec3(1.0), 0.0, 1.0);
    float span = max(length(dx), length(dy));
    if (span >= 0.085 && vMason < -1.5) return face;
    vec3 side = length(n.xz) > 0.001 ? normalize(vec3(-n.z, 0.0, n.x)) : vec3(1.0, 0.0, 0.0);
    vec3 down = cross(n, side);
    if (vMason > -1.5) {
      if (n.y <= 0.05) return face;
      // A slope laid by roofTiles.ts has its rows counted from its top: a tile begins at vFrom, or is halfway there.
      bool laid = vLaid * uFirst > 0.5;
      vec3 from = laid ? vPlan - vFrom : vPlan;
      vec2 p = vec2(dot(from, side), dot(from, down));
      if (laid) p += vec2(0.06, vLaid > 1.5 ? 0.555 : 0.055) * 3.4 / vec2(11.0, 7.0);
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
      clayFace(face, n, side, down, p, gx, gy, span, true);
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
