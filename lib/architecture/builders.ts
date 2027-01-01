import { bayAt, facadeBays, type FacadeProfile } from './styles.ts';
import { dice } from '../town/dice.ts';
import { SHOP_DEEP, type Trade } from '../town/wares.ts';
import type { House, Ground } from '../town/city.ts';
import { pillared, porticoRise, shopRooms, type Portico } from '../town/romanPortico.ts';
import type { Hole, Look, Side } from '../town/houses.ts';

/** Local evidence and style variants, resolved before drawing. No date or location lookup here. */
export interface HouseFeatures {
  litWindows?: number;
  jamb?: number;
  paint?: string;
  late?: boolean;
  infill?: boolean;
  /** false: on a lane without custom, where the ground floor is a blank wall with a door */ shops?: boolean;
  /** how deep the walk behind pillars before its shops is, m */ portico?: number;
  /** sells from a counter to the street, under a roof of boards */ counter?: boolean;
  reusedFooting?: boolean;
  streetJoinery?: boolean;
  stairWindows?: boolean;
  oppositeDoor?: boolean;
  market?: boolean;
  sideStall?: boolean;
  /** a counter on the front alone, not on the street behind a through plot */ frontStall?: boolean;
  timber?: boolean;
  sash?: boolean;
  old?: boolean;
  awnings?: boolean;
  /** the share of the shops with lattices before their upper windows, and of other houses with a panel under the sill */ latticeShare?: number; apronLattice?: number;
  /** it is known to have had them: on which edge of the plot, how many windows of a storey, how many storeys down from the top */ latticed?: readonly [edge: number, windows: number, storeys: number];
  grandFronts?: boolean;
  ironRails?: boolean;
  /** Before windows were cut down to the floor behind a railing: only timber fronts have a balcony, of wood. */
  noBalconies?: boolean;
  earlyDormers?: boolean;
  colouredBase?: boolean;
  stack?: boolean;
  seam?: boolean;
  glazedShops?: boolean;
  parapets?: boolean;
  tiledShare?: number;
  apronShare?: number;
  /** Roofs of tiles with lines of mortar down the slope and along the ridge. */
  limedShare?: number;
  /** The share of old houses with a ground floor of stone: bare in most, the rest under a coat of lime. */
  stoneGround?: number;
  /** Rows of tiles over the ridges, the hips and the open edges of the slopes. */
  roofCaps?: boolean;
  allowFlat?: boolean;
}

export function houseLook(profile: FacadeProfile, h: House, features: HouseFeatures = {}, ground?: Ground): Look {
  const look = baseLook(profile, h, features, ground);
  if (/^tile(Old|Pale)?$/.test(look.roof.tile) && dice(h.seed, 307) < (features.limedShare ?? 0)) look.roof.tile = 'tileLimed';
  if (features.roofCaps) look.roofCaps = true;
  if (features.litWindows) look.candles = { seed: h.seed, rich: false, share: features.litWindows };
  const style = profile.variant;
  if (!style) return look;
  // Independent draws keep the roof and openings stable when a wall palette changes.
  const choose = <T>(list: readonly T[], salt: number) => list[Math.floor(dice(h.seed, salt) * list.length)];
  if (style.walls) look.wall = choose(style.walls, 301);
  const roof = look.roof;
  if (style.roofs) {
    roof.form = choose(style.roofs, 302);
    if (roof.form === 'flat') {
      roof.pitch = 0;
      roof.tile = 'gravel';
    } else if (roof.pitch === 0) {
      roof.pitch = .4;
      roof.tile = 'tile';
    }
  }
  if (style.tiles && roof.form !== 'flat') roof.tile = choose(style.tiles, 303);
  if (style.chimneyShare !== undefined) look.chimneys = dice(h.seed, 304) < style.chimneyShare ? 1 : 0;
  if (style.dormerShare !== undefined) look.dormer = dice(h.seed, 305) < style.dormerShare;
  if ((style.roofs || style.dormerShare !== undefined) && (roof.form === 'flat' || roof.form === 'gable')) look.dormer = false;
  if (style.windows) {
    const pane = choose(style.windows, 306), holes = look.holes;
    look.holes = (side, floor, width) => holes(side, floor, width).map(hole => {
      switch (hole.pane) {
        case 'sash': case 'casement': case 'shutter': case 'half': case 'inner': case 'lattice': case 'plain':
          return { ...hole, pane };
        default: return hole;
      }
    });
  }
  return look;
}

function baseLook(profile: FacadeProfile, h: House, features: HouseFeatures, ground?: Ground): Look {
  switch (profile.layout) {
    case 'broadBays': return features.infill ? reused(h, profile, features, ground) : broadBays(h, profile, features, ground);
    case 'closedFront': return closedFront(h, profile, features);
    case 'narrowFront': return narrowFront(h, profile, features);
    case 'regularFront': return aproned(regularFront(h, profile, features), h, features.apronShare ?? 0);
    case 'balconyFront': return aproned(balconyFront(h, profile, features), h, features.apronShare ?? 0);
    case 'lowRise': return lowRise(h, profile, features);
    case 'apartment': return apartment(h, profile, features);
    case 'rural': return rural(h, profile, features);
  }
}

