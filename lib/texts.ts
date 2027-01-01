import { project } from '../cities/project.ts';
import { datedCaption } from '../src/i18n/languages.ts';
import type { Lang } from '../src/i18n/messages.ts';
import type { Trust } from '../cities/places.ts';
import type { Evidence } from './town/trust.ts';
import { fallbackHeading, SNAPSHOT_TEXT, PLACE_TEXT, SHEET_TEXT, YEAR_TEXT, SHEET_NOTE, PLACES_TEXT } from '#city-texts';
export { VIEW_NAMES, SNAPSHOT_TEXT, PLACE_TEXT, SHEET_TEXT } from '#city-texts';

type Text = import('../src/i18n/languages.ts').Localized;

export { UI, say } from './uiText.ts';

/** What the keys and the mouse do (app/KeysPanel.tsx). */
export const CONTROLS: readonly { keys: Text; does: Text }[] = [
  { keys: { he: "לחיצה על כל מקום", ar: "انقر على أي مكان", en: 'Click anywhere', pt: 'Clique em qualquer lugar', ru: 'Клик по любому месту' }, does: { he: "מעבר למקום", ar: "الانتقال إلى المكان", en: 'fly there', pt: 'voar até lá', ru: 'перелёт туда' } },
  { keys: { he: "לחיצה נוספת על אותו בניין", ar: "انقر على المبنى نفسه مرة أخرى", en: 'Click the same building again', pt: 'Clique outra vez no mesmo edifício', ru: 'Ещё клик по тому же зданию' }, does: { he: "מבט מצד אחר", ar: "رؤيته من جانب آخر", en: 'see it from another side', pt: 'vê-lo de outro lado', ru: 'взгляд с другой стороны' } },
  { keys: { he: "W, S או ↑, ↓", ar: "W, S أو ↑, ↓", en: 'W, S or ↑, ↓', pt: 'W, S ou ↑, ↓', ru: 'W, S или ↑, ↓' }, does: { he: "תנועה קדימה ואחורה", ar: "التحرك للأمام والخلف", en: 'fly forward and back', pt: 'voar em frente e para trás', ru: 'лететь вперёд и назад' } },
  { keys: { he: "לחיצה ממושכת על W", ar: "اضغط باستمرار على W", en: 'W held', pt: 'W premido', ru: 'W зажата' }, does: { he: "ניווט בעכבר", ar: "التوجيه بالفأرة", en: 'the mouse steers', pt: 'o rato dirige', ru: 'мышь подруливает' } },
  { keys: { he: "A, D או ←, →", ar: "A, D أو ←, →", en: 'A, D or ←, →', pt: 'A, D ou ←, →', ru: 'A, D или ←, →' }, does: { he: "פנייה", ar: "الاستدارة", en: 'turn', pt: 'virar', ru: 'поворот' } },
  { keys: { he: "החזיקו את הלחצן השמאלי או את הגלגלת", ar: "اضغط باستمرار على الزر الأيسر أو عجلة الفأرة", en: 'Hold left button or wheel', pt: 'Botão esquerdo ou roda premidos', ru: 'Зажать ЛКМ или колесо' }, does: { he: "גרירה כדי להביט סביב", ar: "اسحب للنظر حولك", en: 'drag to look around', pt: 'arrastar para olhar em volta', ru: 'вести мышь, чтобы осмотреться на месте' } },
  { keys: { he: "גלגלת או E, Q", ar: "العجلة أو E, Q", en: 'Wheel or E, Q', pt: 'Roda ou E, Q', ru: 'Колесо или E, Q' }, does: { he: "עלייה וירידה", ar: "الصعود والهبوط", en: 'up and down', pt: 'subir e descer', ru: 'выше и ниже' } },
  { keys: { he: "לחיצה ממושכת על Shift", ar: "اضغط باستمرار على Shift", en: 'Hold Shift', pt: 'Shift premido', ru: 'Зажать Shift' }, does: { he: "האצה", ar: "زيادة السرعة", en: 'faster', pt: 'mais depressa', ru: 'быстрее' } },
  { keys: { he: "T או Shift+T", ar: "T أو Shift+T", en: 'T or Shift+T', pt: 'T ou Shift+T', ru: 'T или Shift+T' }, does: { he: "שעה קדימה או אחורה (עכשיו {hour})", ar: "تقديم ساعة أو تأخيرها (الآن {hour})", en: 'an hour later, an hour earlier (now {hour})', pt: 'mais uma hora, uma hora antes (agora {hour})', ru: 'на час вперёд, на час назад (сейчас {hour})' } },
  { keys: { he: "1–9, 0 או [, ]", ar: "1–9, 0 أو [, ]", en: '1–9, 0 or [, ]', pt: '1–9, 0 ou [, ]', ru: '1–9, 0 или [, ]' }, does: { he: "שינוי השנה", ar: "تغيير السنة", en: 'change the year', pt: 'mudar de ano', ru: 'сменить год' } },
  { keys: { he: "H", ar: "H", en: 'H', pt: 'H', ru: 'Клавиша H' }, does: { he: "הסתרה או הצגה של הממשק כולו", ar: "إخفاء الواجهة بالكامل أو إظهارها", en: 'hide or show the entire interface', pt: 'ocultar ou mostrar toda a interface', ru: 'скрыть или показать весь интерфейс' } },
  { keys: { he: "K או Esc", ar: "K أو Esc", en: 'K or Esc', pt: 'K ou Esc', ru: 'K или Esc' }, does: { he: "הצגה או הסתרה של הלוח הזה", ar: "إظهار هذه اللوحة أو إخفاؤها", en: 'show or hide this panel', pt: 'mostrar ou ocultar este painel', ru: 'показать или скрыть эту панель' } },
];

