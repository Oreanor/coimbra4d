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

export const calcada = JSON.parse(readFileSync(new URL('../../data/calcada-1500.json', import.meta.url), 'utf8'));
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
const behind = new Set([...praca.lots, ...praca.before1570].map((h) => h.seed));
function behindHall(houses, year, ground) {
  if (year < praca.from || year >= praca.to) return houses;
  const drawn = drawnGround(ground);
  return [...houses.filter((h) => !behind.has(h.seed)), ...praca.lots.map((lot) => frontage({ open: [2], ...lot }, ground, drawn))];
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

function frontage(lot, ground, drawn) {
  const { seed, kind, floors, outline } = lot, [[x,z],[a,b]] = outline;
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
  const u = doorOf(h, 1500, span);
  const entry = [at[0]+dx*u-dz*.6, at[1]+dz*u+dx*.6];
  h.floor = cm(drawn(...entry)+.14);
  h.foot = cm(Math.min(h.floor, ...outline.flatMap(p => [ground(...p), drawn(...p)])));
  return sampleWalls(h, drawn);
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
  const fronts = [...calcada.frontages, ...coruche.frontages].map(lot => lot.outline);
  const row = houses.filter(h => !added.has(h.seed) && (firm.has(h.seed) || !fronts.some(ring => overlapsPlot(ring, footOf(h)))))
    .map(h => atBarbican(h, drawn));
  const infill = [
    ...calcada.frontages.map(lot=>frontage(lot,ground,drawn)),
    ...coruche.frontages.map(lot=>({...frontage(lot,ground,drawn),fitEntry:true})),
  ];
  return [...row.map(h=>onCoruche(joinReturns(h,calcada.frontages,true),ground,drawn)), ...infill];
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
  const houses = town.houses.some(h=>h.seed===praca.lots[0].seed) ? [...town.houses.filter(h=>!behind.has(h.seed)),...praca.before1570] : town.houses;
  return { ...town, houses:houses.map(h=>{
    const f = coruche.market1570.find(p=>p.seed===h.seed);
    return f ? { ...h,...f.before } : h;
  }) };
}

export function marketHouses(houses, year, ground) {
  houses = behindHall(houses, year, ground);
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
