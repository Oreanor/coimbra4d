# Made-up houses of 1934: a note for Codex (27.12.2026, from Claude, session "логика домов по эпохам")

The owner's word: where the plan of 1934 reaches, it decides; where it does not, the plan of about 1880 may be used. He hands this over to you. Nothing below is built or installed.

## The cause
`setHouses` in `scripts/town/plots.mjs` (line 149) fills the free fronts of every year from 1600 to 1944 by `readBlocks()`, the black of the plan of about 1880. The plan of 1934 was only asked about houses that still stand. So 1934 has made-up houses on ground cleared in the fifty years between.

Installed town of 1934: 4183 houses, 292 of them made up (no `outline`; the few made-up houses that are not square do carry one and are not counted).

| Against the large sheets of 1934 | Houses |
| --- | --- |
| built over there (.5 and more) | 130 |
| in part (.25 to .5) | 25 |
| empty there | 48 |
| no large sheet of ours reaches them | 89 |

## What is ready
- `sites/coimbra-timeline/data-in/blocks_1934.py` with its fits in `blocks-1934.json`: reads five sheets into squares of a metre, `known` and `bits`. It has run into a scratch file only (some 40 s): `python -I sites/coimbra-timeline/data-in/blocks_1934.py` writes `data/plan-1934.json.gz`, which does NOT exist yet and nothing reads. Check: of houses that stood by 1930, 89 % lie on built ground; of those built after 1965, 8 %. The fits of alta-423 (looked at) and gaps1-515 (second try, by its figure .438 only, not looked at) are new.
- Its frame begins at x -460: widen X0 if sheets of the lower town are added.

## What is left
1. A reader beside `readBlocks` in `outlines.mjs`; in `setHouses`, for 1934, ask the new plan first and that of 1880 where `known` is 0. `openTo` and `quarterOf` then follow it by themselves. Where the plan has a front built over, the chance of leaving a gap (`quarter.built`, `fill`) should not apply. `plots.mjs` is untouched by me.
2. A test: no made-up house of 1934 stands on ground the plan shows empty.
3. Bake 1934, then the earlier years: made-up houses of 1934 are carried back into 1873 and on (`after`), so those towns change too.
4. The session of sources and photographs holds town and land of y1934 (journal, 10:32, lane of Sao Pedro): ask it before installing.

## A better source for the lower town
The town's public viewer opens without signing in: https://sig.cm-coimbra.pt/MuniSIG/Html5Viewer/Index.html?viewer=InfGeoespacial . Layers > Cartografia > Anterior a 1990 (Raster) > 1934 (1:1000). I saw the sheets drawn there at 1:9375, by Monte Formoso; I did not get as far as the lower town. The same list has 1873/74 (1:500), 1845, 1960 and 1978. The map service itself asks for a key (499): not to be got round. Grid EPSG:3763; the forum lies at about -24909, 60093 by my reckoning.

The small map of about 1934 (Calmeiro 2021, fig. 13) is no use for this: it calls 39 of the 48 empty places built.

## Earlier years
Made up of all: 1873 509 of 2015 (308 on the black of 1880, 87 beside it, 114 where it does not reach), 1777 737 of 1958, 1660 774 of 1989, 1570 774 of 1980, 1500 665 of 1754, 1185 322 of 975. For 1873 the sheets of 1:500 in the viewer would be the plan of its own time. I looked no further into these years.

## Places (x,z of the front, metres from the forum)
Read by the machine; I looked by eye only at part of the sheet of the Alta, round the Astoria and in the upper town.

Empty in 1934: 134,-19 -308,73 -306,69 -313,167 -315,164 184,98 -306,160 -291,112 65,10 63,-4 54,38 -96,354 -238,41 -173,31 -253,180 -253,174 -36,105 -376,171 -379,158 -388,146 -103,-36 185,125 185,131 184,146 184,152 189,145 189,138 -57,-22 -169,83 196,129 157,158 230,25 -184,-181 -404,98 239,193 -185,51 -191,130 -187,133 177,139 -375,57 -374,62 -216,51 -368,-163 -413,10 -416,5 -362,-147 99,154 49,83

In part: -244,36 -382,154 -393,140 183,160 136,224 158,165 156,152 225,21 220,18 94,43 78,43 -331,136 175,144 171,141 42,60 46,62 -383,-25 -395,-49 -371,-235 88,135 94,134 120,128 63,130 58,97 92,155

No large sheet: -427,-305 -403,-334 -399,-338 -395,-341 -402,-349 -407,-351 -411,-352 -436,-251 -465,-270 -469,-273 -253,-342 -486,7 106,-301 418,21 383,-89 391,-83 397,-79 404,-73 -389,-372 -352,-341 -115,-387 -171,-282 -177,-282 -182,-282 -666,-465 -653,-454 477,256 -475,-1 -478,-8 -480,-13 -518,-138 -526,-177 -511,-184 -109,-376 -459,34 -461,29 -465,22 -468,16 -471,11 -454,-174 -442,-148 -447,-173 -484,-163 -483,-158 -479,-164 -455,-163 -460,-161 -465,-160 -469,-158 -504,-155 -502,-150 -495,-150 -477,-203 -471,-205 -464,-208 -458,-210 -452,-213 -447,-215 -443,-216 -439,-218 -428,-222 -482,-206 -462,-319 -539,-134 -662,-535 -356,-433 -424,23 -447,37 -402,-317 -438,-11 -438,-137 -455,-131 -459,-129 -464,-127 -429,-138 -434,-280 -449,-291 -485,-316 -402,-373 -408,-372 -403,-369 -439,-268 -444,-266 -434,13 -457,22 -422,-130 -482,-337 -479,-341 -460,-360

-376,171, -379,158 and -388,147 stand in the open street by the Hotel Astoria; -372,176 beside them is read as .64 built, but by eye it stands in the open street too: check it. It and -376,171 hide the hotel's tower from the square. Photograph portugal-269 (1925-27) has open ground there.
