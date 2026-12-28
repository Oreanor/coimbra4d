import type { Lang } from '../src/i18n/messages.ts';
import type { Trust } from './coimbra.ts';
import type { Evidence } from './town/trust.ts';
import { SHEET_NOTE, YEAR_TEXT } from './town/yearTexts.ts';
import { PLACES_TEXT } from './town/placeTexts.ts';

// Everything the Coimbra timeline says, always in all three languages: a line without one of them does not compile.

type Text = Record<Lang, string>;

export const UI = {
  approximateSite: { en: 'Approximate location', pt: 'Localização aproximada', ru: 'Примерное место' },
  needsModel: { en: 'Reconstruction needed for this period', pt: 'Falta reconstruir nesta época', ru: 'Нужна реконструкция для этой эпохи' },
  title: { en: 'Coimbra through time', pt: 'Coimbra ao longo do tempo', ru: 'Коимбра во времени' },
  loading: { en: 'Laying out the land… {share}%', pt: 'A preparar o terreno… {share}%', ru: 'Собираю землю… {share}%' },
  failed: { en: 'The land did not load. Please reload the page.', pt: 'Não foi possível carregar o terreno. Recarregue a página.', ru: 'Не удалось загрузить землю. Обновите страницу.' },
  keys: { en: 'Controls', pt: 'Controlos', ru: 'Управление' },
  fountainSound: { en: 'Fountain sounds', pt: 'Som das fontes', ru: 'Журчание фонтанов' },
  voice: { en: 'Reading voice', pt: 'Voz de leitura', ru: 'Голос диктора' },
  male: { en: 'Male', pt: 'Masculina', ru: 'Мужской' },
  female: { en: 'Female', pt: 'Feminina', ru: 'Женский' },
  systemVoice: { en: 'The browser chooses the voice.', pt: 'O navegador escolhe a voz.', ru: 'Голос выбирает браузер.' },
  noVoice: { en: 'No voice for this language.', pt: 'Não há voz para este idioma.', ru: 'Нет голоса для этого языка.' },
  readAloud: { en: 'Read aloud', pt: 'Ler em voz alta', ru: 'Прочитать вслух' },
  stopReading: { en: 'Stop reading', pt: 'Parar a leitura', ru: 'Остановить чтение' },
  readFailed: { en: 'Could not read aloud. Try again.', pt: 'Não foi possível ler em voz alta. Tente de novo.', ru: 'Не удалось прочитать вслух. Попробуйте ещё раз.' },
  today: { en: 'Today', pt: 'Hoje', ru: 'Сегодня' },
  source: { en: 'How we know', pt: 'Como sabemos', ru: 'Откуда знаем' },
  about: { en: '{name}: more about it', pt: '{name}: saber mais', ru: '{name}: справка' },
  close: { en: 'Close', pt: 'Fechar', ru: 'Закрыть' },
  enlarge: { en: 'Enlarge the map', pt: 'Ampliar o mapa', ru: 'Увеличить карту' },
  credits: {
    en: 'Map data © OpenStreetMap contributors (ODbL), by OpenFreeMap and OpenMapTiles. Heights: Terrain Tiles, Mapzen and its sources; Direção-Geral do Território, LiDAR 2024, through Mapterhorn (CC BY 4.0). Blocks of 1660–1934 also after the town plan of about 1880, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Present-day roofs, courtyards and trees estimated from LiDAR 2024 (Portugal 3D), OrtoSat 2023 and orthophotos from 2021 and 2025 by Direção-Geral do Território (DGT), CC BY 4.0.',
    pt: 'Dados do mapa © contribuidores do OpenStreetMap (ODbL), por OpenFreeMap e OpenMapTiles. Altitudes: Terrain Tiles, Mapzen e as suas fontes; Direção-Geral do Território, LiDAR 2024, via Mapterhorn (CC BY 4.0). Quarteirões de 1660–1934 também segundo a planta da cidade de cerca de 1880, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Edifícios, pátios e árvores atuais estimados a partir dos dados LiDAR de 2024 (Portugal 3D), da OrtoSat 2023 e dos ortofotos de 2021 e 2025 da Direção-Geral do Território (DGT), CC BY 4.0.',
    ru: 'Данные карты © участники OpenStreetMap (ODbL), через OpenFreeMap и OpenMapTiles. Высоты: Terrain Tiles, Mapzen и его источники; Direção-Geral do Território, LiDAR 2024, через Mapterhorn (CC BY 4.0). Кварталы 1660–1934 годов также по плану города около 1880 года, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Высоты крыш, дворы и деревья современного города оценены по LiDAR 2024 (Portugal 3D), OrtoSat 2023 и ортофотоснимкам 2021 и 2025 годов Direção-Geral do Território (DGT), CC BY 4.0.',
  },
  making: { en: 'Getting ready: {year}', pt: 'Em preparação: {year}', ru: 'Готовится: {year}' },
  blind: { en: 'This town is drawn in 3D with WebGL 2, and the browser does not offer it. Turn on hardware acceleration in its settings or open the page in another browser.', pt: 'Esta cidade é desenhada em 3D com WebGL 2, que o navegador não oferece. Ative a aceleração por hardware nas definições ou abra a página noutro navegador.', ru: 'Город рисуется в 3D через WebGL 2, а браузер его не даёт. Включите аппаратное ускорение в настройках или откройте страницу в другом браузере.' },
  lost: { en: 'The story of this place did not load. Click its name again.', pt: 'Não foi possível carregar a história deste lugar. Clique de novo no nome.', ru: 'Рассказ об этом месте не загрузился. Нажмите на название ещё раз.' },
  missed: { en: 'Did not load: {year}', pt: 'Não foi possível carregar: {year}', ru: 'Не загрузилось: {year}' },
  years: { en: 'Years', pt: 'Anos', ru: 'Годы' },
  year: { en: 'about {year}', pt: 'c. {year}', ru: 'ок. {year}' },
  now: { en: 'today', pt: 'hoje', ru: 'сегодня' },
  settings: { en: 'Settings', pt: 'Definições', ru: 'Настройки' },
  theme: { en: 'Theme', pt: 'Tema', ru: 'Тема' }, light: { en: 'Light', pt: 'Claro', ru: 'Светлая' }, dark: { en: 'Dark', pt: 'Escuro', ru: 'Тёмная' },
  fold: { en: 'Hide the text', pt: 'Ocultar o texto', ru: 'Свернуть текст' }, unfold: { en: 'Show the text', pt: 'Mostrar o texto', ru: 'Развернуть текст' },
  certain: { en: 'What is certain here', pt: 'O que aqui é certo', ru: 'Что здесь достоверно' },
  language: { en: 'Language', pt: 'Idioma', ru: 'Язык' },
  ages: { en: 'Age of the houses', pt: 'Idade das casas', ru: 'Возраст домов' },
  reliability: { en: 'Reliability', pt: 'Fiabilidade', ru: 'Надёжность' },
  hideMarkers: { en: 'Hide markers', pt: 'Ocultar marcadores', ru: 'Скрыть метки' },
  showMarkers: { en: 'Show markers', pt: 'Mostrar marcadores', ru: 'Показать метки' },
  hourFace: { en: 'Time {hour}', pt: 'Hora {hour}', ru: 'Время {hour}' },
} satisfies Record<string, Text>;

