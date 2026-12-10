// Turns site/site.config.json, docs/, extensions/ and optional GitHub data into SiteData plus
// the list of screenshot files to copy into site/public/.
// Keeps every URL path identical to the previous Starlight site.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import {
  gitTags,
  gitToplevel,
  headCommit,
  isRepoRoot,
  lastCommitDate,
  repoRelative,
  samePath,
  trackedFiles,
} from './git.ts';
import type { GitHubData, Release, Roadmap } from './github.ts';
import { contactUrl, renderPrivacy, renderTerms } from './legal.ts';
import { type ManifestInfo, readManifest } from './manifest.ts';
import {
  aside,
  codeBlock,
  escapeMd,
  indent,
  mdLink,
  normalizeHeading,
  rewriteRelativeLinks,
  splitFrontmatter,
  splitSections,
  table,
  takeH1,
} from './markdown.ts';
import { explainHost, explainMatch, explainPermission } from './permissions.ts';
import type {
  Feature,
  HistoryEntry,
  PageData,
  ProjectConfig,
  ProjectData,
  Shot,
  SiteConfig,
  SiteData,
  SitePage,
} from './types.ts';

const ORDER = {
  home: 0,
  features: 10,
  install: 20,
  screenshots: 30,
  permissions: 40,
  docs: 50,
  changelog: 80,
  roadmap: 85,
  source: 87,
  privacy: 90,
  terms: 91,
  support: 95,
} as const;

interface ReadmeSpec {
  slug: string;
  title: string;
  label: string;
  order: number;
  description: (name: string) => string;
  headings: string[];
}

const README_SPECS: readonly ReadmeSpec[] = [
  {
    slug: 'features',
    title: 'Features',
    label: 'Features',
    order: 12,
    description: (name) => `What ${name} can do.`,
    headings: ['features', 'what it does', 'highlights', 'key features'],
  },
  {
    slug: 'usage',
    title: 'Usage',
    label: 'Usage',
    order: 25,
    description: (name) => `How to use ${name}.`,
    headings: [
      'usage',
      'use',
      'how to use',
      'how it works',
      'behavior',
      'behaviour',
      'getting started',
      'quick start',
    ],
  },
  {
    slug: 'configuration',
    title: 'Configuration',
    label: 'Configuration',
    order: 35,
    description: (name) => `Settings and options of ${name}.`,
    headings: ['configuration', 'config', 'settings', 'options', 'environment variables'],
  },
  {
    slug: 'faq',
    title: 'Frequently asked questions',
    label: 'FAQ',
    order: 70,
    description: (name) => `Common questions about ${name}.`,
    headings: ['faq', 'frequently asked questions', 'questions'],
  },
  {
    slug: 'troubleshooting',
    title: 'Troubleshooting',
    label: 'Troubleshooting',
    order: 75,
    description: (name) => `Known limits of ${name} and what to do when something goes wrong.`,
    headings: [
      'troubleshooting',
      'known limitations',
      'limitations',
      'limits',
      'known issues',
      'compatibility',
      'risk',
      'risk note',
    ],
  },
];

const README_NAMES = ['README.md', 'readme.md', 'Readme.md'];
const TREE_DEPTH = 2;
const TREE_WIDTH = 15;
const CHANGELOG_LIMIT = 300;

export interface AssetCopy {
  from: string;
  /** Path under site/public/, with forward slashes. */
  to: string;
}

function resolveInRepo(repoRoot: string, rel: string): string {
  const full = resolve(repoRoot, rel);
  const back = relative(repoRoot, full);
  if (back.startsWith('..') || isAbsolute(back)) throw new Error(`Path leaves the repo: ${rel}`);
  return full;
}

function repoBase(project: ProjectConfig): string {
  return project.repoUrl.replace(/\/+$/, '');
}

