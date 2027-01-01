import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel, RoofPlane } from './city.ts';

// Beco das Cruzes. Surveyed pitches in the frame of the first vertex.
// Each lower wing starts a new frame at its own street or yard corner.
export function cruzesPlot(h: House): House {
  if (!h.outline || h.streetWalls || h.courts || h.towers || h.lidar?.parts ||
      h.lidar?.compound || h.lidar?.planes || h.front?.profile ||
      ![1853056118,288923749,173536278,971070656,1522334112,1326236407].includes(h.seed)) return h;
  const r=h.outline,[a,b]=r,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const v=(u:number,t:number):P=>[(u*x+t*z)/l,(u*z-t*x)/l];
  const at=(u:number,t:number):P=>{
    const [dx,dz]=v(u,t);
    return [a[0]+dx,a[1]+dz];
  };
  const rect=(u:number,t:number,w:number,d:number)=>[at(u,t),at(u+w,t),at(u+w,t+d),at(u,t+d)];
  const shift=(p:P,[dx,dz,y]:RoofPlane):RoofPlane=>[dx,dz,y+dx*(p[0]-a[0])+dz*(p[1]-a[1])];
  const light=(u:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u-w/2,t-d/2),across:v(w,0),up:v(0,d),
  });
  const stack=(u:number,t:number,w:number,d:number,y:number)=>({
    chimney:true,ring:rect(u,t,w,d),plane:[0,0,y] as RoofPlane,
  });
  if (h.seed===1853056118 && r.length===4 && a[0]===-245.2 && h.lidar?.eaves===56.7) {
    const cut=at(8.27,0),rear:P=[r[2][0]-2.46,r[2][1]-2.46*3.6/11.4];
    return {...h,floors:4,lidar:{previous:h.floors,eaves:57.92,ridge:60.16,parts:[
      {ring:[a,cut,rear,r[3]],edges:[0,-1,2,3],eaves:57.92,ridge:60.16,
        planes:[[-.4737,-.1854,62.1164],[-.1487,.4942,62.6176],[.4993,.1593,57.9683],[.2498,-.4285,57.9016]]},
      {ring:[b,r[2],rear,cut],edges:[1,2,-1,0],eaves:52.02,ridge:53.4,
        planes:[shift(b,[-.1264,.273,54.8778]),shift(b,[.1217,-.2303,52.021])]},
    ]}};
  }
  if (h.seed===288923749 && a[0]===-251.6 && h.front?.bays===5)
    return {...h,adjoining:[{edge:2,start:0,end:6.17,top:57.86}],front:{...h.front,profile:{eaves:56.88,ridge:60,measured:{outline:r,roof:{
      slopes:[[-.365,-.0599,61.9205],[.5876,.0984,56.7886]],groups:[[0,1]],
      caps:[{ring:[at(8,.73),at(8,4.6),at(6,4.6),at(6,.73)],plane:[0,0,59.64],dormer:true,tiled:true},
        stack(7.23,10.05,1.12,.62,59.73),stack(10.98,8.35,.67,.95,61.02)],
    }}}}};
  if (h.seed===173536278 && a[0]===-237.5 && r.length===4 && h.lidar?.eaves===56.4) {
    const p=at(8.12,5.6),q=at(2.94,5.6),s=at(2.94,8.6);
    return {...h,lidar:{eaves:55.8,ridge:58.34,parts:[
      {ring:[a,b,p,q,at(0,5.6)],edges:[0,1,-1,-1,3],eaves:55.8,ridge:58.34,
        planes:[[-.4462,-.0043,55.7878]],panels:[light(5.77,2.95,.68,.99)]},
      {ring:[q,p,r[2],s],edges:[-1,1,2,-1],eaves:57.73,ridge:58.34,
        windowSpan:{edge:2,start:4.2,end:5.36,above:53.1},planes:[shift(q,[.1973,-.0068,59.3914])]},
    ]}};
  }
  if (h.seed===971070656 && a[0]===-232.4 && h.lidar?.eaves===59)
    return {...h,lidar:{eaves:58.88,ridge:60.54,compound:{
      slopes:[[-.2822,-.1028,58.8438],[.4676,.0031,60.7551]],groups:[[0,1]],
      caps:[stack(3.11,1.83,.76,1.13,62.2)],
    }}};
  if (h.seed===1522334112 && a[0]===-237.5 && onFloor(h,48.75) && !h.lidar)
    return {...h,floors:3,adjoining:[{edge:2,start:0,end:6.17,top:57.88},{edge:3,start:0,end:2.7,top:57.88}],
      lidar:{previous:h.floors,eaves:56.61,ridge:57.88,compound:{
      slopes:[[-.2781,.0075,56.6055]],groups:[[0]],caps:[stack(5.13,1.86,1.07,.75,59.1)],
    }}};
  if (h.seed===1326236407 && a[0]===-237.5 && onFloor(h,49.32) && !h.lidar)
    return {...h,adjoining:[{edge:2,start:0,end:4.1,top:57.88}],lidar:{eaves:58.36,ridge:59.84,planes:[[-.326,-.0132,58.3599]]}};
  return h;
}
