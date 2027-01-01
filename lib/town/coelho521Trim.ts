import { Vector3 } from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P } from './city.ts';
import { street, type Detail } from './vasco522.ts';
import { coelho592Trim } from './coelho592.ts';

// Rua Coelho da Rocha, ticket 521, Street View of June 2026:
// sites/coimbra-timeline/dossiers/today/coelho-da-rocha/README.md.
const BLUE = 1921501021, PINK = 1436445734, OCHRE = 775568243;
type Face = ReturnType<typeof street>['f'];

/** Any street wall of the house, metres from its left corner. */
function wall(kit: MeshKit, h: House, edge: number): Face {
  const o = h.outline!, [x, z] = o[edge], [p, q] = o[(edge + 1) % o.length], l = Math.hypot(p - x, q - z);
  return facade(kit, x, z, (z - q) / l, (p - x) / l);
}
/** A window on the wall: frame, glass and bars. */
function light(f: Face, a: number, b: number, y0: number, y1: number, cols: number, rows: number, band: string, detail: Detail) {
  f.kit.material = band; f.block(a - .13, b + .13, y0 - .13, y1 + .13, 0, .05);
  f.kit.material = 'glass'; f.panel(a, b, y0, y1, .06);
  if (detail === 2) return;
  f.kit.material = 'white';
  for (let i = 0; i <= cols; i++) { const u = a + (b - a) * i / cols; f.block(u - .03, u + .03, y0, y1, .06, .09); }
  for (let i = 0; i <= rows; i++) { const y = y0 + (y1 - y0) * i / rows; f.block(a, b, y - .025, y + .025, .06, .09); }
}

/** The blue house: a tall light of small panes over the door, one window a floor, then two glazed doors a floor behind a long balcony of white boards. */
function blue(kit: MeshKit, h: House, detail: Detail) {
  const f = wall(kit, h, 1), y = h.floor, band = 'limeCream';
  light(f, 1.05, 1.93, y + 3.2, y + 6.05, detail ? 2 : 3, detail ? 4 : 7, 'white', detail);
  light(f, 3.6, 5, y + 1.75, y + 3, 2, 1, band, detail);
  light(f, 3.6, 5, y + 4.87, y + 6.15, 2, 1, band, detail);
  for (const s of [.65, 3.65]) {
    for (const [a, b] of [[7.15, 8.4], [9, 10.2]]) light(f, a, b, y + s + .06, y + s + 2.4, 2, 1, band, detail);
    kit.material = 'white';
    const a = 6.15, b = 11.95, out = .95;
    f.block(a, b, y + s - .16, y + s, 0, out);
    kit.quad(f.at(a, y + s - .16, 0), f.at(b, y + s - .16, 0), f.at(b, y + s - .16, out), f.at(a, y + s - .16, out), new Vector3(0, -1, 0));
    // Three boards along the edge and round both ends
    for (const v of detail === 2 ? [.4] : [.12, .4, .68]) {
      const w = detail === 2 ? .7 : .19, p = y + s + (detail === 2 ? .12 : v), q = p + w;
      for (const [c, d, m, n] of [[a, b, out - .05, out], [a, a + .05, 0, out], [b - .05, b, 0, out]]) {
        f.block(c, d, p, q, m, n);
        kit.quad(f.at(c, p, m), f.at(d, p, m), f.at(d, q, m), f.at(c, q, m), f.out.clone().negate());
      }
    }
    if (detail === 2) continue;
    kit.material = 'iron'; f.block(a, b, y + s + 1.02, y + s + 1.06, out - .05, out);
    for (let i = 0; i <= 5; i++) { const u = a + .03 + (b - a - .06) * i / 5; f.block(u - .02, u + .02, y + s, y + s + 1.04, out - .06, out - .02); }
  }
}

