# Как включить 1960 год

1. Проба, ничего не пишет: `node sites/coimbra-timeline/review/year-1960/switch.mjs`.
2. Включить вместе с общей сборкой: та же команда с `--write --before-build`. Меняет четыре файла: годы в `cities/coimbra/settings.ts`, тексты в `lib/town/yearTexts.ts`, список в `tests/citySettings.test.ts` и годы в `scripts/town/seamsRun.mjs`.
3. Собрать город, рельеф и карту для `y1960` и `today`. Код уже умеет: 1960 год выводится из сегодняшнего города, 1934 тоже остаётся на сегодняшнем, через 1960 не идёт (`referenceTown` в `scripts/town/bake.mjs`).
4. Проверить, что состав домов 1934 года не изменился.
5. Отменить: `--undo`. Вернёт только файлы, которых с тех пор никто не менял.

Без папки `public/y1960` год в настройки не вносить: приложение сразу начнёт её искать.

Попробовать тесты без записи: `node --import ./sites/coimbra-timeline/review/year-1960/hook.mjs --experimental-strip-types --test tests/words.test.ts tests/citySettings.test.ts tests/ages.test.ts tests/cityAges.test.ts tests/yearTransition.test.ts`.
