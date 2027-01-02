import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Look } from './houses.ts';
import { dress } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { balcony, rail, type Draw } from './queiros596.ts';
import { sheet, type Wall } from './seaSheet.ts';

// Rua Santa Comba, 2026. Street View January 2022 and DGT 2024.
// Heights above sea level. See dossiers/today/rua-santa-comba/595.md.
const seven=1866894747, yard=836304780, green=1767068405, tan=7835271;
const nine=716331085, pale=1217973990, whiteShed=286515934, longShed=442698796;
const eleven=1993559714, flatWing=158471962, redWing=1741813399, pink=339241716, court=1824360646;
const tiledWing=489314949, thirteen=534417371, white26=1459983604, leanTo=77064129;
const fifteen=1853274361, rose28=1771912426, whiteWing=2064363428, corner=881261330, deck=136388707;
export const comba595Seeds=new Set([seven,yard,green,tan,nine,pale,whiteShed,longShed,eleven,flatWing,redWing,pink,court,tiledWing,thirteen,white26,leanTo,fifteen,rose28,whiteWing,corner,deck]);
const finish={wide:.055,deep:.13,frame:'white',band:'white',wall:'white'};

function cover({kit,v,detail}:Draw,f:Wall,a:number,b:number,y:number,out:number,fall:number) {
  const at=(u:number,z:number,h:number)=>{
    const [x,t]=f.point(u,z);
    return new Vector3(x,v(h),t);
  };
  const top=(l:number,r:number,h:number)=>[at(l,-.035,h),at(r,-.035,h),at(r,out,h-fall),at(l,out,h-fall)];
  kit.material='tile';
  kit.loft(top(a,b,y-.11),top(a,b,y),[true,true]);
  if(detail===0) {
    kit.material='tilePale';
    const n=Math.ceil((b-a)/.19);
    for(let i=0;i<n;i++) {
      const u=a+(i+.5)*(b-a)/n;
      kit.loft(top(u-.036,u+.036,y-.01),top(u-.024,u+.024,y+.03),[true,true]);
    }
  }
}

// The pair of triangular outlets is cut through both ends of a
// single white stack at the eave of nº 7 and nº 11.
function doubleStack({kit,f,v}:Draw,axis:number,eave:number,top:number) {
  kit.material='white';
  for(const [a,b] of [[0,axis-.48],[axis+.48,f.l]])f.block(a,b,v(eave-.18),v(eave-.09),0,.19);
  f.slab(axis-.48,axis+.48,v(eave-.24),v(top-.49),-.7,.21);
  for(const mid of [axis-.25,axis+.25]) {
    const gable=(a:number,y:number)=>[mid-a,mid+a].flatMap((u,i)=>(i?[.21,-.7]:[-.7,.21]).map(dist=>{
      const [x,z]=f.point(u,dist);
      return new Vector3(x,v(y),z);
    }));
    kit.loft(gable(.248,top-.495),gable(.025,top),[true,true]);
    kit.material='dark';
    for(const depth of [.215,-.705]) {
      const vent=(u:number,y:number)=>{
        const [x,z]=f.point(u,depth);
        return new Vector3(x,v(y),z);
      };
      const sign=depth>0?1:-1;
      kit.fan([vent(mid-.166,top-.45),vent(mid+.166,top-.45),vent(mid,top-.10)],new Vector3(sign*f.n[0],0,sign*f.n[1]));
    }
    kit.material='white';
  }
}

function cottage(h:House) {
  const entry=2.38;
  const shade=(u:number,drop:number)=>roll(u,.515,115.19,116.49,drop,{rollerFinish:'stoneBuff',rollerSlit:'limeGrey'});
  const front=[shade(.97,.19),boards(entry,.44,116.51,'white',{walk:'stone',pedestrian:true,raisedEntry:true,y0:114.34}),shade(5.06,.41),shade(7.05,.32)];
  return sheet(h,[116.93],{0:front,1:[],2:[],3:[]},finish,d=>{
    const {kit,f,v}=d;
    kit.material='glass';
    f.panel(entry-.33,entry+.33,v(115.17),v(116.38),-.076);
    kit.material='white';
    for(const mid of [entry-.11,entry+.11])f.block(mid-.018,mid+.018,v(115.15),v(116.4),-.08,-.053);
    for(const o of front)if(o.pane!=='door') {
      kit.material='stoneBuff';
      f.block(o.u-.51,o.u+.51,v(116.37),v(116.48),-.045,.065);
    }
    doubleStack(d,3.32,116.93,119.53);
    kit.material='stone';
    f.block(entry-.53,entry+.53,v(113.96),v(114.34),0,.37);
    f.block(entry-.53,entry+.53,v(113.96),v(114.19),.37,.79);
    kit.material='white';
    for(const [a,b] of [[.02,entry-.52],[entry+.52,f.l-.02]]) {
      f.block(a,b,v(113.85),v(114.95),.71,.85);
      f.block(a,b,v(114.95),v(115.01),.68,.88);
    }
    f.slab(entry-.512,entry+.512,v(114.21),v(115.01),.735,.785);
    // The wider gate ends at the stone post before nº 9.
    for(const a of [f.l, f.l+1.655]) {
      f.slab(a,a+1.64,v(114.16),v(115.31),.72,.79);
      if(!d.detail)for(let i=0;i<18;i++)f.block(a+i*.091,a+i*.091+.028,v(114.17),v(115.29),.79,.815);
    }
  });
}

