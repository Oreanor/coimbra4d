import type { GroundCut } from './groundCut.ts';

// The garden before house 2233 (1722649674, castilhoFronts606.ts), Rua Diogo Castilho, 2026. By the laser of 2024 it lies at 116 m, a metre under the walk,
// so that the foot of cut stone with its four cellar windows is seen over the fence (Street View of September 2026). The drawn land runs level from the walk to the wall.
/** Metres along the front from its eastern end, and how far out of it the garden goes; its ground, metres over the sea. */
export const GARDEN2233={a:-1.4,b:14.1,out:3.55,y:116.02} as const;
/** The same before 912 and, at both sides of its entrance, before 773: 1.7 and 1.2 m under the walk (ticket 1288). `top`: where the walls that hold the land round it end. */
export const GARDENS1288={1359023813:[{a:-.1,b:27.55,out:3.6,y:114.32,top:115.95}],2053739965:[{a:-.1,b:10.1,out:3.65,y:115.87,top:116.9},{a:15.5,b:27.5,out:3.65,y:115.87,top:116.95}]} as const;
export const castilhoCuts:readonly GroundCut[]=[{from:2026,to:9999,above:115.8,ring:[[490.5,-470.81],[475.47,-474.62],[476.4,-478.31],[491.43,-474.5]]},
  {from:2026,to:9999,above:114.1,ring:[[421.97,-508.97],[448.52,-501.23],[447.44,-497.53],[420.90,-505.27]]},
  {from:2026,to:9999,above:115.65,ring:[[503.17,-485.27],[513.00,-482.55],[511.96,-478.79],[502.13,-481.51]]},
  {from:2026,to:9999,above:115.65,ring:[[518.21,-481.11],[529.77,-477.91],[528.73,-474.15],[517.17,-477.35]]}];
