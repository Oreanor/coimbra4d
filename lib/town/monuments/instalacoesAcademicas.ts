import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { academicGarden } from './academicGarden.ts';
import { academicWorks, rehearsalStart, theatreStart } from './academicWorks.ts';
import { facade, footOf, v3, type Detail, type Facade, type MeshKit } from './modernParts.ts';

// Pessoa & Manta, Instalações Académicas. Elevations and floor plans in Constantino,
// PDF pp. 337–341. Each wing has its own ground datum on the sloping streets.
// In 1960 the theatre and the rehearsal rooms are still a building site: academicWorks.ts.
const OPENED = 1961;
const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);

function box(kit: MeshKit, material: string, l: number, r: number, back: number, front: number, y: number, top: number) {
  kit.material = material;
  kit.box((l + r) / 2, (back + front) / 2, y, top, (r - l) / 2, (front - back) / 2);
}

/** Glazing with slender metal uprights. Keep the panes continuous in the distance. */
function panes(f: Facade, l: number, r: number, y: number, t: number, n: number, detail: Detail, d = 0.02, bar?: number) {
  const { kit, panel } = f;
  kit.material = 'glass';
  panel(l, r, y, t, d);
  if (detail === 2) return;
  kit.material = 'ironWhite';
  if (detail === 0 || n < 8) for (let i = 0; i <= n; i++) {
    const u = l + (r - l) * i / n;
    panel(u - 0.027, u + 0.027, y, t, d + 0.028);
  }
  if (bar && !detail) panel(l, r, bar - 0.026, bar + 0.026, d + 0.03);
}

/** Horizontal courses of the light stone facing, with alternating end joints. */
function ashlar(f: Facade, l: number, r: number, y: number, top: number, d = 0.012) {
  const { kit, panel } = f;
  kit.material = 'limeSmoke';
  for (let i = 0; y + i * 0.52 < top; i++) {
    const h = y + i * 0.52;
    if (i) panel(l, r, h - 0.008, h + 0.008, d);
    for (let x = l + (i % 2 ? 0.83 : 1.66); x < r - 0.1; x += 1.66)
      panel(x - 0.008, x + 0.008, h, Math.min(h + 0.52, top), d);
  }
}

// Small, flat strokes for the two fixed names over the entrances. No posters or temporary banners.
const STROKES: Record<string, string> = {
  A: '062046 1545', C: '411001051646', D: '06003041453606', E: '40000646 0333',
  É: '40000646 0333', G: '411001051636454323', I: '2026', L: '000646',
  M: '0600234046', N: '06004640', O: '103041453616050110', R: '06003041423303 2346',
  T: '0040 2026', V: '002640',
};
function lettering(f: Facade, text: string, centre: number, y: number, step: number, d: number) {
  const { kit, at } = f;
  kit.material = 'iron';
  const stroke = (a: number, b: number, c: number, e: number) => {
    const k = step * 0.055 / Math.hypot(c - a, e - b), x = (b - e) * k, v = (c - a) * k;
    kit.quad(at(a - x, b - v, d), at(c - x, e - v, d), at(c + x, e + v, d), at(a + x, b + v, d), f.out);
  };
  for (let j = 0; j < text.length; j++) {
    const ch = text[j], x = centre + (j - text.length / 2) * step;
    if (ch === ' ') continue;
    const u = (v: string) => x + (Number(v) + 1) * step / 6;
    const h = (v: string) => y + (6 - Number(v)) * step / 5;
    for (const path of STROKES[ch].split(' ')) for (let i = 2; i < path.length; i += 2)
      stroke(u(path[i - 2]), h(path[i - 1]), u(path[i]), h(path[i + 1]));
    if (ch === 'É') stroke(x + 0.42 * step, y + 1.32 * step, x + 0.75 * step, y + 1.55 * step);
  }
}

/** Steps and the rising accessible approach in front of the theatre today. */
function approach(kit: MeshKit, foot: number, detail: Detail) {
  const n = detail ? 2 : 6;
  box(kit, 'setts', -14.4, 14.4, -3.1, -2.05, foot, 0);
  for (let i = 0; i < n; i++) {
    const end = -2.05 + (i + 1) * 1.95 / n;
    box(kit, 'limeGrey', -5.7, 5.7, end - 1.95 / n, end, foot, -0.95 * (i + 1) / n);
  }
  box(kit, 'setts', 5.7, 14.4, -2.05, -0.1, foot, -0.02);
  const low = -14.4, high = -5.7;
  const ramp = (z: number) => [v3(low, -0.56, z), v3(high, 0, z), v3(high, foot, z), v3(low, foot, z)];
  kit.material = 'limeGrey';
  kit.loft(ramp(-2.05), ramp(-0.1), [true, true]);
  if (detail === 2) return;
  for (const [a, b, y, h] of [[low, high, -0.56, 0], [5.7, 14.4, -0.02, -0.02]]) {
    kit.material = 'ironWhite';
    for (const v of detail ? [1] : [0.35, 0.67, 1]) kit.beam(v3(a, y + v, -0.16), v3(b, h + v, -0.16), 0.045, 0.05, UP);
    for (let i = 0; i <= 6; i++) {
      const x = a + (b - a) * i / 6, t = y + (h - y) * i / 6;
      kit.box(x, -0.16, t, t + 1, 0.03, 0.03);
    }
  }
}

