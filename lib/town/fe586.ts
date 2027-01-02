import { Vector3 } from 'three';
import type { House, Ground, CompoundRoof, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, wallOf } from './castro479.ts';
import { boards, w } from './flores483.ts';
import { inset, plan } from './surveyKit.ts';
import { chimney, rail } from './queiros596.ts';
import { layTiles } from './roofTiles.ts';
import { sheet, type Draw, type Wall } from './seaSheet.ts';

// Rua da Fé, Santa Clara. See dossiers/today/rua-da-fe-586.
// Measurements start at vertex 0. The veranda looks west, away from nº 11.
const yard=792115814, seven=710760993, nine=855320450, eleven=1134209820, veranda=787736229;
const thirteen=272488606, fifteen=2026317094, wing=1960809082, service=427901392;
const antonio=2132945963, shelter=1240620380, shed=1094574691;
const corner=1143385802, leanTo=355621201, garages=1302832882, terrace=2032273176;
const anchor:Record<number,[P,P,number]>={
  [yard]:[[-1093,1235.7],[-1086.2,1231.1],6],
  [seven]:[[-1114,1214.2],[-1109.9,1207],4],
  [nine]:[[-1108.5,1205.1],[-1105.3,1200.1],4],
  [eleven]:[[-1105.1,1200.2],[-1101.9,1193.8],4],
  [veranda]:[[-1109,1190.1],[-1112.2,1196.5],4],
  [thirteen]:[[-1100.3,1190.5],[-1097.1,1185.1],4],
  [fifteen]:[[-1096.9,1185.2],[-1093.3,1178.8],6],
  [wing]:[[-1093.5,1178.7],[-1091.2,1174.6],5],
  [service]:[[-1086.2,1194.2],[-1089.8,1197.8],4],
  [antonio]:[[-1095.3,1164.5],[-1088.4,1164.1],4],
  [shelter]:[[-1082.5,1178.7],[-1084.3,1181.9],4],
  [shed]:[[-1088,1174.6],[-1083.9,1174.1],4],
  [corner]:[[-1112.2,1235.7],[-1108.1,1231.6],4],
  [leanTo]:[[-1124.9,1230.7],[-1120.4,1234.8],4],
  [garages]:[[-1126.8,1230.2],[-1129,1232],10],
  [terrace]:[[-1109.4,1239.3],[-1108.5,1236.6],10],
};

function matches(h:House) {
  const a=anchor[h.seed],r=h.outline;
  return !!a && !!r && r.length===a[2] && [0,1].every(i=>{
    const ref=i===0 ? a[0] : a[1];
    return Math.hypot(r[i][0]-ref[0],r[i][1]-ref[1])<.4;
  });
}

export function fe586House(h:House):House {
  const r=h.outline;
  if (!r || !matches(h) || h.front || h.profile || h.lidar?.parts || h.lidar?.compound) return h;
  if(h.lidar?.planes && h.seed!==thirteen) return h;
  const p=plan(r), {pitch}=p;
  // Use one frame across the yard. U follows the two cottages to the
  // north-west and V runs across their ridge towards Vitorino Planas.
  const across=(y:number,u:number,v:number):CompoundRoof['slopes'][number]=>{
    const a=-(u+v)*Math.SQRT1_2,b=(v-u)*Math.SQRT1_2;
    return [a,b,y+(r[0][0]+1108.1)*a+(r[0][1]-1231.6)*b];
  };
  const roof=(floor:number,eaves:number,ridge:number,compound:CompoundRoof,floors=1,openingEaves?:number):House=>{
    const shift=(v:number)=>v+h.floor-floor;
    return {...h,floor,floors,land:h.land?.map(v=>typeof v==='number'?shift(v):v.map(shift)),
      lidar:{eaves,ridge,compound,...(openingEaves && {openingEaves})}};
  };
  switch (h.seed) {
    case yard:
      return roof(111.43,113.51,114.96,{finish:'limeSmoke',
        slopes:[pitch(113.51,.06,.0086),pitch(112.39,.53)],groups:[[0],[1]]});
    case seven:
      return roof(110.05,112.92,114.51,{slopes:[pitch(113.07,.523,-.033),pitch(116.11,-.579,-.005)],groups:[[0,1]]});
    case nine:
      return roof(109.12,111.55,113.38,{slopes:[pitch(111.61,.556,-.0365),pitch(115.203,-.5835,.0482)],groups:[[0,1]],
        caps:[chimney(p,4.62,5.22,5.20,5.97,114.08)]});
    case eleven:
      return roof(108.98,111.4,113.38,{slopes:[pitch(111.4,.526,-.002),pitch(115.733,-.6133,-.031)],groups:[[0,1]]});
    case veranda:
      return roof(108.99,111.55,111.89,{slopes:[pitch(111.55,.14,.006)],groups:[[0]],finish:'red'});
    case thirteen:
      if(h.lidar?.planes?.length!==2) return h;
      return roof(108.08,113.8,115.89,{slopes:h.lidar.planes,groups:[[0,1]],
        caps:[chimney(p,4.52,5.14,3.82,4.49,117.09),chimney(p,4.42,5.01,6.83,7.41,116.69),
          chimney(p,.04,.57,5.84,6.37,116.59)]},2);
    case fifteen:
      // The lower wing stands against the gable, below its upper opening.
      return {...roof(107.99,113.71,115.93,{slopes:[pitch(113.714,.3668,-.0046),pitch(117.926,-.35184,.01022)],
        groups:[[0,1]],caps:[chimney(p,3.03,3.72,9.96,10.52,116.16),
          chimney(p,2.38,2.94,1.31,1.91,115.91)]},2),open:[1,3]};
    case wing:
      // Short half-hip. The ridge still reaches 111.5 m just 0.7 m from the end.
      return roof(107.94,110.44,111.56,{slopes:[pitch(110.46,.2812,-.0091),pitch(113.06,-.4),
        plan(r,2).pitch(111.18,.43)],groups:[[0,1,2]]});
    case service:
      return roof(108.94,112.43,113.08,{slopes:[pitch(112.46,.1732,-.0127)],groups:[[0]]});
    case antonio:
      return {...roof(105.34,107.66,109.22,{slopes:[pitch(107.683,.6015,-.0054),pitch(110.659,-.5631,.0066)],
        groups:[[0,1]],caps:[chimney(p,3.83,4.65,5.08,5.79,109.67)]}),open:[2]};
    case shed:
      return roof(107.01,109.98,110.94,{slopes:[pitch(110.027,.2825,-.0231)],groups:[[0]]});
    case shelter:
      return roof(107.51,110.06,110.06,{slopes:[pitch(110.06,0)],groups:[[0]],finish:'white'});
    case corner:
      return {...roof(111.08,113.78,115.37,{slopes:[across(113.78,0,.07),across(117.467,.007,-.5914),
        across(113.211,-.0016,.5936)],groups:[[0,1],[2,1]]}),open:[1]};
    case leanTo:
      return roof(111.22,112.92,113.83,{slopes:[across(114.24,0,-.116)],groups:[[0]],finish:'limeSmoke'},1,113.52);
    case garages:
      return roof(111.39,112.85,113.5,{slopes:[across(111.25,-.0455,.1578)],groups:[[0]],finish:'limeSmoke'},1,113.46);
    case terrace:
      return {...roof(111.78,115.54,116.91,{slopes:[across(118.752,.4146,-.0139),across(115.997,-.2341,-.0063)],
        groups:[[0,1]],finish:'red'},2,116.74),open:[4,7,8,9]};
    default:return h;
  }
}