/** The houses by their age (app/AgePanel.tsx). */
export const AGES = {
  until: { he: "עד {to}", ar: "حتى {to}", en: 'up to {to}', pt: 'até {to}', ru: 'до {to}' }, after: { he: "משנת {from}", ar: "منذ {from}", en: 'since {from}', pt: 'desde {from}', ru: 'с {from}' },
  undated: { he: "השנה אינה ידועה", ar: "السنة غير معروفة", en: 'year unknown', pt: 'ano desconhecido', ru: 'год неизвестен' },
  house: { he: "הבית הזה", ar: "هذا المنزل", en: 'This house', pt: 'Esta casa', ru: 'Этот дом' }, likely: { he: "כנראה בסביבות שנת {year}", ar: "على الأرجح حوالي سنة {year}", en: 'Most likely about {year}', pt: 'Provavelmente c. {year}', ru: 'Вероятнее всего, около {year}' },
  over: { he: "לפי המפקד הבית שופץ בשנים {from}–{to}.", ar: "وفقًا للتعداد جُدّد المنزل بين عامي {from} و{to}.", en: 'By the census, made over in {from}–{to}.', pt: 'Segundo os censos, renovada em {from}–{to}.', ru: 'По переписи, перестроен в {from}–{to}.' },
  grades: {
    A: { he: "השנה מתועדת.", ar: "السنة موثقة.", en: 'The year is documented.', pt: 'O ano está documentado.', ru: 'Год известен из источников.' },
    B: { he: "לפי תוכניות ישנות, תצלומי אוויר או תאריך הקמת הרחוב או השכונה.", ar: "وفقًا لمخططات قديمة أو صور جوية أو تاريخ إنشاء الشارع أو الحي.", en: 'By old plans, air photographs or the date of its street or estate.', pt: 'Por plantas antigas, fotografias aéreas ou a data da rua ou do bairro.', ru: 'По старым планам, аэрофотоснимкам или году застройки улицы.' },
    C: { he: "הערכה לפי מספר הבתים מכל תקופה בגוש זה במפקד.", ar: "تقدير يستند إلى عدد منازل كل فترة في هذه الكتلة وفقًا للتعداد.", en: 'An estimate: the census says how many houses of each age stand in this block.', pt: 'Estimativa: os censos dizem quantas casas de cada época há neste quarteirão.', ru: 'Оценка: перепись говорит, сколько домов каждой эпохи в этом квартале.' },
    D: { he: "הערכה לפי הבתים הסמוכים.", ar: "تقدير يستند إلى المنازل المجاورة.", en: 'An estimate by the houses next to it.', pt: 'Estimativa pelas casas vizinhas.', ru: 'Оценка по соседним домам.' },
    E: { he: "הערכה לפי הגודל והמראה.", ar: "تقدير يستند إلى الحجم والمظهر.", en: 'An estimate by its size and look.', pt: 'Estimativa pelo tamanho e aspeto.', ru: 'Оценка по размеру и виду.' },
  },
  note: project ? {
    he: "בחרו תקופה כדי להציג אותה לבדה או בית כדי לראות את תיארוכו המשוער ואת מידת הוודאות.", ar: "اختر فترة لعرضها وحدها أو منزلًا لمعرفة تاريخه التقريبي ودرجة الثقة.", en: 'Select a period to isolate it or a house to see its estimated date and confidence.',
    pt: 'Selecione uma época para a ver isolada ou uma casa para consultar a data estimada e o grau de confiança.',
    ru: 'Выберите период, чтобы увидеть его отдельно, или дом, чтобы узнать датировку и её достоверность.',
  } : {
    he: "לחצו על תקופה להצגתה בנפרד או על בית לבדיקת גילו. מרבית התאריכים משוערים. מקורות המידע כוללים מפקדים, תצלומי אוויר ותוכניות ישנות.", ar: "انقر على فترة لعرضها وحدها أو منزل لمعرفة عمره. معظم التواريخ تقديرية وتستند إلى التعداد والصور الجوية والمخططات القديمة.", en: 'Click an epoch to see it alone, click a house for its years. Most years are estimates, good for a quarter as a whole. Sources: census 2011 and 2021, INE, and air photographs, DGT (CC BY 4.0); old plans.',
    pt: 'Clique numa época para a ver sozinha, ou numa casa para saber os seus anos. A maioria dos anos é uma estimativa, válida para o bairro no seu conjunto. Fontes: Censos 2011 e 2021, INE, e fotografias aéreas, DGT (CC BY 4.0); plantas antigas.',
    ru: 'Нажмите на эпоху, чтобы увидеть только её, или на дом, чтобы узнать его годы. Большинство лет оценочные: они верны для квартала в целом. Источники: переписи 2011 и 2021 годов, INE, и аэрофотоснимки, DGT (CC BY 4.0); старые планы.',
  },
} satisfies Record<string, Text | Record<string, Text>>;

