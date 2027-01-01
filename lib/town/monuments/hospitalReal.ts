import type { Builder } from '../build.ts';
import { rim, upright } from '../glazing.ts';
import { facade, turned, UP, v3, type Detail, type Facade, type MeshKit, type Opening } from './medievalKit.ts';
import { footOf, front, ledge, rail, window, wing, type Ground, type Skin } from './modernParts.ts';
import { wallFace } from '../../../src/world3d/landmarks/gothic.ts';
import { romalRange } from './hospitalRomal.ts';

// Hospital da Praça. Dias, Trazer vida à Baixa (UC, 2020), graphic appendix, sheets 2–4 and 6–9.
// Local +x points north along the shops. The two present frontages (30.4 m together) are one
// building. The 1779 survey is MNMC portugal-149/146/148. Sheets 145 and 147 show a proposal.
// See sites/coimbra-timeline/dossiers/hospital-real.md for the fitting and uncertain dates.
// The two storeys over the north wing came after about 1950: the card Hilda 19 (delcampe-441546095) and alta-353 still show it low. The court was roofed by then or later; no date is known.
const RAISED = 1961;
const W = 15.2, CHAPEL = -4.25, BACK = -22.8, COURT = -10, SIDE = 5.15, PASSAGE = -7;
const old: Skin = { wall: 'limeOld', trim: 'stoneOld', roof: 'tileOld' };
const late: Skin = { wall: 'white', trim: 'stone', roof: 'tile' };
const opening = (u: number, half: number, y0: number, spring: number, rise = 0): Opening => ({ u, half, y0, spring, rise });

/** Deep openings. The large door from the square goes right through the front range. */
function course(f: Facade, left: number, right: number, bottom: number, top: number, holes: Opening[],
  skin: Skin, detail: Detail, type: 'window' | 'balcony' | 'shop' | 'timber', through?: number) {
  const { kit } = f, n = detail ? 4 : 10, depth = detail ? 0 : 0.26;
  kit.material = skin.wall;
  f.wall(left, right, bottom, top, holes, n, { depth, reveal: skin.trim });
  for (const o of holes) {
    const { u, half: w, y0, spring, rise } = o, a = u - w, b = u + w, h = spring + rise;
    const pass = u === through, door = type === 'shop' || type === 'timber', tall = type === 'balcony';
    if (!pass) {
      kit.material = type === 'timber' ? 'timber' : 'glass';
      f.fill(o, -depth, n);
    }
    if (detail === 2) continue;
    kit.material = skin.trim;
    const margin = pass ? 0.24 : door || tall ? 0.17 : 0.135;
    f.surround(o, margin, 0.075, n);
    if (!rise) f.block(a - margin, b + margin, h, h + margin, 0, 0.08);
    if (!door && !tall) f.block(a - margin, b + margin, y0 - 0.115, y0, 0, 0.13);
    if (tall) {
      ledge(f, a - 0.35, b + 0.35, h + 0.17, h + 0.39, 0.26, detail);
      f.block(a - 0.31, b + 0.31, y0 - 0.16, y0, 0, 0.51);
      rail(f, a - 0.27, b + 0.27, y0, 0.87, 0.46, 'iron', detail, false);
      if (!detail) for (const sign of [-1, 1]) {
        const x = u + sign * (w + 0.27);
        kit.material = 'iron';
        f.block(x - 0.026, x + 0.026, y0 + 0.81, y0 + 0.87, 0, 0.47);
        for (const d of [0.09, 0.28, 0.46]) f.block(x - 0.018, x + 0.018, y0, y0 + 0.83, d - 0.016, d + 0.016);
        for (let i = 0; i < 4; i++) {
          const cx = a - 0.27 + (w + 0.27) * (i + 0.5) / 2;
          kit.beam(f.at(cx - sign * 0.22, y0 + 0.1, 0.49), f.at(cx + sign * 0.22, y0 + 0.76, 0.49), 0.023, 0.024, f.out);
        }
      }
    }
    if (pass || detail) continue;
    kit.material = type === 'timber' ? 'timberDark' : door ? 'doorGreen' : 'white';
    const d = -depth + 0.024;
    if (type === 'timber') {
      for (let j = 1; j < 8; j++) f.panel(a + j * w / 4 - 0.012, a + j * w / 4 + 0.012, y0, spring, d);
      for (const y of [y0 + 0.29, spring - 0.32]) f.panel(a, b, y, y + 0.09, d + 0.01);
    } else {
      const across = door ? 2 : 4, up = door ? 2 : tall ? 6 : 4;
      for (let i = 0; i <= across; i++) {
        const x = a + 0.022 + (w - 0.022) * 2 * i / across;
        upright(f, o, n, x - 0.022, x + 0.022, y0, d);
      }
      if (rise) rim(f, o, n, 0.042, d + 0.006);
      for (let i = 1; i <= up; i++) {
        const y = y0 + (spring - y0) * (door && i === 1 ? 0.74 : i / up);
        f.panel(a, b, y - 0.05, y, d + 0.004);
      }
      if (door) f.panel(a, b, y0, y0 + 0.44, d + 0.008);
    }
  }
}

