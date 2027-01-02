import { Vector3 } from 'three';
import { block575, pair575 } from './lagar575Plan.ts';
import type { House, Ground, CompoundRoof, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress } from './castro479.ts';
import { boards, d, w } from './flores483.ts';
import { plan } from './surveyKit.ts';
import { box, chimney, rail } from './queiros596.ts';
import { sheet, type Draw, type Wall } from './seaSheet.ts';
import { strip } from '../../src/world3d/landmarks/parts.ts';
import { gallery575, galleryMatches575, lagar575Plan, north575, shops575, south575 } from './lagar575Plan.ts';

// Rua do Lagar, 2026. See dossiers/today/rua-do-lagar-575.
const gable=527280793, longWing=108158724, pink=1183152047;
const west=973968436, east=938606820, shell=569590385;
const wedge=307047358;
const shed=298825750, leanTo=1915341748;
const courtyardPlans=new WeakMap<CompoundRoof,ReturnType<typeof lagar575Plan>>();
const anchor:Record<number,[P,P,number]>={
  [block575]:[[-1194.7,1160.4],[-1195.2,1173.2],4],
  [pair575]:[[-1195.2,1175.5],[-1195.6,1191.9],4],
  [shed]:[[-1166.4,1170],[-1165.5,1184.6],4],
  [leanTo]:[[-1165.5,1186.9],[-1166.4,1196.5],4],
  [north575]:[[-1193.8,1100.7],[-1194.3,1113.9],4],
  [shops575]:[[-1194.3,1116.2],[-1194.7,1132.6],4],
  [south575]:[[-1194.3,1134.4],[-1194.7,1147.2],4],
  [wedge]:[[-1160,1144],[-1159.6,1117.6],5],
  [shell]:[[-1213.4,1137.6],[-1212.9,1091.1],6],
  [gable]:[[-1175.6,1033.2],[-1174.2,1041.9],14],
  [longWing]:[[-1174.2,1049.6],[-1169.6,1071.5],7],
  [pink]:[[-1168.3,1078.8],[-1166.4,1085.6],4],
};

function matches(h:House) {
  if(h.seed===west || h.seed===east)return galleryMatches575(h);
  const a=anchor[h.seed],r=h.outline;
  return !!a && !!r && r.length===a[2] && [0,1].every(i=>{
    const ref=i===0 ? a[0] : a[1];
    return Math.hypot(r[i][0]-ref[0],r[i][1]-ref[1])<.4;
  });
}

