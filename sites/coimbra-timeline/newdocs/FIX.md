# What the newly brought documents change

Joined 25.12.2026 from newdocs/<key>.md, read twice. Evidence is there and in newdocs/facts.json. State: open / DONE / roads / later.

## N1. [A] houses — Register of the town's own houses, 1532, 26 of them with sizes: median front 3.85 m (2.2 to 11 m), depth about 2.5 times the front, 61 % under 40 m2. The register of 1504 also gives about 4.5 m as the commonest front.
- state: DONE 21:50 (plots 4 x 9.5 in the Baixa, later broad houses split in the old plots; median front low town 4.5 m, 1576 houses)
- ours: public/y1500/town.json.gz, 1483 houses without farms: median front 5.99 m, depth 1.33 times the front, 41 % under 40 m2; scripts/town/plots.mjs:267-270, quarters.json baixa-1400 plot [5.6, 9], alta-1300 [6.2, 9] (ours is wrong; 1500)
- mend: In 1500 bring town plots to fronts of 3.3-4.5 m and a depth of twice the front or more (Baixa about [4, 9.5]). NARROW = 3 in plots.mjs:17 has to come down a little. Check the number of houses against the count of inhabitants of 1527 afterwards.
- source: library/coimbra/books/trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf (ours, listed as unopened; it can be read with newdocs/houses/read-trindade-scan.py); cunha-2012-casa-corrente, Trindade pp. 140-141 (table and graph I); Cunha p. 43 note 19; place: all town quarters of 1500, first the Baixa

## N2. [A] houses — Rua da Calcada in 1532: most houses had three storeys; houses of four, five and six storeys are 20 % of the whole register, all of them in this street, with a few one-storey houses among them. Three storeys were already required of a new house there in 1451.
- state: DONE (quarters.json `along`: 3-6 storeys on the Calcada in 1500, low end most)
- ours: y1500: 38 houses within 7 m of the street line: 16 of two storeys, 21 of three, 1 of four; quarters.json:31 baixa-1400 floors [2, 3] (ours is wrong; 1500)
- mend: Along rua-ferreira-borges-1392 use storeys 3 to 6, mostly 3, with one house in ten of a single storey. Keep the other streets at 1-2.
- source: trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf; trindade-2002-calcada/text.txt, Trindade 2002 pp. 141-143, graph II and the drawn street front on p. 142; Praca e Calcada pp. 134, 138; place: rua-ferreira-borges-1392 (the Calcada)

## N3. [A] houses — Rua da Sofia: an order of the 1530s asked for houses of two upper floors over the ground floor, with the whole front of stone and lime.
- state: DONE
- ours: quarters.json:41 sofia-1540 floors [2, 3]; in y1660 about 39 of the 60 ordinary houses there have two storeys (ours is wrong; 1660)
- mend: sofia-1540 floors [3, 3], plastered stone fronts, no visible timber.
- source: trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf; trindade-2002-calcada/text.txt, Trindade 2002 p. 81 note 280; Praca e Calcada p. 138 and note 58; place: rua-da-sofia-1535

## N4. [A] houses — Of about 24 ordinary houses drawn on Couraca de Lisboa none has a dormer. On the square of Samsao in 1796 one house of five has two small ones.
- state: DONE
- ours: lib/town/houses.ts:366 modest(): dormer on 16 % of houses of two storeys and more from 1750; 306 houses in y1777 (ours is wrong; 1777)
- mend: In 1777 about 2 %, only on large houses at squares. Leave 1873: the photograph before 1866 shows several dormers.
- source: images/portugal/c1772-1800-profiles-couraca-de-lisboa-houses-portugal-142.jpg; images/coimbra/1796-magne-santa-cruz-square-panorama-coimbra-1.png (both in our catalogue; houses not counted before), both profiles; right end of the panorama; place: all ordinary houses

## N5. [A] houses — Balconies are rare in 1777: on Couraca de Lisboa only the one four-storey house has them, three windows of its main floor. On the square of Samsao two houses of five have them, with thin dark upright bars, on one or two floors.
- state: DONE
- ours: houses.ts:360-361 modest(): tall window with a balcony on 20 % of houses in any street; 363 of 1745 in y1777 (ours is wrong; 1777)
- mend: None in lanes and on houses under three storeys; up to 40 % on squares and main streets. The metal rail from 1750 (line 361) agrees with the drawings.
- source: the same two drawings, lower profile, right half; right end of the panorama; place: all ordinary houses

## N6. [A] houses — Chimneys: about 7 of 24 houses on Couraca de Lisboa and 2 of 5 on Samsao, drawn as a broad flat stack with a row of small holes under a flat top. In the early 16th century they were still scarce in ordinary houses in Portugal; smoke went out through lifted tiles.
- state: DONE (holed flat stacks until 1850)
- ours: houses.ts:340 medieval(): 18 % in 1500; line 366 modest(): 55 % in 1660 and 1777 (1048 of 1974); lines 275-280 a shaft 0.7-1.2 m wide and 0.6 m deep (ours is wrong; 1500, 1660, 1777)
- mend: 1500: 2-3 %, only houses of three storeys and more (B). 1777: 30-35 %, stacks 1.2-1.5 m wide with small holes (A). 1660: nothing known, not more than in 1777.
- source: the same two drawings; trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf; cunha-2012, both drawings; Trindade pp. 65-66; Cunha p. 47; place: all ordinary houses

## N7. [A] houses — Materials written of for houses in Coimbra in the 14th to 16th centuries: stone and lime, timber, brick, adobe, tiles. Thatch is not among them, though it is listed for Guimaraes, Ponte de Lima and Sintra. The walls of a house by the castle gate were rendered by 1503.
- state: DONE (thatch only on farms)
- ours: houses.ts:335 medieval(): thatch on 6 % of low houses in 1500 and 30 % in 1185, 2.2 times more on farms (ours is wrong; 1185, 1500)
- mend: Town houses of 1500: no thatch. For 1185 there is no source: keep it as a guess or drop it. Farms may keep it (C).
- source: trindade-2002/trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf, pp. 64, 80-82, note 280; place: all town quarters of 1500

## N8. [A] houses — In the lower town rooms are traditionally darkened by timber shutters on the inside. No outer boards are named.
- state: DONE
- ours: houses.ts:360-361 modest(): 12 % of windows are old ones, most of them drawn as closed outer boards, green after 1800; line 402 villa(): a quarter closed with green boards (ours is wrong; 1873, 1934, 2026)
- mend: On old town houses replace the closed green boards by a window with light boards behind the glass. For villas the source says nothing.
- source: library/cunha-2012-casa-corrente/text.txt, printed p. 85; place: modest houses

## N9. [A] houses — Fronts on Couraca de Lisboa open to the street below by doors, one to eight in a row, and by low slits; ground-floor windows are few. Upper windows sit high under the eaves. Two houses have a stone stair along the wall up to a raised door.
- state: DONE for doors and slits; outer stairs in town: open
- ours: houses.ts:374 modest(): one door, and in houses that are not shops a window 0.72 m wide in 55 % of the other bays; no outer stair anywhere (ours is wrong; 1777)
- mend: 1777: two or more doors on fronts from 6 m; slits about 0.8 x 0.2 m instead of most ground-floor windows; an outer stone stair on a few houses standing on a slope, which would also cure doors hanging over the ground (review/eyes.md:28).
- source: images/portugal/c1772-1800-profiles-couraca-de-lisboa-houses-portugal-142.jpg, both profiles, enlarged in newdocs/houses/houses-couraca-de-lisboa-1772-1800-enlarged.jpg; place: alta-1700, couraca-de-lisboa

## N10. [A] plans — Slaughterhouse of 1897: a square building round a court at the north edge of the Santa Cruz quarter. Named on Calmeiro's fig. 3, drawn to shape on her fig. 4; the map of 1947 has the same building 10-25 m from it, and the 1929 plan a building with a court there.
- state: open
- ours: Not in monuments.json; cards/list-town.json has `matadouro` at about (383,-611), some 330 m away (ours is wrong; 1934)
- mend: Add from 1897: outline (607,-371)(664,-347)(648,-311)(591,-335), court (612,-360)(647,-346)(638,-326)(602,-340), place good to about 10 m; height unknown. Correct the place in list-town.json to about (627,-341)
- source: calmeiro-evolution-and-permanence-in-coimbra-phoebus-calmeiro-1.pdf; Rochette fig. 5D, figs 3 and 4; place: matadouro

