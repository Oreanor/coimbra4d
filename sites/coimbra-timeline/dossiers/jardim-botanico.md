# Jardim Botânico da Universidade de Coimbra: dossier for the modeller

Label garden-seek, 25.12.2026, brought up to date the same day after two books were read whole (the catalogue of the 40 drawings, 2022; Henriques, 1876) and the survey of the town of 1873-74 was measured: chapter 14. Chapters 0-12 are evidence and a brief, chapter 13 is what was built. Frame: metres from the forum, x east, z **south**, heights over the sea; turn = degrees clockwise from north that a front looks to.

**known** = read off a measured drawing, LiDAR, a dated paper or a clear photograph. **likely** = one indirect witness. **guess** = ours.

## 0. The short of it

1. The garden is not one box with a gate on the south. It is a **slope cut into seven levels between 73 and 88 m**: a sunken square, a parterre on its north and south, a glasshouse terrace, a broad middle walk, three long terraces (C, B, A) and an upper walk behind the railings. **The main gate is on the east**, at (461.1, 345), and looks to the street (turn 78).
2. The square's beds have three ages: straight strips until 1891 (so 1873 has strips), concentric ring beds from 1891 (so 1934 has rings **without a fountain and without tall box**), rings with box hedges and a two-bowl fountain only since 1945-49 (so only 2026).
3. The glasshouse is white iron with colourless glass. From above the roof is neutral grey (about RGB 126,121,116 in 2018), never blue. We now have the architect's survey of 2011-16: section, front, plan. Use it before all else.
4. In 1777 there is **no** garden in the later sense: one levelled platform on castle rubble behind a new wall, some fifty kinds of plants heaped in one corner without beds (Brotero found it so still in 1791), and an old chapel of the monks used as a hothouse. No pool, stairs, portico, railing or gate.
5. The iron leaves of the great gate are of 1844 (the date is on them), not 1884 and not 1834. The stone gate stood by 1838.

## 1. The plans and how they lie on our frame

`sites/coimbra-timeline/fit/garden.py` holds all fits. `python -I garden.py` prints the errors, `python -I garden.py 1878 px py ...` turns a plan's pixels into metres, `--draw <folder>` redraws the plans north up (done: `dossiers/jardim-botanico/in-our-frame-*.jpg`, 5 px a metre, grid 20 m).

| Year | Plan (in `dossiers/jardim-botanico/`) | Good for | Mean error |
|---|---|---|---|
| 1772-73 | `jardim-botanico-drawing-01-1772-73-the-ground.jpg` | the ground before the garden; 1777 | 0.6 m |
| 1795 | `jardim-botanico-plan-1795-macomboa.jpg` (M. A. Macomboa) | the square with stairs, bastion, turret; the pig fair as no. 20 | 0.4 m |
| 1807 | `jardim-botanico-plan-1807-couto.jpg` (J. do Couto) | terraces as planned; sections | 0.5 m |
| 1876 | `jardim-botanico-plan-1876-henriques-estampa-2.jpg` (J. Henriques) | what grew where; terrace walls | 1.4 m |
| 1878 | `jardim-botanico-drawing-30-1878-plan.jpg` (J. de Almeida Soriano, 30 July 1878) | **the plan for 1873** | 1.5 m |
| 1909-32 | `drawing-34...`, `drawing-35...` (1:1000 and 1:500) | **the plan for 1934** | 1.7 m |
| 1873-74 | `library/owner-2026-12-25/goullart-1873/goullart-1873-mosaic.jpg` (F. and C. Goullart, the whole town, about 1 m a point) | **trees, beds, streets for 1873**; laid on the garden's own corners | 1-2 m |
| 2011-16 | `jardim-botanico-survey-2011-16-square.png` and four of the glasshouse | **the plan for 2026**; the glasshouse in every year from 1865 | 0.5 m |

The 2011-16 drawings are vector lines from pp. 100 and 112-113 of the dissertation of Milla O. Santos Martins (FAUP 2019, open access), drawn by the studio of João Mendes Ribeiro. Scale of the plan 1:800 by its own bar; our independent fit gives 53.3 px for the bar's 54. Heights of the ground everywhere: bare-ground LiDAR 0.5 m of the DGT (2024).

Never built, do not model: the design of 1731 (Sarmento/Oakley), the rich design of Vandelli, Dalla Bella and Elsden (refused 5 October 1773), the lecture house of c.1812 (`drawing-24`, 27 x 14.7 m), the rest of the central-axis scheme of 1814-22 (only its half-round recess exists), the seated figure on the gate of 1818, the avenue plan of 1927, the statue meant for the pool in 1945.

## 2. Measured sizes and levels

### 2.1 Levels (LiDAR 2024; metres over the sea)

| Part | Level | Where |
|---|---|---|
| Square (Quadrado Central) | 72.8-73.3 | inside corners NW (313.5,335), NE (390.5,315.7), SE (412.7,403.7), SW (335.6,423.1) |
| Foot of its west wall | 69.0-69.3 | the wood side; wall top 72.8, so about 3.7 m of wall |
| North parterre | 75.9-76.1 | between the square and the glasshouse terrace |
| South parterre | 75.9-76.0, above its half-round stair 78.3-78.9, west part 79.5 | |
| Glasshouse terrace | 78.2-78.6 | behind the house 80.1-80.4 |
| North grove | 84.2-85.0 | towards São Bento |
| Middle walk beside the square | 76.0-76.3 | 11-13 m broad, x about 400 to 414 at z 360 |
| Terrace C / B / A | 78.2-78.7 / 81.3-81.8 / 84.5-84.8 | north of the cross stairs |
| Upper walk, gate forecourt | 85.5 (z 280), 86.5 (z 350), 88.0 (z 440), 90.1 (z 560) | inside the railings |
| South part: walk, limes, medicinal school | 79.5-79.8, one level | x 391-446 at z 460 |
| South part: B, A, upper walk | 82.9, 86.0, 88.2 | x 449-461, 463-475, from 476.5 |

The levels written on the drawing of 1857 (0.00 square, 3.00, 5.10, about 7.60, 8.90, 11.00 north grove) agree with this within a few decimetres: **the ground has not moved since 1857**.

Section at z = 390, west to east: square 73, walk 76.1 (x 402-416), C (417-429.5), B (431.5-444), A (446-459), upper walk (from 460.7), railing at 469.5.

### 2.2 The middle walk, north to south

84.3 (z 268-272), 20 steps, 80.8 (z 280-288), 11 steps, 78.2 (z 296-300), 11 steps, **76.1 (z 308-405)**, 11 steps at (417,407), 78.2 rising to 80.7 at z 510, 16 steps, 84.2, 16 steps, 87.7, 13 steps, 90.3 at the south gate (456.8,575).

### 2.3 The square

