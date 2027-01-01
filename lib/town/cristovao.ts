import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel } from './city.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Hole, Look } from './houses.ts';

// Modern survey only. The CMC front numbers are provisional, see
// dossiers/today/largo-de-sao-salvador and rua-de-sao-cristovao.
const lots = new Map<number,[number,number,number,P[]]>([
  [1751600970, [997, 74.43, 3, [[-73.6,69.1],[-75.4,48.3],[-85,48],[-82.9,79.1],[-74.6,78]]]],
  [1237373051, [2624, 93.93, 3, [[8.8,-56.8],[18.4,-55.4],[17.9,-53.6],[22,-54],[20.7,-69.5],[15.2,-68.6],[15.2,-70.4],[11.5,-70],[12.5,-66.8],[10.2,-66.8],[9.7,-68.6]]]],
  [1570056729, [3890, 70.57, 2, [[-153.1,93.3],[-164,88.7],[-165.9,97.4],[-154,101.5],[-152.6,97.8]]]],
  [2102172576, [3980, 92.38, 3, [[11.1,-36.7],[12.5,-53.1],[6.5,-54],[4.7,-37.6]]]],
  [1201857274, [4192, 88.84, 3, [[-12.2,-37.2],[-8.5,-23.5],[-1.2,-25.8],[-4.4,-36.7]]]],
  [1520552979, [4201, 88.88, 3, [[-12.6,-28.9],[-18.6,-41.7],[-23.1,-40.3],[-22.7,-36.7],[-22.7,-27.6]]]],
  [1753356569, [4237, 66.97, 2, [[-186.4,101.5],[-183.2,90.5],[-190.5,88.3],[-195,98.3]]]],
  [561234542, [4369, 67.32, 2, [[-183.2,114.3],[-182.3,104.7],[-188.7,103.8],[-189.1,106],[-191.9,105.1],[-192.8,109.2],[-192.3,109.7],[-192.8,112.9],[-191.4,113.8]]]],
  [1100533983, [4457, 95.33, 2, [[32.5,-62.7],[30.2,-68.2],[24.8,-67.7],[26.5,-55.9],[35.2,-57.6],[33.4,-62.7]]]],
  [869596687, [5682, 67.51, 1, [[-184.6,127],[-183.2,114.3],[-187.3,113.8],[-188.7,129.3],[-185.9,128.8]]]],
  [339838731, [5689, 94.7, 3, [[20.7,-67.7],[21.9,-55],[26.5,-55.9],[24.8,-68.2]]]],
]);

const lerp=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function light(r:P[],u:number,v:number,w:number,d:number):RoofPanel {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  return {kind:'skylight',corner:[x+ex*(u-w/2)+ez*(v-d/2),z+ez*(u-w/2)-ex*(v-d/2)],
    across:[ex*w,ez*w],up:[ez*d,-ex*d]};
}

