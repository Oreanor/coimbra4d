# The houses of the wing to the east and south

26.12.2026. Rows 8491 to 13735 of `data/outlines.json.gz` are the 5245 buildings of OpenStreetMap between the round town (1700 m from the forum) and the limit of `lib/reach.ts`. Rows 13736 to 13876 are 141 pieces of them. The first 8491 rows are as they were.

## Order of the programs

1. `wing-fetch-osm.py`, `wing-fetch-ortos.py`: the map and the State's air photos, kept in `library/step5-osm-2026-12-26` and `library/step5-dgt-ortos`.
2. `wing-outlines.mjs` -> `wing-osm.json`: one entry for each building, put together over the edges of the map pieces, in a fixed order. `out` in `wing-dates.json` leaves out 21 that are gone or never were houses; a new house or the last of the list then fills the gap, so other numbers stay. `cut` parts one outline that is houses of two ages (Quinta da Boavista).
3. `wing_plan.py` -> `wing-plan.json` (plan of zones of the 1950s), `wing-plan34.py` -> `wing-plan34.json` (map of about 1934).
4. `wing-ages.py lists | plan | photos | stands | ages | floors <work folder>` -> `wing-ages.json`. It runs `photos.py`, `stands.py`, `ages.py` over the wider ground; the round town is only listened to.
5. `wing-checked.json`: 89 houses looked at again one by one after that, with the reason for each. They go over the rows of `wing-ages.json`; to mend a single house, write it there.
6. `wing-apply.mjs` writes `data/outlines.json.gz`. It can be run again.

**Do not run `scripts/town/outlines.mjs` over the file**: it now refuses without `--anew`.

## New fields of the file

- `parts` { number of a piece: number of its house }: a building tall in one place and low in another is cut by the map's own `building:part`. To count houses, leave the pieces out.
- `use` { number: hall | school | garages | church }: large buildings that are no dwellings. `plots.mjs` gives it on as `kind`; `lib/town/halls.ts` draws it.

## Years

The way is that of `AGES.md`. In each census block of INE 2011 the epochs are shared out so that the counts come right; plans, photos and looks say which house gets which. Grades: A dated itself, B a plan, photo or dated estate at one end, C by the count of its block, D by its neighbours, E a guess.

- INE 2011, ten epochs: 88 to 91 % of the counted houses agree (20 % with the old guess); 2021, five epochs: 90 %.
- Standing in 1777: 23; 1873: 76; 1934: 348; 1960: 1690. Built 1961-80: 1280, 1981-2000: 1476, 2001-11: 618, later: 181.
- **Checked a second time**: a house that only the map of 1934 shows, where the plan of the 1950s has nothing and the census leaves no house of that age, was a false reading (that map lies up to 10 m off in places) and has the epoch of the census. No garage is older than 1946. Eighteen houses that the census had put before 1995 were bare ground on the photo of 1995. Two houses bent round a neighbour (way/919001346, way/1110463838) had been taken for a part of it and are back; their year is a guess.
- **Open**: ruins still on the map stand as whole houses, since the file has no year of an end; canopies (`roof`) are drawn as garages.
- **1934**: the map of the town about 1934 (Calmeiro 2021, fig. 13; 4.6 m a pixel, to x 2240 and z 1150) was laid on our metres place by place by the old roads. A house with more than 0.55 of its ground on a drawn house stood, one under 0.2 did not. In the round town that is right for 62 of 100 houses of before 1930, and wrong for 11 to 18 of 100 later ones. South and east of it only the plan of the 1950s and the census speak.
- **1873 and before**: no plan shows single houses there. A share of the houses along the old roads of the villages is taken for older than 1881, smaller and lower ones first. This is a guess, as is the rule that a village house of three floors and more is younger than 1880, and a block of five and more younger than 1945.
- **Bairro Norton de Matos**: programme of 500 houses of 1944, streets named in 1955. What INE counts there into 1919-45 is dated 1945.
- **Solum** 1960s-70s, **Vale das Flores** from the 1980s, **Quinta da Portela** (2000 flats, project of 2005-07: GEG): the years follow from the census and the photos. For the first two no page with a date was kept.
- After 2011: some 200 readings by eye on the photos of 1995 to 2025, in `wing-dates.json`.

## Floors

The map tells 2189. The others are guesses and stand below zero. INE counts a building for each stair, the map draws one outline for a row of them: in blocks where the map tells every house, 334 m2 of ground stand for one building of five floors and more. Counted so, nearly all tall houses are told already, and of the untold 73 % have one or two floors, 25 % three or four, 2 % more.

Checked against the municipality's heights of 2024 (`library/cmc-coimbra3d-2024`, to x 1850 only; no licence, nothing of it is in the data):

| | houses | within one floor | mean error, floors |
|---|---|---|---|
| told by the map | 871 | 94 % | 0.45 |
| untold, all taken for two floors | 485 | 98 % | 0.59 |
| untold, as now | 485 | 87 % | 0.76 |
| all, before | 1356 | 96 % | 0.50 |
| all, now (with 46 pieces) | 1402 | 90 % | 0.64 |

So the guesses bring the shares of INE right, but for a single house they are worse than "two floors" (0.76 against 0.59). The pieces look wrong in that check (3.1 floors) because the municipality gives one height to a whole outline; the ones looked at on the photo of 2025 are right.

Sources: OpenStreetMap contributors, ODbL; INE, CC BY 4.0; Direção-Geral do Território, CC BY 4.0; the rest in `sources.md`.
