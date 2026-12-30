import { project } from '../cities/project';
import { CITY } from '../cities/active';
import { directionOf } from '../src/i18n/languages';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = project ? { title: project.title[project.settings.primaryLanguage], description: project.intro[project.settings.primaryLanguage] } : { title: 'Coimbra ao longo do tempo', description: 'Coimbra in 3D as it was at different times, beginning with Roman Aeminium.' };

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang={CITY.primaryLanguage} dir={directionOf(CITY.primaryLanguage)} suppressHydrationWarning>
    <body style={{ margin: 0, background: 'rgb(233, 226, 208)' }}>{children}</body>
  </html>;
}
