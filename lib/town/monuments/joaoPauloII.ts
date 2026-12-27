import { v3, type MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { Ground } from '../city.ts';
import { bronze } from './bronze.ts';
import { papaCast } from './papaCast.ts';
import { capitals } from './memorialLetters.ts';

// Praça João Paulo II. Delso, 10 May 2012, DD 01 and DD 02.
// The published 5.35 m accounts for the bronze and granite above the steps.
const cast = bronze(papaCast);
const z = -1.8, plinth = .40, sole = plinth + 1.75;
const up = v3(0,1,0), front = v3(0,0,1);

function island(kit: MeshKit, ground: Ground, detail: Detail) {
  // The roads already supply the pale walk and its kerb. Fit the turf to
  // their inner edge, including the cut across the side towards the arches.
  const rim = [[-1.6,-12.4],[5.3,-11.8],[7.8,-10.4],[8.7,-4.7],[9.9,-.1],[11.3,4],
    [10.3,6.1],[6.7,7.8],[3.8,9.3],[.4,7],[-2.8,3.8],[-6.9,2.9],
    [-10.5,2.5],[-13.4,-1.7],[-14.2,-7.3],[-12.6,-11.4],[-9.1,-13.4]];
  const n=detail ? 1 : 3, rows=detail ? 4 : 7;
  const strip = (i: number) => {
    const [a,b]=rim[Math.floor(i/n)%rim.length], [c,d]=rim[(Math.floor(i/n)+1)%rim.length];
    const x=a+(c-a)*(i%n)/n, w=b+(d-b)*(i%n)/n;
    const r=Math.hypot(x,w);
    return Array.from({length:rows+1},(_,j)=>{
      // Leave the four steps on a level bed over the sloping relief.
      const t=j/rows, u=(2.65+(r-2.65)*t)/r, h=ground(x*u,z+w*u);
      return v3(x*u,Math.max(h+.08*t,(h+.13)*Math.min(1,t*1.7)),z+w*u);
    });
  };
  kit.material='lawn';
  let a=strip(0);
  for(let i=1;i<=n*rim.length;i++) {
    const b=strip(i);
    kit.tri(v3(0,0,z),a[0],b[0],up);
    for(let j=1;j<=rows;j++) kit.quad(a[j-1],a[j],b[j],b[j-1],up);
    a=b;
  }
}

function pedestal(kit: MeshKit, detail: Detail) {
  for(let i=0;i<4;i++) {
    const r=1.8-.286*i;
    kit.material='kerb';
    kit.box(0,z,i ? .1*i : -.32,.1*i+.078,r,r);
    kit.material='marble';
    kit.box(0,z,.1*i+.078,.1*(i+1),r+.009,r+.009);
  }
  // The museum records a 1.35 m square with cut arrises. DD 02 shows
  // two upright joints per face and a recessed course under the bronze.
  const shaft=(r:number,h:number)=>{
    const f=r-.085;
    return [[-f,r],[f,r],[r,f],[r,-f],[f,-r],[-f,-r],[-r,-f],[-r,f]].map(([x,d])=>v3(x,h,z+d));
  };
  kit.material='limeGrey';
  kit.loft(shaft(.675,plinth),shaft(.675,sole-.072),[false,true]);
  kit.material='limeDark';
  for(const s of [-1,1]) for(const i of [-1,1]) {
    kit.box(.197*i,z+.675*s,plinth,sole-.073,.003,.002);
    kit.box(.675*s,z+.197*i,plinth,sole-.073,.002,.003);
  }
  kit.material='marble';
  kit.loft(shaft(.61,sole-.072),shaft(.61,sole),[false,true]);
  kit.material='bronzeShadow';
  kit.box(0,z,sole,sole+.084,.563,.516);
  kit.box(0,z,sole+.084,sole+.126,.506,.46);
  if(detail) return;
  const p=(x:number,y:number,r:number)=>v3(x,plinth+y,z+r);
  capitals(kit,p,'A',1.525,.684,.01,.014,.007);
  capitals(kit,p,'JOÃO PAULO II',1.349,.684,.0095,.016,.007);
  capitals(kit,p,'18-5-1985',1.157,.684,.009,.014,.007);
  capitals(kit,p,'RECORDANDO A SUA VISITA A COIMBRA',.962,.684,.00585,.008,.004);
  capitals(kit,p,'15-5-1982',.813,.684,.0057,.008,.004);
  // The small plaque is visible in DD 02. Its fine print is illegible.
  kit.material='gold';
  kit.box(0,z+.685,.776,1.08,.099,.011);
  kit.material='bronzeWorn';
  for(const s of [-1,1]) for(const j of [-1,1]) {
    kit.box(.084*s,z+.699,.923+j*.135,.933+j*.135,.005,.004);
  }
}

function vestments(kit: MeshKit,detail: Detail) {
  // Broad end of the sash at his left hip, turned round the side of the
  // cassock. The lower edge carries a patterned band and separate fringe.
  const sash=(t:number,u:number,lift=0)=>v3(.212+.105*t+.122*u,
    sole+2.332-1.42*t+.021*u,z+.274+.076*t-.108*u-.032*u*u+.009*Math.sin(5*u+4*t)+lift);
  const rows=detail ? 3 : 16, columns=detail ? 2 : 8;
  kit.material='bronze';
  for(let j=0;j<rows;j++) for(let i=0;i<columns;i++) {
    const t=j/rows,b=(j+1)/rows,u=2*i/columns-1,v=2*(i+1)/columns-1;
    kit.quad(sash(t,u),sash(b,u),sash(b,v),sash(t,v),front);
    kit.quad(sash(t,u,-.027),sash(t,v,-.027),sash(b,v,-.027),sash(b,u,-.027),v3(0,0,-1));
    for(const s of [-1,1]) if(i===(s<0?0:columns-1)) {
      kit.quad(sash(t,s),sash(t,s,-.027),sash(b,s,-.027),sash(b,s),v3(s,0,-s));
    }
  }
  // The two shallow loops of chain meet above the pectoral cross.
  const chest=(x:number,y:number,d:number)=>v3(x,sole+y,z+d);
  const chain=(s:number,t:number)=>chest(s*.173*t,2.742-.058*Math.sin(Math.PI*t)+.165*t*t,
    .335-.166*t**3.6);
  for(const s of [-1,1]) for(let i=0;i<rows;i++) {
    kit.beam(chain(s,i/rows),chain(s,(i+1)/rows),.014,.016,front);
  }
  kit.material='bronzeWorn';
  kit.beam(chest(0,2.747,.339),chest(0,2.413,.311),.024,.027,front,[true,true]);
  kit.beam(chest(-.091,2.589,.332),chest(.091,2.589,.332),.026,.03,front,[true,true]);
  if(detail) return;
  for(const s of [-1,1]) {
    kit.beam(chest(.089*s,2.567,.332),chest(.089*s,2.611,.332),.013,.032,front,[true,true]);
    kit.beam(chest(-.023,2.57+s*.144,.325+.013*s),chest(.023,2.57+s*.144,.325+.013*s),.015,.03,front,[true,true]);
    for(let i=1;i<rows;i++) {
      const {x,y,z:d}=chain(s,i/rows);
      turned(kit,x,d,[[.005,y-.011],[.011,y],[.005,y+.011]],6);
    }
  }
  for(let i=0;i<21;i++) {
    const y=.268+.091*i, t=(2.15-y)/1.96, h=sole+y;
    turned(kit,-.014*t,z+.298+.206*t**.8-.06*t,[[.007,h-.017],[.016,h],[.007,h+.017]],8);
  }
  for(let j=0;j<3;j++) for(let i=0;i<columns;i++) {
    const t=.959+j*.017;
    kit.beam(sash(t,i/4-1,.009),sash(t,(i+1)/4-1,.009),.012,.012,up);
  }
  for(let j=0;j<6;j++) {
    const u=j*.312-.78;
    for(const s of [-1,1]) {
      kit.beam(sash(.935,u,.01),sash(.904,u+s*.156,.01),.009,.01,front);
      kit.beam(sash(.873,u,.01),sash(.904,u+s*.156,.01),.009,.01,front);
    }
  }
  for(let i=0;i<17;i++) {
    const u=(i-8)/8.5;
    kit.material=i%2?'bronzeWorn':'bronze';
    kit.beam(sash(1,u),sash(1.135+.005*Math.cos(i),u,.015),.018,.027,front,[true,true]);
  }
}

export const joaoPauloII: Builder = (kit,_it,ground,detail) => {
  island(kit,ground,detail);
  pedestal(kit,detail);
  cast(kit,v3(0,sole,z),detail);
  if(detail<2) vestments(kit,detail);
};
