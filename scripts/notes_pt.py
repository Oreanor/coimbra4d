"""Shared by build-notes-pt.py and translate-notes-pt.py: sentences, building terms and fixed phrases of the Portuguese journal."""
import json,re
from pathlib import Path

ABBR=re.compile(r'(?:с|стр|рис|илл|ил|табл|ум|род|г|гг|в|вв|т|тт|др|пр|им|св|ок|см|ср|напр|р|л|лл|кат|инв|изд|ред|кн|вып|гл|ч|п|проф|архит|арх|экз|'
 r'fig|figs|p|pp|n|s|v|vol|est|ed|cat|dr|d|sr|st|sto|prof|cf|inv|séc|sécs|f|fl|fls|r|av|lg|arq|eng|ca|c|aprox|[a-zа-яё]{1,2}|[A-ZА-ЯЁÀ-Ý]|(?:[\w]\.)+\w{1,2})',re.I)
END=re.compile(r'[.!?…]["»”)\]]*\s+(?=["«“(\[]?[A-ZА-ЯЁÀ-Ý])')

def quoted(text):
 """Places inside closed quotation marks: a name of a lot may hold full stops of its own."""
 return [m.span() for m in re.finditer(r'«[^«»]*»|"[^"]*"|“[^“”]*”',text)]

def sentences(text):
 out=[];start=0;inner=quoted(text)
 for m in END.finditer(text):
  if any(a<m.start()<b-1 for a,b in inner):continue
  if m.group(0)[0]=='.':
   word=re.search(r'([^\s(«"“\[]*)$',text[start:m.start()]).group(1)
   if ABBR.fullmatch(word):continue
  out.append(text[start:m.end()].strip());start=m.end()
 rest=text[start:].strip()
 return out+([rest] if rest else [])

