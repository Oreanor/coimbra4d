// The nursery walk and bank, LO-175360 ground returns. The outer strips
// taper below the coarse terrain outside the two ends of the greenhouse.
export const nurseryX=[72,76,101.5,104.5];
export const nurserySection=[
  [287,77.65],[289,77.63],[291.05,77.59],[295.25,77.48],
  [295.75,77.36],[296.25,77.18],[297.25,76.58],[298.25,76.03],
  [299.5,75.04],[300.5,74.38],[302,71]
] as const;

export function nurseryLevel(x:number,z:number) {
  if(x<nurseryX[0] || x>nurseryX[3] || z<nurserySection[0][0]) return null;
  for(let i=1;i<nurserySection.length;i++){
    const [b,h]=nurserySection[i];
    if(z>b) continue;
    const [a,y]=nurserySection[i-1];
    return y+(h-y)*(z-a)/(b-a)-Math.max(0,nurseryX[1]-x,(x-nurseryX[2])*4/3);
  }
  return null;
}

// Couraça de Lisboa 13. Coordinates along and out from the rear eave.
export const yard13 = {
  seed:580649868, x:-206.2, z:243.75, c:-5/Math.hypot(5,3.7), s:-3.7/Math.hypot(5,3.7),
  base:55.77, deck:58.22, gate:60.10, start:.92, run:.22, steps:23, landing:13,
  left:(v:number)=>-3.04+.09*Math.min(v,4.15), right:(v:number)=>3.04-.5*v
};

// Two measured surfaces and an estimated threshold towards the Travessa.
export function stair13(i:number) {
  const {base,deck,gate,steps,landing}=yard13;
  return i<=landing ? base+(deck-base)*i/landing : deck+(gate-deck)*(i-landing)/(steps-landing);
}

export function court13Level(x:number,z:number) {
  const {base,deck,gate,start,run,steps,left,right,c,s}=yard13;
  const u=(x-yard13.x)*c+(z-yard13.z)*s, v=(z-yard13.z)*c-(x-yard13.x)*s;
  if(v<0 || v>7.23 || u<left(v) || u>(v<=4.15?right(v):-1.57)) return null;
  if(u>=-1.57) return v<1.88?base:deck;
  if(v<start) return base;
  const i=1+Math.floor((v-start)/run);
  // Ease the outside landing into the coarser ground grid at the lane.
  return i<=steps ? stair13(i) : gate-.36*Math.max(0,v-6.45);
}

// The terrain grid interpolates across this enclosed yard. The cut ends
// under the retaining walls and the top landing, before the public lane.
export const court13Clip = `
  if (uCourtYear == 2026.0) {
    vec2 p13=place-FORUM_AT-vec2(${yard13.x},${yard13.z});
    if (dot(p13,p13)<54.0) {
      float a13=dot(p13,vec2(${yard13.c},${yard13.s}));
      float b13=dot(p13,vec2(${-yard13.s},${yard13.c}));
      if (b13>0.0 && b13<6.35 && a13 > -2.99+.09*min(b13,4.15)
          && a13 < (b13<4.09 ? 2.99-.5*b13 : -1.62)) discard;
    }
  }`;