| Thing | Size | Source |
|---|---|---|
| Inside | 79.3 x 90.8 m, axis turned 13.7 degrees | survey 2011-16 |
| Pool | centre (363,369.3), about 13.9 m over all, four large and four small lobes; low stone rim | survey; 60 palms in 1795 |
| N, S double stairs | 16 x 1.9 m, arms rising to a middle landing; corners N (343.8,327.7)-(359.8,325.7), S (365.1,413.2)-(381.3,411.2) | survey |
| E double stair | 12.9 x 2.3 m, 16 + 16 steps; (397.4,353.9)-(400.6,366.7) | survey, OSM |
| Portico of D. Maria I | on the walk above the E stair, (402.1,359.8), turn 256 | OSM, survey |
| Parapet niches (seat between two blocks with troughs) | four each side of each stair, every 7.5 m on N and S, 8.7 m on E | survey; photographs 1889, 1902, 1929 |

Middles of the niches: N (318.9,333.4) (326.2,331.6) (333.4,329.8) (340.8,328.0) (362.9,322.4) (369.6,320.8) (377.0,318.9) (384.5,317.0); E (392.4,321.9) (394.5,330.3) (396.6,339.0) (398.7,347.5) (404.6,371.7) (406.7,380.1) (408.8,388.6) (410.9,397.2); S (340.9,421.7) (348.2,419.9) (355.5,418.0) (362.9,416.2) (384.2,410.8) (391.6,408.9) (398.7,407.1) (406.4,405.1).

**Portico**, measured on the photograph of 1877 (camera fitted, error up to 6 px, sizes +/- 0.2 m): 4.0-4.3 m broad, arch 1.7-1.8 m clear and 2.7 m high, cornice at 3.7 m, top of the curved gable 5.2 m above the walk. Round opening in the gable, two urns with agaves, pairs of square columns front and back, the house deep enough for two columns side by side. On the photographs of 2019 the cornice comes out at about 4.0 m; built so.

**North and south stairs:** no pairs of columns but one square post each side with a scroll at its foot and a broad bowl on top, iron leaves between (`library/commons-jardim/north-stair-posts`, `south-stair-posts`). **West:** a wall 2.7 m over the square with an arched gate, round opening and scrolled gable; on the photograph of 1869 its urn ends at 82.1 m, the gable begins at 77.0. **North-west corner:** a niche under a gable with a round opening, 1869, about 1880 and 2019 alike.

### 2.4 The great glasshouse (survey of 2011-16; heights from the paved terrace, 78.3)

Own frame: origin (346.2, 304.7), **turn 166.4**, x to the right.

| Thing | Size |
|---|---|
| Length over all | 71.6 m: two wings of 27 m and a middle of 17.6 m |
| Bays | wings 15 each at 1.80 m; middle 9 at 1.79 m; door in the 5th |
| Depth over the stone | 10.3 m; between the glass walls 9.0 m |
| Four stone piers of the middle | 0.6 x 0.45 m, middles at x = +/- 8.4, front and back |
| Stone foot | 0.78 m |
| Wings: eaves / foot of lantern / its eaves / its ridge | 3.8 / 6.7 / 7.5 / 8.4 m |
| Middle: eaves / foot of lantern / its eaves / its ridge | 8.6 / 11.0 / 11.95 / 12.7 m |
| Piers: lower cornice / top cornice / top of urn | 4.4-4.9 / 9.0 / 10.3 m |
| Lanterns | 1.83 m broad, eaves 2.0; the middle one 9.2 m long |
| Hips | outer ends of the wings run back 3.6 m; the middle roof is hipped at both ends |
| Roof slope | wings about 38 degrees, middle 33.5 |
| Small urns on the wings' outer corners | top at 5.6 m |

The front, bottom up. *Wing bay:* stone foot, glass in four lights, from 2.9 to 3.8 m a band of interlaced pointed arches, eaves. *Middle bay:* a panel with a lozenge at the foot, the same pointed band, lattice 3.8-4.6 m, plain glass to 6.7 m, a round fan with two rings 6.7-7.6 m, a band of lattice with a four-leaf 7.65-8.5 m, eaves. Lantern sides: one panel a bay, 1.1 x 0.8 m, with an oval in a lozenge. The dividing walls between wings and middle are plastered stone to the wings' eaves, with a round-arched stone doorway and iron tracery above (`jardim-botanico-glasshouse-inside-1932.jpg`). The ridge stands in the middle between the two glass walls.

Today's extra door porch, the back stairs, the square tank to the west (298-308, 304-316), the two small round-roofed glass boxes behind and the low wooden building along the north-west wall are of 2013-16.

### 2.5 Main gate and railings

| Thing | Size | Source |
|---|---|---|
| Gate opening | 3.48 m clear (OSM 3.5) | `drawing-21`, OSM |
| Iron leaves / band with the name / crest | to 4.6 m / 1.15 m high / 2.1 m high, top about 8.0 m | photograph 1899, scaled by the opening |
| Stone wings | pedestal 1.25 m, pairs of Doric columns 3.8 m set on the slant, entablature 1.0 m, broken scrolled pediment to 7.9 m, block to 9 m, obelisk with ball to about 11.3 m | photograph 1899; design of 1818 gives 10.9 m |
| Forecourt | z 336-357, x 437-456, level 86.4-86.8 | plan 1878, LiDAR |
| Bay of the street railing | 3.93 m; pier 0.64 m broad with 11 grooves, 2.70 m above a foot wall of 0.98 m, block 0.32 m, finial 0.68 m: about 4.7 m | `drawing-19`, scale of 20 palms |
| Bars | 14-16 a bay, spear points; a band of small ornaments at mid-height and at the foot | photographs 1899, 1902 |
| Run of the railing | (446.2,277.1)-(460.5,342.4), gate, (461.9,348.8)-(506.2,568.7): 66.9 m about 17 bays, 224.5 m about 57 bays | OSM |

`drawing-19` is one of several designs, and the catalogue (p. 32) warns that none is exactly what stands. Its bay of 3.93 m fits both runs of the railing in whole bays, so the bay is likely right; pillar and foot wall are likely, not known. As built, **all** finials are bell-shaped urns with an egg or pine cone; the drawing shows two kinds.

## 3. What stood in each year

### 1660 and before (known from the map of 1772-73 and the papers)

No garden. The close of the Benedictines (college begun 1568-76) on the north and west, vines of the barefoot Carmelites (Marianos, college 1606) on the south, olive groves of João dos Santos and of Santa Ana on the east. An **old chapel** (of St John the Baptist, or of one José Batista: see below): cross-shaped, about 9 x 7 m, centre (410,349.4), in a walled yard (398.8,339.6) (437.1,330.8) (440.9,359.2) (405.2,367.4). House of two rooms by the threshing floor, about 22 x 6.5 m: (378.6,291.2) (395.8,277.5) (399.9,282.1) (383,296.2). Spring (375.7,324.5). Rock ledges along z 320-335 (x 312-390) and (357,405)-(379,423)-(386,441.5). Olives on the south-west slope (x 293-375, z 395-500). Water enters at (437.7,353.4). The aqueduct (1570s) passes on the north. In the wood the monks' **cool house** of the 17th century over a spring, later their oratory: today's chapel of São Bento.

**The chapel's name is disputed.** The catalogue of 2022 prints the legend N6 as "capela que foi de Joze Batista oje estufa"; at high zoom we read "de S. João Batista". Call it "the old chapel" on screen. That it was a chapel and served as the hothouse is certain either way. When the chapel was built is not known; showing it in 1660 is a guess (likely), in 1500 and before nothing should stand.

