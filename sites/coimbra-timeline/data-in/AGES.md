# Ages and floors of today's houses

25.12.2026. `ages.py` gives each of the 8496 houses of `data/outlines.json.gz` a range of years, the proof of each end, one likeliest year, a grade and a number of floors. It writes `house-ages.json`, is the same in every run and takes 15 to 60 seconds. `ages.py --held` tests it on blocks it was not told of. `ages_report.py` draws the two maps and the table below.

## One entry

`[from, to, likeliest year, grade, "proof of from|proof of to", floors, where the floors come from, oldest plan or photo with a house on this ground, INE's epoch]`

- The likeliest year is that of the **walls**.
- **INE's epoch** (last) is filled for 1117 houses only. INE dates a house wholly made over by the year of the works. Where a plan of 1880, 1934, 1960 or 1978 has a house on the spot and INE gives a later epoch, both are kept: the likeliest year lies before the plan, the range reaches to INE's end. A few of these may be new houses on an old plot; we cannot tell which.
- Grades: A dated itself 158; B an end from a plan, a photo, a dated estate, a dated street or a bound 2991; C by the count of its census block 3623; D by its neighbours or the growth map 1546; E a guess by its looks 178.
- A `from` of -9999 (821 houses) means: no lower end is known, only "before 1919" or so. Show it as "до …", never as a year.
- `named` gives the source of each dated house, `proofs` spells out the codes, `floorsWithoutHeights` the floors got without the town's heights where they differ.

## How