export const STAIR = 0.27;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const bays = (h: House, profile: FacadeProfile, width: number) => facadeBays(profile, width, h.seed, h.kind === 'palace');
export const pick = (list: readonly string[], seed: number) => list[seed % list.length];
/** Openings side by side in every bay but some; `t(k)`: what in bay k, or nothing. */
export const across = (l: number, n: number, t: (k: number, u: number) => Hole | null) => Array.from({ length: n }, (_, k) => t(k, bayAt(l, n, k))).filter((o): o is Hole => !!o);
const heights = (n: number, first: number, up: number, less: number) => Array.from({ length: n }, (_, i) => i === 0 ? first : Math.max(2.45, up - (i - 1) * less));

function broadBays(h: House, profile: FacadeProfile, features: HouseFeatures, ground?: Ground): Look {
  const r = (n: number) => dice(h.seed, n), trader = h.kind !== 'domus' && h.kind !== 'farm', shop = trader && (features.shops !== false || h.kind === 'popina'), stucco = pick(['white', 'plaster', 'white', 'wall', 'plaster', 'white', 'white', 'plaster', 'wall', 'yellow'], h.seed), front = bays(h, profile, h.w);
  /** A shop's floor follows the street up the hill: over the highest land in it and before it, or the hill would lie in it, on its wares. */
  const floorAt = (s: Side, u: number, half: number) => { let up = 0; if (ground) for (const a of [-1, -0.5, 0, 0.5, 1]) for (const d of [-SHOP_DEEP, -SHOP_DEEP / 2, 0, 0.4]) { const p = s.f.at(u + a * half, 0, d); up = Math.max(up, ground(p.x, p.z) - h.floor + 0.07); } return up; };
  const climbTo = (s: Side, u: number, y0: number) => { if (!ground) return 0; const p = s.f.at(u, 0, 0.7), up = h.floor + y0 - ground(p.x, p.z); return up > 0.4 ? Math.min(1.2, up) : 0; };
  // As wide as the room behind it (Correia 2013, pp. 242-246); where the street is too steep for that, narrower.
  const stall = (s: Side, k: number, u: number, wide: number): Hole | null => { const half = [wide, Math.min(wide, 1.15)].find((v) => floorAt(s, u, v) <= 0.75) ?? Math.min(wide, 1.15), y0 = floorAt(s, u, half), t = trade(k); return y0 > 1.2 ? null : { u, half, y0, y1: y0 + 2.45, pane: 'taberna', trade: y0 > 0.75 ? 'shut' : t, seed: h.seed + k * 7919, climb: climbTo(s, u, y0) }; };
  // A food counter stays open. Other shops may have shutters.
  const trade = (k: number): Trade => h.kind === 'popina' ? k % 2 ? 'oven' : 'food' : r(40 + k) < 0.33 ? 'shut' : r(50 + k) < 0.5 ? 'wine' : r(50 + k) < 0.9 ? 'store' : 'mill';
  const rise = shop && features.portico ? porticoRise(h, features.portico) : undefined, first = h.kind === 'domus' ? 3.7 : trader && !shop ? 2.95 : 3.4;
  const entry = (u: number): Hole => ({ u, half: 0.5, y0: 0, y1: 2.15, pane: 'door', blind: true });
  const portico: Portico | undefined = rise === undefined ? undefined : { deep: features.portico!, rise, holes: (l) => { const { door, shops } = shopRooms(l, r(2) < 0.5);
    return [...shops.map(({ u, half }, k): Hole => ({ u, half, y0: 0, y1: 2.45, pane: 'taberna', trade: trade(k), seed: h.seed + k * 7919 })), ...(door === undefined ? [] : [entry(door)])].sort((p, q) => p.u - q.u); } };
  return {
    portico, wall: stucco, base: r(4) < 0.45 ? ['red', 1.05] : ['rubbleGrey', 0.5], baseRound: true, below: 'rubbleGrey', band: 'stoneOld', wide: 0, deep: 0.3, floors: heights(h.floors, rise === undefined ? first : first + rise, 2.7, 0.1),
    roof: { form: h.w > h.d * 0.9 || r(5) < 0.55 ? 'eaves' : 'gable', tile: pick(['tile', 'tileOld', 'tilePale', 'tile', 'tileOld', 'tile', 'tilePale', 'tile', 'tileOld', 'tile'], h.seed >> 4), /* 25 degrees, 0.47, for roofs of tegula and imbrex (Correia 2013, pp. 197, 239) */ pitch: mix(0.44, 0.5, r(6)), over: 0.45, under: 'timber' },
    holes(s, i, l) {
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(7) - 0.5) * 0.4, half: 0.45, y0: 0, y1: 2, pane: 'door' }] : across(l, Math.max(1, Math.round(l / 4)), (_, u) => ({ u, half: 0.35, y0: 1.2, y1: 1.9, pane: 'dark' }));
      if (s.face !== 'front') return l > 4 && r(8 + i) < 0.6 ? [{ u: l * (r(10 + i) - 0.5) * 0.5, half: 0.28, y0: 1.9, y1: 2.5, pane: 'dark' }] : [];
      const { n, door } = s.first ? front : bays(h, profile, l);
      if (i > 0) return across(l, n, (k, u) => r(20 + k + i * 7) < 0.75 ? { u, half: 0.38, y0: 1, y1: 1.95, pane: r(30 + k) < 0.5 ? 'shutter' : 'dark', colour: 'timber' } : null);
      if (portico && s.first) return pillared(l, portico);
      if (shop) { const { door: at, shops } = shopRooms(l, r(2) < 0.5); return [...shops.map(({ u, half }, k) => stall(s, k, u, half)), at === undefined ? null : entry(at)].filter((o): o is Hole => !!o).sort((p, q) => p.u - q.u); }
      return across(l, n, (k, u) => k === door ? { u, half: h.kind === 'domus' ? 0.75 : 0.5, y0: 0, y1: h.kind === 'domus' ? 2.6 : 2.15, pane: 'door', blind: true } : r(20 + k) < 0.4 ? { u, half: 0.3, y0: 2, y1: 2.6, pane: 'dark' } : null);
    },
  };
}
// Adapt an earlier building. Keep the bays and door, but close many wide shop openings.
// The choice of infill or a working frontage is a reproducible illustration, not an inventory of excavated houses.
function earlyBase(seed: number): Look['base'] {
  return [dice(seed, 114) < 0.6 ? 'rough' : 'stoneOld', 0.42 + 0.44 * dice(seed, 115)];
}

