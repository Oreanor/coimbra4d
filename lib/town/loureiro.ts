import { onFloor } from './sameFloor.ts';
import type { CompoundRoof, House } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Rua do Loureiro, 2026 only. See dossiers/today/rua-do-loureiro for
// the tentative CMC address sequence and the measured changes in roof level.
// Edge indices and exposed bays are specific to these footprints.
const lots = new Map<number, [number, number, number, number[][]]>([
  [1564685402, [503, 70.19, 3, [[-146,-99.3],[-156,-82.4],[-154.9,-81.8],[-156.7,-78.2],[-161.3,-80],[-163.6,-69.1],[-151.3,-66.3],[-144,-67.7],[-143.1,-76.4],[-134.8,-93.7]]]],
  [92465087, [1883, 67.38, 2, [[-161.2,-80.2],[-176.7,-84.3],[-180.4,-69.5],[-163.6,-69.1]]]],
  [736783326, [3189, 78.36, 3, [[-103.8,-70.5],[-118.9,-71.9],[-118,-66.3],[-117.1,-64.1],[-115.7,-64.1],[-115.2,-63.2],[-113.9,-63.6],[-111.1,-58.6],[-110.2,-59.5],[-103.4,-60.9]]]],
  [1498452508, [3534, 90.54, 3, [[-50.5,-66.3],[-38.6,-61.3],[-35.4,-70.9],[-43.6,-75.5],[-47.3,-71.4]]]],
  [677454327, [3892, 93.58, 3, [[6.5,-54],[-4.4,-55.9],[-5.3,-45.8],[5.6,-44.9]]]],
  [1645710753, [5657, 93.72, 4, [[-3.5,-57.2],[-0.3,-57.2],[0.6,-67.7],[2.9,-67.7],[2.9,-72.7],[-0.3,-73.2],[-0.8,-70],[-3,-69.5]]]],
  [1807776070, [6374, 90.48, 3, [[-42.6,-60.6],[-49.5,-63.8],[-52.3,-59.5],[-43.6,-54.5]]]],
  [1404589845, [6488, 93.78, 4, [[-0.3,-57.2],[3.8,-56.8],[4.7,-68.2],[0.6,-67.7]]]],
  [1667884079, [6496, 82.87, 2, [[-82.9,-69.5],[-94.7,-70],[-93.3,-65.9],[-81.9,-65.9]]]],
  [670556800, [6898, 93.51, 4, [[-13.1,-58.6],[-6.7,-57.7],[-6.2,-63.6],[-12.6,-64.5]]]],
  [1506459208, [7687, 89.74, 2, [[-54.1,-65.4],[-60.1,-68.2],[-60.1,-62.7],[-59.1,-63.2],[-56.9,-60.9]]]],
  [1290470720, [4487, 93.57, 3, [[-4.4,-55.9],[-12.6,-56.8],[-14.4,-47.2],[-5.3,-45.8]]]],
  [244272766, [5521, 92.93, 2, [[-12.6,-56.8],[-19,-57.2],[-19.9,-47.6],[-14.4,-45.8]]]],
  [495015184, [7583, 93.64, 3, [[-6.7,-57.7],[-3.5,-57.2],[-3,-66.3],[-5.8,-66.3]]]],
]);

// West to east on each side of the street. The measured houses get their
// final floor heights from the LiDAR eaves in plan().
const heights = new Map<number,number[]>([
  [5521,[3.36,3.2,3.11]], [4487,[3.3,3.06,2.97]], [3892,[3.62,3.28,3.21,3.11]],
  [6898,[3.21,2.96,2.82]], [7583,[2.65,2.45,2.45,2.45,2.45]],
  [5657,[3.25,3,3,2.91]], [6488,[3.35,3.15,3.28,3.04]],
]);

