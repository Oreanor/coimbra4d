import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P, RoofPart } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { off, plan, rise, slab, type Line } from './surveyKit.ts';

// The upper end of Rua do Carmo at Terreiro da Erva and the yards behind it, 2026.
// Fronts off the Street View of 2014 and March 2022, roofs off the laser of 2024 and the photographs from above.
// See dossiers/today/rua-do-carmo/upper-505.md. Metres along a wall from its left end, heights over the floor of the house.

/** What each roof was before, so that a later survey is never overwritten. */
const was=(h:House,eaves?:number)=>h.lidar?.eaves===eaves && !h.front && !h.lidar?.compound && !h.lidar?.parts;

export const carmo505House=(h:House):House=>{
  const r=h.outline; if(!r) return h;
  const line=(k:number):Line=>[r[k],r[(k+1)%r.length]], mean=(j:0|1)=>r.reduce((s,p)=>s+p[j],0)/r.length, mid:P=[mean(0),mean(1)];
  switch(h.seed) {
    // 1958. Three small lights in the slope over the lane.
    case 1583332343: {
      const planes=h.lidar?.planes; if(!was(h,30.71) || planes?.length!==2) return h;
      const {u,n}=plan(r), {planes:_,...lidar}=h.lidar!;
      return {...h,lidar:{...lidar,compound:{slopes:planes,groups:[[0,1]],panels:([[-466,-360],[-469.05,-356.85],[-474.3,-359.05]] as P[]).map(([x,z])=>({kind:'skylight' as const,
        corner:[x-u[0]*.4-n[0]*.5,z-u[1]*.4-n[1]*.5] as P,across:[u[0]*.8,u[1]*.8] as P,up:[n[0],n[1]] as P}))}}};
    }
    // 4162. A narrow tiled house on the lane, a flat roof one storey high over its yard.
    case 351832818: {
      if(!was(h,28.5) || r.length!==5) return h;
      const [a,b,c,e,f]=r, deep=10.25, on=(p:P,q:P):P=>{ const {n}=plan(r), t=deep/((q[0]-p[0])*n[0]+(q[1]-p[1])*n[1]);return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]; };
      const p=on(b,c), q=on(a,f), street=plan(r);
      return {...h,lidar:{eaves:29.85,ridge:31.35,parts:[
        {ring:[a,b,p,q],edges:[0,1,-1,4],eaves:29.85,ridge:31.35,planes:[street.pitch(29.85,.29),street.pitch(32.7,-.26)],over:[[2,23.9]]},
        {ring:[q,p,c,e,f],edges:[-1,1,2,3,4],eaves:23.9,ridge:23.9,finish:'gravel',planes:[[0,0,23.9]],storeys:[4.8]},
      ]}};
    }
    // 5335. Low tiles behind a gable of metal, a box of the same height as the ridge of nº 4345 at the lane.
    case 1132918005: {
      if(!was(h,31.1)) return h;
      const lane=plan(r);
      return {...h,lidar:{eaves:31.05,ridge:32.55,compound:{slopes:[rise(r[0],line(0),mid,31,.43),rise(r[0],line(2),mid,31.1,.46)],groups:[[0,1]],
        caps:[{ring:lane.box(.55,2.5,.5,2.2),plane:[0,0,33.15],finish:'white'}]}}};
    }
    // 1842. One storey over the whole yard, flat, with five domes of light.
    case 1974702671:
      if(h.lidar || h.front) return h;
      return {...h,floors:1,lidar:{eaves:23.35,ridge:23.35,compound:{finish:'slate',slopes:[[0,0,23.35]],groups:[[0]],
        caps:([[-465.4,-378.5],[-462,-381.8],[-458.6,-385.3],[-455.3,-388.7],[-452,-392.1]] as P[]).map(([x,z])=>({ring:slab([x-.55,z+.55],[x+.55,z-.55],.8,mid),plane:[0,0,24] as const,finish:'glassRoof' as const}))}}};
    // 4345. The chimney of the lane side.
    case 1927744258: {
      const planes=h.lidar?.planes; if(!was(h,28.2) || planes?.length!==2) return h;
      const {planes:_,...lidar}=h.lidar!;
      return {...h,lidar:{...lidar,compound:{slopes:planes,groups:[[0,1]],caps:[{ring:plan(r).box(6.5,7.6,.75,1.3),plane:[0,0,32],chimney:true}]}}};
    }
    // 782. A hall under a bent roof of pale sheets with strips of light, a lower red one across its end.
    case 2045423589: {
      if(!was(h,25.4) || r.length!==6) return h;
      const side=plan(r), end=plan(r,1), slopes=[side.pitch(24.53,.42),side.pitch(24.93,.265),side.pitch(25.89,.085),side.pitch(27.35,-.087),side.pitch(29.05,-.24)];
      return {...h,floors:1,lidar:{eaves:24.5,ridge:26.6,compound:{finish:'white',slopes:[end.pitch(25.35,.07),...slopes,end.pitch(25.35-25*4.45,25),end.pitch(25.5+25*4.5,-25)],groups:[[0,1,7],[1,2,3,4,5,6]],
        caps:[{ring:[end.at(.6,.1),end.at(11.9,.1),end.at(11.9,4.4),end.at(-.55,4.4)].reverse(),plane:end.pitch(25.42,.07),finish:'red'}],
        // Each light keeps to one facet of the bent roof: metres along the wall and into the hall, then its length.
        panels:([[4.9,2.7,2.4],[9.1,2.7,2.4],[12.8,2.7,2.4],[17.2,2.7,2.4],[2.7,5.6,2.4],[6.3,5.6,2.4],[15,5.6,2.4],[10.5,5.55,2.95],[10.5,8.7,2.1],[3,11.3,2.4]] as const).map(([s,from,long])=>({kind:'skylight' as const,
          corner:side.at(s-.45,from),across:[side.u[0]*.9,side.u[1]*.9] as P,up:[side.n[0]*long,side.n[1]*long] as P}))}}};
    }
    // 2983. Two low slopes between the square and the lane, a taller corner on the lane under one slope of its own.
    case 731125247: {
      if(!was(h,25.8) || r.length!==4) return h;
      const lane=plan(r), [a,b,c,e]=r, t=6.1/lane.n.reduce((s,v,i)=>s+v*(e[i]-a[i]),0), p=lane.at(6.9,0), q=lane.at(6.9,6.1), s:P=[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t];
      const own=(ring:P[],edges:number[],rest:Partial<RoofPart> & Pick<RoofPart,'eaves'|'ridge'>):RoofPart=>({ring,edges,...rest});
      return {...h,lidar:{eaves:26,ridge:27.75,parts:[
        own([a,p,q,s],[0,-1,-1,3],{eaves:27.6,ridge:29.2,planes:[lane.pitch(27.6,.26)],over:[[1,25.2],[2,27.4]],storeys:[2.9,2.8,2.76]}),
        own([p,b,c,e,s,q],[0,1,2,3,-1,-1],{eaves:25.05,ridge:27.75,planes:[lane.pitch(25.05,.35,0,p),rise(p,line(2),mid,26,.36)],storeys:[3,2.9]}),
      ]}};
    }
    // 4170 and 4999. The pitches stand as measured, their sheets are pale and grey, not tiles.
    case 1347687297: {
      const planes=h.lidar?.planes; if(!was(h,30.64) || planes?.length!==2) return h;
      const {planes:_,...lidar}=h.lidar!; return {...h,lidar:{...lidar,compound:{finish:'white',slopes:planes,groups:[[0,1]]}}};
    }
    case 355361121:
      if(!was(h,30)) return h;
      return {...h,lidar:{eaves:29.7,ridge:31.8,compound:{finish:'slate',slopes:[rise(r[0],line(0),mid,29.7,.41),rise(r[0],line(2),mid,29.75,.4)],groups:[[0,1]]}}};
  }
  return h;
};

