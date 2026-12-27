import type { Metadata } from 'next';
import Timeline from './Timeline';

export const metadata: Metadata = { title: 'Коимбра во времени' };
export default function Page() { return <Timeline />; }