## N11. [A] plans — Avenida Fernao de Magalhaes was already so named on 30 November 1933, when its widening from the Portagem to the street of the gasworks was only proposed.
- state: open
- ours: streets.json `avenida-fernao-de-magalhaes` (and -2 to -5) from 1942, 'the year is a guess'; until then rua-da-madalena and rua-dos-oleiros on that line (ours is wrong; 1934)
- mend: In 1934 keep the old width of rua-da-madalena and rua-dos-oleiros but show the name Avenida Fernao de Magalhaes (their old names in brackets); keep the wide avenue for later
- source: calmeiro-evolution-and-permanence-in-coimbra-phoebus-calmeiro-1.pdf (the same in library/calmeiro-2021), note 27; place: avenida-fernao-de-magalhaes

## N12. [A] plans — Main streets of the Santa Cruz quarter (Sa da Bandeira, Alexandre Herculano, Castro Matoso, Tomar, Garrett) were all opened at the end of 1889; the avenue at first only as a street 20 m wide.
- state: open
- ours: streets.json, years marked as guesses: rua-alexandre-herculano 1895, rua-castro-matoso 1900, rua-de-tomar 1905, rua-almeida-garrett 1905 (ours is wrong; 1889-1934)
- mend: Set `from` to 1889 for these four. None of our nine years changes its look
- source: library/calmeiro-2021/text.txt, met while checking the new article, p. 131; place: bairro-de-santa-cruz

## N13. [A] views — In 1873 the ground between the Botanic Garden street, the aqueduct and the convent of Sant'Ana has no houses at all. It holds two plots of trees planted in a chequer, trees along the road, and a wide open road-square before the convent. The convent's plan of 1873-74 shows this. Vivian's view of 1839 shows the same place open as far as the garden gate, Sao Bento and the aqueduct.
- state: open
- ours: public/y1873/town.json.gz has six invented 'farm' houses on this ground, with fronts at [573.3,340.2], [543.4,349.1], [508.0,315.0], [505.4,336.8], [505.6,360.1] and [617.0,338.5]. They hide the convent and the garden gate. (ours is wrong; 1873)
- mend: Remove the six houses in 1873. Keep the area x 500-660, z 300-355 free of generated houses and plant the two chequered plots shown on the plan. For 1777 there is no witness either way; an empty square is the safer guess.
- source: catolharsobrepassado-doc-3df1386.pdf (Haghe after Vivian, 1839), read together with our images/coimbra/1873-1874-convent-of-santa-ana-and-grounds-coimbra-304.jpg, catalogue p. 12; plan, north of the convent (crop newdocs/views/views-santana-1874-plan-fountain.jpg); place: estrada-de-santana, santa-ana

## N14. [A] views — The whole east side of Rua de Sao Joao facing the church was a closed block of tall houses, with a second block south of the lane. The south corner house had shop doors, single balconies on the first floor, an iron balcony round the corner on the third floor and a set-back attic, 5 levels in all. North of it stood a long lower house of 5-6 bays, then a narrow one with a small triangular pediment. The storey plan of 1943 gives plots and levels for every pulled-down house.
- state: open
- ours: y1934/town.json.gz has two loose cottages on that side, [64.8,10.4] 4.5 x 3.7 m and [62.8,-3.7] 4 x 3.7 m, two floors each, on grass. Behind them are backs of houses with random floors (2-4). (ours is wrong; 1934; probably 1873 in outline)
- mend: Use the plots and levels of the 1943 plan. Block one: [64.1,-18.7], [77.8,-21.6], [97.5,14.9], [70.9,20.9]. Block two: [72.3,26.3], [98.7,20.4], [103.7,40.3], [76.0,39.2]. House lines, levels and the conversion to our metres are in newdocs/views/rua-de-sao-joao.json. The same conversion serves the other pulled-down houses, about 130.
- source: photos/coimbra-foto-estampa2.png (pen drawing of 1988 after older photographs), confirmed by our alta-46 (about 1935) and the storey plans alta/1943-number-of-storeys... and alta/1943-storeys...coloured, whole picture; viewer at about [50,45] looking north; place: rua-de-sao-joao-velha

## N15. [A] views — The street itself was about 6.4 m wide at the bishop's arch, 8.6-9 m beside the church and about 10 m at its south end. The church forecourt lay lower than the street, behind a low wall, with some six wide steps down to it.
- state: open
- ours: data/streets.json rua-de-sao-joao-velha: width 5.5 m, line [54,-43],[58,-18],[62,10],[65,31]. That is 3-4 m too far west. (ours is wrong; 1934, probably 1873)
- mend: Line about [60.9,-22],[63,-2],[65,12],[66.5,22]; width 6.4 at the arch, 8.8 by the church, 10 at the south. Forecourt ring [37.5,10.9],[58.8,3.7],[61.2,24.3],[43.8,30.4], lower than the street, with a wall and steps.
- source: photos/coimbra-foto-estampa2.png with our alta/c1942-1960-number-of-storeys-of-the-demolished-houses-alta-7.png, foreground left; plan fitted at 1.2 m on the church front; place: rua-de-sao-joao-velha, sao-joao

## N16. [A] views — Along the lower town the river was held by a sheer stone wall some 4-5 m high. Its top was level with the riverside road and with the roadway of the bridge, and houses and garden walls stood right behind it. Flights of steps led down to the water.
- state: open
- ours: data/walls.json quay-ameias (from 1840) and quay-park (from 1888): height 1.6 m at the water's edge. A green slope rises behind them to the road, seen in our drawings of 1873 and 1934. (ours is wrong; 1873, 1934)
- mend: Raise the top of both quays to the level of the road and bridge head (about 4-5 m over the water, some 20-20.5 m over the sea by the old bridge). Fill the ground behind to that level, with no green slope, and add stairs to the water. Trust 'known' for the existence, 'restored' for the exact height.
- source: photos/coimbra-foto-card00537-fr.jpg (postcard, about 1905-10); our gaps1-248 (Fillon, about 1860), portugal-508 (1870), portugal-576 (Biel), middle of the picture, whole width; place: quay-ameias, quay-park

## N17. [A] views — The crossing of the new cathedral is a large pale SQUARE block standing clear of the roofs. It has a straight cornice with pinnacles at the corners and along the sides. A low, smooth, pale dome sits behind the cornice with a tall lantern. Five views agree: 1839 (two), 1869, about 1940, and the drawing of 1988.
- state: open
- ours: se-nova (seNova in lib/town/monuments/modernChurches.ts): a round dome of red tile sits straight on the ridge, with no square block and no pinnacles. evidence.md also says only 'dome without a drum'. (ours is wrong; 1777, 1873, 1934, 2026)
- mend: Add a square block over the crossing, about 2.4 belfries wide. Give it a cornice at about the height of the belfry cornice, 8-12 pinnacles, a low pale plastered dome and a tall lantern with a cross. Take the exact side from Elsden's plan. The colour is seen as pale on photographs only; the red in the owner's print of Haghe is hand tinting.
- source: photos/coimbra-foto-estampa2.png; catolharsobrepassado-doc-3df1386.pdf (Legrand 1839, Haghe 1839); our world-215 (1869) and alta/c1935-1948-museum-and-se-nova-over-the-roofs-alta-90.jpg, catalogue pp. 6 and 12; ESTAMPA2 upper middle; sheet newdocs/views/views-se-nova-crossing-four-views.jpg; place: se-nova

## N18. [A] views — By our year 1777 the gate tower at the town end of the bridge had a flat top and no tiled roof. The street profile of about 1775 shows a low stone block with one passage and an open balustrade on top, about 7 m high. The elevation of 1781 shows a level cornice some 8.4 m over the roadway. Legrand (1839) and Barclay still show a flat top.
- state: open
- ours: toll() in lib/town/ways.ts puts the top at 30.9 m (10.4 m over the deck) under a tiled roof 3.4 m higher, for every year. The tower is not drawn at all now (known fault, b.from > 11). (ours is wrong; 1777)
- mend: When the tower is brought back: for 1777 a flat top at about 7-8.5 m over the roadway (some 28-29 m over the sea) with a cornice and balustrade, no tiles. Keep the tiled roof only for 1500 and 1660, where Hoefnagel is the only witness.
- source: catolharsobrepassado-doc-3df1386.pdf (Legrand; Barclay and Ciceri); our portugal/c1772-1800-profile-portagem-to-alegria-arch-portugal-138.jpg and portugal/1781-old-bridge-elevation-and-plan-portugal-1010.jpg, catalogue pp. 8 and 10; crops newdocs/views/views-portagem-c1775-gate.jpg and views-bridge-1781-tower.jpg; place: ponte-manuelina

