import type { AdjoiningRoof, CompoundRoof, House, P } from './city.ts';
import type { Look } from './houses.ts';

// Keep the narrow iron balcony of 3930 under a simple shade. The two
// return fronts on Dom Sesnando have thresholds above the lane datum.
export function moedaLook(h:House,look:Look):Look {
  // Keep the part of each high window above the sloping roof of 3365
  // and the surviving opening above 4554. The lower rows are party walls.
  if (h.seed===406315628 || h.seed===1974907286) return {...look,holes:(s,i,l)=>{
    const row=look.holes(s,i,l);
    if (s.edge!==2 || i!==look.floors.length-1) return row;
    const base=h.floor+look.floors.slice(0,i).reduce((a,b)=>a+b,0);
    return row.map(o=>{
      if(h.seed===1974907286 && o.u<6) return o;
      const eave=h.seed===1974907286 ? 29.66 : o.u<0 ? 24.16 : o.u>0 ? 24.44 : 24.3;
      return {...o,y0:Math.max(o.y0,eave+.14-base),y1:look.floors[i]-.30};
    });
  }};
  if (h.seed!==739875365 && h.seed!==466300074 && h.seed!==1396938) return look;
  return {...look,holes:(s,i,l)=>look.holes(s,i,l).map(o=>{
    if (h.seed===739875365) return s.first && i===1 && o.balcony ? {...o,awning:'limeSand'} : o;
    if (i || (s.edge!==2 && !(h.seed===466300074 && s.edge===3)) ||
        (o.pane!=='door' && o.pane!=='shop')) return o;
    // The local pavement sample in the house record is flat. Allow for
    // the 10/14 cm rise at the uphill jambs on the rendered terrain.
    const sill=s.edge===2 ? (h.seed===1396938 ? .19 : .15) : o.u<0 ? .09 : 0;
    const y0=Math.max(o.y0,sill,...[-1,0,1].map(k=>{
      const p=s.f.at(o.u+k*o.half,0,.03);
      return (look.land?.(p.x,p.z) ?? 0)+.055;
    }));
    return {...o,y0,y1:o.y1+y0-o.y0,raisedEntry:true,surveyedEntry:true};
  })};
}

// Rua da Moeda, CMC 2021/24 and DGT. Each plane is relative to vertex zero.
function corner(): CompoundRoof {
  const caps: NonNullable<CompoundRoof['caps']> = [];
  for (const [x,z,dx,dz,centres] of [
    [-311.3,-205.4,-.972,.236,[3.2,5.1,8.35,11.65]],
    [-325.5,-190.8,.974,-.225,[10.92,12.58]],
  ] as const) {
    const point=(u:number,v:number):P=>[x+dx*u+dz*v,z+dz*u-dx*v];
    for (const u of centres) caps.push({
      ring:[point(u+.61,.36),point(u+.61,1.98),point(u-.61,1.98),point(u-.61,.36)],
      plane:[0,0,38.17],gable:.34,dormer:true,
    });
  }
  caps.push({ring:[[-320.17,-193.05],[-317.8,-193.6],[-318.19,-195.29],[-320.56,-194.74]],
    plane:[0,0,39.96]});
  caps.push({ring:[[-325.06,-192.85],[-324.46,-193],[-324.68,-193.85],[-325.28,-193.7]],
    plane:[0,0,40.02],chimney:true});
  return {slopes:[[.155,.635,43.89],[-.142,-.615,36.98],[-.91,.15,37.42],[.79,-.205,50.4]],
    groups:[[0,1,2,3]],caps};
}

export function moedaPlot(h:House): House {
  if (!h.outline || h.front?.from!==2026 || h.front.profile || h.lidar) return h;
  const survey=(eaves:number,ridge:number,roof:CompoundRoof,adjoining?:AdjoiningRoof[]):House=>({
    ...h,front:{...h.front,profile:{eaves,ridge,fullDepth:true,
      measured:{outline:h.outline!,roof,adjoining}}},
  });
  switch(h.seed) {
    case 1064821724: {
      if (!h.front.setback || h.front.setbackDepth!==1.55 || h.adjoining) return h;
      const line:[P,P]=[[-340.724,-202.847],[-333.7,-204.81]];
      const roof:CompoundRoof={
        slopes:[[-.105,-.393,35.04],[.022,.31,37.31]],groups:[[0,1]],
        caps:[{ring:[[-339.22,-209.28],[-338.69,-209.3],[-338.73,-210.08],[-339.26,-210.06]],
          plane:[0,0,36.57],chimney:true}],
        panels:[
          {kind:'skylight',corner:[-339.29,-203.95],across:[.65,-.13],up:[-.18,-.87]},
          {kind:'skylight',corner:[-336.12,-204.55],across:[.66,-.13],up:[-.18,-.88]},
          {kind:'skylight',corner:[-339.81,-207.89],across:[.65,-.08],up:[.11,.86]},
          {kind:'skylight',corner:[-336.74,-208.1],across:[.65,-.08],up:[.11,.86]},
        ],
      };
      return {...h,adjoining:[{edge:2,start:0,end:4.5,top:33.74},{edge:2,start:4.5,end:8.22,top:31.57}],
        front:{...h.front,profile:{eaves:35.04,ridge:36.4,ledge:{level:31.68,line},
          measured:{outline:[...line,h.outline[2],h.outline[3]],roof}}}};
    }
    case 36517542:
      return survey(36.86,40.32,corner(),[{edge:2,start:0,end:10.85,top:32.05}]);
    case 1029842663:
      return survey(36.1,37.61,{
        slopes:[[.075,.288,36.04],[-.065,-.246,39.01],[0,0,36.47]],groups:[[0,1],[2]],
      },[{edge:2,start:0,end:3.34,top:29.25},{edge:2,start:3.34,end:7.08,top:29.7}]);
    case 1391958187:
      return survey(27.5,29.89,{
        slopes:[[.12,.433,27.46],[-.102,-.377,32.06]],groups:[[0,1]],panels:[
          // Near the two eaves. The pair by the next ridge is outside this lot.
          {kind:'skylight',corner:[-365.45,-188.94],across:[.58,-.16],up:[.22,.84]},
          {kind:'skylight',corner:[-363.40,-180.84],across:[.56,-.15],up:[-.19,-.75]},
        ],
      },[{edge:2,start:0,end:3.42,top:29.6}]);
    default: return h;
  }
}
