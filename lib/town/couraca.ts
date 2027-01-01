import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { nurseryLevel, nurserySection, nurseryX, stair13, yard13 } from './couracaLevels.ts';
import { Vector3 } from 'three';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { wallProfile } from './roofPlanes.ts';

// The adjacent translucent covers at the garden edge (CMC 2021/24).
// The west range has six short vaults perpendicular to the east range.
function gardenCover(h:House,look:Look):Look {
  const ring=h.outline!,roof=h.lidar!.compound!;
  const west=h.seed===292349054;
  const bays=west ? 2 : 10;
  const slope=(ring[1][1]-ring[0][1])/(ring[1][0]-ring[0][0]);
  const along=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  return {...look,land:west ? (x,z)=>(nurseryLevel(x,z)??h.floor)-h.floor : look.land,
    // Keep the existing single provisional entrance. The standard sloping
    // street rule would turn both flanking lights into doors on level land.
    holes:west ? (s,i,l)=>look.holes(s,i,l).map(o=>
      s.edge===0 && o.pane==='shop' && Math.abs(o.u)>1
        ? {...o,pane:'plain' as const,y0:.95} : o) : look.holes,
    roof:{...look.roof,tile:'glassRoof'},front:(f,levels,top,detail)=>{
    look.front?.(f,levels,top,detail);
    const saved=f.kit.material;
    if(west) {
      const point=(x:number,z:number)=>new Vector3(x,nurseryLevel(x,z)!,z);
      for(let j=1;j<nurserySection.length;j++){
        const z=nurserySection[j-1][0], next=nurserySection[j][0];
        for(let i=1;i<nurseryX.length;i++){
          const a=nurseryX[i-1], b=nurseryX[i];
          f.kit.material=i!==2 || z>=295.75 ? 'lawn' : z===289 ? 'pathSand' : 'bedEarth';
          f.kit.quad(point(a,z),point(a,next),point(b,next),point(b,z),new Vector3(0,1,0));
        }
      }
    }
    f.kit.material='ironWhite';
    for(let i=0;i<=bays;i++) {
      const t=west ? .01+.98*i/bays : .003+.994*i/bays;
      const a=along(ring[0],ring[west?3:1],t), b=along(ring[west?1:3],ring[2],t);
      const points=wallProfile(roof.slopes,ring[0],a,b,roof.groups);
      const at=(u:number,y:number,d:number)=>{
        const [x,z]=along(a,b,u);
        return west ? new Vector3(x,y+.028,z+d) : new Vector3(x+d,y+.028,z+slope*d);
      };
      for(let j=1;j<points.length;j++) {
        const [u,y]=points[j-1], [v,r]=points[j];
        f.kit.quad(at(u,y,-.035),at(u,y,.035),at(v,r,.035),at(v,r,-.035),new Vector3(0,1,0));
      }
    }
    f.kit.material=saved;
  }};
}

// The facade renderer reads the shifted elevation, but the doorstep
// builder samples the original street datum. Give both the same entries.
function streetFace(look:Look,front:Look,offset:number):Look {
  return {...look,second:s=>s.edge===0,opposite:()=>({look:front,offset}),
    holes:(s,i,l)=>s.edge===0 && i===0
      ? front.holes(s,i,l).map(w=>({...w,y0:w.y0+offset,y1:w.y1+offset}))
      : look.holes(s,i,l)};
}

/** A block on the edge of the roof. It is seen from behind too. */
function standing(f:ReturnType<typeof facade>,a:number,b:number,y0:number,y1:number,back:number,d:number) {
  f.block(a,b,y0,y1,back,d);
  if (back<-.1) f.kit.quad(f.at(b,y0,back),f.at(a,y0,back),f.at(a,y1,back),f.at(b,y1,back),f.out.clone().negate());
}

