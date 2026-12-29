# Для Кодекса: занести в каталог остальные страницы Лоурейру

**СДЕЛАНО 26.12.2026, 17:10** сессией «Названия улиц на карте» по просьбе хозяина: 67 строк дописаны в `sites/catalog/loureiro.txt`, каталог пересобран (build, crosswalk, publish, links), `check.py --hash` проходит. Второй раз строки не добавлять. Ниже задание, как оно было.

Хозяин 26.12.2026 просит, чтобы вся папка `sites/architecture/toponimia` была в каталоге.

**Как есть.** В папке 107 фотографий: 18 с указателями и 89 со страницами статей. В `sites/catalog/LOUREIRO.md`, раздел «Сфотографированные страницы статей», стоят только первые 22. Остальные 67 (сняты в 12:38–13:10) есть в `files.tsv`, но не описаны и по словам не ищутся. Раздел строит `sites/catalog/build.py` из `sites/catalog/loureiro.txt`, а в нём этих страниц нет.

**Что сделать.**
1. Дописать строки ниже в конец `sites/catalog/loureiro.txt` (том, время снимка, страницы, поисковые слова). Слова взяты из [paginas.txt](../../architecture/toponimia/paginas.txt); при желании поправить и дополнить.
2. Пересобрать каталог обычными командами из `sites/CATALOG.md` и проверить, что в разделе стало 89 страниц и ссылки открываются.
3. Не переименовывать больше снимки без правки `paginas.txt`: там они названы по времени съёмки (`20261226_ЧЧММСС`), это же время стоит в конце нынешних имён файлов.

**Где что уже выписано.** Названия улиц: `data/street-names.json` (источник `loureiro`). Факты о постройках: `sites/coimbra-timeline/newdocs/loureiro.md`. Эти файлы ведут другие сессии.

```text
II|123813|404–405|Romal, Rua Rosa Falcão, Rossio de Santa Clara
II|123850|406–407|Rossio de Santa Clara
II|123900|408–409|Rossio de Santa Clara
II|123909|410–411|Rossio de Santa Clara
II|123918|412–413|Rossio de Santa Clara, Avenida Sá da Bandeira
II|123929|414–415|Avenida Sá da Bandeira
II|123936|416–417|Avenida Sá da Bandeira, Avenida de Santa Cruz
II|123944|418–419|Avenida Sá da Bandeira, Rua de Saragoça
II|124021|380|Largo da Portagem
II|124037|381|Largo da Portagem
II|124052|382–383|Largo da Portagem (pillory, chapel)
II|124111|384|Largo da Portagem
II|124119|385|Largo da Portagem (Rua Nova da Rainha)
II|124128|386–387|Largo da Portagem
II|124139|388–389|Largo da Portagem (Príncipe D. Carlos)
II|124152|390–391|Largo da Portagem (Miguel Bombarda)
II|124159|392–393|Largo da Portagem (chapel, prison)
II|124207|394–395|prison, Quinta de Santa Cruz
II|124218|396–397|Quinta de Santa Cruz
II|124227|398–399|Quinta de Santa Cruz, Praça da República
II|124237|400–401|Quinta de Santa Cruz, Ribeira
II|124314|280–281|Rua de Tomar, Torre de D. Joana, Rua da Traição
I|124422|400|Guarda Inglesa, Rua Guerra Junqueiro
I|124446|266–267|Rua do Cotovelo, Couraça da Estrela
I|124452|268–269|Couraça da Estrela
I|124458|270–271|Couraça da Estrela, Rua dos Coutinhos
I|124506|272|Rua dos Coutinhos, photos (Cozinhas, Condeixeiras)
I|124529|273|Rua dos Coutinhos
I|124536|274–275|Rua dos Coutinhos
I|124542|276–277|Rua dos Coutinhos, Arco do Deão Velho, Arco de D. Filipa
I|124550|278–279|Rua dos Coutinhos, Rua das Cozinhas, Beco de Cristóvão Monteiro, Rua do Crucifixo
I|124558|280–281|Rua da Cruz, Beco das Cruzes
I|124632|112–113|Arco das Pedras, Arco de Almedina
I|124639|114–115|Arco de Almedina (gate)
I|124654|116–117|Arco de Almedina (tower)
I|124702|118–119|Arco de Almedina
I|124709|120–121|Arco de Almedina
I|124715|122–123|Arco de Almedina (Arco da Constituição)
I|124722|124–125|Arco de Almedina
I|124737|126–127|Arco de Almedina, Arco Pequeno
I|124743|128–129|Arco Pequeno
I|124749|130–131|Arco Pequeno, Arco de Santiago, Largo de Almedina
I|124757|132–133|Largo and Arco de Almedina
I|124804|134–135|Largo and Arco de Almedina, Arco de Jorge Vaz
I|124812|136–137|Arco de Jorge Vaz, Arco do Figueiredo, Rua do Arco do Ivo
I|124820|138–139|Rua do Arco do Ivo, Arco do Monte, Arco Pintado
I|124831|140–141|Arco Pintado, Arco Romano, Arcos do Jardim
I|124837|142–143|Arcos do Jardim (aqueduct)
I|124845|144|Arcos do Jardim, portrait of António Nobre
I|124853|145|Arcos do Jardim (inscription)
I|124902|146–147|Arcos do Jardim
I|124909|148–149|Arcos do Jardim
I|124918|150–151|Arcos do Jardim, Areal, Caminho do Areeiro, Arrabalde
I|130355|368|Travessa de José António de Oliveira, Figueiral, Rua das Figueiras, Rua da Figueira Velha, Colégio de Santo António da Pedreira, Rua Dr. Guilherme Moreira
I|130826|64–65|Rua da Alegria, Arco da Alegria (Nossa Senhora da Alegria)
I|130831|66–67|Arco da Alegria (pulled down 1842, both inscriptions of 1720), Via Longa, Genicoca
I|130837|68–69|Rua da Alegria (plan of 1845, Porto dos Bentos), Rua Alexandre Herculano
I|130841|70–71|Rua Alexandre Herculano, Alfur, Algeara (vineyards, olives), Algezaria
II|130907|172–173|Rua Nova, Travessa da Rua Nova, Rua Nova da Rainha
II|130918|174–175|Rua Nova da Rainha, Rua Nova de El-Rei (São Sebastião), Beco do Observatório
II|130932|270–271|Largo de São Sebastião, Rua de São Tomé, Rua do Sargento-Mor, Seguim
II|130946|272|Largo da Sé Velha, old drawing of Praça de Sansão with Rua de Coruche and Rua dos Sapateiros
II|130955|273|Largo da Sé Velha (council's house of audience, 1498)
II|131007|274–275|Largo da Sé Velha, Avenida Sidónio Pais, Rua Simão de Évora, Rua de Simão Rangel
II|131024|282–283|Rua do Arco da Traição, Rua da Travessa, Largo do Trovão, Vacariça, Vale Cabreira
II|131034|402–403|Ribeira, Romal
II|131043|404–405|Romal, Rua Rosa Falcão, Rossio de Santa Clara
```
