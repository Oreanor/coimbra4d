import { NEIVA_BAYS, NEIVA_ROOF } from './neiva.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Ground, House, HouseFront, P } from './city.ts';
import { CHIADO_SPAN, CHIADO_STOREYS } from './chiado.ts';
import { PAINTED } from './frontColours.ts';
import type { Hole, Look, Side } from './houses.ts';
import { liftOf, pavingOf } from './paving.ts';

// Fronts that are known, laid over what the rule of a house's time would have given it (houses.ts):
// 1. the main street under the wall, Rua Ferreira Borges and Rua Visconde da Luz: shops all along, with their windows, boards and awnings
//    (photographs of about 1900, 1935 and 1950, sites/coimbra-timeline/images; the street today, looked at in 2026 on panoramas of 2014-2017);
// 2. single houses of Rua Ferreira Borges, bay by bay, off the same pictures. Which house of ours is which on them goes by their order and their
//    breadth. How far back a front reaches is known only by its look: it is taken to be as old as the iron balconies, and its paint as of 1900;
// 3. houses that were looked at in the street in 2026 (sites/coimbra-timeline/data-in/seen-2026.json, `front` of a house): the face taken to be as old as the
//    iron balconies or as the house, tiles as of 1900, paint for today only;
// 4. the few houses whose colour the map gives (frontColours.ts), for today only.
// Everything goes by the place a front stands at, never by a seed: a shop does not move next door when the town is built anew.

const dice = (at: P, n: number) => { let h = Math.imul(Math.round(at[0] * 2) * 7919 ^ Math.round(at[1] * 2) ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pick = (list: readonly string[], t: number) => list[Math.min(list.length - 1, Math.floor(t * list.length))];

/** The street's line since 1858 and 1883 (data/streets.json). */
const STREET: readonly P[] = [[-288.1, -187.2], [-284.4, -37.6], [-281, -31], [-285, 0], [-285.8, 33.5], [-300.8, 155.8], [-306, 200]];
/** The nearest place on the middle of the main street. */
function onLine([x, z]: P): P {
  let best: P = STREET[0], least = Infinity;
  for (let k = 1; k < STREET.length; k++) { const [p, q] = [STREET[k - 1], STREET[k]], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz), 0, 1), at: P = [p[0] + dx * t, p[1] + dz * t], d = Math.hypot(at[0] - x, at[1] - z); if (d < least) { least = d; best = at; } }
  return best;
}
/** Whether a wall looks on the main street: the middle of its foot, which way it looks, how squarely, how far off the street's middle at most. */
function looksOn([ax, az]: P, [nx, nz]: P, square: number, most: number): boolean {
  for (let k = 1; k < STREET.length; k++) {
    const [p, q] = [STREET[k - 1], STREET[k]], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((ax - p[0]) * dx + (az - p[1]) * dz) / (dx * dx + dz * dz), 0, 1), x = p[0] + dx * t - ax, z = p[1] + dz * t - az, d = Math.hypot(x, z);
    if (d < most && d > 0.5 && (nx * x + nz * z) / d > square) return true;
  }
  return false;
}
/** Whether a house stands on the main street with its face to it. */
export const onCalcada = (h: Pick<House, 'at' | 'turn'>): boolean => looksOn(h.at, [Math.sin(h.turn * Math.PI / 180), -Math.cos(h.turn * Math.PI / 180)], 0.6, 9);

