import type { House, P, RoofPanel } from './city.ts';

const lots = new Set([1402226521,1441134015,2061413771,403450231,222591794]);

// Rua do Poço, dossier 102. Coordinates in metres along the first wall
// and inwards from it, in the surveyed 2026 plot.
export function pocoPlot(h:House):House {
  if (!lots.has(h.seed) || !h.outline || h.streetWalls) return h;
  const [a,b]=h.outline,x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);
  const local=(u:number,v:number):P=>[a[0]+(x*u+z*v)/l,a[1]+(z*u-x*v)/l];
  const box=(u:number,v:number,w:number,r:number)=>[
    local(u,v),local(u+w,v),local(u+w,v+r),local(u,v+r)
  ];
  const profile=h.front?.profile;
  if (h.seed===1402226521 && !h.front && h.lidar?.compound?.caps?.length===12 &&
      h.lidar.compound.caps.every(c=>c.dormer) && a[0]===-424.4 && b[1]===44.9) {
    // The tall stack has two high returns near 32.48. The much lower
    // pair is visible in both CMC orthophotos but its height is uncertain.
    return {...h,adjoining:[...(h.adjoining??[]),{edge:2,start:0,end:2.91,top:28.5}],
      lidar:{...h.lidar,compound:{...h.lidar.compound,caps:[...h.lidar.compound.caps,
        {ring:box(4.21,3.38,.83,.98),plane:[0,0,32.48],chimney:true},
        {ring:box(17.62,1.81,.59,.63),plane:[0,0,28.24],chimney:true,inferred:true},
        {ring:box(20.64,8.58,.44,.55),plane:[0,0,29.24],chimney:true,inferred:true}
      ]}}};
  }
  if (!profile || h.lidar) return h;
  if (h.seed===1441134015 && profile.parts?.length===1 && profile.eaves===19.36) {
    const court=profile.parts[0];
    if (court.masonry?.length!==8 || a[0]!==-411.7 || b[1]!==24.9) return h;
    // Keep the open yard behind the street wall. The two short returns
    // meet the inner longitudinal partition, not a continuous roof.
    const masonry=[...court.masonry,
      {ring:box(-1.26,6.91,3.23,.27),bottom:19.33,top:22.33},
      {ring:box(-.94,9.34,2.91,.24),bottom:19.33,top:22.53},
      {ring:box(1.7,7.18,.27,2.16),bottom:19.33,top:22.61}
    ];
    return {...h,front:{...h.front,profile:{...profile,parts:[{...court,masonry}]}}};
  }
  const m=profile.measured;
  if (!m || m.roof.panels || m.roof.finish) return h;
  // A continuous dark roof on a broad raised room, not a flue opening.
  if (h.seed===222591794 && m.roof.caps?.length===1 && m.roof.caps[0].chimney &&
      m.roof.caps[0].plane[2]===35.54 && a[0]===-446.3 && b[1]===30.3) {
    const cap=m.roof.caps[0];
    return {...h,front:{...h.front,profile:{...profile,measured:{...m,roof:{...m.roof,
      caps:[{ring:cap.ring,plane:cap.plane,finish:'slate'}]}}}}};
  }
  if (h.seed===2061413771 && m.roof.slopes.length===2 && a[0]===-430.8 && b[1]===22.1) {
    const panel=(u:number,v:number,w:number,r:number):RoofPanel=>({
      kind:'skylight',corner:local(u,v),across:[w*x/l,w*z/l],up:[r*z/l,-r*x/l]
    });
    const panels=[panel(.93,1.01,.71,.72),panel(5.23,9.85,1.04,1.22)];
    return {...h,front:{...h.front,profile:{...profile,measured:{...m,roof:{...m.roof,panels}}}}};
  }
  if (h.seed===403450231 && m.roof.slopes.length===1 && a[0]===-421.7 && b[1]===18.9)
    return {...h,front:{...h.front,profile:{...profile,measured:{...m,roof:{...m.roof,finish:'gravel'}}}}};
  return h;
}

