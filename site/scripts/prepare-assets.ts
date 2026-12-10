// Runs before `next dev` and `next build`: reads ../site.config.json (plus docs/ and extensions/),
// writes .generated/site-data.json and copies project screenshots into public/<slug>/screenshots/.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { buildSiteData } from './lib/build-data.ts';
import { githubClient } from './lib/github.ts';
import type { SiteConfig } from './lib/types.ts';

const siteDir = resolve(import.meta.dirname, '..');
const repoRoot = resolve(siteDir, '..');
const configPath = join(siteDir, 'site.config.json');
const generatedDir = join(siteDir, '.generated');
const publicDir = join(siteDir, 'public');

if (!existsSync(configPath)) {
  console.error(`Missing ${configPath}`);
  process.exit(1);
}

const config = JSON.parse(readFileSync(configPath, 'utf8')) as SiteConfig;
const offline = process.env.OFFLINE_BUILD === '1';
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const github = offline ? undefined : githubClient(token, (msg) => console.warn(`warn: ${msg}`));

const { data, assets } = await buildSiteData({ config, repoRoot, github });

mkdirSync(generatedDir, { recursive: true });
writeFileSync(join(generatedDir, 'site-data.json'), `${JSON.stringify(data, null, 2)}\n`);

for (const asset of assets) {
  const target = join(publicDir, asset.to);
  mkdirSync(dirname(target), { recursive: true });
  cpSync(asset.from, target);
}

const pageCount = data.projects.reduce((sum, p) => sum + p.pages.length, 0) + data.sitePages.length + 1;
console.log(
  `prepare-assets: ${data.projects.length} projects, ${pageCount} pages, ${assets.length} screenshots (githubData=${data.githubData}).`,
);
