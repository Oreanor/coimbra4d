import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { pierced, reveal } from './archOpenings.ts';
import type { P } from './city.ts';

// ID 7303 against the east flank of the gate. The four measured
// corners and DGT roof are in map coordinates.
export function almedinaEast(kit:MeshKit,detail:number) {
  const ring:P[]=[[-250.2,31.3],[-245.7,29.9],[-247.9,23.5],[-252.5,25.3]];
  const height=([x,z]:P)=>48.5204-.2545*(x+250.2)+.1018*(z-31.3);
  const roof=ring.map(p=>v3(p[0],height(p),p[1]));
  for (const [i,[x,z]] of ring.entries()) {
    const j=(i+1)%ring.length,[x1,z1]=ring[j],l=Math.hypot(x1-x,z1-z);
    const f=facade(kit,(x+x1)/2,(z+z1)/2,(z-z1)/l,(x1-x)/l);
    kit.material='white';
    kit.quad(v3(x,30,z),v3(x1,30,z1),roof[j],roof[i],f.out);
    if (i===0) {
      kit.material='stoneAnca';
      f.block(-l/2,l/2,46.94,47.13,0,.16);
      f.block(-l/2,l/2,46.79,46.94,0,.08);
      if (detail===2) continue;
      for(const y of [41.05,44.22]) {
        kit.material='stone';
        f.block(-.87,.34,y-.1,y+1.96,0,.055);
        kit.material='glass';
        f.panel(-.75,.22,y+.04,y+1.81,.062);
        kit.material='stoneAnca';
        f.block(-.99,.47,y+1.78,y+2.01,.04,.16);
        f.block(-.95,.43,y-.14,y+.02,.04,.145);
        kit.material='green';
        f.block(-.3,-.24,y+.02,y+1.78,.055,.086);
        f.block(-.75,.22,y+1.22,y+1.29,.055,.086);
      }
    }
  }
  kit.material='tile';
  for(let i=1;i<roof.length-1;i++) kit.tri(roof[0],roof[i],roof[i+1],v3(.2545,1,-.1018));
}

// The stairs to the hall and the white wall under them, with the arch of the way: the city's elevation of 2011, the plan and the
// south side of 1943-50 (gaps1-129, 130) and the photographs of 2012 (cmc-2012-torre-almedina-recuperacao-fachadas, pp. 5, 39).
// The number of steps is a reckoning.
export function almedinaLanding(kit:MeshKit,f:Facade,arch:Plan,detail:number,rail:boolean,ring:(f:Facade)=>void) {
  // Along the back, eastwards: the landing, the flight, a level end by the house 7303.
  const deep=1.7, sill=43, up=.64, from=-2.8, start=.97, level=8.1, end=9.7, low=39.15;
  const top=(u:number)=>u<start?sill+up:u>level?low:sill+up-(sill+up-low)*(u-start)/(level-start);
  const hole=[1.1,4.9];
  kit.material='white';
  const face=(a:number,b:number)=>kit.quad(f.at(a,31,deep),f.at(b,31,deep),f.at(b,top(b),deep),f.at(a,top(a),deep),f.out);
  face(from,start); face(start,hole[0]); face(hole[1],level); face(level,end);
  pierced(f,hole[0],hole[1],top(hole[0]),top(hole[1]),arch,deep);
  reveal(f,arch,deep,0);
  for (const [u,sign] of [[from,-1],[end,1]]) kit.quad(f.at(u,31,0),f.at(u,31,deep),f.at(u,top(u),deep),f.at(u,top(u),0),v3(sign*f.out.z,0,-sign*f.out.x));
  // the parapet's inner side and its coping
  const cope=(a:number,b:number)=>{
    kit.material='white'; kit.quad(f.at(a,top(a)-1.2,deep-.25),f.at(b,top(b)-1.2,deep-.25),f.at(b,top(b),deep-.25),f.at(a,top(a),deep-.25),f.out.clone().negate());
    kit.material='stoneAnca';
    const [p,q]=[deep-.29,deep+.05], h=.08, rise=v3(0,1,0);
    kit.quad(f.at(a,top(a)+h,p),f.at(b,top(b)+h,p),f.at(b,top(b)+h,q),f.at(a,top(a)+h,q),rise);
    kit.quad(f.at(a,top(a)-.03,q),f.at(b,top(b)-.03,q),f.at(b,top(b)+h,q),f.at(a,top(a)+h,q),f.out);
    kit.quad(f.at(a,top(a),p),f.at(b,top(b),p),f.at(b,top(b)+h,p),f.at(a,top(a)+h,p),f.out.clone().negate());
  };
  cope(from,start); cope(start,level); cope(level,end);
  kit.material='stone';
  f.block(from,start,sill-.2,sill,0,deep-.25);
  const steps=30,foot=37.3,run=(end-start)/steps;
  for (let i=0;i<steps;i++) {
    const a=start+i*run,y=sill-(sill-foot)*(i+1)/(steps+1);
    f.block(a,a+run,y-.45,y,0,deep-.25);
  }
  if(detail===2) return;
  // the stone ring of the arch and the short strip of tiles over it
  ring({...f,at:(u,y,d)=>f.at(u,y,d+deep)});
  kit.material='tile';
  const y=Math.max(...arch.map(p=>p[1]))+1.75, slope=v3(f.out.x*.35,1,f.out.z*.35);
  kit.quad(f.at(1.74,y,deep+.5),f.at(4.6,y,deep+.5),f.at(4.6,y+.22,deep),f.at(1.74,y+.22,deep),slope);
  kit.quad(f.at(1.74,y-.07,deep+.5),f.at(4.6,y-.07,deep+.5),f.at(4.6,y,deep+.5),f.at(1.74,y,deep+.5),f.out);
  kit.quad(f.at(1.74,y-.07,deep+.5),f.at(4.6,y-.07,deep+.5),f.at(4.6,y-.07,deep),f.at(1.74,y-.07,deep),v3(0,-1,0));
  const door={u:-.44,half:.72,y0:sill,spring:sill+1.75,rise:.72};
  kit.material='stoneAnca';
  f.surround(door,.36,.06,14);
  kit.material='wine';
  f.fill(door,.025,14);
  // the iron rail stands on the parapet along the landing and the first steps
  if(rail) {
  kit.material='iron';
  const bar=(u:number,d:number)=>f.block(u-.014,u+.014,top(u)+.08,top(u)+.98,d-.014,d+.014);
  for(let u=from+.06;u<2.7;u+=detail?.42:.14) bar(u,deep-.12);
  for(const [a,b] of [[from,start],[start,2.7]]) for(const h of [.14,.95])
    kit.quad(f.at(a,top(a)+h,deep-.1),f.at(b,top(b)+h,deep-.1),f.at(b,top(b)+h+.045,deep-.1),f.at(a,top(a)+h+.045,deep-.1),f.out);
  }
  // the one loophole, near the east corner: the city's elevation of 2011
  f.fill({u:4.25,half:.12,y0:46.2,spring:46.75,rise:.12},.04,8);
}