export function lagar575House(h:House):House {
  const r=h.outline;
  if (!r || !matches(h) || h.front || h.profile || h.lidar?.parts || h.lidar?.compound || h.lidar?.planes) return h;
  const p=plan(r), {pitch}=p;
  const roof=(floor:number,eaves:number,ridge:number,compound:CompoundRoof,floors=1,openingEaves?:number):House=>{
    const shift=(v:number)=>v+h.floor-floor;
    return {...h,floor,floors,land:h.land?.map(v=>typeof v==='number'?shift(v):v.map(shift)),
      lidar:{eaves,ridge,compound,...(openingEaves && {openingEaves})}};
  };
  switch (h.seed) {
    case shed:
      return roof(107.29,109.49,111.19,{slopes:[
        pitch(110.3054,.4749,.0286),pitch(112.0047,-.4706,-.0124)],groups:[[0,1]]});
    case leanTo:
      return roof(108.31,110.59,112.34,{slopes:[pitch(111.871,-.2511,-.0034)],groups:[[0]],
        caps:[chimney(p,7.44,7.98,.82,1.37,112.37)]});
    case pair575:
    case block575: {
      const court=lagar575Plan(h,2026);
      if(!court)return h;
      const body=h.seed===pair575
        ? roof(111.69,115.36,117.16,{slopes:[pitch(115.3525,.0087,.0094),
          pitch(117.1741,.0121,-.0094),pitch(115.4-12*8.52,0,12)],groups:[[1,2],[0]],finish:'gravel'},1,117.11)
        : roof(109.04,121.09,124.71,{slopes:[pitch(121.093,.0081,.4145),pitch(126.4247,-.0075,-.3576),
          pitch(121.8315,.3578,-.0015),pitch(128.5218,-.3404,.0089)],groups:[[0,1,2,3]],caps:[
          {ring:p.box(2.07,5.46,8.17,11.91),plane:pitch(123.76,0)},
          chimney(p,5.27,6.11,.22,1.02,123.88),chimney(p,5.26,6.08,18.86,19.65,123.86),
          chimney(p,3.21,5.32,5.31,6.21,124.68),chimney(p,3.14,5.21,13.43,14.18,124.55),
          chimney(p,10.48,11.49,2.1,2.95,124.43),chimney(p,10.22,11.31,16.98,17.74,124.43)
        ]},4,121.29);
      courtyardPlans.set(body.lidar!.compound!,court);
      return body;
    }
    case wedge:
      return roof(106.17,109.29,109.57,{slopes:[pitch(109.288,.0407,.0003)],groups:[[0]],finish:'limeSmoke'});
    case shops575:
    case north575:
    case south575: {
      const court=lagar575Plan(h,2026);
      if(!court)return h;
      const north=h.seed===north575;
      const a=north?2.45:9.96,b=north?4.65:11.77,u=north?9.57:4.54;
      const caps=[
        {ring:p.box(north?.17:4.06,north?9.64:12.39,8.35,12.03),plane:pitch(north?120.66:122.85,0)},
        ...[8.15,12.13].map(x=>chimney(p,a,b,x-.17,x+.17,north?121.72:123.93)),
        ...[4.27,6.11,14.22,15.92].map(x=>chimney(p,u-.41,u+.41,x-.29,x+.29,north?121.07:123.26)),
        ...(north?[chimney(p,4.14,4.83,2.1,2.82,121.63)]:[])
      ];
      const body=h.seed===shops575
        ? roof(108.99,112.39,112.5,{slopes:[pitch(112.392,.0131,.0014)],groups:[[0]],finish:'gravel'})
        : north ? roof(106.22,117.52,120.69,{slopes:[
          pitch(117.522,.0061,.3818),pitch(123.002,-.0098,-.376),pitch(118.053,.3926,-.0043),
          pitch(125.908,-.3898,-.0014)],groups:[[0,1,2,3]],caps},4,118.03)
        : roof(107.76,119.67,122.91,{slopes:[
          pitch(119.674,.0054,.3904),pitch(125.132,-.0059,-.3828),pitch(120.265,.3789,-.0104),
          pitch(127.93,-.3867,.0059)],groups:[[0,1,2,3]],caps},4,120.2);
      courtyardPlans.set(body.lidar!.compound!,court);
      return body;
    }
    case west:
    case east: {
      const left=h.seed===west, q=plan(r,left?12:0),s=q.pitch;
      const top=left?123.12:121.55, a=left?8.66:10, b=left?17.1:18.46;
      const front=left?4.35:4,back=left?9.18:8.48;
      // The central flat roof and its two raised margins stand above both hips.
      const caps=[
        box(q,a,b,front,back,top),box(q,a-.36,a+.42,front,back+.12,top+.65),
        box(q,b-.46,b+.42,front,back+.12,top+.65),
        box(q,left?12.14:13.12,left?14.18:15.72,back,12.41,left?122.08:120.54),
        ...(left ? [chimney(q,14.68,15.53,3.8,4.62,124.44),
          chimney(q,5.54,7.21,7.93,8.78,123.18),chimney(q,18.97,19.87,8.27,9.19,123.12)] :
          [chimney(q,12.93,13.62,2.38,3.02,122.14),chimney(q,4.01,4.7,5.08,6.03,121.82),
            chimney(q,23.69,24.35,5.05,6.15,122.16)])
      ];
      return left ? roof(103.71,119.61,123.8,{slopes:[
        s(119.947,.391,-.006),s(125.116,-.394,.008),s(120.306,.003,.396),
        s(130.297,.001,-.384),s(119.67,0),s(119.49,0)],groups:[[0,1,2,3],[4,2,3],[5]],caps},5,119.76)
        : roof(102.6,118.24,122.2,{slopes:[
          s(118.798,.416,-.003),s(123.347,-.407,.003),s(118.225,.009,.397),
          s(130.067,-.016,-.412)],groups:[[0,1,2,3]],caps},5,118.72);
    }
    case shell: {
      // Two flat upper storeys flank the stair. Its street end stays low.
      const plateau=(a:number,b:number,y:number)=>[pitch(y,0),pitch(y-9*a,0,9),pitch(y+9*b,0,-9)];
      return roof(107.16,111.58,116.77,{finish:'gravel',slopes:[
        ...plateau(20,25.15,116.17),pitch(90,9),...plateau(10.82,20.5,116.75),
        ...plateau(24.77,34.19,115.65),pitch(112.85,0),pitch(112.85+23.4*6,0,-6),pitch(111.6,0)],
        groups:[[0,1,2,3],[4,5,6],[7,8,9],[10,11],[12]],
        caps:[box(p,34.19,45.95,.49,.87,112.67),box(p,45.55,45.95,.87,8.64,112.67),
          box(p,37.68,45.95,8.64,9.16,113.26)]},2,116.17);
    }
    case gable:
      // Lower north end and raised strip interrupt the long west pitch.
      return roof(99.86,101.86,104.86,{slopes:[
        pitch(103.371,.4345,-.0266),pitch(106.066,-.4154,.0234),pitch(104.115,-.2028,.0147),
        pitch(102.129,.01,.2575),pitch(98.74,0,2.26),pitch(104.489,.0592,.0135),pitch(119.4,0,-1.96),
        // The narrow pitch by the retaining wall drains towards the stack.
        pitch(102.938,-.2544,.0192)],
        groups:[[0,1,4],[0,2,4],[3,1,0],[4,5,6,1],[4,7]],caps:[chimney(p,13.69,14.58,-.15,.42,104.89)]},1,102.2);
    case longWing:
      return roof(100.76,102.98,103.3,{slopes:[pitch(103.153,-.0256,.0064)],groups:[[0]],finish:'limeSmoke'});
    case pink:
      return roof(102.96,105.58,105.77,{slopes:[pitch(105.765,-.0256,-.006)],groups:[[0]],finish:'red'});
    default:return h;
  }
}

// The two hoods overlap in the view from the square. They share the
// measured shaft and differ in height by about twenty centimetres.
function flues(h:House,{kit}:Parameters<Draw>[0]) {
  const p=plan(h.outline!);
  const plate=(y:number)=>p.box(13.68,14.59,-.16,.43).map(([x,z])=>new Vector3(x,y,z));
  kit.material='white';
  kit.loft(plate(104.887),plate(104.904),[true,true]);
  for(const [u,v,peak] of [[13.93,-.035,105.13],[14.34,.305,105.33]]) {
    const box=(y:number)=>p.box(u-.142,u+.142,v-.135,v+.135).map(([x,z])=>new Vector3(x,y,z));
    const at=(s:number,t:number,y:number)=>{
      const [x,z]=p.at(u+s,v+t);
      return new Vector3(x,y,z);
    };
    kit.material='white';
    kit.loft(box(104.885),box(peak-.22),[true,true]);
    kit.material='dark';
    kit.loft(box(peak-.22),box(peak-.091),[true,true]);
    kit.material='tile';
    for(const sign of [-1,1]) {
      const face=(dy:number)=>[at(-.19,sign*.179,peak-.108+dy),at(-.19,0,peak+dy),
        at(.19,0,peak+dy),at(.19,sign*.179,peak-.108+dy)];
      kit.loft(face(-.035),face(0),[true,true]);
    }
  }
}

