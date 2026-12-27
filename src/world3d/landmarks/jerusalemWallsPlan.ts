import type { Landmark, LandmarkSolid } from './registry.ts';
import { boundsOf, curtainSolids, groundAlong, type Curtain, type P2 } from './fortPlan.ts';
import { MOUNT_HEADING, mountPlace } from './jerusalemMountPlan.ts';

// The walls of the old town of Jerusalem (1535-1542), the whole ring in eight pieces: towers, battlements and seven
// gates. The stretches along the great platform in the south-east belong to its own models (mountWallsPlan), the west
// side by the Citadel to the Citadel's. Metres in the plan of the whole Mount (jerusalemMountPlan: x east along its
// south wall, z south); every piece has the same turn, its own zero and its own ground. The ring is walked from the
// Jaffa Gate by the south, the east and the north: the outside is on the right hand.

/** The outer line with every tower's corners, as OpenStreetMap has it (relation 5862586 and its ways), 0 at the Jaffa Gate. */
export const TRACE: readonly P2[] = [
  [-750.2,25], [-754.2,27.6], [-758.6,30.5], [-753.2,39], [-745.6,33.9], [-737.5,44.1], [-748,55.1], [-734.5,69.4], [-749.2,113.4], [-759.3,110.8], [-766.6,138.7], [-751.1,144.7], [-746,151.9], [-746.8,152.3],
  [-752.7,164.4], [-763,208.2], [-768.3,229.7], [-770.5,240.3], [-774.5,260.3], [-783.4,258.9], [-786.2,272.9], [-780,272.8], [-790.6,326.8], [-784.1,329.5], [-789.2,375.1], [-796.5,374], [-798.8,388.9], [-792.8,389.8],
  [-798.7,419.5], [-804.2,418.5], [-807.4,437.9], [-725.8,453.2], [-643.8,468.2], [-636,472.5], [-632,474.9], [-623,480.4], [-613.3,480.7], [-536.7,482], [-537,484.7], [-531.1,484.8], [-524.8,484.9], [-524.3,481.6],
  [-501,478.9], [-501.1,475.1], [-453,473], [-453,464], [-374.3,458.6], [-370.7,464], [-361.2,457.2], [-364.7,451.8], [-354.2,413.7], [-349,405.6], [-343.6,406.5], [-340,395.9], [-269.1,378], [-269,377.9],
  [-230.6,332.3], [-218.6,333.2], [-216.8,333.1], [-203,333.3], [-177.4,333.6], [-171.8,333.7], [-170.9,333.7], [-38.8,335.7], [-19.2,335.9], [-18.4,306.1], [-17.7,275.5], [-8.2,275.9], [-7.9,267.1], [0.1,267.6],
  [-1,249], [41.5,248.8], [69.3,248.9], [165.2,251.7], [167.3,251.7], [183.9,17.7], [184.2,12.5], [189.3,-61.7], [191.7,-61.5], [193,-78.1], [190.5,-78.3], [190.6,-79.5], [192.9,-112], [193.9,-125.1],
  [198.4,-193.1], [200.8,-192.9], [201,-195.3], [202.2,-218], [204.7,-264.5], [205.5,-273.7], [205.5,-279.7], [205.6,-286.3], [205.9,-293.8], [210.3,-339.1], [218,-338.8], [219.2,-354.6], [214.4,-355], [216.2,-374.4],
  [220.9,-374.1], [222.6,-403.3], [226,-402.7], [227.7,-416.8], [224.9,-417.1], [226.3,-435.9], [230.7,-435.5], [231.7,-446], [227.1,-446.4], [228.6,-503.1], [232.3,-502.3], [232.8,-510], [228.6,-510.1], [231.6,-537.2],
  [232.3,-590.3], [240.9,-589.9], [241.3,-601.3], [231.2,-601.6], [230.8,-596.4], [197.9,-595], [197.5,-599.8], [189.7,-599.6], [189.2,-595.6], [158.7,-593.4], [158.7,-596.3], [152,-595.9], [152.3,-593], [113.1,-589.5],
  [113,-590.5], [83.1,-587.5], [82.7,-591.7], [72.2,-590.6], [72.7,-586], [63.1,-584.7], [65,-574.2], [38.4,-575], [38.4,-578.6], [22.2,-577.1], [21.3,-572.1], [-54.8,-566.2], [-55.3,-571.1], [-66.4,-570.1],
  [-65.9,-564.6], [-121,-559.5], [-121.6,-564.8], [-133.2,-565.1], [-134.7,-555.9], [-177,-554.4], [-181.4,-538.3], [-209.7,-538.2], [-238.4,-545.4], [-243.8,-554.5], [-258.7,-554.3], [-262.6,-558.3], [-291.3,-552.8], [-297.1,-546.4],
  [-318,-537.1], [-315.4,-532.1], [-329.7,-524.6], [-331.9,-528.7], [-339.8,-524.5], [-335.7,-516.2], [-352.9,-505.6], [-351.2,-501.1], [-374,-487.5], [-375.8,-490.6], [-378.6,-495], [-389.9,-488], [-386.9,-483.1], [-391.1,-480.5],
  [-395.7,-477.6], [-400.7,-474.5], [-403.7,-472.7], [-406.9,-477.9], [-417.6,-471.3], [-412.9,-463.8], [-445.1,-444.2], [-451.9,-453.8], [-463.4,-446.4], [-465.7,-449.3], [-484.2,-438.3], [-479.1,-430.1], [-490.4,-422], [-488.3,-417.4],
  [-589,-355.9], [-592.6,-358.7], [-605.4,-351.4], [-603.6,-347], [-635.8,-327.8], [-637.9,-331.5], [-642.9,-328.7], [-640.9,-324.1], [-676.4,-301.2], [-697.7,-339], [-758.4,-309.1], [-762.3,-314.6], [-805.7,-295.1], [-815.9,-292.8],
  [-824.5,-289.2], [-828.5,-287.8], [-837.3,-283.7], [-841.2,-282], [-845.3,-291.1], [-861.1,-283.9], [-840.6,-245.8], [-865.2,-221.7], [-892.2,-198.4], [-880.3,-184.2], [-884.1,-170.3], [-876.7,-165.2], [-880.9,-157.1], [-762.7,7.7],
];

