// What puts the year 1960 into the timeline: every list and text that names the years, as exact replacements. Used by switch.mjs (writes) and hook.mjs (tries them in memory).
const TEXTS = `  y1960: {
    name: { en: 'Coimbra, 1960', pt: 'Coimbra, 1960', ru: 'Коимбра, 1960 год' },
    note: {
      en: 'The centre is known from the town plan of 1960 and from photographs of the time. There is no plan of the outskirts: their streets are dated by the houses along them, which is a guess.',
      pt: 'O centro conhece-se pela planta da cidade de 1960 e por fotografias da época. Dos arredores não há planta: as ruas são datadas pelas casas que as ladeiam, o que é uma suposição.',
      ru: 'Центр известен по плану города 1960 года и по фотографиям тех лет. Плана окраин нет: годы улиц там взяты по домам вдоль них, это догадка.',
    },
    story: {
      when: { en: '1934 to 1960', pt: '1934 a 1960', ru: '1934–1960 годы' },
      text: {
        en: 'From 1943 the state pulled down more than two hundred buildings of the upper town, old colleges and the church of São Pedro among them, and is building the University City in their place. The faculties of Letters and Medicine and the library already stand. In 1954 a concrete bridge replaced the iron one. Trams and trolleybuses run through the town.',
        pt: 'A partir de 1943, o Estado demoliu mais de duzentos edifícios da Alta, entre eles antigos colégios e a igreja de São Pedro, e constrói no seu lugar a Cidade Universitária. As faculdades de Letras e de Medicina e a biblioteca já estão de pé. Em 1954, uma ponte de betão substituiu a de ferro. Na cidade circulam elétricos e troleicarros.',
        ru: 'С 1943 года государство снесло больше двухсот зданий верхнего города, в том числе старые коллегии и церковь Сан-Педру, и строит на их месте университетский город. Филологический факультет, медицинский и библиотека уже стоят. В 1954 году железный мост сменили бетонным. По городу ходят трамваи и троллейбусы.',
      },
    },
  },
`;
const MADE = `  y1960: {
    name: OWN,
    made: {
      en: 'Drawn for the app from the same data as the scene. The centre follows a town plan of 1960, the left bank and the quays two air photographs of the 1950s. The outskirts are today’s streets and houses without those built later.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. O centro segue uma planta da cidade de 1960; a margem esquerda e os cais, duas fotografias aéreas da década de 1950. Os arredores são as ruas e casas de hoje, sem as construídas depois.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. Центр сделан по плану города 1960 года, левый берег и набережные по двум аэроснимкам 1950-х. На окраинах нынешние улицы и дома без тех, что построены позже.',
    },
  },
`;
const TODAY = { // 1943–1954 is told under 1960 now; the years: mathematics and physics (UNESCO dossier of 2012), the last trams (Kers), the bridges (data/streets.json)
  en: 'The University City was finished with the buildings of mathematics in 1969 and of physics in 1975. The last trams ran in January 1980. New bridges came in 1981, 2004 and 2006. The ruins of Santa Clara were dug out of the silt. Since 2013 the University and the Rua da Sofia have been World Heritage.',
  pt: 'A Cidade Universitária ficou completa com os edifícios da Matemática, em 1969, e da Física, em 1975. Os últimos elétricos circularam em janeiro de 1980. Vieram novas pontes em 1981, 2004 e 2006. As ruínas de Santa Clara foram desenterradas do lodo. Desde 2013, a Universidade e a Rua da Sofia são Património Mundial.',
  ru: 'Университетский город достроили: корпус математики открыли в 1969 году, физики в 1975-м. Последние трамваи прошли в январе 1980 года. Новые мосты появились в 1981, 2004 и 2006 годах. Развалины Санта-Клары откопали из ила. С 2013 года университет и улица Руа-да-София входят в список Всемирного наследия.',
};
/** A piece of the file, from one text to another, both once in it. */
const between = (from, to, put) => (s) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0 || s.indexOf(from, i + 1) >= 0) throw new Error(`not found once: ${from.slice(0, 60)}`); return s.slice(0, i) + put + s.slice(j); };
const once = (from, put) => (s) => { if (s.split(from).length !== 2) throw new Error(`found ${s.split(from).length - 1} times: ${from.slice(0, 60)}`); return s.replace(from, () => put); };
/** [file, what shows that it is done, its edits] */
export const EDITS = [
  ['cities/coimbra/settings.ts', "id: 'y1960'", [once("    { id: 'today', year: 2026 },", "    { id: 'y1960', year: 1960 },\n    { id: 'today', year: 2026 },")]],
  ['lib/town/yearTexts.ts', '  y1960: {', [
    once("  today: {\n    name: { en: 'Coimbra today'", TEXTS + "  today: {\n    name: { en: 'Coimbra today'"),
    once("when: { en: '1934 to today', pt: '1934 até hoje', ru: 'С 1934 года до наших дней' }", "when: { en: '1960 to today', pt: '1960 até hoje', ru: 'С 1960 года до наших дней' }"),
    between("        en: 'From 1943 the state pulled down more than two hundred buildings of the upper town, old colleges and the church of São Pedro among them, to build", "      },\n    },\n  },\n};", Object.entries(TODAY).map(([k, t]) => `        ${k}: '${t}',\n`).join('')),
    once("  today: {\n    name: { en: 'Map of the town today'", MADE + "  today: {\n    name: { en: 'Map of the town today'"),
  ]],
  ['tests/citySettings.test.ts', "['y1960', 1960]", [once("['y1934', 1934], ['today', 2026],", "['y1934', 1934], ['y1960', 1960], ['today', 2026],")]],
  ['scripts/town/seamsRun.mjs', "1960: 'y1960'", [once('1873, 1934, 2026]', '1873, 1934, 1960, 2026]'), once("1934: 'y1934', 2026", "1934: 'y1934', 1960: 'y1960', 2026")]],
];
/** The file's text with 1960 in it. */
export function patched(file, text) {
  const edit = EDITS.find(([f]) => file.replaceAll('\\', '/').endsWith(f)); if (!edit || text.includes(edit[1])) return text;
  const crlf = text.includes('\r\n'), out = edit[2].reduce((s, f) => f(s), text.replaceAll('\r\n', '\n')); return crlf ? out.replaceAll('\n', '\r\n') : out;
}