function atSquare(h:House) {
  if(h.seed===gable) return sheet(h,[102.2],{
    0:[],2:[],5:[],6:[w(4.05,.43,100.91,101.67)],7:[],8:[],10:[],12:[],13:[]
  },{wall:'white',band:'limeAsh',wide:.05,frontAfar:true},d=>flues(h,d));
  if(h.seed===longWing) return sheet(h,[103],{0:[],2:[],5:[w(6.5,.4,101.72,102.63)]},
    {wall:'limeSand',band:'limeAsh',wide:.06},({kit,f,v})=>{
      kit.material='iron';
      f.block(0,f.l,v(102.8),v(102.94),0,.085);
    },{},2);
  return sheet(h,[105.6],{0:[],2:[
    w(4.74,.25,104.69,105.05,{grid:[1,1],frame:'iron'}),
    boards(5.61,.415,105.05,'limeSmoke')]},
    {wall:'pink',low:'pink',band:'rose',wide:.045,frontAfar:true},d=>{
      const {kit,f,v,side,detail}=d;
      kit.material='doorCrimson';
      f.slab(0,f.l,v(105.33),v(105.71),-.04,.07);
      const back=side(0);
      back.slab(0,back.l,v(105.46),v(105.79),-.04,.05);
      rail({...d,f:back},.04,back.l-.04,105.73,0,'iron',1.12);
      if(detail===2) return;
      kit.material='timberDark';
      f.block(0,f.l,v(105.246),v(105.33),0,.073);
      kit.material='terracottaBrown';
      f.slab(4.86,6.18,v(105.283),v(105.399),.054,.40);
      kit.material='oxblood';
      f.block(0,3.34,v(102.62),v(104.61),0,.02);
      // The boundary of the brown render follows the stair on the left.
      const base=(top:boolean)=>[[3.34,0],[4,0],[4,.02],[3.34,.02]].map(([u,a])=>{
        const [x,z]=f.point(u,a);
        return new Vector3(x,v(top ? u<4 ? 104.61 : 103.93 : 102.62),z);
      });
      kit.loft(base(false),base(true),[true,true]);
      f.block(4,5.15,v(102.62),v(103.93),0,.02);
      f.block(6.07,f.l,v(102.62),v(103.93),0,.02);
      kit.material='ironWhite';
      for(const u of [4.59,4.69,4.79,4.89])
        f.slab(u-.012,u+.012,v(104.66),v(105.08),.018,.052);
    },{},2);
}

// Cream spandrels describe the same shallow arc on each residential level.
function arcades({f,kit,v,detail}:Parameters<Draw>[0],left:boolean,levels:number[]) {
  const centre=left?13.06:14.42, span=left?9.74:9.9, reach=left?2.02:3.23;
  const tip=left?.38:.9;
  const depth=(u:number)=>reach-(reach-tip)*((u-centre)/span)**2;
  const n=detail===2?10:detail?20:36;
  const edge=(offset:number,back=false)=>Array.from({length:n+1},(_,i)=>{
    const u=centre+span*(2*i/n-1);
    const [x,z]=f.point(u,back?-.015:depth(u)+offset);
    return [x,z] as [number,number];
  });
  const outer=edge(0),inner=edge(-.14),base=edge(0,true);
  kit.material='white';
  if(left) {
    f.slab(.035,27,v(109.92),v(levels[0]),-.015,.25);
    f.slab(9.04,18.54,v(109.92),v(110.28),.25,1.42);
  } else {
    for(const [a,b] of [[0,centre-span],[centre+span,f.l]])
      f.slab(a,b,v(levels[0])-.35,v(levels[3])+1.075,-.015,tip);
    f.slab(10.8,18.4,v(107.71),v(107.84),-.015,.86);
  }
  for(const [i,y] of levels.entries()) {
    kit.material='white';
    strip(kit,base,outer,v(y)-.21,v(y));
    kit.material='limeAsh';
    strip(kit,inner,outer,v(y)-.012,v(y)+1.03);
    kit.material='ironWhite';
    strip(kit,edge(-.15),edge(.015),v(y)+1.03,v(y)+1.075);
    if(i===3 || detail===2)continue;
    for(const u of [centre-4.4,centre+4.4]) {
      const out=depth(u)-.12;
      kit.material='glass';
      f.slab(u-.023,u+.023,v(y),v(y)+2.19,0,out);
      kit.material='iron';
      f.slab(u-.04,u+.04,v(y)+2.17,v(y)+2.22,0,out);
      f.slab(u-.04,u+.04,v(y),v(y)+2.2,out-.05,out);
    }
  }
}

function bars({kit,v}:Parameters<Draw>[0],s:Wall,a:number,b:number,y:number,out:number) {
  kit.material='iron';
  for(let i=1;i<=4;i++)s.slab(a,b,v(y)+.236*i,v(y)+.236*i+.038,out-.018,out+.018);
  for(const u of [a,b-.036])s.slab(u,u+.036,v(y),v(y)+.98,out-.02,out+.02);
}

function terraceSide(draw:Parameters<Draw>[0],k:number,levels:number[]) {
  const s=draw.side(k),{kit,v}=draw;
  const end=levels[3],base=levels[0];
  kit.material='brick';
  let prev=base-.25;
  for(const y of levels.slice(0,3)) {
    s.block(4.02,8.4,v(prev),v(y+1.23),0,.05);
    for(const [a,b] of [[4.02,4.89],[5.59,6.83],[7.53,8.4]])
      s.block(a,b,v(y+1.23),v(y+1.93),0,.05);
    prev=y+1.93;
  }
  s.block(4.02,8.4,v(prev),v(end)-.03,0,.05);
  for(const y of levels) for(const [a,b] of [[1.46,4.37],[8.05,10.96]]) {
    kit.material='white';
    s.slab(a,b,v(y)-.16,v(y),0,1.08);
    if(y===end)continue;
    bars(draw,s,a,b,y,1.04);
    for(const u of [a,b-.04])for(let i=1;i<=4;i++)
      s.slab(u,u+.04,v(y)+.236*i,v(y)+.236*i+.038,0,1.04);
  }
}

