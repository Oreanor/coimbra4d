# What the review found and what is to be mended

Joined 25.12.2026 from review/<key>.md (each finding was tried by a second reader; evidence is there). Heaviest first. State: open / DONE / roads (the roads session holds the file) / later (goes with the detailed model).

**26.12.2026, 04:46: every finding is closed.** Each mend was tried by a reader who had not made it (46 of 59 held; the other 13 were mended again, one of them a trifle in the source texts). All is built into public/ (set pub20), all 356 tests pass. Left as they are, with the reason in their state line: 53, 54, 81; half done: 66 (belongs to step 9 of the plan). Found on the way and left: the hill over the eaves of houses whose storeys the map gives (next/README.md, 04:58); the street of 1867 between manga-north and the infirmary.

## 1. [3] cruz — The Misericórdia church stood on top of São Tiago from 1546/49 to 1908, but the app shows the bare Romanesque church with its round window and gable. The entry `misericordia` holds only a block behind it.
- state: DONE, built into public/ 26.12 00:22 and looked at (new churches by the papers of the owner)
- where: data/monuments.json: sao-tiago and misericordia; signs in lib/town/placeTexts.ts:463 (1660, 1777, 1873; sure)
- mend: End the bare look at 1549 and let it return from 1909. For 1549-1908 keep the Romanesque front with its portal up to about 8 m and put a plastered volume of two storeys over the whole church: about 21 x 26 m, from about 8 to 17 m over the sill, hipped tile roof, balcony over the portal, ordinary windows. It can be a volume of its own with a floor and pad:false, as santa-cruz-bells-first is set on its tower. A house against the south third of the front in 1873.

## 2. [3] cruz — The parish church beside Santa Cruz (today the Café Santa Cruz) is drawn as a free-standing Gothic church with aisles, a clerestory, a rose window and a many-sided apse, the same in all years. The real building has one nave, a small square chancel and a flat street front that changed three times.
- state: DONE 26.12 (one body with four fronts by year: slits 1530-, baroque, shops, the cafe of 1923)
- where: data/monuments.json: sao-joao-santa-cruz (kind parishChurch, dress gothic, trust known, from 1530) (1660, 1777, 1873, 1934, 2026; sure)
- mend: Draw it as one nave with a rectangular chancel, no aisles, no apse, low tiled roof. Fronts by year: plain baroque to about 1865; white wall with windows and shops 1865-1922; the café's front from 1923. Set from to about 1550 and change 'about 1530' in the source and texts to 'between 1540 and 1554'.

## 3. [3] cruz — Only the head of this church was ever built, and its blind back wall was on Rua da Sofia. The app draws a finished church the other way round: nave, aisles, gable and a columned door on the street, chancel to the river. The friary behind it (1546-1834) is missing altogether.
- state: DONE 26.12 (only the head, by its plan and section: open 1580-1900, garage, shops 1981-; the friary along the street as a plain range; the doors of 1934 and 2026 stand on the pavement: floor 21.1 since 1900, the walls where they were - the ground wants the build)
- where: data/monuments.json: sao-domingos (kind collegeChurch, at [-438,-443], turn 55.5, trust known) (1660, 1777, 1873, 1934, 2026; sure)
- mend: Give it a volume of its own: a blind stone wall with a coat of arms and a cross on the street and no door, the chancel behind it, then the crossing with two side chapels, left open and ragged towards the river. As a stopgap turn it by 180 degrees (turn 235.5, at about [-463.5,-425.4]). Trust 'restored' before 1981. Add a plain friary on the river side for 1546-1834, trust guess.

## 4. [3] cruz — The old parish church of São João against the north side of Santa Cruz, and in 1500 the convent of the women canons (Donas) beside it, are missing. The square north of the church front is bare grass.
- state: DONE 26.12 (old parish church and the Donas' convent by Alarcão's plan; both marked as a hypothesis; the yard's gate and the carts' door stand on the square)
- where: data/monuments.json, site santa-cruz: no entry north of the church front before 1600 (the place of santa-cruz-ranges, about [-278,-234]) (1185, 1500; likely)
- mend: Add the church about 1165-1530 along the north wall of the front part of santa-cruz-first, and the convent about 1350-1530 on the footprint of fig. 19: two storeys, small cloister, walled yard on the north. Trust 'restored' for the place, 'guess' for the look, with a sign that says so.

## 5. [3] data — In 100, 1000 and 1185 the bank rule cuts the hill beside the bridge head down towards the water, so the slope lies up to 9 m lower than in 1500. This is the same fault as the saw-teeth upstream. It is why about a dozen houses jump between 1185 and 1500.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: C:/work/coimbra/scripts/land.mjs:360 (bank rule) with C:/work/coimbra/scripts/oldLand.mjs:233-235 (`raised`, `firm`); the bridge head, about [-345..-301, 155..204] (100, 1000, 1185 (the square also 1500); sure)
- mend: 1) In `firm`, ask the hill's own height of that year: max(firm, smooth(plain+4, plain+12, risen(onHill.h))) in place of `measured`. 2) In land.mjs:360 change smooth(5, 18, d) to smooth(12, 34, d). Tried on a scratch copy, 1185: [-320,180] 23.0, [-309,184] 24.4, [-306,200] 23.0; town wall ground unchanged (43.8 at [-241,244], 45.1 at [-212,263]). 3) Then lay the square by itself: a `laid` entry with the outline of largo-da-portagem-1132 at 14-15 m at the river side for 1132-1512. Without it the first 15 m from the water stay at 8-9 m in 1185. 4) Move the levels at [-368,212] ashore, to about [-338,198].

## 6. [3] data — The saw-teeth over the water. The relief has none; the hill falls to the river inside one cell of the drawn mesh, and the foot runs aslant to the cells, so neighbouring vertices take now the hill, now the water.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: C:/work/coimbra/scripts/land.mjs:360; the right bank below the town wall, [-303..-270, 226..260] (100, 1000, 1185; sure)
- mend: The same change as above: smooth(5, 18, d) to smooth(12, 34, d), with `firm` asked of the hill. Measured on the scratch copy: mesh off the relief by 6.0 m at most (was 12.6), the wall at the water 3.3 m (was 12.8), the town wall's ground unchanged. 10..40 gives 4.9 and 2.9 m, but the street at [-306,200] sinks to 20.5. 14..48 pulls the town wall down to 38.7: do not use it.

## 7. [3] data — The hill is dug away outside the walls of buildings that stand today, although the laser of 2024 measured the ground right beside them. The hill also changes when a building comes or goes.
- state: DONE 26.12: cuts ease out over 1.5-6 m, the hill comes up a wall by at most 0.42 of its height and 1.1 m a metre beyond (land.mjs). Dug over 2 m beside standing walls, 1660-1934: 2240-6048 m2 -> about 1900-4100; what is left is Santa Rita, Pedreira, the theatre and the station, whose boxes span a slope
- where: C:/work/coimbra/scripts/land.mjs:405-415 (the land under each large building cut to floor - 0.25, easing out over smooth(2, 15, off)) (all; worst 1660-2026; sure)
- mend: For an entry that still stands in 2026: cut only inside its outline (plus about 2 m); outside, keep the laser's ground and let the wall's foot follow it. For vanished ones: ease out over 2-4 m, not 15, with a retaining wall. Where one box spans a slope (carmo, terceiros, graca, sao-francisco) give the volume stepped floors.

## 8. [3] engine — Looking steeply down from about 35 m or higher, the near plane is pushed much too far out and saws off the tops of buildings close to the eye.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: src/world3d/map/camera.ts:117-122 (highNear), reached through lib/FreeEye.ts:24-28 and lib/nearPlane.ts:27 (all; sure)
- mend: The app can go round it by itself. In lib/FreeEye.ts:24 use ahead = Math.min(30, Math.max(20, near / 0.025)). Computed for 8 views: near then equals nearFor everywhere, far stays 95 km, and points on the screen move by 0.44 px at most. Do not only pull the plane nearer in nearPlane.ts: uCameraPos would stay up to 80 m ahead of the eye and the rays of the corner shade would point backwards. This exact change was checked by numbers, not yet in the browser.

## 9. [3] engine — After the 17 tiles are built, the engine's three workers stand idle holding about 0.4-0.5 GB of uncollected garbage. This is a large part of the log's open question 'the page holds about 1.8 GB: find what'.
- state: DONE 26.12 otherwise: the three workers are let go when the tiles are built (lib/PlaceMap.ts letCrewGo). Fresh ones in their place gained nothing. Measured once each, 1873, a tab of its own, private MB: on opening 2418 -> 1690, after 32 s 1095 -> 948
- where: src/world3d/map/WorldTiles.ts:621-627 (three world.worker.ts, never ended while the map lives); app side lib/PlaceMap.ts:401-408 (allIn) (all; sure)
- mend: The app can go round it by itself. Once allIn is true and world.pending.size is 0, for each i with world.load[i] === 0 call world.workers[i].terminate() and world.startWorker(i). Tried in the live page (1873): three fresh workers came up, no restarts counted, no errors, placeShare stayed 1. The memory after such a replacement was not measured; the gain is inferred from the forced collection.

