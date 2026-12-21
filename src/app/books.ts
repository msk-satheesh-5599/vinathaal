export interface Book {
  id: string;
  level: 'SSLC' | 'HSC';
  subject: string;
  medium: 'Tamil' | 'English';
  volume?: 'I' | 'II';
  edition: string;
  url: string;
}

// These are SCERT textbook PDFs served by Padanool, an external mirror.
// The publisher's catalog is https://textbookcorp.tn.gov.in/textbook1.php.
const book = (level: Book['level'], subject: string, medium: Book['medium'], slug: string, volume?: Book['volume']): Book => ({
  id: `${level.toLowerCase()}-${slug}-${medium.toLowerCase()}`,
  level, subject, medium, volume, edition: '2024 edition listing',
  url: `https://padanool.in/dl/class-${level === 'SSLC' ? '10' : '12'}-${slug}-${medium.toLowerCase()}-medium.pdf`
});

export const BOOKS: Book[] = [
  ...(['Tamil', 'English'] as const).flatMap(medium => [
    book('SSLC', 'Mathematics', medium, 'mathematics'),
    book('SSLC', 'Science', medium, 'science'),
    book('SSLC', 'Social Science', medium, 'social-science'),
    book('HSC', 'Mathematics', medium, 'mathematics-vol-i', 'I'),
    book('HSC', 'Mathematics', medium, 'mathematics-vol-ii', 'II'),
    book('HSC', 'Physics', medium, 'physics-vol-i', 'I'),
    book('HSC', 'Physics', medium, 'physics-vol-ii', 'II'),
    book('HSC', 'Chemistry', medium, 'chemistry-vol-i', 'I'),
    book('HSC', 'Chemistry', medium, 'chemistry-vol-ii', 'II'),
    book('HSC', 'Botany', medium, 'botany'),
    book('HSC', 'Zoology', medium, 'zoology'),
    book('HSC', 'Commerce', medium, 'commerce'),
    book('HSC', 'Accountancy', medium, 'accountancy'),
    book('HSC', 'Economics', medium, 'economics'),
    book('HSC', 'Computer Science', medium, 'computer-science')
  ])
];
