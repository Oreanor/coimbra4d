import type { House, P, RoofPart, RoofPlane } from './city.ts';
import type { Hole } from './houses.ts';
import { MeshKit, v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade } from '../../src/world3d/landmarks/parts.ts';
import { measuredWing } from './largoSe180.ts';

// Rua Fernandes Tomás, ticket 176, second part. Ground floors of nos 30-38 and 44-56 off the panoramas of Google of March 2022, looked at only.
// Planes fitted to LO-174361 (DGT, summer 2024), absolute at the first corner
// of the plot. Seams between volumes from the CMC orthophoto of 2024. Fronts from the CMC inventory of 2008, even side.
const flat=(y:number):RoofPlane[]=>[[0,0,y]];
type Wing=ReturnType<typeof measuredWing>;
const parts=(o:P[],make:(wing:Wing)=>RoofPart[],openingEaves?:number)=>{
  const list=make(measuredWing(o[0]));
  return {eaves:Math.min(...list.map(p=>p.eaves)),ridge:Math.max(...list.map(p=>p.ridge)),openingEaves,parts:list};
};

export function fernandesRest(h:House):House {
  const o=h.outline;
  if (!o || h.streetWalls || h.front?.profile || h.lidar?.parts || h.lidar?.compound) return h;
  switch(h.seed) {
    case 1056776283: // 1598, nos 44-52
      if (o.length!==8 || h.front?.bays!==5) return h;
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:3,start:0,end:2.88,top:50.6},{edge:4,start:0,end:1.9,top:56},{edge:5,start:0,end:7.04,top:56},{edge:6,start:0,end:5.79,top:56},{edge:7,start:0,end:5.17,top:54}],
        front:{...h.front,from:2026,bays:6,wall:'white',band:'stone',frame:'white',pane:'sash',rails:'iron',tall:true,
          ground:'dwdwddd',groundWeights:[2.6,1.2,2.6,1.6,4.8,5,3.2],rows:['ssssss','wwwwww'],storeyWeights:[3.5,3.6,3.1],
          bayDetails:{1:{1:{painted:'ochre'},3:{cusped:true,painted:'ochre'},4:{painted:'ochre',width:.85},5:{painted:'ochre',octagon:true},6:{stoneCap:true},7:{stoneCap:true}},
            2:{1:{cusped:true},2:{cusped:true},4:{cusped:true}}},
          profile:{fullDepth:true,eaves:50.9,ridge:52.95,measured:{outline:o,roof:{
            slopes:[[.355,.09,54.86],[-.337,-.075,50.9],[-.092,.341,58.34]],groups:[[0,1,2]],
            caps:[{chimney:true,plane:[0,0,53.1],ring:[[-259.1,87.8],[-259.1,89.2],[-258.3,89.2],[-258.3,87.8]]}]}}}}};
    case 819444358: { // 1884, nos 54-56 with the Torre do Trabuquete
      if (o.length!==10 || h.front?.bays!==3) return h;
      // The street wing to the south; the tower with its arm to the street; two low flat annexes and a lean-to at the back.
      const m:P=[-254.33,114],x1:P=[-258.7,113.9],x2:P=[-258.7,113],t:P=[-262.9,113],t3:P=[-262.9,110],t4:P=[-265,110],
        p:P=[-266.91,110],q1:P=[-265,114.6],q2:P=[-267.74,114.6],sw:P=[-265,119.43],t1:P=[-265,102.34],w1:P=[-265,108.3];
      return {...h,floors:3,adjoining:[...(h.adjoining ?? []),{edge:2,start:0,end:5.79,top:52.7},{edge:3,start:0,end:7.04,top:52.8},{edge:4,start:0,end:1.9,top:50.6},{edge:6,start:0,end:6.55,top:42.1}],
        front:{...h.front,from:2026,band:'stone',frame:'white',pane:'sash',rails:'iron',
          ground:'dwdw',groundWeights:[1,1,1.45,.55],bayDetails:{1:{2:{width:.7},3:{stoneCap:true},4:{width:.7}}},rows:['sss','wsw']},
        lidar:parts(o,wing=>[
          // Its eaves are those of the street; the roof comes lower only at the back corner.
          {...wing([o[0],m,x1,x2,t,t3,t4,q1,sw],[0,-1,-1,-1,-1,-1,-1,-1,9],[[.424,.133,56.23],[-.444,-.1,51.39]]),eaves:51.38},
          // The hip of the tower: eaves about 56 m, ridge 57.2 m.
          wing([m,o[1],o[2],o[3],o[4],o[5],t1,w1,o[8],p,t4,t3,t,x2,x1],[0,1,2,3,4,5,-1,-1,8,-1,-1,-1,-1,-1,-1],
            [[-.274,-.126,53.32],[-.043,.338,62.2],[.4,.04,60.35],[.054,-.204,54.06]]),
          wing([t1,o[6],o[7],o[8],w1],[5,6,7,-1,-1],[[.4,.06,55.05]]),
          {...wing([p,q2,q1,t4],[8,-1,-1,-1],flat(45.45)),finish:'gravel'},
          {...wing([q2,o[9],sw,q1],[8,9,-1,-1],flat(47.8)),finish:'gravel'},
        ],51.39)};
    }
    case 1460446257: { // 4182, nos 30-38
      if (o.length!==4 || h.front?.bays!==3) return h;
      const n:P=[-250.9,84.62],w:P=[-255.15,76.2],c:P=[-250.3,77.2];
      return {...h,floors:3,front:{...h.front,from:2026,wall:'limeCream',band:'stone',frame:'white',pane:'casement',rails:'iron',
          ground:'wdd-dw',groundWeights:[1.5,1.5,2.7,1.9,2,2.4],rows:['sss','www'],
          bayDetails:{1:{3:{cusped:true}},2:{1:{stoneCap:true},2:{stoneCap:true},3:{stoneCap:true}}}},
        lidar:parts(o,wing=>[
          {...wing([o[0],o[1],o[2],w,c,n],[0,1,2,-1,-1,3],[[-.4,-.06,48.2],[.398,.066,51.39]]),eaves:48.19},
          wing([n,c,w,o[3]],[-1,-1,2,3],[[.326,.066,52.77]]),
        ])};
    }
    case 1370393091: { // 779; its side to the court of the Correios-Mores is drawn with that house
      if (o.length!==8 || h.front?.bays!==6) return h;
      const s:P=[-241,99.22],n:P=[-241,88.91];
      const dormer=([x,z]:P)=>({ring:[[x-.6,z-1.5],[x-.6,z+1.5],[x+.6,z+1.5],[x+.6,z-1.5]] as P[],plane:[0,0,57.75] as const,gable:.35,dormer:true});
      const south:RoofPlane=[.207,-.465,59.43];
      const list=parts(o,wing=>[
        wing([o[0],o[1],s,n],[0,1,-1,7],[[.165,.056,55.24],[-.051,.363,54.66],south]),
        {...wing([s,o[2],o[3],o[4],o[5],o[6],o[7],n],[1,2,3,4,5,6,7,-1],[[-.199,.439,59.11],south]),caps:[dormer([-237.3,96.9]),dormer([-233.4,98.2])]},
      ]);
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:2,start:0,end:Math.hypot(o[3][0]-o[2][0],o[3][1]-o[2][1]),top:list.ridge}],lidar:list};
    }
    case 883950853: // 7439, nos 40-42
      if (o.length!==4 || h.front?.bays!==2) return h;
      return {...h,front:{...h.front,from:2026,bays:1,band:'stone',frame:'white',pane:'sash',ground:'dd',rows:['w','w'],
        profile:{fullDepth:true,eaves:49.95,ridge:51,measured:{outline:o,roof:{slopes:[[.22,.03,52.45],[-.11,-.05,49.97]],groups:[[0,1]],finish:'tile'}}}}};
    case 1334352567: // 7507
      if (o.length!==4) return h;
      return {...h,floors:4,lidar:{eaves:51.6,ridge:53.2,compound:{slopes:[[.213,.052,51.9],[-.283,-.055,54.58]],groups:[[0,1]]}}};
    case 1627767130: { // 7859
      if (o.length!==4) return h;
      const n:P=[-238.7,61.4],s:P=[-238.7,65.19];
      return {...h,floors:4,lidar:parts(o,wing=>[
        wing([o[0],o[1],s,n],[0,1,-1,3],[[.25,.05,49.95]]),wing([n,s,o[2],o[3]],[-1,1,2,3],[[-.14,.1,53.75]])])};
    }
    case 857400310: // 7752
      if (o.length!==4) return h;
      return {...h,floors:2,lidar:{eaves:38.6,ridge:42,compound:{slopes:[[0,-.35,39.35]],groups:[[0]],finish:'tile',
        caps:[{ring:[[-272,104.1],[-272,105.7],[-268.9,105.7],[-268.9,104.8]],plane:[0,0,42],tiled:true}]}}};
    case 1771565878: { // 6691: a roof terrace, and a higher flat strip against no 7696
      if (o.length!==4 || h.lidar?.eaves!==44.4) return h;
      const w:P=[-259.61,76.35],e:P=[-255.26,76.35];
      return {...h,lidar:parts(o,wing=>[
        {...wing([o[0],o[1],w,e],[0,1,-1,3],flat(45.4)),finish:'white',caps:[{sunken:true,plane:[0,0,44.6],
          ring:[[-255.2,71.75],[-255.55,76.1],[-259.3,76.1],[-258.3,70.5]]}]},
        {...wing([e,w,o[2],o[3]],[-1,1,2,3],flat(47.8)),finish:'gravel'}])};
    }
    case 1005859649: { // 6517: grey sheet roof to the west, open ground to the east
      if (o.length!==10 || h.lidar?.eaves!==39.3) return h;
      const s:P=[-266.7,87.12],n:P=[-266.6,80.61];
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:0,start:0,end:10.66,top:39.5}],lidar:parts(o,wing=>[
        {...wing([o[0],s,n,o[5],o[6],o[7],o[8],o[9]],[0,-1,4,5,6,7,8,9],[[0,-.15,41.2]]),finish:'slate'},
        {...wing([s,o[1],o[2],o[3],o[4],n],[0,1,2,3,4,-1],flat(37.2)),finish:'gravel'}])};
    }
    case 1896092507: // 3400: a flat grey storey over the middle of two tiled slopes
      if (o.length!==4 || h.lidar?.eaves!==56.7) return h;
      return {...h,lidar:{...h.lidar,eaves:55.1,ridge:58.55,compound:{slopes:[[.4,0,60.78],[-.45,0,55.36]],groups:[[0,1]],
        caps:[{finish:'slate',plane:[0,0,58.55],ring:[[-267,157.2],[-270,157.2],[-270,160.9],[-260,162.2],[-260,155],[-261.2,153.2],[-267,153.2]]}]}}};
    case 630130652: { // 7308: a grey sheet roof rising to the east, a lower strip beyond it
      if (o.length!==4 || h.lidar?.eaves!==38.3) return h;
      const s:P=[-267.3,86.75],n:P=[-267.3,92.51];
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:0,start:0,end:5.96,top:41}],lidar:parts(o,wing=>[
        {...wing([s,o[1],o[2],n],[0,1,2,-1],[[.5,0,40.95]]),finish:'slate'},
        {...wing([o[0],s,n,o[3]],[0,-1,2,3],flat(37.7)),finish:'gravel'}])};
    }
    case 456206461: // 7571
      if (o.length!==4) return h;
      return {...h,lidar:{eaves:49.3,ridge:51.4,compound:{slopes:[[.27,.05,49.35]],groups:[[0]]}}};
    case 1678531124: // 4580: the roof of 2846 covers the lower rows of this side
      if (o.length!==4) return h;
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:2,start:0,end:5.79,top:41}]};
    case 1135978170: // 6970
      if (h.lidar?.eaves!==59.3) return h;
      return {...h,adjoining:[...(h.adjoining ?? []),{edge:2,start:0,end:5,top:60.7}],lidar:{...h.lidar,eaves:58.95,ridge:60.7,compound:{slopes:[[.225,-.006,59.01]],groups:[[0]]}}};
  }
  return h;
}

