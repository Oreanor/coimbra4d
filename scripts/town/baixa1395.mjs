// Surface and block hypotheses for one date, after both adjacent surveys.
import { adro, calcada } from './historicStreets1500.mjs';
import { atCorner } from './details1500.mjs';
import { hospiceLot } from './calcada.mjs';
import { fitted } from './widths.mjs';
import { drawnGround } from './ground.mjs';
import { sampleWalls } from './medievalWalls.mjs';
import { MeshKit } from '../../lib/town/build.ts';
import { doorways } from '../../lib/town/houses.ts';

// Alarcão 2009, pp. 214–215, figs. 2–3. One churchyard around the
// south-east end, not the later subdivision. The west edge is conjectural.
// The fifth lot would close the Santa Cruz approach at (-272,-179).
// Augusto pp. 125, 134: ruined lot between Praça and Calçada by
// Almedina. The side of the block is known, the particular plot is not.
const openGround = new Set([
  146139462, 2043758337, 1077285212, 13159268, 1129266427, 1532000000,
  // Augusto pp. 98–101 and 136–137. Break up the otherwise continuous
  // later rows. The number and locations of vacant lots are inferred.
  138481136, 1532000001, 1532000002, // east of Calçada, south of the arch
  621900518, // west of the fair, before the regular building line
  916084493, 1996937713, // conjectural later shop and generated house in the gate court
]);
export const keepPlot1395 = h => !openGround.has(h.seed);

// The new Jewry was one closed street, today's Rua Nova. Loureiro, Toponímia II, pp. 166-171:
// the Porta Mourisca at its mouth on Rua Direita (deeds of 1322-1513, the last in the past tense)
// and a gate at the east end towards Santa Justa (1491). Their form is not described anywhere.
// Metres along the axis of the street from its east end, and across it (the north side is above zero).
const jewry = (along, across) => [+(-339.6 - .7684*along - .64*across).toFixed(2), +(-272.5 + .64*along - .7684*across).toFixed(2)];
const JEWRY = 'Loureiro, Toponímia de Coimbra II, pp. 166-171. ';
const jewryWall = (id, line, height, thick, note, gate) => ({
  id:'judiaria-nova-'+id, site:'judiaria-nova', kind:'garden', from:1395, to:1396, trust:'guess',
  line:line.map(p => jewry(...p)), height, thick, teeth:false, face:'white', towers:[],
  gates: gate === undefined ? [] : [{ id:'judiaria-nova-'+id+'-gate', at:jewry(gate, 0), width:1.9, height:2.6, arch:'round' }],
  source:JEWRY+note });
export const jewryWalls1395 = [
  jewryWall('west', [[43.2,-1.6],[43.2,1.6]], 3.6, .6, 'The Porta Mourisca at the mouth of the street on Rua Direita. Size and form are guesses.', 43.2),
  jewryWall('east', [[.5,-1.34],[.5,1.6]], 3.4, .6, 'The gate that shut the east end towards Santa Justa, deed of 1491. Size and form are guesses.', .5),
  // Between the houses the closed quarter needs yard walls: their line follows from the plots alone.
  ...[[[.5,1.5],[9.7,1.5]], [[17,1],[20.4,1.1]], [[26,.8],[30.7,.7]],
    [[4.3,-1.5],[12.2,-1.5]], [[16.7,-1.5],[24.6,-1.5],[24.6,-4.3]], [[29.2,-4.3],[29.2,-1.5],[37.6,-1.5]],
  ].map((line, i) => jewryWall('yard-'+(i+1), line, 2.2, .4, 'The quarter was closed. Walls across the gaps between the houses are a guess.')),
];

// Use only the gate court beside the arch. The 1373 works order
// does not describe the entire later circuit or its towers. See O Instituto
// 88, pp. 213–215, 218. Keep the two dates independent of one another.
export function gateWalls1395(walls) {
  const flank = (side, line, level) => ({
    id:'barbican-almedina-'+side+'-1395', site:'town-wall', kind:'town',
    from:1395, to:1396, trust:'guess', line, level, height:4.2, thick:1.5,
    teeth:false, towers:[], gates:[],
    source:'Dias Urbano, O Instituto 88 pp. 213–215, 217–219. Quadrangular gate court hypothesis. The returns to the inner wall and heights are inferred.',
  });
  return [...walls,
    // The front of the court is the barbican itself (data/walls.json): here only its returns.
    flank('north',[[-256.45,10.6],[-269.6,8.5]],[38.3,34.4]),
    flank('south',[[-273,33.5],[-262.9,31.9]],[33,35.6]),
    ...jewryWalls1395,
  ];
}