// The two gates open at opposite ends. Leave the stair well out of
// the raised terrace. No solid slab across the flight or the landing.
function garden(d:Draw,right:boolean,base:number,level:number,fenced=true,slopes?:[number,number]) {
  const {kit,f,v}=d;
  const a=0,b=f.l-(right?.24:0),l=b-a;
  const span=(lo:number,hi:number):[number,number]=>right?[b-hi,b-lo]:[a+lo,a+hi];
  // Extend the party lines along the bisectors of the fronts. At
  // the far right the neighbouring house already reaches the road.
  const [leftSlope,rightSlope]=slopes??(right?[-.0545,0]:[.0579,.0545]);
  const shift=(u:number,z:number)=>u+z*(leftSlope*(1-u/l)+rightSlope*u/l);
  const box=(lo:number,hi:number,y:number,p:number,q:number,low=base-.29)=>{
    const [x,t]=span(lo,hi);
    const ring=(h:number)=>[[x,p],[x,q],[t,q],[t,p]].map(([u,z])=>{
      const [a,b]=f.point(shift(u,z),z);
      return new Vector3(a,v(h),b);
    });
    kit.loft(ring(low),ring(y),[true,true]);
  };
  kit.material='stone';
  box(0,l,level,0,1.29);
  box(3.12,l,level,1.29,2.38);
  box(0,1.06,base,1.29,2.45);
  const steps=Math.round((level-base)/.164);
  for(let i=0;i<steps;i++)box(1.06+2.06*i/steps,1.06+2.06*(i+1)/steps,base+(level-base)*(i+1)/steps,1.29,2.38);
  kit.material='white';
  const coping=level+(fenced?.24:.01);
  box(1.06,l,coping,2.31,2.46);
  box(0,.1,level+.24,1.29,2.46);
  kit.material='stoneOld';
  box(1.06,l,coping+.07,2.29,2.48,coping);
  const iron=right?'gateGreen':'iron';
  const fence=(a:number,b:number,y:number,high:number)=>{
    const [x,t]=span(a,b);
    rail(d,shift(x,2.38),shift(t,2.38),y,2.38,iron,high);
  };
  if(fenced)fence(1.06,l,coping+.07,.67);
  fence(.12,1.04,base+.015,1.21);
  for(const u of [.1,1.06])box(u-.035,u+.035,base+1.25,2.34,2.43,base);
}

function pair(h:House) {
  const white=h.seed===green, entry=white?4.03:4.15, left=1.6,right=6.54;
  const top=white?121.38:121.44, upper=118.62, threshold=white?115.47:115.6;
  const shade=(u:number,low:number,head:number,drop:number)=>roll(u,.705,low,head,drop,
    {rollerFinish:white?'sheetGrey':'white',rollerSlit:white?'iron':'limeGrey'});
  const front=[shade(left,116.35,117.8,.9),
    boards(entry,.49,117.8,'timber',{raisedEntry:true,pedestrian:true,y0:threshold,walk:'stone'}),
    shade(right,116.35,117.8,.89),shade(left,119.43,120.84,.85),shade(right,upper+.045,120.84,.95)];
  return sheet(h,[upper,top],{0:front},{...finish,wall:white?'white':'stoneBuff'},d=>{
    const {kit,f,v,side}=d;
    balcony(d,right-1.08,right+1.08,upper+.035,.72,'white','iron',.88);
    garden(d,white,white?114.38:114.27,white?115.30:115.26,white);
    kit.material='stoneOld';
    f.block(entry-.81,entry+.81,v(115.24),v(threshold),0,.76);
    if(!white)f.block(entry-.81,entry+.81,v(115.24),v(threshold-.17),.76,1.05);
    kit.material='white';
    for(const u of [0,f.l-.2])f.block(u,u+.2,v(115.25),v(top-.15),0,.041);
    for(const o of front)if(o.pane!=='door')f.block(o.u-o.half-.09,o.u+o.half+.09,v(o.y1),v(o.y1+.22),0,.1);
    f.block(0,f.l,v(top-.22),v(top-.13),0,.22);
    if(white) {
      cover(d,f,.5,entry+1.01,118.58,1.23,.36);
      kit.material='white';
      f.block(.68,.9,v(115.29),v(118.2),.93,1.15);
      kit.material='gateGreen';
      f.block(0,f.l,v(top-.13),v(top-.04),.13,.26);
      f.block(f.l-.28,f.l-.18,v(115.29),v(top-.07),.05,.16);
    } else {
      kit.material='glass';
      f.panel(entry-.09,entry+.09,v(116.02),v(117.69),-.067);
      cover(d,f,entry-.89,entry+.89,118.51,.91,.3);
      kit.material='timber';
      for(const u of [entry-.75,entry+.68])f.block(u,u+.08,v(118.03),v(118.17),0,.78);
    }
    const rear=side(2);
    cover(d,rear,.12,white?rear.l-.14:3.58,119.2,1.8,.78);
  });
}

