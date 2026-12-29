// Local verification. Orthographic elevation from the staged mesh, no photography.
import sharp from 'sharp';
import { drawNamed } from './named-view.mjs';
import { readFileSync as rd } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../../lib/town/houses.ts';
import { PALETTE } from '../../../../lib/town/palette.ts';
import { readOutlines } from '../../../../scripts/town/outlines.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
const dir='sites/coimbra-timeline/next/codex-centre/';
const t=JSON.parse(gunzipSync(rd('tmp/centre-preview/today/town.json.gz')));
const before=JSON.parse(rd(dir+'before.json'));
const priorVelha=JSON.parse(rd(dir+'velha-before.json'));
const priorWalk=JSON.parse(rd(dir+'beco-velha-before.json'));
const priorStair=JSON.parse(rd(dir+'escadas-before.json'));
const priorLuz=JSON.parse(rd(dir+'luz-before.json'));
const priorCorpo=JSON.parse(rd(dir+'corpo-before.json'));
import { readCentre, clearedSite } from '../../../../scripts/town/seen.mjs';
const cleared = new Set(readCentre({includeCleared:true}).filter(clearedSite).map(o=>o.no));
const added = new Set(readCentre().filter(r=>r.restoredBuilding).map(r=>r.no));
const ol=readOutlines();
// The same azimuth, ground line and scale are used on both dates.
for (const {ids,legend,camera,collegeSite,scale,midX,midZ,date,file,degrees=43.6,tilt=0,lift=0,title='Avenida Emídio Navarro'} of [
  {"ids":[2798],"scale":45,"midX":-254.6,"midZ":-94,"degrees":117,"tilt":0,"lift":0,"file":"corpo-upper-gate.png","title":"2798    ·    Над развилкой","date":"Глухой низ и отдельный вход справа в стене двора"},
  {"ids":[4037,3244],"scale":37,"midX":-231.6,"midZ":-138,"degrees":120,"tilt":0,"lift":0,"file":"corpo-upper-pair.png","title":"4037 и 3244    ·    К площади","date":"Две двери и четыре балкона слева, три яруса у соседа справа"},
  {"ids":[4037],"scale":99,"midX":-228.35,"midZ":-143.85,"degrees":124,"tilt":0,"lift":0,"file":"corpo-upper-doors.png","title":"4037    ·    Два входа","date":"Левая дверь открыта, правая с двумя створками"},
  {"ids":[1558],"scale":42,"midX":-237,"midZ":-134.75,"degrees":296,"tilt":0,"lift":0,"file":"corpo-upper-west.png","title":"1558    ·    Напротив двух балконных пар","date":"Проверена только правая часть уличной стены"},
  {"ids":[2911,5032,4425,4363],"scale":32,"midX":-243,"midZ":-116,"degrees":116,"tilt":0,"lift":0,"file":"corpo-upper-blind.png","title":"В створе подъёма","date":"Привязка проёмов к четырём участкам требует прямого вида"},
  {"ids":[7138,4245,2319],"scale":33,"midX":-247,"midZ":-113,"degrees":296,"tilt":0,"lift":0,"file":"corpo-upper-hidden.png","title":"Ниже поворота","date":"Без правок. Вторая линия с улицы не видна"},
  {"ids":[6706],"scale":65,"midX":-258.2,"midZ":-96.65,"degrees":351,"tilt":0,"lift":0,"file":"corpo-hill-tip.png","title":"6706    ·    Дом на развилке","date":"Торец между переулками. Одна дверь, французский балкон и окно из четырёх секций"},
  {"ids":[6706],"scale":130,"midX":-258.2,"midZ":-96.65,"degrees":350,"tilt":0,"lift":0,"file":"corpo-hill-entry.png","title":"6706    ·    Вход и балкон","date":"Стеклянная дверь в керамической рамке. Зелень за решёткой"},
  {"ids":[7043,2502,7483],"scale":39,"midX":-263,"midZ":-84.2,"degrees":281,"tilt":0,"lift":0,"file":"corpo-hill-west.png","title":"Подъём    ·    Западная сторона","date":"7483 за поворотом, 7043 до уступа, 2502 со стороны мастерской. Изменён только средний дом"},
  {"ids":[7043],"scale":99,"midX":-263.45,"midZ":-82.75,"degrees":281,"tilt":0,"lift":0,"file":"corpo-hill-doors.png","title":"7043    ·    Три входа у уступа","date":"Проверка нижнего ряда на уклоне. Слева у водостока требуется уточнение"},
  {"ids":[6679,5839],"scale":41,"midX":-262,"midZ":-98.6,"degrees":267,"tilt":0,"lift":0,"file":"corpo-hill-north.png","title":"Северная ветвь    ·    6679 и 5839","date":"У первого видна дверь слева. Справа от неё часть стены скрыта фургоном. Второй дом не менялся"},
  {"ids":[3623,2502,5694],"scale":39,"midX":-281,"midZ":-91.5,"degrees":88,"tilt":0,"lift":0,"file":"corpo-hill-lower.png","title":"Rua Visconde da Luz    ·    Три повторных осмотра","date":"3623, 2502 и 5694. Нижняя улица. Сравнение для ведущей, изменения ещё не внесены"},
  {"ids":[4024,6090,6687,7496,7521,7421],"scale":35,"midX":-265,"midZ":-71.8,"degrees":114,"tilt":0,"lift":0,"file":"corpo-hill-east.png","title":"Между мастерской и стройкой","date":"Нет прямой панорамы. Границы стен требуют сверки. Все шесть домов без изменений"},
  {"ids":[7248,3579],"scale":41,"midX":-248,"midZ":-71,"degrees":273,"tilt":0,"lift":0,"file":"corpo-hill-court.png","title":"За уличным рядом    ·    3579 и 7248","date":"Пробные объёмы. С обеих точек застройка двора скрыта"},
  {"ids":[2865],"scale":105,"midX":-273.3,"midZ":-53,"degrees":110,"tilt":0,"lift":0.1,"file":"corpo-threshold.png","title":"Пороги у мастерской","date":"Деревянная дверь и приподнятое окно справа"},
  {"ids":[2865,6016],"scale":77,"midX":-274,"midZ":-49,"degrees":88,"tilt":0,"lift":-12.43,"file":"corpo-gallery.png","title":"Верхняя ограда и боковая стена","date":"За оградой подтверждено окно справа"},
  {"ids":[7054,7071],"scale":85,"midX":-280,"midZ":-62,"degrees":91,"tilt":0,"lift":-9.6,"file":"corpo-frames.png","title":"Окна над витринами","date":"Две оси на каждом из домов"},
  {"ids":[6016,2394],"scale":542,"midX":-286,"midZ":-44,"degrees":85,"tilt":42,"lift":0,"file":"corpo-canopy.png","title":"Навес и каменный парапет","date":"Вид снизу на галерею и парные окна","camera":{"eye":30.3,"street":28.6,"rise":0},"legend":"Вид снизу на галерею и парные окна"},
  {"ids":[7054,7071,7037],"scale":32,"midX":-280,"midZ":-58.72,"degrees":90,"tilt":0,"lift":0,"file":"corpo-west.png","title":"Три узких дома с нижней улицы","date":"Слева направо    7054    ·    7071    ·    7037"},
  {"ids":[7037],"scale":112,"midX":-279.5,"midZ":-54,"degrees":88,"tilt":0,"lift":-1,"file":"corpo-crest.png","title":"Панно между окнами","date":"Дверь и две витрины под тентом"},
  {"ids":[7037],"scale":40,"midX":-279.5,"midZ":-51,"degrees":47,"tilt":3,"lift":0,"file":"corpo-attic.png","title":"Угол у пандуса","date":"Один балкон на торце и отдельный аттик"},
  {"ids":[7054,7071],"scale":85,"midX":-280,"midZ":-62,"degrees":91,"tilt":0,"lift":-13,"file":"corpo-round.png","title":"Верхние ярусы двух лавок","date":"Под свесом два круглых проёма"},
  {"ids":[7054,7071],"scale":106,"midX":-280,"midZ":-62,"degrees":91,"tilt":0,"lift":0,"file":"corpo-shops.png","title":"Входы между витринами","date":"Две лавки и два отдельных входа"},
  {"ids":[2394,6016,2865,7037],"scale":559,"midX":-286,"midZ":-34,"degrees":36,"tilt":29,"lift":0,"file":"corpo-walk.png","title":"Вид от Rua Ferreira Borges","date":"Подъём между фасадами","camera":{"eye":30.26,"street":28.6,"rise":0},"legend":"Подъём между фасадами"},
  {"ids":[2865],"scale":32,"midX":-273.3,"midZ":-53,"degrees":110,"tilt":0,"lift":0,"file":"corpo-grey.png","title":"Улица над пандусом","date":"Осмотр под углом, левый край нуждается в проверке"},
  {"ids":[6016,2394],"scale":35,"midX":-275,"midZ":-43.1,"degrees":83,"tilt":0,"lift":0,"file":"corpo-east.png","title":"Два дома на подъёме","date":"Зелёная керамика и светлый камень"},
  {"ids":[6016],"scale":104,"midX":-275.3,"midZ":-46,"degrees":90,"tilt":0,"lift":-10.51,"file":"corpo-tiles.png","title":"Верхняя галерея","date":"Плитка и светлые перила"},
  {"ids":[2394],"scale":104,"midX":-275.8,"midZ":-41,"degrees":81,"tilt":0,"lift":0.05,"file":"corpo-arches.png","title":"Нижние арки","date":"Два самостоятельных входа на уклоне"},
  {"ids":[2394],"scale":88,"midX":-275.8,"midZ":-41,"degrees":83,"tilt":0,"lift":-4.04,"file":"corpo-stone.png","title":"Две пары окон","date":"Светлое каменное ограждение"},
  {"ids":[2394],"scale":93,"midX":-275.8,"midZ":-41,"degrees":83,"tilt":0,"lift":-10.89,"file":"corpo-top.png","title":"Два верхних яруса","date":"Парные окна и фигурные наличники"},
  {"ids":[7037,7071,7054],"scale":635,"midX":-286,"midZ":-55,"degrees":90,"tilt":30,"lift":0,"file":"corpo-low.png","title":"С тротуара Rua Visconde da Luz","date":"Узел нижней улицы","camera":{"eye":30.24,"street":28.58,"rise":0},"legend":"Узел нижней улицы"},
  {ids:[3188,7372,6356,6535],scale:39,midX:-282.65,midZ:-154.78,degrees:90,tilt:0,lift:0.4,file:'luz-end-east.png',title:'От 3188 до 6535',date:'Восстановлен узкий корпус 7372'},
  {ids:[3188,7372,6356],scale:765,midX:-287.8,midZ:-153.81,degrees:75,tilt:7,lift:0,file:'luz-end-seam.png',title:'Поворот к восточной стороне',date:'Между 3188 и 6356',camera:{eye:24.77,street:23.1,rise:0},legend:'3188   ·   7372   ·   6356'},
  {ids:[5502,6812,7787,6817],scale:39,midX:-292.2,midZ:-154.4,degrees:270,tilt:0,lift:0.5,file:'luz-end-west.png',title:'Последние дома до переулка',date:'Западный ряд у площади'},
  {ids:[6812,7787,6817],scale:628,midX:-287.5,midZ:-153.78,degrees:277,tilt:8,lift:0,file:'luz-end-entry.png',title:'Витрины перед площадью',date:'Нижний ряд с тротуара',camera:{eye:24.7,street:23,rise:0},legend:'6812   ·   7787   ·   6817'},
  {ids:[1765],scale:120,midX:-292.4,midZ:-171.16,degrees:268,tilt:0,lift:-.16,file:'luz-end-porch.png',title:'Входы на подъёме',date:'Две двери и две витрины'},
  {ids:[1765],scale:112,midX:-299.75,midZ:-177.4,degrees:180,tilt:0,lift:.48,file:'luz-end-low.png',title:'Нижний ряд с площади',date:'Зашитый проём, витрина и дверь'},
  {ids:[1765],scale:107,midX:-299.75,midZ:-177.45,degrees:180,tilt:0,lift:-10.57,file:'luz-end-dormer.png',title:'Над двумя средними осями',date:'Два парных окна с простенком'},
  {ids:[6817,1765],scale:615,midX:-287.92,midZ:-164.08,degrees:309,tilt:12,lift:0,file:'luz-end-steps.png',title:'У входа с подъёма',date:'Портик над третьим проёмом',camera:{eye:22.98,street:21.28,rise:0},legend:'6817   ·   1765'},
  {ids:[1765],scale:42,midX:-299.75,midZ:-177.4,degrees:180,tilt:0,lift:1.3,file:'luz-end-square.png',title:'С площади к углу Corvo',date:'Со стороны площади'},
  {ids:[1765,6817],scale:42,midX:-292.6,midZ:-168,degrees:267,tilt:0,lift:0.8,file:'luz-end-upper.png',title:'Подъём на Visconde da Luz',date:'Боковая стена и стык с 6817'},
  {ids:[1765,6817,7787],scale:744,midX:-286.38,midZ:-185.32,degrees:215,tilt:16,lift:0,file:'luz-end-join.png',title:'Две стороны у поворота',date:'С площади в сторону магазинов',camera:{eye:21.12,street:19.45,rise:0},legend:'1765   ·   6817   ·   7787'},
  {ids:[1765],scale:65,midX:-299.75,midZ:-170.65,degrees:205,tilt:15,lift:-5,file:'luz-end-roof.png',title:'Завершение дома 1765',date:'Верхние окна и покрытие'},
  {ids:[3742,4886,5513,4109],scale:37.5,midX:-282.4,midZ:-126.95,degrees:88,tilt:0,lift:0.32,file:'luz-mid-east.png',title:'Участок у синего навеса',date:'Две стены между 3742 и 4109'},
  {ids:[5513],scale:43,midX:-282.1,midZ:-128.35,degrees:90,tilt:0,lift:0.4,file:'luz-mid-narrow.png',title:'Дом с двумя осями',date:'Пять уровней, входы по краям'},
  {ids:[5513],scale:128,midX:-282.1,midZ:-128.35,degrees:90,tilt:0,lift:-3.78,file:'luz-mid-vent.png',title:'Второй этаж',date:'Мелкие стёкла, нижняя решётка справа'},
  {ids:[5513],scale:137,midX:-282.1,midZ:-128.35,degrees:90,tilt:0,lift:0.38,file:'luz-mid-shop.png',title:'Одиночный вход',date:'Гранёная витрина между двумя дверями'},
  {ids:[5513],scale:70,midX:-282.1,midZ:-128.35,degrees:90,tilt:0,lift:-6.48,file:'luz-mid-arch.png',title:'Окна у свеса',date:'Два ряда пологих арок и короткие окна сверху'},
  {ids:[5513,4886,4109],scale:836,midX:-287.3,midZ:-125.41,degrees:58,tilt:4,lift:0,file:'luz-mid-bevel.png',title:'Вниз по улице к площади',date:'Два отдельных входа и угловые стёкла',camera:{eye:27.28,street:25.68,rise:0},legend:'5513   ·   4886   ·   4109'},
  {ids:[5513,4886],scale:468,midX:-287.62,midZ:-125.5,degrees:47,tilt:24,lift:0,file:'luz-mid-street.png',title:'От соседней лавки',date:'Балкон и окна под свесом',camera:{eye:27.32,street:25.63,rise:0},legend:'5513   ·   4886'},
  {ids:[4886],scale:39.5,midX:-282.1,midZ:-134.5,degrees:90,tilt:0,lift:0.57,file:'luz-mid-gold.png',title:'Светло-охристый дом',date:'Пять этажей по четыре оси'},
  {ids:[4886],scale:150,midX:-282.1,midZ:-134.5,degrees:90,tilt:0,lift:0.31,file:'luz-mid-pair.png',title:'Нижний ряд',date:'Две витрины и две двери под арками'},
  {ids:[4886],scale:121,midX:-282.1,midZ:-134.5,degrees:90,tilt:0,lift:-4.32,file:'luz-mid-rings.png',title:'Общее ограждение',date:'Кольца и опоры над рядом окон'},
  {ids:[4886],scale:121,midX:-282.1,midZ:-134.5,degrees:90,tilt:0,lift:-6.37,file:'luz-mid-caps.png',title:'Сандрики над дверями',date:'Четыре треугольных завершения'},
  {ids:[4886],scale:103,midX:-282.1,midZ:-134.5,degrees:90,tilt:0,lift:-10.65,file:'luz-mid-tiles.png',title:'Верх стены',date:'Оконные ряды и свес черепицы'},
  {ids:[4886,5513,3742],scale:657,midX:-287.8,midZ:-135.45,degrees:99,tilt:10,lift:0,file:'luz-mid-side.png',title:'Со стороны входов',date:'Второй проём и правый край заняты дверями',camera:{eye:27.18,street:25.49,rise:0},legend:'4886   ·   5513   ·   3742'},
  {ids:[4886,5513,3742],scale:500,midX:-287.81,midZ:-135.45,degrees:103,tilt:53,lift:0,file:'luz-mid-up.png',title:'Со стороны улицы',date:'Арки, фрамуги и треугольные сандрики',camera:{eye:27.18,street:25.49,rise:0},legend:'4886   ·   5513   ·   3742'},
  {ids:[6053,6964,5683,3438,5617,5502],scale:39,midX:-291.77,midZ:-128.4,degrees:-92,tilt:0,lift:0.38,file:'luz-mid-west.png',title:'Западная сторона',date:'Фасады ведущей от 6053 до 5502'},
  {ids:[6053,6964,5683,3438],scale:65,midX:-291.7,midZ:-120.7,degrees:-91,tilt:0,lift:0.58,file:'luz-mid-bank.png',title:'Лавки и входы со ступенями',date:'Четыре дома до синей плитки'},
  {ids:[5617,5502],scale:43,midX:-291.7,midZ:-140,degrees:-91,tilt:0,lift:0.3,file:'luz-mid-blue.png',title:'Фасад с синей плиткой',date:'Верхняя ограда и число осей требуют правки'},
  {ids:[6356,6535,3742],scale:35,midX:-283.85,midZ:-146.48,degrees:87,tilt:0,lift:0.75,file:'luz-mid-north.png',title:'Восточная сторона ниже 4886',date:'У 3742 видны три оси, в пробе ещё четыре'},
  {ids:[4109],scale:43,midX:-282.18,midZ:-116.92,degrees:89,tilt:0,lift:0.6,file:'luz-mid-white.png',title:'Длинный белый фасад',date:'Лестничный вход у витрины требует правки'},
  {ids:[6053,6964,5683,3438,5617,5502,2039,7554,6564,5720,7523,5626],scale:412,midX:-286.94,midZ:-124.75,degrees:270,tilt:24,lift:0,file:'luz-mid-court.png',title:'Вид к дворам с востока',date:'Шесть участков за магазинным рядом',camera:{eye:25.9,street:24.24,rise:0},legend:'6053   ·   6964   ·   5683   ·   3438   ·   5617   ·   5502   ·   2039   ·   7554   ·   6564   ·   5720   ·   7523   ·   5626'},
  {ids:[4109,5513,4886,3742,4523,4971,8380],scale:447,midX:-287.1,midZ:-123.1,degrees:99,tilt:22,lift:0,file:'luz-mid-hill.png',title:'Подъём за белой стеной',date:'Три участка скрыты фасадами',camera:{eye:26.79,street:25,rise:0},legend:'4109   ·   5513   ·   4886   ·   3742   ·   4523   ·   4971   ·   8380'},
  {ids:[1765,4189,5090,6250,5626,5720,7523,7554,2039,6564],scale:561,midX:-305.56,midZ:-183.63,degrees:155,tilt:12,lift:0,file:'luz-mid-corvo.png',title:'От Rua da Louça',date:'Угол у Corvo закрывает дворы',camera:{eye:21.4,street:19.72,rise:0},legend:'1765   ·   4189   ·   5090   ·   6250   ·   5626   ·   5720   ·   7523   ·   7554   ·   2039   ·   6564'},
  {ids:[2015],scale:31,midX:-276.4,midZ:-34,degrees:94,tilt:0,lift:0.63,file:'luz-south.png',title:'Ferreira Borges',date:'Четыре уровня напротив церкви'},
  {ids:[2015],scale:74,midX:-276.4,midZ:-34,degrees:94,tilt:0,lift:-4.75,file:'luz-arc.png',title:'Две разные оси',date:'Светлые боковые поля и скруглённый балкон'},
  {ids:[2015],scale:123,midX:-276.4,midZ:-34,degrees:94,tilt:0,lift:0.34,file:'luz-window.png',title:'Вход и витрина',date:'Узкая дверь слева на подъёме'},
  {ids:[2015],camera:{eye:29.4,street:27.7,rise:0},legend:'2015',scale:418,midX:-285.9,midZ:-34.24,degrees:90,tilt:25,lift:0,file:'luz-high.png',title:'От лестницы церкви',date:'Асимметричные проёмы'},
  {ids:[2591,591,5170,5062,2516],camera:{eye:21.8,street:20.1,rise:0},legend:'2591   ·   591   ·   5170   ·   5062   ·   2516',scale:1240,midX:-326.76,midZ:-26.3,degrees:25,tilt:16,lift:0,file:'luz-gap.png',title:'Двор за церковью',date:'От площади за 2591 видна лишь часть двора'},
  {ids:[2516,5170,5062,591,2591],camera:{eye:27.5,street:25.9,rise:0},legend:'2516   ·   5170   ·   5062   ·   591   ·   2591',scale:571,midX:-285.18,midZ:-54.78,degrees:281,tilt:11,lift:0,file:'luz-court.png',title:'За апсидой',date:'Двор с верхней улицы, перед домами апсида'},
  {ids:[2516,3343,3277,4562,5704,4221],scale:33.52,midX:-290.5,midZ:-84.35,degrees:-92,tilt:0,lift:0.52,file:'luz-west.png',title:'Западная сторона',date:'От ограды к двум узким лавкам'},
  {ids:[3623,2502,5694,3644],scale:33.31,midX:-281.4,midZ:-87.5,degrees:92,tilt:0,lift:0.72,file:'luz-east.png',title:'Восточная сторона',date:'От белого дома до соседа красного фасада'},
  {ids:[3644],scale:114,midX:-280.55,midZ:-72.7,degrees:87.1,tilt:0,lift:0.95,file:'luz-shops.png',title:'Две лавки',date:'Два входа и четыре витринных поля'},
  {ids:[3644],scale:84,midX:-280.55,midZ:-72.7,degrees:87.1,tilt:0,lift:-3.56,file:'luz-sashes.png',title:'Разные рамы',date:'Пять осей, над левой лавкой мелкие стёкла'},
  {ids:[3644],scale:86,midX:-280.55,midZ:-72.7,degrees:87.1,tilt:-5,lift:-11.5,file:'luz-gallery.png',title:'Галерея у свеса',date:'Пятый ряд и верхняя решётка'},
  {ids:[3644,5694,2502],camera:{eye:28.5,street:26.8,rise:0},legend:'3644   ·   5694   ·   2502',scale:379,midX:-285.58,midZ:-75.33,degrees:84,tilt:29,lift:0,file:'luz-clock.png',title:'От высокого тротуара',date:'Два соседних фасада ведущей'},
  {ids:[5704,4221],scale:36.2,midX:-291.3,midZ:-102.3,degrees:-90,tilt:0,lift:1.05,file:'luz-tile.png',title:'Дом с плиткой и белый сосед',date:'Пять уровней слева, четыре справа'},
  {ids:[5704],scale:115,midX:-291.3,midZ:-98.95,degrees:-90,tilt:0,lift:0.66,file:'luz-glass.png',title:'Узкая дверь слева',date:'Вход в лавку между витринами'},
  {ids:[5704],scale:51,midX:-291.3,midZ:-98.95,degrees:-90,tilt:0,lift:-3.12,file:'luz-strip.png',title:'Витрина над магазином',date:'Выше два ряда парных окон и длинный балкон'},
  {ids:[4221],scale:145,midX:-291.3,midZ:-104.9,degrees:-90,tilt:0,lift:0.72,file:'luz-ramp.png',title:'Два соседних входа',date:'Пандус, поручень и ступени слева. Отдельная дверь справа'},
  {ids:[4221],scale:65,midX:-291.3,midZ:-104.9,degrees:-90,tilt:0,lift:-3.88,file:'luz-long.png',title:'Три разных ряда',date:'На третьем этаже общий балкон, на четвёртом одиночный'},
  {ids:[4221,5704,4562],camera:{eye:25.35,street:23.48,rise:0},legend:'4221   ·   5704   ·   4562',scale:522,midX:-288.15,midZ:-104.5,degrees:263,tilt:-10,lift:0,file:'luz-rail.png',title:'Проход вдоль магазинов',date:'Широкий вход на уровне улицы'},
  {ids:[5694,2502,3623],scale:63,midX:-281.6,midZ:-92.45,degrees:91,tilt:0,lift:0.8,file:'luz-mint.png',title:'Проверка записей ведущей',date:'Первый и второй этажи у входов'},
  {ids:[2516,3343,3277,4562],scale:35.8,midX:-290.3,midZ:-78.38,degrees:-92,tilt:0,lift:0.5,file:'luz-lead.png',title:'Проверка западной стороны',date:'Участок у ограды и продолжающий его ряд'},
  {ids:[3024],scale:32.5,midX:-308.15,midZ:-23.45,degrees:80.7,tilt:1,lift:0.38,file:'stair-front.png',title:'Praça do Comércio',date:'Пять уровней над площадью'},
  {ids:[3024],scale:121,midX:-308.15,midZ:-23.45,degrees:80.7,tilt:0,lift:0.14,file:'stair-low.png',title:'Вход с площади',date:'Один проём с проходом между боковыми стёклами'},
  {ids:[3024],scale:87,midX:-308.15,midZ:-23.45,degrees:80.7,tilt:0,lift:-6.49,file:'stair-pair.png',title:'Общие балконы над площадью',date:'Парные двери двух ярусов'},
  {ids:[3024],scale:81,midX:-308.15,midZ:-23.45,degrees:80.7,tilt:-6,lift:-12.63,file:'stair-fronttop.png',title:'Окна над площадью',date:'Решётки, фриз и слуховое окно'},
  {ids:[3024],scale:36,midX:-289.9,midZ:-27.6,degrees:-90,tilt:0,lift:-4,file:'stair-upper.png',title:'Rua Ferreira Borges',date:'Три уровня на верхней улице'},
  {ids:[3024],scale:132,midX:-289.9,midZ:-27.6,degrees:-90,tilt:0,lift:-4.65,file:'stair-doors.png',title:'Входы с Rua Ferreira Borges',date:'Два входа и две витрины'},
  {ids:[3024],scale:77,midX:-289.9,midZ:-27.6,degrees:-90,tilt:0,lift:-9.93,file:'stair-scrolls.png',title:'Rua Ferreira Borges',date:'Общий балкон над тремя осями и одинарный выше'},
  {ids:[3024],scale:32.5,midX:-299.7,midZ:-29.65,degrees:158.8,tilt:1,lift:0.48,file:'stair-side.png',title:'Escadas de São Tiago',date:'Шесть осей над лестницей'},
  {ids:[3024],scale:86,midX:-299.7,midZ:-29.65,degrees:158.8,tilt:0,lift:-0.12,file:'stair-arches.png',title:'Арки над лестницей',date:'Частично скрытые пороги следуют рельефу проекта'},
  {ids:[3024],scale:83,midX:-299.7,midZ:-29.65,degrees:158.8,tilt:0,lift:-9.91,file:'stair-rails.png',title:'Escadas de São Tiago',date:'По краям среднего ряда видны решётки'},
  {ids:[3024],scale:56,midX:-299,midZ:-26,degrees:133,tilt:20,lift:-11,file:'stair-roof.png',title:'Вид со стороны церкви',date:'На скате у лестницы четыре слуховых окна и труба'},
  {ids:[3024],camera:{eye:28,street:26.15,rise:0},legend:'3024',scale:574,midX:-284.85,midZ:-44.3,degrees:212,tilt:14,lift:0,file:'stair-lane.png',title:'От Visconde da Luz',date:'Вид с северо-востока'},
  {ids:[3024],camera:{eye:28,street:26.15,rise:0},legend:'3024',scale:395,midX:-284.5,midZ:-25.3,degrees:278,tilt:25,lift:0,file:'stair-hill.png',title:'С верхней улицы',date:'Вид с востока'},
  {ids:[3024],camera:{eye:21.9,street:20.3,rise:0},legend:'3024',scale:657,midX:-327,midZ:-19.2,degrees:76,tilt:22,lift:0,file:'stair-square.png',title:'С площади',date:'Вид с юго-запада'},
  {ids:[3024],camera:{eye:21.9,street:20.3,rise:0},legend:'3024',scale:589,midX:-326,midZ:-41,degrees:127,tilt:17,lift:0,file:'stair-return.png',title:'С нижней площадки',date:'Вид с северо-запада'},
  {ids:[591],collegeSite:'sao-tiago',legend:'591   ·   Именная модель без окружения',scale:37,midX:2,midZ:0,degrees:0,tilt:3,lift:3.35,file:'stair-church.png',title:'São Tiago   /   Площадь',date:'Западный вход'},
  {ids:[591],collegeSite:'sao-tiago',legend:'591   ·   Именная модель без окружения',scale:36,midX:2,midZ:-11,degrees:-90,tilt:5,lift:3.35,file:'stair-churchside.png',title:'São Tiago   /   Лестница',date:'Южный портал'},
  {ids:[591],collegeSite:'sao-tiago',legend:'591   ·   Именная модель без окружения',scale:40,midX:2,midZ:-25,degrees:-164,tilt:0,lift:2.75,file:'stair-churchrear.png',title:'São Tiago   /   Верхняя улица',date:'Восточная стена с двумя заложенными арками'},
  {ids:[2791,4949,2591],scale:33.8,midX:-326.7,midZ:-49,degrees:-15,tilt:2,lift:.48,file:'walk-row.png',title:'Praça do Comércio   /   Три фасада у входа на Eduardo Coelho',date:'С площади видны шесть, шесть и четыре уровня'},
  {ids:[2791,4949,2591],camera:{eye:20.8,street:19.2,rise:0},legend:'Слева 2791   ·   Узкий 4949   ·   Справа 2591',scale:506,midX:-327,midZ:-35,degrees:353,tilt:21,file:'walk-square.png',title:'Praça do Comércio   /   От центра площади',date:'Декабрь 2018, декабрь 2017 и май 2014   ·   Положение камеры приблизительное'},
  {ids:[2791,4949],camera:{eye:20.9,street:19.2,rise:0},legend:'2791   ·   Слева вход с боковой улицы',scale:710,midX:-341.2,midZ:-42.3,degrees:45,tilt:8,file:'walk-porch.png',title:'2791   /   Угол у Eduardo Coelho',date:'Опора, две ступени и витрины   ·   Глубина условна'},
  {ids:[2791],camera:{eye:20.9,street:19.2,rise:0},legend:'2791   ·   Из Eduardo Coelho в сторону площади',scale:1040,midX:-340.5,midZ:-48.76,degrees:90,tilt:-2,file:'walk-stairs.png',title:'2791   /   Под крытым углом',date:'Ступени ведут к внутреннему стеклу   ·   Форма и расстояние за поворотом неизвестны'},
  {ids:[2791],camera:{eye:20.9,street:19.2,rise:0},legend:'2791   ·   Вторая сторона того же прохода',scale:905,midX:-342,midZ:-52.5,degrees:124,tilt:2,file:'walk-turn.png',title:'2791   /   Вид из Rua Eduardo Coelho',date:'Доступен только угол   ·   Окна дальше вдоль улицы требуют проверки'},
  {ids:[2791],scale:166,midX:-333,midZ:-48.1,degrees:-11.8,tilt:.5,lift:.16,file:'walk-shop.png',title:'2791   /   Первый этаж',date:'Вместо первой витрины проход   ·   Низкие зелёные перекладины на двух оставшихся'},
  {ids:[2791],scale:122,midX:-333,midZ:-48.1,degrees:-11.8,tilt:-4,lift:-3.56,file:'walk-green.png',title:'2791   /   Общий балкон на восьми опорах',date:'Четыре пары кронштейнов   ·   Короткие окна снизу и фрамуги над дверями'},
  {ids:[4949],scale:33,midX:-326.4,midZ:-49.7,degrees:-16.9,tilt:1,lift:.35,file:'walk-six.png',title:'4949   /   Шесть этажей',date:'Три пары, три окна с мелкой сеткой, за свесом ряд из четырёх рам'},
  {ids:[4949],scale:78,midX:-326.4,midZ:-49.7,degrees:-15,tilt:-4,lift:-3.16,file:'walk-lantern.png',title:'4949   /   Средние этажи',date:'Наружный блок и фонарь между парами окон'},
  {ids:[4949],scale:94,midX:-326.4,midZ:-49.7,degrees:-16.9,tilt:-6,lift:-12.85,file:'walk-attic.png',title:'4949   /   Верхние окна и щипец',date:'Три вертикальные стойки в остеклении под коньком   ·   Скаты со двора не видны'},
  {ids:[2591],scale:41,midX:-320.8,midZ:-48.75,degrees:8,tilt:4,lift:.59,file:'walk-pink.png',title:'2591   /   Уступ у São Tiago',date:'По одному окну на торце   ·   На площади три оси'},
  {ids:[2591],scale:123,midX:-320.2,midZ:-48.75,degrees:-18.7,tilt:-5,lift:-4.21,file:'walk-light.png',title:'2591   /   Окна и общий балкон',date:'Мелкий переплёт окон   ·   Три двери с фрамугами и четыре опоры под плитой'},
  {ids:[4949,2591],scale:121,midX:-322.8,midZ:-49.5,degrees:11,tilt:4,lift:.36,file:'walk-step.png',title:'4949 и 2591   /   Уступ между домами',date:'Витрина на торце и ступень под зелёным остеклением'},
  {ids:[4949,2591],scale:128,midX:-322.8,midZ:-49.5,degrees:-17,tilt:0,lift:.26,file:'walk-doors.png',title:'4949 и 2591   /   Входы и витрины',date:'Ручка у правого края стекла у 4949   ·   У 2591 углублённый вход с решётчатой фрамугой'},
  {ids:[4551,3714,7455,7355],scale:35,midX:-325,midZ:-75,degrees:0,tilt:22,lift:5.7,legend:'4551 на западе   ·   3714 на севере   ·   7455 и 7355 справа',file:'walk-west.png',title:'Travessa da Rua Velha   /   Дворы от площади',date:'Только данные проекта   ·   Проход за поворотом не снят'},
  {ids:[4551,3714,7455,7355],scale:29,midX:-325,midZ:-75,degrees:98,tilt:21,lift:6.62,legend:'Ближний 4551   ·   За поворотом 3714, 7455 и 7355',file:'walk-east.png',title:'Travessa da Rua Velha   /   От Eduardo Coelho',date:'С другой стороны   ·   Четыре участка остаются без подтверждения'},
  {ids:[3343,2516],scale:24.6,midX:-290,midZ:-72,degrees:-92,tilt:5,lift:.6,file:'walk-lead.png',title:'Rua Visconde da Luz   /   Две записи ведущей',date:'На фото у 2516 семь осей, у 3343 пять уровней   ·   Есть расхождения с пробой'},
  {ids:[6198,3894,7484,7075,7122,7174,6913,6071],camera:{eye:20.9,street:19.16,rise:0},legend:'Слева 3894   ·   Прямо 6198   ·   Справа 7484',scale:510,midX:-340.78,midZ:-98.81,degrees:152,tilt:13,file:'velha-entry.png',title:'Rua Velha   /   Поворот с Eduardo Coelho',date:'Ноябрь 2024   ·   Точка в модели выбрана по видимым углам'},
  {ids:[6198],scale:40.5,midX:-335.3,midZ:-90,degrees:141,tilt:2,lift:.48,file:'velha-corner.png',title:'6198   /   Угол Rua Velha и Eduardo Coelho',date:'Пять ярусов   ·   Балкон огибает угол на четвёртом'},
  {ids:[6198],scale:92,midX:-333.45,midZ:-91.9,degrees:180,tilt:3,lift:-9.75,file:'velha-verge.png',title:'6198   /   Свес и решётка в проёме',date:'Круглые окна, подшивка, резная кромка и подкосы   ·   Скаты не проверены'},
  {ids:[6198],scale:116,midX:-333.6,midZ:-91.9,degrees:180,tilt:0,lift:.22,file:'velha-panel.png',title:'6198   /   Вход и боковая витрина на Rua Velha',date:'Жёлтая дверь из двух полотен с фрамугой   ·   Прямоугольная витрина справа'},
  {ids:[6198],camera:{eye:20.86,street:19.16,rise:0},legend:'6198   ·   Под свесом две круглые отдушины',scale:1140,midX:-340.78,midZ:-98.81,degrees:137,tilt:48,file:'velha-up.png',title:'Уровень улицы   /   Взгляд вверх с перекрёстка',date:'Верхняя дверь за плоской решёткой и поворот общего балкона'},
  {ids:[3894],scale:31,midX:-338.5,midZ:-99.85,degrees:52,tilt:4,lift:.41,file:'velha-five.png',title:'3894   /   Пять осей и общий балкон',date:'Этажность уже была исправлена на прошлом обходе'},
  {ids:[3894],scale:145,midX:-338.5,midZ:-99.85,degrees:52,tilt:0,lift:.19,file:'velha-doors.png',title:'3894   /   Три входа и одна витрина',date:'Rua Eduardo Coelho   ·   Стекло, дерево, витрина с глухим низом, парные ручки'},
  {ids:[3894],scale:123,midX:-338.5,midZ:-99.85,degrees:52,tilt:-4,lift:-4.43,file:'velha-rail.png',title:'3894   /   Переплёты и опоры',date:'Пять деревянных рам под непрерывной плитой и кольца в ограждении'},
  {ids:[3894],camera:{eye:20.79,street:19.09,rise:0},legend:'3894   ·   Дверь в глубине между двумя скошенными витринами',scale:565,midX:-342.4,midZ:-100.26,degrees:34,tilt:0,file:'velha-inset.png',title:'Уровень улицы   /   Вход в лавку',date:'Первый проём слева   ·   Дверь, две боковины и утопленный порог'},
  {ids:[7484,7122],scale:42,midX:-341.5,midZ:-98.5,degrees:247,tilt:3,lift:.38,file:'velha-west.png',title:'7484   /   Светлая лавка напротив поворота',date:'Две оси   ·   Синий сосед показан для привязки'},
  {ids:[7484],scale:165,midX:-340.5,midZ:-96.25,degrees:246.3,tilt:0,lift:.18,file:'velha-glass.png',title:'7484   /   Дверь в сплошном остеклении',date:'Ручка у середины, две решётки, свёрнутый тент и наружный блок'},
  {ids:[6913,1248,4716,4717],scale:23.5,midX:-319,midZ:-99,degrees:2,tilt:16,lift:3.58,legend:'С запада   ·   6913   ·   1248   ·   4716   /   4717 за передним рядом',file:'velha-north.png',title:'Rua Velha   /   Северный ряд за поворотом',date:'Прямого вида нет   ·   Этажность 1248 требует проверки с улицы'},
  {ids:[6071,6260,7965],scale:32,midX:-317,midZ:-87,degrees:189,tilt:16,lift:4.7,legend:'С востока   ·   7965   ·   6260   ·   6071',file:'velha-south.png',title:'Rua Velha   /   Южный ряд за поворотом',date:'По данным проекта   ·   Три этажа 6260 с улицы не подтверждены'},
  {ids:[3277,4562],scale:35,midX:-291,midZ:-89.7,degrees:268,tilt:1,lift:.5,file:'velha-luz.png',title:'Rua Visconde da Luz   /   Две записи ведущей',date:'Для сверки   ·   Низ 3277 и балкон третьего этажа 4562 требуют уточнения'},
  {ids:[802],scale:74,midX:-500.1,midZ:-107.6,degrees:127,tilt:3,lift:-3.7,file:'almo-columns.png',title:'Rua da Louça   /   Проверка формы двух балконов у 802',date:'Техническая правка по прежней записи   ·   Колонны от плиты до козырька   ·   Новый осмотр улицы не засчитан'},
  {ids:[4496,3574],scale:44,midX:-367.1,midZ:-101.8,degrees:145,tilt:1,lift:.39,file:'almo-corners.png',title:'Rua das Padeiras   /   Вход в Rua do Almoxarife',date:'Октябрь 2009   ·   Слева два торговых проёма под каменными рамами, справа вход и витрина под арками'},
  {ids:[4496],scale:116,midX:-362.4,midZ:-104.9,degrees:146,tilt:2,lift:.26,file:'almo-stone.png',title:'4496   /   Каменные обрамления',date:'Две низкие витрины   ·   Над каждой высокая глухая вставка и фигурный камень с вырезом'},
  {ids:[4496],scale:71,midX:-362.4,midZ:-104.9,degrees:145.2,tilt:1.5,lift:-4.4,file:'almo-lights.png',title:'4496   /   Две оси со стороны Rua das Padeiras',date:'Ящик с зеленью у левого окна   ·   Общий балкон на третьем этаже   ·   Дальняя стена не сверена'},
  {ids:[3574],scale:56,midX:-372,midZ:-98.5,degrees:144.7,tilt:1,lift:.35,file:'almo-main.png',title:'3574   /   Угол с Rua das Padeiras',date:'Простенок, арочный вход и витрина   ·   Под навесом справа проёмы остались автоматическими'},
  {ids:[3574],camera:{eye:20.67,street:18.97,rise:0},legend:'3574   ·   Слева вход в арке, справа от него витрина, дальше навес',scale:374,midX:-372.71,midZ:-101.84,degrees:144.7,tilt:10,file:'almo-arches.png',title:'Уровень улицы   /   Под средним балконом 3574',date:'Октябрь 2009   ·   Фрамуги, кронштейны и дуги в решётке   ·   Дальняя часть лавки не подтверждена'},
  {ids:[3574],scale:95,midX:-365.6,midZ:-100.9,degrees:234,tilt:7,lift:.16,file:'almo-door.png',title:'3574   /   Боковая дверь выходит в переулок',date:'У правого угла слева дверь, справа узкая витрина под общей дугой   ·   Остальная часть стены не видна'},
  {ids:[3574],scale:73,midX:-366.5,midZ:-102.4,degrees:189,tilt:4,lift:-3.35,file:'almo-turn.png',title:'3574   /   Поворот верхней решётки',date:'Окно над боковым входом   ·   Перила огибают угол под свесом   ·   Число окон в глубине пока не проверено'},
  {ids:[4496,3574,6646,6088,6226,7232,7121,2913,4210,6241,3762],camera:{eye:20.63,street:18.93,rise:.003},legend:'Слева 4496   ·   Справа 3574   ·   За углами лежит непроверенная часть переулка',scale:523,midX:-364.52,midZ:-105.78,degrees:188,tilt:10,file:'almo-entry.png',title:'Уровень улицы   /   Вход на Almoxarife со стороны Padeiras',date:'Контрольный ракурс у перекрёстка   ·   На панораме виден лишь начальный отрезок'},
  {ids:[6646,6226,7121,2913,6241,3762,4164,7540,3511],scale:25.5,midX:-355,midZ:-76,degrees:-121,tilt:19,lift:4.7,legend:'От Padeiras к Eduardo Coelho   ·   У дальней развилки нужен вид с земли',file:'almo-west.png',title:'Западная сторона   /   Участки без прямого обзора',date:'Только геометрия проекта   ·   Этажи и входы не подтверждены'},
  {ids:[4496,6088,7232,4210],scale:27,midX:-354,midZ:-86,degrees:58,tilt:13,lift:2.7,legend:'Слева направо    4496    ·    6088    ·    7232    ·    4210',file:'almo-east.png',title:'Восточная сторона   /   За первым углом',date:'Со стороны переулка панорам нет   ·   Направление и вид стен требуют проверки изнутри улицы'},
  {ids:[7252,3155],camera:{eye:21.12,street:19.5,rise:0},legend:'Слева 7252   ·   Справа край 3155   ·   Ширина прохода по двум углам проекта',scale:650,midX:-353,midZ:-14.8,degrees:-12,tilt:9,file:'veiga-gate.png',title:'Вход в Travessa Adelino Veiga   /   Со стороны главной улицы',date:'Октябрь 2009   ·   Пики над дугой, плотный низ   ·   За решёткой обзора нет'},
  {ids:[7252],scale:55,midX:-357.4,midZ:-18.7,degrees:-4.2,tilt:2,lift:0,file:'veiga-door.png',title:'7252   /   Фасад на Rua Adelino Veiga',date:'Октябрь 2009   ·   Слева вход, справа зелёная маркиза и сетка   ·   Две оси и один балкон'},
  {ids:[1297,2124],scale:35,midX:-338,midZ:-38.5,degrees:-100,tilt:3,lift:.77,file:'veiga-row.png',title:'Со стороны Praça do Comércio   /   От улицы к сужению',date:'Декабрь 2017 и май 2014   ·   Два четырёхэтажных дома   ·   За маркизами низ виден частично'},
  {ids:[1297,2124,2791],legend:'Слева 1297, дальше 2124   ·   Справа вид на 2791 через проход',camera:{eye:21.05,street:19.39,rise:.003},scale:820,midX:-317,midZ:-38.8,degrees:266,tilt:19,file:'veiga-square.png',title:'Praça do Comércio   /   От церкви к лавкам',date:'Ракурс уличной проверки   ·   Без деревьев, скамеек и переносных прилавков на площади'},
  {ids:[1297],scale:74,midX:-336.4,midZ:-32.6,degrees:-102.4,tilt:2,lift:-7.9,file:'veiga-rails.png',title:'1297   /   Над карнизом',date:'Семь отдельных ограждений   ·   В ряду ниже один балкон посередине'},
  {ids:[1297],scale:75,midX:-336.4,midZ:-32.6,degrees:-102.4,tilt:1,lift:.5,file:'veiga-shops.png',title:'1297   /   Входы и витрины',date:'Две маркизы и крайняя лавка справа   ·   За товаром расстановка входов ещё не проверена'},
  {ids:[2124],scale:37,midX:-339.4,midZ:-48.8,degrees:-97,tilt:2,lift:.44,file:'veiga-gable.png',title:'2124   /   Четыре оси до парапета и три под фронтоном',date:'Декабрь 2017 и май 2014   ·   Левая решётка в плоскости стены, справа выступ на три двери'},
  {ids:[2124],scale:84,midX:-339.4,midZ:-48.8,degrees:-84,tilt:2.5,lift:-10.3,file:'veiga-ledge.png',title:'2124   /   Балюстрада и фронтон',date:'Верхний этаж смещён вправо   ·   Профиль со стороны площади, задние скаты видны не полностью'},
  {ids:[4164,2913,3511,2753,5415,6695,3182,7252],legend:'Слева 7252 и 5415   ·   Впереди 3511   ·   Справа 2913 и 4164',scale:17.3,midX:-360,midZ:-50,degrees:-91,tilt:28,lift:10.4,file:'veiga-lane.png',title:'За калиткой   /   Контрольный вид со стороны переулка',date:'Панорамы нет   ·   По пяти и шести этажам за первым рядом нужна проверка с земли'},
  {ids:[7235,7320,5312,7608,7519,1661,3182,5442,6346,5675],camera:{eye:21.3,street:19.2,rise:.016},legend:'Слева 7235, 7320 и 5312   ·   Справа 7608, 7519 и 1661   ·   В глубине 3182',scale:655,midX:-400.6,midZ:-48.14,degrees:63.6,tilt:13,file:'travessa-street.png',title:'Travessa do Paço do Conde   /   От перекрёстка к воротам',date:'Проба с уровня улицы   ·   Дерево за решёткой и мощение не показаны'},
  {ids:[7320,5312,7519,1661,3182,5442,5675],camera:{eye:21.1,street:19.33,rise:.016},legend:'Слева 5312   ·   В просвете 3182   ·   Справа стена у 1661',scale:1180,midX:-391.3,midZ:-52.8,degrees:63.6,tilt:5,file:'travessa-court.png',title:'Из переулка в сторону двора   /   Стык у ворот',date:'Проверка положения решётки   ·   Точное место кроны за ней ещё нужно уточнить'},
  {ids:[7235,7320,5312],scale:55,midX:-389,midZ:-55,degrees:-25,tilt:3,lift:.82,file:'travessa-north.png',title:'Travessa do Paço do Conde   /   От углового 7235 к воротам',date:'Октябрь 2009   ·   Слева прежний угол, рядом две двери и балкон, справа четыре оси'},
  {ids:[7320],scale:55,midX:-391.6,midZ:-54.25,degrees:-8,tilt:4,lift:.57,file:'travessa-pair.png',title:'7320   /   Две раздельные двери',date:'Две рамы с фрамугами   ·   Два выхода на один балкон'},
  {ids:[1661,7519,7608],scale:39,midX:-389,midZ:-52,degrees:153,tilt:2,lift:.55,file:'travessa-south.png',title:'От ворот к Paço do Conde   /   Стена с жёлтым цоколем',date:'Октябрь 2009   ·   У 1661 два уровня были уже до прохода   ·   За стеной деление неизвестно'},
  {ids:[7608],scale:85,midX:-394,midZ:-48,degrees:118,tilt:6,lift:.75,file:'travessa-corner.png',title:'Угол 7608   /   Travessa и Paço do Conde',date:'Два этажа и свет под скатом   ·   Вынос над парой окон на короткой стене'},
  {ids:[7608],scale:87,midX:-394,midZ:-48,degrees:153,tilt:2,lift:.63,file:'travessa-attic.png',title:'7608   /   Торец со стороны переулка',date:'По высотам проекта   ·   Под косым краем два проёма разной высоты'},
  {ids:[5312,1661,3182],legend:'5312 слева   ·   3182 за воротами   ·   1661 справа',scale:55,midX:-380,midZ:-58.5,degrees:62,tilt:2,lift:.59,file:'travessa-gate.png',title:'В створе ворот   /   Двор без дерева из уличного слоя',date:'Границы ворот по углам проекта   ·   Нижние проёмы за ними пока автоматические'},
  {ids:[5312],scale:64,midX:-385,midZ:-57,degrees:6,tilt:5,lift:.88,file:'travessa-lamp.png',title:'5312   /   Четыре оси до ворот',date:'Дверь, окно, входная ниша, окно   ·   Фонарь на выносе   ·   Вид с запада'},
  {ids:[3182],scale:37,midX:-371,midZ:-60,degrees:73,tilt:5,lift:1.15,file:'travessa-end.png',title:'3182 за кроной   /   Видны скат и часть верхнего ряда',date:'Два окна в просвете   ·   Остальные проёмы не проверены   ·   Два уровня предварительно'},
  {ids:[6346,5675,5442,3182,5312],legend:'6346 и 5442 по пять этажей в пробе   ·   Нужна проверка со двора',scale:24,midX:-378,midZ:-66,degrees:13,tilt:29,lift:7.8,file:'travessa-yard.png',title:'Квартал со стороны двора   /   Три закрытых участка',date:'6346, 5675 и 5442 без ручных изменений   ·   Вверху версия на начало обхода'},
  {ids:[6979,4553,3740,3425],scale:38,midX:-401,midZ:-48,degrees:-111,tilt:3,lift:.63,file:'conde-west.png',title:'Rua do Paço do Conde   /   Западный ряд',date:'Октябрь 2009   ·   От арки к лавке под белым навесом   ·   У 3740 три этажа'},
  {ids:[5630,7154,7363,7235],scale:39,midX:-402,midZ:-63,degrees:68,tilt:3,lift:.53,file:'conde-east.png',title:'Rua do Paço do Conde   /   От Padeiras до Travessa',date:'Октябрь 2009   ·   У 5630 исправлена боковая стена   ·   Высоту 7154 изменила прежняя сборка, сверка ещё нужна'},
  {ids:[6209,3295],scale:36,midX:-395,midZ:-41,degrees:64,tilt:5,lift:.94,file:'conde-south.png',title:'Rua do Paço do Conde   /   Боковая стена у площади',date:'Октябрь 2009   ·   У 6209 три этажа вместо пяти   ·   Одна ось на торце 3295'},
  {ids:[3174,5630],scale:36,midX:-409,midZ:-74,degrees:143,tilt:4,lift:.63,file:'conde-north.png',title:'Rua das Padeiras   /   Вход на Paço do Conde',date:'Октябрь 2009   ·   Горшки под окнами и вход под закруглённым балконом'},
  {ids:[3174],legend:'3174   ·   Стык двух улиц',scale:35,midX:-410,midZ:-67,degrees:-155,tilt:9,lift:1.75,file:'conde-corner.png',title:'Поворот с Padeiras   /   Вход на скруглении',date:'Октябрь 2009   ·   Положение окон на дальней стене за вывеской остаётся предположительным'},
  {ids:[1467],scale:32,midX:-490,midZ:-85,degrees:-19,tilt:4,lift:1.04,file:'conde-1467.png',title:'Проверка генератора   /   Переулок у проспекта',date:'1467   ·   Две роллеты и дверь восстановлены по прежней записи   ·   Порядок проёмов от витрины'},
  {ids:[3939],scale:34,midX:-319,midZ:-179,degrees:166,tilt:4,lift:.82,file:'conde-3939.png',title:'Проверка генератора   /   У Corvo и Louça',date:'3939   ·   В конце ряда витрин снова дверь   ·   Дальний край нужно повторно осмотреть'},
  {ids:[2464],scale:32,midX:-316,midZ:-183,degrees:-16,tilt:5,lift:1.08,file:'conde-2464.png',title:'Проверка генератора   /   У Praça 8 de Maio',date:'2464   ·   Боковая стена   ·   Левая витрина под аркой доходит до земли'},
  {ids:[2945],scale:29,midX:-400,midZ:-370,degrees:139,tilt:4,lift:1.06,file:'conde-2945.png',title:'Проверка генератора   /   Beco do Fanado',date:'2945   ·   Три витрины вдоль спуска   ·   Дальняя часть по-прежнему требует проверки'},
  {ids:[2591],scale:33,midX:-322,midZ:-57,degrees:55,tilt:5,lift:1.22,file:'conde-2591.png',title:'Проверка генератора   /   У Eduardo Coelho',date:'2591   ·   Возврат витрины на узкий торец   ·   Примыкающие дома для наглядности скрыты'},
  {ids:[6979,4553],scale:55,midX:-398,midZ:-39,degrees:-109,tilt:3,lift:.66,file:'conde-arch.png',title:'Rua do Paço do Conde   /   Портал и ниша',date:'Октябрь 2009   ·   Белая арка с фонарём слева   ·   Две пары окон справа'},
  {ids:[7235],legend:'7235   ·   На стыке двух улиц',scale:48,midX:-399,midZ:-54,degrees:29,tilt:11,lift:1.04,file:'conde-turn.png',title:'Угол с Travessa do Paço do Conde',date:'Октябрь 2009   ·   Три оси прямо, две сбоку   ·   Видны края кровли, высота из проекта'},
  {ids:[3295,6979],scale:32.5,midX:-391,midZ:-35,degrees:-30,tilt:6,lift:.7,file:'conde-square.png',title:'С Rua Adelino Veiga   /   Вход с юга',date:'Октябрь 2009   ·   Арка напротив лавки   ·   Отдельные балконы над левым входом'},
  {ids:[3740,3425,4553,6698],legend:'6698 за домами улицы   ·   Этажность требует проверки',scale:25,midX:-410,midZ:-49,degrees:-113,tilt:35,lift:7.7,file:'conde-yard.png',title:'Rua do Paço do Conde   /   Внутри квартала',date:'С Adelino Veiga и Padeiras двор не виден   ·   Высокий корпус 6698 пока оставлен без правок'},
  {ids:[2488,4625],scale:42,midX:-452,midZ:-99,degrees:-20,tilt:3,lift:.63,file:'evora-east.png',title:'Rua Simão de Évora   /   Северная сторона у Gala',date:'Март 2022   ·   Лососевая стена с цветочницами и угловой дом с отступом'},
  {ids:[3592,6892,5916],scale:41,midX:-473,midZ:-91,degrees:-20,tilt:3,lift:.58,file:'evora-west.png',title:'Rua Simão de Évora   /   К проспекту',date:'Сентябрь 2026 и март 2022   ·   Сохранность кровли за низким карнизом требует проверки'},
  {ids:[3238,4849],scale:35,midX:-445,midZ:-98,degrees:160,tilt:4,lift:.7,file:'evora-south.png',title:'Rua Simão de Évora   /   Южная сторона от Gala',date:'Март 2022   ·   Вход под маркизой, две витрины и дверь   ·   У соседнего дома две группы по три проёма'},
  {ids:[3238,4625,6025],scale:38,midX:-439,midZ:-105,degrees:-109,tilt:4,lift:1.04,file:'evora-gala.png',title:'Rua Simão de Évora   /   С Rua da Gala',date:'Март 2022 и июнь 2020   ·   Слева ресторан, справа от трёх арок повторная сверка 6025'},
  {ids:[280],legend:'280   ·   Переулок',scale:33,midX:-470.5,midZ:-89,degrees:160,tilt:5,lift:.78,file:'evora-glass.png',title:'Rua Simão de Évora   /   Стеклоблоки и лестница',date:'Март 2022   ·   Две полосы проёмов над каменным цоколем разделены входом в нише'},
  {ids:[280],legend:'280   ·   Уступы крыши',scale:24,midX:-466,midZ:-80,degrees:149,tilt:31,lift:8.29,file:'evora-steps.png',title:'Rua Simão de Évora   /   Две террасы и шахта',date:'Размеры по проекту   ·   Положение оград приблизительно   ·   Число внутренних ярусов ещё предстоит проверить'},
  {ids:[6892,5916,6042,2488],legend:'6892, 5916 и 2488   ·   6042 за низкой частью',scale:31,midX:-464,midZ:-99,degrees:-26,tilt:41,lift:6.25,file:'evora-yard.png',title:'Rua Simão de Évora   /   Двор за низкой стеной',date:'Корпус 6042 и покрытие за уличным карнизом 5916 требуют сверки с высоты'},
  {ids:[5859,3743,3163],legend:'3163 за воротами 5859   ·   Справа 3743',scale:33,midX:-470,midZ:-118,degrees:162,tilt:4,lift:.75,file:'evora-louca.png',title:'Обратная сторона квартала   /   Rua da Louça',date:'Июнь 2026   ·   Два окна над воротами и голубые бортики   ·   6042 скрыт'},
  {ids:[3693,4910],scale:35,midX:-445,midZ:-131,degrees:159,tilt:3,lift:.63,file:'gala-louca.png',title:'Rua da Gala   /   Углы со стороны Louça',date:'Июнь 2026   ·   Слева общая решётка, справа одна верхняя дверь'},
  {ids:[6025,3693],scale:37,midX:-444,midZ:-120,degrees:-101,tilt:3,lift:.63,file:'gala-north.png',title:'Rua da Gala   /   Балконы западной стороны',date:'Март 2022 и июнь 2026   ·   Две люкарны над зелёным балконом уточнены с перекрёстка'},
  {ids:[4910,6636,4681],scale:36,midX:-442,midZ:-120,degrees:73,tilt:3,lift:.63,file:'gala-arches.png',title:'Rua da Gala   /   Восточная сторона от Louça',date:'Март 2022   ·   Стена между соседями показана по июню 2020, до установки лесов'},
  {ids:[4910,6636],scale:35,midX:-434,midZ:-127,degrees:-106,tilt:3,lift:.63,file:'gala-square.png',title:'Rua da Gala   /   На Largo da Maracha',date:'Март 2022 и июнь 2020   ·   Узкий дом до появления сетки   ·   Небольшой перепад свеса не воспроизведён'},
  {ids:[4427,5374,5036,6840],scale:38,midX:-430,midZ:-101,degrees:52,tilt:3,lift:.63,file:'gala-cross.png',title:'Rua da Gala   /   Напротив Simão de Évora',date:'Март 2022   ·   Четыре тёмные рамы слева   ·   Две пары низких ограждений   ·   Красная решётка наверху'},
  {ids:[7271,7163,6909,5307,5744],scale:38,midX:-424,midZ:-86,degrees:-123,tilt:3,lift:.63,file:'gala-west.png',title:'Rua da Gala   /   С запада от Padeiras до поворота',date:'Апрель 2016 и март 2022   ·   Два узких дома справа видны под углом'},
  {ids:[5036,6840,5538,6318],scale:38,midX:-421,midZ:-90,degrees:62,tilt:3,lift:.63,file:'gala-east.png',title:'Rua da Gala   /   Круглые проёмы у входов 45 и 47',date:'Март 2022 и апрель 2016   ·   Пара решёток над дверями   ·   Круглое окно в жёлтой стене'},
  {ids:[7271,6318],scale:43,midX:-416,midZ:-74,degrees:-19,tilt:3,lift:.63,file:'gala-corner.png',title:'Rua da Gala   /   Углы на Rua das Padeiras',date:'Октябрь 2009 и апрель 2016   ·   Две широкие рамы над лавкой слева, три узкие в переулке'},
  {ids:[5374,5036,6840,5538,4796,4486],legend:'4486 слева и 4796 справа, первый план',scale:29,midX:-418,midZ:-98,degrees:-124,tilt:45,lift:8.1,file:'gala-yard.png',title:'Rua da Gala   /   Двор за восточным рядом',date:'По контурам проекта   ·   4796 и 4486 скрыты с улицы   ·   Оба оставлены без правок'},
  {ids:[5511,5817,4922,5895],scale:32,midX:-345,midZ:9,degrees:-14,tilt:5,lift:1.88,file:'azeiteiras-row.png',title:'Rua das Azeiteiras   /   От поворота к Praça do Comércio',date:'Октябрь 2025   ·   Повреждённые стены между низким домом и общим балконом   ·   Требуется более свежий вид'},
  {ids:[5817],scale:38,midX:-348,midZ:7,degrees:10,tilt:19,lift:3.8,file:'azeiteiras-wall.png',title:'Rua das Azeiteiras   /   Участок после обрушения',date:'25 октября 2025   ·   Условная высота сохранившейся кладки   ·   Более свежего вида повреждённого дома нет'},
  {ids:[4922,5895],scale:36,midX:-336,midZ:6,degrees:-36,tilt:6,lift:1.7,file:'azeiteiras-corner.png',title:'Rua das Azeiteiras   /   Общий балкон и стена на площадь',date:'Октябрь 2025, декабрь 2018, май 2014 и октябрь 2009   ·   У розового дома верх за свесом'},
  {ids:[2546],scale:61,midX:-427,midZ:79,degrees:64,tilt:5,lift:1.45,file:'azeiteiras-sota.png',title:'Rua das Azeiteiras   /   Жёлтая стена на Rua da Sota',date:'Декабрь 2017, май 2014 и октябрь 2009   ·   Две двери, одно окно и три круга над карнизом'},
  {ids:[2546,3098],scale:55,midX:-424,midZ:69,degrees:150,tilt:6,lift:1.65,file:'azeiteiras-cafes.png',title:'Rua das Azeiteiras   /   У поворота с Sota',date:'Ноябрь 2026 через стекло и август 2025 с улицы   ·   Видимая часть двух низких фасадов'},
  {ids:[258],scale:35,midX:-422,midZ:56,degrees:-36,tilt:10,lift:3.85,file:'azeiteiras-glass.png',title:'Rua das Azeiteiras   /   Витрины к Beco de Santa Maria',date:'Ноябрь 2026 через стекло   ·   Верх и границы магазинов требуется уточнить'},
  {ids:[258],scale:37,midX:-436,midZ:61,degrees:57,tilt:9,lift:3.15,file:'azeiteiras-west.png',title:'Rua das Azeiteiras   /   Противоположный угол у Sota',date:'Май 2014 и октябрь 2009   ·   Три верхних окна с решётками и понижение у поворота'},
  {ids:[3573],scale:48,midX:-398,midZ:42,degrees:-42,tilt:7,lift:1.98,file:'azeiteiras-arches.png',title:'Rua das Azeiteiras   /   Арки за розовым домом',date:'Август 2025   ·   Пять проёмов внизу   ·   Верхний ярус требует проверки'},
  {ids:[5439,5583,5060,5907],scale:43,midX:-380,midZ:33,degrees:145,tilt:5,lift:1.85,file:'azeiteiras-romal.png',title:'Rua das Azeiteiras   /   По обе стороны от Beco do Romal',date:'Август 2025   ·   5583 отсутствовал в исходной сборке   ·   Слева виден проход к низкой стене'},
  {ids:[5583,5060],scale:29,midX:-376,midZ:37,degrees:169,tilt:36,lift:6.25,file:'azeiteiras-lane.png',title:'Rua das Azeiteiras   /   Вход в Beco do Romal',date:'Август 2025   ·   Сохранён проход   ·   Боковая стена условна до уточнения линии переулка'},
  {ids:[5926,5430,6302],scale:40,midX:-375,midZ:27,degrees:-33,tilt:6,lift:1.65,file:'azeiteiras-ochre.png',title:'Rua das Azeiteiras   /   Мимо охристой стены',date:'Август 2025   ·   Красная дверь 46   ·   У 6302 число ярусов предварительное'},
  {ids:[6217,5511],scale:38,midX:-356,midZ:14,degrees:-33,tilt:6,lift:1.65,file:'azeiteiras-bend.png',title:'Rua das Azeiteiras   /   Низкие дома на повороте',date:'Август и октябрь 2025   ·   Граница витрин у Canivetas требует нового осмотра'},
  {ids:[1244,4633,3537],scale:32.3,midX:-490,midZ:45,degrees:147,tilt:5,lift:1.98,file:'mondego-row.png',title:'Avenida Fernão de Magalhães   /   У реки',date:'Сентябрь 2026   ·   Четыре этажа и пятый с отступом   ·   Один под экраном   ·   Три и мансарда'},
  {ids:[3537],scale:34.5,midX:-504,midZ:53,degrees:102,tilt:7,lift:2.24,file:'mondego-corner.png',title:'Avenida Fernão de Magalhães   /   Скос у реки',date:'Сентябрь 2026   ·   Семь арок и два ряда каменных балконов   ·   Венец над углом'},
  {ids:[3537],scale:35.5,midX:-503,midZ:53,degrees:65,tilt:4,lift:1.55,file:'mondego-roof.png',title:'Avenida Fernão de Magalhães   /   Тёмная мансарда',date:'Сентябрь 2026   ·   Две круглые люкарны и высокая средняя на каждой стороне'},
  {ids:[1244],scale:34.7,midX:-483,midZ:41,degrees:131,tilt:18,lift:6.32,file:'mondego-upper.png',title:'Avenida Fernão de Magalhães   /   У остановки',date:'Сентябрь 2026   ·   Три группы окон   ·   Пятый уровень за парапетом'},
  {ids:[1255,2430,2260],scale:30.3,midX:-474,midZ:-31,degrees:68,tilt:6,lift:2.64,file:'mondego-balcony.png',title:'Avenida Fernão de Magalhães   /   К Rua das Padeiras',date:'Сентябрь 2026   ·   Двенадцать раздельных балконов и две лоджии на правом краю'},
  {ids:[1255],scale:45,midX:-473,midZ:-46,degrees:137,tilt:9,lift:3.3,file:'mondego-blue.png',title:'Rua das Padeiras   /   Семь осей',date:'Сентябрь 2026 и октябрь 2009   ·   Три круглые люкарны и три высокие'},
  {ids:[1244],scale:32,midX:-482,midZ:41,degrees:204,tilt:8,lift:2.7,file:'mondego-sota.png',title:'Rua da Sota   /   За деревом у остановки',date:'Сентябрь 2026, март 2023 и май 2014   ·   Часть торца скрыта листвой'},
  {ids:[1255,5468],scale:37.2,midX:-482,midZ:-57,degrees:32,tilt:14,lift:4.55,file:'mondego-shop.png',title:'Avenida Fernão de Magalhães   /   Аптека и голубой угол',date:'Сентябрь 2026   ·   Понижение над входом   ·   С Padeiras дополнительно видна высокая лента окон'},
  {ids:[6923,7381,6569,6233],scale:42,midX:-462,midZ:-4,degrees:61,tilt:6,lift:1.9,file:'mondego-small.png',title:'Avenida Fernão de Magalhães   /   У Rua Adelino Veiga',date:'Сентябрь 2026   ·   Две разные мансарды   ·   Глухой торец справа, роспись не воспроизводилась'},
  {ids:[6233],scale:51,midX:-457.5,midZ:7.5,degrees:139,tilt:6,lift:2.4,file:'mondego-door.png',title:'Rua Adelino Veiga   /   Вход с фрамугой',date:'Сентябрь 2026 и октябрь 2009   ·   Низкие решётки под общим балконом'},
  {ids:[6569],scale:45.5,midX:-461,midZ:-4.2,degrees:3,tilt:5,lift:2.23,file:'mondego-cafe.png',title:'Avenida Fernão de Magalhães   /   Поворот в переулок',date:'Сентябрь 2026   ·   С торца кафе два верхних окна   ·   Внизу витрина в глубине переулка'},
  {ids:[1120],scale:30.7,midX:-496,midZ:-23,degrees:-112,tilt:5,lift:2.49,file:'mondego-hotel.png',title:'Avenida Fernão de Magalhães   /   Длинный фасад',date:'Сентябрь 2026   ·   Четыре балкона слева, большая лоджия справа и окна со сдвигом на втором этаже'},
  {ids:[1120],scale:26.4,midX:-496,midZ:-23,degrees:-163,tilt:8,lift:2.43,file:'mondego-return.png',title:'Avenida Fernão de Magalhães   /   Со стороны António Granjo',date:'Сентябрь 2026   ·   Тёмная вертикальная полоса и малые балконы'},
  {ids:[3007,2449],scale:34,midX:-491,midZ:6,degrees:-23,tilt:6,lift:2.21,file:'mondego-hall.png',title:'Avenida Fernão de Magalhães   /   К станции',date:'Сентябрь 2026   ·   Высокие ворота и заполненные проёмы   ·   Поднятый левый край'},
  {ids:[3007,2449],scale:32.1,midX:-489,midZ:5,degrees:-69,tilt:11,lift:3.54,file:'mondego-curve.png',title:'Avenida Fernão de Magalhães   /   У поворота',date:'Сентябрь 2026   ·   Лососевые поля, общая витрина и верхний пояс за карнизом'},
  {ids:[906,1231,1436],scale:18.8,midX:-581,midZ:-220,degrees:-112,tilt:9,lift:1.96,file:'magalhaes-row.png',title:'Avenida Fernão de Magalhães   /   К пожарной части',date:'Сентябрь 2026   ·   От угла до лавки шесть, пять и четыре верхние полосы над антресолями'},
  {ids:[906,1231,1436],scale:15.7,midX:-579,midZ:-220,degrees:-120,tilt:33,lift:10.6,file:'magalhaes-steps.png',title:'Avenida Fernão de Magalhães   /   Верхние объёмы',date:'Высота уступов по данным DGT   ·   Тыльные грани приблизительны'},
  {ids:[1429,2904],scale:34,midX:-546,midZ:-222,degrees:66,tilt:5,lift:1.92,file:'magalhaes-arches.png',title:'Avenida Fernão de Magalhães   /   Четыре арки',date:'Сентябрь 2026   ·   Каменные балконы над арками и шесть окон в черепичной полосе'},
  {ids:[668,1491],legend:'668 на первом плане, 1491 за ним',scale:43,midX:-530,midZ:-233,degrees:-115,tilt:6,lift:2.4,file:'magalhaes-olaio.png',title:'Avenida Fernão de Magalhães   /   Со стороны Rua Pedro Olaio',date:'Июнь 2026   ·   Две арки у 668, за ним скрыт 1491'},
  {ids:[1436,3375,3495],scale:18.9,midX:-583,midZ:-194,degrees:-11,tilt:11,lift:2.63,file:'magalhaes-oleiros.png',title:'Avenida Fernão de Magalhães   /   Северная сторона Oleiros',date:'Сентябрь 2026   ·   Два ряда по пять балконов, верхний уступ скрыт с улицы'},
  {ids:[1436],scale:17.5,midX:-574,midZ:-203,degrees:-57,tilt:13,lift:2.53,file:'magalhaes-tower.png',title:'Avenida Fernão de Magalhães   /   Угловая башня',date:'Сентябрь 2026   ·   По шесть полос окон с двух сторон и отступ за кромкой'},
  {ids:[2696,1999,2627],scale:31,midX:-578,midZ:-177,degrees:169,tilt:6,lift:2.6,file:'magalhaes-south.png',title:'Avenida Fernão de Magalhães   /   Южная сторона Oleiros',date:'Сентябрь 2026   ·   Разделённые входы, ворота и глухой торец со стороны пустыря'},
  {ids:[2696,6073,1999],scale:34,midX:-561,midZ:-174,degrees:-135,tilt:6,lift:2.54,file:'magalhaes-corner.png',title:'Avenida Fernão de Magalhães   /   Голубой угол',date:'Сентябрь 2026   ·   Ось входа на срезе и отдельные тёмные ворота'},
  {ids:[6073,2050,6881,7060,1999,2696],legend:'Вдоль 2050   ·   место 6881 у остановки',scale:29,midX:-566,midZ:-159,degrees:-22,tilt:14,lift:4.4,file:'magalhaes-stop.png',title:'Avenida Fernão de Magalhães   /   У остановки',date:'Сентябрь 2026   ·   Убран закрытый корпус 6881, за стеной остаётся двор'},
  {ids:[3150,827,1812,229],legend:'3150, 827 и 1812   ·   позади 229',scale:20.5,midX:-569,midZ:-109,degrees:158,tilt:13,lift:5.39,file:'magalhaes-lane.png',title:'Avenida Fernão de Magalhães   /   Вдоль Azinhaga da Pitorra',date:'Сентябрь 2026 и март 2015   ·   Продольные скаты и смена материала'},
  {ids:[3150,827,1812,229],scale:17.8,midX:-566,midZ:-106,degrees:-39,tilt:31,lift:11.38,file:'magalhaes-yard.png',title:'Avenida Fernão de Magalhães   /   Склады кооператива',date:'Сентябрь 2026   ·   Со двора   ·   Задние помещения видны частично'},
  {ids:[1467,2361],scale:32.4,midX:-495,midZ:-82,degrees:67,tilt:10,lift:2.17,file:'magalhaes-bazar.png',title:'Avenida Fernão de Magalhães   /   У Simão de Évora',date:'Сентябрь 2026   ·   Выпуклые решётки, стеклянные поля и въезд справа'},
  {ids:[1467,2361],scale:24.6,midX:-493,midZ:-81,degrees:48,tilt:31,lift:7.36,file:'magalhaes-alley.png',title:'Avenida Fernão de Magalhães   /   Над переулком',date:'Сентябрь 2026 и март 2022   ·   Очертание кровель приблизительное'},
  {ids:[208],scale:33,midX:-517,midZ:-77,degrees:-112,tilt:5,lift:1.56,file:'magalhaes-school.png',title:'Avenida Fernão de Magalhães   /   Входы над цоколем',date:'Сентябрь 2026   ·   Второй этаж в середине, четыре лестницы и две звонницы'},
  {ids:[208],scale:26.7,midX:-526,midZ:-77,degrees:-134,tilt:22,lift:8.35,file:'magalhaes-schoolside.png',title:'Avenida Fernão de Magalhães   /   Скаты над крыльями',date:'Сентябрь 2026   ·   Форма в глубине требует проверки, цоколь не считается этажом'},
  {ids:[492,532,1362],scale:21,midX:-620,midZ:-400,degrees:59,tilt:6,lift:2.1,file:'avenue-corner.png',title:'Avenida Fernão de Magalhães   /   Поворот от кольца',date:'Сентябрь 2026   ·   Справа от голубого угла видна низкая крыша 532'},
  {ids:[532,492],scale:34,midX:-630,midZ:-419,degrees:126,tilt:6,lift:2.9,file:'avenue-blue.png',title:'Avenida Fernão de Magalhães   /   Павильон у кольца',date:'Сентябрь 2026   ·   К кольцу обращены по два стеклянных проёма каждого соседа'},
  {ids:[1362,2293,2443],scale:26,midX:-609,midZ:-373,degrees:67,tilt:5,lift:2.4,file:'avenue-row.png',title:'Avenida Fernão de Magalhães   /   Три фасада',date:'Сентябрь 2026   ·   Три ряда над витринами у всех трёх домов'},
  {ids:[1362,2293,2443,303],scale:14.5,midX:-599,midZ:-349,degrees:67,tilt:35,lift:10,file:'avenue-roofs.png',title:'Avenida Fernão de Magalhães   /   Скаты за карнизами',date:'DGT 2024 и 2025   ·   Стык покрытий требует проверки'},
  {ids:[303],scale:29,midX:-594,midZ:-326,degrees:67,tilt:4,lift:2,file:'avenue-garage.png',title:'Avenida Fernão de Magalhães   /   Четыре гаражных проёма',date:'Сентябрь 2026   ·   Два крыла по пять осей и три окна над центральной дверью'},
  {ids:[406],scale:32,midX:-573,midZ:-293,degrees:68,tilt:6,lift:2.4,file:'avenue-arcade.png',title:'Avenida Fernão de Magalhães   /   Галерея у Carmo',date:'Сентябрь 2026   ·   Со стороны проспекта три ряда остекления над торговой галереей'},
  {ids:[406],scale:31,midX:-571,midZ:-288,degrees:-32,tilt:7,lift:3,file:'avenue-carmo.png',title:'Avenida Fernão de Magalhães   /   Вид с Rua do Carmo',date:'Июнь 2026   ·   Четыре верхних ряда и открытый угол'},
  {ids:[406],scale:26,midX:-569,midZ:-291,degrees:18,tilt:24,lift:7.6,file:'avenue-turn.png',title:'Avenida Fernão de Magalhães   /   Переменная высота на углу',date:'Сентябрь и июнь 2026   ·   Внутренняя часть приблизительна'},
  {ids:[15],scale:20,midX:-628,midZ:-338,degrees:-123,tilt:2,lift:2.1,file:'avenue-steps.png',title:'Avenida Fernão de Magalhães   /   Ступенчатый фасад',date:'Сентябрь 2026   ·   Три ряда ленточных окон и приподнятый угол у остановки'},
  {ids:[15,576],scale:11.3,midX:-665,midZ:-333,degrees:-156,tilt:27,lift:17.4,file:'avenue-decks.png',title:'Avenida Fernão de Magalhães   /   Террасы и салон',date:'Вид с кольца   ·   Высоты DGT 2024, стыки над дворами приблизительны'},
  {ids:[15],scale:18,midX:-689,midZ:-298,degrees:56,tilt:6,lift:2,file:'avenue-back.png',title:'Avenida Fernão de Magalhães   /   Тыл со стороны станции',date:'Сентябрь 2026   ·   Два ряда за вертикальными рёбрами и служебные входы'},
  {ids:[576],scale:31,midX:-675,midZ:-362,degrees:137,tilt:9,lift:3.7,file:'avenue-salon.png',title:'Avenida Fernão de Magalhães   /   Автосалон в проезде',date:'Сентябрь 2026   ·   Дальняя часть за машинами видна лишь фрагментами'},
  {ids:[317],scale:26,midX:-605,midZ:-295,degrees:-112,tilt:6,lift:2,file:'avenue-hotel.png',title:'Avenida Fernão de Magalhães   /   Остекление гостиницы',date:'Сентябрь 2026   ·   Пять уровней по фасаду, шестой за кромкой'},
  {ids:[1439,2062,317],scale:18.8,midX:-603,midZ:-277,degrees:-112,tilt:22,lift:6.6,file:'avenue-line.png',title:'Avenida Fernão de Magalhães   /   Уступ за стеклянной стеной',date:'Сентябрь 2026   ·   Граница ската и плоской части гостиницы приблизительна'},
  {ids:[1439,2062],scale:32,midX:-594,midZ:-263,degrees:-112,tilt:5,lift:2,file:'avenue-fire.png',title:'Avenida Fernão de Magalhães   /   Пожарная часть и сосед',date:'Сентябрь 2026   ·   Три арки под общим балконом, узкая башня слева'},
  {ids:[881,863,1241],scale:23.5,midX:-549,midZ:-353,degrees:-142,tilt:7,lift:2.7,file:'simoes-block.png',title:'Rua de Simões de Castro   /   Над магазинами',date:'Июнь и сентябрь 2026   ·   Слева десять окон в ряду, справа пять лоджий'},
  {ids:[1241,863],scale:18.8,midX:-557,midZ:-360,degrees:-162,tilt:36,lift:9.52,file:'simoes-roof.png',title:'Rua de Simões de Castro   /   Уступы над улицей',date:'Верхние ярусы по модели   ·   План и отметки DGT 2024 и 2025'},
  {ids:[881,863,1241],scale:16.5,midX:-550,midZ:-353,degrees:-109,tilt:31,lift:11,file:'simoes-heights.png',title:'Rua de Simões de Castro   /   Надстройки',date:'Плоский верх и уступ у 881 по DGT 2024   ·   Функция надстройки не подтверждена'},
  {ids:[1241],scale:24.5,midX:-565,midZ:-367,degrees:-188,tilt:6,lift:2.33,file:'simoes-end.png',title:'Rua de Simões de Castro   /   Белый торец',date:'Сентябрь 2026   ·   Три пары решёток и одна над уступом'},
  {ids:[918,400],scale:23.8,midX:-502,midZ:-354,degrees:43,tilt:5,lift:2.45,file:'simoes-balcony.png',title:'Rua de Simões de Castro   /   Балконы и галерея у площади',date:'Июнь 2026   ·   Правый край 918 смыкается с 400'},
  {ids:[263],scale:42,midX:-520,midZ:-322,degrees:-45,tilt:0,lift:.39,file:'simoes-gates.png',title:'Rua de Simões de Castro   /   Ворота на Rua do Carmo',date:'Июнь 2026   ·   Решётки над тремя пролётами и глухая четвёртая панель'},
  {ids:[263],scale:21.5,midX:-520,midZ:-322,degrees:-68,tilt:44,lift:13.9,file:'simoes-ridges.png',title:'Rua do Carmo   /   Кровля склада',date:'Три конька по высотам DGT 2024   ·   Стык покрытий в глубине требует проверки'},
  {ids:[263,881],scale:22.7,midX:-528,midZ:-330,degrees:-139,tilt:6,lift:2.25,file:'simoes-cafe.png',title:'Rua de Simões de Castro   /   Боковая стена склада',date:'Июнь 2026   ·   Вход в кафе перед домом с зелёными рамами'},
  {ids:[1475],scale:42,midX:-543,midZ:-383,degrees:146,tilt:5,lift:1.88,file:'simoes-cross.png',title:'Rua de Simões de Castro   /   Угол с João de Ruão',date:'Сентябрь 2026   ·   Один высокий зал под вальмой'},
  {ids:[1475],scale:41.5,midX:-543,midZ:-383,degrees:71,tilt:7,lift:2.2,file:'simoes-arches.png',title:'Rua de Simões de Castro   /   Со стороны Simões',date:'Июнь 2026   ·   Две приподнятые витрины и вход'},
  {ids:[464,714,5605,2332],scale:32,midX:-587.5,midZ:-386.7,degrees:-138,tilt:9,lift:3.6,file:'simoes-shops.png',title:'Rua de Simões de Castro   /   Четыре низких фасада',date:'Сентябрь 2026   ·   Граница узкой вставки по плану проекта'},
  {ids:[492],scale:43.5,midX:-613.9,midZ:-415.6,degrees:-138,tilt:6,lift:1.55,file:'simoes-turn.png',title:'Rua de Simões de Castro   /   К круглой площади',date:'Сентябрь 2026   ·   Четыре тройки окон под белым карнизом'},
  {ids:[492],scale:38,midX:-613.9,midZ:-415.6,degrees:-185,tilt:9,lift:3.19,file:'simoes-return.png',title:'Rua de Simões de Castro   /   Поворот к проспекту',date:'Сентябрь 2026   ·   Два окна над двумя витринами'},
  {ids:[4160,5455],scale:56,midX:-483.3,midZ:-325,degrees:73,tilt:14,lift:2.5,file:'simoes-low.png',title:'Rua de Simões de Castro   /   Жёлтый ряд у Carmo',date:'Июнь 2026 и март 2022   ·   Глухой торец и широкие ворота'},
  {ids:[792,573,3143,667,881,863,1241,263,464,714],scale:8.8,midX:-552,midZ:-343,degrees:-116,tilt:64,lift:35,legend:'Во дворе    /    667 и 3143 слева    /    573 и 792 в центре',file:'simoes-court.png',title:'Rua de Simões de Castro   /   Внутри квартала',date:'За фасадами остаются закрытые дворы   ·   Вид сверху по модели'},
  {ids:[400],scale:24.4,midX:-490,midZ:-348,degrees:-44,tilt:6,lift:2.55,file:'carmo-steps.png',title:'Rua do Carmo   /   Над галереей у площади',date:'Март 2022   ·   Семь этажей у угла, два у правого края'},
  {ids:[400],scale:24.4,midX:-490,midZ:-348,degrees:42,tilt:5,lift:2.5,file:'carmo-simoes.png',title:'Rua de Simões de Castro   /   Вторая галерея',date:'Июнь 2026   ·   Высокие окна с решётками и охристая вставка'},
  {ids:[400],scale:22.3,midX:-490,midZ:-348,degrees:-1,tilt:10,lift:4.7,file:'carmo-corner.png',title:'Rua do Carmo   /   Угол с Simões de Castro',date:'Июнь 2026 и март 2022   ·   Две линии квадратных опор'},
  {ids:[400],scale:15.8,midX:-490,midZ:-348,degrees:-26,tilt:49,lift:13.6,file:'carmo-roof.png',title:'Rua do Carmo   /   Верхние террасы',date:'Ортофото DGT 2025 и высоты DGT 2024   ·   Форма скатов приближённая'},
  {ids:[183],scale:35,midX:-549,midZ:-255,degrees:146,tilt:3,lift:1.75,file:'carmo-grilles.png',title:'Rua do Carmo   /   Арки и цоколь 183',date:'Июнь и сентябрь 2026   ·   Продухи за машинами видны в январе 2023'},
  {ids:[5215,2614],scale:33,midX:-418,midZ:-405,degrees:-125,tilt:7,lift:2.2,file:'carmo-sofia.png',title:'Rua da Sofia   /   Вход на Carmo',date:'Июнь 2026   ·   Лавка между витринами и общий средний балкон'},
  {ids:[2614],scale:32,midX:-422,midZ:-408,degrees:-47,tilt:9,lift:2,file:'carmo-balcony.png',title:'Rua do Carmo   /   Белый угол 2614',date:'Июнь 2026 и март 2022   ·   Второй балкон выходит в переулок'},
  {ids:[5215,6143],scale:39,midX:-419,midZ:-398,degrees:135,tilt:4,lift:1.27,file:'carmo-lane.png',title:'Rua do Carmo   /   За углом Sofia',date:'Июнь 2026   ·   Три круглых окна у 5215, у 6143 один ярус над входами'},
  {ids:[5892,5692,2614,5215,6143,4196,5552,5146,6202,3275],scale:16.5,midX:-424,midZ:-394,degrees:132,tilt:57,lift:17,file:'carmo-court.png',title:'Rua do Carmo   /   За двумя углами',date:'Вид сверху по модели   ·   Закрытые дворовые стены требуют проверки',legend:'Вход с Sofia     /     Узкая часть прохода     /     К площади'},
  {ids:[370],scale:25,midX:-524,midZ:-210,degrees:-55,tilt:9,lift:3.7,file:'olaio-arcade.png',title:'Rua Pedro Olaio   /   Галерея у площади',date:'Июнь и сентябрь 2026   ·   Витрины за двумя рядами колонн'},
  {ids:[370],scale:27,midX:-524,midZ:-210,degrees:-10,tilt:4,lift:2.1,file:'olaio-south.png',title:'Rua Pedro Olaio   /   Стекло со стороны площади',date:'Сентябрь 2026 и март 2022   ·   Над длинной вставкой сквозная ферма'},
  {ids:[370],scale:24,midX:-524,midZ:-210,degrees:47,tilt:9,lift:4.15,file:'olaio-west.png',title:'Avenida Fernão de Magalhães   /   Торец 370',date:'Сентябрь 2026   ·   Высокий вход и три узких окна'},
  {ids:[668,5355],scale:39,midX:-523,midZ:-240,degrees:-115,tilt:6,lift:1.7,file:'olaio-workshop.png',title:'Rua Pedro Olaio   /   Две арки и узкий проезд',date:'Июнь 2026   ·   Девять осей у 668 и одна у 5355'},
  {ids:[459],scale:30,midX:-545,midZ:-302,degrees:-35,tilt:6,lift:1.65,file:'olaio-balconies.png',title:'Rua do Carmo   /   Напротив Pedro Olaio',date:'Июнь 2026   ·   Над галереей четыре ряда по семь лоджий'},
  {ids:[459],scale:25,midX:-545,midZ:-302,degrees:-58,tilt:15,lift:4.3,file:'olaio-loggias.png',title:'Rua do Carmo   /   Вид на правый угол',date:'Июнь 2026   ·   Лестничная полоса и глухой торец'},
  {ids:[183],scale:30,midX:-549,midZ:-255,degrees:-114,tilt:5,lift:2.3,file:'olaio-car.png',title:'Rua Pedro Olaio   /   Нижняя сторона 183',date:'Июнь 2026   ·   Три пары проёмов над въездами'},
  {ids:[183],scale:30,midX:-549,midZ:-255,degrees:146,tilt:6,lift:2.6,file:'olaio-carmo.png',title:'Rua do Carmo   /   Верхняя сторона 183',date:'Сентябрь и июнь 2026   ·   Два этажа и небольшой фронтон'},
  {ids:[183],scale:28,midX:-549,midZ:-255,degrees:92,tilt:10,lift:4,file:'olaio-avenue.png',title:'Avenida Fernão de Magalhães   /   Третья сторона 183',date:'Сентябрь 2026   ·   Пять групп, остекление в центре'},
  {ids:[183,5355,668],scale:15.7,midX:-542,midZ:-247,degrees:-115,tilt:47,lift:18.6,legend:'668               ·               5355               ·               183',file:'olaio-roofs.png',title:'Rua do Carmo   /   Проверка формы крыш',date:'Ортофото DGT 2025 и высоты DGT 2024   ·   Стыки скатов приблизительны'},
  {ids:[667,459],scale:17.2,midX:-549,midZ:-307,degrees:145,tilt:54,lift:13.8,legend:'459    /    Перед ним низкий 667',file:'olaio-court.png',title:'Rua do Carmo   /   Двор за галереей',date:'Дворовый участок 667 закрыт с трёх улиц. Фасад требует сверки'},
  {ids:[3851,5263,5889],scale:56,midX:-437,midZ:-277,degrees:-144,file:'bacalhau-direita.png',title:'Rua Direita   /   Вход в Beco do Bacalhau',date:'Январь 2022 и июнь 2020   ·   Арки, кирпичные вставки, стекло'},
  {ids:[3851],scale:47,midX:-434,midZ:-268,degrees:145,tilt:8,lift:1.75,file:'bacalhau-corner.png',title:'Beco do Bacalhau   /   Стена за углом',date:'Январь 2022   ·   Бок у таблички лучше виден в марте 2015'},
  {ids:[4588,7092],scale:64,midX:-466,midZ:-268,degrees:91,tilt:17,lift:3.7,file:'bacalhau-gates.png',title:'Rua da Nogueira   /   Поворот у низких ворот',date:'Март 2022 и июнь 2026   ·   Стык старых кровель условен'},
  {ids:[5402],scale:84,midX:-449,midZ:-247,degrees:149,tilt:14,lift:1.7,file:'bacalhau-bend.png',title:'Beco do Bacalhau   /   Ворота на повороте',date:'Март 2022   ·   Единый скат к переулку'},
  {ids:[7009],scale:52,midX:-441,midZ:-258,degrees:80,tilt:9,lift:1.1,file:'bacalhau-white.png',title:'Beco do Bacalhau   /   Белый торец',date:'Июнь 2026   ·   Вид через стройплощадку с Pedro Olaio'},
  {ids:[1826],scale:56,midX:-457,midZ:-239,degrees:87,tilt:8,lift:1.8,file:'bacalhau-hall.png',title:'Beco do Bacalhau   /   Торец зала',date:'Июнь 2026   ·   Три группы узких проёмов над стройкой'},
  {ids:[1074],scale:37,midX:-473,midZ:-219,degrees:50,tilt:14,lift:3.5,file:'bacalhau-gable.png',title:'Rua Pedro Olaio   /   Уцелевший угол',date:'Июнь 2026   ·   Щипец и верхний балкон, кровли нет'},
  {ids:[1826,2967,4335,1074,8241],scale:24,midX:-468,midZ:-229,degrees:75,tilt:29,lift:10.1,legend:'1826      ·      бывшие 2967 и 4335      ·      8241 под вопросом      ·      1074',file:'bacalhau-site.png',title:'Rua Pedro Olaio   /   Участок за забором',date:'Июнь 2026   ·   Два корпуса разобраны, у угла остались стены'},
  {ids:[7006,6566,5587,6196,6785,7009,5402],scale:33,midX:-449,midZ:-259,degrees:61,tilt:24,lift:5.25,legend:'7006    ·    6566    ·    5587    ·    6196    ·    6785    ·    7009    ·    5402',file:'bacalhau-court.png',title:'Beco do Bacalhau   /   Проверка двора',date:'Пять закрытых фасадов в этой группе остаются без подтверждения'},
  {ids:[6116,4061],scale:47,midX:-467,midZ:-319,degrees:-46,file:'adro-west.png',title:'Adro de Santa Justa   /   Двор и красные двери',date:'Март 2022   ·   Сторона у площади'},
  {ids:[4061,6272],scale:73,midX:-465,midZ:-332,degrees:-136,file:'adro-square.png',title:'Terreiro da Erva   /   Два фасада у стоянки',date:'Март 2022   ·   Входы под каменными панелями'},
  {ids:[4160,5455,6116],scale:59,midX:-484,midZ:-318,degrees:34,tilt:10,lift:.65,file:'adro-yard.png',title:'Rua Direita   /   Стены на углу Adro',date:'Июнь 2026 и март 2022   ·   Без второго этажа и крыши справа'},
  {ids:[6752,933,6828],scale:47,midX:-459,midZ:-316,degrees:130,legend:'6752      ·      933 в глубине      ·      6828      ·      933 на углу',file:'adro-east.png',title:'Adro de Santa Justa   /   По сторонам пустыря',date:'Март 2022   ·   Белый дом с тремя этажами'},
  {ids:[6828,933,5966],scale:41,midX:-461,midZ:-299,degrees:35,file:'adro-arches.png',title:'Rua Direita   /   Керамические мастерские',date:'Январь и март 2022   ·   Арки и белая стена'},
  {ids:[5966,933,6752],scale:42,midX:-449,midZ:-309,degrees:-86,file:'adro-join.png',title:'Terreiro da Erva   /   Стык белого и красного',date:'Ноябрь 2017 и март 2022   ·   Стык скатов требует проверки'},
  {ids:[5946,7724,7092,4588],scale:46,midX:-464,midZ:-275,degrees:125,file:'adro-gates.png',title:'Rua da Nogueira   /   Стены у переулка',date:'Март 2022   ·   Уточнить границу складов'},
  {ids:[5946,7724,7092,4588],scale:42,midX:-464,midZ:-275,degrees:80,tilt:9,lift:1.55,legend:'5946      ·      7724 за оградой      ·      7092      ·      4588',file:'adro-back.png',title:'Rua da Nogueira   /   Окна над воротами',date:'Март 2022   ·   Двор за оградой'},
  {ids:[107],scale:24,midX:-494,midZ:-280,degrees:-57,file:'adro-wing.png',title:'Rua da Nogueira   /   Низкое крыло',date:'Март 2022   ·   Два этажа у улицы, пять в глубине'},
  {ids:[107],scale:18.3,midX:-493,midZ:-279,degrees:-28,tilt:25,lift:11.2,file:'adro-steps.png',title:'Rua da Nogueira   /   Объёмы модели сверху',date:'Март 2022 и июнь 2026   ·   Уступ по углам проектного плана'},
  {ids:[107],scale:26,midX:-496,midZ:-281,degrees:177,file:'adro-carmo.png',title:'Rua do Carmo   /   Фасады над магазинами',date:'Июнь 2026   ·   Три жилых яруса над двумя нижними'},
  {ids:[548],collegeSite:'sao-boaventura-sofia',scale:44,midX:0,midZ:-9,file:'fanado-college.png',title:'São Boaventura   /   Со стороны Rua da Sofia',date:'Со стороны площади и переулка',legend:'548    ·    Именная модель без правок    ·    Основание показано на одном уровне'},
  {ids:[2945],scale:26.3,midX:-395.8,midZ:-368.1,degrees:-151,tilt:27,lift:4.7,file:'fanado-bend.png',title:'Beco do Fanado   /   Над террасой у Sofia',date:'Вид модели сверху   ·   Линия уступа из проекта'},
  {ids:[5323,5758,6230,7279,6932,1405],scale:26,midX:-411,midZ:-363.8,degrees:21,tilt:28,lift:4.1,file:'fanado-tops.png',title:'Terreiro da Erva   /   Вид модели сверху',date:'Высоты из проекта   ·   План скатов с улицы не подтверждён'},
  {ids:[5323,5758,6230,7279,6932,1405],scale:31,midX:-411,midZ:-359.3,degrees:26,file:'fanado-square.png',title:'Terreiro da Erva   /   От Fanado до São Boaventura',date:'Март 2022   ·   Дом 6932 до работ в ноябре 2017'},
  {ids:[5758,4654,3275],scale:40,midX:-416.6,midZ:-371.3,degrees:-42,file:'fanado-pink.png',title:'Beco do Fanado   /   За белым углом',date:'Ноябрь 2017   ·   Вид части 4654, дом 3275 без подтверждения'},
  {ids:[5323,5758],scale:48,midX:-426.5,midZ:-364.4,degrees:44,file:'fanado-pair.png',title:'Terreiro da Erva   /   Две линии балконов',date:'Март 2022 и ноябрь 2017   ·   Вход слева укрыт зонтами'},
  {ids:[6230,7279,6932],scale:40,midX:-413,midZ:-358,degrees:24,file:'fanado-attic.png',title:'Terreiro da Erva   /   Под тёмным скатом',date:'Март 2022   ·   До ремонта справа в ноябре 2017'},
  {ids:[6230],scale:50,midX:-415.1,midZ:-363.7,degrees:102,file:'fanado-lane.png',title:'Beco do Fanado   /   Вход со стороны площади',date:'Март 2022   ·   Боковые окна требуют уточнения'},
  {ids:[1405],scale:37,midX:-397,midZ:-355,degrees:21,file:'fanado-dormers.png',title:'Beco de São Boaventura   /   Вид с площади',date:'Март 2022   ·   Два слуховых и два круглых окна'},
  {ids:[1405],scale:37,midX:-392,midZ:-359,degrees:-37,file:'fanado-boaventura.png',title:'Beco de São Boaventura   /   Вдоль подъёма',date:'Май 2014   ·   Нижние проёмы в глубине требуют проверки'},
  {ids:[2945,7106,3671,4420],scale:31,midX:-398.6,midZ:-384,degrees:-124,file:'fanado-sofia.png',title:'Rua da Sofia   /   У выхода из Beco do Fanado',date:'Июнь 2026   ·   Поворот у террасы и три балкона справа'},
  {ids:[2945],scale:37,midX:-395.8,midZ:-368.1,degrees:-163,file:'fanado-corner.png',title:'Beco do Fanado   /   Закругление балконов',date:'Июнь 2026 и январь 2023   ·   Верх за террасой приблизительный'},
  {ids:[7106],scale:47,midX:-397.9,midZ:-378.5,degrees:-79,file:'fanado-pharmacy.png',title:'Rua da Sofia   /   Узкий угол у входа',date:'Июнь 2026   ·   Боковая стена и решётки под свесом'},
  {ids:[4420,6202,3275],scale:36,midX:-413,midZ:-388.5,degrees:-50,file:'fanado-yard.png',title:'Между Sofia и Fanado   /   Двор за первым рядом',date:'Только модель   ·   Для 6202 и 3275 нужен вид со двора',legend:'4420   /   6202 за ним   /   3275'},
  {ids:[3822,4923],scale:48,midX:-424,midZ:-276,degrees:39,file:'castilho-entry.png',title:'Beco do Castilho   /   Вход с Rua Direita',date:'Январь 2022   ·   Фрамуга слева и два круглых проёма справа'},
  {ids:[4923],scale:56,midX:-419,midZ:-277,degrees:137,file:'castilho-right.png',title:'Beco do Castilho   /   За правым углом',date:'Январь 2022   ·   Глубина прохода видна в октябре 2009'},
  {ids:[3822,4171,6020],scale:39,midX:-420,midZ:-287,degrees:-44,file:'castilho-left.png',title:'Beco do Castilho   /   Обратная сторона',date:'Окна в глубине показаны по модели   ·   Нужен вид из переулка'},
  {ids:[6765,560,7827,6904],scale:34,midX:-400,midZ:-288,degrees:140,file:'castilho-inside.png',title:'Между Каштилью и Arco do Ivo',date:'Только модель   ·   Разделение дворов не подтверждено',legend:'6765      /      560      /      за ним 7827 и 6904'},
  {ids:[2515,6020,4171,6283,3165],scale:37,midX:-427.6,midZ:-298,degrees:133.7,file:'castilho-portal.png',title:'Terreiro da Erva   /   От площади к Rua Direita',date:'Январь 2022   ·   Слева от портала нужна сверка после работ',legend:'2515   и   6020     /     4171 за 6283     /     3165'},
  {ids:[6283,3165],scale:52,midX:-434,midZ:-294,degrees:133.7,file:'castilho-arch.png',title:'Terreiro da Erva   /   Терраса и арка',date:'Январь 2022, май 2014   ·   Заложенные проёмы справа'},
  {ids:[5966],scale:55,midX:-446,midZ:-295.5,degrees:-93,file:'castilho-corner.png',title:'Terreiro da Erva   /   Угол Rua Direita',date:'Март и январь 2022   ·   Две полосы балконов и узкий торец'},
  {ids:[6752],scale:69,midX:-449,midZ:-322,degrees:-169,file:'castilho-red.png',title:'Terreiro da Erva   /   У Adro de Santa Justa',date:'Март 2022   ·   Два зарешёченных окна под свесом'},
  {ids:[3205,3394],scale:37,midX:-396.4,midZ:-330,degrees:136.5,file:'castilho-east.png',title:'Terreiro da Erva   /   Угол Rua Moreno',date:'Март 2022 и май 2014   ·   Верхний этаж с отступом'},
  {ids:[3205],scale:36,midX:-390.3,midZ:-330.5,degrees:84,file:'castilho-side.png',title:'Terreiro da Erva   /   Со стороны Rua Moreno',date:'Май 2014   ·   Щипец и остекление над соседом'},
  {ids:[5323],scale:44,midX:-428,midZ:-369,degrees:44,file:'castilho-north.png',title:'Terreiro da Erva   /   К западу от Beco do Fanado',date:'Март 2022 и ноябрь 2017   ·   Левый дом под общим балконом'},
  {ids:[3394],scale:77,midX:-397,midZ:-323,date:'Май 2014   ·   С площади',file:'marmeleiro-front.png',degrees:136.7,title:'Rua Moreno   /   Главный фасад к площади'},
  {ids:[3394,5976,4851],scale:51,midX:-394,midZ:-315,date:'Май 2014   ·   5976 и 4851 за углом требуют проверки',file:'marmeleiro-side.png',degrees:50,title:'Rua Moreno   /   Боковая стена в переулке'},
  {ids:[3394,5910],scale:54,midX:-398,midZ:-318,date:'Май 2014   ·   5910 виден только с торца',file:'marmeleiro-entrance.png',degrees:108,title:'Rua Moreno   /   Вид у входа с Terreiro da Erva',legend:'3394                 /                 5910'},
  {ids:[5123,3337,4734,3807],scale:41,midX:-343,midZ:-307,date:'Июнь 2026   ·   Четыре стены на Rua da Sofia',file:'marmeleiro-attic.png',degrees:-124.3,title:'Rua da Sofia   /   Низкие окна за свесом'},
  {ids:[3807,2828,3711,2754],scale:36,midX:-356,midZ:-325,date:'Июнь 2026   ·   Синяя плитка, арки и щипец',file:'marmeleiro-arch.png',degrees:-124.3,title:'Rua da Sofia   /   От витрин до портала'},
  {ids:[5993,6653,6602,4060,6546],scale:42,midX:-371,midZ:-286,date:'Только модель   ·   Фасады не подтверждены',file:'marmeleiro-square.png',degrees:-38,title:'Terreiro do Marmeleiro   /   Площадь за поворотом',legend:'5993    ·    6653    ·    6602           /           4060    ·    6546'},
  {ids:[6546,7400,6851,6771],scale:46,midX:-352,midZ:-286,date:'Только модель   ·   У 6851 и 6771 высота требует проверки',file:'marmeleiro-travessa.png',degrees:-134,title:'Travessa do Marmeleiro   /   За первым рядом'},
  {ids:[5910,6398,6920,6421,7196,7134],scale:32,midX:-389,midZ:-301,date:'Только модель   ·   Через изгиб не просматривается',file:'marmeleiro-south.png',degrees:-137,title:'Rua Moreno   /   Ряд у пустыря и за поворотом'},
  {ids:[4851,4346,2961,4924],scale:38,midX:-371,midZ:-305,date:'Только модель   ·   Дальние стены скрыты',file:'marmeleiro-north.png',degrees:20,title:'Rua Moreno   /   Внутренняя сторона прохода'},
  {ids:[6185,5710,6352,5721,6680],scale:44,midX:-389,midZ:-264,date:'Март 2022 и июнь 2020   ·   5721 и 6680 скрыты',file:'ivo-west.png',degrees:-46,title:'Rua do Arco do Ivo   /   От белого угла к площади'},
  {ids:[6811,4980,6601,4358,6639,7491],scale:41,midX:-381,midZ:-268,date:'Март 2022 и март 2015   ·   6639 и 7491 скрыты',file:'ivo-east.png',degrees:134,title:'Rua do Arco do Ivo   /   К розовому углу'},
  {ids:[6185,5710,4980,6811],scale:48,midX:-394,midZ:-260,date:'Март 2022   ·   Вход с Rua Direita',file:'ivo-corner.png',degrees:37,title:'Rua do Arco do Ivo   /   Две высоты у входа',legend:'6185    ·    5710           /           4980    ·    6811'},
  {ids:[6185,5710,6352],scale:50,midX:-395,midZ:-265,date:'Март 2022 и июнь 2020',file:'ivo-step.png',degrees:-9,title:'Rua do Arco do Ivo   /   Верхний уступ и торцевые окна'},
  {ids:[4980,6601,4358],scale:46,midX:-381,midZ:-264,date:'Март 2022   ·   Проёмы по марту 2015',file:'ivo-return.png',degrees:113,title:'Rua do Arco do Ivo   /   Низкий корпус и высокий сосед'},
  {ids:[6904,7827,8325],scale:48,midX:-383,midZ:-271,date:'Без правок   ·   Со двора не видно',file:'ivo-yard.png',degrees:-23,title:'Rua do Arco do Ivo   /   Внутри квартала'},
  {ids:[8014,3427],scale:55,midX:-373,midZ:-242,date:'Март 2022 и июнь 2026',file:'nova-corner.png',degrees:31,title:'Rua Nova   /   Угол с Rua Direita'},
  {ids:[3427],scale:53,midX:-369,midZ:-246,date:'Март 2022 и июнь 2026',file:'nova-wall.png',degrees:158,title:'Rua Nova   /   Возврат стены, проёмы приблизительно'},
  {ids:[3645,4414,5123],scale:44,midX:-332,midZ:-290,date:'Июнь 2026',file:'nova-sofia.png',degrees:-125,title:'Rua Nova   /   Выход на Rua da Sofia'},
  {ids:[3645],scale:43,midX:-332,midZ:-277,date:'Июнь 2026',file:'nova-south.png',degrees:136,title:'Rua Nova   /   Ближний угол светлого дома'},
  {ids:[4414],scale:44,midX:-337,midZ:-286,date:'Июнь 2026',file:'nova-blue.png',degrees:-41,title:'Rua Nova   /   Ближний угол голубого дома'},
  {ids:[7188,5673,6577,6476,5039],scale:42,midX:-365,midZ:-253,date:'Без правок',file:'nova-hidden-west.png',degrees:-39,title:'Rua Nova   /   Запад, фасады закрыты'},
  {ids:[7020,5873,6599,4163],scale:40,midX:-351,midZ:-265,date:'Без правок',file:'nova-hidden-east.png',degrees:-39,title:'Rua Nova   /   Восток, фасады закрыты'},
  {ids:[1074,1650,2677],scale:34,midX:-456,midZ:-218,date:'Март 2022',file:'cabreira-west.png',degrees:-21,title:'Rua João Cabreira   /   Заложенные окна у западного конца'},
  {ids:[1074],scale:46,midX:-478,midZ:-216,date:'Март 2022',file:'cabreira-gable.png',degrees:67,title:'Rua João Cabreira   /   Щипец со стороны Rua Pedro Olaio'},
  {ids:[2677,2099],scale:48,midX:-432,midZ:-226,date:'Март 2022',file:'cabreira-arches.png',degrees:-22,title:'Rua João Cabreira   /   Арки и короткий балкон'},
  {ids:[4840,2122],legend:'Передний корпус 4840    ·    Верхний ряд 2122',scale:45,midX:-411,midZ:-242,date:'Март 2022',file:'cabreira-east.png',degrees:-27,title:'Rua João Cabreira   /   Два объёма с проспекта'},
  {ids:[6811],scale:48,midX:-392,midZ:-251,date:'Март 2022',file:'cabreira-corner.png',degrees:32,title:'Rua João Cabreira   /   Верхний балкон у Rua Direita'},
  {ids:[5633],scale:50,midX:-394,midZ:-245,date:'Март 2022',file:'cabreira-end.png',degrees:130,title:'Rua João Cabreira   /   Торец у перекрёстка'},
  {ids:[6185],scale:46,midX:-399,midZ:-261,date:'Март 2022',file:'cabreira-lane.png',degrees:-38,title:'Rua João Cabreira   /   В глубине у Arco do Ivo'},
  {ids:[7747,8064,7131,2662],scale:42,midX:-319,midZ:-220,date:'Июнь 2020 и май 2014',file:'direita-east-north.png',degrees:0,title:'Rua Direita   /   Север у площади'},
  {ids:[1847,6343],scale:42,midX:-321,midZ:-217,date:'Июнь 2020 и май 2014',file:'direita-square.png',degrees:183,title:'Rua Direita   /   Южный угол у площади'},
  {ids:[6343,7411,7426,6755,5656,5735],scale:39,midX:-344,midZ:-221,date:'Март 2022 и июнь 2020',file:'direita-east-south.png',degrees:198,title:'Rua Direita   /   Юг у стройки'},
  {ids:[6811,6024,8152,8014],scale:42,midX:-384,midZ:-247,date:'Март 2022',file:'direita-cabreira.png',degrees:32,title:'Rua Direita   /   У Rua João Cabreira'},
  {ids:[7052,3917,5633],scale:42,midX:-385,midZ:-244,date:'Март 2022',file:'direita-south.png',degrees:211,title:'Rua Direita   /   Секции одного фасада'},
  {ids:[4618,5959,4741,6185],scale:38,midX:-411,midZ:-263,date:'Март и январь 2022',file:'direita-north.png',degrees:34,title:'Rua Direita   /   Север у Arco do Ivo'},
  {ids:[6185,2122],scale:39,midX:-402,midZ:-255,date:'Март 2022',file:'direita-ivo.png',degrees:-50,title:'Rua Direita   /   Из бокового переулка'},
  {ids:[2122,1599,4589,3851],scale:39,midX:-417,midZ:-263,date:'Март и январь 2022',file:'direita-corner.png',degrees:214,title:'Rua Direita   /   Два яруса и отступ'},
  {ids:[3165,3822,4923],scale:44,midX:-430,midZ:-277,date:'Январь 2022',file:'direita-castilho.png',degrees:37,title:'Rua Direita   /   У Beco do Castilho'},
  {ids:[5263,5889,4957,4697,5946],scale:44,midX:-445,midZ:-284,date:'Январь и март 2022',file:'direita-west.png',degrees:216,title:'Rua Direita   /   К Rua da Nogueira'},
  {ids:[5966],scale:50,midX:-446,midZ:-295,date:'Март и январь 2022',file:'direita-plaza.png',degrees:1,title:'Rua Direita   /   Белый угол у площади'},
  {ids:[5946],scale:45,midX:-457,midZ:-285,date:'Март и январь 2022',file:'direita-nog.png',degrees:124,title:'Rua Direita   /   Бок со стороны Rua da Nogueira'},
  {ids:[3165],scale:48,midX:-433,midZ:-287,date:'Январь 2022',file:'direita-sealed.png',degrees:119,title:'Rua Direita   /   Заложенные проёмы'},
  {ids:[5735],scale:43,midX:-355,midZ:-218,date:'Март 2022',file:'direita-avenue.png',degrees:102,title:'Rua Direita   /   Торец у проспекта'},
  {ids:[952,3253,4405],scale:40,midX:-419,midZ:-173.5,date:'Март 2022 и июнь 2020',file:'moeda-west-north.png',degrees:-21.8,title:'Rua da Moeda   /   От Largo das Olarias'},
  {ids:[3930,4246,1121],scale:40,midX:-386,midZ:-186,date:'Июнь 2020 и ноябрь 2026',file:'moeda-bend-north.png',degrees:-21.8,title:'Rua da Moeda   /   Балконы у изгиба'},
  {ids:[5958,4086,5392,4555,3393],scale:39,midX:-388,midZ:-182,date:'Ноябрь 2026 и июнь 2020',file:'moeda-bend-south.png',degrees:158.2,title:'Rua da Moeda   /   Низкие лавки у изгиба'},
  {ids:[3349,6199,2103,3951],scale:40,midX:-425,midZ:-167,date:'Июнь 2020 и март 2022',file:'moeda-west-south.png',degrees:158.2,title:'Rua da Moeda   /   К Largo das Olarias'},
  {ids:[952,3951],scale:41,midX:-439,midZ:-164,date:'Март 2022',file:'moeda-olarias.png',degrees:74,title:'Largo das Olarias   /   Устье Rua da Moeda'},
  {ids:[3316,1121],scale:46,midX:-380,midZ:-208,date:'Март 2022',file:'moeda-rear.png',degrees:164,title:'Дома у изгиба   /   Вид с проспекта'},
  {ids:[3253,952],scale:45,midX:-428,midZ:-188,date:'Март 2022',file:'moeda-rear-west.png',degrees:158,title:'У пекарни   /   Вид с проспекта'},
  {ids:[3316,2657,3378,5320,5280,8135],scale:40,midX:-351,midZ:-198.3,date:'Ноябрь 2026 и июнь 2020',file:'moeda-north.png',degrees:-15,title:'Rua da Moeda   /   Северная сторона'},
  {ids:[6511,5433,6326,4281,4424,6009,5979],scale:40,midX:-348.3,midZ:-195.9,date:'Июнь 2020 и ноябрь 2026',file:'moeda-south.png',degrees:165,title:'Rua da Moeda   /   Южная сторона'},
  {ids:[2662,7432,7230,4054],scale:37,midX:-307,midZ:-223,date:'Август 2022 и июнь 2020',file:'maio-north.png',degrees:-20,title:'Praça 8 de Maio   /   Над Rua Direita'},
  {ids:[4054,3281,3936],scale:36,midX:-303,midZ:-243,date:'Июнь 2026 и июнь 2020',file:'maio-east.png',degrees:-116,title:'Praça 8 de Maio   /   Напротив ратуши'},
  {ids:[2262,1847],scale:36,midX:-311,midZ:-205.6,date:'Август 2022 и июнь 2020',file:'maio-west.png',degrees:-84,title:'Praça 8 de Maio   /   У Rua da Moeda'},
  {ids:[6389,6342,5089,4057,7083,5489,7511,5183,5213,6318],scale:37,midX:-385,midZ:-94,date:'Октябрь 2009',file:'padeiras-north.png',degrees:-34,title:'Rua das Padeiras   /   Северная сторона до Gala'},
  {ids:[4496,3574,4344,3485,6593,2219,5630],scale:40,midX:-381,midZ:-91,date:'Октябрь 2009',file:'padeiras-south.png',degrees:146,title:'Rua das Padeiras   /   От Almoxarife до Paço do Conde'},
  {ids:[3174,5190,1427],scale:43,midX:-425,midZ:-68,date:'Октябрь 2009',file:'padeiras-gala.png',degrees:164,title:'Rua das Padeiras   /   У выхода с Rua da Gala'},
  {ids:[1255,2183,2680],scale:43,midX:-462,midZ:-55,date:'Сентябрь 2026 и октябрь 2009',file:'padeiras-west.png',degrees:168,title:'Rua das Padeiras   /   Голубой угол у проспекта'},
  {ids:[2791,4949,2591],scale:32,midX:-327,midZ:-49,date:'Декабрь 2017 и декабрь 2018',file:'coelho-square.png',degrees:-12,title:'Rua Eduardo Coelho   /   Выход на Praça do Comércio'},
  {ids:[1297,2124],scale:39,midX:-337,midZ:-38,date:'Декабрь 2017',file:'coelho-shops.png',degrees:-100,title:'Rua Eduardo Coelho   /   Лавки у площади'},
  {ids:[5462,6626,3894],scale:37,midX:-343,midZ:-106,date:'Ноябрь 2024 и октябрь 2009',file:'coelho-east.png',degrees:63,title:'Rua Eduardo Coelho   /   Восточная сторона'},
  {ids:[6198],scale:38,midX:-333,midZ:-89,date:'Ноябрь 2024',file:'coelho-corner.png',degrees:135,title:'Rua Velha   /   Угловой дом с балконами'},
  {ids:[4992],scale:45,midX:-378,midZ:-134,date:'Март 2022 и июнь 2020',file:'corvo-square.png',degrees:105,title:'Largo da Fornalhinha   /   Дом у Corvo'},
  {ids:[1765],scale:44,midX:-300,midZ:-170,date:'Август 2022 и март 2015',file:'corvo-east.png',degrees:-138,title:'Praça 8 de Maio   /   Угол на подъёме'},
  {ids:[3331,6642,3421,1153],scale:46,midX:-396,midZ:-135,date:'Июнь 2020 и март 2022',file:'corvo-north.png',degrees:-18,title:'Rua do Corvo   /   Северная сторона'},
  {ids:[4007,976],scale:61,midX:-414,midZ:-129,date:'Март 2022 и июнь 2026',file:'corvo-west.png',degrees:162,title:'Rua do Corvo   /   У Largo da Maracha'},
  {ids:[3362,6900,4554,3365,7785],scale:55,midX:-412,midZ:-148,date:'Март 2022 и июнь 2020',file:'louca-north.png',degrees:-22,title:'Rua da Louça   /   Северная сторона'},
  {ids:[3331,7765,6725,7793,7295],scale:49,midX:-409,midZ:-146,date:'2020–2026',file:'louca-south.png',degrees:157,title:'Rua da Louça   /   Южная сторона'},
  {ids:[3743,802],scale:50,midX:-489,midZ:-113,date:'Июнь и сентябрь 2026',file:'louca-corner.png',degrees:147,title:'Rua da Louça   /   У проспекта'},
  {ids:[153],scale:55,midX:-481,midZ:-124,date:'Июнь и сентябрь 2026',file:'louca-gallery.png',degrees:-22,title:'Rua da Louça   /   Галерея'},
  {ids:[1273,417,1576,588],scale:46,midX:-205.7,midZ:323.1,date:'Июнь 2026',file:'navarro.png'},
  {ids:[193,161,2544,465],scale:19.8,midX:-43,midZ:475,date:'Июнь и сентябрь 2026',file:'navarro-park.png'}
]) {
const only = process.argv.find(arg => arg.startsWith('--only='))?.slice(7);
if (only && !file.startsWith(only)) continue;
const named = collegeSite && t.monuments.find(o=>o.id===collegeSite);
if (collegeSite && !['college','saoTiago'].includes(named?.kind)) continue;
const W=/^(moeda|direita|cabreira|nova|ivo|marmeleiro|castilho|fanado|adro|bacalhau|olaio|carmo|simoes|avenue|magalhaes|mondego|azeiteiras|gala|evora|conde|travessa|veiga|almo|velha|walk|stair|luz|corpo)-/.test(file) ? 1880 : file.startsWith('maio-') ? 1720 : file.startsWith('padeiras-') ? (ids.length>5 ? 3120 : 2360) : file.startsWith('coelho-') ? (ids.length===1 ? 1220 : 1770) : 4200;
const H=2260,dist=new Float32Array(W*H).fill(-1000), rgb=Buffer.alloc(W*H*3);
for(let y=0;y<H;y++) for(let x=0;x<W;x++){
  const a = (x+y*W)*3;
  const j=y%1130;
  let col=j<174 ? [255,255,255] : j<939 ? [202+Math.floor((j-174)*0.043),222+Math.floor((j-174)*0.03),232+Math.floor((j-174)*0.013)] : j<974?[194,191,180]:[255,255,255];
  rgb[a]=col[0];rgb[a+1]=col[1];rgb[a+2]=col[2];
}
let labels='';
for(const [i,town] of [before,t].entries()){
  const a=(named?.kind==='saoTiago' ? (i?degrees:degrees-28) : named ? (i ? -134 : 0) : !i && /(velha-(south|north|luz)|walk-(west|east|lead)|luz-(lead|mint|gap|court|mid-(west|bank|blue|north|white|court|hill|corvo)))\.png/.test(file) ? degrees-(file==='luz-gap.png'?6:file==='luz-court.png'?12:file.startsWith('luz-mid-')?12:file.startsWith('luz-')?15:27) : degrees)*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
  const ct=Math.cos(tilt*Math.PI/180),st=Math.sin(tilt*Math.PI/180);
  // Street view of the same mesh. Use the project datum for the eye and the
  // paving plane, not a separate zero per building. Interpolate inverse depth.
  if (camera) for (let y=174; y<940; y++) {
    const v=(557-y)/scale;
    const den=ct*v+st-camera.rise*(ct-st*v);
    if (den>=0) continue;
    const inv=-den/(camera.eye-camera.street);
    for (let x=0;x<W;x++) {
      const index=(y+1130*i)*W+x;
      dist[index]=inv;
      rgb[index*3]=194; rgb[index*3+1]=191; rgb[index*3+2]=180;
    }
  }

  for (const id of ids){
    const previous=!i && (file.startsWith('velha-') ? priorVelha : file.startsWith('walk-') ? priorWalk : file.startsWith('stair-') ? priorStair : file.startsWith('luz-') ? priorLuz : file.startsWith('corpo-') ? priorCorpo : []).find(h=>h.seed===outlineSeed(ol[id].m));
    if (!i && file.startsWith('luz-end-') && !previous) continue;
    const church=file.startsWith('luz-') && id===591 && t.monuments.find(o=>o.id==='sao-tiago');
    const h=named ? {at:[0,0],floor:0} : church || previous || (file.startsWith('luz-') ? t : town).houses.find(o=>o.seed===outlineSeed(ol[id].m));
    if (!h && (i ? cleared.has(id) : added.has(id))) continue;
    const k=new MeshKit();
    if(church) {
      // Return the local monument to its map frame for the courtyard views.
      drawNamed(k,church);
      const turn=church.turn*Math.PI/180, u=-Math.cos(turn),v=Math.sin(turn);
      for(const A of k.parts.values())for(let j=0;j<A.length;j+=6) {
        const [x,z,nx,nz]=[A[j],A[j+2],A[j+3],A[j+5]];
        A[j]=church.at[0]+x*u+z*v; A[j+1]+=church.floor; A[j+2]=church.at[1]-x*v+z*u;
        A[j+3]=nx*u+nz*v; A[j+5]=-nx*v+nz*u;
      }
    } else if (named?.kind==='saoTiago') {
      drawNamed(k,named);
    } else if (named) {
      const {college}=await import('../../../../lib/town/monuments/modernChurches.ts');
      college(k,named,()=>0,0,2026);
    } else buildHouse(k,h,2026,0);
    // Keep both labels under the same wall, even when comparing a corner from two streets.
    const current=/^(maio|moeda|direita|cabreira|nova|ivo|marmeleiro|castilho|fanado|adro|bacalhau|olaio|carmo|simoes|avenue|magalhaes|mondego|azeiteiras|gala|evora|conde|travessa|veiga|almo|velha|walk|stair|luz|corpo)-/.test(file) && t.houses.find(o=>o.seed===h.seed);
    const reverse = current?.front?.reverse?.edge;
    const wall=current?.outline && [0,...Object.keys(current.front?.sides ?? {}).map(Number),...(reverse == null ? [] : [reverse])].map(edge=>{
      const p=current.outline[edge], q=current.outline[(edge+1)%current.outline.length];
      const dx=q[0]-p[0], dz=q[1]-p[1];
      return {facing:(dz*s+dx*c)/Math.hypot(dx,dz),at:[(p[0]+q[0])/2,(p[1]+q[1])/2]};
    }).sort((u,v)=>v.facing-u.facing)[0];
    const [x,z]=wall?.at ?? (title.startsWith('Rua') ? ol[id].m : h.at);
    const x0 = W/2 + scale*((x-midX)*c+(z-midZ)*s);
    const numberSize=file==='maio-north.png' || /^(moeda|direita|cabreira|nova|ivo|marmeleiro|castilho|fanado|adro|bacalhau|olaio|carmo|simoes|avenue|magalhaes|mondego|azeiteiras|gala|evora|conde|travessa|veiga|almo|velha|walk|stair|luz|corpo)-/.test(file) ? 45 : 55;
    if (!legend || id===ids[0]) labels+='<text x="'+(legend ? W/2 : x0)+'" y="'+(1055+1130*i)+'" text-anchor="middle" font-size="'+numberSize+'" font-weight="bold">'+(legend ?? id)+'</text>';
    for (let [mat,A] of k.parts){
      const color=parseInt(PALETTE[mat].slice(1),16);
      const project=b=>{
        const x=A[b]-midX, y=A[b+1]-(camera?.eye??h.floor), z=A[b+2]-midZ, d=z*c-x*s;
        if (camera) {
          const depth=y*st-d*ct;
          if (depth<=.05) return [0,0,-1];
          return [W/2+scale*(x*c+z*s)/depth,557+1130*i-scale*(y*ct+d*st)/depth,1/depth];
        }
        return [W/2 + scale*(x*c+z*s),940+1130*i-scale*(y*ct-d*st+lift),d*ct+y*st];
      };
      for(let j=0;j<A.length;j+=18){
        const facing=camera ? (midX-A[j])*A[j+3]+(camera.eye-A[j+1])*A[j+4]+(midZ-A[j+2])*A[j+5]
          : (A[j+5]*c - A[j+3]*s)*ct+A[j+4]*st;
        if (facing<0) continue;
        const light=0.73+0.32*Math.max(0,0.65*A[j+4]+A[j+5]*0.26-A[j+3]*0.68);
        const [x,y,z]=project(j),[u,v,w]=project(j+6),[p,q,r]=project(j+12);
        if (camera && Math.min(z,w,r)<0) continue;
        const d=(u-x)*(q-y)-(v-y)*(p-x);
        if(Math.abs(d)<1e-6) continue;
        const x1=Math.max(0,Math.floor(Math.min(x,u,p))),x2=Math.min(W-1,Math.ceil(Math.max(x,u,p)));
        const y1=Math.max(174+1130*i,Math.floor(Math.min(y,v,q))),y2=Math.min(939+i*1130,Math.ceil(Math.max(y,v,q)));
        for(let l=y1;l<=y2;l++) for(let m=x1;m<=x2;m++){
          let b=((m-x)*(q-y)-(l-y)*(p-x))/d,cc=((u-x)*(l-y)-(v-y)*(m-x))/d;
          if(b<0||cc<0||b+cc>1) continue;
          let depth=z+b*(w-z)+cc*(r-z),idx=l*W+m;if(dist[idx]>=depth) continue;dist[idx]=depth;
          for(let n=0;n<3;n++) rgb[idx*3+n]=Math.min(255,Math.round(light*((color>>(8*(2-n)))&255)));
        }
      }
    }
  }
}
const font=Math.min(68,Math.floor((W-170)/(Math.max(title.length+15,date.length+24)*0.55)));
let titles='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" font-family="Arial" fill="#163742"><text x="85" y="108" font-weight="bold" font-size="'+font+'">'+title+(named ? '   /   Проба 2026' : /(velha-(south|north|luz)|walk-(west|east|lead)|luz-(lead|mint|gap|court|mid-(west|bank|blue|north|white|court|hill|corvo)))\.png/.test(file) ? '   /   Под углом' : /^(velha|walk|stair|luz)-/.test(file) ? '   /   До повторной сверки' : '   /   До сверки')+'</text><text x="85" y="1238" font-weight="bold" font-size="'+font+'">'+date+'   /   Проверочная сборка</text>'+labels+'</svg>';
let b=await sharp(rgb,{raw:{width:W,height:H,channels:3}}).composite([{input:Buffer.from(titles)}]).png().toBuffer();
await sharp(b).resize(W<2000 ? 1080 : 1800).png().toFile(dir+file);
}
