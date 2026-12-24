'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const port = Number(process.env.PORT || 8014);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port');
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/dashboard.css', ['dashboard.css', 'text/css']],
  ['/dashboard.js', ['dashboard.js', 'text/javascript']],
  ['/state.json', ['state.json', 'application/json']]
]);
const server = http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'");
  const hosts = new Set(['127.0.0.1:' + port, 'localhost:' + port]);
  if (!hosts.has(req.headers.host)) { res.writeHead(400); res.end('Invalid host'); return; }
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
  let route;
  try { route = new URL(req.url, 'http://127.0.0.1:' + port).pathname; }
  catch { res.writeHead(400); res.end(); return; }
  const file = files.get(route);
  if (!file) { res.writeHead(404); res.end('Not found'); return; }
  fs.readFile(path.join(root, file[0]), (error, data) => {
    if (error) { res.writeHead(503); res.end('Preview unavailable'); return; }
    res.writeHead(200, { 'Content-Type': file[1] + '; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => console.log('MistDory backstage: http://127.0.0.1:' + port + '/'));