/** What the keys and the mouse do (app/KeysPanel.tsx). */
export const CONTROLS: readonly { keys: Text; does: Text }[] = [
  { keys: { en: 'Click a name or a dot', pt: 'Clique num nome ou ponto', ru: 'Клик по названию или точке' }, does: { en: 'fly there', pt: 'voar até lá', ru: 'перелёт туда' } },
  { keys: { en: 'W, S or ↑, ↓', pt: 'W, S ou ↑, ↓', ru: 'W, S или ↑, ↓' }, does: { en: 'fly forward and back', pt: 'voar em frente e para trás', ru: 'лететь вперёд и назад' } },
  { keys: { en: 'W held', pt: 'W premido', ru: 'W зажата' }, does: { en: 'the mouse steers', pt: 'o rato dirige', ru: 'мышь подруливает' } },
  { keys: { en: 'A, D or ←, →', pt: 'A, D ou ←, →', ru: 'A, D или ←, →' }, does: { en: 'turn', pt: 'virar', ru: 'поворот' } },
  { keys: { en: 'Hold left button or wheel', pt: 'Botão esquerdo ou roda premidos', ru: 'Зажать ЛКМ или колесо' }, does: { en: 'drag to look around', pt: 'arrastar para olhar em volta', ru: 'вести мышь, чтобы осмотреться на месте' } },
  { keys: { en: 'Wheel or E, Q', pt: 'Roda ou E, Q', ru: 'Колесо или E, Q' }, does: { en: 'up and down', pt: 'subir e descer', ru: 'выше и ниже' } },
  { keys: { en: 'Hold Shift', pt: 'Shift premido', ru: 'Зажать Shift' }, does: { en: 'faster', pt: 'mais depressa', ru: 'быстрее' } },
  { keys: { en: 'T or Shift+T', pt: 'T ou Shift+T', ru: 'T или Shift+T' }, does: { en: 'an hour later, an hour earlier (now {hour})', pt: 'mais uma hora, uma hora antes (agora {hour})', ru: 'на час вперёд, на час назад (сейчас {hour})' } },
  { keys: { en: '1–9, 0 or [, ]', pt: '1–9, 0 ou [, ]', ru: '1–9, 0 или [, ]' }, does: { en: 'change the year', pt: 'mudar de ano', ru: 'сменить год' } },
  { keys: { en: 'H', pt: 'H', ru: 'Клавиша H' }, does: { en: 'hide or show the entire interface', pt: 'ocultar ou mostrar toda a interface', ru: 'скрыть или показать весь интерфейс' } },
  { keys: { en: 'K or Esc', pt: 'K ou Esc', ru: 'K или Esc' }, does: { en: 'show or hide this panel', pt: 'mostrar ou ocultar este painel', ru: 'показать или скрыть эту панель' } },
];

