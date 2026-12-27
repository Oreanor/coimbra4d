import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Coimbra ao longo do tempo', description: 'Coimbra in 3D as it was at different times, beginning with Roman Aeminium.' };

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="pt" suppressHydrationWarning>
    <body style={{ margin: 0, background: 'rgb(233, 226, 208)' }}>{children}</body>
  </html>;
}
