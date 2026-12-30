// Rua de Sobre Ribas: CMC inventory sheets, the August 2025 street
// sequence and DGT. The interpretation of the door groups is provisional.
// See dossiers/today/rua-de-sobre-ribas. Only the current snapshot.
export function sobreRibas(plots) {
  function put(id,ring,edge,floors,front,eaves,ridge,slopes,extras={}) {
    const o=plots[id];
    if (!o || o.front || o.seen || o.cleared || JSON.stringify(o.ring)!==JSON.stringify(ring)) return;
    const outline=ring.slice(edge).concat(ring.slice(0,edge));
    const profile={eaves,ridge,fullDepth:true};
    if (slopes) {
      const roof={slopes,groups:[slopes.map((_,i)=>i)],...extras};
      profile.measured={outline,roof};
    }
    plots[id]={...o,edge,floors,use:'house',front:{
      from:2026,wall:'white',band:'stone',frame:'white',pane:'sash',pavementDoors:true,
      roof:'eaves',...front,profile}};
  }
  // Paved roof above the lower yard. The upper landing is level with the
  // roof, so the downhill end, not the long east boundary, sets its base.
  put(6064,[[-227.4,-4.8],[-227.4,-3],[-224.7,-3.9],[-225.6,-8.9],[-237.5,-8.9],[-236.5,-4.8]],
    4,1,{ground:'-',blindSides:true,roof:'flat',wall:'stone'},50.4,50.46,
    [[.004,.0089,50.39]],{finish:'gravel'});
  put(8197,[[-198.2,11.2],[-194.1,12.6],[-193.2,8.4],[-196.9,7.5]],
    0,2,{ground:'d',rows:['w'],roof:'flat'},55.67,56.5,[[.0521,-.2035,55.67]],{finish:'gravel'});
  put(8231,[[-188.2,1.2],[-188.7,-3],[-192.8,-2.5],[-192.8,.7]],
    3,2,{ground:'d',rows:['w']},62.31,63.26,[[.025,.2396,63.155]]);

  // The street climbs from the pink corner towards the palace.
  put(4320,[[-215.1,13.9],[-206,12.1],[-213.3,2.1],[-220.6,6.6]],1,3,
    {ground:'dwwg',groundWeights:[1,1,1,1.5],rows:['wwww','wwww'],wall:'pink',band:'white',belts:'white',
     pane:'casement',frame:'white',corners:'white',shop:'timberDark',
     sides:{3:{ground:'ds',rows:['www','lll']}}},
    61.74,64.7,[[-.4271,.3059,61.736],[.4413,-.3149,67.856]]);
  put(4610,[[-224.7,.7],[-222.9,.7],[-221,7.1],[-213.3,2.1],[-216,-5.2],[-225.1,-2.5]],3,3,
    {ground:'wddd',rows:['wsw','wsw'],shop:'timberDark',railFinish:'iron',frame:'timberDark'},
    59.59,61.9,[[-.4288,.1338,59.524],[.4142,-.1359,64.036]],{
      panels:[
        {kind:'skylight',corner:[-214.87,-1.03],across:[-.37,-1.03],up:[-1.09,.4],count:2},
        {kind:'skylight',corner:[-219.5,-2.93],across:[-.21,-.57],up:[-.61,.22]},
        {kind:'skylight',corner:[-220.52,2.89],across:[-.18,-.51],up:[-.66,.24]}
      ]});
  put(5603,[[-224.7,-3.9],[-216.5,-6.6],[-218.3,-13.4],[-226.1,-11.2]],1,2,
    {ground:'wddddd',rows:['wsw-ww'],wall:'white',wallSection:[0,.48,'blue'],frame:'oxblood',
     band:'white',entryHeads:'.aa...',entryColours:{2:'oxblood',3:'oxblood'},railFinish:'oxblood',
     groundWeights:[1.35,1,1,.97,.98,.98],shop:'timberDark'},
    57.59,59.7,[[-.3877,.0927,57.59],[.4498,-.1016,62.13]]);
  // The lower strip ends about 2 m along the facade. A steep dividing
  // plane connects the two roofs, leaving the same rear pitch.
  put(5271,[[-226.1,-11.2],[-218.3,-13.4],[-220.1,-20.7],[-229.2,-18.5],[-228.3,-14.4],[-226.5,-14.4]],1,2,
    {ground:'ddwwdd',rows:['w-www'],groundWeights:[1,1,1.3,1.3,1,1],
     entryHeads:'....ff',entryColours:{1:'red',2:'red',5:'wine',6:'wine'},frame:'wine',band:'white',
     wallSection:[0,.29,'limeCream'],soffit:'timberDark'},
    59.31,60.9,[[.3259,-.0656,62.093],[-.4152,.1612,59.574],[-.3936,.1273,57.08],[-1.2,-4.85,48.5]],
    {groups:[[0,1,3],[0,2]],panels:[
      {kind:'skylight',corner:[-222.1,-14.02],across:[-.11,-.45],up:[-.54,.13]}]});
  // The palace clips the last 1.7 m from this inventory outline.
  const gate=[[-230.6,-26.2],[-229.2,-18.5],[-227,-19.4],[-220.1,-20.7],[-221.5,-28]];
  put(5167,gate,3,3,{ground:'-g-',groundWeights:[1.15,1.8,.8],rows:['-w-','---'],
    wall:'limeOld',shop:'timberDark',frame:'timberDark'},61.47,62.96,
    [[-.253,.0453,61.47],[.2599,-.0498,64.47]]);
  if (plots[5167]?.front?.profile?.measured?.outline[1]===gate[4]) {
    plots[5167].front.profile.measured.outline=[[-220.1,-20.7],[-221.2,-26.3],[-230.3,-24.6],[-229.2,-18.5],[-227,-19.4]];
  }

  // Opposite side. Keep the low doors at pavement level on the incline.
  put(3499,[[-204.2,-4.8],[-199.6,-5.2],[-201,-14.4],[-214.7,-11.2],[-212.4,-2]],3,3,
    {ground:'ddd',rows:['www','lll'],wall:'ochre',band:'white',entryHeads:'ff.',
     frame:'white',shop:'timberDark',railFinish:'iron',roof:'hip'},
    62.93,66.64,[[.1685,.6982,62.852],[-.1822,-.7218,70.523],[-.7315,.0968,73.088],[.718,-.177,62.94]]);
  put(6882,[[-204.2,-4.8],[-212.4,-2],[-211,.7],[-204.2,-1.6],[-199.6,-2],[-199.6,-5.2]],1,4,
    {ground:'d',entryHeads:'f',rows:['ww','ww','ll'],wall:'limeWarm',shop:'timberDark',railFinish:'iron'},
    62.07,64.41,[[.289,-.0854,61.999],[-.4957,.0421,67.847]]);
  put(7033,[[-199.1,.7],[-199.6,-2],[-204.2,-1.6],[-211,.7],[-210.1,3.4]],3,4,
    {ground:'dw',rows:['w','w','w'],wall:'white',band:'ochre',shop:'timberDark'},
    63.98,65.35,[[-.273,.0559,66.822],[.2369,-.055,63.962]],{
      panels:[{kind:'skylight',corner:[-206.9,-.06],across:[.58,1.42],up:[1.46,-.56],count:3}]});
}

