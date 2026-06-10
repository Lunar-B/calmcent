const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 8086;
const wishesFile = path.join(__dirname, 'data', 'wishes.json');
const mimeTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };

function readWishes() {
  try {
    if (!fs.existsSync(wishesFile)) return [];
    return JSON.parse(fs.readFileSync(wishesFile, 'utf-8'));
  } catch { return []; }
}

function writeWishes(wishes) {
  const dir = path.dirname(wishesFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(wishesFile, JSON.stringify(wishes, null, 2), 'utf-8');
}

function sendJSON(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => { try { resolve(JSON.parse(body)); } catch { resolve({}); } });
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const method = req.method;

  // API routes
  if (url.pathname === '/api/wishes' && method === 'GET') {
    return sendJSON(res, 200, readWishes());
  }

  if (url.pathname === '/api/wishes' && method === 'POST') {
    parseBody(req).then(body => {
      const wishes = readWishes();
      const wish = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: body.name || 'Anonymous', message: body.message || '', color: body.color || '#0A84FF', createdAt: Date.now() };
      wishes.unshift(wish);
      writeWishes(wishes);
      sendJSON(res, 201, wish);
    });
    return;
  }

  if (url.pathname.startsWith('/api/wishes/') && method === 'PUT') {
    const id = url.pathname.split('/')[3];
    parseBody(req).then(body => {
      let wishes = readWishes();
      const idx = wishes.findIndex(w => w.id === id);
      if (idx === -1) return sendJSON(res, 404, { error: 'Not found' });
      if (body.name) wishes[idx].name = body.name;
      if (body.message) wishes[idx].message = body.message;
      writeWishes(wishes);
      sendJSON(res, 200, wishes[idx]);
    });
    return;
  }

  if (url.pathname.startsWith('/api/wishes/') && method === 'DELETE') {
    const id = url.pathname.split('/')[3];
    let wishes = readWishes();
    wishes = wishes.filter(w => w.id !== id);
    writeWishes(wishes);
    sendJSON(res, 200, { deleted: true });
    return;
  }

  // Static files
  let filePath = path.join(__dirname, url.pathname === '/' ? 'index.html' : url.pathname);
  const ext = path.extname(filePath);
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, '0.0.0.0', () => console.log(`Server running on port ${port}`));