/** The story of a place (app/PlaceCard.tsx). */
export const CARD = {
  bc: { he: "{year} לפנה״ס", ar: "{year} ق.م.", en: '{year} BC', pt: '{year} a. C.', ru: '{year} до н. э.' }, about: { he: "בערך", ar: "حوالي", en: 'about', pt: 'cerca de', ru: 'около' }, unknown: { he: "השנים אינן ידועות", ar: "السنوات غير معروفة", en: 'years unknown', pt: 'datas desconhecidas', ru: 'годы неизвестны' },
  been: { he: "מה קרה", ar: "ما الذي حدث", en: 'What happened', pt: 'O que aconteceu', ru: 'Что было' }, beenBy: { he: "עד שנת {year}", ar: "بحلول سنة {year}", en: 'By the year {year}', pt: 'Até ao ano {year}', ru: 'К {year} году' }, ahead: { he: "מה קרה בהמשך", ar: "ما حدث لاحقًا", en: 'What came later', pt: 'O que veio depois', ru: 'Что было дальше' },
  owner: { he: "הבעלים בשנת {year}", ar: "المالك سنة {year}", en: 'Owner in {year}', pt: 'Proprietário em {year}', ru: 'Владелец в {year} году' }, owners: { he: "כל הבעלים", ar: "جميع المالكين", en: 'All its owners', pt: 'Todos os proprietários', ru: 'Все владельцы' },
  best: { he: "שנות השיא, {from}–{to}", ar: "سنوات الازدهار من {from} إلى {to}", en: 'Its best years, {from}–{to}', pt: 'Os melhores anos, {from}–{to}', ru: 'Лучшие годы, {from}–{to}' }, bestYear: { he: "שנת השיא, {from}", ar: "سنة الازدهار، {from}", en: 'Its best year, {from}', pt: 'O melhor ano, {from}', ru: 'Лучший год, {from}' }, tales: { he: "סיפורים", ar: "قصص", en: 'Stories', pt: 'Histórias', ru: 'Истории' },
  told: { he: "הסיפור המלא", ar: "القصة الكاملة", en: 'The whole story', pt: 'A história completa', ru: 'Вся история' }, more: { he: "מידע נוסף", ar: "المزيد", en: 'Tell me more', pt: 'Contar mais', ru: 'Рассказать подробнее' }, sources: { he: "מקורות", ar: "المصادر", en: 'Sources', pt: 'Fontes', ru: 'Источники' },
  patron: { he: "עבור {who}", ar: "لصالح {who}", en: 'for {who}', pt: 'para {who}', ru: 'для: {who}' }, master: { he: "מאת {who}", ar: "من أعمال {who}", en: 'by {who}', pt: 'por {who}', ru: 'мастер: {who}' },
  state: {
    before: { he: "טרם נבנה", ar: "لم يُبنَ بعد", en: 'Not built yet', pt: 'Ainda não existe', ru: 'Ещё не построено' }, stands: { he: "עומד על תלו", ar: "قائم", en: 'Standing', pt: 'Existe', ru: 'Стоит' }, gone: { he: "כבר אינו קיים", ar: "لم يعد موجودًا", en: 'No longer there', pt: 'Já não existe', ru: 'Не сохранилось' },
    whole: { he: "עדיין עומד על תלו", ar: "لا يزال قائمًا", en: 'Still standing', pt: 'Ainda existe', ru: 'Стоит до сих пор' }, altered: { he: "עדיין קיים, אך עבר שינויים רבים", ar: "لا يزال قائمًا مع تغييرات كبيرة", en: 'Still standing, much altered', pt: 'Ainda existe, muito alterado', ru: 'Стоит, но сильно перестроено' }, part: { he: "נותר ממנו חלק", ar: "بقي جزء منه", en: 'A part of it is left', pt: 'Resta uma parte', ru: 'Уцелела часть' }, ruin: { he: "חורבות", ar: "أطلال", en: 'In ruins', pt: 'Em ruínas', ru: 'Руины' },
  },
  sure: {
    document: { he: "לפי מסמכים", ar: "من الوثائق", en: 'From documents', pt: 'Documentado', ru: 'По документам' }, scholar: { he: "פרשנות מחקרית", ar: "رأي باحث", en: "A scholar's view", pt: 'Opinião de um estudioso', ru: 'Мнение учёного' }, press: { he: "מהעיתונות או מכתבי מחבר מקומי", ar: "من الصحافة أو كاتب محلي", en: 'From the press or a local writer', pt: 'Da imprensa ou de um autor local', ru: 'Из газеты или от краеведа' },
    legend: { he: "אגדה", ar: "أسطورة", en: 'A legend', pt: 'Lenda', ru: 'Предание' }, guess: { he: "השערה שלנו", ar: "تخميننا", en: 'Our guess', pt: 'Suposição nossa', ru: 'Наша догадка' },
  },
} satisfies Record<string, Text | Record<string, Text>>;

