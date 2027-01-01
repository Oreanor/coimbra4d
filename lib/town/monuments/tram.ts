import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { eased } from '../paving.ts';
import { clamp, pathOf } from '../walls.ts';

// The electric tramway of 1934 with all its lines. Routes: gaps1-381 (about
// 1929), the lists of lines in Kers and SMTUC; the loop through the Alta by
// Rua de São João, the Arco do Bispo and Rua Abílio Roque opened on 1 July 1934.
// Two tracks: from Almedina to the Arcos do Jardim (1928) and in the Alta
// (1932), but one on the wooded part of the climb (alta-143 to 147); in Avenida
// Sá da Bandeira one in each roadway (gaps1-501). The tracks at Portagem, Praça
// 8 de Maio and Praça da República are traced from the town plan of 1934
// (alta-422, alta-423, coimbra-47), good to 1-2 m. Metres east and south of the
// forum. Elsewhere radii, points and ends of the double track are
// reconstructed. Sources: sites/coimbra-timeline/dossiers/era-details.md
/** `two`: where along the line there are two tracks, metres from its start, or from its end if below nought. `apron`: a cobbled link over the last metres. */
export type Section = {
  line: P[]; two?: [number, number][]; apron?: boolean; /** between the heads, m; none: the metre of the tram */ gauge?: number;
  /** the paint of its posts; none: black */ paint?: string; /** tall thick posts on a shoe of concrete, by themselves, m high */ stout?: { at: P; high: number }[]; /** those of its posts that stand on such a shoe */ shod?: P[];
  /** For the wires (tramWires.ts): posts set out by hand, `bare`: no others; `low`: [x, z, radius, height] where the wire goes down to pass under an arch. */
  posts?: P[]; /** the electric mains on these posts as well (mains1960.ts) */ mains?: 'rows' | 'arms'; /** which of them have a white band */ stops?: P[]; /** places [x, z, radius] with no post but those */ off?: [number, number, number][]; /** posts in an open place between two lines, with a pair of globes each, and where their wires go to */ twins?: { at: P; to: P[] }[]; bare?: boolean; /** the posts painted white */ pale?: boolean | P[]; /** street lamps on arms of those posts */ heads?: P[]; /** those posts hold the wire on an arm over the roadway, as the others do */ arms?: boolean; /** how far off a track may be that hangs from one of them, m; none: 16 */ span?: number; /** trolleybuses went here too, in the sense of the line or along one of their own: how far to the left of it the middle of their two wires hangs at its start and at its end, m */ bus?: { line?: P[]; off: [number, number] }; /** wires from post to post even over one track */ pair?: boolean; /** posts only on the side of this place */ toward?: P; /** and so far from the middle of the track, not at the kerb, m */ beside?: number; low?: [number, number, number, number][];
};
/** The posts with two globes before the garden of Sá da Bandeira: portugal-301 (1935) has them in the middle of the open
 * ground, 38 m from one to the other, and none at the kerbs beside them. How far along they stood is a guess, good to 10 m. */
