import type { CompoundRoof, House, P, RoofPlane } from './city.ts';
import { inset, into, off, rise, slab, turned, type Line } from './surveyKit.ts';

// Rua de Simões de Castro, 2026. CMC 2021/24 and the DGT laser of 2024.
type Caps=NonNullable<CompoundRoof['caps']>;
const level=(y:number):RoofPlane=>[0,0,y];
const flue=(x:number,z:number,y:number):Caps[number]=>({ring:slab([x-.35,z-.3],[x+.35,z+.3],.4,[x+1,z-1]),plane:level(y),chimney:true});
const middle=(ring:P[]):P=>[ring.reduce((s,p)=>s+p[0],0)/ring.length,ring.reduce((s,p)=>s+p[1],0)/ring.length];

/** Upper storey behind a terrace, `back` metres from the street. Two slopes run from gable to gable. */
function upper(h:House,ring:P[],roof:{eaves:number;k:number;rear:number;from:number},extra:Partial<CompoundRoof>={}):CompoundRoof {
  const [a,b,c,d]=h.outline!,mid=middle(h.outline!),street:Line=[a,b],back:Line=[c,d];
  const s=into(street,mid);
  return {slopes:[rise(ring[0],[[a[0]+s[0]*roof.from,a[1]+s[1]*roof.from],[b[0]+s[0]*roof.from,b[1]+s[1]*roof.from]],mid,roof.eaves,roof.k),
    rise(ring[0],back,mid,roof.rear,roof.k),...(extra.slopes ?? [])],groups:[[0,1],...(extra.groups ?? [])],caps:extra.caps,panels:extra.panels,finish:extra.finish};
}