function facade(no:number, floor:number, length:number): Hole[] {
  const bay = (x:number,pane:Hole['pane']='sash',half=.45,y0=.8,y1=2.16):Hole =>
    ({u:(x-.5)*length,pane,half,y0,y1});
  const door = (x:number,half=.5):Hole => ({...bay(x,'door',half,0,2.19),surveyedEntry:true});
  const bars = (x:number,half=.43):Hole => ({...bay(x,'casement',half,.89,1.94),grille:'grid'});
  const pair = (kind:Hole['pane']='sash') => [.26,.74].map(x=>bay(x,kind,.4));
  const balcony = ():Hole[] => {
    const half = Math.min(.47,length*.13), reach=length*.24+half+.14;
    // Only the first door owns the shared slab and railing.
    return [{...bay(.26,'casement',half,.03,2.13),balcony:'iron',rail:[-reach,reach]},
      bay(.74,'casement',half,.03,2.13)];
  };
  switch (no) {
    case 5521: // 52–54
      return !floor ? [door(.14),bars(.38),bars(.62),door(.86)] : pair(floor===1?'sash':'casement');
    case 4487: // 56
      return !floor ? [door(.14,.64),bars(.4),bars(.64),bars(.88,.29)] :
        [.17,.5,.83].map(x=>bay(x));
    case 3892: // 58–60
      if (!floor) return [door(.14),bars(.38,.31),door(.62),bars(.86,.31)];
      if (floor===1) return [bay(.14,'inner'),{...bay(.38),guard:true},{...bay(.62),guard:true}];
      return [.14,.38,.62].map(x=>bay(x));
    case 6898: // 45–49
      return [.17,.5,.83].map(x=>floor ? bay(x) : door(x));
    case 7583: // 51–53
      if (!floor) return [door(.26,.51),door(.74,.41)].map(o=>({...o,glazed:true,colour:'doorRed'}));
      // CMC odd side p. 24 describes the pair of stone sills above the balcony.
      if (floor===4) return pair('casement').map(o=>({...o,sill:true}));
      return floor===3 ? balcony() : pair();
    case 5657: // 55–57
      return !floor ? [door(.18,.37),door(.5,.37),bars(.82,.31)] : [bay(.5)];
    case 6488: // 59–61
      if (!floor) return [door(.26,.53),door(.74,.46)];
      return floor===1 ? [bay(.5,'casement')] : floor===2 ? balcony() : pair('casement');
    default: return [];
  }
}

export function loureiro(h:House, look:Look):Look {
  const lot=lots.get(h.seed);
  if (!lot || h.front || h.streetWalls || h.courts || h.towers || !h.outline) return look;
  const [no,base,count,ring]=lot;
  if (!onFloor(h,base) || h.floors!==count || h.outline.length!==ring.length ||
      h.outline.some(([x,z],i)=>x!==ring[i][0] || z!==ring[i][1])) return look;
  const levels=heights.get(no);
  const result:Look={...look,holes(side,i,l) {
    const k=side.edge;
    if (levels && k===0) return facade(no,i,l);
    // Shared walls below adjoining roofs. Keep the two outer axes and
    // all four top windows on 503, and the exposed row above 5674 on 3892.
    if (no===503 && k===4 && i<2)
      return i===0 ? [] : look.holes(side,i,l).filter(o=>Math.abs(o.u)>2);
    if (no===3892 && k===2) return i===3 ? look.holes(side,2,l) : [];
    if (k===2 && [1883,3189,5657,6374,6488,6496,6898].includes(no)) return [];
    if (k===4 && (no===3534 || no===5657)) return [];
    if (k===3 && no===7687) return [];
    return look.holes(side,i,l);
  }};
  if (!levels) return result;
  result.floors=levels.slice();
  result.wall=no===5521 ? 'limeOld' : no===4487 ? 'limeCream' : 'white';
  result.low=undefined;
  result.band='stone';
  result.base=['stoneOld',.43];
  // Commons, Rua do Loureiro, August 2025, photos 02, 03 and 07.
  if (no===6898) result.wall='limeOld';
  if (no===7583) {
    result.wall='yellow';
    // The light metal guard is visible edge-on in Loureiro photo 07 (2025).
    result.railFinish='ironWhite';
    // Both CMC surveys show uninterrupted tiling under the seeded stack.
    result.chimneys=0;
  }
  if (no===5657) result.wall='blue';
  if (no===6488) {
    result.wall='pink';
    // Continuous tiled eave above the shared balcony. Keep the LiDAR rise.
    result.roof={...look.roof,form:'eaves'};
  }
  if (no===7583 || no===5657 || no===6488) result.base=['slate',.48];
  result.frame='white';
  result.wide=.095;
  result.seenDoors='pavement';
  result.generatedWindows=false;
  result.jetty=0;
  result.setback=false;
  if (no===3892) result.roundLights=[[1,.14,0,.81],[1,.62,0,.81],[2,.86,0,.56]];
  if ((no===6898 || no===7583) && !h.lidar) {
    result.roof={...look.roof,form:'eaves',rise:no===6898 ? 1.2 : 1.42,tile:'tile'};
  }
  return result;
}