type Front = HouseFront & { at: P; to?: number; /** its paint is known from then on only */ paint?: number };
const FRONTS: readonly Front[] = [
  // 1154, palace of Bandeira de Neiva, Rua Fernandes Tomás 76–80, built 1840–1859 (commons, Rua Fernandes Tomás 01 and Rua da Estrela 04, 2025).
  // Its pediment, urns and pilasters are in neiva.ts. White paint in 1873 is taken over from 2025.
  // From 2026 on the same front stands in olimpio-matematica-2026.json: an entry here would shut out the survey of its roof.
  { at: [-256.05, 172.81], from:1860, to:2026, whole:true, paint:1860, profile:{ eaves:NEIVA_ROOF.eaves, ridge:NEIVA_ROOF.ridge }, bays:7, wall:'white', pane:'sash', railFinish:'wine', frontParapet:.62, roof:'eaves', storeyWeights:[4.35,4.2,4.4],
    rows:['-ww-lll-ww-','-ll-lll-ll-'], upperWeights:NEIVA_BAYS, upperTop:2.75, balconyLights:[2,3],
    balconyDetail:{2:{pattern:'scroll'},3:{pattern:'scroll'}},
    ground:'-Gw-wdw-wd-', groundWeights:NEIVA_BAYS, entryHeads:'-aa-aoa-aa-', entryWidths:{2:2.05,6:1.3,10:1.15}, entryHeights:{2:3.05,3:2.7,5:2.7,6:3.1,7:2.7,9:2.7,10:3}, shop:'wine' },
  // 3002 and 3699, either side of the Chiado, off the same pictures of 2025.
  { at: [-284.2, 57], from:2026, to:2027, bays:4, wall:'yellow', bare:true, pane:'casement', railFinish:'ironWhite',
    rows:['wwww','llll','wwww','wwww'], balconyDetail:{3:{corbels:4}}, ground:'dss', groundWeights:[.8,1,1], shop:'wine' },
  { at: [-281.4, 37.2], from:2026, to:2027, bays:3, wall:'limeGrey', bare:true, pane:'casement', railFinish:'wine',
    rows:['sss','j-j','j-j','w-w','sss','---'], ground:'dsds', groundWeights:[.6,1.2,.6,1.2], shop:'wine' },
  // 6841, on the right of A Brasileira (commons-a-brasileira-219234d). Its open eaves are in borgesCorner.ts.
  { at: [-298.96, 104.54], from:2026, to:2027, bays:2, wall:'plaster', pane:'casement', rise:.3, frame:'oxblood',
    rows:['ww','ll','ww','ll'], balconyDetail:{3:{pattern:'rings',corbels:4}}, ground:'ds', groundWeights:[.7,1.6], shop:'oxblood' },
  // 1373, seven bays with two balconies over the middle three (panoramio-1280, 2014, from in front of nº 138 northwards).
  { at: [-292.2, 114.95], from:2026, to:2027, bays:7, wall:'pink', pane:'casement', rise:.28, rowRise:[0,.28,.28,.28,.28], belts:'stone',
    rows:['wwwwwww','wwlllww','wwwwwww','wwlllww','wwwwwww'], storeyWeights:[4,2.5,3.35,3.3,3.3,3.05],
    balconyDetail:{3:{corbels:4},5:{corbels:4}}, ground:'sdssds', groundWeights:[1.3,.7,1.3,1.3,.7,1.3], shop:'timber' },
  // 2442, Edifício Chiado. Its ironwork is in chiado.ts.
  { at: [-282.85, 47.61], from:2026, to:2027, bays:1, wall:'rose', bare:true, rows:['T','T','T','T'],
    curtains:[{span:CHIADO_SPAN as [number,number],panes:3,frame:'wine',recess:.62}], storeyWeights:CHIADO_STOREYS,
    ground:'dsdsd', groundWeights:[.95,2.75,1.25,2.75,.95], shop:'wine', shopfronts:{
      1:{transom:true}, 2:{display:1,transom:true}, 3:{transom:true}, 4:{display:1,transom:true}, 5:{transom:true}} },
  // Ferreira Borges, looking north towards São Tiago. Only the current
  // elevation uses this photograph (dossiers/today/ferreira-borges).
  { at: [-279, -12.4], from: 2026, to: 2027, bays: 1, wall: 'red', bare: true,
    rows: ['T','T','T'], curtains: [{span:[.055,.945], panes:6, frame:'iron', transom:.74, height:[.24,.86]}] },
  { at: [-279.8, -6.5], from: 2026, to: 2027, bays: 2, wall: 'plaster', bare: true, pane: 'casement',
    rows: ['rr','rr','rr','rr'], upperHalf:.86, paneGrid:{2:[3,1],3:[3,1],4:[3,1],5:[3,1]} },
  { at: [-280.4, -2], from: 2026, to: 2027, bays: 2, wall: 'rose', arches:true, ground:'ds',
    groundWeights:[.39,.61], entryHeads:'aa', rows:['ww','ww','ww','ww'], rowRise:[.36,0,0,0], pane:'casement' },
  { at: [-280.4, 1.9], from: 2026, to: 2027, bays: 2, wall: 'white', up:'lw' },
  // 2841, 4663 and 3313: four floors, the gallery above stands back (borgesGalleries.ts). Street view 04.2014.
  { at: [-285.6, 69.1], from:2026, to:2027, bays:5, rows:['wwwww','lll','www'], wall:'green', arches:true, rails:'timber' },
  { at: [-286.8, 76.8], from:2026, to:2027, bays:3, rows:['lll','lll','www'], wall:'concrete' },
  { at: [-289.2, 89.4], from:2026, to:2027, bays:4, rows:['wwww','wwww','wwww'], wall:'wall' },
  // 4689. The joinery survives the change of use. Keep the displays empty.
  { at: [-290.1, 96.7], from:2026, to:2027, bays:3, up:'wlw', wall:'plaster', rise:.3, arches:true,
    shop:'oxblood', panels:true, ground:'sds', entryHeads:'aaa', groundWeights:[1,.94,1],
    entryHeights:{1:3.1,2:3.1,3:3.1}, shopfronts:{
      1:{display:1,transom:true,apron:'oxblood',bottomRail:true},
      2:{leaf:'panelPair',transom:true},
      3:{display:1,transom:true,apron:'oxblood',bottomRail:true}
    } },
  // the east side, from the gate of Almedina southwards
  { at: [-277.1, -23], from: 1905, bays: 5, up: 'wlww', wall: 'plaster', rise: 0.28, pane: 'casement' },
  { at: [-279, -12.4], from: 1955, bays: 1, up: 'r', wall: 'red', bare: true },
  { at: [-279.8, -6.5], from: 1955, bays: 2, up: 'w', wall: 'concrete', pane: 'plain', bare: true },
  { at: [-280.4, -2], bays: 2, up: 'w', wall: 'pink', rise: 0.16, arches: true },
  { at: [-280.4, 1.9], bays: 2, up: 'sw', wall: 'rose' },
  { at: [-281.2, 28.8], bays: 3, up: 'sw', wall: 'yellow', arches: true },
  { at: [-281.4, 37.2], from: 1955, bays: 3, up: 's', wall: 'plaster', pane: 'plain', bare: true },
  { at: [-284.2, 57], bays: 3, up: 'lw', wall: 'plaster' },
  { at: [-284.9, 62.5], bays: 2, up: 'lw', wall: 'azulejo' },
  { at: [-285.6, 69.1], bays: 4, up: 'sw', wall: 'green', arches: true, rails: 'timber' },
  { at: [-286.8, 76.8], bays: 2, up: 'llw', wall: 'concrete' },
  { at: [-287.9, 82.1], bays: 2, up: 'lw', wall: 'azulejo' },
  { at: [-289.2, 89.4], bays: 4, up: 'w', wall: 'wall' },
  { at: [-290.1, 96.7], bays: 3, up: 'wlw', wall: 'plaster', rise: 0.3, arches: true, shop: 'oxblood', panels: true }, // Pharmacia Nazareth
  { at: [-290.6, 101.3], bays: 2, up: 'wlw', wall: 'white', rise: 0.25 },
  { at: [-293.6, 125.4], bays: 3, up: 'w', wall: 'plaster', pane: 'casement' },
  { at: [-294.7, 134.5], bays: 4, up: 'ssw', wall: 'white', pane: 'casement' },
  { at: [-297.2, 154.6], bays: 3, up: 'llw', wall: 'white', pane: 'casement', shop: 'timber' },
  { at: [-297.4, 159.8], bays: 2, up: 'llw', wall: 'plaster', pane: 'casement', shop: 'timber' },
  { at: [-297.9, 164.8], bays: 2, up: 'lw', wall: 'wall', pane: 'casement' },
  // the west side
  { at: [-289.6, 20.9], bays: 2, up: 'slwl', wall: 'rose', rise: 0.14 },
  { at: [-290.3, 31.4], bays: 3, up: 'wsl', wall: 'pink', rise: 0.2 },
  { at: [-294, 38.3], bays: 4, up: 'pw', wall: 'blue' },
  // №7090, blue tiles and three stone arches, and №7160 beside it, rose over one broad shop: street view of April 2014, from 40.2084994,-8.4291172
  { at: [-293.1, 62.7], from: 2026, to: 2027, bays: 2, wall: 'azulejo', pane: 'casement', ground: 'ddd', entryHeads: 'aaa', shop: 'doorGreen', rows: ['ll', 'ii', 'ii', 'll'], rowRise: [0, 0.35, 0, 0], balconyDetail: { 2: { pattern: 'scroll', corbels: 4 } } },
  { at: [-293.8, 67], from: 2026, to: 2027, bays: 2, wall: 'rose', pane: 'casement', ground: 's', shop: 'iron', rows: ['ll', 'ii', 'ww', 'ww'], rowRise: [0, 0.2, 0, 0], railFinish: 'ironWhite', balconyDetail: { 2: { pattern: 'ringBand' } } },
  { at: [-293.1, 62.7], bays: 2, up: 'lw', wall: 'azulejo', pane: 'casement' },
  { at: [-293.8, 67], bays: 2, up: 'lw', wall: 'rose', pane: 'casement' },
  { at: [-294.4, 71.6], bays: 2, up: 'w', wall: 'plaster' },
  { at: [-295.6, 77.3], bays: 3, up: 'lw', wall: 'concrete', shop: 'iron' },
  { at: [-297.2, 89.6], bays: 2, up: 'wlw', wall: 'oxblood', shop: 'timber' },
  { at: [-297.6, 94.4], bays: 2, up: 'wlw', wall: 'white' },
  { at: [-298.6, 100.3], bays: 1, up: 'lw', wall: 'white', shop: 'timber' },
];
/**
 * The houses between the market square and the main street have two faces: they are entered from the square, and with the other they stand on the
 * street, a storey or so higher. These are the second ones, by the same place of the house as in data (the middle of its front on the square).
 * Seen on panoramas of 2014, each bound of a plot within half a metre of ours; that the older of them were there before 1900 is only likely.
 */
