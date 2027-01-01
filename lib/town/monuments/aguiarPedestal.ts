import { v3, type MeshKit, type V3 } from '../../../src/world3d/landmarks/meshKit.ts';
import type { Detail } from '../build.ts';
import { aguiarArms } from './aguiarArms.ts';
import { bronze } from './bronze.ts';
import { capitals } from './memorialLetters.ts';

// The pedestal of Aguiar in millimetres from the paving and from its axis,
// one face looking along r. Measured in four photographs together, see
// dossiers/aguiar-celas.md. Front: portugal-796 and arquipelagos 2020, side:
// portugal-266 and -645, arms: delcampe 1309641113.
type P2 = [number, number];
type P3 = [number, number, number];
export type Face = (x: number, y: number, r: number) => V3;

const beasts = bronze(aguiarArms);
const lerp = (x: number, a: number[], b: number[]) => {
  let i=1;
  while (i<a.length-1 && x>a[i]) i++;
  return b[i-1]+(b[i]-b[i-1])*Math.min(1,Math.max(0,(x-a[i-1])/(a[i]-a[i-1])));
};
/** Point t of a smooth line through all the given ones. */
function along<T extends number[]>(line: T[], t: number) {
  const n=line.length-1, i=Math.min(n-1,Math.floor(t*n)), u=t*n-i;
  const [a,b,c,d]=[line[Math.max(0,i-1)],line[i],line[i+1],line[Math.min(n,i+2)]];
  return b.map((q,k)=>q+.5*u*(c[k]-a[k]+u*(2*a[k]-5*q+4*c[k]-d[k]+u*(3*(q-c[k])+d[k]-a[k])))) as T;
}
const steps = (n: number, a=0, b=1) => Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);

/** A smooth skin over rows of points, its light side towards `out` (`first`: told by the first row only, for a skin that goes round). Edges of the stone part one skin from the next. */
function skin(kit: MeshKit, rows: V3[][], out: V3, first=false) {
  const n=rows[0].length, points=rows.flat(), index: number[]=[], sum=v3(0,0,0), a=v3(0,0,0), b=v3(0,0,0);
  for (let j=0;j<rows.length-1;j++) for (let i=0;i<n-1;i++) {
    const k=j*n+i;
    index.push(k,k+1,k+n+1,k,k+n+1,k+n);
    if (!first || k<n) sum.add(a.subVectors(points[k+1],points[k]).cross(b.subVectors(points[k+n],points[k])));
  }
  if (sum.dot(out)<0) for (let i=0;i<index.length;i+=3) [index[i],index[i+1]]=[index[i+1],index[i]];
  kit.smoothSurface(points,new Uint16Array(index));
}

/** A leaf along its rib: folded at the rib, hollow, thin at the edge. Half width in millimetres. */
function leaf(kit: MeshKit, rib: V3[], width: number, face: V3, o: {n?: number; cup?: number; blunt?: boolean; roll?: number}={}) {
  const {n=4,cup=.32,blunt=false,roll=0}=o, line=rib.map(q=>[q.x,q.y,q.z] as P3);
  const half=blunt ? [.45,.85,1,.92,.5] : [.2,.86,1,.68,.04];
  const front: V3[][]=[[],[]], back: V3[][]=[];
  let normal=face.clone();
  for (const t of steps(n)) {
    const at=v3(...along(line,t)), way=v3(...along(line,Math.min(1,t+.02))).sub(v3(...along(line,Math.max(0,t-.02)))).normalize();
    const side=way.clone().cross(face).normalize().multiplyScalar(Math.cos(roll)).addScaledVector(face,Math.sin(roll));
    normal=side.clone().cross(way).normalize();
    const w=width/1000*lerp(t,[0,.25,.5,.75,1],half);
    const p=(u: number,h: number)=>at.clone().addScaledVector(side,u*w).addScaledVector(normal,h*w);
    front[0].push(p(-1,cup),p(-.5,cup*.2),p(0,0)); front[1].push(p(0,0),p(.5,cup*.2),p(1,cup));
    back.push([p(1,cup),p(0,-.45),p(-1,cup)]);
  }
  const row=(all: V3[])=>steps(n).map((_,i)=>all.slice(i*3,i*3+3));
  for (const f of front) skin(kit,row(f),normal);
  skin(kit,back,normal.clone().negate());
}

/** Outlines of equal count one over another, going round with the light side out. */
function rise(kit: MeshKit, rings: V3[][]) {
  for (let j=0;j<rings.length-1;j++) for (let i=0;i<rings[j].length;i++) {
    const a=rings[j], b=rings[j+1], k=(i+1)%a.length;
    kit.quad(a[i],a[k],b[k],b[i]);
  }
}

function ball(kit: MeshKit, at: V3, mm: number, n: number) {
  const r=mm/1000;
  const p=(a: number,b: number)=>v3(at.x+r*Math.cos(a)*Math.cos(b),at.y+r*Math.sin(b),at.z+r*Math.sin(a)*Math.cos(b));
  const rows=steps(n,-Math.PI/2,Math.PI/2).map(b=>steps(n*2,0,2*Math.PI).map(a=>p(a,b)));
  const points=rows.flat(), w=n*2+1, index: number[]=[];
  for (let j=0;j<n;j++) for (let i=0;i<n*2;i++) { const k=j*w+i; index.push(k,k+w,k+w+1,k,k+w+1,k+1); }
  kit.smoothSurface(points,new Uint16Array(index));
}

const UP=v3(0,1,0);
const dirs = (p: Face) => { const o=p(0,0,0); return [p(1,0,0).sub(o).normalize(),UP,p(0,0,1).sub(o).normalize()]; };

