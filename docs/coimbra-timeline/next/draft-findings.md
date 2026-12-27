# What the draft of the nine years still lacks

From the reports of the builders and the two critics, 25.12.2026, 02:58. Struck out when done.

## houses: rough, unsure, asked

- rough: From 1660 on, real outlines reach into the drawn width of a street: about 150 houses in 1660, 210 in 1873, 340 in 1934, 1025 in 2026. The street widths are approximate; none covers a street's middle line by more than about 2 m2.
- rough: A few houses still overlap: 5 to 60 a year from 1500 on with another house, 2 to 12 a year from 1660 on with a named building's box. One house touches a wall or gate in 1185 and one in 1500.
- rough: Building a house at detail 1 takes 0.26 to 0.43 ms on this busy machine, not the 0.2 ms asked for. The time is spread evenly and much of it is in the engine's MeshKit. For 2026 that is several seconds on load.
- rough: At detail 0 a house averages 1000 to 1100 triangles in 1934 and 2026 (limit 900). Some modern blocks with balconies reach 15000 to 21000.
- rough: On steep ground some houses have tall plain walls downhill (over 4 m from floor to lowest ground): 9 houses in 100, about 70 in 1873, about 430 in 2026.
- rough: Each house has one floor level, so a second shop door on a steep street can be partly buried or hang a little.
- unsure: The building years of today's houses are a guess: low is old, tall or wide is new, corrected by the plan of about 1880. Only the four faculties have real years; 1951 and 1956 for Medicine are in our picture catalogue, the library's 1956 and 1975 for Physics and Chemistry are from memory and need checking.
- unsure: For 1660 and 1777 I assume the blocks were already as on the plan of about 1880. That is likely for the old town but not proved plot by plot.
- unsure: The plan's date is inferred: it has the bridge of 1875 and no avenue of 1889. The archive dates only the negative (1901-1930). It lies about 3 m off, 8 m at worst. I blanked São Bento and the market of 1867 in the mask by hand.
- unsure: For 100 to 1500 the number and place of houses come only from the quarters' `built` share and plot size, so they are a guess.
- unsure: River and water are kept clear by the setting grid; I did not check that separately afterwards.
- asks: places: `market-old` (at -35,-235, 120 x 36) seems to lie too far east. The plan of about 1880 shows the market's four pavilions at x -113 to -58, z -287 to -245.
- asks: streets: two built-up places on that plan get few or no houses because no street of 1873 reaches them: about x -560 to -528, z -131 to -103, and the quay blocks at about x -499 to -437, z 35 to 145. A lane in each would fill them.
- asks: ground/ways: inside town quarters the ground is lawn green, also in strips between the street and the house fronts. It should be earth or paving there.
- asks: lead: Town.ts builds all houses at details 1 and 2 on load. For 2026 (8047 houses) please build in slices, or leave detail 1 out for the far ones.
- asks: lead: the app needs a credit for the plan (Centro Português de Fotografia, PT/CPF/ALV/002271, CC BY-SA 4.0) and for OpenStreetMap contributors (ODbL). The catalogue advises asking the archive to confirm the plan's author and year.
- asks: modern: lib/town/monuments/modernParts.ts has two type errors, TS2367 at lines 343 and 351.
- asks: look.mjs paints everything lower than the river + 0.35 m as water, so in 2026 the low north-west (about x -900, z -560) looks flooded in previews. The ground there is 18.1 to 18.5 m, the river 18.3 m.

## roman: rough, unsure, asked

