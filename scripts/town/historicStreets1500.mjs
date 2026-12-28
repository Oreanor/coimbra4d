// Final surface only, downstream of plot placement, house heights and the
// earlier corner survey. The evidence and limits of each inference are in
// sites/catalog/facts/coimbra-1185-1500-32.md. Nothing here dates a doorstep.
import { courseOf, roomOf } from '../../lib/town/paving.ts';
import { fitted } from './widths.mjs';

// Each triple is a station in metres on the smoothed path and its two
// signed offsets. Keep the nominal width used for joins and curvature.
// A shoulder on an outside bend may extend beyond the nominal ribbon.
function section(s, rows) {
  const h=s.width/2;
  const old=s.room ?? [0,-h,h,+courseOf(s).length.toFixed(2),-h,h];
  const keep=Array.from({length:old.length/3},(_,i)=>old.slice(i*3,i*3+3));
  return {...s, room:[...keep.filter(p=>p[0]<rows[0][0]), ...rows,
    ...keep.filter(p=>p[0]>rows.at(-1)[0])].flat()};
}

// Alarcão 2009, figs. 2–3. Reserve the entire rectangle of the church,
// including the unexcavated parts. Round the turn outside it at no. 1.
export function adro(s) {
  return section(s,[
    [0,-.25,2.4],[3.1,-.25,2.4],[5.225,-.12,2.4],[7.262,.38,2.45],
    [9.059,1.38,2.45],[10.855,.09,2.45],[12.892,-.68,2.45],
    [20,-2.5,2.45],[25.8,-2.5,2.45],[26.8,-2.5,1.55],[30.7,-2.15,1.55],
    [33.7,-1.14,2.45],[37,.27,2.5],[40,-2.5,2.5],
    [42.653,-2.5,2.5],[44.984,-2.5,2.85],[47.013,-2.5,4],[49.042,-2.5,3.8],
    [51.374,-2.5,2.5],[55,-2.45,2.4],[60,-2.4,2.12],[68,-2.19,2.12],
    [73,-2.19,2.43],[76.3,-2.4,2.43],
  ]);
}

// Map of 1857, MNMC, reproduced by Rossa, p. 428 and Calmeiro, fig. 25.
// The old street bowed west of the projected line here. The exact return
// to the north, widths and the use of this line in 1185 are conjectures.
function coruche(s) {
  // Keep the entire inherited frontage of 1820029157 on the southern tangent.
  const line=[...s.line.slice(0,3),[-282.23529,-76],[-288.8,-95],[-288.8,-101],
    [-286.25,-108],[-287.375,-114],...s.line.slice(4)];
  // The revised alignment replaces the whole profile from station 16.
  // Additional fitted stations at the new houses on the bend must not
  // precede station 16 or the offsets will run backwards along the road.
  const approach = s.room.filter((_,i)=>s.room[i-i%3]<16);
  return {...s,line,room:[...approach,
    16,-2.25,2.25,17.4,-2.17,2.17,39.2,-2.17,2.17,44.35,-2.25,2.25,
    62.189,-1.55,1.55,69.789,-1.55,1.55,78.639,-2.25,2.25,84.739,-2.25,2.25,
    85.739,-2.16,2.16,97.939,-2.12,2.12,155.319,-2.12,2.12]};
}

// Only continue the upper end towards Santiago. Do not copy the approach
// to the bridge, the pavement or the 1500 section to the earlier road.
function francos(s) {
  return section({...s,line:[[-284.4,-37.6],...s.line]},[
    [0,-2.5,2.5],[5,-2.5,2.5],[6,-2.5,1.85],[7.35,-2.5,1.85],
    [9.54,-2.45,2.46],[14,-2.45,2.46],[24,-2.45,2.45],[42,-2.45,2.45],[52,-2.5,2.5],
    [83,-2.5,2.5],[85,-2.5,2.46],[114,-2.5,2.46],[116,-2.5,2.5],
    [156,-2.5,2.5],[158,-2.5,2.46],[165,-2.5,2.46],[167,-2.46,2.46],
    [175,-2.46,2.5],[177,-2.5,2.5],
  ]);
}