// Couraça 30, CMC inventory A/B/C and O Despertar (2021). The centre
// of the stepped parapet is slightly west of the polygon midpoint.
function institute(h:House,look:Look):Look {
  const centre=.34, axes=[-12.1,-9.4,-6.7,-4,centre,4.4,7,9.6,12.2];
  // Start the facade below the lowest threshold so the base panel cannot
  // cover either downhill entrance. Keep the two upper levels unchanged.
  const offset=-1.38;
  const front:Look={...look,floors:[4.14-offset,3.85,3.85],wide:.14,band:'stoneAnca',low:'wall',
    land:(x,z)=>(look.land?.(x,z) ?? 0)-offset,
    holes:(s,i)=>axes.map((u,j):Hole=>{
      const mid=j===4;
      if (!i && (mid || j===2 || j===8)) {
        const p=s.f.at(u,0,.5), y0=(look.land?.(p.x,p.z) ?? 0)+.04-offset;
        return {u,half:mid?1.03:.7,y0,y1:mid?2.54-offset:y0+2.42,pane:'door',frame:'stoneAnca',
          rise:mid?1.03:undefined,fanlight:mid,surveyedEntry:true,raisedEntry:true};
      }
      return {u,half:mid?1.01:.74,y0:i?.82:1.43-offset,y1:i?3.14:3.37-offset,pane:'casement',
        frame:'white',grid:[mid?6:4,i?8:6],sill:true};
    })};
  return {...streetFace(look,front,offset),roof:{...look.roof,compound:{...h.lidar!.compound!,finish:'gravel'}},
    raisedEaves:{0:99.66},
    front:(f,_,_top,detail)=>{
      const saved=f.kit.material;
      const strip=(mat:string,u:number,w:number,b:number,t:number,d:number,back=0)=>{
        f.kit.material=mat;
        standing(f,u-w/2,u+w/2,b,t,back,d);
      };
      strip('wall',centre,6.1,99.64,101.2,.16,-.49);
      strip('wall',centre,3.86,101.2,102.74,.19,-.49);
      for (const [w,y] of [[6.24,101.2],[4.04,102.74]]) strip('stoneAnca',centre,w,y-.08,y+.06,.31,-.54);
      for (const side of [-1,1]) {
        const u=centre+side*2.35;
        strip('stoneAnca',u,1.22,h.floor-.48,100.14,.24);
        strip('stone',u,1.51,99.86,100.16,.35);
        if (!detail) for (const dx of [-.38,0,.38]) strip('wall',u+dx,.09,h.floor,99.85,.29,.23);
      }
      for (const u of [-13.48,-10.75,-8.05,-5.35,5.7,8.3,10.9,13.47])
        strip('stoneAnca',u,.29,h.floor-1.23,99.91,.094);
      for (const u of [-8.41,8.74]) strip('stoneAnca',u,u<0?10.6:9.94,99.69,99.94,.18,-.21);
      // The blue ceramic field is recessed into a stepped stone surround.
      strip('stoneAnca',centre,2.52,99.17,101.98,.34,-.04);
      strip('azulejo',centre,2.06,99.42,101.12,.355,.33);
      for(let j=0;j<6;j++) strip('azulejo',centre,2.06-j*.16,101.12+j*.09,101.21+j*.09,.355,.33);
      if(!detail) {
        for(const y of [h.floor+4.14+.82,h.floor+7.99+.82]) for(const u of axes) {
          const w=u===centre?2.02:1.48;
          strip('white',u,w,y+1.68,y+1.76,.045,-.18);
          if(u===centre) for(const dx of [-w/6,w/6]) strip('white',u+dx,.067,y,y+2.32,.045,-.18);
        }
      }
      f.kit.material=saved;
    }};
}

// Couraça 13. KWPT-044298, DJI 0553 (27 Nov 2026). The porch and
// balcony have separate short hip roofs. Leave the heraldic panel blank.
const no13Axes=[-2.36,.28,2.38];
// The rear eave is lower. The street roof plane reaches 62.63–62.72 m.
const no13Floors=[2.78,2.96,2.96,2.95];
const no13Details:NonNullable<Look['front']>=(f,levels,top,detail)=>{
  const {kit,at}=f, save=kit.material;
  const block=(mat:string,x:number,half:number,b:number,t:number,d:number,from=0)=>{
    kit.material=mat;
    f.block(x-half,x+half,b,t,from,d);
  };
  const cap=(u:number,y:number,w:number,d:number,r:number)=>{
    block('timber',u,w,y-.08,y,d);
    kit.material='tile';
    const a=at(u-w,y,d),b=at(u+w,y,d),c=at(u+w,y,0),e=at(u-w,y,0);
    const p=at(u-w+d*.72,y+r,0),q=at(u+w-d*.72,y+r,0);
    const up=new Vector3(0,1,0);
    kit.quad(a,b,q,p,up);kit.tri(a,p,e,up);kit.tri(b,c,q,up);
  };
  const y=levels[2], x=no13Axes[1];
  block('stoneAnca',x,1.02,y-.16,y+.04,.93);
  for(const sign of [-1,1]) {
    block('stoneAnca',x+sign*.88,.072,y,y+2.17,.89,.73);
    block('stoneAnca',x+sign*.88,.067,y+.75,y+.83,.83);
    block('stoneAnca',x+sign*.88,.065,y+.04,y+.76,.43,.33);
  }
  for(const b of [.05,.43,.76]) block('stoneAnca',x,.91,y+b,y+b+.074,.91,.79);
  for(const dx of [-.6,-.33,.33,.6]) block('stoneAnca',x+dx,.041,y+.09,y+.77,.91,.8);
  block('stoneAnca',x,.31,y+.11,y+.79,.92,.78);
  cap(x,y+2.18,1.15,1.05,.34);
  cap(no13Axes[0],levels[0]+2.56,1.07,.75,.32);
  block('timberDark',0,3.55,top-.44,top-.13,.055);
  for(let i=0;i<10;i++) block('stone',-3.33+i*.74,.065,top-.45,top-.08,.21);
  block('stoneAnca',0,3.6,top-.53,top-.445,.085);
  if(!detail) for(let i=1;i<=3;i++) for(const u of no13Axes) {
    if(i===2 && u===x) continue;
    const base=levels[i]+.67, head=levels[i]+2;
    for (const sign of [-1,1]) {
      const centre=u+sign*.73;
      block('doorRed',centre,.156,base,head,.135,.06);
      for(let j=1;j<10;j++) block('timberDark',centre,.144,base+j*.127,base+j*.127+.022,.15,.13);
    }
    if(i!==1 || u!==x) cap(u,head+.185,.9,.28,.09);
  }
  kit.material=save;
};