// The row on columns before the churchyard of Santa Cruz (lib/town/anteportas.ts, ticket 1138). Number, width and depth are guesses, so they are written down here:
// the generator lays the free ground out anew with every change beside it, and the row was lost with its house numbers.
const rowOnPosts = [
  { seed:1238690924, kind:'house', at:[-309.16,-199], w:8.05, d:10.04, joined:[false,true], outline:[[-308.73,-195],[-309.6,-203],[-319.57,-201.92],[-318.71,-193.92]] },
  { seed:1088325872, kind:'shop', at:[-309.84,-205.25], w:4.53, d:8.58, joined:[true,true], outline:[[-309.6,-203],[-310.08,-207.5],[-318.61,-206.57],[-318.13,-202.07]] },
  { seed:1394900686, kind:'shop', at:[-310.43,-210.75], w:6.54, d:9.55, joined:[true,false], outline:[[-310.08,-207.5],[-310.78,-214],[-320.22,-216.2],[-319.71,-206.46]] },
].map(h => ({ ...h, turn:83.8, floors:2 }));
const underRow = new Set([1238690924, 1169395068, 1350655349, 2143089534]);

// 1395 grant + 1444 abuttals (Augusto pp. 96–97, 134, 136). One
// possible order from north to south: stair, through house, ruined
// plot, merchant's house. Neither the side nor the widths are recorded.
export function marketPlots1395(plots, ground) {
  const drawn = drawnGround(ground);
  const cm = x => Math.round(x*100)/100;
  function seat(h) {
    const [x,z] = h.at;
    const floor = cm(drawn(x,z)+.14);
    return sampleWalls({ ...h, floor, foot: cm(Math.min(floor, ...h.outline.map(p=>drawn(...p)))), fitEntry:true }, drawn);
  }
  // Keep the street corners. Allow small open backs inside the block
  // towards the gate (Trindade fig. 1 and p. 147, a later analogy).
  function yard(h, back) {
    const outline = [...h.outline.slice(0,2), ...back];
    const a = h.turn*Math.PI/180;
    const d = cm(Math.max(...back.map(([x,z])=>(h.at[0]-x)*Math.sin(a)+(z-h.at[1])*Math.cos(a))));
    return sampleWalls({ ...h, outline, d }, drawn);
  }
  return [...plots.filter(h => keepPlot1395(h) && !underRow.has(h.seed)), ...rowOnPosts].map(h=>{
    if (rowOnPosts.some(r => r.seed === h.seed)) return seat(h);
    switch (h.seed) {
      case 268374679: {
        // Visconde da Luz (1081). The 1500 floor no longer carries back
        // to this slope. Use the actual door on the 1395 terrain.
        const doors = doorways(new MeshKit(), h, 1395, ground).filter(d => d.front && d.steps);
        if (doors.length !== 1) throw new Error('1395/268374679: review the entrance');
        const floor = cm(drawn(doors[0].x, doors[0].z) + .12);
        return sampleWalls({ ...h, floor, foot: Math.min(h.foot, floor) }, drawn);
      }
      case 428547559:
        // The small hypothetical shop faced the gate across the stair.
        // Retain a house on the south return, with a second entrance uphill.
        return seat({ ...h, at:[-303.39,23.95], turn:270, w:3, d:12.59,
          outline:[[-303.39,22.45],[-303.39,25.45],[-290.8,25.45],[-290.8,22.45]],
          joined:[false,false], open:[2], kind:'house' });
      // The hospice of S. Gião at the corner, written of from 1290 to 1504 (data/praca-1500.json), takes the place of a made-up house.
      case 1108261631: return hospiceLot(ground);
      case 1115480296: return { ...h, joined:[true,true] };
      case 825587421: return { ...h, joined:[false,true], fitEntry:true };
      case 1532000003: return { ...h, joined:[false,true] };
      case 790201706: return { ...h, kind:'house', floors:2 }; // no evidence for a private tower here
      case 1252239254: return yard(h,[[-273.2,9.3],[-272.65,5.51]]);
      case 1124919313: return yard(h,[[-273.8,13.84],[-273.2,9.3]]);
      case 2072014029: return yard({ ...h, open:[[3,.6,5.5]] },[[-276.35,32.2],[-275.1,24.64]]);
      case 1675513216: return yard(h,[[-273.24,41.3],[-276.35,32.2]]);
      case 1042309137:
      case 1398604312: {
        // Recess two front walls without extending either plot into the
        // block behind it. The returns facing the vacant lot are exposed.
        const north = h.seed === 1042309137;
        const setback = north ? 1.15 : 2.05;
        const a = h.turn*Math.PI/180, dx = Math.sin(a), dz = -Math.cos(a);
        const at = [cm(h.at[0]-dx*setback),cm(h.at[1]-dz*setback)];
        const d = cm(h.d-setback);
        const point = (side,back) => [at[0]-dz*side*h.w/2-dx*back,at[1]+dx*side*h.w/2-dz*back];
        return seat({ ...h, at, d, joined:[!north,north],
          outline:[point(1,0),point(-1,0),point(-1,d),point(1,d)] });
      }
      default: return h;
    }
  });
}

