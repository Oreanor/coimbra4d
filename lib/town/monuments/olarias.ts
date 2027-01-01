import type { Builder, Detail } from '../build.ts';
import { MeshKit, v3, type Ground } from './modernParts.ts';

// The yards of the potters' quarter, Bairro das Olarias, in the 18th and 19th centuries: the tanks where clay was washed and left to settle, the wells, the walls of the yards, the brook Runa in its channel, and the stone of infamy of 1624.
//   KNOWN: where every tank, well, wall and the channel lie, good to about 3 m (plan of about 1810-1820; its drawing for the 18th century in Santos 2014, fig. 14). The stone stood at the west end of Rua da Moeda on the ground of houses pulled down by the Inquisition.
//   GUESSED: every height, what the rims are made of, the gates, the look of the stone. The channel lies on the land here, it is not cut into it.
// The workshops themselves are houses (data/gone-houses.json, olarias-…). Here x runs east, z south, metres from OLARIAS.at, y over the floor of the year.
// Everything: sites/coimbra-timeline/dossiers/olarias.md
type P = [number, number];
export const OLARIAS = { at: [-470, -140], turn: 180 } as const;
export const TANKS: P[][] = [[[-23.0,-54.6],[-19.2,-56.7],[-14.3,-48.0],[-17.5,-46.0]],[[-17.5,-46.0],[-14.3,-48.0],[-12.7,-45.1],[-15.7,-43.4]],[[13.9,-60.0],[17.9,-61.2],[22.7,-52.9],[18.6,-52.3]],[[20.3,-56.8],[23.6,-57.6],[25.2,-54.8],[21.9,-53.8]],[[19.4,-52.3],[22.4,-53.0],[23.7,-50.3],[21.0,-49.7]],[[33.1,-57.4],[35.0,-58.0],[35.5,-57.0],[33.6,-56.4]],[[55.2,-58.8],[62.1,-60.0],[63.2,-57.5],[56.5,-55.6]],[[-46.9,-33.2],[-43.9,-33.8],[-41.3,-30.6],[-44.7,-30.2]],[[-44.7,-30.2],[-41.3,-30.6],[-36.7,-24.3],[-40.0,-23.8]],[[-44.8,-26.7],[-42.4,-27.2],[-40.0,-23.8],[-42.8,-23.5]],[[44.6,-43.2],[57.4,-47.0],[58.3,-43.6],[45.5,-39.5]],[[54.4,-42.2],[58.3,-43.6],[59.2,-39.7],[55.2,-38.3]],[[55.2,-38.3],[59.2,-39.7],[59.9,-36.5],[53.9,-34.3]],[[61.9,-44.4],[65.7,-45.4],[67.0,-39.0],[62.8,-37.6]],[[-1.8,-7.4],[3.4,-9.1],[4.6,-7.2],[-0.2,-5.3]],[[-9.2,-3.9],[-5.4,-5.4],[-4.5,-4.2],[-8.4,-2.6]],[[-10.8,-1.2],[-4.6,-2.8],[-1.5,1.7],[-7.8,3.8]],[[-2.8,9.2],[1.1,8.3],[3.3,13.3],[-0.4,14.4]],[[-20.6,5.3],[-17.5,4.2],[-11.2,16.7],[-14.4,17.9]],[[-17.5,4.2],[-14.9,3.6],[-8.8,16.1],[-11.2,16.7]],[[-50.3,2.2],[-47.1,1.1],[-45.7,4.8],[-49.0,6.0]],[[-5.5,18.2],[-2.2,18.3],[-0.1,27.4],[-3.5,28.6]],[[8.0,28.2],[9.9,30.2],[9.1,31.0],[7.1,30.1]],[[-24.0,50.0],[-19.8,48.6],[-17.9,53.0],[-23.0,54.4]],[[-19.6,46.8],[-15.4,45.3],[-13.1,51.7],[-17.9,53.0]],[[25.2,52.8],[28.8,51.6],[32.3,61.1],[28.0,62.3]]];
export const WELLS: [number, number, number][] = [[-14.5,-42.7,0.8],[19.0,-51.3,0.8],[57.4,-60.4,0.8],[-54.5,-30.3,0.8],[-44.3,-23.3,1.3],[44.2,-39.5,0.8],[-31.6,-16.3,1.2],[2.6,-5.0,0.8],[-0.4,-0.0,0.8],[-20.4,3.4,0.8],[-40.1,5.6,1.0],[-0.3,27.1,0.8],[-24.5,53.8,0.9],[14.2,61.7,1.4]];
export const YARD_WALLS: P[][] = [[[-50.3,2.2],[-43.7,-0.3]],[[-50.3,2.2],[-38.8,26.7],[-29.4,24.9]],[[-14.6,18.1],[3.3,13.3]],[[-29.9,45.5],[-25.2,55.2],[-13.1,51.7]],[[-5.5,18.2],[4.5,16.4]],[[16.0,42.8],[-24.3,57.0],[-25.1,64.5]],[[-16.8,78.8],[10.4,75.1]],[[22.3,72.6],[30.5,71.1]],[[34.3,70.3],[41.7,68.9]],[[-19.2,-56.7],[-23.0,-54.6],[-15.7,-43.4],[-8.9,-39.3]],[[-2.1,-65.5],[7.9,-68.6],[9.8,-66.4],[16.0,-68.5]],[[47.5,-32.0],[67.0,-39.0],[65.7,-45.4]],[[-59.0,-37.5],[-56.1,-38.6]],[[-56.6,-30.7],[-50.5,-22.5]],[[-76.4,9.2],[-64.7,6.0]],[[-74.9,15.2],[-71.1,22.1]]];
export const RUNA: P[][] = [[[78.4,-53.6],[44.2,-44.7],[8.6,-36.2],[-5.4,-31.1]],[[-11.5,-28.3],[-50.7,-21.1]],[[-53.9,-20.1],[-88.8,-8.6]]];
export const PILLAR: P = [26.8,-31.4];
const UP = v3(0, 1, 0), RIM = 0.3, WALL = 0.45, GATE = 2.6;
const length = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]), along = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A wall of stone from a to b that goes with the land; its top, its ends and both faces. */
function wall(kit: MeshKit, ground: Ground, a: P, b: P, thick: number, up: number, face: string, cap: string, step: number) {
  const l = length(a, b); if (l < 0.05) return;
  const nx = -(b[1] - a[1]) / l * thick / 2, nz = (b[0] - a[0]) / l * thick / 2, n = Math.max(1, Math.round(l / step)), at = (t: number, s: number, y: number) => { const p = along(a, b, t), g = ground(p[0], p[1]); return v3(p[0] + nx * s, g + y, p[1] + nz * s); };
  for (let i = 0; i < n; i++) {
    const t = i / n, u = (i + 1) / n; kit.material = face;
    for (const s of [1, -1]) kit.quad(at(t, s, -0.6), at(u, s, -0.6), at(u, s, up), at(t, s, up), v3(nx * s, 0, nz * s));
    kit.material = cap; kit.quad(at(t, 1, up), at(u, 1, up), at(u, -1, up), at(t, -1, up), UP);
  }
  kit.material = face; for (const t of [0, 1]) kit.quad(at(t, 1, -0.6), at(t, -1, -0.6), at(t, -1, up), at(t, 1, up), v3((t ? 1 : -1) * nz, 0, (t ? -1 : 1) * nx));
}

