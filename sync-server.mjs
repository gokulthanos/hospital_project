// Local demo sync relay (no dependencies).
//
// Why: the Patient app (port 5175) and Hospital app (5174) are different
// origins, so browser localStorage is NOT shared between them. This tiny
// server lets both apps push/pull the same clinic state document so e.g.
// a token joined in the Patient app appears in the Hospital dashboards.
//
// Run:  node sync-server.mjs        (port 5199, CORS open for localhost dev)
// Stop: Ctrl+C. State persists to sync-data.json (gitignored).
// If this server is not running, both apps fall back to localStorage only.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = process.env.SYNC_PORT || 5199;
const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'sync-data.json');

let rev = 0;
let state = null;
let updatedAt = null;
try {
  const saved = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  rev = saved.rev || 0;
  state = saved.state || null;
  updatedAt = saved.updatedAt || null;
} catch {
  // first run — no saved state yet
}

function persist() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ rev, state, updatedAt }), 'utf8');
  } catch {
    // ignore write errors (e.g. read-only fs) — in-memory state still works
  }
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();

  const send = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(obj));
  };

  if (req.method === 'GET' && req.url === '/health') return send(200, { ok: true, rev });
  if (req.method === 'GET' && req.url === '/state') return send(200, { rev, state, updatedAt });

  if (req.method === 'PUT' && req.url === '/state') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 5_000_000) req.destroy(); // sanity cap
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body || '{}');
        if (!parsed.state || !Array.isArray(parsed.state.doctors)) return send(400, { error: 'invalid state' });
        rev += 1;
        state = parsed.state;
        updatedAt = new Date().toISOString();
        persist();
        return send(200, { rev, updatedAt });
      } catch {
        return send(400, { error: 'invalid JSON' });
      }
    });
    return;
  }

  return send(404, { error: 'not found' });
});

server.listen(PORT, () => {
  console.log(`sync-server listening on http://localhost:${PORT} (rev=${rev})`);
});