export const RELIABILITY = {
  houses: { he: "בתי מגורים רגילים", ar: "منازل عادية", en: 'Ordinary houses', pt: 'Casas comuns', ru: 'Рядовые дома' },
  known: { he: "מאומת", ar: "مؤكد", en: 'Confirmed', pt: 'Confirmadas', ru: 'Подтверждённые' },
  restored: { he: "עדות עקיפה", ar: "أدلة غير مباشرة", en: 'Indirect evidence', pt: 'Indícios indiretos', ru: 'По косвенным данным' },
  guess: { he: "משוער", ar: "افتراضي", en: 'Imagined', pt: 'Imaginadas', ru: 'Воображаемые' },
  note: {
    he: "האם עמד כאן בניין בשנה זו? לחצו על בית להצגת העדויות. ייתכן שמראהו היה שונה.", ar: "هل كان هنا مبنى في تلك السنة؟ انقر على منزل لرؤية الأدلة. ربما كان مظهره مختلفًا.", en: 'Did a building stand here that year? Click a house to see the evidence. Its appearance may have differed.',
    pt: 'Existia aqui um edifício nesse ano? Clique numa casa para ver os indícios. O aspeto podia ser diferente.',
    ru: 'Стояло ли здесь здание в этом году? Нажмите на дом, чтобы узнать, на чём основана оценка. Облик мог быть другим.',
  },
} satisfies Record<string, Text>;