// CMC 2021/24, north pitches above the yard. Apply the local plane fits
// after the generic LiDAR eave adjustment. Coordinates of lights are absolute.
export function loureiroRoof(h:House, look:Look):Look {
  const lot=lots.get(h.seed);
  if (!lot || (lot[0]!==5657 && lot[0]!==6488) || !onFloor(h,lot[1]) ||
      h.floors!==lot[2] || h.front || h.streetWalls || h.courts || h.towers ||
      !h.lidar || h.lidar.planes || h.lidar.compound || h.lidar.parts || h.lidar.parapets ||
      h.outline?.length!==lot[3].length || h.outline.some(([x,z],i)=>
        x!==lot[3][i][0] || z!==lot[3][i][1])) return look;
  const measured=(compound:CompoundRoof,eave:number):Look=>{
    const scale=(eave-h.floor)/look.floors.reduce((a,b)=>a+b,0);
    return {...look, floors:look.floors.map(f=>f*scale), chimneys:0, dormer:false, tileLip:0,
      boxDormers:undefined, roof:{...look.roof,compound}};
  };
  if (lot[0]===5657 && h.lidar.eaves===105.8 && h.lidar.ridge===108.2) {
    // LO-175361. The long ridge crosses the narrow part at z ≈ -63.
    // A higher hip covers the northern return. The last two planes make
    // the short cheeks at the step, clear of the three rear windows.
    return measured({
      slopes:[[.03,-.287,105.31],[.021,.259,108.53],[0,0,105.28],
        [.31,0,107.1],[-.33,0,109.88],[0,.31,112.84],[0,-.37,103.21],
        [0,-13,-53.32],[10,0,80.78]],
      groups:[[0,1],[2],[3,4,5,6,7,8]],
      panels:[
        {kind:'skylight',corner:[-2.05,-68.05],across:[.53,.03],up:[-.04,.88]},
        {kind:'skylight',corner:[-2.33,-64.56],across:[1.05,.05],up:[-.05,1.12]},
      ],
    },105.28);
  }
  if (lot[0]===6488 && h.lidar.eaves===106.6 && h.lidar.ridge===108.1) {
    // Short white stacks at the shared north eave. Preserve the gaps
    // between caps; no evidence for a tall stack on the street slope.
    const stack=(x:number,z:number,top:number):NonNullable<CompoundRoof['caps']>[number]=>({
      chimney:true,plane:[0,0,top],ring:[[x,z],[x+.83,z+.05],[x+.86,z-.32],[x+.03,z-.37]],
    });
    return measured({
      slopes:[[-.044,-.374,106.015],[-.003,.31,109.70]],groups:[[0,1]],
      panels:[
        {kind:'skylight',corner:[2.56,-66.36],across:[.65,.04],up:[-.04,.84]},
        {kind:'skylight',corner:[.51,-64.25],across:[.82,.05],up:[-.04,.91]},
      ],
      caps:[stack(1.02,-67.22,107.15),stack(2.12,-67.16,107.23),stack(3.21,-67.10,107.33)],
    },105.65);
  }
  return look;
}