### 1777

Taken over on 16 January 1774, filled with rubble of the castle and the Jesuits' college. **Known:** the levelled platform, the new west wall (312.5,333)-(330.6,408.8)-(347.8,479.8), the monks' new lane along its outer side (306.5,334.4)-(313.8,366.3)-(309.4,371.5)-(283,370), boundary east (434.6,281.9)-(440.9,359.2)-(456.9,419). The plants had come by sea in November 1774. The chapel stands in its yard, "today hothouse" on the drawing; the hothouse account of 1776 (82$265) fits that. **No beds.** J. F. de Castilho in the Jornal de Coimbra, quoted by Henriques (p. 15, note): when Brotero came, in 1791, the garden was only begun, badly walled, without ornament, beds or any order, with some fifty kinds of plants crowded into one corner of a small, almost wholly untilled place. What was so in 1791 was not better in 1777. **Guess:** which corner; built in the north-east one, nearest the chapel and the water. A new threshing floor for the monks, circle of about 10 m radius at (314.2,300.7), was projected; whether it was made is unknown. The rest is olives, vines and rock.

### 1873

**Known, plan of 1878 and photographs of 1869-80:** all of the stone. The square with three stairs, portico and parapets; straight stone-edged strips running east-west across the four quarters, about 20 a quarter; pool with low rim and no fountain; the huge magnolia 16 m east of it at (379,368.5), 17.3 m high with a crown of 15 m in 1877; terraces C, B, A with walls and plain iron railings between stone pillars (1854-67); medicinal school with its round pool; lime rows already planted; a rail at the west edge of the glasshouse terrace, none yet by the small house (1888) nor along the limes (1891); railing and gate; glasshouse finished 1865; small double glasshouse (307.4,310.9) (299.4,312.6) (297.4,302.4) (305,300.8); little hipped house (303.9,293.7) (297.7,295.4) (295.9,288.6) (302.2,286.7); fern house outside the west wall (317.5,361.5) (311,363.4) (308.5,351.1) (315.2,350); west tank (320.3,377.4)-(312.3,374.5). The wood of the monks belongs to the garden and has its carriage roads (1868-72), 1,898 fruit trees and, from 1870, a vineyard. No statues.

### 1934

**Known, plans of 1909-32 and photographs of 1899-1931:** as 1873, but the square has concentric beds with stone kerbs, low planting and the plain pool; the magnolia is gone (storm of January 1906); Brotero's statue (1887) in a round bed inside the gate; lime avenue complete (1891); buried reservoir (1889) in the wood; small round pool on the south parterre (396.7,427); oval, round and lozenge beds in the south; the forecourt and terraces shaded by tall palms, araucarias, a deodar and eucalypts. Tram street and four rows of trees outside.

### 2026

**Known, survey, OSM, orthophotos 2018 and 2023:** rings with box hedges and copper beeches; two-bowl fountain (April 1949); stone benches (1944); cold house (1945-49) half sunk west of the wall; bridge to the wood (1946); relief of Carrisso (1948); Júlio Henriques statue (1950-51); "Botânica" in the cold house; glasshouse restored in clear glass (2013-18). Storm Leslie (October 2018) and storm Kristin (end of January 2026) broke many trees; which ones fell in 2026 is not listed anywhere we could read.

## 4. Dates, with their ground

| Year | What | Ground |
|---|---|---|
| 1774 | taken over 16 January; first plants in November | Brites 2006; catalogue 2022 |
| 1776 | hothouse in the old chapel (account, 82$266) | Henriques p. 12; Brites; drawing 1 (our joining of the two) |
| 1790 | lower terrace, pool and most of the pipes finished only now | Henriques p. 12; Sousa 2001 |
| 1791 | Brotero finds some fifty kinds of plants in one corner and no beds | Castilho in Henriques p. 15 |
| 1794 | beds edged with stone, "which exist to this day", and flights of stairs finished under Principal Castro | Henriques p. 16; catalogue 2022, p. 23 |
| 1791-94 | three stairs, parapets, portico, bastion with vaulted lecture room and turret; one hothouse (drawn 52 or 40 palms long) | Sousa 2001, pp. 115-123; inscription 1791 |
| 1801 | round stairs of the north and south parterres | Henriques p. 18; Sousa 2001 |
| 1807 | strip of the Marianos bought, 1:800$000 (the catalogue has 1803: see 5) | Henriques p. 18; Brites |
| 1814-22 | the three terraces between the middle walk and the street, the wood planted, the place of the later medicinal school made level (Henriques, after p. 26); great wall, railing (Swedish iron, 6:732$645); railing standing in 1816, work stopped by decree in 1822 (Sousa, p. 130); gate designed by J. do Couto 1818; half-round recess | Brites; Sousa; catalogue |
| January 1816 | one of four designs for the double stair approved (drawing 12) | catalogue 2022, p. 31 |
| 1822 | portico on the side of the Seminary; that on the side of the aqueduct in the first decades of the century | catalogue 2022, p. 31, note 36 |
| 1834-36 | three flights of the middle walk, by the glasshouse | Henriques p. 36; catalogue p. 34 |
| by 1838 | stone gate with obelisks | watercolour of June 1838 (`drawing-25`); Vivian 1839 |
| 1843-44 | iron leaves, smith Manuel Bernardes Galinha | date on the gate; Rosmaninho |
| 1836 | close of São Bento and part of the Marianos' given on 27 October; confirmed 24 October 1840 and 21 November 1848; under the teacher of agriculture 1843-61; back in December 1861 | Henriques pp. 38-43; catalogue p. 35 |
| 1852 | bamboo, Araucaria excelsa | Tavares; Henriques 1876 |
| 1854-67 | stairs, tanks, pillars and railings on the terraces, medicinal school | Henriques 1876; Castro 1867 |
| 1854-65 | glasshouse: design approved 16 October 1854, foundations July 1855, first iron October 1859 (Lisbon), rest from Massarelos in Porto, finished 1865 (1866 in one source) | Brites; Martins 2019 |
| 1868-72 | old buildings before the south-east front of São Bento pulled down, the walk carried on to the college, museum in the old sacristy; carriage drives in the close laid out by António Borges da Câmara Medeiros, who gave 1,898 fruit trees from France; vines from 1870; school of medicinal plants planted anew; first list of seeds 1868 | Henriques pp. 45-46 |
| 1885-86 | iron roof on one of the two small glasshouses, made anew | catalogue 2022, p. 37, note 46 |
| 1887 | Brotero by Soares dos Reis, planned for 1 April; no ceremony, the university was shut for typhus | catalogue 2022, p. 39, after Henriques 1888; Paiva says unveiled |
| 1889 | water reservoir | Amado Mendes |
| 1888-91 | last pillars and iron railings: by the small glasshouse 1888, along the lime avenue 1891; the avenue finished with 26 limes | catalogue 2022, p. 39, after Henriques |
| 1891-96 | straight strips (by the system of Linnaeus) replaced by rings showing the plants of each part of the world; planting unfinished in 1895-96 | catalogue 2022, pp. 38-39 |
| 1906 | magnolia felled by a storm, about 102 years old | catalogue 2022, p. 38, after Henriques 1907 |
| 1912 | glazed gallery for the microscope against São Bento (drawing 32, 10 January 1912), standing under Carrisso (1918-37), gone by 1939 | catalogue 2022, p. 41 |
| 1918 | street named Alameda Dr. Júlio Henriques | catalogue |
| 1944-51 | benches, box, bridge, cold house, fountain, relief, statue | Rosmaninho 2006 |
| 2013-18 | glasshouse restored, wood opened 2 August 2017 | SIPA; Martins |

