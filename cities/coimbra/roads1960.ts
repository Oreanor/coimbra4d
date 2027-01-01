import type { Street } from '../../lib/town/city.ts';
import type { Paving } from '../../lib/town/paving.ts';

// What the ways of 1945–1979 were laid with, for the slice of 1960. The photographs of 1949–1969 have setts in the town and on every tram street, asphalt on a few
// new avenues, and no paint but on three of them; the estates of the 1950s and the country roads lie pale and unpaved. Each street with its picture, and what is a
// guess: sites/coimbra-timeline/dossiers/year-1960/roads.md.

/** Streets by their name, without the number of the piece: rua-do-brasil-2 is rua-do-brasil, rua-flavio-rodrigues-1960 what there was of it in 1960. */
const named = (id: string) => id.replace(/(-junta)?-1960(-start|-\d)?$/, '').replace(/-\d{1,2}$/, '');
const list = (names: string) => new Set(names.trim().split(/\s+/));

/** Asphalt from kerb to kerb: gaps1-585, 592 and 593 (Magalhães), coimbra-70, delcampe-795994697 and 542631131 (João das Regras, avenue and street), delcampe-2106582951 (Navarro), commons-138 and 155 (Sá da Bandeira), commons-139.
 * The streets of the university city: delcampe-505812892 and 2123420505 (São João), 239423858 (the same by the New Cathedral, José Rodrigues on the map), 626733445 and alta-89 (São Pedro); of Rua dos Estudos only the mouth, 260631085. */
const ASPHALT = /^(avenida-(fernao-de-magalhaes|emidio-navarro(-oeste)?|joao-das-regras|sa-da-bandeira-.+)|rua-(olimpio-nicolau-rui-fernandes|joao-das-regras|de-sao-joao|de-sao-pedro|dos-estudos)|largo-doutor-jose-rodrigues)$/;
/** The only ones with a painted middle: coimbra-70 and gaps1-589, delcampe-2106582951. The avenue before 1963 has its paint in lib/town/monuments/regrasAvenue.ts. */
const PAINTED = /^avenida-(emidio-navarro(-oeste)?|joao-das-regras)$/;
/** The roads to Lisbon, to Porto, to the Beira and to Penacova: a strip of asphalt between unpaved edges. The edges are in Hilda 134, the asphalt on the road to Porto in a photograph of 1954 (pdfview-b880ad59409426f0-0095-01); on the others it is a guess from their rank. */
const THROUGH = list(`estrada-da-beira rua-do-brasil rua-carlos-alberto-pinto-de-abreu ladeira-do-vale-do-inferno estrada-de-penacova estrada-do-porto estrada-do-porto-norte
  estrada-da-beira-portela rua-manuel-de-almeida-e-sousa`);
/** Setts, though the map calls them roads or gives them a year after 1945: the tram ran there (commons-140 and 143), or they are old climbs of the town (alta-146). */
const SETTS = list(`rua-brigadeiro-correia-cardoso largo-padre-estrela-ferraz rua-da-figueira-da-foz rua-da-figueira-da-foz-norte rua-de-saragoca calcada-de-santa-isabel ladeira-do-seminario estrada-de-santana
  alameda-do-jardim-botanico-west alameda-do-jardim-botanico-east rua-da-alegria rua-capitao-luis-gonzaga rua-padre-antonio-vieira rua-doutor-manuel-rodrigues
  rua-antonio-granjo rua-inacio-duarte travessa-da-sota travessa-martins-de-carvalho beco-da-rua-adelino-veiga
  caminho-dos-olivais rua-da-moeda-oeste caminho-de-celas-norte`);
/** Pale rolled earth, though in the old town: alta-135, 134 and 62, before the arch went at the end of 1958, and alta-88 and 89, where it meets Rua de São Pedro. That it was not yet paved in 1960 is a guess. */
export const MACADAM = list('rua-do-arco-da-traicao');
/** The road to Tovim: 8.3 m of setts by the breadth of the tram on commons-140 (1968) and commons-143 (1969), flush with the bare earth on both sides. The asphalt down its middle came after 1960.
 * The one pavement, before two houses, is in lib/town/monuments/tovim1960.ts. */
const TOVIM = 'rua-brigadeiro-correia-cardoso', TOVIM_SETTS = 8.3;
/** Bare setts from edge to edge: what lies beside them is in lib/town/monuments/vieira1960.ts. */
const ONE_SIDED = 'rua-padre-antonio-vieira-1960';
/** Streets laid out after 1945 that were built up by 1960: houses along at least 45 metres of every hundred, both sides taken together, on the plan of the town of 1960
 * (a third, where our houses too stand close): kerbs, no paving yet. The others were tracks in the fields. */