## N19. [A] views — The house at the mouth of Rua Visconde da Luz turned its MAIN front to Praca 8 de Maio: four bays, shops below and three rows of windows with balconies, and a hipped roof with two dormers.
- state: open
- ours: House at [-292.4,-171.2], 12.8 x 18.2 m, 4 floors, turn 88.2. Size and floors are right, but its blank end wall with a few scattered holes faces the square. (ours is wrong; 1934 (picture not later than May 1906); probably 1873)
- mend: Give this house a front to the north as well (turn about 0, four bays, balconies on the first floor, two dormers). As a rule for houses.ts, a side wall that looks onto a square or street gets a regular front.
- source: photos/coimbra-foto-praca-8-de-maio-americano-1.jpg, middle right; place: praca-8-de-maio

## N20. [A] views — The belfries of Sao Joao de Almedina are capped by pale four-sided stone pyramids with a ball. The gable has concave sides rising to a flat square top with a small stepped piece, and one large round-headed window with a grid between two smaller ones. No cross is seen about 1935.
- state: open
- ours: Entry sao-joao: red tiled pyramids, a curved gable with a cross and one small window, white walls. evidence.md (row on the church) says 'domes', which is also wrong. (ours is wrong; 1777, 1873, 1934)
- mend: Stone-coloured pyramids with a ball; concave gable with a flat top; one large window (about a third of the gable's width) and two small ones; no cross in 1934. Correct the line in evidence.md.
- source: photos/coimbra-foto-estampa2.png, checked on our alta-46 (about 1935), left edge; place: sao-joao

## N21. [A] views — At Arco do Castelo a tall plastered building adjoins the arch on the left, seen from inside looking east. It has three rows of high windows with cornices, and iron balconies on the middle row. On the right is rough rubble masonry with big bare plane trees and a kiosk with a scalloped awning. The far dome is probably the prison.
- state: open
- ours: sao-jeronimo-church [216,76.2] is still drawn in 1934 as a church with a few small windows and grass at its foot (the wrong use is known in evidence.md). No trees by the arch. (ours is wrong; 1934 (after 1911, when trams began))
- mend: For 1934 draw the south side as a hospital front with three rows of high windows over the street and iron balconies on the middle one, joined to the arch. Add 2-4 large plane trees just inside the arch.
- source: photos/coimbra-foto-arco-do-castelo-cmc-1.jpg, left third, right third, centre; place: sao-jeronimo-church, castle-arch-block

## N22. [A] views — By the old bridge, on the downstream side, long white one-storey houses stood directly on the quay in 1870. Taller houses began only behind them.
- state: open
- ours: Our drawing of 1873 from the Santa Clara side has a front row of 4-5 storey houses there. (ours is wrong; 1873)
- mend: In 1873 make the first row on the quay, for about 60-80 m downstream of the bridge head, one storey high (two at most) with 6-8 openings.
- source: our portugal-508 (1870), read while comparing photos/coimbra-foto-card00537-fr.jpg, where low houses and a pedimented building still stand on the river front, left of the bridge head; place: largo-da-portagem, river front

## N23. [A] views — The catalogue entry coimbra-161 is this same lithograph. The sheet itself carries the names of W. Barclay, Eug. Ciceri and the printer Lemercier. It is not by George Vivian and not dated 1836-39.
- state: open
- ours: images/catalogue.json coimbra-161: author Vivian, 1836-1839 (ours is wrong; undated; before 1852-57, when the tower was pulled down)
- mend: Author: W. Barclay (drawing), Eugene Ciceri (stone), Lemercier, Paris. Year: undated, about 1840s, not sure. Correct any card that quotes Vivian for it.
- source: catolharsobrepassado-doc-3df1386.pdf; our images/coimbra/c1836-1839-vivian-old-bridge-o-and-town-coimbra-161.jpg, catalogue p. 10 and list no. 7; place: ponte-manuelina

## N24. [A] views — The photograph of Praca 8 de Maio with the mule-tram track is not later than May 1906: the date is written on the card and it is postmarked. The Porta Ferrea card was posted in April 1932 and the Avenida Navarro card in March 1913.
- state: open
- ours: catalogue.json alta-413 is dated 1905-1925; gaps1-550 (Porta Ferrea) has no such date (ours is wrong; 1906, 1913, 1932)
- mend: alta-413: year_to 1906. gaps1-550: posted April 1932, so year_to 1932.
- source: photos/coimbra-foto-praca-8-de-maio-americano-1.jpg; Porta-Ferrea.txt; Avenida-Navarro-Alegria-CMC-5.txt, top of the card; captions; place: praca-8-de-maio, porta-ferrea

## N25. [A] views — The front of Santa Cruz about 1905: a curved iron railing on stone posts with steps before the door. To the right of the tower is a plain two-storey plastered house with a tiled roof, two grid windows and two plain doors. Merson (1865) and Lady Jackson (1874) show the same.
- state: open
- ours: The railing, steps and posts are missing in our 1873 and 1934. In 1873 sao-joao-santa-cruz shows a gable with a rose window and a pointed door. dossiers/santa-cruz.md already asks for the railing and the plain wall. (ours is wrong; 1873, 1934 (the house until the cafe of 1923))
- mend: No new work beyond the Santa Cruz dossier. These three pictures confirm its text for 1873 and add a date near 1905 for the railing.
- source: photos/coimbra-foto-card00534-fr.jpg; catolharsobrepassado-doc-3df1386.pdf (Merson 1865; Lady Jackson 1874), whole card; catalogue pp. 26 and 27; place: praca-8-de-maio, sao-joao-santa-cruz

## N26. [A] watson — The round window is on the south side of the old church. Fig. 30 shows it beside the bell tower. Checked against the SIPA plan DES.00008364 (north arrow) and photographs of about 1927, about 1935 and 1958: tower in the third bay from the west, round window in the fourth, both in the SOUTH wall.
- state: open
- ours: lib/town/monuments/medievalClara.ts: tower and round window on s < 0 (north wall), TOWER z = -BAY*4.5 (fifth bay from the west), rose at -BAY*3.5. Our own card says south side. (ours is wrong; 1500-2026)
- mend: Put both on s > 0 (the cloister side, x > 0). Tower centred at z = -BAY*2.5 (third bay from the west), rose stays at z = -BAY*3.5.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), pp. 74-77, fig. 30; newdocs/watson/watson-compare-santa-clara-plan.jpg and watson-compare-santa-clara-south-side.jpg; place: santa-clara-velha

## N27. [A] watson — About 1905 the chancel of the old church is gone. Valle e Sousa's drawing of about 1904 shows an open chancel arch with lean-tos; our card puts a threshing floor where the main apse was. The side chapels were rebuilt only in 1934-35.
- state: open
- ours: medievalClara.ts draws the five-sided chancel and both chapels whole in every year (ours is wrong; 1873 (B), 1934 (A))
- mend: 1873 and 1934: no main apse, the chancel arch closed by low farm sheds, a level threshing floor behind it. For 2026 follow what stands today.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/books/c1900-1904-valle-e-sousa-santa-clara-velha-east-side-books-177.jpg, pp. 74-77; place: santa-clara-velha

## N28. [A] watson — The loggia has seven arches on Doric columns below, Ionic columns with a straight architrave above, a wooden ceiling, and a balustrade only between the outer columns. Haupt's drawing, a photograph of 1913 and the 1940s measured drawing also give seven arches. On that drawing the upper storey has one column per bay and runs two bays farther north (nine in all). The court side is open at the ground.
- state: open
- ours: modernPalace.ts line 60: n = 8 arches over 24.6 m; line 75: posts at every half bay upstairs (n*2); stone rail at the ground on both sides (ours is wrong; 1660-2026)
- mend: n = 7 (3.51 m a bay); upstairs one Ionic column over each lower one; no ground rail towards the court. Check whether the upper storey should run two bays farther north. The retaining wall below is 50-60 ft, about 15-18 m.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/gaps1/c1935-1945-1940s-museum-west-front-drawing-gaps1-46.jpg, p. 255; place: bishops-loggia

## N29. [A] watson — On the south side of the court a stair on a half-arch climbs to a small porch. Its steep pointed roof rests on two walls and ONE small column. The photograph of about 1905 shows a square plan.
- state: open
- ours: modernPalace.ts, palace: a six-sided roof on six posts (ours is wrong; 1660-1934)
- mend: Square porch in the corner: two walls, one column at the free corner, four-sided steep tiled roof, half-arch under the stair.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), pp. 255-256; place: bishops-palace

## N30. [A] watson — The chapel's door to the court is double, with a middle post of three shafts. Flat trefoil heads, above them a great trefoil with a cross-shaped top and shields, twisted side shafts ending in pinnacles, four long steps. The post is still there in photographs of 1939, 1941, 1954 and 1955-75.
- state: open
- ours: modernUniversity.ts, saoMiguel: one arch at u 53, half width 1.25, no middle post (ours is wrong; 1660, 1777, 1873, 1934)
- mend: Two door leaves with a middle post, trefoil heads, twisted side shafts with pinnacles, four steps. For 2026 check first: a caption in the catalogue (gaps1-460) says the post was later taken out.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 160, fig. 54; place: sao-miguel

