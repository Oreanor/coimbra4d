// The streets, stairs, squares and bridges of the town in all its years: a table of lines, widths and dates.
//   node scripts/town/trace/streets.mjs   ->   data/streets.json (Street[] of lib/town/city.ts)
// What still runs where it ran takes its line from today.json (OpenStreetMap); what is gone was traced off the old plans laid on the metre
// grid (fits.mjs, sheet.mjs). A street that was a guess in one century and is written down in the next is split at that point: every span is
// an entry with its own trust, source and, where it changed, line, width and name of its kind. The last span bears the plain id, the earlier
// ones the year they begin in: rua-direita-1140, rua-direita-1300, rua-direita.
import { readFileSync, writeFileSync } from 'node:fs';

const { streets: TODAY } = JSON.parse(readFileSync(new URL('today.json', import.meta.url), 'utf8')), used = new Set(), out = [], unmeasured = [];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), one = (v) => Math.round(v * 10) / 10;
/** A line of today's map by its name; `i`: which piece of it, the longest is 0. */
function osm(name, i = 0) {
  const it = TODAY[name]?.[i]; if (!it) throw new Error(`today's map has no ${name} #${i}`);
  used.add(name); const [width, ...flat] = it, line = []; for (let k = 0; k < flat.length; k += 2) line.push([flat[k], flat[k + 1]]);
  return Object.assign(line, { width });
}
// The town's brook, the Runa: open to the river until Frei Brás de Braga covered it, about 1530; above Santa Cruz until the street by the market was laid
// over it, 1867; higher up until the avenue of 1889.
const { runa: RUNA } = JSON.parse(readFileSync(new URL('../../old/old.json', import.meta.url), 'utf8')), covered = (x) => (x < -215 ? 1530 : x < 126 ? 1867 : 1889);
/** The length of a line between the places nearest to `a` and `b`, in that order. */
function part(line, a, b) {
  const near = (p) => { let best = null; for (let i = 0; i + 1 < line.length; i++) { const [u, v] = [line[i], line[i + 1]], dx = v[0] - u[0], dz = v[1] - u[1], t = Math.min(1, Math.max(0, ((p[0] - u[0]) * dx + (p[1] - u[1]) * dz) / (dx * dx + dz * dz || 1))), at = [u[0] + dx * t, u[1] + dz * t], d = far(at, p); if (!best || d < best.d) best = { d, i, t, at }; } return best; };
  const [p, q] = [near(a), near(b)], back = q.i + q.t < p.i + p.t, [s, e] = back ? [q, p] : [p, q], run = [s.at, ...line.slice(s.i + 1, e.i + 1), e.at].filter((v, i, all) => !i || far(v, all[i - 1]) > 0.3);
  return Object.assign(back ? run.reverse() : run, { width: line.width });
}
const turned = (line) => Object.assign([...line].reverse(), { width: line.width });
/** Lines one after another. */
const chain = (...lines) => Object.assign(lines.flat().filter((p, i, all) => !i || far(p, all[i - 1]) > 0.8), { width: lines.find((l) => l.width)?.width ?? 0 });

/** `spans`: [from, to or null, trust, source, { line, width, kind, site }?] in the order of time. */
function way(id, kind, width, line, ...spans) {
  spans.forEach(([from, to, trust, source, more = {}], i) => {
    const l = more.line ?? line, w = more.width ?? width ?? l.width, k = more.kind ?? kind;
    if (!(w > 0) && k !== 'square') { unmeasured.push(id); return; }
    out.push({ id: i === spans.length - 1 ? id : `${id}-${from}`, from, ...(to === null ? {} : { to }), trust, source, kind: k, width: k === 'square' ? 0 : Math.round(w * 2) / 2, line: l.map((p) => p.map(one)), ...(k === 'bridge' && more.site !== null ? { site: 'bridge' } : {}) });
  });
}
/** Its breadth in the centuries when nobody measured it: a lane was as narrow as it is, a broad street was not yet broad. */
const old = (w, most = 4.5) => ({ width: Math.min(most, w) });
/** Measured from house to house; where one side is open that says too much. */
const lane = (w, most) => Math.max(2.2, Math.min(most, w));

const OSM = 'line: © OpenStreetMap contributors', MAGNE = 'Magne, plan of the Alta after 1777', COSTA = 'Costa, plan of the town, 1893', ALVAO = 'plan of the town of about 1880 (Centro Português de Fotografia, negative by Alvão)', BAPTISTA = 'Baptista, plan of 1845', AUG = 'Augusto 2013, map p. 136', PLOTS = 'plot plan of the pulled-down blocks, 1942 (Rosmaninho 2006, fig. 110)', DOWN = 'pulled down in stages from 1943 on for the university city';
/** A lane of the upper town that still runs: guessed for the 10th-14th centuries, then written of, then drawn. */
const hill = (id, name, from = 900, kind = 'lane', width = null, line = typeof name === 'string' ? osm(name) : name) => {
  const w = width ?? lane(line.width, 7), early = ['guess', "guess: the upper town's lanes follow the slope and are held to be about as old as the walled town (Alarcão 2021, pp. 162-165); today's line"];
  way(id, kind, w, line, ...(from < 1400 ? [[from, 1400, ...early, old(w)]] : []), [Math.max(1400, from), 1777, 'restored', `today's line, the same on ${MAGNE}`, old(w, 6)], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]);
};
/** A street of the lower town that still runs; `said`: what is written of its beginnings. */
const low = (id, name, from, said, kind = 'lane', width = null, line = typeof name === 'string' ? osm(name) : name) => {
  const w = width ?? lane(line.width, 9); way(id, kind, w, line, [from, 1770, 'restored', `${said}; today's line`, old(w, 6)], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
};

// ── Aeminium ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Dug up: the main street, 6.5 m wide with a portico on its north side, at the corner of Rua Borges Carneiro and Beco das Condeixeiras.
// The rest inside the walls is Alarcão's plan (2008, fig. 35) as Catarino, Silva, Filipe and Carvalho drew it again in 2020. Taken off their picture
// (fig. 1), whose modern base map lies on today's streets within about a metre (sites/coimbra-timeline/sources.md). Where a dig says otherwise, the dig goes first.
const DECUMANUS = 'Silva 2015, vol. 1, pp. 90-97', PLAN = 'Alarcão 2008, Coimbra: a montagem do cenário urbano, fig. 35, as redrawn by Catarino, Silva, Filipe and Carvalho 2020 (MYTRA 6, p. 258, fig. 1): a probable Roman street', WIDE = 'its width is a guess', ROME = 900;
way('decumanus-maximus-east', 'street', 6.5, [[-5, 48], [3.5, 51.8], [48.3, 34.5], [123.1, 17.9], [261.8, -13.9]], [1, ROME, 'restored', `${PLAN}; its width is that dug up at Rua Borges Carneiro (${DECUMANUS})`]);
{ // dug up at the Rua Borges Carneiro; from there to the gate of Almedina after the plan, guessed below it
  const dug = chain([[-12, 25], [-31, 21]], part(osm('Rua Borges Carneiro'), [-31, 20], [-81, 26])).slice(0, 3);
  way('decumanus-maximus-west', 'street', 6.5, dug, [1, ROME, 'known', `dug up at Rua Borges Carneiro, 6.5 m wide (${DECUMANUS})`]);
  way('decumanus-maximus-west-middle', 'street', 6.5, [dug[2], [-74.4, 21.4], [-150.5, 20.9], [-186.8, 26.2], [-248.7, 32.8]], [1, ROME, 'restored', `${PLAN}; its width is that dug up at Rua Borges Carneiro (${DECUMANUS})`]);
  way('decumanus-maximus-west-low', 'street', 6.5, [[-248.7, 32.8], [-262, 30], [-290, 24], [-328, 16]], [1, ROME, 'guess', 'guess: from the gate of Almedina down to the road by the river; the plan of Alarcão stops at the gate, and nothing of it was found']);
}
way('forum-front-square', 'square', 0, [[-31, -10], [-20, -14], [0, 46], [-11, 50]], [45, ROME, 'restored', `${DECUMANUS}: a small square with a fountain before the west front; its outline is a guess`]);
way('cardo-maximus', 'street', 5, [[6, -96.8], [20.2, -55.1], [38, -42], [44.7, -34.1], [63.9, 24.9], [66, 45], [80.8, 126.2], [98.1, 179.6], [121.5, 248.7]], [1, ROME, 'restored', `${PLAN}; ${WIDE}. The plan has it straight, close behind the forum; the digs showed that the forum took up a square of about 62 m there and that the street ran east of it (Silva 2015, vol. 1, p. 80), so here it goes round`]);
way('mantas-street-north', 'street', 4.5, [[-344, -106], [-280, -102], [-211.6, -89.5]], [1, ROME, 'restored', 'Mantas 1992 and I CHI, vol. 2, fig. 6: the street of Rua do Loureiro goes on down to the road by the river']);
for (const [id, line, kind = 'lane', width = 3.6, more = ''] of [
  ['loureiro', [[-211.6, -89.5], [-168, -82.5], [-133.8, -73.2], [-56.8, -69.7], [-29, -58.3], [20.2, -56.4], [57.7, -67.7]], 'street', 5],
  ['forum-west', [[-51.9, -109.5], [-25.5, -12]]],
  ['forum-north', [[15.5, -28.5], [64.2, -46.3]], 'lane', 3.6, '; its west end is the stair beside the forum'],
  ['covas', [[-150.5, 20.9], [-95.9, -11.9], [-80.1, -20.1], [-20.3, -20.3]], 'street', 4.5],
  ['joao-jacinto', [[-133.8, -73.2], [-95.9, -11.9]]],
  ['north-south', [[-188.8, -147.3], [-182.1, -86.3], [-175, -17.9], [-150.5, 20.9], [-123.8, 60], [-106.6, 85.2]], 'street', 4.5],
  ['forum-south', [[-106.6, 85.2], [-72, 74.7], [3.5, 51.8]], 'street', 4.5],
  ['ilha', [[-74.4, 21.4], [-72, 74.7]]],
  ['castle', [[123.1, 17.9], [238.8, 89.2], [248, 95]], 'street', 5],
  ['south', [[1.8, 146.3], [80.8, 126.2], [238.8, 89.2]], 'street', 4.5],
  ['far-south', [[-57.7, 220.9], [98.1, 180.9], [204.9, 153.5]]],
  ['wall-west', [[-244.4, 33.7], [-246.4, 74.3], [-253.9, 121.3], [-254.4, 191.9], [-243.5, 226]], 'lane', 4.5],
  ['joaquim-antonio-aguiar', [[-150.5, 20.9], [-174.7, 39.8], [-212.1, 95.5], [-231.1, 142.6], [-252.3, 189.7]], 'street', 5],
  ['spur', [[-123.8, 60], [-153.6, 91], [-171.1, 180.8], [-145.2, 227.7], [-42.6, 246.5]]],
  ['fernandes-tomas', [[-223.4, -37.8], [-214.6, 2.4], [-186.8, 26.2]]],
]) way(`roman-${id}`, kind, width, line, [1, ROME, 'restored', `${PLAN}${more}; ${WIDE}`]);
way('roman-belcouce', 'lane', 3.6, [[-243.5, 226], [-262, 238], [-270.5, 250], [-277, 248], [-285, 237], [-299, 221], [-313, 208], [-327, 198], [-342, 186]], [1, ROME, 'guess', 'guess: from the gate of Belcouce, where the plan of Alarcão stops, past the arch and down the slope to the bridge road']);
way('via-olisipo-bracara', 'road', 6, [[-346, 205], [-342, 173], [-335, 137], [-320, 118], [-314, 98], [-316, 80], [-326, 60], [-328, 16], [-338, -71], [-348, -106], [-407, -257], [-442, -293]], [-20, 900, 'restored', 'Mantas, I CHI, vol. 2, fig. 6: the road from Olisipo to Bracara past the foot of the hill', { line: [[-346, 205], [-342, 173], [-334, 133], [-326, 68], [-328, 16], [-338, -71], [-348, -106], [-407, -257], [-442, -293]] }], [900, 1131, 'restored', 'Mantas, I CHI, vol. 2, fig. 6; that it bent round the church of S. Cristóvão, later S. Bartolomeu (957), is a guess']);
way('via-north', 'road', 6, [[-442, -293], [-505, -395], [-572, -530], [-622, -665], [-675, -717], [-776, -756], [-851, -833], [-934, -912], [-985, -967], [-1056, -1095], [-1066, -1140]], [-20, 1131, 'guess', "guess: the road goes on north below the slope as the later one does; today's Rua da Figueira da Foz"], [1131, 1535, 'guess', 'guess: the road north before Rua da Sofia was opened, past the old church of Santa Justa']);
way('via-south', 'road', 6, chain([[-509, 428], [-540, 506], [-568, 549], [-600, 583], [-646, 611], [-683, 629], [-777, 653], [-850, 800], [-866, 975], [-901, 1148], [-933, 1211], [-951, 1278], [-971, 1355], [-1015, 1402], [-1127, 1460], [-1190, 1505]]), [-20, 1860, 'guess', 'guess: the old way up from the bridge to Conimbriga and Lisbon; the line of Avenida João das Regras and Rua Volta das Calçadas']);
way('roman-quay', 'lane', 4, [[-328, 82], [-350, 87], [-374, 93], [-398, 104]], [1, ROME, 'guess', 'guess: a way from the road to the landing place']);
{ const l = chain([[248, 95], [262, 104], [279, 138]], part(osm('Calçada Martim de Freitas'), [279, 138], [464, 256]), [[497, 300], [560, 340], [656, 345], [738, 290], [871, 248], [952, 263]]);
  way('via-east', 'road', 5, l, [1, 900, 'guess', 'guess: the way out of the upper gate along the ridge, beside the aqueduct'], [900, 1180, 'guess', 'guess: the way out of the Porta do Sol along the ridge', { line: chain([[222, 94], [236, 94]], l) }]); }

// ── the upper town, inside the wall ──────────────────────────────────────────────────────────────────────────────────────────
hill('arco-de-almedina', 'Arco de Almedina');
hill('rua-de-quebra-costas', chain(osm('Rua de Quebra-Costas'), [[-151, 21]]), 900, 'steps');
{ const line = [[-155, 14], [-142, 1], [-124, 11], [-114, 10], [-84, 17], [-83, 25], [-93, 24], [-131, 26], [-132, 46], [-136, 46], [-147, 55], [-156, 46], [-150, 38], [-144, 31], [-155, 25]];
  way('largo-da-se-velha', 'square', 0, line, [900, 1162, 'guess', 'guess: open ground before the earlier cathedral, which stood on the same place'], [1162, 1777, 'restored', "today's outline; the cathedral it goes round was begun about 1162"], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]); }
