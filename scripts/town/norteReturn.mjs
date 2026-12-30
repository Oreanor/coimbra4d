// CMC 2008 Travessa da Rua do Norte 2 and Borges Carneiro 54–68.
// The low gate at 60 is the link between the two inventory photographs.
export function norteReturn(plots) {
  const measured=(ring,eaves,ridge,slopes,extra={})=>({
    fullDepth:true,eaves,ridge,measured:{outline:ring,
      roof:{slopes,groups:[slopes.map((_,i)=>i)],...extra}}
  });
  function apply(no,edge,original,ring,floors,front) {
    const o=plots[no];
    if(!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(original))return;
    plots[no]={...o,edge,floors,ring:edge ? [...ring.slice(-edge),...ring.slice(0,-edge)] : ring,
      front:{from:2026,wall:'white',band:'stoneOld',frame:'white',rails:'iron',pane:'casement',...front}};
  }
  const main=[[-15.4,62.3],[-4.9,56.8],[-8.1,48.1],[-20.4,52.7]];
  const panels=[0,1,2].map(i=>({kind:'skylight',corner:[-14.47+i*.466,55.55-i*.193],
    across:[.41,-.17],up:[-.49,-1.15]}));
  apply(3443,0,main,main,3,{
    ground:'dww-',rows:['wwww','wjjw'],transomRows:[2,3],paneGrid:{2:[2,2],3:[2,2]},
    upperHalf:.61,upperTop:2.72,entryHeads:'F---',entryWidths:{1:1.26},entryHeights:{1:2.86},
    roofBalustrade:true,lantern:.105,lanternLevel:2,shop:'timberDark',
    sides:{
      1:{floors:5,ground:'dddd',entryHeads:'FFFF',glazedDoors:[1,2,3,4],followPavement:true,
        rows:['nnnn','wjjw','wwww','wwww'],frame:'white',shop:'white',transomRows:[3,4,5],
        upperHalf:.61,paneGrid:{2:[4,2],3:[2,2],4:[2,2],5:[2,2]}},
      2:{ground:'-',rows:['ww--','wwww']},
      3:{ground:'-',rows:['ww','ww']}
    },
    profile:measured(main,97.18,100.05,[[-.2682,-.5637,97.06],[.2001,.5069,102.64],[-.492,.1431,102.81]],{
      panels,caps:[{ring:[[-14.629,51.939],[-14.465,52.353],[-13.814,52.096],[-13.978,51.682]],
        plane:[0,0,99.4117],chimney:true}]})
  });
  const yard=[[-15.8,50.9],[-20.8,38.5],[-25.8,40.4],[-20.4,52.7]];
  apply(5228,0,yard,yard,4,{
    wall:'limeOld',ground:'-',rows:['-','ww--','ww--'],pane:'sash',
    blindEdges:[3],sides:{1:{ground:'-',rows:['-','-','ww']},2:{ground:'-',rows:['-','-','wwww']}},
    profile:measured(yard,92.96,94.82,[[-.5717,.2366,92.8588],[.6629,-.2773,97.2085],
      [.2271,.5786,101.3672],[-.22,-.54,90.82],[0,-.015,93.01]],{groups:[[0,1,2,3],[4]]})
  });
  const gate=[[-8.1,48.1],[-9.4,43.1],[-17.6,46.3],[-15.8,50.9]];
  apply(6607,2,[gate[2],gate[3],gate[0],gate[1]],gate,2,{
    ground:'d',rows:['n'],entryWidths:{1:2.46},entryHeights:{1:3.26},entryHeads:'a',
    shop:'doorRed',paneGrid:{2:[4,2]},storeyWeights:[3.48,1.94],blindEdges:[1,2,3],
    profile:measured(gate,86.25,86.36,[[-.0097,-.0107,86.26]])
  });
  const house=[gate[1],[-10.8,38.5],[-19.86,40.82],gate[2]];
  const stack=(x,z,y)=>({chimney:true,plane:[0,0,y],
    ring:[[x-.16,z+.18],[x+.16,z+.18],[x+.16,z-.18],[x-.16,z-.18]]});
  apply(6361,2,[[-19.5,40.8],gate[2],gate[1],house[1]],house,4,{
    ground:'dddw',entryWidths:{1:.84,2:.88,3:.88,4:.83},glazedDoors:[1,2,3],
    shop:'timberDark',rows:['www','ww-','ww-'],pane:'sash',wall:'limeOld',upperHalf:.49,
    paneGrid:{2:[3,4],3:[2,3],4:[2,3]},roundLights:[[4,.84,0,.54]],
    blindEdges:[1,2],sides:{3:{ground:'-',rows:['-','-','-w-']}},
    profile:measured(house,89.94,91.34,[[-.2289,.0862,89.885],[-.0808,-.2365,90.55],
      [.14,.2607,92.17],[.2223,-.0715,92.10]],{
      caps:[stack(-15.87,40.71,91.81),stack(-16.29,42.15,91.65)]})
  });
}