## N31. [A] watson — Beside the door the wall is smooth and white. The two windows have a broken Manueline head and stand on small corbels. To the right is a baroque stone door with a balcony window over it, already there in Laurent's view of 1869. Corbelled cornice and merlons run above.
- state: open
- ours: saoMiguel: plain round-headed windows at u 44, 59.5, 66; buttress blocks at u 49.4 and 56.6; no baroque door seen in the builder (ours is wrong; 1873-2026 (windows also 1660, 1777))
- mend: Take away the buttresses at u 49.4 and 56.6; give the windows the broken Manueline head and corbels; add the baroque door with its balcony to the right for 1873, 1934 and 2026 (its year is not in this source).
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 160, fig. 54; place: sao-miguel

## N32. [A] watson — The roofs of the old cathedral are flat and paved, with the lantern windows just above. In Paz dos Reis's view from the University tower (1905) the nave roof is pale and smooth beside dark house tiles. A photograph of 1910-50 shows a very low gable laid with flat tiles, and SIPA calls it a terrace of ceramic slabs.
- state: open
- ours: medievalSe.ts lines 60-61: old barrel tiles ('tileOld'), nave ridge 2.4 m over the wall walk, transept 1.6. The dossier measures only about 1.6 for the nave. (ours is wrong; 1873 (B), 1934 (A))
- mend: Nave: flat brick or ceramic paving in place of barrel tiles for 1873 and 1934, ridge lowered to about 1.6 m over the foot. For 1500-1777 the same is likely but not shown (B). 2026 keeps the new orange tiles.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/portugal/1905-paz-dos-reis-roofs-from-the-university-tower-north-portugal-375.jpg, p. 51; newdocs/watson/watson-compare-se-velha-roof-and-loggia-1905.jpg; place: se-velha

## N33. [A] watson — The front was never finished. Three arches to the porch, the middle one wider and higher; three shell-headed niches; then three windows, two oblong with a round one between, all in rectangular frames; broad pilasters below, thin tall Doric ones above. Over the cornice only an unfinished gable end. Two oblong towers never rose above the roof.
- state: open
- ours: modernChurches.ts, collegeChurch/churchFront: a finished gable with cross and finials, one rectangular middle window (ours is wrong; 1660, 1777, 1873)
- mend: Raw broken gable without cross or finials; three windows (middle one round) in square frames; three shell niches; middle arch wider and higher; two flat-topped tower stumps level with the roof.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/world/c1886-1890-haupt-s-bento-fassade-world-106.jpg, p. 257; place: sao-bento-church

## N34. [A] watson — Fig. 96, called 'Misericordia', shows the cloister of the Colegio Novo. Three wide arches a side; between them pairs of fluted Doric columns with a square-headed opening, no pairs in the corners. Upstairs square-headed windows with short Ionic columns, iron balconies over the pairs; small obelisks with balls on the cornice. At the left a round stone well under a conical tiled roof.
- state: open
- ours: monuments.json colegio-novo, builder 'college': a generic arcaded ring; evidence.json already calls it a common box (ours is wrong; 1660-2026 (iron balconies: 1873-1934))
- mend: Its own court: three broad arches a side with coupled Doric columns between, square openings between the pair, windowed upper floor, obelisks over the columns, round well with a conical roof.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/world/c1886-1890-haupt-misericordia-hof-world-98.jpg, p. 255, fig. 96; place: colegio-novo

## N35. [A] watson — Only the chancel, its flanking chapels and the transept were ever built. Of the transept vaults there is only the springing. About 1905 the church was full of coaches and cabs, with broken gilt stone altarpieces behind them.
- state: open
- ours: monuments.json sao-domingos [27, 31, 18], drawn as a finished church and turned the wrong way (already in review/cruz.md no. 3) (ours is wrong; 1660-1934)
- mend: Draw a truncated head: chancel, side chapels and transept with a rough closing wall where the nave should begin; no finished front, no tower. 1873 and 1934: a wide coach door.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), pp. 256-257; place: sao-domingos

## N36. [A] watson — Cloister of Sao Tomas: arches in pairs between big square buttresses that rise to the roof, Ionic capitals below; upstairs thin Doric columns under a straight architrave.
- state: open
- ours: monuments.json sao-tomas, builder 'college': generic arcade; evidence.json calls it a common box (ours is wrong; 1660, 1777, 1873 (gone 1928))
- mend: Cloister bay = pair of round arches between full-height square buttresses; upper floor = slim columns with a straight beam.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 242; place: sao-tomas

## N37. [A] watson — Cloister of the Carmo: the same scheme as Sao Tomas, with twice as many small columns on the upper floor.
- state: open
- ours: monuments.json carmo, builder 'college': generic arcade (ours is wrong; 1660-2026)
- mend: As at Sao Tomas, with the upper columns doubled in number.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 242; place: carmo

## N38. [A] watson — The sacristy of 1593 is lit by a large half-round window at its NORTH end. It has a coffered barrel vault and is entered from the south transept by a curved passage round the south apse.
- state: open
- ours: medievalSe.ts, seVelhaSacristy: three equal small windows on every side (ours is wrong; 1660, 1777, 1873)
- mend: North end: one large half-round window high up in place of the three; add the low curved passage round the south apse to the south transept.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 256; plan p. 49; place: se-velha-sacristy

## N39. [B] houses — The 1934 town gets the colours of today. The one villa of that time in the new documents is light sand to greyish, with white joinery and blue and white tile panels.
- state: DONE
- ours: houses.ts:396 villa(): wall: paint(h.seed, 2020), whatever the snapshot; 481 houses in y1934 (ours is wrong; 1934)
- mend: paint(h.seed, year).
- source: our code; joelho-7-history-of-portuguese-architecture.pdf photographs, printed p. 183; place: all villas of 1934

## N40. [B] houses — The photograph taken before 1866 shows a light town: plain light gables, a few dark walls with light corner strips, dormers, single and running balconies on the bigger houses. No parapet is to be seen.
- state: DONE
- ours: houses.ts:34 madeIn(): a quarter of houses of unknown age count as built in 1868, so 215 houses of y1873 get the iron style by chance; only 63 have a known date (ours is wrong; 1873)
- mend: Bring the chance down from 0.25 to a few per cent, or tie it to streets laid out in the 1860s.
- source: images/world/c1858-1865-panorama-lower-town-from-santa-clara-world-44.jpg (in our catalogue), middle and right thirds, enlarged in newdocs/houses/houses-v-and-a-before-1866-lower-town-enlarged.jpg; place: all ordinary houses of 1873

## N41. [B] plans — The bishop's workers' quarter (bairro operario, 1897-98, pulled down from 1955) stands just west of the slaughterhouse: one long row, two short rows and a small building between them, most likely the chapel.
- state: open
- ours: Not in monuments.json; cards/list-town.json `bairro-operario` at (-43,-433), more than 550 m away though its address there is right (ours is wrong; 1934)
- mend: Rows (514,-396)(584,-376)(581,-367)(511,-385); (508,-368)(531,-361)(528,-351)(505,-359); (547,-358)(570,-351)(567,-341)(544,-348); small building (537,-371)(546,-368)(542,-354)(534,-356); good to about 10 m; from 1898 to 1955. Correct the place in list-town.json
- source: calmeiro-evolution-and-permanence-in-coimbra-phoebus-calmeiro-1.pdf, fig. 4; place: bairro-operario

## N42. [B] plans — Bandstand in the river park: today's eight-sided house, 7.7 m across, stands at (-143.7, 507.8), and the sheet of 1934 has a small red building on the same spot. A second red round building stood at (-102,480). Our list of places says the bandstand was moved to the park in 1934; no source I read says which of the two it was.
- state: open
- ours: monuments.json `bandstand` at [-162.4,442.9], said to be good to about 20 m; the eight-sided outline is drawn a second time among the ordinary houses, built 1988 (ours is wrong; 1934, 2026)
- mend: Move `bandstand` to centre (-143.7, 507.8) (65 m south) and leave that outline out of the ordinary houses
- source: images/alta/1934-town-plan-sheet-16-river-and-park-alta-422.jpg; data/outlines.json.gz, middle of the park; place: bandstand

## N43. [B] plans — The upper valley of the Ribela runs through the park of Santa Cruz (Sereia) towards Celas. The article's stream map and our own laser ground agree: the valley floor is 67 m at x 620, z -40; 70 m at x 660, z -30; 82 m at x 767, z -140.
- state: open
- ours: scripts/oldLand.mjs line 263 carries `runa` on by (560,-40)(660,10)(780,40), which climbs the side of the valley: 74.6 and 90.2 m on the same ground (ours is wrong; 100-1500)
- mend: Replace the four added points by (470,-92)(560,-75)(620,-40)(660,-30)(700,-65)(767,-140)
- source: cordeiro-morphological-system-and-urban-planning-a15-cvu-14-rochette.pdf, fig. 5A; place: runa

