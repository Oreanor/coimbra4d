import type { Town } from '../city.ts';

/** The saints of Colégio Novo: one in each gable, two on the arch of the Porta Nova. A bishop with mitre and staff stands in the west gable (photograph
 * of 1973, gaps1-95), Saint Augustine; in the east one a canon in a flat cap holding something out (photographs of 2007 and 2022), who he is and his book
 * are a guess. The arch had Theotonius to the south and Augustine to the north (A. de Vasconcelos); no picture shows them near, they are cast from the same
 * two. Feet in the frame of each host, m; turn: where a figure looks, from the host's own front, degrees. See dossiers/novo-brief.md. */
export const novoGroups: Record<string, { host: string; cast: string; feet: [number, number, number]; turn: number; /** the cast is carved at 1 : size */ size: number }> = {
  'novo-augustine': { host: 'colegio-novo', cast: 'bishop', feet: [-21.126, 15.415, -7.672], turn: -90.96, size: 1.02 },
  'novo-canon': { host: 'colegio-novo', cast: 'canon', feet: [20.422, 15.42, -7.158], turn: 89.29, size: 1.07 },
  'novo-arch-theotonius': { host: 'colegio-novo-arch', cast: 'canon', feet: [0, 5.975, -.15], turn: 0, size: .56 },
  'novo-arch-augustine': { host: 'colegio-novo-arch', cast: 'bishop', feet: [0, 5.975, -3.25], turn: 180, size: .53 },
};

export function novoSites(town: Town) {
  for (const [id, { host: of }] of Object.entries(novoGroups)) {
    const host = town.monuments.find(it => it.id === of);
    if (host) town.monuments.push({
      id, kind: 'novoFigures', site: host.site, from: host.from, to: host.to, model: 'fine', trust: 'restored', floor: host.floor, floorFrom: host.id,
      at: [...host.at], turn: host.turn, size: [...host.size], look: { pad: false, open: true },
      source: 'Carved after the photograph of 1973 (Almeida and others 2012; library gaps1-95), the one of 2007 in the book on the tiles of the colleges, PDF page 479, and the street panorama of 2022 (Google Street View); the saints of the arch after A. de Vasconcelos, their looks a guess, see dossiers/novo-brief.md',
    });
  }
}
