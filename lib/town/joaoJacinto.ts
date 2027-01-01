import { onFloor } from './sameFloor.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Modern Loureiro lanes and Rua João Jacinto. The measured joins and the
// tentative CMC address sequence depend on the exact order of these edges.
const lots = new Map<number, [number, number, number, number[][]]>([
  [507091899, [3825, 65.97, 3, [[-167.7,-108.8],[-170.9,-103.3],[-154.5,-96],[-151.7,-99.6],[-156.7,-103.7]]]],
  [1957864136, [3114, 90.36, 3, [[-63.2,-88.2],[-61.9,-99.6],[-66.4,-100.1],[-66,-102.4],[-71.5,-103.7],[-73.3,-87.3]]]],
  [794371769, [3992, 73.14, 3, [[-90.6,-160.3],[-95.2,-150.7],[-93.8,-149.8],[-83.3,-150.3],[-80.1,-156.6]]]],
  [797348563, [4013, 69.06, 3, [[-160.8,-87.3],[-154.5,-96],[-162.7,-99.6],[-169,-87.8],[-163.1,-86.4]]]],
  [1210229718, [4391, 87.57, 5, [[-43.2,-48.6],[-35,-46.7],[-34.1,-50.4],[-35.9,-50.8],[-33.1,-58.1],[-40.4,-60.4]]]],
  [1909643153, [5023, 89.21, 2, [[-65.5,-70],[-66.4,-78.2],[-73.3,-78.7],[-74.6,-69.5],[-67.8,-69.1]]]],
  [1799486855, [6256, 71.14, 2, [[-151.7,-99.6],[-147.2,-105.6],[-152.2,-109.7],[-156.7,-103.7]]]],
  [1562329972, [6409, 72.52, 2, [[-143.1,-110.6],[-138.5,-116.1],[-143.1,-120.2],[-148.1,-114.7]]]],
  [1636531542, [6657, 88.59, 4, [[-47.3,-49.9],[-43.6,-54.5],[-52.3,-59.5],[-53.7,-56.8]]]],
  [412799401, [6677, 72.24, 2, [[-147.2,-105.6],[-143.1,-110.6],[-148.1,-114.7],[-152.2,-109.7]]]],
  [67875291, [7076, 70.28, 2, [[-104.3,-162.1],[-105.2,-158.9],[-107.9,-158],[-104.7,-149.3],[-103.8,-149.8],[-102.5,-162.1]]]],
  [362827854, [7262, 73.09, 2, [[-138.5,-116.1],[-133,-122.4],[-135.3,-124.7],[-141.7,-119.2]]]],
  [706007128, [7265, 85.86, 3, [[-65.5,-67.3],[-71.9,-66.8],[-71,-61.8],[-64.6,-62.2]]]],
  [41929119, [7581, 88.42, 3, [[-60.1,-68.2],[-65.5,-67.3],[-64.6,-62.2],[-60.1,-62.7]]]],
]);

const colours = new Map([
  [7265,'limeSmoke'], [7581,'limeOld'],
  [4013,'yellow'], [6256,'blue'], [6677,'rose'], [6409,'white'], [7262,'white'],
]);