/** A wall of the plot seen from outside, u from its left end. */
const wallOf=(kit:MeshKit,ring:readonly P[],k:number,out=0)=>{
  const [x,z]=ring[k],[a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z),nx=(z-b)/l,nz=(a-x)/l;
  return {l,...facade(kit,x+nx*out,z+nz*out,nx,nz)};
};
export type Wall=ReturnType<typeof wallOf>;
type Box=readonly [number,number,number,number];
/** A thin facing over the wall between two heights, cut round the openings. */
export const face=(f:Wall,a:number,b:number,y0:number,y1:number,by:number,boxes:readonly Box[]=[])=>{
  const cuts=[...new Set([a,b,...boxes.flatMap(([l,r])=>[l,r])])].filter(u=>u>=a && u<=b).sort((p,q)=>p-q);
  for(let i=0;i+1<cuts.length;i++) {
    const l=cuts[i],r=cuts[i+1],m=(l+r)/2;let from=y0;
    for(const [,,low,top] of boxes.filter(q=>q[0]<m && q[1]>m && q[3]>y0 && q[2]<y1).sort((p,q)=>p[2]-q[2])) { if(low>from+.02) f.block(l,r,from,low,0,by);from=Math.max(from,top); }
    if(y1>from+.02) f.block(l,r,from,y1,0,by);
  }
};
/** A round light in a raised ring of stone. */
const oculus=(f:Wall,u:number,y:number,r:number,wide:number,stone:string,detail:number)=>{
  const n=detail ? 10 : 24, at=(i:number,s:number,by:number)=>{ const t=2*Math.PI*i/n;return f.at(u+Math.cos(t)*s,y+Math.sin(t)*s,by); };
  for(let i=0;i<n;i++) {
    f.kit.material='glass';f.kit.tri(f.at(u,y,.012),at(i,r,.012),at(i+1,r,.012),f.out);
    f.kit.material=stone;f.kit.quad(at(i,r,.07),at(i+1,r,.07),at(i+1,r+wide,.07),at(i,r+wide,.07),f.out);
    const o=at(i+.5,1,0).sub(f.at(u,y,0));f.kit.quad(at(i,r+wide,0),at(i+1,r+wide,0),at(i+1,r+wide,.07),at(i,r+wide,.07),o);f.kit.quad(at(i,r,0),at(i+1,r,0),at(i+1,r,.07),at(i,r,.07),o.clone().negate());
  }
  if(!detail) { f.kit.material='iron';f.block(u-.02,u+.02,y-r,y+r,.012,.035);f.block(u-r,u+r,y-.02,y+.02,.012,.035); }
};
export type Sheet={ floors:number[]; rows:Record<number,(Hole[]|undefined)[]>; look:Partial<Look>; draw?:(x:{ kit:MeshKit; wall:(k:number,out?:number)=>Wall; y:number; detail:number })=>void };
/** Heights of the openings are over the floor of the house here, over the floor of the storey in the look. */
export const sheet=(h:House,{floors,rows,look,draw}:Sheet):Front=>{
  const base=floors.map((_,i)=>floors.slice(0,i).reduce((s,v)=>s+v,0)), ring=h.outline!;
  const own=Object.fromEntries(Object.entries(rows).map(([k,list])=>{
    const p=ring[+k],q=ring[(+k+1)%ring.length],half=Math.hypot(q[0]-p[0],q[1]-p[1])/2;
    return [k,list.map((row,i)=>row?.map(o=>({...o,y0:Math.max(0,o.y0-base[i]),y1:o.y1-base[i],...(o.rail ? {rail:[o.rail[0]-half,o.rail[1]-half] as const} : {})})))];
  })) as Front['rows'];
  return {floors,rows:own,look,...(h.lidar?.parts ? {parts:true as const} : {}),draw:draw && (({kit,y,detail})=>draw({kit,wall:(k,out)=>wallOf(kit,ring,k,out),y,detail}))};
};
export const along=(us:readonly number[],half:number,y0:number,y1:number,more:Partial<Hole>={})=>us.map(u=>w(u,half,y0,y1,more));

