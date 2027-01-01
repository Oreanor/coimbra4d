import { onFloor } from './sameFloor.ts';
import type { House, P, RoofPanel, RoofPlane } from './city.ts';
import type { Look } from './houses.ts';

// Beco de São Marcos. Coordinates refer to the first facade, with depth
// towards the garden. Keep the 2026 survey off re-plotted and dated houses.
const plots=new Map<number,[number,number,number,P[]]>([
  [1228442328,[3483,69.6,3,[[-130.3,-139.3],[-142.6,-131.6],[-135.3,-124.7],[-125.3,-132.9]]]],
  [1282745607,[4845,68.55,2,[[-142.6,-131.6],[-149,-127.5],[-143.1,-120.2],[-139.9,-123.3],[-138.5,-122],[-135.3,-124.7]]]],
  [1761514847,[7425,68.35,1,[[-149,-127.5],[-151.3,-125.6],[-145.3,-117.9],[-143.1,-120.2]]]],
  [608381503,[7831,72.78,1,[[-122.5,-143.4],[-116.6,-141.1],[-115.7,-144.8],[-121.2,-146.6]]]],
  [464331716,[7881,72.67,1,[[-115.2,-146.2],[-113,-147.1],[-115.7,-153],[-119.3,-150.3]]]],
]);

function frame(r:P[]) {
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),e=(a-x)/l,s=(b-z)/l;
  const at=(u:number,v:number):P=>[x+u*e+v*s,z+u*s-v*e];
  const box=(u:number,v:number,w:number,d:number)=>[at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d)];
  const solar=(u:number,v:number,w:number,d:number,count:number):RoofPanel=>({
    kind:'solar',count,corner:at(u,v),across:[e*w,s*w],up:[s*d,-e*d]});
  const stack=(u:number,v:number,h:number,w=.6,d=.6)=>({
    ring:box(u-w/2,v-d/2,w,d),plane:[0,0,h] as RoofPlane,chimney:true});
  const cut=(i:number,value:number,depth=false):P=>{
    const f=([a,b]:P)=>depth?(a-x)*s-(b-z)*e:(a-x)*e+(b-z)*s;
    const p=r[i],q=r[(i+1)%r.length],t=(value-f(p))/(f(q)-f(p));
    return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
  };
  return {at,box,solar,stack,cut};
}

export function marcosSurvey(h:House):House {
  const plot=plots.get(h.seed),r=h.outline,old=h.lidar;
  if(!plot || !r || h.front || old?.compound || old?.parts || !onFloor(h,plot[1]) ||
      h.floors!==plot[2] || JSON.stringify(r)!==JSON.stringify(plot[3])) return h;
  const n=plot[0],{solar,stack,cut}=frame(r);
  if(n===3483 && old?.eaves===79.51 && old.planes?.length===2)
    return {...h,lidar:{eaves:old.eaves,ridge:81.61,previous:old.previous,compound:{
      slopes:old.planes,groups:[[0,1]],finish:'tile',
      panels:[solar(.36,4.96,2.1,1.52,2),solar(8.27,5.55,4.02,1.57,4)],
      caps:[stack(1.31,.91,81.56,.78,.85),stack(13.45,1.34,81.61,.91,.72)]}}};
  if(n===4845 && old?.eaves===76.2 && !old.planes)
    return {...h,adjoining:[{edge:4,start:0,end:4.19,top:82.1}],lidar:{
      eaves:75.89,ridge:77.84,compound:{finish:'tile',groups:[[0,1,2]],
        slopes:[[-.28704,.29676,75.79516],[.20491,-.16228,78.85731],[.221,.337,75.88]],
        panels:[solar(.02,3.98,1.46,3.78,2)]}}};
  if(old) return h;
  if(n===7831) return {...h,lidar:{eaves:75.29,ridge:76.33,compound:{
    slopes:[[.13882,.09422,75.29511]],groups:[[0]],finish:'tile'}}};
  const shifted=(p:P,x:number,z:number,y:number):RoofPlane=>
    [x,z,y+x*(p[0]-r[0][0])+z*(p[1]-r[0][1])];
  if(n===7425) {
    // The high strip continues 4845. The low roof ends before the yard.
    const a=cut(0,1.25),b=cut(2,1.25),c=cut(1,5.25,true);
    const t=5.25/Math.hypot(b[0]-a[0],b[1]-a[1]);
    const d:P=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    return {...h,lidar:{eaves:72.1,ridge:76.98,parts:[
      {ring:[r[0],a,b,r[3]],edges:[0,-1,2,3],eaves:76.64,ridge:76.98,planes:[[.19388,-.17221,76.97446]]},
      {ring:[a,r[1],c,d],edges:[0,1,-1,-1],eaves:72.1,ridge:73.38,
        planes:[shifted(a,.28281,.39104,72.09454),shifted(a,-.33512,-.35722,74.5553)]}]}};
  }
  if(n===7881) {
    const a=cut(0,1.17),b=cut(2,1.17);
    return {...h,lidar:{eaves:76.1,ridge:80.33,parts:[
      {ring:[r[0],a,b,r[3]],edges:[0,-1,2,3],eaves:76.1,ridge:76.7,finish:'white',planes:[[.18806,-.05884,76.40898]]},
      {ring:[a,r[1],r[2],b],edges:[0,1,2,-1],eaves:80.05,ridge:80.33,planes:[shifted(a,.12935,-.05475,79.89895)]}]}};
  }
  return h;
}

export function marcosWing(h:House,look:Look,top:number):Look {
  // Do not generate doors on the narrow overhangs of the adjoining roofs.
  return {...look,floors:[top-h.floor],jetty:0,holes(s,i,l) {
    return top<73 && s.first ? look.holes(s,i,l).filter(o=>Math.abs(o.u)+o.half<l/2) : [];
  }};
}