/** 151: the left half of each balcony has a solid guard, the right half bars. */
function halves(kit: MeshKit, h: House) {
  const { f, l } = street(kit, h), eaves = h.front!.profile?.parts?.[0].eaves ?? h.lidar?.parts?.[0].eaves ?? 61.4, step = (eaves - h.floor) / 3;
  kit.material = h.front!.wall!;
  for (const i of [1, 2]) for (const u of [l / 4, l * 3 / 4]) {
    const y = h.floor + step * i, a = u - .92, b = u + .05;
    f.block(a, b, y - .1, y + 1.02, .5, .64);
    kit.quad(f.at(a, y - .1, .5), f.at(b, y - .1, .5), f.at(b, y + 1.02, .5), f.at(a, y + 1.02, .5), f.out.clone().negate());
    f.block(a, a + .08, y - .1, y + 1.02, 0, .64);
    kit.quad(f.at(a + .08, y, 0), f.at(a + .08, y, .5), f.at(a + .08, y + 1.02, .5), f.at(a + .08, y + 1.02, 0), f.at(1, 0, 0).sub(f.at(0, 0, 0)));
  }
}

/** 151: the stair beside the house is open to the street: a roof on a tall end wall, two flights and two landings under it.
 * Takes the place of the closed volume over the same ring; true when drawn. */