export function calcada(s,houses) {
  // Rossa p. 439 places the average just below 9 m. Use 8.8 m as an
  // envelope, fit it between the existing walls, reserve 12 cm per side
  // for interpolation between samples and retain the neck at Santiago.
  const [profile]=fitted([{...s,width:8.8}],houses,1500);
  const room=profile.room.map((x,i)=>i%3===0?x:+(x-Math.sign(x)*.12).toFixed(2));
  return section({...s,room},[[0,-3.25,3.25],[11,-3.25,3.25]]);
}

// Corners of adjoining plots which fell through the metre sampling
// interval. Clip only their side of the band, including intervening knots.
function trim(s,sign,start,stop,max) {
  const limits=roomOf(s), h=s.width/2;
  const cuts=[start-1,start,stop,stop+1,...(s.room??[]).filter((v,i)=>i%3===0 && v>start-1 && v<stop+1)];
  return section(s,[...new Set(cuts)].sort((a,b)=>a-b).map(v=>{
    const {mid,share}=limits?.(v)??{mid:0,share:1};
    const pair=[mid-share*h,mid+share*h], k=sign===1?1:0;
    const weight=Math.min(v-start+1,stop+1-v,1);
    pair[k]-=sign*Math.max(0,sign*pair[k]-max)*weight;
    return [v,...pair.map(x=>+x.toFixed(6))];
  }));
}

// Goullard and the local inventories constrain these to be bent passages.
// Only the model fixes these offsets. No change to a wall or centreline.
function shoulder(s) {
  const h=s.width/2;
  switch (s.id.replace(/-\d+$/,'')) {
    case 'beco-da-amoreira':
      if (s.from===1070) s=trim(trim(s,1,31.5,33,1),-1,31,38,1.46);
      s=trim(s,-1,40,42,.96);
      return section(s,[[12.265,-1.5,.4],[12.98,-1.5,.4],[13.55,-1.5,1.33],
        [14.5,-1.5,1.94],[15.42,-1.5,1.28],[16.42,-1.5,1.11],[17.42,-1.5,1.22]]);
    case 'rua-guilherme-moreira':
      s=h===3?trim(s,-1,22,45,2.96):trim(s,-1,52,58,2.21);
      s=trim(s,-1,110,112,2.05);
      return section(s,[[79.705,-h,h],[81.343,-h-.55,h],[82.926,-h-.55,h],[84.564,-h,h]]);
    case 'travessa-do-cabido':
      if (s.from===1100) s=trim(s,-1,10,13,.68);
      s=trim(s,-1,19,22.5,.6);
      return section(s,[[43.676,-1,1],[44.642,-1,1.4],[45.437,-1,1.95],[46.131,-1,1.85],
        [46.826,-1,1.32],[47.621,-1,1.04],[48.587,-1,1]]);
    default: return s;
  }
}

function surveyStreet(s,year,houses) {
  if (year!==1185 && year!==1500) return s;
  let v;
  switch(s.id) {
    case 'adro-de-baixo-1150': v=adro(s); break;
    case 'rua-visconde-da-luz-900':
    case 'rua-visconde-da-luz-1210': v=coruche(s); break;
    case 'rua-ferreira-borges-900': v=francos(s); break;
    case 'rua-ferreira-borges-1392': v=calcada(s,houses); break;
    default: v=shoulder(s);
  }
  return v===s ? s : {...v,source:s.source+' / conjectural reconstruction, coimbra-1185-1500-32.md'};
}