/** The houses by their age (app/AgePanel.tsx). */
export const AGES = {
  until: { en: 'up to {to}', pt: 'até {to}', ru: 'до {to}' }, after: { en: 'since {from}', pt: 'desde {from}', ru: 'с {from}' },
  undated: { en: 'year unknown', pt: 'ano desconhecido', ru: 'год неизвестен' },
  house: { en: 'This house', pt: 'Esta casa', ru: 'Этот дом' }, likely: { en: 'Most likely about {year}', pt: 'Provavelmente c. {year}', ru: 'Вероятнее всего, около {year}' },
  over: { en: 'By the census, made over in {from}–{to}.', pt: 'Segundo os censos, renovada em {from}–{to}.', ru: 'По переписи, перестроен в {from}–{to}.' },
  grades: {
    A: { en: 'The year is documented.', pt: 'O ano está documentado.', ru: 'Год известен из источников.' },
    B: { en: 'By old plans, air photographs or the date of its street or estate.', pt: 'Por plantas antigas, fotografias aéreas ou a data da rua ou do bairro.', ru: 'По старым планам, аэрофотоснимкам или году застройки улицы.' },
    C: { en: 'An estimate: the census says how many houses of each age stand in this block.', pt: 'Estimativa: os censos dizem quantas casas de cada época há neste quarteirão.', ru: 'Оценка: перепись говорит, сколько домов каждой эпохи в этом квартале.' },
    D: { en: 'An estimate by the houses next to it.', pt: 'Estimativa pelas casas vizinhas.', ru: 'Оценка по соседним домам.' },
    E: { en: 'An estimate by its size and look.', pt: 'Estimativa pelo tamanho e aspeto.', ru: 'Оценка по размеру и виду.' },
  },
  note: {
    en: 'Click an epoch to see it alone, click a house for its years. Most years are estimates, good for a quarter as a whole. Sources: census 2011 and 2021, INE, and air photographs, DGT (CC BY 4.0); old plans.',
    pt: 'Clique numa época para a ver sozinha, ou numa casa para saber os seus anos. A maioria dos anos é uma estimativa, válida para o bairro no seu conjunto. Fontes: Censos 2011 e 2021, INE, e fotografias aéreas, DGT (CC BY 4.0); plantas antigas.',
    ru: 'Нажмите на эпоху, чтобы увидеть только её, или на дом, чтобы узнать его годы. Большинство лет оценочные: они верны для квартала в целом. Источники: переписи 2011 и 2021 годов, INE, и аэрофотоснимки, DGT (CC BY 4.0); старые планы.',
  },
} satisfies Record<string, Text | Record<string, Text>>;