/** Glazed tiles of the 19th century on the ground storey of nos 54-56, on the street only (inventory of 2008). */
export const TRABUQUETE=819444358;
export const TRABUQUETE_BASE:NonNullable<NonNullable<House['front']>['sides']>={0:{low:'azulejo',ground:'',rows:[]}};
/** The panels go on the windows of the whole front, which two pieces of the roof share. */
export const TRABUQUETE_AVENTAL={rows:['','~']};

/** Lintel of three lobes, painted surround and eight-sided light of nos 44-52, on the photograph of 2008. */
export function manuelineOpening(kit:MeshKit,f:Facade,o:Hole,foot:number,spring:number,band:string) {
  const {u,half}=o, spec=o.bayDetail!;
  if (spec.painted) {
    kit.material=spec.painted;
    for (const s of [-1,1]) f.block(Math.min(u+s*half,u+s*(half+.17)),Math.max(u+s*half,u+s*(half+.17)),foot,spring,0,.1);
    f.block(u-half-.17,u+half+.17,spring,spring+.2,0,.1);
    if (o.pane!=='door') f.block(u-half-.17,u+half+.17,foot-.17,foot,0,.12);
  }
  if (spec.cusped) {
    const rise=Math.min(.34,half*.6), n=18, d=.12, out=f.out, base=spring-rise;
    // Three lobes side by side, the middle one higher and ending in a point.
    const y=(t:number)=>{
      const a=Math.abs(t);
      return a<.36 ? base+rise*(.5+.42*Math.sqrt(1-(a/.36)**2)+.08*(1-a/.36)) : base+rise*.62*Math.sqrt(Math.max(0,1-((a-.68)/.32)**2));
    };
    kit.material=spec.painted ?? band;
    for (let i=0;i<n;i++) {
      const p=-1+2*i/n,q=p+2/n,a=u+p*half,b=u+q*half,ya=y(p),yb=y(q);
      kit.quad(f.at(a,ya,d),f.at(b,yb,d),f.at(b,spring+.02,d),f.at(a,spring+.02,d),out);
      kit.quad(f.at(a,ya,-.1),f.at(b,yb,-.1),f.at(b,yb,d),f.at(a,ya,d),v3(0,-1,0));
      kit.beam(f.at(a,ya+.09+(spring-base)*.55,d+.01),f.at(b,yb+.09+(spring-base)*.55,d+.01),.05,.06,out);
    }
  }
  if (spec.octagon) {
    const r=.3,y=spring+.62,corner=(i:number,k:number,d:number)=>f.at(u+k*Math.cos((i+.5)*Math.PI/4),y+k*Math.sin((i+.5)*Math.PI/4),d);
    kit.material='dark';
    for (let i=0;i<8;i+=2) kit.quad(f.at(u,y,.02),corner(i,r,.02),corner(i+1,r,.02),corner(i+2,r,.02),f.out);
    kit.material=band;
    for (let i=0;i<8;i++) kit.beam(corner(i,r+.05,.05),corner(i+1,r+.05,.05),.12,.1,f.out);
    kit.material='iron';
    for (const t of [-.14,0,.14]) {
      f.block(u+t-.012,u+t+.012,y-r*.86,y+r*.86,.04,.065);
      f.block(u-r*.86,u+r*.86,y+t-.012,y+t+.012,.04,.065);
    }
  }
}