function cover({kit,v}:Parameters<Draw>[0],f:Wall,a:number,b:number,out:number,y:number,fall:number,finish:string) {
  const line=(u:number,d:number,t:number)=>{
    const [x,z]=f.point(u,d);
    return new Vector3(x,v(y-fall*d/out+t),z);
  };
  const corners=(t:number)=>[line(a,-.02,t),line(b,-.02,t),line(b,out,t),line(a,out,t)];
  kit.material=finish;
  const top=corners(0);
  kit.loft(corners(-.055),top,[true,finish!=='tile']);
  if(finish==='tile') layTiles(kit,[top]);
}

const blind=(u:number,half:number,sill:number,head:number,rollerDrop=1,cols=2):Hole=>
  w(u,half,sill,head,{frame:'white',grid:[cols,3],rollerDrop,rollerFinish:'white',rollerSlit:'limeGrey'});
const door=(u:number,half:number,head:number,colour='white')=>
  boards(u,half,head,colour,{raisedEntry:true});

// The two triangular vents are visible from the west, just above the
// veranda. Keep the one measured shaft and dress its narrowing white head.
function chimneyHead(h:House,{kit}:Parameters<Draw>[0]) {
  const p=plan(h.outline!);
  const rim=(out:number,y:number)=>p.box(4.62-out,5.22+out,5.20-out,5.97+out)
    .map(([x,z])=>new Vector3(x,y,z));
  const y0=113.62,y1=113.73,y2=113.965,y3=114.08;
  const out=(y:number)=>.016+.038*(y3-y)/(y3-y0);
  const base=rim(out(y0),y0),top=rim(out(y3),y3),inner=rim(0,y3),foot=rim(0,y0);
  kit.material='white';
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    kit.quad(top[i],top[j],inner[j],inner[i],new Vector3(0,1,0));
    kit.quad(foot[i],foot[j],base[j],base[i],new Vector3(0,-1,0));
    if(i!==2) kit.quad(base[i],base[j],top[j],top[i],new Vector3(base[i].z-base[j].z,0,base[j].x-base[i].x));
  }
  // The west face narrows from both sides. Recess each opening back to
  // the shaft, leaving the central pier and all three reveals in white.
  const normal=new Vector3(p.n[0],0,p.n[1]);
  const point=(t:number,y:number,recess=false)=>{
    const [x,z]=p.at(4.92+t*(.3+out(y)),5.97+(recess ? .003 : out(y)));
    return new Vector3(x,y,z);
  };
  for(const [a,b] of [[y0,y1],[y2,y3]])
    kit.quad(point(-1,a),point(1,a),point(1,b),point(-1,b),normal);
  for(const t of [-.5,.5]) {
    const vent=(inside:boolean)=>[point(t-.34,y1,inside),point(t+.34,y1,inside),point(t,y2,inside)];
    const outer=vent(false),back=vent(true),centre=point(t,(y1+y2)/2);
    kit.material='white';
    kit.quad(point(t-.5,y1),outer[0],outer[2],point(t-.5,y2),normal);
    kit.quad(outer[1],point(t+.5,y1),point(t+.5,y2),outer[2],normal);
    for(let i=0;i<3;i++) {
      const j=(i+1)%3;
      kit.quad(outer[i],outer[j],back[j],back[i],centre.clone().sub(outer[i]));
    }
    kit.material='dark';
    kit.tri(back[0],back[1],back[2],normal);
  }
}

