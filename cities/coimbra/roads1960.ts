import type { Street } from '../../lib/town/city.ts';
import type { Paving } from '../../lib/town/paving.ts';

// What the ways of 1945–1979 were laid with, for the slice of 1960. The photographs of 1949–1969 have setts in the town and on every tram street, asphalt on a few
// new avenues, and no paint but on three of them; the estates of the 1950s and the country roads lie pale and unpaved. Each street with its picture, and what is a
// guess: sites/coimbra-timeline/dossiers/year-1960/roads.md.

/** Streets by their name, without the number of the piece: rua-do-brasil-2 is rua-do-brasil. */
const named = (id: string) => id.replace(/-1960(-start)?$/, '').replace(/-\d{1,2}$/, '');
const list = (names: string) => new Set(names.trim().split(/\s+/));

/** Asphalt from kerb to kerb: gaps1-585, 592 and 593 (Magalhães), coimbra-70 (João das Regras), delcampe-2106582951 (Navarro), commons-138 and 155 (Sá da Bandeira), commons-139. */
const ASPHALT = /^(avenida-(fernao-de-magalhaes|emidio-navarro(-oeste)?|joao-das-regras|sa-da-bandeira-.+)|rua-olimpio-nicolau-rui-fernandes)$/;
/** The only ones with a painted middle: coimbra-70 and gaps1-589, delcampe-2106582951. */
const PAINTED = /^avenida-(emidio-navarro(-oeste)?|joao-das-regras)$/;
/** The roads to Lisbon, to Porto, to the Beira and to Penacova: a strip of asphalt between unpaved edges. The edges are in Hilda 134, the asphalt on the road to Porto in a photograph of 1954 (pdfview-b880ad59409426f0-0095-01); on the others it is a guess from their rank. */
const THROUGH = list('estrada-da-beira rua-do-brasil rua-carlos-alberto-pinto-de-abreu ladeira-do-vale-do-inferno estrada-de-penacova rua-do-padrao rua-manuel-de-almeida-e-sousa');
/** Setts, though the map calls them roads or gives them a year after 1945: the tram ran there (commons-140 and 143), or they are old climbs of the town (alta-146). */
const SETTS = list(`rua-brigadeiro-correia-cardoso largo-padre-estrela-ferraz rua-da-figueira-da-foz rua-de-saragoca calcada-de-santa-isabel ladeira-do-seminario estrada-de-santana
  alameda-do-jardim-botanico-west alameda-do-jardim-botanico-east rua-da-alegria rua-flavio-rodrigues rua-capitao-luis-gonzaga rua-padre-antonio-vieira rua-doutor-manuel-rodrigues
  calcada-martim-de-freitas rua-antonio-granjo rua-do-arco-da-traicao rua-inacio-duarte travessa-da-sota travessa-martins-de-carvalho beco-da-rua-adelino-veiga`);
/** Streets laid out after 1945 that had houses along them in 1960, at least seven on two hundred metres: kerbs, no paving yet. The others were tracks in the fields. */
const BUILT = list(`azinhaga-da-maozinha bairro-de-santa-justa bairro-de-sao-jose bairro-silva-rosas largo-da-conchada largo-de-santana largo-de-sao-joao ligacao-1201214436
  ligacao-123759702 ligacao-1308910254 ligacao-174858401 ligacao-197026084 ligacao-23095365 ligacao-58868100 praca-da-ilha-da-madeira praca-da-india-portuguesa
  praca-de-cabo-verde praca-de-ceuta praca-de-sao-tome-e-principe praca-de-timor praca-dos-acores praceta-da-avenida-dias-da-silva praceta-jose-de-campos-contente
  rotunda-1308910253 rua-13-de-maio rua-29-de-julho rua-adolfo-coelho rua-afonso-de-albuquerque rua-amelia-janny rua-aniceto-do-rosario rua-antonio-da-nola
  rua-antonio-nobre rua-bartolomeu-dias rua-bartolomeu-perestrelo rua-camilo-castelo-branco rua-cano-dos-amores rua-carvalho-araujo rua-condessa-do-ameal
  rua-correia-teles rua-da-casa-branca rua-da-coutada rua-da-cumeada rua-da-fe rua-da-fonte-da-cheira rua-da-fonte-do-bispo rua-da-fonte-do-castanheiro rua-da-guine
  rua-da-maozinha rua-da-misericordia rua-da-nogueira rua-da-quinta-da-misericordia rua-da-quinta-do-brejo rua-daniel-de-matos rua-das-fogueiras rua-de-angola
  rua-de-baixo rua-de-chaimite rua-de-cima rua-de-cima-casa-branca rua-de-dom-joao rua-de-macau rua-de-marracuene rua-de-mocambique rua-de-santo-antonio
  rua-de-simoes-de-castro rua-diogo-castilho rua-do-alto-da-conchada rua-do-borralho rua-do-castelo rua-do-marco-da-feira rua-do-milagre-das-rosas rua-do-mondego
  rua-do-teodoro rua-dom-afonso-castelo-branco rua-dom-manuel-de-bastos-pina rua-dos-estudos rua-dos-manjericos rua-dos-navegadores rua-engenheiro-canto-resende
  rua-fernando-de-melo rua-fernando-pessoa rua-filipe-hodart rua-filipe-simoes rua-fonte-do-castanheiro rua-frei-antonio-taveira rua-frei-tome-de-jesus rua-gil-eanes
  rua-gil-vicente rua-goncalo-velho rua-goncalves-zarco rua-guilherme-gomes-fernandes rua-infante-santo rua-joao-de-ruao rua-joao-machado rua-joao-pinto-ribeiro
  rua-joao-porto rua-jose-alberto-dos-reis rua-luis-de-camoes rua-manuel-da-silva-gaio rua-marcos-pires rua-mario-augusto-de-almeida rua-mario-pais rua-marracuene
  rua-mouzinho-de-albuquerque rua-nicolau-chanterenne rua-nuno-tristao rua-padre-melo rua-particular-a-travessa-de-montarroio rua-pedro-alvares-cabral rua-pedro-olaio
  rua-sanches-da-gama rua-simoes-de-castro rua-sousa-refoios rua-teixeira-de-carvalho rua-tome-rodrigues-sobral rua-trindade-coelho rua-vasco-da-gama rua-verde-pinho
  rua-vilaca-da-fonseca travessa-antonio-nobre travessa-da-fonte-da-cheira travessa-do-teodoro travessa-dos-combatentes-da-grande-guerra travessa-dos-navegadores
  vila-branca`);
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
  if (ASPHALT.test(name)) return { way: 'asphalt', side, walk: 'marble', kerb: 'stone', lines: PAINTED.test(name) };
  if (THROUGH.has(name)) return width > 7.5 ? { way: 'gravel', middle: 'asphalt', worn: 6.2 / width } : { way: 'asphalt' };
  if (SETTS.has(name) || (kind !== 'road' && from < 1945)) return setts;
  if (kind === 'street' && BUILT.has(name)) return width >= 6 ? { way: 'gravel', side, walk: 'gravel', kerb: 'stone' } : { way: 'gravel' };
  return track(width, kind === 'lane' ? 1.6 : 4.5);
}
/** The same street in one of the inner quarters. */
export const settsOf = (p: Paving): Paving => p.side ? { ...p, way: 'cobbles', walk: 'marble' } : { way: 'cobbles' };
