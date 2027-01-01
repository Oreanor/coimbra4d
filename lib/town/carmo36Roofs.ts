import type { House, P, RoofPlane } from './city.ts';
import { into, off, rise, slab, turned, type Line } from './surveyKit.ts';

// Rua do Carmo, CMC 2021/24 and DGT. Each pitch starts at its own ring origin.
/** Houses of the street with a measured front: only their roofs change. */
function carmoRoof(h: House): House | undefined {
  const front=h.front, profile=front?.profile;
  if (!h.outline || !front || !profile || profile.measured || profile.parts) return;
  const [a,b,c,d,e,f]=h.outline, o=a;
  // №183. Narrow tiled wings round a flat deck, terraces behind the parapets of two streets, a glass lantern.
  if (h.seed===1789405345 && h.outline.length===4 && profile.eaves===31.3) {
    const mid:P=[-549,-254], ab:Line=[a,b], bc:Line=[b,c], cd:Line=[c,d], deck=36.1;
    const east:Line=[off(ab,mid,4.5,1.6),off(ab,mid,20,4.3)], west:Line=[off(cd,mid,2,3.2),off(cd,mid,25,8.4)];
    const wing=(line:Line,y:number,k:number,ridge:number):[RoofPlane,RoofPlane]=>{
      const s=into(line,mid),r=line.map(([x,z]):P=>[x+s[0]*ridge,z+s[1]*ridge]) as Line;
      return [rise(o,line,mid,y,k),rise(o,r,mid,y+k*ridge,-.75)];
    };
    const [e0,e1]=wing(east,33.1,.61,6.7), [n0,n1]=wing(bc,33.1,.63,6.5), [w0,w1]=wing(west,36.05,.4,2.8);
    const step=rise(o,west,mid,32.5,25), axis:Line=[off(bc,mid,16.7,0),off(bc,mid,16.7,9)];
    const gable=[10.4,21].map((s)=>rise(o,axis,off(bc,mid,s,4),37.2,-.4));
    const cheek=[10.4,21].map((s)=>rise(o,[off(bc,mid,s,0),off(bc,mid,s,9)],off(bc,mid,16.7,4),32.5,25));
    const from:P=[-553.3,-250.5], to:P=[-542.3,-257.7];
    const pitch=(side:P)=>{
      const n=into([from,to],side), far:Line=[[from[0]+n[0]*1.75,from[1]+n[1]*1.75],[to[0]+n[0]*1.75,to[1]+n[1]*1.75]];
      return {ring:turned([from,to,far[1],far[0]]),plane:rise(o,far,from,36.95,.52),finish:'glassRoof' as const};
    };
    return {...h,front:{...front,roofWell:undefined,profile:{...profile,ridge:37.2,fullDepth:true,measured:{outline:h.outline,roof:{
      slopes:[[0,0,32.5],[0,0,deck],step,e0,e1,n0,n1,w0,w1,gable[0],gable[1],cheek[0],cheek[1]],
      groups:[[0],[1,2,3,5],[2,3,4,5],[2,3,5,6],[2,3,5,7,8],[9,10,11,12,6]],
      caps:[pitch(d),pitch(b),
        {ring:slab([-535.6,-249.6],[-533.1,-251.2],1.5,b),plane:[0,0,38.6],finish:'white' as const},
        {ring:slab([-547.6,-242.6],[-538.4,-248.7],.55,b),plane:[0,0,32.7],sunken:true},
        {ring:slab([-549.6,-268.4],[-548.5,-269.1],.6,mid),plane:[0,0,37.6],chimney:true},
        {ring:slab([-540,-261.4],[-539.2,-261.7],.35,mid),plane:[0,0,37.7],chimney:true}],
      panels:[{kind:'solar',corner:[-546.4,-246.6],across:[7.3,-4.6],up:[-.55,-.85],count:7},
        {kind:'solar',corner:[-545.5,-244.6],across:[7.3,-4.6],up:[-.55,-.85],count:7}],
    }}}}};
  }
  // №400. The ridge runs on to the neighbour at the north, a hip only at the corner and over the terraces.
  if (h.seed===1034191088 && h.outline.length===6 && profile.eaves===40.5 && front.tiers?.length===5) {
    const inset=front.tiers[4].inset, mid:P=[-491.5,-345], n=h.outline.length;
    const lines=h.outline.map((p,i):Line=>{
      const l:Line=[p,h.outline![(i+1)%n]],q:P=i===2 || i===3 ? [2*l[0][0]-mid[0]+9,2*l[0][1]-mid[1]] : mid;
      const s=inset[i];return s ? [off(l,mid,0,s),off(l,mid,1,s)] : (void q,l);
    });
    const meet=([p,q]:Line,[r,s]:Line):P=>{
      const x=q[0]-p[0],z=q[1]-p[1],u=s[0]-r[0],v=s[1]-r[1],t=((r[0]-p[0])*v-(r[1]-p[1])*u)/(x*v-z*u);
      return [p[0]+t*x,p[1]+t*z];
    };
    const top=h.outline.map((_,i)=>meet(lines[(i+n-1)%n],lines[i])), g=top[0], k=.41, y=40.95;
    const south=rise(g,lines[0],mid,y,k), end=rise(g,lines[1],mid,y,k), inner=rise(g,lines[2],mid,y,k),
      rear=rise(g,lines[3],mid,y,k), street=rise(g,lines[5],mid,y,k);
    const tiers=front.tiers.map((t,i)=>i===2 ? {...t,jog:[6.2,3.1] as [number,number]} :
      i===3 ? {...t,jog:[6.5,6.15] as [number,number]} :
      i===4 ? {...t,measured:{outline:top,roof:{slopes:[south,end,inner,rear,street],groups:[[0,3,4],[0,1,2,4]]}}} : t);
    // The laser has the terraces at 26.2, 32.1, 35.0 and 37.9 m.
    return {...h,front:{...front,tiers,tileLip:[0,1,5],storeyWeights:[3.8,3.04,2.95,2.95,2.9,2.9,2.6]}};
  }
  // №5215. The rear windows stand clear of the lower roof of №6143.
  if (h.seed===379573549 && h.outline.length===4 && !h.adjoining) {
    const [,,p,q]=h.outline;
    return {...h,adjoining:[{edge:2,start:0,end:Math.hypot(q[0]-p[0],q[1]-p[1]),top:26.5}]};
  }
  // №2614. Three slopes, a sunken pit for the machines.
  if (h.seed===1594468303 && h.outline.length===4 && profile.eaves===36.2) return {...h,front:{...front,
    profile:{...profile,ridge:39.6,fullDepth:true,measured:{outline:h.outline,roof:{
      slopes:[[-.333,.25,36.218],[-.319,-.335,36.545],[.243,-.287,42.14]],groups:[[0,1,2]],
      caps:[{ring:slab([-428.45,-406.9],[-425.65,-404.4],.7,a),plane:[0,0,36.75],sunken:true}],
    }}}}};
}