hill('rua-borges-carneiro', part(osm('Rua Borges Carneiro'), [-81, 26], [-10, 22]));
hill('travessa-do-paco-do-bispo', part(osm('Rua Borges Carneiro'), [-10, 22], [64, 31]));
hill('beco-das-condeixeiras', 'Beco das Condeixeiras', 1100); hill('rua-do-cabido', 'Rua do Cabido'); hill('travessa-do-cabido', 'Travessa do Cabido', 1100); hill('rua-da-boa-vista', 'Rua da Boa Vista', 1100);
hill('rua-dos-coutinhos', 'Rua dos Coutinhos'); hill('rua-de-sobre-ribas', 'Rua de Sobre Ribas'); hill('rua-do-loureiro', 'Rua do Loureiro'); hill('largo-de-sao-salvador', [[12, -55], [15, -45], [14, -33]], 900, 'lane', 7); // (before the church's door)
 hill('rua-de-sao-salvador', 'Rua de São Salvador');
hill('travessa-do-loureiro', 'Travessa do Loureiro', 1300); hill('travessa-de-sao-salvador', 'Travessa de São Salvador', 1100); hill('rua-da-matematica', 'Rua da Matemática', 1100); hill('travessa-da-matematica', 'Travessa da Matemática', 1300);
hill('rua-das-flores', 'Rua das Flores', 1100); hill('beco-do-loureiro', 'Beco do Loureiro', 1100); hill('largo-da-matematica', 'Largo da Matemática', 1100); hill('rua-joao-jacinto', 'Rua João Jacinto', 1100); hill('beco-de-sao-marcos', 'Beco de São Marcos', 1300); hill('beco-da-anarda', 'Beco da Anarda', 1300); hill('travessa-da-esperanca', 'Travessa da Esperança', 1300);
{ // inside the wall, as far as the Porta Nova until the Colégio Novo took the ground (1593)
  const l = part(osm('Couraça dos Apóstolos'), [-134, -169], [31, -152]), gate = chain([[-169, -165], [-158, -167], [-146, -169]], l), wall = "guess: the way along the inside of the wall from the Porta Nova; today's line";
  way('couraca-dos-apostolos', 'lane', lane(l.width, 7), l, [900, 1160, 'guess', wall, { width: 4 }], [1160, 1400, 'guess', wall, { width: 4.5, line: gate }], [1400, 1593, 'restored', `today's line, the same on ${MAGNE}; its end by the Porta Nova is a guess`, { width: 6, line: gate }], [1593, 1777, 'restored', `today's line, the same on ${MAGNE}`, { width: 6 }], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]); }
way('rua-da-porta-nova', 'lane', 3.5, [[-180, -86], [-165, -126], [-163, -150], [-172, -172], [-184, -182]], [1160, 1593, 'restored', 'the gate was opened about 1160 (Alarcão 2013); the way to it is a guess along Rua do Colégio Novo']);
hill('rua-do-colegio-novo', part(osm('Rua do Colégio Novo'), [-180, -86], [-142, -174]), 1593); 
way('rua-do-colegio-novo-low', 'lane', 5, part(osm('Rua do Colégio Novo'), [-142, -174], [-62, -219]), [1860, null, 'known', `stands; ${COSTA}; ${OSM}`]);
hill('rua-da-ilha', 'Rua da Ilha'); hill('rua-do-norte', 'Rua do Norte'); hill('travessa-da-rua-do-norte', 'Travessa da Rua do Norte', 1100);
hill('rua-joaquim-antonio-de-aguiar', part(osm('Rua Joaquim António de Aguiar'), [-247, 184], [-151, 21])); hill('rua-fernandes-tomas', 'Rua Fernandes Tomás', 900, 'street'); hill('rua-da-estrela', 'Rua da Estrela'); hill('rua-de-sao-cristovao', 'Rua de São Cristóvão');
hill('rua-das-esteirinhas', 'Rua das Esteirinhas', 1070); hill('beco-da-amoreira', 'Beco da Amoreira', 1070, 'lane', 3); hill('beco-das-cruzes', 'Beco das Cruzes', 1300); hill('palacios-confusos', 'Palácios Confusos', 1300); hill('travessa-da-couraca-de-lisboa', 'Travessa da Couraça de Lisboa', 1300);
hill('beco-da-imprensa', 'Beco da Imprensa', 1400, 'lane', 3); hill('beco-de-cima', 'Beco de Cima', 1400, 'lane', 3); hill('beco-da-carqueja', 'Beco da Carqueja', 1300); hill('escadas-da-carqueja', 'Escadas da Carqueja', 1300, 'steps', 3); hill('beco-de-sao-cristovao', 'Beco de São Cristóvão', 1400, 'lane', 3); hill('beco-da-pedreira', part(osm('Beco da Pedreira'), [-60, 294], [-52, 247]), 1400, 'lane', 3);
hill('rua-guilherme-moreira', 'Rua Doutor Guilherme Moreira', 1100); hill('rua-jose-falcao', 'Rua José Falcão'); hill('travessa-da-trindade', 'Travessa da Trindade', 1400, 'lane', 3);
hill('couraca-de-lisboa', 'Couraça de Lisboa', 1100); { const early = [[-239, 238], [-254.9, 241], [-260, 243], [-269.5, 231], [-276, 221.5], [-288, 212.5], [-300, 205]], held = [[-239, 238], [-254.9, 241], [-255, 245.6], [-248.2, 246.7], [-234.6, 253], [-222, 261.5], [-213.7, 266.6], [-215.6, 269.8], [-224.2, 267.9], [-239, 261], [-252, 254.5], [-264, 248], [-277, 240.5], [-290, 232], [-306, 222], [-310.5, 209.3]];
  way('couraca-da-estrela', 'lane', 7, part(osm('Couraça da Estrela'), [-239, 238], [-306, 222]), [900, 1132, 'guess', 'guess: from the gate of Belcouce (its place: Alarcão 2021, fig. 5) down to the bridge', { width: 4.5, line: [...early, [-313, 202], [-326, 202], [-346, 205]] }], [1132, 1400, 'guess', 'guess: from the gate of Belcouce (its place: Alarcão 2021, fig. 5) down to the bridge', { width: 4.5, line: [...early, [-310.5, 209.3]] }], [1400, 1517, 'guess', 'guess: from the gate of Belcouce down to the bridge, close under the tower', { width: 4.5, line: [...early, [-310.5, 209.3]] }], [1517, 1778, 'restored', "from the gate of Belcouce, out of use from 1715 and gone by about 1786, through what stood of the Roman arch, along the foot of the wall and back down between the two walls with round buttresses of 1517: the plan of about 1775 (Museu Nacional Machado de Castro) and today's street", { width: 4, line: held }], [1778, null, 'known', `stands; ${ALVAO}; ${OSM}`]); }