/** The story of a place (app/PlaceCard.tsx). */
export const CARD = {
  bc: { en: '{year} BC', pt: '{year} a. C.', ru: '{year} до н. э.' }, about: { en: 'about', pt: 'cerca de', ru: 'около' }, unknown: { en: 'years unknown', pt: 'datas desconhecidas', ru: 'годы неизвестны' },
  been: { en: 'What happened', pt: 'O que aconteceu', ru: 'Что было' }, beenBy: { en: 'By the year {year}', pt: 'Até ao ano {year}', ru: 'К {year} году' }, ahead: { en: 'What came later', pt: 'O que veio depois', ru: 'Что было дальше' },
  owner: { en: 'Owner in {year}', pt: 'Proprietário em {year}', ru: 'Владелец в {year} году' }, owners: { en: 'All its owners', pt: 'Todos os proprietários', ru: 'Все владельцы' },
  best: { en: 'Its best years, {from}–{to}', pt: 'Os melhores anos, {from}–{to}', ru: 'Лучшие годы, {from}–{to}' }, tales: { en: 'Stories', pt: 'Histórias', ru: 'Истории' },
  told: { en: 'The whole story', pt: 'A história completa', ru: 'Вся история' }, more: { en: 'Tell me more', pt: 'Contar mais', ru: 'Рассказать подробнее' }, sources: { en: 'Sources', pt: 'Fontes', ru: 'Источники' },
  patron: { en: 'for {who}', pt: 'para {who}', ru: 'для: {who}' }, master: { en: 'by {who}', pt: 'por {who}', ru: 'мастер: {who}' },
  state: {
    before: { en: 'Not built yet', pt: 'Ainda não existe', ru: 'Ещё не построено' }, stands: { en: 'Standing', pt: 'Existe', ru: 'Стоит' }, gone: { en: 'No longer there', pt: 'Já não existe', ru: 'Не сохранилось' },
    whole: { en: 'Still standing', pt: 'Ainda existe', ru: 'Стоит до сих пор' }, altered: { en: 'Still standing, much altered', pt: 'Ainda existe, muito alterado', ru: 'Стоит, но сильно перестроено' }, part: { en: 'A part of it is left', pt: 'Resta uma parte', ru: 'Уцелела часть' }, ruin: { en: 'In ruins', pt: 'Em ruínas', ru: 'Руины' },
  },
  sure: {
    document: { en: 'From documents', pt: 'Documentado', ru: 'По документам' }, scholar: { en: "A scholar's view", pt: 'Opinião de um estudioso', ru: 'Мнение учёного' }, press: { en: 'From the press or a local writer', pt: 'Da imprensa ou de um autor local', ru: 'Из газеты или от краеведа' },
    legend: { en: 'A legend', pt: 'Lenda', ru: 'Предание' }, guess: { en: 'Our guess', pt: 'Suposição nossa', ru: 'Наша догадка' },
  },
} satisfies Record<string, Text | Record<string, Text>>;

export const RELIABILITY = {
  houses: { en: 'Ordinary houses', pt: 'Casas comuns', ru: 'Рядовые дома' },
  known: { en: 'Confirmed', pt: 'Confirmadas', ru: 'Подтверждённые' },
  restored: { en: 'Indirect evidence', pt: 'Indícios indiretos', ru: 'По косвенным данным' },
  guess: { en: 'Imagined', pt: 'Imaginadas', ru: 'Воображаемые' },
  note: {
    en: 'Did a building stand here that year? Click a house to see the evidence. Its appearance may have differed.',
    pt: 'Existia aqui um edifício nesse ano? Clique numa casa para ver os indícios. O aspeto podia ser diferente.',
    ru: 'Стояло ли здесь здание в этом году? Нажмите на дом, чтобы узнать, на чём основана оценка. Облик мог быть другим.',
  },
} satisfies Record<string, Text>;