export function carmoPlot(h: House): House {
  const roofed=carmoRoof(h);
  if (roofed) return roofed;
  if (!h.outline || h.front || h.streetWalls || h.lidar?.compound || h.lidar?.parts ||
      h.lidar?.parapets) return h;
  switch (h.seed) {
    // One long slope up to the north-west wall, a second over the end to the passage.
    case 901889377:
      if (h.lidar?.eaves!==32.7 || h.outline.length!==4) break;
      return {...h,lidar:{...h.lidar,eaves:32.2,ridge:35.2,compound:{
        slopes:[[-.342,.315,35.026],[-.502,-.417,32.572]],groups:[[0,1]]}}};
    // No house in 2026: CMC 2024 and the laser show an open yard between 5692 and 4999, behind a low wall on the street. Its height is a guess.
    case 1315842126: {
      if (h.lidar || h.front || h.outline.length!==4 || h.outline[0][0]!==-433.6) break;
      const [a,b,c]=h.outline, street:Line=[a,b], l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      return {...h,floors:1,adjoining:[{edge:0,start:0,end:l,top:22.4}],lidar:{eaves:22.4,ridge:22.4,parts:[
        {ring:[a,b,off(street,c,l,.4),off(street,c,0,.4)],edges:[0,-1,-1,-1],eaves:22.4,ridge:22.4,finish:'gravel',planes:[[0,0,22.4]]},
      ]}};
    }
    // Grey sheds of a yard, not a house: two flat roofs and the open yard between them and №2614.
    case 1399545550: {
      if (h.lidar?.eaves!==22.7 || h.outline.length!==6) break;
      const [a,b,c,d,e,f]=h.outline;
      const on=(p:P,q:P,t:number):P=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
      const m=on(a,b,.53), k=on(f,c,.42), r=on(a,f,.7), s=on(m,k,.72);
      return {...h,floors:1,lidar:{eaves:22.2,ridge:24.45,parts:[
        {ring:[a,m,s,r],edges:[0,-1,-1,5],eaves:24.4,ridge:24.4,finish:'gravel',planes:[[0,0,24.4]]},
        {ring:[m,b,c,s],edges:[0,1,-1,-1],eaves:23.4,ridge:23.4,finish:'gravel',planes:[[0,0,23.4]]},
        {ring:[r,s,c,d,e,f],edges:[-1,-1,2,3,4,5],eaves:22.25,ridge:22.25,finish:'gravel',planes:[[0,0,22.25]]},
      ]}};
    }
    case 1817742002: {
      if (h.lidar || h.outline.length!==6) break;
      const [a,b,c,d,e,f]=h.outline;
      const side=(t:number):P=>[b[0]+t*(c[0]-b[0]),b[1]+t*(c[1]-b[1])];
      const p=side(.46), q=side(.74);
      const r:P=[(d[0]+e[0])/2,(d[1]+e[1])/2];
      return {...h,floors:2,lidar:{eaves:25.37,ridge:28.23,parts:[
        {ring:[a,b,p,e,f],edges:[0,1,-1,4,5],eaves:25.37,ridge:28.23,
          planes:[[.351,.357,25.37]],overhang:[[-426.9,-393.5],[-434.2,-386.2]]},
        {ring:[e,p,q,r],edges:[-1,1,-1,3],eaves:25.29,ridge:26.71,
          planes:[[-.284,-.159,26.34]]},
        {ring:[r,q,c,d],edges:[-1,1,2,3],eaves:22.8,ridge:22.8,
          finish:'gravel',planes:[[0,0,22.8]],
          masonry:[{ring:[r,[-424.14,-383.36],[-421.84,-380.86],d],bottom:22.78,top:25.61}],
          covers:[{finish:'white',corners:[[-424.04,-383.24,25.53],[-425.12,-382.16,25.53],
            [-423.76,-379.12,25.53],[-421.84,-381.04,25.53]]}]},
      ]}};
    }
    case 803361886: {
      if (h.lidar?.planes || h.lidar?.eaves!==24 || h.outline.length!==4) break;
      const outlet=(x:number,z:number):P[]=>[
        [x-.85,z+.015],[x-.23,z+.815],[x+.85,z-.015],[x+.23,z-.815],
      ];
      return {...h,lidar:{...h.lidar,eaves:23.4,ridge:26.3,compound:{
        slopes:[[.418,.444,23.4],[.411,-.373,29.59],[-.231,-.289,27.303],[-.266,.212,23.935]],
        groups:[[0,1,2,3]],
        caps:[{ring:outlet(-421.36,-385.72),plane:[0,0,26.27],chimney:true},
          {ring:outlet(-420.28,-386.55),plane:[0,0,26.27],chimney:true}],
      }}};
    }
    case 1141930388: {
      if (h.lidar?.planes?.length!==2 || h.lidar.ridge!==30.57) break;
      const {planes,...profile}=h.lidar;
      return {...h,lidar:{...profile,compound:{
        slopes:planes,groups:[[0,1]],
        panels:[{kind:'skylight',corner:[-434.12,-381.56],across:[.51,-.47],up:[.51,.56]}],
        caps:[{ring:[[-431.24,-379.85],[-430.82,-379.31],[-430.26,-379.75],[-430.68,-380.29]],
          plane:[0,0,32.2],chimney:true,inferred:true}],
      }}};
    }
  }
  return h;
}