// CMC inventory numbers are postal addresses. Only the street elevation
// is described. The opposite slope has independent storeys and neighbours.
function inventoryFront(h:House,look:Look):Look {
  const id=h.seed, west=id===yard13.seed, narrow=id===2108120202;
  const upper=id===1618333790, east=id===1381009401;
  const rose=id===1520249810, pedreira=id===629318101;
  const offset=west?-.93:narrow?-.5:upper?-1.03:east?-.1:rose?-.35:-.63;
  const floors=east?[3.48,2.69,2.65,2.59]:west?no13Floors.slice():look.floors.slice();
  floors[0]-=offset;
  // Street colours from the August 2025 views. The courts are not visible.
  const wall=rose?'rose':upper?'orange':west?'yellow':pedreira?'plaster':'white';
  const front:Look={...look,wall,low:west?'stoneAnca':wall,floors,wide:.115,band:'stoneAnca',
    land:(x,z)=>(look.land?.(x,z) ?? 0)-offset,
    holes:(s,i)=>{
      const door=(u:number,half=.5):Hole=>{
        const p=s.f.at(u,0,.5), y0=(look.land?.(p.x,p.z) ?? 0)-offset+.045;
        return {u,half,y0,y1:Math.min(y0+2.17,floors[0]-.21),pane:'door',frame:'stone',
          raisedEntry:true,surveyedEntry:true};
      };
      const light=(u:number,half=.5):Hole=>({u,half,y0:i?.72:1.04-offset,
        y1:Math.min(floors[i]-.36,i?2.36:2.27-offset),pane:'casement',frame:'white',sill:true});
      const rail=(u:number):Hole=>({...light(u),balcony:'iron',y0:.04,sill:false});
      if (rose) { // 22. The western entrance and barred vent are visible in photo 15.
        // The view down the steps (Commons 52544518095) also shows the east light.
        if (!i) return [{...light(-3.92,.59),grid:[4,3],y0:1.08-offset,y1:2.32-offset},
          {...door(-1.36,.63),glazed:true,pairedLights:true,frame:'white',colour:'dark'},
          {...light(1.34,.52),y0:1.75-offset,y1:2.32-offset,grille:'grid'},
          {...door(3.92,.54),glazed:true,pairedLights:true,frame:'white',colour:'dark'}];
        return [-3.92,-1.31,1.31,3.92].map((u):Hole=>({...light(u,.59),pane:'sash',
          grid:[4,6],y1:2.55,sill:false}));
      }
      if (pedreira) { // 81–83. Two window rows below one continuous top balcony.
        if (!i) return [light(-1.17),door(1.17)];
        if (i<3) return [light(-1.17),light(1.17)];
        return [{...rail(-1.17),rail:[-2.37,2.37]}, {...light(1.17),y0:.04,sill:false}];
      }
      if (west) { // 13
        if (!i) return [{...door(no13Axes[0],.57),colour:'timberDark',y1:2.27-offset},
          ...no13Axes.slice(1).map((u):Hole=>({...light(u),pane:'shutter',colour:'timber',frame:'doorRed'}))];
        return no13Axes.map((u,j):Hole=>({...light(u),frame:'doorRed',grid:[4,6],
          y0:i===2 && j===1?.06:.67,y1:2,sill:i!==2 || j!==1}));
      }
      if (narrow) { // 75–77
        if (!i) return [door(-.89,.5),door(.88,.49)];
        return [light(-.89,.43),light(.88,.43)];
      }
      if (upper) { // 105–109
        if (!i) return [{...door(-4.18),rise:.5,fanlight:true},
          {...light(-2.1),y0:.76-offset,y1:2.49-offset},door(0),
          {...light(2.1),grille:'grid',y0:2.38-offset,y1:2.76-offset},door(4.18,.44)];
        if (i===1) return [{...light(-3.43,.64),apron:'stone'}, {...rail(0),bracketed:true},
          {...rail(3.43),bracketed:true}];
        return [-3.43,0,3.43].map((u):Hole=>({
          ...(i===2 && u>0 ? rail(u) : light(u,.62)),rise:.18,y1:floors[i]-.62,
          y0:i===3?1.05:i===2 && u>0?.04:.72,pane:'casement'}));
      }
      if (east) { // 111–115
        // The street climbs eastwards: the last shutter keeps its sill clear of the pavement.
        const last=light(2.94,.39), lift=Math.max(0,door(2.94).y0+.3-last.y0);
        if (!i) return [light(-2.94,.39),...[door(-1.47),door(0),door(1.47)].map(w=>({...w,colour:'green'})),
          {...last,y0:last.y0+lift,y1:Math.min(last.y1+lift,floors[0]-.21),pane:'shutter',colour:'green'}];
        if (i===1) return [rail(-1.75),rail(1.75)].map(w=>({...w,grid:[4,6] as const}));
        return [-1.75,1.75].map((u):Hole=>({...light(u),pane:'sash',
          grid:[4,6],rise:i===3?.25:undefined,y1:floors[i]-(i===3?.59:.39)}));
      }
      // 18–20. Two entrances flanking a small barred light.
      if (!i) return [door(-3.46,.86),{...light(0,.37),grille:'grid',y0:1.65-offset},door(3.46)];
      return [-3.46,0,3.46].map((u):Hole=>({...light(u,.61),pane:'sash',grid:[4,6],y1:floors[i]-.53}));
    }};
  const street=streetFace(look,front,offset);
  return {...street,raisedEaves:west?{0:62.62}:look.raisedEaves,
    holes:rose ? (s,i,l)=>{
      const row=street.holes(s,i,l);
      // The exact access is unknown. Use the existing inferred east bay
      // directly over the deck instead of opening a new axis.
      if(s.edge!==2 || i!==1) return row;
      return row.map((w):Hole=>w.u>0 ? {...w,pane:'door',glazed:true,y0:.03,sill:false} : w);
    } : street.holes,
    front:(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      if (west) {
        let y=levels[0];
        const streetLevels=no13Floors.map(height=>{const base=y;y+=height;return base;});
        return no13Details(f,streetLevels,y,detail);
      }
      const saved=f.kit.material;
      if (rose) terrace22(f.kit,levels[1]);
      f.kit.material='stoneAnca';
      if (pedreira) {
        const slab=levels[3];
        for(const u of [-2.06,-.68,.68,2.06]) {
          f.block(u-.1,u+.1,slab-.33,slab-.08,0,.4);
          f.block(u-.13,u+.13,slab-.2,slab-.08,0,.5);
        }
      }
      if (narrow) {
        f.block(-1.91,1.91,h.floor+2.43,h.floor+2.55,0,.12);
        // Half-round hood over the right opening and the smaller window crowns.
        for(const [u,y,r,depth] of [[.88,h.floor+2.24,.69,.46],
          ...[1,2].flatMap(i=>[-.89,.88].map(u=>[u,levels[i]+2.48,.46,.14]))]) {
          for(let k=0;k<12;k++) {
            const point=(j:number,d:number)=>f.at(u+r*Math.cos(j*Math.PI/12),y+.32*Math.sin(j*Math.PI/12),d);
            f.kit.quad(point(k,0),point(k,depth),point(k+1,depth),point(k+1,0),
              new Vector3(0,1,0));
          }
        }
      }
      if (upper) {
        f.kit.material='glass';
        for(let k=0;k<14;k++) {
          const dx=k*.064-.448;
          const r=.26*Math.sqrt(1-((dx+.032)/.45)**2);
          f.block(-4.18+dx,-4.116+dx,h.floor+2.58-r,h.floor+2.58+r,0,.025);
        }
      }
      f.kit.material=saved;
    }};
}

