import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';

/**
 * 1873, Rua Oliveira Matos, 2026: the wall beside the gate and the wide wooden eaves of the street and of that wall (ticket 515).
 * Openings measured on Street View zhBlxdVrV7C1od4ubCtDQA, June 2026. The steps under the garden door stand behind the fence: a guess.
 * Dossier: dossiers/today/rua-oliveira-matos
 */
const SEED = 1510569105, OUT = 0.85, FALL = 0.22;
/** The turret over the entrance breaks the eaves of the street front: metres from its left end. */
const TURRET = [4.35, 7.9] as const;
const window = (u: number, half: number, y0: number, y1: number): Hole => ({ u, half, y0, y1, pane: 'casement', grid: [2, 4], own: true });
const ROWS: readonly (readonly Hole[])[] = [
  [window(2.3, 0.42, 2.46, 4.41), { u: 5, half: 0.5, y0: 1.3, y1: 4.41, pane: 'door', surveyedEntry: true, glazed: true, colour: 'white' }, window(8.1, 0.4, 2.46, 4.41), window(13.1, 0.4, 2.46, 4.41)],
  [2.3, 5, 8.1, 13.2].map(u => window(u, 0.41, 1.2, 2.92)),
];

export const casaArteNova = (h: House, look: Look): Look => {
  const ring = h.outline;
  // The separate building behind the gate (13885, ticket 1368) has one inferred
  // row along its full length. The two roof steps must not repeat the entrance.
  if (h.seed === 1685997565 && ring && h.front?.profile?.parts?.length === 3 && !h.front.ground) {
    const [a, b] = ring, length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { ...look, holes(s, i, l) {
      if (s.edge !== 0) return look.holes(s, i, l);
      const mid = s.f.at(0, 0, 0), centre = Math.hypot(mid.x - a[0], mid.z - a[1]);
      // The former continuous elevation ended after eight openings on the rising ground.
      return look.holes(s, i, length).slice(0, 8).flatMap(o => {
        const u = o.u + length / 2 - centre, limit = l / 2 - o.half - .18;
        if (u < -l / 2 || u >= l / 2) return [];
        const centreU = Math.max(-limit, Math.min(limit, u));
        if (i || o.pane !== 'door' || !look.land) return [{ ...o, u: centreU }];
        // The baked land is relative to the floor, rounded to decimetres.
        // Keep the single inferred doorway clear of both jambs on the rising path.
        const land = look.land;
        const over = (offset: number) => { const p = s.f.at(centreU + offset, 0, .5); return land(p.x, p.z); };
        const y0 = Math.max(o.y0, Math.max(over(-o.half), over(o.half)) + .09);
        return [{ ...o, u: centreU, y0, y1: y0 + (o.y1 - o.y0), raisedEntry: true }];
      });
    } };
  }
  if (h.seed !== SEED || !ring || !h.front || h.floors !== 2) return look;
  const walls = [0, 1].map(k => {
    const a = ring[k], b = ring[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
    const mid = [0, 1].map(j => ring.reduce((s, p) => s + p[j], 0) / ring.length);
    const s = (mid[0] - a[0]) * n[0] + (mid[1] - a[1]) * n[1] > 0 ? -1 : 1;
    return { l, a, n: [n[0] * s, n[1] * s], x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2 };
  });
  return {
    ...look,
    holes: (s, i, l) => s.edge === 1 && ROWS[i] ? ROWS[i].map(o => ({ ...o, u: o.u - l / 2 })) : look.holes(s, i, l),
    front(f, levels, top, detail) {
      look.front?.(f, levels, top, detail);
      const { kit } = f, saved = kit.material, [street, side] = walls.map(w => facade(kit, w.x, w.z, w.n[0], w.n[1])), [L, S] = walls.map(w => w.l);
      const on = (w: typeof street, l: number) => (u: number, y: number, d: number) => w.at(u - l / 2, y, d), a = on(street, L), b = on(side, S);
      const box = (w: typeof street, l: number, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number) => w.block(u0 - l / 2, u1 - l / 2, y0, y1, d0, d1);

      // The band of tiles turns the corner with its mouldings.
      kit.material = look.band;
      box(side, S, 0, S, top - 1.11, top, 0, 0.053);
      for (const t of [top - 1.11, top - 0.985, top - 0.14]) box(side, S, 0, S, t, t + 0.073, 0.053, 0.147);
      kit.material = 'roofGreen'; side.panel(0.2 - S / 2, S / 2 - 0.2, top - 0.865, top - 0.208, 0.062);

      // Tiles above, boards below, a gutter board in front. At the corner the two slopes meet on a hip.
      const up = v3(0, 1, 0), down = v3(0, -1, 0);
      const run = (p: typeof a, u0: number, u1: number, o0: number, o1: number, out: V3) => {
        const y = top + 0.12, e = y - FALL, w0 = p(u0, y, -0.1), w1 = p(u1, y, -0.1), e0 = p(o0, e, OUT), e1 = p(o1, e, OUT);
        const low = (v: V3) => v.clone().setY(v.y - 0.1);
        kit.material = look.roof.tile; kit.quad(w0, w1, e1, e0, up);
        kit.material = 'timberWorn'; kit.quad(low(w0), low(w1), low(e1), low(e0), down); kit.quad(e0, e1, low(e1), low(e0), out);
        const along = p(1, 0, 0).sub(p(0, 0, 0));
        kit.quad(w0, e0, low(e0), low(w0), along.clone().negate()); kit.quad(w1, e1, low(e1), low(w1), along);
        if (detail) return;
        for (let i = 0, n = Math.round((u1 - u0) / 0.85); i <= n; i++) {
          const u = u0 + 0.08 + (u1 - u0 - 0.16) * i / n;
          kit.beam(p(u, y - 0.18, 0), p(u, e - 0.17, OUT - 0.06), 0.12, 0.14, up, [false, true]);
        }
      };
      run(a, 0, TURRET[0], 0, TURRET[0], street.out); run(a, TURRET[1], L, TURRET[1], L + OUT, street.out);
      run(b, 0, S, -OUT, S, side.out);

      // A tiled hood on two scrolled brackets over the garden door.
      const y = h.floor + 4.75, d = 1.3, [u0, u1] = [3.95, 6.05];
      kit.material = look.roof.tile;
      kit.quad(b(u0 + 0.35, y + 0.5, 0), b(u1 - 0.35, y + 0.5, 0), b(u1, y, d), b(u0, y, d), up);
      kit.tri(b(u0 + 0.35, y + 0.5, 0), b(u0, y, d), b(u0, y, 0), up); kit.tri(b(u1 - 0.35, y + 0.5, 0), b(u1, y, d), b(u1, y, 0), up);
      kit.material = 'timberWorn'; box(side, S, u0, u1, y - 0.1, y, 0, d);
      kit.material = 'iron';
      for (const u of [4.25, 5.75]) {
        kit.beam(b(u, y - 0.13, 0), b(u, y - 0.13, d - 0.1), 0.05, 0.05, up, [false, true]);
        kit.beam(b(u, y - 1.25, 0.03), b(u, y - 0.1, 0.03), 0.05, 0.05, side.out, [true, true]);
        const n = detail ? 3 : 7, bow = (t: number) => b(u, y - 1.2 + 1.05 * Math.sin(t * Math.PI / 2), 0.04 + (d - 0.2) * (1 - Math.cos(t * Math.PI / 2)));
        for (let i = 0; i < n; i++) kit.beam(bow(i / n), bow((i + 1) / n), 0.045, 0.045, side.out);
      }

      kit.material = 'stoneOld';
      const sill = h.floor + 1.3; box(side, S, 4.3, 5.7, h.floor - 0.4, sill, 0, 1);
      for (let i = 1; i < 6; i++) box(side, S, 5.7 + (i - 1) * 0.3, 5.7 + i * 0.3, h.floor - 0.4, sill - i * 0.2, 0, 1);
      kit.material = 'white';
      for (const u of [2.3, 5, 8.1, 13.2]) box(side, S, u - 0.55, u + 0.55, levels[1] + 1.05, levels[1] + 1.2, 0, 0.14);
      kit.material = saved;
    },
  };
};