function theatreFront(kit: MeshKit, foot: number, detail: Detail) {
  const w = 14.4, z = -3.1, base = facade(kit, 0, z, 0, 1), edge = facade(kit, 0, 0, 0, 1);
  kit.material = 'marble';
  base.panel(-w, w, foot, 11.05, 0);
  if (!detail) {
    ashlar(base, -w, -5.7, 0, 2.58);
    ashlar(base, 5.7, w, 0, 2.58);
    lettering(base, 'TEATRO ACADÉMICO DE GIL VICENTE', -10, 1.86, 0.247, 0.04);
  }
  panes(base, -5.7, 5.7, 0, 2.67, 12, detail, 0.06, 2.24);
  if (!detail) for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 1.9;
    kit.material = 'ironWhite';
    base.panel(x - 0.28, x + 0.28, 1, 1.05, 0.135);
  }
  approach(kit, foot, detail);

  // The cantilever is wedge-shaped in section. The front is a single strip of fifteen lights.
  const end = (x: number) => [v3(x, 2.64, z), v3(x, 3.35, 0), v3(x, 7.12, 0), v3(x, 7.12, z)];
  kit.material = 'limeOld';
  kit.loft(end(-w), end(w), [true, true]);
  panes(edge, -14.12, 14.12, 3.58, 6.88, 15, detail, 0.03, 4.27);
  if (!detail) {
    kit.material = 'ironWhite';
    edge.panel(-14.1, 14.1, 4.25, 4.33, 0.095);
  }
  // The upper lobby is set back behind the café terrace.
  for (const x of [-9.7, 9.7]) panes(base, x - 3.68, x + 3.68, 7.28, 10.1, 4, detail, 0.045, 9.65);
  if (!detail) ashlar(base, -5.9, 5.9, 7.24, 10.06);
  if (detail < 2) {
    kit.material = 'iron';
    for (const h of [7.28, 8.19]) kit.beam(v3(-14.25, h, -0.14), v3(14.25, h, -0.14), 0.052, 0.052, UP);
    for (let i = 0; i <= 15; i++) kit.box(-14.25 + 1.9 * i, -0.14, 7.12, 8.2, 0.024, 0.024);
    for (const x of [-14.25, 14.25]) kit.beam(v3(x, 8.19, z), v3(x, 8.19, -0.14), 0.052, 0.052, UP);
    // Folded parasols visible in the street and overhead views, Santos figs. 46 and 62.
    if (!detail) for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 3.25;
      kit.material = 'concrete';
      kit.box(x, -1.32, 7.12, 8.64, 0.03, 0.03);
      kit.material = 'white';
      turned(kit, x, -1.32, [[0.21, 8.46], [0.17, 9.25], [0.04, 10.02], [0, 10.15]], 6);
    }
  }
  kit.material = 'white';
  kit.tri(v3(-w, 11.05, z), v3(w, 11.05, z), v3(0, 11.45, z), base.out);
}

/** The auditorium narrows towards the stage. Its two flanks have nine sloping bays each. */
const gilVicente: Builder = (kit, it, ground, detail, year) => {
  const foot = footOf(ground, [-14.4, -43.6, 17, -3.1]);
  if (year < OPENED) return theatreStart(kit, ground, foot, detail);
  theatreFront(kit, foot, detail);
  const u = (t: number) => 14.4 - 6.72 * t, z = (t: number) => -3.1 - 36.9 * t, h = (t: number) => 11.05 - 1.84 * t;
  for (const s of [-1, 1]) {
    const p = (t: number, y: number, out = 0) => v3(s * (u(t) + out), y, z(t));
    const side = v3(s, 0, -0.18);
    const n = detail === 2 ? 1 : 9;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n;
      kit.material = 'marble';
      kit.quad(p(a, foot), p(b, foot), p(b, h(b)), p(a, h(a)), side);
      if (detail === 2) continue;
      // The unbroken stone face towards Rua Oliveira Matos is visible in Santos fig. 46.
      kit.material = 'limeGrey';
      kit.quad(p(a, h(a) - 0.19, 0.022), p(b, h(b) - 0.19, 0.022), p(b, h(b), 0.022), p(a, h(a), 0.022), side);
      kit.material = 'limeGrey';
      kit.box(s * u(a), z(a), foot, h(a) - 0.05, 0.12, 0.085);
      if (!detail) {
        const f = facade(kit, s * (u(a) + u(b)) / 2, (z(a) + z(b)) / 2, s * 0.984, -0.1792);
        ashlar(f, -2.01, 2.01, 0, h(b) - 0.26, 0.021);
      }
    }
    kit.material = 'limeGrey';
    kit.quad(p(0, h(0)), p(1, h(1)), v3(0, h(1) + 0.4, z(1)), v3(0, h(0) + 0.4, z(0)), UP);
  }
  // Blind fly tower, rear gallery and exposed stair cylinder on the street side.
  box(kit, 'white', -9.2, 9.2, -43.6, -29.8, foot, it.size[2]);
  box(kit, 'concrete', -7.7, 7.7, -46, -43.58, 6.12, 8.58);
  kit.material = 'concrete';
  turned(kit, -10.14, -38.65, [[1.63, foot], [1.63, 10.2], [0, 10.2]], [24, 12, 8][detail]);
  // Dressing rooms along the garden side, with the later glazed storey above.
  const plan = [[13.97, -3.15], [17, -3.15], [17, -19.8], [13.2, -43.6], [8.98, -43.6]];
  const ring = (y: number) => plan.map(([x, v]) => v3(x, y, v));
  kit.material = 'limeCream';
  kit.loft(ring(foot), ring(6.1), [false, true]);
  const wing = facade(kit, 15.1, -31.7, 0.9875, -0.1577);
  for (const y of [0.19, 4.97]) panes(wing, -11.9, 11.9, y, y + 0.92, 12, detail, 0.045);
  kit.material = 'white';
  const upper = (y: number) => [[10.5, -20.1], [16.82, -20.1], [13.1, -43.45], [9, -43.45]].map(([x, v]) => v3(x, y, v));
  kit.loft(upper(6.1), upper(8.65), [false, true]);
  panes(wing, -11.55, 11.55, 6.65, 8.46, 12, detail, -0.035);
  if (!detail) {
    // The light-coloured duct runs on the auditorium roof in Santos fig. 62.
    const level = (x: number, d: number) => h(d / 36.9) + 0.55 - 0.4 * Math.abs(x) / u(d / 36.9);
    const duct = (x: number, d: number, x1: number, d1: number) => {
      kit.material = 'concrete';
      kit.beam(v3(x, level(x, d), -3.1 - d), v3(x1, level(x1, d1), -3.1 - d1), 0.46, 0.39, UP, [true, true]);
    };
    for (const s of [-1, 1]) {
      duct(8 * s, 5, 8 * s, 21);
      for (const d of [5, 12, 18]) duct(8 * s, d, 0, d);
      box(kit, 'limeGrey', 4.7 * s - 1.45, 4.7 * s + 1.45, -26.6, -21.2, 9.5, 11.2);
    }
    duct(0, 2, 0, 18);
  }
};