const glazing=(u:number,half:number,y:number,top:number,n=2)=>
  w(u,half,y,top,{frame:'iron',grid:[n,1]});
function sideLights(levels:number[]) {
  return levels.slice(0,3).flatMap(y=>[
    glazing(2.85,.78,y+.05,y+2.32),glazing(5.24,.32,y+1.26,y+1.9,1),
    glazing(7.18,.32,y+1.26,y+1.9,1),glazing(9.58,.78,y+.05,y+2.32)]);
}

function twins(h:House) {
  const left=h.seed===west,main=left?12:0, centre=left?13.06:14.42;
  const levels=left?[110.46,113.48,116.5,119.54]:[109.21,112.24,115.27,118.3];
  const {top:store,floors,piers}=gallery575(left);
  const upper=levels.slice(0,3).flatMap(y=>[
    ...(left?[glazing(1.47,.56,y+.06,y+2.29,1),glazing(25.26,.56,y+.06,y+2.29,1)]:[]),
    glazing(centre-6.56,1.65,y+.06,y+2.33,3),glazing(centre-2.85,.83,y+.06,y+2.33),
    glazing(centre,.63,y+1.1,y+2.33),glazing(centre+2.85,.83,y+.06,y+2.33),
    glazing(centre+6.56,1.65,y+.06,y+2.33,3)]);
  const entry=(u:number,half:number)=>d(u,half,store+2.82,{glazed:true,colour:'iron',y0:store,raisedEntry:true,walk:'stone'});
  const shop=(u:number,half:number)=>glazing(u,half,store+.07,store+2.86,2);
  const rows:Record<number,Hole[]>={};
  if(left) {
    rows[12]=[glazing(21.22,2.77,104.16,105.81,5),glazing(25.26,1.14,104.16,105.81),
      {...shop(1.73,1.41),recess:.48},entry(4.7,.89),shop(7.42,1.5),shop(10.73,1.15),entry(13.45,1.07),
      shop(16.36,1.22),shop(20.9,1.8),{...shop(25.47,1.19),recess:.48},...upper];
    rows[11]=[shop(1.58,.74),shop(5.97,2.48),shop(9.89,.7),...sideLights(levels)];
    rows[0]=[];rows[2]=[];
    rows[1]=[{...glazing(2.76,2,103.87,105.86,3),lowSill:true},shop(2.84,1.46),
      ...levels.slice(0,3).map(y=>glazing(2.8,1.24,y+.07,y+2.31))];
    rows[3]=[d(2.05,.64,105.96,{glazed:true,colour:'iron'}),{...glazing(4.45,1.53,103.88,105.88),lowSill:true},
      shop(1.09,.72),shop(4.57,1.22),...levels.slice(0,3).flatMap(y=>[
        glazing(3.75,.48,y+.08,y+2.3,1),glazing(5.23,.48,y+.08,y+2.3,1)])];
    rows[6]=[104.86,107.06,...levels.slice(0,3).map(y=>y+1)].flatMap((y,i)=>
      [1.73,4.73,7.73].map(u=>glazing(u,.81,y,y+(i===0?.89:1.26))));
  } else {
    rows[0]=[shop(1.7,1.24),shop(5.28,1.68),shop(9.05,1.7),entry(11.86,.76),
      {...entry(14.15,.48),colour:'timberDark',y1:107.39},
      ...[16.68,19.98,22.85,25.64].map((u,i)=>glazing(u,i===1?1.06:.93,106.34,107.74)),...upper];
    rows[1]=[glazing(5.24,.32,106.26,106.97,1),glazing(7.18,.32,106.26,106.97,1),...sideLights(levels)];
    rows[3]=[...[1,3.55,5.7,7.92].map(u=>glazing(u,.43,103.75,104.57,1)),
      shop(1.47,.76),shop(5.73,2.38),shop(9.33,.75),...sideLights(levels)];
  }
  return sheet(h,[store,...levels],rows,
    {wall:'white',band:'limeAsh',wide:.046,deep:.14,frame:'iron',frontAfar:true},draw=>{
      const {kit,f,v,side}=draw;
      arcades(draw,left,levels);
      terraceSide(draw,left?11:1,levels);
      if(!left)terraceSide(draw,3,levels);
      else {
        const north=side(3);
        kit.material='brick';
        north.block(.01,2.97,v(levels[0])-.24,v(levels[3]),0,.045);
        for(const y of levels)for(const [k,a,b] of [[1,.81,4.84],[3,2.83,6.34]]) {
          const s=side(k);
          kit.material='white';s.slab(a,b,v(y)-.16,v(y),0,1.04);
          if(y===levels[3])continue;
          bars(draw,s,a,b,y,1);
          for(const u of [a,b-.04])for(let i=1;i<=4;i++)
            s.slab(u,u+.04,v(y)+.236*i,v(y)+.236*i+.038,0,1);
        }
        for(const y of levels.slice(0,3))for(const u of [1.47,25.26])bars(draw,f,u-.64,u+.64,y,.086);
        kit.material='iron';
        for(let i=0;i<14;i++)north.block(.03,1.28,v(store)+i*.22,v(store)+i*.22+.13,.01,.12);
      }
      for(const [i,[a,b,c,e,y]] of floors.entries()) {
        kit.material=i?'stone':'limeAsh';
        const base=left?(i?104.5:y-.22):102.95;
        f.slab(a,b,v(base),v(y),c,e);
      }
      if(left)f.block(.06,9.2,v(104),v(105.90),0,1.34);
      kit.material='white';
      for(const [a,b,c,e,y] of piers)
        f.slab(a,b,v(!left && a>=13.04?102.95:store),v(y),c,e);
      if(left) bars(draw,f,3.38,26.91,store,1.35);
      else {
        // The shop is up to the left. From the same landing a separate
        // short flight leads straight to the recessed residential entrance.
        bars(draw,f,.15,13.04,store,1.62);
        const end=(u:number,y:number)=>{
          const [x,z]=f.point(u,1.62);
          return new Vector3(x,v(y),z);
        };
        for(let i=1;i<=4;i++)kit.beam(end(13.04,store+i*.236),end(13.62,104.31+i*.236),
          .038,.038,new Vector3(f.n[0],0,f.n[1]));
        f.slab(13.58,13.62,v(104.31),v(105.29),1.6,1.64);
      }
      if(left) {
        kit.material='iron';
        for(let i=0;i<9;i++)f.block(9.25,18.38,v(104.53)+i*.14,v(104.63)+i*.14,0,.046);
        if(draw.detail===2)return;
        // Two small access panels in the plinth, not street entrances.
        kit.material='limeSmoke';
        f.slab(4,5.4,v(105.23),v(105.81),1.34,1.35);
        kit.material='ironWhite';
        for(const a of [4.035,4.715])f.slab(a,a+.65,v(105.26),v(105.78),1.35,1.364);
        kit.material='iron';
        f.slab(6.75,8.09,v(105.36),v(105.825),1.34,1.357);
        kit.material='limeSmoke';
        for(let i=0;i<5;i++)f.slab(6.77,8.07,v(105.4+i*.088),v(105.425+i*.088),1.357,1.38);
      }
    },{},main);
}