function reused(h: House, profile: FacadeProfile, features: HouseFeatures, ground?: Ground): Look {
  const prior = broadBays(h, profile, features, ground), r = (i: number) => dice(h.seed, i);
  const active = r(112) < 0.27, adapted = (holes: Hole[]) => holes.map((o, j): Hole => {
    if (o.pane !== 'taberna') return o;
    if (active && r(125 + j) < 0.6) return o;
    const infill = { half:o.half, y0:o.y0, y1:o.y1, seed:o.seed ?? h.seed };
    if (!j && !holes.some((q) => q.pane === 'door')) return { infill, u: o.u, half: 0.47, y0: 0, y1: 2.08, pane: 'door', blind: true };
    if (r(135 + j) < 0.34) return { ...o, trade: 'shut' };
    return { infill, u: o.u, half: 0.26, y0: 1.53, y1: 2.28, pane: r(150 + j) < 0.5 ? 'shutter' : 'dark', colour: 'timber' };
  });
  return {
    ...prior, portico: prior.portico && { ...prior.portico, holes: (l) => adapted(prior.portico!.holes(l)) }, wall: pick(['limeSand', 'limeFaint', 'limeGrey', 'plaster', 'render', 'limeWarm', 'limeCream'], h.seed >> 2),
    band: 'stoneOld', base: earlyBase(h.seed), below: undefined,
    roof: { ...prior.roof, tile: pick(['tileOld', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), over: 0.32 },
    holes(s, i, l) {
      const holes = prior.holes(s, i, l);
      return i || s.face !== 'front' ? holes : adapted(holes);
    },
  };
}

export function courtyardBase(seed: number, reusedFooting: boolean): Look['base'] {
  if (reusedFooting) return earlyBase(seed);
  return dice(seed, 5) < 0.5 ? ['rough', mix(0.4, 0.9, dice(seed, 6))] : undefined;
}

function closedFront(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), front = bays(h, profile, h.w);
  // the door to one side and the counter to the other, its board over the land before it
  const left = r(330) < 0.5 ? -1 : 1, high = Math.max(0, ...[h.land?.[0], h.land?.[1]].flat().filter((v): v is number => v !== undefined)), counter = features.counter && h.kind === 'room' && h.w >= 5.2 && high < 0.7;
  const shop = counter ? { door: left * (h.w / 2 - 1.15), at: -left * (h.w / 2 - 1.55), half: 0.85, y0: 0.82 + high * 0.6 } : undefined, sheltered = shop ? [shop.door - left * -0.75, shop.at + left * -1.05] : undefined;
  return {
    awning: shop && sheltered ? { from: Math.min(...sheltered), to: Math.max(...sheltered), /* clear of the eaves over it */ y: Math.min(2.5 + high * 0.5, mix(2.7, 3.2, r(7)) - 0.27) } : undefined,
    wall: pick(['white', 'plaster', 'white', 'wall'], h.seed),
    // A trace of the previous footing, relative to the new floor. The use and elevation are conjectural.
    base: courtyardBase(h.seed, !!features.reusedFooting),
    band: 'stoneOld', wide: 0, deep: 0.35, floors: heights(h.floors, h.kind === 'court' ? mix(3.6, 4, r(7)) : mix(2.7, 3.2, r(7)), 2.6, 0),
    roof: { form: r(8) < 0.7 ? 'eaves' : 'hip', tile: pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tile', 'tileOld', 'tilePale', 'tile', 'tileOld'], h.seed >> 4), pitch: mix(0.36, 0.44, r(9)), over: 0.35, under: 'timber' },
    // blank to the street but for its door (houses dug at Mértola, 12th-13th century); an upper room looks out through a small pair of windows
    holes(s, i, l) {
      if (s.face === 'back') return r(11 + i) < 0.4 ? [{ u: l * (r(12) - 0.5) * 0.5, half: 0.25, y0: 1.7, y1: 2.3, pane: 'dark' }] : [];
      if (s.face !== 'front') return i > 0 && r(13) < 0.5 ? [{ u: 0, half: 0.25, y0: 1, y1: 1.7, pane: 'dark' }] : [];
      const { n, door } = s.first ? front : bays(h, profile, l);
      if (i > 0) return across(l, n, (k, u) => k === door && r(14) < 0.8 ? { u, half: 0.3, y0: 0.9, y1: 1.5, rise: 0.3, pane: r(15) < 0.5 ? 'half' : 'dark' } : null);
      if (shop && s.first) return [{ u: shop.door, half: 0.52, y0: 0, y1: 2.05, pane: 'door' as const }, { u: shop.at, half: shop.half, y0: shop.y0, y1: shop.y0 + 1.12, pane: 'shutter' as const, colour: 'timber' }].sort((a, b) => a.u - b.u);
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.52, y0: 0, y1: r(16) < 0.4 ? 1.6 : 2.05, rise: r(16) < 0.4 ? 0.55 : 0, pane: 'door' } : null);
    },
  };
}
function narrowFront(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), late = features.late, tower = h.kind === 'tower', thatch = h.kind === 'farm' && h.floors < 3 && r(4) < (late ? 0.15 : 0.6), stoneLow = r(5) < 0.62, front = bays(h, profile, h.w), shop = h.floors > 1 && h.kind === 'shop', pointed = late && r(6) < 0.3;
  const daub = pick(['plaster', 'wall', 'white', 'wall', 'plaster'], h.seed), low = tower ? 'stoneOld' : stoneLow ? (r(7) < 0.7 ? 'rough' : 'foot') : r(5) < (features.stoneGround ?? 0) ? 'white' : daub;
  const { streetJoinery = false, market = false, sideStall = false, frontStall = false } = features;
  return {
    streetJoinery,
    wall: tower ? 'stoneOld' : h.floors === 1 && stoneLow && r(8) < 0.6 ? 'rough' : daub, low: h.floors > 1 ? low : undefined, band: tower ? 'stone' : late ? 'stone' : 'stoneOld', wide: features.jamb ?? 0, deep: 0.22, floors: tower ? heights(h.floors, 3.4, 3, 0.1) : heights(h.floors, mix(2.5, 2.9, r(9)), mix(2.4, 2.6, r(10)), 0.05),
    roof: tower ? { form: 'hip', tile: 'tileOld', pitch: 0.45, over: 0.3 } : { form: h.w < h.d * 0.95 && r(11) < 0.68 ? 'gable' : 'eaves', tile: thatch ? 'thatch' : pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tileOld', 'tile', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), pitch: thatch ? mix(0.8, 1, r(12)) : mix(0.4, 0.56, r(12)), over: thatch ? 0.5 : mix(0.4, 0.6, r(13)), under: 'timber' },
    jetty: late && !tower && h.floors > 1 && r(14) < 0.5 ? mix(0.35, 0.6, r(15)) : 0, posts: late && !tower && h.floors > 1 && r(16) < 0.3 ? 'timber' : undefined, chimneys: late && h.floors > 2 && r(17) < 0.25 ? 1 : 0, frame: 'timber',
    holes(s, i, l) {
      if (features.stairWindows && !s.first
        && s.face !== 'back' && i === 1 && l > 10) {
        // The stair rises along the gable. Keep lights above the lower treads.
        return [-1,1].map(k=>({u:k*l*.17,half:.27,y0:1.04,y1:1.76,pane:'shutter' as const,colour:'timber'}));
      }
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(20) - 0.5) * 0.35, half: 0.42, y0: 0, y1: 1.85, pane: 'door' }] : [{ u: l * (r(21 + i) - 0.5) * 0.45, half: 0.35, y0: 0.95, y1: 1.7, pane: 'half' }];
      if (s.face !== 'front') return i > 0 && l > 4 && r(24 + i) < 0.55 ? [{ u: l * (r(26 + i) - 0.5) * 0.5, half: 0.28, y0: 1, y1: 1.7, pane: r(28) < 0.5 ? 'dark' : 'shutter', colour: 'timber' }] : [];
      const { n, door } = s.first ? front : bays(h, profile, l), shift = (k: number) => n < 2 ? (r(30 + i) - 0.5) * Math.max(0, l - 2.4) * 0.5 : (r(31 + k + i * 5) - 0.5) * 0.5;
      if (i > 0) return across(l, n, (k, u) => k === (door + 1) % n || r(36 + k + i * 9) < 0.55 ? { u: u + shift(k), half: tower ? 0.28 : mix(0.3, 0.42, r(40 + k)), y0: 0.95, y1: tower ? 1.8 : mix(1.65, 1.95, r(44 + i)), rise: tower || (pointed && i === 1) ? 0.4 : 0, pane: r(46 + k + i * 9) < 0.45 ? 'shutter' : r(48 + k) < 0.6 ? 'half' : 'dark', colour: 'timber' } : null);
      const arch = (tower || pointed || (!late && stoneLow && r(50) < 0.3)) && (tower || stoneLow);
      // A neighbouring building closes part of the ground floor. Keep the entrance
      // and its steps on the exposed stretch, without a second door into the neighbour.
      if (s.first && h.medievalEntry != null) return [{
        u: h.medievalEntry - l / 2, half: .45, y0: 0, y1: 1.95, pane: 'door', blind: true,
      }];
      if (s.first && features.oppositeDoor && s.edge === 2)
        return [{u:0, half:.53, y0:0, y1:1.96, pane:'door', blind:true}];
      if (s.first && l >= 2.95 && l <= 4.65 &&
        ((market && shop && (s.edge === 2 ? h.seed%2 === 0 : h.seed%3 !== 0)) || (frontStall && shop && s.edge !== 2 && h.seed%3 !== 0) || sideStall)) {
        // Separate timber shutter beside a narrow doorway. Leave a
        // masonry pier between them even on the three-metre fronts.
        const side = (h.seed%2 ? 1 : -1) * (s.edge === 2 ? -1 : 1);
        const w = Math.min(.76,(l/2-.48)/2);
        return [
          {u:-side*.66,half:.44,y0:0,y1:1.96,pane:'door',blind:true},
          {u:side*(.21+w),half:w,y0:0,y1:2.02,pane:'stall'},
        ].sort((a,b)=>a.u-b.u) as Hole[];
      }
      // Preserve the entrance axis used by the terrain sampler. A narrow
      // shop with only one bay can have a separate hatch beside its door.
      if (streetJoinery && shop && s.first && n === 1 && l >= 3.45 && !arch && (h.room ?? 1) >= .9) {
        const side = r(53) < .5 ? -1 : 1;
        return [
          { u: 0, half: .46, y0: 0, y1: 1.98, pane: 'door', blind: true },
          { u: side * (.81 + l / 2 - .23) / 2, half: (l / 2 - 1.04) / 2, y0: 0, y1: 1.98, pane: 'stall' },
        ].sort((a,b) => a.u-b.u) as Hole[];
      }
      return across(l, n, (k, u) => k === door && s.first ? { u, half: arch ? 0.55 : 0.48, y0: 0, y1: arch ? 1.6 : 1.95, rise: arch ? (late ? 0.7 : 0.5) : 0, pane: r(51) < 0.5 ? 'halfdoor' : 'door' } : shop && (k === door + 1 || k === door - 1 || r(52 + k) < 0.4) ? { u, half: Math.min(0.85, (l - 0.5) / n / 2 - 0.3), y0: 0, y1: 1.98, pane: r(56) < 0.65 ? 'stall' : 'door' } : r(58 + k) < 0.3 ? { u, half: 0.2, y0: 1.4, y1: 1.85, pane: 'dark' } : null);
    },
  };
}
const DOORS = ['door', 'shutter', 'door', 'red', 'door', 'timber', 'shutter', 'door', 'iron', 'timber'];
/** The old town house from the 17th century to the 1860s: small windows in stone, shutters, then sashes; deep eaves. */
function regularFront(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), palace = h.kind === 'palace', free = !h.joined?.[0] || !h.joined?.[1], front = bays(h, profile, h.w), shop = h.kind === 'shop', sash = features.sash, leaf = pick(DOORS, h.seed >> 3), first = palace ? 4 : mix(2.8, 3.3, r(4)), awnings = features.awnings && shop, old = features.old, main = shop || palace, paneled = dice(h.seed, 71) < (features.apronShare ?? 0), lattice = old && (r(62) < Math.max(shop ? features.latticeShare ?? 0 : 0, paneled ? features.apronLattice ?? 0 : 0)), grand = palace || (!!features.grandFronts && h.w > 12 && h.floors > 1), step = bays(h, profile, 9).n;
  const timber = features.timber ?? false;
  const latticeOn = (i: number) => lattice && i > 0;
  // The windows the stones are known at: their lattice stands out before the wall, on the stones. Of a row with more windows, those in its middle.
  const onStones = (s: { edge?: number; first?: boolean }, i: number, row: Hole[]): Hole[] => {
    const [edge, windows, storeys] = features.latticed ?? [-1, 0, 0];
    if (!old || i < 1 || i < h.floors - storeys || (s.edge ?? (s.first ? 0 : -1)) !== edge) return row;
    const from = Math.max(0, Math.floor((row.length - windows) / 2));
    return row.map((o, k) => k < from || k >= from + windows ? o : { ...o, y0: Math.max(o.y0, 0.95), balcony: undefined, pane: 'lattice', rests: true, colour: o.pane === 'lattice' ? o.colour : 'timber' });
  };
  const win = (u: number, i: number, k: number): Hole => {
    const half = palace ? 0.55 : mix(0.42, 0.52, r(5)), tall = i === 1 && (timber || !features.noBalconies) && (old ? main && h.floors > 2 && r(6) < 0.4 : r(6) < 0.45), shut = !sash || r(60 + k + i * 11) < 0.12;
    return { u, half, y0: tall ? 0.05 : palace ? 0.85 : 0.95, y1: i > 0 && i === h.floors - 1 && h.floors > 2 ? 1.95 : mix(2.05, 2.25, r(7)), pane: latticeOn(i) && !tall ? 'lattice' : shut ? (!old ? 'inner' : r(61 + k) < 0.7 ? 'shutter' : 'half') : tall ? 'casement' : 'sash', colour: latticeOn(i) && !tall ? (r(63) < 0.5 ? 'yellow' : 'timber') : old ? 'timber' : undefined, balcony: tall ? (features.ironRails ? 'iron' : 'timber') : undefined, sill: !tall && r(8) < 0.6 };
  };
  return {
    wall: features.paint ?? 'plaster', base: r(9) < 0.35 ? [features.colouredBase && r(10) < 0.5 ? pick(['ochre', 'stoneOld', 'red', 'blue', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 0.9, r(11))] : undefined, band: r(12) < 0.8 ? 'stone' : 'stoneOld', wide: features.jamb ?? 0, deep: 0.16, floors: heights(h.floors, first, palace ? 3.7 : mix(2.75, 3.1, r(14)), 0.12),
    roof: { form: h.outline && h.outline.length > 4 ? (free ? 'hip' : 'eaves') : free && r(15) < 0.6 ? 'hip' : h.w < h.d * 0.55 && r(16) < 0.35 ? 'gable' : 'eaves', tile: pick(['tileOld', 'tile', 'tileOld', 'tilePale', 'tileOld', 'tile', 'tileOld', 'tileOld', 'tile', 'tilePale'], h.seed >> 4), pitch: mix(0.4, 0.52, r(17)), over: mix(0.4, 0.62, r(18)) },
    jetty: timber ? mix(0.35, 0.6, r(89)) : 0, posts: timber ? 'timber' : undefined, corners: !timber && (grand || (r(19) < 0.3 && !h.joined?.[0])) ? 'stone' : undefined, cornice: !timber && r(20) < 0.45 ? 'stone' : undefined, chimneys: r(21) < (old ? 0.33 : 0.55) ? 1 + (r(22) < 0.2 ? 1 : 0) : 0, stack: features.stack, dormer: old ? features.earlyDormers && main && h.floors > 2 && r(23) < 0.12 : h.floors > 1 && r(23) < 0.16,
    grand, belts: grand ? 'stone' : undefined, seam: features.seam && h.joined?.[0] && r(25) < 0.55 ? 'stone' : undefined,
    holes(s, i, l) {
      if (s.face === 'back') return across(l, Math.max(1, Math.round(l / 3.6)), (k, u) => i === 0 && k === 0 ? { u, half: 0.45, y0: 0, y1: 2, pane: 'door', colour: leaf } : r(24 + k + i * 5) < 0.8 ? { ...win(u, i, k), y0: 1, balcony: undefined, pane: r(29 + k) < 0.7 && sash ? 'sash' : old ? 'shutter' : 'inner' } : null);
      if (s.face !== 'front') return i === 0 && r(33) < 0.7 ? [] : across(l, Math.max(1, Math.round(l / 4.2)), (k, u) => r(34 + k + i * 3) < 0.5 ? { ...win(u, i, k), y0: 0.95, balcony: undefined } : null);
      const { n, door } = s.first ? front : bays(h, profile, l);
      // calm stretches: a bay left blank here and there, the same on every floor
      const blank = (k: number) => n > 2 && !palace && r(36 + k) < 0.14;
      if (i > 0) return onStones(s, i, across(l, n, (k, u) => blank(k) ? null : win(u, i, k)));
      return across(l, n, (k, u) => k === door && s.first ? { u, half: palace ? 0.95 : 0.52, y0: 0, y1: palace ? 2.6 : r(41) < 0.4 ? 2.5 : 2.1, rise: palace ? 0.95 : step % 3 === 0 && r(42) < 0.3 ? 0.18 : 0, pane: 'door', colour: leaf, blind: !sash } : shop ? { u, half: Math.min(0.72, (l - 0.5) / n / 2 - 0.3), y0: 0, y1: 2.35, rise: r(42) < 0.25 ? 0.2 : 0, pane: features.glazedShops && r(43 + k) < 0.6 ? 'shop' : 'door', colour: leaf, awning: awnings && r(47 + k) < 0.35 ? pick(['white', 'red', 'white', 'green', 'plaster'], h.seed >> 6) : old && r(48) < 0.4 ? 'tileOld' : undefined }
        // until the 19th century the ground floor opens by doors and low slits, windows are few (Couraça de Lisboa, the University's drawings of the 1770s)
        : old ? ((l >= 6 && k === (door + 1) % n) || r(50 + k) < 0.3 ? { u, half: 0.5, y0: 0, y1: 2.05, pane: 'door', colour: leaf } : r(50 + k) < 0.7 ? { u, half: 0.4, y0: 1.35, y1: 1.67, pane: 'dark' } : null)
        : r(50 + k) < 0.55 ? { u, half: 0.36, y0: 1.15, y1: 1.95, pane: sash ? 'sash' : 'shutter', colour: 'timber' } : null);
    },
  };
}
/**
 * A farmhouse from the 16th century to the 1920s: beasts and stores below, a stair of stone along the front up to the rooms, on half of them a
 * porch over it; bare or half plastered rubble, few and small windows (the popular houses of central Portugal; the shares are guesses).
 */
