// The ground under the ball court and the cascade of the Sereia garden, from 1736, by the laser survey of 2024.
// The survey's mean of every 12 m had run the court, the platform and the wooded banks beside them together into one slope: it lay half a metre to a metre
// over the floor that is there. The app draws the land in flat triangles of 14.6 m whose corners are the means of four points each: so four by four the points have
// one height, with which those triangles lie on the court by the laser (within 0.15 m) and 0.3 m and more under the platform, its steps and the falls. The banks on
// either side stand higher than this land; sereiaCascade.ts draws them by the laser up to where the land is the survey's again.
// (ticket 196, sites/coimbra-timeline/dossiers/sereia-sculpture.md). Used the way of montarroioGround.mjs.
const X = 569.298, Z = -54.485, PACE = 7.296808;
export const SEREIA_BOX = [X, Z, X + PACE * 13, Z + PACE * 5];
const HEIGHTS = [
  [66.22,66.22,66.43,66.43,66.51,66.51,66.59,66.59,66.7,66.7,67.07,67.07,67.07,67.07],
  [66.22,66.22,66.43,66.43,66.51,66.51,66.59,66.59,66.7,66.7,67.07,67.07,67.07,67.07],
  [66.06,66.06,66.08,66.08,66.22,66.22,66.48,66.48,66.52,66.52,66.95,66.95,67.07,67.07],
  [66.06,66.06,66.08,66.08,66.22,66.22,66.48,66.48,66.52,66.52,66.95,66.95,67.07,67.07],
  [67.2,67.1,67.17,67.17,66.67,66.67,66.69,66.69,66.75,66.75,67.07,67.07,67.47,67.47],
  [67.2,67.2,67.17,67.17,66.67,66.67,66.69,66.69,66.75,66.75,67.07,67.07,67.47,67.47],
];

/** The height of the point of the relief at a place, where it would else be `h`; before the garden was laid out the old slope stays. */
export function sereiaGround(x, z, h, year = 2026) {
  return year < 1736 ? h : HEIGHTS[Math.round((z - Z) / PACE)]?.[Math.round((x - X) / PACE)] ?? h;
}
