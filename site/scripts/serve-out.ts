// Tiny static server for out/ that mimics Cloudflare Pages static routing (auto-trailing-slash and 404.html).
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.cwd(), process.argv[2] ?? 'out');
const port = Number(process.env.PORT ?? 4323);

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  const pathname = decodeURIComponent(url.pathname);
  const safe = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(root, safe);

  if (isFile(candidate)) {
    res.writeHead(200, { 'content-type': TYPES[extname(candidate)] ?? 'application/octet-stream' });
    createReadStream(candidate).pipe(res);
    return;
  }
  const indexHtml = join(candidate, 'index.html');
  if (isFile(indexHtml)) {
    if (!pathname.endsWith('/')) {
      res.writeHead(308, { location: `${pathname}/${url.search}` });
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    createReadStream(indexHtml).pipe(res);
    return;
  }
  const notFound = join(root, '404.html');
  if (isFile(notFound)) {
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    createReadStream(notFound).pipe(res);
    return;
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Serving ${root} on http://127.0.0.1:${port}/`);
});
