import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPart, RoofPanel, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { Vector3 } from 'three';

// Rua Cais da Estação. Roof returns measured against the 2021/24 CMC
// contours. Keep the 2026 corrections local to the recorded footprints.
const lots=new Map<number,[number,number,number,P[]]>([
  [1377117152,[1574,21.42,4,[[-674.8,-272.8],[-662.5,-254.6],[-652,-262],[-664.3,-279.8]]]],
  [1244829666,[467,21.14,8,[[-611.4,-202.2],[-623.7,-220.9],[-634.2,-214.1],[-616.4,-187.7],[-600.9,-190.4],[-603.2,-203.6]]]],
  [962798796,[191,21.31,2,[[-657,-180.8],[-663.4,-213.6],[-697.6,-206.8],[-681.6,-176.7]]]],
  [1944802978,[718,21.3,4,[[-663,-254.3],[-652.1,-238.3],[-633.8,-250.1],[-644.7,-266.5]]]],
  [352855043,[498,21.27,2,[[-634.7,-233.7],[-602.3,-255.1],[-609.6,-265.6],[-641.5,-243.7]]]],
  [1250077362,[805,21.36,2,[[-672.1,-237.4],[-688.9,-262.9],[-699,-256.5],[-681.6,-231]]]],
]);

function frame(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),e=(a-x)/l,s=(b-z)/l;
  const at=(u:number,v:number):P=>[x+u*e+v*s,z+u*s-v*e];
  const box=(u:number,v:number,w:number,d:number)=>[at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d)];
  const light=(u:number,v:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:at(u,v),across:[e*w,s*w],up:[s*d,-e*d]});
  const stack=(u:number,v:number,h:number,w=.6,d=.6)=>({
    ring:box(u-w/2,v-d/2,w,d),plane:[0,0,h] as RoofPlane,chimney:true});
  const cut=(i:number,value:number,depth=false):P=>{
    const f=([a,b]:P)=>depth?(a-x)*s-(b-z)*e:(a-x)*e+(b-z)*s;
    const p=r[i],q=r[(i+1)%r.length],t=(value-f(p))/(f(q)-f(p));
    return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  };
  return {at,box,light,stack,cut};
}

function oleiros(r:P[]):RoofPart[] {
  const {at,light,stack,cut,box}=frame(r);
  const a=at(3.81,9.18),b=cut(3,9.18,true),c=cut(0,15.4),d=at(15.4,9.58);
  const e=at(11.98,9.58),f=cut(2,11.98);
  return [
    {ring:[r[0],a,b,r[4],r[5]],edges:[-1,-1,3,4,5],eaves:45.12,ridge:47.78,
      planes:[[.07019,.39832,45.19059],[-.07611,-.39518,50.14846],[.51074,-.34166,50.42219]],
      panels:[light(-6.19,-3.39,1.05,1.2),light(-4.84,1.77,.82,.86)],
      caps:[stack(-4.02,.91,50.18,.92,1.02),stack(-8.14,-2.14,48.46,.75,.73),
        stack(-8.38,7.66,46.84),stack(-4.92,7.21,46.57),stack(-1.18,7.21,46.67)]},
    {ring:[r[0],c,d,e,f,r[3],b,a],edges:[0,-1,-1,-1,2,3,-1,-1],eaves:39.28,ridge:42.27,finish:'white',
      planes:[[0,0,39.28]],caps:[{ring:[at(9.9,1.02),at(15.28,1.02),at(15.28,9.55),
        at(5.3,9.55),at(5.3,5.1),at(9.9,5.1)],plane:[0,0,42.27],finish:'slate'},
        {ring:box(2.07,10.64,9.61,.46),plane:[0,0,40.4],finish:'white'}]},
    {ring:[c,r[1],r[2],f,e,d],edges:[0,1,2,-1,-1,-1],eaves:36.48,ridge:36.48,
      planes:[[0,0,36.48]],finish:'white'},
  ];
}

