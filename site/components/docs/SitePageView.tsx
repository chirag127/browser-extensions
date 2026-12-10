import { buildMetadata } from '@chirag127/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSeoSite, getSitePage } from '@/lib/site-data';
import { DocPageFrame } from './DocPageFrame';
import { MarkdownBody } from './MarkdownBody';

export function sitePageMetadata(path: string): Metadata {
  const page = getSitePage(path);
  if (!page) return {};
  return buildMetadata({
    site: getSeoSite(),
    page: { title: page.title, description: page.description, path: `/${path}/` },
  });
}

export function SitePageView({ path }: { readonly path: string }) {
  const page = getSitePage(path);
  if (!page) notFound();
  return (
    <DocPageFrame title={page.title} description={page.description}>
      <MarkdownBody content={page.body} />
    </DocPageFrame>
  );
}
