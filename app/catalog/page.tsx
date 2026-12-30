import { project } from '../../cities/project';
import Catalogue from '#city-catalog';

export const metadata = project ? { title: project.title[project.settings.primaryLanguage], description: project.intro[project.settings.primaryLanguage] } : { title: 'Biblioteca · Coimbra ao longo do tempo', description: 'Catálogo das fontes da reconstrução de Coimbra.' };

export default function Page() {
  return <Catalogue />;
}