## 10. [3] eyes — The church of São Bartolomeu stands back to front: its two towers and its door look south-west into the lanes, and its apse looks at Praça do Comércio.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: data/monuments.json:118, entry sao-bartolomeu (turn 222.7, at [-342.1, 105]) (1777, 1873, 1934, 2026; sure)
- mend: Turn 42.7, `at` about [-323.8, 85.2] (the middle of the other short side, so that the outline stays the same). Measure the floor anew at the new front, then build the four years again.

## 11. [3] eyes — The new Santa Justa stands back to front: its blank back is turned to its steps and to the Sofia side, its towered front into the hill.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: data/monuments.json:120, entry santa-justa (turn 39.3, at [-580, -739.1], floor 43.6) (1777, 1873, 1934, 2026; sure)
- mend: Turn 219.3, `at` about [-606.4, -706.8]. Measure the floor anew at that side. Afterwards check every church's front against the nearest street or square, for two of them had the same fault.

## 12. [3] frame — All plants are drawn BEFORE the town. Both have renderOrder 0, so the sort falls to material.id. The plants' material is made in the PlaceMap constructor (PlaceMap.ts:175), the town's later, so the plants' id is lower. Crowns that stand behind houses are therefore painted pixel by pixel and then covered.
- state: DONE 25.12 in code and data, NOT yet built or looked at
- where: lib/PlantField.ts:424 (this.drawn = new Flock ... 'Plants'), order decided by src/world3d/map/opaqueOrder.ts (all; measured 1873 and 2026; sure)
- mend: Set mesh.renderOrder = 0.2 for this.drawn.meshes (after the town at 0, before the meadow at 0.5). Leave the casting flock as it is. Cost in looks: none, the plants are not blended.

## 13. [3] frame — The meadow lays its beds all over the town without asking the yards chart. Each blade learns only in the vertex shader that it stands on bare ground or under a house, and is thrown away there.
- state: DONE 26.12: YardLook.bare(): squares under houses and in the middle of streets are not laid at all (meadow.ts choose). Squares by a wall stay, for the weeds at its foot
- where: lib/looks/meadow.ts:512 (Meadow.choose), lib/looks/yards.ts:114 (YardLook.lay) (all town years; measured 1873 and 2026; sure)
- mend: In YardLook.lay, build a coarse table from the chart (and the house outlines) saying for each bed square whether anything at all can grow there. In Meadow.choose skip a square whose answer is no, before groundOf and the frustum test. In streets this should give back most of the numbers above. Cost in looks: none.

## 14. [3] hill — The first bishops' palace is drawn as one closed block over the whole forum platform. The sources put it only on the north side, with an open yard and small private houses on the south.
- state: DONE 26.12 (a hall along the north, open yard, three small houses on the south, wall and horseshoe gate; heights, roofs and the small houses’ outlines are guesses)
- where: data/monuments.json, bishops-palace-old (1090-1592) (1185, 1500; sure)
- mend: Replace it with a hipped-roof north range of about 32 x 18 m at the north-west of the platform, an open yard, two or three small houses on the south edge (trust: restored), and a wall with the double horseshoe gate at the south-east corner. The gate still stands today and is missing from the app in every year.

## 15. [3] hill — The Romanesque church of Sao Joao de Almedina is about 7 m too narrow, 11 m too short and 13 m too far east, and it starts about 40 years too early.
- state: DONE 26.12 (1185: a building site, 1170-1206; from 1206 a church of 21 by 30 m, its length a guess; older church to 1170; cloister 1090-1600)
- where: data/monuments.json, sao-joao-old (1130-1684) and sao-joao-first (950-1130) (1185, 1500, 1660; sure)
- mend: Set at to about [24.9,5.8], turn 252, size about [20.5,33,13], from about 1170 (unfinished in 1185 if a state for that exists). Let Sesnando's church run 1087-1170. The room comes from shrinking bishops-palace-old.

## 16. [3] hill — The college church of Sao Jeronimo is still drawn as a church in 1934 and today, with a gable, five windows in one row and a blank wall to the square. By then it was a four-storey hospital block with a mansard roof. As a church it is also about 6 m too low.
- state: DONE 26.12 (church to 1871, wards 1871-1920, mansard and third floors from 1920, a guess within the works of 1918-28; house with its baroque front from 1720)
- where: data/monuments.json, sao-jeronimo-church (1580-, trust known); builder collegeChurch (1660, 1777, 1873, 1934, 2026; sure)
- mend: Split the entry. 1580-1871: a church, size [13.4,36,22], eaves about 16.5, bell turret on the left. From 1871: a hospital block on the same footprint, four rows of windows, eaves 16.5, mansard with dormers to about 23, no church front. The date of the mansard is not known to me (works of 1918-28 are likely).

## 17. [3] hill — The palace shown for 1185 is the one Afonso IV made in the 1320s-1330s: its north and east stone ranges stand about 150 years too early. The chapel is also about 20 m too far south.
- state: DONE 26.12 (1131-1330 chapel and hall on the west wall and timber houses, a guess after Pimentel; 1330-1513 Afonso IV’s palace)
- where: data/monuments.json, royal-palace (1131-1513); lib/town/monuments/medievalPalace.ts, state 'royal' and chapel() (1185; likely)
- mend: Split the entry. 1131-1330: chapel and hall in stone on the west wall, with low timber houses along the north. 1330-1513: all three ranges as now. Move the chapel's box to about x -12 to +5 in the builder's metres.

## 18. [3] se-velha — The bell tower's blind face and its clock are a quarter turn off. The code leaves the WEST-SOUTH-WEST face without bells and puts the clock on the NORTH-EAST face; the blind face should be the south one, the clock on the north one.
- state: DONE 25.12 in code and data, NOT yet built or looked at
- where: lib/town/monuments/medievalSe.ts:276 (seVelhaTower); entry se-velha-bell-tower (1500, 1660 (also any year 1200-1775); sure)
- mend: bells = f.out.z < -0.5 ? [] : [...]; clock = f.out.z > 0.5 ? [...] : []. Local +z is the front, bearing 320-326 = north; -z looks to the University = south. Correct the comment too.

## 19. [3] se-velha — The tower over the crossing stands complete in 1185, with paired glazed windows and a low tiled roof, though the source puts it in the 13th century.
- state: DONE 25.12 in code and data, NOT yet built or looked at
- where: medievalSe.ts:127-136 (lantern(), drawn in every year of entry se-velha) (1185; likely)
- mend: Do not draw the tower before about 1200-1250. In 1185 close the crossing with a low tiled roof at the level of the nave's walks, and say in the entry or card that this closure is a guess.

## 20. [3] se-velha — The cloister has an open terrace on top in 1660. The sources give it an upper storey that was pulled down in 1772 for the press, and our own card says so in two places.
- state: DONE 25.12 in code and data, NOT yet built or looked at
- where: entry se-velha-cloister; seVelhaCloister, medievalSe.ts:179-211 (1660 (1500 unknown); likely)
- mend: Add a volume over the four wings, about 3.5-4 m high, low tiled roofs, sixteen barred windows, to 1772, trust 'restored'. Its start is not told: from about 1600 is a guess and should be marked as one. The card's look 1218-1772 should not claim the upper floor from 1218.

## 21. [3] walls — The tower of Belcouce (Sancho I, 1209-11) stands some 23 m from its real place, has the wrong shape, and vanishes in 1715 although its foot still stands.
- state: DONE 26.12 (moved to its real corner, five-sided, 10.5 m; its stump carries a bay of the college from 1725; needs a build of 1000-1777)
- where: data/walls.json, entry porta-de-belcouce, tower belcouce (from 1209); wall-estrela and the estrela college for the later years (1500, 1660, 1777, 1873, 1934, 2026; sure)
- mend: Move the tower to [-271, 217] on the wall's west side. Make it five-sided: 10.3 m wide, flat sides about 9 m, point to the west at about [-282, 217]. Lower it in 1660. From 1715 to 2026 keep a low remnant (one storey, about 5 m) there under the college and today's house. The gate itself stays at [-255, 241].

## 22. [3] walls — The tower at the town end of the bridge is missing in every year it stood. For 1660 and 1777 the builder exists but never runs. The first bridge (1132-1513) has no tower at all.
- state: DONE 26.12 in data, NOT yet built: y1500 and kingdom want the new ground (towers of both bridges; the gate of the Portagem: portagem-arch, 1522-1859, its look a guess, place good to about 10 m; second round: the toll place before the first bridge laid at 14.4 m for 1132-1512, so its tower opens on to the town, how the square rose is a guess; OPEN for the lead in ways.ts: the first tower is 9.2 x 8.6 m with its top at 25.1 m, Alarcão has 7.2 x 7.2 m and about 27.7)
- where: lib/town/ways.ts:379 (manueline, toll) and :334-338 (afonsine); the ground at the bridge head [-346, 205] (1185, 1500, 1660, 1777; sure)
- mend: Drop the condition b.from > 11 and always leave at least 12 m of way before the first arch. Lower the ground at the head to about 19.4 m for 1513-1836 (scripts/old/levels.json already keeps that figure for the filled way) and check 1873, now 23.1 m, since the square was raised for good only with the new bridge. Add the first tower for 1185 and 1500: 7.2 x 7.2 m, top about 27.7 m, passage at the deck of 14.5 m, teeth. Alarcao draws the second one 11.6 x 14.1 m with teeth, top about 35 m, its middle at [-330, 212]. His heights are over the zero of Figueira; I took 2 m off, as levels.json does.