1. **Known dates**, 184 houses: monuments.json 80, changes-2011-2026.json 54, dates-by-hand.json 32, OpenStreetMap 15, cards 2, tall.json 1. Where a card or list says "about", dates-by-hand.json gives a span. The single years of monuments.json are taken as they stand there: for the colleges the year of opening or of the great rebuilding, and a few (Santa Ana barracks 1906, the bishops' palace 1592) are "about" in its own source line.
2. **Plans**: old-plans.json (about 1880, 1934, 1960, 1978), a house there or empty ground.
3. **Air photos** of the DGT, 1995, 2004-06, 2007, 2018, 2021, 2023, 2025: `stands.py` compares each roof with the later photos (photo-stands.json). For 286 houses a reading by eye is written down (photos-by-eye.json), and that outweighs the program.
4. **Census blocks of INE 2011**: within a block the epochs are shared out so that the counts come right. Which house gets which epoch comes from plans, photos, floors, size, shape, kind, place and the blocks round about; the weights are learnt from the census itself. Rows of one shape go together where the counts let them.
5. **After 2011**: what is known, what the eye saw, then houses the photos show new in blocks where INE 2021 counts some.
6. Sheds and garages follow the house they lean on. Schools, halls and offices, which INE does not count, go by looks, plans and photos.
7. **Floors**: the map's are kept. The rest get numbers so that 1-2, 3-4 and 5+ of each block come right; the height of 2024 and the houses round about say which house is the tall one. Sheds and halls stay low. Last of all comes `floors-by-hand.json` (26.12.2026): 185 narrow buildings that stand alone and whose floors the map does not give have one storey.

## How well it agrees

| | old guess | now |
|---|---|---|
| INE 2011, ten epochs, counts by block, taking INE's epoch where it stands beside | 45 % | 96 % of the counted houses, 91 % with sheds and schools |
| the same by the likeliest year, **the year a filter would use** | 45 % | 82 % |
| counts by block when a third of the blocks is held back | 45 % | 57 % (thirds 58, 56, 59); in five epochs 66-68 % |
| INE 2021, five epochs (only its 2011-21 count was used) | 61 % | 88 % |
| the plan of 1934 has a house: ours stands by then | 74 % | 97 % |
| the plan of 1934 is empty: ours stands wrongly | 27 % | 7 % |
| floors 1-2 / 3-4 / 5+, INE 2011 | 75 % | 89 % (90 % without the heights) |
| floors 1-2 / 3+, INE 2021 (not used) | 79 % | 88 % (89 %) |

**What these numbers are not.** Every census line compares *counts*: how far the numbers per epoch in a block overlap. Two houses of one block with their epochs swapped cost nothing. So none of them says how many single houses are right; that was not measured, and for houses of grade C it must be lower than the held-back 57 %.

Most lines are not independent either. The counts of 2011, the floors of 2011 and the plans were put in, so they come out. INE 2021 counts largely the same buildings as INE 2011. Only the held-back line tests the way of reckoning, and even it a little kindly: it was run at least five times while the program was being changed (57 or 58 % each time).

The likeliest year reaches only 82 % because of the 1117 houses above: we follow the walls there, INE the works.

Blocks (first line): 306 of 339 agree to 90 % and more, 22 to 75-90 %, 9 to 50-75 %, 2 under 50 %. The two hold one or two buildings each.

By zone, all outlines, sheds too (so the floors look lower than INE's). "Now" takes INE's epoch where it stands beside; the picture house-ages.png shows the likeliest year and has more old houses:

| zone | buildings, INE | before 1946 / 1946-70 / 1971-90 / 1991-2011, % INE | old guess | now | floors 1-2 / 3-4 / 5+, % INE | before | now |
|---|---|---|---|---|---|---|---|
| baixa | 280 | 56/14/16/14 | 89/5/6/0 | 60/13/15/13 | 18/65/18 | 14/69/17 | 21/57/23 |
| erva | 62 | 26/21/39/15 | 89/5/6/0 | 30/20/37/13 | 77/21/2 | 39/56/5 | 67/29/5 |
| sofia | 13 | 69/31/0/0 | 98/2/0/0 | 69/31/0/0 | 62/38/0 | 4/87/9 | 37/55/9 |
| hill | 605 | 58/6/28/8 | 93/5/3/0 | 62/4/28/5 | 58/36/6 | 21/73/6 | 42/51/7 |
| montarroio | 57 | 49/47/4/0 | 67/15/15/2 | 47/49/4/0 | 16/63/21 | 43/44/12 | 36/46/17 |
| santaclara | 110 | 43/18/32/7 | 78/11/7/4 | 46/16/31/7 | 75/20/5 | 70/29/1 | 77/20/3 |
| riverside | 40 | 20/18/32/30 | 51/20/24/5 | 25/18/32/25 | 25/30/45 | 43/30/27 | 50/20/30 |
| estrela | 40 | 50/15/28/8 | 54/21/19/6 | 52/15/26/8 | 22/38/40 | 31/47/23 | 35/35/30 |
| orchard | 118 | 27/14/51/8 | 67/18/13/2 | 30/13/49/9 | 19/42/39 | 35/50/15 | 34/46/19 |
| alta | 2 | 100/0/0/0 | 0/50/50/0 | 0/50/50/0 | 100/0/0 | 50/0/50 | 0/0/100 |
| cumeada | 146 | 43/29/14/14 | 66/19/14/1 | 45/28/13/14 | 32/59/9 | 54/45/1 | 51/43/5 |
| north | 693 | 26/42/24/8 | 49/30/19/3 | 26/44/24/6 | 30/49/20 | 37/54/9 | 50/37/12 |
| outer | 3613 | 20/40/23/17 | 21/30/32/16 | 21/41/23/15 | 51/33/17 | 62/29/9 | 62/27/11 |
| all | 5779 | 28/33/24/14 | 40/25/24/11 | 29/34/24/12 | 46/37/16 | 51/40/9 | 55/33/11 |

## Checked by the maker

- Run twice: the same file, byte for byte.
- 19 dated cards the program had not been told of. First try: 5 of 19 had the true year in the range, and 14 had a likeliest year of 1971 or later, mostly because INE counts old houses by the year they were done up. That is why walls and INE's epoch are kept apart now. After that 13 of 19 had the true year in the range; the villas of 1908, 1913 and 1920 came within 11, 6 and 1 years. **The rule was made after seeing these cards, so 13 of 19 is not a clean test.** Ranges are often wide (the Chiado, 1909, was "in range" with 1100-1978 and a likeliest year of 1723). Seven of the cards then went in as dates or spans. Still wrong: casa-arte-nova-oliveira-matos (1914, we say 1981-90), fabrica-ideal, fabrica-miranda and ceramica-antiga (their places are only about right, the houses are altered). The card of the Quinta das Lágrimas points at a later wing.
- Dates against the photos, which caught mistakes of mine: the card of the Palacete Marta fell on the outline behind it, a building that went up between 2007 and 2018; the church of Lurdes had the year of its forerunner (1965 for 2003-11), the chapel of Esperança that of the hermitage pulled down (1510 for 1695-1702), Eça's house the year of his stay; houses 1905 and 2353 are listed as new in changes-2011-2026.json but are old houses made over. All corrected. Terraços do Rio: 18 of its 21 outlines were concrete frames by 2004-06, finished from 2020; the range is 1995-2025, the likeliest year 2022.
- Left as they are: some 27 houses, nearly all small, which the program reads as standing in 2004 while their range begins later. Not looked at one by one.
- Where the plans of 1960 and 1978 show empty ground (19 and 7 houses) ours stands wrongly in 53 and 86 %; few houses, not looked into.
- The estates Norton de Matos (1949), Celas, Cumeada and Fonte do Castanheiro and the Avenida Sá da Bandeira (1889) are right because they were put in. They are no test.
- The estate at [1250,-1070]: the photo of 2018 shows 13 houses as bare concrete, roofed in 2021. INE 2021 counts 3 and 5 new ones in blocks 606 and 610, exactly those we see; in block 611 it counts 7 and we see 5.
- Changes of 2011-2026 against a second source: Decathlon opened on 11.3.2020 (we had 2018-21; corrected). Critical Software: the L-shaped house is of 1932, only the block in its yard is new (we had 2026 for the whole; corrected). UC Biomed, Terraços do Rio, Edifício-Ponte, the health centre and the IPO building have a newspaper or town page in changes-2011-2026.json. Aldi, the school of Montes Claros and about ten smaller ones rest on the photos alone; no second source was found for Aldi, the others were not searched.
- The sports hall Mário Mexia is not missing from the outlines, as CHANGES.md says: it is there in two wings.

## What is weak

- 85 of the 138 buildings INE 2021 counts as built in 2011-21 are not placed. Most are in the old quarters, where the photos show the same roofs before and after: done up, most likely.
- The program reads the photo of 1995 poorly (it finds 8 in 100 of the houses that were missing) and the photo of 2018 wrongly for tall houses, which lean out of their outlines. A missing house counts there only when it was missing before as well.
- Large halls, factories and schools without a date (grade E) are the least sure, and they are easy to see.
- Before 1880 there is hardly any proof of the lower end: 1100, 1500, 1600 or 1700 there is the age of the quarter, marked `guess`.
- Epochs of single houses inside a mixed block are chances, not facts (grade C). A filter by age is right for a quarter as a whole, not for each house in it.

## Today's outlines

`outlines-changes.json`: 18 to take out, 15 to add, floors of 2 (204 and 250, seven floors), 4 that want a second outline or a look, 16 without a roof in 2025, 125 where the map's floors and the height of 2024 differ by three or more. Outlines "by eye" are good to about 2 m.

    python -I apply_outlines_changes.py ../../../data/outlines.json.gz NEW.json.gz NEW-ages.json --ages

It never writes over its input and refuses any other outlines. `--ages` puts the likeliest year in place of the old guess and sets the guessed floors. Tried on a copy: 8496 houses become 8493, `readOutlines` reads them, years and floors are in step. **Keep the old file as `data-in/outlines-base.json.gz`:** ages.py, tall.json, house-heights.json and the other lists go by the old numbers, and ages.py reads that file when it is there.

## What must change in the app

1. `scripts/town/outlines.mjs`: `builtIn` and the guess of floors are no longer needed for today's houses; the year comes from the list. When the outlines are made anew from the map, the houses must be matched by place, not by number. `readOutlines` should also hand on `from`, `to`, `since` (8th number) and `ine` (9th).
2. `scripts/town/plots.mjs`, lines 196-197: a house belongs in the picture of a year when `built <= year` **or** `since <= year`. Without `since`, 3 to 4 in 100 of the houses the plans show would be missing in 1873 and 1934.
3. The look of a front goes by `built` (the walls), not by `ine`.
4. The page needs, for each house of 2026, `[from, to, year, grade]` and `ine` where it is set. Filter by the likeliest year; in the card of a house say "1881-1934, by the plan of 1934; INE: made over 1981-90". Show grades C to E as "about".

## Terms

- OpenStreetMap contributors, ODbL. INE, census 2011 and 2021, CC BY 4.0. Air photos: Direção-Geral do Território, CC BY 4.0 (2018: open data without conditions). Plan of about 1880: Centro Português de Fotografia, CC BY-SA 4.0.
- **Heights of 2024 (Câmara Municipal de Coimbra) have no licence stated.** The floors marked `census+height` and `height` were made with them. Until the town agrees, take `floorsWithoutHeights`; apply_outlines_changes.py does so by itself. The list `look` in outlines-changes.json holds such heights: do not ship it.
- The growth map of the study of 2013 was used for reckoning only and is not to be shown.