const BACKS: readonly Front[] = [
  { at: [-306.4, -14.3], from: 1955, bays: 5, up: 'r', wall: 'concrete', bare: true },
  { at: [-303.9, -4.8], bays: 4, up: 'lw', wall: 'plaster', arches: true },
  { at: [-302.9, 2.8], bays: 5, up: 'lww', wall: 'wall', rise: 0.16, pane: 'casement' },
  { at: [-302.9, 9.2], bays: 3, up: 'lw', wall: 'white', rise: 0.26 },
  { at: [-303.1, 15.1], bays: 4, up: 'wlw', wall: 'white', rise: 0.14 },
  { at: [-303.6, 25.5], bays: 3, up: 'wlww', wall: 'blue', rise: 0.2, hoods: [2, 3] },
  { at: [-274.9, 18], from: 1955, bays: 6, up: 'w', wall: 'concrete', pane: 'plain', bare: true }, // (this one is entered from the lane under the gate)
];
const isAt = (a: P, b: P, by: number) => Math.abs(a[0] - b[0]) < by && Math.abs(a[1] - b[1]) < by && Math.hypot(a[0] - b[0], a[1] - b[1]) < by;
/** From when on the front of a year is one we know: the rest of the time it is one of the rule. */
const SINCE = 1860;
const seenOf = (h: Pick<House, 'at' | 'front'>, year: number): Front | undefined => h.front && year >= (h.front.from ?? SINCE) ? { at: h.at, ...h.front, paint: h.front.whole || h.front.wall === 'azulejo' ? 1900 : 2000 } : undefined;
export const frontOf = (h: Pick<House, 'at' | 'front'>, year: number): Front | undefined => year < SINCE ? undefined : (year === 1934 || year === 1960) && h.front?.from === year && h.front.whole ? seenOf(h, year) : FRONTS.find((f) => isAt(f.at, h.at, 1.6) && year >= (f.from ?? SINCE) && year < (f.to ?? Infinity)) ?? seenOf(h, year);

const backOf = (h: Pick<House, 'at'>, year: number): Front | undefined => year < SINCE ? undefined : BACKS.find((f) => isAt(f.at, h.at, 1.6) && year >= (f.from ?? SINCE) && year < (f.to ?? Infinity));

const LEAVES = { old: ['door', 'doorGreen', 'timber', 'door', 'oxblood'], mid: ['oxblood', 'timber', 'doorGreen', 'door', 'iron', 'timber'], now: ['iron', 'timber', 'iron', 'white', 'oxblood', 'iron'] };
const BOARDS = { old: ['timber', 'dark', 'doorGreen'], mid: ['dark', 'oxblood', 'doorGreen', 'white', 'dark', 'timberDark'], now: ['white', 'dark', 'red', 'concrete', 'white', 'iron'] };

const ageOf = (year: number) => year < 1890 ? 'old' : year <= 1960 ? 'mid' : 'now';
/** The walkable part of one glazed opening may be offset from its centre. */
export function leafCentre(o: Hole) {
  const limits=o.shopfront?.doorSpan;
  return o.u+(limits ? (limits[0]+limits[1]-1)*o.half : 0);
}

/** A surveyed ground floor, with empty intervals kept in the rhythm. The same
 * centres set the height of the doorway in plots.mjs and its position here. */
export function entryAt(front: HouseFront | undefined, year: number, length: number, jamb=0) {
  if (!front || year < (front.from ?? SINCE)) return;
  if (!front.ground && front.partialGround) {
    const {span:[a,b],ground}=front.partialGround;
    const bay=groundRow({...front,ground},(b-a)*length,jamb).find(o=>o.pane==='door');
    if (bay && a>=0 && a<b && b<=1) return (a+b-1)*length/2+leafCentre(bay);
  }
  if (!front.ground) return;
  const k = front.ground.search(/[dg]/);
  if (k < 0) return;
  if (front.from===2026 && (front.groundWeights || front.shopfronts)) {
    // Match the pedestrian entrance even if a vehicle gate precedes it.
    const bay=groundRow(front,length,jamb).find(o=>o.pedestrian);
    if (bay) return leafCentre(bay);
  }
  return ((k + 0.5) / front.ground.length - 0.5) * (length - 0.4);
}

function groundRow(f: HouseFront, length: number, wide: number): Hole[] {
  const row = f.ground!, weights = f.groundWeights;
  const weighted = weights?.length === row.length && weights.every(w => w > 0 && Number.isFinite(w));
  const unit = (length - 0.4) / (weighted ? weights.reduce((sum,w) => sum + w, 0) : row.length);
  let left = -(length - 0.4) / 2;
  const holes: Hole[] = [];
  for (const [k, item] of [...row].entries()) {
    const step = weighted ? unit * weights[k] : unit;
    const u = weighted ? left + step / 2 : (k + 0.5 - row.length / 2) * step;
    left += step;
    if (item === '-') continue;
    if (item === 'X' || item === 'y') {
      const half = Math.min(f.entryHalf ?? 1.3, 1.3, step / 2 - wide - .05);
      const rise = f.entryHeads?.[k] === 'o' ? Math.min(half,1.1) : f.entryHeads?.[k] === 'a' ? Math.min(.32, half * .42) : 0;
      if (half >= .23) holes.push({ u, half, pane: 'shutter', colour: f.infill ?? 'brick', blind: true, y0: item === 'y' ? .85 : .05, y1: (f.entryHeights?.[k+1] ?? 2.26) - rise, rise });
      continue;
    }
    if (item === 'x') {
      const half = Math.min(1.05, step / 2 - wide - .08);
      if (half >= .35) holes.push({ u, half, pane: 'shutter', colour: 'brick', y0: .94, y1: 1.28, rise: Math.min(.72,half) });
      continue;
    }
    if (item === 'v' || item === 'h' || item === 'V') {
      const half = Math.min(0.65, step / 2 - wide - 0.08);
      if (half >= 0.2) holes.push({ u, half, pane: item === 'h' ? 'plain' : 'lattice', y0: item === 'V' ? 2.45 : 1.26, y1: item === 'V' ? 3.52 : 1.84, colour: f.shop ?? 'iron' });
      continue;
    }
    if (item === 'A' || item === 'P') {
      const half = Math.min((f.entryWidths?.[k+1] ?? Infinity)/2, step / 2 - wide - .07, f.entryHalf ?? 2.45);
      const rise = f.entryHeads?.[k] === 'o' ? half : f.entryHeads?.[k] === 'a' ? Math.min(.72,half*.38) : 0;
      if (half >= .5) holes.push({ u, half, rise, y0:0, y1:(f.entryHeights?.[k+1] ?? (item === 'P' ? 2.72 : 5.12)) - rise,
        pane:item === 'P' ? 'dark' : 'door', colour:f.entryColours?.[k+1] ?? f.shop ?? 'iron',
        ...(item === 'P' ? { recess:2.4 } : { transom:true }) });
      continue;
    }
    const fanlight = item === 'd' && (f.entryHeads?.[k] === 'f' || f.entryHeads?.[k] === 'F');
    const clipped = item === 'd' && f.entryHeads?.[k] === 'c';
    const shopfront = f.shopfronts?.[k+1];
    const double = item==='d' && !shopfront?.leaf && (f.pairedDoors?.includes(k+1) || shopfront?.sidelight || shopfront?.transom);
    const spec=f.bayDetails?.[1]?.[k+1];
    const half = Math.min((f.entryWidths?.[k+1] ?? Infinity)/2, item==='w' ? f.windowHalf ?? Infinity : Infinity, f.entryHalf ?? Infinity, step / 2 - wide - 0.05, spec?.width!=null ? spec.width/2 : shopfront?.doorSpan && f.entryWidths?.[k+1] ? Infinity : shopfront?.leaf || shopfront?.openBay || shopfront?.latticeLight ? 2.4 : fanlight || clipped ? .78 : double ? 1.15 : (item === 'w' && !f.highEntry) || item === 'd' ? 0.56 : item === 'g' ? 1.65 : item === 'G' ? Infinity : 2.4);
    if (half < 0.23) continue;
    const pane = item === 's' ? 'shop' : item === 'p' ? 'plain' : item === 'w' || item === 'i' ? f.pane ?? 'sash' : 'door';
    const high = f.highEntry;
    const head = f.entryHeads?.[k];
    const rise = head === 'o' ? Math.min(1.1, half) : (head ? head === 'a' : f.arches) ? Math.min(f.paired && f.rise != null ? f.rise : high ? 1.15 : 0.32, half * 0.42) : 0;
    const depth = f.shopRecess?.[k];
    holes.push({ u, half, pane, rise, ...((pane==='shop' || (pane==='door' && shopfront)) && depth && depth > 0 ? { recess: Math.min(depth,2.4) } : {}),
      ...(f.from===2026 && (pane==='door' || pane==='shop') ? {surveyedEntry:true, pedestrian:item==='d' || item==='g'} : {}),
      ...(spec ? {bayDetail:spec,grid:spec.grid} : {}),
      ...(shopfront ? {shopfront, ...(shopfront.leaf && shopfront.leaf!=='panelPair' ? {glazed:true} : {})} : {}),
      ...(spec?.frame ? {frame:spec.frame} : {}), ...(spec?.porch ? {recess:1.25} : {}),
      y0: spec?.porch ? 0 : item === 'i' ? .48 : item === 'p' ? 0.65 : item === 'w' ? f.groundSill ?? 0.85 : 0, y1: (f.entryHeights?.[k+1] ?? (high ? item === 'w' ? 4.3 : 5.2 : fanlight || clipped ? 2.73 : pane === 'shop' ? 2.65 : 2.35)) - rise,
      ...(f.awnings?.[k+1] ? {awning:f.awnings[k+1]} : {}),
      ...(f.shopGrilles?.[k+1] ? {grille:f.shopGrilles[k+1]} : {}),
      ...(item === 'G' && f.foldedGates?.includes(k+1) ? {folded:true} : {}),
      ...(clipped ? { glazed:true, clipped:true } : fanlight ? { fanlight: true, hood: head === 'f' } : double || item === 'd' && f.glazedDoors?.includes(k+1) ? { glazed: true } : pane==='door' && f.wroughtLights?.includes(k+1) ? { fanlight: true } : {}),
      ...(pane==='door' && f.entryLeaves?.[k+1] ? { leaves: f.entryLeaves[k+1] } : {}),
      colour: f.entryColours?.[k+1] ?? f.shop ?? (pane === 'shop' ? 'iron' : 'door'), sill: item === 'w' || item === 'i', ...(item === 'i' && !spec?.porch ? { guard:true } : {}), blind: item === 'g' || item === 'G' });
  }
  const lift=f.sillLift;
  return dividedLights(lift ? holes.map(o=>o.sill ? {...o,y0:o.y0+lift,y1:o.y1+lift} : o) : holes,wide);
}