function threshold(f: Facade, o: Opening, ground: Ground, detail: Detail) {
  const y = ground(o.u, 0.32), count = detail ? 1 : Math.max(1, Math.ceil((o.y0 - y) / 0.18));
  f.kit.material = 'stoneOld';
  for (let i = 0; i < count; i++) {
    f.block(o.u - o.half - 0.12, o.u + o.half + 0.12, y - 0.45, o.y0 - i * Math.max(0, o.y0 - y) / count, i ? i * 0.24 : -0.28, (i + 1) * 0.24);
  }
}

/** From the inner face of the gate to the arcade. A flat soffit behind the shallow arch. */
function throughWay(f: Facade, gate: Opening, foot: number, detail: Detail) {
  const { kit } = f, { u, half, y0 } = gate, a = u - half, b = u + half;
  kit.material = 'paving';
  f.block(a, b, foot, y0, PASSAGE, 0);
  kit.material = 'limeCream';
  f.block(a - 0.22, a, foot, 3.1, PASSAGE, -0.27);
  f.block(b, b + 0.22, foot, 3.1, PASSAGE, -0.27);
  f.block(a, b, gate.spring + gate.rise, 3.2, PASSAGE, -0.27);
  if (!detail) {
    kit.material = 'stoneOld';
    for (const x of [a, b]) f.block(x - 0.04, x + 0.04, y0, 0.48, PASSAGE, -0.21);
    const inner = facade(kit, 0, PASSAGE, 0, -1);
    inner.surround({ ...gate, u: -u }, 0.17, 0.065, 10);
  }
}

// The south block has the chapel and three little arched lights above, later blocked.
// Between the two larger balcony doors was a solid pier. The shop entrances changed often.
function squareFront(kit: MeshKit, ground: Ground, foot: number, detail: Detail, year: number) {
  const early = year < 1750, shops = year >= 1790, high = year >= RAISED, skin = shops ? late : old;
  const f = facade(kit, 0, 0, 0, 1), eaves = early ? 6.15 : year === 2026 ? 13.36 : high ? 12.63 : 7.72;
  const gate = opening(early ? 8.15 : shops ? 4.65 : 3.92, early ? 1.35 : high ? 1.25 : 1.06, 0.16, high ? 2.99 : 2.45, high ? 0 : early ? 0.33 : 0.27);
  const chapelDoors = early ? [-6.15] : high ? [-14.14, -12.21, -10.28, -7.76, -5.84] : [-12.1, -6.18];
  const shopDoors = early ? [-1.22, 3.83, 12.86] : !shops ? [-0.12, 6.58, 8.18, 10.02, 13.46]
    : high ? [-3.02, -0.91, 1.24, 7.74, 9.54, 11.46, 13.42] : [-2.46, -0.66, 1.14, 8.93, 10.67, 13.32];
  const door = (x: number) => opening(x, early ? 0.5 : shops ? 0.65 : 0.57,
    Math.max(0.13, ground(x, 0.16) + 0.075), high ? 2.72 : shops ? 2.44 : 2.49, shops && !high ? 0.18 : 0);
  const below = [...chapelDoors.map(door), ...shopDoors.map(door), gate].sort((a, b) => a.u - b.u);
  course(f, -W, W, foot, 3.28, below, skin, detail, shops ? 'shop' : 'timber', high ? undefined : gate.u);
  throughWay(f, gate, foot, detail);
  if (detail !== 2) {
    for (const o of below) threshold(f, o, ground, detail);
    kit.material = 'stoneDark';
    let a = -W;
    for (const o of below) {
      f.block(a, o.u - o.half - 0.17, foot + 0.05, 0.49, 0, 0.031);
      a = o.u + o.half + 0.17;
    }
    f.block(a, W, foot + 0.05, 0.49, 0, 0.031);
  }
  const axes = early ? [-1.22, 3.83, 8.15, 12.86] : [-1.27, 3.63, 8.18, 12.52];
  const lights = (xs: number[], chapel: boolean) => xs.map(x => early ? opening(x, 0.49, 4.27, 5.48)
    : opening(x, chapel ? 0.72 : 0.64, 3.74, chapel ? 6.48 : 6.08));
  course(f, -W, CHAPEL, 3.28, 8.56, lights(early ? [-11.89, -6.15] : [-12.24, -6.15], true), skin, detail, early ? 'window' : 'balcony');
  course(f, CHAPEL, W, 3.28, high ? 7.64 : eaves, lights(axes, false), skin, detail, early ? 'window' : 'balcony');
  const lancets = [-14.28, -10.13, -5.92].map(x => opening(x, 0.385, 9.41, 10.53, 0.39));
  if (shops) {
    course(f, -W, CHAPEL, 8.56, 11.98, [-11.76, -7.64].map(x => opening(x, 0.55, 9.72, 11.02)), skin, detail, 'window');
    if (detail < 2) for (const o of lancets) {
      kit.material = 'limeCream'; f.fill(o, 0.026, 8);
      kit.material = 'limeGrey'; f.surround(o, 0.045, 0.055, 8);
    }
  } else course(f, -W, CHAPEL, 8.56, 11.98, lancets, skin, detail, 'window');
  if (high) for (const [bottom, top, y] of [[7.64, 10, 8.07], [10, eaves, 10.63]]) {
    course(f, CHAPEL, W, bottom, top, axes.map(x => opening(x, 0.58, y, y + 1.28)), skin, detail, 'window');
  }
  if (detail < 2) {
    kit.material = skin.trim;
    ledge(f, -W, CHAPEL, 8.43, 8.61, 0.15, detail);
    ledge(f, -W, CHAPEL, 11.69, 11.98, 0.29, detail);
    ledge(f, CHAPEL, W, eaves - 0.32, eaves, 0.33, detail);
    f.block(W - 0.33, W, 0.48, eaves - 0.3, 0, 0.072);
    if (!shops) for (const x of [-14.83, -8.67, -4.44]) {
      f.block(x - 0.23, x + 0.23, foot, 8.45, 0, 0.24);
      kit.material = 'base'; f.block(x - 0.3, x + 0.3, foot, 0.71, 0, 0.31);
      kit.material = skin.trim;
    }
  }
  return { gate, eaves, skin };
}

