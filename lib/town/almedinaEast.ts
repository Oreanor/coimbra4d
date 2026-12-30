import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, type Facade, type Plan } from '../../src/world3d/landmarks/parts.ts';
import { pierced, reveal } from './archOpenings.ts';
import type { P } from './city.ts';

// Almeida 2017, fig. 2 (Artescan) and fig. 8. The central pair and
// octagonal lights survive on both elevations. The two lower windows
// face Arco Pequeno. Normalised to the extant gate model.
export function almedinaWindows(kit:MeshKit,front:Facade,back:Facade,top:number,detail:number) {
  for (const f of [front,back]) {
    const c=f===front ? .4 : -.4;
    kit.material='plaster';
    f.panel(c-4.98,c+4.98,top-3.05,top-.35,.025);
    if (detail===2) continue;
    for (const side of [-1,1]) {
      const u=c+side*2.99;
      for (const [radius,depth,colour] of [[.62,.06,'stoneAnca'],[.47,.085,'glass']] as const) {
        kit.material=colour;
        kit.fan(Array.from({length:8},(_,i)=>{
          const angle=(i+.5)*Math.PI/4;
          return f.at(u+radius*Math.cos(angle),top-1.42+radius*Math.sin(angle),depth);
        }),f.out);
      }
      if (f===front) {
        kit.material='stoneAnca';
        f.block(u-.51,u+.51,top-4.81,top-3.28,0,.085);
        kit.material='glass';
        f.panel(u-.39,u+.39,top-4.69,top-3.39,.09);
        kit.material='white';
        f.block(u-.03,u+.03,top-4.69,top-3.39,.08,.115);
      }
    }
    kit.material='stoneAnca';
    f.block(c-1.63,c+1.63,top-2.95,top-.38,.025,.085);
    kit.material='glass';
    f.panel(c-1.48,c+1.48,top-2.79,top-.51,.095);
    kit.material='stone';
    f.block(c-.086,c+.086,top-2.82,top-.5,.085,.16);
    f.block(c-1.66,c+1.66,top-2.97,top-2.8,.075,.22);
    kit.material='iron';
    for (const dy of [1.79,2.67]) f.block(c-1.49,c+1.49,top-dy-.04,top-dy+.025,.125,.18);
    if (!detail) for(let j=-9;j<=9;j++) {
      const u=c+.158*j;
      f.block(u-.014,u+.014,top-2.81,top-1.79,.138,.169);
    }
  }
}

// ID 7303 against the east flank of the gate. The four measured
// corners and DGT roof are in map coordinates. Bridge only the narrow
// discrepancy with the simplified tower footprint, away from the vault.
export function almedinaEast(kit:MeshKit,back:Facade,detail:number) {
  const point=(d:number):P=>{const p=back.at(4.55,0,d);return [p.x,p.z];};
  const ring:P[]=[[-250.2,31.3],[-245.7,29.9],[-247.9,23.5],[-252.5,25.3],point(-4.68),point(.04)];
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

// The back landing spans the existing round passage. Keep the same
// intrados and spring line through its extension. Riser count estimated.
export function almedinaLanding(kit:MeshKit,f:Facade,arch:Plan,detail:number) {
  const y=Math.max(...arch.map(p=>p[1]))+.58,d=2.27;
  kit.material='white';
  pierced(f,.54,4.24,y,y,arch,d);
  reveal(f,arch,d,0);
  for (const [u,sign] of [[.54,-1],[4.24,1]]) {
    kit.quad(f.at(u,31,0),f.at(u,31,d),f.at(u,y,d),f.at(u,y,0),
      v3(sign*f.out.z,0,-sign*f.out.x));
  }
  kit.material='stone';
  f.block(.53,4.26,y-.1,y+.01,0,d+.035);
  const steps=19,to=35.67;
  for (let i=0;i<steps;i++) {
    const a=4.24+i*.31,b=a+.31,level=y-(y-to)*(i+1)/steps;
    kit.material='stone';
    f.block(a,b,32,level,1.52,3.54);
    kit.material='white';
    f.block(a,b,31.9,level+.78,3.5,3.75);
    kit.material='stoneAnca';
    f.block(a,b,level+.77,level+.85,3.47,3.78);
  }
  kit.material='stone';
  f.block(3.82,4.24,31.9,y,d-.015,3.54);
  if(detail===2) return;
  const door={u:1.88,half:.52,y0:y,spring:y+1.54,rise:.52};
  kit.material='stoneAnca';
  f.surround(door,.13,.09,14);
  kit.material='wine';
  f.fill(door,.025,14);
  kit.material='iron';
  for(const height of [.09,.99]) f.block(.56,4.18,y+height,y+height+.05,d-.13,d-.06);
  for(let i=0;i<=24;i++) {
    const u=.58+i*.149;
    f.block(u-.018,u+.018,y,y+1,d-.12,d-.08);
  }
  for(const u of [-3.34,3.48]) f.fill({u,half:.105,y0:y+4.37,spring:y+5.14,rise:.105},.04,8);
}
