// Server-side data loader for .generated/site-data.json (produced by scripts/prepare-assets.ts).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { SiteNav } from '@chirag127/layout';
import type { SiteConfig as SeoSiteConfig } from '@chirag127/seo';
import type { PageData, ProjectData, SiteData, SitePage } from '@/scripts/lib/types';

export type {
  Feature,
  HistoryEntry,
  PageData,
  ProjectData,
  Shot,
  SiteData,
  SitePage,
} from '@/scripts/lib/types';

let cached: SiteData | undefined;

export function getSiteData(): SiteData {
  if (!cached) {
    const file = join(process.cwd(), '.generated', 'site-data.json');
    cached = JSON.parse(readFileSync(file, 'utf8')) as SiteData;
  }
  return cached;
}

export function pageHref(projectSlug: string, pageSlug: string): string {
  return pageSlug === '' ? `/${projectSlug}/` : `/${projectSlug}/${pageSlug}/`;
}

export function getProject(slug: string): ProjectData | undefined {
  return getSiteData().projects.find((project) => project.slug === slug);
}

export function getProjectPage(project: ProjectData, segments: string[]): PageData | undefined {
  const slug = segments.join('/');
  return project.pages.find((page) => page.slug === slug);
}

export function getSitePage(path: string): SitePage | undefined {
  return getSiteData().sitePages.find((page) => page.path === path);
}

export function getSeoSite(): SeoSiteConfig {
  const { site } = getSiteData();
  return {
    name: site.title,
    url: site.url,
    description: site.description,
    locale: 'en_US',
    icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
    manifest: false,
  };
}

/** Builds the @chirag127/layout sidebar nav: site overview links + one collapsible group per extension. */
export function buildSidebarNav(data: SiteData): SiteNav {
  return {
    label: 'Browser extensions',
    items: [
      { title: 'Home', href: '/' },
      { title: 'All projects', href: '/projects/', badge: data.projects.length },
      { title: 'Compare projects', href: '/compare/' },
      { title: 'Changelog', href: '/changelog/' },
    ],
    groups: data.projects.map((project) => ({
      title: project.name,
      items: project.pages.map((page) => ({
        title: page.label,
        href: pageHref(project.slug, page.slug),
      })),
    })),
    bottomItems: [{ title: 'Source on GitHub', href: data.site.repoUrl }],
  };
}

/** Compact path -> title map for client breadcrumbs, without shipping page copy to the browser. */
export function buildRouteLabels(data: SiteData): Record<string, string> {
  const labels: Record<string, string> = {
    '/': 'Home',
    '/projects/': 'All projects',
    '/compare/': 'Compare projects',
    '/changelog/': 'Changelog',
  };
  for (const project of data.projects) {
    labels[`/${project.slug}/`] = project.name;
    for (const page of project.pages) {
      if (page.slug !== '') labels[pageHref(project.slug, page.slug)] = page.label;
    }
  }
  return labels;
}

export interface PageNeighbors {
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
}

/** Previous / Next links within a project (or across umbrella pages). */
export function projectPageNeighbors(project: ProjectData, pageSlug: string): PageNeighbors {
  const index = project.pages.findIndex((page) => page.slug === pageSlug);
  if (index === -1) return {};
  const prev = project.pages[index - 1];
  const next = project.pages[index + 1];
  return {
    prev: prev ? { title: prev.label, href: pageHref(project.slug, prev.slug) } : undefined,
    next: next ? { title: next.label, href: pageHref(project.slug, next.slug) } : undefined,
  };
}