/** A tank: a level rim of stone round washed clay, in every second one the water still over it. */
function tank(kit: MeshKit, ground: Ground, ring: P[], wet: boolean, detail: Detail) {
  const c: P = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length) as P, land = ring.map((p) => ground(p[0], p[1])), top = Math.max(...land) + 0.6, foot = Math.min(...land) - 0.4;
  const inner = ring.map((p) => { const l = length(c, p); return along(c, p, Math.max(0.3, 1 - RIM * 1.3 / l)); }), fill = top - (wet ? 0.14 : 0.3), p3 = (p: P, y: number) => v3(p[0], y, p[1]);
  ring.forEach((a, i) => {
    const k = (i + 1) % ring.length, b = ring[k], m = along(a, b, 0.5), out = v3(m[0] - c[0], 0, m[1] - c[1]);
    kit.material = 'rubbleGrey'; kit.quad(p3(a, foot), p3(b, foot), p3(b, top), p3(a, top), out);
    if (detail < 2) kit.quad(p3(inner[i], fill - 0.05), p3(inner[k], fill - 0.05), p3(inner[k], top), p3(inner[i], top), out.clone().negate());
    kit.material = 'stoneOld'; kit.quad(p3(a, top), p3(b, top), p3(inner[k], top), p3(inner[i], top), UP);
    kit.material = wet ? 'water' : 'clay'; kit.tri(p3(c, fill), p3(inner[i], fill), p3(inner[k], fill), UP);
  });
}

