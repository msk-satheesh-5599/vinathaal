import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { PAPERS } from './app/papers';
import { BOOKS } from './app/books';
import { Readable } from 'node:stream';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const allowedHosts = ['localhost', '127.0.0.1', ...(process.env['NG_ALLOWED_HOSTS'] || '').split(',').map(host => host.trim()).filter(Boolean)];
const angularApp = new AngularNodeAppEngine({ allowedHosts });

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/papers', (req, res) => {
  const level = String(req.query['level'] || '').toUpperCase();
  const year = Number(req.query['year']);
  const subject = String(req.query['subject'] || '').toLowerCase();
  const language = String(req.query['language'] || '').toLowerCase();
  res.json({
    papers: PAPERS.filter(p =>
      (!level || p.level === level) &&
      (!year || p.year === year) &&
      (!subject || p.subject.toLowerCase().includes(subject)) &&
      (!language || p.languages?.some(value => value.toLowerCase() === language))
    )
  });
});
app.get('/api/books', (_req, res) => res.json({ books: BOOKS }));
app.get('/api/pdf/:type/:id', async (req, res) => {
  const document = req.params.type === 'paper'
    ? PAPERS.find(p => p.id === req.params.id && p.kind !== 'collection')
    : req.params.type === 'book' ? BOOKS.find(b => b.id === req.params.id) : undefined;
  if (!document) { res.status(404).json({ error: 'PDF not found' }); return; }
  try {
    const controller = new AbortController();
    res.on('close', () => controller.abort());
    const headers: Record<string, string> = {};
    if (req.headers.range) headers['Range'] = req.headers.range;
    const upstream = await fetch(document.url.split('#')[0], { headers, signal: AbortSignal.any([controller.signal, AbortSignal.timeout(120000)]) });
    const contentType = upstream.headers.get('content-type')?.toLowerCase() || '';
    if (!upstream.ok || !upstream.body || !(/pdf|application\/x-download|application\/octet-stream/.test(contentType))) {
      res.status(502).json({ error: 'Source PDF is unavailable' }); return;
    }
    res.status(upstream.status);
    res.setHeader('Content-Type', 'application/pdf');
    for (const header of ['content-length', 'accept-ranges', 'etag', 'last-modified', ...(upstream.status === 206 ? ['content-range'] : [])]) {
      const value = upstream.headers.get(header);
      if (value) res.setHeader(header, value);
    }
    res.setHeader('Content-Disposition', `${req.query['download'] === '1' ? 'attachment' : 'inline'}; filename="${document.id}.pdf"`);
    Readable.fromWeb(upstream.body as any).on('error', () => res.destroy()).pipe(res);
  } catch {
    if (!res.headersSent) res.status(502).json({ error: 'Source PDF is unavailable' });
    else res.destroy();
  }
});
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${req.protocol}://${req.get('host')}/sitemap.xml\n`);
});
app.get('/sitemap.xml', (req, res) => {
  const origin = `${req.protocol}://${req.get('host')}`;
  const urls = ['/', '/states/tamil-nadu', '/states/tamil-nadu/papers/sslc/2026/mathematics',
    ...PAPERS.map(p => `/states/tamil-nadu/view/paper/${encodeURIComponent(p.id)}`),
    ...BOOKS.map(b => `/states/tamil-nadu/view/book/${encodeURIComponent(b.id)}`)];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>`);
});

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
