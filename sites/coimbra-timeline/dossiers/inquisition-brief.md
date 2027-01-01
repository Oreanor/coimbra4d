# Inquisition: table of sizes (26.12.2026)

Frame: x along Rua da Sofia to the south-east, z out to the street, zero at the row `inquisition-north` (-328.8, -342, turn 236.1). Heights over the inner court (29.0 m) or over the street (20.7 m).

**Sources.** P1-P4: four plans by Mateus do Couto, 1634 (images coimbra-556, 557, 267, 268). M: view by J. C. Magne, 1796 (coimbra-35). E, W: two measured fronts of the west wing, SIPA DES (in Martins 2019, figs 33-34, PDF 20), 20th century. F: photographs of the inner court (Martins 2019, figs 8-16, 35). O: today's outlines (OpenStreetMap), nos 91, 974, 2972, 125. T: town plan of 1875-88 (blocks of data/outlines.json.gz). S: Codex in Street View, June 2026.

**Scale of P1.** Bar 140.5 px = 200 palms of 0.22 m: 0.313 m/px. Check: the street is then 13.3 m = 60 palms (12.5 m today), and the wing ends 105 m behind the street, as O 91 does (z -85).

| Part | Size | Source | Sure |
|---|---|---|---|
| Street front | 85.4 m long, shops 5.4 m deep, 15 shops and a gate | P1; three floors on P3, P4 | known |
| its height, windows | eaves 12 m; sills 4.2 and 8.1 m; a bay about 2.75 m | M, measured by the corner's 12 m | restored |
| Corner house | 12 m to the terrace; two doors, niche, balcony | P1, M | restored |
| Terrace | 18 m along the street, 12-17 m deep, about 0.9 m over the lane; gate and round steps on its east side | P1 and M agree | restored |
| Behind the terrace | 1634: a yard wall, a second yard, small houses on the lane. 1796: a house, eaves 7.9 and 9.6 m over the terrace, door under a crest, two oval lights | P1; M | known / restored |
| West wing, low part | 20 by 34 m; ten arches, ten windows; eaves 7.4, ridge 10.4 m | E, O 91 | known |
| West wing, tall part (inquisitors' houses) | 48 m long under one ridge, 17.45 m; eaves 14.7 m on the southern 20 m, 13.2 m on the rest (the step stands at the same place, z -54.6, on E and on W); terrace 5.8 m up | E, W; three floors on P1, P3, P4 | known |
| Way up to the terrace | a flight along the north range to a landing with a door (3.6 m), a second flight beside the house behind a rising wall | E, F (SIPA 00555513) | known, steps' number guess |
| Gabled wing at its north end (row `inquisition-gable`) | 13.5 m front to the outer court, three axes, eaves 14.4 m; three windows one over another on its side to the terrace | E, P1, F | known; side windows' heights off the photograph |
| North range of the court | 13 m deep; four arches of 2.6 m, then a wide arch to the outer court (2.8 m) under the fourth of five balconies; a window at each end above, one below at the right | F (SIPA 00555508, 00555507, fig. 35: places along it by the perspective of two photographs), O 974 | known; its windows to the outer court: two seen, five drawn |
| East range of the court | 5.4 m wide; 13 bays in two rows; two doors side by side, the 8th and 9th from the north, 0.95 m up a flight of steps; a chimney | F (two photographs together: 2 + 11 bays), O 2972 | known today |
| Cells in the middle of the court | about 6 by 25 m, one row | P1, P2; foundations dug up (Martins fig. 28) | place known, height guess |
| Yard of São Miguel | about 6 by 18 m, arches on two sides | P1 | place known, look guess |
| Corner today | the bank: see the section of ticket 462 below | laser survey, air photographs, S | known |

**Level of the court: 29.0 m, not 26.9.** The row had no floor of its own, and the ground before its front gave 26.9: that is the slope between the street (21.6) and the court. The laser survey of 2024 gives 28.8-28.9 in the court and about 30.2 in the outer court, 1.2-1.4 higher, as on E (0.9-1.3). The garden side then lies 3-5 m higher, as on W, and the upper cells stand level with the roofs on the street, as on P2. The laser gives the north range roof 38.7 in the middle, the model 37.7: it may be a metre low.

**Years.** 1548 the wing across the street is begun (SIPA 5909); 1566 Inquisition; late 16th or early 17th century the cells shorten the court (SIPA); 1821 abolished, 1826 sold, then houses, stores and granaries; 1875-88 the terrace is already built over and the cells in the court are gone (T); about 1916 the Sociedade de Defesa e Propaganda has its seat in a house on the corner (Silva 2018, p. 47); 1935 Casa dos Pobres; 1950s part pulled down; 1997-2003 Centro de Artes Visuais.

**Not known.** The year the street front and the corner were rebuilt (between 1826 and 1875-88 for the corner), and the year of the bank. The look of the corner in 1873. Any front of 1660: drawn from the plans of 1634 and Magne.

**Mistake in our notes.** The five axes with a long balcony (Street View, outline 1790) are a house on Rua da Sofia at x -25..-9, z 6..20: outside the row `inquisition-north`, which stands behind it. They are not drawn here.

**Checked 26.12.2026.** Six sizes against E, W and the photographs: wing eaves 7.3 and ridge 10.3 m, terrace 5.7 m, tall eaves 14.7 and 13.2 m, ridge 17.45 m, outer court 0.7-1.3 m over the inner. W draws the ridge 1.6 m lower than E; E is followed. E also shows a small turret with a pyramid roof between the north range and the steps: not drawn, its place in depth is not known. In 1660 and 1777 a made-up house stood inside the gabled wing: its own row keeps the ground free and level.

## Южный корпус сегодня, тикет 462, 31.12.2026

Модель банка построена заново в `lib/town/monuments/inquisitionBank.ts`. До 2000 года вид прежний, сетка совпадает байт в байт. Высоты даны над отметкой улицы 20,7 м.

| Часть | Размер | Основание | Статус |
|---|---|---|---|
| Два крыла на улицах | парапет 14,6, терраса 14,1; пять и четыре оси, три ряда окон, решётки внизу | лазер 2024, Street View | известно, высота окон на глаз |
| Скруглённый угол | десять колонн на ступенях, терраса 10,6, парапет 11,1 | лазер, снимки CMC 2021 и 2024, Street View | известно, шаг колонн ровный |
| Стена за террасами | парапет 15,6, крыша 14,7 | лазер | известно |
| Сторона переулка | пять узких прорезей, две двери | Street View | известно |
| Черепичный этаж вокруг двора | карниз 18,3, конёк 19,8 | лазер, снимки CMC | форма известна, окна условны |
| Двор | пол на 4,5 м | на снимках в тени | догадка |
| Дом сзади | карниз 18,3, конёк 20,5 | лазер, снимки CMC | форма упрощена, окна условны |

Отклонение от лазера по сетке 2 м: медиана −0,01 м, по модулю 0,11 м (351 ячейка). До правки −2,4 м. Большие отклонения остались только на кромках уступов. Вывески банка не показаны.

Street View, июнь 2026: ruu3yqqr5KFTxtWsuINZ6w (угол), duRKahCf8Jo5fEURWifpWQ (западное крыло), iye8ITfqiYnba63RK35EGA (площадь и переулок).

Виды: [до](inquisition-462-before.jpg), [после](inquisition-462-after.jpg). Проверка: `tests/inquisition.test.ts`.

Ревью 31.12.2026, ревьюер 1: кровли террас сделаны серыми по снимку CMC 2024 года (около rgb 160, 142, 140), были светлыми. Расхождения с лазером остались только по кромкам уступов.