/** A well: a round kerb, dark inside, and from near two posts with a roller. */
function well(kit: MeshKit, ground: Ground, [x, z, r]: [number, number, number], detail: Detail) {
  const n = [16, 10, 6][detail], g = ground(x, z), top = g + 0.85, dot = (k: number, q: number, y: number) => v3(x + Math.cos(k * 2 * Math.PI / n) * q, y, z + Math.sin(k * 2 * Math.PI / n) * q), hole = r - 0.25;
  for (let k = 0; k < n; k++) {
    const a = (k + 0.5) * 2 * Math.PI / n, out = v3(Math.cos(a), 0, Math.sin(a));
    kit.material = 'stoneOld'; kit.quad(dot(k, r, g - 0.5), dot(k + 1, r, g - 0.5), dot(k + 1, r, top), dot(k, r, top), out); kit.quad(dot(k, r, top), dot(k + 1, r, top), dot(k + 1, hole, top), dot(k, hole, top), UP);
    if (detail < 2) kit.quad(dot(k, hole, g + 0.1), dot(k + 1, hole, g + 0.1), dot(k + 1, hole, top), dot(k, hole, top), out.clone().negate());
    kit.material = 'dark'; kit.tri(v3(x, detail < 2 ? g + 0.1 : top - 0.02, z), dot(k, hole, detail < 2 ? g + 0.1 : top - 0.02), dot(k + 1, hole, detail < 2 ? g + 0.1 : top - 0.02), UP);
  }
  if (detail) return;
  kit.material = 'timberWorn'; for (const s of [-1, 1]) kit.box(x + s * (r - 0.1), z, g + 0.8, g + 2.3, 0.07, 0.07); kit.box(x, z, g + 2.1, g + 2.26, r - 0.17, 0.08);
}

/** The walls of the yards; a long one has a gate in it. */
function yards(kit: MeshKit, ground: Ground, detail: Detail) {
  const step = [3, 6, 20][detail], one = (a: P, b: P) => wall(kit, ground, a, b, WALL, 2.1, 'limeOld', 'tile', step);
  for (const line of YARD_WALLS) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = length(a, b); if (l < 11) { one(a, b); continue; }
    const t = (l * 0.5 - GATE / 2) / l, u = (l * 0.5 + GATE / 2) / l, p = along(a, b, t), q = along(a, b, u); one(a, p); one(q, b);
    if (detail < 2) { const g = Math.max(ground(p[0], p[1]), ground(q[0], q[1])), y = (d: number) => g + d, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; kit.material = 'timberDark'; for (const s of [1, -1]) kit.quad(v3(p[0] + nx * s * 0.05, y(-0.3), p[1] + nz * s * 0.05), v3(q[0] + nx * s * 0.05, y(-0.3), q[1] + nz * s * 0.05), v3(q[0] + nx * s * 0.05, y(1.95), q[1] + nz * s * 0.05), v3(p[0] + nx * s * 0.05, y(1.95), p[1] + nz * s * 0.05), v3(nx * s, 0, nz * s)); }
  }
}

/** The brook between two low walls; at the streets it runs under the paving. */
function runa(kit: MeshKit, ground: Ground, detail: Detail) {
  const step = [4, 8, 20][detail], half = 0.75;
  for (const line of RUNA) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = length(a, b), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, n = Math.max(1, Math.round(l / step)), side = (p: P, s: number): P => [p[0] + nx * s, p[1] + nz * s];
    for (const s of [-1, 1]) wall(kit, ground, side(a, s * (half + 0.15)), side(b, s * (half + 0.15)), 0.3, 0.45, 'rubbleGrey', 'stoneOld', step);
    kit.material = 'water'; for (let k = 0; k < n; k++) { const p = along(a, b, k / n), q = along(a, b, (k + 1) / n), w = (o: P, s: number) => { const e = side(o, s * half); return v3(e[0], ground(o[0], o[1]) + 0.16, e[1]); }; kit.quad(w(p, 1), w(q, 1), w(q, -1), w(p, -1), UP); }
  }
}

/** The stone of 1624 on the ground of the houses pulled down: a round shaft on a step, a block for the words on it. */
function pillar(kit: MeshKit, ground: Ground, detail: Detail) {
  const [x, z] = PILLAR, g = ground(x, z), n = [14, 8, 6][detail], p = (k: number, r: number, y: number) => v3(x + Math.cos(k * 2 * Math.PI / n) * r, y, z + Math.sin(k * 2 * Math.PI / n) * r);
  kit.material = 'stoneOld'; kit.box(x, z, g - 0.5, g + 0.35, 0.75, 0.75); kit.box(x, z, g + 0.35, g + 0.68, 0.45, 0.45); kit.box(x, z, g + 2.7, g + 3.32, 0.36, 0.25); kit.box(x, z, g + 3.32, g + 3.44, 0.42, 0.31);
  for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n; kit.quad(p(k, 0.24, g + 0.66), p(k + 1, 0.24, g + 0.66), p(k + 1, 0.2, g + 2.72), p(k, 0.2, g + 2.72), v3(Math.cos(a), 0, Math.sin(a))); }
}

const olarias: Builder = (kit, _it, ground, detail, year) => {
  TANKS.forEach((ring, i) => tank(kit, ground, ring, i % 2 === 0, detail)); for (const w of WELLS) well(kit, ground, w, detail);
  yards(kit, ground, detail); runa(kit, ground, detail); if (year < 1821) pillar(kit, ground, detail);
};
export const OLARIAS_KINDS = { olarias };
