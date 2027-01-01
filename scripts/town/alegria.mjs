// Rua da Alegria, CMC 2021/24/25 and DGT LO-174360 + LO-175360.
// See dossiers/today/rua-da-alegria. Floors are estimated, not a facade survey.
// A changed footprint, a survey or a newer entrance choice takes precedence.
const footprints = {
  77: [0,[[7.4,425.7],[42.1,492.3],[53.5,486.4],[51.2,481.8],[65.8,474.1],[41.6,427.6],[37.1,430.3],[28.9,414.3],[29.8,413.9],[26.6,408.4],[17,413.9],[19.8,419.4]]],
  102: [0,[[-54.1,445.3],[-29,418.9],[-46.8,402.5],[-48.2,399.7],[-50.9,398.4],[-60.1,390.2],[-68.3,383.8],[-87.9,405.7],[-55,435.8],[-59.6,440.8]]],
  236: [6,[[53.5,440.3],[69.9,472.3],[76.3,468.6],[74.9,465.9],[80.9,462.7],[82.2,465.4],[91.4,460.9],[74.5,429.4]]],
  266: [18,[[-40,385.1],[8.8,424.8],[19.8,419.4],[14.3,408.9],[10.2,411.6],[0.6,403.8],[2.4,403.8],[3.3,402.5],[3.3,401.1],[2.4,399.7],[0.1,399.7],[-0.8,400.7],[-2.1,399.3],[-4.4,402],[-10.3,397.5],[-9,395.6],[-25.8,382.9],[-26.3,383.3],[-30.4,380.1],[-31.3,381.5],[-34.5,378.8]]],
  328: [0,[[113.7,538.4],[105.5,522],[102.8,523.3],[91.8,503.3],[100.9,498.2],[98.2,493.2],[96.8,494.1],[92.3,485.9],[86.8,488.7],[90.9,496.4],[83.6,500.5],[89.5,511.5],[85.4,513.3],[101.8,544.8]]],
  330: [2,[[37.1,430.3],[60.3,418],[50.3,397.9],[43,401.6],[42.6,400.2],[26.6,408.4],[29.8,413.9],[28.9,414.3]]],
  1021: [6,[[-191.9,286.6],[-210.1,274.3],[-217.4,273.4],[-222.4,283],[-203.3,292.1],[-202.3,290.3],[-194.6,293]]],
  1198: [0,[[35.3,499.2],[22.5,474.5],[14.3,482.3],[25.2,504.2]]],
  1243: [3,[[25.7,525.6],[38,515.1],[40.3,511.5],[39.8,508.3],[35.3,499.2],[25.2,504.2],[27.5,509.6],[19.8,516.5]]],
  1971: [1,[[-143.1,317.2],[-129.4,325.9],[-122.5,315.4],[-135.8,306.3]]],
  2054: [7,[[-115.2,335.4],[-100.6,344.1],[-94.7,334.1],[-104.7,328.1],[-103.4,325.9],[-107.5,323.1],[-108.8,325.4],[-107.5,326.8],[-109.8,330.4],[-111.6,329.5]]],
  2355: [0,[[-129.4,325.9],[-116.1,335],[-110.2,325.9],[-117.1,321.3],[-116.6,320.4],[-123,316.3]]],
  2844: [3,[[24.3,471.3],[19.3,461.3],[8.4,471.3],[16.1,480.5],[18.8,477.7],[18.4,476.8]]],
  2886: [0,[[-58.7,370.1],[-46.8,379.7],[-40.9,371.9],[-52.8,362.3]]],
  2912: [0,[[-70.5,361.4],[-58.7,370.1],[-52.8,362.3],[-65.5,353.2]]],
  2976: [0,[[-83.3,353.7],[-70.5,361.4],[-65.5,353.2],[-78.3,345.5]]],
  3344: [0,[[-164,301.2],[-153.1,309.4],[-148.1,300.8],[-158.6,293.5]]],
  3521: [0,[[-132.1,359.6],[-123.9,350.5],[-133.5,344.6],[-139.9,351.9]]],
  3608: [0,[[-170.4,296.7],[-164,301.2],[-155.4,289.4],[-162.2,284.8]]],
  3981: [0,[[-180,289.4],[-175,293.5],[-166.3,278],[-172.7,276.6]]],
  4008: [0,[[-190.5,282.5],[-185,286.6],[-175.9,273],[-182.3,270.7],[-185.5,276.6],[-186.4,276.2]]],
  4025: [2,[[-88.8,350.5],[-83.3,353.7],[-75.1,340],[-80.6,336.8]]],
  4152: [0,[[-175,293.5],[-170.4,296.7],[-161.3,283],[-164,281.6],[-168.6,281.6]]],
  4474: [0,[[-153.1,309.4],[-145.3,315.4],[-140.3,308.1],[-149,302.1]]],
  4571: [0,[[-185,286.6],[-180,289.4],[-171.8,274.8],[-176.3,273.4]]],
  5464: [1,[[-114.8,355.5],[-123.9,350.5],[-126.6,356],[-117.5,361]]],
  5641: [0,[[-94.3,347.8],[-88.8,350.5],[-83.8,341.8],[-88.8,339.1]]],
  5760: [3,[[-114.3,358.7],[-104.3,368.3],[-100.6,363.7],[-112.5,356.9]]],
  5986: [1,[[-197.3,277.5],[-190.5,282.5],[-186.8,277.1],[-194.6,272.5]]],
  7247: [2,[[-84.2,333.6],[-87.9,339.5],[-83.8,341.8],[-80.1,335.9]]],
  7354: [1,[[6.1,468.6],[-0.3,474.1],[2.4,476.8],[8.4,471.3]]],
  7414: [2,[[-77.4,378.3],[-86,372.8],[-87.4,375.6],[-79.2,380.6]]],
  7467: [3,[[-96.5,371.9],[-92,375.6],[-88.8,371.5],[-93.3,368.3]]],
  7730: [2,[[10.2,485.9],[6.5,489.1],[9.7,492.8],[13.4,489.6]]],
};