/** A gallery with actual space behind the arches. The ground pillars are heavier than the upper order. */
function colonnade(f: Facade, half: number, bays: number, base: number, top: number, detail: Detail,
  level: 'arches' | 'gallery', ends: boolean, octagonal = false) {
  const { kit } = f, step = 2 * half / bays, low = level === 'arches';
  const cap = low ? top - 1.09 : top - 0.21, r = low ? 0.196 : 0.118;
  const n = detail ? 5 : 10;
  kit.material = 'stoneOld';
  for (let i = ends ? 0 : 1; i <= (ends ? bays : bays - 1); i++) {
    const p = f.at(-half + step * i, 0, 0), h = cap - base;
    if (detail) kit.box(p.x, p.z, base, cap, r, r);
    else {
      kit.box(p.x, p.z, base, base + 0.14, 1.42 * r, 1.42 * r);
      turned(kit, p.x, p.z, [[1.38 * r, base + 0.14], [1.38 * r, base + 0.23], [r, base + 0.31],
        [0.83 * r, base + h - 0.3], [r, cap - 0.27], [r, cap - 0.22], [1.34 * r, cap - 0.12]], octagonal ? 8 : 12, Math.PI / 8);
      kit.box(p.x, p.z, cap - 0.12, cap, 1.48 * r, 1.48 * r);
    }
  }
  if (low) {
    const holes = Array.from({ length: bays }, (_, i) => opening(-half + (i + 0.5) * step, step / 2 - 0.2, cap, cap, 0.72));
    const a = f.at(0, 0, 0.2), b = f.at(0, 0, -0.2);
    const outer = facade(kit, a.x, a.z, f.out.x, f.out.z), inner = facade(kit, b.x, b.z, -f.out.x, -f.out.z);
    kit.material = 'limeCream';
    outer.wall(-half, half, cap, top, holes, n, { depth: 0.4, reveal: 'stoneOld' });
    inner.wall(-half, half, cap, top, holes, n);
    kit.material = 'stoneOld';
    if (!detail) for (const o of holes) outer.surround(o, 0.125, 0.041, n, false);
  } else {
    f.block(-half, half, cap, top, -0.16, 0.18);
    f.block(-half, half, base, base + 0.77, -0.095, 0.105);
    f.block(-half, half, base + 0.77, base + 0.86, -0.14, 0.15);
  }
  kit.material = 'stone'; f.block(-half, half, top - 0.13, top, -0.18, 0.27);
}

function chapelDoor(kit: MeshKit) {
  // Upper gallery, not a second door on the street. Dias fig. 23 (the dated lintel).
  const f = facade(kit, -8.42, -8.35, 1, 0);
  kit.material = 'doorGreen'; f.panel(-0.74, 0.74, 3.52, 5.86, 0.05);
  for (const x of [-0.36, 0.36]) {
    kit.material = 'shutter';
    for (let i = 0; i < 5; i++) {
      const y = 3.62 + i * 0.44;
      f.block(x - 0.27, x + 0.27, y, y + 0.32, 0.051, 0.078);
      kit.material = 'doorGreen'; f.panel(x - 0.22, x + 0.22, y + 0.045, y + 0.275, 0.082);
      kit.material = 'shutter';
    }
    kit.material = 'stone';
    f.block(x * 2.26 - 0.109, x * 2.26 + 0.109, 3.52, 5.88, 0, 0.12);
  }
  f.block(-0.93, 0.93, 5.86, 6.14, 0, 0.12);
  ledge(f, -1.02, 1.02, 6.14, 6.32, 0.25, 0);
}