// No. 22. In both orthophotos the east platform projects farther than
// the narrow west strip. The small patch at 84.95 is movable shade.
function terrace22(kit:MeshKit,level:number) {
  const l=Math.hypot(10.5,3.2);
  const f=facade(kit,4.7,297.6,3.2/l,10.5/l);
  kit.material='stoneAnca';
  f.block(5.85,9.85,82.83,83.04,-.01,3.33);
  if(level>83.14) f.block(8.27,9.65,83.04,(83.04+level)/2,0,.32);
  // The supports and plain guard are provisional. Keep the two lights
  // below the slab in the clear until a river-side view is available.
  kit.material='stone';
  for(const u of [6.04,9.66]) f.block(u-.1,u+.1,74.9,82.83,2.95,3.15);
  kit.material='iron';
  for(const u of [5.92,9.78]){
    f.block(u-.022,u+.022,83.96,84.01,0,3.28);
    for(let i=0;i<20;i++) f.block(u-.013,u+.013,83.04,83.96,i*.17,i*.17+.025);
  }
  f.block(5.90,9.80,83.96,84.01,3.235,3.28);
  for(let i=0;i<=23;i++){
    const u=5.92+3.86*i/23;
    f.block(u-.013,u+.013,83.04,83.96,3.245,3.27);
  }
  // Shallow slope of the adjacent cover, fitted independently of the deck.
  const a=f.at(2.28,82.93,0),b=f.at(5.85,82.93,0);
  const c=f.at(5.85,82.70,1.14),d=f.at(2.28,82.70,1.14);
  kit.material='lead';
  kit.quad(a,b,c,d,new Vector3(0,1,0));
  const lower=(p:Vector3)=>p.clone().addScaledVector(new Vector3(0,1,0),-.055);
  kit.quad(lower(a),lower(b),lower(c),lower(d),new Vector3(0,-1,0));
  kit.quad(a,d,lower(d),lower(a),new Vector3(-10.5,0,3.2));
  kit.quad(b,c,lower(c),lower(b),new Vector3(10.5,0,-3.2));
  f.block(2.28,5.85,82.63,82.70,1.10,1.14);
}

