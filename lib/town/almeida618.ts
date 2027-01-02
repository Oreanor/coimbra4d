import { frontMoved, roofMoved } from './sameHouse.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import * as THREE from 'three';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { glazed, line, type Wall } from './saragoca510.ts';
import { crest, front, G21, G23, oval, poly, rails, shop } from './bandeira540.ts';
import { railed, solid } from './figueiraFoz538.ts';
import { almeida618Plots, almeida618Roofs } from './almeida618Roofs.ts';
import { garageYard, porchYard } from './almeidaYard.ts';

// Rua Doutor António José de Almeida, the upper end, 2026: part four of four.
// Fronts off the Street View of June 2026, each frame laid flat on its wall, heights tied to the laser of 2024.
// See dossiers/today/rua-antonio-jose-de-almeida/facades-618.md. Metres along the front from its left end, heights over the floor of the house.

const G31={grid:[3,1] as const};
type Plot=Parameters<typeof front>[0];
type Rows=Plot['rows'];
const UP=new THREE.Vector3(0,1,0);
const pt=(f:Wall,u:number,o:number,h:number)=>{ const [x,z]=f.point(u,o); return new THREE.Vector3(x,h,z); };
const range=(n:number)=>Array.from({length:n},(_,i)=>i);
/** An open gallery in the depth of the wall; its rail is drawn by the front. */
const gallery=(a:number,b:number,y0:number,y1:number,colour:string):Hole=>({u:(a+b)/2,half:(b-a)/2,y0,y1,pane:'loggia',own:true,colour});
/** The plaster inside a gallery: its back wall and both cheeks. The engine closes a gallery with glass. */
const lining=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,colour:string)=>{ kit.material=colour; f.slab(a,b,y0,y1,-1.15,-1.08); for(const u of [a,b-.02]) f.slab(u,u+.02,y0,y1,-1.08,-.02); };
/** Blinds, doors and frames on the wall at the back of a gallery. */
const inner=(kit:MeshKit,f:Wall,at:readonly (readonly [number,number])[],y0:number,y1:number,colour='white',frame='limeGrey',deep=1.08)=>{
  for(const [u,half] of at) { kit.material=frame; f.slab(u-half-.07,u+half+.07,y0,y1+.07,-deep,-deep+.04); kit.material=colour; f.slab(u-half,u+half,y0+.02,y1,-deep+.03,-deep+.06); }
};
/** Colour on a strip of wall, left off where the openings are. */
const paint=(kit:MeshKit,f:Wall,colour:string,a:number,b:number,y0:number,y1:number,holes:readonly Hole[])=>{
  kit.material=colour; const own=holes.filter(o=>o.u+o.half>a && o.u-o.half<b && o.y1>y0 && o.y0<y1).sort((p,q)=>p.u-q.u); let at=a;
  for(const o of own) { const l=o.u-o.half-.1, r=o.u+o.half+.1; if(l>at) f.block(at,l,y0,y1,0,.015); if(o.y1+.1<y1) f.block(Math.max(a,l),Math.min(b,r),o.y1+.1,y1,0,.015); at=r; }
  if(at<b) f.block(at,b,y0,y1,0,.015);
};
/** A screen of white cells: bars both ways between two rails. */
const cells=(kit:MeshKit,f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number,rows=2)=>{
  kit.material='white'; for(const i of range(rows+1)) { const y=y0+(y1-y0)*i/rows; f.slab(a,b,y-.05,y+.05,at-.07,at+.07); }
  const n=Math.max(2,Math.round((b-a)/(detail ? .8 : .27))); for(const i of range(n+1)) { const u=a+(b-a)*i/n; f.slab(Math.max(a,u-.035),Math.min(b,u+.035),y0,y1,at-.06,at+.06); }
};
/** The wall of the front garden. It climbs with the pavement: `top` is its height at the two ends, off the views and the laser. A coping, a low rail, a gate between two posts. */
const fore=(kit:MeshKit,f:Wall,a:number,b:number,y:number,top:readonly [number,number],at:number,detail:number,{wall,iron,rail=.35,gate,sill=0,low=2.2,cap='limeDark',post=.45}:{wall:string;iron?:string;rail?:number;gate?:readonly [number,number,string];sill?:number;low?:number;cap?:string;post?:number})=>{
  const h=(u:number)=>y+top[0]+(top[1]-top[0])*(u-a)/(b-a), strip=(p:number,q:number,v0:number,v1:number,o:number)=>poly(kit,f,[[p,h(p)+v0],[q,h(q)+v0],[q,h(q)+v1],[p,h(p)+v1]],at-o,at+o);
  for(const [p,q] of gate ? [[a,gate[0]],[gate[1],b]] : [[a,b]]) { if(q-p<.2) continue;
    kit.material=wall; poly(kit,f,[[p,y-low],[q,y-low],[q,h(q)-.1],[p,h(p)-.1]],at-.11,at+.11); kit.material=cap; strip(p,q,-.1,0,.15); if(!iron) continue;
    kit.material=iron; strip(p,q,rail-.05,rail,.025); if(detail<2) { const n=Math.max(1,Math.round((q-p)/.9)); for(const i of range(n+1)) { const u=Math.min(q-.025,Math.max(p+.025,p+(q-p)*i/n)); f.slab(u-.02,u+.02,h(u)-.02,h(u)+rail-.02,at-.02,at+.02); } } }
  if(gate) { const m=h((gate[0]+gate[1])/2); kit.material=gate[2]; rails(f,gate[0],gate[1],y+sill+.06,m+post-.1,at,detail,.13); kit.material=cap; for(const [u,v] of [[gate[0]-.4,gate[0]],[gate[1],gate[1]+.4]]) f.slab(u,v,y-low,m+post,at-.2,at+.2); }
};
/** The yard lies two metres below the street, so a bridge runs from the gate to the door: from `sill` at the wall to `pave` at the pavement. Solid parapets or a rail on both sides. */
const bridge=(kit:MeshKit,f:Wall,a:number,b:number,y:number,sill:number,pave:number,at:number,detail:number,floor:string,side:string,tall:number,whole=false)=>{
  const q=(u:number,o:number,v:number)=>pt(f,u,o,y+sill+(pave-sill)*o/at+v), run=(u:number,v:number,wide:number,high:number)=>kit.beam(q(u,-.05,v),q(u,at,v),wide,high,UP,[true,true]);
  kit.material=floor; run((a+b)/2,-.13,b-a,.26); kit.material=side;
  for(const u of [a+.07,b-.07]) { if(whole) { run(u,tall/2,.14,tall); continue; } run(u,tall-.025,.05,.05); run(u,tall/2,.03,.03); if(detail<2) for(const i of range(5)) { const o=.1+(at-.3)*i/4, h=y+sill+(pave-sill)*o/at; f.slab(u-.02,u+.02,h-.02,h+tall-.02,o,o+.04); } }
};
/** Steps down from a raised door to the garden. */
const steps=(kit:MeshKit,f:Wall,a:number,b:number,y:number,top:number,colour:string,n=Math.max(2,Math.round(top/.18)))=>{ kit.material=colour; f.slab(a,b,y-.8,y+top,0,.9); for(const i of range(n)) f.slab(a,b,y-.8,y+top*(1-(i+1)/n),.9+.28*i,1.2+.28*i); };
/** Plain windows on a back wall nobody has photographed: one to three metres of wall. */
const rear=(l:number,n:number,ground=true):Rows=>range(n).map(i=>i || ground ? range(Math.max(1,Math.floor(l/3))).map((_,j,all)=>roll(l*(j+.5)/all.length,.55,1.05,2.2,((i*3+j*5)%4)/4+.1)) : []);
/** A chimney over the slope, so far behind the wall. */
const stack=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,back:number,colour:string)=>{ kit.material=colour; f.slab(u-half,u+half,y0,y1,-back-.6,-back); kit.material='limeGrey'; f.slab(u-half-.1,u+half+.1,y1,y1+.12,-back-.7,-back+.1); };
/** A front on another wall of the outline than the first. */
const onWall=(k:number,own:Front,more:Front['rows']={},also?:NonNullable<Front['draw']>):Front=>({...own,rows:{...more,[k]:own.rows[0]},draw:own.draw && (x=>{ own.draw!({...x,side:j=>x.side(j<0 ? 0 : j ? j : k)}); also?.(x); })});
/** The flat eaves these houses share: a white board far out over the wall, tiles on its edge. */
const brow=(kit:MeshKit,f:Wall,a:number,b:number,y:number,tall:number,by:number,colour='limeOld',tile=true)=>{ kit.material=colour; f.slab(a,b,y,y+tall,-.05,by); if(tile) { kit.material='tile'; f.slab(a,b,y+tall,y+tall+.1,-.05,by+.06); } };

