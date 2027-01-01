// Fits the streets between the houses they run through: the outlines of the houses are known to half a metre, the widths of the streets are mostly read off a plan by eye.
// A lane is drawn from wall to wall, narrower and wider as it goes (`room`, lib/town/paving.ts); a broad street with pavements keeps one width, a little less where houses stand in it.
import { courseOf, pavingOf, roomOf } from '../../lib/town/paving.ts';

/** what a lane keeps at the least, m: less, and it goes under a house or through it, and nothing is changed; how far to each side a tight place is felt, m */
const LEAST = 0.8, AROUND = 2; // (the becos of the low town are a metre wide in places)
/** a street with pavements loses no more than this share of its width */
const MOST = 0.25;
/** where that is not enough it goes round the house: how far aside, m, and how many metres along for one aside */
const ASIDE = 2.6, BEND = 14;
export const footOf = (h) => { if (h.outline) return h.outline; const a = h.turn * Math.PI / 180, nx = Math.sin(a), nz = -Math.cos(a), t = [-nz, nx], w = h.w / 2, [x, z] = h.at; return [[x + t[0] * w, z + t[1] * w], [x - t[0] * w, z - t[1] * w], [x - t[0] * w - nx * h.d, z - t[1] * w - nz * h.d], [x + t[0] * w - nx * h.d, z + t[1] * w - nz * h.d]]; };

// The Calçada passes below the room. Its piers alone occupy the street.
export function monumentFeet(m) {
  const [w, d] = m.size;
  if (m.kind !== 'archHouse') return [footOf({ ...m, w, d })];
  const opening = Number(m.look.way), a = m.turn * Math.PI / 180;
  const ux = -Math.cos(a), uz = -Math.sin(a);
  return [-1, 1].map(side => {
    const x = side * (w + opening) / 4;
    return footOf({ at: [m.at[0] + x * ux, m.at[1] + x * uz], turn: m.turn, w: (w - opening) / 2, d });
  });
}

// The surveyed Calçada profile describes the open street. At its foot,
// fit the last few metres between the two piers after restoring that profile.
export function throughPortagem(streets, monuments) {
  const gate = monuments.find(m => m.kind === 'archHouse');
  if (!gate) return streets;
  return streets.map(way => {
    if (way.id !== 'rua-ferreira-borges-1392') return way;
    const path = courseOf(way), read = roomOf(way), front = path.nearest(gate.at).s;
    const a = gate.turn * Math.PI / 180, ux = -Math.cos(a), uz = -Math.sin(a);
    const half = Number(gate.look.way) / 2 - .16;
    const start = Math.floor(front - gate.size[1] - .5), end = Math.ceil(front + .6);
    const cuts = new Set(way.room?.filter((_, i) => i % 3 === 0) ?? [0, path.length]);
    for (const s of [start - 3, start, end, end + 3]) cuts.add(s);
    const cm = n => Math.round(n * 100) / 100;
    const room = [...cuts].sort((a, b) => a - b).flatMap(s => {
      const { mid, share } = read?.(s) ?? { mid: 0, share: 1 };
      const w = share * way.width / 2;
      const blend = 1 - Math.max(start - s, s - end, 0) / 3;
      if (blend <= 0) return [s, cm(mid - w), cm(mid + w)];
      const p = path.spot(s), dot = ux * p.nx + uz * p.nz;
      const axis = ((gate.at[0] - p.x) * ux + (gate.at[1] - p.z) * uz) / dot;
      const left = mid - w, right = mid + w;
      return [s, cm(left + blend * Math.max(0, axis - half - left)), cm(right + blend * Math.min(0, axis + half - right))];
    });
    return { ...way, room };
  });
}

