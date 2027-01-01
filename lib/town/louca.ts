import type { House, P, CompoundRoof, RoofPlane, AdjoiningRoof } from './city.ts';
import type { MeshKit, Detail } from './build.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Rua da Louça, CMC 2021/24 and DGT 2024. The local origin is the
// left end of the surveyed wall, with v increasing into the plot.
function frame([[x,z],[a,b]]:P[]) {
  const l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const point=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  const rect=(u:number,v:number,w:number,d:number)=>[point(u,v),point(u+w,v),point(u+w,v+d),point(u,v+d)];
  const panel=(u:number,v:number,w:number,d:number)=>({kind:'skylight' as const,
    corner:point(u-w/2,v-d/2),across:[ex*w,ez*w] as P,up:[ez*d,-ex*d] as P});
  const chimney=(u:number,v:number,w:number,d:number,y:number)=>({
    ring:rect(u-w/2,v-d/2,w,d),plane:[0,0,y] as RoofPlane,chimney:true,inferred:true});
  const dormer=(u:number,v:number,w:number,d:number,y:number,gable:number)=>{
    const ring=[point(u+w/2,v),point(u+w/2,v+d),point(u-w/2,v+d),point(u-w/2,v)];
    return {ring:d>0?ring:[ring[3],ring[2],ring[1],ring[0]],plane:[0,0,y] as RoofPlane,
      gable,dormer:true,tiled:true};
  };
  const slope=(du:number,dv:number,y:number):RoofPlane=>[ex*du+ez*dv,ez*du-ex*dv,y];
  return {point,rect,panel,chimney,dormer,slope,l,ex,ez};
}

