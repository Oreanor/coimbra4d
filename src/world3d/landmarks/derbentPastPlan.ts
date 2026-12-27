import type { Landmark, LandmarkSolid } from './registry.ts';
import type { PastLook } from './past.ts';
import { gatewaySolids, runStrip, type Gateway, type P2 } from './fortPlan.ts';
import { DERBENT_NARYN_KALA_ENTRY, NARYN, NARYN_GATES, narynGround, narynKalaSolids, narynLift } from './derbentNarynKalaPlan.ts';
import { DERBENT_PAST_WALLS, derbentPiece, derbentWallEntry } from './derbentWallsPlan.ts';

// Derbent about 600, when the works begun under Khosrow I were done: the citadel, both walls whole down to the Caspian
// and half a kilometre out into it, the harbour between them. Plain numbers, no three.js.

/** how much higher the citadel's walls stood (m) */
export const RAISE_600 = 1.5;
/** the gate to the town, in the wall between two towers instead of today's house */
export const TOWN_GATE_600: Gateway = { ...NARYN_GATES.town, w: 9.2, h: 14, mh: 1.9 };
/** the church of the fifth century, later the cistern: a cross with a dome, its middle and turn (long arm north to south), half length and width of the arms */
export const CHURCH_600 = { x: -62, z: -117.3, turn: 0.26, half: 7.5, side: 6.6, arm: 2.6, eaves: 6.4, ridge: 8.6 } as const;
/** the garrison's houses: rings, eaves */
const row = (x: number, z: number, turn: number, hu: number, hv: number): P2[] => {
  const c = Math.cos(turn), s = Math.sin(turn);
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P2[]).map(([a, b]) => [Math.round((x + a * hu * c + b * hv * s) * 100) / 100, Math.round((z - a * hu * s + b * hv * c) * 100) / 100]);
};
export const BARRACKS_600: readonly P2[][] = [row(-90, -60, 1.75, 11, 3.2), row(-66, 60, 1.75, 12, 3.2), row(-20, -140, 0.35, 11, 3.2), row(12, -48, 1.85, 10, 3.6), row(-35, 62, 0.55, 10, 3.2)];

export const churchRing = (hu: number, hv: number): P2[] => row(CHURCH_600.x, CHURCH_600.z, CHURCH_600.turn, hu, hv);

const solids = (): LandmarkSolid[] => {
  const c = CHURCH_600, lift = narynLift(NARYN.cistern);
  return [
    ...narynKalaSolids(RAISE_600).filter((s) => !townGate.has(s.rings[0][0].join())), ...gatewaySolids(TOWN_GATE_600, narynGround),
    { rings: [churchRing(c.arm, c.half)], base: -4, top: c.eaves + 1, lift }, { rings: [churchRing(c.side, c.arm)], base: -4, top: c.eaves + 1, lift }, { rings: [churchRing(c.arm, c.arm)], base: 6, top: 13, lift },
    ...BARRACKS_600.map((r) => ({ rings: [r], base: -4, top: 4.2, lift: narynLift(r) })),
  ];
};
/** today's gate solids, by their first corner: the raised ones differ only in height */
const townGate = new Set(gatewaySolids(NARYN_GATES.town, narynGround).map((s) => s.rings[0][0].join()));

const WALL_SOURCES = [
  'UNESCO, Citadel, Ancient City and Fortress Buildings of Derbent (whc.unesco.org/en/list/1070) and its nomination: two walls 300-400 m apart from the citadel to the sea, about 3.6 km, and on into it for ca 500 m to shelter the harbour; about 12 m high, 2.3-3.8 m thick; 73 towers, 46 on the north wall ca 70 m from each other',
  'znanierussia.ru, Derbentskaya stena: the stone walls begun in the 560s, the third stage with the south wall and the harbour done by 592-593; round towers by turns with rectangular ones',
  'Lines: as today (derbent_north_wall_upper, derbent_south_wall), below the lighthouse and Orta-Kapy straight on to the Dubary gate and the shore of today, along the strips free of houses. Guesses: the south wall\'s towers every 100 m (27 are left for it of the 73), the towers at the sea ends, the walls\' ends; the arches where today\'s streets and railways cross are the game\'s, not history',
];
/** today's houses that stand across the lines (their middles in the citadel's frame), gone while the look is on */
const HOUSES: readonly P2[] = [
  [524, -525], [564, -545], [1545, -897], [1775, -983], [1803, -990], [2409, -1220], [2463, -1227],
  [695, -244], [753, -256], [781, -268], [886, -322], [944, -327], [967, -339], [996, -347], [1036, -359], [1175, -397], [1227, -421], [1261, -436], [1269, -441], [1303, -422], [1337, -449], [1349, -468], [1381, -468],
  [1413, -477], [1448, -489], [1488, -512], [1512, -515], [1517, -522], [1525, -521], [1535, -526], [1552, -527], [1568, -539], [1582, -545], [1607, -541], [1638, -561], [1670, -570], [1682, -577], [1699, -583], [1720, -584], [1760, -599], [1784, -603], [1821, -615], [1851, -634], [1877, -644],
  [1903, -650], [1929, -652], [1946, -657], [1964, -656], [1978, -662], [1991, -672], [2026, -684], [2045, -696], [2068, -701], [2117, -705], [2240, -754], [2270, -765], [2446, -841], [2541, -919], [2600, -924], [2649, -892],
];
const wallPiece = (p: (typeof DERBENT_PAST_WALLS)[number]): Landmark => {
  const { at, spec } = derbentPiece(p), entry = derbentWallEntry(p, { clear: runStrip(spec, 9, 3.5), sourceRefs: WALL_SOURCES }), [x0, , z0, x1, , z1] = entry.bounds;
  const near = HOUSES.map(([x, z]): P2 => [x - at[0], z - at[1]]).filter(([x, z]) => x > x0 - 20 && x < x1 + 20 && z > z0 - 60 && z < z1 + 60);
  return { ...entry, clearRings: near.map(([x, z]): P2[] => [[x - 1.5, z - 1.5], [x + 1.5, z - 1.5], [x + 1.5, z + 1.5], [x - 1.5, z + 1.5]]) };
};
const walls: Landmark[] = DERBENT_PAST_WALLS.map(wallPiece);

export const DERBENT_NARYN_KALA_PAST: PastLook[] = [{
  of: 'derbent_naryn_kala', year: 600, about: true,
  shows: [{
    ...DERBENT_NARYN_KALA_ENTRY, id: 'derbent_naryn_kala@600',
    bounds: [-118.6, -10, -171.6, 67.4, 18.1, 98.7], dimensionsMeters: [186, 28.1, 270.3],
    collider: solids(),
    sourceRefs: [
      ...DERBENT_NARYN_KALA_ENTRY.sourceRefs.slice(0, 2),
      'The cross-shaped building now sunk in the ground (the cistern) taken as a church of the fifth century, as its excavators read it (A. Kudryavtsev): ru.wikipedia.org/wiki/Naryn-Kala; its height, dome and roofs are guesses',
      'Guesses: the walls 1.5 m higher than today, the gate to the town, the garrison\'s houses',
    ],
  }, ...walls],
}];