export function coelhoStair(kit: MeshKit, h: House, wing: { ring: readonly P[]; eaves: number; planes?: readonly (readonly number[])[] }, detail: Detail): boolean {
  if (h.seed !== PINK || h.front?.from !== 2026 || wing.eaves !== 61.7 || wing.ring.length !== 4) return false;
  const [A, B, C, D] = wing.ring, F = h.floor, foot = Math.min(h.foot, F - .6), save = kit.material;
  // u from the house to the end wall, v from the street to the back
  const at = (u: number, v: number, y: number) => new Vector3(
    (A[0] * (1 - u) + B[0] * u) * (1 - v) + (D[0] * (1 - u) + C[0] * u) * v, y,
    (A[1] * (1 - u) + B[1] * u) * (1 - v) + (D[1] * (1 - u) + C[1] * u) * v);
  const [sx, sz, base] = wing.planes![0], roof = (u: number, v: number) => { const p = at(u, v, 0); return base + sx * (p.x - h.outline![0][0]) + sz * (p.z - h.outline![0][1]); };
  const U = at(1, .5, 0).sub(at(0, .5, 0)).normalize(), V = at(.5, 1, 0).sub(at(.5, 0, 0)).normalize(), Y = new Vector3(0, 1, 0);
  /** Heights may be given at both ends of v, for the flights. */
  const box = (u0: number, u1: number, v0: number, v1: number, y0: number | [number, number], y1: number | [number, number]) => {
    const [a, b] = typeof y0 === 'number' ? [y0, y0] : y0, [c, d] = typeof y1 === 'number' ? [y1, y1] : y1;
    kit.quad(at(u0, v0, a), at(u1, v0, a), at(u1, v0, c), at(u0, v0, c), V.clone().negate());
    kit.quad(at(u0, v1, b), at(u1, v1, b), at(u1, v1, d), at(u0, v1, d), V);
    kit.quad(at(u0, v0, a), at(u0, v1, b), at(u0, v1, d), at(u0, v0, c), U.clone().negate());
    kit.quad(at(u1, v0, a), at(u1, v1, b), at(u1, v1, d), at(u1, v0, c), U);
    kit.quad(at(u0, v0, c), at(u1, v0, c), at(u1, v1, d), at(u0, v1, d), Y);
    kit.quad(at(u0, v0, a), at(u1, v0, a), at(u1, v1, b), at(u0, v1, b), Y.clone().negate());
  };
  const head = (u: number): [number, number] => [roof(u, 0) - .2, roof(u, 1) - .2], wallOf = h.front.wall!;
  kit.material = wallOf;
  box(.88, 1, 0, 1, foot, head(1));
  box(.7, .88, 0, .04, foot, head(.8)[0]);
  box(0, .88, .965, 1, foot, [roof(.4, .965) - .2, roof(.4, 1) - .2]);
  box(0, .015, 0, .965, foot, head(0));
  // Tiles over a plastered ceiling
  const o = -.05, e = 1.09;
  kit.quad(at(o + .05, o, roof(0, o)), at(e, o, roof(e, o)), at(e, 1, roof(e, 1)), at(0, 1, roof(0, 1)), (kit.material = 'tile', Y));
  kit.material = 'limeOld';
  kit.quad(at(0, o, roof(0, o) - .22), at(e, o, roof(e, o) - .22), at(e, 1, roof(e, 1) - .22), at(0, 1, roof(0, 1) - .22), Y.clone().negate());
  kit.quad(at(0, o, roof(0, o) - .22), at(e, o, roof(e, o) - .22), at(e, o, roof(e, o)), at(0, o, roof(0, o)), V.clone().negate());
  kit.quad(at(e, o, roof(e, o) - .22), at(e, 1, roof(e, 1) - .22), at(e, 1, roof(e, 1)), at(e, o, roof(e, o)), U);
  kit.quad(at(0, 1, roof(0, 1) - .22), at(e, 1, roof(e, 1) - .22), at(e, 1, roof(e, 1)), at(0, 1, roof(0, 1)), V);
  kit.quad(at(0, o, roof(0, o) - .22), at(0, 1, roof(0, 1) - .22), at(0, 1, roof(0, 1)), at(0, o, roof(0, o)), U.clone().negate());
  const mid = F + 2.6, up = F + 4.45;
  const flight = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => {
    const n = detail ? detail === 1 ? 6 : 1 : Math.round((y1 - y0) / .18);
    kit.material = 'concrete';
    if (n === 1) { box(u0, u1, v0, v1, [y0 - .3, y1 - .3], [y0, y1]); return; }
    for (let i = 0; i < n; i++) {
      const y = y0 + (y1 - y0) * (i + 1) / n;
      box(u0, u1, v0 + (v1 - v0) * i / n, v0 + (v1 - v0) * (i + 1) / n, i ? y - (y1 - y0) / n - .22 : y0 - .4, y);
    }
  };
  flight(.42, .86, .02, .7, F, mid);
  flight(.03, .4, .7, .3, mid, up);
  kit.material = 'concrete';
  box(.015, .88, .7, .965, mid - .2, mid);
  box(.015, .7, 0, .3, up - .2, up);
  kit.material = wallOf;
  box(-.02, .7, -.03, .01, up - .3, up + .98);
  // The guard of the upper flight and of its landing, solid too
  box(.395, .425, .3, .7, [up - .3, mid - .3], [up + .95, mid + .95]);
  // Doors of the flats and two small lights on the wall of the house
  const plate = (v0: number, v1: number, y0: number, y1: number, finish: string, d = .02) => { kit.material = finish; kit.quad(at(d, v0, y0), at(d, v1, y0), at(d, v1, y1), at(d, v0, y1), U); };
  plate(.76, .9, mid, mid + 2.05, 'timberDark'); plate(.17, .28, up, up + 2.05, 'timberDark');
  if (detail < 2) for (const [v, y] of [[.05, up + 1.1], [.42, up + 1.1], [.1, F + 1.1]]) { plate(v, v + .09, y, y + .75, 'white'); plate(v + .012, v + .078, y + .07, y + .68, 'glass', .026); }
  if (detail === 0) {
    kit.material = 'ironWhite';
    for (let i = 0; i <= 14; i++) { const v = .02 + .68 * i / 14, y = F + (mid - F) * i / 14; box(.43, .44, v, v + .004, y, y + 1); }
    box(.428, .442, .02, .7, [F + .97, mid + .97], [F + 1.02, mid + 1.02]);
  }
  kit.material = save;
  return true;
}

export function coelhoTrim(kit: MeshKit, h: House, detail: Detail) {
  if (h.front?.from !== 2026 || !h.outline) return;
  coelho592Trim(kit, h, detail);
  const save = kit.material;
  if (h.seed === BLUE) blue(kit, h, detail);
  else if (h.seed === PINK) halves(kit, h);
  else if (h.seed === OCHRE) {
    // Two small windows stand on the line of the eaves, on either side of the ridge
    const { f, l } = street(kit, h), y = h.front.profile?.eaves ?? h.lidar?.eaves;
    if (y != null) for (const u of [.31, .58]) light(f, u * l - .58, u * l + .58, y + .2, y + 1.1, 2, 1, 'limeOld', detail);
  }
  kit.material = save;
}
