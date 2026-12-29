The changes for Rua Ferreira Borges, the low pavilions, the trees of today and the old fronts of 1660, each file of them as a patch (26.12.2026, 03:55).
Apply from the root of the project, without autocrlf, or git turns every line end:
git -c core.autocrlf=false apply --ignore-whitespace sites/coimbra-timeline/next/calcada-hooks/<file>.patch

ALREADY IN the project (their patches are gone from here): paving, ways, junctions, palette, paint: setts instead of asphalt on the main street, small stones in cobbles everywhere. Mended at 04:04: the dark net lies on the paving as drawn (tests/ways.test.ts), stones 0.7 and 0.9 m to a picture.

TO GO IN TOGETHER, before the full build:
- houses.ts + city.ts: pavilion.ts and fronts.ts laid over the look of a house; `old` = a house that keeps its old front.
- bake.mjs + plots.mjs: which houses are `old` in 1660 (a third of the undated ones in the quarters of 1500) and 1777 (one in twenty). Set before the room for the steps at a door is measured. The shares are a guess.
- land.mjs: the trees of today off the air photographs (lib/town/crowns.ts, data/crowns.json.gz). Needs a build of `today`.
- calcada.test.ts goes to tests/; it holds only after the build of today, 1777 and 1660.

Tried on a copy: 1777 and 1660 baked in that order, today built with --near. All tests pass there but `doors` (100, 1500, 1873, 1934), `settled` (1500) and `streetLand` (100-1934), which fail in the untouched project too: their towns in public/ are of an older build.
