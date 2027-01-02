import type { Ground } from '../city.ts';
import type { Builder, Detail, MeshKit } from '../build.ts';
import { multipartCast } from './bronze.ts';
import { lettersCast } from './lettersCast.ts';
import { facade, front, steps, v3, window, type Row } from './modernParts.ts';

// Faculdade de Letras. CMC 2024 / DGT, survey of 1966 and built elevations by Novais & Bramão.
// Local depths are negative into the building. See travessa-da-rua-do-norte/pass-118.md.
const skin = { wall: 'marble', trim: 'stone', roof: 'tile' };
const rows = [-1.9, 2.4, 6.7, 11].map((y) => window(y, 2.45, 0.97, { bars: [3, 2], frame: 0.1, deep: true }));

/**
 * Eloquence, philosophy, history and poetry by Salvador Barata Feyo, from the left as one faces the front: where each stands along it, by the LiDAR of 2024.
 * The figures are scripts/town/letters-statues.py; see dossiers/letters-statues.md. The pedestals stand in the flight of steps.
 */
export const ORATORS = [
  [-19, 'demosthenes'],
  [-5.2, 'aristotle'],
  [8.5, 'thucydides'],
  [21.8, 'sappho'],
] as const;
export const PEDESTAL = { out: 9.25, half: 0.54, deep: 0.515, top: 2.46, foot: 2.58 } as const;
const casts = ORATORS.map(([, who]) => multipartCast([lettersCast[who], lettersCast[`${who}Head`], lettersCast[`${who}Far`], lettersCast[`${who}Mass`]]));

function orators(kit: MeshKit, detail: Detail, year: number) {
  const { out, half, deep, top, foot } = PEDESTAL, fresh = year <= 1960;
  ORATORS.forEach(([x], i) => {
    kit.material = fresh ? 'stoneAnca' : 'stoneAncaOld';
    if (detail < 2) kit.box(x, out, -0.9, 0.78, half - 0.04, deep - 0.04);
    kit.box(x, out, detail < 2 ? 0.78 : -0.9, top, half, deep, [true, true]);
    casts[i](kit, v3(x, foot, out), detail, fresh ? 'carvedAncaPale' : 'carvedAncaGrey');
  });
}

export const letters: Builder = (kit, _it, ground, detail, year) => {
  const walls = facades(kit, ground, detail);
  const surfaces = roofSurfaces(kit);
  entrance(kit, ground, detail);
  orators(kit, detail, year);
  courtyard(walls, detail);
  wings(kit, detail, walls, surfaces);
  auditorium(kit, detail, walls, surfaces);
  if (detail !== 2) roofLights(kit, detail, surfaces);
};

function facades(kit: MeshKit, ground: Ground, detail: Detail) {
  /** The back of the parapet, over the gutter of the roof behind it. */
  const behind = (face: ReturnType<typeof facade>, w: number, d: number, top: number) =>
    kit.quad(face.at(0, 14, d), face.at(w, 14, d), face.at(w, top, d), face.at(0, top, d), face.out.clone().negate());
  const wall = (
    x: number,
    z: number,
    endX: number,
    endZ: number,
    h: number,
    n: number,
    lights: Row[] = rows,
    low = -17,
    basement = true,
  ) => {
    const w = Math.hypot(endX - x, endZ - z);
    const face = facade(kit, x, z, (z - endZ) / w, (endX - x) / w);
    if (detail === 2) {
      // The remote silhouette follows the surveyed wall and every change of roof.
      kit.material = skin.wall;
      // without its parapet, whose back would be open over the roof
      face.panel(0, w, low, h === 14.55 ? 14.07 : h, 0);
      if (n > 1 && lights.length && w > 8) {
        kit.material = 'glass';
        for (const row of lights)
          if (row.y >= Math.max(0, low) && row.t <= h) face.panel(0.8, w - 0.8, row.y, row.t, 0.08);
      }
      return face;
    }
    front(face, 0, w, low, h, lights, skin, detail, { n, land: ground, cellar: basement && 'plain' });
    kit.material = skin.trim;
    if (!detail) face.block(0, w, h - 0.24, h, 0, 0.26);
    else if (h !== 14.55) face.panel(0, w, h - 0.24, h, 0.02);
    if (h === 14.55) {
      face.block(0, w, h - 0.6, h + 0.17, -0.55, 0.16);
      behind(face, w, -0.55, h + 0.17);
    }
    return face;
  };
  const blank = (x: number, z: number, endX: number, endZ: number, h: number, low = -17) =>
    wall(x, z, endX, endZ, h, 1, [], low, false);
  return { wall, blank };
}