/** The bridge before the Damascus Gate: its middle, half the way between its low walls, how far they run, how the ground climbs. */
export const BRIDGE = { u: 0.4, half: 2.9, thick: 0.5, from: 1.2, to: 20, h: 0.85, climb: 0.032 } as const;
export const WALL = { t: 2.6, mh: 2, foot: -4.5, lean: 0.24, bend: 2.6 } as const;

/** An arched opening in a gate's own face: its middle, half width, where the arch springs and how high it rises. */
export type Mouth = { u: number; half: number; spring: number; rise: number };
/**
 * A gate: `a` and `b` the ends of its front, left and right as seen from outside, `depth` to its back, the walk at `h`.
 * `way`: the passage's mouth; `niche`: the taller arch the mouth stands back in; `turn`: a passage that bends to the
 * left (-1) or the right (1), its second arm's middle `at` metres in, both arms `wide`/2 either way, leaving through
 * the side; `flank`: towers beside the front [u0, u1, d0, d1, their walk].
 */
export type Gate = {
  id: string; a: P2; b: P2; depth: number; h: number; mh: number; way: Mouth; niche?: Mouth & { deep: number };
  turn?: { to: -1 | 1; at: number; wide: number; ceil: number }; flank?: [number, number, number, number, number][]; shut?: boolean; more?: number;
};
export type GateFrame = { o: P2; u: P2; n: P2; half: number; at: (u: number, d: number) => P2 };
const r2 = (v: number) => Math.round(v * 100) / 100;
export function gateFrame(g: Gate): GateFrame {
  const l = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]), u: P2 = [(g.b[0] - g.a[0]) / l, (g.b[1] - g.a[1]) / l], n: P2 = [-u[1], u[0]], o: P2 = [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2];
  return { o, u, n, half: l / 2, at: (s, d) => [r2(o[0] + u[0] * s + n[0] * d), r2(o[1] + u[1] * s + n[1] * d)] };
}

