import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { PAPERS } from './papers';
import { BOOKS } from './books';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'states/tamil-nadu', renderMode: RenderMode.Prerender },
  { path: 'states/tamil-nadu/papers/sslc/2026/mathematics', renderMode: RenderMode.Prerender },
  {
    path: 'states/tamil-nadu/view/:type/:id',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: async () => [
      ...PAPERS.map(p => ({ type: 'paper', id: p.id })),
      ...BOOKS.map(b => ({ type: 'book', id: b.id }))
    ]
  },
  { path: '**', renderMode: RenderMode.Client }
];
