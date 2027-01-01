import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import { facade, front, steps, v3, window, finial, arcade, rail, shaped, type Facade, type Row } from './modernParts.ts';

// UC Planos Directores 5a, Execução and CMC 2024. The three plots retain
// their own survey frames. Heights below are absolute DGT metres.
export const melos: Builder = (kit,it,land,detail) => {
  const H = (y:number) => y-it.floor!, up=v3(0,1,0);
  const skin={wall:'white',trim:'stone',roof:'tile'};
  const wall=(f:Facade,l:number,r:number,top:number,n=1,rows:Row[]=[],bottom=67) => {
    front(f,l,r,H(bottom),H(top),rows.slice().sort((a,b)=>a.y-b.y),skin,detail,{n,land,cellar:false,far:n});
    if (detail!==2) {
      kit.material=skin.trim;
      f.block(l,r,H(top-.18),H(top),0,.18);
    }
  };
  const sash=(y:number,h=1.89,w=.62,extra:Partial<Row>={}):Row=>
    window(H(y),h,w,{frame:.16,bars:[4,6],deep:true,...extra});
  // Two independent ridge endpoints allow for the different hip runs on each return.
  type P=[number,number,number];
  const face=(...p:P[])=>{
    const point=([x,z,y]:P)=>v3(x,H(y),z);
    kit.material='tile';
    for(let i=2;i<p.length;i++)kit.tri(point(p[0]),point(p[i-1]),point(p[i]),up);
  };
  const hip=(a:P,b:P,c:P,d:P,l:P,r:P)=>{
    face(a,b,r,l); face(b,c,r); face(c,d,l,r); face(d,a,l);
  };
  const pot=(x:number,z:number,y:number)=>{
    kit.material='white';
    kit.box(x,z,H(y-1.6),H(y),.17,.17);
    kit.material='stone';
    kit.box(x,z,H(y-.12),H(y),.21,.21);
    if(!detail) {
      kit.material='dark'; kit.box(x,z,H(y),H(y+.018),.115,.115);
    }
  };

  if(it.id==='casa-dos-melos-labs') {
    // The short series starts 2 m behind the first. Keep the rear edge
    // against the measured north wall of 397, without a second facade there.
    const back=-8.26;
    const shed=(l:number,r:number,z:number,n:number,y:number)=>{
      wall(facade(kit,0,z,0,1),l,r,y,n,[sash(y-2.25,1.58,.82,{bars:[3,3],frame:.09})]);
      kit.material='white';
      facade(kit,0,back,0,-1).panel(-r,-l,H(75),H(y),0);
      for(const x of [l,r]) {
        const s=x===l?-1:1;
        wall(facade(kit,x,0,s,0),s<0?back:-z,s<0?z:-back,y);
      }
      const step=(r-l)/n;
      for(let i=0;i<n;i++) {
        const a=l+i*step,b=a+step;
        hip([b,z,y],[b,back,y],[a,back,y],[a,z,y],
          [a+.55*step,z-1.22,y+.61],[a+.55*step,back+.12,y+.61]);
      }
    };
    shed(1.6,23.46,.06,8,90.59);
    shed(-8.97,1.6,-2.14,4,91.39);
    const l=-21.38,r=-8.97,z=-1.42;
    wall(facade(kit,0,z,0,1),l,r,92.01,4,[sash(89.45,1.79,.78,{bars:[3,4]})]);
    wall(facade(kit,r,0,1,0),-z,-back,92.01);
    wall(facade(kit,l,0,-1,0),back,z,92.01);
    wall(facade(kit,0,back,0,-1),-r,-l,92.01);
    hip([l,z,92.01],[r,z,92.01],[r,back,92.01],[l,back,92.01],
      [l+.36,-4.88,93.04],[r-2.82,-4.88,93.04]);
    return;
  }
  if(it.id==='casa-dos-melos') {
    const l=-13.12,r=17.12;
    const f=facade(kit,0,-.61,0,1);
    wall(f,l,r,92.06,7,[sash(88.62,2.14),sash(84.32,2.08),
      sash(79.4,2.94,.83,{back:'door',only:i=>i===6})]);
    kit.material='stone';
    f.block(l,r,H(87.66),H(87.85),0,.09);
    steps(f,l+6.5*(r-l)/7,1,H(79.4),land,detail,{run:.23,landing:.32,spread:false});
    wall(facade(kit,r,0,1,0),.61,8.68,92.06);
    wall(facade(kit,l,0,-1,0),-8.68,-.61,92.06);
    wall(facade(kit,0,-8.68,0,-1),-r,-l,92.06);
    hip([l,-.61,92.06],[r,-.61,92.06],[r,-8.68,92.06],[l,-8.68,92.06],
      [l+2.42,-5.27,93.94],[r-3.8,-5.27,93.94]);
    const a=-9.08,b=16.48;
    wall(facade(kit,0,-16.65,0,-1),-b,-a,92.03,7,[sash(88.74),sash(84.62)]);
    wall(facade(kit,b,0,1,0),8.68,16.65,92.03);
    wall(facade(kit,a,0,-1,0),-16.65,-8.68,92.03,2,[sash(88.74)]);
    hip([a,-8.68,92.03],[b,-8.68,92.03],[b,-16.65,92.03],[a,-16.65,92.03],
      [a+.21,-13.21,93.11],[b-3.48,-13.21,93.11]);
    for(const x of [5.4,6.6,7.8,-1.56,-2.78,-4.14,-5.41])pot(x,-5.54,94.82);
    for(const x of [7.28,-.85,-1.48])pot(x,-3.62,94.26);
    return;
  }

  // The upper street climbs past the entrance. The two lower doors end
  // before the bend while the upper storeys continue round the corner.
  const l=-9.48,r=18.17,top=95.98,z=-.48,slab=86.85;
  const f=facade(kit,0,z,0,1);
  const axis=(r-l)/5;
  for(let i=0;i<5;i++){
    const a=l+i*axis;
    const bay=[sash(92.48,2.1,.71,{head:'ledge'}),sash(88.45,2.01,.71)];
    if(i===2 || i===3) bay.push(sash(i===2?84.12:83.43,2.9,.86,{back:'door'}));
    if(i===4) bay.push(sash(84.68,1.47,.56));
    if(i===1) {
      wall(f,a,a+axis,91.58,2,[sash(88.45,2.01,.57),sash(85.44,1.29,.5)]);
      wall(f,a,a+axis,top,1,[bay[0]],91.58);
    } else wall(f,a,a+axis,top,1,bay);
  }
  kit.material='stone';
  for(const y of [87.75,91.56])f.block(l,r,H(y),H(y+.19),0,.12);
  for(const i of [2,3])steps(f,l+(i+.5)*axis,1.08,H(i===2?84.12:83.43),land,detail,{landing:.22,run:.25,spread:false});
  const east=facade(kit,l,0,-1,0);
  wall(east,-9.6,z,top,4,[sash(92.48,2.1,.51),sash(88.45,2.01,.51)]);
  wall(facade(kit,r,0,1,0),-z,9.64,top);
  const back=-11.94,west=13.88,start=-7.44;
  hip([l,z,top],[r,z,top],[r,back,94.63],[l,back,94.63],
    [-4.7,-5.24,98.46],[14,-5.67,98.46]);
  kit.material='white';
  const ends=facade(kit,0,back,0,-1);
  ends.panel(-start,-l,H(90.35),H(94.63),0);
  ends.panel(-r,-west,H(77),H(94.63),0);
  east.block(back,-9.6,H(95),H(top),-.44,0);
  facade(kit,r,0,1,0).panel(9.64,-back,H(77),H(top),0);
  // Both end walls rise over the lower rear eaves. Their inner faces.
  facade(kit,l+.02,0,1,0).panel(-z,-back,H(94.6),H(top),0);
  facade(kit,r-.02,0,-1,0).panel(back,z,H(94.6),H(top),0);

  const gallery=(g:Facade,half:number,n:number,roof:number) => {
    const base=H(slab),s=half*2/n;
    arcade(g,half,base,{step:s,w:s/2-.16,spring:2.33,rise:.87,top:3.74,deep:2.23,freeStanding:true},skin,detail);
    kit.material='white';
    g.block(-half,half,base+3.74,base+4.71,-.37,.07);
    kit.material='stone';
    for (const y of [3.65,4.7])g.block(-half,half,base+y,base+y+.13,-.41,.16);
    kit.material='timber';
    g.block(-half,half,H(roof-.24),H(roof),-2.24,.32);
    if(detail===2) {
      kit.material='white';
      g.panel(-half,half,base,H(roof),-2.25);
      return;
    }
    const rear=facade(kit,g.at(0,0,-2.25).x,g.at(0,0,-2.25).z,g.out.x,g.out.z);
    const doors=[sash(slab+3.75,2.1,.47,{back:'door',only:i=>i%3===0})];
    front(rear,-half,half,base+3.74,H(roof),doors,skin,detail,{n});
    for(let i=0;i<=n;i++) {
      const u=(i-n/2)*s,p=g.at(u,0,-.16);
      kit.material='stone';
      if(!detail) {
        turned(kit,p.x,p.z,[[.27,base],[.27,base+.29],[.19,base+.39],[.16,base+2.13],
          [.26,base+2.23],[.26,base+2.37]],10);
        g.block(u-.24,u+.24,base+2.32,base+2.45,-.45,.12);
      }
      g.block(u-.18,u+.18,base+4.61,base+4.92,-.34,.1);
      turned(kit,p.x,p.z,[[.16,base+4.9],[.16,base+5.03],[.107,base+5.09],[.096,H(roof-.47)],
        [.18,H(roof-.39)],[.18,H(roof-.23)]],detail?5:10);
      if(!detail&&i<n) {
        kit.material='azulejo';
        g.panel(u+.17,u+s-.17,base,base+.87,-2.18);
        kit.material='azulejoBlue';
        g.panel(u+.17,u+s-.17,base+.86,base+.92,-2.17);
      }
    }
  };
  gallery(facade(kit,(start+west)/2,back,0,-1),(west-start)/2,10,94.63);
  gallery(facade(kit,west,-14.41,-1,0),2.47,2,94.63);
  // The corner between the two walks: their inner walls run on till they meet.
  kit.material='white';
  facade(kit,0,-9.69,0,-1).panel(-west-2.25,-west,H(slab),H(94.63),0);
  facade(kit,west+2.25,0,-1,0).panel(back,-9.69,H(slab),H(94.63),0);

  // The gallery turns into a taller gabled wing over the stair landing.
  const end=-16.88;
  const wing=facade(kit,west,0,-1,0);
  kit.material='white';
  wing.panel(end,back,H(94.63),H(97.22),-2.26);
  face([west,end,94.63],[west,back,94.63],[west+2.26,back,95.74],[west+2.26,end,95.74]);
  wall(facade(kit,21.14,0,1,0),7.52,-end,97.22);
  wall(facade(kit,0,-7.52,0,1),16.12,21.14,97.22);
  facade(kit,16.12,0,-1,0).panel(back,-7.52,H(94.6),H(97.22),0);
  hip([21.14,-7.52,97.22],[21.14,end,97.22],[16.12,end,97.22],[16.12,-7.52,97.22],
    [18.75,-10.07,98.84],[18.75,end,98.84]);
  for(const t of [-13.03,-13.82])pot(17.16,t,99.55);

  const stair=facade(kit,10.64,0,-1,0);
  const join=(x:number,z:number,X:number,Z:number,n=1,rows:Row[]=[])=>{
    const len=Math.hypot(X-x,Z-z);
    wall(facade(kit,x,z,(z-Z)/len,(X-x)/len),0,len,97.22,n,rows);
  };
  wall(stair,-24,end,97.22);
  join(12.01,-30.17,10.64,-24);
  join(21.14,end,21.17,-21.37);
  join(21.17,-21.37,21.94,-29.26);
  join(21.94,-29.26,12.01,-30.17,3,[sash(93.7)]);
  wall(facade(kit,0,end,0,1),10.64,16.12,97.22);
  const a:P=[21.14,end,97.22],b1:P=[21.17,-21.37,97.22],c:P=[21.94,-29.26,97.22],
    d:P=[12.01,-30.17,97.22],e:P=[10.64,-24,97.22],g:P=[10.64,end,97.22],
    u:P=[15.92,-20.56,99.96],v:P=[16.94,-24.86,99.96];
  face(a,b1,u); face(b1,c,v,u); face(c,d,v); face(d,e,u,v); face(e,g,u); face(g,a,u);
  const pair=-19.12,door=-22.53,landing=H(90.61);
  kit.material='stone';
  stair.block(pair-1.61,pair+1.61,H(90.54),H(94.69),0,.09);
  shaped(stair,pair,[[1.83,H(94.68)],[0,H(95.42)]],0,.31);
  for(const u of [pair-.72,pair+.72]) {
    kit.material='glass';
    stair.panel(u-.49,u+.49,landing+.25,H(94.43),.12);
    kit.material='white';
    for(let i=-2;i<=2;i++)stair.block(u+i*.238-.024,u+i*.238+.024,landing+.25,H(94.43),.115,.155);
    for(let i=0;i<=8;i++)stair.block(u-.51,u+.51,landing+.25+i*.445,landing+.31+i*.445,.115,.159);
  }
  kit.material='stone';
  stair.block(door-.98,door+.98,landing,H(94.64),0,.1);
  kit.material='door';
  stair.panel(door-.8,door+.8,landing,H(93.49),.12);
  kit.material='glass';
  stair.panel(door-.8,door+.8,H(93.68),H(94.38),.12);
  kit.material='stone';
  const count=[22,9,2][detail];
  for(let i=0;i<count;i++){
    const low=H(slab),h=landing-(landing-low)*i/count;
    const a=1.04+6.32*i/count;
    stair.block(door-1.15,door+1.15,low,h,i?a-6.32/count:0,a);
    stair.block(door+1.15,door+1.39,low,h+.62,i?a-6.32/count:0,a);
  }
  kit.box(2.65,-16.4,H(77),H(slab),12.24,7.54);
  kit.material='white';
  kit.box(.62,-23.89,H(77),H(92.56),10.14,.19);
  kit.box(-9.46,-18.68,H(77),H(87.36),.16,5.2);
  rail(east,-23.85,-13.6,H(87.36),1.27,.05,'iron',detail,false);

  // Portal: an open iron grille in front of the courtyard.
  const centre=-11.74,b=H(slab);
  kit.material='white';
  east.block(-13.65,-9.6,b+3.47,H(95.03),-.4,0);
  facade(kit,l+.4,0,1,0).panel(9.6,13.65,b+3.47,H(95.03),0);
  for(const s of [-1,1]) {
    const u=centre+s*1.52;
    east.block(u-.39,u+.39,H(77),b+3.5,-.4,.03);
    kit.material='stone';
    east.block(u-.14,u+.14,b,b+3.47,-.39,.17);
    kit.material='white';
  }
  kit.material='stone';
  east.block(centre-1.61,centre+1.61,b+3.35,b+3.59,-.34,.27);
  shaped(east,centre,[[1.69,b+3.58],[0,b+4.86]],-.04,.24);
  for(const u of [centre-1.4,centre,centre+1.4]) {
    const p=east.at(u,0,.19);
    finial(kit,p.x,p.z,u===centre?b+4.86:b+3.81,.89,detail);
  }
  rail(east,centre-1.14,centre+1.14,b,3.41,0,'iron',detail,false);
  kit.material='iron';
  for(const t of [.43,2.48,2.91])east.block(centre-1.12,centre+1.12,b+t,b+t+.06,-.04,.05);
  if(!detail) {
    east.block(centre+.58,centre+1.61,b+3.07,b+3.16,0,.92);
    east.block(centre+.54,centre+.62,b+2.86,b+3.16,.77,.85);
    kit.box(l-.81,centre+.58,b+2.46,b+2.86,.19,.19);
    kit.material='glass';
    kit.box(l-.81,centre+.58,b+2.53,b+2.8,.198,.198);
  }
  kit.material='stone';
  steps(east,centre,1.21,b,land,detail,{landing:.25,run:.26,spread:false});
};