const M = (u: number, half: number, spring: number, rise: number): Mouth => ({ u, half, spring, rise });
const T = (i: number) => TRACE[(i + TRACE.length) % TRACE.length];
/** Every gate as it stands today; `old`: as it was built, about 1545. */
export const GATES = (old: boolean): Record<string, Gate> => ({
  damascus: { id: 'damascus', a: T(166), b: T(170), depth: 11.2, h: 11.4, mh: 2.2, way: M(0, 2.2, 3.3, 1), niche: { ...M(0, 2.9, 4.7, 3.7), deep: 1.7 }, flank: [[-23.2, -9.9, -6, 5.75, 12.8], [9.9, 22.4, -6, 6.1, 12.8]] },
  jaffa: { id: 'jaffa', a: T(0), b: T(2), depth: 9.95, h: 10.4, mh: 2, way: M(0, 1.9, 3.4, 0.9), niche: { ...M(0, 2.35, 4.4, 2.1), deep: 1.1 }, turn: { to: -1, at: 5.1, wide: 4.8, ceil: 5.4 } },
  zion: { id: 'zion', a: T(33), b: T(35), depth: 12.2, h: 10.6, mh: 2, way: M(-2.9, 2.1, 3.4, 0.9), niche: { ...M(-2.9, 2.6, 4.6, 3.2), deep: 1.2 }, turn: { to: 1, at: 6.8, wide: 5.2, ceil: 5.2 } },
  dung: { id: 'dung', a: [-176.6, 334.1], b: [-167, 334.2], depth: 3.6, h: 7.4, mh: 1.8, way: old ? M(0, 0.8, 1.9, 0.9) : M(0, 2.9, 3.1, 1.4) },
  lions: { id: 'lions', a: [205.85, -273.7], b: [205.85, -286.3], depth: 10.4, h: 11.4, mh: 2.2, way: M(0, 2.2, 3.3, 0.9), niche: { ...M(0, 2.75, 4.4, 3.1), deep: 1.2 } },
  herod: { id: 'herod', a: T(138), b: T(139), depth: 10.4, h: 10.4, mh: 2, way: M(0, 2, 3, 2.1), shut: old },
  new: { id: 'new', a: [-824.2, -289.75], b: [-832.7, -286.4], depth: 3.5, h: 9.6, mh: 2, way: M(0, 2.2, 3.3, 2.1) },
  tanners: { id: 'tanners', a: [-201.4, 333.5], b: [-204.6, 333.5], depth: 2.9, h: 7.9, mh: 1.8, way: M(0, 0.95, 1.9, 0.95) },
});

