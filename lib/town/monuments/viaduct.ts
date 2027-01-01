import type { MeshKit, V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import type { Ground, P, Street } from '../city.ts';
import { clamp, pathOf, type Path } from '../walls.ts';

/**
 * Roads and walks on piers over other roads: the viaducts of the IC2 by the weir bridge and at Casa do Sal, those at the east end of the bridge Rainha Santa Isabel, those over the Metrobus, and the footbridges over the big avenues.
 * They are rows of data/streets.json of the kind `bridge` whose id begins with `viaduto-` or `passagem-`; ways.ts sends those here (bridgeKind).
 *   KNOWN: where they run (© OpenStreetMap contributors, 26.12.2026), their widths (measured to about a metre on the air photograph of 2025, Direção-Geral do Território, CC BY 4.0),
 *   and how high they begin and end: the bare ground at their abutments (LiDAR of Portugal 2024, Direção-Geral do Território, CC BY 4.0).
 *   GUESSED: the height between, so much over the road or the line below that lorries or trains go through (5 to 7 m and the deck's own thickness); piers and girders, kept plain.
 */
/** `at`: [m along the line from its first point, the roadway's height over the sea, m; null: it lies on the land there]; `foot`: for walkers only. */
type Deck = { at: readonly (readonly [number, number | null])[]; foot?: true; /** the heights are over the land there, not over the sea */ over?: true };
export const DECKS: Record<string, Deck> = {
  // Stay at bridge level through the overlap, including the 14 m profile smoothing window.
  'viaduto-ic2-norte': { at: [[0, 26.4], [12, 26.4], [140, 27.4], [700, 27.6], [780, 27.8], [927, 28]] },
  'viaduto-ic2-sul': { at: [[0, 27.9], [60, 27.7], [865, 27.4], [909, 26.4], [945, 26.4]] },
  'viaduto-ic2-almegue': { at: [[0, 26.4], [38, 26.4], [70, 25.8], [125, 24.8]] },
  'viaduto-ic2-almegue-2': { at: [[0, 24.8], [55, 25.8], [85, 26.4], [119, 26.4]] },
  'viaduto-guarda-inglesa': { at: [[0, 23.5], [60, 25], [130, 26.4]] },
  'viaduto-casa-do-sal': { at: [[0, 27.2], [120, 25.6], [250, 21.6], [328, 19.1]] },
  'viaduto-casa-do-sal-2': { at: [[0, 19.1], [80, 22.2], [230, 26.6], [326, 27.5]] },
  'viaduto-casa-do-sal-3': { at: [[0, 18.7], [49, 20.4]] },
  'viaduto-ic2-subida': { at: [[0, 20.4], [75, 22.8], [180, 26.6], [284, 27]] },
  'viaduto-ic2-arnado': { at: [[0, 26.4], [44, 26.4], [130, 25.8], [212, 22.1]] },
  // (from the bridge Rainha Santa Isabel, whose deck is drawn 28 m over the sea; over the ring of Praça da Fonte da Talha, which lies at 25 to 27 m)
  'viaduto-mendes-silva': { at: [[0, 28.5], [9, 28.5], [80, 31], [121, 32], [191, 33], [246, 32.3], [331.4, null]] },
  'viaduto-mendes-silva-2': { at: [[0, null], [85, 32.3], [140, 33], [210, 32], [249, 31], [321, 28.5], [330.6, 28.5]] },
  'viaduto-mendes-silva-descida': { at: [[0, 28.5], [62, 28.3], [155, null]] },
  'viaduto-mendes-silva-descida-2': { at: [[0, 28.3], [84, null]] },
  'viaduto-mendes-silva-subida': { at: [[0, null], [69, 24.6], [142, 28.5]] },
  'viaduto-mendes-silva-acesso': { at: [[0, null], [52, 24.6]] },
  'viaduto-fonte-da-talha': { at: [[0, null], [20.8, 25.2], [47, null]] },
  'viaduto-fonte-da-talha-2': { at: [[0, 25.2], [72.2, null]] },
  'viaduto-do-calhabe': { at: [[0, null], [42, 42.9], [75, 44.9], [109, null]] },
  'viaduto-urbano-duarte': { at: [[0, null], [67.6, null]] },
  'viaduto-do-areeiro': { at: [[0, null], [10, 79.4], [26, 78.6], [37.9, null]] },
  // (both banks of the river end there at these heights: the road's and, 11.6 m higher, the railway's)
  'ponte-da-portela-1873': { at: [[0, 31.3], [197.6, 31.3]] },
  'ponte-da-portela-velha': { at: [[0, 31.3], [197.6, 31.3]] },
  'viaduto-da-ponte-da-portela': { at: [[0, 31.2], [200.6, 30.2]] },
  'ponte-ferroviaria-da-portela': { at: [[0, 42.9], [239.4, 43]] },
  // (the Metrobus, on the bank of the railway, over the road to Penacova, which lies there at 33 m)
  'viaduto-metrobus-portela': { at: [[0, 43.2], [38.6, 42.8]] },
  'passagem-da-boavista': { foot: true, over: true, at: [[0, 0], [26.3, 3], [28.7, 3], [56.2, 6.1], [102.9, 6.1], [130.2, 3], [132.6, 3], [157.9, 0]] },
  'passagem-vale-das-flores': { foot: true, at: [[0, 38.6], [62, 38.4], [100, null]] },
  'passagem-elisio-de-moura': { foot: true, at: [[0, null], [7.4, 95.8], [61.5, 95.4], [101, null]] },
};
/** Which rows of the streets are drawn here. */
export const isViaduct = (id: string) => /^(viaduto|passagem)-/.test(id);
const lands = (path: Path, ground: Ground, s: number) => { const p = path.spot(s); return ground(p.x, p.z) + 0.09; };
const deckLine = (id: string, path: Path, ground: Ground) => {
  const L = path.length, given = DECKS[id]?.at ?? [[0, null], [L, null]], far = given.at(-1)![0] || 1, over = DECKS[id]?.over, at = given.map(([s, y]) => { const t = s * L / far; return [t, y === null ? lands(path, ground, t) : over ? lands(path, ground, t) + y : y] as const; });
  const flat = (s: number) => { let i = 0; while (i + 2 < at.length && s > at[i + 1][0]) i++; const [a, b] = [at[i], at[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1); };
  // no roadway has a corner in it
  return (s: number) => { const w = Math.min(14, Math.max(0, s), Math.max(0, L - s)); return (flat(s - w) + 2 * flat(s) + flat(s + w)) / 4; };
};
type Others = readonly Pick<Street, 'id' | 'kind' | 'line' | 'width'>[];
/** The height at which a viaduct begins or ends within `by` m of a place: another bridge that goes on into it stays up there. */
export function carriedOn([x, z]: P, others: Others | undefined, ground: Ground, by = 26): number | null {
  let best = by, y: number | null = null;
  for (const o of others ?? []) if (o.kind === 'bridge' && /^viaduto-(ic2|mendes-silva)/.test(o.id)) for (const k of [0, 1]) { const e = k ? o.line.at(-1)! : o.line[0], l = Math.hypot(e[0] - x, e[1] - z); if (l < best) { best = l; const path = pathOf(o.line); y = deckLine(o.id, path, ground)(k ? path.length : 0); } }
  return y;
}
/** Its line and heights, as ways.ts wants them for every bridge. */
export function viaductSpan(way: Street, ground: Ground, others?: Others) {
  const path = pathOf(way.line), L = path.length, W = way.width, half = () => W / 2, deck = deckLine(way.id, path, ground);
  const bed = (s: number) => {
    const p = path.spot(s);
    return Math.min(...[-0.4, 0, 0.4].map(k => ground(p.x + p.nx * W * k, p.z + p.nz * W * k, 'foundation')));
  };
  // (what lies about it is only asked for when it is drawn itself)
  let about: { beside: { path: Path; half: number; deck: ((s: number) => number) | null }[]; below: { path: Path; half: number }[] } | null = null;
  const round = () => about ??= (() => {
    const near = (others ?? []).filter((o) => o.id !== way.id && o.kind !== 'square' && o.line.length > 1).filter((o) => o.line.some((p, i) => { const q = o.line[i + 1] ?? p; return path.nearest([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]).away < 40 + Math.hypot(p[0] - q[0], p[1] - q[1]) / 2; })).map((o) => ({ o, path: pathOf(o.line) }));
    return { beside: near.filter(({ o }) => o.kind === 'bridge').map(({ o, path }) => ({ path, half: o.width / 2, deck: isViaduct(o.id) ? deckLine(o.id, path, ground) : null })), below: near.filter(({ o }) => o.kind !== 'bridge').map(({ o, path }) => ({ path, half: o.width / 2 })) };
  })();
  return {
    way, path, W, L, from: 0, to: L, half, deck, bed,
    foundation: (x: number, z: number) => ground(x, z, 'foundation'),
    /** another deck goes on from this place at the same height */
    joined: (x: number, z: number, y: number) => round().beside.some((b) => { const { s, away } = b.path.nearest([x, z]); return away < b.half + 0.1 && (b.deck === null || Math.abs(b.deck(s) - y) < 1.2); }),
    /** a pier here would stand on a road */
    onRoad: (x: number, z: number, by: number) => round().below.some((b) => b.path.nearest([x, z]).away < b.half + by),
  };
}
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
export function viaduct(kit: MeshKit, span: { way: Street }, detail: Detail) {
  const b = span as ReturnType<typeof viaductSpan>, { path, L, W, deck, bed } = b, foot = !!DECKS[b.way.id]?.foot, h = W / 2, step = [6, 10, 20][detail], thick = foot ? 0.7 : 0.45, deep = foot ? 0.7 : Math.min(1.7, 0.9 + W * 0.05), ss = path.cuts(0, L, step);
  const at = (s: number, y: number, d: number): V3 => { const p = path.spot(s); return v3(p.x + p.nx * d, y, p.z + p.nz * d); }, up = (s: number) => deck(s) - bed(s);
  // Determine the interruptions once, so both pieces agree on the
  // return at a junction. Never run a cap across another carriageway.
  const exposed = (s: number, t: number, k: number) => {
    const m = (s + t) / 2, e = at(m, deck(m), k * (h + 0.4));
    return !b.joined(e.x, e.z, e.y);
  };
  const boundaries = [-1, 1].map(k => ss.slice(1).map((t, i) => exposed(ss[i], t, k)));
  for (let i = 0; i + 1 < ss.length; i++) {
    const [s, t] = [ss[i], ss[i + 1]], m = path.spot((s + t) / 2), y = deck(s), z = deck(t), low = up((s + t) / 2) < 2.3, band = (a: number, c: number, over: number) => kit.quad(at(s, y + over, a), at(t, z + over, a), at(t, z + over, c), at(s, y + over, c), UP);
    kit.material = foot ? 'paving' : 'asphalt'; band(-h, h, 0.02);
    if (!foot && detail < 2) { kit.material = 'white'; for (const k of [-1, 1]) band(k * (h - 0.75) - 0.07, k * (h - 0.75) + 0.07, 0.035); if (W > 8.5 && i % 2 === 0) band(-0.07, 0.07, 0.035); }
    kit.material = 'concrete';
    for (const k of [-1, 1]) {
      const out = v3(m.nx * k, 0, m.nz * k), face = (a: number, c: number, from: number, to: number) => kit.quad(at(s, y - from, k * a), at(t, z - from, k * a), at(t, z - to, k * c), at(s, y - to, k * c), out);
      // where it is low it stands on a bank between walls; else a deck on a broad girder
      if (low) { const f = Math.min(bed(s), bed(t)) - 1.5; kit.quad(at(s, f, k * h), at(t, f, k * h), at(t, z + 0.02, k * h), at(s, y + 0.02, k * h), out); } else { face(h, h, thick, -0.02); face(h * 0.52, h * 0.6, deep, thick); }
      // its edge: a low wall of concrete, for walkers a railing; none where another deck goes on
      const mask = boundaries[k < 0 ? 0 : 1];
      if (!mask[i]) continue;
      const tall = foot ? 1.1 : 0.85, w = foot ? 0.06 : 0.28; kit.material = foot ? 'iron' : 'concrete';
      if (!foot || detail === 2) { kit.quad(at(s, y - 0.02, k * h), at(t, z - 0.02, k * h), at(t, z + tall, k * h), at(s, y + tall, k * h), out); kit.quad(at(s, y, k * (h - w)), at(t, z, k * (h - w)), at(t, z + tall, k * (h - w)), at(s, y + tall, k * (h - w)), out.clone().negate()); kit.quad(at(s, y + tall, k * h), at(t, z + tall, k * h), at(t, z + tall, k * (h - w)), at(s, y + tall, k * (h - w)), UP); }
      else {
        for (const r of detail ? [tall] : [0.12, 0.6, tall]) kit.beam(at(s, y + r, k * (h - 0.06)), at(t, z + r, k * (h - 0.06)), 0.06, 0.06, UP);
        for (const q of path.cuts(s, t, detail ? 6 : 1.5).slice(0, -1)) kit.beam(at(q, deck(q), k * (h - 0.06)), at(q, deck(q) + tall, k * (h - 0.06)), 0.05, 0.05, v3(m.tx, 0, m.tz));
      }
      for (const dir of [-1, 1]) {
        if (mask[i + dir]) continue;
        const q = dir < 0 ? s : t, level = deck(q), normal = v3(m.tx * dir, 0, m.tz * dir);
        if (!foot || detail === 2) {
          kit.quad(at(q, level, k * h), at(q, level, k * (h - w)), at(q, level + tall, k * (h - w)), at(q, level + tall, k * h), normal);
        } else if (dir > 0) {
          kit.beam(at(q, level, k * (h - w)), at(q, level + tall, k * (h - w)), 0.05, 0.05, normal);
        }
      }
      if (!detail && !foot && mask[i - 1] && t - s > 0.05) {
        kit.material = 'limeDark';
        const u = k * (h - w - 0.008);
        kit.quad(at(s, y + 0.02, u), at(s + 0.022, y + 0.02, u), at(s + 0.022, y + tall, u), at(s, y + tall, u), out.clone().negate());
      }
      kit.material = 'concrete';
    }
    if (!low) { const under = (a: number, c: number, d: number) => kit.quad(at(s, y - d, a), at(t, z - d, a), at(t, z - d, c), at(s, y - d, c), DOWN); under(-h * 0.52, h * 0.52, deep); if (detail < 2) for (const k of [-1, 1]) under(k * h * 0.6, k * h, thick); }
  }
  // its ends, where nothing goes on
  for (const [s, k] of [[0, -1], [L, 1]] as const) { const p = path.spot(s), f = bed(s) - 1.5; if (up(s) < 0.4) continue; kit.quad(at(s, f, -h), at(s, f, h), at(s, deck(s), h), at(s, deck(s), -h), v3(p.tx * k, 0, p.tz * k)); }
  // piers, one or two in a row by its width, moved along so as not to stand on a road below
  const n = Math.max(1, Math.round(L / (foot ? 20 : 27)));
  for (let i = 1; i < n; i++) {
    const want = L * i / n, legs = W > 8.5 ? [-h * 0.42, h * 0.42] : [0], r = foot ? 0.35 : W > 8.5 ? 0.65 : 0.8, clear = (s: number) => legs.every((d) => { const p = at(s, 0, d); return !b.onRoad(p.x, p.z, r + 0.3); });
    const s = [0, 3, -3, 6, -6, 9, -9, 12, -12].map((d) => want + d).find((q) => q > 4 && q < L - 4 && up(q) > 2.6 && clear(q)); if (s === undefined) continue;
    kit.material = 'concrete'; const p = path.spot(s), y = deck(s) - deep;
    for (const d of legs) { const c = at(s, 0, d), ring = (q: number, wide: number) => Array.from({ length: [10, 6, 4][detail] }, (_, j, all = [10, 6, 4][detail]) => { const a = 2 * Math.PI * j / all; return v3(c.x + Math.cos(a) * wide, q, c.z + Math.sin(a) * wide); }); kit.loft(ring(bed(s) - 1.5, r), ring(y + 0.05, r), [false, false]); }
    if (legs.length > 1 && detail < 2) kit.beam(at(s, y - 0.35, -h * 0.55), at(s, y - 0.35, h * 0.55), 1.3, 0.8, v3(p.tx, 0, p.tz), [true, true]);
  }
}
