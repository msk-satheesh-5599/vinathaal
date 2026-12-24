import { Routes } from '@angular/router';
import { Home } from './app';
import { Maths2026 } from './maths2026';
import { DocumentViewer } from './document-viewer';
import { StateLaunch } from './state-launch';

export const routes: Routes = [
  { path: '', component: StateLaunch },
  { path: 'states/tamil-nadu', component: Home },
  { path: 'states/tamil-nadu/papers/sslc/2026/mathematics', component: Maths2026 },
  { path: 'states/tamil-nadu/view/:type/:id', component: DocumentViewer },
  { path: 'papers/sslc/2026/mathematics', redirectTo: 'states/tamil-nadu/papers/sslc/2026/mathematics' },
  { path: 'view/:type/:id', redirectTo: 'states/tamil-nadu/view/:type/:id' },
  { path: '**', redirectTo: '' }
];
