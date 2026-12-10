import { SitePageView, sitePageMetadata } from '@/components/docs/SitePageView';

export const metadata = sitePageMetadata('projects');

export default function ProjectsPage() {
  return <SitePageView path="projects" />;
}