/** nº 1443 and 1361 of the town: two houses built alike, six axes, a wide door under paired balconies. */
const alike=(l:number,wall:string,axes:readonly number[],mid:readonly [number,number],ground:readonly [number,number],door:readonly [number,number,number],[y0,y1,y2]:readonly number[],iron:string,eaves:number,deep:(x:{kit:MeshKit;f:Wall;y:number;detail:number})=>void,back:Plot['more']):Front=>front({length:l,floors:[y1-1.05,3.1,eaves-y1-2.05],
  rows:[[...axes.map((u,i)=>roll(u,.55,y0,y0+1.3,[.4,.05,.3,.9,.97,.97][i],G21)),...ground.map((u,i)=>roll(u,.58,y0,y0+1.3,i ? .1 : .97,G21)),boards(door[0],door[1],door[2],'timber',{y0:door[2]-2.3})].sort((a,b)=>a.u-b.u),
    [...axes.map((u,i)=>roll(u,.55,y1,y1+1.3,[.97,.6,.5,.97,.5,.97][i],G21)),...mid.map((u,i)=>roll(u,.82,y1-.95,y1+1.35,i ? .9 : .6,G21))].sort((a,b)=>a.u-b.u),
    [...axes.map((u,i)=>roll(u,.55,y2,y2+1.3,[.3,.97,.97,.5,.97,.5][i],G21)),...mid.map(u=>roll(u,.82,y2-.95,y2+1.4,.95,G21))].sort((a,b)=>a.u-b.u)],
  more:back,look:{wall,low:wall,band:'limeCream',wide:.1,frame:'white'},
  draw:({kit,f,y,detail})=>{
    line(kit,f,'limeGrey',y+y1-1.22,y+y1-1.12,.05); kit.material='limeCream'; const [u,h,t]=door; for(const s of [-1,1]) f.block(u+s*(h+.24)-.16,u+s*(h+.24)+.16,y+t-2.3,y+t+.3,0,.1); f.block(u-h-.4,u+h+.4,y+t+.1,y+t+.42,0,.14);
    if(detail<2) { kit.material='limeCream'; for(const [v,us] of [[y0,[...axes,...ground]],[y1,axes],[y2,axes]] as const) for(const q of us) f.slab(q-.68,q+.68,y+v-.14,y+v-.04,0,.1); }
    brow(kit,f,-.35,l+.35,y+eaves-.22,.3,.7); deep({kit,f,y,detail}); steps(kit,f,u-1,u+1,y,t-2.3,'limeGrey'); kit.material=iron; for(const s of [-1,1]) rails(f,u+s*1.02-.02,u+s*1.02+.02,y+t-2.3,y+t-1.4,.85,detail);
  }});