## N44. [B] views — The parapet of the bridge's round place, the 'O', was built of huge blocks. By the figures beside it, it was about 1.2-1.5 m thick, enough to sit and lie on.
- state: open
- ours: manueline() in lib/town/ways.ts: ring wall 0.6 m thick, 0.95 m high. The place, ramps, plain parapet and half-buried arches agree with the picture. (ours is wrong; 1777, 1873)
- mend: Thicken the ring wall to about 1.2 m and keep its height. Draw it as two rows of large slabs on top.
- source: catolharsobrepassado-doc-3df1386.pdf (W. Barclay, lithographed by Ciceri, printed by Lemercier, undated), catalogue p. 10; place: ponte-manuelina

## N45. [D] houses — Parapets before pitched roofs came into general use from 1872, when a law asked for roof drains; this is said of the Algarve. The photograph of Coimbra before 1866 shows none.
- state: DONE
- ours: houses.ts:380-383 iron(): a parapet in 28 % of houses only pulls the eaves in to 0.1 m; no parapet is drawn (ours is wrong; 1873, 1934)
- mend: 1873: no parapets, normal eaves. 1934: either draw a wall 0.6-1 m high before the roof or leave the eaves alone.
- source: owner-2026-12-25/../library/portugal/books/vernacular-architecture-in-portugal.pdf; the V&A photograph, printed p. 84; place: houses of the iron style

## N46. [D] houses — Islamic houses dug at Mertola, 12th-13th c., as drawn: rooms round a small court, tiled slopes falling into it, only doors in the street wall. After 1238 small houses of one storey with a single slope to the street replaced them.
- state: DONE
- ours: houses.ts:320-330 andalusi(): flat earth roofs on 22 %, slits in 35 % of the bays of the street wall; court() slopes fall inward (ours is wrong; 1000)
- mend: Leave the street wall blank but for the door. Flat earth roofs have no support either way. The inward slopes of court() agree. This is another end of the country and later than 1000, not a proof for Coimbra.
- source: owner-2026-12-25/../library/other/articles/vernacular-architecture-south-of-portugal-doc-c987081.pdf, pp. 418-423, fig. 9 (p. 423); place: cidade-900

## N47. [A] houses — 1796: two of the five houses on the square have close yellow timber lattices before their windows. Tiled lean-to roofs on struts hang over the shop doors, and one wide ground-floor opening is closed by yellow joinery in small squares.
- state: DONE
- ours: houses.ts:18 has no lattice among its panes; line 374 knows cloth awnings from 1881 and nothing over shop doors before (ours lacks it; 1777)
- mend: New pane: lattice, yellow or brown, for part of the upper windows on squares and main streets in 1777. New part: a tiled lean-to on struts, about 1 m deep, over shop doors. For 1660 only by inference (B).
- source: images/coimbra/1796-magne-santa-cruz-square-panorama-coimbra-1.png; enlarged in newdocs/houses/houses-samsao-1796-houses-enlarged.jpg, right end of the panorama; place: praca-8-de-maio (Samsao), Calcada, Praca do Comercio

## N48. [A] houses — Ferrand Pimentel d'Almeida house, Coimbra, second or third decade of the 20th century, measured by its scale bar on all four fronts. Main block 14.7 x 18.5 m, street front with north wing 16.6 m. Walls 10.0 m, ridge 14.6 m; ashlar foot 3.0 m; storeys 3.0 / 3.7 / 3.3 m. Windows 1.08 x 2.02 and 1.08 x 1.82 m, axes 4.7 m apart. Corner strips 0.62 m, eaves 0.5 m out, roof pitch 0.5, four chimneys. Veranda 2.06 m deep with tiles dated 1933.
- state: open
- ours: not in monuments.json nor in the cards; houses.ts:393-405 villa() has no ashlar foot, string course, corner strips, tile panels, veranda or street stair (ours lacks it; 1934, 2026)
- mend: Add a rich villa look for the avenues on the ridge in 1934 with these sizes. The house itself cannot be placed: the article names neither street nor direction. The fronts are called hypothetical, as before the stair of 1935.
- source: owner-2026-12-25/../library/coimbra/articles/joelho-7-history-of-portuguese-architecture.pdf, PDF pp. 24-28, printed 179-184, fig. 6; rulers in newdocs/houses/ferrand-*.png, numbers in elements.json; place: cumeada-1905, bairro-de-sao-jose-1912, montes-claros-1910

## N49. [A] houses — Both University drawings have a string course 0.25-0.27 m high at every floor. The 1828 one has flat corner strips 0.61 m wide on pedestals 0.96 m wide and 1.3 m high, and a straight moulded cornice over every opening.
- state: DONE
- ours: houses.ts:357-366 modest(): no string courses at all; line 265 corner strips 0.34 m; no cornices over windows (ours lacks it; 1777, 1873)
- mend: For better houses of 1777 and 1873: string courses 0.25 m, corner strips 0.6 m, a straight cornice over the windows. On plain houses leave them out, as on Couraca de Lisboa.
- source: the same drawings, fronts; place: palace and larger modest houses

## N50. [A] houses — Joined fronts in the lower town are each framed by strips of stone, or of plaster made like stone; two neighbours may share one.
- state: DONE
- ours: houses.ts:366 modest(): corner strips on 30 %, and only when nothing is joined on the left; line 382 iron(): 40 % (ours lacks it; 1873, 1934, 2026)
- mend: From 1873 on in the lower town: a flat strip 0.3-0.5 m wide between most joined fronts, drawn once for both. The width is a guess.
- source: library/cunha-2012-casa-corrente/text.txt, printed p. 83; place: baixa

## N51. [A] houses — Glazed tiles: plaster is the usual finish; some fronts of the lower town are tiled wholly, others in part, and tiles at street level were common. No date is given.
- state: DONE (whole fronts, 20 % of iron-age ones from 1900; part-tiled fronts: open)
- ours: houses.ts:378 promises glazed tiles; line 382 gives plain blue, green or yellow plaster on 20 % of iron houses (ours lacks it; 1934, 2026)
- mend: A tile pattern on part of the iron fronts and on some ground floors in 1934 and 2026. For 1873 no source: use plain light plaster.
- source: library/cunha-2012-casa-corrente/text.txt, printed p. 87; place: iron houses of the Baixa

## N52. [A] plans — The whole plot of the Penitenciaria. The best plan is Goes 1898, already in our library; I laid it on today's cross by the four ends of its arms (errors 0.6-1.4 m; the crossing Alexandre Herculano x Venancio Rodrigues, not used in the fit, falls 6 m off). The plans of 1908 and 1929 show the same outer contour, roughly drawn (up to 15 m out).
- state: open
- ours: data/monuments.json `prison` at [726.3,162.6] turn 33.6 size [86.1,149,24]: only the cross. No prison wall in data/walls.json when I looked; another session is at work on it (ours lacks it; 1934 (from about 1889-1898))
- mend: Outer wall: (497,296)(531,259)(617,168)(661,117)(669,113)(677,111)(802,118)(812,119)(818,124)(820,132)(817,140)(781,172)(758,192)(722,265)(698,309)(653,345)(572,342)(525,313)(508,299). Inner guard wall: (605,263)(702,119)(782,172)(687,317). Cross wall (531,259)-(656,342). Garden wall (565,338)(599,286)(605,263). Office (607,309)(615,296)(649,319)(640,332). Small courts (609,286)(618,271)(631,279)(622,294) and (649,313)(659,298)(671,306)(662,321). Round exercise yards: centre (635,251) r about 15; (716,152)(731,160)(726,202)(745,172) r about 14. Long house (538,275)(543,268)(564,281)(560,289). File: newdocs/plans/prison-1898-in-our-metres.json
- source: library/coimbra/plans/images/gaps1/1898-goes-penitentiary-general-plan-gaps1-331.jpg, checked on mapa-large-old-map-of-coimbra-city-1908.jpg and mapa-portugal-coimbra-1929-vintage-map.jpg, whole sheet; on both guide plans south-east of Praca da Republica; place: prison