// See coimbra-1185-1500-24.md. These are signed offsets from the existing
// course in metres. Only the model places these corners. The archive dates
// later realignments and does not give a medieval road width.
function archiveStreet(s,year) {
  if(year!==1185 && year!==1500) return s;
  let v;
  switch(s.id.replace(/-\d+$/,'')) {
    case 'rua-dos-apostolos':
      v=section(s,[[10,-1.96,1.96],[15,-1.73,2.19],[21,-1.34,2.58],
        [26.5,-.88,3.04],[34,-1.96,1.96]]);
      break;
    case 'rua-do-norte':
      v=section(s,[[60,-1.96,1.96],[63,-2.04,1.88],[67,-2.58,1.34],
        [72.8,-3.88,.04],[76.5,-1.96,1.96]]);
      break;
    case 'rua-de-sao-cristovao':
      v=section(s,[[30,-2.21,2.21],[33,-.62,3.80],[44,-.53,3.89],
        [46,-1.4,3.40],[48.9,-1.1,2.25]]);
      break;
    case 'rua-ferreira-borges':
      if(year!==1185) return s;
      v=section(s,[[64,-2.46,2.46],[70,-2.93,1.99],[80.4,-3.04,1.88],[87,-2.46,2.46]]);
      break;
    default: return s;
  }
  // Leave the original bends intact. Reserve space for interpolation
  // between samples on the two streets with very close opposite walls.
  const margin=s.id.startsWith('rua-do-norte-') ? .11:s.id.startsWith('rua-de-sao-cristovao-') ? .14:0;
  if(margin) v.room=v.room.map((x,i)=>i%3===0?x:+(x+(i%3===1?margin:-margin)).toFixed(3));
  return {...v,source:v.source+' / conjectural reconstruction, coimbra-1185-1500-24.md'};
}

export function historicStreet(s,year,houses) {
  const street=frontageStreet(archiveStreet(surveyStreet(s,year,houses),year),year);
  return forecourts(street,year);
}

// Conjectural open space, not surveyed boundaries. See the two detailed
// sections and the rejected alternatives in coimbra-1185-1500-14.md.
function forecourts(s,year) {
  if(year!==1185 && year!==1500) return s;
  let v;
  if(s.id==='praca-8-de-maio-1131') {
    // Follow the recessed wall at the north-west corner, then return
    // short of the house that still occupies the corner in 1185.
    v={...s,line:[...s.line,[-299.38,-237.56],[-301.89,-242.15],[-299.03,-242.35]]};
  } else if(s.id.startsWith('couraca-de-lisboa-')) {
    // Keep the edge along the fortifications. The opposite shoulder
    // meets the later side lane without extending that lane into 1185.
    const h=s.width/2;
    // Keep the original end station. An extra rounded cut at the tip
    // would move the outline at the far end of the street.
    const base=s.room?s:{...s,room:[0,-h,h,courseOf(s).length,-h,h]};
    const room=roomOf(base);
    // At both ties retain the interpolated edge, including the slight
    // taper of the later road. Do not straighten it beyond this stretch.
    const tie=at=>{
      const {mid,share}=room(at);
      return [at,mid-h*share,mid+h*share];
    };
    v=section(base,[tie(270),[277,-h,3.8],[284,-h,5.75],tie(287)]);
  } else return s;
  return {...v,source:v.source+' / conjectural reconstruction, coimbra-1185-1500-14.md'};
}

// See coimbra-1185-1500-17.md. Recorded names and neighbours constrain
// the choice of route. The distances below come only from the model.
function frontageStreet(s,year) {
  if(year!==1185 && year!==1500) return s;
  let v;
  if(s.id==='rua-ferreira-borges-900' && year===1185) {
    // At Portagem keep the narrow 4.92 m course, including the turn
    // towards the bridge. Do not copy the wider late Calçada.
    v=section(s,[[196,-2.46,2.46],[201,-2.75,2.17],[206,-3.6,1.32],
      [211,-4.65,.27],[219,-2.46,2.46]]);
  } else if(s.id.startsWith('rua-joaquim-antonio-de-aguiar-')) {
    // Clip the inside of the tight return, leaving room on its outside.
    v=section(s,[[2,-1.75,1.75],[4.5,-1.55,3.21],[6.8,-.32,3.21],
      [7.7,-.32,2.48],[8.6,-.85,2.06],[10,-1.6,1.6],[12,-1.75,1.72]]);
    // Reserve 12 cm per side between sampled walls. The second inner
    // bend higher up also needs clearance to avoid a folded polygon.
    v.room=v.room.map((x,i)=>{
      const side=i%3, station=v.room[i-side];
      if(!side || station<12) return x;
      const edge=+(x-Math.sign(x)*.12).toFixed(3);
      return side===2 && station>=156 && station<=181 ? Math.min(1.09,edge) : edge;
    });
  } else return s;
  return {...v,source:v.source+' / conjectural reconstruction, coimbra-1185-1500-17.md'};
}
