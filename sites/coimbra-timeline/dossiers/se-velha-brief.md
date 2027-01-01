# Sé Velha: the modeller's brief

Written 25.12.2026 by brief-se-velha, after every size of `se-velha.md` was measured a second time. You can build from this page alone. The dossier holds the reasons and the addresses.

**Letters after a number.** K = known: measured on two sources that agree. L = likely: one good source, or two that differ by more than they should. G = guess: say so on the card. A number without a letter is K, give or take 0.15 m.

## 0. Frame, zero, sources

- **Origin** = middle of the west front, on the face of the porch, at the sill of the west door. **+x right** as you stand before the front = south. **+z out of the front** = west. So the nave runs to negative z and the north side is x < 0. All three in metres; "up" = y.
- **Zero of heights = sill of the west door = 64.2 over the sea** (corrected 31.12.2026 for ticket 480, K; it was 64.5). The app's floor for the church is 63.9, so **height in the app = 64.2 + up**. The single points of the 2024 survey: landing of the west steps 62.40-62.49 (1.75 under the zero), foot of the steps 61.1-61.3 (3.05 under it), landing of the Porta Especiosa 62.97-63.06 (1.25 under it), tips of the nave's merlons 82.16-82.28 (18.05 over it). The older 64.5 was read off the ground lines at five places on the slope. In code: `SE_SILL` in `seVelhaWalk.ts`.
- Into the app: `X = -132.9 - 0.9995 z - 0.0314 x`, `Z = 35.4 - 0.0314 z + 0.9995 x`. The church stays where it stands today (turn 271.8).
- The front is not quite even: north half and south half are mirrored, but the plinth of the south half stands 0.35 higher.

| Short name | What | May it be shown in the app |
|---|---|---|
| S62 | Drawings of the monuments service, 1962, SIPA DES.00042083-42101 (`images/gaps1/1962-se-velha-*`) | no: look only |
| Sar | Thesis of R. Sarmento, vector sheets | no: look only |
| LNEC | Survey of the north side, *Heritage* 2024, fig. 4 (`library/heritage-2024-se-velha-stones/se-velha-pedra-heritage-2024-fig-004.png`) | yes, CC BY 4.0, with the credit |
| Photographs of 2026 | Kent Wang, CC BY 4.0; Alexkom000, CC BY 4.0 (`library/commons-se-velha`) | yes, with the credit |
| Laurent 1869 | `images/makers/c1869-1892-laurent-se-velha-berlin-makers-230.jpg` | yes, public domain |
| Haupt 1886 | `images/books/c1886-1895-haupt-se-velha-north-door-books-30.jpg` | yes, public domain |

Sizes are facts and may be used from all of them. Do not trace the joints of S62 or Sar; the joints of the LNEC sheet may be followed.

## 1. What stands in which year

| Part | 1185 | 1500 | 1660 | 1777 | 1873 | 1934 | 2026 |
|---|---|---|---|---|---|---|---|
| Nave, transept, main and north apse, west porch | yes | yes | yes | yes | yes | yes | yes |
| Crossing tower with its windows (13th c., L) | **no**: low roof or stump, G | yes | yes | yes | yes, windows walled (G) | yes, windows walled (L) | yes, glazed |
| On the tower | nothing | spire, dark | spire, blue and white tiles | dome | dome | dome | dome |
| Garland of flames at the tower's foot, east side | no | yes | yes | yes | yes | no (off 1932) | no |
| Small bell arch on the tower's west edge | no | no | no | yes, G | yes, L | yes, L | yes |
| Porta Especiosa, Santa Clara door | plain round doors, G | plain, G | whole, white | whole | cracked, small pediment whole | pediment broken (1890) | as today |
| South apse | round, twin of the north one (L) | same | chapel of 1566 with stone lantern | same | same | same | same |
| Cloister | no | yes, with upper storey (G) | yes, with upper storey (L) | press above it | press above it, arcades part walled | open arcades, roof terrace not yet paved | yes, paved terrace |
| Bell tower | no (first told of in 1222) | yes | yes | lowest storey only | lowest storey only | same | same |
| Bell gable | no | no | no | no | no | **no** (1935) | yes |
| Sacristy across the east end | no | no | yes | yes | yes | south part only | south part only |
| Terrace before the front | small platform or steps, G | small platform, G | the great one, west stair | the great one, no west stair | the same | no | no |
| Steps of the west door | few, G | few, G | up from the terrace | same | seven, wide | fourteen, new | fourteen |
| Belfry on the porch | no | no | no | no | yes (1839-1933) | no | no |
| Great barred windows beside the door | slits, L | slits, L | slits, L | yes | yes | slits, new pale stone | slits |
| Lattice parapet at the great window | no | no | no | G: leave out | yes | no | no |
| Orders of the west door | whole, new | whole | whole | worn, L | **ruined: two of eight shafts left** | renewed 1898 | renewed |

100 and 1000: nothing of this building. The mosque of the app (850-1064) stays a guess.

## 2. Order of work: what shows most

**From the street**
1. West front: porch with door and window, turrets, blind arches (section 4).
2. Porta Especiosa (section 5).
3. The line of merlons against the sky, all round. Every merlon has a pointed cap (section 3).
4. The street foot: plinth moulding, black foot, steps, falling ground.
5. North windows, Santa Clara door, apses with their corbels (sections 6 and 7).

**From a flight**
1. Dome, blind lantern, obelisks and balls: the only strong colours (section 8).
2. Roofs behind the merlons, low and red (section 9).
3. East end: main apse, gallery of six arches, forward middle of the wall.
4. Cloister court and its terrace (section 10); bell gable.
5. For 1500 and 1660 the spire and the bell tower come before everything else.

Build in this order: walls and merlons, openings cut through, the west front, tower and dome, north door, apses, cloister; then what stood only for a time (belfry, terrace, spire, bell tower, sacristy, press).

## 3. Body

### Plan, going round (x, z), at plinth level

North half; the south half is the mirror unless told otherwise.

| Piece | Points or range |
|---|---|
| Porch | x -3.37 to 3.37, face z 0, cheeks back to z -2.4 |
| Bay beside the porch | wall at z -2.4, x -3.37 to -8.15 |
| Corner turret | x -8.15 to -10.7, z -1.7 to -4.25; one solid shaft of wall to the top |
| Nave wall | x -9.95, z -4.25 to -27.1 |
| Buttresses | 0.95 wide, 1.0 out (face x -10.95), full height; z middles -8.7, -13.85, -18.95, -23.95 (south side all four; on the north the two middle ones are hidden in the Porta Especiosa) |
| Stair turret, north side only | x -9.6 to -10.8, z -27.1 to -28.0, full height, own merlons |
| Transept, north end | wall x -12.55; z -28.0 to -37.4; flat corner piers 0.3 further out (x -12.85, L 0.2), z -27.9 to -29.8 and -35.5 to -37.4 |
| Transept, south end | wall x 12.75, piers to x 13.2, same z |
| East wall of the arms | z -37.4; at the north corner a pier 1.75 wide, 0.3 out |
| **Middle of the east wall** | stands forward to z **-38.3**, x -6.3 to 6.5; the three apses grow from it |
| Crossing, middle of the tower | x 0, z -32.6 |

