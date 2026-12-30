import { project } from '../../cities/project';
import CitySources from './CitySources';

export default function ProjectCatalogue() {
  if (!project) throw new Error('Missing city manifest for the project catalogue');
  return <CitySources city={project} />;
}
