import type { CompoundRoof, House, P, RoofPart, RoofPlane } from './city.ts';
import { light, plan, turned } from './surveyKit.ts';

// Rua das Flores, 2026. CMC 2021/24 and the DGT laser of 2024. See dossiers/today/rua-das-flores.
type Caps=NonNullable<CompoundRoof['caps']>;

const height=([a,b,y]:RoofPlane,o:P,[x,z]:P)=>y+a*(x-o[0])+b*(z-o[1]);

export function floresPlot(h:House):House {
  const ring=h.outline;
  if (!ring || h.front || h.courts || h.lidar?.compound || h.lidar?.parts) return h;
  const f=plan(ring),o=ring[0];
  const roof=(slopes:RoofPlane[],more:Partial<CompoundRoof>={}):House=>{
    const at=(p:P)=>Math.min(...slopes.map(v=>height(v,o,p))),low=Math.min(...ring.map(at));
    const {planes:_,...old}=h.lidar ?? {eaves:low,ridge:low};
    return {...h,lidar:{...old,eaves:low,ridge:Math.max(low,h.lidar?.ridge ?? low),compound:{slopes,groups:[slopes.map((_,i)=>i)],...more}}};
  };
  switch (h.seed) {
    // №5238. The south gable stands free over the low house beside it: its window is in flores483.ts.
    case 1883442242: return {...h,open:[...(h.open ?? []),3]};
    // №5231. Two slopes, two lights by the street and one behind.
    case 1687904243: return roof([f.pitch(101.74,.59),f.pitch(107.33,-.486,-.117)],
      {panels:[light(-31.55,-123.2,f),light(-32.9,-121.5,f),light(-29.85,-117.9,f)]});
    // №7057. The street slope breaks at three metres.
    case 409747940: return roof([f.pitch(101.73,.549,.063),f.pitch(103.14,.151,-.058),f.pitch(107.29,-.447,.048)]);
    // №7201. One slope from the street up to the wall of №4347.
    case 247671142: return roof([f.pitch(100.81,.451,.022)]);
    // №5396. Two slopes with a light on each. The roof of №2497 runs over the corner of the back wing.
    case 1474665188: return roof([f.pitch(98.15,.586),f.pitch(104.51,-.574)],
      {panels:[light(-6.94,-147.1,f),light(-6.6,-144.8,f)],
        caps:[{ring:turned([[-2.3,-143],[-.35,-143.33],[-.82,-140.75],[-2.1,-140.5]]),plane:[0,0,100.7],finish:'tile'}]});
    // №4253. Three tiled dormers in a row on the street slope.
    case 149140567: return roof([f.pitch(98.51,.503,.091),f.pitch(105.56,-.603,-.082)],
      {caps:[2.6,4.9,7.95].map((s):Caps[number]=>{
        // Each runs back to where its side lips meet the slope.
        const end=(s:number)=>(100.8-98.51-.091*s)/.503;
        return {ring:turned([f.at(s-.68,.95),f.at(s-.68,end(s-.68)),f.at(s+.68,end(s+.68)),f.at(s+.68,.95)]),
        plane:[0,0,100.8],dormer:true,tiled:true,gable:.45};
      })});
    // №7653. A narrow roof across the plot.
    case 30408455: {
      const north=plan(ring,2);
      return roof([north.pitch(96.28,.305,-.063),north.pitch(97.8,-.328,.07)]);
    }
    // №7624. A white terrace against a high wall on the east.
    case 1652209041: return roof([[0,0,97.35]],{finish:'white',caps:[{ring:f.box(.02,f.l-.02,.02,.8),plane:[0,0,99.05],finish:'white'}]});
    // №5890. A low wing on the street, a taller one behind it.
    case 1320225180: {
      const [a,b,c,d,e]=ring,t=plan(ring,4),m:P=[b[0]+(c[0]-b[0])*.363,b[1]+(c[1]-b[1])*.363],n:P=[e[0]+(a[0]-e[0])*.522,e[1]+(a[1]-e[1])*.522];
      const part=(ring:P[],edges:number[],plane:RoofPlane):RoofPart=>{
        const y=ring.map(p=>height(plane,ring[0],p));
        return {ring,edges,eaves:Math.min(...y),ridge:Math.max(...y),planes:[plane]};
      };
      return {...h,lidar:{...h.lidar,eaves:97.1,ridge:102.6,parts:[part([a,b,m,n],[0,1,-1,4],f.pitch(97.2,.15)),
        part([m,c,d,e,n],[1,2,3,4,-1],t.pitch(101.21,.242,.049,m))]}};
    }
  }
  return h;
}
