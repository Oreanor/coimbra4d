// São João de Almedina, begun in 1684. Largo Doutor José Rodrigues, dossiers
// 150 and 315. Heights relative to 90.30 m, z outward from the main portal.
// Three states: as built, by photographs of 1905 and Conway's; the museum's
// store with its widened windows, 1933-1955; the front given back its oval.
import type { Builder, Detail } from '../build.ts';
import { facade, latin, turned, UP, v3, type Facade } from './medievalKit.ts';
import { belfry, flight, hole, leanTo, pierced, pyramid, tiled, under, type Box } from './medievalParts.ts';

function portal(f: Facade, detail: Detail, door: string) {
  const { kit }=f;
  kit.material=door;
  f.panel(-1.32,1.32,1,5.55,detail ? .08 : -.29);
  if (detail===2) return;
  if (!detail) {
    kit.material='timberDark';
    for (const x of [-1.22,-.62,0,.62,1.22]) f.block(x-.05,x+.05,1,5.55,-.29,-.225);
    for (let i=0;i<5;i++) {
      const y=1+i*.9;
      f.block(-1.32,1.32,y,y+.09,-.29,-.22);
      kit.material=door;
      for (const x of [-.92,-.31,.31,.92]) f.block(x-.19,x+.19,y+.22,y+.78,-.29,-.24);
      kit.material='timberDark';
    }
  }
  // The columns, niche and plinth belong to the architecture. The statue
  // and carved arms are a separate survey.
  for (const s of [-1,1]) {
    const x=s*1.82;
    kit.material='stoneOld';
    f.block(x-.44,x+.44,1,2.1,0,.62);
    kit.material='stone';
    f.block(x-.53,x+.53,2.1,2.27,0,.71);
    turned(kit,x,.42,[[.34,2.27],[.34,2.48],[.24,2.57],[.21,5.55],[.34,5.68],[.34,5.91]],detail ? 6 : 12);
    f.block(x-.43,x+.43,5.91,6.1,0,.77);
    f.block(s*1.35-.18,s*1.35+.18,7.77,10.22,0,.5);
    f.block(s*1.35-.32,s*1.35+.32,7.66,7.94,0,.62);
    f.block(s*1.35-.32,s*1.35+.32,10.02,10.23,0,.62);
    kit.material='stoneOld';
    kit.beam(f.at(s*1.77,10.35,.38),f.at(0,11.22,.38),.25,.58,f.out);
  }
  kit.material='stoneOld';
  f.block(-2.2,2.2,6.1,6.65,0,.48);
  f.block(-1.72,1.72,6.65,7.83,0,.34);
  kit.material='stone';
  f.block(-2.4,2.4,6.5,6.72,0,.81);
  f.block(-2.04,2.04,7.48,7.75,0,.59);
  f.block(-1.81,1.81,10.22,10.41,0,.72);
  const niche=hole(0,1.44,7.8,10.1);
  kit.material='stoneDark';
  f.fill(niche,.03,10);
  kit.material='stoneOld';
  f.surround(niche,.26,.45,10);
  f.block(-.55,.55,7.74,8.05,0,.56);
}

/**
 * The museum's three windows over the cornice, measured on alta-46: the middle one under a flat arch, the outer two under half
 * an arch each, high on the side of the middle and falling outwards with the gable.
 */