// One axis in the survey, three real openings in the masonry. Give the
// rectangular lights the same spring line as the centre arch.
function dividedLights(row:Hole[],wide:number):Hole[] {
  if (!row.some(o=>o.bayDetail?.serliana)) return row;
  return row.flatMap(o=>{
    if (!o.bayDetail?.serliana || o.half<1.12) return [o];
    const half=o.half*.44, outer=(o.half-half-2*wide-.045)/2;
    if (outer<.17) return [o];
    const y1=o.y1+(o.rise ?? 0)-half;
    const side=(sign:number)=>({...o,u:o.u+sign*(o.half-outer),half:outer,y1,rise:0});
    return [side(-1),{...o,half,y1,rise:half},side(1)];
  });
}

/** The same pier width and head on either side of the covered walkway.
 * A passage only cuts an exposed corner. It never crosses a party wall. */
function passageOf(h: House, f: HouseFront, wide: number) {
  const shape=f.cornerPassage, ring=h.outline;
  if (!shape || !ring || !f.ground || ring.length<3) return;
  const left=shape.end==='left', edge=left ? ring.length-1 : 1;
  if (f.ground.at(left?0:-1)!=='P' || !h.open?.includes(edge)) return;
  const length=(i:number,j:number)=>Math.hypot(ring[i][0]-ring[j][0],ring[i][1]-ring[j][1]);
  const l=length(0,1), side=length(edge,(edge+1)%ring.length);
  const bay=groundRow(f,l,wide).at(left?0:-1);
  if (!bay || bay.pane!=='dark' || bay.rise) return;
  const pier=l/2+(left ? bay.u : -bay.u)-bay.half;
  const depth=Math.min(shape.depth,side-.25);
  if (pier<.16 || depth<pier+.7) return;
  return {edge,left,pier,depth,width:pier+2*bay.half,head:bay.y1,steps:shape.steps??0};
}

