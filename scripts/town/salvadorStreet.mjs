// Rua de São Salvador, December 2026 first inspection. Sources, reference
// views and limits of each address in dossiers/today/rua-de-sao-salvador/pass-70.md.
const light=(x,z,u,v,w,d)=>({kind:'skylight',corner:[x,z],across:[u,v],up:[w,d]});
const stack=(x,z,y,w=.23,d=.23)=>({chimney:true,plane:[0,0,y],
  ring:[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]]});
const roof=(outline,eaves,ridge,slopes,extra={})=>({
  eaves,ridge,fullDepth:true,measured:{outline,roof:{
    slopes,groups:[slopes.map((_,i)=>i)],...extra}}
});
const rotate=(a,k)=>a.slice(k).concat(a.slice(0,k));
const lime={wall:'white',frame:'white',band:'stone',shop:'timberDark',rails:'iron',pane:'casement'};

export function salvadorStreet(plots) {
  function survey(id,edge,original,floors,front,ring=original,use=undefined) {
    const o=plots[id];
    if(!o || o.front || o.cleared || o.seen ||
       JSON.stringify(rotate(o.ring,edge))!==JSON.stringify(original)) return;
    plots[id]={...o,...(use ? {use} : {}),ring:rotate(ring,-edge),edge,floors,front:{...lime,...front,from:2026}};
  }

  // Rua do Loureiro 21. Match the return of 23 without advancing the wall
  // over the open apron on the street. CMC repair file, sheets 2 and 13.
  const west=[[-79.7,-72.3],[-74.3,-71.8],[-73.3,-78.7],[-73.2,-79.14],[-78.9,-79.28]];
  survey(6500,2,[west[0],[-74.2,-71.8],[-72.8,-79.6],[-78.8,-80]],2,{
    ground:'wd',rows:['ww'],entryHeads:'-F',glazedDoors:[2],pane:'sash',paneGrid:{2:[3,4]},
    shop:'doorRed',plinth:'limeDark',plinthHeight:.68,band:'stoneOld',pavementDoors:true,
    blindEdges:[1,2],sides:{3:{floors:1,ground:'wdwh',rows:[],shop:'doorRed'},4:{ground:'v',rows:['w']}},
    profile:roof(west,90.88,92.8,[[-.0756,.5046,94.588],[.0582,-.4947,91.047]])
  },west);

  // The inventory explicitly cross-references Loureiro 22–26 and São
  // Salvador 1–3. The lower return has an additional storey.
  const bend=[[-71.9,-66.8],[-80.6,-67.3],[-80.1,-59.5],[-75.6,-54],[-70.1,-49.9]];
  survey(3666,0,bend,3,{
    ground:'ddd',rows:['ww','ww'],entryHeads:'FFF',pavementDoors:true,shop:'doorRed',
    lantern:.92,lanternLevel:2,transomRows:[2,3],wall:'limeOld',blindEdges:[4],
    sides:{1:{ground:'dwd',rows:['ihi','wsw','www'],floors:4,transomRows:[2,3,4],followPavement:true},
      2:{ground:'ww',rows:['ww','ww','ww'],floors:4},3:{ground:'d-',rows:['ww','ww','ww'],floors:4}},
    profile:roof(bend,95.18,97.43,[[-.479,.0665,95.233],[.3579,-.2265,100.105],
      [-.0216,.4527,95.211],[.4467,-.047,99.58]],
      {caps:[stack(-78.77,-60.72,97.25,.25,.23),stack(-78.36,-58.63,96.9,.27,.25)]})
  });
  const garden=[[-70.1,-49.9],[-60.5,-50.8],[-61.4,-54.9],[-53.7,-56.8],[-54.6,-58.6],[-59.1,-63.2],[-71,-61.8]];
  survey(2806,0,garden,4,{
    ground:'ww',rows:['ww','ww','ss'],wall:'limeOld',blindEdges:[3,4,5,6],
    shapedEnd:{edge:0,row:'n',straight:true,trim:'stoneOld'},
    profile:roof(garden,94.58,97.23,[[.066,.3161,99.21],[-.4245,.0786,98.73],[-.1438,-.5621,93.76],[.4662,-.074,95.48]],
      {groups:[[0,2,3],[1,3]]})
  });
  const narrow=[[-81,-60.4],[-81.9,-65.9],[-93.3,-65.9],[-91.5,-58.6]];
  survey(5109,2,narrow,2,{
    ground:'-d',rows:['wi'],entryWidths:{2:1.55},band:'ochre',pane:'sash',lantern:.62,
    blindEdges:[1,2],shapedEnd:{edge:0,row:'nn',straight:true},
    profile:roof(narrow,89.67,91.07,[[.0158,.3277,91.67],[-.032,-.3449,90.26]],
      {caps:[stack(-85.9,-61.86,91.21,.17,.19)],panels:[light(-92.5,-62,.95,-.08,.04,-.96)]})
  });
  const gable=[[-81.9,-41.3],[-75.6,-48.1],[-79.7,-55.9],[-89.2,-49.5],[-86.5,-46.3],[-87.9,-44.9]];
  survey(3817,3,gable,2,{
    ground:'dww',rows:['www'],wall:'white',wallSection:[.9,1,'limeTan'],pane:'sash',
    sides:{1:{ground:'wdw',rows:[],floors:1,entryHeads:'-F-',entryHeights:{2:2.79},shop:'timberDark'}},
    shapedEnd:{edge:1,row:'j',straight:true,trim:'stone'},
    profile:roof(gable,87.38,90.35,[[-.3606,-.3767,87.42],[.3232,.4242,93.22]],
      {caps:[stack(-80.24,-54.33,89.35,.2,.24)]})
  });

  // One level from São Salvador 6 and two upper lights on the lower lane.
  // Break the first wall exactly where the adjoining house ends.
  const old=[[-54.6,-34],[-63.7,-44.5],[-72.4,-49],[-77.8,-42.6],[-75.6,-40.8],
    [-75.1,-35.3],[-65.1,-38.1],[-57.8,-29.9],[-55.5,-32.1],[-55.9,-33.1]];
  const returnWall=[[-60.1,-39.4],...old.slice(1),old[0]];
  survey(2290,4,old,1,{
    ground:'wdw',rows:[],entryWidths:{2:1.15},entryHeights:{2:2.37},shop:'white',band:'timberDark',
    groundWeights:[.73,.91,1.66],wall:'white',blindEdges:[4,8,9,10],
    sides:{1:{ground:'-h--',rows:[],floors:1},2:{ground:'wi',rows:['jj'],floors:2,band:'stone',transomRows:[2]},
      5:{ground:'ww',rows:['ww'],floors:2},6:{ground:'ww',rows:['ww'],floors:2}},
    profile:roof(returnWall,88.36,92.12,[[-.3468,.2595,88.501],[.5131,-.0568,96.76],
      [-.3436,.648,90.179],[.393,.3125,96.52],[.2921,-.2209,90.618]],
      {groups:[[0,1,2,3],[0,4]],caps:[stack(-74,-45.42,90.91,.32,.27),stack(-75.48,-41.68,90.26,.19,.22)],
       panels:[light(-66.5,-41.3,.77,.09,.11,-.8),light(-73.2,-39.1,.95,-.18,.21,1.02),light(-73.45,-43.1,.73,-.08,.09,.72)]})
  },returnWall);

  // Even side 8–20. The oculi frame opposite sides of the common
  // boundary between 10 and 12 (August 2025, photographs 4 and 6).
  const eight=[[-54.6,-42.2],[-60.1,-39.4],[-54.6,-34],[-54.1,-32.1],[-50.9,-33.5]];
  const seam=[-52.1,-33.4], small=[...eight.slice(0,4),seam];
  survey(6763,0,eight,2,{
    ground:'dG',groundWeights:[.73,1.27],entryWidths:{1:.96,2:2.4},entryHeights:{1:2.19,2:2.06},
    rows:['ww'],rowRise:[.23],transomRows:[2],paneGrid:{2:[2,3]},blindEdges:[1,4],
    profile:roof(small,90.88,93.31,[[.171,.3698,90.947],[-.34,-.67,96.8],[0,0,90.38]],
      {groups:[[0,1],[2]],caps:[stack(-53.52,-34.2,91.35,.17,.19)],
       panels:[light(-56.18,-38.82,.48,-.21,.36,.83),light(-54.53,-38.45,.53,-.23,.38,.84)]})
  },small);
  const ten=[[-46.8,-45.4],[-54.6,-42.2],[-50.9,-33.1],[-46.4,-33.1]];
  const wide=[ten[0],ten[1],seam,ten[3]];
  survey(5187,2,ten,3,{
    ground:'v-vd',groundWeights:[1,1,1,.95],entryWidths:{4:.88},pavementDoors:true,
    raisedBase:.15,entryHeights:{4:2.2},
    rows:['www-','www-'],rowRise:[.22,.22],transomRows:[2,3],upperHalf:.49,paneGrid:{2:[2,2],3:[2,2]},
    roundLights:[[2,.87,0,.49],[3,.87,0,.51]],plinth:'limeGrey',plinthHeight:1.12,
    blindEdges:[1,3],profile:roof(wide,93.92,96.26,[[.1275,.3853,93.805],[-.0965,-.3814,98.699]],{
      panels:[light(-51.05,-40.54,.66,-.19,.17,.61),light(-50.97,-35.28,.68,-.08,-.09,-.87),
        light(-49.37,-36.16,.83,-.1,-.12,-.95)]
    })
  },wide);
  const twelve=[[-39.5,-43.5],[-46.8,-45.4],[-46.4,-33.1],[-40.4,-32.6]];
  const rearL=[-46.46667,-35.15], rearR=[-40.19606,-35.07];
  survey(4858,2,twelve,3,{
    ground:'ddwd',entryWidths:{1:.96,2:1,3:1.07,4:1},entryHeights:{1:2.4,2:2.63,4:2.7},
    shopfronts:{1:{latticeLight:true},4:{latticeLight:true}},entryHeads:'-F--',
    rows:['-ww-','-tt-'],upperHalf:.59,transomRows:[2],roundLights:[[2,.105,0,.47],[3,.121,0,.53]],
    lantern:.96,lanternLevel:2,plinth:'limeGrey',plinthHeight:.57,wall:'limeOld',
    blindEdges:[1,3],profile:{fullDepth:true,eaves:94.82,ridge:98.5,parts:[
      {ring:[twelve[0],twelve[1],rearL,rearR],edges:[0,1,-1,3],eaves:94.82,ridge:98.5,
       planes:[[-.0783,.6082,94.992],[.0142,-.4075,100.672]]},
      {ring:[rearL,twelve[2],twelve[3],rearR],edges:[1,2,3,-1],eaves:95.35,ridge:96.32,
       planes:[[.0236,-.2838,96.134]]}
    ]}
  });
  const eighteen=[[-32.7,-42.2],[-39.5,-43.5],[-40,-35.8],[-33.1,-34.9]];
  survey(6060,2,eighteen,3,{
    ground:'dii',entryWidths:{1:1,2:1.13,3:1.13},rows:['wjw','www'],upperHalf:.59,
    frame:'white',band:'stone',railFinish:'iron',blindEdges:[1,3],
    bayDetails:{1:{2:{apron:'stoneOld'},3:{apron:'stoneOld'}}},
    storeyWeights:[3.43,3.8,3.1],profile:roof(eighteen,98.43,100.26,[[-.0341,.2435,98.443]],
      {caps:[stack(-39.06,-39.06,100.88,.27,.39),stack(-38.3,-40.96,99.54,.15,.16)]})
  });
  const twenty=[[-24.5,-41.3],[-32.7,-42.2],[-33.6,-34],[-22.7,-32.6],[-23.1,-40.3]];
  survey(4514,3,twenty,2,{
    ground:'-vvd',entryWidths:{4:.97},entryHeights:{4:2.12},entryHeads:'---F',
    groundWeights:[1.6,.68,.68,1.15],rows:['www'],wall:'limeFaint',band:'stoneOld',upperHalf:.43,
    blindEdges:[1,3,4],profile:roof(twenty,93.12,95.05,[[-.0427,.3898,92.97],[.0486,-.4106,96.774]])
  });

  // Two unequal houses on one cadastral parcel. Return to the high
  // front through the short piece of wall at the head of the steps.
  const pair=[[-28.6,-47.2],[-21.3,-43.5],[-19.9,-47.6],[-19,-57.2],[-26.8,-57.2]];
  const [a,,e,f,g]=pair,b=[-25.3,-45.5],c=[-25,-46.2],end=[-24.1,-57.2];
  const both=[a,b,c,[-21.1,-44.3],e,f,g];
  const step=[-24.8,-48.55];
  survey(4115,0,pair,4,{
    ground:'d',rows:['n','w','w'],entryWidths:{1:1.02},upperHalf:.49,
    bayDetails:{3:{1:{apron:'stoneOld'}},4:{1:{apron:'stoneOld'}}},
    wall:'limeOld',lantern:.09,lanternLevel:2,blindEdges:[1,3,4,5],
    profile:{fullDepth:true,eaves:98.48,ridge:99.55,parts:[
      {ring:[a,b,c,end,g],edges:[0,1,-1,5,6],eaves:98.48,ridge:99.55,
       planes:[[.3401,.0758,98.554],[-.3274,-.0925,99.408],[-.0104,.3636,102.10]]},
      {ring:[c,both[3],e,step],edges:[2,3,-1,-1],eaves:95.17,ridge:96.18,
       planes:[[.0962,-.0681,95.536]]},
      {ring:[step,e,f,end],edges:[-1,4,5,-1],eaves:97.4,ridge:99.66,
       planes:[[.099,-.4675,96.6714],[.0465,-.1897,97.5041],[-.0104,.3636,101.5695]],
       groups:[[0,2],[1,2]]}
    ]}
  },both);
  const green=[[-15.4,-41.3],[-10.8,-40.3],[-9.9,-46.3],[-14.4,-47.2]];
  survey(7512,1,green,3,{
    ground:'dw',entryWidths:{1:.93,2:.72},shop:'doorGreen',shopGrilles:{2:'grid'},entryHeads:'F-',
    rows:['w','w'],pane:'sash',paneGrid:{2:[3,4],3:[3,4]},wall:'limeFaint',
    plinth:'limeGrey',plinthHeight:.61,lantern:.14,blindEdges:[2],upperTop:1.75,
    profile:roof(green,96.01,97.72,[[-.3877,-.1146,97.341]],{caps:[stack(-11.86,-40.96,97.11,.22,.21)]})
  });
  const gallery=[[-5.8,-39.4],[-2.1,-39],[-1.7,-42.6],[-5.8,-43.5]];
  survey(8269,2,gallery,3,{
    ground:'-',rows:['ww','ll'],blindEdges:[1,2,3],wall:'limeOld',upperHalf:.5,
    balconyDetail:{2:{pattern:'scroll'}},balconyLights:[3],
    profile:roof(gallery,97.9,98.82,[[.0405,-.1872,97.896]])
  });
  const stepped=[[-2.1,-39],[4.7,-37.6],[5.6,-44.9],[-5.3,-45.8],[-5.8,-43.5],[-1.7,-42.6]];
  survey(5674,0,stepped,3,{
    ground:'w-w',rows:['ww','ww'],pane:'sash',frame:'white',wall:'limeOld',lantern:.2,lanternLevel:2,
    paneGrid:{1:[3,4],2:[3,4],3:[3,4]},blindEdges:[1,2,3,5],
    storeyWeights:[3.8,4,3],sides:{4:{ground:'-',rows:['-','ww'],pane:'sash'}},
    profile:roof(stepped,101.26,104.25,[[.0241,-.1473,101.304]],{
      caps:[{ring:[[-5.8,-43.5],[-1.7,-42.6],[5.16,-41.51],[5.6,-44.9],[-5.3,-45.8]],
        plane:[.0312,-.2131,102.936],tiled:true}]
    })
  });

  // Three adjoining south ranges of São Salvador: the vestry towards the
  // square, the chapel of the Barros, the second vestry (plan gaps1-520).
  // The nave is a separate monument, not another volume on this plot.
  const vestry=[[22,-36.7],[43.5,-40.3],[41.6,-47.6],[38.9,-46.7],[39.4,-44],[21.1,-40.3]];
  const [sw,se,ne,j,k,nw]=vestry,p=[27.1,-37.6],q=[35.6,-39],r=[34.8,-43.1],s=[26.5,-41.4];
  const ranges=[sw,p,q,se,ne,j,k,r,s,nw];
  survey(4134,3,vestry,1,{
    ground:'d',rows:[],entryWidths:{1:1.03},sides:{9:{ground:'d',rows:['w']}},
    profile:{fullDepth:true,eaves:96.6,ridge:101.54,parts:[
      {ring:[sw,p,s,nw],edges:[0,-1,8,9],eaves:96.6,ridge:97.84,planes:[[-.0492,-.3378,96.651]]},
      {ring:[p,q,r,s],edges:[1,-1,7,-1],eaves:100.08,ridge:101.82,planes:[[-.0516,-.4099,100.258]]},
      {ring:[q,se,ne,j,k,r],edges:[2,3,4,5,6,-1],eaves:98.74,ridge:102.22,planes:[[-.0901,-.4448,98.816]]}
    ]}
  },ranges,'church');
  // The deep chancel and the chapel of São Marcos (plans gaps1-134 and -520).
  // The end wall is blind. Its two side windows are behind the neighbours.
  const east=[[50.3,-49.9],[48,-57.2],[41.2,-55.4],[40.3,-58.6],[36.6,-57.7],[38.9,-46.7]];
  const join=[37.08091,-55.4];
  survey(4020,0,east,1,{
    ground:'-',rows:[],blindEdges:[0,1,2,3,4,5],
    profile:{fullDepth:true,eaves:102.12,ridge:103.53,parts:[
      {ring:[east[0],east[1],east[2],join,east[5]],edges:[0,1,-1,4,5],eaves:102.12,ridge:103.53,
       planes:[[.0769,.3389,104.661],[-.1075,-.3315,102.049]]},
      {ring:[east[2],east[3],east[4],join],edges:[2,3,4,-1],eaves:99.92,ridge:100.87,
       planes:[[.0307,.2451,100.8686]]}
    ]}
  },east,'church');
  const link=[[38.9,-58.1],[38,-64.5],[33.4,-62.7],[35.3,-57.2]];
  const low=[link[0],[38.5,-61.3],link[1],link[2],[35.2,-57.6],[36.6,-57.7]];
  survey(7605,3,link,1,{
    ground:'-',rows:[],blindEdges:[1,2,3,4,5],
    profile:roof(low,98.12,100.35,[[-.2414,.0815,98.40]],
      {caps:[{ring:[[34.45,-59.76],[35.96,-59.94],[35.24,-62.65],[33.7,-62.35]],
        plane:[-.063,.041,100.16],tiled:true}]})
  },low);
}