/** The courtyard changes from three arcaded sides to two, with the north return built in.
 * The 1779 stair comes up against the back of the street range. */
function court(kit: MeshKit, skin: Skin, foot: number, gate: Opening, detail: Detail, year: number) {
  const early = year < 1750, covered = year >= RAISED, rise = 3.52;
  const mid = (BACK + COURT) / 2, deep = (COURT - BACK) / 2;
  const face = facade(kit, 0, COURT, 0, -1), l = facade(kit, -SIDE, mid, 1, 0), r = facade(kit, SIDE, mid, -1, 0);
  const passage = facade(kit, 0, PASSAGE, 0, -1);
  kit.material = 'paving'; kit.box(0, (BACK + PASSAGE) / 2, foot, 0.16, 9.84, (PASSAGE - BACK) / 2);
  kit.material = 'limeCream';
  passage.wall(-9.85, 8.42, foot, rise, [{ ...gate, u: -gate.u }], 8, { depth: 0.3, reveal: 'stone' });
  front(passage, -8.42, 8.42, rise, early ? 6.15 : 7.72, [window(4.32, 1.18, 0.44)], skin, detail, { n: 5 });
  if (early) {
    const back = facade(kit, 0, BACK + 0.2, 0, 1);
    kit.material = 'plaster'; back.block(-8.42, 8.42, foot, 3.88, -0.2, 0.01);
    kit.material = 'stoneOld'; back.block(-8.5, 8.5, 3.88, 4.02, -0.25, 0.08);
  }
  if (year === 2026) hallCover(kit, detail);
  else if (covered) {
    // The shop roof is below the upper windows (sheet 9). The old columns remain underneath it.
    kit.material = 'lead'; kit.box(0, mid, 3.43, 3.58, SIDE + 0.05, deep + 0.05);
    if (!detail) {
      kit.material = 'glassRoof';
      for (let i = 0; i < 12; i++) kit.box(-1.25, BACK + 0.76 + 0.82 * i, 3.58, 3.72, 1.24, 0.375);
    }
  }
  const ceiling = early ? 6.55 : 7.2, frontTop = early ? 6.15 : 7.72;
  // Soffits and closed ends of the upper walk where the four different roof levels meet.
  kit.material = 'limeCream';
  kit.box(0, -8.5, (early ? frontTop : ceiling) - 0.02, early ? frontTop : 7.73, SIDE, 1.5);
  kit.box(-6.785, -8.5, ceiling - 0.02, ceiling + 0.12, 1.635, 1.5);
  kit.box(6.785, -8.5, ceiling - 0.02, ceiling + 0.12, 1.635, 1.5);
  for (const sign of [-1, 1]) {
    kit.box(sign * 8.44, -8.5, rise, Math.max(ceiling, frontTop), 0.06, 1.5);
    kit.box(sign * 6.785, BACK + 0.08, rise, year === 2026 && sign < 0 ? 5.9 : ceiling, 1.635, 0.08);
  }
  for (const sign of [-1, 1]) {
    const x = sign * 8.42, inner = facade(kit, x, mid, -sign, 0);
    front(inner, -deep, deep, foot, year === 2026 && sign < 0 ? 6.9 : ceiling, [window(0.18, 2.28, 0.5, { back: 'timber' }), window(4.32, 1.29, 0.47)], skin, detail, { n: 4 });
    kit.material = 'stoneOld';
    kit.box(sign * (SIDE + 8.42) / 2, mid, rise - 0.18, rise, (8.42 - SIDE) / 2, deep);
  }
  kit.material = 'stoneOld';
  if (early) kit.box(0, -8.5, rise - 0.19, rise, 9.85, 1.5);
  else {
    kit.box(-7.155, -8.5, rise - 0.19, rise, 2.695, 1.5);
    kit.box(6.235, -8.5, rise - 0.19, rise, 3.615, 1.5);
    kit.box(-0.92, -9.58, rise - 0.19, rise, 3.54, 0.42);
  }
  if (!early) {
    front(r, -deep, deep, foot, rise, [window(0.16, 2.34, 0.49, { back: 'door' })], skin, detail, { n: 3 });
    // At the junction the end arch now bears on the pier embedded in the north wall.
    kit.material = 'stoneOld';
    kit.box(SIDE, COURT, 0.16, rise, 0.22, 0.22);
    kit.box(SIDE, COURT, rise - 1.22, rise - 1.08, 0.29, 0.29);
    // The north side gained a second storey of small rooms above the gallery.
    front(r, -deep, deep, ceiling, 9.97, [window(7.92, 1.25, 0.43)], skin, detail, { n: 4 });
  }
  if (early) front(l, -deep, deep, rise, ceiling, [window(4.32, 1.56, 0.53, { bars: [3, 4] })], skin, detail, { n: 4 });
  if (year === 2026) {
    kit.material = skin.wall;
    l.panel(-deep,deep,3.8,5.95,0);
    r.panel(-deep,deep,3.43,ceiling,0);
    face.panel(-SIDE,SIDE,rise,ceiling,0);
    if (!detail) {
      colonnade(l, deep, 4, .16, rise, detail, 'arches', true);
      colonnade(face, SIDE, 3, .16, rise, detail, 'arches', false, true);
    }
    return;
  }
  if (detail === 2) {
    kit.material = 'stoneDark'; face.panel(-SIDE, SIDE, 0.16, ceiling, 0);
    l.panel(-deep, deep, 0.16, early ? rise : ceiling, 0);
    r.panel(-deep, deep, early ? 0.16 : rise, ceiling, 0);
    return;
  }
  colonnade(l, deep, 4, 0.16, rise, detail, 'arches', true);
  if (early) colonnade(r, deep, 4, 0.16, rise, detail, 'arches', true, true);
  colonnade(face, SIDE, 3, 0.16, rise, detail, 'arches', false, true);
  if (!early) colonnade(l, deep, 7, rise, ceiling, detail, 'gallery', true);
  colonnade(r, deep, early ? 5 : 7, rise, ceiling, detail, 'gallery', true);
  colonnade(face, SIDE, early ? 6 : 8, rise, Math.min(ceiling, frontTop), detail, 'gallery', false);
  if (!detail) chapelDoor(kit);
  if (!early) {
    const steps = detail ? 6 : 19;
    kit.material = 'stoneOld';
    for (let j = 0; j < steps; j++) {
      const x = 2.62 - (j + 0.5) * 7.08 / steps;
      kit.box(x, -8.17, 0.16, 0.16 + (j + 1) * (rise - 0.16) / steps, 3.54 / steps, 0.98);
    }
    const a = v3(2.62, 1.06, -9.13), b = v3(-4.46, 4.42, -9.13);
    kit.material = 'timberDark'; kit.beam(a, b, 0.08, 0.09, UP, [true, true]);
    if (!detail) for (let i = 0; i <= steps; i++) {
      const p = a.clone().lerp(b, i / steps);
      kit.box(p.x, p.z, p.y - 0.91, p.y, 0.026, 0.026);
    }
  }
}

