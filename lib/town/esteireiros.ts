import type { House, P, CompoundRoof, RoofPlane, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';

// 2026 Beco dos Esteireiros. Dimensions in the survey frame of wall 0.
const hall=771858218, hip=143359030, yard=1732127455, step=2097094603;
const datum=new Map([[hall,26.49],[hip,30.83],[yard,31.38],[step,29.92]]);

export function esteireirosPlot(h:House):House {
  const profile=h.front?.profile, m=profile?.measured;
  if(!profile || !m || !h.outline || datum.get(h.seed)!==profile.eaves || m.roof.caps) return h;
  let outline=h.outline.slice();
  const [[x,z],[a,b]]=outline,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const vec=(s:number,t:number):P=>[dx*s+dz*t,dz*s-dx*t];
  const p=(s:number,t:number):P=>[x+dx*s+dz*t,z+dz*s-dx*t];
  const plane=(s:number,t:number,y:number):RoofPlane=>[...vec(s,t),y];
  const light=(s:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:p(s,t),across:vec(w,0),up:vec(0,d)
  });
  const stack=(s:number,t:number,w:number,d:number,top:number):NonNullable<CompoundRoof['caps']>[number]=>({
    ring:[p(s,t),p(s+w,t),p(s+w,t+d),p(s,t+d)],plane:[0,0,top],chimney:true
  });
  const roof={...m.roof};
  let adjoining=m.adjoining;
  if(h.seed===hall){
    if(roof.slopes.length!==6)return h;
    // The light strip and the hip beside it belong to different ridges.
    roof.slopes=[...roof.slopes,plane(.66,-.06,29),plane(10,.62,16.75),[0,0,26.38]];
    roof.groups=[[0,1,6],[2,4,3,7],[3,5,2,7],[8]];
    roof.panels=Array.from({length:9},(_,i)=>light(.1-.04*i,.17+.675*i,.66,.63));
  } else if(h.seed===hip){
    roof.caps=[stack(2.77,.82,1.02,.65,33.2),stack(10.36,11.58,.88,.94,33.26)];
    roof.panels=[...roof.panels??[],light(4.53,11.41,1.3,1.12),light(1.46,6.83,1.06,.62)];
  } else if(h.seed===yard){
    // 2021 had an extra wing. 2024 returns from the ground continue
    // to the rear boundary, and the 2025 orthophoto still shows the gap.
    if(outline.length!==9)return h;
    outline=[outline[0],outline[1],p(8.7,10.38),p(1.15,10.15),outline[7],outline[8]];
    roof.caps=[stack(5.58,8.15,1.22,1.08,33.83)];
    roof.panels=[light(2.24,5.08,.88,.49)];
  } else {
    if(outline.length!==4 || roof.slopes.length!==2)return h;
    const [main,lower]=roof.slopes;
    roof.slopes=[main,lower,plane(-12,-.14,138),plane(12,.14,-77.4)];
    roof.groups=[[0,2],[1,3]];
    roof.caps=[stack(.14,1.51,.7,.94,33.2)];
    // Split only the back wall. A small upper light is clear of 7108,
    // but the corner at the far end of this wall is 70 cm lower.
    const q=outline[2],r=outline[3],k=2.2/Math.hypot(q[0]-r[0],q[1]-r[1]);
    outline.splice(3,0,[q[0]+k*(r[0]-q[0]),q[1]+k*(r[1]-q[1])]);
    adjoining=[{edge:2,start:0,end:2.2,top:29.1},{edge:3,start:0,end:1.6,top:29.33},
      {edge:3,start:1.6,end:9.83,top:35.9}];
  }
  return {...h,outline,front:{...h.front,profile:{...profile,measured:{...m,outline,roof,adjoining}}}};
}

export function esteireirosLook(h:House,look:Look):Look {
  if(!h.front?.profile?.measured || datum.get(h.seed)!==h.front.profile.eaves)return look;
  if(h.seed===step && h.outline?.length===5){
    const floors=[2.66,2.4,2.4,2.39];
    const high:Look={...look,floors:[2.66,2.4,2.4,3.20],wide:.045,holes:(_s,i,l)=>i===3 ?
      [{u:.34-l/2,half:.23,y0:2.66,y1:2.98,pane:'sash',sill:true}] : []};
    return {...look,floors,belts:undefined,cornice:undefined,raisedEaves:{3:29.81},
      second:s=>s.edge===3,opposite:()=>({look:high,offset:0}),
      holes(s,i,l){
        if(s.edge===2 || s.edge===3 || s.edge===4)return [];
        return look.holes(s,i,l).map(o=>i===0?{...o,y1:Math.min(o.y1,2.32)}:{...o,y0:.74,y1:1.91});
      }};
  }
  if(h.seed!==hall && h.seed!==hip)return look;
  return {...look,holes(s,i,l){
    const row=look.holes(s,i,l);
    if(i)return row;
    const lane=s.edge===(h.seed===hall ? 0 : 3);
    return row.map(o=>{
      const sill=h.seed===hall ? (lane ? (o.u<-2?.1:o.u<0?.06:0) : s.edge===3 && o.u<-7?.1:0)
        : lane && o.u>2?.05:0;
      const opening=lane?{...o,awning:undefined,hood:false}:o;
      return sill ? {...opening,y0:sill,y1:o.y1+sill,raisedEntry:true,surveyedEntry:true} : opening;
    });
  }};
}