// between the wall over the street and the church of S. Bento, then round the end of the castle's outer wall; here the plan of about 1880 lies 4 m too far east (the cloister of S. Bento, which stands)
{ const line = [[90, 254], [107, 250], [117.5, 248.5], [122, 257], [125.5, 262.5], [136, 257.5], [146, 251], [156, 245.5], [166, 240.5], [176, 235], [186, 230.5], [198, 223.8], [208.9, 215.7], [229, 199.1], [247.9, 183.5], [256, 178], [264, 172.8], [274, 168.5], [284, 165.5], [290, 162.5], [296, 155], [300, 150]];
  way('rua-do-arco-da-traicao', 'lane', 7, line, [900, 1777, 'guess', `guess: out of the gate of Ibn Bodron, later da Traição (its place: Alarcão 2021, fig. 5), and along the foot of the wall; the line of ${ALVAO}`, { width: 3.6 }], [1777, 1945, 'known', `${MAGNE}; ${ALVAO}`, { width: 3.6 }], [1945, null, 'known', `stands, a little further out; ${OSM}`, { line: osm('Rua do Arco da Traição') }]); }
{ const line = [[-63, 141], [-7, 131], [20, 231], [-42, 244], [-50, 228], [-57, 180], [-64, 152]];
  way('patio-das-escolas', 'square', 0, line, [980, 1544, 'restored', 'the court of the alcáçova, later of the royal palace (Pimentel 2005; Alarcão 2021, fig. 6); its outline as it is now'], [1544, null, 'known', `stands; ${ALVAO}; ${OSM}`]); }

// ── the east of the upper town: wiped out for the university city ────────────────────────────────────────────────────────────
/** Traced off the plot plan of 1942, good to about 1.5 m. Before the colleges (1537 on) this side was half empty: so its lanes are mostly theirs. */
const gone = (id, kind, width, line, from = 1540, to = 1945) => way(id, kind, width, line, ...(from < 1400 ? [[from, 1400, 'guess', "guess: the later street's line, one of the ways from the upper gate and the south gate into the town", old(width)]] : []), ...(from < 1777 ? [[Math.max(1400, from), 1777, 'restored', `${PLOTS}; the same on ${MAGNE}`, old(width, 9)]] : []), [Math.max(1777, from), to, 'known', `${MAGNE}; ${PLOTS}; ${DOWN}`]);
const SJOAO = [[54, -43], [58, -18], [62, 10], [65, 31], [66, 45], [69, 96], [71, 138]], SPEDRO = [[71, 138], [77.5, 165], [81, 198], [83, 221], [88, 252]];
gone('rua-de-sao-joao-velha', 'street', 5.6, SJOAO, 900); gone('rua-de-sao-pedro-velha', 'lane', 5.5, SPEDRO, 900); gone('rua-larga-velha', 'street', 10, [[7, 145], [43, 138.3], [74, 133], [109.9, 125.4], [147, 114.9], [172, 108.3], [189, 101]], 900);
gone('rua-dos-estudos-velha', 'street', 7, [[167, -34], [173, -1], [180, 35], [187, 65], [196, 80]], 900); gone('largo-da-feira-sul', 'lane', 5, [[148, 45], [156, 51], [170, 65], [192, 80]]);
gone('rua-dos-loios', 'lane', 4.5, [[116, 48], [118, 60], [119.6, 80], [128.6, 115], [129.6, 119]]); gone('rua-do-borralho', 'lane', 4, [[126, 119], [130, 146], [134, 172], [139, 205]]); gone('rua-do-guedes', 'lane', 4, [[153, 146], [157, 172], [162, 199]]);
gone('rua-dos-militares', 'lane', 5, [[188, 108], [187, 132], [185, 173], [164, 205], [153, 217], [135, 228], [112, 242], [89, 250]], 900); gone('rua-da-trindade', 'lane', 4.5, [[83, 218], [108, 212], [134, 206], [160, 198]], 1100);
gone('rua-do-cosme', 'lane', 3.2, [[81, 197], [108, 189], [130, 179]]); gone('travessa-do-borralho', 'lane', 4, [[77, 161], [106, 154], [128, 150]]); gone('travessa-dos-militares', 'lane', 3.5, [[130, 151], [157, 146], [186, 139]]);
gone('travessa-de-sao-jeronimo', 'lane', 4, [[175, 5], [189, 1], [201, 4], [208, 11], [221, 21], [235, 32]]); gone('rua-de-sao-jeronimo', 'lane', 8, [[238, 28], [223, 56], [211, 80]]); gone('rua-do-observatorio', 'lane', 3.5, [[22, 204], [50, 201], [78, 197]]);
gone('travessa-das-parreiras', 'lane', 3.5, [[41, 46], [45, 70], [50, 97]]); gone('travessa-de-sao-joao', 'lane', 4, [[64, 45], [90, 45], [117, 47]]); gone('travessa-da-feira', 'lane', 4, [[62, 26], [80, 24], [99, 19]]); gone('travessa-do-castelo', 'lane', 6, [[189, 116], [200, 127], [224, 140], [239, 148]], 1780);
// what lay between the palace and Rua do Norte, where the Faculty of Letters stands now
way('caminho-dos-gerais', 'lane', 6, [[-117, 125], [-80, 116], [-42, 109.6], [-5, 103], [8, 108]], [1560, 1777, 'restored', `the way behind the palace: ${ALVAO}; ${MAGNE}`], [1777, 1945, 'known', `the way behind the palace: ${ALVAO}; ${MAGNE}`]);
gone('caminho-da-porta-ferrea', 'lane', 6, [[-17, 68], [-9, 82], [0, 94], [6, 110], [12, 126], [18, 146]], 900); gone('rua-sobre-a-porta-ferrea', 'lane', 6, [[8, 109], [30, 103], [48, 97], [68, 91]], 1300);
{ const line = [[63, -27], [81, -32], [84, -24], [112, -30], [111, -39], [155, -47], [160, -36], [145, -26], [125, -13], [135, 3], [140, 10], [142, 27], [151, 42], [146, 52], [120, 49], [102, 43], [97, 18], [74, -22]];
  way('largo-da-feira', 'square', 0, line, [1540, 1777, 'restored', `${PLOTS}; the same on ${MAGNE}`], [1777, 1945, 'known', `${MAGNE}; ${PLOTS}; ${DOWN}`]); }
{ const line = [[187, 101], [198, 86], [208, 78], [217, 81], [222, 94], [212, 101], [204, 104], [196, 117], [185, 112]];
  way('largo-do-castelo', 'square', 0, line, [900, 1530, 'guess', 'guess: open ground inside the upper gate, before the castle'], [1530, 1777, 'restored', `${MAGNE}; ${PLOTS}`], [1777, 1945, 'known', `${MAGNE}; ${PLOTS}; ${DOWN}`]); }
way('rua-de-entre-colegios', 'lane', null, chain([[15, 146]], osm('Rua de Entre-Colégios')), [1550, 1777, 'restored', `today's line; ${MAGNE}`], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]);
way('rua-dos-apostolos', 'lane', 8, osm('Couraça dos Apóstolos', 1), [900, 1547, 'guess', "guess: the way along the north side to S. Salvador; today's line", { width: 4 }], [1547, 1777, 'restored', `along the college of the Jesuits, begun in 1547; ${MAGNE}`], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]);
way('largo-do-marques-de-pombal', 'street', 14, osm('Largo do Marquês de Pombal'), [1600, 1777, 'restored', 'between the college of the Jesuits and the Colégio das Artes', { width: 9 }], [1777, null, 'known', `stands; ${MAGNE}; ${OSM}`]);
way('travessa-do-colegio-das-artes', 'lane', 7, [[154, -83.8], [172.5, -87.8], [204.6, -94.7], [240, -104]], [1777, 1945, 'known', `${MAGNE}; ${COSTA}`]);
{ // along the north-east foot of the castle until it was pulled down (1773), then over its ground
  const on = part(osm('Calçada Martim de Freitas'), [320, 181], [464, 256]), under = chain([[216, 92], [225, 95], [242, 94], [252, 96], [264, 107], [274, 115], [283, 123], [292, 132], [303, 147], [313, 168]], on);
  way('rua-de-sao-bento', 'road', 7, chain([[222, 94], [238, 104], [262, 115], [284, 131], [302, 157]], on), [1180, 1530, 'guess', "guess: the way out of the upper gate; its line by the 'Estrada do Castelo' of Elsden's plan of the castle, 1772", { width: 5, line: under }], [1530, 1777, 'restored', "'Estrada do Castelo' of Elsden's plan of the castle, 1772, laid by the keep and by the corner of S. Jerónimo", { line: under }], [1777, 1950, 'known', `${ALVAO}; ${MAGNE}`]);
  way('bairro-sousa-pinto', 'lane', 5, chain([[290, 137]], turned(osm('Bairro Sousa Pinto'))), [1860, null, 'known', `the lane before the row of houses above the aqueduct: ${ALVAO}; stands; ${OSM}; its first year is a guess`]); }
// what was built instead
const NEW = `stands; opened with the university city, 1943-1975; ${OSM}`;
way('rua-larga', 'street', 16, chain([[14, 149]], turned(osm('Rua Larga'))), [1945, null, 'known', NEW]); way('rua-de-sao-joao', 'street', 9, osm('Rua de São João'), [1945, null, 'known', NEW]); way('rua-de-sao-pedro', 'street', 9, osm('Rua de São Pedro'), [1945, null, 'known', NEW]); way('rua-dos-estudos', 'street', 12, osm('Rua dos Estudos'), [1945, null, 'known', NEW]);
way('largo-da-porta-ferrea', 'square', 0, [[8, 140], [44, 130], [47, 146], [18, 152], [22, 172], [17, 174]], [1945, null, 'known', NEW]);
way('largo-da-feira-dos-estudantes', 'square', 0, [[62, -26], [81, -31], [84, -24], [112, -30], [111, -39], [153, -47], [159, -33], [165, 2], [163, 33], [74, 42], [70, 30], [63, 8]], [1945, null, 'known', NEW]);
way('largo-dom-dinis', 'square', 0, [[182, 96], [205, 88], [240, 90], [262, 95], [272, 108], [272, 132], [262, 138], [200, 146], [186, 138], [180, 118]], [1950, null, 'known', NEW]);
way('escadas-monumentais', 'steps', 20, [[276, 113], [312, 109], [347, 105]], [1950, null, 'known', `stands; the great stair of the university city, 1950; ${OSM}`]);
way('rua-padre-antonio-vieira', 'street', 10, part(osm('Rua Padre António Vieira'), [390, -92], [31, -152]), [1950, null, 'known', NEW]); way('rua-inacio-duarte', 'lane', 8, osm('Rua Inácio Duarte'), [1950, null, 'known', NEW]);
way('calcada-martim-de-freitas', 'street', 11, osm('Calçada Martim de Freitas'), [1950, null, 'known', `stands; the old way out by S. Bento, made anew under the university city; ${OSM}`]);