// No. 13, KWPT-044298. The rear court has its own level above the street.
function no13Court(h:House,style:Look):Look {
  const base=yard13.base, offset=base-h.floor;
  const back:Look={...style,wall:'yellow',low:'yellow',floors:[2.88,2.90],
    land:()=>0,
    holes:(_,i)=>i ? [
      {u:1.55,half:.46,y0:.78,y1:2.33,pane:'casement',frame:'white',grid:[4,5],sill:true}
    ] : [
      {u:-1.7,half:.24,y0:.32,y1:2.25,rise:.07,grille:'grid',pane:'casement',frame:'stone'},
      {u:.39,half:.47,y0:.03,y1:2.31,pane:'door',frame:'stoneAnca',surveyedEntry:true,raisedEntry:true,glazed:true},
      {u:1.83,half:.51,y0:1.12,y1:2.28,pane:'casement',frame:'white',grid:[4,3],sill:true}
    ]};
  return {...style,second:s=>s.edge===2||!!style.second?.(s),
    opposite:s=>s.edge===2?{look:back,offset}:style.opposite!(s)};
}

// Keep the pavement under the local terrain cut even in the far mesh and
// in snapshots that do not yet include the measured street roof.
export function drawCourt13(kit:MeshKit,detail:number,measured:boolean) {
  const {base,deck,gate,left,right,x,z,c,s,start,run,steps,landing}=yard13;
  const terrace=deck-base, threshold=gate-base, save=kit.material;
  const face=facade(kit,x,z,-s,c);
  const box=(mat:string,l:number,r:number,b:number,t:number,v:number,w:number)=>{
    kit.material=mat;
    face.block(l,r,base+b,base+t,v,w);
    kit.quad(face.at(l,base+b,v),face.at(r,base+b,v),face.at(r,base+t,v),face.at(l,base+t,v),new Vector3(-3.7,0,5));
  };
  const slab=(mat:string,v:number,w:number,b:number,t:number,l=left,r=right)=>{
    kit.material=mat;
    const corners=[[l(v),v],[r(v),v],[r(w),w],[l(w),w]];
    const low=corners.map(([u,d])=>face.at(u,base+b,d));
    const high=corners.map(([u,d])=>face.at(u,base+t,d));
    kit.quad(high[0],high[1],high[2],high[3],new Vector3(0,1,0));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      kit.quad(low[i],low[j],high[j],high[i],low[i].clone().sub(low[(i+3)%4]));
    }
  };
  slab('stoneAncaOld',0,1.88,-1.9,0);
  slab('rubbleSe',1.88,4.15,-1,terrace-.15,()=>-1.57);
  slab('stoneAnca',1.82,4.15,terrace-.15,terrace,()=>-1.57);
  for(let i=0;i<steps;i++){
    const d=start+i*run, rise=stair13(i+1)-base;
    slab('stoneSeStep',d,d+run,-.6,rise,v=>left(v)+.12,()=>-1.71);
    // Leave the opening to the terrace at the intermediate landing.
    const parapet=i<landing-2 || i>=landing+1 ? .57 : 0;
    box('azulejoWhite',-1.71,-1.57,0,rise+parapet,d,d+run);
  }
  const end=start+steps*run;
  slab('stoneAnca',end,6.45,1.85,threshold,left,()=>-1.57);
  box('azulejoWhite',-1.71,-1.57,1.85,threshold+.57,end,6.32);
  // Short apron outside the gate. Stop before the Travessa pavement.
  const a=face.at(left(6.45),gate,6.45), b=face.at(-1.57,gate,6.45);
  const a1=face.at(left(7.23),gate-.36*.78,7.23), b1=face.at(-1.57,gate-.36*.78,7.23);
  const below=(p:Vector3)=>new Vector3(p.x,gate-1,p.z);
  kit.material='stoneAnca';
  kit.quad(a,b,b1,a1,new Vector3(0,1,0));
  kit.quad(a,a1,below(a1),below(a),new Vector3(-c,0,s*-1));
  kit.quad(b,b1,below(b1),below(b),new Vector3(c,0,s));
  kit.quad(a1,b1,below(b1),below(a1),new Vector3(-s,0,c));
  for(const [a,b] of [[left,(v:number)=>left(v)+.12],[(v:number)=>right(v)-.12,right]]){
    slab('rubbleSe',0,4.15,-1,terrace,a,b);
    slab('azulejoWhite',0,4.15,terrace,terrace+.9,a,b);
    slab('stoneAnca',0,4.15,terrace+.9,terrace+.97,a,b);
  }
  slab('rubbleSe',4.02,4.15,terrace,3.57,()=>-1.57);
  slab('azulejoWhite',4.02,4.15,3.57,threshold+.84,()=>-1.57);
  box('azulejoWhite',left(4.15),left(4.15)+.12,0,threshold+.7,4.15,6.45);
  box('azulejoWhite',left(4.15),-2.55,threshold,threshold+2.03,6.32,6.45);
  box('azulejoWhite',-1.67,-1.57,threshold,threshold+2.03,6.32,6.45);
  box('doorRed',-2.55,-1.67,threshold,threshold+1.93,6.35,6.42);
  box('stoneAnca',-2.55,-1.67,threshold+1.93,threshold+2.03,6.32,6.45);
  if(detail<2){
    box('glass',-1.49,1.89,.04,2.29,1.855,1.88);
    for(const u of [-1.49,.20,1.89]) box('ironWhite',u-.04,u+.04,.04,2.29,1.82,1.855);
    for(const y of [0,2.23]) box('ironWhite',-1.53,1.93,y,y+.07,1.82,1.854);
  }
  if(measured && detail<2){
    // The room on a single pier leaves the barred light below it clear.
    // The standard square grille skips arched heads.
    if (!detail) {
      for(let i=0;i<9;i++) box('iron',-1.96,-1.44,.4+i*.2,.42+i*.2,.035,.055);
      box('iron',-1.71,-1.69,.32,2.29,.055,.075);
    }
    box('yellow',-2.95,-.31,2.42,5.37,0,.81);
    box('stoneAnca',-.63,-.37,0,2.42,.51,.77);
    box('stone',-.67,-.33,0,.56,.47,.81);
    box('tile',-2.97,-.27,5.37,5.48,0,.91);
    box('tile',.87,2.23,5.31,5.40,0,.24);
    box('tile',-.24,2.65,2.46,2.55,0,.27);
    box('white',-2.21,-.97,3.57,5.09,.81,.88);
    box('glass',-2.14,-1.04,3.64,5.02,.88,.89);
    for(const u of [-1.865,-1.59,-1.315]){
      const w=u===-1.59?.04:.012;
      box('ironWhite',u-w,u+w,3.64,5.02,.89,.92);
    }
    for(let i=1;i<4;i++) box('ironWhite',-2.14,-1.04,3.63+i*.345,3.65+i*.345,.89,.91);
  }
  kit.material=save;
}

