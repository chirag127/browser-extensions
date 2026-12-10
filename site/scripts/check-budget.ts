// Speed budget: every HTML page in out/ must load at most 300 KB of gzipped first-load JS
// (docs/blog site limit from oriz-kit; tool sites are 220 KB).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 300;
const BUDGET_BYTES = BUDGET_KB * 1024;
const out = resolve(process.cwd(), process.argv[2] ?? 'out');

if (!existsSync(out)) {
  console.error(`Missing ${out}. Run pnpm build first.`);
  process.exit(1);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

function gzip(data: Buffer | string): number {
  return gzipSync(data, { level: 9 }).byteLength;
}

function attr(tag: string, name: string): string | null {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}

function hasAttr(tag: string, name: string): boolean {
  return new RegExp(`\\s${name}(?:\\s|=|>|/)`, 'i').test(tag);
}

function toOutPath(url: string): string | null {
  // Dynamic route chunks are URL-encoded in HTML ([project] -> %5Bproject%5D); files on disk are not.
  const path = decodeURIComponent(url.split(/[?#]/)[0] ?? '');
  if (!path.endsWith('.js') || !path.startsWith('/_next/')) return null;
  return join(out, path.slice(1));
}

const STATIC_IMPORT = /(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+\.js)["']/g;
const gzipCache = new Map<string, number>();

function collect(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  const code = readFileSync(file, 'utf8');
  for (const match of code.matchAll(STATIC_IMPORT)) {
    const spec = match[1];
    if (spec) collect(resolve(dirname(file), spec), seen);
  }
}

function fileGzip(file: string): number {
  const cached = gzipCache.get(file);
  if (cached !== undefined) return cached;
  const size = gzip(readFileSync(file));
  gzipCache.set(file, size);
  return size;
}

const SCRIPT_TAG = /<script\b[^>]*>/gi;
const LINK_TAG = /<link\b[^>]*>/gi;
const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const RSC_PAYLOAD = /^\s*\(?\s*self\.__next_f\s*=|^\s*self\.__next_f\.push\(/;

function isJsonScript(attrs: string, body: string): boolean {
  const type = attr(`<script ${attrs}>`, 'type')?.toLowerCase() ?? '';
  if (type.includes('json')) return true;
  const trimmed = body.trim();
  return trimmed.startsWith('{') || trimmed.startsWith('[');
}

let failed = false;
let maxBytes = 0;
let maxPage = '';
const pages = htmlFiles(out).sort();
const missing = new Set<string>();

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const seen = new Set<string>();
  const add = (url: string | null): void => {
    const path = url ? toOutPath(url) : null;
    if (!path) return;
    if (!existsSync(path)) missing.add(relative(out, path).replaceAll('\\', '/'));
    collect(path, seen);
  };

  for (const [tag] of html.matchAll(SCRIPT_TAG)) {
    if (hasAttr(tag, 'nomodule')) continue;
    add(attr(tag, 'src'));
  }
  for (const [tag] of html.matchAll(LINK_TAG)) {
    const rel = attr(tag, 'rel')?.toLowerCase().split(/\s+/) ?? [];
    if (rel.includes('preload') || rel.includes('modulepreload')) add(attr(tag, 'href'));
  }

  const inline: string[] = [];
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    if (/\ssrc\s*=/i.test(` ${attrs}`) || body.trim().length === 0) continue;
    if (isJsonScript(attrs, body) || RSC_PAYLOAD.test(body)) continue;
    inline.push(body);
  }
  const inlineBytes = inline.length > 0 ? gzip(inline.join('\n')) : 0;
  const total = [...seen].reduce((sum, file) => sum + fileGzip(file), inlineBytes);
  const name = relative(out, page).replaceAll('\\', '/');
  if (total > maxBytes) {
    maxBytes = total;
    maxPage = name;
  }
  if (total > BUDGET_BYTES) {
    failed = true;
    console.error(`FAIL  ${(total / 1024).toFixed(1)} KB  ${name}`);
  }
}

if (missing.size > 0) {
  console.error(`Missing JS files referenced by HTML: ${[...missing].join(', ')}`);
  failed = true;
}

console.log(
  failed
    ? `Budget FAILED (max ${(maxBytes / 1024).toFixed(1)} KB on ${maxPage}, limit ${BUDGET_KB} KB, ${pages.length} pages)`
    : `Budget OK (max ${(maxBytes / 1024).toFixed(1)} KB on ${maxPage}, limit ${BUDGET_KB} KB, ${pages.length} pages)`,
);
process.exit(failed ? 1 : 0);