function byPassage(h:House) {
  const entry=6.01,windows=[1.49,3.8,7.77];
  const shade=(u:number,half:number,y:number,top:number,drop:number)=>roll(u,half,y,top,drop,
    {rollerFinish:'white',rollerSlit:'limeGrey',pane:'casement'});
  const front=[...windows.map(u=>shade(u,.52,115.33,116.43,.37)),
    boards(entry,.46,116.43,'white',{pedestrian:true,raisedEntry:true,y0:114.24,walk:'stone',recess:.27}),
    shade(1.86,.72,117.73,119.46,.46),shade(7.13,.72,117.73,119.46,.39)];
  return sheet(h,[117.26,120.58],{0:front,1:[],5:[]},{...finish,wide:.115},d=>{
    const {kit,f,v}=d;
    kit.material='white';
    f.block(0,f.l,v(120.29),v(120.42),0,.62);
    for(const o of front)if(o.pane!=='door')f.block(o.u-o.half-.09,o.u+o.half+.09,v(o.y1),v(o.y1+.16),0,.074);
    for(const u of [.05,f.l-.12])f.block(u,u+.075,v(114.07),v(120.4),.045,.13);
    const point=(u:number,height:number,z:number)=>{
      const [x,t]=f.point(u,z);
      return new Vector3(x,v(height),t);
    };
    // The bowed guards are fixed to the jambs. There is no balcony slab.
    kit.material='gateGreen';
    for(const x of [1.86,7.13]) {
      for(const [y,z] of [[117.68,.23],[118.5,.15]])f.block(x-.89,x+.89,v(y),v(y+.035),z,z+.035);
      const n=d.detail?6:12;
      for(let i=0;i<=n;i++) {
        const u=x-.85+i*1.7/n;
        const path=[[117.7,0],[117.66,.25],[117.84,.32],[118.4,.15],[118.53,.17],[118.49,0]];
        for(let j=1;j<path.length;j++) {
          const [a,b]=path[j-1],[c,e]=path[j];
          kit.beam(point(u,a,b),point(u,c,e),.024,.024,new Vector3(f.n[1],0,-f.n[0]));
        }
      }
    }
    cover(d,f,entry-.89,entry+.89,116.96,1.08,.32);
    kit.material='stone';
    f.block(entry-.56,entry+.56,v(113.98),v(114.24),0,.42);
    for(const [a,b] of [[0,entry-.52],[entry+.52,f.l]]) {
      kit.material='stoneOld';
      f.block(a,b,v(113.8),v(114.89),1.31,1.47);
      for(const u of [a,b-.19])f.block(u,u+.19,v(113.8),v(115.24),1.27,1.51);
      rail(d,a+.18,b-.18,114.89,1.39,'gateGreen',.3);
    }
    rail(d,entry-.5,entry+.5,114.22,1.39,'gateGreen',.95);
  });
}

function paleHouse(h:House) {
  const entry=4.07,upper=118.56;
  const shade=(u:number,low:number,head:number,drop:number)=>roll(u,.66,low,head,drop,
    {rollerFinish:'white',rollerSlit:'limeGrey',pane:'casement'});
  const front=[shade(1.52,116.51,117.81,.69),
    boards(entry,.485,117.81,'white',{raisedEntry:true,pedestrian:true,y0:115.61,walk:'stone'}),
    shade(6.6,116.51,117.81,.62),shade(1.52,119.48,120.8,.1),shade(6.6,upper+.045,120.8,.43)];
  return sheet(h,[upper,121.43],{0:front},{...finish,wall:'limeBlush'},d=>{
    const {kit,f,v}=d;
    balcony(d,5.63,7.57,upper+.035,.66,'stoneOld','iron',.88);
    garden(d,false,114.02,115.10,true,[.021,-.0579]);
    kit.material='brickRose';
    for(let i=0;i<3;i++)f.block(entry-.69,entry+.69,v(115.08),v(115.61-i*.17),0,.54+i*.28);
    kit.material='iron';
    for(const u of [entry-.67,entry+.64]) {
      for(const [depth,y] of [[.06,115.61],[.52,115.61],[.8,115.44],[1.08,115.27]]) {
        f.block(u,u+.03,v(y),v(y+.78),depth-.015,depth+.015);
      }
      const at=(z:number,y:number)=>{const [x,t]=f.point(u,z);return new Vector3(x,v(y),t)};
      f.block(u,u+.03,v(116.36),v(116.4),0,.52);
      kit.beam(at(.52,116.38),at(1.08,116.04),.04,.04,new Vector3(f.n[1],0,-f.n[0]));
    }
    cover(d,f,entry-.89,entry+.89,118.42,.91,.32);
    kit.material='timber';
    for(const u of [entry-.78,entry+.7])f.block(u,u+.08,v(117.94),v(118.12),0,.73);
    kit.material='white';
    for(const u of [0,f.l-.12])f.block(u,u+.12,v(115.07),v(121.35),0,.07);
    f.block(0,f.l,v(121.19),v(121.3),0,.28);
    cover(d,d.side(2),.14,4.35,119.06,1.86,.54);
  });
}

