import type { Landmark, LandmarkSolid } from './registry.ts';

// The Great Mosque of Mecca, metres, from the middle of the Kaaba: +x east, +z south. Every outline and
// height is the tiles' (scripts/landmark-plan.mjs): the court, the arcades round it, the building of the
// kings Saud and Faisal, King Fahd's on the south-west, the long gallery from Safa to Marwa on the east,
// King Abdullah's fan-shaped extension on the north, thirteen minarets.

export type P = [number, number];
export const KAABA = {
  /** north, east, south, west corners; height; the plain gold band; the door in the north-east wall */
  ring: [[0.9, -7.6], [7.5, 1.8], [-0.8, 7.9], [-7.5, -2.1]] as P[], h: 13.1, band: [8.7, 9.65] as [number, number], base: 0.55, door: { from: 2.2, w: 1.9, y: 2.13, h: 3.1 },
  /** the low half-round wall on the north-west: its middle before the wall, outer radius, thickness, height */
  hijr: { off: 1.7, r: 8.3, w: 1.5, h: 1.31 }, maqam: [14.4, -8.6] as P,
} as const;
/** The white court; the way the arcades stand round it, open to the taller building on the east. */
export const COURT: P[] = [[37.5, -70.9], [-8, -80.9], [-70.2, -39.3], [-78.5, 5.1], [-38, 68.4], [5.9, 77.9], [44.2, 51.8], [55.9, 69.5], [68.1, 25.1], [57.5, -65.4], [41.4, -90.4]];
export const RIWAQ = { inner: COURT.slice(0, 7), outer: [[41.4, -90.4], [-3.6, -99.8], [-18.6, -97], [-81.3, -55.4], [-89.6, -42.6], [-98.5, 1.2], [-95.7, 16.8], [-54.7, 79.5], [-41.9, 88.4], [2.5, 97.9], [17.5, 94.5], [55.9, 69.5]] as P[], h: 8.7, step: 6.6, rows: [3.6, 10.1, 16.4] } as const;
/** The court of the building behind the arcades. */
export const WELL: P[] = [[41.4, -90.4], [-3.6, -99.8], [-18.6, -97], [-81.3, -55.4], [-89.6, -42.6], [-98.5, 1.2], [-95.7, 16.8], [-54.7, 79.5], [-41.9, 88.4], [2.5, 97.9], [17.5, 94.5], [55.9, 69.5], [68.1, 25.1], [57.5, -65.4]];
export const BODY = {
  top: 21, ring: [[89.2, -151.5], [111.9, 52.9], [101.9, 69.5], [100.8, 77.3], [115.3, 100.1], [111.4, 105.6], [105.3, 101.8], [88.1, 116.2], [90.8, 120.1], [49.2, 147.8], [47.5, 145.1], [39.2, 150.6], [40.3, 157.8], [3.1, 165.1], [2, 161.7], [-10.8, 162.3], [-15.2, 167.3], [-54.1, 159.5], [-56.9, 154], [-124.1, 195.6], [-175.7, 185.1], [-190.1, 162.3], [-199, 160.6], [-202.4, 155.6], [-207.9, 159], [-212.9, 155.1], [-229, 130.6], [-230.7, 124.5], [-225.1, 120.6], [-227.9, 116.7], [-226.2, 106.2], [-240.7, 85.1], [-229.6, 33.5], [-170.2, -6], [-162.9, -72], [-126.8, -123.1], [-63, -165.3], [-1.9, -178.1], [11.4, -170.9], [77, -157], [77.5, -150.3]] as P[],
} as const;
/** The raised rooms along the rim of King Fahd's part, its three domes [x, z, radius]. */
export const FAHD = {
  top: 25, ring: [[-56.9, 154], [-124.1, 195.6], [-175.7, 185.1], [-190.1, 162.3], [-199, 160.6], [-202.4, 155.6], [-207.9, 159], [-212.9, 155.1], [-229, 130.6], [-230.7, 124.5], [-225.1, 120.6], [-227.9, 116.7], [-226.2, 106.2], [-240.7, 85.1], [-229.6, 33.5], [-168.5, -9.3], [-154, -4.9], [-152.4, -11], [-136.3, -8.2], [-138.5, 5.1], [-135.2, 7.9], [-132.9, 22.9], [-145.7, 30.1], [-165.2, 1.8], [-222.3, 38.5], [-231.8, 83.4], [-170.2, 176.7], [-126.8, 186.7], [-66.9, 147.3], [-86.3, 117.9], [-75.8, 111.2], [-57.4, 125.6], [-48.5, 126.2]] as P[],
  domes: [[-154.9, 76, 7.2], [-143.5, 93.5, 7], [-133, 109.9, 6.9]] as const,
} as const;
/** The gallery between the two hills; its higher ends and stairs; the domes over Safa (south) and Marwa (north) [x, z, radius, foot]. */
export const MASAA = {
  top: 30, ring: [[126.9, 102.3], [115.3, 100.1], [100.8, 77.3], [101.9, 69.5], [111.9, 52.9], [88.1, -160.9], [72, -159.2], [68.1, -194.2], [82.5, -196.4], [77, -250.3], [60.8, -247.5], [56.4, -283.6], [59.7, -283.6], [55.9, -318], [64.2, -319.1], [64.2, -324.1], [114.2, -329.7], [114.7, -325.3], [123, -325.8], [126.9, -293], [131.4, -293.6], [136.4, -256.4], [120.3, -255.3], [126.4, -201.4], [131.9, -202], [136.9, -163.7], [142.5, -112], [138, -111.5], [146.4, -33.2], [162.5, -34.8], [166.4, 1.2], [150.8, 2.9], [158, 60.1], [152.5, 60.7], [153, 85.1], [146.4, 95.1]] as P[],
  high: 34, blocks: [[[55.9, -318], [64.2, -319.1], [64.2, -324.1], [114.2, -329.7], [114.7, -325.3], [123, -325.8], [126.9, -293], [131.4, -293.6], [136.4, -256.4], [118, -255.3], [114.7, -278.6], [75.8, -274.2], [78.6, -250.3], [60.8, -247.5]], [[162.5, -34.8], [166.4, 1.2], [147.5, 3.5], [143, -32.6]], [[82.5, -196.4], [85.8, -196.4], [90.8, -160.9], [72, -159.2], [68.1, -194.2]]] as P[][],
  domes: [[137, 75.7, 14.3, 30], [92.6, -303.7, 18.2, 34]] as const,
} as const;
/** King Abdullah's extension: the whole, the higher part, the raised lights on its roof, the domes [x, z, radius]. */
export const NORTH = {
  top: 36, ring: [[-370.6, -129.8], [-360.6, -156.5], [-342.3, -149.2], [-289, -238.1], [-303.4, -250.8], [-285.1, -269.7], [-274.5, -260.8], [-229, -290.8], [-233.5, -305.8], [-191.3, -333.6], [-177.9, -324.7], [-132.4, -355.2], [-136.8, -368.6], [-124.6, -373.6], [-112.4, -376.9], [-106.8, -359.1], [-3, -373.6], [-3, -394.1], [25.3, -393.6], [24.8, -378.6], [32.5, -378.6], [34.2, -370.2], [33.6, -348], [27, -348], [23.1, -199.2], [15.3, -194.8], [-4.7, -195.3], [-6.3, -199.8], [-51.9, -193.7], [-52.4, -188.7], [-71.3, -182.5], [-74.1, -185.3], [-96.3, -174.8], [-134.6, -147.6], [-140.7, -141.5], [-139.1, -137], [-152.4, -122.6], [-156.8, -123.1], [-179, -87], [-176.3, -80.9], [-184, -62.1], [-190.7, -56.5], [-221.8, -65.4], [-348.4, -118.7], [-350.6, -113.7], [-360.1, -117.6], [-357.3, -124.2]] as P[],
  high: 42, core: [[-370.6, -129.8], [-360.6, -156.5], [-334.5, -145.9], [-282.9, -233.1], [-303.4, -250.8], [-285.1, -269.7], [-265.7, -253.1], [-217.4, -293], [-233.5, -305.8], [-191.3, -333.6], [-175.1, -320.3], [-127.9, -344.1], [-136.8, -368.6], [-112.4, -376.9], [-104.6, -350.2], [-2.5, -366.9], [-3, -394.1], [25.3, -393.6], [17.5, -218.1], [-4.7, -219.2], [-5.8, -252], [-66.9, -242.5], [-123.5, -218.6], [-179.6, -175.3], [-216.8, -126.5], [-228.5, -104.3], [-198.5, -89.8], [-207.4, -69.3]] as P[],
  lights: [[[-227.3, -180.3], [-214.6, -171.4], [-230.7, -148.1], [-243.4, -157]], [[-185.7, -223.1], [-175.1, -211.4], [-195.7, -192.5], [-206.2, -204.2]], [[-49.7, -286.4], [-46.3, -270.8], [-73.5, -265.3], [-76.9, -280.3]], [[-259.6, -202.5], [-246.8, -193.7], [-262.9, -170.9], [-275.7, -179.8]], [[-8, -290.8], [-6.9, -275.3], [-34.7, -273.1], [-35.8, -288.6]], [[-10.8, -330.3], [-9.7, -314.7], [-37.4, -312.5], [-38.5, -328]], [[-122.4, -305.8], [-116.3, -291.4], [-141.8, -280.3], [-147.9, -294.2]], [[-286.2, -164.2], [-272.3, -157], [-285.1, -132.6], [-299, -139.8]], [[-251.2, -145.9], [-237.3, -138.7], [-250.1, -114.2], [-264, -121.5]], [[-106.3, -269.7], [-100.2, -255.3], [-125.7, -244.2], [-131.8, -258.1]], [[-212.4, -252], [-201.8, -240.9], [-222.3, -222], [-232.9, -233.6]], [[-58, -324.7], [-54.7, -309.7], [-81.9, -303.6], [-85.2, -318.6]]] as P[][],
  domes: [[-245.4, -176.1, 8.2], [-22.4, -302.4, 8.2], [-268.3, -139.9, 8.2], [-65.7, -295.6, 8.2]] as const, great: [-169.2, -255.5, 18.4] as const,
} as const;
/** Bridges between the parts, 9 to 21 m up; the covered ways across the northern court, 9 to 25 m up, their far ends last two. */
export const BRIDGES: P[][] = [[[-1.9, -195.3], [12, -194.8], [11.4, -170.9], [-1.9, -178.1]], [[-126.8, -123.1], [-136.8, -111.5], [-150.7, -124.2], [-140.7, -134.8]], [[-68.5, -183.7], [-55.2, -188.1], [-49.1, -169.8], [-63, -165.3]], [[-177.9, -77.6], [-162.9, -72], [-162.9, -57.1], [-182.9, -64.8]]];
export const WAYS: [P, P, P, P][] = [[[-362.3, -153.1], [-368.9, -134.8], [-471.7, -175.3], [-464.5, -193.1]], [[-287.9, -267], [-301.2, -253.1], [-382.8, -325.8], [-370.1, -339.7]], [[-115.7, -375.8], [-134.1, -369.7], [-166.8, -469.6], [-150.7, -475.2]], [[19.2, -393.6], [0.3, -394.1], [5.3, -501.3], [22, -500.7]]];
/** Round stair towers at the sides of King Fahd's part [x, z, radius], 25 m. */
export const STAIRS = [[-203.6, 1.5, 10.6], [-85.9, 184.2, 10]] as const;
export const MINARETS: readonly P[] = [[-15.6, 160.1], [-162.9, -15.8], [-155.4, -50.6], [-225.4, 125.5], [-51.2, 152.8], [110.5, 100.7], [49, -155.8], [14.8, -163], [-206.7, 154]];
export const TALL: readonly P[] = [[27.5, -373.8], [-353.5, -119.9], [-183.5, -323.7], [-226.3, -295.3]];
/** Great doorways: middle of the wall, the way it looks, half the width, height, arches [half, spring], how far apart. */
export type Gate = { x: number; z: number; nx: number; nz: number; half: number; top: number; arch: [number, number]; gap: number; count: number };
const gate = (a: P, b: P, half: number, top: number, arch: [number, number], gap: number, count: number, flip = 1): Gate => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, nx: -(b[1] - a[1]) / l * flip, nz: (b[0] - a[0]) / l * flip, half, top, arch, gap, count }; };
export const GATES: readonly Gate[] = [
  gate([-54.1, 159.5], [-15.2, 167.3], 15, 26, [3, 12], 9, 3), gate([-229, 130.6], [-212.9, 155.1], 13, 29, [2.8, 12], 8.4, 3), gate([-170.2, -6], [-162.9, -72], 14, 26, [3, 12], 9, 3, -1), gate([11.4, -170.9], [77, -157], 14, 26, [3, 12], 9, 3, -1),
  gate([-233.5, -305.8], [-191.3, -333.6], 23.5, 47, [4.6, 24], 14.4, 3, -1),
];

