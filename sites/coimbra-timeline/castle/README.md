# The castle of Coimbra: notes for the 3D model

One account of the castle through the nine snapshots, made of the findings in this folder.

- `volumes.json` - the data: `site`, `monuments` (24), `walls` (29) in the form of `lib/town/city.ts`; one entry is one volume with its own years. `notes` is extra, by id: true outline (`ring`), levels over the sea, error, and how place, size, height and years are known.
- `draw.py` - draws `plan-<year>.png`, `castelo-coimbra-side.png`, `castelo-coimbra-ground.png` from `volumes.json`, `survey.json` and `context.json` (streets and neighbours copied from the app on 2026-12-25).
- `index.html` - the same for a Russian reader, with pictures, disagreements and sources.
- `survey.json` (Elsden's plan of 1772, 70 parts), `annals.json` (89 dated events), `after/ground.json` (old ground levels), `digs/`, `views/`, `kin/` - the evidence. In `annals.json` the entry of 1615 (the college on the governor's ground, the castle's southern half lost) is marked D; read it as R (Anjinho 2023). The records of 1622 (college 'outside the barbican') and 1836 (lower gate) are not in it.

Marks: **D** documented, **R** a scholar's opinion, **M** measured by us, **G** guess. Metres from the forum, x east, z south. Heights are over the castle's own old ground (104.2 m over the sea) unless said otherwise.

## Read first: the traps

1. **The ground.** The app's relief is the hill after it was cut down in the 1940s. For every year before 1943 raise it: +5.4 m at the keep, +6.7 at the five-sided tower, +5.2 at the crest [185,105], +3.4 under the arch (`after/ground.json`; error 0.5 m). `floor` in `volumes.json` counts on the raised ground: before it is raised the buildings would hang in the air, so drop `floor` until then. **The old road down the slope must go the other way, DOWN**: 2.1 m at [277,127], 2.6 at [285,140], 2.2 at [288,154]. Without that the drop of 8-10 m from the platform to the road, the castle's strongest side, is lost.
2. **The ground before 1772 is not known.** 104.2 m at the keep's foot is fair for 1773-1943 only. The dig of 2008 met the keep's courses, up to 1.5 m high, on rock right under today's paving, at about 98-99.5 m. So either the footing went 5-6 m deep, or the ground of about 1150 was lower and the keep looked up to 5 m taller. We keep 104.2 for 1000, 1185 and 1500 as a guess. The dig's report (Filipe, Teixeira 2013, https://www.academia.edu/16319172) should settle it.
3. **Places.** Use [221.3, 125.2] for the keep's middle and [259.0, 141.1] for the five-sided tower's, not [223,128] and [260,133]. The dig alone would put the keep at [219.3, 125.2] +-1.3, and `digs/castelo-coimbra-2008-trenches-keep-observatory-overlay.png` draws it there; the plans use the lie of the whole survey. All castle volumes share the survey's frame; move them together or not at all. Error 2 m on the ground, 0.3-0.5 m between parts. The survey is laid 2 per cent larger than its own bar, to fit today's church front (35.4 m; by the bar 34.7-34.9).
4. **`Wall.height` is the walk**, measured above the mean ground level on either side. Most crenellated walls add 1.55 m. The later inner court adds 2.07 m (1.44 m breast and 0.63 m merlons, walk 11.90 m, tops 13.97 m above the keep's foot). [Section VII and allowances](../review/fortifications-fixes.md) cover the lower parapet on the yard side and the separate profile of the keep.
5. **Sheet No. IX of 1772** (pointed window, round windows with crowns) is the observatory project, not the old keep.
6. **Overhanging crown, stone galleries, batter**: none. Only Hoefnagel draws a crown on the keep; the section of 1772 and Baldi 1669 have a plain block.
7. **Which tower is older is disputed (R).** The survey calls the keep Castelo Novo and Torre Nova. For the 12th century: ashlar and masons' marks like the Old Cathedral's (Correia, Nogueira Goncalves, Anjinho, Alarcao 2021, p. 163). For 1374: the stone "this new tower was begun", the name on the section, note VI of the Catalogo of 1877 (which tells of the stone's tower as the square one), Barata, and the authors of the 17th-18th centuries who call the square tower the newer. Against 1374: the estimate of 1573 names three separate towers. We draw the keep from 1150: a choice, not a proved date.
8. **The Arco do Castelo is not a castle gate.** It propped the church from 1667 (Anjinho; after 1755 by Vilas Boas). It does not belong in 1660. Its top is one straight slope, from about 15.4 m at the church to 12.8 at the far end of the pier: a level top gives the wrong outline.
9. **The lower gate stays after the castle.** An arch about 4 m thick over the road east of the great one was the city's gate, with a door, until autumn 1836. In 1777 the road must run under it, on the line of 1772 (`survey.json` no. 42); the app's line passes south of it.
10. **The second storey of the observatory was never built.** The app draws it too small now (38 x 20.5 m, 7 and 4 arches): make it 56 x 24 m, 13 and 5 arches.
11. **King Dinis's statue** stands about 6.5 m too far east in the app; base centre [215.6, 120.6].
12. The picture `alta/c1944-foot-of-the-castle-keep...` has the Colegio dos Militares behind it, not Sao Jeronimo. `coimbra/1873-1874-goullard-town-plan-upper-town-coimbra-46.png` is the plan of 1960.
13. The reconstructions by Madeira and by Anjinho and Vilas Boas need their authors' leave.
14. **Not read yet:** Isabel Anjinho's thesis of 2016 (https://www.rcaap.pt/v1/detail.jsp?id=oai:estudogeral.uc.pt:10316/31013), the main work on these walls. The site checks for a browser; a person can open it. Read it before this goes to the municipality.

## The parts

| Part | Size | Height | Years | Known |
|---|---|---|---|---|
| Keep | 16.2 x 16.2; plinth 17.0 x 17.0, 0.85 high | tops 21.65, walk 19.3, door sill 11.9 | c. 1150-1774 | place D; size and height M (0.2) on the drawings of 1772 (the published 16.19 and 21.65 come from the same drawings); age R, disputed |
| Five-sided tower | sides 15.7 (flat, to the yard), 11.2, 9.95, 9.9, 11.1; corners in `survey.json` no. 4 | 22.9 | 1198-1774 | place and shape D; year D (stone over the door); height M: Baldi 22.8 +-1.5 if both towers stood on one ground. The written 104 palms are the same, but their author "nearly always" exaggerates (Catalogo 1877, note IV) |
| Yard between them | about 22 x 15; S wall 1.7, cross wall 1.8-2.7, N wall 2.3-4.3 thick | S and cross wall: walk 11.9, tops 13.9; N wall walk about 5.5 over the yard, tops about 7.5 | ?-1773; drawn at full height from 1376 | plan D; 11.9 and 13.9 M; N wall G (31 drawn treads up to a door 5.5 m high); years G |
| First small yard | on the lines of 1772 | about 8 | 1150-1376 | all G: the keep may have stood free |
| Inner gate | passage 5 long, 2.0 wide, 1.45 at the jambs | 3.2 | as the yard | plan D, height G |
| Western court | walls 2.2-2.5; E wall 1.4; six splayed loopholes | walk 7, tops about 9 (7.5-10, by drawn treads) | c. 1300-1773, S wall to c. 1947 | plan D, height and age G |
| Porta do Castello | 2.3 clear; two solid square turrets 3.7 wide, 4.5 out, 4.0 apart | opening 3.8, turrets 11 (8-14) | c. 1300-1773 | plan D, rest G |
| Gatehouse block | about 13 x 13 with room, lane, stair, postern 1.25 | about 13.5 over the street | c. 1300-1773 | plan D, rest G |
| Town gate | 3.35 clear | arch 4.6, tops 9 (7-11) | 1120-1773 | plan of 1772 D; that it is the Porta do Sol rebuilt in 1112-28 R; height G |
| Lower arch | about 4 thick, over the town gate; passage 3.4 | drawn 8.5 | 1667-1773 over the gate, then the city's lower gate to autumn 1836 | place D (plan of 1772, our reading; Catalogo, note XIX); its door D (bolt of 24.5 kg, Catalogo no. 35); 1667 R; height and its southern pier after 1773 G |
| Chapel on that arch | small | - | c. 1700 - 14 April 1773 | D that it was, size G; in none of the nine years |
| Tower of the Women | unknown; drawn 7.0 x 5.4 | unknown; drawn 17 | standing in 1573; drawn 1376-1773 | existence in 1573 D; that it is the tower begun in 1374 and pulled down in 1773 R (Barroca); place and size G. The survey of 1772 shows no third tower, and Baldi, Costa, Leal and Botelho have only two |
| Governor's great house | unknown; drawn 9 x 6 | drawn 8.3 | mended in 1573; drawn 1376-1672 | existence D; place (old yard), size and years G |
| Outer wall | 66 long, 1.65 thick | walk 5, tops about 6.6 (4.5-8.5) | 1376-1773 | plan D, date R, height G. A ditch was ordered with it on 7 February 1376; no trace of one is known at the castle |
| Barbican on the south | unknown | drawn as the outer wall | named in 1622; drawn 1376-1697 | existence D; line, height and end G |
| Two thin walls south-west of the yard | 5.6 and 6 long, 0.7 thick | drawn 5 | by 1772 | plan D, rest G. Anjinho sees here an older wall-walk going south-west from the five-sided tower |
| Low terrace wall | 0.55 thick | about 2.2 | by 1772 | plan D, rest G |
| Southern court, two round towers | unknown | earlier model only | date uncertain | G, [comparison overlay](../../../sites/coimbra-timeline/review/fortifications.html) only. The slope below the loopholes is open in the current scene |
| Great arch | clear 10.0, 4 deep | springing 6.2, crown 10.2, top over it 14.6; the top slopes from 15.4 to 12.8 | 1667-1947 | plan D; heights M (0.7) from two photographs; drawings give less: Vilas Boas crown 7.8-8.4, top 13; Costa Simoes 8.8 and 12.3-13; year R |
| Garden wall of Sao Jeronimo | along the north of the road, 0.65 thick | drawn 2.5 | drawn 1565-1840 | on the plan of 1772 D, gone by the plan of about 1870-84; height and years G |
| Observatory | 56.1 x 23.9; arches 2.5 x 4.7, 4.05 apart | 6.4; from its roofing 9.0; chimney 17 | 1774-1944 | plan D, heights M; year of the roof G |
| Keep's stump inside | 16.2 x 16.2 | about 6 ("a third" in 1932 would be 7.2, but nothing shows over the 6.4 m walls) | 1774-1944, last 2.7 m to 1947 | D, height G |

## Masonry and colour

- **Keep**: squared pale limestone in level courses of 0.28-0.40 m, bare, sharp corners. Fresh stone about RGB 194,170,128, weathered greyer. Rubble core.
- **Five-sided tower**: smooth pale Anca ashlar at the foot (to about two lances, 5-6 m: G), coarser weathered stone above (Botelho 1733).
- **Walls**: rubble with full lime joints, large re-used Roman blocks low down; dressed quoins at gates.
- **Plaster**: only on houses and, by the estimate of 1573, on the Tower of the Women. White lime.
- **Observatory**: rusticated yellowish ashlar, plain cornice.
- No view gives colours; they come from the town's stone and black-and-white photographs.

## Openings and tops

- Keep: 10 merlons a side, 1.02 wide, 1.05 high, gaps 0.62-0.65. One door on the east side, opening 2.64 high, reached from the wall-walk; before that wall stood, by a wooden stair (R). No windows drawn.
- Five-sided tower: merlons whole in 1500 (G); in 1660 only three broken pieces (Baldi 1669, Leal 1723). Main door on the north, at the head of a dressed stone stair 1.98 wide and 5.5 high (D, Leal 1723); Anjinho puts it at the north-east end, the stone of 1198 over it (R). A second door where the wall-walk met the tower (R). Two narrow slits to the north.
- Wall between the towers: merlons 0.68 wide, gaps 0.55.
- Romanesque look for 1185: narrow tall merlons, plain slits, no cross-slits or balconies (Barroca).

## Inside

- **Keep**: solid foot around a vaulted cistern 5.0 wide and 8.0 high, floor 2.7 and crown 10.7 above the foot, with a hole about 1.1 wide in the crown. From the door an arched stair 1.35 wide goes down in the wall (its lowest arch at 7.9) to the cistern; another climbs to the merlons. Above the cistern, at 12.6, a room 5.8 wide open to the sky, with a gallery 1.35 wide and 5.8 high in the thickness of the wall. The roof steps down inwards.
- **Five-sided tower** (18th-century description): inside the north door a room with two north slits; the governor's larger, lighter room above; a small vaulted cell for the flag. The plan of 1772 draws no room.
- **Prison**: in the castle by 1324; the district prison added in 1535 (R); a jailer named in 1569; an escape in 1607, after which the king ordered the castle mended. Where in the castle is not said.
- **Roofs of 1573**: on the five-sided tower low tiles on a stone post 3.74 high, a wall 0.55 thick and 1.76 high, a slab walk 0.33 and stone spouts behind the merlons; the Tower of the Women had tiles inside its merlons too.
- **Observatory**: the stump fills the middle; rooms round it unfinished, open to the sky in 1777.

## Year by year

| Year | From outside | From inside |
|---|---|---|
| 100 | Bare rocky top, tracks, perhaps a water channel (G). No building found. | - |
| 1000 | Town wall with a gate (Porta do Sol by the usual opinion). No castle: none is shown here by any text or dig before the 12th century. The city's booklet (Coimbra Muralhada) holds it very probable that Sesnando built one here, Alarcao 2021 (p. 162) that he had one, here or by Belcouce; both mean 1064-91, after this snapshot. | Open ground behind the wall. |
| 1185 | Sharp square keep (R for the age) by the town wall, town gate. No five-sided tower, court, barbican, ditch. | Small yard (G) with one low house (G); a wooden stair to the keep's door (R). |
| 1500 | Two great towers, court with a turreted gate, outer wall; pale: Tower of the Women and southern barbican (G). Low tiled roof inside the five-sided tower's merlons (R). Neglected: unarmed in 1448. | Two yards, stairs to the walks, governor's house (place G) and prison. |
| 1660 | Same plan, broken merlons, no roofs on the towers; houses against the walls and by the gate (G for this year), no chapel; aqueduct and tank. The college of the Militares to the south. No arches. Tower of the Women: G, perhaps gone. | Gardens in the western court are drawn in 1772; for 1660 they are G. |
| 1777 | Roofless arcaded storey, no tower. Rubble heap, one old wall behind, the great arch, and the lower arch with its door over the road. | Stump of the keep in the middle, unfinished rooms. |
| 1873 | Same storey, drawn with a tiled roof (G); one arch; drying ground on the platform; retaining wall over the road. | Hospital laundry (G for this year; certain by the 1930s). |
| 1934 | Tiled laundry with a brick chimney, arch with a passage on top, ivied wall; south curtain with merlons laid bare in 1932. | Stump of the keep walled in. |
| today | Square, statue, stairs, Mathematics. Torn springing of the arch on Sao Jeronimo's corner. | Footings of the keep under the paving, to 1.5 m. |

## Kinds the app does not have yet

`castleKeepStump`, `castleRoof`, `castleTower`, `castleGatehouse`, `castleHouses`, `castleChapel`, `castleSouthBlock`, `castleTank`, `castleArchBlock`, `observatoryBegun`, `observatoryRoof`, `rubbleHeap`. Until they are drawn, plain boxes of the given size will do. `castleKeep` and `castleTowerFive` exist; their looks should be checked against the figures above.

## What the new entries replace

`castle`, `castle-keep`, `castle-five`, `observatory-begun`, `castle-wall-left`, `dom-dinis`; walls `wall-before-castle`, `porta-do-sol`, `porta-do-castelo`, `arco-do-castelo`, `castle-cerca`, `ladeira`, `ladeira-south`. The town's wall north and south of the castle (`wall-east`, `wall-south-east`, `wall-militares`) and the aqueduct stay. The ids `castle-keep`, `castle-five`, `observatory-begun` and `dom-dinis` are kept.

## Chosen though not settled

- The keep from 1150, against 1374 (trap 7).
- A small walled yard in 1185, drawn as a guess. Barroca's type is a keep free in its yard; Anjinho holds the wall between the towers to be later than both.
- The western court from about 1300; the museum's model has it by 1250.
- The five-sided tower in 1198 by its stone. Anjinho writes 1198 in her post III and the 13th or 14th century, without a reason, in a handout of 2023.
- The Tower of the Women as a third tower against the keep's south-west side until 1773. The other honest choice is to leave it out after 1573, or altogether if the stone of 1374 is the keep's.
- The two quadrangular turrets of the western gate now use rings 15 and 16 of `survey.json`. The two round towers and southern curtain inferred from Hoefnagel survive only in [the archive](../review/fortifications-before.json). See [evidence and close views](../review/fortifications-second.md). Older illustrations of the southern court record the earlier interpretation.
- Two arches, not three. Anjinho counts three props of 1667; the third is only two dotted lines on the plan of 1772, which we read as a street to be made. The Catalogo of 1877 knows two.
- Years that are only the middle of a gap: governor's house to 1672 (last named 1573, yard empty in 1772); southern barbican to 1697 (named 1622, not drawn in 1772).
- The observatory roofed by 1873.
- The arch by the photographs, not by the drawings.
- King Dinis's statue from 1950; the city's booklet says inaugurated in 1943, but its plaster was ready only at the end of 1945 (Rosmaninho).