/** The openings of a face on the main street: those of a front we know over its ground floor, and its shops. `at`: where the face stands. */
function facing(at0: P, year: number, known: Front | undefined, wide: number, door: number) {
  const age = ageOf(year), r = (n: number) => dice(at0, n);
  const upper = (s: Side, i: number, l: number, bays = known?.bays): Hole[] => {
    const f = known!, all = f.up || 'w', code = all[Math.min(i - 1, all.length - 1)];
    const row = s.first ? f.rows?.[i - 1] : undefined;
    if (row !== undefined || (code === 'r' && f.bare && f.from === 2026)) {
      const count = row?.length ?? bays ?? 1, unit = (l - 0.4) / count;
      const weights = f.upperWeights?.length === count && f.upperWeights.every(w=>w>0 && Number.isFinite(w)) ? f.upperWeights : undefined;
      const scale = weights ? (l-.4) / weights.reduce((sum,w)=>sum+w,0) : unit;
      const centres = [-(l-.4)/2];
      if (weights) for (const w of weights) centres.push(centres[centres.length-1] + w*scale);
      const holes: Hole[] = [];
      for (let k = 0; k < count; k++) {
        const opening = row?.[k];
        const step = weights ? scale*weights[k] : unit;
        const u = weights ? centres[k]+step/2 : (k + .5 - count / 2) * step;
        const curtain = opening === 'T' && (f.ribbonRows?.[i] ?? f.curtains)?.[k];
        if (curtain) {
          const [a,b] = curtain.span, half = (b-a)*l/2;
          if (a>=0 && b<=1 && half>.2) holes.push({ u:(a+b-1)*l/2, half, pane:'bare', y0:.05, y1:2.7,
            curtain, own:true, recess:curtain.recess ?? (curtain.post == null ? .02 : .26) });
          continue;
        }
        if (opening === 'v') {
          const half = Math.min(.38, step/2-wide-.08);
          if (half >= .2) holes.push({u,half,pane:'lattice',y0:1.2,y1:1.68,colour:f.frame ?? 'iron'});
          continue;
        }
        if (opening === 'S' || opening === 'h') {
          const half = Math.min(step/2-wide-.08,opening === 'h' ? 1.6 : 1.2);
          if (half>.2) holes.push({u,half,pane:opening === 'h' ? 'bare' : 'casement',
            y0:opening === 'h' ? 1.5 : .16, y1:opening === 'h' ? 2.05 : 3.2});
          continue;
        }
        if (opening === '-') continue;
        if (opening === 'u') {
          // Keep the slab and the pier between two unfinished bays. No window trim.
          const half = step / 2 - (f.retained ? wide + .10 : .13);
          if (half >= 0.35) holes.push({ u, half, pane: 'dark',
            y0: 0.04, y1: 2.85, ...(f.retained ? {} : { own: true, recess: Math.min(1.25, step * 0.6) }) });
          continue;
        }
        if (row && (opening === 'q' || opening === 'Q')) {
          const first = k;
          while (opening === 'q' && row[k + 1] === 'q') k++;
          const width = weights ? centres[k+1]-centres[first] : (k+1-first)*step;
          const half = width/2 - wide - .1;
          if (half >= 0.5) holes.push({ u: weights ? centres[first]+width/2 : (first + k + 1 - count) * step / 2, half, pane: 'loggia', y0: 0.04, y1: 2.85, colour: f.wall });
          continue;
        }
        const behind = opening === 'L', shared = opening === 'l', covered = opening === 'c', bow = opening === 'b', juliet = opening === 'j';
        const balcony = opening === 's' || juliet || bow || shared || covered, arch = opening === 'a', short = opening === 'n';
        const apron = opening === 'w' || opening === 'r' ? f.spandrels?.[opening] : undefined;
        const spec=f.bayDetails?.[i+1]?.[k+1];
        const half = Math.min(spec?.width!=null ? spec.width/2 : f.upperHalf ?? Infinity, step / 2 - wide - 0.035, spec?.width!=null ? Infinity : bow && f.from===2026 && f.bowHalf ? Math.min(f.bowHalf,1.46) : arch || opening === 'r' ? 1.46 : short ? 0.54 : apron ? 0.96 : row ? f.tall ? 0.84 : 0.56 : 1.1);
        if (half < 0.21) continue;
        const rise = arch ? Math.min(half,1.3) : f.headRise?.[i+1]?.[k+1] ?? f.rowRise?.[i-1] ?? f.rise ?? 0;
        const infilled = opening === 'X' || opening === 'Y';
        let rail: Hole['rail'];
        // (the first door of the run carries the whole balcony, past the windows that stand behind it)
        if (row && shared && !/[l]L*$/.test(row.slice(0, k))) {
          let first = k, last = k;
          while (row[first - 1] === 'L') first--;
          while (/[lL]/.test(row[last + 1] ?? '')) last++;
          rail = weights ? [centres[first]+.08,centres[last+1]-.08] : [(first - count/2) * step + 0.08, (last + 1 - count/2) * step - 0.08];
        } else if (juliet && step < 2 * (half + wide) + 0.36) rail = [u - half, u + half]; // doors closer than their rails: each keeps to its own frame
        holes.push({ u, half, rise,
          y0: balcony || opening === 'Y' ? 0.05 : arch ? 0.34 : opening === 'r' ? 1.12 : 0.85,
          y1: (short ? 1.94 : f.upperTop ?? (f.tall && i === 1 ? 3.18 : 2.3)) - rise,
          pane: balcony || behind ? 'casement' : opening === 't' || infilled ? 'shutter' : f.pane ?? 'sash',
          ...(spec?.grid ? {grid:spec.grid} : f.paneGrid?.[i+1] ? {grid:f.paneGrid[i+1]} : {}),
          ...(spec ? {bayDetail:spec} : {}),
          ...(spec?.frame ? {frame:spec.frame} : {}),
          ...(spec?.recess && spec.recess>0 ? {recess:Math.min(1.3,spec.recess)} : {}),
          ...(((balcony && f.balconyLights?.includes(i+1)) || f.transomRows?.includes(i+1)) ? {balconyLight:true} : {}),
          ...(infilled ? { colour: f.infill ?? 'brick', blind: true } : {}),
          ...(opening === 't' ? { colour: f.frame ?? 'timber' } : {}),
          ...(covered ? { canopy: Math.min(1.7, step/2 - 0.08) } : {}),
          ...(f.bayParapets && opening === 'r' && i === 1 ? { recess: .84 } : {}),
          balcony: spec?.insetRail ? undefined : bow ? 'bow' : (covered || opening === 's' || juliet || rail) ? f.balconyDetail?.[i+1]?.pattern==='boards' ? 'timber' : f.rails ?? 'iron' : undefined, rail,
          ...(juliet ? { flush: true } : {}),
          ...(balcony && f.crossedRails?.includes(i) ? {crossed:true} : {}),
          ...(opening==='s' && f.bracketRails?.includes(i+1) ? {bracketed:true} : {}),
          ...((rail || opening==='s' || juliet || bow && f.balconyDetail?.[i+1]?.pattern==='boards') && f.balconyDetail?.[i+1] ? {ironwork:f.balconyDetail[i+1]} : {}),
          ...(f.wallUnit && f.wallUnit[0]===i+1 && f.wallUnit[1]===k+1 ? {unit:f.wallUnit[2]} : {}),
          sill: !!row && !balcony, guard: opening === 'i', hood: f.hoods?.includes(i), apron });
      }
      return dividedLights(holes,wide);
    }
    if (code === 'r') return l > 2 ? [{ u: 0, half: l / 2 - 0.45, y0: 0.9, y1: 2.3, pane: 'plain' }] : [];
    const n = clamp(bays ?? 1, 1, Math.max(1, Math.floor((l - 0.4) / (0.8 + 2 * wide)))), step = (l - 0.5) / n, half = clamp(step / 2 - wide - 0.1, 0.33, f.highEntry && f.tall ? 1.08 : f.bare ? 0.8 : 0.56), rise = f.rise ?? 0, mid = (n - 1) >> 1;
    return Array.from({ length: n }, (_, k): Hole => {
      const u = ((k + 0.5) / n - 0.5) * (l - 0.5), out = code === 'l' || code === 's' || (code === 'p' && (k === mid || k === mid + 1)) || (code === 'm' && k === mid) || (code === 'e' && k === 0), rail: Hole['rail'] = code === 'l' ? (k ? undefined : [-l / 2 + 0.25, l / 2 - 0.25]) : code === 'p' ? (k === mid ? [u - half - 0.35, u + step + half + 0.35] : undefined) : undefined;
      return { u, half, y0: out ? 0.05 : 0.85, y1: (f.tall && i === 1 ? 2.85 : 2.3) - rise, rise, pane: out ? 'casement' : f.pane ?? 'sash', balcony: out && (code === 's' || code === 'm' || code === 'e' || rail) ? f.rails ?? 'iron' : undefined, rail, sill: !out, hood: f.hoods?.includes(i), apron: f.panels && (i === 1 || f.piers) ? 'white' : undefined };
    });
  };
  /** The ground floor: the door of the house, and shop beside shop from it to both ends. */
  const shops = (l: number): Hole[] => {
    const leaf = known?.shop ?? pick(LEAVES[age], r(3)), board = r(4) < { old: 0.3, mid: 0.8, now: 0.85 }[age] ? pick(BOARDS[age], r(5)) : undefined, cloth = r(6) < { old: 0.15, mid: 0.6, now: 0.3 }[age] ? pick(age === 'now' ? ['white', 'white', 'blue', 'red'] : ['white', 'white', 'white', 'plaster', 'red'], r(7)) : undefined;
    const high = age === 'now' ? 2.8 : 2.65, rise = known?.arches ? 0.3 : 0, edge = l / 2 - 0.55 - wide - 0.06, out: Hole[] = [];
    // (in a narrow front the door goes to one side, so that there is room for a shop on the other)
    const at = l < 5.6 ? (door < 0 || (door === 0 && r(9) < 0.5) ? -edge : edge) : clamp(door, -edge, edge);
    const run = (a: number, b: number, count?:number) => {
      const w = b - a; if (w < 1 + 2 * wide) return;
      const n = count && Number.isInteger(count) && count>0 ? count : Math.max(1, Math.round(w / (rise ? 1.9 : 3))), half = w / n / 2 - wide - 0.05; if (half < 0.35) return;
      for (let k = 0; k < n; k++) out.push({ u: a + (k + 0.5) * w / n, half, ...(count ? {surveyedEntry:true} : {}), y0: 0, y1: high - rise, rise, pane: age === 'old' && r(10 + k) < 0.45 ? 'door' : 'shop', colour: leaf, awning: cloth, board: board && !k ? [board, a + 0.05, b - 0.05] : undefined });
    };
    // A row of stalls can obscure all but one shop. Keep the known
    // opening sequence together. Do not invent a second central doorway.
    if (known?.partialGround && !known.ground) {
      const {span:[a,b],ground}=known.partialGround;
      const left=(a-.5)*l, right=(b-.5)*l;
      if (a>=0 && a<b && b<=1 && right-left>1) {
        const observed=groundRow({...known,ground},right-left,wide);
        // A photograph may reveal the number of openings beyond the
        // surveyed span while their sills and uses remain hidden.
        run(-l/2+.12,left,known.partialGround.leftCount);
        for (const o of observed) out.push({...o,u:o.u+(left+right)/2});
        run(right,l/2-.12,known.partialGround.rightCount);
        return out.map(o=>({...o,awning:undefined,board:undefined}));
      }
    }
    run(-l / 2 + 0.12, at - 0.5 - wide - 0.04); out.push({ u: at, half: 0.5, y0: 0, y1: high - rise, rise, pane: 'door', colour: age === 'now' ? 'door' : leaf }); run(at + 0.5 + wide + 0.04, l / 2 - 0.12);
    return out;
  };
  return { upper, shops };
}