Lengths to check: turret to turret 21.4; transept 26.1; porch face to the back of the main apse's eaves 45.4.

### Heights

| Line | Up |
|---|---|
| Top of the front: bays, porch and turrets all in one line, without merlons | 18.1 |
| Top of nave, transept and east wall | 17.15 |
| Middle piece over the gallery (8.4 wide, no merlons) | 17.7 |
| Plinth moulding, north side and north half of the front | 0 to 0.2 |
| Plinth moulding, south half of the front | 0.35 to 0.55 |
| Plinth of the east end | 1.0 to 1.45 |

### Merlons

- 0.46 wide, 0.45 thick, 0.6 high, on it a four-sided cap 0.3 high whose edge overhangs by 0.02. Gaps about 0.55. Straight on the plain wall: **no corbels, no string under them**.
- On a buttress the wall top narrows with two sloped shoulders (0.95 to 0.46 within 0.35) into its merlon.

Places (middle of each):
- Porch front x: -3.2, -2.1, -1.05, 0, 1.05, 2.1, 3.2; each cheek 3 (corner included).
- Bays, north: x -4.2, -5.2, -6.2, -7.3. Turret front: -8.4, -9.4, -10.4; its side z -2.0, -2.9, -3.8. South mirrored.
- Nave north, z: -4.8, -5.8, -6.9, -7.9, **-8.7**, -9.7, -10.7, -11.7, -12.6; then the Porta Especiosa; -21.2, -22.2, -23.2, **-24.0**, -24.9, -25.9, -26.9.
- Nave south, z: -4.9, -5.8, -6.8, -7.8, **-8.7**, -9.7, -10.7, -11.8, -12.9, **-13.9**, -15.0, -16.1, -17.2, -18.2, **-19.1**, -20.0, -21.0, -22.0, -22.9, **-24.0**, -24.9, -26.0, -27.2 (bold = on a buttress).
- Transept ends, 9 each: z -28.4 to -37.2, even steps of 1.1.
- East wall, x: -12.7, -11.6, -10.6, -9.5, -8.5, -7.5; forward piece -6.1, -5.0 and 5.4, 6.5; 7.7, 8.6, 9.7, 10.8, 11.9, 13.0.

### Mouldings as points (out from the wall, up)

- **Plinth**: (0, 0.20) (0.05, 0.18) (0.07, 0.12) (0.04, 0.08) (0.05, 0.05) (0.12, 0), then straight down 0.12 out to the street. Form K, depths L. The turrets of the front have a second set-off: 0.1 further out below -3.2.
- **Impost of the west door**: (0.03, 3.75) (0.05, 3.80) (0.12, 3.89) (0.19, 3.93) (0.20, 3.94) (0.20, 4.05) (0, 4.05).
- **Impost of the great window**: the same curve, 12.0 to 12.2 up, 0.18 out.
- **String on the bays**: (0, 8.85) (0.08, 8.95) (0.16, 9.02) (0.18, 9.03) (0.18, 9.10) (0, 9.12).
- **Attic base of a shaft** (radius, height over its plinth): (0.105, 0.20) (0.13, 0.19) (0.135, 0.17) (0.115, 0.14) (0.115, 0.11) (0.15, 0.08) (0.17, 0.05) (0.17, 0.02) (0.15, 0).

### Walls

Ashlar in level courses 0.28 to 0.40 high, blocks 0.4 to 1.0 long, joints thin and light. The courses run through from bay to bay. The surface is worn: edges round, some blocks pitted.

### Ground against the walls today (up; laser 2024, K)

| Place | Up |
|---|---|
| North-west corner of the turret | -3.75 |
| Front, x -6 | -3.5 |
| Foot of the west steps, x -2.35 / +2.35 | -3.2 / -2.7 |
| Front, x 4 / 8 / 10.8 | -2.2 / -1.2 / -0.75 |
| North side, z -8 / -13 | -3.2 / -2.7 |
| Porta Especiosa, west foot / east foot | -2.8 / -1.8 |
| North side, z -24 / -28 | -1.3 / -0.8 |
| Santa Clara door | -0.2 |
| North-east corner of the transept | 0.5 |
| Behind the main apse | 0.7 (a sunk garden) |
| Street 14 m before the front, x -10 / 0 / 10 | -5.0 / -3.8 / -2.7 |

Paving: small dark grey cobbles (black basalt and grey limestone mixed) with smooth stone strips for walking; along the north side a strip of flags 1.2 wide against the wall; brass-coloured posts 0.9 high, one every 1.5 m, along the kerb (2026 only). In 1934: beaten earth and rough cobbles, foot courses pale and freshly bared (L).

## 4. West front

### Door (x mirrored; one side given)

The orders step inwards. Everything below 4.05 is jamb, everything above is arch. **All arches are stilted**: from the impost they rise 0.35 straight and only then bend, so their centre is at **up 4.40**.

| Member, from outside in | Middle (x, z) | Size | Up |
|---|---|---|---|
| Carved pilaster: front face and reveal both carved | face x 2.39 to 2.67 at z 0; reveal x 2.39, z 0 to -0.63 | | 0.75-3.4 |
| Shaft 1 | 2.15, -0.77 | radius 0.105 | 0.75-3.4 |
| Shafts 2 and 3, a pair, one behind the other on one plinth | 1.87, -1.05 and 1.87, -1.34 | same | same |
| Shaft 4 | 1.49, -1.82 | same | same |
| Plain jamb with a thin bead on its edge | x 1.25, z -1.97 to -2.40 | | 0-3.75 |
| Leaf | z -2.4 to -2.65, clear half width 1.1 | | 0-5.5 |

- Walls behind the shafts step in square: (2.39, -0.63) (2.0, -0.63) (2.0, -0.95) (1.7, -0.95) (1.7, -1.6) (1.25, -1.9). A plain roll 0.05 thick stands in every angle between two shafts. Depths L.
- Socle of plain blocks 0 to 0.5; carved plinth and base 0.5 to 0.75; capitals 3.4 to 3.75; impost 3.75 to 4.05, breaking forward over every step and running on over the plain wall to the porch's corner and along the cheek to the bay wall.
- Clear opening 2.4 wide, crown 5.55 (L: sources 5.3 to 5.7).

