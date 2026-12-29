# Masonry of the town walls, with relief (written 26.12 11:26 by the lead)

The owner: "стиль и вид крепостных стен мы достаточно точно показываем? чтобы выпендриться и рельефу наложить, чтоб кладка видна была".

## What is wrong now (seen in the app, year 1185, S/shots/s4-walls.png)
Every wall and tower has the same great smooth blocks, about a metre high (lib/town/walls.ts STONE.face 'rough', foot 'foot'; src/world3d/landmarks/surface.ts ROUGH = the ashlar picture stretched to 7 m). Odd stones and quoins are pasted on flat. Joints are thin lines, no depth. Merlons are all alike.

## What is known
- images/gaps1/c1940-1980-palace-west-wall-by-gerais-gaps1-408.jpg: the palace's west wall laid bare: limestone blocks of unequal size in rough courses, edges worn round, deep open joints, larger stones below. MEASURE the courses against something of known size in the picture. It is the palace's wall, not proved to be the town's.
- images/gaps1/c1905-1960-torre-de-anto-the-tower-of-the-town-wall-turned-dwelling-gaps1-663.png and SIPA 2632 (library/sipa-coimbra/2632/text.txt): the Tower of Anto has regular courses of dressed stone ("aparelho isodomo"); the line of its old merlons can still be made out.
- images/makers/c1890-1920-almedina-arch-shops-makers-235.jpg; library/almedina-tower; library/almeida-2017-almedina: the gate of Almedina.
- dossiers/evidence.md, row of the town wall: its line and the named towers are known; small towers, height and merlons are a guess.
- library/anjinho-2008/text.txt from line 4960: what changed in walls and merlons in the 14th-15th centuries; line 5011: masonry like that of the Estrela.
- library/temudo-2013/text.txt; images/portugal/c1772-1800-profiles-couraca-de-lisboa-houses-portugal-142.jpg (survey: dressed stone, 6 to 9 m high).
- Still standing and to be LOOKED at in Street View (nothing copied): Couraca de Lisboa, tower there, Rua Fernandes Tomas, behind the Laboratorio Chimico, Arco de Almedina, Torre de Anto, the Barbacan arch.

## What is wanted
1. By the sources: which masonry where and when (courses, sizes of stones, joints, colour, quoins, foot), with a grade: known / restored / guess. A short table in dossiers/walls-masonry.md.
2. Masonry with real relief near by: unequal stones in courses, worn edges, joints with depth that light and shadow play on; fading into the present picture farther off without a jump; no shimmer. Cheap: per pixel in the shader or light geometry, by the graphics level. Different for rough wall, dressed tower, foot and quoins.
3. General rules only, no single stretch by hand. Same stone in every year for a wall that did not change.
4. Frames: at the middle level no more than 1 ms lost at 1600x900 looking at a wall that fills the picture (S/ride.mjs, gpu.sh); measure before and after.
5. The castle, the bridge towers, Santa Cruz's tower and the aqueduct may use it later; do not change their look now.
