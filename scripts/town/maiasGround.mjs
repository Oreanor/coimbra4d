// The meadow at the mouth of the valley of Coselhas before the avenue and the roundabout of the Casa do Sal: today's relief has their made ground there, up to 3 m over the
// fields on either side, and the bridge of Água de Maias stood in it to its roadway. Taken off in every year before the avenue: the land is no higher than a line from the fields
// west of it to the meadow east of it, which the relief of the same year has. The brook is cut in where it still runs (laser survey of 2024).
// (ticket 1124, sites/coimbra-timeline/dossiers/ponte-de-agua-de-maias.md)
import { WIDENED } from '../../lib/town/monuments/maiasBridge.ts';

export const MAIAS_BOX = [-1210, -1310, -985, -1030], MAIAS_UNTIL = 1942;
/** the fields the made ground lies between, west and east, and the brook from the meadow to the plain */
export const WEST = [-1205, -1130], EAST = [-985, -1130];
export const BROOK = [[-1020, -1155], [-1041, -1139], [-1077, -1132], [-1171, -1114], [-1216, -1104]];
const RING = [[-1200, -1045], [-1120, -1040], [-1040, -1052], [-1000, -1060], [-992, -1120], [-1000, -1185], [-1036, -1208], [-1060, -1240], [-1096, -1284], [-1112, -1305], [-1200, -1305]];
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const off = ([px, pz], [qx, qz], x, z) => { const l = (qx - px) ** 2 + (qz - pz) ** 2, t = Math.min(1, Math.max(0, ((x - px) * (qx - px) + (z - pz) * (qz - pz)) / l)); return Math.hypot(x - px - (qx - px) * t, z - pz - (qz - pz) * t); };
const inside = (x, z) => RING.reduce((is, [ax, az], i) => { const [bx, bz] = RING[(i + 1) % RING.length]; return (az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax ? !is : is; }, false);
const edge = (x, z) => Math.min(...RING.map((p, i) => off(p, RING[(i + 1) % RING.length], x, z)));

/** Where the brook of Coselhas runs on to the river: it did so before the river had its straight bed, too. */
export const maiasBrook = (x, z) => x > -1310 && x < -850 && z > -1240 && z < -1080;

/** The height of a point of the relief, where it would else be `h`; `west` and `east`: that of the same relief at WEST and EAST. */
export function maiasGround(x, z, h, year, west, east) {
  if (!inside(x, z)) return h;
  const t = Math.min(1, Math.max(0, (x - WEST[0]) / (EAST[0] - WEST[0]))), field = west + (east - west) * t + 1.2 * smooth(-1180, -1290, z);
  // the high road that went on to the station keeps the made ground it has in the relief
  const kept = year >= WIDENED ? 1 - smooth(7, 20, Math.min(off([-1096, -1172], [-1114.5, -1263.6], x, z), off([-1114.5, -1263.6], [-1124.5, -1336], x, z))) : 0;
  const brook = Math.min(...BROOK.slice(1).map((q, i) => off(BROOK[i], q, x, z))), low = field - 1.3 * (1 - smooth(1.5, 8, brook));
  return h > low ? h + (low - h) * smooth(0, 14, edge(x, z)) * (1 - kept) : h;
}