type Side = { tower: readonly number[]; up?: number; box?: boolean } | { wall: readonly (number | P2)[]; h?: number; /** thinner where a street runs close behind it */ t?: number };
type Piece = { id: string; name: string; gates: readonly string[]; zero: P2; h: number; axis: readonly number[]; ground: readonly number[]; sides: readonly Side[]; clear?: P2[][] };
/** The eight pieces by their gates or sides, each a chain of towers and stretches of wall in ring order. */
const PIECES = (old: boolean): readonly Piece[] => [
  {
    id: 'jerusalem_walls', name: 'Стены Старого города', gates: ['damascus'], zero: [-395.3, -477.9], h: 9.6,
    axis: [154, 156, 159, 160, 162, 166, 170, 173, 174, 179, 182, 185],
    ground: [765.1, 764.6, 764, 763.2, 762.4, 761.7, 761, 760.4, 759.8, 759.3, 759, 758.8, 758.9, 759.1, 759.3, 759.7, 760.2, 760.8, 761.5, 762, 762.6, 763.2, 763.8, 764.4, 765, 765.5, 766.1, 766.7, 767.4, 768,
    768.6, 769.2, 770.1, 770.9, 771.7, 772.2],
    sides: [{ wall: [154, 155, 156] }, { tower: [156, 157, 158, 159] }, { wall: [159, 160, 161, 162] }, { wall: [173, 174] }, { tower: [174, 175, 178, 179], box: true }, { wall: [179, 180, 181, 182] }, { tower: [182, 183, 184, 185] }],
  },
  {
    id: 'jerusalem_walls_new_gate', name: 'Новые ворота', gates: old ? [] : ['new'], zero: [-828.5, -287.8], h: 9,
    axis: [185, 186, 189, 190, 191, 192, 195, 196, 197, 199, 200, 201, 202, 203],
    ground: [772.2, 773, 773.9, 774.9, 775.9, 776.8, 777.9, 779, 780.2, 780.7, 780.4, 780.1, 779.8, 779.6, 780.7, 781.9, 782.9, 784, 785.1, 786.1, 787, 787.9, 788.7, 789.3, 789.9, 790.5, 791.1, 791.5, 791.9, 792.1,
    792.3, 792.5, 792.1, 791.7, 791.3, 791.1, 790.6, 790.2, 789.7, 789.2],
    sides: [{ wall: [185, 186] }, { tower: [186, 187, 188, 189] }, { wall: [189, 190, 191, 192, 193, 194, 195, ...(old ? [196, 197, 198] : [[-824.4, -289.3] as P2])], t: 1.7 }, { wall: [...(old ? [] : [[-832.5, -286] as P2]), 198, 199, 200, 201, 202, 203] }],
  },
  {
    id: 'jerusalem_walls_jaffa_gate', name: 'Яффские ворота', gates: ['jaffa'], zero: [-751.9, 32.1], h: 9.6,
    axis: [203, 205, 206, 207, 208, 209, 0, 4],
    ground: [789.2, 788.2, 787.2, 786.1, 784.8, 783.5, 782.8, 781.9, 781.1, 780.7, 780.3, 779.9, 779.5, 779.2, 778.9, 778.7, 778.5, 778.2, 777.9, 777.6, 777.5, 777.3, 777.1, 776.7, 776.4, 776.4, 776.3, 775.9,
    775.6, 775.5, 775.4, 775.3],
    sides: [{ wall: [203, [-879, -209.9]] }, { tower: [203.5, 204, 205], box: true }, { wall: [205, 206, 207, 208, 209, 210] }, ...(old ? [{ wall: [4, 5], h: 5 }] : [])],
  },
  {
    id: 'jerusalem_walls_west', name: 'Западная стена города', gates: [], zero: [-784.1, 329.5], h: 9.6,
    axis: [13, 15, 18, 21, 22, 23, 24, 27, 28, 30],
    ground: [770.2, 769.7, 769.2, 768.8, 768.5, 768.1, 767.8, 767.7, 767.5, 767.4, 767.3, 767.2, 766.7, 766.5, 766.4, 766.4, 766.4, 766.3, 766.2, 767.6, 767.6, 767.6, 767.6, 767.6, 767.4, 767.1, 767, 766.8, 766.5,
    766, 765.5],
    sides: [{ wall: [13, 14, 15, 16, 17, 18] }, { tower: [18, 19, 20, 21], box: true }, { wall: [21, 22, 23, 24] }, { tower: [24, 25, 26, 27] }, { wall: [27, 28] }, { tower: [28, 29, 30, 30.5], up: 2, box: true }],
  },
  {
    id: 'jerusalem_walls_zion_gate', name: 'Сионские ворота', gates: ['zion'], zero: [-632, 474.9], h: 8.8,
    axis: [30, 31, 32, 33, 35, 36, 37, 41, 42, 43, 44, 45, 46],
    ground: [765.5, 767.4, 769.3, 770.9, 772, 773.2, 774.1, 774.7, 775.1, 775.6, 775.6, 775.7, 775.7, 775.5, 775.2, 774.9, 774.5, 773.9, 773.4, 772.8, 772, 771.2, 770.4, 769.3, 768.2, 767.1, 765.9, 764.5, 763,
    761.6, 760.2, 758.7, 758.1, 756.4, 754.7, 753, 751.3, 751.4, 751, 749.3, 747.6, 745.8, 744.2, 742.4, 740.6, 738.7, 738.2],
    sides: [{ wall: [[-792.9, 440.6], 31, 32, 33] }, { wall: [35, 36, 37] }, { tower: [37, 38, 40, 41], box: true }, { wall: [41, 42, 43, 44, 45, 46] }],
    clear: [[[-523, 458], [-498, 458], [-497.5, 484.5], [-523, 484.5]]],
  },
  {
    id: 'jerusalem_walls_dung_gate', name: 'Мусорные ворота', gates: old ? ['dung'] : ['dung', 'tanners'], zero: [-171.8, 333.8], h: 7.6,
    axis: [46, 49, 50, 51, 52, 53, 54, 56, 57, 60, 62, 63, 64, 65, 66, 67, 68, 69, 70],
    ground: [738.2, 738, 739.4, 741.2, 742.8, 744.5, 745.5, 744.9, 745.7, 744.3, 742.9, 741.5, 740, 738.5, 737, 735.4, 735.4, 735.5, 735.6, 735.7, 735.4, 735.1, 732.9, 730.7, 728.7, 727, 725.3, 723.6, 722.4, 721.1,
    719.9, 718.9, 718, 717.1, 716.3, 715.7, 715, 714.3, 714, 713.5, 712.9, 712.4, 711.9, 712.9, 714.6, 716.6, 718.6, 720.6, 722.7, 722.9, 724.3, 724.6, 726.9, 729.7],
    sides: [{ tower: [46, 47, 48, 49], up: 1.6 }, { wall: [49, 50, 51, 52, 53, 54, 56, ...(old ? [] : [57, [-204.4, 333.3] as P2])], h: 8.4, t: 1.7 }, ...(old ? [] : [{ wall: [[-201.6, 333.3] as P2, 60, [-176.4, 333.6] as P2], h: 6.6 }]), { wall: [[-167.2, 333.7], 63, 64, 65, 66, 67, 68, 69, 70], h: 7.2 }],
    clear: [[[-178, 333.5], [-173.6, 333.5], [-173.6, 339], [-178, 339]], [[-356, 392], [-332.5, 392], [-332.5, 414], [-356, 414]], [[-28, 277], [-22, 277], [-22, 283], [-28, 283]]],
  },
  {
    id: 'jerusalem_walls_lions_gate', name: 'Львиные ворота', gates: ['lions'], zero: [205.5, -280], h: 8.8,
    axis: [87, 88, 89, 91, 92, 93, 96, 97, 98, 99, 102, 103, 106, 107, 110, 111, 112, 116],
    ground: [736.4, 736.9, 737.4, 737.4, 737.3, 737.4, 738.2, 738.9, 739.6, 740.6, 741.6, 742.5, 743.5, 744.4, 745.3, 746.2, 746.8, 747.4, 748.2, 749, 749.6, 750.2, 750.7, 751.2, 751.6, 752, 752.3, 752.5, 752.9,
    753, 753, 753.3, 753.2, 753.1, 753.3, 753.4, 753.3, 753.5, 753.7, 753.7],
    sides: [{ wall: [87, 88, 89] }, { wall: [91, 92, 93] }, { tower: [93, 94, 95, 96] }, { wall: [96, 97, 98, 99] }, { tower: [99, 100, 101, 102] }, { wall: [102, 103] }, { tower: [103, 104, 105, 106] }, { wall: [106, 107] }, { tower: [107, 108, 109, 110] }, { wall: [110, 111, 112] }, { tower: [112, 113, 114, 115, 116], up: 2.2, box: true }],
  },
  {
    id: 'jerusalem_walls_herods_gate', name: 'Ворота Ирода', gates: ['herod'], zero: [-60.8, -570.6], h: 9.2,
    axis: [116, 117, 120, 121, 124, 125, 127, 130, 131, 132, 133, 136, 137, 140, 141, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154],
    ground: [753.7, 755, 755.7, 756.4, 757.1, 757.4, 757.6, 757.9, 757.9, 757.9, 757.8, 757.8, 757.7, 757.5, 757.4, 757.4, 757.2, 757.1, 756.6, 756.7, 757.2, 757.6, 757.8, 758.4, 759.1, 759.8, 760.5, 761.3, 762.2,
    763.1, 763.9, 764.6, 765.4, 766.1, 766.7, 767.4, 768, 768.4, 768.9, 769.3, 769.6, 769.8, 770.1, 770.7, 771.3, 771.2, 771.1, 771, 770.6, 770.1, 769.6, 769.2, 768.7, 768.1, 767.8, 767.3, 766.9, 766.3,
    765.6, 765.1],
    sides: [{ wall: [116, 117] }, { tower: [117, 118, 119, 120] }, { wall: [120, 121] }, { tower: [121, 122, 123, 124] }, { wall: [124, 125, 126, 127] }, { tower: [127, 128, 129, 130] }, { wall: [130, 131, 132, 133] }, { tower: [133, 134, 135, 136] }, { wall: [136, 137] }, { wall: [140, 141] }, { tower: [141, 142, 143, 144] }, { wall: [144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154] }],
  },
];

