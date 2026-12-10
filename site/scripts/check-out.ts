// Verifies the exported site in out/:
// - Total output file count stays below 19,000 (Cloudflare's 20,000 file limit with headroom).
// - Every internal href and image src in HTML points to an existing file in out/.
// - Pagefind bundle, sitemap.xml, robots.txt, llms.txt and 404.html all exist.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const MAX_FILES = 19_000;
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

if (!existsSync(out)) {
  console.error(`Missing ${out}. Run pnpm build first.`);
  process.exit(1);
}

const allFiles: string[] = [];
function walk(dir: string): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else allFiles.push(full);
  }
}
walk(out);

const errors: string[] = [];
if (allFiles.length > MAX_FILES) {
  errors.push(`Output has ${allFiles.length} files, above the ${MAX_FILES} CI cap.`);
}

for (const required of [
  'index.html',
  '404.html',
  'sitemap.xml',
  'sitemap-index.xml',
  'robots.txt',
  'llms.txt',
  'pagefind/pagefind.js',
]) {
  if (!existsSync(join(out, required))) errors.push(`Missing required output file: ${required}`);
}

function targetExists(rawUrl: string): boolean {
  const clean = decodeURI((rawUrl.split(/[?#]/)[0] ?? '').trim());
  if (clean === '' || !clean.startsWith('/') || clean.startsWith('//')) return true;
  const full = join(out, clean.slice(1));
  if (existsSync(full) && statSync(full).isFile()) return true;
  if (existsSync(join(full, 'index.html'))) return true;
  if (existsSync(`${full}.html`)) return true;
  return false;
}

const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));
const LINK_RE = /\b(?:href|src)="(\/[^"]*)"/g;
const broken: string[] = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const pageName = relative(out, file).replaceAll('\\', '/');
  for (const match of html.matchAll(LINK_RE)) {
    const url = match[1] ?? '';
    if (!targetExists(url)) broken.push(`${pageName} -> ${url}`);
  }
}

if (broken.length > 0) {
  errors.push(`Broken internal links (${broken.length}):\n  ${broken.slice(0, 20).join('\n  ')}`);
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(
  `check-out OK: ${allFiles.length} files (limit ${MAX_FILES}), ${htmlFiles.length} HTML pages, 0 broken internal links.`,
);
