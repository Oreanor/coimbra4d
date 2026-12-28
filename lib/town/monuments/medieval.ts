import type { Builder } from '../build.ts';
import { bellTower, santaCruzTower } from './cruzTower.ts';
import { corpoApron, corpoDeDeus } from './corpoDeDeus.ts';
import { monastery, parishChurch } from './medievalChurches.ts';
import { santaClaraVelha, santaClaraVelhaCloister, santaClaraVelhaSmall } from './medievalClara.ts';
import { mangaGarden, mangaRanges, santaCruz, santaCruzArch, santaCruzCloister, santaCruzRanges, santaCruzRelics } from './medievalCruz.ts';
import { alcacova, royalPalace } from './medievalPalace.ts';
import { portaEspeciosa, seVelha, seVelhaCloister, seVelhaSacristy, seVelhaSpire, seVelhaTerrace, seVelhaTower, seVelhaWaxHouse } from './medievalSe.ts';
import { subRipasLower, subRipasUpper } from './subRipas.ts';
import { baths, mosque, synagogue, towerHouse, watermill, windmill } from './medievalSmall.ts';

// The buildings of the Islamic and Christian Middle Ages, each kind one volume, in the file of its family. Where the measured ones stand: medievalVolumes.ts.
export const MEDIEVAL: Record<string, Builder> = {
  alcacova, royalPalace,
  seVelha, seVelhaCloister, portaEspeciosa, seVelhaSacristy, seVelhaSpire, seVelhaTerrace, seVelhaTower, seVelhaWaxHouse,
  santaCruz, santaCruzCloister, santaCruzTower, santaCruzRanges, santaCruzRelics, santaCruzArch, mangaGarden, mangaRanges,
  santaClaraVelha, santaClaraVelhaCloister, santaClaraVelhaSmall,
  corpoApron, corpoDeDeus, parishChurch, monastery, bellTower, mosque, synagogue, towerHouse, subRipasLower, subRipasUpper, baths, windmill, watermill,
};