const sheets:Record<number,(h:House)=>Sheet>={
  // 1958, nº 46–48. Four bays, round lights over the ground floor, two French windows behind one rail.
  1583332343:()=>({floors:[3.7,3.65,4.18],
    rows:{0:[[w(1.8,.6,.75,2,{rise:.25,grid:[2,2]}),d(4.6,.42,1.9,{rise:.22,colour:'limeSmoke',glazed:true}),{u:7.55,half:1.3,y0:0,y1:2.05,rise:.48,pane:'shop'},d(10.1,.45,1.9,{rise:.22,colour:'limeSmoke',glazed:true})],
      [w(1.8,.5,4.8,6.2,{rise:.14}),w(4.6,.5,3.78,6.2,{rise:.14,balcony:'iron',rail:[3.55,8.25]}),w(7.15,.5,3.78,6.2,{rise:.14}),w(10.1,.5,4.8,6.2,{rise:.14})],
      along([1.8,4.6,7.15,10.1],.5,8.35,9.75,{rise:.14})],1:[[],[],[]]},
    look:{wall:'limeSand',band:'limeOld',wide:.17},
    draw:({wall,y,detail})=>{ const f=wall(0);for(const u of [1.8,4.6,10.1]) oculus(f,u,y+2.98,.34,.15,'limeOld',detail);f.kit.material='limeOld';f.block(0,f.l,y+11.12,y+11.32,0,.1);f.block(0,f.l,y+11.32,y+11.5,0,.24); }}),
  // 4162, nº 44. White and plain, two small windows to a floor and a high blank wall over them.
  351832818:()=>({floors:[3.1,2.85,4.8],
    rows:{0:[[d(1.5,.8,2.25,{glazed:true,colour:'dark'}),d(5.2,.4,1.75,{rise:.3,colour:'limeGrey',blind:true})],along([1.5,4.4],.36,4.05,5.05),along([1.5,4.4],.36,6.9,7.9)]},
    look:{wall:'white',band:'limeCream',wide:.15}}),
  // 2578. Seven even bays, brown frames, a door of its own to each on the ground floor, one balcony in the middle.
  1318577023:()=>{ const bays=[0,1,2,3,4,5,6].map(i=>1+i*2.2);return {floors:[3.7,2.85,2.6,2.87],
    rows:{0:[bays.map((u,i)=>i%3===1 ? d(u,.5,2.75,{glazed:true,colour:'timberDark'}) : boards(u,.5,2.75,i%2 ? 'limeSmoke' : 'timber')),along(bays,.42,4.65,6.05),
      bays.map((u,i)=>i===3 ? w(u,.42,6.6,8.65,{balcony:'iron',rail:[u-.95,u+.95]}) : w(u,.42,7.25,8.6)),along(bays,.42,9.8,11.1)],2:[[]]},
    look:{wall:'white',band:'limeCream',wide:.15,frame:'timberDark'}}; },
  // 4170. Seen from the mouth of the lane only, almost along the wall: plain and old, its bays by those of nº 2578 next door.
  1347687297:()=>{ const bays=[1.5,4.1,6.8,9.4],yard=[1.8,5.2,8.6];return {floors:[3.2,2.75,2.65,2.67],
    rows:{0:[bays.map((u,i)=>i%2 ? boards(u,.5,2.4,'timber') : d(u,.5,2.4,{glazed:true,colour:'timberDark'})),along(bays,.42,4.1,5.45),along(bays,.42,6.85,8.2),along(bays,.42,9.5,10.75)],
      2:[[],[],along(yard,.42,6.85,8.1),along(yard,.42,9.5,10.7)]},
    look:{wall:'plaster',band:'limeCream',wide:.15}}; },
  // 5335. Rebuilt: white with arched stone frames to the square and the lane, the gable and the attic in standing seams of grey metal.
  1132918005:h=>{ const bays=[1.35,3.55,5.75,7.95], attic=bays.map(u=>w(u,.4,10.35,11.4,{pane:'plain',frame:'slate'}));
    const [lane,,front]=[0,1,2].map(k=>h.lidar!.compound!.slopes[k===0 ? 0 : 1]), top=([x,z]:P)=>Math.min(...[lane,front].map(([a,b,c])=>a*(x-h.outline![0][0])+b*(z-h.outline![0][1])+c))-h.floor;
    return {floors:[2.75,3.45,3.1,2.55],
      rows:{0:[undefined,along([3.95,6.35,8.55],.38,3.95,5.15,{rise:.1}),along([3.95,6.35,8.55],.38,7.05,8.2,{rise:.1}),[]],1:[[],[],[],[]],
        2:[bays.map(u=>d(u,.4,1.95,{rise:.12,colour:'ironWhite',glazed:true})),along(bays,.4,3.65,4.8,{rise:.1}),along(bays,.4,7,8.05,{rise:.1}),attic]},
      look:{wall:'white',band:'limeTan',wide:.15},
      draw:({kit,wall,y,detail})=>{
        const f=wall(2);kit.material='slate';face(f,0,f.l,y+9.85,y+11.85,.05,bays.map(u=>[u-.42,u+.42,y+10.33,y+11.42]));
        kit.material='white';f.block(0,f.l,y+8.95,y+9.3,0,.14);f.block(0,f.l,y+9.3,y+9.85,0,.34);
        // The gable: one skin from the ground to the verge, its lights flush with it.
        const g=wall(1),[p,q]=[h.outline![1],h.outline![2]],at=(u:number)=>y+.12+top([p[0]+(q[0]-p[0])*u/g.l,p[1]+(q[1]-p[1])*u/g.l]);
        const n=24;let peak=0;for(let i=0;i<=n;i++) if(at(g.l*i/n)>at(g.l*peak/n)) peak=i;
        const line=[0,g.l*peak/n,g.l];
        kit.material='slate';
        for(let i=0;i<2;i++) { const [a,b]=[line[i],line[i+1]];kit.quad(g.at(a,y,.06),g.at(b,y,.06),g.at(b,at(b),.06),g.at(a,at(a),.06),g.out);
          kit.quad(g.at(a,at(a),.06),g.at(b,at(b),.06),g.at(b,at(b),-.12),g.at(a,at(a),-.12),g.at(0,1,0).sub(g.at(0,0,0))); }
        for(const [u,s] of [[0,-1],[g.l,1]]) kit.quad(g.at(u,y,0),g.at(u,y,.06),g.at(u,at(u),.06),g.at(u,at(u),0),g.at(s,0,0).sub(g.at(0,0,0)));
        const lights=[[.8,3.5,7.1,8.15,8.15],[3.75,5.25,10.15,12.3,11.6],[1.55,5,.15,2.55,2.55]];
        if(!detail) for(let u=.42;u<g.l-.1;u+=.44) { let from=y;for(const [,,low,,] of lights.filter(o=>o[0]<u+.02 && o[1]>u-.02).sort((a,b)=>a[2]-b[2])) { g.block(u-.012,u+.012,from,y+low,.06,.09);const o=lights.find(v=>v[2]===low)!;from=y+Math.max(o[3],o[4]); } if(at(u)>from+.05) g.block(u-.012,u+.012,from,at(u)-.02,.06,.09); }
        for(const [a,b,low,left,right] of lights) {
          kit.material='dark';kit.quad(g.at(a-.06,y+low-.06,.065),g.at(b+.06,y+low-.06,.065),g.at(b+.06,y+right+.06,.065),g.at(a-.06,y+left+.06,.065),g.out);
          kit.material='glass';kit.quad(g.at(a,y+low,.075),g.at(b,y+low,.075),g.at(b,y+right,.075),g.at(a,y+left,.075),g.out);
        }
        kit.material='slate';if(detail<2) for(const [u,low,high] of [[2.6,7.1,8.15],[3.3,.15,2.55]]) g.block(u-.03,u+.03,y+low,y+high,.07,.1);
      }}; },
  // 4345. Arched doors below, as on the flood photograph of the square (portugal-859). White in a frame of ochre, a balcony on brackets before the middle window, a gabled dormer over it.
  1927744258:h=>{ const bays=[1.95,4.15,6.4], wide={grid:[2,3] as const,rise:.1};return {floors:[2.95,2.75,3.46],
    rows:{2:[bays.map(u=>d(u,.52,2,{rise:.16,colour:'timberDark'})),along(bays,.42,3.8,5.05,wide),
      [w(bays[0],.42,6.75,7.9,wide),w(bays[1],.45,5.75,7.95,{rise:.1,balcony:'iron',rail:[2.95,5.35]}),w(bays[2],.42,6.75,7.9,wide)]]},
    look:{wall:'white',band:'ochre',wide:.16},
    draw:({kit,wall,y,detail})=>{
      const f=wall(2);kit.material='ochre';
      f.block(0,.5,y,y+8.75,0,.05);f.block(f.l-.5,f.l,y,y+8.75,0,.05);face(f,.5,f.l-.5,y+5.35,y+5.6,.06);f.block(0,f.l,y+8.75,y+9.1,0,.16);
      if(detail<2) for(const u of [3.35,4.95]) { f.block(u-.09,u+.09,y+5.3,y+5.62,0,.45);f.block(u-.09,u+.09,y+5,y+5.3,0,.22); }
      // The dormer stands half a metre behind the wall. Its roof runs back into the slope.
      const c=3.7,half=.82,low=y+9.1,spring=y+10.25,ridge=y+11.05,front=-.55,back=-4.45,kneel=-2.6,up=f.at(0,1,0).sub(f.at(0,0,0));
      kit.material='white';kit.quad(f.at(c-half,low,front),f.at(c+half,low,front),f.at(c+half,spring,front),f.at(c-half,spring,front),f.out);kit.tri(f.at(c-half,spring,front),f.at(c+half,spring,front),f.at(c,ridge,front),f.out);
      for(const s of [-1,1]) {
        const o=f.at(s,0,0).sub(f.at(0,0,0)),u=c+s*half,e=c+s*(half+.2),drop=(ridge-spring)/half*.2;
        kit.material='white';kit.quad(f.at(u,low,front),f.at(u,spring,front),f.at(u,spring,kneel),f.at(u,low,kneel),o);
        kit.material='tile';kit.quad(f.at(c,ridge+.08,front+.18),f.at(c,ridge+.08,back),f.at(e,spring-drop+.08,kneel),f.at(e,spring-drop+.08,front+.18),up);
        kit.material='doorGreen';kit.quad(f.at(c,ridge+.08,front+.185),f.at(e,spring-drop+.08,front+.185),f.at(e,spring-drop-.06,front+.185),f.at(c,ridge-.08,front+.185),f.out);
        kit.quad(f.at(c,ridge-.08,front),f.at(e,spring-drop-.06,front),f.at(e,spring-drop-.06,front+.18),f.at(c,ridge-.08,front+.18),up.clone().negate());
      }
      kit.material='glass';f.panel(c-.36,c+.36,low+.35,low+1.15,front+.02);
      kit.material='white';if(!detail) { f.block(c-.025,c+.025,low+.35,low+1.15,front+.02,front+.05);f.block(c-.36,c+.36,low+.72,low+.76,front+.02,front+.05); }
      kit.material='timberDark';if(detail<2) for(const s of [-1,1]) f.block(c+s*.4-.04,c+s*.4+.04,low+.3,low+1.2,front,front+.05);
    }}; },
  // 2983. The low white wall to the square: dark frames close under the tiles. Its ground floor stands behind awnings in every picture.
  731125247:()=>({floors:[3.9,3],rows:{2:[undefined,along([.85,3.45],.4,4.65,5.7)]},look:{wall:'white',band:'white',wide:.06,frame:'timberDark'}}),
};

// The two halls of the yards: no light opens into the house that stands against the wall.
Object.assign(sheets,{
  1974702671:()=>({floors:[4.13],rows:{0:[[]],1:[[]],2:[[]],4:[[]]},look:{wall:'plaster'}}),
  2045423589:()=>({floors:[4.95],rows:{0:[[]]},look:{wall:'white'}}),
} satisfies typeof sheets);

export const carmo505Seeds=Object.keys(sheets).map(Number);
export const carmo505=(h:House,look:Look):Look=>{
  const own=sheets[h.seed];
  if(!own || h.front || (h.seed===1132918005 && !h.lidar?.compound)) return look;
  return {...dress(h,look,sheet(h,own(h))),seam:undefined,parapet:undefined};
};