// No. 16. The raised room at the back lies under grey standing-seam metal
// (orthophoto 2024). It rises only 0.16 m/m, compared with 0.50 for the
// tiles below (25 inliers, DGT 2024). Posts and the side walls are inferred.
function terrace16(kit:MeshKit) {
  const f=facade(kit,-12.42,301.21,.31,.95074);
  const at=(u:number,v:number,t:number)=>f.at(u,92.88-.016*u+.163*v+t,-v);
  const up=new Vector3(0,1,0);
  const strip=(a:number,b:number,t:number)=>{
    const p=at(a,-.9,t), q=at(b,-.9,t), r=at(b,4.5,t), s=at(a,4.5,t);
    kit.quad(p,q,r,s,up);
    const down=(v:Vector3)=>v.clone().addScaledVector(up,-.07);
    kit.quad(down(p),down(q),down(r),down(s),new Vector3(0,-1,0));
    kit.quad(p,q,down(q),down(p),f.out);
    kit.quad(p,s,down(s),down(p),new Vector3(-.951,0,.31));
    kit.quad(q,r,down(r),down(q),new Vector3(.951,0,-.31));
  };
  kit.material='lead';
  strip(-.7,3.2,0);
  for(let i=0;i<=8;i++) strip(-.68+.48*i-.02,-.68+.48*i+.02,.04);
  // The cheeks go down behind the tiles, so no gap opens above the slope.
  kit.material='yellow';
  for(const [u,side] of [[-.66,-1],[3.16,1]] as const){
    const p=at(u,-.5,-.07), q=at(u,4.3,-.07), out=new Vector3(.951*side,0,-.31*side);
    const wall=[p,q,q.clone().setY(90.9),p.clone().setY(90.9)] as const;
    kit.quad(...wall,out); kit.quad(...wall,out.clone().negate());
  }
  // The uphill end is closed down to the tiles.
  const c=at(-.66,4.3,-.07), e=at(3.16,4.3,-.07);
  kit.quad(c,e,e.clone().setY(90.9),c.clone().setY(90.9),f.out.clone().negate());
  kit.material='ironWhite';
  for(const u of [-.62,3.12]){
    f.block(u-.04,u+.04,90.88,at(u,-.54,-.05).y,.5,.58);
  }

  // The eave is at depth .70. The deck is outside it, with a deeper
  // east end on the 2021 and 2024 orthophotos. The east return has
  // LiDAR hits down to the garden. Keep the rear lights clear of it.
  kit.material='stoneAnca';
  f.block(-2.28,3.48,90.17,90.41,.67,2.52);
  f.block(3.48,5.51,90.08,90.32,.66,3.39);
  kit.material='yellow';
  f.block(5.31,5.51,74.1,90.08,.67,3.39);
  kit.material='stoneAnca';
  f.block(5.35,5.51,90.32,90.84,.68,3.39);

  // The panorama confirms glazing and a slender rail. The spacing
  // of the uprights and the continuation around the corner are inferred.
  const rail=(u:number,d:number,endU:number,endD:number,y:number,n:number,last=false)=>{
    const a=f.at(u,0,d), b=f.at(endU,0,endD);
    const length=a.distanceTo(b), mid=a.clone().lerp(b,.5);
    const side=facade(kit,mid.x,mid.z,(a.z-b.z)/length,(b.x-a.x)/length);
    const start=-length/2;
    kit.material='ironWhite';
    const head=91.4;
    side.block(start,-start,head,head+.045,-.028,.028);
    for(let i=0;i<n;i++){
      const l=start+i*length/n, r=l+length/n;
      kit.material='ironWhite';
      side.block(l-.019,l+.019,y,head,-.019,.019);
      kit.material='glassClear';
      side.block(l+.019,r-.019,y+.065,head,-.006,.006);
      kit.quad(side.at(l+.019,y+.065,-.006),side.at(r-.019,y+.065,-.006),
        side.at(r-.019,head,-.006),side.at(l+.019,head,-.006),side.out.clone().negate());
    }
    kit.material='ironWhite';
    if(last) side.block(-start-.019,-start+.019,y,head,-.019,.019);
  };
  rail(-2.23,.73,-2.23,2.47,90.41,2);
  rail(-2.23,2.47,3.53,2.47,90.41,5);
  rail(3.53,2.47,3.53,3.34,90.32,1);
  rail(3.53,3.34,5.43,3.34,90.32,2);
  rail(5.43,3.34,5.43,.71,90.84,3,true);
}

