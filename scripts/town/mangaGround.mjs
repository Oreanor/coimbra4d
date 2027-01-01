// The ground in the garden of the Manga, under the hall beside it and up to Rua Martins de Carvalho from 1940 to 2025. The court and the terrace of the hall were dug into the slope in the 1930s
// (photographs of the works, portugal-676 to 680 and 799) and have stood since: gaps1-114 of 1944, gaps2-49 of 1964, the plan of 1957. So the heights measured for 2026 hold for these years too.
// Without them the slope of older years, up to five metres too high, covered the hall and the south half of the pools (ticket 1189, dossiers/year-1960/jardim-da-manga.md).
import { montarroioGround } from './montarroioGround.mjs';

export const MANGA_BOX = [-207, -272, -160, -203], MANGA_FROM = 1940;
/** The height of the point of the relief at a place, where it would else be `h`. */
export const mangaGround = (x, z, h, year) => year < 2026 && x > MANGA_BOX[0] && x < MANGA_BOX[2] && z > MANGA_BOX[1] && z < MANGA_BOX[3] ? montarroioGround(x, z, h) : h;
