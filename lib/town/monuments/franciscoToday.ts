import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder } from '../build.ts';
import {
  crossOn, facade, finial, footOf, front, ledge, pilaster, ring,
  shaped, steps, v3, window, wing, within, type Detail, type Ground,
  type MeshKit, type Skin
} from './modernParts.ts';

// 138, 35, 1028. Origin along the east front, not the centre of the nave.
// Dossier 52: SIPA 4240, Marburg 81/82, the 1990s survey and CMC/DGT.
const white:Skin={wall:'white',trim:'stoneOld',roof:'tile'};
const up=v3(0,1,0);

function church(k:MeshKit,g:Ground,d:Detail,year:number) {
  const nave=[-1.7,-43.5,23.5,-2] as const; // (its roof ends behind the river front)
  const f=facade(k,10.9,-.35,0,1), foot=footOf(g,nave);
  wing(k,{box:nave,eaves:14.42,rise:7.1,along:'z',roof:'gable',skin:white,
    rows:[window(10,2.4,.74,{bars:[2,4]})],step:6.4,cellar:false,
    hide:'f',faces:{b:[]},leave:(face,u)=>face==='r' && u>9},g,d);
  wing(k,{box:[2.6,-54.8,20.25,-43.42],eaves:15.61,rise:5.12,along:'z',roof:'gable',
    hide:'f',skin:white,rows:[window(10.2,2.6,.68,{bars:[2,3]})],step:5.6,cellar:false},g,d);
  wing(k,{box:[8.3,-58.85,16.15,-54.72],eaves:13.6,rise:1.55,
    hide:'f',skin:white,roof:'gable',cellar:false},g,d);
  riverFront(k,f,g,foot,d,year);
  // The bell wall behind the joint with the long range: one arch under a gable, 4 m wide and 1.7 m thick (laser survey, Biel books-24).
  const wall=facade(k,21.1,-11.35,0,1),gable=[[1.95,13.5],[1.95,22],[0,23.9]] as const;
  k.material='white';shaped(wall,0,gable,-1.7,0,true);
  for(const face of [wall,facade(k,21.1,-13.05,0,-1)]){
    const arch={u:0,half:.8,y0:17.9,spring:20.3,rise:.8};
    k.material='dark';if(d<2)face.fill(arch,.05,d?4:8);else face.panel(-.8,.8,17.9,20.9,.05);
    k.material='stoneOld';if(d<2){face.surround(arch,.25,.12,d?4:8);face.block(-2.15,2.15,17.3,17.6,0,.2);}
  }
  if(d<2)for(const u of [-1.7,0,1.7])finial(k,21.1+u,-12.2,u?22.1:23.8,1.3,d);
}

/**
 * The front to the river, the same on Laurent's plate of 1869, on Marburg's of 1955-75 and in 2025. Width and axes off the survey gaps1-536; the cornices, turrets
 * and the ridge off the laser of 2024; the rest off a photograph of August 2025 set on them (dossiers/sao-francisco, review of ticket 330).
 * The figures, the arms and the carving of the scrolls belong to the sculpture pass.
 */
