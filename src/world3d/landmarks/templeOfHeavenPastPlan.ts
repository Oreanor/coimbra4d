import type { PastLook } from './past.ts';
import {
  CIRCULAR_MOUND_ENTRY, IMPERIAL_VAULT_ENTRY, TEMPLE_OF_HEAVEN_ENTRY, circularMoundSolids, imperialVaultSolids,
  type Climb, type RoundRoof, type Tiers,
} from './templeOfHeavenPlan.ts';

// The Temple of Heaven about 1600, late in the Ming, in the frames of today's three landmarks
// (templeOfHeavenPlan): the Hall of 1545 under roofs of three colours, the altar of 1530 of two tiers
// in blue glaze, the first round Vault under two green roofs. The great rebuilding came in 1749 to 1752.

/** The altar: 7 and 12 zhang across, each tier 8.1 chi high, a chi of 0.318 m. */
export const MOUND_1600: Tiers = { r: [19.1, 11.13], top: [2.58, 5.15], ground: 1, foot: -7 };
export const MOUND_1600_CLIMBS: readonly Climb[] = [{ way: 0, side: 0, half: 2, low: 0 }, { way: 1, side: 0, half: 1.9, low: 1.1 }, { way: 2, side: 0, half: 1.9, low: 0.7 }, { way: 3, side: 0, half: 1.9, low: -2 }];
export const MOUND_1600_RUN = 4.4;

/** The Vault under two roofs, on today's base and walls. */
export const VAULT_1600 = {
  head: 7.2, top: 20,
  roofs: [{ r: 10.1, y: 8.3, inner: 6.2, top: 11.1, sag: 0.34, wall: 7.8, plate: 8.7 }, { r: 8.1, y: 12.6, inner: 0.8, top: 17.7, sag: 0.4, wall: 5.9, plate: 13 }] as readonly RoundRoof[],
} as const;

const RITES = 'zh.wikisource.org, 欽定日下舊聞考, 卷57, quoting the Jiajing code of rites: the altar of two tiers, the upper 7 zhang across, the lower 2.5 zhang wider all round, each 8.1 chi high, nine steps on four sides (the southern flight wider), floor and foot of glazed brick, glazed rails, "ordered blue"; 明史, 卷47 (zh.wikisource.org) also has two tiers and white marble at the edges. Newer articles speak of three tiers; the code is followed';
export const TEMPLE_OF_HEAVEN_PAST: PastLook[] = [{
  of: 'temple_of_heaven', year: 1600, about: true,
  shows: [{
    ...TEMPLE_OF_HEAVEN_ENTRY, id: 'temple_of_heaven@1600', name: 'Храм Неба: зал под трёхцветной крышей',
    sourceRefs: [
      'News of the temple\'s museum (news.bjd.com.cn/2023/08/24/10540919.shtml; rujiazg.com/article/26069): the hall of 1545, round, three roofs, blue above, yellow in the middle, green below, made all blue in 1751; size and form as today\'s, which repeats it after the fire of 1889',
      'Guess: green tiles on the court\'s gate, halls and walls; one article says that gates, halls and copings were changed to blue in 1752, not from which colour. The rest as today, see templeOfHeavenPlan',
    ],
  }, {
    ...IMPERIAL_VAULT_ENTRY, id: 'temple_of_heaven@1600-vault', part: undefined, name: 'Храм Неба: прежний Зал Небесного свода',
    sourceRefs: [
      'Articles found by search (sohu.com/a/813769253_121124392 and others): the Vault of 1530, called 皇穹宇 from 1538, stood round under two eaves and green tiles until it was rebuilt under one blue roof in 1752',
      'Guesses: the heights of the two roofs, today\'s base, side halls, gates and echo wall under green tiles',
    ],
    collider: imperialVaultSolids(VAULT_1600.roofs[0].plate, VAULT_1600.roofs),
  }, {
    ...CIRCULAR_MOUND_ENTRY, id: 'temple_of_heaven@1600-mound', part: undefined, name: 'Храм Неба: синий алтарь',
    sourceRefs: [RITES, 'The two walls and the marble gates as today\'s, a guess: the code puts the walls 15 zhang apart'],
    collider: circularMoundSolids(MOUND_1600, MOUND_1600_CLIMBS, MOUND_1600_RUN),
  }],
}];