const BUILT = list(`bairro-de-santa-justa bairro-de-sao-jose bairro-silva-rosas largo-da-conchada largo-das-almas-de-freire largo-de-santana largo-doutor-jose-rodrigues
  ligacao-1201214436 ligacao-1308910254 ligacao-174858401 ligacao-197026084 ligacao-58868100 praca-da-ilha-da-madeira praca-da-india-portuguesa
  praca-de-cabo-verde praca-de-ceuta praca-de-sao-tome-e-principe praca-de-timor praca-dos-acores praceta-da-avenida-dias-da-silva rua-13-de-maio
  rua-adolfo-coelho rua-afonso-de-albuquerque rua-aires-de-campos rua-amelia-janny rua-aniceto-do-rosario rua-antonio-da-nola rua-antonio-nobre
  rua-bartolomeu-dias rua-bartolomeu-perestrelo rua-camilo-castelo-branco rua-capitao-salgueiro-maia rua-carvalho-araujo rua-cidade-de-fez rua-condessa-do-ameal
  rua-correia-teles rua-da-coutada rua-da-cumeada rua-da-fe rua-da-fonte-da-cheira rua-da-fonte-do-castanheiro rua-da-guine rua-da-maozinha rua-da-misericordia
  rua-da-nogueira rua-da-quinta-da-misericordia rua-das-fogueiras rua-de-angola rua-de-baixo rua-de-chaimite rua-de-cima rua-de-cima-casa-branca rua-de-dom-joao
  rua-de-marracuene rua-de-mocambique rua-de-olivenca rua-de-santo-antonio rua-de-sao-joao rua-de-sao-pedro rua-de-simoes-de-castro rua-diogo-castilho
  rua-do-alto-da-conchada rua-do-arnado rua-do-borralho rua-do-carmo rua-do-castelo rua-do-coelho-da-rocha rua-do-instituto-maternal rua-do-marco-da-feira
  rua-do-milagre-das-rosas rua-do-mondego rua-do-teodoro rua-dom-afonso-castelo-branco rua-dom-manuel-de-bastos-pina rua-dos-combatentes-south rua-dos-estudos
  rua-dos-manjericos rua-dos-navegadores rua-engenheiro-canto-resende rua-falcao-resende rua-fernando-de-melo rua-fernando-pessoa rua-filipe-hodart
  rua-filipe-simoes rua-frei-antonio-taveira rua-frei-tome-de-jesus rua-gil-eanes rua-gil-vicente rua-goncalo-velho rua-goncalves-zarco
  rua-guilherme-gomes-fernandes rua-infante-santo rua-joao-de-ruao rua-joao-machado rua-joao-pinto-ribeiro rua-larga rua-luis-de-camoes rua-marcos-pires
  rua-mario-augusto-de-almeida rua-mario-pais rua-marracuene rua-mouzinho-de-albuquerque rua-nicolau-chanterenne rua-nuno-tristao rua-padre-melo
  rua-particular-a-travessa-de-montarroio rua-pedro-alvares-cabral rua-pedro-olaio rua-sanches-da-gama rua-simoes-de-castro rua-sousa-refoios
  rua-teixeira-de-carvalho rua-trindade-coelho rua-vandelli rua-vasco-da-gama rua-vilaca-da-fonseca travessa-antonio-nobre travessa-da-fonte-da-cheira
  travessa-da-fonte-do-bispo travessa-do-teodoro travessa-dos-combatentes-da-grande-guerra travessa-dos-navegadores vila-branca`);
/** Quarters where a street of the 1940s and 50s was given setts like its neighbours (delcampe-1307604158, alta-386, commons-144); beyond them it was not. */
const INNER = new Set(['bairro-de-santa-cruz', 'cumeada', 'montes-claros', 'rua-lourenco-azevedo', 'celas', 'conchada', 'arnado']);

export const isOf1960 = (year: number) => year >= 1945 && year < 1980;
export const innerIn1960 = (q: { id: string; kind: string }) => INNER.has(q.id);
const track = (width: number, wheels: number): Paving => ({ way: 'earth', middle: 'gravel', worn: Math.min(0.85, wheels / width) });

/** A street or a road of 1960 by itself; `side`: how wide its pavements are, where it has any. */
export function paving1960({ kind, width, id = '', from = -Infinity }: Pick<Street, 'kind' | 'width'> & Partial<Pick<Street, 'id' | 'from'>>, side: number): Paving {
  const name = named(id), setts: Paving = width >= 6 && kind !== 'lane' ? { way: 'cobbles', side, walk: 'marble', kerb: 'stone' } : { way: 'cobbles' };
  // one carriageway, half of the whole breadth (gaps1-585); farther out it has no pavements (pdfview-b880ad59409426f0-0095-01, 1954)
  if (id === 'avenida-fernao-de-magalhaes-1942') return { way: 'asphalt', side: width / 4, walk: 'marble', kerb: 'stone' };
  if (id === 'avenida-fernao-de-magalhaes-1942-2') return { way: 'gravel', middle: 'asphalt', worn: 0.6 };
  if (ASPHALT.test(name)) return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: PAINTED.test(name) && id !== 'avenida-joao-das-regras-1960' };
  if (THROUGH.has(name)) return width > 7.5 ? { way: 'gravel', middle: 'asphalt', worn: 6.2 / width } : { way: 'asphalt' };
  if (id === ONE_SIDED) return { way: 'cobbles' };
  if (name === TOVIM) return { way: 'cobbles', side: (width - TOVIM_SETTS) / 2, walk: 'earth', kerb: 'cobbles', high: 0.02 };
  if (MACADAM.has(name)) return { way: 'gravel' };
  // asphalt from the crossing by the arches up the slope, portugal-866 (after 1959); setts still at the top, by the steps to the university (portugal-395): where they met is a guess
  if (name === 'calcada-martim-de-freitas') return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: false, first: { to: 43, way: 'cobbles' } };
  if (SETTS.has(name) || (kind !== 'road' && from < 1945)) return setts;
  if (kind === 'street' && BUILT.has(name)) return width >= 6 ? { way: 'gravel', side, walk: 'gravel', kerb: 'stone' } : { way: 'gravel' };
  return track(width, kind === 'lane' ? 1.6 : 4.5);
}
/** The same street in one of the inner quarters. */
export const settsOf = (p: Paving): Paving => p.side ? { ...p, way: 'cobbles', walk: 'marble' } : { way: 'cobbles' };