function riverFront(k:MeshKit,f:ReturnType<typeof facade>,g:Ground,foot:number,d:Detail,year:number) {
  const X=10.9,Z=-.35,near=d===0,axes=[-8.8,-4.9,0,4.9,8.8],W=12.6,n=d===0?12:5;
  const flat=(u0:number,u1:number,y0:number,y1:number,o:number)=>near?f.block(u0,u1,y0,y1,0,o):f.panel(u0,u1,y0,y1,o); // a frame has edges only from near
  const openings=axes.map((u,i)=>({u,half:i===2?2.3:1.3,y0:.16,spring:i===2?4.6:3.05,rise:i===2?2.3:1.3}));
  if(d===2){k.material='white';f.panel(-W,W,foot,9.2,0);k.material=year===2026?'door':'dark';for(const o of openings)f.fill(o,.05,4);} // from afar the arches are only dark
  else{k.material='white';f.wall(-W,W,foot,9.2,openings,n,{depth:.8,reveal:'stoneOld',back:year===2026?'door':'dark'});}
  // two floors over the arches: three bays rise to the upper cornice, the outer two end under the scrolls. Every window stands over its arch;
  // 1.7, 2.5 and 1.6 m wide between the frames (gaps2-82, books-24 and world-208, measured on the axes of the arches)
  for(const [a,b,top,u,half] of [[-10.4,-7.2,14.3,-8.8,.79],[-6.85,-2.95,17.2,-4.9,.84],[-2.95,2.95,17.2,0,1.23],[2.95,6.85,17.2,4.9,.84],[7.2,10.4,14.3,8.8,.79]] as const) {
    const tall=top>15,row=tall?window(13.2,3,half,{deep:true,bars:[2,3]}):window(10.3,2.3,half,{deep:true,bars:[2,3]});
    front(f,a,b,9.2,top,[row],white,d,{n:1,cellar:false});
    if(d===2)continue;
    k.material='stoneOld';const h=half+.36,y1=tall?16.6:12.95;
    for(const t of [-1,1])flat(u+t*(half+.2)-.17,u+t*(half+.2)+.17,9.9,y1,.13);
    flat(u-h,u+h,y1-.35,y1,.15);flat(u-h,u+h,9.6,9.95,.15);if(tall)flat(u-h,u+h,12.75,13.1,.18);
  }
  k.material='white';for(const t of [-1,1])f.panel(t*7.025-.175,t*7.025+.175,9.2,17.2,0); // behind the outer piers
  // what stands over the nave has a back and sides of its own
  k.material='white';k.box(X,Z-1.45,14,17.2,7.2,.2,[false,false]);
  for(const t of [-1,1])k.quad(v3(X+t*7.2,14,Z),v3(X+t*7.2,14,Z-1.65),v3(X+t*7.2,17.2,Z-1.65),v3(X+t*7.2,17.2,Z),v3(t,0,0));
  shaped(facade(k,X,-2,0,1),0,[[12.6,14.3],[0,21.4]],-.1,0,true); // the nave's own gable under its roof
  k.material='stone';if(d<2)k.box(X,Z-.65,17.2,17.75,7.45,1.05,[true,false]);k.box(X,Z-.65,d<2?17.75:17.2,18.3,7.7,1.2,[true,true]);
  // the scrolls: a stone band falling from the cornice to the turret, white wall under it
  const outer=[[7.2,17.2],[7.75,16.95],[8.1,16.2],[8.55,15.6],[9.2,15.25],[9.8,15.15],[10.3,14.95]],inner=[[7.2,15.9],[7.6,15.3],[8,14.9],[8.5,14.58],[9,14.38],[9.6,14.3],[10.3,14.28]];
  for(const t of [-1,1]) {
    if(d===2){k.material='white';k.box(X+t*8.75,Z-.85,14.2,15.7,1.55,.85,[false,true]);}else for(let i=0;i+1<outer.length;i+=near?1:3){
      const j=Math.min(outer.length-1,i+(near?1:3)),[a,b]=[outer[i],outer[j]],[c,e]=[inner[i],inner[j]],p=(q:number[],o:number)=>f.at(t*q[0],q[1],o),low=(q:number[],o:number)=>f.at(t*q[0],14.2,o),back=f.out.clone().negate();
      k.material='stoneOld';k.quad(p(c,.12),p(e,.12),p(b,.12),p(a,.12),f.out);k.quad(p(a,.12),p(b,.12),p(b,-.5),p(a,-.5),up);k.quad(p(c,.12),p(e,.12),p(e,0),p(c,0),v3(0,-1,0));
      k.material='white';k.quad(low(c,0),low(e,0),p(e,0),p(c,0),f.out);k.quad(low(a,-.5),low(b,-.5),p(b,-.5),p(a,-.5),back);
    }
    if(d<2){k.material='stoneOld';k.quad(f.at(t*7.2,14.25,-.45),f.at(t*10.3,14.25,-.45),f.at(t*10.3,14.25,-1.7),f.at(t*7.2,14.25,-1.7),up);} // behind them, before the roof
    if(d<2)for(const [u,y,r] of [[7.85,16.3,.42],[9.55,14.98,.46]])for(const [q,o,m] of [[r,.2,'stone'],[r*.62,.23,'stoneOld'],[r*.3,.27,'stone']] as const){
      if(!near&&q!==r)continue;
      k.material=m;const c=near?14:4,rim=(i:number,o2:number)=>f.at(t*u+Math.cos(i/c*Math.PI*2)*q,y+Math.sin(i/c*Math.PI*2)*q,o2);
      k.fan(Array.from({length:c},(_,i)=>rim(i,o)),f.out);
      if(q===r)for(let i=0;i<c;i++){const h=(i+.5)/c*Math.PI*2;k.quad(rim(i,.1),rim(i+1,.1),rim(i+1,o),rim(i,o),f.at(Math.cos(h),Math.sin(h),0).sub(f.at(0,0,0)));}
    }
    // the corner: a block with twin piers, a turret with niches, a bent cap and a spire
    const x=X+t*11.525,z=Z-1.1;
    k.material='white';k.box(x,z,foot,d<2?13.6:14.3,1.425,1.4,[false,d===2]);if(d<2){k.material='stoneOld';k.box(x,z,13.6,13.95,1.5,1.5,[true,false]);k.box(x,z,13.95,14.3,1.68,1.68,[true,true]);}
    k.material='white';k.box(x,z,14.3,d<2?18.35:18.65,1.15,1.15,[false,false]);k.material='stoneOld';if(d<2)k.box(x,z,18.35,18.65,1.32,1.32,[true,true]);
    const r=Math.SQRT2;turned(k,x,z,d===2?[[1.2*r,18.65],[.7*r,19.7],[0,22.8]]:[[1.18*r,18.65],[1.14*r,19.05],[.98*r,19.4],[.76*r,19.6],[.76*r,20],[.62*r,20.05],[0,22.8]],4,Math.PI/4);
    if(d===2)continue;
    const face=facade(k,x,z+1.4,0,1),lift=facade(k,x,z+1.15,0,1);
    k.material='stoneOld';
    for(const u of [-.98,.98]){if(near){pilaster(face,u,.42,foot,8.9,.14,d);pilaster(face,u,.42,9.6,13.6,.14,d);}else face.block(u-.42,u+.42,foot,13.6,0,.14);}
    for(const [w,ny] of [[lift,1],[facade(k,x+1.15,z,1,0),0],[facade(k,x-1.15,z,-1,0),0]] as const){
      if(!near&&!ny)continue;
      k.material='stoneOld';for(const u of [-.9,.9])w.block(u-.25,u+.25,14.3,18.35,0,.07);if(near)w.block(-1.15,1.15,14.3,14.75,0,.09);
      if(near||ny)w.surround({u:0,half:.42,y0:15,spring:17.1,rise:.42},.12,.06,near?8:4);
      k.material='limeSmoke';w.fill({u:0,half:.42,y0:15,spring:17.1,rise:.42},.03,near?8:4);
    }
  }
  // the head: a wall drawn in by hollow curves, a gable, the niche
  k.material='stoneOld';shaped(f,0,d===2?[[5.25,18.3],[4.12,20],[4,23.5]]:[[5.25,18.3],[4.75,18.55],[4.4,19.1],[4.12,20],[4,21.2],[4,23.5]],-1.3,0,true);
  k.material='stone';k.box(X,Z-.65,23.3,23.9,4.35,.95,[true,true]);
  k.material='white';shaped(f,0,[[4.35,23.9],[0,26.42]],-1.3,.05,true);
  k.material='stoneOld';for(const t of [-1,1])k.quad(f.at(t*4.5,23.88,.32),f.at(0,26.5,.32),f.at(0,26.5,-1.6),f.at(t*4.5,23.88,-1.6),up);
  const under=d===2?[4.5,23.88,26.5]:[4.1,23.9,26.2];for(const t of [-1,1])k.quad(f.at(t*under[0],under[1],.32),f.at(0,under[2],.32),f.at(0,under[2],-1.6),f.at(t*under[0],under[1],-1.6),v3(0,-1,0));
  if(d===2)return;
  for(const o of [.32,-1.6])for(const t of [-1,1])k.quad(f.at(t*4.5,23.88,o),f.at(0,26.5,o),f.at(0,26.2,o),f.at(t*4.1,23.9,o),o>0?f.out:f.out.clone().negate());
  k.material='white';f.panel(-2.55,2.55,18.6,23.1,.03);
  k.material='stoneOld';for(const u of [-3.45,3.45])f.block(u-.42,u+.42,18.3,23.3,0,.12);
  const niche={u:0,y0:18.7,spring:21.5,rise:1.5,half:1.5}; // 3 m wide on books-24 and world-208
  k.material='limeSmoke';f.fill(niche,.05,near?12:5);k.material='white';f.surround(niche,.2,.16,near?12:5);
  k.material='stone';f.block(-1.75,1.75,18.4,18.7,0,.6);f.block(-.55,.55,18.7,19.5,.05,.4);
  if(near){k.material='iron';for(let i=0;i<=10;i++)f.block(-1.6+i*.32-.015,-1.6+i*.32+.015,18.7,19.75,.5,.53);f.block(-1.6,1.6,19.75,19.79,.49,.54);}
  // the seats of the two friars, the cross on its ball
  k.material='stoneOld';for(const t of [-1,1]){k.box(X+t*6.7,Z-.4,18.3,19.35,.42,.42,[false,false]);k.box(X+t*6.7,Z-.4,19.35,19.6,.52,.52,[true,true]);}
  turned(k,X,Z-.65,[[.75,26.1],[.68,26.6],[.4,26.95],[0,27.05]],near?10:6);crossOn(f,0,26.9,2.9,-.65,d);
  // the order of the two floors
  k.material='stone';
  for(const u of [-6.75,-2.95,2.95,6.75]){pilaster(f,u,.42,.12,8.9,.3,d);pilaster(f,u,.4,9.6,17.2,.28,d);}
  ledge(f,-10.1,10.1,8.9,9.6,.42,d);
  for(const t of [-1,1])k.box(X+t*11.525,Z-1.1,8.9,9.6,1.7,1.7,[true,true]);
  for(let i=0;i<5;i++){k.material='stoneOld';f.surround(openings[i],.24,.13,n);if(i===2)continue;const u=axes[i];flat(u-.95,u+.95,5.4,8.2,.12);k.material='white';f.panel(u-.72,u+.72,5.65,7.95,.13);}
  k.material='paving';steps(f,0,11.86,.16,g,d,{landing:1.83,run:.34});
}

