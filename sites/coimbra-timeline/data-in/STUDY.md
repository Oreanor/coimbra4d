# What else tells the age of the houses

Written 2026-12-25. "The study" is the municipality's *Plano Diretor Municipal, 1ª revisão, Estudos de caracterização*, August 2013. Page numbers are the printed ones; the PDF page is the printed one plus 2. Numbers for use by a program are in `study.json`.

## In short
- No open source gives the year of every single house in Coimbra. 442 of our 8496 houses get a year or a span: 20 by themselves, 422 by the dated estate they stand in.
- 853 houses (some of them among those 442) get a lower bound from the map of the built-up area. Together 1200 houses (14 %) have a year or a bound.
- For the rest INE's census blocks stay the best source, and INE allows their use in a paid app.
- For houses after 1995 the State's open aerial photographs show in which years a house was missing and in which it stood.

## Terms
| What | Words of the holder | In a paid app |
|---|---|---|
| INE census blocks 2021 (BGRI) | "This content is licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0)", https://www.ine.pt/scripts/hvd/en/geo.html, read 2026-12-25 | yes, with credit |
| INE census blocks 2011 (BGRI) | "Acesso público sem restrições", "Licença de utilização - CC-BY-4.0", national catalogue SNIG, record e1c137d1-794b-486b-ae73-8d5714f76484 of 2024-07-01 (2021: dcd1f075-3202-42a8-9051-cfab33b2b836 of 2025-01-08) | yes, with credit |
| INE's points of single buildings (BGE) | "Acesso público limitado de acordo com o Artigo 13(1)(f) da Diretiva INSPIRE", SNIG, record ad14e031-a2c1-4673-a85b-3b57b0df3767 of 2026-06-17 | closed; not taken |
| DGT aerial photographs 1995, 2004-2006, 2007, 2021, 2025 | "Licença de utilização - CC-BY-4.0"; credit «Fonte: Direção-Geral do Território (DGT)», name the licence and say what was changed (SNIG, 2026-12-25) | yes, with credit |
| DGT 2018 | "acesso e uso sem condições" (SNIG, the WMS record) | yes |
| DGT OrtoSat 2023 (satellite) | "Fees: no conditions apply", "AccessConstraints: None" (the capabilities of the WMS ortosat2023, read 2026-12-26) | yes, with credit |
| DGT 2010, 2012, 2015 | 2010 and 2012 speak of fees and restrictions in their WMS; no record of terms found for 2015 | look only, until asked |
| OpenStreetMap | "as long as you credit OpenStreetMap and its contributors. If you alter or build upon our data, you may distribute the result only under the same license" (ODbL), https://www.openstreetmap.org/copyright | yes, with credit; a data file made from it stays ODbL |
| EUBUCCO v0.2 | ODbL 1.0 | as OpenStreetMap; not used |
| WSF Evolution (DLR) | "Attribution 4.0 International (CC BY 4.0)", https://geoservice.dlr.de/web/maps/eoc:wsfevolution | yes, with credit |
| Municipality's buildings of 2024 with heights | nothing stated, the copyright field is empty | ask first; now only for our checks |
| The study of 2013 | no licence stated in it | do not show its maps; numbers with credit |

## The built-up area in 1947, 1982, 1999 and 2011 (p. 104)
- It is a picture of 692 x 733 px, not vectors; one pixel is 39 m. Saved as `built-up.json`, 20 m cells, by `built_up.py`.
- Fit: by the drawn parish borders to INE's borders of 2011. 27 m rms, 99 % of 7680 border pixels within 60 m.
- 1947 comes from the military maps of that year (p. 101). The study does not name the source of the other three dates.
- Our houses: 7170 in the 1947 patch, 776 in that of 1982, 126 in 1999, 30 in 2011, 216 outside, 178 hidden under a border line (edge cells included).
- Against the census of 2011: in blocks lying in the 1982 patch none of 319 buildings is older than 1946. So the map is a sound LOWER bound there.
- It is no upper bound: in blocks of the 1947 patch only 35 % of 4643 buildings are older than 1946, for the patch is drawn whole, gardens included.
- 250 houses that we now date older than their bound are most likely dated wrong (`notBefore` in `house-years.json`); near the edges of a patch allow 40 m.