export const EVIDENCE = {
  ...AGES.grades,
  known: { he: "המיקום מאומת במצאי.", ar: "الموقع مؤكد في سجل الجرد.", en: 'The site is confirmed in the inventory.', pt: 'O inventário confirma o local.', ru: 'Место подтверждено в описи дома.' },
  restored: { he: "המיקום הוסק מן המצאי.", ar: "استُنتج الموقع من سجل الجرد.", en: 'The site was inferred from the inventory.', pt: 'O local foi reconstituído a partir do inventário.', ru: 'Место восстановлено по материалам описи.' },
  guess: { he: "המיקום או סוג המבנה מסומנים במצאי כהשערה.", ar: "يصف سجل الجرد الموقع أو نوع المبنى بأنه افتراضي.", en: 'The inventory marks the site or building type as hypothetical.', pt: 'O inventário indica uma hipótese para o local ou o tipo de edifício.', ru: 'В описи место или тип дома отмечены как гипотеза.' },
  map: { he: "הבית מופיע במפה העכשווית.", ar: "يظهر المنزل على الخريطة الحديثة.", en: 'The house appears on the modern map.', pt: 'A casa consta do mapa atual.', ru: 'Дом есть на современной карте.' },
  plan: { he: "תוכנית או תצלום מהתקופה או מלפניה מראים כאן בניין.", ar: "يظهر مبنى هنا في مخطط أو صورة من هذه الفترة أو قبلها.", en: 'A plan or photograph from this period or earlier shows a building here.', pt: 'Uma planta ou fotografia desta época ou anterior mostra uma construção aqui.', ru: 'Застройка участка видна на плане или снимке этого времени либо более раннем.' },
  later: { he: "גבולות המגרש הוסקו מבית מאוחר יותר.", ar: "استُنتجت حدود القطعة من منزل لاحق.", en: 'The plot comes from a later house.', pt: 'Usou-se o lote de uma casa posterior.', ru: 'За основу взят участок более позднего дома.' },
  block: { he: "תוכנית משנת 1880 בקירוב מראה גוש בנוי. אין ודאות לגבי הבית הבודד.", ar: "يُظهر مخطط من نحو عام 1880 كتلة مبنية. لا نعرف يقينًا إن كان هذا المنزل بعينه موجودًا.", en: 'A plan from around 1880 shows a built-up block here. The individual house is uncertain.', pt: 'Uma planta de cerca de 1880 mostra o quarteirão edificado. A casa individual é incerta.', ru: 'На плане около 1880 года здесь застроенный квартал. Отдельный дом предположителен.' },
  rule: { he: "הבית מבוסס על דפוסי בנייה מקומיים. אין עדות ישירה לקיומו כאן.", ar: "يتبع المنزل أنماط البناء المحلية. لا يوجد دليل مباشر على وجوده هنا.", en: 'The house follows local building patterns. We have no direct evidence for it here.', pt: 'A casa segue o padrão da época. Não há confirmação da sua presença aqui.', ru: 'Дом размещён по правилам застройки эпохи. Отдельного подтверждения для него нет.' },
} satisfies Record<Evidence, Text>;

/** How well the place of a thing is known. */
export const TRUST: Record<Trust, Text> = {
  known: { he: "המיקום ידוע", ar: "الموقع معروف", en: 'Location known', pt: 'Local conhecido', ru: 'Место известно' },
  restored: { he: "המיקום שוחזר", ar: "أُعيد تحديد الموقع", en: 'Location reconstructed', pt: 'Local reconstituído', ru: 'Место восстановлено' },
  guess: { he: "המיקום משוער", ar: "الموقع تقديري", en: 'Location is a guess', pt: 'Local conjetural', ru: 'Место предположено' },
};

/** … of any year, building and map; what has no words yet is called by its number or its id. */
const plain = (word: string): Text => ({ en: word, pt: word, ru: word });
export const yearText = (id: string, year: number) => project ? project.periods[id] : YEAR_TEXT[id] ?? SNAPSHOT_TEXT[id] ?? { name: plain(fallbackHeading(year)), note: plain(''), story: { when: plain(String(year)), text: plain('') } };
/** Older captions combine the town and the date. A space alone is part of the name. */
export function townAndTime(name: string): [town: string, time: string] {
  const comma = name.lastIndexOf(',');
  if (comma > 0) return [name.slice(0, comma).trimEnd(), name.slice(comma + 1).trimStart()];
  const date = /\s+(-?\d+|today|hoje|сегодня)$/iu.exec(name);
  return date ? [name.slice(0, date.index), date[1]] : [name, ''];
}

export function timelineHeading(id: string, year: number, lang: Lang): [string, string] {
  const heading = project?.periods[id]?.heading;
  const name = yearText(id, year).name;
  const [town, time] = heading ? [heading.town[lang], heading.time[lang]] : townAndTime(name[lang] ?? name.en);
  return [town, datedCaption(time, year, lang)];
}
export const placeText = (id: string, period?: string): { name: Text; about: Text; today: Text } => {
  if (project) {
    const site = period && project.periods[period]?.places.find(p => p.id === id);
    return site ? { ...site, name: site.called } : { name: plain(id), about: plain(''), today: plain('') };
  }
  return PLACES_TEXT[id] ?? PLACE_TEXT[id] ?? { name: plain(id), about: plain(''), today: plain('') };
};
export const sheetText = (id: string) => project ? project.periods[id].sheet : SHEET_NOTE[id] ?? SHEET_TEXT[id] ?? SHEET_TEXT.aeminium;
