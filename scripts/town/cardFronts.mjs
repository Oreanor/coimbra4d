// Houses of 2026 whose cards of 2003-2008 did not agree with their outline, ticket 482.
// Cards of the city (library/coimbra/house-inventories/town/cmc-2008-*), street views of September 2026
// and the DGT cloud. See sites/coimbra-timeline/dossiers/today/storeys-366/pass-482.md.
const measured=(outline,eaves,ridge,slopes,groups)=>({
  eaves,ridge,fullDepth:true,measured:{outline,roof:{slopes,groups:groups ?? [slopes.map((_,i)=>i)]}}
});
const paint={wall:'white',band:'stone',frame:'white',shop:'doorRed',pane:'casement',rails:'iron'};

export function cardFronts(plots) {
  /** `edge`: the side of the plot with the front, the first of `outline`. */
  function put(id,original,edge,floors,front) {
    const o=plots[id];
    if (!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(original)) return;
    plots[id]={...o,edge,floors,front:{...paint,...front,from:2026}};
  }
  const from=(ring,edge)=>[...ring.slice(edge),...ring.slice(0,edge)];

  // (39-41 and 35: heights from the sills lib/town/sousa511.ts gives them, by rays from the panoramas, ticket 1251.)
  // Bairro Sousa Pinto 39-41. Three storeys up to the cornice, rebuilt after the card: a wall with
  // openwork panels hides the foot of the roof. The set-back fourth storey of 2006 is gone.
  const pink=[[433.9,231],[429.7,228.7],[422.4,240.6],[428.8,242.9]];
  put(4898,pink,2,3,{
    wall:'rose',band:'white',corners:'white',belts:'white',pane:'sash',ground:'ddd',shop:'oliveGrey',storeyWeights:[3.18,3.03,4.04],upperTop:2.45,
    rows:['wjw','wjw'],balconyDetail:{2:{pattern:'scroll'},3:{pattern:'scroll'}},entryWidths:{1:1.25,2:1.25,3:1.25},entryHeights:{1:2.34,2:2.34,3:2.34},parapetHeight:.72,parapetPanels:{count:3,finish:'orange'},
    downpipes:[{edge:0,at:.02,finish:'white'}],
    profile:measured(from(pink,2),93.75,96.42,[[.1557,-.2495,93.75],[-.1409,.3444,99.4]])
  });

  // Bairro Sousa Pinto 35. Two tall storeys, box dormers over them (roofDetailsData.ts). The carved
  // heads of the upper row are shown by their mouldings only.
  const carved=[[420.2,226.9],[410.6,221.4],[407.9,226],[409.2,226.9],[405.1,232.4],[413.8,237.4]];
  put(3409,carved,4,2,{
    wall:'white',pane:'casement',ground:'wwd',arches:true,entryWidths:{3:1.5},entryHeights:{1:3.83,2:3.83,3:3.81},groundSill:1.95,storeyWeights:[4.7,5.88],upperTop:3.1,plinth:'white',vents:[1,1,0],entryLeaves:{3:2.58},wroughtLights:[3],tileLip:[0,2],
    rows:['rsr'],rowRise:[.28],balconyDetail:{2:{pattern:'scroll'}},
    bayDetails:{2:{1:{carvedFrame:true,width:1.2},2:{carvedFrame:true,width:1.25},3:{carvedFrame:true,width:1.2}}},
    profile:measured(from(carved,4),93.5,96.1,[[.2082,-.435,93.6791],[-.2858,.4634,99.0557]])
  });

  // Bairro Sousa Pinto 7. Its number 7A is the next house, 4624, with lower eaves.
  const seven=[[327.1,162.1],[334,168.5],[344.9,156.7],[338.5,150.7],[335.8,153]];
  const seam=[342.31175,159.50196], back=[335.55282,153.25854];
  put(2890,seven,0,3,{
    pane:'casement',frame:'doorGreen',leafFinish:'white',ground:'ddd',shop:'doorGreen',pavementDoors:true,rows:['www','www'],rowRise:[0,.09],
    tileLip:[0],
    bayDetails:{1:{1:{roundHood:true},2:{roundHood:true},3:{roundHood:true}}},
    profile:{eaves:93.5,ridge:96.89,fullDepth:true,parts:[
      {ring:[seven[0],seven[1],seam,back],edges:[0,1,-1,4],eaves:93.5,ridge:96.89,
        planes:[[-.3839,.3988,99.62],[.4653,-.4717,93.54]]},
      {ring:[seam,seven[2],seven[3],seven[4],back],edges:[1,2,3,4,-1],eaves:86.6,ridge:88}]}
  });

  // Bairro Sousa Pinto 1 and 1A: two narrow houses in one outline, ochre on the left, one axis each.
  // The relief climbs over a bank at the left end that a wall holds back, so the storeys come out low.
  const twin=[[310.3,144.8],[317.6,152.1],[325.3,143.9],[321.7,140.7],[322.6,139.8],[318.9,136.6]];
  put(3632,twin,0,3,{
    lowStoreys:true,storeyWeights:[2.5,2.4,2.2],wallSection:[0,.5,'ochre'],band:'white',ground:'wdd',shop:'timber',
    groundWeights:[.27,.23,.5],entryWidths:{2:.95,3:1.1},entryColours:{2:'ironWhite'},rows:['ww','ww'],tileLip:[0],pavementDoors:true,
    // The top storey of the narrow return stands against the roof of 4374.
    sides:{4:{ground:'w',rows:['w','-']}},
    profile:measured(twin,93.7,94.98,[[-.1859,.1708,95.871],[-.2735,.2572,96.734],[.191,-.192,93.725]],[[0,2],[1,2]])
  });

  // Rua de Sobre Ribas 5 and Rua de Quebra Costas 35, two fronts of one corner house: two storeys
  // above, three below. The roof is hipped on all sides.
  const corner=[[-203.7,23],[-194.1,19.9],[-194.1,18.9],[-203.7,12.1],[-207.8,16.7]];
  put(4768,corner,2,2,{
    ground:'wdw',rows:['www'],belts:'stone',plinth:'stoneOld',plinthHeight:.6,shop:'timber',transomRows:[2],soffit:'timberDark',tileLip:[0,3],
    sides:{
      1:{ground:'d-',rows:['--'],entryColours:{1:'oxblood'}},
      3:{floors:3,lowerBy:1.1,plinthHeight:.4,entryHeights:{1:3.3,2:3.3,3:3.3,4:3.3},ground:'sdds',rows:['www','LlL'],belts:'stone',transomRows:[2,3],balconyDetail:{3:{pattern:'scroll',corbels:4}},entryColours:{2:'timberDark',3:'timberDark'}}
    },
    profile:measured(from(corner,2),56.75,59.3,
      [[-.4111,.6107,56.1126],[-.1416,-.8342,58.3025],[.4642,.4312,64.2707],[-.2093,-.4715,57.0249]])
  });

  // Rua do Corpo de Deus 9-9A and 11: the upper front of Rua Visconde da Luz 89-93. Two houses behind
  // one line of eaves, three axes and two.
  const luz=plots[3644];
  if (luz?.front && !luz.front.sides?.[2] && JSON.stringify(luz.ring)==='[[-271.2,-67.7],[-268,-77.7],[-274.9,-78.7],[-280.8,-77.7],[-280.3,-67.7]]')
    plots[3644]={...luz,front:{...luz.front,sides:{...luz.front.sides,2:{
      floors:4,wall:'limeOld',upperHalf:.52,ground:'dwdppdw',groundWeights:[1,.8,1,.9,.9,1.1,1.1],entryHeads:'o------',
      rows:['lllww','wwwww','wwwnn'],entryColours:{1:'timber',3:'ironWhite',6:'timber'}
    }},facingPanels:[...(luz.front.facingPanels ?? []),
      // a stone cornice of three steps under the low top row of number 11 only
      ...[[.32,.4,.1],[.4,.47,.22],[.47,.51,.34]].map(([a,b,depth])=>({levels:[5],span:[.6,1],height:[a,b],finish:'stone',depth,edge:2}))]}};
}