// ── under the wall: the streets the lower town grew on ───────────────────────────────────────────────────────────────────────
const CALCADA = [[-281, -31], [-285, 0], [-287, 36], [-294, 100], [-301, 156], [-309, 184]];
way('rua-ferreira-borges', 'street', null, chain([[-281, -31]], turned(osm('Rua Ferreira Borges')), [[-306, 200]]), [900, 1210, 'guess', 'guess: the way from the gate of Almedina down to the bridge', { kind: 'road', width: 5, line: chain(CALCADA, [[-332, 192], [-346, 205]]) }], [1210, 1392, 'restored', `Rua dos Francos: ${AUG}, written of from the early 13th century`, { width: 5.5, line: CALCADA }], [1392, 1883, 'restored', `the Calçada: ${AUG}, written of from 1392`, { width: 6.5, line: CALCADA }], [1883, null, 'known', `stands, widened about 1883; ${COSTA}; ${OSM}`]);
const CORUCHE = [[-281, -31], [-279.5, -46], [-281, -62], [-284, -96], [-290, -128], [-288, -160], [-292, -184]];
way('rua-visconde-da-luz', 'street', null, osm('Rua Visconde da Luz'), [900, 1210, 'guess', 'guess: the way from the gate of Almedina to the brook and Santa Cruz', { kind: 'road', width: 4.5, line: CORUCHE }], [1210, 1858, 'restored', `Rua de Coruche: ${AUG}, written of from the early 13th century; narrow and crooked, its bends are a guess`, { width: 4.5, line: CORUCHE }], [1858, null, 'known', `stands, broken through anew from 1858 (Calmeiro 2024); ${COSTA}; ${OSM}`]);
low('escadas-de-sao-tiago', 'Escadas de São Tiago', 1300, `stairs from the Calçada to the square, written of from the 14th century (${AUG})`, 'steps', 5); low('escadas-de-sao-bartolomeu', 'Escadas de São Bartolomeu', 1300, `stairs from the Calçada to the square, written of from the 14th century (${AUG})`, 'steps', 4);
way('rua-do-corpo-de-deus', 'lane', null, osm('Rua do Corpo de Deus'), [1100, 1400, 'restored', "the Jewish quarter stood here, papers of the 1130s on (Alarcão 2021, pp. 162-165); today's line", { width: 3.2 }], [1400, 1770, 'restored', "today's line"], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
{ const praca = [[-338, -46], [-325, -49], [-317, -38], [-309, -33], [-308, -26], [-303, -1], [-304, 52], [-301, 55], [-314, 88], [-319, 79], [-317, 77], [-328, 9], [-330, -18], [-333, -22]];
  way('praca-do-comercio', 'square', 0, praca, [1000, 1377, 'guess', 'guess: open ground between S. Tiago and S. Bartolomeu', { line: [[-332, -28], [-309, -33], [-304, 0], [-306, 34], [-322, 38], [-329, 8]] }], [1377, 1500, 'restored', `the Praça, written of from 1395, not yet as far as S. Bartolomeu: ${AUG}`, { line: [[-333, -30], [-309, -33], [-303, 0], [-304, 52], [-321, 56], [-328, 9]] }], [1500, 1770, 'restored', "today's outline; new houses and a fountain round it in the 16th century"], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
  const sansao = [[-318, -262], [-283, -258], [-278, -225], [-272, -192], [-284, -180], [-293, -178], [-307, -179], [-311, -218], [-296, -228]], south = [[-299, -246.5], [-291.5, -249], [-281, -248], [-278, -225], [-272, -192], [-284, -180], [-293, -178], [-307, -179], [-311, -216], [-300, -226]];
  way('praca-8-de-maio', 'square', 0, sansao, [1131, 1530, 'guess', 'guess: open ground before Santa Cruz, on this side of the brook (Alarcão 2021, p. 165)', { line: south }], [1530, 1770, 'restored', "Largo de Sansão, made when Friar Brás de Braga covered the brook; today's outline"], [1770, null, 'known', `stands; plan of 1873 about Santa Cruz; ${ALVAO}; ${OSM}`]); }
way('caminho-da-ribela', 'lane', 4, [[-292, -184], [-294, -216], [-296, -248]], [900, 1131, 'guess', 'guess: on to the small bridge over the brook']);
way('ponte-da-runa', 'bridge', 4, [[-295.5, -247], [-303, -268]], [900, 1131, 'guess', "guess: the small bridge 'somewhere in today's Praça 8 de Maio' (Alarcão 2021, p. 165) may be as old as the baths by the brook", { site: null }], [1131, 1530, 'restored', "a small bridge 'somewhere in today's Praça 8 de Maio', there till the 16th century (Alarcão 2021, p. 165); its place within the square is a guess", { site: null }]);
way('caminho-de-montarroio', 'lane', 3.5, [[-303, -268], [-298, -286], [-282, -299], [-262.5, -305.3]], [900, 1530, 'guess', 'guess: from the small bridge up to Montarroio']);

// ── the lower town ───────────────────────────────────────────────────────────────────────────────────────────────────────────
low('adro-de-baixo', part(osm('Adro de Baixo'), [-317, 79], [-345, 110]), 1150, `the churchyard of S. Bartolomeu: ${AUG}`, 'lane', 5); low('adro-de-cima', chain([[-314, 88]], osm('Adro de Cima')), 1150, `the churchyard of S. Bartolomeu: ${AUG}`, 'lane', 5);
low('rua-do-sargento-mor', 'Rua do Sargento-Mor', 1200, `the way to the bridge, perhaps the Rua da Ponte of the papers (${AUG} has it a little further south)`);
low('rua-dos-esteireiros', chain(part(osm('Rua dos Esteireiros'), [-352, 93], [-398, 98]), osm('Largo da Sota')), 1250, `the medieval Rua da Sota: ${AUG}`, 'lane', 4);
way('rua-da-sota', 'lane', 6, osm('Rua da Sota'), [1300, 1500, 'guess', 'guess: the strand, the Ribeira of the papers', { width: 5 }], [1500, 1770, 'restored', "today's line, along the bank as it was"], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
low('beco-dos-prazeres', chain([[-319, 80]], osm('Beco dos Prazeres'), [[-346, 64], [-371, 65]]), 1300, `Rua dos Prazeres, then longer, to the Romal: ${AUG}`, 'lane', 3.5);
low('largo-do-romal', [[-372, 49], [-361, 46], [-358, 55], [-346, 51], [-342, 49], [-338, 61], [-343, 64], [-371, 65]], 1300, `the Romal: ${AUG}`, 'square', 0); low('travessa-do-romal', chain(osm('Beco do Romal'), osm('Largo do Romal')), 1300, `the Romal: ${AUG}`, 'lane', 3.5);
low('rua-das-azeiteiras', 'Rua das Azeiteiras', 1300, `Rua de S. Gião: ${AUG}, 14th century`); low('rua-do-poco', chain(osm('Rua do Poço'), []), 1210, `perhaps the Rua dos Peliteiros of the 13th century, then longer: ${AUG}`, 'lane', 4); low('rua-das-ras', chain(osm('Rua das Rãs'), [[-411, 18]]), 1250, `Rua Olho do Lobo: ${AUG}`); low('rua-adelino-veiga', chain([[-330, -21]], osm('Rua Adelino Veiga')), 1210, `Rua dos Tanoeiros: ${AUG}`);
low('rua-eduardo-coelho', chain([[-331, -31]], part(osm('Rua Eduardo Coelho'), [-338, -46], [-362, -146])), 1131, 'the old road north, kept as a street; later Rua dos Sapateiros'); low('rua-das-padeiras', 'Rua das Padeiras', 1300, 'the lower town filled up from the 13th century on (Alarcão 2021)'); low('rua-do-almoxarife', 'Rua do Almoxarife', 1300, 'the lower town filled up from the 13th century on (Alarcão 2021)');
for (const [id, name, from, width] of [['rua-do-corvo', 'Rua do Corvo', 1300], ['rua-da-louca', 'Rua da Louça', 1300], ['rua-da-moeda', 'Rua da Moeda', 1400], ['rua-da-gala', 'Rua da Gala', 1400], ['rua-da-fornalhinha', 'Rua da Fornalhinha', 1400, 4], ['rua-simao-de-evora', 'Rua Simão de Évora', 1500], ['rua-do-paco-do-conde', 'Rua do Paço do Conde', 1400], ['travessa-do-paco-do-conde', chain(osm('Travessa Paço do Conde'), [[-371, -64], [-362, -66]]), 1500, 3], ['travessa-adelino-veiga', 'Travessa Adelino Veiga', 1400, 3], ['rua-velha', 'Rua Velha', 1400, 4], ['travessa-da-rua-velha', 'Travessa da Rua Velha', 1400, 3], ['travessa-das-canivetas', 'Travessa das Canivetas', 1400, 3], ['beco-das-canivetas', 'Beco das Canivetas', 1400, 3], ['beco-de-santa-maria', 'Beco de Santa Maria', 1400, 3], ['beco-da-boa-uniao', 'Beco da Boa União', 1400, 3], ['beco-do-forno', 'Beco do Forno', 1400, 3], ['travessa-dos-gatos', 'Travessa dos Gatos', 1400, 3], ['rua-dos-gatos', 'Rua dos Gatos', 1400, 3]])
  low(id, name, from, 'the lower town filled up from the 13th century on (Alarcão 2021); when this lane was laid out is a guess', 'lane', width ?? null);
low('rua-da-moeda-oeste', [[-445, -163], [-478, -153], [-513, -152]], 1500, `${COSTA}; the runa beside it was covered by Friar Brás de Braga in the 16th century`, 'lane', 5);
way('caminho-da-runa', 'lane', 3.5, [[-294, -238], [-324, -226], [-378, -211], [-433, -195], [-480, -183], [-512, -163], [-542, -145]], [900, 1400, 'guess', 'guess: a path along the brook to the harbour that may have been at its mouth (Alarcão 2021, p. 165)']);
way('caminho-do-porto', 'lane', 4, [[-328, 126], [-352, 120], [-376, 117], [-400, 118]], [900, 1250, 'guess', 'guess: from the road to the landing place below S. Bartolomeu']);

// ── towards the north: Santa Justa, the potters, Rua da Sofia ─────────────────────────────────────────────────────────────────
way('rua-direita', 'lane', null, osm('Rua Direita'), [1131, 1300, 'guess', 'guess: the road from Santa Cruz to Santa Justa, houses only here and there', { kind: 'road', width: 4.5 }], [1300, 1530, 'restored', "the road north through the suburb; today's line", { width: 4.5 }], [1530, 1770, 'restored', "the road north through the suburb; today's line", { width: 4.5 }], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
way('rua-direita-de-fora', 'road', 7, [[-494, -320], [-525, -349], [-565, -384], [-605, -417], [-650, -456], [-690, -490]], [1535, 1845, 'guess', `guess: as on the plan of 1845 and ${COSTA}`], [1845, 1942, 'known', `${BAPTISTA}; ${COSTA}; cut through by Avenida Fernão de Magalhães`]);
way('azinhaga-dos-cordoeiros', 'lane', 4.5, [[-636, -445], [-650, -404], [-690, -365], [-740, -350], [-790, -331], [-812, -320]], [1700, 1845, 'guess', `guess: the ropemakers' way to their harbour, as on ${ALVAO}`], [1845, 1960, 'known', `Porto dos Cordoeiros: ${BAPTISTA}; ${ALVAO}; ${COSTA}`]);
way('azinhaga-do-arnado', 'road', 6, [[-690, -490], [-735, -463], [-785, -436], [-830, -414], [-868, -400]], [1300, 1845, 'guess', `guess: the way to the harbour of the Arnado, as on ${COSTA}`], [1845, 1960, 'known', `${BAPTISTA}; ${COSTA}`]);
way('caminho-de-santa-justa', 'lane', 4.5, [[-690, -490], [-673, -524], [-650, -555], [-619, -598], [-580, -643]], [1700, 1893, 'guess', `guess: as on ${COSTA}`], [1893, 1945, 'known', COSTA]);
way('rua-da-sofia', 'street', null, osm('Rua da Sofia'), [1535, 1770, 'known', "opened in 1535 for the colleges; it stands in its first line and breadth (World Heritage, 2013)"], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
way('rua-da-figueira-da-foz', 'road', null, osm('Rua da Figueira da Foz'), [1535, 1845, 'guess', 'guess: the road to Porto and the north from the end of Rua da Sofia (Fora de Portas)', { width: 6 }], [1845, 1945, 'known', `stands; ${BAPTISTA}; ${OSM}`, { width: 8 }], [1945, null, 'known', `stands; ${OSM}`]);
low('ladeira-de-santa-justa', 'Ladeira de Santa Justa', 1710, 'to the new church of Santa Justa (1710-1724)', 'steps', 6); low('rua-do-carmo', chain(osm('Rua do Carmo', 0)), 1550, 'beside the Colégio do Carmo'); low('rua-nova', 'Rua Nova', 1400, 'the lower town filled up from the 13th century on (Alarcão 2021); its date is a guess'); low('rua-joao-cabreira', 'Rua João Cabreira', 1400, 'the lower town filled up from the 13th century on (Alarcão 2021); its date is a guess', 'lane', 5);
for (const [id, name, from, width] of [['rua-do-arco-do-ivo', 'Rua do Arco do Ivo', 1500], ['rua-do-moreno', 'Rua Moreno', 1500, 4], ['terreiro-do-marmeleiro', 'Terreiro do Marmeleiro', 1500, 5], ['travessa-do-marmeleiro', 'Travessa do Marmeleiro', 1540, 3], ['travessa-da-rua-nova', 'Travessa da Rua Nova', 1540, 3], ['beco-do-fanado', 'Beco do Fanado', 1540, 3], ['beco-de-sao-boaventura', 'Beco de São Boaventura', 1540, 3], ['beco-do-castilho', 'Beco do Castilho', 1540, 3], ['beco-do-bacalhau', 'Beco do Bacalhau', 1540, 3], ['adro-de-santa-justa', 'Adro de Santa Justa', 1150, 5]])
  if (TODAY[name]) low(id, name, from, 'the quarter of the old church of Santa Justa; when this lane was laid out is a guess', 'lane', width ?? null); else console.log('not on the map:', name);
low('terreiro-da-erva', [[-456, -346], [-448, -357], [-435, -364], [-424, -357], [-391, -345], [-409, -328], [-418, -318], [-434, -296], [-446, -303], [-447, -326]], 1724, `round the forsaken old church of Santa Justa; ${COSTA}`, 'square', 0);
const OLARIAS = 'Rua dos Oleiros, written of in 1413 (Campos 2020)';
way('rua-dos-oleiros', 'lane', 5.5, [[-458, -299], [-469, -283], [-479, -265], [-488, -254], [-503, -245], [-513, -234], [-509, -220], [-502, -202], [-496, -190], [-484, -174], [-479, -155]], [1413, 1530, 'restored', `${OLARIAS}; the line of ${ALVAO}`, { width: 4.5 }], [1530, 1845, 'restored', `${OLARIAS}; the line of ${ALVAO}`, { width: 4.5 }], [1845, 1942, 'known', `${ALVAO}; ${COSTA}; under Avenida Fernão de Magalhães now`]);
way('largo-das-olarias', 'square', 0, [[-478, -281], [-456, -262], [-436, -253], [-437, -244], [-458, -241], [-482, -240], [-492, -247], [-484, -263]], [1700, 1845, 'restored', `the potters' open ground: ${ALVAO}; a map of the quarter from the early 19th century`], [1845, 1942, 'known', `${ALVAO}; ${COSTA}`]);
way('travessa-da-rua-da-moeda', 'lane', 6, [[-453, -184], [-448, -163], [-444, -140]], [1600, 1845, 'restored', `the line of ${ALVAO}`, { width: 4.5 }], [1845, 1942, 'known', `${ALVAO}; ${COSTA}`]);
way('azinhaga-dos-oleiros', 'lane', 7, [[-499, -194], [-540, -174], [-562, -169], [-574, -184], [-596, -189], [-640, -178], [-692, -165]], [1413, 1845, 'guess', `guess: the potters' way to their harbour, as on ${ALVAO}`, { width: 4.5 }], [1845, 1942, 'known', `Porto dos Oleiros: ${ALVAO}; ${COSTA}`]);
way('azinhaga-da-pitorra', 'lane', 5, [[-522, -144], [-560, -127], [-600, -112], [-640, -95], [-664, -82]], [1600, 1845, 'guess', `guess: as on ${ALVAO}`], [1845, 1950, 'known', `${ALVAO}; ${COSTA}`]);
way('rua-da-madalena', 'lane', 8, [[-524, -145], [-513, -112], [-503, -83], [-497, -54], [-485, -16], [-477, 6]], [1550, 1845, 'guess', `guess: the edge of the town towards the river fields, as on ${ALVAO}`, { width: 5 }], [1845, 1942, 'known', `${BAPTISTA}; ${ALVAO}; ${COSTA}; under Avenida Fernão de Magalhães now`]);
way('patio-da-inquisicao', 'square', 0, [[-284, -359], [-268, -370], [-251, -343], [-266, -333]], [1548, 1770, 'restored', "the court of the first Colégio das Artes, of the Inquisition from 1566; today's outline"], [1770, null, 'known', `stands; ${COSTA}; ${OSM}`]);
{ const l = osm('Rua Pedro Rocha'), on = chain([[-300, -259], [-282, -264]], l), past = [[-300, -259], [-286.5, -263], [-267.4, -291.7], [-264.4, -301], [-254.8, -325.4]]; way('rua-pedro-da-rocha', 'lane', 7, l, [1548, 1770, 'restored', 'to the first Colégio das Artes; its end by the square a guess, past the guest house of Santa Cruz', { width: 4.5, line: past }], [1770, 1859, 'known', `stands; ${ALVAO}; its end by the square, before the street of 1867, is a guess, past the guest house of Santa Cruz`, { width: 4.5, line: past }], [1859, 1867, 'known', `stands; ${ALVAO}; its end by the square, before the street of 1867, is a guess`, { line: on }], [1867, null, 'known', `stands; ${COSTA}; ${OSM}`]); }

// ── round Santa Cruz and up Montarroio ───────────────────────────────────────────────────────────────────────────────────────
low('rua-de-montarroio', 'Rua de Montarroio', 1150, 'Montarroio belonged to Santa Cruz from the 12th century; the way is a guess before the plan of 1845'); low('beco-de-montarroio', 'Beco de Montarroio', 1500, 'its date is a guess'); low('travessa-de-montarroio', part(osm('Travessa de Montarroio'), [-169, -299], [-105, -383]), 1500, 'its date is a guess'); 
low('rua-martins-de-carvalho', chain(turned(osm('Rua Martins de Carvalho', 1)), turned(osm('Rua Martins de Carvalho', 0))), 1400, 'Rua das Figueirinhas, along Santa Cruz (plan of 1873)', 'lane', 5);
way('rua-da-fonte-nova', 'lane', 6, osm('Rua da Fonte Nova'), [1213, 1845, 'guess', 'guess: the path up the valley of the Ribela to the New Fountain', { width: 4 }], [1845, null, 'known', `stands; ${COSTA}; ${OSM}`]);
way('estrada-de-entre-muros', 'road', 7, [[-4, -338], [22, -336], [45, -325], [61, -310], [74, -294], [86, -277], [98, -263], [112, -256], [150, -248], [200, -231], [240, -205], [276, -179], [306, -144], [335, -108], [349, -84], [353, -58], [348, -20], [344, 30], [345, 74], [350, 106], [357, 140], [368, 165], [392, 188], [428, 207], [445, 222], [455, 249], [456.3, 257.6]], [1600, 1845, 'guess', `guess: between the walls of the gardens of Santa Cruz and the colleges, as on ${ALVAO}`, { width: 4 }], [1845, 1867, 'known', `${BAPTISTA}; ${ALVAO}`], [1867, 1889, 'known', `${BAPTISTA}; ${ALVAO}`]);
way('rua-de-entre-muros', 'street', 9, osm('Rua de Entre Muros'), [1889, null, 'known', `stands, what is left of the old road; ${OSM}`]);
way('rua-de-saragoca', 'road', null, osm('Rua de Saragoça'), [1700, 1860, 'guess', 'guess: Ladeira da Forca of the plan of 1845', { width: 4 }], [1860, null, 'known', `stands; the road to the cemetery of the Conchada, about 1860; ${COSTA}; ${OSM}`]);

// ── roads and old ways about the town ────────────────────────────────────────────────────────────────────────────────────────
{ // from the bridge itself, until the Couraça took its bend of today
  const early = chain([[-310.5, 209.3], [-303, 224], [-290, 234], [-278, 250.5], [-266, 259], [-238, 264]], osm('Rua da Alegria'), [[31, 554]]);
  way('rua-da-alegria', 'lane', null, osm('Rua da Alegria'), [1132, 1500, 'guess', 'guess: the way up the river below the wall', { width: 4, line: early }], [1500, 1517, 'restored', "the old way to the Beira; today's line", { width: 5, line: early }], [1517, 1778, 'restored', "the old way to the Beira, from the bend of the Couraça da Estrela; today's line", { width: 5, line: chain(osm('Rua da Alegria'), [[31, 554]]) }], [1778, 1945, 'known', `stands; ${COSTA}; ${OSM}`, { width: 6.5, line: chain(osm('Rua da Alegria'), [[31, 554]]) }], [1945, null, 'known', `stands; ${OSM}`, { width: 9 }]); }
way('estrada-da-beira', 'road', 10, part(osm('Rua do Brasil'), [31, 554], [1500, 893]), [1500, 1855, 'guess', 'guess: the old way to the Beira where the road of the 19th century runs', { width: 4.5 }], [1855, 1945, 'known', `Estrada da Beira: ${COSTA}; ${OSM}`], [1945, null, 'known', `stands, Rua do Brasil; ${OSM}`, { kind: 'street', width: 15, line: osm('Rua do Brasil') }]);
way('estrada-da-beira-cais', 'road', 9, [[-326, 208], [-314, 232], [-280, 268], [-224, 322], [-62, 472], [31, 554]], [1855, 1888, 'known', `Estrada da Beira: ${COSTA}`]);
way('estrada-de-santana', 'road', 6, chain([[464, 256], [494, 264]], part(osm('Rua da Infantaria 23'), [496, 286], [656, 345]), [[686, 322], [722, 294], [738, 290], [788, 275], [871, 248], [952, 263]]), [1180, 1845, 'guess', 'guess: the way along the ridge past Santana to Celas and Olivais', { width: 4.5 }], [1845, null, 'known', `stands; ${BAPTISTA}; ${OSM}`]);
const LOPES = 'town plan of 1934, 1:1000, sheet 11 (José Baptista Lopes)', WINDING = chain([[292, -237], [298, -252], [291, -270], [341, -304]], turned(osm('Rua Dom Manuel de Bastos Pina')), part(osm('Rua António José de Almeida'), [503, -404], [1017, -484]), [[1052, -497], [1076, -521]]);
way('caminho-do-vale', 'lane', 3.5, [[98, -256], [112, -256], [150, -248], [200, -231], [240, -205], [262, -190], [276, -179]], [1213, 1600, 'guess', "guess: the way up the valley of the Ribela to Celas, where the 'Entre-Muros' ran later"]);
way('caminho-de-celas-baixo', 'lane', 4, [[292, -237], [286, -222], [281, -200], [276, -179]], [1213, 1889, 'guess', `guess: how the road from Celas went on over the brook; ${ALVAO} shows it as far as the brook`]);
way('estrada-de-celas', 'road', 5, WINDING, [1213, 1860, 'guess', `guess: up from the valley of the Ribela to the convent of Celas (1221): the winding road of the ${LOPES}, older than the straight streets round it`, { width: 4 }], [1860, 1915, 'restored', `its lower end: ${ALVAO}; the rest: ${LOPES}`]);
way('largo-da-cruz-de-celas', 'street', 14, [[1017, -484], [1052, -497], [1076, -521]], [1915, null, 'known', `stands; ${LOPES}; ${OSM}`]);
// Off Goullart, 26.12.2026 (review/big-check-2026-12-26); in data/streets.json their ids carry the year, and estrada-de-celas is split at 1889 there.
way('quinta-upper-road', 'road', 4, [[-16, -490], [22, -477], [46, -473], [130, -470], [148, -464], [176, -452], [250, -444], [293, -443], [320, -435], [345, -432], [388, -441], [405, -438], [417, -424], [432, -411], [457, -409], [480, -401], [503.1, -404.2]], [1860, 1889, 'known', "survey of the town of 1873-74 (Goullard; sites/coimbra-timeline/library/owner-2026-12-25/goullart-1873), good to some 2 to 5 m: the upper road through the close of Santa Cruz; since when is a guess"]);
way('quinta-lower-road', 'road', 4, [[-5.5, -346.1], [8, -359], [30, -364], [58, -374], [100, -370], [150, -364], [225, -357], [255, -353], [300, -327], [330, -312], [340.8, -313.5]], [1860, 1889, 'known', "survey of the town of 1873-74 (Goullard; sites/coimbra-timeline/library/owner-2026-12-25/goullart-1873), good to some 2 to 5 m: the lower road through the close of Santa Cruz; since when is a guess"]);
way('quinta-cross-lane', 'lane', 3, [[288, -443], [276, -424], [274, -392], [290, -358], [306, -324]], [1860, 1889, 'known', "survey of the town of 1873-74 (Goullard; sites/coimbra-timeline/library/owner-2026-12-25/goullart-1873), good to some 2 to 5 m: the lane between the two roads through the close of Santa Cruz; since when is a guess"]);
way('quinta-entrada', 'road', 3.5, [[344.1, 35.5], [365, 35.5], [385, 34], [397, 30], [409, 20], [458, 1], [507, -18], [534, -28.5], [548, -37.4], [553, -44.3], [558.1, -45.2]],
  [1600, 1736, 'guess', "Approach from Entre-Muros south of the prior's house, projected back from Baptista 1845. Exact start date, end and width conjectural.", { line: [[344.1, 35.5], [365, 35.5], [385, 34]] }],
  [1736, 1889, 'guess', "Estate drive south of the prior's house towards the Sereia forecourt. Baptista 1845, Goullart 1873-74, Alvão (portugal-591). Entrance on Entre-Muros in the petition of 18 Feb 1884. Width, finish, approach to the steps and start date conjectural."]);
way('azinhaga-do-carmo-north', 'lane', 4, [[-284.4, -477.7], [-289, -505], [-291, -524], [-286, -540], [-279, -552], [-262, -580], [-250, -600]], [1700, 1889, 'known', "survey of the town of 1873-74 (Goullard; sites/coimbra-timeline/library/owner-2026-12-25/goullart-1873), good to some 2 to 5 m: the lane goes on north between the garden walls; before that plan a guess"]);
way('caminho-de-montes-claros', 'lane', 5, [[-170, -560], [-110, -536], [-62, -503], [-16, -490], [30, -492], [86, -500], [160, -494]], [1845, 1910, 'known', ALVAO]);
way('caminho-de-celas-norte', 'lane', 5, [[1003, -497], [985, -545], [972, -590], [955, -622], [935, -655], [925, -690], [918, -720], [920, -750], [910, -790]], [1700, 1900, 'guess', `guess: a country lane as on the ${LOPES}`], [1900, 1965, 'known', LOPES]);
way('caminho-dos-olivais', 'road', 5, osm('Rua Bernardo Albuquerque'), [1217, 1900, 'guess', "guess: through Celas to the friars of Santo António dos Olivais (1217); today's street", { width: 4.5 }], [1900, null, 'known', `stands; ${LOPES}; ${OSM}`, { kind: 'street', width: 9 }]);
for (const [id, name, width] of [['rua-das-parreiras', 'Rua das Parreiras', 5], ['rua-manso-preto', 'Rua Manso Preto', 4], ['rua-da-barbeira', 'Rua da Barbeira', 4]]) way(id, 'lane', width, osm(name, id === 'rua-das-parreiras' ? 1 : 0), [1500, 1900, 'guess', "guess: the lanes of the village by the convent; today's line", { width: 3.5 }], [1900, null, 'known', `stands; ${LOPES}; ${OSM}`]);
way('ladeira-do-seminario', 'road', 6, osm('Ladeira do Seminário'), [1755, 1893, 'restored', 'past the Seminary (1748-1765); its line of 1893'], [1893, null, 'known', `stands; ${COSTA}; ${OSM}`]);
way('alameda-do-jardim-botanico', 'road', 9, osm('Alameda Júlio Henriques'), [1790, 1893, 'restored', `beside the Botanic Garden (1772 on); ${COSTA}`], [1893, null, 'known', `stands; ${COSTA}; ${OSM}`]);

// ── the river front ──────────────────────────────────────────────────────────────────────────────────────────────────────────
{ // (up to the end of the bridge of its time, for the bridges did not end in one place)
  const toll = [[-350, 201], [-345, 191], [-333, 184], [-309, 179], [-302, 194], [-301, 207], [-318, 213], [-338, 212], [-345, 209]], city = [[-317, 162], [-306, 176], [-300, 190], [-300, 218], [-294, 232]];
  way('largo-da-portagem', 'square', 0, [[-357, 185], ...city, [-308, 246], [-333, 252], [-349, 241], [-344, 226], [-352, 207]], [1132, 1400, 'guess', 'guess: the toll place at the head of the bridge, as on the map of 1772-1800, as far as the bank then reached', { line: [[-338, 184.5], [-331, 183], [-309, 179], [-302, 194], [-301, 207], [-318, 212], [-324, 208], [-327, 200], [-333, 192]] }], [1400, 1770, 'guess', 'guess: the toll place at the head of the bridge, as on the map of 1772-1800', { line: toll }], [1770, 1875, 'restored', 'map of the way from the Portagem to the chapel of S. António da Estrela, 1772-1800 (scale in palms), laid by eye, some 10 m off', { line: toll }], [1875, 1954, 'known', `laid out with the iron bridge and the quay from 1875 on (Calmeiro 2024); ${COSTA}; ${OSM}`, { line: [[-357, 185], ...city, [-319, 240], [-338, 228], [-350, 223], [-359, 215], [-352, 207]] }], [1954, null, 'known', `stands; ${OSM}`]); }
way('passeio-do-cais', 'road', 11, [[-350, 211], [-378, 190], [-420, 158], [-470, 116], [-510, 80], [-553, 46], [-600, 3], [-632, -42], [-658, -80], [-684, -118]], [1840, 1888, 'known', `Passeio do Cais and Cais das Ameias: ${BAPTISTA}; ${ALVAO}`]);
way('avenida-emidio-navarro', 'street', 20, chain([[-321, 238]], turned(osm('Avenida Emídio Navarro', 1))), [1888, null, 'known', `stands; the avenue along the quay, from 1888; ${COSTA}; ${OSM}`]);
way('avenida-emidio-navarro-oeste', 'street', 16, chain([[-345, 212]], osm('Avenida Emídio Navarro', 3)), [1888, null, 'known', `stands; the quay as far as the station of 1885; ${COSTA}; ${OSM}`]);
way('largo-das-ameias', 'square', 0, [[-476, 3], [-470, 22], [-505, 42], [-532, 58], [-562, 46], [-526, 25], [-518, 18]], [1840, 1885, 'known', `Cais das Ameias, an open place with trees: ${BAPTISTA}; ${ALVAO}`], [1885, null, 'known', `stands; before the town station of 1885; ${COSTA}; ${OSM}`]);
const LINE = [[-346, 205], [-390, 265], [-509, 428]], BRIDGE = 'its place: the iron bridge on the Baedeker plan of 1901 and on Costa 1893, which stood on the old piers';
way('ponte-romana', 'bridge', 6, LINE, [1, 1131, 'restored', `its piers were found under the later ones (Alarcão 2012, after Lopes 2017, p. 29); ${BRIDGE}, ±15 m`]);
way('ponte-afonsina', 'bridge', 6, LINE, [1131, 1513, 'restored', `begun in 1131 (Mota 2019, p. 7, after Alarcão 2012) or 1132 (Lopes 2017, p. 29) on the Roman footings; ${BRIDGE}, ±15 m`]);
way('ponte-manuelina', 'bridge', 6.2, LINE, [1513, 1874, 'restored', `ordered in 1511, finished in 1513, 6.16 m wide (Lopes 2017, p. 29); pulled down in 1873, so that year still shows it; ${BRIDGE}, ±15 m; a map of 1772-1800 has its head within 18 m of here`]);
way('ponte-de-ferro', 'bridge', 7.5, [[-355, 218], [-484, 393]], [1875, 1954, 'known', `opened in 1875, taken down after the new one was opened in 1954; ${COSTA}; Baedeker 1901; ±8 m`]);
way('ponte-de-santa-clara', 'bridge', 18, chain([[-341, 246]], turned(osm('Ponte de Santa Clara'))), [1954, null, 'known', `opened on 30 October 1954 (Lopes 2017); a roadway of 12 m and two footways of 3 m; ${OSM}`]);
way('ponte-acude', 'bridge', 22, chain(osm('Ponte do Açude'), [[-1320, -636]]), [1981, null, 'known', `opened in 1981 with the weir (Lopes 2017); ${OSM}`]);
way('ponte-rainha-santa-isabel', 'bridge', 30, [[314, 1818], [-46, 1831]], [2004, null, 'known', `opened in 2004 (Lopes 2017); ${OSM}`]);
{ const line = [[222, 1093], [150, 1118], [84, 1148], [6, 1174]]; way('ponte-pedro-e-ines', 'bridge', 4, line, [2006, null, 'known', 'opened in November 2006 (Mota 2019, p. 9); its line read off the map of paths']); }

// ── the 19th and 20th centuries ──────────────────────────────────────────────────────────────────────────────────────────────
const LOUREIRO = 'the quarter of Santa Cruz, planned by Adolfo Loureiro in 1885 (Calmeiro 2024)';
way('rua-olimpio-nicolau-rui-fernandes', 'street', 11, osm('Rua Olímpio Nicolau Rui Fernandes'), [1867, 1889, 'known', `beside the market of 1867; ${ALVAO}; ${COSTA}; its end by the Entre-Muros is a guess`, { line: chain([[112, -257], [119, -270]], osm('Rua Olímpio Nicolau Rui Fernandes')) }], [1889, null, 'known', `stands; beside the market of 1867; ${ALVAO}; ${COSTA}; ${OSM}`]);
way('avenida-sa-da-bandeira-sul', 'street', 13, osm('Avenida Sá da Bandeira', 0), [1889, null, 'known', `stands; the avenue 50 m wide with a garden along its middle, from 1889; ${LOUREIRO}; ${OSM}`]);
way('avenida-sa-da-bandeira-norte', 'street', 13, osm('Avenida Sá da Bandeira', 1), [1889, null, 'known', `stands; the avenue 50 m wide with a garden along its middle, from 1889; ${LOUREIRO}; ${OSM}`]);
way('praca-da-republica', 'square', 0, [[466, -98], [545, -93], [562, -72], [557, -18], [546, -3], [512, 4], [488, -1], [470, -16], [462, -40]], [1893, 2021, 'known', `stands; ${LOUREIRO}; ${OSM}`]);
way('praca-da-republica-hoje', 'square', 0, [[533.9,-79.2],[538.6,-77],[541.9,-74.4],[544.9,-70.7],[547.1,-65.8],[547.9,-61.7],[546.9,-44.5],[545.5,-26.8],[543.8,-22],[540.3,-17.4],[536.9,-14.6],[533,-12.7],[529.2,-11.6],[523.9,-11.4],[494.4,-14],[489.3,-15.6],[485.6,-17.9],[481.7,-21.9],[477.6,-30.1],[474.3,-35.9],[475.3,-49.1],[477.2,-70.6],[478.2,-83.2],[526.8,-80.1]], [2021, null, 'known', 'Pedestrian island, © OpenStreetMap contributors way 110695628, CMC orthophotos 2021 and 2024. Date of observation.']);
way('praca-da-republica-faixa', 'street', 20, [[464.4,-36.2],[467.4,-33.1],[470.9,-26.2],[474.4,-18.9],[479,-13.4],[484.2,-9.7],[491.6,-7],[512.3,-5.2],[529.2,-4.7],[534.4,-5.6],[539.5,-8.1],[543.2,-10.4],[546,-13.4],[549.5,-19],[551.3,-23.8],[552.3,-28],[553.5,-44.3],[554.9,-68.3],[554.2,-72.7],[550.6,-79.8],[546.9,-83.4],[541.8,-86.5],[534.6,-89.1],[527.5,-89.5],[520.4,-90],[483.7,-92.5],[475,-93],[470.3,-93.7]], [2021, null, 'known', 'Carriageway from Sá da Bandeira around the Sereia side, © OpenStreetMap contributors ways 778753759, 121623255, 345361601, 544182670, 544182669, 345410789, 1558284112. Width estimated from CMC 2021 and 2024, including the transit corridor.']);
for (const [id, name, from, width] of [['rua-alexandre-herculano', 'Rua Alexandre Herculano', 1895], ['rua-castro-matoso', 'Rua Castro Matoso', 1900], ['rua-venancio-rodrigues', 'Rua Venâncio Rodrigues', 1905], ['rua-de-tomar', 'Rua de Tomar', 1905], ['rua-oliveira-matos', 'Rua Oliveira Matos', 1905], ['rua-lourenco-de-almeida-azevedo', 'Rua Lourenço de Almeida Azevedo', 1895], ['rua-antero-de-quental', 'Rua Antero de Quental', 1905], ['rua-almeida-garrett', 'Rua Almeida Garrett', 1905, 12], ['rua-tenente-valadim', 'Rua Tenente Valadim', 1900], ['rua-da-manutencao-militar', 'Rua da Manutenção Militar', 1900]])
  way(id, 'street', width ?? (osm(name).width || 12), osm(name), [from, null, 'known', `stands; ${LOUREIRO}; the year is a guess; ${OSM}`]);
/** Streets outside the old plans, on the ground by 1934: that they were there by then is a guess from the growth of the town as Calmeiro 2024 tells it. */
for (const [id, name, from, kind = 'street'] of [
  ['rua-antonio-jose-de-almeida', 'Rua António José de Almeida', 1915], ['rua-doutor-antonio-jose-de-almeida', 'Rua Doutor António José de Almeida', 1915], ['rua-antonio-vasconcelos', 'Rua António Vasconcelos', 1915], ['avenida-dias-da-silva', 'Avenida Dias da Silva', 1910], ['avenida-marnoco-e-sousa', 'Avenida Marnoco e Sousa', 1925], ['rua-do-penedo-da-saudade', 'Rua do Penedo da Saudade', 1920], ['rua-dos-combatentes', 'Rua dos Combatentes da Grande Guerra', 1928],
  ['rua-de-santa-teresa', 'Rua de Santa Teresa', 1910], ['rua-augusto-rocha', 'Rua Augusto Rocha', 1925], ['avenida-afonso-henriques', 'Avenida Afonso Henriques', 1932], ['rua-tenente-campos-rego', 'Rua Tenente Campos Rego', 1930], ['rua-gomes-freire', 'Rua Gomes Freire', 1920], ['rua-sa-de-miranda', 'Rua Sá de Miranda', 1925], ['rua-augusta', 'Rua Augusta', 1925], ['rua-pinheiro-chagas', 'Rua Pinheiro Chagas', 1928], ['rua-doutor-henriques-seco', 'Rua Doutor Henriques Seco', 1928], ['rua-pedro-monteiro', 'Rua Pedro Monteiro', 1925], ['rua-bernardim-ribeiro', 'Rua Bernardim Ribeiro', 1930], ['rua-gil-vicente', 'Rua Gil Vicente', 1930], ['rua-luis-de-camoes', 'Rua Luís de Camões', 1932],
  ['rua-guerra-junqueiro', 'Rua Guerra Junqueiro', 1928], ['rua-de-aveiro', 'Rua de Aveiro', 1900], ['rua-infante-dom-henrique', 'Rua Infante Dom Henrique', 1920], ['alameda-da-conchada', 'Alameda da Conchada', 1900, 'road'], ['rua-doutor-dias-ferreira', 'Rua Doutor Dias Ferreira', 1925], ['rua-dom-manuel-de-bastos-pina', 'Rua Dom Manuel de Bastos Pina', 1925], ['azinhaga-do-carmo', 'Azinhaga do Carmo', 1700, 'lane'],
  ['rua-da-feitoria-dos-linhos', 'Rua da Feitoria dos Linhos', 1880, 'lane'], ['calcada-de-santa-isabel', 'Calçada de Santa Isabel', 1649, 'road'], ['rua-rosa-falcao', 'Rua Rosa Falcão', 1930], ['rua-machado-de-castro', 'Rua Machado de Castro', 1930], ['ladeira-das-alpenduradas', 'Ladeira das Alpenduradas', 1850, 'road'], ['ladeira-do-cidral', 'Ladeira do Cidral', 1850, 'road'], ['estrada-de-coselhas', 'Estrada de Coselhas', 1700, 'road'],
]) {
  const wide = Math.min(14, osm(name).width || { street: 11, road: 7, lane: 5 }[kind]), note = `stands; ${OSM}; the year is a guess after the growth of the town in Calmeiro 2024`;
  const more = { 'calcada-de-santa-isabel': [null, [[-804, 669], [-777, 653]]], 'rua-doutor-antonio-jose-de-almeida': [[[-222, -580]]], 'alameda-da-conchada': [[[-223, -582], [-238, -603]]] }[id] ?? []; // (steps today's map leaves out)
  way(id, kind, wide, chain(more[0] ?? [], osm(name), more[1] ?? []), ...(from < 1900 ? [[from, 1945, 'restored', note, { width: Math.min(wide, kind === 'lane' ? 5 : 6) }], [1945, null, 'known', `stands; ${OSM}`]] : [[from, null, 'known', note]]));
}
way('avenida-joao-das-regras', 'street', 12, chain([[-464, 420]], osm('Avenida João das Regras', 1), turned(osm('Avenida João das Regras', 0))), [1860, 1954, 'restored', `the road from the bridge to Santa Clara; ${OSM}`, { kind: 'road', width: 8, line: chain([[-484, 393], [-509, 428], [-533, 516], [-568, 549]], turned(osm('Avenida João das Regras', 0))) }], [1954, null, 'known', `stands; ${OSM}`]);
way('rua-de-santa-clara-velha', 'lane', 6, chain([[-746, 653]], osm('Rua António Augusto Gonçalves')), [1286, 1860, 'guess', "guess: the way past the convent of Santa Clara (1286) and on up the river; today's line", { width: 4.5 }], [1860, null, 'known', `stands; ${OSM}; its date is a guess`]);
way('rua-volta-das-calcadas-1860', 'road', 5, chain([[-777, 653], [-804, 669], [-832.1, 686.6], [-837.2, 709.4], [-853.1, 830.3], [-863.6, 892.7], [-866.8, 942.4]], turned(osm('Rua Volta das Calçadas de Baixo')), turned(osm('Rua Volta das Calçadas de Cima'))), [1860, 1955, 'known', `the old road to Lisbon; its first piece as the plan of 1932-34 has it (J. Baptista Lopes, in de Groer 1938), where Rua Carlos Alberto Pinto de Abreu runs now; ${OSM}`]);
way('rua-volta-das-calcadas', 'road', 5, chain(turned(osm('Rua Volta das Calçadas de Baixo')), turned(osm('Rua Volta das Calçadas de Cima'))), [1955, null, 'known', `stands; the old road to Lisbon; ${OSM}`]);

// ── today, all the rest within a mile: laid out after 1934 as far as we know ─────────────────────────────────────────────────
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), NEAR = 1150, FAR_OFF = 1900, taken = new Set(out.map((s) => s.id));
for (const name of ['Praça 8 de Maio', 'Largo da Sé Velha', 'Largo da Portagem', 'Largo Dom Dinis', 'Largo da Feira dos Estudantes', 'Praça da República', 'Praça do Comércio', 'Rua dos Oleiros', 'Rua do Arnado']) used.add(name); // the squares have outlines above
const SPECIAL = { 'Avenida Fernão de Magalhães': [1942, 22], 'Avenida Dom Sesnando Davides': [2023, 14], 'Avenida Cidade Aeminium': [1960, 14], 'Avenida da Lousã': [1960, 14], 'Avenida Inês de Castro': [1960, 14], 'Avenida de Conímbriga': [1960, 14], 'Avenida da Guarda Inglesa': [1960, 14], 'Avenida Calouste Gulbenkian': [1960, 16], 'Rua Infanta Dona Maria': [1950, 14] };
for (const [name, pieces] of Object.entries(TODAY)) {
  if (used.has(name) || /Ponte|Viaduto|Rotunda|Elevador|Via Latina|Circular|Pátio/.test(name)) continue;
  const big = /^Avenida|^Alameda/.test(name), [from, wide] = SPECIAL[name] ?? [1955, 0]; let n = 0;
  for (const [width, ...flat] of pieces) {
    const line = []; for (let k = 0; k < flat.length; k += 2) line.push([flat[k], flat[k + 1]]);
    const long = line.reduce((s, p, i) => s + (i ? far(p, line[i - 1]) : 0), 0), off = Math.min(...line.map((p) => Math.hypot(...p))), kind = /^Escada/.test(name) ? 'steps' : /^(Beco|Travessa|Azinhaga|Caminho)/.test(name) ? 'lane' : /^Estrada/.test(name) ? 'road' : 'street';
    if (off > (big || long > 350 ? FAR_OFF : NEAR) || long < (n ? 45 : 22) || Math.max(...line.map((p) => Math.hypot(...p))) > 2300) continue;
    let id = slug(name); if (n) id += `-${n + 1}`; if (taken.has(id)) id += '-hoje'; taken.add(id); n++;
    way(id, kind, wide || Math.min(big ? 18 : 13, Math.max(3, width || { steps: 3, lane: 5, road: 7, street: big ? 14 : 9 }[kind])), line, [from, null, 'known', `stands; ${OSM}; not on the plans up to 1934 that we have, the year is a guess`]);
  }
}

// ── over the brook ───────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Where a way comes to the open brook it ends, a small bridge takes over, and the way goes on: so nothing is paved over water. */
const meet = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], k = r[0] * q[1] - r[1] * q[0], t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k; return k && t >= 0 && t < 1 && u >= 0 && u < 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null; };
for (const s of out.splice(0)) {
  const at = s.kind === 'square' || s.kind === 'bridge' ? [] : s.line.slice(1).flatMap((b, i) => RUNA.slice(1).map((d, k) => meet(s.line[i], b, RUNA[k], d)).filter((p) => p && s.from < covered(p[0])));
  if (at.length > 1) throw new Error(`${s.id}: meets the brook ${at.length} times`); if (!at.length) { out.push(s); continue; }
  if (!(s.to <= covered(at[0][0]))) throw new Error(`${s.id}: crosses the brook, end its span in ${covered(at[0][0])}`);
  const step = (way) => { let left = 12, i = 0; const l = [at[0], ...way]; while (i + 2 < l.length && far(l[i], l[i + 1]) < left) left -= far(l[i], l[++i]); const [p, q] = [l[i], l[i + 1]], t = Math.min(1, left / far(p, q)); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
  let i = 0; while (part(s.line, s.line[0], at[0]).length > i + 1) i++;
  const before = part(s.line, s.line[0], at[0]).slice(0, -1).reverse(), after = part(s.line, at[0], s.line.at(-1)).slice(1), p = step(before), q = step(after), round = (l) => l.map((v) => v.map(one));
  out.push({ ...s, line: round(part(s.line, s.line[0], p)) }, { ...s, id: `${s.id}-alem`, line: round(part(s.line, q, s.line.at(-1))) },
    { ...s, id: `${s.id}-ponte`, trust: 'guess', source: "guess: where the way met the open brook there was a small bridge or a ford; only the one in today's Praça 8 de Maio is written of (Alarcão 2021, p. 165)", kind: 'bridge', width: Math.min(5, s.width), line: round([p, at[0], q]) });
}

// ── to the next street ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Today's map leaves the last steps of a street out where it opens on another, and the old ones were traced piece by piece: an end that stops short of a way
 * of its own time by a few metres goes on to it, unless that lies behind it. (Looked at on the plan of about 1880: all such gaps in the lower town are open ground.) */
const SHOTS = [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026], REACH = 14.2, standsIn = (s, y) => s.from <= y && (s.to === undefined || y < s.to), within = (r, [x, z]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
/** The nearest place of a way to a point, and how far its edge is from there. */
function edgeOf(o, p) {
  const line = o.kind === 'square' ? [...o.line, o.line[0]] : o.line; if (o.kind === 'square' && within(o.line, p)) return { gap: 0, at: p };
  let gap = Infinity, at = p; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), q = [a[0] + dx * t, a[1] + dz * t], d = far(p, q) - o.width / 2; if (d < gap) { gap = d; at = q; } }
  return { gap, at };
}
{ const before = out.map((s) => ({ ...s })); let n = 0;
  out.forEach((s, k) => {
    if (s.kind === 'square' || s.kind === 'bridge') return;
    for (const end of [0, 1]) {
      const l = end ? s.line : [...s.line].reverse(), p = l.at(-1), from = l.at(-2), ahead = ({ at }) => { const v = [at[0] - p[0], at[1] - p[1]]; return ((p[0] - from[0]) * v[0] + (p[1] - from[1]) * v[1]) / (far(p, from) * Math.hypot(...v) || 1) >= -0.2; };
      const wish = SHOTS.filter((y) => standsIn(s, y)).map((y) => before.reduce((best, o, i) => { if (i === k || !standsIn(o, y)) return best; const e = edgeOf(o, p); return e.gap < best.gap ? { ...e, o } : best; }, { gap: Infinity })).find((e) => e.gap > 0.3 && e.gap <= REACH && ahead(e));
      if (!wish) continue;
      const v = [wish.at[0] - p[0], wish.at[1] - p[1]], d = Math.hypot(...v);
      const go = (d + (wish.o.kind === 'square' ? 1 : 0)) / d; l.push([p[0] + v[0] * go, p[1] + v[1] * go].map(one)); s.line = end ? l : l.reverse(); n++;
    }
  });
  console.log(`${n} ends led on to the next street`); }

if (unmeasured.length) throw new Error(`how wide? ${unmeasured.join(', ')}`);
const seen = new Set(); for (const s of out) { if (seen.has(s.id)) throw new Error(`twice: ${s.id}`); seen.add(s.id); if (s.to !== undefined && s.to <= s.from) throw new Error(`${s.id}: ${s.from}-${s.to}`); if (s.line.length < 2 || s.line.flat().some((v) => !Number.isFinite(v))) throw new Error(`${s.id}: its line`); }
writeFileSync(new URL('../../../data/streets.json', import.meta.url), `[\n${out.map((s) => JSON.stringify(s)).join(',\n')}\n]\n`);
for (const y of [100, 1000, 1185, 1500, 1660, 1777, 1873, 1934, 2026]) { const now = out.filter((s) => s.from <= y && (s.to === undefined || y < s.to)), n = (t) => now.filter((s) => s.trust === t).length; console.log(y, now.length, `known ${n('known')}, restored ${n('restored')}, guess ${n('guess')}`); }
