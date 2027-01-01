import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { readOutlines } from './outlines.mjs';
import { outlineSeed } from './outlineSeed.mjs';
import { redated } from './laterHouses.mjs';
import { prazeresPlots } from './prazeres.mjs';
import { adroSaragoca } from './adroSaragoca.mjs';
import { colegioNovoFronts } from './colegioNovo.mjs';
import { montarroioRoofs } from './montarroio.mjs';
import { wallColours } from './walls.mjs';
import { olimpioRoofs } from './olimpio.mjs';
import { largoMatematica } from './largoMatematica.mjs';
import { becoLoureiro } from './becoLoureiro.mjs';
import { salvadorStreet } from './salvadorStreet.mjs';
import { norteReturn } from './norteReturn.mjs';
import { norteSurvey } from './norteSurvey.mjs';
import { cardFronts } from './cardFronts.mjs';
import { trindadeLane } from './trindadeLane.mjs';
import { imprensaLane } from './imprensaLane.mjs';
import { marmeleiro } from './marmeleiro.mjs';
import { romalFronts } from './romalFronts.mjs';
import { ruaoRoof } from './ruao.mjs';
import { entreMurosRoofs } from './entreMuros.mjs';
import { oliveiraMatos } from './oliveiraMatos.mjs';
import { pintoAbreuRoofs } from './pintoAbreu.mjs';
import { calcadaIsabelRoofs } from './calcadaIsabel.mjs';
import { montarroio506Roofs } from './montarroio506.mjs';
import { carrington524Roofs } from './carrington524.mjs';
import { aveiro546Roofs } from './aveiro546.mjs';
import { infante550Roofs } from './infante550.mjs';
import { herculano561Roofs } from './herculano561.mjs';
import { morDias519Roofs } from './morDias519.mjs';
import { milagre547Roofs } from './milagre547.mjs';
import { beira548Roofs } from './beira548.mjs';
import { rosas568Roofs } from './rosas568.mjs';
import { esperancaRoofs } from './esperanca.mjs';
import { simoesCastro } from './simoesCastro.mjs';
import { fornalhinhaRoofs } from './fornalhinha.mjs';
import { padeirasRoofs } from './padeiras.mjs';
import { sobreRibas } from './sobreRibas.mjs';
import { almoxarifeRoofs } from './almoxarife.mjs';
import { velhaRoofs } from './velha.mjs';
import { adelinoVeigaRoofs } from './adelinoVeiga.mjs';
import { direitaRoofs } from './direita.mjs';
import { santaIsabelRoofs } from './santaIsabel.mjs';
import { rodriguesRoof } from './rodrigues.mjs';
import { liceuRoofs } from './liceu.mjs';
import { pacoCondeRoofs } from './pacoConde.mjs';
import { corvoRoofs } from './corvo.mjs';
import { manutencaoRoofs } from './manutencao.mjs';
import { alegriaRoofs } from './alegria.mjs';
import { conimbrigaRoofs } from './conimbriga.mjs';
import { navarroRoofs } from './navarro.mjs';
import { nogueiraRoofs } from './nogueira.mjs';
import { missingHouses } from './missingHouses.mjs';
import { canoAmores } from './canoAmores.mjs';
import { voltaCalcadas } from './voltaCalcadas.mjs';
import { magalhaes532 } from './magalhaes532.mjs';
import { conimbriga541 } from './conimbriga541.mjs';
import { santana605 } from './santana605.mjs';
import { sousa608 } from './sousa608.mjs';
import { teresa615 } from './teresa615.mjs';
import { pina600 } from './pina600.mjs';
import { conchada588 } from './conchada588.mjs';
import { hodart610 } from './hodart610.mjs';
import { coelho622 } from './coelho622.mjs';
import { rosas620 } from './rosas620.mjs';
import { simoes659 } from './simoes659.mjs';
import { alpoes674 } from './alpoes674.mjs';
import { campos668 } from './campos668.mjs';
import { cumeada670 } from './cumeada670.mjs';
import { bras689 } from './bras689.mjs';
import { joao692 } from './joao692.mjs';
import { deus611 } from './deus611.mjs';
import { moura587 } from './moura587.mjs';
import { junqueiro543 } from './junqueiro543.mjs';
import { coelho592 } from './coelho592.mjs';
import { figueiraFoz } from './figueiraFoz.mjs';
import { joaoMachado } from './joaoMachado.mjs';
import { sofiaCourts } from './sofiaCourts.mjs';

