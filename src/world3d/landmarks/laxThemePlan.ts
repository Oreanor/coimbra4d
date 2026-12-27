import type { Landmark, LandmarkSolid } from './registry.ts';

// The Theme Building of Los Angeles airport, metres: the two arches stand along x and z, so the four
// feet are the points of the tiles' outline (scripts/landmark-plan.mjs). Round the middle go the
// pierced screen on the ground, the shaft and the saucer.
export const THEME = {
  /** the arches: from the middle to a foot, the crown's top */
  foot: 52, crown: 41,
  /** the lower arms: from the legs in under the saucer [from the middle, middle height] */
  arm: [[46.8, 5.6], [43, 9.7], [38, 12.7], [31, 15.4], [23, 17.1], [14, 17.9], [4.5, 18]],
  /** the screen on the ground, its gates (radians) and their half width in metres */
  screen: { r: 25.2, top: 4.4, thick: 0.6, gates: [0.25, 0.75, 1.25, 1.75].map((k) => k * Math.PI), gate: 2.6 },
  /** the low rooms round the shaft, and the shaft */
  rooms: { r: 13.5, top: 4.1 }, shaft: 5.2,
  /** the saucer: rim, underside at the shaft, floor and roof; the deck's railing and the lift head */
  saucer: { r: 22.8, low: 18.2, rim: 22, roof: 26 }, deck: 14, head: 33.4,
} as const;

type P2 = [number, number];
/** An arch's height (its middle line) `r` metres from the crown's foot point. */
export const themeArch = (r: number) => THEME.crown - 0.85 - (THEME.crown + 1.6) * (r / THEME.foot) ** 2;
/** How broad and how deep an arch is there. */
export const themeArchSize = (r: number): P2 => { const t = Math.min(1, Math.abs(r) / 38), u = Math.max(0, (Math.abs(r) - 38) / 14); return [1.9 + 1.5 * t - 0.6 * u, 1.7 + 1.5 * t - 0.4 * u]; };

const circle = (r: number, n: number): P2[] => Array.from({ length: n }, (_, k) => [Math.cos(k / n * Math.PI * 2) * r, Math.sin(k / n * Math.PI * 2) * r]);
/** The screen's runs between its gates: from, to (radians). */
export const themeRuns = (): P2[] => {
  const { gates, gate, r } = THEME.screen, w = gate / r;
  return gates.map((g, i) => [g + w, (gates[i + 1] ?? gates[0] + Math.PI * 2) - w]);
};

export function themeSolids(): LandmarkSolid[] {
  const T = THEME, out: LandmarkSolid[] = [];
  const S = T.screen;
  for (const [a, b] of themeRuns()) {
    const n = 8, arc = (r: number) => Array.from({ length: n + 1 }, (_, i): P2 => { const t = a + (b - a) * i / n; return [Math.cos(t) * r, Math.sin(t) * r]; });
    for (let i = 0; i < n; i++) { const o = arc(S.r), p = arc(S.r - S.thick); out.push({ rings: [[o[i], o[i + 1], p[i + 1], p[i]]], base: 0, top: S.top }); }
  }
  out.push({ rings: [circle(T.rooms.r, 20)], base: 0, top: T.rooms.top });
  out.push({ rings: [circle(T.shaft, 12)], base: 0, top: T.head });
  out.push({ rings: [circle(13, 16)], base: T.saucer.low - 0.6, top: T.saucer.roof });
  out.push({ rings: [circle(T.saucer.r, 24)], base: 20.4, top: T.saucer.roof });
  // the arches and the arms in pieces; a service road runs under the western leg, 44.6 m out, so
  // the legs are solid to the ground only from where they come lower than a van
  const piece = (turn: number, r0: number, r1: number, w: number, base: number, top: number) => {
    const at = (r: number, s: number): P2 => { const c = Math.round(Math.cos(turn)), d = Math.round(Math.sin(turn)); return [c * r - d * s, d * r + c * s]; };
    out.push({ rings: [[at(r0, -w), at(r1, -w), at(r1, w), at(r0, w)]], base, top });
  };
  for (let k = 0; k < 4; k++) {
    const turn = k * Math.PI / 2, rs = [0, 9, 18, 26, 33, 39, 42.5, 44.6, 46.7, 48.8, T.foot];
    for (let i = 0; i < rs.length - 1; i++) {
      const m = (rs[i] + rs[i + 1]) / 2, [w, d] = themeArchSize(m), half = d / 2 * Math.hypot(1, 2 * (T.crown + 1.6) * m / T.foot ** 2), low = themeArch(rs[i + 1]) - half;
      piece(turn, rs[i], rs[i + 1], w / 2, low < 2.8 ? 0 : low, themeArch(rs[i]) + half);
    }
    for (let i = 0; i < T.arm.length - 1; i++) piece(turn, T.arm[i + 1][0], T.arm[i][0], 1.1, i === 0 ? 4.2 : T.arm[i][1] - 0.9, T.arm[i + 1][1] + 0.9);
  }
  return out;
}

export const LAX_THEME_ENTRY: Landmark = {
  id: 'lax_theme',
  name: 'Тематическое здание аэропорта Лос-Анджелеса',
  city: 'Los Angeles',
  country: 'United States',
  sourceRefs: [
    'OpenFreeMap tile 14/2803/6547 (OSM building 0-41 m): anchor, turn, the four feet, the ring on the ground (landmarks/laxThemePlan)',
    'SAH Archipedia, LAX Theme Building: 135 ft arches, a glazed disc on a concrete core, a round block screen; PCAD: core 34 ft across, restaurant about 60 ft up; the saucer\'s width, the arches\' sections and the lower arms by eye',
  ],
  dimensionsMeters: [104.4, THEME.crown, 104.4],
  anchor: [-118.40249, 33.94414],
  heading: 7.4 * Math.PI / 180,
  bounds: [-53.7, -4, -53.7, 53.7, THEME.crown + 0.1, 53.7],
  lods: [320, 1100],
  clear: circle(26, 16),
  collider: themeSolids(),
  status: 'review_needed',
  assetRequests: [],
};