export const EVIDENCE = {
  ...AGES.grades,
  known: { en: 'The site is confirmed in the inventory.', pt: 'O inventário confirma o local.', ru: 'Место подтверждено в описи дома.' },
  restored: { en: 'The site was inferred from the inventory.', pt: 'O local foi reconstituído a partir do inventário.', ru: 'Место восстановлено по материалам описи.' },
  guess: { en: 'The inventory marks the site or building type as hypothetical.', pt: 'O inventário indica uma hipótese para o local ou o tipo de edifício.', ru: 'В описи место или тип дома отмечены как гипотеза.' },
  map: { en: 'The house appears on the modern map.', pt: 'A casa consta do mapa atual.', ru: 'Дом есть на современной карте.' },
  plan: { en: 'A plan or photograph from this period or earlier shows a building here.', pt: 'Uma planta ou fotografia desta época ou anterior mostra uma construção aqui.', ru: 'Застройка участка видна на плане или снимке этого времени либо более раннем.' },
  later: { en: 'The plot comes from a later house.', pt: 'Usou-se o lote de uma casa posterior.', ru: 'За основу взят участок более позднего дома.' },
  block: { en: 'A plan from around 1880 shows a built-up block here. The individual house is uncertain.', pt: 'Uma planta de cerca de 1880 mostra o quarteirão edificado. A casa individual é incerta.', ru: 'На плане около 1880 года здесь застроенный квартал. Отдельный дом предположителен.' },
  rule: { en: 'The house follows local building patterns. We have no direct evidence for it here.', pt: 'A casa segue o padrão da época. Não há confirmação da sua presença aqui.', ru: 'Дом размещён по правилам застройки эпохи. Отдельного подтверждения для него нет.' },
} satisfies Record<Evidence, Text>;

/** How well the place of a thing is known. */
export const TRUST: Record<Trust, Text> = {
  known: { en: 'Location known', pt: 'Local conhecido', ru: 'Место известно' },
  restored: { en: 'Location reconstructed', pt: 'Local reconstituído', ru: 'Место восстановлено' },
  guess: { en: 'Location is a guess', pt: 'Local conjetural', ru: 'Место предположено' },
};

export const VIEW_NAMES: Record<string, Text> = {
  hill: { en: 'From the hill', pt: 'Da colina', ru: 'С холма' },
  river: { en: 'By the river', pt: 'Junto ao rio', ru: 'У реки' },
  farBank: { en: 'From the far bank', pt: 'Da outra margem', ru: 'С того берега' },
  high: { en: 'From above', pt: 'Do alto', ru: 'С высоты' },
  solum: { en: 'Above Solum', pt: 'Sobre o Solum', ru: 'Над Солумом' },
  olivaisChurch: { en: 'Below the church of Olivais', pt: 'Junto à igreja dos Olivais', ru: 'У церкви в Оливайше' },
};

/**
 * Of a point on the timeline: its name, what to know about what is shown, and the story told on coming to it: the time,
 * and what has changed since the point before (of the first one, how it began).
 */
export const SNAPSHOT_TEXT: Record<string, { name: Text; note: Text; story: { when: Text; text: Text } }> = {
  aeminium: {
    name: { en: 'Aeminium, about AD 100', pt: 'Aeminium, cerca do ano 100', ru: 'Аеминиум, около 100 года' },
    note: {
      en: 'No town yet. The hills and the river are as they are today. The kinds of trees are known from charcoal dug up at Conimbriga; where they stood is a guess.',
      pt: 'Ainda sem cidade. As colinas e o rio são os de hoje. As espécies de árvores conhecem-se pelos carvões das escavações de Conimbriga; os lugares onde cresciam são uma suposição.',
      ru: 'Пока без города. Холмы и река сегодняшние. Породы деревьев известны по углям из раскопок Конимбриги, а где они росли, предположено.',
    },
    story: {
      when: { en: '1st century', pt: 'Século I', ru: 'I век' },
      text: {
        en: 'Aeminium is a Roman town on a hill above the Mondego, by the road from Olisipo (Lisbon) to Bracara (Braga). Under Augustus it was given its forum; half a century later the forum was built anew, larger. An aqueduct brings the water.',
        pt: 'Aeminium é uma cidade romana numa colina sobre o Mondego, junto à estrada de Olisipo (Lisboa) para Bracara (Braga). No tempo de Augusto recebeu o fórum; meio século depois, o fórum foi refeito, maior. A água chega por um aqueduto.',
        ru: 'Аеминиум, римский город на холме над Мондегу, стоит у дороги из Олисипо (Лиссабон) в Бракару (Брага). При Августе здесь построили форум, а полвека спустя возвели его заново, просторнее. Воду приводит акведук.',
      },
    },
  },
};