- rough: Yard: everything except the two excavated rooms is a guess, and the south side simply mirrors the north.
- rough: Ruin: which stumps stand, and how high, is invented.
- rough: Platform after 1585: plain masses without openings.
- rough: Statues in the forum are simple robed figures. Which statues stood there, and where, is a guess.
- rough: Town house, baths, warehouse and tombs are typical buildings of their kind, not portraits of real ones.
- rough: The fountain's water is drawn at the brim, because the land has no hole for the basin 0.9 m down.
- rough: Seen from inside, the stone rims round the west arches have no inner edge (9 cm). Closing them would break the 15000 triangle limit.
- unsure: North, east and south fronts of the forum: the authors themselves call them 'merely conjectural' (Silva 2015, vol. 1, p. 321).
- unsure: Big room on the south: a curia or a shrine of the emperors. The authors leave it open (Zephyrus 80, p. 142).
- unsure: End of the forum: I use 500. Its rubble was filling the galleries perhaps from the first half of the 5th century, and the fountain was given up after the early 6th (vol. 1, pp. 48, 101). No snapshot falls in between.
- unsure: Arch of Belcouce: size, date and original form are guesses, and its place is good to about 15 m.
- unsure: forum-100.png, forum-100-close.png and forum-later.png show the forum on the land I ask for below, not on today's relief. town-b.png shows it as it is now.
- asks: scripts/land.mjs (most important): shape the land round the forum for year 100. It is now 2.7 m too high at the fountain, which buries almost all of it, 1.6 m too low in the middle of the little square and 2.1 m too high at its south-west corner. Ready piece to paste: C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad/agents/roman/land-piece.txt. It uses forumLand() from roman.ts. I tried the same shaping in my previews, but have not run the piece inside land.mjs.
- asks: data/monuments.json, wrong page numbers that came from my old header: forum-platform says 'pp. 61-63', it must be vol. 1, p. 58; forum says 'p. 329', it must be pp. 48, 101. Corrected entries, ready to paste: C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad/agents/roman/entries.json.
- asks: data/monuments.json, forum-ruin: size [62.2, 34.5, 1.6] instead of height 6, sign 8, and the new source text (same entries.json).
- asks: data/monuments.json, forum-yard: the source says it is not known how far the forum went east. Silva gives a square of about 62-63 m a side, bounded further on by the cardo, and leaves only the layout open (vol. 1, p. 80). Text in entries.json.
- asks: Everyone citing Silva 2015, vol. 1: the PDF runs 5 pages ahead of the printed numbers (PDF p. 85 = printed p. 80). Please check which one was used.
- asks: data/streets.json: the lane along the forum's north wall is missing. It needs a level street about 6 m wide from [15,-28] to the cardo at about [52.6,-40.3], and a short piece from the foot of the steps [-14.4,-18.5] to the little square [-27,-14.5]. The steps between them are drawn by romanForum.
- asks: Loggia (modern*.ts), please check: it should stand on the platform's set-back wall, 2.6 m behind the Roman front, 25 m long, nine pillars 2.8 m apart (Silva 2015, vol. 2, fig. 135).
- asks: Type errors in others' files: lib/town/monuments/modernParts.ts lines 343 and 351; tests/modern.test.ts lines 35, 36, 115 and 122.

## places: rough, unsure, asked