**Arches**, as (radius from the centre at up 4.40, z):

| Order | Section |
|---|---|
| Vine band, flat, carved | (2.90, 0) (2.62, 0) |
| Fillet, hollow with **balls** | (2.62, -0.08) (2.56, -0.12); hollow to (2.47, -0.18); balls radius 0.045 at (2.47, -0.16) |
| Thick roll 1 | middle (2.37, -0.30), radius 0.115 |
| Hollow, thin roll, balls | thin roll (2.25, -0.58) radius 0.04; balls (2.12, -0.66) |
| Thick roll 2 | (2.05, -0.80), radius 0.09 |
| Balls; thick roll 3 | balls (1.92, -1.10); roll (1.82, -1.25), radius 0.09 |
| Balls; thick roll 4 | balls (1.52, -1.60); roll (1.44, -1.75), radius 0.08 |
| Thin rolls and fillets to the opening | (1.30, -2.0) (1.25, -2.05) (1.20, -2.35) |

About 25 balls on the outer half circle, 0.33 apart; the inner rows have the same distance. One block of the vine band near the crown is new and almost white; so are five or six stretches of thick roll 1.

**Carving, seen at two metres.** Relief 0.02 to 0.04 deep.

| | North jamb | South jamb |
|---|---|---|
| Plinths, outside in | overlapping scales; diamond points; plain (pair); round-headed flutes | broad basket weave; small arcade of columns; linked rings; square knots |
| Pilaster | about 8 rows of paired scrolls, leaf in each eye, border of zigzag lozenges | 4 repeats of scrolls and palmettes, border of small diamonds |
| Shaft 1 | broad zigzag bands with a ball in every angle | spiral bands with small leaves |
| Shafts 2, 3 | ringed medallions with a leaf, about 10; upright leaves with rings | two kinds of interlaced leaf |
| Shaft 4 | net of lozenges with rosettes of two kinds by turns | plain nested zigzags |
| Capitals, outside in | trellis of bands with a head at the corner; battered figure; two of deep leaves; two beasts with crossed necks | two lions and a bird; battered; two of knotted bands; two birds with knotted necks |

Shafts, bases and pilasters are of pale grey-yellow stone of 1898 with sharp edges; capitals and arches are old and rounded.