function sourceLink(
  siteRepoUrl: string,
  repoRoot: string,
  project: ProjectConfig,
  projectRoot: string,
  file: string,
): { repo: string; path: string } | undefined {
  const rel = repoRelative(file);
  if (!rel) return undefined;
  const clean = (url: string) => url.replace(/\/+$/, '');
  if (isRepoRoot(projectRoot) && samePath(rel.top, projectRoot)) {
    return { repo: clean(project.repoUrl), path: rel.path };
  }
  if (siteRepoUrl && samePath(rel.top, gitToplevel(repoRoot))) {
    return { repo: clean(siteRepoUrl), path: rel.path };
  }
  return undefined;
}

function blobUrlFor(
  siteRepoUrl: string,
  repoRoot: string,
  project: ProjectConfig,
  projectRoot: string,
  file: string,
): string | undefined {
  const link = sourceLink(siteRepoUrl, repoRoot, project, projectRoot, file);
  if (!link) return undefined;
  const ref = headCommit(dirname(file)) ?? 'HEAD';
  return `${link.repo}/blob/${ref}/${link.path.split('/').map(encodeURIComponent).join('/')}`;
}

function pageUrl(slug: string, pageSlug: string): string {
  return pageSlug === '' ? `/${slug}/` : `/${slug}/${pageSlug}/`;
}

function inlineCode(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const ticks = '`'.repeat(longest + 1);
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
  return `${ticks}${pad}${text.replace(/\|/g, '\\|')}${pad}${ticks}`;
}

function readFeatures(project: ProjectConfig): Feature[] {
  const raw = project.details?.features ?? [];
  return raw.map((item) =>
    typeof item === 'string' ? { title: item } : { title: item.title, description: item.description },
  );
}

function buildInstallBody(project: ProjectConfig, manifest: ManifestInfo | undefined): string {
  const parts: string[] = [];
  const stores = project.storeLinks ?? [];

  if (stores.length > 0) {
    parts.push('## From a store', 'Pick your browser. Store installs update by themselves.');
    for (const link of stores) {
      parts.push(
        `### ${escapeMd(link.label)}`,
        [
          `1. Open ${mdLink(link.label, link.url)}.`,
          '2. Select **Install** or **Add to browser**.',
          `3. Read the permissions the browser shows, then confirm. ${mdLink('Each permission is explained here', pageUrl(project.slug, 'permissions'))}.`,
        ].join('\n'),
      );
    }
  }

  const manual = project.details?.manualInstall ?? stores.length === 0;
  if (manual) {
    const folder = project.details?.sourceFolder ?? manifest?.folder ?? '';
    const folderText =
      folder === '' ? 'the project folder (the one with `manifest.json`)' : `the \`${folder}\` folder`;
    const getSource = `Download or clone the source code from ${mdLink('the repository', project.repoUrl)}:\n\n${indent(codeBlock(`git clone ${repoBase(project)}.git`))}`;
    parts.push(
      '## From source',
      stores.length > 0
        ? 'Use this to try changes before they reach the stores.'
        : `${escapeMd(project.name)} is not in a store yet. Load it from source instead.`,
      '### Chrome',
      [
        `1. ${getSource}`,
        '2. Open `chrome://extensions` in Chrome.',
        '3. Turn on **Developer mode**.',
        `4. Select **Load unpacked** and choose ${folderText}.`,
      ].join('\n'),
      '### Microsoft Edge',
      [
        `1. ${getSource}`,
        '2. Open `edge://extensions` in Microsoft Edge.',
        '3. Turn on **Developer mode**.',
        `4. Select **Load unpacked** and choose ${folderText}.`,
      ].join('\n'),
    );
    const firefoxOk = manifest ? manifest.gecko || manifest.manifestVersion === 2 : false;
    if (firefoxOk) {
      const manifestPath = manifest?.path ?? 'manifest.json';
      parts.push(
        '### Firefox',
        [
          `1. ${getSource}`,
          '2. Open `about:debugging#/runtime/this-firefox` in Firefox.',
          `3. Select **Load Temporary Add-on** and choose \`${manifestPath}\`.`,
        ].join('\n'),
      );
    }
    parts.push(
      aside(
        'note',
        'Updates',
        firefoxOk
          ? 'An extension loaded from source does not update by itself. Firefox removes a temporary add-on when it restarts.'
          : 'An extension loaded from source does not update by itself.',
      ),
    );
  }

  if (project.install?.url) {
    parts.push('## Download', mdLink('Download release ZIP', project.install.url));
  }
  if (project.install?.notes) {
    parts.push(escapeMd(project.install.notes));
  }

  parts.push(
    '## Before you install',
    aside(
      'tip',
      'Know what it can access',
      `Read ${mdLink('the permissions page', pageUrl(project.slug, 'permissions'))} and ${mdLink('the privacy policy', pageUrl(project.slug, 'privacy'))}.`,
    ),
  );
  return `${parts.join('\n\n')}\n`;
}

