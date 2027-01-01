import { congressHall } from './congressHall.ts';
import { generalLibrary } from './generalLibrary.ts';
import { robed } from '../../../src/world3d/landmarks/coimbraParts.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { physicsRoof } from './altaRoofs.ts';
import { mathematics } from './mathematics.ts';
import { medicineFaculty } from './medicineFaculty.ts';
import { letters } from './letters.ts';
import { melos } from './melos.ts';
import { sousaBastos, sousaBastos1914 } from './sousaBastos.ts';
import { boxFaces, facade, flatTop, footOf, front, ledge, rim, ring, steps, v3, window, wing, type Box, type Detail, type Ground, type MeshKit, type Row, type Skin } from './modernParts.ts';

// The university town of 1942-1975 and the blocks of our own day.

const PALE: Skin = { wall: 'marble', trim: 'stone', roof: 'gravel' };
/** The same number for the same name, always. */
export const seedOf = (id: string) => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** Medicine: ranges of one height round a court under one tiled roof; the street front is measured, the other three are like it. */
function rowed(kit: MeshKit, it: { size: readonly [number, number, number] }, eaves: number, top: number, ground: Ground, detail: Detail) {
  const [w, d] = it.size, H = w / 2, k = w / 90.5, skin: Skin = { ...PALE, roof: 'tile' }, box: Box = [-H, -d, H, 0], deep = Math.min(15.5, d * 0.22, w * 0.22), T = detail === 2, foot = footOf(ground, box), q = eaves / 19.2;
  const rows = [[2, 2.5], [6.2, 2.6], [10.5, 2.7], [14.9, 2.8]].map(([y, t]): Row => ({ y: y * q, t: (y + t) * q, w: 1.05, bars: [3, 3], frame: 0.14 }));
  ring(kit, { box, court: [-H + deep, -d + deep, H - deep, -deep], eaves, rise: top - eaves, skin, step: 4.1, lite: true, rows, hide: 'f', paving: 'concrete', cellar: true }, ground, detail);
  const f = facade(kit, 0, 0, 0, 1), a = -26.7 * k, b = 34.7 * k;
  kit.material = skin.wall; f.panel(-H, a, foot, eaves, 0); f.panel(b, H, foot, eaves, 0);
  front(f, a, b, foot, eaves, rows, skin, detail, { n: Math.max(3, Math.round(17 * k)), cellar: false, lite: true, far: 6 });
  for (const u of [-32.1 * k, 40.2 * k]) {
    kit.material = 'glass'; f.panel(u - 1.6, u + 1.6, 4.9 * q, 13.6 * q, 0.06); f.panel(u - 1.6, u + 1.6, 14.9 * q, 17.7 * q, 0.06);
    kit.material = 'door'; f.panel(u - 1.35, u + 1.35, 0.2, 3.6, 0.06); if (T) continue;
    kit.material = skin.trim; for (const s of [-1, 1]) { f.block(u + s * 1.9 - 0.3, u + s * 1.9 + 0.3, 0, 13.9 * q, 0, 0.22); f.block(u + s * 4.6 - 0.25, u + s * 4.6 + 0.25, 0, 14.2 * q, 0, 0.22); } f.block(u - 2.2, u + 2.2, 3.75, 4.6, 0, 0.35);
    kit.material = 'white'; if (!detail) { for (let i = 1; i < 4; i++) f.panel(u - 1.6 + i * 0.8 - 0.04, u - 1.6 + i * 0.8 + 0.04, 4.9 * q, 13.6 * q, 0.09); for (let i = 1; i < 7; i++) f.panel(u - 1.6, u + 1.6, (4.9 + i * 1.24) * q - 0.04, (4.9 + i * 1.24) * q + 0.04, 0.09); }
    kit.material = 'paving'; steps(f, u, 2.2, 0.2, ground, detail, { landing: 1.1 });
  }
  if (T) return;
  kit.material = skin.trim; f.block(-37 * k, H, 14.2 * q, 14.5 * q, 0, 0.45);
  // the slab of the cornice
  for (const { f: g, half } of boxFaces(kit, ...box)) ledge(g, -half - 0.8, half + 0.8, eaves - 0.3, eaves + 0.02, 0.8, detail);
}