function timberCottage(h:House) {
  const entry=2.49,axes=[1.11,5.08,7.03];
  const front=[...axes.map(u=>w(u,.49,114.97,116.11,{frame:'timberHoney'})),
    boards(entry,.455,116.13,'timberHoney',{raisedEntry:true,y0:114.11,walk:'stone',pedestrian:true})];
  return sheet(h,[116.66],{0:front,1:[]},{...finish,wide:.115,band:'stoneBuff',frame:'timberHoney'},d=>{
    const {kit,f,v}=d;
    doubleStack(d,3.55,116.84,119.16);
    kit.material='stoneBuff';
    for(const [a,b] of [[0,entry-.46],[entry+.46,f.l]])f.block(a,b,v(113.72),v(114.88),0,.025);
    const end=d.side(1);
    end.block(0,end.l,v(113.7),v(114.64),0,.022);
    kit.material='timberHoney';
    for(const u of axes) {
      for(const x of [u-.24,u+.24])f.block(x-.014,x+.014,v(114.98),v(116.1),-.11,-.077);
      for(const y of [115.25,115.53,115.81])f.block(u-.47,u+.47,v(y),v(y+.028),-.11,-.077);
    }
    // Two small half-round lights above the panelled leaves.
    for(const x of [entry-.19,entry+.19]) {
      const arc=(a:number)=>{
        const [px,pz]=f.point(x+.159*Math.cos(a),-.061);
        return new Vector3(px,v(115.79+.18*Math.sin(a)),pz);
      };
      kit.material='glass';
      kit.fan(Array.from({length:11},(_,i)=>arc(Math.PI*i/10)),new Vector3(f.n[0],0,f.n[1]));
      kit.material='timber';
      for(const y of [114.24,114.99])for(const u of [x-.13,x+.13])f.block(u-.014,u+.014,v(y),v(y+.62),-.11,-.08);
    }
    cover(d,f,entry-.83,entry+.83,116.59,1.04,.39);
    kit.material='timber';
    for(const u of [entry-.69,entry+.69]) {
      const at=(z:number,y:number)=>{const [x,t]=f.point(u,z);return new Vector3(x,v(y),t)};
      f.block(u-.047,u+.047,v(115.76),v(116.33),0,.09);
      kit.beam(at(.06,115.84),at(.77,116.22),.078,.078,new Vector3(f.n[1],0,-f.n[0]));
    }
    kit.material='stone';
    f.block(entry-.54,entry+.54,v(113.85),v(114.11),0,.41);
    const endGate=f.l+.79;
    for(const [a,b] of [[0,entry-.5],[entry+.5,endGate-.48]]) {
      kit.material='stoneOld';
      f.block(a,b,v(113.69),v(114.78),1.3,1.45);
      for(const u of [a,b-.18])f.block(u,u+.18,v(113.69),v(115.14),1.28,1.48);
      rail(d,a+.18,b-.18,114.78,1.38,'white',.31);
    }
    kit.material='white';
    f.slab(entry-.48,entry+.48,v(114.02),v(115.05),1.34,1.4);
    f.slab(endGate-.46,endGate+.46,v(113.92),v(115.02),1.34,1.4);
    f.slab(f.l+.025,endGate+.46,v(113.93),v(115.88),-.79,-.72);
    kit.material='stoneOld';
    f.block(endGate+.46,endGate+.66,v(113.59),v(115.14),1.28,1.48);
  });
}

function roseHouse(h:House) {
  const entry=4.02,upper=117.14,wood='timberPale';
  const shade=(u:number,low:number,head:number,drop:number)=>roll(u,.78,low,head,drop,
    {rollerFinish:'timberWorn',rollerSlit:'timberDark',pane:'casement'});
  const front=[shade(1.47,114.96,116.24,.8),boards(entry,.47,116.24,'timber',{raisedEntry:true,y0:114.04,pedestrian:true,walk:'stone'}),
    shade(6.51,114.96,116.24,.73),shade(1.47,118.21,119.52,.82),shade(6.51,117.27,119.52,.41)];
  return sheet(h,[upper,120.23],{0:front},{...finish,wall:'pink',frame:wood,band:'stoneOld'},d=>{
    const {kit,f,v}=d;
    kit.material='timber';
    f.panel(5.75,7.27,v(117.27),v(118.25),-.054);
    for(const u of [5.82,6.51,7.16])f.block(u,u+.035,v(117.29),v(118.24),-.055,-.036);
    rail(d,5.65,7.37,117.25,.093,'iron',1.04);
    cover(d,f,3.08,4.96,116.68,.96,.32);
    kit.material='timber';
    for(const u of [3.2,4.74])f.block(u,u+.09,v(116.23),v(116.41),0,.79);
    kit.material='iron';
    for(const u of [.09,f.l-.18])f.block(u,u+.078,v(113.94),v(120.18),.025,.11);
    kit.material='stone';
    f.block(entry-.59,entry+.59,v(113.73),v(114.04),0,.36);
    f.slab(entry-.6,entry+.6,v(113.73),v(113.96),.36,2.52);
    for(const [a,b] of [[.06,entry-.64],[entry+.64,f.l-.06]]) {
      kit.material='white';
      f.block(a,b,v(113.6),v(114.86),2.34,2.5);
      f.block(a,b,v(114.86),v(114.92),2.31,2.53);
      kit.material='pink';
      const u=a<1?b-.18:a;
      f.block(u,u+.18,v(113.6),v(114.98),2.3,2.54);
    }
    kit.material='white';
    f.block(.04,.18,v(113.63),v(114.92),0,2.36);
    f.block(f.l-.18,f.l-.04,v(113.63),v(114.92),0,2.36);
    kit.material='iron';
    for(const x of [entry-.32,entry+.32]) {
      const y=(i:number)=>115.04+.095*Math.sin(Math.PI*i/7);
      for(let i=0;i<8;i++) {
        const u=x-.302+i*.086;
        f.block(u,u+.02,v(113.99),v(y(i)),2.41,2.44);
        if(i<7)f.block(u,u+.087,v(y(i)-.03),v(y(i)+.016),2.4,2.45);
      }
      f.block(x-.3,x+.3,v(114.01),v(114.06),2.4,2.45);
    }
  });
}

// Brackets run back from the projecting rafters to the wall.
function brackets({kit,f,v}:Draw,axes:number[],y:number,out:number,colour:string) {
  kit.material=colour;
  for(const u of axes) {
    const at=(d:number,h:number)=>{
      const [x,z]=f.point(u,d);
      return new Vector3(x,v(h),z);
    };
    f.block(u-.036,u+.036,v(y-.49),v(y+.19),0,.072);
    f.block(u-.04,u+.04,v(y),v(y+.095),0,out);
    kit.beam(at(.04,y-.46),at(out-.1,y+.02),.057,.057,new Vector3(f.n[1],0,-f.n[0]));
  }
}