/** Of a named place: what it was, and what is left of it and where to see it. */
export const PLACE_TEXT: Record<string, { name: Text; about: Text; today: Text }> = {
  forum: {
    name: { en: 'Site of the forum', pt: 'Local do fórum', ru: 'Место форума' },
    about: {
      en: 'The main square of Aeminium stood here, with its porticoes and basilica. The slope is steep, so the square was raised on two storeys of vaulted galleries. The first forum was built under Augustus and rebuilt from scratch under Claudius and Nero.',
      pt: 'Aqui ficava a praça principal de Aeminium, com os seus pórticos e a basílica. A encosta é íngreme, por isso a praça assentava em dois pisos de galerias abobadadas. O primeiro fórum é do tempo de Augusto e foi refeito por completo com Cláudio e Nero.',
      ru: 'Здесь стояла главная площадь Аеминиума с портиками и базиликой. Склон крутой, поэтому её подняли на двух этажах сводчатых галерей. Первый форум построили при Августе, а при Клавдии и Нероне возвели заново.',
    },
    today: {
      en: 'The galleries survive. You can walk through them under the Machado de Castro National Museum.',
      pt: 'As galerias conservam-se. Podem percorrer-se sob o Museu Nacional de Machado de Castro.',
      ru: 'Галереи целы. По ним можно пройти под Национальным музеем Машаду де Каштру.',
    },
  },
  mondego: {
    name: { en: 'Mondego', pt: 'Mondego', ru: 'Мондегу' },
    about: {
      en: 'The Romans called the river Munda. Above the town it is squeezed between hills. Below, a wide, quiet estuary with side channels still began here in the 11th century; it has silted up since.',
      pt: 'Os Romanos chamavam Munda ao rio. A montante da cidade corre apertado entre montes. A jusante, ainda no século XI, começava um largo estuário de águas calmas, com esteiros, que depois se assoreou.',
      ru: 'Римляне звали реку Мунда. Выше города она зажата горами. Ниже ещё в XI веке начинался широкий тихий эстуарий с рукавами, который потом занесло.',
    },
    today: {
      en: 'The course shown is today’s. The ancient bank has not been reconstructed yet, and the river may have been wider or narrower.',
      pt: 'O leito mostrado é o de hoje. A margem antiga ainda não foi reconstituída, e o rio podia ser mais largo ou mais estreito.',
      ru: 'Русло показано сегодняшнее. Древний берег ещё не восстановлен, и река могла быть другой ширины.',
    },
  },
};

/** Of a map: what it is called, and who made it, when and from what. */
export const SHEET_TEXT: Record<string, { name: Text; made: Text }> = {
  aeminium: {
    name: { en: 'Map of this reconstruction', pt: 'Mapa desta reconstituição', ru: 'Карта этой реконструкции' },
    made: {
      en: 'No map of the Roman town survives, so this one was drawn for the app from the same data as the landscape. The relief and the course of the river are today’s, without the weir and the bridges. The site of the forum is known from excavations. Where the woods, fields and marshes lay is a guess.',
      pt: 'Não se conserva nenhum mapa da cidade romana; este foi desenhado para a aplicação a partir dos mesmos dados da paisagem. O relevo e o curso do rio são os de hoje, sem o açude nem as pontes. O local do fórum é conhecido pelas escavações. A posição dos bosques, dos campos e dos pauis é uma suposição.',
      ru: 'Карт римского города не сохранилось, поэтому эта нарисована для приложения по тем же данным, что и земля вокруг. Рельеф и русло реки сегодняшние, без плотины и мостов. Место форума известно по раскопкам. Где лежали леса, поля и болота, предположено.',
    },
  },
};

/** … of any year, building and map; what has no words yet is called by its number or its id. */
const plain = (word: string): Text => ({ en: word, pt: word, ru: word });
export const yearText = (id: string, year: number) => YEAR_TEXT[id] ?? SNAPSHOT_TEXT[id] ?? { name: plain(`Coimbra, ${year}`), note: plain(''), story: { when: plain(String(year)), text: plain('') } };
/** "Coimbra, 1185" in two: the town, and when. */
export const townAndTime = (name: string): [town: string, time: string] => { const [, town, time] = /^(\S+?),?\s+(.+)$/.exec(name) ?? [, name, '']; return [town!, time!]; };
export const placeText = (id: string): { name: Text; about: Text; today: Text } => PLACES_TEXT[id] ?? PLACE_TEXT[id] ?? { name: plain(id), about: plain(''), today: plain('') };
export const sheetText = (id: string) => SHEET_NOTE[id] ?? SHEET_TEXT[id] ?? SHEET_TEXT.aeminium;

export const say = (text: Text, lang: Lang, values: Record<string, string | number> = {}) =>
  Object.entries(values).reduce((line, [key, value]) => line.split(`{${key}}`).join(String(value)), text[lang]);