function rural(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), base = regularFront(h, { layout: 'regularFront' }, features), up = h.floors > 1, front = bays(h, profile, h.w), bare = r(4) < 0.45, floors = heights(h.floors, 2.5, 2.6, 0.1), run = Math.round(floors[0] / 0.2) * STAIR, side = bayAt(h.w, front.n, front.door) <= 0 ? 1 : -1, u0 = h.w / 2 - 0.25 - run - 0.65;
  const stair = up && u0 > -0.2 ? { u: side * Math.max(0.2, u0), side, porch: r(5) < 0.5 } : undefined, small = (u: number, k: number): Hole => ({ u, half: 0.36, y0: 0.95, y1: 1.8, pane: r(61 + k) < 0.5 ? 'shutter' : !features.old ? 'sash' : 'half', colour: 'timber' });
  return {
    ...base, wall: bare ? 'rough' : pick(['white', 'plaster', 'white', 'wall', 'plaster'], h.seed), low: up && !bare && r(6) < 0.6 ? 'rough' : undefined, base: undefined, band: 'stoneOld', wide: features.jamb ?? 0, deep: 0.2, floors, corners: undefined, cornice: undefined, belts: undefined, seam: undefined, grand: false, dormer: false, chimneys: r(21) < 0.2 ? 1 : 0, stair,
    holes(s, i, l) {
      if (s.face === 'back') return i === 0 ? [{ u: l * (r(24) - 0.5) * 0.4, half: 0.45, y0: 0, y1: 1.95, pane: 'door', colour: 'timber' }] : [small(l * (r(25) - 0.5) * 0.5, 1)];
      if (s.face !== 'front') return i > 0 && l > 4 && r(26 + i) < 0.5 ? [small(l * (r(28) - 0.5) * 0.4, 2)] : [];
      const { n, door } = s.first ? front : bays(h, profile, l), by = s.first ? stair : undefined;
      if (i === 1 && by) return [{ u: by.u, half: 0.48, y0: 0, y1: 1.95, pane: 'door' as const, colour: 'timber' }, ...across(l, n, (k, u) => Math.abs(u - by.u) > 1.5 && r(34 + k) < 0.6 ? small(u, k) : null)].sort((a, b) => a.u - b.u);
      if (i > 0) return across(l, n, (k, u) => r(34 + k + i * 5) < 0.6 ? small(u, k) : null);
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.55, y0: 0, y1: 2, pane: 'door', colour: 'timber' } : by && u * by.side > by.u * by.side - 1.4 ? null : r(50 + k) < 0.35 ? { u, half: up ? 0.75 : 0.36, y0: up ? 0 : 1, y1: up ? 2.1 : 1.8, pane: up ? 'door' : 'half', colour: 'timber' } : null);
    },
  };
}
/**
 * The frame of the upper windows carried down to the floor, with a panel of stone under the sill: Rua Borges Carneiro, Rua Fernandes Tomas,
 * Praca do Comercio on the plates of Loureiro's Toponimia de Coimbra. Which houses have it is a guess; how many, the city says.
 */