Leaf: two leaves, very dark brown (#3c3426), rows of iron studs 0.04, raised panels, a blind round arch in the head of each leaf; a wicket 1.75 wide and 2.6 high stands open into black by day.

### Cornice under the great window

- 7.9 to 9.15 up over the porch's whole width, 0.45 out. It is the string of the bays, stepping forward.
- **Ten round arches on eleven corbels**, one every 0.655. Corbels 7.9 to 8.4 up, 0.2 wide: a head or beast above, a leafy stem below. Arches: clear radius 0.21, crowns 8.65, a roll on the edge, vine scroll in the spandrels to 8.85. The wall under the arches is set back to the porch's face, so each is a small deep pocket.
- Slab as points (out, up): (0.28, 8.85) (0.30, 8.92) (0.38, 9.02) (0.45, 9.05) (0.45, 9.15) (0, 9.18). Black runs hang from its edge.

### Great window

- Glass 1.86 wide, 9.15 to 13.5 up, at z -1.6 (L). Today dark blue leaded glass with a great wheel of six petals. Before about 1900: plain small panes; in 1869 a round-headed frame above and boards below.
- Four plain round shafts a side, radius 0.095, each before a square post 0.1 wide: middles (2.40, -0.15) (2.08, -0.47) (1.70, -0.78) (1.33, -1.05). The window is **shallower than the door**: these depths come from two photographs of 2026 with worked-out cameras (0.15); the section in the thesis draws them half as deep again. Shafts 9.35 to 11.65 up, capitals with leaves and beasts to 12.0, impost to 12.2.
- Arches from a centre at **up 12.6**. Outer band of two broad flat rolls, radius 2.78 to 2.45 (crown 15.4, L 0.15); then rolls with balls in the hollows at radii 2.38, 2.05, 1.65, 1.28, z -0.15, -0.45, -0.75, -1.05; a plain ring 0.93 to 1.16 from z -1.1 to the glass. The outer band and roll are new, clean yellow. The three inner ones are eaten away: break their line.
- Above it 2.7 of bare wall.

### Bays (north given; mirror for south, where everything sits 0.1 to 0.2 further from the porch)

- Row on the string at 9.1: **blind arch, twin window, blind arch**. Shafts (radius 0.085) at x -8.05, -6.8, -4.73, -3.5 and one free between the twin lights at -5.8. Bases 9.15 to 9.4, capitals 11.2 to 11.6, impost to 11.78.
- Twin lights: x -6.42 to -5.9 and -5.65 to -5.15, sill 9.4, crowns 12.05; dark leaded glass in lozenges, 0.35 behind the wall.
- Blind arches: middles x -7.42 and -4.10, clear radius 0.42, crown 12.25, outer edge 12.5; back wall 0.3 in. The inner one is part swallowed by the porch.
- Below, middle x -5.8: slit 0.14 wide, 4.35 to 6.1 up, in a round-headed splay 0.65 wide, 4.1 to 6.55. Round it an uneven patch of pale new stone 3.0 wide, 2.6 to 7.3 up, whose edge follows the courses. From 1901; before 1684 a slit too (L).
- **1777 and 1873 instead**: a great barred window, round-headed, 2.6 wide and 2.7 to 7.5 up with its smooth white frame of 0.2; a cage of 6 upright and 18 level iron bars bellies 0.15 forward; small panes behind.

### Steps of 1934

Fourteen risers of 0.22, straight-sided, **4.7 wide from top to bottom** (x -2.35 to 2.35). Threshold at 0. Tops of the steps -0.22, -0.45, -0.67, -0.88, -1.10, -1.32, -1.55; landing at -1.75, z 2.35 to 3.65; then -1.95, -2.17, -2.38, -2.60, -2.83, -3.05. Treads 0.37; first riser at z 0.13, last at 5.87. The lowest die into the slope at the south. Blocks 0.5 to 2 long, chipped edges, open joints, grey-yellow; no rail. North flank open: the stepped ends are seen from the street.

### Porch in 1873: what is different

- **Belfry** on the porch: x -3.37 to 3.37, z 0 to -2.4, from 18.1 to 21.6 (L 0.4), merlons to 22.5, 7 on the front, 3 on a side. Two round-arched openings in front, 1.2 wide, 2.6 high, sill 18.7, with a thin smooth frame and small imposts; one in each cheek. A bell 0.7 across in each front one, wooden stocks. Rough small stone with much mortar, paler; ivy on the south corner.
- **Lattice parapet** on the cornice: 5.1 wide, 0.9 high, openwork of small quatrefoils set on the slant, white.
- **Door in ruin**: north jamb raw rubble from the socle to the capitals, two capitals hanging in the air; on the south two shafts left. Two large panelled wooden leaves with studs, crown under the arch.
- **Seven steps** of 0.16 on three sides, 9.5 wide at the bottom, 2.5 out, from 0 down to the terrace at -1.1. The outer three run back beside the porch to the wall of the bays (Elsden's plan).

## 5. Porta Especiosa (from 1535)

Remeasured 1 January 2027 for ticket 1090. Cameras of front-2026, oblique-2026 and door-2019 were found together from 48 points marked on two or three photographs, 108 sightings. The median miss is 2.9 pixels, nine in ten are under 7.1, the worst is 22 (the crown of the arch, whose edge is broken). By the calculation a point is good to 4 cm, the worst to 8. The scale and the height zero were taken from the laser scan. The older table read from the LNEC sheet (cornices at 7.0, 12.4, 17.6) is superseded, its figures differ by 0.1 to 0.3.

A fourth camera checks this: the archive slide of 1982-90 from the north-east and above (PT/CPF/NC/002/0040/000100, `digitarq-1225/cpf-nc-002-0040-000100`), found from 25 of those points. Its median miss is 7.7 pixels, about 7 cm: the slide is soft. It agrees with the general shape and gives the turrets, the top and the flank of the third storey, which the street views hide.

Its own frame: u along the wall, + to the **west** (z = u - 16.05); "out" = from the nave wall x -9.95. White Ançã limestone.

**Plan.** A flat middle and two flanks that slant back to the wall.

| Part | u | Out |
|---|---|---|
| Pedestals | 4.36 - 3.32 - 2.27 | 0.22 - 1.56 - 1.80 |
| Flank of the first storey, 1.68 long | 4.32 to 3.17 | 0.08 to 1.28 |
| Corner pilaster | 2.60 to 3.17 | 1.50 |
| Wall of the middle | to 2.60 | 1.33 |
| Jambs, from the corner to the leaf | 2.48, 2.22, 2.08, 1.90, 1.33, 1.27, 0.90 | 1.12, 1.08, 0.46, 0.20, 0.10, 0.04, -0.34 |
| Loggia, beam | 3.05 | 1.47 |
| Third storey, wall; aedicule | 2.93 | 1.20; 1.50 |

| Storey | Up |
|---|---|
| Pedestal: die, cap | -0.84 to 0; to 0.17 |
| Shelf of the flank niche; its floor, spring | 2.86 to 3.25; 3.25, 5.02 |
| Spring of the great arch, its crown outside | 3.27; 5.65 |
| Beam over the arch; frieze; first cornice | 5.68 to 6.02; to 6.5; to **7.10** |
| Loggia floor; balusters; rail | 7.66; 7.77 to 8.39; to 8.57 |
| Columns, capitals; beam; ceiling | 8.6 to 10.89; to 11.22; ceiling 11.95 |
| Frieze; second cornice | 11.62 to 12.03; to **12.48** |
| Ledge; floor of the third storey | 12.47 to 13.08; 13.2 |
| Side niches; upper niches, floor and spring | 13.18, 13.98; 15.60, 16.37 |
| Top cornice on 11 brackets | 17.04 to **17.62** |
| Stumps on top: two in front, u 2.91, out 1.34; two behind, u 2.82, out -0.28 | to 18.56 |

**First storey.**
- Great arch: outer radius 2.48 across and 2.38 up. From outside in: a moulded ring, the soffit with two rows of sunk squares (twelve columns a side, three to a stone, a flower in every other one, a great one at the crown), a plain ring, the wide ring of scrolls with children, a small ring of garlands.
- In the tympanum a round frame, see [especiosa-sculpture.md](especiosa-sculpture.md).
- **Door:** two dark leaves of five panels each (#3a3537), three flat and two cut to a ridge, with lines of nails. Not an opening.
- Jambs: a smooth column, a fluted pilaster, two niches over carved panels, a narrow carved post.
- Medallions with busts at u 2.1, 5.28 up, frame 0.84 across.
- Flanks: shell niche between two turned posts, sunk 0.13 behind them.
- The corner pilaster is smooth on the photographs; Haupt (1886) still draws its candelabrum panel. The model carries it until 1900.

**Steps.** Four inside the arch, tops -0.15, -0.40, -0.66, -0.91; landing -1.17, out to 2.9; then four long ones to out 4.37. They die into the street at the east. From 1934; before that five down to the level terrace (their heights are a guess).

**Loggia.** Three openings on two smooth columns, u 0.85, 0.26 thick at the foot and 0.22 at the neck, and two half columns at u 2.48; fluted pilasters outside. Capitals: four hollow sides to the slab, a roll under each corner, two rows of leaves. Square balusters, 4 + 4 + 4. Two slanting cheeks; a small door with a fanlight in the back wall, a ring 0.6 across on each side. On each flank a **small round tower** of two storeys on a balcony of its own.

| Turret, axis u 3.34, out 0.24 | Up | Radius |
|---|---|---|
| Rail of the balcony, on two corner posts, thin turned posts between them | 8.40 to 8.58 | |
| Blocks on the corner posts, a ball on the one by the loggia, a small roll beside each | to 8.92 | |
| Drum; its doorway, 0.2 wide; the round over it | 8.97 to 9.85; 8.97 to 9.42; 9.55 | 0.435 |
| Cornice | 9.89 to 10.04 | 0.53 |
| Upper drum, slits in pairs | to 10.66 | 0.30 |
| Its cornice; cap; lantern | 10.71 to 10.80; to 11.06; to 11.31 | 0.345; 0.30; 0.07 |

Over the second cornice, against the wall, a tall pedestal with a slender vase, u 3.24, 12.48 to 13.7 and to 14.6.

**Third storey.** Middle: an aedicule, niche spring 14.60, its pediment 15.94 to 16.38 with a sun in it: a head at 16.17, rays out to the edges. The pediment is whole on Biel's plate of about 1900 and still on the slide of 1982-90. On the photographs of 2019 and 2026 it is broken stone, the stumps up to 16.67 in the middle and on the left, 16.52 on the right. On each return five flutes near the church wall, the corner strip smooth, and the rest of a falling scroll on the ledge. Shell niches beside it between small piers, each with an entablature 14.43 to 14.72. Outside them a hollow carved half volute falling to a pedestal with an urn, u 2.97, 13.6 to 14.76.

**State.** 1660 and 1777: whole, white, edges sharp, four round turrets on top still capped (L: Haupt draws two on the street side). 1873: whole but grey; the two prophets in glazed wooden cases on brackets; oval windows beside it (below). 1934 and 1960: the pediment whole, the turrets as light as the rest (slide of 1982-90). 2026: lead on every cornice, the pediment broken, its stumps and the turrets dark, the open friezes worn to half their height.

**Oval windows**, 1873 only: lying ovals, moulded frame, middle 5.6 up, one each side at u -5.3 and 5.3 (L 0.4).

**Colours**, sRGB off front-2026: lower storey #e0d0ba, loggia #e4dfd9 to #eae1d3, third storey #d7ccbd, jambs #c8b195, arch #c8ac85, tympanum #e3c396, back of the loggia #baa891, pedestals #b8ab9a, turrets about 0.7 of the wall beside them (median #6b655a against #999087), steps #726c63.

**Guessed.** What the friezes showed: on the arch frieze and the loggia frieze only soft shapes are left, the scrolls, garlands, birds and shields follow those shapes but not stone by stone. The western flank above the niche is the eastern one mirrored. The caps of the four turrets on top before their loss. The year the pediment broke, between the slide and 2019: 1990 is taken. What stood on it after 1905: three plain blocks. Before that a ball on each corner.

**Left open.** The north wall of the church stands 0.47 m further south on the laser scan than in the model and is turned by about 1.4 degrees. Not touched here: it moves the whole nave.

![Photograph and model through the same four cameras, the last one the slide of 1982-90](sculpture-review/porta-especiosa-1090.webp)

Photograph, the model before ticket 1090, the model after:

![Before and after](sculpture-review/porta-especiosa-1090-before.webp)

## 6. The rest of the north side, and the south side

**Nave windows, both sides.** Middles z -6.1, -11.1, (-16.05 hidden on the north), -21.1, -26.0.
- Upper: light **0.45 wide, 10.1 to 12.0 up**, 0.35 behind the wall; each side a shaft of radius 0.09, 0.4 from the light's edge, foot 9.6, capital 11.25 to 11.6, heavy impost to 11.75 running on 0.35 each way; round arch over it, outer edge 12.35. Leaded lozenges.
- Lower, north side, in every bay but the middle: slit 0.2 wide, 4.5 to 6.2, in a round-headed splay 0.8 wide, 4.2 to 6.7. New pale stone of 1901. What lit this wall before is not known: leave it bare before 1901 except the ovals, and say so.
- Lower, south side: one such niche at z -6.0, 4.1 to 6.95 up; two slits in the turret at z -3.2, 3.1-4.1 and 5.7-6.9 up. The rest is behind the cloister.
- Stone spouts: small beasts 0.35 out, 16.0 up, at u -3.75 and 3.75 beside the Porta Especiosa, and at z -7.1.
- 1873: upper windows by the Porta Especiosa half walled up. 2026 only: dark red downpipes (#5a3a3e, 0.1) beside each buttress, a level pipe at 6.9 and 12.2 up either side of the Porta Especiosa.

**North end of the transept**, middle z -32.4 (all offsets from it).

| Part | Offsets, sizes | Up |
|---|---|---|
| Door frame | 3.1 wide | 0 to 4.6 |
| Opening | 1.35 wide; fluted pilaster and smooth Corinthian column each side; lintel on scrolled consoles | 0 to 2.95 |
| Its upper part | pairs of thin colonnettes; coffered arch with a grotesque head as keystone; busts in the corners; seated figure in a ring | 3.0 to 4.4 |
| On top | half-round shell with worn figures 1.3 wide; one beast at the west end | 4.75 to 5.6 |
| Two older **blind arches** | middles -2.15 and 2.15, **1.5 wide**, imposts 2.85-3.1, 0.3 deep, ring 0.45 | crowns 4.05 |
| String | | 4.65 to 4.85 |
| Blind arcade | five arches on six shafts at -2.7, -1.6, -0.55, 0.5, 1.6, 2.7; capitals with knots, leaves, birds | shafts 5.05-7.1; crowns 7.75, outer 8.15 |
| String | | 8.45 to 8.6 |
| Three slits | -2.1, 0, 2.1; 0.42 wide, round heads | 10.0 to 11.2 |
| Twin window under one arch | two lights 0.45 wide at -0.35 and 0.35, 12.6-14.0; shafts at -1.0 and 1.0; arch radius 1.15 | 11.9 to 15.1 |

Before the 1530s there were three round arches here; the middle one was the door (width G, at most 2.7). In 1660, 1777 and 1873 the twin window was a larger opening (1717-30; form not known, G).

**South end of the transept**, not the mirror of the north one: three slits 0.45 wide, 9.2 to 10.35 up, only **1.5 apart**, middle at z -32.75; over them a **lower** twin window: two lights 0.42 wide at -0.35 and 0.35, 12.2 to 13.4 up; shafts at -1.0 and 1.0, 11.8 to 13.0; impost 13.15; arch crown 14.4. Bare wall above.

## 7. East end

**Main apse.** Wall radius 4.15 round (x 0, z -40.45), straight to the wall at z -38.3. Eaves radius 4.85.
- Plinth 1.0 to 1.45, 0.25 out. Four half columns, 0.45 thick, standing out 0.25, at 26 degrees each side of the middle and where the curve ends; bases 1.4 to 1.9; leafy capitals under the eaves.
- Strings at 7.05 and 10.5 up, 0.12 high, 0.1 out; the upper one makes the imposts of the windows.
- Three windows in each of two rows, at 0 and 43 degrees each side. Upper: light 0.75 wide, 8.6 to 10.9, a shaft each side, arch with a row of small balls, hood to 11.4. Lower: blind, a slit in it, shafts 5.0 to 6.9, hood to 7.85.
- Corbels 12.65 to 13.15 up, 0.5 out, one every 0.55 (6 to 8 between two columns): hooked leaves, rolls, a few heads. Slab to 13.35. Tiles start there and rise straight to 15.3 at the wall. No ridge lines: the fan is laid round.

**North apse.** Wall radius 2.7 round (x -6.05, z -38.5), eaves radius 3.35, tile edge at 8.25 up (L 0.2), corbels 7.6 to 8.05, roof to 9.7 against the wall. Two half columns. String at 6.05. One window at the middle: slit 5.1 to 6.15 under a round arch with two shafts, 4.7 to 6.85. One more slit to the north, 5.1 to 5.95.

**South apse.** To 1566: twin of the north one (L). Since then: smooth round wall of radius about 3.7 round (6.15, -41.1) (z L 0.9), no columns; string 7.1; classic brackets 11.05 to 11.35; eaves 11.6; one splayed window 1.3 x 2.2, 7.3 to 9.5 up. On its roof a **stone lantern**: base radius 1.25, drum 1.9 across with six panes between pilasters, 12.1 to 14.4 up; ribbed dome cap to 15.25; little finial to 16.2.

**East wall.**
- **Gallery of six arches on seven small columns**, x -3.7 to 3.7, in the forward piece. Columns 0.16 thick, 1.22 apart, 15.35 to 16.3 up with bases and leafy capitals, slab 16.65, crowns 17.1. Open: behind it a passage 1.0 deep; a doorway in its back wall behind the **third arch from the north**.
- North arm: blind round arch, middle x -10.15, radius 1.2, springing 10.1, crown 11.3, 0.4 deep, running down behind the north apse; a slit in it 10.1 to 11.3. Another slit at x -7.75. Spout at x -10.2, 14.9 up.
- Garland (1500 to 1932): openwork of flames, 0.8 high, on the middle piece over the gallery (L: seen on the photograph of 1929; other sides G, leave them out).

**Against it today:** a garden below street level with laurels, iron railing 1.0 high on the kerb, running (-13, -37.7) (-9, -44) (-7.8, -47.5). At the south the remaining part of the sacristy: a white wall along x 5.2 from z -46 eastwards, its top climbing from 13.7 at z -46.9 to 16.2 at z -50.8 (L 0.5), two windows with fluted frames, the bishop's lion and 1593 on a tablet.

## 8. Crossing tower and what stands on it

**Tower** (from the 13th c.). Walls x -4.65 to 4.65, z -28.0 to -37.4. The two eastern corners stand forward as half octagons (stairs inside): string outline (-4.8, -37.5) (-4.2, -38.05) (-3.1, -38.05) (-2.5, -37.6), mirrored; walls 0.15 inside it.

| Line | Up |
|---|---|
| Foot moulding, 0.15 high | 18.0 |
| String at the windows' imposts, runs round the corner turrets | 20.5 |
| Cornice, white stone: (0, 22.95) (0.06, 23.0) (0.20, 23.10) (0.25, 23.13) (0.25, 23.28) | 23.15 to 23.3 |

- Each side: a pair of windows, middles 1.13 from the axis, light 0.97 wide, 18.4 to 21.3; shafts at 1.95 and at 0.2 each side of a square middle pier; arch in three rolls, outer edge 22.0, hood with small balls; over both a flat relieving arch, crown 22.85, springing at 2.45.
- One slit in each corner turret, 19.9 to 20.4 up. Gargoyles, 0.5 long, at the corners and in the middle of each side, just under the cornice.

**Dome** (from about 1711). Heights below are the first reading. The raw points of 2024 put the dome and the lantern 0.25 lower (50 points, spread 0.1): in the model all of it from the steps up is lowered by 0.25 (31.12.2026).
- Three round steps, radius 4.0, 3.75, 3.5, from 23.5 to 24.2.
- Profile (radius, up): (3.32, 24.2) (3.30, 24.9) (3.22, 25.6) (3.0, 26.15) (2.73, 26.7) (2.27, 27.2) (1.50, 27.7). L 0.2.
- Scale tiles with a point, 0.16 wide, rows 0.18 apart, about 26 rows. **Row about, white and dark blue.** Eight ribs of half-round tile, 0.14 wide, bright yellow-green; one rib in the middle of each side and one on each corner line.
- On the cornice: four corner pedestals 0.62 square to 25.15, at 4.22 from the axis both ways, with thin obelisks to 27.0 and a ball. Between them on each side two pedestals 0.6 square to 25.0, at 1.43, with balls of radius 0.23. Thin iron rail between, 0.9 high.

**Blind lantern**, white limestone.

| Up | Radius | What |
|---|---|---|
| 27.7-28.3 | 1.45 | ring; on it eight scrolls 0.6 high |
| 28.3-30.9 | 1.05 | drum, eight round-headed blind panels between pilasters |
| 30.9-31.9 | 1.05 to 1.25 | entablature, two mouldings, cornice |
| 31.9-33.2 | 1.02 | smooth cap, a little more than a half ball |
| 33.2-33.8 | 0.15 | neck and knob |
| 33.8-35.7 | | iron angel with a cross, a flat vane, almost black |

**Small bell arch** on the west cornice: two square pillars at x -0.6 and 0.6, 24.0 to 25.6, round arch to 26.3, scrolls, finial to 27.05, one bell. Date G (18th c.).

**Spire** (1500, 1660). Stands on the tower's cornice; no dome, obelisks or balls. **Height 44 (between 36 and 52), G**: from Baldi's view of 1669 only. Eight sides (G). Not one smooth cone: (radius, over the cornice) (4.0, 0) (3.6, 7) then a ledge and four corner pinnacles about 4 high; (2.9, 7.2) (1.8, 22) ledge; (1.6, 22.2) (0.8, 33) ledge; (0.7, 33.2) (0.1, 43.5); copper ball 0.6 and vane. Small windows in the lowest two storeys. 1500: dark, stone or old tile (G). 1660: blue and white tiles, row about (tiles K from the accounts of 1635 and 1643; pattern G).

**1185.** No tower. A low four-sided tiled roof over the crossing, eaves 17.7, tip about 20 (G).

## 9. Roofs

- Nave: one gable over all three aisles, foot 16.9 a metre behind the merlons, **ridge 18.4** (K, points of 2024; it was 18.8, L 0.5). From the street nothing of it is seen.
- Transept arms: no ridge of their own. The two slopes of the nave run on over them and fall to 16.4 at the ends (K: roof plan S62, DES.00042098, and the points of 2024; they were drawn hipped before). Round stair head at (-9.4, -28.9), radius 1.0, about 1.5 high.
- West porch, turrets and the strip behind the front: flat, stone slabs at 17.4, 0.7 under the top of the front (points of 2024); grey sheet metal in 2026.
- 2026: bright orange-red barrel tiles (#d58865, dark grooves #834826), a grey metal gutter strip 0.9 wide along the walls. 1934 and earlier: old brown-grey tiles with lichen; grass in 1873.

## 10. South: cloister, gable, bell tower, terrace, sacristy

**Cloister** (from 1218). Turned 6 degrees against the church. Floor of walks and court **3.1 up** (67.6). Court 21.7 square at the ground, middle near (30, -33) (L 0.5; keep the outline that is in the app: it is right).

| Up over its own floor | What |
|---|---|
| 0.45 | bench wall |
| 2.1; 2.35 | capitals of the small columns; slab |
| 3.2 | crowns of the two small round arches of a bay, 1.5 clear each |
| 4.0 | middle of the round opening, 1.2 across, each with other tracery |
| 5.2 | crown of the great pointed arch |
| 5.8; 6.1 | cornice on small plain corbels; row of stone balls |
| 6.7 | top of the plain parapet, black with lichen |

- **Five bays a side**, 4.65 each; walk 4.35 clear; cross ribs, crown 5.2.
- Middle support of a bay: two thin columns (0.18) one behind the other, one long double capital.
- Buttress to the court: 0.9 wide, 1.1 out to 3.0 up with a sloped cap; above it a flat strip 0.55 wide in the plane of the upper wall. That wall stands 0.8 before the small arches, so every bay is a deep pointed niche. Build this depth: it makes the picture.
- Tracery on the north side from the west: five small circles; three big petals; eight-lobed star; quatrefoil; three circles.
- Above the walks a flat paved terrace, 9.1 up over the church's zero (paved 1947-55; before that the bare vault backs with rough tile or earth, G).
- Lawn, stone path 1.2 round it, octagonal basin 3 across on one step with a short square post (2026). 1660: paved court, orange trees, grave slabs (L).
- 1500 and 1660: a second storey over the walks, about 3.5 high, tiled roof, small windows (its being there L, its form G). 1777 and 1873: the University's press in its place; the app has it.

**Bell gable** (from 1935, so only 2026). A flat wall 4.6 x 1.2, ends at about (6.3, -44.4) and (10.9, -44.9), foot at 14.0, shoulders 18.4, **ridge 20.3** (L 0.5: the sheet of 1962 gives 20.1, view 3 gives 20.4, view 2 more); stone slabs on the slopes, 0.15 over. Two arches 1.05 wide, 14.5 to 16.8, middles 0.95 each side; one 0.65 wide above, 17.4 to 19.2. A bronze bell in each. It stands on a rough stone stump with a flight of steps on its south and east. The openings look east and west.

**Bell tower** (1200-1775, stump since). Middle **(52.6, -14.2)**, 13.4 x 12.7, turned so that its blind side looks south-south-east (146 degrees from north) and its clock side north-north-west (326). The app has it 3 m off and turned 6 degrees too little. The storey left: top 25.8 up. Whole: eaves about 47 up (G, 4 either way), nine openings, three each to east, west and north; on the north a clock over the middle one and a small quarter bell above it. 1660: two thin pointed needles on top (G, Baldi 1669); a tiled roof is told only for about 1720.

**Terrace before the front.** Level -1.1.

| Years | Range | Edge |
|---|---|---|
| 1500 | small platform, G | steps |
| 1501-1590, no year of the app | to z 4.6 | openwork Gothic rail |
| 1660, 1777, 1873 | x -16.9 to 6.2, west wall at z **9.4 to 9.9**, along the north side back to z -21 | balusters of flat section joined by small arches, coping, pedestals, 1.1 high; a gargoyle at the north-west corner |

- **1660: the great stair** before the west wall, read off Elsden's plan of about 1773 in Vasconcelos (`library/owner-2026-12-25/vasconcelos-se-velha/`), give or take 0.3: **11 steps**, treads 0.33, 3.6 deep, slanting ends. Its middle is x 2.1, not the door's. Opening in the wall x -0.9 to 5.1; front of the top step x -0.3 to 4.7; the lowest starts at x -5.2 on the wall, front from x -2.3; its south end dies in the street. (Not to be mixed with the 14 before the door of 1934.)
- 1777 and 1873: **no stair and no gap on the west**. The south side is walled only from z 3.3 outwards (K, the same plan); from there to the church it is **open**, and the street slopes up to it, 0.4 to 1.2 lower.
- **Passage to the choir stair** behind it, along the church: x 9.6 to 14.9, z -5 back to the way up to the cloister; wall on the street with windows at z -6.9 and -10.6, a door with four steps at z -15.2 to -17.7. (The wall with one window seen on the view of 1870 is not its end but the room on the arch, below.)
- **Room on the arch**, "Caza da Cera" (corrected in ticket 1144): it stands over the Rua da Ilha, not beside it. Five corners, (9.9, -2) (11.8, 0.5) (14, -1.6) (14.9, -2.4) (14.9, -5), next to the house over the way. Elsden's plan of the Press ground marks the arch under it, 2.8 wide at the turret; the view of 1870 has the round arch, a white house seen through it (taken before for a round-topped house), one window over it and a roof climbing to the house. Crown about 3.8 over the sill, window 5.7 to 6.95, top 7.3 to 8 (L 0.5). There in 1772, begun in the early 18th century by common opinion, pulled down in 1896 (Loureiro, Toponímia I, 110-111). Dossier: [alta-years-1144](alta-years-1144/README.md#арка-у-собора).
- West wall at the corner 4.2 high (L 0.5), falling to nothing southwards. Rough plastered rubble, whitish, flaking.
- **Two fountains.** 1660 and 1777: Elsden's, a block standing 1.25 out of the wall, x -14.6 to -10.3, with a round niche 1.55 wide, middle -12.45; its height G. By 1870 the arch below, in the wall itself, middle about -12.6 by the photograph of 1890 (the earlier -14.5 would leave no room for the corner's pilaster); when it changed is not known: round arch 3.9 wide, 4.3 high outside, frame 0.4; in it a rusticated tablet with a pediment and two spouts, a small door at the right; two square panels of arms beside the arch, one on its crown; before it a basin 4 x 1.2 x 0.9 on one step.

**Sacristy** (1593). Across the whole east end, x -6.6 to 9.9 and further south, z -44 to -55.4: the app's block is right for 1660, 1777 and 1873 (heights G). For 1934 and 2026 keep its part south of x 5.2.

## 11. Colours

| Part | Middle | Dark | Light |
|---|---|---|---|
| Yellow dolostone, clean (instrument) | #c7b291 | #b29d7e | |
| Front, middle height | #c0ac96 | #76685a | #d7c4af |
| Front, upper third | #786d69 | #574f4e | #a3958b |
| Foot, under the plinth moulding | #6b5e4e | #3f3930 | #938370 |
| Patches of 1898-1934 | #cfc4b7 | #baafa1 | #dad0c5 |
| East end in sun | #e2c69e | #594c43 (runs) | #e8cfb0 |
| Porta Especiosa, first two storeys (see section 5) | #e3d2bc | #aea797 | #f4e4cd |
| Porta Especiosa, third storey | #c7bbaf | #948a80 | #e1d5c5 |
| Steps of 1934 | #8c837c | #656160 | |
| Dome tiles, by eye | white #dfe3dc | blue #2f3f6e | ribs #7f9f2a |
| Terrace over the cloister | #baab96 | #9d8971 | #d2c1b1 |

- The dark is not even: a black band 0.6 to 1.5 high at the foot, black runs under every cornice and spout, a grey upper third, clean yellow between.
- 1185: all one fresh warm yellow, #c7b291 to #d8c49c, no black. 1500: yellow-brown, first grey runs. 1660 and 1777: between. 1873: worst, blotched yellow, grey and black, white salts at the foot, grass on top. 1934: the same with pale new patches. 2026: cleaned, patches plain to see.

## 12. Four views to check against, and one for the north door

Cameras were worked out from 12 to 19 points of this brief found again in each picture. The points fall within 0.1 to 0.35 m of where they should, save the bell gable and the lantern of the south apse in view 2: they stand at its edge and miss by up to 1 m. Judge those two by view 3. Afterwards the brief's own lines were drawn over pictures 1, 2, 3 and 5; what missed the stone was corrected here. The places themselves are sure to about 1 m (view 1) and 3 m (the others). The straightened pictures have an upright picture plane, so the horizon is not in the middle: use a shifted view (`setViewOffset`), not a tilted camera. "Yaw" = turned to the right from looking straight in.

| | Picture, size | Camera (x, up, z) | In the app (X, height, Z) | Looks | Focal length, picture's middle (px) |
|---|---|---|---|---|---|
| 1 | `library/commons-se-velha/front-2026/front-2026-main-facade-of-se-velha-de-coimbra.jpg`, 3840 x 4511 | (0.1, -0.6, 15.0) | (-147.9, 63.9, 35.0) | yaw 0, level | 2837; 1920, 3762; heights drawn 2 % short |
| 2 | `.../east-end-2026/east-end-2026-exterior-apse-of-se-velha-de.jpg`, 3840 x 4800 | (-11.2, 6.4, -67.8) | (-64.8, 70.9, 26.3) | yaw 159.8, level | 4356; 1920, 3398; heights 2.7 % short |
| 3 | `.../from-south-above-2026/from-south-above-2026.jpg`, 3840 x 2560 | (48.2, 23.8, -18.1) | (-116.3, 88.3, 84.1) | yaw -87.5, down 6.6, roll 1.2 | 2700; 1920, 1280 |
| 4 | `images/makers/c1869-1892-laurent-se-velha-berlin-makers-230.jpg`, 7015 x 8364, for 1873 | (9.6, 6.2, 17.2) | (-150.4, 70.7, 44.5) | yaw -23.1, up 4.7, roll -0.9 | 6534; 3500, 4957 |
| 5 | `.../porta-especiosa-front-2026/porta-especiosa-front-2026.jpg`, 3840 x 5120 | (-33.9, 1.0, -16.4) | (-115.4, 65.5, 2.0) | yaw 90.8, level | 5271; 1920, 4253; heights 2 % short |

Pixels to hit (from the left, from the top):

1. Porch wall top, north and south corner (1248, 302) (2533, 302). Turret outer top corners (86, 638) (3731, 624). Impost at the porch corners (1254, 2890) (2540, 2890). Crown of the vine band (1897, 2286); of the window's outer arch (1897, 780). Foot of the leaf (1721, 3665) (2114, 3668).
2. North-east corner of the transept, wall top (3771, 1834). Ball of the north-east obelisk (2501, 614), of the south-east one (1445, 834). Cap of the blind lantern (2150, 328). Ridge of the bell gable (245, 1212). Crown of the blind arch (3347, 2690).
3. South-west turret, wall top (627, 1347). Transept, south end, wall top (2517, 1483) (3217, 1500). Vane (2650, 300). Obelisk (2970, 773). Bell gable ridge (3533, 1233). Twin window's arch (2870, 1717).
4. Porch's south edge at impost, cornice and window impost (3905, 6275) (3860, 4455) (3848, 3420). Tip of the corner merlon (3755, 95). North turret's outer top corner (647, 2531).
5. Top cornice ends (2697, 321) (1189, 324). Upper window lights beside it, sills (3018, 2279) (824, 2263) (that is 10.1 up). Foot of the leaf (2137, 4489) (1724, 4489).

View 3 was most likely taken from the platform on the stump of the bell tower, whose top is 25.8 up; if the model sits a little low in it, raise the camera to 27.4 before touching the model.

## 13. Say it on the card

- **Known** today: everything in sections 3 to 8 that is standing.
- **Likely**: the tower is of the 13th century, so the church of 1185 has none; the cloister's upper storey; how the two doors of the north side looked when new.
- **Guess**: the spire's height and steps; the bell tower above its lowest storey; what covered the crossing in 1185; how one reached the west door before 1500; what lit the lower north wall before 1901; the small bell arch's date.
- Not found, and worth asking for: a laser survey or the full-size sheets of 1962 (this brief had them at 750 pixels), and more of A. de Vasconcelos, *A Sé-Velha de Coimbra*, which the owner has on paper: seven plates came on 25.12.2026 (`library/owner-2026-12-25/vasconcelos-se-velha/`). They are for measuring; ask the owner before showing one in the app.

## Corrected by the photographs (check of 26.12.2026): these go before what is said above
- Open wicket of the west door 1.86 x 3.2 m, not 1.75 x 2.6. Great barred windows of 1777 and 1873: 2.2 m clear, the 2.6 m counts their white frame.
- Shafts of the nave windows 0.5 m from the middle of the light. Four merlons east of the Porta Especiosa, not three. Its round towers stand 0.2 m further in than 3.9.
- Main apse roof meets the wall 0.55 m higher. South side has no grey upper third: grey merlons only.
- The bell tower's `at` in the data is the middle of its FRONT; the 52.6, -14.2 of part 10 is the middle of the tower.

## See-through places at the west door · 30.12.2026, ticket 418

The lining of the walkway through the door ran out to the street line and stood in the open porch as thin one-sided sheets. It now begins behind the leaves (`lib/town/monuments/altaDoors.ts`). From a street away the arch springs wider than the jambs stand, so the ledge between the two is drawn (`seVelhaFront.ts`). No see-through places over 1 m² are left in 2026 (levels 0 and 1) or 1500 (level 0). The walkway itself is unchanged.

Second look, 31 December 2026: the cut for the walkway also went through the ends of the imposts and the foot of the arch, and white corners stood open beside them. The cut now keeps under the imposts before the leaves (`altaDoors.ts`, `sill`), so both mouldings are whole and their ends are closed from within. No see-through places in 2026 with the Porta Especiosa and the cloister beside it (level 1: 0.65 m² at the lantern).
## Ревью №1090, Porta Especiosa, Claude · ревьюер 3, 2027-01-01, правила v71 — принято

Портал сверен с четырьмя снимками раздела 5: три яруса, ниши, колонны, фронтон и медальоны на местах, пропорции совпадают. Тесты фигур 5 из 5. Все краски есть в палитре за 1570, 1777, 1960 и 2026 годы. Просветы показывает только отдельная сборка портала без собора. Вместе с собором у портала просветов нет.