function court(k:MeshKit,g:Ground,d:Detail,year:number) {
  const today=year===2026,e=today?12.48:13.5;
  const cells=[window(1.42,1.43,.58,{bars:[2,2]}),window(5.55,1.82,.64),
    window(10.25,1.7,.58,{bars:[2,3]})];
  wing(k,{box:[23.5,-10.51,57.49,-.35],eaves:13.56,rise:3.37,roof:'gable',along:'x',
    skin:white,step:4.15,rows:cells,hide:today?undefined:'f',faces:{l:[],r:[]},bands:[[4.57,.26,.12],[9.48,.26,.12]]},g,d);
  ring(k,{box:[57.14,-55.47,114.73,-.35],court:[74.95,-39.76,98.61,-16.31],
    eaves:e,rise:17.2-e,skin:white,step:4.1,rows:cells,hide:today?undefined:'f',leave:today?(face,u)=>face==='l'&&u>16:undefined,
    arcades:d===2?[]:[{step:4,w:1.46,spring:2.55,rise:1.46,top:4.85,deep:3}], // from afar the walk of the closed court is out of sight
    inner:cells.slice(1),bands:[[4.56,.26,.12],[9.48,.26,.12]],quoins:.75},g,d);
  if(!today)oldFront(k,g,d);
  // Raised transverse pitch along the north side and the walk beside the lawn.
  const corner=(x:number,z:number,y:number)=>v3(x,y,z);
  k.material='tile';
  // Its inner edge lies on the roof of the ring, so nothing stands open under it.
  const low=e+(17.2-e)*.158;
  for (const [x,xr,xi] of [[56.69,66.05,73.6],[115.18,106.67,99.9]]) {
    const b=corner(xr,-49.3,18.23), c=corner(xr,-42.25,17.2);
    k.tri(corner(x,-55.92,e),b,c,up);
    k.tri(b,c,corner(xi,-41,low),up);
  }
  k.quad(corner(56.69,-55.92,e),corner(115.18,-55.92,e),corner(106.67,-49.3,18.23),corner(66.05,-49.3,18.23),up);
  k.quad(corner(73.6,-41,low),corner(99.9,-41,low),corner(106.67,-49.3,18.23),corner(66.05,-49.3,18.23),up);
  // Roof lights and small stacks of the works finished in 2016.
  if(today&&d<2) {
    for(const [x,z,w,l,side] of [[60.91,-34.8,2.16,5.42,1],[111.51,-8.66,1.53,8.41,-1]]){
      const point=(u:number,v:number,dy:number)=>{
        const px=x+u;
        const y=12.48+4.72*(side===1?(px-56.69)/9.355:(115.18-px)/8.51);
        return corner(px,z+v,y+dy);
      };
      for (const a of [0,.14]) {
        k.material=a?'glass':'stone';
        const u=w/2-a,v=l/2-a;
        k.quad(point(-u,-v,.06+a*.1),point(u,-v,.06+a*.1),point(u,v,.06+a*.1),point(-u,v,.06+a*.1),up);
      }
    }
    for(const [x,z] of [[81.7,-40.2],[92.3,-40.2],[81.7,-15.86],[92.3,-15.86],
      [74.5,-32.3],[74.5,-22.3],[99.1,-32.3],[99.1,-22.3]]){
      k.material='white'; k.box(x,z,12.33,13.52,.18,.18);
      k.material='stone';k.box(x,z,13.52,13.67,.24,.24);
    }
  }
  if(today){
  wing(k,{box:[26.22,-54.68,54.29,-43.52],eaves:10.01,rise:0,roof:'flat',
    parapet:.19,skin:{...white,roof:'gravel'},rows:cells.slice(0,2),step:4.33},g,d);
  if(d<2)for(const x of [28.85,39.35]){
    k.material='stone';k.box(x,-52.36,9.94,10.91,.73,1.12);
    k.material='tile';k.box(x,-52.36,10.91,11.08,.82,1.23);
  }
  }else{
    // No range between the church and the cloister here: the mill's plan of 1939 and Gröer's show an open yard.
    {
      // The kitchen's flue on the back range: a square foot and a white pyramid (1860 portugal-592, Laurent 1869, Biel books-24, the mill's air views portugal-400 and 567).
      // Three sight lines meet at x 70…71, z −48. The factory's own stack belongs to another entry.
      k.material='white';k.box(70.5,-48.5,13,18.6,2,2);
      turned(k,70.5,-48.5,[[1.65*Math.SQRT2,18.6],[.5*Math.SQRT2,24.6]],4,Math.PI/4);
      if(d<2){k.material='stoneOld';k.box(70.5,-48.5,18.45,18.75,2.15,2.15);k.box(70.5,-48.5,24.5,24.8,.6,.6);}
    }
  }
  k.material='paving'; k.box(40.21,-27.1,-.72,.08,16.5,16.44);
  if(!today)return; // the lawn, the basin and the three long steps came with the works finished in 2016: on the mill's plan of 1939 sheds and tanks stand here
  k.material='green'; k.box(40.18,-29.45,.08,.14,13.62,11.94);
  if(d<2){
    k.material='stone';
    turned(k,40.13,-28.22,[[1.21,.12],[1.21,.33],[.92,.34],[.92,1.01],[1.06,1.03],[1.06,1.16]],16);
    for(let i=0;i<3;i++) k.box(40.19,-11.62-1.47*i,.07,.63-.17*i,15.36,.74);
  }
}