// Colour of the walls off the street views of June and September 2026, see dossiers/today/rua-da-alegria/walls.md.
// A second colour is the foot of the wall, where it differs from what is seen by rule.
const walls = {
  5986:['limeFaint'], 4008:['yellow','limeSmoke'], 4571:['red'], 3981:['white'], 4152:['pink'], 3608:['yellow'], 3344:['rose'],
  4474:['limeFaint'], 1971:['limeGrey'], 2355:['limeGrey'], 2054:['white'], 5641:['limeCream'], 4025:['limeTan'],
  2976:['limeSand','limeSmoke'], 2912:['limeSand'], 2886:['limeSand'], 266:['limeFaint'], 77:['white','limeSmoke'],
  1021:['ochre'], 2844:['yellow'], 1198:['limeSand'], 1243:['limeTan'],
};

function frame([[x,z],[a,b]]) {
  const d=Math.hypot(a-x,b-z), dx=(a-x)/d, dz=(b-z)/d;
  const point=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v];
  const slope=(u,v,h)=>[dx*u+dz*v,dz*u-dx*v,h];
  const box=(u,v,w,l)=>[point(u,v),point(u+w,v),point(u+w,v+l),point(u,v+l)];
  function light(u,v,w=.65,l=.8) {
    return {kind:'skylight',corner:point(u-w/2,v-l/2),across:[dx*w,dz*w],up:[dz*l,-dx*l]};
  }
  return {point,slope,box,light};
}
const contact=(edge,start,end,top)=>({edge,start,end,top});
const flue=(x,z,h,w=.56)=>({ring:[[x,z],[x,z+w],[x+w,z+w],[x+w,z]],plane:[0,0,h],chimney:true});
const shift=([a,b,y],[x,z],[u,v])=>[a,b,y+a*(u-x)+b*(v-z)];
const blend=([x,z],[u,v],f)=>[x+(u-x)*f,z+(v-z)*f];
const outline=id=>footprints[id][1];

