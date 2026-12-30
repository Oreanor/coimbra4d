// Travessa do Marmeleiro, 2026. CMC 2021/24 + DGT, class 6.
// Relative plane origins follow the front corner of each measured outline.
// See dossiers/today/travessa-do-marmeleiro/pass-125.md.
const rows={
  5123:[[-334.1,-293],[-337.8,-298],[-346.9,-289.4],[-343.7,-285.2]],
  6546:[[-358.8,-291.2],[-362.4,-289.4],[-356.9,-279.8],[-354.7,-281.6],[-355.1,-282.1],[-353.7,-283]],
  6771:[[-341.9,-280.2],[-344.2,-284.3],[-352.4,-279.3],[-349.6,-276.1]],
  6851:[[-344.2,-284.3],[-347.4,-287.5],[-355.1,-282.1],[-352.4,-279.3]],
  7400:[[-347.4,-287.5],[-351,-290.3],[-356,-286.2],[-353.7,-283]]
};

function light(x,z,w,d,ux,uz) {
  const across=[w*ux,w*uz],up=[d*uz,-d*ux];
  return {kind:'skylight',corner:[x-(across[0]+up[0])/2,z-(across[1]+up[1])/2],across,up};
}

function cover(id,left,right,start,end,height,detail) {
  const [[x,z],[a,b]]=rows[id], width=Math.hypot(a-x,b-z);
  const ux=(a-x)/width,uz=(b-z)/width;
  const at=(u,d)=>[x+ux*u+uz*d,z+uz*u-ux*d];
  return {ring:[at(right,start),at(right,end),at(left,end),at(left,start)],
    plane:[0,0,height],tiled:true,...detail};
}

export function marmeleiro(plots) {
  function add(id,floors,eaves,ridge,slopes,caps=[],panels=[],blindEdges) {
    const o=plots[id],ring=rows[id].slice();
    if(!o || o.cleared || o.ring.length!==ring.length ||
       !o.ring.every(([x,z])=>ring.some(([a,b])=>x===a&&z===b)))return;
    if(id===5123) {
      if(o.front?.profile?.eaves!==35.6 || o.front?.boxDormers?.[0]!==1)return;
    } else if(o.seen||o.front)return;
    // Keep the three T-junctions on the adjoining straight walls.
    const junction=[-353.7,-283.1],rear=[-355.8,-286.3],notch=[-354.7,-281.6];
    if(id===6546) {
      ring[3]=notch;
      ring[5]=junction;
      ring.push(rear);
    }
    if(id===6851) {
      ring.splice(3,0,notch);
      ring.splice(2,0,junction);
    }
    if(id===7400) {
      ring[2]=rear;
      ring[3]=junction;
    }
    const front={...o.front,from:2026,profile:{eaves,ridge,fullDepth:true,
      measured:{outline:ring,roof:{slopes,groups:[[0,1]],caps,panels}}}};
    if(blindEdges)front.blindEdges=blindEdges;
    // Keep the single upper opening after splitting off the shared wall.
    if(id===6546)front.sides={6:{ground:'ww',rows:['-j']}};
    if(id===5123) {
      delete front.boxDormers;
      delete front.dormerFinish;
    }
    plots[id]={...o,ring,edge:0,floors,front};
  }
  add(5123,4,33.98,38.2,[[.4201,-.3203,41.4997],[-.5287,.381,33.9803]],
    [cover(5123,1.77,3.76,1.88,4.52,37.05,{dormer:true,gable:.39})],
    [light(-339.65,-294.2,.65,.82,-.595,-.804),light(-337.78,-291.8,.65,.82,-.595,-.804),
      light(-343.9,-289.68,.78,.88,.595,.804),light(-342.85,-287.98,.76,.87,.595,.804),
      light(-341.56,-290.87,1.07,.83,.595,.804)]);

  // The return along 7400 is narrow and above the rear slope.
  add(6546,2,27.81,29.88,[[.1818,.2893,27.9582],[-.1767,-.3058,31.7519]],
    [{ring:[[-355.23,-282.13],[-354.26,-282.78],[-355.64,-284.04],[-356.62,-283.4]],
      plane:[0,0,30.5],tiled:true}],[],[4,5]);

  // The middle projects towards the lane beyond both low, tiled cheeks.
  add(6771,3,30.62,32.87,[[-.2904,.2112,30.8225],[.3301,-.2155,34.8801]],
    [cover(6771,.3,1.38,1.16,3.34,32.24,{}),
      cover(6771,1.38,2.61,.48,3.34,32.24,{dormer:true,gable:.45}),
      cover(6771,2.61,3.94,1.16,3.34,32.24,{})],
    [light(-350.45,-278.65,.73,.77,.489,.872)],[2,3]);
  add(6851,4,34.53,37.6,[[-.4184,.3098,34.5379],[.4167,-.3014,40.5934]],
    [{ring:[[-352.22,-283.28],[-351.97,-283.28],[-351.97,-283.53],[-352.22,-283.53]],
      plane:[0,0,36.98],chimney:true,inferred:true}],
    [light(-351.05,-282.5,.59,.63,.707,.707)],[1,2,3,5]);
  add(7400,2,27.64,30.45,[[-.3837,.2978,27.6419],[.4181,-.3633,33.404]],[],[],[2]);
}