/** A tall block: what its storeys share. `slabs` are the floors of the flats over the street, the eaves last. */
const even=(ground:number,top:number,n:number)=>range(n+1).map(i=>ground+(top-ground)*i/n);
const heights=(s:readonly number[])=>[s[0],...s.slice(1).map((v,i)=>v-s[i])];
/** nº 852 and 643: seven storeys, a ground floor on piers, long balconies that come forward to a blunt point in the middle. */
const pointed=(l:number,s:readonly number[],{wall,parapet,behind,sides,doors,from,to,piers,back,sill=.05}:{sill?:number;wall:string;parapet:string;behind:string;sides:readonly number[];doors:readonly number[];from:number;to:number;piers:number;back:Plot['more']}):Front=>{
  const flats=s.slice(0,-1), bay=l/piers, rows:Hole[][]=[range(piers).map(i=>shop(bay*(i+.5),bay/2-.28,i<2 ? sill : .05,s[0]-.55,{recess:1.3})),...flats.map((v,k)=>[...sides.map((u,i)=>roll(u,.72,v+1.35,v+2.55,[.97,.97,.6,.97,.5][(k+i*2)%5],G21)),...doors.map((u,i)=>roll(u,.75,v+.08,v+2.3,[.97,.7,.97,.5][(k*3+i)%4],G21))].sort((a,b)=>a.u-b.u))];
  return front({length:l,floors:heights(s),rows,more:back,look:{wall,low:'mosaicGrey',band:'limeOld',wide:.06,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material=wall; f.slab(0,l,y+s[0]-.45,y+s[0],-.02,.12);
      const mid=(from+to)/2, lid=(a:number,b:number,y0:number,y1:number,o0:number,o1:number,thin?:number)=>{ const ring=(h:number)=>{ const q=(u:number,o:number)=>{ const [x,z]=f.point(u,o); return [x,h,z] as const; }; return thin ? [q(a,o0-thin),q(a,o0),q(b,o1),q(b,o1-thin)] : [q(a,-.02),q(a,o0),q(b,o1),q(b,-.02)]; };
        kit.loft(ring(y0).map(p=>new THREE.Vector3(...p)),ring(y1).map(p=>new THREE.Vector3(...p)),[true,true]); };
      flats.forEach((v,k)=>{
        if(behind!==wall) paint(kit,f,behind,from,to,y+v+.02,y+v+2.75,rows[k+1].map(o=>({...o,y0:y+o.y0,y1:y+o.y1})));
        for(const [a,b,o0,o1] of [[from,mid,.95,1.6],[mid,to,1.6,.95]] as const) { kit.material='limeGrey'; lid(a,b,y+v-.16,y+v,o0,o1); kit.material=parapet; lid(a,b,y+v-.16,y+v+1.1,o0,o1,.1); }
        kit.material=parapet; for(const u of [from,to-.1]) f.slab(u,u+.1,y+v,y+v+1.1,0,.95);
        if(detail<2) { kit.material='limeAsh'; f.slab(mid-.04,mid+.04,y+v,y+v+1.9,0,1.3); }
      });
      brow(kit,f,-.3,l+.3,y+s[s.length-1]-.3,.3,.95,'limeGrey',false);
    }});
};
/** nº 860 and 828: orange panels between the lights of the end bays, deep galleries behind pierced parapets. */
const orange=(l:number,s:readonly number[],{bays,open,lift,out,back,sill=.05}:{sill?:number;bays:readonly (readonly [number,number])[];open:readonly [number,number];lift:readonly number[];out:readonly number[];back:Plot['more']}):Front=>{
  const flats=s.slice(0,-1), n=7, bay=l/n, [a,b]=open;
  return front({length:l,floors:heights(s),
    rows:[range(n).map(i=>shop(bay*(i+.5),bay/2-.26,i<2 ? sill : .05,s[0]-.55,{recess:1.3})),...flats.map((v,k)=>[...bays.map(([p,q],i)=>roll((p+q)/2,(q-p)/2-.16,v+1.15+Math.min(lift[i],.55),v+2.3+Math.min(lift[i],.55),[.97,.97,.7,.97,.4,.85][(k*2+i*3)%6],G21)),gallery(a,b,v+.06,v+2.72,'limeAsh')].sort((x,z)=>x.u-z.u))],
    more:back,look:{wall:'limeSteel',low:'mosaicGrey',band:'limeSteel',wide:.05,frame:'white',loggiaOpen:true},
    draw:({kit,f,y,detail})=>{
      const last=s[s.length-1];
      flats.forEach((v,k)=>{
        const c=k<2 ? 'limeFaded' : 'limePeach';
        bays.forEach(([p,q],i)=>{ const h=Math.min(lift[i],.55); kit.material=c; f.block(p+.08,q-.08,y+v-.55+h,y+v+1.03+h,0,.07+out[i]*.1); });
        const m=(a+b)/2, k4=(b-a)/4; lining(kit,f,a,b,y+v+.06,y+v+2.72,'limeAsh'); inner(kit,f,[a+k4*.5,a+k4*1.5,a+k4*2.5,a+k4*3.5].map(u=>[u,k4*.33] as const),y+v+.1,y+v+2.25);
        kit.material='limeGrey'; f.slab(m-.04,m+.04,y+v+.06,y+v+2.1,-1.1,-.1);
        kit.material='limeButter'; f.slab(a,b,y+v-.05,y+v+.82,.02,.14); kit.material='frameNavy'; f.slab(a,b,y+v+.93,y+v+.98,.04,.1); if(detail<2) for(const i of range(Math.round((b-a)/.5)+1)) { const u=a+(b-a-.03)*i/Math.round((b-a)/.5); f.slab(u,u+.03,y+v+.82,y+v+.93,.05,.09); }
        // Two rows of slanting slots in every panel.
        if(!detail) { kit.material='limeSlate'; for(const i of range(Math.round((b-a)/.32))) { const u=a+.16+.32*i; for(const t of [.18,.5]) f.block(u-.035+(t>.3 ? .12 : 0),u+.035+(t>.3 ? .12 : 0),y+v+t,y+v+t+.17,.14,.146); } }
        // Glass let into some of the galleries by those who live there.
        for(const [p,q] of ({0:[[0,.32]],2:[[0,.3]],3:[[0,.32],[.5,1]],4:[[.2,.5]]} as Record<number,readonly (readonly [number,number])[]>)[k] ?? []) { const p0=a+(b-a)*p, q0=a+(b-a)*q, c=Math.max(2,Math.round((q0-p0)/1.2)); kit.material='glass'; f.slab(p0,q0,y+v+.9,y+v+2.7,-.12,-.08); kit.material='white'; for(const i of range(c+1)) { const u=p0+(q0-p0-.06)*i/c; f.slab(u,u+.06,y+v+.9,y+v+2.7,-.14,-.05); } f.slab(p0,q0,y+v+2.2,y+v+2.26,-.14,-.05); }
      });
      kit.material='limeSteel'; f.slab(0,l,y+s[0]-.5,y+s[0]-.06,-.02,.1); for(const u of [a,b]) f.block(u-.12,u+.12,y+s[0]-.5,y+last,0,.2); brow(kit,f,-.3,l+.3,y+last-.28,.3,1,'limeGrey',false);
    }});
};
/** nº 897 and 958: pink parapets across the whole front, grey posts before them with slats for shade, a car park behind piers. */
const shaded=(l:number,s:readonly number[],{lights,niches,gates,tall,back,sill=.04}:{sill?:number;lights:readonly (readonly [number,number])[];niches:readonly (readonly [number,number])[];gates:readonly (readonly [number,number])[];tall:number;back:Plot['more']}):Front=>{
  const flats=s.slice(0,-1), last=s[s.length-1], bays=8, bay=l/bays;
  return front({length:l,floors:heights(s),
    rows:[range(bays).map(i=>gallery(bay*i+.24,bay*(i+1)-.24,i<2 ? sill : .04,s[0]-.5,'limeSmoke')),...flats.map((v,k)=>[...lights.map(([a,b],i)=>roll((a+b)/2,(b-a)/2-.12,v+.1,v+2.35,[.97,.97,.6,.97,.97,.35,.97][(k*3+i*2)%7],{grid:[3,1]})),...niches.map(([a,b])=>gallery(a,b,v+.06,v+2.5,'limePeach'))].sort((p,q)=>p.u-q.u))],
    more:back,look:{wall:'limeCream',low:'limeCream',band:'limeOld',wide:.06,frame:'white',loggiaOpen:true},
    draw:({kit,f,y,detail})=>{
      for(const i of range(bays)) lining(kit,f,bay*i+.24,bay*(i+1)-.24,y+(i<2 ? sill : .04),y+s[0]-.5,'limeSmoke'); for(const v of flats) for(const [a,b] of niches) lining(kit,f,a,b,y+v+.06,y+v+2.5,'limePeach');
      for(const [u,half] of gates) inner(kit,f,[[u,half]],y+.05,y+1.95,'limeSlate','limeGrey'); if(detail<2) { kit.material='dark'; for(const i of range(bays)) f.slab(bay*i+.5,bay*(i+1)-.5,y+s[0]-.85,y+s[0]-.6,-1.09,-1.04); }
      [...flats,last].forEach((v,k)=>{ const roof=k===flats.length, h=roof ? tall : .78;
        kit.material='limeGrey'; f.slab(0,l,y+v-.18,y+v,-.02,1); kit.material='limeDamask'; f.slab(0,l,y+v-.05,y+v+h,.9,1.02); for(const u of [0,l-.12]) f.slab(u,u+.12,y+v-.05,y+v+h,0,.9);
        // The slats under each parapet, on brackets from post to post.
        if(k) { kit.material='limeSteel'; const n=detail ? 2 : 5; for(const i of range(n)) { const t=i/(n-1); f.slab(0,l,y+v-.62+t*.5,y+v-.59+t*.5,1.5-t*.42,1.62-t*.42); } if(detail<2) for(const i of range(14)) { const u=.08+(l-.2)*i/13; poly(kit,f,[[u,y+v-.66],[u+.04,y+v-.66],[u+.04,y+v-.58],[u,y+v-.58]],1.04,1.6); } }
      });
      kit.material='limeSteel'; for(const i of range(14)) { const u=.06+(l-.18)*i/13; f.slab(u,u+.08,y+s[0]-.05,y+last+tall,1.02,1.12); }
      kit.material='limeCream'; for(const u of [-.02,l-.26]) f.block(u,u+.28,y+s[0]-.2,y+last+tall+.3,0,1.06);
      if(niches.length && detail<2) for(const v of flats) inner(kit,f,niches.map(([a,b])=>[(a+b)/2,(b-a)/2-.35] as const),y+v+.1,y+v+2.2,'white','limeGrey');
    }});
};
/** nº 661 and 708: shops behind round piers, one storey over them with a parapet, a house of two storeys set back on top, its corners with faceted balconies. */
/** A passage under the house: shop windows on both sides, glazed doors across its end. */
const passage=(kit:MeshKit,f:Wall,[a,b,deep]:readonly [number,number,number],y0:number,y1:number,detail:number)=>{
  kit.material='limeGrey'; f.slab(a,b,y0-.1,y0+.02,-deep,0);
  // (the tall part has a shaft here, so that its front wall does not stand across the passage: this is that wall over the passage, see the covers in almeida618Roofs.ts)
  kit.material='limeMauve'; f.slab(a-.12,b+.12,y1,y0+15.3,-1.6,-1.44); f.slab(a-.1,b+.1,y1,y1+.1,-deep-.1,-1.1);
  const m=(a+b)/2; kit.material='white'; f.slab(a+.25,b-.25,y0,y1-.25,-deep,-deep+.05); kit.material='glass'; const n=5, w=(b-a-.6)/n; for(const i of range(n)) { const u=a+.3+w*i; f.slab(u+.05,u+w-.05,y0+.1,y0+1.95,-deep+.04,-deep+.07); f.slab(u+.05,u+w-.05,y0+2.02,y1-.3,-deep+.04,-deep+.07); }
  for(const [u,v] of [[a,a+.04],[b-.04,b]] as const) { kit.material='white'; f.slab(u,v,y0+.25,y1-.3,-deep*.62,-1.5); kit.material='glass'; f.slab(u===a ? v : u-.02,u===a ? v+.02 : u,y0+.35,y1-.4,-deep*.62+.1,-1.6); }
  if(detail<2) { kit.material='white'; f.slab(m-.03,m+.03,y0+.1,y0+1.95,-deep+.07,-deep+.1); }
};
const terraced=(l:number,eaves:number,{lights,bay,tower,left,right,set,brow:top,piers,doors,attic,sides=[],foot=.04,first=3.15,open=l-.3,court,hall,shops=[]}:{/** shop windows in the plane of the front, right of the gallery: from, to */ shops?:readonly (readonly [number,number])[];/** a deep passage under the house: from, to, how deep */ hall?:readonly [number,number,number];sides?:readonly (readonly [number,number,number,number,boolean])[];foot?:number;first?:number;lights:readonly number[];bay:readonly [number,number];tower:readonly [number,number];left:number;right:number;set:number;brow:number;/** where the gallery ends */ open?:number;/** the forecourt is paved level (almeidaYard.ts) */ court?:boolean;piers:readonly number[];doors:readonly (readonly [number,number])[];attic?:number}):Front=>front({length:l,floors:[first,eaves-first],
  rows:[[gallery(.5,hall ? hall[0]-.25 : open,foot,first-.4,'limeMauve'),...(hall ? [w((hall[0]+hall[1])/2,(hall[1]-hall[0])/2,foot,first-.4,{pane:'plain',recess:hall[2],own:true})] : [])],lights.map((u,i)=>roll(u,.78,first+.6,first+2.6,i ? .55 : .5,G21))],
  look:{wall:'limeMauve',low:'limeMauve',band:'white',wide:.14,frame:'white',loggiaOpen:true},
  draw:({kit,f,side,y,detail})=>{
    const red='doorMaroon', [a,b]=bay, [p,q]=tower;
    kit.material='white'; for(const u of piers) kit.loft(oval(0,0,.24,.24,10).map(([c,s])=>{ const [x,z]=f.point(u+c,.32+s); return new THREE.Vector3(x,y+foot-.3,z); }),oval(0,0,.24,.24,10).map(([c,s])=>{ const [x,z]=f.point(u+c,.32+s); return new THREE.Vector3(x,y+first-.3,z); }),[false,true]);
    for(const [u,v] of hall ? [[.5,hall[0]-.25]] : [[.5,open]]) lining(kit,f,u,v,y+foot,y+first-.4,'limeMauve'); kit.material='white';
    f.slab(0,l,y+first-.35,y+first-.1,-.02,.6); for(const [u,half] of doors) inner(kit,f,[[u,half]],y+foot+.02,y+first-.65,'glass','limeOld');
    if(hall) passage(kit,f,hall,y+foot,y+first-.4,detail);
    for(const [a,b] of shops) { kit.material='white'; f.block(a,b,y+foot+.1,y+first-.55,0,.05); kit.material='glass'; for(const i of range(2)) f.block(a+.08+(b-a-.08)*i/2,a+(b-a-.08)*(i+1)/2,y+foot+.25,y+first-.65,.05,.06); }
    if(court) for(const [finish,slabs] of [['marble',porchYard.slabs],['limeTan',porchYard.cheeks]] as const) { kit.material=finish; for(const ring of slabs) { const at=(d:number)=>ring.map(([x,z,v])=>new THREE.Vector3(x,v-d,z)); kit.loft(at(1.2),at(0),[true,true]); } }
    else kit.material='limeGrey'; if(!court) for(const i of range(4)) f.slab(-.4,l+.6,y-.9,y+foot-.07-i*.2,.6+i*.35,.96+i*.35);
    // Curved heads over the long lights, a rail before each.
    const long=(u:number,half:number,foot:number,head:number,at:number)=>{ kit.material='white'; for(const [c,r] of [[-half-.1,.12],[half-.02,.12]] as const) f.slab(u+c,u+c+r,y+foot,y+head,at,at+.07); poly(kit,f,[[u-half-.16,y+head],[u+half+.16,y+head],[u+half*.6,y+head+.2],[u,y+head+.27],[u-half*.6,y+head+.2]],at,at+.09); kit.material=red; rails(f,u-half-.12,u+half+.12,y+foot-.12,y+foot+.85,at+.16,detail,.24); for(const c of [-half-.12,half+.09]) f.slab(u+c,u+c+.03,y+foot+.78,y+foot+.84,at,at+.16); };
    for(const u of lights) long(u,.78,first+.6,first+2.6,0);
    // The low terraces at both sides, and what stands beside the front.
    for(const [k,c,d,t,tall] of sides) { const g=side(k), e=Math.min(d,g.l); kit.material='white'; g.slab(c,e,y+t-.95,y+t+.2,0,.16); kit.material=red; rails(g,c,e,y+t+.2,y+t+.75,.08,detail,.9); if(tall) { kit.material='white'; g.slab(c,e,y+3.55,y+3.75,0,.1); } }
    // The parapet of the terrace and its rail.
    kit.material='white'; f.slab(left,right,y+eaves-.55,y+eaves+.45,.02,.3); f.slab(left,right,y+eaves-.62,y+eaves-.5,.02,.42); kit.material=red; rails(f,left,right,y+eaves+.45,y+eaves+.95,.14,detail,.9);
    // The upper house stands back: lights and blinds on its face, balconies with cut corners at both ends.
    const at=-set, step=2.75, base=eaves+.35;
    for(const r of range(attic ? 3 : 3)) { const v=base+step*r; if(v+2.2>top) continue;
      for(const u of [a+(b-a)*.27,a+(b-a)*.73]) { kit.material='white'; f.slab(u-.66,u+.66,y+v+.55,y+v+2.15,at,at+.05); kit.material='glass'; f.slab(u-.6,u+.6,y+v+.2,y+v+.75+(r%2)*.4,at,at+.06); long(u,.66,v+.2,v+2.15,at+.02); }
      for(const [c,d] of [[p,a],[b,q]] as const) { const m=(c+d)/2; kit.material='white'; f.slab(m-.6,m+.6,y+v,y+v+2.1,at,at+.05); kit.material='glass'; f.slab(m-.5,m+.5,y+v+.1,y+v+1.3,at+.03,at+.07); if(r) { solid(kit,f,c+.05,d-.05,y+v-.35,y+v+.1,at>0 ? .9 : .02,'white',.02); }
        if(r) { const ring=(h:number)=>[[c,at],[c+.1,at+.55],[c+.75,at+1.15],[d-.75,at+1.15],[d-.1,at+.55],[d,at]].map(([u,o])=>{ const [x,z]=f.point(u,o); return new THREE.Vector3(x,h,z); }); kit.material='white'; kit.loft(ring(y+v-.3),ring(y+v+.35),[true,true]); kit.material=red; for(const h of [.6,.95]) f.slab(c+.7,d-.7,y+v+h,y+v+h+.05,at+1.08,at+1.13); for(const i of range(5)) { const u=c+.72+(d-c-1.47)*i/4; f.slab(u,u+.03,y+v+.35,y+v+1,at+1.08,at+1.12); } for(const [u0,u1] of [[c+.1,c+.72],[d-.72,d-.1]] as const) for(const h of [.6,.95]) { const g=u0<(c+d)/2; kit.beam(pt(f,u0,g ? at+.55 : at+1.1,y+v+h),pt(f,u1,g ? at+1.1 : at+.55,y+v+h),.05,.05,UP); } } }
    }
    kit.material='limeOld'; f.slab(p-.3,q+.3,y+top-.15,y+top+.25,at-.05,at+.4);
  }});

