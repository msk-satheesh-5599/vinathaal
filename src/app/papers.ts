export interface Paper {
  id: string;
  level: 'SSLC' | 'HSC';
  year: number;
  session: string;
  subject: string;
  url: string;
  source: 'DGE' | 'Education Observer' | 'TN Schools';
  kind: 'paper' | 'collection';
  languages?: ('Tamil' | 'English')[];
  bundlePage?: number;
}

const dge = 'https://dge.tn.gov.in/';
const make = (level: Paper['level'], year: number, folder: string, entries: [string, string][]): Paper[] =>
  entries.map(([subject, file]) => ({ id: `${level}-${year}-${subject}`, level, year, session: 'March', subject, url: dge + folder + encodeURIComponent(file), source: 'DGE', kind: 'paper', languages: subject.startsWith('Tamil') ? ['Tamil'] : subject.startsWith('English') ? ['English'] : file.toLowerCase().match(/tam.?eng|tamil.?english/) ? ['Tamil', 'English'] : undefined }));

const fromBundle = (level: Paper['level'], year: number, session: string, pdf: string, entries: [string, number][]): Paper[] =>
  entries.map(([subject, page]) => ({
    id: `${level}-${year}-${subject}`, level, year, session, subject,
    url: `${pdf}#page=${page}`, source: 'DGE', kind: 'paper', bundlePage: page,
    languages: subject === 'Tamil' ? ['Tamil'] : subject === 'English' ? ['English'] : ['Tamil', 'English']
  }));

const observer = (level: Paper['level'], year: number, entries: [string, number][]): Paper[] =>
  entries.map(([subject, attachment]) => ({
    id: `${level}-${year}-${subject}`, level, year, session: level === 'SSLC' && year <= 2013 ? 'March–April' : 'March', subject,
    url: `https://www.educationobserver.com/forum/attachment.php?aid=${attachment}`,
    source: 'Education Observer', kind: 'paper',
    languages: subject.startsWith('Tamil') ? ['Tamil'] : subject.startsWith('English') ? ['English'] : undefined
  }));

const hsc2013 = (subject: string, file: string): Paper => ({
  id: `HSC-2013-${subject}`, level: 'HSC', year: 2013, session: 'March', subject,
  url: `https://tnplus2.files.wordpress.com/2013/03/${file}`,
  source: 'TN Schools', kind: 'paper',
  languages: subject.startsWith('Tamil') ? ['Tamil'] : subject.startsWith('English') ? ['English'] : undefined
});