// The roof beside 4728 appeared between the 2021 and 2024 orthophotos.
// Keep it separate from the lower gable: the street at the far end of
// the bend is already higher than the eave on the downhill side.
function travessaAnnex(look:Look):Look {
  const ring:P[]=[[-200.1,230.5],[-198.35,227.78],[-197.2,225.18],[-196.77,223.18],
    [-196.93,220.746],[-203.3,223.7],[-204.2,224.2]];
  const roof=([x,z]:P)=>new Vector3(x,65.011+.0943*(x+201)-.0909*(z-233.7),z);
  return {...look,holes:(s,i,l)=>s.edge===1 ? [] : look.holes(s,i,l),
    front:(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      const {kit}=f,saved=kit.material;
      kit.material='tile';
      for(let i=1;i<ring.length-1;i++)
        kit.tri(roof(ring[0]),roof(ring[i]),roof(ring[i+1]),new Vector3(-.0943,1,.0909).normalize());
      for(let i=0;i<ring.length;i++) {
        const a=roof(ring[i]),b=roof(ring[(i+1)%ring.length]);
        const out=new Vector3(a.z-b.z,0,b.x-a.x).normalize();
        const foot=i===ring.length-1 ? 63.18 : 59.4;
        kit.material=look.wall;
        kit.quad(a.clone().setY(foot),b.clone().setY(foot),b,a,out);
        kit.material='stone';
        kit.quad(a.clone().setY(a.y-.13).addScaledVector(out,.025),
          b.clone().setY(b.y-.13).addScaledVector(out,.025),
          b.clone().addScaledVector(out,.025),a.clone().addScaledVector(out,.025),out);
      }
      kit.material=saved;
    }};
}