function wideWindows(f: Facade, detail: Detail) {
  const {kit}=f, sill=15.86, steps=[10,6,3][detail];
  for (const side of [-1,0,1]) {
    const x=side*4, half=side?.54:1.2, spring=side?17.42:17.85, rise=side?.54:.75;
    // The height of the opening at u from its axis.
    const top=(u:number)=>{
      const t=side ? (u*side+half)/(2*half) : u/half;
      return spring+rise*Math.sqrt(Math.max(0,1-t*t));
    };
    // Even turns of the arch, so that its steep end is as smooth as its crown.
    const curve=Array.from({length:steps+1},(_,i)=>{
      const u=side ? side*(2*half*Math.sin(Math.PI/2*i/steps)-half) : -half*Math.cos(Math.PI*i/steps);
      return [u,top(u)] as [number,number];
    });
    if (side>0) curve.reverse();
    const [first,last]=[curve[0],curve[curve.length-1]], turn=first[0]>last[0]?-1:1;
    const shape=[[turn*-half,sill] as [number,number],...curve,[turn*half,sill] as [number,number]];
    kit.material='glass';
    kit.fan(shape.map(([u,y])=>f.at(x+u,y,.03)),f.out);
    if (detail===2) continue;
    // The stone frame: the same outline .2 m further out, mitred at the corners.
    const w=.2, depth=.12, normal=(i:number)=>{
      const [a,b]=[shape[i],shape[i+1]], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      return [-(b[1]-a[1])/l*turn,(b[0]-a[0])/l*turn];
    };
    const outer=shape.map(([u,y],i)=>{
      const p=normal(Math.max(0,i-1)), q=normal(Math.min(shape.length-2,i));
      const k=w/Math.max(.5,1+p[0]*q[0]+p[1]*q[1]);
      return [u+(p[0]+q[0])*k,y+(p[1]+q[1])*k] as [number,number];
    });
    kit.material='stone';
    for (let i=1;i<shape.length;i++) {
      const [a,b,c,d]=[shape[i-1],shape[i],outer[i],outer[i-1]], [nx,ny]=normal(i-1);
      const at=([u,y]:[number,number],z:number)=>f.at(x+u,y,z), away=at([nx,ny],0).sub(at([0,0],0));
      kit.quad(at(a,depth),at(b,depth),at(c,depth),at(d,depth),f.out);
      kit.quad(at(d,0),at(c,0),at(c,depth),at(d,depth),away);
      kit.quad(at(a,0),at(b,0),at(b,depth),at(a,depth),away.clone().negate());
    }
    if (detail) continue;
    kit.material='iron';
    const bars=side?4:7;
    for (let i=1;i<bars;i++) {
      const u=-half+2*half*i/bars;
      f.block(x+u-.025,x+u+.025,sill,top(u),.04,.09);
    }
    for (let y=sill+.4;y<spring+rise-.1;y+=.4) {
      const t=y<spring?1:Math.sqrt(1-((y-spring)/rise)**2);
      const reach=side?2*half*t-half:half*t, from=side<0?-reach:-(side?half:reach);
      f.block(x+from,x+(side<0?half:reach),y-.025,y+.025,.04,.09);
    }
  }
}

function gable(f: Facade, detail: Detail, state: State) {
  const {kit}=f;
  const edge=[[0,22.45],[1,22.45],[1.3,21.6],[1.72,20.86],[2.25,20.38],
    [2.95,20.01],[3.75,19.77],[4.58,19.57],[5.12,19.29],[5.55,18.86]];
  kit.material='stoneOld';
  for (const s of [-1,1]) {
    for (let i=1;i<edge.length;i++) {
      const [x0,h0]=edge[i-1], [x1,h1]=edge[i];
      const a=f.at(s*x0,h0,0),b=f.at(s*x1,h1,0);
      kit.quad(f.at(s*x0,15.78,0),f.at(s*x1,15.78,0),b,a,f.out);
      kit.quad(a,b,f.at(s*x1,h1,-.8),f.at(s*x0,h0,-.8),UP);
      kit.quad(f.at(s*x0,15.78,-.8),f.at(s*x1,15.78,-.8),f.at(s*x1,h1,-.8),f.at(s*x0,h0,-.8),v3(0,0,-1));
      if (detail<2) kit.beam(a,b,.19,.3,f.out);
    }
  }
  if (state==='museum') wideWindows(f,detail);
  else {
  const rim=[[0,1.26],[.72,1.09],[1.26,.66],[1.26,-.66],[.72,-1.09],[0,-1.26],
    [-.72,-1.09],[-1.26,-.66],[-1.26,.66],[-.72,1.09]];
  for (const [i,[x,y]] of rim.entries()) {
    const [u,v]=rim[(i+1)%rim.length];
    kit.material='timber';
    kit.tri(f.at(x,17.92+y,.04),f.at(u,17.92+v,.04),f.at(0,17.92,.04),f.out);
    kit.material='stone';
    if (detail<2) kit.beam(f.at(x,17.92+y,.14),f.at(u,17.92+v,.14),.2,.26,f.out);
  }
  if (!detail) {
    kit.material='iron';
    for (const x of [-.82,-.41,0,.41,.82]) {
      const half=1.19-.24*Math.abs(x);
      f.block(x-.027,x+.027,17.92-half,17.92+half,.04,.09);
      f.block(-half,half,17.893+x,17.947+x,.04,.09);
    }
  }
  }
  kit.material='stoneDark';
  f.block(-1.09,1.09,22.33,22.56,-.88,.18);
  if (state==='now') latin(kit,0,-.56,22.56,3.04,detail);
  else if (detail<2) {
    // The low block on top; before the museum a thin iron cross stood on it.
    kit.material='stoneOld';
    f.block(-.3,.3,22.56,23.05,-.48,-.2);
    facade(kit,0,0,0,-1).block(-.3,.3,22.56,23.05,.48,.75);
    if (state==='built') {
      kit.material='iron';
      kit.beam(v3(0,23,-.48),v3(0,25.2,-.48),.09,.09,v3(0,0,1));
      kit.beam(v3(-.42,24.5,-.48),v3(.42,24.5,-.48),.09,.09,v3(0,0,1));
    }
  }
}