## N53. [A] plans — The quarter of Penedo da Saudade / Sant'Ana is laid out with a net of streets in 1929 and villas on it by 1944; in 1908 there is only a walled road. Calmeiro's book (2021, pp. 166-168, 212-213), already ours, dates it: street from Santana to Penedo designed in 1903, plan approved 14.09.1907, plots sold from that year, Rua Camilo Castelo Branco after the exchange of land in 1908.
- state: open
- ours: data/streets.json has no street there in 1934 (none within 35 m of any of the five); data/quarters.json has no quarter for it (ours lacks it; 1934)
- mend: Add from 1907-1910, by today's axes: Filipe Simoes w17 (712,313)(715,321)(686,396)(696,429)(736,542); Fernando de Melo w21 (875,364)(725,314)(721,305); Sousa Refoios w19 (656,345)(660,355)(692,379)(766,404)(844,434)(851,431)(862,404); Aires de Campos (800,507)(766,404)(816,266); Camilo Castelo Branco w15.5 (721,499)(521,563). In 1934 thinly built: a row north-east of Fernando de Melo from about (770,320) to (910,430), a block by (665,350), one by (680,550), the rest empty plots (house places good to 15-35 m only)
- source: mapa-portugal-coimbra-1929-vintage-map.jpg; 1944 Guia de Portugal plan; library/calmeiro-2021/text.txt, east of the barracks on the 1929 sheet; place: penedo-da-saudade

## N54. [A] plans — The railway runs in the open along the quay and the Avenida Navarro and on towards Lousa. The sheet of 1934 draws every rail; the plans of 1908 and 1929 and the map of 1947 in Rochette's fig. 5D show the same line.
- state: open
- ours: No rails drawn anywhere: railway only in texts and in scripts/land.mjs (its bank) (ours lacks it; 1934)
- mend: Line of 1934, good to about 5 m by the houses near it: (-366,202)(-337,228)(-305,254)(-261,301)(-204,349)(-140,403)(-76,458)(-13,512)(12,548)(43,582)(74,622)(103,695)(128,778)(153,854)(187,937)(222,1014)(258,1084)(302,1128)(357,1162). North of the Portagem by the map of 1947, good to 10-25 m: (-316,177)(-534,7)(-659,-161)(-781,-399)(-929,-568)
- source: images/alta/1934-town-plan-sheet-16-river-and-park-alta-422.jpg; 1908 and 1929 guide plans; cordeiro-morphological-system-and-urban-planning-a15-cvu-14-rochette.pdf, sheet 16; Rochette fig. 5D; place: avenida-emidio-navarro

## N55. [A] plans — Rua Abilio Roque (today Padre Antonio Vieira) climbs the slope under the Jesuits' college and the hospital. Shown in 1929 and lettered on the hospitals' plan of 1933; the project to open it is of 1899 (Calmeiro 2021, fig. 54).
- state: open
- ours: streets.json: nothing on that line in 1934; the nearest are travessa-do-colegio-das-artes 26 m off and largo-do-marques-de-pombal 20 m off (ours lacks it; 1934)
- mend: Add from 1899: (390,-92)(363,-54)(354,-49)(345,-51)(255,-125)(194,-169)(168,-176)(90,-180)(72,-175)(31,-152)(33,-138). The 1929 plan has a row of houses on its lower side
- source: mapa-portugal-coimbra-1929-vintage-map.jpg; images/gaps1/1933-hospitals-general-plan-gaps1-324.jpg, north slope of the hill; place: rua-abilio-roque

## N56. [A] plans — North of the Santa Cruz quarter the plan of 1929 has three more streets: Rua 12 de Outubro (today Trindade Coelho), the lower part of R. Oriental de Montarroio (today Eca de Queiroz) with a row of villas on its north-east side, and Rua Joao de Deus.
- state: open
- ours: streets.json: none within 35 m of any of the three in 1934 (ours lacks it; 1934)
- mend: Add for 1934 by today's axes: Trindade Coelho w15.5 (790,-290)(734,-305)(722,-305)(596,-246)(581,-244)(566,-249)(556,-257)(538,-284)(554,-338)(567,-386); Eca de Queiroz w12 (341,-314)(360,-309)(386,-301)(511,-237); Joao de Deus w11.5 (657,-226)(710,-165)(716,-154). Years of opening not known to me
- source: mapa-portugal-coimbra-1929-vintage-map.jpg, north part of the Santa Cruz quarter; place: bairro-de-santa-cruz

## N57. [A] plans — Tram lines cross the whole lower town: 1908 (mule cars), 1929, and the sheet of 1934 with single rails, a loop round the monument to Aguiar and a siding into the town's yard with its car sheds. Electric from 1 January 1911; mule cars before.
- state: open
- ours: No rails, wires, cars or sheds; only a sentence in lib/town/yearTexts.ts (ours lacks it; 1934)
- mend: Loop of the lower town by the map of 1947 (10-25 m): (-282,-209)(-310,172)(-363,164)(-414,116)(-468,-38)(-637,-501)(-506,-585)(-282,-209); line to the upper town (-282,-209)(-105,-233)(-23,-231)(72,-258)(131,-291)(260,-264)(461,-100). The part by Fernao de Magalhaes should be checked for 1934. By the sheet of 1934 (about 5 m): long shed (7,421)(15,417)(43,460)(33,466), second shed (71,466)(77,463)(93,485)(85,490), yard gate (52,506)
- source: images/alta/1934-town-plan-sheet-16-river-and-park-alta-422.jpg; 1908 and 1929 plans; calmeiro-evolution-and-permanence-in-coimbra-phoebus-calmeiro-1.pdf; Rochette fig. 5D, sheet 16; Rochette fig. 5D; place: rua-ferreira-borges

## N58. [A] plans — Teatro Avenida, a large public building on the north side of Avenida Sa da Bandeira on the plan of 1929; opened in 1892 as a circus theatre by Hans Dickel (Calmeiro 2021, p. 131).
- state: done 26.12.2026, waits for the build (row teatro-avenida; place by the plan of Carneiro 2002 on the plot of the shopping centre)
- ours: Not in monuments.json; known in cards/list-town.json at (210,-285) (ours lacks it; 1934)
- mend: Add from 1892, centre about (200,-278); on the 1929 sheet it covers about x 185-215, z -290 to -265 (good to 15 m); outline to be taken from sheet 10 or 11 of the plan of 1934
- source: mapa-portugal-coimbra-1929-vintage-map.jpg, Avenida Sa da Bandeira, north side; place: teatro-avenida

## N59. [A] plans — Dates of the first works: Rua de Coruche widened from 1858 (Visconde da Luz); market 1867; railway 1864; iron bridge, Portagem and riverside walk after the project of May 1874, so not in our 1873; gas lamps from 1856.
- state: open
- ours: streets.json rua-visconde-da-luz 1858, largo-da-portagem-1875, avenida-emidio-navarro 1888, market-old 1867: agree. I found no street lamps in either year (search of the code) (ours lacks it; 1873, 1934)
- mend: Gas lamps on the main streets in 1873; electric light with the tram wires in 1934. No source here gives the places of single lamps
- source: calmeiro-evolution-and-permanence-in-coimbra-phoebus-calmeiro-1.pdf, text and fig. 2; place: rua-visconde-da-luz

## N60. [A] views — The old fountain of Sant'Ana: a large urn-shaped stone body with a small door in its round base, a concave neck, a four-sided cap and a vase with an agave. It has a low basin and stone bollards round it. By the people beside it, the base is 4.5-5 m wide and the stone about 7 m high. It stands before the north terrace of the convent as a black square on the plan of 1873-74 and a hatched square of about 5 x 5 m on the plan of 1906.
- state: open
- ours: No fountain in monuments.json, squares.ts or yards.ts, and it is not in the evidence.md tables. Only a small later fountain on the Alameda is noted in jardim-botanico.md. (ours lacks it; 1839 to 1906 seen, so 1873. It looks old in 1839, so 1777 is likely but not proved.)
- mend: Add a fountain at about [593,353], good to 2 m (the two plans give [592.2,352.5] and [593.5,353.5]). Base 4.6 m, height 7 m, low basin on the street side, bollards round it. Years: from a guess before 1777 to after 1906.
- source: catolharsobrepassado-doc-3df1386.pdf (Haghe after Vivian, 1839); our coimbra-304 (1874) and portugal-1018 (1906), catalogue p. 12; crops newdocs/views/views-santana-1874-plan-fountain.jpg and views-santana-1906-plan-fountain.jpg; place: new id, e.g. fonte-de-santana

## N61. [A] views — Electric trams with rails, posts and wires ran in the Alta by April 1932: a stub terminus at Porta Ferrea, and a tram passing under Arco do Castelo. A mule-tram track crossed Praca 8 de Maio by May 1906. On Avenida Navarro, in a card posted in March 1913, a railway track in ballast with grass verges lies beside a separate tram track with bracket posts.
- state: open
- ours: No rails, posts or wires anywhere: nothing in ways.ts, squares.ts or city.ts. The railway along the quay is also noted by the plans study. (ours lacks it; 1934)
- mend: For 1934 lay tram rails with posts and wires on Rua Larga to Porta Ferrea, under Arco do Castelo, on Rua de Sao Joao, Praca 8 de Maio and Avenida Navarro. Lay one railway track along the avenue beside the river; its line is in newdocs/plans.md.
- source: photos/coimbra-foto-porta-ferrea.jpg, coimbra-foto-arco-do-castelo-cmc-1.jpg, coimbra-foto-praca-8-de-maio-americano-1.jpg, coimbra-foto-avenida-navarro-alegria-cmc-5.jpg, with their captions, foreground of each; place: avenida-emidio-navarro, praca-8-de-maio, porta-ferrea

