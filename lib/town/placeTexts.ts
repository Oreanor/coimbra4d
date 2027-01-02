
type Text = import('../../src/i18n/languages.ts').Localized;
// The same chapel in several states: one set of words for all of them.
const SANTA_COMBA = {
  name: { en: 'Chapel of Santa Comba', pt: 'Ermida de Santa Comba', ru: 'Часовня Святой Комбы' },
  about: {
    en: 'The chapel was made anew about 1612 on the spot where legend has the girl Comba killed. Pilgrims rested in its porch on columns. The little belfry with two arches came in the 18th century. About 1925 the state sold the chapel to private people.',
    pt: 'A capela foi refeita por volta de 1612 no sítio onde a lenda põe a morte da jovem Comba. Os romeiros descansavam no alpendre de colunas. O pequeno campanário de dois arcos é do século XVIII. Por volta de 1925 o Estado vendeu-a a particulares.',
    ru: 'Часовню отстроили около 1612 года там, где, по легенде, убили девушку Комбу. Паломники отдыхали на крыльце с колоннами. Маленькая звонница с двумя арками появилась в XVIII веке. Около 1925 года государство продало часовню частным лицам.',
  },
  today: {
    en: 'Empty and shut, among the medical faculties. Of the porch only the platform and two half columns are left. One can walk up to it.',
    pt: 'Vazia e fechada, entre as faculdades de saúde. Do alpendre restam só a plataforma e duas meias colunas. Pode-se chegar até ela.',
    ru: 'Пустая и запертая, среди медицинских факультетов. От крыльца остались площадка и две полуколонны. К часовне можно подойти.',
  },
}, SAO_SEBASTIAO = {
  name: { en: 'Chapel of São Sebastião', pt: 'Capela de São Sebastião', ru: 'Часовня Святого Себастьяна' },
  about: {
    en: 'A small chapel of the 16th century in the village of Olivais. People prayed to Saint Sebastian against the plague. Its year and its builder are not known. For the years before 2012 no picture was found, so its older look is a guess after the present one.',
    pt: 'Pequena capela do século XVI na aldeia dos Olivais. A São Sebastião rezava-se contra a peste. Não se conhece o ano nem quem a fez. De antes de 2012 não se achou nenhuma imagem, e o aspeto antigo é uma suposição a partir do atual.',
    ru: 'Маленькая часовня XVI века в деревне Оливайш. Святому Себастьяну молились об избавлении от чумы. Год и строитель неизвестны. Снимков старше 2012 года не нашлось, поэтому прежний вид угадан по нынешнему.',
  },
  today: {
    en: 'Whole and cared for, at the top of twenty steps on the Largo de São Sebastião.',
    pt: 'Inteira e cuidada, no cimo de vinte degraus, no Largo de São Sebastião.',
    ru: 'Цела и ухожена, стоит над двадцатью ступенями на площади Сан-Себаштьян.',
  },
}, SAO_ROMAO = {
  name: { en: 'Chapel of São Romão', pt: 'Capela de São Romão', ru: 'Часовня Святого Романа' },
  about: {
    en: 'A round chapel for one farm, made in the 18th century. Round ones are rare here. The farm later belonged to the marquises of Pomares, and the chapel leaned on their house. Inside stood a village-made Saint Romanus with a palm and a knife. In 1947 it was already falling into ruin. How the house looked is a guess.',
    pt: 'Capela redonda de uma quinta, feita no século XVIII. Aqui são raras as redondas. A quinta foi depois dos marqueses de Pomares, e a capela encostava-se à casa. Lá dentro estava um São Romão de mão popular, com palma e cutelo. Em 1947 já se arruinava. O aspeto da casa é uma suposição.',
    ru: 'Круглая часовня одного имения, построена в XVIII веке. Круглые здесь редкость. Имение позже принадлежало маркизам де Помареш, часовня примыкала к их дому. Внутри стоял святой Роман простой деревенской работы, с пальмовой ветвью и ножом. В 1947 году она уже разрушалась. Вид дома угадан.',
  },
  today: {
    en: 'The chapel is shut, on a green island between the roads. A photograph of 2017 and one from the air of 2025 show it whole. Of the house only rough walls are left.',
    pt: 'Está fechada, num canteiro entre as estradas. Uma fotografia de 2017 e outra aérea de 2025 mostram-na inteira. Da casa só restam paredes toscas.',
    ru: 'Стоит запертая на зелёном островке между дорогами. На фото 2017 года и на аэроснимке 2025 года она цела. От дома остались только грубые стены.',
  },
};
/**
 * Of a building with a sign, by its id (data/monuments.json): what it is called, what it was, what is left of it today and where to see it.
 * The same words serve every year the volume stands in, so they tell of it as a whole. What is made up says so here, for the mark under the
 * name speaks of its place alone. Facts: the sources of monuments.json and sites/coimbra-timeline (library, castle/annals.json).
 */
export const PLACES_TEXT: Record<string, { name: Text; about: Text; today: Text }> = {
  'ponte-de-agua-de-maias-1864': {
    name: { en: 'Station Road Bridge', pt: 'Ponte da Estrada da Estação', ru: 'Мост дороги к вокзалу' },
    about: {
      en: 'The old bridge of Água de Maias was carried on in a straight line from its first bend to the railway station, and made wider and higher. Later the tram to the station ran over it. In 1880 the two old bends could still be seen beside it.',
      pt: 'A velha ponte de Água de Maias foi prolongada a direito desde a primeira volta até à estação, e ficou mais larga e mais alta. Mais tarde passou aqui o eléctrico da estação. Em 1880 ainda se viam ao lado as duas voltas antigas.',
      ru: 'Старый мост Агуа-де-Майаш продолжили по прямой от первого поворота до вокзала, расширили и подняли. Позже по нему к вокзалу ходил трамвай. В 1880 году рядом ещё были видны два прежних поворота.',
    },
    today: {
      en: 'The ground around was raised for a new avenue, and now the roundabout of Casa do Sal covers the place. Nobody knows whether anything is left below.',
      pt: 'O terreno em volta foi alteado para uma avenida nova, e hoje o lugar fica sob a rotunda da Casa do Sal. Não se sabe se resta alguma coisa por baixo.',
      ru: 'Землю вокруг подняли под новый проспект, и теперь здесь развязка Каза-ду-Сал. Неизвестно, осталось ли что-нибудь под ней.',
    },
  },
  'ponte-de-agua-de-maias': {
    name: { en: 'Água de Maias Bridge', pt: 'Ponte de Água de Maias', ru: 'Мост Агуа-де-Майаш' },
    about: {
      en: 'Here the road to Porto crossed the brook of Coselhas. A man who saw it in 1732 wrote that almost the whole of this stretch was bridge, with parapets on both sides. It made two bends and led to a house painted over an arch.',
      pt: 'Aqui a estrada do Porto passava a ribeira de Coselhas. Quem a viu em 1732 escreveu que quase todo este troço era ponte, com guardas dos dois lados. Fazia duas voltas e ia dar a um arco pintado entre duas casas.',
      ru: 'Здесь дорога на Порту переходила ручей Козельяш. Видевший мост в 1732 году писал, что почти весь этот отрезок дороги был мостом с перилами по обеим сторонам. Он дважды поворачивал и подходил к расписной арке между домами.',
    },
    today: {
      en: 'The old bridge was made longer, wider and higher for the road to the railway station. Now the roundabout of Casa do Sal covers the place, and nobody knows whether anything is left below.',
      pt: 'A ponte velha foi prolongada, alargada e alteada para a estrada da estação. Hoje o lugar fica sob a rotunda da Casa do Sal, e não se sabe se resta alguma coisa por baixo.',
      ru: 'Старый мост удлинили, расширили и подняли ради дороги к вокзалу. Теперь на этом месте развязка Каза-ду-Сал, и неизвестно, осталось ли что-нибудь под ней.',
    },
  },
  'ermida-do-espirito-santo': {
    name: { en: 'Holy Spirit Chapel, Olivais', pt: 'Ermida do Espírito Santo', ru: 'Часовня Святого Духа в Оливайше' },
    about: {
      en: 'A plain country chapel in a wooded valley, with a spring inside. Over the door stood the arms of King Fernando and of his queen, Leonor Teles. At Whitsun the canons walked here from the cathedral, singing, and the villages came to dance.',
      pt: 'Uma ermida simples num vale arborizado, com uma fonte lá dentro. Sobre a porta estavam as armas de D. Fernando e da rainha D. Leonor Teles. Pelo Pentecostes vinham da Sé os cónegos a cantar, e as aldeias vinham dançar.',
      ru: 'Простая сельская часовня в лесистой долине, внутри неё бил родник. Над дверью были гербы короля Фернанду и королевы Леонор Телеш. На Троицу сюда с пением шли из собора каноники, а жители деревень приходили танцевать.',
    },
    today: {
      en: 'The state sold it about 1912 and it became a house. A man who lived there wrote that part of a stone arch and the old floor are still inside.',
      pt: 'O Estado vendeu-a por volta de 1912 e foi adaptada a habitação. Um antigo morador escreveu que lá dentro ainda há parte de um arco de pedra e o chão original.',
      ru: 'Около 1912 года государство продало её, и она стала жилым домом. Бывший жилец писал, что внутри ещё целы часть каменной арки и старый пол.',
    },
  },
  'quinta-da-varzea-farm': {
    name: { en: 'Farm of the Várzea', pt: 'Quinta da Várzea', ru: 'Усадьба Варзеа' },
    about: {
      en: 'A farm on flat land that the river could cover. In 1285 a bishop let the nuns of Santa Ana move here, because their house by the bridge kept filling with water. The house and barn shown here are a guess.',
      pt: 'Uma quinta em terra plana, que o rio podia cobrir. Em 1285 um bispo deixou vir para cá as freiras de Santa Ana, porque a casa delas, junto à ponte, se enchia de água. A casa e o celeiro que aqui se veem são imaginados.',
      ru: 'Усадьба на ровной земле, которую могла накрыть река. В 1285 году епископ позволил перебраться сюда монахиням Санта-Аны: их дом у моста всё время заливало. Дом и амбар показаны здесь предположительно.',
    },
    today: {
      en: 'Nothing of it is known to be left. A long house of the eighteenth century stands on the spot.',
      pt: 'Não se sabe que reste alguma coisa. No lugar está uma casa comprida do século XVIII.',
      ru: 'От неё, насколько известно, ничего не осталось. На этом месте стоит длинный дом восемнадцатого века.',
    },
  },
  'quinta-da-varzea': {
    name: { en: 'House of the Várzea', pt: 'Casa da Várzea', ru: 'Дом усадьбы Варзеа' },
    about: {
      en: 'The long house of a noble farm on the flat left bank, with thirteen windows to the road and a balcony at each. In 1735 Aires de Sá e Melo, later a minister of Queen Maria I, married the daughter of the house in its chapel. The farm itself is named in 1285.',
      pt: 'A casa comprida de uma quinta fidalga na margem baixa, com treze janelas para a estrada, cada uma com a sua varanda. Em 1735 Aires de Sá e Melo, mais tarde ministro de D. Maria I, casou na capela com a filha da casa. A quinta já aparece em 1285.',
      ru: 'Длинный дом дворянской усадьбы на низком левом берегу: тринадцать окон на дорогу, и при каждом балкон. В 1735 году в здешней часовне Айреш де Са-и-Мелу, будущий министр королевы Марии I, обвенчался с дочерью хозяев. Саму усадьбу называют уже в 1285 году.',
    },
    today: {
      en: 'It still stands by the road of Lages, empty. The lower windows are walled up, and part of the west wing has lost its roof.',
      pt: 'Continua à beira da estrada das Lages, vazia. As janelas de baixo estão tapadas, e parte da ala poente perdeu o telhado.',
      ru: 'Дом и сейчас стоит у дороги на Лажеш, пустой. Нижние окна заложены, часть западного крыла осталась без крыши.',
    },
  },
  'fonte-do-castanheiro': {
    name: { en: 'Fountain of the Chestnut Tree', pt: 'Fonte do Castanheiro', ru: 'Источник Каштана' },
    about: {
      en: 'A spring under the royal arms, rebuilt in 1701, as the words on the stone say. Thirty-five steps lead down to it. People sent out from the city for its water, and on the night of São João dancers came here before sunrise.',
      pt: 'Uma nascente sob as armas reais, reformada em 1701, como diz a pedra. Trinta e cinco degraus descem até ela. Da cidade mandava-se buscar aqui água, e na noite de São João vinham os ranchos antes de nascer o sol.',
      ru: 'Родник под королевским гербом, перестроен в 1701 году, как сказано на камне. К нему ведут тридцать пять ступеней. Сюда посылали из города за водой, а в ночь на Святого Иоанна приходили перед рассветом танцоры.',
    },
    today: {
      en: 'It still stands at the foot of its stair, and in 2023 water ran from the spout.',
      pt: 'Continua ao fundo da sua escada, e em 2023 a bica corria.',
      ru: 'Он и сейчас стоит под своей лестницей, в 2023 году из него текла вода.',
    },
  },
  'fonte-da-madalena-horta': {
    name: { en: 'Fountain of the Magdalene', pt: 'Fonte da Madalena', ru: 'Фонтан Магдалины' },
    about: {
      en: 'A fountain of the kitchen garden of the canons of Santa Cruz, dated 1729. Its Latin verse compares the spring to the tears of Mary Magdalene. Where in the garden it stood is a guess.',
      pt: 'Uma fonte da horta dos cónegos de Santa Cruz, datada de 1729. O seu letreiro latino compara a nascente às lágrimas de Maria Madalena. O lugar que tinha na horta é uma suposição.',
      ru: 'Фонтан в огороде каноников Санта-Круш, на нём дата 1729. Латинская надпись сравнивает родник со слезами Марии Магдалины. Где именно в огороде он стоял, неизвестно, место предположительное.',
    },
    today: {
      en: 'In 1839 the water was given to the public and the fountain was later moved to a wall nearby, opposite the market of today.',
      pt: 'Em 1839 a água foi entregue ao público, e a fonte passou depois para um muro próximo, em frente do mercado atual.',
      ru: 'В 1839 году воду отдали горожанам, а фонтан потом перенесли к стене неподалёку, напротив нынешнего рынка.',
    },
  },
  'fonte-da-madalena-hospicio': {
    name: { en: 'Fountain of the Magdalene', pt: 'Fonte da Madalena', ru: 'Фонтан Магдалины' },
    about: {
      en: 'The fountain of 1729 from the garden of Santa Cruz, moved to the wall of the hospice’s ground after its water was given to the public in 1839. The year of the move is not known.',
      pt: 'A fonte de 1729 da horta de Santa Cruz, mudada para o muro da cerca do hospício depois de a água ser entregue ao público em 1839. Não se sabe o ano da mudança.',
      ru: 'Фонтан 1729 года из огорода Санта-Круш. Когда в 1839 году воду отдали горожанам, его перенесли к стене приюта. Год переноса неизвестен.',
    },
    today: {
      en: 'It is still in this wall, opposite the market, now under a turret of the school’s terrace. Its bowl lies under the pavement.',
      pt: 'Continua neste muro, em frente do mercado, agora debaixo de um torreão do terraço da escola. A taça está debaixo do passeio.',
      ru: 'Он до сих пор в этой стене, напротив рынка, теперь под башенкой школьной террасы. Чаша ушла под тротуар.',
    },
  },
  'fonte-da-madalena': {
    name: { en: 'Fountain of the Magdalene', pt: 'Fonte da Madalena', ru: 'Фонтан Магдалины' },
    about: {
      en: 'A fountain of the canons of Santa Cruz, dated 1729. Its Latin verse compares the spring to the tears of Mary Magdalene. It was moved here from their kitchen garden after 1839.',
      pt: 'Uma fonte dos cónegos de Santa Cruz, datada de 1729. O seu letreiro latino compara a nascente às lágrimas de Maria Madalena. Veio da horta do mosteiro depois de 1839.',
      ru: 'Фонтан каноников Санта-Круш с датой 1729. Латинская надпись сравнивает родник со слезами Марии Магдалины. Сюда его перенесли из монастырского огорода после 1839 года.',
    },
    today: {
      en: 'In the wall of Rua Olímpio Nicolau Rui Fernandes, opposite the market, under the turret of the school’s terrace. The bowl lies under the pavement.',
      pt: 'No muro da Rua Olímpio Nicolau Rui Fernandes, em frente do mercado, debaixo do torreão do terraço da escola. A taça está debaixo do passeio.',
      ru: 'В стене на улице Олимпиу Николау Руй Фернандеш, напротив рынка, под башенкой школьной террасы. Чаша ушла под тротуар.',
    },
  },
  'papa-joao-paulo-ii': {
    name: { en: 'Pope John Paul II', pt: 'Papa João Paulo II', ru: 'Папа Иоанн Павел II' },
    about: {
      en: 'John Paul II came to Coimbra on 15 May 1982. Cabral Antunes portrayed him with both hands raised in greeting. The municipality of Gouveia gave the granite pedestal. The monument was unveiled on 18 May 1985.',
      pt: 'João Paulo II visitou Coimbra a 15 de maio de 1982. Cabral Antunes representou o papa com as duas mãos erguidas em saudação. A Câmara Municipal de Gouveia ofereceu o pedestal de granito. O monumento foi inaugurado a 18 de maio de 1985.',
      ru: 'Иоанн Павел II посетил Коимбру 15 мая 1982 года. Скульптор Кабрал Антунеш изобразил Папу с поднятыми в приветствии руками. Гранитный постамент подарил город Говейя. Памятник открыли 18 мая 1985 года.',
    },
    today: {
      en: 'The bronze figure stands on the grass in the middle of the roundabout beside the aqueduct. The lower date on the pedestal is the day of the visit.',
      pt: 'A figura de bronze ergue-se no relvado da rotunda junto aos Arcos do Jardim. A data mais abaixo no pedestal assinala o dia da visita.',
      ru: 'Бронзовая фигура стоит на газоне посреди круговой развязки у акведука. Нижняя дата на постаменте напоминает о дне визита.',
    },
  },
  // ---- the river, in every year --------------------------------------------------
  mondego: {
    name: { en: 'Mondego', pt: 'Mondego', ru: 'Мондегу' },
    about: {
      en: 'The Romans called the river Munda. It has raised its own bed with sand and mud: the water at Coimbra now stands some fourteen metres higher than in Roman days. Streets, churches and convents of the low bank were buried one after another.',
      pt: 'Os Romanos chamavam Munda ao rio. Com areia e lodo foi alteando o próprio leito: em Coimbra, a água está hoje uns catorze metros mais alta do que no tempo dos Romanos. Ruas, igrejas e conventos da margem baixa foram ficando soterrados.',
      ru: 'Римляне звали реку Мунда. Песком и илом она подняла собственное русло: вода у Коимбры стоит теперь метров на четырнадцать выше, чем при римлянах. Улицы, церкви и монастыри на низком берегу одни за другими уходили под наносы.',
    },
    today: {
      en: 'Every year here has its own level of the river. Those of 1513 and 1872 are on record, the others are worked out between them. Where the banks ran in the early years is a guess.',
      pt: 'Aqui, cada ano tem o seu próprio nível do rio. Os de 1513 e 1872 estão registados, os outros foram calculados entre eles. O traçado das margens nos primeiros anos é uma suposição.',
      ru: 'Здесь у каждого года свой уровень реки. Для 1513 и 1872 годов он записан, остальные рассчитаны между ними. Где шли берега в ранние годы, предположено.',
    },
  },

  // ---- forum, bishop's palace, São João ------------------------------------------
  forum: {
    name: { en: 'Forum of Aeminium', pt: 'Fórum de Aeminium', ru: 'Форум Аеминиума' },
    about: {
      en: 'The main square of the Roman town, with its porticoes and basilica. The slope is steep, so the square was raised on two storeys of vaulted galleries. This is the second forum: the first, of Augustus’s day, was rebuilt from scratch under Claudius and Nero.',
      pt: 'A praça principal da cidade romana, com os seus pórticos e a basílica. A encosta é íngreme, por isso a praça assentava em dois pisos de galerias abobadadas. É o segundo fórum: o primeiro, do tempo de Augusto, foi refeito por completo com Cláudio e Nero.',
      ru: 'Главная площадь римского города с портиками и базиликой. Склон крутой, поэтому площадь подняли на двух этажах сводчатых галерей. Это второй форум: первый, времён Августа, при Клавдии и Нероне построили заново.',
    },
    today: {
      en: 'The galleries survive. You can walk through them under the Machado de Castro National Museum. What stood above them follows the archaeologists’ reconstruction.',
      pt: 'As galerias conservam-se. Podem percorrer-se sob o Museu Nacional de Machado de Castro. O que havia por cima segue a reconstituição dos arqueólogos.',
      ru: 'Галереи целы. По ним можно пройти под Национальным музеем Машаду де Каштру. То, что стояло над ними, показано по реконструкции археологов.',
    },
  },
  'forum-late': {
    name: {
      en: 'The old forum',
      pt: 'O antigo fórum',
      ru: 'Бывший форум',
    },
    about: {
      en: 'The fountain below the west wall filled with soil, stones and broken pottery. The latest sherds put the abandonment layer no earlier than the beginning of the 6th century. We have kept three arches and a lean-to above the galleries as a guess.',
      pt: 'A fonte ao pé da fachada poente encheu-se de terra, pedras e cerâmica. Os fragmentos mais recentes datam o abandono, no mínimo, do início do século VI. Os três arcos e o telheiro sobre as galerias são uma hipótese.',
      ru: 'У западного фасада нашли фонтан, заполненный грунтом, камнями и керамикой. Поздние черепки позволяют датировать слой запустения началом VI века или позже. Три арки и навес над галереями показаны предположительно.',
    },
    today: {
      en: 'The galleries survive under the Machado de Castro museum. The fountain was found in 2003.',
      pt: 'As galerias conservam-se sob o Museu Machado de Castro. A fonte foi descoberta em 2003.',
      ru: 'Галереи сохранились под музеем Машаду де Каштру. Фонтан нашли в 2003 году.',
    },
  },
  'church-late': {
    name: {
      en: 'A possible church',
      pt: 'Uma possível igreja',
      ru: 'Возможное место церкви',
    },
    about: {
      en: 'The bishops of Conimbriga moved to this hill, but the date is disputed. This study assumes a church by the 7th century. Its place near the later cathedral, its aisles and its timber roof are conjectural.',
      pt: 'Discute-se a data da mudança dos bispos de Conimbriga para esta colina. Admitimos uma igreja no século VII. A localização perto da futura sé, as naves e a cobertura de madeira são conjecturas.',
      ru: 'О времени переселения епископов из Конимбриги спорят. Здесь принята версия, что в VII веке у них уже была церковь на холме. Место рядом с будущим собором, три нефа и деревянные стропила условны.',
    },
    today: {
      en: 'The Romanesque Old Cathedral does not establish a plan for the earlier church.',
      pt: 'A Sé Velha românica não permite estabelecer a planta da igreja anterior.',
      ru: 'По романскому собору Се-Велья нельзя определить план ранней церкви.',
    },
  },
  'portico-late': {
    name: {
      en: 'Along the decumanus',
      pt: 'Junto ao decúmano',
      ru: 'У декумануса',
    },
    about: {
      en: 'Four pillar bases and a house front belong to the Roman street. Archaeologists found a layer of disuse or destruction dating after the 4th century. The small house behind the stumps is one possible reuse of the plot.',
      pt: 'Quatro bases de pilares e a frente de uma casa pertencem à rua romana. Identificou-se uma camada de abandono ou destruição posterior ao século IV. A casa por trás das bases é uma hipótese de reutilização do lote.',
      ru: 'Вдоль римской улицы нашли четыре основания столбов и фасад дома. Слой запустения или разрушения возник после IV века. Низкий дом за остатками портика показывает один из вариантов повторного использования участка.',
    },
    today: {
      en: 'The remains were found at Rua Borges Carneiro and Beco das Condeixeiras.',
      pt: 'Os vestígios surgiram na esquina da Rua Borges Carneiro com o Beco das Condeixeiras.',
      ru: 'Находки сделаны на углу Руа Боржеш Карнейру и Беку-даш-Кондейшейраш.',
    },
  },
  'domus-late': {
    name: {
      en: 'The courtyard house',
      pt: 'A casa de pátio',
      ru: 'Дом с внутренним двором',
    },
    about: {
      en: 'A Roman house once stood here. Low walls and a repaired wing illustrate a possible later use. The reused stones in the gate of the Islamic fortress cannot tell us the shape of any earlier stronghold.',
      pt: 'Aqui existiu uma casa romana. Os muros baixos e a ala reparada sugerem uma possível reutilização. As pedras reaproveitadas na porta da alcáçova islâmica não revelam a forma de uma fortificação anterior.',
      ru: 'Здесь стоял римский дом. Низкие стены и перекрытое крыло показывают возможное использование участка. Камни, вторично уложенные в ворота исламской цитадели, не дают плана более раннего укрепления.',
    },
    today: {
      en: 'The remains were excavated in the courtyard of the university.',
      pt: 'Os vestígios foram escavados no Pátio das Escolas.',
      ru: 'Остатки дома раскопаны во дворе университета.',
    },
  },
  'theatre-late': {
    name: {
      en: 'A possible theatre site',
      pt: 'Hipótese de teatro',
      ru: 'Предполагаемый театр',
    },
    about: {
      en: 'Mantas proposed a theatre from a curve in the street plan. If it stood here, a terrace and some of its retaining walls might have survived. No stands are known for this period.',
      pt: 'Mantas propôs um teatro a partir de uma curva da malha urbana. A ter existido aqui, poderiam subsistir um terraço e parte dos muros de suporte. Desconhece-se a existência de bancadas nesta época.',
      ru: 'Манташ предположил существование театра по изгибу квартала. Если он здесь стоял, могли остаться терраса и части подпорных стен. Сохранность трибун неизвестна.',
    },
    today: {
      en: 'The bend near Rua das Flores is a clue. The theatre has not been excavated.',
      pt: 'A curva junto à Rua das Flores é um indício. O teatro não foi escavado.',
      ru: 'Изгиб у Руа-даш-Флореш служит косвенным доводом. Театр при раскопках не найден.',
    },
  },
  'arena-late': {
    name: {
      en: 'A possible arena',
      pt: 'Hipótese de arena',
      ru: 'Возможное место арены',
    },
    about: {
      en: 'Alarcão suggested an amphitheatre from the shape of later plots. We have left a few lengths of wall along an open oval. Both the Roman building and the survival of those walls are guesses.',
      pt: 'Alarcão sugeriu um anfiteatro pela forma dos lotes posteriores. Deixámos troços de muro em volta de um espaço oval. São conjecturais tanto o edifício romano como a sobrevivência dos muros.',
      ru: 'По форме поздних участков Аларкан предположил здесь амфитеатр. Мы оставили открытый овал с несколькими отрезками стен. И римское здание, и сохранность его стен предположены.',
    },
    today: {
      en: 'No excavation has confirmed an arena by Rua da Matemática.',
      pt: 'Nenhuma escavação confirmou uma arena junto à Rua da Matemática.',
      ru: 'Раскопки пока не подтвердили наличие арены у Руа-да-Математика.',
    },
  },
  'store-late': {
    name: {
      en: 'A riverside store',
      pt: 'Armazém ribeirinho',
      ru: 'Склад у реки',
    },
    about: {
      en: 'The bridge and road make this a possible place to unload goods. We have retained part of the store proposed in the Roman model. Neither its site nor its use is known for this period.',
      pt: 'A ponte e a via sugerem um possível lugar de descarga. Mantivemos parte do armazém proposto no modelo romano. Desconhecem-se o local e o uso nesta época.',
      ru: 'У моста и дороги могли разгружать товары. В этой версии сохранилась часть склада из римской модели. Место и использование здания для этой эпохи неизвестны.',
    },
    today: {
      en: 'Much of the ancient riverbank now lies beneath later deposits.',
      pt: 'Grande parte da antiga margem está hoje coberta por depósitos posteriores.',
      ru: 'Значительная часть древнего берега скрыта под поздними наносами.',
    },
  },
  'forum-ruin': {
    name: { en: 'Ruins of the forum', pt: 'Ruínas do fórum', ru: 'Развалины форума' },
    about: {
      en: 'The galleries under the Roman forum survived. Compare the west front with 650. In this reconstruction only the footings of the three arches remain. The surviving height of the walls is unknown. A room in the south wing may have been used for storage.',
      pt: 'As galerias sob o fórum romano sobreviveram. Compare a fachada poente com a de 650. Nesta hipótese restam só as bases dos três arcos. Desconhece-se a altura das paredes nessa época. Uma sala na ala sul pode ter servido de armazém.',
      ru: 'Галереи под римским форумом сохранились. Сравните западный фасад с 650 годом. В нашей версии от трёх арок остались только основания. Высота уцелевших стен неизвестна. Помещение в южном крыле могло служить хранилищем.',
    },
    today: {
      en: 'In the 1080s the bishops set their palace on the galleries, and that saved them. They can be walked through under the Machado de Castro National Museum.',
      pt: 'Na década de 1080, os bispos assentaram o seu paço sobre as galerias, e isso salvou-as. Podem percorrer-se sob o Museu Nacional de Machado de Castro.',
      ru: 'В 1080-х годах епископы поставили на галереях свой дворец, и это их спасло. По ним можно пройти под Национальным музеем Машаду де Каштру.',
    },
  },
  'bishops-palace-old': {
    name: { en: 'Old bishop’s palace', pt: 'Antigo Paço Episcopal', ru: 'Старый дворец епископа' },
    about: {
      en: 'By the 12th century the bishops lived on top of the Roman galleries. It was no palace yet: a house along the north side, a church, and a wall with a gate of two horseshoe arches. The bishops bought more houses here in 1164; by 1416 there were stables and a mill on the south. The gate is known; heights and roofs are guesses.',
      pt: 'No século XII, os bispos já viviam por cima das galerias romanas. Ainda não era um palácio: uma casa ao longo do lado norte, uma igreja e um muro com uma porta de dois arcos em ferradura. Em 1164 os bispos compraram aqui mais casas; em 1416 havia a sul cavalariças e um moinho. A porta é conhecida; as alturas e os telhados são uma suposição.',
      ru: 'В XII веке епископы уже жили над римскими галереями. Это ещё не дворец: дом вдоль северной стороны, церковь и стена с воротами из двух подковообразных арок. В 1164 году епископы купили здесь ещё дома, а в 1416 году на юге были конюшни и мельница. Ворота известны, высота и крыши предположены.',
    },
    today: {
      en: 'The gate with the horseshoe arches still stands, outside the Machado de Castro National Museum. The palace that is now the museum was rebuilt about 1592.',
      pt: 'A porta dos arcos em ferradura ainda está de pé, do lado de fora do Museu Nacional de Machado de Castro. O paço que hoje é o museu foi reconstruído por volta de 1592.',
      ru: 'Ворота с подковообразными арками стоят до сих пор, снаружи Национального музея Машаду де Каштру. Дворец, в котором теперь музей, перестроили около 1592 года.',
    },
  },
  'bishops-palace-1592': {
    name: { en: 'Bishop’s Palace', pt: 'Paço Episcopal', ru: 'Дворец епископа' },
    about: {
      en: 'Bishop Afonso de Castelo Branco built a wing on the south, with stables below, and joined it to the old north wing by an open gallery over the town. The year 1592 is cut over the main door. On the east the court still ends at the medieval church of São João. Under it all are the galleries of the Roman forum.',
      pt: 'O bispo D. Afonso de Castelo Branco fez uma ala a sul, com cavalariças em baixo, e ligou-a à velha ala norte por uma varanda aberta sobre a cidade. O ano de 1592 está gravado no portal principal. A nascente, o pátio ainda acaba na igreja medieval de São João. Por baixo de tudo estão as galerias do fórum romano.',
      ru: 'Епископ Афонсу де Каштелу Бранку построил южное крыло с конюшнями внизу и соединил его со старым северным открытой галереей над городом. На главном портале вырезан 1592 год. С востока двор пока замыкает средневековая церковь Сан-Жуан. Под всем этим лежат галереи римского форума.',
    },
    today: {
      en: 'It has been the Machado de Castro National Museum since 1913. The gallery and the Roman vaults under it are part of the visit.',
      pt: 'É o Museu Nacional de Machado de Castro desde 1913. A varanda e as galerias romanas por baixo fazem parte da visita.',
      ru: 'С 1913 года здесь Национальный музей Машаду де Каштру. Галерея и римские своды под ней входят в осмотр.',
    },
  },
  'bishops-palace': {
    name: { en: 'Bishop’s Palace', pt: 'Paço Episcopal', ru: 'Дворец епископа' },
    about: {
      en: 'Bishop Afonso de Castelo Branco had the old palace rebuilt; the year 1592 is cut over the main door. Its open gallery looks out over the town, and under it all are the galleries of the Roman forum. About 1800 Bishop Francisco de Lemos had a covered bridge built on an arch over the street, to walk to the New Cathedral; it was pulled down in 1948.',
      pt: 'O bispo D. Afonso de Castelo Branco mandou reformar o antigo paço; o ano de 1592 está gravado no portal principal. A varanda aberta dá para a cidade, e por baixo de tudo estão as galerias do fórum romano. Por volta de 1800, o bispo D. Francisco de Lemos fez um passadiço coberto, sobre um arco, para ir à Sé Nova; foi demolido em 1948.',
      ru: 'Епископ Афонсу де Каштелу Бранку перестроил старый дворец, на главном портале вырезан 1592 год. Открытая галерея смотрит на город, а под всем зданием лежат галереи римского форума. Около 1800 года епископ Франсишку де Лемуш перекинул через улицу крытый переход на арке, чтобы ходить в Новый собор. Его снесли в 1948 году.',
    },
    today: {
      en: 'It has been the Machado de Castro National Museum since 1913. The Roman galleries are part of the visit; a new wing was added in 2012.',
      pt: 'É o Museu Nacional de Machado de Castro desde 1913. As galerias romanas fazem parte da visita; em 2012 ganhou uma ala nova.',
      ru: 'С 1913 года здесь Национальный музей Машаду де Каштру. Римские галереи входят в осмотр, а в 2012 году к музею пристроили новое крыло.',
    },
  },
  'bishops-palace-1945': {
    name: { en: 'Machado de Castro Museum', pt: 'Museu Machado de Castro', ru: 'Музей Машаду де Каштру' },
    about: {
      en: 'The palace of the bishops of Coimbra, a museum since 1913. The gallery over the town and the main door are of about 1592. The street front on the south was made over in 1945, with a long balcony over shallow arches. Before it stands the old gate of the bishops’ yard, two horseshoe arches of the 12th century.',
      pt: 'O paço dos bispos de Coimbra, museu desde 1913. A varanda sobre a cidade e o portal principal são de cerca de 1592. A frente sul, para a rua, foi refeita em 1945, com uma varanda comprida sobre arcos pouco fundos. Diante dela está a antiga porta do pátio dos bispos, dois arcos em ferradura do século XII.',
      ru: 'Дворец епископов Коимбры, с 1913 года музей. Галерея над городом и главный портал сделаны около 1592 года. Южный фасад на улицу переделали в 1945 году: длинный балкон над неглубокими арками. Перед ним стоят старые ворота епископского двора, две подковообразные арки XII века.',
    },
    today: {
      en: 'The museum shows sculpture above all, and the two floors of Roman galleries underneath. Its new wing by Gonçalo Byrne was opened in 2012.',
      pt: 'O museu mostra sobretudo escultura e, por baixo, os dois pisos das galerias romanas. A ala nova, de Gonçalo Byrne, abriu em 2012.',
      ru: 'В музее прежде всего скульптура, а под ним два этажа римских галерей. Новое крыло по проекту Гонсалу Бирна открыли в 2012 году.',
    },
  },
  'sao-joao-first': {
    name: { en: 'First church of São João', pt: 'Primeira igreja de São João', ru: 'Первая церковь Сан-Жуан' },
    about: {
      en: 'Count Sesnando, who governed the town after 1064, rebuilt the church of São João. So an older one stood here before him, in the years of Muslim rule. Its size and look are made up.',
      pt: 'O conde D. Sesnando, que governou a cidade depois de 1064, reconstruiu a igreja de São João. Já aqui havia, portanto, uma mais antiga, no tempo do domínio muçulmano. O tamanho e o aspeto são inventados.',
      ru: 'Граф Сизнанду, правивший городом после 1064 года, построил церковь Сан-Жуан заново. Значит, до него, ещё при мусульманах, здесь стояла другая. Её размер и вид придуманы.',
    },
    today: {
      en: 'No wall of it has been found. What the Machado de Castro National Museum shows here is of the church that came after it, about 1200. São João de Almedina beside the museum was begun in 1684.',
      pt: 'Dela não se encontrou nenhuma parede. O que o Museu Nacional de Machado de Castro mostra aqui é da igreja seguinte, de cerca de 1200. São João de Almedina, ao lado do museu, foi começada em 1684.',
      ru: 'Ни одной её стены не нашли. В Национальном музее Машаду де Каштру видны остатки следующей церкви, построенной около 1200 года. Стоящую рядом Сан-Жуан-де-Алмедина начали в 1684 году.',
    },
  },
  'sao-joao-building': {
    name: { en: 'São João, being built', pt: 'São João em obras', ru: 'Стройка церкви Сан-Жуан' },
    about: {
      en: 'The old church was pulled down in the second half of the 12th century, and bishop Pedro hallowed the new one between 1192 and 1206. So in 1185 it is shown as a building site: walls and pillars half up, a scaffold at the altar end. How far the work had really come nobody knows.',
      pt: 'A igreja velha foi demolida na segunda metade do século XII, e o bispo D. Pedro sagrou a nova entre 1192 e 1206. Por isso, em 1185 mostra-se em obras: paredes e pilares a meia altura, andaimes do lado do altar. Até onde tinham chegado os trabalhos, ninguém sabe.',
      ru: 'Старую церковь снесли во второй половине XII века, а новую епископ Педру освятил между 1192 и 1206 годами. Поэтому в 1185 году здесь показана стройка: стены и столбы до половины высоты, леса у алтаря. Как далеко на самом деле зашли работы, неизвестно.',
    },
    today: {
      en: 'The feet of two of its pillars and the west end of its walls can be seen in the Machado de Castro National Museum. The church that stands beside it was set across the old one from 1684.',
      pt: 'As bases de dois pilares e a ponta poente das paredes veem-se no Museu Nacional de Machado de Castro. A igreja que está ao lado foi posta de través sobre a antiga, a partir de 1684.',
      ru: 'Основания двух столбов и западный край стен видны в Национальном музее Машаду де Каштру. Церковь, которая стоит рядом, с 1684 года строили поперёк старой.',
    },
  },
  'sao-joao-old': {
    name: { en: 'São João de Almedina', pt: 'São João de Almedina', ru: 'Сан-Жуан-де-Алмедина' },
    about: {
      en: 'The parish church beside the bishop’s palace, hallowed by bishop Pedro between 1192 and 1206: three broad aisles, a door to the west, a small older cloister on the north. It lay crosswise to the church that stands here now. Its width is known from digs; its length, height and roofs are guesses.',
      pt: 'A igreja paroquial junto ao Paço Episcopal, sagrada pelo bispo D. Pedro entre 1192 e 1206: três naves largas, porta a poente e, a norte, um pequeno claustro mais antigo. Ficava atravessada em relação à igreja que hoje ali está. A largura conhece-se pelas escavações; o comprimento, a altura e os telhados são uma suposição.',
      ru: 'Приходская церковь рядом с дворцом епископа. Её освятил епископ Педру между 1192 и 1206 годами: три широких нефа, дверь на запад, с севера маленький клуатр постарше. Она стояла поперёк нынешней. Ширина известна по раскопкам, а длина, высота и крыши предположены.',
    },
    today: {
      en: 'Bishop João de Melo had it pulled down for today’s church, begun in 1684. Parts of its walls and two short stretches of the cloister are in the Machado de Castro National Museum.',
      pt: 'O bispo D. João de Melo mandou-a demolir para construir a igreja atual, começada em 1684. Partes das paredes e dois pequenos troços do claustro estão no Museu Nacional de Machado de Castro.',
      ru: 'Епископ Жуан де Мелу снёс её ради нынешней церкви, начатой в 1684 году. Части стен и два коротких отрезка клуатра можно увидеть в Национальном музее Машаду де Каштру.',
    },
  },

  // ---- theatre and amphitheatre: hypotheses, nothing dug up ------------------------
  'roman-theatre': {
    name: { en: 'Theatre (hypothesis)', pt: 'Teatro (hipótese)', ru: 'Театр (гипотеза)' },
    about: {
      en: 'A hypothesis, not a find: Vasco Mantas proposed it in 1992. Between Rua das Flores and Rua Dr. João Jacinto the plots of today lie in a half circle on the edge of the slope, as if seats had been cut there. A quarry could have left the same shape. The look and the years are made up.',
      pt: 'Uma hipótese, não um achado: propô-la Vasco Mantas em 1992. Entre a Rua das Flores e a Rua Dr. João Jacinto, os lotes de hoje desenham um semicírculo na quebra da encosta, como se ali se tivessem talhado bancadas. Uma pedreira podia ter deixado a mesma forma. O aspeto e as datas são inventados.',
      ru: 'Это гипотеза, а не находка: её предложил Вашку Мантас в 1992 году. Между Руа-даш-Флореш и Руа-Доутор-Жуан-Жасинту нынешние участки лежат полукругом на краю склона, будто там вырубили ряды сидений. Такую же форму могла оставить каменоломня. Облик и годы придуманы.',
    },
    today: {
      en: 'Nothing of it has been dug up. Houses stand on the spot; the curve can be seen on a map of the streets.',
      pt: 'Nada dele foi escavado. No local há casas; a curva vê-se num mapa das ruas.',
      ru: 'Ничего от него не раскопано. На этом месте стоят дома, а изгиб виден на карте улиц.',
    },
  },
  'roman-amphitheatre': {
    name: { en: 'Amphitheatre (hypothesis)', pt: 'Anfiteatro (hipótese)', ru: 'Амфитеатр (гипотеза)' },
    about: {
      en: 'A hypothesis, not a find: Jorge de Alarcão proposed it in 2008. The lines of the houses between Rua da Matemática and Couraça dos Apóstolos seem to follow an oval. He doubted it himself, for the slope is very steep. The look follows the plain amphitheatre of Bobadela, with wooden benches; the years are made up.',
      pt: 'Uma hipótese, não um achado: propô-la Jorge de Alarcão em 2008. Os alinhamentos das casas entre a Rua da Matemática e a Couraça dos Apóstolos parecem seguir uma oval. Ele próprio duvidou, porque a encosta é muito íngreme. O aspeto segue o anfiteatro simples de Bobadela, com bancadas de madeira; as datas são inventadas.',
      ru: 'Это гипотеза, а не находка: её предложил Жорже де Аларкан в 2008 году. Линии домов между Руа-да-Математика и Кораса-душ-Апоштулуш словно повторяют овал. Он и сам сомневался: склон здесь очень крутой. Облик взят с простого амфитеатра в Бобаделе, с деревянными скамьями, годы придуманы.',
    },
    today: {
      en: 'Nothing of it has been dug up. The arena would lie well below the ground of today, under the houses and their yards.',
      pt: 'Nada dele foi escavado. A arena ficaria bem abaixo do solo de hoje, debaixo das casas e dos quintais.',
      ru: 'Ничего от него не раскопано. Арена лежала бы намного ниже нынешней земли, под домами и дворами.',
    },
  },

  // ---- alcazar, royal palace, University -----------------------------------------
  'domus-court': {
    name: { en: 'House with a mosaic', pt: 'Casa do mosaico', ru: 'Дом с мозаикой' },
    about: {
      en: 'A rich house of the 1st and 2nd centuries, lived in until the 4th or 5th. Look into its courts from above: a floor of mosaic, a kitchen with a brick hearth, a press for oil or wine, a small bath with a heated floor, and a cistern under the pink yard. All of this was dug up and lies here as on the plan. The outer walls, the rooms on the street and the garden are a guess.',
      pt: 'Uma casa rica dos séculos I e II, habitada até ao IV ou V. Espreite os pátios de cima: um chão de mosaico, uma cozinha com lareira de tijolo, um lagar de azeite ou vinho, um pequeno banho com o chão aquecido e uma cisterna sob o pátio rosado. Tudo isto foi escavado e está aqui como na planta. As paredes exteriores, as salas da rua e o jardim são suposição.',
      ru: 'Богатый дом I–II веков, в нём жили до IV или V века. Загляните в его дворы сверху: мозаичный пол, кухня с кирпичным очагом, пресс для масла или вина, маленькая баня с подогревом пола и цистерна под розовым двориком. Всё это раскопали, и лежит оно здесь, как на плане. Наружные стены, комнаты вдоль улицы и сад предположены.',
    },
    today: {
      en: 'It was found in 2000 under the courtyard of the University, the Pátio das Escolas.',
      pt: 'Foi encontrada em 2000 sob o Pátio das Escolas, na Universidade.',
      ru: 'Его нашли в 2000 году под двором университета, Патиу-даш-Эшколаш.',
    },
  },
  'house-trindade': {
    name: { en: 'House with a painted room', pt: 'Casa da sala pintada', ru: 'Дом с расписной комнатой' },
    about: {
      en: 'One room of this house is known. It was partly cut into the rock. The floor was of lime and crushed tile, the walls were red with yellow bands and a thin white line. Look for it on the left side of the house, through the wide opening. The rest of the house is our guess, after the houses of Conimbriga.',
      pt: 'Desta casa conhece-se uma sala, em parte talhada na rocha. O chão era de cal e telha moída, as paredes vermelhas, com faixas amarelas e um fino traço branco. Procure-a no lado esquerdo da casa, pela abertura larga. O resto da casa é suposição nossa, segundo as casas de Conímbriga.',
      ru: 'От этого дома известна одна комната. Её частью вырубили в скале. Пол был из извести с толчёной черепицей, стены красные, с жёлтыми полосами и тонкой белой линией. Ищите её с левой стороны дома, в широком проёме. Остальной дом предположен по домам Конимбриги.',
    },
    today: {
      en: 'It was found when the College of the Trinity was rebuilt for the University. How the lines on the wall went on is not known: here they are finished by guess.',
      pt: 'Foi encontrada quando o Colégio da Trindade foi reconstruído para a Universidade. Não se sabe como continuavam as linhas da parede: aqui estão completadas por suposição.',
      ru: 'Её нашли, когда коллегию Тринидади перестраивали для университета. Как шли линии на стене дальше, неизвестно: здесь они дорисованы по догадке.',
    },
  },
  'house-se-velha': {
    name: { en: 'House over a cellar', pt: 'Casa com cave', ru: 'Дом с подвалом' },
    about: {
      en: 'In 1933 two plastered walls were dug up before the Old Cathedral, five metres apart, with a floor of brick tiles and the cut rock at the end. It was probably the cellar of a house. Bricks of round columns were found too, so the owner was not poor. Look in at the lower end of the house. What stood over the cellar is a guess.',
      pt: 'Em 1933 escavaram-se diante da Sé Velha duas paredes rebocadas, a cinco metros uma da outra, com chão de tijoleira e a rocha talhada ao fundo. Era provavelmente a cave de uma casa. Apareceram também tijolos de colunas, por isso o dono não era pobre. Espreite pelo lado mais baixo da casa. O que havia por cima da cave é suposição.',
      ru: 'В 1933 году перед старым собором раскопали две оштукатуренные стены в пяти метрах одна от другой, пол из кирпичной плитки и вырубленную скалу в конце. Вероятно, это подвал дома. Нашли и кирпичи от круглых колонн, значит, хозяин был не беден. Загляните внутрь с нижнего конца дома. Что стояло над подвалом, предположено.',
    },
    today: {
      en: 'The find lies under the square before the Old Cathedral. The place on our map is good to about 15 metres.',
      pt: 'O achado está sob o largo da Sé Velha. No nosso mapa, o lugar é certo até cerca de 15 metros.',
      ru: 'Находка лежит под площадью перед старым собором. На нашей карте место верно примерно до 15 метров.',
    },
  },
  'house-opposite-trindade': {
    name: { en: 'House with a concrete floor', pt: 'Casa do chão de betão', ru: 'Дом с бетонным полом' },
    about: {
      en: 'The Romans poured concrete too: lime, sand and stones. A wall and a floor of it came to light when a house opposite the church of the Trinity was being rebuilt. Nothing more has been published. The house on its terrace, the yard and the jars are our guess.',
      pt: 'Os Romanos também faziam betão, de cal, areia e pedras. Uma parede e um chão assim apareceram quando se reconstruía uma casa em frente da igreja da Trindade. Nada mais se publicou. A casa no seu terraço, o pátio e as ânforas são suposição nossa.',
      ru: 'Бетон был и у римлян: известь, песок и камни. Стена и пол из него открылись, когда перестраивали дом напротив церкви Тринидади. Больше о находке ничего не напечатано. Дом на террасе, двор и кувшины предположены нами.',
    },
    today: {
      en: 'It lies opposite the church of the College of the Trinity and is known from a short notice. The place is good to about 15 metres.',
      pt: 'Fica em frente da igreja do Colégio da Trindade e conhece-se por uma breve notícia. O lugar é certo até cerca de 15 metros.',
      ru: 'Она лежит напротив церкви коллегии Тринидади и известна по короткому сообщению. Место верно примерно до 15 метров.',
    },
  },
  'house-talhas': {
    name: { en: 'House with a water tank', pt: 'Casa do tanque romano', ru: 'Дом с водоёмом' },
    about: {
      en: 'Two floors below the street, under the Casa das Talhas, lies a Roman tank. Its walls are plastered. The floor is of lime and crushed tile, rounded off along the walls to keep the water in. Look for it on the terrace behind the house, on the side of the river. The house and the size of the tank are a guess.',
      pt: 'Dois pisos abaixo da rua, sob a Casa das Talhas, há um tanque romano. As paredes são rebocadas. O chão é de cal e telha moída, arredondado junto às paredes para reter a água. Procure-o no terraço atrás da casa, do lado do rio. A casa e o tamanho do tanque são suposição.',
      ru: 'Двумя этажами ниже улицы, под Каза-даш-Тальяш, лежит римский водоём. Стены у него оштукатурены. Пол из извести с толчёной черепицей, вдоль стен он скруглён, чтобы вода не уходила. Ищите его на террасе за домом, со стороны реки. Дом и размер водоёма предположены.',
    },
    today: {
      en: 'A tower and then the town wall were built upon it. The Casa das Talhas was rebuilt from 2022 to 2025, and its cellars are to be a small museum.',
      pt: 'Sobre ele fizeram uma torre e depois a muralha da cidade. A Casa das Talhas foi reconstruída entre 2022 e 2025, e nas caves está previsto um pequeno museu.',
      ru: 'На нём построили башню, а потом и городскую стену. Каза-даш-Тальяш восстановили между 2022 и 2025 годами, в её подвалах должен быть маленький музей.',
    },
  },
  'house-fernandes-tomas': {
    name: { en: 'House with a pebble floor', pt: 'Casa do chão de seixos', ru: 'Дом с полом из гальки' },
    about: {
      en: 'The slope is steep, so earth was brought here and levelled, and pebbles were laid on it. Beside them stood a corner of strong walls, later built into the town wall. Was it a home or a store near the river port? The finds do not say. Here it is both: rooms on the street, a store in the yard. That is a guess.',
      pt: 'A encosta é íngreme: trouxeram terra, nivelaram-na e assentaram seixos por cima. Ao lado havia um canto de paredes fortes, mais tarde metido na muralha da cidade. Seria uma casa ou um armazém perto do porto do rio? Os achados não o dizem. Aqui é as duas coisas: quartos para a rua, armazém no pátio. É suposição.',
      ru: 'Склон крутой, поэтому сюда насыпали земли, выровняли её и выложили галькой. Рядом был угол крепких стен, потом он вошёл в городскую стену. Жили здесь или держали склад у речного порта? По находкам не понять. У нас и то и другое: комнаты на улицу, склад во дворе. Это догадка.',
    },
    today: {
      en: 'It was found under the house at Rua Fernandes Tomás 72 to 74 and published in 2019.',
      pt: 'Foi encontrado sob a casa da Rua Fernandes Tomás, 72 a 74, e publicado em 2019.',
      ru: 'Его нашли под домом 72–74 на Руа-Фернандеш-Томаш, статья о раскопках вышла в 2019 году.',
    },
  },
  'house-rua-do-norte': {
    name: { en: 'House by Rua do Norte', pt: 'Casa da Rua do Norte', ru: 'Дом у Руа-ду-Норте' },
    about: {
      en: 'Only a piece of wall and layers of Roman days were found here, behind the Old Cathedral. So this steep lane was built up. We have drawn a plain house as the hill would have it: the lower floor cut into the rock, the upper one with a door on its side straight to the slope.',
      pt: 'Aqui, atrás da Sé Velha, só se encontraram um pedaço de parede e camadas do tempo dos Romanos. Portanto, esta viela íngreme tinha construções. Desenhámos uma casa simples, como a encosta a pede: o piso de baixo talhado na rocha, o de cima com uma porta ao lado, direta para a encosta.',
      ru: 'Здесь, за старым собором, нашли только кусок стены и слои римского времени. Значит, этот крутой переулок был застроен. Мы нарисовали простой дом, какой просится на такой склон: нижний этаж врезан в скалу, из верхнего сбоку есть дверь прямо на склон.',
    },
    today: {
      en: 'The place is good to about 15 metres. The house itself is a guess.',
      pt: 'O lugar é certo até cerca de 15 metros. A casa em si é suposição.',
      ru: 'Место верно примерно до 15 метров. Сам дом предположен.',
    },
  },
  alcacova: {
    name: { en: 'Alcáçova (alcazar)', pt: 'Alcáçova', ru: 'Алкасова (алькасар)' },
    about: {
      en: 'The fortified palace of the town’s Muslim governors: a square of about 80 metres a side with round towers. The walls are known from digs. When they were begun is disputed; the year 994 is one opinion.',
      pt: 'O palácio fortificado dos governadores muçulmanos da cidade: um quadrado com cerca de 80 metros de lado e torres redondas. As muralhas conhecem-se pelas escavações. Discute-se quando foram começadas; o ano de 994 é uma das opiniões.',
      ru: 'Укреплённый дворец мусульманских правителей города: квадрат со стороной около 80 метров и круглыми башнями. Стены известны по раскопкам. Когда их начали, спорят; 994 год лишь одно из мнений.',
    },
    today: {
      en: 'Five of its towers still stand in the north front of the University. Its gate was where the Porta Férrea is now.',
      pt: 'Cinco das suas torres ainda estão de pé na fachada norte da Universidade. A porta era onde hoje está a Porta Férrea.',
      ru: 'Пять башен до сих пор стоят в северном фасаде университета. Вход был там, где теперь ворота Порта-Феррея.',
    },
  },
  'royal-palace-first': {
    name: { en: 'Royal Palace', pt: 'Paço Real', ru: 'Королевский дворец' },
    about: {
      en: 'About 1131 Afonso Henriques, soon to be the first king of Portugal, made his home inside the old Muslim fortress. His hall and his chapel stood side by side against the west wall, and the rest of the yard was open, with some houses of wood. So one scholar reads the few remains; another doubts it.',
      pt: 'Por volta de 1131, D. Afonso Henriques, que em breve seria o primeiro rei de Portugal, instalou-se na antiga fortaleza muçulmana. A sala e a capela ficavam lado a lado, encostadas à muralha poente; o resto do pátio era aberto, com algumas casas de madeira. Assim lê um historiador os poucos restos; outro duvida.',
      ru: 'Около 1131 года Афонсу Энрикеш, вскоре первый король Португалии, поселился в старой мусульманской крепости. Его зал и часовня стояли рядом у западной стены, остальной двор был открыт, в нём было несколько деревянных домов. Так один историк толкует скудные остатки, другой в этом сомневается.',
    },
    today: {
      en: 'Nothing of it is seen above the ground. The chapel of São Miguel stands in the place of the first one, and five towers of the fortress are left in the north front of the University.',
      pt: 'À vista já nada resta. A Capela de São Miguel ocupa o lugar da primeira, e cinco torres da fortaleza conservam-se na fachada norte da Universidade.',
      ru: 'Над землёй от него ничего не видно. Часовня Сан-Мигел стоит на месте первой, а пять башен крепости сохранились в северном фасаде университета.',
    },
  },
  'royal-palace': {
    name: { en: 'Royal Palace', pt: 'Paço Real', ru: 'Королевский дворец' },
    about: {
      en: 'King Afonso IV, who reigned from 1325, gave the palace wings of stone along the north and by the gate on the east, with a hall 35 metres long. In that hall the estates made João of Avis king in 1385. After 1449 the house was let go. The plan is a scholar’s, and the heights are guesses.',
      pt: 'D. Afonso IV, rei desde 1325, deu ao paço alas de pedra a norte e junto à porta, a nascente, com uma sala de 35 metros de comprimento. Nela as Cortes fizeram rei D. João, Mestre de Avis, em 1385. Depois de 1449, o paço ficou ao abandono. A planta é de um historiador; as alturas são uma suposição.',
      ru: 'Король Афонсу IV, правивший с 1325 года, пристроил ко дворцу каменные крылья вдоль северной стены и у восточных ворот, с залом длиной 35 метров. В этом зале кортесы в 1385 году избрали королём Жуана Ависского. После 1449 года дворец забросили. План взят у историка, высота предположена.',
    },
    today: {
      en: 'King Manuel had the palace rebuilt from 1513, and since 1537 it has been the University’s. The chapel of São Miguel stands in the place of the first one.',
      pt: 'D. Manuel mandou refazer o paço a partir de 1513, e desde 1537 é da Universidade. A Capela de São Miguel ocupa o lugar da primeira.',
      ru: 'С 1513 года король Мануэл перестраивал дворец, а с 1537 года в нём университет. Часовня Сан-Мигел стоит на месте первой.',
    },
  },
  'manuel-palace': {
    name: { en: 'Royal Palace and University', pt: 'Paço Real e Universidade', ru: 'Королевский дворец и университет' },
    about: {
      en: 'King Manuel had the old palace rebuilt from 1513. In 1537 his son João III moved the University here from Lisbon and lent it the palace; in 1597 the University bought it.',
      pt: 'D. Manuel mandou refazer o velho paço a partir de 1513. Em 1537, o filho, D. João III, transferiu a Universidade de Lisboa para Coimbra e cedeu-lhe o paço; em 1597, a Universidade comprou-o.',
      ru: 'Король Мануэл перестраивал старый дворец с 1513 года. В 1537 году его сын Жуан III перевёл сюда из Лиссабона университет и уступил ему дворец, а в 1597 году университет его выкупил.',
    },
    today: {
      en: 'It is still the heart of the University of Coimbra. The chapel of São Miguel is of King Manuel’s time; the ranges round the courtyard were altered from 1698 on.',
      pt: 'Continua a ser o coração da Universidade de Coimbra. A Capela de São Miguel é do tempo de D. Manuel; as alas em volta do pátio foram alteradas a partir de 1698.',
      ru: 'Это по-прежнему сердце Коимбрского университета. Часовня Сан-Мигел сохранилась со времён Мануэла, а корпуса вокруг двора переделывали начиная с 1698 года.',
    },
  },
  joanina: {
    name: { en: 'Joanina Library', pt: 'Biblioteca Joanina', ru: 'Библиотека Жуанина' },
    about: {
      en: 'The University’s library, built in 1717–28 and paid for by King João V, whose name it bears. Its three halls are lined with gilded and painted bookcases.',
      pt: 'A biblioteca da Universidade, construída em 1717–28 e paga por D. João V, de quem tem o nome. As três salas são forradas de estantes douradas e pintadas.',
      ru: 'Библиотека университета, построенная в 1717–28 годах на деньги короля Жуана V и названная его именем. В трёх залах вдоль стен стоят расписные шкафы с позолотой.',
    },
    today: {
      en: 'It stands in the courtyard of the University and can be visited. Bats live among the shelves and eat the insects that would harm the books.',
      pt: 'Fica no Pátio das Escolas e pode ser visitada. Entre as estantes vivem morcegos, que comem os insetos nocivos aos livros.',
      ru: 'Стоит во дворе университета, внутрь можно войти. Между полками живут летучие мыши, они ловят насекомых, которые портят книги.',
    },
  },
  'university-ranges': {
    name: { en: 'University', pt: 'Paço das Escolas', ru: 'Университет' },
    about: {
      en: 'The palace of the kings on the top of the hill. The university came into it in 1537 and bought it in 1597. Three wings stand round a yard open to the river; the great hall was the throne room of King Manuel, and the lecture halls were built in 1698–1702.',
      pt: 'O paço dos reis, no alto da colina. A Universidade entrou nele em 1537 e comprou-o em 1597. Três alas rodeiam um pátio aberto para o rio; a Sala dos Capelos foi a sala do trono de D. Manuel, e os Gerais foram feitos em 1698–1702.',
      ru: 'Дворец королей на вершине холма. Университет вошёл в него в 1537 году и купил его в 1597 году. Три крыла стоят вокруг двора, открытого к реке. Большой зал был тронным залом короля Мануэла, а аудитории построили в 1698–1702 годах.',
    },
    today: {
      en: 'The university still uses it. The yard is open to all; the great hall, the chapel and the library can be visited with a ticket.',
      pt: 'A Universidade continua aqui. O pátio é aberto a todos; a Sala dos Capelos, a capela e a biblioteca visitam-se com bilhete.',
      ru: 'Здесь по-прежнему университет. Во двор может войти каждый, а большой зал, часовню и библиотеку показывают по билету.',
    },
  },
  'university-tower': {
    name: { en: 'University Tower', pt: 'Torre da Universidade', ru: 'Башня университета' },
    about: {
      en: 'The clock tower of 1728–33, by the Italian architect Antonio Canevari. Its bells ruled the students’ day, and the stars were watched from the top. It took the place of an older clock tower of 1561.',
      pt: 'A torre do relógio, de 1728–33, do arquiteto italiano Antonio Canevari. Os sinos marcavam o dia dos estudantes, e do alto observavam-se os astros. Substituiu outra torre do relógio, de 1561.',
      ru: 'Часовая башня 1728–33 годов итальянского архитектора Антонио Каневари. Её колокола отмеряли студенческий день, а сверху наблюдали за звёздами. Она сменила другую часовую башню, 1561 года.',
    },
    today: {
      en: 'It stands in a corner of the University courtyard and is seen from almost everywhere in the town.',
      pt: 'Está num canto do Pátio das Escolas e vê-se de quase toda a cidade.',
      ru: 'Стоит в углу университетского двора, и видно её почти отовсюду в городе.',
    },
  },
  'court-observatory': {
    name: { en: 'Observatory in the courtyard', pt: 'Observatório do Pátio', ru: 'Обсерватория во дворе' },
    about: {
      en: 'The University’s observatory, designed by Manuel Alves Macomboa and finished in 1799. It was built instead of the great one begun on the site of the castle and never finished.',
      pt: 'O observatório astronómico da Universidade, projetado por Manuel Alves Macomboa e concluído em 1799. Foi feito em vez do grande observatório começado no lugar do castelo e nunca acabado.',
      ru: 'Обсерватория университета по проекту Мануэла Алвеша Макомбоа, законченная в 1799 году. Её построили вместо большой, которую начали на месте замка и бросили.',
    },
    today: {
      en: 'It was pulled down in 1951 to open the view over the river. The south side of the courtyard has been empty since.',
      pt: 'Foi demolido em 1951 para abrir a vista sobre o rio. Desde então, o lado sul do pátio está vazio.',
      ru: 'В 1951 году её снесли, чтобы открыть вид на реку. С тех пор южная сторона двора пустует.',
    },
  },

  // ---- castle and the Rua Larga --------------------------------------------------
  'castle-gatehouse': {
    name: { en: 'Castle', pt: 'Castelo', ru: 'Замок' },
    about: {
      en: 'Two turrets flank the castle gate. Their sides differ slightly in length on the survey of 1772. The opening narrows from about four metres between the turrets to 2.3 at the jambs. Their height and their earlier appearance are estimates.',
      pt: 'Dois torreões ladeiam a porta do castelo. Na planta de 1772 os seus lados têm comprimentos ligeiramente diferentes. A passagem estreita de cerca de quatro metros entre os torreões para 2,3 junto às ombreiras. A altura e o aspeto medieval são conjeturais.',
      ru: 'У ворот замка стоят две башенки. На плане 1772 года длина их сторон немного различается. Между башнями около четырёх метров, у косяков проход сужается до 2,3 м. Высоту башен и их средневековый облик мы восстановили предположительно.',
    },
    today: {
      en: 'It was pulled down from 1773 on for an observatory, and in the 1940s the hill itself was cut lower. The Largo de Dom Dinis lies in its place, with a statue of the king who founded the University.',
      pt: 'Começou a ser demolido em 1773 para dar lugar a um observatório, e na década de 1940 o próprio cerro foi rebaixado. No seu lugar está o Largo de D. Dinis, com a estátua do rei fundador da Universidade.',
      ru: 'С 1773 года его сносили ради обсерватории, а в 1940-х годах срезали и сам холм. Теперь на этом месте площадь Ларгу-де-Дон-Диниш со статуей короля, основавшего университет.',
    },
  },
  'castle-keep': {
    name: { en: 'Castle keep', pt: 'Torre de menagem', ru: 'Главная башня замка' },
    about: {
      en: 'A square tower without windows, sixteen metres a side and nearly twenty-two high. Its one door was twelve metres up. Inside were a cistern and, over it, a room open to the sky. Its size was measured in 1772. Its age is disputed: the masonry looks like the 12th century, yet a stone told of a “new tower” begun in 1374.',
      pt: 'Uma torre quadrada sem janelas, com dezasseis metros de lado e quase vinte e dois de altura. A única porta ficava a doze metros do chão. Lá dentro havia uma cisterna e, por cima, uma sala a céu aberto. Foi medida em 1772. A idade é discutida: a cantaria parece do século XII, mas uma lápide falava de uma «torre nova» começada em 1374.',
      ru: 'Квадратная башня без окон: шестнадцать метров в стороне, почти двадцать два в высоту. Единственная дверь была на высоте двенадцати метров. Внутри была цистерна, а над ней зал под открытым небом. Башню обмерили в 1772 году. О возрасте спорят: кладка похожа на XII век, но надпись на камне говорила о «новой башне», начатой в 1374 году.',
    },
    today: {
      en: 'It was cut down in 1774 and its stump was walled into the observatory. That went in the 1940s. Diggers met the footings under the paving of the Largo de Dom Dinis in 2008.',
      pt: 'Foi cortada em 1774, e o que sobrou ficou dentro do observatório, desaparecido na década de 1940. Em 2008, as escavações encontraram os alicerces sob o pavimento do Largo de D. Dinis.',
      ru: 'В 1774 году её срезали, а остаток оказался внутри обсерватории, которую убрали в 1940-х годах. В 2008 году археологи нашли основание башни под мостовой площади Ларгу-де-Дон-Диниш.',
    },
  },
  'castle-five': {
    name: { en: 'Tower of Hercules', pt: 'Torre de Hércules', ru: 'Башня Геркулеса' },
    about: {
      en: 'King Sancho I’s tower with five sides: the stone over its door gave the year 1198. The people said Hercules had built it. Smooth ashlar below, rougher stone above, a stair five and a half metres high to the door. The low roof within its battlements was mended in 1573; what it looked like before is a guess.',
      pt: 'A torre de cinco faces de D. Sancho I: a lápide sobre a porta dava o ano de 1198. O povo dizia que a fizera Hércules. Em baixo cantaria lisa, em cima pedra mais tosca, e até à porta uma escada de cinco metros e meio de altura. O telhado baixo entre as ameias foi consertado em 1573; como era antes, é uma suposição.',
      ru: 'Пятигранная башня короля Саншу I: камень над дверью называл 1198 год. В народе говорили, что её построил Геркулес. Внизу гладкий тёсаный камень, выше более грубый, к двери вела лестница высотой пять с половиной метров. Низкую крышу между зубцами чинили в 1573 году; какой она была раньше, предположено.',
    },
    today: {
      en: 'It was brought down in 1774 after seven months of work, with fire. Nothing of it is left: the hill where it stood was cut away in the 1940s.',
      pt: 'Foi derrubada em 1774, ao fim de sete meses de trabalho e com recurso ao fogo. Nada resta: o cerro onde se erguia foi rebaixado na década de 1940.',
      ru: 'Её снесли в 1774 году за семь месяцев, с помощью огня. От неё ничего не осталось: холм, где она стояла, срезали в 1940-х годах.',
    },
  },
  'castle-tower-women': {
    name: { en: 'Tower of the Women', pt: 'Torre das Mulheres', ru: 'Башня Женщин' },
    about: {
      en: 'A repair estimate of 1573 mentions the Tower of the Women, plaster, roof tiles and a barred window. The name may refer to part of another building. The separate tower beside the keep is one possible interpretation.',
      pt: 'Um orçamento de obras de 1573 menciona a Torre das Mulheres, reboco, telhas e uma janela gradeada. O nome pode designar parte de outro edifício. A torre independente junto à de menagem é uma interpretação possível.',
      ru: 'В смете 1573 года упомянуты Башня Женщин, штукатурка, черепица и окно с решёткой. Так могли называть часть другой постройки. Отдельная башня рядом с донжоном здесь показана как одна из версий.',
    },
    today: {
      en: 'Baldi’s drawing of 1669 shows only two towers here, so in this app it is gone by then. Nothing is left of it above the ground.',
      pt: 'O desenho de Baldi, de 1669, mostra aqui apenas duas torres; por isso, nesta aplicação, já não existe nessa altura. À superfície nada resta.',
      ru: 'На рисунке Бальди 1669 года здесь только две башни, поэтому в приложении к тому времени её уже нет. На поверхности ничего не осталось.',
    },
  },
  'castle-alcaide-house': {
    name: { en: 'Governor’s house', pt: 'Casa do alcaide', ru: 'Дом коменданта' },
    about: {
      en: 'The governor of the castle had a “great house” here: repairs to it were ordered in 1573. Its place in the old yard, its size and its look are guesses. By then half of the castle was a prison.',
      pt: 'O alcaide do castelo tinha aqui uma «casa grande»: em 1573 mandou-se consertá-la. O lugar, no pátio velho, o tamanho e o aspeto são suposições. Nessa altura, metade do castelo já servia de prisão.',
      ru: 'У коменданта замка был здесь «большой дом»: в 1573 году его велели починить. Место в старом дворе, размер и вид дома предположены. Половину замка тогда уже занимала тюрьма.',
    },
    today: {
      en: 'The survey of 1772 shows an empty yard, a riding ground. The hill under it was cut away in the 1940s.',
      pt: 'A planta de 1772 mostra o pátio vazio, a servir de picadeiro. O terreno foi rebaixado na década de 1940.',
      ru: 'На плане 1772 года двор пуст, в нём объезжали лошадей. Сам холм под ним срезали в 1940-х годах.',
    },
  },
  'castle-arch-block': {
    name: { en: 'Castle Arch', pt: 'Arco do Castelo', ru: 'Арка у замка' },
    about: {
      en: 'Never a gate of the castle, whatever its name says. It was built in 1667 to prop the front of the church of São Jerónimo across the street: a span of ten metres, its top sloping down to this block of rubble with a stair in it. A second, lower arch further down was a gate of the town, bolted at night until 1836.',
      pt: 'Apesar do nome, nunca foi porta do castelo. Fez-se em 1667 para escorar a igreja de São Jerónimo por cima da rua: um vão de dez metros, com o topo a descer até este maciço de alvenaria, que tem uma escada dentro. Outro arco, mais baixo e mais abaixo na rua, foi porta da cidade, trancada à noite até 1836.',
      ru: 'Воротами замка она не была, хотя так зовётся. Её поставили в 1667 году, чтобы через улицу подпереть церковь Сан-Жерониму: пролёт десять метров, верх полого спускается к этому каменному устою с лестницей внутри. Вторая арка, пониже и дальше по улице, служила городскими воротами, их запирали на засов до 1836 года.',
    },
    today: {
      en: 'It was pulled down in 1947 for the university city. The scar where it sprang is still to be seen on the corner of São Jerónimo.',
      pt: 'Foi demolido em 1947 para a cidade universitária. No cunhal de São Jerónimo ainda se vê a marca do arranque.',
      ru: 'Её снесли в 1947 году ради университетского городка. На углу Сан-Жерониму до сих пор виден след, откуда она начиналась.',
    },
  },
  'observatory-begun': {
    name: { en: 'Unfinished observatory', pt: 'Observatório inacabado', ru: 'Недостроенная обсерватория' },
    about: {
      en: 'In 1773 the castle was given up for a great observatory of the University. The slope was too steep and the work stopped in 1775 with only the ground floor up, round the stump of the keep. Later the hospital had its laundry here. When it was roofed nobody wrote down; that by 1873 it has its roof is a guess.',
      pt: 'Em 1773, o castelo foi sacrificado a um grande observatório da Universidade. O declive era excessivo, e a obra parou em 1775 com apenas o piso térreo feito, em volta do que restava da torre de menagem. Mais tarde, foi aqui a lavandaria do hospital. Ninguém registou quando foi coberto; que em 1873 já tenha telhado é uma suposição.',
      ru: 'В 1773 году замок принесли в жертву большой обсерватории университета. Склон оказался слишком крутым, и в 1775 году стройка встала на первом этаже, вокруг остатка главной башни. Потом здесь была больничная прачечная. Когда её накрыли, никто не записал; что к 1873 году крыша уже есть, предположено.',
    },
    today: {
      en: 'It was cleared away in the 1940s together with the streets round it. The Largo de Dom Dinis lies in its place.',
      pt: 'Desapareceu na década de 1940, com as ruas em volta. No seu lugar está o Largo de D. Dinis.',
      ru: 'В 1940-х годах её убрали вместе с соседними улицами. На этом месте площадь Ларгу-де-Дон-Диниш.',
    },
  },
  loios: {
    name: { en: 'College of the Lóios', pt: 'Colégio dos Lóios', ru: 'Коллегия Лойуш' },
    about: {
      en: 'The college of the canons of Saint John the Evangelist, known as Lóios, was built in 1631–38 between the Largo da Feira and the Rua Larga. The canons had come to Coimbra to run the royal hospital. From 1834 the building served the civil governor and the police.',
      pt: 'O colégio dos cónegos de São João Evangelista, os Lóios, foi construído em 1631–38 entre o Largo da Feira e a Rua Larga. Os cónegos tinham vindo para Coimbra administrar o Hospital Real. Depois de 1834 instalaram-se aqui o Governo Civil e a polícia.',
      ru: 'Коллегию каноников Святого Иоанна Евангелиста, которых звали лойуш, построили в 1631–38 годах между Ларгу-да-Фейра и Руа-Ларга. В Коимбру каноники приехали управлять королевским госпиталем. После 1834 года здесь сидели губернатор и полиция.',
    },
    today: {
      en: 'It burnt in November 1943 and was pulled down in 1944. The Faculty of Medicine stands in its place.',
      pt: 'Ardeu em novembro de 1943 e foi demolido em 1944. No seu lugar está a Faculdade de Medicina.',
      ru: 'В ноябре 1943 года она сгорела, в 1944 году её снесли. Теперь здесь медицинский факультет.',
    },
  },
  medicine: {
    name: { en: 'Faculty of Medicine', pt: 'Faculdade de Medicina', ru: 'Медицинский факультет' },
    about: {
      en: 'Part of the University City that the state built from the 1940s in place of the old upper town. Two colleges had stood on this ground, the Lóios and São Boaventura.',
      pt: 'Faz parte da Cidade Universitária que o Estado construiu a partir da década de 1940 no lugar da velha Alta. Neste terreno havia dois colégios, o dos Lóios e o de São Boaventura.',
      ru: 'Часть университетского города, который государство с 1940-х годов строило на месте старого верхнего города. Раньше тут стояли две коллегии, Лойуш и Сан-Боавентура.',
    },
    today: {
      en: 'The building was opened in 1956 and stands as it was built, on the Rua Larga.',
      pt: 'O edifício foi inaugurado em 1956 e mantém-se tal como foi construído, na Rua Larga.',
      ru: 'Здание открыли в 1956 году. Оно стоит на Руа-Ларга таким, каким его построили.',
    },
  },
  'estudos-velhos': {
    name: { en: 'First University', pt: 'Estudos Velhos', ru: 'Первый университет' },
    about: {
      en: 'King Dinis moved the University here from Lisbon in 1308 and gave it a house by the palace. It went back to Lisbon in 1338, returned in 1354 and left again in 1377, and the house fell into ruin. Its place is known; its look, round a cloister, is made up.',
      pt: 'Em 1308, D. Dinis trouxe a Universidade de Lisboa para aqui e deu-lhe casa junto ao paço. Voltou para Lisboa em 1338, regressou em 1354 e partiu de novo em 1377, e a casa caiu em ruína. O lugar é conhecido; o aspeto, em volta de um claustro, é inventado.',
      ru: 'В 1308 году король Диниш перевёл сюда из Лиссабона университет и дал ему дом у дворца. В 1338 году университет уехал обратно, в 1354 году вернулся, в 1377 году снова уехал, и дом разрушился. Место известно, а вид, с клуатром, придуман.',
    },
    today: {
      en: 'From 1550 the college of São Paulo was built on the ruins. The University’s General Library is there now.',
      pt: 'A partir de 1550 construiu-se sobre as ruínas o Colégio de São Paulo. Hoje está ali a Biblioteca Geral da Universidade.',
      ru: 'С 1550 года на развалинах строили коллегию Сан-Паулу. Теперь там Главная библиотека университета.',
    },
  },
  'old-letters': {
    name: { en: 'Faculty of Letters', pt: 'Faculdade de Letras', ru: 'Факультет словесности' },
    about: {
      en: 'In 1912 the new faculty was given the unfinished walls of a students’ theatre. Augusto da Silva Pinto made a house in the classical manner of them, with arches, half columns and a gable. The work went on until 1929. Lawns and three stairs lay before the doors.',
      pt: 'Em 1912 a nova faculdade recebeu as paredes por acabar de um teatro académico. Augusto da Silva Pinto fez delas um edifício de gosto clássico, com arcos, meias colunas e frontão. As obras duraram até 1929. Diante das portas havia relvados e três escadas.',
      ru: 'В 1912 году новому факультету отдали недостроенные стены студенческого театра. Аугушту да Силва Пинту сделал из них здание в классическом духе, с арками, полуколоннами и фронтоном. Работы шли до 1929 года. Перед дверями лежали газоны и три лестницы.',
    },
    today: {
      en: 'The faculty moved across the street in 1951. Its old walls are inside the General Library, inaugurated in 1956.',
      pt: 'A faculdade mudou-se em 1951 para o outro lado da rua. As velhas paredes estão dentro da Biblioteca Geral, inaugurada em 1956.',
      ru: 'В 1951 году факультет переехал через улицу. Старые стены остались внутри Главной библиотеки, открытой в 1956 году.',
    },
  },
  'general-library': {
    name: { en: 'General Library', pt: 'Biblioteca Geral', ru: 'Главная библиотека' },
    about: {
      en: 'The University’s main library, made in the years of the University City out of the Faculty of Letters of 1911. Before that the college of São Paulo stood here, and first of all the University of King Dinis.',
      pt: 'A biblioteca principal da Universidade, feita nos anos da Cidade Universitária a partir da Faculdade de Letras de 1911. Antes estava aqui o Colégio de São Paulo e, primeiro que tudo, a Universidade de D. Dinis.',
      ru: 'Главная библиотека университета. В годы стройки университетского города её сделали из филологического факультета 1911 года. До него здесь стояла коллегия Сан-Паулу, а в самом начале университет короля Диниша.',
    },
    today: {
      en: 'The building was inaugurated in 1956 and has been open to readers since 1962.',
      pt: 'O edifício foi inaugurado em 1956 e está aberto aos leitores desde 1962.',
      ru: 'Здание торжественно открыли в 1956 году, а читателей пускают с 1962 года.',
    },
  },
  'sao-pedro': {
    name: { en: 'Church of São Pedro', pt: 'Igreja de São Pedro', ru: 'Церковь Сан-Педру' },
    about: {
      en: 'A parish church of the upper town, first named in 1087 and rebuilt in the 12th century, with three naves. It was altered again and again. By 1940 the roofs of its naves had fallen in.',
      pt: 'Igreja paroquial da Alta, referida pela primeira vez em 1087 e reconstruída no século XII, com três naves. Foi sendo alterada ao longo do tempo. Em 1940, os telhados das naves já tinham ruído.',
      ru: 'Приходская церковь верхнего города. Впервые её упоминают в 1087 году, в XII веке перестроили, в ней было три нефа. Потом её переделывали не раз, а к 1940 году крыши нефов обвалились.',
    },
    today: {
      en: 'It was pulled down from November 1944 for the University City. The Department of Physics and Chemistry covers its ground; some of its columns and carved stones went to the Machado de Castro National Museum.',
      pt: 'Foi demolida a partir de novembro de 1944 para a Cidade Universitária. O terreno está ocupado pelo edifício de Física e Química; algumas colunas e pedras lavradas foram para o Museu Nacional de Machado de Castro.',
      ru: 'С ноября 1944 года её сносили ради университетского города. На этом месте здание физиков и химиков, а часть колонн и резных камней передали в Национальный музей Машаду де Каштру.',
    },
  },
  'sao-pedro-1780': {
    name: { en: 'Church of São Pedro', pt: 'Igreja de São Pedro', ru: 'Церковь Сан-Педру' },
    about: {
      en: 'About 1780 the old parish church was given a new front: a Doric door, a balcony window under the papal arms, and the stumps of two towers. Much of the medieval wall stayed under the plaster. By 1940 the roofs of its naves had fallen in.',
      pt: 'Por volta de 1780, a velha igreja paroquial recebeu uma nova fachada: portal dórico, janela de sacada sob as armas papais e o arranque de duas torres. Sob o reboco ficou grande parte das paredes medievais. Em 1940, os telhados das naves já tinham ruído.',
      ru: 'Около 1780 года старая приходская церковь получила новый фасад: дорический портал, балконное окно под папским гербом и основания двух башен. Под штукатуркой осталась большая часть средневековых стен. К 1940 году крыши нефов обвалились.',
    },
    today: {
      en: 'It was pulled down from November 1944 for the University City. The Department of Physics and Chemistry covers its ground; some of its columns and carved stones went to the Machado de Castro National Museum.',
      pt: 'Foi demolida a partir de novembro de 1944 para a Cidade Universitária. O terreno está ocupado pelo edifício de Física e Química; algumas colunas e pedras lavradas foram para o Museu Nacional de Machado de Castro.',
      ru: 'С ноября 1944 года её сносили ради университетского города. На этом месте здание физиков и химиков, а часть колонн и резных камней передали в Национальный музей Машаду де Каштру.',
    },
  },
  'sao-pedro-bells': {
    name: { en: 'Bell tower of São Pedro', pt: 'Torre sineira de São Pedro', ru: 'Колокольня Сан-Педру' },
    about: {
      en: 'The old bell tower of São Pedro stood apart from the church, across the lane, level with its chancel. How high it was is not known, so its shape here is a guess.',
      pt: 'A antiga torre sineira de São Pedro erguia-se fora da igreja, do outro lado da travessa, à altura da cabeceira. Não se conhece a sua altura; a forma aqui é uma suposição.',
      ru: 'Старая колокольня Сан-Педру стояла отдельно от церкви, через переулок, напротив алтарной части. Её высота неизвестна, поэтому форма здесь условная.',
    },
    today: {
      en: 'Nothing is left of it. In the 1940s the gap where it stood could still be seen between the houses of the lane, which were then pulled down for the University City.',
      pt: 'Nada resta dela. Na década de 1940 ainda se notava, entre as casas da travessa, o espaço que ocupara; essas casas foram depois demolidas para a Cidade Universitária.',
      ru: 'От неё ничего не осталось. В 1940-е годы между домами переулка ещё был заметен промежуток на её месте. Потом эти дома снесли ради университетского города.',
    },
  },

  // ---- mosque, cathedrals, the Jesuits --------------------------------------------
  mosque: {
    name: { en: 'Great mosque', pt: 'Mesquita maior', ru: 'Главная мечеть' },
    about: {
      en: 'Tradition says that King Fernando turned the town’s mosque into the cathedral when he took Coimbra in 1064. No dig has proved or disproved it. Its place here is that of the cathedral, and its look, after Mértola and Córdoba, is made up.',
      pt: 'Diz a tradição que o rei Fernando Magno converteu a mesquita da cidade em catedral quando tomou Coimbra em 1064. Nenhuma escavação o provou nem desmentiu. O lugar aqui é o da Sé, e o aspeto, à maneira de Mértola e de Córdova, é inventado.',
      ru: 'По преданию, король Фернанду, взяв Коимбру в 1064 году, обратил городскую мечеть в собор. Раскопки этого не подтвердили и не опровергли. Мечеть стоит здесь на месте собора, а вид её придуман по образцу Мертолы и Кордовы.',
    },
    today: {
      en: 'The Old Cathedral, begun in the 1160s, stands on the spot.',
      pt: 'No lugar está a Sé Velha, começada na década de 1160.',
      ru: 'На этом месте стоит Старый собор, начатый в 1160-х годах.',
    },
  },
  'se-velha': {
    name: { en: 'Old Cathedral', pt: 'Sé Velha', ru: 'Старый собор' },
    about: {
      en: 'The cathedral of the first kings, begun in the 1160s and in use by 1184, with battlements like a fortress. The cloister was added from 1218. The carved north door, the Porta Especiosa, is of the 1530s.',
      pt: 'A catedral dos primeiros reis, começada na década de 1160 e já em uso em 1184, com ameias como uma fortaleza. O claustro foi acrescentado a partir de 1218. O portal norte, a Porta Especiosa, é da década de 1530.',
      ru: 'Собор первых королей с зубцами, как у крепости. Его начали в 1160-х годах, а в 1184 году в нём уже служили. Клуатр пристраивали с 1218 года, резной северный портал, Порта Эшпесиоза, сделан в 1530-х годах.',
    },
    today: {
      en: 'It stands much as it was built and can be visited with its cloister. It is called old because in 1772 the bishop moved to the church of the Jesuits, the New Cathedral.',
      pt: 'Está de pé, quase como foi construída, e pode ser visitada com o claustro. Chama-se velha porque em 1772 a catedral passou para a igreja dos Jesuítas, a Sé Nova.',
      ru: 'Стоит почти таким, каким построен; можно осмотреть и его, и клуатр. Старым его зовут потому, что в 1772 году кафедра переехала в церковь иезуитов, Новый собор.',
    },
  },
  'se-nova': {
    name: { en: 'New Cathedral', pt: 'Sé Nova', ru: 'Новый собор' },
    about: {
      en: 'The church of the Jesuits’ college, begun in 1598 and in use from 1640; the chancel and the transept were opened only in 1698. The Jesuits were driven out of Portugal in 1759, and in 1772 their church became the cathedral.',
      pt: 'A igreja do colégio dos Jesuítas, começada em 1598 e em uso desde 1640; a capela-mor e o transepto só abriram ao culto em 1698. Os Jesuítas foram expulsos de Portugal em 1759, e em 1772 a igreja passou a catedral.',
      ru: 'Церковь иезуитской коллегии. Её начали в 1598 году, служили в ней с 1640 года, а алтарную часть и трансепт открыли лишь в 1698 году. В 1759 году иезуитов изгнали из Португалии, и в 1772 году церковь стала собором.',
    },
    today: {
      en: 'It is still the cathedral of Coimbra. What is left of the college beside it belongs to the University.',
      pt: 'Continua a ser a catedral de Coimbra. O que resta do colégio, ao lado, pertence à Universidade.',
      ru: 'Это и сейчас кафедральный собор Коимбры. То, что осталось рядом от коллегии, принадлежит университету.',
    },
  },
  'laboratorio-chimico': {
    name: { en: 'Chemistry Laboratory', pt: 'Laboratório Químico', ru: 'Химическая лаборатория' },
    about: {
      en: 'Built in 1773–77 by the engineer Guilherme Elsden, when the Marquis of Pombal reformed the University. It was one of the first buildings anywhere made for teaching chemistry.',
      pt: 'Construído em 1773–77 pelo engenheiro Guilherme Elsden, durante a reforma pombalina da Universidade. Foi um dos primeiros edifícios do mundo feitos para o ensino da química.',
      ru: 'Построена в 1773–77 годах инженером Гильерме Элсденом, когда маркиз де Помбал преобразовывал университет. Это одно из первых в мире зданий, построенных для преподавания химии.',
    },
    today: {
      en: 'It houses the University’s Science Museum. Behind it you can see two towers of the old town wall.',
      pt: 'Alberga o Museu da Ciência da Universidade. Nas traseiras veem-se duas torres da antiga muralha.',
      ru: 'Здесь Музей науки университета. За зданием видны две башни старой городской стены.',
    },
  },

  // ---- the parish churches ---------------------------------------------------------
  'sao-salvador-first': {
    name: { en: 'First church of São Salvador', pt: 'Primeira igreja de São Salvador', ru: 'Первая церковь Сан-Салвадор' },
    about: {
      en: 'The church of São Salvador is first named in 1064, the very year the town was taken from the Muslims. So it most likely stood before that. Its size and look are made up.',
      pt: 'A igreja de São Salvador aparece referida pela primeira vez em 1064, no próprio ano em que a cidade foi tomada aos muçulmanos. É muito provável que já existisse antes. O tamanho e o aspeto são inventados.',
      ru: 'Церковь Сан-Салвадор впервые упомянута в 1064 году, в тот самый год, когда город отняли у мусульман. Скорее всего, она стояла и раньше. Размер и вид придуманы.',
    },
    today: {
      en: 'It was rebuilt in the 12th century, and that church is still here: its door bears the year 1179.',
      pt: 'Foi reconstruída no século XII, e essa igreja ainda existe: o portal tem a data de 1179.',
      ru: 'В XII веке её построили заново, и та церковь стоит до сих пор: на портале указан 1179 год.',
    },
  },
  'sao-cristovao': {
    name: { en: 'Church of São Cristóvão', pt: 'Igreja de São Cristóvão', ru: 'Церковь Сан-Криштован' },
    about: {
      en: 'A church of the 12th century with three naves, built like the Old Cathedral but smaller. It stayed almost unchanged for seven hundred years. Its front was drawn just before the church was pulled down.',
      pt: 'Igreja do século XII, de três naves, feita à semelhança da Sé Velha, mas mais pequena. Durante setecentos anos quase não mudou. A fachada foi desenhada pouco antes da demolição.',
      ru: 'Церковь XII века с тремя нефами, похожая на Старый собор, только меньше. Семьсот лет она почти не менялась. Фасад успели зарисовать перед самым сносом.',
    },
    today: {
      en: 'It was pulled down in 1859 for a theatre. The old Sousa Bastos theatre of 1914 is now on its ground, and old masonry, perhaps of an annexe, was found in the house next door.',
      pt: 'Foi demolida em 1859 para se fazer um teatro. No terreno está hoje o antigo Teatro Sousa Bastos, de 1914, e no prédio vizinho apareceu alvenaria antiga, talvez de um anexo da igreja.',
      ru: 'В 1859 году её снесли ради театра. Сейчас на этом месте бывший театр Соза Баштуш 1914 года, а в соседнем доме нашли старую кладку, возможно от церковной пристройки.',
    },
  },
  'sao-cristovao-1740': {
    name: { en: 'Church of São Cristóvão', pt: 'Igreja de São Cristóvão', ru: 'Церковь Сан-Криштован' },
    about: {
      en: 'A church of the 12th century with three naves, built like the Old Cathedral but smaller. In the second quarter of the 18th century two of its bays were widened to the north. Its front was drawn just before the church was pulled down.',
      pt: 'Igreja do século XII, de três naves, feita à semelhança da Sé Velha, mas mais pequena. No segundo quartel do século XVIII, dois dos seus tramos foram alargados para norte. A fachada foi desenhada pouco antes da demolição.',
      ru: 'Церковь XII века с тремя нефами, похожая на Старый собор, только меньше. Во второй четверти XVIII века её расширили с северной стороны. Фасад успели зарисовать перед самым сносом.',
    },
    today: {
      en: 'It was pulled down in 1859 for a theatre. The old Sousa Bastos theatre of 1914 is now on its ground, and old masonry, perhaps of an annexe, was found in the house next door.',
      pt: 'Foi demolida em 1859 para se fazer um teatro. No terreno está hoje o antigo Teatro Sousa Bastos, de 1914, e no prédio vizinho apareceu alvenaria antiga, talvez de um anexo da igreja.',
      ru: 'В 1859 году её снесли ради театра. Сейчас на этом месте бывший театр Соза Баштуш 1914 года, а в соседнем доме нашли старую кладку, возможно от церковной пристройки.',
    },
  },
  'theatre-dom-luis': {
    name: { en: 'Dom Luís Theatre', pt: 'Teatro D. Luís', ru: 'Театр Дона Луиша' },
    about: {
      en: 'The town’s theatre, opened in December 1861 in place of the church of São Cristóvão, whose outline it roughly kept. How it looked is shown by its kind, not by a drawing.',
      pt: 'O teatro da cidade, inaugurado em dezembro de 1861 no lugar da igreja de São Cristóvão, cuja implantação manteve em parte. O aspeto segue outros edifícios do género, e não um desenho.',
      ru: 'Городской театр, открытый в декабре 1861 года на месте церкви Сан-Криштован; её контур он примерно сохранил. Вид показан по образцу похожих зданий, а не по чертежу.',
    },
    today: {
      en: 'It was rebuilt as the Sousa Bastos theatre, which opened in 1914 and closed in 1978.',
      pt: 'Foi refeito como Teatro Sousa Bastos, que abriu em 1914 e fechou em 1978.',
      ru: 'Его перестроили в театр Соза Баштуш, который открылся в 1914 году и закрылся в 1978 году.',
    },
  },
  'sao-cucufate': {
    name: { en: 'Church of São Cucufate', pt: 'Igreja de São Cucufate', ru: 'Церковь Сан-Кукуфате' },
    about: {
      en: 'A church of Saint Cucuphas outside the wall, by the road at the foot of the hill. It was given to the monastery of Lorvão in 957 with the vineyards and gardens round it. Its size and look are made up.',
      pt: 'Igreja dedicada a São Cucufate, fora da muralha, junto à estrada no sopé da colina. Em 957 foi doada ao mosteiro de Lorvão, com as vinhas e hortas em redor. O tamanho e o aspeto são inventados.',
      ru: 'Церковь святого Кукуфаса за городской стеной, у дороги под холмом. В 957 году её вместе с виноградниками и огородами подарили монастырю Лорван. Размер и вид придуманы.',
    },
    today: {
      en: 'The church of São Tiago on the Praça do Comércio took its place at the end of the 12th century.',
      pt: 'No fim do século XII, deu lugar à igreja de São Tiago, na Praça do Comércio.',
      ru: 'В конце XII века её сменила церковь Сан-Тьягу, она стоит на площади Праса-ду-Комерсиу.',
    },
  },
  'sao-tiago': {
    name: { en: 'Church of São Tiago', pt: 'Igreja de São Tiago', ru: 'Церковь Сан-Тьягу' },
    about: {
      en: 'The church of Saint James on the market square was under way in the 1180s and was hallowed in 1206. From 1546 the brotherhood of the Misericórdia built its own church on top of it.',
      pt: 'A igreja de Santiago, na praça do mercado, estava em obras na década de 1180 e foi sagrada em 1206. A partir de 1546, a Misericórdia construiu a sua própria igreja por cima dela.',
      ru: 'Церковь Святого Иакова на рыночной площади строили в 1180-х годах и освятили в 1206 году. С 1546 года братство Мизерикордия возводило прямо на ней собственную церковь.',
    },
    today: {
      en: 'It stands on the Praça do Comércio, with its two carved doors. In 1858 its back was cut off to widen a street; early in the 20th century the upper church was cleared away and the old one restored.',
      pt: 'Está na Praça do Comércio, com os seus dois portais lavrados. Em 1858 cortaram-lhe a cabeceira para alargar uma rua; no início do século XX tirou-se a igreja de cima e restaurou-se a antiga.',
      ru: 'Стоит на площади Праса-ду-Комерсиу, оба резных портала целы. В 1858 году её укоротили сзади, расширяя улицу, а в начале XX века верхнюю церковь убрали и старую отреставрировали.',
    },
  },
  misericordia: {
    name: { en: 'Church of the Misericórdia', pt: 'Igreja da Misericórdia', ru: 'Церковь Мизерикордии' },
    about: {
      en: 'The brotherhood of mercy, founded in 1500, fed, nursed and buried the poor. It found no free ground by the market, so from 1546 it built its church on top of São Tiago. The door opened on the upper street behind, which runs at the height of the roof. The rooms over the other half were added from 1605.',
      pt: 'A irmandade da Misericórdia, fundada em 1500, alimentava, tratava e enterrava os pobres. Sem terreno livre junto ao mercado, construiu a partir de 1546 a sua igreja por cima da de São Tiago. A porta dava para a rua de trás, que passa à altura do telhado. As salas sobre a outra metade são de 1605 em diante.',
      ru: 'Братство милосердия основали в 1500 году: оно кормило, лечило и хоронило бедных. Свободной земли у рынка не нашлось, и с 1546 года братья строили церковь прямо на крыше Сан-Тьягу. Дверь выходила на верхнюю улицу позади: она проходит на высоте крыши. Комнаты над второй половиной добавили с 1605 года.',
    },
    today: {
      en: 'Nothing of it is left on São Tiago: it was taken down in 1908 to free the old church. The brotherhood moved to the Colégio Novo in 1842 and works there still; the stone altar by João de Ruão is in the Machado de Castro museum.',
      pt: 'Nada resta dela sobre São Tiago: foi demolida em 1908 para libertar a igreja antiga. A irmandade mudou-se em 1842 para o Colégio Novo, onde continua; o retábulo de pedra de João de Ruão está no Museu Machado de Castro.',
      ru: 'Над Сан-Тьягу от неё ничего не осталось: в 1908 году её разобрали, чтобы освободить старую церковь. Братство в 1842 году переехало в Новую коллегию и работает там до сих пор, а каменный алтарь Жуана де Руана хранится в музее Машаду де Каштру.',
    },
  },
  'sao-bartolomeu-first': {
    name: { en: 'First church of São Bartolomeu', pt: 'Primeira igreja de São Bartolomeu', ru: 'Первая церковь Сан-Бартоломеу' },
    about: {
      en: 'The oldest church on record in the town: in 957 it was given to the monastery of Lorvão. It was then called Saint Christopher’s, and a few houses had grown up round it. Its size and look are made up.',
      pt: 'A igreja mais antiga de que há notícia na cidade: em 957 foi doada ao mosteiro de Lorvão. Chamava-se então de São Cristóvão, e em volta formara-se um pequeno arrabalde. O tamanho e o aspeto são inventados.',
      ru: 'Самая старая церковь города, о которой есть записи: в 957 году её подарили монастырю Лорван. Тогда она была посвящена святому Христофору, а вокруг вырос небольшой посад. Размер и вид придуманы.',
    },
    today: {
      en: 'Remains of older churches were found in 1979–80 under the floor of the church of São Bartolomeu on the Praça do Comércio.',
      pt: 'Em 1979–80 encontraram-se vestígios de igrejas mais antigas sob o chão da igreja de São Bartolomeu, na Praça do Comércio.',
      ru: 'В 1979–80 годах остатки более старых церквей нашли под полом церкви Сан-Бартоломеу на площади Праса-ду-Комерсиу.',
    },
  },
  'sao-bartolomeu-old': {
    name: { en: 'Old São Bartolomeu', pt: 'Antiga igreja de São Bartolomeu', ru: 'Старая Сан-Бартоломеу' },
    about: {
      en: 'The church that the 12th century built on the spot of an older one. Its door looked west, away from the square. Its place is known; its look follows other churches of the time.',
      pt: 'A igreja que o século XII ergueu no lugar de outra mais antiga. A porta estava virada a poente, e não para a praça. O lugar é conhecido; o aspeto segue outras igrejas da época.',
      ru: 'Церковь XII века на месте более старой. Дверь выходила на запад, а не на площадь. Место известно, вид показан по другим церквям того времени.',
    },
    today: {
      en: 'It threatened to fall and was pulled down in 1755. Its footings lie under today’s church on the Praça do Comércio.',
      pt: 'Ameaçava ruína e foi demolida em 1755. Os alicerces estão sob a igreja atual, na Praça do Comércio.',
      ru: 'Она грозила обвалиться, и в 1755 году её снесли. Фундаменты лежат под нынешней церковью на площади Праса-ду-Комерсиу.',
    },
  },
  'sao-bartolomeu': {
    name: { en: 'Church of São Bartolomeu', pt: 'Igreja de São Bartolomeu', ru: 'Церковь Сан-Бартоломеу' },
    about: {
      en: 'Built from 1756 by the architect Manuel Alves Macomboa in place of a church of the 12th century, and turned to face the square. It was consecrated in December 1777.',
      pt: 'Construída a partir de 1756 pelo arquiteto Manuel Alves Macomboa no lugar de uma igreja do século XII, passou a ficar de frente para a praça. Foi consagrada em dezembro de 1777.',
      ru: 'Архитектор Мануэл Алвеш Макомбоа строил её с 1756 года на месте церкви XII века и повернул фасадом к площади. Освятили её в декабре 1777 года.',
    },
    today: {
      en: 'It closes the end of the Praça do Comércio with its two bell towers.',
      pt: 'Remata o topo da Praça do Comércio, com as suas duas torres sineiras.',
      ru: 'Стоит с двумя колокольнями в конце площади Праса-ду-Комерсиу.',
    },
  },
  'old-santa-justa': {
    name: { en: 'Old Santa Justa', pt: 'Santa Justa-a-Velha', ru: 'Старая Санта-Жушта' },
    about: {
      en: 'A parish church by the road north, later the church of the potters who lived round it. The river flooded it again and again: in 1708 the sacrament had to be carried out by boat. The chancel follows its measured remains, the rest other churches of the time.',
      pt: 'Igreja paroquial junto à estrada do norte, mais tarde a dos oleiros que moravam em redor. O rio inundava-a vezes sem conta: em 1708, o Santíssimo teve de sair de barco. A cabeceira segue o levantamento dos seus restos; o resto, outras igrejas da época.',
      ru: 'Приходская церковь у северной дороги, позже церковь живших вокруг гончаров. Река заливала её раз за разом: в 1708 году святыни вывозили на лодке. Алтарная часть показана по обмеру остатков, остальное по другим церквям того времени.',
    },
    today: {
      en: 'In 1710 a new Santa Justa was begun on higher ground, above the Rua da Sofia. Remains of the old one can be seen in the Terreiro da Erva.',
      pt: 'Em 1710 começou-se uma nova Santa Justa em terreno mais alto, acima da Rua da Sofia. No Terreiro da Erva ainda se veem restos da antiga.',
      ru: 'В 1710 году новую Санта-Жушту начали строить выше, над улицей Руа-да-София. Остатки старой видны на площади Террейру-да-Эрва.',
    },
  },

  // ---- Santa Cruz and its ground ----------------------------------------------------
  'roman-baths': {
    name: { en: 'Roman baths', pt: 'Termas romanas', ru: 'Римские термы' },
    about: {
      en: 'In the 11th century there were public baths here, by a brook called after them. That the Romans already had baths on the spot is only likely. Everything you see of them is made up.',
      pt: 'No século XI havia aqui uns banhos públicos, junto a um ribeiro que deles tomou o nome. Que os Romanos já tivessem termas neste lugar é apenas provável. Tudo o que se vê é inventado.',
      ru: 'В XI веке здесь были общественные бани, и ручей рядом называли по ним. Что термы стояли тут уже при римлянах, лишь вероятно. Всё, что вы видите, придумано.',
    },
    today: {
      en: 'There is nothing of them to see. The church of Santa Cruz and the town hall stand on this ground.',
      pt: 'Não há nada delas para ver. Neste terreno estão a igreja de Santa Cruz e a Câmara Municipal.',
      ru: 'Увидеть от них нечего. На этом месте стоят церковь Санта-Круш и ратуша.',
    },
  },
  banhos: {
    name: { en: 'Public baths', pt: 'Banhos públicos', ru: 'Общественные бани' },
    about: {
      en: 'The baths of the Muslim town, by a brook that was named after them. A document says that they stood in the day of Count Sesnando, who died in 1091; they are probably older. Their size and look are made up.',
      pt: 'Os banhos da cidade muçulmana, junto a um ribeiro que deles tomou o nome. Um documento diz que existiam no tempo do conde D. Sesnando, falecido em 1091; serão mais antigos. O tamanho e o aspeto são inventados.',
      ru: 'Бани мусульманского города у ручья, который по ним и назвали. Документ говорит, что они стояли при графе Сизнанду, умершем в 1091 году; вероятно, они старше. Размер и вид придуманы.',
    },
    today: {
      en: 'In 1131 the monastery of Santa Cruz was founded on this ground. Its church stands on the Praça 8 de Maio.',
      pt: 'Em 1131 fundou-se neste terreno o Mosteiro de Santa Cruz. A igreja está na Praça 8 de Maio.',
      ru: 'В 1131 году на этом месте основали монастырь Санта-Круш. Его церковь стоит на площади Праса-8-де-Майу.',
    },
  },
  'santa-cruz-first': {
    name: { en: 'Monastery of Santa Cruz', pt: 'Mosteiro de Santa Cruz', ru: 'Монастырь Санта-Круш' },
    about: {
      en: 'The canons of Saint Augustine founded it in 1131 outside the walls; the chancel of the church was hallowed about 1150. The first two kings of Portugal were buried here. Scholars dispute its shape: a single nave between chapels behind a porch tower, as drawn here, or three naves like those of the Old Cathedral.',
      pt: 'Fundado em 1131 pelos cónegos de Santo Agostinho, fora das muralhas; a capela-mor foi sagrada por volta de 1150. Aqui foram sepultados os dois primeiros reis de Portugal. Os estudiosos discutem a forma da igreja: uma só nave entre capelas, atrás de uma torre-pórtico, como aqui se mostra, ou três naves como as da Sé Velha.',
      ru: 'Каноники-августинцы основали его в 1131 году за городской стеной, алтарную часть церкви освятили около 1150 года. Здесь похоронили двух первых королей Португалии. О форме церкви учёные спорят: то ли один неф с капеллами по бокам за башней-притвором, как показано здесь, то ли три нефа, как в Старом соборе.',
    },
    today: {
      en: 'King Manuel had the church rebuilt from 1507. That one stands on the Praça 8 de Maio. Nobody has dug under it to settle the question.',
      pt: 'D. Manuel mandou refazer a igreja a partir de 1507. É essa que está na Praça 8 de Maio. Nunca se escavou por baixo dela para tirar a dúvida.',
      ru: 'С 1507 года церковь по приказу короля Мануэла строили заново. Она и стоит на площади Праса-8-де-Майу. Раскопок под ней, которые решили бы спор, не было.',
    },
  },
  'enfermaria-de-santa-cruz-first': {
    name: { en: 'New infirmary of Santa Cruz', pt: 'Enfermaria nova de Santa Cruz', ru: 'Новый лазарет Санта-Круш' },
    about: {
      en: 'The canons of Santa Cruz built this long house for their sick, on the north side of the kitchen garden. The work began in 1633 and ended in 1656. How the house looked at first is not described; its two plain floors are a guess.',
      pt: 'Os cónegos de Santa Cruz fizeram esta casa comprida para os seus doentes, do lado norte da horta. A obra começou em 1633 e acabou em 1656. Não há descrição do primeiro aspeto da casa; os dois pisos lisos são uma suposição.',
      ru: 'Каноники монастыря Санта-Круш построили этот длинный дом для своих больных, на северной стороне огорода. Работы начали в 1633 году и закончили в 1656 году. Как дом выглядел сначала, никто не описал, два простых этажа показаны по догадке.',
    },
    today: {
      en: 'The house is still in use, as the secondary school Escola Jaime Cortesão, opposite the market.',
      pt: 'A casa continua em uso: é a Escola Secundária Jaime Cortesão, em frente do mercado.',
      ru: 'Дом служит до сих пор, в нём средняя школа Жайме Кортезана, напротив рынка.',
    },
  },
  'enfermaria-de-santa-cruz': {
    name: { en: 'Pilar dormitory', pt: 'Dormitório do Pilar', ru: 'Дормиториу-ду-Пилар' },
    about: {
      en: 'The infirmary of Santa Cruz, finished in 1656. After 1736 the prior lived here, beside the new library, and lanterns in the roof lit the long corridor. After the monastery was closed in 1834, the town kept its foundlings here.',
      pt: 'A enfermaria de Santa Cruz, acabada em 1656. Depois de 1736 morou aqui o prior, ao lado da nova livraria, e claraboias no telhado iluminavam o comprido corredor. Extinto o mosteiro em 1834, a cidade recolheu aqui os expostos.',
      ru: 'Лазарет монастыря Санта-Круш, законченный в 1656 году. После 1736 года здесь жил приор, рядом была новая библиотека, а длинный коридор освещали фонари в крыше. В 1834 году монастырь закрыли, и город стал держать здесь подкидышей.',
    },
    today: {
      en: 'It is the secondary school Escola Jaime Cortesão, opposite the market. Visitors are not normally let in.',
      pt: 'É a Escola Secundária Jaime Cortesão, em frente do mercado. Não é, em geral, visitável.',
      ru: 'Сейчас это средняя школа Жайме Кортезана, напротив рынка. Обычно посетителей не пускают.',
    },
  },
  'sao-joao-donas': {
    name: { en: 'São João by Santa Cruz', pt: 'São João, junto a Santa Cruz', ru: 'Сан-Жуан у Санта-Круш' },
    about: {
      en: 'The canons kept the great church for themselves. The people of the parish had this small one, leaning on its north wall, built perhaps in the 1160s. It was about 20 metres long and 6 wide. Later the canonesses who lived next door, the Donas, prayed in it too.',
      pt: 'Os cónegos guardavam para si a igreja grande. A gente da freguesia tinha esta, pequena, encostada à parede norte da outra e feita talvez na década de 1160. Media uns 20 metros de comprimento e 6 de largura. Mais tarde, rezavam nela também as cónegas da casa vizinha, as Donas.',
      ru: 'Большую церковь каноники берегли для себя. У прихожан была эта, маленькая, прислонённая к её северной стене; построили её, вероятно, в 1160-х годах. Метров 20 в длину и 6 в ширину. Позже в ней молились и каноникессы из соседней обители, Донаш.',
    },
    today: {
      en: 'About 1530 it became a lecture hall, and the parish got a new church on the other side, today the Café Santa Cruz. The place and size of the old one are worked out from written accounts. What it looked like is a guess.',
      pt: 'Por volta de 1530 passou a sala de aulas, e a freguesia teve igreja nova do outro lado, hoje o Café Santa Cruz. O lugar e o tamanho da antiga foram deduzidos de documentos. O aspeto é uma suposição.',
      ru: 'Около 1530 года её превратили в зал для лекций, а приход получил новую церковь с другой стороны, теперь это кафе «Санта-Круш». Место и размер старой выведены из документов. Как она выглядела, предположено.',
    },
  },
  'donas-convent': {
    name: { en: 'Convent of the Donas', pt: 'Convento das Donas', ru: 'Обитель Донаш' },
    about: {
      en: 'The canonesses of Santa Cruz were called Donas, the ladies. They had once lived elsewhere; this house beside the parish church dates from the first half of the 15th century, perhaps from about 1414. There were ten of them when it was closed in 1527. The canons then pulled it down and built their new gate court here.',
      pt: 'Às cónegas de Santa Cruz chamavam Donas. Tinham vivido antes noutro lugar; esta casa, junto à igreja paroquial, é da primeira metade do século XV, talvez de cerca de 1414. Eram dez quando foi extinta, em 1527. Os cónegos deitaram-na então abaixo e fizeram aqui o novo claustro da Portaria.',
      ru: 'Каноникесс Санта-Круш называли Донаш, «госпожи». Раньше они жили в другом месте, а этот дом рядом с приходской церковью появился в первой половине XV века, вероятно, около 1414 года. Когда в 1527 году обитель закрыли, их было десять. Каноники снесли дом и построили здесь новый двор с воротами.',
    },
    today: {
      en: 'Nothing is left of it; the town hall stands on its ground. That it was here is on record. The plan with the little cloister and the walled yard is J. de Alarcão’s, and he calls it highly hypothetical.',
      pt: 'Nada resta dela; no seu terreno estão os Paços do Concelho. Que era aqui, está documentado. A planta, com o pequeno claustro e o terreiro murado, é de J. de Alarcão, que a diz altamente hipotética.',
      ru: 'От него ничего не осталось, на этом месте стоит ратуша. То, что он был здесь, записано в документах. План с маленьким клуатром и двором за стеной составил Ж. де Аларкан, и сам он называет его в высшей степени гипотетическим.',
    },
  },
  'santa-cruz': {
    name: { en: 'Church of Santa Cruz', pt: 'Igreja de Santa Cruz', ru: 'Церковь Санта-Круш' },
    about: {
      en: 'The church of the canons’ monastery of 1131, rebuilt in 1507–22 for King Manuel by Boitaca, Marcos Pires and Diogo de Castilho. The first two kings of Portugal, Afonso Henriques and Sancho I, lie in the chancel.',
      pt: 'A igreja do mosteiro fundado em 1131, refeita em 1507–22 para D. Manuel por Boitaca, Marcos Pires e Diogo de Castilho. Na capela-mor jazem os dois primeiros reis de Portugal, D. Afonso Henriques e D. Sancho I.',
      ru: 'Церковь монастыря 1131 года. В 1507–22 годах её заново построили для короля Мануэла Бойтака, Маркуш Пиреш и Диогу де Каштилью. В алтарной части лежат два первых короля Португалии, Афонсу Энрикеш и Саншу I.',
    },
    today: {
      en: 'It stands and can be visited, with one of its cloisters. The monastery was closed in 1834; the town hall was built on part of its ground.',
      pt: 'Está de pé e pode ser visitada, com um dos claustros. O mosteiro foi extinto em 1834; em parte do terreno construiu-se a Câmara Municipal.',
      ru: 'Стоит до сих пор, можно осмотреть её и один из клуатров. Монастырь закрыли в 1834 году, на части его земли построили ратушу.',
    },
  },
  'santa-cruz-tower-first': {
    name: { en: 'First tower of Santa Cruz', pt: 'Primeira torre de Santa Cruz', ru: 'Первая башня Санта-Круш' },
    about: {
      en: 'The oldest part of the later bell tower, on the slope above the monastery. It may be of the 12th century or only of the 13th: no document says. How high it was is a guess.',
      pt: 'A parte mais antiga da futura torre dos sinos, na encosta acima do mosteiro. Pode ser do século XII ou só do XIII: nenhum documento o diz. A altura é uma suposição.',
      ru: 'Самая старая часть будущей колокольни, на склоне над монастырём. Возможно, это XII век, а может быть, только XIII: документов нет. Высота башни угадана.',
    },
    today: {
      en: 'Nothing is left of it. The Montarroio stairs are in its place.',
      pt: 'Nada resta. No seu lugar estão as Escadas de Montarroio.',
      ru: 'От неё ничего не осталось. На этом месте лестница Монтарройу.',
    },
  },
  'santa-cruz-tower-castle': {
    name: { en: 'Tower of Montarroio', pt: 'Torre de Montarroio', ru: 'Башня Монтарройу' },
    about: {
      en: 'By the 14th century the tower of the monastery had grown into a small castle, twenty metres a side and nineteen high, with merlons round its terrace. The bells came later, about 1530.',
      pt: 'No século XIV a torre do mosteiro já era um pequeno castelo, com vinte metros de lado e dezanove de altura e ameias em volta do terraço. Os sinos vieram depois, por volta de 1530.',
      ru: 'К XIV веку монастырская башня разрослась в маленький замок: двадцать метров в стороне, девятнадцать в высоту, с зубцами вокруг террасы. Колокола появились позже, около 1530 года.',
    },
    today: {
      en: 'It was brought down in 1935 with the belfry that stood on it. The Montarroio stairs are in its place.',
      pt: 'Foi deitada abaixo em 1935 com o campanário que tinha em cima. No seu lugar estão as Escadas de Montarroio.',
      ru: 'Её обрушили в 1935 году вместе со звонницей, которая на ней стояла. На этом месте лестница Монтарройу.',
    },
  },
  'santa-cruz-bells-first': {
    name: { en: 'Bell tower of Santa Cruz', pt: 'Torre dos Sinos de Santa Cruz', ru: 'Колокольня Санта-Круш' },
    about: {
      en: 'About 1530 Prior Brás de Braga had a belfry built on top of the old tower of the monastery. Its clock, its row of small arches and its tiled roof are drawn after a view of 1669; the height is a guess.',
      pt: 'Por volta de 1530 o prior Frei Brás de Braga mandou fazer um campanário em cima da velha torre do mosteiro. O relógio, a fila de pequenos arcos e o telhado seguem uma vista de 1669; a altura é uma suposição.',
      ru: 'Около 1530 года приор Браш де Брага велел построить звонницу на старой монастырской башне. Часы, ряд маленьких арок и черепичная крыша сделаны по рисунку 1669 года, высота угадана.',
    },
    today: {
      en: 'The earthquake of 1755 shook it, and in 1758 it was built anew. The whole tower was brought down in 1935.',
      pt: 'O terramoto de 1755 abalou-o e em 1758 foi feito de novo. Toda a torre foi deitada abaixo em 1935.',
      ru: 'Землетрясение 1755 года расшатало её, и в 1758 году звонницу построили заново. Всю башню обрушили в 1935 году.',
    },
  },
  'santa-cruz-tower': {
    name: { en: 'Bell tower of Santa Cruz', pt: 'Torre dos Sinos de Santa Cruz', ru: 'Колокольня Санта-Круш' },
    about: {
      en: 'A small castle on the edge of the monastery that became its bell tower in the 16th century. Its first tower may be of the 12th century, though no document says so. The onion-shaped top was put on in 1758, after the great earthquake.',
      pt: 'Um pequeno castelo na orla do mosteiro que no século XVI passou a torre dos sinos. A primeira torre poderá ser do século XII, embora nenhum documento o diga. O remate em forma de bolbo é de 1758, depois do grande terramoto.',
      ru: 'Маленький замок на краю монастыря, в XVI веке ставший колокольней. Первая башня, возможно, XII века, хотя документов об этом нет. Луковичную главу поставили в 1758 году, после великого землетрясения.',
    },
    today: {
      en: 'It was in ruins and was brought down on purpose on 3 January 1935. The Montarroio stairs are in its place.',
      pt: 'Estava em ruínas e foi deitada abaixo de propósito a 3 de janeiro de 1935. No seu lugar estão as Escadas de Montarroio.',
      ru: 'Она обветшала, и 3 января 1935 года её намеренно обрушили. На этом месте теперь лестница Монтарройу.',
    },
  },
  manga: {
    name: { en: 'Manga Fountain', pt: 'Jardim da Manga', ru: 'Фонтан Манга' },
    about: {
      en: 'A domed fountain with four small round chapels, built by João de Ruão in 1533 in the middle of a cloister of Santa Cruz. It is an image of the source of life. By legend King João III drew it on his sleeve, in Portuguese manga.',
      pt: 'Uma fonte com cúpula e quatro capelinhas redondas, obra de João de Ruão, de 1533, no meio de um claustro de Santa Cruz. É uma imagem da fonte da vida. Diz a lenda que D. João III a desenhou na manga do gibão.',
      ru: 'Фонтан под куполом с четырьмя круглыми часовенками. Жуан де Руан построил его в 1533 году посреди одного из клуатров Санта-Круш как образ источника жизни. По преданию, король Жуан III набросал его на рукаве, по-португальски manga.',
    },
    today: {
      en: 'The cloister round it is gone. The fountain stands in the open behind the church of Santa Cruz.',
      pt: 'O claustro em volta desapareceu. A fonte está a descoberto, nas traseiras da igreja de Santa Cruz.',
      ru: 'Клуатра вокруг больше нет. Фонтан стоит под открытым небом за церковью Санта-Круш.',
    },
  },
  'town-hall': {
    name: { en: 'Town hall', pt: 'Câmara Municipal', ru: 'Ратуша' },
    about: {
      en: 'Built in 1876–79 by Alexandre da Conceição beside the church of Santa Cruz. The entrance cloister of the monastery, given to the town in 1834, was pulled down for it.',
      pt: 'Construída em 1876–79 por Alexandre da Conceição, ao lado da igreja de Santa Cruz. Para isso demoliu-se o claustro da portaria do mosteiro, entregue à cidade em 1834.',
      ru: 'Построена в 1876–79 годах Алешандре да Консейсаном рядом с церковью Санта-Круш. Ради неё снесли входной клуатр монастыря, который отошёл городу в 1834 году.',
    },
    today: {
      en: 'The town council has sat here since August 1879.',
      pt: 'A Câmara reúne-se aqui desde agosto de 1879.',
      ru: 'Городской совет заседает здесь с августа 1879 года.',
    },
  },
  'market-old': {
    name: { en: 'Dom Pedro V Market', pt: 'Mercado D. Pedro V', ru: 'Рынок Дона Педру V' },
    about: {
      en: 'The town moved its market here in November 1867, into the kitchen garden of the closed monastery of Santa Cruz. Until then it was held on the old square, today’s Praça do Comércio. The fish hall at its upper end was opened in 1908.',
      pt: 'A cidade mudou para aqui o mercado em novembro de 1867, para a antiga horta do Mosteiro de Santa Cruz. Até então fazia-se na praça velha, hoje Praça do Comércio. O pavilhão do peixe, no topo de cima, abriu em 1908.',
      ru: 'В ноябре 1867 года город перевёл сюда рынок, в огород закрытого монастыря Санта-Круш. Прежде торговали на старой площади, теперь это Праса-ду-Комерсиу. Рыбный павильон на верхнем конце открыли в 1908 году.',
    },
    today: {
      en: 'The market was rebuilt on the same place in 1999–2001 and is still in use; of the old one only the fish hall was kept.',
      pt: 'O mercado foi refeito no mesmo lugar em 1999–2001 e continua a funcionar; do antigo só ficou o pavilhão do peixe.',
      ru: 'В 1999–2001 годах рынок перестроили на том же месте, он работает и сейчас. От старого остался только рыбный павильон.',
    },
  },
  'market-rows-1930': {
    name: { en: 'Dom Pedro V Market', pt: 'Mercado D. Pedro V', ru: 'Рынок Дона Педру V' },
    about: {
      en: 'The market of 1867 after the works of 1928–1930: canopies along the wall, an iron gate and a second level of stalls on the slope. The low tiled roofs in the middle are still those of the old market.',
      pt: 'O mercado de 1867 depois das obras de 1928–1930: alpendres ao longo do muro, um portão de ferro e um segundo nível de bancas na encosta. Ao meio ficam ainda os telhados baixos do mercado antigo.',
      ru: 'Рынок 1867 года после работ 1928–1930 годов: навесы вдоль стены, железные ворота и второй ярус прилавков на склоне. Низкие черепичные крыши посередине ещё от старого рынка.',
    },
    today: {
      en: 'The market was rebuilt on the same place in 1999–2001 and is still in use; of the old one only the fish hall was kept.',
      pt: 'O mercado foi refeito no mesmo lugar em 1999–2001 e continua a funcionar; do antigo só ficou o pavilhão do peixe.',
      ru: 'В 1999–2001 годах рынок перестроили на том же месте, он работает и сейчас. От старого остался только рыбный павильон.',
    },
  },
  'market-halls-1940': {
    name: { en: 'Dom Pedro V Market', pt: 'Mercado D. Pedro V', ru: 'Рынок Дона Педру V' },
    about: {
      en: 'Two concrete halls in the middle, butchers and shops around, fruit on the terrace up the slope, fish in the hall of 1908. The halls were built after the middle of the 1930s; the exact year is not known.',
      pt: 'Dois pavilhões de betão ao meio, talhos e lojas à volta, a fruta no terraço da encosta, o peixe no pavilhão de 1908. Os pavilhões são posteriores a meados dos anos 1930; o ano certo não se sabe.',
      ru: 'Посередине два бетонных павильона, вокруг мясные ряды и лавки, фрукты на террасе на склоне, рыба в павильоне 1908 года. Павильоны построили после середины 1930-х, точный год неизвестен.',
    },
    today: {
      en: 'The market was rebuilt on the same place in 1999–2001 and is still in use; of the old one only the fish hall was kept.',
      pt: 'O mercado foi refeito no mesmo lugar em 1999–2001 e continua a funcionar; do antigo só ficou o pavilhão do peixe.',
      ru: 'В 1999–2001 годах рынок перестроили на том же месте, он работает и сейчас. От старого остался только рыбный павильон.',
    },
  },
  'market-fish': {
    name: { en: 'Fish hall', pt: 'Pavilhão do peixe', ru: 'Рыбный павильон' },
    about: {
      en: 'The fish hall of the market, opened on 8 March 1908 to a design by the architect Silva Pinto: walls between posts, a band of windows under the eaves, a glass lantern in the middle of the roof.',
      pt: 'O pavilhão do peixe do mercado, aberto a 8 de março de 1908, com projeto do arquiteto Silva Pinto: paredes entre pilares, uma faixa de janelas sob o beiral e um lanternim de vidro a meio do telhado.',
      ru: 'Рыбный павильон рынка, открытый 8 марта 1908 года по проекту архитектора Силвы Пинту: стены между столбами, лента окон под карнизом и стеклянный фонарь посреди крыши.',
    },
    today: {
      en: 'It was restored in 1999–2001 and is part of the market still.',
      pt: 'Foi recuperado em 1999–2001 e continua a fazer parte do mercado.',
      ru: 'В 1999–2001 годах его восстановили, он и сейчас часть рынка.',
    },
  },
  market: {
    name: { en: 'Town market', pt: 'Mercado Municipal', ru: 'Городской рынок' },
    about: {
      en: 'The market has been here since 1867, when it moved into the kitchen garden of the closed monastery of Santa Cruz. The long hall of two floors was built in 1999–2001; the square one beside it is the fish hall of 1908.',
      pt: 'O mercado está aqui desde 1867, quando se mudou para a antiga horta do Mosteiro de Santa Cruz. O pavilhão comprido, de dois pisos, é de 1999–2001; o quadrado, ao lado, é o do peixe, de 1908.',
      ru: 'Рынок здесь с 1867 года, когда он переехал в огород закрытого монастыря Санта-Круш. Длинный зал в два этажа построен в 1999–2001 годах. Квадратный рядом остался от старого рынка, это рыбный павильон 1908 года.',
    },
    today: {
      en: 'It is a working market. The lift beside it goes up towards the upper town.',
      pt: 'É um mercado em funcionamento. O elevador ao lado sobe em direção à Alta.',
      ru: 'Рынок работает. Лифт рядом поднимает к верхнему городу.',
    },
  },

  // ---- on the town wall ------------------------------------------------------------
  anto: {
    name: { en: 'Tower of Anto', pt: 'Torre de Anto', ru: 'Башня Анту' },
    about: {
      en: 'A tower of the town wall, turned into a house by the early 16th century. In the 19th it got a top floor, a hipped roof and a great chimney. In October 1890 the poet António Nobre took a room here for a few days, and the tower bears the short name he gave himself.',
      pt: 'Uma torre da muralha, transformada em casa até ao início do século XVI. No século XIX ganhou o último andar, o telhado de quatro águas e a grande chaminé. Em outubro de 1890 o poeta António Nobre teve aqui quarto por uns dias, e a torre ficou com o nome que ele dava a si próprio.',
      ru: 'Башня городской стены, к началу XVI века переделанная в дом. В XIX веке она получила верхний этаж, четырёхскатную крышу и большую трубу. В октябре 1890 года здесь несколько дней снимал комнату поэт Антониу Нобре, и башню зовут так, как он сокращал своё имя.',
    },
    today: {
      en: 'The town’s museum of the Coimbra guitar and fado is in it. A bit of the wall’s walk is kept beside it.',
      pt: 'Tem hoje o Núcleo da Guitarra e do Fado de Coimbra, do Museu Municipal. Conserva ainda um pouco do caminho de ronda da muralha.',
      ru: 'Теперь в ней городской музей коимбрской гитары и фаду. Уцелел и кусочек хода по стене.',
    },
  },
  'anto-old': {
    name: { en: 'Tower of the Prior of Ameal', pt: 'Torre do Prior do Ameal', ru: 'Башня приора Амеала' },
    about: {
      en: 'A tower of the town wall with people living in it. Martim Domingues, prior of Ameal, leased it in the late 15th century and still lived here in 1514; it kept his title for centuries. How high it was then is not known: here it stands a storey lower than today, which is a guess.',
      pt: 'Uma torre da muralha com gente a viver dentro. Martim Domingues, prior do Ameal, tomou-a de aforamento no fim do século XV e ainda aqui morava em 1514; durante séculos guardou o título dele. Não se sabe que altura tinha então: aqui está um andar mais baixa do que hoje, e isso é uma suposição.',
      ru: 'Башня городской стены, в которой жили люди. Мартин Домингеш, приор Амеала, взял её в аренду в конце XV века и ещё жил здесь в 1514 году; его титул она носила много веков. Какой высоты она была тогда, неизвестно: здесь она на этаж ниже нынешней, и это догадка.',
    },
    today: {
      en: 'Today it is a floor higher and bears the name of Tower of Anto, after the poet António Nobre. The town’s museum of the Coimbra guitar and fado is in it.',
      pt: 'Tem hoje mais um andar e o nome de Torre de Anto, dado pelo poeta António Nobre. Tem o Núcleo da Guitarra e do Fado de Coimbra.',
      ru: 'Теперь она на этаж выше и зовётся башней Анту в память о поэте Антониу Нобре. В ней городской музей коимбрской гитары и фаду.',
    },
  },
  'colegio-novo': {
    name: { en: 'New College', pt: 'Colégio Novo', ru: 'Новая коллегия' },
    about: {
      en: 'The college of the canons of Santa Cruz, begun in 1593 on the town wall, where the gate called Porta Nova was. Its church was hallowed in 1637. It was also known as the College of Wisdom, da Sapiência.',
      pt: 'O colégio dos cónegos de Santa Cruz, começado em 1593 sobre a muralha, no lugar da Porta Nova. A igreja foi sagrada em 1637. Também se chamava Colégio da Sapiência.',
      ru: 'Коллегия каноников Санта-Круш. Её начали в 1593 году на городской стене, на месте ворот Порта-Нова, церковь освятили в 1637 году. Другое её имя Сапиенсия, коллегия Мудрости.',
    },
    today: {
      en: 'From 1841 the Misericórdia kept its orphans here. A fire damaged the building in 1967; the University’s Faculty of Psychology is in it now.',
      pt: 'Desde 1841 foi da Misericórdia, que aqui recolhia os órfãos. Um incêndio danificou-o em 1967; hoje é a Faculdade de Psicologia da Universidade.',
      ru: 'С 1841 года братство Мизерикордия держало здесь сиротский приют. В 1967 году здание пострадало от пожара, теперь в нём психологический факультет университета.',
    },
  },
  synagogue: {
    name: { en: 'Synagogue', pt: 'Sinagoga', ru: 'Синагога' },
    about: {
      en: 'The old Jewish quarter lay under the wall, along today’s Rua do Corpo de Deus. It is on record from the 1130s and is likely older. The synagogue stood on or near the spot where the chapel of Corpo de Deus was built in the 1360s; its place here is approximate and its look is made up.',
      pt: 'A Judiaria Velha ficava junto à muralha, ao longo da atual Rua do Corpo de Deus. Há documentos dela desde a década de 1130, e será mais antiga. A sinagoga ficava no sítio, ou perto do sítio, onde na década de 1360 se ergueu a Capela do Corpo de Deus; aqui, o lugar é aproximado e o aspeto é inventado.',
      ru: 'Старый еврейский квартал лежал под стеной, вдоль нынешней улицы Руа-ду-Корпу-де-Деуш. Он известен с 1130-х годов, а возник, вероятно, раньше. Синагога стояла там же или почти там же, где в 1360-х годах построили часовню Корпу-де-Деуш; здесь её место показано приблизительно, а вид придуман.',
    },
    today: {
      en: 'The siege of 1373 left much of the quarter in ruins, and a new Jewish quarter was marked out on the Rua Direita; yet in 1395 Jews and Christians still lived here. In 2013 a Jewish ritual bath was found close by, in the Rua Visconde da Luz; it can be visited by booking.',
      pt: 'O cerco de 1373 deixou boa parte do bairro em ruínas e demarcou-se uma nova judiaria na Rua Direita; em 1395, porém, ainda aqui viviam judeus e cristãos. Em 2013 descobriu-se ali perto, na Rua Visconde da Luz, um banho ritual judaico, que se visita com marcação.',
      ru: 'После осады 1373 года немалая часть квартала лежала в развалинах, и евреям отвели новый, на улице Руа-Дирейта; но и в 1395 году здесь ещё жили евреи и христиане. В 2013 году неподалёку, на улице Руа-Вишконде-да-Луш, нашли еврейскую ритуальную баню, в неё пускают по записи.',
    },
  },
  estrela: {
    name: { en: 'Estrela College', pt: 'Colégio da Estrela', ru: 'Коллегия Эштрела' },
    about: {
      en: 'The college of Santo António da Estrela, begun by Franciscan friars in 1715 by the gate of Belcouce, which then ceased to be one. Its corner with five sides stands on the foot of the old tower beside the gate.',
      pt: 'O Colégio de Santo António da Estrela, começado por frades franciscanos em 1715 junto à Porta de Belcouce, que então deixou de servir. O corpo de cinco faces assenta na base da antiga torre que ficava ao lado da porta.',
      ru: 'Коллегия Санту-Антониу-да-Эштрела, которую францисканцы начали в 1715 году у ворот Белкоуси; сами ворота тогда перестали служить. Её пятигранный выступ стоит на основании старой башни, что была рядом с воротами.',
    },
    today: {
      en: 'It was closed in 1834, later served as a pasta and biscuit factory, and burnt out in the small hours of 27 January 1895. A house begun in 1923 by the architect Raul Lino stands here and keeps a small part of the old tower.',
      pt: 'Foi extinto em 1834, serviu depois de fábrica de massas e bolachas e ardeu na madrugada de 27 de janeiro de 1895. Está aqui uma casa do arquiteto Raul Lino, começada em 1923, que guarda uma pequena parte da antiga torre.',
      ru: 'В 1834 году её закрыли, потом здесь делали макароны и печенье, а в ночь на 27 января 1895 года здание сгорело. Теперь здесь дом архитектора Раула Лину, начатый в 1923 году, в нём уцелела малая часть старой башни.',
    },
  },
  'roman-arch': {
    name: { en: 'Roman arch', pt: 'Arco romano', ru: 'Римская арка' },
    about: {
      en: 'A square arch open to its four sides, by the way up from the bridge. Two writers of the 17th century saw what was left of it and likened it to an arch in Rome. When it was built, how large it was and how it ended at the top are guesses.',
      pt: 'Um arco quadrado, aberto dos quatro lados, junto à subida da ponte. Dois autores do século XVII viram o que dele restava e compararam-no a um arco de Roma. A data, o tamanho e o remate são suposições.',
      ru: 'Квадратная арка, открытая на четыре стороны, у подъёма от моста. Два автора XVII века видели её остатки и сравнили их с аркой в Риме. Когда её построили, какой величины она была и чем завершалась, предположено.',
    },
    today: {
      en: 'What was left of it was gone by 1786. In May 2001 stones like the foot of a pier came to light in the Rua da Estrela; the place shown here goes by them, give or take ten metres.',
      pt: 'O que restava já não existia em 1786. Em maio de 2001 apareceram na Rua da Estrela pedras que parecem a base de um pilar; o lugar que aqui se mostra segue esse achado, com um erro de uns dez metros.',
      ru: 'К 1786 году не осталось и руин. В мае 2001 года на улице Руа-да-Эштрела открылись камни, похожие на основание опоры; место здесь показано по ним, с точностью метров до десяти.',
    },
  },
  'roman-arch-ruin': {
    name: { en: 'Roman arch in ruins', pt: 'Ruína do arco romano', ru: 'Руины римской арки' },
    about: {
      en: 'What was left of a square Roman arch beside the gate of Belcouce. In 1636 two of its columns still stood; the third was built into the town wall, and the fourth had been taken away to clear the road to the bridge.',
      pt: 'O que restava de um arco romano quadrado, ao lado da Porta de Belcouce. Em 1636 ainda estavam de pé duas colunas; a terceira ficara metida na muralha e a quarta tinha sido retirada para desafogar o caminho da ponte.',
      ru: 'Остаток квадратной римской арки рядом с воротами Белкоуси. В 1636 году ещё стояли две её колонны; третью встроили в городскую стену, а четвёртую убрали, чтобы освободить дорогу к мосту.',
    },
    today: {
      en: 'It was gone by 1786 and nothing of it can be seen; 1778 is often given, but that may be another arch. It stood by today’s Couraça da Estrela.',
      pt: 'Em 1786 já não existia e nada dele se vê; aponta-se muitas vezes 1778, mas pode tratar-se de outro arco. Ficava junto à atual Couraça da Estrela.',
      ru: 'К 1786 году её уже не было, и увидеть от неё ничего нельзя; часто называют 1778 год, но он может относиться к другой арке. Она стояла у нынешней улицы Кораса-да-Эштрела.',
    },
  },
  'portagem-door': {
    name: { en: 'Gate at the foot of the Calçada', pt: 'Porta ao fundo da Calçada', ru: 'Ворота у начала Калсады' },
    about: {
      en: 'The toll yard may already have had a gate towards the Calçada. A lease of 1522 distinguishes it from the bridge gate. Its earlier date, outline and height are conjectural.',
      pt: 'O recinto da Portagem talvez já tivesse uma porta para a Calçada. Um aforamento de 1522 distingue-a da porta da ponte. A data mais antiga, a forma e a altura são hipóteses.',
      ru: 'Из ограждённого двора Портажен на Калсаду могли вести ворота. В договоре 1522 года их отличают от мостовых ворот. Существование ворот до этой даты, их форма и высота предположительны.',
    },
    today: {
      en: 'The Calçada is now Rua Ferreira Borges. The gate has disappeared.',
      pt: 'A Calçada é hoje a Rua Ferreira Borges. A porta desapareceu.',
      ru: 'Калсада теперь называется Руа Феррейра Боржеш. Ворота не сохранились.',
    },
  },
  'portagem-arch': {
    name: { en: 'Arch of the Calçada', pt: 'Arco da Calçada', ru: 'Арка Калсады' },
    about: {
      en: 'A passage joined two houses over the entrance to the Calçada. The turrets in the 1570 view follow Hoefnagel and may be artistic licence. Whether this was the Arco dos Contos where the king was welcomed in 1570 is uncertain.',
      pt: 'Um passadiço unia duas casas sobre a entrada da Calçada. Os torreões na vista de 1570 seguem a gravura de Hoefnagel e podem ser fantasia. É incerta a identificação com o Arco dos Contos onde o rei foi recebido em 1570.',
      ru: 'В начале Калсады переход над улицей соединял два дома. Башенки в сцене 1570 года взяты с гравюры Хуфнагеля и могут быть вымыслом. Неясно, та ли это арка Контуш, у которой встречали короля в 1570 году.',
    },
    today: {
      en: 'The last arch here, a passage from house to house, was pulled down in January 1859 to stop a fire. The Calçada is now the Rua Ferreira Borges.',
      pt: 'O último arco deste sítio, um passadiço entre duas casas, foi demolido em janeiro de 1859 para travar um incêndio. A Calçada é hoje a Rua Ferreira Borges.',
      ru: 'Последнюю арку на этом месте, переход между двумя домами, снесли в январе 1859 года, чтобы остановить пожар. Калсада теперь зовётся улицей Феррейры Боржеша.',
    },
  },
  'alegria-arch': {
    name: { en: 'Arch of Alegria', pt: 'Arco da Alegria', ru: 'Арка Алегрия' },
    about: {
      en: 'The Arch of Joy at the start of the road up the river. A survey of the street of about 1775 draws it: one tall opening, a row of stone urns along the top and a little domed temple in the middle. This version dates from the work of 1720. The position of an earlier opening is uncertain.',
      pt: 'O arco no começo do caminho que segue rio acima. Um levantamento da rua, de cerca de 1775, desenha-o: um só vão alto, uma fila de urnas de pedra no topo e, ao meio, um pequeno templete com cúpula. Esta configuração data das obras de 1720. A posição de uma passagem anterior é incerta.',
      ru: '«Арка радости» в начале дороги вверх по реке. Она начерчена на обмере улицы около 1775 года: один высокий проём, ряд каменных ваз наверху и маленький храм с куполом посередине. Здесь показана арка после работ 1720 года. Место более раннего прохода неизвестно.',
    },
    today: {
      en: 'It was pulled down on 19 November 1842. Its name lives on in the Rua da Alegria, which began here.',
      pt: 'Foi demolido em 19 de novembro de 1842. O nome ficou na Rua da Alegria, que começava aqui.',
      ru: 'Её снесли 19 ноября 1842 года. Имя осталось за улицей Руа-да-Алегрия, которая здесь начиналась.',
    },
  },
  pillory: {
    name: { en: 'Pillory', pt: 'Pelourinho', ru: 'Позорный столб' },
    about: {
      en: 'The mark of the town’s own justice: a tall stone column on steps, with four bent iron arms and a vane at the top: a flag, a sphere under it and the cross of Christ above. It was moved here from another square by 1611 and is drawn on the street’s survey of about 1775.',
      pt: 'O sinal da justiça do concelho: uma coluna alta de pedra sobre degraus, com quatro ferros curvos e um cata-vento no topo: uma bandeira, uma esfera por baixo e a cruz de Cristo por cima. Veio de outra praça até 1611 e está desenhado no levantamento da rua de cerca de 1775.',
      ru: 'Знак собственного суда города: высокая каменная колонна на ступенях, наверху четыре гнутых железных рога и флюгер: флажок, под ним сфера, над ним крест ордена Христа. Сюда его перенесли с другой площади не позже 1611 года; он начерчен на обмере улицы около 1775 года.',
    },
    today: {
      en: 'The council ordered it away in October 1836. The vane is kept in the town’s museum. Its place is good to about 15 metres.',
      pt: 'A câmara mandou tirá-lo em outubro de 1836. O cata-vento guarda-se no museu municipal. O lugar tem um erro de uns 15 metros.',
      ru: 'Город велел убрать его в октябре 1836 года. Флюгер хранится в городском музее. Место показано с точностью метров до 15.',
    },
  },
  'portagem-chapel': {
    name: { en: 'Chapel of the Portagem', pt: 'Capela da Portagem', ru: 'Часовня на Портажень' },
    about: {
      en: 'A small chapel by the tower of the bridge. One account says it was built in 1660 and 1661, so that the prisoners across the square could hear mass; another, that a couple had it built in 1676 and 1677. It was made anew in 1737 to 1739. The survey of about 1775 shows its open arch and its little bell.',
      pt: 'Uma pequena capela junto à torre da ponte. Segundo uns, fez-se em 1660 e 1661, para os presos do outro lado do largo ouvirem missa; segundo outros, mandou-a fazer um casal em 1676 e 1677. Foi refeita entre 1737 e 1739. O levantamento de cerca de 1775 mostra o arco aberto e a pequena sineira.',
      ru: 'Маленькая часовня у мостовой башни. По одним известиям, её построили в 1660 и 1661 годах, чтобы заключённые через площадь могли слышать мессу; по другим, её заказали супруги в 1676 и 1677 годах. В 1737–1739 годах её построили заново. На обмере около 1775 года видны открытая арка и маленький колокол.',
    },
    today: {
      en: 'It was pulled down in 1835 or 1836 together with the pillory. Its place is good to about 8 metres.',
      pt: 'Foi demolida em 1835 ou 1836, juntamente com o pelourinho. O lugar tem um erro de uns 8 metros.',
      ru: 'Её снесли в 1835 или 1836 году вместе с позорным столбом. Место показано с точностью метров до 8.',
    },
  },
  'arco-pequeno-1227': {
    name: { en: 'Little Arch of Almedina', pt: 'Arco Pequeno de Almedina', ru: 'Малая арка Алмедины' },
    about: {
      en: 'The gate of the barbican, the low wall in front of the town wall. A paper of 1227 has houses on “the arch of the gate of Almedina”, one of 1408 has houses over the gate. One scholar takes them for this arch, another holds that its shape is of about 1500. So it is drawn plain, with one floor on it, and that floor is a guess.',
      pt: 'A porta da barbacã, o muro baixo diante da muralha. Um documento de 1227 tem casas «sobre o arco da Porta de Almedina», outro de 1408 casas sobre a porta. Um estudioso toma-os por este arco, outro diz que a forma dele é de cerca de 1500. Por isso está desenhado liso, com um piso em cima, e esse piso é uma suposição.',
      ru: 'Ворота барбакана, низкой стены перед городской стеной. В бумаге 1227 года дома стоят «над аркой ворот Алмедины», в бумаге 1408 года над воротами. Один учёный видит в них эту самую арку, другой считает, что её форма появилась около 1500 года. Поэтому она показана простой, с одним этажом наверху, и этот этаж предположен.',
    },
    today: {
      en: 'The arch still stands. Go in from the Rua Ferreira Borges towards the tower of Almedina: it is the first arch, before the big one.',
      pt: 'Está de pé. Entra-se pela Rua Ferreira Borges em direção à torre de Almedina: é o primeiro arco, antes do grande.',
      ru: 'Арка стоит. С улицы Феррейры Боржеша поверните к башне Алмедина: это первая арка, перед большой.',
    },
  },
  'arco-pequeno-houses': {
    name: { en: 'Little Arch of Almedina', pt: 'Arco Pequeno de Almedina', ru: 'Малая арка Алмедины' },
    about: {
      en: 'The gate of the barbican, with houses on top of it. Over the arch stands the Virgin, and under her are the arms of the king; so it was called the arch of Our Lady too. The town’s books have houses on it in 1678, 1745 and 1768. The two upper floors, low and of timber, are drawn after a picture of 1921; how they looked before is a guess.',
      pt: 'A porta da barbacã, com casas em cima. Sobre o arco está a Virgem e por baixo dela as armas do rei; por isso lhe chamaram também Arco de Nossa Senhora. Os livros da câmara dão-lhe casas em 1678, 1745 e 1768. Os dois pisos de cima, baixos e de madeira, seguem um desenho de 1921; como eram antes é uma suposição.',
      ru: 'Ворота барбакана, на которых стоят дома. Над аркой Богоматерь, под ней королевский герб, поэтому её звали и аркой Богоматери. В городских книгах дома на ней есть в 1678, 1745 и 1768 годах. Два верхних этажа, низких и деревянных, показаны по рисунку 1921 года; какими они были раньше, можно только предполагать.',
    },
    today: {
      en: 'The arch stands before the tower of Almedina. The upper floors were taken down in the 1920s; one is left.',
      pt: 'O arco está de pé, diante da torre de Almedina. Os pisos de cima foram demolidos na década de 1920; ficou um.',
      ru: 'Арка стоит перед башней Алмедина. Верхние этажи сняли в 1920-х годах, один остался.',
    },
  },
  'arco-pequeno-merlons': {
    name: { en: 'Little Arch of Almedina', pt: 'Arco Pequeno de Almedina', ru: 'Малая арка Алмедины' },
    about: {
      en: 'The gate of the barbican after the works of the 1920s. The upper floors, poor and makeshift, were taken off, and the one that was left got a row of merlons. The Virgin stood in a wooden case. The arch was made a national monument in 1921.',
      pt: 'A porta da barbacã depois das obras da década de 1920. Os pisos de cima, abarracados, foram demolidos, e o que ficou recebeu uma fila de ameias. A Virgem estava num nicho de madeira. O arco é monumento nacional desde 1921.',
      ru: 'Ворота барбакана после работ 1920-х годов. Верхние этажи, бедные и сколоченные наспех, сняли, а оставшийся украсили зубцами. Богоматерь стояла в деревянном киоте. С 1921 года арка числится национальным памятником.',
    },
    today: {
      en: 'The arch still stands, but the merlons and the wooden case were taken away in 1970 and 1971.',
      pt: 'Está de pé, mas as ameias e o nicho de madeira foram tirados em 1970 e 1971.',
      ru: 'Арка стоит, но зубцы и деревянный киот убрали в 1970 и 1971 годах.',
    },
  },
  'arco-pequeno': {
    name: { en: 'Little Arch of Almedina', pt: 'Arco Pequeno de Almedina', ru: 'Малая арка Алмедины' },
    about: {
      en: 'The gate of the barbican, the low wall that stood before the town wall. Some scholars date it to about 1227, others to about 1500. The holes for its hinges can still be seen. Over it are the Virgin and the king’s arms, both of the 16th century, and beside them a balcony door in a carved frame.',
      pt: 'A porta da barbacã, o muro baixo que havia diante da muralha. Uns estudiosos datam-na de cerca de 1227, outros de cerca de 1500. Ainda se veem os encaixes dos gonzos. Em cima estão a Virgem e as armas do rei, do século XVI, e ao lado uma porta de sacada com moldura lavrada.',
      ru: 'Ворота барбакана, низкой стены перед городской стеной. Одни учёные относят их примерно к 1227 году, другие к 1500. До сих пор видны гнёзда от петель. Наверху Богоматерь и королевский герб, оба XVI века, рядом балконная дверь в резной раме.',
    },
    today: {
      en: 'It stands. Go in from the Rua Ferreira Borges towards the tower of Almedina: it is the first arch, before the big one.',
      pt: 'Está de pé. Entra-se pela Rua Ferreira Borges em direção à torre de Almedina: é o primeiro arco, antes do grande.',
      ru: 'Арка стоит. С улицы Феррейры Боржеша поверните к башне Алмедина: это первая арка, перед большой.',
    },
  },
  'dona-filipa-arch': {
    name: { en: 'Arch of Dona Filipa', pt: 'Arco de D. Filipa', ru: 'Арка доны Филипы' },
    about: {
      en: 'A house over the street, joining two great houses on its two sides. Papers name the arch already in 1584. Later it was also called Arco do Trovão, after a man of that name who lived by it. That it stood is certain; its place is worked out from where the two houses face one another, and its look is a guess.',
      pt: 'Uma casa por cima da rua, a ligar as duas casas nobres de um lado e do outro. Os documentos falam do arco já em 1584. Mais tarde chamaram-lhe também Arco do Trovão, do apelido de um morador. É certo que existiu; o lugar deduz-se do sítio onde as duas casas ficam frente a frente, e o aspeto é uma suposição.',
      ru: 'Дом над улицей, который соединял два больших дома по её сторонам. Бумаги называют арку уже в 1584 году. Позже её звали и аркой Трован, по фамилии жильца. Арка точно была; место выведено из того, где два дома стоят друг против друга, а вид предположен.',
    },
    today: {
      en: 'It was pulled down in August 1893. The Rua dos Coutinhos is open to the sky.',
      pt: 'Foi demolido em agosto de 1893. A Rua dos Coutinhos está hoje a céu aberto.',
      ru: 'Её снесли в августе 1893 года. Над улицей Руа-душ-Котиньюш теперь открытое небо.',
    },
  },
  'deao-velho-arch': {
    name: { en: 'Arch of Deão Velho', pt: 'Arco do Deão Velho', ru: 'Арка Деан-Велью' },
    about: {
      en: 'No house stood on this arch: it only carried a water pipe over the street. Its name must come from Dr António Velho, who had houses beside it. It was very near the arch of Dona Filipa; the exact place, the first year and the look are guesses.',
      pt: 'Sobre este arco não havia casa: só levava um cano de água por cima da rua. O nome deve vir do Dr. António Velho, que tinha casas ao lado. Ficava muito perto do Arco de D. Filipa; o lugar exato, o primeiro ano e o aspeto são suposições.',
      ru: 'Дома на этой арке не было: она лишь несла через улицу водопроводную трубу. Имя, видимо, от доктора Антониу Велью: рядом стояли его дома. Она стояла совсем близко от арки доны Филипы; точное место, первый год и вид предположены.',
    },
    today: {
      en: 'It was pulled down in 1893, like its neighbour.',
      pt: 'Foi demolido em 1893, como o vizinho.',
      ru: 'Её снесли в 1893 году, как и соседнюю.',
    },
  },
  'ivo-arch': {
    name: { en: 'Arch of Ivo', pt: 'Arco do Ivo', ru: 'Арка Иву' },
    about: {
      en: 'A passage under houses, where a lane left the Rua Direita. The town’s book of 1678 has “houses in the Rua Direita over the passage”. The name of Ivo came only in the early 19th century. How the houses looked is a guess.',
      pt: 'Uma passagem por baixo de casas, onde uma viela saía da Rua Direita. O tombo de 1678 fala de “casas na Rua Direita sobre o passadiço”. O nome de Ivo só aparece no começo do século XIX. O aspeto das casas é uma suposição.',
      ru: 'Проход под домами там, где от улицы Руа-Дирейта отходил переулок. В городской книге 1678 года записаны «дома на Руа-Дирейта над проходом». Имя Иву появилось лишь в начале XIX века. Как выглядели дома, предположено.',
    },
    today: {
      en: 'It was pulled down in the 1950s, with the houses on both sides; the exact year is not known.',
      pt: 'Foi demolido na década de 1950, com as casas dos dois lados; o ano certo não se sabe.',
      ru: 'Её снесли в 1950-х годах вместе с домами по обе стороны; точный год неизвестен.',
    },
  },
  'cruzes-arch': {
    name: { en: 'Arch of the Crosses', pt: 'Arco das Cruzes', ru: 'Арка Крестов' },
    about: {
      en: 'An arch of cut stone at the mouth of a narrow lane. The lane is called by its name in 1724 and 1778, and on 26 May 1797 the arch still stood. Its size is a guess.',
      pt: 'Um arco de cantaria à entrada de um beco estreito. O beco tem o nome dele em 1724 e 1778, e a 26 de maio de 1797 o arco ainda lá estava. As medidas são uma suposição.',
      ru: 'Арка из тёсаного камня в начале узкого переулка. По ней он назван в 1724 и 1778 годах, а 26 мая 1797 года арка ещё стояла. Её размеры предположены.',
    },
    today: {
      en: 'It is long gone, and nobody wrote down when. The lane is still called Beco das Cruzes.',
      pt: 'Desapareceu há muito e ninguém registou quando. O beco ainda se chama Beco das Cruzes.',
      ru: 'Её давно нет, и никто не записал, когда она исчезла. Переулок до сих пор зовётся Беку-даш-Крузиш.',
    },
  },
  'portagem-gaol': {
    name: { en: 'Gaol of the Portagem', pt: 'Cadeia da Portagem', ru: 'Тюрьма на Портажень' },
    about: {
      en: 'The town began this gaol in 1592. It was for common people, and most of them had not been tried yet. They begged through the bars from whoever came over the bridge. Its shape follows a photograph of 1856; that it was the same in 1660 is a guess.',
      pt: 'A cidade começou esta cadeia em 1592. Era para a gente comum, e a maior parte ainda não tinha sido julgada. Pediam esmola pelas grades a quem vinha da ponte. A forma segue uma fotografia de 1856; que já fosse assim em 1660 é uma suposição.',
      ru: 'Город начал строить эту тюрьму в 1592 году. Она была для простых людей, и большинство ещё ждало суда. Через решётки они просили милостыню у тех, кто шёл с моста. Вид взят с фотографии 1856 года; что она была такой и в 1660 году, предположено.',
    },
    today: {
      en: 'The prisoners were led away in September 1856 and the gaol was pulled down. In 1875 a house was built on its plot.',
      pt: 'Os presos saíram em setembro de 1856 e a cadeia foi demolida. Em 1875 fez-se uma casa no lugar dela.',
      ru: 'Заключённых увели в сентябре 1856 года, и тюрьму снесли. В 1875 году на её месте построили дом.',
    },
  },
  'santo-cristo-chapel': {
    name: { en: 'Chapel of the Christ of the Fevers', pt: 'Santo Cristo das Maleitas', ru: 'Санту-Кришту-даш-Малейташ' },
    about: {
      en: 'A small chapel round a stone cross by the road out of the castle gate. People prayed here against the marsh fevers, maleitas. The town’s books name it in 1678 and 1768. Its exact place, its look and its years are guesses.',
      pt: 'Uma capelinha à volta de um cruzeiro, junto à estrada que saía da porta do castelo. Rezava-se aqui contra as febres dos pauis, as maleitas. Os livros da câmara nomeiam-na em 1678 e 1768. O lugar exato, o aspeto e os anos são suposições.',
      ru: 'Маленькая часовня вокруг каменного креста у дороги из ворот замка. Здесь молились об исцелении от болотной лихорадки, малейташ. Городские книги называют её в 1678 и 1768 годах. Точное место, вид и годы предположены.',
    },
    today: {
      en: 'Nothing is left of it. A stone cross of this name is in the Machado de Castro museum.',
      pt: 'Nada resta dela. Uma cruz de pedra com este nome está no Museu Machado de Castro.',
      ru: 'От неё ничего не осталось. Каменный крест с этим именем хранится в музее Машаду де Каштру.',
    },
  },
  'sao-martinho-chapel': {
    name: { en: 'Chapel of São Martinho', pt: 'Ermida de São Martinho', ru: 'Часовня Сан-Мартинью' },
    about: {
      en: 'A hermitage by the great arch of the aqueduct, beside the wall of the college of Tomar. It is in the town’s book of 1532, and in 1561 it says where a road to Celas began. No picture of it is known: its look is a guess, its place is good to about 25 metres.',
      pt: 'Uma ermida junto ao arco nobre do aqueduto, ao lado do muro do colégio de Tomar. Está no tombo de 1532, e em 1561 serve para dizer onde começava um caminho para Celas. Não se conhece imagem dela: o aspeto é uma suposição, o lugar tem um erro de uns 25 metros.',
      ru: 'Часовня у парадной арки акведука, рядом с оградой коллегии Томар. Она есть в городской книге 1532 года, а в 1561 году по ней объясняли, где начинается дорога в Селаш. Её изображений не нашли: вид предположен, место верно метров до 25.',
    },
    today: {
      en: 'It was a ruin by 1875 and is gone. The arch of the aqueduct beside it still stands.',
      pt: 'Em 1875 já era uma ruína, e desapareceu. O arco do aqueduto ao lado ainda existe.',
      ru: 'К 1875 году она лежала в руинах, потом исчезла. Арка акведука рядом с ней стоит и теперь.',
    },
  },
  'sao-martinho-chapel-ruin': {
    name: { en: 'Chapel of São Martinho', pt: 'Ermida de São Martinho', ru: 'Часовня Сан-Мартинью' },
    about: {
      en: 'What was left of the old hermitage by the great arch of the aqueduct. The plan of 1845 still marks it; in 1875 a scholar who went through the town’s papers calls it a ruin. How much still stood is a guess.',
      pt: 'O que restava da antiga ermida junto ao arco nobre do aqueduto. A planta de 1845 ainda a marca; em 1875 um estudioso que leu os papéis da câmara chama-lhe ruína. Quanto ainda estava de pé é uma suposição.',
      ru: 'Остатки старой часовни у парадной арки акведука. На плане 1845 года она ещё есть, а в 1875 году учёный, читавший городские бумаги, назвал её руиной. Сколько от неё ещё стояло, предположено.',
    },
    today: {
      en: 'Nothing is left of it.',
      pt: 'Nada resta dela.',
      ru: 'От неё ничего не осталось.',
    },
  },
  'alpendre-da-praca': {
    name: { en: 'The town’s shed', pt: 'Alpendre do concelho', ru: 'Городской навес' },
    about: {
      en: 'In 1455 the town let this shed on the square to a butcher, Pero Vasques, and his wife. The deed speaks of a wall of stone and lime with posts on it, and of a part made into a room, where a barber lived. They might build no farther out than the houses beside it. Which corner of the square it stood on is a guess, and so are its size and roof.',
      pt: 'Em 1455 o concelho aforou este alpendre da praça a um carniceiro, Pero Vasques, e à mulher. O documento fala de uma parede de pedra e cal com esteios em cima e de uma parte feita em casa, onde vivia um barbeiro. Não podiam construir para além da linha das casas vizinhas. O canto da praça em que estava é uma suposição, tal como o tamanho e o telhado.',
      ru: 'В 1455 году город сдал этот навес на площади мяснику Перу Вашкешу и его жене. В договоре названы стена из камня на извести, на ней столбы, и комната внутри, где жил цирюльник. Строить дальше линии соседних домов не разрешалось. На каком углу площади он стоял, предположено, как и размер, и крыша.',
    },
    today: {
      en: 'Nothing is left of it. Houses stand on this side of the square.',
      pt: 'Nada resta dele. Deste lado da praça há casas.',
      ru: 'От него ничего не осталось. На этой стороне площади стоят дома.',
    },
  },
  'acougues-1398': {
    name: { en: 'Meat stalls', pt: 'Açougues', ru: 'Мясные ряды' },
    about: {
      en: 'A deed of 1398 speaks of the “new” meat stalls on the square, and in 1412 the square itself was called after them. In 1509 the town wanted its new hall built where they stood. A low roof on posts is a guess, and so is its size.',
      pt: 'Um documento de 1398 fala dos açougues «novos» na praça, e em 1412 a própria praça tinha o nome deles. Em 1509 a cidade quis construir a sua nova casa no lugar onde estavam. O telhado baixo sobre esteios é uma suposição, tal como o tamanho.',
      ru: 'Грамота 1398 года упоминает на площади «новые» мясные ряды, а в 1412 году по ним называли и саму площадь. В 1509 году город захотел построить на их месте свой новый дом. Низкая крыша на столбах и её размер предположены.',
    },
    today: {
      en: 'The town’s house took their place in 1511 and burnt down in 1810. The square is open there now.',
      pt: 'A Casa da Cidade ocupou-lhes o lugar em 1511 e ardeu em 1810. Hoje a praça é ali aberta.',
      ru: 'В 1511 году их место занял Городской дом, он сгорел в 1810 году. Теперь там открытая площадь.',
    },
  },
  'old-sao-domingos-ruin': {
    name: { en: 'Tower of the old friary, in ruins', pt: 'Ruínas da torre do convento velho', ru: 'Руины башни старого монастыря' },
    about: {
      en: 'The friars of São Domingos left this bank in 1546, driven out by the river. The ruins of a tower stayed: a plan of 1845 still shows a small square building here, called Ruins of the Tower. Its place is good to some 15 metres; how much of it stood is a guess.',
      pt: 'Os frades de São Domingos deixaram esta margem em 1546, empurrados pelo rio. Ficaram as ruínas de uma torre: a planta de 1845 ainda mostra aqui um pequeno edifício quadrado, com o nome de Ruínas da Torre. O lugar tem um erro de uns 15 metros; quanto dela estava de pé é uma suposição.',
      ru: 'Монахи Сан-Домингуш ушли с этого берега в 1546 году: их вытеснила река. Остались руины башни. На плане 1845 года здесь ещё есть маленькая квадратная постройка с подписью «Руины башни». Место верно метров до 15, а сколько от башни стояло, предположено.',
    },
    today: {
      en: 'By 1867 nothing could be seen any more. The walls of the friary were found nine metres down in 2005.',
      pt: 'Em 1867 já nada se via. As paredes do convento apareceram em 2005, a nove metros de fundo.',
      ru: 'К 1867 году ничего уже не было видно. Стены монастыря нашли в 2005 году на глубине девяти метров.',
    },
  },
  'old-sao-domingos-ruin-1700': {
    name: { en: 'Tower of the old friary, in ruins', pt: 'Ruínas da torre do convento velho', ru: 'Руины башни старого монастыря' },
    about: {
      en: 'The friars of São Domingos left this bank in 1546, driven out by the river. The ruins of a tower stayed: a plan of 1845 still shows a small square building here, called Ruins of the Tower. Its place is good to some 15 metres; how much of it stood is a guess.',
      pt: 'Os frades de São Domingos deixaram esta margem em 1546, empurrados pelo rio. Ficaram as ruínas de uma torre: a planta de 1845 ainda mostra aqui um pequeno edifício quadrado, com o nome de Ruínas da Torre. O lugar tem um erro de uns 15 metros; quanto dela estava de pé é uma suposição.',
      ru: 'Монахи Сан-Домингуш ушли с этого берега в 1546 году: их вытеснила река. Остались руины башни. На плане 1845 года здесь ещё есть маленькая квадратная постройка с подписью «Руины башни». Место верно метров до 15, а сколько от башни стояло, предположено.',
    },
    today: {
      en: 'By 1867 nothing could be seen any more. The walls of the friary were found nine metres down in 2005.',
      pt: 'Em 1867 já nada se via. As paredes do convento apareceram em 2005, a nove metros de fundo.',
      ru: 'К 1867 году ничего уже не было видно. Стены монастыря нашли в 2005 году на глубине девяти метров.',
    },
  },
  'antoninho-estrela-chapel': {
    name: { en: 'Little Saint Anthony of Estrela', pt: 'Santo Antoninho da Estrela', ru: 'Санту-Антонинью-да-Эштрела' },
    about: {
      en: 'Loureiro tells that when the old Roman arch was pulled down in July 1778, the Saint Anthony of its niche was moved to this little chapel. Others think the chapel older. The front follows a drawing of about 1780 for a chapel “to be made”. Whether it was built just so is not known, and its place is good to about 10 metres.',
      pt: 'Conta Loureiro que, ao demolir-se o velho arco romano, em julho de 1778, o Santo António do seu nicho passou para esta capelinha. Outros julgam-na mais antiga. A fachada segue um desenho de cerca de 1780 para uma capela “que se há de fazer”. Não se sabe se foi feita assim, e o lugar tem um erro de uns 10 metros.',
      ru: 'Лоурейру пишет, что в июле 1778 года, когда ломали старую римскую арку, святого Антония из её ниши перенесли в эту часовенку. Другие считают её старше. Фасад взят с чертежа около 1780 года, где часовню только собирались строить. Построили ли её точно так, неизвестно; место верно метров до 10.',
    },
    today: {
      en: 'It was pulled down in 1928. It stood at the top of today’s Couraça da Estrela.',
      pt: 'Foi demolida em 1928. Ficava ao cimo da atual Couraça da Estrela.',
      ru: 'Её снесли в 1928 году. Она стояла наверху нынешней улицы Кораса-да-Эштрела.',
    },
  },
  'portagem-toll-shed': {
    name: { en: 'Toll shed', pt: 'Telheiro da portagem', ru: 'Навес для пошлины' },
    about: {
      en: 'Here one paid to bring goods into the town, or to take them through it. The toll was called portagem, and the square has its name from it. The shed stood on the river’s side with the pillory before it. A drawing of about 1775 has a low roof here, which we take for it.',
      pt: 'Aqui se pagava para meter fazendas na cidade ou passar por ela com carga. O imposto chamava-se portagem e deu o nome ao largo. O telheiro ficava do lado do rio, com o pelourinho à frente. Um desenho de cerca de 1775 mostra aqui um telhado baixo, que tomamos por ele.',
      ru: 'Здесь платили за ввоз товаров в город и за проезд через него. Пошлина звалась portagem, от неё и имя площади. Навес стоял у реки, перед ним был позорный столб. На рисунке около 1775 года здесь видна низкая крыша; мы принимаем её за этот навес.',
    },
    today: {
      en: 'Nothing is left of it, and when it went is not known. The river has been pushed away from the square since.',
      pt: 'Nada resta dele, e não se sabe quando desapareceu. Desde então o rio foi afastado do largo.',
      ru: 'От него ничего не осталось, когда он исчез, неизвестно. Реку с тех пор отодвинули от площади.',
    },
  },
  'rossio-inn': {
    name: { en: 'Inn on the Rossio', pt: 'Estalagem do Rossio', ru: 'Постоялый двор на Росиу' },
    about: {
      en: 'An inn for carriers and travellers near the bridge. The town’s book of 1678 has inns by this meadow, and that of 1768 has them in the middle of it. One is drawn here. Its exact place and its look are guesses.',
      pt: 'Uma estalagem para almocreves e viajantes, perto da ponte. O tombo de 1678 tem estalagens junto deste prado e o de 1768 põe-nas no meio dele. Está desenhada uma. O lugar exato e o aspeto são suposições.',
      ru: 'Постоялый двор для возчиков и путников недалеко от моста. В городской книге 1678 года постоялые дворы стоят у этого луга, а в книге 1768 года посреди него. Показан один. Точное место и вид предположены.',
    },
    today: {
      en: 'It is gone. The meadow was low and wet; it was filled up with earth between 1896 and 1905.',
      pt: 'Desapareceu. O prado era baixo e húmido; foi aterrado entre 1896 e 1905.',
      ru: 'Его больше нет. Луг был низким и сырым; его подняли землёй между 1896 и 1905 годами.',
    },
  },

  // ---- the lower town and the river side ---------------------------------------------
  tombs: {
    name: { en: 'Roman tombs', pt: 'Túmulos romanos', ru: 'Римские гробницы' },
    about: {
      en: 'The Romans buried their dead outside the town. All twelve gravestones of Aeminium were found built into later walls near the castle, so its burial ground is looked for here, by the aqueduct. No grave was dug up in its place: how the tombs stood is a guess.',
      pt: 'Os Romanos sepultavam os mortos fora da cidade. As doze lápides de Aeminium apareceram todas em muros posteriores, perto do castelo, e por isso se procura aqui a necrópole, junto ao aqueduto. Nenhuma sepultura se escavou no seu lugar: a disposição dos túmulos é uma suposição.',
      ru: 'Римляне хоронили умерших за городом. Все двенадцать надгробий Аеминиума нашли в более поздних стенах возле замка, поэтому кладбище ищут здесь, у акведука. Ни одной могилы на месте не раскопали: как стояли гробницы, можно только предполагать.',
    },
    today: {
      en: 'Nothing of it is to be seen here. The first of the gravestones came to light in 1773, when the castle was pulled down.',
      pt: 'Aqui não se vê nada dela. As primeiras lápides apareceram em 1773, quando se demoliu o castelo.',
      ru: 'Здесь от него ничего не видно. Первые надгробия нашли в 1773 году, когда сносили замок.',
    },
  },
  warehouse: {
    name: { en: 'Riverside stores', pt: 'Armazéns do rio', ru: 'Склады у реки' },
    about: {
      en: 'Goods went up and down the Mondego, so there were most likely stores near the bridge. None has been found: these are made up.',
      pt: 'Pelo Mondego subiam e desciam mercadorias, por isso é provável que houvesse armazéns perto da ponte. Não se encontrou nenhum: estes são inventados.',
      ru: 'По Мондегу возили товары, так что у моста, скорее всего, были склады. Ни одного не нашли, эти придуманы.',
    },
    today: {
      en: 'The Roman ground lies metres deep here, under river silt and the streets of the lower town.',
      pt: 'O chão romano está aqui a vários metros de profundidade, sob o lodo do rio e as ruas da Baixa.',
      ru: 'Римская земля лежит здесь на глубине в несколько метров, под речным илом и улицами нижнего города.',
    },
  },
  'old-sao-domingos-church': {
    name: { en: 'Old São Domingos', pt: 'São Domingos-o-Velho', ru: 'Старый Сан-Домингуш' },
    about: {
      en: 'The church of the Dominicans’ first house in Coimbra, founded by the river in 1227. Flood after flood silted it up. Its plan follows a drawing of 1521, its height and look other friars’ churches of the time.',
      pt: 'A igreja do primeiro convento dos Dominicanos em Coimbra, fundado junto ao rio em 1227. As cheias foram-na assoreando. A planta segue um desenho de 1521; a altura e o aspeto, outras igrejas de frades da época.',
      ru: 'Церковь первого доминиканского монастыря Коимбры, основанного у реки в 1227 году. Паводок за паводком заносил её илом. План взят с чертежа 1521 года, высота и облик показаны по другим монастырским церквям того времени.',
    },
    today: {
      en: 'In 1546 the friars moved up to the Rua da Sofia. Remains of the old house were found nine metres down, under a modern block in the lower town.',
      pt: 'Em 1546, os frades mudaram-se para a Rua da Sofia. Restos do antigo convento apareceram a nove metros de profundidade, sob um prédio moderno da Baixa.',
      ru: 'В 1546 году монахи перебрались на улицу Руа-да-София. Остатки старого монастыря нашли на глубине девяти метров, под современным домом в нижнем городе.',
    },
  },
  'sao-domingos-begun': {
    name: { en: 'São Domingos, being built', pt: 'São Domingos, em construção', ru: 'Строящийся Сан-Домингуш' },
    about: {
      en: 'The Dominicans fled the river’s silt in 1546 and began a great church here. Hoefnagel drew it about 1566: the chancel is roofed, its arch stands open towards the river, and two lone pillars wait for a nave. The height of the pillars is a guess.',
      pt: 'Os Dominicanos fugiram do lodo do rio em 1546 e começaram aqui uma grande igreja. Hoefnagel desenhou-a por volta de 1566: a capela-mor já tem telhado, o arco abre-se para o rio e dois pilares isolados esperam pela nave. A altura dos pilares é uma suposição.',
      ru: 'В 1546 году доминиканцы ушли от речного ила и начали здесь большую церковь. Хуфнагель нарисовал её около 1566 года: алтарная часть уже под крышей, её арка открыта к реке, а два одиноких столба ждут нефа. Высота столбов предположена.',
    },
    today: {
      en: 'The nave was never built. The stone back wall of the chancel still stands on Rua da Sofia, with shops behind it.',
      pt: 'A nave nunca se construiu. A parede de pedra da capela-mor ainda está na Rua da Sofia, com lojas por trás.',
      ru: 'Неф так и не построили. Каменная задняя стена алтарной части до сих пор стоит на Руа-да-София, за ней магазины.',
    },
  },
  'sao-domingos-head': {
    name: { en: 'São Domingos, unfinished', pt: 'São Domingos, inacabada', ru: 'Недостроенный Сан-Домингуш' },
    about: {
      en: 'The duke of Aveiro wanted the greatest church of the street for his family’s tombs. The money ran out in the late 16th century, when only the chancel and the transept stood. What you see from the street is its back wall, with the duke’s arms and no door. How the side towards the river was closed is a guess.',
      pt: 'O duque de Aveiro quis aqui a maior igreja da rua, para os túmulos da família. O dinheiro acabou nos fins do século XVI, quando só estavam de pé a capela-mor e o transepto. Da rua vê-se a parede das costas, com as armas do duque e sem porta. Como se fechava do lado do rio é suposição.',
      ru: 'Герцог Авейру хотел построить здесь самую большую церковь улицы, усыпальницу своей семьи. К концу XVI века деньги кончились: стояли только алтарная часть и трансепт. С улицы видна задняя стена с гербом герцога, двери в ней нет. Как её закрыли со стороны реки, мы предполагаем.',
    },
    today: {
      en: 'The stone front is still there, with doors and windows broken through it later. Behind it a shopping centre was built in 1981-89. Of the friary, a long house to the right of the church, nothing is left.',
      pt: 'A frente de pedra ainda lá está, com portas e janelas abertas mais tarde. Por trás dela fez-se, em 1981-89, um centro comercial. Do convento, uma casa comprida à direita da igreja, nada resta.',
      ru: 'Каменная стена цела, двери и окна в ней пробили позже. За ней в 1981-89 годах построили торговый центр. От монастыря, длинного дома справа от церкви, ничего не осталось.',
    },
  },
  'chafariz-de-sansao': {
    name: { en: 'Samson’s fountain', pt: 'Chafariz de Sansão', ru: 'Фонтан Самсона' },
    about: {
      en: 'When riders played at throwing canes, the two fountains marked the ends of the course. In 1592 Manuel Fernandes set a stone Samson on a square pedestal in the northern basin. The pose, the spouts and the exact spot are our guesses.',
      pt: 'Nos jogos de canas, os dois chafarizes serviam de balizas aos cavaleiros. Em 1592 Manuel Fernandes pôs um Sansão de pedra sobre um pedestal quadrado no tanque do lado norte. A pose, as bicas e o lugar exato são suposições nossas.',
      ru: 'На конных играх два фонтана отмечали концы ристалища. В 1592 году Мануэл Фернандеш поставил в северной чаше на квадратном постаменте каменного Самсона. Поза, число струй и точное место фонтана предположительны.',
    },
    today: {
      en: 'In 1819 a passing cart loaded with timber knocked Samson down. The council removed the basin in 1838.',
      pt: 'Em 1819 as traves de um carro que passava derrubaram Sansão. A Câmara mandou tirar o tanque em 1838.',
      ru: 'В 1819 году балки с проезжавшей мимо телеги сбили Самсона. В 1838 году по приказу городского совета убрали и чашу.',
    },
  },
  'chafariz-de-sao-joao': {
    name: { en: 'Saint John’s fountain', pt: 'Chafariz de São João', ru: 'Фонтан Святого Иоанна' },
    about: {
      en: 'There were only three outlets, yet people counted nine jets. A view drawn about 1566 shows a wide bowl on a slender foot. How the trick worked is unknown. Here each stream divides into three.',
      pt: 'Havia apenas três bicas, mas quem olhava contava nove jatos. Uma vista de cerca de 1566 mostra uma taça larga de pé fino. Desconhece-se o engenho. Aqui cada jato divide-se em três.',
      ru: 'Трубок было всего три, а зрители насчитывали девять струй. На рисунке около 1566 года видна широкая чаша на тонкой ножке. Как устроили этот фокус, неизвестно. В модели каждая струя расходится натрое.',
    },
    today: {
      en: 'Around 1570 the spring was diverted to the aqueduct serving the upper town. The fountain was taken down.',
      pt: 'Por volta de 1570 desviou-se a água para o aqueduto que abastecia a Alta. O chafariz foi demolido.',
      ru: 'Около 1570 года воду отвели в акведук, снабжавший Верхний город. Фонтан разобрали.',
    },
  },
  'chafariz-de-sansao-novo': {
    name: { en: 'The two spouts of Samson', pt: 'Chafariz novo de Sansão', ru: 'Новый фонтан Самсона' },
    about: {
      en: 'Around 1839 water from the old fountain began flowing from two spouts against the former monastery. The centre was ready for another Samson. The statue never came. The shape and the position along this wall are estimates.',
      pt: 'Por volta de 1839 a água do antigo chafariz passou a correr de duas bicas na parede do antigo mosteiro. Ao centro ficou um pedestal para um novo Sansão. A estátua nunca chegou. A forma e o lugar ao longo da parede são aproximados.',
      ru: 'Около 1839 года воду старого фонтана подвели к двум трубкам у стены бывшего монастыря. Посередине оставили постамент для нового Самсона. Статую так и не поставили. Форма и место вдоль стены показаны приблизительно.',
    },
    today: {
      en: 'In 1876 the fountain came down to make way for the town hall.',
      pt: 'Em 1876 demoliu-se o chafariz para dar lugar aos Paços do Concelho.',
      ru: 'В 1876 году фонтан разобрали при строительстве ратуши.',
    },
  },
  'chafariz-da-feira': {
    name: { en: 'Fountain of the Diamond Points', pt: 'Chafariz da Feira', ru: 'Фонтан на Ларгу-да-Фейра' },
    about: {
      en: 'Three spouts served the students’ market. Behind the wall the reservoir of the São Sebastião aqueduct also fed the fountain by the old cathedral. The front was renewed in 1747. The projecting stones gave it the name Fonte dos Bicos. The city put its arms here in 1864. The early front and the dimensions are conjectural.',
      pt: 'Três bicas serviam a feira dos estudantes. Atrás da parede, o depósito do aqueduto de São Sebastião também abastecia o chafariz da Sé Velha. A frente foi renovada em 1747. As pedras salientes deram-lhe o nome de Fonte dos Bicos. A cidade pôs aqui as suas armas em 1864. O desenho primitivo e as medidas são conjeturais.',
      ru: 'На студенческом рынке воду набирали из трёх струй. Из резервуара за стеной вода акведука Сан-Себаштиан шла и к Старому собору. Фасад обновили в 1747 году. Из-за острых каменных выступов фонтан прозвали Фонте-душ-Бикуш. В 1864 году над струями поместили герб города. Первоначальный вид и размеры предположительны.',
    },
    today: {
      en: 'The fountain disappeared in the late 1940s when the university built its new medical buildings.',
      pt: 'O chafariz desapareceu no fim dos anos 1940 durante as obras dos novos edifícios de Medicina da Universidade.',
      ru: 'В конце 1940-х годов фонтан снесли при строительстве новых медицинских корпусов университета.',
    },
  },
  'chafariz-da-praca-first': {
    name: { en: 'Market fountain', pt: 'Chafariz da Praça', ru: 'Фонтан на рыночной площади' },
    about: {
      en: 'Hoefnagel drew it about 1566: a bowl on a foot over a round tank. When it was made is not known. The place in the square is approximate, the sizes are estimates.',
      pt: 'Hoefnagel desenhou-o por volta de 1566: uma taça sobre um pé, num tanque redondo. Não se sabe de quando era. O lugar na praça é aproximado e as medidas são estimativas.',
      ru: 'Хуфнагель нарисовал его около 1566 года: чаша на ножке над круглым бассейном. Когда его поставили, неизвестно. Место на площади приблизительное, размеры прикинуты.',
    },
    today: {
      en: 'In 1612 the town moved the fountain, because it blocked a passage. None stands in the square now.',
      pt: 'Em 1612 a Câmara mudou o chafariz, porque tapava uma passagem. Hoje não há nenhum na praça.',
      ru: 'В 1612 году город перенёс фонтан: он загораживал проход. Сейчас фонтана на площади нет.',
    },
  },
  'chafariz-da-praca': {
    name: { en: 'Market fountain', pt: 'Chafariz da Praça', ru: 'Фонтан на рыночной площади' },
    about: {
      en: 'In 1612 the town moved the fountain away from a passage it had blocked. In 1835 the townspeople lit up the stone obelisk at its centre for a celebration. We have estimated its height, the shape of the basin and the position in the square.',
      pt: 'Em 1612 a Câmara afastou o chafariz de uma passagem que ele tapava. Em 1835 os moradores iluminaram o obelisco de pedra no meio do chafariz para uma festa. A altura, o desenho do tanque e a posição na praça são estimativas.',
      ru: 'В 1612 году город перенёс фонтан, который загораживал проход под аркой. В 1835 году к празднику украсили огнями каменный обелиск посреди фонтана. Высота, форма чаши и положение на площади показаны приблизительно.',
    },
    today: {
      en: 'When the old fountain fell into ruin the town ordered a new one beside the houses in 1859.',
      pt: 'Arruinado o antigo chafariz, a Câmara encomendou outro junto às casas em 1859.',
      ru: 'Когда старый фонтан обветшал, в 1859 году город заказал новый у домов на краю площади.',
    },
  },
  'chafariz-da-praca-novo': {
    name: { en: 'New market fountain', pt: 'Chafariz novo da Praça', ru: 'Новый фонтан на площади' },
    about: {
      en: 'In 1859 the council ordered a fountain on the site of ruined houses. Both the neighbours and the traders at the daily market needed water. The position near the steps of Santiago and the form of the trough are conjectural.',
      pt: 'Em 1859 a Câmara mandou fazer um chafariz nas ruínas de umas casas. Fazia falta a água aos moradores e a quem vinha ao mercado diário. A posição junto às Escadas de Santiago e a forma do tanque são conjeturas.',
      ru: 'В 1859 году город заказал фонтан на месте разрушенных домов. Вода нужна была и соседям, и торговцам на ежедневном рынке. Место у лестницы Сантьягу и вид каменного корыта восстановлены предположительно.',
    },
    today: {
      en: 'The water stopped flowing in 1889. The town took down the fountain in 1914.',
      pt: 'A água deixou de correr em 1889. A Câmara demoliu o chafariz em 1914.',
      ru: 'Вода перестала течь в 1889 году. В 1914 году фонтан разобрали.',
    },
  },
  'royal-hospital': {
    name: { en: 'Royal Hospital', pt: 'Hospital Real', ru: 'Королевский госпиталь' },
    about: {
      en: 'King Manuel joined the town’s many small hospices into one hospital on the market square; building began in 1504. It took in 17 sick at first, and the University’s students learned medicine at their beds.',
      pt: 'D. Manuel reuniu os muitos pequenos hospitais da cidade num só, na praça do mercado; a obra começou em 1504. Recebia, de início, 17 doentes, e junto deles aprendiam medicina os estudantes da Universidade.',
      ru: 'Король Мануэл объединил множество мелких приютов города в один госпиталь на рыночной площади, строить начали в 1504 году. Сначала в нём было 17 мест, и у постелей больных учились студенты-медики.',
    },
    today: {
      en: 'In 1779 the sick were moved up to the Jesuits’ old college. Some arches and columns are left inside a shop on the Praça do Comércio.',
      pt: 'Em 1779, os doentes passaram para o antigo colégio dos Jesuítas. Dentro de uma loja da Praça do Comércio ainda há arcos e colunas do hospital.',
      ru: 'В 1779 году больных перевели наверх, в бывшую коллегию иезуитов. Несколько арок и колонн уцелело внутри магазина на площади Праса-ду-Комерсиу.',
    },
  },
  astoria: {
    name: { en: 'Hotel Astória', pt: 'Hotel Astória', ru: 'Гостиница «Астория»' },
    about: {
      en: 'An insurance company, A Nacional, built the corner for its offices. The architect Francisco de Oliveira Ferreira enlarged it and made it a hotel, opened in March 1926.',
      pt: 'A companhia de seguros A Nacional construiu a esquina para os seus escritórios. O arquiteto Francisco de Oliveira Ferreira ampliou-a e fez dela um hotel, inaugurado em março de 1926.',
      ru: 'Угол здания построила для своей конторы страховая компания «А Насионал». Архитектор Франсишку де Оливейра Феррейра расширил дом и сделал из него гостиницу, открытую в марте 1926 года.',
    },
    today: {
      en: 'The building stands on the Avenida Emídio Navarro by the river, with its round tower and dome.',
      pt: 'O edifício está na Avenida Emídio Navarro, junto ao rio, com o seu torreão redondo e a cúpula.',
      ru: 'Здание с круглой башней под куполом стоит на набережной, на проспекте Эмидиу Наварру.',
    },
  },
  'old-station-1864': {
    name: { en: 'Station', pt: 'Estação', ru: 'Вокзал' },
    about: {
      en: 'The railway from Lisbon to Porto reached Coimbra on 10 April 1864 and stopped here, more than a mile outside the town. The house is long and low, with a roof over the platform and a round tank for the engines.',
      pt: 'O caminho de ferro de Lisboa ao Porto chegou a Coimbra a 10 de abril de 1864 e parou aqui, bem longe da cidade. A casa é comprida e baixa, com um alpendre sobre o cais e um depósito redondo para as máquinas.',
      ru: 'Железная дорога из Лиссабона в Порту дошла до Коимбры 10 апреля 1864 года и остановилась здесь, далеко за городом. Дом длинный и низкий, с навесом над платформой и круглым баком для паровозов.',
    },
    today: {
      en: 'The station is still here. In 1934 it was enlarged to the house of two floors that stands now.',
      pt: 'A estação continua aqui. Em 1934 foi ampliada, e ficou a casa de dois andares que hoje se vê.',
      ru: 'Вокзал по-прежнему здесь. В 1934 году его расширили, и получился двухэтажный дом, который стоит сейчас.',
    },
  },
  'old-station': {
    name: { en: 'Old Station', pt: 'Estação Velha (Coimbra-B)', ru: 'Старый вокзал' },
    about: {
      en: 'The station of 1864 on the line from Lisbon to Porto, outside the town. It has been called old since 1885, when a short branch took the trains to the centre. The house was enlarged in 1934.',
      pt: 'A estação de 1864 na linha de Lisboa ao Porto, fora da cidade. Chamam-lhe velha desde 1885, quando um pequeno ramal levou os comboios ao centro. A casa foi ampliada em 1934.',
      ru: 'Вокзал 1864 года на линии из Лиссабона в Порту, за городом. Старым его зовут с 1885 года, когда короткая ветка привела поезда в центр. Здание расширили в 1934 году.',
    },
    today: {
      en: 'The branch to the centre was closed in January 2025, and this is again the main station of the town.',
      pt: 'O ramal para o centro fechou em janeiro de 2025, e esta voltou a ser a estação principal da cidade.',
      ru: 'Ветку в центр закрыли в январе 2025 года, и этот вокзал снова главный в городе.',
    },
  },
  station: {
    name: { en: 'New Station', pt: 'Estação Nova', ru: 'Новый вокзал' },
    about: {
      en: 'The railway reached the lower town in 1885 and ended at a small makeshift station. This one, by the architects Cottinelli Telmo and Luís Cunha, was built in 1925–31.',
      pt: 'O comboio chegou à Baixa em 1885, a uma pequena estação provisória. Esta, dos arquitetos Cottinelli Telmo e Luís Cunha, foi construída em 1925–31.',
      ru: 'Поезда пришли в нижний город в 1885 году, на маленькую временную станцию. Этот вокзал построили в 1925–31 годах архитекторы Коттинелли Телму и Луиш Кунья.',
    },
    today: {
      en: 'The last train left in January 2025. The building still stands at the end of the Avenida Emídio Navarro.',
      pt: 'O último comboio partiu em janeiro de 2025. O edifício mantém-se ao fundo da Avenida Emídio Navarro.',
      ru: 'Последний поезд ушёл в январе 2025 года. Здание по-прежнему стоит в конце проспекта Эмидиу Наварру.',
    },
  },
  'carmo-church': {
    name: { en: 'Carmo Church', pt: 'Igreja do Carmo', ru: 'Церковь Карму' },
    about: {
      en: 'The church of the Carmelites’ college on the Rua da Sofia, finished in 1597. The street was opened from 1535 for the colleges of the new University.',
      pt: 'A igreja do colégio dos Carmelitas, na Rua da Sofia, concluída em 1597. A rua foi aberta a partir de 1535 para os colégios da nova Universidade.',
      ru: 'Церковь коллегии кармелитов на улице Руа-да-София, законченная в 1597 году. Саму улицу проложили с 1535 года для коллегий нового университета.',
    },
    today: {
      en: 'It stands. Since about 1840 the church and the college have belonged to the Third Order of Saint Francis, which kept a hospital and a home for the old here.',
      pt: 'Está de pé. Desde cerca de 1840, a igreja e o colégio pertencem à Ordem Terceira de São Francisco, que aqui manteve um hospital e um asilo.',
      ru: 'Стоит до сих пор. Примерно с 1840 года церковь и коллегия принадлежат Третьему ордену святого Франциска, он держал здесь больницу и приют для стариков.',
    },
  },
  'inquisition-north': {
    name: { en: 'Courtyard of the Inquisition', pt: 'Pátio da Inquisição', ru: 'Двор Инквизиции' },
    about: {
      en: 'The College of the Arts opened here in 1548, in two colleges of the canons of Santa Cruz. From 1566 to 1821 it was the court and prison of the Inquisition.',
      pt: 'O Colégio das Artes abriu aqui em 1548, em dois colégios dos cónegos de Santa Cruz. De 1566 a 1821 foi tribunal e prisão da Inquisição.',
      ru: 'В 1548 году здесь, в двух коллегиях каноников Санта-Круш, открылась Коллегия искусств. С 1566 по 1821 год тут были суд и тюрьма инквизиции.',
    },
    today: {
      en: 'The place still has the name. The Centre for Visual Arts has worked in one of its wings since 2003.',
      pt: 'O lugar conserva o nome. Numa das alas funciona desde 2003 o Centro de Artes Visuais.',
      ru: 'Двор и сейчас так называется. В одном из крыльев с 2003 года работает Центр визуальных искусств.',
    },
  },

  // ---- outside the wall, on the hill ---------------------------------------------------
  'sao-bento-church': {
    name: { en: 'Church of São Bento', pt: 'Igreja de São Bento', ru: 'Церковь Сан-Бенту' },
    about: {
      en: 'The church of the Benedictine college, hallowed in 1634. It had a single vaulted nave with three chapels on each side and a dome over the crossing. The towers of its front lacked their tops.',
      pt: 'A igreja do colégio dos Beneditinos, sagrada em 1634. Tinha uma só nave abobadada, com três capelas de cada lado, e um zimbório sobre o cruzeiro. Às torres da fachada faltava a parte de cima.',
      ru: 'Церковь бенедиктинской коллегии, освящённая в 1634 году. У неё был один сводчатый неф с тремя часовнями по сторонам и купол над средокрестием. Башням фасада не хватало верха.',
    },
    today: {
      en: 'It was pulled down in 1932 in spite of protests, and its carved stones were lost. The college beside it stands and belongs to the University.',
      pt: 'Foi demolida em 1932, apesar dos protestos, e perderam-se as cantarias lavradas. O colégio, ao lado, está de pé e pertence à Universidade.',
      ru: 'В 1932 году её снесли, несмотря на протесты, а резной камень пропал. Соседнее здание коллегии стоит и принадлежит университету.',
    },
  },
  'botanic-garden-first': {
    name: { en: 'Ground of the new garden', pt: 'Terreno do novo jardim', ru: 'Место будущего сада' },
    about: {
      en: 'In January 1774 the University took over this slope of olives and vines from the Benedictines. It was levelled behind a new wall with rubble from the castle and the Jesuit college. An old chapel of the monks became the first hothouse. There were no beds yet: some fifty kinds of plants stood heaped in one corner. Which corner is our guess.',
      pt: 'Em janeiro de 1774 a Universidade recebeu dos Beneditinos esta encosta de oliveiras e vinha. Foi nivelada atrás de um muro novo com entulho do castelo e do colégio dos Jesuítas. Uma velha capela dos monges passou a servir de primeira estufa. Ainda não havia canteiros: umas cinquenta espécies de plantas estavam amontoadas num canto. Qual deles é suposição nossa.',
      ru: 'В январе 1774 года университет получил от бенедиктинцев этот склон с оливами и виноградником. Его выровняли за новой стеной обломками замка и коллегии иезуитов. Старая часовня монахов стала первой теплицей. Грядок ещё не было: около пятидесяти видов растений стояли кучей в одном углу. В каком именно, мы предполагаем.',
    },
    today: {
      en: 'The levelled ground is now the square with the fountain in the Botanic Garden.',
      pt: 'O terreno nivelado é hoje o quadrado da fonte no Jardim Botânico.',
      ru: 'На выровненной земле сейчас квадрат с фонтаном в Ботаническом саду.',
    },
  },
  tagv: {
    name: { en: 'Gil Vicente Academic Theatre', pt: 'Teatro Académico de Gil Vicente', ru: 'Академический театр Жила Висенте' },
    about: {
      en: 'The theatre opened on Praça da República on 9 September 1961. Above the entrance a glass foyer projects towards the square. Behind it the hall narrows towards the tall stage tower.',
      pt: 'O teatro abriu na Praça da República a 9 de setembro de 1961. Sobre a entrada, o foyer envidraçado avança para a praça. A sala estreita-se em direção à alta caixa de palco.',
      ru: 'Театр на Праса-да-Република открылся 9 сентября 1961 года. Над входом к площади выступает стеклянное фойе. За ним зал сужается к высокой сценической коробке.',
    },
    today: {
      en: 'The university theatre hosts plays, films, dance and concerts. Seven tiled panels along the avenue trace the history of academic dress.',
      pt: 'O teatro da Universidade recebe espetáculos de teatro, cinema, dança e música. Sete painéis de azulejo ao longo da avenida contam a história do traje académico.',
      ru: 'В университетском театре проходят спектакли, кинопоказы, танцевальные представления и концерты. Семь панно вдоль проспекта рассказывают историю студенческого костюма.',
    },
  },
  aac: {
    name: { en: 'Coimbra Students’ Union', pt: 'Associação Académica de Coimbra', ru: 'Студенческий союз Коимбры' },
    about: {
      en: 'The students moved here in the early 1960s. The five-storey wing follows Rua Padre António Vieira. Its short return opens onto the garden where the students met in 1969.',
      pt: 'Os estudantes mudaram-se para aqui no início da década de 1960. O corpo de cinco pisos acompanha a Rua Padre António Vieira. A ala curta abre para o jardim onde os estudantes se reuniram em 1969.',
      ru: 'Студенты переехали сюда в начале 1960-х. Пятиэтажный корпус вытянут вдоль улицы Падре Антониу Виейра. Короткое крыло выходит в сад, где в 1969 году собирались студенты.',
    },
    today: {
      en: 'The long bands of windows face both the street and the garden. Thin columns lift a folded concrete canopy above the roof terrace.',
      pt: 'As faixas de janelas dão para a rua e para o jardim. Pilares delgados sustentam as palas dobradas de betão sobre o terraço.',
      ru: 'Ленты окон выходят и на улицу, и в сад. Над террасой на крыше тонкие стойки держат складчатый бетонный навес.',
    },
  },
  'aac-cantinas': {
    name: { en: 'University canteens', pt: 'Cantinas da Universidade', ru: 'Университетские столовые' },
    about: {
      en: 'The students first ate here in the 1963–64 academic year. The stairs from the square lead to the dining room. From the lawn you can see its curved windows projecting over two lower floors.',
      pt: 'Os estudantes começaram a comer aqui no ano letivo de 1963–64. A escada da praça leva ao refeitório. Do relvado vê-se a curva das janelas a avançar sobre os dois pisos inferiores.',
      ru: 'Студентов начали кормить здесь в 1963–64 учебном году. Лестница с площади ведёт в обеденный зал. Из сада видно, как дуга его окон нависает над двумя нижними этажами.',
    },
    today: {
      en: 'Nine shallow vaults run along Rua Oliveira Matos. A second canteen took the place of the old study room in this wing. A curved terrace leads back to the garden of the Students’ Union.',
      pt: 'Nove abóbadas baixas acompanham a Rua Oliveira Matos. Nesta ala uma segunda cantina ocupou a antiga sala de estudo. Um terraço curvo dá acesso ao jardim da Associação Académica.',
      ru: 'Вдоль улицы Оливейра Матуш тянутся девять пологих сводов. В бывшем читальном зале этого крыла открыли вторую столовую. С изогнутой террасы можно спуститься в сад студенческого союза.',
    },
  },
  'casa-de-campo-do-prior': {
    name: { en: 'Summer house of the prior', pt: 'Casa da Quinta da Ribela', ru: 'Летний дом приора Санта-Круш' },
    about: {
      en: 'The canons of Santa Cruz built a retreat on the slope above the Ribela valley. They remodelled it in 1650–1653 and again in the 18th century. A print published in 1839 shows an open gallery facing the valley. The earlier shape is uncertain.',
      pt: 'Os cónegos de Santa Cruz fizeram uma casa de recreio na encosta do vale da Ribela. Remodelaram-na em 1650–1653 e de novo no século XVIII. Uma gravura publicada em 1839 mostra uma varanda aberta sobre o vale. A forma anterior é incerta.',
      ru: 'Каноники Санта-Круш построили летний дом на склоне долины Рибела. Его перестроили в 1650–1653 годах и ещё раз в XVIII веке. На гравюре 1839 года открытая галерея выходит на долину. Более ранний облик известен лишь приблизительно.',
    },
    today: {
      en: 'The students’ union and Gil Vicente Theatre occupy the site west of Praça da República.',
      pt: 'A Associação Académica e o Teatro Gil Vicente ocupam o terreno a poente da Praça da República.',
      ru: 'На участке к западу от площади Республики стоят студенческий союз и театр Жила Висенте.',
    },
  },
  'ninho-dos-pequenitos': {
    name: { en: 'Nest of the Little Ones', pt: 'Ninho dos Pequenitos', ru: 'Приют «Гнездо малышей»' },
    about: {
      en: 'In 1930 the district council took over the former summer house of the prior of Santa Cruz. Bissaya Barreto set up a home for young children here. In an early photograph the gallery already has windows between the old stone piers.',
      pt: 'Em 1930 a Junta Geral do Distrito recebeu a antiga casa de verão do prior de Santa Cruz. Bissaya Barreto instalou aqui um abrigo para crianças pequenas. Numa das primeiras fotografias, a varanda já tem janelas entre os antigos pilares de pedra.',
      ru: 'В 1930 году бывший летний дом приора Санта-Круш перешёл окружному совету. Врач Бисайя Баррету устроил здесь приют для малышей. На раннем снимке между каменными столбами галереи уже стоят оконные рамы.',
    },
    today: {
      en: 'The site was sold in 1955. The buildings and garden of the students’ union now stand here.',
      pt: 'O terreno foi vendido em 1955. Hoje fica aqui o conjunto de edifícios e jardim da Associação Académica.',
      ru: 'В 1955 году участок продали. Здесь находятся корпуса и сад студенческого союза.',
    },
  },
  'sereia-gate': {
    name: { en: 'Sereia Garden', pt: 'Jardim da Sereia', ru: 'Сад Серейа' },
    about: {
      en: 'The canons of Santa Cruz laid out this garden at the top of their farm between 1723 and 1752. Behind the gate with its three statues lies a long court for ball games; at its end water ran down a cascade between two pictures of tiles. A stair with springs and benches climbs to the fountain of the triton. The round lake above fed the jets.',
      pt: 'Os cónegos de Santa Cruz fizeram este jardim no alto da sua quinta entre 1723 e 1752. Atrás do pórtico com três estátuas fica um longo terreiro para o jogo da bola; ao fundo, a água descia por uma cascata entre dois painéis de azulejo. Uma escadaria com fontes e bancos sobe até à fonte do tritão. O lago redondo, mais acima, alimentava os repuxos.',
      ru: 'Каноники Санта-Круш разбили этот сад в верхней части своего имения между 1723 и 1752 годами. За воротами с тремя статуями лежит длинный двор для игры в мяч, в его конце вода сбегала по каскаду между двумя картинами из изразцов. Лестница с источниками и скамьями поднимается к фонтану тритона. Круглое озеро наверху питало фонтаны.',
    },
    today: {
      en: 'It is a town park, open to everyone.',
      pt: 'É um parque da cidade, aberto a todos.',
      ru: 'Это городской парк, открытый для всех.',
    },
  },
  'arch-of-honour': {
    name: { en: 'Aqueduct of São Sebastião', pt: 'Aqueduto de São Sebastião', ru: 'Акведук Сан-Себаштиан' },
    about: {
      en: 'It brought spring water to the upper town. King Sebastião had it built anew in 1568–70 on the traces of an older one, which was Roman, and the tablets on this arch say so in Latin and Portuguese. Under the little dome stand two saints called on against the plague: Sebastian looks south, Roch looks north. Filippo Terzi is often named as the builder, but he is known in Portugal only from 1577.',
      pt: 'Trazia água das nascentes para a Alta. D. Sebastião mandou-o refazer em 1568-70 sobre o rasto de outro mais antigo, romano, e as lápides deste arco dizem-no em latim e em português. Sob a pequena cúpula estão dois santos invocados contra a peste: São Sebastião olha para sul, São Roque para norte. Atribui-se muitas vezes a Filippo Terzi, mas este só está documentado em Portugal a partir de 1577.',
      ru: 'Он вёл воду из родников в верхний город. Король Себаштиан велел построить его заново в 1568–70 годах по следам старого, римского: так написано на плитах этой арки, по-латыни и по-португальски. Под куполом стоят два святых, которых просили о защите от чумы: Себастьян смотрит на юг, Рох на север. Строителем часто называют Филиппо Терци, но в Португалии он известен только с 1577 года.',
    },
    today: {
      en: 'Twenty arches stand, this one among them. People call them Arcos do Jardim, the arches of the garden. The last one towards the university was pulled down in 1958.',
      pt: 'Restam vinte arcos, contando com este. São conhecidos por Arcos do Jardim. O último do lado da Universidade foi demolido em 1958.',
      ru: 'Осталось двадцать арок вместе с этой. В городе их зовут Аркуш-ду-Жардин, арки сада. Крайнюю арку со стороны университета снесли в 1958 году.',
    },
  },
  'casa-museu-bissaya-barreto': {
    name: { en: 'Bissaya Barreto House', pt: 'Casa de Bissaya Barreto', ru: 'Дом Бисайи Баррету' },
    about: {
      en: 'The house of a surgeon, Fernando Bissaya Barreto. He bought this steep corner by the aqueduct from the town in 1923 and began to build in 1925. He decided on everything himself and had old tiles and carved stones set into the new walls. He lived here for almost fifty years, with a garden of clipped box, fountains and a little round temple.',
      pt: 'A casa de um cirurgião, Fernando Bissaya Barreto. Comprou à Câmara este canto íngreme junto ao aqueduto em 1923 e começou a construir em 1925. Decidiu tudo ele próprio e mandou pôr nas paredes novas azulejos e pedras lavradas antigas. Viveu aqui quase cinquenta anos, com um jardim de buxo aparado, fontes e um pequeno templo redondo.',
      ru: 'Дом хирурга Фернанду Бисайи Баррету. Этот крутой угол у акведука он купил у города в 1923 году, а строить начал в 1925-м. Он сам решал каждую мелочь и велел вставить в новые стены старые изразцы и резные камни. Он прожил здесь почти пятьдесят лет. В саду у него были стриженый самшит, фонтаны и круглый храмик.',
    },
    today: {
      en: 'It is a museum of his foundation, and one can go in. The side towards the prison is hidden from the street and is drawn by guess.',
      pt: 'É um museu da sua fundação e pode visitar-se. O lado virado para a prisão não se vê da rua e está desenhado por suposição.',
      ru: 'Теперь это музей его фонда, и туда можно войти. Сторону дома, обращённую к тюрьме, с улицы не видно, она нарисована по догадке.',
    },
  },
  'botanic-garden': {
    name: { en: 'Botanic Garden', pt: 'Jardim Botânico', ru: 'Ботанический сад' },
    about: {
      en: 'The University’s garden, laid out from 1774 on land of the Benedictine college, beside the arches of the aqueduct. Three terraces held by walls rise east of its sunken square. The iron leaves of the main gate bear the year 1844. The great glasshouse of iron is of 1855–65.',
      pt: 'O jardim da Universidade, traçado a partir de 1774 em terras do colégio dos Beneditinos, junto aos arcos do aqueduto. A nascente do quadrado central sobem três terraços amparados por muros. Os batentes de ferro do portão principal têm a data de 1844. A grande estufa de ferro é de 1855–65.',
      ru: 'Сад университета. Его разбивали с 1774 года на земле бенедиктинской коллегии, рядом с арками акведука. К востоку от нижнего квадрата поднимаются три террасы с подпорными стенами. На железных створках главных ворот стоит 1844 год. Большая железная оранжерея построена в 1855–65 годах.',
    },
    today: {
      en: 'It still belongs to the University and is open to walk in.',
      pt: 'Continua a ser da Universidade e está aberto a quem queira passear.',
      ru: 'Он по-прежнему принадлежит университету, здесь можно гулять.',
    },
  },
  tomar: {
    name: { en: 'College of Tomar', pt: 'Colégio de Tomar', ru: 'Коллегия Томара' },
    about: {
      en: 'The college of the Order of Christ, whose chief house was in Tomar. It was begun in 1566 outside the walls and was almost a century and a half in building. Its church had two towers on its front.',
      pt: 'O colégio da Ordem de Cristo, que tinha a casa-mãe em Tomar. Foi começado em 1566 fora das muralhas, e a obra levou quase século e meio. A igreja tinha duas torres na fachada.',
      ru: 'Коллегия Ордена Христа, главный дом которого стоял в Томаре. Её начали в 1566 году за городской стеной и строили почти полтора века. На фасаде церкви было две башни.',
    },
    today: {
      en: 'It was closed in 1834 and later pulled down whole for the prison that stands here. A few stones and iron crosses of it are kept in the Machado de Castro National Museum.',
      pt: 'Foi extinto em 1834 e mais tarde demolido por inteiro para se fazer a penitenciária que ali está. Algumas pedras e cruzes de ferro guardam-se no Museu Nacional de Machado de Castro.',
      ru: 'В 1834 году её закрыли, а потом снесли целиком ради тюрьмы, которая стоит здесь теперь. Несколько камней и железных крестов хранит Национальный музей Машаду де Каштру.',
    },
  },
  prison: {
    name: { en: 'Penitentiary', pt: 'Penitenciária', ru: 'Тюрьма' },
    about: {
      en: 'Built from 1876 in place of the college of Tomar by the engineer Adolfo Loureiro, after a standard design by Ricardo Júlio Ferraz. Its wings meet in the middle, so that all of them could be watched from one spot. The first prisoners came only in 1901.',
      pt: 'Construída a partir de 1876 no lugar do Colégio de Tomar pelo engenheiro Adolfo Loureiro, segundo um projeto-tipo de Ricardo Júlio Ferraz. As alas encontram-se ao centro, para que de um só ponto se vigiassem todas. Os primeiros presos só entraram em 1901.',
      ru: 'Её строил с 1876 года на месте коллегии Томара инженер Адолфу Лорейру по типовому проекту Рикарду Жулиу Ферраша. Крылья сходятся в середине, чтобы следить за всеми из одной точки. Первых заключённых привезли лишь в 1901 году.',
    },
    today: {
      en: 'It is still a prison and cannot be visited.',
      pt: 'Continua a ser uma prisão e não se visita.',
      ru: 'Это до сих пор тюрьма, внутрь не пускают.',
    },
  },
  'sao-pedro-college-first': {
    name: { en: 'College of São Pedro', pt: 'Colégio de São Pedro', ru: 'Коллегия Сан-Педру' },
    about: {
      en: 'A college for doctors preparing to teach. It began in the Rua da Sofia, and in the 1570s King Sebastião gave it the east wing of the palace, beside the gate.',
      pt: 'Colégio de doutores que se preparavam para ensinar. Começou na Rua da Sofia, e na década de 1570 D. Sebastião deu-lhe a ala nascente do paço, ao lado da porta.',
      ru: 'Коллегия докторов, которые готовились преподавать. Начинала она на улице Руа-да-Софиа, а в 1570-х годах король Себастьян отдал ей восточное крыло дворца, рядом с воротами.',
    },
    today: {
      en: 'The college was closed in 1834. The rector’s office is in this wing now, and the great doorway stands on its court side.',
      pt: 'O colégio foi extinto em 1834. Nesta ala está hoje a Reitoria, e o grande portal fica do lado do pátio.',
      ru: 'В 1834 году коллегию закрыли. Теперь в этом крыле ректорат, а большой портал стоит со стороны двора.',
    },
  },
  'sao-pedro-college': {
    name: { en: 'College of São Pedro', pt: 'Colégio de São Pedro', ru: 'Коллегия Сан-Педру' },
    about: {
      en: 'A college for doctors preparing to teach. It began in the Rua da Sofia, and in the 1570s King Sebastião gave it the east wing of the palace, beside the gate. The doorway, with two stone women holding up the lintel, was made in 1713.',
      pt: 'Colégio de doutores que se preparavam para ensinar. Começou na Rua da Sofia, e na década de 1570 D. Sebastião deu-lhe a ala nascente do paço, ao lado da porta. O portal, com duas mulheres de pedra a segurar o lintel, é de 1713.',
      ru: 'Коллегия докторов, которые готовились преподавать. Начинала она на улице Руа-да-Софиа, а в 1570-х годах король Себастьян отдал ей восточное крыло дворца, рядом с воротами. Портал, где перемычку держат две каменные женщины, сделали в 1713 году.',
    },
    today: {
      en: 'The college was closed in 1834. The rector’s office is in this wing now, and the great doorway stands on its court side.',
      pt: 'O colégio foi extinto em 1834. Nesta ala está hoje a Reitoria, e o grande portal fica do lado do pátio.',
      ru: 'В 1834 году коллегию закрыли. Теперь в этом крыле ректорат, а большой портал стоит со стороны двора.',
    },
  },
  'santa-ana': {
    name: { en: 'Convent of Sant’Ana', pt: 'Convento de Sant’Ana', ru: 'Монастырь Сантана' },
    about: {
      en: 'The nuns’ first convent stood by the bridge until the river drowned it in silt. This one, up on the hill, was built in the first years of the 17th century.',
      pt: 'O primeiro convento destas freiras ficava junto à ponte, até o rio o afogar em lodo. Este, no alto, foi construído nos primeiros anos do século XVII.',
      ru: 'Первый монастырь этих монахинь стоял у моста, пока река не занесла его илом. Новый построили на холме в первые годы XVII века.',
    },
    today: {
      en: 'The last nun died in 1885 and the house went to the army, which made it over as barracks from about 1906. Of the two cloisters and the bell tower nothing is left.',
      pt: 'A última freira morreu em 1885 e a casa passou para o Exército, que a adaptou a quartel a partir de cerca de 1906. Dos dois claustros e da torre sineira nada resta.',
      ru: 'В 1885 году умерла последняя монахиня, и дом отдали армии. Примерно с 1906 года его перестроили под казармы. От двух клуатров и колокольни ничего не осталось.',
    },
  },
  'santa-ana-barracks': {
    name: { en: 'Sant’Ana Barracks', pt: 'Quartel de Sant’Ana', ru: 'Казармы Сантана' },
    about: {
      en: 'The convent of Sant’Ana as the army made it over from about 1906. The front was made anew, the two cloisters became one yard and the bell tower was pulled down.',
      pt: 'O convento de Sant’Ana, tal como o Exército o transformou a partir de cerca de 1906. Fez-se uma fachada nova, os dois claustros passaram a ser um só pátio e a torre sineira foi demolida.',
      ru: 'Монастырь Сантана, каким его сделала армия примерно с 1906 года. Фасад построили заново, два клуатра превратили в один двор, колокольню снесли.',
    },
    today: {
      en: 'The army still has it. It is not open to visitors.',
      pt: 'Continua a ser do Exército. Não está aberto a visitas.',
      ru: 'Здание и теперь у армии. Для посетителей оно закрыто.',
    },
  },
  'santa-ana-velha-ruin': {
    name: { en: 'Ruin of the first Sant’Ana', pt: 'Ruína do primeiro Sant’Ana', ru: 'Руины первой Сантаны' },
    about: {
      en: 'The nuns left in 1561, driven out by the floods. A few years later Hoefnagel drew a broken wall with a gate among trees, on an islet. The place is good to some sixty metres, the look is made up.',
      pt: 'As freiras saíram em 1561, expulsas pelas cheias. Poucos anos depois, Hoefnagel desenhou um muro partido com uma porta entre árvores, numa ínsua. O lugar tem um erro de uns sessenta metros e o aspeto é inventado.',
      ru: 'Монахини ушли в 1561 году: их выгнали разливы. Через несколько лет Хуфнагель нарисовал на островке разбитую стену с воротами среди деревьев. Место известно с точностью метров до шестидесяти, вид придуман.',
    },
    today: {
      en: 'Nothing of it is to be seen.',
      pt: 'Nada se vê dele.',
      ru: 'Ничего не видно.',
    },
  },
  'santa-ana-velha': {
    name: { en: 'First convent of Sant’Ana', pt: 'Primeiro convento de Sant’Ana', ru: 'Первый монастырь Сантана' },
    about: {
      en: 'Nuns settled by the bridge in 1174, and their house was finished in 1184. It was also called the Cells by the Bridge. Where exactly it stood is not known; the place is approximate, the look is made up.',
      pt: 'As freiras instalaram-se junto à ponte em 1174, e a casa ficou pronta em 1184. Também se chamava Celas da Ponte. Não se sabe ao certo onde ficava; aqui o lugar é aproximado e o aspeto é inventado.',
      ru: 'Монахини поселились у моста в 1174 году, а дом достроили в 1184 году. Его звали и Кельями у моста. Где именно он стоял, неизвестно: место показано приблизительно, вид придуман.',
    },
    today: {
      en: 'Floods buried it in sand. By 1537 it was on an islet, and in 1561 the nuns left. Later they built a new house up on the hill. Nothing of the first one is to be seen.',
      pt: 'As cheias enterraram-no em areia. Em 1537 já estava numa ilhota, e em 1561 as freiras saíram. Mais tarde fizeram casa nova no alto. Do primeiro convento nada se vê.',
      ru: 'Разливы занесли его песком. К 1537 году он оказался на островке, а в 1561 году монахини ушли. Позже они построили новый дом на холме. От первого ничего не видно.',
    },
  },
  'santa-teresa': {
    name: { en: 'Convent of Santa Teresa', pt: 'Convento de Santa Teresa', ru: 'Монастырь Санта-Тереза' },
    about: {
      en: 'A house of barefoot Carmelite nuns, plain as their rule. The friar Pedro da Encarnação designed it. The first stone was laid on 9 April 1740, and the nuns moved in on 23 June 1744.',
      pt: 'Casa de Carmelitas Descalças, simples como a sua regra. O projeto é de frei Pedro da Encarnação. A primeira pedra foi lançada a 9 de abril de 1740, e as religiosas entraram a 23 de junho de 1744.',
      ru: 'Дом босоногих кармелиток, простой, как их устав. Его проект сделал монах Педру да Энкарнасан. Первый камень заложили 9 апреля 1740 года, а 23 июня 1744 года монахини въехали.',
    },
    today: {
      en: 'The nuns were driven out in 1910 and the army kept a hospital here. They came back in 1947. Sister Lúcia, one of the three children of Fátima, lived here and died here in 2005.',
      pt: 'As religiosas foram expulsas em 1910, e o Exército teve aqui um hospital. Voltaram em 1947. Aqui viveu e morreu, em 2005, a irmã Lúcia, uma das três crianças de Fátima.',
      ru: 'В 1910 году монахинь изгнали, армия устроила здесь госпиталь. В 1947 году они вернулись. Здесь жила и в 2005 году умерла сестра Лусия, одна из трёх детей Фатимы.',
    },
  },
  'se-nova-nave': {
    name: { en: 'Church of the Jesuits', pt: 'Igreja dos Jesuítas', ru: 'Церковь иезуитов' },
    about: {
      en: 'The nave and the towers were ready by 1639, and mass was said here from 1640. A partition shut them off from the works behind, which went on until 1698. How high the walls there stood in these years is a guess.',
      pt: 'A nave e as torres estavam prontas em 1639, e desde 1640 aqui se dizia missa. Um tapume separava-as das obras, que continuaram atrás até 1698. A altura das paredes nesses anos é uma suposição.',
      ru: 'Неф и башни закончили к 1639 году, с 1640 года здесь служили мессу. Перегородка отделяла их от стройки, которая шла позади до 1698 года. Насколько высоко стояли там стены, мы только предполагаем.',
    },
    today: {
      en: 'The church was finished and has been the cathedral of Coimbra since 1772.',
      pt: 'A igreja foi acabada e é a catedral de Coimbra desde 1772.',
      ru: 'Церковь достроили, и с 1772 года это кафедральный собор Коимбры.',
    },
  },
  'corpo-de-deus-first': {
    name: { en: 'Chapel of Corpo de Deus', pt: 'Capela do Corpo de Deus', ru: 'Часовня Корпу-де-Деуш' },
    about: {
      en: 'The widow Ana Afonso founded this chapel in the old Jewish quarter. In her will of 1367 she asked to be buried at its door and left money for a hospital. What the first chapel looked like is not known.',
      pt: 'Foi a viúva Ana Afonso quem fundou esta capela na Judiaria Velha. No testamento, de 1367, pediu para ser sepultada à porta e deixou bens para um hospital. Não se sabe como era a primeira capela.',
      ru: 'Эту часовню в старом еврейском квартале основала вдова Ана Афонсу. В завещании 1367 года она просила похоронить её у входа и оставила деньги на больницу. Как выглядела первая часовня, неизвестно.',
    },
    today: {
      en: 'By 1666 it was in ruins, and about 1780 it was made over. The chapel in its place now is a house of fado.',
      pt: 'Em 1666 estava em ruínas, e por volta de 1780 foi refeita. A capela que hoje ali está é uma casa de fados.',
      ru: 'К 1666 году она лежала в развалинах, около 1780 года её переделали. В нынешней часовне на этом месте поют фаду.',
    },
  },
  'corpo-de-deus': {
    name: { en: 'Chapel of Corpo de Deus', pt: 'Capela do Corpo de Deus', ru: 'Часовня Корпу-де-Деуш' },
    about: {
      en: 'A chapel founded about 1367 and made over about 1780. The curving gable, the round window and the two stone urns are of that time. It stands a little below the street, with a small forecourt.',
      pt: 'Capela fundada por volta de 1367 e refeita por volta de 1780. São desse tempo o frontão curvo, o óculo e os dois fogaréus de pedra. Fica um pouco abaixo da rua, com um pequeno adro.',
      ru: 'Часовню основали около 1367 года и переделали около 1780 года. Тогда появились изогнутый фронтон, круглое окно и две каменные вазы. Она стоит чуть ниже улицы, перед ней маленькая площадка.',
    },
    today: {
      en: 'Since 2003 it has been a house where the fado of Coimbra is sung.',
      pt: 'Desde 2003 é uma casa onde se canta o fado de Coimbra.',
      ru: 'С 2003 года здесь поют коимбрское фаду.',
    },
  },
  'santa-cruz-bells-jewry': {
    name: { en: 'Old bell tower of Santa Cruz', pt: 'Torre velha dos sinos', ru: 'Старая колокольня Санта-Круш' },
    about: {
      en: 'The canons of Santa Cruz had a bell tower up here before 1166, on land bought from Jews. In 1372 a king’s deed counts the towers of the town wall as far as this one. Its place is good to about 15 metres; its size and look are made up.',
      pt: 'Os cónegos de Santa Cruz tinham cá em cima uma torre sineira antes de 1166, em terreno comprado a judeus. Em 1372 uma carta régia conta as torres da muralha até esta. O lugar tem um erro de uns 15 metros; o tamanho e o aspeto são inventados.',
      ru: 'Каноники Санта-Круш поставили здесь колокольню до 1166 года, на земле, купленной у евреев. В 1372 году королевская грамота считает башни городской стены до неё. Место показано с точностью метров до 15, размер и вид придуманы.',
    },
    today: {
      en: 'Nothing of it is left. Its bells went to the tower behind the monastery about 1540, and it was pulled down for the Colégio Novo, begun in 1593.',
      pt: 'Nada resta dela. Os sinos passaram para a torre atrás do mosteiro por volta de 1540, e foi demolida para o Colégio Novo, começado em 1593.',
      ru: 'От неё ничего не осталось. Колокола около 1540 года перевесили на башню за монастырём, а её снесли ради Новой коллегии, начатой в 1593 году.',
    },
  },
  'estrela-palace': {
    name: { en: 'House of Dr Ângelo da Fonseca', pt: 'Palacete do Dr. Ângelo da Fonseca', ru: 'Особняк Анжелу да Фонсеки' },
    about: {
      en: 'The house with the tower over the bridge. The architect Raul Lino began it in 1923 as a grand hotel and finished it by 1928 as the home of a doctor, Ângelo da Fonseca. It stands on the town wall: the balcony under the tower lies on the foot of the old five-sided tower of Belcouce, and the garden on vaults.',
      pt: 'A casa da torre, por cima da ponte. O arquiteto Raul Lino começou-a em 1923 como grande hotel e acabou-a até 1928 como casa do médico Ângelo da Fonseca. Assenta na muralha: a varanda ao pé da torre fica sobre a base da antiga torre de cinco faces de Belcouce, e o jardim sobre abóbadas.',
      ru: 'Дом с башней над мостом. Архитектор Раул Лину начал его в 1923 году как большой отель, а к 1928 году закончил как дом врача Анжелу да Фонсеки. Он стоит на городской стене: балкон у башни лежит на основании старой пятигранной башни Белкоуси, а сад на сводах.',
    },
    today: {
      en: 'From 1946 to 2011 the governor of the district had his seat here. The house is private; it is seen well from the bridge and from the street. Its heights and windows are drawn by eye, the walls towards the court are a guess.',
      pt: 'De 1946 a 2011 foi a sede do Governo Civil. A casa é particular; vê-se bem da ponte e da rua. As alturas e as janelas foram desenhadas a olho, as paredes do lado do pátio são uma suposição.',
      ru: 'С 1946 по 2011 год здесь сидел губернатор округа. Дом частный, его хорошо видно с моста и с улицы. Высоты и окна нарисованы на глаз, стены со стороны двора предположительны.',
    },
  },
  'estrela-church': {
    name: { en: 'Church of the Estrela college', pt: 'Igreja do Colégio da Estrela', ru: 'Церковь коллегии Эштрела' },
    about: {
      en: 'The church of the college of Santo António da Estrela, which Franciscan friars began in 1715. The college burnt out in 1895; its church was spared.',
      pt: 'A igreja do Colégio de Santo António da Estrela, que os frades franciscanos começaram em 1715. O colégio ardeu em 1895; a igreja escapou.',
      ru: 'Церковь коллегии Санту-Антониу-да-Эштрела, которую францисканцы начали в 1715 году. Коллегия сгорела в 1895 году, церковь уцелела.',
    },
    today: {
      en: 'It is no longer a church. The parish council has its offices in it.',
      pt: 'Já não é igreja. É a sede da junta de freguesia.',
      ru: 'Это больше не церковь. Здесь работает местный совет, жунта де фрегезия.',
    },
  },
  'celas-first': {
    name: { en: 'Convent of Celas', pt: 'Mosteiro de Celas', ru: 'Монастырь Селаш' },
    about: {
      en: 'The princess Sancha, daughter of King Sancho I, founded this house of Cistercian nuns early in the 13th century. It stood by itself among fields, away from the town. The cloister with its carved capitals was made about 1300. The rest of what you see here is a guess.',
      pt: 'A infanta D. Sancha, filha de D. Sancho I, fundou esta casa de freiras de Cister no início do século XIII. Ficava isolada entre campos, longe da cidade. O claustro, de capitéis lavrados, é de cerca de 1300. O resto do que aqui se vê é uma suposição.',
      ru: 'Этот дом цистерцианок в начале XIII века основала принцесса Санша, дочь короля Саншу I. Он стоял один среди полей, вдали от города. Клуатр с резными капителями сделали около 1300 года. Остальное, что здесь видно, предположение.',
    },
    today: {
      en: 'The convent was built anew from 1529, but the cloister was kept, and it is there still.',
      pt: 'O mosteiro foi refeito a partir de 1529, mas o claustro ficou, e ainda lá está.',
      ru: 'С 1529 года монастырь перестроили, но клуатр сохранили, он цел до сих пор.',
    },
  },
  'celas': {
    name: { en: 'Convent of Celas', pt: 'Mosteiro de Celas', ru: 'Монастырь Селаш' },
    about: {
      en: 'The princess Sancha, daughter of King Sancho I, founded this house of Cistercian nuns early in the 13th century. The round church was built from 1529. Behind it lies the older cloister of about 1300, with scenes carved on its capitals.',
      pt: 'A infanta D. Sancha, filha de D. Sancho I, fundou esta casa de freiras de Cister no início do século XIII. A igreja redonda fez-se a partir de 1529. Atrás fica o claustro, mais antigo, de cerca de 1300, com cenas lavradas nos capitéis.',
      ru: 'Этот дом цистерцианок в начале XIII века основала принцесса Санша, дочь короля Саншу I. Круглую церковь строили с 1529 года. За ней лежит более старый клуатр, сделанный около 1300 года, на его капителях вырезаны сцены.',
    },
    today: {
      en: 'The last nun died in 1883. After that it was a home for the poor, a sanatorium and a children’s hospital. The church and the cloister still stand.',
      pt: 'A última freira morreu em 1883. Depois foi asilo, sanatório e hospital de crianças. A igreja e o claustro continuam de pé.',
      ru: 'Последняя монахиня умерла в 1883 году. Потом здесь были приют, санаторий и детская больница. Церковь и клуатр стоят до сих пор.',
    },
  },
  'sao-jose-first': {
    name: { en: 'First church of São José', pt: 'Primeira igreja de São José', ru: 'Первая церковь Сан-Жозе' },
    about: {
      en: 'The bishop blessed this small church on 16 October 1932, three months after he had made a new parish here. It was narrow, with a stepped tower in the middle of its front, in the taste of those years. Within seven years it was too small.',
      pt: 'O bispo benzeu esta pequena igreja a 16 de outubro de 1932, três meses depois de criar aqui uma paróquia nova. Era estreita, com uma torre em degraus a meio da fachada, ao gosto daqueles anos. Em sete anos ficou pequena.',
      ru: 'Епископ освятил эту маленькую церковь 16 октября 1932 года, через три месяца после того, как учредил здесь новый приход. Она была узкой, со ступенчатой башней посередине фасада, во вкусе тех лет. Через семь лет она стала тесна.',
    },
    today: {
      en: 'The new church of São José opened beside it in 1962, and this one was taken down.',
      pt: 'A nova igreja de São José abriu ao lado em 1962, e esta foi demolida.',
      ru: 'В 1962 году рядом открылась новая церковь Сан-Жозе, а эту снесли.',
    },
  },
  'sao-jose': {
    name: { en: 'Church of São José', pt: 'Igreja de São José', ru: 'Церковь Сан-Жозе' },
    about: {
      en: 'Álvaro da Fonseca designed this church, and it opened on 19 March 1962. Pointed arches run round the porch and the side galleries like an open cloister. The round choir is lit by a row of tall windows. A passage joins the bell tower to the church on the east.',
      pt: 'Álvaro da Fonseca projetou esta igreja, que abriu a 19 de março de 1962. Arcos apontados correm pelo pórtico e pelas galerias laterais como um claustro aberto. A capela-mor redonda recebe luz de uma fila de janelas altas. Uma passagem liga a torre sineira à igreja, a nascente.',
      ru: 'Церковь построил Алвару да Фонсека, её открыли 19 марта 1962 года. Стрельчатые арки идут вдоль портика и боковых галерей, как открытый клуатр. Круглый хор освещает ряд высоких окон. Колокольню с восточной стороны соединяет с церковью переход.',
    },
    today: {
      en: 'It stands and is the church of the parish.',
      pt: 'Está de pé e é a igreja da paróquia.',
      ru: 'Стоит, это приходская церковь.',
    },
  },
  'sub-ripas': {
    name: { en: 'Palace of Sub-Ripas', pt: 'Palácio de Sub-Ripas', ru: 'Дворец Суб-Рипаш' },
    about: {
      en: 'Two houses joined by a room on an arch over the lane. In 1514 the lawyer João Vaz took over a tower of the town wall and built the lower house round it, with a door of twisted stone. He asked leave for the arch the same year. The upper house bears the dates 1542 and 1547. The plan follows a survey of about 1940, the roofs a laser survey of 2024, the carving old photographs. The windows towards the slope and the garden are a guess.',
      pt: 'Duas casas unidas por uma sala sobre um arco que passa a rua. Em 1514 o licenciado João Vaz ficou com uma torre da muralha e fez à volta dela a casa de baixo, com um portal de pedra torcida. Nesse ano pediu licença para o arco. A casa de cima tem as datas 1542 e 1547. A planta segue um levantamento de cerca de 1940, os telhados um levantamento a laser de 2024, a escultura fotografias antigas. As janelas para a encosta e para o jardim são uma suposição.',
      ru: 'Два дома, соединённые комнатой на арке над улицей. В 1514 году юрист Жуан Ваш получил башню городской стены и построил вокруг неё нижний дом с дверью из витого камня. Тогда же он попросил разрешения на арку. На верхнем доме стоят даты 1542 и 1547. План взят с обмера около 1940 года, крыши с лазерной съёмки 2024 года, резьба со старых фотографий. Окна к склону и к саду предположительны.',
    },
    today: {
      en: 'Both houses stand. The lower one holds the Institute of Archaeology of the University; the upper one is a private home. The lane under the arch is open to all.',
      pt: 'As duas casas estão de pé. A de baixo é o Instituto de Arqueologia da Universidade; a de cima é particular. A rua sob o arco está aberta a todos.',
      ru: 'Оба дома стоят. В нижнем работает Институт археологии университета, верхний в частном владении. Улица под аркой открыта для всех.',
    },
  },
  'slaughterhouse': {
    name: { en: 'Slaughterhouse', pt: 'Matadouro', ru: 'Бойня' },
    about: {
      en: 'The town slaughterhouse opened here in 1897, at the northern edge of the old monastery grounds. Before that, animals were killed in a hay barn of the monks, far too close to the new streets. Its outline and roofs follow the plan of 1934; heights and windows are a guess.',
      pt: 'O matadouro municipal abriu aqui em 1897, no limite norte da antiga cerca do mosteiro. Antes disso abatia-se o gado num palheiro dos frades, demasiado perto das ruas novas. O contorno e os telhados seguem a planta de 1934; alturas e janelas são suposição.',
      ru: 'Городская бойня открылась здесь в 1897 году, на северном краю бывших монастырских земель. Раньше скот забивали в монашеском сенном сарае, слишком близко к новым улицам. Контур и крыши взяты с плана 1934 года, высота и окна предположительные.',
    },
    today: {
      en: 'Nothing of it is left. Streets and houses of later years cover the place.',
      pt: 'Nada resta dele. Ruas e casas mais recentes ocupam o lugar.',
      ru: 'Ничего не осталось. На этом месте более поздние улицы и дома.',
    },
  },
  'bishops-quarter': {
    name: { en: 'Bishop’s workers’ houses', pt: 'Bairro Operário do Bispo-Conde', ru: 'Рабочий квартал епископа' },
    about: {
      en: 'The first workers’ quarter in Coimbra: fifteen single-storey houses, each with a small yard, and a chapel. Bishop Bastos Pina had it built, and the first families moved in at Christmas 1898. In 1911 he gave it to the town. It was pulled down from 1955.',
      pt: 'O primeiro bairro operário de Coimbra: quinze casas térreas, cada uma com o seu quintal, e uma capela. Mandou-o fazer o bispo Bastos Pina, e as primeiras famílias entraram no Natal de 1898. Em 1911 entregou-o à Câmara. Começou a ser demolido em 1955.',
      ru: 'Первый рабочий квартал Коимбры: пятнадцать одноэтажных домов с двориками и часовня. Его построил епископ Баштуш Пина, первые семьи въехали на Рождество 1898 года. В 1911 году епископ передал квартал городу. С 1955 года его сносили.',
    },
    today: {
      en: 'Nothing of it is left. A small garden with a playground lies here.',
      pt: 'Nada resta dele. Há aqui um pequeno jardim com parque infantil.',
      ru: 'Ничего не осталось. Здесь небольшой сад с детской площадкой.',
    },
  },
  'carmo-chapel': {
    name: { en: 'Chapel of Nossa Senhora do Carmo', pt: 'Capela de Nossa Senhora do Carmo', ru: 'Часовня Носса-Сеньора-ду-Карму' },
    about: {
      en: 'This chapel stood in Rua das Figueirinhas from 1784. Five steps led up to a small stone forecourt, and a stone bench ran along the front. From 1868 it was falling to ruin; in 1903 it was sold to the town and pulled down. Only descriptions are left, so its height and gable are a guess.',
      pt: 'Esta capela existia na Rua das Figueirinhas desde 1784. Cinco degraus levavam a um pequeno adro de pedra, e um banco de pedra corria ao longo da fachada. Desde 1868 foi caindo em ruína; em 1903 foi vendida à Câmara e demolida. Só restam descrições: a altura e o frontão são suposição.',
      ru: 'Эта часовня стояла на улице Фигейриньяш с 1784 года. Пять ступеней вели на маленький каменный двор, вдоль фасада шла каменная скамья. С 1868 года она разрушалась, в 1903 году её продали городу и снесли. Остались только описания, поэтому высота и фронтон здесь предположительные.',
    },
    today: {
      en: 'Nothing is left of it. The street is now called Rua Martins de Carvalho.',
      pt: 'Nada resta dela. A rua chama-se agora Rua Martins de Carvalho.',
      ru: 'Ничего не осталось. Улица теперь называется Руа Мартинш де Карвалью.',
    },
  },
  'seminary-church-1765': {
    name: { en: 'Seminary', pt: 'Seminário Maior', ru: 'Семинария' },
    about: {
      en: 'Bishop Miguel da Anunciação founded the seminary outside the town. The first stone was laid in 1748, and the work was finished in 1765. At first the front had only two floors, and its walls were red. The church stands in the middle, between two towers.',
      pt: 'O bispo D. Miguel da Anunciação fundou o seminário fora da cidade. A primeira pedra foi lançada em 1748, e a obra terminou em 1765. Ao princípio a fachada tinha só dois andares, e as paredes eram vermelhas. A igreja fica ao meio, entre duas torres.',
      ru: 'Епископ Мигел да Анунсиасан основал семинарию за городом. Первый камень заложили в 1748 году, стройку закончили в 1765 году. Сначала на фасаде было только два этажа, а стены были красными. Церковь стоит посередине, между двумя башнями.',
    },
    today: {
      en: 'The seminary is still there, south-east of the Botanic Garden. Its upper floor was added in the 19th century, and its walls are now white.',
      pt: 'Está de pé, a sudeste do Jardim Botânico. O andar de cima foi acrescentado no século XIX, e as paredes são agora brancas.',
      ru: 'Она стоит и сейчас, к юго-востоку от Ботанического сада. Верхний этаж надстроили в XIX веке, а стены теперь белые.',
    },
  },
  'seminary-church': {
    name: { en: 'Seminary', pt: 'Seminário Maior', ru: 'Семинария' },
    about: {
      en: 'Bishop Miguel da Anunciação founded the seminary outside the town. The first stone of its church was laid in 1748, and the work was finished in 1765. The church stands in the middle of the front, between two towers; behind its gable rises a many-sided roof with a lantern.',
      pt: 'O bispo D. Miguel da Anunciação fundou o seminário fora da cidade. A primeira pedra da igreja foi lançada em 1748, e a obra terminou em 1765. A igreja fica a meio da fachada, entre duas torres; atrás do frontão ergue-se um telhado de várias águas com lanternim.',
      ru: 'Епископ Мигел да Анунсиасан основал семинарию за городом. Первый камень её церкви заложили в 1748 году, стройку закончили в 1765 году. Церковь стоит в середине фасада между двумя башнями, за фронтоном видна многогранная крыша с фонарём.',
    },
    today: {
      en: 'The seminary and its church stand south-east of the Botanic Garden.',
      pt: 'O seminário e a igreja estão de pé, a sudeste do Jardim Botânico.',
      ru: 'Семинария и церковь стоят и сейчас, к юго-востоку от Ботанического сада.',
    },
  },

  // ---- Santo António dos Olivais ---------------------------------------------------
  'olivais-chapel-first': {
    name: { en: 'Chapel of Saint Anthony the Hermit', pt: 'Capela de Santo Antão', ru: 'Часовня Антония Отшельника' },
    about: {
      en: 'A chapel among olive trees, well outside the town. In 1217 and 1218 the first Franciscans of Coimbra built wooden cells beside it. Here in 1220 Fernando, a canon of Santa Cruz, put on their habit and took the name António: he is Saint Anthony of Padua. What the chapel looked like is a guess, for no picture and no trace of it is known.',
      pt: 'Uma capela entre oliveiras, bem fora da cidade. Em 1217 e 1218 os primeiros franciscanos de Coimbra construíram ao lado celas de madeira. Aqui, em 1220, Fernando, cónego de Santa Cruz, vestiu o hábito deles e tomou o nome de António: é Santo António de Lisboa. O aspeto da capela é uma suposição, pois não se conhece dela nenhuma imagem nem vestígio.',
      ru: 'Часовня среди олив, далеко за городом. В 1217 и 1218 годах первые францисканцы Коимбры построили возле неё деревянные кельи. Здесь в 1220 году Фернанду, каноник из Санта-Круш, надел их рясу и взял имя Антоний: это святой Антоний Падуанский. Вид часовни предположен: ни изображений, ни следов её не известно.',
    },
    today: {
      en: 'About 1480 it was made larger. The church of Santo António dos Olivais now stands on the spot.',
      pt: 'Foi aumentada por volta de 1480. No lugar está hoje a igreja de Santo António dos Olivais.',
      ru: 'Около 1480 года её расширили. Теперь на этом месте церковь Санту-Антониу-душ-Оливайш.',
    },
  },
  'olivais-chapel': {
    name: { en: 'Saint Anthony’s among the olives', pt: 'Santo António dos Olivais', ru: 'Святой Антоний в Оливайше' },
    about: {
      en: 'The friars moved down to the bridge about 1247, but people kept coming to the place where Saint Anthony had lived. About 1480 the cathedral chapter made the chapel larger. From 1540 it was the church of a small convent of the Capuchos, Franciscans of a strict rule. The pointed doorway is real. The walls, the bell and the convent are a guess: no plan of them is known.',
      pt: 'Os frades desceram para junto da ponte por volta de 1247, mas o povo continuou a vir ao lugar onde vivera Santo António. Por volta de 1480 o cabido da Sé aumentou a capela. A partir de 1540 foi a igreja de um pequeno convento de capuchos, franciscanos de regra apertada. O portal em arco quebrado é verdadeiro. As paredes, o sino e o convento são uma suposição: não se conhece nenhuma planta.',
      ru: 'Около 1247 года братья перебрались к мосту, но люди по-прежнему шли туда, где жил святой Антоний. Около 1480 года соборный капитул расширил часовню. С 1540 года она была церковью небольшого монастыря капушу, францисканцев строгого устава. Стрельчатый портал настоящий. Стены, колокол и монастырь предположены: их планов не известно.',
    },
    today: {
      en: 'The church was rebuilt in the first half of the 18th century. The doorway of about 1480 is still there, between the porch and the nave.',
      pt: 'A igreja foi refeita na primeira metade do século XVIII. O portal de cerca de 1480 ainda lá está, entre o átrio e a nave.',
      ru: 'В первой половине XVIII века церковь перестроили. Портал, сделанный около 1480 года, цел: он между притвором и нефом.',
    },
  },
  'olivais-church-old': {
    name: { en: 'Church of the Olivais', pt: 'Igreja dos Olivais', ru: 'Церковь в Оливайше' },
    about: {
      en: 'In the first half of the 18th century the friars rebuilt their church and laid a stair up to it, with a gate and six chapels of the Passion. The orders were abolished in 1834. In a November night of 1851 the convent burned down; the church, the sacristy and a couple of chapels were saved. The low belfry is known from an engraving of 1879. The convent is drawn by guess, no plan of it is known.',
      pt: 'Na primeira metade do século XVIII os frades refizeram a igreja e abriram à frente um escadório, com um pórtico e seis capelas da Paixão. As ordens foram extintas em 1834. Numa noite de novembro de 1851 o convento ardeu; salvaram-se a igreja, a sacristia e um par de capelas. O campanário baixo conhece-se por uma gravura de 1879. O convento é uma suposição: não se conhece a planta.',
      ru: 'В первой половине XVIII века братья перестроили церковь и сделали перед ней лестницу с воротами и шестью часовнями Страстей. В 1834 году ордена распустили. Ноябрьской ночью 1851 года монастырь сгорел, уцелели церковь, ризница и пара часовен. Низкая звонница известна по гравюре 1879 года. Монастырь показан по предположению: плана его не известно.',
    },
    today: {
      en: 'Front, stair and chapels are as they were. A tower took the place of the belfry about 1880. Of the convent, tiles from its cloister are left in the chapel of Saint Anthony.',
      pt: 'A fachada, o escadório e as capelas estão como eram. Uma torre substituiu o campanário por volta de 1880. Do convento restam azulejos do claustro, na Capela de Santo António.',
      ru: 'Фасад, лестница и часовни остались прежними. Звонницу около 1880 года сменила башня. От монастыря сохранились изразцы из клуатра: они в часовне Святого Антония.',
    },
  },
  'santo-antonio-dos-olivais': {
    name: { en: 'Church of Santo António, Olivais', pt: 'Igreja de Santo António, Olivais', ru: 'Санту-Антониу-душ-Оливайш' },
    about: {
      en: 'Saint Anthony, born in Lisbon as Fernando, became a Franciscan on this hill in 1220. The church, the stair with its gate and the six chapels of the Passion are of the first half of the 18th century. The bell tower was built about 1880. The little Gothic chapel is by António Augusto Gonçalves, of about 1895, where the saint’s cell was said to have been.',
      pt: 'Santo António, nascido em Lisboa com o nome de Fernando, fez-se franciscano neste monte em 1220. A igreja, o escadório com o pórtico e as seis capelas da Paixão são da primeira metade do século XVIII. A torre sineira foi construída por volta de 1880. A pequena capela gótica é de António Augusto Gonçalves, de cerca de 1895, no lugar onde se dizia ter sido a cela do santo.',
      ru: 'Святой Антоний, в миру Фернанду из Лиссабона, стал францисканцем на этом холме в 1220 году. Церковь, лестница с воротами и шесть часовен Страстей построены в первой половине XVIII века. Колокольню поставили около 1880 года. Маленькая готическая часовня Антониу Аугушту Гонсалвеша появилась около 1895 года там, где, по преданию, была келья святого.',
    },
    today: {
      en: 'A parish church; the Franciscans came back to it in 1974. It is drawn after measured drawings of 1962 and old photographs. Look for the pointed doorway in the porch, the blue tiles and the painted sacristy.',
      pt: 'É igreja paroquial; os franciscanos voltaram em 1974. Está representada segundo desenhos medidos de 1962 e fotografias antigas. Repare no portal em arco quebrado, no átrio, nos azulejos azuis e na sacristia pintada.',
      ru: 'Это приходская церковь, в 1974 году сюда вернулись францисканцы. Показана по обмерам 1962 года и старым фотографиям. Обратите внимание на стрельчатый портал в притворе, синие изразцы и расписную ризницу.',
    },
  },

  // ---- the left bank -----------------------------------------------------------------
  'sao-francisco-ponte': {
    name: { en: 'São Francisco by the bridge', pt: 'São Francisco da Ponte', ru: 'Сан-Франсишку у моста' },
    about: {
      en: 'The Franciscans’ first house, at the far end of the bridge, begun about 1247; its church was hallowed in 1362. The church follows a plan drawn for the works of 1524. The place is known only to within some 60 metres, and the cloister is a guess.',
      pt: 'O primeiro convento dos Franciscanos, na outra ponta da ponte, começado por volta de 1247; a igreja foi sagrada em 1362. A igreja segue uma planta desenhada para as obras de 1524. O lugar só se conhece com um erro de uns 60 metros, e o claustro é uma suposição.',
      ru: 'Первый монастырь францисканцев, на том конце моста. Его начали около 1247 года, церковь освятили в 1362 году. Церковь показана по плану, который начертили для работ 1524 года. Место известно лишь с точностью метров до 60, а двор с галереями взят по догадке.',
    },
    today: {
      en: 'In 1609 the friars left it to the river’s silt and moved up the slope. Nothing of it is seen; the University stadium is near the spot.',
      pt: 'Em 1609, os frades abandonaram-no ao lodo do rio e mudaram-se para a encosta. Nada se vê dele; perto do lugar fica o Estádio Universitário.',
      ru: 'В 1609 году монахи уступили его речному илу и переселились выше по склону. Увидеть от него нечего, рядом с этим местом университетский стадион.',
    },
  },
  'santa-clara-velha': {
    name: { en: 'Old Santa Clara', pt: 'Santa Clara-a-Velha', ru: 'Старая Санта-Клара' },
    about: {
      en: 'The convent of Queen Isabel, whom the town calls the Holy Queen; its church was hallowed in 1330. The river flooded it the very next year. The nuns raised floor upon floor until, in 1677, they left it.',
      pt: 'O convento da rainha D. Isabel, a Rainha Santa; a igreja foi sagrada em 1330. Logo no ano seguinte o rio inundou-a. As freiras foram subindo os pisos até que, em 1677, o abandonaram.',
      ru: 'Монастырь королевы Изабел, которую в городе зовут Святой королевой; его церковь освятили в 1330 году. Уже на следующий год её залила река. Монахини настилали пол над полом, пока в 1677 году не ушли.',
    },
    today: {
      en: 'It stood half buried in silt until it was dug out from 1995 on. The church, the uncovered cloister and a museum of 2009 are by the river.',
      pt: 'Esteve meio enterrada no lodo até ser escavada, a partir de 1995. A igreja, o claustro posto a descoberto e um museu de 2009 estão junto ao rio.',
      ru: 'Церковь стояла наполовину в иле, раскапывать её стали с 1995 года. Она, открытый раскопками клуатр и музей 2009 года находятся у реки.',
    },
  },
  'paco-da-rainha': {
    name: { en: 'Queen Isabel’s palace', pt: 'Paço da Rainha Santa', ru: 'Дворец королевы Изабел' },
    about: {
      en: 'The house of Queen Isabel beside her convent, where she lived after King Dinis died in 1325. In 1355 Inês de Castro was put to death here. Next to it is her hospice for thirty poor old people. The outlines follow a plan drawn in 1928; how the houses looked is a guess.',
      pt: 'A casa da rainha D. Isabel junto ao seu convento, onde viveu depois da morte de D. Dinis, em 1325. Aqui mataram Inês de Castro em 1355. Ao lado fica o hospício que fundou para trinta velhos pobres. Os contornos seguem uma planta desenhada em 1928; o aspeto das casas é uma suposição.',
      ru: 'Дом королевы Изабел возле её монастыря. Она поселилась здесь, когда в 1325 году умер король Диниш. В 1355 году в этом доме убили Инеш де Каштру. Рядом приют, который королева основала для тридцати бедных стариков. Очертания взяты с плана, начерченного в 1928 году, вид домов показан по догадке.',
    },
    today: {
      en: 'An earthquake threw the palace down in February 1559, and the hospice fell into ruin with it. Two pointed windows found in the convent’s wall are thought to be all that is left.',
      pt: 'Um sismo derrubou o paço em fevereiro de 1559, e o hospício arruinou-se com ele. Pensa-se que só restam duas janelas em ogiva, encontradas no muro do convento.',
      ru: 'В феврале 1559 года дворец разрушило землетрясение, вместе с ним пришёл в упадок и приют. Считается, что от них остались только два стрельчатых окна в стене монастыря.',
    },
  },
  'santa-clara-nova': {
    name: { en: 'New Santa Clara', pt: 'Santa Clara-a-Nova', ru: 'Новая Санта-Клара' },
    about: {
      en: 'The convent on the hill to which the nuns fled from the river. Friar João Turriano designed it; work began in 1649, and in 1677 the nuns moved in with the body of Queen Isabel. The church was hallowed in 1696; the cloister was built between 1704 and 1760.',
      pt: 'O convento no alto para onde as freiras fugiram do rio. Foi desenhado por Frei João Turriano; a obra começou em 1649, e em 1677 as freiras mudaram-se, levando o corpo da rainha D. Isabel. A igreja foi sagrada em 1696; o claustro construiu-se entre 1704 e 1760.',
      ru: 'Монастырь на холме, куда монахини ушли от реки. Проект составил фрей Жуан Турриану, строить начали в 1649 году, а в 1677 году монахини переехали и перенесли сюда тело королевы Изабел. Церковь освятили в 1696 году, клуатр строили с 1704 по 1760 год.',
    },
    today: {
      en: 'The tomb of the Holy Queen is in the church. The convent itself was a barracks for about a century.',
      pt: 'O túmulo da Rainha Santa está na igreja. O convento foi quartel durante cerca de um século.',
      ru: 'Гробница Святой королевы находится в церкви. Сам монастырь около века служил казармой.',
    },
  },
  'sao-francisco': {
    name: { en: 'Convent of São Francisco', pt: 'Convento São Francisco', ru: 'Монастырь Сан-Франсишку' },
    about: {
      en: 'The Franciscans’ second house, begun in 1602 above the reach of the floods; the friars moved in in 1609. After the orders were dissolved in 1834 it changed hands, and from 1888 it was a wool mill.',
      pt: 'O segundo convento dos Franciscanos, começado em 1602 fora do alcance das cheias; os frades entraram em 1609. Extintas as ordens em 1834, mudou de mãos, e a partir de 1888 foi fábrica de lanifícios.',
      ru: 'Второй монастырь францисканцев. Его начали в 1602 году там, куда не доставали паводки, а в 1609 году монахи переехали. В 1834 году ордена распустили, здание сменило хозяев, и с 1888 года в нём была шерстяная фабрика.',
    },
    today: {
      en: 'Since 2016 it has been the town’s centre for concerts and congresses, with a new hall beside the old church.',
      pt: 'Desde 2016 é o centro cultural e de congressos da cidade, com uma sala nova ao lado da igreja antiga.',
      ru: 'С 2016 года это городской центр концертов и конгрессов, рядом со старой церковью построили новый зал.',
    },
  },
  'conceicao-e-santa-catarina': {
    name: { en: 'Chapel of the Conception', pt: 'Capela da Conceição da Ponte', ru: 'Часовня Непорочного Зачатия' },
    about: {
      en: 'Lay Franciscans, the Third Order, built it against the friars’ church: the first stone was laid on 9 March 1740 and the chapel was hallowed on 28 December 1743. The only way in was through the church until a door to the street was cut in 1828.',
      pt: 'Construíram-na os leigos da Ordem Terceira de São Francisco, encostada à igreja dos frades: a primeira pedra é de 9 de março de 1740 e a bênção de 28 de dezembro de 1743. Só se entrava pela igreja, até se abrir a porta para a rua em 1828.',
      ru: 'Её построили у стены монастырской церкви миряне-францисканцы, Третий орден. Первый камень заложили 9 марта 1740 года, освятили часовню 28 декабря 1743 года. Войти можно было только через церковь, дверь на улицу появилась в 1828 году.',
    },
    today: {
      en: 'It still stands beside the old church of the convent, with its five round steps to the street door.',
      pt: 'Continua de pé ao lado da antiga igreja do convento, com os cinco degraus redondos da porta da rua.',
      ru: 'Она стоит до сих пор рядом с бывшей монастырской церковью, к двери ведут пять полукруглых ступеней.',
    },
  },
  'planas-factory': {
    name: { en: 'Santa Clara wool mill', pt: 'Lanifícios de Santa Clara', ru: 'Шерстяная фабрика Санта-Клара' },
    about: {
      en: 'The mill spun and wove wool from 1888 in the old convent of São Francisco. Its sheds and its tall chimney filled the convent’s yards, as its plans of 1939 show.',
      pt: 'A fábrica fiava e tecia lã desde 1888 no antigo Convento de São Francisco. Os barracões e a chaminé alta ocupavam os pátios do convento, como mostram as plantas de 1939.',
      ru: 'С 1888 года в бывшем монастыре Сан-Франсишку пряли и ткали шерсть. Цеха и высокая труба занимали монастырские дворы, это видно на планах 1939 года.',
    },
    today: {
      en: 'It closed in 1994, and the sheds and the chimney are gone. Since 2016 the convent has been the town’s centre for concerts and congresses.',
      pt: 'Fechou em 1994, e os barracões e a chaminé desapareceram. Desde 2016 o convento é o centro cultural e de congressos da cidade.',
      ru: 'В 1994 году она закрылась, цехов и трубы больше нет. С 2016 года в монастыре городской центр концертов и конгрессов.',
    },
  },

  'iron-bridge-quay': {
    name: { en: 'Landing by the iron bridge', pt: 'Cais junto à ponte de ferro', ru: 'Причал у железного моста' },
    about: {
      en: 'Boats with firewood and goods landed here. A paved slope came down to the water between two walls, and carts drove along it to the boats. At its head stood a small white house, farther up the river two flights of steps. The form follows the town plan of 1934 and photographs of that time.',
      pt: 'Aqui atracavam barcos com lenha e mercadorias. Uma rampa calcetada descia até à água entre dois muros, e os carros iam por ela até aos barcos. No cimo havia uma casinha branca, mais acima no rio dois lanços de escadas. A forma segue a planta da cidade de 1934 e fotografias da época.',
      ru: 'Сюда приставали лодки с дровами и товаром. Мощёный спуск шёл к воде между двумя стенами, по нему повозки подъезжали к лодкам. Наверху стояла белая будка, выше по реке были две лестницы. Форма взята с плана города 1934 года и снимков того времени.',
    },
    today: {
      en: 'The iron bridge gave way to a new one in 1954, and the bank was laid out anew. When the slope went is not known to us. Some of the lamps and the number of steps are a guess.',
      pt: 'A ponte de ferro deu lugar a uma nova em 1954, e a margem foi refeita. Não sabemos quando desapareceu a rampa. Parte dos candeeiros e o número de degraus são suposição nossa.',
      ru: 'В 1954 году железный мост сменили новым, и берег перестроили. Когда исчез спуск, мы не знаем. Часть фонарей и число ступеней предположены.',
    },
  },

  // ---- the Medieval House, Rua do Sargento-Mor ------------------------------------
  'casa-medieval-early': {
    name: { en: 'Medieval House (a guess)', pt: 'Casa Medieval (hipótese)', ru: 'Средневековый дом (гипотеза)' },
    about: {
      en: 'No paper says when this house was built. Its ground floor is of stone. The three storeys above are of timber filled with brick, and each leans out over the street. Such houses are held to be of the 16th century, so it is shown here in 1660. But another timber front leaning over public ground went up in Coimbra after 1708, and the first plan known to have this house is of 1772.',
      pt: 'Nenhum documento diz quando esta casa foi construída. O piso térreo é de pedra. Os três andares de cima são de madeira com tijolo e avançam sobre a rua. Casas assim atribuem-se ao século XVI, por isso ela aparece aqui em 1660. Mas em Coimbra fez-se outra fachada de madeira em balanço depois de 1708, e a primeira planta em que se sabe que esta casa está é de 1772.',
      ru: 'Ни одна бумага не говорит, когда построен этот дом. Нижний этаж у него каменный. Три верхних деревянные, заложены кирпичом и нависают над улицей. Такие дома относят к XVI веку, поэтому он показан в 1660 году. Но другой дом с нависающим деревянным фасадом построили в Коимбре уже после 1708 года, а первый план, на котором этот точно есть, сделан в 1772 году.',
    },
    today: {
      en: 'The address is Rua do Sargento-Mor 4 and 6. The form of the front follows photographs of 2017 and 2025. The wooden shutters and the plain side wall are a guess.',
      pt: 'A morada é Rua do Sargento-Mor, 4 e 6. A forma da fachada segue fotografias de 2017 e de 2025. As portadas de madeira e a parede lateral lisa são uma suposição.',
      ru: 'Адрес дома: улица Сарженту-Мор, 4 и 6. Фасад повторён по фотографиям 2017 и 2025 годов. Деревянные ставни и гладкая боковая стена предположены.',
    },
  },
  'casa-medieval': {
    name: { en: 'Medieval House', pt: 'Casa Medieval', ru: 'Средневековый дом' },
    about: {
      en: 'It is known as the Medieval House, but its age is not proven. On a ground floor of stone stand three storeys of timber filled with brick. Each rests on a beam and leans out over the street. Historians take it for a house of the 16th century. Yet another timber front leaning over public ground went up in Coimbra after 1708. This one is on the plan of 1772.',
      pt: 'É conhecida por Casa Medieval, mas a idade não está provada. Sobre um piso de pedra há três andares de madeira com tijolo. Cada um assenta numa viga e avança sobre a rua. Os historiadores dão-na como casa do século XVI. Mas em Coimbra fez-se outra fachada de madeira em balanço depois de 1708. Esta está na planta de 1772.',
      ru: 'Его зовут Средневековым домом, но возраст не доказан. На каменном нижнем этаже стоят три деревянных, заложенных кирпичом. Каждый лежит на своей балке и нависает над улицей. Историки относят его к XVI веку. Но другой дом с нависающим деревянным фасадом построили в Коимбре уже после 1708 года. Этот есть на плане 1772 года.',
    },
    today: {
      en: 'The address is Rua do Sargento-Mor 4 and 6. The town council bought it in 2025. In the present day it is shown as photographs of 2017 and 2025 have it. Its look in earlier years is a guess.',
      pt: 'A morada é Rua do Sargento-Mor, 4 e 6. A Câmara Municipal comprou-a em 2025. No presente é mostrada como está em fotografias de 2017 e de 2025. O aspeto em anos anteriores é uma suposição.',
      ru: 'Адрес дома: улица Сарженту-Мор, 4 и 6. В 2025 году его купила мэрия. В наши дни он показан по фотографиям 2017 и 2025 годов. Вид в прежние годы предположен.',
    },
  },

  // ---- the house with the loggia, Rua Nova -----------------------------------------
  'loggia-rua-nova': {
    name: { en: 'Loggia house, Rua Nova', pt: 'Casa da loggia, Rua Nova', ru: 'Дом с лоджией на Rua Nova' },
    about: {
      en: 'A house of about 1600 with an arcade and two open galleries of stone, turned to a small square behind the street. Archaeologists found the loggia under later walls and measured it in the 2000s. The square is their conclusion: a loggia was made to be seen. The depth of the galleries, the roof and the other walls are a guess.',
      pt: 'Casa de cerca de 1600, com uma arcada e duas galerias abertas de pedra, viradas para uma pequena praça atrás da rua. Os arqueólogos encontraram a loggia debaixo de paredes mais recentes e mediram-na nos anos 2000. A praça é conclusão deles: uma loggia fazia-se para ser vista. A profundidade das galerias, o telhado e as outras paredes são uma suposição.',
      ru: 'Дом построен около 1600 года. Внизу аркада, над ней две открытые каменные галереи, обращённые к маленькой площади позади улицы. Археологи нашли лоджию под более поздними стенами и обмерили её в 2000-х годах. Площадь они предположили: лоджию строили, чтобы её видели. Глубина галерей, крыша и остальные стены предположены.',
    },
    today: {
      en: 'By the 18th century houses filled the square, and later the arches were walled up. In 2010 the archaeologists wrote that the house would be pulled down and its loggia kept in a new building.',
      pt: 'No século XVIII a praça já estava ocupada por casas, e mais tarde os arcos foram entaipados. Em 2010 os arqueólogos escreveram que a casa seria demolida e a loggia guardada num edifício novo.',
      ru: 'К XVIII веку площадь застроили, позже арки заложили. В 2010 году археологи писали, что дом снесут, а лоджию сохранят внутри нового здания.',
    },
  },

  // ---- Santo Antoninho dos Porcos ------------------------------------------------
  'porcos-building': {
    name: { en: 'By the first Santo Antoninho', pt: 'Junto do primeiro Santo Antoninho', ru: 'У первой часовни Санту-Антонинью' },
    about: {
      en: 'The first chapel of Saint Anthony stood near this bend of the old road to Beira, beside the pig fair. A small building is on the plan of 1893 here. The plan does not say what it was, so that the chapel was in it is a guess. No picture of the chapel is known: the walls are left bare.',
      pt: 'A primeira capela de Santo António ficava perto desta curva da velha estrada da Beira, junto à feira dos porcos. A planta de 1893 mostra aqui um pequeno edifício. Não diz o que era: que a capela estivesse nele é uma suposição. Não se conhece nenhuma imagem da capela, por isso as paredes ficam nuas.',
      ru: 'Первая часовня святого Антония стояла близ этого поворота старой дороги на Бейру, у свиного рынка. На плане 1893 года здесь есть небольшое здание. Чем оно было, план не говорит: что в нём была часовня, предположено. Изображений часовни не найдено, поэтому стены оставлены голыми.',
    },
    today: {
      en: 'Streets of the quarter laid out after 1910 run over the spot. The present chapel, of the 1920s, is a few steps to the south.',
      pt: 'As ruas do bairro aberto depois de 1910 passam por cima do lugar. A capela atual, da década de 1920, fica a poucos passos, a sul.',
      ru: 'По этому месту идут улицы квартала, который застраивали после 1910 года. Нынешняя часовня 1920-х годов в нескольких шагах к югу.',
    },
  },
  'porcos-fair': {
    name: { en: 'Pig fair', pt: 'Feira dos porcos', ru: 'Свиной рынок' },
    about: {
      en: 'Pigs were sold here every Tuesday, by the Botanical Garden. Saint Anthony, whose chapel stood close by, was held to protect these animals in sickness. That pigs were blessed before the sale we have found written nowhere. The exact ground, the hurdles and the trough are a guess.',
      pt: 'Às terças-feiras vendiam-se aqui porcos, junto ao Jardim Botânico. Santo António, que tinha capela ali perto, era tido por protetor destes animais na doença. Que os porcos fossem benzidos antes da venda, não o encontrámos escrito. O lugar exato, as cancelas e a pia são uma suposição.',
      ru: 'По вторникам у Ботанического сада продавали свиней. Рядом стояла часовня святого Антония: его считали защитником этих животных в болезни. О том, что свиней перед продажей освящали, записей не найдено. Точное место, загородки и корыто предположены.',
    },
    today: {
      en: 'The fair ended when the quarter of São José was built. Houses and a street are on its ground.',
      pt: 'A feira acabou quando se construiu o bairro de São José. No terreno há casas e uma rua.',
      ru: 'Рынок закрылся, когда строили квартал Сан-Жозе. На его месте дома и улица.',
    },
  },
  'porcos-chapel': {
    name: { en: 'Saint Anthony of the Pigs', pt: 'Santo Antoninho dos Porcos', ru: 'Санту-Антонинью-душ-Поркуш' },
    about: {
      en: 'Little Saint Anthony of the Pigs. In the 1920s the Ferreira d’Araújo family built a house in the manner of King Manuel’s time, with ropes, shields and keel arches in stone, and set this chapel against its flank. It took the place of an older one by the pig fair. The owners said that José Barata cut the stone.',
      pt: 'Na década de 1920 a família Ferreira d’Araújo construiu uma casa ao gosto do tempo de D. Manuel, com cordas, escudos e arcos conopiais de pedra, e encostou-lhe esta capela. Tomou o lugar de outra mais antiga, junto à feira dos porcos. Os donos diziam que a pedra foi lavrada por José Barata.',
      ru: '«Антоний-маленький, что при свиньях». В 1920-х годах семья Феррейра д’Араужу построила дом во вкусе времён короля Мануэла, с каменными канатами, щитами и килевидными арками, а к его боку приставила эту часовню. Она заменила старую, у свиного рынка. Хозяева говорили, что камень резал Жозе Барата.',
    },
    today: {
      en: 'Both stand at the start of Rua dos Combatentes. The chapel has its own door to the street and none to the house. They are drawn after photographs of about 1980 and 2018.',
      pt: 'Estão ambas no começo da Rua dos Combatentes. A capela tem porta para a rua e nenhuma para a casa. São mostradas segundo fotografias de cerca de 1980 e de 2018.',
      ru: 'Дом и часовня стоят в начале улицы Комбатентеш. У часовни дверь своя, на улицу, а в дом двери нет. Показаны по фотографиям примерно 1980 и 2018 годов.',
    },
  },
  // ---- the named places of the east: Solum, Celas, Portela (step 5) ----------------
  'alma-shopping': {
    name: { en: 'Alma shopping centre', pt: 'Alma Shopping', ru: 'Торговый центр Alma' },
    about: {
      en: 'A shopping centre that is half a stadium. It opened in 2005 as Dolce Vita Coimbra and fills the ground between the street and the north stand, so its curved back follows the curve of the running track. In front stands a round drum of glass, and a footbridge crosses the street to the sports halls.',
      pt: 'Um centro comercial que é meio estádio. Abriu em 2005 como Dolce Vita Coimbra e ocupa o espaço entre a rua e a bancada norte; por isso as suas traseiras curvas seguem a curva da pista. À frente há um tambor redondo de vidro, e uma ponte pedonal atravessa a rua até aos pavilhões.',
      ru: 'Торговый центр, сросшийся со стадионом. Он открылся в 2005 году под именем Dolce Vita Coimbra и занял место между улицей и северной трибуной, поэтому его изогнутая спина повторяет дугу беговой дорожки. Спереди стоит круглый стеклянный барабан, а через улицу к спортзалам перекинут пешеходный мост.',
    },
    today: {
      en: 'It is open every day. Outline and roofs follow the map and air photographs; the west side follows photographs. The glass front of the drum is partly our guess, and we left out the shop signs.',
      pt: 'Está aberto todos os dias. A planta e os telhados seguem o mapa e fotografias aéreas; o lado poente, fotografias. A frente de vidro do tambor é em parte suposição nossa, e deixámos de fora os letreiros das lojas.',
      ru: 'Он открыт каждый день. План и крыши сделаны по карте и аэрофотоснимкам, западная сторона по фотографиям. Стеклянный фасад барабана отчасти додуман, вывески магазинов мы не рисовали.',
    },
  },
  'pavilhao-mario-mexia': {
    name: { en: 'Mário Mexia sports hall', pt: 'Pavilhão Mário Mexia', ru: 'Спортзал Мариу Мешии' },
    about: {
      en: 'The city’s big sports hall, opened in 2003 as part of the works round the new stadium. The floor is of wood, 50 by 30 metres, and the stands seat 2239. Basketball and volleyball of the students’ club are played here. It shares one long roof with the pools next door, with an open court between them.',
      pt: 'O grande pavilhão da cidade, aberto em 2003 com as obras à volta do novo estádio. O piso é de madeira, com 50 por 30 metros, e as bancadas têm 2239 lugares. Joga-se aqui o basquetebol e o voleibol da Académica. Partilha um só telhado comprido com as piscinas ao lado, com um pátio aberto entre os dois.',
      ru: 'Большой городской спортзал, открытый в 2003 году вместе с работами вокруг нового стадиона. Пол деревянный, 50 на 30 метров, на трибунах 2239 мест. Здесь играют баскетболисты и волейболисты студенческого клуба. С бассейнами по соседству у зала одна длинная крыша, а между ними открытый двор.',
    },
    today: {
      en: 'Glass front, gallery and stairs follow photographs of 2025. We did not find the name of the architect. The north side is seen only in part on the pictures.',
      pt: 'A frente de vidro, a galeria e as escadas seguem fotografias de 2025. Não encontrámos o nome do arquiteto. O lado norte só se vê em parte nas imagens.',
      ru: 'Стеклянный фасад, галерея и лестницы сделаны по фотографиям 2025 года. Имени архитектора мы не нашли. Северная сторона видна на снимках лишь отчасти.',
    },
  },
  'piscinas-municipais': {
    name: { en: 'Municipal Olympic pools', pt: 'Piscinas Municipais', ru: 'Городские олимпийские бассейны' },
    about: {
      en: 'Two pools under one roof. The large one is 50 by 25 metres and at least two metres deep, for races; the small one, 25 by 12.5 metres, is where the children of Coimbra learn to swim. The hall belongs to the works done round the stadium for the football championship of 2004.',
      pt: 'Duas piscinas debaixo do mesmo telhado. A grande tem 50 por 25 metros e pelo menos dois de fundo, para provas; na pequena, de 25 por 12,5 metros, aprendem a nadar as crianças de Coimbra. O edifício faz parte das obras feitas à volta do estádio para o campeonato de futebol de 2004.',
      ru: 'Два бассейна под одной крышей. Большой, 50 на 25 метров и не мельче двух, служит для соревнований; в малом, 25 на 12,5 метра, учатся плавать дети Коимбры. Здание построили вместе с другими вокруг стадиона к чемпионату по футболу 2004 года.',
    },
    today: {
      en: 'All the water is indoors, so none is seen from the air. The exact year of opening was not found; we show the hall from the same year as its twin. The front follows photographs of 2025.',
      pt: 'A água está toda dentro de casa, por isso não se vê do ar. Não encontrámos o ano exato da abertura; mostramos o edifício desde o mesmo ano que o seu gémeo. A frente segue fotografias de 2025.',
      ru: 'Вся вода внутри, поэтому с воздуха её не видно. Точный год открытия мы не нашли и показываем здание с того же года, что и его близнеца. Фасад сделан по фотографиям 2025 года.',
    },
  },
  'city-stadium-1949': {
    name: { en: 'Municipal Stadium', pt: 'Estádio Municipal', ru: 'Муниципальный стадион' },
    about: {
      en: 'The town built this stadium in Calhabé in 1946 to 1949. People sat on open steps to the east or stood on a grass bank to the south. The covered stand to the west came later, by 1964 at the latest. The swimming pool stood by the entrance.',
      pt: 'A cidade construiu este estádio no Calhabé entre 1946 e 1949. O público sentava-se nos degraus a nascente ou ficava de pé no talude de relva a sul. A bancada coberta, a poente, veio depois, o mais tardar em 1964. A piscina ficava junto à entrada.',
      ru: 'Город построил этот стадион в Калябе в 1946–1949 годах. Зрители сидели на открытых ступенях с востока или стояли на травяном валу с юга. Крытая трибуна на западе появилась позже, не позднее 1964 года. У входа был бассейн.',
    },
    today: {
      en: 'The City Stadium of 2003 stands in its place. Here the field, the steps and the roof follow air photographs of the 1960s and 1970s; the roof in 1960 and the back of the covered stand are guesses.',
      pt: 'No seu lugar está o Estádio Cidade de Coimbra, de 2003. Aqui o campo, os degraus e a cobertura seguem fotografias aéreas dos anos 1960 e 1970; a cobertura em 1960 e as traseiras da bancada coberta são suposições.',
      ru: 'На его месте стоит городской стадион 2003 года. Поле, ступени и навес здесь взяты с аэрофотоснимков 1960–1970-х годов. Навес в 1960 году и задняя стена крытой трибуны показаны предположительно.',
    },
  },
  'city-stadium': {
    name: { en: 'Coimbra City Stadium', pt: 'Estádio Cidade de Coimbra', ru: 'Городской стадион Коимбры' },
    about: {
      en: 'The town’s stadium was built in 1949 and almost wholly rebuilt from 2001 to 2003 for the European championship. The architect was António Monteiro. It has 29,622 seats, a front of dark glass and round stair towers. It opened on 27 September 2003 with a concert of the Rolling Stones, before some 50,000 people.',
      pt: 'O estádio da cidade foi construído em 1949 e quase todo refeito de 2001 a 2003 para o campeonato da Europa. O arquiteto foi António Monteiro. Tem 29.622 lugares, fachada de vidro escuro e torres de escadas redondas. Abriu a 27 de setembro de 2003 com um concerto dos Rolling Stones, perante umas 50.000 pessoas.',
      ru: 'Городской стадион построили в 1949 году и почти целиком перестроили с 2001 по 2003 год к чемпионату Европы. Архитектор Антониу Монтейру. Здесь 29 622 места, фасад из тёмного стекла и круглые лестничные башни. Открылся он 27 сентября 2003 года концертом Rolling Stones, на который пришло около 50 000 человек.',
    },
    today: {
      en: 'Académica play here, and the running track was kept. Shape and roofs follow the map and air photographs, the front follows photographs of 2012 to 2025; heights are to about a metre.',
      pt: 'Joga aqui a Académica, e a pista de atletismo foi conservada. A forma e as coberturas seguem o mapa e fotografias aéreas, a fachada segue fotografias de 2012 a 2025; as alturas têm cerca de um metro de margem.',
      ru: 'Здесь играет «Академика», беговую дорожку сохранили. Форма и навесы взяты с карты и аэрофотоснимков, фасад с фотографий 2012 и 2025 годов; высоты даны с точностью около метра.',
    },
  },
  'observatorio-meteorologico': {
    name: { en: 'Meteorological observatory', pt: 'Observatório Meteorológico', ru: 'Метеорологическая обсерватория' },
    about: {
      en: 'Here the University began to measure the weather in 1864, on a bare hill with olive trees outside the town. Professor Jacinto de Sousa had looked at the observatories of Paris, Greenwich and Kew before it was built. The house is low, with a tower of eight sides and a dome in the middle of its front.',
      pt: 'Aqui começou a Universidade a medir o tempo em 1864, num alto nu com oliveiras, fora da cidade. O professor Jacinto de Sousa visitara antes os observatórios de Paris, Greenwich e Kew. A casa é baixa, com uma torre de oito lados e uma cúpula a meio da fachada.',
      ru: 'Здесь в 1864 году университет начал наблюдать погоду, на голом холме с оливами за городом. Перед стройкой профессор Жасинту де Соуза осмотрел обсерватории Парижа, Гринвича и Кью. Дом низкий, посередине фасада восьмигранная башня с куполом.',
    },
    today: {
      en: 'The house is still there, longer than before and with tiles where the dome was. When it was changed we did not find; here it changes in 1952. The front follows the University’s own drawing, the mast a photograph of 1902.',
      pt: 'A casa ainda existe, mais comprida e com telhas no lugar da cúpula. Não encontrámos quando mudou; aqui muda em 1952. A fachada segue o desenho da própria Universidade, e o mastro uma fotografia de 1902.',
      ru: 'Дом цел, но стал длиннее, а на месте купола черепица. Когда его изменили, мы не нашли; здесь это 1952 год. Фасад сделан по чертежу самого университета, мачта по фотографии 1902 года.',
    },
  },
  'instituto-geofisico': {
    name: { en: 'Geophysical Institute', pt: 'Instituto Geofísico', ru: 'Геофизический институт' },
    about: {
      en: 'Weather has been measured on this spot since 1864. The low house with the eight-sided tower is the old Meteorological Observatory of the University. In time it grew longer, and a roof of tiles took the place of the dome.',
      pt: 'Mede-se o tempo neste sítio desde 1864. A casa baixa com a torre de oito lados é o antigo Observatório Meteorológico da Universidade. Com o tempo ficou mais comprida, e um telhado tomou o lugar da cúpula.',
      ru: 'Погоду на этом месте измеряют с 1864 года. Низкий дом с восьмигранной башней это бывшая метеорологическая обсерватория университета. Со временем он стал длиннее, а купол сменила черепичная крыша.',
    },
    today: {
      en: 'It stands in its own garden on Avenida Dias da Silva, among tall trees, and belongs to the University. Outline and roofs are taken from the map and an air photograph of 2025; the windows follow the old drawing.',
      pt: 'Está no seu jardim, na Avenida Dias da Silva, entre árvores altas, e é da Universidade. A planta e os telhados vêm do mapa e de uma fotografia aérea de 2025; as janelas seguem o desenho antigo.',
      ru: 'Он стоит в своём саду на проспекте Диаш да Силва, среди высоких деревьев, и принадлежит университету. План и крыши взяты с карты и аэрофотоснимка 2025 года, окна по старому чертежу.',
    },
  },
  aguiar: {
    name: { en: 'Statue of Aguiar', pt: 'Joaquim António de Aguiar', ru: 'Жоакин Антониу де Агиар' },
    about: {
      en: 'The minister holds a quill in his right hand and a sheet of paper in his left. The decree of 1834 closed the houses of the male religious orders. Costa Mota’s bronze was set on its pedestal in 1913.',
      pt: 'O ministro segura a pena na mão direita e o papel na esquerda. O decreto de 1834 extinguiu as casas das ordens religiosas masculinas. O bronze de Costa Mota foi colocado no pedestal em 1913.',
      ru: 'В правой руке министра перо, в левой лист бумаги. Декрет 1834 года упразднил мужские монастыри Португалии. Бронзовую статую работы Кошты Моты установили в 1913 году.',
    },
    today: {
      en: 'The monument still stands at the foot of the bridge in Largo da Portagem. Look for the arms of Coimbra below the dedication.',
      pt: 'O monumento permanece no Largo da Portagem, junto à ponte. Sob a dedicatória vêem-se as armas de Coimbra.',
      ru: 'Памятник стоит у моста на площади Портажен. Под посвящением на пьедестале виден герб Коимбры.',
    },
  },
  'cruz-de-celas-old': {
    name: { en: 'Cross of Celas', pt: 'Cruz de Celas', ru: 'Крест Селаша' },
    about: {
      en: 'The cross of 1623 gave its name to this crossroads. In 1930 residents asked the city to protect it. The exact spot is uncertain. Its shape here follows the surviving copy.',
      pt: 'A cruz de 1623 deu nome ao largo. Em 1930 os moradores pediram a sua conservação. A posição é aproximada e a forma segue a cópia que hoje se vê.',
      ru: 'Крест 1623 года дал имя площади. В 1930 году жители просили сохранить его. Точное место неизвестно. Форму старого креста мы восстановили по копии.',
    },
    today: {
      en: 'A copy has stood in the square since 1956. The smaller cross on a column by the monastery is a separate monument.',
      pt: 'Desde 1956 há uma cópia no largo. A pequena cruz sobre uma coluna junto ao mosteiro é outro monumento.',
      ru: 'С 1956 года на площади стоит копия. У монастыря есть ещё один крест, поменьше, на колонне.',
    },
  },
  'cruz-de-celas-1956': {
    name: { en: 'Cross of Celas', pt: 'Cruz de Celas', ru: 'Крест Селаша' },
    about: {
      en: 'In 1956 a stone copy replaced the old cross. It stood on a small lawn between the two tram tracks. The place comes from a town plan and a postcard.',
      pt: 'Em 1956 uma cópia em pedra substituiu a cruz antiga. Ficava num pequeno relvado entre as duas linhas do eléctrico. O lugar vem de uma planta da cidade e de um postal.',
      ru: 'В 1956 году старый крест сменила каменная копия. Она стояла на маленьком газоне между двумя трамвайными путями. Место взято с плана города и открытки.',
    },
    today: {
      en: 'The square was rebuilt later and the cross now stands a few metres away. We do not know the year of the move.',
      pt: 'O largo foi depois remodelado e a cruz está hoje a poucos metros dali. Não se sabe o ano da mudança.',
      ru: 'Позже площадь перестроили, и теперь крест стоит в нескольких метрах отсюда. Год переноса неизвестен.',
    },
  },
  'cruz-de-celas': {
    name: { en: 'Cross of Celas', pt: 'Cruz de Celas', ru: 'Крест Селаша' },
    about: {
      en: 'Two dates tell the story of this cross. The base repeats the year of the original, 1623. An inscription on the step below records the making of the copy in 1956.',
      pt: 'Duas datas contam a história da cruz. A base repete o ano da original, 1623. No degrau abaixo lê-se que a cópia foi feita em 1956.',
      ru: 'На основании выбит год создания старого креста, 1623. На ступени под ним высечена вторая дата. В 1956 году для площади сделали копию.',
    },
    today: {
      en: 'The stone cross with trefoil ends stands on four steps in Largo da Cruz de Celas. Its proportions are estimated from photographs.',
      pt: 'A cruz de pedra com pontas trevadas assenta em quatro degraus no Largo da Cruz de Celas. As proporções foram estimadas a partir de fotografias.',
      ru: 'Каменный крест с концами в форме трилистников стоит на четырёх ступенях посреди площади. Пропорции оценены по фотографиям.',
    },
  },
  'fonte-de-celas': {
    name: { en: 'Fountain of Celas', pt: 'Fonte de Celas', ru: 'Фонтан Селаш' },
    about: {
      en: 'The King’s Fountain stood at the entrance to the village of Celas. The date 1761 and the name of King Joseph are cut under his arms: he is compared to a pelican that feeds its young with its own blood. Water ran from two stone masks. What was left over went to the nuns of Celas.',
      pt: 'A Fonte d’El-Rei ficava à entrada do lugar de Celas. Sob as armas de D. José estão gravados o seu nome e a data de 1761: o rei é comparado a um pelicano que alimenta os filhos com o próprio sangue. A água corria de duas carrancas de pedra. As sobras iam para as freiras de Celas.',
      ru: 'Королевский фонтан стоял у въезда в селение Селаш. Под гербом высечены имя короля Жозе и дата 1761: его сравнивают с пеликаном, который кормит птенцов своей кровью. Вода бежала из двух каменных масок. Излишек уходил монахиням Селаша.',
    },
    today: {
      en: 'The wall stands in Rua Bernardo de Albuquerque, dry. It once lay below the road, down two flights of 18 steps; we do not show them. Drawn after a photograph of the 1960s; the height is by eye.',
      pt: 'A parede está na Rua Bernardo de Albuquerque, seca. Ficava abaixo da estrada, ao fundo de duas escadas de 18 degraus, que não mostramos. Desenhada por uma fotografia dos anos 1960; a altura é a olho.',
      ru: 'Стена стоит на улице Бернарду де Албукерке, воды нет. Раньше фонтан лежал ниже дороги, к нему вели две лестницы по 18 ступеней; мы их не показываем. Нарисован по фотографии 1960-х годов, высота на глаз.',
    },
  },
  'fonte-da-cheira': {
    name: { en: 'Fountain of Cheira', pt: 'Fonte da Cheira', ru: 'Фонтан Шейра' },
    about: {
      en: 'A doorway that had three lives. It was made for a chapel in the cloister of Santa Cruz. When the chapel was pulled down, it became the door of the mail coach station. In 1860 it was carried out here to the road and turned into a fountain, with one spout and a wide tank.',
      pt: 'Um portal com três vidas. Foi feito para uma capela no claustro de Santa Cruz. Demolida a capela, passou a porta da estação da mala-posta. Em 1860 trouxeram-no para aqui, à beira da estrada, e fizeram dele uma fonte, com uma só bica e um tanque largo.',
      ru: 'Портал, проживший три жизни. Его сделали для часовни в клуатре Санта-Круш. Часовню снесли, и он стал дверью почтовой станции. В 1860 году его перевезли сюда, к дороге, и превратили в фонтан с одной трубой и широкой чашей.',
    },
    today: {
      en: 'It is in Rua do Brasil, opposite Rua da Fonte da Cheira. We found a description, but no picture: the arch, the piers and the curved gable are as told, their exact look is ours. The place is right to about four metres.',
      pt: 'Fica na Rua do Brasil, em frente à Rua da Fonte da Cheira. Encontrámos uma descrição, mas nenhuma imagem: o arco, as pilastras e o frontão curvo são os descritos, o seu aspeto exato é nosso. O lugar está certo a uns quatro metros.',
      ru: 'Он на улице Бразил, напротив улицы Фонте-да-Шейра. Мы нашли описание, но не снимок: арка, столбы и гнутый фронтон описаны, а точный их вид придуман нами. Место верно метра на четыре.',
    },
  },
  'capela-remedios-first': {
    name: { en: 'Wayside cross of Celas', pt: 'Cruzeiro de Celas', ru: 'Придорожный крест Селаша' },
    about: {
      en: 'Beside the road at Celas stood a stone cross under a small roof on pillars, so that one could stop and pray out of the rain. The signs of Christ’s Passion were carved on the stone. It was set up in the 16th century, near the house of the nuns.',
      pt: 'À beira do caminho, em Celas, havia um cruzeiro de pedra sob um pequeno telhado assente em pilares, para se poder parar e rezar ao abrigo da chuva. Na pedra estavam gravados os símbolos da Paixão de Cristo. Foi erguido no século XVI, junto à casa das freiras.',
      ru: 'У дороги в Селаше стоял каменный крест под маленькой крышей на столбах: можно было остановиться и помолиться, укрывшись от дождя. На камне были вырезаны знаки Страстей Христовых. Поставили его в XVI веке, рядом с обителью монахинь.',
    },
    today: {
      en: 'Later the shelter was closed in with walls and became the chapel of Senhor dos Remédios, which keeps the pillars inside. That there was a cross with a roof is written; how it looked is our guess.',
      pt: 'Mais tarde o alpendre foi fechado com paredes e passou a capela do Senhor dos Remédios, que guarda os pilares lá dentro. Está escrito que havia um cruzeiro coberto; o seu aspeto é suposição nossa.',
      ru: 'Позже навес закрыли стенами, и он стал часовней Сеньор-душ-Ремедиуш, где столбы стоят до сих пор. О кресте под крышей написано, а каким он был на вид, мы предположили.',
    },
  },
  'capela-do-senhor-dos-remedios': {
    name: { en: 'Chapel of Remédios, Celas', pt: 'Capela do Senhor dos Remédios', ru: 'Часовня Ремедиуш в Селаше' },
    about: {
      en: 'A chapel hardly bigger than a room. Two hundred years earlier there was only a stone cross here under a little roof. In the later 18th century the shelter got walls, a red door and a front with stone curls, and its old carved pillars were taken inside to frame the altar.',
      pt: 'Uma capela pouco maior do que um quarto. Duzentos anos antes havia aqui apenas um cruzeiro de pedra com um pequeno telhado. Na segunda metade do século XVIII o alpendre ganhou paredes, uma porta vermelha e uma fachada de volutas, e os velhos pilares lavrados foram para dentro, emoldurar o altar.',
      ru: 'Часовня чуть больше комнаты. За двести лет до неё здесь был только каменный крест под маленькой крышей. Во второй половине XVIII века навес обнесли стенами, сделали красную дверь и фасад с завитками, а старые резные столбы перенесли внутрь, к алтарю.',
    },
    today: {
      en: 'It stands above the bend of Rua Bernardo de Albuquerque, white again in 2025, on its own terrace with an iron rail. We draw it from photographs of 2024 and 2025. The year 1770 for the rebuilding is approximate.',
      pt: 'Está sobre a curva da Rua Bernardo de Albuquerque, outra vez branca em 2025, no seu patamar com grade de ferro. Desenhámo-la por fotografias de 2024 e 2025. O ano de 1770 para a reforma é aproximado.',
      ru: 'Она стоит над поворотом улицы Бернарду де Албукерке, в 2025 году снова белая, на своей площадке с железной решёткой. Мы рисовали её по фотографиям 2024 и 2025 годов. 1770 год перестройки приблизителен.',
    },
  },
  'quinta-da-portela-first': {
    name: { en: 'Portela manor', pt: 'Quinta da Portela', ru: 'Усадьба Портела' },
    about: {
      en: 'A country house above the Mondego. In 1364 the cathedral chapter got vineyards, olive groves, a press and a house here. By 1617 Diogo Marmeleiro de Noronha was living in it and had bettered it much; that year he bought it. Later it went to the lords of Pomares, and a fire destroyed it wholly.',
      pt: 'Uma casa de campo sobre o Mondego. Em 1364 o cabido da Sé recebeu aqui vinhas, olivais, um lagar e um paço. Em 1617 já lá vivia Diogo Marmeleiro de Noronha, que muito a melhorara; nesse ano comprou-a. Passou depois aos morgados de Pomares, e um incêndio destruiu-a por completo.',
      ru: 'Загородный дом над Мондегу. В 1364 году соборный капитул получил здесь виноградники, оливы, давильню и дом. К 1617 году в нём уже жил Диогу Мармелейру де Норонья и много улучшил; тогда же он его купил. Потом усадьба перешла к владельцам Помареша, и пожар уничтожил дом целиком.',
    },
    today: {
      en: 'The palace of the marquises of Pomares was built in its place. Nobody has told us how the older house looked: its plain walls are our guess, on the outline of the palace.',
      pt: 'No seu lugar fez-se o palácio dos marqueses de Pomares. Ninguém nos disse como era a casa mais antiga: as suas paredes lisas são suposição nossa, sobre a planta do palácio.',
      ru: 'На его месте построили дворец маркизов Помареш. Каким был старый дом, никто не описал: простые стены придуманы нами по плану дворца.',
    },
  },
  'palacio-da-portela': {
    name: { en: 'Palace of Portela', pt: 'Palácio da Portela', ru: 'Дворец Портела' },
    about: {
      en: 'After a fire the lords of Pomares, later marquises, built their country house anew, about 1800. The front to the garden has seven tall windows above a floor almost without any, and a great doorway. It leads through a long passage to a small court, with a compass rose laid in pebbles and the door of the chapel.',
      pt: 'Depois de um incêndio, os senhores de Pomares, mais tarde marqueses, refizeram a sua casa de campo, por volta de 1800. A fachada para o jardim tem sete janelas altas sobre um piso quase cego e um grande portal. Por uma longa passagem chega-se a um pátio pequeno, com uma rosa-dos-ventos em seixos e a porta da capela.',
      ru: 'После пожара владельцы Помареша, позже маркизы, отстроили загородный дом заново, около 1800 года. На сад выходят семь высоких окон над почти глухим низом и большой портал. Длинный проход ведёт в маленький двор, где из гальки выложена роза ветров и видна дверь часовни.',
    },
    today: {
      en: 'It is still a private house of the family, listed in 2015 and not open. Its fields became a quarter of flats. The front follows photographs of about 2001, the outline an air photograph of 2025; the year 1800 is approximate.',
      pt: 'Continua a ser casa particular da família, classificada em 2015, e não se visita. Os seus campos passaram a bairro de prédios. A fachada segue fotografias de cerca de 2001, a planta uma fotografia aérea de 2025; o ano de 1800 é aproximado.',
      ru: 'Это по-прежнему частный дом семьи, с 2015 года под охраной, внутрь не пускают. На его полях вырос квартал многоэтажек. Фасад сделан по фотографиям около 2001 года, план по аэрофотоснимку 2025 года; 1800 год приблизителен.',
    },
  },
  'quinta-das-sete-fontes-first': {
    name: { en: 'House of the Seven Springs', pt: 'Quinta das Sete Fontes', ru: 'Усадьба Семи Источников' },
    about: {
      en: 'A country house on the slope north of Celas, on an estate named after its springs. The cathedral dean António Saraiva de Sampaio probably founded it before 1650, and his nephews, canons too, had it after him. College scholars sometimes feasted here.',
      pt: 'Uma casa de campo na encosta a norte de Celas, numa quinta com nome de nascentes. Fundou-a provavelmente, antes de 1650, o deão da Sé António Saraiva de Sampaio, e depois dele foi dos sobrinhos, também cónegos. Por vezes, os colegiais faziam aqui festas.',
      ru: 'Загородный дом на склоне к северу от Селаша, в усадьбе, названной по источникам. Основал её, вероятно, до 1650 года декан собора Антониу Сарайва де Сампайу, а после него она была у племянников, тоже каноников. Иногда здесь пировали студенты коллегий.',
    },
    today: {
      en: 'The house was made over about 1900. Only its plan is said to be of the 17th century. No picture of the earlier house was found: walls, windows and roof are our guess.',
      pt: 'A casa foi refeita por volta de 1900. Só a planta se diz do século XVII. Não encontrámos imagem da casa anterior: paredes, janelas e telhado são suposição nossa.',
      ru: 'Около 1900 года дом переделали. К XVII веку относят только его план. Изображений прежнего дома мы не нашли: стены, окна и крыша предположены нами.',
    },
  },
  'quinta-das-sete-fontes': {
    name: { en: 'House of the Seven Springs', pt: 'Quinta das Sete Fontes', ru: 'Усадьба Семи Источников' },
    about: {
      en: 'A country house north of Celas, on an estate of the 17th century. About 1900 it was bought by Aníbal de Lima, and in 1927 it came with his daughter to the count of Fijô. From those years are the horseshoe stair round a wall of blue tiles and the raised cornice with the arms.',
      pt: 'Uma casa de campo a norte de Celas, numa quinta do século XVII. Por volta de 1900 comprou-a Aníbal de Lima, e em 1927 passou com a filha dele para o conde de Fijô. São desses anos a escadaria em ferradura, com a parede de azulejos, e a cornija erguida com o brasão.',
      ru: 'Загородный дом к северу от Селаша, в усадьбе XVII века. Около 1900 года её купил Анибал де Лима, а в 1927 году она с его дочерью перешла к графу Фижо. К этим годам относятся лестница подковой вокруг стены с синими изразцами и приподнятый карниз с гербом.',
    },
    today: {
      en: 'A private house near the hospitals, listed in 2015 with its chapel, outbuildings and wood. The front follows photographs of 2013 and 2026; the side and back windows are partly our guess.',
      pt: 'Casa particular perto dos hospitais, classificada em 2015 com a capela, os anexos e a mata. A fachada segue fotografias de 2013 e 2026; as janelas dos lados e das traseiras são em parte suposição nossa.',
      ru: 'Частный дом рядом с больницами, с 2015 года под охраной вместе с часовней, службами и рощей. Фасад сделан по фотографиям 2013 и 2026 годов, окна по бокам и сзади отчасти предположены нами.',
    },
  },
  'liceu-infanta-dona-maria': {
    name: { en: 'Infanta Dona Maria school', pt: 'Liceu Infanta D. Maria', ru: 'Лицей Инфанты Марии' },
    about: {
      en: 'The girls’ grammar school of Coimbra opened in this house on 1 October 1948. A modern building for other ground had won a contest in 1931, but it was never begun. What was built here from 1945 is quieter: long wings under tiles and in the middle a stone gable, with two seated figures holding the arms.',
      pt: 'O liceu feminino de Coimbra abriu nesta casa a 1 de outubro de 1948. Um edifício moderno, para outro terreno, ganhara um concurso em 1931, mas nunca se começou. O que aqui se construiu desde 1945 é mais sossegado: alas compridas sob telha e, ao meio, um frontão de pedra com duas figuras sentadas a segurar as armas.',
      ru: 'Женский лицей Коимбры открылся в этом здании 1 октября 1948 года. В 1931 году конкурс выиграл современный проект для другого участка, но его так и не начали строить. Здесь с 1945 года строили спокойнее: длинные крылья под черепицей, а посередине каменный фронтон, где две сидящие фигуры держат герб.',
    },
    today: {
      en: 'Boys and girls study here now. The front follows photographs of 2025, plan and roofs the map and an air photograph. We did not find who designed the house that was built.',
      pt: 'Hoje estudam aqui rapazes e raparigas. A fachada segue fotografias de 2025, a planta e os telhados o mapa e uma fotografia aérea. Não encontrámos quem desenhou a casa construída.',
      ru: 'Сейчас здесь учатся и мальчики, и девочки. Фасад сделан по фотографиям 2025 года, план и крыши по карте и аэрофотоснимку. Кто автор построенного здания, мы не нашли.',
    },
  },
  'escola-avelar-brotero': {
    name: { en: 'Avelar Brotero school', pt: 'Escola Avelar Brotero', ru: 'Школа Авелар Бротеру' },
    about: {
      en: 'The trade school of Coimbra. It was founded in 1884 to teach drawing to craftsmen, and it got this house between 1955 and 1958: classrooms along the avenue, workshops behind. The two white boxes at the side, open like the lens of a camera, were added in 2010 by the architect Inês Lobo.',
      pt: 'A escola dos ofícios de Coimbra. Fundada em 1884 para ensinar desenho aos artífices, recebeu esta casa entre 1955 e 1958: salas ao longo da avenida, oficinas atrás. As duas caixas brancas ao lado, abertas como a objetiva de uma câmara, foram acrescentadas em 2010 pela arquiteta Inês Lobo.',
      ru: 'Ремесленная школа Коимбры. Её основали в 1884 году, чтобы учить мастеров рисунку, а это здание она получила между 1955 и 1958 годами: классы вдоль проспекта, мастерские позади. Две белые коробки сбоку, открытые, как объектив камеры, добавила в 2010 году архитектор Инеш Лобу.',
    },
    today: {
      en: 'It is a secondary school of today. Fronts follow photographs of 2025, plan and roofs the map and an air photograph; the windows to the yard are our guess. The architect of the 1950s was not found.',
      pt: 'É hoje uma escola secundária. As fachadas seguem fotografias de 2025, a planta e os telhados o mapa e uma fotografia aérea; as janelas para o pátio são suposição nossa. Não encontrámos o arquiteto dos anos 1950.',
      ru: 'Сегодня это обычная средняя школа. Фасады сделаны по фотографиям 2025 года, план и крыши по карте и аэрофотоснимку; окна во двор предположены нами. Архитектора 1950-х годов мы не нашли.',
    },
  },
  'magisterio-primario': {
    name: { en: 'Teachers’ college', pt: 'Magistério Primário', ru: 'Учительский институт' },
    about: {
      en: 'For decades the teachers of the villages round Coimbra were trained here. The school had lived in borrowed houses, lastly by the cross of Celas; the first lessons in this new building were given in October 1958, before it was quite ready. Today it is the College of Education.',
      pt: 'Durante décadas formaram-se aqui os professores das aldeias à volta de Coimbra. A escola vivera em casas emprestadas, por último junto à Cruz de Celas; as primeiras aulas neste edifício novo foram em outubro de 1958, ainda a título precário. Hoje é a Escola Superior de Educação.',
      ru: 'Десятилетиями здесь готовили учителей для деревень вокруг Коимбры. Прежде школа ютилась в чужих домах, последний раз у креста Селаш; первые уроки в новом здании прошли в октябре 1958 года, ещё до полной готовности. Сегодня это Высшая школа образования.',
    },
    today: {
      en: 'The tiled wings are the old school, the flat roofs came later; when, we did not find. Plan and roofs follow the map and an air photograph of 2025. Only one side is seen on a photograph, the other windows are our guess.',
      pt: 'As alas de telha são a escola antiga, as coberturas planas vieram depois; quando, não encontrámos. A planta e os telhados seguem o mapa e uma fotografia aérea de 2025. Só um lado se vê em fotografia, as outras janelas são suposição nossa.',
      ru: 'Крылья под черепицей это старая школа, плоские крыши появились позже, когда, мы не нашли. План и крыши взяты с карты и аэрофотоснимка 2025 года. На фотографии видна лишь одна сторона, остальные окна предположены нами.',
    },
  },
  'gasworks-trams': {
    name: { en: 'Tram sheds', pt: 'Telheiros dos elétricos', ru: 'Трамвайные навесы' },
    about: {
      en: 'The town kept its trams under two open timber sheds, three tracks in each. They opened on 28 June 1928 with room for 24 cars, on the side of the old gasworks, and closed in 1972.',
      pt: 'A cidade guardava os elétricos debaixo de dois telheiros abertos de madeira, com três linhas cada. Abriram a 28 de junho de 1928, com lugar para 24 carros, junto da antiga fábrica do gás, e fecharam em 1972.',
      ru: 'Город держал трамваи под двумя открытыми деревянными навесами, по три пути в каждом. Их открыли 28 июня 1928 года возле бывшего газового завода. Места хватало на 24 вагона. Закрыли в 1972 году.',
    },
    today: {
      en: 'The sheds follow a photograph of the thirties. Their exact place and depth are our guess.',
      pt: 'Os telheiros seguem uma fotografia dos anos trinta. O lugar exato e a profundidade são suposição nossa.',
      ru: 'Навесы сделаны по фотографии тридцатых годов. Точное место и глубина предположены нами.',
    },
  },
  'herois-do-ultramar': {
    name: { en: 'Monument to the Overseas Heroes', pt: 'Heróis do Ultramar', ru: 'Памятник героям Заморья' },
    about: {
      en: 'A soldier walks with a child on his shoulders and a rifle at his side. The sculptor Cabral Antunes made it in 1971, while Portugal was still at war in Angola, Guinea and Mozambique. The regime wanted a picture of kindness. Three years later the war and the regime were over; people argue about the statue to this day.',
      pt: 'Um soldado caminha com uma criança aos ombros e a espingarda ao lado. O escultor Cabral Antunes fê-lo em 1971, quando Portugal ainda estava em guerra em Angola, na Guiné e em Moçambique. O regime queria uma imagem de bondade. Três anos depois acabaram a guerra e o regime; a estátua discute-se até hoje.',
      ru: 'Солдат идёт с ребёнком на плечах, винтовка висит сбоку. Скульптор Кабрал Антунеш сделал памятник в 1971 году, когда Португалия ещё воевала в Анголе, Гвинее и Мозамбике. Власть хотела показать доброту. Через три года кончились и война, и режим, а о статуе спорят до сих пор.',
    },
    today: {
      en: 'It stands in the square before the sports halls. The figure follows a photograph of 2007 and is simplified. The height, the stone block and the way he walks are our guess.',
      pt: 'Está na praça diante dos pavilhões. A figura segue uma fotografia de 2007 e está simplificada. A altura, o bloco de pedra e a direção em que caminha são suposição nossa.',
      ru: 'Он стоит на площади перед спортзалами. Фигура сделана по фотографии 2007 года и упрощена. Высота, каменный блок и то, куда он идёт, предположены нами.',
    },
  },
  // ---- end of the named places of the east ----
  'igreja-de-lurdes': {
    name: { en: 'Church of Our Lady of Lourdes', pt: 'Igreja de Nossa Senhora de Lurdes', ru: 'Церковь Лурдской Богоматери' },
    about: {
      en: 'A priest ordered this church in 1992. It took nineteen years and four priests before the bishop could bless it in October 2011. Three wings of white walls and red brick stand round an open yard. Walk in under the classrooms. The dark stones in the paving draw eighteen crosses, and the big white tubs with olive trees are also seats. On the far side the yard is open, and you look across the valley to the university.',
      pt: 'Um padre encomendou esta igreja em 1992. Passaram dezanove anos e quatro párocos até ser sagrada, em outubro de 2011. Três alas de paredes brancas e tijolo vermelho rodeiam um adro aberto. Entre por baixo das salas de catequese. As pedras escuras do chão desenham dezoito cruzes, e os grandes vasos brancos com oliveiras são também assentos. Do outro lado o adro abre-se, e vê-se a Universidade para lá do vale.',
      ru: 'Эту церковь священник заказал в 1992 году. До освящения в октябре 2011 года прошло девятнадцать лет и сменилось четыре настоятеля. Три крыла из белых стен и красного кирпича стоят вокруг открытого двора. Войдите под классами. Тёмные камни мостовой складываются в восемнадцать крестов, а большие белые кадки с оливами служат и креслами. С дальней стороны двор открыт, и через долину виден университет.',
    },
    today: {
      en: 'It is the parish church of Montes Claros. The wall of glass under the yard is known only from the plan, and it is drawn here by guess.',
      pt: 'É a igreja paroquial de Montes Claros. A parede de vidro por baixo do adro só se conhece pela planta, e aqui é desenhada por suposição.',
      ru: 'Это приходская церковь Монтеш-Кларуша. Стеклянная стена под двором известна только по плану и нарисована здесь по догадке.',
    },
  },
  'ermida-de-santa-comba-first': {
    name: { en: 'Little chapel of Santa Comba', pt: 'Capelinha de Santa Comba', ru: 'Часовенка Святой Комбы' },
    about: {
      en: 'Legend says that a girl named Comba was killed here for her faith. About 1130 monks dug under a small chapel, found bones and took them for hers. A paper of 1458 names the chapel. How it looked is not known, and it is drawn by guess.',
      pt: 'Conta a lenda que uma jovem chamada Comba foi aqui morta pela sua fé. Por volta de 1130, uns monges escavaram debaixo de uma pequena capela, acharam ossos e tomaram-nos pelos dela. Um papel de 1458 fala da capela. Não se sabe como era, e está desenhada por suposição.',
      ru: 'По легенде, здесь убили за веру девушку по имени Комба. Около 1130 года монахи копали под маленькой часовней, нашли кости и приняли их за её мощи. Часовню называет бумага 1458 года. Как она выглядела, неизвестно, вид условный.',
    },
    today: {
      en: 'About 1612 a new chapel took its place, and that one is still there.',
      pt: 'Por volta de 1612 fez-se outra capela no seu lugar, e essa ainda existe.',
      ru: 'Около 1612 года на её месте построили новую, и та цела до сих пор.',
    },
  },
  'ermida-de-santa-comba-1612': SANTA_COMBA,
  'ermida-de-santa-comba': SANTA_COMBA,
  'ermida-de-santa-comba-now': SANTA_COMBA,
  'capela-de-sao-sebastiao-olivais-before': SAO_SEBASTIAO,
  'capela-de-sao-sebastiao-olivais': SAO_SEBASTIAO,
  'capela-de-sao-romao-house': SAO_ROMAO,
  'capela-de-sao-romao': SAO_ROMAO,
  'casas-dos-conegos': {
    name: { en: 'Houses of the Canons', pt: 'Casas dos Cónegos', ru: 'Дома соборных каноников' },
    about: {
      en: 'Houses of the cathedral right before its west door. King Afonso Henriques gave them to the church, or confirmed the gift, in 1172. The deed names the street between the houses and the church, the neighbours, and even the canons’ latrines.',
      pt: 'Casas da Sé, mesmo diante da porta ocidental. O rei D. Afonso Henriques doou-as à igreja, ou confirmou a doação, em 1172. O documento nomeia a rua entre as casas e a igreja, os vizinhos e até as latrinas dos cónegos.',
      ru: 'Дома собора прямо перед его западными дверями. Король Афонсу Энрикеш подарил их церкви или подтвердил дар в 1172 году. В грамоте названы улица между домами и храмом, соседи и даже отхожие места каноников.',
    },
    today: {
      en: 'Nothing is left. The place follows a plan by the historian Jorge de Alarcão. No picture is known: the number of houses and their look are our guess, and so is the year they went, 1498, when the terrace was made.',
      pt: 'Não resta nada. O lugar segue uma planta do historiador Jorge de Alarcão. Não se conhece imagem: o número de casas e o aspeto são suposição nossa, tal como o ano em que desapareceram, 1498, quando se fez o tabuleiro.',
      ru: 'Ничего не осталось. Место взято с плана историка Жорже де Аларкана. Изображений нет: число домов и их вид предположены нами, как и год сноса, 1498, когда делали площадку перед собором.',
    },
  },
  'casa-do-vodo': {
    name: { en: 'Council House', pt: 'Casa do Vodo', ru: 'Дом городского совета' },
    about: {
      en: 'Here the men of the town council met and judged, a few steps from the cathedral door. A note on a gift of 1187 calls the house newly built, and by 1248 it had been built again. In time the council also met in the tower of Almedina.',
      pt: 'Aqui se reunia e julgava o concelho da cidade, a poucos passos da porta da Sé. Uma nota sobre uma doação de 1187 diz que a casa era nova, e em 1248 já tinha sido feita outra vez. Com o tempo, o concelho passou a reunir-se também na torre de Almedina.',
      ru: 'Здесь, в нескольких шагах от дверей собора, заседал и судил городской совет. В записи о даре 1187 года дом назван новым, а к 1248 году его отстроили ещё раз. Со временем совет стал собираться и в башне Алмедины.',
    },
    today: {
      en: 'Nothing is left. In 1498 the bishop got the house from the town, to pull it down and make a terrace before the cathedral. Its place follows a plan by the historian Jorge de Alarcão. No picture is known, and its look is drawn by guess.',
      pt: 'Não resta nada. Em 1498, o bispo recebeu a casa da Câmara, para a derrubar e fazer um tabuleiro diante da Sé. O lugar segue uma planta do historiador Jorge de Alarcão. Não se conhece imagem, e o aspeto é desenhado por suposição.',
      ru: 'Ничего не осталось. В 1498 году епископ получил дом от города, чтобы снести его и устроить площадку перед собором. Место взято с плана историка Жорже де Аларкана. Изображений нет, вид дома нарисован по догадке.',
    },
  },
  'capela-da-esperanca-first': {
    name: { en: 'Hermitage of Our Lady of Hope', pt: 'Ermida da Senhora da Esperança', ru: 'Часовня Богоматери Надежды' },
    about: {
      en: 'The hill across the river was all scrub and rocks. People told that a man met a huge snake here, called on Our Lady of Hope and killed it. He came home from India with some money and built this small hermitage. A stone figure of the Virgin stood inside.',
      pt: 'O monte do outro lado do rio era só mato e rochedos. Contava-se que um homem deu aqui com uma cobra enorme, chamou pela Senhora da Esperança e matou-a. Voltou da Índia com algum dinheiro e fez esta pequena ermida. Lá dentro estava uma Virgem de pedra.',
      ru: 'Холм за рекой был весь в зарослях и камнях. Рассказывали, что человек встретил здесь огромную змею, воззвал к Богоматери Надежды и убил её. Он вернулся из Индии с деньгами и построил эту маленькую часовню. Внутри стояла каменная Богоматерь.',
    },
    today: {
      en: 'Nothing is left. It stood in the way of the new convent of Santa Clara and was pulled down about 1695. A new chapel, finished in 1702, stands higher up. No picture of the old one is known: its look, its size and its exact spot are drawn by guess.',
      pt: 'Não resta nada. Estorvava as obras do convento novo de Santa Clara e foi demolida por volta de 1695. A capela nova, acabada em 1702, fica mais acima. Não se conhece imagem da antiga: o aspeto, o tamanho e o lugar exato são desenhados por suposição.',
      ru: 'Ничего не осталось. Она мешала стройке нового монастыря Санта-Клара, и около 1695 года её снесли. Новая часовня, законченная в 1702 году, стоит выше. Изображений старой нет: вид, размер и точное место нарисованы по догадке.',
    },
  },
  'capela-da-esperanca': {
    name: { en: 'Chapel of Our Lady of Hope', pt: 'Capela da Senhora da Esperança', ru: 'Часовня Богоматери Надежды' },
    about: {
      en: 'People told that a man killed a huge snake on this hill and built a small chapel in thanks to Our Lady of Hope. A new convent took its ground, so King Pedro II paid for this finer one higher up. In 1702 the old stone Virgin was carried in. Two hundred students kept her feast, and Jesuits leaving for the missions said goodbye to their friends at this door. Look for the stone pinnacles on every corner.',
      pt: 'Contava-se que um homem matou neste monte uma cobra enorme e ergueu uma capelinha em ação de graças à Senhora da Esperança. Um convento novo precisou do terreno, e o rei D. Pedro II pagou esta, mais bonita e mais acima. Em 1702 trouxeram para cá a antiga Virgem de pedra. Duzentos estudantes faziam a festa, e os jesuítas que partiam em missão despediam-se dos amigos a esta porta. Repare nos pináculos de pedra em cada canto.',
      ru: 'Рассказывали, что на этом холме человек убил огромную змею и в благодарность Богоматери Надежды построил маленькую часовню. Её землю занял новый монастырь, и король Педру Второй оплатил эту, красивее и выше по склону. В 1702 году сюда внесли старую каменную Богоматерь. Её праздник устраивали двести студентов, а иезуиты, уезжая в миссии, прощались у этой двери с друзьями. Найдите каменные шпили на каждом углу.',
    },
    today: {
      en: 'It stands white and whole and serves the parish. After new roofing and repairs it opened again in February 2025. The wall towards the hill is drawn here by guess.',
      pt: 'Está de pé, branca e inteira, e serve a paróquia. Depois de um telhado novo e de obras, reabriu em fevereiro de 2025. A parede do lado do monte é aqui desenhada por suposição.',
      ru: 'Она стоит, белая и целая, и служит приходу. После новой крыши и ремонта её снова открыли в феврале 2025 года. Стена со стороны холма нарисована здесь по догадке.',
    },
  },
  'quinta-das-lagrimas-farm': {
    name: { en: 'Dovecote Farm', pt: 'Quinta do Pombal', ru: 'Кинта-ду-Помбал' },
    about: {
      en: 'Nobody speaks of tears here yet: this is the farm with the dovecote. In 1372 the canons of Santa Cruz let it to a gardener, Estêvão Brás. He got a tower, a mill, an oil press and olive trees, and had two years to build a new room against the tower, of stone and lime. By 1633 the house has an upper floor and the farm has walls. Look for the round dovecote behind the house.',
      pt: 'Aqui ainda ninguém fala de lágrimas: é a quinta do pombal. Em 1372, os cónegos de Santa Cruz arrendaram-na a um hortelão, Estêvão Brás. Teve uma torre, uma azenha, um lagar e oliveiras, e dois anos para fazer uma casa nova encostada à torre, de pedra e cal. Em 1633, a casa já tem sobrado e a quinta tem muros. Procure o pombal redondo atrás da casa.',
      ru: 'О слезах тут ещё никто не говорит: это хозяйство с голубятней. В 1372 году каноники Санта-Круш сдали его огороднику Эштевану Брашу. Ему достались башня, мельница, маслобойня и оливы, и за два года он должен был пристроить к башне новую комнату из камня на извести. К 1633 году у дома есть второй этаж, а у хозяйства стены. Найдите круглую голубятню за домом.',
    },
    today: {
      en: 'Nothing of the tower is known to be left. No picture, measure or exact place has come down to us, so the house here is a guess after two old leases. The mill and the oil press are not drawn.',
      pt: 'Não se sabe de nada que reste da torre. Não chegou até nós imagem, medida nem sítio certo, por isso a casa é aqui uma suposição, a partir de dois contratos antigos. A azenha e o lagar não estão desenhados.',
      ru: 'От башни, насколько известно, ничего не осталось. Ни рисунка, ни размеров, ни точного места до нас не дошло, поэтому дом здесь предположен по двум старым договорам. Мельница и маслобойня не нарисованы.',
    },
  },
  'quinta-das-lagrimas-old': {
    name: { en: 'Estate of Tears, the old house', pt: 'Quinta das Lágrimas, casa antiga', ru: 'Имение слёз, старый дом' },
    about: {
      en: 'Manuel Homem Freire bought the farm in 1730. By then its spring had made it the Estate of Tears. The house filled up with books, old pictures and tapestries, and black and white swans swam outside. In 1872 the Emperor of Brazil came to see it. On a December night in 1879 half the house burnt. Look for the wide low arch in the roof at the back, with small windows under it.',
      pt: 'Manuel Homem Freire comprou a quinta em 1730. A fonte já tinha feito dela a Quinta das Lágrimas. A casa encheu-se de livros, quadros antigos e tapeçarias, e lá fora nadavam cisnes brancos e pretos. Em 1872 veio vê-la o imperador do Brasil. Numa noite de dezembro de 1879 ardeu meia casa. Procure nas traseiras o arco largo e baixo do telhado, com janelinhas por baixo.',
      ru: 'Мануэл Омен Фрейре купил хозяйство в 1730 году. Из-за родника оно уже звалось Имением слёз. Дом наполнился книгами, старыми картинами и гобеленами, а снаружи плавали белые и чёрные лебеди. В 1872 году его приехал посмотреть император Бразилии. Декабрьской ночью 1879 года сгорело полдома. Найдите сзади широкую низкую арку в крыше, под ней маленькие окна.',
    },
    today: {
      en: 'The present palace was built round what the fire had left at the back. The back and the roofs are drawn from one photograph of the 1860s, taken from the hill. No picture shows the front: it is our guess, and so is the yellow of the walls.',
      pt: 'O palácio atual fez-se à volta do que o fogo deixou nas traseiras. As traseiras e os telhados estão desenhados por uma fotografia da década de 1860, tirada da encosta. Nenhuma imagem mostra a frente: é suposição nossa, tal como o amarelo das paredes.',
      ru: 'Нынешний дворец построили вокруг того, что огонь пощадил сзади. Задняя сторона и крыши нарисованы по одной фотографии 1860-х годов, снятой с холма. Фасада нет ни на одной картинке: он предположен, как и жёлтый цвет стен.',
    },
  },
  'quinta-das-lagrimas': {
    name: { en: 'Quinta das Lágrimas, the palace', pt: 'Palácio da Quinta das Lágrimas', ru: 'Дворец Кинта-даш-Лагримаш' },
    about: {
      en: 'The old house burnt in December 1879, and Miguel Osório Cabral built this one in its place. A double stair climbs to three doors, with a small fountain between its arms. High over the middle door are the family arms. Two long galleries reach out to the sides, and the right one ends in a chapel. Go round the back: the round tower with battlements is the old dovecote.',
      pt: 'A casa antiga ardeu em dezembro de 1879, e Miguel Osório Cabral fez esta no mesmo lugar. Uma escadaria dupla sobe até três portas, com uma pequena fonte entre os braços. No alto, sobre a porta do meio, estão as armas da família. Duas longas galerias abrem-se para os lados, e a da direita acaba numa capela. Dê a volta: a torre redonda com ameias é o velho pombal.',
      ru: 'Старый дом сгорел в декабре 1879 года, и Мигел Озориу Кабрал построил на его месте этот. Двойная лестница ведёт к трём дверям, между её крыльями маленький фонтан. Высоко над средней дверью герб семьи. В стороны уходят две длинные галереи, правая кончается часовней. Обойдите дом: круглая башня с зубцами и есть старая голубятня.',
    },
    today: {
      en: 'It has been a hotel since 1995, and the gardens open with a ticket. The front, roofs and wings follow photographs and a laser survey. The iron gate on the road bears its year, 1886. The backs of the wings are partly guessed. The hotel wing of 2004 is not drawn.',
      pt: 'É hotel desde 1995, e os jardins visitam-se com bilhete. A frente, os telhados e as alas seguem fotografias e um levantamento a laser. O portão de ferro da estrada traz o seu ano, 1886. As traseiras das alas são em parte suposição. A ala do hotel de 2004 não está desenhada.',
      ru: 'С 1995 года здесь гостиница, а в сады пускают по билету. Фасад, крыши и крылья сделаны по фотографиям и лазерной съёмке. На железных воротах у дороги стоит их год, 1886. Задние стороны крыльев отчасти предположены. Гостиничное крыло 2004 года не нарисовано.',
    },
  },
  'fonte-das-lagrimas': {
    name: { en: 'Fonte das Lágrimas, Tears Spring', pt: 'Fonte das Lágrimas', ru: 'Фонте-даш-Лагримаш, Родник слёз' },
    about: {
      en: 'Water comes out of a low dark hollow under the rock and runs down a stone channel into a big square tank. Camões wrote that the tears shed for Inês de Castro turned into this spring. Look at the red stones in the channel. The legend says it is her blood. It is a small red water weed.',
      pt: 'A água sai de uma cova baixa e escura debaixo da rocha e corre por um canal de pedra até um grande tanque quadrado. Camões escreveu que as lágrimas choradas por Inês de Castro se fizeram nesta fonte. Repare nas pedras vermelhas do canal. A lenda diz que é o sangue dela. É uma pequena alga vermelha.',
      ru: 'Вода выходит из низкой тёмной впадины под скалой и бежит по каменному жёлобу в большой квадратный пруд. Камоэнс написал, что слёзы по Инес де Каштру стали этим родником. Посмотрите на красные камни в жёлобе. Легенда говорит, что это её кровь. На самом деле это мелкая красная водоросль.',
    },
    today: {
      en: 'The spring still runs, in the garden behind the hotel. Its rock and slabs are drawn from old and new photographs. Nobody knows when the tank was made: here it appears about 1650, by guess.',
      pt: 'A nascente ainda corre, no jardim atrás do hotel. A rocha e as lajes estão desenhadas por fotografias antigas e recentes. Ninguém sabe quando se fez o tanque: aqui aparece por volta de 1650, por suposição.',
      ru: 'Родник течёт до сих пор, в саду за гостиницей. Скала и плиты нарисованы по старым и новым фотографиям. Когда сделали пруд, никто не знает: здесь он появляется около 1650 года, это догадка.',
    },
  },
  'fonte-dos-amores': {
    name: { en: 'Fonte dos Amores, Spring of Loves', pt: 'Fonte dos Amores', ru: 'Фонте-душ-Аморыш, Родник любви' },
    about: {
      en: 'In June 1326 the canons of Santa Cruz gave Queen Isabel two springs, and a stone channel took their water to the nuns of Santa Clara. Inês de Castro was killed in the palace beside that convent in 1355. Five years later this was already the Fonte dos Amores, and breaking the channel meant gaol. Find the small mouth of the mine in the rock, and follow the water.',
      pt: 'Em junho de 1326, os cónegos de Santa Cruz deram duas nascentes à rainha Isabel, e um cano de pedra levou a água às freiras de Santa Clara. Inês de Castro foi morta no paço junto a esse convento em 1355. Cinco anos depois, isto já era a Fonte dos Amores, e quem quebrasse o cano ia para a cadeia. Procure a pequena boca da mina na rocha e siga a água.',
      ru: 'В июне 1326 года каноники Санта-Круш отдали королеве Изабел два родника, и каменный жёлоб понёс воду монахиням Санта-Клары. Инес де Каштру убили во дворце рядом с этим монастырём в 1355 году. Через пять лет место уже звали Родником любви, а за сломанный жёлоб грозила тюрьма. Найдите в скале маленькое устье штольни и идите за водой.',
    },
    today: {
      en: 'The water still runs. The pointed door and window beside it look medieval, but they are a garden ruin of about 1890. The last 400 metres of the channel, down to the convent, are not drawn: we do not know their exact way.',
      pt: 'A água ainda corre. A porta e a janela em ogiva ao lado parecem medievais, mas são uma ruína de jardim de cerca de 1890. Os últimos 400 metros do cano, até ao convento, não estão desenhados: não sabemos ao certo por onde iam.',
      ru: 'Вода течёт до сих пор. Стрельчатые дверь и окно рядом похожи на средневековые, но это садовая руина примерно 1890 года. Последние 400 метров жёлоба, до монастыря, не нарисованы: точный путь мы не знаем.',
    },
  },
  'fonte-dos-judeus': {
    name: { en: 'Fountain of the Jews', pt: 'Fonte dos Judeus', ru: 'Фонте-душ-Жудеуш' },
    about: {
      en: 'A spring marked a parish boundary in the Ribela valley by 1139. One reading places it here by the road above the garden of Santa Cruz. Another puts it farther upstream.',
      pt: 'Em 1139 uma fonte marcava um limite paroquial no vale da Ribela. Uma leitura situa-a aqui junto ao caminho acima da horta de Santa Cruz. Outra coloca-a mais a montante.',
      ru: 'В 1139 году по источнику в долине Рибелы определяли границу прихода. По одной версии, он был здесь, у верхней дороги над садом Санта-Круш. По другой, выше по течению.',
    },
    today: {
      en: 'The low stone trough is conjectural. The carved front of Fonte Nova dates from 1725 and has moved several times.',
      pt: 'O tanque baixo de pedra é hipotético. A frente lavrada da Fonte Nova data de 1725 e mudou várias vezes de lugar.',
      ru: 'Низкий каменный водоём показан условно. Резной фасад Фонте-Нова появился в 1725 году, его несколько раз переносили.',
    },
  },
  'fonte-nova': {
    name: { en: 'Fonte Nova, the New Fountain', pt: 'Fonte Nova', ru: 'Фонте-Нова' },
    about: {
      en: 'Two stone masks pour water into a trough as wide as the whole front. Above them are a long inscription, the arms of the town and the arms of the king under a crown. The front dates from 1725. The precise site of the medieval Fountain of the Jews is disputed. The low building behind keeps the water.',
      pt: 'Duas carrancas de pedra deitam água num tanque da largura de toda a frente. Por cima há uma longa inscrição, as armas da cidade e as do rei, com coroa. A frente data de 1725. Discute-se o local exato da fonte medieval dos Judeus. A casinha baixa atrás guarda a água.',
      ru: 'Две каменные маски льют воду в жёлоб во всю ширину стенки. Над ними длинная надпись, герб города и герб короля под короной. Фасад датирован 1725 годом. О месте средневекового Фонте-душ-Жудеуш идут споры. Низкая постройка сзади хранит воду.',
    },
    today: {
      en: 'The front has been moved and is now on the Montarroio steps, facing the Manga garden. The site of the 1725 front is estimated to within 5 metres, from a survey of 1873 and another old plan. How the building behind looked is our guess.',
      pt: 'A frente mudou de sítio e está agora nas escadas de Montarroio, virada para o Jardim da Manga. O local da frente de 1725 estima-se com erro até 5 metros, por um levantamento de 1873 e outra planta antiga. O aspeto da casinha atrás é suposição nossa.',
      ru: 'Стенку перенесли, теперь она на лестнице Монтаррою, лицом к саду Манга. Место фасада 1725 года определено с точностью около 5 метров, по съёмке 1873 года и ещё одному старому плану. Как выглядела постройка сзади, это наша догадка.',
    },
  },
  'fonte-nova-avenue': {
    name: { en: 'Fonte Nova, the New Fountain', pt: 'Fonte Nova', ru: 'Фонте-Нова' },
    about: {
      en: 'Trams climb the avenue, and the old fountain is in the way. In 1901 the town was already asked to move it closer to the market. It still pours from two stone masks, under the arms of the town and of the king, as it has since 1725.',
      pt: 'Os elétricos sobem a avenida, e a velha fonte está a mais. Já em 1901 se pediu à Câmara que a mudasse para mais perto do mercado. Continua a correr por duas carrancas, sob as armas da cidade e do rei, como desde 1725.',
      ru: 'По проспекту поднимаются трамваи, и старый источник мешает. Ещё в 1901 году город просили передвинуть его ближе к рынку. Вода по-прежнему льётся из двух каменных масок под гербами города и короля, как и с 1725 года.',
    },
    today: {
      en: 'The fountain left the avenue in 1945 and is now on the Montarroio steps. Two books put it at the start of the avenue, on this side. The exact spot is our guess.',
      pt: 'A fonte saiu da avenida em 1945 e está agora nas escadas de Montarroio. Dois livros põem-na no começo da avenida, deste lado. O sítio exato é suposição nossa.',
      ru: 'В 1945 году источник убрали с проспекта, теперь он на лестнице Монтаррою. По двум книгам он стоял в начале проспекта, на этой стороне. Точное место предположительное.',
    },
  },
  'fonte-nova-steps': {
    name: { en: 'Fonte Nova, the New Fountain', pt: 'Fonte Nova', ru: 'Фонте-Нова' },
    about: {
      en: 'This stone front is of 1725, and it has moved to make way for streets. Look for two masks pouring water from their open mouths, the crowned lady of the arms of Coimbra and the arms of the king. The inscription was too long for its stone, so the letters grow tighter and tighter. In 1137 this was the fountain of the Jews.',
      pt: 'Esta frente de pedra é de 1725 e mudou de sítio para dar lugar às ruas. Procure as duas carrancas a deitar água pela boca, a dama coroada das armas de Coimbra e as armas do rei. A inscrição era longa demais para a pedra, por isso as letras vão apertando. Em 1137 era a fonte dos Judeus.',
      ru: 'Эта каменная стенка сделана в 1725 году, и её переносили, уступая место улицам. Найдите две маски, у которых вода льётся изо рта, даму в короне с герба Коимбры и герб короля. Надпись была слишком длинной для камня, и буквы становятся всё теснее. В 1137 году это был источник евреев.',
    },
    today: {
      en: 'It came to these steps in 1986, before a wall of blue and white tiles between two stairs. Climb either one: they meet again on a terrace behind the fountain.',
      pt: 'Veio para estas escadas em 1986, diante de uma parede de azulejos azuis e brancos, entre duas escadas. Suba por qualquer delas: voltam a encontrar-se num terraço por trás da fonte.',
      ru: 'На эту лестницу его поставили в 1986 году, у стены из синих и белых изразцов между двумя маршами. Поднимайтесь по любому: наверху, за источником, они снова сходятся на площадке.',
    },
  },
  camoes: {
    name: { en: 'Camões Monument', pt: 'Monumento a Camões', ru: 'Памятник Камоэнсу' },
    about: {
      en: 'To the right of the Iron Gate, a bronze lion guards a marble column crowned with laurel. Students unveiled this tribute to Luís de Camões on 8 May 1881. Their dedication is above the lion and lines by the poet are cut into the sides.',
      pt: 'À direita da Porta Férrea, um leão de bronze guarda uma coluna de mármore coroada de louros. Os estudantes inauguraram esta homenagem a Luís de Camões a 8 de maio de 1881. Sobre o leão lê-se a dedicatória e nos lados há versos do poeta.',
      ru: 'Справа от Железных ворот бронзовый лев сторожит мраморную колонну с лавровым венком. Студенты открыли памятник Луишу де Камоэнсу 8 мая 1881 года. Над львом читается посвящение, по бокам высечены стихи поэта.',
    },
    today: {
      en: 'A falling crane arm broke the column in 1948. The approach to the Faculty of Letters now crosses the former garden. The lion is on Avenida Sá da Bandeira.',
      pt: 'Em 1948 a queda do braço de uma grua partiu a coluna. O acesso à Faculdade de Letras ocupa hoje o antigo jardim. O leão está na Avenida Sá da Bandeira.',
      ru: 'В 1948 году на колонну упала стрела крана и разбила её. Через бывший сад теперь идут к филологическому факультету. Лев стоит на проспекте Са-да-Бандейра.',
    },
  },
  'camoes-avenue': {
    name: { en: 'Camões Monument', pt: 'Monumento a Camões', ru: 'Памятник Камоэнсу' },
    about: {
      en: 'The bronze lion once stood near the Iron Gate in the upper town. When the monument was rebuilt in 1983, the lion returned to the foot of a new stone column. A laurel wreath crowns the column.',
      pt: 'O leão de bronze esteve junto da Porta Férrea, na Alta. Quando se reconstruiu o monumento em 1983, o leão voltou ao pé de uma nova coluna de pedra. Uma coroa de louros remata a coluna.',
      ru: 'Бронзовый лев когда-то стоял у Железных ворот в Верхнем городе. При восстановлении памятника в 1983 году льва вернули к подножию новой каменной колонны. Её венчает лавровый венок.',
    },
    today: {
      en: 'The monument was unveiled here on 14 September 2005, at the lower end of the garden on Avenida Sá da Bandeira.',
      pt: 'A 14 de setembro de 2005 o monumento foi reinaugurado aqui, no fundo do jardim da Avenida Sá da Bandeira.',
      ru: 'На новом месте, в нижнем конце сада на проспекте Са-да-Бандейра, памятник открыли 14 сентября 2005 года.',
    },
  },
  'grande-guerra': {
    name: { en: 'Great War Memorial', pt: 'Memorial da Grande Guerra', ru: 'Павшим в Первой мировой войне' },
    about: {
      en: 'Four limestone sentries look out in four directions. Above their helmets rises a shell, point upwards. Coimbra and its veterans unveiled the memorial in the garden of Avenida Sá da Bandeira on 10 July 1932.',
      pt: 'Quatro sentinelas de calcário olham em quatro direções. Acima dos capacetes ergue-se uma granada com a ponta para o céu. A cidade e os antigos combatentes inauguraram o monumento no jardim da Avenida Sá da Bandeira a 10 de julho de 1932.',
      ru: 'Четыре часовых из известняка смотрят на четыре стороны. Над касками поднимается снаряд остриём вверх. Город и ветераны открыли памятник в саду на проспекте Са-да-Бандейра 10 июля 1932 года.',
    },
    today: {
      en: 'The monument still stands between the two rows of plane trees. On 11 November an honour guard assembles here and flowers are laid at the foot of the soldiers.',
      pt: 'O monumento continua entre as duas filas de plátanos. A 11 de novembro forma-se aqui uma guarda de honra e depositam-se flores aos pés dos soldados.',
      ru: 'Памятник по-прежнему стоит между двумя рядами платанов. Каждый год 11 ноября здесь выстраивается почётный караул, к подножию памятника возлагают цветы.',
    },
  },
  'teatro-avenida': {
    name: { en: 'Avenida Theatre', pt: 'Teatro Avenida', ru: 'Театр «Авенида»' },
    about: {
      en: 'A round hall under a glass lantern, built in 1892 for horses and acrobats and used for plays and concerts too. On the avenue it shows a calm front with a balcony, and terraces over its two low wings. Behind, the stage is cut into the hill. Students come here for the shows and for the films.',
      pt: 'Uma sala redonda sob uma lanterna de vidro, feita em 1892 para cavalos e acrobatas e usada também para peças e concertos. Para a avenida mostra uma frente calma com varanda, e terraços sobre as duas alas baixas. Atrás, o palco entra pela encosta. Os estudantes vêm cá aos espetáculos e às fitas.',
      ru: 'Круглый зал под стеклянным фонарём. В 1892 году его построили для лошадей и акробатов, но здесь идут и пьесы, и концерты. На проспект смотрит спокойный фасад с балконом, а над двумя низкими крыльями устроены террасы. Сцена сзади врезана в склон. Студенты ходят сюда на спектакли и в кино.',
    },
    today: {
      en: 'The theatre was pulled down about 1990. The shopping centre Galerias Avenida stands on its plot and keeps its name.',
      pt: 'O teatro foi demolido por volta de 1990. No seu lote está o centro comercial Galerias Avenida, que lhe guarda o nome.',
      ru: 'Театр снесли около 1990 года. На его участке стоит торговый центр Galerias Avenida, который сохранил имя.',
    },
  },
  'fonte-de-santa-ana': {
    name: { en: 'Fountain of Santana', pt: 'Fonte de Santana', ru: 'Фонтан Сантана' },
    about: {
      en: 'Women fill clay jugs at two spouts, and the jugs stand along a stone tank. The big body behind has a small door to the water inside, a narrow neck and a stone cap with a pot of aloe on it. Seven stone stumps keep the carts away. The nuns of Santana live just behind.',
      pt: 'As mulheres enchem bilhas de barro em duas bicas e pousam-nas num tanque de pedra. O grande corpo atrás tem uma portinha para a água lá dentro, um pescoço estreito e uma tampa de pedra com um vaso de aloé. Sete marcos de pedra afastam os carros. As freiras de Santana vivem logo atrás.',
      ru: 'Женщины наполняют глиняные кувшины у двух струй и ставят их вдоль каменного корыта. У большого тела фонтана есть дверца к воде, узкая шея и каменная крышка с горшком алоэ. Семь каменных тумб не подпускают телеги. Сразу за фонтаном живут монахини Сантаны.',
    },
    today: {
      en: 'Nothing of it is left that we know of. We draw it from a print of 1839 and two plans; the sizes come from the people in the print. It was built in the Botanic Garden in 1790, moved here about 1810 and moved away again in 1926.',
      pt: 'Não conhecemos nada que reste dela. Desenhámo-la por uma gravura de 1839 e duas plantas; as medidas vêm das pessoas da gravura. Foi construída no Jardim Botânico em 1790, veio para aqui por volta de 1810 e voltou a mudar em 1926.',
      ru: 'Насколько мы знаем, от него ничего не осталось. Мы рисовали его по гравюре 1839 года и двум планам, размеры взяты по людям на гравюре. Его построили в Ботаническом саду в 1790 году, сюда перенесли около 1810 года, а в 1926 году снова передвинули.',
    },
  },
  'capela-de-santo-agostinho-cerca-first': {
    name: { en: 'Chapel of Santo Agostinho', pt: 'Capela de Santo Agostinho', ru: 'Часовня Святого Августина' },
    about: {
      en: 'The canons of the college next to it laid out this slope as a garden in terraces. In the 18th century they set a chapel at the end of a level walk, with stone columns along its outer edge. A stone Saint Augustine stood on the gable, and one window looks out over the valley.',
      pt: 'Os cónegos do colégio fizeram desta encosta uma cerca em socalcos. No século XVIII puseram uma capela no fim de um passeio plano, com colunas de pedra na borda de fora. No alto do frontão havia um Santo Agostinho de pedra, e uma janela olha para o vale.',
      ru: 'Каноники соседней коллегии разбили на этом склоне сад на террасах. В XVIII веке они поставили часовню в конце ровной дорожки, вдоль края которой шли каменные колонны. На фронтоне стоял каменный Святой Августин, а одно окно смотрит на долину.',
    },
    today: {
      en: 'The chapel is still there, but the saint is gone and the arch is closed. Its century is known, the year is not, so for 1777 it is only likely. How the saint stood is our guess.',
      pt: 'A capela ainda existe, mas o santo desapareceu e o arco está fechado. Sabe-se o século, não o ano, por isso em 1777 é apenas provável. A posição do santo é suposição nossa.',
      ru: 'Часовня сохранилась, но святого больше нет, а арка закрыта. Известен век, но не год, поэтому для 1777 года она лишь вероятна. Поза святого это наша догадка.',
    },
  },
  'capela-de-santo-agostinho-cerca': {
    name: { en: 'Chapel of Santo Agostinho', pt: 'Capela de Santo Agostinho', ru: 'Часовня Святого Августина' },
    about: {
      en: 'The canons of the college next to it laid out this slope as a garden in terraces. In the 18th century they set a chapel at the end of a level walk, with stone columns along its outer edge. A stone Saint Augustine stood on the gable, and one window looks out over the valley.',
      pt: 'Os cónegos do colégio fizeram desta encosta uma cerca em socalcos. No século XVIII puseram uma capela no fim de um passeio plano, com colunas de pedra na borda de fora. No alto do frontão havia um Santo Agostinho de pedra, e uma janela olha para o vale.',
      ru: 'Каноники соседней коллегии разбили на этом склоне сад на террасах. В XVIII веке они поставили часовню в конце ровной дорожки, вдоль края которой шли каменные колонны. На фронтоне стоял каменный Святой Августин, а одно окно смотрит на долину.',
    },
    today: {
      en: 'It stands above the market. The slope beside it slid down early in 2026, the chapel stayed. We draw it from photographs of that year; the heights are measured on them and may be off by 40 cm.',
      pt: 'Está sobre o mercado. A encosta ao lado deslizou no início de 2026, a capela ficou. Desenhámo-la por fotografias desse ano; as alturas foram medidas nelas e podem ter 40 cm de erro.',
      ru: 'Она стоит над рынком. В начале 2026 года склон рядом сполз, часовня устояла. Мы рисовали её по фотографиям того года; высоты измерены по ним и могут отличаться на 40 см.',
    },
  },

  // ---- what stood on a spot before or after the place its card tells of ----------------
  'aqueduct-old': {
    name: { en: 'Old aqueduct', pt: 'Aqueduto antigo', ru: 'Старый акведук' },
    about: {
      en: 'The Romans brought spring water along the ridge to the top of the hill. The aqueduct served for many centuries: water still came by it in 1528 and 1537. A view drawn in 1566 or 1567 shows its row of arches whole. That its piers stood just where the later ones stand is a guess.',
      pt: 'Os Romanos trouxeram água das nascentes pela cumeada até ao alto da colina. O aqueduto serviu muitos séculos: em 1528 e 1537 ainda trazia água. Uma vista desenhada em 1566 ou 1567 mostra a fila de arcos inteira. Que os pilares estivessem no lugar exato dos posteriores é uma suposição.',
      ru: 'Римляне провели родниковую воду по гребню на вершину холма. Акведук служил много веков: вода шла по нему ещё в 1528 и 1537 годах. На виде, нарисованном в 1566 или 1567 году, ряд арок цел. Что опоры стояли точно на месте нынешних, предположено.',
    },
    today: {
      en: 'King Sebastião had it renewed in 1568–70. The tablets speak of a new work on old traces; the historian Jorge de Alarcão thinks it was a repair. Those arches still stand by the Botanic Garden.',
      pt: 'D. Sebastião mandou renová-lo em 1568–70. As lápides falam de obra nova sobre vestígios antigos; o historiador Jorge de Alarcão pensa que foi uma reparação. Esses arcos ainda estão de pé junto ao Jardim Botânico.',
      ru: 'Король Себаштиан велел обновить его в 1568–70 годах. Плиты говорят о новой постройке на старых следах, а историк Жорже де Аларкан считает, что это был ремонт. Те арки и теперь стоят у Ботанического сада.',
    },
  },
  'castellum-aquae': {
    name: { en: 'Water house', pt: 'Casa da água', ru: 'Водораспределитель' },
    about: {
      en: 'Here the water of the aqueduct may have been shared out among the pipes of the town. The historian Jorge de Alarcão looks for such a house near this spot. Nothing of it was dug up: its place, size and look are a guess.',
      pt: 'Aqui a água do aqueduto talvez se repartisse pelos canos da cidade. O historiador Jorge de Alarcão procura uma casa destas perto deste sítio. Nada dela se escavou: o lugar, o tamanho e o aspeto são uma suposição.',
      ru: 'Здесь воду из акведука могли распределять по трубам города. Историк Жорже де Аларкан ищет такую постройку поблизости. Её не раскопали: место, размер и вид предположены.',
    },
    today: {
      en: 'Nothing of it is to be seen. The spot is by today’s Largo D. Dinis.',
      pt: 'Nada se vê dela. O sítio fica junto ao atual Largo D. Dinis.',
      ru: 'От неё ничего не видно. Это место у нынешней площади Ларгу-Дон-Диниш.',
    },
  },
  'water-late': {
    name: { en: 'Remains of the water house', pt: 'Restos da casa da água', ru: 'Остатки водораспределителя' },
    about: {
      en: 'If a Roman house for sharing out the water stood here, its low walls may have outlived it. Whether water still came in these years is not known. The place, the size and the state of the walls are a guess.',
      pt: 'Se aqui houve uma casa romana para repartir a água, os muros baixos podem ter-lhe sobrevivido. Não se sabe se nestes anos a água ainda chegava. O lugar, o tamanho e o estado dos muros são uma suposição.',
      ru: 'Если здесь стоял римский водораспределитель, от него могли остаться низкие стены. Шла ли в эти годы вода, неизвестно. Место, размер и состояние стен предположены.',
    },
    today: {
      en: 'Nothing of it was dug up. The spot is by today’s Largo D. Dinis.',
      pt: 'Nada dela se escavou. O sítio fica junto ao atual Largo D. Dinis.',
      ru: 'При раскопках её не нашли. Это место у нынешней площади Ларгу-Дон-Диниш.',
    },
  },
  'roadside-late': {
    name: { en: 'Old stones by the road', pt: 'Pedras antigas junto à estrada', ru: 'Старые камни у дороги' },
    about: {
      en: 'Roman gravestones were later built into walls near the castle, so some may still have stood by the road in these years. These few worn stones are a guess. No burial ground was dug up here.',
      pt: 'Lápides romanas foram mais tarde metidas em muros perto do castelo, por isso algumas podiam ainda estar junto à estrada nestes anos. Estas poucas pedras gastas são uma suposição. Não se escavou aqui nenhuma necrópole.',
      ru: 'Римские надгробия позже вложили в стены возле замка, так что в эти годы часть их могла ещё стоять у дороги. Эти несколько стёртых камней предположены. Кладбища здесь не раскопали.',
    },
    today: {
      en: 'Nothing of them is to be seen here.',
      pt: 'Aqui não se vê nada delas.',
      ru: 'Здесь от них ничего не видно.',
    },
  },
  'baths-late': {
    name: { en: 'Remains of the baths', pt: 'Restos das termas', ru: 'Остатки бань' },
    about: {
      en: 'Baths in this valley are on record in the 11th century. They may have been Roman ones, and then low walls and the brick posts of a heated floor could have been left here. Both their age and what was left of them are a guess.',
      pt: 'Há notícia de banhos neste vale no século XI. Podiam ser romanos, e então teriam ficado aqui muros baixos e os pilares de tijolo de um chão aquecido. Tanto a idade como o que restava são uma suposição.',
      ru: 'Бани в этой долине упоминаются в XI веке. Они могли быть римскими, и тогда здесь оставались бы низкие стены и кирпичные столбики тёплого пола. И возраст бань, и их сохранность предположены.',
    },
    today: {
      en: 'The monastery of Santa Cruz was founded here in the 12th century.',
      pt: 'O mosteiro de Santa Cruz foi fundado aqui no século XII.',
      ru: 'В XII веке здесь основали монастырь Санта-Круш.',
    },
  },
  'botanic-old-chapel': {
    name: { en: 'Old chapel of the monks', pt: 'Capela velha dos monges', ru: 'Старая часовня монахов' },
    about: {
      en: 'A small chapel in the shape of a cross, on the land of the Benedictine college. It is drawn on a map of 1772–73, when it already served as a hothouse. When it was built is not known: that it stood in 1660, its walls and its roof are a guess.',
      pt: 'Uma pequena capela em cruz, nas terras do colégio dos Beneditinos. Está desenhada numa planta de 1772–73, quando já servia de estufa. Não se sabe quando foi construída: que existisse em 1660, as paredes e o telhado são uma suposição.',
      ru: 'Маленькая часовня в форме креста на земле бенедиктинской коллегии. Она есть на плане 1772–73 годов, когда уже служила теплицей. Когда её построили, неизвестно: что она стояла в 1660 году, её стены и крыша предположены.',
    },
    today: {
      en: 'It is gone. The Botanic Garden was laid out here from 1774.',
      pt: 'Desapareceu. O Jardim Botânico foi traçado aqui a partir de 1774.',
      ru: 'Её больше нет. С 1774 года здесь разбивали Ботанический сад.',
    },
  },
  'botanic-old-yard': {
    name: { en: 'Yard of the old chapel', pt: 'Pátio da capela velha', ru: 'Двор старой часовни' },
    about: {
      en: 'A wall with two gaps closed the yard round the chapel. It is on the map of 1772–73. That it stood in 1660 is likely; its height is a guess.',
      pt: 'Um muro com duas aberturas fechava o pátio em volta da capela. Está na planta de 1772–73. É provável que existisse em 1660; a altura é uma suposição.',
      ru: 'Двор вокруг часовни окружала стена с двумя проходами. Она есть на плане 1772–73 годов. В 1660 году она, вероятно, уже стояла, высота предположена.',
    },
    today: {
      en: 'It is gone. The Botanic Garden lies here.',
      pt: 'Desapareceu. Aqui fica o Jardim Botânico.',
      ru: 'Её больше нет, здесь Ботанический сад.',
    },
  },
  'botanic-old-bounds': {
    name: { en: 'Wall of the monks’ land', pt: 'Muro das terras dos monges', ru: 'Ограда монастырской земли' },
    about: {
      en: 'It closed the ground on the north and east, as the map of 1772–73 shows. That it stood in 1660 is likely; its height is a guess.',
      pt: 'Fechava o terreno a norte e a nascente, como mostra a planta de 1772–73. É provável que existisse em 1660; a altura é uma suposição.',
      ru: 'Она закрывала участок с севера и востока, как показывает план 1772–73 годов. В 1660 году она, вероятно, уже стояла, высота предположена.',
    },
    today: {
      en: 'It is gone. The terraces of the Botanic Garden lie here.',
      pt: 'Desapareceu. Aqui ficam os terraços do Jardim Botânico.',
      ru: 'Её больше нет, здесь террасы Ботанического сада.',
    },
  },
  'botanic-old-house': {
    name: { en: 'House by the threshing floor', pt: 'Casa junto à eira', ru: 'Дом у тока' },
    about: {
      en: 'A house of two rooms by the floor where grain was threshed. It is on the map of 1772–73. That it stood in 1660 is likely; its walls, door and roof are a guess.',
      pt: 'Uma casa de duas divisões junto à eira onde se debulhava o cereal. Está na planta de 1772–73. É provável que existisse em 1660; as paredes, a porta e o telhado são uma suposição.',
      ru: 'Дом из двух комнат у площадки, где молотили зерно. Он есть на плане 1772–73 годов. В 1660 году он, вероятно, уже стоял; стены, дверь и крыша предположены.',
    },
    today: {
      en: 'It is gone. The Botanic Garden lies here.',
      pt: 'Desapareceu. Aqui fica o Jardim Botânico.',
      ru: 'Его больше нет, здесь Ботанический сад.',
    },
  },
  'botanic-cool-house': {
    name: { en: 'Cool house of the monks', pt: 'Casa fresca dos monges', ru: 'Прохладный домик монахов' },
    about: {
      en: 'A small house under a dome over a spring, where the Benedictines could sit in the cool. It is of the 17th century, and later they prayed in it. It stands in a cutting in the slope, with steps on both sides. How old the walls and the steps about it are, we do not know.',
      pt: 'Uma pequena casa com cúpula sobre uma nascente, onde os Beneditinos podiam estar à fresca. É do século XVII, e mais tarde rezavam nela. Está num corte da encosta, com escadas dos dois lados. Não sabemos a idade dos muros e das escadas em volta.',
      ru: 'Маленький домик с куполом над родником, где бенедиктинцы могли посидеть в прохладе. Он построен в XVII веке, позже в нём молились. Домик стоит в выемке склона, по бокам лестницы. Возраст стен и лестниц вокруг мы не знаем.',
    },
    today: {
      en: 'It stands in the wood of the Botanic Garden and is called the chapel of São Bento. Its size and its dome follow a laser survey of 2024 and a photograph.',
      pt: 'Está na mata do Jardim Botânico e chama-se capela de São Bento. O tamanho e a cúpula seguem um levantamento a laser de 2024 e uma fotografia.',
      ru: 'Он стоит в лесу Ботанического сада и зовётся часовней Сан-Бенту. Размер и купол взяты из лазерной съёмки 2024 года и с фотографии.',
    },
  },
  'porcos-building-low': {
    name: { en: 'House between the roads', pt: 'Casa entre as estradas', ru: 'Дом между дорогами' },
    about: {
      en: 'A small building between two roads, on the maps from about 1845 to 1919. No map says what it was. Its look is a guess.',
      pt: 'Um pequeno edifício entre duas estradas, nas plantas de cerca de 1845 a 1919. Nenhuma diz o que era. O aspeto é uma suposição.',
      ru: 'Небольшое здание между двумя дорогами, есть на картах примерно с 1845 по 1919 год. Чем оно было, карты не говорят. Вид предположен.',
    },
    today: {
      en: 'It is gone. A later house stands on the plot.',
      pt: 'Desapareceu. No terreno está uma casa posterior.',
      ru: 'Его больше нет, на участке стоит более поздний дом.',
    },
  },
  'beira-road-long-house': {
    name: { en: 'Long house by the Beira road', pt: 'Casa comprida da estrada da Beira', ru: 'Длинный дом у дороги на Бейру' },
    about: {
      en: 'A building some 35 metres long by the old road to Beira. It is on the maps from about 1845 to 1934. No map says what it was. Its height, door and roof are a guess.',
      pt: 'Um edifício de uns 35 metros junto à velha estrada da Beira. Está nas plantas de cerca de 1845 a 1934. Nenhuma diz o que era. A altura, a porta e o telhado são uma suposição.',
      ru: 'Здание длиной около 35 метров у старой дороги на Бейру. Оно есть на картах примерно с 1845 по 1934 год. Чем оно было, карты не говорят. Высота, дверь и крыша предположены.',
    },
    today: {
      en: 'It is gone. When it was pulled down is not known.',
      pt: 'Desapareceu. Não se sabe quando foi demolida.',
      ru: 'Его больше нет. Когда его снесли, неизвестно.',
    },
  },
  'theatre-sousa-bastos': {
    name: { en: 'Sousa Bastos Theatre', pt: 'Teatro Sousa Bastos', ru: 'Театр Соза Баштуш' },
    about: {
      en: 'It opened on 15 June 1914 in place of the Dom Luís theatre, and that one had taken the place of the church of São Cristóvão. It closed in 1978 and fell to ruin.',
      pt: 'Abriu a 15 de junho de 1914 no lugar do Teatro D. Luís, que por sua vez ocupara o da igreja de São Cristóvão. Fechou em 1978 e ficou em ruína.',
      ru: 'Он открылся 15 июня 1914 года на месте театра Дона Луиша, а тот стоял на месте церкви Сан-Криштован. В 1978 году театр закрылся и пришёл в упадок.',
    },
    today: {
      en: 'Its empty shell stands. In October 2026 the town council said that a design was being tendered to turn it into homes at fair rents.',
      pt: 'Resta a carcaça vazia. Em outubro de 2026 a Câmara disse que estava em concurso o projeto para o transformar em habitação a custos acessíveis.',
      ru: 'Осталась пустая коробка. В октябре 2026 года город сообщил, что идёт конкурс на проект: здесь хотят устроить доступное жильё.',
    },
  },
  lyceum: {
    name: { en: 'José Falcão School', pt: 'Escola Secundária José Falcão', ru: 'Лицей Жозе Фалкан' },
    about: {
      en: 'Carlos Ramos, Jorge Segurado and Adelino Nunes won the competition for a new lyceum on this hill. It opened in 1936. A decree of 1938 joined the two lyceums of the town in this house and named it after King João III.',
      pt: 'Carlos Ramos, Jorge Segurado e Adelino Nunes ganharam o concurso para um novo liceu neste monte. Abriu em 1936. Um decreto de 1938 juntou nesta casa os dois liceus da cidade e deu-lhe o nome de D. João III.',
      ru: 'Конкурс на новый лицей на этом холме выиграли Карлуш Рамуш, Жорже Сегураду и Аделину Нуниш. Открылся он в 1936 году. Указ 1938 года соединил в этом доме оба городских лицея и дал ему имя короля Жуана III.',
    },
    today: {
      en: 'It is still a state school. In 1974 its teachers, pupils and staff gave it back the name of José Falcão.',
      pt: 'Continua a ser uma escola pública. Em 1974 professores, alunos e funcionários devolveram-lhe o nome de José Falcão.',
      ru: 'Здесь по-прежнему государственная школа. В 1974 году учителя, ученики и служащие вернули ей имя Жозе Фалкана.',
    },
  },
  'municipal-library': {
    name: { en: 'Municipal Library', pt: 'Biblioteca Municipal', ru: 'Городская библиотека' },
    about: {
      en: 'The town library was founded on Christmas Eve of 1922, in a gallery of the Cloister of Silence at Santa Cruz. The place was meant for a time only, but the library got a house of its own in 1993, here above the Santa Cruz park.',
      pt: 'A biblioteca da cidade foi inaugurada na véspera de Natal de 1922, numa galeria do Claustro do Silêncio, em Santa Cruz. O lugar era provisório, mas a biblioteca só teve casa própria em 1993, aqui no cimo do Parque de Santa Cruz.',
      ru: 'Городскую библиотеку открыли в канун Рождества 1922 года в галерее двора Тишины монастыря Санта-Круш. Место считалось временным, но собственный дом библиотека получила только в 1993 году, здесь, над парком Санта-Круш.',
    },
    today: {
      en: 'The house is called the Municipal House of Culture. It holds the library, the historical archive of the town and a gallery, and one can go in.',
      pt: 'A casa chama-se Casa Municipal da Cultura. Tem a biblioteca, o arquivo histórico da cidade e uma galeria, e pode-se entrar.',
      ru: 'Дом называется Городским домом культуры. Здесь библиотека, исторический архив города и галерея, войти может каждый.',
    },
  },
  'university-hospital': {
    name: { en: 'University Hospital', pt: 'Hospitais da Universidade', ru: 'Университетская больница' },
    about: {
      en: 'For more than a century the sick of the university hospital lay in old colleges of the upper town, São Jerónimo and the College of the Arts. On 6 March 1987 the hospital moved into this long block in Celas, built for it.',
      pt: 'Durante mais de um século os doentes do hospital da Universidade estiveram em antigos colégios da Alta, São Jerónimo e o Colégio das Artes. A 6 de março de 1987 o hospital mudou-se para este bloco comprido em Celas, feito para ele.',
      ru: 'Больше ста лет больные университетской больницы лежали в старых коллегиях верхнего города, Сан-Жерониму и Коллегии искусств. 6 марта 1987 года больница переехала в этот длинный корпус в Селаше, построенный для неё.',
    },
    today: {
      en: 'It is a working hospital, the main one of the university.',
      pt: 'É um hospital em funcionamento, o principal da Universidade.',
      ru: 'Это действующая больница, главная у университета.',
    },
  },
  'university-stadium': {
    name: { en: 'University Stadium', pt: 'Estádio Universitário', ru: 'Университетский стадион' },
    about: {
      en: 'The architect Alberto Pessoa showed his first sketches in 1955. The stadium opened in 1963 on the left bank of the Mondego, across the water from the old town. Its sports hall, also by Pessoa, followed in 1967.',
      pt: 'O arquiteto Alberto Pessoa mostrou os primeiros esquissos em 1955. O estádio abriu em 1963 na margem esquerda do Mondego, em frente à cidade velha. O pavilhão, também de Pessoa, seguiu-se em 1967.',
      ru: 'Первые наброски архитектор Алберту Пессоа показал в 1955 году. Стадион открылся в 1963 году на левом берегу Мондегу, напротив старого города. Спортивный зал, тоже по проекту Пессоа, появился в 1967 году.',
    },
    today: {
      en: 'It belongs to the university. Students train here, and so do people from the town.',
      pt: 'É da Universidade. Treinam aqui os estudantes e também gente da cidade.',
      ru: 'Стадион принадлежит университету. Здесь занимаются студенты и жители города.',
    },
  },
  'colegio-rainha-santa-isabel': {
    name: { en: 'Rainha Santa Isabel School', pt: 'Colégio da Rainha Santa Isabel', ru: 'Колледж Раинья Санта Изабел' },
    about: {
      en: 'The school opened in this house in 1941. Two towers with open arches at the top stand on either side of a wavy gable, and arcades with terraces join them. An old photograph shows the roof lower than it is now.',
      pt: 'O colégio abriu nesta casa em 1941. Duas torres, com arcos abertos no alto, ladeiam um frontão ondulado, e ligam-nas arcadas com terraços. Uma fotografia antiga mostra o telhado mais baixo do que hoje.',
      ru: 'Школа открылась в этом доме в 1941 году. По сторонам волнистого щипца стоят две башни с открытыми арками наверху, их соединяют аркады с террасами. На старом снимке крыша ниже, чем теперь.',
    },
    today: {
      en: 'It is still a school. The back of the house and the windows of its chapel are drawn by guess.',
      pt: 'Continua a ser um colégio. As traseiras e as janelas da capela estão desenhadas por suposição.',
      ru: 'Здесь по-прежнему школа. Задняя сторона дома и окна капеллы нарисованы по догадке.',
    },
  },
  'colegio-sao-teotonio': {
    name: { en: 'São Teotónio School', pt: 'Colégio de São Teotónio', ru: 'Колледж Сан-Теотониу' },
    about: {
      en: 'The land was bought in July 1963, and lessons began that October. In time the school grew into several wings round two courts, one of them under a roof folded four times. The chapel was blessed in 1970, and the cinema opened in 1974.',
      pt: 'O terreno foi comprado em julho de 1963, e as aulas começaram nesse outubro. Com o tempo o colégio cresceu em várias alas à volta de dois pátios, uma delas sob um telhado dobrado quatro vezes. A capela foi benzida em 1970 e o cinema abriu em 1974.',
      ru: 'Землю купили в июле 1963 года, а в октябре уже начались уроки. Со временем школа разрослась в несколько корпусов вокруг двух дворов, один из них под крышей в четыре складки. Капеллу освятили в 1970 году, кинозал открыли в 1974 году.',
    },
    today: {
      en: 'It is still a school. The sides towards the courts are drawn by guess.',
      pt: 'Continua a ser um colégio. Os lados virados aos pátios estão desenhados por suposição.',
      ru: 'Здесь по-прежнему школа. Стороны, обращённые во дворы, нарисованы по догадке.',
    },
  },
  'casa-episcopal': {
    name: { en: 'Bishop’s House', pt: 'Casa Episcopal', ru: 'Епископский дом' },
    about: {
      en: 'Bishop Ernesto Sena de Oliveira had this house built anew and moved into it in 1961. Three round columns mark the door, and a small turret rises over the court. The name of the architect has not been found.',
      pt: 'O bispo D. Ernesto Sena de Oliveira mandou fazer esta casa de raiz e mudou-se para ela em 1961. Três colunas redondas marcam a porta, e uma torrezinha ergue-se sobre o pátio. Não se achou o nome do arquiteto.',
      ru: 'Этот дом построил заново епископ Эрнешту Сена де Оливейра и переехал сюда в 1961 году. У входа стоят три круглые колонны, над двором поднимается маленькая башенка. Имя архитектора не нашлось.',
    },
    today: {
      en: 'It stands on the Rua do Brasil and keeps its name. The sides towards the court are drawn by guess.',
      pt: 'Está na Rua do Brasil e mantém o nome. Os lados virados ao pátio estão desenhados por suposição.',
      ru: 'Дом стоит на Руа-ду-Бразил и сохранил своё имя. Стороны, обращённые во двор, нарисованы по догадке.',
    },
  },
  'edificio-ponte': {
    name: { en: 'Ponte Building', pt: 'Edifício Ponte', ru: 'Дом-мост' },
    about: {
      en: 'Its name means a bridge, and the metrobus passes underneath it. Gonçalo Byrne designed it for the gap between the Rua da Sofia and the Praça 8 de Maio. The hoarding round it came down in October 2024.',
      pt: 'O nome diz tudo: o metrobus passa por baixo dele. Gonçalo Byrne desenhou-o para o vazio entre a Rua da Sofia e a Praça 8 de Maio. Os tapumes saíram em outubro de 2024.',
      ru: 'Название говорит само за себя: под домом проходит метробус. Гонсалу Бирне спроектировал его для просвета между Руа-да-София и площадью Праса 8 де Майо. Забор вокруг стройки убрали в октябре 2024 года.',
    },
    today: {
      en: 'In November 2026 the inside was still being finished. The town council said then that it wished to buy four floors for its offices.',
      pt: 'Em novembro de 2026 o interior ainda estava por acabar. A Câmara disse então que queria comprar quatro pisos para os seus serviços.',
      ru: 'В ноябре 2026 года внутри ещё шла отделка. Город тогда сообщил, что хочет купить четыре этажа под свои службы.',
    },
  },
  'parque-verde-restaurants': {
    name: { en: 'Mondego Green Park', pt: 'Parque Verde do Mondego', ru: 'Зелёный парк Мондегу' },
    about: {
      en: 'Camilo Cortesão designed this park on the right bank, and it opened in 2004. Low pavilions stand on a terrace over the water. Across the river the park goes on: the part by Gonçalo Byrne was finished in 2007.',
      pt: 'Camilo Cortesão projetou este parque na margem direita, que abriu em 2004. Pavilhões baixos assentam num terraço sobre a água. Do outro lado do rio o parque continua: a parte de Gonçalo Byrne ficou pronta em 2007.',
      ru: 'Этот парк на правом берегу спроектировал Камилу Кортезан, открылся он в 2004 году. Низкие павильоны стоят на террасе над водой. За рекой парк продолжается: часть по проекту Гонсалу Бирне закончили в 2007 году.',
    },
    today: {
      en: 'A public park along the river, open to all.',
      pt: 'Um parque público ao longo do rio, aberto a todos.',
      ru: 'Общественный парк вдоль реки, открыт для всех.',
    },
  },
  'water-museum': {
    name: { en: 'Water Museum', pt: 'Museu da Água', ru: 'Музей воды' },
    about: {
      en: 'From this house of 1922 water was pumped up to the town. On 22 March 2007 it opened as a museum, with a glazed link and a new wing in rusted steel.',
      pt: 'Desta casa de 1922 bombeava-se a água para a cidade. A 22 de março de 2007 abriu como museu, com uma ligação envidraçada e uma ala nova em aço enferrujado.',
      ru: 'Из этого дома 1922 года качали воду в город. 22 марта 2007 года здесь открылся музей, к дому добавили стеклянный переход и новое крыло из ржавой стали.',
    },
    today: {
      en: 'It stands in the park by the river. The ivy on it is drawn as it was in 2014.',
      pt: 'Está no parque junto ao rio. A hera está desenhada como era em 2014.',
      ru: 'Музей стоит в парке у реки. Плющ на нём показан таким, каким был в 2014 году.',
    },
  },
  'forum-coimbra': {
    name: { en: 'Forum Coimbra shopping centre', pt: 'Centro comercial Forum Coimbra', ru: 'Торговый центр «Форум»' },
    about: {
      en: 'It opened on 26 April 2006 on the hill of the left bank. A long curved roof rises to the west beside a round drum, and slabs of slate face the towers and the terrace.',
      pt: 'Abriu a 26 de abril de 2006 no alto da margem esquerda. Uma longa cobertura curva sobe para poente, ao lado de um tambor redondo, e placas de xisto revestem as torres e o terraço.',
      ru: 'Он открылся 26 апреля 2006 года на холме левого берега. Длинная изогнутая крыша поднимается к западу рядом с круглым барабаном, башни и терраса облицованы сланцевыми плитами.',
    },
    today: {
      en: 'It is a shopping centre. In September 2026 there was building work on its western side, and the picture shows it as it was before.',
      pt: 'É um centro comercial. Em setembro de 2026 havia obras do lado poente, e a imagem mostra-o como era antes.',
      ru: 'Это торговый центр. В сентябре 2026 года у западной стороны шла стройка, здесь он показан таким, каким был до неё.',
    },
  },
  'foundry-coselhas': {
    name: { en: 'Coselhas Foundry', pt: 'Fundição de Coselhas', ru: 'Литейная в Козельяше' },
    about: {
      en: 'The foundry began in July 1946 with ten workers. From 1949 it made ironwork for water pipes and drains. The halls are put at about 1955, and that year has not been checked.',
      pt: 'A fundição começou em julho de 1946 com dez trabalhadores. Desde 1949 fez peças para as redes de água e esgotos. As naves dão-se como de cerca de 1955, ano que não foi confirmado.',
      ru: 'Литейная начала работу в июле 1946 года с десятью рабочими. С 1949 года здесь делали детали для водопровода и канализации. Цеха относят примерно к 1955 году, этот год не проверен.',
    },
    today: {
      en: 'In 2012 it was the only factory still at work in the valley. The walls towards the yard are drawn by guess.',
      pt: 'Em 2012 era a única fábrica ainda a trabalhar no vale. As paredes do pátio estão desenhadas por suposição.',
      ru: 'В 2012 году это была единственная фабрика долины, которая ещё работала. Стены со стороны двора нарисованы по догадке.',
    },
  },
  'bus-works': {
    name: { en: 'Bus Workshops', pt: 'Oficinas dos autocarros', ru: 'Автобусные мастерские' },
    about: {
      en: 'In 1972 the trolleybuses of the town moved here from the old depot in the Alegria. The trams stayed there, and one night in January 1980 they came in for the last time. This hall is put at 1988, and that year has not been checked.',
      pt: 'Em 1972 os troleicarros da cidade passaram para aqui, vindos da velha recolha da Alegria. Os elétricos ficaram lá, e numa noite de janeiro de 1980 recolheram pela última vez. Esta nave dá-se como de 1988, ano que não foi confirmado.',
      ru: 'В 1972 году сюда из старого депо на улице Алегрия перевели городские троллейбусы. Трамваи остались там и в одну январскую ночь 1980 года вернулись в депо в последний раз. Этот цех относят к 1988 году, год не проверен.',
    },
    today: {
      en: 'The buses of the town are kept and mended here. The walls towards the yard are drawn by guess.',
      pt: 'Aqui se guardam e reparam os autocarros da cidade. As paredes do pátio estão desenhadas por suposição.',
      ru: 'Здесь стоят и ремонтируются городские автобусы. Стены со стороны двора нарисованы по догадке.',
    },
  },
};