/** Seven shallow concrete vaults between the theatre and Rua Padre António Vieira. */
const rehearsalRooms: Builder = (kit, it, ground, detail, year) => {
  const half = it.size[0] / 2, span = half * 2 / 7, eaves = 6.27;
  const foot = footOf(ground, [-half, -16.8, half, 0]);
  if (year < OPENED) return rehearsalStart(kit, half, foot, detail);
  const street = facade(kit, 0, 0, 0, 1), garden = facade(kit, 0, -12.1, 0, -1);
  box(kit, 'marble', -half, half, -12.1, 0, foot, eaves);
  panes(street, -half, half, 1.05, 1.76, 35, detail);
  if (!detail) ashlar(street, -half, half, foot, 1.04);
  for (let i = 0; i < 7; i++) {
    const l = -half + span * i, r = l + span;
    // The seven ochre-on-white tile panels are indicated by their fields and joints only.
    kit.material = 'limeSand';
    street.panel(l + span / 2, r - 0.1, 1.87, 4.93, 0.022);
    if (!detail) {
      ashlar(street, l, l + span / 2, 1.83, 4.94);
      kit.material = 'limeCream';
      for (let k = 1; k < 15; k++) {
        const x = l + span / 2 + (span / 2 - 0.1) * k / 15, y = 1.87 + 3.06 * k / 15;
        street.panel(x - 0.007, x + 0.007, 1.87, 4.93, 0.034);
        street.panel(l + span / 2, r - 0.1, y - 0.007, y + 0.007, 0.034);
      }
    }
    panes(street, l + 0.08, r - 0.08, 5.05, 6.26, 4, detail);
    // Slight rises and thin projecting lips are visible even in the aerial views.
    const n = [12, 6, 2][detail];
    const at = (j: number, z: number, dh = 0) => {
      const t = j / n;
      return v3(l + t * span, eaves + 2.12 * t * (1 - t) + dh, z);
    };
    for (let j = 0; j < n; j++) {
      const a = at(j, 0.29), b = at(j + 1, 0.29), c = at(j + 1, -12.37), d = at(j, -12.37);
      kit.material = 'limeGrey';
      kit.quad(a, b, c, d, UP);
      if (detail < 2) {
        kit.material = 'concrete';
        kit.quad(at(j, 0.29, -0.16), at(j + 1, 0.29, -0.16), at(j + 1, -12.37, -0.16), at(j, -12.37, -0.16), DOWN);
      }
      for (const [f, z, outer] of [[street, 0.04, 0.29], [garden, -12.14, -12.37]] as const) {
        kit.material = 'glass';
        kit.quad(v3(a.x, eaves - 0.1, z), v3(b.x, eaves - 0.1, z), at(j + 1, z), at(j, z), f.out);
        kit.material = 'white';
        kit.quad(at(j, outer, -0.16), at(j + 1, outer, -0.16), at(j + 1, outer), at(j, outer), f.out);
      }
    }
    if (i === 6) continue;
    panes(garden, -r, -l, 0.14, 1.54, 4, detail);
    kit.material = 'brick';
    garden.panel(-r, -l, 1.54, 3.02, 0.024);
    panes(garden, -r, -l, 3.02, 6.25, 4, detail, 0.024, 5.46);
    if (detail < 2) box(kit, 'white', l - 0.1, l + 0.1, -16.78, -16.55, foot, 5.94);
  }
  // Sheltered walk on the garden side. The last bay joins the entrance to the union.
  if (detail < 2) {
    for (const z of [-16.79, -14.5, -12.21]) box(kit, 'concrete', -half, half - span, z - 0.07, z + 0.07, 5.84, 6.03);
    const count = detail ? 18 : 54;
    for (let i = 0; i <= count; i++) {
      const x = -half + span * 6 * i / count;
      box(kit, 'marble', x - 0.085, x + 0.085, -16.82, -12.1, 6.03, 6.21);
    }
  } else box(kit, 'limeGrey', -half, half - span, -16.8, -12, 5.92, 6.09);
  box(kit, 'marble', half - span, half + 3.45, -16.8, -12.08, foot - 0.05, 5.93);
  const vestibule = facade(kit, half + 3.45, -14.44, 1, 0);
  const end = facade(kit, half, -6.05, 1, 0);
  panes(end, -5.38, 5.38, -0.46, 1.58, 9, detail, 0.05, 1.25);
  if (!detail) {
    ashlar(end, -5.8, 5.8, 1.85, 5.41);
    for (const u of [-1.8, 1.8]) {
      kit.material = 'marble';
      end.block(u - 0.12, u + 0.12, -0.47, 1.6, 0, 0.15);
    }
  }
  panes(vestibule, -1.78, 1.78, -0.2, 2.24, 4, detail, 0.04, 1.92);
  panes(vestibule, -1.78, 1.78, 3.03, 5.67, 3, detail, 0.04, 5.14);
  if (!detail) {
    lettering(vestibule, 'AAC', 0, 2.34, 0.42, 0.05);
    for (let i = 0; i < 4; i++) box(kit, 'concrete', half + 3.45 + 0.3 * i, half + 3.75 + 0.3 * i, -16.57, -12.46, foot, -0.24 - i * 0.15);
  }
  // Low glazed link at the theatre end, behind the line of the main foyer.
  box(kit, 'limeGrey', -half - 2.6, -half, -10.6, -0.07, foot, 6.06);
  panes(facade(kit, -half - 1.3, -0.07, 0, 1), -1.23, 1.23, 2.4, 5.78, 3, detail);
};

