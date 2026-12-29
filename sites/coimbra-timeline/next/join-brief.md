# Joining step 5 (written 26.12 12:36 by the lead)

S = C:/Users/orean/AppData/Local/Temp/claude/s/661726666710/scratchpad. All builders and checkers of step 5 are through but build:houses (it still holds data/outlines.json.gz, scripts/town/plots.mjs, outlines.mjs, tests/wingHouses.test.ts: do not write there till its row "WHOLE" or "DONE" is in S/step5/houses/STATE.md, or the lead says so).
Already in (12:35, lead): aque ASK 2, 3, 4, 5, 8 (streets, story, garden wall with panes). Copies from before: S/step5/*.before-asks.json, S/step5/aque/botanicGarden.before.ts.
To do, in this order; keep S/step5/join/STATE.md, a line after each:
1. aque ASK 2: empty TOO_WIDE in tests/aqueduct.test.ts and run it. ASK 6, 10, 11 (evidence, one stem in crowns, eight trees moved off the wall).
2. aque ASK 1 and 7: the PIT under the arches and the humps in the Calcada Martim de Freitas, 1873, 1934, 2026 (scripts/land.mjs pressUnder of the garden, scripts/underDecks.mjs, streetLand.mjs). Find the cause first, by the numbers (ax.mjs), then a general mend. Aim: 84-87 m on x 370-430 north of the garden's wall, no terrace pierced by the land.
3. land ASK 5-10 and check-land ASK A-C; olivais ASK 1-3; ways ASK 1 (patch.py ONCE, look first whether it is in), 4, 5; alma ASK 2; check-alma ASK 1-3; check-* reports in the workflow's journal.
   Rows of streets.json that wing.mjs makes are mended in wing.mjs / wingOld.mjs (SKIP, BY_HAND), then wing.mjs is run; the first rows (Roman ones too, new since 11:57) stay byte for byte. NEVER run streets.mjs.
4. When the houses helper is through: its ASK.md; data-in/PENDING-OUTLINES.md points 1-7; wing.mjs once more.
5. Types and the whole test suite in three parts. Then say: ready for the nine-year build. The build itself is the lead's.
Rules: as in next/masonry-brief.md and next/step5-brief.md: nothing in C:/work/cityrider, nothing committed, nothing deleted that is not yours, public/ not written; heavy things through S/heavy.sh; never put back an old whole copy of streets.json, monuments.json, Town.ts, TownMap.ts, PlaceMap.ts, PlantField.ts, squares.ts. Atomic writes: read, change, see that the file is unchanged since, write.
