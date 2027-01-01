import { readOutlines } from '../../../../scripts/town/outlines.mjs'; import { outlineSeed } from '../../../../scripts/town/plots.mjs'; import { writeFileSync } from 'node:fs';
writeFileSync('tmp/y1960/p32/seeds.json', JSON.stringify(readOutlines().map(o => outlineSeed(o.m))));
