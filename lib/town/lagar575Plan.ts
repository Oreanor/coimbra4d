import type { House, P } from './city.ts';

// Each piece is supported down to the ground and follows its owner only.
export const north575=515131347, south575=936724683, shops575=305891145;
export const block575=2135368848, pair575=582394300;
const plots:Record<number,P[]>={
  [block575]:[[-1194.7,1160.4],[-1195.2,1173.2],[-1174.2,1173.7],[-1174.2,1160.9]],
  [pair575]:[[-1195.2,1175.5],[-1195.6,1191.9],[-1191.1,1191.9],[-1190.6,1175.5]],
  [north575]:[[-1193.8,1100.7],[-1194.3,1113.9],[-1172.8,1114.4],[-1172.8,1101.1]],
  [south575]:[[-1194.3,1134.4],[-1194.7,1147.2],[-1173.3,1147.7],[-1173.3,1134.9]],
  [shops575]:[[-1194.3,1116.2],[-1194.7,1132.6],[-1189.7,1132.6],[-1189.2,1116.2]],
};
export function courtyard575(h:House,year:number) {
  const ref=plots[h.seed],r=h.outline;
  return year===2026 && !!ref && !!r && r.length===4 && !h.front && !h.profile &&
    !h.lidar?.planes && !h.lidar?.parts && ref.every(([x,z],i)=>Math.hypot(x-r[i][0],z-r[i][1])<.001);
}
type Part={ring:P[];height:number;slope?:(x:number,z:number)=>number;railFloor?:number};

// Widths measured along the two shop fronts. Positive depth faces the
// avenue. Keep the landings outside the solid footprint, up to each leaf.
const galleryPlots:Record<number,P[]>={
  973968436:[[-1218.1,1054.3],[-1218.6,1052],[-1223.9,1052.8],[-1223.4,1054.6],[-1231.2,1056],[-1231.2,1056.9],
    [-1233.9,1057.4],[-1233.5,1066.9],[-1229.8,1066.5],[-1228,1080.2],[-1227.1,1080.2],[-1226.6,1083.4],
    [-1214.3,1081.5],[-1218.4,1054.6]],
  938606820:[[-1197.9,1052.8],[-1193.8,1079.7],[-1181.5,1077.9],[-1185.6,1051]],
};
export function galleryMatches575(h:House) {
  const ref=galleryPlots[h.seed],r=h.outline;
  return !!ref && !!r && r.length===ref.length && ref.every(([x,z],i)=>Math.hypot(r[i][0]-x,r[i][1]-z)<.001);
}
export function gallery575(left:boolean) {
  const top=left?106.1:104.79;
  type Rect=[a:number,b:number,near:number,far:number,y:number];
  const floors:Rect[]=[],piers:Rect[]=[],guards:Rect[]=[];
  if(left) {
    floors.push([.06,26.99,0,1.39,top]);
    for(let i=0;i<4;i++) floors.push([.15,3.36,1.39+i*.27,1.39+(i+1)*.27,top-(i+1)*.165]);
    for(const u of [.18,3.35,9.21,18.37,24.02,26.86]) {
      const front=u===9.21 || u===18.37;
      piers.push([u-.12,u+.12,front?1.11:0,front?1.39:.24,110.04]);
    }
    guards.push([3.38,26.91,1.33,1.37,top+.98]);
  } else {
    // At the turn the paving is level with the right edge of the landing.
    floors.push([.06,13.04,0,1.66,top],[13.62,14.68,.78,1.66,104.31]);
    for(let i=0;i<2;i++) floors.push([13.04+.29*i,13.04+.29*(i+1),.78,1.66,top-(i+1)*.16]);
    for(let i=0;i<3;i++) floors.push([13.62,14.68,.26*i,.26*(i+1),top-i*.16]);
    for(const u of [.22,3.3,7.4,10.94]) {
      const out=u<4?.9:1.62;
      piers.push([u-.12,u+.12,out-.25,out,u<4?108.92:109.07]);
    }
    piers.push([13.04,13.62,0,.78,107.75],[14.68,14.87,0,.78,107.75]);
    guards.push([.15,13.62,1.6,1.64,top+.98]);
  }
  // The same millimetre of overlap on the mesh and the collision rings.
  // A point exactly on a riser must land on the same step in both.
  const treads=floors.map(([a,b,c,d,y]):Rect=>[a-.0005,b+.0005,c-.0005,d+.0005,y]);
  return {top,floors:treads,piers,guards};
}

function galleryPlan(h:House) {
  const r=h.outline;
  if(!r || !galleryMatches575(h) || h.front || h.profile || h.lidar?.planes || h.lidar?.parts)return;
  const west=h.seed===973968436,i=west?12:0;
  const [x,z]=r[i],dx=r[i+1][0]-x,dz=r[i+1][1]-z,l=Math.hypot(dx,dz);
  const at=(u:number,d:number):P=>[x+(u*dx-d*dz)/l,z+(u*dz+d*dx)/l];
  const part=([a,b,c,d,height]:number[]):Part=>({
    ring:[at(a,c),at(b,c),at(b,d),at(a,d)],height
  });
  const {floors,piers,guards,top}=gallery575(west);
  const rails=guards.map(g=>({...part(g),railFloor:top}));
  // The narrowest walk between the wall and a post is 1.06 m.
  return {floors:floors.map(part),walls:[...piers.map(part),...rails],clearance:.18};
}