// East of the arch the old street views do not resolve shop divisions.
// Retain the provisional elevations, replacing only the measured roofs
// and openings that would give directly onto party walls.
function loucaBend(h:House,r:P[],old:NonNullable<House['lidar']>):House {
  if (old.compound || old.parts || old.parapets) return h;
  const wall=(edge:number,end:number,top:number)=>({edge,start:0,end,top});
  const measured=(eaves:number,ridge:number,compound:CompoundRoof,adjoining?:AdjoiningRoof[],floors=h.floors):House=>
    ({...h,floors,adjoining,lidar:{...old,eaves,ridge,compound}});
  const updated=(roof:Partial<CompoundRoof>,adjoining?:AdjoiningRoof[])=>measured(old.eaves,old.ridge,
    {slopes:old.planes!,groups:[old.planes!.map((_,i)=>i)],...roof},adjoining);
  if (old.planes && h.seed===2107390269 && old.eaves===29.25 && JSON.stringify(r)==='[[-353.3,-170.8],[-349.2,-172.1],[-352.8,-183.5],[-356.5,-182.2]]')
    return updated({},[wall(2,4.35,32.01)]);
  if (old.planes && h.seed===957405672 && old.eaves===31.34 && JSON.stringify(r)==='[[-345.9,-173],[-339.5,-174.8],[-341.9,-186.7],[-349.2,-184.5]]') {
    const {panel,chimney}=frame(r);
    return updated({panels:[panel(5.15,4.58,.57,.72)],
      caps:[chimney(6.26,9.67,.67,.72,34.38)]},[wall(2,7.63,31.9)]);
  }
  if (old.planes && h.seed===1954644993 && old.eaves===33.18 && JSON.stringify(r)==='[[-339.6,-175.3],[-334.1,-177.2],[-336.4,-188.1],[-341.9,-186.7]]') {
    const {panel}=frame(r);
    return updated({panels:[panel(2.19,6.65,1.08,.93),panel(4.42,6.21,1.06,.96)]},
      [wall(2,3.3,25.65),{edge:2,start:3.3,end:5.68,top:33.15}]);
  }
  if (old.planes && h.seed===2015208047 && old.eaves===30.08 && JSON.stringify(r)==='[[-334,-177],[-328.6,-178.8],[-330.5,-189.5],[-336.4,-188.1]]')
    return updated({});
  if (h.seed===552626563 && old.eaves===26.03 && old.planes && JSON.stringify(r)==='[[-395.2,-155.3],[-387.5,-158.5],[-390.7,-166.2],[-392.5,-165.8],[-392.1,-163.9],[-398,-161.7]]')
    return {...h,adjoining:[wall(2,1.85,24.15),wall(4,6.31,25.25)]};
  if (old.planes) return h;
  if (h.seed===491744415 && old.eaves===30.7 && JSON.stringify(r)==='[[-355.9,-169.7],[-353.2,-170.6],[-356.5,-182.2],[-359.2,-181.3]]') {
    const {dormer,slope}=frame(r);
    return measured(29.92,32.08,{slopes:[slope(0,.35,29.92),[.10864,.31805,34.16373]],
      groups:[[0,1]],caps:[dormer(1.35,.36,1.57,3.98,31.47,.58)]},[wall(2,2.85,30.29)]);
  }
  if (h.seed===55081911 && old.eaves===35 && JSON.stringify(r)==='[[-353.3,-168],[-357.9,-166.7],[-351,-151.2],[-346.9,-152.5]]') {
    return measured(34.85,37.57,{slopes:[[.15572,.33252,34.85056],[-.0891,-.34243,40.35009]],
      groups:[[0,1]],panels:[frame(r).panel(.24,4.69,.99,.86)]});
  }
  if (h.seed===1495126618 && old.eaves===29.7 && JSON.stringify(r)==='[[-349.1,-171.9],[-345.9,-173.3],[-349.2,-184.5],[-352.8,-183.5]]') {
    const {dormer}=frame(r);
    return measured(28.59,31.72,{slopes:[[.12536,.39311,34.17788],[-.14274,-.49924,28.58982]],
      groups:[[0,1]],caps:[dormer(1.89,1.33,1.69,3.72,31.24,.49)]},[wall(2,3.75,32.01)]);
  }
  if (h.seed===803233999 && old.eaves===32.7 && JSON.stringify(r)==='[[-347.8,-169.9],[-353.3,-168],[-346.9,-152.5],[-342.8,-154.4]]') {
    return measured(33.05,35.55,{slopes:[[-.0948,-.36359,38.46821],[.12524,.26567,33.04991]],
      groups:[[0,1]],panels:[frame(r).panel(3.26,9.99,1.37,.64)]});
  }
  if (h.seed===1102502979 && old.eaves===34.5 && JSON.stringify(r)==='[[-341.9,-172.1],[-347.8,-169.9],[-342.8,-154.4],[-337.3,-156.2]]') {
    return measured(34.01,36.78,{slopes:[[.12116,.31983,34.00957],[-.08311,-.29162,39.3621]],
      groups:[[0,1]],caps:[frame(r).chimney(5.86,13.19,.47,.68,36.38)]});
  }
  if (h.seed===169423226 && old.eaves===32.6 && JSON.stringify(r)==='[[-335.5,-174.4],[-341.9,-172.1],[-337.3,-156.2],[-330.5,-158.9]]') {
    const {panel}=frame(r);
    return measured(32.16,35.21,{slopes:[[.09389,.27524,32.16131],[-.12654,-.38957,39.43415]],groups:[[0,1]],
      panels:[panel(2.59,5.36,.71,.67),panel(5.83,6.96,.89,.73),panel(5.99,12.06,.97,1.09),panel(2.78,12.55,.59,.65)]});
  }
  if (h.seed===1504182253 && old.eaves===35.3 && JSON.stringify(r)==='[[-328.7,-176.3],[-335.5,-174.4],[-330.5,-158.9],[-324.6,-160.7]]') {
    const {rect,chimney}=frame(r);
    return measured(34.3,37.53,{slopes:[[.09095,.31735,34.29938],[-.1187,-.39813,41.56794]],groups:[[0,1]],
      caps:[{ring:rect(3.43,2.76,1.69,3.94),plane:[-.04084,.04439,36.84444],tiled:true},
        chimney(5.8,2.39,.51,.51,36.14)]});
  }
  if (h.seed===1237127459 && old.eaves===28.3 && JSON.stringify(r)==='[[-387.5,-158.5],[-380.2,-161.7],[-383.8,-172.6],[-389.8,-170.3],[-388.9,-168.5],[-390.7,-168],[-390.7,-166.2]]') {
    const {point,slope,chimney}=frame(r);
    return measured(27.88,30.23,{slopes:[[-.1119,-.33195,27.87987],slope(0,-.4,31.82),[.24547,-.12192,27.99064]],
      groups:[[0,1],[0,2]],caps:[{ring:[point(.24,6.11),point(1.75,6.28),point(1.75,9.55),point(.96,9.63),point(.24,8.2)],
        plane:[0,0,21.67],sunken:true},chimney(.63,1.78,.44,.55,29.52),chimney(3.8,10.62,.58,.66,30.46)]},
      [wall(2,6.44,25.12),wall(4,1.88,25.12)]);
  }
  if (h.seed===80257325 && old.eaves===31 && JSON.stringify(r)==='[[-380.2,-161.7],[-375.6,-163],[-379.3,-175.3],[-383.8,-172.6]]') {
    const {panel,chimney}=frame(r);
    return measured(30.97,32.96,{slopes:[[.18455,.37803,35.17409],[-.13074,-.32741,30.97053]],
      groups:[[0,1]],panels:[panel(2.02,3.39,.51,.64)],caps:[chimney(.39,3.94,.56,.81,33.39)]});
  }
  if (h.seed===1483361898 && old.eaves===33.1 && JSON.stringify(r)==='[[-375.6,-163],[-372.9,-163.9],[-374.7,-169.4],[-374.3,-172.1],[-375.2,-176.3],[-379.3,-175.3]]') {
    const {panel}=frame(r);
    return measured(32.82,35.07,{slopes:[[.09616,.36756,37.52479],[-.11788,-.30984,32.82336]],
      groups:[[0,1]],panels:[panel(.93,3.65,.67,.95),panel(1.74,8.84,.77,.94)]},[wall(4,4.23,32.03)]);
  }
  if (h.seed===914589118 && old.eaves===32.6 && JSON.stringify(r)==='[[-372.9,-163.9],[-367.4,-166.2],[-369.3,-171.2],[-368.3,-171.7],[-370.2,-178.1],[-375.2,-176.3],[-374.3,-172.1],[-374.7,-169.4]]') {
    return measured(32.78,34.41,{slopes:[[-.05386,-.24509,32.77559],[.09887,.27282,35.79129]],
      groups:[[0,1]],panels:[frame(r).panel(3.1,6.06,1.2,.53)]},[wall(4,5.33,32.03)]);
  }
  if (h.seed===1805150053 && old.eaves===29.7 && JSON.stringify(r)==='[[-367.4,-166.2],[-364.2,-167.1],[-367.9,-178.5],[-370.2,-178.1],[-368.3,-171.7],[-369.3,-171.2]]') {
    const {dormer}=frame(r);
    return measured(27.94,31.56,{slopes:[[-.16866,-.61191,27.93314],[.27292,.53433,34.71732]],
      groups:[[0,1]],caps:[dormer(1.19,.47,1.22,3.14,30.37,.37)]},[wall(2,3.34,30.79)]);
  }
  if (h.seed===2144775634 && old.eaves===29.2 && JSON.stringify(r)==='[[-364.2,-167.1],[-361.5,-168],[-365.6,-179.4],[-367.9,-178.5]]') {
    const {dormer,panel,slope}=frame(r);
    return measured(28.08,31.52,{slopes:[[-.19003,-.55408,28.08368],slope(0,-.55,34.77)],
      groups:[[0,1]],panels:[panel(1.24,2.58,.44,.57)],caps:[dormer(1.18,11.31,1.4,-3.39,30.47,.31)]},
      [wall(2,2.49,30.79)]);
  }
  if (h.seed===1296474528 && h.floors===4 && old.eaves===29.6 && JSON.stringify(r)==='[[-361.4,-167.8],[-359.1,-168.8],[-362.4,-180.4],[-365.6,-179.4]]') {
    const {rect}=frame(r);
    return measured(26.95,29.04,{slopes:[[.16098,.3186,31.15127],[-.12153,-.32972,26.94864]],
      groups:[[0,1]],caps:[{ring:rect(.69,.51,1.17,1.94),plane:[0,0,28.12],finish:'white',inferred:true}]},
      [wall(2,3.37,27.3)],3);
  }
  if (h.seed===868375707 && old.eaves===33.5 && JSON.stringify(r)==='[[-361,-165.3],[-365.6,-163.9],[-362.9,-156.2],[-358.3,-158]]') {
    const {slope}=frame(r);
    return measured(32.49,35.7,{slopes:[[.34044,.74305,32.50372],[-.39133,-.85752,39.31408],
      slope(-4.3,0,52.42),[.3789,-.13841,34.43868]],groups:[[0,1,2],[3]]},[wall(2,4.96,34.4)]);
  }
  if (h.seed===694800028 && old.eaves===32.2 && JSON.stringify(r)==='[[-359.2,-169],[-356,-169.9],[-359.2,-181.3],[-362.4,-180.4]]') {
    const {dormer,panel}=frame(r);
    return measured(31.24,34.82,{slopes:[[-.16252,-.58404,31.23736],[.15717,.58109,38.38842]],
      groups:[[0,1]],caps:[dormer(1.48,.21,1.88,3.23,33.22,.55)],panels:[panel(1.77,6.63,1.27,1.21)]},
      [wall(2,3.34,31.25)]);
  }
  return h;
}