/** Steps the width of the door and its windows run down to the forecourt; the street climbs over their right end. */
function oldSteps(f: Facade, ground: Parameters<Builder>[2], detail: Detail) {
  if (detail===2) return;
  const half=4.5, k=detail?3:1, low=(d:number)=>Math.min(...[-half,-half/2,0,half/2,half].map(x=>ground(x,d)));
  f.kit.material='stone';
  for (let i=0,y=1,d=.91;i<16 && y>low(d)+.04;i+=k,y-=.165*k,d+=.32*k) f.block(-half,half,Math.min(y-.165*k,low(d))-.5,y,-.05,d);
}

/** The one plain roof of the nave and the low chancel behind it, until the museum was built round them. */
function oldNave(kit: Facade['kit'], w: number, d: number, foot: number, detail: Detail) {
  const eaves=16.35, ridge=21.6, slope=(ridge-eaves)/w, inner=w-3.6;
  for (const s of [-1,1]) {
    const side=facade(kit,s*w,0,s,0), u=(z:number)=>s*z;
    // The west wall has its three windows between the palace roofs and the eaves.
    const axes=s>0?[7.3,13.2,19.1]:[8.8,15.2,20.2], [y,top]=s>0?[8.2,11.9]:[9,11.6];
    kit.material='white';
    pierced(side,Math.min(u(3.6),u(d)),Math.max(u(3.6),u(d)),foot,eaves,
      [axes.map(z=>hole(u(z),2.12,y,top,0))],detail,{trim:'stone',depth:.6,back:'glass',w:.19});
    kit.material='stone';
    side.panel(Math.min(0,u(3.6)),Math.max(0,u(3.6)),foot,15.78,0);
    if (detail<2) {
      for (const z of [.48,3.12,d-.5]) side.block(u(z)-.39,u(z)+.39,foot,z>4?16.05:15.21,0,.15);
      side.block(Math.min(0,u(3.6)),Math.max(0,u(3.6)),14.88,15.42,0,.25);
      side.block(Math.min(u(3.6),u(d)),Math.max(u(3.6),u(d)),16.03,16.27,0,.2);
    }
    // Between the towers the same slope runs on to the back of the gable.
    kit.material='tile';
    const y1=ridge-slope*inner;
    kit.quad(v3(0,ridge,-3.6),v3(s*inner,y1,-3.6),v3(s*inner,y1,-.8),v3(0,ridge,-.8),UP);
    kit.material='white';
    kit.tri(v3(s*inner,eaves,-3.6),v3(s*w,eaves,-3.6),v3(s*inner,y1,-3.6),v3(0,0,1));
  }
  kit.material='white';
  facade(kit,0,-d,0,-1).panel(-w,w,foot,eaves,0);
  tiled(kit,[-w,-d,w,-3.6],eaves,ridge,'z',detail,{over:.3,ends:['gable','open']});
  const c:Box=[-4.6,-36,4.5,-d+.1];
  kit.material='white';
  for (const s of [-1,1]) {
    const side=facade(kit,s<0?c[0]:c[2],0,s,0);
    kit.material='white';
    side.panel(Math.min(s*d,s*36),Math.max(s*d,s*36),foot,13.1,0);
  }
  facade(kit,0,c[1],0,-1).panel(-c[2],-c[0],foot,13.1,0);
  tiled(kit,c,13.1,15.8,'z',detail,{over:.3,ends:['gable','open']});
}

type State = 'built' | 'museum' | 'now';
/** The museum opened in 1913 and the oval was back in a photograph taken after 1955: the years between are the nearest. */
const stateOf = (year: number): State => year < 1913 ? 'built' : year < 1956 ? 'museum' : 'now';

