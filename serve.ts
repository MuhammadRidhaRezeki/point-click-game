// Ember & the Lantern Fox — local static server for play-testing.
// Serves game/ at http://localhost:8080 with no network requests of its own.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const safePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  if (safePath.includes('..')) {
    res.writeHead(400);
    res.end('bad path');
    return;
  }
  try {
    const body = await readFile(join(gameDir, safePath));
    res.writeHead(200, { 'content-type': MIME_TYPES[extname(safePath)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});

server.listen(8080, () => {
  console.log('Ember & the Lantern Fox — serving game/ at http://localhost:8080');
});