/**
 * faculty: the Estado Novo's blocks at the top of the stairs (Letras 1951, Biblioteca Geral 1956, Medicina 1956, Fisica e Quimica,
 * Matematica 1969), off Novais's photographs: a front of bare stone with tall lights between piers, a row of small windows over them, a
 * thin slab of a cornice; behind it lower ranges round a court. look.slab: a narrow high block, look.podium: roof height beneath it; look.statues.
 * look.roof: 'tile', a low hipped roof behind the cornice, look.eaves up (then `size` counts to the ridge); 'rim': tiles only along the edge, a flat
 * middle with a skylight, one deep block (the Library). look.front 'rows': the front of Medicine, four rows of windows in a plain wall, a stair behind a tall
 * light over a door near each end. Heights and fronts of those three: the survey of 1966 in Vilas Boas 2010 (alta/1966-rua-larga-elevations-…), roofs by the
 * air views of about 1957 and 1962. Physics and Mathematics have tiles too on the air view of 1974 (alta/1974-air-view-…), Physics all its ranges at one height: look.level.
 */
export const faculty: Builder = (kit, it, ground, detail, year) => {
  if (it.id === 'letters' && year === 2026) return letters(kit, it, ground, detail, year);
  if (it.id === 'general-library' && year === 2026) return generalLibrary(kit, it, ground, detail, year);
  if (it.id === 'medicine') return medicineFaculty(kit, it, ground, detail, year);
  if (it.id === 'mathematics' || it.id === 'mathematics-low') return mathematics(kit, it, ground, detail, year);
  const look = it.look ?? {}, [w, d] = it.size, T = detail === 2; let h = it.size[2];
  if (look.slab) {
    // its long sides all windows, its ends bare
    const n = Number(look.floors ?? Math.max(3, Math.round(h / 3.7))), s = h / n, podium = Number(look.podium ?? 0);
    const rows = Array.from({ length: n }, (_, i): Row => ({
      y: Math.max(i * s + 1, podium + 0.9), t: (i + 1) * s - 0.5, w: 1.25, bars: [2, 1], frame: 0,
    })).filter(r => r.t - r.y >= 0.9);
    const low: Box = [-w / 2, -d, w / 2, 0], along = w >= d;
    const slit: Row = { y: Math.max(2, podium + 0.9), t: h - 2, w: 0.5, frame: 0, bars: [1, rows.length * 2] };
    wing(kit, { box: low, eaves: h, rise: 0, roof: 'flat', parapet: 0.8, skin: PALE, step: 3, lite: true,
      leave: (face, u, y) => face === 'f' && y < 3.6 && Math.abs(u) < w * 0.24 + 0.25,
      faces: along ? { l: [], r: [slit], f: rows, b: rows } : { f: [{ ...slit, y: Math.max(5, slit.y), only: (i, m) => i === Math.floor(m / 2) }], b: [], l: rows, r: rows }, far: 5 }, ground, detail);
    if (look.roof === 'tile') wing(kit, { box: [low[0] + 1, low[1] + 1, low[2] - 1, low[3] - 1], eaves: h + 0.15, rise: 1.7, skin: { ...PALE, roof: 'tile' }, hide: 'frbl', over: 0.1 }, ground, detail); // (behind the parapet)
    if (!T && !podium) { const f = facade(kit, 0, 0, 0, 1); kit.material = 'concrete'; f.block(-w * 0.3, w * 0.3, 3.2, 3.6, 0, 3); kit.material = 'glass'; f.panel(-w * 0.24, w * 0.24, 0.1, 3.1, 0.06); steps(f, 0, w * 0.3, 0.1, ground, detail); }
    return;
  }
  const surveyed = year === 2026 && it.id === 'physics';
  const tiles = look.roof === 'tile' || look.roof === 'rim', rim2 = look.roof === 'rim';
  const top = surveyed ? Number(look.eaves) + 2.2 : h;
  h = tiles ? Number(look.eaves ?? h - 2.2) : h;
  if (look.front === 'rows') { rowed(kit, it, h, top, ground, detail); return; }
  const cut = rim2 ? d * 0.68 : Math.max(12, Math.min(18, d * 0.3)), fd = d > cut + 14 ? cut : d, low = d > fd && !look.level ? h - Math.min(4.4, h * 0.2) : h, base = 0.9, BACK: Skin = tiles ? { ...PALE, roof: 'tile' } : PALE;
  // the front block
  const box: Box = [-w / 2, -fd, w / 2, 0], f = facade(kit, 0, 0, 0, 1), H = w / 2, foot = footOf(ground, box), m = H - Math.min(5, w * 0.09), n = Math.max(3, Math.round(m * 2 / 3.7)), s = m * 2 / n, tall = h - 5.6, tiers = Math.max(2, Math.round(tall / 4.4)), q = tall / tiers;
  const grid = (top: number): Row[] => { const k = Math.max(2, Math.round((top - 1) / 4)), r = (top - 0.9) / k; return Array.from({ length: k }, (_, i) => ({ y: 0.6 + i * r + 0.9, t: 0.6 + i * r + r - 0.55, w: 0.95, bars: [2, 3], frame: 0.12 })); };
  wing(kit, { box, eaves: h, rise: 0, roof: 'none', skin: PALE, hide: d > fd ? 'fb' : 'f', rows: [], faces: { l: rim2 ? grid(h) : [], r: rim2 ? grid(h) : [], b: grid(h) }, ...(rim2 ? { step: 4.2, lite: true } : {}), cellar: false }, ground, detail);
  if (d > fd) { const b = facade(kit, 0, -fd, 0, -1); kit.material = PALE.wall; b.panel(-H, H, low - 1, h, 0); for (const s of [-1, 1]) b.panel(Math.min(s * H, s * (H - 1.5)), Math.max(s * H, s * (H - 1.5)), foot, low - 1, 0); }
  kit.material = PALE.wall;
  f.panel(-H, -m, foot, h, 0); f.panel(m, H, foot, h, 0); f.panel(-m, m, h - 5, h, 0); f.panel(-m, m, foot, base, 0);
  if (T) { f.panel(-m, m, base, h - 5, 0); kit.material = 'glass'; for (let i = 0; i < Math.min(n, 9); i++) { const k = Math.min(n, 9), u = -m + (i + 0.5) * 2 * m / k; f.panel(u - m / k * 0.55, u + m / k * 0.55, base + 0.6, h - 5.4, 0.1); } }
  else {
    // piers standing before a field of windows
    kit.material = PALE.trim;
    for (let i = 0; i <= n; i++) { const u = -m + i * s, a = i === 0 ? u : u - 0.55, b = i === n ? u : u + 0.55; f.block(a, b, base, h - 5, -0.9, 0); }
    for (let i = 0; i < n; i++) {
      const u = -m + (i + 0.5) * s, a = u - s / 2 + 0.55, b = u + s / 2 - 0.55, door = Math.abs(i - (n - 1) / 2) < Math.min(2.1, n / 4);
      for (let k = 0; k < tiers; k++) {
        const y = base + k * q, t = y + q, gate = door && k === 0;
        kit.material = PALE.wall; if (!gate) f.panel(a, b, y, y + 1, -0.7);
        kit.material = gate ? 'door' : 'glass'; f.panel(a, b, gate ? y : y + 1, t, -0.8);
        if (detail === 0 && !gate) { kit.material = 'white'; f.panel(u - 0.04, u + 0.04, y + 1, t, -0.76); f.panel(a, b, y + 1 + (q - 1) * 0.5 - 0.04, y + 1 + (q - 1) * 0.5 + 0.04, -0.76); }
      }
      if (detail === 0) { kit.material = PALE.trim; kit.quad(f.at(a, h - 5, 0), f.at(b, h - 5, 0), f.at(b, h - 5, -0.9), f.at(a, h - 5, -0.9), v3(0, -1, 0)); }
      kit.material = 'glass'; f.panel(u - 0.75, u + 0.75, h - 4, h - 2.5, 0.06);
    }
    kit.material = PALE.trim; f.block(-m - 0.35, m + 0.35, h - 5, h - 4.7, 0, 0.18);
    for (const u of [-m - 0.35, m + 0.05]) f.block(u, u + 0.3, base, h - 4.7, 0, 0.18);
    kit.material = 'paving'; steps(f, 0, s * 3.2, base, ground, detail, { landing: 2.4, run: 0.4 });
    if (look.statues !== false && w > 34) for (const u of [-m - 2.2, m + 2.2]) { kit.material = 'stone'; const p = f.at(u, 0, 2.2); kit.box(p.x, p.z, Math.min(-0.5, foot + 1), 1.6, 1, 0.8); kit.material = 'marble'; robed(kit, p.x - 0.4, p.z, 1.6, 3.6, detail); robed(kit, p.x + 0.45, p.z + 0.1, 1.6, 3.3, detail); }
  }
  // the slab of the cornice
  kit.material = PALE.trim; const e = 0.9;
  for (const { f: g, half } of boxFaces(kit, box[0], box[1], box[2], box[3])) if (!T) { ledge(g, -half - e, half + e, h, h + 0.35, e, detail); } else g.panel(-half, half, h, h + 0.35, 0);
  kit.material = PALE.roof; kit.quad(v3(box[0], h + 0.35, box[1]), v3(box[2], h + 0.35, box[1]), v3(box[2], h + 0.35, box[3]), v3(box[0], h + 0.35, box[3]), v3(0, 1, 0));
  if (tiles) {
    // set back a little behind the cornice, so that from the street one sees its upper half only
    const i = 1.6, y = h + 0.36, O: Box = [box[0] + i, box[1] + i, box[2] - i, box[3] - i], I: Box = [O[0] + 4, O[1] + 4, O[2] - 4, O[3] - 4];
    if (!rim2) wing(kit, { box: O, eaves: y, rise: top - y, skin: BACK, hide: 'frbl', over: 0.1 }, ground, detail);
    else {
      kit.material = 'tile'; rim(kit, O, I, y, top); kit.material = 'gravel'; kit.quad(v3(I[0], top, I[1]), v3(I[2], top, I[1]), v3(I[2], top, I[3]), v3(I[0], top, I[3]), v3(0, 1, 0));
      const z = (I[1] + I[3]) / 2; kit.material = 'stone'; turned(kit, 0, z, [[4.2, top], [4.2, top + 0.7]], 8, Math.PI / 8); kit.material = 'glass'; turned(kit, 0, z, [[4.1, top + 0.7], [0, top + 2]], 8, Math.PI / 8);
    }
  }
  if (d <= fd) return;
  // the ranges behind
  const back: Box = [-w / 2 + 1.2, -d, w / 2 - 1.2, -fd], deep = Math.min(15, Math.max(9, w * 0.2)), rows = grid(low);
  if (w > 40 && d - fd > 34) {
    const court: Box = surveyed ? [-29.7,-71.5,30.6,-25.1] : [back[0] + deep, back[1] + deep, back[2] - deep, back[3] - 6];
    ring(kit, { box: back, court, eaves: low, rise: tiles ? 2.2 : 0.01, skin: BACK, step: 3.4, lite: true, rows, hide: 'f', paving: 'concrete', cellar: true }, ground, detail);
    if (surveyed) physicsRoof(kit,detail);
  } else wing(kit, { box: back, eaves: low, rise: tiles ? 2.2 : 0, roof: tiles ? 'hip' : 'flat', parapet: 0.6, skin: BACK, step: 3.4, lite: true, rows, hide: 'f' }, ground, detail);
};

