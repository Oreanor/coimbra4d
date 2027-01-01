// The photograph of 2025 from the library, laid out for reading: squares of 925 m, half a metre to a point, three bytes each.
//   node scripts/town/orthoCache.mjs      only what is not there yet; npm run houses does it by itself
// Square ij begins 1850 m west and north of the origin plus 925 m times i and j. Direção-Geral do Território, CC BY 4.0.
import { existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { ORTHO } from './houseStamp.mjs';

const FROM = ['orthophotos/today26-dgt-ortos', 'orthophotos/step5-dgt-ortos', 'images/today26-dgt-ortos'].map(f => 'library/coimbra/' + f);

export async function fillOrtho() {
  const made = [];
  for (const folder of FROM) for (const file of existsSync(folder) ? readdirSync(folder) : []) {
    const key = /^2025-(\d-?\d)\.img$/.exec(file)?.[1];
    if (!key || existsSync(ORTHO + key + '.rgb')) continue;
    const { data, info } = await sharp(folder + '/' + file).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
    if (info.width !== 1850 || info.height !== 1850 || info.channels !== 3) throw new Error('Размер снимка не 1850 × 1850: ' + folder + '/' + file);
    mkdirSync(ORTHO.slice(0, ORTHO.lastIndexOf('/')), { recursive: true });
    const part = ORTHO + key + '.rgb.' + process.pid + '.tmp';
    writeFileSync(part, data); renameSync(part, ORTHO + key + '.rgb');
    made.push(key);
  }
  return made;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log('Разложены квадраты:', (await fillOrtho()).join(', ') || 'все уже были');
