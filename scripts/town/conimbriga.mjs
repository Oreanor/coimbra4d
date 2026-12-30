// DGT and CMC. See dossiers/today/avenida-de-conimbriga.
// Keep the university stadium and the building inside its current footprint separate.
function roof(plots,id,ring,eaves,shape) {
  const o=plots[id];
  if (!o || o.front || o.sure || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(ring)) return;
  const part={ring,edges:ring.map((_,i)=>i),eaves,ridge:eaves,planes:[[0,0,eaves]],finish:'gravel',...shape};
  plots[id]={...o,edge:0,floors:1,front:{from:2026,roof:part.finish ? 'flat' : 'gable',
    profile:{eaves,ridge:part.ridge,fullDepth:true,parts:[part]}}};
}

function lantern(x,z,across,up,count=1) {
  return {kind:'skylight',corner:[x,z],across,up,count};
}
function stack(x,z,w,d,top) {
  const u=w*.87,v=-w*.5,a=d*.5,b=d*.87;
  return {bottom:25.28,top,ring:[[x,z],[x+u,z+v],[x+u+a,z+v+b],[x+a,z+b]]};
}

export function conimbrigaRoofs(plots) {
  roof(plots,1565,[[-832.1,266.6],[-805.7,252],[-809.8,245.1],[-836.3,259.7]],23.38,{
    ridge:24.48,finish:undefined,planes:[[-.126,-.226,23.57],[.134,.234,25.42]]
  });
  roof(plots,1125,[[-589.5,371.9],[-612.3,392.4],[-605.9,399.7],[-583.1,379.2]],23.47,{finish:'white'});
  roof(plots,575,[[-679.4,284.4],[-682.6,262],[-689.4,262.9],[-688,262],[-699,242.9],
    [-707.6,247.9],[-696.2,267],[-692.1,264.8],[-689.4,285.7]],25.34,{
    panels:[
      lantern(-703.9,246.9,[1.45,-.81],[.48,.9],2),
      lantern(-700.1,253.4,[1.25,-.68],[.48,.85],2),
      lantern(-698.5,252.5,[1.28,-.7],[.48,.86],2),
      lantern(-696.6,255.5,[1.15,-.65],[.46,.86]),
      lantern(-689.4,271.2,[1.45,-.2],[.14,1.05],2),
      lantern(-689.15,273.65,[1.44,-.2],[.24,1.82],2)
    ],
    masonry:[stack(-695.75,257.35,.8,.75,26.24),stack(-697.3,261.7,1.52,1.45,27.88)]
  });
  // Four hips are visible in both surveys. No laser coverage on this small roof.
  roof(plots,8379,[[-616,423.5],[-611.9,424.4],[-611.4,421.2],[-615.5,420.3]],23.4,{
    ridge:24.06,planes:[[.086,-.391,23.4],[.395,.062,23.4],[-.086,.391,24.69],[-.395,-.062,25.075]]
  });
}