// The modern diagonal cut through Santiago is absent. The rear corner
// of the neighbouring inferred plot would penetrate the central apse.
// Retain the street line and the shared north gable. Only the rear
// corner and depth of this irregular lot are conjectural adjustments.
export function besideSantiago1395(h) {
  if (h.seed !== 1747960580 || h.outline?.length !== 4) return h;
  const [a,b,c,d] = h.outline;
  if (d[0] > -285) return h;
  return { ...h, outline: [a,b,c,[-284.59,-48.39]] };
}

export function baixa1395(streets, houses) {
  const result = streets.map(s => {
    switch (s.id) {
      case 'escadas-de-sao-bartolomeu-1300':
        return { ...s, kind:'lane', trust:'restored',
          source:'Augusto pp. 63–65, 97. Lane from São Bartolomeu to Rua dos Francos. Approximate alignment.' };
      case 'praca-do-comercio-1377':
        // The narrow entrance to Santiago predates the 1396 enlargement.
        // Neither the regular west frontage nor the southern extension to
        // São Bartolomeu can be inferred from the modern plan (Augusto 136–137).
        return { ...s, trust: 'guess', source: 'Augusto 2013 pp. 125–127, 134, 136–137. Praça in 1395 before the 1396 grant. Edges inferred between plots.',
          line: [[-326,-26],[-322,-28.3],[-317,-31],[-309.6,-30.5],[-306.8,-19],[-303.5,0],
            [-303.6,17],[-303.6,22],[-303.9,32],[-304.8,42],[-304.5,49.8],[-311,51],
            [-316,51.8],[-321,50],[-324,34],[-326,19],[-327.5,8],[-328.1,-4],[-330,-20]] };
      case 'rua-ferreira-borges-1392':
        // Fit the estimated broad street between this year's houses.
        return calcada(s, houses);
      case 'adro-de-baixo-1150':
        return adro(s);
      case 'praca-8-de-maio-1131':
        return atCorner(s);
      case 'rua-da-sota-1300': {
        // Stay above the water and turn up the bank before reaching the
        // landing. The wooden bypass mentioned in 1515 is not assumed.
        const line = [...s.line.slice(0, -1), [-366,176], [-356,175], [-343,176], [-335,178], [-327.2,180.4]];
        return { ...s, line, source: s.source + ' / conjectural bank approach to Portagem' };
      }
      case 'rua-visconde-da-luz-1210': {
        // Augusto pp. 101–102: keep the winding, narrower street. Fit
        // the actual open ground rather than importing 1500 shop fronts.
        const line = [...s.line.slice(0,3),[-282.3,-76],[-284,-94],[-284.4,-101],[-286,-110],...s.line.slice(4)];
        const [road] = fitted([{...s, line}], houses, 1395);
        // Keep a margin along the house corners between sampling stations.
        if (road.room) road.room = road.room.map((x, i) => i%3 ? +(x-Math.sign(x)*.14).toFixed(2) : x);
        return road;
      }
      default: return s;
    }
  });
  result.push({
    id: 'adro-sao-bartolomeu-1395', from: 1395, to: 1396, kind: 'square', width: 0, trust: 'guess',
    source: 'Alarcão 2009, pp. 214–215, figs. 2–3. Extent of the undivided adro is conjectural.',
    line: [[-359,95],[-352,93],[-345,88.5],[-340,102],[-325,97.6],[-322,102],[-325,106],
      [-330,105],[-336,110],[-344.4,109.5],[-349.4,102.8],[-356.7,102.8],[-359,101]],
  });
  // The royal grant dated 1396 still distinguishes the door of the
  // adro from the Praça. Share an edge without guessing a full enclosure.
  const market = result.find(s => s.id === 'praca-do-comercio-1377');
  if (market) result.push({
    id:'escada-porta-almedina-1395', from:1395, to:1396, kind:'steps', width:2.45, trust:'guess',
    source:'Augusto pp. 96–97, 134, 154. Stair named in 1354, probably opposite the barbican. Alignment and width inferred.',
    line:[[-304,20.92],[-290.6,20.95],[-285.8,20.8]],
  });
  if (market) result.push({
    id: 'adro-sao-tiago-1395', from: 1395, kind: 'square', width: 0, trust: 'guess',
    source: 'Augusto pp. 78–79, 125. Western churchyard by the steps. Perimeter conjectural.',
    line: [[-325,-34.5],[-326.5,-45],[-321,-49],[-315.5,-48],[-310.6,-33.5],
      ...market.line.slice(1,4).reverse(),[-325,-28.5]],
  });
  return result;
}