function sheds(r:P[]):RoofPart[] {
  const {cut,light}=frame(r);
  const profiles:RoofPlane[]=[[-.04412,-.2446,26.66261],[-.04353,-.24221,24.68946],
    [-.04411,-.24617,22.60836],[-.04443,-.24882,20.51792]];
  const steps=[8.12,16.28,24.54];
  const front=[r[0],...steps.map(t=>cut(0,t)),r[1]],back=[r[3],...steps.map(t=>cut(2,t)),r[2]];
  return profiles.map(([a,b,c],i)=>{
    const start=front[i];
    return {ring:[start,front[i+1],back[i+1],back[i]],edges:[0,i===3?1:-1,2,i===0?3:-1],
      eaves:26.66,ridge:28.69,planes:[[a,b,c+a*(start[0]-r[0][0])+b*(start[1]-r[0][1])]],
      finish:'gravel',panels:i===1?[light(11.9,23.81,1.63,.65),light(11.9,25.48,1.63,.65)]:
        i===2?[light(20.1,24.93,1.75,.79)]:undefined};
  });
}

function gallery(r:P[]):RoofPart[] {
  const {at,cut,light,stack,box}=frame(r);
  const a=cut(1,14.29,true),b=cut(3,14.29,true);
  const arc=Array.from({length:13},(_,i)=>at(16.03-i,15.1+.91*(1-((i-6)/6)**2)));
  const back=[a,at(16.03,14.29),...arc,at(4.03,14.29),b];
  return [
    {ring:[r[0],r[1],...back],edges:[0,1,...back.slice(1).map(()=>-1),3],eaves:34.3,ridge:36.77,
      planes:[[.2939,-.19383,34.02168],[-.29467,.19568,39.51656],[0,0,34.3]],groups:[[0,1],[2]],
      caps:[{ring:box(8.35,7.4,3.54,4.87),plane:[0,0,36.76],finish:'slate'},
        {ring:box(8.35,3.61,3.54,3.41),plane:[0,0,34.42],sunken:true,finish:'slate'},
        ...[6.91,12.95,16.2].map(u=>stack(u,4.68,37.05,.72,.74)),
        stack(12.4,11.31,38.52,.62,.75),stack(7.46,11.31,37.24,.62,.75)],
      panels:[1.2,5.49,13.43,17.42].map(u=>light(u,9.12,.62,.75))},
    {ring:[a,r[2],r[3],...back.slice(1).reverse()],edges:[1,2,3,...back.slice(1).map(()=>-1)],
      eaves:25.33,ridge:25.33,planes:[[0,0,25.33]],finish:'gravel'},
  ];
}

