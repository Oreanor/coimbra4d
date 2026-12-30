import type { House } from './city.ts';
import type { Hole, Look, Side } from './houses.ts';

// Travessa da Matemática, August 2025, views 06–10. The lane climbs
// two metres along the garage wall. See matematica-apostolos/pass-113.md.
export function matematicaReturn(h:House,look:Look):Look {
  if(h.seed!==1274837198 || h.front?.profile?.eaves!==101.21 ||
      h.front?.sides?.[1]?.ground!=='Gdw-')return look;
  return {...look,second:s=>s.edge===1,opposite:()=>({offset:0,look:{
    ...look,second:undefined,opposite:undefined,fixedReturnEntries:true,
    floors:[4.32,2.4,2.29],holes(s,i,l) {
      return look.holes(s,i,l).map((o,j):Hole=>{
        if(i)return {...o,half:.61,y0:.51,y1:1.88};
        if(j===0)return {...o,entryLeaf:'tilting'};
        if(j===1)return {...o,entryLeaf:'lowFanlight',fanlight:true};
        return {...o,y0:2.86,y1:3.55};
      });
    }
  }})};
}

// These fields continue the same stone surround below the sash and
// across the three filled bays above the side door of Rua do Loureiro 43.
export function matematicaDress(h:House,s:Side,levels:number[],rows:Hole[][]) {
  const {f,edge}=s,{kit,block}=f;
  if(h.seed===1883852621 && (edge===0 || edge===3)) {
    const side=edge===3;
    for(let i=1;i<rows.length;i++){
      const y=h.floor+levels[i];
      for(const o of rows[i]) {
        const w=o.half+.14;
        kit.material='stoneOld';
        const field=(u:number)=>{
          block(u-w,u+w,y-.15,y+o.y0-.08,0,.043);
          block(u-w,u+w,y+.26,y+.32,.042,.062);
        };
        field(o.u);
        if(side){
          const x=-o.u;
          field(x);
          for(const d of [-w,w-.12])block(x+d,x+d+.12,y+o.y0-.08,y+o.y1,0,.045);
          block(x-w,x+w,y+o.y1,y+o.y1+.12,0,.045);
        }
      }
    }
    if(!side) {
      const door=rows[0].find(o=>o.pane==='door');
      if(!door)return;
      const y=h.floor+door.y1+.41;
      for(const [r,m] of [[.205,'stoneOld'],[.155,'dark']] as const){
        kit.material=m;
        kit.fan(Array.from({length:18},(_,i)=>f.at(door.u+r*Math.cos(i*Math.PI/9),
          y+r*Math.sin(i*Math.PI/9),r>.16?.024:.036)),f.out);
      }
    }
  }
  if(h.seed===1274837198 && edge===1) {
    const door=rows[0][0];
    if(door?.entryLeaf==='tilting') {
      kit.material='doorGreen';
      for(let j=0;j<4;j++) {
        const y=h.floor+door.y0+(door.y1-door.y0)*j/4;
        block(door.u-door.half+.03,door.u+door.half-.03,y+.016,y+(door.y1-door.y0)/4-.012,-.12,-.077);
      }
    }
    kit.material='iron';
    for(const i of [0,2]) {
      const o=rows[2]?.[i];
      if(!o)continue;
      const y=h.floor+levels[2]+o.y0-.15;
      for(const dy of [-.14,0])block(o.u-.57,o.u+.57,y+dy,y+dy+.026,.19,.218);
      for(const dx of [-.57,0,.54]){
        block(o.u+dx,o.u+dx+.027,y-.14,y+.026,.19,.218);
        block(o.u+dx,o.u+dx+.027,y-.14,y-.11,0,.218);
        block(o.u+dx,o.u+dx+.027,y,y+.026,0,.218);
      }
    }
  }
  if(h.seed===468235331 && (edge===0 || edge===3)) {
    const u=edge===0 ? -s.l/2 : s.l/2-.23;
    kit.material='red';
    block(u,u+.23,h.floor-.2,106.27,0,.044);
  }
}