// 2026 only. Measured party walls, downhill annex and the small garden roof.
export function cristovaoStreet(h:House):House {
  const r=h.outline,old=h.lidar;
  if (!r || h.front || h.streetWalls || h.adjoining || h.courts || old?.compound || old?.parts) return h;
  // North side of Largo de São Salvador, DGT LO-175361 and CMC 2021/24.
  if (h.seed===991600730 && old?.eaves===106.2 && !old.planes &&
      JSON.stringify(r)==='[[3.8,-56.8],[8.8,-56.8],[9.7,-68.6],[4.7,-68.2]]')
    return {...h,lidar:{...old,eaves:105.77,compound:{
      slopes:[[.02006,.36555,109.97825],[.03781,-.30994,105.53003],[0,0,105.77]],groups:[[0,1],[2]],
      panels:[{kind:'skylight',corner:[5.72,-62.68],across:[1.36,.06],up:[-.08,1.02]}]}}};
  if (h.seed===1237373051 && old?.eaves===102.6 && !old.planes &&
      JSON.stringify(r)===JSON.stringify(lots.get(h.seed)![3]))
    return {...h,lidar:{...old,eaves:102.42,compound:{
      slopes:[[.35137,-.02119,100.69914],[.06087,-.49692,102.91732],[-.04421,.51271,106.74757],
        [-.42821,.02936,109.43176],[0,0,102.42]],groups:[[0,1,3],[1,2],[4]]}}};
  if (h.seed===1100533983 && old?.eaves===100.6 && !old.planes &&
      JSON.stringify(r)===JSON.stringify(lots.get(h.seed)![3]))
    return {...h,lidar:{...old,eaves:100.51,compound:{
      slopes:[[-.01611,-.22695,101.52766],[.23721,-.04841,101.57007],[.03756,.37375,99.11852],
        [-.195,.044,101.29],[-.045,.009,101.42],[0,0,100.51]],groups:[[0],[1,3],[2,4],[5]],
      panels:[{kind:'skylight',corner:[26.68,-61.56],across:[.82,-.06],up:[.04,.55]}]}}};
  if (h.seed===1083067460 && old?.eaves===79.68 && JSON.stringify(r)==='[[-172.7,85.5],[-180,110.6],[-170.4,112],[-164,88.7]]')
    return {...h,adjoining:[{edge:2,start:15.36,end:24.27,top:76.51}]};
  if (h.seed===441970869 && old?.eaves===79.98 && JSON.stringify(r)==='[[-178.7,117.3],[-180.9,125.1],[-172.2,118.4],[-170.4,112],[-178.6,110.6]]')
    return {...h,adjoining:[{edge:1,start:4.84,end:10.99,top:83.3}]};
  if (h.seed===1570056729 && old?.eaves===76.41 && old.planes && JSON.stringify(r)==='[[-153.1,93.3],[-164,88.7],[-165.9,97.4],[-154,101.5],[-152.6,97.8]]')
    return {...h,lidar:{...old,compound:{slopes:old.planes,groups:[[0,1,2]],panels:[
      {...light(r,5.8,6.37,2.51,1.51),kind:'solar',count:3},light(r,8.37,5.91,.56,.58)]}}};
  if (h.seed===817613587 && !old && h.floors===1 && JSON.stringify(r)==='[[-193.2,139.3],[-197.8,138.9],[-197.8,142.1],[-193.7,142.1]]')
    return {...h,floors:2,lidar:{eaves:71.4,ridge:72.08,compound:{
      slopes:[[.01558,-.21225,72.06847]],groups:[[0]]}}};
  if (h.seed===1314843444 && !old && h.floors===3 && JSON.stringify(r)==='[[-202.3,128.4],[-196,129.3],[-192.8,110.1],[-200.1,108.8],[-201.4,112.4],[-207.4,110.1],[-208.7,114.3],[-202.8,116.5],[-202.3,114.7],[-201,115.6]]') {
    // The small return falls a further six metres down the hill. Its plane
    // is relative to vertex four of the outline, not the street threshold.
    const level=60.04+.08899*(r[4][0]-r[0][0])-.23689*(r[4][1]-r[0][1]);
    return {...h,floors:2,adjoining:[{edge:9,start:5.74,end:12.89,top:69.2}],
      lidar:{eaves:68.55,ridge:70.92,parts:[
        {ring:[...r.slice(0,5),r[8],r[9]],edges:[0,1,2,3,-1,8,9],eaves:68.55,ridge:70.92,
          planes:[[-.62061,-.11005,72.39066],[.66592,.1088,69.29705],
            [-.17233,.65148,81.37016],[.15038,-.6861,68.70837],[.60322,.20496,71.49426],
            [.75077,-.48517,62.09705],[.63858,-.04253,67.59426]],
          groups:[[0,1,2,3],[0,2,4,5,6]]},
        {ring:r.slice(4,9),edges:[4,5,6,7,-1],eaves:62.81,ridge:63.93,
          planes:[[.08899,-.23689,level]]},
      ]}};
  }
  return h;
}
const bay=(u:number,pane:Hole['pane']='casement',half=.51,y0=.86,y1=2.19):Hole=>
  ({u,pane,half,y0,y1});
const door=(u:number):Hole=>({...bay(u,'door',.56,0,2.26),surveyedEntry:true,transom:true});

