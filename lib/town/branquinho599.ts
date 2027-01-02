import type { House, P, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';
import { around, plan } from './surveyKit.ts';
import { flue, level, on, whole, type Wall } from './azevedo601.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// Rua José Branquinho de Carvalho. See dossiers/today/branquinho-599 for the
// 2024 roof returns and the sight lines from Rua Coelho da Rocha in June 2026.
type Plot = ReturnType<typeof plan>;
type Survey = {
  start:P; end:P; count:number; floor:number; sill?:number; floors?:number;
  roof:(s:Plot,o:P[])=>NonNullable<House['lidar']>;
};

const surveys=new Map<number,Survey>([
  // 6721. The two tiled pitches meet in a valley at the inside corner.
  [835740073,{start:[-1318.3,369.2],end:[-1314.6,373.7],count:6,floor:70.47,
    roof:s=>whole(72.57,73.43,[s.pitch(73.42,.011,-.204),s.pitch(73.34,-.204,-.025)],
      {groups:[[0],[1]],finish:'tile'})}],
  // 7907. Light, nearly level sheet behind the pink house.
  [46453437,{start:[-1302.3,351.4],end:[-1304.2,347.8],count:6,floor:70.53,
    roof:s=>whole(74.55,74.75,[s.pitch(74.73,.006,-.044)],{finish:'white'})}],
  // 2717. Two opposing sheds, the high one set back from the southern facade.
  [1332592491,{start:[-1306,365.1],end:[-1292.3,358.7],count:6,floor:67.54,
    roof:(s,o)=>{
      const a=on(s,o[5],o[0],'n',3.65),b=on(s,o[1],o[2],'n',3.65);
      return {eaves:75.9,ridge:79.24,parts:[
        {ring:[o[0],o[1],b,a],edges:[0,1,-1,5],eaves:75.9,ridge:77.2,
          planes:[s.pitch(75.92,.349,-.003)],storeys:[2.9,2.7,2.76]},
        {ring:[a,b,...o.slice(2)],edges:[-1,1,2,3,4,5],eaves:76.86,ridge:79.24,
          planes:[s.pitch(80.46,-.342,.002,a)],storeys:[2.9,2.7,3.72],
          caps:[flue(s,10.7,4.52,80.2,.56,.42),flue(s,1.9,8.62,79.11,.42,.33)]},
      ]};
    }}],
  // 8202. Short transverse ridge and the much lower east end.
  [147660978,{start:[-1304.6,367.8],end:[-1299.1,364.6],count:4,floor:67.09,
    roof:(s,o)=>{
      const a=s.at(4.72,0),b=on(s,o[2],o[3],'u',4.72);
      return {eaves:72.25,ridge:72.96,parts:[
        {ring:[o[0],a,b,o[3]],edges:[0,-1,2,3],eaves:72.25,ridge:72.96,
          planes:[s.pitch(72.58,0,.212),s.pitch(73.38,.025,-.239)],storeys:[5.16]},
        {ring:[a,o[1],o[2],b],edges:[0,1,2,-1],eaves:69.78,ridge:69.78,
          planes:[level(69.78)],finish:'gravel',storeys:[2.69]},
      ]};
    }}],
  // 1895. Dark tiles, two flues and a lower roof over the recessed landing.
  [458029439,{start:[-1298.2,375.1],end:[-1283.2,382],count:10,floor:65.03,sill:63.55,floors:2,
    roof:(s,o)=>{
      const a=s.at(9.12,0),c=on(s,o[3],o[4],'n',12.62),e=o[8];
      const b=on(s,e,c,'u',9.12);
      return {eaves:69.24,ridge:72.87,parts:[
        {ring:[o[0],a,b,e,o[9]],edges:[0,-1,-1,8,9],eaves:69.55,ridge:72.87,
          planes:[s.pitch(69.59,-.002,.36)],finish:'slate',storeys:[3,3],
          caps:[flue(s,5.98,10.06,73.31,.39,.39),flue(s,5.96,8.85,73.02,.37,.31)]},
        {ring:[o[1],o[2],o[3],c,b,a],edges:[1,2,3,-1,-1,0],eaves:69.24,ridge:71.55,
          planes:[s.pitch(74.305,.003,-.307,o[1])],finish:'slate',storeys:[3,2.69]},
        {ring:[e,c,o[4],o[5],o[6],o[7]],edges:[-1,3,4,5,6,7],eaves:68.28,ridge:69.06,
          planes:[s.pitch(73.28,-.33,-.013,e)],finish:'slate',storeys:[3,1.73]},
      ]};
    }}],
  // 3747. The ridge runs across, not along the long wall. Both arrays
  // appear between the municipal flights of 2021 and 2024.
  [1133059157,{start:[-1314.6,373.7],end:[-1305.5,383.3],count:6,floor:66.8,
    roof:s=>{
      const panel=(u:number,v:number):RoofPanel=>{
        const corner=s.at(u,v);
        const delta=(x:number,z:number):P=>{const p=s.at(x,z);return [p[0]-corner[0],p[1]-corner[1]];};
        return {kind:'solar',corner,across:delta(u+.23,v+1.68),up:delta(u-4.02,v+.36),count:2};
      };
      // The reference height for the entrance is at the steep end of
      // the street, below the ridge. The two measured planes cut the wall.
      return whole(70,70.54,[s.pitch(69.68,-.051,.182),s.pitch(71.48,.016,-.242)],
        {finish:'tile',panels:[panel(11.25,1.72),panel(11.65,4.76)],caps:[flue(s,7.23,1.03,70.94,.27,.25)]});
    }}],
  // 8385. The narrow tiled lean-to below the south eave.
  [25077041,{start:[-1290,381],end:[-1284.1,383.8],count:4,floor:61.83,
    roof:s=>whole(66.05,66.61,[s.pitch(66.05,.235,.012)],{finish:'tile'})}],
  // 5844. A terrace over the garage, seen from below at the bend.
  [1237361904,{start:[-1276.8,385.1],end:[-1274.5,377.4],count:4,floor:56.87,sill:58.31,
    roof:()=>whole(60.9,60.9,[level(60.9)],{finish:'white'})}],
]);

function survey(h:House) {
  const b=surveys.get(h.seed),o=h.outline;
  if (!b || !o || h.front || o.length!==b.count || Math.abs(h.floor-b.floor)>1.5) return;
  const near=(p:P,q:P)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.35;
  if (near(o[0],b.start) && near(o[1],b.end)) return b;
}

export function branquinho599House(h:House):House {
  const b=survey(h),o=h.outline;
  if (!b || !o) return h;
  const floor=b.sill ?? h.floor, offset=h.floor-floor;
  const land=offset && h.land ? h.land.map(v=>typeof v==='number' ? v+offset : v.map(y=>y+offset)) as House['land'] : h.land;
  // The garage below does not share the walls above its terrace.
  return {...h,floor,land,floors:b.floors ?? h.floors,lidar:b.roof(plan(o),o),
    ...(h.seed===458029439 && {open:[1,3]})};
}

// White fascias and soffits on the exposed gable. The lower roof projects
// past the vertical step, the upper one shelters its head (A300, C286).
function pinkEaves(kit:MeshKit,s:Plot) {
  const up=v3(0,1,0);
  function lip(u0:number,u1:number,v0:number,v1:number,high:boolean) {
    const point=(u:number,v:number)=>{
      const [x,z]=s.at(u,v);
      return v3(x,high ? 80.46-.342*v+.002*u : 75.92+.349*v-.003*u,z);
    };
    const top=[point(u0,v0),point(u1,v0),point(u1,v1),point(u0,v1)];
    const bottom=top.map(p=>p.clone().addScaledVector(up,-.16));
    kit.material='tile';
    kit.quad(top[0],top[1],top[2],top[3],up);
    kit.material='white';
    kit.quad(bottom[0],bottom[1],bottom[2],bottom[3],v3(0,-1,0));
    top.forEach((p,i)=>{
      const j=(i+1)%4;
      kit.quad(p,top[j],bottom[j],bottom[i],p.clone().sub(top[(i+3)%4]).setY(0));
    });
  }
  lip(0,15.02,-.62,0,false);
  lip(15.02,15.72,-.62,4.35,false);
  lip(.03,15,2.95,3.65,true);
  lip(15,15.73,2.95,11.02,true);
  kit.material='slate';
  const f=s.at(10.7,4.52);
  kit.beam(v3(f[0],80.2,f[1]),v3(f[0],80.31,f[1]),1.26,.98,v3(s.n[0],0,s.n[1]),[true,true]);
}

const green='doorGreen';
type Drawing=NonNullable<Front['draw']>;

// Slender rails with a repeated waist, on the garage and the balconies above it.
function railing(kit:MeshKit,f:Wall,a:number,b:number,y:number,out:number,detail:number) {
  kit.material=green;
  for (const h of [.07,.9]) f.slab(a,b,y+h,y+h+.035,out-.02,out+.02);
  const count=Math.ceil((b-a)/(detail ? 1.15 : .26));
  for (let i=0;i<=count;i++) {
    const u=a+i*(b-a)/count,post=!i || i===count;
    const half=post ? .027 : .013;
    f.slab(u-half,u+half,y,y+.92,out-half,out+half);
    if (detail || i===count) continue;
    const point=(x:number,h:number)=>{const [X,Z]=f.point(x,out);return v3(X,y+h,Z);};
    const mid=u+(b-a)/count/2;
    for (const sign of [-1,1]) {
      const end=mid+sign*(b-a)/count/2;
      kit.beam(point(end,.31),point(mid,.48),.019,.02,v3(0,1,0));
      kit.beam(point(mid,.48),point(end,.65),.019,.02,v3(0,1,0));
    }
  }
}

const garage:Front={
  floors:[2.59],look:{wall:'white',band:'white',frame:green,paintSides:true},
  rows:{0:[[d(6.39,1.42,2.13,{colour:'oliveGreen',own:true,transom:true,lowTransom:true,
    ventedGate:true,walk:'limeGrey',raisedEntry:true})]]},
  draw:({kit,side,detail})=>{
    const f=side(0);
    // The sill runs level across the leaves. The foot of the apron follows
    // the crossfall of the pavement, which drops towards the tree on B304.
    const corner=(u:number,d:number,y:number)=>{const [x,z]=f.point(u,d);return v3(x,y,z);};
    kit.material='limeGrey';
    const section=(t:number)=>{
      const u=4.87+3.04*t;
      return [corner(u,0,57.16),corner(u,1.42,57.16),corner(u,1.42,57.35+.56*t),corner(u,0,58.31)];
    };
    for (let i=0;i<8;i++) kit.loft(section(i/8),section((i+1)/8),[i===0,i===7]);
    kit.material='oliveGrey';
    if (!detail) for (let i=0;i<=28;i++) {
      const x=4.98+i*.1;
      f.block(x-.009,x+.009,58.31,60.11,-.07,.024);
    }
    kit.material=green;
    if (!detail) for (let i=0;i<10;i++) {
      const u=4.98+i*.28;
      const at=(x:number,y:number)=>{const [X,Z]=f.point(x,.015);return v3(X,y,Z);};
      for (const du of [0,.28]) kit.beam(at(u+du,60.14),at(u+.14,60.42),.022,.022,v3(0,1,0));
    }
    f.block(0,f.l,60.72,60.92,0,.12);
    railing(kit,f,.04,f.l-.04,60.91,.04,detail);
    for (const k of [1,3]) {
      const wall=side(k);
      kit.material='white';
      wall.slab(0,wall.l,60.9,61.66,-.16,0);
    }
  },
};

const leanTo:Front={
  floors:[4.22],look:{wall:'white',paintSides:true},
  rows:{0:[[w(2.08,1.11,.69,2.45,{pane:'plain'})]],1:[[]]},
  draw:({kit,side})=>{
    const f=side(0),end=side(1);
    kit.material=green;
    const top=(u:number)=>{const [x,z]=end.point(u);
      const [x0,z0]=f.point(0),[x1,z1]=f.point(f.l);
      const s=((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/f.l;
      const v=-((x-x0)*f.n[0]+(z-z0)*f.n[1]);
      return 66.05+.235*v+.012*s-.04;
    };
    const strip=(u:number)=>{
      const a=end.point(u),b=end.point(u,.055),h=top(u);
      return [v3(a[0],64.7,a[1]),v3(b[0],64.7,b[1]),v3(b[0],h,b[1]),v3(a[0],h,a[1])];
    };
    kit.loft(strip(.07),strip(end.l-.04),[true,true]);
    kit.material='tile';
    end.block(0,end.l,64.64,64.72,0,.1);
    // South-facing thermal collector with the horizontal tank visible on B288.
    const point=(u:number,v:number,y:number)=>{const [x,z]=f.point(u,-v);return v3(x,y,z);};
    const a=4.29,b=6.05;
    kit.material='iron';
    for (const u of [a,b]) {
      kit.beam(point(u,.24,66.15),point(u,.24,66.5),.05,.05,v3(1,0,0));
      kit.beam(point(u,1.61,66.45),point(u,1.61,67.63),.05,.05,v3(1,0,0));
      kit.beam(point(u,.24,66.48),point(u,1.61,67.48),.064,.064,v3(0,1,0));
    }
    kit.material='glass';
    const panel=(dy:number)=>[point(a,.24,66.5+dy),point(b,.24,66.5+dy),
      point(b,1.61,67.5+dy),point(a,1.61,67.5+dy)];
    kit.loft(panel(-.06),panel(0),[true,true]);
    kit.material='limeGrey';
    const ring=(u:number)=>Array.from({length:12},(_,i)=>{
      const t=i*Math.PI/6;
      return point(u,1.6+.23*Math.cos(t),67.68+.23*Math.sin(t));
    });
    kit.loft(ring(a-.05),ring(b+.05),[true,true]);
  },
};

const eastBalcony:Drawing=({kit,side,detail})=>{
  const f=side(1),r=side(3);
  kit.material='white';
  f.slab(.45,8.15,66.33,66.55,-.03,.96);
  kit.material=green;
  f.block(.45,8.15,66.4,66.57,.96,.99);
  railing(kit,f,.48,8.12,66.56,.94,detail);
  for (const u of [.47,8.13]) {
    f.slab(u-.02,u+.02,67.46,67.5,0,.94);
    for(let i=1;i<=4;i++) f.slab(u-.015,u+.015,66.56,67.47,i*.22-.015,i*.22+.015);
  }
  // Open pair to the left, the other three pairs closed.
  for (const x of [1.32,2.77]) {
    f.block(x,x+.65,66.61,68.4,0,.08);
    if (!detail) for(let j=0;j<20;j++) f.block(x,x+.65,66.65+j*.086,66.67+j*.086,.08,.105);
  }
  for (const [u,y] of [[2.74,64.22],[6.68,64.22],[6.49,66.6]])
    f.block(u-.027,u+.027,y,y+(y<65 ? 1.16 : 1.8),0,.05);
  f.slab(-.32,9.34,69.07,69.26,-.04,.59);
  // The door is up a short flight on a second landing recessed on the right.
  kit.material='white';
  r.slab(-.18,2.38,64.94,65.12,0,2.62);
  r.slab(.04,1.42,66.38,66.55,0,.16);
  r.slab(1.42,r.l,66.38,66.55,0,.93);
  kit.material=green;
  r.slab(-.18,2.38,65,65.13,2.62,2.66);
  r.slab(1.42,r.l,66.44,66.56,.93,.97);
  r.slab(-.13,r.l+.15,69.96,70.12,-.06,.53);
  railing(kit,r,-.16,2.35,65.12,2.6,detail);
  railing(kit,r,1.49,r.l,66.55,.93,detail);
  // The short roof on the north return is lower than the main eave.
  // Its white post and dark underside show above the wall on A295.
  const porch=side(5);
  kit.material='white';
  porch.slab(-.06,porch.l,66.38,66.55,0,1.24);
  porch.slab(porch.l-.37,porch.l-.2,66.55,68.18,.92,1.09);
  porch.slab(porch.l-.42,porch.l-.15,68.1,68.23,.87,1.14);
  kit.material='timber';
  porch.slab(-.1,porch.l+.16,68.2,68.31,-.02,1.48);
  kit.material=green;
  porch.slab(-.1,porch.l+.16,68.31,68.38,-.02,1.48);
  railing(kit,porch,.02,porch.l-.03,66.55,1.19,detail);
  // The railing turns twice on its way around the staggered landings.
  const rail=(a:P,b:P,y:number)=>{
    const p=(t:number,h:number)=>v3(a[0]+(b[0]-a[0])*t,y+h,a[1]+(b[1]-a[1])*t);
    for (const h of [.09,.92]) kit.beam(p(0,h),p(1,h),.04,.04,v3(0,1,0),[true,true]);
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(detail?1.15:.24));
    for (let i=1;i<=n;i++) kit.beam(p(i/n,0),p(i/n,.92),.03,.03,v3(1,0,0));
  };
  rail(r.point(r.l,.93),porch.point(.02,1.19),66.55);
  rail(r.point(2.35,2.6),r.point(2.35,0),65.12);
  for(let i=0;i<8;i++){
    const u=2.24-i*.26,y=65.12+(i+1)*1.43/8;
    kit.material='limeGrey';
    r.slab(.25,1.38,y-.22,y,u-.26,u);
    kit.material=green;
    r.slab(.25,1.38,y-.055,y,u-.01,u+.02);
    r.slab(1.35,1.39,y,y+.88,u-.13,u-.09);
  }
  const bar=(u:number,a:number,y:number,b:number,z:number)=>{
    const [x0,z0]=r.point(u,a),[x1,z1]=r.point(u,b);
    kit.beam(v3(x0,y,z0),v3(x1,z,z1),.05,.05,v3(0,1,0),[true,true]);
  };
  bar(1.37,2.13,66.16,.19,67.46);
  // The lower end is hidden by the roadside wall. Carry the flight
  // down to drawnGround (60.56–60.83) without moving the upper gate.
  kit.material='white';
  r.slab(2.42,3.8,59,63.55,0,.39);
  for (let i=0;i<17;i++){
    const run=3.24/17,t=3.63-i*run,top=60.48+(i+1)*3.07/17;
    kit.material='white';
    r.slab(2.42,3.8,59,top-.045,t-run,t);
    kit.material='red';
    r.slab(2.4,3.82,top-.05,top,t-run-.01,t+.015);
    r.slab(2.42,3.8,top-3.07/17,top-.05,t,t+.012);
    kit.material=green;
    r.slab(2.42,2.46,top,top+.9,t-.13,t-.09);
  }
  bar(2.44,3.52,61.56,.49,64.45);
  for(let j=0;j<9;j++) {
    const x=2.44+j*.155;
    r.slab(x,x+.1,63.56,64.79,.27,.34);
  }
  for(const y of [63.78,64.53]) r.slab(2.43,3.79,y,y+.09,.23,.27);
};

const closed=(u:number,width:number,y0:number,y1:number)=>
  roll(u,width/2,y0,y1,1,{rollerFinish:green,rollerSlit:'tileGreen',frame:green,own:true});

const villa:Front={
  parts:'front',floors:[3,3],look:{wall:'white',below:'white',lowerStoreys:0,paintSides:true,frame:'white',band:'white'},
  rows:{
    1:[[closed(2.74,1.5,.67,1.83),closed(6.68,1.5,.67,1.83)],
       [w(2.37,.4,.05,1.85,{pane:'plain',lowSill:true,own:true}),closed(6.49,1.5,.05,1.85)]],
    3:[[w(1.19,.99,.31,1.27,{pane:'plain',frame:'white'})],
       [d(.85,.47,1.85,{glazed:true,colour:'white',raisedEntry:true})]],
    4:[[],[]],5:[[],[]],7:[[],[]],
  },
  draw:eastBalcony,
};

export function branquinho599(h:House,look:Look):Look {
  if (!survey(h)) return look;
  if (h.seed===458029439) {
    const made=dress(h,look,villa);
    return {...made,holes:(side,i,l)=>{
      if (side.edge===-1 || (side.edge===3 && l<1)) return [];
      const row=made.holes(side,i,l);
      if (side.edge===1 || side.edge===3) return row;
      if (side.edge===0 && l<8 && !i) return [];
      return row.filter(o=>o.pane!=='door' && o.pane!=='shop');
    }};
  }
  if (h.seed===1237361904) return dress(h,{...look,holes:()=>[]},garage);
  if (h.seed===25077041) return dress(h,look,leanTo);
  if (h.seed===1133059157) {
    // The low end of the shed cannot accommodate the generated entry.
    // Keep an assumed entry on the same side, under the ridge.
    return {...look,holes:(side,i,l)=>{
      const row=look.holes(side,i,l);
      if (side.edge!==0 || i) return row;
      return row.map(o=>o.pane==='door'
        ? {...o,u:6.25-l/2,half:.43,y0:67.92-h.floor,y1:69.8-h.floor,raisedEntry:true,surveyedEntry:true,own:true}
        : o).sort((a,b)=>a.u-b.u);
    }};
  }
  if (h.seed===147660978) return {...look,holes:()=>[],cornice:undefined,base:undefined};
  if (h.seed!==1332592491 || !h.outline) return look;
  const s=plan(h.outline);
  const made=dress(h,look,{
    floors:[2.9,2.7,2.76], parts:'front',
    look:{wall:'pink',paintSides:true,band:'white',frame:'white'},
    rows:{0:[undefined,undefined,[roll(10.55,.76,.04,2.21,.43),roll(13.45,.76,.04,2.21,.43)]]},
    draw:({kit,side})=>{
      const f=side(0);
      kit.material='limeCream';
      around(f,9.35,14.74,73.14,75.71,.022,[[10.55,.76,73.18,75.35],[13.45,.76,73.18,75.35]]);
      kit.material='white';
      f.slab(9.35,14.74,72.96,73.14,-.04,1.04);
      f.slab(9.35,14.74,73.14,74.08,.91,1.04);
      for (const u of [9.35,14.61]) f.slab(u,u+.13,73.14,74.08,0,.91);
      f.block(14.86,14.98,70.3,75.92,0,.12);
      pinkEaves(kit,s);
    },
  });
  return {...made,holes:(side,i,l)=>{
    if (side.edge===-1) return [];
    if (side.edge===1) return l>5 && i===2
      ? [roll(2.06-l/2,.83,.44,1.66,.35,{rollerFinish:'white',frame:'white'})] : [];
    const row=made.holes(side,i,l);
    if (side.edge===0 && i===2)
      return [...look.holes(side,i,l).filter(o=>o.u+l/2+o.half<9).map(o=>o.u+l/2<3
        ? {...o,balcony:undefined,rail:undefined,y0:.95,sill:true} : o),...row];
    // West end of the front abuts 8202. No guessed balcony in the annex.
    if (side.edge!==0 || i>=2) return row;
    return row.filter(o=>o.u+l/2-o.half>6.05).map(o=>{
      if (i || o.pane!=='shop') return o;
      const u=o.u+l/2, sill=u<9 ? 67.7 : u<12 ? 67.4 : 67.06;
      return {...o,y0:sill-h.floor,raisedEntry:true,surveyedEntry:true};
    });
  }};
}