// Arch: outer and inner edge of the strap from the necking to the abacus.
const MIDDLE: [P2,P2][] = [[[290,5798],[224,5798]],[[282,5920],[220,5920]],[[262,6040],[211,6035]],[[228,6145],[190,6120]],[[180,6235],[158,6192]],[[128,6300],[122,6240]],[[84,6312],[84,6256]]];
const CORNER: [P2,P2][] = [[[284,5798],[366,5798]],[[294,5930],[374,5930]],[[326,6050],[404,6040]],[[382,6160],[462,6130]],[[462,6250],[540,6205]],[[566,6304],[616,6244]],[[676,6312],[684,6256]]];
const bell = (h: number) => lerp(h,[5790,5950,6100,6200,6350],[600,611,640,682,742]);

function capital(kit: MeshKit, face: Face) {
  const [x,,ahead]=dirs(face);
  for (const q of [-1,1]) {
    const p: Face=(u,h,r)=>face(q*u,h,r), side=x.clone().multiplyScalar(q);
    for (const [line,inward] of [[MIDDLE,-1],[CORNER,1]] as const) {
      const outer=line.map(l=>l[0]), inner=line.map(l=>l[1]), ts=steps(9);
      const edge=(t: number,u: number,lift: number)=>{
        const a=along(outer,t), b=along(inner,t), h=a[1]+(b[1]-a[1])*u;
        return p(a[0]+(b[0]-a[0])*u,h,bell(h)+lift+34*t*t*t);
      };
      skin(kit,ts.map(t=>[edge(t,0,-12),edge(t,0,48)]),side.clone().multiplyScalar(-inward));
      skin(kit,ts.map(t=>[edge(t,0,48),edge(t,.62,50)]),ahead);
      skin(kit,ts.map(t=>[edge(t,.62,40),edge(t,1,26)]),ahead);
      skin(kit,ts.map(t=>[edge(t,1,26),edge(t,1,-12)]),side.clone().multiplyScalar(inward));
    }
    // Buds that fill the fork.
    for (const [a,b,w,out] of [[[310,6126],[324,6318],33,30],[[326,6150],[446,6304],31,14],[[296,6150],[204,6308],31,14]] as [P2,P2,number,number][])
      leaf(kit,steps(3).map(t=>{ const h=a[1]+(b[1]-a[1])*t; return p(a[0]+(b[0]-a[0])*t+8*Math.sin(3*t)*Math.sign(a[0]-b[0]),h,bell(h)+out+18*Math.sin(Math.PI*t)); }),w,ahead,{n:4,cup:-.3});
    ball(kit,p(310,6126,bell(6126)+36),13,3);
  }
  // Water leaves: one on the face, its two lobes parted by a stem, one round each corner.
  const wide=[212,208,199,172,112,44], high=[5798,5920,6030,6100,6150,6172], grid=steps(7);
  const lobe=(u: number,h: number)=>{ const w=lerp(h,high,wide), f=lerp(h,[5798,6150],[26,7]); const s=f/w+(1-f/w)*u; return [s*w,bell(h)+6+54*Math.pow(1-Math.pow(s,2.6),.7)*lerp(h,[5798,6060,6172],[1,1,.5])-12*Math.exp(-u*18)] as P2; };
  for (const q of [-1,1]) {
    skin(kit,grid.map(t=>{ const h=5798+374*t; return steps(6).map(u=>{ const [a,r]=lobe(u,h); return face(q*a,h,r); }); }),ahead);
    skin(kit,grid.map(t=>{ const h=5798+374*t, [a,r]=lobe(1,h); return [face(q*(a-9),h,r+17),face(q*(a+3),h,r+12),face(q*(a+3),h,r-8)]; }),ahead);
  }
  skin(kit,grid.map(t=>{ const h=5798+374*t, f=lerp(h,[5798,6150],[24,5]); return [-1,0,1].map(s=>face(s*f,h,bell(h)+(s ? 48 : 60)*lerp(h,[5798,6060,6172],[1,1,.6]))); }),ahead);
  const diagonal=ahead.clone().add(x).normalize();
  skin(kit,grid.map(t=>{
    const h=5798+360*t, a=lerp(h,[5798,5930,6040,6110,6158],[374,384,418,470,560]), b=bell(h), c=b+lerp(h,[5798,6158],[92,70]);
    return steps(8).map(u=>{
      const s=[(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3], bow=(q: number[])=>q.reduce((m,v,i)=>m+v*s[i],0);
      return face(bow([a,c,b+62,b+8]),h,bow([b+8,b+62,c,a]));
    });
  }),diagonal);
  // Scrolls under the abacus, one in the middle and one across each corner.
  for (const corner of [false,true]) {
    const s=Math.SQRT1_2, at=(u: number,h: number,d: number)=>corner ? face(738-u*s+d*s,h,738+u*s+d*s) : face(u,h,772+d);
    const out=corner ? diagonal : ahead, cross=corner ? x.clone().sub(ahead).normalize() : x;
    const round=(u: number,r: number)=>steps(14,1.75,-2.6).map(a=>at(u,6210+r*(1-.13*(1.75-a)/4.35)*Math.sin(a),r*(1-.13*(1.75-a)/4.35)*Math.cos(a)));
    for (const [u,r,v,w] of [[-86,102,-52,102],[-52,102,-40,88],[-40,88,0,84],[0,84,40,88],[40,88,52,102],[52,102,86,102]]) skin(kit,round(u,r).map((q,i)=>[q,round(v,w)[i]]),out);
    for (const q of [-1,1]) {
      const rim=round(q*86,102), low=round(q*78,64);
      skin(kit,rim.map((e,i)=>[e,low[i]]),cross.clone().multiplyScalar(corner ? -q : q));
      ball(kit,at(q*96,6192,4),50,6);
    }
  }
}

// The console seen from the side: r and height, from the wall over the front to the lip.
const SCROLL: P2[] = [[880,3330],[1010,3326],[1120,3280],[1206,3185],[1250,3065],[1248,2945],[1222,2856],[1192,2812]];
const lie = (h: number) => lerp(h,[2990,3080,3185,3280,3326,3420],[1256,1246,1206,1120,1010,890]);
// Leaves of the close view, foot and tip in its pixels, half width.
const px = ([a,b]: number[]): P2 => [(a-860)*.704,4219-.804*b];
const OVER: [number,number,number,number,number][] = [[620,1036,440,1030,38],[570,1086,350,1082,40],[830,1034,610,1028,32],[790,1064,620,1164,42],[1184,1134,1006,1046,38],[1186,1168,1006,1112,32],
  [1196,1056,1384,1104,44],[1190,1066,1364,1186,36],[640,1196,308,1236,45],[640,1126,420,1184,40],[746,1180,620,1392,42],[966,1186,786,1292,50],[836,1284,892,1372,25],[1054,1246,886,1402,35],[1166,1180,926,1142,35],[440,1236,300,1294,30],
  [860,1062,1016,1146,36],[704,1096,866,1164,36],[1284,1150,1404,1236,32],[524,1176,650,1254,36],[900,1034,1064,1010,32],[1124,1206,1268,1294,38],[340,1150,282,1236,30],[760,1030,910,1086,32],[1240,1040,1330,1010,30],[480,1000,360,1040,30]];

function console(kit: MeshKit, face: Face) {
  const [x,,ahead]=dirs(face), ts=steps(13);
  const front=(u: number,deep: number)=>ts.map(t=>{ const [r,h]=along(SCROLL,t), [a,b]=along(SCROLL,Math.min(1,t+.01)), [c,d]=along(SCROLL,Math.max(0,t-.01)), l=Math.hypot(a-c,b-d); return face(u,h+deep*(a-c)/l*Math.min(1,t*3),r+deep*(b-d)/l*Math.min(1,t*3)); });
  const strips: P2[][]=[[[-302,8],[-284,0],[-232,0],[-214,8]],[[214,8],[232,0],[284,0],[302,8]],
    ...[-142,0,142].map(m=>[[m-70,4],[m-58,24],[m-30,36],[m,39],[m+30,36],[m+58,24],[m+70,4]] as P2[])];
  for (const s of strips) { const cols=s.map(([u,d])=>front(u,d)); skin(kit,ts.map((_,i)=>cols.map(c=>c[i])),ahead); }
  kit.quad(face(-302,2812,1186),face(302,2812,1186),face(302,2846,930),face(-302,2846,930),v3(0,-1,0));
  for (const q of [-1,1]) {
    const side=x.clone().multiplyScalar(q), rim=front(q*302,8);
    for (let i=0;i<ts.length-1;i++) kit.quad(rim[i],rim[i+1],face(q*302,lerp(ts[i+1],[0,1],[3040,2850]),900),face(q*302,lerp(ts[i],[0,1],[3040,2850]),900),side);
    // The band rolls up into the eye.
    const spiral=(t: number,k: number)=>{ const a=1.75-7.7*t, r=(216-126*t)*(t<.12 ? .86+1.17*t : 1)-k*(78-48*t); return [1040+r*Math.cos(a),3024+r*Math.sin(a)] as P2; };
    const row=(k: number,u: number)=>steps(26).map(t=>{ const [r,h]=spiral(t,k); return face(q*u,h,r); });
    const from=face(0,Math.sin(1.75),Math.cos(1.75)).sub(face(0,0,0));
    for (const [k,u,j,v,out] of [[0,300,0,338,from],[0,338,.5,330,side],[.5,330,1,338,side],[1,338,1,304,from.clone().negate()]] as const) { const a=row(k,u), b=row(j,v); skin(kit,a.map((e,i)=>[e,b[i]]),out,true); }
    ball(kit,face(q*314,3024,1040),62,6);
  }
  const height=(y: number)=>lerp(y,[1020,1180,1400],[3388,3172,3005]);
  const over=(u: number,h: number,lift: number)=>{ const slope=(lie(h+12)-lie(h-12))/24, l=Math.hypot(1,slope); return [face(u,h-lift*slope/l,lie(h)+lift/l),face(0,-slope/l,1/l).sub(face(0,0,0)).normalize()] as const; };
  OVER.forEach(([a,b,c,d,w],i)=>{
    const foot=[(a-860)*.704,height(b)], tip=[(c-860)*.704,height(d)], bend=(i%3-1)*.14;
    const at=(t: number)=>[foot[0]+(tip[0]-foot[0])*t+bend*(tip[1]-foot[1])*Math.sin(Math.PI*t),foot[1]+(tip[1]-foot[1])*t-bend*(tip[0]-foot[0])*Math.sin(Math.PI*t)];
    leaf(kit,steps(4).map(t=>over(at(t)[0],at(t)[1],22+(i%4)*7+20*Math.sin(Math.PI*Math.min(1,t*1.1)))[0]),w*.85,over(0,at(.5)[1],0)[1],{cup:i%2 ? .22 : -.2,roll:.35*Math.sin(i*2.4)});
  });
  for (const [a,b] of [[610,1250],[636,1262],[745,1216],[1080,1216]]) ball(kit,over((a-860)*.704,height(b),12)[0],13,3);
  // The festoon hangs from behind the scrolls. Its leaves lie like scales, from both ends to the middle.
  const hang: P3[]=[[312,2905,1080],[326,2800,1088],[306,2700,1112],[226,2606,1140],[114,2556,1158],[0,2542,1164]];
  for (const q of [-1,1]) for (let i=0;i<8;i++) {
    const t=.04+i/8*.92, at=along(hang,t), b=along(hang,Math.min(1,t+.03)), a=along(hang,t-.03), thick=lerp(t,[0,.3,.75,1],[20,42,56,58]);
    const o=face(0,0,0), way=face(q*(b[0]-a[0]),b[1]-a[1],b[2]-a[2]).sub(o).normalize(), wide=way.clone().cross(ahead).normalize(), mid=face(q*at[0],at[1],at[2]);
    for (const g of i%2 ? [-1.35,-.45,.45,1.35] : [-1.8,-.9,0,.9,1.8]) {
      const e=ahead.clone().multiplyScalar(Math.cos(g)).addScaledVector(wide,Math.sin(g));
      const foot=mid.clone().addScaledVector(e,thick*.00082);
      leaf(kit,steps(3).map(s=>foot.clone().addScaledVector(way,s*.13).addScaledVector(e,.002+.026*Math.sin(Math.PI*s*.62))),31,e,{n:4,cup:-.3,roll:.16*Math.sin(i*3+g*5)});
    }
  }
  // The stem under them.
  const ring=(t: number)=>{ const [u,h,r]=along(hang,Math.abs(t)), k=lerp(Math.abs(t),[0,.3,.75,1],[18,37,50,52]); const [a,b]=along(hang,Math.min(1,Math.abs(t)+.02)), l=Math.hypot(a-u,b-h)||1, n=t ? [-(b-h)/l,(a-u)/l] : [1,0]; const s=Math.sign(t)||1; return steps(8,0,2*Math.PI).map(c=>face(s*(u+n[0]*k*Math.cos(c)),h+(Math.abs(t)>.97 ? 1 : n[1])*k*Math.cos(c),r+k*Math.sin(c))); };
  for (const q of [-1,1]) { const rows=steps(10,.001,.999).map(t=>ring(q*t)); for (let j=0;j<10;j++) for (let i=0;i<8;i++) kit.quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i],rows[j][i].clone().add(rows[j][i+1]).sub(rows[j][(i+4)%8]).sub(rows[j][(i+5)%8])); }
}

