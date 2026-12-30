// São João de Almedina after the museum works. Largo Doutor José Rodrigues,
// dossier 150. Heights relative to 90.30 m, z outward from the main portal.
import type { Builder, Detail } from '../build.ts';
import { facade, latin, turned, UP, v3, type Facade } from './medievalKit.ts';
import { belfry, flight, hole, leanTo, pierced, pyramid, under, type Box } from './medievalParts.ts';

function portal(f: Facade, detail: Detail) {
  const { kit }=f;
  kit.material='doorRed';
  f.panel(-1.32,1.32,1,5.55,detail ? .08 : -.29);
  if (detail===2) return;
  if (!detail) {
    kit.material='timberDark';
    for (const x of [-1.22,-.62,0,.62,1.22]) f.block(x-.05,x+.05,1,5.55,-.29,-.225);
    for (let i=0;i<5;i++) {
      const y=1+i*.9;
      f.block(-1.32,1.32,y,y+.09,-.29,-.22);
      kit.material='doorRed';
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

function gable(f: Facade, detail: Detail) {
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
  kit.material='stoneDark';
  f.block(-1.09,1.09,22.33,22.56,-.88,.18);
  latin(kit,0,-.56,22.56,3.04,detail);
}

export const saoJoaoAlmedina: Builder = (kit,it,ground,detail) => {
  const [width,d]=it.size, w=width/2, foot=under(ground,[-w,-d,w,0]);
  const f=facade(kit,0,0,0,1);
  const vents=(y:number)=>[-7.37,7.37].map(x=>hole(x,.29,y,y+.71,0));
  kit.material='stone';
  pierced(f,-w,w,foot,15.78,[
    [hole(-4,1.13,2.4,5.48,0),hole(0,2.64,1,5.55,0),hole(4,1.13,2.4,5.48,0)],
    vents(8.9),vents(11.15)
  ],detail,{trim:'stoneOld',depth:.54,w:.15});
  portal(f,detail);
  flight(f,0,5.95,1,ground,detail,{landing:.91,side:.04,run:.32,rise:.165,m:'stone'});
  if (detail<2) {
    kit.material='stoneOld';
    for (const x of [-w+.63,-6.12,6.12,w-.63]) {
      f.block(x-.45,x+.45,foot,15.25,0,.14);
      f.block(x-.56,x+.56,foot,1.97,0,.26);
    }
    if (!detail) for (const x of [-4,4]) {
      kit.material='iron';
      for (const u of [-.34,0,.34]) f.block(x+u-.026,x+u+.026,2.4,5.48,-.38,-.32);
      for (let y=2.7;y<5.48;y+=.34) f.block(x-.565,x+.565,y-.026,y+.026,-.38,-.32);
    }
  }
  kit.material='stoneOld';
  f.block(-w-.2,w+.2,15.04,15.41,0,.25);
  f.block(-w-.36,w+.36,15.41,15.78,0,.47);
  gable(f,detail);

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
    const wall=facade(kit,x,0,s,0);
    kit.material='white';
    wall.panel(Math.min(.8*s,s*d),Math.max(.8*s,s*d),15.5,high,0);
    facade(kit,0,-d,0,-1).panel(Math.min(-x,.72),Math.max(-x,.72),15.5,high,0);
    leanTo(kit,[Math.min(x,-.72),-d,Math.max(x,-.72),-.8],low,high,21.7,detail,{over:.13});
  }
};