const aproned = (look: Look, h: House, share: number): Look => dice(h.seed, 71) >= share ? look : { ...look, holes: (s, i, l) => { const all = look.holes(s, i, l); return i > 0 && s.face === 'front' ? all.map((o) => o.y0 > 0.6 && o.y0 < 1.3 && !o.balcony ? { ...o, apron: look.band } : o) : all; } };
/** Taller windows, iron balconies, optional parapet and tiled walls. */
function balconyFront(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), base = regularFront(h, { layout: 'regularFront' }, features), front = bays(h, profile, h.w), shop = h.kind === 'shop', parapet = features.parapets && r(4) < 0.28 && h.floors > 1, long = r(5) < 0.3, leaf = pick(DOORS, h.seed >> 3), arched = r(6) < 0.25;
  return {
    ...base, grand: false, wall: r(7) < (features.tiledShare ?? 0) ? pick(['azulejo', 'green', 'yellow', 'azulejo', 'blue'], h.seed >> 5) : base.wall, parapet, base: ['stoneOld', mix(0.5, 0.8, r(8))], band: 'stone', wide: features.jamb ?? 0, floors: heights(h.floors, mix(3.3, 3.8, r(9)), mix(3.1, 3.4, r(10)), 0.14), belts: r(11) < 0.4 ? 'stone' : undefined, cornice: 'stone', corners: r(12) < 0.4 ? 'stone' : undefined, dormer: h.floors > 1 && r(13) < 0.25,
    roof: { ...base.roof, over: parapet ? 0.1 : 0.45 },
    holes(s, i, l) {
      if (s.face !== 'front') return base.holes(s, i, l);
      const { n, door } = s.first ? front : bays(h, profile, l), half = clamp((l - 0.5) / n / 2 - 0.42, 0.38, 0.55), rise = arched ? 0.2 : 0;
      if (i > 0) return across(l, n, (k, u) => ({ u, half, y0: i === 1 || r(14 + i) < 0.5 ? 0.05 : 0.85, y1: 2.35 - rise, rise, pane: 'casement', balcony: i === 1 || r(14 + i) < 0.5 ? 'iron' : undefined, sill: true, ...(long && i === 1 ? { balcony: k === n >> 1 ? 'iron' as const : undefined } : {}) }));
      return across(l, n, (k, u) => k === door && s.first ? { u, half: 0.55, y0: 0, y1: 2.7 - rise, rise, pane: 'door', colour: leaf } : shop ? { u, half: Math.min(0.95, half + 0.2), y0: 0, y1: 2.6, pane: 'shop', colour: leaf, awning: r(20 + k) < 0.4 ? pick(['white', 'red', 'white', 'green', 'plaster'], h.seed >> 6) : undefined } : { u, half, y0: 0.95, y1: 2.5 - rise, rise, pane: 'sash', sill: true });
    },
  };
}
/** Free-standing or low houses. */
function lowRise(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), late = features.late, front = bays(h, profile, h.w), small = h.w < 4.2, flat = features.allowFlat && r(4) < 0.45;
  return {
    wall: features.paint ?? 'plaster', base: r(5) < 0.6 ? [late ? pick(['stoneOld', 'concrete', 'brick', 'stoneOld'], h.seed >> 5) : 'stoneOld', mix(0.4, 1, r(6))] : undefined, band: late ? 'white' : 'stone', wide: features.jamb ?? 0, deep: 0.14, floors: heights(h.floors, 2.9, 2.8, 0),
    roof: flat ? { form: 'flat', tile: 'gravel', pitch: 0, over: 0.5 } : { form: r(8) < 0.6 && !small ? 'hip' : 'eaves', tile: pick(late ? ['tile', 'tile', 'tilePale', 'tile', 'tileOld'] : ['tile', 'tileOld', 'tilePale', 'tileOld', 'tile'], h.seed >> 4), pitch: mix(0.42, 0.55, r(9)), over: 0.5, under: 'white' },
    chimneys: r(10) < 0.6 ? 1 : 0, cornice: late ? undefined : 'white',
    holes(s, i, l) {
      if (s.party || (small && s.face !== 'front')) return [];
      const { n, door } = s.first ? front : { n: Math.max(1, Math.round(l / 3.8)), door: -1 }, shut = (k: number) => r(11 + k + i * 7) < 0.25;
      return across(l, n, (k, u) => i === 0 && k === door ? (small && r(12) < 0.4 ? { u, half: Math.min(1.1, l / 2 - 0.4), y0: 0, y1: 2.2, pane: 'door', colour: 'shutter' } : { u, half: 0.5, y0: 0, y1: 2.15, pane: 'door', colour: pick(DOORS, h.seed >> 3) }) : s.face !== 'front' && r(20 + k + i * 5) < 0.35 ? null : { u, half: late ? mix(0.6, 0.85, r(30)) : 0.5, y0: i === 1 && k === door ? 0.05 : 0.95, y1: 2.2, pane: shut(k) ? 'shutter' : late ? 'plain' : 'casement', colour: late ? 'white' : 'shutter', balcony: i === 1 && k === door && s.face === 'front' ? (late && r(31) < 0.5 ? 'solid' : 'iron') : undefined });
    },
  };
}
/** Apartment blocks. */
function apartment(h: House, profile: FacadeProfile, features: HouseFeatures): Look {
  const r = (n: number) => dice(h.seed, n), late = features.late, front = bays(h, profile, h.w), shop = h.kind === 'shop' || r(4) < 0.4, tiled = h.floors < 5 && r(5) < 0.6, wall = pick(late ? ['white', 'plaster', 'brick', 'ochre', 'white', 'concrete', 'rose', 'yellow', 'plaster', 'white'] : ['plaster', 'white', 'concrete', 'white', 'yellow', 'plaster', 'green', 'white', 'blue', 'concrete'], h.seed), tone = wall === 'white' ? pick(['concrete', 'plaster', 'white', 'ochre'], h.seed >> 5) : 'white', kind = r(6) < 0.4 ? 'loggia' as const : r(6) < 0.8 ? 'solid' as const : 'iron' as const, out = r(7) < 0.5 ? 0 : 1;
  // a block of hundreds of metres has long ribbons of glass instead of a thousand windows
  const about = h.outline ? h.outline.reduce((sum, p, i, all) => { const q = all[(i + 1) % all.length]; return sum + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0) : 2 * (h.w + h.d), pitch = 3.3 * clamp(about * h.floors / 1300, 1, 5), broad = pitch > 4.5;
  return {
    wall, low: shop ? 'concrete' : undefined, base: shop ? undefined : ['concrete', 0.7], band: 'white', wide: 0, deep: 0.16, floors: heights(h.floors, shop ? 3.7 : 3, 2.9, 0), belts: r(8) < 0.5 ? 'concrete' : undefined,
    roof: tiled ? { form: 'hip', tile: 'tile', pitch: 0.42, over: 0.4, under: 'white' } : { form: 'flat', tile: 'gravel', pitch: 0, over: 0.8 },
    holes(s, i, l) {
      if (s.face === 'left' || s.face === 'right') return i > 0 && l > 6 ? across(l, Math.max(1, Math.round(l / 6)), (k, u) => r(9 + k) < 0.6 ? { u, half: 0.45, y0: 1.1, y1: 2.1, pane: 'plain' } : null) : [];
      const { n, door } = s.first && !broad ? front : { n: Math.max(1, Math.round(l / pitch)), door: 0 }, half = clamp((l - 0.5) / n / 2 - 0.5, 0.4, broad ? 6 : 1.05);
      if (i === 0) return across(l, n, (k, u) => k === door ? { u, half: 0.7, y0: 0, y1: 2.3, pane: 'shop', colour: 'iron' } : shop ? { u, half: half + 0.25, y0: 0, y1: 2.7, pane: 'shop', colour: 'iron' } : { u, half, y0: 1, y1: 2.15, pane: 'plain' });
      return across(l, n, (k, u) => k % 2 === out && l > 4 && !broad ? { u, half: Math.min(1.2, half + 0.15), y0: 0.05, y1: 2.3, pane: kind === 'loggia' ? 'loggia' : 'plain', colour: kind === 'loggia' ? tone : undefined, balcony: kind === 'loggia' ? undefined : kind } : { u, half, y0: 0.95, y1: 2.2, pane: r(20 + k * 3 + i * 7) < 0.25 ? 'shutter' : 'plain', colour: 'white' });
    },
  };
}