/** The stretches between the houses on a line across a way, from -half to half. */
function gapsAt(rings, p, half) {
  const taken = [];
  for (const ring of rings) {
    // where the line across goes in and out of the house
    const cuts = [];
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = [ring[j][0] - p.x, ring[j][1] - p.z], b = [ring[i][0] - p.x, ring[i][1] - p.z], da = a[0] * p.tx + a[1] * p.tz, db = b[0] * p.tx + b[1] * p.tz; if ((da > 0) === (db > 0)) continue; const t = da / (da - db); cuts.push((a[0] + (b[0] - a[0]) * t) * p.nx + (a[1] + (b[1] - a[1]) * t) * p.nz); }
    cuts.sort((a, b) => a - b); for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i] < half && cuts[i + 1] > -half) taken.push([cuts[i], cuts[i + 1]]);
  }
  taken.sort((a, b) => a[0] - b[0]); let at = -half; const gaps = [];
  for (const [a, b] of [...taken, [half, half]]) { if (a > at) gaps.push([at, a]); at = Math.max(at, b); }
  return gaps;
}
/** The widest of them. */
const gapAt = (rings, p, half) => gapsAt(rings, p, half).reduce((best, g) => (g[1] - g[0] > best[1] - best[0] ? g : best), [0, 0]);
/** A street led round the houses that still stand on its roadway (`road`: half of that), where there is ground on the other side; its ends stay. */
function roundHouses(way, path, about, road, isCurrentIsabel=false) {
  // Keep the kerb clear at the Passos and the pointed plot at the fork.
  const isabel=isCurrentIsabel && way.width===10.5 &&
    JSON.stringify(way.line.slice(9,12))==='[[-939.8,669.7],[-877.8,744.1],[-872.7,751.8]]';
  const n = Math.max(2, Math.ceil(path.length)), step = path.length / n, seen = road + ASIDE, right = new Float64Array(n + 1), left = new Float64Array(n + 1); let any = false;
  for (let i = 1; i < n; i++) {
    const p = path.spot(i * step);
    const r = isabel && p.x>-928 && p.x<-843 && p.z>686 && p.z<745 ? road+.55 : road;
    const ways = gapsAt(about(p.x, p.z, seen + 1), p, seen).filter(([a, b]) => b - a > road).map(([a, b]) => (b - a < r * 2 ? (a + b) / 2 : Math.min(Math.max(0, a + r), b - r))).filter((u) => Math.abs(u) <= ASIDE).sort((a, b) => Math.abs(a) - Math.abs(b));
    if (!ways.length || Math.abs(ways[0]) < 0.1) continue;
    const u = Math.sign(ways[0]) * Math.min(Math.abs(ways[0]), Math.min(i, n - i) * step / BEND * 2); (u > 0 ? right : left)[i] = Math.abs(u); any = true;
  }
  if (!any) return way;
  for (const side of [right, left]) { for (let i = 1; i <= n; i++) side[i] = Math.max(side[i], side[i - 1] - step / BEND); for (let i = n - 1; i >= 0; i--) side[i] = Math.max(side[i], side[i + 1] - step / BEND); side[0] = side[n] = 0; }
  const line = [way.line[0]], every = Math.max(1, Math.round(4 / step));
  for (let i = every; i < n - every / 2; i += every) { const p = path.spot(i * step), u = right[i] - left[i]; line.push([Math.round((p.x + p.nx * u) * 10) / 10, Math.round((p.z + p.nz * u) * 10) / 10]); }
  return { ...way, line: [...line, way.line.at(-1)] };
}

// Avenida Fernão de Magalhães, 2026: how far its roadway lies to the right of the traced line, going north, [m along, m aside].
// Kerbs of the orthophoto of 2025; in the shade of no. 15 Street View of September 2026, scaled by the 19.8 m from wall to wall.
const MAGALHAES = [[130, 0], [148, -1.7], [192, -1.6], [212, 0], [285, 0], [300, 0.9], [322, 0.9], [330, -0.1], [353, -0.1], [368, 1], [390, 1.6], [425, 1.9], [482, 2], [500, 1.1], [516, 0]];
export function besideMagalhaes(way, year) {
  if (year !== 2026 || way.id !== 'avenida-fernao-de-magalhaes') return way;
  const path = courseOf(way), last = MAGALHAES.length - 1;
  // The width comes of the houses beside it (19.9 m): when they or the traced line have changed, the kerbs have to be measured again.
  if (Math.abs(way.width - 19.9) > 0.5 || Math.abs(path.length - 556) > 6) { console.warn(`Avenida Fernão de Magalhães: ширина ${way.width}, длина ${Math.round(path.length)} м вместо 19,9 и 556, сдвиг проезда не применён (№1110).`); return way; }
  const aside = (s) => { if (s <= MAGALHAES[0][0] || s >= MAGALHAES[last][0]) return 0; const i = MAGALHAES.findIndex(([at]) => at > s), [a, u] = MAGALHAES[i - 1], [b, v] = MAGALHAES[i]; return u + (v - u) * (s - a) / (b - a); };
  const round = (n) => Math.round(n * 100) / 100;
  return { ...way, line: way.line.map((p) => { const { s } = path.nearest(p), u = aside(s), at = path.spot(s); return u ? [round(p[0] + at.nx * u), round(p[1] + at.nz * u)] : p; }) };
}