/** The river front before the works of our century: one line of eaves, small cells, and on three axes tall windows one over another. */
function oldFront(k:MeshKit,g:Ground,d:Detail){
  const x0=23.5,x1=114.73,top=13.5,f=facade(k,0,-.35,0,1),foot=footOf(g,[x0,-10,x1,-.35]);
  const cells=[window(1.42,1.43,.5,{bars:[2,2]}),window(5.55,1.75,.52,{bars:[2,3]}),window(10.4,1.6,.52,{bars:[2,3]})];
  const large=[window(.9,2.1,.8,{bars:[2,3]}),window(5.2,2.4,.8,{bars:[2,4]}),window(10.1,2.3,.8,{bars:[2,4]})];
  const tall=[window(.7,2.9,.95,{bars:[3,4]}),window(5,3.4,.95,{bars:[3,5]}),window(9.85,3.1,.95,{bars:[3,5]})];
  const parts:[number,number,typeof cells,number][]=[[x0,32.6,large,2],[32.6,36.2,cells,1],[36.2,40.8,tall,1],[40.8,69.2,cells,7],
    [69.2,73.8,tall,1],[73.8,104.4,cells,7],[104.4,109,tall,1],[109,x1,cells,1]];
  for(const [a,b,rows,n] of parts)front(f,a,b,foot,top,rows,white,d,{n,cellar:false,far:n>1?3:1});
  if(d<2){
    k.material='stoneOld';
    for(const y of [4.57,9.48])ledge(f,x0,x1,y,y+.26,.12,d);
    ledge(f,x0,x1,top-.42,top,.25,d);
    f.block(x1-.75,x1,foot,top-.4,0,.06);
  }
}

// The friars' house and their church are two buildings side by side and two entries in data/monuments.json, each with its own share of triangles.
export const francisco:Builder=(kit,it,land,detail,year=2026)=>within(kit,{u:58,v:0,nx:0,nz:1,size:it.size},land,(own,g)=>court(own,g,detail,year));
export const franciscoChurch:Builder=(kit,it,land,detail,year=2026)=>within(kit,{u:10.9,v:0,nx:0,nz:1,size:it.size},land,(own,g)=>church(own,g,detail,year));
