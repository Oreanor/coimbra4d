// The Calçada in the 1500 scene, after the 1185–1500 plot comparison.
// The additions are inferred from the 1532 Tombo. Do not copy their
// reconstructed outlines back into the reference year.
import { readFileSync } from 'node:fs';
import { doorOf } from '../../lib/town/houses.ts';
import { drawnGround } from './ground.mjs';
import { fitted, footOf, throughPortagem } from './widths.mjs';
import { detailStreets } from './details1500.mjs';
import { sampleWalls } from './medievalWalls.mjs';
import { overlapsPlot } from './earlyPlots.mjs';
import { inside } from './outlines.mjs';
import { storeysBy } from './plots.mjs';

export const calcada = JSON.parse(readFileSync(new URL('../../data/calcada-1500.json', import.meta.url), 'utf8'));
// Lots whose storeys are not written of have them by the shares of the street in the register of 1532.
const streetShares = JSON.parse(readFileSync(new URL('../../data/quarters.json', import.meta.url), 'utf8')).find(q => q.id === 'baixa-1400').alongShares['rua-ferreira-borges-1392'];
const rear = new Map(calcada.rear.map(h => [h.seed, h]));
// (the reviewed plots keep their place: data/plots-1500.json)
const firm = new Set(JSON.parse(readFileSync(new URL('../../data/plots-1500.json', import.meta.url), 'utf8')).houses.map(h => h.seed));
const added = new Set(calcada.frontages.map(h => h.seed));
// The 1532 Tombo locates the properties relative to one another. Keep the
// earlier matched plots available for the archived comparison with 1185.
export const coruche = JSON.parse(readFileSync(new URL('../../data/coruche-1500.json', import.meta.url), 'utf8'));
const changes = new Map(coruche.adjustments.map(item=>[item.seed,item]));
for (const h of coruche.frontages) added.add(h.seed);
// The four houses of 1532 between the meat hall and the Calçada. Their long plots took in the yard behind the hall; all burnt in 1810.
export const praca = JSON.parse(readFileSync(new URL('../../data/praca-1532.json', import.meta.url), 'utf8'));
// The west side of the Praça before the Royal Hospital of 1504 (ticket 1325). 1395 keeps its own plots there: only the hospice at the corner is the same house.
export const pracaWest = JSON.parse(readFileSync(new URL('../../data/praca-1500.json', import.meta.url), 'utf8'));
const westSeeds = new Set(pracaWest.frontages.map((h) => h.seed)), hospice = pracaWest.frontages.find((h) => h.lot === 'albergaria-de-sao-giao');
export const beforePracaWest = (town) => town && { ...town, houses: town.houses.filter((h) => !westSeeds.has(h.seed)) };
export const hospiceLot = (ground) => frontage(hospice, ground, drawnGround(ground));
for (const h of pracaWest.frontages) added.add(h.seed);
const behind = new Set([...praca.lots, ...praca.before1570].map((h) => h.seed));
function behindHall(houses, year, ground) {
  if (year < praca.from || year >= praca.to) return houses;
  const drawn = drawnGround(ground);
  return [...houses.filter((h) => !behind.has(h.seed)), ...praca.lots.map((lot) => frontage({ open: [2], ...lot }, ground, drawn))];
}

// The houses of the town on the Calçada with the storeys each has in the register of 1532.
export const register = JSON.parse(readFileSync(new URL('../../data/calcada-1532.json', import.meta.url), 'utf8'));
const registered = new Set([...register.lots, ...register.before1570].map((h) => h.seed));
function byRegister(houses, year, ground) {
  if (year < register.from || year >= register.to) return houses;
  const drawn = drawnGround(ground);
  return [...houses.filter((h) => !registered.has(h.seed)), ...register.lots.map((lot) => frontage(lot, ground, drawn, year))];
}

