import type { House, P, CompoundRoof } from './city.ts';
import type { Look } from './houses.ts';
import type { Detail, MeshKit } from './build.ts';
import { mass, sideOf } from './monuments/eastParts.ts';

// 2026. All three blocks use one survey frame, starting at 296. This
// keeps the shared joints independent of the order of the plots.
const south=743269265,middle=1608209978,north=999220371;
const len=Math.hypot(21,11.9);
const p=(s:number,t:number):P=>[-899.2+(21*s-11.9*t)/len,507.4-(11.9*s+21*t)/len];
const box=(x:number,t:number,w:number,d:number)=>[p(x,t),p(x+w,t),p(x+w,t+d),p(x,t+d)];

export function terracePlot(h:House):House {
  const first=h.seed===south;
  if(!(first || h.seed===middle || h.seed===north) || !h.outline || !h.front?.profile)return h;
  const profile=h.front.profile,measured=profile.measured;
  const stack=(s:number,t:number,top:number,w=.84):NonNullable<CompoundRoof['caps']>[number]=>({
    ring:box(s-w/2,t-w/2,w,w),plane:[0,0,top],chimney:true,inferred:true
  });
  if(h.seed===north && profile.parts?.length===2 && profile.eaves===38.62){
    const [high,low]=profile.parts;
    return {...h,front:{...h.front,profile:{...profile,parts:[
      {...high,caps:[...high.caps??[],stack(15.27,71.12,40.15),stack(11.45,75.2,39.72)]},
      {...low,caps:[...low.caps??[],stack(4.06,70.54,31.54,.72)]}
    ]}}};
  }
  if(!measured || profile.eaves!==(first?32.52:35.59))return h;
  const outline=h.outline.slice();
  // Extend the returns to the surveyed neighbour. The original gaps
  // varied from a 14 cm overlap to a 29 cm slit on a single wall.
  if(first){
    outline[2]=[-897.759413,460.472684];
    outline[3]=[-910.275816,467.392321];
  } else {
    outline[1]=[-911.454918,435.87752];
    outline[2]=[-923.956474,442.841106];
  }
  const extra=first
    ? [[16.1,25.64],[17.31,11.88],[12.10,29.52],[20.82,2.4],[20.98,7.88]]
    : [[16.11,64.04],[19.42,64.9],[18.53,55.55],[18.36,47.02],[15.4,42.85],[17.55,40.85]];
  const roof={...measured.roof,caps:[...measured.roof.caps??[],
    ...extra.map(([s,t])=>stack(s,t,first?34.06:37.12))]};
  return {...h,outline,front:{...h.front,profile:{...profile,measured:{...measured,outline,roof}}}};
}

export function terraceOpenings(h:House,look:Look):Look {
  const first=h.seed===south;
  if(!(first || h.seed===middle) || h.front?.profile?.eaves!==(first?32.52:35.59))return look;
  return {...look,holes(side,i,l){
    const row=look.holes(side,i,l),edge=side.edge;
    if(first && edge===2){
      // Only the far 2.26 m return looks into the courtyard. Keep the
      // axis there, including its whole frame, clear of the common wall.
      return row.filter(o=>o.u+l/2>12).map(o=>({...o,u:l/2-1.11,half:.66}));
    }
    if(i || (first ? edge!==0 && edge!==6 : edge!==0 && edge!==10))return row;
    return row.map(o=>{
      if(first && edge===0)return o.u < -6 ? {...o,y0:1.45,y1:2.36} : o;
      const base=first?24.31:edge===0?(o.u<0?22.36:22.53):o.u<0?22.33:22.24;
      const y0=base-h.floor;
      const maxHead=first?look.floors[0]-.21:25.03-h.floor;
      return {...o,y0,y1:Math.min(maxHead,o.y1+y0-o.y0),raisedEntry:true,surveyedEntry:true};
    });
  }};
}

export function terraceDetails(k:MeshKit,h:House,detail:Detail) {
  const level=h.front?.profile?.eaves,r=h.outline;
  if(!r || !level || !(h.seed===south && level===32.52 || h.seed===middle && level===35.59 ||
     h.seed===north && level===38.62))return;
  const strip=(a:P,b:P,top:number,base:number,inside:number,outside:number,material='concrete')=>{
    const {f,half}=sideOf(k,a,b);
    k.material=material;
    f.block(-half,half,base,top,-inside,outside);
    // The usual facade block has no back. These terrace rims are also
    // visible from inside and above.
    sideOf(k,b,a).f.panel(-half,half,base,top,inside);
  };
  const rim=(ring:P[],base:number,height:number,skip:number[]=[])=>{
    ring.forEach((a,i)=>{
      if(!skip.includes(i))strip(a,ring[(i+1)%ring.length],height,base-.035,.16,.012,'plaster');
    });
  };
  const hood=(x:number,t:number,w:number,d:number,top:number)=>{
    mass(k,{ring:box(x,t,w,d),foot:level-.03,top,wall:'plaster',roof:'glassRoof',parapet:0},detail);
    if(detail===0)for(let i=1;i<4;i++)strip(p(x,t+i*d/4),p(x+w,t+i*d/4),top+.038,top,.03,.03,'ironWhite');
  };
  if(h.seed===north){
    const parts=h.front?.profile?.parts;
    if(!parts || parts.length!==2)return;
    rim(parts[0].ring,level,39.34);
    rim(parts[1].ring,29.45,30.19,[2]);
    strip(p(.78,74.15),p(10.21,74.15),31.2,29.43,.12,.1,'plaster');
    hood(11.2,70.28,3.55,2.14,39.46);
    return;
  }
  if(h.seed===south){
    rim(r,level,33.23,[2]);
    hood(14.86,26.06,1.94,1.96,33.38);
    hood(19.98,6.1,2.55,1.39,34.49);
    hood(15.44,23.7,.87,1.12,32.66);
    for(const y of [27.27,30.31])strip(r[1],r[2],y,y-.17,.04,.22);
    strip(r[1],r[2],25.41,25.19,.04,1.86);
    for(const i of [3,7])strip(r[i],r[i+1],32.42,32.23,.02,1.03);
  } else {
    rim(r,level,36.29,[1]);
    hood(15.16,42.89,1.87,3.04,36.37);
    hood(11.71,59.7,3.01,1.86,36.37);
    hood(15.8,55.26,.73,.96,35.73);
    strip(r[0],r[1],25.43,25.23,.04,1.58);
    for(const i of [2,6])strip(r[i],r[i+1],35.46,35.26,.025,1.02);
  }
}