/** On three faces the panel runs down over the base in a tongue, two acanthus leaves hold it. */
function tablet(kit: MeshKit, face: Face) {
  const [,,ahead]=dirs(face), low=(u: number)=>3432+235*Math.pow(Math.abs(u)/560,2.4);
  const plane=(h: number)=>lerp(h,[3386,3672,3800],[792,754,718.5]);
  const us=[-560,-500,-420,-320,-200,-70,70,200,320,420,500,560];
  skin(kit,us.map(u=>[0,.2,.45,.68,1].map(t=>{ const h=low(u)+(3800-low(u))*t; return face(u,h,plane(h)); })),ahead);
  skin(kit,us.map(u=>[face(u,low(u)-4,plane(low(u))-60),face(u,low(u)-4,plane(low(u))-4),face(u,low(u)+6,plane(low(u))+1)]),v3(0,-1,0));
  for (const q of [-1,1]) {
    const p=([u,h]: number[],r: number)=>face(q*u,h,r);
    leaf(kit,steps(5).map(t=>{ const [u,h]=along([[8,3420],[130,3416],[260,3452],[380,3530],[470,3606],[556,3650]] as P2[],t); return p([u,h],806+22*Math.sin(Math.PI*t)); }),30,ahead,{n:7,blunt:true,cup:.3});
    for (const [a,b,c,d,w] of [[[318,3484],[420,3506],[478,3478],[498,3412],27],[[366,3520],[500,3546],[578,3506],[608,3408],30],[[410,3556],[540,3592],[634,3574],[682,3508],30],[[452,3590],[552,3642],[620,3650],[672,3616],26]] as [P2,P2,P2,P2,number][])
      leaf(kit,steps(4).map(t=>p(along([a,b,c,d],t),804+36*Math.sin(Math.PI*(.12+.72*t)))),w,ahead,{n:5,blunt:true,cup:-.28,roll:-.2*q});
  }
  for (const u of [-24,0,24]) leaf(kit,steps(2).map(t=>face(u*(1+.4*t),3408+70*t,808-6*t)),13,ahead,{n:3,blunt:true,cup:-.4});
}

