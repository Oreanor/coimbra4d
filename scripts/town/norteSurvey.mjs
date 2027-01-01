// Rua do Norte 2026. CMC 2008 entries 25–39, Ginja 2023 plate I,
// matched to CMC 2021/24 and the DGT cloud. See rua-do-norte/pass-78.md.
const stack=(x,z,w,d,y)=>({chimney:true,plane:[0,0,y],
  ring:[[x-w,z+d],[x+w,z+d],[x+w,z-d],[x-w,z-d]]});
const measured=(outline,eaves,ridge,slopes,extra={})=>({
  eaves,ridge,fullDepth:true,measured:{outline,roof:{
    slopes,groups:[slopes.map((_,i)=>i)],...extra}}
});
const paint={wall:'white',band:'stone',frame:'white',shop:'doorRed',pane:'casement',rails:'iron'};

export function norteSurvey(plots) {
  function add(id,original,outline,edge,floors,front) {
    const o=plots[id];
    if(!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(original))return;
    const ring=[...outline.slice(-edge),...outline.slice(0,-edge)];
    plots[id]={...o,ring,edge,floors,front:{...paint,...front,from:2026}};
  }

  // The door is on the free garden elevation. The opposite walls are shared
  // with the Travessa corner, the low wing and the adjoining house at 39.
  const yard=[[-39.5,56.3],[-26.8,51.3],[-23.1,59.1],[-18.6,56.8],
    [-25.8,40.4],[-35.4,43.6],[-34.1,46.8],[-41.8,49]];
  const back=[yard[7],yard[6],[-35.8,42.4],[-41.8,43]];
  const slopes=[[-.1066,-.2998,86.2852],[.1159,.3085,94.6936],[.2405,-.1581,90.1531],
    [.1142,.3093,93.6146],[.28,-.105,94.73],[.31,-.118,92.26],[-.13,.061,91.86],
    [-.35,.154,90.34],[.107,.237,93.84]];
  add(1972,[...yard.slice(5),...yard.slice(0,5)],yard,2,3,{
    wall:'limeOld',ground:'wwdww',rows:['wwwww','wwwww'],blindEdges:[2,3,5,6],
    sides:{1:{ground:'ww',rows:['ww','ww']},4:{ground:'---',rows:['www','www']},
      7:{ground:'ww',rows:['ww','ww']}},
    profile:{eaves:88.58,ridge:90.46,fullDepth:true,parts:[
      {ring:yard,edges:yard.map((_,i)=>i),eaves:88.58,ridge:90.46,
        planes:slopes.map(([a,b,c])=>[a,b,c-20.9*a-.5*b]),
        groups:[[0,1,5,7],[0,3,4,7],[2,6,7,8]],
        panels:[0,1,2,3].map(i=>({kind:'solar',corner:[-36.62+1.12*i,54.02-.378*i],
          across:[1.03,-.35],up:[-.42,-1.23]})),
        caps:[stack(-34.38,47.78,.24,.53,90.85),stack(-29.74,49.52,.23,.52,91.14),
          stack(-29.43,42.55,.29,.51,90.15)]},
      {ring:back,edges:[-1,-1,-1,-1],eaves:85.45,ridge:85.49,planes:[[0,0,85.46]],finish:'white'}
    ]}
  });

  // Two-storey return with a garage on the short west face and a rounded corner.
  const bend=[[-35,71.4],[-23.6,66.8],[-26.8,61.4],[-38.2,67.7],[-36.4,70.9],[-35.9,71.4],[-35.5,71.5]];
  add(5049,[[-26.8,61.4],[-38.2,67.7],[-35.9,71.8],[-23.6,66.8]],bend,2,2,{
    plinth:'slate',plinthHeight:.66,ground:'wwdww',entryHeads:'--F--',rows:['wwwww'],
    paneGrid:{2:[2,1]},upperHalf:.54,entryWidths:{3:1.28},followPavement:true,
    lantern:.035,lanternLevel:2,yardGate:{corner:3,end:[-38.2,65.5]},
    blindEdges:[1,4,5,6],sides:{2:{ground:'wwww',rows:['wwww']},
      3:{ground:'d',rows:['w'],entryWidths:{1:2.55},entryHeights:{1:2.65},entryHeads:'F',upperHalf:.66,plinthHeight:.65}},
    profile:measured(bend,88.65,89.97,[[.1601,.3041,90.382],[-.1525,-.3321,89.246],[.32,-.15,89.19]],{
      caps:[stack(-29.2,63.4,.48,.23,91.16)]})
  });
  const east=[[-23.6,66.8],[-15.4,62.3],[-18.6,56.8],[-26.8,61.4]];
  add(5659,[east[0],east[1],east[2],east[3]],east,0,2,{
    ground:'wwd',rows:['jjj'],entryWidths:{3:1.36},upperHalf:.48,
    blindEdges:[1,3],sides:{2:{ground:'--w',rows:['--w']}},
    profile:measured(east,90.78,91.87,[[.1959,.3621,92.989],[-.1378,-.2381,91.291]],{
      caps:[stack(-21.75,61,.28,.32,92.65)]})
  });

  const gates=[[-56.9,68.6],[-49.6,67.3],[-50.5,60],[-57.8,60.9]];
  add(5840,[...gates.slice(2),...gates.slice(0,2)],gates,2,4,{
    ground:'dwd',rows:['ww-','www','www'],entryWidths:{1:2.59,3:1.11},entryHeads:'--F',
    groundWeights:[1.36,.91,.89],followPavement:true,blindEdges:[1,3],
    paneGrid:{2:[2,3],3:[2,3],4:[2,2]},sides:{2:{ground:'-w-',rows:['-w-','www','---']}},
    profile:measured(gates,89.85,91.57,[[-.0865,-.5276,89.7114],[.0622,.4969,93.1828]],{
      caps:[stack(-55.94,61.42,.4,.28,92.2),stack(-52.68,60.98,.49,.28,92.14),
        {ring:[[-55.5,61.62],[-55.25,63.74],[-54.14,63.61],[-54.39,61.49]],
          plane:[.005,.044,91.08],tiled:true,gable:.34,dormer:true}]})
  });
  const upper=[[-49.6,67.3],[-38.2,65.5],[-41.4,59.1],[-50.5,60]];
  add(5019,upper,upper,0,3,{
    ground:'hwdww',rows:['wwww','wwww'],entryHeads:'--F--',transomRows:[2,3],
    lantern:.83,lanternLevel:2,blindEdges:[3],sides:{2:{ground:'dww',rows:['www','www']},
      1:{ground:'-',rows:['w','w']}},
    profile:measured(upper,92.45,93.89,[[-.0521,-.4074,92.3967],[.0618,.4462,95.179]],{
      caps:[stack(-43.26,60.61,.3,.49,96.1),
        {ring:[[-46.88,60.48],[-46.56,62.93],[-45.06,62.73],[-45.38,60.28]],
          plane:[.029,.184,94.28],tiled:true,gable:.36,dormer:true}],
      panels:[{kind:'skylight',corner:[-45.77,64.7],across:[.51,-.08],up:[-.09,-.59]},
        {kind:'skylight',corner:[-47.92,64.92],across:[.36,-.05],up:[-.05,-.42]}]})
  });

  const passage=[[-82.9,79.1],[-82.4,86.4],[-75.4,84.9],[-74.6,78]];
  const split=[-78.25,85.51],joint=[-78.8,78.56];
  add(5182,[[-72.8,77.8],passage[0],passage[1],[-72.4,84.2]],[...passage.slice(2),...passage.slice(0,2)],3,2,{
    ground:'-d',rows:['ww'],blindEdges:[1,2,3],followPavement:true,
    profile:{eaves:83.56,ridge:84.86,fullDepth:true,parts:[
      {ring:[passage[2],passage[3],joint,split],edges:[0,1,-1,3],eaves:83.56,ridge:84.86,
        planes:[[.2538,-.0292,84.492]],panels:[{kind:'skylight',corner:[-77.88,84.93],across:[2.15,-.44],up:[-.14,-.69]}]},
      {ring:[passage[0],passage[1],split,joint],edges:[2,-1,-1,1],eaves:80.95,ridge:80.96,
        planes:[[0,0,80.95]],finish:'white',windowSpan:{edge:2,start:0,end:0,above:79.4}}
    ]}
  });
  const deck=[[-93.8,89.2],[-93.8,93.7],[-75.6,89.6],[-76.5,85.1]];
  const lights=(x,z,n)=>Array.from({length:n*n},(_,i)=>{const a=i%n,b=Math.floor(i/n);
    return {kind:'skylight',corner:[x+.37*a-.08*b,z-.08*a-.37*b],across:[.31,-.067],up:[-.067,-.31]};});
  add(4612,deck,deck,0,2,{
    ground:'d',rows:['w'],blindEdges:[3],sides:{1:{ground:'-------',rows:['wwwwwww']},2:{ground:'-',rows:['w']}},
    profile:{eaves:89.05,ridge:89.08,fullDepth:true,parts:[
      {ring:deck,edges:[0,1,2,3],eaves:89.05,ridge:89.08,planes:[[0,0,89.05]],finish:'white',
        panels:[...lights(-86.75,90.68,3),...lights(-79.63,88.18,2)],
        caps:[{ring:[deck[0],[-93.8,89.41],[-76.46,85.31],deck[3]],plane:[0,0,89.89],finish:'white'}]}
    ]}
  });
  const ramp=[[-101.1,85.5],[-94.3,84.2],[-94.7,81.4],[-102.5,82.3]];
  add(7786,ramp,ramp,0,1,{
    ground:'wdw',blindEdges:[1,2,3],
    profile:{eaves:78.1,ridge:82.46,fullDepth:true,parts:[
      {ring:ramp,edges:[0,1,2,3],eaves:78.1,ridge:79.1,
        planes:[[0,0,78.1],[-.0453,-.6238,77.1168]],groups:[[0],[1]]},
      {ring:[[-94.7,81.4],ramp[1],[-82.64,82.22],passage[0]],edges:[-1,-1,-1,-1],eaves:78.1,ridge:78.12,
        planes:[[0,0,78.1]],finish:'white'},
      {ring:[ramp[1],[-94.35,88.82],[-86.25,87.14],[-86.38,86.02],passage[1],[-82.64,82.22]],
        edges:[-1,-1,-1,-1,-1,-1],eaves:80.55,ridge:82.43,planes:[[.0251,.2807,81.0975]]}
    ]}
  });

  // Rua Borges Carneiro 28-44, ticket 449. CMC 2008 entries 28-32, 34-36, 40-44 and
  // 46-50 (which shows the corner), DGT cloud LO-175361. See rua-borges-carneiro/pass-449.md.
  // The map draws 34-36 and the corner of 40-44 as one house. They have two roofs, 2 m apart.
  const from=(o,slopes)=>slopes.map(([a,b,c])=>[a,b,c+a*o[0]+b*o[1]]);
  const street=[[-21.7,22.1],[-28.6,21.7],[-28.6,31.7],[-21.7,30.3]];
  add(5520,[...street.slice(1),street[0]],street,3,4,{
    lowStoreys:true,wall:'limeOld',pane:'sash',ground:'dwd',rows:['www','www','www'],blindEdges:[1,3],
    profile:measured(street,85.1,86.86,from(street[0],[[.0059,.3068,78.4493],[.0083,-.2826,94.5434]]))
  });
  const seam=[-17.2,22.4],back449=[-17.6,29.5],bend449=[-12.1,28.5];
  const west=[seam,[-21.7,22.1],[-21.7,30.3],back449];
  add(5249,[[-11.7,24],[-13.1,22.6],[-21.7,22.1],[-21.7,30.3],[-12.2,28.5]],west,1,4,{
    lowStoreys:true,storeyWeights:[1.97,1.73,1.73,1.72],wall:'limeOld',plinth:'limeOld',plinthHeight:.05,pane:'sash',ground:'wdd',rows:['ww','www','ww'],blindEdges:[1,2,3],
    profile:measured(west,85.25,87.95,from(seam,[[.0283,.338,78.362]]))
  });
  const corner=[[-13.1,22.6],seam,back449,[-20.4,29.9],[-19.9,33.1],[-11.5,31.3],bend449,[-11.7,24]];
  add(7651,[[-11.7,31.3],[-12.2,28.5],[-20.4,29.9],[-19.9,33.1]],corner,3,4,{
    lowStoreys:true,storeyWeights:[2.81,2.1,2.1,2.1],wall:'white',pane:'sash',ground:'wd',rows:['w','w','w'],blindEdges:[1,2,3,4,7],
    sides:{5:{ground:'dw',rows:['w','w','w']},6:{ground:'dd',rows:['w','w','w']}},
    profile:{eaves:87.25,ridge:88.25,fullDepth:true,parts:[
      {ring:[corner[0],seam,back449,bend449,corner[7]],edges:[0,1,-1,6,7],eaves:87.25,ridge:88.25,
        planes:from(corner[0],[[.3099,.0492,91.5542],[-.3361,-.0191,83.7452],[-.0868,.2771,79.763]])},
      {ring:[corner[5],bend449,back449,corner[3],corner[4]],edges:[5,-1,2,3,4],eaves:88.2,ridge:90.05,storeys:[2.35,2.35,2.35,3.01],
        planes:from(corner[0],[[-.3701,.0899,81.0258],[.4006,-.0884,99.4199]])}
    ]}
  });

  // Rua do Cabido 37-39, the same ticket. The photographs show two rows of windows over the doors
  // in 6.3 m of wall. The narrow room behind has a lower, nearly level roof.
  // The doors are whole on the sloping pavement, so the ground storey is the tallest: with a window
  // 0.84 m wide the photographs give the same 1.6–1.7 m between the heads above them.
  const cabido=[[-36.8,-20.7],[-32.7,-20.3],[-32.2,-30.8],[-34.1,-30.8],[-34.5,-28.9],[-36.3,-28.9]];
  add(6915,[...cabido.slice(1),cabido[0]],cabido,5,3,{
    lowStoreys:true,storeyWeights:[2.7,1.645,1.645],wall:'ochre',pane:'casement',ground:'dd',groundWeights:[.9,1.1],entryWidths:{1:.95,2:1.35},
    rows:['-w','-w'],upperWeights:[.9,1.1],blindEdges:[1,4],
    profile:{eaves:87.65,ridge:89.05,fullDepth:true,
      measured:{outline:cabido,roof:{slopes:from(cabido[0],[[0.0125, -0.3415, 81.1136], [-0.0681, 0.3488, 95.2174], [0, 0, 87.55]]),groups:[[0,1],[2]],
        panels:[{kind:'skylight',corner:[-36.18,-23.62],across:[.53,.04],up:[.05,-.71]}]}}}
  });

  // Bairro Sousa Pinto 19, ticket 401. CMC 2008 p. 8 has two storeys under the cornice, a balcony
  // over the door. DGT cloud: 7.0 m of wall and two plain slopes.
  const sousa19=[[361.3,193.2],[369.5,200.4],[379.6,189.5],[371.4,182.2]];
  add(2631,[...sousa19.slice(2),...sousa19.slice(0,2)],sousa19,2,2,{
    wall:'white',pane:'casement',ground:'wdw',rows:['wbw'],belts:'stone',
    profile:measured(sousa19,87.45,90.65,[[.3452,-.381,87.44],[-.3108,.3419,93.57]])
  });

  // Rua Borges Carneiro 17-21, ticket 401. CMC 2008 p. 3: three doors, two rows of three windows
  // with stone panels, a belt and a cornice. The top storey is a later addition of which only the
  // long balcony is described. Two slopes of the DGT cloud, 11 m over the door.
  // Rough blocks flank every opening and both corners up to the third row (ticket 482).
  const borges17=[[-59.6,20.3],[-49.1,20.8],[-46.4,7.1],[-49.1,7.1],[-50.5,10.3],[-55,9.4],[-55.9,12.1],[-61,12.1]];
  add(3336,borges17,borges17,0,4,{
    lowStoreys:true,storeyWeights:[3.2,2.9,2.75,2.11],wall:'limeCream',pane:'casement',corners:'stone',belts:'stone',
    ground:'ddd',glazedDoors:[1,2],entryWidths:{1:1.45,2:1.3,3:1.1},rows:['www','www','lll'],blindEdges:[1,2,4,6,7],
    blockedCorners:3,bayDetails:Object.fromEntries([1,2,3].map(k=>[k,{1:{blocked:true},2:{blocked:true},3:{blocked:true}}])),
    profile:measured(borges17,81.85,83.83,[[.0226,-.3491,81.8463],[-.0392,.387,86.0408]])
  });
}