// Separate from the two courts. Positive depth faces the pavement.
function southernEntries(seed:number) {
  const floors:Part[]=[],walls:Part[]=[];
  const shops=seed===pair575, r=plots[seed],k=shops?0:3;
  const [x,z]=r[k],dx=r[(k+1)%4][0]-x,dz=r[(k+1)%4][1]-z,l=Math.hypot(dx,dz);
  const at=(u:number,d:number):P=>[x+(dx*u-dz*d)/l,z+(dz*u+dx*d)/l];
  const steps=(a:number,b:number,n:number,y:number,rise:number)=>{
    for(let i=0;i<n;i++) {
      const start=i*.275,end=start+.276;
      floors.push({ring:[at(a,start),at(b,start),at(b,end),at(a,end)],height:y-i*rise});
    }
  };
  if(shops) {
    steps(8.7,10.08,7,113.32,.179);
  } else {
    steps(l/2-1.28,l/2+1.28,3,109.86,.16);
    const a=1161.29,b=1164.89,x=-1174.2,height=109.04;
    const slope=(px:number,pz:number)=>{
      const run=(px-x)/2,along=(pz-a)/(b-a);
      return height+run*(108.31-height)+Math.min(run,along)*.39;
    };
    floors.push({ring:[[x,a],[x+2,a],[x+2,b],[x,b]],height,slope});
  }
  return {floors,walls};
}

export function lagar575Plan(h:House,year:number):{floors:Part[];walls:Part[];clearance?:number}|undefined {
  if(year!==2026 || h.lidar?.compound) return;
  if(galleryPlots[h.seed])return galleryPlan(h);
  if(!courtyard575(h,year))return;
  if(h.seed===block575 || h.seed===pair575)return southernEntries(h.seed);
  const floors:Part[]=[],walls:Part[]=[];
  // The two courts differ by a full storey at the east parking area.
  if(h.seed===shops575) {
    const x=(z:number)=>-1189.2-(z-1116.2)*.5/16.4;
    for(const [a,b,height] of [[1116.2,1124.7,108.31],[1124.7,1132.6,110.44]]) {
      floors.push({ring:[[x(a),a],[-1179.25,a],[-1179.25,b],[x(b),b]],height});
      walls.push({ring:[[-1179.44,a],[-1179.22,a],[-1179.22,b],[-1179.44,b]],height:height+.86});
    }
    walls.push({ring:[[x(1124.7),1124.68],[-1179.44,1124.68],[-1179.44,1124.9],[x(1124.9),1124.9]],height:111.25});
    const side=(u:number,d:number):P=>[-1194.3-(.4*u+16.4*d)/Math.hypot(.4,16.4),1116.2+(16.4*u-.4*d)/Math.hypot(.4,16.4)];
    for(const [a,b] of [[6.78,8.04],[8.35,9.7]])for(let i=0;i<5;i++){
      const start=i*.27,end=start+.271;
      floors.push({ring:[side(a,start),side(b,start),side(b,end),side(a,end)],height:108.99-i*.165});
    }
    return {floors,walls};
  }
  const north=h.seed===north575;
  const start=north?-1194.24:-1194.28,end=north?-1173.08:-1173.54;
  const level=north?108.43:110.44,outer=north?1116.2:1132.6;
  const along=(x:number)=>north?1113.9+(x+1194.3)*.5/21.5:1134.4+(x+1194.3)*.5/21;
  const section=(a:number,b:number,height:number)=>{
    floors.push({ring:[[a,along(a)],[b,along(b)],[b,outer],[a,outer]],height});
  };
  const west=north?6:9,east=north?12:17;
  // A millimetre of overlap avoids a zero-width fall between adjacent treads.
  for(let i=0;i<west;i++)section(start+i*.3,start+(i+1)*.3+.001,level-(west-i)*.163);
  section(start+west*.3,end-east*.3,level);
  for(let i=0;i<east;i++)section(end-(i+1)*.3-.001,end-i*.3,level-(east-i)*.17);
  // The receiving pavement is cross-sloped. Triangulate the apron on the
  // same diagonal as the quad in the street mesh.
  const x=north?-1172.8:-1173.3, a=north?1110.15:1135.55, b=a+3.6;
  const height=north?106.22:107.76,lo=north?105.64:107.39,hi=north?105.96:107.46;
  const slope=(px:number,pz:number)=>{
    const run=(px-x)/2,along=(pz-a)/(b-a);
    return height+run*(lo-height)+Math.min(run,along)*(hi-lo);
  };
  floors.push({ring:[[x,a],[x+2,a],[x+2,b],[x,b]],height,slope});
  return {floors,walls};
}
