import { onFloor } from './sameFloor.ts';
import type { Detail } from './build.ts';
import type { House } from './city.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit, type V3 } from '../../src/world3d/landmarks/meshKit.ts';

// Edifício Chiado, 2442, the cast-iron front of 1910 on Rua Ferreira Borges.
// commons-edificio-do-chiado-131a54f (2010), ff52914 and ca4e127 (2025):
// three glazed galleries and a low open one between plain piers, each in two
// wide fields and a narrow middle one. No lettering of the shops is shown.
const SEED = 1320891522, FLOOR = 26.91;
/** Shares of the storeys within the measured eaves, for the record in fronts.ts too. */
export const CHIADO_STOREYS = [5.05, 3.3, 3.2, 3.2, 1.95] as const;
export const CHIADO_SPAN = [.175, .825] as const;
const RECESS = .62, IRON = 'wine';

export const isChiado = (h: House) => h.seed === SEED && onFloor(h,FLOOR) && h.floors === 5 && !h.front &&
  h.outline?.length === 5 && h.outline[0][0] === -281.9 && h.outline[0][1] === 42.2 &&
  h.outline[1][0] === -283.7 && h.outline[1][1] === 53.1;

export function chiadoFront(kit: MeshKit, h: House, floors: readonly number[], detail: Detail) {
  if (!isChiado(h) || detail === 2 || floors.length !== 5) return;
  const saved = kit.material, [a, b] = h.outline!, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l);
  const left = (CHIADO_SPAN[0] - .5) * l, right = (CHIADO_SPAN[1] - .5) * l;
  // the two iron columns stand either side of the narrow middle field
  const columns = [-.75, .75];
  const fields: [number, number][] = [[left, -.75], [-.75, .75], [.75, right]];
  const level = floors.reduce<number[]>((all, v) => [...all, all[all.length - 1] + v], [h.floor]);
  const bar = (p: V3, q: V3, t = .035) => kit.beam(p, q, t, t, f.out);
  const line = (points: [number, number][], d: number, t: number) => {
    for (let i = 1; i < points.length; i++) bar(f.at(...points[i - 1], d), f.at(...points[i], d), t);
  };
  const arc = (u: number, y: number, r: number, from: number, to: number, n: number): [number, number][] =>
    Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n; return [u + r * Math.cos(t), y + r * Math.sin(t)]; });

  for (let i = 1; i < 5; i++) {
    const y = level[i], top = level[i + 1], open = i === 4;
    // the slab and the pale beam that carries it
    kit.material = 'white';
    f.block(left - .12, right + .12, y - .17, y + .05, -.02, .2);
    kit.material = IRON;
    const head = top - (open ? .5 : .3), rail = y + (open ? .74 : .86);
    for (const u of columns) f.block(u - .045, u + .045, y + .05, head, -.02, .07);
    f.block(left, right, rail - .025, rail + .025, .1, .16);
    f.block(left, right, y + .1, y + .135, .1, .16);
    if (detail) continue;
    // The guard is a row of paired scrolls; two rings and an upright read the same.
    const n = Math.round((right - left) / .42), step = (right - left) / n, h0 = y + .135, h1 = rail - .025;
    for (let k = 0; k <= n; k++) bar(f.at(left + k * step, h0, .13), f.at(left + k * step, h1, .13), .022);
    for (let k = 0; k < n; k++) {
      const u = left + (k + .5) * step, r = Math.min(step * .42, (h1 - h0) * .24);
      line(arc(u, h0 + r + .01, r, 0, Math.PI * 2, 8), .13, .018);
      line(arc(u, h1 - r - .01, r, 0, Math.PI * 2, 8), .13, .018);
    }
    if (open) continue;
    // Flat iron arches over the wide fields, a pierced panel over the middle one.
    for (const [p, q] of [fields[0], fields[2]]) {
      const curve = Array.from({ length: 13 }, (_, k): [number, number] => {
        const t = k / 12, s = 2 * t - 1; return [p + (q - p) * t, head - .06 - .52 * s * s * s * s];
      });
      line(curve, .04, .04);
      for (const [u, side] of [[p, 1], [q, -1]] as const) line(arc(u + side * .2, head - .2, .13, 0, Math.PI * 2, 8), .04, .02);
      for (const k of [3, 5, 7, 9]) bar(f.at(curve[k][0], curve[k][1], .04), f.at(curve[k][0], head, .04), .018);
    }
    bar(f.at(-.75, head - .55, .04), f.at(.75, head - .55, .04), .035);
    for (const u of [-.37, .37]) for (const r of [.24, .11]) line(arc(u, head - .28, r, 0, Math.PI * 2, 10), .04, .02);
    // Behind them lozenges in the wide windows, upright panes at the sides and in the middle.
    const d = .05 - RECESS, foot = y + .06, sash = head + .12;
    for (const [p, q] of [fields[0], fields[2]]) {
      const side = .62, outer = p === left ? p + side : p, inner = p === left ? q : q - side, w = (inner - outer) / 3;
      const mid = (foot + sash) / 2;
      bar(f.at(p === left ? outer : inner, foot, d), f.at(p === left ? outer : inner, sash, d), .05);
      for (let k = 0; k < 3; k++) for (const [y0, y1] of [[foot, mid], [mid, sash]]) {
        const u = outer + k * w;
        bar(f.at(u, y0, d), f.at(u + w, y1, d), .03); bar(f.at(u + w, y0, d), f.at(u, y1, d), .03);
      }
      const [s0, s1] = p === left ? [p, outer] : [inner, q];
      bar(f.at((s0 + s1) / 2, foot, d), f.at((s0 + s1) / 2, sash, d), .025);
      for (const t of [.36, .68]) bar(f.at(s0, foot + (sash - foot) * t, d), f.at(s1, foot + (sash - foot) * t, d), .025);
    }
    for (const u of [-.75, -.25, .25, .75]) bar(f.at(u, foot, d), f.at(u, sash, d), .035);
    for (const t of [.36, .68]) bar(f.at(-.75, foot + (sash - foot) * t, d), f.at(.75, foot + (sash - foot) * t, d), .025);
  }

  // the top: a low bowed gable with a moulding, falling to short level shoulders
  const eaves = level[5], shape = (u: number) => {
    const t = Math.abs(u) / (l / 2);
    return eaves + .35 + (t < .42 ? .62 + .5 * Math.sqrt(1 - (t / .42) ** 2) : t < .8 ? .62 * (1 - (t - .42) / .38) ** 1.4 : 0);
  };
  const n = detail ? 14 : 36, ring = Array.from({ length: n + 1 }, (_, k) => { const u = (k / n - .5) * l; return [u, shape(u)] as const; });
  for (let k = 0; k < n; k++) {
    const [u, y] = ring[k], [v, z] = ring[k + 1];
    kit.material = 'rose';
    kit.quad(f.at(u, eaves - .3, .05), f.at(v, eaves - .3, .05), f.at(v, z, .05), f.at(u, y, .05), f.out);
    kit.quad(f.at(u, eaves - .3, -.26), f.at(v, eaves - .3, -.26), f.at(v, z, -.26), f.at(u, y, -.26), f.out.clone().negate());
    kit.material = 'white';
    kit.quad(f.at(u, y - .16, .15), f.at(v, z - .16, .15), f.at(v, z + .07, .19), f.at(u, y + .07, .19), f.out);
    kit.quad(f.at(u, y + .07, .19), f.at(v, z + .07, .19), f.at(v, z + .07, -.3), f.at(u, y + .07, -.3), v3(0, 1, 0));
    kit.quad(f.at(u, y - .16, .05), f.at(v, z - .16, .05), f.at(v, z - .16, .15), f.at(u, y - .16, .15), v3(0, -1, 0));
  }
  kit.material = 'rose';
  for (const s of [-1, 1]) {
    const y = shape(l / 2), p = [f.at(s * l / 2, eaves - .3, -.26), f.at(s * l / 2, eaves - .3, .05), f.at(s * l / 2, y, .05), f.at(s * l / 2, y, -.26)];
    kit.quad(p[0], p[1], p[2], p[3], f.at(s, 0, 0).sub(f.at(0, 0, 0)));
  }
  // rainwater pipes at both party walls and the pole over the gable
  kit.material = IRON;
  for (const s of [-1, 1]) f.block(s * (l / 2 - .14) - .05, s * (l / 2 - .14) + .05, level[1] + .1, eaves + .1, .04, .14);
  if (!detail) bar(f.at(0, shape(0), -.05), f.at(0, shape(0) + 1.25, -.05), .04);

  // the pale moulding over the shops, and the fan of glass that rises from the wall to its lip on brackets
  kit.material = 'white';
  f.block(-l / 2, l / 2, level[1] - .42, level[1] - .2, .03, .26);
  const back = level[1] - 1.02, lip = level[1] - .5, reach = 1.5, edge = l / 2 - .1;
  const rib = (t: number): [V3, V3] => {
    const u = (t - .5) * 2, end = Math.sign(u) * Math.max(0, Math.abs(u) - .82) / .18;
    return [f.at(u * (edge - .35), back, .06), f.at(u * edge, lip, reach * Math.sqrt(Math.max(.08, 1 - .92 * end * end)))];
  };
  const m = detail ? 10 : 26, ribs = Array.from({ length: m + 1 }, (_, k) => rib(k / m));
  for (let k = 0; k < m; k++) {
    const [[p, q], [r, s]] = [ribs[k], ribs[k + 1]];
    kit.material = 'glassRoof';
    kit.quad(p, r, s, q, v3(0, 1, 0)); kit.quad(p, r, s, q, v3(0, -1, 0));
    kit.material = IRON;
    kit.beam(q, s, .05, .09, v3(0, 1, 0));
    if (!detail) kit.beam(r, s, .025, .04, v3(0, 1, 0));
  }
  for (const u of [-l / 2 + .62, columns[0] - .12, columns[1] + .12, l / 2 - .62]) {
    kit.beam(f.at(u, back - 1.3, .1), f.at(u, back - .1, .1), .05, .05, f.out);
    const curve = Array.from({ length: 7 }, (_, k) => { const t = k / 6 * Math.PI / 2; return f.at(u, back - 1.2 + (lip - back + 1.1) * Math.sin(t), .1 + 1.25 * (1 - Math.cos(t))); });
    for (let k = 1; k < curve.length; k++) kit.beam(curve[k - 1], curve[k], .04, .04, v3(0, 1, 0));
  }
  kit.material = saved;
}