// 2026. Street observations, Dias sheets 7–9 and the two CMC orthophotos.
// Coordinates in the Praça frame, heights above its 20.90 m floor.
function azeiteirasWing(kit: MeshKit, foot: number, eaves: number, detail: Detail) {
  const turn = 8.15, end = 24.9, side = 14.82, cornice = 10.97;
  const gable = facade(kit, W, 0, 1, 0), lane = facade(kit, side, 0, 1, 0);
  kit.material = late.wall;
  gable.panel(0, turn, foot, eaves, 0);
  facade(kit, 0, -turn, 0, -1).panel(-W, -side, foot, eaves, 0);
  // Five room axes beyond the blank return, not five including the return.
  const axes = [9.42, 12.26, 15.18, 18.33, 21.55];
  const basement = [18.33, 21.55].map(u => opening(u, .44, .12, .72));
  const barred = axes.slice(0, 4).map(u => opening(u, .55, 1.33, 2.85));
  course(lane, turn, end, foot, 1, basement, late, detail, 'window');
  course(lane, turn, end, 1, 3.35, barred, late, detail, 'window');
  for (const [a,b,xs] of [[turn, 13.6, axes.slice(0,2)], [16.74, end, axes.slice(3)]] as const) {
    course(lane, a, b, 3.35, 7.08, xs.map(u => opening(u, .57, 3.85, 6.14)), late, detail, 'balcony');
  }
  course(lane, 13.6, 16.74, 3.35, 7.08, [opening(axes[2], .56, 4.44, 6.14)], late, detail, 'window');
  course(lane, turn, end, 7.08, cornice, axes.map(u => opening(u, .56, 7.98, 9.56)), late, detail, 'window');
  if (detail < 2) {
    kit.material = late.trim;
    ledge(gable, 0, turn, eaves - .32, eaves, .29, detail);
    gable.block(0, .36, foot, eaves - .33, 0, .062);
    ledge(lane, turn, end, cornice - .26, cornice, .27, detail);
    kit.material = 'iron';
    for (const {u,half,y0,spring} of [...basement,...barred]) {
      for (let j = -3; j <= 3; j++) {
        const x = u + j * half / 4;
        lane.block(x - .016, x + .016, y0, spring, .012, .043);
      }
      for (const t of [.28,.72]) {
        const y = y0 + (spring - y0) * t;
        lane.block(u - half, u + half, y - .017, y + .017, .042, .068);
      }
    }
  }
  // The roof is hipped only to the rear. The two broad stacks stand on its court slope.
  const inner = 3.95, edge = facade(kit, inner, 0, -1, 0);
  kit.material = late.wall;
  facade(kit, 0, -end, 0, -1).panel(-side, -inner, foot, cornice, 0);
  edge.panel(-end, -turn, 3.45, cornice, 0);
  const a = v3(inner, cornice, -turn), b = v3(side + .26, cornice, -turn);
  const c = v3(side + .26, cornice, -end), d = v3(inner, cornice, -end);
  const high = v3(9.18,12.88,-turn), low = v3(9.18,12.88,-19.58);
  kit.material = 'tileOld';
  kit.quad(a, high, low, d, UP); kit.quad(b, c, low, high, UP); kit.tri(d, low, c, UP);
  kit.quad(a,d,v3(3.21,10.64,-end),v3(3.21,10.64,-turn),UP);
  for (const [z,y] of [[-15.15,13.43], [-23.39,13.55]]) {
    kit.material = late.wall; kit.box(5.12,z,10.94,y-.19,.65,.53);
    kit.material = late.trim; kit.box(5.12,z,y-.19,y,.73,.61);
    kit.material = 'iron'; kit.box(5.12,z,y,y+.01,.5,.34);
  }
}

