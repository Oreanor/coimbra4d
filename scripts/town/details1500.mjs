// Specific adjustments after the repeatable 315-case review. The house
// reference and the input to the next date must keep the original plans.
import { readFileSync } from 'node:fs';
import { historicStreet } from './historicStreets1500.mjs';
import { drawnGround } from './ground.mjs';
import { footOf } from './widths.mjs';
import { courseOf, roomOf } from '../../lib/town/paving.ts';

const rows = JSON.parse(readFileSync(new URL('../../data/medieval-details.json', import.meta.url), 'utf8'));
export const details = new Map(rows.map(d => [d.year + '/' + d.seed, d]));
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const fits = (h,p) => h.w===p.w && h.d===p.d && h.floor===p.floor && same(h.at,p.at) && same(h.outline,p.outline);
export function beforeDetail(h,year) {
  const d=details.get(year+'/'+h.seed);
  if (!d || !fits(h,{...d.before,...d.patch})) return h;
  const old={...h,...d.before};
  for (const k of ['outline','open','room','land','medievalEntry']) if (!(k in d.before)) delete old[k];
  return old;
}

// The two Roman rectangles already intersect by 5.64 mm. Only the built
// face of 1013730996 in 1185 stops at edge 1–2 of 1457093996. Its inherited
// rectangle is still the input for the land register and for the next date.
const joint = (h,d) => d.key===45 && d.year===1185 && h.seed===1013730996 &&
  h.plot1000?.seed===h.seed && h.plot1000.part===0 && h.turn===303.9;
export function inheritedPlan(h) {
  const d=details.get('1185/'+h.seed);
  return footOf(d && joint(h,d) ? beforeDetail(h,1185) : h);
}

export function detailHouses(houses,year,ground,sampleWalls) {
  if (year!==1185 && year!==1500) return houses;
  const drawn=drawnGround(ground);
  return houses.map(h=>{
    const d=details.get(year+'/'+h.seed);
    if (!d || (h.plot1000 && !joint(h,d)) || !fits(h,d.before)) return h;
    return sampleWalls({...h,...d.patch},drawn);
  });
}

// The squares are guesses. Keep the two outlines distinct. Neither should
// cover a doorway. Only edit the drawn paving, never use it to seed the lots.
export function detailStreets(streets,year,houses) {
  if (year!==1185 && year!==1500) return streets;
  return streets.map(s=>{
    // Keep the 1185 stair span through the bend. The 6 m envelope cut
    // through the shop before the landing. The historic width is unknown.
    if (s.id==='rua-de-quebra-costas-1400')
      return {...s,width:4.5,source:s.source+' / conjectural width at 1500, see coimbra-1185-1500-56.md (26)'};
    if (s.id==='praca-do-comercio-1000') {
      const [a,b,c,,e]=s.line;
      return {...s,line:[a,b,c,[-306,32],[-306,38.2],e,[-327.85,8],[-329.4,-2.5]]};
    }
    if (s.id==='praca-do-comercio-1500')
      return {...s,line:[...s.line.slice(0,6),[-303.85,32],[-304.45,39],...s.line.slice(6)]};
    return historicStreet(atCorner(s),year,houses);
  });
}

// Street paving occasionally crossed a corner between metre-spaced samples.
// Limit just the affected edge (station in metres along the baked line).
// Preserve the centreline, junctions and opposite edge. All limits are
// conjectural. They do not enter parcel placement or any other date.
const limits = {
  'travessa-adelino-veiga': [1, 45, 47, 48.6, 49.2, 1.22],
  'beco-da-amoreira': [1, 18, 19.3, 24.2, 25, 1.17],
  'rua-eduardo-coelho': [-1, 28, 29, 34.2, 35, .97],
  'caminho-da-runa': [1, 4, 5.2, 8, 11, 1.45],
  'rua-das-esteirinhas': [1, 49.2, 50.25, 50.8, 51.6, .65],
  'travessa-do-cabido': [1, 51.5, 52.2, 59.3, 60, .91],
  'travessa-da-couraca-de-lisboa': [-1, 49.6, 50.2, 50.7, 51.3, 1.54],
  'travessa-do-loureiro': [-1, 7.5, 7.95, 8.3, 8.8, .06],
  'rua-do-corpo-de-deus': [-1, 282, 282.8, 283.6, 284.6, 1.39],
  'rua-visconde-da-luz': [1, 4.7, 5.2, 5.7, 6.4, 2.08],
};
function taper(way,[side,a,b,c,d,limit]) {
  const edge=roomOf(way), half=way.width/2;
  const cuts=way.room?.filter((_,i)=>!(i%3)) ?? [0,+courseOf(way).length.toFixed(2)];
  const stations=[...new Set([...cuts,a,b,c,d])].sort((x,y)=>x-y);
  const room=stations.flatMap(s=>{
    const {mid,share}=edge?.(s)??{mid:0,share:1};
    const pair=[mid-half*share,mid+half*share], k=side>0?1:0;
    const t=Math.max(0,Math.min(1,(s-a)/(b-a),(d-s)/(d-c)));
    if (t && side*pair[k]>limit) pair[k]+=(side*limit-pair[k])*t;
    return [s,...pair.map(x=>+x.toFixed(6))];
  });
  return {...way,room};
}
export function atCorner(s) {
  if(s.id==='praca-8-de-maio-1131')
    return {...s,source:s.source+' / conjectural west edge, coimbra-1185-1500-36.md (17)',line:[...s.line.slice(0,7),[-306.95,-179],[-307.14,-184.95],[-308.6,-194.3],...s.line.slice(8)]};
  const name=s.id.replace(/-\d+$/,'');
  if (!limits[name]) return s;
  s=taper(s,limits[name]);
  if (name==='rua-eduardo-coelho') s=taper(s,[-1,38.2,38.75,39.1,39.7,.9]);
  if (name==='beco-da-amoreira') s=taper(s,[-1,20,21,26,27,1.46]);
  if (name==='rua-das-esteirinhas') s=taper(s,[-1,50.2,50.6,51,51.6,.93]);
  return {...s,source:s.source+' / conjectural paving edge, coimbra-1185-1500-36.md'};
}