/** The tall bar of the L. The street climbs past its shops, while the garden
 * elevation is split by a glazed stairwell (Novais and the photograph CPF 112). */
const academicUnion: Builder = (kit, it, ground, detail) => {
  const [width, depth] = it.size, w = width / 2, bay = width / 6;
  const foot = footOf(ground, [-w, -depth, w, 0]), terrace = 15.58;
  box(kit, 'marble', -w, w, -depth, 0, foot, terrace);
  for (const outside of [true, false]) {
    const f = outside ? facade(kit, 0, 0, 0, 1) : facade(kit, 0, -depth, 0, -1);
    for (let i = 0; i < 6; i++) {
      const l = i * bay - w + (!outside && i === 3 ? 1.36 : 0.18);
      const r = (i + 1) * bay - w - (!outside && i === 2 ? 1.36 : 0.18);
      if (outside) {
        const pavement = Math.max(0, ground(i * bay - w + bay / 2, 0.08));
        if (pavement < 2.49) panes(f, l, r, pavement, 2.81, 4, detail, 0.025, 2.36);
      } else panes(f, l, r, 1.68, 2.61, 4, detail);
      for (let floor = 0; floor < 4; floor++) {
        const y = 3 + floor * 3.04;
        kit.material = 'brick';
        f.panel(l, r, y + 0.08, y + 0.84, 0.03);
        panes(f, l, r, y + 0.84, y + 2.74, 4, detail, 0.032, y + 2.14);
        if (detail) continue;
        kit.material = 'white';
        f.block(l, r, y + 0.73, y + 0.86, 0.04, 0.18);
        f.block(l, r, y + 2.75, y + 3.04, 0.04, 0.29);
        f.block((l + r) / 2 - 0.07, (l + r) / 2 + 0.07, y + 0.86, y + 2.75, 0.03, 0.146);
      }
    }
    if (detail < 2) for (let i = 0; i <= 6; i++) {
      if (!outside && i === 3) continue;
      const x = i * bay - w;
      kit.material = 'white';
      f.block(x - 0.17, x + 0.17, foot, terrace, 0, 0.33);
    }
    if (!outside) {
      kit.material = 'white';
      f.block(-1.36, 1.36, 0, 17.45, 0, 0.38);
      for (let floor = 0; floor < 5; floor++) {
        const y = 3.23 + 3.04 * floor;
        panes(f, -1.06, 1.06, y, y + 1.82, 2, detail, 0.42, y + 1.01);
      }
    }
  }
  for (const side of [-1, 1]) {
    const end = facade(kit, side * w, -depth / 2, side, 0);
    for (let i = 0; i < 5; i++) panes(end, -1.24, 1.24, 0.94 + i * 3.04, 2.76 + i * 3.04, 2, detail, 0.025, 2.13 + i * 3.04);
  }
  // Folded concrete shade roofs, over an open terrace on slender supports.
  const edge = (x: number, z: number, y: number) => v3(x, y, z);
  for (let i = 0; i < 6; i++) {
    const x = -w + bay * i;
    for (const s of [0, 1]) {
      const a = x + s * bay / 2, b = a + bay / 2, c = s ? 18.1 : 17.81, d = s ? 17.81 : 18.1;
      const p = [edge(a, -0.65, c), edge(b, -0.65, d), edge(b, -depth + 0.65, d), edge(a, -depth + 0.65, c)];
      kit.material = 'white';
      kit.loft(p.map(q => q.clone().setY(q.y - 0.14)), p, [true, true]);
    }
    for (const z of [-1.22, -depth + 1.22]) {
      kit.material = 'concrete';
      kit.box(x + bay / 2, z, terrace, 18, 0.105, 0.105);
    }
  }
  if (detail === 2) return;
  for (const z of [-0.16, -depth + 0.16]) {
    kit.material = 'iron';
    kit.beam(v3(-w, 16.53, z), v3(w, 16.53, z), 0.046, 0.05, UP);
    for (let i = 0; i <= 24; i++) kit.box(-w + i * width / 24, z, terrace, 16.53, 0.023, 0.023);
  }
};