## N62. [A] views — The street outside the Botanic Garden: on the garden side, rusticated piers with urns and tall iron railings on a plinth. On the other side, a tree row behind a low fence of stone posts with rails.
- state: open
- ours: botanic-railing-north and south-1..3 agree. On the other side we have bare grass, no fence, and an invented long house near the gate at [508,315]. (ours lacks it; 1873)
- mend: In 1873 add a low fence (stone posts about 1 m, rails) along the east side of the street from about z 370 north to z 290, with the tree row just behind it. No house there.
- source: catolharsobrepassado-doc-3df1386.pdf (J. Mariz and Pedrozo, Arquivo Pitoresco X, 1867), catalogue p. 17; place: alameda-do-jardim-botanico

## N63. [A] watson — The church is a farm barn sunk in silt. The floor put in lies almost at the springing of the aisle arches; of the south door only the crown of the arch shows above the ground. By the tower a tiled open shelter with a terrace stands above one broad roof. Pictures show it from 1888 to about 1935; by 1958 it is gone.
- state: open
- ours: santa-clara-velha has no farm additions in any year. The height of the land we give it in 1873 and 1934 was not checked. (ours lacks it; 1873 (B), 1934 (A))
- mend: 1873 and 1934: add the tiled open shelter on posts beside the tower above the roof. Check that the land reaches the crown of the south door's arch.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), pp. 75-77, fig. 30; place: santa-clara-velha

## N64. [A] watson — A fountain stands in the middle of the bishops' court. Haupt and a photograph of about 1905 show it too: a round-cornered basin with a carved shaft and bowl.
- state: open
- ours: modernPalace.ts has no fountain in the court. Our card paco-episcopal dates the fountain 1672-83. (ours lacks it; 1777, 1873, 1934)
- mend: Add the fountain in the middle of the court from about 1680 on (years 1777, 1873, 1934). Whether it stands there in 2026 was not checked.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908); images/alta/c1890-1912-bishops-palace-court-alta-160.jpg, p. 255; place: bishops-palace

## N65. [A] watson — The square before the church about 1905 has a palm in a round iron railing, an iron fence with stone posts and market umbrellas.
- state: open
- ours: not found among the things read (monuments.json); squares.ts was not opened for this (ours lacks it; about 1905; for 1934 to be checked)
- mend: No change for the nine years until a photograph of about 1934 shows whether palm and railing were still there.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 209, fig. 69; place: santa-cruz

## N66. [A] watson — The cloister of the new convent has coupled Doric columns between the arches; above, niches flanked by Ionic columns between square windows. Chancel at the south end, two-storied nuns' choir at the north. He gives 1640 as the start; our card has the king's order of 12 December 1647 and building from 1649.
- state: open
- ours: modernChurches.ts, santaClaraNova: cloister with double columns below and gabled windows above, no niches (ours lacks it; 1777-2026)
- mend: Upper floor of the cloister: niches between pairs of Ionic columns, alternating with the square windows. Keep 1649.
- source: ../library/coimbra/books/portuguese-architecture-pg29370-images-3.pdf (Watson 1908), p. 266; place: santa-clara-nova

## N67. [B] plans — The valley of the Botanical Garden is drawn with an old stream falling from 73 to 22 m: (387,343)(306,365)(160,352)(92,405)(18,430)(-28,505). The fall is confirmed by our laser ground; that water ran there all year is not said.
- state: open
- ours: scripts/old/old.json and land.mjs have one brook only, `runa`; the valley itself is in our ground (ours lacks it; 100-1660)
- mend: If a brook is wanted, a thin one along this line for the years before the garden (100-1660), marked as likely
- source: cordeiro-morphological-system-and-urban-planning-a15-cvu-14-rochette.pdf, figs 5A, 5C; place: jardim-botanico

## N68. [B] plans — Growth of the town in figures: 5,200 people in 1527 and 10,000 in 1570; by the end of the 16th century one built mass from Santa Justa to the Praca Velha that hardly changed until late in the 19th; area 26 ha (within the walls), 44.5 ha (16th c.), 120.7 ha (survey of 1873), 1,106 ha (plan of 1940).
- state: open
- ours: No population found in lib/town/yearTexts.ts by search (ours lacks it; 1500, 1660, 1777, 1873)
- mend: The two population figures may go into the text of 1500 and 1660, quoted as the municipality's. The 1,106 ha is the area of the plan, not of the houses. The drawing on p. 103 is a scheme, not for outlines
- source: cmc-2013-estudos-caracterizacao-pdm-coimbra.pdf, pp. 101, 103; place: town

## N69. [B] views — A square lookout turret with windows on all sides and a pyramid roof stands on a house on the right-hand (west) side of Praca do Comercio, looking south to Sao Bartolomeu. Both sides are closed rows of 4-6 levels, with round-arched shop fronts near the camera on the left.
- state: open
- ours: No lookout turrets in houses.ts or monuments.json. The east side of our square has a gap of grass and a blank end wall. Sao Bartolomeu is hidden because it is turned backwards (known). (ours lacks it; about 1950, probably 1934)
- mend: Close the gap on the east side. Add one roof turret about 4 x 4 m on a west-side house once the plot is found. Give round-arched shop openings to the houses at the north end.
- source: photos/coimbra-foto-coimbra-portugal-baixa-antiga.jpg (about 1950, already ours as coimbra-76), upper right; place: praca-do-comercio

## N70. [C] houses — Farm and village houses of central Portugal: bare or half-plastered rubble, store and beasts below, a stone stair along the front to the upper door, the roof often carried on over it on timber posts, few small windows, mostly no chimney, walled yards with fruit trees beside.
- state: DONE (own style `farm`; two storeys on three of four from 1560 to 1950)
- ours: houses.ts:32 and 470: the style farm is never returned by styleOf and would be drawn by modest(); 73 farms in y1777 look like town houses (ours lacks it; 1660, 1777, 1873, 1934)
- mend: A farm look of its own for 1660-1934: two storeys, outer stair, porch on posts on about half, few windows, chimney on one in five. The shares are guesses; the documents give no dates.
- source: owner-2026-12-25/../library/centro/articles/from-stone-masonry-to-emigrant-mansion.pdf; vernacular-architecture-in-portugal.pdf, Cernache pp. 3-5; chapter 4 printed pp. 68-70, fig. 4.11; place: quintas, casas-da-estrada-da-beira-1500

## N71. [C] houses — Quinta de Almiara at Verride, once owned by Santa Cruz of Coimbra: an 18th-century range of two storeys with small regular cell windows, an end turret of three floors under a hipped roof, a pediment with a round window over an arcade of four arches, stone corner strips and ochre-pink plaster. A door is dated 1580. The drawing has no scale.
- state: open
- ours: no large quinta of this kind; houses.ts palace sort is a town front only (ours lacks it; 1777, 1873)
- mend: Nothing to build now. A model for a rich monastic quinta outside the town, if one is wanted; take no sizes from it.
- source: owner-2026-12-25/../library/coimbra/articles/joelho-7-history-of-portuguese-architecture.pdf, PDF pp. 10-13, printed 165-168; place: quintas

## From the engraving of about 1570 (fit/hoefnagel/READING.md, second reader; 25.12.2026 22:14)

Places read off the view are good to 25-60 m only: move things by them, never fix them to the metre.