export function loucaPlot(h:House):House {
  const r=h.outline,f=h.front;
  if (!r || h.streetWalls || h.adjoining) return h;
  if (h.lidar) return f ? h : loucaBend(h,r,h.lidar);
  if (!f && h.seed===699296379 && h.floors===4 && JSON.stringify(r)==='[[-328.6,-178.8],[-324,-180.2],[-325.5,-190.8],[-330.5,-189.5]]') {
    const {point}=frame(r);
    return {...h,floors:3,adjoining:[{edge:2,start:0,end:5.28,top:29.96}],lidar:{
      eaves:28.18,ridge:31.55,compound:{slopes:[[.00834,-.00261,28.17888]],groups:[[0]],finish:'gravel',
        caps:[{ring:[point(2.15,4.52),point(5.41,4.27),point(6.32,10.36),point(2.98,10.48)],
          plane:[.36624,-.08399,29.84184],tiled:true}]}}};
  }
  if (!f && h.seed===520194469 && JSON.stringify(r)==='[[-393.4,-167.6],[-399.8,-164.8],[-398,-161.7],[-392.1,-163.9]]') {
    return {...h,adjoining:[{edge:0,start:0,end:2.16,top:25.7},{edge:0,start:4.85,end:7,top:25.7},
      {edge:2,start:0,end:6.3,top:26.03}],lidar:{eaves:24.55,ridge:25.71,planes:[
        [-.23115,.10877,24.54861],[.206,-.09,26.67]]}};
  }
  if (!f || f.from!==2026 || f.profile?.parts) return h;
  const old=f.profile;
  const measured=(eaves:number,ridge:number,roof:CompoundRoof,adjoining?:AdjoiningRoof[],front=f):House=>
    ({...h,front:{...front,profile:{...old,eaves,ridge,fullDepth:true,measured:{outline:r,roof,adjoining}}}});
  if (h.seed===670609983 && !old && f.setbackStart===.5 && JSON.stringify(r)==='[[-507,-113.8],[-455.9,-134.7],[-465,-157.6],[-497.4,-143.9],[-493.3,-134.3],[-505.2,-129.3],[-509.3,-139.3],[-516.6,-136.1]]') {
    return {...h,front:{...f,profile:{eaves:27.74,ridge:27.74,fullDepth:true},storeyWeights:[4.33,3.73],
      setbackStart:29.4/frame(r).l,blindEdges:[3,4,5]}};
  }
  if (h.seed===992551708 && !old && f.crownedDormers && JSON.stringify(r)==='[[-479.6,-117],[-506.1,-105.6],[-507.9,-102.4],[-503.8,-93.7],[-486.9,-101.5],[-476,-104.7]]') {
    const {rect,point,panel}=frame(r);
    return measured(30.61,33.36,{
      slopes:[[.18804,.44524,30.62928],[-.18965,-.45139,36.064],[.47329,-.21913,47.73203]],
      groups:[[0,1,2]],
      caps:[{ring:[point(6.55,8.48),point(11.45,8.48),point(11.45,11.44),point(6.55,12.02)],sunken:true,plane:[0,0,29.24]},
        {ring:rect(23.42,8,2.1,2.12),plane:[0,0,34],finish:'slate'}],
      panels:[...[2.85,6.8,10.6,20,25.25].map(u=>panel(u,1.8,.46,.8)),panel(30.87,9.87,.91,.85),
        {...panel(8.82,6.53,5.13,1.48),kind:'solar',count:5},
        {...panel(17.16,6.53,11.13,1.48),kind:'solar',count:10}],
    },[{edge:3,start:0,end:18.62,top:31.3},{edge:4,start:0,end:8.6,top:31.07}]);
  }
  if (h.seed===1270969097 && old?.eaves===32.75 && !old.measured && JSON.stringify(r)==='[[-471.4,-120.2],[-479.6,-117],[-476,-104.7],[-468.2,-106.9]]') {
    return measured(32.03,34.54,{slopes:[[.10629,.32383,32.04442],[-.09767,-.33241,37.08559]],
      groups:[[0,1]],panels:[frame(r).panel(3.15,8.35,1.42,1.48)]},
      [{edge:2,start:0,end:8.11,top:25.28}],{...f,roof:'eaves',frontParapet:.76});
  }
  if (h.seed===1930121866 && old?.eaves===23.62 && !old.measured && JSON.stringify(r)==='[[-465,-122.9],[-471.4,-120.2],[-469.1,-112.9],[-462.7,-114.2]]') {
    // Keep the garage lintel above the gate, behind the straight screen wall.
    return measured(22.84,24.14,{slopes:[[.08345,.32216,22.17],[-.07518,-.37816,26.31362],[0,0,22.84]],
      groups:[[0,1],[2]]},[{edge:2,start:0,end:6.7,top:27.66}],{...f,roof:'eaves',frontParapet:.78});
  }
  if (h.seed===1534005021 && old?.measured && !old.measured.roof.caps && JSON.stringify(r)==='[[-461.4,-114.2],[-469.1,-112.9],[-467.3,-104.2],[-450.9,-109.7],[-453.2,-117.4]]') {
    const {point}=frame(r);
    return measured(old.eaves,old.ridge,{...old.measured.roof,caps:[{
      ring:[point(-4.18,6.08),point(3.21,7.23),point(3.21,8.15),point(-4.18,6.98)],
      plane:[0,0,24.54],sunken:true}]});
  }
  if (h.seed===619646976 && !old && JSON.stringify(r)==='[[-454.5,-127],[-465,-122.9],[-462.7,-114.2],[-461.4,-114.2],[-453.6,-117.4],[-454.5,-120.6],[-453.2,-121.1]]') {
    return measured(25.54,27.61,{slopes:[[.16364,.361,25.53706],[-.16964,-.38965,29.78011]],groups:[[0,1]]},
      [{edge:2,start:0,end:1.31,top:27.66},{edge:3,start:0,end:8.44,top:27.66}]);
  }
  if (old) return h;
  if (h.seed===1312556940 && f.oculi===2 && JSON.stringify(r)==='[[-309.5,-174.9],[-309.1,-181.3],[-328.7,-176.3],[-327.3,-171.7]]') {
    const {point,slope}=frame(r);
    return measured(33.05,35.6,{slopes:[[.0838,.35443,35.03465],[-.24753,-.00173,33.05765],
      slope(0,-1.15,50.4),[.12044,.29404,32.48957]],groups:[[0,1,2],[3]],
      caps:[{ring:[point(-1.65,8.91),point(.28,8.91),point(.28,10.45),point(-1.65,10.45)],
        plane:[0,0,35.35],gable:.33,dormer:true,tiled:true}]},
      [{edge:2,start:0,end:4.85,top:34.3}]);
  }
  if (h.seed===2063381237 && f.setback && f.ledgeRails && f.ground==='ssdss' && JSON.stringify(r)==='[[-307.2,-184.9],[-309.5,-194.5],[-325.5,-190.8],[-324.1,-180.4]]') {
    return {...h,front:{...f,profile:{eaves:35.8,ridge:35.8,fullDepth:true},
      storeyWeights:[4.96,4.47,4.47,2.36]},adjoining:[{edge:2,start:0,end:10.46,top:31.65}]};
  }
  if (h.seed===393397163 && f.ground==='ss' && JSON.stringify(r)==='[[-437.7,-144.8],[-436.3,-139.3],[-429,-140.7],[-429.9,-147.1]]') {
    const {point}=frame(r);
    return measured(30.35,33.18,{slopes:[[-.0812,-.51448,33.11642],[.53906,-.0842,30.352]],groups:[[0,1]],
      caps:[{ring:[point(5.42,4.35),point(3.55,4.35),point(3.55,3.35),point(5.42,3.35)],
        plane:[0,0,31.5],gable:.29,dormer:true,tiled:true},
        // The second dormer, over the square: CMC 2024, and a laser point 0.6 m above the slope.
        {ring:[point(2.6,.35),point(2.6,1.9),point(1.3,1.9),point(1.3,.35)],
        plane:[0,0,31.42],gable:.28,dormer:true,tiled:true}]},[{edge:2,start:0,end:6.48,top:32.8}]);
  }
  if (h.seed===1195207101 && f.ground==='sssd' && JSON.stringify(r)==='[[-429,-140.7],[-419,-144.8],[-422.6,-153.4],[-424.4,-155.3],[-434,-152.1],[-432.2,-146.2],[-429.9,-147.1]]') {
    return measured(30.03,33.44,{slopes:[[.15737,.39286,36.05102],[-.20849,-.5085,30.02682]],groups:[[0,1]],
      panels:[frame(r).panel(4.62,10.94,3.07,.91)]},[{edge:3,start:0,end:10.15,top:32.11}]);
  }
  if (h.seed===12490827 && JSON.stringify(r)==='[[-419,-144.8],[-415.3,-146.6],[-419,-155.3],[-422.6,-153.4]]') {
    return measured(27.91,29.33,{slopes:[[-.104,-.24334,27.90849],[.12922,.24638,30.69485]],groups:[[0,1]]});
  }
  if (h.seed===1444402494 && f.wingWall==='rose' && f.setbackEnd===.5 && JSON.stringify(r)==='[[-415.3,-146.6],[-408.5,-149.3],[-413,-159.8],[-419.9,-157.1]]') {
    return {...h,front:{...f,profile:{eaves:30.02,ridge:31.21,fullDepth:true},storeyWeights:[4.1,4.16,2.79],
      setbackEnd:.386,groundWeights:[.38,.62],upperWeights:[.351,.351,.649,.649],blindEdges:[2]}};
  }
  if (h.seed===725134212 && f.topProjection===.28 && JSON.stringify(r)==='[[-411.7,-144.8],[-414.4,-143.9],[-412.1,-137],[-408.5,-138.4],[-408.9,-140.2],[-409.8,-139.8]]') {
    return measured(28.02,30.08,{slopes:[[.09472,.27309,28.02429]],groups:[[0]]},
      [{edge:2,start:0,end:3.87,top:30.5},{edge:4,start:0,end:.99,top:31.7}],{...f,roof:'eaves'});
  }
  if (h.seed===179210141 && f.ground==='ssd' && JSON.stringify(r)==='[[-404.8,-148],[-411.7,-144.8],[-409.8,-139.8],[-403,-142.5]]') {
    const {point,rect}=frame(r);
    return measured(30.29,32.4,{slopes:[[.16361,.33725,30.2875]],groups:[[0]],
      caps:[...[1.26,3.79,6.32].map(u=>({ring:[point(u+.55,.02),point(u+.55,1.58),point(u-.55,1.58),point(u-.55,.02)],
        plane:[0,0,30.89] as RoofPlane,gable:.27,tiled:true})),
        {ring:rect(4.05,4.58,.81,.68),plane:[0,0,33.4],chimney:true}]},
      [{edge:2,start:0,end:7.32,top:31.79}]);
  }
  if (h.seed===990465598 && f.ground==='vvv' && JSON.stringify(r)==='[[-408.5,-149.3],[-398,-153.9],[-402.5,-163.9],[-413,-159.8]]') {
    return measured(24.65,26.55,{slopes:[[.17989,.35412,28.57296],[-.15192,-.31708,24.64686]],
      groups:[[0,1]],finish:'gravel'},[{edge:2,start:0,end:11.5,top:25.8}],{...f,tileLip:0});
  }
  if (h.seed===1971646233 && JSON.stringify(r)==='[[-401.2,-149.3],[-404.8,-148],[-403,-142.5],[-399.4,-143.9]]') {
    return measured(28.77,31.45,{slopes:[[.10016,.25586,28.76958]],groups:[[0]],
      caps:[{ring:frame(r).rect(.1,3.94,3.45,1.72),plane:[.1,.25586,29.85],tiled:true}]},
      [{edge:2,start:0,end:3.87,top:31.79}]);
  }
  if (h.seed===2055888214 && f.ground==='g' && JSON.stringify(r)==='[[-398,-153.9],[-395.2,-155.3],[-398.4,-162.6],[-400.3,-161.7],[-399.8,-160.7],[-400.7,-160.7]]') {
    return measured(24.67,25.72,{slopes:[[.15259,.25856,26.71878],[-.10695,-.28562,24.67466]],groups:[[0,1]]});
  }
  if (h.seed===1138130653 && JSON.stringify(r)==='[[-394.3,-152.1],[-401.2,-149.3],[-399.8,-145.2],[-393,-148]]') {
    return measured(28.76,30.58,{slopes:[[.14928,.38663,28.75594]],groups:[[0]]});
  }
  return h;
}

