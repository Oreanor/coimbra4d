import type { Ground, Street } from './city.ts';
import type { Builder, Detail, MeshKit } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// The gardens and the small things of the ways about 1570, as Hoefnagel's view has them (makers-43, drawn in 1566 or 1567). KNOWN from it: behind the colleges a garden of four
// beds round a basin with a hedge at its head, sown beds, young trees on crossed stakes; by the river the pond of the Dominicans, their plots, and the field of the Arnado in
// strips. Places are by the colleges and the street, good to some tens of metres. An ASSUMPTION: the guard stones. The walls are in data/walls.json, the trees in data/greens.json. Dossier: era-details.md, no. 442.
export type P = readonly [number, number];
const UP = v3(0, 1, 0);

/** Metres along Rua da Sofia from the gate of Santa Margarida, and to its hill side (minus: to the river). */
export const bySofia = (t: number, d: number): P => [-570.4 + 0.567 * t + 0.8238 * d, -642.3 + 0.8238 * t - 0.567 * d];

/** Stones at the corners of houses that keep the wheels off: where two ways meet. */
export const GUARDS: readonly (readonly [way: string, x: number, z: number])[] = [
  ['rua-ferreira-borges-1392', -276.9, -30.52], ['rua-ferreira-borges-1392', -281.43, 25.11], ['rua-ferreira-borges-1392', -290.59, 19.67],
  ['rua-de-quebra-costas-1400', -223.26, 36.9], ['rua-de-quebra-costas-1400', -242.54, 35.36], ['palacios-confusos-1400', -196.51, 213.98],
  ['rua-dos-coutinhos-1400', -180.77, -89.89], ['rua-borges-carneiro-1400', -67.19, 28.57], ['rua-do-sargento-mor-1200', -326.63, 134.09],
  ['rua-de-sao-cristovao-1400', -175.29, 80.58], ['rua-joao-cabreira-1400', -394.6, -251.97], ['couraca-dos-apostolos-1400', 26.98, -143.44],
  ['rua-das-flores-1400', -46.7, -108.25], ['rua-de-montarroio-1150', -178.92, -298.88],
];
/** By metres of `bySofia`: [t0, t1, d0, d1]. */
export const PARTERRE = [296, 322, 88, 118] as const, SEEDS = [376, 390, 98, 116] as const, STAKES = [378, 396, 122, 138] as const, FIELD = [-40, 96, -154, -120] as const;
export const PLOTS = [150, 186, -62, -34] as const, POND = { t: 178, d: -96, a: 13, b: 7 } as const;

const land = (ground: Ground, p: P, y = 0) => v3(p[0], ground(p[0], p[1]) + y, p[1]);
const steps = (a: number, b: number, each: number) => { const n = Math.max(1, Math.ceil(Math.abs(b - a) / each)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };

/** A low body over the land along a line in `at`'s measure: a hedge, a bed, a ridge of a field. */
export function ridge(kit: MeshKit, ground: Ground, from: P, to: P, wide: number, high: number, flat: number, each: number) {
  const dx = to[0] - from[0], dz = to[1] - from[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / each)), nx = -dz / l, nz = dx / l;
  const row = (u: number, y: number) => Array.from({ length: n + 1 }, (_, i) => land(ground, [from[0] + dx * i / n + nx * u, from[1] + dz * i / n + nz * u], y));
  const a = row(-wide / 2, -0.12), b = row(-flat / 2, high), c = row(flat / 2, high), d = row(wide / 2, -0.12), rise = (wide - flat) / 2, out = v3(nx * high, rise, nz * high).normalize(), back = v3(-nx * high, rise, -nz * high).normalize(), on = v3(dx / l, 0.2, dz / l).normalize();
  for (let i = 0; i < n; i++) { kit.quad(a[i], b[i], b[i + 1], a[i + 1], back); kit.quad(b[i], c[i], c[i + 1], b[i + 1], UP); kit.quad(c[i], d[i], d[i + 1], c[i + 1], out); }
  kit.quad(a[0], b[0], c[0], d[0], on.clone().multiplyScalar(-1)); kit.quad(a[n], b[n], c[n], d[n], on);
}

function guard(kit: MeshKit, ground: Ground, [, x, z]: (typeof GUARDS)[number], detail: Detail) {
  const n = detail ? 6 : 10, y = ground(x, z), ring = (r: number, h: number) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * i / n; return v3(x + Math.cos(t) * r, y + h, z + Math.sin(t) * r); });
  const rows = [ring(0.27, -0.35), ring(0.25, 0.3), ring(0.19, 0.66), ring(0.1, 0.76)]; kit.material = 'stoneOld';
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const t = 2 * Math.PI * (i + 0.5) / n, j = (i + 1) % n; kit.quad(rows[k][i], rows[k][j], rows[k + 1][j], rows[k + 1][i], v3(Math.cos(t), k > 1 ? 1 : 0.15, Math.sin(t)).normalize()); }
  for (let i = 1; i + 1 < n; i++) kit.tri(rows[3][0], rows[3][i], rows[3][i + 1], UP);
}