export function castroPlot(h: House): House {
  if (!h.outline) return h;
  const front=h.front,profile=front?.profile,mid=middle(h.outline),[a,b,c,d]=h.outline;
  switch (h.seed) {
    // №918. Two grey boxes stand on the ridge, four flues. The slope runs on over the southern half of the
    // terrace, with dark red and white sheets by the street. The light shelter over the other half (3–8 m) is left out: its supports are unknown.
    case 1498204940: {
      if (!front || profile?.eaves!==41.55 || front.tiers?.length!==2 || front.tiers[1].measured) break;
      const street:Line=[a,b],l=Math.hypot(b[0]-a[0],b[1]-a[1]),open=13.2,near=inset(h.outline,[.3,0,0,0]),deep=inset(h.outline,[2.2,0,0,0]);
      const at=(p:P,q:P,t:number):P=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])],split=open/Math.hypot(near[1][0]-near[0][0],near[1][1]-near[0][1]);
      const ring:P[]=[deep[0],at(deep[0],deep[1],split),at(near[0],near[1],split),near[1],near[2],near[3]];
      const sheet=(s0:number,s1:number,finish:'red'|'white'):Caps[number]=>({ring:turned([off(street,mid,s0,.35),off(street,mid,s1,.35),off(street,mid,s1,2.25),off(street,mid,s0,2.25)]),
        plane:rise(ring[0],[off(street,mid,0,2.2),off(street,mid,l,2.2)],mid,40.99,.385),finish});
      return {...h,front:{...front,profile:{...profile,eaves:40.15},tiers:[{...front.tiers[0],rails:[[0,0,open/l]]},{...front.tiers[1],inset:[.3,0,0,0],jog:[open,1.9,'left'],measured:{outline:ring,roof:upper(h,ring,
        {eaves:40.95,k:.385,rear:40.6,from:2.2},{caps:[
          {ring:turned([[-523.2,-368],[-519.6,-371.8],[-515.4,-368.4],[-519.4,-364.6]]),plane:level(43.58),finish:'slate'},
          {ring:turned([[-516.2,-361.9],[-512.2,-365.9],[-506.4,-361.1],[-511.1,-357.1]]),plane:level(43.55),finish:'slate'},
          sheet(17,20.5,'red'),sheet(20.6,l-.1,'white'),
          flue(-523.4,-371.4,43.1),flue(-518.3,-363.9,43),flue(-507,-353.9,43),flue(-505.6,-355.5,43.4)]})}}]}};
    }
    // №863. A terrace in front of the top storey, its right half roofed over with light sheets, and a grey box behind.
    case 114238231: {
      if (!front || profile?.eaves!==40.65 || front.tiers?.length!==3 || front.tiers[2].measured) break;
      const street:Line=[a,b],l=Math.hypot(b[0]-a[0],b[1]-a[1]),base=inset(h.outline,[1.74,0,0,0]),deep=inset(h.outline,[4.16,0,0,0]),split=11/Math.hypot(base[1][0]-base[0][0],base[1][1]-base[0][1]);
      const at=(p:P,q:P,t:number):P=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
      const ring:P[]=[deep[0],at(deep[0],deep[1],split),at(base[0],base[1],split),base[1],base[2],base[3]];
      return {...h,front:{...front,profile:{...profile,eaves:40.2},tiers:[front.tiers[0],front.tiers[1],
        {...front.tiers[2],measured:{outline:ring,roof:upper(h,ring,
          {eaves:40.55,k:.44,rear:40.7,from:4.3},{slopes:[level(40.25)],groups:[[2]],caps:[
            {ring:turned([off(street,mid,11.1,.75),off(street,mid,l-.05,.75),off(street,mid,l-.05,3.6),off(street,mid,11.1,3.6)]),plane:level(40.31),finish:'white'},
            {ring:turned([[-553.4,-352.2],[-551.3,-355.9],[-546.9,-353.3],[-550.1,-349.4]]),plane:level(44.3),finish:'slate'},
            flue(-553.5,-348.5,43.3)]})}}]}};
    }
    // №1241. The ridge runs from gable to gable, a hipped tiled tower with a dark light on top.
    case 358963667: {
      if (!front || profile?.eaves!==40.55 || front.tiers?.length!==2 || front.tiers[1].measured) break;
      const ring=inset(h.outline,[3.8,0,0,0]),street:Line=[a,b];
      return {...h,adjoining:[{edge:2,start:0,end:Math.hypot(d[0]-c[0],d[1]-c[1]),top:27.2}],front:{...front,tiers:[front.tiers[0],{...front.tiers[1],measured:{outline:ring,roof:upper(h,ring,
        {eaves:40.75,k:.43,rear:41.15,from:3.8},{caps:[
          {ring:turned([off(street,mid,6.6,6),off(street,mid,12.3,6),off(street,mid,12.3,11),off(street,mid,6.6,11)]),plane:level(43.2),hipRise:1,tiled:true},
          flue(-569,-362.6,43)]})}}]}};
    }
    // №881. The top storey reaches further back, a low roof over it.
    case 1603355157: {
      if (!front || profile?.eaves!==37.66 || front.tiers?.length!==2 || !front.roofRooms) break;
      const ring=inset(h.outline,[0,0,2.7,0]),street:Line=[a,b],o=ring[0],n=Math.hypot(b[0]-a[0],b[1]-a[1]),end=17.8;
      const line=(t:number):Line=>[off(street,mid,0,t),off(street,mid,n,t)];
      const box=(s0:number,s1:number,d0:number,d1:number)=>turned([off(street,mid,s0,d0),off(street,mid,s1,d0),off(street,mid,s1,d1),off(street,mid,s0,d1)]);
      return {...h,adjoining:[{edge:2,start:0,end:Math.hypot(d[0]-c[0],d[1]-c[1]),top:23.45}],front:{...front,roofRooms:undefined,roomPlan:undefined,upperRoomPlan:undefined,tiers:[front.tiers[0],
        {...front.tiers[1],inset:[0,0,2.7,0],measured:{outline:ring,roof:{slopes:[level(37.68)],groups:[[0]],caps:[
          {ring:box(.1,n-.1,2.75,10.4),plane:rise(o,line(2.75),mid,40.65,.08),finish:'slate'},
          {ring:box(.1,n-.1,10.4,end),plane:rise(o,line(10.4),off(street,mid,8,15),41.26,-.08),finish:'slate'},
          {ring:box(.15,3.75,5.9,13),plane:rise(o,line(5.9),off(street,mid,8,15),43.65,-.13),finish:'slate'}]}}}]}};
    }
    // №573. Light sheets with eight dark translucent strips.
    case 1071796219: {
      if (!h.lidar?.planes || h.lidar.compound) break;
      const {planes,...lidar}=h.lidar;
      return {...h,lidar:{...lidar,compound:{finish:'white',slopes:planes,groups:[[0,1]],caps:([
        [[-561.7,-347.4],[1.3,1.3],[2.75,-3.1]],[[-558.7,-344.6],[1.35,1.2],[2.4,-2.5]],
        [[-555,-341.2],[1.35,1.3],[2.85,-3.2]],[[-551.9,-338.4],[1.35,1.3],[2.95,-3.2]],
        [[-570.2,-336.35],[.8,.73],[2.5,-2.7]],[[-567.1,-333.6],[.8,.73],[2.5,-2.7]],
        [[-563.95,-330.9],[.8,.73],[2.5,-2.7]],[[-560.9,-328.2],[.8,.73],[2.5,-2.7]]] as [P,P,P][]).map(([p,q,u]):Caps[number]=>{
        // Dark translucent sheets lie in the slope itself.
        const [x,z,y]=planes.reduce((m,v)=>m[0]*(p[0]-a[0])+m[1]*(p[1]-a[1])+m[2]<v[0]*(p[0]-a[0])+v[1]*(p[1]-a[1])+v[2] ? m : v);
        return {ring:turned([p,[p[0]+q[0],p[1]+q[1]],[p[0]+q[0]+u[0],p[1]+q[1]+u[1]],[p[0]+u[0],p[1]+u[1]]]),plane:[x,z,y+.04],finish:'slate'};
      })}}};
    }
    // №464. Smooth red sheets on every bay.
    case 698664137:
      // Its nearly flat bays are of the same sheets: without a finish of their own they would be drawn as gravel.
      return front ? {...h,front:{...front,roofFinish:'red',...(profile?.measured ? {profile:{...profile,measured:{...profile.measured,
        roof:{...profile.measured.roof,finish:'red'}}}} : {})}} : h;
    // №263. The half by the street has dark red sheets instead of tiles and ridges of its own, lower and set aside.
    case 822372739: {
      const m=profile?.measured;
      if (!front || !profile || !m || m.roof.caps || m.roof.slopes.length!==8) break;
      // Coordinates along the street (q) and into the block (s): x=(s+q)/2, z=(s-q)/2. The coverings meet at s=-838.5.
      const at=(q:number,s:number):P=>[(s+q)/2,(s-q)/2],o=m.outline[0],cut=-838.5-o[0]-o[1];
      const sheets:RoofPlane[]=[[-0.221,0.221,30.91],
        [0.273,-0.273,16.49],
        [-0.252,0.252,29.45],
        [0.277,-0.277,19.96],
        [-0.257,0.257,27.11],
        [0.246,-0.246,24.01]];
      const n=m.roof.slopes.length,tiles:RoofPlane=[-5,-5,24+5*cut],red:RoofPlane=[5,5,24-5*cut];
      // Ridges and valleys where neighbouring planes meet; every plane falls along q only. The first sheet ends at the flat edge of the wall.
      const seams=[-216.8+(m.roof.slopes[6][2]-sheets[0][2])/sheets[0][0],...sheets.slice(1).map(([x,,y],i)=>-216.8+(y-sheets[i][2])/(sheets[i][0]-x)),-216.4];
      return {...h,front:{...front,profile:{...profile,measured:{...m,roof:{...m.roof,slopes:[...m.roof.slopes,...sheets,tiles,red],
        groups:[[0,1,7,n+6],[2,3,7,n+6],[4,5,7,n+6],[6],[n,n+1,n+7],[n+2,n+3,n+7],[n+4,n+5,n+7]],
        caps:sheets.map(([x,z,y],i):Caps[number]=>({ring:turned([at(seams[i],-838.2),at(seams[i+1],-838.2),at(seams[i+1],-823),at(seams[i],-823)]),plane:[x,z,y+.04],finish:'red'}))}}}}};
    }
    // №1475. A gable to the neighbour, a hip over the corner, tubes of a water heater.
    case 1946408925: {
      if (!front || profile?.eaves!==27.5 || profile.measured) break;
      return {...h,front:{...front,profile:{...profile,eaves:26.9,ridge:31.8,fullDepth:true,measured:{outline:h.outline,roof:{
        slopes:[rise(a,[a,b],mid,26.95,.69),rise(a,[b,c],mid,27.8,.52),rise(a,[c,d],mid,27.8,.7)],groups:[[0,1,2]],
        panels:[{kind:'solar',corner:off([a,b],mid,5,3.9),across:[(a[0]-b[0])*.186,(a[1]-b[1])*.186],up:(([x,z]):P=>[x*2.3,z*2.3])(into([a,b],mid)),count:6}]}}}}};
    }
    // №3143. Sheets over a yard: one level by the hall, the open part lower.
    case 1533739843: {
      if (front || h.lidar || h.outline.length!==8) break;
      const [,,,,e,f,g,k]=h.outline,p:P=[b[0]+.36*(c[0]-b[0]),b[1]+.36*(c[1]-b[1])];
      return {...h,lidar:{eaves:21.6,ridge:23.5,parts:[
        {ring:[a,b,p,k],edges:[0,1,-1,7],eaves:21.6,ridge:21.6,finish:'gravel',planes:[level(21.6)]},
        {ring:[k,p,c,f,g],edges:[-1,1,-1,5,6],eaves:23.35,ridge:23.35,finish:'gravel',planes:[level(23.35)]},
        {ring:[c,d,e,f],edges:[2,3,4,-1],eaves:23.35,ridge:23.35,finish:'gravel',planes:[level(23.35)]}]}};
    }
    // №4160 and 5455. One ridge over two old houses, the rear slope of the first in grey sheets.
    case 1758399542: {
      if (!front || profile?.eaves!==22.3 || profile.measured) break;
      const street=rise(a,[a,b],mid,22.5,.31),rear=rise(a,[c,d],mid,20.2,.42),l:Line=[a,b],n=Math.hypot(b[0]-a[0],b[1]-a[1]);
      return {...h,front:{...front,blindEdges:[...(front.blindEdges ?? []),2],eavesDrop:{1:2.3,2:2.3,3:2.3},profile:{eaves:22.45,ridge:23.6,fullDepth:true,measured:{outline:h.outline,roof:{
        slopes:[street,rear],groups:[[0,1]],
        caps:[{ring:turned([off(l,mid,.05,3.75),off(l,mid,n-.05,3.75),[c[0]-.05,c[1]-.05],[d[0]+.05,d[1]+.05]]),plane:[rear[0],rear[1],rear[2]+.05],finish:'slate'}]}}}}};
    }
    case 784916757: {
      if (!front || profile?.eaves!==22.45 || profile.measured) break;
      const top:Line=[off([a,b],[-481,-323],0,3),off([a,b],[-481,-323],5,3)];
      return {...h,front:{...front,eavesDrop:{1:1.5,2:1.5,3:1.5,4:1.5,5:1.5,6:1.5,7:1.5},profile:{eaves:22.6,ridge:23.55,fullDepth:true,measured:{outline:h.outline,roof:{
        slopes:[rise(a,[a,b],[-481,-323],22.65,.3),rise(a,top,[-481,-323],23.55,-.31)],groups:[[0,1]]}}}}};
    }
  }
  return h;
}
