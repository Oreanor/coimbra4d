import { complexPoint, within, VOLUMES } from './medievalVolumes.ts';
import { SE_SILL } from './seVelhaWalk.ts';
import { hasChoir } from './seStairs.ts';
import { drawStairs } from './seStairsMesh.ts';
import { facade, turned } from './medievalKit.ts';
import { access, sacristyApron, sacristyFoot, sacristyToe, sacristySill, naveSupports, treads } from './altaAccess.ts';
import type { Builder } from '../build.ts';
import { v3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { pierce } from './cruzPassages.ts';
import { altaWalk } from './altaWalk.ts';
import { LINK } from './jeronimoPlan.ts';

/** Open only modelled front doors and their corresponding inner lining.
 * The short connection between the two is an inferred circulation space. */
export function withCourtDoors(draw: Builder): Builder {
  return (kit, m, ground, detail, year) => {
    if(m.id==='se-velha' && hasChoir(year)){
      if(detail===2){
        // The church walls stay whole. Only the stair enclosure shows outside.
        withCourtDoorsInner(draw)(kit,m,ground,detail,year);
        drawStairs(kit,m.id,year,detail);
        return;
      }
      const restore=pierce(kit,year,0,0,0,[[7.94,-7.2,11.23,-5.38,10.48],...(year<1775?[[7.95,-18.48,11.45,-16.72,12.1] as const]:[])],6.78);
      try { withCourtDoorsInner(draw)(kit,m,ground,detail,year); } finally {restore?.();}
      drawStairs(kit,m.id,year,detail);
      return;
    }
    withCourtDoorsInner(draw)(kit,m,ground,detail,year);
  };
}
function withCourtDoorsInner(draw: Builder): Builder {
  return (kit,m,ground,detail,year)=>{
    const plan = altaWalk(m, year);
    // Distant models keep their exterior envelope. Interior triangulation
    // is only needed in the two closer levels.
    const routes=detail===2||m.look?.state==='upper'||m.look?.state==='press'?[]:access(m.id,year);
    if (!plan?.entrances.length && !routes.length) return draw(kit, m, ground, detail, year);
    const entries = plan?.entrances ?? [];
    // In the west door of the old cathedral the imposts and the arch stand out into the way. They stay whole: before the leaves
    // only what is under them is cut.
    const sill = detail ? -1.94 : -2.34, isPorch = (box: readonly number[]) => m.id === 'se-velha' && box[0] === -1.23;
    const restore = pierce(kit, year, 0, 0, 0, [...entries,...routes].flatMap(({box,ceiling}): (readonly [number,number,number,number,number])[] =>
      isPorch(box) ? [[box[0],box[1],box[2],sill,ceiling],[box[0],sill,box[2],box[3],3.74]] : [[box[0],box[1],box[2],box[3],ceiling]]));
    try { draw(kit, m, ground, detail, year); } finally { restore?.(); }
    const up = v3(0,1,0), down = v3(0,-1,0);
    if(m.id==='se-nova-sacristy'){
      const [l,t,r,b]=sacristyApron, top=sacristySill(year)-.16;
      kit.material='stone';
      const f=facade(kit,0,0,0,1);
      f.block(l,r,top-.55,top,t,b);
      const [a,c,d,e]=sacristyFoot;
      f.block(a,d,top-.85,top-.16,c,e);
      const [x,z,u,v]=sacristyToe;
      f.block(x,u,top-1,top-.32,z,v);
    }
    // Close the exposed sides, except at junctions with other runs.
    for(const room of routes){
      const {axis,box:[l,t,r,end],ceiling,level}=room;
      // The access envelope extends into the yard. Its lining ends at the facade.
      // At the old cathedral the open porch has jambs of its own: the lining begins behind the leaves.
      const porch = isPorch(room.box);
      const b = m.kind === 'canonsCloister' && axis === 'z' ? Math.min(0, end) : porch ? sill : end;
      // The collision route continues into the walk. Its last landing is
      // drawn with the cloister so its lining ends on the oblique wall.
      if(m.id==='se-velha' && room===routes.at(-1))continue;
      if(m.id==='se-velha-cloister' && axis==='cut'){
        const landing=access('se-velha',year).at(-1)!;
        const {box:[start,left,,right],level:floor,ceiling:top}=landing;
        // standing() draws the wall in the surveyed frame, but pierce()
        // cuts it in the rounded placement of the monument (3.4 cm apart).
        const {front,face}=VOLUMES.seVelhaCloister;
        const origin=complexPoint('seVelhaCloister',m,0,0,0);
        const angle=face*Math.PI/180;
        const wall=-14.7+(front[0]-origin.x)*Math.cos(angle)+(front[1]-origin.z)*Math.sin(angle);
        const a=complexPoint('seVelhaCloister',m,wall,0,t);
        const c=complexPoint('seVelhaCloister',m,wall,0,b);
        const slope=(c.x-a.x)/(c.z-a.z);
        const edge=(z:number,y:number)=>v3(a.x+(z-a.z)*slope,y,z);
        const joint=within('seVelhaCloister',kit,m,ground).kit;
        const low=floor+VOLUMES.seVelha.floor!-SE_SILL, high=top+VOLUMES.seVelha.floor!-SE_SILL;
        // The old cut stops just short of the last jamb.
        const endZ=Math.min(right,c.z);
        joint.material='stoneOld';
        for(const [z,sign] of [[left,1],[endZ,-1]]){
          const from=sign===1?left:right;
          joint.quad(v3(start,low,from),edge(z,low),edge(z,high),v3(start,high,from),v3(0,0,sign));
        }
        for(const [y,normal] of [[low,up],[high,down]] as const){
          joint.material=y===low?'paving':'stoneOld';
          joint.quad(v3(start,y,left),edge(left,y),edge(endZ,y),v3(start,y,right),normal);
        }
        // Restore only the margin of the rectangular cut around the opening.
        joint.material='plaster';
        const patch=(u:number,v:number,y:number)=>{
          const head=ceiling+(m.floor??VOLUMES.seVelhaCloister.floor)-SE_SILL;
          if(v>u)joint.quad(edge(u,y),edge(v,y),edge(v,head),edge(u,head),v3(1,0,0));
        };
        patch(a.z,left,low);
        patch(left,endZ,high);
        patch(endZ,c.z,low);
        kit.material='paving';
        kit.quad(v3(wall,level,t),v3(r,level,t),v3(r,level,b),v3(wall,level,b),up);
      }
      if(axis==='cut')continue;
      // Only remove the low breast wall between the existing shafts.
      // No tunnel walls or lintel across the open arcade.
      if(axis==='x' && (m.id==='se-velha-cloister'||m.id==='sao-joao-cloister')){
        const se=m.id==='se-velha-cloister';
        const [a,c,y]=se?[-10.4,-10.15,.45]:[6.1,6.46,.7];
        kit.material='stoneOld';
        for(const z of [t,b])kit.quad(v3(a,level,z),v3(c,level,z),v3(c,y,z),v3(a,y,z),v3(0,0,z===t?1:-1));
        kit.material='paving';
        kit.quad(v3(l,level,t),v3(r,level,t),v3(r,level,b),v3(l,level,b),up);
        continue;
      }
      const nave=m.id==='se-velha' && l===-8;
      kit.material=m.id==='se-velha'?'stoneOld':'plaster';
      kit.quad(v3(l,ceiling,t),v3(r,ceiling,t),v3(r,ceiling,b),v3(l,ceiling,b),down);
      // the cut ends of the impost and of the arch, seen from within
      if(porch)for(const s of [-1,1])for(const [x,y0,y1] of [[detail?1.2:1.05,3.8,4.06],[1.2,4.06,ceiling]])
        kit.quad(v3(s*x,y0,b),v3(s*1.25,y0,b),v3(s*1.25,y1,b),v3(s*x,y1,b),v3(0,0,-1));
      if(nave){
        const back=facade(kit,0,b,0,-1);
        back.wall(-8,8,level,ceiling,[{u:0,half:1.23,y0:level,spring:4.7,rise:0}],4);
        const side=facade(kit,8,0,-1,0);
        const z=year<1939?-17.6:-30.8;
        side.panel(z-1.3,z+1.3,6.35,ceiling,0);
        // Keep the walk through the church legible as a nave. The
        // section is schematic. The plan records centres, not heights.
        for(const sign of [-1,1]){
          const x=3.6*sign;
          for(const z of naveSupports){
            kit.material='stone';
            turned(kit,x,z,[[.83,.3],[.83,.54],[.68,.7],[.64,5.55],[.8,5.82],[.8,6.05]],detail?8:12);
          }
          kit.material='stoneOld';
          const bays=[-4.5,...naveSupports,-34.5];
          const holes=bays.slice(1).map((v,i)=>({u:sign*(v+bays[i])/2,half:(bays[i]-v)/2-.56,
            y0:6.05,spring:6.05,rise:(bays[i]-v)/2-.56})).sort((a,b)=>a.u-b.u);
          const f=facade(kit,x-sign*.55,0,-sign,0);
          f.wall(Math.min(sign*t,sign*b),Math.max(sign*t,sign*b),6.05,ceiling,holes,8,{depth:1.1,reveal:'stone'});
          facade(kit,x+sign*.55,0,sign,0).wall(Math.min(-sign*t,-sign*b),Math.max(-sign*t,-sign*b),6.05,ceiling,
            holes.map(o=>({...o,u:-o.u})).reverse(),8);
        }
        const curve=(a:number,z:number)=>v3(3.05*Math.cos(a),10.55+3.05*Math.sin(a),z);
        for(let i=0;i<20;i++){
          const a=Math.PI*i/20,c=a+Math.PI/20;
          kit.quad(curve(a,t),curve(c,t),curve(c,b),curve(a,b),v3(-Math.cos((a+c)/2),-Math.sin((a+c)/2),0));
        }
      }
      const along=axis==='x';
      const foot=Math.min(level,room.end??level);
      // A turn has a closed end beyond the branch.
      if(along && ((m.id==='jesus-college' && l===-23.2)||m.id==='pedreira'))
        for(const x of [l,r])kit.quad(v3(x,level,t),v3(x,level,b),v3(x,ceiling,b),v3(x,ceiling,t),v3(x===l?1:-1,0,0));
      if(!along && (nave||(m.id==='se-nova-sacristy'&&t===-20)||(m.id==='jesus-college'&&t===-23)))
        kit.quad(v3(l,level,t),v3(r,level,t),v3(r,ceiling,t),v3(l,ceiling,t),v3(0,0,1));
      if(!along)for(const next of routes){
        if(next.box[1]===b && next.box[0]===l && next.ceiling<ceiling)
          kit.quad(v3(l,next.ceiling,b),v3(r,next.ceiling,b),v3(r,ceiling,b),v3(l,ceiling,b),v3(0,0,-1));
      }
      for(const sign of [-1,1]){
        const side=along?(sign<0?b:t):(sign<0?r:l);
        let spans=along?[[l,r]]:[[t,b]];
        for(const other of routes){
          if(other===room)continue;
          const [a,c,d,e]=other.box;
          if(along?side<c||side>e:side<a||side>d)continue;
          const [lo,hi]=along?[a,d]:[c,e];
          spans=spans.flatMap(([p,q])=>[[p,Math.min(q,lo)],[Math.max(p,hi),q]].filter(([u,v])=>v>u));
        }
        const point=(v:number,y:number)=>along?v3(v,y,side):v3(side,y,v);
        for(const [p,q] of spans)kit.quad(point(p,foot-.32),point(q,foot-.32),point(q,ceiling),point(p,ceiling),along?v3(0,0,sign):v3(sign,0,0));
      }
      let prev=level;
      for(const {box:[a,c,d,e],level:h} of treads(room)){
        kit.material='paving';
        kit.quad(v3(a,h,c),v3(d,h,c),v3(d,h,e),v3(a,h,e),up);
        if(h!==prev){
          kit.material='stone';
          if(along)kit.quad(v3(a,prev,c),v3(a,prev,e),v3(a,h,e),v3(a,h,c),v3(-1,0,0));
          else kit.quad(v3(a,prev,c),v3(d,prev,c),v3(d,h,c),v3(a,h,c),v3(0,0,Math.sign(prev-h)));
        }
        prev=h;
      }
    }
    for (const {box:[l,t,r,b],ceiling,level,inside=level} of entries) {
      kit.material = 'paving';
      kit.quad(v3(l,inside,t),v3(r,inside,t),v3(r,level,b),v3(l,level,b),up);
      kit.material = 'plaster';
      kit.quad(v3(l,ceiling,t),v3(r,ceiling,t),v3(r,ceiling,b),v3(l,ceiling,b),down);
      for (const x of [l,r]) {
        const facing = x === l ? 1 : -1;
        const wall = (a: number, z: number) => kit.quad(v3(x,level-.42,a), v3(x,level-.42,z),
          v3(x,ceiling,z), v3(x,ceiling,a), v3(facing,0,0));
        if (m.kind === 'jeronimoHouse' && facing < 0) wall(LINK[3], b);
        else wall(t, b);
      }
      if (m.kind === 'jeronimoHouse')
        kit.quad(v3(l,level-.2,t),v3(r,level-.2,t),v3(r,ceiling,t),v3(l,ceiling,t),v3(0,0,1));
      if (m.kind === 'bishopsPalace' && entries[2].box[0] === l && t === -9.6) {
        const [left,,right] = entries[1].box;
        const outerRight = entries[0].box[2];
        // The ceilings run on under the two gates, a hand past the walls: from above their backs would show there.
        for (const [a,c,p,q] of [[l,outerRight,-4.21,entries[0].box[3]],[left,right,entries[1].box[1],-10.49]])
          kit.quad(v3(a,ceiling+.01,p),v3(c,ceiling+.01,p),v3(c,ceiling+.01,q),v3(a,ceiling+.01,q),up);
        kit.quad(v3(l,level,t),v3(left,level,t),v3(left,ceiling,t),v3(l,ceiling,t),v3(0,0,1));
        kit.quad(v3(outerRight,level,b),v3(right,level,b),v3(right,ceiling,b),v3(outerRight,ceiling,b),v3(0,0,-1));
      }
    }
  };
}