/** The paints of a wall's foot that the rules of a style give by lot. */
const GUESSED_PAINT: readonly string[] = ['red', 'ochre', 'blue'];

/** A look with what is known of its front laid over it; `door`: where along the front the house is entered, m from the middle. */
export function dressed(look: Look, h: House, year: number, door: number): Look {
  if (year < SINCE) return look;
  const known = frontOf(h, year), street = onCalcada(h), map = year >= 2000 && !known ? PAINTED.find((p) => isAt([p[0], p[1]], h.at, 0.8)) : undefined;
  if (map) look = { ...look, wall: map[2] };
  if (!known && !street) return look;
  const age = ageOf(year), r = (n: number) => dice(h.at, n), first = street ? Math.max(look.floors[0], 3.95) : look.floors[0], wide = known?.bare ? 0.06 : look.wide || (street && age !== 'now' ? 0.12 : 0.06), { upper, shops } = facing(h.at, year, known, wide, door);
  const surveyed = known?.from === 2026 || !!known?.whole;
  const roof = known?.roof;
  // An older facade survey can have a present-day roof. Match the top storey
  // to its eave only in the year in which roofParts builds those volumes.
  const profile = surveyed || (year === 2026 && known?.profile?.parts) ? known?.profile : undefined;
  const gallery = !surveyed ? 0 : known?.eavesGallery ? 2.26 : (known?.atticBays || known?.archedAttic) ? 1.55 : known?.oculusBelowGable ? 2.85 : 0;
  const heights = look.floors.map((height, i) => !i ? Math.max(first, known?.highEntry ? 5.95 : /[Ff]/.test(known?.entryHeads ?? '') ? 3.52 : known?.ground?.includes('s') ? 3.25 : 2.8)
    : known?.doubleBase && i === 1 ? 2.45 : known?.tall && i === 1 ? 4.1 : known?.setback && i === h.floors - 1 ? 2.65 : height);
  if (profile) {
    // Measured eaves take precedence over a guess about domestic floor spacing.
    // Leave a clear lintel on each floor, even beneath a low tiled roof.
    // Narrow town houses sometimes have less than 2.45 m between floors.
    // fit() also caps each opening at the actual lintel clearance.
    const ledge = known?.setback && (known.setbackLevels ?? 1) === 1 && heights.length > 1 ? profile.ledge : undefined;
    const upper = ledge && profile.eaves-ledge.level >= 2.3 ? profile.eaves-ledge.level : 0;
    if (upper) heights.pop();
    const available = profile.eaves - upper - h.floor - gallery - (known?.mansard?.skirt ?? 0);
    const min = known?.lowStoreys ? Math.min(2.45, available / heights.length) : clamp(available / heights.length, 2.3, 2.45);
    const free = Math.max(0, available - min * heights.length);
    const extra = heights.map(v => Math.max(0.1, v - min)), sum = extra.reduce((a,b) => a+b, 0);
    for (const [i,v] of extra.entries()) heights[i] = min + free * v / sum;
    const shares = known?.storeyWeights;
    if (!upper && shares?.length === heights.length && shares.every(v=>Number.isFinite(v) && v>0)) {
      const factor = available / shares.reduce((sum,v)=>sum+v,0);
      // (written down as 2.3 m or more a storey may come out a little lower when the ground is fitted anew: up to 7 % is still the measured house)
      if (known?.lowStoreys || shares.every(w=>factor*w>=2.2 || w>=2.3 && factor>=.93)) for (const [i,w] of shares.entries()) heights[i]=w*factor;
    }
    if (upper) heights.push(upper);
    heights[heights.length-1] += gallery;
  } else if (surveyed && (known?.atticBays || known?.archedAttic || known?.oculusBelowGable) && heights.length) heights[heights.length-1] += gallery;
  const painted = known?.wall && year >= (known.paint ?? 1900);
  return {
    ...look, wide, floors: surveyed || profile ? heights : [first, ...look.floors.slice(1)],
    ...(known ? { jetty: 0, posts: undefined, wall: painted ? known.wall : look.wall, dormer: known.dormer ?? look.dormer } : {}),
    // A photograph that gave the wall would have shown a painted foot: beside it the colour is not guessed.
    ...(painted && look.base && GUESSED_PAINT.includes(look.base[0]) ? { base: ['stoneOld', look.base[1]] as const } : {}), ...(street ? { base: ['stoneOld', 0.5] as const, low: known?.arches || age === 'old' ? look.low : r(8) < (age === 'now' ? 0.5 : 0.35) ? 'stone' : look.low } : {}),
    ...(surveyed ? {
      // Use the same finer arch for the reveal, frame, glazing and mullions of an observed opening.
      archSegments: known.arches || known.entryHeads || known.rise || known.rowRise?.some(Boolean) || known.rows?.some(r=>r.includes('a')) || Object.values(known.sides ?? {}).some(s=>s.arches || s.entryHeads || s.rows.some(r=>r.includes('a'))) ? 12 : undefined,
      lowStoreys: known.lowStoreys, doubleBase: known.doubleBase, roofBalustrade: known.roofBalustrade, sideBase: known.sides, eavesDrop: known.eavesDrop, simpleSash: known.simpleSash,
      balconyBase: known.balconyBase, balconyApron: known.balconyApron, raisedCoping: known.raisedCoping, scrolls: known.scrolls, topProjection: known.topProjection, wallSection: known.wallSection,
      observedGable: roof === 'gable' || roof === 'shed' || !!known.shapedEnd || known.sideGable, stairScreen: known.stairScreen,
      gableTrim: known.gableTrim, bracketCourses: known.bracketCourses,
      stairGlazing: known.stairGlazing, tileMedallions: known.tileMedallions,
      lampNiche: known.lampNiche, shopCanopies: known.shopCanopies,
      railFinish: known.railFinish, mansard: known.mansard, cornerBalconies: known.cornerBalconies,
      gableLights:known.gableLights, passage:passageOf(h,known,wide),
      tileRows:known.tileRows, roofLights:known.roofLights, roofStack:known.roofStack, downpipes:known.downpipes, friezePanels:known.friezePanels,
      wrapRails: known.wrapRails, bracedEaves: known.bracedEaves,
      shapedEnd: known.shapedEnd, plainHead: known.plainHead, tileLip: known.tileLip, partialWindows: known.partialWindows, eavesGallery: known.eavesGallery, galleryWindows:known.galleryWindows,
      balconyPlants: known.balconyPlants, ...(known.plinth ? { base: [known.plinth, known.plinthHeight ?? .48] as const } : {}),
      entryLights: known.entryLights, roundLights: known.roundLights, boxDormers: known.boxDormers, dormerSpan: known.dormerSpan, dormerFinish: known.dormerFinish,
      band: known.band ?? (known.bare ? 'limeAsh' : 'stone'), frame: known.frame ?? 'white', casing: known.casing,
      cornice: known.bare ? undefined : 'stone', low: known.low, topWall: known.topWall, corners: known.corners, belts: known.belts,
      archedAttic:known.archedAttic, ceramicCrest:known.ceramicCrest, parapetTeeth:known.parapetTeeth,
      raisedBase: known.from===2026 ? known.raisedBase : undefined, atticBays: known.atticBays, oculusBelowGable: known.oculusBelowGable, parapet: known.frontParapet ? 'front' : false,
      grand: false, dormer: known.dormer ?? false, chimneys: 0, seam: undefined,
      flush: known.flush, piers: known.piers, terrace: known.terrace, setback: known.setback, end: known.end,
      colonnade:known.colonnade, parapetHeight:typeof known.frontParapet==='number' ? known.frontParapet : known.parapetHeight,
      leafFinish:known.leafFinish, parapetPanels:known.parapetPanels, blockedCorners:known.blockedCorners,
      screenOnly:typeof known.frontParapet==='number', pediment:known.pediment, roofRail:known.roofRail, glassBay:known.glassBay,
      loggiaRails:known.loggiaRails, roofWell:known.roofWell,
      loggiaFinish:known.loggiaFinish, facingPanels:known.facingPanels,
      slotted: known.rows?.some(r => /[qQ]/.test(r)), oculi: known.oculi, stairOculi: known.stairOculi, balustrade: known.balustrade, retained: known.retained,
      roof: roof === 'flat' ? { form: roof, pitch: 0, over: known.terrace ? 0 : 0.4, tile: 'gravel' }
        : roof ? { form: roof, pitch: known.shallowRoof ? 0.18 : 0.42, over: 0.34, tile: known.roofFinish ?? 'tile', under: known.soffit ?? 'white',
          hipEdges:known.roofLights ? Object.keys(known.roofLights).map(Number) : undefined, rise: profile && !known.mansard ? Math.max(0, profile.ridge-profile.eaves) : undefined }
        // A wall-only observation must not let an automatic pitch replace
        // the existing measured ridge when no new roof form was specified.
        : profile && !known.mansard && look.roof.form!=='flat'
          ? { ...look.roof, rise:Math.max(0,profile.ridge-profile.eaves) } : look.roof,
    } : {}),
    holes(s, i, l) {
      const observed = !s.first && s.edge !== undefined ? known?.sides?.[s.edge] : undefined;
      if (known && observed) {
        const side = { ...known, bayDetails:undefined, tileRows:undefined, transomRows: undefined, headRise: undefined, bracketRails: undefined, balconyLights: undefined, wallUnit: undefined, shopfronts: undefined, paneGrid: undefined, partialGround: undefined, shopGrilles: undefined, raisedBase: undefined, groundWeights: undefined, upperWeights: undefined, upperTop: undefined, windowHalf: undefined, curtains: undefined, ribbonRows: undefined, entryWidths: undefined, entryHeights: undefined, foldedGates: undefined, awnings: undefined, shopRecess: undefined, entryHeads: undefined, entryColours: undefined, glazedDoors: undefined, pairedDoors: undefined, bayParapets: undefined, ...observed };
        // A party wall may leave only a narrow, exposed strip at the corner.
        const [start,end] = s.free ?? [-l/2,l/2];
        const [a,b]=observed.span ?? [0,1];
        const left=start+a*(end-start), right=start+b*(end-start), span=right-left, offset=(left+right)/2;
        const unseen=()=>i && s.open && known.bays && l>2.6
          ? upper(s,i,l,Math.max(1,Math.round(known.bays*l/h.w))) : look.holes(s,i,l);
        if (observed.span && (!(a>=0 && a<b && b<=1) || !(i ? observed.rows[i-1] : observed.ground))) return unseen();
        const openings = i ? facing(h.at, year, side, wide, 0).upper({ ...s, first: true }, i, span) : groundRow({...side,sillLift:observed.sillLift}, span, wide);
        if (!i && observed.stair) for (const o of openings) if (o.pane==='door') {
          o.y0=observed.stair.threshold;
          o.raisedEntry=true;
        }
        const placed = !offset ? openings : openings.map(o => ({ ...o, u: o.u + offset,
          rail: o.rail ? [o.rail[0]+offset, o.rail[1]+offset] as const : undefined }));
        if (!observed.span) return placed;
        // Only replace openings within sight of the camera. Preserve the procedural
        // bays on the hidden stretch unless their surrounds overlap the visible one.
        return placed.concat(unseen().filter(o=>o.u+o.half+wide<left || o.u-o.half-wide>right)).sort((p,q)=>p.u-q.u);
      }
      if (!s.first && (known?.blindSides || known?.blindEdges?.includes(s.edge ?? -1))) return [];
      if (!s.first && known?.end === s.face) {
        return i === h.floors - 1 ? [{ u: 0, half: 0.4, y0: 0.85, y1: 2.25, pane: 'casement' }] : [];
      }
      if (s.open && !s.first && i > 0 && l > 2.6 && known?.bays) return upper(s, i, l, Math.max(1, Math.round(known.bays * l / h.w)));
      if (!s.first || l < 2.2) return look.holes(s, i, l);
      if (i > 0) return known?.bays || known?.rows?.[i - 1] ? upper(s, i, l) : look.holes(s, i, l);
      if (known?.ground) {
        const row = groundRow(known, l, wide);
        const lift = known.from === 2026 ? known.raisedBase : undefined;
        if (!lift || lift <= 0 || lift > (known.gardenWall?.landing!=null ? heights[0]-2.3 : 1.8)) return row;
        return row.map(o => known.pavementDoors && o.y0===0 ? {...o,y1:o.y1+lift}
          : { ...o, y0:o.y0+lift, y1:o.y1+lift, raisedEntry:o.y0===0 });
      }
      // Seeing one entrance on a residential street is no evidence for a
      // run of shop windows. Keep the existing openings beyond that span.
      if (known?.partialGround && h.kind!=='shop' && !street) {
        const {span:[a,b],ground,leftCount,rightCount}=known.partialGround;
        const left=(a-.5)*l, right=(b-.5)*l;
        if (leftCount==null && rightCount==null && a>=0 && b<=1 && right-left>1) {
          const observed=groundRow({...known,ground},right-left,wide)
            .map(o=>({...o,u:o.u+(left+right)/2}));
          const other=look.holes(s,i,l).filter(o=>
            (o.u<left || o.u>right) && observed.every(p=>Math.abs(p.u-o.u)>p.half+o.half+2*wide));
          return [...observed,...other].sort((a,b)=>a.u-b.u);
        }
      }
      return street || known?.partialGround ? shops(l) : look.holes(s, i, l);
    },
  };
}
/** From when on the paved street under the wall is there; the half of it north of the market was another, crooked lane until 1858. */
const CALCADA_FROM = 1392, WHOLE_FROM = 1858, NORTH = -31;
/**
 * A house whose face is to another street, but which stands on the main street with a second wall: that wall is a face too, never a bare back. Its shops open at
 * the height of the main street, so the storeys under it are made to end there. `over`: how far the land stands over the ground floor beside a wall, m.
 */