type Walls = ReturnType<typeof facades>;

function entrance(kit: MeshKit, ground: Ground, detail: Detail) {
  const f = facade(kit, 0, 0, 0, 1);
  // Raised entrance block. Thirteen bays on all four levels, only five doors.
  const centre = 1.75,
    pitch = 3.36,
    l = centre - 6.5 * pitch,
    r = centre + 6.5 * pitch;
  if (detail === 2) {
    kit.material = skin.wall;
    f.panel(-24, 27.5, -6, 19.5, 0);
    kit.material = 'glass';
    for (let i = -6; i <= 6; i++) {
      const u = centre + i * pitch;
      f.panel(u - 1.06, u + 1.06, 2.45, 13.6, 0.05);
    }
    kit.material = 'door';
    f.panel(centre - 2.5 * pitch, centre + 2.5 * pitch, 0, 5.38, 0.08);
    return;
  }
  kit.material = skin.wall;
  f.panel(-24, l, -6, 15, 0);
  f.panel(r, 27.5, -6, 15, 0);
  f.panel(l, r, -6, 15, -0.86);
  const base = 1.25;
  kit.material = skin.trim;
  f.block(l - 0.23, r + 0.23, -6, base, -0.86, 0);
  f.block(l - 0.37, r + 0.37, 14.4, 15, -0.86, 0.2);
  f.block(l - 0.6, r + 0.6, 14.88, 15.15, -0.86, 0.52);
  f.panel(-24, 27.5, 15, 19.5, 0);
  f.block(-24.4, 27.9, 19.28, 19.55, 0, 0.4);
  for (let i = 0; i <= 13; i++) {
    const u = l + i * pitch;
    // The cornice covers the head of each pier.
    f.block(u - 0.44, u + 0.44, base, 14.4, -0.86, 0.06, false, !detail);
  }
  for (let i = -6; i <= 6; i++) {
    const gate = Math.abs(i) <= 2,
      u = centre + i * pitch;
    for (let k = 0; k <= 3; k++) {
      const door = gate && k === 0,
        attic = k === 3;
      const a = attic ? 15.18 : door ? base : 2.45 + 4.3 * k;
      const b = attic ? 17.38 : door ? 5.38 : a + 2.55;
      const w = attic ? 0.77 : door ? 1.01 : 1.06,
        d = attic ? 0.02 : -0.83;
      kit.material = door ? 'door' : 'glass';
      f.panel(u - w, u + w, a, b, d);

      kit.material = skin.trim;
      if (attic && detail === 0) {
        for (const x of [u - w, u + w]) f.block(x - 0.08, x + 0.08, a, b, 0, 0.24, false);
        f.block(u - w - 0.08, u + w + 0.08, b, b + 0.14, 0, 0.24);
      }
      if (!detail) {
        kit.material = door ? 'iron' : 'white';
        const count = attic || door ? 2 : 3;
        // The attic jambs swallow the outer bars. No head of a bar is seen
        // under the cornice, and the crossbars end inside the uprights.
        for (let j = attic ? 1 : 0; j <= (attic ? 1 : count); j++) {
          const x = u - w + (2 * w * j) / count;
          f.block(x - 0.036, x + 0.036, a, b, d, d + 0.07, false);
        }
        for (const y of attic ? [a + 0.72, a + 1.44] : door ? [b - 0.65] : [a + 1.23]) {
          f.panel(u - w, u + w, y - 0.045, y + 0.045, d + 0.07);
          for (const s of [-1, 1]) {
            const h = y + s * 0.045;
            kit.quad(f.at(u - w, h, d), f.at(u + w, h, d), f.at(u + w, h, d + 0.07), f.at(u - w, h, d + 0.07), v3(0, s, 0));
          }
        }
      }
    }
  }
  const span = 2.5 * pitch;
  kit.material = skin.trim;
  for (let i = -2.5; i <= 2.5; i++) {
    const u = centre + i * pitch;
    f.block(u - 0.6, u + 0.6, base, 5.45, -0.81, 0.75, false, false);
  }
  f.block(centre - span - 0.62, centre + span + 0.62, 5.35, 6.04, -0.85, 0.82);
  f.block(centre - span - 0.83, centre + span + 0.83, 6.04, 6.2, -0.85, 1.04);
  kit.material = 'paving';
  // The platform is level to 8.85 m from the front; its flight runs between the outer pedestals, beyond them it ends in a low rough wall.
  const [first, last] = [ORATORS[0][0] - PEDESTAL.half, ORATORS[3][0] + PEDESTAL.half];
  steps(f, (first + last) / 2, (last - first) / 2, 0.86, ground, detail, { landing: 8.85, spread: false, apron: 4 });
  for (const [a, b] of [[-21.6, first], [last, 27.3]]) {
    kit.material = 'paving';
    f.block(a, b, -0.9, 0.86, 0, 8.85);
    kit.material = 'rough';
    f.block(a, b, -0.9, 0.93, 8.85, 9.4);
  }
  kit.material = 'paving';
  steps(f, centre, 9.25, base, () => 0.86, detail, { landing: 1.55 });
  f.block(centre - 9.25, centre + 9.25, 0.84, base, -0.86, 0.01);
}