// The low roof continues across the seam between the two landmark origins.
// Build it once. Its ridge and the glazed strip run along the old yard.
function hallCover(kit: MeshKit, detail: Detail) {
  const x = -1.99, y = 4.34, near = -11.42, far = -36.62;
  const point = (u: number, z: number, lift = 0) => v3(u, y - Math.abs(u - x) * .153 + lift, z);
  const bay = (l: number, r: number, a: number, b: number, lift = 0) =>
    kit.quad(point(l,a,lift),point(r,a,lift),point(r,b,lift),point(l,b,lift),UP);
  kit.material = 'lead';
  bay(-5.2,x,near,far); bay(x,4,near,-25);
  kit.tri(point(x,-25),point(4,-25),point(x,far),UP);
  bay(-8.1,-5.2,BACK,-36.5);
  kit.quad(point(-8.1,-36.5),point(x,-36.5),point(-3.67,-40.16),point(-8.1,-39.32),UP);
  kit.material = 'limeCream';
  facade(kit,0,near,0,1).panel(-5.15,3.95,0,3.43,0);
  facade(kit,-8.1,0,-1,0).panel(-39.32,-36.5,-2,3.41,0);
  // Lower tiled return joining the high street block to the covered hall.
  kit.material = 'white';
  facade(kit,0,near,0,-1).panel(-4,5.2,3.4,10.11,0);
  kit.material = 'tileOld';
  kit.quad(v3(-5.2,10.11,near),v3(4,10.11,near),v3(4,11.02,-8.15),v3(-5.2,11.02,-8.15),UP);
  kit.material = 'white';
  kit.box(2.81,-14.53,3.15,6.42,1.14,3.11);
  kit.material = 'tile';
  kit.quad(v3(1.59,6.48,near),v3(3.96,6.61,near),v3(3.96,6.61,-17.74),v3(1.59,6.48,-17.74),UP);
  if (detail === 2) return;
  kit.material = 'glassRoof';
  for (const u of [-1,1]) bay(x, x+u*1.63,-14.53,-23.24,.08);
  kit.material = 'stone';
  for (const u of [x-1.63,x,x+1.63]) bay(u-.045,u+.045,-14.57,-23.2,.12);
  for (let i=0; i<=9; i++) {
    const z=-14.53-i*8.71/9;
    for (const u of [-1,1]) bay(x, x+u*1.63,z-.038,z+.038,.12);
  }
}

// Rear coordinates are offset by (-2.80, -22.80) in the main frame.
// The long ridge reaches the party wall of 5907. The two small roof lights
// visible on the new 2024 tiles are on the street slope at the high end.
function rearLane(kit: MeshKit, foot: number, detail: Detail) {
  const polygon: [number,number][] = [[15.92,-2.1],[8.32,-20.47],[-.87,-17.36],[6.75,-2.1]];
  const eaves = 6.09, top = 7.59;
  for (let i=0; i<4; i++) {
    const { f, half } = wallFace(kit,polygon[i],polygon[(i+1)%4]);
    if (i===0) {
      front(f,-half,half,foot,eaves,[window(.69,1.64,.52),window(3.75,1.4,.51)],late,detail,{n:5});
      kit.material = late.trim;
      if (detail<2) ledge(f,-half,half,eaves-.22,eaves,.18,detail);
    } else {
      kit.material = late.wall;
      f.panel(-half,half,foot,eaves,0);
    }
  }
  const [a,b,c,d] = polygon.map(([x,z]) => v3(x,eaves,z));
  const high = v3(10.98,7.89,-2.1), low = v3(3.72,top,-18.92);
  kit.material = late.wall; kit.tri(b,c,low,v3(-.32,0,-.95));
  kit.material = late.roof;
  kit.quad(a,b,low,high,UP); kit.quad(d,c,low,high,UP);
  if (detail===2) return;
  for (const t of [.064,.203]) {
    const panel = (u: number,v: number,dy: number) => high.clone().lerp(low,t+v).lerp(a.clone().lerp(b,t+v),.68+u).add(v3(0,dy,0));
    for (const [w,h,lift,mat] of [[.084,.022,.085,'stone'],[.067,.018,.1,'glassRoof']] as const) {
      kit.material = mat;
      kit.quad(panel(-w,-h,lift),panel(w,-h,lift),panel(w,h,lift),panel(-w,h,lift),UP);
    }
  }
}