const LAUREL: [number,number,number,number,number][] = [[300,560,196,420,38],[200,470,60,440,34],[400,700,300,560,34],[330,760,196,820,38],[420,930,250,900,40],[60,420,-60,330,34],[410,650,330,420,34],
  [95,390,112,262,36],[296,506,104,366,46],[336,490,286,276,42],[356,510,384,290,36],[372,636,166,600,30],[336,652,92,650,35],[442,806,408,646,30],[376,866,232,686,44],[340,836,126,728,46],
  [474,906,378,826,36],[390,872,138,964,50],[474,984,326,888,30],[410,992,76,1042,52],[486,1016,246,1004,40],[-20,352,-276,286,40],[-36,372,-236,474,40],[-6,340,-92,206,36],[24,384,-128,566,40],[70,430,20,590,36],[250,560,60,520,38],[-270,320,-420,300,34]];
const PALM: [number[][],number][] = [[[[1290,660],[1400,510],[1432,390],[1370,272],[1246,212]],40],[[[1290,650],[1350,548],[1372,474],[1350,420],[1296,408]],24],[[[1290,706],[1410,560],[1560,430],[1720,350],[1800,360]],25],[[[1300,700],[1500,548],[1750,430],[1950,372],[2060,436]],30],
  [[[1500,480],[1550,400],[1560,330],[1580,246]],30],[[[1310,740],[1440,650],[1502,590],[1480,540]],24],[[[1310,766],[1480,682],[1660,680],[1820,700],[1850,790]],38],[[[1310,806],[1400,780],[1466,806]],28],[[[1310,790],[1500,736],[1650,752],[1730,800]],32],
  [[[1240,904],[1400,868],[1546,880]],28],[[[1150,968],[1300,926],[1450,924],[1560,1000],[1640,994]],44],[[[1240,976],[1340,1016],[1480,1054],[1650,1050]],42],[[[1480,810],[1590,846],[1680,800]],30],[[[1196,590],[1236,700],[1300,846]],32],[[[1320,700],[1600,600],[1820,540],[1960,600]],30]];