function fit(plots,id,floors,eaves,ridge,slopes,items={}) {
  const o=plots[id], [edge,ring]=footprints[id];
  // In the 2014 visit only the lower side was counted. Keep that count
  // separate from the two storeys measured above the upper entrance.
  const lowerOnly=id===1021 && o?.seen?.down===4 && o.seen.up==null &&
    o.on==='behind-the-houses-of-avenida-emidio-navarro-under-couraca-estrela';
  if (!o || o.front || (o.seen && !lowerOnly) || o.cleared || o.edge!=null ||
      JSON.stringify([...o.ring.slice(edge),...o.ring.slice(0,edge)])!==JSON.stringify(ring)) return;
  const {parts,adjoining,lowerStoreys,...details}=items;
  const profile={eaves,ridge,fullDepth:true};
  if (parts) profile.parts=parts;
  else profile.measured={outline:ring,adjoining,lowerStoreys,roof:{slopes,groups:[slopes.map((_,i)=>i)],...details}};
  plots[id]={...o,edge,floors,...(lowerOnly?{seen:{...o.seen,up:floors}}:{}),front:{from:2026,...(walls[id]?{wall:walls[id][0],plinth:walls[id][1]??walls[id][0]}:{}),profile}};
}

function bend(plots) {
  const {light,slope}=frame(outline(2054));
  // The central ridge ends before both hips. Limit the raised patch across
  // the roof as well as along the pitches to keep the lower side sections.
  fit(plots,2054,4,43.06,47.78,[
    [.2108,-.333,43.49],[-.2439,.3796,50.31],[.389,.231,43.09],[-.33,-.184,49.29],
    [.2875,-.4918,44.38],[-.2911,.4914,51.296],slope(2,0,31.72),slope(-2,0,70.54)],
    {groups:[[0,1,2,3],[4,5,6,7]],
      panels:[light(7.46,2.7,.45,.6),light(9.2,3.8,.87,1.42),light(10.21,3.8,.87,1.42),
        light(11.16,2.68,.46,.58),light(9.04,7.88,1.38,1.32)],
      caps:[flue(-110.25,331.22,46.84,.62)]});
  fit(plots,236,1,27.74,29.8,[[.0717,-.037,27.807]],{finish:'tile'});
  const front=frame(outline(5641));
  fit(plots,5641,4,43.77,48.07,[[.2956,-.5201,43.89],[-.1998,.3289,50.75]],
    {panels:[front.light(4.01,6.6,.64,.85)],adjoining:[contact(2,0,5.69,47.76)]});
  fit(plots,7247,2,47.04,48,[[.1782,.0997,47.0914]],{finish:'gravel',adjoining:[contact(2,0,6.94,46.86)]});
  const rear=frame(outline(4025));
  fit(plots,4025,4,43.39,48.02,[[.1412,-.243,43.4056],[.1006,-.1458,45.0292],rear.slope(0,2,29.52)],
    {groups:[[0],[1,2]],panels:[rear.light(1.46,.75,.83,.68),rear.light(3.84,.76,.74,.62)]});
  // Existing measured pitches of the three adjoining blocks.
  const row=[
    [2976,41.85,45.13,[[-.2704,.4688,47.05],[.2795,-.4932,43.1]],[-73.52,349.96,45.13],
      [[2.78,.76],[5.91,.73],[9.14,.73],[13.46,.72],[1.44,8.52],[4.13,8.57],[10.61,8.61],[13.05,8.59]]],
    [2912,41.4,44.59,[[-.3242,.4575,46.78],[.3271,-.4613,42.36]],[-60.44,357.97,44.52],
      [[2.93,.7],[6.05,.74],[9.19,.71],[13.57,.79],[7.54,2.65],[1.31,8.51],[3.92,8.57],[10.65,8.56],[13.2,8.49]]],
    [2886,40.7,43.95,[[-.3547,.4235,46.26],[.3694,-.4477,41.51]],[-47.88,366.97,43.61],
      [[2.83,.81,1.3],[6.7,.77,1.12],[9.83,.8],[13.41,.84],[7.35,3.85],[1.46,8.57],[4.02,8.64],[10.49,8.61],[13.64,8.59]]],
  ];
  for (const [id,y,h,planes,chimney,windows] of row) {
    const local=frame(outline(id));
    fit(plots,id,4,y,h,planes,{panels:windows.map(w=>local.light(...w)),caps:[flue(...chimney,.94)]});
  }
}