// Each half is rendered with its own local origin and number of floors.
export function loucaShopRoof(right:boolean):CompoundRoof {
  return right
    ? {slopes:[[-.16226,-.27573,27.09],[.13844,.36186,30.78]],groups:[[0,1]],finish:'gravel'}
    : {slopes:[[-.11,-.26,30.02],[.06359,.2399,32.43915]],groups:[[0,1]],finish:'gravel'};
}

// The square has a three-bay attic between open landings. The pitched
// roof continues behind this shallow room, across the entire shop.
export function loucaSquare(r:P[]) {
  const {point,l,rect,slope}=frame(r);
  const a=.18*l,b=.82*l;
  const attic=rect(a,.45,b-a,1.36);
  const roof:CompoundRoof={
    slopes:[[.15586,.56782,39.37827],[-.139,-.56236,33.79455],slope(0,.42,33.51),
      slope(.69,.16,32.78),slope(-.69,.16,39.25)],
    groups:[[0,1,2],[0,1,3,4]],
    caps:[{ring:rect(.18,7.23,2.21,.82),plane:[0,0,35.96],chimney:true},
      {ring:rect(7.03,5.97,2.18,2.36),plane:[0,0,36.31],finish:'slate'}],
  };
  const back=[point(.02,.91),point(a,.91),attic[3],attic[2],point(b,.91),point(l-.01,.91),r[2],r[3]];
  // The cover routine uses vertex zero as origin, including the shallow cut.
  roof.slopes=roof.slopes.map(([x,z,y])=>[x,z,y+x*(back[0][0]-r[0][0])+z*(back[0][1]-r[0][1])]);
  return {attic,back,roof};
}