function arms(kit: MeshKit, face: Face) {
  const [x,,ahead]=dirs(face);
  const field=(u: number,h: number)=>752+(4175-h)*.145+34*(u/320)**2;
  const half=[[3388,150],[3440,204],[3520,248],[3630,284],[3800,297],[4000,299],[4110,309],[4176,328]];
  const top=(u: number)=>4152+24*(u/320)**2+50*Math.exp(-Math.abs(u)/52);
  const low=(u: number)=>lerp(Math.abs(u),half.map(h=>h[1]),half.map(h=>h[0]));
  // The upright cuts stand for the red of the field.
  for (let i=-12;i<=12;i++) {
    const a=i*24-9, b=i*24+9, y0=Math.max(low(a),low(b))+18, y1=Math.min(top(a),top(b))-24, c=b+6;
    if (y1<y0) continue;
    const q=(u: number,h: number,d: number)=>face(u,h,field(u,h)+d);
    kit.quad(q(a,y0,9),q(b,y0,9),q(b,y1,9),q(a,y1,9),ahead);
    kit.quad(q(b,y0,0),q(c,y0,0),q(c,y1,0),q(b,y1,0),ahead);
    kit.quad(q(b,y0,9),q(b,y0,0),q(b,y1,0),q(b,y1,9),x); kit.quad(q(a,y0,0),q(a,y0,9),q(a,y1,9),q(a,y1,0),x.clone().negate());
  }
  const edge: P2[]=[...half.map(([h,u])=>[u,h] as P2),...[250,160,90,40,14].map(u=>[u,top(u)] as P2),[0,4204]];
  for (const q of [-1,1]) {
    const inner=edge.map(([u,h],i): P2=>i<8 ? [u-19,Math.max(h,3412)-(i===7 ? 22 : 0)] : [u,h-26]);
    const ring=(l: P2[],d: number)=>l.map(([u,h])=>face(q*u,h,field(u,h)+d));
    const wall=edge.map(([u,h])=>face(q*u,h,690));
    const out=ring(edge,12), inn=ring(inner,12), sunk=ring(inner,-2);
    for (let i=0;i<edge.length-1;i++) {
      kit.quad(out[i],out[i+1],inn[i+1],inn[i],ahead);
      const o=face(q*(edge[i+1][1]-edge[i][1]),edge[i][0]-edge[i+1][0],0).sub(face(0,0,0));
      kit.quad(out[i],out[i+1],wall[i+1],wall[i],o); kit.quad(inn[i],inn[i+1],sunk[i+1],sunk[i],o.negate());
    }
    kit.quad(face(0,3388,field(0,3388)+12),out[0],inn[0],face(0,3412,field(0,3412)+12),ahead);
    kit.quad(face(0,3388,field(0,3388)+12),out[0],wall[0],face(0,3388,690),v3(0,-1,0));
  }
  // The chalice.
  const turn=(rows: P2[],n=14)=>rows.map(([r,h])=>steps(n,-1.75,1.75).map(a=>face(r*Math.sin(a),h,field(0,h)+8+.8*r*Math.cos(a))));
  for (const part of [[[114,3466],[114,3478]],[[114,3478],[104,3492],[74,3516],[48,3556],[34,3604],[27,3650]],[[27,3650],[44,3658],[50,3676],[40,3694],[28,3704]],[[28,3704],[54,3724],[82,3760],[101,3806],[109,3850]],[[109,3850],[115,3856],[116,3876],[104,3880]],[[104,3880],[60,3872]]] as P2[][]) skin(kit,turn(part),part[0][1]===3880 ? UP : ahead);
  const bowl=(a: number,h: number)=>{ const r=lerp(h,[3724,3760,3806,3850],[54,82,101,109])+4; return face(r*Math.sin(a),h,field(0,h)+8+.8*r*Math.cos(a)); };
  for (let i=-3;i<=2;i++) for (const [a,b,c,d] of [[i+.08,3764,i+.08,3806],[i+.08,3806,i+.26,3826],[i+.26,3826,i+.74,3826],[i+.74,3826,i+.92,3806],[i+.92,3806,i+.92,3764]]) kit.beam(bowl(.42*a+.21,b),bowl(.42*c+.21,d),.006,.006,ahead);
  beasts(kit,v3(face(0,0,0).x,face(0,0,0).y,face(0,0,0).z),0,kit.material);
  // Mural crown, hollow below.
  const crown=(rows: P2[],a0=-1.6,a1=1.6,n=20)=>rows.map(([r,h])=>steps(n,a0,a1).map(a=>face(r*Math.sin(a),h,672+.8*r*Math.cos(a))));
  for (const part of [[[158,4222],[176,4206],[202,4206],[217,4222],[217,4244],[208,4258]],[[208,4258],[216,4264],[216,4274],[209,4280]],[[209,4280],[230,4352]],[[230,4352],[246,4358],[246,4374],[236,4380]],[[236,4380],[239,4404]]] as P2[][]) skin(kit,crown(part),ahead);
  for (const part of [[[158,4222],[196,4350]]] as P2[][]) skin(kit,crown(part),v3(0,-1,0));
  skin(kit,crown([[196,4350],[2,4350]]),v3(0,-1,0)); skin(kit,crown([[240,4404],[212,4404],[212,4350]]),UP);
  for (let i=-9;i<=9;i++) { const a=i*.165, m=crown([[242,4404],[242,4422],[214,4422],[214,4404]],a-.045,a+.045,1); for (let j=0;j<3;j++) kit.quad(m[j][0],m[j][1],m[j+1][1],m[j+1][0],j===1 ? UP : ahead.clone().multiplyScalar(j ? -1 : 1)); for (const k of [0,1]) kit.quad(m[0][k],m[1][k],m[2][k],m[3][k],x.clone().multiplyScalar(k ? 1 : -1)); }
  for (const a of [-1.3,-.46,.46,1.3]) {
    const at=face(236*Math.sin(a),0,672+.8*236*Math.cos(a)), out=face(Math.sin(a),0,Math.cos(a)).sub(face(0,0,0)).normalize(), tower=(rows: P2[],n=12)=>rows.map(([r,h])=>steps(n,0,2*Math.PI).map(b=>v3(at.x+r/1000*Math.cos(b),face(0,h,0).y,at.z+r/1000*Math.sin(b))));
    for (const part of [[[28,4322],[36,4330]],[[36,4330],[37,4414]],[[37,4414],[47,4424],[47,4440]],[[47,4440],[32,4440],[32,4428],[1,4428]]] as P2[][]) { const rows=tower(part); for (let j=0;j<rows.length-1;j++) for (let i=0;i<12;i++) kit.quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i],part[0][0]===47 && !j ? UP : v3(rows[j][i].x+rows[j][i+1].x-2*at.x,part[0][0]===47 && j===2 ? 9 : 0,rows[j][i].z+rows[j][i+1].z-2*at.z)); }
    for (let i=0;i<6;i++) { const b=i*Math.PI/3+.3; kit.box(at.x+.038*Math.cos(b),at.z+.038*Math.sin(b),face(0,4436,0).y,face(0,4458,0).y,.0085,.0085); }
    const side=UP.clone().cross(out), door=(u: number,h: number)=>at.clone().addScaledVector(side,u/1000).addScaledVector(out,.0378).setY(face(0,h,0).y);
    const stone=kit.material; kit.material='stoneDark';
    kit.fan([door(-12,4344),door(12,4344),door(12,4376),door(8,4387),door(0,4391),door(-8,4387),door(-12,4376)],out);
    kit.material=stone;
  }
  // Laurel at his right, palm at his left.
  for (const stem of [[[470,960],[420,680],[220,520],[0,350],[-280,300]],[[470,960],[380,800],[200,790]],[[470,970],[330,930],[180,980]]]) for (const t of steps(8,0,.9)) {
    const a=along(stem as P2[],t), b=along(stem as P2[],t+.1125), z=(q: number)=>880-130*q;
    kit.beam(face(...px(a),z(t)),face(...px(b),z(t+.1)),.022-.012*t,.022-.012*t,ahead);
  }
  LAUREL.forEach(([a,b,c,d,w],i)=>{
    const foot=px([a,b]), tip=px([c,d]), bend=(i%2 ? .16 : -.14), base=lerp(a,[-300,480],[760,860]);
    leaf(kit,steps(4).map(t=>face(foot[0]+(tip[0]-foot[0])*t+bend*(tip[1]-foot[1])*Math.sin(Math.PI*t),foot[1]+(tip[1]-foot[1])*t-bend*(tip[0]-foot[0])*Math.sin(Math.PI*t),base+(i%3)*16+34*Math.sin(Math.PI*t*.9))),w*.86,ahead,{n:4,cup:i%3 ? .24 : -.24,roll:.45*Math.sin(i*2.1)});
  });
  PALM.forEach(([line,w],i)=>{
    const m=line.length-1;
    leaf(kit,line.map((q,k)=>face(...px(q),lerp(q[0],[1200,1400,2060],[862,870,770])+(i%3)*12+(k===m ? -20 : 26*Math.sin(Math.PI*k/m)))),w*.98,ahead,{n:2*m+1,blunt:true,cup:.26,roll:.3*Math.sin(i*1.7)-.1});
  });
}