function panelledDoor({kit,f,v}:Parameters<Draw>[0],u:number,floor:number) {
  kit.material='door';
  f.panel(u-.423,u+.423,v(floor+.005),v(floor+2.07),-.103);
  for(const [a,b,y,z] of [[-.342,-.035,1,1.98],[.035,.342,1,1.98],[-.342,.342,.77,.93],[-.342,.342,.1,.699]]) {
    kit.material='timber';
    f.block(u+a,u+b,v(floor+y),v(floor+z),-.104,-.082);
    kit.material='dark';
    f.block(u+a+.024,u+b-.024,v(floor+y+.024),v(floor+z-.024),-.082,-.071);
    kit.material='door';
    f.block(u+a+.043,u+b-.043,v(floor+y+.043),v(floor+z-.043),-.071,-.06);
  }
}

function cottages(h:House) {
  const yellow=h.seed===seven, cream=h.seed===nine;
  const entry=yellow?2.16:cream?4.03:1.87, floor=h.floor, head=floor+(yellow?2.21:2.08);
  const win=(u:number,drop=1,cols=2)=>blind(u,.465,floor+.92,head-.07,drop,cols);
  const leaf=door(entry,.43,head,cream?'door':'white');
  const row=yellow ? [win(.86),leaf,win(4.79),win(7.23)] :
    cream ? [win(1.48,.14),leaf,win(5.18,.18,3)] : [win(.63),leaf,win(5.04)];
  const rear=[door(1.57,.41,111.18,'door'),w(2.85,.36,110.62,111.07),
    w(4.21,.38,110.04,111.09,{frame:'white'})];
  const rows:Record<number,Hole[]>={0:row,1:[],3:[]};
  if(!yellow) rows[2]=cream ? rear : [];
  const band=yellow?'yellow':cream?'teotonioCream':'red';
  return sheet(h,[h.lidar!.eaves],rows,{wall:yellow?'yellow':'white',band,wide:.105,deep:.14,frame:'white'},d=>{
    const {kit,f,v}=d;
    if(!yellow) {
      kit.material=band;
      const bottom=v(h.foot-.1),top=v(floor+.88);
      f.block(0,entry-.44,bottom,top,0,.022);
      f.block(entry+.44,f.l,bottom,top,0,.022);
      const side=d.side(cream?3:1);
      side.block(0,side.l,bottom,top,0,.022);
    }
    if (!cream) {
      kit.material='white';
      f.panel(entry-.423,entry+.423,v(floor+.005),v(head-.005),-.105);
      kit.material='glass';
      for(let i=0;i<4;i++) f.panel(entry-.33+i*.174,entry-.202+i*.174,v(floor+1),v(head-.12),-.095);
      kit.material='white';
      f.block(entry-.34,entry+.34,v(floor+.09),v(floor+.73),-.105,-.088);
    }
    if(cream) {
      chimneyHead(h,d);
      panelledDoor(d,entry,floor);
      const back=d.side(2);
      cover(d,back,.03,back.l-.04,1.15,111.47,.18,'tile');
      kit.material='door';
      back.panel(1.165,1.975,v(109.125),v(111.175),-.104);
      kit.material='glass';
      for(const u of [1.36,1.57,1.78]) back.panel(u-.078,u+.078,v(110.01),v(111.05),-.09);
      kit.material='yellow';
      for(const [a,b] of [[.38,1.15],[1.99,2.48],[3.22,3.82],[4.6,back.l-.24]])
        back.block(a,b,v(109.1),v(111.35),0,.018);
      back.block(2.48,3.22,v(109.1),v(110.61),0,.018);
      back.block(3.82,4.6,v(109.1),v(110.03),0,.018);
      kit.material='stone';
      back.slab(1.04,2.1,v(108.42),v(109.12),0,.29);
      back.slab(1.04,2.1,v(108.37),v(108.94),.29,.57);
      back.slab(1.04,2.1,v(108.3),v(108.76),.57,.84);
    } else if(!yellow) {
      cover(d,f,entry-.78,entry+.78,.73,111.27,.13,'ochreOlive');
      kit.material='ironGreen';
      for(const u of [entry-.69,entry+.69]) {
        f.slab(u-.016,u+.016,v(110.89),v(111.21),0,.04);
        const [x,z]=f.point(u), [a,b]=f.point(u,.63);
        kit.beam(new Vector3(x,v(110.91),z),new Vector3(a,v(111.108),b),.034,.034,
          new Vector3(f.n[1],0,-f.n[0]),[true,true]);
      }
      if(d.detail===0) for(let u=entry-.76;u<entry+.76;u+=.13) cover(d,f,u,u+.034,.75,111.286,.13,'teotonioCream');
    }
  });
}

function annex(h:House) {
  if(h.seed===yard) return sheet(h,[113.51],{
    0:[w(1.54,.84,112.38,113.28),w(4.11,.84,112.38,113.28,{pane:'shutter'}),
      boards(6.68,.5,113.34,'gateGreen',{raisedEntry:true,y0:111.61})],
    1:[],2:[],3:[],4:[],5:[]},
    {wall:'white',band:'white',wide:.05,deep:.1});
  const l=plan(h.outline!).l,entry=l-.77;
  return sheet(h,[111.55],{0:[blind(1.66,1.34,109.88,111.33),blind(4.48,1.34,109.88,111.33),door(entry,.42,111.29)],1:[],2:[],3:[]},
    {wall:'white',band:'white',wide:.036,deep:.09},({kit,f,v})=>{
      kit.material='limeGrey';
      for(let i=0;i<6;i++) {
        const a=.27+i*.93;
        f.block(a,a+.9,v(109.04),v(109.84),0,.038);
        kit.material='white';
        f.block(a+.026,a+.874,v(109.067),v(109.813),.038,.052);
        kit.material='limeGrey';
      }
      kit.material='white';
      f.panel(entry-.414,entry+.414,v(108.995),v(111.28),-.054);
      kit.material='glass';
      f.panel(entry-.33,entry+.33,v(109.88),v(111.19),-.04);
      kit.material='white';
      f.slab(-.04,l+.04,v(111.43),v(111.54),0,.14);
    });
}