## 5. Contradictions, and what to follow

1. **Gate:** SIPA 1834; a visitors' leaflet 1884; the iron itself 1844. Sousa (pp. 130-131) thinks the stone was set up at once after the design of 1818. Follow: stone by 1838, iron 1844. The leaflet's 1884 is a slip of the pen.
2. **Brotero's statue:** "unveiled 1 April 1887" (Paiva) against "planned for that day, not held". The stone says 1887; both years give the same model.
3. **First hothouse:** Sousa guesses the threshing-floor house; the drawing of 1772-73 names the chapel as "today hothouse". Follow the drawing.
4. **Glasshouse years:** begun 1855, 1856 or 1859; finished 1859, 1865 or 1866. 1859 is the arrival of the first iron. Nothing depends on it: 1873 has it, 1777 has not.
5. **Glasshouse heights:** the photograph of 1869 gave us 13.5 m for the top; the survey says 12.7. The photograph was 6% too large; follow the survey. The section of 1857 (`drawing-27`, one slope against a stone wall) is a design, not what was built: the photograph of 1932 shows glass on both sides and a ridge in the middle.
6. **Close of São Bento:** given 27 October 1836, confirmed 1840 and 1848; the nomination papers say 1868. Henriques clears it up: what came about 1868 was part of the college **building**. In 1873 the close is the garden's in every version.
7. **Great square of c.1930** (`images/coimbra/c1890-1950-botanical-garden-great-square-coimbra-297.jpg`) shows the fountain and box, so it is of 1949 or later. Do not use it for 1934.
8. **Bed widths:** the plan of 1909-32 and the survey differ by up to 2 m in the rings. The survey is finer, and the ortho of 2018 agrees with it.
9. **The hothouse chapel:** "Joze Batista" (catalogue 2022, pp. 19 and 22) or "S. João Batista" (our reading of the same line).
10. **The first gardener:** João Rodrigues Vilar (Paiva), João Luís Rodrigues (Brites), Júlio Mattiazzi brought the plants.

11. **Strip of the Marianos:** the catalogue (p. 24) has the purchase made formal in 1803, "agreed 33 years before"; Henriques (p. 18) and Brites have 1807, and 33 years after the agreement of 1774 is 1807. Follow 1807; no year of ours lies between.
12. **Drawings 13, 15-17, 22-23** are not the garden as it stands: 13 was not approved, none of the porticoes 15-17 is the one built, 22 and 23 are probably of the Ajuda garden in Lisbon (catalogue, pp. 30-31). Do not model from them.
13. **Drawing 40** (9 August 1946): 44 iron posts for climbing roses round the great square. That they were ordered is known (letter of 23 September 1946); that they ever stood, or stand, is not. Left out.

## 6. Trees

Heights are known for very few. Where a height is not measured it is a guess and has to be drawn as an ordinary tree of its kind.

| Tree | Place | Years | Certainty |
|---|---|---|---|
| Magnolia grandiflora, by tradition planted by Brotero 1804 | (379,368.5) | grown in 1873: 17.3 m high, crown 15 m (measured on the photograph of 1877); fallen 1906 | known |
| Two lime rows | west (417,424)-(435.5,510), east (423.4,424)-(441.9,510) | small in 1873, tall in 1934 and 2026 | known; 26 trees in all in 1891, so 13 a row about 7 m apart, likely |
| Strangler fig, Ficus macrophylla, about 1870 | glasshouse terrace, crown centre (342,318), 34 m across in 2018, about 29 m in 2023 | too small for 1873; large in 1934 | place likely (ortho and the crown of "about 100 m round") |
| Bunya, Araucaria bidwillii | (408.9,400.7) | 1934, 2026 | position from Barbosa 2016, species known, height not |
| Tulip tree, "árvore do ponto" | (454.8,360.7) | 1934, 2026 | known (Barbosa); its age not |
| Lemon-scented gums | (465,388.5), (493.1,509.8) | 1934, 2026 | known |
| Ginkgo; Lagunaria | (476.9,448.6); (478.6,450.8) | 2026, earlier unknown | known |
| Blue gum | (484.6,482) | 1934, 2026 | known |
| Deodar; Cook's araucaria | (440.4,555.5); (449.7,555.5) | 1934, 2026 | known |
| Camphor | (425.1,444.2) | 2026 | known |
| Copper beeches round the pool, crowns 15-18 m | (339,368) (342,384) (357,390) (376,388) (383,373) (378,356) (362,345) (343,348) | 2026 only | crowns known (ortho 2018), kind likely from the colour |
| Large conifer east of the glasshouse terrace | (381,306), crown 19 m | 2026 | crown known, kind not |
| North grove | crowns 24-28 m at (312,275) (342,265) (350,250) (372,262) | 2026; quincunx of small trees in 1873 | known |
| Bamboo, Phyllostachys bambusoides, 1852 | today about a hectare, x 156-299, z 327-389 | patch in 1873, wood in 2026 | known; its size in 1873 a guess |

Single trees drawn in the square on the plans of 1909-32 (use for 1934): (321.3,338.3) (331.1,346.3) (346.8,333.7) (360.7,330.6) (378.8,335.2) (385.3,323.3) (343,354.2) (373.1,346.6) (327.8,370.7) (329.9,381.6) (359.8,381.8) (351.2,389.9) (381.8,383.2) (345,402.1) (392.9,390.9) (364.1,406.8) (377.6,403.5) (339,413.5) (403.4,398.4). Oldest kinds still in the square: Cryptomeria japonica, Cunninghamia, Erythrina crista-galli. Photographs of 1889-1902 show date palms at the square's north-east corner and by the north stair, and cone-shaped araucarias on the terraces behind.

The fields of young trees, the acacias of the southern levels and the planting of the close of São Bento in 1873: chapter 14.

Barbosa's positions come from a phone (about +/- 5 m); two of his pairs are plain misprints and are left out.

## 7. The pig fair

Weekly, on Tuesdays, beside the garden (Calmeiro 2021, note 151; she gives no years, the chapter is on the 19th century). Macomboa's map of 1795 has as no. 20 a "largo da feira dos immundos" at about (508,344), outside the later gate: a square **projected** for it. By 1878 that ground is planted with a quincunx of trees, east of the street from z 281 to about z 370. So: **the place is known within about 30 m, the year 1873 is likely, 1777 is unknown.** The card of Santo Antoninho dos Porcos puts the fair about 1850 higher up, towards Penedo da Saudade. For the modeller: in 1873 a trodden earth clearing under young trees, with no buildings; pigs and people only if the project shows market days at all, and then marked as a guess.