function facade(no:number, floor:number, length:number): Hole[] {
  const window = (x:number):Hole => ({
    u:(x-.5)*length, half:.5, pane:'casement', y0:.83, y1:2.16, transom:no!==4013,
  });
  const door = (x:number):Hole => ({
    ...window(x), pane:'door', y0:0, y1:2.24, surveyedEntry:true,
  });
  // North walls facing Rua do Loureiro across from the Beco entrance.
  // Even-side CMC pp. 12–14 and Commons, August 2025, photos 13 and 17.
  if (no===7265) {
    if (!floor) return [
      {...window(.18),transom:false,half:.44,y0:1.04,y1:2.15},
      {...door(.49),half:.46},{...door(.83),half:.46},
    ];
    if (floor===3) return [{...window(.52),transom:false,y0:.58,y1:1.76}];
    return [.26,.74].map((x):Hole=>({...window(x),transom:false,pane:'sash',grid:[3,4]}));
  }
  if (no===7581) {
    if (!floor) return [
      {...door(.24),transom:false,colour:'timber'},
      // The pavement at the garage centre is 0.84 m below the house datum.
      {...door(.66),transom:false,blind:true,colour:'doorRed',half:1.24,y1:1.32},
    ];
    if (floor===1) return [
      {...window(.24),transom:false,pane:'plain',half:.48,y0:.12,y1:1.92},
      {...window(.66),transom:false,half:.84,y0:.89,y1:2.05},
    ];
    return [.24,.66].map(x=>({...window(x),transom:false,half:.61,y1:2.03}));
  }
  if (no===4013) {
    // Commons 2025, photos 17 and 21. One gridded stair light rises
    // through the upper floors. Its narrow middle joint follows the bars.
    const light:Hole={...window(.88),half:.42,pane:'plain',own:true,
      curtain:{span:[.84,.92],panes:2,blockRows:5,frame:'timberDark',
        height:floor===1 ? [.09,1] : [0,.83]}};
    const bays=[.13,.38,.63].map((x):Hole=>floor ? window(x) :
      {...window(x),frame:'timberDark',grid:[2,4]});
    return [...bays,floor ? light : door(.88)];
  }
  if (no===6256) return [.17,.5,.83].map(x=>
    !floor && x===.83 ? door(x) : {...window(x),transom:false});
  if (no===7262 && floor) return [.25,.75].map(x=>({...window(x),pane:'sash',transom:false}));
  if (floor) return [.17,.5,.83].map(window);
  if (no===7262) return [window(.17),door(.5),window(.83)];
  if (no===6409) return [door(.17),window(.5),door(.83)];
  return [window(.17),window(.5),door(.83)];
}

export function jacinto(h:House, look:Look):Look {
  // Paço do Conde, yard 6698. Three transverse strips recur on both
  // CMC flights above the single low plane measured between taller roofs.
  if (h.seed===1666770633 && onFloor(h,19.01) && h.floors===5 && !h.lidar &&
      !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===4 && h.outline.every(([x,z],i)=>{
        const [u,v]=[[-413.5,-38.5],[-409.4,-39.9],[-413.5,-49.9],[-416.7,-48.1]][i];
        return x===u && z===v;
      })) return {...look,floors:[2.64],chimneys:0,dormer:false,jetty:0,tileLip:0,
        roof:{...look.roof,form:'eaves',tile:'lead',compound:{
          slopes:[[-.13131,.06137,22.366]],groups:[[0]],
          panels:[3.8,5.82,7.84].map(v=>({kind:'skylight' as const,
            corner:[-410.33-.323*v,-39.58-.946*v],across:[-.32,-.94],up:[-2.91,.99]})),
        }}};
  // Travessa da Esperança, 2376. At the bend the street is 9.74 m
  // below the eaves. Three storeys are inferred; the roof is measured.
  if (h.seed===1202516979 && onFloor(h,72.17) && h.floors===2 && !h.lidar &&
      !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===5 && h.outline.every(([x,z],i)=>{
        const [u,v]=[[-98.4,-148.9],[-90.2,-167.6],[-102,-169.9],[-103.8,-149.8],[-103.4,-148.9]][i];
        return x===u && z===v;
      })) return {...look,floors:[3.42,3.2,3.08],chimneys:0,dormer:false,jetty:0,
        tileLip:[0,2,4],
        holes(s,i,l) {
          const row=look.holes(s,i,l);
          // 7076 reaches the back wall only south of the first 7.8 m.
          return s.edge===2 && i<2 ? row.filter(o=>o.own || o.u+o.half<7.8-l/2) : row;
        },
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[[-.30793,-.13482,81.914],[.33492,.0494,84.252],[0,-.52,82.08]],
          groups:[[0,1,2]],caps:[
            {ring:[[-99.89,-159.02],[-96.48,-158.38],[-96.3,-159.34],[-99.71,-159.98]],
              plane:[0,0,84.74],chimney:true},
            {ring:[[-103.09,-154.45],[-102.58,-154.4],[-102.43,-156.09],[-102.94,-156.14]],
              plane:[0,0,83.5],chimney:true,inferred:true},
          ],
        }}};
  const lot=lots.get(h.seed);
  if (!lot || h.front || h.streetWalls || h.courts || h.towers || !h.outline) return look;
  const [no,base,count,ring]=lot;
  if (!onFloor(h,base) || h.floors!==count || h.outline.length!==ring.length ||
      h.outline.some(([x,z],i)=>x!==ring[i][0] || z!==ring[i][1])) return look;

  const wall=colours.get(no);
  const result:Look={...look,holes(side,i,l) {
    const k=side.edge;
    if (no===3825 && k===2 && i===1) {
      return [{u:-.25*l,half:.52,y0:.08,y1:2.52,pane:'door',surveyedEntry:true},
        {u:.25*l,half:.49,y0:1.26,y1:2.52,pane:'casement',frame:'white',
          cellarLight:{half:.33,y0:.50,y1:.94}}];
    }
    // CMC João Jacinto 1, 3 and 5 show both ends of this single rail.
    // The lower Beco frontage has its own separate balconies.
    if (no===3825 && k===2 && i===2) {
      const reach=l/2-.12;
      return [-.27,.27].map((x,j):Hole=>({
        u:x*l,half:.51,y0:.04,y1:2.22,pane:'casement',
        ...(j===0 ? {balcony:'iron',rail:[-reach,reach]} : {}),
      }));
    }
    if (wall && k===0) return facade(no,i,l);
    // Keep windows above the adjoining roof, including the fifth floor on 4391.
    if (k===2 && ([4013,5023,7076,7265,7581].includes(no) ||
      ((no===3114 || no===6657) && i<2) || (no===4391 && (i===1 || i===2)))) return [];
    if ((k===3 && no===3992) || (k===4 && no===7076)) return [];
    return look.holes(side,i,l);
  }};
  if (!wall) return result;
  if (no===7265) result.floors=[2.7,2.52,2.52,2.1];
  return {...result,wall,low:undefined,band:'stone',base:['stoneOld',.43],frame:'white',
    wide:.095,seenDoors:'pavement',generatedWindows:false,jetty:0,setback:false};
}

