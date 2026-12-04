// Local-only web server for the task tracker. No internet access, no install needed.
// It only listens on 127.0.0.1 (this computer). Nobody else on the network can open it.
// Start: run the VS Code task "Start task tracker" (or: node serve.js). Stop: Ctrl+C in its terminal.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 5500;
const HOST = '127.0.0.1';
const ROOT = __dirname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(ROOT, '.' + (urlPath === '/' ? '/index.html' : urlPath));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, HOST, () => {
  console.log(`Task tracker running at http://${HOST}:${PORT}  (this computer only)`);
  console.log('Press Ctrl+C to stop.');
});
