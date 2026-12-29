// Keep photo paths, measurements and catalogue numbers in data.js.
(() => {
  function coin(name, reign, obverse, reverse, find, imageNote, catalog, captions) {
    return {name, reign, obverse, reverse, find, imageNote, catalog, captions};
  }

  const drawingEN = "Line drawing from Jorge de Alarcão’s book. The attribution is tentative and based on the legend. The drawings have no individual captions.";
  const unconfirmedEN = "The photograph shows a tremissis of the same king from Emerita (Mérida). The description refers to the Coimbra mint.";
  const sevilleEN = "At the entrance to the Machado de Castro Museum in Coimbra, 25 January 1934. Struck in Seville.";
  const cruzadoEN = king => coin("Cruzado", king, "Shield and legend.", "Cross.", "Shown for comparison.", null, "Cruzado of " + king);
  const en = {
    "irippo-as": coin("As of Irippo", "Octavian", "Head of Octavian facing right, IRIPPO and a laurel wreath.", "Seated woman holding a cornucopia and a pine cone.", "Cryptoporticus of Aeminium, excavations of 1992–1998."),
    "ebora-as": coin("As of Ebora", "Augustus", "Head of Augustus facing left, PERM CAES AVG.", "LIBERALITAS IVLIA EBOR in four lines within a wreath.", "Courtyard of the former Episcopal Palace, now the museum.", "The photographs show another coin of the same type. The Coimbra specimen is heavily worn."),
    "emerita-providentia": coin("As of Emerita with the altar of Providentia", "Tiberius, in memory of Augustus", "Radiate head of Augustus facing left, DIVVS AVGVSTVS PATER.", "Altar with the legend PROVIDENT.", "Couraça dos Apóstolos at the corner of Rua da Morgue, Coimbra."),
    "emerita-gate": coin("As of Emerita with city gates", "Tiberius", "Radiate head facing right. The legend has worn away.", "City gates.", "Courtyard of the Episcopal Palace.", "The legend on MNMC no. 11 is worn away. RPC I 32, specimen 4, shows a radiate head and city gates for comparison.", "Villaronga, p. 289 · Farrés 1865 or 1866 · MNMC cat. 11"),
    "calagurris-bull": coin("As of Calagurris with a bull", "Tiberius", "Laureate head of Tiberius facing right.", "Bull facing right and names of the duumvirs.", "The outer courtyard of the museum, once the forum square and later the churchyard of São João de Almedina.", "The coin is broken. The catalogue shows two views of the surviving fragment at different scales."),
    "emerita-denarius": coin("Denarius of Emerita", "Augustus", "Head of Augustus.", "Eight-pointed star, DIVVS IVLIVS.", "Shown for comparison. The Coimbra museum catalogue does not list this number."),
    "emerita-dupondius": coin("Dupondius of Emerita with city walls", "Tiberius", "Head.", "City walls and gates.", "A type from Emerita. No findspot is recorded for the museum’s dupondius, cat. 9."),
    "gordian-virtus": coin("Sestertius · VIRTVS AVG", "Gordian III", "Portrait of Gordian III.", "Mars with a branch, spear and shield, VIRTVS AVG.", "Found in 1935 during the demolition of the Santa Cruz tower."),
    "philip-annona": coin("Sestertius · ANNONA AVG", "Philip I", "Portrait of Philip I.", "Annona holding an ear of wheat, with a grain measure and cornucopia below.", "Cryptoporticus of the forum of Aeminium."),
    "philip-fides": coin("Sestertius · FIDES MILITVM", "Philip I", "Portrait of Philip I.", "Fides holding two standards, FIDES MILITVM.", "Findspot unknown."),
    "decius-pudicitia": coin("Sestertius · PVDICITIA AVG", "Herennia Etruscilla under Trajan Decius", "Diademed bust of Herennia Etruscilla facing right.", "Seated Pudicitia lifting her veil and holding a sceptre.", "Cryptoporticus of the forum of Aeminium."),
    "gallienus-pax": coin("Antoninianus · PAX AVG", "Gallienus", "Radiate portrait of Gallienus.", "Pax with an olive branch and sceptre, PAX AVG.", "Findspot unknown."),
    "gallienus-virtus": coin("Antoninianus · VIRTVS AVG", "Gallienus", "Radiate portrait of Gallienus.", "Mars with a globe and spear, VIRTVS AVG.", "Findspot unknown."),
    "claudius-consecratio": coin("Posthumous antoninianus · CONSECRATIO", "After Claudius II", "Radiate head of Claudius II.", "Altar or eagle, CONSECRATIO.", "Third-century type with no confirmed local connection.", "Two variants of the posthumous issue. The first reverse shows an altar, the second an eagle.", "Posthumous issue", ["Altar","Eagle"]),
    "gloria-exercitus": coin("Nummus · GLORIA EXERCITVS", "Constantinian dynasty", "Portrait of the emperor.", "Two soldiers with standards.", "Shown for comparison. The museum holds many fourth-century coins, some illegible.", null, "Fourth-century type"),
    "vis-reccared": coin("Tremissis of Iminio", "Reccared I", "Bust and name of the king.", "Portrait and legend naming the mint of Iminio.", "Struck at Iminio.", drawingEN),
    "vis-liuwa": coin("Tremissis of Iminio", "Liuva II", "Bust with the king’s name in the legend.", "Portrait and name of the mint.", "Struck at Iminio.", unconfirmedEN),
    "vis-sisebut": coin("Tremissis of Iminio", "Sisebut", "Bust.", "Portrait and name of the mint.", "Struck at Iminio.", drawingEN),
    "vis-chintila": coin("Tremissis of Eminio", "Chintila", "Bust.", "Portrait and name of the mint.", "Struck at Eminio.", unconfirmedEN),
    "vis-emerita": coin("Tremissis of Emerita", "Reccared I", "Portrait of the king.", "Portrait and name of the mint.", "An example from the nearby Visigothic mint of Emerita, outside Coimbra.", null, "Emerita mint type"),
    "fals-dependent": coin("Fals with a star", "Dependent emirate", "Star within a dotted circle and part of the shahada. The catalogue gives a tentative count of the points.", "The words “in al-Andalus” inside a circle.", "Findspot unknown."),
    "dirham-222": coin("Dirham of AH 222", "Abd al-Rahman II", "Shahada with the year and al-Andalus around the edge.", "Religious inscription.", "Findspot unknown."),
    "almoravid-519": coin("Seville dinar of AH 519", "Ali ibn Yusuf", "Name of Ali ibn Yusuf and a religious inscription.", "Imam Abd Allah, the name Yashir and the Seville mint.", sevilleEN),
    "almoravid-522": coin("Seville dinar of AH 522", "Ali ibn Yusuf", "Names of Ali and his heir, the emir Sir.", "Seville mint, AH 522.", sevilleEN),
    "almohad-mahdi": coin("Square dirham", "Almohads, in the name of the Mahdi", "There is no god but God alone.", "God is our Lord, Muhammad our prophet and the Mahdi our imam.", "Galleries of the cryptoporticus, January 1968."),
    "almohad-musa": coin("Square dirham of the emir of the Algarve", "Musa ibn Mahfuz", "Almohad inscription.", "Name of Musa ibn Mahfuz.", "Galleries of the cryptoporticus, September 1969."),
    "afonso-henriques-dinheiro": coin("Dinheiro with a star", "Afonso Henriques", "Two triangles and a five-pointed star.", "Latin cross between alpha and omega, REX POR.", "Cryptoporticus, gallery G."),
    "afonso-henriques-mealha": coin("Mealha with a crozier", "Afonso Henriques", "Crozier.", "Equal-armed cross within a circle, with two dots.", "Excavations in the museum’s stone store in 1993."),
    "sancho-i-dinheiro": coin("Dinheiro with five shields", "Sancho I", "Five triangular shields.", "Cross with a nail in each quarter.", "Cryptoporticus, 1993.", "This photograph shows another variety of Sancho I’s dinheiro (AG S1 02.02) with four shields. MNMC no. 469 has five."),
    "sancho-i-mealha": coin("Mealha with a shield between swords", "Sancho I", "Cross within a circle, REX SANCIO.", "Shield with five dots between two swords, PORTVGALIS.", "Findspot unknown. Similar mealhas were found in the churchyard of São João de Almedina."),
    "afonso-ii-dinheiro": coin("Dinheiro with a cross and shield", "Afonso II", "Cross within a circle, with dots in the quarters.", "Shield with a dot between two triangles, PORTVGALIE.", "Courtyard of the Episcopal Palace."),
    "sancho-ii-floreada": coin("Dinheiro with a long floriated cross", "Sancho II", "Shield with dots arranged in a cross.", "Long floriated cross dividing the legend, with stars and dots.", "Cryptoporticus.", "The photograph shows a similar coin, no. 483. The catalogue has no photograph of the coin described here, no. 482."),
    "afonso-iii-quinas": coin("Dinheiro with five shields in a cross", "Afonso III", "Cross, stars and crescents.", "The shields divide the legend PORTVGAL.", "Cryptoporticus."),
    "afonso-iii-morabitino": coin("Morabitino", "Afonso III", "King on horseback.", "Shield.", "Shown for comparison. No local connection has been established.", null, "Morabitino of Afonso III"),
    "fernando-pilart": coin("Crowned pilarte", "Fernando I", "Crown above the letter P, the mint mark of Porto.", "Shields divide the circular legend.", "No. 535 was found in the cryptoporticus of Aeminium. The findspot of no. 536 is unknown.", "Measurements are for no. 535. The second coin, no. 536 (MNMC 13498), measures 19 mm and weighs 1.27 g.", "MNMC cat. 535 and 536", ["No. 535","No. 536"]),
    "joao-i-real": coin("Real", "João I", "The photograph shows the side with the crown.", "The other side is not pictured.", "Shown for comparison.", null, "Real of João I"),
    "afonso-v-ceitil": coin("Ceitil", "Afonso V", "Castle.", "Shield.", "A coin of the same type found in Britain. The Coimbra museum holds 452 ceitis.", null, "Costa Magro, ceitil groups"),
    "afonso-v-cruzado": cruzadoEN("Afonso V"),
    "manuel-moeda": coin("Gold coin of Manuel I", "Manuel I", "Crowned shield and the legend of Manuel I.", "Cross within a circular legend.", "Shown for comparison. Many of the museum’s coins of Manuel I came from a refuse deposit dating to 1585–1592.", null, "Gold coin of Manuel I"),
    "joao-iii-cruzado": cruzadoEN("João III"),
    "sebastiao-cruzado": cruzadoEN("Sebastião")
  };

  const drawingPT = "Desenho do livro de Jorge de Alarcão. A atribuição é provisória e baseia-se na inscrição da moeda. Os desenhos não têm legendas individuais.";
  const unconfirmedPT = "A fotografia mostra um tremisse do mesmo rei cunhado em Emerita (Mérida). A descrição refere-se à oficina de Coimbra.";
  const sevillePT = "À entrada do Museu Machado de Castro, em Coimbra, a 25 de janeiro de 1934. Cunhado em Sevilha.";
  const cruzadoPT = king => coin("Cruzado", king, "Escudo e legenda.", "Cruz.", "Exemplar para comparação.", null, "Cruzado de " + king);
  const pt = {
    "irippo-as": coin("Asse de Irippo", "Octávio", "Cabeça de Octávio à direita, legenda IRIPPO e coroa de louros.", "Figura feminina sentada com cornucópia e pinha.", "Criptopórtico de Aeminium, escavações de 1992–1998."),
    "ebora-as": coin("Asse de Ebora", "Augusto", "Cabeça de Augusto à esquerda, PERM CAES AVG.", "LIBERALITAS IVLIA EBOR em quatro linhas dentro de uma coroa de louros.", "Pátio do antigo Paço Episcopal, hoje museu.", "As fotografias mostram outro exemplar do mesmo tipo. A moeda de Coimbra está muito gasta."),
    "emerita-providentia": coin("Asse de Emerita com a ara de Providentia", "Tibério, em memória de Augusto", "Cabeça radiada de Augusto à esquerda, DIVVS AVGVSTVS PATER.", "Ara com a legenda PROVIDENT.", "Couraça dos Apóstolos, à esquina com a Rua da Morgue, Coimbra."),
    "emerita-gate": coin("Asse de Emerita com as portas da cidade", "Tibério", "Cabeça radiada à direita. Legenda ilegível por desgaste.", "Portas da cidade.", "Pátio do Paço Episcopal.", "A legenda do n.º 11 do MNMC está ilegível. Para comparação, o exemplar 4 de RPC I 32 apresenta cabeça radiada e portas da cidade.", "Villaronga, p. 289 · Farrés 1865 ou 1866 · MNMC cat. 11"),
    "calagurris-bull": coin("Asse de Calagurris com touro", "Tibério", "Cabeça laureada de Tibério à direita.", "Touro à direita e nomes dos duúnviros.", "Pátio exterior do museu, antiga praça do fórum e depois adro de São João de Almedina.", "Moeda partida. O catálogo apresenta duas vistas do fragmento conservado, a escalas diferentes."),
    "emerita-denarius": coin("Denário de Emerita", "Augusto", "Cabeça de Augusto.", "Estrela de oito pontas, DIVVS IVLIVS.", "Exemplar para comparação. Este número não consta do catálogo do museu de Coimbra."),
    "emerita-dupondius": coin("Dupôndio de Emerita com muralha", "Tibério", "Cabeça.", "Muralha e portas da cidade.", "Tipo de Emerita. O catálogo não indica a proveniência do dupôndio n.º 9 do museu."),
    "gordian-virtus": coin("Sestércio · VIRTVS AVG", "Gordiano III", "Retrato de Gordiano III.", "Marte com ramo, lança e escudo, VIRTVS AVG.", "Encontrado em 1935 durante a demolição da torre de Santa Cruz."),
    "philip-annona": coin("Sestércio · ANNONA AVG", "Filipe I", "Retrato de Filipe I.", "Anona com uma espiga de trigo. Em baixo, um módio e uma cornucópia.", "Criptopórtico do fórum de Aeminium."),
    "philip-fides": coin("Sestércio · FIDES MILITVM", "Filipe I", "Retrato de Filipe I.", "Fides com dois estandartes, FIDES MILITVM.", "Sem indicação de proveniência."),
    "decius-pudicitia": coin("Sestércio · PVDICITIA AVG", "Herénia Etruscila no reinado de Trajano Décio", "Busto de Herénia Etruscila à direita, com diadema.", "Pudicitia sentada, levantando o véu e segurando um cetro.", "Criptopórtico do fórum de Aeminium."),
    "gallienus-pax": coin("Antoniniano · PAX AVG", "Galieno", "Retrato radiado de Galieno.", "Paz com ramo de oliveira e cetro, PAX AVG.", "Sem indicação de proveniência."),
    "gallienus-virtus": coin("Antoniniano · VIRTVS AVG", "Galieno", "Retrato radiado de Galieno.", "Marte com globo e lança, VIRTVS AVG.", "Sem indicação de proveniência."),
    "claudius-consecratio": coin("Antoniniano póstumo · CONSECRATIO", "Após Cláudio II", "Cabeça radiada de Cláudio II.", "Ara ou águia, CONSECRATIO.", "Tipo do século III sem ligação confirmada a Coimbra.", "Duas variantes da emissão póstuma. No primeiro reverso vê-se uma ara e no segundo uma águia.", "Emissão póstuma", ["Ara","Águia"]),
    "gloria-exercitus": coin("Nummus · GLORIA EXERCITVS", "Dinastia de Constantino", "Retrato do imperador.", "Dois soldados e estandartes.", "Exemplar para comparação. O museu conserva muitas moedas do século IV, algumas ilegíveis.", null, "Tipo do século IV"),
    "vis-reccared": coin("Tremisse de Iminio", "Recaredo I", "Busto e nome do rei.", "Retrato e legenda com o nome da oficina monetária de Iminio.", "Cunhado em Iminio.", drawingPT),
    "vis-liuwa": coin("Tremisse de Iminio", "Liúva II", "Busto e legenda com o nome do rei.", "Retrato e nome da oficina monetária.", "Cunhado em Iminio.", unconfirmedPT),
    "vis-sisebut": coin("Tremisse de Iminio", "Sisebuto", "Busto.", "Retrato e nome da oficina monetária.", "Cunhado em Iminio.", drawingPT),
    "vis-chintila": coin("Tremisse de Eminio", "Chintila", "Busto.", "Retrato e nome da oficina monetária.", "Cunhado em Eminio.", unconfirmedPT),
    "vis-emerita": coin("Tremisse de Emerita", "Recaredo I", "Retrato do rei.", "Retrato e nome da oficina monetária.", "Exemplar de uma oficina visigótica próxima, a de Emerita, fora de Coimbra.", null, "Tipo da oficina de Emerita"),
    "fals-dependent": coin("Fals com estrela", "Emirado dependente", "Estrela dentro de um círculo ponteado e parte da profissão de fé islâmica. O catálogo deixa em aberto o número de pontas.", "Dentro do círculo lê-se «no al-Andalus».", "Sem indicação de proveniência."),
    "dirham-222": coin("Dirham de 222 da Hégira", "Abd al-Rahman II", "Profissão de fé islâmica. Na orla, o ano e al-Andalus.", "Legenda religiosa.", "Sem indicação de proveniência."),
    "almoravid-519": coin("Dinar de Sevilha de 519 da Hégira", "Ali ibn Yusuf", "Nome de Ali ibn Yusuf e legenda religiosa.", "Imã Abd Allah, nome de Yashir e oficina de Sevilha.", sevillePT),
    "almoravid-522": coin("Dinar de Sevilha de 522 da Hégira", "Ali ibn Yusuf", "Nomes de Ali e do herdeiro, o emir Sir.", "Cunhado em Sevilha no ano 522.", sevillePT),
    "almohad-mahdi": coin("Dirham quadrado", "Almóadas, em nome do Mahdi", "Não há outra divindade além de Deus.", "Deus é o nosso Senhor, Maomé o nosso profeta e o Mahdi o nosso imã.", "Galerias do criptopórtico, janeiro de 1968."),
    "almohad-musa": coin("Dirham quadrado do emir do Algarve", "Musa ibn Mahfuz", "Legenda almóada.", "Nome de Musa ibn Mahfuz.", "Galerias do criptopórtico, setembro de 1969."),
    "afonso-henriques-dinheiro": coin("Dinheiro com estrela", "Afonso Henriques", "Dois triângulos e uma estrela de cinco pontas.", "Cruz latina entre o alfa e o ómega, REX POR.", "Criptopórtico, galeria G."),
    "afonso-henriques-mealha": coin("Mealha com báculo", "Afonso Henriques", "Báculo.", "Cruz de braços iguais dentro de um círculo, com dois pontos.", "Escavações de 1993 na sala da reserva de pedra do museu."),
    "sancho-i-dinheiro": coin("Dinheiro com cinco escudetes", "Sancho I", "Cinco escudetes triangulares.", "Cruz cantonada por quatro cravos.", "Criptopórtico, 1993.", "A fotografia mostra outra variante do dinheiro de D. Sancho I (AG S1 02.02), com quatro escudetes. O n.º 469 do MNMC tem cinco."),
    "sancho-i-mealha": coin("Mealha com escudo entre espadas", "Sancho I", "Cruz dentro de um círculo, REX SANCIO.", "Escudo com cinco pontos entre duas espadas, PORTVGALIS.", "Sem indicação de proveniência. Encontraram-se mealhas semelhantes no adro de São João de Almedina."),
    "afonso-ii-dinheiro": coin("Dinheiro com cruz e escudo", "Afonso II", "Cruz dentro de um círculo, cantonada por pontos.", "Escudo com um ponto entre dois triângulos, PORTVGALIE.", "Pátio do Paço Episcopal."),
    "sancho-ii-floreada": coin("Dinheiro com cruz longa floreada", "Sancho II", "Escudo com pontos em cruz.", "Cruz longa floreada a cortar a legenda, com estrelas e pontos.", "Criptopórtico.", "A fotografia mostra um exemplar semelhante, o n.º 483. O catálogo não inclui fotografia da moeda aqui descrita, o n.º 482."),
    "afonso-iii-quinas": coin("Dinheiro com quinas em cruz", "Afonso III", "Cruz, estrelas e crescentes.", "Quinas a cortar a legenda PORTVGAL.", "Criptopórtico."),
    "afonso-iii-morabitino": coin("Morabitino", "Afonso III", "Rei a cavalo.", "Escudo.", "Exemplar para comparação. Não há ligação confirmada a Coimbra.", null, "Morabitino de Afonso III"),
    "fernando-pilart": coin("Pilarte coroado", "Fernando I", "Coroa sobre a letra P, marca da oficina do Porto.", "Escudetes a cortar a legenda circular.", "O n.º 535 foi encontrado no criptopórtico de Aeminium. Desconhece-se a proveniência do n.º 536.", "As medidas referem-se ao n.º 535. O segundo exemplar, n.º 536 (MNMC 13498), tem 19 mm de diâmetro e pesa 1,27 g.", "MNMC cat. 535 e 536", ["N.º 535","N.º 536"]),
    "joao-i-real": coin("Real", "João I", "A fotografia mostra a face com a coroa.", "A outra face não está fotografada.", "Exemplar para comparação.", null, "Real de João I"),
    "afonso-v-ceitil": coin("Ceitil", "Afonso V", "Castelo.", "Escudo.", "Exemplar do mesmo tipo encontrado na Grã-Bretanha. O museu de Coimbra conserva 452 ceitis.", null, "Costa Magro, grupos de ceitis"),
    "afonso-v-cruzado": cruzadoPT("Afonso V"),
    "manuel-moeda": coin("Moeda de ouro de Manuel I", "Manuel I", "Escudo coroado e legenda de Manuel I.", "Cruz dentro de uma legenda circular.", "Exemplar para comparação. Muitas moedas de Manuel I conservadas no museu provêm de uma lixeira de 1585–1592.", null, "Moeda de ouro de Manuel I"),
    "joao-iii-cruzado": cruzadoPT("João III"),
    "sebastiao-cruzado": cruzadoPT("Sebastião")
  };

  window.coinTranslations = {en, pt};
})();