export type WallTower = { ring: P2[]; h: number; lift: number; box: boolean; back: number };
export type WallPiece = { id: string; name: string; zero: P2; level: number; curtains: { wall: Curtain; bends: number[] }[]; towers: WallTower[]; gates: { gate: Gate; frame: GateFrame; lift: number }[]; ground: (x: number, z: number) => number; clear: P2[][]; old: boolean };

/** A stretch's outer face as fortPlan's curtains have it: a point every 11 m at most, the walk straight between places some 40 m apart. */
function stretch(points: readonly P2[], h: number, ground: (x: number, z: number) => number, calm: (x: number, z: number) => number, thick: number = WALL.t): { wall: Curtain; bends: number[] } {
  const line: [number, number, number][] = [], bends: number[] = [];
  // the outside on the left hand
  const p = [...points].reverse();
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], l = Math.hypot(bx - ax, bz - az), long = Math.max(1, Math.round(l / 40)), n = long * Math.max(1, Math.ceil(l / long / 11));
    const crest = (k: number) => calm(ax + (bx - ax) * k / long, az + (bz - az) * k / long) + h;
    for (let j = 0; j < n + (i + 2 === p.length ? 1 : 0); j++) {
      const f = j / n, k = Math.min(long - 1, Math.floor(f * long)), t = f * long - k, x = ax + (bx - ax) * f, z = az + (bz - az) * f;
      if (j % (n / long) === 0) bends.push(line.length);
      line.push([r2(x), r2(z), r2(crest(k) * (1 - t) + crest(k + 1) * t - ground(x, z))]);
    }
  }
  return { wall: { line, t: thick, h, mh: WALL.mh, foot: WALL.foot }, bends };
}