/** A ring of stone with water in it, level, over the highest ground inside. */
function basin(kit: MeshKit, ground: Ground, centre: P, a: number, b: number, turn: number, wide: number, high: number, face: string, n: number) {
  const c = Math.cos(turn), s = Math.sin(turn), spot = (k: number, more: number): P => { const t = 2 * Math.PI * k / n, u = Math.cos(t) * (a + more), v = Math.sin(t) * (b + more); return [centre[0] + c * u - s * v, centre[1] + s * u + c * v]; };
  const all = [centre, ...Array.from({ length: n }, (_, k) => spot(k, 0)), ...Array.from({ length: n }, (_, k) => spot(k, -a / 2 > -b ? -a / 2 : -b / 2))].map(([x, z]) => ground(x, z)), y = Math.max(...all) + 0.05, foot = Math.min(...all) - 0.4;
  const row = (more: number, h: number) => Array.from({ length: n }, (_, k) => { const [x, z] = spot(k, more); return v3(x, h, z); }), inner = row(0, y), lip = row(0, y + high), rim = row(wide, y + high), out = row(wide * 1.25, foot), mid = v3(centre[0], y, centre[1]);
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n, [x, z] = spot(k + 0.5, 0), e = v3(x - centre[0], 0, z - centre[1]).normalize();
    kit.material = 'water'; kit.tri(mid, inner[k], inner[j], UP); kit.material = face;
    kit.quad(inner[k], inner[j], lip[j], lip[k], e.clone().negate()); kit.quad(lip[k], lip[j], rim[j], rim[k], UP); kit.quad(rim[k], rim[j], out[j], out[k], e);
  }
}

/** A small plant: four leaves of a low cone. */
function tuft(kit: MeshKit, ground: Ground, p: P, r: number, high: number) {
  const top = land(ground, p, high), c = Array.from({ length: 4 }, (_, k) => { const a = Math.PI * k / 2 + p[0]; return land(ground, [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r], -0.04); });
  for (let k = 0; k < 4; k++) { const a = Math.PI * (k + 0.5) / 2 + p[0]; kit.tri(c[k], c[(k + 1) % 4], top, v3(Math.cos(a) * high, r, Math.sin(a) * high).normalize()); }
}

type Place = (t: number, d: number) => P;
function parterre(kit: MeshKit, ground: Ground, at: Place, detail: Detail) {
  const [t0, t1, d0, d1] = PARTERRE, tm = (t0 + t1) / 2, dm = (d0 + d1) / 2, each = detail ? 6 : 2, path = 1.1, notch = 3.4;
  const line = (pts: readonly P[], wide: number, high: number) => { for (let i = 1; i < pts.length; i++) ridge(kit, ground, at(...pts[i - 1]), at(...pts[i]), wide, high, wide * 0.7, each); };
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    // a bed cut out round at the corner towards the basin
    const a = tm + i * path, b = i < 0 ? t0 + 1.4 : t1 - 1.4, e = dm + j * path, f = j < 0 ? d0 + 1.4 : d1 - 2.6;
    kit.material = 'hedge'; line([[a, e + j * notch], [a + i * notch * 0.75, e + j * notch * 0.75], [a + i * notch, e], [b, e], [b, f], [a, f], [a, e + j * notch]], 0.45, 0.42);
    if (detail > 1) continue;
    // low plants set close, in rows
    kit.material = 'leaf'; for (const d of steps(e + j * (notch + 0.7), f - j * 0.9, detail ? 1.9 : 0.95)) {
      const [u, v] = [a + i * 0.8, b - i * 0.8]; if (detail) { ridge(kit, ground, at(u, d), at(v, d), 0.9, 0.2, 0.5, each); continue; }
      for (const t of steps(u, v, 0.85)) tuft(kit, ground, at(t + 0.12 * Math.sin(t * 7 + d * 3), d + 0.12 * Math.sin(t * 3 + d * 5)), 0.3 + 0.05 * Math.sin(t * 5 + d), 0.26 + 0.07 * Math.sin(t * 2 + d * 4));
    }
  }
  kit.material = 'hedge'; line([[t0, d1], [t1, d1]], 0.9, 1.5); line([[t0, d0], [t1, d0]], 0.5, 0.7);
  kit.material = 'stoneOld'; basin(kit, ground, at(tm, dm), 1.25, 1.25, 0, 0.3, 0.5, 'stoneOld', detail ? 8 : 16);
}

