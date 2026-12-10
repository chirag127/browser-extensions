// Server component: builds sidebar navigation and breadcrumb labels from .generated/site-data.json
// at build time so page copy never ships to the client bundle.
import { Puzzle } from 'lucide-react';
import type { ReactNode } from 'react';
import { buildRouteLabels, buildSidebarNav, getSiteData } from '@/lib/site-data';
import { DocsShell } from './DocsShell';

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"
    aria-hidden="true"
  >
    <Puzzle className="size-4" />
  </span>
);

export function SiteShell({ children }: { readonly children: ReactNode }) {
  const data = getSiteData();
  const nav = buildSidebarNav(data);
  const routeLabels = buildRouteLabels(data);
  const year = new Date().getFullYear();

  return (
    <DocsShell
      brandName={data.site.title}
      nav={nav}
      routeLabels={routeLabels}
      brandIcon={BRAND_ICON}
      footer={{
        brandName: data.site.title,
        tagline: data.site.description,
        columns: [
          {
            title: 'Browse',
            items: [
              { title: 'All projects', href: '/projects/' },
              { title: 'Compare projects', href: '/compare/' },
              { title: 'Changelog', href: '/changelog/' },
            ],
          },
          {
            title: 'More',
            items: [
              { title: 'Oriz home', href: 'https://oriz.in/' },
              { title: 'GitHub repository', href: data.site.repoUrl },
              { title: 'llms.txt', href: '/llms.txt' },
            ],
          },
        ],
        bottom: `© ${year} chirag127. Open source under the MIT license.`,
      }}
    >
      {children}
    </DocsShell>
  );
}
