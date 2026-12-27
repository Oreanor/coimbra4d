import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import { swept, turned, type Plan } from '../../../src/world3d/landmarks/parts.ts';
import type { Builder, Detail } from '../build.ts';
import type { P } from '../city.ts';
import { aguiarCast } from './aguiarCast.ts';
import { bronze } from './bronze.ts';
import { capitals } from './memorialLetters.ts';

// Costa Mota's Aguiar. Photographs portugal-266, portugal-645, commons-67
// and the front in 2019. See dossiers/aguiar-celas.md for conflicting heights.
const cast = bronze(aguiarCast);
const z = -2.16, bed = .34, sole = bed + 5.05, up = v3(0,1,0);
const tau = 2*Math.PI;
type Face = (x: number, y: number, radius: number) => V3;

function attributes(kit: MeshKit, detail: Detail) {
  // A loose sheet resting across the left hand, curling down towards the body.
  const sheet = (t: number, u: number, side: number) => {
    const a = Math.PI*.51*t;
    return v3(.631-.334*Math.sin(a)+u*.033+.005*side*Math.sin(a), sole+1.595-.342*(1-Math.cos(a))+.025*u+.005*side*Math.cos(a),
      z+.475+u*.145+.038*t+.008*Math.cos(8*t));
  };
  const n = detail ? 4 : 16;
  for (let j=0;j<n;j++) {
    const a=j/n, b=(j+1)/n;
    for (const s of [-1,1]) {
      kit.quad(sheet(a,-1,s),sheet(b,-1,s),sheet(b,1,s),sheet(a,1,s),v3(-s*a,s*(1-a),0));
      kit.quad(sheet(a,s,-1),sheet(b,s,-1),sheet(b,s,1),sheet(a,s,1),v3(0,0,s));
    }
  }
  for (const t of [0,1]) kit.quad(sheet(t,-1,1),sheet(t,1,1),sheet(t,1,-1),sheet(t,-1,-1),v3(1-t,-t,0));

  // Curved shaft through the right fist and two notched vanes.
  const spine = (t: number) => v3(-.811+.014*t+.093*t*t, sole+1.045+.348*t, z+.279+.053*t);
  for (let i=0;i<n;i++) {
    const a=i/n,b=(i+1)/n;
    kit.beam(spine(a),spine(b),.016-.01*a,.014-.009*a,v3(0,0,1),[!i,i===n-1]);
    if (i<n/4) continue;
    const edge = (t: number, s: number, notch: number) => {
      const w=s*(.038-notch)*Math.sin(Math.PI*(t-.25)/.75)**.7;
      return spine(t).add(v3(w,Math.abs(w)*.44-w*.38,-Math.abs(w)*.46));
    };
    for (const s of [-1,1]) for (const k of [-1,1]) {
      kit.quad(spine(a),edge(a,s,0),edge(b,s,detail ? 0 : .009),spine(b),v3(0,0,k));
    }
  }
  if (detail) return;
  kit.material = 'bronzeShadow';
  for(let i=0;i<5;i++) {
    const y=sole+1.621-i*.054;
    turned(kit,-.006,z+.204,[[.008,y-.013],[.016,y],[.008,y+.013]],10);
  }
}

// Folded leaves spring from a common stem. The tips of the upper ones
// turn back into little volutes under the cornice.
function leaf(kit: MeshKit, p: Face, x: number, y: number, r: number, dx: number, dy: number, width: number, curl: boolean) {
  const normal = p(0,0,1).sub(p(0,0,0));
  const edge = (t: number, s: number, back=false) => {
    const w=width*Math.sin(Math.PI*t)**.65;
    const height=y+dy*Math.sin(1.72*t)-s*w*dx/dy*.46;
    const reach=curl ? r+.12*t : r-.043*t;
    return p(x+dx*(1-Math.cos(t*1.57))+s*w,height,
      back ? r-.092 : reach+w*(s ? 0 : .65));
  };
  for (let i=0;i<7;i++) for (const s of [-1,1]) {
    const t=i/7, b=(i+1)/7;
    kit.quad(edge(t,0),edge(t,s),edge(b,s),edge(b,0),normal);
    kit.quad(edge(t,s),edge(t,s,true),edge(b,s,true),edge(b,s),p(s,0,0).sub(p(0,0,0)));
  }
  if (!curl) return;
  const spiral = (t: number) => {
    const a=t*tau*1.1, w=.077-.066*t;
    return p(x+dx+Math.sign(dx)*Math.sin(a)*w,y+dy-.081+Math.cos(a)*w,r+.12+.042*t);
  };
  for (let i=0;i<16;i++) kit.beam(spiral(i/16),spiral((i+1)/16),.048,.079,p(0,0,1).sub(p(0,0,0)),[false,i===15]);
}

