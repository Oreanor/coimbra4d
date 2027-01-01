// West porch, relative to the cathedral datum. Keep the 1934 survey
// and the seven older treads common to the rendered and walked stair.
/** The sill of the west door over the sea: both flights and the merlons in the points of the survey of 2024 (dossiers/se-velha-brief.md). */
export const SE_SILL = 64.2;
export const STEPS_1934: readonly (readonly [number, number])[] = [[0.13, 0], [0.5, -0.22], [0.87, -0.45], [1.24, -0.67], [1.61, -0.88], [1.98, -1.1], [2.35, -1.32], [2.72, -1.55], [3.65, -1.75], [4.02, -1.95], [4.39, -2.17], [4.76, -2.38], [5.13, -2.6], [5.5, -2.83], [5.87, -3.05]];
export const terraceSteps = Array.from({length:7},(_,i)=>({
  half:2.65+.35*i, out:.35+.35*i, y:-1.1*i/7,
}));

// The plan records eleven steps, but no survey of the forecourt height.
// Carry the remaining difference in the paving below the flight.
export function greatFoot(u:number,v:number,top:number) {
  const d=Math.max(0,-5.2-u,u-6.1,v-13.43,9.8-v);
  return top-11*.21-.30*d-.30*Math.max(0,d-2);
}

// At the lower end of the apron the ground can be several risers
// below the outer corner. Stop the return as soon as it meets the bank.
export const RETURN_RISE=.21;
export const RETURN_LIMIT=20;
// Until 1498 the council's house stood close against the north side of the porch, and
// a note on a tomb of 1222 puts the steps on the side of the bell tower, the south
// (Alarcão 2008, pp. 123-127). So the north side is closed by a parapet. Its form is a guess.
export const porchReturns=(side:number,early:boolean)=>!early || side>0;
export const PORCH_PARAPET={high:.9,thick:.28};
// At the lower end of the medieval porch use slightly taller risers
// on the steep crossfall rather than projecting further into the square.
export function returnDrop(j:number,early:boolean){
  return RETURN_RISE*j+(early ? .02*Math.max(0,j-10):0);
}
export function returnWidth(height:number,ground:(offset:number)=>number,early=false){
  const gap=height-ground(0);
  if(gap<=.21||(!early && gap>=14*RETURN_RISE))return 0;
  let steps=1;
  while(steps<(early?RETURN_LIMIT:16) && height-returnDrop(steps,early)>ground(RETURN_RUN*steps)+.13)steps++;
  return steps;
}

// Mitre the side returns. A square grid of blocks put two risers at
// one corner and let a diagonal stride drop 42 cm in a single frame.
export const RETURN_RUN=.34;
export function returnCourse(offset:number,v:number,from:number,to:number){
  return Math.max(0,Math.ceil(offset/RETURN_RUN-(to-v)/(to-from)));
}
export function returnPolygon(j:number,from:number,to:number):readonly (readonly [number,number])[]{
  const a=j*RETURN_RUN,b=a+RETURN_RUN;
  return j ? [[a,from],[b,from],[a,to],[a-RETURN_RUN,to]] : [[0,from],[b,from],[0,to]];
}

// The west stair projects beyond the recessed facade. Turn the
// exposed courses back down towards the two recesses behind the porch.
export const BACK_RUN=.18;
export function backCourse(offset:number,v:number) {
  return Math.floor(offset/RETURN_RUN-v/BACK_RUN);
}
export function backPolygon(j:number):readonly (readonly [number,number])[]{
  const a=j*RETURN_RUN,b=(j+1)*RETURN_RUN;
  return j===0 ? [[0,0],[0,-BACK_RUN],[b,0]] :
    [[a,0],[0,-j*BACK_RUN],[0,-(j+1)*BACK_RUN],[b,0]];
}
