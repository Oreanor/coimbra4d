import type { Lang } from './languages.ts';
import type { SignKind } from '../game/poi.ts';

export const signs = {
  he: { 'sign.fuel': 'דלק', 'sign.repair': 'מוסך', 'sign.dealer': 'מכירת רכב', 'sign.bank': 'בנק', 'sign.hotel': 'מלון' },
  ar: { 'sign.fuel': 'وقود', 'sign.repair': 'صيانة', 'sign.dealer': 'بيع سيارات', 'sign.bank': 'مصرف', 'sign.hotel': 'فندق' },
  en: {
    'sign.fuel': 'FUEL',
    'sign.repair': 'SERVICE',
    'sign.dealer': 'CAR SALES',
    'sign.bank': 'BANK',
    'sign.hotel': 'HOTEL',
  },
  pt: {
    'sign.fuel': 'POSTO',
    'sign.repair': 'OFICINA',
    'sign.dealer': 'STAND',
    'sign.bank': 'BANCO',
    'sign.hotel': 'HOTEL',
  },
  ru: {
    'sign.fuel': 'АЗС',
    'sign.repair': 'СЕРВИС',
    'sign.dealer': 'АВТОСАЛОН',
    'sign.bank': 'БАНК',
    'sign.hotel': 'ОТЕЛЬ',
  },
} satisfies Record<Lang, Record<`sign.${SignKind}`, string>>;