function courtyard({ wall, blank }: Walls, detail: Detail) {
  blank(-24, -8.25, -24, 0, 19.5);
  blank(27.5, 0, 27.5, -12.7, 19.5);
  blank(-24, -12.7, -24, -8.25, 19.5, 13.9);
  blank(-12.6, -12.7, -24, -12.7, 19.5, 13.9);
  blank(-12.6, -18.2, -12.6, -12.7, 19.5, 13.9);
  blank(27.5, -12.7, 16.75, -12.7, 19.5, 13.9);
  wall(16.75, -12.7, 16.75, -18.2, 19.5, 1, rows, 13.9, false);
  wall(16.75, -18.2, -12.6, -18.2, 19.5, 9, [...rows, window(15.6, 1.6, 0.72)], 9, false);
  blank(16.75, -18.2, 9.5, -18.2, 9);
  blank(-5.4, -18.2, -12.6, -18.2, 9);
  // Courtyard wings, basement lights exposed on the falling north side.
  if (detail !== 2) blank(27.5, -12.7, 27.4, -12.7, 14.55);
  wall(-28, -8.25, -24, -8.25, 14.55, 1);
  wall(-28, -43.65, -28, -8.25, 14.55, 11);
  wall(27.4, -12.7, 27.4, -47.6, 14.55, 11);
  blank(27.4, -47.6, 25.8, -47.6, 14.55);
  wall(25.8, -47.6, 25.8, -61.35, 14.55, 4);
  wall(25.8, -61.35, 12.4, -61.35, 14.55, 4);
  blank(12.4, -61.35, 12.4, -58.55, 14.55);
  wall(12.4, -58.55, -17.6, -58.55, 14.55, 9);
  blank(-17.6, -58.55, -17.6, -55.65, 14.55);
  wall(-17.6, -55.65, -31.55, -55.65, 14.55, 4);
  wall(-31.55, -43.65, -28, -43.65, 14.55, 1);
  wall(-13.6, -18.2, -13.6, -43.65, 14.55, 8);
  wall(-13.6, -43.65, 16.75, -43.65, 14.55, 9);
  wall(16.75, -43.65, 16.75, -18.2, 14.55, 8);
  blank(-12.6, -18.2, -13.6, -18.2, 14.55);
}

function roofSurfaces(kit: MeshKit) {
  const top = v3(0, 1, 0);
  // Polygon ridges in plan (x, z, relative height). The two half hips
  // on the street block meet a taller hip over the centre, without a shared flat cap.
  const point = ([x, z, y]: P) => v3(x, y, z);
  const roof = (...path: P[]) => {
    for (let i = 2; i < path.length; i++) kit.tri(point(path[0]), point(path[i - 1]), point(path[i]), top);
  };
  const rect = (x0: number, z0: number, x1: number, z1: number, y: number) =>
    roof([x0, z0, y], [x1, z0, y], [x1, z1, y], [x0, z1, y]);
  return { point, roof, rect, top };
}

const ridge = 17.64;