function buildPermissionsBody(
  siteRepoUrl: string,
  repoRoot: string,
  project: ProjectConfig,
  projectRoot: string,
  manifest: ManifestInfo | undefined,
): string {
  const name = escapeMd(project.name);
  const legalList = project.legal?.permissions;
  const legalReasons = new Map<string, string>();
  const legalReviewed = Array.isArray(legalList);
  if (Array.isArray(legalList)) {
    for (const item of legalList) legalReasons.set(item.name, item.reason);
  }
  const extraReasons = project.details?.permissionReasons ?? {};

  let needsReview = false;
  const reasonFor = (permission: string): string => {
    const reason = legalReasons.get(permission) ?? extraReasons[permission];
    if (reason !== undefined) return escapeMd(reason);
    needsReview = true;
    return 'Needs review';
  };
  const permTable = (names: string[], explain: (item: string) => string, first: string): string =>
    table(
      [first, 'What it allows', `Why ${name} needs it`],
      names.map((item) => [inlineCode(item), escapeMd(explain(item)), reasonFor(item)]),
    );

  const sections: string[] = [];
  if (manifest) {
    const link =
      blobUrlFor(siteRepoUrl, repoRoot, project, projectRoot, manifest.file) ??
      `${repoBase(project)}/blob/HEAD/${[project.path, manifest.path].filter(Boolean).join('/')}`;
    sections.push(
      `Browsers ask you to allow these when you install ${name}. This list is read from ${mdLink(manifest.path, link)}.`,
      '## Permissions',
      manifest.permissions.length > 0
        ? permTable(manifest.permissions, explainPermission, 'Permission')
        : `None. ${name} asks for no API permissions.`,
      '## Site access',
      manifest.hostPermissions.length > 0
        ? permTable(manifest.hostPermissions, explainHost, 'Sites')
        : `None. ${name} asks for no access to websites.`,
    );
    const optional = [...manifest.optionalPermissions, ...manifest.optionalHostPermissions];
    if (optional.length > 0) {
      sections.push(
        '## Optional permissions',
        `${name} asks for these only when you turn on a feature that needs them. You can say no.`,
        permTable(
          optional,
          (item) =>
            item.includes('://') || item === '<all_urls>' ? explainHost(item) : explainPermission(item),
          'Permission',
        ),
      );
    }
    if (manifest.contentScriptMatches.length > 0) {
      sections.push(
        '## Where it runs in pages',
        `${name} adds its own script to pages that match these patterns.`,
        table(
          ['Pattern', 'Meaning'],
          manifest.contentScriptMatches.map((item) => [inlineCode(item), escapeMd(explainMatch(item))]),
        ),
      );
    }
    const declared = new Set([
      ...manifest.permissions,
      ...manifest.hostPermissions,
      ...manifest.optionalPermissions,
      ...manifest.optionalHostPermissions,
    ]);
    const extra = [...legalReasons.keys()].filter((item) => !declared.has(item));
    if (extra.length > 0) {
      needsReview = true;
      sections.push(
        aside(
          'caution',
          'Needs review',
          `The privacy data lists ${extra.map(inlineCode).join(', ')}, but the manifest does not ask for it. One of them is out of date.`,
        ),
      );
    }
  } else if (legalReviewed && legalList.length > 0) {
    sections.push(
      `Browsers ask you to allow these when you install ${name}.`,
      aside(
        'caution',
        'Needs review',
        'No manifest.json was found, so this list comes from the privacy data and has not been checked against the manifest.',
      ),
      '## Permissions',
      permTable(
        legalList.map((item) => item.name),
        (item) =>
          item.includes('://') || item === '<all_urls>' ? explainHost(item) : explainPermission(item),
        'Permission',
      ),
    );
  } else if (legalReviewed) {
    sections.push(
      aside(
        'caution',
        'Needs review',
        `The privacy data says ${name} asks for no permissions, but no manifest.json was found to check it.`,
      ),
    );
  } else {
    sections.push(
      aside(
        'caution',
        'Needs review',
        'The permissions have not been checked yet. No manifest.json was found and the privacy data does not list them.',
      ),
    );
  }

  const intro: string[] = [];
  if (needsReview && manifest) {
    intro.push(
      aside(
        'caution',
        'Parts of this page need review',
        'Rows marked "Needs review" have no reason written yet.',
      ),
    );
  }
  sections.push(
    '## Your data',
    `What ${name} does with data is in ${mdLink('the privacy policy', pageUrl(project.slug, 'privacy'))}.`,
  );
  return `${[...intro, ...sections].join('\n\n')}\n`;
}