# A Russian building word in all its cases -> the Portuguese one, and what else is right in a finished translation.
E1,E2='(?:|а|у|ом|е)','(?:ы|ов|ам|ами|ах)'
K1,K2='(?:|а|у|ом|е)','(?:и|ов|ам|ами|ах)'
A1,A2='(?:а|ы|у|е|ой|и)','(?:|ам|ами|ах)'
TERMS=[(re.compile(r'(?<![\w-])(?:'+p+r')(?![\w-])',re.I),word,re.compile(also,re.I)) for p,word,also in [
 ('слухов(?:ое|ого|ому|ым|ом) окн(?:о|а|у|ом|е)','trapeira','trapeira|lucarna|águas-furtadas'),
 ('слухов(?:ые|ых|ым|ыми) (?:окна|окон|окнам|окнами|окнах)','trapeiras','trapeira|lucarna|águas-furtadas'),
 ('часовн(?:я|и|ю|е|ей|ею)','capela','capela|ermida'),('часовен|часовн(?:ями|ях|ям)','capelas','capela|ermida'),
 ('черепиц(?:а|ы|у|е|ей)','telha','telha'),('мощени(?:е|я|ю|ем|и)|брусчатк'+A1,'calçada','calçada|calcetamento|paviment|empedra'),
 ('монастыр(?:ь|я|ю|ём|ем|е)','mosteiro','mosteiro|convento'),('монастыр(?:и|ей|ям|ями|ях)','mosteiros','mosteiro|convento'),
 ('про[её]м'+E1,'vão','vão|vãos|abertura'),('про[её]м'+E2,'vãos','vão|vãos|abertura'),
 ('кон[её]к|коньк(?:а|у|ом|е)','cumeeira','cumeeira|cume'),('коньк(?:и|ов|ам|ами|ах)','cumeeiras','cumeeira|cume'),
 ('карниз'+E1,'cornija','cornija|beira'),('карниз'+E2,'cornijas','cornija|beira'),
 ('скат'+E1,'vertente','vertente|água'),('скат'+E2,'vertentes','vertente|água'),
 ('цокол(?:ь|я|ю|ем|е)','embasamento','embasamento|soco'),
 ('фронтон'+E1,'frontão','front'),('фронтон'+E2,'frontões','front'),
 ('щип(?:ец|ца|цу|цом|це)','empena','empena'),('щипц(?:ы|ов|ам|ами|ах)','empenas','empena'),
 ('наличник'+K1+'|обрамлени(?:е|я|ю|ем|и)','moldura','moldura|guarni'),('наличник'+K2+'|обрамлени(?:й|ями|ях|ям)','molduras','moldura|guarni'),
 ('ставн(?:я|ю|ей)','portada','portada'),('став(?:ни|ен|нями|ням|нях)','portadas','portada'),
 ('водосток'+K1,'algeroz','algeroz|caleira'),('водосток'+K2,'algerozes','algeroz|caleira'),
 ('свес'+E1,'beiral','beira'),('свес'+E2,'beirais','beira'),
 ('ортофото(?:план'+E1+')?','ortofoto','ortofoto'),('балюстрад'+A1,'balaustrada','balaust'),('парапет'+E1,'parapeito','parapeito'),
 ('балкон'+E1,'varanda','varanda|sacada|balcão'),('балкон'+E2,'varandas','varanda|sacada|balcões'),
 ('ворот(?:а|ам|ами|ах)?','portão','portão|portões|porta'),('реш[её]тк'+A1,'grade','grade|gelosia'),
 ('колокольн(?:я|и|ю|е|ей)','campanário','campanário|torre sineira'),('апсид'+A1,'abside','abside'),
 ('придел'+E1,'capela lateral','capela'),('алтар(?:ь|я|ю|ём|ем|е)','altar','altar|retábulo'),
 ('клуатр'+E1,'claustro','claustro'),('портал'+E1,'portal','portal|portada'),('портал'+E2,'portais','porta'),
 ('контрфорс'+E1,'contraforte','contraforte'),('контрфорс'+E2,'contrafortes','contraforte'),
 ('кровл(?:я|и|ю|е|ей)|крыш(?:а|и|у|е|ей)','telhado','telhado|cobertura'),
 ('арк'+A1,'arco','arco|arcada'),('арок|арк(?:ам|ами|ах)','arcos','arco|arcada'),
 ('ярус'+E1+'|этаж'+E1,'piso','piso|andar|rés-do-chão'),('ярус'+E2+'|этаж(?:и|ей|ам|ами|ах)','pisos','piso|andar'),
 ('обмер'+E1,'levantamento','levantamento|medi'),('обмер'+E2,'levantamentos','levantamento|medi'),
 ('изразц(?:ы|ов|ами|ах|ам)','azulejos','azulejo'),('фототек(?:а|и|у|е|ой)','fototeca','fototeca'),
 ('кладк(?:а|и|у|е|ой)','alvenaria','alvenaria|aparelho'),('штукатурк(?:а|и|у|е|ой)','reboco','reboco'),
 ('перемычк(?:а|и|у|е|ой)','verga','verga'),('подоконник'+K1,'peitoril','peitoril|parapeito'),('подоконник'+K2,'peitoris','peitori|parapeito'),
 ('пристройк(?:а|и|у|е|ой)','anexo','anexo|acrescent'),('мансард(?:а|ы|у|е|ой)','mansarda','mansarda|águas-furtadas'),
 ('дымов(?:ая|ой|ую) труб(?:а|ы|у|е|ой)','chaminé','chaminé'),('дымов(?:ые|ых|ыми) труб(?:ы|ами|ах)?','chaminés','chaminé'),
]]

def prepare(text):
 for pattern,word,_ in TERMS:text=pattern.sub(word,text)
 return text

def lost_terms(source,target):
 return [word for pattern,word,also in TERMS if pattern.search(source) and not also.search(target)]