/** The ground is a flat paved floor that climbs a little to the north: the relief data still have the old hills and the roofs. */
const FLOOR = 296, F: P[] = [[180, -345], [185, -150], [180, 20], [178, 95], [150, 130], [60, 185], [-50, 215], [-180, 225], [-270, 130], [-290, 0], [-395, -110], [-385, -195], [-320, -290], [-215, -370], [-125, -410], [0, -428], [75, -420], [130, -370]];
type Corner = [number, number, number];
const STEP: Record<number, Corner> = { 10: [-480, -130, 299], 11: [-490, -215, 300], 12: [-425, -370, 301], 13: [-300, -470, 302], 14: [-165, -500, 302], 15: [0, -525, 302], 16: [75, -500, 302], 17: [170, -440, 300] };
const RIM: Corner[] = [[250, -370, 313.4], [235, -150, 299.6], [420, 10, 359.9], [330, 150, 312.4], [260, 260, 324.3], [60, 300, 311.9], [-50, 245, 295.9], [-185, 260, 307.9], [-310, 150, 296.3], [-340, 10, 305.4], [-570, -110, 319.2], [-590, -260, 328.8], [-520, -460, 327.9], [-370, -580, 355.6], [-200, -620, 337.5], [0, -640, 330], [120, -620, 336.9], [230, -520, 317]];
export const MECCA_LEVEL: Corner[][] = [F.map(([x, z]): Corner => [x, z, FLOOR]), ...F.flatMap((a, i): Corner[][] => {
  const j = (i + 1) % F.length, p: Corner = [a[0], a[1], FLOOR], q: Corner = [F[j][0], F[j][1], FLOOR], m = STEP[i], n = STEP[j];
  if (m && n) return [[p, q, n, m], [m, n, RIM[j], RIM[i]]];
  return [[p, q, ...(n ? [n] : []), RIM[j], RIM[i], ...(m ? [m] : [])]];
})];
/** How much the ground of a covered way has risen, from its near end (0) to its far one (1). */
export const WAY_RISE = 5.4;