// The last two bays of Largo 3–11 carry the higher attic. Keep the two
// short returns and leave the seam between the wings completely blind.
function square(ring:P[],look:Look) {
  const [a,b,c,d]=ring, p=lerp(a,b,.716),q=lerp(d,c,.716);
  // The upper section starts at p. Shift its fitted intercepts from a.
  const atP=(x:number,z:number,y:number):[number,number,number]=>[x,z,y+x*(p[0]-a[0])+z*(p[1]-a[1])];
  const section=(tall:boolean):Look=>({...look,
    floors:tall ? [3.16,2.89,2.77,3.18] : [3.16,2.89,2.77],
    chimneys:0,dormer:false,
    roof:{...look.roof,tile:'tile',compound:tall ? {
      slopes:[atP(-.2649,-.01324,104.35068),atP(-.05458,.34578,110.10987),[0,0,104.38]],
      groups:[[0,1],[2]]} : {
      slopes:[[-.35587,-.04269,100.70338],[.04427,-.46081,101.15815],[0,0,101.2]],
      groups:[[0,1],[2]],panels:[light(ring,6.52,3.25,.58,1.21),light(ring,8.52,3.55,.65,.73)]}},
    holes(s,i,l) {
      if (s.edge===0) {
        const count=tall ? 2 : 3;
        return Array.from({length:count},(_,j):Hole=>{
          const k=tall ? j+3 : j,u=l*((j+.5)/count-.5);
          if (!i) return k===1 ? {...bay(u),apron:'stone',frame:'doorGreen'} : {...door(u),colour:'doorGreen'};
          if (i===3 || i===1 && (k===0 || k===4)) return bay(u,'sash');
          return {...bay(u,'casement',.52,.04,2.17),transom:true,
            balcony:'iron',rail:[u-.82,u+.82],ironwork:{pattern:'scroll',
              corbels:i===1 || k===2 || k===3 ? 2 : undefined},rise:i===2 ? .18 : undefined};
        });
      }
      if (s.edge!==(tall ? 1 : 3)) return [];
      if (i===3) return [bay(-l*.16,'sash',.42)];
      return look.holes(s,i,l);
    },
  });
  return [{ring:[a,p,q,d],look:section(false)},{ring:[p,b,c,q],look:section(true)}];
}

// Recess the entrance behind a short boundary wall, keeping the roof
// planes in world coordinates after moving the front edge.
function villa(ring:P[],look:Look) {
  const [a,b,c,d]=ring,p=lerp(a,d,.145),q=lerp(b,c,.145);
  const planes=look.roof.planes?.map(([x,z,y]):[number,number,number]=>
    [x,z,y+x*(p[0]-a[0])+z*(p[1]-a[1])]);
  const panels=[[8.1,2.22],[2.56,2.49],[7.07,7.77],[4.55,7.24],[1.45,7.33]]
    .map(([u,v])=>light(ring,u,v,.54,.67));
  const style:Look={...look,roof:{...look.roof,planes,compound:planes?
      {slopes:planes,groups:[[0,1]],panels}:undefined},roofLights:undefined,
    roofStack:{edge:0,at:.862,inset:.81},chimneys:0,
    holes(s,i,l) {
      // The second side light in the CMC photograph is on the projecting
      // return at 7485, not a second opening in the wall behind it.
      if (s.edge===1 && i===1) return [{...bay(1.755-l/2,'casement',.45,.95,2.12),transom:true}];
      if (s.edge!==0) return look.holes(s,i,l);
      return [-.31,0,.31].map(t=>!i && !t ? door(0) : {...bay(t*l),transom:true});
    },
    front(f,levels) {
      const y=levels[0],{kit}=f;
      kit.material='yellow';
      for(const x of [-.88,.88]) f.block(x-.105,x+.105,y-.5,y+2.56,.69,.9);
      f.block(-1.16,1.16,y+2.5,y+2.63,0,1.05);
      kit.material='tile';
      f.block(-1.19,1.19,y+2.63,y+2.74,0,1.08);
      // Sash under the gable, on the exposed side of the northern return.
      const length=Math.hypot(c[0]-q[0],c[1]-q[1]);
      const g=facade(kit,q[0],q[1],(q[1]-c[1])/length,(c[0]-q[0])/length);
      const u=2.61;
      kit.material='yellow';
      g.block(u-.49,u+.49,75.03,76.52,.005,.075);
      kit.material='glass';
      g.panel(u-.39,u+.39,75.13,76.42,.08);
      kit.material='white';
      g.block(u-.025,u+.025,75.13,76.42,.08,.105);
      for (const y of [75.59,76.04]) g.block(u-.39,u+.39,y,y+.045,.08,.105);
    }};
  const screen:Look={...look,low:undefined,base:undefined,cornice:undefined,
    floors:[2.38],chimneys:0,roof:{form:'flat',over:0,pitch:0,tile:'stone'},
    holes(s) {
      if (!s.first) return [];
      return [{...door(-2.51),half:1.45,y1:1.94,transom:false},{...door(1.71),y1:1.93}];
    }};
  return [{ring:[p,q,c,d],look:style},
    {ring:[a,b,lerp(b,c,.035),lerp(a,d,.035)],look:screen}];
}

