import { project } from '../cities/project';
import type { Metadata } from 'next';
import Timeline from './Timeline';

export const metadata: Metadata = project ? { title: project.title[project.settings.primaryLanguage], description: project.intro[project.settings.primaryLanguage] } : { title: 'Коимбра во времени' };
export default function Page() { return <Timeline />; }