function pairFront({kit,f,v,detail}:Parameters<Draw>[0],h:House,entry:number,tall:number,level:number) {
  const normal=new Vector3(f.n[0],0,f.n[1]);
  const point=(u:number,y:number,d:number)=>{
    const [x,z]=f.point(u,d);
    return new Vector3(x,v(y),z);
  };
  kit.material='white';
  f.panel(entry-.459,entry+.459,v(h.floor+.002),v(110.348),-.098);
  if(detail<2) {
    for(const mid of [entry-.24,entry,entry+.24]) {
      kit.material='limeAsh';
      f.block(mid-.107,mid+.107,v(h.floor+.14),v(110.08),-.098,-.084);
      kit.material='white';
      f.block(mid-.089,mid+.089,v(h.floor+.16),v(110.06),-.084,-.066);
    }
    if(h.seed===fifteen) {
      const top=(i:number)=>point(entry-.36+.06*i,110.11+.136*(1-((i-6)/6)**2),-.082);
      for(let i=0;i<12;i++) kit.beam(top(i),top(i+1),.027,.034,normal);
      const mid=v(level+.62*(h.lidar!.compound!.slopes[0][2]-level));
      f.slab(.645,1.155,mid-.017,mid+.017,.032,.069);
    }
  }
  // French windows with iron circles immediately under the handrail.
  kit.material='limeAsh';
  f.slab(tall-.63,tall+.63,v(level-.02),v(level+.085),0,.19);
  kit.material='iron';
  for(const y of [.14,1]) f.slab(tall-.62,tall+.62,v(level+y),v(level+y+.04),.13,.18);
  for(const u of [-.61,-.36,-.18,0,.18,.36,.61]) f.slab(tall+u-.011,tall+u+.011,v(level+.08),v(level+1),.145,.165);
  for(const side of [-1,1]) {
    const end=tall+side*.61;
    f.slab(end-.015,end+.015,v(level+1),v(level+1.04),0,.13);
    if(detail>0) continue;
    const arc=(i:number)=>point(tall+side*.485+.118*Math.cos(i*Math.PI/8),level+.887+.118*Math.sin(i*Math.PI/8),.155);
    for(let i=0;i<16;i++) kit.beam(arc(i),arc(i+1),.017,.02,normal);
  }
}

function paired(h:House) {
  const south=h.seed===thirteen, level=110.93;
  const r=h.outline!,l=plan(r).l;
  const green=(u:number,half:number,sill:number,head:number,rollerDrop:number):Hole=>
    w(u,half,sill,head,{rollerDrop,rollerFinish:'ironGreen',rollerSlit:'gateGreen',frame:'white'});
  const tall=south?1.54:5.48,entry=south?3.92:3.26;
  const street=[green(tall,.54,108.98,110.3,south?.28:1),door(entry,.46,110.35),
    green(south?5.36:1.75,.385,108.98,110.3,south?.22:1),
    green(tall,.51,111.02,113.1,south?.04:.99)];
  const rear=[1.36,3.98].flatMap((u,i)=>[
    south && !i ? {...green(u,.48,108.57,110.12,.2),guard:true,fullGuard:true} :
      green(u,south?.75:.605,108.75,110.12,.8),
    green(u,south?.47:.605,111.77,113.14,south?.5:1)]);
  const rows:Record<number,Hole[]>=south?{0:street,1:[],2:rear,3:[]}:
    {0:street,1:[w(5.5,.4,111.75,112.92,{pane:'plain',frame:'white'})],2:[door(1.02,.45,109.41,'ironGreen'),
      green(1.02,.49,111.02,113.12,1)],3:[green(1.21,.43,108.9,110.12,.4)],4:rear,5:[]};
  const front=sheet(h,[level,113.79],rows,{wall:'white',band:'limeAsh',frame:'white',wide:.085,deep:.13,
    roundLights:[[2,(south?l-.88:.9)/l,0,.62]],frontAfar:south?undefined:true},d=>{
    const {kit,f,v}=d;
    if(d.detail<2) {
      pairFront(d,h,entry,tall,level);
      kit.material='ironGreen';
      const end=south?.055:l-.055;
      f.slab(end-.04,end+.04,v(h.floor-.7),v(113.71),.05,.13);
      f.slab(0,l,v(113.63),v(113.73),.16,.27);
      const back=d.side(south?2:4);
      back.slab(0,back.l,v(113.85),v(113.93),.14,.24);
    }
    if(!south) {
      // The ground floor stops at the inner corner of the loggia. A slab
      // and the continued rear pitch cross the recess above it.
      const a=r[2],b=r[3],c=r[4],outer:P=[a[0]+c[0]-b[0],a[1]+c[1]-b[1]];
      const ring=[a,b,c,outer],slope=h.lidar!.compound!.slopes[1];
      const plate=(y:number)=>ring.map(([x,z])=>new Vector3(x,v(y),z));
      kit.material='white';
      kit.loft(plate(level-.16),plate(level+.05),[true,true]);
      const over=(dy:number)=>ring.map(([x,z])=>new Vector3(x,v((x-r[0][0])*slope[0]+(z-r[0][1])*slope[1]+slope[2]+dy),z));
      const lid=over(0);
      kit.loft(over(-.14),lid,[true,false]);
      kit.material='tile';
      layTiles(kit,[lid]);
      if(d.detail===2) return;
      const edge=d.side(2);
      kit.material='stone';
      edge.slab(.45,1.59,v(106.55),v(107.15),0,.28);
      edge.slab(.45,1.59,v(106.45),v(106.96),.28,.56);
      // The two returns meet at 85 degrees. Follow the slab with a single
      // corner post instead of offsetting each rail by the other wall's length.
      const path=inset([c,b,a,outer],[0,0,.045,.045]);
      kit.material='iron';
      for(const i of [2,3]) {
        const side=wallOf(kit,path,i), n=Math.ceil(side.l/(d.detail?.34:.145));
        for(const y of [.12,.96]) side.slab(0,side.l,v(level+y),v(level+y+.05),-.024,.024);
        for(let j=0;j<=n;j++) {
          if(i===3 && !j) continue;
          const u=j*side.l/n;
          side.slab(u-.012,u+.012,v(level+.05),v(level+.965),-.012,.012);
        }
      }
    }
  });
  if(!south) front.rows[2]=[[{...front.rows[2][0]![0],y0:107.15-h.floor}],front.rows[2][1]];
  return front;
}