## Growth of the town (p. 103)
Presented by Santiago Faria. Fit 16 m rms by the parish border in the river; its scale is 0.6 % off its own bar. The lines are coarse.

| Age | Printed, ha | Measured, ha | Census blocks inside, not in an older ring: built before 1946 |
|---|---|---|---|
| Middle Ages | 26 | 25.4 | 65 % |
| 16th century | 44.5 | 43.7 | 41 % |
| 1873 (Goullard) | 120.7 | 121.5 | 35 % |
| 1940 (De Gröer) | 1106 | 1099 | 22 % |
| 1990 (municipal plan) | 3000 | 2616 | 13 % |

The area of 1990 does not agree with its own number; I did not find why. The town outside the medieval ring has mostly been rebuilt, so a ring does not date a house.

History, p. 101: 5,200 people in 1527, 10,000 in 1570; Rua da Sofia from 1537; railway 1864; growth beyond the old outline from 1880; +42.6 % people in the last decade of the 19th century. P. 102: between 1947 and 1982 the town grew south (Solum, Norton de Matos, Estrada da Beira), east (Tovim, Malheiros) and north (Celas).

## Buildings by epoch and by floors
- Whole municipality: 32,914 buildings in 1991, 35,807 in 2001, 40,638 in 2011 (p. 75). 93.7 % are only dwellings; 10,638 were built in the last 20 years (p. 73).
- The study prints the epochs as a chart only (p. 75). I read it off and compared it with INE's own counts of 2011: mean difference 1.2 points. São Bartolomeu (up to 16 points) and Ceira (11) do not agree; take INE's.

INE 2011, per cent of buildings:

| Parish | Buildings | before 1919 | 1919-45 | 1946-70 | 1971-90 | 1991-2011 |
|---|---|---|---|---|---|---|
| Almedina | 444 | 73.0 | 10.1 | 6.3 | 5.2 | 5.4 |
| São Bartolomeu | 299 | 19.1 | 41.8 | 12.7 | 14.7 | 11.7 |
| Santa Cruz | 1328 | 10.5 | 18.9 | 34.4 | 22.2 | 13.9 |
| Sé Nova | 1538 | 9.2 | 20.0 | 28.4 | 29.8 | 12.6 |
| Santo António dos Olivais | 6525 | 2.1 | 5.4 | 33.4 | 33.8 | 25.3 |
| Santa Clara | 1595 | 2.7 | 7.1 | 25.9 | 36.1 | 28.3 |
| Municipality | 40641 | 4.4 | 8.1 | 26.8 | 33.1 | 27.6 |

Floors in 2001 (p. 76):

| Parish | 1-2 | 3-4 | 5 and more |
|---|---|---|---|
| Almedina | 158 | 181 | 50 |
| São Bartolomeu | 138 | 148 | 19 |
| Santa Cruz | 804 | 517 | 103 |
| Sé Nova | 473 | 617 | 241 |
| Santo António dos Olivais | 3463 | 1494 | 762 |
| Santa Clara | 1407 | 665 | 160 |

Dwellings licensed 1994-2008 (p. 85): 17,263 in all, 6,801 in Olivais, 1,720 in Santa Clara, 400 in Santa Cruz, 332 in Sé Nova, 254 in Almedina, 23 in São Bartolomeu. So the old town hardly changed in number, Olivais a great deal.

## Heights of today's houses
- The municipality's open layer of 2024 has the height of every building, but its field for the date of building is empty for all 199,846. `house-heights.json` (by `heights.py`) holds the heights for 8174 of our 8496 houses; 322 have no match, and I did not look into why.
- Of the 4383 houses with guessed floors 4117 now have a height; 141 of them are of 5 floors or more by it.
- By the houses whose floors the map knows, the floor count from the height is exact for 50 % and within one for 89 %.
- The two rounded blocks: no. 204 is 27.0 m high, no. 250 is 32.7 m, about 8 and 9-10 floors by that rule. The rule does not know terraces, tall ground floors or plant on the roof: count the floors on a picture.
- They were built between 2015 and 2018: an open pit in DGT's photograph of 2015, both standing in 2018, the roof of 204 not finished. Strip of six years: `library/dgt-ortho-solum-pair/dgt-ortho-solum-pair.png`. I did not look for their name or architect.

