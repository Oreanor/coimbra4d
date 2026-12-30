export { SHEET_NOTE, YEAR_TEXT } from '../../lib/town/yearTexts.ts';
export { PLACES_TEXT } from '../../lib/town/placeTexts.ts';

type Text = import('../../src/i18n/languages.ts').Localized;

export const fallbackHeading = (year: number) => `Coimbra, ${year}`;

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