// In 1500 a house on one of these plots has the storeys of the register too: most of its houses stood by then (Trindade 2002, pp. 139-143).
// The row with its doors on the square is known by its back, on the Calçada.
const written = [...praca.lots, ...register.lots].filter((lot) => lot.storeys === 'document');
export function storeysWritten(h) {
  const a = h.turn * Math.PI / 180;
  for (const [x, z] of [h.at, [h.at[0] - Math.sin(a) * h.d, h.at[1] + Math.cos(a) * h.d]]) for (const { outline: [[p, q], [r, s]], floors } of written) {
    const dx = r - p, dz = s - q, l = Math.hypot(dx, dz), k = ((x - p) * dx + (z - q) * dz) / l / l;
    if (k >= 0 && k < 1 && Math.abs((x - p) * dz - (z - q) * dx) < 3 * l && Math.abs(Math.cos(a) * dx + Math.sin(a) * dz) > .85 * l) return floors;
  }
  return null;
}
function asWritten(h) {
  let floors = (h.kind === 'house' || h.kind === 'shop') && storeysWritten(h);
  if (!floors) return h;
  const high = Math.max(0, ...(h.land ?? []).flat());
  while (high > floors * 2.7 - .4) floors++; // (not under the hillside behind it)
  return floors === h.floors ? h : { ...h, floors };
}

function onCoruche(h, ground, drawn) {
  const change = changes.get(h.seed);
  if (!change) return h;
  h = { ...h, fitEntry:true };
  const { after } = change;
  // The Portagem pair faces the lower yard. The other Calçada entry
  // has at most 2 m available for its steps, independently of grid rounding.
  if (change.lot === 'gatos') {
    // At this threshold one centimetre changed the 0.1 m rounding of
    // both ends of the wall. Sample the doorway rather than the plot centre.
    const { floor, foot } = frontage(h,ground,drawn);
    return sampleWalls({ ...h, ...after, floor, foot },drawn);
  }
  if (!after.outline) return { ...h, ...after };
  const fit = frontage({ ...h, ...after },ground,drawn);
  const updated = { ...h, ...after, d:fit.d };
  // Only reset the street datum if the first edge itself changed.
  if ('floor' in change.before) {
    const { at, turn, w, floor, foot } = fit;
    Object.assign(updated,{ at, turn, w, floor, foot });
  } else {
    updated.d = depth(after.outline,h.turn);
  }
  return sampleWalls(updated,drawn);
}

function beforeCoruche(h) {
  const change = changes.get(h.seed);
  if (!change) return h;
  const original = {...h};
  delete original.fitEntry;
  for (const [k,v] of Object.entries(change.before)) {
    if (v == null) delete original[k];
    else original[k] = v;
  }
  return original;
}

const cm = x => Math.round(x * 100) / 100;
const depth = (outline, turn) => {
  const a = turn * Math.PI / 180, [x, z] = outline[0];
  return cm(Math.max(...outline.map(([u, v]) => (x - u) * Math.sin(a) + (v - z) * Math.cos(a))));
};

// The two houses have fixed frontages. Only the returns are cut back to
// the street side of the barbican. The last edge of the corner shop now
// faces the approach to the Arco Pequeno.
function atBarbican(h, drawn) {
  const fit = rear.get(h.seed);
  if (!fit) return h;
  const { outline } = fit;
  const open = h.seed === 2072014029 ? [[4, 1, 8.6]] : h.open;
  return sampleWalls({ ...h, outline, open, d: depth(outline, h.turn) }, drawn);
}