function ochreCottage(h:House) {
  const entry=5.85,axes=[1.35,2.92,7.23];
  const front=[...axes.map(u=>roll(u,.46,114.89,116.04,.98,
    {rollerFinish:'white',rollerSlit:'limeGrey'})),
    boards(entry,.44,116.04,'timber',{raisedEntry:true,y0:113.96,walk:'stone',pedestrian:true})];
  return sheet(h,[116.7],{0:front,1:[],5:[]},{...finish,wide:.115,band:'limeHoney',deep:.19},d=>{
    const {kit,f,v}=d;
    doubleStack(d,4.09,116.72,119.21);
    for(const [a,b] of [[0,entry-.46],[entry+.46,f.l]]) {
      kit.material='limeHoney';
      f.block(a,b,v(113.76),v(114.88),0,.026);
      kit.material='stoneOld';
      f.block(a,b,v(113.54),v(113.96),.026,.045);
    }
    kit.material='limeHoney';
    const side=d.side(5);
    side.block(0,side.l,v(113.61),v(114.87),0,.023);
    for(const u of axes) {
      f.block(u-.58,u+.58,v(116.04),v(116.18),0,.043);
      for(const a of [u-.58,u+.46])f.block(a,a+.12,v(114.87),v(116.04),0,.043);
    }
    kit.material='limeGrey';
    f.block(4.01,4.17,v(114.9),v(115.95),.024,.045);
    kit.material='white';
    for(const u of axes)f.block(u-.45,u+.45,v(115.89),v(116.04),-.07,.084);
    kit.material='glass';
    f.panel(entry+.02,entry+.34,v(114.67),v(115.97),-.087);
    kit.material='timber';
    for(const y of [114.94,115.29,115.66])f.block(entry+.01,entry+.35,v(y),v(y+.035),-.087,-.048);
    for(const u of [3.41,3.57]) {
      kit.material='stone';
      f.slab(u-.054,u+.054,v(116.72),v(117.43),-.67,-.55);
      kit.material='iron';
      f.slab(u-.09,u+.09,v(117.42),v(117.49),-.70,-.52);
    }
    cover(d,f,5.21,7.96,116.51,.85,.25);
    brackets(d,[5.32,6.49,7.84],116.03,.76,'timberHoney');
    kit.material='stone';
    f.block(entry-.54,entry+.54,v(113.58),v(113.96),0,.55);
    f.block(entry-.54,entry+.54,v(113.58),v(113.84),.55,1.42);
    for(const [a,b] of [[.02,entry-.5],[entry+.5,f.l-.03]]) {
      kit.material='stoneOld';
      f.block(a,b,v(113.47),v(114.47),1.25,1.41);
      for(const u of [a,(a+b)/2,b-.15])f.block(u,u+.15,v(113.46),v(114.69),1.23,1.43);
      kit.material='limeGrey';
      f.block(a,b,v(114.58),v(114.61),1.31,1.35);
    }
    kit.material='white';
    f.slab(entry-.495,entry+.495,v(113.885),v(114.42),1.32,1.39);
    for(let i=0;i<8;i++)f.block(entry-.47+i*.13,entry-.44+i*.13,v(114.42),v(114.65),1.32,1.35);
    f.block(entry-.495,entry+.495,v(114.63),v(114.67),1.32,1.36);
  });
}

function whiteHouse(h:House) {
  const entry=3.94,top=117.14;
  const shade=(u:number,y:number,head:number,drop:number)=>roll(u,.805,y,head,drop,
    {frame:'timberHoney',rollerFinish:'white',rollerSlit:'limeGrey',pane:'casement'});
  const front=[shade(1.47,114.95,116.22,.96),boards(entry,.47,116.23,'timberDark',
    {raisedEntry:true,y0:114.08,pedestrian:true,walk:'stone'}),shade(6.39,114.95,116.22,.22),
    shade(1.47,118.16,119.46,.94),shade(6.39,117.22,119.46,.11)];
  return sheet(h,[top,120.24],{0:front},{...finish,band:'stoneBuff'},d=>{
    const {kit,f,v}=d;
    kit.material='timberHoney';
    f.panel(5.6,7.18,v(117.23),v(118.15),-.056);
    for(const u of [5.66,6.38,7.05])f.block(u,u+.04,v(117.24),v(118.16),-.062,-.026);
    rail(d,5.54,7.24,117.18,.104,'iron',.99);
    kit.material='timber';
    for(let i=0;i<4;i++)f.block(entry-.34,entry+.34,v(114.2+i*.46),v(114.55+i*.46),-.084,-.064);
    cover(d,f,2.76,5.03,116.62,.98,.3);
    brackets(d,[2.99,4.8],116.12,.84,'timber');
    kit.material='iron';
    for(const u of [.11,f.l-.2])f.block(u,u+.078,v(113.8),v(120.17),.025,.11);
    kit.material='stone';
    f.block(entry-.59,entry+.59,v(113.72),v(114.08),0,.36);
    f.block(entry-.62,entry+.62,v(113.64),v(113.99),.36,2.62);
    kit.material='white';
    for(const [a,b] of [[.02,entry-.64],[entry+.64,f.l-.08]]) {
      f.block(a,b,v(113.49),v(114.84),2.37,2.56);
      f.block(a,b,v(114.84),v(114.9),2.34,2.59);
      for(const u of [a,b-.18]) {
        f.block(u,u+.18,v(113.55),v(115),2.35,2.58);
        f.block(u-.022,u+.202,v(115),v(115.06),2.32,2.61);
      }
    }
    f.block(.02,.16,v(113.58),v(114.91),0,2.38);
  });
}

