import type { P } from './city.ts';
import { on } from './azevedo601.ts';
import { plan } from './surveyKit.ts';

// Outlines of Rua da Misericórdia that its bodies and its fronts share, ticket 598. Metres along the first wall and into the plot.
/** The garage of nº 3, flush with the front of the block beside it. */
export const block6485=(o:readonly P[]):P[]=>{ const s=plan([...o]); return [s.at(-5.05,0),s.at(-.02,0),on(s,o[3],o[0],'n',5.4),s.at(-5.05,5.4)]; };
/** nº 1A above its terrace. */
export const main2840=(o:readonly P[]):P[]=>{ const s=plan([...o]); return [o[0],o[1],o[2],o[3],on(s,o[3],o[4],'n',4.9),s.at(-.15,4.9),o[5]]; };
/** The new building of brick, without the room that hangs over its front. */
export const main3382=(o:readonly P[]):P[]=>{ const s=plan([...o]); return [s.at(.95,.6),s.at(10.85,.6),s.at(10.85,9.8),s.at(.95,9.8)]; };
/** The corner house stands 5 degrees off the line of the map: its own axes, off the laser, the air photograph and the corners seen from three sides. Metres north along the street wall and west into the plot. */
export const axes8481=(o:readonly P[])=>{ const s=plan([...o]), at=(a:number,b:number):P=>s.at(a*.9961-b*.0882,.1+a*.0882+b*.9961); return plan([at(0,0),at(20,0),at(20,20),at(0,20)]); };
/** Its two upper floors inside the loggias: what hangs over them is drawn with the front. */
const MAIN:readonly P[]=[[3.08,4.4],[9.05,4.4],[9.05,1.1],[17.2,1.1],[17.2,9.5],[15.35,9.5],[15.35,15.6],[3.08,15.6]];
export const main8481=(o:readonly P[]):P[]=>{ const s=axes8481(o); return MAIN.map(p=>s.at(...p)); };
/** Its base between the street wall and the edge of the terrace, which reaches the corner of the drive. */
export const CORNER8481:P=[-377.4,-784.85];
export const yard8481=(o:readonly P[]):P[]=>{ const s=axes8481(o); return [...([[0,0],[15.86,0],[15.86,1.1],[9.05,1.1],[9.05,4.4],[3.08,4.4],[3.08,7.88],[2.05,7.88],[2.05,17.35]] as P[]).map(p=>s.at(...p)),CORNER8481]; };
/** nº 1: the laser puts its front 0.8 m behind the line of the map and its back 1.9 m beyond it. The left bay stands back a little more. */
export const front3356=(o:readonly P[]):{main:P[];wing:P[]}=>{ const s=plan([...o]), a=s.at(-.15,.8), b=s.at(-.15,15.9), c=s.at(-.15,1.7); return {main:[a,s.at(5.65,.8),s.at(5.15,15.9),b,c],wing:[c,b,s.at(-4.3,15.8),s.at(-3.55,1.6)]}; };