// What was SEEN of the houses of today, laid over what the map says of them: sites/coimbra-timeline/data-in/seen-2026.json, one row a house, by the
// number of its outline (`no`). Written by eye from the street (nothing measured, nothing copied). Of a row the bake reads
//   floors  { up, down }: storeys over the street on its upper and on its lower side; one of the two is enough
//   kind    house, shop, hall, school, garages, church: what it is, where the map's word for it is wrong; any other word is a note only
//   street  the street or square its face was seen from: its front is on that side (named as in data/streets.json, small words and accents aside)
//   front   { bays, up, wall, … }: its face as lib/town/city.ts says (HouseFront); the years go by lib/town/fronts.ts
// and all else in it is for the reader. Before that a guess of the map's that stands too high alone is taken down (`lowered`). A row whose place (`at`) is not that of its outline any more counts for nothing: the outlines may be numbered anew.

const FILE = new URL('../../sites/coimbra-timeline/data-in/seen-2026.json', import.meta.url), KINDS = ['house', 'shop', 'hall', 'school', 'garages', 'church'];
/** How far off its outline's middle the place of a row may be, m. */
const NEAR = 6;
/** From how much on the land behind a house puts its front on the lower of its two streets, m. */
const SLOPE = 1.4;

export const readSeen = (file = FILE) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).houses : [];

// Keep the two notebooks separate. The street checklist uses readSeen() for the earlier pass.
const CENTRE = new URL('../../sites/coimbra-timeline/next/codex-centre/seen/', import.meta.url);
export const clearedSite = row => row.cleared === true && row.skip === 'not there' &&
  row.wrong === 'not there' && !!row.view && !!row.sideView && row.view !== row.sideView;

export function readCentre({ includeCleared = false } = {}) {
  const taken = new Set(readSeen().map(h => h.no));
  const rows = [];
  for (const file of readdirSync(CENTRE).filter(f => f.endsWith('.json')).sort()) {
    for (const row of JSON.parse(readFileSync(new URL(file, CENTRE), 'utf8'))) {
      // A missed view can never remove a building. A cleared site needs a separate,
      // explicit finding against the current outline and a second observation.
      const cleared = includeCleared && clearedSite(row);
      if ((row.skip && !cleared) || row.monument || taken.has(row.no)) continue;
      taken.add(row.no);
      rows.push(row);
    }
  }
  return rows;
}

// A corner plot can overlap the project's line of a narrow passage. Shorten
// the two adjoining edges inward only. Its number, seed, centre, neighbouring
// plots and the street grid (including all placement tests) remain unchanged.
function leaveLane(ring, {edge, start, end}) {
  const n=ring.length;
  if (!Number.isInteger(edge) || edge<0 || edge>=n || n<4) throw Error('Invalid lane edge');
  const moved=ring.slice();
  for (const [i,j,amount] of [[edge,(edge+n-1)%n,start],[(edge+1)%n,(edge+2)%n,end]]) {
    const [x,z]=ring[i], dx=ring[j][0]-x, dz=ring[j][1]-z;
    const t=amount/Math.hypot(dx,dz);
    if (!(t>=0 && t<1)) throw Error('Invalid lane inset');
    moved[i]=[x+dx*t,z+dz*t];
  }
  // Reject a crossing or outward cut. The entire retained polygon has to
  // lie on the inside of the new wall, and the clipped points outside.
  const [x,z]=moved[edge], [a,b]=moved[(edge+1)%n];
  const side=([u,v])=>(u-x)*(b-z)-(v-z)*(a-x);
  if (moved.some(p=>side(p)<-1e-6) || side(ring[edge])>1e-6 || side(ring[(edge+1)%n])>1e-6)
    throw Error('Lane cuts through plot');
  return moved;
}