## Years of single houses: what was tried
| Source | What it gives in Coimbra |
|---|---|
| OpenStreetMap `start_date` (2026-12-25) | 161 objects in the box, 20 dated buildings, 18 of them among our houses; two of those dates are most likely openings. Dated estates: Norton de Matos 1949 (98 houses), Celas 1947 (104), Fonte do Castanheiro 1948 (122), Cumeada 1951 (96), Misericórdia 2009 (2) |
| EUBUCCO v0.2 | file of the Centre region: 198 of 2,245,693 buildings have a year, all from OpenStreetMap |
| dados.gov.pt | tables by municipality or place only; nothing for single houses of Coimbra |
| Municipality's map services | the date field is empty; other folders ask for a sign-in and were left; the viewer with the old plans (sigweb.cm-coimbra.pt) did not answer |
| Wikidata | 38 items with a year within 2.4 km, monuments and institutions, no ordinary houses |
| WSF Evolution (Landsat, 30 m) | 624 houses later than 1985; weak, see below |
| Energy certificates (ADENE) | one web search found no open file with years |

Against the census blocks of 2011:

| Group in `house-years.json` | Houses in blocks | Block has a building of that epoch | Mean share of that epoch in the block |
|---|---|---|---|
| single | 14 | 9 | 24 % |
| estate | 422 | 404 (96 %) | 73 % |
| notBefore | 818 | 804 (98 %) | 94 % |
| satellite, "after 1980" | 622 | 568 (91 %) | 44 % (26 % over all blocks) |

Of the 420 houses in estates of 1947-1951 we date only 63 to 1946-1960 now.

## Best next steps
1. The municipality has scanned and laid on the map its plans of 1934, 1960 (1:1000, 83 sheets), 1978 (1:1000, 195 sheets) and 1993 (Manta, França, Gonçalves; `library/ibercarto-cmc`). Asked for and given, they would date nearly every house to 1934-60, 1960-78 or 1978-93.
2. DGT's photographs of 1995, 2004-2006, 2007, 2018, 2021 and 2025 do the same for the years after. `ortho.py` puts one place in any of these years side by side.

## Heritage (p. 105-109)
- The study prints NO list of names, only counts and maps.
- Table, p. 106: 28 national monuments, 24 of public interest, 2 of municipal interest, 54 in all, 4 being classified. The text of p. 105 says 28, 23, 2 and 6: the two pages disagree.
- About 350 unclassified buildings of worth; 146 archaeological sites, 32 % Roman, 16 % medieval (p. 105).
- The map's town inset is laid on ours by parish borders (13 m rms): 37 dots, of which 30 lie within 150 m of one of our named sites, 27 m off in the middle. They are in `study.json` without names: the nearest site is a hint, not a reading.
- P. 109 has the line of the walls and the UNESCO area with its buffer; looked at, not traced.

## Ground
- Heights 6 to 495 m (p. 15). By class (p. 18): 6-20 m 16.2 %, 20-50 16.2, 50-100 27.9, 100-150 17.0, 150-200 11.3, 200-300 9.2, 300-495 2.2.
- Slopes (p. 19): 0-2.5 % on 30.8 % of the land, 2.5-8 on 12.0, 8-16 on 16.1, 16-25 on 14.3, over 25 on 26.8.
- Streams (p. 21): basins of Coselhas 11.59 km², Calhabé 4.22, Vale das Flores 2.46.
- Rock (p. 22, University of Coimbra 2006), read at our places: the hill of the forum, castle, Sé Velha, Santa Cruz, Montarroio and Santa Clara-a-Nova on dolomite and limestone; Botanical Garden, Celas and Penedo da Saudade on red sandstone and conglomerate; Portagem, Rua da Sofia, Santa Clara-a-Velha and the stadium on young river and slope deposits.
- Floods (p. 26): 41.81 km² reached by the flood of a hundred years, 12.20 km² of high groundwater (under 6 hours or under 0.15 m). The Baixa west of Santa Cruz is high groundwater, not river flood.
- Landslides (p. 27): 60.3 % stable, 21.8 low, 12.5 moderate, 5.4 high.
- The study gives NO level of the Mondego in metres.
- Rock and flood are in `study.json` as 25 m cells; edges are good to about 25-40 m.