export const hospitalReal: Builder = (kit, _m, ground, detail, year) => {
  const foot = footOf(ground, [-W, BACK, W, 0]), early = year < 1750, high = year >= RAISED;
  const { gate, eaves, skin } = squareFront(kit, ground, foot, detail, year);
  const chapel = 11.98, left = early ? 6.55 : 7.2, right = early ? 6.55 : 9.97;
  // Tiled ranges. No wall across the entrance, the yard or either open gallery.
  wing(kit, { box: [-W, COURT, CHAPEL, 0], eaves: chapel, rise: 2.18, skin, foot,
    hide: 'frb', roof: 'gable', along: 'x', over: 0.26 }, ground, detail);
  // The upper chapel door opens into the north return of the gallery. Keep its landing free.
  const chapelEnd = facade(kit, CHAPEL, 0, 1, 0);
  kit.material = skin.wall;
  // The card Hilda 19 (about 1950) looks over the low roof at this wall: two small windows, a lip of tiles and a light in the gable. Since when is not known.
  if (year >= 1900 && !high) {
    course(chapelEnd, 0, -COURT, left, chapel, [2.9, 7.4].map(u => opening(u, 0.42, 10.28, 11.3)), skin, detail, 'window');
    if (detail < 2) {
      kit.material = skin.roof;
      kit.quad(chapelEnd.at(0, chapel + 0.12, 0), chapelEnd.at(-COURT, chapel + 0.12, 0), chapelEnd.at(-COURT, chapel - 0.06, 0.34), chapelEnd.at(0, chapel - 0.06, 0.34), UP);
      kit.material = skin.trim; chapelEnd.block(0, -COURT, chapel - 0.16, chapel - 0.06, 0, 0.3);
      chapelEnd.block(4.56, 5.44, chapel + 0.5, chapel + 1.36, 0, 0.05);
      kit.material = 'glass'; chapelEnd.panel(4.68, 5.32, chapel + 0.62, chapel + 1.24, 0.06);
      if (!detail) { kit.material = 'white'; chapelEnd.panel(4.98, 5.02, chapel + 0.62, chapel + 1.24, 0.075); chapelEnd.panel(4.68, 5.32, chapel + 0.91, chapel + 0.95, 0.075); }
    }
  } else chapelEnd.panel(0, -COURT, left, chapel, 0);
  facade(kit, -8.42, 0, 1, 0).panel(-PASSAGE, -COURT, foot, left, 0);
  front(facade(kit, 0, COURT, 0, -1), -CHAPEL, W, left, chapel,
    [window(9.43, 1.21, 0.41)], skin, detail, { n: 2 });
  const returnZ = year === 2026 ? -8.15 : COURT;
  wing(kit, { box: [CHAPEL, returnZ, W, 0], eaves, rise: year === 2026 ? 1.83 : high ? 1.67 : 2.05, skin, foot,
    hide: 'frbl', roof: 'hip', along: 'x', over: 0.25 }, ground, detail);
  // Azeiteiras, at the corner of the square. The tall north wing steps down to the shops before 1940.
  if (year === 2026) azeiteirasWing(kit, foot, eaves, detail);
  else {
    const street = facade(kit, W, 0, 1, 0);
    const lower = [window(1.63, 1.04, 0.36, { minor: true }), window(4.41, 1.45, 0.47)];
    const sideRows = [...lower, window(7.84, 1.25, 0.49), window(10.49, 1.32, 0.5)];
    front(street, 0, 7, foot, eaves, high ? sideRows : [window(4.42, 1.25, 0.4)], skin, detail, { n: 1 });
    front(street, 7, -BACK, foot, right, early ? lower : sideRows, skin, detail, { n: 4 });
    kit.material = skin.trim;
    if (detail < 2) {
      ledge(street, 0, 7, eaves - 0.32, eaves, 0.29, detail);
      ledge(street, 7, -BACK, right - 0.26, right, 0.27, detail);
      street.block(0, 0.36, foot, eaves - 0.33, 0, 0.062);
    }
  }
  // Returns behind the front. Roof joins cover the galleries, the rooms stand further back.
  const north = facade(kit, 0, PASSAGE, 0, 1);
  kit.material = skin.wall;
  if (right > eaves) {
    north.panel(SIDE, W, eaves, right, 0);
    facade(kit, SIDE, 0, -1, 0).panel(COURT, PASSAGE, eaves, right, 0);
  }
  if (high) {
    const back = facade(kit, 0, returnZ, 0, -1);
    if (year === 2026) {
      kit.material = skin.wall;
      back.panel(-W, -CHAPEL, 7.2, eaves, 0);
    } else front(back, -W, -CHAPEL, 7.2, eaves, [window(8, 1.25), window(10.48, 1.2)], skin, detail, { n: 4 });
    kit.material = skin.wall;
    if (year !== 2026) facade(kit,W,0,1,0).panel(7, -COURT, right, eaves, 0);
    facade(kit, CHAPEL, 0, -1, 0).panel(returnZ, 0, chapel, eaves, 0);
  }
  for (const sign of [-1, 1]) {
    // 2026: the north side is part of Azeiteiras, the south side of romalRange.
    if (year === 2026) continue;
    const x0 = sign < 0 ? -W : SIDE, x1 = sign < 0 ? -SIDE : W, y = sign < 0 ? left : right;
    wing(kit, { box: [x0, BACK, x1, sign < 0 ? COURT : PASSAGE], eaves: y, rise: 1.87, skin, foot,
      hide: sign < 0 ? 'fr' : 'frl', roof: 'hip', along: 'z', over: 0.24 }, ground, detail);
  }
  court(kit, skin, foot, gate, detail, year);
};

