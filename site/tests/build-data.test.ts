import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildSiteData } from '@/scripts/lib/build-data';
import { renderPrivacy } from '@/scripts/lib/legal';
import { escapeMd, splitSections } from '@/scripts/lib/markdown';
import type { SiteConfig } from '@/scripts/lib/types';

const siteDir = resolve(import.meta.dirname, '..');
const config = JSON.parse(readFileSync(join(siteDir, 'site.config.json'), 'utf8')) as SiteConfig;

describe('markdown helpers', () => {
  it('escapes Markdown punctuation and angle brackets', () => {
    expect(escapeMd('a*b <c>')).toBe('a\\*b &lt;c&gt;');
  });

  it('ignores headings inside code fences', () => {
    const { sections } = splitSections('## A\n```\n## not\n```\n## B\nx');
    expect(sections.map((s) => s.heading)).toEqual(['A', 'B']);
  });
});

describe('legal renderer', () => {
  it('renders the date as written and marks review fields', () => {
    const project = config.projects[0];
    if (!project?.legal) throw new Error('first project has no legal data');
    const text = renderPrivacy(project, { ...project.legal, dataSent: 'needs review' });
    expect(text).toContain(`Last updated: ${project.legal.lastUpdated}`);
    expect(text).toContain(':::caution[Needs review]');
  });
});

describe('buildSiteData (offline)', () => {
  it('keeps every URL path of the old Starlight site', async () => {
    const { data } = await buildSiteData({ config, repoRoot: resolve(siteDir, '..') });
    const paths = new Set(data.projects.flatMap((p) => p.pages.map((page) => `/${p.slug}/${page.slug}`)));
    for (const project of config.projects) {
      for (const slug of [
        '',
        'features',
        'install',
        'screenshots',
        'permissions',
        'changelog',
        'privacy',
        'terms',
        'support',
        'source',
      ]) {
        expect(paths.has(`/${project.slug}/${slug}`)).toBe(true);
      }
    }
    expect(paths.has('/bookmark-mind/docs/faq')).toBe(true);
    expect(paths.has('/chronokeep/usage')).toBe(true);
    expect(data.sitePages.map((p) => p.path)).toEqual(['projects', 'compare', 'changelog']);
  }, 60_000);
});