type P = [number, number, number];
type Surfaces = ReturnType<typeof roofSurfaces>;

function wings(kit: MeshKit, detail: Detail, { wall, blank }: Walls, { point, roof, rect, top }: Surfaces) {
  const e = 18.45,
    h = 20.56,
    a: P = [-22.3, -1.35, e],
    b: P = [26.2, -1.35, e],
    c: P = [26.2, -11.65, e],
    d: P = [-22.3, -11.65, e],
    m: P = [-17.2, -6.5, h],
    n: P = [21.1, -6.5, h],
    p: P = [-8, -6.5, h],
    q: P = [11.6, -6.5, h],
    t: P = [-4.9, -9.6, 21.88],
    u: P = [8.5, -9.6, 21.88],
    v: P = [-12.1, -11.65, e],
    w: P = [16.2, -11.65, e],
    j: P = [-12.1, -17.65, e],
    k: P = [16.2, -17.65, e];
  kit.material = 'concrete';
  rect(-24, -12.7, 27.5, 0, e - 0.02);
  rect(-12.6, -18.2, 16.75, -12.7, e - 0.02);
  // Parapet coping and inward returns.
  for (const [x0, z0, x1, z1] of [
    [-24, -0.82, 27.5, 0],
    [-24, -12.7, -23.25, -0.82],
    [26.75, -12.7, 27.5, -0.82],
    [-23.25, -12.7, -12.6, -11.99],
    [16.75, -12.7, 26.75, -11.99],
    [-12.6, -18.2, -12.1, -11.99],
    [16.2, -18.2, 16.75, -11.99],
    [-12.1, -18.2, 16.2, -17.65],
  ]) {
    // Afar the coping slopes down to the roof, so that no parapet is open at its back.
    if (detail === 2) {
      const across = x1 - x0 < z1 - z0, rise = (x: number, z: number) =>
        (across ? x === (x0 < 1.75 ? x0 : x1) : z === (z1 === 0 ? z1 : z0)) ? 19.5 : e;
      roof([x0, z0, rise(x0, z0)], [x1, z0, rise(x1, z0)], [x1, z1, rise(x1, z1)], [x0, z1, rise(x0, z1)]);
    }
    else kit.box((x0 + x1) / 2, (z0 + z1) / 2, e - 0.03, 19.5, (x1 - x0) / 2, (z1 - z0) / 2, [false, true]);
  }
  kit.material = 'tile';
  roof(a, b, n, m);
  roof(a, m, d);
  roof(b, c, n);
  roof(d, m, p, v);
  roof(c, w, q, n);
  roof(p, q, u, t);
  roof(v, p, t, j);
  roof(w, k, u, q);
  roof(t, u, k, j);
  const y = 14.06,
    west: P = [-20.6, -50.6, ridge],
    rear: P = [17.6, -50.6, ridge],
    ne: P = [19.1, -54.65, 17.33],
    east: P = [22.08, -47.6, 16.5],
    joint: P = [22.08, -42.8, 16.5];
  roof([-28, -43.65, y], [-28, -8.25, y], [-20.6, -15.65, ridge], west, [-24.4, -49.65, 17.1]);
  roof([-28, -8.25, y], [-13.6, -8.25, y], [-20.6, -15.65, ridge]);
  roof([-20.6, -15.65, ridge], [-13.6, -8.25, y], [-13.6, -24, y], [-20.6, -24, ridge]);
  rect(-13.6, -18.2, -12.6, -12.7, y);
  roof([-17.6, -58.55, y], [12.4, -58.55, y], rear, [-9.65, -50.6, ridge]);
  roof([-17.6, -58.55, y], [-9.65, -50.6, ridge], west, [-17.6, -55.65, y]);
  // The step from this roof down to the one of the reading room, seen from the west.
  if (detail !== 2) kit.tri(point([-17.6, -58.55, y]), point(west), point([-17.6, -55.65, y]), v3(-1, 0, 0));
  roof([12.4, -58.55, y], [12.4, -61.35, y], ne, rear);
  roof([12.4, -61.35, y], [25.8, -61.35, y], ne);
  roof([25.8, -61.35, y], [25.8, -47.6, y], east, ne);
  roof(ne, east, rear);
  roof([27.4, -47.6, y], [27.4, -12.7, y], [22.08, -12.7, 16.5], joint);
  roof(east, [27.4, -47.6, y], joint);
  // The adjacent slopes start at the same ridge but run to eaves 1.6 m apart.
  // Close the step down to the shorter slope, then only above the return of the parapet.
  const [rx, rz, ry] = east, inner = 25.8, outer = 27.4;
  const fall = (ry - y) / (outer - rx), high = ry - (inner - rx) * fall;
  const coping = detail === 2 ? 14.07 : 14.55, outward = v3(0, 0, -1);
  kit.material = skin.wall;
  kit.tri(point(east), v3(inner, high, rz), v3(inner, y, rz), outward);
  kit.tri(v3(inner, high, rz), v3(outer - (coping - y) / fall, coping, rz), v3(inner, coping, rz), outward);
  kit.material = 'tile';
  roof([16.75, -12.7, y], [22.08, -12.7, 16.5], joint, [16.75, -43.65, y]);
  roof(east, joint, [16.75, -43.65, y], rear);
  // The grey slopes toward the inner court end in a raised band, not at the outer eaves.
  kit.material = 'gravel';
  const corner: P = [-14.2, -44.25, 16.75],
    right: P = [16.75, -44.25, 16.75];
  roof(west, corner, [-14.2, -24, 16.75], [-20.6, -24, ridge]);
  roof(west, rear, right, corner);
  kit.material = 'stone';
  blank(-14.2, -24, -14.2, -44.25, 16.75, y);
  blank(-14.2, -44.25, 16.75, -44.25, 16.75, y);
  rect(-14.21, -44.26, -13.59, -24, 14.55);
  rect(-13.6, -44.26, 16.75, -43.65, 14.55);
  roof([-14.2, -24, y], [-13.6, -24, y], [-13.6, -43.65, y], [-14.2, -44.25, y]);
  roof([-14.2, -44.25, y], [-13.6, -43.65, y], [16.75, -43.65, y], [16.75, -44.25, y]);
  kit.tri(point(right), point(rear), v3(16.75, y, -43.65), v3(1, 0, 0));
  kit.tri(v3(-14.2, 16.75, -24), v3(-20.6, ridge, -24), v3(-13.6, y, -24), v3(0, 0, 1));
  // West reading room with a curved end and a low radial fan.
  const peak: P = [-31.55, -49.65, 16.95],
    end: P = [-24.4, -49.65, 17.1];
  kit.material = 'tile';
  roof(peak, end, [-28, -43.65, y], [-31.55, -43.65, y]);
  roof(peak, [-31.55, -55.65, y], [-17.6, -55.65, y], west, end);
  const arc = (i: number): P => [
    -31.55 - 6 * Math.sin((i * Math.PI) / 7),
    -49.65 - 6 * Math.cos((i * Math.PI) / 7),
    y,
  ];
  for (let i = 0; i < 7; i++) {
    const a = arc(i),
      b = arc(i + 1);
    const side = wall(
      a[0],
      a[1],
      b[0],
      b[1],
      14.55,
      1,
      rows.map((r) => ({ ...r, w: 0.57, frame: 0.04 })),
    );
    kit.material = 'tile';
    roof(a, b, peak);
    if (detail !== 2) {
      kit.material = 'stone';
      side.block(0, 2.67, 9.96, 10.18, 0, 0.24);
      kit.beam(point(a), point(peak), 0.13, 0.14, top, [true, true]);
    }
  }
}

