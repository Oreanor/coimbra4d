import type { House, P } from './city.ts';
import type { Look, Hole } from './houses.ts';
import type { MeshKit, Detail } from './build.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Separate glazed shopfront, four-storey entrance and six-storey block.
// The two heights in front of the latter determine the first visible row.
export function navarroWing(look:Look,index:number,height:number):Look {
  const left=index===0,shop=index===1;
  const floors=left ? [height-9.6,3.2,3.2,3.2] : shop ? [height] :
    [4.13,3.08,3.08,3.09,2.805,height-16.185];
  return {...look,jetty:0,floors,holes(s,i,l):Hole[] {
    if (!s.first) return look.holes(s,i,l);
    if (left && i===0) {
      return ['plain','plain','shop','shop','door','door'].map((pane,k)=>({
        u:l*((k+.5)/6-.5),half:k<2?.65:1.26,y0:k<2?.85:.06,y1:3.01,pane:pane as Hole['pane'],
      }));
    }
    if (shop) return Array.from({length:5},(_,k)=>({
      u:l*((k+.5)/5-.5),half:l/10-.33,y0:.08,y1:3.58,pane:'shop',
    }));
    if (!left && (i===0 || (l<8 && i<4))) return [];
    if (!left && i===1) return Array.from({length:5},(_,k)=>({
      u:l*((k+.5)/5-.5),half:l/10-.33,y0:1.22,y1:2.17,pane:'plain',
    }));
    const pairs=left?3:l<8?1:5;
    return Array.from({length:pairs*2},(_,k)=>({
      u:l*((Math.floor(k/2)+.5)/pairs-.5)+(k%2?.83:-.83),
      half:.64,y0:.78,y1:floors[i]-.51,pane:'plain',
    }));
  }};
}

// Avenida Emídio Navarro. CMC 2021/24 locates these features on the
// measured roof planes. Joinery and the number of glazing bars are inferred.
export function navarroDetails(kit:MeshKit,h:House,ring:P[],detail:Detail) {
  const measured=h.front?.profile?.measured;
  if (!measured || h.lidar || h.courts || measured.outline.length!==ring.length ||
      !ring.every(([x,z],i)=>x===measured.outline[i][0] && z===measured.outline[i][1])) return;
  const [[x,z],[a,b]]=ring;
  const length=Math.hypot(a-x,b-z),ex=(a-x)/length,ez=(b-z)/length;
  const at=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  if (h.seed===802625518 || h.seed===128961552) {
    const large=h.seed===802625518;
    const [cx,cz]=large ? at(1.86,8.05) : at(8.65,6.31);
    const r=large?1.19:.64,top=large?40.35:38.44,peak=large?41.33:39.08;
    kit.material='lead';
    turned(kit,cx,cz,[[r,large?38.02:37.14],[r,top-.14],[r+.09,top]],8);
    kit.material='glass';
    turned(kit,cx,cz,[[r+.09,top],[.09,peak]],8);
    kit.material='ironWhite';
    turned(kit,cx,cz,[[.13,peak-.05],[0,peak+.04]],8);
    if (detail!==2) for (let k=0;k<8;k++) {
      const t=k*Math.PI/4,w=Math.sin(t),d=Math.cos(t);
      const p=(s:number,y:number,u:number)=>v3(cx+w*s+d*u,y,cz+d*s-w*u);
      kit.quad(p(r+.1,top+.025,-.03),p(r+.1,top+.025,.03),
        p(.09,peak+.022,.03),p(.09,peak+.022,-.03),v3(w,1,d));
    }
  }
  if (h.seed!==407454258) return;
  // Four half-round roofs, one on each face of the hip at 2215.
  const arch=(u:number,v:number,nx:number,nz:number,y:number,back:number,depth:number)=>{
    const [cx,cz]=at(u,v);
    const f=facade(kit,cx,cz,nx,nz);
    const radius=.68,segments=detail===2?6:14,base=31.96;
    const arc=(i:number,d:number)=>{
      const angle=Math.PI*i/segments;
      return f.at(radius*Math.cos(angle),y+(back-y)*d/depth+radius*Math.sin(angle),-d);
    };
    kit.material='tile';
    for(let i=0;i<segments;i++) {
      kit.quad(arc(i,0),arc(i+1,0),arc(i+1,depth),arc(i,depth),v3(0,1,0));
      kit.tri(f.at(0,y,0),arc(i,0),arc(i+1,0),f.out);
      kit.tri(f.at(0,back,-depth),arc(i,depth),arc(i+1,depth),f.out.clone().negate());
    }
    kit.material='stone';
    f.panel(-radius,radius,base,y,0);
    kit.quad(f.at(-radius,base,-depth),f.at(radius,base,-depth),
      f.at(radius,back,-depth),f.at(-radius,back,-depth),f.out.clone().negate());
    for (const sign of [-1,1]) {
      const k=sign*radius;
      kit.quad(f.at(k,base,0),f.at(k,y,0),f.at(k,back,-depth),f.at(k,base,-depth),v3(nz*sign,0,-nx*sign));
    }
    kit.material='glass';
    f.panel(-.46,.46,y-.72,y-.03,.025);
    if(!detail) {
      kit.material='ironWhite';
      f.panel(-.025,.025,y-.72,y-.03,.04);
    }
  };
  arch(5.43,.41,-ez,ex,33.84,34.87,3.54);
  arch(.4,7.61,-ex,-ez,34.01,34.71,3.18);
  arch(10.21,6.86,ex,ez,34.04,34.81,3.26);
  arch(5.2,13.07,ez,-ex,33.72,34.71,3.31);
}