function upper(plots) {
  const end=frame(outline(1021));
  fit(plots,1021,2,45.72,49.57,[[.2406,-.4987,51.4],[-.314,.4673,45.86],
    [.5428,.3011,64.04],end.slope(.52,0,45.97),[.1736,-.5212,50.59]],
    {lowerStoreys:2,caps:[flue(-210.72,275.38,50.09,.77),flue(-203.4,289.12,49.84,.77)]});
  const short=frame(outline(5986));
  fit(plots,5986,2,48.91,51.5,[[.2259,-.3171,49.012]],{
    panels:[short.light(5.43,3.98,.49,.59),short.light(5.49,1.54,.48,.62)],
    caps:[{ring:short.box(2.56,.21,1.8,2.52),plane:[0,0,50.65],dormer:true,gable:.61,tiled:true}]});
  // The terrace faces the street. The setback and the cross-pitched
  // upper storey are separate breaks in the surface.
  const terrace=frame(outline(4008));
  fit(plots,4008,3,47.1,54.71,[[0,0,47.17],[.1866,-.2683,49.178],terrace.slope(0,5,39.58),
    [.2714,.1456,52.29],[-.22,-.132,55.55],terrace.slope(0,4,24.49)],
    {groups:[[0],[1,2],[3,4,5]],adjoining:[contact(5,1.02,7.53,51.22)]});
  fit(plots,4571,4,50.15,53.15,[[.243,-.362,48.752],[-.1866,.3255,56.891],
    [.2287,-.3399,50.399],[-.2303,.3531,52.447]],{groups:[[0,1],[2,3]],caps:[flue(-176.1,276.62,55.65,.71)]});
  const tall=frame(outline(3981));
  fit(plots,3981,4,51.31,55.98,[[.225,-.3715,51.6945],[-.1003,.3568,59.1446]],
    {panels:[tall.light(2.49,2.44,.57,.88),tall.light(.75,4.1,.49,.61),tall.light(.77,5.69,.55,.72)],
      caps:[flue(-176.21,283.31,55.52,.83)]});
  const narrow=frame(outline(4152));
  fit(plots,4152,3,47.68,52.44,[[.1613,-.2472,47.79]],
    {panels:[narrow.light(.81,10.43,.57,.87),narrow.light(2.56,11.02,.58,.87)]});
  const lights=frame(outline(3608));
  fit(plots,3608,4,47.79,50.66,[[.1835,-.2438,47.8107],[-.137,.204,52.8361]],
    {panels:[lights.light(1.61,2.39,.9,1.07),lights.light(5.85,4.88,1.23,1.1),lights.light(2.71,6.71,.74,.98)]});
  fit(plots,3344,3,44.22,47.14,[[-.3267,.4493,49.272],[.3162,-.4253,44.918]]);
  fit(plots,4474,3,45.58,48.51,[[.1777,-.2374,45.6288]],{panels:[frame(outline(4474)).light(1.43,3.79,.93,1.18)]});
  const west=frame(outline(1971)),east=frame(outline(2355));
  fit(plots,1971,6,53.41,56.6,[[-.1679,.2545,57.446],[.1722,-.2584,53.719],
    [.2479,.1669,53.721],west.slope(-.3,0,58.52)],
    {caps:[{ring:west.box(5.14,4.29,6.11,3.89),plane:[0,0,56.56]}],
      panels:[west.light(8.13,2.68,1.45,.74)]});
  fit(plots,2355,7,52.53,55.8,[[-.1533,.1756,55.505],[.172,-.2575,53.024],
    [-.2372,-.1883,57.404],east.slope(.31,0,53.02)],
    {caps:[{ring:east.box(4.21,3.13,6.11,3.71),plane:[0,0,55.78]}],
      panels:[east.light(7.43,1.59,1.42,.77)]});
}