// The measured origin is in the yard. Keep the rear floor above the
// sloping ground and lower only the door facing Santo António.
function santoAntonio(h:House) {
  const entry=2.15, sill=104.69;
  const lights=[.88,5.97].map(u=>w(u,.414,105.56,106.79,{frame:'white',grid:[2,1],lowSill:true}));
  const front=sheet(h,[107.66],{2:[...lights,door(entry,.391,106.81,'door')],3:[]},
    {wall:'white',band:'limeAsh',wide:.08,deep:.12,frame:'white'},d=>{
      const {kit,f,v}=d;
      kit.material='white';
      for(const {u} of lights) f.slab(u-.41,u+.41,v(106.49),v(106.535),-.09,-.055);
      for(const win of lights) for(const offset of [-.66,.66]) {
        const x=win.u+offset;
        kit.material='iron';
        f.slab(x-.136,x+.136,v(105.54),v(106.81),0,.066);
        kit.material='dark';
        if(!d.detail) for(let y=105.59;y<106.79;y+=.065)
          f.slab(x-.117,x+.117,v(y),v(y+.029),.066,.082);
      }
      const leaf=(du:number,y:number)=>{
        const [x,z]=f.point(entry+du,-.067);
        return new Vector3(x,v(y),z);
      };
      kit.material='door';
      f.panel(entry-.39,entry+.39,v(sill+.002),v(106.808),-.08);
      kit.material='wine';
      kit.tri(leaf(-.16,105.72),leaf(.16,105.72),leaf(0,105.94),new Vector3(f.n[0],0,f.n[1]));
      kit.material='iron';
      f.slab(0,f.l,v(107.15),v(107.23),.13,.24);
      kit.material='stone';
      f.slab(entry-.48,entry+.48,v(104.17),v(sill),0,.29);
      f.slab(entry-.48,entry+.48,v(104.13),v(104.51),.29,.57);
      f.slab(entry-.48,entry+.48,v(104.08),v(104.35),.57,.85);
      for(const [a,b] of [[.06,2.52],[3.56,6.85]]) {
        kit.material='limeAsh';
        f.slab(a,b,v(103.83),v(104.8),2.65,2.8);
        kit.material='iron';
        for(const y of [104.88,105.035]) f.slab(a,b,v(y),v(y+.035),2.704,2.746);
        for(const u of [a+.03,(a+b)/2,b-.03]) f.slab(u-.014,u+.014,v(104.8),v(105.04),2.71,2.74);
      }
      kit.material='limeAsh';
      for(const u of [2.52,3.56]) f.slab(u-.07,u+.07,v(103.83),v(105.17),2.63,2.82);
      rail(d,2.59,3.49,104.09,2.74,'iron',.98);
      const p=plan(h.outline!);
      const joint=(x:number,y:number)=>{
        const [a,b]=p.at(x,5.808);
        return new Vector3(a,y,b);
      };
      kit.material='dark';
      kit.quad(joint(4.227,107.32),joint(4.253,107.32),joint(4.253,109.67),joint(4.227,109.67),
        new Vector3(p.n[0],0,p.n[1]));
      for(const u of [4.035,4.445]) {
        const pt=(x:number,y:number,z:number)=>{
          const [a,b]=p.at(x,z);
          return new Vector3(a,y,b);
        };
        kit.material='dark';
        // Recess both dark returns under the same two slopes as the lids.
        for(const [z,direction] of [[5.1,-1],[5.78,1]])
          kit.tri(pt(u-.2,109.65,z),pt(u+.2,109.65,z),pt(u,109.94,z),
            new Vector3(p.n[0]*direction,0,p.n[1]*direction));
        kit.material='limeAsh';
        for(const s of [-1,1]) {
          const face=(dy:number)=>[pt(u+s*.2,109.65+dy,5.04),pt(u,109.94+dy,5.04),
            pt(u,109.94+dy,5.84),pt(u+s*.2,109.65+dy,5.84)];
          kit.loft(face(0),face(.055),[true,true]);
        }
      }
    },{},2);
  const row=front.rows[2][0]!;
  front.rows[2]=[row.map(o=>o.pane==='door'?{...o,y0:sill-h.floor}:o)];
  return front;
}

