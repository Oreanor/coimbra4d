# Estrada das Lágrimas · цвет стен · №402 · 31.12.2026

12 домов восточной стороны: 8 на Estrada das Lágrimas и 4 выше, на улице у Santa Clara-a-Velha. Цвет снят с панорам Google за сентябрь 2026 года, пасмурный день, прямого солнца на стенах нет. Записано в `scripts/town/walls.mjs`.

![Вид до и после](walls.png)

Слева как было, справа с новыми цветами.

| Дом | № в модели | Адрес | Цвет на фото | В модели | Панорама, направление |
|---|---|---|---|---|---|
| house-693080124 | 4297 | №23, двухэтажный с балконом | серо-белая, облезлая | `limeOld` | P1, 55° |
| house-2144745948 | 4273 | за ним, стена без покраски | серая цементная | `limeGrey` | P1, 100° |
| house-1966968781 | 4309 | №25 | кремово-белая | `limeFaint` | P2, 35° |
| house-1592389984 | 4917 | №27, между №26 и 28 | песочная | `plaster` | P3, 28° |
| house-1208199875 | 5099 | №28 | кремово-белая | `limeFaint` | P3, 58° |
| house-1445290629 | 5166 | №29 | кремово-белая | `limeFaint` | P4, 50° |
| house-1295652516 | 5723 | перед №33 | голубая | `blue` | P5, 35° |
| house-1038729292 | 4314 | №33, двухэтажный с зелёными ставнями | белая | `white` | P5, 80° |
| house-1531439364 | 2956 | Santa Clara-a-Velha, №61 | белая, полоса охры под карнизом | `white` | P6, 65° |
| house-268127418 | 2400 | Santa Clara-a-Velha, №67 | белая, облезлая | `limeOld` | P7, 68° |
| house-176466545 | 2194 | Santa Clara-a-Velha, №85 | жёлто-коричневый камень, верх из тёмно-красных панелей | `pillarStone` | P8, 68° |
| house-1643998925 | 5655 | Santa Clara-a-Velha, за №85 | бледно-жёлтая | `yellow` | P9, 100° |

## Панорамы

- [P1](https://www.google.com/maps/@?api=1&map_action=pano&pano=bFstfKg8GVgqexIr0LYYYA) · 09.2026
- [P2](https://www.google.com/maps/@?api=1&map_action=pano&pano=M1SaYU5mvZ48CM15dUu9Sg) · 09.2026
- [P3](https://www.google.com/maps/@?api=1&map_action=pano&pano=u873UjX-2n-k1WGMUeE2qg) · 09.2026
- [P4](https://www.google.com/maps/@?api=1&map_action=pano&pano=sNZ8TvdbFNK3AJel7roT3g) · 09.2026
- [P5](https://www.google.com/maps/@?api=1&map_action=pano&pano=KHmGL4ZbtsgaIyL86iVPJQ) · 09.2026
- [P6](https://www.google.com/maps/@?api=1&map_action=pano&pano=hSo64qkmc2TkbDU67SnayA) · 09.2026
- [P7](https://www.google.com/maps/@?api=1&map_action=pano&pano=-LxV2vOBMyi0sCoVZzTJ4w) · 09.2026
- [P8](https://www.google.com/maps/@?api=1&map_action=pano&pano=g9WddAatI_-6ArA7E5xhtA) · 09.2026
- [P9](https://www.google.com/maps/@?api=1&map_action=pano&pano=zrKGOITO3Jp9LT5stFP6pA) · 09.2026

## Чего здесь нет

- **№26 и №30.** Их цвет хорошо виден, песочный и кремово-белый, но фасады этих домов в модели ещё не записаны, поэтому красить их здесь нельзя.
- **house-953150696.** Стоит в глубине в начале ряда, с просмотренных точек не виден.
- **house-54161431, 231670715, 965824834, 385221636.** Дворовые постройки, с улицы закрыты рядом.
- **house-1843743154, 1517088164, 1650461718.** Вдоль тротуара здесь глухая садовая ограда, самих домов за ней не видно.
- **№85.** Верхний этаж обшит тёмно-красными панелями, перекрытие белое. В модели у стены один цвет, поэтому взят цвет нижнего этажа.

## Ревью №466 · Claude · ревьюер 3 · 31.12.2026 · правила v39

Принято. В пробной сборке города цвет есть у всех 12 домов вместе с улицей у Santa Clara-a-Velha, на построенных стенах он виден. После пересборки среза 2026 года исполнитель проверит то же по `public/today`.
