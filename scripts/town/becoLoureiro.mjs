// CMC 2012, pp. 2, 13 and 17, and DGT LO-175361.
// See dossiers/today/beco-do-loureiro/pass-108.md. Contemporary slice only.
export function becoLoureiroLane(way,year) {
  if(year!==2026 || way.id!=='beco-do-loureiro' || way.width!==7 ||
      JSON.stringify(way.line)!=='[[-59.1,-103.3],[-64.2,-83.7],[-65.1,-69.1]]') return way;
  // End on the Rua centreline. The surveyed entrance is wider than the
  // section between the projecting doors and the walled garden.
  return {...way,width:4.3,line:[way.line[0],[-61,-88],[-63.5,-80],[-65.1,-68.57]]};
}

const stack=(x,z,w,d,y)=>({chimney:true,plane:[0,0,y],
  ring:[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]]});
const measured=(outline,eaves,ridge,slopes,extra={})=>({
  eaves,ridge,fullDepth:true,measured:{outline,roof:{
    slopes,groups:[slopes.map((_,i)=>i)],...extra}}
});
const restored={wall:'white',band:'ochre',frame:'white',shop:'doorGreen',plinth:'limeDark',plinthHeight:.61,
  pane:'casement',rails:'iron',bare:true};

export function becoLoureiro(plots) {
  // Input rings in street order. Retain the survey centres and therefore
  // their identifiers even where the edge between 5023 and 8412 moves.
  function match(id,edge,ring) {
    const o=plots[id];
    return o && !o.front && !o.cleared && !o.seen &&
      JSON.stringify([...o.ring.slice(edge),...o.ring.slice(0,edge)])===JSON.stringify(ring);
  }
  function add(id,edge,outline,floors,front) {
    const ring=[...outline.slice(-edge),...outline.slice(0,-edge)];
    plots[id]={...plots[id],ring,edge,floors,front:{...front,from:2026}};
  }
  const upper=[[-63.2,-88.2],[-61.9,-99.6],[-66.4,-100.1],[-66,-102.4],[-71.5,-103.7],[-73.3,-87.3]];
  if(match(3114,1,upper)) add(3114,1,upper,2,{
    wall:'white',band:'stone',frame:'white',pane:'sash',shop:'timberDark',
    ground:'wwdwd',entryHeads:'----F',rows:['ww-ww'],paneGrid:{2:[3,4]},
    blindEdges:[1,2,5],
    profile:measured(upper,95.81,98.71,[[-.5185,-.0591,95.812],[.5463,.0616,101.717]],{
      caps:[stack(-72.08,-94.04,.26,.33,97.49),
        {ring:[[-67.65,-99.66],[-66.7,-99.56],[-66.38,-102.18],[-67.37,-102.28]],plane:[0,0,100.02]}],
      panels:[{kind:'skylight',corner:[-69.45,-97.15],across:[.9,.1],up:[.12,-1.02]}]
    })
  });
  const seam=[-69.8,-81.2];
  const middle=[[-65.1,-80.9],[-63.2,-88.2],[-73.3,-87.3],[-73.3,-85],[-72.4,-85],[-71.9,-81.4]];
  if(match(5860,5,middle)) {
    // Glazing stands ahead of the recessed balcony stack on the rear.
    const stepped=[...middle.slice(0,3),[-73.3,-85.3],[-73,-83.3],[-72.3,-83.4],middle[5],seam];
    add(5860,5,stepped,3,{
      ...restored,ground:'ww',rows:['ww','ww'],entryWidths:{1:1,2:1},upperHalf:.49,
      lantern:.96,lanternLevel:2,blindEdges:[1,4,6,7],
      facingPanels:[.22,.55].map(u=>({levels:[1],span:[u-.054,u+.054],height:[.035,.13],finish:'dark',depth:.018,louvres:2})),
      sides:{
        2:{floors:4,ground:'w',rows:['w','w','w'],frame:'white',band:'white',wall:'white'},
        3:{floors:4,ground:'w',rows:['r','r','r'],frame:'white',band:'white',wall:'white',
          paneGrid:{1:[3,2],2:[3,2],3:[3,2],4:[3,2]}},
        5:{floors:4,ground:'-',rows:['s','s','s'],frame:'white',band:'white',wall:'yellow'}
      },
      profile:measured(stepped,98.1,100.03,[[-.4556,-.1037,98.141],[.3299,.0635,101.251]],{
        caps:[stack(-70.45,-86.74,.23,.27,99.63),stack(-71.79,-83.05,.17,.19,99.16)]
      })
    });
  }
  const entry=[[-65.5,-78.2],[-65.1,-80.9],[-69.6,-81.4],[-69.6,-78.2]];
  const corner=[[-65.5,-70],[-66.4,-78.2],[-73.3,-78.7],[-74.6,-69.5],[-67.8,-69.1]];
  if(match(8412,1,entry) && match(5023,3,corner)) {
    const lip=[-65.8,-77.5],back=[-70,-77.8];
    const wing=[lip,entry[1],seam,back];
    add(8412,1,wing,3,{
      ...restored,ground:'dd',rows:['w','w'],entryWidths:{1:.84,2:.84},upperHalf:.48,
      shopfronts:{1:{latticeLight:true},2:{latticeLight:true}},
      entryHeights:{1:2.17,2:2.17},pavementDoors:true,blindEdges:[1,3],
      sides:{2:{floors:4,ground:'h',rows:['w','w','w'],band:'white',frame:'white',wall:'white'}},
      profile:measured(wing,98.12,99.3,[[-.3875,-.0223,98.37],[.3351,-.084,99.84]])
    });
    const lower=[corner[0],lip,back,corner[2],corner[3],corner[4]];
    add(5023,3,lower,2,{
      ground:'wdw',groundWeights:[1,.8,1],entryHeads:'-F-',rows:['ww'],windowHalf:.51,upperHalf:.57,
      wall:'limeOld',shop:'doorRed',band:'stoneDark',frame:'white',pane:'casement',
      plinth:'limeDark',plinthHeight:.56,lantern:.18,lanternLevel:2,blindEdges:[1,2,3],
      sides:{
        4:{ground:'dw',rows:['jw','ww'],floors:3,followPavement:true},
        5:{ground:'w',rows:['i','s'],floors:3}
      },
      profile:measured(lower,93.86,95.68,[[-.3443,-.0183,93.802],[.3697,.0355,97.568],[-.1324,-.1903,94.157]])
    });
  }
  const yard=[[-75.6,-86.9],[-78.8,-86.4],[-78.8,-80],[-75.6,-80]];
  if(match(7884,3,yard)) add(7884,3,yard,1,{
    ground:'d',blindEdges:[2],profile:measured(yard,90.45,91.55,[[-.2977,-.0205,90.586]])
  });
}
