import type { House, P, Town } from './city.ts';

/** From how far along the lane its free width is set anew under the arch and before it, and that width: [m along, from, to, …] in 1777 and in 1873. */
const ROOM_AT = [142, 140], ROOM_ARCH: readonly (readonly number[])[] = [
  [142,-1.75,2.25, 149,-1.4,2.25, 152.5,-1.3,2.25, 156,-1.6,2.25, 159.5,-1.6,2.25, 161,-1.2,1.5, 163,-.95,.7, 165,-1,.95, 168.5,-1.25,1.5, 170,-1.7,2.2, 172,-2.25,2.25],
  [142,-1.9,2.25, 143,-1.65,2.25, 145,-1.95,2.25, 147,-2.25,2.25, 157.5,-2.25,2.25, 159,-.95,.9, 161,-1,1, 164,-1.4,1.6, 165.5,-1.7,2.25, 166.5,-2.25,2.25],
];
// The district export contains a few joined outlines over the mapped
// lanes. Keep the same plan for masonry, roof, street and collision.
// These returns are inferred from the neighbouring party walls. Never
// alter a replacement survey with different vertices or detailed faces.
export function fitAltaLanes(town: Town) {
  const part=(h:House, outline:P[], land:House['land']) => {
    const [[a,b],[x,z]]=outline;
    h.outline=outline;
    h.at=[(a+x)/2,(b+z)/2];
    h.w=Math.hypot(x-a,z-b);
    h.turn=(Math.atan2(b-z,a-x)*180/Math.PI+360)%360;
    h.d=Math.max(...outline.map(([u,v])=>((u-a)*(z-b)-(v-b)*(x-a))/h.w));
    h.land=land;
  };
  // In 2026 the first keeps its passage (undercroft.ts) and the lane goes round the second (present.mjs).
  if (town.year>=1873 && town.year!==2026) {
    const index=town.houses.findIndex(o=>o.seed===1564685402);
    const h=town.houses[index];
    const r=h?.outline;
    if(h && r?.length===10 && r[0][0]===-146 && r[8][0]===-143.1 && !h.front && !h.lidar?.parts) {
      // Rua do Loureiro. A single block spanned both banks for 12 m.
      // Retain the two outer faces and the eaves on both sides.
      const south:House={...h,seed:1564685403,open:undefined};
      const l=h.land;
      part(h,[r[0],r[1],r[2],[-155.17,-81.4],[-142.03,-78.18],r[9]],
        l && [l[0],l[1],l[2],-.8,1.9,l[9]]);
      part(south,[[-144.4,-75.98],[-156.7,-78.2],r[4],r[5],r[6],r[7]],
        l && [1.65,l[3],l[4],l[5],l[6],l[7]]);
      town.houses.push(south);
      // The two halves are still supported by the same source plot.
      if (town.houseEvidence) town.houseEvidence.push(town.houseEvidence[index]);
    }
    const corner=town.houses.find(o=>o.seed===1656294171);
    const ring=corner?.outline;
    if(corner && ring?.length===17 && ring[1][0]===-123.4 && !corner.front && !corner.lidar?.parts) {
      // Shorten the return of the block that otherwise reaches the
      // cathedral wall. Retain the street front and courtyard recess.
      part(corner,[ring[0],[-128.45,64.63],[-128.5,63.4],[-134.7,52.15],
        ring[4],[-132.4,58.6],...ring.slice(6)],corner.land);
    }
  }
  if(town.year===1777 || town.year===1873) {
    // The lane goes under the arch by the church (monuments/seVelhaArch.ts). Elsden's plan of the Press ground draws it there, 2.8 m wide at the corner of the church, between that
    // and the houses of the chapter; the laser of 2024 has the edges of their roofs as far from it. Today's outline stands 0.75 m nearer, and the two houses begin that much
    // further back; the room on the arch leans on the side of the first, which has no windows there (ticket 1144, dossiers/alta-years-1144).
    const old=town.year===1777, corner:P=[-131.76,49.5];
    const facing=town.houses.find(o=>o.seed===913364332), r=facing?.outline;
    if(facing && !facing.front && !facing.lidar?.parts && r && r[0][0]===-134.8 &&
       r[0][1]===44.9 && r[1][0]===-147.2 && (r.length===5||r.length===6)) {
      part(facing,[[-135.36,45.4],r[1],r[2],r[3],corner],
        facing.land && [...facing.land.slice(0,4),old ? [1.1,.85,.6,.3,.1] : [.9,.65,.4,.2,0]]);
      facing.open=[4];
      facing.beside=[...(facing.beside ?? []).filter(b=>b.edge<4),{edge:4,start:0,end:3.2,top:72.2,below:true}];
    }
    const chapter=town.houses.find(o=>o.seed===1656294171), ring=chapter?.outline;
    if(old && chapter && ring?.length===17 && ring[3][0]===-131.2 && ring[3][1]===49)
      part(chapter,[...ring.slice(0,3),corner,...ring.slice(4)],chapter.land);
    const lane=town.streets.find(s=>s.id===(old ? 'rua-da-ilha-1550' : 'rua-da-ilha'));
    const at=old ? 11 : 8, was=old ? -129.7 : -136.2;
    if(lane?.line.length===(old ? 14 : 9) && lane.line[at][0]===was) {
      if(old) lane.line.splice(11,2,[-129.1,51.1],[-130.8,48.8],[-132.6,46.4]);
      else lane.line.splice(8,0,[-129.5,52.6],[-129.7,50.5],[-130.8,48.8],[-132.6,46.4]);
      if(lane.room) lane.room=[...lane.room.filter((_,i,a)=>a[i-i%3]<ROOM_AT[old ? 0 : 1]),...ROOM_ARCH[old ? 0 : 1]];
    }
  }
}
