# Coimbra today: what changed from 2011 to 2026

Written 2026-12-25. Metres from the forum, x east, z south. The list for programs is `changes-2011-2026.json` (65 entries, each with its sources); the busway is in `metrobus-2026.json`; tall houses are in `tall.json`.

## In short
- The map under our outlines is fresh: it holds edits up to 20 December 2026. It is not complete: 85 % of the houses were last touched in 2022-2024, and two that are gone still stand in it.
- Of the 65 entries 17 are right in our data, 29 wrong, 19 missing.
- The four that change the look of the town most: the busway (missing), the river front without cars (wrong), the Via Central with its bridge house (wrong), Terraços do Rio (wrong).
- The two rounded blocks are Papillon Nature, finished by 2021, not 2000.
- 60 of our outlines belong to entries marked wrong. Nearly all of them are houses newer than 2011 that we date between 1849 and 2002.

## How fresh is the map
| What | Date | How known |
|---|---|---|
| Our tiles saved | 24.12.2026 | file dates |
| OpenFreeMap build served the next day | 20.12.2026, 08:00 | its own index; the saved tiles carry no date, so that ours are of this build is a conclusion |
| Newest edit of a building in our box | 20.12.2026 | OpenStreetMap API, 25.12.2026 |
| Buildings by year of last edit | 2012-19: 124; 2020: 256; 2021: 245; 2022: 3920; 2023: 4951; 2024: 2514; 2025: 964; 2026: 470 | the same, 13 444 buildings |
| Buildings with floors / with a year | 6441 / 19 | the same |

The municipality's 3D model (20.9.2024) covers all but 248 of our 8496 outlines. 128 of those 248 are over 60 m2: by eye mostly sheds and yards, and the new blocks at Almegue.

## The two rounded blocks
- Name: Papillon Nature. Addresses: Rua General Humberto Delgado 365 (west, our no. 204) and 347 (east, no. 250).
- Architect: Pedro Karst Guimarães & Associados. Builder: Pascoal & Pascoal. Project page: 2018-2021 (greenroofs.pt).
- Air photos: a pit in 2015, both blocks up in 2018, finished in 2021. Before that a white shed stood there; it was gone by 2012.
- Height from the lowest ground to the top: 27.0 m west, 32.7 m east (municipal model).
- Floors: 7 with the ground floor, counted on the owner's picture. No text with the number was found.

## Tall houses (`tall.json`)
- 148 houses of 8 floors and more, and 54 more that the map gives under 8 floors though their roof is about 26 m or more above the lowest ground.
- Floors come from the map where it has them; the height is a check.
- Years are spans, not found dates: 14 sure, 38 fairly, 96 rough. They rest on the air photos (1995 to 2021) and the census ages of the block. `year` is only the middle of the fullest age.
- Names, architects and dates of single towers were not looked up one by one.

## What to change in our data for today
1. **Busway.** 7.2 km of busway built within 1.85 km (two thirds of it two lanes wide), 30 platforms at 16 stops on the map; 0.4 km more in works. Flush red asphalt, low concrete platforms, no rails. Open: Portagem to Vale das Flores 29.8.2025, Coimbra-B and Praça da República 10.9.2026. From Praça da República up to the hospitals it is still in works.
2. **River front.** End `avenida-cidade-aeminium` as a car street in 2018. From 2022 it is a promenade, 1.3 km long with new river walls; the busway runs behind it.
3. **Via Central.** `avenida-dom-sesnando-davides` opened on 22.3.2025, not 2023, and takes no ordinary cars. At its end stands the Edifício-Ponte (no. 2524, which we date 1849): ground and 3 floors with the busway passing under it.
4. **Railway.** No trains since 12.1.2025, rails lifted. The station building and the platform roof still stand. We draw no rails there: right.
5. **New houses** to date after 2011: Terraços do Rio (21 outlines), seven blocks at Almegue, the health centre, Critical Software, the cancer hospital's new building, shops and single blocks. The numbers are in the list under `houses`; `span` gives the years between which the photos allow the building.
6. **Take out for today:** no. 812 and 2207, by the Santa Clara-a-Velha visitor centre, pulled down between 2018 and 2021.
7. **Add:** UC Biomed at [643, -1137], opened 24.11.2026; a house at [1285, -341]; the big shed of Choupalinho at [-456, 542]; the sports halls at [1538, 376] and [-905, 275].

## Not built by the end of 2026: do not draw as finished
| What | State | Source |
|---|---|---|
| Busway Praça da República to the hospitals | works, first quarter of 2027 | Campeão das Províncias, 25.7.2026 |
| New building of the cancer hospital | stands, opening end of April 2027 | Diário de Coimbra, 4.9.2026 |
| New maternity at the hospitals | not begun in May 2026 | Observador, 28.5.2026 |
| Square on the platforms of Coimbra-A | design | Diário de Coimbra, 19.5.2026 |
| New Palácio da Justiça | design, 330 days from July 2026 | Diário de Coimbra, 6.7.2026 |
| Praça João Paulo II | preliminary design | coimbra.pt, July 2026 |
| Terreiro da Erva, last part | works, due January 2027 | coimbra.pt, August 2026 |
| Portugal dos Pequenitos, south part | works, due 2027 | Diário de Coimbra, 5.6.2026 |
| Residence António José de Almeida | opening January or February 2027 | Diário de Coimbra, 1.12.2026 |
| Left bank, 26 ha | plan | council, 21.12.2026 |

## How the houses were found
Every outline over 60 m2 (5642 of them) was compared by program between the photos of 2010 and 2023, and again between 2023 and 2025. About 500 of the most changed roofs were looked at by eye. The rest were not. INE counts 143 buildings of 2011-2021 in our blocks; the list names far fewer. What the others are was not looked into. The blocks with the most are at [-421, -306] (7) and [1226, -1119] (7).

## Not found
- Name, architect and floors of the seven blocks at Almegue and of the long block at [1296, 3].
- The place of Residence Luís de Camões on our map (opened in December 2026).
- Width of the Via Central in a text; the day Casa Aninhas' rear was pulled down.
- Whether Hotel Bragança has opened. Its new roof is on by 2025.
- The house that fell in Rua da Fornalhinha on 6.12.2025.
- What state "2" in the municipal model means exactly (it looks like empty or decayed houses); "3" looks like "under works", "5" is ruin.

## Terms
- OpenStreetMap: ODbL, credit and share alike. `metrobus-2026.json` is made from it.
- Air photos: DGT, CC BY 4.0 for 1995, 2004-06, 2007, 2021, 2025; 2010, 2012 and 2015 unclear, only looked at (see STUDY.md).
- Municipal 3D model: no licence stated; ask before shipping anything made from it.
- News pages: read for facts only; copies in `library/today26-*`.