/** Four faces of an outline given along one of them, turned round the axis. */
const quarter = (p: (k: number)=>Face, line: P2[], h: number) => [0,1,2,3].flatMap(k=>line.map(([u,r])=>p(k)(u,h,r)));

export function pedestal(kit: MeshKit, z: number, detail: Detail) {
  const turn=(k: number): Face=>{ const c=[1,0,-1,0][k], s=[0,1,0,-1][k]; return (x,y,r)=>v3((c*x+s*r)/1000,y/1000,z+(c*r-s*x)/1000); };
  const square=(rows: P2[])=>rise(kit,rows.map(([r,h])=>quarter(turn,[[r,r]],h)));
  const fine=detail<2;
  kit.material='marble';
  // Slab: four corner stones round lower ones.
  const slab=(h: number,up: number,m=806)=>quarter(turn,[[-1545,2207],[-1545,2354],[-m,2354],[-m,2380],[m,2380],[m,2354],[1545,2354],[1545,2207],[2207,2207]].map(([u,r])=>[u,r] as P2),h).map((q,i)=>{ if (up && [3,4].includes(i%9)) q.y-=.075; return q; });
  if (fine) {
    const flat=slab(300,0), top=slab(901,1);
    rise(kit,[flat,top]);
    for (let k=0;k<4;k++) {
      const p=turn(k);
      for (const q of [-1,1]) {
        kit.quad(p(q*806,901,2354),p(q*1545,901,2354),p(q*1470,1013,1470),p(q*801,1013,1470),UP);
        kit.quad(p(q*1545,901,2354),p(q*1545,901,2207),p(q*2207,901,2207),p(q*1470,1013,1470),UP);
        kit.quad(p(q*806,826,2380),p(q*806,901,2354),p(q*801,1013,1640),p(q*801,890,1640),p(-q,0,0).sub(p(0,0,0)));
      }
      kit.quad(p(-806,826,2381),p(806,826,2381),p(806,890,1640),p(-806,890,1640),UP);
      kit.quad(p(-806,826,2381),p(806,826,2381),p(806,902,2381),p(-806,902,2381),p(0,0,1).sub(p(0,0,0)));
    }
  } else square([[2300,300],[2300,901],[1500,1013]]);
  // Blocks before each face, piers with a roll between them, both under one sweep.
  if (fine) {
    for (let k=0;k<4;k++) {
      const p=turn(k), [x,,ahead]=dirs(p);
      kit.quad(p(-801,880,1646),p(801,880,1646),p(801,1745,1646),p(-801,1745,1646),ahead);
      for (const q of [-1,1]) kit.quad(p(q*801,880,1646),p(q*801,880,1000),p(q*801,1745,1000),p(q*801,1745,1646),x.clone().multiplyScalar(q));
      const pier=(rows: P2[],soft: boolean)=>{ // round the corner to the next face
        const line=([r,h]: P2)=>[p(790,h,r),p(r,h,r),p(r,h,790)];
        if (soft) { skin(kit,rows.map(q=>line(q).slice(0,2)),ahead); skin(kit,rows.map(q=>line(q).slice(1)),x); }
        else for (let j=0;j<rows.length-1;j++) { const a=line(rows[j]), b=line(rows[j+1]); const lift=rows[j+1][0]<rows[j][0]-1 ? UP : rows[j+1][0]>rows[j][0]+1 ? v3(0,-1,0) : null; kit.quad(a[0],a[1],b[1],b[0],lift ?? ahead); kit.quad(a[1],a[2],b[2],b[1],lift ?? x); }
      };
      pier([[1462,1005],[1462,1362],[1510,1366]],false);
      pier([[1510,1366],[1508,1488]],false);
      pier([[1508,1488],[1492,1520],[1462,1540],[1420,1546]],true);
      pier([[1420,1546],[1420,1566],[1450,1566]],false);
      pier(steps(8,-Math.PI/2,Math.PI/2).map(a=>[1412+62*Math.cos(a)-(a>0 ? 14*Math.sin(a) : 0),1648+82*Math.sin(a)]),true);
      // The sweep: over the block it runs out farther than over the piers.
      const cove: P2[]=[[1060,2150],[1062,2080],[1078,2000],[1118,1925],[1190,1862],[1290,1816],[1382,1800]], far: P2[]=[[1088,2150],[1092,2070],[1114,1985],[1172,1910],[1290,1850],[1460,1812],[1640,1802]];
      const w=(h: number)=>lerp(h,[1800,2150],[790,412]);
      skin(kit,far.map(([r,h])=>[-1,1].map(q=>p(q*w(h),h,r))),ahead);
      kit.quad(p(-790,1745,1646),p(790,1745,1646),p(790,1802,1640),p(-790,1802,1640),ahead);
      for (const q of [-1,1]) {
        skin(kit,cove.map(([r,h],i)=>[p(q*w(far[i][1]),h,r),p(q*r,h,r)]),ahead);
        skin(kit,cove.map(([r,h],i)=>[p(q*w(far[i][1]),h,r),p(q*w(far[i][1]),far[i][1],far[i][0])]),x.clone().multiplyScalar(q));
        kit.quad(p(q*790,1735,1382),p(q*1382,1735,1382),p(q*1382,1800,1382),p(q*790,1800,1382),ahead);
        kit.quad(p(q*790,1735,1382),p(q*790,1735,1640),p(q*790,1802,1640),p(q*790,1800,1382),x.clone().multiplyScalar(q));
      }
    }
  } else square([[1560,1000],[1540,1745],[1100,2150]]);
  // Mouldings, the slope with a boss on each face, the die.
  const bossed=(rows: [number,number,number][])=>rise(kit,rows.map(([r,h,b])=>quarter(turn,[[-lerp(h,[2293,2790],[448,330]),r],[-lerp(h,[2293,2790],[412,326]),r+b],[lerp(h,[2293,2790],[412,326]),r+b],[lerp(h,[2293,2790],[448,330]),r],[r,r]],h)));
  const plain: [number,number,number][]=[[1060,2150,28],[1096,2158,28],[1104,2172,28],[1104,2206,28],[1076,2214,28],[1072,2252,28],[1096,2262,28],[1096,2286,28],[1152,2294,40],[1152,2430,40],[958,2792,1],[955,2800,0],[947,2800,0],[947,2808,0],[954,2808,0],[941,3108,0]];
  if (fine) bossed(plain); else square([[1100,2150],[1152,2293],[1152,2430],[955,2800],[941,3108]]);
  // Ledge and base of the shaft.
  square(fine ? [[941,3108],[930,3124],[966,3142],[976,3158],[974,3196],[958,3212],[884,3226],[824,3252],[790,3276],[784,3288],[776,3374],[752,3380],[752,3392],[768,3396],[764,3462],[738,3468],[738,3480],[754,3484],[748,3672],[727,3677]] : [[941,3108],[972,3150],[790,3276],[748,3672]]);
  // Lower stage of the shaft with a cut before each edge, upper one with sunk edges.
  if (fine) {
    const cut=(r: number,d: number): P2[]=>[[-r+122,r],[-r+116,r-d],[-r+110,r],[r-110,r],[r-116,r-d],[r-122,r]].flatMap((q,i)=>i===5 ? [q as P2] : [q as P2]);
    const stage=(rows: P2[],d: number)=>rise(kit,rows.map(([r,h])=>quarter(turn,[...cut(r,d).slice(0,3),...cut(r,d).slice(3),[r,r]].sort((a,b)=>a[0]-b[0]) as P2[],h)));
    stage([[727,3677],[674,4502]],14);
    square([[674,4502],[666,4506],[560,4506]]);
    const sunk=(r: number,d: number): P2[]=>[[-r+d,r-d],[-r+128,r-d],[-r+146,r],[r-146,r],[r-128,r-d],[r-d,r-d]];
    const upper=(rows: P2[],d: number,e=d)=>rise(kit,rows.map(([r,h],i)=>quarter(turn,sunk(r,i===rows.length-1 ? e : d),h)));
    upper([[673,4506],[607,5322]],42); upper([[607,5322],[604,5376]],42,2);
    square([[560,5376],[604,5381],[602,5384]]);
  } else square([[748,3672],[674,4504],[604,5381]]);
  square(fine ? [[602,5384],[596,5690],[606,5698],[606,5714],[626,5722],[630,5740],[652,5748],[656,5778],[646,5794],[596,5800]] : [[604,5381],[596,5690],[656,5770],[596,5800]]);
  square([[600,5790],[611,5950],[640,6100],[682,6200],[742,6338]]);
  square(fine ? [[700,6336],[818,6336],[828,6450],[840,6456],[840,6474],[848,6480],[848,6494],[868,6502],[884,6528],[914,6572],[915,6590],[560,6600]] : [[742,6338],[828,6450],[915,6580],[560,6600]]);
  const eight=(r: number,f: number,h: number)=>quarter(turn,[[-f,r],[f,r]],h);
  rise(kit,[eight(770,470,6594),eight(609,388,6765),eight(605,385,7010),eight(576,366,7052)]); kit.fan(eight(576,366,7052),UP);
  if (detail) return;
  for (let k=0;k<4;k++) {
    const p=turn(k);
    kit.material='marble';
    capital(kit,p); console(kit,p);
    if (k) tablet(kit,p); else arms(kit,p);
  }
  kit.material='stoneOld';
  // The dedication, cut across the whole panel of the upper stage.
  const front: Face=(x,y,r)=>turn(0)(x*1000,y*1000,r*1000+lerp(y*1000,[4506,5381],[673,604]));
  capitals(kit,front,'A',5.14,0,.00635,.0125,.0028);
  capitals(kit,front,'JOAQUIM ANTONIO DE AGUIAR',4.975,0,.00635,.0125,.0028);
}

