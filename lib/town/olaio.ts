import type { House, P, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';

export function olaioGate(h:House,look:Look):Look {
  if (h.seed!==1906436825 || h.front?.ground!=='A' || h.front.entryColours?.[1]!=='rust') return look;
  return {...look,holes(s,i,l) {
    const row=look.holes(s,i,l);
    return s.edge===0 && i===0 ? row.map(o=>o.transom ? {...o,ventedGate:true} : o) : row;
  }};
}

// Rua Pedro Olaio and the Carmo junction, 2026. Preserve the observed
// shop fronts, recessed galleries, front parapet and the plain end wall.
export function olaioPlot(h: House): House {
  const f=h.front,r=h.outline,m=f?.profile;
  if (!r || r.length!==4 || h.courts || h.streetWalls || m?.measured || m?.parts ||
      ![870380597,862852515,2107601444].includes(h.seed)) return h;
  const [a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const at=(u:number,t:number):P=>[a[0]+(x*u+z*t)/l,a[1]+(z*u-x*t)/l];
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const stack=(u:number,t:number,w:number,d:number,y:number)=>({
    chimney:true,ring:rect(u,t,w,d),plane:[0,0,y] as RoofPlane,
  });
  if (h.seed===870380597 && a[0]===-553 && f?.loggiaRails && m?.eaves===40.8)
    return {...h,front:{...f,profile:{eaves:40.49,ridge:42.71,measured:{outline:r,roof:{
      slopes:[[-.1564,-.2293,40.4523],[.1904,.2764,45.3746],[-.2396,.2531,51.9347]],
      groups:[[0,1,2]],caps:[
        {ring:[at(-.98,5.6),at(2.42,5.6),at(2.1,10.22),at(-1.92,10.22)],plane:[0,0,43.89],finish:'slate'},
        {ring:[at(-1.92,10.22),at(2.1,10.22),at(1.86,14.67),at(-2.78,14.67)],plane:[0,0,43.24],finish:'slate'},
        stack(4.44,8.15,.66,.72,43.14),stack(5.71,9.96,.84,.76,43.03),
        stack(14.79,3.54,.82,.92,42.92),stack(17.02,9.44,1.08,.94,43.11),
        stack(18.64,8.02,.68,.78,43.13),stack(20.53,8.13,.72,1.84,43.21),
        stack(23.37,5.77,.85,.66,43.13),
      ],
    }}}}};
  if (h.seed===862852515 && a[0]===-544.8 && h.lidar?.eaves===24.5 &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parts && !f)
    return {...h,adjoining:[{edge:0,start:0,end:8.29,top:24.32},{edge:2,start:0,end:34.21,top:40.49}],
      lidar:{eaves:24.8,ridge:24.89,compound:{finish:'white',
      slopes:[[.0037,.0059,24.795]],groups:[[0]],caps:[5.6,14.83].map(u=>({
        ring:rect(u,.12,1.32,11.55),plane:[.0037,.0059,24.84],finish:'slate',
      })),
    }}};
  if (h.seed===2107601444 && a[0]===-515.2 && f?.bays===9 && m?.eaves===30.6)
    return {...h,adjoining:[{edge:2,start:0,end:28.15,top:25.92}],
      front:{...f,profile:{eaves:30.01,ridge:34.52,measured:{outline:r,roof:{
      slopes:[[-.5156,.2457,29.9549],[.5361,-.2441,39.3176]],groups:[[0,1]],
    }}}}};
  return h;
}