function carving(kit: MeshKit, p: Face, front: boolean) {
  const normal = p(0,0,1).sub(p(0,0,0));
  kit.material = 'marble';
  for (const s of [-1,1]) {
    for (const k of [-1,1]) leaf(kit,p,.216*s,4.07,.554,k*.294,.482,.069,true);
    leaf(kit,p,.216*s,4.07,.572,-s*.087,.473,.051,false);
    for (let j=0;j<4;j++) leaf(kit,p,.07*s,2.09,.791,s*(.578-j*.08),.183+j*.128,.067,false);
    // Scroll at either end of the swag
    const arc = (t: number) => p(s*.289*Math.cos(t),1.898-.194*Math.sin(t),.849+.043*Math.sin(t));
    for (let i=0;i<10;i++) kit.beam(arc(i*.157),arc((i+1)*.157),.079,.077,normal,[i===0,false]);
    kit.beam(p(.289*s,1.89,.851),p(.289*s,2.11,.799),.11,.154,normal,[true,true]);
  }
  if (!front) return;
  // Arms of Coimbra. The modern photograph gives the upper relief almost
  // head-on. Only its silhouette is clear below the shaft of the chalice.
  const shield = [[-.287,2.64],[0,2.66],[.287,2.64],[.277,2.28],[.168,2.13],[0,2.035],[-.168,2.13],[-.277,2.28]];
  kit.material = 'stoneOld';
  const rim=(d: number)=>shield.map(([x,y])=>p(x,y,d));
  kit.loft(rim(.65),rim(.89),[false,true]);
  kit.material = 'marble';
  for (let i=0;i<shield.length;i++) {
    const [x,y]=shield[i], [u,v]=shield[(i+1)%shield.length];
    kit.beam(p(x,y,.905),p(u,v,.905),.036,.046,normal);
  }
  const boss = (x: number,y: number,w: number,h: number,r=.928) => {
    const at=p(x,y,r);
    turned(kit,at.x,at.z,[[w*.46,at.y-h],[w,at.y-h*.24],[w*.93,at.y+h*.59],[w*.45,at.y+h]],9);
  };
  for (let i=-10;i<=10;i++) kit.beam(p(i*.024,2.254,.89),p(i*.024,2.636,.89),.006,.009,normal);
  const cup=p(0,2.1,.915);
  turned(kit,cup.x,cup.z,[[.089,cup.y],[.06,cup.y+.035],[.026,cup.y+.06],[.031,cup.y+.126],
    [.05,cup.y+.134],[.04,cup.y+.15],[.095,cup.y+.263],[.096,cup.y+.28]],14);
  boss(0,2.428,.067,.078);
  boss(0,2.536,.036,.057);
  boss(0,2.537,.022,.032,.95);
  boss(0,2.6,.02,.018);
  for (const s of [-1,1]) {
    kit.beam(p(s*.064,2.394,.96),p(0,2.46,.994),.024,.027,normal,[true,true]);
    boss(s*.166,2.313,.049,.097);
    boss(s*.195,2.404,.049,.042);
    boss(s*.161,2.391,.027,.02,.963);
    kit.beam(p(s*.166,2.356,.943),p(s*.057,2.272,.961),.032,.04,normal,[true,true]);
    kit.beam(p(s*.154,2.265,.929),p(s*.098,2.155,.928),.036,.039,normal,[true,true]);
    if (s>0) for(let j=0;j<7;j++) boss(.195+.04*Math.cos(j*.85),2.402+.046*Math.sin(j*.85),.018,.024,.952);
    else kit.tri(p(-.258,2.34,.944),p(-.173,2.261,.931),p(-.247,2.218,.926),normal);
  }
  const c=p(0,2.68,.78);
  turned(kit,c.x,c.z,[[.186,c.y],[.206,c.y+.03],[.195,c.y+.047],[.226,c.y+.144]],18);
  for (let i=0;i<20;i++) {
    const a=tau*i/20;
    const x=c.x+.21*Math.sin(a), base=c.z+.21*Math.cos(a);
    kit.box(x,base,c.y+.14,c.y+.161,.014,.014);
    if (i%4) continue;
    turned(kit,x,base,[[.029,c.y+.06],[.034,c.y+.17],[.039,c.y+.18],[.039,c.y+.19]],8);
    for (const k of [-1,1]) kit.box(x+k*.023,base,c.y+.19,c.y+.207,.009,.017);
  }
  kit.material = 'stoneDark';
  // This inscription is on the sloping front. Offset each stroke from the stone.
  const face: Face = (x,y,r) => p(x,y,r+(3.97-y)*.074);
  capitals(kit,face,'A',3.65,.558,.009,.012,.004);
  capitals(kit,face,'JOAQUIM ANTONIO DE AGUIAR',3.455,.558,.00672,.0103,.0031);
}

