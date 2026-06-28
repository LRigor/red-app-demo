import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const port = Number(process.env.PORT || 3000);

const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
};

function resolveRequestPath(url = '/') {
  const pathname = decodeURIComponent(new URL(url, `http://localhost:${port}`).pathname);
  const cleanPath = normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = resolve(join(root, cleanPath));
  if (filePath !== root && !filePath.startsWith(root + sep)) return null;
  return filePath;
}

function sendFile(res, filePath) {
  const ext = extname(filePath);
  res.writeHead(200, {
    'Content-Type': types[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  createReadStream(filePath).pipe(res);
}

createServer((req, res) => {
  const requested = resolveRequestPath(req.url);
  const indexPath = join(root, 'index.html');

  if (!requested) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const filePath = existsSync(requested) && statSync(requested).isDirectory()
    ? join(requested, 'index.html')
    : requested;

  if (existsSync(filePath) && statSync(filePath).isFile()) {
    sendFile(res, filePath);
    return;
  }

  sendFile(res, indexPath);
}).listen(port, () => {
  console.log(`Serving dist at http://localhost:${port}`);
});