export const saoJoaoAlmedina: Builder = (kit,it,ground,detail,year) => {
  const state=stateOf(year), wide=state==='museum';
  const [width,d]=it.size, w=width/2, foot=under(ground,[-w,state==='now'?-d:-36,w,0]);
  const f=facade(kit,0,0,0,1);
  const vents=(y:number)=>[-7.37,7.37].map(x=>hole(x,.29,y,y+.71,0));
  kit.material='stone';
  pierced(f,-w,w,foot,15.78,[
    [-4,0,4].map(x=>x?hole(x,wide?2.1:1.13,wide?2.3:2.4,wide?5.2:5.48,0):hole(0,2.64,1,5.55,0)),
    ...(state==='now' ? [vents(8.9),vents(11.15)]
      // The upper pair, shorter before it was widened with the rest.
      : [[...vents(8.9),...[-3.98,3.98].map(x=>wide?hole(x,1.14,8.87,12.17,0):hole(x,1.14,7.6,10.3,0))]
        .sort((a,b)=>a.u-b.u)])
  ],detail,{trim:'stoneOld',depth:.54,w:.15});
  portal(f,detail,state==='now'?'doorRed':'timber');
  if (state==='now') flight(f,0,5.95,1,ground,detail,{landing:.91,side:.04,run:.32,rise:.165,m:'stone'});
  else oldSteps(f,ground,detail);
  if (detail<2) {
    kit.material='stoneOld';
    for (const x of [-w+.63,-6.12,6.12,w-.63]) {
      f.block(x-.45,x+.45,foot,15.25,0,.14);
      f.block(x-.56,x+.56,foot,1.97,0,.26);
    }
    if (!detail) for (const x of [-4,4]) {
      kit.material='iron';
      const grate=(half:number,y0:number,y1:number)=>{
        const n=Math.ceil(half*2/.36);
        for (let i=1;i<n;i++) f.block(x-half+2*half*i/n-.026,x-half+2*half*i/n+.026,y0,y1,-.38,-.32);
        for (let y=y0+.3;y<y1;y+=.34) f.block(x-half,x+half,y-.026,y+.026,-.38,-.32);
      };
      if (wide) grate(1.05,2.3,5.2);
      else grate(.565,2.4,5.48);
      if (state!=='now') grate(.57,wide?8.87:7.6,wide?12.17:10.3);
    }
  }
  kit.material='stoneOld';
  f.block(-w-.2,w+.2,15.04,15.41,0,.25);
  f.block(-w-.36,w+.36,15.41,15.78,0,.47);
  // It turns the corner and ends behind the tower.
  for (const s of [-1,1]) facade(kit,s*w,0,s,0).block(Math.min(0,s*3.6),Math.max(0,s*3.6),15.41,15.78,0,.36);
  gable(f,detail,state);
  if (state!=='now') {
    oldNave(kit,w,d,foot,detail);
    for (const b of [[w-3.6,-3.6,w,0],[-w,-3.6,3.6-w,0]] as Box[]) {
      belfry(kit,b,15.78,19.93,detail,{w:1.33,wall:'stoneOld',trim:'stone'});
      kit.material='stoneDark';
      pyramid(kit,b,19.93,21.65,.17,detail);
    }
    return;
  }

  for (const s of [-1,1]) {
    const side=facade(kit,s*w,0,s,0);
    const axes=[7.3,13.2,19.1];
    kit.material='white';
    if (s>0) {
      pierced(side,3.6,d,foot,15.5,[axes.map(u=>hole(u,2.12,4.52,6,0)),
        axes.map(u=>hole(u,2.12,8.34,12.86,0))],detail,{trim:'stone',depth:.54,back:'stoneDark',w:.19});
      if (detail<2) for (const u of axes) {
        kit.material='stone';
        side.block(u-1.42,u+1.42,12.94,13.14,0,.31);
        kit.material='iron';
        for (const a of [-.31,.31]) side.panel(u+a-.17,u+a+.17,5.02,5.61,-.48);
      }
    } else side.panel(-d,-3.6,foot,15.5,0);
    kit.material='stone';
    side.panel(s>0?0:-3.6,s>0?3.6:0,foot,15.78,0);
    if (detail<2) {
      for (const x of [.48,3.12,d-.5]) side.block(s*x-.39,s*x+.39,foot,15.21,0,.15);
      side.block(Math.min(0,s*d),Math.max(0,s*d),14.88,15.42,0,.25);
    }
    const b:Box=s>0?[w-3.6,-3.6,w,0]:[-w,-3.6,3.6-w,0];
    belfry(kit,b,15.78,19.93,detail,{w:1.33,wall:'stoneOld',trim:'stone'});
    kit.material='stoneDark';
    pyramid(kit,b,19.93,21.65,.17,detail);
  }
  kit.material='white';
  facade(kit,0,-d,0,-1).panel(-w,w,foot,15.5,0);
  // The longitudinal ridge is west of the centreline. A lower narrow
  // apron appears beside each main slope on both municipal orthophotos.
  for (const s of [-1,1]) {
    const x=s<0?-7.82:6.42, edge=s*w, high=s<0?17.26:17.06;
    const low=s<0?'l':'r';
    leanTo(kit,[Math.min(edge,x),-d,Math.max(edge,x),-3.6],low,15.5,16.39,detail,{over:.28});
    // The foot of the tower stands a little higher than the eaves behind it.
    kit.material='stoneOld';
    facade(kit,0,-3.6,0,-1).panel(Math.min(-edge,3.6*s-edge),Math.max(-edge,3.6*s-edge),15.2,15.78,0);
    const wall=facade(kit,x,0,s,0);
    kit.material='white';
    wall.panel(Math.min(.8*s,s*d),Math.max(.8*s,s*d),15.5,high,0);
    facade(kit,0,-d,0,-1).panel(Math.min(-x,.72),Math.max(-x,.72),15.5,high,0);
    leanTo(kit,[Math.min(x,-.72),-d,Math.max(x,-.72),-.8],low,high,21.7,detail,{over:.13});
  }
};