function pedestal(kit: MeshKit, detail: Detail) {
  const block = (r: number, y: number, top: number) => kit.box(0,z,y+bed,top+bed,r,r);
  const corners: Plan = [[-1,z-1],[1,z-1],[1,z+1],[-1,z+1]];
  function profile(rows: P[]) {
    swept(kit,corners,rows.map(([r,y])=>[r-1,y+bed]));
  }
  kit.material = 'limeCream';
  block(2.16,-.5,.254);
  kit.material = 'marble';
  profile(detail===2 ? [[1.38,.25],[1.38,1],[.89,1.61],[.76,2.05],[.55,4],[.72,4.76],[.46,5.01]] :
    [[1.36,.25],[1.36,.817],[1.318,.86],[1.207,.913],[1.176,.987],[1.04,1.117],[.986,1.267],
     [.986,1.346],[1.059,1.38],[1.059,1.454],[.869,1.665],[.795,1.73],[.772,1.99],
     [.813,2.043],[.813,2.092],[.703,2.11],[.55,3.97],[.602,3.997],[.603,4.052],
     [.555,4.08],[.559,4.35],[.684,4.552],[.713,4.593],[.713,4.66],[.747,4.71],
     [.747,4.78],[.478,4.78],[.448,5.008]]);
  if (detail<2) for (let i=0;i<4;i++) {
    const c=Math.cos(i*Math.PI/2),s=Math.sin(i*Math.PI/2);
    const p: Face=(x,y,r)=>v3(c*x+s*r,y+bed,z+c*r-s*x);
    kit.material='marble';
    const a=p(0,0,1.364);
    kit.box(a.x,a.z,bed+.25,bed+.925,c ? .664 : .281,c ? .281 : .664);
    const b=p(0,0,1.317);
    kit.box(b.x,b.z,bed+.925,bed+1.013,c ? .616 : .24,c ? .24 : .616);
    if (!detail) carving(kit,p,!i);
  }
  kit.material = 'bronzeShadow';
  kit.box(0,z,sole-.043,sole,.454,.446);
}

export const aguiar: Builder = (kit, _it, _ground, detail, year) => {
  const r=4.18, n=[64,28,12][detail];
  kit.material='kerb';
  turned(kit,0,z,[[r,-.85],[r,.172],[r-.148,.172]],n);
  kit.material='lawn';
  turned(kit,0,z,[[r-.148,.173],[3.1,bed+.012]],n);
  if (!detail && year<1954) {
    // Low intersecting hoops round the flowerbed in portugal-645 and -796.
    kit.material='iron';
    for (let i=0;i<72;i++) {
      const at=(t: number) => {
        const a=tau*(i+.79*Math.cos(t))/72;
        return v3((r-.071)*Math.sin(a),.171+.29*Math.sin(t),z+(r-.071)*Math.cos(a));
      };
      for(let j=0;j<8;j++) kit.beam(at(Math.PI*j/8),at(Math.PI*(j+1)/8),.014,.014,up);
    }
  }
  pedestal(kit,detail);
  kit.material=year<1954 ? 'bronze' : 'bronzePatina';
  cast(kit,v3(0,sole,z),detail,kit.material);
  if (detail<2) attributes(kit,detail);
};