function unfinished(h:House) {
  const bays=[
    [1.71,3.55,109.48,112.43],[3.57,6.23,109.83,112.43],[6.58,10.69,109.83,112.43],
    [13.52,18.55,109.57,112.49],[20.41,24.53,108.65,111.99],[26.52,31.72,109.04,111.52],
    [34.35,39.66,108.68,111.43],[40.07,45.11,108.68,111.43]];
  // A floor behind a wire enclosure, without glass or a finished storefront.
  const row=bays.map(([a,b,sill,head])=>w((a+b)/2,(b-a)/2,sill,head,{pane:'dark',own:true,recess:1.02}));
  for(const [a,sill] of [[12.2,114.03],[26,113.28]])
    for(const u of [a+1.57,a+5.06])row.push(glazing(u,1.43,sill,sill+1.57));
  // The midpoint of the front is in the lower gap between both upper volumes.
  return sheet({...h,lidar:undefined},[112.63,116.17],{0:row,1:[],2:[],3:[],4:[],5:[]},
    {wall:'limeSand',band:'limeAsh',wide:.035},({kit,f,v,detail})=>{
      for(const [a,b,sill,head] of bays) {
        kit.material='brick';
        f.panel(a,b,v(sill),v(head),-.993);
        kit.material='iron';
        f.block(a,b,v(head-.55),v(head-.51),-.025,.02);
        if(detail===0) {
          for(let u=a+.19;u<b;u+=.19)f.block(u-.005,u+.005,v(sill),v(head-.51),-.02,-.008);
          for(let y=sill+.23;y<head-.55;y+=.23)f.block(a,b,v(y),v(y+.012),-.02,-.008);
        }
        kit.material='limeAsh';
        if(sill>108.67 && a>2)f.block(a,b,v(sill-.48),v(sill),0,.035);
      }
      kit.material='brick';
      for(let i=0;i<17;i++)f.slab(20.41+4.12*i/17,20.41+4.12*(i+1)/17,
        v(108.65),v(108.65+3.38*(i+1)/17),-.993,-.45);
      kit.material='white';
      for(const [a,b,base,sill,top] of [[10.95,20.33,112.61,114.03,116.69],[24.99,34,112.03,113.28,115.59]]) {
        const start=a<20?12.2:26;
        f.block(a,b,v(base),v(sill-.05),0,.055);
        f.block(a,b,v(sill+1.62),v(top),0,.055);
        for(const [l,r] of [[a,start+.09],[start+3.05,start+3.58],[start+6.54,b]])
          f.block(l,r,v(sill-.05),v(sill+1.62),0,.055);
      }
    });
}

type Courtyard=NonNullable<ReturnType<typeof lagar575Plan>>;
function landings({kit,detail}:Parameters<Draw>[0],court:Courtyard) {
  for(const parts of [court.floors,court.walls]) {
    kit.material=parts===court.floors?'stone':'limeAsh';
    for(const {ring,height,slope} of parts) {
      if(slope) {
        const q=ring.map(([x,z])=>new Vector3(x,slope(x,z),z));
        kit.quad(q[0],q[1],q[2],q[3],new Vector3(0,1,0));
        for(const [a,b] of [[0,1],[1,2],[2,3]])kit.quad(q[a],q[b],q[b].clone().setY(104),q[a].clone().setY(104),
          new Vector3(q[b].z-q[a].z,0,q[a].x-q[b].x));
        continue;
      }
      const [[a,b],[c,d],[e,f],[g,j]]=ring;
      strip(kit,[[a,b],[c,d]],[[g,j],[e,f]],104.12,height);
    }
  }
  if(detail===2)return;
  // Two small screened vents on the east faces of the retaining walls.
  for(const {ring,height} of court.walls.slice(0,2)) {
    const x=ring[1][0],z=(ring[1][1]+ring[2][1])/2,y=height-1.42;
    kit.material='limeSmoke';
    strip(kit,[[x,z-.36],[x,z+.36]],[[x+.04,z-.36],[x+.04,z+.36]],y-.25,y+.25);
    kit.material='iron';
    strip(kit,[[x+.04,z-.29],[x+.04,z+.29]],[[x+.05,z-.29],[x+.05,z+.29]],y-.19,y+.19);
    kit.material='limeAsh';
    for(let i=-1;i<=1;i++)strip(kit,[[x+.05,z-.29],[x+.05,z+.29]],
      [[x+.066,z-.29],[x+.066,z+.29]],y+.09*i,y+.09*i+.02);
  }
}