/** What stands on the wall between the openings, off the panoramas of March 2022: nos 44-52, the stone ledge that joins the six balconies,
 * the arms over door 46 and the barred light over door 44; nos 30-38, the eight-lobed oval beside door 34. */
export function manuelineFront(kit:MeshKit,h:House) {
  const o=h.outline;
  if (!o || !(h.seed===1056776283 && h.front?.bays===6 || h.seed===1460446257 && h.front?.ground==='wdd-dw')) return;
  const [a,b]=o,l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[1]-b[1])/l,(b[0]-a[0])/l);
  const bars=(u:number,y:number,w:number,t:number)=>{
    kit.material='iron';
    for (const k of [-.5,0,.5]) f.block(u+k*w-.012,u+k*w+.012,y-t,y+t,.03,.055);
    for (const k of [-.4,.4]) f.block(u-w,u+w,y+k*t-.012,y+k*t+.012,.03,.055);
  };
  if (h.seed===1460446257) {
    const u=l*(6.65/12-.5),y=h.floor+1.75,at=(i:number,k:number,d:number)=>{
      const t=i*Math.PI/12,r=k+(.05*Math.abs(Math.cos(2*t)));
      return f.at(u+r*Math.cos(t)*.72,y+r*Math.sin(t)*1.15,d);
    };
    kit.material='dark';
    for (let i=0;i<24;i++) kit.quad(f.at(u,y,.015),at(i,.2,.015),at(i+1,.2,.015),f.at(u,y,.015),f.out);
    kit.material='stone';
    for (let i=0;i<24;i++) kit.beam(at(i,.25,.04),at(i+1,.25,.04),.11,.08,f.out);
    return;
  }
  const y=h.floor+(50.9-h.floor)*3.5/10.2;
  kit.material='stone';
  f.block(-l/2+.05,l/2-.05,y-.2,y-.02,0,.34);
  // The middles of doors 46 and 44 are at 15.3 and 19.4 of the 21 parts of the front.
  const u=l*(15.3/21-.5), top=y-.3, w=.27;
  f.block(u-w-.07,u+w+.07,top-.62,top,0,.05);
  kit.quad(f.at(u-w,top-.1,.11),f.at(u+w,top-.1,.11),f.at(u+w,top-.42,.11),f.at(u-w,top-.42,.11),f.out);
  kit.quad(f.at(u-w,top-.42,.11),f.at(u+w,top-.42,.11),f.at(u+.02,top-.7,.11),f.at(u-.02,top-.7,.11),f.out);
  for (const s of [-1,1]) for (const [p,q] of [[[0,.02],[w,-.08]],[[w,-.08],[w+.05,-.25]],[[w+.05,-.25],[w-.01,-.44]],[[w-.01,-.44],[0,-.74]]])
    kit.beam(f.at(u+s*p[0],top+p[1],.09),f.at(u+s*q[0],top+q[1],.09),.075,.13,f.out);
  const v=l*(19.4/21-.5), m=y-.58;
  kit.material='dark';f.panel(v-.5,v+.5,m-.2,m+.2,.02);
  kit.material='stone';
  f.block(v-.64,v+.64,m+.2,m+.33,0,.07);f.block(v-.64,v+.64,m-.33,m-.2,0,.07);
  for (const s of [-1,1]) f.block(v+s*.57-.07,v+s*.57+.07,m-.2,m+.2,0,.07);
  bars(v,m,.5,.2);
}