export function fitted(streets, houses, year) {
  const cell = 24, grid = new Map(), boxes = houses.map((h) => { const ring = footOf(h), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]); return { ring, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] }; });
  for (const b of boxes) for (let i = Math.floor(b.box[0] / cell); i <= b.box[2] / cell; i++) for (let j = Math.floor(b.box[1] / cell); j <= b.box[3] / cell; j++) { const k = `${i}/${j}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); }
  const about = (x, z, by) => { const out = new Set(); for (let i = Math.floor((x - by) / cell); i <= (x + by) / cell; i++) for (let j = Math.floor((z - by) / cell); j <= (z + by) / cell; j++) for (const b of grid.get(`${i}/${j}`) ?? []) if (b.box[0] < x + by && b.box[2] > x - by && b.box[1] < z + by && b.box[3] > z - by) out.add(b.ring); return [...out]; };
  return streets.map((way) => {
    if (way.kind === 'square' || way.kind === 'bridge' || way.kind === 'steps' || way.line.length < 2) return way;
    const side = pavingOf(way, year).side ?? 0, half = way.width / 2, path = courseOf(way), n = Math.max(1, Math.ceil(path.length)), raw = Array.from({ length: n + 1 }, (_, i) => { const p = path.spot(path.length * i / n); return gapAt(about(p.x, p.z, half + 1), p, half); });
    // The upper court opens out beyond the narrow passage (see ends.mjs).
    if (year===2026 && way.id==='rua-particular-a-travessa-de-montarroio' && way.width===3.2) {
      const start = path.nearest(way.line.at(-2)).s;
      for (let i=0;i<=n;i++) {
        const s = path.length*i/n;
        if (s<=start) continue;
        const p=path.spot(s), w=Math.min(6.5,half+(s-start)*.9);
        raw[i]=gapAt(about(p.x,p.z,w+1),p,w);
      }
    } else if (raw.every(([a, b]) => a < -half + 0.05 && b > half - 0.05)) return way;
    if (side) {
      // The centre of the north block was traced west of the zebra
      // crossing, leaving the western kerb in 8180 and 5057. Fit the
      // surveyed eastward offset only after placing the street frontage.
      if (year===2026 && way.id==='rua-carlos-alberto-pinto-de-abreu' && way.width===13 &&
            JSON.stringify(way.line.slice(2,6))==='[[-837.2,709.4],[-853.1,830.3],[-863.6,892.7],[-866.8,942.4]]' &&
          houses.some(h=>h.seed===1262083910 && h.outline?.[0]?.[0]===-850.4)) {
        const offset=(z,by)=>[-837.2-(z-709.4)*15.9/120.9+by,z].map(v=>Math.round(v*100)/100);
        const line=[...way.line.slice(0,2),offset(709.4,.74),offset(747,1.3),offset(768,1.7),
          offset(778,2.52),offset(800,2.52),offset(812,1.75),offset(830.3,1.55),
            // Return to the centre markings beyond the crossing at 3982.
            [-855.52,850],way.line[4],[-865.5,906],[-866.7,920],...way.line.slice(5)];
        return {...way,line,width:11.6};
      }
      // (what the tightest twentieth of it leaves is left to the pavement)
      const byPassos = year===2026 && way.id==='calcada-de-santa-isabel' &&
        houses.some(h=>h.seed===622382077 && h.front?.profile?.eaves===43.82);
      const tight = raw.map(([a, b]) => Math.min(-a, b)).sort((a, b) => a - b)[Math.floor(raw.length * 0.02)], road = half - side, led = (w) => { const r = w.width / 2 - (pavingOf(w, year).side ?? 0); return path.loop || raw.every(([a, b]) => a <= 0.1 - r && b >= r - 0.1) ? w : roundHouses(w, path, about, r, byPassos); }; if (tight >= road) return led(way);
      const width = Math.round(Math.max(way.width * (1 - MOST), tight * way.width / road) * 10) / 10; return pavingOf({ ...way, width }, year).side ? led({ ...way, width }) : led(way);
    }
    const near = Math.round(AROUND / (path.length / n)), kept = raw.map(([a, b]) => b - a < LEAST ? [-half, half] : [a, b]);
    const even = kept.map(([a,b], i) => { for (let k = Math.max(0, i - near); k <= Math.min(n, i + near); k++) { a = Math.max(a, kept[k][0]); b = Math.min(b, kept[k][1]); } return b - a < LEAST ? kept[i] : [a, b]; });
    // only the places where it changes
    const room = [], put = (i) => room.push(Math.round(path.length * i / n * 10) / 10, Math.round(even[i][0] * 100) / 100, Math.round(even[i][1] * 100) / 100); put(0);
    for (let i = 0; i < n;) { let e = i + 1; while (e < n) { let good = true; for (let m = i + 1; m <= e && good; m++) for (const c of [0, 1]) if (Math.abs(even[i][c] + (even[e + 1][c] - even[i][c]) * (m - i) / (e + 1 - i) - even[m][c]) > 0.08) good = false; if (!good) break; e++; } put(e); i = e; }
    return { ...way, room };
  }).map((way) => besideMagalhaes(way, year));
}
