import type { House, P, RoofPart, RoofPlane, RoofPanel } from './city.ts';

// Rua António Granjo. CMC 2021/24 and DGT. Each wing owns its plane origin.
function frame([a,b]:P[]) {
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]), x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
  const vec=(u:number,v:number):P=>[x*u+z*v,z*u-x*v];
  const at=(u:number,v:number):P=>[a[0]+x*u+z*v,a[1]+z*u-x*v];
  const plane=(u:number,v:number,h:number):RoofPlane=>[x*u+z*v,z*u-x*v,h];
  const light=(u:number,v:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,v-d/2),across:vec(w,0),up:vec(0,d),
  });
  const rect=(l:number,t:number,r:number,b:number)=>[at(l,t),at(r,t),at(r,b),at(l,b)];
  return {at,plane,light,rect};
}

function halls(ring:P[]): RoofPart[] {
  const [a,b,c,d,e,f,g,h]=ring;
  const {at,plane,light,rect}=frame(ring);
  const along=(a:P,b:P,t:number):P=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const west=at(10,0),east=at(29.8,0),shed=at(40.2,0);
  const back=(u:number)=>along(f,e,(u+1.14)/41.86);
  const p=back(10),q=back(29.8),r=back(40.2),s=at(40.2,22.35),t=along(b,c,22.35/49.37);
  const cross=(l:number,r:number,y:number)=>({
    ring:rect(l,22.6,r,25.47),plane:plane(0,0,y),gable:.69,tiled:true,
  });
  const stack=(u:number,v:number,w:number,y:number)=>({
    ring:rect(u-w,v-w,u+w,v+w),plane:plane(0,0,y),chimney:true,inferred:true,
  });
  return [
    {ring:[a,west,p,f,g,h],edges:[0,-1,4,5,6,7],eaves:28.08,ridge:30.86,
      planes:[plane(.526,.002,28.04),plane(-.52,.004,33.52)],
      caps:[cross(.04,9.97,31.12)],
      panels:[27,30.65,34.3,37.95,41.6,45.25].flatMap(v=>[
        light(2.35,v,.39,.42),light(7.5,v,.42,.49),
      ])},
    {ring:[west,east,q,p],edges:[0,-1,4,-1],eaves:32.21,ridge:36.46,
      storeys:[4.34,3.85,3.85],
      planes:[plane(.43,0,32.27),plane(-.431,0,40.59)],
      caps:[
        {ring:[at(11.25,.04),at(17.16,.04),at(17.16,4.29)],plane:plane(0,.52,32.83),tiled:true},
        {ring:[at(22.32,.04),at(28.55,.04),at(22.32,4.29)],plane:plane(0,.56,32.55),tiled:true},
        stack(21.86,4.46,.21,36.69),
      ]},
    {ring:[east,shed,r,q],edges:[0,-1,4,-1],eaves:28.13,ridge:30.87,
      planes:[plane(.48,-.003,28.5),plane(-.478,.001,32.99)],
      caps:[cross(29.83,39.98,31.04),stack(30.75,1.12,.32,32.32),
        stack(30.75,2.77,.32,32.32),stack(30.75,4.48,.32,32.32),stack(30.75,9.46,.32,32.18)],
      panels:[16.16,29.42,42.38].map(v=>light(36.8,v,1.22,1.26))},
    {ring:[s,shed,b,t],edges:[-1,0,1,-1],eaves:26.58,ridge:27.6,
      windowSpan:{edge:1,start:8.04,end:22.36,above:24.14},
      planes:[plane(-.351,.007,27.58)]},
    {ring:[s,t,c,d,e,r],edges:[-1,1,2,3,4,-1],eaves:24.92,ridge:25.09,
      finish:'gravel',planes:[plane(-.07,0,25.07)]},
  ];
}

export function granjoPlot(h: House): House {
  if (!h.outline || h.front || h.streetWalls || h.adjoining || h.lidar?.planes ||
      h.lidar?.compound || h.lidar?.parts || h.lidar?.parapets) return h;
  if (h.seed===680048554 && h.lidar?.eaves===29.7 && h.outline.length===8)
    return {...h,lidar:{...h.lidar,eaves:28.08,ridge:36.46,parts:halls(h.outline)}};
  if (h.seed===1334375190 && !h.lidar && h.outline.length===4)
    return {...h,floors:1,lidar:{eaves:24.04,ridge:24.08,compound:{
      slopes:[[-.004,.007,24.08]],groups:[[0]],finish:'slate',
    }}};
  if (h.seed===1683463952 && h.lidar?.eaves===40 && h.outline.length===7) {
    const {at}=frame(h.outline);
    return {...h,lidar:{...h.lidar,eaves:38.88,ridge:41.8,compound:{
      slopes:[[0,0,38.88]],groups:[[0]],finish:'gravel',
      caps:[{ring:[[6.5,1.83],[19.65,1.83],[21.5,2.52],[22.38,4.65],[10.23,37.4],
        [.18,33.33],[.18,20.2]].map(([u,v])=>at(u,v)),plane:[0,0,41.8],finish:'white'}],
    }}};
  }
  return h;
}
