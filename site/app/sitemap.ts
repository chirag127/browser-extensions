import { buildSitemap } from '@chirag127/seo';
import type { MetadataRoute } from 'next';
import { getSiteData, pageHref } from '@/lib/site-data';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const data = getSiteData();
  const paths = [
    '/',
    ...data.sitePages.map((page) => `/${page.path}/`),
    ...data.projects.flatMap((project) => project.pages.map((page) => pageHref(project.slug, page.slug))),
  ];
  return buildSitemap(paths, { baseUrl: data.site.url });
}