function laneEnd(h:House) {
  if(h.seed===shed) return sheet(h,[109.98],{0:[],1:[],2:[],3:[]},{wall:'limeAsh',band:'limeAsh'},({kit,f,v})=>{
    kit.material='iron';
    for(const y of [109.59,109.81]) f.slab(.08,f.l-.08,v(y),v(y+.022),.025,.046);
    for(let u=.1;u<f.l-.09;u+=.39) f.slab(u-.01,u+.01,v(109.58),v(109.835),0,.047);
  });
  // Both bays have closed half-height gates. Keep their upper halves
  // open, with no glass or simulated doors behind them.
  const bay=(u:number,half:number)=>w(u,half,h.floor,109.82,{pane:'dark',through:true,own:true,lowSill:true});
  return sheet(h,[110.06],{0:[bay(1.94,1.43)],1:[bay(2.74,2.47)],2:[],3:[]},
    {wall:'white',band:'white',wide:0},({kit,f,v,side})=>{
      kit.material='white';
      f.slab(.50,3.38,v(107.32),v(108.73),-.033,.024);
      const right=side(1);
      right.slab(.26,5.22,v(107.22),v(108.74),-.06,.03);
      right.slab(1.19,1.26,v(107.22),v(108.77),-.064,.062);
      kit.material='limeSmoke';
      right.slab(1.26,5.22,v(107.22),v(108.45),.03,.057);
      kit.material='white';
      right.slab(5.21,right.l,v(107.22),v(109.85),-.165,.07);
      right.slab(5.12,right.l+.09,v(109.83),v(110.05),.04,.18);
      kit.material='limeGrey';
      right.slab(5.27,5.35,v(107.22),v(109.85),.07,.15);
      kit.material='white';
      for(const edge of [2,3]) {
        const back=side(edge);
        back.slab(0,back.l,v(107.2),v(109.93),-.115,.012);
      }
      const plate=(y:number)=>h.outline!.map(([x,z])=>new Vector3(x,v(y),z));
      kit.loft(plate(109.818),plate(110.018),[true,true]);
    });
}

function cornerCottages(h:House) {
  const floor=h.floor, lintel=113.14;
  const timber=(u:number)=>w(u,.43,112.05,lintel,{frame:'timber',grid:[3,3]});
  const row=[timber(1.8),door(4.27,.41,lintel,'door'),timber(5.58),
    blind(6.84,.47,111.99,lintel),boards(8.02,.405,lintel,'timber',{raisedEntry:true}),
    blind(10.98,.49,111.99,lintel)];
  return sheet(h,[113.78],{0:[],1:row,2:[],3:[]},{wall:'white',band:'limeAsh',wide:.085,deep:.12,frontAfar:true},d=>{
    const {kit,f,v}=d;
    cornerStack(h,d);
    if(d.detail===2) return;
    kit.material='red';
    for(const [a,b] of [[6.38,7.6],[8.44,f.l]]) f.slab(a,b,v(110.05),v(111.93),0,.017);
    for(const o of row.slice(3)) {
      const a=o.u-o.half,b=o.u+o.half;
      for(const x of [a-.125,b]) f.slab(x,x+.125,v(o.pane==='door'?floor:111.91),v(lintel),0,.041);
      f.slab(a-.125,b+.125,v(lintel),v(lintel+.13),0,.041);
    }
    kit.material='glass';
    for(let i=0;i<2;i++) for(let j=0;j<3;j++)
      f.panel(7.715+i*.33,8.005+i*.33,v(112.22+j*.273),v(112.45+j*.273),-.082);
    for(const [a,b] of [[.98,2.63],[3.42,6.37]]) {
      cover(d,f,a,b,.73,113.46,.21,'tile');
      kit.material='timber';
      for(const u of [a+.12,b-.12]) {
        f.slab(u-.04,u+.04,v(112.86),v(113.43),0,.062);
        const [x,z]=f.point(u),[s,t]=f.point(u,.63);
        kit.beam(new Vector3(x,v(112.88),z),new Vector3(s,v(113.215),t),.065,.063,
          new Vector3(f.n[1],0,-f.n[0]),[true,true]);
      }
    }
    kit.material='stone';
    for(const [u,count] of [[4.27,3],[8.02,4]]) for(let i=0;i<count;i++)
      f.slab(u-.55,u+.55,v(109.76),v(floor-i*.165),.28*i,.28*(i+1));
    for(const [a,b] of [[1.94,3.54],[4.63,6.38]]) {
      kit.material='stoneOld';
      f.slab(a,b,v(109.82),v(110.97),1.68,1.81);
      rail(d,a,b,110.97,1.74,'ironGreen',.65);
    }
    kit.material='stone';
    f.slab(3.54,4.63,v(110.22),v(110.66),1.6,1.88);
    rail(d,3.54,4.63,110.66,1.74,'ironGreen',.92);
  },{},1);
}