// The baked 78.2 m flat roof is near the ridge. The DGT cross-section
// falls to 77.3–77.5 m at the street. CMC p. 5 shows the tiled eave.
export function jacintoRoof(h:House, look:Look):Look {
  // Beco das Condeixeiras 3983. Keep the two baked slopes. The two
  // shallow projections on the west pitch recur in both CMC flights.
  if (h.seed===1171097417 && onFloor(h,76.16) && h.floors===4 &&
      h.lidar?.planes?.length===2 && h.lidar.eaves===87.83 && h.lidar.ridge===91.02 &&
      !h.lidar.parts && !h.lidar.compound && !h.lidar.parapets &&
      !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===4 && h.outline.every(([x,z],i)=>{
        const [u,v]=[[-32.7,5.3],[-32.2,-3],[-43.2,-4.3],[-43.6,6.2]][i];
        return x===u && z===v;
      })) return {...look,chimneys:0,roof:{...look.roof,compound:{
        slopes:h.lidar.planes,groups:[[0,1]],caps:[
          {ring:[[-43.1,-2.62],[-42.51,-2.59],[-42.47,-3.39],[-43.06,-3.42]],
            plane:[0,0,90.14],chimney:true},
          {ring:[[-41.87,-.77],[-40.19,-.75],[-40.18,-1.92],[-41.86,-1.94]],
            plane:[.172,0,91.48],tiled:true},
          {ring:[[-41.87,4.87],[-40.19,4.89],[-40.18,3.72],[-41.86,3.7]],
            plane:[.172,0,91.48],tiled:true},
        ],
        panels:[{kind:'skylight',corner:[-35.28,.43],across:[0,-.51],up:[-.58,0]}],
      }}};
  // Travessa do Loureiro 4391. CMC 2024 and DGT LO-175361 show a
  // shallow tiled dormer on each pitch. The northern stack stands on
  // the raised roof, so keep its footprint out of the plane cutouts.
  if (h.seed===1210229718 && onFloor(h,87.57) && h.floors===5 &&
      h.lidar?.eaves===100.1 && h.lidar.ridge===102.4 &&
      !h.lidar.parts && !h.lidar.planes && !h.lidar.compound && !h.lidar.parapets &&
      !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===6 && h.outline.every(([x,z],i)=>{
        const p=lots.get(h.seed)![3][i];
        return x===p[0] && z===p[1];
      })) return {...look,wall:'limeOld',floors:[3.14,2.8,2.72,2.72],
        // Four storeys in CMC 2008, São Salvador p. 4 (ticket 401): a door between two windows
        // and three rows of three on the street. Door 11 is one storey up, on the short
        // return beside the terrace. The wall facing 6173 had an invented window.
        second:s=>s.edge===2,opposite:()=>({look:{...look,wall:'limeOld',holes:()=>[]},offset:0}),raisedEaves:{2:100.1},
        holes(s,i,l) {
          if (s.edge===2) return [];
          if (s.edge===1) return i===1 ? [{u:0,half:.46,y0:.05,y1:2.15,pane:'door',balcony:'iron',surveyedEntry:true}] : [];
          if (s.edge===0) return [-.31,0,.31].map((x,j):Hole=>i || j!==1
            ? {u:x*l,half:.5,y0:.85,y1:i===3 ? 2.2 : 2.25,pane:'casement'}
            : {u:x*l,half:.55,y0:0,y1:2.2,pane:'door'});
          return look.holes(s,i,l).map(o=>i===3 ? {...o,y1:Math.min(o.y1,2.2)} : o);
        },
        chimneys:0,dormer:false,jetty:0,tileLip:[0,4],
        roofStack:{edge:4,at:.65,inset:1.84,vented:{width:.52,depth:1.05,cap:102.35}},
        roof:{...look.roof,form:'eaves',tile:'tile',compound:{
          slopes:[[.131,-.565,98.95],[-.16528,.52458,105.603]],groups:[[0,1]],
          caps:[
            {ring:[[-38.306,-47.794],[-37.52,-51.185],[-40.735,-51.929],[-41.52,-48.539]],
              plane:[.06095,-.26303,100.16],dormer:true},
            {ring:[[-38.924,-59.421],[-39.84,-56.511],[-36.74,-55.534],[-35.823,-58.444]],
              plane:[-.08414,.26706,103.35],dormer:true},
            {ring:[[-41.266,-56.94],[-41.503,-56.187],[-40.75,-55.949],[-40.512,-56.703]],
              plane:[0,0,103.42],chimney:true},
          ],
          panels:[
            {kind:'skylight',corner:[-42.31,-50.28],across:[.55,.13],up:[.16,-.69]},
            {kind:'skylight',corner:[-37.05,-49.06],across:[.55,.13],up:[.16,-.69]},
            {kind:'skylight',corner:[-35.1,-55.97],across:[-.52,-.16],up:[-.21,.67]},
            {kind:'skylight',corner:[-36,-54.33],across:[-.83,-.26],up:[-.24,.76]},
          ],
        }}};
  // Loureiro 28–30. LO-175361 has a ridge running into the block.
  // The wall stops below the lower of the two verges. The single attic
  // light in CMC p. 12 is centred approximately below their intersection.
  if (h.seed===706007128 && onFloor(h,85.86) && h.floors===3 &&
      h.lidar?.eaves===95.7 && h.lidar.ridge===97.2 && !h.lidar.parts &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parapets &&
      !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===4 && h.outline.every(([x,z],i)=>{
        const p=lots.get(h.seed)![3][i];
        return x===p[0] && z===p[1];
      })) return {...look,floors:[2.85,2.78,2.78],
        measuredGableLight:{edge:0,at:.62,half:.46,sill:.34,height:1.08},
        roof:{...look.roof,form:'eaves',planes:[
          [-.63197,.17148,94.292],[.53410,-.12719,99.223],
        ]}};
  // Give the uphill entrance its headroom without changing the measured eave.
  if (h.seed===797348563 && onFloor(h,69.06) && h.lidar?.eaves===77.05 &&
      h.lidar.ridge===79.66 && h.floors===3 && !h.front && !h.streetWalls && !h.courts && !h.towers &&
      h.outline?.length===5 && h.outline.every(([x,z],i)=>{
        const p=lots.get(h.seed)![3][i];
        return x===p[0] && z===p[1];
      })) return {...look,floors:[3.26,2.38,2.35],
        // João Jacinto photo 21 and DGT LO-174361, 7.67–8.58 m along the eave.
        roofStack:{edge:0,at:.756,inset:1.13,vented:{width:1.04,depth:.43,cap:79.61}}};
  if (h.seed!==1799486855 || h.lidar?.eaves!==78.2 || h.lidar.ridge!==78.2 ||
      h.lidar.parts || h.lidar.planes || h.lidar.compound || h.lidar.parapets ||
      !onFloor(h,71.14) || h.floors!==2 || h.front || h.streetWalls || h.courts || h.towers ||
      h.outline?.length!==4 || h.outline.some(([x,z],i)=>{
        const p=lots.get(h.seed)![3][i];
        return x!==p[0] || z!==p[1];
      })) return look;
  return {...look,floors:[3.26,3],parapet:false,terrace:false,
    roof:{form:'eaves',rise:1.05,pitch:.32,over:.22,tile:'tile'}};
}