/** Bronze plate cast with the feet, no wider than they need: both shoes show over the edge of the stone in the photographs. */
export function plate(kit: MeshKit, z: number) {
  const ring=(r: number,f: number,h: number)=>[[-f,r],[f,r],[r,f],[r,-f],[f,-r],[-f,-r],[-r,-f],[-r,f]].map(([x,d])=>v3((x-40)/1000,h/1000,z+(d+60)/1000));
  const rows=[ring(400,250,7048),ring(400,250,7116),ring(388,243,7134)];
  rise(kit,rows); kit.fan(rows[2],UP);
}

/** Wrought-iron fence by A. A. Gonçalves and A. M. da Conceição: rings between posts with a flower, every other ring upside down. */
export function fence(kit: MeshKit, z: number, radius: number, base: (a: number)=>number, n=35, light=false) {
  const step=2*Math.PI/n;
  for (let i=0;i<n;i++) {
    const a0=-.1309+i*step, at=(s: number,h: number,d=0)=>{ const a=a0+s/radius; return v3((radius+d)*Math.sin(a),base(a)+h,z+(radius+d)*Math.cos(a)); };
    const out=v3(Math.sin(a0),0,Math.cos(a0)), rod=(line: P2[],m: number,w: number,d: number,s0=0,h0=0,k=1)=>{ if (light) m=Math.ceil(m*.6); for (let j=0;j<m;j++) { const a=along(line,j/m), b=along(line,(j+1)/m); kit.beam(at(s0+k*a[0],h0+k*a[1]),at(s0+k*b[0],h0+k*b[1]),w,d,out); } };
    kit.beam(at(0,-.02),at(0,.05),.034,.034,out); kit.beam(at(0,.05),at(0,.58),.022,.022,out);
    const petals=at(0,.605,.012);
    for (let j=0;j<10;j+=light ? 2 : 1) {
      const q=j*Math.PI/5, c=(s: number,r: number,d: number)=>at(r*Math.cos(q+s),.605+r*Math.sin(q+s),d);
      const petal=[petals,c(-.27,.052,.024),c(-.17,.078,.018),c(.17,.078,.018),c(.27,.052,.024)];
      kit.fan(petal,out); if (!light) kit.fan([...petal].reverse(),out.clone().negate());
    }
    const blade=(line: P2[],w: number)=>leaf(kit,line.map(([s,h],j)=>at(s,h,.004+.018*Math.sin(j))),w,out,{n:light ? 2 : 3,cup:.3});
    for (const q of [-1,1]) {
      rod([[0,.39],[q*.07,.385],[q*.13,.35],[q*.165,.31]],3,.012,.024);
      blade([[q*.008,.10],[q*.05,.165],[q*.12,.185],[q*.185,.15]],24);
      blade([[q*.008,.255],[q*.035,.30],[q*.075,.335]],16); blade([[q*.008,.455],[q*.04,.49],[q*.085,.515]],16);
    }
    const mid=step*radius/2, k=i%2 ? -.28 : .28;
    const turns=light ? 10 : 18, ring=steps(turns,0,2*Math.PI).map(a=>[.28*Math.cos(a),.28*Math.sin(a)] as P2);
    for (let j=0;j<turns;j++) kit.beam(at(mid+ring[j][0],.315+ring[j][1]),at(mid+ring[j+1][0],.315+ring[j+1][1]),.012,.026,out);
    rod([[-.06,.92],[.14,.86],[.2,.55],[.06,.12],[-.28,-.06],[-.62,.02],[-.84,.3]],7,.009,.014,mid,.315,k);
    rod([[-.03,.92],[.26,.72],[.4,.36],[.58,.02],[.94,-.14]],5,.009,.014,mid,.315,k);
    rod([[.08,.84],[.18,.46],[.05,.02],[-.1,-.42],[-.13,-.74],[0,-.98]],5,.009,.014,mid,.315,k);
    for (const line of [[[-.66,0],[-.84,.2],[-.9,.46]],[[.6,0],[.78,-.12],[.98,-.12]],[[-.1,-.5],[-.13,-.78],[.02,-.98]]] as P2[][]) blade(line.map(([s,h])=>[mid+s*k,.315+h*k]),20);
  }
}

/** The same fence from farther off. */
export function simpleFence(kit: MeshKit, z: number, radius: number, base: (a: number)=>number, n=35, sides=8) {
  const step=2*Math.PI/n, turn=2*Math.PI/sides;
  for (let i=0;i<n;i++) {
    const a0=-.1309+i*step, at=(s: number,h: number)=>{ const a=a0+s/radius; return v3(radius*Math.sin(a),base(a)+h,z+radius*Math.cos(a)); };
    const out=v3(Math.sin(a0),0,Math.cos(a0)), mid=step*radius/2;
    kit.beam(at(0,0),at(0,.66),.026,.026,out);
    for (let j=0;j<sides;j++) kit.beam(at(mid+.28*Math.cos(j*turn),.315+.28*Math.sin(j*turn)),at(mid+.28*Math.cos((j+1)*turn),.315+.28*Math.sin((j+1)*turn)),.016,.016,out);
  }
}
