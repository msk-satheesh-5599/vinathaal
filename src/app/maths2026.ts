import { Component, computed, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { MATHS_2026_SOLUTIONS } from './maths2026.data';

const chapterForTopic: Record<string, { name: string; english: number; tamil: number }> = {
  'Relations': { name: 'Relations and Functions', english: 1, tamil: 1 },
  'Functions': { name: 'Relations and Functions', english: 1, tamil: 1 },
  'Sets': { name: 'Relations and Functions', english: 1, tamil: 1 },
  'Number theory': { name: 'Numbers and Sequences', english: 36, tamil: 37 },
  'Series': { name: 'Numbers and Sequences', english: 36, tamil: 37 },
  'Arithmetic series': { name: 'Numbers and Sequences', english: 36, tamil: 37 },
  'Geometric series': { name: 'Numbers and Sequences', english: 36, tamil: 37 },
  'Algebra': { name: 'Algebra', english: 85, tamil: 86 },
  'Linear equations': { name: 'Algebra', english: 85, tamil: 86 },
  'Matrices': { name: 'Algebra', english: 85, tamil: 86 },
  'Quadratics': { name: 'Algebra', english: 85, tamil: 86 },
  'Graphs': { name: 'Algebra', english: 85, tamil: 86 },
  'Geometry': { name: 'Geometry', english: 161, tamil: 165 },
  'Construction': { name: 'Geometry', english: 161, tamil: 165 },
  'Pythagoras': { name: 'Geometry', english: 161, tamil: 165 },
  'Similarity': { name: 'Geometry', english: 161, tamil: 165 },
  'Coordinate geometry': { name: 'Coordinate Geometry', english: 203, tamil: 210 },
  'Straight lines': { name: 'Coordinate Geometry', english: 203, tamil: 210 },
  'Trigonometry': { name: 'Trigonometry', english: 239, tamil: 247 },
  'Mensuration': { name: 'Mensuration', english: 269, tamil: 277 },
  'Statistics': { name: 'Statistics and Probability', english: 301, tamil: 309 },
  'Probability': { name: 'Statistics and Probability', english: 301, tamil: 309 }
};

@Component({
  selector: 'app-maths-2026',
  imports: [FormsModule, RouterLink],
  templateUrl: './maths2026.html',
  styleUrl: './maths2026.scss'
})
export class Maths2026 implements OnDestroy {
  readonly questions = MATHS_2026_SOLUTIONS;
  readonly source = 'https://tnegadge.s3.ap-south-1.amazonaws.com/notification/questbank/SSLC_2026_Q.pdf';
  readonly selectedPart = signal(0);
  readonly search = signal('');
  readonly bookMedium = signal<'English' | 'Tamil'>('English');
  readonly practice = signal(false);
  readonly revealed = signal<Set<number>>(new Set());
  readonly completed = signal<Set<number>>(new Set());
  readonly flagged = signal<Set<number>>(new Set());
  readonly seconds = signal(0);
  private timer?: ReturnType<typeof setInterval>;
  readonly visible = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.questions.filter(item =>
      (!this.selectedPart() || item.part === this.selectedPart()) &&
      (!q || `${item.number} ${item.topic} ${item.prompt} ${item.answer}`.toLowerCase().includes(q))
    );
  });
  readonly clock = computed(() => {
    const s = this.seconds();
    return `${Math.floor(s / 3600).toString().padStart(2, '0')}:${Math.floor((s % 3600) / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  });

  constructor(title: Title, meta: Meta) {
    title.setTitle('2026 Tamil Nadu SSLC Maths Paper & Worked Answers | PaperSangam');
    meta.updateTag({ name: 'description', content: 'Practice the official Tamil Nadu SSLC 2026 Mathematics paper (code 9212) with 44 independent worked solutions, source pages, and a timed practice mode.' });
  }

  sourcePage(number: number): number {
    if (number <= 4) return 78;
    if (number <= 7) return 79;
    if (number <= 11) return 80;
    if (number <= 14) return 81;
    if (number <= 21) return 82;
    if (number <= 28) return 83;
    if (number <= 33) return 84;
    if (number <= 39) return 85;
    if (number <= 43) return 86;
    return 87;
  }

  bookChapter(topic: string): string { return chapterForTopic[topic]?.name || 'Mathematics'; }
  bookPage(topic: string): number {
    const chapter = chapterForTopic[topic];
    return (this.bookMedium() === 'Tamil' ? chapter.tamil : chapter.english) + 6;
  }
  bookId(): string { return `sslc-mathematics-${this.bookMedium().toLowerCase()}`; }
  marksForPart(part: number): number { return [0, 1, 2, 5, 8][part]; }

  isRevealed(number: number): boolean { return !this.practice() || this.revealed().has(number); }
  toggle(set: typeof this.revealed, number: number): void {
    const next = new Set(set());
    if (next.has(number)) next.delete(number); else next.add(number);
    set.set(next);
  }
  startPractice(): void {
    this.practice.set(true);
    this.revealed.set(new Set());
    this.completed.set(new Set());
    this.seconds.set(0);
    clearInterval(this.timer);
    this.timer = setInterval(() => this.seconds.update(value => value + 1), 1000);
  }
  stopPractice(): void { clearInterval(this.timer); this.timer = undefined; this.practice.set(false); }
  ngOnDestroy(): void { clearInterval(this.timer); }
}