function cornerStack(h:House,{kit}:Parameters<Draw>[0]) {
    // The flue straddles the eave, its rear face just beyond the plan.
    const p=plan(h.outline!,1);
    const box=(y:number,inset:number)=>p.box(5.69+inset,6.56-inset,5.56+inset,6.41-inset)
      .map(([x,z])=>new Vector3(x,y,z));
    kit.material='limeSmoke';
    kit.loft(box(113.16,0),box(115.67,.049),[true,true]);
    for(const u of [5.93,6.32]) {
      const pt=(x:number,y:number,z:number)=>{
        const [a,b]=p.at(x,z);
        return new Vector3(a,y,b);
      };
      for(const s of [-1,1]) {
        const face=(dy:number)=>[pt(u+s*.223,115.653+dy,5.54),pt(u,115.93+dy,5.54),
          pt(u,115.93+dy,6.43),pt(u+s*.223,115.653+dy,6.43)];
        kit.loft(face(0),face(.05),[true,true]);
      }
    }
}

function outbuildings(h:House,ground?:Ground) {
  // The long red sheet belongs to the January 2022 view. In September
  // 2026 the white door is under a short grey strip, beside a two-light window.
  if(h.seed===leanTo) return sheet(h,[113.46],{0:[],1:[],2:[],
    3:[door(1.28,.405,113.2),w(3.78,.41,111.81,112.88,{frame:'white',grid:[2,1]})]},
    {wall:'limeSmoke',band:'white',wide:.042,deep:.09},d=>{
      const {kit,side,f,v}=d;
      kit.material='white';
      f.panel(.878,1.682,v(111.223),v(113.197),-.052);
      kit.material='dark';
      f.panel(.885,.917,v(111.26),v(113.17),-.047);
      cover(d,f,.63,1.96,.21,113.332,.023,'limeGrey');
      kit.material='stone';
      for(let i=0;i<3;i++) f.slab(.78,1.78,v(110.54),v(111.22-i*.145),i*.27,(i+1)*.27);
      kit.material='brick';
      side(0).block(0,2.1,v(110.73),v(112.91),0,.017);
    },{},3);
  const doorAt=8.91,gate=boards(doorAt,1.26,113.17,'white',{raisedEntry:true,y0:111.81});
  return sheet(h,[113.13],{0:[door(1.32,.46,112.57,'timberDark')],1:[gate],2:[],3:[],4:[],5:[],6:[],7:[],8:[],9:[]},
    {wall:'limeSmoke',band:'limeAsh',wide:.043,deep:.086},({kit,f,v,side})=>{
      kit.material='white';
      side(0).slab(.817,1.823,v(112.57),v(112.62),0,.017);
      kit.material='limeAsh';
      const apron=(bottom:boolean)=>[[-1.28,0],[1.28,0],[1.28,.6],[-1.28,.6]].map(([u,d])=>{
        const [x,z]=f.point(doorAt+u,d);
        const y=d && ground ? ground(x,z)+.006 : 111.81-.165*d;
        return new Vector3(x,bottom?111.35:v(y),z);
      });
      kit.loft(apron(true),apron(false),[true,true]);
      for(let i=0;i<=4;i++) {
        const u=doorAt-1.23+i*.615;
        f.slab(u-.02,u+.02,v(111.823),v(113.17),-.054,-.032);
      }
    },{},1);
}