function frontage(lot, ground, drawn, year = 1500) {
  const { seed, kind, outline } = lot, floors = lot.storeys === 'share' ? storeysBy(streetShares, seed) : lot.floors, [[x,z],[a,b]] = outline;
  const span = Math.hypot(a-x, b-z), dx = (a-x)/span, dz = (b-z)/span;
  const turn = Math.round(((Math.atan2(-dz,-dx)*180/Math.PI+360)%360)*10)/10;
  const at = [cm((x+a)/2), cm((z+b)/2)];
  const h = { at, turn, w:cm(span), d:depth(outline,turn), floors, seed, kind, outline, joined:[true,true] };
  if (lot.lot === 'praça') h.open = [2];
  if (lot.open) h.open = lot.open;
  // The door beside the Portagem pier is in the bay facing the square.
  // Its threshold and the opening must share exactly the same position.
  if (lot.medievalEntry != null) h.medievalEntry = lot.medievalEntry;
  if (lot.joined) h.joined = lot.joined;
  if (lot.belowStreet) h.belowStreet = true;
  const u = doorOf(h, year, span);
  const entry = [at[0]+dx*u-dz*.6, at[1]+dz*u+dx*.6];
  h.floor = cm(drawn(...entry)+.14);
  h.foot = cm(Math.min(h.floor, ...outline.flatMap(p => [ground(...p), drawn(...p)])));
  // (as plots.mjs has it: a share may not leave a house under the hillside behind it)
  const high = Math.max(...outline.flatMap(([x,z],i) => { const [u,v] = outline[(i+1)%outline.length]; return [drawn(x,z), drawn((x+u)/2,(z+v)/2)]; }));
  if (lot.storeys === 'share') while (high > h.floor + h.floors*2.7 - .9) h.floors++;
  return sampleWalls(h, drawn);
}

// The same for a neighbour without an outline of its own (ticket 1244): a side is shared where most of it has one of the new lots 0.7 m before it.
function besideLots(h, lots) {
  if (h.outline) return h;
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u, v) => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  const near = lots.filter((ring) => ring.some(([x, z]) => Math.hypot(x - h.at[0], z - h.at[1]) < h.w + h.d + 12)), pair = [...(h.joined ?? [false, false])];
  for (const [i, side] of [[0, -1], [1, 1]]) if ([0.12, 0.3, 0.5, 0.7, 0.88].filter((s) => near.some((ring) => inside(ring, ...at(side * (h.w / 2 + 0.7), h.d * s)))).length > 2) pair[i] = true;
  return pair.some((value, i) => value !== !!h.joined?.[i]) ? { ...h, joined: pair } : h;
}

// When a gap is filled the old neighbour also loses its exposed return.
// Count a shared side only when the frontage corners coincide and the two
// returns follow each other. A corner at a crossing is not a party wall.
function joinReturns(h, neighbours, joined) {
  if (!h.outline || h.at[0]<-315 || h.at[0]>-270 || h.at[1]<10 || h.at[1]>175) return h;
  const pair = [...(h.joined ?? [false,false])];
  for (const i of [0,1]) {
    const [x,z] = h.outline[i], [u,v] = h.outline[i ? 2 : h.outline.length-1];
    if (neighbours.some(g=>{
      if (!g.outline || g.seed===h.seed) return false;
      const [a,b]=g.outline[1-i], [c,d]=g.outline[i ? g.outline.length-1 : 2];
      if (Math.hypot(a-x,b-z)>.025) return false;
      return (u-x)*(c-a)+(v-z)*(d-b) > .99*Math.hypot(u-x,v-z)*Math.hypot(c-a,d-b);
    })) pair[i]=joined;
  }
  return pair.some((value,i)=>value!==!!h.joined?.[i]) ? { ...h, joined:pair } : h;
}

export function calcadaHouses(houses, year, ground) {
  if (year !== 1500) return houses;
  const drawn = drawnGround(ground);
  // A backward pass may bring a rectangular house from 1570 into the gap
  // across from the gate. The trapezoid fitted to both neighbouring plots
  // replaces it. The 1185 survey found no exact match for that older lot.
  // So do the other made-up plots on the ground of a front of 1532.
  const fronts = [...calcada.frontages, ...coruche.frontages, ...pracaWest.frontages].map(lot => lot.outline);
  const row = houses.filter(h => !added.has(h.seed) && (firm.has(h.seed) || !fronts.some(ring => overlapsPlot(ring, footOf(h)))))
    .map(h => atBarbican(h, drawn));
  const infill = [
    ...calcada.frontages.map(lot=>frontage(lot,ground,drawn)),
    ...coruche.frontages.map(lot=>({...frontage(lot,ground,drawn),fitEntry:true})),
    ...pracaWest.frontages.map(lot=>frontage(lot,ground,drawn)),
  ];
  return [...row.map(h=>besideLots(onCoruche(joinReturns(h,calcada.frontages,true),ground,drawn),fronts)), ...infill].map(asWritten);
}

