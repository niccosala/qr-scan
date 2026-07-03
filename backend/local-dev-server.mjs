import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { onRequestOptions, onRequestPost } from './functions/api/submit.js';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const distDir = join(rootDir, 'frontend/dist');
const env = await loadDevVars(join(rootDir, '.dev.vars'));
const port = Number(process.env.PORT || 8788);

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

if (!existsSync(join(distDir, 'index.html'))) {
  console.error('frontend/dist non trovato. Esegui prima: npm run build');
  process.exit(1);
}

createServer(async (nodeRequest, nodeResponse) => {
  try {
    const url = new URL(nodeRequest.url || '/', `http://localhost:${port}`);

    if (url.pathname === '/api/submit') {
      const request = await toWebRequest(nodeRequest, url);
      const response =
        nodeRequest.method === 'OPTIONS'
          ? await onRequestOptions({ request, env })
          : await onRequestPost({ request, env });

      await sendWebResponse(nodeResponse, response);
      return;
    }

    await serveStaticFile(url.pathname, nodeResponse);
  } catch (error) {
    console.error(error);
    nodeResponse.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    nodeResponse.end('Errore interno.');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`QR form locale: http://localhost:${port}`);
});

async function serveStaticFile(pathname, nodeResponse) {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const normalizedPath = normalize(requestedPath).replace(/^(\.\.[/\\])+/, '');
  const filePath = join(distDir, normalizedPath);
  const fallbackPath = join(distDir, 'index.html');

  try {
    const content = await readFile(filePath);
    nodeResponse.writeHead(200, {
      'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream',
    });
    nodeResponse.end(content);
  } catch {
    const content = await readFile(fallbackPath);
    nodeResponse.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    nodeResponse.end(content);
  }
}

async function toWebRequest(nodeRequest, url) {
  const chunks = [];

  for await (const chunk of nodeRequest) {
    chunks.push(chunk);
  }

  return new Request(url, {
    method: nodeRequest.method,
    headers: nodeRequest.headers,
    body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
  });
}

async function sendWebResponse(nodeResponse, response) {
  const headers = Object.fromEntries(response.headers.entries());
  nodeResponse.writeHead(response.status, headers);
  nodeResponse.end(Buffer.from(await response.arrayBuffer()));
}

async function loadDevVars(filePath) {
  if (!existsSync(filePath)) {
    return process.env;
  }

  const content = await readFile(filePath, 'utf8');
  const parsed = {};

  for (const line of content.split('\n')) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    parsed[key] = value.replace(/^["']|["']$/g, '');
  }

  return { ...process.env, ...parsed };
}