function courtyard(plots) {
  fit(plots,3521,1,26.44,26.44,[[0,0,26.44]],{finish:'gravel',adjoining:[contact(0,11.05,12.25,28.98)]});
  // The high-side terrain reference is above the sheds. Use the exposed
  // lower wall as the wing datum, preserving the surveyed outside edges.
  for (const [id,y,h,plane,finish] of [
    [5464,24.2,25.16,[.0669,-.1196,24.239],'white'],
    [7414,23.69,24.38,[.1101,-.1699,23.706]],
  ]) {
    const [a,b,c,d]=outline(id);
    fit(plots,id,1,y,h,null,{parts:[{ring:[c,d,a,b],edges:[2,3,0,1],eaves:y,ridge:h,planes:[shift(plane,a,c)],finish}]});
  }
  const corner=frame(outline(5760));
  fit(plots,5760,3,33.41,34.81,[corner.slope(-.032,.47,33.89),[-.3237,.4928,34.58],
    corner.slope(.4,0,33.43),corner.slope(-.35,0,38.17)],
    {caps:[flue(-105.38,362.81,35.65,.62)]});
  const shed=frame(outline(7467));
  fit(plots,7467,2,27.23,29.52,[[-.3751,-.38,30.96],[.5983,-.2025,26.951],shed.slope(0,.51,28.29),shed.slope(0,-.52,31.43)]);
  fit(plots,7354,1,24.71,25.13,[[.0613,.066,24.7514]],{finish:'gravel'});
  fit(plots,7730,1,24.05,24.28,[[.0021,-.018,24.2]],{finish:'gravel'});
}

function drum(x,z,r,y) {
  const ring=Array.from({length:24},(_,i)=>[x+r*Math.cos(i*Math.PI/12),z-r*Math.sin(i*Math.PI/12)]);
  return {ring,plane:[0,0,y]};
}

function terraces(plots) {
  const ring=outline(102),[a,b,c,d,e,f,g,h,i,j]=ring;
  const {point,light}=frame(ring);
  const front=blend(a,b,29.52/36.43),side=blend(b,c,15.46/24.2),back=blend(i,h,(15.46-7.2)/44.6);
  const junction=point(29.52,15.46),seam=point(20.64,15.46),low=point(9.03,15.46);
  const rear=blend(h,g,(20.64-5.4)/29.4),end=blend(h,g,(9.03-5.4)/29.4);
  const terrace=(ring,edges,y,caps)=>({ring,edges,eaves:y,ridge:y,planes:[[0,0,y]],caps,finish:'gravel'});
  const panels=[];
  for (let u=9.54;u<20.5;u+=.93)
    for (let v=16.09;v<51.67;v+=.96) panels.push(light(u,v,.87,.89));
  fit(plots,102,9,50.66,53.73,null,{parts:[
    terrace([a,front,junction,seam,low,back,i,j],[0,-1,-1,-1,-1,7,8,9],50.66,[drum(-51.18,425.7,3.98,53.73)]),
    terrace([front,b,side,junction],[0,1,-1,-1],40.73),
    terrace([seam,junction,side,c,d,e,f,g,rear],[-1,-1,1,2,3,4,5,6,-1],39.26,[drum(-51.41,402.93,3.75,42.23)]),
    {ring:[low,seam,rear,end],edges:[-1,-1,6,-1],eaves:26.5,ridge:34.1,
      planes:[shift([.4209,-.4541,21.1946],a,low)],panels,finish:'white'},
    terrace([back,low,end,h],[-1,-1,6,7],25.92),
  ]});
}

function halls(plots) {
  const first=frame(outline(77));
  const panels=[6.4,9.95,20.18,23.72,33.92,37.5].flatMap(u=>[first.light(u,4.87,1.88,1.97),first.light(u,7.04,1.88,1.97)]);
  fit(plots,77,2,27.71,32.36,[[.5733,-.3014,28.5964],[-.5189,.262,35.6489],
    [.2199,-.1135,25.0816],[-.2184,.1114,35.1512],first.slope(0,-1.37,63.15),[0,0,28.89],first.slope(0,1.42,-5.51)],
    {groups:[[0,1],[2,4],[3,5,6]],panels,adjoining:[contact(10,0,6.17,34.05)]});
  const double=frame(outline(330));
  fit(plots,330,2,29.35,34.46,[[-.5534,.2871,38.2351],[.5617,-.2884,30.4911],
    [-.5565,.2842,45.9306],[.5686,-.2963,22.4122],[.2472,.4774,45.3928],[-.2437,-.4749,23.2011],
    double.slope(-.61,0,42.17)],{groups:[[0,1],[2,3],[4,5,6]],
    panels:[double.light(20.29,19.74,.51,.66),double.light(23.28,19.69,.56,.67)],
    adjoining:[contact(0,0,5.27,29.3),contact(4,0,10.44,36.63)]});
  const north=frame(outline(328));
  const [,,,d,e,f,g,h,i,j]=outline(328);
  const top=blend(d,e,.213);
  fit(plots,328,1,29.01,37.23,[[0,0,29.26],[.1149,-.0615,32.2645],[-.1744,.1003,31.1633],north.slope(0.97,0,27.04)],
    {groups:[[0],[1,2,3]],caps:[{ring:[top,e,f,g,h,i,j],plane:[.0047,-.005,37.062]}]});
}