// The canopy extends from the tiled wing to the back wall. The
// window of the neighbouring court below it must remain unobstructed.
function courtyardWing(h:House) {
  return sheet(h,[116.64],{
    0:[boards(1.16,.5,115.51,'timber',{raisedEntry:true,y0:113.69})],
    1:[w(1.93,.66,114.39,115.64,{pane:'plain'})],
    2:[w(2.04,.66,114.39,115.64,{pane:'plain'})],3:[],4:[],5:[]
  },finish,({kit,side,v})=>{
    const f=side(1);
    const roof=(offset:number)=>[[2.16,-.04],[2.16,4.64],[3.82,4.57],[3.92,-.04]].map(([u,d])=>{
      const [x,z]=f.point(u,d);
      return new Vector3(x,v(116.75-.028*u+.007*d+offset),z);
    });
    kit.material='tile';
    kit.loft(roof(-.13),roof(0),[true,true]);
  });
}

function shutteredCottage(h:House) {
  const entry=2.36,axes=[4.84,6.69];
  const front=[w(1.02,.54,114.89,116.04,{frame:'white'}),
    boards(entry,.43,116.04,'timber',{raisedEntry:true,y0:114,pedestrian:true,walk:'stone'}),
    ...axes.map(u=>w(u,.47,114.89,116.04,{frame:'gateGreen'}))];
  return sheet(h,[116.8],{0:front,1:[],4:[]},{...finish,band:'limeHoney',wide:.088},d=>{
    const {kit,f,v}=d;
    doubleStack(d,3.38,116.8,119.18);
    const end=d.side(1);
    kit.material='limeHoney';
    for(const [a,b] of [[0,entry-.46],[entry+.46,f.l]])f.block(a,b,v(113.89),v(114.88),0,.022);
    end.block(0,end.l,v(113.89),v(114.88),0,.022);
    kit.material='stoneOld';
    end.block(0,end.l,v(113.22),v(113.93),0,.034);
    for(const u of [0,entry+.46])f.block(u,u?f.l:entry-.46,v(113.41),v(113.93),0,.034);
    kit.material='glass';
    f.panel(entry-.33,entry+.33,v(115.11),v(115.94),-.054);
    kit.material='timberHoney';
    for(const u of [entry-.31,entry+.02])for(const y of [114.1,114.42,114.74])
      f.block(u,u+.28,v(y),v(y+.255),-.08,-.053);
    kit.material='dark';
    f.block(3.3,3.46,v(115.23),v(116.02),.004,.012);
    const shutter=(a:number,b:number)=>{
      kit.material='gateGreen';
      f.slab(a,b,v(114.91),v(116.02),.05,.11);
      if(!d.detail) {
        kit.material='shutter';
        for(let i=0;i<13;i++)f.block(a+.04,b-.04,v(114.99+i*.074),v(115.017+i*.074),.11,.132);
      }
    };
    for(const u of axes){ shutter(u-.47,u-.012);shutter(u+.012,u+.47); }
    shutter(.07,.46);
    shutter(1.58,1.9);
    kit.material='gateGreen';
    f.block(0,f.l,v(116.62),v(116.71),.12,.28);
    f.block(.012,.077,v(113.68),v(116.66),.04,.12);
    kit.material='stoneBuff';
    const awning=(y:number)=>[[.05,0],[.05,.94],[2.98,.94],[2.98,0]].map(([u,z])=>{
      const [x,t]=f.point(u,z);return new Vector3(x,v(y-z*.27),t);
    });
    kit.loft(awning(116.36),awning(116.41),[true,true]);
    brackets(d,[.16,1.8,2.86],116.03,.82,'iron');
    kit.material='stone';
    f.block(entry-.5,entry+.5,v(113.55),v(114),0,.58);
    f.block(entry-.5,entry+.5,v(113.48),v(113.84),.58,1.43);
    for(const [a,b] of [[0,entry-.53],[entry+.53,f.l-.03]]) {
      kit.material='white';
      f.block(a,b,v(113.41),v(114.33),1.26,1.42);
      for(const x of [a,b-.19])f.block(x,x+.19,v(113.4),v(115.03),1.23,1.45);
      rail(d,a+.18,b-.18,114.33,1.34,'iron',.59);
    }
    rail(d,entry-.5,entry+.5,113.88,1.34,'iron',1.04);
    kit.material='iron';
    for(let i=0;i<5;i++)f.block(.1,f.l-.14,v(114.4+i*.105),v(114.41+i*.105),1.345,1.355);
  });
}

function dormerHouse(h:House) {
  const entry=3.63;
  const greenShade=(u:number,half:number,y:number,top:number,drop:number)=>roll(u,half,y,top,drop,
    {rollerFinish:'gateGreen',rollerSlit:'shutter',pane:'casement',frame:'timber'});
  const front=[greenShade(1.49,.74,115,116.26,.55),
    boards(entry,.465,116.25,'timber',{pedestrian:true,raisedEntry:true,y0:114.1,walk:'stone'}),
    greenShade(6.39,.9,115,116.26,.23),greenShade(1.49,.74,118.18,119.42,.98),
    greenShade(6.39,.9,117.28,119.46,.98)];
  return sheet(h,[117.14,120.28],{0:front},{...finish,wall:'pink'},d=>{
    const {kit,f,v}=d;
    rail(d,5.46,7.32,117.24,.104,'iron',.96);
    kit.material='timberHoney';
    for(let i=0;i<5;i++)f.block(entry-.32,entry+.32,v(114.19+i*.39),v(114.5+i*.39),-.073,-.052);
    cover(d,f,2.74,4.52,116.68,.96,.29);
    brackets(d,[2.93,4.34],116.19,.84,'timberDark');
    kit.material='iron';
    for(const u of [.09,f.l-.17])f.block(u,u+.073,v(113.8),v(120.19),.018,.1);
    kit.material='stone';
    f.block(entry-.57,entry+.57,v(113.65),v(114.1),0,.49);
    f.block(entry-.65,entry+.65,v(113.65),v(114.01),.49,2.62);
    kit.material='white';
    f.block(.03,.16,v(113.52),v(114.95),0,2.54);
    for(const [a,b] of [[.02,entry-.82],[entry+.82,f.l-.025]]) {
      f.block(a,b,v(113.55),v(114.92),2.41,2.57);
      for(const u of [a,b-.17])f.block(u,u+.17,v(113.52),v(115.1),2.38,2.6);
      kit.material='stoneOld';
      f.block(a,b,v(114.92),v(114.98),2.38,2.6);
      kit.material='white';
    }
    for(const u of [entry-.405,entry+.405]) {
      kit.material='gateGreen';
      f.slab(u-.395,u+.395,v(114.02),v(114.49),2.46,2.54);
      rail(d,u-.395,u+.395,114.49,2.5,'gateGreen',.46);
    }
    // A small tiled cover is visible behind the right-hand half of the rear wall.
    cover(d,d.side(2),.98,3.68,116.91,1.98,.56);
  });
}