export function wallPiece(id: string, old = false): WallPiece {
  const p = PIECES(old).find((q) => q.id === id)!, here = (q: P2): P2 => [r2(q[0] - p.zero[0]), r2(q[1] - p.zero[1])], spot = (i: number | P2): P2 => typeof i !== 'number' ? i : i === 203.5 ? [-879, -209.9] : i === 30.5 ? [-792.9, 440.6] : T(i);
  const axis = p.axis.map((i) => here(spot(i))), under = groundAlong(axis, 10, p.ground), zero = under(0, 0), ground = (x: number, z: number) => under(x, z) - zero;
  const mean = p.ground.map((_, i) => { const part = p.ground.slice(Math.max(0, i - 2), i + 3); return part.reduce((a, b) => a + b, 0) / part.length; }), even = groundAlong(axis, 10, mean), calm = (x: number, z: number) => even(x, z) - zero;
  const curtains: WallPiece['curtains'] = [], towers: WallTower[] = [], clear: P2[][] = (p.clear ?? []).map((r) => r.map(here));
  for (const s of p.sides) {
    if ('wall' in s) { curtains.push(stretch(s.wall.map((i) => here(spot(i))), s.h ?? p.h, ground, calm, s.t)); continue; }
    // a tower runs on through the wall, a little over the wall's back
    const outer = s.tower.map((i) => here(spot(i))), a = outer[0], b = outer[outer.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, back = 3.4;
    const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], lift = r2(ground(...m));
    towers.push({ ring: [...outer, [r2(b[0] + nx * back), r2(b[1] + nz * back)], [r2(a[0] + nx * back), r2(a[1] + nz * back)]], h: r2(calm(...m) - lift + p.h + (s.up ?? 1.4)), lift, box: s.box ?? false, back: outer.length });
  }
  const gates = p.gates.map((g) => { const gate = { ...GATES(old)[g] }; gate.a = here(gate.a); gate.b = here(gate.b); const frame = gateFrame(gate); return { gate, frame, lift: r2(ground(...frame.o)) }; });
  // what of today's map goes: the band of the wall, the towers and the gates' own houses
  for (const { wall: c } of curtains) { const q = c.line, w = q.map(([x, z], i): [P2, P2] => { const u = q[Math.max(0, i - 1)], v = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]), n: P2 = [(v[1] - u[1]) / d, -(v[0] - u[0]) / d]; return [[r2(x + n[0] * 1.5), r2(z + n[1] * 1.5)], [r2(x - n[0] * 3), r2(z - n[1] * 3)]]; }); clear.push([...w.map((v) => v[0]), ...w.reverse().map((v) => v[1])]); }
  for (const t of towers) clear.push(t.ring);
  for (const { gate: g, frame: f } of gates) { clear.push([f.at(-f.half - 0.3, 1.5), f.at(f.half + 0.3, 1.5), f.at(f.half + 0.3, -g.depth - 0.3), f.at(-f.half - 0.3, -g.depth - 0.3)]); for (const [u0, u1, d0, d1] of g.flank ?? []) clear.push([f.at(u0, d1), f.at(u1, d1), f.at(u1, d0), f.at(u0, d0)]); }
  return { id: p.id, name: p.name, zero: p.zero, level: r2(zero), curtains, towers, gates, ground, clear, old };
}