function upstairs(h:House) {
  const level=114.04, spring=115.21;
  const arch=(u:number,half:number)=>w(u,half,114.09,115.36,{rise:half,frame:'timber',grid:[2,2],surveyedEntry:true,lowSill:true});
  const rear=[w(.69,.53,114.61,115.81,{frame:'white',grid:[2,2]}),
    ...[2.36,4.23,6.16,8.21].map((u,i)=>w(u,i===1?.655:.5,115.02,115.42,{frame:'white',grid:[2,1]}))];
  return sheet(h,[level,116.8],{
    0:[{...door(.64,.411,113.77,'door'),climb:.32},w(1.91,.54,112.73,113.48,{frame:'white'}),
      w(1.41,1.23,114.3,116.12,{frame:'white',grid:[4,3]})],
    1:[w(1.16,.93,114.39,115.96,{frame:'white',grid:[4,3]})],
    2:[],3:[],4:rear,5:[],6:[],7:[{...arch(.72,.457),y1:spring,frame:'white',recess:.19}],
    8:[boards(.56,.407,113.82,'timber',{raisedEntry:true,y0:111.91}),w(1.73,.34,112.78,113.59,{pane:'plain'}),
      {...arch(.99,.48),blind:true,pane:'door',colour:'timber',lowSill:false}],9:[],
  },{wall:'white',band:'limeAsh',wide:.069,deep:.103},d=>{
    const {kit,f,v}=d;
    cover(d,f,.02,1.29,.49,113.88,.18,'tile');
    kit.material='timber';
    for(const u of [.09,1.21]) {
      const [x,z]=f.point(u),[a,b]=f.point(u,.425);
      kit.beam(new Vector3(x,v(113.44),z),new Vector3(a,v(113.663),b),.043,.05,
        new Vector3(f.n[1],0,-f.n[0]),[true,true]);
    }
    kit.material='glass';
    f.panel(.307,.973,v(112.96),v(113.59),-.075);
    // At this re-entrant corner the centre of the plan falls outside
    // the return. Use the adjoining rear wall as the interior reference.
    const r=h.outline!,side=d.side(8),a=wallOf(kit,[r[7],r[8],r[6]],0);
    // The short return is oblique to the parapet. Its window must open
    // wholly behind the parapet and just under the falling roof.
    const e=plan(r,8), dx=r[7][0]-r[8][0], dz=r[7][1]-r[8][1];
    const skew=(dx*e.u[0]+dz*e.u[1]) / -(dx*e.n[0]+dz*e.n[1]);
    const strip=(y:number,near:number,far:number,fall=0)=>{
      const point=(u:number,t:number)=>{
        const [x,z]=side.point(u,t);
        return new Vector3(x,v(y-t*fall),z);
      };
      return [point(skew*near,near),point(side.l,near),point(side.l,far),point(skew*far,far)];
    };
    const trim=(x:number,y:number,t:number)=>{
      const [px,pz]=a.point(.72+x,t);
      return new Vector3(px,v(spring+y),pz);
    };
    const normal=new Vector3(a.n[0],0,a.n[1]);
    kit.material='limeCream';
    a.panel(.276,1.164,v(114.1),v(spring),-.143);
    for(let i=0;i<16;i++) {
      const arc=(j:number,r:number,t:number)=>trim(r*Math.cos(j*Math.PI/16),r*Math.sin(j*Math.PI/16),t);
      kit.material='limeCream';
      kit.tri(trim(0,0,-.143),arc(i,.444,-.143),arc(i+1,.444,-.143),normal);
      kit.material='white';
      kit.beam(arc(i,.437,-.104),arc(i+1,.437,-.104),.04,.078,normal);
    }
    for(const u of [.283,1.157]) a.slab(u-.02,u+.02,v(114.09),v(spring),-.143,-.065);
    const fan=(x:number,y:number)=>{
      const [east,south]=side.point(.99+x,-.064);
      return new Vector3(east,v(115.36+y),south);
    };
    kit.material='glass';
    for(let i=0;i<14;i++) {
      const end=(j:number)=>fan(.414*Math.cos(j*Math.PI/14),.414*Math.sin(j*Math.PI/14));
      kit.tri(fan(0,0),end(i),end(i+1),new Vector3(side.n[0],0,side.n[1]));
    }
    kit.material='timberDark';
    kit.beam(fan(-.38,-1.23),fan(.38,-.085),.057,.042,new Vector3(side.n[0],0,side.n[1]),[true,true]);
    kit.material='stoneOld';
    for(const [l,r] of [[0,.143],[.979,1.372],[2.09,side.l]])
      side.slab(l,r,v(111.35),v(113.92),0,.026);
    side.slab(1.37,2.095,v(111.35),v(112.72),0,.026);
    kit.loft(strip(113.88,0,1.335),strip(level,0,1.335),[true,true]);
    side.slab(.077,1.041,v(111.1),v(111.91),0,.3);
    kit.material='white';
    kit.loft(strip(level,1.21,1.33),strip(level+.54,1.21,1.33),[true,true]);
    side.slab(side.l-.11,side.l,v(level),v(level+.54),0,1.21);
    kit.material='ironGreen';
    kit.loft(strip(level+.965,1.251,1.29),strip(level+1,1.251,1.29),[true,true]);
    for(const u of [1.41,side.l-.05])
      side.slab(u-.017,u+.017,v(level+.54),v(level+.97),1.255,1.289);
    side.slab(side.l-.072,side.l-.03,v(level+.965),v(level+1),0,1.251);
    kit.material='red';
    kit.loft(strip(116.137,0,1.36,.133),strip(116.192,0,1.36,.133),[true,true]);
    kit.material='ironGreen';
    side.slab(skew*1.34,side.l,v(115.93),v(116.044),1.34,1.45);
    a.slab(.01,.08,v(111.44),v(115.98),0,.085);
  });
}

function smaller(h:House) {
  if(h.seed===wing) return sheet(h,[110.46],{0:[blind(1.06,.49,108.9,110.03,.61),blind(3.43,.49,108.9,110.03,.87)]
    .map(o=>({...o,rollerFinish:'ironGreen',rollerSlit:'gateGreen'})),1:[],2:[],
    3:[w(1.29,.57,108.94,110.13,{frame:'limeGrey'})],4:[]},
    {wall:'white',band:'limeAsh',wide:.08,deep:.13},({kit,f,v})=>{
      kit.material='ironGreen';
      f.slab(0,f.l,v(110.34),v(110.43),.12,.24);
    });
  // A low service entry faces the fenced plot downhill of Rua da Esperança.
  return sheet(h,[112.44],{0:[w(1.32,.36,109.37,110.48,{pane:'plain',frame:'limeGrey'}),
    door(4.21,.39,110.83,'rust')],1:[],2:[],3:[]},
    {wall:'limeAsh',band:'limeSmoke',wide:.055,deep:.1});
}

export function fe586(h:House,look:Look,ground?:Ground):Look {
  if(!matches(h) || h.front || !h.lidar?.compound) return look;
  const front=h.seed===yard || h.seed===veranda ? annex(h) :
    h.seed===corner ? cornerCottages(h) : h.seed===leanTo || h.seed===garages ? outbuildings(h,ground) :
    h.seed===terrace ? upstairs(h) :
    h.seed===thirteen || h.seed===fifteen ? paired(h) :
    h.seed===antonio ? santoAntonio(h) : h.seed===shed || h.seed===shelter ? laneEnd(h) :
    h.seed===wing || h.seed===service ? smaller(h) : cottages(h);
  return {...dress(h,look,front),lowerStoreys:0,measuredStoreys:true,seam:undefined,parapet:undefined,
    ...([seven,nine,eleven].includes(h.seed) && {roof:{...look.roof,tile:h.seed===nine?'tile':'tileOld'}}),
    land:ground ? (x:number,z:number)=>ground(x,z)-h.floor : look.land};
}