function slugifySegment(segment: string): string {
  return segment
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function listMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...listMarkdownFiles(full));
    else if (['.md', '.mdx'].includes(extname(entry).toLowerCase())) out.push(full);
  }
  return out;
}

function readDocsPages(
  siteRepoUrl: string,
  repoRoot: string,
  project: ProjectConfig,
  projectRoot: string,
): PageData[] {
  if (!project.docsDir) return [];
  const root = resolveInRepo(repoRoot, project.docsDir);
  if (!existsSync(root)) throw new Error(`${project.slug}: docsDir not found: ${project.docsDir}`);
  return listMarkdownFiles(root).map((file, index) => {
    const ext = extname(file).toLowerCase();
    const rel = relative(root, file).replace(/\\/g, '/').slice(0, -ext.length);
    const segments = rel.split('/').map(slugifySegment);
    if (segments[segments.length - 1] === 'index') segments.pop();
    const { data, body } = splitFrontmatter(readFileSync(file, 'utf8'));
    const meta = (data ? parseYaml(data) : {}) as Record<string, unknown> | null;
    const h1 = takeH1(body);
    let title = typeof meta?.title === 'string' ? meta.title : undefined;
    let pageBody = body;
    if (!title && h1.title) {
      title = h1.title;
      pageBody = h1.body;
    }
    const finalTitle = title ?? basename(file, ext).replace(/[-_]+/g, ' ');
    const description =
      typeof meta?.description === 'string' ? meta.description : `${finalTitle} for ${project.name}.`;
    return {
      slug: ['docs', ...segments].join('/'),
      title: finalTitle,
      label: finalTitle,
      description,
      order: ORDER.docs + index,
      kind: 'markdown',
      body: pageBody.trim() === '' ? '' : `${pageBody.trimEnd()}\n`,
      sourceUrl: blobUrlFor(siteRepoUrl, repoRoot, project, projectRoot, file),
    };
  });
}

function readReadmePages(
  siteRepoUrl: string,
  repoRoot: string,
  project: ProjectConfig,
  projectRoot: string,
  have: Set<string>,
): PageData[] {
  const file = README_NAMES.map((name) => join(projectRoot, name)).find((candidate) => existsSync(candidate));
  if (!file) return [];
  const link = sourceLink(siteRepoUrl, repoRoot, project, projectRoot, file);
  const folder = link ? link.path.split('/').slice(0, -1).join('/') : '';
  const prefix = folder === '' ? '' : `${folder}/`;
  const repo = link?.repo ?? repoBase(project);
  const ref = headCommit(dirname(file)) ?? 'HEAD';
  const blobBase = `${repo}/blob/${ref}/${prefix}`;
  const rawBase = `${repo}/raw/${ref}/${prefix}`;
  const readmeUrl = `${blobBase}${basename(file)}`;
  const { sections } = splitSections(readFileSync(file, 'utf8'));

  const pages: PageData[] = [];
  for (const spec of README_SPECS) {
    if (have.has(spec.slug)) continue;
    const matched = sections.filter(
      (section) => spec.headings.includes(normalizeHeading(section.heading)) && section.body !== '',
    );
    if (matched.length === 0) continue;
    const parts = [`This page comes from the project ${mdLink('README', readmeUrl)}.`];
    for (const section of matched) {
      if (matched.length > 1) parts.push(`## ${section.heading.trim()}`);
      parts.push(rewriteRelativeLinks(section.body, blobBase, rawBase));
    }
    pages.push({
      slug: spec.slug,
      title: spec.title,
      label: spec.label,
      description: spec.description(project.name),
      order: spec.order,
      kind: 'markdown',
      body: `${parts.join('\n\n')}\n`,
      sourceUrl: readmeUrl,
    });
  }
  return pages;
}

