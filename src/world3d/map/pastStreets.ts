/**
 * The paving of an old year (landmarks/past.ts OldTown.streets), laid over the carriageway, the pavement and
 * whatever is painted on them alike: large worn flags, or cobbles. Part of the road material, its PAST program.
 */
export const PAST_STREET = /* glsl */ `
  uniform float uPastStreet;
  float pastHash(vec2 p) { return fract(sin(dot(mod(p, 211.0), vec2(12.9898, 78.233))) * 43758.5453); }
  vec3 pastStreet(vec3 at3, float dist) {
    bool cobbles = uPastStreet > 1.5;
    vec4 broad = surfacePattern(at3);
    vec2 stone = cobbles ? vec2(0.24, 0.18) : vec2(1.15, 0.74);
    vec2 at = anchored(at3.xz);
    at += (cobbles ? 0.02 : 0.06) * sin(at.yx * (cobbles ? 5.3 : 1.3));
    float px = max(max(fwidth(at.x), fwidth(at.y)), 0.0005);
    float row = floor(at.y / stone.y), wide = stone.x * (0.8 + 0.45 * pastHash(vec2(row, 3.0)));
    float along = at.x / wide + pastHash(vec2(row, 17.0)) * 7.0, one = floor(along);
    vec2 edge = vec2(min(fract(along), 1.0 - fract(along)) * wide, min(fract(at.y / stone.y), 1.0 - fract(at.y / stone.y)) * stone.y);
    // the corners of a worn stone are round
    vec2 inner = max(vec2(stone.y * 0.22) - edge, 0.0);
    float rim = min(min(edge.x, edge.y), stone.y * 0.22 - length(inner));
    float gap = 1.0 - smoothstep(0.004, 0.016 + px, rim);
    float close = 1.0 - smoothstep(0.2, 0.75, px / stone.y);
    float tone = pastHash(vec2(row, one)) - 0.5;
    vec3 color = cobbles ? vec3(0.70, 0.665, 0.60) : vec3(0.765, 0.71, 0.61);
    vec3 dust = cobbles ? vec3(0.655, 0.605, 0.515) : vec3(0.74, 0.67, 0.55);
    color *= 1.0 + close * 0.2 * tone;
    color = mix(color, color * vec3(0.74, 0.70, 0.64), close * gap * 0.8);
    // trodden earth lies over the stones in patches
    color = mix(color, dust, smoothstep(0.02, 0.32, broad.r + 0.6 * broad.a) * 0.75);
    return color * (1.0 + 0.12 * broad.r);
  }
`;