// The survey starts on the common wall with 4248. Rua Santa Comba is edge 1.
// The left end of the canopy follows the end of the adjoining slab at nº 32.
function cornerHouse(h:House) {
  const entry=1.13,loggia=3.35,right=8.59;
  const front=[boards(entry,.42,116.28,'white',{raisedEntry:true,y0:114.12,pedestrian:true,walk:'stone'}),
    w(loggia,.82,114.33,116.4,{recess:.79,lowSill:true,frame:'white'}),
    w(4.94,.589,114.18,116.39,{pane:'plain',lowSill:true}),
    roll(right,.77,114.48,116.24,.27,{pane:'casement',frame:'white'}),
    w(entry,.348,118.06,119.18,{frame:'white',pane:'plain'}),
    w(loggia,.82,117.11,119.43,{recess:.79,lowSill:true,frame:'white'}),
    roll(right,.77,117.25,119.36,.18,{pane:'casement',frame:'white'})];
  return sheet(h,[116.88,120.35],{0:[],1:front,2:[]},{...finish,wall:'white',band:'stoneBuff'},d=>{
    const {kit,f,v}=d;
    const at=(u:number,z:number,y:number)=>{
      const [x,t]=f.point(u,z);
      return new Vector3(x,v(y),t);
    };
    kit.material='white';
    const ledge=(y:number)=>[[0,0],[.7394,.6432],[.86,.98],[2.39,.98],[2.39,-.025]].map(([u,z])=>at(u,z,y));
    kit.loft(ledge(116.28),ledge(116.46),[true,true]);
    // The dividing rail runs obliquely to the common gatepost at nº 32.
    // Leave the left side of the steps clear of the rail and its footing.
    const stone=(corners:number[][],bottom:number,top:number)=>{
      const rim=(y:number)=>corners.map(([u,z])=>at(u,z,y));
      kit.loft(rim(bottom),rim(top),[true,true]);
    };
    f.block(.55,1.85,v(113.56),v(114.12),0,.68);
    stone([[.56,.68],[.65,1.07],[1.79,1.07],[1.85,.68]],113.56,113.94);
    stone([[.65,1.07],[.76,1.82],[1.73,2.2],[1.79,1.07]],113.43,113.81);
    f.block(0,2.38,v(119.6),v(119.72),0,.39);
    f.block(2.38,f.l,v(120.12),v(120.23),0,.42);
    kit.material='stoneBuff';
    for(const y of [114.26,115.09]) {
      for(const u of [entry-.31,entry+.27])f.block(u,u+.04,v(y),v(y+.69),-.071,-.042);
      for(const k of [y,y+.65])f.block(entry-.31,entry+.31,v(k),v(k+.04),-.071,-.042);
    }
    // A narrow light at the back of each recess. Its left cheek and the
    // adjacent ground-floor screen are built up of square glass blocks.
    for(const y of [114.33,117.11]) {
      kit.material='white';
      for(const x of [loggia-.81,loggia+.31])f.block(x,x+.5,v(y),v(y+2.03),-.75,-.685);
      for(const b of [y,y+1.63])f.block(loggia-.815,loggia+.815,v(b),v(b+.395),-.74,-.679);
      kit.material='glass';
      f.panel(loggia-.272,loggia+.272,v(y+.47),v(y+1.57),-.66);
      kit.material='ironWhite';
      for(const dx of [-.8,.8])f.block(loggia+dx-.02,loggia+dx+.02,v(y-.04),v(y+.71),.012,.12);
      for(const b of [y+.33,y+.63])f.slab(loggia-.875,loggia+.875,v(b),v(b+.048),.068,.126);
      if(!d.detail) {
        kit.material='glass';
        for(let i=0;i<3;i++)for(let j=0;j<9;j++)
          f.block(loggia+.792,loggia+.815,v(y+.03+j*.215),v(y+.222+j*.215),-.68+.21*i,-.495+.21*i);
      }
    }
    kit.material='limeGrey';
    for(let i=0;i<=5;i++)f.block(4.37+i*.228,4.389+i*.228,v(114.18),v(116.38),-.074,-.039);
    for(let j=0;j<=10;j++)f.block(4.37,5.526,v(114.18+j*.218),v(114.2+j*.218),-.074,-.039);
    kit.material='ironWhite';
    for(const y of [117.64,117.95])f.slab(right-.863,right+.863,v(y),v(y+.045),.069,.124);
    for(const u of [right-.82,right+.82])f.block(u-.021,u+.021,v(117.22),v(118),0,.12);
    kit.material='white';
    // Gate and the first stretch of garden wall share a straight line.
    // The hinge starts beside the end post already drawn with nº 32.
    const line=(u:number)=>1.655+.34*(u-.588);
    const fence=(a:number,b:number,y:number,high:number,n:number)=>{
      kit.material='ironWhite';
      for(const s of [y+.035,y+high-.045])
        kit.beam(at(a,line(a),s),at(b,line(b),s),.04,.04,new Vector3(0,1,0));
      for(let i=0;i<=n;i++) {
        const u=a+(b-a)*i/n;
        f.slab(u-.012,u+.012,v(y+.035),v(y+high-.045),line(u)-.012,line(u)+.012);
      }
    };
    stone([[1.82,line(1.82)-.09],[1.82,line(1.82)+.09],[5.98,3.58],[5.98,3.4]],113.52,114.34);
    f.block(5.98,10.64,v(113.52),v(114.34),2.46,2.64);
    for(const [u,z] of [[1.82,line(1.82)],[5.91,3.49],[6.07,2.55],[10.55,2.55]])
      f.block(u-.09,u+.09,v(113.51),v(114.98),z-.13,z+.13);
    const cap=(r:number,y:number)=>[[-r,-r],[-r,r],[r,r],[r,-r]].map(([u,z])=>at(1.82+u,line(1.82)+z,y));
    kit.material='stoneOld';
    kit.loft(cap(.15,114.98),cap(.012,115.105),[true,true]);
    kit.material='white';
    f.block(5.98,6.12,v(113.55),v(114.36),2.55,3.49);
    fence(.693,1.73,113.84,1.04,7);
    fence(1.91,5.83,114.34,.52,27);
    rail(d,6.16,10.46,114.34,2.55,'ironWhite',.52);
  },{},1);
}