/** The single-storey garden return joins the upper floor at its south end. */
const academicHall: Builder = (kit, it, ground, detail) => {
  const [width, depth, h] = it.size, w = width / 2, foot = footOf(ground, [-w, -depth, w, 0]);
  box(kit, 'limeSmoke', -w + 0.28, w - 0.28, -depth + 0.28, -0.28, foot, 0);
  box(kit, 'marble', -w, w, -depth, 0, -0.21, h);
  const f = facade(kit, 0, 0, 0, 1);
  panes(f, -w + 0.45, -1.13, 1.02, 3.27, 7, detail, 0.03, 2.73);
  panes(f, -0.91, 0.91, 0, 3.27, 2, detail, 0.03, 2.38);
  panes(facade(kit, -w, -depth / 2, -1, 0), -3.2, 4.56, 1.1, 3.25, 4, detail, 0.03, 2.7);
  const steps = Math.max(2, Math.ceil(-ground(0, 2) / 0.17)), run = steps * 0.3;
  const landing = Math.min(-0.2, ground(0, run)), n = detail ? 3 : steps;
  for (let i = 0; i < n; i++) box(kit, 'concrete', -1, 1, run * i / n, run * (i + 1) / n, Math.min(landing - 0.5, foot), landing * i / n);
  if (detail === 2) return;
  kit.material = 'iron';
  for (const x of [-0.92, 0.92]) {
    kit.beam(v3(x, 0.96, 0), v3(x, landing + 0.96, run), 0.05, 0.05, v3(1, 0, 0));
    for (let i = 0; i < n; i += 3) kit.box(x, run * i / n, landing * i / n, landing * i / n + 0.96, 0.025, 0.025);
  }
  for (const z of [-depth + 0.14, -0.14]) {
    kit.beam(v3(-w, h + 0.84, z), v3(w, h + 0.84, z), 0.04, 0.04, UP);
    for (let i = 0; i <= 16; i++) kit.box(-w + width * i / 16, z, h, h + 0.84, 0.022, 0.022);
  }
};

/** The low garden bar. Keep its clipped corner, given by the map, and a shallow projecting roof. */
const academicPavilion: Builder = (kit, it, ground, detail) => {
  const foot = footOf(ground, [-5.32, -9.6, 5.82, 0]), h = it.size[2];
  const corners = [[-5.33, 0], [5.33, 0], [5.82, -8.24], [4.59, -9.36], [-5.11, -9.6]];
  const ring = (y: number, scale: number) => corners.map(([x, z]) => v3(x * scale, y, (z + 4.8) * scale - 4.8));
  kit.material = 'panelBrown';
  kit.loft(ring(foot, 0.9), ring(h - 0.3, 0.9), [false, true]);
  kit.material = 'concrete';
  kit.loft(ring(h - 0.3, 1), ring(h, 1), [true, true]);
  panes(facade(kit, 0, -0.48, 0, 1), -4.7, 4.7, 0.1, h - 0.37, 6, detail);
  for (const s of [-1, 1]) {
    const end = facade(kit, s < 0 ? -4.7 : 5.02, -4.58, s * 0.999, 0.02 * (s < 0 ? 1 : 3));
    panes(end, -3.2, 3.2, 0.68, h - 0.4, 4, detail, 0.06);
  }
};