export const ringAt = (x: number, z: number, r: number, n: number): P[] => Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const wayPart = (w: [P, P, P, P], t0: number, t1: number, in0 = 0, in1 = 1): P[] => { const near0 = mix(w[0], w[1], in0), near1 = mix(w[0], w[1], in1), far0 = mix(w[3], w[2], in0), far1 = mix(w[3], w[2], in1); return [mix(near0, far0, t0), mix(near1, far1, t0), mix(near1, far1, t1), mix(near0, far0, t1)]; };
export const WAY_PIERS = 6;

export function masjidAlHaramSolids(): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], put = (r: P[], base: number, top: number, holes: P[][] = [], lift = 0) => out.push(lift ? { rings: [r, ...holes], base, top, lift } : { rings: [r, ...holes], base, top });
  put(KAABA.ring, -3, KAABA.h);
  const c: P = [(KAABA.ring[0][0] + KAABA.ring[3][0]) / 2, (KAABA.ring[0][1] + KAABA.ring[3][1]) / 2], l = Math.hypot(...c), n: P = [c[0] / l, c[1] / l], H = KAABA.hijr, m: P = [c[0] + n[0] * H.off, c[1] + n[1] * H.off], a0 = Math.atan2(n[1], n[0]);
  const arc = (r: number, k: number): P => { const a = a0 - Math.PI / 2 + k / 8 * Math.PI; return [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r]; };
  for (let k = 0; k < 8; k++) put([arc(H.r, k), arc(H.r, k + 1), arc(H.r - H.w, k + 1), arc(H.r - H.w, k)], -2, H.h);
  put(ringAt(...KAABA.maqam, 1.2, 6), -2, 3);
  put(RIWAQ.inner.concat(RIWAQ.outer.slice().reverse()), -3, RIWAQ.h);
  put([...BODY.ring], -3, BODY.top, [[...WELL]]);
  put([...FAHD.ring], BODY.top - 1, FAHD.top); for (const [x, z, r] of FAHD.domes) put(ringAt(x, z, r, 10), 20, 30);
  put([...MASAA.ring], -3, MASAA.top); for (const b of MASAA.blocks) put(b, MASAA.top - 1, MASAA.high);
  for (const [x, z, r, y] of MASAA.domes) { put(ringAt(x, z, r, 12), y - 1, y + 7); put(ringAt(x, z, r * 0.6, 8), y + 6, y + 10); }
  put([...NORTH.ring], -3, NORTH.top); put([...NORTH.core], NORTH.top - 1, NORTH.high); for (const b of NORTH.lights) put(b, NORTH.high - 1, NORTH.high + 4);
  for (const [x, z, r] of NORTH.domes) put(ringAt(x, z, r, 8), NORTH.high - 1, NORTH.high + 5); put(ringAt(NORTH.great[0], NORTH.great[1], NORTH.great[2], 12), NORTH.high - 1, NORTH.high + 13);
  for (const b of BRIDGES) put(b, 9, 21);
  for (const w of WAYS) for (let k = 0; k < WAY_PIERS; k++) {
    const t0 = k / WAY_PIERS, t1 = (k + 1) / WAY_PIERS, lift = WAY_RISE * (t0 + t1) / 2;
    put(wayPart(w, t0, t1), 9, 25, [], lift);
    for (const s of [0, 0.88]) put(wayPart(w, t1 - 0.035, t1, s, s + 0.12), -4, 10, [], WAY_RISE * t1);
  }
  for (const [x, z, r] of STAIRS) put(ringAt(x, z, r, 10), -3, 25);
  for (const g of GATES) { const [ax, az] = [-g.nz, g.nx], q = (u: number, d: number): P => [g.x + ax * u + g.nx * d, g.z + az * u + g.nz * d]; put([q(-g.half, 1.4), q(g.half, 1.4), q(g.half, -5), q(-g.half, -5)], -3, g.top); }
  for (const [x, z] of MINARETS) { put(ringAt(x, z, 4, 8), 20, 73); put(ringAt(x, z, 5.6, 8), 39, 50); put(ringAt(x, z, 1.4, 6), 73, 86); }
  for (const [x, z] of TALL) { put(ringAt(x, z, 5.4, 8), 34, 104); put(ringAt(x, z, 7.6, 8), 57, 71); put(ringAt(x, z, 2.6, 6), 104, 134); }
  return out;
}

