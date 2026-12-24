import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PAPERS } from './papers';
import { BOOKS } from './books';
import { RouterLink } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';

@Component({ selector: 'app-home', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './app.html', styleUrl: './app.scss' })
export class Home {
  constructor(title: Title, meta: Meta) {
    title.setTitle('Tamil Nadu SSLC & HSC Previous Year Question Papers | PaperSangam');
    meta.updateTag({ name: 'description', content: 'Browse Tamil Nadu SSLC papers from 2012 to 2026 and HSC papers from 2013 to 2026, with clear source labels and independent worked answers for 2026 SSLC Maths.' });
  }
  readonly papers = PAPERS;
  readonly books = BOOKS;
  readonly query = signal('');
  readonly level = signal('all');
  readonly year = signal('all');
  readonly subject = signal('all');
  readonly language = signal('all');
  readonly menuOpen = signal(false);
  readonly limit = signal(24);
  readonly years = [...new Set(PAPERS.map(p => p.year))].sort((a, b) => b - a);
  readonly examYears = this.years.map(year => ({
    year,
    sslc: PAPERS.find(p => p.level === 'SSLC' && p.year === year)?.session || (year === 2020 ? 'Cancelled' : ''),
    hsc: PAPERS.find(p => p.level === 'HSC' && p.year === year)?.session || ''
  }));
  readonly subjects = [...new Set(PAPERS.map(p => p.subject))].sort();
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.papers.filter(p =>
      (this.level() === 'all' || p.level === this.level()) &&
      (this.year() === 'all' || p.year.toString() === this.year()) &&
      (this.subject() === 'all' || p.subject === this.subject()) &&
      (this.language() === 'all' || p.languages?.includes(this.language() as 'Tamil' | 'English')) &&
      (!q || `${p.level} ${p.year} ${p.subject} ${p.session}`.toLowerCase().includes(q))
    );
  });
  readonly shown = computed(() => this.filtered().slice(0, this.limit()));
  setLevel(value: string) { this.level.set(value); this.limit.set(24); }
  setYear(value: string) { this.year.set(value); this.limit.set(24); }
  setSubject(value: string) { this.subject.set(value); this.limit.set(24); }
  setLanguage(value: string) { this.language.set(value); this.limit.set(24); }
  setQuery(value: string) { this.query.set(value); this.limit.set(24); }
  chooseExam(level: 'SSLC' | 'HSC', year: number) {
    this.level.set(level); this.year.set(String(year)); this.subject.set('all'); this.language.set('all'); this.query.set(''); this.limit.set(24);
  }
  showMore() { this.limit.update(n => n + 24); }
  clearFilters() { this.level.set('all'); this.year.set('all'); this.subject.set('all'); this.language.set('all'); this.query.set(''); this.limit.set(24); }
}