export function loucaLantern(kit:MeshKit,h:House) {
  const r=h.outline;
  if (!r || h.lidar?.eaves!==34.3 || !(JSON.stringify(r)==='[[-328.7,-176.3],[-335.5,-174.4],[-330.5,-158.9],[-324.6,-160.7]]')) return;
  const {point,rect}=frame(r);
  const at=([x,z]:P,y:number)=>v3(x,y,z);
  const wall=rect(2.08,8.78,3.8,3.42),roof=rect(1.95,8.65,4.06,3.68);
  kit.material='limeGrey';
  kit.loft(wall.map(p=>at(p,35.93)),wall.map(p=>at(p,41.19)));
  kit.material='stone';
  kit.loft(roof.map(p=>at(p,41.14)),roof.map(p=>at(p,41.29)),[true,false]);
  kit.material='tile';
  const peak=at(point(3.98,10.49),42.2);
  for(let i=0;i<4;i++) kit.tri(at(roof[i],41.29),at(roof[(i+1)%4],41.29),peak,v3(0,1,0));
}

// Two occupied floors around the existing court. The high roof enclosure
// and its three lights are independent of the shop rhythm below.
export function loucaHall(kit:MeshKit,h:House,detail:Detail) {
  const r=h.outline;
  if (!r || h.seed!==670609983 || h.front?.profile?.eaves!==27.74 || !(JSON.stringify(r)==='[[-507,-113.8],[-455.9,-134.7],[-465,-157.6],[-497.4,-143.9],[-493.3,-134.3],[-505.2,-129.3],[-509.3,-139.3],[-516.6,-136.1]]')) return;
  const {ex,ez}=frame(r),front=facade(kit,r[0][0],r[0][1],-ez,ex),back=facade(kit,r[0][0],r[0][1],ez,-ex);
  const box=(a:number,b:number,c:number,d:number,lo:number,hi:number)=>{
    front.block(a,b,lo,hi,-d,-c);
    back.panel(-b,-a,lo,hi,d);
  };
  kit.material='limeGrey';
  box(38.6,50.1,6.9,18.45,27.7,30.68);
  box(43.1,46.2,18.45,22.35,27.7,29.3);
  box(46.2,49,18.45,22.35,27.7,30.68);
  box(20.9,29.39,14.3,19.1,23.98,27.18);
  kit.material='gravel';
  box(38.75,49.95,7.05,18.3,30.68,30.7);
  kit.material='stone';
  box(24.87,29.39,.31,13.75,23.98,24.31);
  if (detail===2) return;
  kit.material='glass';
  box(25.15,29.16,.5,13.55,24.3,24.42);
  kit.material='ironWhite';
  for(let i=0;i<16;i++) box(25.14,29.17,.54+i*.86,.59+i*.86,24.42,24.46);
  for(const [u,v,w,d] of [[44.56,14,2.25,1.8],[44.56,10.2,2.25,1.8],[47.1,12.2,1.55,.88]]) {
    kit.material='iron';
    box(u-w/2,u+w/2,v-d/2,v+d/2,30.7,30.82);
    kit.material='glass';
    box(u-w/2+.065,u+w/2-.065,v-d/2+.065,v+d/2-.065,30.82,30.86);
    if (!detail && w>2) {
      kit.material='iron';
      for(const i of [-1,1]) box(u+i*w/6-.03,u+i*w/6+.03,v-d/2,v+d/2,30.86,30.89);
    }
  }
}
