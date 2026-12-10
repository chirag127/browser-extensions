'use client';

import { type Crumb, SiteShell as KitShell, type SiteFooterProps, type SiteNav } from '@chirag127/layout';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useMemo } from 'react';

interface DocsShellProps {
  readonly brandName: string;
  readonly nav: SiteNav;
  readonly routeLabels: Readonly<Record<string, string>>;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly brandIcon: ReactNode;
  readonly children: ReactNode;
}

function buildBreadcrumbs(pathname: string, labels: Readonly<Record<string, string>>): Crumb[] {
  const clean = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (clean === '/') return [];
  const parts = clean.split('/').filter(Boolean);
  const crumbs: Crumb[] = [{ title: 'Home', href: '/' }];
  let acc = '';
  for (let i = 0; i < parts.length; i += 1) {
    acc += `/${parts[i]}`;
    const path = `${acc}/`;
    const label = labels[path];
    // Skip intermediate "/docs/" segment which has no index page of its own.
    if (!label && i < parts.length - 1) continue;
    const title = label ?? (parts[i] ?? '').replaceAll('-', ' ');
    const isLast = i === parts.length - 1;
    crumbs.push(isLast ? { title } : { title, href: path });
  }
  return crumbs;
}

/** Client wrapper around @chirag127/layout SiteShell with Pagefind search and dynamic breadcrumbs. */
export function DocsShell({ brandName, nav, routeLabels, footer, brandIcon, children }: DocsShellProps) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const breadcrumbs = useMemo(() => buildBreadcrumbs(pathname, routeLabels), [pathname, routeLabels]);

  return (
    <KitShell
      brand={{ name: brandName, href: '/', icon: brandIcon }}
      nav={nav}
      currentPath={pathname}
      breadcrumbs={breadcrumbs}
      linkComponent={Link}
      footer={footer}
      contentWidth="default"
      search={{
        bundlePath: '/pagefind/',
        placeholder: 'Search extensions and docs...',
        label: 'Search...',
        onNavigate: (url) => router.push(url),
      }}
    >
      {children}
    </KitShell>
  );
}
