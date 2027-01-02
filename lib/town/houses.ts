import { FLOOR_SLACK, ROUNDED, onFloor, settledFloor } from './sameFloor.ts';
import { REAR_EAVES } from './rearEaves.ts';
import { inRing } from '../../src/geometry/planar.ts';
import { travessaVelha, velhaAttic } from './travessaVelha112.ts';
import { maioAttic, maioPlot } from './maio120.ts';
import { maio1934, maio1934Plot } from './maio1934.ts';
import { maio1960, maio1960Plot } from './maio1960.ts';
import { cafe1960Plot, largo1960, largo1960Plot } from './largo1960.ts';
import { comercio1960, comercio1960Plot } from './comercio1960.ts';
import { borges1960, borges1960Plot } from './borges1960.ts';
import { seVelha1960, seVelha1960Plot } from './seVelha1960.ts';
import { regras1960, regras1960Plot } from './regras1960.ts';
import { seVelha1873, seVelha1873Plot } from './seVelha1873.ts';
import { seVelha2026, seVelha2026Plot } from './seVelha2026.ts';
import { borgesOriel } from './borgesOriel.ts';
import { sansao1777 } from './sansao1777.ts';
import { like1934 } from './like1934.ts';
import { cabreiraAttic, cabreiraRear } from './cabreira44.ts';
import { across, courtyardBase, houseLook, pick, STAIR } from '../architecture/builders.ts';
import { bayAt, facadeBays } from '../architecture/styles.ts';
import { featuresOf, jambWidth, madeIn, styleOf, profiles, type Style } from '../../cities/architecture.ts';
import { dice } from './dice.ts';
import { nortePlot, norteYear } from './monuments/seNorte.ts';
import { matosoYard, matosoWing, matosoShed } from './matosoYard.ts';
import { isUpperPasso, upperPasso } from './passos.ts';
import { arena, isArena, stadiumPlot, stadiumTrim } from './guardaInglesa.ts';
import { terraceDetails, terraceOpenings, terracePlot } from './guardaTerraces.ts';
import { esteireirosLook, esteireirosPlot } from './esteireiros.ts';
import { collectorCylinders, ruaEsteireirosOpenings, ruaEsteireirosPlot } from './ruaEsteireiros.ts';
import { sotaOpenings, sotaPlot } from './sotaStreet.ts';
import { storeFront, storeTrim } from './claraStores.ts';
import { firstPasso, houseByFirstPasso, isFirstPasso } from './firstPasso.ts';
import { esperancaFrame, esperancaLook, esperancaShed } from './esperancaFronts.ts';
import { esperancaCanopy, isEsperancaCanopy } from './esperanca579.ts';
import { isIsabelRuin, isabelRuin } from './isabelRuins.ts';
import { isabelThresholds } from './isabelThresholds.ts';
import { cutNorte, drawNorte } from './monuments/seNorteMesh.ts';
import * as THREE from 'three';
import { privatePlan } from './altaPrivate.ts';
import { openLeaves, privateEntry } from './altaPrivateMesh.ts';
import { ferreiraRear, ferreiraTerrace } from './ferreiraBorges.ts';
import { chiadoFront, chiadoNeighbour } from './chiado.ts';
import { bankFront, bankLook } from './borgesBank.ts';
import { borgesYard, yardBeside } from './borgesYard.ts';
import { cornerGable, cornerLook, openEaves } from './borgesCorner.ts';
import { navarroDetails, navarroWing } from './navarro.ts';
import { navarro1960, navarro1960Plot } from './navarro1960.ts';
import { navarro1934, navarro1934Plot } from './navarro1934.ts';
import { bandeira1960, bandeira1960Plot } from './bandeira1960.ts';
import { braganca1176, flushTiles } from './braganca1176.ts';
import { navarroVillas } from './navarroVillas.ts';
import { nazareth223 } from './nazareth223.ts';
import { largoBalcony, largoDetails, largoPlot } from './largoPortagem.ts';
import { baixoFront, baixoPark, baixoPlot } from './baixo.ts';
import { bastosPina, isBastosPina } from './bastosPina.ts';
import { isRaulLino, raulLino } from './raulLino.ts';
import { casaDaNau, isCasaDaNau } from './casaDaNau.ts';
import { withRoofDetails } from './roofDetails.ts';
import { between, drawEaveCornice, drawEaveLips, eaveLips, freeWalls } from './eaveLips.ts';
import { alongSides, drawRoofCaps, roofSeams, withoutGaps } from './roofCaps.ts';
import { carriesOn, layTiles } from './roofTiles.ts';
import { footbridge, isFootbridge, withUndercroft } from './undercroft.ts';
import { fabricaMiranda, isFabricaMiranda } from './fabricaMiranda.ts';
import { fabricaIdeal, isFabricaIdeal } from './fabricaIdeal.ts';
import { isWaterTower, waterTower } from './waterTower.ts';
import { casaLimas, isCasaLimas } from './casaLimas.ts';
import { vilaMarini, isVilaMarini } from './vilaMarini.ts';
import { manutencaoOld, isManutencaoOld } from './manutencaoMilitar.ts';
import { correiosMores, isCorreiosMores } from './correiosMores.ts';
import { CORREIOS_COURT, CORREIOS_NEXT } from './correiosLevels.ts';
import { drawInesCanopy, inesCanopy, inesCover, inesFront, inesPlot } from './ines.ts';
import { simaoCourt, simaoPlot, simaoStacks } from './simao.ts';
import { loucaHall, loucaPlot, loucaShopRoof, loucaSquare, loucaLantern } from './louca.ts';
import { nogueiraCourt, nogueiraProps, nogueiraRim, nogueiraRoof } from './nogueira.ts';
import { almedinaLook, almedinaTrim } from './arcoAlmedina.ts';
import { byTheSquare, landByTheSquare } from './almedinaSquare.ts';
import { almedinaFronts, isAlmedinaFront } from './almedinaFronts.ts';
import { isYellow, yellowFront, yellowPlot } from './almedinaStair.ts';
import { quebraLantern, quebraLook } from './quebraCostas.ts';
import { velhaCorner } from './velhaCorner.ts';
import { cabidoLook, cabidoOculi } from './cabido.ts';
import { cabidoPlot, cabidoTerrace, cabidoWing } from './cabidoPlots.ts';
import { carquejaLook } from './carqueja.ts';
import { couracaLook, drawCourt13 } from './couraca.ts';
import { arcoGarden, arcoPlot } from './arcoTraicao.ts';
import { colegioBend, colegioStreet } from './colegioNovoStreet.ts';
import { yard13 } from './couracaLevels.ts';
import { salvador, salvadorApproach, salvadorGarden, salvadorLanding, salvadorVestry } from './saoSalvador.ts';
import { loureiro, loureiroRoof } from './loureiro.ts';
import { jacinto, jacintoRoof } from './joaoJacinto.ts';
import { jacintoSurvey, jacintoFaces, jacintoPergola } from './jacintoSurvey.ts';
import { bacalhauCourt, drawBacalhauCourt, bacalhauSurvey, bacalhauFront } from './bacalhau.ts';
import { caisSurvey, caisWing, caisFrame } from './cais.ts';
import { fanadoSurvey, fanadoWing, fanadoRoof } from './fanado.ts';
import { marcosSurvey, marcosWing } from './marcos.ts';
import { estrelaBlock } from './estrelaBlock.ts';
import { norte, norteCourt } from './norte.ts';
import { bellYard, isBellRange } from './bellYard.ts';
import { cancaoStage, isCancaoStage } from './cancaoStage.ts';
import { matematicaDress, matematicaReturn } from './travessaMatematica.ts';
import { trindadeLook, trindadeRail, trindadeTrim } from './trindadeLane.ts';
import { cristovao, cristovaoStreet } from './cristovao.ts';
import { ilha } from './ilha.ts';
import { flores483 } from './flores483.ts';
import { castro479, castro479House } from './castro479.ts';
import { manuel512, manuel512House } from './manuel512.ts';
import { mendes518, mendes518House } from './mendes518.ts';
import { pais520, pais520House } from './pais520.ts';
import { hotelCanopy, isHotelCanopy, machado529, machado529House } from './machado529.ts';
import { forno534, forno534House, isForno534Open } from './forno534.ts';
import { constantino535, constantino535House } from './constantino535.ts';
import { isYardGate, venancio545, venancio545House, yardGate } from './venancio545.ts';
import { gardenWalls } from './gardens1149.ts';
import { isTerrace551, nova551, nova551House, terrace551 } from './novaAlmeida551.ts';
import { lane552, lane552House } from './milagreLane552.ts';
import { isMilagreCanopy, milagreCanopy } from './milagreYards.ts';
import { campos559, campos559House } from './camposContente559.ts';
import { camilo651, camilo651House } from './camilo651.ts';
import { marnoco662, marnoco662House } from './marnoco662.ts';
import { machado613, machado613House } from './machado613.ts';
import { isPetrolCanopy, lousa553, lousa553House, petrolCanopy } from './lousa553.ts';
import { saragoca510, saragoca510House } from './saragoca510.ts';
import { montarroio506, montarroio506House } from './montarroio506.ts';
import { neoarabe1107, neoarabe1107House } from './neoarabe1107.ts';
import { yardDoor, yardLeaf } from './yardDoor.ts';
import { carrington524, carrington524House } from './carrington524.ts';
import { aveiro546, aveiro546House } from './aveiro546.ts';
import { infante550, infante550House } from './infante550.ts';
import { herculano561, herculano561House } from './herculano561.ts';
import { morDias519, morDias519House } from './morDias519.ts';
import { milagre547, milagre547House } from './milagre547.ts';
import { beira548, beira548House } from './beira548.ts';
import { rosas568, rosas568House } from './rosas568.ts';
import { dias517, dias517House } from './dias517.ts';
import { raposo525, raposo525House } from './raposo525.ts';
import { azevedo601, azevedo601House } from './azevedo601.ts';
import { branquinho599, branquinho599House } from './branquinho599.ts';
import { balbino576, balbino576House } from './balbino576.ts';
import { santaComba567, santaComba567House } from './santaComba567.ts';
import { marcoPreto1367, marcoPreto1367House } from './marcoPreto1367.ts';
import { herculano560, herculano560House } from './herculano560.ts';
import { urbano574, urbano574House } from './urbano574.ts';
import { henriques621, henriques621House } from './henriques621.ts';
import { monteiro612, monteiro612House } from './monteiro612.ts';
import { conchada582, conchada582House } from './conchada582.ts';
import { conchada557, conchada557House } from './conchada557.ts';
import { pita563, pita563House } from './pita563.ts';
import { carmine1278, carmine1278House } from './carmine1278.ts';
import { misericordia598, misericordia598House } from './misericordia598.ts';
import { particular507, particular507House } from './particular507.ts';
import { vieira523, vieira523Attics, vieira523House } from './vieira523.ts';
import { carrington526, carrington526House } from './carrington526.ts';
import { lopes531, lopes531House } from './lopes531.ts';
import { nova564, nova564House } from './nova564.ts';
import { almeida562, almeida562House } from './almeida562.ts';
import { almeida562East, almeida562EastHouse } from './almeida562East.ts';
import { almeida562Far, almeida562FarHouse } from './almeida562Far.ts';
import { almeida562Yards, almeida562YardsHouse } from './almeida562Yards.ts';
import { jesus591, jesus591House } from './jesus591.ts';
import { jesus591New, jesus591NewHouse } from './jesus591New.ts';
import { padreMelo580House } from './padreMelo580.ts';
import { padreMelo580 } from './padreMelo580Fronts.ts';
import { figueira572House } from './figueira572.ts';
import { figueira572 } from './figueira572North.ts';
import { saragoca537, saragoca537House } from './saragoca537.ts';
import { bandeira540, bandeira540House } from './bandeira540.ts';
import { bandeira544, bandeira544House } from './bandeira544.ts';
import { figueiraFoz538, figueiraFoz538House } from './figueiraFoz538.ts';
import { almeida549, almeida549House } from './almeida549.ts';
import { almeida566, almeida566House } from './almeida566.ts';
import { almeida604, almeida604House } from './almeida604.ts';
import { almeida618, almeida618House } from './almeida618.ts';
import { coutada565, coutada565House, coutadaRuin, isCoutadaRuin } from './coutada565.ts';
import { coelho1289, coelho1289House } from './coelho1289.ts';
import { ribelaRoof } from './ribelaRoofs.ts';
import { avenida496House, avenida496Wing } from './avenida496.ts';
import { ilhaParts, ilhaRoof, ilhaStreet } from './ilhaRoofs.ts';
import { isNeiva, neivaFront } from './neiva.ts';
import { COSTA_LOBO, coutinhos, coutinhosCourt, coutinhosParts, coutinhosPortals, coutinhosWing } from './coutinhos.ts';
import { moreira, moreiraPlot } from './moreira.ts';
import { couracaBeco, portagemLower, portagemPlot } from './couracaBeco.ts';
import { becoPedreira } from './becoPedreira.ts';
import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { archCurve, facade, thick, turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import { upperFloors } from './upperFloors.ts';
import { moedaLook, moedaPlot } from './moedaRoofs.ts';
import { canivetasPlot } from './canivetasRoofs.ts';
import { fornoPlot } from './fornoRoofs.ts';
import { pocoPlot } from './pocoRoofs.ts';
import { morenoPlot, santaJustaTrim } from './morenoRoofs.ts';
import { couracaSouth } from './couracaSouth.ts';
import { ivoPlot } from './ivoRoofs.ts';
import { martinsPlot } from './martinsRoofs.ts';
import { padeirasPlot } from './padeirasRoofs.ts';
import { sofiaPlot } from './sofiaRoofs.ts';
import { corpoFront, corpoGable, corpoPlot, corpoVeranda } from './corpoRoofs.ts';
import { sofia87, sofia87Look, sofia87Rails } from './sofia87.ts';
import { storeys476, storeys476Look, storeys476Rails } from './storeys476.ts';
import { aguiarHouses } from './aguiarHouses.ts';
import { parreirasEnd, parreirasRow, parreirasYards } from './parreirasRow.ts';
import { lowerMiddles } from './lowerMiddles.ts';
import { parreirasBows, parreirasLook, parreirasPlot } from './parreirasBows.ts';
import { loureiroSurvey } from './loureiroSurvey.ts';
import { marmeleiroPlot } from './marmeleiro.ts';
import { regrasPlot } from './regras.ts';
import { ervaPlot, ervaScreen } from './erva.ts';
import { romalWall } from './romalWall.ts';
import { cruzesPlot } from './cruzes.ts';
import { olaioGate, olaioPlot } from './olaio.ts';
import { esteirinhasLook, esteirinhasPlot } from './esteirinhas.ts';
import { isMercadoLanding, mercadoLanding } from './mercadoLanding.ts';
import { isOliveiraSolar, oliveiraSolar } from './oliveiraMatosSolar.ts';
import { casaArteNova } from './oliveiraMatos1873.ts';
import { boaVistaPlot, boaVistaTrim } from './boaVistaRoofs.ts';
import { fernandesPlot } from './fernandesTomas.ts';
import { fernandesRest, manuelineOpening, manuelineFront, TRABUQUETE, TRABUQUETE_BASE, TRABUQUETE_AVENTAL } from './fernandes176.ts';
import { fangasFront } from './fangas1144.ts';
import { cristovaoPlot } from './becoCristovao92.ts';
import { galaPlot } from './gala28Roofs.ts';
import { carmoPlot } from './carmo36Roofs.ts';
import { carmo505, carmo505House } from './carmo505.ts';
import { erva1934, erva1934Plot } from './erva1055.ts';
import { saoJoao1934, saoJoao1934Plot } from './saoJoao1078.ts';
import { annex1934, annex1934Plot } from './annex1076.ts';
import { borgesNorth, borgesNorthPlot, borgesSouth1934Plot } from './borgesNorth.ts';
import { museumSlope, museumSlopeTrim } from './museumSlope.ts';
import { feira1934, feira1934Plot } from './feira1203.ts';
import { feiraSouth1934, feiraSouth1934Plot } from './feira1297.ts';
import { saoJoaoSquare1934, saoJoaoSquare1934Plot } from './saoJoao1296.ts';
import { school1934, school1934Plot } from './school1131.ts';
import { trade1934, trade1934Plot } from './trade1131.ts';
import { arnadoTerraces, ruao514, ruao514House } from './ruao514.ts';
import { rosaFalcao530, rosaFalcao530House } from './rosaFalcao530.ts';
import { antero555, antero555House } from './antero555.ts';
import { queiros596, queiros596House } from './queiros596.ts';
import { trindade609, trindade609House } from './trindade609.ts';
import { campos607, campos607House } from './campos607.ts';
import { bairro597, bairro597House } from './bairro597.ts';
import { fe586, fe586House } from './fe586.ts';
import { lagar575, lagar575House } from './lagar575.ts';
import { azevedo649, azevedo649House } from './azevedo649.ts';
import { antero617, antero617House } from './antero617.ts';
import { antero602, antero602House } from './antero602.ts';
import { monteiro669, monteiro669House } from './monteiro669.ts';
import { narigao671, narigao671House } from './narigao671.ts';
import { manga1058, manga1058House } from './manga1058.ts';
import { justa508, justa508House } from './justa508.ts';
import { junqueiro533House } from './junqueiro533.ts';
import { afonso584House } from './afonso584.ts';
import { afonso584 } from './afonsoFronts584.ts';
import { nicolau569House } from './nicolau569.ts';
import { nicolau569 } from './nicolauFronts569.ts';
import { castilho606House } from './castilho606.ts';
import { castilho606 } from './castilhoFronts606.ts';
import { adolfo619House } from './adolfo619.ts';
import { adolfo619 } from './adolfoFronts619.ts';
import { loureiro623House } from './loureiro623.ts';
import { loureiro623 } from './loureiroFronts623.ts';
import { valadim583House } from './valadim583.ts';
import { valadim583 } from './valadimFronts583.ts';
import { junqueiro533 } from './junqueiroFronts533.ts';
import { river528House } from './river528.ts';
import { castroPlot } from './castro32Roofs.ts';
import { castro504Plot, castro504Terrace } from './castro504.ts';
import { vascoPlot, vascoTrim } from './vasco522.ts';
import { sousaPlot, sousaTrim } from './sousa511.ts';
import { coelhoStair, coelhoTrim } from './coelho521Trim.ts';
import { vasco536Trim, vascoLow, vascoWing } from './vasco536.ts';
import { roofed1237, vasconcelos1237 } from './vasconcelos1237.ts';
import { junqueiroTrim, junqueiroWing } from './junqueiro543.ts';
import { coelhoPlot } from './coelho521.ts';
import { floresPlot } from './flores76Roofs.ts';
import { magalhaesPlot } from './magalhaes20Roofs.ts';
import { magalhaesNorth } from './magalhaes20.ts';
import { isVelhaLow, largoSePlot, velhaCourt } from './largoSe180.ts';
import { granjoPlot } from './granjo140.ts';
import { martasPlot, martasTrim } from './martas.ts';
import { martasNorthPlot, martasNorthTrim } from './martasNorth.ts';
import { feitoria1442 } from './feitoria1442.ts';
import { arnadoPlot, arnadoRuin, arnadoTrim, isArnadoRuin } from './arnado542.ts';
import { isRiverShed, riverPlot, riverSheds, riverTrim } from './riverSheds527.ts';
import { inglesaHall, inglesaPlot, inglesaTrim, isInglesaHall } from './inglesa539.ts';
import { republica570, republicaPlot } from './republica570.ts';
import { calcadaCorner1960 } from './calcadaCorner1960.ts';
import { calcadaRow1960Plot, calcadaRow1960Trim } from './calcadaRow1960.ts';
import { corpoBacks, corpoBacksTrim } from './corpoBacks.ts';
import { vieiraVilla1960, vieiraVilla1960Plot } from './vieiraVilla1960.ts';
import { carmona1960 } from './carmona1960.ts';
import { redHouse1960 } from './redHouse1960.ts';
import { pavement as redPavement, redHouse2026, redHouse2026Plot } from './redHouse2026.ts';
import { republica1960, republica1960Plot } from './republica1960.ts';
import { garrett590, garrettPlot } from './garrett590.ts';
import { tomar585, tomarPlot } from './tomar585.ts';
import { lipOfTwo, setBack1162 } from './setBack1162.ts';
import { sesnando1248, sesnando1248House } from './sesnando1248.ts';
import { madalenaTurret, madalenaWall } from './monuments/madalena.ts';
import { castelo573, casteloPlot } from './castelo573.ts';
import { melo616, meloPlot } from './melo616.ts';
import { guarda571, guardaPlot } from './guarda571.ts';
import { gulbenkian624, gulbenkianPlot } from './gulbenkian624.ts';
import { planchard589, planchardPlot } from './planchard589.ts';
import { augusto581, augustoPlot } from './augusto581.ts';
import { augustoStreet, augustoStreetPlot } from './augusto558.ts';
import { augustoUpper, augustoUpperPlot } from './augusto554.ts';
import { augustoLower, augustoLowerPlot } from './augusto578.ts';
import { nicolau594, nicolau594House } from './nicolau594.ts';
import { nicolau614, nicolau614House } from './nicolau614.ts';
import { guilherme603, guilherme603House } from './guilherme603.ts';
import { misericordia593, misericordia593House } from './misericordia593.ts';
import { addFlightVolumes, flightRoof, inquisitionLights, type Survey } from './flightRoofs.ts';
import { streetOpenings, streetRows, streetWall } from './streetWalls.ts';
import type { AdjoiningRoof, CompoundRoof, Ground, House, P, RoofParapet, RoofPart, RoofPlane } from './city.ts';
import { eavesRun, wallHeads } from './wallHeads.ts';
import { capsOf, compoundFaces, elevation as planeAt, roofFaces, roofHeight, wallProfile } from './roofPlanes.ts';
import { dressed, entryAt, leafCentre, onCalcada, pavedToWall, twoFaced } from './fronts.ts';
import { hall, isHall } from './halls.ts';
import { courtLining, coverCourts, coverSurface } from './courts.ts';
import { isPavilion, pavilion } from './pavilion.ts';
import { besideCasaMedieval } from './besideCasaMedieval.ts';
import { apostolos } from './apostolos.ts';
import { estrelaHouse, estrelaSlab, isEstrelaSlab } from './estrelaYard.ts';
import { numberEight } from './sargentoMor.ts';
import { archAt, rim, upright } from './glazing.ts';
import { SHOP_DEEP, shopShut, shopWares, type Trade } from './wares.ts';
import { courtRange, earlyForm, yardPorch, type EarlyForm } from './earlyForms.ts';
import { drawPortico, type Portico } from './romanPortico.ts';
import { drawAwning, type Awning } from './marketWays.ts';
import { drawPracaShop, pracaShop } from './pracaShops.ts';
import { meioSobrado } from './meioSobrado.ts';
import { drawPosts, onPosts, raisedOnPosts } from './anteportas.ts';
import { basin, coverTiles, earlyOpening, pavedCourt, plankDoor } from './earlyHouses.ts';
import { candleShare } from './palette.ts';
import { aventalRows, withAvental } from './avental.ts';
import { magalhaesFront, roundedSteps } from './magalhaesFronts.ts';
import { canoFront } from './canoFronts.ts';
import { santoAntonio556 } from './santoAntonio556.ts';
import { santoAntonio577 } from './santoAntonio577.ts';
import { comba595Seeds, santaComba595 } from './santaComba595.ts';
import { isShelter, shelter, voltaFront } from './voltaFronts.ts';
import { pintoPairBays, pintoPairFront } from './pintoPairFronts.ts';
import { magalhaes532Front } from './magalhaes532Fronts.ts';
import { conimbriga541Front, conimbriga541Relief, coveredWay, isCoveredWay } from './conimbriga541Fronts.ts';
import { santana605Front, santana605Relief } from './santana605Fronts.ts';
import { sousa608Front, sousa608Relief } from './sousa608Fronts.ts';
import { teresa615Front, teresa615Relief } from './teresa615Fronts.ts';
import { pina600Front, pina600Relief } from './pina600Fronts.ts';
import { conchada588Front, conchada588Relief } from './conchada588Fronts.ts';
import { hodart610Front, hodart610Relief } from './hodart610Fronts.ts';
import { coelho622Front, coelho622Relief } from './coelho622Fronts.ts';
import { rosas620Front, rosas620Relief } from './rosas620Fronts.ts';
import { simoes659Front, simoes659Relief } from './simoes659Fronts.ts';
import { alpoes674Front, alpoes674Relief } from './alpoes674Fronts.ts';
import { campos668Front, campos668Relief } from './campos668Fronts.ts';
import { cumeada670Front, cumeada670Relief } from './cumeada670Fronts.ts';
import { bras689Front, bras689Relief } from './bras689Fronts.ts';
import { joao692Front, joao692Relief } from './joao692Fronts.ts';
import { deus611Front, deus611Relief } from './deus611.ts';
import { mouraFront, mouraRelief } from './moura587.ts';
import { junqueiroFront, junqueiroRelief } from './junqueiroWalls.ts';
import { coelhoFront, coelhoRelief } from './coelho592Walls.ts';

// The ordinary houses of every time, each made up from its seed: what is under the roof (floors, walls, jetty), the openings of every
// front, floor by floor, and the roof itself. A style (roman … modern) says how a house of its time looks (`Look`); `raise` draws it at
// any detail from the same numbers, so nothing moves as one comes nearer. What the styles rest on: sites/coimbra-timeline/plan.md,
// "Дома по эпохам"; Vieira de Sousa 2017 and Trindade 2016 for the Middle Ages, the photographs of the 1860s from Santa Clara for the
// white town of small windows, party gables and hipped corners.

const UP = v3(0, 1, 0), DOWN = v3(0, -1, 0);
const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type Pane = 'sash' | 'casement' | 'shutter' | 'half' | 'dark' | 'door' | 'halfdoor' | 'shop' | 'stall' | 'taberna' | 'loggia' | 'plain' | 'inner' | 'lattice' | 'bare';
/** An opening: its middle along the face, half its width, from y0 to y1 over its floor (springing line, when `rise` makes an arch over it). */
export type Hole = {
  /** Two circular lights in the timber head above a double door. */
  roundFanlights?: boolean;
  /** Fraction of the opening covered by an external roller shutter. */
  rollerDrop?: number; rollerFinish?: string; /** the lines between its slats, pale unless told */ rollerSlit?: string;
  infill?: { half: number; y0: number; y1: number; seed: number };
  frame?: string;
  clipped?: boolean;
  grille?: 'diamond'|'grid'|'bars'; crossed?: boolean;
  shopfront?: NonNullable<NonNullable<House['front']>['shopfronts']>[number];
  ironwork?: NonNullable<NonNullable<House['front']>['balconyDetail']>[number];
  unit?: 'left'|'right'|'between';
  through?: boolean; balconyLight?: boolean;
  bayDetail?:NonNullable<NonNullable<House['front']>['bayDetails']>[number][number];
  dropBelowStep?: number;
  surveyedEntry?: boolean; pedestrian?: boolean;
  grid?: readonly [number,number]; turnRail?: 'start'|'end'; bracketed?: boolean;
  /** Small opening in the same bay below the sill on a rising street. */
  cellarLight?: {half:number; y0:number; y1:number};
  pairedLights?: boolean | 'small';
  fullGuard?: boolean;
  entryLeaf?: 'tilting' | 'wicket' | 'lowFanlight'; /** Height of the leaves under the light, where it is known. */ leaves?: number;
  curtain?: NonNullable<NonNullable<House['front']>['curtains']>[number];
  folded?: boolean;
  /** A window whose sill is on a level with the floor, over a wall down to the street: no door, no steps. */
  lowSill?: boolean;
  transom?: boolean;
  ventedGate?: boolean;
  squareCanopy?: boolean;
  lowTransom?: boolean;
  u: number; half: number; y0: number; y1: number; raisedEntry?: boolean; /** recorded close beside the building that stands against this wall: only the opening itself has to clear it */ beside?: boolean; rise?: number; pane: Pane; /** Glazing set back behind the shopfront. */ recess?: number; /** A walk behind an arcade: what its floor is laid with. It runs on between the piers, so no step is set before the opening. */ walk?: string; flush?: boolean; colour?: string; balcony?: 'iron' | 'solid' | 'timber' | 'bow'; /** Half-width of a covered stone balcony. */ canopy?: number; sill?: boolean; awning?: string; /** a door of boards to the top: no glass over it */ blind?: boolean; /** a Roman shop's: what it sells, and the seed of how it lies there */ trade?: Trade; seed?: number; /** how high its sill is over the street, m, where one needs steps up to it */ climb?: number; /** the panel under its sill, in the same stone frame carried down: of what */ apron?: string; /** two stones beside it for a lattice to rest on */ rests?: boolean; /** its balcony from here to there along the front, not only before itself */ rail?: readonly [number, number]; /** a pointed hood of stone over it */ hood?: boolean; fanlight?: boolean; glazed?: boolean; guard?: boolean; /** no band round it here: the look draws it by its own hand (Look.front) */ own?: boolean; /** a shop's board over it: of what, from where to where */ board?: readonly [string, number, number] };
type Face = 'front' | 'back' | 'left' | 'right';
export type Side = { f: Facade; l: number; face: Face; party: boolean; first: boolean; edge?: number;
  uncut?: { wall: Side; shift: number };
  /** it stands on a street too (House.open), and from where to where nothing stands against it */
  open?: boolean; free?: readonly [number, number];
  /** the surveyed roof lies lower than the head of this wall, or crosses it (wallHeads) */
  under?: boolean;
  /** an inner side over a lower level of the same building: the absolute height of what lies below */
  above?: number };
/** Whether a wall shows its face to a street. */
/** From how many storeys on a house shows its rows of windows at the last level of detail too. */
const STRIPED = 4;
const street = (s: Side) => s.face === 'front' || !!s.open;
type Roof = { shedBack?: boolean; flushEnd?: 0 | 2; form: 'eaves' | 'gable' | 'hip' | 'shed' | 'flat'; tile: string; /** rise over run */ pitch: number; hipEdges?: readonly number[]; over: number; under?: string; rise?: number; planes?: RoofPlane[]; compound?: CompoundRoof; parapets?: RoofParapet[] };
export type Look = {
  /** Storeys with stone panels under the windows, observed on this house. */
  avental?: ReturnType<typeof aventalRows>;
  adjoiningBelow?: AdjoiningRoof[];
  lowerStoreys?: number;
  /** Absolute head of a raised street elevation above a lower annex. */
  raisedEaves?: Record<number,number>;
  /** Height the dark strips of the far level stay under, where one eave lies lower than the rest. */
  stripTop?: number;
  /** Several ground floor openings along one sloping frontage. */
  fitEntry?: boolean;
  early?: 100 | 650 | 1000;
  formEarly?: EarlyForm;
  portico?: Portico;
  awning?: Awning;
  streetGround?: Ground;
  /** Unrecorded bays may give up some glass to keep a pier at the corner. */
  generatedWindows?: boolean;
  /** What the walls are of below the ground floor, where the hill falls away: bare stone under a plastered house. */
  below?: string;
  /** Rooms visible by candlelight in this snapshot. */
  candles?: { seed: number; rich: boolean; share: number };
  /** Specific, observed features of a street elevation. */
  wallSection?: NonNullable<House['front']>['wallSection'];
  sideBase?: NonNullable<House['front']>['sides'];
  /** The finish written for a side wall holds even where no street runs along it. */
  paintSides?: true;
  eavesDrop?: Record<number, number>;
  /** The same for one storey of a stepped house, by the edge of its own outline. */
  deckDrop?: Record<number, number>;
  /** The same for a wing under its own roof, by the edge of the outline. */
  wingDrop?: Record<number, number>;
  /** More storeys of the same house stand on this one. */ carries?: boolean;
  colonnade?: NonNullable<House['front']>['colonnade'];
  paired?: readonly number[]; vents?: readonly number[];
  pediment?: NonNullable<House['front']>['pediment'];
  roofRail?: NonNullable<House['front']>['roofRail'];
  glassBay?: NonNullable<House['front']>['glassBay'];
  roofWell?: NonNullable<House['front']>['roofWell'];
  leafFinish?: string; parapetHeight?: number; parapetPanels?: { count: number; finish: string }; blockedCorners?: number; screenOnly?: boolean; loggiaRails?: boolean; /** The rail is drawn by the front itself, farther out. */ loggiaOpen?: boolean;
  loggiaFinish?: string; loggiaCoping?: string; facingPanels?: NonNullable<House['front']>['facingPanels'];
  simpleSash?: boolean;
  /** near by, the windows to the yards have all their bars as those to the street do */ smallPanes?: boolean;
  topWall?: string; topProjection?: number; balconyBase?: string;
  setbackDepth?: number;
  balconyApron?: string; raisedCoping?: NonNullable<House['front']>['raisedCoping'];
  scrolls?: NonNullable<House['front']>['scrolls'];
  dormerSpan?: NonNullable<House['front']>['dormerSpan'];
  archSegments?: number;
  flush?: boolean; terrace?: boolean; setback?: boolean; piers?: number | readonly number[]; end?: 'left' | 'right'; slotted?: boolean;
  oculi?: number; stairOculi?: boolean; balustrade?: boolean | 'long' | 'lattice'; retained?: boolean | 'level'; empty?: boolean;
  entryLights?: readonly number[]; boxDormers?: readonly number[]; dormerFinish?: string;
  /** Flat-topped dormers located along the first eave, independently of window bays. */
  fixedReturnEntries?: boolean;
  splitVolumes?: (ring:P[],look:Look)=>{ring:P[];look:Look}[];
  dormerRows?: readonly { edge:number; centres:readonly number[]; inset:number; back:number; cap:number }[];
  surveyedBoxes?: { centres: readonly number[]; inset: number; back: number; cap: number };
  flight?: Survey;
  mansard?: NonNullable<House['front']>['mansard'];
  cornerBalconies?: NonNullable<House['front']>['cornerBalconies'];
  shapedEnd?: NonNullable<House['front']>['shapedEnd'] & {ogee?:boolean}; plainHead?: readonly number[];
  tileLip?: NonNullable<House['front']>['tileLip'];
  /** the surveyed tiles run out past the wall like those of an ordinary roof (eaveLips.ts) */ openEaves?: { outline: readonly P[]; free: NonNullable<House['eaves']> };
  /** height of a street wall that goes on above the surveyed tiles */ frontRim?: number;
  /** The street wall ends in a cornice or an attic of its own, drawn with the front: no tiles run out over it and no rim is added. */ hiddenEaves?: true;
  wrapRails?: NonNullable<House['front']>['wrapRails'];
  bracedEaves?: NonNullable<House['front']>['bracedEaves'];
  gableLights?: number;
  measuredGableLight?: {edge:number; at:number; half:number; sill:number; height:number};
  streetJoinery?: boolean;
  onSteps?: boolean;
  /** Storeys under 2.3 m, as measured (HouseFront.lowStoreys). */
  lowStoreys?: boolean;
  /** What `front` adds rises over the roof and is seen from afar too. */ frontAfar?: true;
  /** The storeys of a measured front add up to its eave: they are not shared out again over a usual minimum. */
  measuredStoreys?: boolean;
  tileRows?:readonly number[];
  tiledCourse?:boolean;
  roofLights?: NonNullable<House['front']>['roofLights'];
  /** Boards of the roof lights, when they are painted. */
  roofLightFinish?: string;
  roofStack?: NonNullable<NonNullable<House['front']>['roofStack']> & {
    vented?: {width:number; depth:number; cap:number};
  };
  slopePanels?: RoofPart['panels'];
  /** rows of tiles over the ridges, the hips and the open sloping edges (roofCaps.ts) */
  roofCaps?: boolean;
  /** where a stack stands in the plane of a gable: no row of tiles between these two places on the plan */
  capGaps?: readonly (readonly [P, P])[];
  downpipes?: NonNullable<House['front']>['downpipes'];
  friezePanels?:string;
  passage?: {edge:number; left:boolean; pier:number; width:number; depth:number; head:number; steps:number};
  partialWindows?: NonNullable<House['front']>['partialWindows'];
  eavesGallery?: boolean;
  galleryWindows?: NonNullable<House['front']>['galleryWindows'];
  raisedBase?:number;
  /** Its ground floor is known from a photograph or a drawing: no rule for slopes turns a door of it into a window. 'pavement': its doors go down to the pavement, without steps. */
  seenDoors?: true | 'pavement';
  /** Low storeys, yet the photograph shows the doors of a side street with their heads in one line. */ levelHeads?: boolean;
  atticBays?: number;
  archedAttic?: NonNullable<House['front']>['archedAttic'];
  ceramicCrest?: number;
  parapetTeeth?: number;
  oculusBelowGable?: boolean;
  balconyPlants?: NonNullable<House['front']>['balconyPlants'];
  roundLights?: NonNullable<House['front']>['roundLights'];
  roofBalustrade?: boolean; doubleBase?: boolean;
  observedGable?: boolean; railFinish?: string; casing?: NonNullable<House['front']>['casing'];
  gableTrim?: string;
  bracketCourses?: readonly number[];
  stairScreen?: number;
  stairGlazing?: NonNullable<House['front']>['stairGlazing'];
  tileMedallions?: NonNullable<House['front']>['tileMedallions'];
  lampNiche?: NonNullable<House['front']>['lampNiche'];
  shopCanopies?: NonNullable<House['front']>['shopCanopies'];
  opposite?: (side: Side) => { look: Look; offset: number };
  /** The base goes round the whole house at one level, along the back and the party walls too. */
  baseRound?: boolean;
  wall: string; /** the ground floor, where it is of something else */ low?: string; /** a band along the foot of the walls: of what, how high */ base?: readonly [string, number];
  /** round the openings: of what, how wide (0: none); how deep they lie */ band: string; wide: number; deep: number;
  /** each floor's height, the ground floor first */ floors: number[]; roof: Roof;
  /** what a surveyed roof lower than the wall leaves of a fitted row (wallHeads) */ underRoof?: (side: Side, i: number, row: Hole[]) => Hole[];
  /** the openings of floor i in a side l long */ holes: (side: Side, i: number, l: number) => Hole[];
  /** a walled yard lies behind it: a door to it, yardDoor.ts */ yard?: true;
  /** the upper floors stand out over the street, m */ jetty?: number; posts?: string; cornice?: string; corners?: string; /** a band between the floors */ belts?: string; chimneys?: number; dormer?: boolean; frame?: string;
  /** a better house: broad bands between the floors, broad corner strips, a ledge over every window */ grand?: boolean; /** a flat strip where it meets the neighbour on its left: of what */ seam?: string;
  /** a wall besides the front that stands on a street as a face too, and what is in its storeys under the ground floor, the k-th down */ second?: (s: Side) => boolean; cellar?: (s: Side, k: number, l: number) => Hole[]; /** its storeys under the street are rooms with windows (lowerStorey), not cellars */ lower?: boolean; /** with a way in from the lower square behind */ belowStreet?: boolean;
  /** what a front that is known stone by stone has besides: drawn over the wall with its openings; `levels`: the height of each floor; `settled`: where a height comes to lie on a wall whose eaves are lower than the top of the house, as its windows do */ front?: (f: Facade, levels: readonly number[], top: number, detail: Detail, settled?: (edge: number, v: number) => number) => void;
  /** the same for one level of a building on several (RoofPart), drawn over the walls of that level */ wingFront?: (f: Facade, levels: readonly number[], top: number, detail: Detail, settled?: (edge: number, v: number) => number) => void;
  /** a wall before the foot of the roof */ parapet?: boolean | 'front'; /** broad flat chimneys with a row of small holes, as drawn in the 1770s and 1796 */ stack?: boolean;
  /** how far the land stands over the ground floor at a place beside its walls, m */ land?: (x: number, z: number) => number;
  /** where along its front the door is that its floor was set by, and how far out steps may come before it, m */ door?: number; room?: number;
  /** a stair of stone along the front up to the first floor: the middle of its landing, the hand it comes up from, a roof on posts over it */ stair?: { u: number; side: number; porch: boolean };
};

export { madeIn, styleOf, type Style };

function houseBuilder(h: House, year: number, style: Style) {
  return isHall(h, year) ? 'hall' : isPavilion(h, year) ? 'pavilion' : year === 650 ? 'reused' : style;
}

/** Base selected before individual wall, roof and survey overrides. */
/** The year whose rules draw a house: a front of 2026 known to be the same in 1960 (data/same-fronts.json) keeps the heights and details its survey gave it. */
const drawnIn=(h: Pick<House,'drawnAs'>, year: number)=>(year===1960 || year===1934) && h.drawnAs===2026 ? 2026 : year;
export function houseProfile(h: House, year: number) {
  year=drawnIn(h,year);
  if (year === 2026 && (h.seed === matosoWing || h.seed === matosoShed)) return { builder: 'individual' } as const;
  h = atEntry(h, year);
  if (year === 2026 && h.outline && h.podium != null) return { builder: 'upperFloors' } as const;
  const style = styleOf(h, year), builder = houseBuilder(h, year, style);
  if (builder === 'hall' || builder === 'pavilion') return { builder } as const;
  return { builder, style, layout: profiles[style].layout } as const;
}

/** How many openings go side by side in a front, and which of them is the door. */
function bays(h: Pick<House, 'seed' | 'kind'>, style: Style, l: number) {
  return facadeBays(profiles[style], l, h.seed, h.kind === 'palace');
}
/** Where along its front a house has its door (m to the right of the middle, seen from the street): scripts/town/plots.mjs puts the floor at the street's level there. */
export function doorOf(h: Pick<House, 'seed' | 'kind' | 'built' | 'manner' | 'floors' | 'old' | 'front' | 'medievalEntry' | 'adjoining'>, year: number, l: number) {
  const entry = year===2026 ? h.adjoining?.find(r=>r.edge===0 && r.entry!=null)?.entry : undefined;
  if (entry!=null) return entry;
  if (h.medievalEntry != null && styleOf(h, year) === 'medieval') return h.medievalEntry - l / 2;
  const style = styleOf(h, year), b = bays(h, style, l);
  const inset = h.front?.from===2026 && Object.values(h.front.shopfronts ?? {}).some(s=>s.doorSpan);
  const jamb = inset ? (h.front?.bare ? .06 : jambWidth(h,style,year) || .06) : 0;
  return entryAt(h.front, year, l, jamb) ?? bayAt(l, b.n, b.door);
}

// ---- the parts ----

const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** A part of a four-cornered plan: s along the front, t back from it, 0..1. */
const part = (q: readonly P[], s0: number, t0: number, s1: number, t1: number): P[] => { const at = (s: number, t: number) => lerp(lerp(q[0], q[1], s), lerp(q[3], q[2], s), t); return [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]; };
function sidesOf(kit: MeshKit, ring: readonly P[], turn: number, joined: readonly [boolean, boolean] | undefined, open?: House['open']): Side[] {
  const a = turn * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a);
  return ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, out = nx * fx + nz * fz, right = nx * fz - nz * fx;
    const face: Face = i === 0 || out > 0.75 ? 'front' : out < -0.6 ? 'back' : right > 0 ? 'right' : 'left';
    const free = open?.find((o) => (typeof o === 'number' ? o : o[0]) === i), side = { f: facade(kit, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, nx, nz), l, face, first: i === 0, edge: i };
    if (free !== undefined) return { ...side, party: false, open: true, free: typeof free === 'number' ? undefined : [free[1] - l / 2, free[2] - l / 2] as const };
    return { ...side, party: face === 'left' ? !!joined?.[0] : face === 'right' ? !!joined?.[1] : false };
  });
}

/** Rails of an iron balcony or a stout front of one, `out` before the wall. */
function balcony(f: Facade, u0: number, u1: number, y: number, out: number, kind: NonNullable<Hole['balcony']>, wall: string, stone: string, detail: Detail, finish = 'iron', apron?: string, crossed = false, turn?: Hole['turnRail'], pattern?: NonNullable<Hole['ironwork']>['pattern']) {
  const { kit } = f;
  if (kind === 'bow') {
    const mid = (u0+u1)/2, radius = (u1-u0)/2, segments = detail ? 6 : 14, breast = pattern==='boards' ? .84 : .32; // boards: closed up to the handrail
    const arc = (i: number, h: number, inset=0) => {
      const a = i*Math.PI/segments;
      return f.at(mid-(radius-inset)*Math.cos(a), y+h, (out+0.16-inset)*Math.sin(a));
    };
    for (let i=0; i<segments; i++) {
      kit.material = stone;
      kit.tri(f.at(mid,y,0),arc(i,0),arc(i+1,0),UP);
      const bottom = apron ? -.31 : -.15;
      kit.tri(f.at(mid,y+bottom,0),arc(i,bottom),arc(i+1,bottom),DOWN);
      const normal = arc(i+0.5,0).sub(f.at(mid,y,0)).normalize();
      if (!apron) kit.quad(arc(i,-0.15),arc(i+1,-0.15),arc(i+1,0),arc(i,0),normal);
      if (apron) {
        kit.material = apron;
        kit.quad(arc(i,bottom),arc(i+1,bottom),arc(i+1,breast),arc(i,breast),normal);
        kit.quad(arc(i,breast,.09),arc(i+1,breast,.09),arc(i+1,0,.09),arc(i,0,.09),normal.clone().negate());
        kit.quad(arc(i,breast),arc(i+1,breast),arc(i+1,breast,.09),arc(i,breast,.09),UP);
        if (!detail && breast<.5) {
          kit.material = finish;
          for (const h of [.53,.74]) kit.beam(arc(i,h,.04),arc(i+1,h,.04),.035,.04,UP);
        }
      }
      if (!detail) {
        kit.material = finish;
        kit.beam(arc(i,0.94,0.04),arc(i+1,0.94,0.04),0.05,0.06,UP);
        kit.beam(arc(i,0,0.04),arc(i,0.94,0.04),0.03,0.03,normal);
      }
    }
    return;
  }
  if(kind==='iron' && pattern==='lattice')return trindadeRail(f,u0,u1,y,out,detail);
  kit.material = kind === 'timber' ? 'timber' : stone; f.block(u0, u1, y - 0.14, y, 0, out);
  if (kind === 'solid') { kit.material = wall; f.block(u0, u1, y, y + 0.95, 0, out); return; }
  if (kind === 'timber' && pattern === 'boards') {
    // A closed breast of upright boards under a handrail.
    kit.material = 'doorRed'; f.block(u0,u1,y,y+.92,out-.06,out);
    for (const a of [u0,u1-.06]) f.block(a,a+.06,y,y+.92,0,out-.06);
    if (detail) return;
    const n=Math.max(4,Math.round((u1-u0)/.24));
    kit.material='timberDark'; for (let k=1;k<n;k++) { const u=mix(u0,u1,k/n); f.panel(u-.01,u+.01,y+.04,y+.88,out+.006); }
    f.block(u0-.03,u1+.03,y+.92,y+.98,out-.09,out+.03);
    return;
  }
  if (apron && kind === 'iron' && out > .25) {
    kit.material = apron;
    f.block(u0,u1,y+.08,y+.8,out-.095,out);
    for (const a of [u0,u1-.085]) f.block(a,a+.085,y+.08,y+.8,0,out-.095);
    if (!detail) {
      kit.material = finish;
      f.block(u0,u1,y+.93,y+.98,out-.07,out);
      for (const a of [u0,(u0+u1)/2,u1-.044]) f.block(a,a+.044,y,y+.94,out-.04,out+.01);
    }
    return;
  }
  if (detail > 0) return;
  kit.material = kind === 'iron' ? finish : 'timber';
  // bars and rails as thin plates seen from both sides: a street of balconies has to stay light
  const half = kind === 'iron' ? 0.018 : 0.045, n = Math.min(24, Math.max(3, Math.round((u1 - u0) / (kind === 'iron' ? 0.18 : 0.4)))), d = out - 0.05, inwards = f.out.clone().negate(), side = f.at(1, 0, 0).sub(f.at(0, 0, 0)), other = side.clone().negate();
  const plate = (a: number, b: number, v0: number, v1: number) => { const q = [f.at(a, v0, d), f.at(b, v0, d), f.at(b, v1, d), f.at(a, v1, d)] as const; kit.quad(...q, f.out); kit.quad(...q, inwards); };
  plate(u0, u1, y + 0.9, y + 0.96); kit.quad(f.at(u0, y + 0.96, d), f.at(u1, y + 0.96, d), f.at(u1, y + 0.96, d - 0.05), f.at(u0, y + 0.96, d - 0.05), UP);
  if(pattern==='uprights' && kind==='iron') {
    // The full-length balcony of Fernandes Tomás 1–9 has a regular
    // picket spacing even where its slab spans more than ten metres.
    const count=Math.ceil((u1-u0)/.158);
    plate(u0,u1,y+.072,y+.108);
    for(let i=0;i<=count;i++) {
      const u=mix(u0+.017,u1-.017,i/count);
      plate(u-.014,u+.014,y,y+.92);
    }
  } else if (pattern && kind==='iron') {
    // Use double-sided iron strips like the other grilles. Follow the
    // horizontal rail without duplicating a second row of straight bars.
    const count=Math.max(2,Math.round((u1-u0)/(pattern==='wave' ? .20 : pattern==='ringBand' ? .218 : .44)));
    plate(u0,u1,y+.075,y+.12);
    const strip=(a:number,h:number,b:number,k:number)=>{
      const scale=.014/(Math.hypot(b-a,k-h)||1), x=(k-h)*scale, z=(a-b)*scale;
      const q=[f.at(a-x,h-z,d),f.at(b-x,k-z,d),f.at(b+x,k+z,d),f.at(a+x,h+z,d)] as const;
      kit.quad(...q,f.out);kit.quad(...q,inwards);
    };
    for(let i=0;i<count;i++) {
      const a=mix(u0,u1,i/count),b=mix(u0,u1,(i+1)/count),m=(a+b)/2;
      if (pattern==='ringBand') {
        // One small ring joins the ends of the two straight uprights.
        const radius=Math.min(.071,(b-a)*.39);
        plate(m-.014,m+.014,y+.10,y+.52-radius);
        plate(m-.014,m+.014,y+.52+radius,y+.92);
        const point=(k:number)=>[m+radius*Math.cos(k*Math.PI/6),y+.52+radius*Math.sin(k*Math.PI/6)] as const;
        for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
      } else if (pattern==='scroll') {
        plate(a,a+.025,y+.085,y+.92);
        for (const turn of [-1,1]) {
          const point=(k:number)=>{
            const t=k/12,radius=.18*(1-.82*t),theta=2.7*Math.PI*t;
            return [m+turn*radius*Math.sin(theta),y+.51+turn*(.19-radius*Math.cos(theta))] as const;
          };
          for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
        }
      } else if (pattern==='wave') {
        const point=(k:number)=>[m+.046*Math.sin(Math.PI*k/4),y+.1+.81*k/8] as const;
        for(let k=0;k<8;k++) strip(...point(k),...point(k+1));
      } else {
        for (const z of [.32,.69]) {
          const point=(k:number)=>[m+(b-a)*.44*Math.cos(k*Math.PI/6),y+z+.195*Math.sin(k*Math.PI/6)] as const;
          for(let k=0;k<12;k++) strip(...point(k),...point(k+1));
        }
      }
      if (i%4===0) plate(a,a+.035,y,y+.92);
    }
    plate(u1-.035,u1,y,y+.92);
  } else if (crossed && kind==='iron') {
    // The shallow rails have diagonal iron ties, not a row of vertical bars.
    const count=Math.max(2,Math.round((u1-u0)/.59));
    plate(u0,u1,y+.07,y+.115);
    for(let i=0;i<count;i++) {
      const a=mix(u0,u1,i/count),b=mix(u0,u1,(i+1)/count);
      for(const sign of [-1,1]) {
        const h=sign<0 ? y+.1 : y+.915, j=sign<0 ? y+.915 : y+.1;
        const q=[f.at(a,h-.018,d),f.at(b,j-.018,d),f.at(b,j+.018,d),f.at(a,h+.018,d)] as const;
        kit.quad(...q,f.out); kit.quad(...q,inwards);
      }
    }
    for (const u of [u0+half,u1-half]) plate(u-half,u+half,y,y+.92);
  } else for (let i = 0; i <= n; i++) { const u = mix(u0 + half, u1 - half, i / n); plate(u - half, u + half, y, y + 0.92); }
  for (const u of turn==='start' ? [u1-half] : turn==='end' ? [u0+half] : [u0+half,u1-half]) for (const [v0, v1, a, b] of [[y + 0.9, y + 0.96, 0, d], [y, y + 0.92, d * 0.3, d * 0.3 + half * 2], [y, y + 0.92, d * 0.65, d * 0.65 + half * 2]]) { const q = [f.at(u, v0, a), f.at(u, v0, b), f.at(u, v1, b), f.at(u, v1, a)] as const; kit.quad(...q, side); kit.quad(...q, other); }
}
/** Join two straight balcony runs at their mitre, leaving the passage around
 * the corner free of cross rails. Only use the registered pair of walls. */
function railReturns(sides: Side[], levels: number[], look: Look, detail: Detail) {
  for (const [level,before,after] of look.wrapRails ?? []) {
    const a=sides[before], b=sides[after], i=level-1;
    if (!a || !b || a.party || b.party || (before+1)%sides.length!==after || !(i>0 && i<levels.length)) continue;
    if (!fit(look,a,i).some(o=>o.turnRail==='end') || !fit(look,b,i).some(o=>o.turnRail==='start')) continue;
    const {kit}=a.f, p=a.f.at(a.l/2,levels[i]+.02,0), na=a.f.out, nb=b.f.out;
    const dot=na.dot(nb);
    if (dot<-.9 || dot>.99 || na.x*nb.z-na.z*nb.x>=0) continue;
    const corner=na.clone().add(nb).multiplyScalar(1/(1+dot));
    const at=(d:number,dir:V3,h:number)=>p.clone().addScaledVector(dir,d).addScaledVector(UP,h);
    kit.material=look.balconyBase ?? look.band;
    for (const h of [0,-.14]) kit.quad(at(0,na,h),at(.55,na,h),at(.55,corner,h),at(.55,nb,h),h===0?UP:DOWN);
    for (const normal of [na,nb]) {
      kit.material=look.balconyBase ?? look.band;
      kit.quad(at(.55,normal,0),at(.55,corner,0),at(.55,corner,-.14),at(.55,normal,-.14),normal);
      if (detail) continue;
      kit.material=look.railFinish ?? 'iron';
      kit.beam(at(.5,normal,.93),at(.5,corner,.93),.05,.06,UP);
      const n=Math.max(1,Math.ceil(at(.5,normal,0).distanceTo(at(.5,corner,0))/.18));
      for (let k=1;k<=n;k++) {
        if (normal===nb && k===n) continue;
        const dir=normal.clone().lerp(corner,k/n);
        kit.beam(at(.5,dir,0),at(.5,dir,.93),.036,.036,normal);
      }
    }
  }
}
/** Follow the original chamfer at the wall. Only the projecting slab and rail
 * turn in a curve between the two straight runs, tangent to each wall. */
function cornerBalconies(sides: Side[], levels: number[], look: Look, detail: Detail) {
  const [front, bevel, side] = sides, spec = look.cornerBalconies;
  if (!spec || detail === 2 || sides.length < 4 || !bevel.open || !side.open || bevel.l < .6) return;
  const a = front.f, b = side.f, kit = a.kit, m = detail ? 4 : 10;
  if (a.out.dot(bevel.f.out) <= 0 || b.out.dot(bevel.f.out) <= 0 ||
      a.out.x*b.out.z - a.out.z*b.out.x >= -.2) return;
  const stop = front.l/2, begin = -side.l/2, depth = .79;
  const left = (clamp(spec.start,.05,.95)-.5)*front.l, right = (clamp(spec.end,.05,.95)-.5)*side.l;
  const handle = .4*bevel.l, p = a.at(stop,0,depth), q = b.at(begin,0,depth);
  const curve = new THREE.CubicBezierCurve3(p,a.at(stop+handle,0,depth),b.at(begin-handle,0,depth),q);
  const inner = [a.at(left,0,0), ...Array.from({length:m+1},(_,i)=>bevel.f.at((i/m-.5)*bevel.l,0,0)), b.at(right,0,0)];
  const outer = [a.at(left,0,depth), ...curve.getPoints(m), b.at(right,0,depth)];
  const lift = (p: V3, y: number) => v3(p.x,y,p.z);
  const edge = [inner[0],...outer,inner.at(-1)!];
  for (const y of levels) {
    kit.material = look.band;
    for (let i=1;i<inner.length;i++) {
      const points = [inner[i-1],outer[i-1],outer[i],inner[i]] as const;
      for (const [h,normal] of [[y,UP],[y-.19,DOWN]] as const) {
        const [u,v,w,x] = points.map(t=>lift(t,h));
        kit.quad(u,v,w,x,normal);
      }
    }
    for (let i=1;i<edge.length;i++) {
      const u=edge[i-1], v=edge[i], normal=v3(u.z-v.z,0,v.x-u.x).normalize();
      const face=(low:number,high:number)=>kit.quad(lift(u,y+low),lift(v,y+low),lift(v,y+high),lift(u,y+high),normal);
      kit.material=look.band;
      face(-.19,.25);
      kit.material='glassClear';
      face(.25,.97);
      if (detail) continue;
      kit.material=look.railFinish ?? 'iron';
      kit.beam(lift(u,y+.97),lift(v,y+.97),.055,.065,UP);
      const posts=Math.max(1,Math.ceil(u.distanceTo(v)/1.22));
      for (let k=0;k<posts;k++) {
        const at=u.clone().lerp(v,k/posts);
        kit.beam(lift(at,y+.23),lift(at,y+.97),.045,.045,normal);
      }
    }
  }
}
/** straight pieces to an arch near by */
const ARC = 6;
/** The same face with its boxes closed behind: for what stands free over a roof or in a yard and is seen from both sides. */
const free = (f: Facade): Facade => ({ ...f, block: (u0, u1, y0, y1, d0, d1, top, bottom) => {
  f.block(u0, u1, y0, y1, d0, d1, top, bottom);
  const d = Math.min(d0, d1); f.kit.quad(f.at(u0, y0, d), f.at(u1, y0, d), f.at(u1, y1, d), f.at(u0, y1, d), f.out.clone().negate());
} });
/** Stone rails, with openings between the uprights, on a balcony or inside a loggia. */
function balustrade(f: Facade, a: number, b: number, y: number, inset: boolean, stone: string, lattice = false) {
  const edge = inset ? 0.045 : 0.72;
  f.kit.material = stone;
  f.block(a, b, y - 0.14, y + 0.1, -0.02, edge + 0.04);
  f.block(a, b, y + 0.88, y + 1.01, edge - 0.16, edge);
  if (lattice && !inset && b-a>.4) {
    // Open diamond panels between full-height corner posts.
    const count=Math.max(2,Math.round((b-a-.2)/.46)), pitch=(b-a-.2)/count;
    const at=(u:number,h:number)=>f.at(u,y+h,edge-.065);
    for (let k=0;k<count;k++) {
      const centre=a+.1+pitch*(k+.5);
      for (const dx of [-pitch/2,pitch/2]) for (const h of [.1,.88])
        f.kit.beam(at(centre,h),at(centre+dx,.49),.075,.075,f.out);
    }
    for (const u of [a,(a+b)/2-.055,b-.11]) f.block(u,u+.11,y+.08,y+.92,edge-.16,edge);
    for (const u of [a+.1,b-.3]) {
      f.block(u,u+.2,y-.34,y-.14,0,.53);
      f.block(u,u+.2,y-.52,y-.34,0,.29);
    }
  }
  const n = lattice && !inset && b-a>.4 ? 0 : Math.max(2, Math.round((b-a) / 0.32));
  for (let k=0; n>0 && k<=n; k++) {
    const u = mix(a + 0.06, b - 0.06, k/n);
    f.block(u - 0.05, u + 0.05, y + 0.1, y + 0.88, edge - 0.13, edge - 0.03);
  }
  if (!inset) for (const u of [a, b-0.15]) f.block(u, u+0.15, y+0.1, y+1.01, 0, edge);
}

/** Pick the room once by its place in the house, the same in both detail levels.
 * The bars and a half-closed shutter still stand in front of the light. */
function litPane(f: Facade, o: Hole, y: number, look: Look) {
  if (!look.candles || look.empty) return;
  const { seed, rich, share } = look.candles;
  const open = o.pane === 'dark' || o.pane === 'half' || o.pane === 'lattice';
  if (!open && o.pane !== 'sash' && o.pane !== 'casement' && o.pane !== 'plain' && o.pane !== 'bare') return;
  const row = Math.round(y * 10) * 991 + Math.round(f.out.x * 139 + f.out.z * 53);
  const room = dice(seed, row + Math.round(o.u * 10));
  if (room >= share) return;
  const base = open ? 'dark' : 'glass';
  return base + (rich && room < share * 0.4 ? 'Candles' : 'Candle');
}

/** The back of an open porch, its door, and the parapet with a grille between the jambs. */
function porch(f: Facade, o: Hole, y: number, d: number, look: Look, detail: Detail) {
  const { kit } = f, l = o.u-o.half, r = o.u+o.half, y0 = y+o.y0, spring = y+o.y1, rise = o.rise ?? 0, segments = look.archSegments ?? ARC;
  kit.material = o.bayDetail!.porch!.wall;
  if (rise) f.fill({ u:o.u, half:o.half, y0, spring, rise },d,segments); else f.panel(l,r,y0,spring,d);
  const w = Math.min(.46,o.half*.62), c = r-w-.12, head = Math.min(y0+1.75,spring+rise*.55), sill = y0+o.bayDetail!.porch!.sill;
  kit.material = 'timber'; f.panel(c-w,c+w,y0,head,d+.02);
  if (sill > y0) {
    // A parapet between the jambs, with the grille on top of it.
    kit.material = o.bayDetail!.porch!.wall; f.block(l,r,y0,sill,-.2,-.02);
    kit.material = look.band; f.block(l,r,sill-.05,sill,-.22,.01);
  }
  if (detail === 2) return;
  kit.material = look.band;
  for (const [a,b,p,q] of [[c-w-.09,c-w,y0,head+.09],[c+w,c+w+.09,y0,head+.09],[c-w,c+w,head,head+.09]]) f.block(a,b,p,q,d,d+.05);
  kit.material = 'timberDark'; f.block(c-.012,c+.012,y0,head,d+.02,d+.035);
  kit.material = 'iron';
  const high = .92, n = detail ? 5 : 11;
  for (const t of [.06,.5,high]) f.block(l,r,sill+t-.018,sill+t+.018,-.1,-.065);
  for (let i = 1; i < n; i++) { const u = l+(r-l)*i/n; f.block(u-.011,u+.011,sill,sill+high+(i%2 ? .07 : 0),-.095,-.07); }
}

/** What fills an opening, `d` behind the wall. */
/** m from lath to lath of a wooden lattice, a guess (ticket 1143). */
const LATH = 0.055;
/** A lattice before the wall, over a window and its frame from `l` to `r`, its foot on two stones: laths in front, narrow boards at the sides, a board on top. */
function latticeOnStones(f: Facade, l: number, r: number, foot: number, top: number, stone: string, wood: string, detail: Detail) {
  const { kit } = f, out = 0.15, post = 0.045, a = l - 0.03, b = r + 0.03, low = foot + 0.03;
  kit.material = stone; for (const u of [a + 0.05, b - 0.05]) f.block(u - 0.07, u + 0.07, low - 0.16, low, -0.02, out + 0.03);
  kit.material = wood;
  for (const [p, q] of [[a, a + post], [b - post, b]]) f.block(p, q, low, top, out - post, out);
  f.block(a, b, top, top + 0.03, 0, out + 0.02); f.block(a + post, b - post, low, low + post, out - post, out);
  const across = detail ? 5 : Math.round((b - a) / LATH), up = detail ? 8 : Math.round((top - low) / LATH), half = detail ? 0.014 : 0.009;
  for (let i = 1; i < across; i++) { const u = mix(a, b, i / across); f.panel(u - half, u + half, low + post, top, out - 0.02); }
  for (let i = 1; i < up; i++) { const v = mix(low, top, i / up); f.panel(a + post, b - post, v - half, v + half, out - 0.012); }
  // the sides: boards with slits between them
  const boards = detail ? 1 : 3, deep = (out - post) / boards;
  for (const [p, q] of [[a, a + 0.015], [b - 0.015, b]]) for (let i = 0; i < boards; i++) f.block(p, q, low, top, i * deep, (i + 1) * deep - (detail ? 0 : 0.008));
}
function pane(f: Facade, o: Hole, y: number, d: number, look: Look, detail: Detail, plain: boolean, lit?: string) {
  if (o.bayDetail?.porch) { porch(f,o,y,d,look,detail); return; }
  // A documented grid is independent of the building's height. The small panes of the 18th and 19th centuries were on
  // the walls to the yards too: large glass was dear (ticket 1332).
  if (!detail && (o.grid || (look.smallPanes && (o.pane==='sash' || o.pane==='casement')))) plain=false;
  const segments = look.archSegments ?? ARC;
  const { kit, panel } = f, l = o.u - o.half, r = o.u + o.half, y0 = y + o.y0, y1 = y + o.y1, rise = o.rise ?? 0, top = y1 + rise, frame = o.frame ?? look.frame ?? 'white';
  const bow = { u: o.u, half: o.half, spring: y1, rise }, round = (m: string, t: number) => { if (rise > 0) { kit.material = m; rim(f, bow, segments, t, d + 0.03); } }; // (under an arch a frame follows it)
  const fill = (m: string, a: number, b: number, at = d) => { kit.material = lit ?? m; if (rise > 0 && b >= y1) f.fill({ u: o.u, half: o.half, y0: a, spring: y1, rise }, at, segments); else panel(l, r, a, b, at); };
  const bars = (m: string, us: number[], ys: number[], t: number, at = d + 0.03, a = y0, b = y1) => { kit.material = m; for (const u of us) { const p = clamp(u - t / 2, l, r - t), q = clamp(u + t / 2, l + t, r); if (rise > 0 && b === y1) upright(f, bow, segments, p, q, a, at); else panel(p, q, a, b, at); } for (const v of ys) panel(l, r, clamp(v - t / 2, a, b - t), clamp(v + t / 2, a + t, b), at); };
  if (!detail && look.casing && (o.pane==='casement' || o.pane==='sash' || (o.pane==='door' && o.glazed))) {
    const {finish,rail}=look.casing;
    bars(finish,[l,r],[...(o.pane==='door' ? [] : [y0]),...(rise ? [] : [y1]),...(rail ? [mix(y0,y1,rail)] : [])],.045,d+.05);
    if (rise) { kit.material=finish; rim(f,bow,segments,.045,d+.05); }
  }
  if (o.curtain) {
    const {panes,post,frame:metal,transom,blockRows} = o.curtain;
    const count = clamp(Math.round(panes),1,64);
    if (blockRows && blockRows>0) {
      // Translucent glass bricks with pale joints, independent of the storey count.
      fill('glassClear',y0,y1);
      const courses=clamp(Math.round(blockRows),1,32);
      if (!detail) bars(metal ?? 'limeDark',Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),
        Array.from({length:courses+1},(_,j)=>mix(y0,y1,j/courses)),.018,d+.012);
      return;
    }
    fill('glass',y0,y1);
    const middle = transom != null ? mix(y0,y1,clamp(transom,0,1)) : y1-y0>2.65 ? (y0+y1)/2 : undefined;
    bars(metal ?? 'blue',Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),middle == null ? [y0,y1] : [y0,middle,y1],.035);
    if (post!=null) {
      const centre = f.at(mix(l,r,clamp(post,.06,.94)),0,d+.1);
      kit.material='concrete';
      turned(kit,centre.x,centre.z,[[.16,y0],[.16,y1]],10);
    }
    return;
  }
  if (o.shopfront) {
    // The thin divider stops at the transom. Only the door has a lock rail.
    const face=o.shopfront, colour=o.colour ?? frame;
    const lintel=face.transom ? y0+(face.leaf==='panelPair' ? Math.min(2.42,(y1-y0)*.86) : Math.min(2.26,(y1-y0)*.76)) : y1;
    const height=lintel-y0;
    if (face.openBay && o.pane==='door') {
      // Some doors were open when seen. Render the dark reveal without
      // manufacturing leaves, hinges or a handle that the picture cannot show.
      const rail=face.topWindow ? Math.min(y1,Math.max(y0+1.9,y1-1.42)) : face.transom ? y1-.53 : y1;
      fill('dark',y0,rail);
      bars(colour,[l,r],[y0,rail],.062,d+.036,y0,rail);
      if (face.doorSpan) {
        const [a,b]=face.doorSpan.map(t=>mix(l,r,t));
        kit.material='glass';
        if (l<a) panel(l,a,y0,rail,d+.012);
        if (b<r) panel(b,r,y0,rail,d+.012);
        if (face.displayBase) {
          kit.material=face.displayBase;
          const h=y0+Math.min(.46,(rail-y0)*.18);
          if(l<a)panel(l,a,y0,h,d+.022);
          if(b<r)panel(b,r,y0,h,d+.022);
          if (face.basePanel) {
            kit.material=face.basePanel;
            for(const [x,z] of [[l,a],[b,r]])if(z-x>.25)panel(mix(x,z,.18),mix(x,z,.82),y0+.1,h-.1,d+.025);
          }
        }
        bars(colour,[a,b],[],.052,d+.038,y0,rail);
      }
      if (rail<y1) {
        fill(face.fanGrille?'dark':'glass',rail,top);
        bars(colour,[l,r],[rail,y1],.064,d+.034,rail,y1);
        if (face.topWindow) {
          bars('ironWhite',[o.u],[(rail+y1)/2],.04,d+.045,rail,y1);
          kit.material=look.band;
          f.block(l-.05,r+.05,rail-.095,rail+.065,d,.055);
        }
        if (face.fanGrille && !detail) {
          kit.material='bronzePatina';
          const n=Math.max(2,Math.round((r-l)/.23));
          for (let k=0;k<n;k++) for(const s of [-1,1]) {
            const a=mix(l,r,(k+.5-s*.5)/n),b=mix(l,r,(k+.5+s*.5)/n);
            kit.beam(f.at(a,rail,d+.048),f.at(b,y1,d+.048),.026,.028,f.out);
          }
        }
        round(colour,.06);
      }
      return;
    }
    if (o.pane==='shop' && face.angledDisplay && !rise && !detail) {
      // The glass is set forward of the lining. Two short returns form
      // the corners without covering either entrance alongside the display.
      const reach=Math.min(.46,-d*.82,(r-l)*.28);
      const points=[[l,d],[l+reach*.86,d+reach],[r-reach*.86,d+reach],[r,d]];
      const base=y0+(y1-y0)*.17;
      for(let j=0;j<3;j++){
        const [x,z]=points[j],[u,w]=points[j+1];
        const skin=(mat:string,bottom:number,head:number)=>{
          kit.material=mat;
          kit.quad(f.at(x,bottom,z),f.at(u,bottom,w),f.at(u,head,w),f.at(x,head,z),
            f.out.clone().multiplyScalar(u-x).addScaledVector(f.at(1,0,0).sub(f.at(0,0,0)),z-w));
        };
        skin(face.apron ?? colour,y0,base);
        skin('glass',base,y1);
        kit.material=colour;
        for(const t of [base,y1-.023]) kit.beam(f.at(x,t,z),f.at(u,t,w),.049,.045,UP);
        for(const t of [y0,y1]) {
          const normal=t===y0 ? DOWN : UP;
          if (z===d) kit.tri(f.at(x,t,d),f.at(u,t,d),f.at(u,t,w),normal);
          else if (w===d) kit.tri(f.at(x,t,d),f.at(u,t,d),f.at(x,t,z),normal);
          else kit.quad(f.at(x,t,d),f.at(u,t,d),f.at(u,t,w),f.at(x,t,z),normal);
        }
      }
      kit.material=colour;
      for (const [x,z] of points) f.block(x-.018,x+.018,base,y1,z-.017,z+.018);
      return;
    }
    if (face.glassGrid && o.pane==='plain' && !rise) {
      // The clear pane beneath a lifting sash and the fanlight are separate.
      const rail=y0+.23*height, head=face.transom ? lintel : y1;
      fill('glass',y0,y1);
      const [cols,rows]=face.glassGrid;
      bars(colour,[l,r],[y0,rail,head,y1],.064);
      bars(colour,Array.from({length:cols-1},(_,i)=>mix(l,r,(i+1)/cols)),
        Array.from({length:rows-1},(_,i)=>mix(rail,head,(i+1)/rows)),.038,d+.037,rail,head);
      return;
    }
    if (o.pane==='shop' && face.display) {
      // A shutter behind glass does not subdivide a single display into bays.
      const n=clamp(Math.round(face.display),1,12), cap=face.transom ? y1-.16*(y1-y0) : y1;
      fill(face.backing ?? 'glass',y0,top);
      bars(colour,[l,r],[y0,cap,y1],.058);
      if (n>1) bars(colour,Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n)),[],.049,d+.033,y0,cap);
      if (face.fanGrille && rise && !detail) {
        const n=Math.max(3,Math.round((r-l)/.34));
        kit.material='bronzePatina';
        for(let i=1;i<n;i++) {
          const u=mix(l,r,i/n);
          upright(f,bow,segments,u-.018,u+.018,y1,d+.049);
        }
      }
      if (face.apron) {
        kit.material=face.apron;
        panel(l,r,y0,y0+Math.min(.48,(top-y0)*.18),d+.026);
      }
      if (face.bottomRail) {
        const rail=y0+.115*(y1-y0);
        bars(colour,[o.u],[rail],.051,d+.034,y0,rail);
      }
      round(colour,.06);
      return;
    }
    if (o.pane==='door' && face.latticeLight) {
      const rail=y1-.16*(y1-y0);
      fill(colour,y0,rail);
      fill('dark',rail,top);
      bars(colour,[l,r],[rail,y1],.065);
      if (!detail) {
        const n=Math.max(2,Math.round((r-l)/.24));
        for (let i=0;i<n;i++) {
          const a=mix(l,r,i/n), b=mix(l,r,(i+1)/n);
          for (const [u,v] of [[a,b],[b,a]]) kit.beam(f.at(u,rail,d+.021),f.at(v,y1,d+.021),.025,.027,f.out);
        }
      }
      return;
    }
    if (o.pane==='door' && face.leaf==='panelPair') {
      // The fanlight occupies the arch. The two timber leaves end below it.
      fill(colour,y0,lintel);
      if (face.transom) {
        fill('dark',lintel,top);
        bars(colour,[l,r],[lintel],.078,d+.032,lintel,y1);
        round(colour,.074);
        if (!plain && lintel+.08<y1) {
          const n=Math.max(2,Math.round((r-l)/.19));
          bars('iron',Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n)),[],.022,d+.034,lintel+.01,y1-.01);
        }
      }
      kit.material='timberDark';
      panel(o.u-.017,o.u+.017,y0,lintel,d+.024);
      if (!detail && height>.8) {
        for (const sign of [-1,1]) {
          const x=o.u+sign*o.half/2, half=o.half*.33;
          kit.material=colour;
          for(const [a,b] of [[.06,.25],[.3,.73],[.78,.95]]) {
            const base=y0+height*a, crown=y0+height*b;
            kit.material=colour==='yellow'?'timberPale':'timberDark';
            f.block(x-half,x+half,base,crown,d,d+.036);
            kit.material=colour;
            if(half>.066 && crown-base>.134) panel(x-half+.065,x+half-.065,base+.067,crown-.067,d+.044);
            for (const u of [x-half,x+half-.04]) f.block(u,u+.04,base,crown,d+.035,d+.063);
            for (const z of [base,crown-.04]) f.block(x-half,x+half,z,z+.04,d+.035,d+.063);
          }
          kit.material='timberDark';
          const u=o.u+sign*.068;
          f.block(u-.017,u+.017,y0+.4*height,y0+.49*height,d+.005,d+.058);
        }
      }
      return;
    }
    if (o.pane==='door' && (face.leaf==='glass' || face.leaf==='glassPair')) {
      const [a,b]=face.doorSpan ?? [0,1];
      const left=mix(l,r,a),right=mix(l,r,b);
      const glass=face.pale ? 'glassClear' : 'glass';
      const inset=face.splayed && !detail && !rise ? Math.min((left-l)*.44,(r-right)*.44,.46) : 0;
      const back=d-inset, kick=Math.min(.09,height*.1);
      const rel=face.vents ? lintel-Math.min(.45,height*.19) : lintel;
      const wing=(u:number,v:number,sign:number)=>{
        if (Math.abs(u-v)<.01) return;
        const x=v-sign*inset*.58;
        const panelTo=(m:string,base:number,crown:number,offset:number)=>{
          kit.material=m;
          panel(Math.min(u,x),Math.max(u,x),base,crown,d+offset);
          if (inset>0) kit.quad(f.at(x,base,d+offset),f.at(v,base,back+offset),
            f.at(v,crown,back+offset),f.at(x,crown,d+offset),f.out);
        };
        panelTo(glass,y0,rel,0);
        if (face.valance) {
          panelTo(face.valance,rel-.17*height,rel,.012);
          if (!detail) panelTo(face.valance,y0+kick,y0+kick*2,.012);
        }
        if (inset>0) {
          kit.material='stone';
          kit.tri(f.at(x,y0,d),f.at(v,y0,d),f.at(v,y0,back),UP);
          kit.tri(f.at(x,rel,d),f.at(v,rel,d),f.at(v,rel,back),DOWN);
        }
      };
      wing(l,left,1);
      wing(r,right,-1);
      if(face.displayBase && !inset) {
        kit.material=face.displayBase;
        for(const [a,b] of [[l,left],[right,r]]) if(b-a>.04)
          panel(a,b,y0,y0+Math.min(.48,height*.22),d+.016);
      }
      kit.material=glass;
      panel(left,right,y0,rel,back);
      if (inset>0) {
        kit.material='stone';
        for(const z of [y0,rel]) kit.quad(f.at(left,z,back),f.at(right,z,back),f.at(right,z,d),f.at(left,z,d),z===y0?UP:DOWN);
      }
      if (face.transom || rise) {
        fill(glass,lintel,top);
        round(colour,.074);
      }
      const mid=(left+right)/2,pair=face.leaf==='glassPair';
      if(face.glassGrid) {
        const [cols,rows]=face.glassGrid, bottom=face.halfPanel ? mix(y0,rel,.47) : y0;
        bars(colour,Array.from({length:cols-1},(_,i)=>mix(left,right,(i+1)/cols)),
          Array.from({length:rows-1},(_,i)=>mix(bottom,rel,(i+1)/rows)),.052,back+.034,bottom,rel);
        if (face.transom) bars(colour,[mid],[],.058,d+.034,rel,y1);
      }
      if(face.basePanel) {
        const height=face.halfPanel ? (rel-y0)*.47 : Math.min(.43,(rel-y0)*.24);
        kit.material=face.basePanel;
        for(const [a,b] of pair ? [[left,mid],[mid,right]] : [[left,right]]) {
          panel(a,b,y0,y0+height,back+.014);
          if(!detail && b-a>.26 && height>.19)
            f.block(a+.078,b-.078,y0+.065,y0+height-.064,back+.014,back+.048);
        }
      }
      // Only the moving leaf stops below the fixed transom. Both jambs
      // run up to the head, even where there is no arched frame above it.
      if(face.transom && rise) {
        bars(colour,[l,r],[],.073,d+.035);
        f.block(l,r,rel-.04,rel+.08,d+.013,d+.094);
      } else if (face.transom && !rise) bars(colour,[l,r],[y1],.052,d+.02);
      else bars(colour,[l,r],[],.052,d+.02,y0,rel);
      bars(colour,pair?[left,mid,right]:[left,right],[y0,rel],.034,back+.023,y0,rel);
      if (face.vents) {
        kit.material=colour;
        panel(l,r,rel,lintel,d+.026);
        if (!detail) {
          for(const x of [l+(r-l)*.13,r-(r-l)*.13]) {
            kit.material='slate';
            const w=(r-l)*.076;
            panel(x-w,x+w,rel+.065,lintel-.066,d+.035);
            kit.material=colour;
            for(let j=1;j<5;j++) {
              const u=mix(rel+.06,lintel-.06,j/5);
              f.block(x-w,x+w,u-.014,u+.014,d+.035,d+.079);
            }
          }
          f.block(l,r,lintel-.055,lintel+.012,d,.23);
          f.block(l,r,lintel-.111,lintel-.055,.07,.19);
        }
      }
      kit.material='iron';
      const lock=face.halfPanel ? y0+(rel-y0)*.36 : y0+Math.min(1.05,(rel-y0)*.51);
      for(const x of pair ? [mid-.09,mid+.09] : [face.handle==='right'?right-.14:left+.11]) {
        const half=face.halfPanel || pair ? .12 : .21;
        f.block(x-.018,x+.018,lock-half,lock+half,back+.061,back+.105);
        for (const z of [lock-half,lock+half-.034]) f.block(x-.017,x+.017,z,z+.034,back,back+.104);
      }
      return;
    }
    if (face.apron) {
      const sill=y0+height*.19;
      fill(face.apron==='stone' ? 'stoneOld' : face.apron,y0,sill);
      fill('glass',sill,top);
      bars(colour,[l,r],[sill,y1],.07);
      bars(face.apron==='stone' ? 'timberPale' : colour,[o.u],[y0],.055,d+.041,y0,sill);
      if (!detail) {
        kit.material=colour;
        for (const u of [l,o.u]) f.block(u+.055,u+o.half-.055,y0+.056,sill-.067,d,d+.04);
      }
      return;
    }
    const {sidelight,transom}=face;
    fill('glass',y0,top);
    bars(colour,[l,r],[y0,y1],.074);
    round(colour,.074);
    if (transom) bars(colour,[],[lintel],.085);
    if (o.pane==='door') {
      const a=sidelight==='left'?o.u:l, b=sidelight==='right'?o.u:r;
      kit.material=colour;
      if (sidelight) panel(o.u-.04,o.u+.04,y0,lintel,d+.034);
      panel(a,b,y0,y0+.11,d+.036);
      const lock=y0+Math.min(.94,(lintel-y0)*.47);
      panel(a,b,lock-.065,lock+.065,d+.036);
      if (!detail) {
        kit.material='iron';
        panel(b-.29,b-.12,lock-.034,lock+.034,d+.041);
      }
    }
    return;
  }
  if (o.bayDetail?.diamondTransom && y1-y0>.84) {
    const rail=y1-Math.min(.45,(y1-y0)*.26);
    fill('glass',y0,top);
    bars(frame,[l,r],[y0,rail,y1],.065);
    if (o.half>.4) bars(frame,[o.u],[],.058,d+.034,y0,rail);
    if (!detail) {
      bars(frame,[],[.25,.5,.75].map(t=>mix(y0,rail,t)),.034,d+.036,y0,rail);
      const points=[[l,(rail+y1)/2],[o.u,y1],[r,(rail+y1)/2],[o.u,rail]].map(([u,v])=>f.at(u,v,d+.042));
      points.forEach((p,i)=>kit.beam(p,points[(i+1)%4],.036,.036,f.out));
    }
    round(frame,.06);
    return;
  }
  if (o.bayDetail?.sideLights) {
    const a=mix(l,r,.24),b=mix(l,r,.76),rail=y1-.43;
    fill('glass',y0,top);
    bars(look.band,[a,b],[],.106,d+.06);
    bars(frame,[l,r,a-.075,a+.075,b-.075,b+.075],[y0,rail],.051,d+.044);
    bars(frame,[o.u],[],.051,d+.043,y0,rail);
    round(frame,.066);
    return;
  }
  if (o.balconyLight) {
    const rail=y1-(y1-y0)*.20;
    fill('glass',y0,top);
    bars(frame,[l,r],o.bayDetail?.transomPanes ? [y0,rail] : [y0,rail,y1],.078);
    bars(frame,[o.u],[],.069,d+.031,y0,rail);
    if (o.bayDetail?.transomPanes) {
      const n=clamp(Math.round(o.bayDetail.transomPanes),1,16);
      bars(o.bayDetail.transomFinish ?? o.colour ?? 'iron',[l,r,...Array.from({length:n-1},(_,i)=>mix(l,r,(i+1)/n))],[rail],.043,d+.072,rail,y1);
    }
    const runs=clamp(o.grid?.[1] ?? 1,1,16);
    if (!plain && runs>1) bars(frame,[],Array.from({length:runs-1},(_,i)=>mix(y0,rail,(i+1)/runs)),.039,d+.038,y0,rail);
    if (rise) round(o.bayDetail?.transomPanes ? 'iron' : frame,.068);
    return;
  }
  if (o.grid && (o.pane==='casement' || o.pane==='sash')) {
    const [nx,ny]=o.grid.map(k=>clamp(Math.round(k),1,16));
    if (o.bayDetail?.archedGrid || o.bayDetail?.lowerLouvre) {
      const louvre=o.bayDetail.lowerLouvre, cut=louvre ? mix(y0,top,.49) : y0;
      fill('glass',cut,top);
      if (louvre) {
        kit.material='slate';
        panel(l,r,y0,cut,d);
        kit.material=frame;
        const n=Math.max(2,Math.round((cut-y0)/.074));
        for(let i=0;i<n;i++) f.block(l,r,mix(y0,cut,i/n),mix(y0,cut,(i+.45)/n),d+.012,d+.059);
      }
      bars(frame,[l,r],[y0,cut],.057,d+.036);
      if (rise) round(frame,.061);
      else bars(frame,[],[y1],.055);
      if(!plain) {
        const tiers=louvre?Math.max(1,Math.floor(ny/2)):ny;
        bars(frame,Array.from({length:nx-1},(_,i)=>mix(l,r,(i+1)/nx)),[],.029,d+.04,cut,y1);
        for(let i=1;i<tiers;i++) {
          const line=mix(cut,top,i/tiers);
          if(line<y1)bars(frame,[],[line],i*2===tiers ? .064 : .031,d+.044,cut,y1);
        }
      }
      return;
    }
    fill('glass',y0,top);
    if (rise) {
      const base=y1-Math.min(.23,(y1-y0)*.2);
      bars(frame,[l,r],[y0,base],.071);
      bars(frame,[o.u],[],.071,d+.028,y0,base);
      round(frame,.071);
      if (!plain) bars(frame,Array.from({length:nx-1},(_,k)=>mix(l,r,(k+1)/nx)).filter(u=>Math.abs(u-o.u)>.04),
        Array.from({length:ny-1},(_,k)=>mix(y0,base,(k+1)/ny)),.027,d+.026,y0,base);
      return;
    }
    const sliding=o.pane==='sash', mid=(y1+y0)/2;
    bars(frame,sliding || nx%2!==0 ? [l,r] : [l,o.u,r],sliding ? [y0,mid,y1] : [y0,y1],.071);
    if (!plain) bars(frame,Array.from({length:nx-1},(_,k)=>mix(l,r,(k+1)/nx)).filter(u=>sliding || Math.abs(u-o.u)>.04),
      Array.from({length:ny-1},(_,k)=>mix(y0,y1,(k+1)/ny)).filter(h=>!sliding || Math.abs(h-mid)>.04),.027,d+.026);
    return;
  }
  if (o.roundFanlights) {
    fill(o.colour ?? 'door',y0,y1);
    const mid=y1-.23;
    bars('dark',[o.u],[mid-.23],.038,d+.025,y0,mid-.23);
    for (const x of [o.u-o.half*.5,o.u+o.half*.5]) {
      kit.material='glass';
      const p=(j:number)=>f.at(x+.145*Math.cos(j*Math.PI/8),mid+.145*Math.sin(j*Math.PI/8),d+.03);
      for (let j=0;j<16;j++) kit.tri(f.at(x,mid,d+.03),p(j),p(j+1),f.out);
    }
    return;
  }
  if (o.transom) {
    // Tall workshop gates keep a grid of glazing up to the segmental head.
    const short=o.lowTransom;
    const bottom=mix(y0,y1,short ? .83 : .61);
    fill(o.colour ?? 'timber',y0,bottom);
    fill(o.ventedGate ? 'dark' : 'glass',bottom,top);
    if (o.ventedGate && detail===0)
      bars('iron',[],Array.from({length:15},(_,i)=>mix(bottom,y1,(i+1)/16)),.055,d+.019,bottom,y1);
    const count=clamp(Math.round(o.half*4),3,12);
    bars(frame,Array.from({length:count+1},(_,k)=>mix(l,r,k/count)),short ? [bottom] : [bottom,mix(bottom,y1,.5)],.052,d+.03,bottom,y1);
    bars(frame,[o.u],[bottom],.05,d+.035,y0,bottom);
    round(frame,.052);
    return;
  }
  if (o.pane === 'sash' && look.simpleSash) {
    fill('glass',y0,top);
    bars(frame,[l,r],[y0,(y0+y1)/2,...(rise ? [] : [y1])],.078);
    round(frame,.078);
  } else if (o.pane === 'sash') { fill('glass', y0, top); bars(frame, plain ? [l, r] : o.half > 0.42 ? [l, l + o.half * 0.67, r - o.half * 0.67, r] : [l, o.u, r], plain ? [(y0 + y1) / 2] : [y0, y0 + (y1 - y0) * 0.27, (y0 + y1) / 2, y0 + (y1 - y0) * 0.77, ...(rise > 0 ? [] : [y1])], 0.055); round(frame, 0.055); }
  else if (o.pane === 'bare') fill('glass', y0, top);
  else if (o.pane === 'casement' && look.leafFinish && !plain) {
    // a fixed light over two leaves of another paint
    const rail = mix(y0, y1, .72);
    fill('glass', y0, top);
    bars(frame, [l, r], [y0, rail, ...(rise > 0 ? [] : [y1])], .075); round(frame, .075);
    bars(look.leafFinish, [l + .06, o.u, r - .06], [y0 + .06, rail - .06], .06, d + .02, y0 + .04, rail - .04);
  }
  else if (o.pane === 'casement') { fill('glass', y0, top); bars(frame, [l, o.u, r], plain ? [y1] : [y0, y0 + (y1 - y0) * 0.72, y1], 0.075); round(frame, 0.075); }
  else if (o.pane === 'plain') { fill('glass', y0, top); bars(frame, plain ? [o.u] : o.half > 0.9 ? [l, o.u, r] : [l, r], plain ? [] : rise > 0 ? [y0] : [y0, y1], 0.08); round(frame, 0.08); }
  else if (o.pane === 'shutter') { fill(o.colour ?? 'shutter', y0, top); if (!plain && !o.blind) bars('dark', [o.u], [], 0.03, d + 0.01); }
  else if (o.pane === 'inner') { fill(o.colour ?? 'plaster', y0, top); bars(frame, [o.u], plain ? [] : [y0 + (y1 - y0) * 0.55, y1], 0.075); round(frame, 0.075); } // light boards shut behind the glass
  else if (o.pane === 'lattice' && o.rests) fill('dark', y0, top); // (the lattice stands before the wall: latticeOnStones)
  else if (o.pane === 'lattice' && !detail) {
    // near by, thin laths; the size of the mesh is a guess
    fill('dark', y0, top); const wood = o.colour ?? 'timber', nu = Math.round((r - l) / LATH), nv = Math.round((y1 - y0) / LATH);
    bars(wood, Array.from({ length: nu - 1 }, (_, i) => mix(l, r, (i + 1) / nu)), [], 0.018); bars(wood, [], Array.from({ length: nv - 1 }, (_, i) => mix(y0, y1, (i + 1) / nv)), 0.018, d + 0.036);
    bars(wood, [l, r], rise > 0 ? [y0] : [y0, y1], 0.045, d + 0.042); round(wood, 0.045);
  }
  else if (o.pane === 'lattice') { fill('dark', y0, top); const nu = plain ? 3 : 5, nv = plain ? 4 : 7; bars(o.colour ?? 'timber', Array.from({ length: nu + 1 }, (_, i) => mix(l, r, i / nu)), Array.from({ length: nv + 1 }, (_, i) => mix(y0, y1, i / nv)), 0.028); round(o.colour ?? 'timber', 0.028); }
  else if (o.pane === 'half') { fill('dark', y0, top); kit.material = o.colour ?? 'timber'; panel(l, o.u, y0, y1, d + 0.03); if (rise > 0) for (let i = 0; i < segments / 2; i++) { const p = l + o.half * i * 2 / segments, q = l + o.half * (i + 1) * 2 / segments; kit.quad(f.at(p, y1, d + 0.03), f.at(q, y1, d + 0.03), f.at(q, archAt(bow, segments, q), d + 0.03), f.at(p, archAt(bow, segments, p), d + 0.03), f.out); } }
  else if (o.pane === 'door') {
    fill(o.colour ?? 'door', y0, top); const wideDoor = o.half > 0.75 || o.own;
    if (o.entryLeaf==='tilting') {
      bars('iron',[l,r],[y0,y1],.083,d+.025);
      return;
    }
    if (o.entryLeaf==='wicket') {
      const mid=o.u+o.half/2;
      kit.material='glass';
      panel(mid-.19,mid+.19,y0+1.12,y0+1.71,d+.025);
      bars('iron',[mid-.16,mid,mid+.16],[],.025,d+.035,y0+1.1,y0+1.74);
      kit.material='iron';
      for (const z of [1.12,1.69]) panel(mid-.19,mid+.19,y0+z,y0+z+.025,d+.036);
    }
    if (look.early && !detail) {
      plankDoor(f,l,r,y0,y1,d);
      return;
    }
    if (o.glazed && o.pairedLights && y1-y0>1.3) {
      kit.material='glass';
      for (const x of [l,o.u]) {
        if (o.pairedLights==='small') {
          const mid=mix(y0,y1,.54);
          for (const y of [mid-.26,mid+.018]) panel(x+.135,x+o.half-.135,y,y+.242,d+.025);
        } else panel(x+.085,x+o.half-.085,y0+.95,y1-.12,d+.025);
      }
      kit.material='dark';
      panel(o.u-.016,o.u+.016,y0,y1,d+.035);
    } else if (o.glazed && y1-y0 > 1 && o.half > .18) {
      kit.material = 'glass';
      panel(l+.105,r-.105,y0+.52,y1-.12,d+.025);
      if (o.grid && !plain) {
        const [nx,ny]=o.grid;
        kit.material=o.colour ?? 'door';
        for(let i=1;i<nx;i++) {
          const x=mix(l+.105,r-.105,i/nx);
          panel(x-.018,x+.018,y0+.52,y1-.12,d+.04);
        }
        for(let i=1;i<ny;i++) {
          const y=mix(y0+.52,y1-.12,i/ny);
          panel(l+.105,r-.105,y-.018,y+.018,d+.04);
        }
      }
      if (wideDoor && !o.clipped) {
        kit.material = o.colour ?? 'door';
        panel(o.u-.042,o.u+.042,y0+.02,y1-.09,d+.04);
      }
      if (o.clipped) {
        const c = Math.min(.25,o.half*.44);
        kit.material = o.colour ?? 'white';
        for (const sign of [-1,1]) {
          const end = o.u + sign*(o.half-.10);
          kit.tri(f.at(end,y1-.11,d+.035),f.at(end-sign*c,y1-.11,d+.035),f.at(end,y1-.11-c,d+.035),f.out);
        }
        panel(o.u-.035,o.u+.035,y0+.48,y1-.09,d+.04);
        panel(l+.085,r-.085,y1-.57,y1-.49,d+.04);
      }
      if (!plain) {
        kit.material = o.colour ?? 'door';
        panel(l+.05,r-.05,y0+.43,y0+.5,d+.04);
        kit.material = 'iron';
        panel(r-.085,r-.04,y0+.96,y0+1.08,d+.05);
      }
    } else if (o.fanlight && (y1-y0 > 2.35 || o.entryLeaf==='lowFanlight')) {
      const base = o.entryLeaf==='lowFanlight' ? y1-.37 : y0+(o.leaves ?? 2.06), head = y1-.05;
      kit.material = 'dark';
      panel(l+.04,r-.04,base,head,d+.02);
      if (!plain) {
        kit.material = 'jamb';
        const centre = (base+head)/2, radius = (head-base)*.45;
        panel(o.u-.016,o.u+.016,base,head,d+.032);
        for (const sign of [-1,1]) {
          const point = (t: number, inset: number) => {
            const a = t*2.7*Math.PI, scale = 1-t*.76+inset;
            return f.at(o.u+sign*(.5-.46*scale*Math.cos(a))*o.half, centre+radius*scale*Math.sin(a),d+.035);
          };
          for (let i=0;i<24;i++) kit.quad(point(i/24,-.04),point(i/24,.04),point((i+1)/24,.04),point((i+1)/24,-.04),f.out);
        }
      }
    } else if (y1 - y0 > 2.45 && !o.blind) { kit.material = 'glass'; panel(l + 0.08, r - 0.08, y0 + (o.leaves ?? 2.12), y1 - 0.08, d + 0.02); }
    if (!plain && o.folded) {
      const count = clamp(Math.ceil((r-l)/.17),3,44);
      bars('dark',Array.from({length:count-1},(_,i)=>mix(l,r,(i+1)/count)),[],.034,d+.026);
    } else if (!plain && !o.glazed) bars('dark', wideDoor ? [o.u] : [o.u - o.half * 0.33, o.u + o.half * 0.33], [], 0.025, d + 0.02, y0, o.blind ? y1 : Math.min(y1, y0 + (o.leaves ?? 2.05)));
  } else if (o.pane === 'halfdoor') { fill('dark', y0, top); kit.material = o.colour ?? 'door'; panel(l, r, y0, y0 + 1.15, d + 0.06); kit.material = 'timber'; panel(l, r, y0 + 1.1, y0 + 1.2, d + 0.09); }
  else if (o.pane === 'taberna') { // a Roman shop: open to the street over its whole width, or shut with boards
    if (o.trade === 'shut') shopShut(f, l, r, y0, y1, d, o.seed ?? 0); else { fill('dark', y0, top); shopWares(f, l, r, y0, y1, o.trade ?? 'wine', o.seed ?? 0); }
  } else if (o.pane === 'stall') { // a medieval shop: open over its counter, the flap propped up
    fill('dark', y0, top); kit.material = 'timber'; f.block(l, r, y0 + 0.62, y0 + 0.95, d, 0.32);
    // Fold the shutter against the wall above the counter on tight lanes.
    // Its outer edge must not project across the footway at head height.
    const narrow = (look.room ?? Infinity) < .9;
    const reach = narrow ? .29 : .85, tip = y1 - .1 + Math.sqrt(.83**2 + .22**2 - (reach-.02)**2);
    for (const normal of [UP, DOWN]) kit.quad(f.at(l, y1-.1, .02), f.at(r, y1-.1, .02), f.at(r, tip, reach), f.at(l, tip, reach), normal);
  } else if (o.pane === 'shop') { const c = o.colour ?? 'door'; fill('glass', y0, top); bars(c, o.half > 1 ? [l, l + o.half * 0.66, r - o.half * 0.66, r] : [l, r], [y1], 0.1); round(c, 0.1); kit.material = c; panel(l, r, y0, y0 + 0.55, d + 0.05); }
  else if (o.pane === 'loggia') { fill('glass', y0, top); bars(frame, [l, o.u, r], [y1], 0.09); round(frame, 0.09); }
  else fill('dark', y0, top);
  if (look.streetJoinery && !detail && !lit) {
    // Conjectural panel divisions, straps and hatch stays. No goods or signs.
    if (o.pane === 'stall') {
      kit.material = 'timber';
      for (const x of [l+.045, r-.045]) {
        f.block(x-.042, x+.042, y0+.9, y1-.04, d, .045);
        const left = f.at(x-.035, y1-.53, .03), right = f.at(x+.035, y1-.53, .03);
        const endL = f.at(x-.035, y1+.08, .74), endR = f.at(x+.035, y1+.08, .74);
        kit.quad(left, right, endR, endL, UP);
        kit.quad(left, endL, endR, right, DOWN);
        f.block(x-.045,x+.045,y1+.045,y1+.12,.71,.79);
      }
      f.block(l-.05,r+.05,y0+.95,y0+1,d,.37);
      f.block(l,r,y1+.055,y1+.13,.8,.86);
      kit.material = 'door';
      const count = Math.ceil((r-l)/.19);
      for (let i=0;i<count;i++) f.panel(mix(l,r,i/count)+.006,mix(l,r,(i+1)/count)-.006,y0+.02,y0+.91,.018);
    } else if (o.pane === 'door' || o.pane === 'halfdoor' || o.pane === 'shutter' || o.pane === 'half') {
      const end = o.pane === 'half' ? o.u : r, high = o.pane === 'halfdoor' ? y0+1.1 : y1;
      const depth = d + (o.pane === 'halfdoor' ? .07 : o.pane === 'half' ? .04 : .018);
      if (high-y0 > .45) {
        kit.material = 'dark';
        const n = Math.ceil((end-l)/.21);
        for (let i=1;i<n;i++) {
          const u = mix(l,end,i/n);
          panel(u-.008,u+.008,y0+.02,high-.012,depth);
        }
        kit.material = 'iron';
        for (const h of [y0+.17,high-.2]) {
          f.block(l,l+(end-l)*.38,h,h+.044,depth,depth+.025);
          if(o.pane==='shutter') f.block(r-(r-l)*.38,r,h,h+.044,depth,depth+.025);
        }
      }
    }
  }
  if (o.awning && detail === 0) { kit.material = o.awning; const a = [f.at(l - 0.15, y1 + 0.3, 0.04), f.at(r + 0.15, y1 + 0.3, 0.04), f.at(r + 0.15, y1 - 0.16, 0.95), f.at(l - 0.15, y1 - 0.16, 0.95)] as const; kit.quad(...a, UP); kit.quad(...a, DOWN); if (o.awning.startsWith('tile')) { kit.material = 'timber'; f.panel(l - 0.15, r + 0.15, y1 - 0.26, y1 - 0.16, 0.95); for (const u of [l - 0.1, r + 0.1]) { const q = [f.at(u - 0.04, y1 - 0.75, 0.03), f.at(u + 0.04, y1 - 0.75, 0.03), f.at(u + 0.04, y1 - 0.2, 0.88), f.at(u - 0.04, y1 - 0.2, 0.88)] as const; kit.quad(...q, UP); kit.quad(...q, DOWN); } } else f.panel(l - 0.15, r + 0.15, y1 - 0.32, y1 - 0.16, 0.95); } // (one goes under it, in a lane of three metres too)
}

/** how high over the floor the panel under a window begins, m */
const APRON = 0.12;
/** Stone balcony on brackets. The slab, balusters, columns and canopy share one bowed edge. */
function coveredBalcony(f: Facade, o: Hole, y: number, stone: string, detail: Detail) {
  const { kit, at } = f, w = o.canopy!, height = y + o.y1 + (o.rise ?? 0) + 0.54;
  if (o.squareCanopy) {
    const left=o.u-w,right=o.u+w;
    kit.material=stone;
    f.block(left,right,y-.18,y+.04,0,.81);
    free(f).block(left,right,y+.04,y+1.02,.64,.8);
    for (const x of [left,right-.16]) f.block(x,x+.16,y+.04,y+1.02,0,.64);
    free(f).block(right-.21,right-.03,y+1.02,height,.59,.77);
    // The roof slope that trims the wall goes on in thought past the eaves: this one stands out farther and stays whole.
    const { trim } = kit; kit.trim=null;
    kit.material='tile';
    free(f).block(left-.03,right+.03,height,height+.13,0,.88);
    kit.trim=trim;
    return;
  }
  const depth = (t: number) => 0.66 + 0.64 * (1 - t*t), steps = detail ? 6 : 14;
  kit.material = stone;
  for (const [low, high, width] of [[y-0.21, y+0.07, 0], [y+0.90, y+1.04, 0.2], [height, height+0.22, 0]]) {
    for (let k=0; k<steps; k++) {
      const point = (i: number, h: number, rear: boolean) => {
        const t = 2*i/steps-1;
        return at(o.u+w*t,h,rear ? (width ? depth(t)-width : 0) : depth(t));
      };
      for (const back of [false,true]) {
        kit.quad(point(k,low,back),point(k+1,low,back),point(k+1,high,back),point(k,high,back),back ? f.out.clone().negate() : f.out);
      }
      for (const h of [low,high]) kit.quad(point(k,h,false),point(k+1,h,false),point(k+1,h,true),point(k,h,true),h===low ? DOWN : UP);
      for (const j of [k,k+1]) if (j === 0 || j === steps)
        kit.quad(point(j,low,false),point(j,high,false),point(j,high,true),point(j,low,true),at(j ? 1 : -1,0,0).sub(at(0,0,0)));
    }
  }
  for (const sign of [-1,1]) {
    const x = o.u+sign*(w-0.1);
    f.block(x-0.085,x+0.085,y+0.06,y+1.04,0,0.63);
  }
  for (let i=0; i<=steps; i++) {
    const t = 1.82*i/steps-0.91, u = o.u+w*t, out = depth(t)-0.115;
    const column = i === 0 || i === steps || i === Math.round(steps/3) || i === Math.round(steps*2/3);
    if (column) {
      const p = at(u,0,out);
      turned(kit,p.x,p.z,[[.14,y+.06],[.14,y+1.12],[.095,y+1.19],[.09,height-.18],[.16,height-.1],[.16,height]],detail ? 5 : 10);
      for (let j=0;j<3;j++) f.block(u-0.11,u+0.11,y-0.36-j*0.14,y-0.21-j*0.14,0,out*(0.86-j*0.28));
    } else if (!detail) f.block(u-0.044,u+0.044,y+0.07,y+0.91,out-0.06,out+0.06);
  }
}

/** A window above the cornice with a shallow, arched cap. Its base runs back into the roof. */
function atticWindow(f: Facade, u: number, top: number, half: number, look: Look, detail: Detail) {
  const { kit, at } = f, w = Math.min(1.13,half*0.84), y = top + 2.12;
  const a = u-w, b = u+w, d = 0.13;
  kit.material = look.wall;
  free(f).block(a,b,top-0.18,y,-1.62,d);
  kit.material = look.band;
  f.block(a-0.12,b+0.12,top-0.06,top+0.13,-0.26,d+0.16);
  const curve = archCurve(w+0.08,0.42,12);
  for (let k=1; k<curve.length; k++) {
    const [l,h] = curve[k-1], [r,j] = curve[k];
    kit.material = look.wall;
    kit.quad(at(u+l,y,d),at(u+r,y,d),at(u+r,y+j,d),at(u+l,y+h,d),f.out);
    kit.material = look.band;
    kit.quad(at(u+l,y+h,d+0.13),at(u+r,y+j,d+0.13),at(u+r,y+j+0.14,d+0.13),at(u+l,y+h+0.14,d+0.13),f.out);
    kit.quad(at(u+l,y+h+0.14,d+0.13),at(u+r,y+j+0.14,d+0.13),at(u+r,y+j+0.14,-1.62),at(u+l,y+h+0.14,-1.62),UP);
    kit.quad(at(u+l,y,-1.62),at(u+r,y,-1.62),at(u+r,y+j+0.14,-1.62),at(u+l,y+h+0.14,-1.62),f.out.clone().negate());
  }
  const span = w*0.57;
  kit.material = look.band;
  f.panel(u-span-0.09,u+span+0.09,top+0.2,y-0.04,d+0.012);
  kit.material = 'glass';
  f.panel(u-span,u+span,top+0.29,y-0.13,d+0.024);
  if (!detail) {
    kit.material = look.frame ?? 'white';
    f.panel(u-0.032,u+0.032,top+0.29,y-0.13,d+0.04);
    f.panel(u-span,u+span,y-0.55,y-0.48,d+0.04);
  }
}

/** A single outline can retain several plaster colours. Split the actual face panels,
 * so a stripe never paints over the windows and leaves the shared roof alone. */
function colouredWall(f: Facade, length: number, wall: string, [left, right, colour]: NonNullable<Look['wallSection']>): Facade {
  const a = (clamp(left,0,1)-.5)*length, b = (clamp(right,0,1)-.5)*length;
  if (!(b>a)) return f;
  return { ...f, panel(x0,x1,y0,y1,d) {
    if (d !== 0 || f.kit.material !== wall || x1 <= a || x0 >= b) return f.panel(x0,x1,y0,y1,d);
    if (x0 < a) f.panel(x0,a,y0,y1,d);
    f.kit.material = colour;
    f.panel(Math.max(a,x0),Math.min(x1,b),y0,y1,d);
    f.kit.material = wall;
    if (x1 > b) f.panel(b,x1,y0,y1,d);
  }};
}

/** A bowed iron rail and projecting stone slab. Unlike an enclosed oriel
 * the stone arch and the fixed lights are in the plane of the wall. */
function curvedRail(f:Facade,o:Hole,y:number,look:Look,detail:Detail) {
  const {kit,at,out}=f, n=detail?8:24, w=o.half+.17;
  const point=(k:number,t:number,extra=0)=>{
    const a=k*Math.PI/n;
    return at(o.u-w*Math.cos(a),y+t,.065+.67*Math.sin(a)+extra);
  };
  const top=at(o.u,y,0),bottom=at(o.u,y-.22,0);
  for(let i=0;i<n;i++) {
    kit.material=look.balconyBase ?? look.band;
    kit.tri(top,point(i,0),point(i+1,0),UP);
    kit.tri(bottom,point(i,-.22),point(i+1,-.22),DOWN);
    kit.quad(point(i,-.22),point(i+1,-.22),point(i+1,0),point(i,0),out);
    if(!detail) {
      kit.beam(point(i,-.04,.02),point(i+1,-.04,.02),.082,.071,UP);
      kit.beam(point(i+.5,-.21),point(i+.5,-.078,.014),.049,.058,out);
    }
    kit.material=look.railFinish ?? 'iron';
    for(const dy of [.09,.78,.96])kit.beam(point(i,dy),point(i+1,dy),.036,.039,UP);
    kit.beam(point(i,0),point(i,.975),.027,.03,out);
    if(!detail && i%4===0) {
      const curve=(j:number)=>point(i+2+1.6*Math.cos(j*Math.PI/6),.44+.256*Math.sin(j*Math.PI/6));
      for(let j=0;j<12;j++)kit.beam(curve(j),curve(j+1),.023,.024,out);
    }
  }
  kit.beam(point(n,0),point(n,.975),.027,.03,out);
}

/** Tile joints stop at the masonry reveals. Use the same origin across
 * consecutive courses and leave openings completely clear. */
function ceramicJoints(f:Facade,start:number,end:number,y:number,base:number,top:number,holes:Hole[],wide:number) {
  const step=.164, w=.006;
  f.kit.material='limeTan';
  const lines=(a:number,b:number,low:number,high:number)=>{
    if (b<=a || high<=low) return;
    for(let u=Math.ceil(a/step)*step;u+w<b;u+=step) f.panel(u,u+w,low,high,.009);
    for(let v=Math.ceil(low/step)*step;v+w<high;v+=step) f.panel(a,b,v,v+w,.01);
  };
  let x=start;
  for(const o of holes) {
    const a=o.u-o.half-wide,b=o.u+o.half+wide;
    lines(x,a,base,top);
    lines(a,b,base,y+o.y0-wide);
    lines(a,b,y+o.y1+(o.rise??0)+wide,top);
    x=b;
  }
  lines(x,end,base,top);
}

/** Stonework follows the actual spring and sill, including a stepped threshold. */
function carvedOpening(f: Facade, o: Hole, foot:number, spring:number, band:string) {
  const {kit,out,at}=f, {u,half,rise=0}=o;
  if (!rise) return;
  kit.material=band;
  if (o.shopfront?.twistedArch) {
    for (const sign of [-1,1]) {
      const x=u+sign*(half+.13);
      f.block(x-.153,x+.153,foot,foot+.41,0,.24);
      f.block(x-.16,x+.16,foot+.41,foot+.49,0,.273);
      f.block(x-.089,x+.089,foot+.49,spring-.13,.014,.187);
      // Two intertwined ribs around the shaft, widening at the spring.
      for (const offset of [0,Math.PI]) {
        const pos=(i:number)=>{
          const a=offset+i*Math.PI/12;
          return at(x+.09*Math.cos(a),mix(foot+.49,spring-.13,i/36),.128+.081*Math.sin(a));
        };
        for(let i=0;i<36;i++) kit.beam(pos(i),pos(i+1),.061,.064,out);
      }
      for(let j=0;j<3;j++){
        const w=.12+.025*j;
        f.block(x-w,x+w,spring-.179+j*.093,spring-.104+j*.093,0,.27+j*.021);
      }
      const rib=(j:number)=>at(u+sign*(half+.125)*Math.sin(j*Math.PI/24),
        spring+(rise+.27)*Math.cos(j*Math.PI/24),.186);
      for(let j=0;j<12;j++) kit.beam(rib(j),rib(j+1),.119,.154,out);
    }
  }
  if(o.bayDetail?.fanTracery) {
    for(const x of [u-half-.091,u+half+.091]) {
      f.block(x-.054,x+.054,foot+.08,spring-.09,0,.174);
      for(const h of [foot+.092,spring-.13]) f.block(x-.108,x+.108,h,h+.113,0,.213);
    }
    const m=Math.min(half,rise);
    f.block(u-half,u+half,spring-.04,spring+.039,-.14,.026);
    for(let i=0;i<7;i++){
      const a=(i+.5)*Math.PI/7;
      kit.beam(at(u+.34*m*Math.cos(a),spring+.34*m*Math.sin(a),.018),
        at(u+half*Math.cos(a),spring+rise*Math.sin(a),.018),.051,.055,out);
    }
    rim(f,{u,half:m*.36,spring,rise:m*.36},12,.052,.045);
  }
  if(o.bayDetail?.ogeePair) {
    for(const sign of [-1,1]) {
      const x=u+sign*(half+.076);
      f.block(x-.055,x+.055,foot,spring,0,.145);
      for(const h of [foot,spring-.08]) f.block(x-.105,x+.105,h,h+.117,0,.23);
      const rib=(i:number)=>at(u+sign*(half+.08)*i/16,spring+
        rise*(.54+.92*Math.sin(i*Math.PI/16)-.54*i/16),.111);
      for(let i=0;i<16;i++)kit.beam(rib(i),rib(i+1),.135,.19,out);
    }
  }
}

/** Moulded lintels and a bowed polychrome panel between two existing lights. */
function ceramicCrest(s:Side, holes:Hole[], base:number, detail:Detail) {
  if(holes.length!==2) return;
  const {f,l}=s, {kit,at,out}=f;
  const left=holes[0],right=holes[1], a=left.u+left.half+.14,b=right.u-right.half-.14;
  if(b-a<.7) return;
  const low=base+Math.min(left.y0,right.y0)-.055, high=base+Math.min(left.y1,right.y1);
  const mid=(a+b)/2, w=(b-a)/2;
  kit.material='white';
  f.block(.22-l/2,l/2-.22,low-.18,low-.025,0,.29);
  for(const o of holes) {
    for(const sign of [-1,1]) {
      const x=o.u+sign*(o.half+.087);
      f.block(x-.095,x+.095,low,high+.11,0,.237);
      kit.beam(at(x,low,.155),at(x,high-.19,.34),.141,.135,out);
    }
    f.block(o.u-o.half-.317,o.u+o.half+.317,high+.067,high+.186,0,.389);
  }
  const cap=(u:number)=>low+(high-low)*(.48+.19*(1-((u-mid)/w)**2));
  for(let i=0;i<20;i++) {
    const x=mix(a,b,i/20), z=mix(a,b,(i+1)/20);
    kit.material='limeSand';
    kit.quad(at(x,low,.073),at(z,low,.073),at(z,cap(z),.073),at(x,cap(x),.073),out);
    kit.material='white';
    kit.beam(at(x,cap(x),.142),at(z,cap(z),.142),.187,.243,out);
    if(!detail) {
      const c=(x+z)/2;
      f.block(c-.029,c+.029,cap(c)-.031,cap(c)+.028,.24,.286);
    }
  }
  for(const sign of [-1,1]){
    const x=sign*(l/2-.25);
    kit.material='white';
    kit.beam(at(x,low+.11,.141),at(sign<0?left.u-left.half-.134:right.u+right.half+.134,cap(a),.141),.181,.242,out);
    if(detail) continue;
    for(const [j,colour] of ['red','azulejo','shutter'].entries()){
      kit.material=colour;
      const pos=(i:number)=>at(mid+sign*w*(.14+.754*i/22+.059*Math.cos(i*.68+j)),low+(high-low)*(.246+.143*Math.sin(i*.34+j*1.77)+.035*Math.cos(i*.68+j)),.112+j*.01);
      for(let i=0;i<22;i++)kit.beam(pos(i),pos(i+1),.041,.034,out);
    }
  }
  kit.material='ochre';
  const point=(j:number)=>at(mid+.162*Math.cos(j*Math.PI/10),low+(high-low)*.29+.179*Math.sin(j*Math.PI/10),.178);
  for(let i=0;i<20;i++)kit.beam(point(i),point(i+1),.055,.052,out);
}

/** Told of every row of openings where a wall draws it, whatever parts the house is made of. The check of joints listens here. */
export const openingWatch = new WeakMap<MeshKit, (f: Facade, y: number, holes: readonly Hole[]) => void>();

/** Plain pieces of one wall between its openings, all storeys together: from `u0` to `u1` along it and `v0` to `v1` up. */
type WallSheet = { m: string; u0: number; u1: number; v0: number; v1: number }[];
/** The same wall in fewer pieces: storey on storey, and side by side, where a whole edge is shared. */
function joinedWalls(sheet: WallSheet): WallSheet {
  const same = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  let left = sheet;
  for (const [lo, hi, a, b] of [['v0', 'v1', 'u0', 'u1'], ['u0', 'u1', 'v0', 'v1']] as const) {
    const out: WallSheet = [];
    for (const w of [...left].sort((p, q) => p[lo] - q[lo])) {
      const on = out.find((o) => o.m === w.m && same(o[hi], w[lo]) && same(o[a], w[a]) && same(o[b], w[b]));
      if (on) on[hi] = w[hi]; else out.push({ ...w });
    }
    left = out;
  }
  return left;
}
/** Openings side by side with their heads on one line share one strip of wall over them, and with their feet on one line one strip under them:
 * a piece over and under each would take a tenth more triangles for the same wall. A number is where the strip of the run that starts here ends. */
function wallStrips(y: number, holes: readonly Hole[], wide: number) {
  const over: (number | 'joined' | undefined)[] = [], under: (number | 'joined' | undefined)[] = [];
  const lines = holes.map((o) => {
    const s = o.own ? 0 : wide, door = !o.lowSill && o.y0 < 0.3 || o.raisedEntry;
    return { end: o.u + o.half + s, head: (o.rise ?? 0) > 0 ? undefined : y + o.y1 + s, foot: o.apron && !door ? undefined : y + o.y0 - (door ? 0 : s) };
  });
  const join = (marks: typeof over, line: (i: number) => number | undefined) => {
    for (let i = 0, first = 0; i < lines.length; i++) {
      const level = line(i);
      if (i && level !== undefined && level === line(first)) { marks[i] = 'joined'; marks[first] = lines[i].end; } else first = i;
    }
  };
  join(over, (i) => lines[i].head); join(under, (i) => lines[i].foot);
  return { over, under };
}

/** One floor of a wall with its openings: real recesses close by, dark panes on the wall from afar. */
function row(f: Facade, l: number, y: number, y0: number, y1: number, holes: Hole[], wall: string, look: Look, detail: Detail, plain: boolean, start = -l/2, end = l/2, sheet?: WallSheet) {
  const { kit, panel, at, out } = f;
  const stacked=holes.find(o=>o.cellarLight);
  if (stacked?.cellarLight) {
    const light=stacked.cellarLight, split=y+(light.y1+stacked.y0)/2;
    const left=stacked.u-stacked.half-look.wide, right=stacked.u+stacked.half+look.wide;
    const index=holes.indexOf(stacked);
    if (left>start) row(f,l,y,y0,y1,holes.slice(0,index),wall,look,detail,plain,start,left,sheet);
    row(f,l,y,y0,split,[{...light,u:stacked.u,pane:'dark'}],wall,look,detail,plain,left,right,sheet);
    row(f,l,y,split,y1,[{...stacked,cellarLight:undefined}],wall,look,detail,plain,left,right,sheet);
    if (right<end) row(f,l,y,y0,y1,holes.slice(index+1),wall,look,detail,plain,right,end,sheet);
    return;
  }
  openingWatch.get(kit)?.(f, y, holes);
  if (look.early && detail < 2) {
    for (const [i,o] of holes.entries()) {
      const prev = holes[i-1], next = holes[i+1];
      earlyOpening(f,o,y,prev ? prev.u+prev.half+.02 : start,next ? next.u-next.half-.02 : end,y1,detail===1);
    }
  }
  if(!detail && look.tiledCourse) ceramicJoints(f,start,end,y,y0,y1,holes,look.wide);
  if (detail > 0 && !holes.some(o=>o.through)) {
    // Beside a through passage the caller omits the continuous backing wall.
    if (look.passage && y1>y0) { kit.material=wall; panel(start,end,y0,y1,0); }
    for (const o of holes) {
      if (look.wide && holes.length < 7) { kit.material = look.band; panel(o.u - o.half - look.wide, o.u + o.half + look.wide, y + (o.apron ? APRON : o.y0 - (o.y0 > 0.3 ? look.wide : 0)), y + o.y1 + (o.rise ?? 0) * 0.8 + look.wide, 0.045); }
      kit.material = litPane(f, o, y, look) ?? (o.pane === 'shutter' ? o.colour ?? 'shutter' : o.pane === 'door' ? o.colour ?? 'door' : o.pane === 'half' || o.pane === 'halfdoor' || o.pane === 'stall' || o.pane === 'dark' ? 'dark' : o.pane === 'taberna' ? o.trade === 'shut' ? 'timber' : 'dark' : 'glass');
      if (o.shopfront) pane(f,o,y,.08,look,detail,plain);
      else panel(o.u - o.half, o.u + o.half, y + o.y0, y + o.y1 + (o.rise ?? 0) * 0.8, 0.08);
      if (o.balcony && o.rail && o.bayDetail?.stoneBalusters) largoBalcony(f,o.rail,y,o.bayDetail.stoneBalusters,detail);
      else if(o.balcony && o.bayDetail?.curvedRail) curvedRail(f,o,y,look,detail);
      else if (o.balcony && o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (o.balcony) balcony(f, o.rail?.[0] ?? o.u - o.half - (o.flush && o.crossed ? 0 : 0.3), o.rail?.[1] ?? o.u + o.half + (o.flush && o.crossed ? 0 : 0.3), y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish, look.balconyApron, o.crossed,o.turnRail);
    }
    return;
  }
  let from = start;
  const strips = wallStrips(y, holes, look.wide);
  const plaster = (u0: number, u1: number, v0: number, v1: number) => { if (sheet) sheet.push({ m: kit.material, u0, u1, v0, v1 }); else panel(u0, u1, v0, v1, 0); };
  for (const [i, o] of holes.entries()) {
    const over = strips.over[i], under = strips.under[i];
    const s = o.own ? 0 : look.wide, a = o.u - o.half, b = o.u + o.half, L = a - s, R = b + s, door = !o.lowSill && o.y0 < 0.3 || o.raisedEntry, foot = y + o.y0 - (door ? 0 : s), spring = y + o.y1, rise = o.rise ?? 0, d = o.pane === 'loggia' ? 1.15 : o.pane === 'taberna' ? o.trade === 'shut' ? 0.13 : SHOP_DEEP : o.recess ?? look.deep, side = (k: number) => at(k, 0, 0).sub(at(0, 0, 0));
    const segments = look.archSegments ?? ARC;
    const inner = archCurve(o.half, rise, segments), outer = rise > 0 ? archCurve(o.half + s, rise + s, segments) : [[-o.half - s, s], [o.half + s, s]];
    kit.material = wall;
    if (L > from + 1e-3) plaster(from, L, under === 'joined' ? foot : y0, over === 'joined' ? spring + s : y1);
    // (the stones a lattice rested on, by the lower corners of the window)
    if (o.rests && !door && detail < 2) { latticeOnStones(f, o.u - o.half - s, o.u + o.half + s, foot, spring + rise + s, look.band, o.colour ?? 'timber', detail); kit.material = wall; }
    if (o.apron && !door) { const low = y + APRON, e = s * 0.8; panel(L, R, y0, low, 0); kit.material = look.band; panel(L, R, low, foot, 0); kit.material = o.apron; panel(L + e, R - e, low + e, foot - 0.03, 0.02); kit.material = wall; }
    else if (under !== 'joined' && foot > y0 + 1e-3) plaster(L, under ?? R, y0, foot);
    if (over !== 'joined' && (over !== undefined || (look.wallSection && !rise))) plaster(L,over ?? R,spring+s,y1);
    else if (over === undefined) for (let i = 0; i < outer.length - 1; i++) kit.quad(at(o.u + outer[i][0], spring + outer[i][1], 0), at(o.u + outer[i + 1][0], spring + outer[i + 1][1], 0), at(o.u + outer[i + 1][0], y1, 0), at(o.u + outer[i][0], y1, 0), out);
    if (s > 0) {
      kit.material = look.band;
      if (!door) panel(L, R, foot, y + o.y0, 0);
      for (const [p, q] of [[L, a], [b, R]]) panel(p, q, y + o.y0, spring, 0);
      if (rise <= 0) panel(L, R, spring, spring + s, 0);
      else for (let i = 0; i < inner.length - 1; i++) kit.quad(at(o.u + inner[i][0], spring + inner[i][1], 0), at(o.u + inner[i + 1][0], spring + inner[i + 1][1], 0), at(o.u + outer[i + 1][0], spring + outer[i + 1][1], 0), at(o.u + outer[i][0], spring + outer[i][1], 0), out);
      if (look.grand && rise <= 0) f.block(L - 0.1, R + 0.1, spring + s + 0.05, spring + s + 0.19, 0, 0.16);
      if (o.sill) f.block(L - 0.05, R + 0.05, foot, foot + 0.09, 0, 0.09);
    }
    if (o.through) { from=R; continue; }
    const lit = litPane(f, o, y, look);
    if (lit && (kit.material === 'stone' || kit.material === 'stoneOld')) kit.material += 'Candle';
    if (o.shopfront?.reveal) kit.material=o.shopfront.reveal;
    for (const [k, u] of [[1, a], [-1, b]]) kit.quad(at(u, y + o.y0, 0), at(u, spring, 0), at(u, spring, -d), at(u, y + o.y0, -d), side(k));
    const reveal = kit.material; if (o.walk) kit.material = o.walk;
    kit.quad(at(a, y + o.y0, 0), at(b, y + o.y0, 0), at(b, y + o.y0, -d), at(a, y + o.y0, -d), UP); kit.material = reveal;
    for (let i = 0; i < inner.length - 1; i++) { const p = inner[i], q = inner[i + 1]; kit.quad(at(o.u + p[0], spring + p[1], 0), at(o.u + q[0], spring + q[1], 0), at(o.u + q[0], spring + q[1], -d), at(o.u + p[0], spring + p[1], -d), v3(0, -1, 0).addScaledVector(side(1), -(p[0] + q[0]) * 0.6)); }
    if (!look.empty || (o.pane === 'shutter' && o.blind)) pane(f, o, y, -d, look, detail, plain, lit);
    if (o.rollerDrop && !rise) {
      const base = spring - (spring-y-o.y0)*o.rollerDrop;
      kit.material=o.rollerFinish ?? 'white';
      f.block(a,b,base,spring,-.018,.012);
      if (!detail) {
        kit.material=o.rollerSlit ?? 'plaster';
        for(let v=base+.025;v<spring-.01;v+=.068) f.block(a,b,v,v+.009,.012,.019);
      }
    }
    if(o.shopfront?.foldedSides && o.pane==='door' && d>.2) {
      // The visible white stacks run along the returns, leaving the passage open.
      const w=Math.min((b-a)*.06,.185), end=-d*.78;
      kit.material=o.colour ?? 'ironWhite';
      for(const [x,sign] of [[a,1],[b,-1]]) {
        const u=(s:number)=>x+sign*w*s;
        f.block(Math.min(x,u(.8)),Math.max(x,u(.8)),foot+.016,spring-.03,end,-.062);
        if (!detail) for(const [from,to] of [[.06,.36],[.55,.97]]) {
          const left=Math.min(u(from),u(to)),right=Math.max(u(from),u(to));
          f.block(left,right,foot+.016,spring-.03,end-.03,from>.5?-.038:.013);
        }
      }
    }
    if(o.shopfront?.checkedFloor && !detail && d>.2) {
      const cols=Math.max(2,Math.round((b-a)/.33)),rows=Math.max(1,Math.round(d/.33));
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const p=mix(a,b,i/cols),q=mix(a,b,(i+1)/cols);
        const t=foot+.008, near=-j*d/rows, far=-(j+1)*d/rows;
        kit.material=(i+j)%2?'white':'dark';
        kit.quad(at(p,t,near),at(q,t,near),at(q,t,far),at(p,t,far),UP);
      }
    }
    if (!detail && (o.shopfront?.twistedArch || o.bayDetail?.fanTracery || o.bayDetail?.ogeePair))
      carvedOpening(f,o,foot,spring,look.band);
    if (detail<2 && o.bayDetail && (o.bayDetail.cusped || o.bayDetail.painted || o.bayDetail.octagon)) manuelineOpening(kit,f,o,foot,spring,look.band);
    if (o.shopfront?.portico && o.pane==='door' && !rise) {
      // The sill follows this doorway, not the midpoint of the sloping wall.
      const base=foot, width=o.half+.34, reach=.94;
      const bed=spring+.14, peak=bed+Math.min(width*.52,y1-bed-.17);
      if (peak>bed+.1) {
        kit.material=look.band;
        f.block(o.u-width,o.u+width,base-.17,base,0,reach);
        // Stepped base and capital on both sides of the clear opening.
        for(const x of [a-.11,b+.11]) {
          f.block(x-.19,x+.19,base,base+.21,reach-.41,reach-.03);
          kit.material='limeCream';
          const p=at(x,0,reach-.22);
          turned(kit,p.x,p.z,[[.169,base+.21],[.169,base+.278],[.146,base+.32],[.125,bed-.36],[.161,bed-.29]],detail ? 6 : 12);
          kit.material=look.band;
          f.block(x-.18,x+.18,bed-.29,bed-.14,reach-.4,reach-.04);
        }
        f.block(o.u-width,o.u+width,bed-.14,bed,0,reach);
        kit.tri(at(o.u-width,bed,reach),at(o.u+width,bed,reach),at(o.u,peak,reach),out);
        kit.material='stoneDark';
        f.block(o.u-width-.03,o.u+width+.03,bed-.04,bed+.035,0,reach+.04);
        for(const u of [o.u-width,o.u+width]) {
          kit.quad(at(u,bed,0),at(u,bed,reach),at(o.u,peak,reach),at(o.u,peak,0),UP);
          kit.beam(at(u,bed,reach),at(o.u,peak,reach),.1,.135,out);
        }
      }
    }
    if (o.bayDetail?.shutterBox) {
      kit.material=o.bayDetail.shutterBox;
      f.block(L-.025,R+.025,spring+rise,spring+rise+.18,0,.205);
    }
    if (o.bayDetail?.blocked && !detail) {
      const wide=s+.09, low=door ? y+o.y0 : foot;
      bossedBlocks(f,a,-1,wide,low,spring+s,.085); bossedBlocks(f,b,1,wide,low,spring+s,.085);
    }
    if (o.bayDetail?.stoneCap && !detail) {
      const t=spring+rise+s;
      kit.material=look.band;
      f.block(L-.045,R+.045,t,t+.073,0,.117);
      f.block(L-.101,R+.101,t+.073,t+.134,0,.173);
    }
    if (o.bayDetail?.insetRail && detail<2) {
      const m=o.frame ?? look.frame ?? 'white', e=o.half-.02;
      kit.material=m;
      for (const t of [.1,.88]) f.block(o.u-e,o.u+e,y+t-.025,y+t+.025,-.09,-.04);
      const n=detail ? 4 : 9;
      for (let i=0;i<=n;i++) { const x=o.u-e+2*e*i/n; f.block(x-.012,x+.012,y+.05,y+.88,-.08,-.05); }
    }
    if (o.bayDetail?.wideHood && !detail) {
      // Two raking pieces of cornice over three bays, open at the top.
      const base=spring+rise+s+.1, W=o.bayDetail.wideHood, high=W*.2;
      kit.material=look.band;
      f.block(o.u-W,o.u+W,base-.08,base,0,.12);
      for (const sign of [-1,1]) kit.beam(at(o.u+sign*W*.13,base+high*.87+.04,.1),at(o.u+sign*W,base+.05,.1),.1,.2,out);
      // The shell in the gap is a plain boss: see the note on sculpture in the dossier.
      f.block(o.u-.2,o.u+.2,base+.02,base+high*.72,0,.07);
    }
    if (o.bayDetail?.triangularHood && !detail) {
      const apex=spring+rise+s+.08, wing=o.half+s-.006;
      kit.material=look.band;
      kit.tri(at(o.u-wing,apex,.071),at(o.u+wing,apex,.071),at(o.u,apex+.26,.071),out);
      kit.material='limeWarm';
      f.block(o.u-wing,o.u+wing,apex-.091,apex,0,.139);
      for(const sign of [-1,1]) {
        kit.material='limeWarm';
        kit.beam(at(o.u,apex+.26,.092),at(o.u+sign*wing,apex,.092),.095,.185,out);
        kit.material='limeFaint';
        kit.beam(at(o.u,apex+.342,.142),at(o.u+sign*(wing+.045),apex+.069,.142),.074,.243,out);
      }
    }
    if (o.bayDetail?.roundHood && detail<2) {
      const post=.2, foot=y+o.y0, cap=spring+s, half=o.half+s+post;
      for (const sign of [-1,1]) {
        const x=sign<0 ? L-post : R;
        kit.material='limeOld';
        f.block(x,x+post,foot,cap,0,.07);
        f.block(x-.025,x+post+.025,cap-.02,cap+.1,0,.13);
        f.block(x-.025,x+post+.025,foot,foot+.3,0,.1);
        if (!detail) for (const t of [.28,.5,.72]) f.block(x+post*t-.014,x+post*t+.014,foot+.36,cap-.1,.07,.088);
      }
      kit.material='limeOld';
      const base=cap+.1, rise=half*.36;
      const arc=(k:number,up:number):[number,number]=>{const t=k/10*2-1;return [o.u+t*half,base+rise*(1-t*t)+up];};
      for (let k=0;k<10;k++) {
        const [p,h]=arc(k,0),[q,g]=arc(k+1,0);
        kit.quad(at(p,base-.02,.03),at(q,base-.02,.03),at(q,g,.03),at(p,h,.03),out);
        kit.beam(at(p,h+.05,.07),at(q,g+.05,.07),.11,.14,out);
      }
    }
    if(o.bayDetail?.carvedFrame && !detail) {
      kit.material=look.band;
      const peak=spring+rise;
      if(rise)rim(f,{u:o.u,half:o.half+s+.06,spring,rise:rise+.045},segments,.107,.099);
      else f.block(L-.075,R+.075,peak+s,peak+s+.104,0,.115);
      for(const x of [a-.084,b+.084]){
        f.block(x-.115,x+.115,spring-.092,spring+.048,0,.153);
        f.block(x-.084,x+.084,spring-.23,spring-.09,0,.128);
      }
      f.block(o.u-.111,o.u+.111,peak+.018,peak+.24,0,.153);
    }
    if (o.shopfront?.checkedTrim && !rise) {
      const tiles=o.shopfront.checkedTrim, start=y+o.y0;
      const trim=Math.max(.18,s+.045), across=Math.max(2,Math.round((b-a)/trim));
      const up=Math.max(1,Math.round((spring-start)/trim));
      // Keep the joint pattern continuous at the two upper corners.
      for (let col=-1;col<=across;col++) {
        const left=col<0 ? a-trim : a+(b-a)*col/across;
        const right=col===across ? b+trim : a+(b-a)*(col+1)/across;
        kit.material=tiles[(col+1)%2];
        f.block(left,right,spring,spring+trim,0,.079);
        if (col!==-1 && col!==across) continue;
        for (let j=0;j<up;j++) {
          kit.material=tiles[(col+2+j)%2];
          f.block(left,right,spring-(spring-start)*(j+1)/up,spring-(spring-start)*j/up,0,.079);
        }
      }
    }
    if (o.shopfront?.surround && !rise) {
      kit.material=o.shopfront.surround;
      const trim=Math.max(.16,s+.052);
      for (const u of [a-trim,b]) f.block(u,u+trim,y+o.y0,spring,0,.068);
      f.block(a-trim,b+trim,spring,spring+trim,0,.08);
      f.block(a-trim-.055,b+trim+.055,spring+trim,spring+trim+.066,0,.108);
    }
    if (o.shopfront?.landing) {
      const k=holes.indexOf(o), prev=holes[k-1], next=holes[k+1];
      const left=prev?.shopfront?.landing ? (prev.u+prev.half+a)/2 : a-.065;
      const right=next?.shopfront?.landing ? (next.u-next.half+b)/2 : b+.065;
      kit.material=look.band;
      f.block(left,right,foot-.31-(o.dropBelowStep ?? 0),foot,0,.37);
    }
    if (o.unit) {
      const next=holes[holes.indexOf(o)+1];
      const u=o.unit==='between' && next ? (b+next.u-next.half)/2 : o.unit==='left'?a+.24:b-.24, base=foot-.21;
      kit.material='iron';
      for(const x of [u-.264,u+.24]) f.block(x,x+.03,base-.045,base,0,.46);
      kit.material='ironWhite';
      f.block(u-.36,u+.36,base,base+.5,.052,.418);
      kit.material='lead';
      f.block(u-.31,u+.115,base+.046,base+.451,.418,.425);
      kit.material='ironWhite';
      for (let j=0;j<10;j++) f.block(u-.308,u+.115,base+.05+j*.04,base+.065+j*.04,.425,.433);
    }
    if (o.shopfront?.forkedLintel && !rise && y1-spring>.54) {
      // The glass stops well below the stone lintel. Keep the infill in
      // the wall material, with a notched keystone projecting over it.
      const width=Math.min(.21,s+.045), head=spring+Math.min(1.09,(y1-spring)*.65);
      const w=Math.min(o.half*.33,.27), bottom=head-.076;
      kit.material=o.shopfront.forkedLintel;
      f.block(a-width,a,y+o.y0,head,0,.074);
      f.block(b,b+width,y+o.y0,head,0,.074);
      f.block(a-width,b+width,head,head+width,0,.074);
      f.block(a,b,spring,spring+width,0,.074);
      f.block(o.u-w,o.u+w,bottom,head+width+.044,.018,.12);
      for (const sign of [-1,1]) {
        const x=o.u+sign*(w-.036);
        kit.tri(at(o.u,bottom,.12),at(x,bottom,.12),at(x,bottom-.115,.12),out);
        kit.quad(at(o.u,bottom,0),at(o.u,bottom,.12),at(x,bottom-.115,.12),at(x,bottom-.115,0),DOWN);
        kit.quad(at(x,bottom,0),at(x,bottom,.12),at(x,bottom-.115,.12),at(x,bottom-.115,0),side(sign));
      }
    }
    if (o.grille && !plain && !rise) {
      // A shutter belongs in front of the glazing and must not replace the door.
      kit.material='iron';
      const bottom=y+o.y0+.025, width=b-a, height=spring-bottom;
      // (upright bars, held by a few flat ones)
      const upright=o.grille==='bars', n=Math.max(2,Math.round(width/(upright ? .13 : .24))), m=Math.max(2,Math.round(height/(upright ? .7 : .18)));
      const bar=(x:number,z:number,u:number,v:number)=>{
        if(Math.hypot(u-x,v-z)>.002) kit.beam(at(x,z,.015),at(u,v,.015),.022,.025,out);
      };
      if (o.grille==='diamond') {
        for(let i=-m+1;i<n;i++) {
          const left=Math.max(0,i), right=Math.min(n,i+m);
          for (const sign of [-1,1]) {
            const h=(k:number)=>sign<0 ? spring-(k-i)*height/m : bottom+(k-i)*height/m;
            bar(a+left*width/n,h(left),a+right*width/n,h(right));
          }
        }
      } else {
        for(let i=1;i<m;i++) bar(a,mix(bottom,spring,i/m),b,mix(bottom,spring,i/m));
        for(let i=1;i<n;i++) bar(mix(a,b,i/n),bottom,mix(a,b,i/n),spring);
      }
    }
    // Shop displays return early in pane(), before the generic shop awning.
    if (!detail && (o.shopfront?.display || o.shopfront?.openBay) && o.awning) {
      const [left,right]=o.shopfront.awningSpan?.map(v=>(v-.5)*l) ?? [a-.13,b+.13];
      const t=spring+rise+.25, shade=[at(left,t,.075),at(right,t,.075),at(right,t-.83,1.34),at(left,t-.83,1.34)] as const;
      kit.material=o.awning;
      kit.quad(...shade,UP);kit.quad(...shade,DOWN);
      f.block(left,right,t-.91,t-.83,1.29,1.36);
      kit.material='ironWhite';
      for(const x of [left+.02,right-.02]) kit.beam(at(x,t-1.34,.04),at(x,t-.82,1.31),.035,.035,UP);
    }
    if (o.guard) {
      // Low sill guards do not have a projecting balcony slab or a full-height door behind them.
      const base = y + o.y0, top = o.fullGuard ? spring : Math.min(base + .33, spring);
      kit.material = look.railFinish ?? 'iron';
      for (const rail of [base+.09,top-.04]) f.block(a-.04,b+.04,rail,rail+.035,.025,.065);
      for (let j=0;j<=6;j++) {
        const x = mix(a,b,j/6);
        f.block(x-.013,x+.013,base,top,.025,.065);
      }
    }
    if (o.board) { const low = spring + rise + s + 0.32; if (low + 0.3 < y1) { kit.material = o.board[0]; f.block(o.board[1], o.board[2], low, Math.min(low + 0.5, y1 - 0.06), 0, 0.09); } }
    if (o.hood) { const low = spring + rise + s + 0.02, tip = low + 0.42; kit.material = look.band; for (const e of [L - 0.08, R + 0.08]) { const k = e < o.u ? 1 : -1, q = [at(e, low, 0.12), at(e, low + 0.13, 0.12), at(o.u, tip, 0.12), at(o.u, tip - 0.13, 0.12)] as const; kit.quad(...q, out); kit.quad(at(e, low + 0.13, 0), at(o.u, tip, 0), at(o.u, tip, 0.12), at(e, low + 0.13, 0.12), UP); kit.quad(at(e, low, 0), at(o.u, tip - 0.13, 0), at(o.u, tip - 0.13, 0.12), at(e, low, 0.12), v3(0, -1, 0).addScaledVector(side(1), k * 0.4)); } }
    if (o.balcony && o.pane !== 'loggia') {
      const start = o.rail?.[0] ?? (o.flush && o.crossed ? a : L - 0.18), end = o.rail?.[1] ?? (o.flush && o.crossed ? b : R + 0.18);
      if (o.rail && o.bayDetail?.stoneBalusters) largoBalcony(f,o.rail,y,o.bayDetail.stoneBalusters,detail);
      else if(o.bayDetail?.curvedRail) curvedRail(f,o,y,look,detail);
      else if (o.canopy) coveredBalcony(f,o,y,look.band,detail);
      else if (look.balustrade && (look.balustrade !== 'long' || o.rail)) balustrade(f, start, end, y + 0.02, !!look.flush, look.band, look.balustrade === 'lattice');
      else balcony(f, start, end, y + 0.02, o.balcony === 'solid' ? 1.1 : o.flush || look.flush ? 0.18 : 0.55, o.balcony, wall, look.balconyBase ?? look.band, detail, look.railFinish, look.balconyApron, o.crossed,o.turnRail,o.ironwork?.pattern);
      if (o.ironwork?.corbels && o.rail) {
        kit.material=look.balconyBase ?? look.band;
        const n=Math.max(2,o.ironwork.corbels);
        for(let k=0;k<n;k++) {
          const group=o.ironwork.paired && n%2===0;
          const i=group ? Math.ceil(k/2)/(n/2) : k/(n-1);
          const x=mix(start+.13,end-.13,i)+(group && k && k<n-1 ? (k%2?-.18:.18) : 0);
          f.block(x-.105,x+.105,y-.42,y-.11,0,.24);
          f.block(x-.105,x+.105,y-.26,y-.11,.24,.46);
        }
      }
      if (o.bracketed && o.balcony==='iron' && !look.flush && !o.flush) {
        kit.material=look.balconyBase ?? look.band;
        for (const x of [start+.14,end-.14]) {
          f.block(x-.09,x+.09,y-.48,y-.11,0,.19);
          f.block(x-.105,x+.105,y-.34,y-.11,.19,.32);
          f.block(x-.12,x+.12,y-.23,y-.11,.32,.49);
        }
      }
      if (o.bracketed && o.balcony==='iron' && !look.flush && !o.flush && look.balustrade!==true) {
        kit.material=look.railFinish ?? 'iron';
        const n=Math.max(2,Math.round((end-start)/.34)), radius=(end-start-.05)/n/2;
        for (let j=0;j<n;j++) {
          const x=start+.025+radius*(2*j+1);
          const p=(u:number,h:number)=>at(x+u,y+h,.515);
          const arc=(k:number)=>p(-radius*Math.cos(k*Math.PI/8),.66+radius*Math.sin(k*Math.PI/8));
          for (let k=0;k<8;k++) kit.beam(arc(k),arc(k+1),.027,.03,out);
          kit.beam(p(-radius,.12),p(-radius,.66),.027,.03,out);
        }
        kit.beam(at(start,y+.13,.515),at(end,y+.13,.515),.045,.043,UP);
      }
    }
    if (o.pane === 'loggia') {
      kit.material = o.colour ?? wall;
      if (look.loggiaOpen) { /* its front has it */ }
      else if (look.balustrade) balustrade(f, a, b, y + 0.02, true, look.band);
      else if (look.loggiaFinish) {
        kit.material=look.loggiaFinish;
        f.block(a,b,y+.02,y+1.02,-.16,.06);
        if(look.loggiaCoping){
          kit.material=look.loggiaCoping;
          f.block(a,b,y+1.02,y+1.075,-.19,.084);
        }
      }
      else if (look.loggiaRails) {
        kit.material = look.railFinish ?? 'iron';
        for (const height of [.13,.36,.59,.82,1.02]) f.block(a,b,y+height-.04,y+height,-.075,.008);
        for (const u of [a+.04,(a+b)/2,b-.04]) f.block(u-.024,u+.024,y+.02,y+1.02,-.06,.02);
      }
      else if (look.slotted) {
        f.block(a, b, y + 0.02, y + 0.22, -0.16, 0.06);
        f.block(a, b, y + 0.86, y + 1, -0.16, 0.06);
        const n = Math.max(2, Math.round((b - a) / 0.85));
        for (let k = 0; k <= n; k++) {
          const x = mix(a + 0.08, b - 0.08, k / n);
          f.block(x - 0.08, x + 0.08, y + 0.22, y + 0.86, -0.16, 0.06);
        }
      } else f.block(a, b, y + 0.02, y + 1, -0.12, 0.06);
    }
    from = R;
  }
  kit.material = wall;
  if (end > from + 1e-3) plaster(from, end, y0, y1);
}

// ---- roofs: the lowest of several slopes, each rising inwards from its own line; the walls go up to them ----

type Slope = { x: number; z: number; nx: number; nz: number; t: number };
const over = (s: Slope, x: number, z: number) => s.t * ((s.x - x) * s.nx + (s.z - z) * s.nz);
/** Where along a → b the lowest slope changes, and how high the roof is there. */
function profile(slopes: Slope[], a: P, b: P) {
  const at = (t: number) => { const [x, z] = lerp(a, b, t); let m = Infinity; for (const s of slopes) m = Math.min(m, over(s, x, z)); return m; }, cuts = [0, 1];
  for (let i = 0; i < slopes.length; i++) for (let j = i + 1; j < slopes.length; j++) { const p = over(slopes[i], ...a) - over(slopes[j], ...a), q = over(slopes[i], ...b) - over(slopes[j], ...b); if (p * q < 0) { const t = p / (p - q); if (t > 0.01 && t < 0.99 && over(slopes[i], ...lerp(a, b, t)) - at(t) < 1e-6) cuts.push(t); } }
  return cuts.sort((p, q) => p - q).map((t) => [t, at(t)] as const);
}
/** An outline with every side moved out by its own measure. */
function grown(ring: readonly P[], by: number[]): P[] {
  const n = ring.length, dir = ring.map((p, i) => { const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; });
  return ring.map((p, i) => {
    const h = (i + n - 1) % n, [ax, az] = dir[h], [bx, bz] = dir[i], cross = ax * bz - az * bx, a = by[h], b = by[i], na = [-az, ax], nb = [-bz, bx];
    if (Math.abs(cross) < 0.25) { const o = Math.max(a, b); return [p[0] + (na[0] + nb[0]) / 2 * o, p[1] + (na[1] + nb[1]) / 2 * o]; }
    // the point that lies `a` out of the one side and `b` out of the other
    return [p[0] + (a * bx - b * ax) / cross, p[1] + (a * bz - b * az) / cross];
  });
}
/** What of an outline has `g` not above 0, `g` even over the plan. */
function clip(ring: P[], g: (x: number, z: number) => number, edges?: number[]) {
  const out: P[] = [];
  // When requested, track the original outgoing wall at each surviving vertex.
  // Leaving the building creates a new cut face with no surveyed openings.
  const kept = edges ? [] as number[] : undefined;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length], a = g(...p), b = g(...q);
    if (a <= 0) {
      out.push(p);
      if (edges) kept!.push(a === 0 && b > 0 ? -1 : edges[i]);
    }
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) {
      out.push(lerp(p, q, a / (a - b)));
      if (edges) kept!.push(a < 0 ? -1 : edges[i]);
    }
  }
  if (edges && kept) edges.splice(0, edges.length, ...kept);
  return out;
}
const convex = (r: readonly P[]) => r.every((p, i) => { const q = r[(i + 1) % r.length], s = r[(i + 2) % r.length]; return (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0]) < 1e-3; });
/** The rows of tiles that close the joints of a tiled roof, near the eye only; pale with mortar where the slopes have lines of it. On a party line too: the roof next door is mostly higher or lower. */
function capRoof(kit: MeshKit, faces: V3[][], outline: readonly P[], sides: readonly Side[], tile: string, gaps: Look['capGaps'] = []) {
  drawRoofCaps(kit, withoutGaps(roofSeams(faces, alongSides(outline, sides.map(() => true))), gaps), tile);
}
const triangles = (ring: readonly P[]): P[][] => THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), []).map((t) => t.map((i) => ring[i]));
const area = (ring: readonly P[]) => ring.reduce((sum, [x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; return sum + x * v - u * z; }, 0) / 2;
/** Whether the triangles of an outline cover it and nothing else. */
const sound = (ring: readonly P[]) => ring.length < 4 || Math.abs(triangles(ring).reduce((sum, t) => sum + Math.abs(area(t)), 0) - Math.abs(area(ring))) < 0.05;
function surface(kit: MeshKit, ring: P[], y: (x: number, z: number) => number, whole: boolean) {
  if (ring.length < 3) return;
  const at = ring.map((p) => v3(p[0], y(...p), p[1]));
  if (whole) { kit.fan(at, UP); return; }
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring.map((p) => new THREE.Vector2(...p)), [])) kit.tri(at[a], at[b], at[c], UP);
}
function slopesOf(ring: readonly P[], sides: Side[], roof: Roof): Slope[] {
  if (roof.form==='hip' && roof.hipEdges?.length) {
    // Measured dormers face down their own roof slopes. Base each plane
    // on that wall even when the other end of the plot is wider or skew.
    const faces=roof.hipEdges.flatMap(edge=>{
      const side=sides[edge];
      if (!side || side.party) return [];
      const {x,z}=side.f.at(0,0,0), normal=side.f.out;
      const s={x,z,nx:normal.x,nz:normal.z,t:roof.pitch};
      return ring.every(([u,v])=>over(s,u,v)>-.001) ? [s] : [];
    });
    if (faces.length>=2) return faces;
  }
  const four = ring.length === 4, f = sides[0].f.out, r = v3(f.z, 0, -f.x), want = (face: Face) => roof.form === 'shed' ? face === (roof.shedBack ? 'back' : 'front') : roof.form === 'hip' ? !sides.some((s) => s.face === face && s.party) : (roof.form === 'eaves') === (face === 'front' || face === 'back');
  const dirs: [Face, number, number][] = [['front', f.x, f.z], ['back', -f.x, -f.z], ['right', r.x, r.z], ['left', -r.x, -r.z]], out: Slope[] = [];
  for (const [face, nx, nz] of dirs) {
    if (!want(face)) continue;
    const s = four ? sides.find((it) => it.face === face) : undefined;
    if (s) { const m = s.f.at(0, 0, 0); out.push({ x: m.x, z: m.z, nx: s.f.out.x, nz: s.f.out.z, t: roof.pitch }); continue; }
    let far = ring[0]; for (const p of ring) if (p[0] * nx + p[1] * nz > far[0] * nx + far[1] * nz) far = p;
    out.push({ x: far[0], z: far[1], nx, nz, t: roof.pitch });
  }
  return out;
}
/** The highest point can be well away from the centroid of an irregular
 * house. Find it at a vertex of a clipped face before scaling the pitches. */
function matchRidge(ring: P[], slopes: Slope[], roof: Roof) {
  if (!roof.rise) return;
  let peak = 0;
  for (const s of slopes) {
    let face = ring;
    for (const o of slopes) if (s !== o) face = clip(face, (x, z) => over(s, x, z) - over(o, x, z));
    for (const p of face) peak = Math.max(peak, over(s, ...p));
  }
  if (peak <= 0) return;
  roof.pitch = Math.min(0.58, roof.pitch * roof.rise / peak);
  for (const slope of slopes) slope.t = roof.pitch;
}
// The survey gives the footprint on the tiles. Follow the measured pitch
// at all four corners, including on wings with their own plane origin.
function roofPanels(kit: MeshKit, panels: NonNullable<RoofPart['panels']>, at: (p:P) => number, detail: Detail) {
  for (const {kind, corner, across, up, count=1, pointed, hipBars, round} of panels) {
    const solar=kind==='solar', height=solar ? .095 : .065;
    const point=(u:number,v:number,h:number) => {
      const p:P=[corner[0]+u*across[0]+v*up[0],corner[1]+u*across[1]+v*up[1]];
      return v3(p[0],at(p)+h,p[1]);
    };
    const inset=.04/Math.hypot(...across), end=.04/Math.hypot(...up);
    if (round) {
      const n=detail===0 ? 20 : 10;
      const ring=(radius:number,y:number)=>Array.from({length:n},(_,i)=>{
        const t=i*Math.PI*2/n;
        return point(.5+radius*Math.cos(t),.5+radius*Math.sin(t),y);
      });
      kit.material='lead';
      kit.loft(ring(.5,-.025),ring(.5,height),[false,true]);
      kit.material='glassRoof';
      kit.fan(ring(.38,height+.014),UP);
      continue;
    }
    if (pointed) {
      const tip=pointed==='start'?0:1,base=1-tip,neck=tip*.7+base*.3;
      const pane=(s:number,t:number,y:number)=>[point(s,base+(tip-base)*t,y),
        point(1-s,base+(tip-base)*t,y),point(1-s,neck,y),point(.5,tip+(base-tip)*t,y),point(s,neck,y)];
      const frame=pane(0,0,height);
      kit.material='ironWhite';
      kit.fan(frame,UP);
      kit.material='glassRoof';
      kit.fan(pane(inset,end*1.7,height+.009),UP);
      if(detail<2) {
        kit.material='lead';
        for(let i=1;i<=3;i++) {
          const v=base+(neck-base)*i/4;
          kit.quad(point(0,v-end*.5,.08),point(1,v-end*.5,.08),
            point(1,v+end*.5,.08),point(0,v+end*.5,.08),UP);
        }
        for (const [j,p] of frame.entries()) {
          const q=frame[(j+1)%frame.length],side=q.clone().sub(p).cross(UP).normalize();
          kit.quad(p,q,q.clone().addScaledVector(UP,-height),p.clone().addScaledVector(UP,-height),side);
        }
      }
      continue;
    }
    if (hipBars && detail<2) {
      kit.material='ironWhite';
      const bar=(u:number,v:number,x:number,z:number)=>
        kit.beam(point(u,v,height+.046),point(x,z,height+.046),.085,.06,UP);
      bar(0,.5,1,.5);
      for (const u of [0,1]) {
        const centre=u ? 1-1/count : 1/count;
        bar(u,0,centre,.5);
        bar(u,1,centre,.5);
      }
    }
    for(let i=0;i<count;i++) {
      const a=i/count+inset*.3, b=(i+1)/count-inset*.3;
      const frame=[point(a,0,height),point(b,0,height),point(b,1,height),point(a,1,height)];
      kit.material='ironWhite';
      kit.quad(frame[0],frame[1],frame[2],frame[3],UP);
      if (detail<2) {
        kit.material='lead';
        for(const [j,p] of frame.entries()) {
          const q=frame[(j+1)%4], side=q.clone().sub(p).cross(UP).normalize();
          kit.quad(p,q,q.clone().addScaledVector(UP,-height),p.clone().addScaledVector(UP,-height),side);
        }
      }
      kit.material=solar ? 'glass' : 'glassRoof';
      const glass=(u:number,v:number)=>point(u,v,height+.009);
      kit.quad(glass(a+inset,end),glass(b-inset,end),glass(b-inset,1-end),glass(a+inset,1-end),UP);
      if (!detail && solar) {
        kit.material='lead';
        kit.quad(point(a,.493,height+.015),point(b,.493,height+.015),
          point(b,.507,height+.015),point(a,.507,height+.015),UP);
      }
    }
  }
}
function glazedGable(kit:MeshKit,s:Side,look:Look,y:number,line:readonly (readonly number[])[],detail:Detail) {
  const roof=look.roof;
  if (s.first && look.gableLights && roof.form==='gable' && line.length>2 && detail<2) {
    // Windows wholly inside the existing gable do not add another storey.
    const {f,l}=s, count=clamp(Math.round(look.gableLights),1,16);
    const frame=look.frame ?? 'white', sill=y+.12;
    for(let j=1;j<line.length;j++) {
      const [u,h]=line[j-1], [v,k]=line[j];
      if(v-u<.001 || Math.max(h,k)<.24) continue;
      const at=(x:number)=>f.at((x-.5)*l,y+mix(h,k,(x-u)/(v-u))-.1,.027);
      const a=h<.22 ? mix(u,v,(.22-h)/(k-h)) : u;
      const b=k<.22 ? mix(v,u,(.22-k)/(h-k)) : v;
      if (b<=a) continue;
      kit.material='glass';
      kit.quad(f.at((a-.5)*l,sill,.027),f.at((b-.5)*l,sill,.027),at(b),at(a),f.out);
      kit.material=frame;
      for(let i=1;i<count;i++) {
        const t=i/count, x=(t-.5)*l;
        if(t>=u && (t<v || j===line.length-1) && t>=a && t<=b)
          f.block(x-.038,x+.038,sill,at(t).y+.04,.031,.102);
      }
    }
    kit.material=look.wall;
  }
  if (s.first && look.gableTrim && roof.form==='gable' && line.length>2 && detail<2) {
    // Trace the actual crest on the shortened end wall above a setback.
    const {f,l}=s;
    kit.material=look.gableTrim;
    f.block(-l/2,l/2,y-.12,y+.12,0,.24);
    for(let j=1;j<line.length;j++) {
      const [u,h]=line[j-1], [v,k]=line[j];
      if(v-u<.001) continue;
      for(const [drop,size] of [[look.tileLip===0 && roof.compound ? .18 : .02,.16],[.27,.065]])
        kit.beam(f.at((u-.5)*l,y+h-drop,.13),f.at((v-.5)*l,y+k-drop,.13),size,.25,f.out);
    }
  }
}

/** The walls of a surveyed roof that may carry tiled eaves: with nothing against them, and none behind a parapet.
 * A wing has its own corners, so the free stretch is counted from the corner of the wing. */
const lipWalls = (ring: readonly P[], sides: Side[], look: Look) =>
  freeWalls(ring, look.openEaves!.outline, look.openEaves!.free, sides.map(s => s.edge)).map((wall, i) => {
    const s = sides[i];
    return wall.party || (look.parapet === 'front' ? s.first : look.parapet) || (look.parapetHeight && screened(s,look)) || look.shapedEnd?.edge === wall.edge ||
      look.roof.parapets?.some(([edge]) => edge === i) ? { ...s, party: true } : { ...s, ...wall };
  });

/** Measured roof elevations refer to the outside of the tiles. Fit the
 * gables to their actual wall profiles, without adding another roof skin. */
function coverMeasured(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, planes: RoofPlane[], tile = look.roof.tile, compound?: CompoundRoof, detail: Detail = 2, panels = compound?.panels, finish?: RoofPart['finish']) {
  const origin = ring[0];
  const laid = finish ?? compound?.finish ?? (tile === 'gravel' ? 'tile' : tile);
  const lips: V3[][]=[];
  if (look.openEaves && look.roof.over > .05 && /^(tile|slate|red)/.test(laid))
    drawEaveLips(kit,{ring,planes,groups:compound?.groups,caps:compound?.caps},lipWalls(ring,sides,look),look.roof.over,laid,look.roof.under ?? 'white',detail,!detail && /^tile/.test(laid) ? face=>{ lips.push(face); } : undefined);
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    if (look.screenOnly) kit.material = look.sideBase?.[i]?.wall ?? look.wall;
    const line = wallProfile(planes, origin, ring[i], ring[(i+1)%ring.length],compound?.groups);
    if (i===0 && look.gableLights && look.tileLip===0)
      glazedGable(kit,s,look,y,line.map(([t,h])=>[t,h-y]),detail);
    if ((typeof look.tileLip==='number' ? i===look.tileLip : look.tileLip?.includes(i)) && !s.party) {
      // Two adjacent roof lips share a mitre. The common vertex of the
      // measured planes is also the high end of the short diagonal hip.
      const prev=(i+sides.length-1)%sides.length;
      if (typeof look.tileLip!=='number' && look.tileLip?.includes(prev) && !sides[prev].party) {
        const a=sides[prev].f.out,b=s.f.out, dot=a.dot(b),height=line[0][1];
        if (dot>-.9 && dot<.99 && a.x*b.z-a.z*b.x<0) {
          const base=s.f.at(-s.l/2,height,0);
          const mitre=a.clone().add(b).multiplyScalar(1/(1+dot));
          const edge=(dir:V3,h:number)=>base.clone().addScaledVector(dir,.52).addScaledVector(UP,h);
          for (const normal of [a,b]) {
            kit.material=tile;
            kit.tri(base,edge(normal,-.16),edge(mitre,-.16),UP);
            if (detail<2) {
              kit.quad(edge(normal,-.16),edge(mitre,-.16),edge(mitre,-.24),edge(normal,-.24),normal);
              kit.material=look.roof.under ?? tile;
              kit.tri(base.clone().addScaledVector(UP,-.08),edge(normal,-.24),edge(mitre,-.24),DOWN);
            }
          }
        }
      }
      // Carry the actual wall profile out over the narrow street. Do not
      // lower the full roof or place a horizontal strip through the windows.
      for (let k=1; k<line.length; k++) {
        const [a,p]=line[k-1], [b,q]=line[k], u=(a-.5)*s.l, v=(b-.5)*s.l, f=s.f;
        kit.material=tile;
        kit.quad(f.at(u,p,0), f.at(u,p-.16,.52), f.at(v,q-.16,.52), f.at(v,q,0), UP);
        if (detail<2) {
          kit.quad(f.at(u,p-.24,.52),f.at(v,q-.24,.52),f.at(v,q-.16,.52),f.at(u,p-.16,.52),f.out);
          kit.material=look.roof.under ?? tile;
          kit.quad(f.at(u,p-.08,0),f.at(v,q-.08,0),f.at(v,q-.24,.52),f.at(u,p-.24,.52),DOWN);
          if (!detail) {
            const count=Math.max(2,Math.ceil((v-u)/.2));
            for (let j=0;j<count;j++) {
              const t=(j+.5)/count, x=mix(u,v,t), z=mix(p,q,t);
              kit.material=tile;
              // On a gable the end of a tile keeps above the sloping edge board.
              f.block(x-.05,x+.05,z-.24+Math.abs((q-p)/(v-u))*.05,z-.167,.508,.566);
            }
          }
        }
        kit.material=look.wall;
      }
    }
    const base=(detail===0 ? look.raisedEaves?.[i] ?? y : y)-(look.deckDrop ? look.deckDrop[s.edge ?? i] ?? 0 : look.wingDrop && s.edge!=null ? look.wingDrop[s.edge] ?? 0 : look.eavesDrop?.[i] ?? 0);
    for (let k=1; k<line.length; k++) {
      let [a,p] = line[k-1], [b,q] = line[k];
      if (Math.max(p,q) <= base+1e-6) continue;
      // Where the slope crosses the wall head only the part above it is wall.
      // A quad over the whole stretch would fold and could turn inside out.
      const cut = mix(a,b,(base-p)/(q-p));
      if (p<base) { a=cut; p=base; } else if (q<base) { b=cut; q=base; }
      const u = (a-.5)*s.l, v = (b-.5)*s.l;
      kit.quad(s.f.at(u,base,0),s.f.at(v,base,0),s.f.at(v,q,0),s.f.at(u,p,0),s.f.out);
    }
  }
  for (const cap of capsOf(compound)) for (const [i,p] of cap.ring.entries()) {
    if(cap.inner?.includes(i)) continue;
    if(cap.hipRise || compound!.caps!.some(c=>c.cheeks))kit.material=cap.cheeks ?? look.wall;
    const q=cap.ring[(i+1)%cap.ring.length], dx=q[0]-p[0], dz=q[1]-p[1];
    const line=wallProfile(planes,origin,p,q,compound!.groups);
    const at=(t:number):P=>[p[0]+dx*t,p[1]+dz*t];
    for (let k=1;k<line.length;k++) {
      const [a,start]=line[k-1], [b,end]=line[k];
      const u=at(a), v=at(b);
      const hu=planeAt(cap.plane,origin,u), hv=planeAt(cap.plane,origin,v);
      // Where the roof lies higher than the cap, as round a sunken terrace, the wall between them faces into the cut.
      const p0=hu-start, p1=hv-end, t=p0*p1<-1e-6 ? p0/(p0-p1) : 1, cut=(from:number,to:number,high:number)=>kit.quad(
        ...([[from,0],[to,0],[to,1],[from,1]].map(([k,of])=>v3(mix(u[0],v[0],k),of ? mix(hu,hv,k) : mix(start,end,k),mix(u[1],v[1],k))) as [V3,V3,V3,V3]),
        cap.sunken || high<0 ? v3(dz,0,-dx) : v3(-dz,0,dx));
      if (t<1) { cut(0,t,p0); cut(t,1,p1); } else cut(0,1,p0+p1);
    }
    if (cap.sunken && cap.glazed && detail<2) {
      const foot=Math.max(planeAt(cap.plane,origin,p),planeAt(cap.plane,origin,q)), head=Math.min(...line.map(([,h])=>h));
      wellWindows(kit,p,q,foot,head,look);
      kit.material=look.wall;
    }
    if (cap.gable && (i===1 || i===3)) {
      const u=planeAt(cap.plane,origin,p),v=planeAt(cap.plane,origin,q);
      kit.tri(v3(p[0],u,p[1]),v3(q[0],v,q[1]),v3((p[0]+q[0])/2,(u+v)/2+cap.gable,
        (p[1]+q[1])/2),v3(-dz,0,dx));
    }
    // Keep a narrow coping and a dark flue opening within the measured
    // footprint. The number of individual ducts is unknown.
    if (cap.chimney && detail<2) {
      const top=planeAt(cap.plane,origin,p), length=Math.hypot(dx,dz);
      const outer=v3(-dz/length,0,dx/length);
      const atLip=(a:P,y:number)=>v3(a[0]+outer.x*.012,y,a[1]+outer.z*.012);
      kit.material='stone';
      kit.quad(atLip(p,top-.10),atLip(q,top-.10),atLip(q,top),atLip(p,top),outer);
      if(i===0) {
        const x=cap.ring.reduce((s,v)=>s+v[0],0)/4, z=cap.ring.reduce((s,v)=>s+v[1],0)/4;
        kit.material='dark';
        kit.fan(cap.ring.map(v=>v3(x+.60*(v[0]-x),top+.008,z+.60*(v[1]-z))),UP);
      }
      kit.material=look.wall;
    }
    // The survey identifies the volume and the downhill face. Glazing
    // and joinery are inferred, and stay inside its shortest clear span.
    if (cap.dormer && i===cap.ring.length-1) {
      const length=Math.hypot(dx,dz), normal=v3(-dz/length,0,dx/length);
      const sill=Math.max(...line.map(([,y])=>y))+.16;
      const head=Math.min(planeAt(cap.plane,origin,p),planeAt(cap.plane,origin,q))-.13;
      const half=Math.min(.87,length*.34);
      if (head-sill<.52 || half<.33) continue;
      const foot=Math.max(sill,head-(cap.guardedDormer ? 2.08 : 1.28));
      const point=(u:number,h:number,offset:number)=>v3((p[0]+q[0])/2+u*dx/length+normal.x*offset,h,
        (p[1]+q[1])/2+u*dz/length+normal.z*offset);
      const panel=(w:number,a:number,b:number,d:number)=>kit.quad(point(-w,a,d),point(w,a,d),point(w,b,d),point(-w,b,d),normal);
      kit.material=look.band;
      if (detail<2) panel(half+.065,foot-.065,head+.065,.018);
      kit.material='glass';
      panel(half,foot,head,.032);
      if(cap.hipRise && detail===0) {
        kit.material='white';
        for(const y of [foot,head])panel(half+.05,y-.04,y+.04,.05);
        for(const u of [-half,half])kit.quad(point(u-.04,foot,.052),point(u+.04,foot,.052),
          point(u+.04,head,.052),point(u-.04,head,.052),normal);
        for(let i=1;i<4;i++) {
          const y=foot+i*(head-foot)/4;
          panel(half,y-.015,y+.015,.052);
        }
      }
      if (detail===0) {
        kit.material=look.band;
        panel(.025,foot,head,.04);
      }
      if (cap.guardedDormer && detail<2) {
        const width=half+.12, reach=cap.guardedDormer;
        kit.material='iron';
        for (const h of [.07,.93]) {
          kit.beam(point(-width,foot+h,.15),point(width,foot+h,.15),.038,.042,UP);
          for (const u of [-width,width]) kit.beam(point(u,foot+h,0),point(u,foot+h,.15),.038,.042,UP);
        }
        const bars=detail===0 ? 14 : 8;
        for (let j=0;j<=bars;j++) {
          const u=width*(2*j/bars-1);
          kit.beam(point(u,foot+.07,.15),point(u,foot+.93,.15),.023,.023,normal);
        }
        kit.material=look.wall;
        // The narrow shoulders stand on the roof, with a rounded top
        // descending from the jamb to the tiles.
        for (const sign of [-1,1]) {
          const shoulder=(t:number)=>{
            const u=sign*(length/2-.025+reach*t);
            const v=point(u,0,0), base=roofHeight(planes,origin,[v.x,v.z],compound!.groups);
            const h=base+.05+(head-base-.32)*Math.sqrt(1-t*t);
            return [point(u,base-.035,0),point(u,h,0),point(u,h,-.14),point(u,base-.035,-.14)];
          };
          let a=shoulder(0);
          for (let j=1;j<=8;j++) {
            const b=shoulder(j/8);
            kit.quad(a[0],a[1],b[1],b[0],normal);
            kit.quad(a[1],a[2],b[2],b[1],UP);
            kit.quad(a[2],a[3],b[3],b[2],v3(-normal.x,0,-normal.z));
            a=b;
          }
        }
      }
      kit.material=look.wall;
    }
  }
  for (const cap of compound?.caps ?? []) {
    if (cap.panels) roofPanels(kit,cap.panels,p=>planeAt(cap.plane,origin,p),detail);
  }
  if (panels) roofPanels(kit,panels,p=>roofHeight(planes,origin,p,compound?.groups),detail);
  if (look.slopePanels) roofPanels(kit,look.slopePanels,p=>roofHeight(planes,origin,p,compound?.groups),detail);
  const faces=compound ? compoundFaces(ring,compound) : roofFaces(ring,planes), capped: V3[][]=[];
  const tiled: { plane: typeof faces[number]['plane']; key: string; faces: V3[][]; beyond: V3[][] }[]=[]; // a slope can come in several pieces
  for (const { plane, outline } of faces) {
    const cap=compound?.caps?.find(c=>c.plane===plane);
    if (cap?.through) continue;
    kit.material = cap?.finish ?? finish ?? compound?.finish ?? (compound && !cap?.tiled && Math.hypot(plane[0],plane[1])<.09 ? 'gravel' : tile === 'gravel' ? 'tile' : tile);
    const face=outline.map(p => v3(p[0],planeAt(plane,origin,p),p[1]));
    if (!detail && /^tile/.test(kit.material)) {
      const key=kit.material, same=tiled.find(t=>t.key===key && t.plane.every((v,i)=>Math.abs(v-plane[i])<1e-4));
      if (same) same.faces.push(face); else tiled.push({plane,key,faces:[face],beyond:[]});
    } else kit.fan(face,UP);
    if (look.roofCaps && detail===0 && /^(tile|red)/.test(kit.material)) capped.push(face);
  }
  for (const lip of lips) {
    const slope=tiled.find(t=>t.key===laid && t.faces.some(face=>carriesOn(face,lip)));
    if (slope) slope.beyond.push(lip); else { kit.material=laid; layTiles(kit,[lip]); }
  }
  for (const slope of tiled) { kit.material=slope.key; layTiles(kit,slope.faces,slope.beyond); }
  if (capped.length) capRoof(kit,capped,ring,sides,tile==='gravel' ? 'tile' : tile,look.capGaps);
  return (x: number, z: number) => roofHeight(planes,origin,[x,z],compound?.groups)-y;
}

/** A band of panes on one wall of a light well, looking into the well. */
function wellWindows(kit:MeshKit, p:P, q:P, foot:number, head:number, look:Look) {
  const dx=q[0]-p[0], dz=q[1]-p[1], l=Math.hypot(dx,dz), half=l/2-.45, low=foot+.95, high=head-.7;
  if (half<.6 || high-low<.7) return;
  const n=v3(dz/l,0,-dx/l), x=(p[0]+q[0])/2, z=(p[1]+q[1])/2;
  const panel=(a:number,b:number,c:number,d:number,out:number)=>{
    const at=(u:number,y:number)=>v3(x+dx/l*u+n.x*out,y,z+dz/l*u+n.z*out);
    kit.quad(at(a,c),at(b,c),at(b,d),at(a,d),n);
  };
  kit.material='glass';
  panel(-half,half,low,high,.02);
  kit.material=look.frame ?? 'white';
  for (const y of [low,high]) panel(-half,half,y-.04,y+.04,.04);
  const panes=Math.max(1,Math.round(2*half/1.6));
  for (let i=0;i<=panes;i++) { const u=mix(-half,half,i/panes); panel(u-.035,u+.035,low,high,.045); }
}

/** A broken slope behind the cornice. Each street gets its own sequence of
 * round or arch-headed dormers, including on a chamfered corner building. */
function mansardRoof(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail): ((x:number,z:number)=>number) | undefined {
  const spec = look.mansard!, height = spec.skirt ?? 2.26, inset = 0.62;
  const top = grown(ring, ring.map(() => -inset));
  // On a very short bevel the offset can consume an edge. Fall back to the
  // ordinary roof before emitting any triangles in that case.
  // A shallow kink in a party wall is safe to inset. Keep the ordinary
  // roof for re-entrant corners or a bevel shorter than its two returns.
  if (top.some(([x,z],i) => {
    const j = (i+1)%top.length;
    const [a,b] = top[(i+2)%top.length], dx = top[j][0]-x, dz = top[j][1]-z;
    if (dx*(b-z)-dz*(a-x) > 0.24*Math.hypot(dx,dz)*Math.hypot(a-top[j][0],b-top[j][1])) return true;
    return (top[j][0]-x)*(ring[j][0]-ring[i][0])+(top[j][1]-z)*(ring[j][1]-ring[i][1]) <= 0;
  })) return;
  const at = ([x,z]: P, h: number) => v3(x,y+h,z);
  kit.material = spec.finish;
  // A shallower second pitch may start above the dormers. Keep the break
  // at the top of the steep lower band and use the same inset perimeter.
  let cap: ((x:number,z:number)=>number) | undefined;
  if (spec.skirt && look.roof.compound) {
    // The survey describes the upper pitch in coordinates of the original
    // footprint. Rebase the intercepts for the inset above the steep skirt.
    const dx=top[0][0]-ring[0][0], dz=top[0][1]-ring[0][1];
    const planes=look.roof.compound.slopes.map(([a,b,c]):RoofPlane=>[a,b,c+a*dx+b*dz]);
    cap=coverMeasured(kit,top,sidesOf(kit,top,0,undefined),y+height,spec.drops ? {...look,eavesDrop:spec.drops} : look,planes,
      look.roof.compound.finish ?? spec.finish,look.roof.compound.groups.length>1 ? {...look.roof.compound,slopes:planes} : undefined,detail,look.roof.compound.panels);
  } else if (spec.crown && spec.crown.rise>0) {
    const normal=sides[0].f.out, turn=Math.atan2(normal.x,-normal.z)*180/Math.PI;
    cap=cover(kit,top,sidesOf(kit,top,turn,undefined),y+height,
      {...look,mansard:undefined,roofWell:undefined,wall:spec.finish,
       roof:{form:'hip',tile:spec.crown.finish,rise:spec.crown.rise,pitch:.35,over:0}},detail);
  } else surface(kit,top,()=>y+height,convex(top));
  for (const [i,{f,l}] of sides.entries()) {
    const j = (i+1)%ring.length, row = spec.faces[i];
    kit.material = spec.finish;
    const share=Math.max(.02,1-(spec.drops?.[i] ?? 0)/height), upper=(k:number)=>at(top[k],height*share);
    kit.quad(at(ring[i],0),at(ring[j],0),upper(j),upper(i),f.out);
    if (!row || detail === 2) continue;
    kit.material = look.band;
    f.block(-l/2,l/2,y-0.18,y+0.07,-0.12,0.12);
    if (row.includes('w')) {
      kit.material = look.roof.tile;
      f.block(-l/2,l/2,y+.065,y+.18,-.08,.25);
    }
    const step = (l-0.8)/row.length;
    if (step < 1.25) continue;
    for (let k=0; k<row.length; k++) {
      const u = (k+0.5-row.length/2)*step;
      if (row[k] === 'b') {
        // A central door with a stone crown and a small bow on the bevel.
        const r = Math.min(.61,step/2-.16);
        kit.material=look.band;
        f.block(u-r-.13,u+r+.13,y,y+2.18,-inset,.065);
        f.block(u-r-.18,u+r+.18,y+2.12,y+2.27,-inset,.16);
        const apex=f.at(u,y+2.59,.1);
        kit.tri(f.at(u-r-.18,y+2.27,.1),f.at(u+r+.18,y+2.27,.1),apex,f.out);
        for (const sign of [-1,1]) kit.beam(f.at(u+sign*(r+.18),y+2.27,.1),apex,.12,.19,f.out);
        kit.material='glass';
        f.panel(u-r,u+r,y+.12,y+1.98,.08);
        kit.material=look.frame ?? 'white';
        f.block(u-.032,u+.032,y+.12,y+1.98,.08,.105);
        balcony(f,u-r-.13,u+r+.13,y+.1,.54,'bow',look.wall,look.band,detail,look.band,look.band);
        continue;
      }
      if (row[k] === 'D') {
        const r=Math.min(1.09,step/2-.16), sill=y+height*.31, head=y+height*.75;
        kit.material=look.frame ?? 'white';
        f.block(u-r-.1,u+r+.1,sill-.1,head+.1,-inset,.04);
        kit.material='glass';
        f.panel(u-r,u+r,sill,head,.05);
        kit.material='iron';
        f.block(u-.034,u+.034,sill,head,.05,.083);
        f.block(u-r,u+r,sill-.04,sill+.04,.05,.083);
        continue;
      }
      if (row[k] === 'w') {
        const r = Math.min(.49,step/2-.15);
        kit.material = look.frame ?? 'white';
        f.block(u-r-.09,u+r+.09,y+.32,y+1.94,-inset,.04);
        kit.material = 'glass';
        f.panel(u-r,u+r,y+.42,y+1.84,.055);
        continue;
      }
      if (row[k] !== 'o' && row[k] !== 'a') continue;
      const round = row[k] === 'o', r = round ? 0.39 : 0.47;
      const spring = y+(round ? 1.32 : 1.53), end = round ? 16 : 8;
      const point = (n: number, radius: number, depth: number) =>
        f.at(u+radius*Math.cos(n*Math.PI/8),spring+radius*Math.sin(n*Math.PI/8),depth);
      if (!round) {
        kit.material = look.band;
        f.block(u-r-0.11,u+r+0.11,y+0.28,spring,-inset,0.04);
        kit.material = 'glass';
        f.panel(u-r,u+r,y+0.39,spring,0.055);
      }
      for (let n=0; n<end; n++) {
        kit.material = 'glass';
        kit.tri(f.at(u,spring,0.055),point(n,r,0.055),point(n+1,r,0.055),f.out);
        kit.material = look.band;
        kit.quad(point(n,r,0.055),point(n+1,r,0.055),point(n+1,r+0.11,0.08),point(n,r+0.11,0.08),f.out);
        const normal = point(n+0.5,1,0).sub(f.at(u,spring,0));
        kit.quad(point(n,r+0.11,0.08),point(n+1,r+0.11,0.08),point(n+1,r+0.11,-inset),point(n,r+0.11,-inset),normal);
      }
      if (!detail) {
        kit.material = look.frame ?? 'white';
        f.panel(u-0.024,u+0.024,round ? spring-r : y+0.39,spring+r,0.07);
        f.panel(u-r,u+r,spring-0.024,spring+0.024,0.07);
      }
    }
  }
  return (x: number,z: number) => height*clamp(Math.min(...sides.map(({f},i) =>
    ((ring[i][0]-x)*f.out.x+(ring[i][1]-z)*f.out.z)/inset)),0,1) + (cap ? Math.max(0,cap(x,z)) : 0);
}
/** Low deck between pitched roof wings. Adjacent slopes share their hip and the rim of the deck. */
function roofWithWell(kit: MeshKit, ring: P[], y: number, look: Look) {
  const shape=look.roofWell, rise=look.roof.rise;
  if (!shape || !rise || rise<=0 || ring.length!==4 || !convex(ring)) return;
  const [u,v,r,t]=shape.box, back=1-(shape.terrace ?? 0);
  if (!(0<u && u<r && r<1 && 0<v && v<t && t<back && back<=1)) return;
  const start=Math.min(rise*.5,Math.max(0,(look.parapetHeight ?? 0)-.12));
  const drop=clamp(shape.drop,0,rise-start);
  const outer=part(ring,0,0,1,back), crest=part(ring,u,v,r,t);
  const point=([x,z]:P,h:number)=>v3(x,y+h,z);
  if (back<1) {
    kit.material='gravel';
    surface(kit,part(ring,0,back,1,1),()=>y+start,true);
  }
  kit.material=shape.finish;
  surface(kit,crest,()=>y+rise-drop,true);
  // Height query used by rooftop ornaments. Compute it from the same triangles as the mesh.
  const triangles: [P,P,P,number,number,number][]=[];
  for (let i=0;i<4;i++) {
    const j=(i+1)%4, a=outer[i],b=outer[j],c=crest[j],d=crest[i];
    kit.material=look.roof.tile;
    kit.quad(point(a,start),point(b,start),point(c,rise),point(d,rise),UP);
    triangles.push([a,b,c,start,start,rise],[a,c,d,start,rise,rise]);
    if (drop>0) {
      kit.material=look.band;
      kit.quad(point(d,rise-drop),point(c,rise-drop),point(c,rise),point(d,rise),v3(c[1]-d[1],0,d[0]-c[0]));
    }
  }
  return (x:number,z:number)=>{
    for (const [a,b,c,h0,h1,h2] of triangles) {
      const dx=b[0]-a[0],dz=b[1]-a[1],ex=c[0]-a[0],ez=c[1]-a[1];
      const det=dx*ez-dz*ex;
      if (Math.abs(det)<1e-8) continue;
      const s=((x-a[0])*ez-(z-a[1])*ex)/det, t=(dx*(z-a[1])-dz*(x-a[0]))/det;
      if (s>=-1e-6 && t>=-1e-6 && s+t<=1+1e-6) return h0+s*(h1-h0)+t*(h2-h0);
    }
    const a=outer[2],b=outer[3];
    return (b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>0 ? start : rise-drop;
  };
}
// At distance merge the narrow tile edge into the wall, keeping every ridge at its full height.
const tileEdge = .09;
/** Roof and gables over an outline whose walls end at `y`; returns how high the roof is over a place. */
function cover(kit: MeshKit, ring: P[], sides: Side[], y: number, look: Look, detail: Detail) {
  const { roof } = look, whole = convex(ring);
  if (roof.compound && !look.mansard) return coverMeasured(kit,ring,sides,y,look,roof.compound.slopes,roof.tile,roof.compound,detail);
  if (roof.planes) {
    const surface=coverMeasured(kit,ring,sides,y,look,roof.planes,roof.tile,undefined,detail);
    const light=look.measuredGableLight;
    if (light && detail<2) {
      const {f,l}=sides[light.edge], u=(light.at-.5)*l, {half,sill,height}=light;
      const bottom=y+sill, top=bottom+height;
      kit.material=look.band;
      f.block(u-half-.09,u+half+.09,bottom-.09,top+.09,0,.045);
      pane(f,{u,half,y0:sill,y1:sill+height,pane:'casement',grid:[2,2]},y,.05,look,detail,false);
      kit.material=look.wall;
    }
    return surface;
  }
  const well=roofWithWell(kit,ring,y,look);
  if (well) return well;
  if (look.mansard && roof.rise == null) {
    const heightAt = mansardRoof(kit,ring,sides,y,look,detail);
    if (heightAt) return heightAt;
  }
  if (roof.form === 'flat') {
    if (roof.parapets) {
      kit.material=roof.tile;
      surface(kit,ring,()=>y,whole);
      for (const [i,start,end,inset,altitude] of roof.parapets) {
        const side=sides[i], a=start-side.l/2,b=end-side.l/2;
        kit.material=look.wall;
        side.f.block(a,b,y,altitude-.055,-inset-.09,-inset+.09);
        kit.material='stone';
        side.f.block(a,b,altitude-.055,altitude,-inset-.11,-inset+.11);
      }
      return () => 0;
    }
    const up = roof.over, inner = grown(ring, ring.map(() => -0.22));
    if (detail === 0 && up > 0) {
      kit.material = look.wall; for (const s of sides) s.f.panel(-s.l / 2, s.l / 2, y, y + up, 0);
      for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, a = ring[i], b = ring[j], c = inner[i], d = inner[j], back = sides[i].f.out.clone().negate(); kit.material = look.wall; kit.quad(v3(c[0], y, c[1]), v3(d[0], y, d[1]), v3(d[0], y + up, d[1]), v3(c[0], y + up, c[1]), back); kit.material = look.band; kit.quad(v3(a[0], y + up, a[1]), v3(b[0], y + up, b[1]), v3(d[0], y + up, d[1]), v3(c[0], y + up, c[1]), UP); }
      kit.material = roof.tile; surface(kit, inner, () => y + 0.02, whole);
    } else { if (up > 0) { kit.material = look.wall; for (const s of sides) s.f.panel(-s.l / 2, s.l / 2, y, y + up, 0); } kit.material = roof.tile; surface(kit, ring, () => y + up, whole); }
    return () => 0;
  }
  const slopes = slopesOf(ring, sides, roof), low = (x: number, z: number) => { let m = Infinity; for (const s of slopes) m = Math.min(m, over(s, x, z)); return m; };
  matchRidge(ring, slopes, roof);
  const eave = (s: Side) => slopes.some((p) => p.nx * s.f.out.x + p.nz * s.f.out.z > 0.94 && over(p, s.f.at(0, 0, 0).x, s.f.at(0, 0, 0).z) < 0.3), out = sides.map((s,i) => s.party || roof.flushEnd===i || look.shapedEnd?.edge === i ? 0 : look.bracedEaves?.[i] || (s.first && look.gableLights && roof.form==='gable') ? Math.min(.82,s.l*.16) : eave(s) ? roof.over : detail > 0 ? 0 : Math.min(0.14, roof.over)), edge = grown(ring, out), thick = detail===2 && look.formEarly ? 0 : tileEdge;
  if (!thick) y += tileEdge;
  kit.material = look.wall;
  for (const [i, s] of sides.entries()) {
    // where no eaves close it, the wall goes on to the top of the tiles
    if (look.observedGable && look.opposite) kit.material = look.second?.(s) ? look.opposite(s).look.wall : look.wall;
    const line = profile(slopes, ring[i], ring[(i + 1) % ring.length]), shut = eave(s) && out[i] >= (detail === 0 ? 0.05 : 0.25) && detail < 2 ? 0 : thick;
    for (let k = 0; k + 1 < line.length; k++) { const [a, p] = line[k], [b, q] = line[k + 1]; if (p + shut > 0.02 || q + shut > 0.02) kit.quad(s.f.at((a - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y, 0), s.f.at((b - 0.5) * s.l, y + q + shut, 0), s.f.at((a - 0.5) * s.l, y + p + shut, 0), s.f.out); }
    if (s.first && (look.gableLights || look.gableTrim)) glazedGable(kit,s,look,y,line,detail);
  }
  kit.material = roof.tile;
  const capped: V3[][] = [];
  for (const [i, s] of slopes.entries()) { const part = (from: P[]) => { for (const [j, o] of slopes.entries()) if (j !== i) from = clip(from, (x, z) => over(s, x, z) - over(o, x, z)); return from; }, piece = part(edge);
    if (look.roofCaps && detail === 0 && piece.length > 2) capped.push(piece.map((p) => v3(p[0], y + thick + over(s, ...p), p[1])));
    // Cut across a crooked plot a slope may fall into parts that no one outline holds: then it is cut piece by piece.
    const laid: V3[][] = [];
    for (let bit of whole || sound(piece) ? [piece] : triangles(edge).map(part)) {
    if (roof.tile === 'tileLimed' && detail < 2) for (const [j, o] of slopes.entries()) {
      // The ridge and the hips are bedded in mortar: a narrow border of the same slope, in another paint.
      if (j === i || o.nx * s.nx + o.nz * s.nz > 0.94) continue;
      const near = (x: number, z: number) => over(o, x, z) - over(s, x, z) - 0.12, border = clip(bit, near);
      kit.material = 'limeSand'; surface(kit, border, (x, z) => y + thick + over(s, x, z), whole);
      kit.material = roof.tile; bit = clip(bit, (x, z) => -near(x, z));
    }
    if (!detail && /^tile/.test(roof.tile)) laid.push(bit.map((p) => v3(p[0], y + thick + over(s, ...p), p[1])));
    else surface(kit, bit, (x, z) => y + thick + over(s, x, z), whole); }
    if (laid.length) layTiles(kit, laid); }
  if (capped.length && /^(tile|red)/.test(roof.tile)) capRoof(kit, capped, edge, sides, roof.tile);
  if (detail < 2) for (const [i, s] of sides.entries()) {
    if (out[i] < (detail === 0 ? 0.05 : 0.25)) continue;
    const a = edge[i], b = edge[(i + 1) % ring.length], c = ring[i], d = ring[(i + 1) % ring.length], line = profile(slopes, a, b), down = detail === 0 ? 0.02 : -thick;
    for (let k = 0; k + 1 < line.length; k++) {
      const [t, p] = line[k], [u, q] = line[k + 1], at = (o: P, h: number) => v3(o[0], y + h, o[1]), m = lerp(a, b, t), n = lerp(a, b, u);
      if (detail === 0) { kit.material = roof.tile; kit.quad(at(m, p - down), at(n, q - down), at(n, q + thick), at(m, p + thick), s.f.out); }
      if (!detail && (look.early===100 || look.early===650) && street(s) && eave(s) && Math.abs(p-q)<.001)
        coverTiles(kit,at(m,p+thick),at(n,q+thick),s.f.out,roof.pitch,roof.tile);
      if (look.bracedEaves?.[i] || (s.first && look.gableLights && roof.form==='gable')) {
        const c0=lerp(c,d,t),c1=lerp(c,d,u);
        kit.material=roof.under ?? look.wall;
        kit.quad(at(m,p-down),at(n,q-down),at(c1,low(...c1)-down),at(c0,low(...c0)-down),DOWN);
        kit.quad(at(m,p-down),at(n,q-down),at(n,q-.105),at(m,p-.105),s.f.out);
        if (!detail && look.bracedEaves?.[i]) {
          const count=Math.max(1,Math.round(Math.hypot(n[0]-m[0],n[1]-m[1])/.145));
          const tooth=(t:number,dip:number)=>at(lerp(m,n,t),mix(p,q,t)-dip);
          for (let j=0;j<count;j++) {
            const a=tooth(j/count,.104), b=tooth((j+1)/count,.104), c=tooth((j+.5)/count,.181);
            kit.tri(a,b,c,s.f.out);
            kit.tri(a,b,c,s.f.out.clone().negate());
          }
        }
        continue;
      }
      kit.material = roof.under ?? look.wall; kit.quad(at(m, p - down), at(n, q - down), at(lerp(c, d, u), q - 0.02 + out[i] * 0.12), at(lerp(c, d, t), p - 0.02 + out[i] * 0.12), DOWN);
    }
    if (!detail && look.bracedEaves?.[i]) {
      kit.material=roof.under ?? look.wall;
      for (const t of look.bracedEaves[i]) {
        const x=(t-.5)*s.l, depth=out[i]-.07;
        const beamEnd=(d:number,offset:number)=>{
          const p=s.f.at(x,0,d);
          return p.setY(y+low(p.x,p.z)-offset);
        };
        kit.beam(beamEnd(0,.04),beamEnd(depth,.04),.079,.092,UP);
        kit.beam(beamEnd(0,.65),beamEnd(depth*.89,.08),.088,.075,UP);
        kit.beam(beamEnd(.035,.69),beamEnd(.035,.065),.106,.102,s.f.out);
      }
    }
  }
  if (look.slopePanels) roofPanels(kit,look.slopePanels,([x,z])=>y+thick+low(x,z),detail);
  return low;
}

// ---- a house ----

/** How far the land stands over a house's ground floor beside its walls: from place to place as it was baked (`House.land`). */
export function landBy(h: House): (x: number, z: number) => number {
  if (!h.land) return () => 0;
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), ring = h.outline ?? ([[-h.w / 2, 0], [h.w / 2, 0], [h.w / 2, h.d], [-h.w / 2, h.d]] as const).map(([u, v]): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v]);
  const sides = h.land.map((v) => typeof v === 'number' ? [v] : v).map((v, i, all) => [...v, all[(i + 1) % all.length][0]]);
  return (x, z) => {
    let best = Infinity, over = 0;
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), away = Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); if (away < best) { best = away; const side = sides[i] ?? [0, 0], at = t * (side.length - 1), k = Math.min(side.length - 2, Math.floor(at)); over = mix(side[k], side[k + 1], at - k); } });
    return over;
  };
}
/** The steps before a door: how high one is at most, how deep, how deep the slab at the top; and how many go down straight into a street, if it is broad enough for them. */
const RISER = 0.2, TREAD = 0.28, SLAB = 0.34, STEPS = 9;
const straight = (room = Infinity) => Math.max(1, Math.min(STEPS, 1 + Math.floor((room - SLAB + 0.01) / TREAD)));
const isDoor = (o: Hole) => !o.lowSill && (o.y0 < 0.3 || o.pane === 'taberna' || !!o.raisedEntry);
/** What is there in place of a door that nobody could come in by: a window, as the others of that floor are. */
function windowFor(o: Hole, all: readonly Hole[]): Hole {
  const w = all.find((q) => q.y0 >= 0.6 && q.y1 - q.y0 < 2 && q.pane !== 'taberna'); if (w) return { ...w, u: o.u, half: Math.min(o.half, w.half) };
  return o.pane === 'shop' ? { u: o.u, half: o.half, y0: 0.95, y1: Math.min(o.y1, 2.4), pane: 'plain', colour: o.colour } : { u: o.u, half: Math.min(o.half, 0.4), y0: 1.1, y1: 1.8, pane: o.pane === 'taberna' ? 'dark' : 'half' };
}
/** Whether an opening keeps to the part of a wall that no neighbour stands against. */
const within = (s: Side, o: Hole, by: number) => !s.free || (o.u - o.half - by > s.free[0] && o.u + o.half + by < s.free[1]);
const cornerWidth = (look: Look) => look.grand ? 0.61 : 0.34;
/** The same, narrower where it would lie over the last window of a floor (house-2116346950). */
const clearCorner = (look: Look, s: Side, way: number, floors: number) => {
  let w = cornerWidth(look);
  for (let i = 0; i < floors; i++) for (const o of look.holes(s, i, s.l)) { const room = s.l / 2 - way * o.u - o.half; if (!isDoor(o) && room > 0.15 && room < w) w = room; }
  return w;
};
/** Rough blocks up a jamb or a corner, one to each half metre with smooth stone between. `edge`: its clean side, `way`: where they reach. */
function bossedBlocks(f: Facade, edge: number, way: 1 | -1, wide: number, low: number, high: number, d: number) {
  const n = Math.max(2, Math.round((high - low) / 0.52)), step = (high - low) / n, tall = Math.min(0.33, step * 0.64);
  f.kit.material = 'rough';
  for (let i = 0; i < n; i++) {
    const at = low + (step - tall) * i / Math.max(1, n - 1) + step * i, u = edge + way * wide;
    f.block(Math.min(edge, u), Math.max(edge, u), at, at + tall, 0, d);
  }
}
function windowInWall(look: Look, s: Side, o: Hole): Hole | null {
  if (!look.generatedWindows || o.own || o.beside || o.through || o.curtain || o.shopfront || (isDoor(o) && !o.balcony)) return o;
  const left = Math.max(-s.l / 2, s.free?.[0] ?? -Infinity), right = Math.min(s.l / 2, s.free?.[1] ?? Infinity);
  const jamb = look.wide + (look.grand ? 0.1 : o.sill ? 0.05 : 0);
  const pier = look.corners && street(s) ? cornerWidth(look) + 0.1 : 0.32;
  const room = Math.min(o.u - left, right - o.u) - Math.max(jamb + pier, o.balcony ? 0.48 : 0.42);
  if (room >= o.half) return o;
  // Keep the floor's axes. A sliver against a party wall is left blank.
  return room >= Math.max(0.21, o.half * 0.65) ? { ...o, half: room } : null;
}
/**
 * The openings of a floor that have room in its wall: no wider than it, none through its ceiling or into the next, none where the hill covers the wall.
 * No door hangs in the air: steps go down from the one the floor was set by, and three at most from another in the front; elsewhere it is a window, or nothing at the back.
 */
/**
 * The k-th storey under the street by the door, on a wall that comes out of the hillside: true rooms, with the windows of the floors above them wherever the
 * wall is clear of the ground from the sill up, and a door where the land lies level with the floor. A house of one storey by the upper street has three by the lower.
 */
export function lowerStorey(look: Look, s: Side, k: number): Hole[] {
  const over = look.land, land = (u: number) => { if (!over) return 0; const p = s.f.at(u, 0, 0.5); return over(p.x, p.z) + 2.7 * k; };
  const clear = (o: Hole, y0: number) => within(s, o, 0.1) && [-o.half - 0.1, 0, o.half + 0.1].every((d) => land(clamp(o.u + d, -s.l / 2, s.l / 2)) < y0), all = look.holes(s.first ? { ...s, first: false } : s, 1, s.l).filter((o) => !isDoor(o) || o.balcony);
  const out = all.map((o) => windowInWall(look, s, { ...o, y0: Math.max(0.85, o.y0), y1: Math.min(2.25, o.y1), balcony: undefined, rail: undefined, apron: undefined })).filter((o): o is Hole => !!o && clear(o, o.y0 - 0.2));
  // the way in from below: in the place of the window nearest to the middle that has the land at its floor
  const by = out.filter((o) => Math.abs(land(o.u)) < 0.45).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
  if (by) out[out.indexOf(by)] = { u: by.u, half: 0.5, y0: Math.max(0, land(by.u)), y1: Math.max(2.05, land(by.u) + 1.95), pane: 'door', colour: 'shutter' };
  // (the floor lies between two heights of the square: the door goes down through the foot of the wall, with steps inside)
  const shop = by || !look.belowStreet ? undefined : out.filter((o) => land(o.u) > -2.2 && land(o.u) <= -0.45).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
  if (shop) out[out.indexOf(shop)] = { u: shop.u, half: 0.55, y0: land(shop.u), y1: land(shop.u) + 2.15, pane: 'door', colour: 'shutter' };
  return out;
}
function fit(look: Look, s: Side, i: number) {
  const over = look.land, under = look.floors.slice(0, i).reduce((sum, f) => sum + f, 0), at = look.door ?? 0;
  let all=look.holes(s,i,s.l);
  if (look.avental && i>0) all=withAvental(look,s,i,all);
  // Both ends of the passage must stay open, including on rising ground.
  const walk=i===0 && look.passage;
  if (walk && s.first) {
    const portal=all.at(walk.left?0:-1);
    if (portal?.pane==='dark' && portal.recess) all=all.map(o=>o===portal?{...o,through:true}:o);
  } else if (walk && s.edge===walk.edge) {
    const sign=walk.left?1:-1, u=sign*(s.l-walk.depth-walk.pier)/2;
    all=all.filter(o=>sign*o.u+o.half+look.wide<s.l/2-walk.depth-.04);
    all.push({u,half:(walk.depth-walk.pier)/2,pane:'dark',through:true,own:true,
      y0:0,y1:Math.min(walk.head,look.floors[0]-.16-look.wide),recess:walk.width});
    all.sort((a,b)=>a.u-b.u);
  }
  if (i>0 && look.partialWindows) for (const patch of look.partialWindows) {
    if (patch.edge!==s.edge || patch.level!==i+1) continue;
    const [a,b]=patch.span, left=(a-.5)*s.l, right=(b-.5)*s.l, step=(right-left)/patch.count;
    const half=Math.min(.56,step/2-look.wide-.07);
    if (!(a>=0 && a<b && b<=1 && Number.isInteger(patch.count) && patch.count>0 && half>=.23)) continue;
    // Keep windows outside the observed interval unless their surrounds
    // collide with one of the recorded lights.
    const clear=step/2-half-2*look.wide-.06;
    all=all.filter(o=>o.u+o.half<left+clear || o.u-o.half>right-clear);
    for (let k=0;k<patch.count;k++)
      all.push({u:left+(k+.5)*step,half,y0:.85,y1:2.3,pane:'casement',frame:patch.frame,bayDetail:patch.shutterBox ? {shutterBox:patch.shutterBox} : undefined,sill:true});
    all.sort((p,q)=>p.u-q.u);
  }
  // Consecutive panes over a single stone step share one sill even on a slope.
  if (!i && over && all.some(o=>o.shopfront?.landing)) {
    const land=(o:Hole)=>{ const p=s.f.at(leafCentre(o),0,.5); return over(p.x,p.z)-under; };
    for(let start=0;start<all.length;) {
      if(!all[start].shopfront?.landing) {start++;continue;}
      let end=start+1;
      while(all[end]?.shopfront?.landing) end++;
      const top=Math.max(...all.slice(start,end).map(land));
      for(let j=start;j<end;j++) all[j]={...all[j],dropBelowStep:top-land(all[j])};
      start=end;
    }
  }
  const main = s.first && i === 0 ? all.filter((o) => isDoor(o) && o.pane !== 'stall').reduce<Hole | null>((a, b) => !a || Math.abs(b.u - at) < Math.abs(a.u - at) ? b : a, null) : null;
  // (what the module of a street has set from a photograph is no guess: the rules for slopes below neither take it away nor turn it into a door)
  let from = -s.l / 2 + 0.04; const out: Hole[] = [], recorded = new Set<Hole>();
  for (let o of all) {
    const own = !guessed.has(o);
    if (o.curtain) {
      const last = i === look.floors.length-1, inset = o.curtain.post != null;
      const height = look.floors[i];
      const extent=o.curtain.height;
      if (extent && extent[0]>=0 && extent[1]<=1 && extent[0]<extent[1]) {
        o={...o,y0:height*extent[0],y1:height*extent[1]};
      } else o = { ...o, y0:inset && last ? height*.27 : inset && i===1 ? height*.39 : .025,
        y1:height-(inset && (last || i===look.floors.length-2) ? height*.22 : .025) };
    }
    if (o.through) {
      out.push({...o,y0:-.32,y1:Math.min(o.y1,look.floors[0]-.16-look.wide)});
      from=o.u+o.half+look.wide+.02;
      continue;
    }
    const wide = o.own ? 0 : look.wide, p = s.f.at(leafCentre(o), 0, 0.5), h = over ? over(p.x, p.z) - under : 0;
    // What a photograph shows goes before the rule for slopes below: the door stays a door. Where it is seen to go down to the pavement, its threshold does.
    // A recorded glazed opening belongs to its own pavement on either wall.
    // Keep its door leaf and the shared head even where the terrain is sloped.
    if (!i && look.onSteps && isDoor(o)) {
      // The pavement runs across two storeys. Keep the recorded heads
      // together, with the bottom of each entrance on its own landing.
      o={...o,y0:h+.045,y1:Math.max(o.y1,h+1.94),raisedEntry:true};
    } else if (i===0 && o.shopfront && isDoor(o)) {
      const threshold=h+(o.shopfront.step || o.shopfront.rampSide ? .34 : o.shopfront.landing ? .21+(o.dropBelowStep ?? 0) : .04);
      o={...o,y0:threshold,y1:o.y1+Math.max(0,h),raisedEntry:true};
    }
    // On the uphill end of a long wall even a small change of datum can
    // put a recorded bay below the cut-off for guessed shop windows.
    if (over && i===0 && o.surveyedEntry && !o.raisedEntry && h>o.y0+.45) {
      const shift=h+.04-o.y0;
      o={...o,y0:o.y0+shift,y1:o.y1+shift,raisedEntry:true};
    }
    // Low houses on a steep lane: each door stands whole on its own pavement, its head goes down with it.
    // Their windows keep a usable height: the sill comes down with the ceiling.
    if (look.lowStoreys && isDoor(o)) { if (over && i===0) o={...o,y0:h+.05,y1:!s.first && look.levelHeads ? Math.max(o.y1,h+1.95) : h+1.95,raisedEntry:true}; }
    else if (look.lowStoreys && look.floors[i]<2.3) o={...o,y0:Math.min(o.y0,look.floors[i]*.3)};
    if (look.fitEntry && over && s.first && i===0 && isDoor(o)) {
      // The second door may be half a metre uphill of the main threshold.
      const y0=h+.17;
      o={...o,y0,y1:Math.max(o.y1,y0+1.9),raisedEntry:true};
    }
    const seen = over && i === 0 && s.first && !!look.seenDoors && isDoor(o) && !o.raisedEntry && o.pane !== 'stall' && o.pane !== 'taberna';
    if (seen && look.seenDoors === 'pavement' && o.y0 - h > 0.05 && o.y0 - h < 1.6) o = { ...o, y0: h + 0.05 };
    if (over && i === 0 && isDoor(o) && o !== main && !seen && !o.shopfront && !(o.surveyedEntry && o.raisedEntry)) {
      // Shop entrances on a long return can stand higher than the main door.
      // Raise the entire opening to its own pavement, keeping lintel clearance.
      if (s.open && s.edge != null && look.sideBase?.[s.edge]?.followPavement && h>0) {
        const head = Math.min(o.y1+h,look.floors[0]-.16-wide-(o.rise ?? 0));
        if (head-h<1.90) continue;
        o = { ...o, raisedEntry:true, y0:h, y1:head };
      }
      const most = s.first && o.pane !== 'stall' ? o.climb ? 1.3 : Math.min(3, straight(look.room)) * RISER : s.open ? 0.35 : 0.6;
      if (o.y0 - h > most && !(s.first && o.raisedEntry && look.raisedBase)) {
        // A surveyed return can have several shop entrances on falling ground.
        // Match the lower pavement without converting a recorded opening into a window.
        if (o.surveyedEntry || (s.open && s.edge != null && look.sideBase?.[s.edge]?.ground)) {
          if (o.y0-h < 1.6) o = { ...o, y0: h+.05 };
        } else if (street(s)) o = windowFor(o, all);
        else continue;
      }
    }
    // (on the upper street of a slope: no balcony where one walks under it, or against it)
    if (s.open && over && i > 0 && !o.surveyedEntry && h > -2.1 && (o.balcony || o.y0 < 0.3)) o = { ...o, balcony: undefined, rail: undefined, y0: Math.max(0.85, o.y0) };
    // Reserve the band for circular vents above the last row, even on a
    // short storey. Keep the floor count and measured eaves unchanged.
    const vents=s.first && i>0 && i===look.floors.length-1 && look.oculi &&
      !look.oculusBelowGable && look.roof.form!=='gable' && look.floors[i]>=2.74;
    // At a surveyed roof step the surround can run close to the eave.
    // Keep the existing head if the whole trim still clears the roof.
    const clearance = o.curtain ? .025 : vents ? .84 : s.uncut ? .03 : .16;
    const rise = o.rise ?? 0, y1 = Math.min(o.y1, look.floors[i] - clearance - wide - rise);
    const fitted = windowInWall(look, s, o);
    if (!fitted || !within(s, fitted, fitted.beside ? 0 : wide + (fitted.balcony ? 0.2 : 0.05))) continue;
    o = fitted;
    if (o.u - o.half - wide < from || o.u + o.half + wide > s.l / 2 - 0.04 || y1 < o.y0 + 0.3) continue;
    // A recorded window stays where the ground comes up to its sill: the land is fitted anew with every bake, a few centimetres took such windows away.
    if (over && own && !isDoor(o) && o.y0 >= 0.3 && !o.raisedEntry && h > o.y0 - 0.15 && h < o.y0 + 0.3) { if (h > o.y0 - 0.03) o = { ...o, y0: h + 0.03 }; if (y1 < o.y0 + 0.3) continue; }
    else if (over && h > o.y0 + (o.y0 < 0.3 || o.raisedEntry ? (o === main ? 1.1 : 0.45) : -0.15)) continue;
    if (o.rail && o.balcony==='iron' && look.wrapRails && !o.flush && !look.flush) {
      for (const [level,before,after] of look.wrapRails) {
        if (level!==i+1 || !o.rail) continue;
        if (before===s.edge && o.rail[1]>s.l/2-.4) o={...o,turnRail:'end',rail:[o.rail[0],s.l/2]};
        else if (after===s.edge && o.rail[0]<-s.l/2+.4) o={...o,turnRail:'start',rail:[-s.l/2,o.rail[1]]};
      }
    }
    if (y1 < o.y1) o = { ...o, y1 };
    out.push(o); if (own) recorded.add(o); from = o.u + o.half + wide + 0.02;
  }
  // a storey level with the upper street has a door there, in the place of the window nearest to the middle
  if (s.open && over && i > 0 && !look.fixedReturnEntries) {
    const level = (o: Hole) => { const p = s.f.at(o.u, 0, 0.5); return over(p.x, p.z) - under; }, by = out.filter((o) => !recorded.has(o) && Math.abs(level(o)) < 0.35).sort((p, q) => Math.abs(p.u) - Math.abs(q.u))[0];
    if (by) { const y0 = Math.max(0, level(by)), y1 = Math.min(y0 + 2.05, look.floors[i] - 0.16 - look.wide); if (y1 - y0 > 1.7) out[out.indexOf(by)] = { u: by.u, half: Math.min(0.5, by.half + 0.05), y0, y1, pane: 'door', colour: 'door' }; }
  }
  return look.underRoof ? look.underRoof(s,i,out) : out;
}
/**
 * What one comes in by at a door of the front: a slab before it, and where the land lies lower, steps down to it. They come out no farther than the street has room
 * for them (`Look.room`): a longer flight goes down along the wall, to the side where it is the shorter. Returns how high the lowest step stands over the land, and how far out they come, m.
 */
function doorstep(s: Side, o: Hole, y: number, look: Look, all: readonly Hole[]) {
  const { f, l } = s, half = Math.max(0.6, o.half) + 0.12, top = o.y0, land = (u: number) => { const p = f.at(u, 0, 0.5); return look.land?.(p.x, p.z) ?? 0; }, low = land(o.u), drop = top - low, room = look.room ?? Infinity, most = straight(room);
  if(o.entryLeaf==='tilting') {
    // A single, shallow sloping apron across the garage, including
    // the small fall from the wall to the street (Colégio Novo 9).
    const a=o.u-half,b=o.u+half,run=.42;
    const outer=(u:number)=>f.at(u,y+land(u)-.1,run);
    f.kit.quad(f.at(a,y+top,0),f.at(b,y+top,0),outer(b),outer(a),UP);
    const across=f.at(1,0,0).sub(f.at(0,0,0));
    for (const u of [a,b]) f.kit.tri(f.at(u,y+land(u)-.1,0),f.at(u,y+top,0),
      outer(u),across.clone().multiplyScalar(u===a ? -1 : 1));
    return {rest:0,out:run};
  }
  if (o.shopfront?.rampSide && drop>.04) {
    // At a split threshold the stair and ramp have the same head, with a
    // continuous central rail. Never give either its own door or storey.
    const {at,kit}=f, finish=kit.material, split=o.u, span=o.half+.025;
    const run=clamp(room,.32,1.3), right=o.shopfront.rampSide==='right';
    const a=right?split:split-span,b=right?split+span:split;
    const lo=y+low+.008,hi=y+top;
    kit.quad(at(a,hi,0),at(b,hi,0),at(b,lo,run),at(a,lo,run),UP);
    const across=at(1,0,0).sub(at(0,0,0));
    for (const i of [a,b]) kit.tri(at(i,lo,run),at(i,hi,0),at(i,lo,0),across.clone().multiplyScalar(i===a?-1:1));
    for(let i=0;i<2;i++) f.block(right?split-span:split,right?split:split+span,
      lo-.37,hi-i*drop/2,i*run/2,(i+1)*run/2);
    kit.material='limeDark';
    for(const d of [0,run]) f.block(split-.03,split+.03,(d?lo:hi)-.015,(d?lo:hi)+.91,d-.035,d+.035);
    kit.beam(at(split,hi+.9,0),at(split,lo+.9,run),.064,.068,across);
    kit.material=finish;
    return {rest:0,out:run};
  }
  f.block(o.u - o.half - 0.12, o.u + o.half + 0.12, y + Math.min(-0.7, top - (o.climb ?? 0) - 0.4), y + top, 0, clamp(room, 0.1, SLAB));
  if (o.climb) { for (let n = Math.ceil(o.climb / 0.3), k = 1, wide = Math.min(0.75, o.half); k < n; k++) f.block(o.u - wide, o.u + wide, y + top - o.climb - 0.4, y + top - o.climb * k / n, SLAB, SLAB + k * 0.27); return { rest: Math.max(0.3, drop - o.climb), out: SLAB + Math.ceil(o.climb / 0.3) * 0.27 }; }
  // (before a front that another house stands against there is nothing to go down to)
  if (drop <= 0.3 || room < 0.3) return { rest: drop, out: clamp(room, 0.1, SLAB) };
  const down = (n: number, tread = TREAD) => { for (let k = 0; k < n; k++) f.block(o.u - half, o.u + half, y + low - 0.5, y + top - k * drop / n, k ? SLAB + (k - 1) * tread : 0, SLAB + k * tread); return { rest: drop / n, out: SLAB + (n - 1) * tread }; }, need = Math.max(2, Math.ceil(drop / RISER - 0.1));
  if (need <= most) return down(need);
  // along the wall: a landing before the door, then down beside it till the land is there
  const deep = clamp(room, SLAB, 1); let best: { side: number; n: number; land: number } | null = null;
  for (const side of [-1, 1]) for (let n = 1; n < 60; n++) {
    const u = o.u + side * (half + n * TREAD); if (Math.abs(u) > l / 2 || all.some((q) => q !== o && isDoor(q) && Math.abs(q.u - (o.u + side * (half + n * TREAD / 2))) < q.half + n * TREAD / 2)) break;
    const g = land(u); if (top - g > (n + 1) * RISER) continue; if (!best || n < best.n) best = { side, n, land: g }; break;
  }
  // (a narrow house on a narrow lane: a few steep ones)
  if (!best) { const n = clamp(Math.ceil(drop / 0.3), 2, 1 + Math.max(1, Math.floor((room - SLAB) / 0.18))); return down(n, Math.max(0, Math.min(TREAD, (room - SLAB) / (n - 1)))); }
  f.block(o.u - half, o.u + half, y + Math.min(low, best.land) - 0.5, y + top, 0, deep);
  const rise = Math.max(0.05, top - best.land) / (best.n + 1); for (let k = 1; k <= best.n; k++) { const a = o.u + best.side * (half + (k - 1) * TREAD), b = o.u + best.side * (half + k * TREAD); f.block(Math.min(a, b), Math.max(a, b), y + Math.min(low, best.land) - 0.5, y + top - k * rise, 0, deep); }
  return { rest: rise, out: deep };
}
/** Walls, openings and roof of a house, or a part of one, on an outline; `y` its ground floor, `foot` the lowest ground under it. */
// A pair of wings may share one unbroken street wall and one eaves level.
// Keep the original plan, bay positions and rail ends. Change only the storey
// spacing within the taller bays. Ignore a split across a window or balcony.
function dividedReturn(look: Look, side: Side) {
  const section = side.open && side.edge != null ? look.sideBase?.[side.edge] : undefined;
  const wing = section?.tallWing;
  if (!wing || !section?.floors || !Number.isInteger(wing.floors) || wing.floors < 1 ||
      wing.floors >= look.floors.length || !(wing.split>0 && wing.split<1)) return;
  const at = (wing.split-.5)*side.l, left = wing.side === 'left';
  const height = look.floors.reduce((sum,h)=>sum+h,0)/wing.floors;
  const tall = { ...look, floors:Array<number>(wing.floors).fill(height) };
  const bands = look.floors.map((_,i)=>{
    const normal = fit(look,side,i);
    const upper = i<wing.floors ? fit(tall,side,i) : [];
    const inWing = (o:Hole) => (o.u<at) === left;
    const crosses = (o:Hole) => (o.u-o.half-look.wide<at && o.u+o.half+look.wide>at) ||
      (o.rail && o.rail[0]<at && o.rail[1]>at);
    if (normal.some(crosses) || upper.some(crosses) || (i>=wing.floors && normal.some(inWing))) return;
    const lower = normal.filter(o=>!inWing(o)), higher = upper.filter(inWing);
    return { lower,higher,height,at,left };
  });
  if (bands.some(b=>!b)) return;
  return bands.map(b=>b!);
}
function elevation(look: Look, side: Side) {
  return look.opposite && look.second?.(side) ? look.opposite(side) : { look, offset: 0 };
}
// Keep the wall's original orientation, street frontage and party status
// after cutting it. The distance along an open stretch is from the old corner.
function volumeSides(kit: MeshKit, h: House, wing: RoofPart): Side[] {
  const outer = sidesOf(kit, h.outline!, h.turn, h.joined, h.open);
  return sidesOf(kit, wing.ring, h.turn, undefined).map((s, i): Side => {
    const edge = wing.edges[i];
    if (edge < 0) {
      const over = wing.over?.find(([side]) => side === i);
      return { ...s, edge, first: false, party: !over, face: 'back', ...(over && { above: over[1] }) };
    }
    const original = outer[edge], [x,z] = h.outline![edge], [u,v] = wing.ring[i];
    const shift = (original.l - s.l)/2 - Math.hypot(u-x,v-z);
    const free = original.free;
    const uncut = h.lidar?.openingEaves == null ? undefined : {wall:original,shift};
    return { ...original, f: s.f, l: s.l, uncut, free: free && [free[0]+shift, free[1]+shift] };
  });
}

// Keep the street door and documented storeys on the first volume only.
// Back wings can sit lower down the hill. Space their windows from the
// measured eave, without inventing another entrance or a set of balconies.
function roofParts(h:House, year:number) {
  return year===2026 ? h.lidar?.parts ?? h.front?.profile?.parts ?? ilhaParts(h) ?? coutinhosParts(h) :
    h.seed===COSTA_LOBO && h.courts ? coutinhosParts(h,year) : h.seed===215731754 && year===1960 ? h.front?.profile?.parts : undefined;
}
function wingBase(h: House, wing: RoofPart) {
  if (wing.base != null) return wing.base;
  // Moeda 3316. The separately surveyed five-storey return already
  // applies its own pavement offset relative to the front entrance.
  if (h.seed===1223601305 && wing.edges[0]===-1 && wing.eaves===33.2) return h.floor;
  if (h.seed===1274129942 && wing.edges[0]===2 && wing.eaves===95.17) return 90.34;
  return wing.edges[0] === 0 ? h.floor : Math.max(h.foot, Math.min(h.floor,wing.eaves-2.7));
}
function wingLook(h: House, look: Look, wing: RoofPart, year: number): Look {
  const at = settledFloor(h); if (at === undefined) return wingLookAt(h, look, wing, year);
  const then = { ...h, floor: at }, style = wingLookAt(then, look, wing, year), by = wingBase(then, wing) - wingBase(h, wing), { floors } = style;
  return { ...style, floors: floors.map((v, i) => i === floors.length - 1 ? v + by : v) };
}
function wingLookAt(h: House, look: Look, wing: RoofPart, year: number): Look {
  if (year===2026) look=sofia87Look(h,look);
  if (year===2026) { const own=vascoWing(h,look,h.front?.profile?.parts?.indexOf(wing) ?? -1,wing.eaves-wingBase(h,wing)); if (own) return own; }
  if (year===2026) { const own=junqueiroWing(h,look,wing,wingBase(h,wing)); if (own) return own; }
  const levelled=year===2026 && avenida496Wing(h,look,wing);
  if (levelled) return levelled;
  if (year===2026) {
    const own=storeys476Look(h,look,wing.edges[0],wingBase(h,wing));
    if (own!==look) return own;
  }
  if((h.seed===1584936231 || h.seed===556488487) && !h.lidar?.parts && !h.front?.profile)
    return coutinhosWing(h,look,wing,year);
  if(h.seed===2068787191 && h.front?.profile?.parts?.length===5){
    // At Fornalhinha 1208 the rear volumes meet the taller walls of
    // Padeiras 4057 and 5089. Keep the gallery and gate on the street.
    if(wing.edges[0]===0)return {...look,jetty:0,holes:(s,i,l)=>{
      if(!s.first)return [];
      const row=look.holes(s,i,l);
      if(!i || row.length!==6)return row;
      return row.map((o,k)=>k<4?o:{...o,u:o.u+(k===4?.27:-.27)});
    }};
    const height=wing.eaves-wingBase(h,wing),n=Math.max(1,Math.round(height/3.5));
    return {...look,floors:Array(n).fill(height/n),jetty:0,holes:()=>[]};
  }
  if(h.seed===1244829666 && h.lidar?.eaves===45.12) return caisWing(h,look,wing);
  if(h.seed===1928315554 && h.lidar?.eaves===29.7) return fanadoWing(h,look,wing);
  if((h.seed===1761514847 && h.lidar?.eaves===72.1) ||
     (h.seed===464331716 && h.lidar?.eaves===76.1)) return marcosWing(h,look,wing.eaves);
  if (h.seed===2138305326 && h.front?.profile?.parts?.length===3)
    return salvadorVestry(look,wing.edges[0],wing.eaves-wingBase(h,wing));
  if (h.seed===1274129942 && wing.edges[0]===2 && wing.eaves===95.17) return salvadorLanding(look);
  if (h.seed===1274129942 && wing.edges[0]===-1 && wing.eaves===97.4)
    return {...look, floors:[wing.eaves-wingBase(h,wing)], holes:()=>[]};
  if (h.seed===63072220 && wing.edges[0]===2 && wing.eaves===99.92)
    return {...look, floors:[wing.eaves-wingBase(h,wing)], holes:()=>[]};
  if (h.seed===496675463 && wing.edges[0]===1 && wing.eaves===95.35) {
    const height=wing.eaves-wingBase(h,wing);
    return {...look, floors:Array(3).fill(height/3), jetty:0, base:undefined,
      holes:(s,i,l)=>s.edge!==2 ? [] : [-.25,.25].map(u=>({
        u:u*l,half:.49,pane:'plain' as const,y0:i ? .91 : 1.54,y1:i ? 2.13 : 2.42
      }))};
  }
  if (h.seed===25493349 && wing.edges[0]===0 && wing.eaves===79.51)
    return ilhaStreet(h,look,wing.eaves);
  // (the garden and the way up behind lie almost at the head of its walls: no light of it is known)
  if (h.seed===25493349 && wing.eaves===81.43) return {...look,floors:[wing.eaves-h.floor],jetty:0,wall:'white',holes:()=>[]};
  if (h.seed===1981295130 && !h.lidar && wing.edges[0]===0 && h.front?.profile?.parts?.length===4)
    return navarroWing(look,h.front.profile.parts.indexOf(wing),wing.eaves-h.floor);
  // A shared set of storeys can run under several different pitches. Generate
  // the openings once per full wall width and keep only those on this piece.
  const upper = year===2026 && cabidoWing(h,look,wing);
  if (upper) return upper;
  // The low flat annexes behind Fernandes Tomás 54-56 end under the upper rows of the house.
  if (h.seed===TRABUQUETE && wing.finish==='gravel') {
    const height=wing.eaves-wingBase(h,wing);
    return {...look,jetty:0,floors:[height/2,height/2],holes:()=>[]};
  }
  if (h.lidar?.openingEaves != null && !isVelhaLow(h,wing)) {
    const floors = look.floors.slice();
    floors[floors.length-1] += wing.eaves-h.lidar.openingEaves;
    return { ...look, jetty:0, floors, holes(s,i,l) {
      // (an inner wall stays blind, but for a passage that goes on into the next part: 661, almeida618.ts)
      if (!s.uncut) return s.above==null ? [] : look.holes(s,i,l).filter(o=>o.through);
      const {wall,shift} = s.uncut;
      return look.holes(wall,i,wall.l)
        .map(o => ({...o,u:o.u+shift,...(o.rail && {rail:[o.rail[0]+shift,o.rail[1]+shift] as const})}))
        .filter(o => Math.abs(o.u)+o.half <= l/2);
    }};
  }
  // (the ground floor takes up what the ground has moved since they were measured: those over it stay where they were seen)
  const odd = wing.storeys && wing.storeys.length<=look.floors.length ? wing.eaves-wing.storeys.reduce((a,b)=>a+b,wingBase(h,wing)) : NaN;
  if (wing.storeys && Math.abs(odd)<FLOOR_SLACK) {
    const storeys = Math.abs(odd)<.001 ? wing.storeys : wing.storeys.map((v,i)=>i ? v : v+odd);
    if (h.seed===1833170678 && wing.edges[0]===0)
      return {...look, floors:storeys, jetty:0, tileLip:undefined,
        holes:(s,i,l)=>s.edge===12 ? [] : look.holes(s,i,l)};
    return {...look, floors:storeys, jetty:0, tileLip:undefined};
  }
  // The south half of this front is a storey lower: the rows of the north half go on along it, without the top one.
  if (h.seed===1705770795 && wing.eaves===29.96)
    return {...look, jetty:0, floors:[look.floors[0],wing.eaves-wingBase(h,wing)-look.floors[0]]};
  if (wing.edges[0] === 0) {
    const span = wing.windowSpan;
    // The common storeys end at the common eaves. Where this wing stands higher, its top storey goes on up to its own eaves:
    // the measured roof starts there and would hang over a gap.
    const rest = wing.planes ? wing.eaves-wingBase(h,wing)-look.floors.reduce((a,b)=>a+b,0) : 0;
    if (rest > .02) look = { ...look, floors: look.floors.map((f,i)=>i===look.floors.length-1 ? f+rest : f) };
    if (!span) return { ...look, jetty: 0, ...(REAR_EAVES[h.seed] && { wingDrop: look.eavesDrop }) };
    // Keep the bay count of the whole elevation, but centre the windows
    // on the portion visible before the neighbouring wall starts.
    return { ...look, jetty: 0, ...(REAR_EAVES[h.seed] && { wingDrop: look.eavesDrop }), holes(s,i,l) {
      const row = look.holes(s,i,l);
      if (s.edge !== span.edge || s.first) return row;
      const width = span.end-span.start, offset = (span.end+span.start-l)/2;
      const { above } = span;
      const base = wingBase(h,wing) + look.floors.slice(0,i).reduce((a,b)=>a+b,0);
      const visible = above == null ? row : row.filter(o=>base+o.y0-look.wide>=above);
      return visible.map(o=>({...o,u:offset+o.u*width/l}));
    }};
  }
  // (4.72 m of wall is one storey, not two of 2.36 without a window)
  const y = wingBase(h,wing), height = wing.eaves-y, whole = clamp(Math.round(height/3.15),1,18), n = whole>1 && height/whole<2.45 ? whole-1 : whole;
  const land = look.land;
  return {
    wingDrop: REAR_EAVES[h.seed] && look.eavesDrop,
    // The base of the house goes on round its back rooms at the same level, up to their eaves at most.
    ...(look.base && look.generatedWindows ? { base: [look.base[0], Math.min(look.base[1]+h.floor-y, height-.02)] as Look['base'], below: look.below, baseRound: true } : {}),
    wall: look.wall, band: look.band, wide: .08, deep: .1, roof: look.roof,
    land: land && ((x,z) => land(x,z)+h.floor-y), lower: true, floors: Array(n).fill(height/n),
    holes(s, i, l) {
      if (l < 2.8 || height/n < 2.45) return [];
      const count = Math.max(1, Math.round(l/3.7));
      return Array.from({length: count}, (_, k) => {
        // The last 1.49 m of the short return on Ilha 6335 face the wall
        // of 304. Centre both openings on the free two metres.
        const u = h.seed===1832354495 && s.edge===2 && count===1 ? 1-l/2 : l*((k+.5)/count-.5);
        let sill = .91;
        // Keep inferred rear windows above a projecting ledge on this storey.
        if (wing.masonry) {
          const p = s.f.at(u,0,0), base = y+i*height/n;
          for (const block of wing.masonry) {
            if (block.bottom < base+2.13 && block.top < base+height/n-.3 && inRing(p.x, p.z, block.ring))
              sill = Math.max(sill,block.top-base+.14);
          }
        }
        const o: Hole = {u, half:.49, y0:sill, y1:Math.min(sill+1.22,height/n-.2), pane:'plain'}; guessed.add(o); return o;
      }).filter(o=>{
        if (s.above!=null && y+i*height/n+o.y0-.08 < s.above+.25) return false;
        // A neighbour against a wall of the outline hides the rows below its top on this wing as well.
        const touching=h.adjoining?.filter(t=>t.edge===s.edge);
        if (touching?.length && s.edge!=null) {
          const r=h.outline!, p=r[s.edge], q=r[(s.edge+1)%r.length], w=Math.hypot(q[0]-p[0],q[1]-p[1]), c=s.f.at(o.u,0,0);
          const along=((c.x-p[0])*(q[0]-p[0])+(c.z-p[1])*(q[1]-p[1]))/w;
          if (!clearRow([{...o,u:along-w/2}],touching,y+i*height/n,w,.08).length) return false;
        }
        const span=wing.windowSpan;
        if (!span || span.edge!==s.edge || (span.above!=null && y+i*height/n+o.y0-.08>=span.above)) return true;
        return o.u+l/2-o.half-.08>=span.start && o.u+l/2+o.half+.08<=span.end;
      });
    },
  };
}

/** Small clusters at the actual railing height. They belong to the facade,
 * so a plant on an upper storey cannot turn into a tree on the pavement. */
function balconyPlant(s: Side, holes: Hole[], x: number, floor: number, style: 'box' | 'vine' | 'sill' | 'trailing' | 'pot', detail: Detail) {
  const { f,l }=s, { kit }=f, u=(x-.5)*l;
  const rail = holes.find(o=>o.balcony && (o.rail ? u>=o.rail[0] && u<=o.rail[1] : Math.abs(u-o.u)<o.half+.27));
  const sill=style==='sill' && holes.find(o=>o.y0>.46 && Math.abs(u-o.u)<o.half);
  const trailing=style==='trailing';
  const pot=style==='pot';
  if (!rail && !sill && !trailing && !pot) return;
  const box=style!=='vine' && !trailing, depth=trailing ? .05 : pot ? (rail?.flush ? -.03 : .26) : sill ? .095 : rail?.flush ? .19 : .56;
  const y=floor+(trailing ? 0 : pot ? .39 : sill ? sill.y0+.12 : box ? .81 : .16);
  if (pot) {
    const p=f.at(u,y,depth+.12);
    const scale=rail?.flush ? .36 : 1;
    kit.material='timberDark';
    turned(kit,p.x,p.z,[[.15*scale,rail ? floor+.02 : floor-.065],[.22*scale,y-.07],[.24*scale,y-.06],[.24*scale,y]],detail ? 6 : 12);
  } else if (box) {
    kit.material='clay';
    f.block(u-.34,u+.34,y-.2,y,depth-.08,depth+.19);
    kit.material='bedEarth';
    f.panel(u-.3,u+.3,y-.025,y,depth+.195);
  }
  const tuft=(v: number, h: number, r: number, material: string) => {
    const d=depth+.12, top=f.at(v,h+1.25*r,d), low=f.at(v,h-r,d);
    const rim=[f.at(v-r,h,d),f.at(v,h+r*.17,d+r*.65),f.at(v+r,h,d),f.at(v,h-r*.18,d-r*.65)];
    kit.material=material;
    for (let k=0;k<4;k++) {
      const a=rim[k],b=rim[(k+1)%4];
      kit.tri(top,a,b,UP); kit.tri(low,b,a,DOWN);
    }
  };
  if (pot) {
    if (rail?.flush) {
      for (let k=0;k<4;k++) tuft(u,y+.07+k*.145,.135,k%2 ? 'leaf' : 'hedge');
      return;
    }
    // Upright clipped shrubs stand in tubs on the pavement, with no blossoms.
    for (let k=0;k<4;k++) {
      const cy=y+.085+.205*k;
      tuft(u,cy,.226,k%2 ? 'leaf' : 'hedge');
      if (!detail) for (const sign of [-1,1])
        tuft(u+sign*.116,cy+.024*Math.sin(k+sign),.162,k%2 ? 'hedge':'leaf');
    }
    return;
  }
  if (detail) { tuft(u,y+.17,box ? .23 : .45,'hedge'); return; }
  for (let k=0;k<7;k++) {
    const v=u+(k-3)*(box ? .09 : .13);
    const h=y+(box ? .12 : .16)+(box ? .08 : .27)*Math.sin(2.4*k);
    tuft(v,h,box ? .13 : .27,k%2 ? 'leaf' : 'hedge');
    if (box && k%3===0) tuft(v,h+.16,.066,'red');
  }
  if (!box) {
    for (let k=0;k<4;k++) tuft(u-.31+.065*Math.sin(k*2),y-.18*k,.16-.02*k,'hedge');
    for (let k=0;k<4;k++) tuft(u+.16+.095*Math.sin(k*2),y+.25+.2*k,.22-.018*k,'leaf');
  }
}

/** Openings in the occupied gable and an optional raised, curving verge.
 * The long walls below the eaves keep their own count of floors. */
function shapedGable(s: Side, top: number, roofAt: (x: number,z: number)=>number, look: Look, detail: Detail) {
  const { f, l } = s, { kit } = f, { row: slots, straight, trim } = look.shapedEnd!;
  const rise = (u: number) => { const p = f.at(u,top,0); return Math.max(0,roofAt(p.x,p.z)); };
  const peak = rise(0);
  if (s.party || (straight ? Math.max(peak,rise(-l/2),rise(l/2)) : peak) < 1 || l < 3) return;
  const crest = (u: number) => {
    if (straight) return top + rise(u);
    const t = 1 - 2*Math.abs(u)/l;
    if (look.shapedEnd?.ogee) {
      const q=clamp((t-.12)/.77,0,1);
      return top+Math.max(rise(u),peak*q*q*(3-2*q))+.16;
    }
    return top + Math.max(rise(u), peak*(t + .145*Math.sin(Math.PI*t) + .038*Math.sin(3*Math.PI*t))) + .16;
  };
  // cover() already fills the triangle all the way up to a straight verge.
  const count = straight ? 0 : detail === 2 ? 12 : 40;
  const pieces: [number,number,number,number][] = [];
  if (look.shapedEnd?.broken) {
    const h=(q:number)=>top+peak*q+.16, half=l/2, a=l*.25;
    pieces.push([-half,-a,h(.1),h(.76)],[-a,0,h(.54),h(1.05)],[0,a,h(1.05),h(.54)],[a,half,h(.76),h(.1)]);
    for (const x of [-a,a]) {
      kit.material=look.wall;
      const lo=h(.54), hi=h(.76)+.12, n=f.out.clone().cross(UP).multiplyScalar(x<0 ? -1 : 1);
      kit.quad(f.at(x,lo,-.2),f.at(x,lo,.07),f.at(x,hi,.07),f.at(x,hi,-.2),n);
      kit.quad(f.at(x,lo,-.2),f.at(x,lo,.07),f.at(x,hi,.07),f.at(x,hi,-.2),n.clone().negate());
    }
    for (const x of [-half,half]) {
      const lo=h(.1), out=f.at(x,0,0).sub(f.at(0,0,0)).normalize();
      kit.material=look.wall;
      kit.quad(f.at(x,top,-.16),f.at(x,top,.025),f.at(x,lo,.025),f.at(x,lo,-.16),out);
      kit.material=look.roof.tile;
      kit.quad(f.at(x,lo,-.2),f.at(x,lo,.07),f.at(x,lo+.12,.07),f.at(x,lo+.12,-.2),out);
    }
    if (detail<2) for (const x of [-half+.16,half-.16]) {
      const p=f.at(x,0,-.06), y=h(.1)+.1;
      kit.material='stoneAnca';
      turned(kit,p.x,p.z,[[.11,y],[.11,y+.22],[.06,y+.27],[.14,y+.37],[.16,y+.46],[.12,y+.56],[0,y+.61]],detail ? 6 : 10);
    }
  } else for (let i=0;i<count;i++) { const a=l*(i/count-.5), b=l*((i+1)/count-.5); pieces.push([a,b,crest(a),crest(b)]); }
  for (const [a,b,y0,y1] of pieces) {
    kit.material = look.wall;
    kit.quad(f.at(a,top,.025),f.at(b,top,.025),f.at(b,y1,.025),f.at(a,y0,.025),f.out);
    kit.quad(f.at(a,y0,-.16),f.at(b,y1,-.16),f.at(b,top,-.16),f.at(a,top,-.16),f.out.clone().negate());
    kit.material = look.roof.tile;
    kit.quad(f.at(a,y0,.07),f.at(b,y1,.07),f.at(b,y1+.12,.07),f.at(a,y0+.12,.07),f.out);
    kit.quad(f.at(a,y0+.12,-.2),f.at(b,y1+.12,-.2),f.at(b,y1,-.2),f.at(a,y0,-.2),f.out.clone().negate());
    kit.quad(f.at(a,y0+.12,.07),f.at(b,y1+.12,.07),f.at(b,y1+.12,-.2),f.at(a,y0+.12,-.2),UP);
  }
  if (detail === 2) return;
  if (trim && straight) {
    kit.material=trim;
    f.block(-l/2,l/2,top-.12,top+.035,0,.052);
    const pieces=Math.max(2,Math.ceil(l/.25));
    for (let i=0;i<pieces;i++) {
      const a=l*(i/pieces-.5), b=l*((i+1)/pieces-.5);
      const p=crest(a), q=crest(b);
      kit.quad(f.at(a,p-.16,.026),f.at(b,q-.16,.026),f.at(b,q,.026),f.at(a,p,.026),f.out);
    }
  }
  const frieze=look.shapedEnd!.frieze;
  if (frieze && straight) {
    kit.material=frieze;
    f.block(-l/2,l/2,top-.58,top-.18,.02,.128);
    kit.material=look.band;
    for (const dy of [-.61,-.16]) f.block(-l/2,l/2,top+dy-.04,top+dy+.04,0,.17);
    if (!detail) {
      const repeats=Math.round(l/.52);
      for (let k=0;k<repeats;k++) {
        const x=l*((k+.5)/repeats-.5);
        for (const sign of [-1,1]) {
          const a=f.at(x+sign*.22,top-.38,.153);
          for (const dy of [-.14,.14]) kit.beam(a,f.at(x,top-.38+dy,.153),.041,.034,f.out);
        }
      }
    }
    for(let i=0;i<8;i++) {
      const x=l*((i+.5)/8-.5), head=crest(x);
      kit.material='timber';
      kit.beam(f.at(x,head-.63,0),f.at(x,head-.16,.44),.10,.11,f.out);
      kit.material=trim ?? look.band;
      f.block(x-.05,x+.05,head-.17,head-.06,0,.49);
    }
  }
  const rails: { left: number; right: number; last: number }[] = [];
  for (let i=0; i<slots.length; i++) {
    if (slots[i] === '-') continue;
    const u = .90*l*((i+.5)/slots.length-.5), rail = slots[i] === 's' || slots[i] === 'l' || slots[i] === 'j';
    const short=slots[i]==='n';
    const half = Math.min(short ? .36 : .51,.32*l/slots.length);
    const head = Math.min(short ? 1.53 : 2.18,Math.min(crest(u-half-.1),crest(u+half+.1))-top-(trim ? .28 : .22));
    const sill = rail ? .06 : short ? Math.max(.29, head-.66) : .8;
    if (head < sill+.55) continue;
    kit.material = look.band;
    f.panel(u-half-.09,u+half+.09,top+sill-.04,top+head+.09,.045);
    pane(f,{u,half,y0:sill,y1:head,pane:'casement'},top,.056,look,detail,!!detail);
    if (rail) {
      const prev = rails.at(-1);
      if (slots[i] === 'l' && slots[i-1] === 'l' && prev?.last === i-1) {
        prev.last = i;
        prev.right = u+half+.24;
      } else rails.push({ left:u-half-.24, right:u+half+.24, last:i });
    }
  }
  for (const {left,right,last} of rails) balcony(f,left,right,top+.035,slots[last]==='j'?.15:.55,'iron',look.wall,look.band,detail,look.railFinish);
}

// A covered pavement leaves the upper outline and the roof in place. Shop doors,
// step tests and the visible shopfront all use the same inset ground polygon.
function galleryRing(ring: P[], look: Look): P[] {
  const columns = look.colonnade;
  if (!columns || ring.length < 4 || look.floors.length<2 && !look.carries || look.jetty) return ring;
  const inner = grown(ring, ring.map((_,i)=>-clamp(columns[i]?.depth ?? 0,0,3.5)));
  return inner.every(([x,z],i)=>{
    const j=(i+1)%ring.length, a=ring[i], b=ring[j], dx=b[0]-a[0], dz=b[1]-a[1];
    return (inner[j][0]-x)*dx+(inner[j][1]-z)*dz > Math.hypot(dx,dz)*(columns[i]?.count===0 ? .28 : 1.25);
  }) ? inner : ring;
}

function colonnade(kit: MeshKit, sides: Side[], inner: P[], outline: P[], look: Look, y: number, ceiling: number, detail: Detail) {
  const posts = look.colonnade!;
  for (const [i,s] of sides.entries()) {
    const row = posts[i];
    if (!row || row.depth<=0) continue;
    const j=(i+1)%outline.length, point=([x,z]:P)=>v3(x,ceiling,z);
    kit.material=row.soffit ?? 'concrete';
    kit.quad(point(inner[i]),point(inner[j]),point(outline[j]),point(outline[i]),DOWN);
    if (row.count===0) continue;
    const count=clamp(Math.round(row.count),1,48), r=clamp(row.radius ?? .24,.08,.42);
    // At a shared corner the next return owns the common post.
    const left=posts[(i+sides.length-1)%sides.length] ? r+.09 : s.l/(count+1);
    const right=posts[j] ? (s.l-left)/(count+.05) : s.l/(count+1);
    for(let k=0;k<count;k++) {
      const t=count===1 ? .5 : k/(count-1);
      const u=mix(-s.l/2+left,s.l/2-right,t);
      const p=s.f.at(u,0,-r-.06);
      const ground=y+Math.min(0,look.land?.(p.x,p.z) ?? 0)-.12;
      kit.material=row.finish;
      if (row.square) {
        const d=-2*r-.06;
        s.f.block(u-r,u+r,ground,ceiling,d,-.06);
        kit.quad(s.f.at(u-r,ground,d),s.f.at(u+r,ground,d),s.f.at(u+r,ceiling,d),s.f.at(u-r,ceiling,d),s.f.out.clone().negate());
      }
      else turned(kit,p.x,p.z,[[r,ground],[r,ceiling]],detail ? 6 : 12);
    }
    if (row.handrail && detail<2) {
      kit.material=row.handrail;
      const a=-s.l/2+left, b=s.l/2-right;
      for (const rise of [.36,.69,.97]) s.f.block(a,b,y+rise,y+rise+.045,.01,.065);
      for (let k=0;k<count;k++) {
        const u=mix(a,b,k/Math.max(1,count-1));
        s.f.block(u-.033,u+.033,y,y+1,-.06,.06);
      }
    }
  }
}

// Raised stucco with a dark rim, including its back and the exposed edge.
function parapetOrnament({f,l}:Side, y:number, look:Look, spec:NonNullable<Look['scrolls']>[number], detail:Detail) {
  const {kit}=f, n=detail ? 12 : 28, r=Math.min(.53,l/(2.7*(spec.count+3)));
  const fill=spec.field ?? look.wall, rear=f.out.clone().negate();
  const rosette=(x:number,base:number,rad:number)=>{
    const point=(a:number,s:number,d:number)=>f.at(x+rad*s*Math.cos(a),base+rad*s*Math.sin(a),d);
    for(let i=0;i<n;i++) {
      const a=i*2*Math.PI/n, b=(i+1)*2*Math.PI/n;
      kit.material=fill;
      kit.tri(f.at(x,base,.12),point(a,.79,.12),point(b,.79,.12),f.out);
      kit.tri(f.at(x,base,-.19),point(a,1,-.19),point(b,1,-.19),rear);
      kit.material=spec.trim;
      kit.quad(point(a,.79,.12),point(a,1,.15),point(b,1,.15),point(b,.79,.12),f.out);
      kit.quad(point(a,1,.15),point(b,1,.15),point(b,1,-.19),point(a,1,-.19),point((a+b)/2,1,0).sub(f.at(x,base,0)));
    }
  };
  kit.material=spec.trim;
  f.block(-l/2,l/2,y-.05,y+.08,-.29,.115);
  for(let i=0;i<spec.count;i++) rosette((i-(spec.count-1)/2)*r*2.23,y+r*.66,r);
  for(const sign of [-1,1]) {
    const x=sign*(l/2-r*.78), m=detail?4:9;
    for(let i=0;i<m;i++) {
      const u=i/m,v=(i+1)/m, a=x-sign*r*3*(1-u),b=x-sign*r*3*(1-v);
      const h=y+.08+r*1.35*u*u,k=y+.08+r*1.35*v*v;
      kit.material=fill;
      for(const d of [.045,-.21]) kit.quad(f.at(a,y,d),f.at(b,y,d),f.at(b,k,d),f.at(a,h,d),d>0?f.out:rear);
      kit.material=spec.trim;
      kit.quad(f.at(a,h-.09,.115),f.at(b,k-.09,.115),f.at(b,k,.115),f.at(a,h,.115),f.out);
      kit.quad(f.at(a,h,.115),f.at(b,k,.115),f.at(b,k,-.21),f.at(a,h,-.21),UP);
    }
    rosette(x,y+r*.83,r*.82);
  }
}

/** Whether a parapet stands on this wall. */
const screened = ({party,first,open}: Side, look: Look) => (!look.screenOnly || first) && (look.roofWell || (!party && (first || open)));
/** `behind`: how low the roof comes down inside some of these walls. */
function raisedParapet(sides: Side[], top: number, look: Look, detail: Detail, behind?: Map<number, number>) {
  const height = look.parapetHeight;
  if (!height) return;
  for (const [i,side] of sides.entries()) {
    if (!screened(side,look)) continue;
    const {f,l}=side, kit=f.kit, shoulder=top+height, low=Math.min(top-.08,(behind?.get(i) ?? top)-.12);
    // Facade.block is open at the back. A freestanding parapet also faces the roof.
    const back=(a:number,b:number,y0:number,y1:number,d:number)=>{
      kit.quad(f.at(a,y0,d),f.at(b,y0,d),f.at(b,y1,d),f.at(a,y1,d),f.out.clone().negate());
    };
    kit.material=look.wall;
    f.block(-l/2,l/2,top-.08,shoulder,-.24,.04);
    back(-l/2,l/2,low,shoulder,-.24);
    // where the roof comes down lower, the wall under it may end before the back does
    if (low<top-.13) f.panel(-l/2,l/2,low,top-.08,-.23);
    if (look.parapetPanels && side.first && detail<2) {
      const {count,finish}=look.parapetPanels, step=l/count, half=step/2-.3, y0=top+.1, y1=shoulder-.1;
      for (let k=0;k<count;k++) {
        const u=(k+.5)*step-l/2;
        kit.material='dark'; f.panel(u-half,u+half,y0,y1,.045);
        kit.material=finish;
        const cols=detail ? 0 : Math.max(2,Math.round(half*2/.16)), rows=detail ? 0 : Math.max(2,Math.round((y1-y0)/.16));
        if (detail) f.panel(u-half,u+half,y0,y1,.05);
        for (let i=0;i<=cols && cols;i++) { const x=u-half+2*half*i/cols; f.block(x-.028,x+.028,y0,y1,.045,.075); }
        for (let i=0;i<=rows && rows;i++) { const v=y0+(y1-y0)*i/rows; f.block(u-half,u+half,v-.028,v+.028,.045,.07); }
      }
    }
    kit.material=look.band;
    f.block(-l/2,l/2,shoulder,shoulder+.08,-.28,.09);
    back(-l/2,l/2,shoulder,shoulder+.08,-.28);
    const scroll=look.scrolls?.[i];
    if (scroll) parapetOrnament(sides[i],shoulder,look,scroll,detail);
    const g=look.pediment;
    if (g?.edge!==i) continue;
    const a=(g.span[0]-.5)*l,b=(g.span[1]-.5)*l,mid=(a+b)/2;
    const peak=top+Math.max(height+1.6,look.roof.rise ?? 0), spring=shoulder+(peak-shoulder)*.45;
    kit.material=look.wall;
    f.block(a,b,top, spring,-.36,.135);
    back(a,b,top,spring,-.36);
    const tip=f.at(mid,peak,.135);
    kit.tri(f.at(a,spring,.135),tip,f.at(b,spring,.135),f.out);
    kit.tri(f.at(a,spring,-.36),f.at(mid,peak,-.36),f.at(b,spring,-.36),f.out.clone().negate());
    kit.material=look.band;
    for (const u of [a,b]) {
      kit.beam(f.at(u,spring,-.1),f.at(mid,peak,-.1),.14,.6,f.out);
      f.block(u-.13,u+.13,top,spring+.28,-.4,.22);
    }
    const n=clamp(Math.round(g.windows),1,16), unit=(b-a)/n;
    for(let k=0;k<n;k++) {
      const u=a+unit*(k+.5),w=unit*.28;
      kit.material=look.band;
      f.block(u-w-.1,u+w+.1,shoulder+.02,spring+.1,.135,.18);
      pane(f,{u,half:w,pane:'casement',y0:shoulder+.13,y1:spring, rise:.08},0,.19,look,detail,!!detail);
    }
    if (!g.eye) continue;
    const cy=mix(spring,peak,.47),r=Math.min((peak-spring)*.22,(b-a)*.06);
    for (const [radius,depth,mat] of [[r+.12,.16,look.band],[r,.18,'dark']] as const) {
      kit.material=mat;
      kit.fan(Array.from({length:20},(_,k)=>f.at(mid+radius*Math.cos(k*Math.PI/10),cy+radius*Math.sin(k*Math.PI/10),depth)),f.out);
    }
  }
}

/** Connect both street apertures with one soffit, two inner walls and the
 * back of the corner pier. The two unit vectors follow the actual footprint. */
function coveredCorner(kit: MeshKit, sides: Side[], look: Look, y: number) {
  const part=look.passage;
  if (!part) return;
  const front=sides[0], side=sides[part.edge];
  if (!side || side.party || !fit(look,front,0).some(o=>o.through) || !fit(look,side,0).some(o=>o.through)) return;
  const {left,pier,width,depth,steps}=part, sign=left ? 1 : -1;
  const origin=front.f.at(-sign*front.l/2,0,0);
  const a=front.f.at(sign*(1-front.l/2),0,0).sub(origin);
  const b=side.f.at(sign*(side.l/2-1),0,0).sub(origin);
  const at=(u:number,v:number,z:number)=>origin.clone().addScaledVector(a,u).addScaledVector(b,v).setY(z);
  const ceiling=y+Math.min(part.head,look.floors[0]-.16-look.wide);
  const base=y-.42, top=y+.02;
  const slab=(u:number,w:number,v:number,d:number,z:number,normal=UP)=>
    kit.quad(at(u,v,z),at(w,v,z),at(w,d,z),at(u,d,z),normal);
  const face=(u:number,v:number,w:number,d:number,z:number,t:number,n:typeof UP)=>
    kit.quad(at(u,v,z),at(w,d,z),at(w,d,t),at(u,v,t),n);
  kit.material='stoneOld';
  slab(0,width,0,depth,ceiling,DOWN);
  slab(0,width,0,depth,top);
  const right=side.f.out, out=front.f.out;
  face(pier,0,pier,pier,base,ceiling,right.clone().negate());
  face(0,pier,pier,pier,base,ceiling,out.clone().negate());
  face(0,depth,width,depth,base,ceiling,out);
  face(width,0,width,depth,base,ceiling,right);
  kit.material=look.band;
  const n=clamp(Math.round(steps),0,5), first=.14, last=depth-.35;
  const run=Math.min(.31,(width-pier)*.6/Math.max(1,n));
  for (let k=0;k<n;k++) {
    const start=width-(n-k)*run, level=top+.15*k;
    slab(start,start+run,first,last,level+.15);
    face(start,first,start,last,level,level+.15,right);
    face(start,first,start+run,first,top,level+.15,out);
    face(start,last,start+run,last,top,level+.15,out.clone().negate());
  }
  kit.material='glass';
  face(width-.025,first,width-.025,last,top+.15*n,ceiling-.08,right);
  kit.material='iron';
  for(const z of [first,last-.05]) face(width-.04,z,width-.04,z+.05,top+.15*n,ceiling-.08,right);
}

/** Hipped roof with photographed gabled dormers on several streets.
 * Every cheek starts inside the actual tile plane, including a skew return. */
function dormersOnSlopes(kit:MeshKit,sides:Side[],look:Look,top:number,roofAt:(x:number,z:number)=>number,detail:Detail) {
  const edgeHeight=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,-d);
    return top+Math.max(0,roofAt(p.x,p.z));
  };
  if (look.roofStack) {
    const {edge,at,inset,vented}=look.roofStack, s=sides[edge];
    if (s && vented) {
      const {f}=s, u=(at-.5)*s.l, w=vented.width/2, d=vented.depth/2, cap=vented.cap;
      // The stack is visible from behind, including above both roof planes.
      const box=(a:number,b:number,lo:number,hi:number,depth:number)=>{
        f.block(a,b,lo,hi,-inset-depth,-inset+depth);
        kit.quad(f.at(a,lo,-inset-depth),f.at(b,lo,-inset-depth),
          f.at(b,hi,-inset-depth),f.at(a,hi,-inset-depth),f.out.clone().negate());
      };
      kit.material='limeOld';
      box(u-w,u+w,top-.08,cap-.32,d);
      kit.material='dark';
      box(u-w+.025,u+w-.025,cap-.32,cap-.09,d-.025);
      kit.material='limeOld';
      for (let k=0;k<=4;k++) {
        const x=mix(u-w+.03,u+w-.03,k/4);
        box(x-.03,x+.03,cap-.32,cap-.09,d);
      }
      kit.material='stoneOld';
      box(u-w-.06,u+w+.06,cap-.09,cap,d+.055);
    } else if (s && at>0 && at<1 && inset>.4) {
      const u=(at-.5)*s.l,t=edgeHeight(s.f,u,inset)+1.08;
      kit.material=look.band;
      free(s.f).block(u-.22,u+.22,top-.11,t,-inset-.27,-inset+.27);
      free(s.f).block(u-.27,u+.27,t-.18,t-.06,-inset-.31,-inset+.31);
      kit.material='slate';
      free(s.f).block(u-.25,u+.25,t,t+.105,-inset-.29,-inset+.29);
    }
  }
  for(const [key,locations] of Object.entries(look.roofLights ?? {})) {
    const s=sides[+key];
    if(!s || s.party) continue;
    const {f,l}=s;
    for(const a of locations) {
      if (a<=0 || a>=1) continue;
      const u=(a-.5)*l, hw=Math.min(.71,l/2-Math.abs(u)-.12);
      if(hw<.43) continue;
      const front=.49, back=2.2;
      const base=Math.max(edgeHeight(f,u-hw,front),edgeHeight(f,u+hw,front))+.02;
      const head=base+1.24, peak=head+.54*hw;
      kit.material=look.roofLightFinish ?? 'tileOld';
      f.block(u-hw,u+hw,top-.08,head,-back,-front);
      kit.material=look.roofLightFinish ?? 'ironWhite';
      f.panel(u-hw,u+hw,base,head,.02-front);
      kit.tri(f.at(u-hw,head,-front),f.at(u+hw,head,-front),f.at(u,peak,-front),f.out);
      kit.tri(f.at(u-hw,head,-back),f.at(u+hw,head,-back),f.at(u,peak,-back),f.out.clone().negate());
      for (const sign of [-1,1]) {
        const x=u+sign*(hw+.12), tip=f.at(u,peak,.17-front), lip=f.at(x,head-.04,.17-front);
        kit.material=look.roof.tile;
        const quad=[lip,tip,f.at(u,peak,-back),f.at(x,head-.04,-back)] as const;
        kit.quad(...quad,UP);
        kit.material='white';
        kit.quad(...quad,DOWN);
        kit.material=look.roofLightFinish ?? 'white';
        kit.beam(tip,lip,.094,.084,f.out);
      }
      kit.material='glass';
      f.panel(u-hw+.145,u+hw-.145,base+.09,head-.08,.035-front);
      kit.material='ironWhite';
      f.block(u-.043,u+.043,base+.082,head-.075,.037-front,.104-front);
      if (!detail) f.block(u-hw+.04,u+hw-.04,base,base+.09,0-front,.14-front);
    }
  }
}

/** Stone cornice with one inset per observed bay. No openings in the wall. */
function panelCourse(s:Side,look:Look,top:number,detail:Detail) {
  const pattern=look.friezePanels;
  if (!pattern || detail>1) return;
  const {f,l}=s, {kit}=f, step=(l-.32)/pattern.length, low=top-1.11;
  kit.material=look.band;
  f.block(-l/2,l/2,low,top,0,.053);
  for(const t of [low,low+.125,top-.14]) f.block(-l/2,l/2,t,t+.073,.053,.147);
  for(const [i,c] of [...pattern].entries()) {
    const x=(i+.5-pattern.length/2)*step, w=step*.36;
    kit.material='roofGreen';
    if(c==='a') {
      const a=f.at(x-w,low+.265,.062);
      for(let j=0;j<12;j++) {
        const p=(n:number)=>f.at(x-w*Math.cos(n*Math.PI/12),low+.265+.52*Math.sin(n*Math.PI/12),.062);
        if(j) kit.tri(a,p(j),p(j+1),f.out);
        kit.material=look.band;
        kit.beam(p(j),p(j+1),.065,.085,f.out);
        kit.material='roofGreen';
      }
    } else if(c==='r') f.panel(x-w,x+w,low+.245,top-.208,.062);
    if(!detail) {
      kit.material=look.band;
      if (i) {
        const u=x-step/2;
        f.block(u-.1,u+.1,low+.17,top-.1,.045,.112);
        for(let k=0;k<4;k++) f.block(u-.136,u+.136,low+.22+k*.163,low+.29+k*.163,.109,.173);
      }
    }
  }
}

// A high pitch can project over a lower tiled strip. Keep the two returns
// on the party lines and continue the fitted plane all the way to its drip.
function measuredOverhang(kit:MeshKit, wing:RoofPart, side:Side, detail:Detail) {
  if (!wing.overhang || !wing.planes) return;
  const [a,b]=wing.ring, [c,d]=wing.overhang;
  const at=(p:P)=>v3(p[0],roofHeight(wing.planes!,a,p),p[1]);
  const [start,end,left,right]=[a,b,c,d].map(at);
  kit.material='tile';
  kit.quad(start,left,right,end,UP);
  if (detail===2) return;
  const [s,e,l,r]=[start,end,left,right].map(p=>p.clone().addScaledVector(DOWN,.085));
  kit.quad(left,l,r,right,side.f.out);
  const along=end.clone().sub(start).setY(0).normalize();
  kit.quad(end,right,r,e,along);
  kit.quad(start,left,l,s,along.negate());
  kit.quad(s,l,r,e,DOWN);
}

function raise(kit: MeshKit, h: House, ring: P[], y: number, foot: number, look: Look, detail: Detail, joined = h.joined, wing?: RoofPart) {
  const groundRing = wing || y!==h.floor ? ring : galleryRing(ring,look);
  const low = wing ? volumeSides(kit,h,wing) : sidesOf(kit,groundRing,h.turn,joined,h.open);
  const up = look.jetty && ring.length===4 ? grown(ring,[look.jetty,0,0,0]) : ring;
  /** The eaves written for this roof, by the wall they stand on. */
  const lipsOnWalls = () => {
    const planes = look.openEaves && (wing ? wing.planes : look.roof.compound?.slopes ?? look.roof.planes), own = wing ?? look.roof.compound, outer = wing ? ring : up as P[];
    return planes ? new Map(eaveLips({ring:outer,planes,groups:own?.groups,caps:own?.caps},lipWalls(outer,high,look)).flatMap((v,i)=>v.length ? [[high[i],v] as const] : [])) : undefined;
  };
  const high = up === groundRing ? low : sidesOf(kit,up,h.turn,joined,h.open);
  let top = y; const levels = look.floors.map((f) => { const at = top; top += f; return at; }), n = levels.length, first = levels[1] ?? top, lowWall = look.low ?? look.wall, base = look.base, storeys = detail === 0 && n > 5 && !(h.guessed! < 6 && h.built! < 1930); // (an old house that took today's storeys in 1934 or 1960 keeps its small panes)
  // Keep the 0.9 m margin of settle() above the uphill side of a courtyard.
  // This changes only the eaves, not the number of storeys or the door level.
  if (h.courts?.high != null && !(wing && h.seed===1833170678)) top = Math.max(top, h.courts.high + 0.9);
  // The surveyed roof can come down lower than the eaves of the street: the walls end under it, with their rows of windows.
  const slopes = wing ? wing.planes : h.courts || look.mansard ? undefined : look.roof.compound?.slopes ?? look.roof.planes;
  const heads = slopes && wallHeads(up, slopes, wing ? wing.groups : look.roof.compound?.groups, y, top, n,
    (i) => look.parapet === 'front' ? high[i].first : look.parapetHeight && !wing && screened(high[i], look));
  if (heads) {
    const drop: Record<number, number> = {};
    for (const i of heads.low.keys()) {
      low[i].under = high[i].under = true;
      const edge = high[i].edge ?? i, less = heads.drop.get(i);
      if (less && edge >= 0 && (wing || y === h.floor)) drop[edge] = less;
    }
    look = { ...look, ...(wing ? { wingDrop: { ...drop, ...look.wingDrop } } : { eavesDrop: { ...drop, ...look.eavesDrop } }), underRoof(s, i, row) {
      if (!s.under) return row;
      const level = pressed(s, levels[i]), less = drop[s.edge!], k = less && less === dropOf(s.edge) ? (top - less - y) / (top - y) : 1;
      if (k < 0.97) row = row.map((o) => !i && isDoor(o) ? { ...o, y1: Math.min(o.y1, look.floors[0] * k - 0.3 - (o.rise ?? 0)) } : { ...o, y0: o.y0 * k, y1: o.y1 * k, ...(o.rise && { rise: o.rise * k }) });
      // A window close under the eaves is a little shorter where the slope dips. One the roof really cuts was never there.
      return row.flatMap((o) => {
        if (!i && isDoor(o)) return [o];
        const room = Math.min(...[-1, 1].map((side) => { const p = s.f.at(o.u + side * o.half, 0, 0); return heads.over(p.x, p.z); })) - level - 0.03;
        const over = o.y1 + (o.rise ?? 0) - room;
        return over <= 0 ? [o] : over < 0.25 * (o.y1 - o.y0) ? [{ ...o, y1: o.y1 - over }] : [];
      });
    } };
  }
  const beneath = (s: Side) => { kit.trim = s.under ? heads!.trim : null; };
  /** The height of a floor on this wall, where its storeys are pressed together under lower eaves. */
  const pressed = (s: Side, v: number) => { const less = dropOf(s.edge); return less && v > y ? y + (v - y) * (top - less - y) / (top - y) : v; };
  // in a front of timber and plaster the windows have frames of wood
  const wood = up !== ring && look.posts === 'timber' ? { ...look, band: 'timber', wide: 0.09 } : look, of = (s: Side, i: number) => i > 0 && s.face === 'front' ? wood : look;
  /** What is in a wall under the ground floor, from `from` up: the storeys below the street, or the cellar windows of a back wall. */
  const under = (s: Side, from: number) => {
    const rows: [number, Hole[]][] = [], storey = look.lower && !look.second?.(s) && !s.party;
    const limit = look.lowerStoreys ?? Infinity;
    // (a walled yard level with this storey: its door, yardDoor.ts)
    const yardLevel = (s: Side, k: number) => { const p = s.f.at(0, 0, 0.5), v = (look.land?.(p.x, p.z) ?? 0) + 2.7 * k; return s.l > 1.6 && Math.abs(v) < 0.5 ? Math.max(0, v) : null; };
    if (storey || s.face === 'back') for (let k = 1; k <= limit && from + (look.yard && s.face === 'back' && yardLevel(s, k) != null ? 0.5 : 1.4) < y - k * 2.7; k++) rows.push([-k, storey ? lowerStorey(look, s, k) : look.second?.(s) && look.cellar ? look.cellar(s, k, s.l)
      : look.yard && yardLevel(s, k) != null ? [yardLeaf(0, yardLevel(s, k)!)]
      : s.l > 3 ? [{ u: s.l * (dice(h.seed, 70 + k) - 0.5) * 0.5, half: 0.45, y0: 0.9, y1: 1.9, pane: 'half' }] : []]);
    const touches = look.adjoiningBelow?.filter(r=>r.edge===s.edge);
    if (touches?.length) for (const pair of rows) {
      pair[1] = clearRow(pair[1],touches,y + pair[0]*2.7,s.l,look.wide);
    }
    return rows;
  };
  // The eaves behind can be lower than those of the street. The wall and its rows end under them.
  const dropOf = (edge?: number) => edge == null ? 0 : look.deckDrop ? look.deckDrop[edge] ?? 0 : wing ? look.wingDrop?.[edge] ?? 0 : y !== h.floor ? 0 : look.eavesDrop?.[edge] ?? 0;
  const fullWall = (s: Side, a: number, b: number, from: number, to: number, m: string) => {
    const drop = dropOf(s.edge);
    // Under a slope that comes down lower the measured storeys stay at their heights, if the windows of the last one still have their room under it.
    const still = !!drop && !!look.measuredStoreys && n > 1 && Math.max(0, ...look.holes(s, n - 1, s.l).map(o => o.y1 + (o.rise ?? 0))) + .15 < top - drop - levels[n - 1];
    const fitted = (v: number) => still ? Math.min(v, top - drop) : drop && v > y ? y + (v - y) * (top - drop - y) / (top - y) : v;
    from = fitted(from); to = fitted(to);
    const observed = !wing && y===h.floor && h.streetWalls?.find(v=>v.volume===0)?.walls.find(w=>w.edges.includes(s.edge!));
    if (observed) {
      if (!a) streetWall(s.f,observed,-s.l/2,s.l,foot-1,y,top,detail,look.streetGround);
      return;
    }
    const sideFinish = y === h.floor && (s.open || look.paintSides) && s.edge != null ? look.sideBase?.[s.edge] : undefined;
    if (sideFinish?.wall) m = a === 0 ? sideFinish.low ?? sideFinish.wall : sideFinish.wall;
    const section = s.first ? look.wallSection : s.edge != null && (a > 0 || y!==h.floor) ? look.sideBase?.[s.edge]?.wallSection : undefined;
    if (section) s = { ...s, f: colouredWall(s.f,s.l,m,section) };
    const wallLook = (i:number) => {
      const current = of(s,i);
      if((s.first ? look.tileRows : sideFinish?.tileRows)?.includes(i+1)) return {...current,tiledCourse:true};
      // A return with its own pane specification carries its own frame colour.
      const frame = sideFinish?.pane && sideFinish.frame;
      return !s.first && (section || frame)
        ? { ...current, wallSection:section, frame:frame ?? current.frame } : current;
    };
    if (look.opposite && look.second?.(s)) {
      if (a !== 0) return; // the street façade is drawn in one pass, including its base
      const { offset, look: other } = elevation(look, s);
      let level = y + offset;
      kit.material = other.wall;
      if (detail > 0) s.f.panel(-s.l / 2, s.l / 2, foot - 1, top, 0);
      else if (level > foot - 1) s.f.panel(-s.l / 2, s.l / 2, foot - 1, level, 0);
      const divided = detail < 2 && sideFinish?.tallWing ? dividedReturn(other,s) : undefined;
      if (detail < 2) for (const [i, height] of other.floors.entries()) {
        const part = divided?.[i];
        const windows = part?.lower ?? fit(other,s,i);
        const paint = i ? other.wall : other.low ?? other.wall;
        const style = { ...other, candles:look.candles, tiledCourse:other.tileRows?.includes(i+1) };
        if (part) {
          const {at,left,higher,height:tall} = part;
          const base = y + offset + i*tall;
          row(s.f,s.l,level,level,level+height,windows,paint,style,detail,false,left?at:-s.l/2,left?s.l/2:at);
          if (base<top-.001) row(s.f,s.l,base,base,base+tall,higher,paint,style,detail,false,left?-s.l/2:at,left?at:s.l/2);
        } else row(s.f,s.l,level,level,level+height,windows,paint,style,detail,false);
        if (other.paired || other.vents) for (const [j,o] of windows.entries()) {
          if (other.paired?.includes(j+1)) {
            const w=Math.min(.16,o.half/4);
            kit.material=other.band;
            s.f.block(o.u-w,o.u+w,level+o.y0,level+o.y1+(o.rise ?? 0),-other.deep,.045);
          }
          if (i || detail || o.y0 < .65) continue;
          const count=other.vents?.[j] ?? 0;
          if (!Number.isInteger(count) || count<=0) continue;
          const half=Math.min(.46,.78*o.half/count);
          for (let k=0;k<count;k++) {
            const x=o.u+o.half*((2*k+1)/count-1);
            kit.material='dark';
            s.f.block(x-half,x+half,level+.12,level+.55,0,.03);
            kit.material='iron';
            for (const v of [.2,.31,.42]) s.f.block(x-half,x+half,level+v,level+v+.04,.03,.067);
          }
        }
        if ((look.pediment || other.onSteps || other.friezePanels) && look.belts && detail===0 && i < other.floors.length-1) {
          kit.material=look.belts;
          s.f.block(-s.l/2,s.l/2,level+height-.09,level+height+.05,0,.06);
        }
        level += height;
      }
      return;
    }
    const rows: [number, Hole[]][] = []; let any = false;
    if (!s.party && detail < 2) for (let i = a; i < b; i++) { const list = fit(look, s, i); any ||= list.length > 0; rows.push([i, list]); }
    // Montarroio yard sections also share the walls below street level.
    const sealed = wing && s.party && [216459851,1408290839,1995955043,1721250130,
      22883141,1055877932,1295961945,280701729,94745100,1687849796,846617140,1949839349,1390197640,515938749].includes(h.seed);
    // below the street on the hillside: cellars with a window or a door of their own
    if (a === 0 && detail < 2 && !sealed) rows.push(...under(s, from));
    const bare = a === 0 && look.below && y - from > 1.3 ? look.below : undefined; // (`from` lies 1 m under the lowest land)
    if (!any && rows.every(([, r]) => !r.length) || (detail > 0 && !rows.some(([,r])=>r.some(o=>o.through)))) {
      if (bare) { kit.material = bare; s.f.panel(-s.l / 2, s.l / 2, from, y, 0); }
      const rim = detail===2 && look.formEarly && b===n ? tileEdge : 0;
      kit.material = m;
      // Beside a lower wall the blank gable comes down with the roof.
      const roof = look.roof.compound, turns = high.length, next = s.edge != null && (dropOf((s.edge + 1) % turns) || dropOf((s.edge + turns - 1) % turns));
      if (roof && next && to === top && up.length === turns) {
        const line = wallProfile(roof.slopes, up[0], up[s.edge!], up[(s.edge! + 1) % turns], roof.groups).map(([t,v]) => [(t - .5) * s.l, v] as const), low = bare ? y : from;
        for (let k = 1; k < line.length; k++) {
          const [p, u] = line[k - 1], [q, v] = line[k], cut = (top - u) / (v - u), at = p + (q - p) * cut;
          const steps = u < top !== v < top ? [[p, Math.min(u, top)], [at, top], [q, Math.min(v, top)]] : [[p, Math.min(u, top)], [q, Math.min(v, top)]];
          for (let j = 1; j < steps.length; j++) kit.quad(s.f.at(steps[j - 1][0], low, 0), s.f.at(steps[j][0], low, 0), s.f.at(steps[j][0], steps[j][1], 0), s.f.at(steps[j - 1][0], steps[j - 1][1], 0), s.f.out);
        }
      } else s.f.panel(-s.l / 2, s.l / 2, bare ? y : from, to+rim, 0);
    }
    else {
      let bottom = from;
      // A door that goes down to a falling pavement is cut into the blank wall below the floor too.
      const sunk = Math.min(0, ...rows.filter(([i]) => i === 0).flatMap(([, r]) => r.map((o) => o.y0)));
      const sheet: WallSheet | undefined = detail ? undefined : [];
      for (const [i, r] of rows.sort((p, q) => p[0] - q[0])) { const at = i < 0 ? y + i * 2.7 : fitted(levels[i]), end = i < 0 ? at + 2.7 + (i === -1 && !r.length ? Math.max(sunk, -2.6) : 0) : fitted(i + 1 < n ? levels[i + 1] : top), low = i > 0 ? at : Math.max(bottom, at + Math.min(0, ...r.map((o) => o.y0))); if (low > bottom + 1e-3) { kit.material = i > 0 ? m : bare ?? m; s.f.panel(-s.l / 2, s.l / 2, bottom, low, 0); } if (detail && !look.passage && end > low && !r.some(o => o.through)) { kit.material = i < 0 ? bare ?? m : m; s.f.panel(-s.l / 2, s.l / 2, low, end, 0); } row(s.f, s.l, at, low, end, r, i < 0 ? bare ?? m : m, wallLook(i), detail, storeys || (!street(s) && !look.second?.(s)), undefined, undefined, sheet); bottom = end; }
      if (sheet) { const before = kit.material; for (const w of joinedWalls(sheet)) { kit.material = w.m; s.f.panel(w.u0, w.u1, w.v0, w.v1, 0); } kit.material = before; }
      if (to > bottom + 1e-3) { kit.material = m; s.f.panel(-s.l / 2, s.l / 2, bottom, to, 0); }
      return;
    }
    for (const [i, r] of rows) if (r.length) row(s.f, s.l, i < 0 ? y + i * 2.7 : fitted(levels[i]), 0, 0, r, m, wallLook(i), detail, false);
  };
  const wall = (s: Side, ...rest: [number, number, number, number, string]) => { beneath(s); fullWall(s, ...rest); kit.trim = null; };
  if (look.doubleBase && n > 2 && high === low && !look.opposite) {
    for (const s of low) {
      wall(s, 0, 2, foot - 1, levels[2], lowWall);
      wall(s, 2, n, levels[2], top, look.wall);
    }
  } else if (look.topWall && n > 1) {
    for (const s of low) wall(s, 0, 1, foot - 1, first, lowWall);
    if (n > 2) for (const s of high) wall(s, 1, n - 1, first, levels[n - 1], look.wall);
    for (const s of high) {
      if (s.first && look.topProjection) {
        const d = clamp(look.topProjection,-0.3,0.5), w = s.l/2, near = Math.min(d,0), bottom = levels[n-1], p = s.f.at(0,0,d);
        kit.material = look.topWall;
        s.f.block(-w,w,bottom,bottom+0.07,near,Math.max(d,0));
        for (const sign of [-1,1]) {
          const x = sign*w, at = s.f.at;
          kit.quad(at(x,bottom,0),at(x,bottom,d),at(x,top,d),at(x,top,0),at(d<0 ? -sign : sign,0,0).sub(at(0,0,0)));
        }
        wall({ ...s, f: facade(kit,p.x,p.z,s.f.out.x,s.f.out.z) }, n-1,n,bottom,top,look.topWall);
        s.f.block(-w,w,top-0.09,top,near,Math.max(d,0)+0.03);
        continue;
      }
      wall(s, n - 1, n, levels[n - 1], top, s.first ? look.topWall : look.wall);
    }
  } else if (high === low && lowWall === look.wall) for (const s of low) {
    const paint = y === h.floor && (s.open || s.first) && s.edge != null ? look.sideBase?.[s.edge]?.low : undefined;
    if (!paint) wall(s, 0, n, foot - 1, top, look.wall);
    else {
      wall(s, 0, 1, foot - 1, first, paint);
      if (n > 1) wall(s, 1, n, first, top, look.wall);
    }
  }
  else { for (const s of low) wall(s, 0, 1, foot - 1, first, lowWall); if (n > 1) for (const s of high) wall(s, 1, n, first, top, look.wall); }
  if (detail<2 && look.passage && y===h.floor) coveredCorner(kit,low,look,y);
  if (groundRing!==ring) colonnade(kit,high,groundRing,ring,look,y,first,detail);
  else if (high !== low && detail < 2) {
    // (the sides of a plot may lean: the floor ends where the walls over it stand)
    const f = low[0].f, over = high[0], j = look.jetty!, half = low[0].l / 2, [left, right] = [-1, 1].map((k) => over.f.at(k * over.l / 2, first, 0)); kit.material = 'timber'; kit.quad(f.at(-half, first, 0), f.at(half, first, 0), right, left, DOWN);
    const o = f.at(0, first, 0), e = f.at(1, first, 0), along = (p: typeof o) => (p.x - o.x) * (e.x - o.x) + (p.z - o.z) * (e.z - o.z), from = Math.max(-half, along(left)) + 0.12, to = Math.min(half, along(right)) - 0.12;
    if (detail === 0) for (let k = 0, m = Math.max(3, Math.round(half * 2 / 0.75)); k <= m; k++) { const u = mix(from, to, k / m); f.block(u - 0.08, u + 0.08, first - 0.2, first - 0.01, 0, j - 0.04); }
  }
  if (detail === 0) {
    const front = high[0], base0 = low[0];
    for (const {levels:rows,span,height,finish,depth=.065,louvres,edge=0,fins} of look.facingPanels ?? []) {
      if (span[0]<0 || span[1]>1 || span[0]>=span[1] || height[0]<0 || height[1]>1 || height[0]>=height[1]) continue;
      for (const row of rows) {
        if (!Number.isInteger(row) || row<1 || row>levels.length) continue;
        const side=(row===1 ? low : high)[edge];
        if (!side) continue;
        const {f,l}=side;
        const a=(span[0]-.5)*l,b=(span[1]-.5)*l;
        const sill=pressed(side,levels[row-1]),head=levels[row]!=null ? pressed(side,levels[row]) : top-dropOf(side.edge)+(look.screenOnly ? look.parapetHeight ?? 0 : 0);
        const y0=mix(sill,head,height[0]),y1=mix(sill,head,height[1]);
        if (fins) {
          const count=clamp(Math.round(fins),1,64);
          kit.material=finish;
          for(let k=0;k<count;k++) {
            const axis=mix(a,b,(k+.5)/count), w=Math.min((b-a)/count*.1,.11);
            f.block(axis-w,axis+w,y0,y1,0,depth);
          }
          continue;
        }
        kit.material=louvres ? 'limeDark' : finish;
        free(f).block(a,b,y0,y1,Math.max(0,depth-.08),depth);
        if (!louvres) continue;
        const count=clamp(Math.round(louvres),1,24);
        kit.material=finish;
        for (let k=0;k<count;k++) f.block(a,b,mix(y0,y1,k/count),mix(y0,y1,(k+.52)/count),depth,depth+.065);
      }
    }
    // Graded street walls already cut their own plinth and join the pavement.
    // Procedural steps at the nominal floor can seal the downhill doorway.
    const graded=(s:Side)=>!wing && y===h.floor && h.streetWalls?.some(v=>v.volume===0 &&
      v.walls.some(w=>w.edges.includes(s.edge!) && w.rows?.some(r=>r.atGrade)));
    // A base goes round the house at one level. Where a front is known from a source, what the
    // source does not show of its back and party walls stays bare.
    const round = look.baseRound || (!!look.generatedWindows && (!!wing || y === h.floor));
    if (base) for (const s of low) {
      if (graded(s)) continue;
      const known = s.edge != null && look.sideBase?.[s.edge];
      if (!round && (s.party || (s.face === 'back' && !s.open))) continue;
      // In the paint of the wall itself a base is only a scratch of light along it.
      if (!round && base[0] === lowWall && !(known && (known.plinth || known.plinthHeight != null))) continue;
      if (round && !known) {
        // (a seam between two parts of one house has no edge of its own)
        if (wing && s.party && !(s.edge! >= 0)) continue;
        kit.material = base[0];
        // Paint begins over the bare stones; stone of the same kind goes on down into the ground.
        const from = look.below && look.below !== base[0] && y - (foot - 1) > 1.3 ? y : foot - 1;
        if (s.party) { sheltered(s, from, y + base[1], 0.03); continue; }
        // (on level ground nothing of it shows under a door)
        const level = y - foot < 0.35, holes = [...fit(look, s, 0).flatMap((o) => o.cellarLight ? [o, { ...o, ...o.cellarLight, rise: 0 }] : [o]).map((o) => ({ ...o, y0: level && o.y0 < 0.3 ? from : y + o.y0, y1: y + o.y1 + (o.rise ?? 0) })),
          ...under(s, foot - 1).flatMap(([k, row]) => row.map((o) => ({ ...o, y0: y + k * 2.7 + o.y0, y1: y + k * 2.7 + o.y1 + (o.rise ?? 0) })))];
        const n = low.indexOf(s), based = (q: Side) => !q.party && !graded(q) && !(q.edge != null && look.sideBase?.[q.edge]);
        around(s, holes, look.wide, from, y + base[1], 0.03, [based(low[(n + low.length - 1) % low.length]), based(low[(n + 1) % low.length])]);
        continue;
      }
      const height = s.edge != null ? look.sideBase?.[s.edge]?.plinthHeight : undefined;
      kit.material = (s.edge != null && look.sideBase?.[s.edge]?.plinth) || base[0];
      const streetBase=height == null ? {look,offset:0} : elevation(look,s);
      const from = look.below && look.below !== base[0] ? y : foot - 1, at = y + streetBase.offset;
      // it goes round the windows too: on a slope those of the cellars look out through it
      // and by the storeys of its own street where a wall has those
      const own = elevation(look, s);
      around(s, [...(own.look === streetBase.look ? [own] : [streetBase, own]).flatMap(({ look: face, offset }) => [0, 1].flatMap((i) => fit(face, s, i).flatMap((o) => o.cellarLight ? [o, { ...o, ...o.cellarLight, rise: 0 }] : [o])
          // (a base measured higher than the first storey meets the windows of the second)
          .map((o) => { const level = y + offset + (i ? face.floors[0] : 0); return { ...o, y0: !i && isDoor(o) ? from : level + o.y0, y1: level + o.y1 + (o.rise ?? 0) }; }))),
        ...under(s, foot - 1).flatMap(([k, row]) => row.map((o) => ({ ...o, y0: y + k * 2.7 + o.y0, y1: y + k * 2.7 + o.y1 + (o.rise ?? 0) })))],
      streetBase.look.wide, from, at + (height == null ? base[1] : clamp(height, 0, streetBase.look.floors[0])), 0.03, [false, false]);
    }
    // the doorstep
    // A setback starts a fresh local floor count. Its balcony doors are
    // above the pavement and must not grow masonry steps under their slabs.
    const doors = base0.first && !graded(base0) && (y<=h.floor+.001 || wing) ? fit(look,base0,0) : [];
    kit.material='stone';
    for (const o of doors) if (isDoor(o) && o.pane!=='stall' && !o.walk && !(o.sill===true && o.pane!=='door') && !o.bayDetail?.porch) doorstep(base0,o,y,look,doors);
    if (y===h.floor && look.sideBase) for (const side of low) {
      if (!side.open || side.party || side.edge==null) continue;
      const observed=look.sideBase[side.edge];
      if (!observed?.shopfronts && !observed?.stair) continue;
      const section=elevation(look,side), row=fit(section.look,side,0);
      for (const o of row) if (isDoor(o)) {
        if (observed.stair) gardenStair(side,o,y+section.offset,section.look,observed.stair.run,detail);
        else if (o.shopfront?.step) doorstep(side,o,y+section.offset,section.look,row);
      }
    }
    // The short barred lights below an elevated entrance do not form another storey.
    // (and under windows whose measured sills stand that high by themselves)
    const high0=(h.front?.groundSill ?? 0)>1.5 ? .66 : 0, lift=y===h.floor && h.front?.from===2026 && (look.raisedBase || h.front.sillLift || high0);
    if (lift && (lift>.8 || lift===high0) && detail===0 && h.front?.vents) {
      for (const [k,o] of doors.entries()) {
        const count=h.front.vents[k] ?? 0;
        if (isDoor(o) || count<=0) continue;
        const w=Math.min(o.half/count-.07,.60);
        if (w<.12) continue;
        for (let j=0;j<count;j++) {
          const u=o.u+o.half*((2*j+1)/count-1), f=base0.f;
          kit.material=look.band;
          f.block(u-w-.06,u+w+.06,y+.22,y+lift-.08,.035,.075);
          kit.material='dark';
          f.panel(u-w,u+w,y+.29,y+lift-.15,.08);
          kit.material='iron';
          for (let x=u-w+.14;x<u+w;x+=.19) f.block(x-.018,x+.018,y+.27,y+lift-.13,.081,.104);
        }
      }
    }
    if (look.belts) { kit.material = look.belts; for (const s of high) if (street(s) && !(look.opposite && look.second?.(s))) for (let i = 1; i < n; i++) { const at = pressed(s, levels[i]); beneath(s); s.f.block(-s.l / 2, s.l / 2, at - (look.grand ? 0.2 : 0.09), at + 0.05, 0, 0.05); } kit.trim = null; }
    if (look.corners) { kit.material = look.corners; for (const s of low) if (street(s)) for (const k of [-1, 1]) { const w = clearCorner(look, s, k, n); beneath(s); s.f.block(k > 0 ? s.l / 2 - w : -s.l / 2, k > 0 ? s.l / 2 : -s.l / 2 + w, foot - 1, top - dropOf(s.edge), 0, 0.04); kit.trim = null; } }
    if (look.blockedCorners && !detail) {
      const s = high[0], up = n > look.blockedCorners ? levels[look.blockedCorners] : top;
      for (const k of [-1, 1] as const) bossedBlocks(s.f, k * s.l / 2, k > 0 ? -1 : 1, cornerWidth(look) + 0.06, foot, up - 0.1, 0.1);
    }
    if (look.seam) { kit.material = look.seam; const { f: g, l } = front; g.panel(-l / 2, -l / 2 + 0.34, foot - 1, top - dropOf(front.edge), 0.035); }
    if (look.cornice) {
      const lipped = lipsOnWalls();
      kit.material = look.cornice;
      for (const s of high) if (street(s) && !look.plainHead?.some((k) => k === s.edge)) {
        const w=s.l/2, line=s.under && heads!.low.get(high.indexOf(s)), lips=lipped?.get(s);
        // under the eaves the cornice keeps to the tiles, on the rest of the wall to its head
        if (lips) drawEaveCornice(kit,(u,h,d)=>s.f.at(u-w,h,d),lips,s.f.out);
        const bare=lips ? between(lips,s.l).map(([a,b]) => [a-w,b-w] as const) : [[-w,w] as const];
        if (line) {
          // it runs along the eaves the roof has over this wall
          for (const run of eavesRun(line,s.l,top-dropOf(s.edge))) for (const [first,last] of bare) {
            const a=Math.max(run.a,first), b=Math.min(run.b,last), level=(u: number)=>run.from+(run.to-run.from)*(u-run.a)/(run.b-run.a);
            if (b-a<.01) continue;
            const from=level(a), to=level(b), at=(u: number,h: number,d: number)=>s.f.at(u,h,d), p=from-.2,q=to-.2,r=to-.02,t=from-.02;
            kit.quad(at(a,p,.16),at(b,q,.16),at(b,r,.16),at(a,t,.16),s.f.out);
            kit.quad(at(a,t,0),at(b,r,0),at(b,r,.16),at(a,t,.16),UP);
            kit.quad(at(a,p,0),at(b,q,0),at(b,q,.16),at(a,p,.16),DOWN);
            const along=at(1,0,0).sub(at(0,0,0));
            kit.quad(at(b,q,0),at(b,q,.16),at(b,r,.16),at(b,r,0),along);
            kit.quad(at(a,p,0),at(a,p,.16),at(a,t,.16),at(a,t,0),along.clone().negate());
          }
        } else if (wing?.planes && s.first && look.tileLip===0) {
          // Keep the mouldings below the sloping soffit at their outer edge.
          s.f.block(-w,w,top-.27,top-.14,0,.10);
          s.f.block(-w,w,top-.21,top-.15,0,.18);
        } else { const head = top-dropOf(s.edge); for (const [a,b] of bare) s.f.block(a,b,head-.2,head-.02,0,.16); }
      }
    }
    if (look.posts && n > 1) {
      kit.material = look.posts; const l = front.l, holes = levels.slice(1).map((_, i) => fit(look, front, i + 1));
      for (let i = 1; i < n; i++) { const a = levels[i], b = i + 1 < n ? levels[i + 1] : top; front.f.block(-l / 2, l / 2, a, a + 0.16, 0, 0.04); front.f.block(-l / 2, l / 2, b - 0.14, b, 0, 0.04); for (let k = 0, m = Math.max(2, Math.round(l / 1.1)); k <= m; k++) { const u = mix(-l / 2 + 0.09, l / 2 - 0.09, k / m); if (holes[i - 1].every((o) => Math.abs(o.u - u) > o.half + 0.1)) front.f.block(u - 0.08, u + 0.08, a + 0.16, b - 0.14, 0, 0.04); } }
    }
  }
  // Measured wings return after the roof. Fit the street canopy before that branch.
  if (look.shopCanopies && detail === 0 && y === h.floor) {
    for (const [edge,first,last,finish,trim] of look.shopCanopies) {
      const side = low[edge];
      if (!side || side.party || !(side.open || side.first) || first<1 || last<first) continue;
      const holes = fit(look,side,0), a=holes[first-1], b=holes[last-1];
      if (!a || !b) continue;
      const top = Math.max(...holes.slice(first-1,last).map(o=>o.y1+(o.rise??0)));
      const head = y+Math.min(look.floors[0]-.05,top+.28);
      const left = Math.max(-side.l/2,a.u-a.half-.16), right = Math.min(side.l/2,b.u+b.half+.16);
      const { f } = side;
      kit.material = finish;
      const mid=(left+right)/2;
      for(const [u,v] of trim==='split' ? [[left,mid-.02],[mid+.02,right]] : [[left,right]]) {
        const p=f.at(u,head,.04), q=f.at(v,head,.04);
        const r=f.at(v,head-.38,.93), t=f.at(u,head-.38,.93);
        kit.quad(p,q,r,t,UP);
        kit.quad(p,q,r,t,DOWN);
        f.panel(u,v,head-.52,head-.38,.93);
      }
      // The stall can hide the threshold. Only frame the three lights
      // actually visible under the canopy. Keep the centre glazing as is.
      if (trim==='archedCentre' && a===b && a.pane==='shop' && a.half>1.2) {
        const half=a.half*.34, spring=y+a.y1-.44, base=y+a.y0;
        kit.material=finish;
        for (const sign of [-1,1]) {
          const u=a.u+sign*(half+.07);
          f.block(u-.08,u+.08,base,spring,-.05,.10);
          f.block(u-.135,u+.135,spring-.08,spring+.02,-.05,.14);
        }
        f.surround({u:a.u,half,y0:base,spring,rise:.35},.125,.09,14);
      }
    }
  }
  if (wing) {
    if (wing.planes) {
      const compound=wing.caps || wing.groups ? { slopes:wing.planes, groups:wing.groups ?? [wing.planes.map((_,i)=>i)], caps:wing.caps } : undefined;
      const roofAt=coverMeasured(kit,ring,high,wing.eaves,look,wing.planes,look.tileLip!=null ? look.roof.tile : 'tile',compound,detail,wing.panels,wing.finish);
      if (wing.overhang) measuredOverhang(kit,wing,high[0],detail);
      // Simões de Castro 714. Only the street wing carries the screen
      // above the entrance. The measured wing returns before the usual pass.
      if (h.seed===1445630680 && wing.edges[0]===0 && wing.eaves===23.95 && look.screenOnly)
        raisedParapet(high,wing.eaves,look,detail);
      // Rua Adelino Veiga 6395. The rear pitches start behind a low
      // terrace. The separate wing returns before the ordinary rail pass.
      if (h.seed===1768243042 && look.terrace && wing.edges[0]===0 &&
          wing.eaves===29.65 && detail<2) {
        const {f,l}=high[0], y=wing.eaves;
        kit.material='stoneOld';
        f.block(-l/2,l/2,y-.16,y+.16,-.22,.06);
        balcony(f,-l/2,l/2,y+.16,.09,'iron',look.wall,'stone',detail);
      }
      for (const {corners,finish} of wing.covers ?? []) {
        const rim=corners.map(([x,z,h])=>v3(x,h,z));
        kit.material=finish;
        if (detail===2) kit.fan(rim,UP);
        else kit.loft(rim.map(p=>p.clone().addScaledVector(DOWN,.085)),rim,[true,true]);
      }
      if (wing.masonry) {
        kit.material = look.wall;
        for (const {ring: rim, bottom, top} of wing.masonry) {
          const at = (y:number) => rim.map(([x,z]) => v3(x,y,z));
          kit.loft(at(bottom),at(top),[true,true]);
        }
      }
      if (look.shapedEnd && high[look.shapedEnd.edge])
        shapedGable(high[look.shapedEnd.edge],wing.eaves,roofAt,look,detail);
    }
    else coverSurface(kit, ring, [], wing.eaves, wing.ridge > wing.eaves, wing.ridge-wing.eaves, look.roofCaps && detail===0);
    if (look.wingFront && detail < 2) look.wingFront(high[0].f, levels, top, detail, (edge, v) => { const s = high.find(t => t.edge === edge); return s ? pressed(s, v) : v; });
    return wing.eaves;
  }
  if (h.courts) {
    const paving=privatePlan(h)?.level;
    const visible=paving==null?levels:levels.filter(y=>y+.87>paving+.32);
    coverCourts(kit, up as P[], h.courts, look, foot, visible, top, detail);
    return top;
  }
  const roofAt = cover(kit, up as P[], high, top, look, detail);
  if (look.flight && y===h.floor && !wing) addFlightVolumes(kit,look.flight,top,roofAt,detail);
  const dormers=look.dormerRows ?? (look.surveyedBoxes ? [{edge:0,...look.surveyedBoxes}] : undefined);
  if (dormers && y === h.floor && !wing) for (const {edge,centres,inset,back,cap} of dormers) {
    const {f} = high[edge];
    for (const u of centres) {
      const base = Math.max(...[-.69,.69].map(dx => {
        const p = f.at(u+dx,0,-inset);
        return top+roofAt(p.x,p.z)+.05;
      }));
      if (cap-base < .52) continue;
      // Facade.block leaves its rear open, here it can stand above the tiles.
      const closeBack = (w: number, low: number, high: number) =>
        kit.quad(f.at(u-w,low,-back),f.at(u+w,low,-back),
          f.at(u+w,high,-back),f.at(u-w,high,-back),f.out.clone().negate());
      kit.material = 'oxblood';
      f.block(u-.78,u+.78,top-.05,cap-.06,-back,-inset);
      closeBack(.78,top-.05,cap-.06);
      kit.material = h.seed===2019154875 && h.lidar?.compound?.slopes[0][2]===96.8515 ? 'concrete' : look.roof.tile;
      f.block(u-.84,u+.84,cap-.06,cap,-back,-inset+.08);
      closeBack(.84,cap-.06,cap);
      kit.material = 'white';
      f.panel(u-.45,u+.45,base,cap-.23,.014-inset);
      kit.material = 'glass';
      f.panel(u-.39,u+.39,base+.045,cap-.29,.028-inset);
      if (!detail) {
        kit.material = 'white';
        f.block(u-.47,u+.47,base-.035,base+.04,-inset,.13-inset);
        f.panel(u-.02,u+.02,base,cap-.24,.04-inset);
      }
    }
  }
  if (y===h.floor && !wing) {
    if (detail<2 && look.downpipes) for (const {edge,at,finish} of look.downpipes) {
      const side=high[edge];
      if (!side || side.party || at<=0 || at>=1) continue;
      const {f,l}=side, u=(at-.5)*l, p=f.at(u,0,.085), wall=f.at(u,0,0);
      const start=y+(look.land?.(p.x,p.z) ?? 0);
      const end=top+roofAt(wall.x,wall.z)-.23;
      if (end-start<1) continue;
      kit.material=finish;
      turned(kit,p.x,p.z,[[.056,start],[.056,end-.23]],detail ? 6 : 10);
      kit.beam(f.at(u,end-.24,.085),f.at(u,end,.42),.11,.11,v3(f.out.z,0,-f.out.x));
      if (!detail) for(let level=end-.5;level>start+.4;level-=2.7) {
        f.block(u-.042,u+.042,level-.029,level+.029,0,.09);
        turned(kit,p.x,p.z,[[.068,level-.035],[.068,level+.035]],10);
      }
    }
    if (look.roofLights || look.roofStack) dormersOnSlopes(kit,high,look,top,roofAt,detail);
    if (look.friezePanels) panelCourse(high[0],look,top,detail);
    if (look.opposite) for(const side of high) if (look.second?.(side)) {
      const face=look.opposite(side).look;
      if (face.friezePanels) panelCourse(side,face,top,detail);
    }
  }
  if (look.wrapRails && y===h.floor && high===low) railReturns(high,levels,look,detail);
  if (look.cornerBalconies && y === h.floor && high === low) {
    const balconies = levels.slice(1);
    if (look.setback) balconies.push(top);
    cornerBalconies(high,balconies,look,detail);
  }
  if (look.stairGlazing && detail < 2 && high === low && y === h.floor) {
    const [edge,index,highest] = look.stairGlazing;
    const s = low[edge], o = s?.open && !s.party ? fit(look,s,0)[index-1] : undefined;
    if (o && !isDoor(o) && highest >= 2 && highest <= n) {
      const { f } = s, a = o.u-o.half, b = o.u+o.half;
      const start = y+o.y0, end = levels[highest-1]+look.floors[highest-1]-.52;
      kit.material = 'glass';
      f.panel(a,b,start,end,.105);
      kit.material = 'iron';
      for (const x of [a,b]) f.block(x-.05,x+.05,start,end,.04,.16);
      for (const h of levels.slice(1,highest)) f.panel(a,b,h-.06,h+.06,.12);
    }
  }
  if (look.bracketCourses && detail<2 && y===h.floor) {
    // Mouldings and corbels are carried by the piers, clear of the openings below.
    const street=high[0], {f,l}=street;
    for (const i of look.bracketCourses) {
      if (!(i>0 && i<n)) continue;
      const at=levels[i], below=fit(look,street,i-1);
      const lintel=levels[i-1]+Math.max(0,...below.map(o=>o.y1+(o.rise??0)+look.wide));
      const height=Math.min(.55,at-lintel-.03);
      if (height<.12) continue;
      kit.material=look.belts ?? look.band;
      f.block(-l/2,l/2,at-.115,at+.025,.05,.255);
      f.block(-l/2,l/2,at-height*.66,at-.108,0,.115);
      if (detail!==0 || height<.23) continue;
      f.block(-l/2,l/2,at-height,at-height+.066,0,.16);
      const upper=fit(look,street,i);
      for (const {u,half} of upper) for (const sign of [-1,1]) {
        const x=u+sign*(half+.07);
        if (Math.abs(x)>l/2-.15) continue;
        f.block(x-.105,x+.105,at-height+.05,at-.145,.095,.21);
        f.block(x-.135,x+.135,at-.22,at-.12,.105,.29);
      }
    }
  }
  if (look.lampNiche && detail<2 && y===h.floor && high===low) {
    const { f,l }=low[0], [position,finish]=look.lampNiche;
    const u=(position-.5)*l, spring=y+look.floors[0]-.57;
    if (Math.abs(u)<l/2-.4 && spring>y+2.18 &&
        fit(look,low[0],0).every(o=>Math.abs(o.u-u)>o.half+look.wide+.4)) {
      const recess={u,half:.25,y0:spring-.94,spring,rise:.25};
      kit.material='stoneDark';
      f.fill(recess,.03,10);
      kit.material=finish;
      f.surround(recess,.085,.12,10);
      kit.material=look.band;
      f.block(u-.39,u+.39,recess.y0-.09,recess.y0,0,.19);
      kit.material='iron';
      f.block(u-.018,u+.018,spring-.08,spring+.22,.03,.13);
      f.block(u-.12,u+.12,spring-.11,spring-.065,.03,.21);
      f.block(u-.095,u+.095,spring-.35,spring-.11,.03,.18);
      kit.material='limeCream';
      f.panel(u-.067,u+.067,spring-.31,spring-.14,.183);
    }
  }
  if (look.tileMedallions && detail < 2 && high === low && y === h.floor) {
    const { f,l }=high[0];
    for (const [level,position] of look.tileMedallions) {
      const u=(position-.5)*l;
      if (level<2 || level>n || Math.abs(u)>l/2-.6 || fit(look,high[0],level-1).some(o=>Math.abs(o.u-u)<o.half+.7)) continue;
      const mid=levels[level-1]+look.floors[level-1]/2;
      for (const [i,r] of [.56,.47,.35,.27,.15].entries()) {
        kit.material = i%2 ? 'azulejoWhite' : 'azulejoBlue';
        const depth=.025+i*.006;
        const p=(j:number)=>f.at(u+r*Math.cos(j*Math.PI/8)*(j%2 ? .83 : 1),mid+r*Math.sin(j*Math.PI/8)*(j%2 ? .83 : 1),depth);
        for (let j=0;j<16;j++) kit.tri(f.at(u,mid,depth),p(j),p(j+1),f.out);
      }
    }
  }
  if (look.stairScreen && detail < 2 && !low[0].party && n > 1 && high === low) {
    const bay = fit(look, low[0], 0)[look.stairScreen-1];
    if (bay && !bay.balcony && bay.pane === 'shop') {
      const { f } = low[0], a = bay.u - bay.half, b = bay.u + bay.half;
      const bottom = y + .09, head = top - .33;
      kit.material = 'glass';
      f.panel(a,b,bottom,head,.105);
      kit.material = 'ironWhite';
      for (const x of [a,b]) f.block(x-.04,x+.04,bottom,head,.08,.19);
      const count = Math.ceil((head-bottom)/(detail ? .42 : .2));
      for (let i=0;i<=count;i++) {
        const z = mix(bottom,head,i/count);
        if (detail) f.panel(a,b,z-.03,z+.03,.17);
        else f.block(a,b,z-.025,z+.025,.11,.21);
      }
    }
  }
  if (look.balconyPlants && detail < 2) for (const [level,x,style,edge=0] of look.balconyPlants) {
    const side=high[edge];
    if (!side || side.party || level<(style==='sill'||style==='pot'||style==='trailing'?1:2) || !Number.isInteger(level) || !(x>0 && x<1)) continue;
    const {look:face,offset}=elevation(look,side);
    if (level>face.floors.length) continue;
    const at=y+offset+face.floors.slice(0,style==='trailing'?level:level-1).reduce((a,b)=>a+b,0);
    const pavement=style==='pot' && level===1 ? side.f.at((x-.5)*side.l,0,.38) : undefined;
    const rise=pavement ? face.land?.(pavement.x,pavement.z) ?? 0 : 0;
    balconyPlant(side,fit(face,side,level-1),x,at+rise,style,detail);
  }
  if (look.shapedEnd && high[look.shapedEnd.edge]) shapedGable(high[look.shapedEnd.edge],top,roofAt,look,detail);
  if (look.ceramicCrest && detail<2 && look.ceramicCrest<=n) {
    const i=look.ceramicCrest-1;
    ceramicCrest(high[0],fit(look,high[0],i),levels[i],detail);
  }
  if (look.parapetTeeth && detail<2) {
    const {f,l}=high[0], step=(l-.2)/look.parapetTeeth;
    kit.material=look.band;
    f.block(-l/2,l/2,top-.12,top+.131,-.065,.28);
    for(let i=0;i<look.parapetTeeth;i++) {
      const x=step*(i+.5-look.parapetTeeth/2);
      f.block(x-.183*step,x+.183*step,top+.13,top+.387,-.075,.193);
    }
  }
  if (look.archedAttic && detail<2 && look.floors[n-1]>=3.85) {
    for(const [edge,count] of Object.entries(look.archedAttic)){
      const side=high[Number(edge)];
      if(!side || side.party || count<1) continue;
      const {f,l}=side, step=(l-.4)/count, half=Math.min(.441,step/2-.182);
      if(half<.2) continue;
      const ledge=top-1.55, rise=half*.85, spring=top-.29-rise;
      kit.material=look.band;
      f.block(-l/2,l/2,ledge-.09,ledge+.04,0,.24);
      f.block(-l/2,l/2,top-.131,top+.01,0,.162);
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*step;
        kit.material=look.band;
        f.panel(u-half-.117,u+half+.117,ledge+.078,spring,.039);
        rim(f,{u,half:half+.064,spring,rise:rise+.046},14,.112,.099);
        pane(f,{u,half,y0:ledge+.131,y1:spring,rise,pane:'casement',grid:[2,2]},0,.056,look,detail,!!detail);
      }
    }
  }
  if (look.atticBays && look.atticBays > 0 && detail < 2 && look.floors[n-1] >= 3.85) {
    // The opening band is part of the top wall. Its lower lip projects beyond the sash below.
    const { f,l }=high[0], eave=top-1.55, step=(l-.4)/look.atticBays;
    const half=Math.min(.99,step/2-.17);
    if (half>.22) for (let i=0;i<look.atticBays;i++) {
      const u=(i+.5-look.atticBays/2)*step;
      kit.material=look.band;
      f.panel(u-half-.09,u+half+.09,eave+.15,top-.26,.045);
      pane(f,{u,half,y0:.24,y1:1.2,pane:'casement'},eave,.056,look,detail,!!detail);
    }
    kit.material=look.band;
    f.block(-l/2,l/2,eave-.19,eave-.03,0,.24);
    kit.material=look.roof.under ?? look.band;
    f.block(-l/2,l/2,eave-.035,eave+.04,0,.67);
    kit.material=look.roof.tile;
    f.block(-l/2,l/2,eave+.04,eave+.112,0,.71);
  }
  if (look.eavesGallery && detail < 2 && look.floors[n-1] > 4.65) {
    const { f,l }=high[0], half=l/2-.16, deck=top-2.26;
    kit.material = 'dark';
    f.panel(-half,half,deck,top-.12,.022);
    for(const [a,b] of look.galleryWindows ?? []) {
      if (!(a>=0 && a<b && b<=1)) continue;
      const left=mix(-half,half,a), right=mix(-half,half,b);
      kit.material=look.wall;
      f.panel(left,right,deck,top-.12,.026);
      pane(f,{u:(left+right)/2,half:(right-left)*.34,y0:.58,y1:1.88,pane:'casement',grid:[4,2]},deck,.034,look,detail,!!detail);
    }
    balcony(f,-half,half,deck,.58,'iron',look.wall,look.band,detail,look.railFinish);
    kit.material = look.roof.under ?? look.band;
    f.block(-half-.1,half+.1,top-.18,top-.06,0,.79);
    kit.material = look.roof.tile;
    f.block(-half-.13,half+.13,top-.065,top+.025,0,.82);
    kit.material = look.railFinish ?? 'iron';
    for (const x of [-half+.05,0,half-.05]) f.block(x-.035,x+.035,deck,top-.18,.44,.51);
  }
  if (h.front?.crownedDormers && !look.setback && detail < 2) {
    for (const s of high) if (street(s) && !s.party)
      for (const o of fit(look,s,n-1)) if (o.canopy && o.balcony) atticWindow(s.f,o.u,top,o.canopy,look,detail);
  }
  if ((look.oculi || look.stairOculi || look.entryLights || look.roundLights) && detail < 2) {
    const count = look.stairOculi ? n - 1 : look.oculi ?? 0;
    const lights: NonNullable<Look['roundLights']> = [...(look.entryLights ?? []).map(x => [1,x] as const), ...(look.roundLights ?? [])];
    for (let k = 0; k < count + lights.length; k++) {
      const lamp = lights[k-count], floor = lamp ? lamp[0]-1 : look.stairOculi ? k+1 : undefined;
      if (floor != null && (!Number.isInteger(floor) || floor < 0 || floor >= n)) continue;
      const side = (floor === 0 ? low : high)[lamp?.[2] ?? 0];
      if (!side || side.party) continue;
      const { f, l } = side;
      const below = floor==null && side.first && !look.oculusBelowGable && look.roof.form!=='gable'
        ? fit(look,side,n-1) : [];
      const u = lamp ? (lamp[1]-0.5)*l : look.stairOculi ? 0 : below.length===count ? below[k].u : ((k + 0.5)/count - 0.5) * (l - 2);
      const position = lamp?.[3];
      const ordinate = floor != null && position != null ? position * look.floors[floor] : undefined;
      // A transom light may sit directly over the lintel of the same doorway.
      if (floor != null && (Math.abs(u) > l/2-.44 ||
          (ordinate != null && (!Number.isFinite(ordinate) || ordinate < .45 || ordinate > look.floors[floor]-.45)) ||
          fit(look,side,floor).some(o => Math.abs(o.u-u) - o.half < .51 &&
            (ordinate == null || (ordinate < o.y1 + (o.rise ?? 0) + .52 && ordinate > o.y0-.52))))) continue;
      const p = f.at(u, top, 0), height = roofAt(p.x, p.z);
      const gable = floor == null && look.roof.form === 'gable' && height > 1;
      const segments = h.front?.oculusSides ?? 24;
      const frieze = floor == null && look.oculusBelowGable && look.roof.form === 'gable' && look.floors[n-1] >= 5.2;
      const r = frieze ? Math.min(1.05, l/(count*3.1)) : gable ? Math.min(height * 0.19, segments === 4 ? 0.52 : 0.74) : below.length && look.floors[n-1]<3.2 ? .196 : .255;
      // On a low attic wall keep the round vent clear of the top window trim.
      const lintel = floor == null && !gable ? Math.max(0, ...fit(look,side,n-1)
        .filter(o => Math.abs(o.u-u) <= o.half + look.wide + r + .13)
        .map(o => o.y1 + (o.rise ?? 0) + look.wide)) : 0;
      const lift = lintel ? clamp(levels[n-1] + lintel + r + .16 - (top-.65), 0, .21) : 0;
      const mid = frieze ? top-1.54 : floor == null ? top + (gable ? height*0.47 : -.65+lift) : levels[floor] + (ordinate ?? look.floors[floor]*(floor ? 0.55 : 0.64));
      const point = (i: number, size: number, depth: number) => {
        const angle = (2 * i + (segments === 6 || (segments === 4 && h.front?.diamondLight && look.oculi) ? 0 : 1)) * Math.PI / segments;
        return f.at(u + size*Math.cos(angle), mid + size*Math.sin(angle), depth);
      };
      for (let i=0; i<segments; i++) {
        kit.material = 'glass';
        kit.tri(f.at(u,mid,0.024), point(i,r,0.024), point(i+1,r,0.024), f.out);
        kit.material = look.band;
        kit.quad(point(i,r,0.024),point(i+1,r,0.024),point(i+1,r,0.14),point(i,r,0.14));
        kit.quad(point(i,r,0.14),point(i+1,r,0.14),point(i+1,r+0.13,0.14),point(i,r+0.13,0.14),f.out);
      }
      if(h.seed===668922159 && h.front?.from===2026 && h.front.ground==='-d-' && segments===4 && !detail &&
          h.front.profile?.measured?.roof.panels?.length===3){
        // Rectangular barred light over the door between 714 and 2332.
        const half=r/Math.SQRT2;
        kit.material='iron';
        for(const x of [-.09,0,.09])f.block(u+x-.009,u+x+.009,mid-half,mid+half,.065,.085);
        f.block(u-half,u+half,mid-.01,mid+.01,.086,.105);
      }
      if (frieze && detail === 0 && segments === 6) {
        kit.material=look.frame ?? 'white';
        for (const x of [-.36,0,.36]) f.block(u+x*r-.025,u+x*r+.025,mid-.86*r,mid+.86*r,.025,.065);
        for (const y of [-.47,0,.47]) {
          const w=(1-Math.abs(y)/Math.sqrt(3))*r;
          f.block(u-w,u+w,mid+y*r-.025,mid+y*r+.025,.025,.065);
        }
      }
    }
  }
  if (look.roofBalustrade && detail < 2) {
    const { f, l } = high[0];
    balustrade(free(f), -l/2, l/2, top, true, look.band);
    for (const u of [-l/2+0.19,l/2-0.19]) free(f).block(u-0.19,u+0.19,top,top+1.12,-0.26,0.12);
    if(h.seed===546771624 && h.front?.profile?.eaves===97.18 && high[1]) {
      const {f:g,l:length}=high[1];
      balustrade(free(g),-length/2,length/2,top,true,look.band);
      for(const u of [0,length/2-.18]) free(g).block(u-.18,u+.18,top,top+1.08,-.24,.095);
      free(f).block(-.18,.18,top,top+1.08,-.24,.095);
    }
  }
  if(h.seed===1400877610 && h.front?.profile?.eaves===86.25 && detail<2) {
    // The gate at Borges Carneiro 60 carries a slotted masonry parapet.
    const {f,l}=high[0], n=14, step=l/n;
    kit.material='stoneOld';
    f.block(-l/2,l/2,top-.12,top+.17,-.22,.08);
    f.block(-l/2,l/2,top+.88,top+1.05,-.24,.09);
    for(let i=0;i<=n;i++) {
      const x=-l/2+i*step;
      f.block(Math.max(-l/2,x-.08),Math.min(l/2,x+.08),top+.17,top+.88,-.2,.045);
    }
  }
  if (look.terrace && detail < 2) {
    for (const s of high) if (s.first || s.open) {
      kit.material = 'stoneOld';
      s.f.block(-s.l / 2, s.l / 2, top - 0.16, top + 0.16, -0.22, 0.06);
      balcony(s.f, -s.l / 2, s.l / 2, top + 0.16, 0.09, 'iron', look.wall, 'stone', detail);
    }
  }
  if (look.piers && detail < 2) {
    const { f, l } = high[0], eaves = lipsOnWalls()?.get(high[0]);
    kit.material = look.band;
    const divisions=look.piers;
    const positions=typeof divisions==='number' ? Array.from({length:divisions-1},(_,k)=>(k+1)/divisions) : divisions;
    for (const fraction of positions) {
      const u = (fraction - 0.5) * l;
      // under eaves it ends below the cornice, not in the tiles
      const lip = eaves?.find(v => u + l / 2 > v.from && u + l / 2 < v.to);
      const end = lip ? Math.min(top, mix(lip.start, lip.end, (u + l / 2 - lip.from) / (lip.to - lip.from)) - (look.cornice ? 0.27 : 0.09 + lip.fall * 0.16)) : top;
      f.block(u - 0.13, u + 0.13, first, end, 0, 0.16);
    }
  }
  if (look.front && (detail < 2 || look.frontAfar)) look.front(high[0].f, levels, top, detail, (edge, v) => { const s = high.find(t => t.edge === edge); return s ? pressed(s, v) : v; });
  if (look.stair && n > 1 && detail < 2) outerStair(low[0].f, look.stair, y, first, foot, detail);
  if (look.glassBay && detail<2 && !wing) {
    const {edge,axis,projection,from,over:above}=look.glassBay, side=high[edge];
    if (side && look.second?.(side) && look.opposite) {
      const {offset,look:other}=elevation(look,side);
      const entry=fit(other,side,0)[axis-1], last=other.floors.length-1;
      const window=last>0 && fit(other,side,last)[axis-1];
      if (entry && (entry.pane==='shop' || from!=null) && window && Math.abs(entry.u-window.u)<entry.half) {
        const f=side.f, u=entry.u, depth=clamp(projection,.12,1);
        const a=u-entry.half-.09,b=u+entry.half+.09;
        const start=y+offset+(from ?? entry.y0), end=above!=null ? top+above : top-other.floors[last]+window.y1+.09;
        kit.material='glass';
        f.block(a,b,start,end,0,depth);
        kit.material=other.frame ?? 'iron';
        for(const x of [a,mix(a,b,1/3),mix(a,b,2/3),b]) f.block(x-.05,x+.05,start,end,depth-.02,depth+.045);
        let at=start;
        for(const height of from==null ? other.floors : [2.2,2.2,2.2]) {
          if (at<end) f.block(a-.06,b+.06,at,at+.08,0,depth+.06);
          if (at+.5*height<end) f.block(a,b,at+.5*height,at+.5*height+.05,0,depth+.03);
          at+=height;
        }
        f.block(a-.06,b+.06,end,end+.09,0,depth+.06);
      }
    }
  }
  if (look.parapetHeight && !wing) raisedParapet(high,top,look,detail,heads?.behind);
  else if (look.frontRim && !wing) raisedParapet(high.filter(s=>s.first),top,{...look,parapetHeight:look.frontRim-top,screenOnly:true,scrolls:undefined,pediment:undefined},detail);
  if (look.raisedCoping && !wing) {
    const [a,b,height]=look.raisedCoping, {f,l}=high[0];
    if (a>=0 && a<b && b<=1 && height>.16) {
      const left=(a-.5)*l,right=(b-.5)*l;
      kit.material=look.wall;
      f.block(left,right,top-.05,top+height,-.31,.08);
      kit.quad(f.at(left,top,-.31),f.at(right,top,-.31),f.at(right,top+height,-.31),f.at(left,top+height,-.31),f.out.clone().negate());
      kit.material=look.band;
      f.block(left-.05,right+.05,top+height-.14,top+height,-.34,.19);
    }
  }
  if (look.roofRail && detail < 2 && high[look.roofRail.edge]) {
    const {l,f}=high[look.roofRail.edge], [a,b]=look.roofRail.span;
    const left=l*(a-.5),right=l*(b-.5),n=Math.max(1,Math.round((right-left)/1.9));
    kit.material='iron';
    f.block(left,right,top+.98,top+1.04,-.26,-.19);
    for (let k=0;k<n;k++) {
      const x=mix(left,right,k/n),z=mix(left,right,(k+1)/n);
      f.block(x-.027,x+.027,top,top+1,-.26,-.19);
      kit.beam(f.at(x,top+.04,-.22),f.at(z,top+1,-.22),.042,.042,f.out);
    }
    f.block(right-.027,right+.027,top,top+1,-.26,-.19);
  }
  if (look.parapet && !look.screenOnly && !look.roofBalustrade && detail < 2) for (const s of high) if (look.parapet === 'front' ? s.first : street(s)) {
    const projection = look.parapet === 'front' ? look.roof.over + .02 : .015, rear = s.f.out.clone().negate();
    // A block of a front is open behind, and this one faces its own roof too.
    const back = (low: number, high: number, d: number) => kit.quad(s.f.at(-s.l / 2, low, d), s.f.at(s.l / 2, low, d), s.f.at(s.l / 2, high, d), s.f.at(-s.l / 2, high, d), rear);
    kit.material = look.wall;
    s.f.block(-s.l / 2, s.l / 2, top - .05, top + .8, -.24, projection);
    back(Math.min(top - .05, (heads?.behind.get(high.indexOf(s)) ?? top) - .12), top + .8, -.24);
    kit.material = 'stone';
    s.f.block(-s.l / 2, s.l / 2, top + .8, top + .9, -.28, projection + .045);
    back(top + .8, top + .9, -.28);
  }
  // from afar a tall house is no bare box: a dark strip a storey on its two longest sides, two triangles each
  if (detail === 2 && n >= STRIPED) for (const s of high.filter((s) => !s.party && s.l > 6).sort((p, q) => q.l - p.l).slice(0, 2)) {
    const a = Math.max(-s.l / 2, s.free?.[0] ?? -Infinity), b = Math.min(s.l / 2, s.free?.[1] ?? Infinity);
    const edge = Math.max(0.5, (b - a) * 0.1);
    if (b - a < 2 * edge + 0.6) continue;
    kit.material = 'glass';
    for (let i = 0; i < n; i++) {
      // a low attic keeps the strip under its own ceiling, or goes without one
      const from = levels[i] + 0.95, to = Math.min(from + 1.1, look.stripTop ?? Infinity, (i + 1 < n ? levels[i + 1] : top) - 0.1);
      if (to > from + 0.25) s.f.panel(a + edge, b - edge, from, to, 0.1);
    }
  }
  if (detail === 2) return top;
  const f = high[0].f, deep = Math.max(...ring.map((p) => -((p[0] - f.at(0, 0, 0).x) * f.out.x + (p[1] - f.at(0, 0, 0).z) * f.out.z)));
  for (let k = 0; !look.roofStack && k < (look.chimneys ?? 0); k++) {
    const u = (dice(h.seed, 40 + k) < 0.5 ? -1 : 1) * Math.max(0, high[0].l / 2 - 0.55), v = deep * mix(0.35, 0.8, dice(h.seed, 42 + k)), p = f.at(u, 0, -v);
    if (!inRing(p.x, p.z, up)) continue;
    const t = top + roofAt(p.x, p.z), hw = look.stack ? mix(0.6, 0.75, dice(h.seed, 44 + k)) : mix(0.35, 0.6, dice(h.seed, 44 + k)), up2 = mix(0.8, 1.5, dice(h.seed, 46 + k));
    const box = (g: number, a: number, b: number) => { const q = [[-hw - g, -0.3 - g], [hw + g, -0.3 - g], [hw + g, 0.3 + g], [-hw - g, 0.3 + g]].map(([a1, b1]) => f.at(a1 + u - Math.sign(u) * Math.max(0, hw - 0.5), 0, b1 - v)); kit.loft(q.map((c) => c.clone().setY(a)), q.map((c) => c.clone().setY(b)), [false, true]); };
    kit.material = look.wall; box(0, t - 0.6, t + up2); if (detail === 0) {
      kit.material = 'dark'; if (!look.stack) box(0.005, t + up2 - 0.24, t + up2 - 0.08);
      else for (const s of [1, -1]) for (let j = -2; j <= 2; j++) { const c = u - Math.sign(u) * Math.max(0, hw - 0.5) + j * hw * 0.36, d = s * 0.306 - v; kit.quad(f.at(c - 0.06, t + up2 - 0.3, d), f.at(c + 0.06, t + up2 - 0.3, d), f.at(c + 0.06, t + up2 - 0.16, d), f.at(c - 0.06, t + up2 - 0.16, d), f.out.clone().multiplyScalar(s)); }
      kit.material = look.roof.tile; box(0.1, t + up2, t + up2 + 0.1);
    }
  }
  // Corner plots can have a hip on the return while keeping dormers on the street slope.
  if (!look.roofLights && (look.boxDormers || look.dormerSpan) && (look.roof.form === 'eaves' || look.roof.form === 'hip') && deep > 4) {
    const row = fit(look,high[0],n-1), length=high[0].l;
    const lights = (look.boxDormers ?? []).flatMap(index=>{
      const window=row[index-1];
      if (!window) return [];
      const {u}=window;
      return [{u,half:Math.min(.82,length/2-Math.abs(u)-.18,
        ...row.filter(o=>o!==window).map(o=>Math.abs(o.u-u)/2-.12))}];
    });
    if (look.dormerSpan) {
      const [a,b]=look.dormerSpan;
      if (a>=0 && a<b && b<=1) lights.push({u:(a+b-1)*length/2, half:(b-a)*length/2});
    }
    for (const {u,half} of lights) {
      if (half < 0.4) continue;
      const front = 0.48, base = top + front*look.roof.pitch;
      const back = Math.min(deep/2, front + 1.36/Math.max(0.15,look.roof.pitch));
      const cap = top + back*look.roof.pitch + 0.08;
      if (cap - base < 0.6) continue;
      kit.material = look.dormerFinish ?? look.roof.tile;
      f.block(u-half,u+half,top,cap,-back,-front);
      if (look.dormerSpan && h.front?.pairedDormerLights && half>.83) {
        const w=Math.min((half-.32)*.72,1.52);
        for (const left of [u-half+.15,u+half-.15-w]) {
          const right=left+w, mid=left+w/2;
          kit.material=look.frame ?? 'white';
          f.panel(left,right,base+.09,cap-.12,.015-front);
          kit.material='glass';
          f.panel(left+.07,right-.07,base+.16,cap-.19,.03-front);
          kit.material=look.frame ?? 'white';
          f.panel(mid-.033,mid+.033,base+.16,cap-.19,.039-front);
          f.panel(left+.07,right-.07,cap-.5,cap-.45,.039-front);
        }
        kit.material=look.roof.tile;
        f.block(u-half-.08,u+half+.08,cap-.04,cap+.07,-back,-front+.18);
        continue;
      }
      kit.material = 'white';
      f.panel(u-half+0.12,u+half-0.12,base+0.1,cap-0.14,0.015-front);
      kit.material = 'glass';
      f.panel(u-half+0.2,u+half-0.2,base+0.17,cap-0.21,0.03-front);
      if (look.dormerSpan && !h.front?.pitchedDormers) {
        kit.material=look.roof.tile;
        f.block(u-half-.08,u+half+.08,cap-.04,cap+.07,-back,-front+.18);
        kit.material=look.frame ?? 'white';
        f.panel(u-.027,u+.027,base+.17,cap-.21,.045-front);
      }
      if (h.front?.pitchedDormers) {
        const peak = cap+half*.58, lip = front-.13;
        const tip = f.at(u,peak,-lip);
        kit.material = look.dormerFinish ?? look.wall;
        kit.tri(f.at(u-half,cap,-front),f.at(u+half,cap,-front),f.at(u,peak,-front),f.out);
        kit.tri(f.at(u-half,cap,-back),f.at(u+half,cap,-back),f.at(u,peak,-back),f.out.clone().negate());
        for (const sign of [-1,1]) {
          const x = u+sign*(half+.08);
          const edge = f.at(x,cap-.045,-lip);
          kit.material = look.roof.tile;
          kit.quad(edge,tip,f.at(u,peak,-back),f.at(x,cap-.045,-back),UP);
          kit.material = 'white';
          kit.beam(tip,edge,.09,.08,f.out);
        }
        f.panel(u-.032,u+.032,base+.17,cap-.21,.045-front);
        f.panel(u-half+.2,u+half-.2,cap-.52,cap-.46,.045-front);
      }
    }
  } else if (!look.roofLights && look.dormer && look.roof.form !== 'gable' && look.roof.form !== 'flat' && deep > 7.5) {
    const wish = (dice(h.seed, 50) - 0.5) * Math.max(0, high[0].l - 3.4), d0 = 0.9, t = look.roof.pitch, hw = 0.75, y0 = top + d0 * t, y1 = Math.min(y0 + 1.25, top + (deep / 2 - 0.4) * t - 0.1), back = d0 + (y1 - y0 + 0.1) / t, tail = top + back * t + 0.1, nose = y1 - 0.25 * (tail - y1) / (back - d0);
    // Clear of the hips: over one the slope is lower than the dormer's roof, and it would stand open behind.
    const free = Math.max(0, high[0].l / 2 - back - hw - 0.15), u = look.roof.form === 'hip' ? Math.max(-free, Math.min(free, wish)) : wish, proud = high.length !== 4 || high[0].f.out.dot(high[2].f.out) > -0.995 || look.roof.form === 'hip' && !free;
    kit.material = look.wall; f.panel(u - hw, u + hw, y0, y1, -d0);
    for (const s of [-1, 1]) kit.tri(f.at(u + s * hw, y0, -d0), f.at(u + s * hw, y1, -d0), f.at(u + s * hw, tail, -back), f.at(s, 0, 0).sub(f.at(0, 0, 0)));
    // On a crooked plot or a short front the roof may still lie lower: the sides go down to it, and there is a back.
    if (proud) {
      for (const s of [-1, 1]) { const x = u + s * hw, out = f.at(s, 0, 0).sub(f.at(0, 0, 0)); kit.quad(f.at(x, top, -d0), f.at(x, y0, -d0), f.at(x, tail, -back), f.at(x, top, -back), out); }
      kit.quad(f.at(u - hw, top, -back), f.at(u + hw, top, -back), f.at(u + hw, tail, -back), f.at(u - hw, tail, -back), f.out.clone().negate());
    }
    kit.material = 'glass'; f.panel(u - 0.45, u + 0.45, y0 + 0.2, y1 - 0.12, -d0 + 0.05); if (detail === 0) { kit.material = 'white'; f.panel(u - 0.03, u + 0.03, y0 + 0.2, y1 - 0.12, -d0 + 0.07); }
    kit.material = look.roof.tile; const e = [f.at(u - hw - 0.15, nose, -d0 + 0.25), f.at(u + hw + 0.15, nose, -d0 + 0.25), f.at(u + hw + 0.15, tail, -back), f.at(u - hw - 0.15, tail, -back)] as const; kit.quad(...e, UP); if (detail === 0) kit.quad(...e, DOWN);
  }
  return top;
}
/** A stair of stone along the front of a farmhouse, up to the door of its first floor; on some a small tiled roof on posts over the landing. */
function outerStair(f: Facade, { u, side, porch }: NonNullable<Look['stair']>, y: number, up: number, foot: number, detail: Detail) {
  const { kit, at } = f, n = Math.max(3, Math.round((up - y) / 0.2)), rise = (up - y) / n, step = detail === 0 ? 1 : 4, half = 0.65, deep = 1.15, X = (a: number) => u + side * a, block = (a: number, b: number, top: number) => f.block(Math.min(X(a), X(b)), Math.max(X(a), X(b)), foot - 0.6, top, 0, deep);
  kit.material = 'rough'; block(-half, half, up);
  for (let i = 1; i < n; i += step) block(half + (i - 1) * STAIR, half + Math.min(n - 1, i - 1 + step) * STAIR, up - i * rise);
  if (!porch) return;
  const e = half + 0.2, a = up + 2.5, b = up + 2.15, d = deep + 0.25, q = [at(X(-e), a, 0), at(X(e), a, 0), at(X(e), b, d), at(X(-e), b, d)] as const;
  kit.material = 'tileOld'; kit.quad(...q, UP); kit.material = 'timber'; kit.quad(...q.map((p) => p.clone().setY(p.y - 0.06)) as [V3, V3, V3, V3], DOWN); f.panel(u - e, u + e, b - 0.12, b, d);
  for (const s of [-1, 1]) f.block(X(s * (half - 0.08)) - 0.07, X(s * (half - 0.08)) + 0.07, up, b, deep - 0.18, deep - 0.04);
}
/** The band of a party wall, seen only past the house beside it: its face, clear of the front of that house. */
function sheltered(s: Side, y0: number, y1: number, d: number) {
  const u = s.l / 2 - 0.03; if (u < 0.1) return;
  s.f.panel(-u, u, y0, y1, d);
}
/**
 * The same band round openings at any height, theirs given over the sea. Between them it goes up in one piece;
 * under and over one it is a plain face. Their frames and steps stand out over it. What lies in the ground has no faces.
 * `meets`: whether the band of the next wall takes it over at the left and the right corner, so that neither needs an end.
 */
function around(s: Side, holes: Hole[], wide: number, y0: number, y1: number, d: number, meets: readonly [boolean, boolean]) {
  const { kit, at, panel } = s.f, end = s.l / 2, left = -end - (meets[0] ? d : 0), right = end + (meets[1] ? d : 0);
  const piece = (from: number, to: number) => {
    if (to < from + 0.02) return;
    panel(from, to, y0, y1, d); kit.quad(at(from, y1, 0), at(to, y1, 0), at(to, y1, d), at(from, y1, d), UP);
    for (const [u, sign] of [[from, -1], [to, 1]]) if (!(meets[0] && u === left) && !(meets[1] && u === right)) kit.quad(at(u, y0, 0), at(u, y0, d), at(u, y1, d), at(u, y1, 0), at(sign, 0, 0).sub(at(0, 0, 0)));
  };
  // Openings one above another share a column.
  const columns: { from: number; to: number; holes: Hole[] }[] = [];
  for (const o of holes.filter((o) => o.y0 < y1 && o.y1 > y0).sort((p, q) => p.u - q.u)) {
    const from = Math.max(-end, o.u - o.half - wide), to = Math.min(end, o.u + o.half + wide), last = columns.at(-1);
    if (last && from < last.to) { last.to = Math.max(last.to, to); last.holes.push(o); } else columns.push({ from, to, holes: [o] });
  }
  let from = left;
  for (const c of columns) {
    piece(from, c.from); from = c.to;
    const ends = [...new Set([y0, y1, ...c.holes.flatMap((o) => [o.y0, o.y1])])].filter((y) => y >= y0 && y <= y1).sort((p, q) => p - q);
    for (let i = 1; i < ends.length; i++) if (ends[i] > ends[i - 1] + 0.005) {
      const m = (ends[i - 1] + ends[i]) / 2; let u = c.from;
      for (const o of c.holes) if (o.y0 < m && o.y1 > m) { if (o.u - o.half - wide > u + 0.02) panel(u, o.u - o.half - wide, ends[i - 1], ends[i], d); u = Math.max(u, o.u + o.half + wide); }
      if (c.to > u + 0.02) panel(u, c.to, ends[i - 1], ends[i], d);
    }
  }
  piece(from, right);
}

/** The comparison map and the house show the same open courtyard, measured to the inner walls. */
export function courtPlan(q: readonly P[]) {
  const lengths = q.map(([x, z], i) => Math.hypot(q[(i + 1) % 4][0] - x, q[(i + 1) % 4][1] - z) || 1e-6);
  const w = Math.min(lengths[0], lengths[2]), d = Math.min(lengths[1], lengths[3]);
  const wing = clamp(Math.min(w, d) * 0.3, 2.4, 5), s = wing / w, t = wing / d;
  return { wing, s, t, inner: part(q, s, t, 1 - s, 1 - t) };
}

/** Rooms round an open court. In 1185 some houses retain the earlier courtyard and inward slopes. */
function court(kit: MeshKit, h: House, q: P[], look: Look, detail: Detail, moorish: boolean) {
  const { wing, s, t, inner } = courtPlan(q);
  const sides = sidesOf(kit, q, h.turn, h.joined), r = (n: number) => dice(h.seed, n), top = h.floor + look.floors.reduce((a, b) => a + b, 0), levels = look.floors.map((_, i) => h.floor + look.floors.slice(0, i).reduce((a, b) => a + b, 0));
  const pitch = moorish ? Math.min(look.roof.pitch, (top - h.floor - 2.35) / wing) : look.roof.pitch, flat = look.roof.form === 'flat', inwards = moorish, at = (p: P, y: number) => v3(p[0], y, p[1]);
  // Bare stones under the floor on a slope, as under the other houses of the time (raise()).
  const bare = look.below && h.floor - (h.foot - 1) > 1.3 ? look.below : undefined;
  for (const o of sides) {
    if (bare) { kit.material = bare; o.f.panel(-o.l / 2, o.l / 2, h.foot - 1, h.floor, 0); }
    kit.material = look.wall;
    const rows = o.party || detail === 2 ? [] : levels.map((y, i) => [y, fit(look, o, i)] as const);
    if (detail > 0 || !rows.some(([, g]) => g.length)) o.f.panel(-o.l / 2, o.l / 2, bare ? h.floor : h.foot - 1, top, 0); else if (!bare) o.f.panel(-o.l / 2, o.l / 2, h.foot - 1, h.floor, 0);
    if (detail === 0 && !rows.some(([, g]) => g.length)) continue;
    for (const [i, [y, g]] of rows.entries()) row(o.f, o.l, y, y, y + look.floors[i], g, look.wall, look, detail, false);
  }
  if (detail === 0) {
    const based = (o: Side) => look.baseRound || look.generatedWindows || (o.face !== 'back' && !o.party);
    if (look.base) for (const [k, o] of sides.entries()) if (based(o)) {
      kit.material = look.base[0];
      if (o.party) { sheltered(o, bare && bare !== look.base[0] ? h.floor : h.foot - 1, h.floor + look.base[1], 0.03); continue; }
      const holes = fit(look, o, 0).map((g) => ({ ...g, y0: h.floor + g.y0, y1: h.floor + g.y1 + (g.rise ?? 0) }));
      around(o, holes, 0, bare && bare !== look.base[0] ? h.floor : h.foot - 1, h.floor + look.base[1], 0.03, [3, 1].map((n) => sides[(k + n) % 4]).map((q) => !q.party && !!based(q)) as [boolean, boolean]);
    }
    const doors = fit(look, sides[0], 0); kit.material = 'stoneOld'; for (const o of doors) if (o.pane === 'door' || o.pane === 'halfdoor') doorstep(sides[0], o, h.floor + 0.02, look, doors);
  }
  // the roof: rings round the court
  const narrow = Math.min(...inner.map((p,i)=>at(p,0).distanceTo(at(inner[(i+1)%4],0))));
  const walk = moorish ? 0.35 : look.early ? Math.min(1.15,narrow*.23) : 1.15, rise = inwards ? wing * pitch : wing * pitch / 2, eaves = flat ? top : top;
  const form = look.formEarly;
  const flush = (i: number)=>sides[i].party || form?.range?.end===i;
  const ring = (g: number, y: number, from: readonly P[]) =>
    grown(from, sides.map((_,i)=>g>0 && flush(i) ? 0 : g)).map(p=>at(p,y));
  const tiled: V3[][] = [];
  const band = (a: V3[], b: V3[], m: string, down = false, outer = false) => {
    kit.material = m;
    for (let i=0;i<4;i++) {
      if (outer && form && flush(i)) continue;
      const j = (i+1)%4;
      if (detail || down || flat || !/^tile/.test(m)) { kit.quad(a[i],a[j],b[j],b[i],down ? DOWN : UP); continue; }
      const face = [a[i],a[j],b[j],b[i]];
      layTiles(kit,[face]); tiled.push(face);
    }
  };
  const eye = ring(-walk, 0, inner), low = flat ? top - 0.05 : inwards ? top - rise - walk * pitch : eaves - walk * pitch, hole = eye.map((p) => p.clone().setY(low)), under = (g: number) => (inwards ? top - rise - 0.08 : top) - g;
  if (flat) band(ring(0, top, q), hole, look.roof.tile);
  else if (inwards) band(ring(0.02, top, q), hole, look.roof.tile);
  else { const o = look.roof.over; band(ring(o, eaves + 0.08 - o * pitch, q), part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), look.roof.tile); band(part(q, s / 2, t / 2, 1 - s / 2, 1 - t / 2).map((p) => at(p, eaves + rise + 0.08)), hole, look.roof.tile); if (detail < 2) { const a = ring(o, eaves + 0.08 - o * pitch, q), b = ring(0, eaves, q); band(a, b, 'timber', true, true); } }
  if (look.roofCaps && tiled.length) capRoof(kit,tiled,q.map((p): P => { const c = at(p,0); return [c.x,c.z]; }),sides,look.roof.tile);
  if (!detail && look.early && !flat) {
    if (look.early===1000) {
      // The inward slope meets a high street wall. Keep the exposed tile edge thin.
      kit.material = look.roof.tile;
      for (const [i,{f,l}] of sides.entries()) if (!flush(i))
        f.block(-l/2,l/2,top-.085,top,-.02,.04);
    } else {
      const lip = ring(look.roof.over,eaves+.08-look.roof.over*pitch,q);
      for (const [i,o] of sides.entries()) if (!flush(i) && street(o))
        coverTiles(kit,lip[i],lip[(i+1)%4],o.f.out,pitch,look.roof.tile);
    }
  }
  if (detail < 2) band(hole, inner.map((p) => at(p, under(0))), look.wall, true);
  if (form?.range) {
    const crest = inwards ? top : top+rise+.08;
    courtRange(kit,form.range,q.map(p=>at(p,top)),inner.map(p=>at(p,under(0))),s,
      crest,pitch,look.roof.tile,look.wall,detail,look.roofCaps);
  }
  if (form?.porch && detail<2) yardPorch(kit,inner.map(p=>at(p,under(0))),under(0),h.floor,look.roof.tile,detail,look.roofCaps);
  // the court: its walls, what holds up the eaves, and what is on its ground
  kit.material = look.wall;
  const yard = sidesOf(kit, [...inner].reverse(), h.turn, undefined), bottom = detail === 2 ? low - 0.03 : h.floor;
  if (detail < 2) for (const [i, o] of yard.entries()) {
    // With the reversed inner circuit, side 2 is behind the street entrance.
    // Offset its opening where possible. Keep a passage to the room opposite.
    const inwardEntry = look.early===1000 && i===2;
    const doors: Hole[] = o.l < 1.6 ? [] : across(o.l, Math.max(1, Math.round(o.l / 3)), (k, u) => {
      const required = look.early && k===0 && (i===0 || i===2);
      if (!required && r(60+i*4+k)>=.75) return null;
      const half = Math.min(moorish && k===0 && !inwardEntry ? .7 : .45, o.l/2-.3);
      if (inwardEntry && !k) {
        const shift = Math.min(.52, o.l/2+u-half-.18);
        u += (u===0 && r(187)<.5 ? 1 : -1)*Math.max(0,shift);
      }
      const flat = look.early===1000 && (inwardEntry || i%2===1);
      return { u, half, y0:0, y1:flat ? 1.95 : moorish ? 1.7 : 2.1, rise:moorish && !flat ? .4 : 0,
        pane:r(70+i+k)<.4 ? 'door' : 'dark' };
    }).filter(g=>Math.abs(g.u)+g.half<o.l/2-.1 && g.y1+(g.rise ?? 0)<under(.1)-h.floor);
    if (detail === 1) o.f.panel(-o.l / 2, o.l / 2, bottom, under(0), 0);
    row(o.f, o.l, h.floor, h.floor, under(0), doors, look.wall, { ...look, deep: 0.2 }, detail, true);
  }
  const floor = inner.map((p) => at(p, bottom + 0.03)); kit.material = moorish ? 'earth' : 'paving'; kit.quad(floor[0], floor[1], floor[2], floor[3], UP);
  if (detail > 0) return;
  if (!moorish) {
    kit.material = 'stoneOld';
    for (let i = 0; i < 4; i++) { const a = eye[i], b = eye[(i + 1) % 4], n = Math.max(1, Math.round(a.distanceTo(b) / 2.4)); for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / n); turned(kit, p.x, p.z, [[0.2, h.floor], [0.2, h.floor + 0.15], [0.15, h.floor + 0.2], [0.13, low - 0.25], [0.22, low - 0.12], [0.22, low + 0.02]], 6); } }
    if (look.early) return basin(kit,eye,h.floor,look.early===650,r);
    const pool = part(inner, 0.32, 0.32, 0.68, 0.68), rim = grown(pool, [0.2, 0.2, 0.2, 0.2]); kit.material = 'stone'; kit.loft(rim.map((p) => at(p, h.floor)), rim.map((p) => at(p, h.floor + 0.16)), [false, true]); kit.material = 'water'; const c = pool.map((p) => at(p, h.floor + 0.18)); kit.quad(c[0], c[1], c[2], c[3], UP);
  } else {
    if (look.early===1000) return pavedCourt(kit,floor,r);
    const paved = inner.map((p, i) => at(lerp(p, inner[(i + 2) % 4], 0.22), h.floor + 0.07)); kit.material = 'paving'; band(inner.map((p) => at(p, h.floor + 0.07)), paved, 'paving');
    const [x, z] = lerp(inner[0], inner[2], mix(0.4, 0.6, r(80))); if (r(81) < 0.7) { kit.material = 'timber'; turned(kit, x, z, [[0.09, h.floor], [0.06, h.floor + 1.6]], 4); kit.material = 'leaf'; turned(kit, x, z, [[0.2, h.floor + 1.1], [0.95, h.floor + 1.9], [0.75, h.floor + 2.7], [0, h.floor + 3.2]], 6, 0.4); }
  }
}

/**
 * A house at a corner, or between two streets, has as many fronts as it has streets (House.open): on each the same axes, storeys, windows and balconies as on the first,
 * and shops where that has them. The house is entered by the first. Before 1560 such a side is plainer: windows above, fewer than in front, and slits below.
 */
export function faced(look: Look, h: House, style: Style): Look {
  if (!h.open?.length || style === 'andalusi') return look; // (an Andalusi house is blank to every street but for its door)
  const old = style === 'roman' || style === 'medieval', a = h.turn * Math.PI / 180, beside = !old && look.roof.form !== 'flat' && h.open.some((o) => { const r = h.outline, k = typeof o === 'number' ? o : o[0]; if (!r) return k !== 2; const p = r[k], q = r[(k + 1) % r.length]; return (-(q[1] - p[1]) * Math.sin(a) - (q[0] - p[0]) * Math.cos(a)) / Math.hypot(q[0] - p[0], q[1] - p[1]) > -0.6; });
  return {
    ...look, roof: beside && !look.observedGable && !look.oculi && !look.end ? { ...look.roof, form: 'hip' } : look.roof,
    holes(s, i, l) {
      if (!s.open || s.first || look.end === s.face) return look.holes(s, i, l); // preserve the observed gable
      const all = look.holes({ ...s, face: 'front' }, i, l); if (!old) return all;
      if (i > 0) return all.filter((_, k) => dice(h.seed, 110 + k + i * 9) < 0.7);
      return l > 4 ? [{ u: l * (dice(h.seed, 109) - 0.5) * 0.5, half: 0.22, y0: 1.6, y1: 2.1, pane: 'dark' }] : [];
    },
  };
}
/** What a house is made from: its plan, its looks, and how much of a deep plot its front part takes. */
const rearStoreys = (h: House) => Math.max(1, h.floors - 1 - (dice(h.seed, 99) < 0.4 ? 1 : 0));
/** Derive both volumes from the same boundary. Keep the existing opening
 * generator on exposed walls, with no second street door at the internal join. */
function earlyWings(h: House, ring: P[], look: Look) {
  if (look.splitVolumes) return look.splitVolumes(ring,look);
  const form = look.formEarly, rear = form?.rear;
  if (!rear) return;
  const rooms = look.holes;
  const front: Look = { ...look, roof:{ ...look.roof, flushEnd:2 },
    holes: (side,i,l)=>side.edge===2 ? [] : rooms(side,i,l) };
  const floors = look.floors.slice(0,rear.storeys);
  const last = floors.length-1;
  const height = floors.reduce((a,b)=>a+b,0);
  const clearance = Math.max(0,...(h.land?.slice(1).flat() ?? []))+.72;
  floors[last] = Math.max(last ? 2.26 : 2.59, floors[last]+Math.max(-rear.drop,clearance-height));
  const back: Look = {
    ...look, floors, room:0, door:undefined,
    roof: { ...look.roof, form:rear.roof, shedBack:rear.roof==='shed', flushEnd:0, over:.23,
      tile:form.use==='converted' || form.use==='farm' ? 'tileOld' : look.roof.tile },
    holes: (side,i,l)=>side.edge===0 ? [] : rooms(side,i,l)
  };
  return [
    {ring:part(ring,0,0,1,rear.at),look:front},
    {ring:part(ring,0,rear.at,1,1),look:back},
  ];
}

function clearRow(row: Hole[], touching: AdjoiningRoof[], base: number, l: number, wide: number) {
  return row.filter(o=>touching.every(r=>base+o.y0-wide>=r.top ||
    o.u+l/2+o.half+wide<=r.start || o.u+l/2-o.half-wide>=r.end));
}

function clearAdjoining(look: Look, floor: number, roofs: AdjoiningRoof[]): Look {
  const { holes, floors, wide } = look;
  return { ...look, adjoiningBelow:roofs.filter(r=>r.below), holes(s,i,l) {
    let row = holes(s,i,l);
    const touching = roofs.filter(r=>r.edge===s.edge);
    if (!touching.length) return row;
    const entry = touching.find(r=>r.entry!=null)?.entry;
    if (i===0 && s.edge===0 && entry!=null) {
      const door = row.find(o=>o.pane==='door');
      if (door) {
        row = row.filter(o=>o!==door && Math.abs(o.u-entry)>o.half+door.half+2*wide);
        row = [...row,{...door,u:entry}].sort((a,b)=>a.u-b.u);
      }
    }
    const base = floors.slice(0,i).reduce((a,b)=>a+b,floor);
    return clearRow(row,touching,base,l,wide);
  }};
}

/** Windows and side doors the house next door covers. The street door stays: without it one could not tell the way in. */
/** Openings of the general rule. What the module of a street or a house has set or altered is no guess, and a neighbour's wall does not take it away. */
const guessed = new WeakSet<Hole>();
/** Houses whose own windows go as well: by the laser of 2024 the neighbour stands against that wall without a gap and higher than they do (ticket 1088). 2780, 2852, 5404, 1444, 4457. */
const walledUp = new Set([331883425, 1731631814, 1132582135, 723153458, 1100533983]);
function clearBeside(look: Look, floor: number, roofs: AdjoiningRoof[], seed: number): Look {
  const { holes, floors, wide } = look;
  return { ...look, adjoiningBelow: [...look.adjoiningBelow ?? [], ...roofs.filter(r => r.below)], holes(s, i, l) {
    const row = holes(s, i, l), touching = roofs.filter(r => r.edge === s.edge);
    if (!touching.length || !row.length) return row;
    const clear = new Set(clearRow(row, touching, floors.slice(0, i).reduce((a, b) => a + b, floor), l, wide));
    return row.filter(o => clear.has(o) || !guessed.has(o) && !walledUp.has(seed) || s.first && i === 0 && o.pane === 'door');
  } };
}

/** Where the first level of a building stands over a lower one (RoofPart.over), its wall has no windows down to that roof. */
function clearOver(look: Look, floor: number): Look {
  const { holes, floors, wide } = look;
  return { ...look, holes(s, i, l) {
    const row = holes(s, i, l), low = s.above;
    return low == null ? row : row.filter(o => floors.slice(0, i).reduce((a, b) => a + b, floor) + o.y0 - wide >= low + .25);
  } };
}

function plan(h: House, year: number, ground?: Ground) {
  ground = byTheSquare(h.seed, year, ground);
  const at = settledFloor(h); if (at === undefined) return planAt(h, year, ground);
  // its storeys and openings are those of the floor they were settled at; the top storey takes up the few centimetres between
  const result = planAt({ ...h, floor: at }, year, ground), { floors } = result.look;
  return { ...result, look: { ...result.look, floors: floors.map((v, i) => i === floors.length - 1 ? v + at - h.floor : v) } };
}
function planAt(h: House, year: number, ground?: Ground) {
  const result = housePlan(h,year,ground), avental = aventalRows(h,year);
  if (avental) result.look={...result.look,avental};
  const yard = year===2026 ? yardBeside(h) : [];
  if (h.onWall) result.look=clearBeside(result.look,h.floor,h.onWall,h.seed);
  if (year>=1934 && (h.beside || yard.length)) result.look=clearBeside(result.look,h.floor,[...h.beside ?? [],...yard],h.seed);
  if (roofParts(h,year)?.[0]?.over) result.look=clearOver(result.look,h.floor);
  if(year===2026)result.look=bankLook(h,coutinhos(h,result.look));
  // A roof surveyed in a street module or in the slice itself ends flush with the walls too.
  if (year===2026 && h.eaves && h.outline && !result.look.openEaves && result.look.tileLip==null && !result.look.mansard && (result.look.roof.compound || result.look.roof.planes))
    result.look={...result.look,openEaves:{outline:h.outline,free:h.eaves}};
  if (year===2026) result.look=flushTiles(h,result.look);
  // The parapets seen on the photograph of 2024 are listed; one guessed from the year gives way to the tiles.
  if (year===2026 && h.eaves && result.look.parapet===true)
    result.look={...result.look,parapet:false,roof:{...result.look.roof,over:Math.max(result.look.roof.over,.34)}};
  if(year>=1701 && h.seed===CORREIOS_COURT){
    // Its side to the court of the Correios-Mores is drawn with that house.
    const {look}=result;
    result.look={...look,holes:(s,i,l)=>s.edge===2?[]:look.holes(s,i,l)};
  }
  if(year===2026 && h.seed===TRABUQUETE)result.look={...result.look,sideBase:{...result.look.sideBase,...TRABUQUETE_BASE},avental:TRABUQUETE_AVENTAL};
  // The street's coloured plinth of the house next door does not turn into that court.
  if(year>=1701 && h.seed===CORREIOS_NEXT)result.look={...result.look,sideBase:{...result.look.sideBase,2:{...result.look.sideBase?.[2],plinth:result.look.wall} as NonNullable<Look['sideBase']>[number]}};
  if (year===2026 && h.seed===1906436825) result.look=olaioGate(h,result.look);
  if (year===2026 && (h.seed===856931118 || h.seed===1058406124 || h.seed===175176132)) result.look=esteirinhasLook(h,result.look);
  if (year===2026 && h.seed===1231787962 && h.front?.profile?.eaves===31.03 && h.adjoining) {
    const look=clearAdjoining(result.look,h.floor,h.adjoining);
    return {...result,look:{...look,holes(s:Side,i:number,l:number) {
      const row=look.holes(s,i,l);
      return s.edge===0 && i===0 ? row.map(o=>o.u<0 ? {...o,u:o.u+.17,half:o.half-.17} : o) : row;
    }}};
  }
  if(year===2026 && h.seed===778092069 && h.front?.profile?.eaves===34.49){
    // At 6686 the eaves of 7977 reach 23.69 m under the rear window.
    const {look}=result;
    result.look={...look,holes(s,i,l){
      const row=look.holes(s,i,l);
      return s.edge===2 && i===1 ? row.map(o=>({...o,y0:1.45})) : row;
    }};
  }
  if(year===2026 && h.front?.profile)result.look=esperancaLook(h,result.look);
  if(year===2026)result.look=magalhaesFront(h,result.look);
  result.look=lipOfTwo(h,madalenaWall(h,result.look,year),year);
  if(year===2026)result.look=canoFront(h,result.look);
  if(year===2026)result.look=santoAntonio556(h,result.look,ground);
  if(year===2026)result.look=santoAntonio577(h,result.look,ground);
  if(year===2026 && comba595Seeds.has(h.seed))result.look=santaComba595(h,result.look);
  if(year===2026)result.look=voltaFront(h,result.look);
  if(year===2026)result.look=pintoPairFront(h,result.look);
  if(year===2026)result.look=magalhaes532Front(h,result.look);
  if(year===2026)result.look=conimbriga541Front(h,result.look);
  if(year===2026)result.look=santana605Front(h,result.look);
  if(year===2026)result.look=sousa608Front(h,result.look);
  if(year===2026)result.look=teresa615Front(h,result.look);
  if(year===2026)result.look=pina600Front(h,result.look);
  if(year===2026)result.look=conchada588Front(h,result.look);
  if(year===2026)result.look=hodart610Front(h,result.look);
  if(year===2026)result.look=coelho622Front(h,result.look);
  if(year===2026)result.look=rosas620Front(h,result.look);
  if(year===2026)result.look=simoes659Front(h,result.look);
  if(year===2026)result.look=alpoes674Front(h,result.look);
  if(year===2026)result.look=campos668Front(h,result.look);
  if(year===2026)result.look=cumeada670Front(h,result.look);
  if(year===2026)result.look=bras689Front(h,result.look);
  if(year===2026)result.look=joao692Front(h,result.look);
  if(year===2026)result.look=coelhoFront(h,junqueiroFront(h,deus611Front(h,mouraFront(h,result.look))));
  if(year===2026)result.look=parreirasEnd(h,result.look);
  if(year===2026)result.look=borgesOriel(h,seVelha2026(h,result.look),year);
  if(year===2026 && h.seed===859548528 && h.front?.profile?.eaves===38.18 && h.front.sides?.[2] && h.outline?.length===6)
    return {...result,look:houseByFirstPasso(h,result.look)};
  if (year===2026 && h.front?.profile) result.look=isabelThresholds(h,result.look);
  if (year===2026 && h.front?.profile) result.look=terraceOpenings(h,result.look);
  if (year===2026 && h.front?.profile) result.look=esteireirosLook(h,result.look);
  if (year===2026 && h.front?.profile) result.look=ruaEsteireirosOpenings(h,result.look);
  if (year===2026 && h.front?.profile) result.look=sotaOpenings(h,result.look);
  if (year===2026 && h.front?.profile) result.look=storeFront(h,result.look);
  if (year===2026 && h.front?.profile) result.look=cabreiraRear(h,result.look);
  if (year===2026 && h.seed===864388281 && h.front?.setbackDepth===.87) {
    // At Praça do Comércio the hoods belong to the two front bays only.
    // The full width of the last rear light clears 4922 above 35.08 m.
    const {look}=result;
    return {...result,look:{...look,holes(s:Side,i:number,l:number) {
      const row=look.holes(s,i,l);
      if (s.edge===3) return row.map(o=>({...o,hood:false}));
      if (s.edge!==2) return row;
      if (i!==4) return [];
      const base=h.floor+look.floors.slice(0,i).reduce((a,b)=>a+b,0);
      return row.filter(o=>o.u>0).map(o=>({...o,y0:35.21-base,y1:35.80-base}));
    }}};
  }
  if (year===2026 && h.seed===494020148 && h.front?.tiers?.[0].measured) {
    // Azeiteiras 258. The back door stands above the street datum.
    // At the broad sloping return the uphill jamb sets the threshold.
    const look=h.adjoining ? clearAdjoining(result.look,h.floor,h.adjoining) : result.look;
    return {...result,look:{...look,holes(s:Side,i:number,l:number) {
      const row=look.holes(s,i,l);
      if (i || (s.edge!==6 && s.edge!==10)) return row;
      return row.map(o=>{
        if (!isDoor(o)) return o;
        const sill=Math.max(o.y0,s.edge===6 ? .27 : 0,...[-1,0,1].map(sign=>{
          const p=s.f.at(o.u+sign*o.half,0,.03);
          return (look.land?.(p.x,p.z) ?? 0)+.09;
        }));
        return {...o,y0:sill,y1:Math.min(look.floors[0]-.22,o.y1+sill-o.y0),raisedEntry:true,surveyedEntry:true};
      });
    }}};
  }
  if (year===2026 && h.seed===863226222 && h.front?.profile?.measured && h.front.profile.eaves===45.39) {
    // Pinto de Abreu. Only the third row meets the eave on the oblique return.
    const {holes}=result.look;
    return {...result,look:{...result.look,holes(s:Side,i:number,l:number) {
      const row=holes(s,i,l);
      if (s.edge!==2 || i!==2 || Math.abs(l-1.487)>.002 || row.length!==1) return row;
      return [{...row[0],u:-.18}];
    }}};
  }
  if (year===2026 && h.seed===370369663 && h.front?.profile?.measured && h.front.wall==='red') {
    // CMC inventory, Fernandes Tomás 31–33. The sashes share a central stone jamb.
    const {holes,wide}=result.look;
    return {...result,look:{...result.look,holes(s:Side,i:number,l:number) {
      const row=holes(s,i,l);
      if (s.edge!==0 || !i || row.length!==2) return row;
      // fit() requires at least 2 cm between trim envelopes.
      return row.map(o=>({...o,u:Math.sign(o.u)*(o.half+wide+.015)}));
    }}};
  }
  if (year!==2026 || !h.adjoining) return result;
  return {...result,look:clearAdjoining(result.look,h.floor,h.adjoining)};
}

function outlineOf(h: House): P[] {
  const a = h.turn * Math.PI / 180, ox = Math.sin(a), oz = -Math.cos(a), at = (u: number, v: number): P => [h.at[0] + oz * u - ox * v, h.at[1] - ox * u - oz * v];
  return h.outline ? h.outline.slice() as P[] : [at(-h.w / 2, 0), at(h.w / 2, 0), at(h.w / 2, h.d), at(-h.w / 2, h.d)];
}

/** A free house that runs far back from its street. Its ridge goes along it: of 99 such houses measured by the
 * survey of 2024 (22 m deep or more, half as deep again as wide) 89 have it so. Along the street it would stand as
 * high as the house is deep. Houses in a row keep theirs: most of those have the ridge along the street. */
function deepAndFree(h: House, ring: readonly P[]) {
  if (h.front || h.lidar || h.joined?.some(Boolean)) return false;
  const [[ax, az], [bx, bz]] = ring, l = Math.hypot(bx - ax, bz - az) || 1, x = (bx - ax) / l, z = (bz - az) / l;
  const span = (to: (p: P) => number) => { const all = ring.map(to); return Math.max(...all) - Math.min(...all); };
  const wide = span((p) => p[0] * x + p[1] * z), deep = span((p) => p[1] * x - p[0] * z);
  return deep >= 22 && deep >= wide * 1.5;
}

/** Render a library prototype without applying city-specific dates or survey overrides. */
export function drawHouseBody(kit: MeshKit, h: House, look: Look, detail: Detail, inward: boolean) {
  const ring = outlineOf(h);
  if (ring.length === 4 && Math.min(h.w, h.d) >= 7.5 && (h.kind === 'domus' || h.kind === 'court')) {
    court(kit, h, ring, look, detail, inward);
  } else {
    raise(kit, h, ring, h.floor, h.foot, look, detail);
  }
}

function housePlan(h: House, year: number, ground?: Ground) {
  const ring = outlineOf(h), style = styleOf(h, year), four = ring.length === 4;
  const builder = houseBuilder(h, year, style);
  let look = builder === 'hall' ? hall(h) : builder === 'pavilion' ? pavilion(h)
    : houseLook(profiles[style], h, featuresOf(h, year, style), ground);
  // the halls and the pavilions have looks of their own
  if (builder && !look.roofCaps && featuresOf(h, year, style).roofCaps) look = { ...look, roofCaps: true };
  if ((year === 1185 && h.plot1000) || (year === 1500 && h.plot1185 && h.kind === 'court')) {
    // Even the halves share the parent's footing. An undivided courtyard retains its
    // inward roof and lower storey, with openings and timberwork from the new frontage.
    if (h.plot1000) look.base = courtyardBase(h.plot1000.seed, !!h.plot1000.from650);
    if (h.kind === 'court') {
      const earlier = houseLook(profiles.andalusi, h, featuresOf(h, year, 'andalusi'));
      look.floors = [earlier.floors[0], ...look.floors.slice(1)];
      look.roof = { ...earlier.roof, tile: look.roof.tile };
    }
  }
  look = dressed(look, h, year, doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w));
  if (year === 2026 && !look.eavesDrop && REAR_EAVES[h.seed]) look = { ...look, eavesDrop: REAR_EAVES[h.seed] };
  if (!isHall(h, year) && !isPavilion(h, year)) look = faced(look, h, style);
  look = raisedOnPosts(besideCasaMedieval(numberEight(twoFaced(look, h, year, ring, landBy(h)), h, year), h, year), h, year);
  if (year===2026 && (h.seed===342476400 || h.seed===1980124489))
    look=colegioStreet(h,look,landBy(h));
  if (look.roof.form === 'eaves' && deepAndFree(h, ring)) look = { ...look, roof: { ...look.roof, form: 'gable' } };
  look.generatedWindows = !h.front && !h.streetWalls?.length;
  if (year>=1934 || h.onWall) { const guess=look.holes; look={...look,holes:(s,i,l)=>{ const row=guess(s,i,l); for (const o of row) guessed.add(o); return row; }}; }
  // Reverse sides of the surveyed Montarroio party walls. Never hide a
  // documented opening. The short wall at 7050 has under 14 cm clearance.
  if (year===2026 && look.generatedWindows && (h.seed===1398901682 || h.seed===356170477 ||
      h.seed===1594920082 || h.seed===290631167)) {
    const {holes,wide,floors}=look;
    look.holes=(s,i,l)=>{
      const row=holes(s,i,l), k=s.edge;
      if (k===undefined || !ring[k]) return row;
      const [x,z]=ring[k], [b,c]=ring[(k+1)%ring.length];
      // Opposite faces of Beco 5898 and Rua Particular 7332. Retain
      // any storeys that clear the respective roof entirely.
      if (h.seed===1594920082 || h.seed===290631167) {
        const shared=h.seed===1594920082
          ? k===3 && x===-248.9 && z===-306.7 && b===-244.8 && c===-316.3
          : k===2 && x===-206.9 && z===-352.3 && b===-210.1 && c===-359.1;
        if (!shared) return row;
        const level=floors.slice(0,i).reduce((a,v)=>a+v,h.floor);
        return row.filter(o=>level+o.y0-wide>=(h.seed===1594920082 ? 41.11 : 53.55));
      }
      if (h.seed===1398901682) return k===2 && x===-208.7 && z===-324.9 && b===-212.4 && c===-325.8 ? [] : row;
      if (!(k===2 && x===-149.9 && z===-355.5 && b===-140.3 && c===-355 ||
            k===4 && x===-140.8 && z===-353.2 && b===-134.8 && c===-352.7)) return row;
      // The roof of 3780 is a gable. Check both jambs and the ridge
      // between them, leaving clear windows above the adjoining tiles.
      const base=floors.slice(0,i).reduce((a,v)=>a+v,h.floor);
      return row.flatMap(o=>{
        const at=(u:number)=>{
          const dx=x+(b-x)*(u/l+.5)+150.8, dz=z+(c-z)*(u/l+.5)+347.7;
          return [.2875*dx+.018*dz+61.21,-.282*dx-.0284*dz+65.29];
        };
        const left=at(o.u-o.half-wide),right=at(o.u+o.half+wide);
        const top=Math.min(Math.max(left[0],right[0]),Math.max(left[1],right[1]),63.32);
        if (base+o.y0-wide<top) return [];
        // The middle balcony slab extends into the roof. Keep the opening
        // above the tiles with the sill of the neighbouring windows.
        if (k===2 && o.balcony && base-.12<top)
          return [{...o,balcony:undefined,rail:undefined,y0:.95}];
        return [o];
      });
    };
  }
  if (look.generatedWindows && !h.lidar && !h.courts && (year===100 || year===650 || year===1000)) {
    look.early = year;
    if (year===1000) look.wall = pick(['limeFaint','limeSand','white','plaster','wall','limeCream','limeWarm'],h.seed);
    const form = earlyForm(h,year,i=>dice(h.seed,i));
    if (form) {
      look.formEarly = form;
      const { means, use } = form;
      const heights = look.floors.slice();
      const last = heights.length-1;
      // Preserve the trading floor, including its stepped thresholds. A
      // modest upstairs room can be lower than a full reception room.
      const change = means==='substantial' ? .34 : means==='modest' ? -.23 : 0;
      heights[last] = Math.max(last ? 2.35 : year===1000 ? 2.63 : 3.32, heights[last]+change);
      if (use==='workshop' && last) {
        heights[0] += .2;
        // A light above the wide opening of an uphill shop (Correia, p.105).
        // Keep the doorway and any adjacent domestic bays on their old axes.
        if (form.grade>.65) {
          const rooms = look.holes;
          look.holes = (side,i,l)=>{
            const row = rooms(side,i,l);
            if (!side.first || i!==1) return row;
            const shops = rooms(side,0,l).filter(o=>o.pane==='taberna');
            const rest = row.filter(o=>!shops.some(b=>Math.abs(b.u-o.u)<.01));
            return rest.concat(shops.map(b=>({u:b.u,half:Math.min(.5,b.half*.58),
              y0:.62,y1:1.28,pane:'dark' as const}))).sort((a,b)=>a.u-b.u);
          };
        }
      }
      if (use==='cookshop') heights[0] += .36;
      look.floors = heights;
      look.roof = { ...look.roof, form:form.roof, pitch:form.pitch,
        over:means==='substantial' ? .47 : means==='modest' ? .26 : look.roof.over };
      if (use==='farm') look.base = ['rough',.64];
      if (use==='residence' && year===100 && means==='substantial') look.base = ['red',1.08];
      if (use==='converted' && means==='modest') look.wall = 'limeWarm';
    }
  }
  const flight = flightRoof(h,year);
  if (flight) {
    look = { ...look, flight, dormer:false, chimneys:0 };
    if (flight.eaves!=null && flight.pitch!=null) {
      // The long row turns onto edge four. The single Comércio dormer faces edge zero.
      const height=flight.eaves-h.floor, original=look.floors.reduce((a,b)=>a+b,0);
      look = { ...look, floors:look.floors.map(f=>f*height/original),
        roof:{...look.roof,form:flight.parallelEaves?'eaves':'hip',
          hipEdges:flight.parallelEaves?undefined:[0,1,4],pitch:flight.pitch,rise:2.65} };
    }
  }
  if (year===2026 && h.streetWalls) {
    // Keep the surveyed roof and the unobserved returns. Do not superimpose a
    // second, procedural set of projecting decoration on the street elevation.
    const paint = h.streetWalls.find(v=>v.volume===0)?.walls[0]?.wall ?? look.wall;
    look = { ...look, streetGround:ground, wall:paint, low:paint, topWall:undefined, jetty:0, setback:false,
      belts:undefined, corners:undefined, cornice:undefined, parapet:false, dormer:false, chimneys:0 };
  }
  if (h.land && !look.terrace && (style === 'modest' || style === 'iron' || style === 'villa' || style === 'block')) look.lower = true;
  if (h.belowStreet) look.belowStreet = true;
  if (h.land) { look.land = landByTheSquare(h.seed, year, h.floor, landBy(h), ground); look.door = doorOf(h, year, h.outline ? Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) : h.w); look.room = h.room; if (entryAt(h.front, year, h.w) != null) look.seenDoors = h.front?.pavementDoors ? 'pavement' : true; look.levelHeads = h.front?.levelHeads; }
  if (h.fitEntry && ground) {
    look.fitEntry=true;
    look.land=(x,z)=>ground(x,z)-h.floor;
    // At the deep shop on the inner bend the old parcel climbs the cliff.
    // Keep the rear eaves above it without lifting the threshold off the road.
    const rise=Math.max(...ring.slice(2).map(([x,z])=>ground(x,z)-h.floor));
    const extra=rise+1.35-look.floors.reduce((a,b)=>a+b,0);
    if(extra>0) look.floors=look.floors.map(f=>f+extra/look.floors.length);
  }
  const landing=year===2026 ? h.front?.gardenWall?.landing : undefined;
  if (landing!=null) {
    const land=look.land;
    look.land=(x,z)=>Math.max(landing-h.floor,land?.(x,z) ?? 0);
    look.lower=false;
  }
  if (year === 2026) look = salvador(h,look);
  if (year === 2026) look = loureiro(h,look);
  if (year === 2026) look = jacinto(h,look);
  if (year === 2026) look = norte(h,look);
  if (year === 2026) look = matematicaReturn(h,look);
  if (year === 2026) look = trindadeLook(h,look);
  if(year===2026 && h.seed===1641301041 && h.front?.ground==='dsdsd' && h.front.profile?.eaves===48.95) {
    // Fernandes Tomás 1–9, CMC inventory pp. 1–2. The rear lane climbs
    // three metres above the main threshold. Keep the low vent above it.
    const holes=look.holes;
    look={...look,floors:[4.67,3.04,2.96,48.95-h.floor-10.67],holes:(s,i,l)=>{
      const row=holes(s,i,l);
      if(s.edge===3 && !i)return row.map(o=>({...o,y0:3.72,y1:4.19,half:.34,colour:'iron'}));
      if(s.first && i===1 && row.length===3) {
        row[0]={...row[0],rail:[row[0].u-row[0].half-.39,row[2].u+row[2].half+.39]};
      }
      return row;
    }};
  }
  if (year === 2026) look = nova551(h,cristovao(h,look));
  if (year === 2026) look = baixoFront(h,look);
  if (year === 2026) look = inesFront(h,look);
  if (year === 2026) look = bacalhauFront(h,look);
  if (year === 2026) look = coelho1289(h,coutada565(h,loureiro623(h,adolfo619(h,castilho606(h,nicolau569(h,afonso584(h,valadim583(h,junqueiro533(h,venancio545(h,lopes531(h,jesus591(h,jesus591New(h,padreMelo580(h,figueira572(h,almeida562Yards(h,almeida562Far(h,almeida562East(h,almeida562(h,nova564(h,carrington526(h,vieira523(h,ruao514(h,manga1058(h,particular507(h,justa508(h,carmo505(h,almeida618(h,almeida604(h,almeida566(h,almeida549(h,figueiraFoz538(h,bandeira544(h,bandeira540(h,saragoca537(h,saragoca510(h,mendes518(h,machado529(h,forno534(h,constantino535(h,pais520(h,manuel512(h,castro479(h,flores483(h,ilha(h,look)))))))))))))))))))))))))))))))))))))))))))));
  if (year === 2026) look = narigao671(h,monteiro669(h,antero617(h,azevedo649(h,campos607(h,trindade609(h,queiros596(h,antero555(h,rosaFalcao530(h,montarroio506(h,look))))))))));
  if (year === 2026) look = antero602(h,look);
  if (year === 2026) look = herculano561(h,infante550(h,aveiro546(h,rosas568(h,beira548(h,milagre547(h,morDias519(h,carrington524(h,feitoria1442(h,look)))))))));
  if (year === 2026) look = lane552(h,look);
  if (year === 2026) look = bairro597(h,look,ground);
  if (year === 2026) look = fe586(h,look,ground);
  if (year === 2026) look = lagar575(h,look,ground);
  if (year >= 1913) look = neoarabe1107(h,look);
  if (year === 2026) look = sesnando1248(h,look);
  if (year === 2026) look = marnoco662(h,camilo651(h,machado613(h,campos559(h,look))));
  if (year === 2026) look = lousa553(h,look);
  if (year === 2026) look = dias517(h,look);
  if (year === 2026) look = raposo525(h,look);
  if (year === 2026) look = azevedo601(h,look);
  if (year === 2026) look = branquinho599(h,look);
  if (year === 2026) look = balbino576(h,look);
  if (year === 2026) look = santaComba567(h,look);
  if (year === 2026) look = marcoPreto1367(h,look);
  if (year === 2026) look = vasconcelos1237(h,look);
  if (year === 2026) look = herculano560(h,look);
  if (year === 2026) look = urbano574(h,look);
  if (year === 2026) look = henriques621(h,look);
  if (year === 2026) look = monteiro612(h,look);
  if (year === 2026) look = conchada582(h,look);
  if (year === 2026) look = conchada557(h,look);
  if (year === 2026) look = pita563(h,look);
  if (year === 2026) look = carmine1278(h,look);
  if (year === 2026) look = misericordia598(h,look);
  if (year === 2026) look = republica570(h,look);
  if (year === 2026 && !h.drawnAs) look = redHouse2026(h,republica1960(h,look,true));
  if (year === 2026) look = garrett590(h,look);
  if (year === 2026) look = tomar585(h,look);
  if (year === 2026) look = castelo573(h,look);
  if (year === 2026) look = melo616(h,look);
  if (year === 2026) look = guarda571(h,look);
  if (year === 2026) look = gulbenkian624(h,look);
  if (year === 2026) look = planchard589(h,look);
  if (year === 2026) look = augusto581(h,look);
  if (year === 2026) look = augustoStreet(h,look);
  if (year === 2026) look = augustoUpper(h,look);
  if (year === 2026) look = augustoLower(h,look);
  if (year === 2026) look = nicolau594(h,look);
  if (year === 2026) look = nicolau614(h,look);
  if (year === 2026) look = guilherme603(h,look);
  if (year === 2026) look = misericordia593(h,look);
  if (year === 2026) look = braganca1176(h,look);
  if (year === 2026) look = navarroVillas(h,look);
  if (year === 2026 && !h.drawnAs) look = nazareth223(h,look);
  if (year === 2026) look = casaArteNova(h,look);
  if (like1934(year, h.built)) look = year<1960 && year>=1912 ? annex1934(h,trade1934(h,school1934(h,saoJoaoSquare1934(h,feiraSouth1934(h,feira1934(h,saoJoao1934(h,erva1934(h,maio1934(h,look))))))))) : feira1934(h,saoJoao1934(h,erva1934(h,(year===1960 ? maio1960 : maio1934)(h,look))));
  look = museumSlope(h,borgesNorth(h,look,year),year);
  if (year === 1960) look = regras1960(h,look);
  if (year === 1960) look = navarro1960(h,seVelha1960(h,borges1960(h,comercio1960(h,largo1960(h,look)))));
  if (year === 1960 || h.drawnAs) look = bandeira1960(h,look);
  if (year === 1934 || year === 1960) look = vieiraVilla1960(h,look);
  if (year === 1960) look = carmona1960(h,look);
  if (year === 2026) look = corpoBacks(h,look);
  if (h.drawnAs) look = calcadaCorner1960(h,redHouse1960(h,republica1960(h,look)));
  if (year === 1873) look = feira1934(h,seVelha1873(h,look),1873);
  if (year === 1934) look = navarro1934(h,borges1960(h,look,1934));
  if (year === 1777) look = sansao1777(h,look);
  if (h.yard) look = yardDoor(h,look);
  if (year > 1700 && year < 1900) look = {...look,smallPanes:true};
  if (year > 1300 && year < 1700) look = meioSobrado(h,year,look);
  if (year === 2026 && !h.lidar) look = ilhaRoof(h,look);
  if (year===2026 && h.seed===2071192388) {
    // Castro Matoso 11D: a shop, a low storey, four rows of windows and a top storey a metre back behind a blind white
    // parapet. Heights: laser survey of 2024 (97.3 and 99.2 m) and Street View 1AhdI8YGH5Plgx9TcdMsGw, June 2026.
    const above=[3.35,2.05,2.87,2.88,2.88,2.88,99.2-h.floor-16.91];
    const glass=(l:number,half:number,y0:number,y1:number,colour?:string)=>[-.375,-.125,.125,.375].map(u=>({u:u*l,half:half*l,y0,y1,pane:'plain' as const,own:true,...(colour ? {colour} : {})}));
    look={...look,wall:'limeCream',low:undefined,topWall:undefined,loggiaFinish:'white',loggiaCoping:'concrete',
      floors:above,setback:true,setbackDepth:1,roof:{form:'flat',over:.12,pitch:0,tile:'concrete'},chimneys:0,dormer:false,
      front(f,levels,top,detail) {
        if(Math.abs(top-h.floor-16.91)>.02) return; // the lower part only
        const wide=Math.hypot(h.outline![1][0]-h.outline![0][0],h.outline![1][1]-h.outline![0][1])/2;
        f.kit.material='white'; f.block(-wide,wide,top-.04,97.3,-1,0);
        f.kit.quad(f.at(-wide,top,-1),f.at(wide,top,-1),f.at(wide,97.3,-1),f.at(-wide,97.3,-1),f.out.clone().negate());
        if(detail===2) return;
        f.kit.material='timberDark';
        for(const [a,b,out] of [[2.86,3.36,1],[3.36,3.68,.07],[5.17,5.42,.07]]) f.block(-wide,wide,h.floor+a,h.floor+b,0,out);
      },
      holes:(side,i,l)=>{
        if(side.first) {
          if(i===0) return [
            {u:-.33*l,half:.155*l,y0:0,y1:2.55,pane:'door',colour:'timber',own:true},
            {u:-.09*l,half:.055*l,y0:0,y1:2.5,pane:'door',colour:'iron',own:true},
            ...[.055,.225,.4].map(u=>({u:u*l,half:.075*l,y0:.35,y1:2.7,pane:'shop' as const,own:true}))
          ];
          if(i===1) return glass(l,.115,.36,1.8,'timber');
          return i===6 ? glass(l,.115,2.5,3.8) : glass(l,.115,1.25,2.45);
        }
        // Owner of the flat: both side walls are blind, as on the street view. The yard keeps its five rows of four bays.
        if(side.edge!==2 || i<2) return [];
        return [-1,1].flatMap(sign=>[
          {u:sign*l*.375,half:l*.115,y0:.02,y1:2.58,pane:'loggia' as const,own:true},
          {u:sign*l*.125,half:l*.115,y0:1.02,y1:2.58,pane:'plain' as const,own:true}
        ]).sort((a,b)=>a.u-b.u);
      }};
  }
  if (year===2026 && h.seed===394775551) {
    // Measured ridge at z≈122.55. Keep the 87.80 m street edge. The rear
    // eave is 36 cm lower, following the skew of the courtyard wall.
    const floors=look.floors.slice();
    floors[floors.length-1]-=.36;
    look={...look,floors,roof:{...look.roof,tile:'tile',planes:[[0,.42,87.8],[.031,-.524,93.152]]}};
  }
  if (year===2026 && (h.seed===834954609 || h.seed===394775551 || h.seed===985208035)) {
    // At 11D the courtyard elevation is drawn from the balcony photographs.
    const holes=look.holes;
    look={...look,holes:(side,i,l)=>side.edge===2 ? [] : holes(side,i,l)};
  }
  const measured = year === 2026 || (year === 1960 && h.front?.from === 1960) ? h.front?.profile?.measured : undefined;
  const skirt = look.mansard?.skirt && measured && !measured.roof.caps;
  if (measured && !look.setback && (!look.mansard || skirt) && !h.lidar && measured.outline.length === ring.length &&
      // The planes start at the first corner: it may be off by the rounding to 0.1 m only. The others may have been trimmed at a monument (7344)
      // or rounded to 0.1 m (6361, 6500) on the way into the town.
      measured.outline.every(([x,z],i)=>Math.hypot(x-ring[i][0],z-ring[i][1])<(i?.3:ROUNDED))) {
    // Roof planes are local to vertex zero, so a change of front invalidates them too.
    look = { ...look, roof: { ...look.roof, compound: measured.roof }, dormer:false, boxDormers:undefined, chimneys:0, openEaves:h.eaves && {outline:ring,free:look.hiddenEaves ? h.eaves.filter(([k])=>k!==0) : h.eaves}, frontRim:look.hiddenEaves ? undefined : h.rim };
    if (year===2026 && h.seed===1037815711) look.tileLip=[0,1,2];
    // At São Salvador 23 the three short storeys under the measured
    // single pitch do not fit the normal minimum of 2.3 m each.
    if (year===2026 && h.seed===81753878 && h.front?.profile?.eaves===96.01 && look.floors.length===3)
      look.floors=[2.22,2.01,96.01-h.floor-4.23];
    if (measured.lowerStoreys != null) look.lowerStoreys = measured.lowerStoreys;
    const adjacent = measured.adjoining;
    if (adjacent) {
      look = clearAdjoining(look,h.floor,Array.isArray(adjacent) ? adjacent : [adjacent]);
    }
    return { ring, style, look:storeys476Look(h,parreirasLook(h,moedaLook(h,look)),0,h.floor,year), court:false, cut:1 };
  }
  // The standing houses of 1934 and 1960 that took today's storeys (ticket 1281) go up to today's eaves with them. A front made from a photograph has heights of its own.
  if (h.tops && (year === 1934 || year === 1960) && !h.front?.profile && !(h.front?.from! >= 1934 && h.front?.from! <= 1960)) {
    const [eaves, ridge] = h.tops, least = Math.min(2.45, (eaves - h.floor) / look.floors.length * 0.95), extra = look.floors.map(f => Math.max(0.1, f - least)), room = eaves - h.floor - least * extra.length, all = extra.reduce((a, b) => a + b, 0);
    if (room > 0) look = { ...look, floors: extra.map(w => least + room * w / all), roof: ridge > eaves + 0.3 && look.roof.form !== 'flat' ? { ...look.roof, rise: ridge - eaves } : look.roof };
  }
  if (year === 2026 && h.lidar) {
    // Fit storey heights to the eaves without moving the doorway or the
    // footings. Keep enough wall over every window, even on a short storey.
    const { eaves, ridge } = h.lidar, available = (h.lidar.openingEaves ?? eaves) - h.floor, minimum = 2.45;
    const extra = look.floors.map(f => Math.max(0.1, f - minimum)), total = extra.reduce((a, b) => a + b, 0);
    let floors = extra.map(w => minimum + (available - minimum * extra.length) * w / total);
    if (look.measuredStoreys) {
      // A wall redrawn a little nearer or farther meets the slope of its roof at another height: the storeys stay where they were measured, the last one takes the difference.
      const sum=look.floors.reduce((a,b)=>a+b,0), rest=available-sum+look.floors.at(-1)!;
      floors=Math.abs(available-sum)<.5 && rest>2 ? [...look.floors.slice(0,-1),rest] : look.floors.map(f=>f*available/sum);
    }
    const walls = h.streetWalls?.find(v=>v.volume===0)?.walls;
    if (walls) {
      const observed = walls.map(w=>({...w,rows:w.rows?.flatMap(r=>Array<typeof r>(r.repeat??1).fill(r))}));
      const weights = observed.find(w=>w.edges.includes(0))?.rows?.map(r=>r.weight??1);
      if (weights?.length===floors.length) {
        const sum=weights.reduce((a,b)=>a+b,0);
        floors=weights.map(w=>available*w/sum);
      }
      const old=look.holes;
      look={...look,holes:(s,i,l)=>{
        const spec=observed.find(w=>w.edges.includes(s.edge!));
        if (!spec) return old(s,i,l);
        const row=spec.rows?.[i];
        if (!row) return [];
        return streetOpenings(spec.pattern,row.bays,-l/2,l/row.bays.length,0,floors[i]).map(({u,half,y0,spring,rise,c}):Hole=>({
          u,half,y0,y1:spring,rise,pane:c==='d'?'door':c==='s'?'shop':c==='g'||c==='v'?'lattice':c==='r'?'shutter':'sash',
        }));
      }};
    }
    const roof: Roof = ridge === eaves
      ? { form: 'flat', over: 0.07, pitch: 0, tile: 'gravel' }
      : { ...look.roof, ...(look.roof.form === 'flat' ? { form: 'hip', tile: 'tile', pitch: 0.4, over: 0.24 } : {}), rise: ridge - eaves };
    // A continuous measured roof takes precedence over an invented cut
    // or setback. Manually modelled elevations are excluded in the bake.
    look = { ...look, floors, roof, setback: false };
    // Visit Coimbra, frames 352–420, and DGT. See review/centre-flights.md.
    // Only the surveyed front of this plot, with the original simple roof.
    if (h.seed===1682433389 && !h.front && !h.streetWalls && !h.lidar.parts &&
        !h.lidar.compound && !h.lidar.planes && !h.lidar.parapets &&
        eaves===50.3 && ridge===52.7 && ring[0][0]===-271.2 && ring[0][1]===-58.6 &&
        ring[1][0]===-275.3 && ring[1][1]===-47.6 && ring.length===7 &&
        ring[6][0]===-261.2 && ring[6][1]===-58.6) {
      look = { ...look, dormer:false, chimneys:0, jetty:0,
        surveyedBoxes:{centres:[-3.74,-.2,3.8],inset:2.1,back:3.34,cap:52.36} };
    }
    // Procedural dormers assume the ridge is centred and parallel to the
    // street. A measured ridge need satisfy neither assumption.
    if (h.lidar.parapets || h.lidar.compound || h.lidar.planes || h.lidar.parts?.some(w => w.planes)) {
      roof.parapets = h.lidar.parapets;
      roof.planes = h.lidar.planes;
      roof.compound = inquisitionLights(flight,h.lidar.compound);
      if (roof.compound || roof.parapets) look = { ...look, chimneys: 0 };
      look = { ...look, jetty: 0, dormer: false, boxDormers: undefined, parapet: false, terrace: false };
    }
    // Bairro Sousa Pinto 4726, light grey on both CMC orthophotos.
    if (h.seed===246350337) look.roof.tile='lead';
    look = ilhaRoof(h,look);
    look = loureiroRoof(h,look);
    look = jacintoRoof(h,look);
    look = jacintoFaces(h,look);
    look = moreira(h,look);
    look = becoPedreira(h,look);
    const surveyed = quebraLook(h,almedinaLook(h,cornerLook(h,ferreiraRear(h,look))));
    const stepped = carquejaLook(h,cabidoLook(h,surveyed));
    const street=arcoGarden(h,portagemLower(h,couracaLook(h,stepped)));
    return { ring, style, look: colegioBend(h,street), court: false, cut: 1 };
  }
  if (year === 2026) look = cornerLook(h,ferreiraRear(h,look));
  if (year===2026) {
    const surveyed=couracaBeco(h,moreira(h,look));
    if (surveyed!==look) return { ring, style, look:surveyed, court:false, cut:1 };
  }
  if (h.courts || (year===2026 && h.front?.profile?.fullDepth)) return { ring, style, look, court: false, cut: 1 };
  if (look.formEarly) return { ring, style, look, court:look.formEarly.use==='residence', cut:1 };
  // A low wing facing the uphill yards can run into the slope on both
  // the Calçada and its continuation, Rua de Coruche.
  const uphill = h.at[1] > 20 ? h.at[1] < 182 && onCalcada(h)
    : h.at[1] > -181 && h.at[0] > -290 && h.at[0] < -275;
  if (year === 1500 && four && h.land && uphill &&
      h.turn > 240 && h.turn < 310 && (h.kind === 'house' || h.kind === 'shop')) {
    const low = rearStoreys(h);
    const rise = Math.max(...h.land.slice(2).flat());
    if (look.floors.slice(0,low).reduce((a,b)=>a+b,0) < rise+1.9)
      return { ring, style, look, court:false, cut:1 };
  }
  return { ring, style, look, court: four && Math.min(h.w, h.d) >= 7.5 && (h.kind === 'domus' || h.kind === 'court'), cut: four && !look.second && !look.setback && !look.terrace && !look.retained && !h.open && !h.hood && h.d > 10.5 && style !== 'block' && h.floors > 1 && dice(h.seed, 95) < 0.45 ? mix(0.58, 0.72, dice(h.seed, 96)) : 1 };
}
/** Roof surfaces after dated observations, including a possible setback
 * between a detached screen and the main volume. */
export function roofProfiles(h: House, year: number) {
  year=drawnIn(h,year);
  const { ring, look } = plan(atEntry(h, year), year);
  const parts = earlyWings(h, ring, look) ?? [{ ring, look }];
  return parts.map(({ ring, look }) => ({ ring, roof: look.roof, dormers: look.dormerRows, lights: look.roofLights, lips: look.tileLip }));
}

/** Finishes after applying both the generated style and any dated observations. */
export function facadeMaterials(h: House, year: number) {
  year=drawnIn(h,year);
  const { wall, low, topWall, band, frame, belts, corners, cornice } = plan(h, year).look;
  return { wall, low: low ?? wall, top: topWall ?? wall, band, frame, belts, corners, cornice };
}
// The stored datum is on the medium terrain grid. Across the two steep
// bends the triangles of the other grids differ by more than a riser.
// Keep the dimensions used by rendering and opening checks in sync.
export function surveyedPlot(h: House, year: number): House {
  const plot = surveyedPlotAt(h, year), at = settledFloor(h); if (at === undefined) return plot;
  // a street's record that has the floor itself: what lies about the house is told from the settled floor too
  const then = surveyedPlotAt({ ...h, floor: at }, year); return then.floor === plot.floor ? then : plot;
}
function surveyedPlotAt(h: House, year: number): House {
  if (year===2026) h=yellowPlot(h);
  if (year===2026) h=stadiumPlot(h);
  if (year===2026) h=moreiraPlot(terracePlot(h));
  if (year===2026 && h.front?.profile) h=esteireirosPlot(h);
  if (year===2026 && h.front?.profile) h=ruaEsteireirosPlot(h);
  if (year===2026 && h.front?.profile) h=sotaPlot(h);
  if (year===2026) h=travessaVelha(h);
  if (year===2026) h=maioPlot(h);
  if (like1934(year,h.built)) h=year<1960 && year>=1912 ? annex1934Plot(trade1934Plot(school1934Plot(saoJoaoSquare1934Plot(feiraSouth1934Plot(feira1934Plot(saoJoao1934Plot(erva1934Plot(maio1934Plot(h))))))))) : feira1934Plot(saoJoao1934Plot(erva1934Plot((year===1960 ? maio1960Plot : maio1934Plot)(h))));
  h=borgesSouth1934Plot(borgesNorthPlot(h,year),year);
  if (year===1934 || year===1960) h=vieiraVilla1960Plot(h);
  if (year===1960) h=bandeira1960Plot(regras1960Plot(h));
  if (year===1960) h=navarro1960Plot(seVelha1960Plot(borges1960Plot(comercio1960Plot(largo1960Plot(h)))));
  if (year===1873) h=feira1934Plot(seVelha1873Plot(h),1873);
  if (year===1934) h=navarro1934Plot(borges1960Plot(h,1934));
  if (year===2026 && h.seed===355626765 && onFloor(h,19.9) && h.lidar?.ridge===29 && !h.front) {
    // Simões de Castro, rear hall. Local u follows the party wall with 1241.
    const point=(u:number,v:number):P=>[-563.1-.74044*u-.67212*v,-355-.67212*u+.74044*v];
    const box=(a:number,b:number,c:number,d:number)=>[point(a,c),point(b,c),point(b,d),point(a,d)];
    const compound:CompoundRoof={
      finish:'slate',slopes:[[-.097,-.088,25.69],[.098,.089,28.24]],groups:[[0,1]],
      caps:[
        {ring:box(8.04,18.99,14.4,18.94),plane:[.1,-.11,32.23],finish:'tile',
          panels:[11.61,16.66].map(u=>({kind:'skylight',corner:point(u,18.78),
            across:[-.57,-.52],up:[.98,-1.08]}))},
        {ring:box(.06,18.98,2.88,3.18),plane:[0,0,27.18],finish:'white'},
        {ring:box(.06,6.52,.04,2.87),plane:[0,0,25.7],sunken:true,finish:'white'},
        {ring:box(6.53,6.81,.04,2.87),plane:[0,0,27.18],finish:'white'},
        {ring:box(6.82,18.98,.04,2.87),plane:[0,0,25.7],sunken:true,finish:'white'},
        ...[6.4,7.15,10.05].map(v=>({ring:box(9.78,10.18,v-.2,v+.2),plane:[0,0,27.48] as RoofPlane,chimney:true})),
      ],
    };
    h={...h,lidar:{eaves:25.65,ridge:30.09,compound},adjoining:[
      {edge:0,start:0,end:19.05,top:40.55},{edge:2,start:0,end:19.13,top:29.9},
    ]};
  }
  if (year===2026 && h.seed===1071796219 && onFloor(h,20.38) && !h.front) {
    h={...h,adjoining:[{edge:0,start:0,end:15.2,top:29.9},{edge:0,start:15.2,end:23.24,top:30.5},
      {edge:2,start:0,end:23.31,top:40.65}]};
  }
  if (year===2026) h=nova551House(moedaPlot(h));
  if (year===2026) h=canivetasPlot(h);
  if (year===2026) h=fornoPlot(h);
  if (year===2026) h=pocoPlot(h);
  if (year===2026) h=morenoPlot(h);
  if (year===2026) h=couracaSouth(h);
  if (year===2026) h=ivoPlot(h);
  if (year===2026) h=martinsPlot(h);
  if (year===2026) h=padeirasPlot(h);
  if (year===2026) h=sofiaPlot(h);
  if (year===2026) h=storeys476(sofia87(aguiarHouses(parreirasRow(lowerMiddles(parreirasPlot(corpoFront(corpoPlot(h))))))));
  if (year===2026) h=loureiroSurvey(h);
  if (year===2026) h=marmeleiroPlot(h);
  if (year===2026) h=regrasPlot(h);
  if (year===2026) h=ervaPlot(h);
  if (year===2026) h=cruzesPlot(h);
  if (year===2026) h=olaioPlot(h);
  if (year===2026) h=esteirinhasPlot(h);
  if (year===2026) h=boaVistaPlot(h);
  if (year===2026) h=fernandesRest(fernandesPlot(h));
  h=fangasFront(h,year);
  if (year===2026) h=cristovaoPlot(h);
  if (year===2026) h=galaPlot(h);
  if (year===2026) h=bairro597House(h);
  if (year===2026) h=fe586House(h);
  if (year===2026) h=lagar575House(h);
  if (year===2026) h=narigao671House(monteiro669House(antero617House(azevedo649House(campos607House(trindade609House(queiros596House(antero555House(nicolau569House(loureiro623House(adolfo619House(castilho606House(afonso584House(valadim583House(junqueiro533House(river528House(rosaFalcao530House(lopes531House(jesus591House(jesus591NewHouse(padreMelo580House(figueira572House(almeida562YardsHouse(almeida562FarHouse(almeida562EastHouse(almeida562House(nova564House(carrington526House(vieira523Attics(vieira523House(ruao514House(manga1058House(particular507House(justa508House(carmo505House(carmoPlot(h))))))))))))))))))))))))))))))))))));
  if (year === 2026) h = antero602House(h);
  if (year===2026) h=calcadaRow1960Plot(sousaPlot(roofed1237(vascoLow(vascoPlot(coelhoPlot(castro504Plot(castroPlot(h))))))));
  if (year===2026) h=floresPlot(h);
  if (year===2026) h=magalhaesPlot(h);
  if (year===2026) h=roundedSteps(venancio545House(ribelaRoof(almeida618House(almeida604House(almeida566House(almeida549House(figueiraFoz538House(bandeira544House(bandeira540House(saragoca537House(saragoca510House(avenida496House(mendes518House(machado529House(forno534House(constantino535House(pais520House(manuel512House(castro479House(magalhaesNorth(h)))))))))))))))))))));
  if (year===2026) h=herculano561House(infante550House(aveiro546House(rosas568House(beira548House(milagre547House(morDias519House(carrington524House(montarroio506House(h)))))))));
  if (year===2026) h=coelho1289House(coutada565House(lane552House(h)));
  if (year>=1913) h=neoarabe1107House(h);
  if (year===2026) h=marnoco662House(camilo651House(machado613House(campos559House(h))));
  if (year===2026) h=lousa553House(h);
  if (year===2026) h=dias517House(h);
  if (year===2026) h=raposo525House(h);
  if (year===2026) h=azevedo601House(h);
  if (year===2026) h=branquinho599House(h);
  if (year===2026) h=balbino576House(h);
  if (year===2026) h=santaComba567House(h);
  if (year===2026) h=marcoPreto1367House(h);
  if (year===2026) h=herculano560House(h);
  if (year===2026) h=urbano574House(h);
  if (year===2026) h=henriques621House(h);
  if (year===2026) h=monteiro612House(h);
  if (year===2026) h=conchada582House(h);
  if (year===2026) h=conchada557House(h);
  if (year===2026) h=pita563House(h);
  if (year===2026) h=carmine1278House(h);
  if (year===2026) h=misericordia598House(h);
  if (year===2026) h=largoSePlot(h);
  if (year===2026) h=seVelha2026Plot(cabidoPlot(h));
  if (year===2026) h=granjoPlot(h);
  if (year===2026) h=martasPlot(h);
  if (year===2026) h=martasNorthPlot(h);
  if (year===2026) h=arnadoPlot(h);
  // Rua da Ilha 6335: a low garden roof behind two stepped street volumes.
  if (year===2026 && h.seed===1832354495 && h.outline?.length===6 &&
      !h.lidar && !h.front && !h.streetWalls) {
    const [a,b,c,d,e,f]=h.outline;
    const step:P=[-176.17,160.97], south:P=[-177.97,165.8];
    const north:P=[-178.65,155.759], returnWall:P=[-178.85,157.64], corner:P=[-175.86,158.23];
    h={...h,floors:1,lidar:{eaves:77.02,ridge:80.13,parts:[
      {ring:[a,b,c,step,south],edges:[0,1,-1,-1,5],eaves:77.02,ridge:78.14,
        planes:[[-.13,-.25,77.04]]},
      {ring:[c,d,north,returnWall,corner,step],edges:[2,3,-1,-1,-1,-1],
        eaves:79.53,ridge:80.13,planes:[[-.09,-.12,79.55]]},
      {ring:[north,e,f,south,step,corner,returnWall],edges:[3,4,5,-1,-1,-1,-1],
        eaves:73.55,ridge:74.95,planes:[[.205,.052,73.97]]},
    ]}};
  }
  // Travessa do Paço do Conde, the low wings around the enclosed yard.
  if (year===2026 && !h.front && !h.streetWalls && !h.adjoining) {
    // The outline has since been taken from its north side, wholly behind 5675. The entrance is in the yard, on the south,
    // and the edges and the slopes below count from its corner.
    if (h.seed===1136932699 && h.outline?.[2]?.[0]===-381.6 && h.outline[2][1]===-60.9) {
      const outline=[...h.outline.slice(2),...h.outline.slice(0,2)] as P[], [[p,q],[u,v]]=outline;
      h={...h,outline,at:[(p+u)/2,(q+v)/2],w:Math.hypot(u-p,v-q),turn:Math.atan2(q-v,p-u)*180/Math.PI,joined:[true,false]};
    }
    if (h.seed===1136932699 && !h.lidar) h={...h,floors:2,
      adjoining:[{edge:0,start:9.12,end:16.56,top:26.7,entry:-3.3},
        {edge:4,start:0,end:10.46,top:27.1},{edge:4,start:10.46,end:14.67,top:29.05}],
      lidar:{eaves:24.25,ridge:27.8,planes:[[.3719,-.1437,23.49],[-.2526,.1459,30.3]]}};
    if (h.seed===80259311 && !h.lidar) h={...h,floors:2,
      adjoining:[{edge:0,start:0,end:3.05,top:33},{edge:2,start:0,end:1.67,top:31}],
      lidar:{eaves:26.86,ridge:27.82,compound:{
        slopes:[[.29,-.17,28.86],[-.22,.13,27.05]],groups:[[0,1]],
        caps:[{ring:[[-382.94,-70.61],[-380.35,-66.45],[-379.52,-66.92],[-382.16,-71.1]],
          plane:[0,0,29.05],tiled:true}],
      }}};
    if (h.seed===1077599543) h={...h,adjoining:[
      {edge:0,start:0,end:5.34,top:29.05},{edge:2,start:0,end:7.89,top:26.2},
    ]};
  }
  // Calçada de Santa Isabel. The uphill road at 2855 is nearly five
  // metres above the entrance. At 3532 the taller northern roof is separate.
  if (year===2026 && h.seed===1890087490 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:4,lidar:{eaves:42.95,ridge:47.2,compound:{
      slopes:[[-.524,-.045,43.06],[.513,.1,51.25]],groups:[[0,1]],
      caps:[{ring:[[-853.94,742.02],[-853.29,742.1],[-853.19,741.38],[-853.84,741.29]],
        plane:[0,0,48.76],chimney:true}],
    }}};
  }
  if (year===2026 && h.seed===1925712139 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:1,adjoining:h.adjoining??[{edge:0,start:13.21,end:16.46,top:42}],
      lidar:{eaves:37.66,ridge:40.67,compound:{
        slopes:[[-.044,-.334,38.24]],groups:[[0]],
        caps:[
          {ring:[[-883.3,703.78],[-882.37,703.7],[-882.44,703.01],[-883.37,703.09]],
            plane:[0,0,41.61],chimney:true},
          {ring:[[-883.89,700.57],[-882.72,700.47],[-882.77,699.94],[-883.94,700.04]],
            plane:[0,0,41.83],chimney:true},
        ],
      }}};
  }
  // Rua do Corvo, adjoining roof heights on both sides of the two yards.
  if (year===2026 && !h.adjoining && !h.streetWalls) {
    if (h.seed===1969213346) h={...h,adjoining:[{edge:4,start:2.72,end:10.54,top:24.6}]};
    if (h.seed===1820932634) h={...h,adjoining:[{edge:2,start:0,end:10.8,top:23.1}]};
    if (h.seed===1180915029 && h.front?.setback) h={...h,adjoining:[
      {edge:2,start:0,end:2.85,top:31},{edge:4,start:0,end:3.87,top:28.5},
    ]};
    if (h.seed===343493560 && !h.front) h={...h,adjoining:[{edge:2,start:0,end:4.2,top:32.7}]};
    if (h.seed===1339422655 && !h.front) h={...h,adjoining:[
      {edge:0,start:5.95,end:13.71,top:26,entry:-3.3},
      {edge:4,start:2.7,end:10.42,top:32.1},
    ]};
    if (h.seed===988554057 && !h.front) h={...h,adjoining:[
      {edge:0,start:0,end:11.99,top:25.6},{edge:4,start:0,end:10.81,top:27},
    ]};
  }
  // Rua do Corvo: two low infills enclosed by taller neighbours.
  if (year===2026 && h.seed===1339422655 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:1,lidar:{eaves:24.6,ridge:25.32,compound:{
      slopes:[[0,0,24.6],[0,-.8,14.18],[0,0,25.32]],groups:[[0],[1,2]],finish:'gravel',
      panels:[{kind:'skylight',corner:[-320.55,-143.04],across:[1.1,.09],up:[.08,-1.16]}],
    }}};
  }
  if (year===2026 && h.seed===988554057 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:1,lidar:{eaves:23.1,ridge:25,compound:{
      slopes:[[0,0,23.1],[-.17,-.52,23.1],[.17,.52,27.18],
        [.53,-.172,21.26],[-.53,.172,28.7]],groups:[[0],[1,2,3,4]],
      panels:[{kind:'skylight',corner:[-420.02,-112.86],across:[-.29,-.83],up:[-.6,.2]}],
    }}};
  }
  // Rua da Manutenção Militar 5745. The long low shed falls to the north.
  if (year===2026 && h.seed===635067034 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:1,lidar:{eaves:48.94,ridge:49.47,compound:{
      slopes:[[-.013,.09,49.16]],groups:[[0]],finish:'gravel',
    }}};
  }
  // Rua da Manutenção Militar 3527, CMC 2021/24. The eaves diverge
  // towards the east. Lay out the two rows from their own wall lines.
  if (year===2026 && h.seed===1587463459 && h.outline?.length===5 &&
      !h.lidar && !h.front && !h.streetWalls) {
    const caps:NonNullable<CompoundRoof['caps']>=[];
    for (const [edge,centres] of [[0,[2.2,5,7.8,10.6]],[2,[2.25,8.05]]] as const) {
      const [x,z]=h.outline[edge], [a,b]=h.outline[edge+1];
      const len=Math.hypot(a-x,b-z), dx=(a-x)/len, dz=(b-z)/len;
      const point=(u:number,v:number):P=>[x+dx*u+dz*v,z+dz*u-dx*v];
      for (const u of centres) {
        const depth=edge===0 ? 2.85 : 2.48;
        const rise=edge===0 ? .13 : .09;
        const base=(edge===0?72.12:72.18)+rise*((64.9-x)*dz-(-348.6-z)*dx);
        caps.push({ring:[point(u+1.18,.19),point(u+1.18,depth),
          point(u-1.18,depth),point(u-1.18,.19)],
          plane:[rise*dz,-rise*dx,base],dormer:true,gable:.49});
      }
    }
    caps.push({ring:[[70.63,-351.2],[71.32,-351.16],[71.38,-352.03],[70.69,-352.07]],
      plane:[0,0,73.64],chimney:true});
    h={...h,floors:6,lidar:{eaves:70.24,ridge:73.03,compound:{
      slopes:[[.026,-.426,71.16],[-.018,.39,74.77]],groups:[[0,1]],caps,
    }}};
  }
  // Manutenção Militar 6624: the adjacent shed covers the bottom opening.
  if (year===2026 && h.seed===836152087 && !h.front && !h.adjoining && !h.streetWalls &&
      h.outline?.[1]?.[0]===52.1 && h.outline[2]?.[0]===53) {
    h={...h,adjoining:[{edge:1,start:0,end:2.38,top:45.05}]};
  }
  // Rua da Alegria 562 and 1750. Roof levels are absolute DGT heights.
  if (year===2026 && (h.seed===934150814 || h.seed===847021152) &&
      !h.lidar && !h.front && !h.streetWalls && h.outline?.length===6) {
    const level=h.seed===934150814 ? 30 : 29.35;
    const parapets:RoofParapet[]=h.outline.map(([x,z],i,ring)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return [i,0,Math.hypot(u-x,v-z),.1,level+.76];
    });
    h={...h,floors:2,lidar:{eaves:level,ridge:level,parapets}};
  }
  // Ladeira de Santa Justa 5606. CMC 2021/24 and the DGT section
  // distinguish the short flat rear strip from the two main pitches.
  if (year===2026 && h.seed===1168964331 && h.lidar?.eaves===38.6 &&
      !h.lidar.planes && !h.lidar.compound && !h.lidar.parts && !h.front && !h.streetWalls) {
    h={...h,lidar:{eaves:37.45,ridge:40.51,compound:{
      slopes:[[.283,-.283,37.45],[-.256,.256,43.27],[.53,-.53,29.3],[0,0,39.65]],
      groups:[[0,1],[2,3]],
      caps:[{ring:[[-576.26,-669.39],[-574.78,-667.91],[-573.86,-668.83],[-575.34,-670.31]],
        plane:[0,0,41.78],chimney:true}],
      panels:[
        {kind:'skylight',corner:[-580.65,-664.3],across:[.85,.85],up:[.85,-.85]},
        {kind:'skylight',corner:[-573.72,-668.1],across:[.46,.46],up:[-.63,.63]},
      ],
    }}};
  }
  // Rua Doutor Manuel Rodrigues 5398, low hipped outbuilding south of 1222.
  if (year===2026 && h.seed===1063503127 && !h.lidar && !h.front && !h.streetWalls) {
    h={...h,floors:1,lidar:{eaves:22.95,ridge:24.22,
      planes:[[.32,.448,22.58],[-.32,-.448,25.86],[.49,-.348,23.38],[-.432,.307,29.24]]}};
  }
  // Bairro Sousa Pinto 4608. DGT 2024 shows one ridge over the full depth.
  if (year===2026 && h.seed===965058124 && !h.lidar?.planes && !h.front && !h.streetWalls) {
    h={...h,floors:2,lidar:{eaves:91.67,ridge:93.57,
      planes:[[.212,-.212,91.67],[-.211,.211,95.46]]}};
  }
  if (year===2026) h=baixoPlot(largoPlot(arcoPlot(portagemPlot(norteCourt(h)))));
  if (year===1960) h=cafe1960Plot(h);
  if (year===2026) h=inesPlot(h);
  if (year===2026) h=riverPlot(h);
  if (year===2026) h=inglesaPlot(h);
  if (year===2026) h=republicaPlot(h);
  if (h.drawnAs || year===2026) h=republica1960Plot(h);
  if (year===2026) h=redHouse2026Plot(h);
  if (year===2026) h=garrettPlot(h);
  if (year===2026) h=tomarPlot(h);
  if (year===2026) h=casteloPlot(h);
  if (year===2026) h=meloPlot(h);
  if (year===2026) h=guardaPlot(h);
  if (year===2026) h=gulbenkianPlot(h);
  if (year===2026) h=planchardPlot(h);
  if (year===2026) h=augustoPlot(h);
  if (year===2026) h=augustoStreetPlot(h);
  if (year===2026) h=augustoUpperPlot(h);
  if (year===2026) h=augustoLowerPlot(h);
  if (year===2026) h=nicolau594House(h);
  if (year===2026) h=nicolau614House(h);
  if (year===2026) h=guilherme603House(h);
  if (year===2026) h=misericordia593House(h);
  if (year===2026) h=simaoPlot(h);
  if (year===2026) h=loucaPlot(h);
  if (year===2026) h=cristovaoStreet(h);
  if (year===2026) h=jacintoSurvey(h);
  if (year===2026) h=bacalhauSurvey(h);
  if (year===2026) h=caisSurvey(h);
  if (year===2026) h=fanadoSurvey(h);
  if (year===2026) h=marcosSurvey(h);
  if (year===2026) h=estrelaBlock(h);
  if (year===2026) h=sesnando1248House(setBack1162(h));
  h=madalenaTurret(h,year);
  return h;
}

// Locate the threshold at the same half-metre sample as doorstep().
// Only the local copy follows the rendered ground. The survey stays fixed.
/** The surveyed roofs of a house of 2026 that end flush with its walls, wherever they are written down, for scripts/town/eaves.mjs. */
export function flushRoofs(h: House) {
  h=surveyedPlot(h,2026);
  if (!h.outline || h.front?.tileLip!=null) return;
  const wings=roofParts(h,2026);
  if (wings) return { outline:h.outline, eaves:h.eaves, wings:true, roofs:wings.filter(w=>w.planes && !w.overhang).map(w=>({ ring:w.ring, planes:w.planes!, groups:w.groups, caps:w.caps })) };
  const { ring, look }=plan(h,2026), { compound, planes }=look.roof;
  if (look.tileLip!=null || look.mansard || !(compound || planes)) return;
  return { outline:h.outline, eaves:h.eaves, wings:false, roofs:[{ ring, planes:compound?.slopes ?? planes!, groups:compound?.groups, caps:compound?.caps }] };
}

function atEntry(h: House, year: number, ground?: Ground): House {
  h=surveyedPlot(h,year);
  if (!h.fitEntry || !ground || !h.outline) return h;
  const [[x,z],[a,b]]=h.outline;
  const span=Math.hypot(a-x,b-z), dx=(a-x)/span, dz=(b-z)/span;
  const u=span/2+doorOf(h,year,span);
  const floor=ground(x+u*dx-.5*dz,z+u*dz+.5*dx)+.17;
  return { ...h, floor, foot:Math.min(h.foot,floor) };
}

/** The doors of a house's ground floor: where (half a metre before the wall), how high over the sea, whether in the front it is entered by; and of those there the steps: how high the last stands over the land, how far out they come. For the tests. */
export function doorways(kit: MeshKit, h: House, year: number, ground?: Ground) {
  year=drawnIn(h,year);
  if (year===2026 && h.seed===matosoShed) return [];
  if (isCancaoStage(h,year)) return [];
  if (year===2026 && h.seed===matosoWing) {
    return [{x:432.38,z:130.67,y:75.3,pane:'door' as const,front:true,out:[-1,0] as P,steps:undefined}];
  }
  if(year!==norteYear || h.seed!==nortePlot)return doorwaysShell(kit,h,year,ground);
  const restore=cutNorte(kit);
  try { return doorwaysShell(kit,h,year,ground); } finally { restore?.(); }
}
function doorwaysShell(kit: MeshKit, h: House, year: number, ground?: Ground) {
  h = atEntry(h,year,ground);
  const { ring, look, court: yard, cut } = plan(h, year, ground);
  const walls=year===2026 && h.streetWalls?.find(v=>v.volume===0)?.walls;
  if(walls && walls.some(w=>w.rows?.some(r=>r.atGrade))) {
    const top=h.podium ?? look.floors.reduce((a,b)=>a+b,h.floor);
    const base=h.podium ? Math.max(h.foot-1,Math.min(h.floor,top-3.1)) : h.floor;
    return walls.flatMap(w=>w.edges.flatMap(edge=>{
      const [x,z]=ring[edge], [a,b]=ring[(edge+1)%ring.length], len=Math.hypot(a-x,b-z);
      const f=facade(kit,x,z,(z-b)/len,(a-x)/len);
      return streetRows(f,w,0,len,h.foot-1,base,top,ground).flatMap(({row,holes})=>
        row.atGrade ? holes.filter(o=>'dsgp'.includes(o.c)).map(o=>{
          const p=f.at(o.u,o.y0,.5);
          const pane:Pane=o.c==='s' ? 'shop' : o.c==='g' ? 'lattice' : o.c==='p' ? 'dark' : 'door';
          return {x:p.x,z:p.z,y:p.y,pane,front:edge===0,out:[f.out.x,f.out.z] as P,steps:undefined};
        }) : []);
    }));
  }
  const main = roofParts(h,year)?.[0];
  const early = earlyWings(h,ring,look);
  if (early) {
    return early.flatMap(({ring,look},k)=>sidesOf(kit,ring,h.turn,h.joined).flatMap(s=>{
      if (s.party) return [];
      const all = fit(look,s,0);
      return all.filter(isDoor).map(o=>{
        const p = s.f.at(leafCentre(o),0,.5), front = k===0 && s.first;
        return {x:p.x,z:p.z,y:h.floor+o.y0,pane:o.pane,front,out:[s.f.out.x,s.f.out.z] as P,
          steps:front ? doorstep(s,o,h.floor,look,all) : undefined};
      });
    }));
  }
  const sides = main ? volumeSides(kit,h,main) : sidesOf(kit, cut < 1 && !yard ? part(ring, 0, 0, 1, cut) : galleryRing(ring,look), h.turn, h.joined, h.open);
  return sides.filter((s) => !s.party && standingWall(h, look, s)).flatMap((s) => { const { look: face, offset } = elevation(look, s), all = fit(face, s, 0); return all.filter(o=>isDoor(o) && !(look.retained && o.pane === 'shutter')).map((o) => { const p = s.f.at(leafCentre(o), 0, 0.5); return { x: p.x, z: p.z, y: h.floor + offset + o.y0, pane: o.pane, front: s.first, out: [s.f.out.x, s.f.out.z] as P, steps: s.first && o.pane !== 'stall' ? doorstep(s, o, h.floor, look, all) : undefined }; }); });
}
// A demolished wing has no doors or windows. Keep the outline indices for the surviving walls.
function standingWall(h: House, look: Look, side: Side) {
  return !look.retained || side.first || (look.retained === 'level' && side.edge != null && !!h.front?.sides?.[side.edge]);
}
// A courtyard can turn twice under a single tall wing. A cut parallel to the
// street would bridge the courtyard, so reuse a circuit of existing vertices.
function upperCircuit(h: House, year: number, ring: P[], look: Look) {
  const path = year === 2026 && look.setback && !look.second && !h.courts && look.floors.length > 1
    ? h.front?.setbackPath : undefined;
  if (!path || path.length < 3 || path.some(i=>!Number.isInteger(i) || !ring[i])) return;
  const n = ring.length;
  const gaps = path.map((i,k)=>(path[(k+1)%path.length]-i+n)%n);
  if (gaps.includes(0) || gaps.reduce((sum,d)=>sum+d,0)!==n) return;
  const outline = path.map(i=>ring[i]);
  // A chord across a notch would leave an unsupported wall outside the plot.
  for (const [k,d] of gaps.entries()) if (d > 1) {
    const [x,z] = outline[k], [a,b] = outline[(k+1)%path.length];
    const side = ([u,v]:P)=>(a-x)*(v-z)-(b-z)*(u-x);
    if (side(ring[(path[k]+1)%n]) < -1e-6) return;
    for (let i=0;i<n;i++) {
      const p=ring[i], q=ring[(i+1)%n];
      if (side(p)*side(q)>=0) continue;
      const across=(u:number,v:number)=>(q[0]-p[0])*(v-p[1])-(q[1]-p[1])*(u-p[0]);
      if (across(x,z)*across(a,b)<0) return;
    }
  }
  if (h.seed===1893511818 && h.front?.profile?.eaves===37.61) {
    // The survey sets the inner wall back from the original vertices.
    // Check the new edges against the supporting storey at 25 cm intervals.
    nogueiraCourt(path,outline);
    for (const [k,p] of outline.entries()) {
      const q=outline[(k+1)%outline.length];
      const steps=Math.ceil(4*Math.hypot(q[0]-p[0],q[1]-p[1]));
      for (let j=0;j<steps;j++) if (!onSlab(lerp(p,q,j/steps),ring)) return;
    }
  }
  const first = look.floors.length - clamp(h.front?.setbackLevels ?? 1,1,look.floors.length-1);
  const open: NonNullable<House['open']> = [];
  for (const [k,i] of path.entries()) {
    const span=h.open?.find(e=>(typeof e==='number'?e:e[0])===i);
    if (gaps[k]>1 || i===0 || typeof span==='number') open.push(k);
    else if (span) open.push([k,span[1],span[2]]);
  }
  const style: Look = { ...look, wall:look.topWall ?? look.wall, topWall:undefined, floors:look.floors.slice(first),
    land:undefined, lower:false, base:undefined, low:undefined, sideBase:undefined, eavesDrop:undefined,
    holes(s,i,length) {
      const edge=path[s.edge ?? 0];
      return look.holes({...s,edge,first:edge===0},first+i,length);
    } };
  return { path, outline, open, first, style };
}
// Local survey coordinates stay attached to the original front after the plot is rotated.
function fromFront(ring: readonly P[], along:number, inward:number): P {
  const [[x,z],[a,b]]=ring, length=Math.hypot(a-x,b-z);
  const c=(a-x)/length, s=(b-z)/length;
  return [x+c*along+s*inward,z+s*along-c*inward];
}
function onSlab(p:P, ring:readonly P[]) {
  return inRing(p[0], p[1], ring) || ring.some(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length], dx=a-x, dz=b-z;
    const t=clamp(((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz),0,1);
    return Math.hypot(p[0]-x-t*dx,p[1]-z-t*dz)<.06;
  });
}
/** Offsets measured from the same outline on every floor, never accumulated.
 * Keep the original edge numbers for the window schedule and the audit. */
function terraces(h:House, year:number, ring:P[], look:Look) {
  const tiers=year===2026 && !roofParts(h,year) && !h.courts && !look.opposite ? h.front?.tiers : undefined;
  if (!tiers?.length || tiers[0].first!==0) return;
  const length=(a:P,b:P)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const result=[];
  for (const [j,{first,inset,jog,rails,plan,overhang}] of tiers.entries()) {
    const end=tiers[j+1]?.first ?? look.floors.length;
    if (!Number.isInteger(first) || first>=end || end>look.floors.length || inset.length!==ring.length ||
        inset.some((v,i)=>!Number.isFinite(v) || (j ? v<tiers[j-1].inset[i] : v!==0))) return;
    const offsets=inset.map(v=>-v);
    const outline=first ? grown(ring,offsets) : [...ring];
    // A folded edge or a vanishing wing needs a different decomposition.
    if (outline.some(([x,z],i)=>{
      const k=(i+1)%ring.length, a=ring[i], b=ring[k];
      return (outline[k][0]-x)*(b[0]-a[0])+(outline[k][1]-z)*(b[1]-a[1])<.6*length(a,b);
    })) return;
    let open=h.open;
    const path=ring.map((_,k)=>k);
    if (plan) {
      // An irregular deck can lose an entire wing. Map the remaining walls to
      // their surveyed openings even when the new corner has extra facets.
      if (jog || plan.length<3 || plan[0][2]!==0 ||
          plan.some(([x,z,k])=>!Number.isFinite(x+z) || !Number.isInteger(k) || k< -1 || k>=ring.length)) return;
      // The lowest tier may stand back under an upper one that overhangs it.
      const slab:P[]|undefined=overhang ? undefined : result[j-1]?.outline;
      const points=plan.map(([x,z])=>fromFront(ring,x,z));
      if (points.some((p,i)=>{
        const b=points[(i+1)%points.length];
        return length(p,b)<.3 || !!slab && (!onSlab(p,slab) || !onSlab(lerp(p,b,.5),slab));
      })) return;
      outline.splice(0,outline.length,...points);
      path.splice(0,path.length,...plan.map(p=>p[2]));
      open=path.flatMap((id,k)=>id>0 && look.sideBase?.[id] ? [k] : []);
    }
    const span=length(outline[0],outline[1]);
    if (jog) {
      const [width,depth]=jog;
      if (!first || width<1 || width>span-1 || depth<=0 || depth>=length(outline[1],outline[2])-.5) return;
      const split=jog[2]==='left' ? width/span : 1-width/span;
      const front=lerp(outline[0],outline[1],split);
      const back=grown(ring,offsets.map((v,k)=>k ? v : v-depth));
      const corner=lerp(back[0],back[1],split);
      if (jog[2]==='left') outline.splice(0,1,back[0],corner,front);
      else outline.splice(1,1,front,corner,back[1]);
      path.splice(1,0,-1,0);
      open=h.open?.map(e=>typeof e==='number' ? (e ? e+2 : e) : [e[0] ? e[0]+2 : 0,e[1],e[2]]);
    }
    const original=(k:number)=>path[k] ?? -1;
    const leftWidth=jog ? (jog[2]==='left' ? jog[0] : span-jog[0]) : span;
    // Nogueira 933 has three parallel stretches over the same row of
    // arches. Keep a single set of bay centres across both returns.
    const workshop=!!plan && h.seed===717540247 && path.filter(k=>k===0).length===3;
    const width=workshop ? length(ring[0],ring[1]) : span;
    const shift=(k:number)=>workshop && path[k]===0 ? (plan![k][0]+plan![k+1][0]-width)/2 :
      jog && k===2 ? leftWidth/2 : jog && k===0 ? (leftWidth-span)/2 : 0;
    const style:Look={...look, wall:tiers[j].wall ?? look.wall, floors:look.floors.slice(first,end),
      raisedCoping:tiers[j].raisedCoping ?? (end===look.floors.length ? look.raisedCoping : undefined),
      facingPanels:look.facingPanels?.flatMap(p=>{
        const edge=plan || (jog && p.edge) ? path.indexOf(p.edge ?? 0) : p.edge;
        if (edge===-1) return [];
        return [{...p,edge,levels:p.levels.map(i=>i-first).filter(i=>i>0 && i<=end-first)}];
      }),
      ...(first ? {land:undefined,lower:false,base:undefined,low:undefined,colonnade:undefined} : {}),
      ...(end<look.floors.length ? {carries:true,roof:{form:'flat' as const,pitch:0,tile:'gravel',over:0},cornice:undefined} : {}),
      deckDrop:tiers[j].drops,
      eavesDrop:look.eavesDrop && end===look.floors.length ? Object.fromEntries(path.flatMap((id,k)=>look.eavesDrop?.[id] ? [[k,look.eavesDrop[id]]] : [])) : undefined,
      sideBase:look.sideBase && Object.fromEntries(path.flatMap((id,k)=>{
        const side=look.sideBase?.[id];
        return side ? [[k,side]] : [];
      })),
      holes(s,i,l) {
        const k=s.edge ?? 0, edge=original(k);
        if (edge<0) return [];
        const split=(workshop || jog) && edge===0, offset=shift(k);
        const row=look.holes({...s,edge,first:edge===0},first+i,split ? width : l);
        if (workshop && edge===0 && k===2) {
          // Both ribbon lights belong in the recess. The original left
          // jamb would cross the return if we kept its full-wall offset.
          const ribbon=row.filter(o=>Math.abs(o.u-offset)<l/2);
          if (ribbon.length===2) return ribbon.map((o,j)=>({...o,u:(j-.5)*(ribbon[1].u-ribbon[0].u)}));
        }
        return !split ? row : row.filter(o=>Math.abs(o.u-offset)<l/2).map(o=>({...o,u:o.u-offset,
          rail:o.rail && [o.rail[0]-offset,o.rail[1]-offset] as const}));
      }
    };
    const measured=tiers[j].measured;
    if (measured && measured.outline.length===outline.length &&
        measured.outline.every(([x,z],i)=>Math.hypot(x-outline[i][0],z-outline[i][1])<.01)) {
      style.roof={...style.roof,compound:measured.roof};
      style.dormer=false;
      style.chimneys=0;
    }
    result.push({first,outline,style,open,rails,planters:tiers[j].planters,eavesEdges:tiers[j].eavesEdges,caps:tiers[j].caps,path,shift});
  }
  return result;
}

/** A lower wing can have tiled slopes even when the centre rises through the deck. */
function wingCaps(kit:MeshKit,h:House,ring:P[],outline:P[],level:number,look:Look,detail:Detail,
  caps:NonNullable<NonNullable<House['front']>['tiers']>[number]['caps']) {
  for (const {box:[a,b,c,d],rise,form='hip',tile='tile',bellHeight,clerestory} of caps ?? []) {
    if (!(rise>0 && c>a && d>b)) continue;
    const plan=[[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>fromFront(ring,u,v));
    if (plan.some((p,i)=>!onSlab(p,outline) || !onSlab(lerp(p,plan[(i+1)%4],.5),outline))) continue;
    const sides=sidesOf(kit,plan,h.turn,undefined);
    let at=level+.023;
    // A band of high windows above a low retail entrance, under its own roof.
    if (clerestory && clerestory[0]>.6 && clerestory[1]>0 && c-a>1) {
      const {f,l}=sides[0], e=clerestory[0], panes=clamp(Math.round(clerestory[1]),1,32);
      const w=l/2-.16;
      kit.material=look.wall;
      f.block(-l/2,l/2,at-.05,at+e,-(d-b),0);
      kit.material='glass';
      f.panel(-w,w,at+.43*e,at+.89*e,.025);
      kit.material=look.band;
      for (let i=0;i<=panes;i++) {
        const u=mix(-w,w,i/panes);
        f.block(u-.037,u+.037,at+.43*e,at+.89*e,0,.052);
      }
      at+=e;
    }
    if (bellHeight && bellHeight>1 && c-a>1) {
      const {f,l}=sides[0], e=bellHeight, w=l/2;
      kit.material=look.band;
      for (const x of [-w,w-.26]) f.block(x,x+.26,at,at+e,-(d-b),.04);
      f.block(-w-.1,w+.1,at+e-.24,at+e,-(d-b)-.05,.08);
      f.block(-w-.12,w+.12,at,at+.24,-(d-b),.12);
      if (detail<2) {
        const [x,z]=fromFront(ring,(a+c)/2,(b+d)/2);
        kit.material='iron';
        f.block(-.035,.035,at+e*.29,at+e-.21,-(d-b)/2-.035,-(d-b)/2+.035);
        turned(kit,x,z,[[.07,at+e*.27],[.07,at+e*.37],[.31,at+e*.40],[.21,at+e*.5],[.17,at+e*.67],[.06,at+e*.71]],12);
      }
      at+=e;
    }
    cover(kit,plan,sides,at,{...look, roof:{form,rise,tile,pitch:.4,over:.26,under:look.band}},detail);
  }
}

function tiledLip({f,l}:Side,level:number,look:Look) {
  const {kit}=f, w=l/2;
  kit.material = look.roof.under ?? 'white';
  f.block(-w,w,level-.13,level-.03,0,.29);
  kit.material = 'tile';
  f.block(-w,w,level-.07,level+.025,.28,.34);
  kit.quad(f.at(-w,level+.025,.34),f.at(w,level+.025,.34),f.at(w,level+.105,0),f.at(-w,level+.105,0),UP);
}

function terraceRails(kit:MeshKit, h:House, outline:P[], y:number, rails:readonly (readonly [number,number,number])[], detail:Detail) {
  const sides=sidesOf(kit,outline,h.turn,undefined);
  for (const [edge,start,end] of rails) {
    if (!sides[edge] || start<0 || start>=end || end>1) continue;
    const {l,f}=sides[edge],a=(start-.5)*l,b=(end-.5)*l;
    kit.material='stoneAncaOld';
    f.block(a,b,y-.16,y+.23,-.25,.04);
    kit.material='iron';
    for (const r of [.54,.94]) f.block(a,b,y+r,y+r+.05,-.16,-.09);
    const count=Math.ceil((b-a)/(detail ? 1.8 : .68));
    for (let i=0;i<=count;i++) {
      const u=mix(a,b,i/count);
      f.block(u-.027,u+.027,y+.22,y+.96,-.16,-.09);
    }
  }
}

/** The openings of every wall that is no party wall, storey by storey from the ground floor up, as they come to be drawn. For the tests, and to count windows by. */
export function openings(kit: MeshKit, h: House, year: number, ground?: Ground) {
  year=drawnIn(h,year);
  if (year===2026 && isMercadoLanding(h)) return [];
  if (year===2026 && isArena(h)) return [];
  if (year===2026 && isUpperPasso(h)) return [];
  if (year===2026 && isFirstPasso(h)) return [];
  if (year===2026 && (isIsabelRuin(h) || isCoutadaRuin(h))) return [];
  if (year===2026 && isArnadoRuin(arnadoPlot(h))) return [];
  if (year===2026 && isRiverShed(h)) return [];
  if (year===2026 && isInglesaHall(h)) return [];
  if (year===2026 && inesCanopy(h)) return [];
  if (year===2026 && isEstrelaSlab(h)) return [];
  if (isForno534Open(h,year)) return [];
  if (isPetrolCanopy(h,year) || isMilagreCanopy(h,year) || isCancaoStage(h,year)) return [];
  if (isWaterTower(h,year)) return [];
  if (isBastosPina(h,year) || isRaulLino(h,year) || isCasaDaNau(h,year) || isFabricaMiranda(h,year) || isFabricaIdeal(h,year) || isCasaLimas(h,year) || isVilaMarini(h,year) || isManutencaoOld(h,year) || isCorreiosMores(h,year)) return [];
  if (year===2026 && bacalhauCourt(h)) return [];
  if (year === 2026 && (h.seed === matosoWing || h.seed === matosoShed)) return [];
  if(year!==norteYear || h.seed!==nortePlot)return openingsShell(kit,h,year,ground);
  const restore=cutNorte(kit);
  try { return openingsShell(kit,h,year,ground); } finally { restore?.(); }
}
function openingsShell(kit: MeshKit, h: House, year: number, ground?: Ground) {
  h=surveyedPlot(h,year);
  const { ring, look } = plan(h, year, ground);
  const wings = roofParts(h,year);
  const steps=terraces(h,year,ring,look)?.map(t=>({...t,sides:sidesOf(kit,t.outline,h.turn,h.joined,t.open)}));
  const circuit = !wings && upperCircuit(h,year,ring,look);
  const raised = circuit && sidesOf(kit,circuit.outline,h.turn,undefined,circuit.open);
  const inner=galleryRing(ring,look);
  const shops=inner!==ring && !wings ? sidesOf(kit,inner,h.turn,h.joined,h.open) : undefined;
  const early = earlyWings(h,ring,look);
  const sections = early ? early.map(v=>({ sides:sidesOf(kit,v.ring,h.turn,h.joined),style:v.look,base:0 }))
    : wings ? wings.map(w => ({ sides: volumeSides(kit,h,w), style: wingLook(h,look,w,year), base: wingBase(h,w)-h.floor }))
    : [{ sides: sidesOf(kit, ring, h.turn, h.joined, h.open), style: look, base: 0 }];
  return sections.flatMap(({ sides, style, base }) => (style.retained === true ? sides.slice(0, 1) : sides).map((s, k) => {
    const { look: face, offset: shift } = elevation(style, s), offset = shift+base;
    const divided = dividedReturn(face,s);
    return { k, face: s.face, open: !!s.open, free: s.free, l: s.l, levels: face.floors.map((_, i) => face.floors.slice(0, i).reduce((a, b) => a + b, offset)), floors: s.party || !standingWall(h, style, s) ? [] : face.floors.map((_, i) => {
      if (divided) {
        const {higher,lower,height,left} = divided[i];
        const shift = i*height-face.floors.slice(0,i).reduce((sum,h)=>sum+h,0);
        const raised = higher.map(o=>({...o,y0:o.y0+shift,y1:o.y1+shift}));
        return left ? raised.concat(lower) : lower.concat(raised);
      }
      if (i===0 && shops) return fit(face,shops[k],i);
      if (steps && i>0) {
        const t=steps.find(v=>i>=v.first && i<v.first+v.style.floors.length)!;
        return t.sides.flatMap((part,index)=>{
          if (t.path[index]!==k || part.party) return [];
          const offset=t.shift(index);
          return fit(t.style,part,i-t.first).map(o=>({...o,u:o.u+offset,
            rail:o.rail && [o.rail[0]+offset,o.rail[1]+offset] as const}));
        });
      }
      if (!circuit || !raised || i<circuit.first) return fit(face,s,i);
      const upper=raised[circuit.path.indexOf(k)];
      return upper && !upper.party ? fit(circuit.style,upper,i-circuit.first) : [];
    }) };
  }));
}
// After the removal of the roof, a straight gable may remain with its
// balcony and open doorways. Close the cut edges of both faces of the wall.
function retainedGable(side: Side, back: Facade, level: number, look: Look, detail: Detail) {
  const { f, l } = side, { kit } = f, slots = look.shapedEnd!.row;
  const half = l/2, rise = look.roof.rise ?? half*look.roof.pitch;
  if (rise < .1) return;
  const width = Math.min(.51, .32*l/slots.length);
  const holes: Hole[] = [];
  for (const [i,slot] of [...slots].entries()) {
    if (slot === '-') continue;
    const u = .90*l*((i+.5)/slots.length-.5);
    const y1 = Math.min(2.2,rise*(1-(Math.abs(u)+width+look.wide+.1)/half)-.15);
    if (y1 < 1) continue;
    holes.push({ u, half:width, y0:slot==='w' ? .75 : .05, y1, pane:'bare' });
  }
  const span = Math.max(.05,...holes.map(o=>Math.abs(o.u)+o.half+look.wide+.08));
  const lintel = level+rise*(1-span/half), peak = level+rise;
  for (const wall of [f,back]) {
    const apertures = wall===f ? holes : holes.slice().reverse().map(o=>({...o,u:-o.u}));
    row(wall,span*2,level,level,lintel,apertures,look.wall,{...look,empty:true,deep:.25},0,true);
    kit.material = look.wall;
    kit.tri(wall.at(-span,lintel,0),wall.at(span,lintel,0),wall.at(0,peak,0),wall.out);
    for (const sign of [-1,1]) {
      kit.tri(wall.at(sign*half,level,0),wall.at(sign*span,level,0),wall.at(sign*span,lintel,0),wall.out);
    }
  }
  kit.material = look.band;
  for (const sign of [-1,1]) kit.quad(f.at(sign*half,level,0),f.at(sign*half,level,-.5),f.at(0,peak,-.5),f.at(0,peak,0),UP);
  if (detail!==2 && slots.includes('l') && holes.length) {
    balcony(f,holes[0].u-width-.24,holes.at(-1)!.u+width+.24,level+.035,.55,'iron',look.wall,look.band,detail,look.railFinish);
  }
}
// Render both faces of an exposed wall and its ends. Bricked openings stay sealed.
function retainedWall(kit: MeshKit, h: House, look: Look, side: Side, detail: Detail) {
  const { l } = side;
  const f = side.first && look.wallSection ? colouredWall(side.f,l,look.wall,look.wallSection) : side.f;
  const p = f.at(0,0,-0.5), back = facade(kit,p.x,p.z,-f.out.x,-f.out.z);
  let level = h.floor;
  for (const [i,height] of look.floors.entries()) {
    const front = fit(look, side, i), floor = i ? level : h.foot - 1;
    const rear = front.slice().reverse().map(o=>({ ...o, u:-o.u, balcony:undefined, rail:undefined }));
    const wall = { ...look, deep:0.25, empty:i > 0 };
    row(f,l,level,floor,level+height,front,look.wall,wall,0,detail>0);
    row(back,l,level,floor,level+height,rear,look.wall,wall,0,true);
    level += height;
  }
  kit.material = look.wall;
  for (const sign of [-1,1]) {
    const x = sign*l/2;
    kit.quad(f.at(x,h.foot-1,0), f.at(x,h.foot-1,-0.5), f.at(x,level,-0.5), f.at(x,level,0),f.at(sign,0,0).sub(f.at(0,0,0)));
  }
  if (look.retained === 'level') {
    kit.material = look.band;
    f.block(-l/2,l/2,level-.12,level,-.53,.03);
    const remains=side.edge==null ? undefined : h.front?.wallRemains?.[side.edge];
    if (remains && remains.length>1) {
      // The broken slope is solid masonry, with an exposed top. It carries no tiled roof.
      for (let j=1;j<remains.length;j++) {
        const a=l*((j-1)/(remains.length-1)-.5), b=l*(j/(remains.length-1)-.5);
        const y=level+remains[j-1], z=level+remains[j];
        if (Math.max(y,z)<=level) continue;
        kit.material=look.wall;
        for (const d of [0,-.5]) {
          const normal=d===0 ? f.out : back.out;
          if(y>level) kit.tri(f.at(a,level,d),f.at(a,y,d),f.at(b,z,d),normal);
          if(z>level) kit.tri(f.at(a,level,d),f.at(b,z,d),f.at(b,level,d),normal);
        }
        kit.material=h.seed===2035572513 && side.edge===3 ? 'tileOld' : look.band;
        kit.quad(f.at(a,y,0),f.at(b,z,0),f.at(b,z,-.5),f.at(a,y,-.5),UP);
      }
    }
    if (look.shapedEnd?.straight && look.shapedEnd.edge === side.edge) retainedGable(side,back,level,look,detail);
    if (detail!==2) for (const [edge,storey,start,end] of h.front?.wallTies ?? []) {
      if (side.edge !== edge || storey < 1 || storey > look.floors.length || end <= start) continue;
      const y = h.floor + look.floors.slice(0,storey).reduce((a,b)=>a+b,0) - .22;
      const x0 = (Math.max(0,start)-.5)*l, x1 = (Math.min(1,end)-.5)*l;
      kit.material = 'rust';
      f.block(x0,x1,y-.10,y+.10,.01,.15);
      if (detail===0) {
        kit.material = 'iron';
        for (const x of [x0+.2,x1-.2]) f.block(x-.06,x+.06,y-.06,y+.06,.15,.20);
      }
    }
    return;
  }
  const half = l*0.23, peak = level+half*0.55;
  for (const wall of [f,back]) {
    kit.material = look.wall;
    kit.tri(wall.at(-half,level,0),wall.at(half,level,0),wall.at(0,peak,0),wall.out);
    kit.material = look.band;
    wall.block(-l/2,l/2,level-0.18,level,-0.25,0.12);
    for (const sign of [-1,1]) {
      const x = half * sign;
      kit.quad(wall.at(x,level-0.16,0.1),wall.at(x,level,0.1),wall.at(0,peak,0.1),wall.at(0,peak-0.16,0.1),wall.out);
      const u = sign * half * 0.18;
      kit.material = look.band;
      wall.block(u-0.48,u+0.48,level+0.12,level+1.12,-0.02,0.035);
      kit.material = 'dark';
      wall.panel(u-0.38,u+0.38,level+0.21,level+1.03,0.041);
      kit.material = look.band;
    }
  }
  kit.material = look.band;
  for (const sign of [-1,1]) kit.quad(f.at(sign*half,level,0),f.at(sign*half,level,-0.5),f.at(0,level+half*0.55,-0.5),f.at(0,level+half*0.55,0),UP);
}
/** A short landing and stone balusters following the stair down to the yard. */
function gardenStair({f}:Side,o:Hole,y:number,look:Look,run:number,detail:Detail) {
  const {kit}=f, p=f.at(o.u,y,run);
  const top=y+o.y0, low=y+(look.land?.(p.x,p.z) ?? 0), rise=top-low;
  if (rise<.2 || run<1) return;
  const count=Math.ceil(rise/.18), tread=(run-.78)/count, half=o.half+.32;
  kit.material=look.band;
  for(let i=0;i<=count;i++) {
    const floor=top-i*rise/count, depth=.78+i*tread;
    f.block(o.u-half,o.u+half,low-.46,floor,i ? depth-tread : 0,depth);
    if (!detail) for (const u of [o.u-half+.08,o.u+half-.08]) {
      f.block(u-.055,u+.055,floor-.13,floor+.82,depth-.08,depth+.025);
      f.block(u-.08,u+.08,floor-.13,floor+.11,depth-.12,depth+.046);
    }
  }
  for (const u of [o.u-half+.08,o.u+half-.08]) {
    f.block(u-.102,u+.102,top,top+.95,.61,.8);
    f.block(u-.102,u+.102,low-.35,low+.95,run-.12,run+.08);
    f.block(u-.085,u+.085,top+.78,top+.91,0,.78);
    const axis=f.at(1,0,0).sub(f.at(0,0,0));
    kit.beam(f.at(u,top+.85,.75),f.at(u,low+.85,run),.16,.145,axis);
  }
}

/** The street and the house stand at different levels. Keep the grille and
 * garage leaves in the retaining wall, independent of the window rows. */
function gardenWall(kit:MeshKit,h:House,ring:P[],detail:Detail) {
  const {span:[a,b],out,bottom,top,finish,mesh,gates,gateTop,landing}=h.front!.gardenWall!;
  const {f,l}=sidesOf(kit,ring,h.turn,undefined)[0];
  const left=a-l/2,right=b-l/2, rail=mesh ? 2.04 : 1.09;
  // It stands free and is seen from the garden and the windows too.
  const free=(...box:[number,number,number,number,number,number]) => thick(f,...box);
  if (landing!=null && landing>bottom) {
    kit.material='slabPale';
    f.block(left,right,bottom,landing,0,out-.1);
  }
  kit.material=finish;
  free(left,right,bottom,top,out-.13,out+.13);
  kit.material='stoneOld';
  free(left-.03,right+.03,top-.1,top+.035,out-.18,out+.18);
  if (detail===2) return;
  if (mesh) {
    f.block(left,right,top-1.42,top-1.29,out+.12,out+.19);
    f.block(left,left+.37,bottom,top,out+.12,out+.24);
    kit.material='foot';
    f.block(left,right,bottom,bottom+2.32,out+.125,out+.16);
  }
  for (const [u,v] of gates ?? []) {
    kit.material='limeFaint';
    const x=u-l/2,z=v-l/2;
    const head=gateTop ?? top-.12;
    f.block(x,z,bottom,head,out+.13,out+.21);
    if (gateTop) { kit.material=finish; f.block(x,z,head,top-.12,out+.13,out+.21); }
    kit.material='limeGrey';
    for (let y=head-.11;y>bottom;y-=.19) f.block(x,z,y-.018,y,out+.21,out+.23);
  }
  kit.material='iron';
  const n=Math.max(1,Math.ceil((b-a)/2.6));
  for (let i=0;i<=n;i++) {
    const u=mix(left,right,i/n);
    free(u-.037,u+.037,top,top+rail,out-.04,out+.04);
  }
  for (const y of [mesh ? .97 : .17,rail-.07]) free(left,right,top+y,top+y+.055,out-.033,out+.033);
  if (!detail) {
    const count=Math.ceil((b-a)/.19);
    for (let i=1;i<count;i++) {
      const x=mix(left,right,i/count),r=mesh ? .007 : .016;
      free(x-r,x+r,top,top+rail+(mesh ? 0 : .09),out-r,out+r);
    }
    if (mesh) for (let y=.18;y<rail;y+=.18) free(left,right,top+y,top+y+.013,out-.008,out+.008);
  }
}

/** A gate at a bend belongs to the two wall ends. Use their actual plan
 * positions, including any skew, and follow the paving between both posts. */
function yardGrille(kit:MeshKit, h:House, ring:P[], look:Look, detail:Detail, ground?:Ground) {
  const {corner,end,greenery,arched,plastered}=h.front!.yardGate!;
  const start=ring[corner];
  if (!start) return;
  const dx=end[0]-start[0], dz=end[1]-start[1], l=Math.hypot(dx,dz);
  if (l<1) return;
  const f=facade(kit,start[0]+dx/2,start[1]+dz/2,-dz/l,dx/l);
  const height=([x,z]:P)=>ground?.(x,z) ?? h.floor+(look.land?.(x,z) ?? 0);
  const a=height(start), b=height(end), top=Math.max(a,b)+2.5;
  if(h.seed===460232341 && h.front?.profile?.eaves===88.65) {
    // Rua do Norte 35: a low canopy over the two temporary boarded leaves.
    const bottom=Math.min(a,b)-.12;
    kit.material='stone';
    for(const x of [-l/2,l/2]) f.block(x-.09,x+.09,bottom,top,-.12,.12);
    kit.material='timber';
    for(const x of [-l/4,l/4]) f.block(x-l/4+.014,x+l/4-.014,bottom,top-.31,-.035,.035);
    kit.material='iron';
    for (let i=1;i<12;i++) f.block(-l/2+i*l/12-.014,-l/2+i*l/12+.014,top-.31,top,-.018,.018);
    kit.material='stone';
    f.block(-l/2-.1,l/2+.1,top-.04,top+.24,-.19,.18);
    kit.material='tile';
    kit.quad(f.at(-l/2-.1,top+.18,.36),f.at(l/2+.1,top+.18,.36),
      f.at(l/2+.1,top+.44,-.38),f.at(-l/2-.1,top+.44,-.38),UP);
    return;
  }
  if (plastered && l>2.5) {
    // At a sloping lane only the sill needs to be level. Both ends of
    // the masonry reach the paving. Leave the actual doorway recessed.
    const left=-l/2, right=l/2, jamb=.14, u=left+jamb, v=u+Math.min(1.62,l*.42);
    const base=Math.max(a,mix(a,b,(v-left)/l)), head=base+2.54;
    const cap=Math.max(head+.74,b+2.5), joint=cap-1.08, bottom=Math.min(a,b)-.32;
    const back=facade(kit,start[0]+dx/2,start[1]+dz/2,dz/l,-dx/l);
    for(const face of [f,back]) {
      const wall=(p:number,q:number,y0:number,y1:number,material:string,d=.11)=>{
        kit.material=material;
        face.block(face===f?p:-q,face===f?q:-p,y0,y1,0,d);
      };
      wall(left,u,bottom,head,'stone',.14);
      wall(v,v+jamb,bottom,head,'stone',.14);
      wall(left,v+jamb,bottom,base+.09,'stone',.155);
      wall(left,v+jamb,head,head+jamb,'stone',.14);
      wall(left,v+jamb,head+jamb,cap,plastered.upper);
      wall(v+jamb,right,bottom,joint,plastered.lower);
      wall(v+jamb,right,joint,cap,plastered.upper);
      const mid=(u+v)/2;
      wall(mid-.02,mid+.02,base+.09,head,'stoneOld',.039);
      for(const [x0,x1] of [[u,mid-.018],[mid+.018,v]]) {
        wall(x0,x1,base+.09,head,plastered.leaves,.043);
        if (!detail) wall(x0+.032,x1-.032,base+1.12,base+1.19,plastered.leaves,.06);
      }
    }
    return;
  }
  if (arched) {
    // One uninterrupted crown, full lower panel and spear points.
    // The number of leaves cannot be inferred from the span between jambs.
    const edge=l/2-.025, base=Math.max(a,b)+.025, bars=Math.max(5,Math.round(l/(detail ? .21 : .145)));
    const rail=(u:number)=>top-.61-.29*(u/edge)**2;
    kit.material='iron';
    f.block(-edge,edge,base,base+.72,-.05,.05);
    f.block(-edge,edge,base+.74,base+.795,-.038,.038);
    for(let k=0;k<=bars;k++) {
      const u=mix(-edge,edge,k/bars), head=rail(u);
      f.block(u-.021,u+.021,base+.68,head+.11,-.023,.023);
      if (k) {
        const v=mix(-edge,edge,(k-1)/bars);
        kit.beam(f.at(v,rail(v),0),f.at(u,head,0),.046,.06,f.out);
      }
      const tip=[f.at(u-.042,head+.1,0),f.at(u+.042,head+.1,0),f.at(u,head+.23,0)] as const;
      kit.tri(...tip,f.out); kit.tri(...tip,f.out.clone().negate());
    }
    return;
  }
  const course=(u:number)=>mix(a,b,u/l+.5);
  kit.material='stoneOld';
  for (const u of [-l/2,l/2]) f.block(u-.08,u+.08,course(u)-.18,top+.06,-.12,.12);
  for (const sign of [-1,1]) {
    const left=sign<0 ? -l/2+.065 : .01, right=sign<0 ? -.01 : l/2-.065;
    const foot=Math.max(course(left),course(right))+.025;
    kit.material='iron';
    free(f).block(left,right,foot,foot+.47,-.035,.035);
    free(f).block(left,right,top-.25,top-.2,-.03,.03);
    free(f).block(left,right,foot+.52,foot+.57,-.03,.03);
    const bars=Math.max(2,Math.ceil((right-left)/(detail ? .22 : .125)));
    for (let i=0;i<=bars;i++) {
      const u=mix(left+.021,right-.021,i/bars);
      free(f).block(u-.019,u+.019,foot+.42,top,-.02,.02);
    }
  }
  if (greenery) {
    const back=facade(kit,start[0]+dx/2,start[1]+dz/2,dz/l,-dx/l);
    const side: Side={f:back,l,face:'front',first:true,edge:0,party:false};
    for (const x of [.33,.67]) balconyPlant(side,[],x,top,'trailing',detail);
  }
}

/** An ordinary house, in metres from the forum; heights over the sea. `ground`: the land before it, for the shops of a Roman street, whose floors go up the hill with it. */
/** Small fittings are tied to the level of their own facade, including
 * stair landings and the upper street on a sloping plot. */
function facadeFittings(kit:MeshKit,h:House,ring:P[],look:Look,detail:Detail,front:NonNullable<House['front']>) {
  const sides=sidesOf(kit,ring,h.turn,h.joined,h.open);
  const lamp=(f:Facade,u:number,level:number,braced:boolean)=>{
    kit.material='iron';
    f.block(u-.035,u+.035,level-.22,level+.36,0,.085);
    f.block(u-.025,u+.025,level+.045,level+.098,0,.83);
    if (braced && !detail) {
      const normal=f.at(1,0,0).sub(f.at(0,0,0));
      kit.beam(f.at(u,level-.2,.06),f.at(u,level+.066,.55),.038,.052,normal);
    }
    f.block(u-.045,u+.045,level+.09,level+.23,.655,.745);
    f.block(u-.155,u+.155,level+.21,level+.26,.545,.855);
    f.block(u-.21,u+.21,level+.58,level+.65,.49,.91);
    f.block(u-.14,u+.14,level+.65,level+.72,.56,.84);
    kit.material='limeCream';
    f.block(u-.14,u+.14,level+.26,level+.58,.56,.84);
    if (!detail) {
      kit.material='iron';
      for(const x of [u-.14,u+.14]) for(const d of [.56,.84])
        f.block(x-.014,x+.014,level+.25,level+.59,d-.014,d+.014);
    }
  };
  if (front.lantern != null) {
    const {f,l}=sides[0], u=(front.lantern-.5)*l;
    const index=clamp((front.lanternLevel ?? 2)-1,0,look.floors.length);
    const level=h.floor+look.floors.slice(0,index).reduce((a,b)=>a+b,0)+(front.lanternLevel ? (look.floors[index] ?? 0)*.37 : 0);
    lamp(f,u,level,!!front.lanternLevel);
  }
  for(const item of front.fittings ?? []) {
    const s=sides[item.edge];
    if (!s || s.party || item.at<0 || item.at>1) continue;
    const {f,l}=s, {look:wall,offset}=elevation(look,s);
    const base=h.floor+offset+wall.floors.slice(0,item.level-1).reduce((a,b)=>a+b,0);
    const z=base+item.height, u=l*(item.at-.5);
    if(item.kind==='lamp') lamp(f,u,z,true);
    if(item.kind==='unit') {
      kit.material='ironWhite';
      f.block(u-.39,u+.39,z,z+.58,.03,.44);
      if(detail) continue;
      kit.material='lead';
      f.block(u-.38,u+.16,z+.03,z+.55,.44,.46);
      kit.material='iron';
      const p=(j:number)=>f.at(u-.11+.236*Math.cos(j*Math.PI/9),z+.29+.236*Math.sin(j*Math.PI/9),.475);
      for(let j=0;j<18;j++) kit.beam(p(j),p(j+1),.029,.025,f.out);
      for(let k=0;k<8;k++) f.block(u-.35,u+.135,z+.06+.064*k,z+.077+.064*k,.463,.472);
      for(const x of [u-.31,u+.27]) f.block(x,x+.05,z-.062,z,0,.427);
    }
    if(item.kind==='dish') {
      kit.material='iron';
      f.block(u-.032,u+.032,z-.21,z,.02,.37);
      const p=(i:number)=>f.at(u+.302*Math.cos(Math.PI*i/10),z+.36*Math.sin(Math.PI*i/10),.34-.155*Math.sin(Math.PI*i/10));
      kit.material='white';
      for(let j=0;j<20;j++) {
        const a=f.at(u,z,.265);
        kit.tri(a,p(j),p(j+1),f.out);kit.tri(a,p(j),p(j+1),f.out.clone().negate());
      }
    }
    if(item.kind==='pot') {
      kit.material='tile';
      f.block(u-.135,u+.135,z,z+.195,.185,.445);
      kit.material='shutter';
      f.block(u-.147,u+.147,z+.19,z+.34,.166,.47);
      if(!detail) for(const sign of [-1,1]) {
        kit.beam(f.at(u,z+.24,.3),f.at(u+.195*sign,z+.48,.435),.068,.064,f.out);
        kit.beam(f.at(u+.129*sign,z+.25,.38),f.at(u+.17*sign,z-.07,.565),.044,.052,f.out);
      }
    }
  }
  const top=h.floor+look.floors.reduce((a,b)=>a+b,0);
  for(const k of front.roundTrim ?? []) {
    const a=sides[(k+sides.length-1)%sides.length],b=sides[k];
    if(!a || !b || a.party || b.party) continue;
    const corner=b.f.at(-b.l/2,0,0);
    const normal=(t:number)=>a.f.out.clone().lerp(b.f.out,t).normalize();
    const round=(y0:number,y1:number,r:number)=>{
      const p=(t:number,y:number)=>corner.clone().addScaledVector(normal(t),r).setY(y);
      for(let j=0;j<10;j++) kit.quad(p(j/10,y0),p(j/10,y1),p((j+1)/10,y1),p((j+1)/10,y0),normal((j+.5)/10));
    };
    kit.material=front.corners ?? look.band;
    round(h.foot-.15,top,.18);
    for(const [s,sign] of [[a,1],[b,-1]] as const) {
      const p=sign*s.l/2;
      s.f.block(Math.min(p,p-sign*.285),Math.max(p,p-sign*.285),h.foot-.15,top,.024,.18);
    }
    for(const d of [.09,.22,.93]) round(top-d-.063,top-d,.224);
  }
}

// The Tombo lists an alpendre at no. 47. Its projection, tiled cover and
// timber brackets are conjectural. Keep the whole walking surface clear.
function calcadaPorch(kit: MeshKit, h: House, detail: Detail) {
  const [[x,z],[a,b]] = h.outline!;
  const length = Math.hypot(a-x,b-z), side = length/2-.055;
  const f = facade(kit,(x+a)/2,(z+b)/2,(z-b)/length,(a-x)/length);
  const y = h.floor, fall = .34, depth = 1.14;
  const at = (u:number, d:number, offset=0) => f.at(u,y+2.94-fall*d+offset,d);
  kit.material = 'timber';
  kit.quad(at(-side,0,-.085),at(side,0,-.085),at(side,depth,-.085),at(-side,depth,-.085),DOWN);
  f.block(-side,side,y+2.44,y+2.55,depth-.08,depth);
  for (const sign of [-1,1]) {
    const u = sign*(side-.14);
    kit.beam(at(side*sign,0,-.045),at(side*sign,depth,-.045),.065,.10,UP,[false,true]);
    if (detail<2) {
      f.block(u-.07,u+.07,y+1.93,y+2.57,0,.105);
      f.block(u-.065,u+.065,y+2.37,y+2.49,.04,1.04);
      kit.beam(f.at(u,y+1.98,.075),f.at(u,y+2.42,.84),.095,.11,UP);
    }
  }
  kit.material = 'tileOld';
  kit.quad(at(-side,0),at(side,0),at(side,depth),at(-side,depth),UP);
  if (!detail) {
    for(let i=0;i<17;i++) {
      const u = side*((i+.5)/8.5-1);
      kit.beam(at(u,0,.005),at(u,depth+.025,.005),.065,.047,UP,[false,true]);
    }
  }
}

export function buildHouse(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  year=drawnIn(h,year);
  if (isFootbridge(h,year)) return footbridge(kit,h,detail);
  if (year===2026 && isShelter(h)) return shelter(kit,h);
  if (year===2026 && isCoveredWay(h)) return coveredWay(kit,h);
  if (year===2026 && isMercadoLanding(h)) return mercadoLanding(kit,h,detail,ground);
  if (year===2026 && isOliveiraSolar(h)) return oliveiraSolar(kit,h,detail,ground);
  if (year===2026 && isArena(h)) return arena(kit,h,detail);
  if (year===2026 && isUpperPasso(h)) return upperPasso(kit,h,detail);
  if (year===2026 && isFirstPasso(h)) return firstPasso(kit,h,detail);
  if (year===2026 && h.seed===65444966 && h.front?.profile?.eaves===83.84 && h.outline?.length===4)
    return esperancaFrame(kit,h);
  if (isEsperancaCanopy(h,year)) return esperancaCanopy(kit,h,detail);
  if (year===2026 && h.seed===1909523686 && h.front?.profile?.eaves===84.22) esperancaShed(kit);
  if (year===2026 && isIsabelRuin(h)) return isabelRuin(kit,h);
  if (year===2026 && isCoutadaRuin(h)) return coutadaRuin(kit,h);
  if (year===2026 && isArnadoRuin(arnadoPlot(h))) return arnadoRuin(kit,arnadoPlot(h),detail);
  if (year===2026 && isRiverShed(h)) return riverSheds(kit,h,detail);
  if (year===2026 && isInglesaHall(h)) return inglesaHall(kit,h,detail);
  if (year===2026 && inesCanopy(h)) return drawInesCanopy(kit,h,detail);
  if (year===2026 && isEstrelaSlab(h)) return estrelaSlab(kit,h);
  if (isForno534Open(h,year)) return;
  if (isHotelCanopy(h,year)) return hotelCanopy(kit,h,detail);
  if (isPetrolCanopy(h,year)) return petrolCanopy(kit,h,detail,ground);
  if (isMilagreCanopy(h,year)) return milagreCanopy(kit,h,detail,ground);
  if (isCancaoStage(h,year)) return cancaoStage(kit,detail);
  if (isBellRange(h,year)) bellYard(kit,detail,ground);
  if (isWaterTower(h,year)) return waterTower(kit,h,detail,ground);
  if (isBastosPina(h,year)) return bastosPina(kit,h,year,detail,ground);
  if (isRaulLino(h,year)) return raulLino(kit,h,year,detail,ground);
  if (isCasaDaNau(h,year)) return casaDaNau(kit,h,year,detail);
  if (isFabricaMiranda(h,year)) return fabricaMiranda(kit,h,year,detail,ground);
  if (isFabricaIdeal(h,year)) return fabricaIdeal(kit,h,year,detail,ground);
  if (isCasaLimas(h,year)) return casaLimas(kit,h,year,detail,ground);
  if (isVilaMarini(h,year)) return vilaMarini(kit,h,year,detail,ground);
  if (isManutencaoOld(h,year)) return manutencaoOld(kit,h,detail,ground);
  if (isCorreiosMores(h,year)) return correiosMores(kit,h,year,detail);
  if (year===2026 && bacalhauCourt(h)) return drawBacalhauCourt(kit,h);
  if (year===2026 && h.seed===yard13.seed) drawCourt13(kit,detail,!!h.lidar?.compound);
  if (year === 2026 && matosoYard(kit,h,detail,ground)) return;
  if(year!==norteYear || h.seed!==nortePlot) {
    if (year===2026) return withUndercroft(kit,h,year,detail,ground,()=>withRoofDetails(kit,h,detail,()=>buildHouseShell(kit,h,year,detail,ground),roofPanels));
    return buildHouseShell(kit,h,year,detail,ground);
  }
  const restore=cutNorte(kit);
  try { buildHouseShell(kit,h,year,detail,ground); } finally { restore?.(); }
  drawNorte(kit,ground);
}
function buildHouseShell(kit: MeshKit, h: House, year: number, detail: Detail, ground?: Ground) {
  ground = byTheSquare(h.seed, year, ground);
  h = atEntry(h,year,ground);
  if (year===2026) stadiumTrim(kit,h,detail);
  if (year===2026) martasTrim(kit,martasPlot(h),detail);
  if (year===2026) martasNorthTrim(kit,martasNorthPlot(h),detail);
  if (year===2026) arnadoTrim(kit,arnadoPlot(h),detail);
  if (year===2026) riverTrim(kit,riverPlot(h),detail);
  if (year===2026) inglesaTrim(kit,inglesaPlot(h),detail);
  if (year===2026) parreirasBows(kit,h,detail);
  if (year===2026) parreirasYards(kit,h,detail);
  if (year===2026) sofia87Rails(kit,h,detail);
  if (year===2026) storeys476Rails(kit,h,detail);
  if (year===2026) fanadoRoof(kit,h);
  if (year===2026) terraceDetails(kit,h,detail);
  if (year===2026) collectorCylinders(kit,h,detail);
  if (year===2026) storeTrim(kit,h,detail);
  if (isYardGate(h,year)) yardGate(kit,h);
  if (year===2026 && ground) redPavement(kit,h,ground,detail);
  if (isTerrace551(h,year)) terrace551(kit,h,detail);
  if (year === 2026 && h.outline && h.podium != null) {
    arnadoTerraces(kit,h);
    if (ground) pavedToWall(kit,h,year,h.outline,ground,detail);
    return upperFloors(kit,h,detail,ground);
  }
  const { ring, style, look, court: yard, cut } = plan(h, year, ground);
  if (year===2026 && detail===0 && h.seed===1075995448 && h.outline?.[0][0]===-516.6 &&
      !h.lidar && !h.front && look.roof.form==='flat') {
    // At the approach to Santa Clara bridge the square light is below
    // the parapet. No LiDAR pairs, so keep the existing roof elevation.
    const top=h.floor+look.floors.reduce((sum,value)=>sum+value,0)+.02;
    roofPanels(kit,[{kind:'skylight',corner:[-516.11,463.74],across:[.61,-.89],up:[-.92,-.63]}],()=>top,detail);
  }
  if (year === 2026 && h.seed === 745671080) ferreiraTerrace(kit,h);
  if (year === 2026) { chiadoFront(kit,h,look.floors,detail); chiadoNeighbour(kit,h,look.floors,detail); cornerGable(kit,h,detail); openEaves(kit,h,detail); if (ground) bankFront(kit,h,ground,detail); borgesYard(kit,h,year,ground,detail); }
  if (year === 2026 && h.seed===184515369) ervaScreen(kit,h);
  if (year === 2026 && h.seed===660808366) romalWall(kit,h,ground,detail);
  if (year===2026 && h.seed===1063455334 && h.front?.terrace && h.front.profile?.eaves===23.99)
    roofPanels(kit,[{kind:'skylight',corner:[-425.99,-299.61],across:[-.76,.84],up:[.9,.82],hipBars:true}],()=>23.99,detail);
  if (year === 2026 && (h.seed === 1006061788 || h.seed === 2144336017 || h.seed === 1496646616)) almedinaTrim(kit,h,look,detail);
  if (isAlmedinaFront(h,year)) almedinaFronts(kit,h,detail);
  if (isYellow(h,year)) yellowFront(kit,h,detail);
  if (year === 2026 && h.seed === 1120210054) quebraLantern(kit,h);
  if (year === 2026 && h.seed === 1002736875) velhaCorner(kit,h);
  if (year === 2026 && detail < 2 && h.seed===597480991) santaJustaTrim(kit,h);
  if (year === 2026 && detail < 2 && (h.seed===546435812 || h.seed===137692348)) boaVistaTrim(kit,h);
  if (year === 2026) cabidoTerrace(kit,h);
  if (year === 2026) manuelineFront(kit,h);
  if (year === 2026 && (h.seed===645422313 || h.seed===1314810155)) cabidoOculi(kit,h,look);
  if (year === 1500 && h.seed === 1532000002 && h.outline) calcadaPorch(kit,h,detail);
  if (onPosts(h,year)) drawPosts(kit, sidesOf(kit,ring,h.turn,h.joined,h.open)[0], h, look, year, detail, ground);
  const shop = pracaShop(h,year);
  if (shop) drawPracaShop(kit, sidesOf(kit,ring,h.turn,h.joined,h.open)[0], h.floor, openings(kit,h,year,ground)[0]?.floors[0] ?? [], look.floors[0], shop, detail, ground);
  // The snapshot sets the lighting, including a new house of 1873 or a surviving one in 1934.
  if (!look.retained) {
    const rich = h.kind === 'palace' || h.kind === 'tower' || h.kind === 'domus' || h.kind === 'court';
    const hall = isHall(h, year);
    look.candles = { seed: h.seed, rich, share: candleShare(year, rich) * (hall ? 0.28 : 1) };
  }
  if (ground) pavedToWall(kit, h, year, ring, ground, detail);
  if (look.awning) drawAwning(kit, sidesOf(kit, ring, h.turn, h.joined, h.open)[0], h.floor, look.awning, detail);
  if (look.portico) drawPortico(kit, h, ring, sidesOf(kit, ring, h.turn, h.joined, h.open)[0], look, detail, row, ground);
  if (isNeiva(h, year)) { if (year < 2026) look.roof = { ...look.roof, over: 0.02 }; const street = sidesOf(kit, ring, h.turn, h.joined, h.open)[0]; neivaFront(kit, street.f, street.l, h.floor, look.floors, .62, detail); }
  if (year===2026 && h.front?.gardenWall) gardenWall(kit,h,ring,detail);
  if (year===2026) gardenWalls(kit,h,detail,ground);
  if (year===2026) castro504Terrace(kit,h,detail,ground);
  museumSlopeTrim(kit,h,year,detail);
  if (year===2026) corpoBacksTrim(kit,h,detail);
  if (year===2026) { vascoTrim(kit,h,detail); vasco536Trim(kit,h,detail); sousaTrim(kit,h,detail); calcadaRow1960Trim(kit,h,detail); coelhoTrim(kit,h,detail); junqueiroTrim(kit,h,detail); }
  if (year===2026) apostolos(kit,h,ring,detail,ground);
  if (year===2026) estrelaHouse(kit,h,detail);
  if (year===2026 && h.seed===1624380967) salvadorGarden(kit,h,detail,ground);
  if (year===2026 && (h.seed===1274129942 || h.seed===935690220)) salvadorApproach(kit,h,detail);
  if (year === 2026 && detail < 2 && h.front) {
    if ((h.seed===1040807114 && h.front.ground==='-wdwdw') ||
        (h.seed===1840355397 && h.front.ground==='dwd') ||
        (h.seed===1507925479 && h.front.ground==='dd')) {
      const street=openings(kit,h,year,ground)[0];
      if(street?.floors.length===3)
        trindadeTrim(h,sidesOf(kit,ring,h.turn,h.joined,h.open)[0],street.levels,street.floors,detail);
    }
    if ((h.seed===1274837198 && h.front.sides?.[1]?.ground==='Gdw-') ||
        (h.seed===1883852621 && h.front.wall==='orange') ||
        (h.seed===468235331 && h.front.ground==='--pp')) {
      const walls=sidesOf(kit,ring,h.turn,h.joined,h.open);
      for(const s of openings(kit,h,year,ground))
        if(s.floors.length)matematicaDress(h,walls[s.k],s.levels,s.floors);
    }
    if (h.front.yardGate) yardGrille(kit,h,ring,look,detail,ground);
    if (h.front.lantern!=null || h.front.fittings || h.front.roundTrim)
      facadeFittings(kit,h,ring,look,detail,h.front);
  }
  const steps=terraces(h,year,ring,look);
  if (steps) {
    let level=h.floor;
    for (const {first,outline,style,open,rails,caps,eavesEdges,planters} of steps) {
      level=raise(kit,{...h,open},outline,level,first ? level+1 : h.foot,style,detail);
      if (caps) wingCaps(kit,h,ring,outline,level,style,detail,caps);
      if (rails && detail<2) terraceRails(kit,h,outline,level,rails,detail);
      if (detail<2 && (eavesEdges || planters)) {
        const edges=sidesOf(kit,outline,h.turn,undefined);
        for (const k of eavesEdges ?? []) if (edges[k]) tiledLip(edges[k],level,style);
        for (const [k,u] of planters ?? []) if (edges[k] && u>0 && u<1) {
          const {f,l}=edges[k], x=(u-.5)*l;
          // Sit inside the railing instead of projecting over the street.
          kit.material='clay';
          f.block(x-.45,x+.45,level,level+.35,-.65,-.27);
          kit.material='hedge';
          for (const p of [-.25,0,.25]) f.block(x+p-.17,x+p+.17,level+.35,level+(p ? .65 : .81),-.7,-.21);
        }
      }
      if (first+style.floors.length===look.floors.length) roofRooms(kit,h,year,outline,style,detail,level);
    }
    return;
  }
  const wings=roofParts(h,year);
  if (wings) {
    const draw=()=>{
      for (const wing of wings) if (year!==2026 || !coelhoStair(kit,h,wing,detail))
        raise(kit, h, wing.ring, wingBase(h,wing), wing.hung==null ? h.foot : wing.hung+1, { ...wingLook(h,look,wing,year), roofCaps:look.roofCaps, openEaves:h.eaves && h.outline && !wing.overhang ? {outline:h.outline,free:h.eaves} : undefined }, detail, h.joined, wing);
      if (year===2026 && detail<2) pintoPairBays(kit,h,detail);
      if (year===2026) conimbriga541Relief(kit,h,detail);
      if (year===2026) santana605Relief(kit,h,detail,ground);
      if (year===2026) sousa608Relief(kit,h,detail);
      if (year===2026) teresa615Relief(kit,h,detail);
      if (year===2026) pina600Relief(kit,h,detail);
      if (year===2026) conchada588Relief(kit,h,detail);
      if (year===2026) hodart610Relief(kit,h,detail);
      if (year===2026) coelho622Relief(kit,h,detail,ground);
      if (year===2026) rosas620Relief(kit,h,detail,ground);
      if (year===2026) simoes659Relief(kit,h,detail,ground);
      if (year===2026) alpoes674Relief(kit,h,detail,ground);
      if (year===2026) campos668Relief(kit,h,detail,ground);
      if (year===2026) cumeada670Relief(kit,h,detail,ground);
      if (year===2026) bras689Relief(kit,h,detail,ground);
      if (year===2026) joao692Relief(kit,h,detail,ground);
      if (year===2026) { deus611Relief(kit,h,detail); mouraRelief(kit,h,detail); junqueiroRelief(kit,h,detail); coelhoRelief(kit,h,detail); }
      if (h.courts && h.seed===1833170678 && wings.length===5)
        courtLining(kit,h.courts,look,h.foot,[h.floor],[wings[3].eaves,78.31,78.31,78.31],detail);
      const heads=h.courts && year===2026 ? velhaCourt(h,wings) : undefined;
      if (heads) courtLining(kit,h.courts!,look,h.foot,[62.4,65.8,69.2],heads,detail);
      if (h.courts && h.seed===COSTA_LOBO && wings.length===3 && detail<2) {
        coutinhosCourt(kit,h.courts.rings[0],year);
        coutinhosPortals(kit,h,openings(kit,h,year,ground)[0].floors[0],detail,look.land);
      }
    };
    const passage=year===2026 && detail<2 ? privatePlan(h) : undefined;
    if (passage) privateEntry(kit,passage,draw);
    else draw();
  } else if (look.retained) {
    if (year===2026 && h.seed===897452404) simaoCourt(kit,h,detail);
    if (year===2026 && h.seed===1802486806 && look.retained==='level') nogueiraProps(kit,ring,h.floor,h.foot,look.floors,detail);
    for (const side of sidesOf(kit,ring,h.turn,h.joined,h.open)) {
      if (standingWall(h,look,side)) retainedWall(kit,h,look,side,detail);
    }
    if (h.seed===1908497252 && look.front && detail<2) { const levels=look.floors.map((_,i)=>h.floor+look.floors.slice(0,i).reduce((a,b)=>a+b,0)); look.front(sidesOf(kit,ring,h.turn,h.joined)[0].f,levels,h.floor+look.floors.reduce((a,b)=>a+b,0),detail); }
    return;
  }
  if (h.front?.sideGate && year >= (h.front.from ?? 2026) && detail < 2) {
    const { f, l } = sidesOf(kit, ring, h.turn, h.joined)[0];
    const width = Math.max(0.9, h.front.gateWidth ?? 1.9);
    const start = h.front.sideGate === 'left' ? -l / 2 - width : l / 2;
    // At a wide yard leave the middle driveway open, with masonry below the railings.
    const spans = width > 6 ? 3 : 1;
    for (let i = 0; i < spans; i++) {
      if (i === 1) continue;
      const a = start + i * width / spans, b = a + width / spans;
      const p = f.at((a+b)/2, 0, -0.5);
      const base = ground?.(p.x, p.z) ?? h.floor + (look.land?.(p.x,p.z) ?? 0);
      kit.material = 'stoneOld';
      for (const x of [a + 0.1, b - 0.1]) free(f).block(x-0.1,x+0.1,base-0.2,base+2.55,-0.65,-0.34);
      if (spans > 1) free(f).block(a+0.2,b-0.2,base-0.2,base+0.5,-0.61,-0.38);
      if (h.front.gatePanel && spans === 1) {
        kit.material = h.front.gatePanel;
        const mid = (a+b)/2;
        for (const [left,right] of [[a+0.2,mid-0.01],[mid+0.01,b-0.2]])
          free(f).block(left,right,base+0.025,base+2.42,-0.54,-0.44);
        continue;
      }
      kit.material = 'iron';
      for (const height of [spans > 1 ? 0.52 : 0.2, 2.1, 2.28]) f.block(a+0.2,b-0.2,base+height,base+height+0.055,-0.52,-0.46);
      const count = Math.ceil((b-a-0.46) / (detail === 0 ? 0.14 : 0.27));
      for (let k=0; k<=count; k++) {
        const x = mix(a+0.23,b-0.23,k/count);
        f.block(x-0.021,x+0.021,base+0.05,base+2.44,-0.51,-0.47);
      }
    }
  }
  // The side gate belongs to the plot, including when its wings were surveyed separately.
  if (wings) {
    if (year===2026 && h.seed===2112117783) baixoPark(kit,h,detail);
    return;
  }
  if (yard) { court(kit, h, ring, look, detail, style === 'andalusi' || !!h.plot1000 || !!h.plot1185); return; }
  if (!h.courts && look.setback && !look.second && look.floors.length > 1) {
    // The penthouse starts behind the cornice. Keep the plot's side boundaries,
    // including the irregular back, and place a shallow terrace below it.
    const tiers = Math.max(1, Math.min(look.floors.length - 1, h.front?.setbackLevels ?? 1));
    const floors = look.floors.slice(0, -tiers), last = floors.length;
    const ledge = h.floor + floors.reduce((a, b) => a + b, 0);
    const circuit = upperCircuit(h,year,ring,look);
    if (circuit) {
      raise(kit,h,ring,h.floor,h.foot,{ ...look,floors,topWall:undefined,chimneys:0,dormer:false,
        roof:{form:'flat',over:0,pitch:0,tile:'gravel'} },detail);
      const bays = h.front?.bayParapets && !circuit.path.includes(0) && h.front.rows?.[last-1];
      if (bays) {
        const {f,l} = sidesOf(kit,ring,h.turn,h.joined,h.open)[0], step=(l-.4)/bays.length;
        const at = (i:number)=>(i-bays.length/2)*step;
        for (const match of bays.matchAll(/w+/g)) {
          const a=at(match.index), b=at(match.index+match[0].length);
          kit.material=look.wall;
          f.block(a,b,ledge-.04,ledge+.48,-.3,0);
          if (detail<2) {
            kit.material='lead';
            f.block(a-.025,b+.025,ledge+.48,ledge+.535,-.33,.025);
          }
        }
      }
      raise(kit,{...h,open:circuit.open,joined:undefined},circuit.outline,ledge,ledge+1,circuit.style,detail);
      if (year===2026 && h.seed===1893511818 && h.front?.profile?.eaves===37.61 &&
          ring.length===25 && Math.abs(ledge-25.4)<.02) nogueiraRoof(kit,ring,ledge,detail);
      return;
    }
    const depth = h.front?.setbackDepth ?? look.setbackDepth ?? 1.3;
    const inset = (a: P, b: P) => lerp(a, b, Math.min(tiers > 1 ? 0.55 : 0.3, depth / Math.hypot(a[0] - b[0], a[1] - b[1])));
    let attic = [inset(ring[0], ring[ring.length - 1]), inset(ring[1], ring[2]), ...ring.slice(2)];
    const start = clamp(h.front?.setbackStart ?? 0, 0, 0.8), end = clamp(h.front?.setbackEnd ?? 1, start+0.2, 1);
    if (h.front?.wingWall && !start && end < 1 && ring.length === 4 && !depth && !h.open?.length) {
      // Adjoining street wings under separate roofs on one surveyed plot.
      // Keep door and window centres measured along the entire lower wall.
      const length = Math.hypot(ring[0][0]-ring[1][0],ring[0][1]-ring[1][1]);
      for (const right of [false,true]) {
        const a = right ? end : 0, b = right ? 1 : end, offset = (a+b-1)*length/2;
        const wing = part(ring,a,0,b,1);
        const loucaShop=year===2026 && h.seed===1444402494 && h.front.profile?.eaves===30.02 && end===.386;
        raise(kit,h,wing,h.floor,h.foot,{
          ...look, floors: right ? floors : look.floors, wall: right ? h.front.wingWall : look.wall,
          ...(loucaShop ? {roof:{...look.roof,compound:loucaShopRoof(right)},chimneys:0,dormer:false} : {}),
          holes(s,i,l) {
            if (!s.first || i>=last) return look.holes(s,i,l);
            return look.holes(s,i,length).filter(o=>Math.abs(o.u-offset)<l/2)
              .map(o=>({ ...o, u:o.u-offset, rail:o.rail ? [o.rail[0]-offset,o.rail[1]-offset] as const : undefined }));
          }
        }, detail, right ? [true,!!h.joined?.[1]] : [!!h.joined?.[0],true]);
      }
      return;
    }
    let upperHouse = h, upperEdges: number[] | undefined;
    let beforeCut = attic;
    const corner = h.front?.setbackCorner == null ? undefined : ring[h.front.setbackCorner];
    const line = year === 2026 ? h.front?.profile?.ledge?.line : undefined;
    if ((corner || line) && !start && end === 1) {
      // Use the existing outline instead of stretching two short side segments.
      // A single straight cut yields a rear block. Reject a cut through two wings.
      const [a,b] = line ?? ring, edges = ring.map((_,i)=>i), pivot = line ? a : corner!;
      const wing = clip(ring,(x,z)=>(z-pivot[1])*(b[0]-a[0])-(x-pivot[0])*(b[1]-a[1]),edges);
      const cut = edges.indexOf(-1);
      if (cut >= 0 && cut === edges.lastIndexOf(-1) && wing.length >= 3 && !edges.includes(0)) {
        beforeCut = ring;
        attic = [...wing.slice(cut),...wing.slice(0,cut)];
        upperEdges = [...edges.slice(cut),...edges.slice(0,cut)];
        upperEdges[0] = 0;
      }
    } else if (end < 1 && attic.length === 4) {
      attic = part(attic,start,0,end,1);
    } else if (start || end < 1) {
      const [a,b] = attic;
      const [x0,z0] = lerp(a,b,start), [x1,z1] = lerp(a,b,end);
      const edges = h.front?.sides ? attic.map((_,i)=>i) : undefined;
      let wing = start ? clip(attic, (x,z) => (x0-x)*(b[0]-a[0]) + (z0-z)*(b[1]-a[1]),edges) : attic;
      if (end<1) wing = clip(wing,(x,z) => (x-x1)*(b[0]-a[0]) + (z-z1)*(b[1]-a[1]),edges);
      if (wing.length >= 3) {
        upperEdges = edges;
        attic = wing;
      }
    }
    // Fornalhinha 1153: the gallery occupies only the front corner. The
    // two rear pitches reach the full width of the building.
    const fornalhinhaCorner=year===2026 && h.seed===1332177629 && h.front?.profile?.eaves===32.03
      && h.front.profile.measured?.outline.length===8 && ring.length===6;
    if(fornalhinhaCorner){
      attic=h.front!.profile!.measured!.outline;
      upperEdges=[0,1,2,3,4,5,-1,-1];
    }
    // At an ordinary setback the return is shorter too. Rebase its exposed
    // interval before distributing windows, or the last one may fall outside.
    if (!upperEdges && !start && end === 1 && depth > 0 && h.front?.sides && h.open?.some(Array.isArray)) {
      upperEdges = ring.map((_,i)=>i);
      beforeCut = ring;
    }
    // Preserve the surveyed portions of surviving side walls after either cut.
    if (upperEdges) {
      const open: NonNullable<House['open']> = [];
      for (const entry of h.open ?? []) {
        const old = typeof entry === 'number' ? entry : entry[0], k = upperEdges.indexOf(old);
        if (k < 0) continue;
        if (typeof entry === 'number') open.push(k);
        else {
          const p = attic[k], q = attic[(k+1)%attic.length];
          const cut = Math.hypot(p[0]-beforeCut[old][0],p[1]-beforeCut[old][1]);
          const from = Math.max(0,entry[1]-cut), to = Math.min(Math.hypot(q[0]-p[0],q[1]-p[1]),entry[2]-cut);
          if (to > from) open.push([k,from,to]);
        }
      }
      upperHouse = { ...h, open };
    }
    const ivoLip = line && (h.seed===677950426 || h.seed===1507767100);
    const maio = year===2026 && h.seed===2063381237 && h.front?.profile?.eaves===35.8 && Math.abs(ledge-33.44)<.02;
    const louca = year===2026 && h.seed===670609983 && h.front?.profile?.eaves===27.74;
    raise(kit, h, ring, h.floor, h.foot, { ...look, floors, topWall: undefined, chimneys: 0, dormer: false, roof: { form: 'flat', over: 0, pitch: 0, tile: (line && !ivoLip) || louca ? 'gravel' : h.seed===2071192388 ? 'concrete' : 'tile' } }, detail);
    if (louca) loucaHall(kit,h,detail);
    if (h.front?.setbackRail && detail<2 && depth>0) {
      const {f,l}=sidesOf(kit,ring,h.turn,h.joined,h.open)[0];
      balcony(f,-l/2+.1,l/2-.1,ledge,.12,'iron',look.wall,look.band,detail,h.front.setbackRail);
    }
    if (h.front?.ledgeEaves && detail < 2 && depth > 0) {
      const lower=sidesOf(kit,ring,h.turn,h.joined,h.open);
      for (const k of h.front.ledgeEaves===true ? [0] : h.front.ledgeEaves) if (lower[k]) tiledLip(lower[k],ledge,look);
    }
    if ((h.front?.ledgeRails || h.front?.ledgeHeight) && detail < 2) {
      const {f,l} = sidesOf(kit,ring,h.turn,h.joined,h.open)[0];
      const spans = depth > 0 && !start && end === 1 && h.front.ledgeHeight ? [[0,1]] : [[0,start],[end,1]];
      for (const [a,b] of spans) if ((b-a)*l>0.5) {
        const left=(a-.5)*l,right=(b-.5)*l;
        const height=clamp(h.front.ledgeHeight ?? 0,0,look.floors[last]);
        if (h.front.ledgeRails && height>0) {
          kit.material=look.wall;
          f.block(left,right,ledge,ledge+height,-.26,0);
          kit.quad(f.at(left,ledge,-.26),f.at(right,ledge,-.26),f.at(right,ledge+height,-.26),f.at(left,ledge+height,-.26),f.out.clone().negate());
          kit.material=look.band;
          for(const x of [left,right-.19]) f.block(x,x+.19,ledge,ledge+height,-.27,.08);
          for(const y of [ledge+height*.55,ledge+height]) f.block(left,right,y-.095,y+.03,-.28,.115);
        }
        if (h.front.ledgeRails) balustrade(free(f),left,right,ledge+height,true,look.band);
        else {
          kit.material = look.wall;
          free(f).block((a-0.5)*l,(b-0.5)*l,ledge,ledge+clamp(h.front.ledgeHeight ?? 0,0,2),-0.26,0);
        }
      }
    }
    if (maio) {
      const {attic,back,roof}=loucaSquare(ring);
      coverMeasured(kit,back,sidesOf(kit,back,h.turn,undefined),ledge,look,roof.slopes,'tile',roof,detail);
      raise(kit,{...h,open:undefined,joined:undefined},attic,ledge,ledge+1,{
        ...look,floors:look.floors.slice(last),base:undefined,low:undefined,chimneys:0,dormer:false,
        roof:{form:'flat',over:.04,pitch:0,tile:'tile'},
        holes:(s,i,l)=>s.first?look.holes(s,last+i,l):[],
      },detail);
      return;
    }
    // The upper volume starts a fresh local floor count. Keep the street edge
    // of each round window, without repeating entry lights above the cornice.
    const roundLights = look.roundLights?.filter(([i])=>i>last).map(([i,u,edge,pos])=>[i-last,u,edge,pos] as const);
    // Montarroio 3508, 3882 and 3796: measured roof coordinates start at the inset storey,
    // not the lower facade. Keep the terrace clear of the chimney.
    // Rua Direita 2122 and 6185 and Praça do Comércio 2097 use the ordinary setback.
    if(fornalhinhaCorner){
      const top=32.04;
      const canopy=[ring[0],attic[0],attic[7],attic[6]].map(([x,z])=>v3(x,top,z));
      kit.material='white';
      kit.loft(canopy.map(v=>v.clone().addScaledVector(DOWN,.13)),canopy,[true,true]);
      if(detail<2){
        const [p,q]=canopy;
        const l=Math.hypot(q.x-p.x,q.z-p.z);
        const face=facade(kit,p.x,p.z,(p.z-q.z)/l,(q.x-p.x)/l);
        for(const x of [.1,l-.12])face.block(x-.055,x+.055,ledge,top-.12,-.14,-.03);
      }
    }
    const insetRoof = year === 2026 && !h.lidar && (fornalhinhaCorner ||
      ([611039161, 1538841906, 1742860978, 1064821724, 677950426, 1507767100].includes(h.seed) && line) ||
      h.seed===621273907 || h.seed===1502345099 || h.seed===547384466 || h.seed===595942384)
      ? h.front?.profile?.measured : undefined;
    const velha = year===2026 && !h.lidar ? velhaAttic(h,attic) : undefined;
    const pinkCorner = year===2026 && !h.lidar ? maioAttic(h,attic) ?? cabreiraAttic(h,attic) ?? corpoGable(h,attic) : undefined;
    if (year===2026) corpoVeranda(kit,h,attic,ledge,detail===2);
    const roof = pinkCorner ? {...look.roof,compound:pinkCorner} : velha ? {...look.roof,compound:velha} : insetRoof && insetRoof.outline.length === attic.length &&
      insetRoof.outline.every(([x,z],i) => Math.hypot(x-attic[i][0],z-attic[i][1]) < .01)
      ? { ...look.roof, compound: insetRoof.roof } : look.roof;
    raise(kit, upperHouse, attic, ledge, ledge + 1, { ...look, roof, wall: look.topWall ?? look.wall, topWall: undefined, floors: look.floors.slice(last), base: undefined, low: undefined, land: undefined,
      ...(velha ? {tileLip:0,chimneys:0,dormer:false} : {}),
      ...(fornalhinhaCorner ? {chimneys:0,dormer:false} : {}),
      ...(pinkCorner ? {chimneys:0,dormer:false} : {}),
      roundLights, passage:undefined, entryLights: undefined,
      lower: false, holes: (side, i, length) => {
        if (!upperEdges || side.edge == null) return look.holes(side, last + i, length);
        const edge = upperEdges[side.edge];
        return edge < 0 ? [] : look.holes({ ...side, edge }, last + i, length);
      } }, detail);
    return;
  }
  const early = earlyWings(h,ring,look);
  if (early) {
    for (const section of early) raise(kit,h,section.ring,h.floor,h.foot,section.look,detail);
    return;
  }
  // a deep plot: the house itself in front, a lower part behind it
  if (cut < 1) {
    const left = dice(h.seed, 97) < 0.5, wide = mix(0.5, 1, dice(h.seed, 98));
    raise(kit, h, part(ring, 0, 0, 1, cut), h.floor, h.foot, look, detail);
    const low = rearStoreys(h), back: Look = { ...look, floors: look.floors.slice(0, low), jetty: 0, posts: undefined, chimneys: 0, dormer: false, cornice: undefined, belts: undefined, corners: undefined, seam: undefined, parapet: false, stair: undefined, roof: { ...look.roof, form: 'gable', over: Math.min(0.3, look.roof.over) }, holes: (s, i, l) => s.face === 'front' ? [] : look.holes(s, i, l) };
    raise(kit, h, part(ring, left ? 0 : 1 - wide, cut, left ? wide : 1, 1), h.floor, h.foot, back, detail, [!!h.joined?.[0] && (left || wide > 0.97), !!h.joined?.[1] && (!left || wide > 0.97)]);
    return;
  }
  const passage=year===2026&&detail<2?privatePlan(h):undefined;
  if(passage){privateEntry(kit,passage,()=>raise(kit,h,ring,h.floor,h.foot,look,detail));openLeaves(kit,passage);}
  else raise(kit, h, ring, h.floor, h.foot, look, detail);
  roofRooms(kit,h,year,ring,look,detail,h.floor + look.floors.reduce((a,b) => a+b, 0));
}

// A round bay cuts through the main roof. Each frame lies in the tangent
// plane of its own opening, with a reveal deep enough to meet the drum.
function roundBay(kit:MeshKit, x:number, z:number, bay:NonNullable<NonNullable<House['front']>['roundBay']>, foot:number, detail:Detail) {
  const {radius:r,top,peak,sills,finish,dome}=bay;
  const segments=bay.octagonal ? 8 : detail===2 ? 16 : 40;
  const base=!sills.length ? foot : dome ? sills[0]-.65 : bay.octagonal ? sills[0]-1.15 : foot-.35;
  kit.material=finish;
  turned(kit,x,z,[[r,base],[r,top]],segments);
  kit.material='stone';
  turned(kit,x,z,[[r,top-.31],[r+.09,top-.22],[r+.19,top-.13],[r+.19,top]],segments);
  if (!dome && sills.length) turned(kit,x,z,[[r+.05,base],[r+.05,sills[0]-.36],[r+.12,sills[0]-.28],[r+.12,sills[0]-.17],[r,sills[0]-.17]],segments);
  kit.material='tile';
  if (dome) {
    const arc:[number,number][] = Array.from({length:10},(_,i)=>{
      const t=i*Math.PI/18;
      return [(r+.22)*Math.cos(t),top+(peak-top)*Math.sin(t)];
    });
    turned(kit,x,z,arc,segments);
  } else turned(kit,x,z,[[r+.27,top-.04],[r+.27,top+.07],[.04,peak],[0,peak]],segments);
  if (detail===2) return;
  for (const [i,y] of sills.entries()) {
    const height=Math.min(2.42,(sills[i+1] ?? top)-y-.51);
    if (!dome) {
      kit.material='white';
      turned(kit,x,z,[[r,y-.62],[r+.07,y-.59],[r+.07,y-.46],[r,y-.43]],segments);
    }
    const count=dome ? 4 : bay.octagonal ? 8 : 7;
    for(let k=0;k<count;k++) {
      const angle=k*2*Math.PI/count+(bay.octagonal ? Math.PI/8 : .19);
      const recess=bay.octagonal ? r*(1-Math.cos(Math.PI/8)) : 0;
      const f=facade(kit,x-recess*Math.cos(angle),z-recess*Math.sin(angle),Math.cos(angle),Math.sin(angle));
      if (!i && !dome && !bay.octagonal && detail===0) {
        kit.material='stoneOld';
        f.block(-.61,.61,y-1.85,y-1.12,r-.14,r+.08);
        kit.material='glass';
        f.panel(-.51,.51,y-1.75,y-1.22,r+.09);
        kit.material='iron';
        for(let j=-3;j<=3;j++) f.block(.14*j-.015,.14*j+.015,y-1.75,y-1.22,r+.09,r+.13);
      }
      if (dome) {
        const centre=f.at(0,y+.13,r+.02);
        const point=(j:number,w:number)=>f.at(Math.cos(j*Math.PI/10)*w,y+.13+Math.sin(j*Math.PI/10)*w,r+.02);
        for(let j=0;j<20;j++) {
          kit.material='glass';
          kit.tri(centre,point(j,.23),point(j+1,.23),f.out);
          kit.material='white';
          kit.quad(point(j,.23),point(j,.32),point(j+1,.32),point(j+1,.23),f.out);
        }
        continue;
      }
      kit.material='white';
      f.block(-.61,.61,y-.1,y+height+.1,r-.13,r+.05);
      f.block(-.68,.68,y-.15,y-.04,r-.13,r+.16);
      kit.material='glass';
      f.panel(-.51,.51,y,y+height,r+.062);
      kit.material='ironWhite';
      f.block(-.03,.03,y,y+height,r+.06,r+.1);
      for (const v of [.42,.75]) f.block(-.51,.51,y+v*height-.03,y+v*height+.03,r+.06,r+.1);
    }
  }
}

function roofRooms(kit: MeshKit, h: House, year:number, ring:P[], look:Look, detail:Detail, level:number) {
  if (year===2026) baixoPark(kit,h,detail);
  if (year===2026) inesCover(kit,h,detail);
  if (year===2026) jacintoPergola(kit,h);
  if (year===2026) caisFrame(kit,h);
  if (year===2026 && h.seed===1116504398) simaoStacks(kit,h,detail);
  if (year===2026 && h.seed===1504182253) loucaLantern(kit,h);
  if (year===2026 && h.seed===1131639829 && h.front?.profile?.eaves===24.34) nogueiraRim(kit,ring);
  if ((year===2026 || year===1960) && (h.seed===1421118503 || h.seed===145862614)) largoDetails(kit,h,detail);
  if (year===2026 && (h.seed===802625518 || h.seed===128961552 || h.seed===407454258))
    navarroDetails(kit,h,ring,detail);
  if (year===2026 && (h.seed===934150814 || h.seed===847021152) &&
      h.lidar?.parapets && Math.abs(level-(h.seed===934150814?30:29.35))<.01) {
    const k=Math.SQRT1_2;
    const deck=(x:number,z:number,w:number,d:number,top:number)=>{
      const f=facade(kit,x,z,-k,k);
      kit.material=look.wall;
      f.block(-w,w,level-.02,top,-d,d);
      facade(kit,x,z,k,-k).panel(-w,w,level,top,d);
      kit.material='gravel';
      f.block(-w,w,top,top+.035,-d,d);
      return f;
    };
    if (h.seed===847021152) {
      for (const [x,z,w,d] of [[80.5,538,4.87,4.93],[86.6,542.1,1.52,4.08]]) {
        const f=deck(x,z,w,d,30.77);
        kit.material='stone';
        for(const s of [-1,1]) {
          f.block(-w,w,30.8,31.54,s*(d-.09)-.09,s*(d-.09)+.09);
          f.block(s*(w-.09)-.09,s*(w-.09)+.09,30.8,31.54,-d,d);
        }
      }
    } else {
      const f=deck(65,511.25,1.65,2.1,31.15);
      kit.material='lead';
      const corners=[[-1.65,-2.1],[1.65,-2.1],[1.65,2.1],[-1.65,2.1]];
      for(const [i,[u,v]] of corners.entries()) {
        const [a,b]=corners[(i+1)%4];
        kit.tri(f.at(u,31.19,v),f.at(a,31.19,b),f.at(0,33.92,0),UP);
      }
      // Only the raised grid visible in both flights, without equipment.
      const grid=facade(kit,73,522,-k,k);
      kit.material='lead';
      for(let i=-5;i<=5;i++) {
        const u=1.94*i;
        grid.block(u-.065,u+.065,31.81,31.96,-4.65,4.65);
        for(const v of [-4.56,4.56]) grid.block(u-.07,u+.07,30,31.86,v-.07,v+.07);
      }
      for(let i=-4;i<=4;i++) grid.block(-9.76,9.76,31.84,31.99,1.14*i-.07,1.14*i+.07);
    }
  }
  const bay = year===2026 && (h.farBay ?? h.front?.roundBay);
  if (bay) {
    const [x,z]=fromFront(ring,...bay.centre);
    // A solid rooftop drum has no observed windows or projecting lower storeys.
    if (inRing(x, z, ring) && !(bay.far && detail<2)) roundBay(kit,x,z,bay,bay.sills.length ? h.foot : level,detail);
  }
  const wing = year===2026 && h.front?.atticWing;
  if (wing && wing.eaves>level && wing.ridge>wing.eaves) {
    const {width:w,depth:d,eaves,ridge}=wing;
    const room=[[0,0],[w,0],[w,d],[0,d]].map(([u,v])=>fromFront(ring,u,v));
    // Follow the left party wall when it meets the street at an oblique angle.
    const last=ring[ring.length-1];
    const span=Math.hypot(last[0]-ring[0][0],last[1]-ring[0][1]);
    if (span>d) room[3]=lerp(ring[0],last,d/span);
    if (room.every(p=>onSlab(p,ring))) {
      raise(kit,{...h,open:undefined,joined:undefined,front:undefined},room,level,level+1,{
        wall:look.wall, band:look.band, frame:look.frame, wide:.11, deep:.14, floors:[eaves-level],
        roof:{form:'hip',tile:'tile',pitch:.55,rise:ridge-eaves,over:.22},
        holes:s=>s.first ? [{u:0,half:.64,y0:.58,y1:2.4,pane:'casement'}] : [],
      },detail);
    }
  }
  if (year===2026 && !h.courts && look.roof.form==='flat' && h.front?.roofSteps) {
    let slab=ring, elevation=level;
    for(const {box:[a,b,c,d],height,wall} of h.front.roofSteps) {
      const room=[[a,b],[c,b],[c,d],[a,d]].map(([u,v])=>fromFront(h.outline ?? ring,u,v));
      if (!(height>0 && c>a && d>b) || room.some((p,i)=>!onSlab(p,slab) || !onSlab(lerp(p,room[(i+1)%4],.5),slab))) break;
      elevation=raise(kit,{...h,open:undefined,joined:undefined},room,elevation,elevation+1,{
        wall:wall ?? look.wall, band:look.band, wide:.06, deep:.12, floors:[height],
        // The four light wells belong to the main Magalhães deck only.
        roof:{...look.roof,over:.06,...(h.seed===1919058212 ? {compound:undefined} : {})}, holes:()=>[],
      },detail);
      slab=room;
    }
  }
  const turret=year===2026 && !h.courts && look.roof.form==='flat' && h.front?.turret;
  if (turret && turret.radius>0 && turret.height>0 && turret.rise>0) {
    const {centre,radius:r,height,rise,finish,cap,slots}=turret;
    const [x,z]=fromFront(ring,...centre), top=level+height, segments=detail===2 ? 10 : 24;
    if (inRing(x, z, ring)) {
      kit.material=finish;
      turned(kit,x,z,[[r,level-.08],[r,top-.24],[r+.18,top-.16],[r+.18,top]],segments);
      if (detail!==2 && slots) {
        const f=sidesOf(kit,ring,h.turn,undefined)[0].f;
        const face=facade(kit,x,z,f.out.x,f.out.z);
        kit.material='iron';
        for(let i=0;i<slots;i++){
          const u=r*((i+.5)/slots-.5);
          const d=Math.sqrt(r*r-u*u);
          face.block(u-.08,u+.08,level+.12,level+height*.57,d-.15,d+.018);
        }
        kit.material='stoneAncaOld';
        for(let i=1;i<=3;i++) {
          const y=level+height*.14*i;
          face.block(-r*.57,r*.57,y,y+.09,r*.8,r+.06);
        }
      }
      kit.material=cap;
      turned(kit,x,z,[[r+.22,top-.01],[r+.22,top+.08],[.045,top+rise]],segments);
    }
  }
  if (!h.courts && h.front?.roofRooms && year >= (h.front.from ?? 2026) && ring.length === 4 && look.roof.form === 'flat') {
    let y = level;
    for (let i = 0; i < h.front.roofRooms; i++) {
      const box = i ? h.front.upperRoomPlan : h.front.roomPlan;
      const rooms = box && 0<box[0] && box[0]<box[2] && box[2]<1 && 0<box[1] && box[1]<box[3] && box[3]<1
        ? part(ring,...box)
        : part(ring, 0.28 + i * 0.03, 0.19 + i * 0.09, 0.61, 0.79);
      const height = i ? 2.35 : 2.7;
      raise(kit, { ...h, joined: undefined, open: undefined }, rooms, y, y + 1, {
        wall: look.wall, band: look.band, frame: look.frame, wide: 0.06, deep: 0.12, floors: [height],
        roof: { ...look.roof, over: 0.18 },
        holes: (s, _, length) => !h.front?.upperRoomPlan && s.first && length > 4 ? [-1, 1].map(k => ({
          u: k * length * 0.19, half: 0.56, pane: 'plain', y0: 0.95, y1: 1.85
        })) : [],
      }, detail);
      y += height;
    }
  }
}