/** Rear service rooms. The wedge runs parallel to the bend of Rua das Azeiteiras.
 * The left return opens towards Largo do Romal. The rear court was later covered. */
export const hospitalRear: Builder = (kit, it, ground, detail, year) => {
  const skin = year < 1790 ? old : late, foot = footOf(ground, [-17.7, -16.5, 17.25, 0]);
  // Use the hospital's common floor even as the lane behind falls towards the Mondego.
  const floor = Math.round(((it.floor ?? 0) + ground(2.8, 22.8)) * 10) / 10 - (it.floor ?? 0);
  const top = floor + 6.17;
  if (year === 2026) {
    rearLane(kit,foot,detail);
    romalRange(kit,foot,detail);
    kit.material = 'paving';
    kit.box(.7,-6.68,foot,floor+.045,6,6.68);
    return;
  }
  wing(kit, { box: [-12.4, -13.7, -5.3, 0], eaves: top, rise: 1.68, skin, foot, along: 'z',
    faces: { f: [window(1.1 + floor, 1.43), window(floor + 4.14, 1.39)], b: [window(4.2 + floor, 1.26)] }, over: 0.17 }, ground, detail);
  wing(kit, { box: [-17.7, -13.7, -12.4, -5.4], eaves: top, rise: 1.38, skin, foot, along: 'z',
    faces: { l: [window(floor + 0.24, 2.22, 0.51, { back: 'timber' }), window(4.12 + floor, 1.31)] }, over: 0.17 }, ground, detail);
  // Snug angled service block. Dimensions in this range's frame, not the street front's.
  const a: [number, number] = [17.25, 0], b: [number, number] = [9.85, -16.35];
  const c: [number, number] = [1.6, -13.5], d: [number, number] = [7.95, 0];
  const h = floor + (year >= RAISED ? 5.26 : 4.78);
  const polygon = [a, b, c, d];
  for (let i = 0; i < 4; i++) {
    const { f, half } = wallFace(kit, polygon[i], polygon[(i + 1) % 4]);
    front(f, -half, half, foot, h, i === 3 ? [] : [window(floor + 1.34, 1.31, 0.44)], skin, detail, { step: 4.1 });
  }
  const along = (i: number) => v3(polygon[i][0], h, polygon[i][1]);
  const ridge0 = v3(11.13, h + 1.75, -3.1), ridge1 = v3(6.6, h + 1.75, -12.73);
  kit.material = skin.roof;
  kit.quad(along(0), along(1), ridge1, ridge0, UP);
  kit.tri(along(1), along(2), ridge1, UP);
  kit.quad(along(2), along(3), ridge0, ridge1, UP);
  kit.tri(along(3), along(0), ridge0, UP);
  wing(kit, { box: [-3.5, -16.5, 0.9, -12.2], eaves: h - 0.3, rise: 1.09, skin, foot,
    faces: { f: [window(floor + 1.41, 1.23)] }, over: 0.09 }, ground, detail);
  kit.material = 'paving'; kit.box(0.7, -6.68, foot, floor + 0.045, 6, 6.68);
  const end = facade(kit, 0, 0, 0, 1);
  front(end, -5.3, 7.95, foot, floor + 3.78, [window(floor + 0.16, 2.35, 0.62, { back: 'timber' })], skin, detail, { n: 3 });
  kit.material = 'limeCream';
  facade(kit, 0, -0.18, 0, -1).panel(-7.95, 5.3, foot, floor + 3.78, 0);
  kit.material = 'stone'; end.block(-5.3, 7.95, floor + 3.78, floor + 3.96, -0.19, 0.15);
  if (year >= RAISED) {
    kit.material = 'lead';
    kit.quad(v3(-5.3, floor + 3.92, 0), v3(7.95, floor + 3.92, 0), v3(1.6, floor + 4.49, -13.5), v3(-5.3, floor + 4.49, -13.5), UP);
  }
};