// Corpo III. All the dining-room radii refer to the same centre behind the
// entrance. The two lower floors are recessed on both sides of the fan.
// The arc and the long wing share the direction of Rua Oliveira Matos.
const academicDining: Builder = (kit, _it, ground, detail) => {
  const foot = footOf(ground, [-10, -33, 21, 0]);
  const start = 0.044, end = 1.005, n = [28, 14, 7][detail];
  const pt = (a: number, r: number, y: number) => v3(-16.81 + r * Math.cos(a), y, 1.36 - r * Math.sin(a));
  const ray = (a: number) => v3(Math.cos(a), 0, -Math.sin(a));
  const walk = (a: number) => 1.68 + Math.max(0, a - 0.72) * 2.25;
  const side = (a: number) => v3(Math.sin(a), 0, Math.cos(a));
  const band = (key: string, a: number, b: number, r: number, bottom: number, top: number, inner = false) => {
    kit.material = key;
    kit.quad(pt(a, r, bottom), pt(b, r, bottom), pt(b, r, top), pt(a, r, top), ray((a + b) / 2).multiplyScalar(inner ? -1 : 1));
  };
  const slab = (key: string, a: number, b: number, inner: number, outer: number, h: number, dh = 0, under = false) => {
    kit.material = key;
    kit.quad(pt(a, inner, h), pt(a, outer, h + dh), pt(b, outer, h + dh), pt(b, inner, h), under ? DOWN : UP);
  };
  for (let i = 0; i < n; i++) {
    const a = start + i * (end - start) / n, b = start + (i + 1) * (end - start) / n;
    // The west end rises with the street above the garden.
    const ya = walk(a), yb = walk(b);
    kit.material = 'stoneOld';
    kit.quad(pt(a, 40.55, foot), pt(b, 40.55, foot), pt(b, 40.55, yb), pt(a, 40.55, ya), ray(a));
    kit.material = 'setts';
    kit.quad(pt(a, 34.7, ya), pt(b, 34.7, yb), pt(b, 40.55, yb), pt(a, 40.55, ya), UP);
    if (i !== 0) {
      kit.material = 'marble';
      kit.quad(pt(a, 40.55, ya), pt(b, 40.55, yb), pt(b, 40.55, yb + 0.19), pt(a, 40.55, ya + 0.19), ray(a));
      if (detail < 2) {
        kit.material = 'iron';
        kit.beam(pt(a, 40.38, ya + 0.87), pt(b, 40.38, yb + 0.87), 0.055, 0.055, UP);
        if (i % (detail ? 1 : 2) === 0 || i === 1) kit.beam(pt(a, 40.38, ya), pt(a, 40.38, ya + 0.87), 0.042, 0.042, ray(a));
      }
    }
    band('marble', a, b, 34.94, foot, 1.99);
    band('glass', a, b, 34.94, 1.99, 2.92);
    band('brick', a, b, 34.94, 2.92, 3.72);
    band('glass', a, b, 34.94, 3.72, 5.08);
    band('concrete', a, b, 34.94, 5.08, 5.32);
    band('limeGrey', a, b, 22.35, foot, 5.32, true);
    if (detail < 2) band('glass', a, b, 22.31, 3.98, 4.93, true);
    // Wide cantilever of the dining room towards the garden. The kitchen
    // faces the entrance court. Its shallow roof falls away from the ridge.
    slab('soffit', a, b, 19.66, 37.39, 5.32, 0, true);
    band('concrete', a, b, 37.39, 5.32, 6.03);
    band('glass', a, b, 37.39, 6.03, 8.64);
    band('white', a, b, 37.39, 8.64, 8.98);
    band('limeCream', a, b, 19.66, 5.32, 7.59, true);
    band('glass', a, b, 19.66, 7.59, 8.49, true);
    band('limeGrey', a, b, 19.66, 8.49, 8.98, true);
    slab('limeDark', a, b, 19.66, 28.1, 8.98, 0.83);
    slab('limeSmoke', a, b, 28.1, 37.39, 9.81, -0.83);
    if (detail === 2) continue;
    kit.material = 'ironWhite';
    for (const [r, y0, y1] of [[37.4, 6, 8.73], [34.96, 1.96, 2.94], [34.96, 3.68, 5.21], [19.63, 7.56, 8.52]]) {
      band('ironWhite', a, a + 0.0026, r, y0, y1, r < 20);
    }
    if (!detail) {
      band('iron', a, b, 37.415, 8.17, 8.216);
      if (i % 4 === 0) {
        kit.material = 'concrete';
        kit.beam(pt(a, 34.82, 5.22), pt(a, 37.27, 5.22), 0.16, 0.24, UP);
        kit.beam(pt(a, 19.68, 8.99), pt(a, 28.1, 9.84), 0.12, 0.14, UP);
      }
    }
  }
  for (const a of [start, end]) {
    const normal = side(a).multiplyScalar(a === start ? 1 : -1);
    const cap = (key: string, lo: number, hi: number, bottom: number, top: number) => {
      kit.material = key;
      kit.quad(pt(a, lo, bottom), pt(a, hi, bottom), pt(a, hi, top), pt(a, lo, top), normal);
    };
    cap('marble', 22.35, 34.94, foot, 5.32);
    cap('white', 19.66, 37.39, 5.32, 8.98);
    cap('stoneOld', 34.94, 40.55, foot, walk(a));
    kit.tri(pt(a, 19.66, 8.98), pt(a, 28.1, 9.81), pt(a, 37.39, 8.98), normal);
  }
  const landing = pt(0.065, 40.55, walk(start));
  const drop = Math.max(0.38, landing.y - ground(landing.x + 2, landing.z));
  const count = detail ? 3 : Math.min(12, Math.ceil(drop / 0.17));
  for (let i = 0; i < count; i++) {
    const x = landing.x + i * 2 / count;
    box(kit, 'concrete', x - 0.12, x + 2 / count, landing.z - 0.87, landing.z + 0.85, foot, landing.y - i * drop / count);
  }
  // Square-side entrance. Santos fig. 48 predates the loss of the concrete
  // canopy in February 2023. Preserve the portal and unsupported stair flight.
  box(kit, 'limeGrey', -7.05, 0.18, -14.1, -4.92, foot, 5.29);
  box(kit, 'brick', -7.05, 0.18, -14.12, -5, 5.29, 8.77);
  box(kit, 'white', -7.12, 0.21, -14.15, -4.78, 8.77, 9.06);
  box(kit, 'white', -5.9, -5.39, -5.17, -3.64, 5.24, 8.89);
  box(kit, 'marble', -0.66, -0.04, -5.17, -3.6, 5.24, 9.27);
  panes(facade(kit, -3.02, -5, 0, 1), -2.35, 2.35, 5.52, 8.42, 4, detail, 0.04, 7.96);
  box(kit, 'concrete', -5.93, 0, -5.04, -3.61, 5.22, 5.61);
  const court = facade(kit, 0.08, 0, -1, 0);
  if (!detail) {
    // Leave the entire glazed band free of stone joints.
    ashlar(court, -0.5, 10.37, 3.2, 7.82, 0.1);
    ashlar(court, -0.5, 10.37, 8.53, 8.98, 0.1);
    panes(court, 1.25, 8.83, 7.82, 8.53, 8, detail, 0.12);
  }
  // The small lift head and the tall stone pier belong to the portal.
  box(kit, 'limeGrey', -0.95, 0.14, -5.93, -3.57, 8.92, 10.17);
  box(kit, 'concrete', -1.05, 0.22, -6.03, -3.47, 10.17, 10.32);
  const plaza = (x: number, z: number) => v3(x, ground(x, z) + 0.11, z);
  kit.material = 'setts';
  for (let x = -7; x < 1; x += 2) for (let z = -4; z < 5; z += 1.5)
    kit.quad(plaza(x, z), plaza(x + 2, z), plaza(x + 2, z + 1.5), plaza(x, z + 1.5), UP);
  const rise = 5.61 - ground(-3.03, 0), steps = detail ? 4 : Math.max(4, Math.min(15, Math.round(rise / 0.164)));
  const step = (i: number) => 5.61 - rise * i / steps;
  for (let i = 0; i < steps; i++) box(kit, 'marble', -5.54, -0.53, -3.64 + i * 3.64 / steps, -3.64 + (i + 1) * 3.64 / steps, step(i + 1) - 0.26, step(i));
  if (detail < 2) for (const u of [-5.47, -0.6]) {
    const on = (i: number, h: number) => v3(u, step(i) + h, -3.63 + i * 3.63 / steps);
    kit.material = 'iron';
    kit.beam(on(0, 0.92), on(steps, 0.92), 0.05, 0.05, UP);
    for (let i = 0; i < steps; i++) kit.beam(on(i, i % 2 ? 0.92 : -0.06), on(i + 1, i % 2 ? -0.06 : 0.92), 0.032, 0.032, v3(1, 0, 0));
  }
  if (!detail) for (const [x, z] of [[-2.04, -13.27], [5.1, -10.3], [7, -16]]) {
    box(kit, 'concrete', x - 0.84, x + 0.84, z - 0.73, z + 0.73, 8.82, 9.96);
    box(kit, 'limeDark', x - 0.93, x + 0.93, z - 0.8, z + 0.8, 9.96, 10.12);
  }
};