/** nº 4312 and 4102: two halves of one ochre house, a wavy gable with a tile panel over the wall they share. */
const halves=(turn:boolean,l:number):Front=>{
  const at=(u:number)=>turn ? l-u : u, B={...G23,frame:'doorGreen'}, side=(a:number,b:number)=>[at(a),at(b)].sort((p,q)=>p-q) as [number,number], [b0,b1]=side(2.95,6.1);
  return front({length:l,floors:[4.85,turn ? 3.38 : 3.39],
    rows:[[w(at(2.1),.47,2.4,4.05,B),boards(at(4.5),.5,3.55,'timber',{y0:1.3}),w(at(6.95),.47,2.4,4.05,B)].sort((a,b)=>a.u-b.u),[w(at(2.1),.47,5.75,7.45,B),glazed(at(4.5),.47,7.5,'white',{y0:4.95}),w(at(6.95),.47,5.75,7.45,B)].sort((a,b)=>a.u-b.u)],
    look:{wall:'limeFaded',low:'limeFaded',band:'limeCream',wide:.17,frame:'white'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeCream'; f.block(...side(0,.34),y-.3,y+8.1,0,.07);
      // Ears at the head and a waved apron under every light.
      if(detail<2) { kit.material='limeCream'; for(const [u,v,h] of [[2.1,2.4,1.65],[2.1,5.75,1.7],[6.95,2.4,1.65],[6.95,5.75,1.7]] as const) { const c=at(u); for(const s of [-1,1]) { f.block(c+s*.68-.09,c+s*.68+.09,y+v+h-.35,y+v+h+.05,0,.06); f.block(c+s*.66-.07,c+s*.66+.07,y+v-.05,y+v+.28,0,.06); } poly(kit,f,[[c-.5,y+v-.16],[c-.2,y+v-.3],[c,y+v-.42],[c+.2,y+v-.3],[c+.5,y+v-.16]],0,.06); crest(f,c,y+v+h+.1,.3,.08); } crest(f,at(4.5),y+7.62,.3,.08); }
      railed(kit,f,b0,b1,y+4.9,.85,detail,{slab:'limeCream',tall:1}); if(detail<2) { kit.material='limeCream'; for(const u of [3.7,5.3]) f.slab(at(u)-.1,at(u)+.1,y+4.3,y+4.7,0,.55); }
      // The tiled canopy over the door on its struts.
      const c=at(4.5); kit.material='tile'; poly(kit,f,[[c-1.15,y+3.85],[c+1.15,y+3.85],[c+.8,y+4.3],[c-.8,y+4.3]],0,.5); kit.material='limeCream'; f.slab(c-1.15,c+1.15,y+3.72,y+3.86,0,1); kit.material='tile'; f.slab(c-1.2,c+1.2,y+3.86,y+3.95,0,1.05);
      if(detail<2) { kit.material='timber'; for(const s of [-.95,.95]) kit.beam(pt(f,c+s,.05,y+2.9),pt(f,c+s,.85,y+3.7),.08,.08,UP); } steps(kit,f,c-.75,c+.75,y,1.3,'limeGrey');
      for(const [t,h,o] of [[7.95,.16,.14],[8.11,.2,.34]] as const) { kit.material='limeCream'; f.block(...side(0,5.4),y+t,y+t+h,0,o); } kit.material='tile'; f.slab(...side(0,5.4),y+8.31,y+8.43,-.1,.42);
      // Half of the gable: it swings up from the eaves to the wall between the houses.
      const wave=(t:number)=>8.7+(t<.35 ? .12*Math.sin(t/.35*Math.PI/2)**2*0 : 1.15*Math.sin((t-.35)/.65*Math.PI/2)**2), n=detail ? 6 : 14, U=(t:number)=>5.1+(l-5.1)*t;
      for(const i of range(n)) { const t0=i/n, t1=(i+1)/n, q=[[at(U(t0)),t0],[at(U(t1)),t1]].sort((a,b)=>a[0]-b[0]) as [number,number][]; const [[u0,s0],[u1,s1]]=q;
        kit.material='limeFaded'; poly(kit,f,[[u0,y+7.85],[u1,y+7.85],[u1,y+wave(s1)],[u0,y+wave(s0)]],-.25,.03); kit.material='limeCream'; poly(kit,f,[[u0,y+wave(s0)-.12],[u1,y+wave(s1)-.12],[u1,y+wave(s1)],[u0,y+wave(s0)]],-.25,.18); kit.material='tile'; poly(kit,f,[[u0,y+wave(s0)],[u1,y+wave(s1)],[u1,y+wave(s1)+.11],[u0,y+wave(s0)+.11]],-.4,.3); }
      // Half of the panel of blue tiles on the wall they share.
      const half=oval(0,0,.92,.52,16).filter(([u])=>u<=.001).map(([u,v])=>[at(l+u),y+8.8+v] as const); kit.material='azulejoWhite'; poly(kit,f,half,.03,.05); kit.material='azulejo'; poly(kit,f,half.map(([u,v])=>[at(l)+(u-at(l))*.78,y+8.8+(v-y-8.8)*.74] as const),.05,.058);
      stack(kit,f,at(turn ? 4.7 : 3.5),.26,y+8.8,y+10.7,2.2,'white');
      // The fence climbs with the pavement: a low wall, posts of stone, a lattice between them, the gate by the door.
      const top=(u:number)=>turn ? 1.13+.3*u/l : 1.12+.02*(u+1.4), mark=[turn ? .1 : -1.4,at(1.45),at(4.25),at(5.4),l-.1].sort((a,b)=>a-b), gate=at(4.825);
      for(const i of range(mark.length-1)) { const a=mark[i], b=mark[i+1]; if(Math.abs((a+b)/2-gate)<.1) { kit.material='doorGreen'; railsX(f,a+.2,b-.2,y+.35,y+2,3.8,detail); continue; }
        const p=y+top(a), q=y+top(b); kit.material='limeFaded'; poly(kit,f,[[a,y-1.6],[b,y-1.6],[b,q],[a,p]],3.7,3.9); kit.material='limeCream'; poly(kit,f,[[a,p],[b,q],[b,q+.07],[a,p+.07]],3.66,3.94); kit.material='doorGreen'; railsX(f,a+.2,b-.2,Math.max(p,q)+.07,Math.max(p,q)+.55,3.8,detail); }
      kit.material='limeOld'; for(const u of mark) f.slab(u-.22,u+.22,y-1.6,y+top(u)+1.05,3.58,4.02);
    }});
};
/** The small lights of a side wall, one to a floor; `low` is the one in the basement. */
function small(u:number,low?:readonly [number,number]):Rows { return [[2.5,3.2],[1.75,2.4],[1.65,2.3]].map(([a,b],i)=>[...(i || !low ? [] : [w(u,.42,low[0],low[1],{...G21,frame:'limeCream'})]),w(u,.42,a,b,{...G21,frame:'limeCream'})]); }
/** A rail of crossed laths. */
const railsX=(f:Wall,a:number,b:number,y0:number,y1:number,at:number,detail:number)=>{ for(const t of [0,.5,1]) f.slab(a,b,y0+(y1-y0)*t-.025,y0+(y1-y0)*t+.025,at-.02,at+.02); rails(f,a,b,y0,y1,at,detail,.1); };

const s852=even(3.95,22.15,6), s643=even(3.6,22.2,6), s860=even(3.95,22.6,6), s828=even(3.6,22.45,6), s897=even(3.1,20.95,6), s958=even(3.35,21.9,6);
const pale=(us:readonly number[],half:number)=>us.map(u=>[u,half] as const);