function glassRail(draw:Parameters<Draw>[0],s:Wall,a:number,b:number,y:number,depth:number,top:boolean) {
  const {kit,v}=draw;
  kit.material='white';
  s.slab(a,b,v(y)-.17,v(y),0,depth);
  if(top)return;
  kit.material='glass';
  s.slab(a,b,v(y),v(y)+.93,depth-.08,depth-.055);
  for(const u of [a,b-.03])s.slab(u,u+.03,v(y),v(y)+.93,0,depth-.07);
  kit.material='iron';
  s.slab(a,b,v(y)+.92,v(y)+.955,depth-.085,depth-.033);
  const n=Math.ceil((b-a)/1.62);
  for(let i=0;i<=n;i++) {
    const u=a+(b-a-.04)*i/n;
    s.slab(u,u+.04,v(y),v(y)+.94,depth-.09,depth-.04);
  }
  for(const u of [a,b-.04])s.slab(u,u+.04,v(y)+.92,v(y)+.955,0,depth-.04);
}

function flats(h:House,court:Courtyard) {
  const north=h.seed===north575,inside=north?1:3,outside=north?3:1;
  const r=h.outline!,street=plan(r),back=plan(r,2),entry=plan(r,inside);
  const level=north?108.43:110.44,upper=[level+3.1,level+6.15],cap=level+9.13;
  const a=north?street.l-2.67:2.67,b=north?2.45:back.l-2.45;
  const lights=(at:number,slit:number,garage:boolean)=>[
    glazing(at,1.56,level+.54,level+2.35,3),
    glazing(slit,.94,level+1.41,level+2.09),
    ...upper.flatMap(y=>[glazing(at,1.56,y+.06,y+2.36,3),glazing(slit,.94,y+1.41,y+2.09)]),
    ...(garage?[boards(b,1.68,level-.17,'limeAsh',{entryLeaf:'tilting'})]:[])];
  const rows:Record<number,Hole[]>={
    0:lights(a,north?6.74:6.19,false),2:lights(b,north?6.3:6.54,true),
    [inside]:[d(entry.l/2,.98,level+2.34,{glazed:true,colour:'iron',y0:level,raisedEntry:true})],
    [outside]:[glazing(3.43,.44,level-1.08,level-.55),glazing(7.5,.44,level-1.08,level-.55)]
  };
  for(const y of [level,...upper]) {
    for(const u of [2.4,6.51,14.53,18.64]) {
      const wide=u>4 && u<17;
      rows[outside].push(glazing(u,wide?1.88:1.04,y+(y===level?.34:.06),y+2.36,wide?3:2));
      rows[inside].push(glazing(u,y===level?.91:1.31,y+(y===level?1.02:.08),y+2.28));
    }
  }
  return sheet(h,[level,...upper,cap],rows,
    {wall:'limeSand',band:'limeAsh',frame:'ironWhite',wide:.035,deep:.12,frontAfar:true},draw=>{
      landings(draw,court);
      if(draw.detail===2)return;
      const {kit,v,f,side,detail}=draw, rear=side(2),red=side(inside),pale=side(outside);
      for(const y of [...upper,cap]) {
        glassRail(draw,f,a-2.39,a+2.39,y,1.19,y===cap);
        for(const [l,r] of [[.63,9.01],[12.02,20.36]])glassRail(draw,pale,l,r,y,1.22,y===cap);
        for(const [l,r] of [[1.63,8.47],[12.68,19.5]])glassRail(draw,red,l,r,y,1.15,y===cap);
      }
      for(const y of [level,...upper,cap])glassRail(draw,rear,b-2.28,b+2.28,y,1.07,y===cap);
      for(const [l,r] of [[1.2,3.55],[4.4,8.59],[12.45,16.59],[17.46,19.77]])bars(draw,pale,l,r,level+.17,.072);
      const panel=(s:Wall,start:number,end:number,base:number,top:number)=>{
        kit.material='iron';s.block(start,end,v(base),v(top),.012,.045);
        kit.material='limeSmoke';
        for(let y=base+.05;y<top;y+=detail===0?.12:.29)s.block(start,end,v(y),v(y+.033),.044,.098);
      };
      panel(pale,9.25,11.8,level+.09,cap+.07);
      panel(red,9.52,11.52,level+2.99,cap-.12);
      // Trim the brick facing around the measured openings on all three levels.
      for(const y of [level,...upper]) {
        kit.material='brick';
        const top=y===upper[1]?cap:y+3.05;
        const holes=rows[inside].filter(o=>o.y0>=y && o.y0<top).sort((a,b)=>a.u-b.u);
        let x=0;
        for(const o of holes) {
          const l=o.u-o.half-.046,r=o.u+o.half+.046;
          red.block(x,l,v(y),v(top),0,.017);
          if(o.y0>y+.06)red.block(l,r,v(y),v(o.y0-.05),0,.017);
          red.block(l,r,v(o.y1+.05),v(top),0,.017);
          x=r;
        }
        red.block(x,red.l,v(y),v(top),0,.017);
      }
      kit.material='white';
      red.slab(entry.l/2-1.56,entry.l/2+1.56,v(level+2.73),v(level+2.92),0,1.21);
      const garage=side(2);
      kit.material='limeSmoke';
      for(let j=1;j<=4;j++)garage.block(b-1.63,b+1.63,v(h.floor+j*.39),v(h.floor+j*.39+.022),-.08,-.064);
      // Handrails at the two outward edges of the eastern flight.
      const steps=north?12:17, treads=court.floors.slice(-steps-1,-1);
      kit.material='iron';
      for(const [i,t] of treads.entries()) {
        const [p,q]=[t.ring[2],t.ring[3]];
        const post=(y:number)=>new Vector3(p[0],y,p[1]);
        if(i%3===0 || i===steps-1)kit.beam(post(t.height),post(t.height+.91),.04,.04,new Vector3(0,0,1));
        for(const dy of [.56,.89])kit.beam(post(t.height+dy),
          new Vector3(q[0],t.height+dy+.17,q[1]),.033,.033,new Vector3(0,0,1));
      }
    });
}