/** Apply observations after estimating the neighbours, only for the present day. */
export function todayOutlines(outlines = seenOutlines(), rows = readCentre({ includeCleared: true })) {
  // An early notebook entry may also have a later, more detailed street
  // survey. Keep its original bay rhythm for the historical slices.
  const result = outlines.map(o => {
    if (!o?.front?.today) return o;
    const {today, ...front} = o.front;
    return {...o, front:{...front, ...today, from:2026}};
  });
  for (const row of rows) {
    const { no, at, floors, street, front, kind, shop, edge } = row;
    const o = outlines[no];
    if (!o || !at || Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) > NEAR) continue;
    if (row.skip || row.cleared) {
      // Do not splice the numbered array or change the historical outline.
      if (clearedSite(row) && o.m.every((v,i)=>Math.round(v*10)/10 === at[i]))
        result[no] = { ...o, cleared: true };
      continue;
    }
    const use = kind ?? (shop === 'yes' ? 'shop' : undefined);
    result[no] = { ...o, floors: floors.down ?? floors.up, sure: true, seen: floors,
      ...(row.laneInset ? {ring:leaveLane(o.ring,row.laneInset)} : {}),
      on: streetKey(street), edge, ...(KINDS.includes(use) ? { use } : {}),
      ...(front ? { front: { ...front, from: 2026 } } : {}) };
  }
  montarroioRoofs(result);
  olimpioRoofs(result);
  largoMatematica(result);
  becoLoureiro(result);
  salvadorStreet(result);
  norteReturn(result);
  norteSurvey(result);
  cardFronts(result);
  trindadeLane(result);
  imprensaLane(result);
  marmeleiro(result);
  romalFronts(result);
  colegioNovoFronts(result);
  adroSaragoca(result);
  prazeresPlots(result);
  if (result[1637]) result[1637] = ruaoRoof(result[1637]);
  entreMurosRoofs(result);
  pintoAbreuRoofs(result);
  calcadaIsabelRoofs(result);
  montarroio506Roofs(result);
  carrington524Roofs(result);
  aveiro546Roofs(result);
  infante550Roofs(result);
  herculano561Roofs(result);
  morDias519Roofs(result);
  milagre547Roofs(result);
  beira548Roofs(result);
  rosas568Roofs(result);
  esperancaRoofs(result);
  simoesCastro(result);
  fornalhinhaRoofs(result);
  padeirasRoofs(result);
  sobreRibas(result);
  almoxarifeRoofs(result);
  velhaRoofs(result);
  adelinoVeigaRoofs(result);
  direitaRoofs(result);
  santaIsabelRoofs(result);
  rodriguesRoof(result);
  liceuRoofs(result);
  pacoCondeRoofs(result);
  corvoRoofs(result);
  manutencaoRoofs(result);
  alegriaRoofs(result);
  conimbrigaRoofs(result);
  navarroRoofs(result);
  nogueiraRoofs(result);
  figueiraFoz(result);
  joaoMachado(result);
  sofiaCourts(result);
  missingHouses(result);
  oliveiraMatos(result);
  canoAmores(result);
  voltaCalcadas(result);
  magalhaes532(result);
  conimbriga541(result);
  santana605(result);
  sousa608(result);
  teresa615(result);
  pina600(result);
  conchada588(result);
  hodart610(result);
  coelho622(result);
  rosas620(result);
  simoes659(result);
  alpoes674(result);
  campos668(result);
  cumeada670(result);
  bras689(result);
  joao692(result);
  deus611(result);
  moura587(result);
  junqueiro543(result);
  coelho592(result);
  wallColours(result);
  return result;
}

