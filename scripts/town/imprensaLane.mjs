// Corner identification by CMC 2008, Rua Fernandes Tomás 1–9, pp. 1–2,
// and DGT roof planes over Beco da Imprensa. See beco-da-imprensa/pass-137.md.
const plotsBefore={
  3925:[[-235.2,56.3],[-233.4,47.2],[-242.5,46.8],[-242,60.9],[-237.5,61.8]],
  5663:[[-237.5,61.8],[-236.1,61.8],[-237,65.5],[-232.4,65.9],[-232,65.5],
    [-228.3,66.8],[-227.4,64.5],[-229.7,61.4],[-229.7,60.4],[-235.2,56.3]],
  7331:[[-227,62.3],[-224.2,66.4],[-220.6,62.7],[-220.1,61.4],[-220.6,60],[-222.4,57.7]],
  7725:[[-222.4,57.7],[-227.4,55.4],[-229.2,58.6],[-227,62.3]]
};
const profile=(outline,eaves,ridge,slopes,caps=[],panels=[])=>({
  eaves,ridge,fullDepth:true,measured:{outline,roof:{
    slopes,groups:[slopes.map((_,i)=>i)],caps,panels
  }}
});
const stack=(x,z,w,d,y)=>({chimney:true,plane:[0,0,y],
  ring:[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]]});
function dormer(a,b,c,d,h,rise) {
  return {ring:[b,c,d,a],plane:[0,0,h],dormer:true,tiled:true,hipRise:rise};
}

export function imprensaLane(plots) {
  function add(id,ring,floors,front) {
    const o=plots[id];
    if(!o || o.front || o.seen || o.cleared ||
      JSON.stringify(o.ring)!==JSON.stringify(plotsBefore[id]))return;
    plots[id]={...o,ring,edge:0,floors,front:{
      from:2026,wall:'white',band:'stone',frame:'white',shop:'timberDark',pane:'sash',
      rails:'iron',...front
    }};
  }

  const west=[...plotsBefore[3925].slice(2),...plotsBefore[3925].slice(0,2)];
  const window=z=>dormer([-242.04,z-1],[-241.97,z+1],[-239.27,z+.9],[-239.34,z-1.1],51.28,.39);
  add(3925,west,4,{
    wall:'limeFaint',tileRows:[1,2,3,4],ground:'dsdsd',pairedDoors:[1,3,5],pavementDoors:true,
    entryWidths:{1:1.55,2:1.58,3:1.45,4:1.57,5:1.45},entryHeights:{1:3.04,3:3.05,5:3.11},
    rows:['lll','www','wsw'],upperWeights:[1,1,1],upperTop:2.55,upperHalf:.69,
    paneGrid:{3:[4,4],4:[4,4]},balconyLights:[2,4],blindEdges:[1,2],
    balconyDetail:{2:{pattern:'uprights'}},
    bayDetails:{2:{1:{stoneCap:true},2:{stoneCap:true},3:{stoneCap:true}}},
    sides:{
      3:{ground:'-V-',rows:['www','www','www'],wall:'white',upperHalf:.55},
      4:{ground:'dd',pairedDoors:[1,2],entryWidths:{1:1.53,2:1.53},entryHeights:{1:2.55,2:2.55},
        rows:['ww','ww','ww'],tileRows:[1,2,3,4],wall:'limeFaint',followPavement:true}
    },
    profile:profile(west,48.95,51.72,[
      [-.3928,-.0638,52.5695],[.4112,.0059,49.4826],[-.0088,.3221,49.2122],[.035,-.372,54.85]
    ],[window(53.03),window(56.82),
      dormer([-237.72,47.68],[-240.01,47.58],[-240.14,50.28],[-237.85,50.38],51.31,.41),
      stack(-240.36,60.64,.27,.25,52.2)])
  });

  // Independent flat, low wing at the bend, behind the tall front. Its
  // 44.5 m deck is not the eave datum for all four upper rows.
  const row=[...plotsBefore[5663].slice(-2),...plotsBefore[5663].slice(0,-2)];
  const joint=[[-231.75,63.98],[-230.65,61.29]];
  const front=[-230.25,59.99];
  const main=[front,...row.slice(1,6),...joint],low=[...row.slice(5),row[0],front,...joint.slice().reverse()];
  const loc=(s,d)=>[-229.7-.80176*s-.59768*d,60.4-.59768*s+.80176*d];
  const coping=(a,b)=>{
    const x=b[0]-a[0],z=b[1]-a[1],f=.145/Math.hypot(x,z);
    return {ring:[a,b,[b[0]+z*f,b[1]-x*f],[a[0]+z*f,a[1]-x*f]],bottom:44.45,top:45.39};
  };
  add(5663,row,4,{
    wall:'limeCream',ground:'wdw',rows:['www','www','www'],upperHalf:.48,
    blindEdges:[1,2,3,4,5,6,7,8,9],
    profile:{eaves:50.32,ridge:53.45,fullDepth:true,parts:[
      {ring:main,edges:[0,1,2,3,4,-1,-1,-1],eaves:50.32,ridge:53.45,
        planes:[[-.2182,.3443,50.5894],[-.4085,-.1759,50.9014],[.2032,.0779,53.6788],
          [0,.67,50.03],[0,0,53.49]].map(([x,z,y])=>[x,z,y+x*(front[0]+229.7)+z*(front[1]-60.4)]),
        groups:[[0,1,2],[0,3,4]],caps:[
          dormer(loc(2.82,1.8),loc(4.87,1.8),loc(4.87,3.97),loc(2.82,3.97),52.46,.38),
          {ring:[loc(5.44,3.04),loc(5.44,4.52),loc(4.99,4.52),loc(4.99,3.04)],
            plane:[0,0,54.06],chimney:true},stack(-231.57,62.37,.19,.4,53.47)
        ]},
      {ring:low,edges:[5,6,7,8,9,0,-1,-1,-1],eaves:44.5,ridge:44.5,planes:[[0,0,44.5]],
        finish:'gravel',masonry:low.slice(0,6).map((a,i)=>coping(a,low[i+1]))}
    ]}
  });

  const east=plotsBefore[7331];
  add(7331,east,2,{
    ground:'dw',rows:['ww'],blindEdges:[4,5],
    profile:profile(east,47.54,49.19,[[-.2438,.2152,49.6589],[.2133,-.1657,48.2643]])
  });

  const north=[[-229.2,58.6],[-227,62.3],[-222.4,57.7],[-227.4,55.6],[-227.9,56.8]];
  const narrow=profile(north,49.79,51.19,[
    [-.1882,.3342,51.3823],[.4852,-.3858,50.2136],[.049,-.087,50]
  ],[],[{kind:'skylight',corner:[-226.89,57.98],across:[.51,.21],up:[.26,-.59]}]);
  narrow.measured.roof.groups=[[0,1],[1,2]];
  add(7725,north,3,{ground:'dw',rows:['ww','ww'],blindEdges:[1,2,3,4],profile:narrow});
}
