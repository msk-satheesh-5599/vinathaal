import { PAPERS } from '../../src/app/papers';
import { BOOKS } from '../../src/app/books';

const json = (value: unknown) => new Response(JSON.stringify(value), {
  headers: { 'content-type': 'application/json; charset=utf-8' }
});

export default async (request: Request) => {
  const url = new URL(request.url);
  // Netlify serves rewritten functions with the original request URL. Query
  // parameters added in a redirect target are not available to the function.
  const path = url.pathname;
  const pdfMatch = /^\/api\/pdf\/(paper|book)\/([^/]+)$/.exec(path);
  const operation = url.searchParams.get('operation') ??
    (pdfMatch ? 'pdf' : ({
      '/api/health': 'health',
      '/api/papers': 'papers',
      '/api/books': 'books',
      '/robots.txt': 'robots',
      '/sitemap.xml': 'sitemap'
    } as Record<string, string>)[path]);
  if (operation === 'health') return json({ status: 'ok' });
  if (operation === 'books') return json({ books: BOOKS });
  if (operation === 'papers') {
    const q = url.searchParams;
    return json({ papers: PAPERS.filter(p =>
      (!q.has('level') || p.level === q.get('level')?.toUpperCase()) &&
      (!q.has('year') || p.year === Number(q.get('year'))) &&
      (!q.has('subject') || p.subject.toLowerCase().includes(q.get('subject')!.toLowerCase())) &&
      (!q.has('language') || p.languages?.some(value => value.toLowerCase() === q.get('language')!.toLowerCase()))
    ) });
  }
  if (operation === 'robots') return new Response(`User-agent: *\nAllow: /\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  if (operation === 'sitemap') {
    const paths = ['/', '/states/tamil-nadu', '/states/tamil-nadu/papers/sslc/2026/mathematics',
      ...PAPERS.map(p => `/states/tamil-nadu/view/paper/${encodeURIComponent(p.id)}`),
      ...BOOKS.map(b => `/states/tamil-nadu/view/book/${encodeURIComponent(b.id)}`)];
    return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>${url.origin}${path}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
  }
  if (operation !== 'pdf') return json({ error: 'Endpoint not found' });
  const type = url.searchParams.get('type') ?? pdfMatch?.[1];
  const id = url.searchParams.get('id') ?? (pdfMatch ? decodeURIComponent(pdfMatch[2]) : null);
  const doc = type === 'paper' ? PAPERS.find(p => p.id === id && p.kind !== 'collection')
    : type === 'book' ? BOOKS.find(b => b.id === id) : undefined;
  if (!doc) return new Response(JSON.stringify({ error: 'PDF not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
  try {
    const source = new URL(doc.url.split('#')[0]);
    if (source.protocol !== 'https:') throw new Error('Invalid source');
    const headers = new Headers();
    if (request.headers.has('range')) headers.set('range', request.headers.get('range')!);
    const upstream = await fetch(source, { headers, signal: AbortSignal.timeout(120000) });
    const contentType = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !upstream.body || !/pdf|application\/x-download|application\/octet-stream/i.test(contentType)) throw new Error('Source PDF unavailable');
    const responseHeaders = new Headers({
      'content-type': 'application/pdf',
      'content-disposition': `${url.searchParams.get('download') === '1' ? 'attachment' : 'inline'}; filename="${doc.id}.pdf"`
    });
    for (const name of ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return new Response(JSON.stringify({ error: 'Source PDF is unavailable' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
};