function auditorium(kit: MeshKit, detail: Detail, { wall, blank }: Walls, { roof, rect }: Surfaces) {
  // The auditorium in the court: transverse hipped head and tapered lower body.
  const theatre = [window(2, 2.1, 0.69, { bars: [2, 3] })];
  wall(-6.5, -39, -6.5, -30.9, 6.51, 2, theatre);
  wall(10.6, -39, -6.5, -39, 6.51, 5, theatre);
  wall(10.6, -30.9, 10.6, -39, 6.51, 2, theatre);
  blank(-6.5, -30.9, -4.95, -30.9, 6.51);
  blank(8.95, -30.9, 10.6, -30.9, 6.51);
  wall(-4.95, -30.9, -5.4, -20.6, 5.55, 3, theatre);
  wall(9.5, -20.6, 8.95, -30.9, 5.55, 3, theatre);
  kit.material = skin.wall;
  kit.tri(v3(-4.95, 6.51, -30.9), v3(-4.95, 5.55, -30.9), v3(-5.4, 5.55, -20.6), v3(-1, 0, 0));
  kit.tri(v3(8.95, 6.51, -30.9), v3(8.95, 5.55, -30.9), v3(9.5, 5.55, -20.6), v3(1, 0, 0));
  blank(-5.4, -20.6, -5.4, -18.2, 9);
  blank(9.5, -18.2, 9.5, -20.6, 9);
  blank(9.5, -20.6, -5.4, -20.6, 9, 5.55);
  kit.material = 'gravel';
  rect(-5.4, -20.6, 9.5, -18.2, 9);
  kit.material = 'tile';
  const s: P = [-2.45, -34.95, 7.56],
    r2: P = [6.55, -34.95, 7.56],
    mid: P = [2, -34.5, 7.78],
    left: P = [-6.5, -30.9, 6.51],
    right2: P = [10.6, -30.9, 6.51],
    left2: P = [-4.95, -30.9, 6.51],
    right3: P = [8.95, -30.9, 6.51],
    back: P = [-6.5, -39, 6.51],
    back2: P = [10.6, -39, 6.51],
    bow: P = [2, -20.6, 7.78];
  kit.material = 'stone';
  for (const [x0, z0, x1, z1] of [
    [-6.5, -39, 10.6, -38.7],
    [-6.5, -38.7, -6.2, -30.9],
    [10.3, -38.7, 10.6, -30.9],
    [-6.2, -31.2, -4.95, -30.9],
    [8.95, -31.2, 10.3, -30.9],
  ])
    if (detail === 2) rect(x0, z0, x1, z1, 7.06);
    else kit.box((x0 + x1) / 2, (z0 + z1) / 2, 6.45, 7.06, (x1 - x0) / 2, (z1 - z0) / 2, [false, true]);
  kit.material = 'tile';
  roof(back, left, s);
  roof(back, s, r2, back2);
  roof(back2, r2, right2);
  roof(s, left, left2, mid);
  roof(r2, mid, right3, right2);
  roof(s, mid, r2);
  roof(mid, left2, [-5.4, -20.6, 5.55], bow);
  roof(mid, bow, [9.5, -20.6, 5.55], right3);
}