export function couracaLook(h:House,look:Look):Look {
  if (!h.lidar?.compound || h.front || h.streetWalls) return look;
  const id=h.seed;
  if (id===197804556 && h.outline?.[0][0]===-201 && h.outline.length===5)
    return travessaAnnex(look);
  if (id===1440383893 && h.outline?.[0][0]===-196.4 && h.outline.length===4)
    return {...look,holes:(s,i,l)=>s.edge===3 && !i ? [] : look.holes(s,i,l)};
  if (id===2146843904) return institute(h,look);
  if (id===128661560) return {...look,wall:'yellow',front:(f,levels,top,detail)=>{
    look.front?.(f,levels,top,detail);
    const saved=f.kit.material;
    terrace16(f.kit);
    // No. 16, verified against the 2024 returns along the north eave.
    let base=90.43;
    for (const [w,y] of [[8.39,90.94],[4.24,91.38],[1.44,91.59]]) {
      f.kit.material='yellow';
      standing(f,-w/2,w/2,base,y,-.32,.04);
      base=y;
      f.kit.material='stoneAnca';
      standing(f,-w/2-.06,w/2+.06,y-.06,y+.04,-.35,.105);
    }
    f.kit.material=saved;
  }};
  if (id===yard13.seed) return no13Court(h,inventoryFront(h,look));
  if ([2108120202,700987290,1520249810,629318101].includes(id)) return inventoryFront(h,look);
  if ((id===1013288165 || id===292349054) && h.outline?.length===4) return gardenCover(h,look);
  if (id===1618333790 || id===1381009401 || id===211749540) {
    // 3358 meets 7805 on only two of its three rear axes. The short
    // east return of 5266 faces the solid wall of the adjacent building.
    const result:Look={...look,holes:(s,i,l)=>{
      if (s.edge!==2) return look.holes(s,i,l);
      return id===1618333790 ? look.holes(s,i,l).filter(w=>w.u>2) : [];
    }};
    return id===211749540 ? result : inventoryFront(h,result);
  }
  if (id===941493567) return {...look,holes:(s,i,l)=>{
    if (i || s.edge!==0) return look.holes(s,i,l);
    const u=2.1, p=s.f.at(u,0,.5), y0=(look.land?.(p.x,p.z) ?? 0)+.04;
    return [{u,half:.46,y0,y1:Math.min(y0+2.12,look.floors[0]-.29),
      pane:'door',frame:'stone',surveyedEntry:true,raisedEntry:true}];
  }};
  if (![694877278,1575182816,29879086,909860206,816959797].includes(id)) return look;
  const upper=id===29879086, corner=id===1575182816;
  const first=upper ? 3.65 : 0;
  const floors=first ? [first,...Array(h.floors-1).fill((h.lidar.eaves-h.floor-first)/(h.floors-1))] : look.floors;
  const result:Look={...look,floors,holes:(s,i,l)=>{
    const k=s.edge;
    // The nominal front of 3824 is the shared boundary with 6967.
    // The entrance positions on the three open stretches are inferred.
    if ((corner && k===0) || (id===816959797 && k===2)) return [];
    if (!i && ((upper && k===0) || (id===909860206 && k===1))) {
      const u=id===909860206 ? 1.02 : 0, p=s.f.at(u,0,.5);
      const y0=(look.land?.(p.x,p.z) ?? 0)+.04;
      return [{u,half:.5,y0,y1:Math.min(floors[0]-.28,y0+2.18),pane:'door',frame:'stone',
        surveyedEntry:true,raisedEntry:true}];
    }
    const row=look.holes(s,i,l);
    if (id===694877278 && k===2) return row.filter(w=>w.u<4);
    if (corner && k===3) return row.filter(w=>w.u> -3);
    if (!upper || k!==2) return row;
    const base=h.floor+floors.slice(0,i).reduce((a,b)=>a+b,0);
    return row.flatMap((w):Hole[]=>{
      const sill=(w.u>0 ? 71.9 : 74.8)-base;
      if (sill<=w.y0) return [w];
      const y1=floors[i]-.33;
      return y1-sill>=.55 ? [{...w,y0:sill,y1,balcony:undefined,rail:undefined}] : [];
    });
  }};
  if (!corner) return result;
  // The upper return has three storeys under the 73.9 m eave. The
  // west wing drops to 70.5 m and only carries two.
  const offset=66.12-h.floor;
  const entry:Look={...look,floors:[2.78,2.44,2.4],
    land:(x,z)=>(look.land?.(x,z) ?? offset)-offset,
    holes:(s,i)=>{
      if (i) return [{u:0,half:.5,y0:.65,y1:2.03,pane:'casement',frame:'stone',sill:true}];
      const p=s.f.at(0,0,.5), y0=(look.land?.(p.x,p.z) ?? offset)-offset+.04;
      return [{u:0,half:.53,y0,y1:y0+2.12,pane:'door',frame:'stone',surveyedEntry:true,raisedEntry:true}];
    }};
  return {...result,raisedEaves:{1:73.74},second:s=>s.edge===1,opposite:()=>({look:entry,offset})};
}