export function cristovao(h:House,look:Look):Look {
  const lot=lots.get(h.seed);
  if (!lot || !h.outline || h.front || h.streetWalls || h.courts || h.towers || h.lidar?.parts) return look;
  const [no,base,count,ring]=lot;
  if (!onFloor(h,base) || h.floors!==count || h.outline.length!==ring.length ||
      h.outline.some(([x,z],i)=>x!==ring[i][0] || z!==ring[i][1])) return look;
  const result:Look={...look,holes(s,i,l) {
    const k=s.edge;
    if (k===0 && no===3890) return [-.375,-.125,.125,.375].map((t,j)=>
      !i && j<2 ? door(t*l) : bay(t*l,'casement',.52));
    if (k===0 && no===5682) return [bay(-.3*l,'casement',.57,.69,1.81),
      {...door(0),y1:1.93,transom:false},bay(.3*l,'casement',.57,.69,1.81)];
    const original=look.holes(s,i,l);
    // Casa dos Melos stands 11–12 cm away. Retain the glazed bays
    // and remove only the projecting slabs and rails.
    if (no===997 && k===4 && i===1)
      return original.map(o=>({...o,balcony:undefined,rail:undefined,y0:.84}));
    // The short return of 2624 projects inside São Salvador's tower.
    if (no===2624 && (k===2 || k===4)) return [];
    if (no===4192) {
      if (k===2) return [];
      if (!h.lidar && i===1) return original.map(o=>({...o,y1:Math.min(o.y1,2.25)}));
    }
    if (no===4201 && k===3 && i<2)
      return original.map(o=>Math.abs(o.u)<.2 ? {...o,u:1.04} : o);
    if (no===4369 && k===8 && i===1) return original.filter(o=>o.u<0);
    if (no===4457) {
      if (k===2 || k===4) return [];
      if (k===0) return original.filter(o=>o.u>=0).map(o=>i ?
        {...o,balcony:undefined,rail:undefined,y0:.84} : o);
    }
    if (no===5689 && (k===0 || k===2)) return [];
    return original;
  }};
  if (no===4192 && !h.lidar) {
    // LO-175361: the taller strip at edge 2 belongs to 4599.
    // Keep the chimney, but stop the low roof at the shared wall.
    result.floors=[2.84,2.56];
    result.roof={...look.roof,planes:[[-.0418,.3752,94.387],[.3915,-.1198,94.951],[-.0881,-.2969,99.132]]};
    result.tileLip=[0,1,3];
    result.dormer=false;
  }
  if (no===5689 && !h.lidar) {
    // Measured fall towards the low church annex.
    result.floors=[3.35,3.1];
    result.roof={...look.roof,planes:[[-.39,.035,102.91]],tile:'tile'};
    result.dormer=false;
    result.chimneys=0;
  }
  if (no===4369 && !h.lidar) {
    result.floors=[2.17,2.04];
    result.roof={...look.roof,form:'eaves',rise:2.22,tile:'tile',
      planes:[[-.54823,-.10536,71.13539],[.46156,.11982,75.99384]]};
    result.chimneys=0;
    result.roofStack={edge:0,at:.715,inset:7.78};
    result.dormer=false;
  }
  if (![3980,3890,4237,5682].includes(no)) return result;
  const red=no===3890 || no===4237;
  Object.assign(result,{wall:red ? 'red' : no===5682 ? 'yellow' : 'limeOld',
    low:undefined,band:red ? 'yellow' : 'stone',base:['stoneOld',.38],
    wide:.105,frame:'white',generatedWindows:false,seenDoors:'pavement',
    jetty:0,setback:false,dormer:false});
  if (no===3980 && h.lidar?.eaves===101.2 && !h.lidar.planes) result.splitVolumes=square;
  if (no===4237 && h.lidar?.eaves===74.98 && h.lidar.planes) result.splitVolumes=villa;
  if (no===5682 && !h.lidar) {
    // The measured eave at 68.51 leaves only a metre above the current
    // ground. Keep the known door and the direction of fall pending a survey.
    result.floors=[2.13];
    result.roof={...look.roof,form:'shed',rise:.27,tile:'tile',planes:[[-.069,-.0076,69.64]]};
    result.chimneys=0;
  }
  return result;
}
