(() => {
  // The three columns follow the order of the language switcher.
  const labels = {
    title: ["Монеты Коимбры", "Coins of Coimbra", "Moedas de Coimbra"],
    museumTitle: ["Виртуальный музей","Virtual museum","Museu virtual"],
    city: ["Коимбра","Coimbra","Coimbra"],
    navigation: ["Навигация по музею","Museum navigation","Navegação do museu"],
    language: ["Язык","Language","Idioma"],
    atlas: ["Атлас источников","Source atlas","Atlas de fontes"],
    log: ["Журнал","Source log","Registo"],
    journal: ["Журнал источников","Source log","Registo de fontes"],
    saved: ["Избранное","Favourites","Favoritos"],
    save: ["В избранное","Add to favourites","Adicionar aos favoritos"],
    unsave: ["Убрать из избранного","Remove from favourites","Remover dos favoritos"],
    collection: ["Нумизматическая коллекция","Numismatic collection","Coleção numismática"],
    range: ["I в. до н. э. — XVI в.","1st c. BC – 16th c. AD","Séc. I a.C. – séc. XVI"],
    coinCount: [{one:"тип монет",few:"типа монет",many:"типов монет"},{one:"coin type",other:"coin types"},{one:"tipo de moeda",other:"tipos de moedas"}],
    periodCount: [{one:"эпоха",few:"эпохи",many:"эпох"},{one:"period",other:"periods"},{one:"época",other:"épocas"}],
    about: ["О коллекции","About the collection","Sobre a coleção"],
    cover: ["Рассмотреть крузаду Жуана III","View the cruzado of João III","Ver o cruzado de João III"],
    caption: ["Крузаду · Жуан III","Cruzado · João III","Cruzado · João III"],
    search: ["Поиск по коллекции","Search the collection","Pesquisar na coleção"],
    hint: ["Монета, правитель, легенда…","Coin, ruler, legend…","Moeda, soberano, legenda…"],
    periods: ["Эпохи","Periods","Épocas"],
    allPeriods: ["Все эпохи","All periods","Todas"],
    metal: ["Металл","Metal","Metal"],
    allMetals: ["Все металлы","All metals","Metais"],
    metals: [
      {"медь":"Медь","биллон":"Биллон","золото":"Золото","серебро":"Серебро"},
      {"медь":"Copper","биллон":"Billon","золото":"Gold","серебро":"Silver"},
      {"медь":"Cobre","биллон":"Bolhão","золото":"Ouro","серебро":"Prata"}
    ],
    image: ["Иллюстрация","Illustration","Ilustração"],
    choices: [
      {"":"Все карточки",shown:"С изображением",museum:"Из музея",example:"Аналоги",drawing:"Прориси",none:"Без снимка"},
      {"":"All entries",shown:"With image",museum:"Museum coins",example:"Comparisons",drawing:"Drawings",none:"No image"},
      {"":"Todas as fichas",shown:"Com imagem",museum:"Do museu",example:"Comparações",drawing:"Desenhos",none:"Sem imagem"}
    ],
    kinds: [
      {museum:"Музейный экземпляр",drawing:"Прорись",example:"Аналог",none:"По описанию"},
      {museum:"Museum specimen",drawing:"Line drawing",example:"For comparison",none:"Description only"},
      {museum:"Exemplar do museu",drawing:"Desenho",example:"Para comparação",none:"Só descrição"}
    ],
    view: ["Вид коллекции","Collection view","Vista da coleção"],
    grid: ["Витрина","Gallery","Galeria"],
    list: ["Список","List","Lista"],
    results: [(n,m) => "Показано "+n+" из "+m, (n,m) => "Showing "+n+" of "+m, (n,m) => n+" de "+m+" fichas"],
    reset: ["Сбросить фильтры","Clear filters","Limpar filtros"],
    empty: ["Монеты не найдены","No coins found","Nenhuma moeda encontrada"],
    emptyHint: ["Попробуйте другое название или сбросьте фильтры.","Try another name or clear the filters.","Experimente outro nome ou limpe os filtros."],
    bookmarkHint: ["Нажмите на закладку в карточке, чтобы сохранить монету.","Use the bookmark on a card to save a coin.","Selecione o marcador na ficha para guardar uma moeda."],
    missing: ["Только описание","Description only","Só descrição"],
    failed: ["Снимок недоступен","Image unavailable","Imagem indisponível"],
    variants: ["2 варианта","2 variants","2 variantes"],
    previous: ["Предыдущая монета","Previous coin","Moeda anterior"],
    next: ["Следующая монета","Next coin","Moeda seguinte"],
    close: ["Закрыть","Close","Fechar"],
    zoomIn: ["Увеличить","Zoom in","Ampliar"],
    zoomOut: ["Уменьшить","Zoom out","Reduzir"],
    photo: ["Снимок","Photo","Fotografia"],
    original: ["Открыть оригинал","Open original","Abrir original"],
    drawing: ["Открыть рисунок целиком","Open full drawing","Abrir desenho completo"],
    unit: [["мм","г"],["mm","g"],["mm","g"]],
    period: ["Эпоха","Period","Época"],
    obverse: ["Аверс","Obverse","Anverso"],
    reverse: ["Реверс","Reverse","Reverso"],
    context: ["Контекст","Context","Contexto"],
    catalogue: ["Каталог","Catalogue","Catálogo"],
    mnmc: ["Каталог MNMC","MNMC catalogue","Catálogo do MNMC"],
    second: ["Второй экземпляр","Second specimen","Segundo exemplar"],
    emerita: ["Аналог · Эмерита","For comparison · Emerita","Para comparação · Emerita"],
    variant: ["Другая разновидность","Different variety","Outra variante"],
    figure: ["Ж. де Аларкан · PDF 71, рис. 37","J. de Alarcão · PDF 71, fig. 37","J. de Alarcão · PDF 71, fig. 37"],
    sources: ["О коллекции и источниках","Collection and sources","Coleção e fontes"],
    top: ["Наверх ↑","Back to top ↑","Voltar ao topo ↑"],
    note: [window.coinStand.note,
      "The collection is arranged by coin type, without separate entries for each year of issue. It includes local finds, coins minted in Coimbra and examples for comparison. Images are not to scale.",
      "A coleção está organizada por tipo de moeda, sem distinguir os anos de emissão. Reúne achados locais, moedas cunhadas em Coimbra e exemplares para comparação. As imagens não estão à escala."],
    book: [
      'Основной источник — <a>каталог Национального музея Машаду де Каштру</a> (MNMC, 2021). В карточках приведены инвентарные номера, масса и размеры описанных экземпляров.',
      'The main source is the <a>catalogue of the Machado de Castro National Museum</a> (MNMC, 2021). Entries give inventory numbers, weights and dimensions for the coins described.',
      'A principal fonte é o <a>catálogo do Museu Nacional de Machado de Castro</a> (MNMC, 2021). As fichas indicam o número de inventário, o peso e as dimensões dos exemplares descritos.'],
    comparison: [
      'Пометка «Аналог» означает, что на фото другой экземпляр. Прориси взяты из <a>книги Жорже де Аларкана</a>. Атрибуции рисунков предварительные.',
      '“For comparison” means that the photograph shows a different specimen. The drawings come from <a>Jorge de Alarcão’s book</a>. Their attributions are tentative.',
      'A indicação «Para comparação» significa que a fotografia mostra outro exemplar. Os desenhos provêm do <a>livro de Jorge de Alarcão</a>. As atribuições são provisórias.'],
    inventory: [
      "В общем каталоге музея Фигейры 1905 года есть отсылка к отдельной описи монет. Этой описи в нашей библиотеке пока нет.",
      "The Figueira museum’s 1905 general catalogue refers to a separate coin inventory. Our library does not yet hold a copy.",
      "O catálogo geral do museu da Figueira de 1905 remete para um inventário de moedas que ainda não consta da nossa biblioteca."],
    credits: ["Источники иллюстраций указаны в карточках.","Each entry lists its image sources.","As fontes das imagens constam das respetivas fichas."]
  };

  const periods = {
    en: {
      rome: ["Rome","Roman Aeminium","1st c. BC – 5th c. AD"],
      visigoth: ["Visigoths","Visigothic Iminio","6th–7th centuries"],
      islam: ["Al-Andalus","Al-Andalus and Qulumriya","8th–13th centuries"],
      portugal: ["Kingdom","Kingdom of Portugal","12th–16th centuries"]
    },
    pt: {
      rome: ["Roma","Aeminium romana","Séc. I a.C. – séc. V"],
      visigoth: ["Visigodos","Iminio visigótico","Sécs. VI–VII"],
      islam: ["Al-Andalus","Al-Andalus e Qulumriya","Sécs. VIII–XIII"],
      portugal: ["Reino","Reino de Portugal","Sécs. XII–XVI"]
    }
  };

  window.coinLanguages = {};
  ["ru","en","pt"].forEach((lang,i) => {
    const ui = Object.fromEntries(Object.entries(labels).map(([key,row]) => [key,row[i]]));
    const groups = window.coinStand.periods.map(p => {
      if (lang === "ru") return p;
      const [short,title,years] = periods[lang][p.id];
      return {id:p.id,short,title,years};
    });
    const types = window.coinStand.types.map(t => {
      if (lang === "ru") return t;
      const translated = window.coinTranslations[lang][t.id];
      const catalog = translated.catalog || t.catalog.replace("кат.", "cat.").replace("№", lang === "en" ? "no." : "n.º");
      const decimal = value => lang === "en" && typeof value === "string" ? value.replace(",",".") : value;
      return {...t, ...translated, catalog, size: decimal(t.size), weight: decimal(t.weight)};
    });
    window.coinLanguages[lang] = {ui, periods:groups, types};
  });
})();
