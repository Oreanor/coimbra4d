// Rua Velha, 2026. See dossiers/today/rua-velha for source limits.
export function velhaRoofs(plots) {
  function put(id,edge,ring,eaves,ridge,slopes,floors,details={},parts) {
    const o=plots[id];
    if (!o || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(ring)) return;
    if ([6198,7484].includes(id) ? o.front?.from!==2026 || o.front.profile?.ridge!==(id===6198?36.4:31.3) : o.front || o.seen) return;
    const outline=ring.slice(edge).concat(ring.slice(0,edge));
    const profile={eaves,ridge,fullDepth:true};
    if (parts) profile.parts=parts;
    else {
      const roof={slopes,groups:[slopes.map((_,k)=>k)]};
      if (id===4717) roof.finish='gravel';
      profile.measured={outline,roof};
    }
    const use=o.use??(id===1248?'palace':id===6913?'shop':'house');
    plots[id]={...o,use,edge,floors,front:{from:2026,...o.front,...details,profile}};
  }
  put(4717,0,[[-303.6,-103.7],[-304.5,-112.9],[-313.2,-111.5],[-312.2,-102.4]],27.71,27.8,
    [[.0062,.0053,27.7824]],2,{roof:'flat',wall:'limeOld',blindSides:true,ground:'-'});
  put(7484,2,[[-347.4,-94.2],[-346.5,-91],[-339.6,-94.2],[-341.4,-98.3]],29.82,31.54,
    [[-.2033,.0736,29.8194]],4);
  put(6198,1,[[-329.1,-85.5],[-329.6,-91.9],[-337.3,-91.9],[-336.9,-85.5]],34.41,36.44,
    [[-.4509,-.0014,34.4493],[.5092,-.0516,38.6775]],5);
  put(6913,1,[[-330.9,-100.1],[-335.1,-95.5],[-325.9,-92.8],[-327.8,-100.1]],34.31,36.53,
    [[.0545,-.3121,34.6221]],5);
  put(6260,0,[[-310,-87.8],[-317.7,-89.1],[-315.9,-80.9],[-309.5,-82.3]],29.65,30.68,
    [[.0263,.2037,29.9296],[.0312,-.2166,31.3838]],3);
  {
    const ring=[[-325.9,-92.8],[-311.3,-92.8],[-313.2,-109.2],[-319.5,-108.3],[-320,-112.4],[-328.7,-111.9],[-328.2,-109.2],[-330,-108.8]];
    const [a,b,c,d,e,f,g,h]=ring;
    put(1248,0,ring,30.8,33.48,null,3,{},[
      {ring:[a,b,c,d,h],edges:[0,1,2,-1,7],eaves:30.8,ridge:33.48,
        planes:[[.0429,.2818,35.052],[-.0015,-.3215,31.012]]},
      {ring:[h,d,e,f,g],edges:[-1,3,4,5,6],eaves:28.7,ridge:30.07,
        planes:[[-.1207,.0272,30.0622]]}
    ]);
  }
  {
    const ring=[[-319.5,-86.4],[-318.2,-80.5],[-315.9,-80.9],[-317.7,-89.1],[-326.8,-91],[-326.4,-85]];
    const [d,e,f,a,b,c]=ring,x=[-317.05,-86.14];
    // Two entries on Rua Velha, one on the return into Travessa.
    put(6071,3,ring,27.09,28.65,null,3,{
      bays:3,ground:'dd',rows:['www','ww-'],wall:'white',band:'stoneAncaOld',low:'white',plinth:'limeSand',plinthHeight:.54,
      frame:'white',pane:'plain',roof:'eaves',glazedDoors:[1,2],entryColours:{1:'white',2:'white'},
      sides:{1:{ground:'dw',glazedDoors:[1],entryColours:{1:'white'},rows:['-w','w-']}}
    },[
      {ring:[a,b,c,d,x],edges:[0,1,2,-1,5],eaves:27.09,ridge:28.3,
        planes:[[-.0339,.2176,27.0913]]},
      {ring:[x,d,e,f],edges:[-1,3,4,5],eaves:27.71,ridge:28.65,
        planes:[[-.04,.22,27.91],[.04,-.23,29.33]]}
    ]);
  }
}