## 23. [3] walls — There is no aqueduct in 1185 and 1500, though it stood and carried water. The text of 1660 says one 'was raised in 1570', while it was only repaired.
- state: DONE 25.12 in code and data, NOT yet built or looked at
- where: data/walls.json: aqueduct-roman (to 1100) and aqueduct (from 1570); lib/town/yearTexts.ts:83-84 (1660) (1185, 1500, 1660; sure)
- mend: Let the arches stand from 1100 to 1570 on the line and at the level of the present ones, in old rough stone, trust 'restored', source Alarcao 2020 and 2022. In the 1660 text write 'and the old Roman aqueduct was repaired in 1570' in all three languages (pt: 'e em 1570 reparou-se o velho aqueduto romano').

## 24. [2] cruz — The fronts of three standing churches lack their bell towers and open porches: all three get a plain gable. The colleges of Graça and Terceiros have two storeys instead of three.
- state: DONE 26.12 (three own fronts by the street drawing of about 1970 and SIPA; colleges with three floors: Graça from the start, Terceiros from 1710, Carmo from 1854)
- where: data/monuments.json: carmo-church, terceiros-church, graca-church, graca, terceiros (1660, 1777, 1873, 1934, 2026; sure)
- mend: carmo-church look: {dress: renaissance, porch: true, tower: both}. terceiros-church: {dress: plain, porch: true, tower: both}. graca-church: tower: left (a flat belfry with two openings, no porch). graca and terceiros: floors: 3. Then compare the total heights with the street front drawing.

## 25. [2] cruz — The friars' church by the bridge is drawn 13 m wide with one nave, one apse and a bell gable. A plan of 1524 survives and shows three naves, a transept, three vaulted many-sided apses and a round stair for the bell tower. Our card claims 'No picture or plan of it is known', which is false.
- state: DONE 26.12 (three naves, transept, three chapels by the plan of 1524, turned to face WNW; place still good to about 60 m, the cloister a guess)
- where: data/monuments.json: sao-francisco-ponte-church; data/cards/sao-francisco-ponte.json (looks, 1247-1609); lib/town/placeTexts.ts:1110 (1500; sure)
- mend: Size about 22 m wide, aisles: true, apses: 3, a transept, a tower on its south side instead of the gable. Source: the plan of 1524 in Gomes 2008, reproduced in Alarcão 2022. Trust 'restored' for the plan, the place still within 60 m. Correct the card and the sign ('its look follows other friaries').

## 26. [2] cruz — The great infirmary of Santa Cruz, later the prior's house and library ('Dormitório do Pilar', about 100 m long, today the Jaime Cortesão school), is missing in 1777 and appears in 1873.
- state: DONE 26.12 (entries enfermaria-de-santa-cruz-first 1656-1736 and enfermaria-de-santa-cruz 1736-, and the Arco do Correio 1736-1888; outlines.json.gz not touched)
- where: data/outlines.json.gz: the house with its middle at [-117.9,-297.2], 1455 m2, built 1778; the guess is made in scripts/town/outlines.mjs:64-76 (builtIn) (1777, possibly 1660; sure)
- mend: Give this outline a known year instead of a guess: about 1656. The table OPENED only takes buildings over 2500 m2, so it needs an exception or a list of known old houses. Better still, make it an entry in monuments.json (from 1656, two storeys, white, trust restored) tied to its card. For 1660 the text should say it was new or still building.

## 27. [2] cruz — Queen Isabel's palace and hospice beside Santa Clara are missing in 1500, although the card paco-da-rainha-santa tells of them. The convent's second, smaller cloister with its ranges is missing in 1500 and 1660.
- state: DONE 26.12 (palace, its tower, hospice 1325-1559 and the small cloister 1330-1677; the great cloister and the pit of today remade by the survey of the dig)
- where: data/monuments.json, site santa-clara-velha: only the church and one cloister (1500; the small cloister also 1660; likely)
- mend: Add the palace and the hospice, from about 1325 to 1559, trust 'restored'. Turning fig. 3 to the app's church gives about [-509,826] and [-504,785], good to 30 m; the card's own point [-612,745] is marked 'about' and must be brought into line. Add the small cloister and chapter-house range south of the great cloister, 1330-1677.

## 28. [2] cruz — The Romanesque São Bartolomeu is half as wide as the dig showed: 11 x 24 m with one nave. It had three naves and the size of São Tiago. It is also dated 1150 instead of the 1170s or 1180s.
- state: DONE, built into public/ 26.12 00:22 and looked at (new churches by the papers of the owner)
- where: data/monuments.json: sao-bartolomeu-old (1185, 1500, 1660; sure)
- mend: size about [21, 29, 14], aisles: true, apses: 3, from about 1175 (extend sao-bartolomeu-first to that year). Name Alarcão 2009 as the source and say in the sign that the plan comes from the dig of 1977-78.

## 29. [2] cruz — The bridge of Afonso Henriques has no gate tower, and its roadway lies about 1.7 m too low.
- state: DONE, built into public/ 26.12 00:22 and looked at
- where: lib/town/ways.ts:334-338 (afonsineSpan, afonsine) (1185, 1500; likely)
- mend: Deck 16.4 m, parapet about 1.5 m, and a square stone gate tower about 7.2 x 7 m with merlons to about 30 m over the first pier on the town side. Trust 'restored', source Alarcão 2022, fig. 7. The app's Manueline deck is 20.5 m, which then fits the 5 m less well: check the two against one zero.

## 30. [2] cruz — The front of the monastery on the square lacks its classical porch on columns beside the church, and the guest house between the front's corner and the barn is missing.
- state: DONE 26.12 (domed porch, five columns, windows in threes by Magne; guest house 1620-1859, its door and gate on the falling street; the lane does not run through it any more)
- where: data/monuments.json: santa-cruz-ranges (from 1600 to 1876) and its builder santaCruzRanges (1660, 1777; likely)
- mend: Add the porch to the front by Magne's drawing (images/coimbra/1796-monastery-of-santa-cruz-with-the-colleges-of-santo-coimbra-36.jpg, scale in Alarcão 2022, fig. 38). Add a guest-house block from the north-west corner of santa-cruz-ranges to santa-cruz-barn, about 1620-1859, two storeys, trust 'restored'.

## 31. [2] cruz — The first Santa Cruz is shown as one vaulted nave with a tower over the porch, trust 'restored', and the sign says it is 'pieced together from what the later rebuilding left'. This is one disputed theory, and the named source is our own notes.
- state: DONE 26.12 (trust guess, source and sign say that the shape is disputed)
- where: data/monuments.json: santa-cruz-first; lib/town/placeTexts.ts:556 (1185, 1500; sure)
- mend: Trust 'guess'. Name both views in the source (Gonçalves 1940-42; Lobo 2022, p. 16). Say in the sign in all three languages that its shape is disputed: one nave with a porch tower, as drawn, or three naves like the Old Cathedral.

## 32. [2] data — The same old houses jump up by as much as 3.2 m between 1934 and 2026, because until 1945 the ground there is the Roman ground of the digs and boreholes. This breaks the owner's rule that nothing shifts without a reason.
- state: DONE 26.12: six levels west of the forum hold from 1500, with a `works` outline 1186-1500 so that the Roman ground stays; the houses there no longer jump between 1934 and 2026
- where: C:/work/coimbra/scripts/oldLand.mjs:195 (`digs = year < 1945 ? old.digs … : levels`); houses west of the forum, about [-17,22] (1660, 1777, 1873, 1934 against 2026; likely)
- mend: Use old.digs only for 100 (and 1000 and 1185, if the fill is held to be later). From the first year these houses stand (1660), use the 2024 levels now dated 1955-2026 at [-45,28], [-37,25], [-14,32], [-5,29], [2,42], [-14,-7]. Leave out only what was really made anew in the 1940s to the east, and add that to `works` with its outline. That today's level is the right one for 1660-1934 is inferred from the standing houses; no source gives a figure.

## 33. [2] data — One and the same bridge stands 1.9 m higher in 1500 than in 1185. In 100, 1000 and 1185 the bridge also runs on over dry land past the bridge head. Both come from the wrong ground at its town end.
- state: DONE 26.12: the deck of 1131 is one height in 1185 and 1500, houses keep clear of the causeways (tests/settled.test.ts)
- where: C:/work/coimbra/lib/town/ways.ts:249 (`levelSpan`), :334 (`afonsineSpan`); ponte-afonsina, ponte-romana (100, 1000, 1185, 1500; sure)
- mend: Mend the bank as in the first finding. The rule tried there gives 13.4 at [-345,204] in 1500, so the deck comes back to 14.7. With the square laid at 14-15 m the bridges of 1132-1512 will end at the bridge head. Add a test: the deck of ponte-afonsina is the same in 1185 and 1500, and `from` is under 5 m in every year.