/** Young trees tied to two crossed stakes. */
function stakes(kit: MeshKit, ground: Ground, at: Place, detail: Detail) {
  if (detail > 1) return;
  const [t0, t1, d0, d1] = STAKES, x = v3(0.567, 0, 0.8238), put = (p: P, u: number, y: number) => land(ground, p, y).add(x.clone().multiplyScalar(u));
  for (const d of steps(d0, d1, 5.4)) for (const t of steps(t0, t1, 4.6)) {
    const p = at(t, d); kit.material = 'timberWorn'; kit.beam(put(p, -0.5, -0.2), put(p, 0.45, 1.35), 0.06, 0.06, UP); kit.beam(put(p, 0.5, -0.2), put(p, -0.45, 1.35), 0.06, 0.06, UP);
    kit.material = 'timber'; kit.beam(put(p, 0, -0.2), put(p, 0.06, 2.1), 0.05, 0.05, x); kit.material = 'leaf';
    for (let k = 0; k < (detail ? 3 : 7); k++) { const a = k * 2.4, c = put(p, 0.05, 1.5 + k * (detail ? 0.25 : 0.1)), o = v3(Math.cos(a), 0.35, Math.sin(a)), w = v3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.16), tip = c.clone().add(o.clone().multiplyScalar(0.5)), m = c.clone().add(o.clone().multiplyScalar(0.26)); kit.quad(c, m.clone().add(w), tip, m.clone().sub(w), UP); kit.quad(c, m.clone().add(w), tip, m.clone().sub(w), UP.clone().negate()); }
  }
}

const PARTS: Record<string, (kit: MeshKit, ground: Ground, at: Place, detail: Detail) => void> = {
  parterre,
  nursery(kit, ground, at, detail) {
    stakes(kit, ground, at, detail); const [t0, t1, d0, d1] = SEEDS; kit.material = 'bedEarth';
    for (const d of steps(d0, d1, detail ? 3.6 : 1.8)) ridge(kit, ground, at(t0, d), at(t1, d), 1.2, 0.12, 0.7, detail ? 7 : 2);
  },
  plots(kit, ground, at, detail) {
    const [t0, t1, d0, d1] = PLOTS; kit.material = 'bedEarth';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const a = t0 + (t1 - t0) * i / 4 + 0.8, b = t0 + (t1 - t0) * (i + 1) / 4 - 0.8, c = d0 + (d1 - d0) * j / 2 + 1.2, e = d0 + (d1 - d0) * (j + 1) / 2 - 1.2;
      for (const t of steps(a + 0.6, b - 0.6, detail ? 3.5 : 1.7)) ridge(kit, ground, at(t, c), at(t, e), 1.1, 0.12, 0.7, detail ? 12 : 3);
    }
  },
  pond(kit, ground, at, detail) { basin(kit, ground, at(POND.t, POND.d), POND.a, POND.b, Math.atan2(0.8238, 0.567), 0.7, 0.18, 'earth', detail ? 14 : 28); },
  field(kit, ground, at, detail) { const [t0, t1, d0, d1] = FIELD; kit.material = 'bedEarth'; for (let t = t0 + 2; t < t1; t += 4) ridge(kit, ground, at(t, d0), at(t, d1), 3.7, 0.15, 1.3, detail ? 17 : 6); },
};

/** garden1570: one garden, field or pond, `look.part`. Its turn is 180, so that its frame is that of the town moved to `at`. */
const garden1570: Builder = (kit, it, ground, detail) => {
  const [x0, z0] = it.at; PARTS[String(it.look?.part)](kit, ground, (t, d) => { const [x, z] = bySofia(t, d); return [x - x0, z - z0]; }, detail);
};
export const CLOSES_1570_KINDS: Record<string, Builder> = { garden1570 };

/** Of these the ones with a house at their corner in 1500 too (ticket 441), an assumption as well: by their x. */
export const GUARDS_1500: ReadonlySet<number> = new Set([-281.43, -290.59, -180.77, -67.19, -394.6, 26.98, -46.7, -178.92]);
/** The guard stones of a street in 1570 and 1500; `ground` is the land. */
export function besideIn1570(kit: MeshKit, way: Pick<Street, 'id'>, ground: Ground, detail: Detail, year = 1570) {
  if (detail < 2) for (const g of GUARDS) if (g[0] === way.id && (year > 1500 || GUARDS_1500.has(g[1]))) guard(kit, ground, g, detail);
}