// The return to São Bartolomeu was still a lane. The separate flight
// opposite the arch was blocked by the fountain in 1611 (Augusto p. 97).
// Add it AFTER placing the earlier survey lots, with the new plot edges.
export function calcadaStreets(streets, year) {
  if (year < 1500 || year >= 1900) return streets;
  const { passage } = coruche;
  const row = streets.filter(s=>s.id!==passage.id).map(s=>{
    if (s.id!=='escadas-de-sao-bartolomeu-1300' && s.id!=='escadas-de-sao-bartolomeu') return s;
    return { ...s, kind:'lane', trust:'restored',
      source:'Augusto, A Praça de Coimbra, pp. 63–65, n. 153. Road to São Bartolomeu, steps only in the 20th century. Approximate alignment.' };
  });
  return year < passage.to ? [...row,passage] : row;
}

// The narrower frontages in 1570 are the result of this same review.
// Do not use the reconstructed stair opening as evidence for older lots.
export function priorMarketRow(town) {
  if (town?.year !== 1570) return town;
  // (the hall of 1511 and the plots cut for it say nothing of the row before)
  const back = (houses, lots, before) => houses.some(h=>h.seed===lots[0].seed) ? [...houses.filter(h=>!lots.some(l=>l.seed===h.seed) && !before.some(b=>b.seed===h.seed)),...before] : houses;
  const houses = back(back(town.houses, praca.lots, praca.before1570), register.lots, register.before1570);
  return { ...town, houses:houses.map(h=>{
    const f = coruche.market1570.find(p=>p.seed===h.seed);
    return f ? { ...h,...f.before } : h;
  }) };
}

export function marketHouses(houses, year, ground) {
  houses = byRegister(behindHall(houses, year, ground), year, ground);
  if (year !== 1570) return calcadaHouses(houses,year,ground);
  // Two wider properties occupy the same interval on the later plan.
  const drawn = drawnGround(ground);
  return houses.map(h=>{
    const f = coruche.market1570.find(p=>p.seed===h.seed);
    if (!f) return h;
    return { ...h, ...frontage({...h,...f},ground,drawn) };
  });
}

// Frozen checks of the earlier survey compare the land plots, before
// the new reading of the yards and of the two backs beside the gate.
export function priorCalcadaPlots(houses, year) {
  if (year !== 1500) return houses;
  return houses.filter(h => !added.has(h.seed)).map(h => {
    const fit = rear.get(h.seed);
    return fit ? { ...h, ...fit.before } : joinReturns(beforeCoruche(h),calcada.frontages,false);
  });
}

// Preserve the approach distances in the published comparison of the
// 32 plots. Refit the old street from its own houses, never from a saved
// array of expected distances. All other streets are kept as published.
export function priorCalcadaTown(town) {
  if (town.year !== 1500) return town;
  const houses = priorCalcadaPlots(town.houses, town.year);
  const axis = JSON.parse(readFileSync(new URL('../../data/streets.json', import.meta.url), 'utf8'))
    .find(s => s.id === 'rua-ferreira-borges-1392');
  const fit = fitted([axis], houses, town.year);
  const [way] = throughPortagem(detailStreets(fit, town.year, houses), town.monuments);
  return { ...town, houses, streets:town.streets.filter(s=>s.id!==coruche.passage.id).map(s=>s.id===way.id ? way : s) };
}