PHRASES={
 'Основание — обзорный лист и подпись продавца.':'Base: folha de miniaturas e legenda do vendedor.',
 'При сверке с фототекой уверенного совпадения не найдено.':'Na comparação com a fototeca não se encontrou correspondência segura.',
 'Скан ориентирован горизонтально.':'Digitalização na horizontal.','Скан ориентирован вертикально.':'Digitalização na vertical.',
 'Дата снимка требует уточнения.':'A data da fotografia está por confirmar.',
 'Основание — вид на странице и контекст публикации.':'Base: imagem na página e contexto da publicação.',
 'Дата съёмки не установлена.':'A data da fotografia não foi apurada.','Дата съёмки не подтверждена.':'A data da fotografia não está confirmada.',
 'По прежнему осмотру панорамы.':'Segundo a observação anterior do panorama.','Фрагмент печатного коллажа.':'Fragmento de uma colagem impressa.',
 'Датировка по исходному листу.':'Datação segundo a folha original.','На фрагменте видны следующие детали.':'No fragmento veem-se os seguintes pormenores.',
 'Видимые границы сверены с оригиналом.':'Limites visíveis conferidos com o original.',
 'При сравнении с каталогом отдельный повтор не установлен.':'Na comparação com o catálogo não se identificou nenhum duplicado.',
 'Атрибуция по иллюстрации и тексту публикации.':'Atribuição segundo a ilustração e o texto da publicação.',
 'Отделён от соседних сюжетов на листе.':'Separado dos motivos vizinhos na folha.',
}
PATTERNS=[(re.compile(p),r) for p,r in [
 (r'В лоте (.+) сохранено первое изображение (\d+) × (\d+)\.',r'Do lote \1 guardou-se a primeira imagem, \2 × \3.'),
 (r'PDF · с\. (\d+(?:[–-]\d+)?), изображение (\d+)\.?',r'PDF · p. \1, imagem \2.'),
 (r'PDF · с\. (\d+(?:[–-]\d+)?), фрагмент (\d+)\.?',r'PDF · p. \1, fragmento \2.'),
 (r'Основание — визуальная проверка отдельного кадра на исходном листе, (\d+) × (\d+) пикселей\.',r'Base: verificação visual da imagem isolada na folha original, \1 × \2 píxeis.'),
 (r'(?:Сохранено|Сохранён файл,) (\d+) байт\.',r'Ficheiro guardado, \1 bytes.'),
 (r'Рис\. (\d+(?:[–-]\d+)?)\.',r'Fig. \1.'),(r'[Сс]\. (\d+)\.?',r'P. \1.'),(r'[Сс]\. (\d+[–-]\d+)\.?',r'Pp. \1.'),
 (r'Для раздела (.+) получено листов по разметке UC — (\d+)\.',r'Para a secção \1 obtiveram-se \2 folhas segundo a marcação da UC.'),
 (r'Для показа выбран (\S+) \((\d+) × (\d+)\)\.',r'Para apresentação escolheu-se \1 (\2 × \3).'),
 (r'Осмотрена только местная версия (\S+)\.',r'Só se examinou a versão local \1.'),
 (r'Источник копии (\S+)',r'Origem da cópia: \1'),
 (r'Аларкан (\d+), снимок (\d+)\.?',r'Alarcão \1, fotografia \2.'),
 (r'Серия (\d+), № (\d+)',r'Série \1, n.º \2'),(r'Решение по высотам — ([\d./–]+)\.',r'Decisão sobre as alturas: \1.'),
 (r'Тикеты №([\d, ]+)\.',r'Tarefas n.º \1.'),(r'Кадр (\d+) из (\S+)\.',r'Imagem \1 de \2.'),(r'План\. (\d+)\.',r'Planta. \1.'),
 (r'(?:Вероятно|Предварительно) №(\d+)\.',r'Provavelmente o n.º \1.'),(r'Сверка — (\S+)\.',r'Conferido com \1.'),
 (r'Полный вид фасада: №(\d+) (\d+)\.?',r'Vista completa da fachada: n.º \1 \2.'),(r'Совпадает с (\S+)\.',r'Coincide com \1.'),
 (r'(\d+) л\. PDF, (\d+) байт\.',r'\1 fls. em PDF, \2 bytes.'),(r'Профили (\d+)–(\d+)\.',r'Perfis \1–\2.'),(r'[Оо]ртофото (\d+)',r'Ortofoto \1'),
 (r'DGT, июль (\d+), (LO-\d+)\.',r'DGT, julho de \1, \2.'),(r'DGT,? (LO-\d+), июль (\d+)\.',r'DGT, \1, julho de \2.'),
]]

_phrases=Path(__file__).resolve().parents[1]/'sites/catalog/notes-phrases-pt.json'
if _phrases.exists():PHRASES.update(json.loads(_phrases.read_text(encoding='utf8')))

def fixed(text):
 """A phrase that needs no model, or nothing."""
 if not re.search('[а-яё]',text,re.I):return text
 if text in PHRASES:return PHRASES[text]
 for pattern,answer in PATTERNS:
  m=pattern.fullmatch(text)
  if m:
   out=m.expand(answer)
   if not re.search('[а-яё]',out,re.I):return out
 return None

def pieces(text):
 """What is translated at once: sentences, and parts between middle dots."""
 return [(s,[s] if fixed(s) is not None else re.split(r'(?<= · )',s)) for s in sentences(text)]
