import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { gzipSync } from 'node:zlib';
import ts from 'typescript';

const root = process.cwd();
const browser = join(root, 'dist', 'papersangam', 'browser');
const files = {};
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { await walk(path); continue; }
    const key = '/' + relative(browser, path).replaceAll('\\', '/');
    const data = await readFile(path);
    files[key] = { type: mime[extname(path)] || 'application/octet-stream', data: gzipSync(data, { level: 9 }).toString('base64') };
    if (key === '/index.html') files['/'] = files[key];
    else if (key.endsWith('/index.html')) files[key.slice(0, -11)] = files[key];
  }
}

async function catalog(file, exportName) {
  const source = await readFile(join(root, 'src', 'app', file), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return (await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64')))[exportName];
}

await walk(browser);
const papers = await catalog('papers.ts', 'PAPERS');
const books = await catalog('books.ts', 'BOOKS');
const worker = `
const files = ${JSON.stringify(files)};
const papers = ${JSON.stringify(papers)};
const books = ${JSON.stringify(books)};
const paperById = new Map(papers.map(p => [p.id, p]));
const bookById = new Map(books.map(b => [b.id, b]));
const json = value => new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json; charset=utf-8' } });
function asset(key) {
  const file = files[key] || files[key + '/'] || files['/index.csr.html'];
  const bytes = Uint8Array.from(atob(file.data), c => c.charCodeAt(0));
  const body = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(body, { headers: { 'content-type': file.type, 'cache-control': key.match(/-[A-Z0-9]{8}\\.(js|css)$/) ? 'public, max-age=31536000, immutable' : 'public, max-age=300' } });
}
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    if (path === '/api/health') return json({ status: 'ok' });
    if (path === '/api/papers') {
      const q = url.searchParams;
      return json({ papers: papers.filter(p => (!q.has('level') || p.level === q.get('level').toUpperCase()) && (!q.has('year') || p.year === Number(q.get('year'))) && (!q.has('subject') || p.subject.toLowerCase().includes(q.get('subject').toLowerCase())) && (!q.has('language') || p.languages?.some(x => x.toLowerCase() === q.get('language').toLowerCase()))) });
    }
    if (path === '/api/books') return json({ books });
    const pdf = path.match(/^\\/api\\/pdf\\/(paper|book)\\/([^/]+)$/);
    if (pdf) {
      const doc = (pdf[1] === 'paper' ? paperById : bookById).get(pdf[2]);
      if (!doc || doc.kind === 'collection') return new Response('PDF not found', { status: 404 });
      try {
        const source = new URL(doc.url.split('#')[0]);
        if (source.protocol !== 'https:') return new Response('Invalid source', { status: 502 });
        const headers = new Headers();
        if (request.headers.has('range')) headers.set('range', request.headers.get('range'));
        const upstream = await fetch(source, { headers, signal: AbortSignal.timeout(120000) });
        const type = upstream.headers.get('content-type') || '';
        if (!upstream.ok || !/pdf|application\\/x-download|application\\/octet-stream/i.test(type)) return new Response('Source PDF is unavailable', { status: 502 });
        const responseHeaders = new Headers({ 'content-type': 'application/pdf', 'content-disposition': (url.searchParams.get('download') === '1' ? 'attachment' : 'inline') + '; filename="' + doc.id + '.pdf"' });
        for (const name of ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) if (upstream.headers.has(name)) responseHeaders.set(name, upstream.headers.get(name));
        return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
      } catch { return new Response('Source PDF is unavailable', { status: 502 }); }
    }
    if (path === '/robots.txt') return new Response('User-agent: *\\nAllow: /\\nSitemap: ' + url.origin + '/sitemap.xml\\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (path === '/sitemap.xml') {
      const paths = ['/', '/states/tamil-nadu', '/states/tamil-nadu/papers/sslc/2026/mathematics', ...papers.map(p => '/states/tamil-nadu/view/paper/' + encodeURIComponent(p.id)), ...books.map(b => '/states/tamil-nadu/view/book/' + encodeURIComponent(b.id))];
      return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + paths.map(p => '<url><loc>' + url.origin + p + '</loc></url>').join('') + '</urlset>', { headers: { 'content-type': 'application/xml; charset=utf-8' } });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    if (path.startsWith('/view/') || path.startsWith('/papers/sslc/2026/mathematics')) return Response.redirect(url.origin + '/states/tamil-nadu' + path, 301);
    if (!files[path] && !files[path + '/'] && path.includes('.')) return new Response('Not found', { status: 404 });
    return asset(path);
  }
};
`;
const target = join(root, 'dist', 'server');
await mkdir(target, { recursive: true });
await writeFile(join(target, 'index.js'), worker);
console.log(`Sites worker: ${Object.keys(files).length} routes/assets, ${papers.length} papers, ${books.length} books`);
