// The 1873 centreline feeds plot generation. Change only the finished streets,
// as on the Calçada, so that a conjectural path cannot seed rows of houses.
const way = 'rua-martins-de-carvalho-1400';
const path = 'carreirinho-das-figueirinhas';
const stair = 'escadas-das-figueirinhas';
const spur = 'acesso-porta-nova';
const foot = [-174.1,-200.9];
const crest = [-173.5,-183.43];

export function figueirinhas(streets, year) {
  if (year < 1451 || year >= 1593 || !streets.some(s => s.id === way)) return streets;
  const row = streets.filter(s => ![path,stair,spur].includes(s.id)).map(s => {
    if (s.id === 'rua-da-porta-nova') {
      // Approach the western opening normal to the curtain and meet Corpo
      // de Deus at the head of the proposed stair, not beyond the street.
      return {...s, line:[...s.line.slice(0,3),[-172,-172],[-174.45,-177.3],crest],
        source:'Western approach via the suspected Crúzios gate to Corpo de Deus. Approximate, Alarcão 2022 fig. 46 and Anjinho figs. 18–19.'};
    }
    if (s.id !== way || year >= 1530) return s;
    const line = [...s.line.slice(0,5),foot];
    return {...s,line,to:1530,room:[0,-2.5,2.5,11,-2.5,2.5,14.9,-2.5,2.4,23.9,-2.5,2.5,94,-2.5,2.5,108,-1.7,1.7],
      source:'Rua das Figueirinhas up to the landing above the old garden. Alarcão 2022 pp. 123–125. Width inferred.'};
  });
  if (year < 1530) row.push({id:path,kind:'lane',width:1.15,line:[foot,[-168.1,-198.5],[-61.9,-218.7]],
    from:1451,to:1530,trust:'guess',source:'Single file path before the paving under Frei Brás. MS 175 cited by Alarcão 2022 pp. 123–124, fig. 46. Exact line, width and dates inferred.'});
  row.push({id:stair,kind:'steps',width:1.24,line:[[-179.5,-200.05],[-179.2,-197.3],[-167.9,-195.15],[-167.95,-193.55],[-181.3,-190.15],[-181.25,-188.45],[-173.6,-186.35],crest],
    from:1451,to:1593,trust:'guess',source:'Hypothetical link between Figueirinhas and Corpo de Deus. Alarcão 2022 p. 125 asks whether stairs and landings existed. Alignment, width, returns and date range are a model trial.'});
  row.push({id:spur,kind:'lane',width:2.1,line:[[-46.6,-166.9],[-45.7,-172.78],[-44.65,-179.65]],
    from:1451,to:1593,trust:'guess',source:'Short inferred approach from Couraça dos Apóstolos near João Jacinto to the eastern gate and subsequent breach. Anjinho figs. 17–18. No onward route assumed.'});
  return row;
}
