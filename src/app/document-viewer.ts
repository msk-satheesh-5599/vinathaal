import { Component, computed, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';
import { PAPERS } from './papers';
import { BOOKS } from './books';

@Component({
  selector: 'app-document-viewer',
  imports: [RouterLink],
  template: `
    <div class="viewer-shell">
      <header><a routerLink="/" class="viewer-brand">P· <span>papersangam</span></a><a routerLink="/states/tamil-nadu" fragment="explore">← Paper library</a><a routerLink="/states/tamil-nadu" fragment="books">Textbooks</a></header>
      @if (entry(); as doc) {
        <main>
          <div class="viewer-heading"><div><span class="eyebrow">TAMIL NADU · {{ kind() === 'book' ? 'TEXTBOOK' : 'QUESTION PAPER' }}</span><h1>{{ titleText() }}</h1><p>{{ description() }}</p></div></div>
          <div class="viewer-actions">
            @if (pdfUrl()) {
              <a [href]="downloadUrl()" class="download">{{ bundlePage() ? 'Download source PDF' : 'Download PDF' }} ↓</a>
              <a [href]="originalUrl()" target="_blank" rel="noopener noreferrer">Open original source ↗</a>
            } @else {
              <a [href]="originalUrl()" target="_blank" rel="noopener noreferrer" class="download">Open source archive ↗</a>
            }
            @if (kind() === 'paper' && doc.id === 'SSLC-2026-Mathematics') {<a routerLink="/states/tamil-nadu/papers/sslc/2026/mathematics">Worked answers ↗</a>}
          </div>
          @if (pdfUrl()) {
            <div class="pdf-frame"><iframe [src]="safePdfUrl()" [title]="titleText() + ' PDF'" loading="lazy"></iframe></div>
            @if (bundlePage()) {<p class="viewer-help">The {{ doc.subject }} paper starts on page {{ bundlePage() }} of the DGE source PDF. A download includes the full source file.</p>}
            <p class="viewer-help">If the PDF does not appear in your browser, use <a [href]="downloadUrl()">Download PDF</a> or <a [href]="originalUrl()" target="_blank" rel="noopener noreferrer">open the original source</a>.</p>
          } @else {
            <div class="archive-fallback"><h2>No direct PDF is available for this collection yet.</h2><p>The verified source archive lists the papers for this year. Open it to choose a subject. We will add direct PDF downloads as their individual links are verified.</p><a [href]="originalUrl()" target="_blank" rel="noopener noreferrer">View source archive ↗</a></div>
          }
          @if (kind() === 'book') {<p class="source-note">Textbook PDF mirror: Padanool. Publisher: Tamil Nadu SCERT. <a href="https://textbookcorp.tn.gov.in/textbook1.php" target="_blank" rel="noopener noreferrer">Publisher's textbook catalog ↗</a> Check the edition against your exam year.</p>}
        </main>
      } @else {<main class="not-found"><h1>Document not found</h1><a routerLink="/states/tamil-nadu">Return to the library</a></main>}
    </div>`,
  styles: [`
    :host{display:block;background:#f7f6f2;min-height:100vh;color:#1b2630;font-family:'DM Sans',sans-serif}.viewer-shell header{height:72px;padding:0 max(5vw,24px);display:flex;align-items:center;gap:30px;border-bottom:1px solid #dfe5df;background:white}.viewer-shell header a{font-size:12px;font-weight:800}.viewer-brand{font:800 25px Manrope,sans-serif!important;color:#178662;margin-right:auto}.viewer-brand span{color:#1b2630;font-size:20px}.viewer-shell main{max-width:1200px;margin:auto;padding:46px 24px 70px}.eyebrow{font-size:10px;letter-spacing:2px;font-weight:800;color:#178662}.viewer-heading h1{font:800 clamp(28px,4vw,47px)/1.15 Manrope,sans-serif;letter-spacing:-2px;margin:12px 0}.viewer-heading p{color:#66717a;font-size:13px}.viewer-actions{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:27px 0}.viewer-actions a,.archive-fallback a{border:1px solid #cbd9cf;border-radius:6px;padding:12px 16px;font-size:12px;font-weight:800;background:white}.viewer-actions a.download,.archive-fallback a{background:#178662;color:white;border-color:#178662}.pdf-frame{height:min(76vh,920px);min-height:480px;border:1px solid #d7e1d9;border-radius:8px;overflow:hidden;background:#e8ebe8}.pdf-frame iframe{width:100%;height:100%;border:0}.viewer-help,.source-note{font-size:12px;color:#596861;line-height:1.7}.viewer-help a,.source-note a{font-weight:800;color:#178662;text-decoration:underline}.archive-fallback{padding:50px;background:white;border:1px solid #e1e8e1;border-radius:8px}.archive-fallback h2{font:800 23px Manrope,sans-serif}.archive-fallback p{max-width:600px;color:#66717a;line-height:1.7;margin-bottom:28px}.not-found{min-height:60vh}
  `]
})
export class DocumentViewer {
  readonly kind = signal<'paper' | 'book'>('paper');
  readonly id = signal('');
  readonly page = signal(0);
  readonly entry = computed(() => this.kind() === 'paper' ? PAPERS.find(p => p.id === this.id()) : BOOKS.find(b => b.id === this.id()));
  readonly bundlePage = computed(() => { const doc = this.entry(); return doc && 'bundlePage' in doc ? doc.bundlePage || 0 : 0; });
  readonly pdfUrl = computed(() => {
    const doc = this.entry();
    if (!doc || ('kind' in doc && doc.kind === 'collection')) return '';
    return `/api/pdf/${this.kind()}/${this.id()}`;
  });
  readonly downloadUrl = computed(() => `${this.pdfUrl()}?download=1`);
  readonly safePdfUrl = computed(() => {
    const originalPage = Number(this.originalUrl().match(/#page=(\d+)/)?.[1] || 0);
    const page = this.page() || originalPage;
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl() + (page ? `#page=${page}` : ''));
  });
  readonly originalUrl = computed(() => this.entry()?.url || '');
  readonly titleText = computed(() => {
    const doc = this.entry();
    if (!doc) return '';
    if ('edition' in doc) return `Class ${doc.level === 'SSLC' ? '10' : '12'} ${doc.subject}${doc.volume ? ` · Volume ${doc.volume}` : ''} · ${doc.medium} medium`;
    return `${doc.level} ${doc.year} · ${doc.subject === 'All subjects' ? 'All subjects' : doc.subject}`;
  });
  readonly description = computed(() => {
    const doc = this.entry();
    if (!doc) return '';
    if ('edition' in doc) return `${doc.edition} · Tamil Nadu SCERT textbook · external PDF mirror`;
    return `${doc.session} session · ${doc.source === 'DGE' ? 'Official DGE source' : doc.source + ' archive'}${doc.languages?.length ? ' · ' + doc.languages.join(' + ') : ''}`;
  });

  constructor(route: ActivatedRoute, private sanitizer: DomSanitizer, title: Title, meta: Meta) {
    route.paramMap.subscribe(params => {
      this.kind.set(params.get('type') === 'book' ? 'book' : 'paper');
      this.id.set(params.get('id') || '');
      title.setTitle(`${this.titleText()} | PaperSangam`);
      meta.updateTag({ name: 'description', content: `View and download ${this.titleText()} with its original source.` });
    });
    route.queryParamMap.subscribe(params => this.page.set(Number(params.get('page') || 0)));
  }
}