function roofLights(kit: MeshKit, detail: Detail, { roof, rect }: Surfaces) {
  const light = (x: number, z: number, h: number, dx: number, dz: number, wide = 0.42, deep = 0.32) => {
    const pane = (w: number, d: number, up: number) => {
      const p = (a: number, b: number): P => [x + a, z + b, h + a * dx + b * dz + up];
      roof(p(-w, -d), p(w, -d), p(w, d), p(-w, d));
    };
    kit.material = 'stone';
    pane(wide, deep, 0.09);
    kit.material = 'glass';
    pane(wide - 0.07, deep - 0.07, 0.12);
  };
  for (const z of [-45.1, -41, -38, -35, -31.6, -28.6, -25.6]) light(-24.4, z, 15.99, 0.485, 0, 0.54, 0.32);
  for (const x of [-9.8, -6.8, -3.7, -0.7, 2.4, 5.4, 8.35, 11.3, 13.8]) {
    const z = x > -4 && x < 0 ? -53.38 : -54.47;
    const h = ridge + (z + 50.6) * 0.452;
    // The slab hides the head of the stack, the tiles its foot.
    kit.material = 'stone';
    kit.box(x, z, h - 0.28, h + (detail ? 0.66 : 0.54), 0.25, 0.25, [false, false]);
    kit.material = 'slate';
    if (detail) rect(x - 0.25, z - 0.25, x + 0.25, z + 0.25, h + 0.66);
    else kit.box(x, z, h + 0.54, h + 0.66, 0.32, 0.32);
  }
  kit.material = 'marble';
  kit.box(-21.8, -43.55, 16.5, 18.55, 0.61, 0.4);
  kit.material = 'stone';
  kit.box(-21.8, -43.55, 18.55, 18.7, 0.74, 0.5);
  for (const x of [-29.7, -26.7])
    for (const sign of [-1, 1]) light(x, -49.65 + sign * 2.15, 16.07, 0, -sign * 0.48);
  light(-34.2, -49.65, 15.76, 0.48, 0);
}