const fronts=new Map<number,Front>([
  // ---- north side, from the west ----------------------------------------------------------------------------------
  // 2095. Beige, a stone foot, galleries on grey piers at its left end, lilac doors below, a wing stepped back on the right.
  [1481359911,front({length:10.26,floors:[3.15,3.2,3.35],
    rows:[[w(3.2,.42,.9,2.3,G21),{...glazed(6.45,1.4,2.7,'limeHeather',{y0:.1}),grid:[4,1]} as Hole],[glazed(3.15,.5,5.4,'timber',{y0:3.3}),w(5.55,.7,4.3,5.4,{grid:[3,1]}),w(7.35,.7,4.3,5.4,{grid:[3,1]})],[glazed(3.15,.5,8.5,'timber',{y0:6.5}),roll(5.55,.75,7.5,8.6,.97),roll(7.35,.75,7.5,8.6,.97)]],
    more:{2:[[],[],[roll(1.25,.45,.35,1.3,.95)]],6:rear(11.7,3)},look:{wall:'limeHoney',low:'limeWarm',band:'limeGrey',wide:.13,frame:'timber'},
    draw:({kit,f,y,detail})=>{
      kit.material='limeGrey'; for(const u of [-.1,.95]) f.slab(u,u+.45,y-.8,y+9.2,.95,1.35);
      for(const t of [3.15,6.35]) { f.slab(-.5,4.25,y+t-.16,y+t+.04,-.02,1.5); kit.material='iron'; rails(f,-.45,4.2,y+t+.04,y+t+1.1,1.42,detail,.11); for(const u of [-.45,4.17]) f.slab(u,u+.03,y+t+1.04,y+t+1.09,0,1.42); kit.material='limeGrey'; }
      for(const t of [4.15,7.32]) f.slab(4.65,8.25,y+t-.12,y+t,0,.14); kit.material='white'; f.slab(4.95,7.95,y+2.82,y+2.98,0,.5); for(const t of [5.5,8.72]) f.block(4.7,8.2,y+t,y+t+.1,0,.08);
      brow(kit,f,-.9,10.3,y+9.4,.3,1.35,'limeCream');
      fore(kit,f,-4,13.6,y,[0,0],4.2,detail,{wall:'limeTan',sill:-1.4,gate:[.8,4.9,'pitch'],cap:'limeGrey',low:2.4}); kit.material='pitch'; for(const [a,b] of [[-4,.3],[5.4,13.6]]) { f.slab(a,b,y,y+.9,4.16,4.2); } kit.material='iron'; if(!detail) for(const i of range(12)) { const u=5.9+i*.64; f.slab(u-.2,u+.2,y+.06,y+.1,4.2,4.23); f.slab(u-.02,u+.02,y+.06,y+.5,4.2,4.23); }
    }})],
  // 1358. White and new: a garage at the pavement, a terrace on it, the house behind and above with small square lights between string courses.
  [542584826,front({length:12.23,floors:[3.1],
    rows:[[]],more:{1:[[]],5:[[]],6:[[]],7:[[]],8:[[]],9:[[]],10:[[]]},look:{wall:'white',low:'white',band:'limeOld',wide:.03,frame:'limeSlate'},
    draw:({kit,f,side,y,detail})=>{
      // The grey gate of the garage stands below the floor of the house, on the falling street.
      kit.material='limeGrey'; f.block(2.45,7.05,y-.5,y+2.3,0,.02); kit.material='limeSlate'; f.block(2.5,7,y-.5,y+2.25,.02,.05); if(detail<2) { kit.material='graniteDark'; for(const t of [.35,.95,1.6]) f.block(2.5,7,y+t,y+t+.03,.05,.055); }
      kit.material='limeOld'; f.block(1.5,12.23,y+3,y+3.14,0,.1); f.slab(0,5.6,y+3.1,y+4.25,-.12,.02); f.slab(-.04,5.6,y+4.25,y+4.4,-.2,.1);
      // The face of the house over the terrace, 4.9 m back, and its left part on the outline itself.
      const pane=(g:Wall,u:number,half:number,a:number,b:number,at:number)=>{ kit.material='limeSlate'; g.slab(u-half,u+half,y+a,y+b,at,at+.04); kit.material='glass'; g.slab(u-half+.06,u+half-.06,y+a+.06,y+b-.06,at+.03,at+.06); kit.material='limeOld'; for(const t of [a-.16,b+.08]) g.slab(u-half-.2,u+half+.2,y+t,y+t+.09,at,at+.1); };
      const F=side(9), curve=[6,7,8].map(k=>side(k)); for(const r of [6.2,9.1,11.9]) { pane(F,1.1,.42,r,r+1.05,0); for(const g of curve.slice(0,2)) pane(g,g.l/2,.3,r,r+1.05,0); pane(f,1.6,.45,r,r+1.05,-4.9); pane(f,4.3,.4,r-.6,r+1.05,-4.9); }
      for(const u of [7.7,10.5]) for(const r of [7.9,10.9]) pane(f,u,.55,r,r+1.2,-2.6);
      kit.material='white'; for(const r of [8.4,11.2]) { f.slab(3.3,5.35,y+r-.16,y+r,-4.9,-3.7); f.slab(3.3,5.35,y+r,y+r+.95,-3.82,-3.7); for(const u of [3.3,5.23]) f.slab(u,u+.12,y+r,y+r+.95,-4.9,-3.8); }
      kit.material='limeOld'; f.slab(-1.4,5.5,y+13.55,y+13.75,-4.95,-4.75); for(const g of [F,...curve]) g.slab(-.03,g.l+.03,y+13.55,y+13.75,0,.14);
      // The fence of grey bars and the stair on the left.
      kit.material='limeGrey'; for(const i of range(7)) f.slab(-1.5,-.2,y-.6,y+.3+i*.42,-.9-i*.36,-.55-i*.36); kit.material='mosaicGrey'; f.slab(-5.2,-1.55,y-.7,y-.5,-.45,-.38); if(detail<2) for(const i of range(18)) f.slab(-5.2+i*.2,-5.12+i*.2,y-.7,y+1.5,-.44,-.39);
    }})],
  [2022764804,onWall(2,terraced(12.55,6.75,{foot:.2,court:true,shops:[[9.05,11.3]],lights:[3.9,7,10.45],hall:[5.05,8.5,6.5],bay:[3.3,8.4],tower:[0,12.4],left:-3,right:12.5,set:1.4,brow:15.2,piers:[3.05,4.75,8.75],doors:[[1.75,.95],[3.95,.6]],sides:[[-1,0,4.7,4,false],[3,2.9,9,4,false]]}),{3:[[]],9:rear(11.5,1),[-1]:[[{u:5.768,half:1.725,y0:.2,y1:2.75,pane:'dark',through:true,own:true}]]})],
  [443309414,onWall(2,terraced(10,7.05,{lights:[3.2,7],bay:[3.4,8.6],tower:[-.6,13.3],left:-1.8,right:13.3,set:1.4,brow:15.6,attic:18,foot:1.4,first:3.75,piers:[2.4,8.6],doors:[[3.4,1.1],[6.6,1]],sides:[[-1,0,1.8,4.2,false],[-1,1.85,9,7.3,true],[3,0,9,7.3,true],[4,0,9,7.3,true],[5,0,9,7.3,true]]}),{4:[[shop(1.85,1.1,1.5,3.3)],[roll(1.85,.62,.65,2.5,.4,G21)]],9:rear(12.3,1)},({kit,side,y,detail})=>{
    // The wall towards 661: boxes with corner windows fill the angle behind the front part, narrow lights farther back.
    const g=side(10), L=g.l, a=12.6, out=1.45; for(const r of range(4)) { const v=y+6.05+2.72*r, e=v+1.2; kit.material='white'; g.slab(a,L,v-.12,v+.04,0,out); g.slab(a,L,v,e,out-.12,out); g.slab(a,a+.12,v,e,0,out-.12); g.block(13.1,15.3,v+.1,v+2.25,0,.03); kit.material='glass'; for(const [p,q] of [[13.17,14.15],[14.25,15.23]]) g.block(p,q,v+.2,v+2.15,.03,.05);
      if(!r) { kit.material='glass'; g.slab(a+.03,L,e,v+2.45,out-.08,out-.04); g.slab(a+.03,a+.07,e,v+2.45,0,out-.08); kit.material='white'; for(const i of range(4)) g.slab(a+(L-a-.06)*i/3,a+(L-a-.06)*i/3+.06,e,v+2.45,out-.1,out-.02); g.slab(a,L,v+2.45,v+2.55,0,out); }
      for(const [u,half] of [[10.5,.4],[7.8,.8]]) { kit.material='white'; g.block(u-half-.07,u+half+.07,v+.85,v+2.2,0,.03); kit.material='glass'; g.block(u-half,u+half,v+.92,v+2.13,.03,.045); } }
    if(detail<2) { kit.material='limeGrey'; side(12).slab(10,10.1,y+4,y+15,0,.1); }
  })],
  // 228, the gymnasium: one low hall, dark slabs below, a deep band of concrete, a white strip between concrete posts, a concrete crown.
  [1849681949,front({length:16.9,floors:[4.5],
    rows:[[shop(1.6,1.45,.3,3.9),shop(4.9,1.45,.3,3.9),shop(7.3,.6,.3,3.9),w(11.2,.95,2.95,3.7,{...G21,frame:'dark'}),w(15,.95,2.95,3.7,{...G21,frame:'dark'})]],
    more:{1:[[w(6,1,2.9,3.6,{...G21,frame:'dark'}),w(13,1,2.9,3.6,{...G21,frame:'dark'})]],2:rear(35.2,1),12:[[w(2.5,.95,2.95,3.7,{...G21,frame:'dark'}),w(7.2,1,2.95,3.7,{...G21,frame:'dark'})]],13:[[shop(1.25,1.1,.2,3.9),shop(3.6,1.05,.2,3.9)]]},
    look:{wall:'graniteDark',low:'graniteDark',band:'graniteDark',wide:.04,frame:'dark'},
    draw:({kit,f,side,y,detail})=>{
      kit.material='concrete'; f.slab(-14.6,17.8,y+4,y+4.72,-.2,.7); kit.material='white'; f.slab(-14.4,16.8,y+4.6,y+7.3,-3,-2.94); kit.material='concrete'; for(const i of range(11)) { const u=-14.4+i*3.1; f.slab(u,u+.26,y+4.6,y+7.3,-2.96,-2.8); } f.slab(-18.2,17,y+7.25,y+8.75,-3.05,-2.35);
      poly(kit,f,[[-18.2,y+8.75],[17,y+8.75],[16.6,y+9.05],[-17.8,y+9.05]],-3.1,-2.45);
      const g=side(1); g.slab(0,g.l,y+4,y+4.7,0,.3); g.slab(3,g.l,y+7.25,y+8.7,0,.3);
      if(detail<2) { kit.material='dark'; for(const i of range(7)) f.block(8.7+i*1.15,8.715+i*1.15,y+.2,y+3.95,0,.012); }
      // The canopy before the door, on a slab of dark panels at its left end; the map counts it into the house.
      kit.material='concrete'; f.slab(-4.7,.3,y+3.85,y+4.2,.1,3.1); kit.material='graniteDark'; f.slab(-4.7,-4.4,y-.6,y+3.85,.2,3); kit.material='limeGrey'; for(const i of range(2)) f.slab(-4.4,8.3,y-.9,y+.12-i*.17,.05+i*.35,.5+i*.35+(i ? 0 : .9));
      kit.material='limeTan'; f.slab(8,20.5,y-2.6,y+.95,3.1,3.35);
    }})],
  // 2375. Grey pink plaster gone black, lights in threes between stone posts, a parapet of pierced tiles round the terrace. The front bends by nine degrees
  // at the third light from the right and goes on for nine metres: a barred window across the bend, a glazed shop, a barred gate.
  [196657713,front({length:11.47,floors:[1.05,3.25],
    rows:[[],[w(1.25,1.05,2.2,3.55,{grid:[4,1],frame:'dark'}),w(5.05,1.1,2.2,3.55,{grid:[4,1],frame:'dark'}),w(9.55,.55,2.2,3.55,{...G21,frame:'dark'})]],
    more:{7:[[],[]],8:[[],[w(1.3,.95,1.15,2.5,{grid:[4,1],frame:'dark'}),w(6,1.15,1.15,2.5,{grid:[4,1],frame:'dark'})]]},look:{wall:'limeMauve',low:'limeRose',band:'limeTan',wide:.16,frame:'dark'},
    draw:({kit,f,side,y,detail})=>{
      const left=side(8), L=left.l, foot=(g:Wall,u:number)=>{ return garageYard(g.point(u)[0])+.03; }, head=y+.74;
      // Stone round a door, and the door down to the pavement the laser shows.
      const opening=(g:Wall,a:number,b:number,c:string)=>{ const v=Math.min(foot(g,a),foot(g,b)); kit.material='limeTan'; g.block(a-.16,b+.16,v-.1,y+.86,0,.05); kit.material=c; g.block(a,b,v,head,.05,.07); return v; };
      for(const u of [2.7,5.8]) { const v=opening(f,u-1.1,u+1.1,'limeOld'); if(detail<2) { kit.material='dark'; for(const c of [-.37,.37]) f.block(u+c-.012,u+c+.012,v,y+.6,.07,.075); f.block(u-1,u+1,y+.6,y+.7,.07,.075); } }
      const door=opening(f,9.05,10.05,'timberDark'); if(detail<2) { kit.material='dark'; f.block(9.54,9.56,door,head,.07,.075); }
      const barred=(g:Wall,a:number,b:number,sill:number,n:number,cross:number)=>{ opening(g,a,b,'glass'); const v=Math.min(foot(g,a),foot(g,b)); kit.material='white'; if(sill>0) g.block(a,b,v,v+sill,.07,.09); g.block(a,b,head-.06,head,.07,.11); g.block(a,b,v+sill,v+sill+.06,.07,.11); for(const t of range(cross)) { const q=v+sill+(head-v-sill)*(t+1)/(cross+1); g.block(a,b,q-.02,q+.02,.07,.11); } for(const i of range((detail ? Math.ceil(n/3) : n)+1)) { const u=a+(b-a-.04)*i/(detail ? Math.ceil(n/3) : n); g.block(u,u+.04,v+sill,head,.07,.11); } };
      barred(left,.25,2.15,0,3,1); barred(left,4.3,6.55,1,5,1); barred(left,7.5,L-.02,0,6,5); barred(f,.02,.84,0,4,5);
      kit.material='limeDark'; f.slab(0,7.1,y+.86,y+1.02,0,.32); f.slab(8.8,10.3,y+.86,y+1,0,.25); left.slab(4,L,y+.86,y+1.02,0,.3); left.slab(0,2.5,y+.86,y+1,0,.2);
      kit.material='limeTan'; f.block(0,11.47,foot(f,0)-.7,foot(f,11)+.1,0,.03); left.block(0,L,foot(left,0)-.7,foot(left,L)+.1,0,.03);
      const posts=(g:Wall,us:readonly number[],frames:readonly (readonly [number,number])[])=>{ kit.material='limeTan'; for(const u of us) g.block(u-.1,u+.1,y+2.2,y+3.55,0,.1); for(const [a,b] of frames) { g.slab(a,b,y+1.95,y+2.1,0,.2); g.slab(a,b,y+3.68,y+3.84,0,.12); } };
      posts(f,[.72,1.78,4.42,5.68],[[.02,2.5],[3.75,6.35],[8.75,10.35]]); posts(left,[.82,1.78,5.35,6.65],[[.1,2.5],[4.6,7.4]]);
      // Cornice and the parapet of pierced tiles between stone posts, all along both parts.
      for(const [g,l,us] of [[f,11.47,[7.65,11.15]],[left,L,[0,3.05]]] as const) {
        kit.material='limeDark'; for(const [t,h,o] of [[4.5,.14,.1],[4.9,.16,.26]] as const) g.slab(0,l,y+t,y+t+h,-.05,o); g.slab(0,l,y+4.2,y+4.95,-.22,.02);
        kit.material='limeWarm'; for(const t of [5.06,5.7]) g.slab(0,l,y+t,y+t+.09,-.12,.06); const n=Math.round(l/(detail ? .6 : .2)); for(const i of range(n)) { const u=.05+(l-.14)*i/(n-1); g.slab(u,u+.09,y+5.14,y+5.7,-.07,.01); } if(!detail) g.slab(0,l,y+5.38,y+5.44,-.08,.02);
        kit.material='limeDark'; for(const u of us) g.slab(u,u+.34,y+4.95,y+6.05,-.2,.1); }
      kit.material='limeDark'; left.block(3.1,3.35,foot(left,3),y+4.9,0,.08);
      // The pavement in front, from the drawn edge of the street to the doors (almeidaYard.ts). At the left end a low wall: the garden is higher.
      kit.material='marble'; for(const [inner,outer] of garageYard.slabs) { const ring=(d:number)=>[...inner,...[...outer].reverse()].map(([x,z,v])=>new THREE.Vector3(x,v-d,z)); kit.loft(ring(.9),ring(0),[true,true]); }
      for(const [g,u,a,b] of [[left,-.15,y-1.45,y-1.75]] as const) { kit.material='limeTan'; kit.loft([[u,0],[u+.15,0],[u+.15,2.3],[u,2.3]].map(([p,o])=>{ const [x,z]=g.point(p,o); return new THREE.Vector3(x,y-3,z); }),[[u,0,a],[u+.15,0,a],[u+.15,2.3,b],[u,2.3,b]].map(([p,o,h])=>{ const [x,z]=g.point(p,o); return new THREE.Vector3(x,h,z); }),[true,true]); }
      // A tall plastered wall closes the gap to the next house.
      kit.material='limeFaint'; left.slab(-2.25,.02,y-3,y+3.7,-.9,-.35);
    }})],
  // ---- south side, from the west ----------------------------------------------------------------------------------
  // 857, nº 206. White rough-cast boxes and bands against olive tiles, a flat roof far out on thin stays, a porch on posts.
  [1331377533,front({length:22.96,floors:[2.45,2.45,2.45,3],
    rows:range(4).map(k=>{ const v=[.35,2.6,5.05,7.5][k]; return [[2,.5],[4.1,.55],[6.3,.35],[7.7,.42],[9.2,.42],...(k ? [[11.9,1.15]] : []),[14.4,.42],[15.7,.5],[17.1,.35],[19.3,.5],[21.2,.5]].map(([u,half],i)=>i===5 && k ? w(u,half,v+.95,v+1.75,{grid:[3,1],frame:'limeMoss'}) : roll(u,half,v+(half>.45 ? .05 : .7),v+1.85,[.97,.5,.8,.97,.3][(i*2+k*3)%5],{pane:'plain'})).concat(k ? [] : [glazed(11.6,.5,2.2,'plasterOrange',{y0:.15})]).sort((a,b)=>a.u-b.u); }),
    more:{2:rear(22.9,4)},look:{wall:'ochreOlive',low:'ochreOlive',band:'timberWorn',wide:.05,frame:'white'},
    draw:({kit,f,y,detail})=>{
      const box=(a:number,b:number,y0:number,y1:number,o=1)=>{ kit.material='white'; f.slab(a,b,y0,y1,-.02,o); };
      for(const t of [2.1,4.55,7]) { kit.material='limeOld'; f.block(0,22.96,y+t,y+t+.5,0,.2); }
      box(-.2,2.9,y+2.1,y+2.5); box(-.2,5,y+4.55,y+4.95); box(-.2,5,y+7,y+7.4);
      // Solid fronts of rough-cast and open rails change places from floor to floor.
      for(const [a,b,t,c,d] of [[1.1,2.9,2.1,2.9,5],[2.8,5,4.55,1.1,2.8],[1.1,2.9,7,2.9,5],[20.9,22.9,2.1,18.4,20.9],[19,21,4.55,21,22.9],[20.9,22.9,7,18.4,20.9]] as const) { box(a,b,y+t,y+t+1.6,1.1); box(c,d,y+t,y+t+.4,1); kit.material='iron'; rails(f,c,d,y+t+.4,y+t+1.35,.92,detail,.12); }
      for(const u of [7.9,15.7]) for(const t of [.1,2.1,4.55,7]) box(u-.95,u+.95,y+t,y+t+1.45,.75);
      for(const t of [2.75,5.2,7.6]) { kit.material='white'; f.block(10.4,13.3,y+t,y+t+.75,0,.1); }
      // The porch: a folded slab on green posts.
      kit.material='white'; f.slab(10.2,13.8,y+2.35,y+3,-.02,3.7); kit.material='limeMoss'; for(const u of [10.5,12.9]) f.slab(u,u+.24,y-.6,y+2.35,2.5,2.75);
      kit.material='limeOld'; f.slab(-1.1,24.1,y+10.25,y+10.5,-.1,1.6); kit.material='limeGrey'; f.slab(-1.15,24.15,y+10.5,y+10.62,-.1,1.66); if(detail<2) { kit.material='white'; for(const u of [7.4,18.5]) kit.beam(pt(f,u,.75,y+7.5),pt(f,u,1.5,y+10.25),.06,.06,UP); }
      fore(kit,f,.5,23,y,[.9,1],3.4,detail,{wall:'limeTan',cap:'limeWarm',low:2});
    }})],
  // 737. Cream; the left bay stands forward, two galleries with white rails run on from it.
  [1613857172,front({length:22.03,floors:[4.1,3.05,3.05],
    rows:[[roll(2.3,1,0,.9,.97),roll(2.3,1,2.55,3.6,.9),roll(7.2,.52,2.6,3.6,.3,G21),roll(8.9,.72,2.6,3.6,.97),boards(10.95,.6,3.95,'timber',{y0:1.7}),roll(12.95,.72,2.6,3.6,.3,G31),roll(15.5,.55,2.6,3.6,.5,G21),roll(19.8,1,2.55,3.6,.97)],
      [roll(2.3,1,5.35,6.45,.6,G31),gallery(5.3,16.9,4.3,6.75,'limeOld'),roll(19.8,1,5.35,6.45,.97)],[roll(2.3,1,8.2,9.25,.8,G31),gallery(5.3,16.9,7.3,9.85,'limeOld'),roll(19.8,1,8.2,9.25,.5)]],
    more:{2:rear(22.3,3)},look:{wall:'limeButter',low:'limeButter',band:'limeTan',wide:.1,frame:'white',loggiaOpen:true},
    draw:({kit,f,y,detail})=>{
      for(const [v,t] of [[4.3,6.75],[7.3,9.85]]) { lining(kit,f,5.3,16.9,y+v,y+t,'limeButter'); inner(kit,f,[[6.8,.5],[8.9,.8],[12.9,.75],[15.1,.55]],y+v,y+v+2.1,'white','limeTan'); kit.material='limeOld'; f.slab(5.1,17.1,y+v-.22,y+v,-.05,.75); kit.material='ironWhite'; rails(f,5.15,17.05,y+v,y+v+1.02,.68,detail,.12); for(const u of [5.15,17.02]) { f.slab(u,u+.03,y+v+.97,y+v+1.02,0,.68); } }
      line(kit,f,'limeTan',y+4,y+4.1,.04); stack(kit,f,16.4,.55,y+10.2,y+12.6,3.5,'limeBlush');
      brow(kit,f,-.5,22.5,y+9.92,.36,.95,'limeCream',false); steps(kit,f,9.9,12,y,1.7,'limeGrey',6); kit.material='ironWhite'; for(const o of [1.5,2.3]) rails(f,11.2,17.6,y+1,y+1.8,o,detail,.7); kit.material='limeGrey'; f.slab(12,17.6,y-.6,y+1,1.45,2.35);
      fore(kit,f,0,22,y,[.8,1.6],3.3,detail,{wall:'limeTan',iron:'limeGrey'});
      // A white gate between two stone posts leads to the yard beside the next house.
      kit.material='limeTan'; for(const u of [-1.15,-.12]) f.slab(u,u+.24,y-2.2,y+1.28,3.18,3.42); kit.material='ironWhite'; rails(f,-.91,-.12,y-.15,y+1.15,3.3,detail,.12);
    }})],
  // 939. Pale blue, its galleries pink inside behind screens of white cells.
  [1329994930,front({length:18.68,floors:[2.95,2.95,3.45],
    rows:[[roll(1.7,1,1.4,2.45,.2,G31),roll(5.15,.5,1.4,2.45,.1,G21),roll(6.9,.75,1.4,2.45,.1,G31),boards(9,.55,2.65,'timberHoney',{y0:.5,recess:.5}),roll(11.3,.75,1.4,2.45,.97),roll(12.9,.6,1.4,2.45,.97),roll(16.6,.95,1.4,2.45,.97)],
      [roll(1.7,1,4,5.05,.97),gallery(3.4,14.9,3.05,5.35,'limeSalmon'),roll(16.6,.85,4,5.05,.6,G31)],[roll(1.7,1,6.85,7.9,.9),gallery(3.4,14.9,6,8.55,'limeSalmon'),roll(16.6,.85,6.85,7.9,.75,G31)]],
    more:{2:rear(8.5,3),6:rear(7.5,3)},look:{wall:'limeDove',low:'limeDove',band:'limeCream',wide:.1,frame:'timber',loggiaOpen:true},
    draw:({kit,f,y,detail})=>{
      for(const [v,t] of [[3.05,5.35],[6,8.55]]) { lining(kit,f,3.4,14.9,y+v,y+t,'limeSalmon'); inner(kit,f,[[4.9,.5],[6.9,.8],[10.9,.75],[12.9,.5]],y+v,y+v+2,'limeAsh','limeCream'); kit.material='white'; f.slab(3.2,15.1,y+v-.2,y+v,-.05,.55); }
      cells(kit,f,3.25,15.05,y+3.05,y+4,.48,detail); cells(kit,f,3.25,15.05,y+5.5,y+7.2,.48,detail,3); cells(kit,f,3.25,15.05,y+8.55,y+9.2,.48,detail);
      brow(kit,f,-.4,19.1,y+9.22,.24,.85,'white'); bridge(kit,f,8.35,10.1,y,.5,.27,3.2,detail,'limeOld','white',.65,true);
      fore(kit,f,-3.1,24.45,y,[.16,1.41],3.3,detail,{wall:'limeOld',iron:'iron',rail:.5,gate:[8.8,10.05,'iron'],sill:.27,cap:'limeOld'});
    }})],
  // 1349. Pink; two long balconies with white rails before shallow galleries, white panels beside the lower lights.
  [1075941596,front({length:17.98,floors:[4.1,3.35,3.85],
    rows:[[roll(2.9,.9,2.25,3.5,.5,G31),roll(6.7,.85,2.25,3.5,.97),boards(9.5,.55,3.7,'timberHoney',{y0:1.4}),roll(12.2,.85,2.25,3.5,.97),roll(15.9,.9,2.25,3.5,.6,G31)],
      [roll(2.9,.9,5.4,6.65,.6,G31),roll(6.1,.5,4.5,6.55,.2,G21),roll(7.4,.5,5.4,6.55,.5,G21),roll(11.3,.5,5.4,6.55,.4,G21),roll(12.9,.65,4.5,6.55,.97),roll(15.9,.9,5.4,6.65,.97)],[roll(2.9,.9,8.5,9.7,.9,G31),roll(6.1,.55,8.2,9.55,.1,G21),roll(9.5,.85,8.25,9.55,.85,G31),roll(12.9,.6,7.95,9.55,.3,G21),roll(15.9,.9,8.5,9.7,.5,G31)]],
    more:{1:[[],[w(5.6,.62,1.87,2.72,{...G21,frame:'white'}),w(8.25,.62,1.87,2.72,{...G21,frame:'white'})],[]],2:rear(6.5,3),6:rear(7.6,3)},look:{wall:'limeRosa',low:'limeRosa',band:'limeCream',wide:.1,frame:'white'},
    draw:({kit,f,side,y,detail})=>{
      line(kit,f,'limeMadder',y+4.1,y+4.17,.04); for(const v of [4.45,7.9]) { kit.material='limeOld'; f.slab(4.8,14.6,y+v-.2,y+v,-.02,1); kit.material='ironWhite'; rails(f,4.85,14.55,y+v,y+v+1.1,.92,detail,.13); for(const u of [4.85,14.52]) { f.slab(u,u+.03,y+v+1.05,y+v+1.1,0,.92); if(!detail) for(const i of range(6)) f.slab(u,u+.02,y+v,y+v+1.05,.1+i*.14,.12+i*.14); } }
      kit.material='limeMadder'; f.slab(4.8,14.6,y+10.15,y+10.4,0,.12); kit.material='white'; for(const u of [5.55,7.9,11.05,13.35]) f.block(u-.22,u+.22,y+2.25,y+3.5,0,.05);
      brow(kit,f,-.45,18.4,y+11.15,.34,.9,'limeGrey'); kit.material='white'; f.block(1.65,1.75,y-.2,y+11.1,0,.1); stack(kit,f,8.8,.75,y+11.6,y+13.9,4,'limeBlush'); bridge(kit,f,8.9,11,y,1.4,1.13,3.6,detail,'limeGrey','ironWhite',.85);
      fore(kit,f,-.7,18.3,y,[1.37,2.16],3.7,detail,{wall:'limeRosa',iron:'ironWhite',gate:[9.6,10.9,'ironWhite'],sill:1.13,post:.5,low:2.4});
      kit.material='limeGrey'; f.slab(-1.2,-.7,y-2.4,y+1.88,3.5,3.9);
      // A low garage beside the house, its floor at the street; white gates stand before it in the line of the fence.
      const g=side(1); kit.material='limeRosa'; for(const [a,b,v0,v1] of [[18,18.75,-3.2,3.45],[21.05,21.5,-3.2,3.45],[18.75,21.05,-3.2,1.42],[18.75,21.05,3.22,3.45]] as const) f.slab(a,b,y+v0,y+v1,-.55,-.35); g.slab(.35,8,y-3.2,y+3.45,3.35,3.55); g.slab(7.85,8,y-3.2,y+3.45,0,3.35);
      kit.material='timber'; f.slab(18.75,21.05,y+1.42,y+3.22,-.5,-.42); if(detail<2) { kit.material='timberDark'; for(const i of range(7)) f.slab(18.75,21.05,y+1.66+i*.25,y+1.68+i*.25,-.42,-.415); }
      kit.material='limeGrey'; g.slab(-.05,8.1,y+3.45,y+3.7,.02,3.8); kit.material='limeCream'; for(const [a,b] of [[1.5,2.9],[4,5.4]]) g.slab(a,b,y+2.6,y+3.3,3.55,3.58); kit.material='dark'; for(const [a,b] of [[1.5,2.9],[4,5.4]]) for(const i of range(detail ? 2 : 6)) g.slab(a+.08+(b-a-.1)*i/(detail ? 2 : 6),a+.2+(b-a-.1)*i/(detail ? 2 : 6),y+2.68,y+3.22,3.58,3.585);
      kit.material='limeGrey'; f.slab(18.05,21.45,y+1.2,y+1.42,-.5,3.6); kit.material='ironWhite'; rails(f,18.5,21.1,y+1.5,y+2.65,3.7,detail,.13); kit.material='limeGrey'; for(const u of [18.3,21.1]) f.slab(u,u+.25,y-2.4,y+2.75,3.55,3.85);
    }})],
  // 1443 and 1361: one drawing, pink with boxes of brick and iron, then off-white with solid boxes under a wrought crown.
  [42880124,alike(20.26,'limeRosa',[2.6,5.4,15.9,18.9],[8.6,12.7],[8.4,12.8],[10.55,.72,3.3],[1.95,4.95,8.05],'ironWhite',10.6,({kit,f,y,detail})=>{
    for(const [a,b] of [[7.2,10.3],[11.2,14.9]] as const) for(const v of [4.05,7.15]) { kit.material='limeGrey'; poly(kit,f,[[a+.3,y+v-.22],[b-.3,y+v-.22],[b,y+v],[a,y+v]],-.02,.85); f.slab(a,b,y+v,y+v+.1,-.02,1); kit.material='limeMadder'; f.slab(a+.05,b-.05,y+v+.24,y+v+.62,-.02,.94); kit.material='limeGrey'; f.slab(a,b,y+v+.62,y+v+.7,-.02,1); kit.material='iron'; rails(f,a+.03,b-.03,y+v+.7,y+v+1.05,.95,detail,.14); }
    fore(kit,f,-1.25,22.9,y,[1.07,2.14],3.8,detail,{wall:'limeRosa',iron:'ironWhite',gate:[9.8,11.5,'ironWhite'],sill:.72}); bridge(kit,f,9.75,11.55,y,1,.72,3.7,detail,'limeGrey','ironWhite',.85);
  },{1:small(4.85),7:small(8.7,[.05,.55]),2:rear(5.6,3),4:rear(8.2,3),6:rear(6.8,3)})],
  [759862946,alike(21.52,'limeAsh',[2.9,5.8,16.6,19.75],[9,13.35],[8.7,13.65],[11.1,.68,3.35],[1.95,5.05,8.1],'iron',10.54,({kit,f,y,detail})=>{
    for(const [a,b] of [[7.3,10.9],[11.9,15.7]] as const) for(const v of [4,7.1]) { kit.material='limeAsh'; poly(kit,f,[[a+.35,y+v],[b-.35,y+v],[b-.2,y+v+.75],[a+.2,y+v+.75]],-.02,.95); kit.material='limeGrey'; f.slab(a+.15,b-.15,y+v+.68,y+v+.76,-.02,1); kit.material='iron'; rails(f,a+.15,b-.15,y+v+.76,y+v+1.2,.98,detail,.12); if(!detail) for(const u of [a+.15,b-.15]) for(const i of range(3)) f.slab(u-.1,u+.1,y+v+.82+i*.14,y+v+.86+i*.14,.9,1.1); }
    kit.material='limeGrey'; f.slab(23.45,23.95,y-2.2,y+2.3,3.6,4); railsX(f,-2.45,-.1,y+1.2,y+1.75,3.8,detail); kit.material='limeAsh'; f.slab(-2.55,0,y-2.2,y+1.13,3.69,3.91); fore(kit,f,0,23.5,y,[1.14,1.8],3.8,detail,{wall:'limeAsh',iron:'latticeRust',gate:[10.6,12.05,'latticeRust'],sill:.72}); bridge(kit,f,10.4,12.1,y,1.05,.72,3.7,detail,'limeGrey','latticeRust',.85);
  },{7:small(7.8),2:rear(5.6,3),4:rear(8.8,3),6:rear(6.8,3)})],
  [861224850,halves(false,8.8)],
  [1162754649,halves(true,9)],
  // ---- the tall blocks --------------------------------------------------------------------------------------------
  [1998401630,pointed(21.2,s852,{wall:'limeFaint',parapet:'limeButter',behind:'limeLilac',sides:[2,19.2],doors:[5.5,8.9,12.3,15.7],from:3.7,to:17.5,piers:6,sill:.5,back:{6:rear(6.1,7),4:rear(3.9,7),8:rear(3.5,7)}})],
  [1895678544,pointed(22.56,s643,{wall:'mosaicMist',parapet:'mosaicTaupe',behind:'mosaicMist',sides:[1.75,20.6],doors:[5.3,8.1,11,14,16.7],from:2.9,to:19,piers:8,back:{1:[[],...range(6).map(i=>[6.8,8.5,14.3].map((u,j)=>roll(u,j<2 ? .44 : .25,1.78,2.45,(i+j)%3 ? .2 : .6)))],6:rear(5.2,7),8:rear(5.6,7),4:rear(3,7)}})],
  [1302635467,orange(22.89,s860,{bays:[[.3,3.8],[19.2,22.6]],open:[4.2,18.9],lift:[0,0],out:[0,0],back:{4:rear(4.5,7),8:rear(4.5,7),2:rear(5.1,7),10:rear(6,7)}})],
  [189600155,orange(22.48,s828,{bays:[[.1,3.3],[3.9,7.1]],open:[7.5,21.8],lift:[.9,0],out:[1,0],sill:.35,back:{4:rear(5.2,7),8:rear(4.3,7),2:rear(5.2,7),10:rear(4.3,7)}})],
  [592864120,shaded(21.92,s897,{lights:[[.1,2.8],[6.1,8.8],[9.1,11.8],[12.1,14.8],[18.1,20.7]],niches:[[3.1,5.8],[15.2,17.8]],gates:[[3.6,1.2],[12.1,.6]],tall:1.4,back:{4:rear(10.1,7),2:rear(6.6,7),6:rear(5.2,7)}})],
  [800775002,shaded(21.64,s958,{lights:[[.2,2.4],[5.5,8.3],[8.8,11.5],[11.9,14.8],[18,20.7]],niches:[[2.7,5.1],[15.2,17.7]],gates:[[9.5,.75],[19,1.2]],tall:1.3,sill:.35,back:{4:rear(9.8,7),2:rear(6.6,7),6:rear(5.6,7).map((r,i)=>i<4 ? [] : r)}})],
]);