## 8. Pictures and standpoints

Under `sites/coimbra-timeline/images/`. Licence as in `images/catalogue.json`.

| File | Standpoint | Licence |
|---|---|---|
| `portugal/1869-botanical-garden-greenhouse-second-print-portugal-776.jpg` | (300.9,468.8), eye 90.5 m, looking NNE; camera fitted | see catalogue |
| `coimbra/c1865-1900-the-great-hothouse-coimbra-252.jpg` | same place | none stated: ask |
| `coimbra/1877-botanical-garden-in-1877-coimbra-298.jpg` | (321.7,445.4), eye 87.3 m, looking NE; camera fitted. Best for 1873: strips, magnolia, portico, terraces | none stated: ask |
| `books/c1839-vivian-sao-bento-aqueduct-botanical-garden-books-1.jpg` | street outside, gate and aqueduct | public domain |
| `gaps2/1889-jackson-botanical-garden-gaps2-5.jpg` | middle walk, looking N | public domain |
| `portugal/1899-paz-dos-reis-botanical-garden-gate-portugal-626.jpg`, `-gate-2.jpg` | street before the gate, looking W | CC BY-SA 4.0 |
| `portugal/1899-paz-dos-reis-railings-of-the-botanical-garden-portugal-804.jpg` | street, along the railing | CC BY-SA 4.0 |
| `coimbra/1902-bobone-botanical-garden-main-gate-coimbra-499.jpg` | street | CC BY 4.0 |
| `coimbra/1902-hothouse-of-the-botanical-garden-coimbra-425.jpg` | east end of the glasshouse terrace, looking W | CC BY 4.0 |
| `coimbra/1902-bobone-inside-the-hothouse-coimbra-422.jpg`, `-b.jpg` | inside | CC BY 4.0 |
| `coimbra/1902-bobone-botanical-garden-central-walk-coimbra-419.jpg` | south steps, looking N | CC BY 4.0 |
| `coimbra/1902-bobone-botanical-garden-palms-coimbra-426.jpg` | north stair, looking S | CC BY 4.0 |
| `coimbra/1902-bobone-botanical-garden-valley-coimbra-435.jpg` | terraces above the portico, looking W | CC BY 4.0 |
| `coimbra/1902-bobone-botanical-garden-walk-by-the-alameda-coimbra-424.jpg` | upper walk | CC BY 4.0 |
| `portugal/1929-rasteiro-botanical-garden-portugal-511.jpg` | west part of the south parterre, looking NE: rings, parapet, portico. **Best for 1934** | CC BY-SA 4.0 |
| `portugal/1931-monument-to-brotero-portugal-260.jpg` | inside the gate | CC BY-SA 4.0 |
| `portugal/1902-botanical-garden-lime-avenue-card-portugal-1048.jpg` | lime avenue | public domain mark |
| `coimbra/1917-botanical-garden-*.jpg` | fig tree, basin, cedar, eucalypts, palms, aqueduct | CC BY 4.0 |
| `library/dgt-ortho-jardim-2018`, `-2023` | from above, 5 px a metre, box x 240-540, z 220-600 | DGT open data, name the source |

**Licences to mind.** Drawings from the catalogue *Jardim Botânico da Universidade de Coimbra, desenhos* (2022) are CC BY-NC-ND 4.0: measure from them, do not show them in a product for sale without leave. The 2011-16 survey belongs to the studio of João Mendes Ribeiro: the same. OSM is ODbL, LiDAR CC BY 4.0: name both. Sizes and facts are free.

## 9. What the present model has wrong

`lib/town/monuments/modernTown.ts` (about lines 280-315, `botanicGarden`), entry `botanic-garden` in `data/monuments.json`, plants in `data/greens.json` (ids `botanico-*`, `1934-botanic-*`, `sao-bento-close-1576`).

1. One flat piece turned to 172 with its wall and gate on the south. The gate belongs on the east at (461.1,345), turn 78.
2. No levels: terraces, retaining walls, stairs, porticoes, parapets, forecourt, south steps are missing.
3. One round parterre in all years. See 0.2.
4. Fountain and tall box before 1945-49.
5. Glass too blue. Middle and wings without the tracery bands, piers, urns and lanterns of the survey.
6. 1777 looks finished.
7. Iron gate leaves before 1844, railing before 1814-16, if they are shown for such a year at all.
8. Small houses, bastion with turret, bridge, cold house, statues missing.
9. `greens.json`: `botanico-formal-1774` as formal beds in 1777 is a guess and should be said so; the lime avenue must be small in 1873.

## 10. Brief for the modeller

Years below are our nine. "1873+" means 1873, 1934, 2026. Stone is the local pale yellowish limestone; paths are pale cream sand (about RGB 205,188,170 in the ortho).

**P1. Ground (1873+).** Cut the levels of 2.1 into the terrain. Lines of the retaining walls, straight, checked on LiDAR: C/walk (385.6,258.5)-(446.7,515.3); B/C (403.5,266)-(461,511.5); A/B (422,273)-(480,535); A/upper walk (439.5,279)-(495,545), broken at z 336-357 for the forecourt. From z 415 south, C runs level with the limes at 79.6. Cross stairs: C to B (407,292) and (437,418.6), B to A (424,288) and (451.5,416.5); long flight (424.4,419.4)-(453.5,411.4), 17 steps. Known.

**P2. Terrace edges (1873+; by the small glasshouse and along the limes only 1934 and 2026).** Low wall, ivy, square grooved stone pillars about 1 m high; between them **upright bars under one iron rail** (1877, 1902, 2019, 2025; eight to eleven in a bay), pots with agaves on the pillars. Known from photographs of 1889 and 1902; spacing about 4 m on the survey's north walls, guess elsewhere.

**P3. Square: walls and parapets (1873+).** Walls 3 m high to the parterres and the walk. On top a stone parapet: stretches with small arched slots, broken by the 24 niches of 2.3 (seat between two solid blocks with plant troughs). Four corner posts. On the west an outer wall 3.7 m down to the wood, with piers and vases.

**P4. Square: stairs and gates (1873+).** Three double stairs of 2.3 with an arched niche under each landing. East: the portico of 2.3. North and south: **one post each side with a scroll and a bowl, no arch** (2.3). West middle (322.9,378): an arch with round opening and scrolls like the east one. Known.

**P5. Pool.** 1873, 1934: lobed low rim, still water, no fountain. 2026: fountain with two bowls in the middle; four stone benches at (352.4,363.2) (368.7,359.2) (356.5,379.6) (372.8,375.6). Height of the fountain not measured (guess 3.5 m).