const SHADES: readonly Skin[] = [
  { wall: 'white', trim: 'stone', roof: 'gravel' }, { wall: 'plaster', trim: 'white', roof: 'gravel' }, { wall: 'concrete', trim: 'white', roof: 'gravel' },
  { wall: 'ochre', trim: 'white', roof: 'gravel' }, { wall: 'brick', trim: 'concrete', roof: 'gravel' }, { wall: 'rose', trim: 'white', roof: 'gravel' },
];
/** office: a block of our day of any size, flats or desks. look.floors; look.use: 'flats' | 'desks' | 'shops'; look.wall: a colour. */
export const office: Builder = (kit, it, ground, detail, year) => {
  if (it.id==='congress-hall' && year===2026) return congressHall(kit,it,ground,detail,year);
  const look = it.look ?? {}, [w, d, h] = it.size, seed = seedOf(it.id), skin: Skin = { ...SHADES[seed % SHADES.length], ...(look.wall ? { wall: String(look.wall) } : {}) }, use = String(look.use ?? (seed >> 4 & 3 ? 'flats' : 'desks'));
  const n = Number(look.floors ?? Math.max(1, Math.round(h / 3.1))), g = n > 1 ? Math.min(4.2, h / n * 1.25) : h, s = n > 1 ? (h - g) / (n - 1) : h, step = use === 'desks' ? 2.4 : 3.8, box: Box = [-w / 2, -d, w / 2, 0];
  const shop: Row = { y: 0.35, t: g - 0.9, w: step * 0.4, frame: 0, bars: [2, 1] }, rows: Row[] = [], side: Row[] = [];
  for (let i = 1; i < n; i++) {
    const y = g + (i - 1) * s;
    rows.push(use === 'desks' ? { y: y + 0.85, t: y + s - 0.4, w: step * 0.44, frame: 0, bars: [2, 1] } : { y: y + 0.1, t: y + s - 0.6, w: 1.1, frame: 0, bars: [2, 1], only: (k) => k % 3 !== 2 }, );
    if (use !== 'desks') side.push({ y: y + 1, t: y + s - 0.7, w: 0.6, frame: 0, bars: [2, 1] });
  }
  const full = [shop, ...rows];
  wing(kit, { box, eaves: h, rise: 0, roof: 'none', skin, step, lite: true, faces: { f: full, b: use === 'desks' ? full : [window(0.9, 1.6, 0.8, { frame: 0 }), ...side], l: use === 'desks' ? rows : side.map((r) => ({ ...r, only: (i: number, m: number) => m < 4 || i % 2 === 0 })), r: use === 'desks' ? rows : side.map((r) => ({ ...r, only: (i: number, m: number) => m < 4 || i % 2 === 0 })) }, far: 5 }, ground, detail);

  const f = facade(kit, 0, 0, 0, 1);
  if (detail < 2) {
    kit.material = skin.trim; f.block(-w / 2, w / 2, g - 0.45, g - 0.1, 0, use === 'shops' ? 1.4 : 0.35);
    // balconies right along, or bands of floor
    if (use === 'flats' && (seed >> 8 & 1)) for (let i = 1; i < n; i++) {
      const y = g + (i - 1) * s, a = -w / 2 + w * 0.06, b = w / 2 - w * 0.06;
      kit.material = 'concrete'; f.block(a, b, y - 0.12, y + 0.08, 0, 1.2); kit.material = skin.trim; f.block(a, b, y + 0.08, y + 1, 1.08, 1.2);
      if (detail === 0) kit.quad(f.at(a, y + 0.08, 1.08), f.at(b, y + 0.08, 1.08), f.at(b, y + 1, 1.08), f.at(a, y + 1, 1.08), v3(0, 0, -1));
    } else if (use === 'desks') for (let i = 1; i < n; i++) f.block(-w / 2, w / 2, g + i * s - 0.3, g + i * s, 0, 0.16);
    // the lift house
    kit.material = skin.wall; if (n > 3) wing(kit, { box: [w * 0.05, -d * 0.7, w * 0.05 + 4, -d * 0.7 + 4], eaves: h + 2.4, rise: 0, roof: 'flat', parapet: 0.2, skin, foot: h - 0.8 }, ground, detail);
  }
  kit.material = skin.roof; flatTop(kit, box, h, 0.9, skin, detail);
};
/** school. Before 1930 a plastered house with tiles and stone round its windows, after it a flat-roofed one with bands of glass; look.dress says otherwise. */
export const school: Builder = (kit, it, ground, detail, year) => {
  if(year===2026 && it.id==='casa-dos-melos-labs')return melos(kit,it,ground,detail,year);
  if (it.id === 'theatre-sousa-bastos') return (year >= 1946 ? sousaBastos : sousaBastos1914)(kit, it, ground, detail, year);
  const look = it.look ?? {}, [w, d, h] = it.size, modern = look.dress ? look.dress === 'modern' : (it.from > 1000 ? it.from : year) >= 1930, skin: Skin = modern ? { wall: 'white', trim: 'stone', roof: 'gravel' } : { wall: 'plaster', trim: 'stone', roof: 'tile' };
  const deep = Math.min(d, Math.max(8, Math.min(12, d * 0.45))), rise = modern ? 0 : Math.min(4, deep * 0.36), eaves = h - rise, n = Number(look.floors ?? Math.max(1, Math.round(eaves / (modern ? 3.9 : 4.4)))), s = eaves / n, mid = Math.min(w * 0.3, 14);
  const rows = Array.from({ length: n }, (_, i): Row => modern ? { y: i * s + 1.1, t: i * s + s - 0.5, w: 1.35, frame: 0.1, bars: [3, 2] } : { y: i * s + 1.2, t: i * s + s - 1.1, w: 0.75, bars: [2, 4], head: i ? undefined : 'ledge' });
  const base = { skin, rows, step: modern ? 3.3 : 3.4, lite: modern, roof: modern ? 'flat' as const : 'hip' as const, bands: modern ? [] : [[s - 0.15, 0.3, 0.14] as const] };
  wing(kit, { ...base, box: [-w / 2, -deep, w / 2, 0], eaves, rise, leave: (face, u, y) => face === 'f' && Math.abs(u) < mid / 2 }, ground, detail);
  if (d > deep + 6) for (const x of [-w / 2, w / 2 - deep]) {
    wing(kit, { ...base, box: [x, -d, x + deep, -deep + 0.3], eaves: eaves - 0.3, rise, hide: 'f' }, ground, detail);
  }
  // the middle comes forward with the door
  const f = facade(kit, 0, 1.4, 0, 1), top = h + (modern ? 1.6 : 0.8);
  wing(kit, { box: [-mid / 2, -deep + 0.5, mid / 2, 1.4], eaves: modern ? top : eaves + 0.9, rise: modern ? 0 : Math.min(rise + 0.6, mid * 0.32), roof: modern ? 'flat' : 'gable', along: 'z', skin, step: mid / 3, rows: modern ? [{ y: 4.4, t: h - 1, w: mid / 9, frame: 0, bars: [2, n * 2] }] : rows.slice(1).map((r) => ({ ...r, w: 0.85, head: 'gable' })), quoins: modern ? 0 : 0.6, faces: { b: [] } }, ground, detail);
  kit.material = 'door'; f.panel(-1.3, 1.3, 0.3, 3.3, 0.08);
  if (detail < 2) { kit.material = skin.trim; f.block(-1.7, -1.3, 0, 3.7, 0, 0.3); f.block(1.3, 1.7, 0, 3.7, 0, 0.3); f.block(-2.1, 2.1, 3.3, 3.8, 0, modern ? 1.6 : 0.5); steps(f, 0, 2.2, 0.3, ground, detail); }
};
