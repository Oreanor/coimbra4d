import { project } from '../cities/project.ts';
import { fallbackTitle } from '#city-defaults';
import { displayYear, type Lang } from '../src/i18n/languages.ts';

type Text = import('../src/i18n/languages.ts').Localized;

export const UI = {
  approximateSite: { he: "מיקום משוער", ar: "موقع تقريبي", en: 'Approximate location', pt: 'Localização aproximada', ru: 'Примерное место' },
  needsModel: { he: "נדרש שחזור לתקופה זו", ar: "يلزم إعادة البناء لهذه الفترة", en: 'Reconstruction needed for this period', pt: 'Falta reconstruir nesta época', ru: 'Нужна реконструкция для этой эпохи' },
  bygone: { he: "{years}, כבר אינו קיים", ar: "{years}، لم يعد موجودًا", en: '{years}, no longer there', pt: '{years}, já não existe', ru: '{years}, уже нет' },
  title: project?.title ?? fallbackTitle,
  loading: { he: "מכינים את השטח… {share}%", ar: "جارٍ إعداد التضاريس… {share}٪", en: 'Laying out the land… {share}%', pt: 'A preparar o terreno… {share}%', ru: 'Собираю землю… {share}%' },
  enter: { he: "לחצו כדי להמשיך", ar: "انقر للمتابعة", en: 'Click to continue', pt: 'Clique para continuar', ru: 'Кликните для продолжения' },
  failed: { he: "טעינת השטח נכשלה. נסו לטעון את הדף מחדש.", ar: "تعذّر تحميل التضاريس. أعد تحميل الصفحة.", en: 'The land did not load. Please reload the page.', pt: 'Não foi possível carregar o terreno. Recarregue a página.', ru: 'Не удалось загрузить землю. Обновите страницу.' },
  keys: { he: "מקשי שליטה", ar: "أدوات التحكم", en: 'Controls', pt: 'Controlos', ru: 'Управление' },
  fountainSound: { he: "צלילי המזרקה", ar: "أصوات النافورة", en: 'Fountain sounds', pt: 'Som das fontes', ru: 'Журчание фонтанов' },
  voice: { he: "קול ההקראה", ar: "صوت القراءة", en: 'Reading voice', pt: 'Voz de leitura', ru: 'Голос диктора' },
  male: { he: "גבר", ar: "رجل", en: 'Male', pt: 'Masculina', ru: 'Мужской' },
  female: { he: "אישה", ar: "امرأة", en: 'Female', pt: 'Feminina', ru: 'Женский' },
  systemVoice: { he: "הדפדפן בוחר את הקול.", ar: "يختار المتصفح الصوت.", en: 'The browser chooses the voice.', pt: 'O navegador escolhe a voz.', ru: 'Голос выбирает браузер.' },
  noVoice: { he: "אין קול זמין בשפה זו.", ar: "لا يتوفر صوت لهذه اللغة.", en: 'No voice for this language.', pt: 'Não há voz para este idioma.', ru: 'Нет голоса для этого языка.' },
  readAloud: { he: "הקראה בקול", ar: "قراءة بصوت عالٍ", en: 'Read aloud', pt: 'Ler em voz alta', ru: 'Прочитать вслух' },
  stopReading: { he: "עצירת ההקראה", ar: "إيقاف القراءة", en: 'Stop reading', pt: 'Parar a leitura', ru: 'Остановить чтение' },
  readFailed: { he: "ההקראה נכשלה. נסו שוב.", ar: "تعذّرت القراءة. حاول مرة أخرى.", en: 'Could not read aloud. Try again.', pt: 'Não foi possível ler em voz alta. Tente de novo.', ru: 'Не удалось прочитать вслух. Попробуйте ещё раз.' },
  today: { he: "היום", ar: "اليوم", en: 'Today', pt: 'Hoje', ru: 'Сегодня' },
  source: { he: "איך אנחנו יודעים", ar: "كيف نعرف ذلك", en: 'How we know', pt: 'Como sabemos', ru: 'Откуда знаем' },
  about: { he: "מידע נוסף על {name}", ar: "المزيد عن {name}", en: '{name}: more about it', pt: '{name}: saber mais', ru: '{name}: справка' },
  close: { he: "סגירה", ar: "إغلاق", en: 'Close', pt: 'Fechar', ru: 'Закрыть' },
  enlarge: { he: "הגדלת המפה", ar: "تكبير الخريطة", en: 'Enlarge the map', pt: 'Ampliar o mapa', ru: 'Увеличить карту' },
  credits: {
    he: "נתוני המפה ומקורות השחזור מופיעים בקטלוג המקורות.", ar: "تتوفر بيانات الخريطة ومراجع إعادة البناء في فهرس المصادر.", en: 'Map data © OpenStreetMap contributors (ODbL), by OpenFreeMap and OpenMapTiles. Heights: Terrain Tiles, Mapzen and its sources; Direção-Geral do Território, LiDAR 2024, through Mapterhorn (CC BY 4.0). Blocks of 1660–1934 also after the town plan of about 1880, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Present-day roofs, courtyards and trees estimated from LiDAR 2024 (Portugal 3D), OrtoSat 2023 and orthophotos from 2021 and 2025 by Direção-Geral do Território (DGT), CC BY 4.0.',
    pt: 'Dados do mapa © contribuidores do OpenStreetMap (ODbL), por OpenFreeMap e OpenMapTiles. Altitudes: Terrain Tiles, Mapzen e as suas fontes; Direção-Geral do Território, LiDAR 2024, via Mapterhorn (CC BY 4.0). Quarteirões de 1660–1934 também segundo a planta da cidade de cerca de 1880, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Edifícios, pátios e árvores atuais estimados a partir dos dados LiDAR de 2024 (Portugal 3D), da OrtoSat 2023 e dos ortofotos de 2021 e 2025 da Direção-Geral do Território (DGT), CC BY 4.0.',
    ru: 'Данные карты © участники OpenStreetMap (ODbL), через OpenFreeMap и OpenMapTiles. Высоты: Terrain Tiles, Mapzen и его источники; Direção-Geral do Território, LiDAR 2024, через Mapterhorn (CC BY 4.0). Кварталы 1660–1934 годов также по плану города около 1880 года, Centro Português de Fotografia, PT/CPF/ALV/002271 (CC BY-SA 4.0). Высоты крыш, дворы и деревья современного города оценены по LiDAR 2024 (Portugal 3D), OrtoSat 2023 и ортофотоснимкам 2021 и 2025 годов Direção-Geral do Território (DGT), CC BY 4.0.',
  },
  making: { he: "בהכנה לשנת {year}", ar: "جارٍ الإعداد لسنة {year}", en: 'Getting ready: {year}', pt: 'Em preparação: {year}', ru: 'Готовится: {year}' },
  blind: { he: "הצגת העיר בתלת־ממד דורשת WebGL 2. הפעילו האצת חומרה בהגדרות הדפדפן או פתחו את הדף בדפדפן אחר.", ar: "يتطلب عرض المدينة ثلاثية الأبعاد تقنية WebGL 2. فعّل تسريع الأجهزة في إعدادات المتصفح أو افتح الصفحة في متصفح آخر.", en: 'This town is drawn in 3D with WebGL 2, and the browser does not offer it. Turn on hardware acceleration in its settings or open the page in another browser.', pt: 'Esta cidade é desenhada em 3D com WebGL 2, que o navegador não oferece. Ative a aceleração por hardware nas definições ou abra a página noutro navegador.', ru: 'Город рисуется в 3D через WebGL 2, а браузер его не даёт. Включите аппаратное ускорение в настройках или откройте страницу в другом браузере.' },
  lost: { he: "טעינת סיפור המקום נכשלה. לחצו שוב על שמו.", ar: "تعذّر تحميل قصة المكان. انقر على اسمه مرة أخرى.", en: 'The story of this place did not load. Click its name again.', pt: 'Não foi possível carregar a história deste lugar. Clique de novo no nome.', ru: 'Рассказ об этом месте не загрузился. Нажмите на название ещё раз.' },
  missed: { he: "טעינת שנת {year} נכשלה", ar: "تعذّر تحميل سنة {year}", en: 'Did not load: {year}', pt: 'Não foi possível carregar: {year}', ru: 'Не загрузилось: {year}' },
  years: { he: "שנים", ar: "السنوات", en: 'Years', pt: 'Anos', ru: 'Годы' },
  year: { he: "בסביבות שנת {year}", ar: "حوالي سنة {year}", en: 'about {year}', pt: 'c. {year}', ru: 'ок. {year}' },
  now: { he: "היום", ar: "اليوم", en: 'today', pt: 'hoje', ru: 'сегодня' },
  settings: { he: "הגדרות", ar: "الإعدادات", en: 'Settings', pt: 'Definições', ru: 'Настройки' },
  theme: { he: "ערכת נושא", ar: "المظهر", en: 'Theme', pt: 'Tema', ru: 'Тема' }, light: { he: "בהיר", ar: "فاتح", en: 'Light', pt: 'Claro', ru: 'Светлая' }, dark: { he: "כהה", ar: "داكن", en: 'Dark', pt: 'Escuro', ru: 'Тёмная' },
  graphics: { he: "גרפיקה", ar: "الرسوم", en: 'Graphics', pt: 'Gráficos', ru: 'Графика' }, low: { he: "נמוכה", ar: "منخفضة", en: 'Low', pt: 'Baixos', ru: 'Низкая' }, medium: { he: "בינונית", ar: "متوسطة", en: 'Medium', pt: 'Médios', ru: 'Средняя' }, high: { he: "גבוהה", ar: "مرتفعة", en: 'High', pt: 'Altos', ru: 'Высокая' },
  certain: { he: "מה ידוע בוודאות", ar: "ما نعرفه يقينًا", en: 'What is certain here', pt: 'O que aqui é certo', ru: 'Что здесь достоверно' },
  language: { he: "שפה", ar: "اللغة", en: 'Language', pt: 'Idioma', ru: 'Язык' },
  ages: { he: "גיל הבתים", ar: "أعمار المنازل", en: 'Age of the houses', pt: 'Idade das casas', ru: 'Возраст домов' },
  reliability: { he: "מהימנות", ar: "الموثوقية", en: 'Reliability', pt: 'Fiabilidade', ru: 'Надёжность' },
  hideMarkers: { he: "הסתרת סימונים", ar: "إخفاء العلامات", en: 'Hide markers', pt: 'Ocultar marcadores', ru: 'Скрыть метки' },
  showMarkers: { he: "הצגת סימונים", ar: "إظهار العلامات", en: 'Show markers', pt: 'Mostrar marcadores', ru: 'Показать метки' },
  hourFace: { he: "שעה {hour}", ar: "الساعة {hour}", en: 'Time {hour}', pt: 'Hora {hour}', ru: 'Время {hour}' },
} satisfies Record<string, Text>;

export const say = (text: Text, lang: Lang, values?: Record<string, string | number>) => {
  const phrase = text[lang] ?? text.en;
  if (!values) return phrase;
  return Object.entries(values).reduce((line, [key, value]) => {
    const word = key === 'year' && typeof value === 'number' ? displayYear(value, lang) : String(value);
    return line.split(`{${key}}`).join(lang === 'ar' || lang === 'he' ? '\u2068' + word + '\u2069' : word);
  }, phrase);
};