// Nine shallow vaults beyond the kitchen bay. The street climbs against
// the stone base. On the other side the top floor overhangs an open gallery:
// Silva 2018, figs. 5.34 (13 May 1960), 5.35 and 5.36, PDF pp. 295 and 298.
// The camera of fig. 5.34, solved from 33 measures with 5 px left over in 1873:
// the wall of the gallery 2 m behind the top floor, its first post 2 m from the
// end by the theatre, that corner open for 4 m or more behind the wall. The rail
// stands 1.4 m beyond the top floor there and 0.65 m in fig. 5.36: 1 m is drawn.
const GALLERY = 2, GARDEN_FACE = 0.3, DECK_EDGE = 1, BLANK = 2, OPEN = 6.2;
const academicOliveira: Builder = (kit, it, ground, detail) => {
  const w = it.size[0] / 2, depth = it.size[1], l = -20.9, pitch = (w - l) / 9;
  const foot = footOf(ground, [-w, -depth, w, 0]), eaves = 10.83;
  const street = facade(kit, 0, 0, 0, 1), yard = facade(kit, 0, -depth, 0, -1);
  box(kit, 'marble', -w, l, -depth, 0, foot, eaves);
  box(kit, 'limeGrey', -w - 0.1, l, -depth, 0.13, eaves, 11.14);
  panes(street, -w + 0.2, l - 0.22, 9.38, 10.62, 12, detail);
  panes(street, -w + 0.24, l - 0.24, 6.32, 7.07, 15, detail);
  if (!detail) ashlar(street, -w, l, 4.35, 9.32);
  // Garden windows of the old gymnasium, a recessed gallery, and glazed
  // rooms above. The longitudinal support piers run past the two lower levels.
  const past = w + 3.2, rail = -depth - DECK_EDGE + 0.06;
  box(kit, 'limeCream', l, w, -depth - GARDEN_FACE, 0, foot, 3.35);
  box(kit, 'marble', w, past, -depth - GARDEN_FACE, -depth + OPEN, foot, 3.35);
  box(kit, 'limeGrey', l, past, -depth - DECK_EDGE, -depth + OPEN, 3.18, 3.4);
  box(kit, 'white', l, w - BLANK, -depth + GALLERY, 0, 3.35, 6.73);
  box(kit, 'white', w - BLANK, w, -depth + OPEN, 0, 3.35, 6.73);
  box(kit, 'brick', l, w, -depth, 0, 6.73, eaves);
  box(kit, 'white', l, w, -depth - 0.05, 0.1, 6.59, 6.97);
  const bayWindow = facade(kit, 0, -depth + GALLERY, 0, -1);
  const low = facade(kit, 0, -depth - GARDEN_FACE, 0, -1);
  // The corner by the theatre: a blank end above, squared stone with two small openings below.
  kit.material = 'white';
  yard.panel(-w, -w + BLANK, 6.97, eaves, 0.03);
  box(kit, 'marble', w - BLANK, past, -depth - GARDEN_FACE - 0.02, -depth - GARDEN_FACE, foot, 3.18);
  if (!detail) {
    // Large slabs, unlike the even courses towards the street.
    kit.material = 'limeSmoke';
    for (let j = 0; j < 4; j++) {
      const y = 2.38 - 0.8 * j;
      low.panel(-past, -w + BLANK, y - 0.009, y + 0.009, 0.03);
      for (let x = -past + (j % 2 ? 0.7 : 1.3); x < -w + BLANK; x += 1.35) low.panel(x - 0.009, x + 0.009, y, y + 0.8, 0.03);
    }
    kit.material = 'dark';
    for (const x of [w + 1.7, w]) low.panel(-x - 0.16, -x + 0.16, 2.44, 2.76, 0.045);
  }
  if (detail < 2) {
    kit.material = 'ironWhite';
    for (const y of detail ? [4.4] : [3.52, 4.4]) kit.beam(v3(l, y, rail), v3(past, y, rail), 0.045, 0.045, UP, [true, true]);
    const fence = facade(kit, 0, rail, 0, -1), many = detail ? 30 : 240;
    for (let j = 0; j <= many; j++) {
      const x = -past + (past - l) * j / many, half = detail ? 0.03 : 0.012;
      fence.panel(x - half, x + half, 3.4, 4.4, 0);
    }
  }
  const end = facade(kit, w, 0, 1, 0);
  box(kit, 'limeGrey', w - 0.08, w + 0.05, -depth, 0, foot, 3.2);
  box(kit, 'limeGrey', w - 0.08, w + 0.05, -depth + OPEN, 0, 3.2, 6.6);
  box(kit, 'limeGrey', w - 0.08, w + 0.05, -depth, 0, 6.6, eaves);
  panes(end, 0.14, depth - 0.14, 7.9, 10.63, 7, detail, 0.07);
  if (!detail) {
    ashlar(street, l, w, foot, 6.32);
    for (let j = 0; j < 5; j++) {
      const x = w - 4.5 + 0.8 * j;
      kit.material = 'dark';
      street.panel(x, x + 0.37, 3.15, 3.69, 0.031);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = l + i * pitch, b = a + pitch;
    panes(street, a + 0.09, b - 0.1, 7.88, 10.6, 6, detail);
    panes(street, a + 0.09, b - 0.1, 6.32, 6.74, 6, detail, 0.026);
    // The garden side has its own nine bays of 6.48 m: 6.44 by the camera of fig. 5.34.
    const wide = (w - BLANK - l) / 9, p = l + i * wide, q = p + wide;
    panes(yard, -q + 0.02, -p - 0.02, 7.74, 10.68, 4, detail, 0.025, 8.95);
    panes(bayWindow, -q + 0.24, -p - 0.24, 4.05, 6.5, 4, detail, 0.03, 5.86);
    panes(low, -q + 0.14, -p - 0.14, 0.16, 3.15, 4, detail, 0.03, 2.5);
    if (!detail) {
      kit.material = 'ironWhite';
      low.panel(-q + 0.14, -p - 0.14, 0.94, 1.07, 0.062);
    }
    if (detail < 2) {
      // A post before the gallery wall carries a raking arm under the overhang.
      for (const x of i === 8 ? [p, q] : [p]) {
        box(kit, 'concrete', x - 0.21, x + 0.21, -depth + GALLERY - 0.4, -depth + GALLERY + 0.1, 3.4, 6.6);
        const arm = (e: number) => [v3(e, 5.72, -depth + GALLERY - 0.38), v3(e, 6.61, -depth + GALLERY - 0.38), v3(e, 6.61, -depth + 0.12), v3(e, 6.42, -depth + 0.12)];
        kit.loft(arm(x - 0.21), arm(x + 0.21), [true, true]);
        if (x === p) box(kit, 'concrete', x - 0.14, x + 0.14, -depth - GARDEN_FACE - 0.12, -depth - GARDEN_FACE + 0.1, foot, 3.2);
      }
      box(kit, 'concrete', a - 0.08, a + 0.08, -0.05, 0.26, 6.18, eaves);
    }
    if (!detail) {
      kit.material = 'concrete';
      for (let j = 0; j < 18; j++) {
        const x = a + (j + 0.5) * pitch / 18;
        // Narrow vertical sun-breakers on the side facing Rua Oliveira Matos.
        // Both faces of a blade, or the sky shows through it from the other end of the street.
        for (const way of [-1, 1]) kit.quad(v3(x, 7.88, 0.04), v3(x + 0.055, 7.88, 0.24), v3(x + 0.055, 10.63, 0.24), v3(x, 10.63, 0.04), v3(way, 0, -0.2 * way));
      }
    }
    const n = [10, 5, 2][detail];
    const rib = (j: number, z: number, extra = 0) => {
      const t = j / n;
      return v3(a + t * pitch, eaves + 2.08 * t * (1 - t) + extra, z);
    };
    for (let j = 0; j < n; j++) {
      kit.material = 'limeDark';
      kit.quad(rib(j, 0.34), rib(j + 1, 0.34), rib(j + 1, -depth - 0.32), rib(j, -depth - 0.32), UP);
      for (const [front, edge, f] of [[0, 0.34, street], [-depth, -depth - 0.32, yard]] as const) {
        kit.material = 'limeGrey';
        kit.quad(rib(j, edge, -0.14), rib(j + 1, edge, -0.14), rib(j + 1, edge), rib(j, edge), f.out);
        kit.material = 'limeSmoke';
        kit.quad(v3(rib(j, front).x, eaves, front), v3(rib(j + 1, front).x, eaves, front), rib(j + 1, front), rib(j, front), f.out);
      }
    }
  }
  // The roof is not pristine today. Lift enclosure and service tanks in
  // Santos fig. 62, locations cross-checked against the DGT aerials.
  if (detail < 2) {
    for (const [x, z, width, d, h] of [[-21.1, -4.5, 2, 1.65, 12.31], [29.3, -6.1, 1.55, 1.28, 12.5], [34.5, -8, 1.4, 1, 12.09]]) {
      box(kit, 'limeGrey', x - width, x + width, z - d, z + d, 10.72, h);
      box(kit, 'concrete', x - width - 0.1, x + width + 0.1, z - d - 0.1, z + d + 0.1, h, h + 0.13);
    }
    for (const z of [-2.4, -5.2, -8.1]) box(kit, 'concrete', 25.7, 37.5, z, z + 0.22, 11.21, 11.49);
  }
};

export const ACADEMIC_KINDS: Record<string, Builder> = {
  gilVicente, rehearsalRooms, academicUnion, academicHall, academicPavilion, academicDining, academicOliveira, academicGarden, academicWorks,
};
