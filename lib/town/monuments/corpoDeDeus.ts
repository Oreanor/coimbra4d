import type { Builder } from '../build.ts';
import { facade, UP, v3 } from './medievalKit.ts';
import { corbels, hole, hood, orders, pierced, string, tiled, under, wing } from './medievalParts.ts';

// Carvalho (1918), pp. 17–20. Only the corbelled chancel is plausibly
// medieval in the later view. Its proportions follow the surviving chapel.
// A plain nave and a single recessed portal stand in for the lost fabric.
export const corpoDeDeus: Builder = (kit,it,ground,detail) => {
  const [w,d,h] = it.size, a = w/2, c = a*.74, joint = -d*.62;
  const eaves = h*.69, low = eaves*.74, base = under(ground,[-a,-d,a,0]);
  const wall = 'white', stone = 'stoneOld', tile = 'tileOld';
  const face = facade(kit,0,0,0,1), door = hole(0,2.18,.06,3.21,1.26);
  // Expose the stone undercroft on the steep side, without additional
  // lancets or a fictitious storey opening into the valley.
  for (const [half, back, front] of [[a,joint,0],[c,-d,joint]]) {
    kit.material = 'wallRough';
    kit.box(0,(front+back)/2,base,.01,half,(front-back)/2);
  }
  kit.material = wall;
  if (!detail) face.wall(-a,a,.01,eaves,[door],12);
  else face.panel(-a,a,.01,eaves,0);
  orders(face,door,1,.22,.15,detail,{shaft:null,back:'door',ring:stone});
  hood(face,door,.19,.09,detail,stone,true);
  if (!detail) {
    kit.material='stone';
    face.block(-1.32,1.32,-.15,.06,0,.32);
    kit.material='timber';
    face.block(-.018,.018,.07,2.97,-.44,-.414);
    kit.material='iron';
    for (const s of [-1,1]) for (const y of [.51,1.82])
      face.block(s*.57-.34,s*.57+.34,y,y+.07,-.41,-.38);
  }
  for(const s of [-1,1]) {
    const f = facade(kit,s*a,joint/2,s,0);
    kit.material=wall;
    pierced(f,joint/2,-joint/2,.01,eaves,s<0 ? [[hole(.5,.46,3.02,4.35,.34)]] : [],detail,{trim:stone,w:.13});
    string(f,joint/2,-joint/2,eaves-.22,detail,{h:.2});
    const g = facade(kit,s*c,(joint-d)/2,s,0);
    corbels(g,-(d+joint)/2,(d+joint)/2,low-.18,detail,{step:.72,h:.36,d:.31,shelf:.18});
    if (detail<2) for(const [x,z,height] of [[s*a,0,eaves],[s*c,-d,low]]) {
      const n = detail ? 1 : Math.round(height/.39);
      for(let j=0;j<n;j++) {
        const w = j%2 ? .3 : .5;
        kit.material = j%4===2 ? 'stone' : stone;
        kit.box(x-s*w/2,z+(z ? 1 : -1)*(.38-w/4),height*j/n+.008,height*(j+1)/n,w/2+.035,.41-w/4);
      }
    }
  }
  kit.material = wall;
  facade(kit,0,joint,0,-1).panel(-a,a,.01,eaves,0);
  tiled(kit,[-a,joint,a,0],eaves,h,'z',detail,{wall,tile,over:.34});
  wing(kit,[-c,-d,c,joint],low,low+h*.185,ground,detail,
    {wall,tile,long:'z',ends:['hip','open'],faces:'rbl',foot:.01,over:.36});
};

// Speculative approach at the chapel sill. The right edge meets the slope.
// No enclosing curb across the doorway, or eight steps copied from the C18.
export const corpoApron: Builder = (kit,it,ground,detail) => {
  const [w,d] = it.size, half=w/2, L=-half, R=half;
  const n = detail===0 ? 14 : 4;
  for(let i=0;i<n;i++) {
    const a=L+i*w/n, b=L+(i+1)*w/n;
    kit.material = 'paving';
    kit.quad(v3(a,.02,-d),v3(b,.02,-d),v3(b,.02,0),v3(a,.02,0),UP);
    kit.material='wallRough';
    const bottom=Math.min(ground(a,0),ground(a,-d),ground(b,0),ground(b,-d),0)-.7;
    // The foundation meets the front of the nave along z = -d.
    const front = facade(kit,0,0,0,1);
    front.panel(a,b,bottom,.02,0);
    if (!i || i===n-1) facade(kit,!i ? L : R,-d/2,!i ? -1 : 1,0).panel(-d/2,d/2,bottom,.02,0);
    facade(kit,0,-d,0,-1).panel(-b,-a,bottom,.02,0);
  }
  for(const [f,left,right] of [
    [facade(kit,L,-d/2,-1,0),-d/2,d/2],
    [facade(kit,0,0,0,1),L,R-3.1],
  ] as const) {
    kit.material='wallRough';
    f.block(left,right,0,.73,-.37,0);
    kit.material='stoneOld';
    kit.quad(f.at(left,.01,-.37),f.at(right,.01,-.37),f.at(right,.73,-.37),f.at(left,.73,-.37),f.out.clone().negate());
    f.block(left-.03,right+.03,.73,.86,-.4,.035);
  }
};