/** 3699, next door: the middle axis stands out over the street as a shallow
 * oriel from the second to the fifth upper floor, with paired casements. */
export function chiadoNeighbour(kit: MeshKit, h: House, floors: readonly number[], detail: Detail) {
  if (h.seed !== 1675513216 || detail === 2 || h.front || h.floors !== 7 || floors.length !== 7 ||
      h.outline?.[0][0] !== -281.2 || h.outline[1][0] !== -281.7) return;
  const saved = kit.material, [a, b] = h.outline, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const f = facade(kit, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -(b[1] - a[1]) / l, (b[0] - a[0]) / l);
  const level = floors.reduce<number[]>((all, v) => [...all, all[all.length - 1] + v], [h.floor]), half = 1.45, d = .5;
  kit.material = 'limeGrey';
  f.block(-half, half, level[2] - .1, level[5] - .12, -.02, d);
  kit.material = 'white';
  for (const i of [3, 4]) f.block(-half - .05, half + .05, level[i] + .1, level[i] + .24, -.02, d + .06);
  for (const s of [-1, 1]) f.block(s * (l / 2 - .3) - .16, s * (l / 2 - .3) + .16, level[1], level[6], -.02, .07);
  // the cornice in front of the top storey, which stands back from the street
  f.block(-l / 2, l / 2, level[6] - .12, level[6] + .16, -.02, .5);
  f.block(-l / 2, l / 2, level[5] - .12, level[5] + .02, -.02, .34);
  for (let i = 2; i < 5; i++) for (const s of [-1, 1]) {
    const u = s * .58, y0 = level[i] + .85, y1 = level[i] + 2.35;
    kit.material = 'white'; f.block(u - .5, u + .5, y0 - .07, y1 + .07, d - .01, d + .03);
    kit.material = 'glass'; f.panel(u - .42, u + .42, y0, y1, d + .035);
    if (detail) continue;
    kit.material = 'white';
    f.block(u - .03, u + .03, y0, y1, d + .035, d + .06); f.block(u - .42, u + .42, (y0 + y1) / 2 - .02, (y0 + y1) / 2 + .02, d + .035, d + .055);
  }
  kit.material = saved;
}