export const almeida618Seeds=[...fronts.keys()];
/** The roof off the laser, and the eaves of the street wall. */
export const almeida618House=(h:House):House=>{
  const own=almeida618Roofs[h.seed], o=h.outline;
  if(h.front || !o) return h;
  const moved=own && frontMoved(o,own.at), lidar=moved ? roofMoved(own.lidar,moved) : h.lidar, floors=fronts.get(h.seed)?.floors;
  const plot=moved ? almeida618Plots[h.seed] : undefined; if(plot) h={...h,outline:plot.outline,...(h.land && {land:plot.land(h.land)})};
  return lidar && floors ? {...h,lidar:{...lidar,openingEaves:h.floor+floors.reduce((t,v)=>t+v,0)}} : lidar===h.lidar ? h : {...h,lidar};
};
/** Fronts with a board of their own for eaves, or a flat top. */
/** Houses of several heights: the first wall of the part on the street, by which the drawing finds that part. */
const street=new Map<number,number>([[2022764804,2],[443309414,0],[1849681949,0],[542584826,0],[196657713,0],[1329994930,0],[1075941596,0],[1302635467,0],[189600155,0],[592864120,0],[800775002,0]]);
export const almeida618=(h:House,look:Look):Look=>{
  if(!fronts.has(h.seed)) return look;
  const k=street.get(h.seed), front=fronts.get(h.seed)!, own=dress(h,look,k==null ? front : {...front,parts:true}), drawn=own.wingFront, ring=h.outline;
  const wingFront:Look['wingFront']=drawn && ring && k!=null ? (f,...rest)=>{
    const a=ring[k], b=ring[(k+1)%ring.length], m=f.at(0,0,0), l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(Math.abs((m.x-a[0])*(b[1]-a[1])-(m.z-a[1])*(b[0]-a[0]))/l<.2) drawn(f,...rest);
  } : drawn;
  return {...own,wingFront,seam:undefined,parapet:undefined,measuredStoreys:true,roof:{...own.roof,over:.04}};
};
