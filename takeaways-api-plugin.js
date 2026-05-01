import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Same folder as vite.config / package.json — your notes live here on disk. */
export const TAKEAWAYS_FILE = path.join(__dirname, 'takeaways.json');

function takeawaysMiddleware(req, res, next) {
  const url = (req.url || '').split('?')[0];
  if (url !== '/api/takeaways') {
    next();
    return;
  }

  if (req.method === 'GET') {
    try {
      if (!fs.existsSync(TAKEAWAYS_FILE)) {
        res.setHeader('Content-Type', 'application/json');
        res.end('{}');
        return;
      }
      const data = fs.readFileSync(TAKEAWAYS_FILE, 'utf-8');
      JSON.parse(data);
      res.setHeader('Content-Type', 'application/json');
      res.end(data);
    } catch (e) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: String(e.message) }));
    }
    return;
  }

  if (req.method === 'POST') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks).toString('utf-8');
        const parsed = JSON.parse(body);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          throw new Error('Expected JSON object');
        }
        fs.writeFileSync(TAKEAWAYS_FILE, `${JSON.stringify(parsed, null, 2)}\n`, 'utf-8');
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: String(e.message) }));
      }
    });
    return;
  }

  res.statusCode = 405;
  res.end();
}

export function takeawaysApiPlugin() {
  return {
    name: 'takeaways-api',
    configureServer(server) {
      server.middlewares.use(takeawaysMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(takeawaysMiddleware);
    },
  };
}
