import type { Builder } from '../build.ts';
import { lawCourts } from './lawCourts.ts';
import { marianos } from './marianos.ts';
import { faculty, office, school } from './modernBlocks.ts';
import { college, collegeChurch, saoFrancisco, santaClaraNova, seNova } from './modernChurches.ts';
import { celas } from './celas.ts';
import { doorway, santaAna, terrace, vitoriaChapel } from './modernConvents.ts';
import { market } from './market.ts';
import { bandstand } from './bandstand.ts';
import { bank, cityHall, factory, hospital, laboratory, stadium, station, statue } from './modernTown.ts';
import { carmoChapel, saoJose, saoJoseFirst } from './parishes.ts';
import { prison } from './prison.ts';
import { seminary, seminaryChurch } from './seminary.ts';
import { bishopsPalace, loggia, museum } from './modernPalace.ts';
import { joanina, minervaStair, observatory, portaFerrea, saoMiguel, university, universityTower, viaLatina } from './modernUniversity.ts';

/** The buildings of 1500 and after. */
export const MODERN: Record<string, Builder> = {
  university, universityTower, joanina, viaLatina, portaFerrea, saoMiguel, minervaStair, observatory,
  bishopsPalace, loggia, museum,
  seNova, college, collegeChurch, santaClaraNova, saoFrancisco, santaAna, celas, terrace, vitoriaChapel, doorway, laboratory, hospital, cityHall, station, bank, market, prison, seminary, seminaryChurch, carmoChapel, saoJose, saoJoseFirst,
  faculty, school, lawCourts, marianos, factory, statue, bandstand, stadium, office,
};
