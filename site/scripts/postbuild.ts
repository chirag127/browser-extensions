// Runs after `next build`:
// 1. Flattens Next.js 16 static-export nested RSC segment files (__next.a/b.txt -> __next.a.b.txt).
// 2. Writes robots.txt, llms.txt, and sitemap-index.xml (pointing to sitemap.xml for older links).
// 3. Indexes out/ with Pagefind so Ctrl+K search works offline on Cloudflare Pages.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildLlmsTxt, buildRobotsTxt } from '@chirag127/seo';
import type { SiteData } from './lib/types.ts';

const siteDir = resolve(import.meta.dirname, '..');
const out = join(siteDir, 'out');
const dataFile = join(siteDir, '.generated', 'site-data.json');

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next' && entry.name !== 'pagefind') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

const flattened = flattenSegments(out);

const data = JSON.parse(readFileSync(dataFile, 'utf8')) as SiteData;
const baseUrl = data.site.url.replace(/\/+$/, '');

// robots.txt
writeFileSync(join(out, 'robots.txt'), buildRobotsTxt({ siteUrl: baseUrl, sitemapPath: 'sitemap.xml' }));

// Keep /sitemap-index.xml working for crawlers that knew the old Starlight URL.
writeFileSync(
  join(out, 'sitemap-index.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${baseUrl}/sitemap.xml</loc></sitemap></sitemapindex>\n`,
);

// llms.txt
const llms = buildLlmsTxt({
  name: data.site.title,
  tagline: data.site.description,
  siteUrl: baseUrl,
  sections: [
    {
      heading: 'Site overview',
      entries: [
        { label: 'Home', href: '/', summary: data.site.description },
        ...data.sitePages.map((p) => ({ label: p.title, href: `/${p.path}/`, summary: p.description })),
      ],
    },
    ...data.projects.map((project) => ({
      heading: project.name,
      entries: project.pages.map((page) => ({
        label: page.title,
        href: page.slug === '' ? `/${project.slug}/` : `/${project.slug}/${page.slug}/`,
        summary: page.description,
      })),
    })),
  ],
});
writeFileSync(join(out, 'llms.txt'), llms);

// Build Pagefind index into out/pagefind/.
const pagefindBin = join(
  siteDir,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'pagefind.cmd' : 'pagefind',
);
const result = spawnSync(pagefindBin, ['--site', out, '--output-subdir', 'pagefind'], {
  cwd: siteDir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  timeout: 120_000,
});
if (result.error || result.status !== 0) {
  console.error('Pagefind indexing failed.', result.error ?? `exit ${result.status}`);
  process.exit(1);
}

console.log(
  `postbuild: flattened ${flattened} RSC segment files, wrote robots.txt, llms.txt and pagefind index.`,
);
