import type { House, P, Town } from './city.ts';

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
    // The small Casa da Cera projects west of the cathedral until 1893.
    // The projected corner of the opposite house meets the wax house.
    // End the front on its existing alignment and turn along the lane.
    const facing=town.houses.find(o=>o.seed===913364332);
    const r=facing?.outline;
    if(facing && !facing.front && !facing.lidar?.parts && r && r[0][0]===-134.8 &&
       r[0][1]===44.9 && r[1][0]===-147.2 && (r.length===5||r.length===6)) {
      part(facing,[[-136.65,46.54],r[1],r[2],r[3],[-136.45,54.1],[-136.1,50.7]],
        facing.land && [...facing.land.slice(0,4),1.6,.9]);
    }
    const street=town.streets.find(s=>s.id==='rua-da-ilha');
    if(street && street.line.length===9 && street.line[7][0]===-125.6){
      street.line.splice(8,0,[-134.7,48.9]);
      if(street.room)street.room=[...street.room.filter((_,i,a)=>a[i-i%3]<143),
        143,-1.4,1.6,156,-1.1,1.35,162,-1.1,1.35,169,-2.25,2.25];
    }
  }
}
