import { ShapeUtils, Vector2 } from 'three';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail } from './build.ts';
import type { House, P } from './city.ts';

// Rua Carlos Alberto Pinto de Abreu 78, two apartment blocks over garages.
// See dossier 53 for the measured setbacks and the inferred railing details.
export function abreuBlocks(kit:MeshKit,h:House,detail:Detail) {
  const towers=h.towers!, up=v3(0,1,0);
  function slab(r:P[],base:number,y:number,garage=false) {
    kit.material='concrete';
    for (const [a,b,c] of ShapeUtils.triangulateShape(r.map(p=>new Vector2(...p)),[]))
      kit.tri(...([a,b,c].map(i=>v3(r[i][0],y,r[i][1])) as [typeof up,typeof up,typeof up]),up);
    r.forEach(([x,z],i)=>{
      const [a,b]=r[(i+1)%r.length],l=Math.hypot(a-x,b-z), f=facade(kit,x,z,(z-b)/l,(a-x)/l);
      kit.material='limeDark';
      f.panel(0,l,base-.12,y,0);
      if(detail===2)return;
      kit.material='stone';
      f.block(0,l,y-.2,y+.13,-.12,.08);
      if(garage && i===0) {
        const n=Math.floor(l/3),w=l/n;
        for(let j=0;j<n;j++){
          kit.material='iron';
          f.panel(j*w+.15,(j+1)*w-.15,h.floor,y-2.95,.04);
          if(!detail) {
            kit.material='lead';
            for(let k=1;k<10;k++)f.panel(j*w+.15,(j+1)*w-.15,h.floor+k*.25,h.floor+k*.25+.03,.06);
          }
        }
      }
    });
  }
  slab(h.outline!,h.foot-1,h.podium!,true);
  slab(towers[0].ring,h.podium!,towers[0].top);
  slab(towers[1].ring,towers[0].top,towers[1].top);
  for (const [i,t] of towers.slice(2).entries()) {
    const [a,b,c]=t.ring,dx=(b[0]-a[0])/23.6,dz=(b[1]-a[1])/23.6;
    const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2;
    const p=(u:number,v:number):P=>[x+dx*u-dz*v,z+dz*u+dx*v];
    const rect=(u:number,v:number)=>[p(-u,v),p(u,v),p(u,-v),p(-u,-v)];
    const level=t.eaves!,base=towers[0].top;
    const main=rect(11.8,7.53), attic=rect(9.78,5.34);
    const eave=t.top-1.88;
    slab(main,base,level);
    const draw=(ring:P[],lo:number,hi:number,n:number,roof=false)=>{
      ring.forEach(([x,z],side)=>{
        const [u,v]=ring[(side+1)%4],w=Math.hypot(x-u,z-v),f=facade(kit,x,z,(z-v)/w,(u-x)/w);
        kit.material='limeOld';
        f.panel(0,w,lo,hi,.014);
        if(detail===2)return;
        // The two street elevations share the ten observed axes.
        const street=side===(i===0?0:2), count=side%2 ? 3 : 5, step=w/count;
        for(let j=0;j<n;j++){
          const y=lo+j*(hi-lo)/n, head=y+(hi-lo)/n-.48;
          for(let k=0;k<count;k++){
            const mid=(k+.5)*step,balcony=street && !roof && (j>=1 || k===(i===0?4:0));
            const width=balcony ? .94 : .65, sill=y+(balcony ? .14 : .88);
            kit.material='stone';
            f.panel(mid-width-.09,mid+width+.09,sill-.08,head+.08,.042);
            kit.material='glass';
            f.panel(mid-width,mid+width,sill,head,.065);
            kit.material='iron';
            if(!detail)f.panel(mid-.027,mid+.027,sill,head,.085);
            if(!balcony)continue;
            const l=mid-step*.46,r=mid+step*.46;
            kit.material='concrete';
            f.block(l,r,y-.12,y+.08,-.01,1.08);
            kit.material='iron';
            f.block(l,r,y+1.02,y+1.08,.98,1.05);
            for(const q of [l,r-.045])f.block(q,q+.045,y+1.02,y+1.08,0,1.05);
            for(let s=0;s<=4;s++) {
              const q=l+(r-l-.045)*s/4;
              f.block(q,q+.045,y+.08,y+1.03,.99,1.035);
            }
            kit.material='glass';
            f.panel(l,r,y+.15,y+1,.999);
          }
        }
      });
    };
    draw(main,base,level,t.levels);
    draw(attic,level,eave,1,true);
    const roof=(u:number,v:number,y:number)=>{const [x,z]=p(u,v);return v3(x,y,z)};
    const west=roof(-4.44,0,t.top),east=roof(4.44,0,t.top);
    const [q,r,s,w]=attic.map(([x,z])=>v3(x,eave,z));
    kit.material='tile';
    kit.quad(q,r,east,west,up);
    kit.tri(r,s,east,up);
    kit.quad(s,w,west,east,up);
    kit.tri(w,q,west,up);
    const light=(u:number,v:number,width:number,depth:number)=>{
      const point=(a:number,b:number)=>roof(a,b,t.top-1.88*Math.abs(b)/5.34+.055);
      const panel=(a:number,b:number)=>kit.quad(point(u-a,v+b),point(u+a,v+b),
        point(u+a,v-b),point(u-a,v-b),up);
      kit.material='stone';
      panel(width/2+.065,depth/2+.065);
      const pane=(a:number,b:number)=>point(a,b).add(v3(0,.026,0));
      kit.material='glassRoof';
      kit.quad(pane(u-width/2,v+depth/2),pane(u+width/2,v+depth/2),
        pane(u+width/2,v-depth/2),pane(u-width/2,v-depth/2),up);
    };
    light(i ? -.27 : 0,i ? 2.85 : -2.91,1.08,1.66);
    if(i) {
      light(-4.05,1.28,.45,.53);
      light(3.35,1.23,.43,.48);
    }
    const stacks=i===0 ? [[4.95,-3.86],[0,1.47],[-4.77,-4.06],[1.84,2.58],[.28,-4.82],[7.62,-.46],[-1.91,2.75],[-7.5,-.52]]
      : [[-1.67,-3],[-7.72,-.04],[7.76,.69],[1.87,-2.71],[.05,-1.42],[4.61,4.2],[-.28,4.89],[-4.94,3.76]];
    for (const [j,[u,v]] of stacks.entries()) {
      const [x,z]=p(u,v),f=facade(kit,x,z,-dz,dx), cap=i ? 74.6 : 74.44;
      const half=Math.abs(u)>7 || (i?j===4:j===1) ? .69 : .39;
      kit.material='limeOld';
      f.block(-half,half,eave,cap-.1,-.38,.38);
      kit.material='stone';
      f.block(-half-.055,half+.055,cap-.1,cap,-.43,.43);
      kit.material='dark';
      if(!detail) f.panel(-half+.1,half-.1,cap-.33,cap-.14,.39);
    }
  }
}