export function twoFaced(look: Look, h: House, year: number, ring: readonly P[], over: (x: number, z: number) => number): Look {
  // Two street elevations need not share window rows. Span the same volume up to
  // the eaves, starting at the higher pavement, without shortening the lower side.
  const primary = frontOf(h, year), reverse = primary?.reverse;
  if (primary?.blindSides) return look;
  if (reverse || Object.values(primary?.sides ?? {}).some(s=>s.floors)) {
    const returns = new Map<number, HouseFront & { floors: number }>();
    for (const [k,v] of Object.entries(primary?.sides ?? {})) {
      if (v.floors && v.floors > 0) returns.set(Number(k),{ ...v, floors:v.floors });
    }
    const forSide = (s: Side) => s.party ? undefined : returns.get(s.edge ?? -1) ??
      ((reverse?.edge == null ? s.face === 'back' : s.edge === reverse.edge) ? reverse : undefined);
    return { ...look, second:s=>!!forSide(s), opposite(s) {
      const wall = forSide(s)!;
      const wide = wall.bare ? .045 : .12;
      const observed = { ...wall, at: h.at, from: 2026 };
      const face = facing(h.at, year, observed, wide, 0);
      const base = s.edge==null ? undefined : primary?.sides?.[s.edge]?.mergeBase;
      const merged=base && base>1 && look.floors.length-base+1===wall.floors ? base : 0;
      const p = s.f.at(0, 0, 0.5), offset = merged ? 0 : over(p.x, p.z) + 0.09 - ((s.edge==null ? undefined : primary?.sides?.[s.edge]?.lowerBy) ?? 0);
      const available = look.floors.reduce((a, b) => a + b, 0) - offset;
      const floors = Array<number>(wall.floors).fill(available / wall.floors);
      // A landing on a flight of stairs is neither of the two street datums.
      // Keep upper windows on their common course and seat each entry separately.
      if ((merged || wall.alignUpper) && wall.floors<=look.floors.length) {
        const shared=look.floors.slice(look.floors.length-wall.floors+1);
        const first=available-shared.reduce((sum,h)=>sum+h,0);
        if(first>=2.3) floors.splice(0,wall.floors,first,...shared);
      }
      return { offset, look: { ...look, floors, wide, low: wall.low, wall: wall.wall ?? look.wall,
        paired:wall.paired, vents:wall.vents,
        onSteps:!!merged, tileRows:wall.tileRows, passage:undefined, friezePanels:wall.friezePanels,
        ...(wall.railFinish ? {railFinish:wall.railFinish} : {}),
        ...(wall.belts ? {belts:wall.belts} : {}),
        frame: wall.frame ?? 'white', band: wall.band ?? 'stone', land: (x, z) => over(x, z) - offset,
        holes: (side, i, l) => i ? face.upper(wall.rows ? { ...side, first: true } : side, i, l) : wall.ground ? groundRow(primary?.from === 2026 && year >= 2026 ? observed : wall, l, wide) : face.shops(l) } };
    } };
  }
  if (year < CALCADA_FROM || onCalcada(h) || (h.kind !== 'house' && h.kind !== 'shop')) return look;
  const faces = (at: P, out: P, l: number) => l >= 2.2 && (year >= WHOLE_FROM || at[1] > NORTH) && looksOn(at, out, 0.8, 8.6);
  let wall: { at: P; l: number; land: number } | null = null;
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), at: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], out: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (i && faces(at, out, l) && !(wall && wall.l > l)) wall = { at, l, land: over(at[0] + out[0] * 0.5, at[1] + out[1] * 0.5) }; });
  if (!wall) return look;
  const { at, land } = wall as { at: P; l: number; land: number }, n = look.floors.length, below = land > 1.4 ? Math.min(n - 1, Math.max(1, Math.round(land / 3.4))) : 0; if (land > 1.4 && !below) return look;
  const known = backOf(h, year), age = ageOf(year), wide = known?.bare ? 0.06 : look.wide || (age !== 'now' ? 0.12 : 0.06), { upper, shops } = facing(at, year, known, wide, (dice(at, 9) - 0.5) * 6), floors = look.floors.slice(), up = below ? 0 : clamp(land, 0, 1.4);
  for (let i = 0; i < below; i++) floors[i] = (land + 0.12) / below;
  if (year >= SINCE && land > -1.2) floors[below] = Math.max(floors[below], 3.95 + up);
  const second = (s: Side) => { if (s.first || s.party) return false; const p = s.f.at(0, 0, 0); return faces([p.x, p.z], [s.f.out.x, s.f.out.z], s.l); }, asFront = (s: Side): Side => ({ ...s, face: 'front', first: true });
  const ground = (s: Side, l: number) => (year < SINCE ? look.holes(asFront(s), 0, l) : shops(l)), lifted = (list: Hole[], by: number) => (by > 0.05 ? list.map((o) => ({ ...o, y0: o.y0 + by, y1: o.y1 + by })) : list);
  const streetWindows = (s: Side, i: number, l: number) => {
    if (known) return upper(s, i, l);
    const windows = look.holes(asFront(s), i, l);
    // On a medieval shop with one bay on this street it is the room's only
    // street window. Give it the width of a full shuttered window.
    if (year >= 1560 || h.kind !== 'shop' || windows.length !== 1) return windows;
    const window = windows[0];
    return [{ ...window, half: Math.max(0.4, window.half), y1: Math.max(window.y0 + 0.9, window.y1) }];
  };
  return {
    ...look, wide, floors, second, wall: known?.wall && year >= 1900 && !((primary?.from === 2026 || primary?.whole) && primary.wall) ? known.wall : look.wall,
    holes: (s, i, l) => !second(s) ? look.holes(s, i, l) : i < below ? [] : i === below && land > -1.2 ? lifted(ground(s, l), up) : streetWindows(s, Math.max(1, i - below), l),
    // where the street lies under the ground floor, the shops are in the storeys below it
    cellar: (s, k, l) => { const step = -2.7 * k - land; return Math.abs(step) < 0.45 ? ground(s, l).map((o) => ({ ...o, y1: Math.min(o.y1, 2.4) })) : step > 0 ? look.holes(asFront(s), 1, l) : []; },
  };
}
/** Since the street was widened (about 1883) it is paved from wall to wall; its line in data is of one width, so each house lays what is left between its wall and that. */
const WIDENED = 1883, MAIN = { id: 'rua-ferreira-borges', kind: 'street' as const, width: 8.5, line: [] as P[] };
export function pavedToWall(kit: MeshKit, h: House, year: number, ring: readonly P[], ground: Ground, detail: Detail) {
  if (year < WIDENED || detail > 1 || Math.min(...STREET.map((p) => Math.hypot(p[0] - h.at[0], p[1] - h.at[1]))) > 90) return;
  const paving = pavingOf(MAIN, year), up = liftOf({ ...MAIN, from: 0, trust: 'known', source: '' }, detail) + (paving.high ?? 0.13) - 0.004, edge = MAIN.width / 2 - 0.3;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, out: P = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if (l < 1.2 || !looksOn([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], out, 0.6, 9)) return;
    const n = Math.max(1, Math.ceil(l / 1.6)), rows = Array.from({ length: n + 1 }, (_, k) => {
      const x = p[0] + (q[0] - p[0]) * k / n, z = p[1] + (q[1] - p[1]) * k / n, m = onLine([x, z]), d = Math.hypot(m[0] - x, m[1] - z), t = clamp(1 - edge / (d || 1), 0, 1);
      return [0, 0.5, 1].map((s) => { const a = x + (m[0] - x) * t * s, b = z + (m[1] - z) * t * s; return v3(a, ground(a + out[0] * 0.05, b + out[1] * 0.05) + up, b); });
    });
    kit.material = paving.walk ?? paving.way;
    for (let k = 0; k < n; k++) for (const s of [0, 1]) kit.quad(rows[k][s], rows[k + 1][s], rows[k + 1][s + 1], rows[k][s + 1], v3(0, 1, 0));
  });
}
