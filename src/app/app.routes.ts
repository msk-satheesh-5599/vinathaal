import { Routes } from '@angular/router';
import { Home } from './app';
import { Maths2026 } from './maths2026';
import { DocumentViewer } from './document-viewer';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'papers/sslc/2026/mathematics', component: Maths2026 },
  { path: 'view/:type/:id', component: DocumentViewer },
  { path: '**', redirectTo: '' }
];