function storefronts(h:House,court:Courtyard) {
  const door=(u:number)=>d(u,.56,111.42,{glazed:true,colour:'ironWhite',walk:'stone',raisedEntry:true,y0:108.99});
  const pane=(u:number,half:number)=>({...glazing(u,half,109.09,111.65,4),lowSill:true});
  return sheet(h,[112.4],{0:[pane(3.53,3.17),door(7.39),door(9.03),
    pane(12.88,3.13)],1:[],2:[glazing(12.84,.42,110.74,111.18)],3:[]},
    {wall:'white',band:'limeAsh',wide:.04,frontAfar:true},draw=>{
      landings(draw,court);
      if(draw.detail===2)return;
      const {kit,f,v}=draw;
      kit.material='brick';
      f.block(.03,6.79,v(107.38),v(109.03),0,.045);
      f.block(9.66,16.35,v(108.02),v(109.03),0,.045);
      for(const [a,b] of [[8.34,12.31],[12.36,16.29]]) {
        kit.material='iron';
        const point=(u:number,depth:number,y:number)=>{
          const [x,z]=f.point(u,depth);
          return new Vector3(x,v(y),z);
        };
        const l=point(a,0,111.8),r=point(b,0,111.8),p=point(b,1.96,111.18),q=point(a,1.96,111.18);
        kit.quad(l,r,p,q,new Vector3(0,1,0));kit.quad(l,r,p,q,new Vector3(0,-1,0));
        f.slab(a,b,v(111.03),v(111.18),1.92,1.96);
      }
    });
}

function highWall(h:House) {
  const retained=[9.98,12.34,14.69].map(u=>w(u,1.11,106.27,108.62,{pane:'shop',lowSill:true,colour:'iron'}));
  return sheet(h,[109.5],{0:retained,1:[],2:[],3:[glazing(2.39,.47,107.82,108.31,1),glazing(6.78,.53,107.59,108.23,1)],4:[]},
    {wall:'limeSand',band:'limeAsh',wide:.035},({kit,side,v})=>{
      const s=side(3);
      kit.material='iron';
      for(const u of [2.39,6.78])for(let i=-3;i<=3;i++)
        s.block(u+i*.13-.014,u+i*.13+.014,v(u===2.39?107.79:107.55),v(u===2.39?108.34:108.26),.018,.05);
      kit.material='tile';
      s.slab(1.7,8.52,v(109.48),v(109.57),0,.085);
    });
}

function serviceYards(h:House) {
  // Both roofs sit below the road. No surveyed opening faces the fence.
  return sheet(h,[h.lidar!.eaves],{0:[],1:[],2:[],3:[]},
    {wall:h.seed===leanTo?'white':'limeAsh',band:'limeSmoke',wide:.035},({kit,f,v})=>{
      if(h.seed!==leanTo)return;
      kit.material='limeSmoke';
      f.slab(.13,f.l-.09,v(111.61),v(111.88),0,.14);
    });
}

function steppedShops(h:House,court:Courtyard) {
  const door=(u:number,y:number,half:number)=>d(u,half,y+2.42,
    {glazed:true,colour:'ironWhite',walk:'stone',raisedEntry:true,y0:y});
  const pane=(u:number,half:number,y:number)=>({...glazing(u,half,y,y+2.33,4),lowSill:true});
  // The head at the centre of the first half lies below the second lintel.
  const front=sheet(h,[117.11],{0:[door(.81,111.69,.49),pane(4.84,3.41,112.33),
    door(9.39,113.32,.56),pane(13.13,3,113.86)],1:[],2:[],3:[]},
    {wall:'white',band:'limeAsh',wide:.034,frontAfar:true},draw=>{
      landings(draw,court);
      if(draw.detail===2)return;
      const {kit,side,v}=draw,f=side(0);
      kit.material='brick';
      f.block(1.38,8.31,v(111.43),v(112.27),0,.047);
      f.block(10.08,16.18,v(112.04),v(113.8),0,.047);
      kit.material='limeAsh';
      f.block(.03,8.54,v(114.88),v(115.39),0,.083);
      f.block(8.61,16.37,v(116.38),v(117.04),0,.083);
      f.slab(8.49,8.68,v(112.05),v(116.38),0,.16);
    },{},1);
  return front;
}

