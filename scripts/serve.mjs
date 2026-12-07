// Static server for the skins' pages and tests.
//
//   /mapml/...  the MapML.js build (node_modules/@maps4html/mapml/dist, a
//               symlink to ../mapml.js when installed with file:)
//   /...        this repository
//
// Usage: node scripts/serve.mjs   (PORT defaults to 30200)
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const MAPML = join(ROOT, 'node_modules', '@maps4html', 'mapml', 'dist');
const PORT = Number(process.env.PORT) || 30200;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.map': 'application/json',
  '.mapml': 'text/mapml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

function resolvePath(pathname) {
  const [base, rest] = pathname.startsWith('/mapml/')
    ? [MAPML, pathname.slice('/mapml/'.length)]
    : [ROOT, pathname.slice(1)];
  const file = normalize(join(base, decodeURIComponent(rest)));
  return file === base || file.startsWith(base + sep) ? file : null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  let file = resolvePath(pathname);
  try {
    if (!file) throw new Error('outside root');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    await stat(file);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
    return;
  }
  res.writeHead(200, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-store'
  });
  createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Serving http://localhost:${PORT}/`));
