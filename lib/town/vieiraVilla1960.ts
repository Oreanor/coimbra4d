import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { along, sheet, type Wall } from './carmo505.ts';
import { dress } from './castro479.ts';
import { d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { thick } from '../../src/world3d/landmarks/parts.ts';

// The villa that stood on Rua Abílio Roque, now Padre António Vieira, where the block of flats nº 1486 is today: the card delcampe-1307604158 of 25 November 1956. Its plot is that of the town plan
// of 1960, which has 13.4 to 14.3 by 10.4 m; the card wants 15, and 14.4 is taken (data/gone-houses.json, abilio-roque-villa); the camera of the card is known (monuments/vieiraFence.ts), and the corners of the plan fall on those of the picture within a metre.
// Measured there, good to 0.3 m: the three axes of the wall towards the camera, the sills and heads of the upper storey, the string course, the eaves, the top of the roof, the double dormer, the little
// tower with its own roof, the glazed bay that hangs over the pavement under the roof drawn on. A guess: the two lower storeys behind the hedge and the seller's mark, the street front but for
// the end of its bay, the back, the colours (the card is black and white). Dossier: sites/coimbra-timeline/dossiers/year-1960/rua-padre-antonio-vieira.md.

/** Its seed, as the middle of its plot gives it. */
export const VILLA = 18581853;
export const LEVELS = { floor: 68, eaves: 79.8, top: 83.75, floors: [3.55, 3.7, 4.55] } as const;
/** The top of the roof stands nearer to the street than to the back: metres from the street. */
const APEX = 6.5, AXES = [2.35, 7.35, 12.45], STREET = 0, WEST = 3, BAY = { from: 0.15, to: 6.4, out: 1.7 }, HIGH = { foot: 7.67, head: 9.6 }, LIP = 0.38;
const PAINT = { wall: 'white', trim: 'stoneOld', wood: 'timberDark', shutter: 'limeDove' } as const, sash = { pane: 'casement', grid: [2, 3], frame: PAINT.wood } as const;
const mine = (h: House) => h.seed === VILLA && h.outline?.length === 4;

export function vieiraVilla1960Plot(h: House): House {
  if (!mine(h)) return h;
  const up = (v: number) => v + h.floor - LEVELS.floor;
  return { ...h, floor: LEVELS.floor, foot: Math.min(h.foot, LEVELS.floor), floors: 3, ...(h.land && { land: h.land.map((v) => Array.isArray(v) ? v.map(up) : up(v)) }),
    front: { from: 1905, whole: true, frame: 'white', wall: PAINT.wall, roof: 'eaves', profile: { eaves: LEVELS.eaves, ridge: LEVELS.top } } };
}

export function vieiraVilla1960(h: House, look: Look): Look {
  if (!mine(h)) return look;
  const r = h.outline!, e = LEVELS.eaves - LEVELS.floor, deep = [plan(r, WEST).l, plan(r, STREET).l], rise = LEVELS.top - LEVELS.eaves, steep = [rise / APEX, rise / (deep[1] / 2), rise / (deep[0] - APEX)], low = [0.8, 1.9] as const, mid = [4.5, 6.35] as const;
  const row = (us: readonly number[], half: number) => [along(us, 0.45, ...low, sash), along(us, half, ...mid, sash), along(us, half, HIGH.foot, HIGH.head, sash)];
  const made = sheet(h, { floors: [...LEVELS.floors], look: { wall: PAINT.wall, band: PAINT.trim, wide: 0.15 },
    rows: {
      [WEST]: [along(AXES, 0.45, ...low, sash), along(AXES, 0.6, ...mid, sash), [w(AXES[0], 0.6, HIGH.foot, HIGH.head, sash), w(AXES[1], 0.68, 7.3, 9.65, { ...sash, balcony: 'iron' }), w(AXES[2], 0.62, HIGH.foot, HIGH.head, sash)]],
      [STREET]: [[w(1.5, 0.45, ...low, sash), d(4.1, 0.6, 2.55, { colour: 'timberDark', fanlight: true }), w(7.9, 0.45, ...low, sash)], along([1.5, 4.1, 7.9], 0.55, ...mid, sash), [w(8.3, 0.6, HIGH.foot, HIGH.head, sash)]],
      1: row(AXES, 0.55), 2: row([2.6, 7.8], 0.55),
    },
    draw: ({ kit, wall, y, detail }) => {
      const west = wall(WEST), street = wall(STREET), all = [0, 1, 2, 3].map((k) => wall(k));
      // a string course under the upper storey, and the white cornice under the eaves
      for (const f of all) { kit.material = PAINT.trim; f.block(0, f.l, y + 7.2, y + 7.38, 0, 0.08); kit.material = 'limeOld'; f.block(0, f.l, y + e - 0.42, y + e - 0.15, 0, 0.14); }
      // the roof runs on over the walls; on the street, where the bay is, the roof of the bay does
      all.forEach((f, k) => {
        const q = f.at, from = k === STREET ? BAY.to + 0.3 : -LIP, a = k === STREET ? from : 0, low = y + e - 0.2, up = y + e;
        kit.material = 'tile'; kit.quad(q(a, up, 0), q(f.l, up, 0), q(f.l + LIP, low, LIP), q(from, low, LIP), v3(0, 1, 0).add(f.out));
        kit.material = 'timberDark'; kit.quad(q(a, up - 0.05, 0), q(f.l, up - 0.05, 0), q(f.l + LIP, low - 0.05, LIP), q(from, low - 0.05, LIP), v3(0, -1, 0)); kit.quad(q(from, low - 0.05, LIP), q(f.l + LIP, low - 0.05, LIP), q(f.l + LIP, low, LIP), q(from, low, LIP), f.out);
      });
      if (detail < 2) {
        // the middle window between two strips, a shelf a good way over its head; shutters laid open beside the last
        kit.material = PAINT.trim; for (const s of [-1, 1]) west.block(AXES[1] + s * 1 - 0.2, AXES[1] + s * 1 + 0.2, y + 7.38, y + 10.45, 0, 0.07); west.block(AXES[1] - 1.5, AXES[1] + 1.5, y + 10.45, y + 10.66, 0, 0.24);
        for (const s of [-1, 1]) { const m = AXES[2] + s * 1.06; kit.material = PAINT.shutter; west.block(m - 0.3, m + 0.3, y + HIGH.foot, y + HIGH.head, 0, 0.05); if (!detail) for (let k = 0; k < 9; k++) west.block(m - 0.24, m + 0.24, y + HIGH.foot + 0.1 + k * 0.2, y + HIGH.foot + 0.16 + k * 0.2, 0.05, 0.075); }
      }
      dormer(kit, west, y, detail, steep[1]); tower(kit, west, y, detail, steep[2]); bay(kit, street, y, detail, steep[0]);
      // a finial on the top of the roof
      if (detail < 2) { kit.material = 'iron'; thick(west, west.l - APEX - 0.07, west.l - APEX + 0.07, y + LEVELS.top - LEVELS.floor - 0.1, y + LEVELS.top - LEVELS.floor + 0.75, -deep[1] / 2 - 0.07, -deep[1] / 2 + 0.07); }
    } });
  const slopes = [0, 1, 2, 3].map((k) => plan(r, k).pitch(LEVELS.eaves, steep[k === 2 ? 2 : k % 2]));
  // (`second` says that no wall but the front was composed for a street; it also keeps the house whole, where a deep plot is otherwise split into a house and a lower part behind it)
  return { ...dress(h, look, made), second: () => false, chimneys: 0, roof: { ...look.roof, form: 'hip', compound: { slopes, groups: [[0, 1, 2, 3]] } } };
}

type Kit = Wall['kit'];
/** Two arched lights side by side in one white front that stands on the slope towards the camera, under a flat lid. */
function dormer(kit: Kit, f: Wall, y: number, detail: number, steep: number) {
  const m = 7.3, half = 1.3, near = -0.9, foot = y + 12.45, head = y + 14.1, e = y + LEVELS.eaves - LEVELS.floor, far = -(head - e) / steep, at = f.at;
  kit.material = 'white'; f.panel(m - half, m + half, foot - 0.1, head, near);
  for (const s of [-1, 1]) { const u = m + s * half; kit.tri(at(u, foot - 0.1, near), at(u, head, near), at(u, head, far), f.at(s, 0, 0).sub(f.at(0, 0, 0))); }
  kit.material = 'capTile'; thick(f, m - half - 0.1, m + half + 0.1, head, head + 0.1, far, near + 0.18);
  for (const s of [-1, 1]) {
    const u = m + s * 0.6, a = 0.42, spring = head - 0.62, n = detail ? 5 : 10, bow = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * i / n; return at(u + a * Math.cos(t), spring + a * Math.sin(t), near + 0.02); });
    kit.material = 'glass'; f.panel(u - a, u + a, foot + 0.12, spring, near + 0.02); for (let i = 0; i < n; i++) kit.tri(bow[i], bow[i + 1], at(u, spring, near + 0.02), f.out);
    kit.material = 'limeOld'; f.block(u - 0.02, u + 0.02, foot + 0.12, spring + a, near + 0.02, near + 0.05); f.block(u - a, u + a, spring - 0.02, spring + 0.02, near + 0.02, near + 0.05); f.block(u - a - 0.06, u + a + 0.06, foot + 0.04, foot + 0.12, near, near + 0.08);
  }
}
/** The little tower over the stairs: four walls of lights on the northern slope, a pointed roof with wide eaves. */
function tower(kit: Kit, f: Wall, y: number, detail: number, steep: number) {
  const m = 5, deep = -5.2, half = 0.85, foot = y + LEVELS.eaves - LEVELS.floor + steep * (m - half) - 0.1, head = y + 15.88, top = y + 16.9, over = 0.34, at = f.at, side = f.at(1, 0, 0).sub(f.at(0, 0, 0));
  kit.material = 'limeOld'; thick(f, m - half, m + half, foot, head, deep - half, deep + half);
  if (detail < 2) {
    kit.material = 'glass'; f.panel(m - half + 0.15, m + half - 0.15, head - 0.75, head - 0.12, deep + half + 0.02);
    for (const s of [-1, 1]) { const u = m + s * (half + 0.02), q = [at(u, head - 0.75, deep - half + 0.15), at(u, head - 0.75, deep + half - 0.15), at(u, head - 0.12, deep + half - 0.15), at(u, head - 0.12, deep - half + 0.15)] as const; kit.quad(...q, side.clone().multiplyScalar(s)); }
    kit.material = 'limeOld'; for (const u of [m - 0.25, m + 0.25]) f.block(u - 0.05, u + 0.05, head - 0.75, head - 0.12, deep + half + 0.02, deep + half + 0.06);
  }
  const c = ([[-1, 1], [1, 1], [1, -1], [-1, -1]] as const).map(([a, b]) => at(m + a * (half + over), head, deep + b * (half + over))), peak = at(m, top, deep), out = [f.out, side, f.out.clone().multiplyScalar(-1), side.clone().multiplyScalar(-1)];
  kit.material = 'tile'; for (let i = 0; i < 4; i++) kit.tri(c[i], c[(i + 1) % 4], peak, out[i].clone().add(v3(0, 1, 0)));
  kit.material = 'timberDark'; kit.quad(c[0], c[1], c[2], c[3], v3(0, -1, 0));
  if (!detail) { kit.material = 'iron'; thick(f, m - 0.05, m + 0.05, top - 0.05, top + 0.45, deep - 0.05, deep + 0.05); }
}
/** The bay of wood and glass on the upper floor, out over the pavement: a ledge with plants, lights under a pale shelf, and the slope of the roof drawn on over it. */
function bay(kit: Kit, f: Wall, y: number, detail: number, steep: number) {
  const { from: a, to: b, out } = BAY, at = f.at, side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), e = y + LEVELS.eaves - LEVELS.floor, sill = y + 7.95, head = y + 9.55, lip = out + 0.35, roof = (by: number) => e - steep * by + 0.04, ends = [a - 0.3, b + 0.3] as const;
  kit.material = PAINT.trim; f.block(a - 0.1, b + 0.1, y + 6.85, y + 7.15, 0, out + 0.12);
  kit.material = PAINT.wood; f.block(a, b, y + 7.15, sill, 0, out);
  // the wall over the lights goes up to the slope
  kit.quad(at(a, head + 0.18, out), at(b, head + 0.18, out), at(b, roof(out) - 0.05, out), at(a, roof(out) - 0.05, out), f.out);
  for (const [u, s] of [[a, -1], [b, 1]] as const) kit.quad(at(u, head + 0.18, 0), at(u, head + 0.18, out), at(u, roof(out) - 0.05, out), at(u, roof(0) - 0.05, 0), side.clone().multiplyScalar(s));
  kit.material = 'glass'; f.block(a + 0.03, b - 0.03, sill, head, 0, out - 0.03);
  kit.material = 'limeOld'; f.block(a - 0.08, b + 0.08, head, head + 0.18, 0, out + 0.1);
  if (detail < 2) {
    kit.material = PAINT.wood; const n = 7, post = detail ? 0.09 : 0.07;
    for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; f.block(Math.max(a, u - post), Math.min(b, u + post), sill, head, out - 0.08, out); }
    for (const u of [a, b - 0.06]) { f.block(u, u + 0.06, sill, head, 0, 0.1); f.block(u, u + 0.06, sill, head, out * 0.62, out * 0.62 + 0.12); }
    if (!detail) { f.block(a, b, sill + 1.05, sill + 1.11, out - 0.06, out - 0.01); for (const u of [a + 0.004, b - 0.044]) f.block(u, u + 0.04, sill + 1.05, sill + 1.11, 0.1, out - 0.08); }
    // brackets under it, and boxes of plants along the ledge
    kit.material = PAINT.trim; for (const u of [a + 0.35, (a + b) / 2, b - 0.35]) for (const [low, by] of [[0.22, 1.15], [0.44, 0.75], [0.66, 0.4]] as const) f.block(u - 0.1, u + 0.1, y + 6.85 - low, y + 6.85 - low + 0.22, 0, by);
    kit.material = 'hedge'; f.block(a - 0.22, a, y + 7.15, y + 7.6, 0.1, out + 0.1); f.block(a - 0.22, b + 0.1, y + 7.15, y + 7.5, out, out + 0.26);
  }
  kit.material = 'tile'; kit.quad(at(ends[0], roof(0), 0), at(ends[1], roof(0), 0), at(ends[1], roof(lip), lip), at(ends[0], roof(lip), lip), v3(0, 1, 0).add(f.out.clone().multiplyScalar(steep)));
  kit.material = 'timberDark'; kit.quad(at(ends[0], roof(0) - 0.1, 0), at(ends[1], roof(0) - 0.1, 0), at(ends[1], roof(lip) - 0.1, lip), at(ends[0], roof(lip) - 0.1, lip), v3(0, -1, 0));
  kit.quad(at(ends[0], roof(lip) - 0.1, lip), at(ends[1], roof(lip) - 0.1, lip), at(ends[1], roof(lip), lip), at(ends[0], roof(lip), lip), f.out);
  for (const [u, s] of [[ends[0], -1], [ends[1], 1]] as const) kit.quad(at(u, roof(0) - 0.1, 0), at(u, roof(lip) - 0.1, lip), at(u, roof(lip), lip), at(u, roof(0), 0), side.clone().multiplyScalar(s));
}