function longRow(plots) {
  const {point,slope,light}=frame(outline(266));
  function dormer(u,v,sign) {
    const p=(a,b)=>point(u+a*sign,v+b*sign);
    return {ring:[p(.64,0),p(.64,2.44),p(-.64,2.44),p(-.64,0)],
      plane:[0,0,35.65],dormer:true,gable:.47,tiled:true};
  }
  fit(plots,266,4,33.42,37.14,[
    [.2793,-.3417,35.289],[-.2875,.3515,39.1851],slope(-2,0,76.8),slope(2,0,-45.45),
    [.3487,-.4215,34.121],[-.2772,.368,37.955],slope(.43,0,34.7),slope(0,-.6,40.11),
    slope(.6,0,25.44),[0,0,33.75],slope(0,1.3,19.1)],
    {groups:[[0,1,2,6,7],[0,1,3],[4,5,8],[9,10]],caps:[
      ...[21.62,24.53,27.56,32.12,36.16].map(u=>dormer(u,.27,1)),
      ...[33.3,37.02].map(u=>dormer(u,8.94,-1)),drum(1.47,402.03,1.98,35.61)],
      panels:[light(27.5,8.25,.84,1.09),light(50.36,8.25,.7,.92)],
      adjoining:[contact(2,0,6.18,28.59),contact(3,0,4.92,32.22),contact(4,0,11.06,34.08)]});
}

function south(plots) {
  const [a,b,c,d,e,f]=outline(2844);
  const front=blend(a,b,.411), side=blend(b,c,.77), boundary=blend(e,d,.49);
  const join=blend(boundary,side,.664);
  const main=[a,front,join,boundary,e,f];
  fit(plots,2844,3,33.19,35.81,null,{parts:[
    {ring:main,edges:[0,-1,-1,3,4,5],windowSpan:{edge:3,start:0,end:1.9,above:36.4},eaves:33.19,ridge:35.81,
      planes:[[.4572,.4775,37.62],[-.4378,-.5092,33.77],[.4982,-.4591,39.68],
        frame(outline(2844)).slope(0,.71,33.36)],caps:[flue(16.24,474.68,35.52,.62)]},
    {ring:[front,b,side,join],edges:[0,1,-1,-1],eaves:29.96,ridge:33.43,
      planes:[shift([-.4765,.229,30.076],a,front),shift([.3814,-.3625,35.0254],a,front)]},
    {ring:[side,c,d,boundary],edges:[1,2,3,-1],windowSpan:{edge:3,start:0,end:0},eaves:25.04,ridge:25.57,planes:[shift([-.0837,.0734,24.169],a,side)]},
  ]});
  const roof=frame(outline(1198));
  fit(plots,1198,4,33.9,36.6,[[-.3272,.1715,34.03],[.3499,-.1787,38.987]],
    {panels:[roof.light(14.44,7.63,1.96,1.24),roof.light(11.62,7.64,1.94,1.23)],
      caps:[flue(21.54,494.92,36.11),flue(18.05,489.21,36.34,.62),flue(19.35,487.7,36.22,.71)]});
  const turn=frame(outline(1243));
  const planes=[[-.2551,-.2967,36.01],[.257,.287,36.94],[-.3336,.1676,34.06],[.3489,-.1764,38.93]];
  fit(plots,1243,4,34.03,36.46,planes.map(p=>shift(p,[39.8,508.3],outline(1243)[0])),{groups:[[0,1,2],[0,2,3]],
      panels:[turn.light(10.5,7.31,.62,1.25),turn.light(12.47,6.97,.72,1.22)],
      caps:[flue(26.65,512.16,36.66,.68),flue(29.04,510.43,36.75,.65)],adjoining:[contact(4,0,11.28,36.46)]});
}

export function alegriaRoofs(plots) {
  bend(plots);
  upper(plots);
  courtyard(plots);
  terraces(plots);
  halls(plots);
  longRow(plots);
  south(plots);
}