export const TWINS: NonNullable<Section['twins']> = [{ at: [159, -259], to: [[161, -274.1], [154.8, -243.9]] }, { at: [196, -252], to: [[198.3, -269.2], [190.9, -233.8]] }];
/** The way from a to c round the corner b on a radius of r. */
export function bend(a: P, b: P, c: P, r: number): P[] {
  const u = Math.atan2(b[1] - a[1], b[0] - a[0]), v = Math.atan2(c[1] - b[1], c[0] - b[0]);
  const turn = Math.atan2(Math.sin(v - u), Math.cos(v - u)), side = Math.sign(turn), k = r * Math.tan(Math.abs(turn) / 2);
  const x = b[0] - Math.cos(u) * k - Math.sin(u) * r * side, z = b[1] - Math.sin(u) * k + Math.cos(u) * r * side;
  const n = Math.max(1, Math.ceil(Math.abs(turn) / 0.1));
  return Array.from({ length: n + 1 }, (_, i): P => { const t = u + turn * i / n; return [x + Math.sin(t) * r * side, z - Math.cos(t) * r * side]; });
}
const back = (line: readonly P[]) => [...line].reverse();
/** From a to b along the street, whichever way it is drawn and however many points it has in this slice. */
export function along(line: readonly P[], a: P, b: P): P[] {
  const path = pathOf(line), from = path.nearest(a).s, to = path.nearest(b).s, lo = Math.min(from, to) + 2.5, hi = Math.max(from, to) - 2.5;
  let s = 0;
  const kept = line.filter((p, i) => { if (i) s += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); return s > lo && s < hi; });
  return [a, ...(from < to ? kept : kept.reverse()), b];
}
// Corners shared by two streets: the first ends where the bend does, the second starts there.
const SANTA_CRUZ = bend([-290.9, -238], [-292, -263.4], [-208.7, -278.2], 15);
// where the two tracks of Rua Alexandre Herculano begin: the middle, the western, the eastern
const HERCULANO: P = [510.25, 22], WEST: P = [509.02, 21.91], EAST: P = [511.48, 22.09];
// where the tracks of the two roadways of Avenida Sá da Bandeira come into Praça da República
const SOUTH: P = [450, -46.99], NORTH: P = [452, -105.97];
// and where the double track of Rua Olímpio Nicolau parts for them
const UPPER: P = [27.25, -291.02], LOWER: P = [26.95, -288.58];
const AZEVEDO = bend([590, -96.8], [970.2, -267.9], [998, -342.7], 18);
export const ALTA = bend([54.4, -42.6], [31.8, -145], [72.2, -174.9], 14);
const MILITAR = bend([98.7, -283.9], [120.8, -281], [111.6, -318], 14), CONCHADA = bend([-215.6, -543.8], [-223.6, -580.1], [-198.7, -578], 13), CALHABE = bend([1315, 800], [1314.8, 836.5], [1251.5, 818.4], 14);
// before the river wing of the station, not up to its steps: gaps1-337, 1954
const AMEIAS = bend([-517, 63.2], [-519.4, 59.2], [-540, 52], 12);
const TOWN: P = [0, 0];
// at the start of Estrada da Beira the track lay on the river side of the road, then crossed to its town side (alta-422)
const BEIRA: P[] = [[20, 557], [40.5, 576], [54, 586.5], [63.5, 596], [73.5, 607], [83.5, 615.5], [91.5, 620.5], [100.5, 624], [108.5, 627], [114.5, 631], [123.5, 640.5], [133.5, 651], [143.3, 661.3], [157.5, 680], [173.7, 700], [190.5, 730], [203.3, 754.1]];
// along the avenue between the two rows of planes, the railway 3-4 m nearer to the park (alta-422; delcampe-2009695253)
const ALAMEDA: P[] = [[-288, 266.5], [-280, 274.3], [-272, 282.8], [-262, 292.6], [-98.8, 445.2], [-55.8, 485.7], [-26.8, 512.2], [0, 538]];
/** The railway to Lousã where it ran in the paving, from the town station along the quay to Portagem (commons-102, 1924; alta-422, 1934); no wires over it. */
export function trainSections({ id }: Pick<Street, 'id'>): Section[] {
  switch (id) {
    case 'avenida-emidio-navarro-oeste':
      return [{ gauge: 1.668, line: [[-529.2, 73.2], [-519, 82.3], [-507, 92.2], [-495.5, 100.2], [-483.8, 109], [-451.8, 134.4], [-409.7, 168.7], [-376, 195.4], [-355, 212.5]] }];
    case 'largo-da-portagem-1875':
      return [{ gauge: 1.668, line: [[-355, 212.5], [-338, 227.7], [-330, 234.5], [-320, 243]] }];
  }
  return [];
}
/** Line 2 over the bridge of Água de Maias, which lays these rails itself (maiasBridge.ts); [x, z] of the map. */
export const MAIAS_TRACK: P[] = [[-1016, -1023], [-1056, -1095], ...bend([-1056, -1095], [-1096, -1167], [-1101.5, -1182], 25), [-1101.5, -1182]];
/** The tracks in a street, by its id; none in the others. */
export function tramSections({ id, line }: Pick<Street, 'id' | 'line'>): Section[] {
  switch (id) {
    // Estação Nova – Portagem – Praça 8 de Maio, all lines but 2
    case 'largo-das-ameias':
      return [{ line: [[-540, 52], ...back(AMEIAS), [-517, 63.2]], posts: [[-543.6, 52.4]] }];
    case 'avenida-emidio-navarro-oeste':
      return [{ line: along(line, [-517, 63.2], [-352.9, 207.8]), toward: TOWN }]; // commons-102: the pole on the pavement of the hotel
    case 'largo-da-portagem-1875': // round Aguiar's plinth on both sides, and straight on for Estrada da Beira
      return [
        { line: [[-352.9, 207.8], ...bend([-352.9, 207.8], [-311.05, 242.96], [-302.94, 174], 28), [-302.94, 174]], posts: [[-299.2, 208], [-312.3, 199.8]] },
        { line: [[-352.9, 207.8], [-310, 244.5], ALAMEDA[0]], posts: [[-334, 219.4]] },
        { line: [[-306, 200], ...bend([-306, 200], [-307, 208.5], [-314.6, 224.1], 25), ...bend([-307, 208.5], [-314.6, 224.1], [-314.6, 239.98], 22), ...bend([-314.6, 224.1], [-314.6, 239.98], [-296, 258.5], 22), ALAMEDA[0]], posts: [[-302.5, 234.5]] },
        { line: [[-380, 186.22], ...bend([-380, 186.22], [-362, 200.89], [-301.71, 163.5], 28), ...bend([-362, 200.89], [-301.71, 163.5], [-298.42, 136.4], 25), [-298.42, 136.4]], posts: [[-323.6, 184.4], [-340, 195.6], [-339, 177.2]] },
      ];
    case 'rua-ferreira-borges':
      return [{ line: [...back(line.slice(2)), [-282.9, -23], [-282.95, -30]], two: [[178, Infinity]] }];
    case 'rua-visconde-da-luz':
      return [{ line: [[-282.95, -30], [-283, -35], [-284.4, -41], [-286.6, -110], [-287.9, -170], [-287.85, -182.7]], two: [[-Infinity, Infinity]] }];
    case 'praca-8-de-maio':
      return [
        { line: [[-287.85, -182.7], [-288.9, -200], [-290.55, -224.6], [-290.9, -238], ...SANTA_CRUZ], two: [[-Infinity, Infinity]], posts: [[-303.5, -240]] },
        { line: [[-291.92, -230], [-291.75, -235], [-290.3, -241.8], [-290.06, -247]], bare: true }, // from one track to the other
      ];
    // line 2: Praça 8 de Maio, from the loop where its cars waited, – Estação Velha, and the shed of 1928 in the old gasworks
    case 'rua-da-sofia': {
      // (the plan of 1934 lies some 2 m too far north-west here: monuments/maioSquare.ts)
      const [a, b, c, d, e]: P[] = [[-289.12, -183.3], [-295.9, -198], [-295.9, -209.5], [-291.1, -221], [-292.05, -235]], on: P = [-315, -275.7];
      return [{ line: [[-289.1, -176], ...bend([-289.1, -176], a, b, 24), ...bend(a, b, c, 24), ...bend(b, c, d, 19), ...bend(c, d, e, 20), ...bend(d, e, on, 19), on, [-559.9, -631.8], [-570.4, -642.3]] }];
    }
    case 'rua-da-figueira-da-foz-1845':
      return [{ line: along(line, [-570.4, -642.3], line.at(-1)!) }];
    // over the bridge of Água de Maias it lays them itself (maiasBridge.ts), and from there they go on to the old station
    case 'estrada-do-porto':
      return [{ line: along(line, line[0], [-1173.6, -1632]) }];
    case 'caminho-de-santa-justa':
      return [{ line: [[-548.6, -615.4], [-559.9, -631.8], ...bend([-559.9, -631.8], [-575.3, -647.2], [-619, -598], 12), [-619, -598], ...bend([-619, -598], [-640.5, -568.1], [-650, -575], 11), [-650, -575]] }];
    // Praça 8 de Maio – Praça da República – Arcos do Jardim: lines 1, 3, 4, 6
    case 'rua-olimpio-nicolau-rui-fernandes-1889':
      return [
        { line: along(line, SANTA_CRUZ.at(-1)!, [27.1, -289.8]), two: [[-Infinity, Infinity]] },
        // line 5 leaves for Montes Claros by the Manutenção Militar
        { line: [UPPER, [48.5, -288.41], [98.7, -283.9], ...MILITAR] },
        { line: [[98.7, -283.9], [124.6, -278.9]] },
      ];
    case 'avenida-sa-da-bandeira-head':
      return [{ line: [LOWER, ...bend(LOWER, [36.5, -287.41], [60, -271.5], 20), ...back(line.slice(1, -2)), line[0]], pair: true }];
    case 'avenida-sa-da-bandeira-sul':
      return [{ line: along(line, line[1], SOUTH), pair: true }];
    case 'avenida-sa-da-bandeira-norte':
      return [{ line: along(line, [124.6, -278.9], NORTH), pair: true, twins: TWINS }];
    case 'praca-da-republica': { // round the garden in the middle; no track on its west side
      const w: P = [473.5, -17], sw: P = [510.82, -2.05], se: P = [513.41, -3.54], e: P = [557.8, -14], ne: P = [558.9, -84.47], n: P = [472, -91.52], out: P = [564.2, -84.04], up: P = [590, -96.8];
      return [
        { line: [SOUTH, ...bend(SOUTH, [463, -37.25], w, 20), ...bend([463, -37.25], w, sw, 20), ...bend(w, sw, WEST, 16), WEST], posts: [[463.5, -24], [497.5, -14.4]] },
        { line: [NORTH, ...bend(NORTH, n, out, 40), ...bend(n, out, up, 40), up], posts: [[464, -88], [495, -79.3], [528, -79.3]] },
        { line: [[533, -86.57], ...bend([533, -86.57], ne, e, 17), ...bend(ne, e, se, 22), ...bend(e, se, EAST, 15), EAST], posts: [[562.6, -62], [561.4, -28], [524, -14.3]] },
        { line: [[558.49, -58], ...bend([558.49, -58], [558.85, -81.45], up, 20), up] },
        { line: [[484, -12.79], [493, -9.2], [503, -6.5], [513, -5.3], [523, -5.8], [540, -9.8]] },
      ];
    }
    case 'rua-alexandre-herculano':
      // Round the small island of houses at the Arcos do Jardim. One track
      // continues up São Bento, the other goes on under the aqueduct.
      return [{ line: [...along(line, HERCULANO, [495.4, 219]), [497.5, 238], ...bend([497.5, 238], [500, 265], [480, 260.4], 10), [480, 260.4], [469, 255.65], [463.5, 256.5]], two: [[-Infinity, -35]], apron: true }];
    // line 1, up to the University
    case 'rua-de-sao-bento': // two tracks between the houses of the Ladeira do Castelo, one under the trees
      return [{ line: [...line], two: [[-Infinity, 76]] }];
    case 'largo-do-castelo':
      return [{ line: [[189, 101], [195, 98.4], ...bend([195, 98.4], [210.5, 85.02], [216.5, 89], 9.6), [216.5, 89]], two: [[-Infinity, Infinity]], posts: [[205.5, 82.5]] }];
    case 'rua-larga-velha':
      return [
        { line: [[25, 141.65], ...line.slice(1)], two: [[62, Infinity]] },
        { line: [[84, 130.9], ...bend([84, 130.9], [70.8, 133.6], [69, 96], 11), [69, 96]] },
      ];
    // and back by the Museum
    case 'rua-de-sao-joao-velha':
      // before São João the rails are laid off the photograph of 1933-37 (alta-46, its camera worked out, ticket 1048): nearer to the church than the middle of the street
      return [{ line: [[69, 96], [67.7, 52], [67.4, 46], [66.9, 40.5], [66.2, 36], [65.4, 31], [64.5, 25.5], [63.9, 20], [63.5, 15], [63.3, 9], [63.1, 3], [62.5, -2.5], [61.7, -8], [60.9, -13.5], [60, -19], [59.1, -23.2], [58.2, -27], [57.2, -31], [56.2, -35], [55.1, -39], [54, -43]], low: [[57.13, -29.82, 5.2, 4.45]], posts: [[59.8, 23.9]], stops: [[59.8, 23.9]], off: [[69.4, 28.2, 14]] }]; // the post by the steps of the church, with a white band, off the same photograph; it shows no other near
    case 'rua-dos-apostolos':
      return [{ line: [[54, -43], ...ALTA] }];
    case 'rua-abilio-roque':
      return [{ line: [...along(line, ALTA.at(-1)!, [255.1, -124.7]), ...bend([255.1, -124.7], [351.5, -46.4], [390.4, -91.7], 11), ...bend([351.5, -46.4], [390.4, -91.7], [340, -129.4], 12), [340, -129.4]] }];
    // line 4: Celas – Olivais
    case 'rua-lourenco-de-almeida-azevedo':
      return [{ line: [...along(line, [590, -96.8], AZEVEDO[0]), ...AZEVEDO.slice(1)] }];
    case 'rua-augusto-rocha':
      return [
        { line: along(line, AZEVEDO.at(-1)!, [1051.8, -473.1]) },
        { line: [[1040, -443.5], [1047, -461.1], ...bend([1047, -461.1], [1062.9, -501], [1017.1, -484.5], 12), [1035, -490.7], [1008, -488.6], [985.2, -491.4], [962, -488.2]], bare: true },
      ];
    case 'largo-da-cruz-de-celas':
      return [
        { line: [[962, -488.2], [985.2, -491.4], [1008, -488.6], [1035, -490.7], [1052, -497], [1076, -520.6], [1085, -535.4]] },
        { line: [[1051.8, -473.1], [1060.5, -495], [1076, -520.6]] },
      ];
    case 'caminho-dos-olivais': case 'caminho-dos-olivais-1900': case 'caminho-dos-olivais-1960':
      return [{ line: [...along(line, [1076, -520.6], [1570, -840.6]), [1586, -843], [1603, -839.5], [1613.2, -841.1], [1628, -847.6]] }];
    case 'caminho-dos-olivais-igreja-1900': // to the foot of the church of Santo António
      return [{ line: along(line, [1628, -847.6], [1758.2, -926.5]) }];
    // line 5: Montes Claros, with a passing loop by the slaughterhouse (gaps1-315)
    case 'rua-da-manutencao-militar':
      return [{ line: along(line, MILITAR.at(-1)!, [18.8, -355.9]) }];
    case 'rua-de-saragoca':
      return [{ line: [...along(line, [18.8, -355.9], [-215.6, -543.8]), ...CONCHADA] }];
    case 'rua-doutor-antonio-jose-de-almeida':
      return [{ line: along(line, CONCHADA.at(-1)!, [-17.2, -489.6]) }];
    case 'rua-antonio-jose-de-almeida':
      return [{ line: along(line, [-17.2, -489.6], line.at(-1)!) }];
    case 'rua-antonio-jose-de-almeida-2': // wider from here on (ticket 1271)
      return [{ line: along(line, line[0], [962, -488.2]), two: [[58.5, 143.5]] }];
    // line 3, Penedo da Saudade and Cumeada
    case 'avenida-marnoco-e-sousa':
      return [{ line: [[519, 596], ...bend([519, 596], [528.9, 644.5], [655, 571.2], 12), ...along(line, [566, 623], [951.9, 262.9]), [959.7, 250.2], [968, 233.5]] }];
    case 'avenida-dias-da-silva':
      return [{ line: [...along(line, [968, 233.5], [1590, -818.6]), [1597, -827.2], [1613.2, -841.1], [1628, -847.6]] }];
    // line 6, round by Calhabé
    case 'alameda-do-jardim-botanico':
      return [{ line: [[486.5, 261.9], ...bend([486.5, 261.9], [464.6, 257], [459.2, 288.6], 13), ...along(line, [457.7, 298.9], [529.6, 647.4])] }];
    case 'rua-de-sao-jose':
      return [{ line: along(line, [529.6, 647.4], [590.7, 693.9]) }];
    case 'rua-dos-combatentes':
      return [{ line: along(line, [590.7, 693.9], [1294, 645.1]) }];
    case 'rua-dos-combatentes-south-1932':
      return [{ line: [...along(line, [1294, 645.1], [1315, 800]), ...CALHABE] }];
    case 'estrada-da-beira-1855':
      return [{ line: [...BEIRA, ...along(line, [219.44, 788.8], CALHABE.at(-1)!)] }];
    case 'alameda-emidio-navarro-1888':
      return [{ line: [...ALAMEDA, BEIRA[0]], toward: TOWN, beside: 2.2 }]; // delcampe-2009695253: poles with an arm between the track and the trees
    case 'rua-da-alegria-1778': // out of the depot, where four tracks run together, and towards the town
      return [{ line: [[45.9, 494.6], ...bend([45.9, 494.6], [47.6, 513.4], [5, 543], 10), ...bend([47.6, 513.4], [5, 543], [-26.8, 512.2], 12), [-12, 526.45]] }];
  }
  return [];
}