/** The solids of a gate: its body round the way through, what is over the way, the towers beside it. */
export function gateSolids(g: Gate, f: GateFrame, lift: number): LandmarkSolid[] {
  const out: LandmarkSolid[] = [], top = g.h + g.mh, foot = WALL.foot, w = g.way, add = (ring: P2[], base: number, t = top) => { out.push({ rings: [ring], base, top: t, lift }); }, box = (u0: number, u1: number, d0: number, d1: number): P2[] => [f.at(u0, d1), f.at(u1, d1), f.at(u1, d0), f.at(u0, d0)];
  for (const [u0, u1, d0, d1, h] of g.flank ?? []) add(box(u0, u1, d0, d1), foot, h + g.mh);
  if (g.shut) { add(box(-f.half, f.half, -g.depth, 0), foot); return out; }
  const over = r2(w.spring + w.rise * 0.7);
  if (g.id === 'damascus') for (const s of [-1, 1]) { const m = BRIDGE.u + s * (BRIDGE.half + BRIDGE.thick / 2); add(box(m - BRIDGE.thick / 2, m + BRIDGE.thick / 2, BRIDGE.from, BRIDGE.to), -1.2, BRIDGE.h + 0.3); }
  if (!g.turn) { add(box(-f.half, w.u - w.half, -g.depth, 0), foot); add(box(w.u + w.half, f.half, -g.depth, 0), foot); add(box(w.u - w.half, w.u + w.half, -g.depth, 0), over); return out; }
  // the bend: the wall behind and beyond it in one, the inner corner cut off, the jambs of both mouths
  const { to: s, at: e, wide, ceil } = g.turn, k = wide / 2, near = w.u + s * k, far = w.u - s * k, side = s * f.half, u = (a: number, b: number, d0: number, d1: number) => box(Math.min(a, b), Math.max(a, b), d0, d1);
  add(u(-side, far, -g.depth, 0), foot); add(u(far, side, -g.depth, -e - k), foot);
  add([f.at(near, 0), f.at(side, 0), f.at(side, -e + k), f.at(near + s, -e + k), f.at(near, -e + k + 1)], foot);
  for (const q of [-1, 1]) { const a = w.u + q * w.half, b = w.u + q * k; add(u(a, b, -1.2, 0), foot); add(u(side - s * 1.2, side, ...(q < 0 ? [-e - k, -e - w.half] : [-e + w.half, -e + k]) as [number, number]), foot); }
  add(box(-f.half, f.half, -g.depth, 0), ceil); add(u(near, far, -1.2, 0), over, ceil); add(u(side - s * 1.2, side, -e - k, -e + k), over, ceil);
  return out;
}
export const wallSolids = (p: WallPiece): LandmarkSolid[] => [
  ...p.gates.flatMap(({ gate, frame, lift }) => gateSolids(gate, frame, lift)),
  ...p.towers.map((t): LandmarkSolid => ({ rings: [t.ring], base: WALL.foot, top: r2(t.h + WALL.mh), lift: t.lift })),
  ...p.curtains.flatMap(({ wall }) => curtainSolids({ ...wall, line: wall.line.filter((_, i, all) => i === 0 || i === all.length - 1 || i % 2 === 0 || turns(all, i)) }, p.ground, 60)),
];
/** Whether a stretch bends at its point `i`. */
export const turns = (l: Curtain['line'], i: number) => { if (i <= 0 || i >= l.length - 1) return true; const a = l[i - 1], b = l[i], c = l[i + 1], p = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.hypot(c[0] - b[0], c[1] - b[1]); return Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 0.02 * p * q; };

