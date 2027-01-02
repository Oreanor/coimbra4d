// Alarcão, As pontes de Coimbra que se afogaram no rio (2012).
// Distances run from the tower towards Santa Clara on each period's
// own mapped alignment. The earlier alignment is conjectural.
// Mapped river portal, shared with the approach under the quay coping.
// The roadway: 21.46 m over the datum of Figueira (fig. 6), 1.79 m below mean sea level as for the arches under it.
export const MANUELINE_GATE = { x: -359, z: 213, deck: 19.67, width: 7.70, wall: 0.77 };
export type Arch = { s: number; half: number; top: number; radius?: number; stilt?: boolean };

// Fig. 16, lower row: preceding masonry and clear span at the impost.
// The upper row gives circle diameters, larger for the segmental arches.
// Fig. 18 shows the fourth arch on stilts (lift read off its scale).
const dimensions: [number, number, number?][] = [
  [13.64, 11.66], [5.06, 11.66], [6.38, 10.56],
  [5.72, 8.58], [6.60, 13.64], [11, 12.10], [15.40, 11],
  [11.88, 14.96, 17.16], [17.16, 9.24], [12.10, 14.08, 14.50],
  [13.42, 16.50, 17.60], [12.32, 15.62, 18.92], [17.82, 9.68],
];

export function manuelineArches(from: number, year: number): Arch[] {
  let edge = from;
  const arches: Arch[] = dimensions.map(([wall, width, diameter], i) => {
    const half = width / 2, radius = (diameter ?? width) / 2;
    const rise = radius - Math.sqrt(radius * radius - half * half);
    const s = edge + wall + half;
    edge += wall + width;
    // Fig. 6 uses a hydrographic datum 1.79 m below mean sea level.
    const spring = 13.87 - 1.79 + (i === 3 ? 2.2 : 0);
    return { s, half, top: spring + rise, radius, stilt: i === 3 };
  });
  // Fig. 16 and p. 44. Small flood opening within the last pier,
  // shown in the 1781 survey, of uncertain origin. Proportions by scale.
  if (year >= 1777) arches.splice(12, 0, { s: from + 288.2, half: 1.75, top: 16.85, radius: 1.75 });
  return arches;
}

// Fig. 17 is a hypothesis, not a survey of Roman remains. Retain the
// rhythm by Portagem. Four bays become three at an uncertain date
// (pp. 44–47). Keep the old rhythm beyond the eighth Roman opening.
export function earlyArches(from: number, end: number, deck: (s: number) => number, year: number): Arch[] {
  const pattern = manuelineArches(from, 1513);
  const arches: Arch[] = [];
  const add = (s: number, half: number, lift = 0) => {
    if (s + half + 0.6 > end) return;
    const spring = deck(s) - 1.76 - 5.83;
    arches.push({ s, half, top: spring + lift + half, stilt: lift > 0 });
  };
  for (const { s, half } of pattern.slice(0, 3)) add(s, half);
  if (year === 1500) {
    for (const [i, a] of pattern.slice(3, 6).entries()) add(a.s, a.half, i === 0 ? 2.2 : 0);
  } else {
    for (let i = 0; i < 4; i++) add(from + 70.45 + i * 16.75, 5.6);
  }
  // The repeated bays and the far abutment are approximate. Allow for
  // a shorter bank in the late medieval scene without moving the head.
  const first = pattern[6].s;
  const pitch = Math.min(16.45, (end - 7.5 - first) / 10);
  for (let i = 0; i <= 10; i++) add(first + Math.max(16, pitch) * i, 5.5);
  return arches;
}