export const PAPERS: Paper[] = ([
  ...fromBundle('SSLC', 2026, 'March', 'https://tnegadge.s3.ap-south-1.amazonaws.com/notification/questbank/SSLC_2026_Q.pdf', [
    ['Tamil', 1], ['English', 69], ['Mathematics', 77], ['Science', 89], ['Social Science', 101]
  ]),
  ...fromBundle('HSC', 2026, 'March', 'https://tnegadge.s3.ap-south-1.amazonaws.com/notification/questbank/HSE2_2026_Q.pdf', [
    ['Tamil', 1], ['English', 74], ['Mathematics', 82], ['Physics', 94], ['Chemistry', 105], ['Biology', 117],
    ['Botany', 128], ['Zoology', 139], ['Economics', 162], ['Commerce', 174], ['Accountancy', 186], ['Computer Science', 316]
  ]),
  ...fromBundle('SSLC', 2025, 'March', 'https://tnegadge.s3.amazonaws.com/notification/questbank/2025_MAR_10_QUESTION_PAPER.pdf', [
    ['Tamil', 1], ['English', 75], ['Mathematics', 83], ['Science', 95], ['Social Science', 107]
  ]),
  ...fromBundle('HSC', 2025, 'March', 'https://tnegadge.s3.ap-south-1.amazonaws.com/notification/questbank/2025_MAR_12_QUESTION_PAPER.pdf', [
    ['Tamil', 1], ['English', 73], ['Mathematics', 81], ['Physics', 93], ['Chemistry', 105], ['Biology', 117],
    ['Botany', 129], ['Zoology', 137], ['Economics', 173], ['Commerce', 185], ['Accountancy', 197], ['Computer Science', 327]
  ]),
  ...fromBundle('SSLC', 2024, 'March', 'https://tnegadge.s3.amazonaws.com/notification/questbank/1713432060.pdf', [
    ['Tamil', 1], ['English', 9], ['Mathematics', 17], ['Science', 29], ['Social Science', 41]
  ]),
  ...fromBundle('HSC', 2024, 'March', 'https://tnegadge.s3.amazonaws.com/notification/questbank/2200420242.pdf', [
    ['Tamil', 1], ['English', 82], ['Mathematics', 90], ['Physics', 105], ['Chemistry', 117], ['Biology', 129],
    ['Botany', 141], ['Zoology', 153], ['Economics', 173], ['Commerce', 185], ['Accountancy', 197], ['Computer Science', 323]
  ]),
  ...fromBundle('SSLC', 2023, 'March', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2023_Mar_SSLC.pdf', [
    ['Tamil', 1], ['English', 9], ['Mathematics', 17], ['Science', 29], ['Social Science', 41]
  ]),
  ...fromBundle('HSC', 2023, 'March', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2023_Mar_HSE_II.pdf', [
    ['Tamil', 1], ['English', 9], ['Mathematics', 17], ['Physics', 29], ['Chemistry', 41], ['Biology', 53],
    ['Botany', 65], ['Zoology', 77], ['Economics', 101], ['Commerce', 113], ['Accountancy', 125], ['Computer Science', 253]
  ]),
  ...fromBundle('SSLC', 2022, 'May', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2022_May_SSLC.pdf', [
    ['Tamil', 1], ['English', 73], ['Mathematics', 81], ['Science', 165], ['Social Science', 249]
  ]),
  ...fromBundle('HSC', 2022, 'May', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2022_May_HSE_II.pdf', [
    ['Tamil', 1], ['English', 77], ['Mathematics', 85], ['Physics', 322], ['Chemistry', 502], ['Biology', 682],
    ['Botany', 861], ['Zoology', 1041], ['Economics', 1400], ['Commerce', 1580], ['Accountancy', 1759], ['Computer Science', 2239]
  ]),
  ...fromBundle('SSLC', 2021, 'September', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2021_SSLC.pdf', [
    ['Tamil', 1], ['English', 29], ['Mathematics', 37], ['Science', 97], ['Social Science', 157]
  ]),
  ...fromBundle('HSC', 2021, 'September', 'https://tnegadge.s3-ap-south-1.amazonaws.com/notification/questbank/2021_May_HSE_II.pdf', [
    ['Tamil', 1], ['English', 74], ['Mathematics', 86], ['Physics', 326], ['Chemistry', 506], ['Biology', 675],
    ['Botany', 852], ['Zoology', 984], ['Economics', 1344], ['Commerce', 1476], ['Accountancy', 1655], ['Computer Science', 2265]
  ]),
  hsc2013('Tamil Paper I', 'tamil-first-paper-march-2013.pdf'),
  hsc2013('Tamil Paper II', 'tamil-second-paper-march-2013.pdf'),
  hsc2013('English Paper I', '12th-english-first-paper-march-2013.pdf'),
  hsc2013('English Paper II', '12th-english-second-paper-march-2013.pdf'),
  hsc2013('Mathematics', '12th-mathematics-march-2013-annual-exam-question-paper-rk.pdf'),
  hsc2013('Physics', '12th-physics-march-2013.pdf'),
  hsc2013('Chemistry', '12th-chemistry-march-2013.pdf'),
  hsc2013('Biology', '12th-biology-march-2013.pdf'),
  ...observer('SSLC', 2012, [
    ['Tamil Paper I', 11274], ['Tamil Paper II', 11275], ['English Paper I', 11269], ['English Paper II', 11270],
    ['Mathematics', 11271], ['Science', 11272], ['Social Science', 11273]
  ]),
  ...observer('SSLC', 2013, [
    ['Tamil Paper I', 11241], ['Tamil Paper II', 11242], ['English Paper I', 11243], ['English Paper II', 11244],
    ['Mathematics', 11247], ['Science', 11245], ['Social Science', 11246]
  ]),
  ...observer('SSLC', 2014, [
    ['Tamil Paper I', 13303], ['Tamil Paper II', 13304], ['English Paper I', 13307], ['English Paper II', 13308],
    ['Mathematics', 13314], ['Science', 13309], ['Social Science', 13312]
  ]),
  ...observer('SSLC', 2015, [
    ['Tamil Paper I', 19929], ['Tamil Paper II', 19931], ['English Paper I', 38816], ['English Paper II', 19934],
    ['Mathematics', 19935], ['Science', 19936], ['Social Science', 19939]
  ]),
  ...observer('SSLC', 2019, [
    ['Tamil Paper I', 30351], ['Tamil Paper II', 30376], ['English Paper I', 30410], ['English Paper II', 37192],
    ['Mathematics', 36050], ['Science', 36055], ['Social Science', 36052]
  ]),
  ...observer('HSC', 2014, [
    ['Tamil Paper I', 38974], ['Tamil Paper II', 38975], ['English Paper I', 38976], ['English Paper II', 38977],
    ['Mathematics', 13375], ['Physics', 13373], ['Chemistry', 13374], ['Biology', 13371],
    ['Computer Science', 13376], ['Economics', 13377]
  ]),
  ...observer('HSC', 2015, [
    ['Tamil Paper I', 38786], ['Tamil Paper II', 38785], ['English Paper II', 38788],
    ['Mathematics', 38790], ['Physics', 38789], ['Chemistry', 38791], ['Biology', 38794],
    ['Computer Science', 38797], ['Commerce', 38798], ['Economics', 38796], ['Accountancy', 38799]
  ]),
  ...observer('HSC', 2018, [
    ['Tamil Paper I', 25492], ['Tamil Paper II', 25494], ['English Paper I', 25488], ['English Paper II', 25490],
    ['Mathematics', 25522], ['Physics', 25525], ['Chemistry', 25510], ['Biology', 25504],
    ['Computer Science', 25513], ['Commerce', 25501], ['Economics', 25516], ['Accountancy', 25496]
  ]),
  ...observer('HSC', 2020, [
    ['Tamil', 39725], ['English', 39748], ['Mathematics', 39774], ['Physics', 39869],
    ['Biology', 39911], ['Botany', 39913], ['Zoology', 39779], ['Computer Science', 39828],
    ['Commerce', 39776], ['Economics', 39867]
  ]),
  ...make('SSLC', 2016, 'docs/questbank/sslc/sslc_march_2016/', [
    ['Tamil Paper I', 'tamil-paperI.pdf'], ['Tamil Paper II', 'tamil-paperII.pdf'],
    ['English Paper I', 'english-paperI.pdf'], ['English Paper II', 'english-paperII.pdf'],
    ['Mathematics', 'mathematics.pdf'], ['Science', 'science.pdf'], ['Social Science', 'social_science.pdf']
  ]),
  ...make('SSLC', 2017, 'docs/questbank/sslc/sslc_mar_2017/', [
    ['Tamil Paper I', '6801 Tamil Paper I.pdf'], ['Tamil Paper II', '6811 Tamil Paper II.pdf'],
    ['English Paper I', '6821 English Paper I.pdf'], ['English Paper II', '6822 English Paper II.pdf'],
    ['Mathematics', '6823 TamEng Mathematics.pdf'], ['Science', '6830 TamEng Science.pdf'],
    ['Social Science', '6837 TamEng Social Science.pdf']
  ]),
  ...make('SSLC', 2018, 'docs/questbank/sslc/sslc_mar_2018/', [
    ['Tamil Paper I', 'Tamil Paper I.pdf'], ['Tamil Paper II', '7961 Tamil Paper II.pdf'],
    ['English Paper I', '7971 English Paper I.pdf'], ['English Paper II', '7972 English Paper II.pdf'],
    ['Mathematics', '7973 Tam_Eng Mathematics.pdf'], ['Science', 'Tamil_english_Science.pdf'],
    ['Social Science', '7987 Tamil_English_Social Science.pdf']
  ]),
  ...make('HSC', 2016, 'docs/questbank/HSC/hsc_mar_2016/', [
    ['Tamil Paper I', 'tamilpaper_i.pdf'], ['English Paper I', 'englishpaper_i.pdf'],
    ['Mathematics', 'mathematics.pdf'], ['Physics', 'physics.pdf'], ['Chemistry', 'chemistry.pdf'],
    ['Biology', 'biology.pdf'], ['Computer Science', 'computer_science.pdf'],
    ['Commerce', 'commerce.pdf'], ['Economics', 'economics.pdf'], ['Accountancy', 'accountancy.pdf']
  ]),
  ...make('HSC', 2017, 'docs/questbank/HSC/hsc_march_2017/', [
    ['Tamil Paper I', '6651 Tamil Paper I.pdf'], ['English Paper I', '6671 English Paper I.pdf'],
    ['Mathematics', '6673 Tam Eng Mathematics.pdf'], ['Physics', '6678 Tam Eng Physics.pdf'],
    ['Chemistry', '6683 Tam Eng Chemistry.pdf'], ['Biology', '6688 Tam Eng Biology.pdf'],
    ['Economics', '6708 Tam Eng Economics.pdf'], ['Commerce', '6713 Tam Eng Commerce.pdf'],
    ['Accountancy', '6718 Tam Eng Accountancy.pdf'], ['Computer Science', '6733 Tam Eng Computer Science.pdf']
  ]),
  ...make('HSC', 2019, 'docs/questbank/HSC/hsc_march_2019/', [
    ['Tamil Paper I', 'tamil_paper_1.pdf'], ['English Paper I', 'English_Paper_I.pdf'],
    ['Mathematics', 'mathematics_tamil_english.pdf'], ['Physics', 'physics_tamil_english.pdf'],
    ['Chemistry', 'chemistry_tamil_english.pdf'], ['Biology', 'biology_tamil_enlgish.pdf'],
    ['Commerce', 'commerce_tamil_english.pdf'], ['Economics', 'economics_tamil_englsih.pdf'],
    ['Accountancy', 'accountacy_tamil_english.pdf']
  ])
] satisfies Paper[]).sort((a, b) => b.year - a.year || a.level.localeCompare(b.level) || a.subject.localeCompare(b.subject));
