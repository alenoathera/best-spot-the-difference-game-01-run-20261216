// Local static server for Stormglass Almanac (Node 22+, standard library only).
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameRoot = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const argv = process.argv.slice(2);
const portIdx = argv.indexOf('--port');
const parsedPort = portIdx >= 0 ? Number(argv[portIdx + 1]) : 8080;
const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 8080;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer((req, res) => {
  const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
  let cleanPath: string;
  try {
    cleanPath = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end('Bad request');
    return;
  }
  if (cleanPath.endsWith('/')) cleanPath += 'index.html';
  const target = resolve(join(gameRoot, normalize(cleanPath)));
  if (target !== gameRoot && !target.startsWith(gameRoot + sep)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' }).end('Forbidden');
    return;
  }
  let fileSize = 0;
  try {
    const info = statSync(target);
    if (!info.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    fileSize = info.size;
  } catch {
    res.writeHead(404).end('Not found');
    return;
  }
  const contentType = MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, {
    'content-type': contentType,
    'content-length': fileSize,
    'cache-control': 'no-store',
  });
  createReadStream(target).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Stormglass Almanac serving game/ at http://127.0.0.1:${port}`);
});