const SOURCES = [
  'OpenStreetMap relation 5862586 with its ways (barrier=city_wall), read through its public interface: the outer line of the walls with every tower; the gates and the streets through them also from the tiles 14/9795-9796/6664-6665',
  'Wikipedia, Walls of Jerusalem: built 1535-1542 for Suleiman I (work ran about 1537-1541), 4,018 m long, 12 m high and 2.5 m thick on average, 34 towers; Lions\' Gate: 13.7 m high, walls of 5-15 m, four carved cats beside the arch; Jaffa Gate: a gate tower with a bent passage some 6.1 m high and as much wall over it, the breach beside it of 1898; Damascus Gate: two towers, a crowned turret over the arch restored in 2011; Dung Gate: widened in 1952 and 1984-85, 4.5 m high; New Gate: 1887-89, at 790 m; Herod\'s Gate: the front opening of 1875, a rosette',
  'By eye: how high each stretch and tower stands (some 11 m over the ground at its middle, which follows the height data), battlements, loopholes, boxes on brackets, everything carved on the gates',
  'Simplified: the passages of the Damascus and the Lions\' Gate run straight (the Damascus Gate\'s bends twice); the dug-out courts either side of its bridge, with a Roman arch below, are not dug',
];
const GUARD = 1;
export function wallEntry(id: string, old = false): Landmark {
  const p = wallPiece(id, old), collider = wallSolids(p), top = Math.max(...collider.map((s) => s.top)) + 2.4, b = boundsOf(collider, GUARD, top);
  return {
    id, ...(id === 'jerusalem_walls' ? {} : { part: 'jerusalem_walls' }), name: p.name, city: 'Jerusalem', country: 'Jerusalem', anchor: mountPlace(...p.zero), heading: MOUNT_HEADING,
    clear: p.clear[0], clearRings: p.clear.slice(1), bounds: b, dimensionsMeters: [b[3] - b[0], b[4] - b[1], b[5] - b[2]].map((v) => Math.round(v * 10) / 10) as [number, number, number],
    collider, lods: [330, 1100], sourceRefs: SOURCES, assetRequests: [], status: 'review_needed',
  };
}
export const JERUSALEM_WALL_IDS = PIECES(false).map((p) => p.id);
export const JERUSALEM_WALLS_ENTRY: Landmark = wallEntry('jerusalem_walls');
/** The other seven pieces. */
export const JERUSALEM_WALL_PIECES: readonly Landmark[] = JERUSALEM_WALL_IDS.slice(1).map((id) => wallEntry(id));