function releasesMarkdown(releases: Release[]): string {
  return releases
    .map((release) => {
      const title = release.name === release.tag ? release.tag : `${release.name} (${release.tag})`;
      const lines = [`## ${escapeMd(title)}`];
      const facts = [
        release.date ? `Released ${release.date}.` : '',
        release.prerelease ? 'Pre-release.' : '',
      ]
        .filter(Boolean)
        .join(' ');
      lines.push(`${facts} ${mdLink('Release page', release.url)}`.trim());
      if (release.body !== '') lines.push(release.body.replace(/^#{1,2}\s/gm, '### '));
      return lines.join('\n\n');
    })
    .join('\n\n');
}

function tagsMarkdown(project: ProjectConfig, tags: { name: string; date: string }[]): string {
  const repo = repoBase(project);
  const rows = tags.map((tag) => [
    mdLink(tag.name, `${repo}/tree/${encodeURIComponent(tag.name)}`),
    tag.date,
  ]);
  return `## Tagged versions\n\n${table(['Version', 'Date'], rows)}`;
}

function buildRoadmapPage(project: ProjectConfig, roadmap: Roadmap): PageData | undefined {
  if (roadmap.milestones.length === 0 && roadmap.issues.length === 0) return undefined;
  const parts = [
    `Planned work for ${escapeMd(project.name)}, from the open milestones and issues on GitHub. Plans can change.`,
  ];
  if (roadmap.milestones.length > 0) {
    parts.push(
      '## Milestones',
      table(
        ['Milestone', 'Due', 'Open', 'Closed'],
        roadmap.milestones.map((item) => [
          mdLink(item.title, item.url),
          item.due ?? '',
          String(item.open),
          String(item.closed),
        ]),
      ),
    );
  }
  if (roadmap.issues.length > 0) {
    const lines = roadmap.issues.map((issue) => {
      const extra = [...issue.labels, ...(issue.milestone ? [`milestone: ${issue.milestone}`] : [])];
      const tail = extra.length > 0 ? ` (${escapeMd(extra.join(', '))})` : '';
      return `- ${mdLink(`#${issue.number} ${issue.title}`, issue.url)}${tail}`;
    });
    parts.push('## Open issues', lines.join('\n'));
  }
  parts.push(`To suggest a change, ${mdLink('open an issue', `${repoBase(project)}/issues`)}.`);
  return {
    slug: 'roadmap',
    title: 'Roadmap',
    label: 'Roadmap',
    description: `Planned work for ${project.name}.`,
    order: ORDER.roadmap,
    kind: 'markdown',
    body: `${parts.join('\n\n')}\n`,
  };
}

interface TreeNode {
  children: Map<string, TreeNode>;
}

function treeLines(node: TreeNode, prefix: string, depth: number): string[] {
  const entries = [...node.children.entries()].sort(([a, na], [b, nb]) => {
    const dirA = na.children.size > 0 ? 0 : 1;
    const dirB = nb.children.size > 0 ? 0 : 1;
    return dirA - dirB || a.localeCompare(b);
  });
  const lines: string[] = [];
  const shown = entries.slice(0, TREE_WIDTH);
  const hasMore = entries.length > TREE_WIDTH;
  shown.forEach(([name, child], index) => {
    const last = index === shown.length - 1 && !hasMore;
    const isDir = child.children.size > 0;
    const branch = last ? '└── ' : '├── ';
    lines.push(`${prefix}${branch}${name}${isDir ? '/' : ''}`);
    const nextPrefix = `${prefix}${last ? '    ' : '│   '}`;
    if (isDir && depth + 1 < TREE_DEPTH) lines.push(...treeLines(child, nextPrefix, depth + 1));
    else if (isDir) lines.push(`${nextPrefix}└── ...`);
  });
  if (hasMore) lines.push(`${prefix}└── ...`);
  return lines;
}

function buildSourcePage(project: ProjectConfig, projectRoot: string): PageData | undefined {
  const files = trackedFiles(projectRoot);
  if (files.length === 0) return undefined;
  const root: TreeNode = { children: new Map() };
  for (const file of files) {
    let node = root;
    for (const part of file.split('/')) {
      let next = node.children.get(part);
      if (!next) {
        next = { children: new Map() };
        node.children.set(part, next);
      }
      node = next;
    }
  }
  const repo = repoBase(project);
  const body = [
    `${escapeMd(project.name)} is open source. These are the main files in ${mdLink('the repository', repo)} (${files.length} tracked files).`,
    codeBlock(treeLines(root, '', 0).join('\n'), 'text'),
    '## Get the code',
    codeBlock(`git clone ${repo}.git`, 'sh'),
    mdLink('Open on GitHub', repo),
  ].join('\n\n');
  return {
    slug: 'source',
    title: 'Source code',
    label: 'Source code',
    description: `Files in the ${project.name} repository and how to get them.`,
    order: ORDER.source,
    kind: 'markdown',
    body: `${body}\n`,
  };
}

function buildSupportBody(project: ProjectConfig, manifest: ManifestInfo | undefined): string {
  const issues = contactUrl(project);
  const version = manifest?.version ? ` (the current version is ${escapeMd(manifest.version)})` : '';
  return `${[
    `To ask a question or report a problem with ${escapeMd(project.name)}, ${mdLink('open an issue on GitHub', issues)}.`,
    '## Report a problem',
    [
      `1. Check ${mdLink('the changelog', pageUrl(project.slug, 'changelog'))}. The problem may be fixed in a newer version${version}.`,
      `2. Search ${mdLink('the open issues', issues)}. Someone may have reported it already.`,
      '3. Open a new issue. Say which browser and which extension version you use, the steps that show the problem, and what you expected.',
    ].join('\n'),
    aside(
      'tip',
      'Find the extension version',
      'Open the extensions page of your browser (`chrome://extensions`, `edge://extensions` or `about:addons`) and look at the details of the extension.',
    ),
    '## Data and privacy questions',
    `Read ${mdLink('the privacy policy', pageUrl(project.slug, 'privacy'))} and ${mdLink('the permissions page', pageUrl(project.slug, 'permissions'))} first.`,
  ].join('\n\n')}\n`;
}

function buildSitePages(projects: ProjectData[]): SitePage[] {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  const projectsBody = [
    `Every project on this site, grouped by type. ${plural(projects.length, 'project', 'projects')} in all. Use the search in the header to find a page.`,
    '## Browser extensions',
    table(
      ['Project', 'What it does', 'Latest version', 'Last change'],
      projects.map((project) => [
        mdLink(project.name, `/${project.slug}/`),
        escapeMd(project.summary),
        project.history[0] ? escapeMd(project.history[0].name) : '',
        project.updated ?? project.history[0]?.date ?? '',
      ]),
    ),
  ].join('\n\n');

  const compareBody = [
    'All projects side by side. An empty cell means the project has no data for it yet.',
    table(
      [
        'Project',
        'Type',
        'Latest version',
        'License',
        'Last change',
        'Install',
        'Privacy',
        'Changelog',
        'Pages',
      ],
      projects.map((project) => {
        const slugs = new Set(project.pages.map((page) => page.slug));
        const link = (slug: string, label: string) =>
          slugs.has(slug) ? mdLink(label, pageUrl(project.slug, slug)) : '';
        return [
          mdLink(project.name, `/${project.slug}/`),
          project.typeLabel,
          project.history[0] ? escapeMd(project.history[0].name) : '',
          escapeMd(project.license),
          project.updated ?? '',
          link('install', 'Install'),
          link('privacy', 'Privacy'),
          link('changelog', 'Changes'),
          String(project.pages.length),
        ];
      }),
    ),
  ].join('\n\n');

  const entries = projects
    .flatMap((project) => project.history.map((entry) => ({ project, entry })))
    .sort((a, b) => (b.entry.date ?? '').localeCompare(a.entry.date ?? ''));
  const shown = entries.slice(0, CHANGELOG_LIMIT);
  const changelogBody =
    entries.length === 0
      ? 'No project has published a release, tag or changelog entry yet.'
      : [
          `Releases and changelog entries from every project, newest first.${entries.length > shown.length ? ` The newest ${shown.length} of ${entries.length} are shown.` : ''}`,
          table(
            ['Date', 'Project', 'Version'],
            shown.map(({ project, entry }) => [
              entry.date ?? '',
              mdLink(project.name, `/${project.slug}/`),
              mdLink(entry.name, entry.url),
            ]),
          ),
        ].join('\n\n');

  return [
    {
      path: 'projects',
      title: 'All projects',
      description: 'Every browser extension on this site, with summaries, versions and update dates.',
      body: `${projectsBody}\n`,
    },
    {
      path: 'compare',
      title: 'Compare projects',
      description: 'All browser extensions side by side: version, license, install link and policies.',
      body: `${compareBody}\n`,
    },
    {
      path: 'changelog',
      title: 'Changelog',
      description: 'Releases across every browser extension, newest first.',
      body: `${changelogBody}\n`,
    },
  ];
}

export async function buildSiteData(options: {
  config: SiteConfig;
  repoRoot: string;
  github?: GitHubData;
}): Promise<{ data: SiteData; assets: AssetCopy[] }> {
  const { config, repoRoot, github } = options;
  const assets: AssetCopy[] = [];
  const roots = config.projects.map((project) =>
    project.path ? resolveInRepo(repoRoot, project.path) : repoRoot,
  );
  let usedGithub = false;

  const projects: ProjectData[] = [];
  for (const [index, project] of config.projects.entries()) {
    const projectRoot = roots[index] ?? repoRoot;
    const shared = roots.filter((root) => samePath(root, projectRoot)).length > 1;
    const ownFolder = !shared && (!samePath(projectRoot, repoRoot) || isRepoRoot(projectRoot));
    const manifest = readManifest(project.slug, projectRoot, project.details?.manifest);
    const features = readFeatures(project);

    const shots: Shot[] = (project.screenshots ?? []).map((shot, shotIndex) => {
      if (/^https:\/\//.test(shot.src)) return { src: shot.src, alt: shot.alt, caption: shot.caption };
      const from = resolveInRepo(repoRoot, shot.src);
      const to = `${project.slug}/screenshots/${shotIndex + 1}-${basename(from)}`;
      assets.push({ from, to });
      return { src: encodeURI(`/${to}`), alt: shot.alt, caption: shot.caption };
    });

    const pages: PageData[] = [
      {
        slug: '',
        title: project.name,
        label: 'Overview',
        description: project.summary,
        order: ORDER.home,
        kind: 'home',
        body: '',
      },
      {
        slug: 'features',
        title: 'Features',
        label: 'Features',
        description: `What ${project.name} can do.`,
        order: ORDER.features,
        kind: 'features',
        body: '',
      },
      {
        slug: 'install',
        title: 'Install',
        label: 'Install',
        description: `How to install ${project.name}.`,
        order: ORDER.install,
        kind: 'markdown',
        body: buildInstallBody(project, manifest),
      },
      {
        slug: 'screenshots',
        title: 'Screenshots',
        label: 'Screenshots',
        description: `Pictures of ${project.name} in use.`,
        order: ORDER.screenshots,
        kind: 'screenshots',
        body: '',
      },
      {
        slug: 'permissions',
        title: 'Permissions explained',
        label: 'Permissions',
        description: `What each permission of ${project.name} allows, and why it is needed.`,
        order: ORDER.permissions,
        kind: 'markdown',
        body: buildPermissionsBody(config.site.repoUrl, repoRoot, project, projectRoot, manifest),
      },
      ...readDocsPages(config.site.repoUrl, repoRoot, project, projectRoot),
    ];

    const have = new Set(pages.map((page) => page.slug));
    if (ownFolder) {
      pages.push(...readReadmePages(config.site.repoUrl, repoRoot, project, projectRoot, have));
    }

    const releases = github ? await github.releases(project.repoUrl) : undefined;
    if (releases) usedGithub = true;
    const tags = ownFolder && isRepoRoot(projectRoot) ? gitTags(projectRoot) : [];

    const changelogParts = [
      `The release notes are on ${mdLink('GitHub Releases', `${repoBase(project)}/releases`)}.`,
    ];
    if (releases && releases.length > 0) changelogParts.push(releasesMarkdown(releases));
    else if (tags.length > 0) changelogParts.push(tagsMarkdown(project, tags));

    pages.push({
      slug: 'changelog',
      title: 'Changelog',
      label: 'Changelog',
      description: `Changes in each release of ${project.name}.`,
      order: ORDER.changelog,
      kind: 'markdown',
      body: `${changelogParts.join('\n\n')}\n`,
    });

    if (github) {
      const roadmap = await github.roadmap(project.repoUrl);
      if (roadmap) {
        usedGithub = true;
        const roadmapPage = buildRoadmapPage(project, roadmap);
        if (roadmapPage) pages.push(roadmapPage);
      }
    }

    if (ownFolder) {
      const sourcePage = buildSourcePage(project, projectRoot);
      if (sourcePage) pages.push(sourcePage);
    }

    pages.push(
      {
        slug: 'privacy',
        title: 'Privacy policy',
        label: 'Privacy policy',
        description: `What data ${project.name} collects, stores and sends.`,
        order: ORDER.privacy,
        kind: 'markdown',
        body: project.legal
          ? renderPrivacy(project, project.legal)
          : `${aside('caution', 'Needs review', 'Add `legal` for this project in site.config.json.')}\n`,
      },
      {
        slug: 'terms',
        title: 'Terms of use',
        label: 'Terms of use',
        description: `Terms for using ${project.name}.`,
        order: ORDER.terms,
        kind: 'markdown',
        body: project.legal
          ? renderTerms(project, project.legal)
          : `${aside('caution', 'Needs review', 'Add `legal` for this project in site.config.json.')}\n`,
      },
      {
        slug: 'support',
        title: 'Support',
        label: 'Support',
        description: `How to get help with ${project.name}.`,
        order: ORDER.support,
        kind: 'markdown',
        body: buildSupportBody(project, manifest),
      },
    );

    pages.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

    const history: HistoryEntry[] =
      releases && releases.length > 0
        ? releases.map((release) => ({
            name: release.tag,
            date: release.date || undefined,
            url: release.url,
          }))
        : tags.map((tag) => ({
            name: tag.name,
            date: tag.date,
            url: `${repoBase(project)}/tree/${encodeURIComponent(tag.name)}`,
          }));

    projects.push({
      slug: project.slug,
      name: project.name,
      typeLabel: 'Browser extension',
      repoUrl: project.repoUrl,
      summary: project.summary,
      license: project.license ?? 'MIT',
      version: manifest?.version,
      manifestVersion: manifest?.manifestVersion,
      installUrl: project.install?.url,
      storeLinks: project.storeLinks ?? [],
      features,
      shots,
      pages,
      history,
      updated: ownFolder ? lastCommitDate(projectRoot) : undefined,
    });
  }

  return {
    data: {
      site: config.site,
      projects,
      sitePages: buildSitePages(projects),
      githubData: usedGithub,
    },
    assets,
  };
}
