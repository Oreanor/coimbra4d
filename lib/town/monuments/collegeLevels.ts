import { trindadeCourtEdge } from './altaCourts.ts';

// A court and the surrounding arcade have one slab. The ground shader
// is compiled before the town loads, so keep its survey anchors here.
// The walk tests compare them with the unpacked towns.
function level(id:string, from:number, to:number, x:number, z:number, turn:number,
               floor:number, width:number, depth:number, deep=depth*.24, plain=false) {
  const a=turn*Math.PI/180, c=-Math.cos(a), s=Math.sin(a);
  const inset=deep-(plain?0:Math.min(3.8,deep*.55))-.08;
  const n=id==='trindade'?2:1, span=width/n;
  const boxes=Array.from({length:n},(_,i)=>{
    const l=-width/2+i*span+inset, r=l+span-2*inset;
    const t=i ? trindadeCourtEdge-deep+inset : -depth+inset;
    return {l,r,t,b:-inset};
  });
  const inside=(east:number,south:number)=>{
    const u=(east-x)*c-(south-z)*s, v=(east-x)*s+(south-z)*c;
    return boxes.some(({l,t,r,b})=>u>l && u<r && v>t && v<b);
  };
  return {id,from,to,x,z,c,s,turn,floor,boxes,inside};
}

export const collegeLevels=[
  level('jesuits-refectory',1600,1772,165.7,-119.4,257.8,98.4,55,24),
  level('sao-paulo',1563,1889,44.3,143.8,349.5,100.5,51.4,30.8,8,true),
  level('trindade',1575,9999,40.2,232.2,347.6,90.7,78.8,28.6,5.5),
  level('pedreira',1610,9999,-89.7,271,189.9,73.5,59.9,26.7),
  level('sao-boaventura',1678,1949,108.6,120.3,165.4,103.2,36,39,11),
  level('sao-paulo-eremita',1790,1949,146,119.8,345.3,104.4,29.3,23.4),
  level('santa-rita',1765,9999,-162.8,156.7,283.7,77.2,56.1,34.9),
];

const f=(v:number)=>v.toFixed(7);
export const collegeClip=collegeLevels.map(({from,to,x,z,c,s,floor,boxes})=>`
  if (uCourtYear >= ${from}.0 && uCourtYear < ${to}.0 && vWorld.y >= ${f(floor+.01)}) {
    vec2 dp = place - FORUM_AT - vec2(${f(x)},${f(z)});
    float u=dot(dp,vec2(${f(c)},${f(-s)})), v=dot(dp,vec2(${f(s)},${f(c)}));
    ${boxes.map(({l,t,r,b})=>`if (u>${f(l)} && u<${f(r)} && v>${f(t)} && v<${f(b)}) discard;`).join('\n    ')}
  }`).join('\n');