/** From how many storeys on a guess needs a neighbour as tall, and up to what size of house, m2. */
const TALL = 3, BLOCK = 600;
/**
 * The census says how many tall houses a block has, not which: a guess of four storeys and more for a house that leans on none as tall is most often the wrong house. Such a one
 * has three, or as many as the tallest it leans on. (Held against heights that are no data of ours, 26.12.2026: of 203 houses changed 183 came nearer to the truth, 5 went off.)
 * What the map gives, what was seen, and the great blocks stay. @template {{ floors: number, sure: boolean, size: number, m: number[], ring: number[][] }} T @param {T[]} all @returns {T[]}
 */
export function lowered(all) {
  const CELL = 40, key = (x, z) => `${Math.floor(x / CELL)},${Math.floor(z / CELL)}`, cells = new Map();
  for (const o of all) { const k = key(...o.m); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); }
  const off = ([x, z], [a, b], [c, d]) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(a + dx * t - x, b + dz * t - z); };
  const by = (p, ring) => ring.some((q, i) => off(p, q, ring[(i + 1) % ring.length]) < 0.8), touch = (a, b) => a.some((p) => by(p, b)) || b.some((p) => by(p, a));
  return all.map((o) => {
    if (o.sure || o.floors <= TALL || o.size >= BLOCK) return o;
    let most = TALL; const [i, j] = [Math.floor(o.m[0] / CELL), Math.floor(o.m[1] / CELL)];
    for (let a = i - 2; a <= i + 2 && most < o.floors; a++) for (let b = j - 2; b <= j + 2; b++) for (const n of cells.get(`${a},${b}`) ?? []) if (n !== o && n.floors > most && touch(o.ring, n.ring)) most = n.floors;
    return most < o.floors ? { ...o, floors: most } : o;
  });
}

/** The name of a street or the id of its line without small words, accents and years, to tell whether they are the same. @param {string} name */
export const streetKey = (name) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter((w) => w && !/^(d[aeo]s?|e)$/.test(w)).join('-');

/** Houses between two streets whose front no notebook has, and the street it is on: [number, middle of the outline, street]. The row between the Praca do Comercio and the
 * Rua Ferreira Borges had its fronts there till the paving of the square was drawn up to its walls, and these two turned round (dossiers/today/ferreira-borges, tickets 1064 and 1070). */
const FRONTS = [[6616, [-298.55, 70.7], 'rua-ferreira-borges'], [7160, [-297.8, 66.17], 'rua-ferreira-borges']];
/** Today's outlines with what was seen: `seen`: its storeys on both sides; `front`: its face; `on`: the street it looks at. @returns {(ReturnType<typeof readOutlines>[number] & { seen?: { up?: number, down?: number }, front?: import('../../lib/town/city.ts').HouseFront, on?: string })[]} */
export function seenOutlines(outlines = readOutlines(), rows = readSeen()) {
  const all = redated(outlines, outlineSeed);
  for (const { no, at, floors, kind, front, street } of rows) {
    const o = all[no]; if (!o || Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) > NEAR) continue;
    const { up, down } = floors ?? {};
    all[no] = { ...o, ...(up || down ? { floors: up ?? down, sure: true, seen: { ...(up ? { up } : {}), ...(down ? { down } : {}) } } : {}), ...(KINDS.includes(kind) ? { use: kind === 'house' || kind === 'shop' ? undefined : kind } : {}), ...(front ? { front } : {}), ...(street ? { on: streetKey(street) } : {}) };
  }
  for (const [no, at, street] of FRONTS) { const o = all[no]; if (o && !o.on && Math.hypot(o.m[0] - at[0], o.m[1] - at[1]) < 0.1) all[no] = { ...o, on: streetKey(street) }; }
  return lowered(all);
}

/** How many storeys a house has over the street its front stands on; where only one side was seen, that one. `rise`: how much higher the land is behind it than before it, m. @param {{ up?: number, down?: number }} seen @param {number} rise */
export const storeysSeen = ({ up, down }, rise) => rise > SLOPE ? down ?? up : up ?? down;