export const MASJID_AL_HARAM_ENTRY: Landmark = {
  id: 'masjid_al_haram',
  name: 'Мечеть аль-Харам',
  city: 'Mecca',
  country: 'Saudi Arabia',
  sourceRefs: [
    'OpenFreeMap tile 14/10004/7193 (OSM outlines and building parts with heights): the Kaaba, the court, every wing, dome, bridge and the thirteen minarets with their balconies (landmarks/masjidAlHaramPlan)',
    'en.wikipedia.org/wiki/Kaaba: 12.86 by 11.03 m, 13.1 m high, the half-round wall 1.31 m high and 1.5 m thick, the door 2.13 m over the floor; en.wikipedia.org/wiki/Masjid_al-Haram and docs/landmarks/temples.json: the older minarets 89 m, the new ones up to 139 m',
    'The ground: the relief data (2000) hold the hill of the old northern quarter and the roofs; a flat floor is set at 296 m, five metres higher at the edge of the northern court. That edge, the bays of the walls, the gates and the finials are by eye',
  ],
  dimensionsMeters: [640, 142, 700],
  anchor: [39.826182, 21.422516],
  heading: 0,
  bounds: [-474, -5, -504, 168, 140, 198],
  lods: [520, 1900],
  clear: [[172, -345], [172, 90], [150, 112], [60, 165], [0, 172], [-60, 172], [-84, 198], [-126, 202], [-182, 192], [-236, 140], [-246, 84], [-232, 26], [-216, -4], [-190, -20], [-192, -50], [-365, -110], [-376, -128], [-364, -162], [-346, -155], [-296, -238], [-308, -251], [-285, -276], [-240, -300], [-192, -339], [-138, -361], [-141, -372], [-111, -382], [-104, -364], [-8, -378], [-8, -399], [44, -399], [44, -345]],
  clearRings: WAYS.map((w) => [...w]),
  level: MECCA_LEVEL,
  collider: masjidAlHaramSolids(),
  status: 'review_needed',
  assetRequests: [],
};