- rough: Names shown: 6 in year 100 and 10 in 1000 (too few); 26 to 31 from 1660 on (slightly over the 25 asked for).
- rough: On the slopes I raised the floors of 13 buildings by judgement so the hill is not cut too deep: Pedreira, Estrela, Marianos, Terceiros, Santa Rita, Inquisition north, S. Cristovao, both theatres, congress hall, TAGV, Casa dos Melos, Graca. These floors have no source. Some doors now stand at the top of tall stairs, most of all at Pedreira.
- rough: Many colleges outside the measured complexes are still plain blocks by their kind (model 'block').
- rough: The theatres and the University Press are drawn with the kind 'school', for want of one of their own.
- rough: Only one of the three arches of 1667 and only the outer arch of the castle gate are shown.
- rough: Not done: the University Archive of 1948, the western barbican with its Manueline arch, the outer yards of Santa Cruz. The outlines of the Botanic Garden, station and stadium were not checked again.
- rough: The small towers of the town wall, and the heights of nearly all walls, are guesses and say so.
- unsure: The palace in 1660 is drawn as King Manuel's; today's University ranges begin only in 1698. The modern builder would rather start them in 1537. This was my choice and is easy to turn round.
- unsure: Places good only roughly: old S. Domingos about 15-20 m, S. Francisco da Ponte about 60 m, the Roman arch at Belcouce about 15 m, the bandstand about 20 m, the medieval S. Joao (I moved it 8 m east of Alarcao's figure to keep it clear of the palace).
- unsure: In which years single stretches of the town wall fell: few dates are known.
- unsure: The castle gate's end in 1773 is a guess: I found no source for it.
- unsure: The quays before the 19th century: a quay of King Manuel is recorded; its length and line are mine, set on the river's edge of the snapshot.
- unsure: The size of the Arco do Castelo is read by eye from photographs; its place and thickness are from the plan of 1934.
- unsure: Statue of D. Dinis: about 1950 by Rosmaninho, 1943 by the city's trail. The entry has 1950 and names both.
- unsure: Authors disagree on who built the town wall (Rome in the 4th century, 878, or al-Mansur). The entries say so; the wall is shown from 900.
- asks: Lead: bake the land again with this list (scripts/land.mjs). On the present relief the colleges of the Rua da Sofia are still half buried.
- asks: Ground: in 2026 the low town by the station lies only about 0.1-0.5 m over the water (18.1-18.5 against 18.0), and the land behind the quays about 0.5 m over it. Please raise both.
- asks: University builder (modernUniversity.ts): in the north-east of the court the ground comes through the paving (seen in 1777 and 1934).
- asks: Walls builder (walls.ts): allow a gate without wooden leaves. The Arco do Castelo was an open arch and now shows a door leaf.
- asks: Format: a 'sign' for gates, the aqueduct and bridges. They would give the years 100 and 1000 more names.
- asks: Kinds for a theatre and for the press, instead of 'school'.
- asks: Modern builder: split santaClaraNova into church, cloister and dormitory, so that each has its own years.
- asks: Streets and houses: Vilas Boas's plans of 1678, 1799 and 1934 can be laid on the town with C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad/agents/places/vb.py. For 1678 and 1799 take 8 px off x first; the plan of 1377 is not fitted.
- asks: Streets: before 1773 the road from the Rua Larga to the east should pass through the castle gate at [246.5, 93.7], 3.6 m wide.

## modern: rough, unsure, asked

- rough: The colleges of Rua da Sofia and of the upper town are the general kind at their true outline. Their fronts and heights were not checked one by one against photographs.
- rough: Santa Clara-a-Nova: plan off today's map, heights and fronts off Laurent's photograph of 1869. The small east range and wing behind it are not drawn. The dormitory has fewer windows than it should, to stay under 15,000 triangles.
- rough: The Estado Novo faculties are one type with piers, small upper windows and a thin cornice. Letras, Medicina, the library and Fisica e Quimica differ only in size.
- rough: Statues (D. Dinis, Joao III, Camoes, Aguiar, Minerva) are simple turned figures.
- rough: The old market's stalls and the depth of its halls are my guess.
- rough: The bishops' palace's north wing runs about 2.5 m past the Roman platform, whose wall cuts across some of its lower windows. The walls under the loggia are plain.
- rough: The church inside a college (look.church) remains in `college` as a fallback, but no entry uses it now.
- unsure: Minerva stair: my place for it does not agree with the outline of steps on today's map, by roughly 15 to 20 m along the library. It needs a check on a survey or on the spot.
- unsure: Court observatory: two plans put it 5 m apart (Lino and Benavente 1934-36 as in Rosmaninho 2006 fig. 21; Vilas Boas 2010 pp. 74 and 80). It stands half way between them.
- unsure: S. Bento's church: the 1799 plan in Vilas Boas 2010 p. 74 puts the middle of its front at about [256.6,188.6]. The data has [258.9,191.3], about 3.5 m nearer the college. I left it.
- unsure: jesuits-east-old (the dormitory before 1773) is a guess by its kind on the strip of the Natural History building.
- unsure: Heights of most colleges come from their number of floors, not from a drawing.
- asks: data/monuments.json, alcacova-towers: give it floor 94.8, the level of the medieval palace frame. Without a floor it takes the ground at its front (83.5 in my preview), so the five towers stand about 11 m too low against the palace (see n26.png).
- asks: data/monuments.json, sao-bento-church: add look.stone true. Its front was bare ashlar in the postcard of about 1905.
- asks: data/monuments.json: Colegio Novo, Pedreira, S. Boaventura, Estrela, Tomar, Santa Ana and Marianos have no church entry now. Where a church is documented and its place can be found, add a `collegeChurch` entry.
- asks: data/monuments.json, floors: measured earlier on the raw relief, the land cut behind graca, terceiros, estrela, sao-francisco, santa-clara-nova and congress-hall is 17 to 22 m deep, because the floor is taken at the front. Santa Clara-a-Nova now has floor 62; consider higher floors for the others.
- asks: Town.ts and look.mjs, later refinement only: await loadSculptures(...) before building, so that statues can use the game's sculpted figures.

## medieval: rough, unsure, asked

- rough: Castle: heights of the outer walls and the gatehouse are guessed; the plans give only the outline.
- rough: Alcazar and emir's house: walls and towers follow Alarcao, but everything inside is made up, because it is unknown.
- rough: Romanesque Santa Cruz (1150-1507) and its first cloister are restorations by kind; that cloister fills only part of its outline.
- rough: Santa Cruz ranges, Manga ranges and the cloister ranges of Santa Clara: right place and size, fronts by kind.
- rough: Monasteries (bishop's old palace, Celas, old Sao Domingos, Sao Francisco da Ponte, Estudos Velhos) are plain cloister blocks by kind.
- rough: Sub-Ripas: the street front and the arch follow photographs, the rear is made up. Mosque, baths and synagogue are guesses throughout.
- rough: Windmill and watermill are drawn and tested, but no entry in the data uses them yet.
- unsure: Alcazar: its true middle comes out at about [-36,156], not the given [-68,171], about 35 m away. Five of its towers fit today's outline within 0.3-1.7 m there, so I trust the new place.
- unsure: Observatory roof: the building is drawn closed on the plan of 1870-84 and roofed in 1934. The year 1870 in the builder is my guess.
- unsure: Santa Clara-a-Velha: the floor of 1330 is set at 13 m above the sea from photographs of 1930, not from a survey.
- unsure: Five-sided tower: authors give 1198 or 1189-1211. The keep's date is also uncertain.
- unsure: Se Velha: the year the cloister's press storey was pulled down (about 1900) and the date of the front terrace are not firmly documented.
- unsure: The pictures named c4, e4, p4, v4, z5 and z6 stand on land that my own script cut by the rule in land.mjs. The shared preview land is older than the present entries and shows Santa Clara 2026 about 6 m sunk and the slope running into the Se's cloister.
- asks: Run scripts/land.mjs again for all years with today's monuments.json: the pit at Santa Clara (2026) and the cloister of Se Velha need it. By my simulation both then look right without further changes.
- asks: data/monuments.json, sao-joao-santa-cruz: set floor 20.2. It has none, so its door settles at 24.3 on the slope with a long flight of steps, while the church stands level with the square.
- asks: data/monuments.json, observatory-begun: height 11.5 instead of 8 (roofed from 1870), and add to its source the hospital plan of Costa Simoes (1870-84) and the roof plan of Vilas Boas 2010 for 1934.
- asks: data/monuments.json: celas and sao-francisco-ponte have no church. Add a parishChurch entry beside each and give the monastery look.church 'left' or 'right', as old-sao-domingos has.
- asks: If mills are wanted, someone has to place entries of the kinds windmill and watermill.

## walls: rough, unsure, asked

- rough: My pictures are better than the app is now: my viewer tells each street about its neighbours, and Town.ts does not yet (first ask).
- rough: The long bridges are over the triangle limits at the far details: 1513 has 8414 / 6008 / 3358, the Roman one about 7250 / 3840 / 2210. The iron one has 12062 at detail 0.
- rough: Streets tilt with the land. Where a wide avenue runs at the foot of a steep bank (Emidio Navarro), the hill-side pavement has a ragged edge and grass comes over it.
- rough: The small brook bridges stand on dry grass, because no brook is drawn.
- rough: The broken tops of the wall's remains are made up. The Couraca da Estrela wall has no round buttresses yet, though the data mentions them.
- rough: Santa Clara, the weir bridge, Rainha Santa Isabel and Pedro e Ines are simple forms. The spans of the iron bridge are by eye.
- rough: In end1185.png and the older pictures some of the river upstream is painted green. That is only my viewer's colouring; the land is right.
- unsure: Roman bridge and bridge of 1132: the roadway heights (12.8 and 14.7 m over the sea), the number of arches and the level approaches over the banks are guesses.
- unsure: Bridge of 1513: I followed the drawing of 1781, which gives 26 arches in all; Pacheco writes 24.
- unsure: The height of the toll tower (top at 30.9 m over the sea) is the least sure number in it.
- unsure: Paving goes by a rule of kind, width and year, not by documents for each street.
- unsure: The Roman aqueduct stands whole in 1000, as the data has it until 1100. It may have been a ruin by then.
- unsure: I took the quays' height in the data (1.4 to 1.6 m) as height over the water, not over the ground behind.
- asks: lib/town/Town.ts line 85 and scripts/town/look.mjs line 60: pass town.streets as the 6th argument of buildWay. Without it surfaces fight at junctions, pavements cross roadways and streets show under the bridge causeways. On the busy machine it raised the time for all ways of 2026 at detail 0 from about 1.6 s to between 1.8 and 3.7 s.
- asks: lib/FreeEye.ts line 69: on a bridge take the height from deckOf in ways.ts when it is above the land, else one walks under the roadway.
- asks: data/walls.json: in 1000 and 1185 the street runs into the left tower of the Almedina gate (al1185.png). I tried this cure on a copy of the data (ask1185.png): last point of wall-west to [-262.9,31.9]; in wall-ripas replace the first point with [-250.5,21.9],[-256.5,6]; line of almedina to [[-262.9,31.9],[-250.5,21.9]] with its gate at [-256.7,26.9]. It also joins the wall to the later tower in 1500.
- asks: Land, 1934 and 2026: the Portagem falls from 26.9 m at its hill corner to 18-19.6 m by the river, while the iron bridge's roadway is at 21.6. Please raise the river side to about 20.5-21 m as far as the river wall, and level the land across the wide avenues at the foot of the hill.
- asks: Land or streets, year 100: the road begins in the water at [-346,205]; the bank is some 25 m inland.
- asks: Land or streets: a ribbon of water for the brook under the small bridges near [-299,-257], [-392,-220], [-360,-230], [-494,-187] and [81,-284].
- asks: Plants, 1777 and 1873: rows of poplars on both sides of the causeway beyond the round place, as on the plan of 1781.
- asks: Everybody: the toll tower at the bridge's head (until 1857) is part of the bridge in ways.ts; do not add it as a building.

## streets: rough, unsure, asked

- rough: Year 100: only one Roman street is known from digging. The rest of the net is a guess after Mantas's figure 6 and the slope.
- rough: Quarter edges and densities before 1777 are mostly guesses. How full the walled town was in 1000 and 1185 is not known.
- rough: Left bank before 1860: only the main ways, because none of the old plans I used covers it.
- rough: Streets of 1895-1935: many first years are estimates within a decade or so (after Calmeiro 2024).
- rough: Widths in 2026 come from the map's road classes, not from measurement.
- rough: Baptista's plan of 1845 fits only to about 32 m, so I used it for what existed, not for where. The plan of about 1790 served only for two quarters (Santa Justa, Montarroio). Goullard's plan of 1874 was not used.
- rough: The plan of about 1880 is up to 4 m off in places (measured at S. Bento), so streets traced from it can be off by as much.
- unsure: Line of the old bridges: within about 15 m. It is taken from the iron bridge, which stood on the old piers.
- unsure: The old square at the bridge head before 1875: some 10 m off, laid by eye from a map of 1772-1800.
- unsure: The Jewish quarter ends in 1373, laid waste in the siege (Temudo and Silva 2013, after Coelho 1992). The synagogue in monuments.json ends in 1370.
- unsure: The upper end of Rua do Arco da Traição, round the end of the castle's outer wall, is a guess between wall and aqueduct.
- asks: places, first: `celas` stands about 180 m too far south-west, on villas. The convent is at about x 1120..1190, z -745..-670 (cloister middle [1172,-708], square before it [1151,-672]).
- asks: places, buildings to move off streets: `casa-dos-melos` 5-6 m south; `sao-cristovao` 8-12 m east; `tombs` about 4 m off the road; `santa-ana` off Rua Sousa Refóios (21 m); `city-stadium` off Rua Dom João III (73 m).
- asks: places, boxes too large: `old-letters` should be about 43 m deep, not 50 (plan of the university town of 1934-36), it now covers Rua do Observatório; `estrela` about 10 m too wide on the east; `colegio-novo` about 8 m too long to the south, and its far corner lies on Rua do Corpo de Deus; `university-ranges` 3-8 m over at the north-east and south-west corners; `pedreira` over Beco da Pedreira (20 m); `sao-joao-old` over Rua de S. João (12 m); `castle-wall-left` over Travessa do Castelo (43 m); `letters` (15 m) and `mathematics-low` (8 m) over streets in 2026; `inquisition-south`, `sao-bartolomeu` and `astoria` 4-8 m larger than today's outlines.
- asks: places: the `castle` box covers the road [242,94]-[283,123], which ran outside its outer wall. Please leave the road free.
- asks: places: `sub-ripas` and `roman-arch-ruin` rightly span their streets, so keep the passage under them open.
- asks: places: end `synagogue` in 1373 instead of 1370.
- asks: walls: open `wall-apostolos` at (-128,-181) from about 1860. End `wall-estrela` at about [-236,247], because the street passes at (-242,244) from 1778, and open it at (-128,287) in 2026. Open `quay-ameias` at (-572,47) in 2026. `arco-da-traicao` could move about 3 m north-west.
- asks: ground (scripts/land.mjs line 264): cover the brook between x -215 and about 126 from 1867, not 1889, because the street of 1867 runs over it.
- asks: ways and ground: grass shows through the lane on the steep Couraça da Estrela. The small bridges over the brook must join the ways, which are cut 12 m either side of it.
- asks: houses: no plots on the banks of the open brook before 1530, a few farms of 1000 still stand there. No outline houses in quarters with `built` 0. The zone `sofia` in outlines.mjs should reach about [-560,-740].
- asks: houses, for later: the red on the 1934 sheet (fit `y1934` in fits.mjs) shows every house of 1934 for x 430..1250, z -800..190. It could be read the way the plan of about 1880 is.
- asks: lead: the plan of about 1880 (Centro Português de Fotografia, negative by Alvão, CC BY-SA 4.0) would make a good map of 1873 inside the app.

## texts: rough, unsure, asked

- rough: One text serves a volume in every year it stands, so a visitor in 1185 reads of the castle's tower of 1198, and in 1660 of what came later.
- rough: Year texts run to about 380 letters in the longest language and place texts to about 440. I did not check whether they fit the panels without scrolling.
- rough: Four names are 31 to 33 letters long and may crowd the signs or the corner map: manuel-palace in Russian; sao-salvador-first, sao-bartolomeu-first and sao-bartolomeu-old in Portuguese.
- rough: Several facts about lost churches (Sao Bento, Tomar, Sao Cristovao, Sao Pedro) come from excerpts of older authors on the blog A'Cerca de Coimbra, not from the books themselves.
- unsure: River: 'some fourteen metres lower' in Roman days rests on the 3.5 m chosen in years.ts; authors give 2 to 4.5 m or more.
- unsure: Inquisition: I give 1566 to 1821 for these buildings; one source says it moved in only in 1572.
- unsure: Sao Tiago: the upper church was cleared in 1906 or 1908 by different sources; the text says 'early in the 20th century'.
- unsure: Wool mill: the text says it closed in 1994, after a book on the mill; monuments.json keeps the sheds until 2005.
- unsure: Estrela college: I found no date for its end, and the text says so.
- unsure: Sousa Bastos theatre and Hotel Astoria: their present state or use is not confirmed; the texts speak only of the buildings and past dates.
- unsure: Jewish ritual bath: found in 2013 and open by booking according to web pages; opening terms may have changed.
- unsure: Whether Roman Aeminium had a wall in AD 100 is left open in the text.
- asks: monuments.json, astoria: the source names only Adaes Bermudes. The hotel of 1926 is by Francisco de Oliveira Ferreira, who enlarged the insurers' building; only that earlier corner is attributed to Adaes Bermudes.
- asks: monuments.json, market-old: the source gives the fish hall as 1901; what I found says it opened on 8 March 1908, and the text says 1908.
- asks: monuments.json, planas-factory: please check 'to' 2005 against the closing year 1994.
- asks: monuments.json, general-library: 1956 is the inauguration; readers were let in from March 1962. No change needed if 1956 is meant as the year the building stood.
- asks: lib/texts.ts: SNAPSHOT_TEXT, PLACE_TEXT (forum, mondego) and SHEET_TEXT are now overridden and out of date. The lead may want to remove them; sheetText still falls back on SHEET_TEXT.aeminium.
- asks: Land builder: tests/land.test.ts fails on the count of plants (27 against 28).
- asks: Lead: rerun scripts/map.mjs so that the corner maps carry the new names, and have a native speaker read the Portuguese before it is shown to the municipality.

## critic-truth: found and not mended

- **1660, se-nova (New Cathedral)** (middling): The church is drawn whole from 1640, but its chancel and transept were still unfinished in 1660. It needs a volume or a state of its own for that year. `data/monuments.json`
- **1185, synagogue** (middling): The volume stands at [-263,-136], but the chapel's spot is about [-219,-177], some 60 m to the north-east. Please move it. `data/monuments.json`
- **1500-2026, chapel of Corpo de Deus (Nossa Senhora da Vitória)** (middling): Missing as a volume. It was founded about 1367 and still stands, altered, at about [-219,-177]. It already has a card in data/cards. `data/monuments.json`
- **1777-2026, estrela (its church)** (middling): The college church survived the fire and stands, used by the parish council. It is not shown as a volume of its own. `data/monuments.json`
- **1660-1873, santa-ana (convent)** (bad): Today's barracks outline is shown in all years, but the convent had two cloisters and a bell tower. Please split it into two volumes at about 1905-11. The plan of 1874 and the drawing of about 1610 are at hand. `data/monuments.json`
- **1185, 1500, first convent of Santa Ana, left bank by the bridge** (middling): Missing. It stood from the late 12th century until the nuns left the silt in the 16th. At least a rough mass marked as a guess is needed. `data/monuments.json`
- **1185, first bell tower of Santa Cruz** (small): Alarcão (2009) says the canons' first bell tower was built before 1166 on land bought from Jews, by the lane to the later chapel of Corpo de Deus. Ours stands from 1160 on the Montarroio side, where only a 12th-century defence tower is spoken of. The first bell tower is not shown. `data/monuments.json`
- **1660-2026, royal college of São Pedro; convent of Santa Teresa** (small): Neither has a volume or a sign of its own. The college moved into the east range of the palace in 1574. `data/monuments.json`
- **1185, year text of 1185 (castle keep)** (small): It states as fact that the keep was built under Afonso Henriques, while the castle's own text says 'probably' and that no document gives the year. I left it, since I cannot prove either; one softening word would settle it. `lib/town/yearTexts.ts`
- **1185-2026, celas (convent)** (bad): I did not check its place. The streets author puts the convent at about [1172,-708], some 180 m from the volume at [1110,-519]. The source calls the outline approximate, yet trust is 'known'. Please move it. `data/monuments.json`

What it says of itself:

The data are mostly sound. I found no invented source and nothing doubled. About 25 errors in years, architects, sources and words are corrected in place in monuments.json, walls.json, sites.json, quarters.json and placeTexts.ts, each with its source, and the changed place texts in all three languages. What is left needs geometry or new volumes; those findings are marked fixed: false. No code was touched and nothing is committed.

Checks after the edits: sites.mjs --check gives 71 places, 210 volumes, 0 amiss. The words and town tests pass, 9 of 9. The type check reports two errors, neither in a file I changed: lib/TownMap.ts line 140 (private 'tiles') and the game's src/world3d/tiles/buildTile.ts line 834 ('piece').

One change shows in a picture: the terrace before the Old Cathedral now begins in 1498 instead of 1600, so it appears in the 1500 view. Please bake and look at that view; I have not.

How far the check went:
- Years, builders and sources: every building was read, and most were compared with a source I opened (state inventory sheets, Calmeiro 2014, Rosmaninho 2006, the UNESCO dossier, Alarcão, Anjinho 2008, Barroca, Figueiredo 1886, Castro 1867, the local history blog).
- Several items I read but did not compare separately: the 20th-century school, stadiums, municipal library and hospital, and the left-bank factory sheds.
- Places and sizes: I did not measure them again. The wrong boxes the streets author listed (Celas, old-letters and others) still have to be judged.
- Streets: I read the bridges, squares and dated old streets, and the rest only by their kinds of source, not all 778 one by one. 209 modern streets are marked 'known' although their first year is a guess; their source says so.
- Some works cited for streets and quarters were not among the texts I had: Augusto 2013, Coelho 1992, Lopes 2017. I could not confirm what is taken from them.
- Some corrections rest on the blog's quotations of printed works (Alarcão 2009, Fernandes 2006, Anacleto 2010), not on the works themselves.

## critic-town: found and not mended

- **1934, 2026, Largo da Portagem** (bad): The square before the bridge is a steep mound. It is in the relief, so the ground has to be laid level there. `scripts/land.mjs`
- **2026, Low town by the station and behind the quays** (bad): The ground lies only about 0.1-0.5 m over the water (measured by the builder of the places). Raise it. `scripts/land.mjs`
- **1500, 1660, 1777, 1934, Court of the palace and University** (middling): The ground shows through the paving before the palace (1660) and in the north-east (1777, 1934). In 1500 two pavings lie in one plane and flicker into each other. `scripts/land.mjs`
- **1660-2026, Barn of Santa Cruz** (middling): It stands across a slope: the ground is up to about 6 m over its floor at the back. It needs a floor of its own. `data/monuments.json`
- **1660-2026, Pedreira, Terceiros, Estrela, Graca, Marianos** (middling): Doors stand about 3 to 6 m above the street, now with a stair along the wall. Their floors have no source; take them from the levels team. `data/monuments.json`
- **1185-1660, Castle** (middling): The box of the yard covers about 300-460 m2 of the road outside its eastern wall. The road should run free there. I left it, because the castle is drawn from its measured plan. `data/monuments.json`
- **1777-2026, University ranges** (middling): Corners of the box stand up to 10 m out over the streets of the old plans, and it shares about 60 m2 with Pedreira in 1777. Left, because the plan is measured; the streets may be the wrong ones. `data/monuments.json`
- **all, Between houses and streets, everywhere in the town** (middling): Strips of lawn-green grass inside the town, up to several metres wide. Seen at eye height this is what looks least like a town. It should be earth or paving within the quarters. `lib/town/ways.ts`
- **1500, Mouth of the brook, about (-440,-217)** (small): Four houses stand at or in the edge of the open brook. The setter knows the river, not the brook. `scripts/town/plots.mjs`
- **1777, 1873, Fields down the river, about (-1000,-1000)** (small): 17 to 29 houses on ground hardly above the water by my measure. The river falls towards there, so some may be dry. Not looked at in a picture. `scripts/town/plots.mjs`
- **1500-2026, Se Velha, joint of church and cloister; stair way beside it** (small): A sliver of orange roof sticks out at the joint, and stair treads show spikes where the ground crosses them. `lib/town/ways.ts`
- **1660-1873, Santa Cruz, front of the ranges** (small): A row of columns stands before the wall and bears nothing. `data/sites.json`
- **2026, Type check** (middling): Error TS2341 at lib/TownMap.ts(140,55): 'tiles' is private in WorldTiles. Not my file; it is being rewritten by another. `lib/TownMap.ts`

What it says of itself:

The draft holds together. All nine years can be drawn, every kind in monuments.json has a builder, and what stays from one year to the next stays in the same place and form. The worst faults now are in the ground, not the buildings.

BAKE THE LAND AGAIN FIRST. I changed 32 building boxes. The present land is still cut to the old ones, so Celas and S. Cristovao stand partly in the hill until then.

CHECKS
- sites.mjs --check: 72 places, 210 volumes, 0 amiss. places.html is rewritten.
- Tests, everything except land.test.ts, run after my last data change: 123 pass, 0 fail.
- Type check: one error, in a file I did not touch: lib/TownMap.ts(140,55), 'tiles' is private in WorldTiles.

WHAT I LOOKED AT
- Eleven sites through their years: forum, Santa Cruz, University, castle, Se Velha, Jesuits, medicine, general library, Santa Clara-a-Velha, bridges, town wall. The town wall only in four years (1000, 1660, 1777, 1934).
- Far bank and above for all nine years BEFORE my changes. After them I redrew the view from above only for 1500 and 1777, and the far bank only for 1500.
- Street views on real street lines (upper town, lower town, stair street) for all nine years, after most of the changes.
- My script check after the changes: 100, 1500, 1777 and 1873 on the final houses; 1000, 1185 and 1660 before the last door rule; 1934 and 2026 not run again.

WHAT I CHANGED, besides the findings below
- lib/town: new monuments/stairs.ts; small changes in modernParts.ts, medievalParts.ts, medievalChurches.ts, walls.ts, city.ts. A gate may now be arch 'open' (a gap) or leaves: false.
- scripts/town: plots.mjs, sites.mjs, trace/streets.mjs, trace/quarters.mjs.
- data: monuments, walls, streets, quarters, sites (new 'todo' lines on 14 places).
- Nothing is committed. Two others edited the same data files meanwhile; I merged onto their versions.

UNSURE
- Households in 1500: I thinned the town by the count of 1527, about 1330 households, which I know from memory only. None of our texts I searched gave the figure. Please have it checked; the source line of the two quarters says so.
- Floors of S. Cristovao (54), Pedreira, Terceiros and Estrela are judgement, not sources.
- The Roman way through the arch at Belcouce is made up, and marked so.

ASKS
- Ground (scripts/land.mjs): level the Largo da Portagem (1934, 2026); raise the low town by the station and behind the quays (2026); cover the brook from 1867; lower the ground under the University court.
- Streets: a new run of trace/streets.mjs would bring the Rua da Ilha back onto the corner of the Se Velha. I moved it only in streets.json.
- Whoever has TownMap.ts: the type error above.