## 34. [2] data — Streets lie tilted sideways with the hill: every strip is laid on the ground under itself, and the land is never levelled across a street. The log has one line on this, for Emidio Navarro; it is all over the hill.
- state: DONE 26.12: every street has its shelf: width/2 + 2.5 m level, 10 m of easing, slopes along it evened to 30 % (land.mjs). Leaning over 30 % on the drawn mesh: 1185 26 -> 10 %, 1500-1873 17 -> 8 %, 1934 12 -> 5 %, 2026 9 -> 3 %
- where: C:/work/coimbra/lib/town/ways.ts:76 (`ribbon`), :140 (`street`); C:/work/coimbra/scripts/land.mjs (no shelf under streets) (all; sure)
- mend: In land.mjs, after the cuts for buildings, give every street a shelf: a point within width/2 + 3 m of the midline takes the midline's height, easing out over the next 6 m. Tried on 1185 and 1873: over 20 % falls from 42 to 18 % and from 27 to 12 % on the high mesh. The medium mesh (14.6 m cells) needs 10 m of easing: 43 to 24 % and 28 to 16 %.

## 35. [2] data — A row of two-storey shops is buried by the hill behind to 4-5 m over the eaves.
- state: DONE 26.12: storeys up to those of the next later year; where the hill still comes over the eaves a house that is not on the map is not built (plots.mjs)
- where: C:/work/coimbra/scripts/town/plots.mjs:187 and :211 (`settle(h, ring, h.floors + 1)`, answer ignored); shops at [-256,-179], [-245,-183], [-250,-181], [-239,-185] (1660, 1777; [-149,271] 1185, 1500; sure)
- mend: In both calls look at the answer. If it is false, allow the storeys of the next later year (4 here), or cut the depth to where the hill reaches the eaves; if neither helps, build no house.

## 36. [2] data — Houses hang in the air or sink into the ground, because their floors are set on a finer ground than the one drawn.
- state: DONE 26.12: floors go by the land as it is drawn at medium (drawnGround in ground.mjs), within 0.3 m. Fronts off by over 1 m: 2026 103 -> about 45 of 8050, 1934 60 -> 10, 1873 38 -> 5, 1185 11 -> 0; feet in the air 596 -> 3
- where: C:/work/coimbra/scripts/town/plots.mjs:148-157 (`settle` asks the 7.3 m relief); the app draws 14.6 m cells at medium (GRID in C:/work/coimbra/lib/TownMap.ts) (1185-2026, worst 2026; sure)
- mend: Take the floor from the drawn mesh of the medium setting: the height within the two triangles of a 14.6 m cell (diagonal u+v=1). Or keep the relief and take the floor within 0.3 m of the mesh wherever the two differ by over 1 m. Most of the worst places go once the cuts round buildings are mended (third finding).

