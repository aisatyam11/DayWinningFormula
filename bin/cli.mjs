#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
if (args.includes('--mcp')) {
  await import('../mcp/server.mjs');
} else {
  const __dirname = fileURLToPath(new URL('.', import.meta.url));
  const distDir = resolve(__dirname, '..', 'dist');
  const port = Number(process.env.PORT || 4173);

  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
  };

  const server = createServer(async (req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    const safePath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
    let target = resolve(distDir, safePath);
    if (!target.startsWith(distDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    try {
      const info = await stat(target);
      if (info.isDirectory()) target = join(target, 'index.html');
    } catch {
      target = join(distDir, 'index.html');
    }

    try {
      const content = await readFile(target);
      const ext = extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      res.end(content);
    } catch {
      res.writeHead(404);
      res.end('Not found. Run "npm run build:web" first.');
    }
  });

  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}`;
    console.log(`DayWinningFormula running at ${url}`);
    console.log('Tip: Run "daywinningformula --mcp" to start the MCP server for AI agents.');
    if (!args.includes('--no-open')) {
      const cmd =
        process.platform === 'win32'
          ? ['cmd', ['/c', 'start', '', url]]
          : process.platform === 'darwin'
            ? ['open', [url]]
            : ['xdg-open', [url]];
      spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref();
    }
  });
}
