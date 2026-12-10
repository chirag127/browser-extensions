import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { DocPageFrame } from '@/components/docs/DocPageFrame';
import { MarkdownBody } from '@/components/docs/MarkdownBody';
import { extractToc } from '@/components/docs/OnThisPage';
import { ProjectFeatures, ProjectHome, ScreenshotGallery } from '@/components/docs/ProjectViews';
import {
  getProject,
  getProjectPage,
  getSeoSite,
  getSiteData,
  pageHref,
  projectPageNeighbors,
} from '@/lib/site-data';

export const dynamicParams = false;

interface Params {
  project: string;
  slug?: string[];
}

export function generateStaticParams(): Params[] {
  return getSiteData().projects.flatMap((project) =>
    project.pages.map((page) => ({
      project: project.slug,
      slug: page.slug === '' ? [] : page.slug.split('/'),
    })),
  );
}

function resolve(params: Params) {
  const project = getProject(params.project);
  if (!project) return undefined;
  const page = getProjectPage(project, params.slug ?? []);
  if (!page) return undefined;
  return { project, page };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const found = resolve(await params);
  if (!found) return {};
  const { project, page } = found;
  const title = page.slug === '' ? project.name : `${page.title} - ${project.name}`;
  return buildMetadata({
    site: getSeoSite(),
    page: { title, description: page.description, path: pageHref(project.slug, page.slug) },
  });
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const found = resolve(await params);
  if (!found) notFound();
  const { project, page } = found;

  const badges: string[] = [];
  if (page.slug === '') {
    badges.push(project.typeLabel);
    if (project.version) badges.push(`Version ${project.version}`);
    if (project.manifestVersion) badges.push(`Manifest V${project.manifestVersion}`);
    if (project.history[0]) badges.push(`Latest release: ${project.history[0].name}`);
  }

  let body: ReactNode;
  if (page.kind === 'home') body = <ProjectHome project={project} />;
  else if (page.kind === 'features') body = <ProjectFeatures project={project} />;
  else if (page.kind === 'screenshots') body = <ScreenshotGallery project={project} />;
  else body = <MarkdownBody content={page.body} />;

  return (
    <DocPageFrame
      title={page.title}
      description={page.slug === '' || page.kind !== 'markdown' ? page.description : undefined}
      badges={badges}
      toc={page.kind === 'markdown' ? extractToc(page.body) : []}
      sourceUrl={page.sourceUrl}
      updated={project.updated}
      neighbors={projectPageNeighbors(project, page.slug)}
    >
      {body}
    </DocPageFrame>
  );
}
