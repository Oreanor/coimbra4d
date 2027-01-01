// Wall colours read from street pictures of 2025 and 2026, by plot number: wall, then
// plinth where it differs. Sources: walls.md in the dossier of each street.
// Runs after the street modules and colours only fronts they have recorded.
const walls = {
  // Rua de Montarroio, downhill from 22.
  4466:['limeSand'], 3637:['rose'], 5395:['blue','limeTan'], 2214:['blue'], 5950:['limeFaint'], 3570:['limeFaint'],
  7023:['white'], 3505:['blue'], 3949:['limeWarm'], 3796:['yellow'], 3882:['yellow'], 3884:['yellow'], 4100:['yellow'],
  3265:['white'], 4477:['white'], 3508:['limeCream'], 3422:['limeTan'], 3019:['limeCream'], 7451:['white'],
  // Calcada de Santa Isabel, from the south end down to the convent.
  722:['blue'], 747:['brick'], 823:['blue'], 6744:['blue'], 6582:['blue'], 6542:['limeFaint'], 6160:['green'], 5781:['green'],
  5440:['green'], 5389:['white'], 3849:['limeGrey'], 3034:['pink'], 2289:['limeFaint'], 2508:['white'], 4647:['white'],
  5200:['limeCream'], 5267:['white'], 4585:['white'], 5557:['white'], 5174:['white'], 4558:['red'],
  4464:['red'], 5574:['yellow'], 4336:['yellow'], 4678:['white'], 4454:['white'], 6769:['white'], 6249:['white'], 6329:['white'],
  6847:['limeCream'],
  // Rua Carlos Alberto Pinto de Abreu, up from the river end.
  1752:['limeCream'], 3194:['limeCream'], 2962:['limeCream'], 1778:['limeCream'], 6622:['limeGrey'], 4120:['green'],
  1851:['brick'], 4664:['limeGrey'], 3843:['red'], 4303:['limeFaint'], 2506:['limeGrey'], 7329:['limeFaint'], 550:['azulejoLilac'], 546:['azulejoLilac'],
  1146:['limeFaint'], 7537:['white'], 2879:['white'], 3030:['white'], 4459:['limeFaint'], 6625:['white', 'limeSmoke'], 1011:['white'], 1625:['limeTan'],
  3982:['limeCream'], 2354:['pink'],
  // Rua das Parreiras: the north row from no. 1, then the blocks opposite.
  5372:['white', 'brick'], 5233:['rose'], 6095:['white'], 6105:['white'], 6469:['limeCream'], 6718:['plaster'], 5570:['ochre'],
  6905:['white'], 5038:['white'], 3092:['concrete'], 1058:['white'], 1364:['white'],
  1173:['white'], 1065:['white', 'limeCream'], 1264:['white', 'limeCream'],
  // Rua da Manutencao Militar, down from Rua de Saragoca: the south row, then the north one.
  3764:['white'], 5175:['yellow'], 4277:['blue'], 4308:['pink', 'white'], 4572:['limeGrey', 'red'], 4288:['limeFaint', 'limeTan'], 1571:['pink'], 5610:['pink'],
  7570:['white'], 6586:['blue'], 2816:['blue'], 3296:['limeTan'],
  // Travessa de Montarroio, up from Rua de Montarroio.
  7708:['white'], 7576:['limeCream'], 2420:['white'], 4256:['white'], 2974:['limeFaint'], 4441:['limeFaint'], 5680:['limeFaint'], 3167:['white'],
  4079:['plaster', 'white'], 3780:['yellow'],
  // Estrada das Lágrimas, the row of low houses.
  4297:['limeOld'], 4273:['limeGrey'], 4309:['limeFaint'], 4917:['plaster'], 5099:['limeFaint'], 5166:['limeFaint'], 5723:['blue'], 4314:['white'],
  // Rua da Feitoria dos Linhos, its west side.
  1278:['plaster'], 1453:['limeFaint'], 721:['rose'], 1694:['limeFaint'], 759:['limeOld'], 992:['yellow'], 3051:['limeSand'], 3172:['limeSand'],
  1748:['limeSand'],
  // The street of Santa Clara-a-Velha, above that row.
  2956:['white'], 2400:['limeOld'], 2194:['pillarStone'], 5655:['yellow'],
  // Avenida da Guarda Inglesa.
  112:['limeSmoke'], 529:['limeSmoke'], 296:['wall'],
  // Largo da Senhora da Esperança.
  5995:['limeOld'], 3231:['ochre'],
  // The lower end of Rua de Montarroio, its north side.
  7530:['limeFaint'], 7148:['white'], 6805:['white'], 6999:['pink'], 5695:['blue'], 5929:['plaster'], 7167:['ochre'], 6110:['white'],
  7370:['ochre'], 5898:['ochre'], 733:['white'],
  // Largo da Senhora da Esperança, its upper end.
  7721:['white'],
  // Couraça dos Apóstolos, its west side.
  3414:['white'], 6394:['yellow'], 4179:['white'], 4172:['green'], 6864:['limeOld'],
  // Calcada de Santa Isabel, the upper turn and its end.
  6079:['white'], 6323:['white'], 825:['blue'],
  // The foot of Rua da Figueira da Foz, and one house on Rua Joao de Ruao.
  4820:['white'], 5783:['blue'], 6513:['limeTan'], 6238:['limeOld'], 1637:['limeSand'],
  // Largo do Romal, off photographs of July and August 2025.
  7832:['white', 'limeCream'], 5336:['white'], 6225:['white', 'limeCream'], 7007:['limeOld', 'limeCream'],
  // Rua do Corvo, eastwards.
  6827:['limeCream', 'limeOld'], 5229:['limeOld'], 6612:['limeTan'], 4476:['limeSand', 'limeTan'], 6603:['limeCream'], 5756:['limeOld'],
  4205:['limeFaint'], 6250:['limeOld'], 3968:['limeOld'], 4189:['azulejo', 'limeCream'],
  // Rua Eduardo Coelho and Largo da Freiria.
  7614:['limeOld', 'limeCream'], 2797:['limeOld'], 5242:['limeOld'], 5614:['limeGrey', 'white'], 3913:['limeOld', 'limeCream'], 3535:['limeGrey'],
  5428:['limeOld'], 4088:['limeOld'], 7985:['limeCream'], 6604:['ochre', 'limeOld'],
  // Rua do Sargento-Mor.
  1425:['limeGrey', 'limeOld'], 6132:['red'], 3479:['white'], 1303:['limeSmoke'],
  // Between Travessa dos Gatos and Rua do Sargento-Mor.
  5315:['white'], 5772:['white'], 5176:['white'], 6006:['white'], 5565:['white'], 6506:['white', 'limeFaint'],
  // Rua das Ras.
  7170:['limeSmoke', 'limeGrey'], 6126:['limeFaint'],
  // Travessa das Canivetas.
  2763:['white', 'limeSmoke'], 3201:['limeCream'],
  // Rua da Fornalhinha, the south row.
  6686:['white'], 6863:['green'], 7161:['limeCream'],
  // Rua do Almoxarife, the east row.
  4210:['limeOld'], 7232:['limeOld'], 6088:['limeOld'],
  // Rua das Azeiteiras.
  7264:['pink'], 6451:['limeOld'], 6941:['limeOld'],
  // Beco da Boa União.
  6551:['limeGrey'],
  // Rua dos Esteireiros.
  495:['pink'], 4976:['limeAsh', 'limeDark'], 7108:['limeCream'], 5129:['limeOld'], 5101:['limeSand'],
  // Beco dos Prazeres.
  7950:['white'],
  // Rua Ferreira Borges.
  4429:['limeFaint'], 3777:['yellow'],
  // Beco da Amoreira.
  7440:['white', 'limeDark'], 7025:['white', 'limeDark'], 4939:['limeOld', 'limeDark'], 7137:['pink'], 6666:['limeOld'], 4564:['white', 'yellow'],
  7452:['white'], 7569:['white'], 7244:['limeCream'],
  // Single houses left over between the streets above.
  6351:['white'], 1212:['yellow'], 5984:['limeCream'], 7672:['limeFaint'], 7945:['limeCream'], 2920:['limeCream'], 4988:['white', 'ochre'],
  6365:['blue'], 7111:['white'], 7332:['white'], 7242:['white'], 2909:['limeGrey'], 7918:['white'], 3959:['yellow'],
  3498:['white'], 4709:['white'], 6478:['limeCream'], 4974:['white'], 8017:['limeFaint'],
  4892:['white'], 2397:['limeFaint'], 4226:['white'], 4765:['limeFaint'], 5747:['limeCream'], 6735:['limeFaint'], 1495:['white'],
};

const painted = (front, [wall, plinth = wall]) =>
  front?.from === 2026 && !front.wall ? {...front, wall, plinth} : undefined;

/** Colours the fronts recorded with the plots, by plot number. */
export function wallColours(plots) {
  for (const [no, colours] of Object.entries(walls)) {
    const front = painted(plots[no]?.front, colours);
    if (front) plots[no] = {...plots[no], front};
  }
}

/** Colours the fronts that present() gives to houses already built, those of a roof survey without a year too. Pass houses by seed and the seed of a plot number. */
export function builtWallColours(lots, seedOf) {
  for (const [no, colours] of Object.entries(walls)) {
    const h = lots.get(seedOf(Number(no))), [wall, plinth = wall] = colours;
    if (h?.front && !h.front.wall && (h.front.from ?? 2026) === 2026) h.front = {...h.front, wall, plinth};
  }
}

/** Every plot number of the table with its wall colour. */
export const wallTable = () => Object.entries(walls).map(([no, [wall]]) => [Number(no), wall]);