**P6. Beds.** 1873: in each quarter about 20 straight strips running east-west across the square, stone edges, low mixed plants; four axis paths 4 m. 1934 and 2026, radii from the pool's middle: open ring to 11.2; bed 11.2-15.7; path to 17.7; bed 17.7-29.0; path to 31.0; bed 31.0-40.6, cut straight at the sides; path to 42.4; corner beds beyond. Axis paths 3.9 m (north-south) and 4.5 m (east-west), four diagonal paths 2 m between r 17.7 and 42.4, edge path 3.4-4.6 m. 1934: stone kerbs, low flowers, the 19 trees of part 6. 2026: box 0.7-0.8 m along every bed, lawn inside, clipped balls and cones of 1.3-2.5 m, copper beeches, benches in pairs: (350.5,335.5) (356.7,334) (353.5,347.5) (359.7,345.9) (365.3,393) (371.3,391.4) (368.2,405) (374.3,403.4) (339,371.9) (340.6,378.5) (384.5,360.5) (386.1,367). The clipped shapes are in the project of 1945; that they stand today is likely, not checked.

**P7. North and south parterres (1873+).** Level 76. North: half-round stair up to the glasshouse, centre (348.4,312.9), radius 4.2 m, about 11 steps. South: its twin on the axis at about (376.3,428), from 76.0 up to 78.3 on the LiDAR, about 13 steps (count a guess). South parterre pool (396.7,427) in 1934.

**P8. Great glasshouse (1873+).** By 2.4, in its own frame. Iron white; glass colourless, slightly grey, clear enough to see plants and white posts within; **no blue tint**. 1873: clear, with slatted or cloth shades inside in summer. 1934: clear in the front, shades inside (photographs to about 1910; whitewash came later, year unknown). 2026: clear, white cloth screens under the roof, round pond in black steel in the middle room, spiral stairs and gallery inside.

**P9. Small houses.** 1873: the four of chapter 3. 1934: double small house (296-306, 300-312.6); north-west house (280.5,293.9) (301.9,289.5) (283,297.8); row of frames (288-313, 293-298); fern house (307.8,351.4)-(318.1,361.8); tank house (312.3,374.1)-(322.5,379.5). 2026: square tank with corners (296,306.6) (305.6,304.2) (308,313.9) (298.3,316.3); low wooden building (280.1,299.1) (309.8,291.8) (311.1,297.2) (284.1,303.8); two small glass boxes under white round roofs at (326.1,292.4) and (368,282.1); **cold house** half sunk, rough stone walls, brown slatted roof, about (302.6,346.3)-(322.4,374.1) by OSM. Shapes above ground of the houses of 1873 and 1934: plain gabled glass or tiled roofs, guess.

**P10. South-west bastion (1873+).** (323,401.7) (328.9,401.7) (334.2,423.1) (328.6,424.5): vaulted eight-sided room below, terrace on top; at its end the small eight-sided turret, 4.8 m across, at (331.2,421.1). Height of the turret not measured.

**P11. Main gate (1873+).** By 2.5, turn 78, with low curved side walls ending in a grooved pier with urn. Iron black or very dark (photographs), arms of Portugal and 1844 in the crest, "JARDIM BOTANICO" in the band. Forecourt with three trees each side.

**P12. Street railing (1873+).** By 2.5 over both runs, urns on every pier. On the north, wall along the aqueduct (329.6,235.9)-(446.2,277.1) with the small gate at (382,254.4), 3 m. South side gate (456.8,575.3).

**P13. Aqueduct.** It passes outside, foot on the garden's edge: (330.9,229.5)-(471,279)-(505,293)-(536,315)-(565,335). It has its own entry and heights (`review/walls.md`); do not draw it again.

**P14. Half-round recess (1873+).** On terrace C opposite the portico, centre about (413.6,358.8), radius about 5 m; small half-round pool today. The Carrisso relief (1948, José dos Santos) faces the portico here: place likely.

**P15. Medicinal school and limes.** School (411,420) (439,517) (403.5,525) (383,427), level 79.6, straight beds, round pool 5.3 m across at (409.7,475.7). Limes by part 6. South groves (505,562) (415,577) (412,561) (495,545), level 87-90.

**P16. Statues.** Brotero, seated, his doctor's cap in his left hand (not a branch, as was written here before), pale stone (which stone is not said), Soares dos Reis, pedestal with "A BROTERO 1887", at (448.94,348.56), facing the gate; 1934 and 2026; 3.72 m high by the laser survey of 2024 (the earlier 5.5-6 m was a guess). Júlio Henriques by Barata Feyo, lioz, set up in 1951, terrace before São Bento, at (303.39,266.08) by the same survey; 2026 only. Both: [brotero-henriques.md](brotero-henriques.md). "Botânica" by Martins Correia stands inside the cold house. A statue of Abílio **Fernandes** was not found in any source: do not make one.

**P17. The wood.** 1873+: steep wooded slope down to the river side, carriage road, tanks. Chapel of São Bento: cool house of the 17th century over a spring, 4.7 m square under a dome, in a cutting, centre (233.2,374.1), 1660+ (likely); measured anew on 31 December 2026, see [ground-427.md](ground-427.md) (the earlier place (225.4,371.7) and size of 1.5-3 m were wrong). Chapel of Santo Ilídio and the fountain of three spouts are named by the university as standing in the wood; no place, date or picture found: leave out. Bridge (309.8,381.5)-(324.6,378.5), 2026. Reservoir of 1889 is buried.

**P18. 1777.** By chapter 3: platform at about 73 m, west wall, lane, yard with the cross-shaped chapel (plaster, tile; height about 5 m to the eaves, guess), threshing-floor house, spring, olives, rubble slope on the east where the terraces will come. No gate; a gap in the yard wall.

**P19. 1660.** Chapel and yard, house, olives, vines; natural slope from 88 m on the east to 70 m on the west without the platform. The slope is a guess drawn from today's edges.

**P20. Street outside.** 1873: earth road and one tree row (513,567)-(469,350)-(455,281) with the planted field east of it. 1934: four rows, tram line. A small fountain on the Alameda at about (507.5,350) in 1934 (plan of 1909-32).

## 11. Not found

The catalogue's companion article by Murtinho (2018), Moreira (2006) and the guide of Azevedo and Gouveia (2020) were not to be had openly. The garden's own pages refuse automated visitors and were left alone. Missing in our scan of Sousa 2001: pp. 119-120. Still open: heights of nearly all trees; height of the Brotero monument, the fountain and the turret; place of the fountain of João Machado (1904); the year the glass was first whitewashed; chapel of Santo Ilídio; trees lost in January 2026.

## 12. Sources and copies (`sites/coimbra-timeline/library/`)

`jardim-catalogo-desenhos-2022` (drawings, with text), `sousa-2001-jardim-botanico`, `henriques-1876-jardim-botanico`, `mota-2020-jardim-botanico`, `barbosa-2016`, `martins-2019-mendes-ribeiro`, `mendes-ribeiro-estufa-text`, `jardim-roteiro-16006` (Tavares), `rua-larga-2023-jardim-botanico`, `macomboa-1795-mapa-jardim`, `leal-1807-orcamento-jardim`, `plano-jardim-57274`, `jardim-inventario-j14`, `jardim-coimbra-group`, `sipa-coimbra/2597`, `calmeiro-2021`, `castro-1867`, `figueiredo-1886`, `found/pics-alta` (Brites 2006 as quoted in a blog; Rosmaninho 2006; nomination papers 2012), `dgt-lidar-2024`, `dgt-ortho-jardim-2018`, `dgt-ortho-jardim-2023`.

## 13. As built (December 2026)

