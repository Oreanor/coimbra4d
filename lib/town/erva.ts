import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel, RoofPlane } from './city.ts';
import type { MeshKit } from './build.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// Terreiro da Erva. The raised entrance screen and its yard belong to
// the 2020s rebuilding. Heights and local offsets follow the 2024 survey.
export function ervaPlot(h: House): House {
  if (!h.outline || h.streetWalls || h.courts || h.towers ||
      ![184515369,595942384,1063455334,1037815711,1231787962].includes(h.seed)) return h;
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
  const f=h.front,m=f?.profile;
  if (h.seed===1063455334 && f?.terrace && m?.eaves===23.5 && !m.measured && a[0]===-426.7)
    return {...h,adjoining:[{edge:2,start:0,end:7.5,top:30.3}],front:{...f,profile:{...m,eaves:23.99,ridge:25.04}}};
  if (h.seed===1231787962 && f?.ground==='ss' && m?.eaves===31.03 && m.measured && a[0]===-434.5)
    return {...h,adjoining:[{edge:2,start:0,end:5.09,top:34.15}],
      front:{...f,profile:{...m,measured:{...m.measured,roof:{...m.measured.roof,panels:[light(3.12,2.38,.67,.91)]}}}}};
  if (h.seed===1037815711 && f?.wall==='red' && m?.eaves===23.3 && !m.measured && a[0]===-445.4)
    return {...h,front:{...f,profile:{...m,eaves:22.89,ridge:25.41,
      measured:{outline:r,roof:{slopes:[[.1664,.3765,25.3146]],groups:[[0]]}}}}};
  if (h.seed===595942384 && f?.setback && !f.setbackDepth && m?.eaves===34.78 && !m.measured &&
      a[0]===-389.8 && r.length===4) {
    const inset=([x,z]:P,[u,v]:P):P=>{
      const s=1.3/Math.hypot(x-u,z-v);
      return [x+s*(u-x),z+s*(v-z)];
    };
    const outline=[inset(a,r[3]),inset(b,r[2]),r[2],r[3]];
    const boxes={1:{shutterBox:'white'},2:{shutterBox:'white'},3:{shutterBox:'white'},4:{shutterBox:'white'}};
    return {...h,front:{...f,setbackDepth:1.3,bayDetails:f.bayDetails??{2:boxes,3:boxes,4:boxes,5:boxes},profile:{...m,ridge:36.67,
      measured:{outline,roof:{slopes:[shift(outline[0],[-.1634,-.17,37.831]),
        shift(outline[0],[.2537,.2681,34.8047])],groups:[[0,1]],caps:[
          {ring:rect(3.21,5.51,1.44,.68),plane:[0,0,37.16],chimney:true},
          {ring:rect(10.24,4.27,.93,.62),plane:[0,0,37.65],chimney:true},
        ]}}}}};
  }
  if (h.seed!==184515369 || a[0]!==-414.9 || !onFloor(h,19.49) || h.lidar?.eaves!==27.3 ||
      h.lidar.parts || h.lidar.compound || h.lidar.planes || h.front || r.length!==4) return h;
  const p=at(2.46,5.07),q=at(9.49,5.07),j=at(9.49,13.55);
  const main=[p,q,j,at(2.02,10.38)];
  return {...h,floors:3,lidar:undefined,joined:[false,true],open:[3],
    front:{from:2026,wall:'white',band:'limeSand',frame:'white',pane:'plain',bays:3,ground:'dww',
      rows:['www','www'],bare:true,profile:{eaves:28.27,ridge:30.54,parts:[
        {ring:main,edges:[0,-1,2,3],eaves:28.27,ridge:30.54,
          planes:[shift(p,[.4509,.286,26.7838]),shift(p,[-.4156,-.1927,33.3266])],
          panels:[light(4.85,5.93,1.34,1.27),light(7.68,6.12,1.4,1.36)]},
        {ring:[j,q,at(13.2,5.36),at(13.15,15.09)],edges:[-1,0,1,2],eaves:27.14,ridge:29.72,
          planes:[shift(j,[.4565,.2989,25.6774]),shift(j,[-.4251,-.2076,32.4702])]},
      ]}}};
}

export function ervaScreen(kit:MeshKit,h:House) {
  if(h.seed!==184515369 || !h.outline || h.front?.profile?.parts?.length!==2 || h.front.profile.eaves!==28.27) return;
  const [[x,z],[u,v]]=h.outline,l=Math.hypot(u-x,v-z);
  const wall=facade(kit,x,z,(z-v)/l,(u-x)/l),saved=kit.material;
  const block=(a:number,b:number,y0:number,y1:number,d0:number,d1:number)=>{
    const ring=(y:number)=>[wall.at(a,y,d0),wall.at(b,y,d0),wall.at(b,y,d1),wall.at(a,y,d1)];
    kit.loft(ring(y0),ring(y1),[true,true]);
  };
  kit.material='white';
  for(let i=0;i<5;i++){
    const a=3.22+i*2.08;
    block(a,a+.35,h.foot-.07,22.58,-.59,-.18);
  }
  block(3.22,11.89,22.58,23.05,-.59,-.18);
  block(3.22,3.54,h.foot-.07,23.04,-5.06,-.59);
  block(11.57,11.89,h.foot-.07,23.04,-5.22,-.59);
  // Keep the four tall openings clear under the low tiled shelter.
  block(6.16,6.42,h.foot-.07,22.92,-2.14,-1.88);
  block(6.16,11.57,22.68,22.92,-2.14,-1.88);
  kit.material='tile';
  block(6.12,11.57,22.92,23.05,-2.2,-.59);
  kit.material=saved;
}