export function caisSurvey(h:House):House {
  const p=lots.get(h.seed),r=h.outline,old=h.lidar;
  if(p?.[0]===1574 && r && onFloor(h,21.42) && !h.front && h.floors===4 &&
      old?.eaves===34.82 && old.compound?.caps?.length===1 &&
      old.compound.caps[0].plane[2]===37.4522 && JSON.stringify(r)===JSON.stringify(p[3])) {
    const {box,light,stack,cut}=frame(r);
    const panels=(u:number,v:number,length:number):RoofPanel[]=>[0,1].map(i=>({
      ...light(u,v+i*(length+.22),1.69,length),kind:'solar' as const,count:2}));
    return {...h,lidar:{...old,compound:{...old.compound,caps:[...old.compound.caps,
      stack(11.42,4.4,37.5,.87,.8),stack(10.16,9.59,37.53,.81,.76),
      {ring:[r[0],cut(0,6.35),cut(2,6.35),r[3]],plane:[0,0,34.29],sunken:true},
      {ring:box(15.78,6.51,1.42,5.96),plane:[0,0,37.25]},
      {ring:box(13.68,6.65,2.1,5.67),plane:[0,0,38.85],finish:'slate',panels:panels(13.9,6.82,2.54)},
      {ring:box(18.14,7.77,2.65,3.75),plane:[0,0,37.79],finish:'slate',panels:panels(18.67,7.99,1.53)},
    ]}}};
  }
  if (!p || !r || !onFloor(h,p[1]) || h.floors!==p[2] || JSON.stringify(r)!==JSON.stringify(p[3]) ||
      h.front || h.streetWalls || h.courts || h.towers || h.adjoining ||
      old?.compound || old?.planes || old?.parapets) return h;
  if (p[0]===467 && !old)
    return {...h,adjoining:[{edge:4,start:0,end:13.6,top:47.1}],
      lidar:{eaves:45.12,ridge:47.78,parts:oleiros(r)}};
  if (p[0]===191 && old?.eaves===27 && !old.parts)
    return {...h,adjoining:[{edge:2,start:0,end:35,top:28.9}],
      lidar:{eaves:26.66,ridge:28.69,openingEaves:26.66,parts:sheds(r)}};
  if (p[0]===718 && old?.eaves===34.3 && old.parts?.length===2 &&
      old.parts[1].eaves===25.3 && !old.parts.some(t=>t.planes))
    return {...h,lidar:{eaves:34.3,ridge:36.77,parts:gallery(r)}};
  if (p[0]===805 && old?.eaves===26.5 && !old.parts)
    return {...h,lidar:{eaves:26.09,ridge:28.03,compound:{finish:'white',
      slopes:[[-.24349,.1607,26.08805],[.24706,-.16222,29.99863]],groups:[[0,1]]}}};
  if (p[0]===498 && old?.eaves===26.8 && !old.parts) {
    const {box,light}=frame(r);
    return {...h,lidar:{eaves:26.31,ridge:29.61,compound:{finish:'slate',slopes:[
      [.30174,.44607,32.77883],[-.29708,-.44583,26.31399],[-.45686,.30004,48.07799],[.43031,-.28578,27.04119]],
      groups:[[0,1,2,3]],caps:[{ring:box(3.56,4.48,31.72,3.32),plane:[0,0,27.09],sunken:true,finish:'slate'}],
      panels:[light(15.62,2.1,.69,.79)]}}};
  }
  return h;
}

export function caisWing(h:House,look:Look,wing:RoofPart):Look {
  if(h.seed!==1244829666 || h.lidar?.eaves!==45.12) return look;
  const n=wing.eaves===45.12?8:wing.eaves===39.28?6:5;
  return {...look,floors:Array(n).fill((wing.eaves-h.floor)/n),jetty:0,
    holes(s,i,l) {
      // The visible Oleiros frontage is edge 3. Edge 4 is inside 3495.
      if (n===8 && s.edge===3)
        return look.holes({...s,first:false,face:'front'},i,l)
          .map(o=>o.balcony ? {...o,balcony:undefined,y0:.8} : o);
      return look.holes(s,i,l);
    }};
}

export function caisFrame(kit:MeshKit,h:House) {
  if(h.seed!==352855043 || h.lidar?.eaves!==26.31 || !h.outline ||
    !h.lidar.compound?.caps?.[0].sunken) return;
  const {at}=frame(h.outline),up=new Vector3(0,1,0);
  const point=(u:number,v:number,y:number)=>{
    const [x,z]=at(u,v);return new Vector3(x,y,z);
  };
  kit.material='iron';
  for(let i=0;i<9;i++) {
    const u=3.64+i*3.94,peak=point(u,6.11,29.61);
    const bearing=(v:number)=>{
      const [x,z]=at(u,v);
      return point(u,v,Math.min(...h.lidar!.compound!.slopes.map(([a,b,c])=>
        a*(x-h.outline![0][0])+b*(z-h.outline![0][1])+c)));
    };
    const a=bearing(4.41),b=bearing(7.87);
    kit.beam(a,peak,.12,.17,up,[true,true]);
    kit.beam(peak,b,.12,.17,up,[true,true]);
    kit.beam(a,b,.12,.13,up,[true,true]);
  }
  kit.beam(point(3.57,6.11,29.6),point(35.28,6.11,29.6),.14,.11,up,[true,true]);
}