## 37. [2] data — Streets that are not stairs climb like a cliff for a stretch, mostly where they cross the edge of a cut made for a building.
- state: DONE 26.12 (second mend: the drawn land follows each street's levelled middle on all three grids, scripts/streetLand.mjs; plain street over 35 % is 12-34 m a year from 1500 on, was 130-203; Couraca da Estrela still 40 % at its bend; test streetLand)
- where: calcada-de-santa-isabel-1649 and calcada-de-santa-isabel at [-941,671]; rua-martins-de-carvalho [-174,-202]; beco-da-pedreira [-52,249]; couraca-da-estrela [-215,268]; rua-de-sao-cristovao [-191,132] (1660-1934; pedreira and martins-de-carvalho also 2026; sure)
- mend: In land.mjs do not let the cut round a building reach a street: full street protection within width/2 + 3 m also where the building's edge is nearer than 15 m. Then smooth the midline's heights so that no way without steps climbs over 35 % on 10 m. If a way is truly steeper, make it a stair in its data.

## 38. [2] engine — All 17 of the app's tiles are built as full ones, which keep each corner of the ground cover several times, so the land takes about twice the memory it needs, in the page and again on the card.
- state: DONE 26.12: all tiles are built as light ones (PlaceMap request/receive)
- where: src/world3d/tiles/groundVector.ts:350 and 1964 (pointsOnce runs for lite tiles only) (all; worst in 100; sure)
- mend: The app can go round it by itself. Override world.request so that it always passes lite = true, and in world.receive set message.data.lite = false before calling through; otherwise the engine asks for the tile again as a full one, and placeShare does not count the near tiles. This is exactly what was tried in the live page. The app's tiles have no roads, houses or street furniture, which is what lite leaves out.

## 39. [2] engine — The origin of the ground pattern is shared by all living maps. When another year begins to be made, the new map sets its own origin and the river's depth chart of the year on the screen slips.
- state: DONE (PlaceMap.asBefore)
- where: src/world3d/map/materials.ts:62 (setGroundDetailOrigin, module-level uniforms), called from ThreeMap.rebase, ThreeMap.ts:2333; read by lib/looks/water.ts:298 and 601 (any change of year after the eye has been more than 1.5 km from where the map was opened; sure)
- mend: The app can go round it by itself: one fixed origin at the forum for every map. After construction set inside.rebase = () => {} on each map, so that none moves it (the land lies within about 3 km, where float32 is exact to about 0.25 mm), or call setGroundDetailOrigin with the map's own origin before each of its pictures and surveys. Not tried in the browser.

## 40. [2] engine — The workers plant the game's own wood and grass on the app's tiles, and the app then hides it: work and memory for nothing at each opening of a year.
- state: DONE 26.12: wood, grass and marsh carry the subclass "painted", which the engine does not plant
- where: src/game/Vegetation.ts:170 (planVegetation chooses by subclass ?? class), through tiles/vegetationTile.ts; app side scripts/land.mjs:652 and lib/PlaceMap.ts:197 (all; worst in 100; sure)
- mend: The app can go round it by itself. In scripts/land.mjs:652 give the landcover of class wood and grass a subclass the game does not know, for example 'painted' (the ground's colour looks only at class), and bake the tiles of all years anew.

## 41. [2] engine — Each opening of the app asks tiles.openfreemap.org for its tile list, and at night for map tiles too, though the app uses nothing of the answers.
- state: DONE 26.12: no request leaves the page (looked at in the browser: 0 to other hosts); ownTiles in the engine copy, cityGlow silent
- where: src/world3d/map/WorldTiles.ts:619 (tileTemplate) with src/world3d/tiles/tileSource.ts:3; ThreeMap.ts:3031 (cityGlow.at) (all; sure)
- mend: The app can go round it by itself. Right after super() set inside.cityGlow.at = () => 0. For the first request, which leaves inside the constructor, add a Content-Security-Policy with connect-src 'self' in coimbra/next.config.ts (there is none now), checking that everything else the app loads comes from its own host. Not tried.

## 42. [2] eyes — Reeds 3 m tall grow inside the first convent of Sant'Ana: all over the court, through the walls of the galleries, and before the church door, which they hide.
- state: DONE 26.12: every building is marked, whatever `pad` says, but for gardens and yards; test: no plant in a house or a building in any year
- where: scripts/land.mjs:446; entries santa-ana-velha and santa-ana-velha-church (1185, 1500 (two plants also in santa-cruz-barn, 1660 and 1777); sure)
- mend: Mark the outline of every building as taken, whatever `pad` says; keep `pad` only for levelling the ground. Sow again all nine years. Add a test: no plant inside any building's outline.

## 43. [2] eyes — A one-storey house stands at the head of the steps, right before the west door of Sé Velha, and hides the portal from whoever comes up.
- state: DONE 26.12: before a church door 14 m stay clear of houses that are not on the map (plots.mjs CHURCH)
- where: House 5 x 3.6 m at [-147.1, 29.3] (seed 2024584636); in 1660 and 1777 the shop 4 x 3.65 m at [-151.8, 40.4] (1185, 1500; smaller in 1660, 1777; likely)
- mend: In the years before 1873 widen the square's outline over the notch, or bar small filling houses within about 12 m before the main door of a church in plots.mjs. Remove these three.

## 44. [2] eyes — Doors hang above the ground: the doorstep is one block always 0.7 m high, so on a slope it floats in the air and nobody could step up to the door.
- state: DONE 26.12 (second mend: every ground-floor door is judged by the land at the door itself; steps keep to the free part of the street or run along the wall; doors over 0.9 m up: 0-4 a year, was 17-254; test doors)
- where: lib/town/houses.ts:263 (doorstep of ordinary houses) (all nine; sure)
- mend: Carry the block down to `foot` (known in raise()) instead of y - 0.7. Where the ground is more than 0.4 m under the sill, draw steps of 0.17 m down to it.

## 45. [2] eyes — Ground-floor windows and doors on the uphill walls are cut through by the slope or half buried.
- state: DONE 26.12: the land at each corner of a house is baked (House.land): no opening where the slope covers the wall, no door in the air at the back
- where: lib/town/houses.ts:467 buildHouse (openings know nothing of the ground) (all nine; sure)
- mend: Bake the ground's height at each corner of a house into the town data. In fit() leave out an opening of the lowest storey whose sill is less than 0.3 m over the ground at its place, and put the door on a wall where the ground is at the floor.

## 46. [2] eyes — The small stone bridges over the brook on the main roads into the town are humped like ski-jumps: 31 to 43 % steep, 4.3 to 4.6 m high over 22 to 24 m.
- state: DONE 26.12: crown 0.7 m over the higher bank or 2.6 m over the bed, ramps of 10 % that go on along the road; test: none over 16 % on the land as built
- where: lib/town/ways.ts:506 (smallSpan) (100 to 1873; sure)
- mend: Set the crown at the higher bank plus 1 to 1.5 m, and lengthen the ramps until no part is steeper than about 12 %. Test it for every small bridge of every year.

## 47. [2] eyes — Houses are built into the causeway of the bridge: the roadway goes through or over them, with their eaves below it.
- state: DONE 26.12: the causeways of bridges are taken before any house is set (plots.mjs); test in settled.test.ts
- where: Houses at [-339, 172], [-342, 157], [-340, 149], [-331, 131] (100); [-337, 185] (1000); [172, 1108] (2026) (100, 1000, 2026; sure)
- mend: In plots.mjs drop every plot whose outline, widened by 1 m, meets the band of a bridge or its ramp where deckOf is more than 0.5 m over the ground. Add the same test to the checks of all years.

## 48. [2] eyes — Name plates are seen through houses: in a street 5 to 10 plates of far places hang on the wall before one's eyes, as if they belonged to it.
- state: DONE 26.12 (Solids.hides, hang() in Timeline.tsx: lower than 30 m over the ground covered names farther than 60 m are not shown, else dim)
- where: app/Timeline.tsx:175, hang() (all nine; sure)
- mend: Test the line from the eye to the place also against the volumes that lib/town/solids.ts now holds (blockedBy / topOver), a few names a frame. While the eye is under about 15 m over the ground, hide the covered ones altogether, except places within about 60 m.

## 49. [2] eyes — Names do not fit the year in any of the three languages: 'Old Cathedral / Sé Velha / Старый собор' hangs over the cathedral while it is new.
- state: DONE 26.12: names by years in lib/town/namesThen.ts: Cathedral till 1772, plain names while there is no second one; test
- where: lib/town/placeTexts.ts:370 (se-velha) and the other names with Old / First (1185, 1500, 1660; sure)
- mend: Let a place have names by years. Sé / Cathedral / Собор until 1772, Sé Velha after it; plain São Bartolomeu, Santa Justa, Sant'Ana, Santa Clara, São Domingos while there is no second one. Keep today's name in the card's text.

## 50. [2] eyes — The pool beside old Santa Clara is a bright blue slab with a hard edge and straight stripes 1.3 m broad, like painted boards.
- state: DONE 26.12 (second mend: the pool ends before the houses of Rua de Santa Clara, medievalClara.ts poolOf; test pool)
- where: src/world3d/landmarks/surface.ts:281-290 mirrored(); lib/town/monuments/medievalClara.ts:52 (1777 (the pool); the same stripes are to be expected on every surface of the material `water`; sure)
- mend: Multiply `hang` and the panes' own tone by step(0.9, uGloss.x), so that only window glass has panes. Lay the pool at the low ground's level, with its outline taken from the relief, not a fixed fan of nine points.

## 51. [2] frame — Plants wholly behind houses and hills are sent to the card. There is a test against the edges of the view, but none for what is hidden.
- state: DONE 26.12 (squares of plants wholly behind houses and hills are not sent, their shadows are: lib/plantScreen.ts; 120 views compared point by point, no crown missing, 42-47 % fewer plants; Rua da Sofia and by the Se 0.3-0.6 ms less of the card and 0.2-0.55 of the page, at the Couraca, on the river bank, in the avenue and in flight nothing beyond the noise)
- where: lib/PlantField.ts:461 (pick), lib/plantData.ts (squares of 160 m) (all town years; computed for 1873 and 2026; likely)
- mend: Keep a coarse height grid (2-4 m) with the houses in it, shrunk 2.5 m a side and up to the eaves. For the squares in view, a third of them each picture, test rays from the eye to the square's top corners (highest plant + 1.5 m) and skip squares where all are blocked. The shadow flock must keep them. Partly overlaps with drawing plants after the town: expect up to 2-3 ms more. Cost in looks: none if the margin is kept; without it a crown could come a few pictures late round a corner.

## 52. [2] frame — Much of the 'slide show' comes from sharing the laptop with our own helpers. The app has almost no reserve, and the test Chrome takes the card from the owner's window.
- state: DONE as a habit: the test browser rests when nobody uses it, heavy work by turns; the reserve itself is step 9 of the plan
- where: sites/coimbra-timeline/next/README.md:149 (S/rest.mjs), the helpers' test Chrome on port 9341 (all; likely)
- mend: Judge smoothness, and let the owner look, only with the test browser at about:blank and no builds running. When the owner is at the screen, hold gpu.sh turns instead of waiting for 40 s of silence. Cost in looks: none.

## 53. [2] frame — The ground is culled only by whole tiles, and in the past years its overlays (fields, woods, grass laid over the relief) weigh three times the relief itself.
- state: LEFT AS IT IS 26.12, by measure (: tried with a fixed list sorted 4 x 4 and drawn by ranges; 90 pairs a view, 1873: 0.2-0.9 ms of the card, 0.1-0.6 after taking off the noise, so under the 0.7 asked for)
- where: src/world3d/map/WorldTiles.ts:1515-1522 as used by coimbra (terrain and land-use overlay are one mesh a tile) (1500-1873 most (more field and wood polygons in the tiles); measured 1873; likely)
- mend: When a tile arrives in the app, sort the index of its ground and overlay by cells of a 4x4 grid and draw only the groups in view, keeping each overlay's own order inside a group. Do it from lib, not in the game's engine. About half of the 1.9-2.5 ms. Cost in looks: none.

## 54. [2] frame — At medium the plants keep their dear levels too far out for a built-in card. Along the river they are the largest single item.
- state: LEFT AS IT IS 26.12, by measure (: borders x 0.75 win 0.4-2.0 ms of the card, but trees 340-450 m off turn to smooth balls along the river and in the park below Couraca; no one border gives the gain alone, and they were raised on purpose after a complaint)
- where: lib/plantData.ts:32 (BORDERS) (2026 most; likely)
- mend: At level medium only, multiply the borders by 0.75: 28-39, 86-112, 270-338, 860-1050 m for a 12 m tree. High stays. Cost in looks: crowns change to the coarser shape at about 28-39 m instead of 38-52 m, visible in avenues if one looks for it. Do it last, if the free changes are not enough.

## 55. [2] hill — The five round towers of the palace's north front end below the eaves as plain cones. In fact their crowns are level with the palace parapet and the cones rise above it. The big arches between the towers, the balconies over them and the battlements along the front are missing too.
- state: DONE 26.12 (crowns at 110.5 m, tiled caps to 114.5 and 115.9, the eastern tower cut flat; arches and passage between them from 1778, the exact year not known; second pass: no cellar windows over the law school’s lower row, the north range’s east end walled)
- where: lib/town/monuments/medievalPalace.ts:52-58 (capped, top = 7.4), entry alcacova-towers (known); modernUniversity.ts, university, north front (1660, 1777, 1873, 1934, 2026; sure)
- mend: Set top to about 13.1, with a toothed crown on corbels; the tip then comes about 4 m higher for the small towers and 5 m for the large ones. In university add the nine arches with a row of balconied windows above, and battlements at the eaves of the north side. No arches before the works of the 1770s (I found no exact year for them).

## 56. [2] hill — Today's Machado de Castro museum has the south front of before 1945. The arcade of five big arches with a running balcony is missing, and so is the old gate with battlements at the south-east corner.
- state: DONE 26.12 (south front from 1945; the gate stands 1130-1592 and from 1935)
- where: data/monuments.json, bishops-palace (1592-, trust known), builder bishopsPalace (2026 (the gate in all years); sure)
- mend: Split at 1945. From then the south front has five round arches on the lower floor, seven balcony doors above and one iron balcony over the whole length. Add the gate as its own volume at the south-east corner, a horseshoe arch in a battlemented wall about 4 m wide. Before the 1930s it was walled up.

## 57. [2] hill — The College of Arts has two storeys in all years. By 1934, and today, it has three rows of tall windows and a small gable in the middle of the west front.
- state: DONE 26.12 (own builder: to 1911 two rows of windows and columns under a beam, from 1911 eaves 14 m, tall windows; the third row is only on the west and north, where the ground falls)
- where: data/monuments.json, artes (1600-, trust known, floors 2, height 14) (1934, 2026 (probably 1873 too); sure)
- mend: From 1911, or from the 1870s if one look must serve: floors 3, height about 20 with roof (eaves about 16), a gable in the middle of the west front. Keep two floors before, with a third row where the ground falls to the west.

## 58. [2] hill — The faculties of the 1950s have flat pale roofs in the app. In fact they carry low hipped tile roofs. Medicine also gets the wrong front, a pillared one with a stair in the middle.
- state: DONE 26.12 (tiled roofs by the survey of 1966, eaves 19.2-19.8 m; Medicine has its own front; the Library tiles only along the edge; second pass: Physics and the slab of Mathematics tiled too, by the air view of 1974)
- where: data/monuments.json, medicine, general-library, letters; lib/town/monuments/modernBlocks.ts, faculty (2026; sure)
- mend: Add a look such as roof 'tile' to faculty: hipped slopes about 2-4 m high behind the cornice, for these three. For Medicine a front without piers: four rows of windows, a tall stair light with a door near each end, no central steps.

## 59. [2] hill — The bishop's covered bridge on an arch, from his palace over the street to the New Cathedral, is missing.
- state: DONE 26.12 (arco-do-bispo 1800-1948, with the palace’s end by the street, 1600-1948, whose age is a guess; second pass: the northern block now ends where that end begins, round two yards by the plans; the range by the street stands to 1913, a guess between 1874 and 1934)
- where: data/monuments.json: no entry for the Arco do Bispo (1873, 1934; sure)
- mend: Add an entry from 1800 to 1948, trust restored, about [54,-27], between the east end of bishops-palace-north and the south-west corner of se-nova-sacristy: span about 8-10 m, about 4 m deep, arch about 5 m high, one storey above it. Measure the place on the plan of 1934 first.

## 60. [2] hill — The front of Sao Joao de Almedina is painted as white plaster. It is dressed limestone from the ground to the gable.
- state: DONE 26.12 (dressed stone)
- where: data/monuments.json, sao-joao (1704-, dress baroque) (1934, 2026 (probably 1777 and 1873 too); sure)
- mend: Paint the front and both bell towers in old stone and leave the side walls plastered. Correct the looks line of the card sao-joao. I found no picture before 1900, so stone in 1777 and 1873 is likely only.

## 61. [2] life — For a year made ready beside the shown one, the check that everything has come in is switched off. The wave can begin without the plants, the far land or the shadows.
- state: DONE (NOT_WAITED)
- where: lib/PlaceMap.ts:102 (NOT_WAITED) and :406 (placeShare) (every change of year; sure)
- mend: In NOT_WAITED: `keepsUp: (since) => since < Infinity`. `opened` then waits for allIn and for the first shadow maps. Do it together with the PATIENCE finding, because a slow line will then wait longer. The fix itself was not tried.

## 62. [2] life — The 90 s limit counts wall-clock time. It includes time the tab was hidden, when nothing is built, and it does not notice that work is still going on. The year is then reported as not loaded and all that was made is thrown away.
- state: DONE (lib/passage/patience.ts)
- where: lib/passage/Passage.ts:17 and :115 (PATIENCE) (all; sure)
- mend: Count from the last growth of placeShare(), and add at most 250 ms per step, so that hidden time does not count. Look at readiness before the limit.

## 63. [2] life — The first opening has no time limit and does not catch errors. If one tile keeps failing, or placeShare throws, the loading plate stands forever without a word.
- state: DONE (lib/passage/patience.ts)
- where: app/Timeline.tsx:208-213 (the year the page opens with; sure)
- mend: Use the same progress-based limit as for a change of year, with try/catch round map.placeShare(); on either, setFailed(true). The words for it exist already (texts.ts:13).

## 64. [2] life — A missing file (404) of the app's own relief or tiles is taken for 'nothing there'. The year opens with the ground at 0 m over that whole tile, and no error is raised.
- state: DONE 26.12 (PlaceMap: a near tile that is not there is farError)
- where: src/world3d/map/WorldTiles.ts:1142, src/world3d/tiles/world.worker.ts:49 and :88; to be mended in lib/PlaceMap.ts (all (tested on 1660); sure)
- mend: The app knows all its near tiles beforehand, so a 404 for any of them is an error. After loading, check that each near tile and its relief really came (or check against a list written by the bake) and set farError.

## 65. [2] life — Without WebGL the visitor gets Next's own English error page instead of the app's words.
- state: DONE (blind)
- where: app/Timeline.tsx:133 (all; sure)
- mend: Put try/catch round `new Passage(...)`; on failure setFailed(true) with an own sentence in EN, PT and RU saying that the browser cannot draw 3D, and return from the effect.

## 66. [2] life — The map of a wished year is made in one piece, only 120 ms after the wish, also for wishes dropped a moment later. Each press of a year stops the picture for a sixth to a third of a second.
- state: half DONE: shown after 300 ms and foreseen while the eye rests; making a map is still one piece, 245 ms measured once with the laptop busy. To split it is part of step 9
- where: lib/passage/Passage.ts:19 (SHOWN) and :108-113 (all; sure)
- mend: Raise SHOWN to 350-400 ms so that leafing through the years makes no maps. Then split the making (constructor, applyLook, dressing of the looks) over several steps.

## 67. [2] se-velha — The spire is said to be 'about 29 m, scaled off Baldi's view', but measuring the same view gives 37 to 49 m. From Baldi's own standpoint our tip only reaches the roofs of the Jesuit college; in his drawing more than a third of the spire stands clear above the hill.
- state: DONE 26.12 (42 m over the tower, range 37-55 in source and card; windows, ball under the vane)
- where: entry se-velha-spire (size 53.4) and seVelhaSpire, medievalSe.ts:117; card 'open' note (1500, 1660; likely)
- mend: Raise the spire to about 37 m over the lantern (the cautious end): size[2] from 53.4 to about 61. Write '37 to 49 m by Baldi' in source and card. Add small windows in the storeys and a copper ball under the vane.

## 68. [2] se-velha — The door that still stands is drawn too narrow and with a made-up top: a 5.3 m box, single arches with columns at every storey, and a 3 m niche between scrolls under a round gable. It is marked known and fine.
- state: DONE 26.12 (built anew by the board’s north side of 1962 and Laurent 1869; one look for all its years; how far each storey stands out is a guess)
- where: entry porta-especiosa (trust known, model fine); portaEspeciosa, medievalSe.ts:151-177 (1660, 1777, 1873 above all; 1934 and 2026 for the width; sure)
- mend: Core 7.1 m wide, splayed to 9.8 m at the wall on the ground storey, with niches in the splays; a three-bay flat-headed loggia with balustrade; until 1890 a top about 6 m wide with flat cornice and two finials, afterwards the reduced top. Source: 'attributed to João de Ruão, about 1535-40'. Until rebuilt, set model to rough.

## 69. [2] se-velha — From 1772 the terrace loses its western stair and gets a flight and gap on the south side. The source says the southern entrance was created only in 1898, and nothing dates the end of the western stair to 1772.
- state: DONE 26.12 (western stair in 1777, unbroken balustrade in 1873, comment, source and card; that the stair went about 1800 and how people came in till 1898 are guesses; the state of 1898-1933 falls in none of the nine years)
- where: seVelhaTerrace, medievalSe.ts:252-257 (year < 1772 / year >= 1772) (1777, 1873; likely)
- mend: Keep the western stair in 1777 (test year < 1800). In 1873: western balustrade unbroken and no southern flight; let the southern end meet the rising street. How people entered between 1839 and 1898 is not told, so mark it a guess. From 1898: shortened, iron railing, southern stair. Correct the comment at line 223.

## 70. [2] se-velha — The gabled belfry between the apse and the cloister stands from 1900 with two bell openings. It was put up in 1935 and has three.
- state: DONE 26.12 (belfry1935: from 1935, two openings below and one above, beside the southern apse)
- where: seVelhaCloister, medievalSe.ts:202 (year >= 1900, bellGable with 2 openings) (1934 (too early), 2026 (wrong number); sure)
- mend: Condition year >= 1935, three openings. Check the place on images/gaps1/1962-se-velha-roof-plan-gaps1-173.jpg (the narrow wall beside the south apse).

## 71. [2] se-velha — The dispute over the tower's place can be settled: the press's plan of 1772-77 is right, Elsden's site plan (craveiro picture 035) is wrong. Ours is 3.3 m and 5 degrees off a building whose foot still stands.
- state: DONE 26.12 (at [-120.4, 88.3], turn 327, side 13 m; sources and card say so)
- where: entries se-velha-bell-tower and se-velha-bell-tower-foot; card se-velha 'open' ('two plans ... differ by some 12 m'); comment medievalSe.ts:264 (1500, 1660, 1777, 1873, 1934, 2026; sure)
- mend: Both entries: at [-120.4, 88.4], turn 325.6, size [13.5, 12.3, same height]. Rewrite both source strings (town plan 1:1000 plus the laser survey of 2024) and the card's open note: place known to about 1 m, only the height unknown.

## 72. [2] se-velha — The southern apse is drawn as the twin of the northern one in all years. Since 1566 it has been the chapel of the Sacrament: wider, round inside, with a dome and a lantern on its roof. It stands today and shows from the east.
- state: DONE 26.12 (from 1566 the round chapel with its lantern; the twin apse before)
- where: seVelha, medievalSe.ts:64 (two equal side apses in every year) (1660, 1777, 1873, 1934, 2026; sure)
- mend: For year >= 1566 replace the southern apse by a wider body (about 8 m by the plan's scale) under a low hipped tile roof with a small round lantern on it; keep the twin apse for 1185 and 1500.

## 73. [2] se-velha — The bell tower's height is not borne out by the view it is said to follow. In Baldi the tower rises about twice as far above the surviving storey as ours, and its top shows two thin needles, not one broad pyramid.
- state: DONE 26.12 (eaves 18 m over the hall, nine openings on top, two needles; said to be a guess of 10-24 m)
- where: entry se-velha-bell-tower (size 36.3; stage = hall + 9.6, one pyramid of 6.4 m), medievalSe.ts:268 (1500, 1660; doubt)
- mend: Raise the eaves to about 18 m above the hall (the cautious end) and keep the nine openings at the top. Say plainly in source and card that the height is a guess with a range of 10 to 24 m, and that Baldi draws two points on top.

## 74. [2] walls — The aqueduct's channel is about 2 m too low from 1660 to today and about 4.6 m too high in 100 and 1000.
- state: DONE 26.12 (absolute tops: arches 99.8, town end 99.3, Roman channel 99.3; second round: the Roman line goes into the hill west of the road and stands to 1376, aqueduct-old-town starts in 1376 with the castle’s outer wall; needs a build)
- where: data/walls.json: aqueduct (height 6.6), aqueduct-town (1.5), aqueduct-roman (1.6); lib/town/walls.ts:451-452 (100, 1000, 1660, 1777, 1873, 1934, 2026; likely)
- mend: Give the entries an absolute top instead of ground plus height: 99.8 m for the arches in every year (height 9.0 with today's rule), 99.3 m for the town end (height about 2.6). For the Roman line use the same 99.8 m and let the channel go into the ground where the land rises above it, at x below about 283.

## 75. [2] walls — The Couraca, the fortified way from the town wall down to the water with its own gate, is missing in 1500.
- state: DONE 26.12 (couraca-river with its gate and a postern, 1210-1600; heights and the western wall are guesses)
- where: data/walls.json: nothing between the south wall and the river in 1500 (1500; likely)
- mend: Add for about 1200-1600 two toothed walls some 5 m apart from the south-west wall near [-102, 297] straight down to the river's edge of 1500, and a gate between two small square towers at the water. Put it opposite Avenida Navarro 58. Trust 'restored', place good to some 30 m.

## 76. [2] walls — The two wall towers behind the chemistry laboratory vanish after 1570, while the app's own card tells the visitor they can be seen there. The wall's line at that corner is also off.
- state: DONE 26.12 (wall-chimico from 1570 with both towers, the older wall moved to the line of the laboratory’s plan of 1772)
- where: data/walls.json: wall-north-east (to 1570); lib/town/placeTexts.ts:404-406 (laboratorio-chimico, today) (1660, 1777, 1873, 1934, 2026; the line also 1000-1500; sure)
- mend: Add an entry from 1570 with no end: the two towers (6 m squares) and the length of wall between them behind the laboratory, no teeth, trust 'known'. For 900-1570 lay the line [45,-146], [110,-135], [196,-97], [274,-14] after Alarcao, with both towers on it.

## 77. [2] walls — The wall on round buttresses that holds up the Couraca da Estrela stands under another street, and about two centuries too late.
- state: DONE 26.12 (wall-ramp-low with 11 and wall-ramp-high with 7 round buttresses, from 1517; wall-estrela is plain wall from 1790; second round: the lower wall raised to a breast over its road and carried on to the forecourt of the Arco da Alegria, all 18 buttresses drawn in 1660, 1777 and 1873, the made earth kept under the road)
- where: data/walls.json: wall-estrela (from 1715, [-236,247.5] to [-102,297]) (1660, 1777, 1873, 1934, 2026; likely)
- mend: Make a retaining wall from [-310, 226] to [-216, 270] along the river side of the street couraca-da-estrela, from 1517 with no end, with round buttresses (ten in 1660, seven today). Keep the present piece as what is left of the town wall and take the words about buttresses out of its source.

## 78. [2] walls — In 1777 the way in from the bridge lacks what stood there: the Arco da Alegria, the pillory and the chapel.
- state: DONE 26.12 (alegria-arch, pillory, portagem-chapel; place of the last two good to about 15 m; second round: the arch moved to [-205.8, 275.3], turn 298, so that the way up to the town turns before its forecourt, place good to about 8 m; estrela-chapel added, 1730-1786, its place and first year guesses)
- where: data/monuments.json, 1777: nothing at the Portagem and at the foot of the Couraca (1777; likely)
- mend: Add for 1777: the arch at about [-222, 260] across the start of Rua da Alegria, one round opening, about 9 m to the cornice and 12 m with its crown, from about 1700 (the year a guess) to 1842; a pillory about 6 m high on steps and a chapel about 5 x 4 m in the square near [-325, 200], both to 1836. Trust 'restored', places good to about 15 m.

## 79. [1] data — Ordinary houses stand inside named buildings.
- state: DONE 26.12: a mapped outline that runs into a named building by less than a quarter is cut off at its wall (plots.mjs trimmed)
- where: [118,182], [-919,236], [280,14], [-278,-350], [-290,-65] (1777-2026; likely)
- mend: In plots.mjs mark the outlines of all named buildings before any house is set, and drop a mapped outline that lies more than 30 % in one. Where it lies less, clip it at the building's wall.

## 80. [1] data — The midline of a street runs through a named building, so the street goes into a wall.
- state: DONE 26.12: Rua da Alegria of 1132 and 1500 goes round the Roman arch; from 1517 the Couraça da Estrela goes through what stood of it, as the sources say; the university box was no fault (second reader)
- where: rua-guilherme-moreira and rua-larga-velha / rua-jose-falcao in university-ranges; rua-da-alegria-1132/-1500 in roman-arch-ruin; avenida-da-guarda-inglesa-3 in university-stadium (1185-2026; sure)
- mend: Move or trim the building's outline where the street is taken from today's map (guilherme-moreira, guarda-inglesa); lead rua-da-alegria round the ruin. Add a test: no midline inside a building's outline, but for a named list of arches.

## 81. [1] data — Houses shut lanes: no free way 1.2 m wide is left across.
- state: left as it is: the lanes are as narrow as measured walls leave them (second reader); no standing house is cut for them
- where: C:/work/coimbra/scripts/town/plots.mjs (an outline may take up to 2 m2 of MIDWAY); beco-do-forno [-353,113], beco-de-montarroio [-212,-316], beco-da-imprensa [-233,48], rua-dos-oleiros [-458,-299] (1660-2026; sure)
- mend: After the houses are set, walk each lane's midline; where under 1.2 m is free, first shift the midline to the middle of the gap between the houses (the outlines are measured, the lane's line is not), and only if the gap itself is under 1.2 m cut the house's corner.

## 82. [1] engine — The rays of the shade in corners are built from the middle of the near plane instead of from the eye, so the shade has about half its reach and changes with the eye's height.
- state: DONE 26.12: eyeOf(): the true eye for the shade in corners and for the mirror (ThreeMap.ts of our copy)
- where: src/world3d/map/richFx.ts:249-269, given its eye at ThreeMap.ts:2188 and 2786 (postFx.setView with uCameraPos) (all; sure)
- mend: The app can go round it by itself. Wrap postFx.setView(M, eye) so that it passes the true eye, inverse(M) * (0,0,1,0) divided by w, and after keepForMirror set mirrorUniforms.uMirrorEye to the same point. The setView part was tried in the browser without errors, the mirror part was not.

## 83. [1] engine — A 768 x 768 map of street-lamp light is made, kept and uploaded for each tile, though the app's tiles have no lamps.
- state: DONE 26.12: a tile without lamps has a map of one point, in the page and on the card
- where: src/world3d/tiles/vegetationTile.ts:86 (LAMP_MAP = 768) and src/world3d/map/WorldTiles.ts:1488 (all; sure)
- mend: The app can go round only half of it by itself: when a tile is received, replace data.vegetation.lampLight by one zero array of 768*768 bytes shared by all tiles, which frees the page's copy. The textures on the card stay, because the engine fixes their size; a full cure needs the owner's leave to skip the map in the engine when there are no lamps. Not tried.

## 84. [1] eyes — Two plates name one building ('Alcáçova' and 'Royal Palace') in 1185 and 1500; from 1777 on the University itself has no plate, only its tower, library and observatory; and the river Mondego is marked red, 'location is a guess', even in 2026.
- state: DONE 26.12 (second mend: the 14 m rule is gone, a named list UNDER hides only the palace's second plate, namesThen.ts; test namesThen)
- where: Plates of the palace hill; lib/coimbra.ts:77 (mondego, trust 'guess') (1185, 1500; 1777 to 2026; Mondego in all nine; sure)
- mend: Keep one plate for the palace in 1185 and 1500; add one for the Paço das Escolas / University from 1777 on. Give the river trust by year: known in 2026 and 1934, restored or guess before.

## 85. [1] frame — The names over the places are recomputed and written to the page on every tick of the screen, while the picture is drawn every second tick. PlaceMap.project uses the picture on the screen, so half of this work writes the same values again. Inside the loop container.clientWidth is read for every name after styles were written.
- state: DONE 26.12 (names only with a new picture, sizes read once)
- where: app/Timeline.tsx:206 (hang(now) in step), 160-198 (all; sure)
- mend: Call hang only when a new picture was drawn, while the wave between years runs, or on the 250 ms look. Read clientWidth and clientHeight once before the loop. Write opacity and visibility only when they changed. Gives back about 0.5-1.2 ms of the page a picture. Cost in looks: none.

## 86. [1] frame — The still shadows hold 262 MB of the laptop's shared memory at medium, and as much again while a second year is made ready beside the first.
- state: DONE 26.12 (depth of 16 bits at low and medium over a range fitted to each map, and no colour picture beside it at any level: 262 -> 105 MB at medium as calculated, about 110 MB less measured in the card's process; no stripes on slopes at 8, 18 and 18.6)
- where: lib/PlantField.ts:527 (KINDS.medium) with src/world3d/map/sunShadow.ts:359-371 (all; likely)
- mend: At medium use a 16-bit depth map in the app's own ShadeMap (2 + 1 bytes a point: 157 MB), checking for stripes on slopes at a low sun, or take the wide map down from 4096 to 3072 (189 MB). Cost in looks: none with 16 bits if the step stays under the bias of 6 cm; with the smaller wide map shadows beyond about 90 m are a third coarser.

## 87. [1] hill — The signs state as a fact that the Roman arch by Belcouce was pulled down in 1778. The source text in our own entry says this is disputed.
- state: DONE 26.12 (both signs, three languages)
- where: lib/town/placeTexts.ts:748-750 and 761-763; data/sites.json, belcouce (signs of roman-arch and roman-arch-ruin; sure)
- mend: Say in all three languages: 'It was gone by 1786; the year 1778 is often given, but may belong to another arch.' Do the same in the belcouce story.

## 88. [1] hill — The whole western main street of the Romans, about 330 m down to the river, is marked as known. Only a short piece of it was dug.
- state: DONE 26.12: split in three: known, restored, guess (streets.json and trace/streets.mjs)
- where: data/streets.json, decumanus-maximus-west (100, 1000; sure)
- mend: Split it in three: known for the dug piece at Rua Borges Carneiro (the first points, about [-12,25] to [-61,22]), restored down to the gate of Almedina (about [-190,23]), guess below it.

## 89. [1] life — Removing the old year clears the page-wide mirror while the new map is using it. One picture after every change shows the river without the reflection of its banks.
- state: DONE (asBefore after scrap)
- where: src/world3d/map/ThreeMap.ts:3318 (remove -> clearMirror), called from lib/passage/Passage.ts:89 (all; sure)
- mend: In Passage, right after `this.gone.remove(true)`, call keepForMirror() of the front map, as takePage does. The same in drop() after the unfinished map is removed. Nothing in src/ needs changing.

## 90. [1] life — The old year is removed in one tick right after the wave, which gives one long frame just as the picture comes to rest.
- state: DONE 26.12: a year that makes room goes three tiles at a time between the pictures (PlaceMap.thin, Passage.clear)
- where: lib/passage/Passage.ts:89 (all; sure)
- mend: Unload the old map's tiles a few per tick between the front map's pictures, then call remove(true) on what is left.

## 91. [1] life — Place cards: an answer to an earlier click that arrives late replaces the card opened later. A failed load is swallowed, so the click does nothing.
- state: DONE (wanted)
- where: app/Timeline.tsx:95-99 (show) (all; sure)
- mend: Keep a counter of asks in a ref and ignore answers that are not the latest. On null or an error, fall back to `setCard(null); setOpen(place)` when a place was given.

## 92. [1] life — When a wished year is dropped, its download goes on, and its town is still unpacked and parsed on the page's main thread.
- state: DONE 26.12: its downloads stop with it (AbortController in PlaceMap, FarLand; the plants file still comes in)
- where: lib/TownMap.ts:84-92 (fetchTown) (2026 most; sure)
- mend: Give the map an AbortController, abort it in remove() and pass its signal to fetch. Leave before unpack when this.over. The same for the fetches in FarLand.ts:187 and PlantField.ts:363.

## 93. [1] life — A key press does not restart the quiet time. The neighbour years' files are fetched 5 s after the last change even while the visitor is flying.
- state: DONE otherwise: the files of all years are fetched once, 1.5 s after the page has opened, with low priority; there is no quiet time any more
- where: app/Timeline.tsx:237 (all; sure)
- mend: `idle = performance.now();`

## 94. [1] se-velha — A spire in 1500 is defensible, and on better grounds than the entry gives. A scholar's date exists: second half of the 13th century. The app calls the date a guess of its own and starts at 1480 for no stated source.
- state: DONE 26.12 (from 1275 after Nogueira Gonçalves; bare stone till 1643; Hoefnagel’s silence named in source and card)
- where: entry se-velha-spire (from 1480, 'when it was built is a guess'); SPIRE = 1480 in medievalSe.ts:116; card 'open' note on the spire (1500; sure)
- mend: from 1275 and SPIRE = 1275 (no change in the nine years); cite Alarcão after Nogueira Gonçalves in source and card, and name Hoefnagel's silence as the counter-argument. Bare stone before 1635-43 stays right.

## 95. [1] se-velha — The tower over the crossing, which still stands, is more than a metre too narrow, and the spire and dome on it with it.
- state: DONE 26.12 (9.3 m to a side; dome 6.1 m wide with the taller lantern of the views of 1962; the garland at the tower’s foot)
- where: medievalSe.ts:127 (r = 4.1); entry se-velha-spire size [8.2, 8.2] (1500-2026 (1185 if it stays there); likely)
- mend: r = 4.65-4.7; spire entry size [9.4, 9.4, ...]; check that the dome and corner pinnacles scale with r.

## 96. [1] walls — The Torre de Anto has its present top storey, four-sided roof and great chimney in every year, but these were added in the 19th century.
- state: DONE 26.12 otherwise: a photograph of before 1866 has the top floor, roof and chimney already, so the split is at 1850 (a guess); before it anto-old, a storey lower under a low roof, a guess; the great chimney added
- where: data/monuments.json: anto (from 1514, height 14, look.roof true for all years) (1660, 1777, 1873; likely)
- mend: Split the entry. 1514 to about 1890: height about 10.5-11 m, toothed top with two spouts a side, no roof, no great chimney. From about 1890: as now. The card can say that the top storey is of the 19th century.

## 97. [1] walls — The Roman arch is built as a straight arcade one wall thick, and its card says it is known 'from descriptions', but the descriptions tell of a square arch open to four sides.
- state: DONE 26.12 (square arch of four openings in 100, two columns with one arch and a third behind as a ruin; size, place and top are guesses, gone by 1786)
- where: data/monuments.json: roman-arch and roman-arch-ruin; lib/town/placeTexts.ts:738-764 (100, 1000, 1185, 1500, 1660, 1777; likely)
- mend: For 100 build a square arch with four openings, about 9 x 9 m, at [-262, 247] against the later wall. For 1000-1660 leave one arch on two columns with a third bedded in the wall. Or keep the arcade and say in the card that 17th-century writers describe a square arch on four pillars, while two old views show a row of columns.

## 98. [1] walls — Stories that the planned signs on gates and aqueduct would be written from claim things their sources do not bear out. Visitors do not see them yet (they go only into places.html).
- state: DONE 26.12 (almedina, aqueduct, belcouce, estrela, anto, se-velha; the towers’ names are called disputed)
- where: data/sites.json: almedina, aqueduct; data/walls.json: towers engenho and dona-joana (wall-west, wall-engenho) (1500, 1660 and later; sure)
- mend: Almedina: 'the tower was built in the 14th century; in 1541 the council had its upper floor made anew'. Aqueduct: 'repaired for King Sebastiao in 1568-70'. Towers: keep them where they stand, add 'their names are disputed', and put no names on signs.

## 99. [1] walls — In 1660 and 1777 not one common house has a timber upper storey standing out over the street, though such houses were still built and stood in the lower town.
- state: DONE 26.12: timber fronts over the street on narrow houses of the low town: 12 % of them in 1660, 6 % in 1777, 1.5 % in 1873 (shares are guesses)
- where: lib/town/houses.ts:38 (styleOf: medieval only before 1560) (1660, 1777, 1873; likely)
- mend: In the 'modest' style give houses of the lower town and Santa Justa narrower than about 6 m a jetty of 0.35-0.6 m and a timber front, about 12 % of them in 1660, 6 % in 1777, 1-2 % in 1873. The shares are my guess. The house in Rua do Sargento-Mor itself is already being built by others.
