import type { Trust } from '../../cities/places.ts';

/**
 * What a place was called in its own time, till the year from which it needs another name: a cathedral is the old one only once there is a new one.
 * (With `from`: what it is called from that year on, where the building stays the same and only its use is new.)
 * Several of them follow each other in time. A house bears no name of a later tenant or of a later street: before that it is called by what it was then.
 * The plate or the mark over it says this; what is told of it goes by the name it has today (placeTexts.ts).
 */
type Then = { from?: number; until: number; name: import('../../src/i18n/languages.ts').Localized };
const THEN: Record<string, Then | readonly Then[]> = {
  'bishops-palace-old': { until: Infinity, name: { en: 'Bishop’s palace', pt: 'Paço Episcopal', ru: 'Дворец епископа' } },
  'sao-joao-first': { until: Infinity, name: { en: 'São João', pt: 'Igreja de São João', ru: 'Сан-Жуан' } },
  'sao-salvador-first': { until: Infinity, name: { en: 'São Salvador', pt: 'Igreja de São Salvador', ru: 'Сан-Салвадор' } },
  'sao-bartolomeu-first': { until: Infinity, name: { en: 'São Bartolomeu', pt: 'Igreja de São Bartolomeu', ru: 'Сан-Бартоломеу' } },
  'santa-cruz-bells-jewry': { until: 1530, name: { en: 'Bell tower of Santa Cruz', pt: 'Torre dos sinos de Santa Cruz', ru: 'Колокольня Санта-Круш' } },
  'santa-cruz-tower-first': { until: Infinity, name: { en: 'Tower of Santa Cruz', pt: 'Torre de Santa Cruz', ru: 'Башня Санта-Круш' } },
  'sao-jose': { until: 1962, name: { en: 'New São José, being built', pt: 'Nova igreja de São José, em obras', ru: 'Новая Сан-Жозе, строится' } }, // the first church still stood beside it, the new one opened on 19 March 1962
  'sao-jose-first': { until: Infinity, name: { en: 'São José', pt: 'Igreja de São José', ru: 'Сан-Жозе' } },
  'se-nova': { until: 1772, name: { en: 'Church of the Jesuits', pt: 'Igreja dos Jesuítas', ru: 'Церковь иезуитов' } },
  // the see moved to the church of the Jesuits in 1772
  'se-velha': { until: 1772, name: { en: 'Cathedral', pt: 'Sé', ru: 'Собор' } },
  'sao-bartolomeu-old': { until: Infinity, name: { en: 'São Bartolomeu', pt: 'Igreja de São Bartolomeu', ru: 'Сан-Бартоломеу' } },
  // the new church on the Rua da Sofia side was begun in 1710
  'old-santa-justa': [{ until: 1710, name: { en: 'Santa Justa', pt: 'Igreja de Santa Justa', ru: 'Санта-Жушта' } },
    { from: 1710, until: Infinity, name: { en: 'Remains of the old Church of Santa Justa', pt: 'Restos da Igreja de Santa Justa, a Velha', ru: 'Остатки старой церкви Санта-Жушта' } }],
  'santa-ana-velha': { until: Infinity, name: { en: 'Convent of Sant’Ana', pt: 'Convento de Sant’Ana', ru: 'Монастырь Сантана' } },
  // the friars moved to the Rua da Sofia from 1546 on
  'old-sao-domingos-church': { until: 1546, name: { en: 'Convent of São Domingos', pt: 'Convento de São Domingos', ru: 'Монастырь Сан-Домингуш' } },
  // the nuns went up to the new convent in 1677
  'santa-clara-velha': { until: 1677, name: { en: 'Convent of Santa Clara', pt: 'Convento de Santa Clara', ru: 'Монастырь Санта-Клара' } },
  // the bishop was put out in February 1912, the museum opened in it in October 1913
  'bishops-palace': { from: 1913, until: Infinity, name: { en: 'Machado de Castro Museum', pt: 'Museu Machado de Castro', ru: 'Музей Машаду де Каштру' } },
  // Anto is the poet António Nobre, who had a room in it in October 1890
  'anto': { until: 1890, name: { en: 'Tower of the Prior of Ameal', pt: 'Torre do Prior do Ameal', ru: 'Башня приора Амеала' } },

  // Streets and squares, by data/street-names.json
  // the name is on paper from 1349; two other names from 1886 to 1942
  'portagem': [
    { until: 1349, name: { en: 'The foot of the bridge', pt: 'Terreiro da ponte', ru: 'Площадка у моста' } },
    { until: 1798, name: { en: 'Portagem', pt: 'Portagem', ru: 'Портажен' } },
    { until: 1886, name: { en: 'Largo da Portagem', pt: 'Largo da Portagem', ru: 'Площадь Портажен' } },
    { until: 1910, name: { en: 'Largo do Príncipe D. Carlos', pt: 'Largo do Príncipe D. Carlos', ru: 'Площадь Принца Карлуша' } },
    { until: 1942, name: { en: 'Largo Miguel Bombarda', pt: 'Largo Miguel Bombarda', ru: 'Площадь Мигела Бомбарды' } },
  ],
  // Samson stood on its fountain from 1592; no name is known before 1557
  'praca-8-de-maio': [
    { until: 1557, name: { en: 'Before the monastery of Santa Cruz', pt: 'Em frente do Mosteiro de Santa Cruz', ru: 'Перед монастырём Санта-Круш' } },
    { until: 1700, name: { en: 'Terreiro de Santa Cruz', pt: 'Terreiro de Santa Cruz', ru: 'Площадь Санта-Круш' } },
    { until: 1811, name: { en: 'Praça de Sansão', pt: 'Praça de Sansão', ru: 'Площадь Самсона' } },
    { until: 1874, name: { en: 'Largo de Sansão', pt: 'Largo de Sansão', ru: 'Площадь Самсона' } },
  ],
  // the market came down here in 1391
  'praca-do-comercio': [
    { until: 1500, name: { en: 'Market square by São Bartolomeu', pt: 'Praça da feira, junto a São Bartolomeu', ru: 'Рыночная площадь у Сан-Бартоломеу' } },
    { until: 1874, name: { en: 'Praça de São Bartolomeu', pt: 'Praça de São Bartolomeu', ru: 'Площадь Сан-Бартоломеу' } },
  ],
  // Rua dos Francos 1223-1367, Calçada from 1392; its north part Rua de Coruche from 1204 till it was widened from 1858
  'rua-ferreira-borges': [
    { until: 1204, name: { en: 'Main street below the wall', pt: 'Rua principal, abaixo da muralha', ru: 'Главная улица под стеной' } },
    { until: 1392, name: { en: 'Rua dos Francos and Rua de Coruche', pt: 'Rua dos Francos e Rua de Coruche', ru: 'Улицы Франкуш и Коруше' } },
    { until: 1858, name: { en: 'Calçada and Rua de Coruche', pt: 'Calçada e Rua de Coruche', ru: 'Калсада и улица Коруше' } },
    { until: 1886, name: { en: 'Calçada and Rua Visconde da Luz', pt: 'Calçada e Rua Visconde da Luz', ru: 'Калсада и улица Висконде-да-Лус' } },
  ],
  // so called on paper from 1821; Pátio de Montarroio by a decision of the council from 1895 to 1965
  'patio-da-inquisicao': [
    { until: 1821, name: { en: 'Yard of the colleges and the Inquisition', pt: 'Pátio dos colégios e da Inquisição', ru: 'Двор коллегий и инквизиции' } },
    { until: 1895, name: { en: 'Pátio da Inquisição (colleges and the Inquisition)', pt: 'Pátio da Inquisição (colégios e Inquisição)', ru: 'Двор Инквизиции (коллегии и инквизиция)' } },
    { until: 1965, name: { en: 'Pátio de Montarroio, once the Inquisition’s', pt: 'Pátio de Montarroio, antigo Pátio da Inquisição', ru: 'Двор Монтаррою, бывший двор Инквизиции' } },
  ],
  'parque-manuel-braga': [
    { until: 1927, name: { en: 'Ínsua dos Bentos', pt: 'Ínsua dos Bentos', ru: 'Инсуа-душ-Бентуш, луг у реки' } },
    { until: 1955, name: { en: 'City park', pt: 'Parque da Cidade', ru: 'Городской парк' } },
  ],

  // Houses called after a street
  // the year of the new name is not known to us; it cannot be older than the revolution of 1820, which made the man known
  'casa-brasonada-rua-fernandes-tomas-46': { until: 1820, name: { en: 'House with the arms, Rua das Fangas', pt: 'Casa brasonada da Rua das Fangas', ru: 'Дом с гербом на улице Фангаш' } },
  'casa-do-largo-do-romal': { until: 1823, name: { en: 'House of the tiled Virgin, Terreiro do Romal', pt: 'Casa do painel do Terreiro do Romal', ru: 'Дом с изразцовой Богородицей на Террейру-ду-Ромал' } },
  'casa-do-painel-das-almas': { until: 1874, name: { en: 'House of the soul in flames, Praça de São Bartolomeu', pt: 'Casa do painel das almas, Praça de São Bartolomeu', ru: 'Дом с душой в огне, площадь Сан-Бартоломеу' } },
  'casa-dos-sete-vaos': { until: 1874, name: { en: 'House of the seven openings, Praça de São Bartolomeu', pt: 'Casa dos sete vãos, Praça de São Bartolomeu', ru: 'Дом в семь окон на площади Сан-Бартоломеу' } },
  'casa-da-rua-martins-de-carvalho-28': { until: 1888, name: { en: 'House in the rock, Rua das Figueirinhas', pt: 'Casa na rocha, Rua das Figueirinhas', ru: 'Домик в скале на улице Фигейриньяш' } },
  'casa-da-rua-martins-de-carvalho-46': { until: 1888, name: { en: 'Long house on the Rua das Figueirinhas', pt: 'Casa comprida da Rua das Figueirinhas', ru: 'Длинный дом на улице Фигейриньяш' } },
  // the plate of the ranges themselves follows the yard
  'inquisition-north': { from: 1895, until: 1965, name: { en: 'Pátio de Montarroio', pt: 'Pátio de Montarroio', ru: 'Двор Монтаррою' } },
  'casa-da-rua-pedro-rocha-27': { until: 1916, name: { en: 'House of five openings, Rua do Pátio da Inquisição', pt: 'Casa dos cinco vãos, Rua do Pátio da Inquisição', ru: 'Дом в пять окон у двора Инквизиции' } },
  'casa-do-patio-da-inquisicao-24': [
    { until: 1895, name: { en: 'Mansion in the Pátio da Inquisição', pt: 'Palacete do Pátio da Inquisição', ru: 'Особняк во дворе Инквизиции' } },
    { until: 1965, name: { en: 'Mansion in the Pátio de Montarroio', pt: 'Palacete do Pátio de Montarroio', ru: 'Особняк во дворе Монтаррою' } },
  ],
  // the year of the new name is not known to us
  'rua-joao-jacinto-23': { until: 1900, name: { en: 'House on the Rua da Esperança', pt: 'Casa da Rua da Esperança', ru: 'Дом на улице Эшперанса' } },
  // the old one only since the see moved in 1772
  'largo-da-se-velha-30': { until: 1772, name: { en: 'House in the cathedral yard', pt: 'Casa do Adro da Sé', ru: 'Дом на соборной площади' } },

  // Houses called after a later owner, tenant or use, by their cards (data/cards)
  // the chapter had it till about 1810, the club moved in in 1942
  'ateneu-de-coimbra': [
    { until: 1772, name: { en: 'House of the chapter by the cathedral', pt: 'Casa do Cabido, junto à Sé', ru: 'Дом капитула у собора' } },
    { until: 1810, name: { en: 'House of the chapter by the old cathedral', pt: 'Casa do Cabido, junto à Sé Velha', ru: 'Дом капитула у Старого собора' } },
    { until: 1942, name: { en: 'Old house by the old cathedral', pt: 'Casa antiga junto à Sé Velha', ru: 'Старинный дом у Старого собора' } },
  ],
  // the inn moved in in 1899
  'hotel-comercio': { until: 1899, name: { en: 'House at the corner of the square', pt: 'Casa da esquina da praça', ru: 'Угловой дом на площади' } },
  // the school opened in 1911
  'escola-do-moura': { until: 1911, name: { en: 'House by the old cathedral', pt: 'Casa junto à Sé Velha', ru: 'Дом у Старого собора' } },
  // the café opened in 1923
  'sao-joao-das-donas': { until: 1923, name: { en: 'Church of São João de Santa Cruz', pt: 'Igreja de São João de Santa Cruz', ru: 'Церковь Сан-Жуан-де-Санта-Круш' } },
  // a count’s palace from 1895, bought for the courts in 1928
  'palacio-da-justica': [
    { until: 1895, name: { en: 'College of São Tomás', pt: 'Colégio de São Tomás', ru: 'Коллегия Сан-Томаш' } },
    { until: 1928, name: { en: 'Palace of the count of Ameal', pt: 'Palacete Ameal', ru: 'Дворец графа Амеала' } },
  ],
  // the hospital opened in 1946
  'quinta-da-conraria': { until: 1946, name: { en: 'Quinta da Conraria', pt: 'Quinta da Conraria', ru: 'Кинта-да-Конрария' } },
  // built as a school for war orphans, given for a sanatorium in 1928-31, a general hospital from 1973
  'hospital-dos-covoes': [
    { until: 1928, name: { en: 'Pró-Pátria school, Quinta dos Vales', pt: 'Escola Pró-Pátria, na Quinta dos Vales', ru: 'Школа «Про-Патрия» в усадьбе Кинта-душ-Валеш' } },
    { until: 1973, name: { en: 'Sanatorium of the Portuguese Colony of Brazil', pt: 'Hospital-Sanatório da Colónia Portuguesa do Brasil', ru: 'Санаторий португальской колонии в Бразилии' } },
  ],
  // a gaol from 1856 to 1936
  'celeiro-de-santa-cruz': [
    { until: 1856, name: { en: 'Granary of Santa Cruz', pt: 'Celeiro de Santa Cruz', ru: 'Амбар Санта-Круш' } },
    { until: 1936, name: { en: 'Gaol of Santa Cruz', pt: 'Cadeia de Santa Cruz', ru: 'Тюрьма Санта-Круш' } },
  ],
  // its name of today is of the late 20th century, the year not known to us
  'refeitorio-de-santa-cruz': { until: 1975, name: { en: 'Refectory of Santa Cruz', pt: 'Refeitório de Santa Cruz', ru: 'Трапезная Санта-Круш' } },
  // the house of writing opened in 2010
  'casa-do-arco': { until: 2010, name: { en: 'House of the arch', pt: 'Casa do Arco', ru: 'Дом с аркой' } },
  // the dowry of the wife of Professor Costa Lobo in 1890
  'palacio-costa-lobo': [
    { until: 1870, name: { en: 'House of the Coutinhos', pt: 'Casa dos Coutinhos', ru: 'Дом Коутинью' } },
    { until: 1890, name: { en: 'House of José de Sousa Gonzaga', pt: 'Casa de José de Sousa Gonzaga', ru: 'Дом Жозе де Созы Гонзаги' } },
  ],
  // the Perestrelos are named in it in 1818, Professor Sacadura Botte in 1868
  'palacio-sacadura-botte': { until: 1868, name: { en: 'House of the Perestrelos', pt: 'Casa dos Perestrelos', ru: 'Дом Перештрелу' } },
  // he lived in it in 1891 and died there in 1893
  'casa-de-jose-falcao': { until: 1891, name: { en: 'House by the university', pt: 'Casa junto à Universidade', ru: 'Дом у университета' } },
  // he had a room in it in 1861; a known writer from 1878
  'casa-de-eca-de-queiros': { until: 1878, name: { en: 'House of the Dórias', pt: 'Casa dos Dórias', ru: 'Дом семьи Дориа' } },
  // so in two leases of 1867; opened again in 1915; the company is of 1965
  'ceramica-antiga': [
    { until: 1915, name: { en: 'Pottery by the oil press', pt: 'Fábrica do Lagar', ru: 'Гончарная мастерская у давильни' } },
    { until: 1965, name: { en: 'Pottery on the Terreiro da Erva', pt: 'Olaria do Terreiro da Erva', ru: 'Гончарная мастерская на Террейру-да-Эрва' } },
  ],
  // the nickname is the students’, who had rooms in it from 1913
  'colegio-de-sao-paulo-eremita': { until: 1913, name: { en: 'College of São Paulo Eremita', pt: 'Colégio de São Paulo Eremita', ru: 'Коллегия святого Павла Пустынника' } },
  // the prior of Ameal took it in the second half of the 15th century; Anto had a room in it in 1890
  'torre-de-anto': [
    { until: 1470, name: { en: 'Tower of the town wall', pt: 'Torre da muralha', ru: 'Башня городской стены' } },
    { until: 1890, name: { en: 'Tower of the Prior of Ameal', pt: 'Torre do Prior do Ameal', ru: 'Башня приора Амеала' } },
  ],
  // the old one only since the belfry over the valley, about 1530
  'torre-dos-sinos-velha': { until: 1530, name: { en: 'Bell tower of Santa Cruz', pt: 'Torre dos sinos de Santa Cruz', ru: 'Колокольня Санта-Круш' } },
  // the garden is the town’s since 1885
  'quinta-de-santa-cruz': { until: 1885, name: { en: 'Quinta de Santa Cruz', pt: 'Quinta de Santa Cruz', ru: 'Кинта-де-Санта-Круш' } },
  // the poets came in 1822
  'quinta-das-canas': { until: 1822, name: { en: 'Quinta das Canas', pt: 'Quinta das Canas', ru: 'Кинта-даш-Канаш' } },
  // the year of its other name is not known to us; the foundation is of 1958
  'solar-da-bencanta': { until: 1958, name: { en: 'Manor of Bencanta', pt: 'Solar da Bencanta', ru: 'Усадьба Бенканты' } },
  // one of its jars is dated 1652
  'casa-das-talhas': { until: 1652, name: { en: 'House of the corner windows', pt: 'Casa das janelas de canto', ru: 'Дом с угловыми окнами' } },
  // houses of the king’s marshal from 1390; the count’s in 1504
  'paco-do-conde': { until: 1504, name: { en: 'Houses of the marshal', pt: 'Casas do Marechal', ru: 'Дома маршала' } },
  'palacio-da-portela': { until: 1617, name: { en: 'Manor of Portela', pt: 'Paço da Portela', ru: 'Господский дом Портела' } },
  // the Donata is of the 19th century
  'estalagem-da-donata': { until: 1850, name: { en: 'The Painter’s inn', pt: 'Estalagem do Pintor', ru: 'Постоялый двор Художника' } },
  // the old one only since the line into the town, October 1885
  'estacao-velha': { until: 1885, name: { en: 'Coimbra station', pt: 'Estação de Coimbra', ru: 'Вокзал Коимбры' } },
  // the archive's and the photographers' name for the one of 1949
  'city-stadium': { from: 1949, until: 2003, name: { en: 'Municipal Stadium', pt: 'Estádio Municipal', ru: 'Муниципальный стадион' } },
  'quinta-do-loreto': { until: 1900, name: { en: 'House at Loreto', pt: 'Casa do Loreto', ru: 'Дом в Лорету' } },
};
export const nameThen = (id: string, year: number) => {
  const its = Object.hasOwn(THEN, id) ? [THEN[id]].flat() as readonly Then[] : [];
  return its.find((it) => year >= (it.from ?? -Infinity) && year < it.until)?.name;
};

/** How sure the river's banks are: from the surveys of 1873 on they are known, before that worked out from the levels on record since 1513, and guessed before those. */
export const riverTrust = (year: number): Trust => year >= 1873 ? 'known' : year >= 1500 ? 'restored' : 'guess';

/** One building, two entries: the king's palace stood inside the walls of the alcazaba and is its later state. Where the one has a plate, the other needs none. */
const UNDER: Record<string, readonly string[]> = { alcacova: ['royal-palace-first', 'royal-palace'] };
/** Does the plate of `id` give way, when all of `there` have theirs? */
export const givesWay = (id: string, there: ReadonlySet<string>) => UNDER[id]?.some((it) => there.has(it)) ?? false;
