import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createDestravaApi } from './apiHandler.mjs';

const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.join(process.cwd(), 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
};

const api = createDestravaApi({
  dbPath: process.env.DESTRAVAFIT_DB_PATH || path.join(process.cwd(), 'data', 'destravafit.db'),
});

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  if (url.pathname.startsWith('/api/')) {
    void api.middleware(req, res);
    return;
  }

  // Opcionalmente serve a build SPA (dist/) em produção self-hosted
  if (fs.existsSync(DIST_DIR)) {
    const safeRel = path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, '');
    let filePath = path.join(DIST_DIR, safeRel === '/' ? 'index.html' : safeRel);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.statusCode = 404;
  res.end('DestravaFIT API Server online. Execute `npm run build` para servir o frontend.');
});

server.listen(PORT, HOST, () => {
  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : PORT;
  console.log(`[DestravaFIT Server] READY:${actualPort} — API e banco SQLite ativos em http://${HOST}:${actualPort}`);
});

const shutdown = () => {
  api.close();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