function northernEntrance(h:House,court:Courtyard) {
  const r=h.outline!,l=plan(r,3).l,mid=l/2;
  const levels=[112.08,115.03,118.13],upper=levels.slice(1),cap=121.02;
  const end=(at:number,slit:number)=>levels.flatMap((y,i)=>[
    glazing(at,1.52,y+(i?.09:.74),y+2.3,3),glazing(slit,.87,y+1.26,y+1.96)]);
  const rows:Record<number,Hole[]>={0:end(10.13,6.12),1:[],2:[
    boards(10.61,1.65,111.26,'limeSand',{entryLeaf:'tilting'}),...end(2.62,6.78)],
    3:[d(mid,1.15,111.87,{glazed:true,colour:'ironWhite',recess:.14,walk:'stone',y0:109.86,raisedEntry:true}),
      ...[3.51,6.82,l-6.82,l-3.51].map(u=>glazing(u,.38,111.09,111.61,1))]};
  const bays=[1.54,4.52,7.53,l-7.53,l-4.52,l-1.54];
  for(const y of levels) {
    for(const u of [6.91,16.46])rows[1].push(glazing(u,1.74,y+.09,y+2.38,3));
    for(const u of bays)rows[3].push(glazing(u,.91,y+.08,y+2.39));
  }
  // Keep the frame of the raised entrance below the first residential
  // storey. The higher west hip must not rescale the measured levels.
  return sheet({...h,lidar:undefined},[...levels,cap],rows,{wall:'limeSand',band:'limeAsh',wide:.045,frontAfar:true},draw=>{
    landings(draw,court);
    if(draw.detail===2)return;
    const {kit,f,side,v,detail}=draw,n=side(3),s=side(1),e=side(2);
    for(const y of [...upper,cap]) {
      glassRail(draw,f,7.92,12.41,y,1.18,y===cap);
      glassRail(draw,e,.38,4.87,y,1.18,y===cap);
      for(const u of [6.91,16.46])glassRail(draw,s,u-2.04,u+2.04,y,1.07,y===cap);
      glassRail(draw,n,.09,mid-1.29,y,1.18,y===cap);
      glassRail(draw,n,mid+1.29,l-.09,y,1.18,y===cap);
    }
    for(const u of bays)bars(draw,n,u-1.04,u+1.04,levels[0]+.12,.16);
    kit.material='white';
    for(const [a,b] of [[0,mid-1.42],[mid+1.42,l]])n.slab(a,b,v(111.8),v(111.93),0,.29);
    n.slab(mid-1.42,mid+1.42,v(111.975),v(112.105),0,.58);
    // The left leaf is narrower. A transom and kick rail cross both leaves.
    kit.material='ironWhite';
    n.panel(mid-1.15,mid+1.15,v(109.86),v(111.87),-.064);
    kit.material='glass';
    const mullion=mid-1.15+2.3*.37;
    for(const [a,b] of [[mid-1.09,mullion-.03],[mullion+.03,mid+1.09]])
      for(const [y,t] of [[109.92,110.55],[110.61,111.6],[111.66,111.82]])
        n.panel(a,b,v(y),v(t),-.052);
    kit.material='iron';
    n.block(mid-1.18,mid+1.18,v(112.105),v(cap),.012,.045);
    kit.material='limeSmoke';
    for(let y=112.125;y<cap;y+=detail===0?.125:.31)n.block(mid-1.18,mid+1.18,v(y),v(y+.035),.045,.09);
    for(let i=1;i<=4;i++)e.block(9.01,12.21,v(109.04+i*.435),v(109.06+i*.435),-.08,-.064);
    kit.material='brick';
    n.block(0,mid-1.21,v(108.36),v(110.93),0,.027);
    n.block(mid+1.21,l,v(108.36),v(110.93),0,.027);
    for(const [a,b] of [[mid-1.42,mid-1.28],[mid+1.28,mid+1.42]])
      n.slab(a,b,v(108.36),v(110.93),.026,.55);
    f.block(.025,f.l-.025,v(109.94),v(110.93),0,.027);
    e.block(.025,8.89,v(108.49),v(110.12),0,.027);
    e.block(12.32,e.l-.025,v(108.49),v(110.12),0,.027);
    s.block(0,s.l,v(109.81),v(levels[0]),0,.027);
    for(const y of levels) {
      const top=y===levels[2]?cap:y+3.1;
      for(const [a,b] of [[0,5.1],[8.72,14.65],[18.27,s.l]])s.block(a,b,v(y),v(top),0,.027);
      for(const u of [6.91,16.46]) {
        s.block(u-1.81,u+1.81,v(y+2.44),v(top),0,.027);
      }
    }
    for(const u of [6.91,16.46])bars(draw,s,u-1.83,u+1.83,levels[0]+.12,.13);
    kit.material='iron';
    for(let i=0;i<7;i++)e.block(4.12,5.02,v(110.51+.068*i),v(110.54+.068*i),.012,.06);
  });
}

export function lagar575(h:House,look:Look,ground?:Ground):Look {
  if(!matches(h) || h.front || !h.lidar?.compound) return look;
  const court=courtyardPlans.get(h.lidar.compound);
  if(!court && [north575,south575,shops575,block575,pair575].includes(h.seed))return look;
  const front=court ? h.seed===block575 ? northernEntrance(h,court) :
    h.seed===pair575 ? steppedShops(h,court) : h.seed===shops575 ? storefronts(h,court) : flats(h,court) :
    h.seed===shed || h.seed===leanTo ? serviceYards(h) :
    h.seed===wedge ? highWall(h) :
    h.seed===shell ? unfinished(h) : h.seed===west || h.seed===east ? twins(h) : atSquare(h);
  const result:Look={...dress(h,look,front),lowerStoreys:0,measuredStoreys:true,seam:undefined,parapet:undefined,
    land:ground ? (x:number,z:number)=>ground(x,z)-h.floor : look.land};
  if(h.seed===east) {
    // At the street the sunken basement has no openings. Count the gallery
    // as the entry level there, keeping the basement lights on the end wall.
    const [below,shop,...upper]=front.floors;
    const street:Look={...result,floors:[below+shop,...upper],
      holes:(s,i,l)=>result.holes(s,i+1,l).map(o=>i?o:{...o,y0:o.y0+below,y1:o.y1+below})};
    return {...result,second:s=>s.edge===0,opposite:()=>({look:street,offset:0})};
  }
  return result;
}