**Files.** Numbers of the plan: `lib/town/monuments/gardenPlan.ts`. Builders: `lib/town/monuments/botanicGarden.ts`. Entries: `data/monuments.json`, site `botanic-garden`. Plants: `data/greens.json`, ids `botanico-*` and `1934-botanic-*`. The land under the floors: `scripts/underDecks.mjs`, called by `scripts/land.mjs`. Test: `tests/botanicGarden.test.ts`.

**Cameras fitted on old photographs** (eye x, height, z; yaw from north clockwise and pitch in radians; focal length for the picture's breadth):

| Photograph | Eye | Yaw | Pitch | Focal | Fit |
|---|---|---|---|---|---|
| `coimbra/1877-botanical-garden-in-1877-coimbra-298.jpg` | (321.75, 87.3, 445.4) | 0.564 | -0.068, rolled by -0.045 | 1703 at 775 px | good to about 0.3 m in the square, not outside it |
| the same, with the true corner of the glasshouse | (329.05, 86.97, 437.8) | 0.536 | -0.0714, rolled by -0.042 | 1499 at 775 px | better for all but the square |
| 1869, garden with the glasshouse, second print | (300.9, 90.5, 468.8) | 0.266 | -0.036 | 5802 at 2480 px | some 50 px of 2480 off at the edges |
| `portugal/1929-rasteiro-botanical-garden-portugal-511.jpg` | (342.1, 82.0, 437.3) | 0.674 | -0.018 | 1324 at 1000 px | 8 px of 1000 on the mean |

**Read off them, and not in the chapters above**

- Double stair on the east: landing at 75.7 m, three metres broad, about sixteen steps an arm, two last steps up to the walk; niche 1.44 m broad, its top at 75.25.
- Gateway of D. Maria I: cornice 3.7 m over the walk by this photograph, about 4.0 by those of 2019 (built so), opening 1.5 m, 4.65 m over the columns, the block with the oval to 5.15 m.
- The parapet: eight narrow slots to a stretch. The seats look to the walk, not to the square, and have the parapet as their back. Beside the gateway it is a plain wall as far as two posts with vases, 6.4 m either side.
- The pillars of the terraces are about 1.1 m high, not 1.3.
- In 1877 the beds of the square are bare earth with few and thin plants.
- In 1929 a clipped hedge stands at the foot of the east wall south of the stair only; north of it the wall is bare.
- In 1929 two round beds about 4.2 m across lie on the western half of the south parterre, at (362.7, 421.6) and about (351, 425.2), each with a cycad.
- In 1929 there is one low tree by the south-eastern bed, at (387.9, 387.6), and a tall dark conifer by the south stair, near (384.6, 406.4). Three trees of the plans of 1909-32 are not on the photograph and are left out: (381.8, 383.2), (364.1, 406.8), (377.6, 403.5).
- In 1877: date palm at (396.6, 286), 11.5 m high; young palm at (397.6, 295.4), 7.4 m; araucaria like a candlestick at (404.6, 307.6), 13.8 m (about 19 m in 1929). In 1869: conifer like a cone at (321.5, 323), 13 m; two great dark trees behind the glasshouse near (353, 268) and (372, 268), 12.5 and 15.5 m. All good to some 3 m, the last two to some 5 m.
- The fountain of 1949, off a photograph of about 1950: about 6.2 m high over the water, broad bowl 4 m, small bowl 2 m; good to half a metre.

**Simpler than it was, on purpose:** eight bars to a bay of the street railing where there are fourteen to sixteen; the upright bars of the terraces' rails 0.62 m apart where they are 0.4 to 0.5 (one number, `SPARE` in `botanicGarden.ts`, sets them all); the ornament of the main gate's iron as hoops and strokes; no doors to be opened.

**Guessed:** the height of the turret, of the monuments to Brotero and Henriques, of the garden walls and small houses; how far apart the pillars of the two upper terraces stand; the corner where the plants of 1777 were heaped; the chapel in 1660; which kinds the single trees were, unless named in chapter 6.

The great magnolia has a kind of its own since 26.12.2026 (`magnolia`, the last in `lib/species.ts`). Its lowest boughs hang at about 2.7 m, those of the photograph of 1877 touch the ground.

**Kinds of plants that are wanting** (another stands in for each):

| Wanted | Stands in now | Shape |
|---|---|---|
| Araucaria angustifolia or bidwillii | cedar | bare trunk, crown like a candlestick or an umbrella |
| Araucaria heterophylla or columnaris | cypress | even tiers of level branches, 20 to 30 m |
| Ficus macrophylla | plane | very broad crown, 29 to 34 m across, stout grey trunk with roots |
| Copper beech | lime and others | broad dome, dark red leaves, 15 to 18 m across |
| Cryptomeria, Cunninghamia | cedar | tall cone with hanging twigs |
| Clipped box as eggs and cones | phillyrea | 1.3 to 2 m |
| Cycads and agaves | phillyrea | rosette of stiff leaves on a short stem, 1 to 1.5 m |
| Tulip tree, ginkgo, camphor | plane, lime | ordinary broad trees with their own colour in autumn |

**Cost.** Triangles of the whole garden, near / middle / far: 1660 647 / 297 / 187; 1777 2,485 / 759 / 231; 1873 about 34,800 / 7,900 / 1,400; 1934 about 37,800 / 8,200 / 1,600; 2026 about 39,100 / 8,700 / 1,700. The brief asked for about 25,000 near. The rest is the upright bars of the terraces' rails, which every photograph shows; `SPARE` = 1.2 would save about three thousand.

**One can walk in it.** `lib/town/solids.ts` lets a visitor through what is a garden or a court (`look.open` with `pad: false`) and through a gate with a way up to it (`look.way`); before, the garden's floors were boxes and shut everybody out. `scripts/land.mjs` keeps the way before such a gate free of the trees of rows.

Photographs and plans beside the model: `shots/jardim-botanico-1777.png`, `-1873.png`, `-1934.png`, `-2026.png` (without the drawn trees in 2026; the last is a drawing of the shapes, not the app's own picture).

The glass: seen in the app on 26.12.2026 it was blue, for every pane mirrored the sky as a window does. Clear panes now mirror a fifth of that (`MIRRORS` in `lib/town/palette.ts`) and are pale grey, as on the photographs; the share is a matter of the eye, not measured.

**What still differs from the photographs**

- The drive of 1870 that bends round the western tip of the great terrace sinks up to 4.4 m below its true ground over some ten metres at (323, 426): the terrace lies 7 m lower a few metres away, and the drawn land has a point only every ten to twenty metres. Drawing the bend 5 m further west would leave 3.6 m, so the line of the plate was kept.
- Levels: through the camera of 1877 the edges of terraces B and A and the foot of the street railing lie 1.6 to 2.5 m lower than on the laser survey of 2024. The levels of 1857 agree with the laser, so the fault is thought to lie in the camera; not settled. The laser's levels are kept.
- 1902: palms and shrubs stand much thicker on the terraces than in the model.
- 1870s: something like a white post near (318.6, 355.6) on Lévy's picture; not known what it was, left out.
- No stair from the forecourt down to terrace A at (454.6, 364) is drawn on the plan of 1909-32; the model has one from the laser survey, in all three years.
- The land comes through a terrace's floor in about fourteen squares of a metre, by 0.7 m at the worst, at the garden's western tip (338, 437).

## 14. What the two books and the survey of 1873-74 add

Read whole on 25.12.2026: A. M. Dias da Silva and M. T. S. Gonçalves, *Catálogo dos desenhos do Jardim Botânico* (2022, CC BY-NC-ND, for measuring only), and J. A. Henriques, *O Jardim Botanico da Universidade de Coimbra* (1876). Their dates stand in chapter 4, their contradictions in chapter 5.

**The survey of 1873-74** (Goullart), laid on the corners of the square, the glasshouse and the gate; good to 1-2 m. **Known** from it:

- The street before the garden is about 7 m broad and runs 4 m east of the railing. There is **no** row of trees between railing and street.
- East of the street, up to the roads round them, lie three fields of young trees in even rows, and two more towards the Seminary: planted tree by tree in `data/greens.json` (`alameda-field-north/south/small-1860`, `seminario-field-east/west-1860`). When they were planted is not told; on the survey they are young, so 1860 is a guess.
- Beds of terraces A and B end at z of about 457. South of that the two terraces are bare.
- The strips of the medicinal school end at z of about 503; two open framed beds lie south of them. On the plan of 1878 the strips go on to 518 and the two are gone.
- Twelve young trees stand on the first southern level in the east: the acacias (B') of Henriques' plate. No house stands in the school.
- The road to Santana turned east some 10 to 20 m further north than it does today, along the south edge of the northern field.

**Plate 2 of Henriques (1876), what grew where.** Terraces: A monocotyledons, A' conifers and cycads, A'' araucarias (three, still in the same places on the plan of 1909-32), B and C dicotyledons, F myrtles, M medicinal school with 463 kinds in 108 families, N a small wood, O and O' groves, B' acacias. In the close of São Bento: orchard of pears and apples and vines below the college, oranges, conifers, gum trees along the drives, oaks at the river end. **Known:** kinds and places. **Guess:** how many trees stood and how tall they were.

**Photographs of today** (`library/commons-jardim/`, author and licence in each `source.json`; most by Daderot, CC0, 4 November 2019): the posts of the north and south stairs, the west gate, the niche in the north-west corner, the rails with upright bars.

- **Pointed rail along the lime walk** (`school-rail-close`, `lime-walk-and-school-2011`): bars with points over one iron rail, low grooved pillars some 6 m apart, between the walk and the medicinal school. The catalogue (p. 39) has pillars and iron rails completed there in 1891; that these are the ones is likely.
- **Fences at the ends of the third terrace** (C), toward the landings of the middle walk: pointed bars whose top swings up to the two posts of a small gate. North end: known, photograph of 1902 (`coimbra/1902-bobone-botanical-garden-palms-coimbra-426.jpg`, bottom left). South end: likely, `terrace-fence-and-gate` of 2019 shows such a one with a retaining wall on its right and strips behind it, which fits that place best. In the model from 1891.
- **The medicinal school since 1945:** its straight strips edged with box still lay there in February 2011. In 2018 and 2023 there is pale gravel about the pool, three beds of about 8 x 4.4 m at (397-405, 444-460), grass by the glasshouse, and in 2023 a new square of two rings at (423.6, 497.8), 8 x 9 m; what grows in it is not known.
- **Strips on the terraces today:** seen from the air on B from z 305 to 399 and 421 to 447, on C from 326 to 346 and in traces about 380; between, under the trees, likely.

## №1394 · Северная аллея и ограда

[План 1878 года, лист 30](jardim-botanico/jardim-botanico-in-our-frame-1878.jpg) показывает продолжение аллеи севернее оранжереи. По разделам 1–2 досье и отметкам съёмки DGT 2024 сохраняем уровни 78,3, 80,8 и 84,2 м, согласующиеся с чертежом 1857 года. Боковины на плане не читаются. Форму опор у ступеней можно восстановить по границам маршей, материал условен. Современные окна северной ограды сохраняем по модели с 1990 года, не переносим в исторические срезы.

В main1/5–10,17–18 северные площадки накрывают два верхних марша. Продольные стенки есть, поперечные концы открыты. Сплошная стенка перекроет путь, поэтому нужен вырез по ширине каждого марша. В main12/23–39 изнанка щипцов у окон видна на L1 из-за пропуска верхних плоскостей. Сохранить L0 и решётки.

Две верхние площадки с 1855 года вырезаны по маршам. Участки за ступенями и вдоль них опираются на боковые стенки. Высоты, ширина, число ступеней и план сада не менялись. gardenLevel и отрисовка используют одни размеры. На оси и в 2 см от обоих краёв в обе стороны [проверка прохода](../review/seams-1394/walk.mjs) по отрисованной DEM, Solids и лучам к L0 даёт 4 608 проб за 1873, 1934, 1960 и 2026 годы. Проход свободен, выше грунта минимум на 0,68 м. Подъём за шаг 0,17 и 0,227 м, высота модели расходится с расчётом максимум на 0,01 м у нижнего края. Для высоты с обеих сторон каждой ступени добавлен тест botanicGarden.test.ts. Изменение в gardenLevel учитывает также вызов из scripts/land.mjs. Общая земля и public не пересобирались.

[В городе с юга](../review/seams-1394/2026.png) видны оба марша и ограда. [Лестницы L0](../review/seams-1394/botanic-parterres0.jpg) и [L1](../review/seams-1394/botanic-parterres1.jpg) в порядке main1/5–10,17–18. [Щипцы L1](../review/seams-1394/botanic-north-wall1.jpg) и [решётки L0](../review/seams-1394/botanic-north-wall0.jpg) в порядке main12/23–39. Слева до, справа после, в каждой паре подсветка и обычный вид. Прежних сигналов в 25 точках нет. На L2 над окнами ограды плоское завершение, на L1 два ската, на L0 прежняя накрывка. Предупреждение NaN при look относится к общему буферу города, у обоих объектов проверены конечные координаты на всех уровнях.

После этих видов дополнительная проверка с временной DEM и домами 1960 года (tmp/y1960/land4/y1960) выявила изнанку под верхней площадкой у северных ворот на L2. Взгляд с севера проходил под настилом на z = 262 м. Добавлен торец только ниже уровня 84,2 м. [До](../review/seams-1394/gate-before.jpg) и [после](../review/seams-1394/gate-after.jpg), в выделенном фрагменте 0,51 → 0 м².

Итог seams --look (13 направлений, порог 0,5 м², 11 соседей, срез 1960 из tmp/y1960/land4/y1960). На двух маршах и северной стене нет сигналов по всем четырём годам и уровням 0/1/2. У botanic-parterres в других местах осталось 2/3/3 в 1873, 2/3/2 в 1934, 2/3/3 в 1960, 2/5/3 в 2026. Это края других террас, нижний участок аллеи и круглые лестницы за пределами указанных пар. Весь сад не признаётся проверенным по этому тикету. Журналы tmp/fixq/1394/end.log, endwalk.log.