- **N72.** DONE earlier (the arch stands at [-248.9,250.1]). STRONG. roman-arch-ruin at [-269.5,251]: stones like a pier base were seen in Rua da Estrela in May 2001 (Anjinho 2008, p. 155-156), about [-245,239]. Ours is some 27 m off and on the wrong side of the gate of Belcouce.
- **N73.** DONE 25.12 (23:17): moved to about [-575,440] with the bridge and the river. STRONG for the side, not for the metres. sao-francisco-ponte [-592.5,528.8] and its church, to 1609: it stood on the bank just down the river from the bridge's far end (view and plan of 1845), somewhere from [-520,385] to [-620,419]. Ours is 110-160 m off, straight behind the bridge's end.
- **N74.** DONE 25.12 (23:17): moved to about [-479,508], where the words of 1845 stand by the better fit (Alarcão has it 37 m further down). STRONG. santa-ana-velha [-462,606] and its church, to 1561: it stood just up the river from the bridge's far end, about [-470,471] (Alarcao) or [-460,452] (words of 1845). Ours is 135-155 m off; the new place is good to some 60 m.
- **N75.** STRONG. The couraca, a wall with towers from [-18,311] down to the river gate about [-156,384], is in walls.json for no year. Alarcao has it standing in 1537.
- **N76.** HALF DONE (the tower of 1513 stands in lib/town/ways.ts, toll(); only the gate of the Portagem is missing). STRONG. No bridge tower [-333,206] (dug 1981) and no gate of the Portagem, about [-305,172] (named in 1522), in our data.
- **N77.** DONE 27.12.2026 (quarter pedreira-1300, 1300-1600). STRONG. Quarters alta-1537 (0.92, to 1700) and alta-1300 cover the town quarry, about [-130,150] to [-78,220]. The town's book of 1532 and the view have it bare.
- **N78.** DONE 27.12.2026 (sao-domingos-begun, 1560-1580). STRONG, raised from weaker. sao-domingos starts in 1580 with us; its church was building in 1558 and never got further than its head (SIPA 5909, after Lobo 2006), at [-463,-425].
- **N79.** DONE by Codex 26.12 (both fountains), Sao Joao's until 1571 since 27.12.2026. STRONG, second source found. No fountains before Santa Cruz: Samson about [-300,-211] and Sao Joao about [-297,-191]. Both were set up by the prior of 1392-1414, so they belong in 1500 too; Samson's stood until the 19th century. Their metres come from the view.
- **N80.** DONE 27.12.2026 (chafariz-da-praca-first, a guess). WEAKER. The fountain of the lower square, about [-327,-18], is drawn but missing with us; when it was made is disputed.
- **N81.** WEAKER, the view alone. montarroio-1540 (0.72) about [-195,-308]: a lane between walls without a house. corpo-de-deus-1530 (0.9) about [-125,-212]: bare on the lower side above the chapel.
- **N82.** WEAKER. artes [216,-8.5] from 1600: begun in 1568 by our own source, and the key calls the schools still being built.
- **N83.** WEAKER. margem-do-rio-1500 (0.2) lies partly inside the couraca, about [-190,310], drawn without houses.
- **N84.** WEAKER. castle-south-court (guess), corners [201,148] and [237.5,164]: its round towers come from this very view and are on no survey.
- **N85.** WEAKER. The Arnado and the ploughed fields by the river, about [-685,-538], are not in greens.json (tested against all its areas).
- **N86.** TAKEN BACK. sao-tomas [-535,-586] and terceiros [-536,-612] from 1560 are not wrong: the buildings were finished in 1555 and 1552. For the same reason do not thin quarter sofia-1540 (0.75) by the gate on the view's word.

## From the council's report on the right bank (Gervásio and Garcia 2018, library/margem-direita-mondego; owner, 25.12.2026)

## N87. DONE 25.12.2026 (ways.ts, firstToll(); needs a build of 1185 and 1500). Tower of the FIRST bridge, at the Largo da Portagem: of 1131 or of the 12th / early 13th century (Alarcão 2012, p. 61-63, as told there), smaller than the tower of 1513. Walls found in 1981 in a sewer trench. Its two doors lay in one line and were nearly as wide as the tower inside, under a barrel vault; the passage of the tower of 1513 turned a corner. Draw it on ponte-afonsina in 1185 and 1500 ("restored"), with N76's place [-333,206]; let the passage of the later one turn.

## N88. DONE 26.12.2026 (portagem-chapel; place good to about 15 m). Chapel by the tower of 1513, built between the end of 1676 and the beginning of 1677 for António de Magalhães and Sebastiana de Castelo Branco, with a fountain and a bench on its outer side: stands in 1777. Place: hard by the tower, not measured.

## N89. Quays on the right bank from the bridge down the river, from the plan of 1845: Cais do Cerieiro (at the Portagem), Cais das Ameias (at today's Estação Nova), Cais das Olarias, Porto dos Cordoeiros, Porto de Santa Justa. Names for signs and places for landing stages in 1777 and 1873; read their metres off plans/plans-1845-baptista-whole-plan.jpg.

## N90. The quay and railway works begun in 1888 took 34 m from the river and one span off the iron bridge (Calmeiro 2014, p. 147, as told there): the iron bridge of 1934 is one span shorter on the town side than when it was opened in 1875.

## N91. 1837-1858: a quay built at the Portagem and Rua Nova da Rainha opened, several houses pulled down; 1873-1875: the square raised with earth and the stone bridge pulled down (dig in the Banco de Portugal, 2001).

## N92. (decks 14.7 and 5 m more: right already; the "O" stands only from 1660 on: right; the arch at the Calçada DONE 26.12.2026: portagem-arch; the house is open) Bridges, by Alarcão 2021 (Coimbra em 1537, pp. 26-34; library/found/castle-views/dl/alarcao1537.txt, lines 630-850; after his book of 2012), to be tested against lib/town/ways.ts
- the roadway of 1513 lay about 5.0 m over that of the bridge before it: check the decks of ponte-afonsina and ponte-manuelina against each other;
- openings of 1513 about 80 m together, piers about 70 m together (thick piers, a dam of the river); in the late 15th century the old bridge was ruinous and nearly drowned in sand: 1500 shows it so;
- the round place on the bridge (the "O") is of about 1568, not of 1513: absent in 1500 and in a year 1570 only just built;
- the tower of 1513 had its way out at the side, to the square. The square was a triangle narrowing towards the Calçada; its smallest in 1815 (Miranda), wider in the 16th century;
- an arch over the mouth of the Calçada (Arco dos Contos, later de Jorge Vaz): named in 1522 as the gate of the Portagem, on Miranda's plan of 1815 a passage between two facing houses, destroyed 1859: stands in 1660 and 1777, not in 1873;
- house of Vasco Fernandes Ribeiro on the square from 1522, front 33 m, depth 11 m;
- level: the vaulted passage of the first tower was met some 10 m under today's 24 m and its floor not reached, so the medieval square lay at 13-15 m over the sea (Augusto 2012, p. 40).

## N93. DONE 25.12.2026: house with a loggia in the Rua Nova and its little square, 1660 (Basílio and Almeida 2010, building 23)
lib/town/monuments/loggia.ts, `loggia-rua-nova`, `largo-da-loggia-1600` with two ways. Open: the neighbour (building 22) keeps the wall of a medieval ground floor in its western half, with a later house over it.
## N94. The Rua Nova was the way of the "new" Jewish quarter: a synagogue and a gate shut across the street, 15th century (the same paper, p. 197, after Loureiro 1954 and Rossa 2001); pulled down in part when the Rua da Sofia was laid out. For 1500: a gate at one end of `rua-nova-1400`; the place of the synagogue is not given.
## N95. Left bank (Garcia 2020, after Loureiro 1964): the Rossio of Santa Clara raised with rubble from the late 19th century on; a fountain and trough on it in 1913; a BULLRING in the 1920s; stairs between the Rossio and the Lisbon road in the 1930s; factories of soap, pasta, two of faience, spinning and wool. None of these but the wool mill stands in our 1934. Their places are still to be found.
## N96. Bridge of 1513: built 1511-1513, by Boitaca or Mateus Fernandes (the same, after Alarcão 2012, p. 28); a cross of Saint Francis stood by the "O" and was taken away in 1568. For the words on the bridge.
- **N97.** DONE 25.12 (23:17). The bridge of 1513 was too short: its round place stands 322 m from the tower's river face, not 276. Three witnesses: the bar of the drawing of 1781 taken as 30 braças gives 321 m (and at once the roadway 6.5 m wide and the tower 13.8 m, as in Lopes 2017), the plan of 1845 gives 324-330 m, the bar of 1848 taken as 35 braças 336 m. It bends twice: a few degrees up the river 222 m out, and some 18 degrees down the river at the round place.
- **N98.** DONE 25.12 (23:17). The river of 1560-1875 was some 100 m broader at the bridge than ours: left bank by the plan of 1845, right bank by the survey of 1873-74 (they agree within 5-10 m along the whole right bank; our land of 1873 joins both exactly at z = 820-900). scripts/old/old.json, `banks`. How early it lay so is a guess (1560).
- **N99.** OPEN. The iron bridge of 1875 ended about [-484,393]: 90 m of the old bed were filled for it. When and how, and whether the bank of 1934 is ours, is not looked up.
- **N100.** OPEN. Names of quays on the plan of 1845, for signs and cards: Cais das Olarias [-728,-189], Porto dos Cordoeiros [-818,-302], Porto de Santa Justa [-881,-386], Cais das Ameias [-554,39], Cais do Cerieiro [-358,282], Porto dos Bentos [-109,610], Porto do Seminário [-1,828] (fit/baptista1845.json).