const UP = v3(0, 1, 0);
const ease = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

/** Half the distance between the middles of the two tracks: nought where there is one; they part and meet over some 20 m. */
export function spread({ two = [] }: Section, length: number): (s: number) => number {
  const from = (s: number) => (s < 0 && s > -Infinity ? length + s : s);
  return (s) => 1.23 * Math.max(0, ...two.map(([a, b]) => ease((s - from(a)) / 21) * ease((from(b) - s) / 21)));
}

/** A metre between the inside edges of the heads, or the section's gauge. A black flangeway is cut
 * into the paving beside each rail. Follow the actual street surface, including
 * junctions, rather than a constant gradient between stops. */
export function tramRails(kit: MeshKit, section: Section, ground: Ground, surface: Ground, detail: Detail) {
  if (detail === 2) return;
  const path = pathOf(eased(section.line, 10)), length = path.length;
  const ss = path.cuts(0, length, detail ? 3.75 : 1.4);
  const gap = spread(section, length), halfGauge = (section.gauge ?? 1) / 2;
  const tracks = ss.some(gap) ? [-1, 1] : [0];
  // Match the rails at the edge of a square even where the square and the street
  // are drawn at different heights. A short cobbled link closes the unpaved
  // gap in the 1934 street survey at the east end of Estrada de Santana.
  const level = (s: number, x: number, z: number) => {
    const apron = section.apron ? ease((length - s - 5) / 8) * ease((s - length + 57) / 7) : 0;
    const nearEnd = Math.min(s, length - s);
    const lift = (detail ? 0.23 : 0.082) + (detail ? 0.127 : 0.077) * ease((26 - nearEnd) / 12);
    return Math.max(surface(x, z), ground(x, z) + lift + apron * 0.15);
  };
  const rows = ss.map((s) => ({ s, p: path.spot(s), half: gap(s) }));
  if (section.apron) {
    kit.material = 'cobbles';
    const cross = ({ p, s }: typeof rows[number], u: number) => {
      const x = p.x + p.nx * u, z = p.z + p.nz * u;
      return v3(x, level(s, x, z) - 0.01, z);
    };
    for (let i = 1; i < rows.length; i++) {
      const a = rows[i - 1], b = rows[i];
      if (b.s < length - 56 || a.s > length - 5) continue;
      for (const u of [-2, -1, 0, 1]) kit.quad(cross(a, u), cross(b, u), cross(b, u + 1), cross(a, u + 1), UP);
    }
  }
  for (const track of tracks) for (const sign of [-1, 1]) {
    const rail = rows.map(({ p, half, s }) => {
      const centre = track * half + sign * (halfGauge + 0.03);
      const h = level(s, p.x + p.nx * centre, p.z + p.nz * centre);
      const edge = (d: number) => {
        const u = centre + sign * d;
        return v3(p.x + p.nx * u, h + (detail ? 0.05 : 0.038), p.z + p.nz * u);
      };
      return [edge(-0.085), edge(-0.03), edge(0.03)];
    });
    // A ridge between samples can stick through the metal on the steep climb.
    for (let i = 1; i < ss.length; i++) {
      const a = rail[i - 1][1], b = rail[i][1];
      const rise = level((ss[i - 1] + ss[i]) / 2, (a.x + b.x) / 2, (a.z + b.z) / 2) + 0.014 - (a.y + b.y) / 2;
      if (rise > 0) for (const k of [i - 1, i]) for (const p of rail[k]) p.y += rise;
    }
    for (let i = 1; i < ss.length; i++) {
      if (track === 1 && !rows[i - 1].half && !rows[i].half) continue;
      const a = rail[i - 1], b = rail[i];
      kit.material = 'iron';
      kit.quad(a[0], b[0], b[detail ? 2 : 1], a[detail ? 2 : 1], UP);
      if (!detail) {
        kit.material = 'lead';
        kit.quad(a[1], b[1], b[2], a[2], UP);
      }
    }
  }
}