function terraceCover(h:House) {
  // The white deck is at ground level on the upper side. The steep lip of
  // the lower court is softened by the DEM. Do not sink doorways into it.
  return sheet(h,[114.35],{0:[],1:[],2:[],3:[]},finish,({kit,f,v,side})=>{
    kit.material='white';
    for(const a of [f,side(1),side(2),side(3)])a.block(0,a.l,v(114.32),v(114.49),-.14,0);
    f.block(5.96,6.08,v(114.33),v(114.49),-7.58,-.12);
  });
}

export function santaComba595(h:House,look:Look):Look {
  const m=h.front?.profile?.measured;
  if(!m || h.front?.from!==2026 || !h.outline || m.outline.length!==h.outline.length ||
    !m.outline.every(([x,z],i)=>Math.hypot(h.outline![i][0]-x,h.outline![i][1]-z)<1.5))return look;
  if(h.seed===seven)return dress(h,look,cottage(h));
  if(h.seed===yard)return dress(h,look,sheet(h,[115.95],{0:[]},finish));
  if(h.seed===green || h.seed===tan)return dress(h,look,pair(h));
  if(h.seed===nine)return dress(h,look,byPassage(h));
  if(h.seed===pale)return dress(h,look,paleHouse(h));
  if(h.seed===eleven)return dress(h,look,timberCottage(h));
  if(h.seed===pink)return dress(h,look,roseHouse(h));
  if(h.seed===fifteen)return dress(h,look,shutteredCottage(h));
  if(h.seed===rose28)return dress(h,look,dormerHouse(h));
  if(h.seed===corner)return dress(h,look,cornerHouse(h));
  if(h.seed===deck)return dress(h,look,terraceCover(h));
  if(h.seed===whiteWing)return dress(h,look,sheet(h,[115.98],{
    0:[boards(2.67,.5,115.75,'iron',{raisedEntry:true,y0:113.63})]
  },finish));
  if(h.seed===tiledWing)return dress(h,look,courtyardWing(h));
  if(h.seed===thirteen)return dress(h,look,ochreCottage(h));
  if(h.seed===white26)return dress(h,look,whiteHouse(h));
  if(h.seed===leanTo)return dress(h,look,sheet(h,[115.63],{
    0:[boards(2.22,.5,115.39,'timber',{raisedEntry:true,y0:113.32}),
      w(6.15,.65,114.05,115.39,{pane:'plain',colour:'white'})]
  },{...finish,wall:look.wall}));
  if(h.seed===flatWing)return dress(h,look,sheet(h,[116.48],{0:[]},finish));
  if(h.seed===redWing)return dress(h,look,sheet(h,[116.48],{0:[],2:[w(2.45,.75,114.55,115.75,{pane:'plain'})]},finish));
  if(h.seed===court)return dress(h,look,sheet(h,[116.37],{
    0:[boards(1.39,.5,115.04,'door',{raisedEntry:true,y0:112.96}),
      w(3.67,.61,113.84,115.09,{pane:'plain',colour:'white'})]
  },{...finish,wall:look.wall}));
  if(h.seed===whiteShed)return dress(h,look,sheet(h,[115.35],{0:[]},finish));
  if(h.seed===longShed) {
    // Keep the provisional openings and their axes beneath the lower pitch.
    const low=(u:number,shut=true)=>w(u,.76,113.32,114.21,{pane:shut?'shutter':'plain',colour:'white'});
    return dress(h,look,sheet(h,[115.15],{
      0:[boards(9.55,.5,114.86,'timber',{raisedEntry:true,y0:112.78})],
      2:[low(2.24),low(6.21,false)],3:[low(1.35)],4:[low(1.49)]
    },{...finish,wall:look.wall}));
  }
  return look;
}
