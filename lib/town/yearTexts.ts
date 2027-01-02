
type Text = import('../../src/i18n/languages.ts').Localized;
/**
 * Of a point in time, by its id (years.ts): its name; the note, how much of the scene is known and how much is made up; the story, what has
 * changed since the point before. Facts: sites/coimbra-timeline (plan.md, sources.md, castle/annals.json) and the sources in data/.
 */
export const YEAR_TEXT: Record<string, { name: Text; note: Text; story: { when: Text; text: Text } }> = {
  aeminium: {
    name: { en: 'Aeminium, about AD 100', pt: 'Aeminium, cerca do ano 100', ru: 'Аеминиум, около 100 года' },
    note: {
      en: 'Known from digs: the forum, a house with a mosaic, remains of houses in seven more places and pieces of streets. The rest is largely a guess, but it most likely looked much like this, if it was built as in other Roman towns. The river ran some fourteen metres lower than now.',
      pt: 'Das escavações conhecem-se o fórum, uma casa com mosaico, restos de casas em mais sete sítios e troços de ruas. O resto é em grande parte suposição, mas provavelmente era mais ou menos assim, se foi construído como noutras cidades romanas. O rio corria uns catorze metros mais abaixo do que hoje.',
      ru: 'По раскопкам известны форум, дом с мозаикой, остатки домов ещё в семи местах и куски улиц. Остальное в значительной степени догадка, но, скорее всего, было примерно так, если строили как в других римских городах. Река текла метров на четырнадцать ниже, чем теперь.',
    },
    story: {
      when: { en: '1st century', pt: 'Século I', ru: 'I век' },
      text: {
        en: 'Aeminium is a Roman town on a hill above the Mondego, by the road from Olisipo (Lisbon) to Bracara (Braga). Under Augustus it was given its forum; half a century later the forum was built anew, larger. Whether it already had a wall is not known.',
        pt: 'Aeminium é uma cidade romana numa colina sobre o Mondego, junto à estrada de Olisipo (Lisboa) para Bracara (Braga). No tempo de Augusto recebeu o fórum; meio século depois, o fórum foi refeito, maior. Não se sabe se já tinha muralha.',
        ru: 'Аеминиум, римский город на холме над Мондегу, стоит у дороги из Олисипо (Лиссабон) в Бракару (Брага). При Августе здесь построили форум, а полвека спустя возвели его заново, просторнее. Была ли у него уже стена, неизвестно.',
      },
    },
  },
  y650: {
    name: { en: 'Aeminium, about AD 650', pt: 'Aeminium, cerca do ano 650', ru: 'Аеминиум, около 650 года' },
    note: {
      en: 'A possible Visigothic town. The forum galleries and the fill of its fountain are known from digs. The houses follow Roman plots in our model. The wall, the church and what stood above the galleries are conjectural.',
      pt: 'Uma hipótese para a cidade visigótica. As escavações revelaram as galerias do fórum e o aterro da fonte. As casas seguem os lotes do modelo romano. A muralha, a igreja e o que restava sobre as galerias são conjecturas.',
      ru: 'Один из вариантов вестготского города. При раскопках найдены галереи форума и засыпка фонтана. Дома следуют участкам римской модели. Стена, церковь и остатки зданий над галереями предположены.',
    },
    story: {
      when: { en: '2nd to 7th century', pt: 'Séculos II a VII', ru: 'II–VII века' },
      text: {
        en: 'People still used the area of the forum in late antiquity. The fountain fell out of use in the early 6th century or later. Visigothic coins give the name Iminio. We follow the theory that the bishops of Conimbriga had already moved here.',
        pt: 'A zona do fórum continuou ocupada na Antiguidade Tardia. A fonte caiu em desuso no início do século VI ou mais tarde. A moeda visigótica regista o nome Iminio. Seguimos a hipótese de os bispos de Conimbriga já se terem mudado para aqui.',
        ru: 'В поздней античности на месте форума продолжалась жизнь. В начале VI века или позже перестал работать фонтан. На вестготских монетах город назван Iminio. Мы приняли версию, что епископы из соседней Конимбриги к этому времени уже перебрались сюда.',
      },
    },
  },
  qulumriya: {
    name: { en: 'Qulumriya, about 1000', pt: 'Qulumriya, cerca do ano 1000', ru: 'Кулумрия, около 1000 года' },
    note: {
      en: 'Compare the approach to the forum in 100, 650 and 1000. Where the streets still run close together, some new houses follow earlier plots. This is a hypothesis. The houses draw on later examples at Mértola. The mosque and most streets remain uncertain.',
      pt: 'Compare a subida ao fórum em 100, 650 e 1000. Onde o traçado das ruas pouco muda, algumas casas novas ocupam lotes antigos, por hipótese. As casas inspiram-se em exemplos mais tardios de Mértola. A mesquita e a maioria das ruas são incertas.',
      ru: 'Сравните подъём к форуму в 100, 650 и 1000 годах. Там, где улицы мало изменились, мы условно поставили часть новых домов на старые участки. Образцом послужили более поздние дома Мертолы. Положение мечети и большинства улиц спорно.',
    },
    story: {
      when: { en: '8th to 10th century', pt: 'Séculos VIII a X', ru: 'VIII–X века' },
      text: {
        en: 'In the 8th century the town came under Muslim rule. Christians took it in 878 and al-Mansur won it back in 987. The forum is a ruin. In this model the wall runs for 1.75 km around the hill. Its earliest course and date are debated.',
        pt: 'No século VIII a cidade passou ao domínio muçulmano. Os cristãos tomaram-na em 878 e Almançor reconquistou-a em 987. O fórum está em ruínas. No modelo, a muralha percorre 1,75 km em torno da colina. Discutem-se a data e o traçado iniciais.',
        ru: 'В VIII веке город перешёл под власть мусульман. В 878 году его захватили христиане, а в 987 году отвоевал аль-Мансур. Форум лежит в развалинах. В модели стена вокруг холма тянется на 1,75 км. Её первоначальная трасса и датировка спорны.',
      },
    },
  },
  kingdom: {
    name: { en: 'Coimbra, 1185', pt: 'Coimbra, 1185', ru: 'Коимбра, 1185 год' },
    note: {
      en: 'Compare the streets near the forum with 1000. On Rua Borges Carneiro we kept two courtyards. On Rua do Loureiro two wide plots now hold four houses. Both examples are conjectural. The churches and gates are better documented.',
      pt: 'Compare as ruas junto ao fórum com o ano 1000. Na Rua Borges Carneiro mantivemos dois pátios. Na Rua do Loureiro dois lotes largos passaram a ter quatro casas. São duas hipóteses. As igrejas e as portas estão melhor documentadas.',
      ru: 'Сравните улицы у форума с 1000 годом. На Rua Borges Carneiro мы сохранили два двора. На Rua do Loureiro на двух широких участках теперь стоят четыре дома. Оба примера условны. О церквях и воротах известно больше.',
    },
    story: {
      when: { en: '11th and 12th centuries', pt: 'Séculos XI e XII', ru: 'XI и XII века' },
      text: {
        en: 'King Fernando of León took the town in 1064. From 1131 Afonso Henriques, the first king of Portugal, lived here. In his time the monastery of Santa Cruz was founded, the old bridge was mended, and a new cathedral and, most likely, the castle keep were built. He died in 1185.',
        pt: 'O rei Fernando de Leão tomou a cidade em 1064. A partir de 1131 viveu aqui D. Afonso Henriques, o primeiro rei de Portugal. No seu tempo fundou-se o Mosteiro de Santa Cruz, reparou-se a velha ponte e construíram-se uma nova catedral e, muito provavelmente, a torre de menagem do castelo. Morreu em 1185.',
        ru: 'В 1064 году город взял король Леона Фернанду. С 1131 года здесь жил Афонсу Энрикеш, первый король Португалии. При нём основали монастырь Санта-Круш, починили старый мост, построили новый собор и, скорее всего, главную башню замка. В 1185 году он умер.',
      },
    },
  },
  y1395: {
    name: { en: 'Coimbra, 1395', pt: 'Coimbra, 1395', ru: 'Коимбра, 1395 год' },
    note: {
      en: 'The royal survey of 1395 records houses packed against the inside of the wall between Almedina and Belcouce. The boundaries of individual plots and the façades are conjectural.',
      pt: 'O tombo régio de 1395 regista uma ocupação densa junto à face interior da muralha entre Almedina e Belcouce. Os limites dos lotes e as fachadas são conjeturais.',
      ru: 'По королевской описи 1395 года дома тесно стояли вдоль внутренней стороны стены между Алмединой и Белкоусе. Границы отдельных участков и облик фасадов предположительны.',
    },
    story: {
      when: { en: '1185 to 1395', pt: '1185 a 1395', ru: '1185–1395 годы' },
      text: {
        en: 'Across the river, the new church of Santa Clara was consecrated in 1330. A flood reached it the following year. On the town side, a document of 1392 mentions a new paved road to Portagem.',
        pt: 'Na outra margem do Mondego, a nova igreja de Santa Clara foi sagrada em 1330. No ano seguinte, uma cheia atingiu a igreja. Do lado da cidade, um documento de 1392 menciona uma nova calçada para a Portagem.',
        ru: 'На другом берегу Мондегу в 1330 году освятили новую церковь Санта-Клары. Уже через год её затопило. На городском берегу документ 1392 года упоминает новую мощёную дорогу к Порта́жен.',
      },
    },
  },
  y1500: {
    name: { en: 'Coimbra, 1500', pt: 'Coimbra, 1500', ru: 'Коимбра, 1500 год' },
    note: {
      en: 'No plan of the town is as old as this. The main streets are traced back from later plans and from documents. Compare Rua do Cabido with 1185. One house keeps its courtyard, the next is divided in two. These plots and the appearance of the riverside friaries are conjectural.',
      pt: 'Não há planta da cidade tão antiga. As ruas principais foram deduzidas de plantas posteriores e de documentos. Compare a Rua do Cabido com 1185. Uma casa mantém o pátio e a vizinha divide-se em duas. Estes lotes e o aspeto dos conventos junto ao rio são conjeturais.',
      ru: 'Планов города такой давности нет. Главные улицы выведены из более поздних планов и из документов. Сравните Rua do Cabido с 1185 годом. Один дом сохранил двор, соседний разделён надвое. Эти участки и облик монастырей у реки условны.',
    },
    story: {
      when: { en: '13th to 15th century', pt: 'Séculos XIII a XV', ru: 'XIII–XV века' },
      text: {
        en: 'The kings settled in Lisbon. The town grew below the wall, round the market square and the road north. Dominicans, Franciscans and the nuns of Santa Clara built by the river, and it is now drowning their houses in silt. The University was here twice and left again.',
        pt: 'Os reis fixaram-se em Lisboa. A cidade cresceu fora da muralha, em volta da praça do mercado e da estrada do norte. Dominicanos, Franciscanos e as freiras de Santa Clara construíram junto ao rio, que agora lhes afoga os conventos em lodo. A Universidade esteve cá duas vezes e voltou a partir.',
        ru: 'Короли обосновались в Лиссабоне. Город рос под стеной, вокруг рыночной площади и северной дороги. Доминиканцы, францисканцы и монахини Санта-Клары построились у реки, и теперь она топит их монастыри в иле. Университет дважды был здесь и дважды уезжал.',
      },
    },
  },
  y1570: {
    name: { en: 'Coimbra, about 1570', pt: 'Coimbra, cerca de 1570', ru: 'Коимбра, около 1570 года' },
    note: {
      en: 'Hoefnagel’s view, drawn about 1566, shows what stood then: the wall, the churches, the colleges of Rua da Sofia, the bare quarry below the palace. It is not to scale, so the places and the streets follow later exact plans. The houses are a guess.',
      pt: 'A vista de Hoefnagel, desenhada por volta de 1566, mostra o que existia: a muralha, as igrejas, os colégios da Rua da Sofia, a pedreira nua sob o paço. Não tem escala, por isso os lugares e as ruas seguem plantas posteriores exatas. As casas são uma suposição.',
      ru: 'Вид Хуфнагеля, нарисованный около 1566 года, показывает, что тогда стояло: стену, церкви, коллегии Руа-да-София, голую каменоломню под дворцом. Масштаба в нём нет, поэтому места и улицы взяты с поздних точных планов. Дома предположены.',
    },
    story: {
      when: { en: '16th century', pt: 'Século XVI', ru: 'XVI век' },
      text: {
        en: 'King Manuel rebuilt Santa Cruz and the bridge. In 1537 the University came back for good and was lodged in the royal palace. The religious orders built colleges for their students along the new Rua da Sofia. The old aqueduct was repaired in 1570. In forty years the town grew from some five thousand people to ten.',
        pt: 'D. Manuel refez Santa Cruz e a ponte. Em 1537, a Universidade voltou de vez e instalou-se no paço real. As ordens religiosas construíram colégios para os seus estudantes ao longo da nova Rua da Sofia. Em 1570 reparou-se o velho aqueduto. Em quarenta anos, a cidade passou de umas cinco mil pessoas para dez mil.',
        ru: 'Король Мануэл перестроил Санта-Круш и мост. В 1537 году университет вернулся навсегда и поселился в королевском дворце. Монашеские ордена строили для своих студентов коллегии вдоль новой улицы Руа-да-София. В 1570 году починили старый акведук. За сорок лет население выросло примерно с пяти тысяч до десяти.',
      },
    },
  },
  y1660: {
    name: { en: 'Coimbra, 1660', pt: 'Coimbra, 1660', ru: 'Коимбра, 1660 год' },
    note: {
      en: 'Many of these colleges and churches still stand; the lost ones are drawn from old plans and views. The streets follow plans of the 18th century. The houses are a guess.',
      pt: 'Muitos destes colégios e igrejas ainda existem; os desaparecidos seguem plantas e vistas antigas. As ruas seguem plantas do século XVIII. As casas são uma suposição.',
      ru: 'Многие из этих коллегий и церквей стоят до сих пор, исчезнувшие показаны по старым планам и видам. Улицы взяты с планов XVIII века. Дома предположены.',
    },
    story: {
      when: { en: 'Late 16th and 17th century', pt: 'Fins do século XVI e século XVII', ru: 'Конец XVI и XVII век' },
      text: {
        en: 'Colleges now fill the hill: the Jesuits with their great church, begun in 1598, the Trindade, the Lóios, São Bento by the aqueduct. The Colégio Novo has risen on the town wall. The bishop’s palace was rebuilt. The Franciscans left their friary by the river, which had been sinking in silt, for a new one higher up.',
        pt: 'Os colégios enchem agora a Alta: os Jesuítas com a sua grande igreja, começada em 1598, a Trindade, os Lóios, São Bento junto ao aqueduto. O Colégio Novo ergueu-se sobre a muralha. O paço episcopal foi refeito. Os Franciscanos trocaram o convento junto ao rio, que se afundava no lodo, por um novo mais acima.',
        ru: 'Коллегии заняли холм: иезуиты с большой церковью, начатой в 1598 году, Триндаде, Лойуш, Сан-Бенту у акведука. На городской стене вырос Колежиу-Нову. Епископский дворец перестроили. Францисканцы оставили монастырь у реки, тонувший в иле, и построили новый повыше.',
      },
    },
  },
  y1777: {
    name: { en: 'Coimbra, 1777', pt: 'Coimbra, 1777', ru: 'Коимбра, 1777 год' },
    note: {
      en: 'From here on there are measured plans. The upper town follows a plan of about this time, the castle and the University the surveys of 1772 and 1773. The fronts of most houses are a guess.',
      pt: 'A partir daqui há plantas medidas. A Alta segue uma planta desta época; o castelo e a Universidade seguem os levantamentos de 1772 e 1773. As fachadas da maioria das casas são uma suposição.',
      ru: 'С этого времени есть точные планы. Верхний город показан по плану тех лет, замок и университет по обмерам 1772 и 1773 годов. Фасады большинства домов предположены.',
    },
    story: {
      when: { en: '1660 to 1777', pt: '1660 a 1777', ru: '1660–1777 годы' },
      text: {
        en: 'The nuns of Santa Clara moved up the hill, away from the river. The University was given its library and its clock tower. In 1759 the Jesuits were expelled, and in 1772 the Marquis of Pombal reformed the University: the castle was pulled down for an observatory, which has stopped half built.',
        pt: 'As freiras de Santa Clara subiram ao monte, longe do rio. A Universidade ganhou a biblioteca e a torre do relógio. Em 1759 os Jesuítas foram expulsos, e em 1772 o Marquês de Pombal reformou a Universidade: demoliu-se o castelo para fazer um observatório, que ficou a meio.',
        ru: 'Монахини Санта-Клары ушли от реки на холм. Университет получил библиотеку и часовую башню. В 1759 году изгнали иезуитов, а в 1772 году маркиз де Помбал преобразовал университет: замок снесли ради обсерватории, но она так и осталась недостроенной.',
      },
    },
  },
  y1873: {
    name: { en: 'Coimbra, 1873', pt: 'Coimbra, 1873', ru: 'Коимбра, 1873 год' },
    note: {
      en: 'The streets follow plans of the 19th century, and photographs show many of the buildings. Which houses had already been rebuilt by this year is partly a guess.',
      pt: 'As ruas seguem plantas do século XIX, e muitos dos edifícios conhecem-se por fotografias. Que casas já tinham sido refeitas nesta data é em parte uma suposição.',
      ru: 'Улицы взяты с планов XIX века, многие здания известны по фотографиям. Какие дома к этому году уже перестроили, отчасти предположено.',
    },
    story: {
      when: { en: '1777 to 1873', pt: '1777 a 1873', ru: '1777–1873 годы' },
      text: {
        en: 'In 1834 the religious orders were dissolved, and their colleges became hospitals, barracks and offices. The railway came in 1864, stopping north of the town, and in 1867 the market moved to the garden of Santa Cruz. This is the last year of the old stone bridge.',
        pt: 'Em 1834 foram extintas as ordens religiosas, e os seus colégios passaram a hospitais, quartéis e repartições. O comboio chegou em 1864, a norte da cidade, e em 1867 o mercado mudou-se para a horta de Santa Cruz. É o último ano da velha ponte de pedra.',
        ru: 'В 1834 году монашеские ордена распустили, их коллегии стали больницами, казармами и конторами. В 1864 году пришла железная дорога, станцию устроили к северу от города, а в 1867 году рынок переехал в огород Санта-Круш. Старый каменный мост стоит последний год.',
      },
    },
  },
  y1934: {
    name: { en: 'Coimbra, 1934', pt: 'Coimbra, 1934', ru: 'Коимбра, 1934 год' },
    note: {
      en: 'The town is known from the plan of 1934, a survey of the upper town’s plots of 1942 and many photographs. Not every house was photographed, and the rest follow their neighbours.',
      pt: 'A cidade conhece-se pela planta de 1934, por um levantamento dos lotes da Alta de 1942 e por muitas fotografias. Nem todas as casas foram fotografadas; as outras seguem as vizinhas.',
      ru: 'Город известен по плану 1934 года, по съёмке участков верхнего города 1942 года и по множеству фотографий. Сняли не каждый дом, остальные сделаны по образцу соседних.',
    },
    story: {
      when: { en: '1873 to 1934', pt: '1873 a 1934', ru: '1873–1934 годы' },
      text: {
        en: 'An iron bridge replaced the stone one in 1875. The town got a quay with an avenue, a town hall, a station by the river, and a new quarter in the grounds of Santa Cruz. Electric trams have run since 1911. The old upper town is almost whole: it has ten more years to live.',
        pt: 'Em 1875, uma ponte de ferro substituiu a de pedra. A cidade ganhou um cais com avenida, uma Câmara, uma estação junto ao rio e um bairro novo na quinta de Santa Cruz. Há elétricos desde 1911. A velha Alta está quase inteira: restam-lhe dez anos.',
        ru: 'В 1875 году каменный мост сменили железным. У города появились набережная с проспектом, ратуша, вокзал у реки и новый квартал в бывших садах Санта-Круш. С 1911 года ходят электрические трамваи. Старый верхний город почти цел, ему осталось лет десять.',
      },
    },
  },
  y1960: {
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
  today: {
    name: { en: 'Coimbra today', pt: 'Coimbra hoje', ru: 'Коимбра сегодня' },
    note: {
      en: 'Streets and house outlines come from OpenStreetMap, the relief from modern surveys. The chief buildings are drawn from plans and photographs. Ordinary houses have the right place, but their fronts are simplified.',
      pt: 'As ruas e os contornos das casas vêm do OpenStreetMap; o relevo, de levantamentos atuais. Os edifícios principais seguem plantas e fotografias. As casas comuns estão no lugar certo, mas têm as fachadas simplificadas.',
      ru: 'Улицы и контуры домов взяты из OpenStreetMap, рельеф из современных съёмок. Главные здания сделаны по планам и фотографиям. Обычные дома стоят на своих местах, но фасады у них упрощены.',
    },
    story: {
      when: { en: '1960 to today', pt: '1960 até hoje', ru: 'С 1960 года до наших дней' },
      text: {
        en: 'The University City was finished with the buildings of mathematics in 1969 and of physics in 1975. The last trams ran in January 1980. New bridges came in 1981, 2004 and 2006. The ruins of Santa Clara were dug out of the silt. Since 2013 the University and the Rua da Sofia have been World Heritage.',
        pt: 'A Cidade Universitária ficou completa com os edifícios da Matemática, em 1969, e da Física, em 1975. Os últimos elétricos circularam em janeiro de 1980. Vieram novas pontes em 1981, 2004 e 2006. As ruínas de Santa Clara foram desenterradas do lodo. Desde 2013, a Universidade e a Rua da Sofia são Património Mundial.',
        ru: 'Университетский город достроили: корпус математики открыли в 1969 году, физики в 1975-м. Последние трамваи прошли в январе 1980 года. Новые мосты появились в 1981, 2004 и 2006 годах. Развалины Санта-Клары откопали из ила. С 2013 года университет и улица Руа-да-София входят в список Всемирного наследия.',
      },
    },
  },
};

const OWN: Text = { en: 'Map of this reconstruction', pt: 'Mapa desta reconstituição', ru: 'Карта этой реконструкции' };
/** Of the map in the corner, by the year's id: what it is called, and who made it and from what. Every one is our own drawing (scripts/map.mjs). */
export const SHEET_NOTE: Record<string, { name: Text; made: Text }> = {
  aeminium: {
    name: OWN,
    made: {
      en: 'No map of the Roman town survives, so this one was drawn for the app from the same data as the scene. The forum, one house and the road are placed by digs. The other streets and houses, the banks of the river, the fields and the marshes are a guess.',
      pt: 'Não se conserva nenhum mapa da cidade romana; este foi desenhado para a aplicação a partir dos mesmos dados da cena. O fórum, uma casa e a estrada foram situados pelas escavações. As outras ruas e casas, as margens do rio, os campos e os pauis são uma suposição.',
      ru: 'Карт римского города не сохранилось, поэтому эта нарисована для приложения по тем же данным, что и сцена. Форум, один дом и дорога поставлены по раскопкам. Остальные улицы и дома, берега реки, поля и болота предположены.',
    },
  },
  y650: {
    name: OWN,
    made: {
      en: 'A study based on our Roman plan. The main roads are carried over, with fewer buildings on some frontages. The gates follow the roads. Neither a plan of the town nor the course of the wall is known for 650.',
      pt: 'Estudo baseado na nossa planta romana. Mantiveram-se as vias principais e rareou-se a construção em algumas ruas. As portas acompanham as vias. Desconhecem-se a planta da cidade e o traçado da muralha em 650.',
      ru: 'Взяли за основу римскую модель, оставили главные дороги и местами разредили застройку. Проходы в стене привязаны к дорогам. План города и линия стены на 650 год неизвестны.',
    },
  },
  qulumriya: {
    name: OWN,
    made: {
      en: 'This plan uses the same data as the scene. The wall and gates follow Jorge de Alarcão. We kept the Roman bridge and the platform of the forum in place. Most streets and all ordinary plots, including those carried over from 650, are hypothetical.',
      pt: 'Esta planta usa os mesmos dados da cena. A muralha e as portas seguem Jorge de Alarcão. Mantivemos no mesmo lugar a ponte romana e a plataforma do fórum. A maioria das ruas e todos os lotes de casas correntes, incluindo os mantidos desde 650, são hipotéticos.',
      ru: 'План построен по тем же данным, что и сцена. Стена и ворота показаны по работам Жорже де Аларкана. На прежних местах оставлены римский мост и платформа форума. Большинство улиц и все участки рядовых домов, включая перенесённые из 650 года, предположительны.',
    },
  },
  kingdom: {
    name: OWN,
    made: {
      en: 'This plan uses the scene data. The wall, gates and churches follow Jorge de Alarcão. Some house plots follow the model of 1500, others that of 1000. Their boundaries and the divisions between neighbours are hypothetical.',
      pt: 'A planta usa os dados da cena. A muralha, as portas e as igrejas seguem Jorge de Alarcão. Alguns lotes seguem o modelo de 1500, outros o do ano 1000. Os limites e as divisões entre vizinhos são hipotéticos.',
      ru: 'План построен по данным сцены. Стена, ворота и церкви показаны по работам Жорже де Аларкана. Часть участков связана с моделью 1500 года, часть с моделью 1000 года. Границы и разделы владений предположительны.',
    },
  },
  y1395: {
    name: OWN,
    made: {
      en: 'This map was drawn from the scene. Medieval records help locate streets and buildings. The layout of houses is hypothetical and draws in part on the model of 1500.',
      pt: 'A planta foi desenhada a partir da cena. Os documentos medievais ajudam a localizar ruas e edifícios. A disposição das casas é hipotética e baseia-se em parte no modelo de 1500.',
      ru: 'Карта построена по данным сцены. Улицы и здания помогли расположить средневековые документы. Размещение домов условно и частично опирается на модель 1500 года.',
    },
  },
  y1500: {
    name: OWN,
    made: {
      en: 'No map of that time survives, so this one was drawn for the app from the same data as the scene. The streets are traced back from plans of the 18th and 19th centuries and from documents. The houses are a guess.',
      pt: 'Não se conserva nenhum mapa desse tempo; este foi desenhado para a aplicação a partir dos mesmos dados da cena. As ruas foram deduzidas de plantas dos séculos XVIII e XIX e de documentos. As casas são uma suposição.',
      ru: 'Карт того времени не сохранилось, поэтому эта нарисована для приложения по тем же данным, что и сцена. Улицы выведены из планов XVIII и XIX веков и из документов. Дома предположены.',
    },
  },
  y1570: {
    name: { en: 'Hoefnagel’s view of Coimbra', pt: 'Vista de Coimbra por Hoefnagel', ru: 'Вид Коимбры Хуфнагеля' },
    made: {
      en: 'Drawn by Joris Hoefnagel about 1566 and printed in 1598 in the atlas of cities by Braun and Hogenberg. Its letters name some thirty places. Things are drawn larger or closer than they were, so it tells us what stood, not exactly where. The sheet belongs to the Institut Cartogràfic i Geològic de Catalunya.',
      pt: 'Desenhada por Joris Hoefnagel por volta de 1566 e impressa em 1598 no atlas de cidades de Braun e Hogenberg. As letras identificam uns trinta lugares. Há coisas desenhadas maiores ou mais próximas do que eram: a vista diz-nos o que existia, não o sítio exato. A folha pertence ao Institut Cartogràfic i Geològic de Catalunya.',
      ru: 'Нарисован Йорисом Хуфнагелем около 1566 года и напечатан в 1598 году в атласе городов Брауна и Хогенберга. Буквами подписано около тридцати мест. Многое нарисовано крупнее или теснее, чем было, поэтому вид говорит, что стояло, но не где именно. Лист хранится в Картографическом и геологическом институте Каталонии.',
    },
  },
  y1660: {
    name: OWN,
    made: {
      en: 'No plan of the whole town is known from that time, so this one was drawn for the app from the same data as the scene. The streets follow plans of the 18th and 19th centuries, with what came later taken away. The houses are a guess.',
      pt: 'Não se conhece planta de toda a cidade dessa época; esta foi desenhada para a aplicação a partir dos mesmos dados da cena. As ruas seguem plantas dos séculos XVIII e XIX, sem o que veio depois. As casas são uma suposição.',
      ru: 'Плана всего города тех лет не известно, поэтому этот нарисован для приложения по тем же данным, что и сцена. Улицы взяты с планов XVIII и XIX веков, всё более позднее убрано. Дома предположены.',
    },
  },
  y1777: {
    name: OWN,
    made: {
      en: 'Drawn for the app from the same data as the scene. The upper town follows José Carlos Magne’s plan, made soon after 1777; the lower town follows a plan of about 1790 that shows the old parishes. The outlines of the houses are partly a guess.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. A Alta segue a planta de José Carlos Magne, feita pouco depois de 1777; a Baixa segue uma planta de cerca de 1790, com as antigas freguesias. Os contornos das casas são em parte uma suposição.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. Верхний город взят с плана Жозе Карлуша Магне, сделанного вскоре после 1777 года, нижний с плана около 1790 года, где показаны старые приходы. Контуры домов отчасти предположены.',
    },
  },
  y1873: {
    name: OWN,
    made: {
      en: 'Drawn for the app from the same data as the scene. The streets follow José Carlos Magne’s plan of about 1777 and Cecílio da Costa’s of 1893; a plan of about 1880 shows the houses. What came after 1873 was taken away. Some of the houses are a guess.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. As ruas seguem a planta de José Carlos Magne, de cerca de 1777, e a de Cecílio da Costa, de 1893; uma planta de cerca de 1880 mostra as casas. O que veio depois de 1873 foi retirado. Algumas casas são uma suposição.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. Улицы взяты с планов Жозе Карлуша Магне (около 1777 года) и Сесилиу да Кошты (1893 год), дома с плана около 1880 года. Всё, что появилось после 1873 года, убрано. Часть домов предположена.',
    },
  },
  y1934: {
    name: OWN,
    made: {
      en: 'Drawn for the app from the same data as the scene. It follows the town plan of 1934 by José Baptista Lopes, Cecílio da Costa’s plan of 1893, and a survey of the upper town’s plots made in 1942, before they were cleared.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. Segue a planta da cidade de 1934, de José Baptista Lopes, a de Cecílio da Costa, de 1893, e um levantamento dos lotes da Alta feito em 1942, antes das demolições.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. В основе план города 1934 года Жозе Баптишты Лопеша, план Сесилиу да Кошты 1893 года и съёмка участков верхнего города, сделанная в 1942 году перед сносом.',
    },
  },
  y1960: {
    name: OWN,
    made: {
      en: 'Drawn for the app from the same data as the scene. The centre follows a town plan of 1960, the left bank and the quays two air photographs of the 1950s. The outskirts are today’s streets and houses without those built later.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. O centro segue uma planta da cidade de 1960; a margem esquerda e os cais, duas fotografias aéreas da década de 1950. Os arredores são as ruas e casas de hoje, sem as construídas depois.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. Центр сделан по плану города 1960 года, левый берег и набережные по двум аэроснимкам 1950-х. На окраинах нынешние улицы и дома без тех, что построены позже.',
    },
  },
  today: {
    name: { en: 'Map of the town today', pt: 'Mapa da cidade atual', ru: 'Карта сегодняшнего города' },
    made: {
      en: 'Drawn for the app from the same data as the scene. Streets, houses and the river are from OpenStreetMap, © OpenStreetMap contributors.',
      pt: 'Desenhado para a aplicação a partir dos mesmos dados da cena. As ruas, as casas e o rio vêm do OpenStreetMap, © contribuidores do OpenStreetMap.',
      ru: 'Нарисована для приложения по тем же данным, что и сцена. Улицы, дома и река взяты из OpenStreetMap, © участники OpenStreetMap.',
    },
  },
};
